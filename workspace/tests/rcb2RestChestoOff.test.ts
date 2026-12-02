// rcb2: Scene OFF, Rest + Chesto (BattleScript_BerryCureSlpRet): the cure print follows Rest's heal print by the ROM's 127 rows (131 on the opponent side) -- MoveEnd+0, MoveEnd+6 (the status write),
// BerryCureSlpRet's Pausex20 -- and the foe's used print follows the cure print by 1 + 1 + ACTION_TRANSITION_ROWS + 1 + u rows like Scene ON (rcb1; labs ceh1-restchesto-ib-player-on, rcb1-restchesto-{bs,eq}-player-on, tnm1-rest-chesto-{player,opponent}-on).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function commandRows(name: string, seed?: number): Array<{ type: string; start: number; minimumFrames: number }> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "off" }), seed, "off", true);
  const rows: Array<{ type: string; start: number; minimumFrames: number }> = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex]?.commands[res.commandIndex] : undefined;
    const key = command === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key === last) continue;
    last = key;
    if (command !== undefined) rows.push({ type: command.type, start: state.frame, minimumFrames: command.timing?.minimumFrames });
  }
  return rows;
}

describe("rcb2: Scene OFF Rest -> Chesto print and icon rows (ROM labs)", () => {
  it.each([
    ["ceh1-restchesto-ib-player-on", 127, 15, 125, undefined],
    ["rcb1-restchesto-bs-player-on", 127, 15, 125, 6],
    ["rcb1-restchesto-eq-player-on", 127, 11, 121, 27],
    ["tnm1-rest-chesto-player-on", 127, 12, 122, undefined],
    ["tnm1-rest-chesto-opponent-on", 131, 12, 126, undefined],
  ] as const)("%s: heal print -> cure print %i rows, icon %i rows, cure print -> used print %i rows", (name, healGap, iconRows, usedGap, seed) => {
    const rows = commandRows(name, seed);
    const status = rows.findIndex((r) => r.type === "status" && r.minimumFrames === 35);
    expect(status).toBeGreaterThan(1);
    const heal = rows[status - 2];
    const [, , print, icon, next] = rows.slice(status, status + 5);
    expect(heal!.type).toBe("message");
    expect([print!.type, icon!.type, next!.type]).toEqual(["message", "status-icon", "message"]);
    expect(print!.start - heal!.start).toBe(healGap);
    expect(icon!.minimumFrames).toBe(iconRows);
    expect(next!.start - print!.start).toBe(usedGap);
  });
});
