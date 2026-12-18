// psn2 (ISSUES #219): ldl1's three Scene ON poison-secondary terms pinned on damage- and proc-matched ROM labs (tools/integration/psn2/, tools/battle-lab/psn2-*-on.json, engine seeds from labCompare --match-damage + an
// engine-proc check). SE frames are the ROM rows (labCompare, offset +0):
//  (a) sludge-neutral: seteffectwithchance tail 5 + PSN SE 148 age 0 = BattleScript_MoveEffectPoison+0x2 at 419 (HitFromAtkAnimation+0xf 217 -> MoveEffectPoison+0x0 ... ); the next action's SE 238 at 668
//  (b) point / point-eff: Poison Point via MoveEnd -> ApplySecondaryEffect -> MoveEffectPoison (tail 10): SE 148 at 298 (point) / 296 (point-eff, an effectiveness message between hp and status), next SE 238 at 567 / 565
//  Scene OFF (psn2-*-off.json; BattleScript_MoveEffectPoison+0x0 -> +0x7 print 280 -> 283 on sludge-neutral): the same 5-row tail plus 2 status rows; the next action's SE 13 is ROM-exact
//  (c) pecha / lum: BerryCurePsnRet+0x7 / BerryCureChosenStatusRet+0x7 SE 152 at 599, 631, 663 (4 rows earlier than before), the following SE 228 / 102 at 695 / 767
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

function seRows(lab: string, _seed: number, scene: "on" | "off" = "on"): string[] {
  const name = `psn2-${lab}-${scene}`;
  const json = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const total = json.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  const out: string[] = [];
  for (const advance of traceAdvances(json.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id !== null && e.id !== 148 && e.id !== 149 && e.frame > 230) out.push(`${e.frame}:${e.id}`);
  }
  return out;
}

function poisonSe(lab: string, _seed: number): number | undefined {
  const name = `psn2-${lab}-on`;
  const json = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
  const total = json.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  for (const advance of traceAdvances(json.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id === 148 && e.frame > 250) return e.frame;
  }
  return undefined;
}

const PE = 2;
describe("psn2: Scene ON poison-secondary terms on matched ROM labs", () => {
  it("(a) seteffectwithchance Poison (Sludge Bomb, neutral / super effective): PSN SE age 0 at 419 / 421, next action 668 / 670", () => {
    expect(poisonSe("sludge-neutral", 24)).toBe(419);
    expect(seRows("sludge-neutral", 24).slice(0, 2)).toEqual(["239:13", "668:238"]);
    expect(poisonSe("sludge-se", 24)).toBe(421);
    expect(seRows("sludge-se", 24).slice(0, 2)).toEqual(["239:14", "670:238"]);
  });
  it("(b) Poison Point (Mega Punch into Nidoking): PSN SE at 298, next action 567 ; with an effectiveness message between hp and status (Cross Chop, not very effective; psn4: the status carries the +5) SE 148 at 296, next 565", () => {
    expect(poisonSe("point", 15)).toBe(298);
    expect(seRows("point", 15)[0]).toBe("567:238");
    expect(poisonSe("point-eff", PE)).toBe(296);
    expect(seRows("point-eff", PE)[0]).toBe("565:238");
  });
  it("(c) Pecha / Lum cure after the poison print: BerryCure*+0x7 SE 152 at 599 / 631 / 663, then 228 at 695 and 102 at 767; psn4: the next action's SE 238 at ROM 990 (pecha) / 1000 (lum)", () => {
    for (const [lab, next] of [["pecha", "990:238"], ["lum", "1000:238"]] as const) {
      expect(seRows(lab, 24).slice(1, 7)).toEqual(["599:152", "631:152", "663:152", "695:228", "767:102", next]);
    }
  });
  it("Scene OFF (no PSN animation): the print chain is ROM-long, the next action's SE 13 at ROM 460 (sludge-neutral), 462 (sludge-se, SE 14 hit), 405 (fang-neutral), 360 (point), 438 (point-eff)", () => {
    expect(seRows("sludge-neutral", 24, "off")).toEqual(["460:13"]);
    expect(seRows("sludge-se", 24, "off")).toEqual(["462:13"]);
    expect(seRows("fang-neutral", 13, "off")).toEqual(["405:13"]);
    expect(seRows("point", 15, "off")).toEqual(["360:13"]);
    expect(seRows("point-eff", 2, "off")).toEqual(["438:13"]);
  });
  it("psn4 Scene OFF cure berry after the poison print: the next action's SE 13 at ROM 613 (lum), 603 (pecha), 548 (fang-pecha)", () => {
    expect(seRows("lum", 24, "off")).toEqual(["613:13"]);
    expect(seRows("pecha", 24, "off")).toEqual(["603:13"]);
    expect(seRows("fang-pecha", 13, "off")).toEqual(["548:13"]);
  });
});
