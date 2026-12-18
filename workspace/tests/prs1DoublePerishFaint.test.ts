// prs1 (docs/prs1-double-perish-faint.md): two Pokemon fainting to Perish Song at the end of the SAME turn. The ROM runs BattleScript_PerishSongTakesLife for one battler,
// HandleFaintedMonActions (GiveExp, HandleFaintedMon, FaintedMonEnd), then BattleTurnPassed re-enters the end-turn state machine for the next battler (no outcome check in
// HandleWishPerishSongOnTurnEnd). Event order and outcome were already the ROM's; the presentation rows were short: the second tick's count print 9 rows (now 19 after
// the release, PERISH_AFTER_FAINT_PRINT_ROWS) and the no-recall loss tail 48 rows (LOSS_TAIL_NO_RECALL_SLIDE_LEAD_FRAMES). The frames below are the command starts
// (the first glyph is +19 / +0 ... see the doc) of the replayed ROM lab traces; the ROM's first glyphs (labCompare print rows) are in the comments.
import "../src/engine/monPicPixelsInstall.ts";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { labBackedStage } from "../tools/compare/appTrace.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import { readFileSync } from "node:fs";

function messages(lab: string, scene: "on" | "off"): { frame: number; text: string }[] {
  let state: any = createInitialState({ appRoute: "generated-orchestrator", battleScene: scene });
  state = labBackedStage(`${lab}.json`, state, undefined, scene, true);
  const segments = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")).trace.segments;
  const out: { frame: number; text: string }[] = [];
  let last = "";
  for (const advance of traceAdvances(segments)) {
    state = tick(state, advance.buttons);
    const res: any = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const cmd = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
    const key = cmd === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last && cmd?.type === "message") out.push({ frame: state.frame, text: cmd.lines.join(" ") });
    last = key;
  }
  const firstZero = out.findIndex((m) => /PERISH count fell to 0/.test(m.text));
  return out.slice(firstZero).filter((m) => /PERISH count fell to 0|fainted!|FORGET ABOUT YOU|Player defeated/.test(m.text));
}

// [lab, scene, [second count print, second "fainted!", final text]] (ROM first glyphs: count print / final text)
const CASES: readonly (readonly [string, "on" | "off", number, number, number])[] = [
  ["prs1-c-pf-on", "on", 14165, 14497, 14756], // ROM 14184 / 14756
  ["prs1-c-pf-off", "off", 14165, 14497, 14756], // ROM 14184 / 14756
  ["prs1-c-ff-on", "on", 14165, 14462, 14756], // ROM 14184 / 14756
  ["prs1-c-ff-off", "off", 14165, 14462, 14756],
  ["prs1-b-pf-on", "on", 12161, 12432, 12752], // ROM 12180 / 12752; second "fainted!" ROM glyph 12434 (lab1b: at the ROM start the engine row is 12432, it was 12464 at a damage-mismatched seed)
  ["prs1-b-pf-off", "off", 12161, 12432, 12752],
  ["prs1-a-ff-on", "on", 13189, 13442, 13664], // ROM 13208 / win text (the victory BGM 11 rows early is open, doc)
  ["prs1-a-ff-off", "off", 12737, 12990, 13212],
];

describe("prs1: a double Perish Song faint at the end of one turn", () => {
  for (const [lab, scene, count2, faint2, final] of CASES) {
    it(`${lab}: two faints in turn order, then the outcome text; second tick rows ${count2} / ${final}`, () => {
      const m = messages(lab, scene);
      const texts = m.map((x) => x.text);
      expect(texts.filter((t) => /PERISH count fell to 0/.test(t))).toHaveLength(2);
      expect(texts.filter((t) => /fainted!/.test(t))).toHaveLength(2);
      const second = m.filter((x) => /PERISH count fell to 0/.test(x.text))[1]!;
      const fainted = m.filter((x) => /fainted!/.test(x.text))[1]!;
      expect(second.frame).toBe(count2);
      expect(fainted.frame).toBe(faint2);
      expect(m[m.length - 1]!.frame).toBe(final);
    }, 120000);
  }
});
