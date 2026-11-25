// lnd1 / dgt1 mechanism 2 (docs/aud251-s11-scoreboard-refresh.md "wcl1" / "lnd1"): a charger that woke up first (BattleScript_MoveUsedWokeUp -> FirstChargingTurn) opens its
// animation sound CHARGE_TURN_AFTER_WAKE_UP_SOUND_LEAD_ROWS = 13 rows earlier. ROM (labCompare, Scene ON, wcl1-*-player-on, Snorlax Rest -> wake -> charge): first charging-turn SEs
// Dig 175 at 3607 / 3641 / 3675 / 3709 / 3743, Fly 158 at 3593, Bounce 203 at 3596, Solar Beam 140 at 3595, Razor Wind 132 / 133 at 3589 / 3630 (engine +13 before the lead, +0 after).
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

function seFrames(name: string, scene: "on" | "off", ids: readonly number[]): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene);
  const out: number[] = [];
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id !== null && ids.includes(e.id)) out.push(e.frame);
  }
  return out;
}

describe("lnd1: the charging turn after a wake-up opens its sound on the ROM rows (Scene ON)", () => {
  const rows: Array<[string, number[], number[]]> = [
    ["wcl1-dig-player-on", [175], [3607, 3641, 3675, 3709, 3743]],
    ["wcl1-fly-player-on", [158], [3593]],
    ["wcl1-bounce-player-on", [203], [3596]],
    ["wcl1-solarbeam-player-on", [140], [3595]],
    ["wcl1-razorwind-player-on", [132, 133], [3589, 3630]],
  ];
  for (const [lab, ids, frames] of rows) {
    it(`${lab}: SE ${ids.join(" / ")} at ${frames.join(" / ")}`, () => {
      expect(seFrames(lab, "on", ids).filter(f => f > 3500 && f < 3800)).toEqual(frames);
    }, 120000);
  }
});
