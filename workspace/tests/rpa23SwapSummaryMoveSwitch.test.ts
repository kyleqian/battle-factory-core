// rpa23: the swap screen's SUMMARY (SUMMARY_MODE_NORMAL, lockMovesFlag FALSE) lets a player switch two moves of an own Pokemon:
// A on a move in the Moves-page select, UP / DOWN for the second selector, A on another row = SwapMonMoves (moves, PP, PP Up fields), A on the same row or B = nothing.
// The party's order stays for every later battle (SetPlayerAndOpponentParties only runs on a challenge resume). Tier 1, no ROM: the pure screen rules, the round's party and the engine's swap session.
import { describe, expect, it } from "vitest";
import frontierMonsData from "../src/data/gen/battle-frontier-mons.json" with { type: "json" };
import naturesData from "../src/data/gen/natures.json" with { type: "json" };
import type { FactoryRentalRecord } from "../src/engine/battleScenario.ts";
import { healFactoryKernelParty } from "../src/engine/battleScenario.ts";
import { stepSettledBattlePartySummary } from "../src/engine/battlePartySummary.ts";
import { createFactoryCorpusPartyMember } from "../src/engine/factoryCorpusParty.ts";
import {
  advanceFactoryRoundBattleCommand,
  advanceFactoryRoundBattleResolution,
  advanceFactoryRoundPresentation,
  chooseFactoryRoundSwap,
  completeFactoryRoundPresentation,
  createFactoryRoundBattleOrchestrator,
  submitFactoryRoundPlayerDecision,
  switchFactoryRoundPlayerMoves,
  type FactoryRoundBattleOrchestratorState,
} from "../src/engine/factoryRoundBattleOrchestrator.ts";
import { createFactoryRentalPresentation } from "../src/engine/factoryRentalPresentation.ts";
import { summaryMoveStepReadLoss } from "../src/engine/summaryMoveSelectLag.ts";
import { switchRoundPlayerMoves } from "../src/engine/roundController.ts";
import { advanceSummaryScreen, openSummaryScreen, requestSummaryMoveSelect, summaryMoveSwitchSwap, type SummaryMode, type SummaryScreenState } from "../src/engine/summaryScreen.ts";
import type { GbaButton } from "../src/input.ts";
import { measureEngineSwapScreen, pumpEngineSwapSummary } from "../tools/integration/swapScreenFrames.ts";

const PLAYER_TRAINER_ID = 0x89ab_cdef;
const natureByName = new Map(naturesData.natures.map((row) => [row.name, row.index]));
function record(setId: number, fixedIv = 31): FactoryRentalRecord {
  const set = frontierMonsData.entries[setId]!;
  const personality = natureByName.get(set.nature)!;
  const input = { setId, personality, fixedIv, abilitySlot: (personality & 1) as 0 | 1, otId: PLAYER_TRAINER_ID };
  return Object.freeze({ ...input, abilitySlot: createFactoryCorpusPartyMember(input).abilitySlot });
}
const rentals = [record(664), record(678), record(527)].map((r) => createFactoryRentalPresentation(r));

const KEYS = (...names: GbaButton[]) => new Set<GbaButton>(names);
/** A summary settled on the Battle Moves page of slot 1 with the move select open (the select's first ticks passed). */
function selectOpen(mode: SummaryMode): SummaryScreenState {
  let s: SummaryScreenState = { ...openSummaryScreen(1, { mode, returnTarget: "factorySwap" }), transition: null, isOpen: true, page: "battleMoves", inputLockTicks: 0 };
  s = requestSummaryMoveSelect(s, 0);
  for (let i = 0; i < 3; i += 1) s = advanceSummaryScreen(s);
  return s;
}
const step = (s: SummaryScreenState, ...keys: GbaButton[]) => stepSettledBattlePartySummary(advanceSummaryScreen(s), KEYS(...keys), rentals);
/** Lets the ReadKeys the confirm lost pass. */
const settle = (s: SummaryScreenState, n = 4) => { let c = s; for (let i = 0; i < n; i += 1) c = advanceSummaryScreen(c); return c; };

describe("rpa23 the swap summary's move position switch (Task_HandleInput_MoveSelect / _MovePositionSwitch)", () => {
  it("A on a move in SUMMARY_MODE_NORMAL opens the second selector on the same row; LOCK_MOVES still just closes the select", () => {
    const sw = step(selectOpen("SUMMARY_MODE_NORMAL"), "A");
    expect(sw.moveSelect).toMatchObject({ phase: "open", selectedMoveIndex: 0, positionSwitch: { secondMoveIndex: 0 } });
    const locked = step(selectOpen("SUMMARY_MODE_LOCK_MOVES"), "A");
    expect(locked.moveSelect?.phase).toBe("closing");
    expect(locked.moveSelect?.positionSwitch).toBeUndefined();
  });
  it("A on CANCEL closes the select as before and opens no switch", () => {
    const onCancel = step(selectOpen("SUMMARY_MODE_NORMAL"), "UP");
    expect(onCancel.moveSelect?.selectedMoveIndex).toBe(4);
    const closed = step(settle(onCancel), "A");
    expect(closed.moveSelect?.phase).toBe("closing");
  });
  it("UP / DOWN walk the second selector over the four moves only (3 <-> 0 wrap, never CANCEL); the first cursor stays", () => {
    let s = step(selectOpen("SUMMARY_MODE_NORMAL"), "A");
    s = step(s, "UP");
    expect(s.moveSelect).toMatchObject({ selectedMoveIndex: 0, positionSwitch: { secondMoveIndex: 3 } });
    s = step(s, "DOWN");
    expect(s.moveSelect?.positionSwitch?.secondMoveIndex).toBe(0);
    s = step(s, "DOWN");
    s = step(s, "DOWN");
    expect(s.moveSelect).toMatchObject({ selectedMoveIndex: 0, positionSwitch: { secondMoveIndex: 2 } });
  });
  it("A on another row leaves the switch mode, puts the first cursor on the second row and reports the swapped pair", () => {
    const entered = step(selectOpen("SUMMARY_MODE_NORMAL"), "A");
    const moved = step(step(entered, "DOWN"), "DOWN");
    const done = step(moved, "A");
    expect(done.moveSelect).toMatchObject({ phase: "open", selectedMoveIndex: 2 });
    expect(done.moveSelect?.positionSwitch).toBeUndefined();
    expect(summaryMoveSwitchSwap(moved, done)).toEqual({ first: 0, second: 2 });
  });
  it("A on the same row and B leave the switch mode with nothing swapped", () => {
    const entered = step(selectOpen("SUMMARY_MODE_NORMAL"), "A");
    const sameRow = step(entered, "A");
    expect(sameRow.moveSelect).toMatchObject({ selectedMoveIndex: 0 });
    expect(sameRow.moveSelect?.positionSwitch).toBeUndefined();
    expect(summaryMoveSwitchSwap(entered, sameRow)).toBeNull();
    const moved = step(entered, "DOWN");
    const cancelled = step(moved, "B");
    expect(cancelled.moveSelect).toMatchObject({ phase: "open", selectedMoveIndex: 0 });
    expect(cancelled.moveSelect?.positionSwitch).toBeUndefined();
    expect(summaryMoveSwitchSwap(moved, cancelled)).toBeNull();
  });
  it("the confirming A loses the next ReadKeys (the ROM takes the next key 4 advances after it); a selector move loses the step's own (rpa25)", () => {
    const moved = step(step(selectOpen("SUMMARY_MODE_NORMAL"), "A"), "DOWN");
    expect(moved.moveSelect?.readLossTicks).toBe(summaryMoveStepReadLoss(rentals[1]!.moves[1], "battleMoves"));
    expect(step(moved, "A").moveSelect?.readLossTicks).toBe(3);
  });
  it("an exit that swaps nothing (B, A on the same row) loses one ReadKeys pass: the ROM takes the next key 2 advances after it (seeds 3026001..3)", () => {
    const entered = step(selectOpen("SUMMARY_MODE_NORMAL"), "A");
    expect(step(entered, "B").moveSelect?.readLossTicks).toBe(1);
    expect(step(entered, "A").moveSelect?.readLossTicks).toBe(1);
  });
});

describe("rpa23 the party the switch leaves (SwapMonMoves on gPlayerParty)", () => {
  const records = [record(664), record(678), record(527)] as const;
  const healed = healFactoryKernelParty(records);
  const state = (kernel = healed) => ({ rules: { playerRentalRecords: records, playerKernelParty: kernel } }) as never as Parameters<typeof switchRoundPlayerMoves>[0];
  const rules = (s: ReturnType<typeof state>) => (s as { rules: { playerRentalRecords: typeof records; playerKernelParty: ReturnType<typeof healFactoryKernelParty> } }).rules;

  it("trades the two rows' moves and PP in the record's order and the kernel member, and only for that slot", () => {
    const before = rules(state());
    const next = rules(switchRoundPlayerMoves(state(), 1, 0, 2));
    const m = before.playerKernelParty[1]!;
    expect(next.playerKernelParty[1]!.moves).toEqual([m.moves[2], m.moves[1], m.moves[0], m.moves[3]]);
    expect(next.playerKernelParty[1]!.pp).toEqual([m.pp[2], m.pp[1], m.pp[0], m.pp[3]]);
    expect(next.playerRentalRecords[1]!.moveOrder).toEqual([2, 1, 0, 3]);
    expect(next.playerKernelParty[0]).toBe(before.playerKernelParty[0]);
    expect(next.playerRentalRecords[0]).toBe(before.playerRentalRecords[0]);
    // the rebuild the next battle runs (healFactoryKernelParty over the records) reads the same order
    expect(healFactoryKernelParty(next.playerRentalRecords, next.playerKernelParty)[1]!.moves).toEqual(next.playerKernelParty[1]!.moves);
  });
  it("swaps the two-bit PP Up fields with the moves (SwapMonMoves' gPPUpGetMask arithmetic)", () => {
    const kernel = healed;
    const withBonuses = [{ ...kernel[0]!, ppBonuses: 0b11_10_01_00, ppUps: [0, 1, 2, 3] }, kernel[1]!, kernel[2]!] as unknown as typeof kernel;
    const next = rules(switchRoundPlayerMoves(state(withBonuses), 0, 0, 3));
    expect(next.playerKernelParty[0]!.ppBonuses).toBe(0b00_10_01_11);
    expect(next.playerKernelParty[0]!.ppUps).toEqual([3, 1, 2, 0]);
  });
  it("a second switch back restores the set's order (no moveOrder left); the same row changes nothing", () => {
    const once = switchRoundPlayerMoves(state(), 0, 0, 1);
    const back = rules(switchRoundPlayerMoves(once, 0, 0, 1));
    expect(back.playerRentalRecords[0]!.moveOrder).toBeUndefined();
    expect(back.playerKernelParty[0]!.moves).toEqual(rules(state()).playerKernelParty[0]!.moves);
    const s = state();
    expect(switchRoundPlayerMoves(s, 0, 2, 2)).toBe(s);
  });
});

describe("rpa23 the order reaches the next battle", () => {
  const acknowledgeAndAdvance = (s: FactoryRoundBattleOrchestratorState) => {
    const commandId = s.round.presentation?.command.commandId;
    if (commandId === undefined) throw new Error("expected a presentation command");
    return advanceFactoryRoundPresentation(completeFactoryRoundPresentation(s, { commandId }));
  };
  function wonFirstBattle(): FactoryRoundBattleOrchestratorState {
    const playerRecords = [record(664), record(678), record(527)] as const;
    let state = acknowledgeAndAdvance(createFactoryRoundBattleOrchestrator({
      id: "rpa23", rngValue: 4, factoryWinStreak: 0, playerTrainerId: PLAYER_TRAINER_ID, battleTowerLevel50WinStreak: 0, facilityState: { rentsCount: 0 },
      rentals: { type: "currentRecords", playerRentalRecords: playerRecords, savedRentalRecords: [...playerRecords, record(1), record(2), record(3)] },
    }));
    for (let i = 0; i < 4000 && state.battle === null; i += 1) state = advanceFactoryRoundBattleCommand(state, new Set());
    for (let i = 0; i < 80 && state.battle !== null; i += 1) {
      const boundary = state.battle.boundary;
      if (boundary.kind !== "decision-required" || boundary.request.side !== "player") throw new Error("expected player decision");
      state = boundary.request.kind === "forced-switch"
        ? submitFactoryRoundPlayerDecision(state, { kind: "switch", partyIndex: boundary.request.legalPartyIndexes[0]! })
        : submitFactoryRoundPlayerDecision(state, boundary.request.legalDecisions.find((d) => d.kind === "use-move")!);
      for (let j = 0; j < 2_000 && state.battleResolutionPresentation !== null; j += 1) state = advanceFactoryRoundBattleResolution(state);
    }
    expect(state.round.rules.lastBattle?.outcome).toBe("win");
    return acknowledgeAndAdvance(state);
  }
  function nextBattle(switched: boolean): FactoryRoundBattleOrchestratorState {
    let state = wonFirstBattle();
    if (switched) state = switchFactoryRoundPlayerMoves(state, 0, 0, 1);
    const offerId = state.round.presentation?.command.commandId;
    if (offerId === undefined) throw new Error("expected swap offer");
    state = chooseFactoryRoundSwap(completeFactoryRoundPresentation(state, { commandId: offerId }), { type: "decline" });
    state = acknowledgeAndAdvance(state);
    state = acknowledgeAndAdvance(state);
    for (let i = 0; i < 4000 && state.battle === null; i += 1) state = advanceFactoryRoundBattleCommand(state, new Set());
    expect(state.round.rules.battleIndex).toBe(1);
    return state;
  }
  it("battle 1 starts with the switched order, PP following the moves, and Disable / Encore / Choice fresh", () => {
    const plain = nextBattle(false).battle!.rules.rulesContext;
    const switched = nextBattle(true).battle!.rules.rulesContext;
    const was = plain.party.player[0]!;
    const now = switched.party.player[0]!;
    expect(now.moves).toEqual([was.moves[1], was.moves[0], was.moves[2], was.moves[3]]);
    expect(now.pp).toEqual([was.pp[1], was.pp[0], was.pp[2], was.pp[3]]);
    expect(switched.party.player[1]!.moves).toEqual(plain.party.player[1]!.moves);
    const battler = switched.battlers[0]!;
    expect(battler.partyIndex).toBe(0);
    expect(battler.moves).toEqual(now.moves);
    expect([battler.disabledMove, battler.encoredMove, battler.encoreTimer, battler.disableTimer, switched.choicedMove[0]]).toEqual([0, 0, 0, 0, 0]);
  });
});

describe("rpa23 the engine's swap session plays the switch", () => {
  // the ROM drive's presses (3026001, Scene OFF) in advances from the A on SUMMARY: mon down, Moves page, select, A (switch mode), DOWN, A (swap), B (close select)
  const keys = [["DOWN", 63], ["RIGHT", 86], ["RIGHT", 96], ["A", 108], ["A", 112], ["DOWN", 115], ["A", 118], ["B", 124]].map(([key, at]) => ({ key: key as string, at: at as number }));
  const frames = measureEngineSwapScreen({ keys, holdFrames: 200, slot: 0 });
  const rows = frames.keys!;
  it("takes the A into the switch mode (1 advance), a second-selector step (3 since rpa25: this row's long description loses two ReadKeys; accepted since rpa24: the cursor moved) and the confirming A (4)", () => {
    expect(rows.slice(3).map((r) => [r.key, r.accepted, r.advances, r.move, r.move2 ?? null])).toEqual([
      ["A", true, 3, 0, null], ["A", true, 1, 0, 0], ["DOWN", true, 3, 0, 1], ["A", true, 4, 1, null], ["B", true, 1, null, null],
    ]);
  });
  it("reorders the viewed Pokemon's moves in the party and no other", () => {
    const [before, atSwitch, afterSwitch] = [rows[2]!.party!, rows[5]!.party!, rows[6]!.party!];
    expect(atSwitch).toEqual(before);
    expect(afterSwitch[1]).toEqual([before[1]![1], before[1]![0], before[1]![2], before[1]![3]]);
    expect(afterSwitch[0]).toEqual(before[0]);
    expect(afterSwitch[2]).toEqual(before[2]);
    expect(rows[7]!.party).toEqual(afterSwitch);
  });
  it("a key list with B in the switch mode and A on the same row leaves the party as it was", () => {
    const none = measureEngineSwapScreen({ keys: [["DOWN", 63], ["RIGHT", 86], ["RIGHT", 96], ["A", 108], ["A", 112], ["DOWN", 115], ["B", 118], ["A", 122], ["A", 126], ["B", 131]].map(([key, at]) => ({ key: key as string, at: at as number })), holdFrames: 220, slot: 0 });
    // ROM 3026001..3 (RIGHT,RIGHT,A,A,B,B): the B out of the switch takes the next input 2 advances after it
    const out = measureEngineSwapScreen({ keys: [["RIGHT", 63], ["RIGHT", 73], ["A", 85], ["A", 90], ["B", 93], ["B", 97]].map(([key, at]) => ({ key: key as string, at: at as number })), holdFrames: 160, slot: 0 });
    expect(out.keys!.map((k) => k.advances)).toEqual([10, 10, 3, 1, 2, 1]);
    const last = none.keys!.at(-1)!;
    expect(last.party).toEqual(none.keys![2]!.party);
  });
});

describe("rpa23 the round replay's engine side (pumpEngineSwapSummary)", () => {
  const records = [record(664), record(678), record(527)] as const;
  const keys = ["DOWN", "RIGHT", "RIGHT", "A+2", "A+2", "DOWN+2", "A+2", "B+2"];
  it("plays the key list when the engine takes input and hands back the round's rentals with the switched moves of the viewed Pokemon only", () => {
    const out = pumpEngineSwapSummary(keys, 0, records) as { records: { moveOrder?: readonly number[] }[]; kernelParty: { moves: number[] }[] };
    const was = healFactoryKernelParty(records);
    expect(out.kernelParty[1]!.moves).toEqual([was[1]!.moves[1], was[1]!.moves[0], was[1]!.moves[2], was[1]!.moves[3]]);
    expect(out.kernelParty[0]!.moves).toEqual(was[0]!.moves);
    expect(out.records[1]!.moveOrder).toEqual([1, 0, 2, 3]);
    expect(out.records[0]!.moveOrder).toBeUndefined();
  });
  it("leaves the party alone for a list that switches nothing", () => {
    const out = pumpEngineSwapSummary(["RIGHT", "RIGHT", "A+2", "A+2", "B+2", "B+2"], 0, records) as { kernelParty: { moves: number[] }[] };
    expect(out.kernelParty.map((m) => m.moves)).toEqual(healFactoryKernelParty(records).map((m) => m.moves));
  });
});
