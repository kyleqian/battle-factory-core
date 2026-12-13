// Reproducible dev-time extraction for MOVE_CHARGE's electric puff (ANIM_TAG_ELECTRICITY) sheet.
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
  : join(root, "src/animation/assets/charge.json");

function sheet(name: string) {
  const image = decodeIndexedPng(join(ref, `graphics/battle_anims/sprites/${name}.png`));
  const sliced = sliceTiles(image);
  return {
    tileset: { columns: sliced.columns, rows: sliced.rows, tiles: sliced.tiles.map((tile) => [...tile.pixels]) },
    palette: image.palette,
  };
}

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${JSON.stringify({
  source: { electricity: "graphics/battle_anims/sprites/electricity.png; gElectricPuffSpriteTemplate (frames 0 / 16 / 32 / 48 tiles, 3 rows each); ANIM_TAG_ELECTRICITY" },
  electricity: sheet("electricity"),
})}\n`);
console.log(`wrote ${out}`);
