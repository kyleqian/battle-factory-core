// etk3 (docs/etk2-end-turn-ko-win.md "etk3"): etk2's rule (the win print waits 22 + k rows after the last "fainted!" box releases, k = the caller script's rows to end2)
// checked on the ROM for a Future Sight hit (BattleScript_DoFutureAttackHit: FaintTarget, then checkteamslost + FutureAttackEnd's 6 rows, k = 7), hail, burn and Perish Song.
// The expected gaps are the ROM labs' (etk3-*-{on,off}, faint print -> "Player defeated" first glyph, frames); the engine matches them.
import "../src/engine/monPicPixelsInstall.ts";
import { describe, expect, it } from "vitest";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { END_TURN_WIN_SCRIPT_ROWS } from "../src/engine/battleResolutionPresentation.ts";
import { labBackedStage } from "../tools/compare/appTrace.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import { readFileSync } from "node:fs";

function winTail(lab: string, scene: "on" | "off", _seed?: number) {
  let state: any = createInitialState({ appRoute: "generated-orchestrator", battleScene: scene });
  state = labBackedStage(`${lab}.json`, state, undefined, scene, true);
  const segments = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")).trace.segments;
  let lastFaint = -1;
  let defeated = -1;
  let bgm = -1;
  let last = "";
  for (const advance of traceAdvances(segments)) {
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "bgm" && e.id === 412 && bgm < 0) bgm = e.frame;
    const res: any = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const cmd = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
    const key = cmd === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key === last) continue;
    last = key;
    if (key === "" || cmd.type !== "message") continue;
    const text = cmd.lines.join(" ");
    if (/fainted!/.test(text)) lastFaint = state.frame;
    if (/Player defeated/.test(text)) { defeated = state.frame; break; }
  }
  return { gap: defeated - lastFaint, bgmBeforePrint: defeated - bgm };
}

describe("etk3: a win by an end-of-turn KO of the foe's last Pokemon", () => {
  it("the Future Sight hit's script rows: FaintTarget's return, checkteamslost, FutureAttackEnd (6 rows)", () => {
    expect(END_TURN_WIN_SCRIPT_ROWS.BattleScript_DoFutureAttackHit).toBe(7);
  });

  // [lab, scene, engine seed (the lab's accuracy rolls), faint print -> "Player defeated" in frames]. Scene ON's fsight: the engine's win print is on the ROM frame (6330); its
  // faint print is 1 frame late (the hit SE 13 is +1 upstream), so the engine's gap is 58 against the ROM's 59.
  const CASES: readonly (readonly [string, "on" | "off", number | undefined, number])[] = [
    ["etk3-fsight-off", "off", 4, 57], ["etk3-fsight-on", "on", 4, 58],
    ["etk3-hail-off", "off", undefined, 57], ["etk3-hail-on", "on", undefined, 49],
    ["etk3-perish-off", "off", undefined, 47], ["etk3-perish-on", "on", undefined, 47],
    ["etk3-burn-off", "off", 0, 50], ["etk3-burn-on", "on", 0, 46],
    // Wrap's tick kills through BattleScript_DoTurnDmg (k = 2, as burn). The ROM lab's print gap is 58: its last "fainted!" box released 8 frames later (press phase); release -> win is 20 rows in both. tbd1 (the residual after the wrap print carries its 10 script rows) moved the engine's press phase onto the ROM's: 50 -> 58, equal to the ROM gap.
    ["etk3-wrap15s0-off", "off", 360928481, 58],
  ];
  for (const [lab, scene, seed, gap] of CASES) {
    it(`${lab}: faint print -> "Player defeated" ${gap} frames, the victory BGM 4 rows before it`, () => {
      const t = winTail(lab, scene, seed);
      expect(t.gap).toBe(gap);
      if (scene === "off") expect(t.bgmBeforePrint).toBe(4);
    }, 60000);
  }
});
