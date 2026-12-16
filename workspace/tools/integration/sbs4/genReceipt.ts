import { readFileSync, writeFileSync } from "node:fs";
import { POST_STRIKE_SPECS, RECTS, rectHash, blinkAge, type PostStrikeSpec } from "./postStrikeRows.ts";

// usage: npx tsx tools/integration/sbs4/genReceipt.ts <player-rgbdir> <opponent-rgbdir> <onixatk-rgbdir> <out.json>
// The rgb dirs are the all-frames ROM captures (tools/compare/sbs4DenseAllProbe.py with SBS4_ALL_FRAMES=1; frame NNNNN.rgb, 240x160x3).
const [playerDir, opponentDir, onixDir, out] = process.argv.slice(2);
const dirs: Record<string, string> = { "player-surskit-opponent-onix": playerDir, "opponent-surskit-player-onix": opponentDir, "opponent-onix-player-onix": onixDir };
const h = (x: string): string => x.slice(0, 16);
const specs = POST_STRIKE_SPECS.map((spec: PostStrikeSpec) => {
  const rows: unknown[] = [];
  for (let f = spec.firstFrame; f <= spec.lastFrame; f++) {
    const rom = new Uint8Array(readFileSync(`${dirs[spec.name]}/${String(f).padStart(5, "0")}.rgb`));
    rows.push([f, blinkAge(spec, f), h(rectHash(rom, 3, RECTS.opponent)), h(rectHash(rom, 3, RECTS.player)),
      f <= spec.fullFrameThrough ? h(rectHash(rom, 3, [0, 0, 240, 160])) : null]);
  }
  return { ...spec, rows };
});
writeFileSync(out, `${JSON.stringify({ schema: "sbs4-skullbash-poststrike-receipt/1", rects: RECTS, columns: ["romFrame", "blinkAge", "opponentRectSha16", "playerRectSha16", "fullFrameSha16|null"], specs })}\n`);
console.log(`wrote ${out}: ${specs.map((s) => `${s.name} ${s.rows.length} rows`).join(", ")}`);
