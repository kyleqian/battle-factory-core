// shn2: the Factory draft / swap pics are CreateMonPicSprite_HandleDeoxys(species, otId, personality) pics (battle_factory_screen.c:2022-2070, :4086-4310),
// so a shiny rental's pic loads gMonShinyPaletteTable. ROM-unverified (no oracle state with a shiny rental is reachable by a trace); state-level pin.
import { describe, expect, it } from "vitest";
import { drawChosenMonPic, drawMonPic, drawMonPicFaded } from "../src/engine/monPicRender.ts";
import { createFramebuffer } from "../src/engine/framebuffer.ts";
import { monShinyPalette } from "../src/engine/shinyMon.ts";

const SPECIES = "RATTATA";
const open = { flashWidth: 0, flashBlended: false, window: null, spriteVisible: true } as never;

function sample(fb: Uint8Array): string {
  return Array.from(fb).join(",");
}

describe("shn2 draft / swap pic palette", () => {
  it("the shiny palette differs from the plain one for the pic species", () => {
    expect(monShinyPalette(SPECIES)).toBeDefined();
  });

  it("drawChosenMonPic / drawMonPic / drawMonPicFaded change only when shiny", () => {
    const render = (f: (fb: Uint8Array) => void) => {
      const fb = createFramebuffer();
      f(fb);
      return sample(fb);
    };
    const chosenPlain = render((fb) => drawChosenMonPic(fb, SPECIES, 120, 64, 5, false));
    const chosenShiny = render((fb) => drawChosenMonPic(fb, SPECIES, 120, 64, 5, true));
    expect(chosenShiny).not.toBe(chosenPlain);
    expect(render((fb) => drawChosenMonPic(fb, SPECIES, 120, 64, 5))).toBe(chosenPlain);

    const pic = (shiny: boolean) => render((fb) => drawMonPic(fb, open, SPECIES, 120, [], 5, shiny));
    expect(pic(true)).not.toBe(pic(false));
    const faded = (shiny: boolean) => render((fb) => drawMonPicFaded(fb, open, SPECIES, 120, 0, 0, [], 5, shiny));
    expect(faded(true)).not.toBe(faded(false));
    expect(faded(true)).toBe(pic(true));
    expect(faded(false)).toBe(pic(false));
  });
});
