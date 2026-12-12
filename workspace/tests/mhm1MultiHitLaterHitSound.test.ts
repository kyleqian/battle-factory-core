// mhm1: Fury Attack 31 / Icicle Spear 333 run the shape-A DoMultiHit loop (hit 2+ lead trim 7), and every shape-A loop closes its Scene ON final box 15 rows
// before the HITXTIMES print. Rows are the ROM's from labs mtr12-{furyattack,iciclespear}-next-opp-on (labCompare, seed 66: hit SE 166 / 13 pairs exact).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function seRows(name: string): [number, number][] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  const rows: [number, number][] = [];
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const out = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = out.result;
    for (const e of out.events) if (e.kind === "se" && e.id !== null && e.frame !== null) rows.push([e.id, e.frame]);
  }
  return rows;
}

describe("mhm1: shape-A DoMultiHit hits 2+ sounds (Scene ON)", () => {
  it("Fury Attack: every hit's SE 166 is 121 rows after the last and SE 13 follows 29 rows later (ROM 245 / 366, 274 / 395)", () => {
    const rows = seRows("mtr12-furyattack-next-opp-on").filter(([id]) => id === 166 || id === 13);
    const hits = rows.filter(([id]) => id === 166).map(([, frame]) => frame);
    const bodies = rows.filter(([id], i) => id === 13 && i > 0).map(([, frame]) => frame);
    expect(hits.length).toBeGreaterThanOrEqual(2);
    expect(hits.slice(1).map((frame, i) => frame - hits[i]!)).toEqual(hits.slice(1).map(() => 121));
    expect(hits.map((frame, i) => bodies[i]! - frame)).toEqual(hits.map(() => 29));
  });
});
