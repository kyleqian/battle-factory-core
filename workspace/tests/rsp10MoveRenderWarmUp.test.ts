// rsp10: the idle move-render warm-up (src/engine/moveRenderWarmUp.ts) is outcome- and presentation-neutral. The same seeded session is played in two
// fresh module graphs, one cold and one with the lib's warm-up jobs run, one per frame, during the battle intro; every frame's events, sounds and
// framebuffer hash, and the final digest, are identical. A job renders into a scratch framebuffer only.
import { createHash } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import type { SoundEvent } from "../src/audio/soundEvents.ts";

type FrameRow = Readonly<{ events: string; sounds: string; pixels: string }>;
type Played = Readonly<{ rows: readonly FrameRow[]; digest: string; firstJobFrame: number; lastJobFrame: number; firstBattleFrame: number; errors: number; jobsRun: number; moves: readonly number[] }>;

async function play(scene: "on" | "off", seed: number, frames: number, warm: boolean): Promise<Played> {
  vi.resetModules();
  await import("../src/engine/monPicPixelsInstall.ts"); // fresh module graph: reinstall the sprite pixels (bnd256c)
  const { FactorySession } = await import("../src/factorySession.ts");
  const { render } = await import("../src/engine/core.ts");
  const { containedPresentationErrorCount } = await import("../src/engine/presentationContainment.ts");
  const { planMoveRenderWarmUp } = await import("../src/engine/moveRenderWarmUp.ts");
  const { default: animAssetMoves } = await import("../src/assets/gen/anim-asset-moves.json", { with: { type: "json" } });
  const { ActionLog, RandomPlayer, Rng } = await import("../tools/soak/randomRoundSoakDriver.ts");
  const session = new FactorySession({ battleScene: scene, gameplaySeed: seed, presentationSeed: seed });
  const player = new RandomPlayer(new Rng(seed), new ActionLog(false), "winning-swap");
  let sounds: SoundEvent[] = [];
  session.attachSoundSink({ push: (event) => { sounds.push(event); } });
  const done = new Set<number>();
  const rows: FrameRow[] = [];
  const moves: number[] = [];
  let firstJobFrame = -1;
  let lastJobFrame = -1;
  let firstBattleFrame = -1;
  for (let frame = 0; frame < frames; frame += 1) {
    if (warm) {
      // lib.ts: one job per task, between frames.
      const job = planMoveRenderWarmUp(session.state, animAssetMoves, () => true, done)[0];
      if (job !== undefined) {
        job.run();
        moves.push(job.moveId);
        if (firstJobFrame < 0) firstJobFrame = frame;
        lastJobFrame = frame;
      }
    }
    const buttons = [...player.decide(session.state)];
    sounds = [];
    const events = session.tick(new Set(buttons), 0);
    if (firstBattleFrame < 0 && session.state.factoryRoundBattleOrchestrator?.battle != null) firstBattleFrame = frame;
    rows.push({
      events: JSON.stringify(events),
      sounds: JSON.stringify(sounds),
      pixels: createHash("sha256").update(render(session.state)).digest("hex"),
    });
  }
  return { rows, digest: session.digest(), firstJobFrame, lastJobFrame, firstBattleFrame, errors: containedPresentationErrorCount(), jobsRun: moves.length, moves };
}

function firstDifference(a: Played, b: Played): string | null {
  for (let frame = 0; frame < a.rows.length; frame += 1) {
    for (const key of ["events", "sounds", "pixels"] as const) {
      if (a.rows[frame]![key] !== b.rows[frame]![key]) return `frame ${frame} ${key}`;
    }
  }
  return a.digest === b.digest ? null : "digest";
}

describe("rsp10 idle move-render warm-up", () => {
  for (const [scene, seed] of [["on", 3], ["on", 8], ["off", 3]] as const) {
    it(`Scene ${scene} seed ${seed}: a session with the warm-up jobs run in the intro equals the cold session, frame by frame`, async () => {
      const frames = Number(process.env.RSP10_FRAMES ?? 2600);
      const cold = await play(scene, seed, frames, false);
      const warm = await play(scene, seed, frames, true);
      console.log(scene, seed, "firstJob", warm.firstJobFrame, "lastJob", warm.lastJobFrame, "firstBattle", warm.firstBattleFrame, "jobs", warm.jobsRun, "errors", cold.errors, warm.errors);
      expect(firstDifference(cold, warm)).toBeNull();
      expect(warm.errors).toBe(cold.errors);
      if (scene === "on") {
        expect(warm.jobsRun).toBeGreaterThan(10);
        expect(warm.lastJobFrame).toBeLessThan(warm.firstBattleFrame);
        expect(new Set(warm.moves).size).toBe(warm.moves.length);
      } else {
        expect(warm.jobsRun).toBe(0);
      }
      expect(cold.jobsRun).toBe(0);
    }, 900_000);
  }

  it("negative control: the comparison sees a different session", async () => {
    const a = await play("on", 3, 1000, false);
    const b = await play("on", 4, 1000, false);
    expect(firstDifference(a, b)).not.toBeNull();
  }, 300_000);
});
