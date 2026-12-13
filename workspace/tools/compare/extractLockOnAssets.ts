// Reproducible dev-time extraction for MOVE_LOCK_ON's reticle and corner (ANIM_TAG_LOCK_ON) sheet.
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
  : join(root, "src/animation/assets/lockOn.json");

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
  source: { lockOn: "graphics/battle_anims/sprites/lock_on.png; gLockOnTargetSpriteTemplate (32x32, tiles 0-15) / gLockOnMoveTargetSpriteTemplate (16x16, tiles 16-19); ANIM_TAG_LOCK_ON" },
  lockOn: sheet("lock_on"),
})}\n`);
console.log(`wrote ${out}`);
