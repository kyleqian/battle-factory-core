// cbf1 (docs/aud251-s11-scoreboard-refresh.md "cbf1", t2k11 recipe B): after BattleScript_SafeguardProtected (`pause; printstring; waitmessage B_WAIT_TIME_LONG; end2`) the next action's
// "used X!" print starts 5 + u rows after the waitmessage (end2 -> RunTurnActionsFunctions, not MoveEnd; the Focus Punch print's shape, fpc180), so the Charm / Growl body and stat SEs sit on the ROM rows.
// ROM (labCompare, cbf1-sg-{on,off}: Snorlax Safeguard turn 1, foe Rattata's Confuse Ray blocked first in turns 2-4): Charm SE 212 at 1684 / 1701 / 1718 (Scene ON) and stat SE 245 at 1785 (ON) / 1718 (OFF),
// Growl stat SE 245 at 3160 (OFF), Tackle hit SE 13 at 4598 (OFF); the engine was 11 rows early before.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: undefined, scene: "on" | "off") => any;
};

function seFrames(name: string, scene: "on" | "off", ids: readonly number[]): Array<[number, number]> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene);
  const out: Array<[number, number]> = [];
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id !== null && ids.includes(e.id)) out.push([e.frame, e.id]);
  }
  return out;
}

describe("cbf1: the action after a SafeguardProtected print opens on the ROM rows", () => {
  it("cbf1-sg-on: Charm SE 212 x3 and its stat SE 245", () => {
    const rows = seFrames("cbf1-sg-on", "on", [212, 245]).filter(([f]) => f > 1500 && f < 2000);
    expect(rows).toEqual([[1684, 212], [1701, 212], [1718, 212], [1785, 245]]);
  }, 120000);
  it("cbf1-sg-off: Charm / Growl stat SE 245 and the Tackle hit SE 13", () => {
    const rows = seFrames("cbf1-sg-off", "off", [245, 13]);
    expect(rows).toEqual([[1718, 245], [3160, 245], [4598, 13]]);
  }, 120000);
});
