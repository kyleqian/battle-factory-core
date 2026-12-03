// bdy1 (ISSUES #219 / S11): per-move body sound leads on the DoMultiHit loop's hits 2+ (Scene ON).
//  - Spike Cannon 131 hits 2+: the loop lead trim is 7 (as Twineedle / Pin Missile / Rock Blast, mhl1), not 5: with 5 every later hit's body and hit SE ran +2 rows per hit late
//    (mechanic-spike-cannon-*-onix, mhs1-spikecannon-pfirst-on). ROM rows below: mechanic-spike-cannon-player-omastar-opponent-onix.
//  - Double Kick 24 / Comet Punch 4 hit 2+: the body SE plays 2 rows early on the sound clock (no used-print anchor, `MULTI_HIT_LATER_HIT_BODY_SOUND_LEAD_ROWS`): ROM
//    mechanic-double-kick-player-nidorina-opponent-onix SE 123 -> SE 14 is 28 rows on both hits, the engine read 28 / 26.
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

describe("bdy1: DoMultiHit hits 2+ body sounds (Scene ON)", () => {
  it("Spike Cannon: all three hits' SEs on the ROM rows (110 / 261 / 412: hit spacing 151, not 153)", () => {
    const rows = seRows("mechanic-spike-cannon-player-omastar-opponent-onix").filter(([id]) => id === 160 || id === 166 || id === 12);
    expect(rows.map(([, frame]) => frame)).toEqual([
      110, 115, 121, 132, 137, 143, 172,
      261, 266, 272, 283, 288, 294, 323,
      412, 417, 423, 434, 439, 445, 474,
    ]);
  });

  it("Double Kick: each hit's body SE 123 is 28 rows before its hit SE 14 (ROM 28 / 28)", () => {
    const rows = seRows("mechanic-double-kick-player-nidorina-opponent-onix");
    const bodies = rows.filter(([id]) => id === 123).map(([, frame]) => frame);
    const hits = rows.filter(([id]) => id === 14).map(([, frame]) => frame);
    expect(bodies.length).toBe(2);
    expect(hits.map((frame, i) => frame - bodies[i]!)).toEqual([28, 28]);
  });
});
