// Reproducible source extraction for MOVE_ICICLE_SPEAR's ANIM_TAG_ICICLE_SPEAR sprite
// (src/battle_anim_bug.c gIcicleSpearSpriteTemplate: 32x32, AnimMissileArc).
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { decodeIndexedPng } from "../extract/indexedPng.ts";
import { sliceTiles } from "../extract/tiles.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const ref = join(root, "reference/pokeemerald");
const outFlag = process.argv.indexOf("--out");
const out = outFlag >= 0 && process.argv[outFlag + 1]
  ? resolve(process.argv[outFlag + 1]!)
  : join(root, "src/animation/assets/icicle-spear.json");

const image = decodeIndexedPng(join(ref, "graphics/battle_anims/sprites/icicle_spear.png"));
const sliced = sliceTiles(image);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${JSON.stringify({
  source: {
    script: "data/battle_anim_scripts.s:731-758 Move_ICICLE_SPEAR",
    icicle: "graphics/battle_anims/sprites/icicle_spear.png; src/graphics.c:996; ANIM_TAG_ICICLE_SPEAR; gIcicleSpearSpriteTemplate (AnimMissileArc)",
  },
  icicle: {
    tileset: { columns: sliced.columns, rows: sliced.rows, tiles: sliced.tiles.map((tile) => [...tile.pixels]) },
    palette: image.palette,
  },
})}\n`);
console.log(`wrote ${out}`);
