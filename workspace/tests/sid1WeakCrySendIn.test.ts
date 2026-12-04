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

  it("switchInTiming forwards the flag to the opponent Scene OFF tail only", () => {
    expect(switchInTiming(1, GYARADOS, false, "GYARADOS", false, 0, true).minimumFrames).toBe(64 + 37 - SWITCH_IN_WAITSTATE_HOLD_FRAMES);
    expect(switchInTiming(1, GYARADOS, false, "GYARADOS", false, 0).minimumFrames).toBe(57 + 37 - SWITCH_IN_WAITSTATE_HOLD_FRAMES);
    expect(switchInTiming(0, GYARADOS, false, "GYARADOS", false, 0, true)).toEqual(switchInTiming(0, GYARADOS, false, "GYARADOS", false, 0));
    expect(switchInTiming(1, GYARADOS, true, "GYARADOS", false, 0, true)).toEqual(switchInTiming(1, GYARADOS, true, "GYARADOS", false, 0));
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
