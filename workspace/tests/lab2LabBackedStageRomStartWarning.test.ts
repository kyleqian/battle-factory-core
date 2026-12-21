// lab2: labBackedStage with romTrainer and no labRomStarts.json entry falls back to the lab's own seed; that is now one stderr line (stdout untouched).
import { afterEach, describe, expect, it, vi } from "vitest";
import { createInitialState } from "../src/engine/core.ts";
import { labBackedStage } from "../tools/compare/appTrace.ts";

const initial = createInitialState({ appRoute: "generated-orchestrator", battleScene: "off" });
const stage = (lab: string, ...rest: [number?, ("on" | "off")?, boolean?]) => labBackedStage(`../../battle-lab/${lab}.json`, initial, ...rest);

describe("labBackedStage ROM-start warning (lab2)", () => {
  afterEach(() => vi.restoreAllMocks());

  it("warns once on stderr when romTrainer has no ROM start for the lab", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const out = vi.spyOn(console, "log").mockImplementation(() => {});
    stage("ais5-ai-only-off", undefined, undefined, true);
    expect(err).toHaveBeenCalledTimes(1);
    expect(err).toHaveBeenCalledWith("labBackedStage: no ROM start for ais5-ai-only-off in tools/compare/labRomStarts.json; engine RNG starts from the lab seed (may differ from the ROM)");
    expect(out).not.toHaveBeenCalled();
  });

  it("is silent when the entry exists, when a seed is given, or when not romTrainer", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    stage("ais4-m2-s1-off", undefined, undefined, true);
    stage("ais5-ai-only-off", 5, undefined, true);
    stage("ais5-ai-only-off");
    expect(err).not.toHaveBeenCalled();
  });
});
