// rpa4: the swap screen's player actions no replay drove (NO at "Accept?" and at "Quit swapping?", the option popup's RECHOOSE and B, UP / DOWN on the own list, a held
// DOWN), ROM against engine. The ROM (tools/audio/romRoundDriver.py --swap-variant, romSwapVariant.py) logs the screen as rows
// [t, kind, ready, cursor, menuCursor, yesNoCursor, inEnemy, draws, buttons] (t = advances since the screen opened, draws = LCG steps since); swapVariantEngine.ts plays the same
// presses on a FactorySession's swap screen and logs the same rows. Both sides go through `segments`: frames and draws from each press to the next accepted input (or the
// cursor it moves), then the cursors after. Frame rows come first in the compare, so a different next trainer is named by the screen frame that caused it.
// Pure (no oracle, no engine).

export const SWAP_VARIANTS = ["no-accept", "no-quit", "rechoose", "menu-b", "updown"] as const;
export type SwapVariantName = (typeof SWAP_VARIANTS)[number];
export const HOLD_DEFAULT = 80;
export interface SwapVariantSpec {
  battle: number;
  variant: SwapVariantName;
  /** DOWN held this many advances (updown only); 0 = the UP, UP, DOWN, DOWN presses. */
  hold: number;
  /** idle advances at the own list's input before the hold starts */
  delay: number;
  /** the held button when it is UP (absent = DOWN) */
  key?: "UP";
}

/** `N:variant[:hold[:frames[:delay[:up]]]]` (the REPLAY_SWAP_VARIANT / --swap-variant value), as romSwapVariant.parse_swap_variant. */
export function parseSwapVariant(text: string): SwapVariantSpec {
  let parts = text.split(":");
  const up = parts.length === 6 && parts[5] === "up";
  if (up) parts = parts.slice(0, 5);
  if (parts.length < 2 || parts.length > 5 || !/^\d+$/.test(parts[0]!) || !(SWAP_VARIANTS as readonly string[]).includes(parts[1]!)) {
    throw new Error(`swap variant must be N:${SWAP_VARIANTS.join("|")}[:hold[:frames]], got "${text}"`);
  }
  let hold = 0;
  if (parts.length > 2) {
    if (parts[1] !== "updown" || parts[2] !== "hold" || (parts.length >= 4 && !/^\d+$/.test(parts[3]!)) || (parts.length === 5 && !/^\d+$/.test(parts[4]!))) throw new Error(`only updown takes :hold[:frames[:delay]], got "${text}"`);
    hold = parts.length >= 4 ? Number(parts[3]) : HOLD_DEFAULT;
  }
  return { battle: Number(parts[0]), variant: parts[1] as SwapVariantName, hold, delay: parts.length === 5 ? Number(parts[4]) : 0, ...(up ? { key: "UP" as const } : {}) };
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

export interface HoldRecord {
  /** advances at which the cursor moved, from the first held advance */
  changes: number[];
  pressed: number;
  cursorAfter: number | null;
  draws: number | null;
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
export function holdRecord(rows: Row[]): HoldRecord | null {
  const first = rows.findIndex((r) => r[1] === "picker-own" && r[2] === 1 && r[8].length === 1 && (r[8][0] === "DOWN" || r[8][0] === "UP"));
  if (first < 0) return null;
  const key = rows[first]![8][0];
  let last = first;
  while (rows[last + 1] && rows[last + 1]![8].length === 1 && rows[last + 1]![8][0] === key && rows[last + 1]![0] === rows[last]![0] + 1) last += 1;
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
  return { changes, pressed: rows[last]![0] - t0 + 1, cursorAfter: valueAt(rows, tEnd, 3), draws: end ? end[7] - rows[first]![7] : null };
}

/** The held key's cursor changes as [advance from the first held advance, the cursor landed on], same window as `holdRecord.changes`. */
export function holdChanges(rows: Row[]): [number, number][] {
  const first = rows.findIndex((r) => r[1] === "picker-own" && r[2] === 1 && r[8].length === 1 && (r[8][0] === "DOWN" || r[8][0] === "UP"));
  if (first < 0) return [];
  let last = first;
  while (rows[last + 1] && rows[last + 1]![8].length === 1 && rows[last + 1]![8][0] === rows[first]![8][0] && rows[last + 1]![0] === rows[last]![0] + 1) last += 1;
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

/** Class `rom-key-lag-frame-phase` for the swap list's held key (rpa4b; the rental screen's holdLagClass on the list's two-cursor walk): the ROM's cursor changes go the engine's way (same cursors in the same order),
 * the first intervals are the engine's, and an interval that follows a landing on a band ball is the engine's, one frame longer where the engine prices the ball cheap, or one frame shorter where it prices it costly
 * (the frame's CPU time tipped the scanline margin of a +1..+14 landing over, or back: evidence/rpa4b/sc5, 78 px and 72 px balls in one view, margin sign = the ROM's interval). Nothing else differs.
 * The engine's changes past the ROM's list must fall after the hold's end once shifted (the last landing's own interval may add one more frame, where the engine prices it cheap); the ROM's extra changes after the engine's list ends go on at 5 or 6 frames, alternating cursors, inside the hold. */
export function swapHoldLagClass(engine: [number, number][], rom: [number, number][], band: PhaseBand, frames: number): { accepted: boolean; shift: number } {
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
    if (k < 2 || rom[k]![1] !== rom[k - 2]![1] || (iv !== 5 && iv !== 6) || rom[k]![0] > frames) return { accepted: false, shift };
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
  if (spec.variant === "updown" && spec.hold > 0) {
    const r = holdRecord(rom);
    const e = holdRecord(engine);
    rows.push(cmp("hold.changeFrames", r?.changes ?? null, e?.changes ?? null));
    rows.push(cmp("hold.pressed", r?.pressed ?? null, e?.pressed ?? null));
    rows.push(cmp("hold.draws", r?.draws ?? null, e?.draws ?? null));
    rows.push(cmp("hold.cursorAfter", r?.cursorAfter ?? null, e?.cursorAfter ?? null));
    const bad = rows.filter((x) => !x.match).map((x) => x.row);
    if (band && bad.length > 0 && bad.every((x) => x === "hold.changeFrames" || x === "hold.cursorAfter")) {
      const re = holdChanges(rom), ee = holdChanges(engine);
      const last = (c: [number, number][], fallback: number | null) => (c.length > 0 ? c[c.length - 1]![1] : fallback);
      const tail = (x: HoldRecord | null, c: [number, number][]) => x !== null && x.cursorAfter === last(c, null);
      if (swapHoldLagClass(ee, re, band, r?.pressed ?? 0).accepted && tail(r, re) && tail(e, ee)) return { rows, match: false, known: KNOWN_PHASE };
    }
  } else {
    const plan = planFor(spec.variant);
    const r = segments(rom, plan);
    const e = segments(engine, plan);
    plan.forEach((s, n) => rows.push(cmp(`step${n}.${s.button}@${s.from}.frames`, r[n]!.frames, e[n]!.frames)));
    plan.forEach((s, n) => rows.push(cmp(`step${n}.${s.button}@${s.from}.draws`, r[n]!.draws, e[n]!.draws)));
    plan.forEach((s, n) => rows.push(cmp(`step${n}.${s.button}@${s.from}.cursorsAfter`, r[n]!.after, e[n]!.after)));
  }
  return { rows, match: rows.every((x) => x.match) };
}
