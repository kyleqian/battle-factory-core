// Reproducible dev-time extraction for MOVE_ASSIST's paw-print sheet.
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
  : join(root, "src/animation/assets/assist.json");

function extract(relativePath: string) {
  const image = decodeIndexedPng(join(ref, relativePath));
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
    pawPrint: "graphics/battle_anims/sprites/paw_print.png; gAssistPawprintSpriteTemplate; ANIM_TAG_PAW_PRINT",
  },
  pawPrint: extract("graphics/battle_anims/sprites/paw_print.png"),
})}\n`);
console.log(`wrote ${out}`);
