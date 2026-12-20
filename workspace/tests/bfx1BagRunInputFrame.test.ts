// bfx1: the battle action menu takes input on the ROM's frame after BAG's message (99 frames after the A) and after the forfeit question's NO / B (7 frames after the press);
// the engine took it one frame later (rpa9; battle_controller_player.c:2565 installs HandleInputChooseAction as soon as the DMA is idle, one frame before the screen timeline's
// menu frame). The drawn frames are unchanged: tests/frf250aBagRunMenu.test.ts. The presentation-level cases are in tests/battleCommandPresentation.test.ts. Both scenes; no emulator.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

type Segments = Array<{ frames: number; buttons?: string[] }>;
interface Fixture { trace: { route: "generated-orchestrator"; battleScene: "on" | "off"; appStage: { id: string }; segments: Segments } }
const fixture = (lab: string, scene: string): Fixture =>
  JSON.parse(readFileSync(new URL(`../tools/audio/fixtures/frf250a-${lab}-${scene}-window.json`, import.meta.url), "utf8")) as Fixture;

const appTracePath = "../tools/compare/appTrace.ts";
const { APP_STAGES } = (await import(/* @vite-ignore */ appTracePath)) as {
  APP_STAGES: Record<string, (state: ReturnType<typeof createInitialState>) => ReturnType<typeof createInitialState>>;
};

/** The lab's key script with the closing key moved `earlier` frames toward the press (the lab presses 100 / 8 frames after it). */
function movedKey(segments: Segments, index: number, earlier: number): Segments {
  const out = segments.map((s) => ({ ...s }));
  out[index - 1]!.frames -= earlier;
  out[index + 1]!.frames += earlier;
  return out;
}

/** Phase / action cursor after every advance the route takes, as `advance:phase/cursor`, changes only. */
function route(fx: Fixture, segments: Segments): string[] {
  let state = createInitialState({ appRoute: fx.trace.route, battleScene: fx.trace.battleScene });
  state = APP_STAGES[fx.trace.appStage.id]!(state);
  const out: string[] = [];
  let last = "";
  for (const advance of traceAdvances(segments)) {
    state = tick(state, advance.buttons);
    const p = state.factoryRoundBattleOrchestrator?.battleCommandPresentation;
    const desc = p ? `${p.lifecycle.phase}/${p.actionCursor}` : "none";
    if (desc !== last) {
      out.push(`${advance.frame}:${desc}`);
      last = desc;
    }
  }
  return out;
}

describe("bfx1 the real route takes the key on the ROM's frame in both scenes", () => {
  for (const scene of ["on", "off"] as const) {
    it(`bag-${scene}: DOWN 99 advances after the A lands on the menu's first frame (the lab's DOWN 100 after is unchanged)`, () => {
      const fx = fixture("bag", scene);
      expect(route(fx, fx.trace.segments).slice(-2)).toEqual(["132:action-menu/1", "133:action-menu/3"]);
      expect(route(fx, movedKey(fx.trace.segments, 4, 1)).slice(-2)).toEqual(["33:bag-message/1", "132:action-menu/3"]);
      // one frame earlier (98 after the A) the menu is not yet taking input: the key is lost and the cursor stays on BAG
      expect(route(fx, movedKey(fx.trace.segments, 4, 2)).slice(-2)).toEqual(["33:bag-message/1", "132:action-menu/1"]);
    });
    for (const [lab, index, first] of [["run-no", 12, "178"], ["run-b", 10, "148"]] as const) {
      it(`${lab}-${scene}: UP 7 advances after the closing press lands on the menu's first frame`, () => {
        const fx = fixture(lab, scene);
        expect(route(fx, fx.trace.segments).slice(-2)).toEqual([`${first}:action-menu/3`, `${Number(first) + 1}:action-menu/1`]);
        expect(route(fx, movedKey(fx.trace.segments, index, 1)).slice(-1)).toEqual([`${first}:action-menu/1`]);
      });
    }
  }
});
