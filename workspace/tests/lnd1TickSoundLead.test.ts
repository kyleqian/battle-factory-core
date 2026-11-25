// lnd1 / tkc1 recipe C (docs/aud251-s11-scoreboard-refresh.md "tkc1" / "lnd1"): the end-of-turn Poison / Burn tick print holds one row less (Poison 2 -> 1, Burn 3 -> 2) unless it follows a
// faint send-in, so the tick's status-animation SE sits on the ROM row. ROM (labCompare, Scene ON): gsp3-toxic-player-on SE 148 904 .. 974 / 1672 .. 1742 / 2694 .. 2764 (tick print
// 810 / 1578 / 2600), gsp3-toxic-foe-on 941 .. 1011 / 2711 .. 2781, gsp3-willowisp-player-on SE 144 857 / 1649 / 2671 (tick print 757 / 1549 / 2571); engine was +1 on every one.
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

function seFrames(name: string, scene: "on" | "off", id: number): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene);
  const out: number[] = [];
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id === id) out.push(e.frame);
  }
  return out;
}

describe("lnd1: the end-of-turn poison / burn tick SE is on the ROM row (Scene ON)", () => {
  it("gsp3-toxic-player-on: SE 148 after each tick print", () => {
    expect(seFrames("gsp3-toxic-player-on", "on", 148).filter(f => f > 800)).toEqual([904, 918, 932, 946, 960, 974, 1672, 1686, 1700, 1714, 1728, 1742, 2694, 2708, 2722, 2736, 2750, 2764]);
  }, 120000);
  it("gsp3-toxic-foe-on: SE 148 after each tick print", () => {
    expect(seFrames("gsp3-toxic-foe-on", "on", 148).filter(f => f > 800)).toEqual([941, 955, 969, 983, 997, 1011, 2711, 2725, 2739, 2753, 2767, 2781]);
  }, 120000);
  it("gsp3-willowisp-player-on: the burn tick SE 144", () => {
    expect(seFrames("gsp3-willowisp-player-on", "on", 144).filter(f => f > 800)).toEqual([857, 1649, 2671]);
  }, 120000);
});
