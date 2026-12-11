// The RNG cursor the engine's personality loop (factoryOpponentGeneration.ts / factoryBrainOpponentGeneration.ts) starts from, for a personality the ROM built.
// The engine draws the two words of a personality as CONSECUTIVE Random() calls; the ROM's VBlankIntr Random() (main.c:365-366) can land between them, and then
// no cursor gives the personality (docs/parity-mac/round-replay.md). In that case a stand-in cursor is used (same low word, same nature, so the engine accepts
// it on the first try) and `adoptRomPersonalities` writes the ROM's personality into the adopted schedule afterwards.
import { advanceRngValue } from "../../src/engine/rng.ts";
import { createFactoryCorpusPartyMember } from "../../src/engine/factoryCorpusParty.ts";

const LCG_INV = 0xeeb9eb65;
export const lcgInverse = (x: number) => Math.imul((x - 0x6073) >>> 0, LCG_INV | 0) >>> 0;

// The two Random() words the ROM's personality loop spent on `personality`: the cursor c with top16(lcg(c)) = low and top16(lcg(lcg(c))) = high; null when none.
export function exactConstructionCursor(personality: number): number | null {
  const low = personality & 0xffff; const high = personality >>> 16;
  for (let t = 0; t < 0x10000; t += 1) {
    const s1 = ((low << 16) | t) >>> 0;
    if ((advanceRngValue(s1) >>> 16) === high) return lcgInverse(s1);
  }
  return null;
}

// A cursor whose first two words give a personality of the same nature (personality % 25) and the same low word as `personality`.
export function standInConstructionCursor(personality: number): number {
  const low = personality & 0xffff; const nature = (personality >>> 0) % 25;
  for (let t = 0; t < 0x10000; t += 1) {
    const s1 = ((low << 16) | t) >>> 0;
    const q = ((low | ((advanceRngValue(s1) >>> 16) << 16)) >>> 0);
    if (q % 25 === nature) return lcgInverse(s1);
  }
  throw new Error(`no stand-in RNG cursor for personality ${personality}`);
}

export function constructionCursor(personality: number): number {
  return exactConstructionCursor(personality) ?? standInConstructionCursor(personality);
}

// Replaces, in an adopted opponent schedule (ordinary or Brain), every member whose personality is not the ROM's (a stand-in cursor) by the ROM's personality.
// Returns the schedule itself when nothing differs.
export function adoptRomPersonalities<G extends { opponents: readonly any[]; party: readonly any[]; drawLedger: readonly any[] }>(generation: G, romPersonalities: readonly number[]): G {
  if (generation.opponents.every((o, i) => o.personality === (romPersonalities[i]! >>> 0))) return generation;
  const opponents = generation.opponents.map((o, i) => {
    const personality = romPersonalities[i]! >>> 0;
    if (o.personality === personality) return o;
    const instance = {
      setId: o.setId, personality, fixedIv: o.fixedIv, ivs: o.ivs, abilitySlot: (personality & 1) as 0 | 1, otId: o.otId,
      ...(o.level !== undefined ? { level: o.level } : {}),
    };
    const member = createFactoryCorpusPartyMember(instance as any);
    return Object.freeze({ ...o, personality, abilitySlot: member.abilitySlot, member });
  });
  const positions = new Map<number, number>();
  generation.opponents.forEach((o, i) => { if (opponents[i] !== o) for (const p of o.personalityDrawPositions) positions.set(p, opponents[i].personality); });
  const drawLedger = generation.drawLedger.map((e) => (positions.has(e.position) && e.phase === "personality" ? Object.freeze({ ...e, personality: positions.get(e.position)! }) : e));
  return Object.freeze({ ...generation, opponents: Object.freeze(opponents), party: Object.freeze(opponents.map((o) => o.member)), drawLedger: Object.freeze(drawLedger) }) as G;
}
