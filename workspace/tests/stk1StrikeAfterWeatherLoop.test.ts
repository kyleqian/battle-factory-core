// stk1 (docs/aud251-s11-scoreboard-refresh.md "stk1"): a no-menu locked turn after a weather tick that hit only the battler AHEAD in the loop order runs the ROM's undamaged
// iteration of BattleScript_DamagingWeatherLoop (6 rows) before the next turn (ROM lab stk1-hhsand-dig-on: every row of the strike turn -4 / -6 without it; T2X s1328 d16 SE 141 -4).
import { describe, expect, it } from "vitest";
import { WEATHER_DAMAGE_PC, lockedTurnAfterWeatherLoopLead } from "../src/engine/battleResolutionPresentation";

const message = (sequence: number, attacker: number, messageId = "STRINGID_USEDMOVE") => ({
  sequence, payload: { kind: "message", messageId, actionSnapshot: { attacker } }, provenance: { sourceLabel: "BattleScript_EffectHelpingHand" },
});
const tick = (sequence: number, battler: number) => ({
  sequence, payload: { kind: "hp-change", battler, from: 100, to: 94 }, provenance: { sourceLabel: "BattleScript_DamagingWeatherLoop", programCounter: WEATHER_DAMAGE_PC },
});
const segment = (events: unknown[], hitMarker = 0) => ({ events, commands: [], beforeRules: { rulesContext: { hitMarker, battlerByTurnOrder: [0, 1, 2, 3] } } }) as never;

describe("stk1 locked turn after a weather tick with an undamaged iteration left", () => {
  const next = segment([message(50, 0)]);
  it("adds the 6-row iteration when only the foe ticked and the foe acted first (Helping Hand), Scene ON", () => {
    const previous = segment([message(1, 1), message(2, 0, "STRINGID_PKMNDUGAHOLE"), tick(3, 1)]);
    const lead = lockedTurnAfterWeatherLoopLead(next, previous) as { timing: { minimumFrames: number }; timingPause: boolean } | null;
    expect(lead?.timing.minimumFrames).toBe(6);
    expect(lead?.timingPause).toBe(true);
  });
  it("adds nothing when the ticked battler is last in the loop (the digger acted first: ROM lab stk1-sandpl-dig exact)", () => {
    expect(lockedTurnAfterWeatherLoopLead(next, segment([message(1, 0), message(2, 1), tick(3, 1)]))).toBeNull();
  });
  it("adds nothing when both battlers ticked, in Scene OFF, or when the turn does not end in the weather loop", () => {
    expect(lockedTurnAfterWeatherLoopLead(next, segment([message(1, 1), tick(3, 1), tick(4, 0)]))).toBeNull();
    expect(lockedTurnAfterWeatherLoopLead(segment([message(50, 0)], 0x80), segment([message(1, 1), tick(3, 1)]))).toBeNull();
    expect(lockedTurnAfterWeatherLoopLead(next, segment([message(1, 1)]))).toBeNull();
  });
});
