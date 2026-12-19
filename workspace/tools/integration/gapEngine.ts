// rpa3: the engine side of the gap compare (gapReplay.ts). A FactorySession (the site's engine, the reference game of swapScreenFrames.ts) is played to the end of a
// battle; from the anchor (rngMode flips to "vblank", POSTWIN_IN_BATTLE_CLEAR_AGE ticks after the dismiss press) the ROM's presses are replayed at their offsets and the
// same events are read off the state. Usage: gapEngine.ts --drive DRIVE.json [--gap N]... [--seed S] [--scene on|off] [--out F]
import "../../src/engine/monPicPixelsInstall.ts";
import { readFileSync, writeFileSync } from "node:fs";
import { FactorySession } from "../../src/factorySession.ts";
import type { GbaButton } from "../../src/input.ts";
import { ActionLog, RandomPlayer, Rng } from "../soak/randomRoundSoakDriver.ts";
import { compareGap, gapVerdict, lcgDistance, lcgSignedDistance, normalizeRomGap, EVENTS, type GapSide, type Press } from "./gapReplay.ts";

const mix = (v: number) => {
  let x = Math.imul(v ^ (v >>> 16), 0x45d9f3b) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0;
  return (x ^ (x >>> 16)) >>> 0;
};
const MAX_GAP_FRAMES = 6000;

/** Plays `refSeed`'s game to the end of battle `afterBattle` (0-based) and returns the session at its anchor. */
export function sessionAtAnchor(refSeed: number, scene: "on" | "off", afterBattle: number): FactorySession {
  const session = new FactorySession({ battleScene: scene, gameplaySeed: mix(refSeed * 2 + 1), presentationSeed: mix(refSeed * 2 + 2), start: "draft", challengeRequest: "hold" });
  const player = new RandomPlayer(new Rng(refSeed), new ActionLog(false), "winning-swap");
  let seenBattleMode = 0;
  let prevMode: string = session.state.rngMode;
  for (let f = 0; f < 200_000; f += 1) {
    const st = session.state;
    if (prevMode === "frontierBattle" && st.rngMode === "vblank" && st.postwin !== null) {
      if (seenBattleMode === afterBattle) return session;
      seenBattleMode += 1;
    }
    prevMode = st.rngMode;
    session.tick(st.factorySwap ? new Set<GbaButton>() : player.decide(st));
  }
  throw new Error(`seed ${refSeed} did not reach the end of battle ${afterBattle}`);
}

/** Replays `presses` (offsets from the anchor) from the session's anchor state and reads the events off the engine state. The session is consumed. */
export function measureEngineGap(session: FactorySession, presses: Press[]): GapSide {
  const byOffset = new Map<number, GbaButton[]>(presses.map((p) => [p.offset, p.buttons as GbaButton[]]));
  const events = Object.fromEntries(EVENTS.map((e) => [e, null])) as GapSide["events"];
  const rngAt: number[] = [];
  let selectionStart: number | null = null;
  const log: Press[] = [];
  for (let t = 0; t < MAX_GAP_FRAMES; t += 1) {
    const st = session.state;
    rngAt.push(st.rngValue >>> 0);
    if (t > 0 && st.rngMode === "frontierBattle") {
      events.nextBattle = t;
      break;
    }
    if (events.goonMenu === null && st.postwin?.continuationCursorPos != null) events.goonMenu = t;
    const pending = st.factoryRoundBattleOrchestrator?.pendingNextOpponent;
    if (events.roll === null && pending != null) {
      events.roll = t;
      selectionStart = (pending.generation.drawLedger as unknown as { phase: string; rngBefore: number }[]).find((e) => e.phase === "trainer-selection")?.rngBefore ?? null;
    }
    if (events.prompt === null && st.postwin?.dialoguePage === 4) events.prompt = t;
    if (events.swapScreen === null && st.factorySwap) events.swapScreen = t;
    const buttons = byOffset.get(t) ?? [];
    if (buttons.length) log.push({ offset: t, buttons });
    session.tick(new Set<GbaButton>(buttons));
  }
  const roll = events.roll;
  return {
    events,
    anchorToRollSteps: roll === null ? null : lcgDistance(rngAt[0]!, rngAt[roll]!),
    anchorToSelectionSteps: selectionStart === null ? null : lcgSignedDistance(rngAt[0]!, selectionStart >>> 0),
    presses: log,
  };
}

function main() {
  const rest = process.argv.slice(2);
  const opt = (name: string, d?: string) => (rest.includes(name) ? rest[rest.indexOf(name) + 1] : d);
  const drive = JSON.parse(readFileSync(opt("--drive")!, "utf8"));
  const scene = (opt("--scene", drive.scene ?? "off") as "on" | "off");
  const refSeed = Number(opt("--seed", "28"));
  const out: unknown[] = [];
  for (const b of drive.battles) {
    const gapRec = b.between?.gap;
    const rom = gapRec ? normalizeRomGap(gapRec) : null;
    if (!rom) continue;
    if (b.battleIndex % 7 === 5) {
      // the gap before the Factory Head has no GO ON roll (AskReadyForHead -> AskSwapBeforeHead, fix 45): another flow, not compared here
      console.log(`battle ${b.battleIndex}: SKIP the gap before the Factory Head (no trainer roll; the head's party is built at the swap's resolution)`);
      continue;
    }
    const engine = measureEngineGap(sessionAtAnchor(refSeed, scene, 0), rom.presses);
    const rows = compareGap(rom, engine);
    const gapOk = gapVerdict(rows, false);
    const dwell = b.between?.dwell ? ` dwell=${b.between.dwell.k}:${b.between.dwell.screen}` : "";
    out.push({ battle: b.battleIndex, verdict: gapOk, rom, engine, rows });
    console.log(`battle ${b.battleIndex}: ${gapOk}${dwell} ${rows.map((r) => `${r.row}=${r.rom}/${r.engine}${r.verdict === "MATCH" ? "" : "!"}`).join(" ")}`);
  }
  if (opt("--out")) writeFileSync(opt("--out")!, JSON.stringify(out));
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop()!)) main();
