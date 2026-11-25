// Reproducible source extraction for MOVE_CLAMP's exclusive CLAMP jaw tile sheet. The jaw's palette is
// gBattleAnimSpritePal_SharpTeeth (src/data/battle_anim.h:1450 maps ANIM_TAG_CLAMP to it). IMPACT and the battlers are shared assets.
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
  : join(root, "src/animation/assets/clamp.json");

const sliced = sliceTiles(decodeIndexedPng(join(ref, "graphics/battle_anims/sprites/clamp.png")));
const palette = decodeIndexedPng(join(ref, "graphics/battle_anims/sprites/sharp_teeth.png")).palette;

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${JSON.stringify({
  source: {
    script: "data/battle_anim_scripts.s:5334-5349 Move_CLAMP",
    clamp:
      "graphics/battle_anims/sprites/clamp.png; src/graphics.c:477; ANIM_TAG_CLAMP; gClampJawSpriteTemplate; palette gBattleAnimSpritePal_SharpTeeth (src/data/battle_anim.h:1450)",
    reused: "ANIM_TAG_IMPACT from src/assets/gen/battle-anim-hitsplat.json; battlers/chrome from existing battle assets",
  },
  clamp: {
    tileset: {
      columns: sliced.columns,
      rows: sliced.rows,
      tiles: sliced.tiles.map((tile) => [...tile.pixels]),
    },
    palette,
  },
  template: {
    source: "src/battle_anim_dark.c:112-121",
    oam: "gOamData_AffineNormal_ObjBlend_64x64",
    callback: "AnimBite",
    affineAnimations: {
      left: "gAffineAnims_Bite index 2 (+64)",
      right: "gAffineAnims_Bite index 6 (-64)",
    },
    tileBytes: 0x0800,
  },
})}\n`);
console.log(`wrote ${out}`);
