// rqa5: per-row best horizontal shift between the live render and a ROM frame. usage: rqa5RowShift.ts <receipt.json> <rgb-dir> <y0> <y1> <age...>
import "../../src/engine/monPicPixelsInstall.ts";
import { readFileSync } from "node:fs";
import { renderBattleResolutionLiveView } from "../../src/engine/battleScene.ts";
import { liveView, type Fixture } from "./liveAdapterFramebuffer.ts";

const [receiptPath, dir, y0s, y1s, ...ages] = process.argv.slice(2);
const receipt = JSON.parse(readFileSync(receiptPath!, "utf8")) as Fixture & { denseWindow: { startFrame: number } };
for (const a of ages) {
  const age = Number(a);
  const rgba = new Uint8Array(240 * 160 * 4);
  renderBattleResolutionLiveView(rgba, liveView(receipt, age));
  const rom = readFileSync(`${dir}/${String(receipt.denseWindow.startFrame + age).padStart(5, "0")}.rgb`);
  const out: string[] = [];
  for (let y = Number(y0s); y <= Number(y1s); y++) {
    const cost = (dx: number) => { let n = 0; for (let x = 100; x < 230; x++) { const sx = x + dx; if (sx < 0 || sx > 239) { n++; continue; } for (let c = 0; c < 3; c++) if (rgba[(y * 240 + sx) * 4 + c] !== rom[(y * 240 + x) * 3 + c]) { n++; break; } } return n; };
    const c0 = cost(0);
    if (c0 === 0) { out.push(`${y}:ok`); continue; }
    let best = 0, bc = c0; for (let dx = -4; dx <= 4; dx++) { const c = cost(dx); if (c < bc) { bc = c; best = dx; } }
    out.push(`${y}:dx${best}(${c0}->${bc})`);
  }
  console.log(`age ${age}: ${out.join(" ")}`);
}
