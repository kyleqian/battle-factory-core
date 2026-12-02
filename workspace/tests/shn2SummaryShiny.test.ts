// shn2: a shiny mon's summary screen (pokemon_summary_screen.c): the portrait loads gMonShinyPaletteTable (GetMonSpritePalStructFromOtIdPersonality,
// :3955), SetMonPicBackgroundPalette(TRUE) recolours the 8x8 BG3 frame tiles at (1,4) with palette 5 (:2627) and the dex number prints in text colour 7 (:2769).
// The ROM frame pixel (9,33) below is the par2-pv-shiny / -ctl lab's capture (Rattata, personality 1641615500; tools/integration/shn2).
import { describe, expect, it } from "vitest";
import { ANCHOR_DRAFT_SCREEN_STATE } from "../src/engine/factoryDraftScreen.ts";
import { withLiveBattleMember } from "../src/engine/factoryRentalPresentation.ts";
import { SEND_IN_OT_ID, sendInShiny } from "../src/engine/shinyMon.ts";
import { renderSummaryInfoPage } from "../src/engine/summaryInfoPage.ts";

const rentals = ANCHOR_DRAFT_SCREEN_STATE.rentals;
const SHINY_PID = 1_641_615_500;
const withPersonality = (r: (typeof rentals)[number], personality: number, otId?: number) =>
  ({ ...r, personality, source: { ...r.source, personality, ...(otId === undefined ? {} : { otId }) } }) as typeof r;

const pixel = (fb: Uint8Array, x: number, y: number) => [fb[(y * 240 + x) * 4]!, fb[(y * 240 + x) * 4 + 1]!, fb[(y * 240 + x) * 4 + 2]!];

function meanRgb(fb: Uint8Array, x0: number, y0: number, x1: number, y1: number): number[] {
  const sum = [0, 0, 0];
  let n = 0;
  for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1, n += 1) for (let c = 0; c < 3; c += 1) sum[c]! += fb[(y * 240 + x) * 4 + c]!;
  return sum.map((v) => Math.round(v / n));
}

describe("shn2 summary screen shiny presentation", () => {
  const plain = withPersonality(rentals[0]!, 0x12345678, SEND_IN_OT_ID);
  const shiny = withPersonality(rentals[0]!, SHINY_PID, SEND_IN_OT_ID);
  const a = renderSummaryInfoPage([plain], 0);
  const b = renderSummaryInfoPage([shiny], 0);

  it("only the portrait frame, the portrait and the dex number change", () => {
    expect(sendInShiny(SHINY_PID)).toBe(true);
    let outside = 0;
    let inside = 0;
    for (let y = 0; y < 160; y += 1) {
      for (let x = 0; x < 240; x += 1) {
        const o = (y * 240 + x) * 4;
        const differs = a[o] !== b[o] || a[o + 1] !== b[o + 1] || a[o + 2] !== b[o + 2];
        if (!differs) continue;
        if (x >= 8 && x < 72 && y >= 16 && y < 96) inside += 1;
        else outside += 1;
      }
    }
    expect(outside).toBe(0);
    expect(inside).toBeGreaterThan(1000);
  });

  it("the frame tiles take palette 5 (ROM pixel (9,33): 247,247,222 shiny vs 214,214,189)", () => {
    expect(pixel(a, 9, 33)).toEqual([214, 214, 189]);
    expect(pixel(b, 9, 33)).toEqual([247, 247, 222]);
  });

  it("the dex number window changes colour for a shiny mon only", () => {
    expect(meanRgb(a, 8, 18, 40, 30)).not.toEqual(meanRgb(b, 8, 18, 40, 30));
  });

  it("uses the record's own OT id: the same personality is plain against another trainer id", () => {
    const other = renderSummaryInfoPage([withPersonality(rentals[0]!, SHINY_PID, SEND_IN_OT_ID ^ 0x00ff_0000)], 0);
    expect(Buffer.from(other).equals(Buffer.from(a))).toBe(true);
    expect(pixel(other, 9, 33)).toEqual([214, 214, 189]);
  });

  it("a live party identity replaces the record's species / personality and carries the staging OT id", () => {
    const live = withLiveBattleMember(rentals[0]!, {
      hp: 10, maxHP: 10, item: 0, moves: [150, 0, 0, 0], pp: [40, 0, 0, 0], ailment: null,
      identity: { species: "SPECIES_RATTATA", personality: SHINY_PID, level: 50 },
    });
    expect(live.name).toBe("RATTATA");
    expect(live.frontPicSpecies).toBe("RATTATA");
    expect(live.personality).toBe(SHINY_PID);
    expect(live.source.otId).toBe(SEND_IN_OT_ID);
    expect(pixel(renderSummaryInfoPage([live], 0), 9, 33)).toEqual([247, 247, 222]);
  });
});
