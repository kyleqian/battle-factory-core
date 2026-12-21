// rpa4: the engine side of the swap-variant compare (swapVariantReplay.ts). A FactorySession (the site's engine, the reference game of swapScreenFrames.ts) is played to its
// first swap screen; the variant's presses go in by readiness and every tick is logged as the ROM driver's rows. Usage:
//   swapVariantEngine.ts --drive DRIVE.json [--spec N:variant[:hold[:F]]] [--seed S] [--scene on|off] [--out F]
import "../../src/engine/monPicPixelsInstall.ts";
import { readFileSync, writeFileSync } from "node:fs";
import { tick, type EngineState } from "../../src/engine/core.ts";
import speciesNamesData from "../../src/data/gen/species-names.json" with { type: "json" };
import { FactorySession } from "../../src/factorySession.ts";
import type { GbaButton } from "../../src/input.ts";
import { ActionLog, RandomPlayer, Rng } from "../soak/randomRoundSoakDriver.ts";
import { lcgDistance } from "./gapReplay.ts";
import { CATEGORY_BY_SPECIES } from "../../src/engine/factorySwapRender.ts";
import { CURSOR_MOVE_PHASE_MAX_WIDTH, CURSOR_MOVE_PHASE_MIN_WIDTH, cursorMoveLagsKeys, cursorMoveWidth } from "../../src/engine/factoryDraftScreen.ts";
import { compareVariant, heldKey, isEnemyVariant, parseSwapVariant, planFor, type Kind, type Row, type SwapVariantSpec } from "./swapVariantReplay.ts";

const mix = (v: number) => {
  let x = Math.imul(v ^ (v >>> 16), 0x45d9f3b) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0;
  return (x ^ (x >>> 16)) >>> 0;
};
const MAX_TICKS = 4000;
/** the ROM driver presses on every fourth frame (romRoundDriver.py PULSE), so a tap follows the last press by four frames or more: a faster second tap would meet the lag frame's lost read */
const PULSE = 4;

const KIND: Record<string, Kind> = {
  playerPicker: "picker-own",
  enemyPicker: "picker-enemy",
  playerOptions: "menu",
  acceptPrompt: "yesno-accept",
  quitPrompt: "yesno-quit",
  duplicateSpecies: "cant",
  complete: "exit",
};
const NO_KEYS: ReadonlySet<GbaButton> = new Set();
const kindOf = (st: EngineState): Kind => KIND[st.factorySwap!.controller.phase] ?? "transition";
/** The controller's `inputReady` flag rises inside the tick that already takes the press (factorySwap.ts markInputReady runs before the input), so a press is taken on the
 * tick whose empty-input successor has the flag up in the same phase; the ROM's task state at input is that moment. */
function takesInput(st: EngineState): boolean {
  const c = st.factorySwap!.controller;
  if (c.inputReady) return true;
  const next = tick(st, NO_KEYS).factorySwap?.controller;
  return next !== undefined && next.phase === c.phase && next.inputReady;
}

/** Plays `refSeed`'s game to the tick its first swap screen exists; the session is returned at that tick (before it). */
export function sessionAtSwapScreen(refSeed: number, scene: "on" | "off"): FactorySession {
  const session = new FactorySession({ battleScene: scene, gameplaySeed: mix(refSeed * 2 + 1), presentationSeed: mix(refSeed * 2 + 2), start: "draft", challengeRequest: "hold", buttonMode: "lEqualsA" });
  const player = new RandomPlayer(new Rng(refSeed), new ActionLog(false), "winning-swap");
  for (let f = 0; f < 200_000; f += 1) {
    const st = session.state;
    if (st.factorySwap) return session;
    session.tick(player.decide(st));
  }
  throw new Error(`seed ${refSeed} did not reach a swap screen`);
}

/** The engine's rows for `spec` from a session at the first tick of a swap screen. Before the variant's presses the screen is brought to the variant's first state
 * (no-accept: the beaten trainer's list, a pick, its prompt) by the plain presses; those are logged too. */
export function measureEngineSwap(session0: FactorySession, spec: SwapVariantSpec, targetEnemy = 0, romMons: readonly string[] | null = null): { rows: Row[]; entryReady: number | null; error: string | null; pickFollowed: boolean } {
  const plan = planFor(spec.variant);
  let st: EngineState = session0.state;
  if (romMons && st.factorySwap) {
    // the ROM's own six species (3 own, 3 beaten trainer's) stand in for the reference game's: the lag frame is priced by the landed ball's name + category
    const c = st.factorySwap.controller;
    const put = (party: typeof c.playerParty, off: number) => party.map((m, i) => ({ ...m, species: romMons[off + i] ?? m.species })) as unknown as typeof c.playerParty;
    st = { ...st, factorySwap: { ...st.factorySwap, controller: { ...c, playerParty: put(c.playerParty, 0), enemyParty: put(c.enemyParty, 3) } } };
  }
  const rows: Row[] = [];
  let rng0: number | null = null;
  let last: string | null = null;
  let idx = 0;
  let holdLeft = spec.hold;
  let waited = 0;
  let held = false;
  let lastPressed = false;
  let lastPressT = -99;
  let entryReady: number | null = null;
  let target = targetEnemy;
  let pickFollowed = true;
  const enemyList = isEnemyVariant(spec.variant);
  const listKind: Kind = enemyList ? "picker-enemy" : "picker-own";
  let prep = spec.variant === "no-accept" || enemyList ? 0 : -1;
  for (let t = 0; t < MAX_TICKS; t += 1) {
    if (!st.factorySwap) return { rows, entryReady, pickFollowed, error: t === 0 ? "no swap screen" : null };
    const c = st.factorySwap.controller;
    const kind = kindOf(st);
    const ready = takesInput(st) ? 1 : 0;
    if (rng0 === null) rng0 = st.rngValue >>> 0;
    if (ready && kind === "picker-own" && entryReady === null) entryReady = t;
    let button: GbaButton | null = null;
    const free = !lastPressed;
    if (prep >= 0 && prep < 4 && free && ready) {
      // no-accept: A (own list, slot 0), DOWN to SWAP, A, then A on the beaten trainer's list; a refused pick moves on to the next Pokemon
      if (kind === "picker-own") button = "A";
      else if (kind === "menu") button = c.playerOptionCursor < 1 ? "DOWN" : "A";
      else if (kind === "picker-enemy" && enemyList) prep = 4;
      else if (kind === "picker-enemy") button = c.cursor < target ? "RIGHT" : c.cursor > target ? "LEFT" : "A";
      else if (kind === "cant") {
        button = "A";
        target = (target + 1) % 3;
        pickFollowed = false;
      }
      if (kind === "yesno-accept") prep = 4;
    } else if (spec.hold > 0) {
      if (!held && kind === listKind && ready && (prep < 0 || prep === 4)) {
        if (waited < spec.delay) waited += 1;
        else held = true;
      }
      if (held && holdLeft > 0) {
        button = heldKey(spec);
        holdLeft -= 1;
      }
    } else if (idx < plan.length && free && t - lastPressT >= PULSE && ready && kind === plan[idx]!.from && (prep < 0 || prep === 4)) {
      button = plan[idx]!.button as GbaButton;
      idx += 1;
    }
    const f = JSON.stringify([kind, ready, c.cursor, c.playerOptionCursor, c.yesNoCursor]);
    if (f !== last || button || lastPressed) {
      rows.push([t, kind, ready, c.cursor, c.playerOptionCursor, c.yesNoCursor, kind === "picker-enemy" ? 1 : 0, lcgDistance(rng0, st.rngValue >>> 0) ?? -1, button ? [button] : []]);
      last = f;
    }
    lastPressed = button !== null;
    if (button) lastPressT = t;
    if (idx >= plan.length && spec.hold === 0 && ready && (kind === "picker-own" || kind === "picker-enemy") && t > 0 && prep !== 0 && rows.length > 0 && !button && free) {
      const settled = rows.filter((r) => r[8].length > 0).length >= plan.length;
      if (settled) return { rows, entryReady, pickFollowed, error: null };
    }
    if (spec.hold > 0 && held && holdLeft === 0 && t > 0 && !button) {
      const pressedRows = rows.filter((r) => r[8].length > 0).length;
      if (pressedRows >= spec.hold && rows[rows.length - 1]![0] + 3 <= t) return { rows, entryReady, pickFollowed, error: null };
    }
    st = tick(st, button ? new Set<GbaButton>([button]) : NO_KEYS);
  }
  return { rows, entryReady, pickFollowed, error: `the variant did not finish in ${MAX_TICKS} ticks (plan step ${idx}/${plan.length})` };
}

function main() {
  const rest = process.argv.slice(2);
  const opt = (name: string, d?: string) => (rest.includes(name) ? rest[rest.indexOf(name) + 1] : d);
  const drive = JSON.parse(readFileSync(opt("--drive")!, "utf8"));
  const scene = opt("--scene", drive.scene ?? "off") as "on" | "off";
  const refSeed = Number(opt("--seed", "28"));
  const out: unknown[] = [];
  let ok = true;
  for (const b of drive.battles) {
    const sv = b.between?.swapVariant;
    if (!sv) continue;
    const spec: SwapVariantSpec = opt("--spec") ? parseSwapVariant(opt("--spec")!) : { battle: b.battleIndex, variant: sv.variant, hold: sv.hold, delay: sv.delay ?? 0, ...(sv.key && sv.key !== heldKey({ variant: sv.variant }) ? { key: sv.key } : {}) };
    const accept = (sv.rows as Row[]).find((r) => r[1] === "yesno-accept");
    const names = (speciesNamesData.species as { name: string }[]);
    const romMons = Array.isArray(sv.mons) ? (sv.mons as number[]).map((id) => names[id]?.name ?? "") : null;
    const engine = measureEngineSwap(sessionAtSwapScreen(refSeed, scene), spec, accept ? accept[3] : 0, romMons);
    const own = (romMons ?? []).slice(isEnemyVariant(spec.variant) ? 3 : 0, isEnemyVariant(spec.variant) ? 6 : 3);
    const bandOf = (pick: (n: string) => boolean) => own.flatMap((n, i) => (pick(n) ? [i] : []));
    const width = (n: string) => cursorMoveWidth(n, CATEGORY_BY_SPECIES[n] ?? "");
    const band = { phase: bandOf((n) => width(n) >= CURSOR_MOVE_PHASE_MIN_WIDTH && width(n) <= CURSOR_MOVE_PHASE_MAX_WIDTH), lag: bandOf((n) => cursorMoveLagsKeys(n, CATEGORY_BY_SPECIES[n] ?? "")) };
    const compared: { rows: { row: string; rom: unknown; engine: unknown; match: boolean }[]; match: boolean; known?: string } = engine.error ? { rows: [], match: false } : compareVariant(spec, sv.rows, engine.rows, romMons ? band : undefined);
    ok &&= compared.match && sv.done === true;
    out.push({ battle: b.battleIndex, variant: spec.variant, hold: spec.hold, done: sv.done, engineError: engine.error, pickFollowed: engine.pickFollowed, entryReady: { rom: sv.rows.find((r: Row) => r[1] === "picker-own" && r[2] === 1)?.[0] ?? null, engine: engine.entryReady }, ...compared, romRows: sv.rows, engineRows: engine.rows });
    console.log(`battle ${b.battleIndex} ${spec.variant}${spec.hold ? `:hold:${spec.hold}` : ""}: ${compared.match && sv.done ? "MATCH" : compared.known && sv.done ? `MATCH-KNOWN(${compared.known})` : "DIFF"}${engine.error ? ` engineError=${engine.error}` : ""} ${compared.rows.map((r) => `${r.row}=${JSON.stringify(r.rom)}/${JSON.stringify(r.engine)}${r.match ? "" : "!"}`).join(" ")}`);
  }
  if (out.length === 0) console.log("no swap variant was recorded in the drive (the battle's swap did not open, or the variant is off)");
  if (opt("--out")) writeFileSync(opt("--out")!, JSON.stringify(out));
  void ok;
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop()!)) main();
