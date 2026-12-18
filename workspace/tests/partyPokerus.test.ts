// dcf3 D1: RandomlyGivePartyPokerus + PartySpreadPokerus (pokemon.c:6078-6111, 6194-6224) draw sequence at the battle-exit frame.
import { describe, expect, it } from "vitest";
import {
  PARTY_POKERUS_NONE,
  battleExitPokerusRoll,
  clearPartyPokerusSlot,
  pokerusByteForDraw,
} from "../src/engine/partyPokerus.ts";
import { advanceRngValue } from "../src/engine/rng.ts";
import {
  factoryPartyPokerus,
  withFactoryPartyPokerus,
  type FactoryRoundBattleOrchestratorState,
} from "../src/engine/factoryRoundBattleOrchestrator.ts";

const TRIGGERS = [0x4000, 0x8000, 0xc000] as const;

/** Random() outputs of the next `count` draws from `seed`. */
function draws(seed: number, count: number): number[] {
  const out: number[] = [];
  let rng = seed >>> 0;
  for (let i = 0; i < count; i += 1) {
    rng = advanceRngValue(rng);
    out.push(rng >>> 16);
  }
  return out;
}

/** First seed (scanned over the first draw's low 16 bits) whose first draw is `first` and whose later draws satisfy `rest`. */
function findSeed(first: number, rest: (later: number[]) => boolean, laterCount: number): number {
  const inverse = 4005161829n; // multiplier inverse mod 2^32
  for (let low = 0; low < 0x10000; low += 1) {
    const next = BigInt(((first << 16) | low) >>> 0);
    const seed = Number((inverse * ((next - 24691n) & 0xffffffffn)) & 0xffffffffn);
    const all = draws(seed, 1 + laterCount);
    if (all[0] === first && rest(all.slice(1))) return seed;
  }
  throw new Error(`no seed for ${first.toString(16)}`);
}

const NON_TRIGGER_SPREAD_NO = (later: number[]): boolean => later[0]! % 3 !== 0;

describe("dcf3 D1: battle-exit Pokerus roll", () => {
  it("a non-trigger first draw is exactly the old two draws (roll + spread) and changes nothing", () => {
    const seed = findSeed(0x1234, NON_TRIGGER_SPREAD_NO, 1);
    const exit = battleExitPokerusRoll(seed);
    expect(exit.draws).toBe(2);
    expect(exit.rngValue).toBe(advanceRngValue(advanceRngValue(seed)));
    expect(exit.bytes).toEqual(PARTY_POKERUS_NONE);
  });

  it.each(TRIGGERS)("trigger %i: slot < 3 first try, rnd2 accepted first try = 4 draws and the slot gets a strain", (trigger) => {
    const seed = findSeed(trigger, (l) => l[0]! % 6 < 3 && (l[1]! & 7) !== 0 && l[2]! % 3 !== 0, 3);
    const [, slotDraw, rnd2] = draws(seed, 4);
    const exit = battleExitPokerusRoll(seed);
    expect(exit.draws).toBe(4);
    expect(exit.rngValue).toBe(advanceRngValue(advanceRngValue(advanceRngValue(advanceRngValue(seed)))));
    const expected = Array.from({ length: 6 }, () => 0);
    expected[slotDraw! % 6] = pokerusByteForDraw(rnd2! & 0xff);
    expect(exit.bytes).toEqual(expected);
  });

  it.each(TRIGGERS)("trigger %i: a slot draw of 3..5 is rejected (empty slot) and redrawn", (trigger) => {
    const seed = findSeed(trigger, (l) => l[0]! % 6 >= 3 && l[1]! % 6 < 3 && (l[2]! & 7) !== 0 && l[3]! % 3 !== 0, 4);
    const exit = battleExitPokerusRoll(seed);
    expect(exit.draws).toBe(5);
    const later = draws(seed, 5);
    const slot = later[2]! % 6;
    expect(exit.bytes[slot]).toBe(pokerusByteForDraw(later[3]! & 0xff));
    expect(exit.bytes.filter((b) => b !== 0)).toHaveLength(1);
  });

  it("a strain draw whose low three bits are zero is redrawn", () => {
    const seed = findSeed(0x8000, (l) => l[0]! % 6 < 3 && (l[1]! & 7) === 0 && (l[2]! & 7) !== 0 && l[3]! % 3 !== 0, 4);
    const exit = battleExitPokerusRoll(seed);
    expect(exit.draws).toBe(5);
    const later = draws(seed, 5);
    expect(exit.bytes[later[1]! % 6]).toBe(pokerusByteForDraw(later[3]! & 0xff));
  });

  it("a slot that already has Pokerus skips the strain draw (CheckPartyHasHadPokerus is not the gate here)", () => {
    const seed = findSeed(0x4000, (l) => l[0]! % 6 === 1 && l[1]! % 3 !== 0, 2);
    const had = [0, 0x25, 0, 0, 0, 0];
    const exit = battleExitPokerusRoll(seed, had);
    expect(exit.draws).toBe(3);
    expect(exit.bytes).toEqual(had);
  });

  it("PartySpreadPokerus (random % 3 == 0) copies the byte to empty-strain neighbours and skips the one it just infected", () => {
    const seed = findSeed(0x1234, (l) => l[0]! % 3 === 0, 1);
    const exit = battleExitPokerusRoll(seed, [0, 0x25, 0, 0, 0, 0]);
    expect(exit.draws).toBe(2);
    expect(exit.bytes).toEqual([0x25, 0x25, 0x25, 0, 0, 0]);
    const edge = battleExitPokerusRoll(seed, [0x25, 0, 0, 0, 0, 0]);
    expect(edge.bytes).toEqual([0x25, 0x25, 0, 0, 0, 0]);
  });

  it("spread ignores a cured strain (low nibble 0) and never scans an empty slot (but still writes into the empty slot next to the last rental, as the C does)", () => {
    const seed = findSeed(0x1234, (l) => l[0]! % 3 === 0, 1);
    expect(battleExitPokerusRoll(seed, [0, 0x20, 0, 0, 0, 0]).bytes).toEqual([0, 0x20, 0, 0, 0, 0]);
    expect(battleExitPokerusRoll(seed, [0, 0, 0x25, 0, 0, 0]).bytes).toEqual([0, 0x25, 0x25, 0x25, 0, 0]);
  });

  it("the strain byte follows pokemon.c:6101-6109", () => {
    expect(pokerusByteForDraw(0x01)).toBe(0x12);
    expect(pokerusByteForDraw(0x1f)).toBe(0x74);
    expect(pokerusByteForDraw(0xff)).toBe(0x74);
    expect(pokerusByteForDraw(0x0b)).toBe(0xb4);
  });

  // ROM: tools/probe/dcf3-pokerus-exit-rom.py on lbra-forfeit-off (Scene OFF), gRngValue poked before the age-43 exit frame (frame 291),
  // rental bytes of gPlayerParty[0..2] read back after it (docs/dcf3-pokerus-exit.md; evidence .integration/evidence/dcf3/pokerus).
  it.each([
    ["trigger 0x4000, slot 0", 955206918, 4, 317650250, [18, 0, 0]],
    ["trigger 0x8000, slot draw 3..5 rejected once", 1449337808, 5, 2076465943, [35, 0, 0]],
    ["trigger 0xc000, strain draw with low bits 0 redrawn", 1363857764, 5, 1943951195, [0, 0, 18]],
    ["trigger 0x4000, then spread 1/3", 665401451, 4, 2473374207, [0, 52, 52]],
    ["no trigger", 4105789857, 2, 2552520819, [0, 0, 0]],
  ] as const)("matches the ROM exit frame: %s", (_name, start, romDraws, romRng, romBytes) => {
    const exit = battleExitPokerusRoll(start);
    expect(exit.draws).toBe(romDraws);
    expect(exit.rngValue).toBe(romRng);
    expect(exit.bytes.slice(0, 3)).toEqual(romBytes);
  });

  it("a swap clears the replaced slot's byte", () => {
    expect(clearPartyPokerusSlot([0x12, 0x34, 0x56, 0, 0, 0], 1)).toEqual([0x12, 0, 0x56, 0, 0, 0]);
    expect(clearPartyPokerusSlot(undefined, 2)).toEqual(PARTY_POKERUS_NONE);
  });

  it("the orchestrator stores the bytes only while some slot is non-zero", () => {
    const base = { facilityState: { winStreak: 3 } } as unknown as FactoryRoundBattleOrchestratorState;
    const infected = withFactoryPartyPokerus(base, [0, 0x25, 0, 0, 0, 0]);
    expect(factoryPartyPokerus(infected)).toEqual([0, 0x25, 0, 0, 0, 0]);
    expect((infected.facilityState as unknown as { winStreak: number }).winStreak).toBe(3);
    const cleared = withFactoryPartyPokerus(infected, PARTY_POKERUS_NONE);
    expect("partyPokerus" in cleared.facilityState).toBe(false);
    expect(factoryPartyPokerus(cleared)).toEqual(PARTY_POKERUS_NONE);
  });
});
