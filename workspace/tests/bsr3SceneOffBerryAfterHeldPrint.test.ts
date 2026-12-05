// bsr3 (docs/aud251-s11-scoreboard-refresh.md "bsr3"): Scene OFF stat-raise berry right after a Wish heal's print or a White Herb restore. BattleScript_BerryStatRaiseEnd2's held-item
// `playanimation` is a 33-row Pausex20 the engine did not hold after these predecessors (bsr1 owns the Rain tick). ROM labs tools/integration/bsr3/genLabs.py (labCompare.sh --scene off):
// Wish heal -> foe's Petaya / Liechi SE 239 at 2189; Overheat's SAtkDown2 -> White Herb -> the player's Petaya SE 239 at 886 (ENGINE_RNG_SEED 2: the engine's accuracy rolls hit like the ROM's).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

type Engine = ReturnType<typeof createInitialState>;
const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as { labBackedStage: (file: string, state: Engine, rngSeed?: number, scene?: "on" | "off", romTrainer?: boolean) => Engine };

function seFrames(lab: string, id: number, seed?: number): number[] {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number }> } };
  let state: Engine = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "off" }), seed, "off", true);
  const total = request.trace.segments.reduce((n, s) => n + s.frames, 0);
  const frames: number[] = [];
  for (const advance of traceAdvances(request.trace.segments as never)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id === id) frames.push(e.frame);
  }
  return frames;
}

function messageStarts(lab: string, pattern: RegExp, seed?: number): number[] {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number }> } };
  let state: Engine = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "off" }), seed, "off", true);
  const total = request.trace.segments.reduce((n, s) => n + s.frames, 0);
  const frames: number[] = [];
  let last = "";
  for (const advance of traceAdvances(request.trace.segments as never)) {
    if (advance.frame > total) break;
    state = tick(state, advance.buttons);
    const res = (state as any).factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
    const key = command === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last && key !== "" && command.type === "message" && command.lines.some((line: string) => pattern.test(line))) frames.push(state.frame);
    last = key;
  }
  return frames;
}

describe("Scene OFF stat berry after a Wish heal / White Herb restore (bsr3)", () => {
  for (const berry of ["petaya", "liechi"]) {
    it(`bsr3-wish-${berry}-off: Wish heal then the foe's berry: SE 239 on the ROM row 2189`, { timeout: 180_000 }, () => expect(seFrames(`bsr3-wish-${berry}-off`, 239)).toEqual([2189]));
  }
  it("bsr3-wh-off: Overheat, White Herb, then the target's Petaya: SE 239 on the ROM row 886", { timeout: 180_000 }, () => expect(seFrames("bsr3-wh-off", 239, 2)).toEqual([886]));
  it("bsr3-whhit-off: Overheat, White Herb (print 438), then the player's Earthquake head: SE 13 on the ROM rows 101 / 627 (was 5 late)", { timeout: 180_000 }, () => expect(seFrames("bsr3-whhit-off", 13)).toEqual([101, 627]));
  it("bsr3-sbell-off: Icy Wind's StatDown print, MoveEnd, the Shell Bell heal print on the ROM row 556 (was 5 late)", { timeout: 180_000 }, () => expect(messageStarts("bsr3-sbell-off", /restored|HP/i, 0)).toContain(556));
});
