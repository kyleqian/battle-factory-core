// Derives src/assets/gen/shiny-stars.json: the ANIM_TAG_GOLD_STARS sheet (graphics/battle_anims/sprites/gold_stars.png, 2x3 tiles) that
// Task_ShinyStars' stars draw (gWishStarSpriteTemplate: tiles 0-3 as 16x16; gMiniTwinklingStarSpriteTemplate: tile 4 medium, tile 5 small, 8x8).
//
//   npm run extract:shiny-stars
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { decodeIndexedPng } from "./indexedPng.ts";
import { sliceTiles } from "./tiles.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const image = decodeIndexedPng(join(root, "reference", "pokeemerald", "graphics/battle_anims/sprites/gold_stars.png"));
const sliced = sliceTiles(image);
if (sliced.columns !== 2 || sliced.rows !== 3) throw new Error(`gold_stars.png: ${sliced.columns}x${sliced.rows} tiles`);
const target = join(root, "src", "assets", "gen", "shiny-stars.json");
writeFileSync(target, `${JSON.stringify({ tiles: sliced.tiles.map((tile) => [...tile.pixels]), palette: image.palette })}\n`);
console.log(`wrote ${target}`);
