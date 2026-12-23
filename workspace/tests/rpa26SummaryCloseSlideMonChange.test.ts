// rpa26 (#251 / #253): a mon change taken while the move select's close slide still runs draws the rest of the slide (ROM frames 125-127 of the swap SUMMARY capture, seed 3026001 power-v1/weakest:
// the panel's last columns slide out and the species window stays unplaced until the slide task ends). Tier 1, no ROM.
import { describe, expect, it } from "vitest";
import frontierMonsData from "../src/data/gen/battle-frontier-mons.json" with { type: "json" };
import naturesData from "../src/data/gen/natures.json" with { type: "json" };
import type { FactoryRentalRecord } from "../src/engine/battleScenario.ts";
import { stepSettledBattlePartySummary } from "../src/engine/battlePartySummary.ts";
import { renderBattlePartySummary } from "../src/engine/battlePartySummaryRender.ts";
import { createFactoryCorpusPartyMember } from "../src/engine/factoryCorpusParty.ts";
import { createFactoryRentalPresentation } from "../src/engine/factoryRentalPresentation.ts";
import { renderSummaryBattleMoveSelectPage, renderSummaryMonTransition } from "../src/engine/summaryInfoPage.ts";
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
const KEYS = (...names: GbaButton[]) => new Set<GbaButton>(names);
const step = (s: SummaryScreenState, ...keys: GbaButton[]) => stepSettledBattlePartySummary(advanceSummaryScreen(s), KEYS(...keys), rentals);

function selectOpen(): SummaryScreenState {
  let s: SummaryScreenState = { ...openSummaryScreen(1, { mode: "SUMMARY_MODE_NORMAL", returnTarget: "factorySwap" }), transition: null, isOpen: true, page: "battleMoves", inputLockTicks: 0 };
  s = requestSummaryMoveSelect(s, 0);
  for (let i = 0; i < 4; i += 1) s = advanceSummaryScreen(s);
  return s;
}

const W = 240;
// the left pane below the portrait: the species window and the sliding effect panel's columns
const LEFT_PANE = [8, 109, 80, 160] as const;
const region = (fb: Uint8Array): string => {
  const out: number[] = [];
  for (let y = LEFT_PANE[1]; y < LEFT_PANE[3]; y += 1) for (let x = LEFT_PANE[0]; x < LEFT_PANE[2]; x += 1) out.push(fb[(y * W + x) * 4]!, fb[(y * W + x) * 4 + 1]!, fb[(y * W + x) * 4 + 2]!);
  return out.join(",");
};

describe("rpa26 a mon change started mid close slide", () => {
  const closed = step(selectOpen(), "B");
  const first = step(closed, "UP");

  it("takes the key at once and keeps the slide beside the mon change", () => {
    expect(first.monTransition).not.toBeNull();
    expect(first.moveCloseSlide).toBeDefined();
  });

  it("draws the slide's panel in the mon change's first renders (the same left pane as the plain slide)", () => {
    let s = first;
    for (let i = 0; i < 3; i += 1) {
      expect(s.moveCloseSlide).toBeDefined();
      const slide = s.moveCloseSlide!;
      const plain = renderSummaryBattleMoveSelectPage(rentals, s.monTransition!.fromSlot, 40, slide, false, "battleMoves");
      const withSlide = renderSummaryMonTransition(rentals, s.monTransition!, 40, false, s.page, slide);
      expect(region(withSlide)).toBe(region(plain));
      s = step(s);
    }
  });

  it("the slide-less render differs from the slide's (the pre-rpa26 draw: species window and a closed panel)", () => {
    const slide = first.moveCloseSlide!;
    const withSlide = renderSummaryMonTransition(rentals, first.monTransition!, 40, false, first.page, slide);
    const without = renderSummaryMonTransition(rentals, first.monTransition!, 40, false, first.page);
    expect(region(without)).not.toBe(region(withSlide));
  });

  it("the battle party summary route draws the slide too", () => {
    const fb = new Uint8Array(240 * 160 * 4);
    renderBattlePartySummary(fb, first, rentals as never, () => { throw new Error("host drawn"); });
    const plain = renderSummaryBattleMoveSelectPage(rentals, first.monTransition!.fromSlot, 40, first.moveCloseSlide!, false, "battleMoves");
    expect(region(fb)).toBe(region(plain));
  });

  it("the slide ends after its last render: the settled mon change draws the species window again", () => {
    let s = first;
    for (let i = 0; i < 6; i += 1) s = step(s);
    expect(s.moveCloseSlide).toBeUndefined();
    expect(s.monTransition).not.toBeNull();
  });
});
