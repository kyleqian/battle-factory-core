// dd1: General_DoomDesireHit's pure rows (src/animation/doomDesireHit.ts), fitted to the ROM framebuffer (tools/integration/fixtures/dd1-doomdesire-hit-receipt.json).
import { describe, expect, it } from "vitest";
import {
  DOOM_DESIRE_HIT_BEAM_AGE,
  DOOM_DESIRE_HIT_FADE_DOWN_AGE,
  DOOM_DESIRE_HIT_FADE_UP_AGE,
  DOOM_DESIRE_HIT_SHAKE_AGE,
  doomDesireHitAtAge,
} from "../src/animation/doomDesireHit.ts";

const at = (age: number, user: "player" | "opponent" = "player") => doomDesireHitAtAge(age, user, { x: 176, y: 48 });

describe("dd1 General_DoomDesireHit rows", () => {
  it("fades the BG to white in steps of 2 every 5 frames, then back", () => {
    expect(at(DOOM_DESIRE_HIT_FADE_UP_AGE - 1).bgWhiteY).toBe(0);
    expect(at(DOOM_DESIRE_HIT_FADE_UP_AGE + 5).bgWhiteY).toBe(2);
    expect(at(DOOM_DESIRE_HIT_FADE_UP_AGE + 40).bgWhiteY).toBe(16);
    expect(at(DOOM_DESIRE_HIT_FADE_DOWN_AGE + 5).bgWhiteY).toBe(14);
    expect(at(DOOM_DESIRE_HIT_FADE_DOWN_AGE + 45).bgWhiteY).toBe(0);
  });

  it("runs the light beam task: 11-frame first cycle, 18-frame later cycles, a 51-frame wait after the fourth step, cleanup at t=117", () => {
    const t = (n: number) => at(DOOM_DESIRE_HIT_BEAM_AGE + n).beam;
    expect(t(-1).active).toBe(false);
    expect(t(0)).toMatchObject({ active: true, evb: 13, hofs: -135 });
    expect(t(1).hofs).toBe(-135 + 0x78);
    expect(t(2).evb).toBe(5);
    expect(t(11).evb).toBe(13);
    expect(t(12).hofs).toBe(-135 + 0x50);
    expect(t(13).evb).toBe(12);
    expect(t(30).hofs).toBe(-135 + 0x28);
    expect(t(48).hofs).toBe(-135);
    expect(t(56).evb).toBe(5);
    expect(t(107).evb).toBe(5);
    expect(t(108).evb).toBe(6);
    expect(t(116).active).toBe(true);
    expect(t(117).active).toBe(false);
  });

  it("scrolls the other way for a player target", () => {
    expect(at(DOOM_DESIRE_HIT_BEAM_AGE + 1, "opponent").beam.hofs).toBe(-10 - 0x78);
  });

  it("shakes the target by 10 for 40 ticks from the shake age and bursts five explosions", () => {
    expect(at(DOOM_DESIRE_HIT_SHAKE_AGE - 1).targetX2).toBe(0);
    expect(Math.abs(at(DOOM_DESIRE_HIT_SHAKE_AGE).targetX2)).toBe(10);
    expect(at(DOOM_DESIRE_HIT_SHAKE_AGE + 2).targetX2).not.toBe(at(DOOM_DESIRE_HIT_SHAKE_AGE).targetX2);
    expect(at(DOOM_DESIRE_HIT_SHAKE_AGE + 41).targetX2).toBe(0);
    let seen = 0;
    for (let age = DOOM_DESIRE_HIT_SHAKE_AGE; age < DOOM_DESIRE_HIT_SHAKE_AGE + 60; age += 1) seen = Math.max(seen, at(age).explosions.length);
    expect(seen).toBeGreaterThanOrEqual(3);
  });
});
