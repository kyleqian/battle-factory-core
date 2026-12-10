import { GBA_SINE_TABLE_256 } from "../engine/battleMenu.ts";
import { slideMonToOffsetAtTick, slideMonToOriginalPosAtTick } from "./slideMon.ts";

/**
 * mtr8: Move_VITAL_THROW (data/battle_anim_scripts.s): monbg on the target; AnimTask_TranslateMonEllipticalRespectSide (12, 4, 1, 2) = 64 ticks of the attacker's
 * x2/y2; SlideMonToOffset (20) on the attacker; delay 2; basic hitsplat (affine anim 1); delay 1; SlideMonToOffset (-24) on the target; waitforvisualfinish; delay 3;
 * SlideMonToOriginalPos (7) on the attacker; delay 11; SlideMonToOriginalPos (10) on the target.
 * `idx` is the dense window row (row 0 = the idle lead's last row); the ellipse task displays on its own tick, the slide dummies one row after theirs.
 */
export const VITAL_THROW_FRAME_COUNT = 111;
/** Idle rows before the dense window (A -> S = 8, both orientations). */
export const VITAL_THROW_IDLE_LEAD_ROWS = 8;
const ELLIPSE_WIDTH = 12;
const ELLIPSE_HEIGHT = 4;
const ELLIPSE_STEP = 4;
const ELLIPSE_LAST = 62;
const ATTACKER_SLIDE_FIRST = 63;
const ATTACKER_SLIDE_TICKS = 4;
const ATTACKER_SLIDE_DISTANCE = 20;
const HITSPLAT_FIRST = 67;
const HITSPLAT_LAST = 76;
const TARGET_SLIDE_FIRST = 70;
const TARGET_SLIDE_TICKS = 4;
const TARGET_SLIDE_DISTANCE = -24;
const ATTACKER_BACK_FIRST = 83;
const ATTACKER_BACK_TICKS = 7;
const TARGET_BACK_FIRST = 96;
const TARGET_BACK_TICKS = 10;

/** The hitsplat's affine anim 1 (scale 0xD8) matrix. */
export const VITAL_THROW_HITSPLAT_MATRIX = 303;

export interface VitalThrowState {
  readonly attackerX2: number;
  readonly attackerY2: number;
  /** null = the species idle x2 (before the target's own slide). */
  readonly targetX2: number | null;
  readonly hitsplat: boolean;
}

function sin(index: number, amplitude: number): number {
  return Math.floor((amplitude * GBA_SINE_TABLE_256[((index % 256) + 256) % 256]!) / 256);
}

export function vitalThrowAtAge(age: number, attackerSide: "player" | "opponent"): VitalThrowState {
  const idx = age - VITAL_THROW_IDLE_LEAD_ROWS;
  const targetSide = attackerSide === "player" ? "opponent" : "player";
  let attackerX2 = 0;
  let attackerY2 = 0;
  if (idx >= 1 && idx <= ELLIPSE_LAST) {
    const phase = ELLIPSE_STEP * idx;
    attackerX2 = sin(phase, attackerSide === "player" ? ELLIPSE_WIDTH : -ELLIPSE_WIDTH);
    attackerY2 = -sin(phase + 64, ELLIPSE_HEIGHT) + ELLIPSE_HEIGHT;
  }
  const slideArgs = { battlerSide: attackerSide, targetXOffset: ATTACKER_SLIDE_DISTANCE, targetYOffset: 0, mirrorVertical: false, durationTicks: ATTACKER_SLIDE_TICKS } as const;
  const held = slideMonToOffsetAtTick(slideArgs, ATTACKER_SLIDE_TICKS).x2;
  if (idx >= ATTACKER_BACK_FIRST) {
    attackerX2 = slideMonToOriginalPosAtTick({ currentX2: held, currentY2: 0, axisSnapMode: 0, durationTicks: ATTACKER_BACK_TICKS }, idx - ATTACKER_BACK_FIRST).x2;
  } else if (idx >= ATTACKER_SLIDE_FIRST) {
    attackerX2 = slideMonToOffsetAtTick(slideArgs, Math.min(idx - ATTACKER_SLIDE_FIRST, ATTACKER_SLIDE_TICKS)).x2;
  }
  const targetSlide = { battlerSide: targetSide, targetXOffset: TARGET_SLIDE_DISTANCE, targetYOffset: 0, mirrorVertical: false, durationTicks: TARGET_SLIDE_TICKS } as const;
  let targetX2: number | null = null;
  if (idx >= TARGET_BACK_FIRST) {
    targetX2 = slideMonToOriginalPosAtTick(
      { currentX2: slideMonToOffsetAtTick(targetSlide, TARGET_SLIDE_TICKS).x2, currentY2: 0, axisSnapMode: 0, durationTicks: TARGET_BACK_TICKS },
      idx - TARGET_BACK_FIRST,
    ).x2;
  } else if (idx >= TARGET_SLIDE_FIRST) {
    targetX2 = slideMonToOffsetAtTick(targetSlide, Math.min(idx - TARGET_SLIDE_FIRST, TARGET_SLIDE_TICKS)).x2;
  }
  return { attackerX2, attackerY2, targetX2, hitsplat: idx >= HITSPLAT_FIRST && idx <= HITSPLAT_LAST };
}
