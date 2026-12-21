import { describe, expect, it } from "vitest";
import { runCheckViability } from "../src/engine/factoryAiCheckViability.ts";

// docs/ai249-magic-coat-first-turn.md. data/battle_ai_scripts.s:2411-2421: `is_first_turn_for AI_USER; if_equal FALSE, AI_CV_MagicCoat4`
// jumps to the <30 roll (FALL-THROUGH -1) only when isFirstTurn == 0; a nonzero isFirstTurn runs the <150 roll (FALL-THROUGH +1).
// ROM runs: tools/battle-lab/ai249-mc-s{1,7}-off.json (challengeNum 7, foe Machamp [Magic Coat, Splash x3] vs Lileep [Splash], full HP), read with
// tools/audio/romAiTurns.py --profile off. `rng` is the ROM's gRngValue just before the Magic Coat roll draw (after the 4 simulatedRNG draws);
// `roll` is that draw's value % 256; `rom` is the foe's Magic Coat score read from the ROM's AI_ThinkingStruct.
const ROWS = [
  { lab: "s7 turn 1", isFirstTurn: 1, rng: 681164393, roll: 176, rom: 101 },
  { lab: "s1 turn 1", isFirstTurn: 1, rng: 1793129571, roll: 68, rom: 100 },
  { lab: "s1 turn 2", isFirstTurn: 0, rng: 3917320632, roll: 45, rom: 99 },
  { lab: "s1 turn 4", isFirstTurn: 0, rng: 609957550, roll: 19, rom: 100 },
] as const;

const BATTLER = Object.freeze({
  speed: 100, speedStage: 6, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const, isFirstTurn: 0, evasionStage: 6, accStage: 6, atkStage: 6, defStage: 6, spDefStage: 6,
  hp: 100, maxHp: 100, moves: [277, 150, 150, 150] as const,
});

describe("ai249 AI_CV_MagicCoat vs the ROM's Magic Coat score", () => {
  for (const row of ROWS) {
    it(`${row.lab}: isFirstTurn ${row.isFirstTurn}, roll ${row.roll} -> ROM score ${row.rom}`, () => {
      const result = runCheckViability({
        rng: { value: row.rng, calls: 0 },
        moveId: 277,
        attacker: { ...BATTLER, isFirstTurn: row.isFirstTurn },
        target: BATTLER,
        staleFuncResultFallback: 2,
        drawOrdinalStart: 1,
        reasonPrefix: "ai249",
      });
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]!.randomValue % 256).toBe(row.roll);
      expect(result.draws[0]!.kind).toBe(row.isFirstTurn ? "magic-coat-roll-2" : "magic-coat-roll-3");
      expect(100 + result.scoreDelta).toBe(row.rom);
    });
  }
});
