// Derives src/assets/gen/battle-shiny-palettes.json (SPECIES -> 16 BGR555 colours) for the 376 catalog species: gMonShinyPaletteTable[species]
// (src/data/pokemon_graphics/shiny_palette_table.h) -> gMonShinyPalette_<X> -> graphics/pokemon/<x>/shiny.pal (src/data/graphics/pokemon.h).
// GetMonSpritePalFromSpeciesAndPersonality (pokemon.c:6541) picks it when GET_SHINY_VALUE(otId, personality) < SHINY_ODDS; front and back pics share it.
//
//   npm run extract:battle-shiny-palettes
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadJascPal } from "./jascPal.ts";
import { to5Bit } from "./gbaColor.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const REF = join(root, "reference", "pokeemerald");

export function extractBattleShinyPalettes(species: readonly string[]): Record<string, number[]> {
  const table = readFileSync(join(REF, "src", "data", "pokemon_graphics", "shiny_palette_table.h"), "utf8");
  const gfx = readFileSync(join(REF, "src", "data", "graphics", "pokemon.h"), "utf8");
  const symbolBySpecies = new Map([...table.matchAll(/SPECIES_SHINY_PAL\((\w+),\s*(\w+)\)/g)].map((m) => [m[1]!, m[2]!]));
  const fileBySymbol = new Map([...gfx.matchAll(/const u32 (gMonShinyPalette_\w+)\[\]\s*=\s*INCGFX_U32\("([^"]+)"/g)].map((m) => [m[1]!, m[2]!]));
  const out: Record<string, number[]> = {};
  for (const name of [...species].sort()) {
    const symbol = symbolBySpecies.get(name);
    const path = symbol === undefined ? undefined : fileBySymbol.get(symbol);
    if (path === undefined) throw new Error(`no gMonShinyPaletteTable entry for SPECIES_${name}`);
    // Castform's table row names castform/shiny.gbapal (a build copy of its normal form's): the source art is castform/normal/shiny.pal.
    const colors = loadJascPal(join(REF, name === "CASTFORM" ? "graphics/pokemon/castform/normal/shiny.pal" : path.replace(/\.gbapal$/, ".pal")));
    if (colors.length !== 16) throw new Error(`${path}: ${colors.length} colours`);
    out[name] = colors.map(({ r, g, b }) => to5Bit(r) | (to5Bit(g) << 5) | (to5Bit(b) << 10));
  }
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const palettes = JSON.parse(readFileSync(join(root, "src", "assets", "gen", "battle-sprite-palettes.json"), "utf8")) as { front: Record<string, unknown> };
  const out = extractBattleShinyPalettes(Object.keys(palettes.front));
  const target = join(root, "src", "assets", "gen", "battle-shiny-palettes.json");
  writeFileSync(target, `${JSON.stringify(out)}\n`);
  console.log(`wrote ${target}: ${Object.keys(out).length} shiny palettes`);
}
