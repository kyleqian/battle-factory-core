// rcb1: after Rest + a Chesto cure (BattleScript_BerryCureSlpRet) the sleep cure's status icon holds 1 + 1 + ACTION_TRANSITION_ROWS + 1 + u rows, u = the next action's used print's script row
// (Earthquake 2, Seismic Toss 3, Ice Beam / Body Slam 6), so the foe's used print is ROM berry print + 121 / 122 / 125 / 125 (labs tnm1-rest-chesto-player-on, ceh1-restchesto-ib-player-on, rcb1-restchesto-{bs,eq}-player-on). Scene ON.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function berryCommands(name: string, seed?: number): Array<{ type: string; start: number; minimumFrames: number; holdFrames?: number }> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), seed, "on", true);
  const rows: Array<{ type: string; start: number; minimumFrames: number; holdFrames?: number }> = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex]?.commands[res.commandIndex] : undefined;
    const key = command === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key === last) continue;
    last = key;
    if (command !== undefined) rows.push({ type: command.type, start: state.frame, minimumFrames: command.timing?.minimumFrames, holdFrames: command.timing?.holdFrames });
  }
  return rows;
}

describe("rcb1: the Chesto cure icon carries the next used print's script rows (Scene ON, ROM labs)", () => {
  it.each([
    ["rcb1-restchesto-eq-player-on", 11, 121, undefined],
    ["tnm1-rest-chesto-player-on", 12, 122, undefined],
    ["ceh1-restchesto-ib-player-on", 15, 125, undefined],
    ["rcb1-restchesto-bs-player-on", 15, 125, 6],
  ] as const)("%s: icon %i rows, foe's used print %i rows after the berry print", (name, iconRows, printGap, seed) => {
    const rows = berryCommands(name, seed);
    const status = rows.findIndex((r) => r.type === "status" && r.minimumFrames === 26);
    expect(status).toBeGreaterThan(0);
    const [, , print, icon, next] = rows.slice(status, status + 5);
    expect([print!.type, icon!.type, next!.type]).toEqual(["message", "status-icon", "message"]);
    expect(icon!.minimumFrames).toBe(iconRows);
    expect(next!.start - print!.start).toBe(printGap);
  });
});
