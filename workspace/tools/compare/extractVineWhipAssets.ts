import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { decodeIndexedPng } from "../extract/indexedPng.ts";
import { loadJascPal } from "../extract/jascPal.ts";
import { sliceTiles } from "../extract/tiles.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const ref = join(root, "reference/pokeemerald");
const outFlag = process.argv.indexOf("--out");
const out = outFlag >= 0 && process.argv[outFlag + 1]
  ? resolve(process.argv[outFlag + 1]!)
  : join(root, "src/animation/assets/vine-whip.json");
const sprites = join(ref, "graphics/battle_anims/sprites");
const sliced = sliceTiles(decodeIndexedPng(join(sprites, "slam_hit.png")));
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${JSON.stringify({
  source: {
    whip:
      "graphics/battle_anims/sprites/slam_hit.png tiles (gBattleAnimSpriteGfx_SlamHit under ANIM_TAG_WHIP_HIT), whip_hit.pal palette; gVineWhipSpriteTemplate; frames 64/80/96/112",
  },
  whip: {
    tileset: {
      columns: sliced.columns,
      rows: sliced.rows,
      tiles: sliced.tiles.map((tile) => [...tile.pixels]),
    },
    palette: loadJascPal(join(sprites, "whip_hit.pal")),
  },
})}\n`);
console.log(`wrote ${out}`);
