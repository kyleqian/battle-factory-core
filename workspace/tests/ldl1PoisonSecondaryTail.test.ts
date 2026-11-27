// ldl1 (ISSUES #219): the secondary Poison / Toxic chain is the Burn / Paralysis shape. ROM windows (Scene ON, T2Z s5897 d2 / T2Y s4287 d10 / T2W s3165 d10): HitFromAtkAnimation+0xa -> MoveEffectPoison+0x0 is 5 rows on
// the seteffectwithchance chain (334 -> 339) and 10 on Poison Point (BattleScript_ApplySecondaryEffect, 162 -> 172); the first PSN SE is the +0x2 script row (age 0), the print and the next action follow.
import { describe, expect, it } from "vitest";
import {
  HELD_ITEM_EFFECT_BERRY_CURE_AFTER_POISON_PRINT_EARLY_ROWS, HP_APPLY_SECONDARY_EFFECT_POISON_TAIL_FRAMES, HP_SETEFFECTWITHCHANCE_BURN_FREEZE_TAIL_FRAMES,
} from "../src/engine/battleResolutionPresentation";
import { STATUS_ANIMATION_AUDITED_BODY_SCRIPT_AGE } from "../src/engine/moveAnimSounds";

describe("ldl1: secondary Poison / Toxic tail rows", () => {
  it("names the ROM chains", () => {
    expect(HP_SETEFFECTWITHCHANCE_BURN_FREEZE_TAIL_FRAMES).toBe(5);
    expect(HP_APPLY_SECONDARY_EFFECT_POISON_TAIL_FRAMES).toBe(10);
    expect(STATUS_ANIMATION_AUDITED_BODY_SCRIPT_AGE).toBe(0);
    expect(HELD_ITEM_EFFECT_BERRY_CURE_AFTER_POISON_PRINT_EARLY_ROWS).toBe(4);
  });
});
