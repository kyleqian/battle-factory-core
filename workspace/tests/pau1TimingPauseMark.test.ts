import { describe, expect, it } from "vitest";
import { generatedCommandAnimationReplay } from "../tools/integration/generatedCommandAnimationReplay.ts";

// pau1: the orchestrator invalidates the live move palette / sprite-allocator hosts on a `move-animation` command with no `animation` and no
// `actionTransition` / `timingPause` mark (it reads it as an unmodelled body). Every Scene ON draw-nothing timing pause must carry a mark.
// Scene OFF-only pauses (heldItemHold / yawn / sceneOffNoHitPause / Future Sight hold / the speed-boost dispatch rows) are unmarked on purpose:
// Scene OFF has no live move bodies for a host to carry (see docs/aud251-s11-scoreboard-refresh.md "pau1").
const SWEEP_SEEDS = [0, 2, 3, 4, 5, 6, 7, 8, 13, 23, 24, 25, 31, 64, 69, 94, 98, 111, 115, 135, 150, 155, 156] as const;
// Real unmodelled bodies that may stay animation-less and unmarked, as "seed:eventSequence". None exist in the Scene ON sweep.
const REAL_UNMODELLED_BODIES: ReadonlySet<string> = new Set<string>();
const ROLLOUT = 205, BRICK_BREAK = 280;
const CHARGE_TURN_MOVES = new Set([19, 76, 91, 130, 143, 340]);

describe("pau1: every Scene ON animation-less move-animation command is a marked timing pause", () => {
  it("23 generated Scene ON battles (locked Rollout continuations, charge turns, Brick Break): no unmarked animation-less move-animation", () => {
    const seen = new Set<number>();
    let pauses = 0, marked = 0;
    for (const seed of SWEEP_SEEDS) {
      const run = generatedCommandAnimationReplay(seed, "on", [0, 1, 2, 3], 0, true, true);
      for (const row of run.commands) {
        const command = row.command as { type: string; animation?: { moveId: number }; timingPause?: true; actionTransition?: true; eventSequence: number };
        if (command.type !== "move-animation") continue;
        if (command.animation) { seen.add(command.animation.moveId); continue; }
        pauses += 1;
        if (command.timingPause || command.actionTransition) marked += 1;
        else expect(REAL_UNMODELLED_BODIES.has(`${seed}:${command.eventSequence}`), `seed ${seed} unmarked animation-less move-animation at event ${command.eventSequence}`).toBe(true);
      }
    }
    expect(seen.has(ROLLOUT)).toBe(true);
    expect(seen.has(BRICK_BREAK)).toBe(true);
    expect([...seen].some((id) => CHARGE_TURN_MOVES.has(id))).toBe(true);
    expect(pauses).toBeGreaterThan(0);
    expect(marked).toBe(pauses);
  }, 120_000);

  it("the foe-first locked Rollout continuation lead (seed 2) is a timingPause, and the retained palette host stays known across it", () => {
    const run = generatedCommandAnimationReplay(2, "on", [0, 1, 2, 3], 0, true, true);
    const at = run.commands.findIndex((row) => {
      const c = row.command as { type: string; animation?: unknown; timingPause?: true };
      return c.type === "move-animation" && !c.animation && c.timingPause === true;
    });
    expect(at).toBeGreaterThan(0);
    const before = run.commands.slice(0, at).reverse().find((row) => row.retainedPaletteHistoryKnown !== undefined);
    if (before?.retainedPaletteHistoryKnown === true) expect(run.commands[at]!.retainedPaletteHistoryKnown).toBe(true);
  }, 60_000);
});
