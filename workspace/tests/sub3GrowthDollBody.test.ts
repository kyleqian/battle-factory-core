// sub3 (docs/aud251-s11-scoreboard-refresh.md, section "sub3"): Growth (mv74) behind a Substitute. ROM lab sub2-sb4-on turn 3: the attackanimation ran 1935 .. 2105, the Growth SEs (152) at 1980 / 2012
// were exact, but the stats print (BattleScript_StatUpPrintString+0x5, ROM 2110) was 21 rows early: the swap composite used the 63-row adapter window as the ROM body. The framing entry carries the ROM body (84 rows).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { substituteSwapBodyFraming, substituteSwapCompositeDuration } from "../src/engine/liveSubstituteSwap.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off", romTrainer?: boolean) => any;
};

describe("sub3: Growth body behind a doll", () => {
  it("the swap composite frames the 84-row ROM body, not the 63-row adapter window", () => {
    expect(substituteSwapBodyFraming(74, 63)).toEqual({ rows: 84, shift: 0 });
    expect(substituteSwapCompositeDuration("player", 84) - substituteSwapCompositeDuration("player", 63)).toBe(21);
  });

  it("sub2-sb4-on: Growth SEs 152 at ROM 1980 / 2012, the stats print on ROM row 2110", { timeout: 180000 }, () => {
    const lab = JSON.parse(readFileSync(new URL("../tools/battle-lab/sub2-sb4-on.json", import.meta.url), "utf8"));
    let state = labBackedStage("sub2-sb4-on.json", createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
    const se152: number[] = [];
    const messages: number[] = [];
    let last = "";
    const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
    for (const advance of traceAdvances(lab.trace.segments)) {
      if (advance.frame > total) break;
      const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
      state = result.result;
      for (const e of result.events) if (e.kind === "se" && e.id === 152) se152.push(e.frame);
      const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
      const command = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
      const key = command === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
      if (key !== last && key !== "" && command.type === "message") messages.push(state.frame);
      last = key;
    }
    expect(se152.slice(0, 2)).toEqual([1980, 2012]);
    expect(messages).toContain(2110);
  });
});
