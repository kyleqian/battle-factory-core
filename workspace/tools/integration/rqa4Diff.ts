// rqa4: where a live render differs from a probe's ROM frame. node --experimental-strip-types --no-warnings tools/integration/rqa4Diff.ts <receipt.json> <rgb-dir> <age...>
//   prints the diff bounding box, the changed-pixel count, and the horizontal shift (-4..4) of the live render that best matches the ROM inside the box.
import "../../src/engine/monPicPixelsInstall.ts";
import { readFileSync, writeFileSync } from "node:fs";
import { renderBattleResolutionLiveView } from "../../src/engine/battleScene.ts";
import { liveView, type Fixture } from "./liveAdapterFramebuffer.ts";

const [receiptPath, dir, ...ages] = process.argv.slice(2);
const receipt = JSON.parse(readFileSync(receiptPath!, "utf8")) as Fixture & { denseWindow: { startFrame: number } };
for (const a of ages) {
  const age = Number(a);
  const rgba = new Uint8Array(240 * 160 * 4);
  renderBattleResolutionLiveView(rgba, liveView(receipt, age));
  const rom = readFileSync(`${dir}/${String(receipt.denseWindow.startFrame + age).padStart(5, "0")}.rgb`);
  const diff = (dx: number, x0 = 0, y0 = 0, x1 = 239, y1 = 159) => { let n = 0; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const sx = x + dx; if (sx < 0 || sx > 239) { n++; continue; } const p = y * 240 + x, q = y * 240 + sx; if (rgba[q * 4] !== rom[p * 3] || rgba[q * 4 + 1] !== rom[p * 3 + 1] || rgba[q * 4 + 2] !== rom[p * 3 + 2]) n++; } return n; };
  let minx = 999, miny = 999, maxx = -1, maxy = -1, n = 0;
  const rows: Record<number, number> = {};
  for (let y = 0; y < 160; y++) for (let x = 0; x < 240; x++) { const p = y * 240 + x; if (rgba[p * 4] !== rom[p * 3] || rgba[p * 4 + 1] !== rom[p * 3 + 1] || rgba[p * 4 + 2] !== rom[p * 3 + 2]) { n++; rows[y] = (rows[y] ?? 0) + 1; minx = Math.min(minx, x); maxx = Math.max(maxx, x); miny = Math.min(miny, y); maxy = Math.max(maxy, y); } }
  if (!n) { console.log(`age ${age}: 0 px`); continue; }
  const shifts = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((dx) => `${dx}:${diff(dx, minx, miny, maxx, maxy)}`).join(" ");
  console.log(`age ${age}: ${n} px bbox x${minx}-${maxx} y${miny}-${maxy}; shift (ours sampled at x+dx) in bbox: ${shifts}`);
  if (process.env.ROWS) console.log("  rows:", Object.entries(rows).map(([y, c]) => `${y}:${c}`).join(" "));
  if (process.env.PPM) { const o = Buffer.alloc(240 * 160 * 3 * 2); for (let y = 0; y < 160; y++) { /* noop */ } writeFileSync(`/tmp/rqa4-${age}.rgb`, rom); }
}
