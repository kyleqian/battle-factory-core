// rcp3 (ISSUES #219 / S11; t2k23 lead 7 / rst2 lead 6): the end-turn Wrap-family tick's TURN_TRAP launch is SE-gated (hit SE 13's 73 rows) when the last hit's bar is < 19 hp; a hit into a Poison Point
// holder whose roll passes but whose effect is silent (the Poison-type attacker is immune) runs BattleScript_ApplySecondaryEffect (+4 script rows, no event), which the kernel's executions already carry:
// the engine's gate then has to count them, or the SE 165 launches 4 rows late (ROM labs rcp3-gt-s21 / s23 / s24, Scene ON, the ROM's SE 165 at 2033 with and without the proc: the gate dominates).
// The engine seeds pin the proc: 0 passes the roll (rows 4 late without the rule), 45 does not (control, exact either way).
// wfb2: the middle row is the turn-1 Wrap print's SE 165 after an effectiveness print: ROM 785 (labCompare rcp3-gt-s21-on); the earlier pin 782 was the engine's pre-wfb2 value, 3 rows short.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function seRows(name: string, seed: number, id: number): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), seed, "on", true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  const rows: number[] = [];
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const out = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = out.result;
    for (const e of out.events) if (e.kind === "se" && e.id === id && e.frame !== null) rows.push(e.frame);
  }
  return rows;
}

describe("rcp3: the gated TURN_TRAP launch counts the silent contact-ability check rows (Scene ON)", () => {
  it.each(["rcp3-gt-s21-on", "rcp3-gt-s23-on", "rcp3-gt-s24-on"])("lab %s, the engine's roll passes: turn-2 SE 165 at 2033 (ROM 2033), not 2037", (name) => {
    expect(seRows(name, 0, 165)).toEqual([399, 785, 2033]);
  });
  it("lab rcp3-gt-s26-on, the engine's roll fails (control): turn-2 SE 165 at 2033", () => {
    expect(seRows("rcp3-gt-s26-on", 45, 165)).toEqual([399, 785, 2033]);
  });
});
