// tst1: drawTileBgFaded (the summary / swap fade raster) is pixel-identical to its original per-pixel loop, which is kept here as the
// reference, over random tilemaps, palettes with holes, scrolls and fade levels (the compiled-layer path and the raster path both run).
import { expect, it } from "vitest";
import type { RgbColor, TileBg } from "../src/engine/bg.ts";
import { drawTileBgFaded, fadeColor } from "../src/engine/fadeRender.ts";
import { createFramebuffer, setPixel } from "../src/engine/framebuffer.ts";

function referenceDrawTileBgFaded(fb: Uint8Array, bg: TileBg, y: number, scrollX = 0, scrollY = 0): void {
  const tilesPerRow = bg.tilemap.width;
  for (let screenY = 0; screenY < 160; screenY += 1) {
    const mapY = screenY + scrollY;
    if (mapY < 0) continue;
    const tileRow = Math.floor(mapY / 8);
    const inTileY = mapY % 8;
    for (let screenX = 0; screenX < 240; screenX += 1) {
      const mapX = screenX + scrollX;
      if (mapX < 0) continue;
      const tileCol = Math.floor(mapX / 8);
      const inTileX = mapX % 8;
      const entry = bg.tilemap.entries[tileRow * tilesPerRow + tileCol];
      if (!entry) continue;
      const tile = bg.tileset.tiles[entry.tile];
      if (!tile) continue;
      const sx = entry.hFlip ? 7 - inTileX : inTileX;
      const sy = entry.vFlip ? 7 - inTileY : inTileY;
      const colorIndex = tile[sy * 8 + sx]!;
      if (colorIndex === 0) continue;
      const subpalette = bg.subpalettes[entry.palette] ?? bg.subpalettes[0]!;
      const color = subpalette[colorIndex];
      if (!color) continue;
      const faded = fadeColor(color, y);
      setPixel(fb, screenX, screenY, faded.r, faded.g, faded.b);
    }
  }
}

function random(seed: number): () => number {
  let state = seed >>> 0;
  return () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 2 ** 32);
}

it("drawTileBgFaded matches the per-pixel reference on random inputs", () => {
  const r = random(7);
  for (let iteration = 0; iteration < 200; iteration += 1) {
    const big = r() < 0.5;
    const width = big ? 30 + Math.floor(r() * 12) : 1 + Math.floor(r() * 40);
    const height = big ? 20 + Math.floor(r() * 8) : 1 + Math.floor(r() * 25);
    const tileCount = 1 + Math.floor(r() * 12);
    const tiles = Array.from({ length: tileCount }, () => Array.from({ length: r() < 0.05 ? 20 : 64 }, () => (r() < 0.3 ? 0 : Math.floor(r() * 20))));
    const entries = Array.from({ length: Math.floor(width * height * (r() < 0.2 ? 0.7 : 1)) }, () => ({
      tile: Math.floor(r() * (tileCount + 2)), hFlip: r() < 0.5, vFlip: r() < 0.5, palette: Math.floor(r() * 5),
    }));
    const subpalettes = Array.from({ length: 1 + Math.floor(r() * 3) }, () =>
      Array.from({ length: 16 }, (_, index) => (index === 3 && r() < 0.3 ? undefined : { r: Math.floor(r() * 256), g: Math.floor(r() * 256), b: Math.floor(r() * 256) })),
    ) as unknown as RgbColor[][];
    const bg: TileBg = { tileset: { columns: 1, rows: 1, tiles }, tilemap: { width, height, entries }, subpalettes };
    const fade = Math.floor(r() * 17) - (r() < 0.2 ? 2 : 0);
    const scrolled = r() < 0.3;
    const scrollX = scrolled ? Math.floor(r() * 400) - 40 : 0;
    const scrollY = scrolled ? Math.floor(r() * 300) - 40 : 0;
    // Repeats engage the compiled layer's cached RGBA copy; the last repeat changes the fade level.
    for (let repeat = 0; repeat < 8; repeat += 1) {
      const level = repeat === 5 ? Math.max(0, fade - 3) : fade;
      const expected = createFramebuffer();
      const actual = createFramebuffer();
      for (let i = 0; i < expected.length; i += 1) expected[i] = actual[i] = (i * 31) & 255;
      referenceDrawTileBgFaded(expected, bg, level, scrollX, scrollY);
      drawTileBgFaded(actual, bg, level, scrollX, scrollY);
      expect(Buffer.compare(Buffer.from(actual), Buffer.from(expected))).toBe(0);
    }
  }
});
