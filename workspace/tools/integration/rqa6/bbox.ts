// rqa6: diff bounding box ROM frame i vs render age a. usage: bbox.ts receipt.json rgb-dir i:a [i:a ...]
import "../../../src/engine/monPicPixelsInstall.ts";
import { readFileSync } from "node:fs";
import { renderBattleResolutionLiveView } from "../../../src/engine/battleScene.ts";
import { liveView } from "../liveAdapterFramebuffer.ts";
const [fx, dir, ...pairs] = process.argv.slice(2);
const f = JSON.parse(readFileSync(fx!, "utf8")) as any;
for (const p of pairs) {
  const [i, a] = p.split(":").map(Number) as [number, number];
  const rgba = new Uint8Array(240 * 160 * 4);
  renderBattleResolutionLiveView(rgba, liveView(f, a));
  const rom = readFileSync(`${dir}/${String(f.denseWindow.startFrame + i).padStart(5, "0")}.rgb`);
  let n = 0, x0 = 999, x1 = -1, y0 = 999, y1 = -1;
  for (let q = 0; q < 240 * 160; q++) if (rgba[q*4] !== rom[q*3] || rgba[q*4+1] !== rom[q*3+1] || rgba[q*4+2] !== rom[q*3+2]) { n++; const x = q % 240, y = (q / 240) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  console.log(`rom${i} vs age${a}: ${n}px bbox x${x0}-${x1} y${y0}-${y1}`);
}
