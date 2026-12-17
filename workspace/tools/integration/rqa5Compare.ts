// rqa5: per-age compare of renderBattleResolutionLiveView against a probe's RGB frames, trying every window alignment 0..16
// (the dense window starts a few frames before live age 0). usage: rqa5Compare.ts <receipt.json> <rgb-dir> [OFFSET]  (OFFSET fixes one alignment)
import "../../src/engine/monPicPixelsInstall.ts";
import { readFileSync } from "node:fs";
import { renderBattleResolutionLiveView } from "../../src/engine/battleScene.ts";
import { liveView, type Fixture } from "./liveAdapterFramebuffer.ts";

const [receiptPath, dir, fixed] = process.argv.slice(2);
const receipt = JSON.parse(readFileSync(receiptPath!, "utf8")) as Fixture & { denseWindow: { startFrame: number; frameCount: number } };
const { startFrame, frameCount } = receipt.denseWindow;
const offsets = fixed === undefined ? Array.from({ length: 17 }, (_, i) => i) : [Number(fixed)];
const rom = (frame: number) => readFileSync(`${dir}/${String(frame).padStart(5, "0")}.rgb`);
const rendered: Uint8Array[] = [];
for (let age = 0; age < frameCount; age++) { const rgba = new Uint8Array(240 * 160 * 4); renderBattleResolutionLiveView(rgba, liveView(receipt, age)); rendered.push(rgba); }
let best: { off: number; bad: number; px: number; ages: string } | null = null;
for (const off of offsets) {
  let bad = 0, total = 0; const ages: string[] = [];
  for (let age = 0; age + off < frameCount; age++) {
    const rgba = rendered[age]!, r = rom(startFrame + off + age);
    let px = 0;
    for (let p = 0; p < 240 * 160; p++) if (rgba[p * 4] !== r[p * 3] || rgba[p * 4 + 1] !== r[p * 3 + 1] || rgba[p * 4 + 2] !== r[p * 3 + 2]) px++;
    if (px) { bad++; total += px; if (ages.length < 40) ages.push(`${age}:${px}`); }
  }
  if (best === null || total < best.px) best = { off, bad, px: total, ages: ages.join(" ") };
}
console.log(`${receiptPath}: best offset ${best!.off}: ${frameCount - best!.off} frames, ${best!.bad} bad, ${best!.px} px${best!.bad ? `; ages ${best!.ages}` : ""}`);
