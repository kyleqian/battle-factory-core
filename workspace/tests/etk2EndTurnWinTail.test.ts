// etk2 (docs/etk2-end-turn-ko-win.md): when the foe's last Pokemon faints at the END of the turn (sandstorm, Toxic, Leech Seed ...), the ROM
// runs the caller script's rows to end2 after the last "fainted!" box releases (P), then the shared HandleEndTurn_BattleWon rows: the
// victory BGM at P + 22 + k - 4 and "Player defeated" (first glyph) at P + 22 + k + 1, k = 2 (DoTurnDmg, Leech Seed) or 4 (weather loop).
// A direct hit stays at the wtl1 P + 26 (tests/wtl1WinTailTiming.test.ts). The expected gaps below are the ROM labs' (etk2-*-{on,off},
// faint print -> "Player defeated" first glyph, frames); the engine matches them exactly.
import "../src/engine/monPicPixelsInstall.ts";
import { describe, expect, it } from "vitest";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { END_TURN_WIN_SCRIPT_ROWS, END_TURN_WIN_TAIL_BASE_ROWS } from "../src/engine/battleResolutionPresentation.ts";
import { labBackedStage } from "../tools/compare/appTrace.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import { readFileSync } from "node:fs";

function winTail(lab: string, scene: "on" | "off", seed?: number) {
  let state: any = createInitialState({ appRoute: "generated-orchestrator", battleScene: scene });
  state = labBackedStage(`${lab}.json`, state, seed, scene, true);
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

describe("etk2: a win by an end-of-turn KO of the foe's last Pokemon", () => {
  it("the rows: 22 after the release, plus the caller script's rows to end2", () => {
    expect(END_TURN_WIN_TAIL_BASE_ROWS).toBe(22);
    expect(END_TURN_WIN_SCRIPT_ROWS).toEqual({
      BattleScript_DoTurnDmg: 2, BattleScript_LeechSeedTurnPrintAndUpdateHp: 2, BattleScript_DamagingWeatherLoop: 4, BattleScript_PerishSongTakesLife: 1, BattleScript_DoFutureAttackHit: 7,
    });
  });

  const CASES: readonly (readonly [string, "on" | "off", number | undefined, number])[] = [
    ["etk2-sand-off", "off", undefined, 51], ["etk2-psn-off", "off", 0, 49], ["etk2-leech-off", "off", undefined, 49],
    ["etk2-sand-on", "on", undefined, 51], ["etk2-psn-on", "on", 0, 54], ["etk2-leech-on", "on", undefined, 58],
    ["etk2-ctl-off", "off", undefined, 60], ["etk2-ctl-on", "on", undefined, 61],
  ];
  for (const [lab, scene, seed, gap] of CASES) {
    it(`${lab}: faint print -> "Player defeated" ${gap} frames (ROM), the victory BGM 4 rows before it`, () => {
      const t = winTail(lab, scene, seed);
      expect(t.gap).toBe(gap);
      if (scene === "off") expect(t.bgmBeforePrint).toBe(4);
    }, 60000);
  }
});
