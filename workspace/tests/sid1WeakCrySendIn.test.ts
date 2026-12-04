// sid1 (ISSUES #219): a Scene OFF opponent send-in of a mon with a status or an HP bar at or below yellow waits for the CRY_MODE_WEAK cry
// (ShouldPlayNormalMonCry -> pitch 15000), so the cry-bound tail uses the source-derived CRY_WEAK_FRAMES (T2 s1914 d11: GYARADOS at HP 86, ROM +7 rows).
import { describe, expect, it } from "vitest";
import { CRY_NORMAL_FRAMES, CRY_WEAK_FRAMES } from "../src/data/cryModeFrames.ts";
import { switchInTiming, SWITCH_IN_WAITSTATE_HOLD_FRAMES } from "../src/engine/battleResolutionPresentation.ts";
import { CRY_MODE_NORMAL, CRY_MODE_WEAK, cryModeFor } from "../src/engine/screenSounds.ts";
import { sceneOffOpponentSwitchInDuration, sceneOffOpponentSwitchInLagElapsed } from "../src/engine/switchInTail.ts";

const GYARADOS = 130;
const TAILLOW = 304;

describe("sid1 weak send-in cry (Scene OFF opponent)", () => {
  it("GYARADOS: weak cry 64 frames vs normal 57, the cry-bound tail is +7 rows", () => {
    expect(CRY_NORMAL_FRAMES[GYARADOS]).toBe(57);
    expect(CRY_WEAK_FRAMES[GYARADOS]).toBe(64);
    expect(sceneOffOpponentSwitchInDuration(GYARADOS, "GYARADOS")).toBe(57 + 37);
    expect(sceneOffOpponentSwitchInDuration(GYARADOS, "GYARADOS", true)).toBe(64 + 37);
  });

  it("a slide-bound species keeps its 62 / 63 unless the weak cry crosses the slide bound", () => {
    expect(sceneOffOpponentSwitchInDuration(TAILLOW, "TAILLOW", true)).toBe(Math.max(63, CRY_WEAK_FRAMES[TAILLOW]! + 37));
    expect(sceneOffOpponentSwitchInDuration(TAILLOW, "TAILLOW", false)).toBe(63);
  });

  it("switchInTiming forwards the flag to the opponent Scene OFF tail (the player side: sid2 below)", () => {
    expect(switchInTiming(1, GYARADOS, false, "GYARADOS", false, 0, true).minimumFrames).toBe(64 + 37 - SWITCH_IN_WAITSTATE_HOLD_FRAMES);
    expect(switchInTiming(1, GYARADOS, false, "GYARADOS", false, 0).minimumFrames).toBe(57 + 37 - SWITCH_IN_WAITSTATE_HOLD_FRAMES);
    expect(switchInTiming(1, GYARADOS, true, "GYARADOS", false, 0, true)).toEqual(switchInTiming(1, GYARADOS, true, "GYARADOS", false, 0)); // front-animation-bound (150)
  });

  it("lag frame rule reads the effective cry (a long nickname whose weak cry reaches 24 frames loses the +1)", () => {
    const species = Object.keys(CRY_NORMAL_FRAMES).map(Number).find((s) => CRY_NORMAL_FRAMES[s]! < 24 && CRY_WEAK_FRAMES[s]! >= 24)!;
    expect(sceneOffOpponentSwitchInLagElapsed(species, "LONGNAME")).toBe(37);
    expect(sceneOffOpponentSwitchInLagElapsed(species, "LONGNAME", true)).toBe(36);
  });

  it("ShouldPlayNormalMonCry: 86 of 200 HP (fraction 20) is weak, full HP and green are normal, any status is weak", () => {
    expect(cryModeFor(86, 200, false)).toBe(CRY_MODE_WEAK);
    expect(cryModeFor(150, 150, false)).toBe(CRY_MODE_NORMAL);
    expect(cryModeFor(149, 150, false)).toBe(CRY_MODE_NORMAL);
    expect(cryModeFor(150, 150, true)).toBe(CRY_MODE_WEAK);
  });
});

// sid2: the same weak cry bounds every other send-in path (ROM labs sid2-plr-{sw,faint}-{off,on}: a yellow-HP GYARADOS sent in again
// reads SE 245 / the next print / the low-HP beep exactly 7 rows (= 64 - 57) after the normal-cry duration).
import { opponentSwitchInDuration, playerFaintReplacementSendOutTiming, sceneOffPlayerForcedSwitchInDuration, sceneOnPlayerForcedSwitchInDuration } from "../src/engine/switchInTail.ts";

describe("sid2 weak send-in cry (player, Scene ON opponent)", () => {
  it("Scene OFF player send-in: the cry-bound tail follows the weak cry (cry + 66), the 91 floor holds for short cries", () => {
    expect(sceneOffPlayerForcedSwitchInDuration(GYARADOS)).toBe(57 + 66);
    expect(sceneOffPlayerForcedSwitchInDuration(GYARADOS, true)).toBe(64 + 66);
    expect(sceneOffPlayerForcedSwitchInDuration(16, true)).toBe(91);
  });

  it("Scene ON player send-in: max(floor, weak cry + 66, back animation + 70)", () => {
    const normal = sceneOnPlayerForcedSwitchInDuration(GYARADOS, 0);
    const weak = sceneOnPlayerForcedSwitchInDuration(GYARADOS, 0, true);
    expect(weak).toBeGreaterThanOrEqual(normal);
    expect(weak).toBeGreaterThanOrEqual(64 + 66);
  });

  it("switchInTiming forwards the flag to the player (voluntary and forced) and the Scene ON opponent", () => {
    expect(switchInTiming(0, GYARADOS, false, "GYARADOS", false, 0, true).minimumFrames).toBe(64 + 66);
    expect(switchInTiming(0, GYARADOS, false, "GYARADOS", true, 0, true).minimumFrames).toBe(64 + 66 - SWITCH_IN_WAITSTATE_HOLD_FRAMES);
    expect(switchInTiming(1, GYARADOS, true, "GYARADOS", false, 0, true).minimumFrames)
      .toBe(opponentSwitchInDuration(GYARADOS, true) - SWITCH_IN_WAITSTATE_HOLD_FRAMES);
  });

  it("Scene ON opponent: a weak cry only lengthens a cry-bound species; a front-animation-bound one keeps its measured tail", () => {
    expect(opponentSwitchInDuration(GYARADOS, true)).toBeGreaterThanOrEqual(opponentSwitchInDuration(GYARADOS));
    expect(opponentSwitchInDuration(157, true)).toBe(119 + 37);
    expect(opponentSwitchInDuration(TAILLOW, true)).toBe(opponentSwitchInDuration(TAILLOW));
  });

  it("player faint replacement: the weak cry moves the prompt clock by the cry difference", () => {
    const input = { species: GYARADOS, personality: 0, sceneOn: false, followingFrames: 0, goTextChars: 10 };
    const normal = playerFaintReplacementSendOutTiming(input);
    const weak = playerFaintReplacementSendOutTiming({ ...input, weakCry: true });
    expect(weak.readyAt - normal.readyAt).toBe(64 - 57);
    expect(weak.blankStart - normal.blankStart).toBe(64 - 57);
  });
});
