// rpa4: the swap screen's player actions no replay drove (NO at "Accept?" and at "Quit swapping?", the option popup's RECHOOSE and B, UP / DOWN on the own list, a held
// DOWN), ROM against engine. The ROM (tools/audio/romRoundDriver.py --swap-variant, romSwapVariant.py) logs the screen as rows
// [t, kind, ready, cursor, menuCursor, yesNoCursor, inEnemy, draws, buttons] (t = advances since the screen opened, draws = LCG steps since); swapVariantEngine.ts plays the same
// presses on a FactorySession's swap screen and logs the same rows. Both sides go through `segments`: frames and draws from each press to the next accepted input (or the
// cursor it moves), then the cursors after. Frame rows come first in the compare, so a different next trainer is named by the screen frame that caused it.
// Pure (no oracle, no engine).

export const SWAP_VARIANTS = ["no-accept", "no-quit", "rechoose", "menu-b", "updown", "enemy-updown", "leftright", "enemy-leftright", "cancel", "enemy-cancel", "enemy-back"] as const;
export type SwapVariantName = (typeof SWAP_VARIANTS)[number];
export const HOLD_DEFAULT = 80;
export interface SwapVariantSpec {
  battle: number;
  variant: SwapVariantName;
  /** DOWN held this many advances (updown only); 0 = the UP, UP, DOWN, DOWN presses. */
  hold: number;
  /** idle advances at the own list's input before the hold starts */
  delay: number;
  /** the held button when it is not the variant's default (DOWN; RIGHT for leftright) */
  key?: HeldKey;
}
export type HeldKey = "UP" | "DOWN" | "LEFT" | "RIGHT";
const KEY_TOKENS: Record<string, HeldKey> = { up: "UP", down: "DOWN", left: "LEFT", right: "RIGHT" };
/** Variants that play on the beaten trainer's list (rpa7); the policy's own presses (A, SWAP, A) reach it first. */
export const isEnemyVariant = (variant: SwapVariantName): boolean => variant.startsWith("enemy-");
const takesHold = (variant: SwapVariantName): boolean => variant === "updown" || variant.endsWith("updown") || variant.endsWith("leftright");
/** The key a hold presses: the spec's own, else DOWN (RIGHT for the left / right variants). */
export const heldKey = (spec: Pick<SwapVariantSpec, "variant" | "key">): HeldKey => spec.key ?? (spec.variant.endsWith("leftright") ? "RIGHT" : "DOWN");
/** The cursor's walk under a held key is a ring: own list DOWN / UP toggle two positions, LEFT / RIGHT walk the three balls and CANCEL; the beaten trainer's list DOWN walks ball 0, PKMN FOR SWAP, CANCEL, the rest the five positions. */
export function holdPeriod(spec: Pick<SwapVariantSpec, "variant" | "key">): number {
  const key = heldKey(spec);
  if (!isEnemyVariant(spec.variant)) return key === "LEFT" || key === "RIGHT" ? 4 : 2;
  return key === "DOWN" ? 3 : 5;
}

/** `N:variant[:hold[:frames[:delay[:up|down|left|right]]]]` (the REPLAY_SWAP_VARIANT / --swap-variant value), as romSwapVariant.parse_swap_variant. */
export function parseSwapVariant(text: string): SwapVariantSpec {
  let parts = text.split(":");
  const key = parts.length === 6 ? KEY_TOKENS[parts[5]!] : undefined;
  if (key) parts = parts.slice(0, 5);
  if (parts.length < 2 || parts.length > 5 || !/^\d+$/.test(parts[0]!) || !(SWAP_VARIANTS as readonly string[]).includes(parts[1]!)) {
    throw new Error(`swap variant must be N:${SWAP_VARIANTS.join("|")}[:hold[:frames]], got "${text}"`);
  }
  let hold = 0;
  if (parts.length > 2) {
    if (!takesHold(parts[1] as SwapVariantName) || parts[2] !== "hold" || (parts.length >= 4 && !/^\d+$/.test(parts[3]!)) || (parts.length === 5 && !/^\d+$/.test(parts[4]!))) throw new Error(`only the updown / leftright variants take :hold[:frames[:delay[:key]]], got "${text}"`);
    hold = parts.length >= 4 ? Number(parts[3]) : HOLD_DEFAULT;
  }
  return { battle: Number(parts[0]), variant: parts[1] as SwapVariantName, hold, delay: parts.length === 5 ? Number(parts[4]) : 0, ...(key && key !== heldKey({ variant: parts[1] as SwapVariantName }) ? { key } : {}) };
}

export type Kind = "picker-own" | "picker-enemy" | "menu" | "yesno-accept" | "yesno-quit" | "yesno-other" | "cant" | "exit" | "transition";
/** [t, kind, ready, cursor, menuCursor, yesNoCursor, inEnemy, draws, buttons] */
export type Row = [number, Kind, number, number, number, number, number, number, string[]];
type Field = "cursor" | "menu" | "yesno";
export interface PlanStep {
  button: string;
  from: Kind;
  /** the response that ends the step: a cursor field moves, or the screen is at input in `kind` again */
  expect: { field: Field } | { kind: Kind };
}

/** The presses of a variant, in order (the same on both sides). */
export function planFor(variant: SwapVariantName): PlanStep[] {
  switch (variant) {
    case "no-accept":
      return [
        { button: "DOWN", from: "yesno-accept", expect: { field: "yesno" } },
        { button: "A", from: "yesno-accept", expect: { kind: "picker-enemy" } },
      ];
    case "no-quit":
      return [
        { button: "B", from: "picker-own", expect: { kind: "yesno-quit" } },
        { button: "DOWN", from: "yesno-quit", expect: { field: "yesno" } },
        { button: "A", from: "yesno-quit", expect: { kind: "picker-own" } },
      ];
    case "rechoose":
      return [
        { button: "A", from: "picker-own", expect: { kind: "menu" } },
        { button: "DOWN", from: "menu", expect: { field: "menu" } },
        { button: "DOWN", from: "menu", expect: { field: "menu" } },
        { button: "A", from: "menu", expect: { kind: "picker-own" } },
      ];
    case "menu-b":
      return [
        { button: "A", from: "picker-own", expect: { kind: "menu" } },
        { button: "B", from: "menu", expect: { kind: "picker-own" } },
      ];
    case "updown":
      return ["UP", "UP", "DOWN", "DOWN"].map((button) => ({ button, from: "picker-own" as Kind, expect: { field: "cursor" as Field } }));
    case "enemy-updown":
      return ["UP", "UP", "DOWN", "DOWN"].map((button) => ({ button, from: "picker-enemy" as Kind, expect: { field: "cursor" as Field } }));
    case "leftright":
      return ["RIGHT", "RIGHT", "LEFT", "LEFT"].map((button) => ({ button, from: "picker-own" as Kind, expect: { field: "cursor" as Field } }));
    case "enemy-leftright":
      return ["RIGHT", "RIGHT", "LEFT", "LEFT"].map((button) => ({ button, from: "picker-enemy" as Kind, expect: { field: "cursor" as Field } }));
    case "cancel":
      return [
        { button: "DOWN", from: "picker-own", expect: { field: "cursor" } },
        { button: "A", from: "picker-own", expect: { kind: "yesno-quit" } },
        { button: "DOWN", from: "yesno-quit", expect: { field: "yesno" } },
        { button: "A", from: "yesno-quit", expect: { kind: "picker-own" } },
      ];
    case "enemy-cancel":
      return [
        { button: "DOWN", from: "picker-enemy", expect: { field: "cursor" } },
        { button: "DOWN", from: "picker-enemy", expect: { field: "cursor" } },
        { button: "A", from: "picker-enemy", expect: { kind: "yesno-quit" } },
        { button: "DOWN", from: "yesno-quit", expect: { field: "yesno" } },
        { button: "A", from: "yesno-quit", expect: { kind: "picker-enemy" } },
      ];
    case "enemy-back":
      return [
        { button: "DOWN", from: "picker-enemy", expect: { field: "cursor" } },
        { button: "A", from: "picker-enemy", expect: { kind: "picker-own" } },
      ];
  }
}

const FIELD_COLUMN: Record<Field, number> = { cursor: 3, menu: 4, yesno: 5 };
export interface Segment {
  step: number;
  button: string;
  /** advances from the press to the response; null: no response before the next press / the end of the log */
  frames: number | null;
  draws: number | null;
  /** [cursor, menuCursor, yesNoCursor] at the response */
  after: [number, number, number] | null;
}

/** The variant's segments off one side's rows: each plan step is the first press of its button in its kind at input, after the previous step's response. */
export function segments(rows: Row[], plan: PlanStep[]): Segment[] {
  const out: Segment[] = [];
  let at = 0;
  plan.forEach((step, n) => {
    const i = rows.findIndex((r, k) => k >= at && r[8].length === 1 && r[8][0] === step.button && r[1] === step.from && r[2] === 1);
    if (i < 0) {
      out.push({ step: n, button: step.button, frames: null, draws: null, after: null });
      return;
    }
    const next = rows.findIndex((r, k) => k > i && r[8].length > 0);
    const limit = next < 0 ? rows.length - 1 : next;
    let j = -1;
    for (let k = i + 1; k <= limit; k += 1) {
      const r = rows[k]!;
      const hit = "field" in step.expect ? r[FIELD_COLUMN[step.expect.field]] !== rows[i]![FIELD_COLUMN[step.expect.field]] : r[1] === step.expect.kind && r[2] === 1;
      if (hit) {
        j = k;
        break;
      }
    }
    if (j < 0) {
      out.push({ step: n, button: step.button, frames: null, draws: null, after: null });
      at = i + 1;
      return;
    }
    const a = rows[i]!;
    const b = rows[j]!;
    out.push({ step: n, button: step.button, frames: b[0] - a[0], draws: b[7] - a[7], after: [b[3], b[4], b[5]] });
    at = j;
  });
  return out;
}

const isHoldStart = (r: Row, list?: Kind): boolean => (list ? r[1] === list : r[1] === "picker-own" || r[1] === "picker-enemy") && r[2] === 1 && r[8].length === 1 && DIRECTIONS.includes(r[8][0]!);
/** Which run of presses is the hold: the first directional press on the variant's list (the plain presses that bring the screen to the beaten trainer's list come before it, and the ROM's own policy presses after it may repeat the held key), at most `hold` frames long. */
export interface HoldWindow {
  list?: Kind;
  hold?: number;
}
const runEnd = (rows: Row[], first: number, w: HoldWindow): number => {
  let last = first;
  while (rows[last + 1] && rows[last + 1]![8].length === 1 && rows[last + 1]![8][0] === rows[first]![8][0] && rows[last + 1]![0] === rows[last]![0] + 1 && (!w.hold || rows[last + 1]![0] - rows[first]![0] < w.hold)) last += 1;
  return last;
};
const DIRECTIONS = ["UP", "DOWN", "LEFT", "RIGHT"];
export interface HoldRecord {
  /** advances at which the cursor moved, from the first held advance */
  changes: number[];
  pressed: number;
  cursorAfter: number | null;
  draws: number | null;
  /** rpa7: the advances (from the first held advance) whose Random() draws exceed the one VBlank draw, with the extra count: the balls' SpriteCB_Pokeball rolls (own list only; the trainer's balls are gray) */
  rolls: [number, number][];
}
const valueAt = (rows: Row[], t: number, col: number): number | null => {
  let v: number | null = null;
  for (const r of rows) {
    if (r[0] > t) break;
    v = r[col] as number;
  }
  return v;
};
/** The held DOWN of `updown:hold` off one side's rows: the cursor's changes while the key is down, and its place one advance after the last held advance. */
export function holdRecord(rows: Row[], w: HoldWindow = {}): HoldRecord | null {
  const first = rows.findIndex((r) => isHoldStart(r, w.list));
  if (first < 0) return null;
  const last = runEnd(rows, first, w);
  const t0 = rows[first]![0];
  const tEnd = rows[last]![0] + 1;
  const changes: number[] = [];
  let prev = rows[first]![3];
  for (const r of rows.slice(first + 1)) {
    if (r[0] > tEnd) break;
    if (r[3] !== prev) changes.push(r[0] - t0);
    prev = r[3];
  }
  const rowAt = (t: number) => rows.filter((r) => r[0] <= t).pop();
  const end = rowAt(tEnd);
  const rolls: [number, number][] = [];
  for (let k = first + 1; k < rows.length && rows[k]![0] <= tEnd; k += 1) {
    const dt = rows[k]![0] - rows[k - 1]![0];
    const extra = rows[k]![7] - rows[k - 1]![7] - dt;
    if (extra > 0) rolls.push([rows[k]![0] - t0, extra]);
  }
  return { changes, pressed: rows[last]![0] - t0 + 1, cursorAfter: valueAt(rows, tEnd, 3), draws: end ? end[7] - rows[first]![7] : null, rolls };
}

/** The held key's cursor changes as [advance from the first held advance, the cursor landed on], same window as `holdRecord.changes`. */
export function holdChanges(rows: Row[], w: HoldWindow = {}): [number, number][] {
  const first = rows.findIndex((r) => isHoldStart(r, w.list));
  if (first < 0) return [];
  const last = runEnd(rows, first, w);
  const t0 = rows[first]![0];
  const tEnd = rows[last]![0] + 1;
  const out: [number, number][] = [];
  let prev = rows[first]![3];
  for (const r of rows.slice(first + 1)) {
    if (r[0] > tEnd) break;
    if (r[3] !== prev) out.push([r[0] - t0, r[3]]);
    prev = r[3];
  }
  return out;
}

/** The balls whose landing the ROM's CPU time may move by one frame, and the ones the engine prices costly (its rule): rpa4b's phase band. */
export interface PhaseBand {
  phase: readonly number[];
  lag: readonly number[];
}
export const KNOWN_PHASE = "rom-key-lag-frame-phase";
export const KNOWN_QUIT_RETURN = "rom-quit-return-lag-phase";

/** Class `rom-quit-return-lag-phase` (rpa7b): the own list's return after NO at "Quit swapping?" opened from CANCEL. The ROM's case-7 pass of Swap_Task_ScreenInfoTransitionIn (the info text; no species or category on CANCEL) ends 3..12 scanlines
 * before the next VBlank, so the list is ready 38 advances after the NO's A (the engine's value); a frame's extra CPU load (the sound mixer's heavy frame, every 25th) tips the pass over and the ROM takes one lag frame: 39. The class is exactly that: the last step's
 * frames and draws are one more on the ROM, every other row equal (evidence/rpa7b: sweep of 40 press phases, 38 on 38 and 39 on 2, 25 frames apart; the ball cursor's pass is ~355 scanlines and lags in 40 of 40, which is the engine's B path). */
export function quitReturnLagClass(variant: string, rows: CompareRow[]): boolean {
  if (variant !== "cancel") return false;
  const bad = rows.filter((x) => !x.match);
  const last = rows.filter((x) => x.row.startsWith(`step${Math.max(...rows.map((y) => Number(/^step(\d+)\./.exec(y.row)![1])))}.`));
  const names = last.filter((x) => x.row.endsWith(".frames") || x.row.endsWith(".draws")).map((x) => x.row);
  return bad.length === 2 && bad.every((x) => names.includes(x.row) && typeof x.rom === "number" && typeof x.engine === "number" && x.rom === x.engine + 1);
}

/** Class `rom-key-lag-frame-phase` for the swap list's held key (rpa4b; the rental screen's holdLagClass on the list's two-cursor walk): the ROM's cursor changes go the engine's way (same cursors in the same order),
 * the first intervals are the engine's, and an interval that follows a landing on a band ball is the engine's, one frame longer where the engine prices the ball cheap, or one frame shorter where it prices it costly
 * (the frame's CPU time tipped the scanline margin of a +1..+14 landing over, or back: evidence/rpa4b/sc5, 78 px and 72 px balls in one view, margin sign = the ROM's interval). Nothing else differs.
 * The engine's changes past the ROM's list must fall after the hold's end once shifted (the last landing's own interval may add one more frame, where the engine prices it cheap); the ROM's extra changes after the engine's list ends go on at 5 or 6 frames, alternating cursors, inside the hold. */
export function swapHoldLagClass(engine: [number, number][], rom: [number, number][], band: PhaseBand, frames: number, period = 2): { accepted: boolean; shift: number } {
  let shift = 0, prevE = 0, prevR = 0;
  const n = Math.min(engine.length, rom.length);
  for (let k = 0; k < n; k += 1) {
    if (engine[k]![1] !== rom[k]![1]) return { accepted: false, shift };
    const d = (rom[k]![0] - prevR) - (engine[k]![0] - prevE);
    const slot = k > 0 ? rom[k - 1]![1] : -1;
    const allowed = k === 0 || !band.phase.includes(slot) ? [0] : band.lag.includes(slot) ? [0, -1] : [0, 1];
    if (!allowed.includes(d)) return { accepted: false, shift };
    shift += d;
    prevE = engine[k]![0];
    prevR = rom[k]![0];
  }
  const lastSlot = n > 0 ? rom[n - 1]![1] : -1;
  const lastExtra = band.phase.includes(lastSlot) && !band.lag.includes(lastSlot) ? 1 : 0;
  for (let k = n; k < engine.length; k += 1) if (engine[k]![0] + shift + lastExtra <= frames) return { accepted: false, shift };
  for (let k = n; k < rom.length; k += 1) {
    const iv = rom[k]![0] - rom[k - 1]![0];
    if (k < period || rom[k]![1] !== rom[k - period]![1] || (iv !== 5 && iv !== 6) || rom[k]![0] > frames) return { accepted: false, shift };
  }
  return { accepted: true, shift };
}

export interface CompareRow {
  row: string;
  rom: unknown;
  engine: unknown;
  match: boolean;
}
const cmp = (row: string, rom: unknown, engine: unknown): CompareRow => ({ row, rom, engine, match: JSON.stringify(rom) === JSON.stringify(engine) });

/** The rows of one variant, frame rows first (a frame difference is the cause of every later one), then the draws, then the cursors. */
export function compareVariant(spec: SwapVariantSpec, rom: Row[], engine: Row[], band?: PhaseBand): { rows: CompareRow[]; match: boolean; known?: string } {
  const rows: CompareRow[] = [];
  if (spec.hold > 0) {
    const w: HoldWindow = { list: isEnemyVariant(spec.variant) ? "picker-enemy" : "picker-own", hold: spec.hold };
    const r = holdRecord(rom, w);
    const e = holdRecord(engine, w);
    rows.push(cmp("hold.changeFrames", r?.changes ?? null, e?.changes ?? null));
    rows.push(cmp("hold.pressed", r?.pressed ?? null, e?.pressed ?? null));
    rows.push(cmp("hold.draws", r?.draws ?? null, e?.draws ?? null));
    rows.push(cmp("hold.cursorAfter", r?.cursorAfter ?? null, e?.cursorAfter ?? null));
    rows.push(cmp("hold.rollFrames", r?.rolls ?? null, e?.rolls ?? null));
    const bad = rows.filter((x) => !x.match).map((x) => x.row);
    // a phase-class landing moves the cursor's frames by one, and the balls' roll with it (the stalled frames before it differ): only with a changeFrames difference may rolls and the window's draws differ
    const classRows = bad.includes("hold.changeFrames") ? ["hold.changeFrames", "hold.cursorAfter", "hold.rollFrames", "hold.draws"] : [];
    if (band && bad.length > 0 && bad.every((x) => classRows.includes(x))) {
      const re = holdChanges(rom, w), ee = holdChanges(engine, w);
      const last = (c: [number, number][], fallback: number | null) => (c.length > 0 ? c[c.length - 1]![1] : fallback);
      const tail = (x: HoldRecord | null, c: [number, number][]) => x !== null && x.cursorAfter === last(c, null);
      if (swapHoldLagClass(ee, re, band, r?.pressed ?? 0, holdPeriod(spec)).accepted && tail(r, re) && tail(e, ee)) return { rows, match: false, known: KNOWN_PHASE };
    }
  } else {
    const plan = planFor(spec.variant);
    const r = segments(rom, plan);
    const e = segments(engine, plan);
    plan.forEach((s, n) => rows.push(cmp(`step${n}.${s.button}@${s.from}.frames`, r[n]!.frames, e[n]!.frames)));
    plan.forEach((s, n) => rows.push(cmp(`step${n}.${s.button}@${s.from}.draws`, r[n]!.draws, e[n]!.draws)));
    plan.forEach((s, n) => rows.push(cmp(`step${n}.${s.button}@${s.from}.cursorsAfter`, r[n]!.after, e[n]!.after)));
    if (!rows.every((x) => x.match) && quitReturnLagClass(spec.variant, rows)) return { rows, match: false, known: KNOWN_QUIT_RETURN };
  }
  return { rows, match: rows.every((x) => x.match) };
}
