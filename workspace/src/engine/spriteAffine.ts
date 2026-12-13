// esp1: the two pixel helpers the draft's summary screen needs from the battle scene's drawing code (`drawSpriteSheetAffineRotate` and what it writes with),
// kept in their own small module so a library build can move battleScene.ts behind the deferred hold (tools/build/battleCode.ts). battleScene.ts re-exports them.
import type { RgbColor } from "./bg.ts";

interface Tileset {
  columns: number;
  rows: number;
  tiles: number[][];
}

export function setPixel(fb: Uint8Array, x: number, y: number, c: RgbColor): void {
  if (x < 0 || x >= 240 || y < 0 || y >= 160) return;
  const o = (y * 240 + x) * 4;
  fb[o] = c.r;
  fb[o + 1] = c.g;
  fb[o + 2] = c.b;
  fb[o + 3] = 255;
}

export function blendComponentToward(component8: number, target8: number, coeff: number): number {
  const c5 = component8 >> 3;
  const t5 = target8 >> 3;
  const b5 = c5 + (((t5 - c5) * coeff) >> 4);
  return (b5 << 3) | (b5 >> 2);
}

/**
 * `docs/battle-menu-notes.md` §3 item 4 / `battleMenu.ts`'s `playerThrowBallSpin`:
 * this engine's first TRUE-rotation affine OAM sampler - mechanism 4/5 above
 * both special-case `rotation=0` (`pb=pc=0`, a pure diagonal scale matrix), so
 * neither generalizes to the thrown ball's actual GBA "spin" affine anim.
 * Real GBA affine OBJ sampling (`sprite.c:1302-1313`'s `ObjAffineSet`, the
 * same BIOS SWI 0x0E mechanism `docs/battle-scene-notes.md` §7.17 already
 * named): for a destination pixel offset `(rx,ry)` from the sprite's OWN
 * center, the sampled source texel is `((rx*pa+ry*pb)>>8+halfW,
 * (rx*pc+ry*pd)>>8+halfH)` - the direct 2x2-matrix generalization of
 * mechanism 4/5's own `(rx*matrixParam)>>8` (which is this formula
 * specialized to `pb=pc=0`, `pa=pd=matrixParam`). `ST_OAM_AFFINE_DOUBLE`
 * (`sBallOamData.affineMode`, `pokeball.c:95`) doubles the destination scan
 * window to 32x32 (still centered on the sprite's real x/y) so a rotated
 * 16x16 source isn't corner-clipped - mechanism 4/5 never needed this since
 * neither ever rotates away from its axis-aligned bounding box.
 *
 * `doubleSizeBox` (ISSUES #30 class (b) forensics, docs/feather-order-notes.md's
 * 2026-07-21 "normal-box clipping" session): defaults to `true`, preserving
 * every existing caller's behavior unchanged (this primitive's original
 * design target, the thrown ball, genuinely IS `ST_OAM_AFFINE_DOUBLE`). Pass
 * `false` for a sprite whose real OAM data is `ST_OAM_AFFINE_NORMAL` (NOT
 * double) - e.g. `gFallingFeatherSpriteTemplate`
 * (`gOamData_AffineNormal_ObjNormal_32x32`,
 * `reference/pokeemerald/src/battle_anim_flying.c:175`): real AFFINE_NORMAL
 * hardware does NOT get the doubled destination window, so rotated content
 * that would fall outside the sprite's own nominal WxH box is hard-clipped
 * (this is exactly the case AFFINE_DOUBLE exists to avoid) - verified
 * (`tools/probe/render-feather-normalbox-candidate.ts`) to cut the turn-6
 * 7421-7549 window's post-candidate-A residual from 228px to a verified-
 * lower-bound 209px by correctly clipping rotated feather corners that were
 * painting over Onix's own already-drawn sprite.
 */
export function drawSpriteSheetAffineRotate(
  fb: Uint8Array,
  tileset: Tileset,
  palette: RgbColor[],
  centerX: number,
  centerY: number,
  pa: number,
  pb: number,
  pc: number,
  pd: number,
  clipBottom?: number,
  doubleSizeBox: boolean = true,
  tintColor?: RgbColor,
  tintCoeff: number = 0,
): void {
  const w = tileset.columns * 8;
  const h = tileset.rows * 8;
  const halfW = w / 2;
  const halfH = h / 2;
  const dyStart = doubleSizeBox ? -h : -halfH;
  const dyEnd = doubleSizeBox ? h : halfH;
  const dxStart = doubleSizeBox ? -w : -halfW;
  const dxEnd = doubleSizeBox ? w : halfW;
  for (let dy = dyStart; dy < dyEnd; dy += 1) {
    if (clipBottom !== undefined && centerY + dy >= clipBottom) continue;
    for (let dx = dxStart; dx < dxEnd; dx += 1) {
      const sx = ((dx * pa + dy * pb) >> 8) + halfW;
      const sy = ((dx * pc + dy * pd) >> 8) + halfH;
      if (sx < 0 || sx >= w || sy < 0 || sy >= h) continue;
      const tile = tileset.tiles[Math.floor(sy / 8) * tileset.columns + Math.floor(sx / 8)];
      if (!tile) continue;
      const idx = tile[(sy % 8) * 8 + (sx % 8)]!;
      if (idx === 0) continue;
      const c = palette[idx];
      if (!c) continue;
      const color = tintColor && tintCoeff > 0
        ? {
            r: blendComponentToward(c.r, tintColor.r, tintCoeff),
            g: blendComponentToward(c.g, tintColor.g, tintCoeff),
            b: blendComponentToward(c.b, tintColor.b, tintCoeff),
          }
        : c;
      setPixel(fb, centerX + dx, centerY + dy, color);
    }
  }
}
