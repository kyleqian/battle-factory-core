import shinyPalettesData from "../assets/gen/battle-shiny-palettes.json" with { type: "json" };
import type { RgbColor } from "./bg.ts";

/** Every Factory mon (both sides, `CreateFacilityMon`: OT_ID_PLAYER_ID) carries the player's trainer id as its OT id (ANCHOR_FACTORY_METADATA.playerTrainerId). */
export const SEND_IN_OT_ID = 416_049_562;
const SHINY_ODDS = 8;

/** GET_SHINY_VALUE(otId, personality) < SHINY_ODDS (include/pokemon.h:371, constants/pokemon.h:94): `TryShinyAnimation`'s and `GetMonSpritePalFromSpeciesAndPersonality`'s test. */
export function sendInShiny(personality: number, otId: number = SEND_IN_OT_ID): boolean {
  return ((otId >>> 16) ^ (otId & 0xffff) ^ (personality >>> 16) ^ (personality & 0xffff)) < SHINY_ODDS;
}

const shinyPalettes = shinyPalettesData as unknown as Readonly<Record<string, readonly number[]>>;
const expanded = new Map<string, readonly RgbColor[]>();

/** gMonShinyPaletteTable[species] (battle-shiny-palettes.json, BGR555) as the mGBA-expanded 8-bit palette every other battle pic palette uses; undefined for a species outside the catalog. */
export function monShinyPalette(speciesSymbol: string): readonly RgbColor[] | undefined {
  let palette = expanded.get(speciesSymbol);
  if (palette === undefined) {
    const raw = shinyPalettes[speciesSymbol];
    if (raw === undefined) return undefined;
    const expand = (c5: number) => (c5 << 3) | (c5 >> 2);
    palette = Object.freeze(raw.map((c) => Object.freeze({ r: expand(c & 31), g: expand((c >> 5) & 31), b: expand((c >> 10) & 31) })));
    expanded.set(speciesSymbol, palette);
  }
  return palette;
}
