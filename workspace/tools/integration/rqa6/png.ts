// rqa6: ours | ROM | diff crop as PNG (x4). usage: png.ts receipt.json rgb-dir age x0 y0 w h out.png [offset]
import "../../../src/engine/monPicPixelsInstall.ts";
import { readFileSync, writeFileSync } from "node:fs";
import { deflateSync, crc32 } from "node:zlib";
import { renderBattleResolutionLiveView } from "../../../src/engine/battleScene.ts";
import { liveView, type Fixture } from "../liveAdapterFramebuffer.ts";
const [fx, dir, age, X0, Y0, W, H, out, off] = process.argv.slice(2);
const f = JSON.parse(readFileSync(fx!, "utf8")) as Fixture & { denseWindow: { startFrame: number } };
const rom = readFileSync(`${dir}/${String(f.denseWindow.startFrame + Number(off ?? 0) + Number(age)).padStart(5, "0")}.rgb`);
const rgba = new Uint8Array(240 * 160 * 4);
renderBattleResolutionLiveView(rgba, liveView(f, Number(age)));
const x0 = +X0!, y0 = +Y0!, w = +W!, h = +H!, S = Number(process.env.S ?? 4);
const OW = (w * 3 + 2) * S, buf = Buffer.alloc(OW * h * S * 3, 128);
const put = (ox: number, x: number, y: number, r: number, g: number, b: number) => { for (let dy = 0; dy < S; dy++) for (let dx = 0; dx < S; dx++) { const i = ((y * S + dy) * OW + ox * S + x * S + dx) * 3; buf[i] = r; buf[i + 1] = g; buf[i + 2] = b; } };
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = (y0 + y) * 240 + x0 + x;
  put(0, x, y, rgba[p * 4]!, rgba[p * 4 + 1]!, rgba[p * 4 + 2]!); put(w + 1, x, y, rom[p * 3]!, rom[p * 3 + 1]!, rom[p * 3 + 2]!);
  const d = rgba[p * 4] !== rom[p * 3] || rgba[p * 4 + 1] !== rom[p * 3 + 1] || rgba[p * 4 + 2] !== rom[p * 3 + 2]; put(2 * w + 2, x, y, d ? 255 : 0, 0, 0); }
const hh = h * S, raw = Buffer.alloc((OW * 3 + 1) * hh);
for (let y = 0; y < hh; y++) { raw[y * (OW * 3 + 1)] = 0; buf.copy(raw, y * (OW * 3 + 1) + 1, y * OW * 3, (y + 1) * OW * 3); }
const chunk = (t: string, d: Buffer) => { const b = Buffer.concat([Buffer.from(t), d]); const len = Buffer.alloc(4); len.writeUInt32BE(d.length); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(b) >>> 0); return Buffer.concat([len, b, c]); };
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(OW, 0); ihdr.writeUInt32BE(hh, 4); ihdr[8] = 8; ihdr[9] = 2;
writeFileSync(out!, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
