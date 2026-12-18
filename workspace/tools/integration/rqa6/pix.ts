import "../../../src/engine/monPicPixelsInstall.ts";
import { readFileSync } from "node:fs";
import { renderBattleResolutionLiveView } from "../../../src/engine/battleScene.ts";
import { liveView, type Fixture } from "../liveAdapterFramebuffer.ts";
const [fx, dir, a, off = "0", x0s = "0", x1s = "239", y0s = "0", y1s = "159"] = process.argv.slice(2);
const f = JSON.parse(readFileSync(fx, "utf8")) as any;
const age = Number(a);
const rgba = new Uint8Array(240 * 160 * 4);
renderBattleResolutionLiveView(rgba, liveView(f, age));
const rom = readFileSync(`${dir}/${String(f.denseWindow.startFrame + Number(off) + age).padStart(5, "0")}.rgb`);
const h = (r: number, g: number, b: number) => `${r.toString(16).padStart(2,"0")}${g.toString(16).padStart(2,"0")}${b.toString(16).padStart(2,"0")}`;
let n = 0;
for (let y = Number(y0s); y <= Number(y1s); y++) { const row: string[] = []; for (let x = Number(x0s); x <= Number(x1s); x++) { const p = y*240+x; if (rgba[p*4]!==rom[p*3]||rgba[p*4+1]!==rom[p*3+1]||rgba[p*4+2]!==rom[p*3+2]) { row.push(`${x}:ours ${h(rgba[p*4],rgba[p*4+1],rgba[p*4+2])} rom ${h(rom[p*3],rom[p*3+1],rom[p*3+2])}`); n++; } } if (row.length) console.log(`y${y} ${row.join(" | ")}`); }
console.log("total", n);
