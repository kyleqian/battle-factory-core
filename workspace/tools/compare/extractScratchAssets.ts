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
  : join(root, "src/animation/assets/scratch.json");
const sprites = join(ref, "graphics/battle_anims/sprites");
const image = decodeIndexedPng(join(sprites, "scratch.png"));
const palette = decodeIndexedPng(join(sprites, "impact.png")).palette;
const sliced = sliceTiles(image);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${JSON.stringify({
  source: {
    scratch:
      "graphics/battle_anims/sprites/scratch.png tiles, impact.png palette; gScratchSpriteTemplate; ANIM_TAG_SCRATCH; five 32x32 cells",
  },
  scratch: {
    tileset: {
      columns: sliced.columns,
      rows: sliced.rows,
      tiles: sliced.tiles.map((tile) => [...tile.pixels]),
    },
    palette,
  },
})}\n`);
console.log(`wrote ${out}`);
