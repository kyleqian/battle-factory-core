import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { LIVE_MOVE_ANIMATION_IDS } from "../src/engine/liveMoveAnimation.ts";
import { PRESENTATION_RNG_POLICIES } from "../src/engine/presentationRngHost.ts";
import { LIVE_FAITHFUL_RANDOM_MOVE_ANIMATION_IDS } from "../src/engine/liveMovePresentationRng.ts";
import { LIVE_FAITHFUL_TIMING_MOVE_ANIMATION_IDS, LIVE_MOVE_TIMING_POLICY, LIVE_MOVE_TIMING_POLICY_VERSION } from "../src/engine/liveMoveTimingPolicy.ts";

// The preview manifest and the remaining-adapters census read `implementedCount`;
// it must agree with the entry list and the production registry.
describe("animation-integration live status count", () => {
  it("implementedCount equals the implemented entries and LIVE_MOVE_ANIMATION_IDS", () => {
    const status = JSON.parse(readFileSync(join(import.meta.dirname, "../docs/animation-integration-live-status.json"), "utf8"));
    const ids = (status.implementedAdapters as { id: number }[]).map(entry => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    // stl109: Struggle 165 is the one additional required body outside the historical 276 (additionalRequiredBodies); it is a live
    // scoped-exact adapter, so it is in implementedAdapters / LIVE_MOVE_ANIMATION_IDS and in implementedCount, but never in the 276.
    expect(Object.values(status.additionalRequiredBodies as Record<string, { id: number }>).map(entry => entry.id)).toEqual([165]);
    expect(ids).toContain(165);
    // clp1: Clamp 128 is a live adapter outside the 276 that is NOT a required body (outsideCatalogueLiveBodies); it is in implementedAdapters / implementedCount.
    expect(Object.values(status.outsideCatalogueLiveBodies as Record<string, { id: number }>).map(entry => entry.id)).toEqual([128, 121, 198, 145, 300, 117, 1, 70, 33, 15, 125, 30, 40, 77, 26, 353, 132, 10, 22, 159, 96, 303, 292, 233, 139, 150, 293, 54, 160, 45, 99, 31, 17, 333, 84, 81, 134, 274, 286, 354, 170, 268, 199, 221, 307, 308, 338, 141, 177, 344, 181, 311, 130]);
    expect(ids).toContain(128);
    expect(ids).toContain(121); // egb1: Egg Bomb 121, the second outside-catalogue live body
    expect(ids).toContain(198); // bnr1: Bone Rush 198, the third outside-catalogue live body
    expect(ids).toContain(145); // mtr2: Bubble 145, the fourth outside-catalogue live body
    expect(ids).toContain(300); // mtr2: Mud Sport 300, the first of mtr12
    expect(ids).toContain(117); // mtr3: Bide 117 (set-up turn), the sixth
    expect(ids).toContain(1); // mtr4: Pound 1, the seventh
    expect(ids).toContain(70); // mtr4: Strength 70, the second
    expect(ids).toContain(33); // mtr4: Tackle 33, the third
    expect(ids).toContain(15); // mtr4: Cut 15, the first of mtr12
    expect(ids).toContain(125); // mtr4: Bone Club 125, the sixth
    expect(ids).toContain(30); // mtr4: Horn Attack 30, the sixth
    expect(ids).toContain(40); // mtr4: Poison Sting 40, the seventh
    expect(ids).toContain(77); // mtr4: Poison Powder 77, the ninth
    expect(ids).toContain(26); // mtr4: Jump Kick 26, the tenth
    expect(ids).toContain(353); // dd1: Doom Desire 353 (use animation), the eleventh
    expect(ids).toContain(132); // mtr6: Constrict 132, the first of mtr6
    expect(ids).toContain(10); // mtr6: Scratch 10, the second
    expect(ids).toContain(22); // mtr6: Vine Whip 22, the third
    expect(ids).toContain(159); // mtr6: Sharpen 159, the fourth
    expect(ids).toContain(96); // mtr6: Meditate 96, the first of mtr12
    expect(ids).toContain(303); // mtr6: Slack Off 303, the sixth
    expect(ids).toContain(292); // mtr8: Arm Thrust 292, the first of mtr8
    expect(ids).toContain(233); // mtr8: Vital Throw 233, the second
    expect(ids).toContain(139); // mtr9: Poison Gas 139, the third
    expect(ids).toContain(150); // mtr10: Splash 150, the fourth
    expect(ids).toContain(293); // mtr11: Camouflage 293, the first
    expect(ids).toContain(54); // mtr11: Mist 54, the sixth
    expect(ids).toContain(160); // mtr11: Conversion 160, the seventh
    expect(ids).toContain(45); // mtr11: Growl 45, the eighth
    expect(ids).toContain(99); // mtr12: Rage 99, the first of mtr12
    expect(ids).toContain(31); // mtr12: Fury Attack 31, the second
    expect(ids).toContain(17); // mtr12: Wing Attack 17, the third
    expect(ids).toContain(333); // mtr12: Icicle Spear 333, the fourth
    expect(ids).toContain(84); // mtr13: Thunder Shock 84, the first of mtr13
    expect(ids).toContain(81); // mtr13: String Shot 81, the second
    expect(ids).toContain(286); // mtr14: Imprison 286, the second mtr14 body
    expect(ids).toContain(354); // mtr15: Psycho Boost 354
    expect(ids).toContain(170); // mtr15: Mind Reader 170
    expect(ids).toContain(268); // mtr15: Charge 268
    expect(ids).toContain(199); // mtr15: Lock-On 199
    expect(ids).toContain(221); // mtr16: Sacred Fire 221
    expect(ids).toContain(307); // mtr16: Blast Burn 307
    expect(ids).toContain(308); // mtr17: Hydro Cannon 308, the first of mtr17
    expect(ids).toContain(338); // mtr17: Frenzy Plant 338, the third
    expect(ids).toContain(141); // mtr17: Leech Life 141, the fourth
    expect(ids).toContain(177); // mtr17: Aeroblast 177, the fifth
    expect(ids).toContain(344); // mtr18: Volt Tackle 344, the first of mtr18
    expect(ids).toContain(181); // mtr18: Powder Snow 181, the second
    expect(ids).toContain(311); // wbl1: Weather Ball 311 (Normal body)
    expect(ids).toContain(130); // sbs1: Skull Bash 130 (charge turn)
    expect(status.implementedCount).toBe(ids.length);
    expect([...ids].sort((a, b) => a - b)).toEqual([...LIVE_MOVE_ANIMATION_IDS].sort((a, b) => a - b));
  });

  it("keeps the faithful-random bucket separate from implementedCount (D3, docs/presentation-rng.md)", () => {
    const status = JSON.parse(readFileSync(join(import.meta.dirname, "../docs/animation-integration-live-status.json"), "utf8"));
    // 248 - Sheer Cold / Hyper Voice reclassified to faithful timing (ISSUES #151 D4 accounting); 249 with S10A Eruption (284);
    // 250 with the S10A Substitute body (164); 247 - Crunch / Psychic / Extreme Speed reclassified to faithful timing (a13fix);
    // 245 - Pursuit / Hidden Power reclassified to faithful timing (d4w, prep41 D4 widening); 242 - Icy Wind / Blizzard / Confuse Ray
    // reclassified to faithful timing (d4tails); 241 - Faint Attack reclassified to faithful timing (fa185, per-side restore lag);
    // 240 - Light Screen reclassified to faithful timing (lsbz, the opponent's row-59 BLDALPHA write phase); 239 - Sky Attack reclassified to
    // faithful timing (d4later, the strike's optional lag at 161); 238 - Focus Punch reclassified to faithful timing (fp100, the age-131
    // restore lag); 237 - Shadow Punch reclassified to faithful timing (shp116 / sp103, the age-90 restore lag); 236 - Smokescreen
    // reclassified to faithful timing (tmr136, the use-keyed optional lag before row 49).
    expect(status.implementedCount - Object.keys(status.additionalRequiredBodies).length - Object.keys(status.outsideCatalogueLiveBodies).length).toBe(236); // + Struggle 165 (stl109) + Clamp 128 (clp1) + Egg Bomb 121 (egb1) + Bone Rush 198 (bnr1) + Bubble 145 (mtr2) + Mud Sport 300 (mtr2) = 242
    expect(status.playableExactCount).toBe(0);
    const faithful = status.faithfulRandomAdapters as { id: number; move: string; policy: string; provenance: string }[];
    expect(status.faithfulRandomCount).toBe(faithful.length);
    expect(faithful.map(entry => entry.id).sort((a, b) => a - b))
      .toEqual([...LIVE_FAITHFUL_RANDOM_MOVE_ANIMATION_IDS].sort((a, b) => a - b));
    const implemented = new Set((status.implementedAdapters as { id: number }[]).map(entry => entry.id));
    for (const entry of faithful) {
      expect(implemented.has(entry.id)).toBe(false);
      expect((LIVE_MOVE_ANIMATION_IDS as readonly number[]).includes(entry.id)).toBe(false);
      expect(PRESENTATION_RNG_POLICIES).toContain(entry.policy);
      expect(["surrogate", "pinned"]).toContain(entry.provenance);
    }
    expect(status.faithfulRandomClaim.policy).toBe(PRESENTATION_RNG_POLICIES[0]);
    expect(status.faithfulRandomClaim.claimBoundary).toContain("Surrogate frames are \"faithful random\", never oracle-exact");
    expect(status.faithfulRandomClaim.claimBoundary).toContain("pinned-word proofs establish controlled bodies only");
    expect(Object.keys(status.faithfulRandomClaim.entryFields)).toEqual(["id", "move", "policy", "provenance", "pinnedProofs", "surrogateRoutes"]);
  });

  it("keeps the faithful-timing bucket disjoint; exact + faithful random + faithful timing + remaining = 276, each accepted move once (D4, docs/faithful-timing.md)", () => {
    const read = (path: string) => JSON.parse(readFileSync(join(import.meta.dirname, "..", path), "utf8"));
    const status = read("docs/animation-integration-live-status.json");
    const accepted = new Set([...read("docs/animation-integration-readiness.json").acceptedMoves, ...read("docs/animation-integration-merged-readiness.json").acceptedMoves]
      .map((entry: { move: string }) => entry.move));
    expect(accepted.size).toBe(276);
    expect(status.currentAcceptedFactoryMoves).toBe(276);
    const timing = status.faithfulTimingAdapters as { id: number; move: string; policyVersion: string; d3: boolean; timingParameters: unknown[] }[];
    expect(status.faithfulTimingCount).toBe(timing.length);
    expect(timing.map((entry) => entry.id).sort((a, b) => a - b)).toEqual([...LIVE_FAITHFUL_TIMING_MOVE_ANIMATION_IDS].sort((a, b) => a - b));
    const outsideRandom = Object.keys(status.outsideCatalogueFaithfulRandomBodies); // mtr3: Morning Sun 234, a Random2 body outside the 276: faithful random, not implementedCount
    expect(outsideRandom).toEqual(["MOVE_MORNING_SUN", "MOVE_BULLET_SEED", "MOVE_WATER_SPORT", "MOVE_WATERFALL", "MOVE_TWISTER"]);
    const additional = new Set([...Object.keys(status.additionalRequiredBodies), ...Object.keys(status.outsideCatalogueLiveBodies), ...outsideRandom]);
    expect(additional.size).toBe(59);
    expect(accepted.has("MOVE_STRUGGLE")).toBe(false); // outside the catalogue: never one of the 276
    const buckets = {
      exact: (status.implementedAdapters as { move: string }[]).map((entry) => entry.move).filter((move) => !additional.has(move)),
      faithfulRandom: (status.faithfulRandomAdapters as { move: string }[]).map((entry) => entry.move).filter((move) => !outsideRandom.includes(move)),
      faithfulTiming: timing.map((entry) => entry.move),
    };
    const counted = Object.values(buckets).flat();
    expect(new Set(counted).size).toBe(counted.length); // no move in two buckets
    for (const move of counted) expect(accepted.has(move)).toBe(true);
    const remaining = [...accepted].filter((move) => !counted.includes(move));
    expect(buckets.exact.length + buckets.faithfulRandom.length + buckets.faithfulTiming.length + remaining.length).toBe(276);
    const census = read("tools/integration/fixtures/remaining-adapters-census.json").summary;
    expect(census).toMatchObject({ live: buckets.exact.length, faithfulRandom: buckets.faithfulRandom.length, faithfulTiming: buckets.faithfulTiming.length, inFlight: 0, remaining: remaining.length });
    expect(census.sumsTo).toBe(`${buckets.exact.length}+${buckets.faithfulRandom.length}+${buckets.faithfulTiming.length}+0+${remaining.length}=276`);
    const random = new Set(LIVE_FAITHFUL_RANDOM_MOVE_ANIMATION_IDS as readonly number[]);
    for (const entry of timing) {
      // A D3+D4 adapter appears once, here, with d3: true; never in faithfulRandomAdapters / the faithful-random production list.
      expect(typeof entry.d3).toBe("boolean");
      expect(random.has(entry.id)).toBe(false);
      expect((LIVE_MOVE_ANIMATION_IDS as readonly number[]).includes(entry.id)).toBe(false);
      expect(entry.policyVersion).toBe(LIVE_MOVE_TIMING_POLICY_VERSION);
      expect(LIVE_MOVE_TIMING_POLICY[entry.id]?.move).toBe(entry.move);
      expect(Object.keys(entry).sort()).toEqual(Object.keys(status.faithfulTimingClaim.entryFields).sort());
    }
    expect(status.faithfulTimingClaim.policyVersion).toBe(LIVE_MOVE_TIMING_POLICY_VERSION);
    expect(status.faithfulTimingClaim.claimBoundary).toContain("add no exact coverage, implementedCount or Factory acceptance");
  });
});
