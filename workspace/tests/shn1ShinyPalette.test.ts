// shn1: a shiny mon's battle pic draws gMonShinyPaletteTable[species] (GetMonSpritePalFromSpeciesAndPersonality, pokemon.c:6541) for both the
// front and back pic; shininess is GET_SHINY_VALUE(otId, personality) < 8 against the Factory anchor trainer id.
import { describe, expect, it } from "vitest";
import speciesAsset from "../src/data/gen/species-stats.json" with { type: "json" };
import { createBattleCommandFieldArtView } from "../src/engine/battleCommandFieldArt.ts";
import { monShinyPalette, SEND_IN_OT_ID, sendInShiny } from "../src/engine/shinyMon.ts";

const id = (symbol: string) => (speciesAsset as { species: { id: number; name: string }[] }).species.find((s) => s.name === `SPECIES_${symbol}`)!.id;
// otId halves xor to X; a personality whose halves xor to X is shiny value 0, X^7 is value 7, X^8 is value 8.
const X = (SEND_IN_OT_ID >>> 16) ^ (SEND_IN_OT_ID & 0xffff);
const personality = (value: number) => (((X ^ value) << 16) | 0) >>> 0;

describe("shn1 shiny palette selection", () => {
  it("sendInShiny is GET_SHINY_VALUE < 8 against the anchor trainer id", () => {
    expect([0, 7, 8, 9].map((v) => sendInShiny(personality(v)))).toEqual([true, true, false, false]);
    expect(sendInShiny(0x12345678)).toBe(false);
  });

  it("the field art view picks gMonShinyPaletteTable for a shiny personality on both sides, the normal palette otherwise", () => {
    const view = (p: number) => createBattleCommandFieldArtView({
      player: { species: id("PIKACHU"), personality: p }, opponent: { species: id("RATTATA"), personality: p },
    } as never);
    const normal = view(personality(8));
    const shiny = view(personality(0));
    expect(shiny.opponent.pic.palette).toEqual(monShinyPalette("RATTATA"));
    expect(shiny.player.pic.palette).toEqual(monShinyPalette("PIKACHU"));
    expect(shiny.opponent.pic.palette).not.toEqual(normal.opponent.pic.palette);
    expect(shiny.player.pic.palette).not.toEqual(normal.player.pic.palette);
    expect(view(personality(7)).opponent.pic.palette).toEqual(shiny.opponent.pic.palette);
    expect(createBattleCommandFieldArtView({ player: { species: 1 }, opponent: { species: id("RATTATA") } } as never).opponent.pic.palette)
      .toEqual(normal.opponent.pic.palette);
  });

  it("the shiny palette is the 16-entry mGBA-expanded gMonShinyPaletteTable row", () => {
    const palette = monShinyPalette("RATTATA")!;
    expect(palette).toHaveLength(16);
    for (const c of palette) for (const channel of [c.r, c.g, c.b]) expect(channel).toBeGreaterThanOrEqual(0), expect(channel).toBeLessThanOrEqual(255);
    expect(monShinyPalette("NOT_A_SPECIES")).toBeUndefined();
  });
});
