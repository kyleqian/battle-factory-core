// sub3 (docs/aud251-s11-scoreboard-refresh.md, section "sub3"): the Scene ON Speed Boost chain after a FAILED head (the foe's Teleport / a Growl into a doll: BattleScript_ButItFailed -> MoveEnd ->
// BattleScript_SpeedBoostActivates). ROM labs tools/integration/sub3/genLabs.py (sub3-spbn-on no doll, sub3-spbt-on doll, ROM SE 239 / print rows below) and sub2-spb-on (Growl into the doll).
// No doll (sub3-spbn-on, ROM MoveEnd+0 .. SE 239 at 486, Speed Boost print 560): the stats-change command starts 6 rows later and its print holds 4 rows longer.
// Behind a doll (SKIPPED_BEHIND_SUBSTITUTE placeholder, no SE): the print follows the script row by 2 rows: 6 + 2 rows of pause before the 3-row placeholder (ROM print 440, engine was 432).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off", romTrainer?: boolean) => any;
};

function run(name: string): { se239: number[]; commands: Array<{ frame: number; type: string; animation?: string; rows: number }> } {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
  const se239: number[] = [];
  const commands: Array<{ frame: number; type: string; animation?: string; rows: number }> = [];
  let last = "";
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id === 239) se239.push(e.frame);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
    const key = command === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last && key !== "") commands.push({ frame: state.frame, type: command.type, animation: command.animation, rows: command.timing?.minimumFrames ?? 0 });
    last = key;
  }
  return { se239, commands };
}

describe("sub3: Speed Boost after a failed head (Scene ON)", () => {
  it("no doll: SE 239 at ROM 486 (the engine was 480)", () => {
    expect(run("sub3-spbn-on").se239.slice(0, 2)).toEqual([140, 486]);
  }, 180000);

  it("behind a doll: no SE, the 8-row pause then the 3-row placeholder, then the print on the ROM row", () => {
    const { se239, commands } = run("sub3-spbt-on");
    expect(se239).toEqual([]);
    const placeholder = commands.findIndex((c) => c.animation === "SKIPPED_BEHIND_SUBSTITUTE");
    expect(placeholder).toBeGreaterThan(1);
    expect(commands[placeholder - 1]).toMatchObject({ type: "move-animation", rows: 8 });
    expect(commands[placeholder]!.rows).toBe(3);
    expect(commands[placeholder + 1]).toMatchObject({ type: "message" });
  }, 180000);
});
