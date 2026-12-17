// lsc1b: per-age pixel compare of renderBattleResolutionLiveView against a probe's RGB frames (the ROM).
//   node --experimental-strip-types --no-warnings tools/integration/lsc1bCompare.ts <receipt.json> <rgb-dir> [more RGB dirs...]
import "../../src/engine/monPicPixelsInstall.ts";
import { readFileSync } from "node:fs";
import { renderBattleResolutionLiveView } from "../../src/engine/battleScene.ts";
import { liveView, type Fixture } from "./liveAdapterFramebuffer.ts";

const [receiptPath, ...dirs] = process.argv.slice(2);
const receipt = JSON.parse(readFileSync(receiptPath!, "utf8")) as Fixture & { denseWindow: { startFrame: number; frameCount: number } };
const { startFrame, frameCount } = receipt.denseWindow;
const bad: string[] = [];
let total = 0;
const only = process.env.ONLY_AGE === undefined ? null : Number(process.env.ONLY_AGE);
for (let age = 0; age < frameCount; age++) {
  if (only !== null && age !== only) continue;
  const rgba = new Uint8Array(240 * 160 * 4);
  renderBattleResolutionLiveView(rgba, liveView(receipt, age));
  for (const dir of dirs) {
    const rom = readFileSync(`${dir}/${String(startFrame + age).padStart(5, "0")}.rgb`);
    let px = 0;
    for (let p = 0; p < 240 * 160; p++) if (rgba[p * 4] !== rom[p * 3] || rgba[p * 4 + 1] !== rom[p * 3 + 1] || rgba[p * 4 + 2] !== rom[p * 3 + 2]) px++;
    if (px) { bad.push(`${age}:${px}`); total += px; }
    break;
  }
}
console.log(`${receiptPath}: ${frameCount} frames, ${bad.length} bad, ${total} px${bad.length ? `; ages ${bad.join(" ")}` : ""}`);
