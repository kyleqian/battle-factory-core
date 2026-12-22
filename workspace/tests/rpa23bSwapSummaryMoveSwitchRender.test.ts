// rpa23b: what the swap SUMMARY's move position switch draws (ROM pixels, seed 3026001 power-v1/weakest, docs/parity-mac/round-replay.md "rpa23b"). Tier 1, no ROM: the select's "A SWITCH" prompt, the
// blue main selector with the red second selector over it, the details pane following the second selector, and the swap's staged redraw (names + PP, POWER/ACCURACY, description, icons + selectors).
import { describe, expect, it } from "vitest";
import frontierMonsData from "../src/data/gen/battle-frontier-mons.json" with { type: "json" };
import naturesData from "../src/data/gen/natures.json" with { type: "json" };
import type { FactoryRentalRecord } from "../src/engine/battleScenario.ts";
import { stepSettledBattlePartySummary } from "../src/engine/battlePartySummary.ts";
import { createFactoryCorpusPartyMember } from "../src/engine/factoryCorpusParty.ts";
import { createFactoryRentalPresentation } from "../src/engine/factoryRentalPresentation.ts";
import { renderSummaryBattleMoveSelectPage } from "../src/engine/summaryInfoPage.ts";
import { advanceSummaryScreen, openSummaryScreen, requestSummaryMoveSelect, summaryMoveSelectView, type SummaryMode, type SummaryScreenState } from "../src/engine/summaryScreen.ts";
import type { GbaButton } from "../src/input.ts";

const natureByName = new Map(naturesData.natures.map((row) => [row.name, row.index]));
function record(setId: number, moveOrder?: readonly [number, number, number, number]): FactoryRentalRecord {
  const set = frontierMonsData.entries[setId]!;
  const personality = natureByName.get(set.nature)!;
  const input = { setId, personality, fixedIv: 31, abilitySlot: (personality & 1) as 0 | 1, otId: 0x89ab_cdef, ...(moveOrder ? { moveOrder } : {}) };
  return Object.freeze({ ...input, abilitySlot: createFactoryCorpusPartyMember(input).abilitySlot }) as FactoryRentalRecord;
}
const ORDER_AFTER = [2, 1, 0, 3] as const;
const before = [record(664), record(678), record(527)].map((r) => createFactoryRentalPresentation(r));
const after = [record(664), record(678, ORDER_AFTER), record(527)].map((r) => createFactoryRentalPresentation(r));

const KEYS = (...names: GbaButton[]) => new Set<GbaButton>(names);
function selectOpen(mode: SummaryMode): SummaryScreenState {
  let s: SummaryScreenState = { ...openSummaryScreen(1, { mode, returnTarget: "factorySwap" }), transition: null, isOpen: true, page: "battleMoves", inputLockTicks: 0 };
  s = requestSummaryMoveSelect(s, 0);
  for (let i = 0; i < 4; i += 1) s = advanceSummaryScreen(s);
  return s;
}
const step = (s: SummaryScreenState, rentals: typeof before, ...keys: GbaButton[]) => stepSettledBattlePartySummary(advanceSummaryScreen(s), KEYS(...keys), rentals);
const settle = (s: SummaryScreenState, n = 6) => { let c = s; for (let i = 0; i < n; i += 1) c = advanceSummaryScreen(c); return c; };
const draw = (s: SummaryScreenState, rentals: typeof before) => renderSummaryBattleMoveSelectPage(rentals, 1, 40, summaryMoveSelectView(s)!, false, "battleMoves");

const W = 240;
type Box = readonly [x0: number, y0: number, x1: number, y1: number];
// inset by 3 px top and bottom: the selector's 2 px ring is not part of a row's own window
const rowBox = (row: number, x0: number, x1: number): Box => [x0, 35 + row * 16, x1, 45 + row * 16];
const NAMES = (row: number) => rowBox(row, 120, 176);
const PP = (row: number) => rowBox(row, 177, 238);
const ICON = (row: number) => rowBox(row, 88, 118);
const DESCRIPTION: Box = [84, 114, 238, 158];
const PROMPT: Box = [188, 2, 238, 14];
const region = (fb: Uint8Array, [x0, y0, x1, y1]: Box) => { const out: number[] = []; for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) out.push(fb[(y * W + x) * 4]!, fb[(y * W + x) * 4 + 1]!, fb[(y * W + x) * 4 + 2]!); return out; };
const same = (a: Uint8Array, b: Uint8Array, box: Box) => JSON.stringify(region(a, box)) === JSON.stringify(region(b, box));
/** Pixels of one exact colour in a move row's band, right of the left pane (the selector's own ramps; the 4/5/6 red = palette 12, the 7/8/9 blue = palette 3). */
function count(fb: Uint8Array, row: number, rgb: readonly [number, number, number]): number {
  let n = 0;
  for (let y = 32 + row * 16; y < 48 + row * 16; y += 1) for (let x = 84; x < W; x += 1) { const o = (y * W + x) * 4; if (fb[o] === rgb[0] && fb[o + 1] === rgb[1] && fb[o + 2] === rgb[2]) n += 1; }
  return n;
}
const RED = [255, 82, 49] as const;
const BLUE = [49, 173, 255] as const;

describe("rpa23b the select's prompt window", () => {
  it("SUMMARY_MODE_NORMAL shows 'A SWITCH' in the select (SwitchToMoveSelection); LOCK_MOVES keeps 'A INFO'; the settled page has INFO", () => {
    const normal = draw(selectOpen("SUMMARY_MODE_NORMAL"), before);
    const locked = draw(selectOpen("SUMMARY_MODE_LOCK_MOVES"), before);
    expect(same(normal, locked, PROMPT)).toBe(false);
    const noSelect = draw({ ...selectOpen("SUMMARY_MODE_NORMAL"), moveSelect: { ...selectOpen("SUMMARY_MODE_NORMAL").moveSelect!, promptSwitch: undefined } }, before);
    expect(same(locked, noSelect, PROMPT)).toBe(true);
  });
});

describe("rpa23b the position switch's selectors", () => {
  it("opening the switch: the blue main selector is under the red second selector on the same row, so the red shows alone", () => {
    const open = selectOpen("SUMMARY_MODE_NORMAL");
    expect(count(draw(open, before), 0, BLUE)).toBe(0);
    const sw = settle(step(open, before, "A"), 1);
    const fb = draw(sw, before);
    expect(count(fb, 0, RED)).toBe(count(draw(open, before), 0, RED));
    expect(count(fb, 0, BLUE)).toBe(0);
  });
  it("the second selector walks the rows (red there, blue main stays on the first row) and the details pane follows its move", () => {
    let s = step(selectOpen("SUMMARY_MODE_NORMAL"), before, "A");
    const first = draw(settle(s), before);
    s = settle(step(s, before, "DOWN"));
    const fb = draw(s, before);
    expect(count(fb, 1, RED)).toBeGreaterThan(300);
    expect(count(fb, 0, BLUE)).toBeGreaterThan(300);
    expect(count(fb, 0, RED)).toBe(0);
    expect(same(fb, first, DESCRIPTION)).toBe(false);
    // the pane is the one a plain select on row 1 prints
    let plain = step(selectOpen("SUMMARY_MODE_NORMAL"), before, "DOWN");
    plain = settle(plain);
    expect(same(fb, draw(plain, before), DESCRIPTION)).toBe(true);
  });
  it("the second selector keeps its own blink clock: reset by UP / DOWN, the main one is not", () => {
    let s = step(selectOpen("SUMMARY_MODE_NORMAL"), before, "A");
    s = settle(s, 30);
    const mainClock = s.moveSelect!.selectorAnimationClock;
    s = step(s, before, "DOWN");
    expect(s.moveSelect!.positionSwitch!.selectorAnimationClock).toBe(0);
    expect(s.moveSelect!.selectorAnimationClock).toBeGreaterThanOrEqual(mainClock);
  });
  it("B restores the red main selector and the first move's details", () => {
    let s = settle(step(step(selectOpen("SUMMARY_MODE_NORMAL"), before, "A"), before, "DOWN"));
    s = settle(step(s, before, "B"));
    const fb = draw(s, before);
    expect(count(fb, 0, RED)).toBeGreaterThan(300);
    expect(count(fb, 0, BLUE) + count(fb, 1, RED)).toBe(0);
    expect(same(fb, draw(selectOpen("SUMMARY_MODE_NORMAL"), before), DESCRIPTION)).toBe(true);
  });
});

describe("rpa23b the swap's redraw (ExitMovePositionSwitchMode(TRUE): names + PP, POWER/ACCURACY, description, then icons + selectors)", () => {
  // the party's moves are already swapped when the accepting A is taken, so the pages are drawn from the swapped rentals
  const switched = (): SummaryScreenState => { const s = step(settle(step(step(selectOpen("SUMMARY_MODE_NORMAL"), before, "A"), before, "DOWN"), 3), before, "DOWN"); return settle(s, 4); };
  const accepted = () => step(switched(), after, "A");
  const frames = () => { const out: Uint8Array[] = []; let s = accepted(); for (let i = 0; i < 8; i += 1) { out.push(draw(s, after)); s = advanceSummaryScreen(s); } return out; };

  it("the accepting tick still shows the old rows, selectors and details", () => {
    const f = frames();
    const old = draw(switched(), before);
    for (const row of [0, 2]) for (const [name, box] of [["names", NAMES(row)], ["pp", PP(row)], ["icon", ICON(row)]] as const) expect([row, name, same(f[0]!, old, box)]).toEqual([row, name, true]);
    expect(same(f[0]!, old, DESCRIPTION)).toBe(true);
    expect(count(f[0]!, 0, BLUE)).toBe(count(old, 0, BLUE));
    expect(count(f[0]!, 2, RED)).toBe(count(old, 2, RED));
  });
  it("rows two apart: names + PP arrive at +2, the description and the icons and selectors at +4 (rows one apart: the second PP at +3, the icons at +5)", () => {
    const f = frames();
    const done = f[7]!;
    expect(same(f[1]!, f[0]!, NAMES(0))).toBe(true);
    expect(same(f[2]!, done, NAMES(0))).toBe(true);
    expect(same(f[2]!, done, NAMES(2))).toBe(true);
    expect(same(f[2]!, done, PP(2))).toBe(true);
    expect(same(f[3]!, done, DESCRIPTION)).toBe(false);
    expect(same(f[3]!, done, ICON(0))).toBe(false);
    expect(same(f[4]!, done, DESCRIPTION)).toBe(true);
    expect(same(f[4]!, done, ICON(0))).toBe(true);
    expect(same(f[4]!, done, ICON(2))).toBe(true);
    expect(count(f[3]!, 0, BLUE)).toBeGreaterThan(300);
    expect(count(f[4]!, 0, BLUE)).toBe(0);
    expect(count(f[4]!, 2, RED)).toBeGreaterThan(300);
  });
  it("B (no swap) keeps the old selectors and details: POWER / ACCURACY changes at +1, the description at +2, the selectors at +3", () => {
    const start = switched();
    const old = draw(start, before);
    let s = step(start, before, "B");
    const f: Uint8Array[] = [];
    for (let i = 0; i < 5; i += 1) { f.push(draw(s, before)); s = advanceSummaryScreen(s); }
    const done = f[4]!;
    expect(same(f[0]!, old, DESCRIPTION)).toBe(true);
    expect(count(f[2]!, 2, RED)).toBeGreaterThan(300);
    expect(same(f[1]!, old, DESCRIPTION)).toBe(true);
    expect(same(f[1]!, done, DESCRIPTION)).toBe(false);
    expect(same(f[2]!, done, DESCRIPTION)).toBe(true);
    expect(count(f[2]!, 0, BLUE)).toBeGreaterThan(300);
    expect(count(f[3]!, 0, BLUE)).toBe(0);
    expect(count(f[3]!, 2, RED)).toBe(0);
    expect(count(f[3]!, 0, RED)).toBeGreaterThan(300);
  });
  it("settled, the page is the one a select parked on the second row over the swapped party draws, and a later redraw keeps the new order", () => {
    const done = frames()[7]!;
    const parked = draw(settle(step(settle(step(selectOpen("SUMMARY_MODE_NORMAL"), after, "DOWN"), 3), after, "DOWN")), after);
    for (const box of [NAMES(0), NAMES(2), PP(0), PP(2), ICON(0), ICON(2), DESCRIPTION]) expect(same(done, parked, box)).toBe(true);
    expect(same(done, draw(settle(accepted(), 30), after), NAMES(0))).toBe(true);
    expect(same(done, draw(selectOpen("SUMMARY_MODE_NORMAL"), before), NAMES(0))).toBe(false);
  });
});
