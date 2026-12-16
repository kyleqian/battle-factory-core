// rsp9: the idle scratch battle (src/engine/battleResolutionWarmUp.ts) is outcome- and presentation-neutral. The same seeded session is played in two fresh
// module graphs, one cold and one with the lib's warm-up chain run in the middle of the draft; every frame's events, sounds and framebuffer hash, and the
// final digest, are identical.
import { createHash } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import type { SoundEvent } from "../src/audio/soundEvents.ts";

type FrameRow = Readonly<{ events: string; sounds: string; pixels: string }>;
type Played = Readonly<{ rows: readonly FrameRow[]; digest: string; firstBattleFrame: number; firstResolutionFrame: number; endFrame: number; errors: number; stepsRun: number; stepCount: number }>;

async function play(scene: "on" | "off", seed: number, frames: number, warmAtFrame: number | null): Promise<Played> {
  vi.resetModules();
  await import("../src/engine/monPicPixelsInstall.ts"); // fresh module graph: reinstall the sprite pixels (bnd256c)
  const { FactorySession } = await import("../src/factorySession.ts");
  const { render } = await import("../src/engine/core.ts");
  const { containedPresentationErrorCount } = await import("../src/engine/presentationContainment.ts");
  const { FULL_TURN_WARM_UP_STEPS } = await import("../src/engine/factoryBattleScriptFullTurnDecision.ts");
  const { createBattleResolutionWarmUpSteps } = await import("../src/engine/battleResolutionWarmUp.ts");
  const { battleDataNeeded } = await import("../src/engine/battleDataNeeds.ts");
  const { ActionLog, RandomPlayer, Rng } = await import("../tools/soak/randomRoundSoakDriver.ts");
  const session = new FactorySession({ battleScene: scene, gameplaySeed: seed, presentationSeed: seed });
  const player = new RandomPlayer(new Rng(seed), new ActionLog(false), "winning-swap");
  let sounds: SoundEvent[] = [];
  session.attachSoundSink({ push: (event) => { sounds.push(event); } });
  const steps = [...FULL_TURN_WARM_UP_STEPS, ...createBattleResolutionWarmUpSteps(scene)];
  const rows: FrameRow[] = [];
  let firstBattleFrame = -1;
  let firstResolutionFrame = -1;
  let endFrame = -1;
  let stepsRun = 0;
  for (let frame = 0; frame < frames; frame += 1) {
    // lib.ts: one step per task, only while the session is still in the draft.
    if (warmAtFrame !== null && frame >= warmAtFrame && frame - warmAtFrame < steps.length && !battleDataNeeded(session.state)) { steps[frame - warmAtFrame]!(); stepsRun += 1; }
    const buttons = [...player.decide(session.state)];
    sounds = [];
    const events = session.tick(new Set(buttons), 0);
    const orchestrator = session.state.factoryRoundBattleOrchestrator;
    if (firstBattleFrame < 0 && orchestrator?.battle != null) firstBattleFrame = frame;
    if (firstResolutionFrame < 0 && orchestrator?.battleResolutionPresentation != null) firstResolutionFrame = frame;
    if (firstResolutionFrame >= 0 && endFrame < 0 && orchestrator?.battleResolutionPresentation == null && orchestrator?.battleCommandPresentation != null) endFrame = frame;
    rows.push({
      events: JSON.stringify(events),
      sounds: JSON.stringify(sounds),
      pixels: createHash("sha256").update(render(session.state)).digest("hex"),
    });
  }
  return { rows, digest: session.digest(), firstBattleFrame, firstResolutionFrame, endFrame, errors: containedPresentationErrorCount(), stepsRun, stepCount: steps.length };
}

function firstDifference(a: Played, b: Played): string | null {
  for (let frame = 0; frame < a.rows.length; frame += 1) {
    for (const key of ["events", "sounds", "pixels"] as const) {
      if (a.rows[frame]![key] !== b.rows[frame]![key]) return `frame ${frame} ${key}`;
    }
  }
  return a.digest === b.digest ? null : "digest";
}

describe("rsp9 idle scratch battle", () => {
  for (const scene of ["on", "off"] as const) {
    it(`Scene ${scene}: a session with the warm-up run mid-draft equals the cold session, frame by frame`, async () => {
      const seed = 3;
      const frames = Number(process.env.RSP9_FRAMES ?? 4500);
      const cold = await play(scene, seed, frames, null);
      const warm = await play(scene, seed, frames, 120);
      console.log(scene, "firstBattle", cold.firstBattleFrame, "firstResolution", cold.firstResolutionFrame, "end", cold.endFrame, "errors", cold.errors, warm.errors);
      expect(cold.firstResolutionFrame).toBeGreaterThan(0);
      expect(cold.endFrame).toBeGreaterThan(cold.firstResolutionFrame);
      expect(firstDifference(cold, warm)).toBeNull();
      expect(warm.errors).toBe(cold.errors);
      expect(warm.stepsRun).toBe(warm.stepCount);
      expect(cold.stepsRun).toBe(0);
    }, 600_000);
  }

  it("negative control: the comparison sees a different session", async () => {
    const a = await play("off", 3, 400, null);
    const b = await play("off", 4, 400, null);
    expect(firstDifference(a, b)).not.toBeNull();
  }, 120_000);
});
