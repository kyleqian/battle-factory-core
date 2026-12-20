// rpa10 (docs/parity-mac/round-replay.md, "The rental screen's same-species refusal"): REPLAY_DRAFT_REFUSE=R[:slot][:stage] (--draft-menu R:refuse[:slot][:stage], D11): parsing, the compare rows, and the engine's measure on a press schedule. Tier 1, no ROM.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { REFUSE_LAG_CLASS, draftMenuCompare, parseDraftMenu, type DraftRefuseOption, type EngineDraftAction } from "../tools/integration/draftMenuReplay.ts";
import { measureEngineDraftAction } from "../tools/integration/draftActionFrames.ts";

describe("rpa10 the refuse option", () => {
  it("parses refuse[:slot][:stage] in any order and case; the other variants are unchanged", () => {
    expect(parseDraftMenu("2:refuse")).toEqual({ round: 2, variant: "refuse", slot: null, stage: false });
    expect(parseDraftMenu("3:Refuse:4")).toEqual({ round: 3, variant: "refuse", slot: 4, stage: false });
    expect(parseDraftMenu("2:refuse:stage")).toEqual({ round: 2, variant: "refuse", slot: null, stage: true });
    expect(parseDraftMenu("2:refuse:5:STAGE")).toEqual({ round: 2, variant: "refuse", slot: 5, stage: true });
    expect(parseDraftMenu("2:refuse:stage:0")).toEqual({ round: 2, variant: "refuse", slot: 0, stage: true });
    expect(parseDraftMenu("2:decline:b")).toEqual({ round: 2, variant: "decline", via: "B" });
  });
  it("rejects the rest", () => {
    for (const bad of ["1:refuse", "2:refuse:6", "2:refuse:x", "2:refuse:1:2", "2:refuse:stage:stage", "2:refuse:1:stage:x", "2:refuse::stage"]) expect(() => parseDraftMenu(bad)).toThrow();
  });
});

describe("rpa10 the refuse compare", () => {
  const opt: DraftRefuseOption = { round: 2, variant: "refuse", slot: null, stage: true };
  const eng: EngineDraftAction = { ready: [["A", 0], ["A", 40]], sent: [["A", 0], ["A", 40]], refusedIdx: 40, refusalDelay: 6, nextInput: 20, draws: 20, selected: [1, 0, 0, 0, 0, 0], cursor: 1, balls: [[0, 0]] };
  const rom = { done: true, variant: "refuse", presses: [[0, "A", 0], [40, "A", 40]], refusePressIdx: 34, refusedIdx: 40, refusedState: 11, nextInput: 20, draws: 20, selected: [1, 0, 0, 0, 0, 0], cursor: 1, balls: [[0, 0, 32, 1, 8, 6]] };
  it("equal rows match; the message advance, its delay from the RENT press, the next input, draws, picks, cursor are each a difference", () => {
    expect(draftMenuCompare(opt, rom, eng)).toMatchObject({ match: true, matchExceptKnown: true, refusalDelay: { engine: 6, rom: 6 }, refused: { match: true } });
    expect(draftMenuCompare(opt, { ...rom, refusedIdx: 41 }, eng)).toMatchObject({ match: false, refusedIdx: { match: false }, refusalDelay: { match: false } });
    expect(draftMenuCompare(opt, { ...rom, refusePressIdx: 33 }, eng)).toMatchObject({ match: false, refusalDelay: { engine: 6, rom: 7 } });
    expect(draftMenuCompare(opt, { ...rom, nextInput: 21 }, eng)).toMatchObject({ match: false, nextInput: { match: false } });
    expect(draftMenuCompare(opt, { ...rom, draws: 19 }, eng)).toMatchObject({ match: false, draws: { match: false } });
    expect(draftMenuCompare(opt, { ...rom, selected: [1, 2, 0, 0, 0, 0] }, eng)).toMatchObject({ match: false, selected: { match: false } });
    expect(draftMenuCompare(opt, { ...rom, cursor: 2 }, eng)).toMatchObject({ match: false, cursor: { match: false } });
    expect(draftMenuCompare(opt, { ...rom, refusedState: 1 }, eng)).toMatchObject({ match: false, refused: { match: false } });
    expect(draftMenuCompare(opt, rom, { ...eng, refusedIdx: null, refusalDelay: null })).toMatchObject({ match: false, refused: { match: false } });
  });
  it("a real draft with no pair is not applied (a match with the reason); an unreached run is reported; a missing engine measure is no match", () => {
    expect(draftMenuCompare({ ...opt, stage: false }, { done: false, notApplied: "no same-species pair" }, null)).toMatchObject({ checked: true, applies: false, match: true, why: "no same-species pair" });
    expect(draftMenuCompare(opt, null, eng)).toMatchObject({ checked: false, match: true });
    expect(draftMenuCompare(opt, rom, null)).toMatchObject({ match: false, timed: false });
    expect(draftMenuCompare(opt, { ...rom, done: false }, eng)).toMatchObject({ match: false, done: { match: false } });
  });
});

describe("rpa10b the refuse view's CPU lag class (rom-cpu-lag-frame-refuse)", () => {
  const opt: DraftRefuseOption = { round: 2, variant: "refuse", slot: null, stage: true };
  const ready: [string, number][] = [["A", 0], ["RIGHT", 10], ["RIGHT", 18], ["A", 30], ["A", 42]];
  const sent: [string, number][] = [["A", 0], ["RIGHT", 10], ["RIGHT", 20], ["A", 30], ["A", 42]];
  const eng: EngineDraftAction = { ready, sent, bandBefore: [null, null, 78, null, null], refusedIdx: 42, refusalDelay: 12, nextInput: 20, draws: 20, selected: [1, 0, 0, 0, 0, 0], cursor: 1, balls: [[0, 0]], ballTrace: [[28, [[0, 0]]], [29, [[0, 16]]], [30, [[0, 16]]], [31, [[0, 16]]], [32, [[0, 0]]], [33, [[0, 0]]], [34, [[0, 0]]]] };
  const rom = { done: true, variant: "refuse", presses: [[0, "A", 0], [10, "RIGHT", 10], [20, "RIGHT", 18], [30, "A", 30], [42, "A", 42]], refusePressIdx: 30, refusedIdx: 42, refusedState: 11, nextInput: 20, draws: 20, selected: [1, 0, 0, 0, 0, 0], cursor: 1, balls: [[0, 0, 0]], ballTrace: eng.ballTrace };
  const one = { ...rom, refusedIdx: 41, presses: rom.presses.map((p, k) => (k === 4 ? [41, "A", 41] : p)) };
  it("the baseline is a plain match; the refusal one advance earlier with its dismiss A one earlier is the class", () => {
    expect(draftMenuCompare(opt, rom, eng)).toMatchObject({ match: true, knownDifference: null });
    expect(draftMenuCompare(opt, one, { ...eng, sent: sent.slice(0, 4).concat([["A", 41]]) })).toMatchObject({ match: false, knownDifference: REFUSE_LAG_CLASS, matchExceptKnown: true });
  });
  it("a refusal one advance EARLIER on the ROM needs the dismiss A one earlier too, and never any other row or press moved", () => {
    const e1 = { ...eng, sent: sent.slice(0, 4).concat([["A", 41]]) };
    expect(draftMenuCompare(opt, { ...one, presses: rom.presses.map((p, k) => (k === 4 ? [41, "A", 42] : p)) }, e1)).toMatchObject({ matchExceptKnown: false, knownDifference: null });
    expect(draftMenuCompare(opt, { ...one, nextInput: 21 }, e1)).toMatchObject({ matchExceptKnown: false });
    expect(draftMenuCompare(opt, { ...one, draws: 19 }, e1)).toMatchObject({ matchExceptKnown: false });
    expect(draftMenuCompare(opt, { ...one, cursor: 2 }, e1)).toMatchObject({ matchExceptKnown: false });
    expect(draftMenuCompare(opt, { ...one, refusedIdx: 40 }, e1)).toMatchObject({ matchExceptKnown: false });
    expect(draftMenuCompare(opt, { ...rom, refusedIdx: 43, presses: rom.presses.map((p, k) => (k === 4 ? [43, "A", 43] : p)) }, eng)).toMatchObject({ matchExceptKnown: false });
    expect(draftMenuCompare(opt, { ...one, presses: one.presses.map((p, k) => (k === 1 ? [10, "RIGHT", 9] : p)) }, e1)).toMatchObject({ matchExceptKnown: false });
  });
  it("a RIGHT ready one advance late (below 79 px) or early (79 px and more) is the class only on a phase-band landing", () => {
    const late = { ...rom, presses: rom.presses.map((p, k) => (k === 2 ? [20, "RIGHT", 19] : p)) };
    expect(draftMenuCompare(opt, late, eng)).toMatchObject({ knownDifference: REFUSE_LAG_CLASS, matchExceptKnown: true });
    expect(draftMenuCompare(opt, late, { ...eng, bandBefore: [null, null, null, null, null] })).toMatchObject({ knownDifference: null, matchExceptKnown: false });
    expect(draftMenuCompare(opt, { ...rom, presses: rom.presses.map((p, k) => (k === 2 ? [20, "RIGHT", 20] : p)) }, eng)).toMatchObject({ matchExceptKnown: false });
    const lateA = { ...rom, presses: rom.presses.map((p, k) => (k === 3 ? [30, "A", 31] : p)) };
    expect(draftMenuCompare(opt, lateA, { ...eng, bandBefore: [null, null, null, 78, null] })).toMatchObject({ knownDifference: REFUSE_LAG_CLASS, matchExceptKnown: true });
    expect(draftMenuCompare(opt, lateA, eng)).toMatchObject({ matchExceptKnown: false });
    const early = { ...rom, presses: rom.presses.map((p, k) => (k === 2 ? [20, "RIGHT", 17] : p)) };
    expect(draftMenuCompare(opt, early, { ...eng, bandBefore: [null, null, 84, null, null], ready: ready.map((r, k) => (k === 2 ? ["RIGHT", 18] : r)) as [string, number][] })).toMatchObject({ knownDifference: REFUSE_LAG_CLASS, matchExceptKnown: true });
    expect(draftMenuCompare(opt, early, { ...eng, ready: ready.map((r, k) => (k === 2 ? ["RIGHT", 18] : r)) as [string, number][] })).toMatchObject({ matchExceptKnown: false });
    expect(draftMenuCompare(opt, late, { ...eng, bandBefore: [null, null, 84, null, null] })).toMatchObject({ matchExceptKnown: false });
    expect(draftMenuCompare(opt, { ...rom, presses: rom.presses.map((p, k) => (k === 2 ? [20, "RIGHT", 17] : p)) }, eng)).toMatchObject({ matchExceptKnown: false });
  });
  it("the balls may trail the ROM by 3 advances (not 2) in the refuse option, never by 4", () => {
    const tiles = (xs: number[]): [number, [number, number][]][] => xs.map((t, k) => [28 + k, [[0, t]]]);
    const romRolls = { ...rom, ballTrace: tiles([0, 0, 0, 16, 16, 16, 16, 0, 0, 0, 0, 0]) };
    const trail3 = { ...eng, ballTrace: tiles([0, 0, 0, 0, 0, 0, 16, 16, 16, 16, 0, 0]) };
    expect(draftMenuCompare(opt, romRolls, trail3)).toMatchObject({ knownDifference: REFUSE_LAG_CLASS, matchExceptKnown: true });
    const lead1 = { ...eng, ballTrace: tiles([0, 0, 0, 16, 16, 16, 16, 0, 0, 0, 0, 0].map((_t, k, a) => a[k + 1] ?? 0)) };
    expect(draftMenuCompare(opt, romRolls, lead1)).toMatchObject({ knownDifference: REFUSE_LAG_CLASS, matchExceptKnown: true });
    const romLate = { ...rom, ballTrace: tiles([0, 0, 0, 0, 0, 0, 16, 16, 16, 16, 0, 0, 0, 0]) };
    expect(draftMenuCompare(opt, romLate, { ...eng, ballTrace: tiles([0, 0, 0, 0, 0, 16, 16, 16, 16, 0, 0, 0, 0, 0]) })).toMatchObject({ knownDifference: REFUSE_LAG_CLASS });
    expect(draftMenuCompare(opt, romLate, { ...eng, ballTrace: tiles([0, 0, 0, 0, 16, 16, 16, 16, 0, 0, 0, 0, 0, 0]) })).toMatchObject({ matchExceptKnown: false });
    const trail4 = { ...eng, ballTrace: tiles([0, 0, 0, 0, 0, 0, 0, 16, 16, 16, 16, 0]) };
    expect(draftMenuCompare(opt, romRolls, trail4)).toMatchObject({ knownDifference: null, matchExceptKnown: false });
    const trail2 = { ...eng, ballTrace: tiles([0, 0, 0, 0, 0, 16, 16, 16, 16, 0]) };
    expect(draftMenuCompare(opt, romRolls, { ...trail2, bandBefore: [null, null, null, null, null] })).toMatchObject({ knownDifference: "ball-display-lag", matchExceptKnown: true });
  });
  it("only the refuse option has the class", () => {
    expect(draftMenuCompare({ round: 2, variant: "decline", via: "A" }, { ...rom, variant: "decline" }, { ...eng, refusedIdx: undefined }).knownDifference).not.toBe(REFUSE_LAG_CLASS);
  });
});

describe("rpa10 the engine's measure on a press schedule", () => {
  const mons = JSON.parse(readFileSync(new URL("../src/data/gen/battle-frontier-mons.json", import.meta.url), "utf8")).entries as { index: number; species: string; itemName: string }[];
  const pairOf = (f: (typeof mons)[number]) => mons.find((m) => m.species === f.species && m.itemName !== f.itemName);
  const first = mons.find((m) => pairOf(m) !== undefined)!, twin = pairOf(first)!;
  const others: number[] = [];
  for (const m of mons) if (others.length < 4 && ![first.species].includes(m.species) && !others.some((o) => mons[o]!.species === m.species || mons[o]!.itemName === m.itemName)) others.push(m.index);
  const rentalMons = [first.index, twin.index, ...others];
  const presses: [number, string, number][] = [[0, "A", 0], [25, "DOWN", 25], [33, "A", 26], [53, "RIGHT", 53], [61, "A", 55], [86, "DOWN", 86], [94, "A", 87], [140, "A", 140]];
  it("the refusal: the second same-species pick is refused, A dismisses it, the first rental stays", () => {
    const m = measureEngineDraftAction({ round: 2, variant: "refuse", slot: null, stage: false }, { rentalMons, presses });
    expect(m.refusedIdx).not.toBeNull();
    expect(m.refusalDelay).toBeGreaterThan(0);
    expect(m.selected).toEqual([1, 0, 0, 0, 0, 0]);
    expect(m.nextInput).toBeGreaterThan(0);
    expect(m.sent.map((s) => s[0])).toEqual(presses.map((p) => p[1]));
  });
});
