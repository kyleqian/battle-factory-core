// Reproducible source extraction for MOVE_MORNING_SUN (234): ANIM_TAG_GREEN_STAR and the BG1 light-beam mask.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { decodeIndexedPng } from "../extract/indexedPng.ts";
import { sliceTiles } from "../extract/tiles.ts";
import { parseTilemap } from "../extract/tilemap.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const ref = join(root, "reference/pokeemerald");
const outFlag = process.argv.indexOf("--out");
const out = outFlag >= 0 && process.argv[outFlag + 1]
  ? resolve(process.argv[outFlag + 1]!)
  : join(root, "src/animation/assets/morning-sun.json");

function sprite(path: string) {
  const image = decodeIndexedPng(join(ref, path));
  const sliced = sliceTiles(image);
  return {
    tileset: {
      columns: sliced.columns,
      rows: sliced.rows,
      tiles: sliced.tiles.map((tile) => [...tile.pixels]),
    },
    palette: image.palette,
  };
}

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${JSON.stringify({
  source: {
    greenStar: "graphics/battle_anims/sprites/green_star.png; ANIM_TAG_GREEN_STAR; gGreenStarSpriteTemplate",
    lightBeam: "graphics/battle_anims/masks/light_beam.png + light_beam.bin; AnimTask_MorningSunLightBeam BG1",
  },
  greenStar: sprite("graphics/battle_anims/sprites/green_star.png"),
  lightBeam: {
    ...sprite("graphics/battle_anims/masks/light_beam.png"),
    tilemap: parseTilemap(readFileSync(join(ref, "graphics/battle_anims/masks/light_beam.bin")), 32, 32),
  },
})}\n`);
console.log(`wrote ${out}`);
