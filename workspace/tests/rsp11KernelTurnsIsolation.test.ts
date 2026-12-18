// rsp11: the idle scratch battle plays kernel turns after the first resolution (faint, forced switch, end-turn tails). They run outside a sound collector
// and a render and submit decisions only to the scratch round, so nothing outside its own objects may be reached beyond the menu select SE no-ops.
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

const calls = vi.hoisted(() => ({}) as Record<string, number>);
const submitted = vi.hoisted(() => [] as Array<{ kind: string; side: unknown }>);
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
vi.mock("../src/engine/factoryRoundBattleOrchestrator.ts", async (original) => {
  const module = await original<Record<string, unknown>>();
  const submit = module.submitFactoryRoundPlayerDecision as (state: unknown, decision: { kind: string; side?: unknown }) => unknown;
  return {
    ...module,
    submitFactoryRoundPlayerDecision: (state: unknown, decision: { kind: string; side?: unknown }) => {
      submitted.push({ kind: decision.kind, side: decision.side });
      return submit(state, decision);
    },
  };
});

// isolate:false: the spies and the resetModules'd graphs outlive this file; later files in the same worker (sbm1, sac2, rsx1, rst1, rhp1...) must get the real modules.
afterAll(() => {
  vi.doUnmock("../src/engine/screenSounds.ts");
  vi.doUnmock("../src/audio/soundEvents.ts");
  vi.doUnmock("../src/engine/presentationContainment.ts");
  vi.doUnmock("../src/engine/drawRecord.ts");
  vi.doUnmock("../src/engine/factoryRoundBattleOrchestrator.ts");
  vi.resetModules();
});

async function freshModules() {
  vi.resetModules();
  await import("../src/engine/monPicPixelsInstall.ts");
  await import("../src/factorySession.ts");
  const { soundCollecting } = await import("../src/audio/soundEvents.ts");
  const { containedPresentationErrorCount } = await import("../src/engine/presentationContainment.ts");
  const { FULL_TURN_WARM_UP_STEPS } = await import("../src/engine/factoryBattleScriptFullTurnDecision.ts");
  const { createBattleResolutionWarmUpSteps } = await import("../src/engine/battleResolutionWarmUp.ts");
  return { soundCollecting, containedPresentationErrorCount, FULL_TURN_WARM_UP_STEPS, createBattleResolutionWarmUpSteps };
}

describe("rsp11 idle scratch battle: kernel turns", () => {
  afterEach(() => { for (const key of Object.keys(calls)) delete calls[key]; submitted.length = 0; });
  for (const scene of ["on", "off"] as const) {
    it(`Scene ${scene}: plays faint and forced-switch turns, one step per turn, reaching no sound, containment or draw-record state`, async () => {
      const { soundCollecting, containedPresentationErrorCount, FULL_TURN_WARM_UP_STEPS, createBattleResolutionWarmUpSteps } = await freshModules();
      const errorsBefore = containedPresentationErrorCount();
      for (const key of Object.keys(calls)) delete calls[key];
      submitted.length = 0;
      for (const step of [...FULL_TURN_WARM_UP_STEPS, ...createBattleResolutionWarmUpSteps(scene)]) {
        expect(soundCollecting()).toBe(false);
        step();
      }
      expect(soundCollecting()).toBe(false);
      expect(containedPresentationErrorCount()).toBe(errorsBefore);
      expect(submitted.length).toBeGreaterThanOrEqual(15);
      expect(submitted.some((decision) => decision.kind === "switch")).toBe(true);
      expect(submitted.some((decision) => decision.kind === "use-move")).toBe(true);
      const reached = Object.keys(calls).filter((key) => key !== "screenSounds:playSelectSe" && key !== "soundEvents:emitSound" && key !== "soundEvents:soundCollecting" && key !== "containment:containedPresentationErrorCount");
      expect(reached).toEqual([]);
    }, 180_000);
  }

  it("kernel turns past the planned ones run the scratch battle to its end and then stop submitting", async () => {
    const { createBattleResolutionWarmUpSteps } = await freshModules();
    const steps = createBattleResolutionWarmUpSteps("off");
    for (const step of steps) step();
    const last = steps[steps.length - 1]!;
    for (let index = 0; index < 60; index += 1) last();
    const settled = submitted.length;
    for (let index = 0; index < 10; index += 1) last();
    expect(submitted.length).toBe(settled);
  }, 180_000);
});
