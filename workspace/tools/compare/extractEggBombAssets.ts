// Reproducible source extraction for MOVE_EGG_BOMB's exclusive large fresh egg tile sheet (ANIM_TAG_LARGE_FRESH_EGG, gEggThrowSpriteTemplate,
// 16x16). Its palette is the PNG's own (src/graphics.c:589 gBattleAnimSpritePal_LargeFreshEgg). The explosion cells are the selfDestruct asset's.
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
  : join(root, "src/animation/assets/egg-bomb.json");

const image = decodeIndexedPng(join(ref, "graphics/battle_anims/sprites/large_fresh_egg.png"));
const sliced = sliceTiles(image);

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${JSON.stringify({
  source: {
    script: "data/battle_anim_scripts.s:7331-7354 Move_EGG_BOMB",
    egg: "graphics/battle_anims/sprites/large_fresh_egg.png; src/graphics.c:588-589; ANIM_TAG_LARGE_FRESH_EGG; gEggThrowSpriteTemplate (AnimThrowProjectile)",
    reused: "ANIM_TAG_EXPLOSION cells from the selfDestruct asset; battlers from existing battle assets",
  },
  egg: {
    tileset: {
      columns: sliced.columns,
      rows: sliced.rows,
      tiles: sliced.tiles.map((tile) => [...tile.pixels]),
    },
    palette: image.palette,
  },
})}\n`);
console.log(`wrote ${out}`);
