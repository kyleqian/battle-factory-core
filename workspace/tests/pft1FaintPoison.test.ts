// pft1 (docs/aud251-s11-scoreboard-refresh.md "pft1", t2k19 lead 6): the poison animation after a faint print (T2T s8651 d8, labs pft1-synfaint-pp1*-on)
// leads the faint print's end by the script's 9 rows and holds for IsBattleSEPlaying until SE_FAINT + FAINT_POISON_SE_ROWS.
import { describe, expect, it } from "vitest";
import { endsAfterFaintPrint, FAINT_POISON_POINT_LEAD_ROWS, type BattleResolutionPresentationCommand, type BattleResolutionPresentationState } from "../src/engine/battleResolutionPresentation.ts";
import { applyHeldItemFaintSeGate, FAINT_POISON_SE_ROWS } from "../src/engine/heldItemFaintSeGate.ts";

const command = (type: string, timing: object = { minimumFrames: 1 }, extra: object = {}) => ({ type, timing, ...extra }) as unknown as BattleResolutionPresentationCommand;

describe("pft1 faint -> poison tick shape", () => {
  it("endsAfterFaintPrint: faint, message (status / sprite-visibility around them allowed)", () => {
    expect(endsAfterFaintPrint([command("faint"), command("message")])).toBe(true);
    expect(endsAfterFaintPrint([command("faint"), command("sprite-visibility"), command("message"), command("status")])).toBe(true);
    expect(endsAfterFaintPrint([command("hp"), command("message")])).toBe(false);
    expect(endsAfterFaintPrint([command("faint")])).toBe(false);
    expect(endsAfterFaintPrint([])).toBe(false);
  });

  it("constants: the script's 9 rows and the engine's SE_FAINT + 53 convention", () => {
    expect(FAINT_POISON_POINT_LEAD_ROWS).toBe(9);
    expect(FAINT_POISON_SE_ROWS).toBe(51);
  });

  it("the faint message's dismissal gates an unfrozen PSN animation by what SE_FAINT still has to play (cap 29)", () => {
    const build = () => {
      const timing = { minimumFrames: 20 };
      const commands = [command("faint", { minimumFrames: 10, leadFrames: 4 }), command("message", { minimumFrames: 30 }), command("status-animation", timing, { animation: "PSN" })];
      return { timing, state: { segments: [{ commands, events: [], beforeRules: { rulesContext: { hitMarker: 0 } } }], segmentIndex: 0, commandIndex: 1 } as unknown as BattleResolutionPresentationState };
    };
    const early = build();
    applyHeldItemFaintSeGate(early.state, 0);
    expect((early.timing as { seGateFrames?: number }).seGateFrames).toBeGreaterThan(0);
    expect(early.timing.minimumFrames).toBeGreaterThan(20);
    const late = build();
    applyHeldItemFaintSeGate(late.state, 200);
    expect((late.timing as { seGateFrames?: number }).seGateFrames).toBeUndefined();
    expect(late.timing.minimumFrames).toBe(20);
    const frozen = { minimumFrames: 20 };
    const frozenState = { segments: [{ events: [], beforeRules: { rulesContext: { hitMarker: 0 } }, commands: [command("faint", { minimumFrames: 10, leadFrames: 4 }), command("message"), command("status-animation", Object.freeze(frozen), { animation: "PSN" })] }], segmentIndex: 0, commandIndex: 1 } as unknown as BattleResolutionPresentationState;
    applyHeldItemFaintSeGate(frozenState, 0);
    expect(frozen.minimumFrames).toBe(20);
  });
});
