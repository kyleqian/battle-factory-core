// rpa27: after a mon change inside the swap SUMMARY the swap replaces the LAST VIEWED slot (battle_factory_screen.c:3353 cursorPos = gLastViewedMonIndex, :3992 playerMonId = cursorPos).
// The round replay's engine side now finishes the swap on the engine's own swap screen (pumpEngineSwapSummary) and reports the slot it replaced.
import { describe, expect, it } from "vitest";
import frontierMonsData from "../src/data/gen/battle-frontier-mons.json" with { type: "json" };
import naturesData from "../src/data/gen/natures.json" with { type: "json" };
import type { FactoryRentalRecord } from "../src/engine/battleScenario.ts";
import { createFactoryCorpusPartyMember } from "../src/engine/factoryCorpusParty.ts";
import { pumpEngineSwapSummary } from "../tools/integration/swapScreenFrames.ts";

function record(setId: number, fixedIv = 31): FactoryRentalRecord {
  const set = frontierMonsData.entries[setId]!;
  const personality = new Map(naturesData.natures.map((row) => [row.name, row.index])).get(set.nature)!;
  const input = { setId, personality, fixedIv, abilitySlot: (personality & 1) as 0 | 1, otId: 0x89ab_cdef };
  return Object.freeze({ ...input, abilitySlot: createFactoryCorpusPartyMember(input).abilitySlot });
}
const records = [record(664), record(678), record(527)] as const;

const run = (keys: string[], slot: number) => pumpEngineSwapSummary(keys, slot, records);

describe("rpa27 the swap replaces the slot the swap SUMMARY left the cursor on", () => {
  it("no mon change: the slot the summary opened on", () => {
    for (const slot of [0, 1, 2]) {
      const out = run(["RIGHT", "LEFT"], slot);
      expect([out.slotBack, out.replacedSlot]).toEqual([slot, slot]);
    }
  });
  it.each([
    [0, ["DOWN"], 1],
    [0, ["DOWN+2", "DOWN+2"], 2],
    [1, ["UP"], 0],
    [1, ["DOWN"], 2],
    [2, ["UP", "UP"], 0],
    [2, ["UP", "DOWN"], 2],
    [1, ["RIGHT", "RIGHT", "A+2", "A+2", "B+2", "B+2", "UP"], 0],
    [1, ["RIGHT", "RIGHT", "A+2", "UP+2", "UP+2"], 1],
  ] as [number, string[], number][])("opened on slot %i, keys %j: replaces slot %i", (slot, keys, want) => {
    const out = run(keys, slot);
    expect([out.slotBack, out.replacedSlot]).toEqual([want, want]);
  });
});
