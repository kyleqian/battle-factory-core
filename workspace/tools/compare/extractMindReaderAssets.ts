// Reproducible dev-time extraction for MOVE_MIND_READER's opening eye, round white halo and teal alert sheets.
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
  : join(root, "src/animation/assets/mindReader.json");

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
  source: {
    openingEye: "graphics/battle_anims/sprites/opening_eye.png; gOpeningEyeSpriteTemplate (frames 0 / 16 / 32 tiles, 40 / 8 / 40 rows); ANIM_TAG_OPENING_EYE",
    whiteHalo: "graphics/battle_anims/sprites/round_white_halo.png; gWhiteHaloSpriteTemplate; ANIM_TAG_ROUND_WHITE_HALO",
    tealAlert: "graphics/battle_anims/sprites/teal_alert.png; gTealAlertSpriteTemplate; ANIM_TAG_TEAL_ALERT",
  },
  openingEye: sheet("opening_eye"),
  whiteHalo: sheet("round_white_halo"),
  tealAlert: sheet("teal_alert"),
})}\n`);
console.log(`wrote ${out}`);
