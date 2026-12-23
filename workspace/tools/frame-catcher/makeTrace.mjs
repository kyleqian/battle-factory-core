// Frame catcher: make an engine trace to catch bugs in (tools/frame-catcher/README.md). The soak's seeded test player
// (tools/soak/randomRoundSoakDriver.ts RandomPlayer) plays a fresh challenge from the draft with button presses; the presses are
// written in the site's trace shape, so engineRun.mjs and romRun.py replay it like a live player's trace.
//
//   node --experimental-strip-types --no-warnings tools/frame-catcher/makeTrace.mjs --scan-only --seeds A-B [same options]   (tlp6: one text line per seed, no trace)
//   node --experimental-strip-types --no-warnings tools/frame-catcher/makeTrace.mjs OUT.json --seed N [--scene on|off]
//        [--policy full|winning|winning-swap|vanilla|coverage-fight] [--battles B] [--lobby-tail N] [--max-frames N] [--game GAME_WORKSPACE]
//        [--l-for-a P] [--dpad-hold-move-menu P] [--mutate-seed N]   (fcs14: L for A presses / long D-pad holds in the move menu, probability P per press)
//        [--dpad-hold-draft P] [--dpad-hold-swap P] [--l-with-dpad P]   (fcs15: D-pad holds of 30..120 frames on the rental screen / the swap lists;
//        L kept down from an A press into such a hold, so the repeat must break)
//        [--summary-visits P[,Q]]   (fct1: open the SUMMARY at the swap screen (winning-swap) and the battle party menu with probability P, browse it,
//        and on the swap SUMMARY do a move position switch with probability Q (default 0.5); default off: the output is byte-identical)
//        [--level 50|open] [--start-streak N] [--lobby-levels open,50,...] [--symbols 1|2] [--start after-save] [--gameplay-seed N]
//
// Stops after B battles have ended (default 2), at the end of the challenge, or at --max-frames (default 60000). With --lobby-tail N,
// a trace whose B-th battle ends a round (7, 14, ...) stops N frames after the Lobby's free roam starts (the attendant's "record your
// last match?" answered and the farewell read), instead of playing on to the next round's first battle. B = 14 plays round 1, the
// Lobby, the attendant's new challenge and round 2 (fcr2, docs/fcr2-catcher-round2.md). OUT.lines.txt gets the battle text (each
// resolution's lines, with its first frame) and each battle's and round's end, to pick traces that show the situations wanted.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isGuardedRestPress, PressMutator } from "./traceFilters.mjs";
import { newHeldItems, noteHeldItems, scanLine } from "./scanLines.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(name); return i < 0 ? dflt : args[i + 1]; };
const out = args[0]?.startsWith("--") ? null : args[0];
const seed = Number(opt("--seed", "1"));
const scene = opt("--scene", "on");
const policy = opt("--policy", "full");
const battlesWanted = Number(opt("--battles", "2"));
const maxFrames = Number(opt("--max-frames", "60000"));
const lobbyTail = args.includes("--lobby-tail") ? Number(opt("--lobby-tail", "120")) : null;
const GAME = path.resolve(opt("--game", path.resolve(here, "../..")));
// opl: --level open plays an Open Level challenge (the trace's challenge.level; the ROM side starts from the Open Level route).
const level = opt("--level", "50");
if (level !== "50" && level !== "open") throw new Error(`makeTrace: bad --level ${level} (want 50|open)`);
// opl: --start-streak N starts with an active win streak of N (a multiple of 7) for the level (FactorySessionOptions.startStreak)
const startStreak = Number(opt("--start-streak", "0"));
// opl: --lobby-levels open,50,... = the level chosen at each new challenge from the Lobby (the test player's lobbyLevels); a Level 50
// mount then needs OPEN LEVEL pickable (FactorySessionOptions.openLevel, written to the trace's challenge)
const lobbyLevels = opt("--lobby-levels", null)?.split(",") ?? null;
if (lobbyLevels && lobbyLevels.some((l) => l !== "50" && l !== "open")) throw new Error(`makeTrace: bad --lobby-levels ${lobbyLevels}`);
const openLevel = lobbyLevels?.includes("open") && level !== "open" ? true : undefined;
// opl: --symbols N (1 or 2) starts with the save's Factory record: N symbols, the speeches a save with them has heard (FactoryFrontierRecord)
const symbols = Number(opt("--symbols", "0"));
const frontier = symbols ? { symbols, heardBrainSpeech: { silver: symbols >= 1, gold: symbols === 2 } } : undefined;

// fcs14: --l-for-a P replaces an A press by L with probability P (btn1's L = A mode); --dpad-hold-move-menu P holds a D-pad direction for 30..90
// frames in the battle move menu with probability P per D-pad press (> 59 backs out like B). Both default 0: the output is byte-identical.
const lForA = Number(opt("--l-for-a", "0")), dpadHold = Number(opt("--dpad-hold-move-menu", "0"));
// fcs15: --dpad-hold-draft P / --dpad-hold-swap P hold the pressed direction 30..120 frames on the rental screen's cursor / the swap lists (the
// player's own and the trainer's) with probability P per fresh D-pad press; --l-with-dpad P makes an A press an L press with probability P and keeps L
// down into the next such hold (a held L breaks the repeat, btn1). All default 0: the output is byte-identical.
const holdDraft = Number(opt("--dpad-hold-draft", "0")), holdSwap = Number(opt("--dpad-hold-swap", "0")), lWithDpad = Number(opt("--l-with-dpad", "0"));
for (const [n, v] of [["--l-for-a", lForA], ["--dpad-hold-move-menu", dpadHold], ["--dpad-hold-draft", holdDraft], ["--dpad-hold-swap", holdSwap], ["--l-with-dpad", lWithDpad]]) if (!(v >= 0 && v <= 1)) throw new Error(`makeTrace: bad ${n} ${v} (want 0..1)`);
// fct1: --summary-visits P[,Q] (RandomPlayer.summaryVisits); absent = off, no draw from any stream
const visitArg = opt("--summary-visits", null);
const summaryVisits = visitArg === null ? null : (([p, q]) => ({ p: Number(p), q: q === undefined ? 0.5 : Number(q) }))(visitArg.split(","));
if (summaryVisits && !(summaryVisits.p >= 0 && summaryVisits.p <= 1 && summaryVisits.q >= 0 && summaryVisits.q <= 1)) throw new Error(`makeTrace: bad --summary-visits ${visitArg} (want P[,Q] in 0..1)`);
const mutateSeed = Number(opt("--mutate-seed", String(seed)));
// btn2: a trace with L presses or a move-menu D-pad hold plays on the oracle's L = A save ("lEqualsA", recorded in the challenge; the engine run and the ROM
// run both take it). Every other trace is NORMAL, as a live player's is (the ROM run sets the save's button mode byte to 0).
const buttonMode = lForA > 0 || dpadHold > 0 || lWithDpad > 0 ? "lEqualsA" : undefined;

const { FactorySession } = await import(`${GAME}/src/factorySession.ts`);
const { RandomPlayer, Rng, ActionLog } = await import(`${GAME}/tools/soak/randomRoundSoakDriver.ts`);
await import(`${GAME}/src/engine/monPicPixelsInstall.ts`);

const mix = (x) => { x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0; x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0; return (x ^ (x >>> 16)) >>> 0; };
// opl: --start after-save (Open Level: the ROM side starts from oracle/bootstrap/factory-open-after-save*.json); --gameplay-seed N replaces the
// seed's own gameplay seed (for after-save at Open, the snapshot's gRngValue 4252487367 is the Lobby cursor on frame 0)
const start = opt("--start", "draft");
async function play(seed) {
  const gameplaySeed = args.includes("--gameplay-seed") ? Number(opt("--gameplay-seed", "0")) >>> 0 : mix(seed * 2 + 1);
  const challenge = { battleScene: scene, gameplaySeed, presentationSeed: mix(seed * 2 + 2), start, ...(level === "open" ? { level } : {}), ...(startStreak ? { startStreak } : {}), ...(openLevel ? { openLevel } : {}), ...(frontier ? { frontier } : {}), ...(buttonMode ? { buttonMode } : {}) };
  const session = new FactorySession({ ...challenge, challengeRequest: "hold" });
  const player = new RandomPlayer(new Rng(seed), new ActionLog(false), policy);
  if (lobbyLevels) player.lobbyLevels = lobbyLevels;
  if (summaryVisits) player.summaryVisits = summaryVisits;
  const mutator = lForA > 0 || dpadHold > 0 || holdDraft > 0 || holdSwap > 0 || lWithDpad > 0 ? new PressMutator({ lForA, dpadHold, holdDraft, holdSwap, lWithDpad, seed: mix(mutateSeed * 2 + 3) }) : null;
  const segments = [];
  const lines = [];
  let prevRes = null, prevKey = null, battlesEnded = 0, wasPostwin = false, stop = "max-frames";
  let challengeRequest = false;
  let lobbyAt = null, round = 1, wasDraft = true, wasMenu = false;
  const held = newHeldItems();
  for (let f = 0; f < maxFrames; f += 1) {
    const decided = player.decide(session.state);
    // fcs1: an A on the engine's unselectable REST is dropped (tools/frame-catcher/traceFilters.mjs)
    const guarded = isGuardedRestPress(session.state.postwin, decided) ? new Set([...decided].filter((x) => x !== "A")) : decided;
    const buttons = mutator ? mutator.apply(session.state, guarded) : guarded;
    const b = [...buttons].sort();
    const last = segments.at(-1);
    if (last && last.buttons.join("+") === b.join("+") && last.frames < 600) last.frames += 1;
    else segments.push({ frames: 1, buttons: b });
    const events = session.tick(buttons);
    if (events.some((e) => e.type === "challenge-request" || e.kind === "challenge-request")) challengeRequest = true; // (FactorySession events carry `type`)
    const st = session.state;
    const o = st.factoryRoundBattleOrchestrator;
    const res = o?.battleResolutionPresentation ?? null;
    if (res && res !== prevRes) {
      const text = [];
      for (const sg of res.segments ?? []) for (const cmd of sg.commands ?? []) if (cmd.lines) text.push(cmd.lines.join(" "));
      const key = text.join(" | ");
      if (key !== prevKey) { lines.push(`${session.frame} :: ${key}`); prevKey = key; }
      prevRes = res;
    }
    // tlp7: --scan-only's held-item columns: both sides' kernel parties each time a battle's action menu opens
    const atMenu = o?.battleCommandPresentation?.lifecycle.phase === "action-menu";
    if (atMenu && !wasMenu) {
      const rules = o.round?.rules;
      noteHeldItems(held, rules?.playerKernelParty, o.opponentGenerations?.[rules?.battleIndex]?.generation?.opponents?.map((x) => x.member));
    }
    wasMenu = atMenu;
    const postwin = st.postwin !== null || st.factoryTerminal !== null;
    if (postwin && !wasPostwin) {
      battlesEnded += 1;
      // (the outcome from the round's last battle: a lost battle's return hold is a postwin state too)
      const outcome = o?.round?.rules?.lastBattle?.outcome;
      lines.push(`${session.frame} :: -- battle ${battlesEnded} ended (${outcome === "win" ? "won" : outcome ? "lost" : st.postwin ? "won" : "round over"})`);
    }
    wasPostwin = postwin;
    // a new round: the attendant's door walk dealt a new draft (prebattleEntry), the draft screen is up again
    const inDraft = o === undefined || o === null ? st.prebattleEntry !== null : false;
    if (inDraft && !wasDraft && battlesEnded > 0) { round += 1; lines.push(`${session.frame} :: -- round ${round} starts (after ${battlesEnded} battles)`); }
    wasDraft = inDraft;
    if (lobbyTail !== null && battlesEnded >= battlesWanted && st.lobbyFreeRoam && lobbyAt === null) lobbyAt = session.frame;
    if (lobbyAt !== null && session.frame >= lobbyAt + lobbyTail) { stop = "lobby"; break; }
    // after the last wanted battle: play on to the next battle's first menu (the rooms, the swap), then stop
    if (battlesEnded >= battlesWanted && o?.battleCommandPresentation?.lifecycle.phase === "action-menu") { stop = "battles"; break; }
    if (challengeRequest) { stop = "round-over"; break; }
  }
  return { challenge, session, segments, lines, stop, battlesEnded, round, lobbyAt, held, mutations: mutator?.finish() ?? null };
}

if (args.includes("--scan-only")) {
  // tlp6: --scan-only --seeds A-B: one line per seed (does it reach a Metronome user, a Future Sight / Doom Desire hit, an end-of-turn or
  // Future Sight KO win, a King's Rock / Shell Bell holder on either side: tlp7), the trace not written. Plays the same games --seed A..B would.
  const [lo, hi] = opt("--seeds", String(seed)).split("-").map(Number);
  for (let sd = lo; sd <= (hi ?? lo); sd += 1) {
    const g = await play(sd);
    console.log(scanLine(sd, g.lines, g.session.frame, g.battlesEnded, g.held));
  }
  process.exit(0);
}
const { challenge, session, segments, lines, stop, battlesEnded, round, lobbyAt, mutations } = await play(seed);
fs.writeFileSync(out, JSON.stringify({ challenge, maker: { seed, scene, policy, battlesWanted, stop, frames: session.frame, battlesEnded, rounds: round, lobbyAt, ...(summaryVisits ? { summaryVisits } : {}), ...(mutations ? { lForA, dpadHold, ...(holdDraft || holdSwap || lWithDpad ? { holdDraft, holdSwap, lWithDpad } : {}), mutations } : {}) }, segments }));
fs.writeFileSync(out.replace(/\.json$/, "") + ".lines.txt", lines.join("\n") + "\n");
console.log(`makeTrace: seed ${seed} ${scene} ${policy}: ${session.frame} frames, ${battlesEnded} battles ended, round ${round}, stop ${stop}${mutations ? `, L presses ${mutations.lPresses}/${mutations.aPresses} A, move-menu holds ${mutations.holds.length} (> 59: ${mutations.holds.filter((h) => h.crossed).length}, <= 59: ${mutations.holds.filter((h) => !h.crossed).length})${holdDraft || holdSwap || lWithDpad ? `, list holds draft ${mutations.listHolds.filter((h) => h.list === "draft.cursor").length} swap ${mutations.listHolds.filter((h) => h.list === "swap.pick").length} (with L ${mutations.listHolds.filter((h) => h.withL).length}), lag frames in holds ${mutations.listHolds.reduce((a, h) => a + h.lagFrames, 0)}, L carries ${mutations.carries.started} (held ${mutations.carries.held}, dropped ${mutations.carries.dropped})` : ""}` : ""}`);
