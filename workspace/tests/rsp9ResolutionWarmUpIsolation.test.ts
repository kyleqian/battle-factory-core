// rsp9: what the idle scratch battle (src/engine/battleResolutionWarmUp.ts) may reach outside its own objects. The module-level mutable state the
// resolution + projection closure holds is, apart from pure memos, the sound scheduler (screenSounds.ts), the sound collector (soundEvents.ts), the
// contained-error log and degradation marks (presentationContainment.ts) and the draw record (drawRecord.ts). The scratch battle runs outside a sound
// collector and a render, so the only calls into those modules are menu select SEs, which emit into no collector (a no-op).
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

// isolate:false: the spies and the resetModules'd graphs outlive this file; later files in the same worker must get the real modules.
afterAll(() => {
  vi.doUnmock("../src/engine/screenSounds.ts");
  vi.doUnmock("../src/audio/soundEvents.ts");
  vi.doUnmock("../src/engine/presentationContainment.ts");
  vi.doUnmock("../src/engine/drawRecord.ts");
  vi.resetModules();
});

// The suite runs with isolate:false: a graph another file loaded first would hold the real modules, so each test builds its own graph (entered through
// factorySession.ts, the order the library loads it in) and the spies see every call.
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

describe("rsp9 idle scratch battle: module state it reaches", () => {
  afterEach(() => { for (const key of Object.keys(calls)) delete calls[key]; });
  for (const scene of ["on", "off"] as const) {
    it(`Scene ${scene}: no sound scheduling, no contained error, no degradation, no draw record`, async () => {
      const { soundCollecting, containedPresentationErrorCount, FULL_TURN_WARM_UP_STEPS, createBattleResolutionWarmUpSteps } = await freshModules();
      const errorsBefore = containedPresentationErrorCount();
      for (const key of Object.keys(calls)) delete calls[key];
      for (const step of [...FULL_TURN_WARM_UP_STEPS, ...createBattleResolutionWarmUpSteps(scene)]) {
        expect(soundCollecting()).toBe(false);
        step();
      }
      expect(soundCollecting()).toBe(false);
      expect(containedPresentationErrorCount()).toBe(errorsBefore);
      const reached = Object.keys(calls).filter((key) => key !== "screenSounds:playSelectSe" && key !== "soundEvents:emitSound" && key !== "soundEvents:soundCollecting" && key !== "containment:containedPresentationErrorCount");
      expect(reached).toEqual([]);
      expect(calls["screenSounds:playSelectSe"] ?? 0).toBeGreaterThan(0);
    }, 120_000);
  }

  it("a second set of steps is independent of the first (the scratch state is per call)", async () => {
    const { createBattleResolutionWarmUpSteps } = await freshModules();
    const first = createBattleResolutionWarmUpSteps("off");
    const second = createBattleResolutionWarmUpSteps("off");
    expect(() => second[1]!()).toThrow(/step order/);
    for (const step of first) step();
    for (const step of second.slice(0, 1)) step();
  }, 120_000);
});
