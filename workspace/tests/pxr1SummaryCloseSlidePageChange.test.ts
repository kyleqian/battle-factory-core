// pxr1 (#251): a page change (LEFT / RIGHT) taken while the move select's close slide still runs draws the rest of the slide
// (ROM `summary-battle-move-close-right-n3` frame 213, 774 px -> 0): Task_SlidePowerAccWindow writes the Battle Moves page's own
// tilemap buffer, so the panel's last columns ride that layer, and the species window stays unplaced until the task ends. Tier 1, no ROM.
import { describe, expect, it } from "vitest";
import frontierMonsData from "../src/data/gen/battle-frontier-mons.json" with { type: "json" };
import naturesData from "../src/data/gen/natures.json" with { type: "json" };
import type { FactoryRentalRecord } from "../src/engine/battleScenario.ts";
import { stepSettledBattlePartySummary } from "../src/engine/battlePartySummary.ts";
import { renderBattlePartySummary } from "../src/engine/battlePartySummaryRender.ts";
import { createFactoryCorpusPartyMember } from "../src/engine/factoryCorpusParty.ts";
import { createFactoryRentalPresentation } from "../src/engine/factoryRentalPresentation.ts";
import { renderSummaryBattleMoveSelectPage, renderSummaryPageCleared, renderSummaryPageTransition } from "../src/engine/summaryInfoPage.ts";
import { advanceSummaryScreen, openSummaryScreen, requestSummaryMoveSelect, type SummaryScreenState } from "../src/engine/summaryScreen.ts";
import type { GbaButton } from "../src/input.ts";

const natureByName = new Map(naturesData.natures.map((row) => [row.name, row.index]));
function record(setId: number): FactoryRentalRecord {
  const set = frontierMonsData.entries[setId]!;
  const personality = natureByName.get(set.nature)!;
  const input = { setId, personality, fixedIv: 31, abilitySlot: (personality & 1) as 0 | 1, otId: 0x89ab_cdef };
  return Object.freeze({ ...input, abilitySlot: createFactoryCorpusPartyMember(input).abilitySlot }) as FactoryRentalRecord;
}
const rentals = [record(664), record(678), record(527)].map((r) => createFactoryRentalPresentation(r));
const step = (s: SummaryScreenState, ...keys: GbaButton[]) => stepSettledBattlePartySummary(advanceSummaryScreen(s), new Set<GbaButton>(keys), rentals);

function selectOpen(): SummaryScreenState {
  let s: SummaryScreenState = { ...openSummaryScreen(1, { mode: "SUMMARY_MODE_NORMAL", returnTarget: "factorySwap" }), transition: null, isOpen: true, page: "battleMoves", inputLockTicks: 0 };
  s = requestSummaryMoveSelect(s, 0);
  for (let i = 0; i < 4; i += 1) s = advanceSummaryScreen(s);
  return s;
}

const W = 240;
const box = (fb: Uint8Array, x0: number, y0: number, x1: number, y1: number): string => {
  const out: number[] = [];
  for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) out.push(fb[(y * W + x) * 4]!, fb[(y * W + x) * 4 + 1]!, fb[(y * W + x) * 4 + 2]!);
  return out.join(",");
};
// the left pane below the portrait: the species window and the sliding effect panel's columns
const leftPane = (fb: Uint8Array): string => box(fb, 8, 109, 80, 160);

const closed = step(selectOpen(), "B");

describe("pxr1 a page change taken mid move-select close slide", () => {
  it("takes the key at once and keeps the slide beside the page transition", () => {
    const first = step(closed, "RIGHT");
    expect(first.pageTransition).not.toBeNull();
    expect(first.moveCloseSlide).toBeDefined();
  });

  it("RIGHT: the outgoing page's layer stays fixed, so every render of the slide draws the plain slide's left pane", () => {
    let s = step(closed, "RIGHT");
    let drawn = 0;
    while (s.moveCloseSlide && s.pageTransition) {
      const slide = s.moveCloseSlide;
      const plain = renderSummaryBattleMoveSelectPage(rentals, s.selectedSlot, 40, slide, false, "battleMoves");
      const t = s.pageTransition;
      const withSlide = t.elapsed === 0 ? null : t.elapsed <= 2 ? renderSummaryPageCleared(rentals, s.selectedSlot, 40, t.fromPage, false, slide) : renderSummaryPageTransition(rentals, s.selectedSlot, t, 40, false, slide);
      if (withSlide) {
        // the plain slide's species window is hidden too; the cleared page clears the BG0 windows, so compare the panel columns only
        expect(box(withSlide, 24, 109, 80, 160)).toBe(box(plain, 24, 109, 80, 160));
        const without = t.elapsed <= 2 ? renderSummaryPageCleared(rentals, s.selectedSlot, 40, t.fromPage, false) : renderSummaryPageTransition(rentals, s.selectedSlot, t, 40, false);
        if (slide.elapsed < 4 && slide.elapsed >= 1) expect(leftPane(without)).not.toBe(leftPane(withSlide));
        drawn += 1;
      }
      s = step(s);
    }
    expect(drawn).toBeGreaterThan(0);
  });

  it("the settled route draws the slide on the page change's first render too (the outgoing page holds one callback)", () => {
    const first = step(closed, "RIGHT");
    const fb = new Uint8Array(240 * 160 * 4);
    renderBattlePartySummary(fb, first, rentals as never, () => { throw new Error("host drawn"); });
    const plain = renderSummaryBattleMoveSelectPage(rentals, first.selectedSlot, 40, first.moveCloseSlide!, false, "battleMoves");
    expect(leftPane(fb)).toBe(leftPane(plain));
  });

  it("LEFT: the slide rides the leaving Battle Moves layer, which scrolls right with the page", () => {
    let s = step(closed, "LEFT");
    expect(s.pageTransition?.fromPage).toBe("battleMoves");
    // find a render with the slide running while the layer has moved 32 px
    while (s.pageTransition && s.pageTransition.elapsed < 1) s = step(s);
    const t = s.pageTransition!;
    const slide = s.moveCloseSlide;
    expect(slide).toBeDefined();
    const withSlide = renderSummaryPageTransition(rentals, s.selectedSlot, t, 40, false, slide);
    const without = renderSummaryPageTransition(rentals, s.selectedSlot, t, 40, false);
    expect(box(withSlide, 0, 0, 240, 100)).toBe(box(without, 0, 0, 240, 100));
    expect(box(withSlide, 24, 109, 120, 160)).not.toBe(box(without, 24, 109, 120, 160));
  });

  it("the slide ends after its last render: a later transition render draws the species window again", () => {
    let s = step(closed, "RIGHT");
    for (let i = 0; i < 6; i += 1) s = step(s);
    expect(s.moveCloseSlide).toBeUndefined();
  });
});
