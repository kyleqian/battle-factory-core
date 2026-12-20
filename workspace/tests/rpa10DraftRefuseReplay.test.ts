// rpa10 (docs/parity-mac/round-replay.md, "The rental screen's same-species refusal"): REPLAY_DRAFT_REFUSE=R[:slot][:stage] (--draft-menu R:refuse[:slot][:stage], D11): parsing, the compare rows, and the engine's measure on a press schedule. Tier 1, no ROM.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { draftMenuCompare, parseDraftMenu, type DraftRefuseOption, type EngineDraftAction } from "../tools/integration/draftMenuReplay.ts";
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
