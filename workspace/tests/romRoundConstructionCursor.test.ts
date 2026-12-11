import { describe, expect, it } from "vitest";
import frontierMonsData from "../src/data/gen/battle-frontier-mons.json" with { type: "json" };
import naturesData from "../src/data/gen/natures.json" with { type: "json" };
import { adoptFactoryBrainOpponentSchedule } from "../src/engine/factoryBrainOpponentGeneration.ts";
import { advanceRngValue } from "../src/engine/rng.ts";
import { adoptRomPersonalities, constructionCursor, exactConstructionCursor, lcgInverse } from "../tools/integration/constructionCursor.ts";

// The round replay's personality -> cursor step (tools/integration/constructionCursor.ts). The engine draws a personality's two words consecutively; the ROM's VBlank
// Random() (main.c:365-366) can land between them (round hunts 20261205..20261211), and then no cursor gives the personality.
const GAP_PERSONALITIES = [410812494, 293148065, 1389700086];
// Seed 1209's silver Noland party (tests/parityMacBrainReplaySeam.test.ts): personalities the ROM built with consecutive words.
const ROM_1209 = [1661802828, 1202308700, 1013769003];

// The resolver as it was before the stand-in: the first cursor whose two consecutive draws give the personality.
function oldConstructionCursor(personality: number): number {
  for (let t = 0; t < 0x10000; t += 1) {
    const s1 = (((personality & 0xffff) << 16) | t) >>> 0;
    if ((advanceRngValue(s1) >>> 16) === personality >>> 16) return lcgInverse(s1);
  }
  throw new Error(`no RNG cursor produces personality ${personality}`);
}

describe("round replay construction cursor", () => {
  it("resolves a personality with consecutive words to the same cursor as before", () => {
    for (const p of ROM_1209) {
      const c = constructionCursor(p);
      expect(c).toBe(oldConstructionCursor(p));
      expect(exactConstructionCursor(p)).toBe(c);
      const w1 = advanceRngValue(c); const w2 = advanceRngValue(w1);
      expect(((w1 >>> 16) | ((w2 >>> 16) << 16)) >>> 0).toBe(p);
    }
  });

  it("resolves personalities no consecutive-word cursor gives (a VBlank draw between the words)", () => {
    for (const p of GAP_PERSONALITIES) {
      expect(() => oldConstructionCursor(p)).toThrow(/no RNG cursor produces personality/);
      expect(exactConstructionCursor(p)).toBeNull();
      const c = constructionCursor(p);
      const w1 = advanceRngValue(c); const w2 = advanceRngValue(w1);
      const q = ((w1 >>> 16) | ((w2 >>> 16) << 16)) >>> 0;
      expect(q & 0xffff).toBe(p & 0xffff);
      expect(q % 25).toBe(p % 25);
    }
  });

  it("adopts the ROM's personality into the schedule the stand-in cursor built", () => {
    const natureByName = new Map(naturesData.natures.map((row) => [row.name, row.index]));
    const setsByNature = (nature: number) => frontierMonsData.entries.filter((e) => e.index >= 267 && e.index <= 371 && natureByName.get(e.nature) === nature).map((e) => e.index);
    const [sa, , sc] = [351, 328, 355];
    const input = { factoryWinStreak: 20, playerRentalSetIds: [354, 308, 274, 268, 269, 270], playerTrainerId: 416049562 };
    const personalities = [ROM_1209[0]!, GAP_PERSONALITIES[1]!, ROM_1209[2]!];
    const candidates = setsByNature(personalities[1]! % 25);
    expect(candidates.length).toBeGreaterThan(0);
    let adopted: ReturnType<typeof adoptFactoryBrainOpponentSchedule> | null = null; let setId = -1;
    for (const c of candidates) {
      try {
        adopted = adoptFactoryBrainOpponentSchedule({ ...input, setIds: [sa, c, sc], constructionRngValues: personalities.map(constructionCursor) as [number, number, number] });
        setId = c; break;
      } catch { /* the source rules reject this set here; try the next of the nature */ }
    }
    expect(adopted).not.toBeNull();
    expect(adopted!.opponents[1]!.personality).not.toBe(personalities[1]);
    const patched = adoptRomPersonalities(adopted!, personalities);
    expect(patched.opponents.map((o) => o.personality)).toEqual(personalities);
    expect(patched.opponents[1]!.setId).toBe(setId);
    expect(patched.opponents[1]!.member.personality ?? patched.opponents[1]!.personality).toBe(personalities[1]);
    expect(patched.party[1]).toBe(patched.opponents[1]!.member);
    expect(patched.opponents[0]).toBe(adopted!.opponents[0]);
    expect(patched.drawLedger.filter((e: any) => e.phase === "personality" && e.opponentIndex === 1).every((e: any) => e.personality === personalities[1])).toBe(true);
    expect(adoptRomPersonalities(adopted!, adopted!.opponents.map((o) => o.personality))).toBe(adopted);
  });
});
