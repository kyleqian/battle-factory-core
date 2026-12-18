// rsp10: what the idle move-render warm-up (src/engine/moveRenderWarmUp.ts) may reach outside its own scratch objects. The module-level mutable state the
// render closure holds is, apart from pure memos (docs/pft2-phone-frame-time.md, rsp10), the sound scheduler (screenSounds.ts), the sound collector
// (soundEvents.ts), the contained-error log and degradation marks (presentationContainment.ts) and the draw record (drawRecord.ts). The jobs call none of them,
// leave the session (its digest and its rendered frame) exactly as it was, and render into a framebuffer of their own.
import { createHash } from "node:crypto";
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

const calls = vi.hoisted(() => ({}) as Record<string, number>);
function spy(path: string) {
  return async (original: () => Promise<Record<string, unknown>>) => {
    const module = await original();
    return Object.fromEntries(Object.entries(module).map(([name, value]) => [
      name,
      typeof value === "function" && /^[a-z]/.test(name)
        ? (...args: unknown[]) => {
          calls[`${path}:${name}`] = (calls[`${path}:${name}`] ?? 0) + 1;
          return (value as (...rest: unknown[]) => unknown)(...args);
        }
        : value,
    ]));
  };
}
vi.mock("../src/engine/screenSounds.ts", spy("screenSounds"));
vi.mock("../src/audio/soundEvents.ts", spy("soundEvents"));
vi.mock("../src/engine/presentationContainment.ts", spy("containment"));
vi.mock("../src/engine/drawRecord.ts", spy("drawRecord"));

// isolate:false: the spies and the resetModules'd graphs outlive this file; later files in the same worker (sbm1, sac2, rsx1, rst1, rhp1...) must get the real modules.
afterAll(() => {
  vi.doUnmock("../src/engine/screenSounds.ts");
  vi.doUnmock("../src/audio/soundEvents.ts");
  vi.doUnmock("../src/engine/presentationContainment.ts");
  vi.doUnmock("../src/engine/drawRecord.ts");
  vi.resetModules();
});

describe("rsp10 idle move-render warm-up: module state it reaches", () => {
  afterEach(() => { for (const key of Object.keys(calls)) delete calls[key]; });
  it("Scene ON intro: no sound, no contained error, no draw record, the session and its frame untouched, no write to the live framebuffer", async () => {
    vi.resetModules();
    await import("../src/engine/monPicPixelsInstall.ts");
    const { FactorySession } = await import("../src/factorySession.ts");
    const { render } = await import("../src/engine/core.ts");
    const { insideLiveRender } = await import("../src/engine/drawRecord.ts");
    const { soundCollecting } = await import("../src/audio/soundEvents.ts");
    const { containedPresentationErrorCount } = await import("../src/engine/presentationContainment.ts");
    const { planMoveRenderWarmUp } = await import("../src/engine/moveRenderWarmUp.ts");
    const { default: animAssetMoves } = await import("../src/assets/gen/anim-asset-moves.json", { with: { type: "json" } });
    const { ActionLog, RandomPlayer, Rng } = await import("../tools/soak/randomRoundSoakDriver.ts");
    const seed = 3;
    const session = new FactorySession({ battleScene: "on", gameplaySeed: seed, presentationSeed: seed });
    const player = new RandomPlayer(new Rng(seed), new ActionLog(false), "winning-swap");
    const plan = () => planMoveRenderWarmUp(session.state, animAssetMoves, () => true, new Set<number>());
    for (let frame = 0; frame < 3000 && plan().length === 0; frame += 1) session.tick(new Set([...player.decide(session.state)]), 0);
    const jobs = plan();
    expect(jobs.length).toBeGreaterThan(10);
    const live = render(session.state);
    const frameBefore = createHash("sha256").update(live).digest("hex");
    const stateBefore = JSON.stringify(session.state.factoryRoundBattleOrchestrator);
    const digestBefore = session.digest();
    const errorsBefore = containedPresentationErrorCount();
    expect(insideLiveRender()).toBe(false);
    for (const key of Object.keys(calls)) delete calls[key];
    for (const job of jobs) {
      expect(soundCollecting()).toBe(false);
      job.run();
    }
    expect(containedPresentationErrorCount()).toBe(errorsBefore);
    // Outside a render the draw record is not active, so the picture / healthbox notes return at once; no live-render marker or canonical sample is reached.
    const reached = Object.keys(calls).filter((key) => key !== "soundEvents:soundCollecting" && key !== "containment:containedPresentationErrorCount"
      && key !== "drawRecord:noteMonPicRead" && key !== "drawRecord:noteHealthboxComposed");
    expect(reached).toEqual([]);
    expect(createHash("sha256").update(live).digest("hex")).toBe(frameBefore);
    expect(JSON.stringify(session.state.factoryRoundBattleOrchestrator)).toBe(stateBefore);
    expect(session.digest()).toBe(digestBefore);
    expect(createHash("sha256").update(render(session.state)).digest("hex")).toBe(frameBefore);
  }, 120_000);

  it("plans nothing under Scene OFF, and nothing once the battle exists", async () => {
    vi.resetModules();
    await import("../src/engine/monPicPixelsInstall.ts");
    const { FactorySession } = await import("../src/factorySession.ts");
    const { planMoveRenderWarmUp } = await import("../src/engine/moveRenderWarmUp.ts");
    const { default: animAssetMoves } = await import("../src/assets/gen/anim-asset-moves.json", { with: { type: "json" } });
    const { ActionLog, RandomPlayer, Rng } = await import("../tools/soak/randomRoundSoakDriver.ts");
    for (const scene of ["off", "on"] as const) {
      const session = new FactorySession({ battleScene: scene, gameplaySeed: 3, presentationSeed: 3 });
      const player = new RandomPlayer(new Rng(3), new ActionLog(false), "winning-swap");
      let planned = 0;
      let lateBattle = -1;
      for (let frame = 0; frame < 1700; frame += 1) {
        session.tick(new Set([...player.decide(session.state)]), 0);
        const jobs = planMoveRenderWarmUp(session.state, animAssetMoves, () => true, new Set<number>());
        planned += jobs.length;
        if (session.state.factoryRoundBattleOrchestrator?.battle != null && jobs.length > 0) lateBattle = frame;
      }
      if (scene === "off") expect(planned).toBe(0);
      else expect(planned).toBeGreaterThan(0);
      expect(lateBattle).toBe(-1);
    }
  }, 120_000);
});
