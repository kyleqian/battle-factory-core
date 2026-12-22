// rpa25: the move position switch's second selector loses key reads like the first selector does. Task_HandleInput_MovePositionSwitch
// calls the same ChangeSelectedMove (pokemon_summary_screen.c:2051 / 1964) as Task_HandleInput_MoveSelect, which runs PrintMoveDetails(move)
// for the new row; the second selector never reaches CANCEL (taskData[0] = 3), so every step is a step onto a move: the description
// width rule (rpa18) applies. ROM (rpa24): the switch's DOWN takes the next key 2 advances later (3 on seed 3026003), the engine said 1.
import { describe, expect, it } from "vitest";
import frontierMonsData from "../src/data/gen/battle-frontier-mons.json" with { type: "json" };
import naturesData from "../src/data/gen/natures.json" with { type: "json" };
import type { FactoryRentalRecord } from "../src/engine/battleScenario.ts";
import { createFactoryCorpusPartyMember } from "../src/engine/factoryCorpusParty.ts";
import { createFactoryRentalPresentation } from "../src/engine/factoryRentalPresentation.ts";
import { stepSettledBattlePartySummary } from "../src/engine/battlePartySummary.ts";
import { summaryMoveStepReadLoss } from "../src/engine/summaryMoveSelectLag.ts";
import { advanceSummaryScreen, openSummaryScreen, requestSummaryMoveSelect, summaryMoveSelectReadLost, type SummaryScreenState } from "../src/engine/summaryScreen.ts";
import type { GbaButton } from "../src/input.ts";

const natureByName = new Map(naturesData.natures.map((row) => [row.name, row.index]));
function record(setId: number): FactoryRentalRecord {
  const set = frontierMonsData.entries[setId]!;
  const personality = natureByName.get(set.nature)!;
  const input = { setId, personality, fixedIv: 31, abilitySlot: (personality & 1) as 0 | 1, otId: 0x89ab_cdef };
  return Object.freeze({ ...input, abilitySlot: createFactoryCorpusPartyMember(input).abilitySlot });
}
const rentals = [record(664), record(0), record(527)].map((r) => createFactoryRentalPresentation(r));
const mon = rentals[1]!;

const KEYS = (...names: GbaButton[]) => new Set<GbaButton>(names);
const step = (s: SummaryScreenState, ...keys: GbaButton[]) => stepSettledBattlePartySummary(advanceSummaryScreen(s), KEYS(...keys), rentals);
function switchOpen(): SummaryScreenState {
  let s: SummaryScreenState = { ...openSummaryScreen(1, { mode: "SUMMARY_MODE_NORMAL", returnTarget: "factorySwap" }), transition: null, isOpen: true, page: "battleMoves", inputLockTicks: 0 };
  s = requestSummaryMoveSelect(s, 0);
  for (let i = 0; i < 4; i += 1) s = advanceSummaryScreen(s);
  return step(s, "A");
}
/** Ticks until the ReadKeys the step lost have passed. */
function lostTicks(s: SummaryScreenState): number {
  let n = 0;
  for (let c = s; summaryMoveSelectReadLost(c); c = advanceSummaryScreen(c)) n += 1;
  return n;
}

describe("rpa25 the position switch's second selector takes summaryMoveStepReadLoss", () => {
  const losses = mon.moves.map((move) => summaryMoveStepReadLoss(move, "battleMoves"));
  it("the fixture mon has a short and a long description row", () => {
    expect(new Set(losses)).toEqual(new Set([1, 2]));
  });
  it.each([0, 1, 2, 3])("DOWN onto row %i loses the same ReadKeys passes as the first selector's step onto it", (row) => {
    let s = switchOpen();
    expect(s.moveSelect?.positionSwitch).toBeDefined();
    // walk the second selector to the row before `row` (wrapping), without the loss mattering, then step onto it
    const before = (row + 3) % 4;
    while (s.moveSelect!.positionSwitch!.secondMoveIndex !== before) s = step(s, "UP");
    const moved = step(s, "DOWN");
    expect(moved.moveSelect?.positionSwitch?.secondMoveIndex).toBe(row);
    expect(lostTicks(moved)).toBe(losses[row]);
  });
  it("UP takes the same loss (the step onto the row above)", () => {
    const moved = step(switchOpen(), "UP");
    expect(moved.moveSelect?.positionSwitch?.secondMoveIndex).toBe(3);
    expect(lostTicks(moved)).toBe(losses[3]);
  });
});
