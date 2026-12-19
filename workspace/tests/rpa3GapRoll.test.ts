// rpa3: the engine's next-trainer roll starts from the game's running RNG, like the ROM's (docs/parity-mac/round-replay.md "The gap between two battles").
// Tier 1: the engine's reference game (seed 28, Scene off) is played to its first battle's end and the ROM's A presses are replayed from the anchor (the clear of
// inBattle: the engine's rngMode flip). The ROM numbers are rpa3's dwell runs (seed 2993001 power-v1, REPLAY_DWELL=K@0:goon: one press at the offset on the GO ON menu):
// the roll's RNG cursor is 380 / 381 / 382 steps after the anchor for a press at 371 / 372 / 373, and the selection's first draw is one VBlank draw later.
import { describe, expect, it } from "vitest";
import { measureEngineGap, sessionAtAnchor } from "../tools/integration/gapEngine.ts";

const pressesFrom = (first: number) => Array.from({ length: 60 }, (_, i) => ({ offset: first + 16 * i, buttons: ["A"] }));
const ROM_ROLL_STEPS: Record<number, number> = { 371: 380, 372: 381, 373: 382 };

describe("rpa3 the engine's trainer roll follows the player's timing", () => {
  for (const [press, steps] of Object.entries(ROM_ROLL_STEPS)) {
    it(`a press at offset ${press}: roll cursor ${steps} steps after the anchor, selection one VBlank draw on`, () => {
      const engine = measureEngineGap(sessionAtAnchor(28, "off", 0), pressesFrom(Number(press) % 16));
      expect(engine.events.roll).not.toBeNull();
      expect(engine.anchorToRollSteps).toBe(steps);
      expect(engine.anchorToSelectionSteps).toBe(steps + 1);
    }, 120_000);
  }
});
