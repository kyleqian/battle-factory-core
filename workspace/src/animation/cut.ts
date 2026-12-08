import {
  AERIAL_ACE_SHAKE_FIRST_AGE,
  AERIAL_ACE_SLICE_FIRST_AGE,
  aerialAceSliceAtAge,
  aerialAceTargetShakeY2,
  type AerialAceSlice,
} from "./aerialAce.ts";

/** mtr4: Move_CUT = Move_AERIAL_ACE's gCuttingSliceSpriteTemplate (40, -32, 0) and ShakeMon (0, 3, 10, 1), without its lunge, trace clones and palette blend. */
export const CUT_FRAME_COUNT = 43;
export const CUT_SLICE_FIRST_DISPLAY_AGE = 8;
export const CUT_SHAKE_FIRST_DISPLAY_AGE = 17;

export interface CutState {
  readonly slice: AerialAceSlice | null;
  readonly targetShakeY2: number;
}

/** `age` is the displayed row (the ROM frame's age), not the reducer's RAM age. */
export function cutAtDisplayAge(age: number): CutState {
  return {
    slice: aerialAceSliceAtAge(age - CUT_SLICE_FIRST_DISPLAY_AGE + AERIAL_ACE_SLICE_FIRST_AGE),
    targetShakeY2: aerialAceTargetShakeY2(age - CUT_SHAKE_FIRST_DISPLAY_AGE + AERIAL_ACE_SHAKE_FIRST_AGE),
  };
}
