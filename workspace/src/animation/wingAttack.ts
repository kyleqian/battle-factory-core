import { slideMonToOffsetAtTick, slideMonToOriginalPosAtTick } from "./slideMon.ts";
import { steelWingEllipticalAtTick, steelWingGustAtTick, steelWingGustPaletteRotationAtTick, type SteelWingGust } from "./steelWing.ts";

/**
 * mtr12: Move_WING_ATTACK (data/battle_anim_scripts.s) is Steel Wing's contact body without the metallic shine:
 *   AnimTask_TranslateMonElliptical (0, 12, 4, 1, 4); AnimTask_AnimateGustTornadoPalette (1, 70); two gGustToTargetSpriteTemplate (-25 / 25);
 *   delay 24; gSlideMonToOffsetSpriteTemplate (0, 24, 9); delay 17; two basic hitsplats (+-16, animation 1); gSlideMonToOriginalPosSpriteTemplate (0, 0, 11)
 * `idx` is the dense window row (row 0 = the idle lead's last row); the reducer takes the command age (row + lead).
 */
export const WING_ATTACK_FRAME_COUNT = 87;
/** Idle rows before the dense window (A -> S = 10, both orientations). */
export const WING_ATTACK_IDLE_LEAD_ROWS = 10;
const BODY_FIRST = 0;

export interface WingAttackState {
  readonly attackerX2: number;
  readonly attackerY2: number;
  readonly gusts: readonly SteelWingGust[];
  readonly gustPaletteRotation: number;
  readonly hitsplats: readonly Readonly<{ x: number; y: number }>[];
}

type Point = Readonly<{ x: number; y: number }>;

export function wingAttackAtAge(age: number, attackerSide: "player" | "opponent", attackerCenter: Point, targetCenter: Point): WingAttackState {
  const contactAge = age - WING_ATTACK_IDLE_LEAD_ROWS - BODY_FIRST;
  const ellipse = steelWingEllipticalAtTick(contactAge);
  const slideOutArgs = { battlerSide: attackerSide, targetXOffset: 24, targetYOffset: 0, mirrorVertical: false, durationTicks: 9 } as const;
  const slideOut = slideMonToOffsetAtTick(slideOutArgs, contactAge - 26);
  const terminal = slideMonToOffsetAtTick(slideOutArgs, slideOutArgs.durationTicks - 1);
  const slideBack = slideMonToOriginalPosAtTick({ currentX2: terminal.x2, currentY2: terminal.y2, axisSnapMode: 0, durationTicks: 11 }, contactAge - 70);
  const attackerOffset = contactAge >= 70 ? slideBack : contactAge >= 26 ? slideOut : ellipse;
  const gusts = ([0, 1] as const)
    // steelWingGustAtTick adds its own Wingull-pair Y_PIC_OFFSET constants (player start +8, opponent-attacker target +8); the Surskit carrier anchors both ends on the animation centers, so they are cancelled here.
    .map((index) => steelWingGustAtTick(contactAge, index, attackerSide, { x: attackerCenter.x, y: attackerCenter.y + (attackerSide === "player" ? -8 : 0) }, { x: targetCenter.x, y: targetCenter.y + (attackerSide === "player" ? 0 : -8) }))
    .filter((gust): gust is SteelWingGust => gust !== null);
  const hitsplatAge = contactAge - 45;
  const hitsplats = hitsplatAge >= 0 && hitsplatAge <= 9
    ? ([16, -16] as const).map((x) => ({ x: targetCenter.x + x, y: targetCenter.y }))
    : [];
  return {
    attackerX2: attackerOffset.x2,
    attackerY2: attackerOffset.y2,
    gusts,
    gustPaletteRotation: steelWingGustPaletteRotationAtTick(contactAge),
    hitsplats,
  };
}
