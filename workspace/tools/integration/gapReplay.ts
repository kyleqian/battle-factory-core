// rpa3: the gap between two battles of a round, ROM against engine. The ROM (tools/audio/romRoundDriver.py --gap / --dwell) records, per gap, the frame of each
// event counted from the anchor (gMain.inBattle clearing, which is the engine's rngMode flip to "vblank": POSTWIN_IN_BATTLE_CLEAR_AGE ticks after the dismiss press)
// and the presses it made; the engine side (gapEngine.ts) replays those presses from its own anchor and records the same events. From the anchor on, every frame is
// one VBlank Random() draw on both sides, so equal event frames mean equal LCG steps; the rows also compare the steps themselves.
// Pure (no oracle, no engine): parsing, the ROM record's normalisation, the rows.

export const DWELL_SCREENS = ["goon", "postwin", "room", "intro"] as const; // intro (rpa3d): from the battle room's first frame
export type DwellScreen = (typeof DWELL_SCREENS)[number];
export interface Dwell {
  k: number;
  battle: number;
  screen: DwellScreen;
}

/** `K@N:screen` (the REPLAY_DWELL / --dwell value): hold the presses K frames on `screen` after battle N (0-based over the run). */
export function parseDwell(value: string): Dwell {
  const m = /^(\d+)@(\d+):(goon|postwin|room|intro)$/.exec(value);
  if (!m) throw new Error(`dwell must be K@N:goon|postwin|room|intro, got "${value}"`);
  return { k: Number(m[1]), battle: Number(m[2]), screen: m[3] as DwellScreen };
}

export const EVENTS = ["goonMenu", "roll", "prompt", "swapScreen", "nextBattle"] as const;
export type GapEvent = (typeof EVENTS)[number];
export interface Press {
  offset: number;
  buttons: string[];
}
/** One gap on one side; every frame is an offset from that side's anchor. `null` = the event did not happen in the gap. */
export interface GapSide {
  events: Record<GapEvent, number | null>;
  anchorToRollSteps: number | null;
  /** LCG steps from the anchor to the first trainer-selection draw (negative: the selection starts before the anchor). ROM: the roll frame's own VBlank draw comes first. */
  anchorToSelectionSteps: number | null;
  presses: Press[];
}

const LCG_MUL = 0x41c64e6d;
const LCG_ADD = 0x6073;
export const lcgNext = (x: number): number => (Math.imul(x >>> 0, LCG_MUL) + LCG_ADD) >>> 0;
/** How many LCG steps lead from a to b (null beyond `limit`): the Python driver's lcg_distance. */
export function lcgDistance(a: number, b: number, limit = 200_000): number | null {
  let x = a >>> 0;
  const target = b >>> 0;
  for (let i = 0; i <= limit; i += 1) {
    if (x === target) return i;
    x = lcgNext(x);
  }
  return null;
}

interface RomGapRecord {
  anchor: number | null;
  goonMenu: number | null;
  roll: { frame: number; draws: number } | null;
  prompt: number | null;
  swapScreen: number | null;
  nextBattle: number | null;
  anchorToRollSteps: number | null;
  presses: [number, string[]][];
}

/** Signed LCG steps from a to b: forward when b follows a, negative when a follows b (null beyond `limit` either way). */
export function lcgSignedDistance(a: number, b: number, limit = 200_000): number | null {
  const forward = lcgDistance(a, b, limit);
  if (forward !== null) return forward;
  const back = lcgDistance(b, a, limit);
  return back === null ? null : -back;
}

/** The ROM roll frame draws one VBlank Random() before the trainer selection (docs/parity-mac/round-replay.md, the search finds the engine's match at offset 1). */
export const ROM_ROLL_FRAME_VBLANK_DRAWS = 1;

/** The ROM driver's `between.gap` of one battle -> offsets from the anchor. Presses before the anchor belong to the battle's own end and are dropped. */
export function normalizeRomGap(gap: RomGapRecord): GapSide | null {
  if (gap.anchor === null) return null;
  const a = gap.anchor;
  const off = (v: number | null) => (v === null ? null : v - a);
  return {
    events: { goonMenu: off(gap.goonMenu), roll: off(gap.roll?.frame ?? null), prompt: off(gap.prompt), swapScreen: off(gap.swapScreen), nextBattle: off(gap.nextBattle) },
    anchorToRollSteps: gap.anchorToRollSteps,
    anchorToSelectionSteps: gap.anchorToRollSteps === null ? null : gap.anchorToRollSteps + ROM_ROLL_FRAME_VBLANK_DRAWS,
    presses: gap.presses.filter(([f]) => f >= a).map(([f, buttons]) => ({ offset: f - a, buttons })),
  };
}

export type RowVerdict = "MATCH" | "DIFF" | "ONE-SIDED";
export interface GapRow {
  row: string;
  rom: number | null;
  engine: number | null;
  /** rom - engine that counts as equal: the two sides read an event off different state (see EXPECTED_DELTA). */
  expected: number;
  verdict: RowVerdict;
  /** pre-roll rows hold the same text on both sides; post-roll rows follow the next trainer's text lengths (see the doc). */
  phase: "pre-roll" | "post-roll";
}
/**
 * Where the two sides read an event differs by a constant that no press timing moves (measured at every K of the batch):
 * the GO ON menu: the ROM's multichoice task is live a frame before the engine draws the cursor (engine = ROM + 1);
 * the roll: the ROM script resumes the frame after the task took A, the engine publishes the opponent on the accepting tick (ROM = engine + 1; the draw
 * cursor is aligned in the engine, see core.ts and the steps rows, which carry no delta).
 */
export const EXPECTED_DELTA = { goonMenu: -1, roll: 1 } as const;
const verdict = (rom: number | null, engine: number | null, expected = 0): RowVerdict =>
  rom === null || engine === null ? (rom === engine ? "MATCH" : "ONE-SIDED") : rom - engine === expected ? "MATCH" : "DIFF";
const diff = (a: number | null, b: number | null) => (a === null || b === null ? null : a - b);

/** The rows of one gap: the events' frames from the anchor, the intervals between them, and the LCG steps (anchor to the trainer roll; the roll's own draws). */
export function compareGap(rom: GapSide, engine: GapSide): GapRow[] {
  const rows: GapRow[] = [];
  const add = (row: string, r: number | null, e: number | null, phase: GapRow["phase"], expected = 0) => rows.push({ row, rom: r, engine: e, expected, verdict: verdict(r, e, expected), phase });
  const phaseOf = (event: GapEvent): GapRow["phase"] => (event === "goonMenu" || event === "roll" ? "pre-roll" : "post-roll");
  const delta = (event: GapEvent) => (event === "goonMenu" ? EXPECTED_DELTA.goonMenu : event === "roll" ? EXPECTED_DELTA.roll : 0);
  for (const event of EVENTS) add(`${event}Frame`, rom.events[event], engine.events[event], phaseOf(event), delta(event));
  add("anchorToRollFrames", rom.events.roll, engine.events.roll, "pre-roll", EXPECTED_DELTA.roll);
  add("goonMenuToRollFrames", diff(rom.events.roll, rom.events.goonMenu), diff(engine.events.roll, engine.events.goonMenu), "pre-roll", EXPECTED_DELTA.roll - EXPECTED_DELTA.goonMenu);
  const firstPress = (g: GapSide) => g.presses.find((p) => g.events.goonMenu !== null && p.offset >= g.events.goonMenu)?.offset ?? null;
  add("goonMenuToFirstPress", diff(firstPress(rom), rom.events.goonMenu), diff(firstPress(engine), engine.events.goonMenu), "pre-roll", -EXPECTED_DELTA.goonMenu);
  add("anchorToRollSteps", rom.anchorToRollSteps, engine.anchorToRollSteps, "pre-roll");
  add("anchorToSelectionSteps", rom.anchorToSelectionSteps, engine.anchorToSelectionSteps, "pre-roll");
  add("rollToPromptFrames", diff(rom.events.prompt, rom.events.roll), diff(engine.events.prompt, engine.events.roll), "post-roll");
  add("rollToNextBattleFrames", diff(rom.events.nextBattle, rom.events.roll), diff(engine.events.nextBattle, engine.events.roll), "post-roll");
  return rows;
}

/** A gap is a MATCH when every pre-roll row matches; the post-roll rows (the next trainer's text lengths) decide only when the engine played the ROM's next trainer. */
export function gapVerdict(rows: GapRow[], sameTrainer: boolean): "MATCH" | "DIFF" {
  return rows.every((r) => r.verdict === "MATCH" || (r.phase === "post-roll" && !sameTrainer)) ? "MATCH" : "DIFF";
}
