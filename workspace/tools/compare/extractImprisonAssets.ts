// Reproducible dev-time extraction for MOVE_IMPRISON's hollow orb and red X sheets.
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
  : join(root, "src/animation/assets/imprison.json");

const orbImage = decodeIndexedPng(join(ref, "graphics/battle_anims/sprites/hollow_orb.png"));
const xImage = decodeIndexedPng(join(ref, "graphics/battle_anims/sprites/x_sign.png"));

function sheet(image: ReturnType<typeof decodeIndexedPng>, palette: typeof orbImage.palette) {
  const sliced = sliceTiles(image);
  return {
    tileset: {
      columns: sliced.columns,
      rows: sliced.rows,
      tiles: sliced.tiles.map((tile) => [...tile.pixels]),
    },
    palette,
  };
}

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${JSON.stringify({
  source: {
    hollowOrb: "graphics/battle_anims/sprites/hollow_orb.png; gImprisonOrbSpriteTemplate; ANIM_TAG_HOLLOW_ORB",
    xSign: "graphics/battle_anims/sprites/x_sign.png with gBattleAnimSpritePal_HollowOrb; gRedXSpriteTemplate",
  },
  hollowOrb: sheet(orbImage, orbImage.palette),
  xSign: sheet(xImage, orbImage.palette),
})}\n`);
console.log(`wrote ${out}`);
