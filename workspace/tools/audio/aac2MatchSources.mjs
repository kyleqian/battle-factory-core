// aac2: for every committed SE Ogg, find the WAV it was encoded from: re-encode each candidate WAV exactly like
// add-audio-recordings.ts / extract-audio.ts (Vorbis -0.1, pinned serial) and keep the one whose sha256 equals the committed file.
// node tools/audio/aac2MatchSources.mjs MANIFEST.json OUT.json DIR...
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const { createOggEncoder } = await import("wasm-media-encoders");
const [manifestPath, outPath, ...dirs] = process.argv.slice(2);
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const want = new Map(Object.entries(manifest.files).filter(([f]) => f.startsWith("se-")).map(([f, m]) => [f.replace(/\.ogg$/, ""), m.sha256]));
const found = existsSync(outPath) ? JSON.parse(readFileSync(outPath, "utf8")) : {};
const enc = await createOggEncoder();
const OGG_CRC = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let r = i << 24; for (let k = 0; k < 8; k++) r = r & 0x80000000 ? (r << 1) ^ 0x04c11db7 : r << 1; t[i] = r >>> 0; } return t; })();
function pin(b) { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); for (let p = 0; p < b.length; ) { const segs = b[p + 26]; let size = 27 + segs; for (let i = 0; i < segs; i++) size += b[p + 27 + i]; v.setUint32(p + 14, 0x61756434, true); v.setUint32(p + 22, 0, true); let crc = 0; for (let i = p; i < p + size; i++) crc = ((crc << 8) ^ OGG_CRC[((crc >>> 24) ^ b[i]) & 0xff]) >>> 0; v.setUint32(p + 22, crc, true); p += size; } return b; }
function readWav(path) { const b = readFileSync(path); if (b.toString("latin1", 0, 4) !== "RIFF" || b.toString("latin1", 36, 40) !== "data") return null; const ch = b.readUInt16LE(22), rate = b.readUInt32LE(24), n = b.readUInt32LE(40) / 2; const s = new Int16Array(n); for (let i = 0; i < n; i++) s[i] = b.readInt16LE(44 + 2 * i); return { ch, rate, s }; }
function ogg(w) { const chans = []; for (let c = 0; c < w.ch; c++) { const o = new Float32Array(w.s.length / w.ch); for (let i = 0; i < o.length; i++) o[i] = w.s[i * w.ch + c] / 32768; chans.push(o); } enc.configure({ channels: w.ch, sampleRate: w.rate, vbrQuality: -0.1 }); const h = enc.encode(chans).slice(), t = enc.finalize().slice(); const out = new Uint8Array(h.length + t.length); out.set(h); out.set(t, h.length); return pin(out); }
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith(".wav") ? [join(d, e.name)] : []);
let tried = 0;
for (const dir of dirs) {
  for (const wav of walk(dir)) {
    const base = wav.split("/").pop().replace(/\.wav$/, "");
    if (!want.has(base) || found[base]) continue;
    const w = readWav(wav); if (!w) continue; tried++;
    if (createHash("sha256").update(ogg(w)).digest("hex") === want.get(base)) found[base] = { wav, rate: w.rate, ch: w.ch, samples: w.s.length / w.ch };
  }
  writeFileSync(outPath, JSON.stringify(found, null, 1));
  console.log(`${dir}: matched ${Object.keys(found).length} / ${want.size} (tried ${tried})`);
}
