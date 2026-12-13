/**
 * mtr16: Move_SACRED_FIRE (data/battle_anim_scripts.s): eight gFirePlumeSpriteTemplate plumes on the attacker (a `delay 1` is a 3-row pitch here), the first and last of
 * three invert_screen_color toggles around them, three affine gLargeFlameSpriteTemplate flames on the target (`delay 10`: 12-row pitch), a toggle, a toggle at the last flame's
 * death, then eight gLargeFlameScatterSpriteTemplate flames (3-row pitch) that fly out. A sprite created on row c is first visible on row c + 1 (its first callback has run).
 * `age` is the dense window row (age 0 = the first row of the window).
 */
const PLUME_COUNT = 8;
const PITCH = 3;
const FLAME_FIRST_CREATE = 74;
const FLAME_PITCH = 12;
const SCATTER_FIRST_CREATE = 181;
const INVERT_ON_FIRST = 19;
const INVERT_OFF_FIRST = 25;
const INVERT_ON_SECOND = 102;
const INVERT_OFF_SECOND = 179;
export const SACRED_FIRE_LAST_AGE = 232;

/** [x, y, dx, dy] of each plume (gBattleAnimArgs 0, 1, 4, 5) and its subpriority argument (2 = in front of the attacker, 66 = behind). */
const PLUMES = [
  [-32, 0, -2, 0, 2], [-20, -10, -1, -1, 66], [0, -16, 0, -1, 66], [20, -10, 1, -1, 66],
  [32, 0, 2, 0, 2], [20, 10, 1, 1, 2], [0, 16, 0, 1, 2], [-20, 10, -1, 1, 2],
] as const;
const PLUME_CREATE = [0, 3, 6, 9, 12, 15, 21, 24] as const;
const FLAMES = [[-16, 70], [0, 70], [16, 80]] as const;
/** [dx arg, dy arg] of the scatter flames (gBattleAnimArgs 4, 5). */
const SCATTER = [[-1, 0], [0, 1], [-1, -1], [2, 1], [1, -1], [-1, 1], [1, -2], [3, 1]] as const;
/** The first affine frame is applied at creation, then +0x20 per row for 7 rows. */
const FLAME_SCALE_LEAD = 0;

export interface SacredFireSprite {
  readonly kind: "plume" | "flame" | "scatter";
  /** Sprite centre. */
  readonly x: number;
  readonly y: number;
  readonly frame: number;
  readonly subpriority: number;
  /** Creation order (earlier = lower). */
  readonly order: number;
  /** AFFINEANIMCMD xScale of a large flame, else 0x100. */
  readonly xScale: number;
}

export interface SacredFireState {
  readonly inverted: boolean;
  readonly sprites: readonly SacredFireSprite[];
}

export interface SacredFireGeometry {
  readonly attackerSide: "player" | "opponent";
  readonly attackerPoint: Readonly<{ x: number; y: number }>;
  readonly targetPoint: Readonly<{ x: number; y: number }>;
  readonly attackerSubpriority: number;
  readonly targetSubpriority: number;
}

function stepped(start: number, delta: number, local: number, moveTicks: number): number {
  return start + delta * Math.min(local, moveTicks - 1);
}

function flameScale(local: number): number {
  return 0x32 + 0x20 * Math.min(7, Math.max(0, local - FLAME_SCALE_LEAD));
}

export function sacredFireInvertedAtAge(age: number): boolean {
  return (age >= INVERT_ON_FIRST && age < INVERT_OFF_FIRST) || (age >= INVERT_ON_SECOND && age < INVERT_OFF_SECOND);
}

/** The ROM's insertion sort keeps the previous row's order at an equal subpriority and y, so ties resolve through the history of the sort. */
export function sacredFireAtAge(age: number, geometry: SacredFireGeometry): SacredFireState {
  let previous = new Map<number, number>();
  for (let step = 0; step < age; step += 1) previous = rankSprites(sacredFireSpritesAtAge(step, geometry), previous);
  const sprites = sacredFireSpritesAtAge(age, geometry);
  const ranks = rankSprites(sprites, previous);
  return {
    inverted: sacredFireInvertedAtAge(age),
    sprites: sprites.map((sprite) => ({ ...sprite, order: ranks.size - ranks.get(sprite.order)! })),
  };
}

/** Back-to-front position of each sprite (keyed by creation order). */
export function rankSprites<T extends { readonly subpriority: number; readonly y: number; readonly order: number }>(sprites: readonly T[], previous: ReadonlyMap<number, number>): Map<number, number> {
  const sorted = sprites.slice().sort((left, right) => right.subpriority - left.subpriority || left.y - right.y
    || (previous.get(left.order) ?? -1 - left.order) - (previous.get(right.order) ?? -1 - right.order));
  return new Map(sorted.map((sprite, position) => [sprite.order, position] as const));
}

function sacredFireSpritesAtAge(age: number, geometry: SacredFireGeometry): SacredFireSprite[] {
  const sprites: SacredFireSprite[] = [];
  const opponentAttacker = geometry.attackerSide === "opponent";
  const attackerSign = opponentAttacker ? -1 : 1;
  for (let index = 0; index < PLUME_COUNT; index += 1) {
    const created = PLUME_CREATE[index]!;
    const local = age - created;
    if (local < 1 || local >= 50) continue;
    const [ox, oy, dx, dy, sub] = PLUMES[index]!;
    sprites.push({
      kind: "plume",
      x: stepped(geometry.attackerPoint.x + attackerSign * ox, attackerSign * dx, local, 5),
      y: stepped(geometry.attackerPoint.y + oy, dy, local, 5),
      frame: Math.floor(local / 5) % 5,
      subpriority: Math.max(3, geometry.attackerSubpriority + (sub >= 64 ? sub - 64 : -sub)),
      order: index,
      xScale: 0x100,
    });
  }
  const targetSign = opponentAttacker ? -1 : 1;
  const targetSub = Math.max(3, geometry.targetSubpriority - 2);
  for (let index = 0; index < FLAMES.length; index += 1) {
    const created = FLAME_FIRST_CREATE + FLAME_PITCH * index;
    const local = age - created;
    const [ox, life] = FLAMES[index]!;
    if (local < 1 || local >= life) continue;
    sprites.push({
      kind: "flame",
      x: geometry.targetPoint.x + targetSign * ox,
      y: stepped(geometry.targetPoint.y, 1, local, 16),
      frame: Math.floor(local / 3) % 8,
      subpriority: targetSub,
      order: 10 + index,
      xScale: flameScale(local),
    });
  }
  for (let index = 0; index < SCATTER.length; index += 1) {
    const created = SCATTER_FIRST_CREATE + PITCH * index;
    const local = age - created;
    if (local < 1 || local >= 30) continue;
    const [dx, dy] = SCATTER[index]!;
    sprites.push({
      kind: "scatter",
      x: stepped(geometry.targetPoint.x, -targetSign * dx, local, 30),
      y: stepped(geometry.targetPoint.y, dy, local, 30),
      frame: Math.floor(local / 3) % 8,
      subpriority: targetSub,
      order: 20 + index,
      xScale: 0x100,
    });
  }
  return sprites;
}
