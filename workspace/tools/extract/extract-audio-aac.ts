// Dev-time encoder (aud245): the Safari / iOS fallback set. Every committed Vorbis-in-Ogg file in src/assets/gen/audio is decoded
// and re-encoded as AAC-LC in an MP4 (.m4a) container under src/assets/gen/audio/aac/, and the manifest gets an `alt` section.
// Never imported at runtime. Needs an ffmpeg with the native `aac` encoder (any 4.x+ build):
//   FFMPEG=/path/to/ffmpeg npm run extract:audio-aac           (default: `ffmpeg` on PATH)
// No system ffmpeg on the CAX31 box: the step used the static build from `npm i @ffmpeg-installer/linux-arm64` in a scratch dir.
// On a Mac without ffmpeg either `brew install ffmpeg`, or encode each file with the system encoder (same sample rates, mono for cries):
//   afconvert -f m4af -d aac -b 32000 -r 16000 in.wav out.m4a        (afconvert reads WAV; decode the .ogg first, e.g. `oggdec`)
// aac2 (2026-12-17, the Mac): `--encoder aac_at` uses Apple's AudioToolbox AAC encoder through ffmpeg (macOS only); at the same bitrate it measured
// 1-12 dB closer to the source than ffmpeg's native `aac` (docs/aac2-apple-aac.md). `--se-source DIR` encodes each SE from its lossless recording
// DIR/<stem>.wav instead of from the Ogg (no second lossy generation); a WAV is used only if re-encoding it with the committed Vorbis settings gives
// the committed Ogg byte for byte, so it is provably the Ogg's own source. SEs without such a WAV are encoded from the Ogg.
//   FFMPEG=/opt/homebrew/bin/ffmpeg node --experimental-strip-types tools/extract/extract-audio-aac.ts --encoder aac_at --se-bitrate 96000 --se-source WAV_DIR
// Rerun order after re-recording: npm run extract:audio, then npm run extract:audio-aac (extract:audio rewrites the manifest without `alt`).
//
// AAC has a fixed sample-rate table (no 26758 / 13379 / 32768 Hz), so the fallback is resampled to 32000 Hz (SEs, songs) and 16000 Hz (cries).
// The player addresses every sound in SECONDS (`offsetSamples / sampleRate`), so the manifest offsets / loop points stay valid unchanged.
// The encoder's priming / resampler delay is NOT reliably removed by the MP4 edit list (measured with ffmpeg's decoder: cries and songs
// decode aligned, SEs come out 250-310 samples late, every file ~0.4 k samples long). So each file's lead is MEASURED here (cross-
// correlation of the decoded .m4a against the decoded .ogg, both at the AAC rate) and stored as `alt.files[f].leadSamples`; the player
// starts the AAC buffer that many samples in. The measurement is ffmpeg's decode; Chromium uses the same decoder, Safari / CoreAudio is
// unverified (docs/aud245-audio-player.md).

import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createOggEncoder } from "wasm-media-encoders";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(ROOT, "src", "assets", "gen", "audio");
const FFMPEG = process.env.FFMPEG ?? "ffmpeg";
const argv = process.argv.slice(2);
const opt = (name: string, fallback: string): string => {
  const i = argv.indexOf(name);
  return i < 0 ? fallback : (argv[i + 1] ?? fallback);
};
const SE_BITRATE = Number(opt("--se-bitrate", "56000"));
const SONG_BITRATE = Number(opt("--song-bitrate", "64000"));
const CRY_BITRATE = Number(opt("--cry-bitrate", "16000"));
const RATES = { se: 32000, cry: 16000, song: 32000 } as const;
const ENCODER = opt("--encoder", "aac");
if (ENCODER !== "aac" && ENCODER !== "aac_at") throw new Error("--encoder must be aac or aac_at");
const SE_SOURCE = opt("--se-source", "");
const ENCODER_NAME = ENCODER === "aac_at" ? "Apple AudioToolbox AAC (ffmpeg aac_at, AAC-LC), MP4 + edit list" : "ffmpeg native aac (AAC-LC), MP4 + edit list";

type FileMeta = { bytes: number; sha256: string; leadSamples: number };
type Manifest = { sounds: Record<string, { file: string; kind: string; channels: number }>; files: Record<string, FileMeta>; alt?: unknown; [key: string]: unknown };
const manifest = JSON.parse(readFileSync(join(OUT, "manifest.json"), "utf8")) as Manifest;

function decodeMono(path: string, rate: number): Int16Array {
  const raw = execFileSync(FFMPEG, ["-v", "error", "-i", path, "-ar", String(rate), "-ac", "1", "-f", "s16le", "-"], { maxBuffer: 1 << 29 });
  return new Int16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + (raw.length & ~1)));
}
/** Samples the decoded .m4a lags the decoded .ogg by (best normalised cross-correlation over the first 12000 samples, +-1200). */
function measureLead(oggPath: string, m4aPath: string, rate: number): number {
  const a = decodeMono(oggPath, rate);
  const b = decodeMono(m4aPath, rate);
  const end = Math.min(a.length, 12000);
  let energy = 0;
  for (let i = 0; i < end; i += 1) energy += a[i]! * a[i]!;
  if (energy < 1e6) return 0;
  let best = 0;
  let bestScore = -Infinity;
  for (let lag = -1200; lag <= 1200; lag += 1) {
    let xy = 0;
    let yy = 0;
    for (let i = Math.max(0, -lag); i < end; i += 1) {
      const y = b[i + lag] ?? 0;
      xy += a[i]! * y;
      yy += y * y;
    }
    const score = xy / Math.sqrt(yy + 1);
    if (score > bestScore) {
      bestScore = score;
      best = lag;
    }
  }
  return best;
}

// The committed Vorbis settings (extract-audio.ts / add-audio-recordings.ts): quality -0.1, pinned stream serial, CRC recomputed.
const vorbis = await createOggEncoder();
const OGG_CRC = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let r = i << 24;
    for (let k = 0; k < 8; k++) r = r & 0x80000000 ? (r << 1) ^ 0x04c11db7 : r << 1;
    t[i] = r >>> 0;
  }
  return t;
})();
function oggOfWav(path: string): string | null {
  const b = readFileSync(path);
  if (b.toString("latin1", 0, 4) !== "RIFF" || b.readUInt16LE(34) !== 16 || b.toString("latin1", 36, 40) !== "data") return null;
  const ch = b.readUInt16LE(22);
  const n = b.readUInt32LE(40) / 2 / ch;
  const chans = Array.from({ length: ch }, (_, c) => {
    const o = new Float32Array(n);
    for (let i = 0; i < n; i++) o[i] = b.readInt16LE(44 + 2 * (i * ch + c)) / 32768;
    return o;
  });
  vorbis.configure({ channels: ch, sampleRate: b.readUInt32LE(24), vbrQuality: -0.1 });
  const head = vorbis.encode(chans).slice();
  const tail = vorbis.finalize().slice();
  const out = new Uint8Array(head.length + tail.length);
  out.set(head, 0);
  out.set(tail, head.length);
  const v = new DataView(out.buffer);
  for (let p = 0; p < out.length; ) {
    const segs = out[p + 26]!;
    let size = 27 + segs;
    for (let i = 0; i < segs; i++) size += out[p + 27 + i]!;
    v.setUint32(p + 14, 0x61756434, true);
    v.setUint32(p + 22, 0, true);
    let crc = 0;
    for (let i = p; i < p + size; i++) crc = ((crc << 8) ^ OGG_CRC[((crc >>> 24) ^ out[i]!) & 0xff]!) >>> 0;
    v.setUint32(p + 22, crc, true);
    p += size;
  }
  return createHash("sha256").update(out).digest("hex");
}
/** The lossless recording a committed SE Ogg was encoded from, or null (none given, none present, or not byte-for-byte its source). */
function losslessSource(file: string): string | null {
  if (!SE_SOURCE) return null;
  const wav = join(SE_SOURCE, file.replace(/\.ogg$/, ".wav"));
  return existsSync(wav) && oggOfWav(wav) === manifest.files[file]!.sha256 ? wav : null;
}

const kindOfFile = (file: string): "se" | "cry" | "song" => (file.startsWith("cry-") ? "cry" : file.startsWith("se-") ? "se" : "song");
const channelsOf = new Map<string, number>();
for (const sound of Object.values(manifest.sounds)) channelsOf.set(sound.file, sound.channels);

rmSync(join(OUT, "aac"), { recursive: true, force: true });
mkdirSync(join(OUT, "aac"), { recursive: true });
const files: Record<string, FileMeta> = {};
const totals = { se: 0, cry: 0, song: 0 };
const fromLossless: string[] = [];
for (const file of Object.keys(manifest.files).sort()) {
  const kind = kindOfFile(file);
  const out = `aac/${file.replace(/\.ogg$/, ".m4a")}`;
  const bitrate = kind === "cry" ? CRY_BITRATE : kind === "se" ? SE_BITRATE : SONG_BITRATE;
  const wav = kind === "se" ? losslessSource(file) : null;
  if (wav) fromLossless.push(file);
  const codec = ENCODER === "aac_at" ? ["-c:a", "aac_at"] : ["-c:a", "aac", "-profile:a", "aac_low"];
  execFileSync(
    FFMPEG,
    ["-v", "error", "-y", "-i", wav ?? join(OUT, file), "-vn", "-ac", String(channelsOf.get(file) ?? 2), "-ar", String(RATES[kind]), ...codec, "-b:a", String(bitrate), "-movflags", "+faststart", join(OUT, out)],
    { stdio: ["ignore", "inherit", "inherit"] },
  );
  const data = readFileSync(join(OUT, out));
  const leadSamples = measureLead(join(OUT, file), join(OUT, out), RATES[kind]);
  files[out] = { bytes: data.length, sha256: createHash("sha256").update(data).digest("hex"), leadSamples };
  totals[kind] += data.length;
}
manifest.alt = {
  format: "aac-m4a",
  mime: 'audio/mp4; codecs="mp4a.40.2"',
  note: "Fallback for browsers that cannot decode Vorbis-in-Ogg (Safari / iOS before 18.4 only decode it in some builds). One .m4a per .ogg, same stem, under aac/. Offsets and loop points are in seconds of the original sampleRate and carry over unchanged; the loops are all crossfaded at the wrap (the AAC resample puts the wrap between samples). leadSamples = decoder delay to skip, in samples at alt.sampleRates[kind].",
  dir: "aac/",
  encoder: ENCODER_NAME,
  sampleRates: RATES,
  leadMeasuredWith: "ffmpeg decode, normalised cross-correlation vs the .ogg, first 12000 samples, +-1200",
  bitrates: { se: SE_BITRATE, cry: CRY_BITRATE, song: SONG_BITRATE },
  ...(fromLossless.length ? { seFromLossless: fromLossless.length, seSourceNote: "seFromLossless SEs were encoded from their lossless recording (verified: it re-encodes to the committed Ogg byte for byte); every other file from its Ogg." } : {}),
  totals: { files: Object.keys(files).length, seBytes: totals.se, cryBytes: totals.cry, songBytes: totals.song, bytes: totals.se + totals.cry + totals.song },
  files,
};
writeFileSync(join(OUT, "manifest.json"), `${JSON.stringify(manifest, null, 1)}\n`);
console.log(`aac (${ENCODER}): ${Object.keys(files).length} files, ${fromLossless.length} SEs from lossless; se ${totals.se} B, cry ${totals.cry} B, song ${totals.song} B, total ${totals.se + totals.cry + totals.song} B`);
