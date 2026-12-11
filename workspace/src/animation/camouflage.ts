/**
 * mtr11: Move_CAMOUFLAGE (data/battle_anim_scripts.s): the attacker (on the monbg layer) is palette-blended toward the environment colour
 * (AnimTask_SetCamouflageBlend: white in the Factory's BATTLE_ENVIRONMENT_BUILDING, delay 3 = one step per 4 ticks up to 14),
 * AnimTask_AttackerFadeToInvisible (step_delay 4: BLDALPHA 16/0 -> 0/16 in 5-tick steps), the blend resets to 0,
 * AnimTask_AttackerFadeFromInvisible (step_delay 1: 0/16 -> 15/1 in 2-tick steps, then blendoff).
 * `age` is the dense window row; the registers written during probe frame S + age - 1 show in row `age` (BLDALPHA / palette writes
 * land one frame before the frame they colour).
 */
export const CAMOUFLAGE_IDLE_LEAD_ROWS = 10;
export const CAMOUFLAGE_FRAME_COUNT = 139;

export interface CamouflageState {
  /** BlendPalette coefficient (0..14) toward the environment colour on the attacker's palette. */
  readonly tint: number;
  /** BLDALPHA first / second target weights of the attacker's BG layer (16 / 0 = opaque). */
  readonly eva: number;
  readonly evb: number;
}

export function camouflageAtAge(age: number): CamouflageState {
  const rel = age - 1;
  const tint = rel < 0 || rel > 101 ? 0 : Math.min(14, 1 + Math.floor(rel / 4));
  let eva = 16;
  if (rel >= 133) eva = 16;
  else if (rel >= 103) eva = 1 + Math.floor((rel - 103) / 2);
  else if (rel >= 16) eva = Math.max(0, 16 - (Math.floor((rel - 16) / 5) + 1));
  return { tint, eva, evb: 16 - eva };
}
