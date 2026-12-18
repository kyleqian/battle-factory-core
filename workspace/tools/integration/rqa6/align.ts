// rqa6: for every ROM frame in the probe window, which render ages match it exactly (age-ROM frame mapping). usage: align.ts receipt.json rgb-dir [maxAge]
import "../../../src/engine/monPicPixelsInstall.ts";
import { readFileSync } from "node:fs";
import { renderBattleResolutionLiveView } from "../../../src/engine/battleScene.ts";
import { liveView, type Fixture } from "../liveAdapterFramebuffer.ts";
const [fx, dir, maxAgeS] = process.argv.slice(2);
const f = JSON.parse(readFileSync(fx!, "utf8")) as Fixture & { denseWindow: { startFrame: number; frameCount: number } };
const n = f.denseWindow.frameCount, max = Number(maxAgeS ?? n + 8);
const r: Buffer[] = []; for (let i = 0; i < n; i++) r.push(readFileSync(`${dir}/${String(f.denseWindow.startFrame + i).padStart(5, "0")}.rgb`));
const diff = (rgba: Uint8Array, rom: Buffer) => { let px = 0; for (let p = 0; p < 240 * 160; p++) if (rgba[p*4] !== rom[p*3] || rgba[p*4+1] !== rom[p*3+1] || rgba[p*4+2] !== rom[p*3+2]) px++; return px; };
const ours: Uint8Array[] = [];
for (let a = 0; a < max; a++) { const rgba = new Uint8Array(240 * 160 * 4); try { renderBattleResolutionLiveView(rgba, liveView(f, a)); } catch { break; } ours.push(rgba); }
const out: string[] = [];
for (let i = 0; i < n; i++) { const m: string[] = []; let best = [1e9, -1]; for (let a = Math.max(0, i - 14); a < Math.min(ours.length, i + 6); a++) { const d = diff(ours[a]!, r[i]!); if (d === 0) m.push(String(a)); if (d < best[0]!) best = [d, a]; } out.push(`rom${i}->${m.length ? m.join("/") : `~${best[1]}(${best[0]}px)`}`); }
console.log(out.join(" "));
