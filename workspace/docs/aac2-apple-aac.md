# aac2: the AAC twins re-encoded on the Mac with Apple's encoder (2026-12-18)

Top-layer step on the Mac (Kyle: "Yes, do it here", after cfs1 / aac1 traced his "confusion sound seemed off" on the iPhone to the AAC twins).
Closes ISSUES #243. Every `.m4a` under `src/assets/gen/audio/aac/` is new; no Ogg, no sound entry and no `src/` code changed.

## What changed

| | before (aud245 / arc1) | aac2 |
|---|---|---|
| encoder | ffmpeg native `aac` | Apple AudioToolbox (`ffmpeg -c:a aac_at`, macOS only), AAC-LC, MP4 + edit list |
| SE source | the Vorbis -0.1 Ogg (a second lossy generation) | the **lossless recording** for 530 / 540 SEs; the Ogg for the other 10 |
| SE bitrate | 56 kbps stereo 32 kHz | **96 kbps** stereo 32 kHz |
| cry bitrate | 16 kbps mono 16 kHz | **24 kbps** mono 16 kHz |
| song bitrate | 64 kbps stereo 32 kHz | 64 kbps (same) |
| twins | 810 (160 arc1 pans pending) | **970**, `alt.pending` gone |
| AAC bytes | SE 2,904,773 / cry 4,553,498 / song 2,669,596 = 10,127,867 | SE 6,647,583 / cry 4,889,060 / song 2,660,472 = **14,197,115** (1.22x the Ogg set) |

Command (from `workspace/`, on a Mac):

```
FFMPEG=/opt/homebrew/bin/ffmpeg node --experimental-strip-types tools/extract/extract-audio-aac.ts \
  --encoder aac_at --se-bitrate 96000 --cry-bitrate 24000 --se-source WAV_DIR
```

`--se-source` uses `WAV_DIR/<stem>.wav` only when re-encoding it with the committed Vorbis settings gives the committed Ogg **byte for byte**, so the
WAV is provably the Ogg's own source (the arc1 drift question does not arise). The box has no AAC encoder; a rerun there needs the Mac (or the old
`--encoder aac` path, which is the pre-aac2 output).

## Where the lossless sources came from

`tools/audio/aac2MatchSources.mjs MANIFEST OUT DIR...` re-encodes every candidate WAV and keeps the byte-identical match. Run on the box over
`.integration/evidence/`: `aud244a/raw` 181, `arc1/extra-raw` 160 (the census pans), `arc1/snd1-*` 183, `arc1/curlist-oldclock-se` 4, `aud244b/cut32` 2
= **530 / 540**. No match anywhere (fresh `aac1/rawse*` re-recordings and the snd3 archive tried too) for `se-015-panm63`, `se-015-panp63`,
`se-118-panp00`, `se-132-panm64`, `se-145-panp00`, `se-153-panm64`, `se-153-panp63`, `se-202-panp00`, `se-229-panp00`, `se-238-panm64`: these
are encoded from their Ogg. The 530 WAVs (47.5 MB) are not in git; a copy is on the Mac at `~/Developer/pokebench/_aac2/lossless/wav`.

## Measurements (all decoded with CoreAudio, the iPhone / Safari decoder family, via `afconvert`)

Scripts: `tools/audio/aac2Decode.py` (decode + lag + SNR), `aac2Verify.py` (every file), `aac2VsLossless.py` (SEs vs the lossless WAV).
Note for any rerun: decode at the file's own channel count and downmix with ffmpeg; `afconvert -c 1` downmixes +3 dB louder than ffmpeg, which caps
a naive SNR at 7.7 dB.

- **Timing.** For all 970 files the CoreAudio decode lag equals the manifest `leadSamples` (the ffmpeg-measured bias the player applies) within 3
  samples (0 mismatches). Apple's encoder gives the same leads as before (306 / 0 / 250 by file). So the aud245 timing model holds in Safari too,
  for the old files as well (checked on 5).
- **SEs vs the lossless recording** (530 files, SNR median): Ogg 14.7 dB, old twin 10.9 dB (370 that had one), **new twin 19.4 dB** (19.7 on those
  370). New < old: **0** files. New < Ogg: 7 files, each by 0.1-2 dB at 15.7 dB or more (se-148 / 162 / 214 / 232 pans). So iPhone listeners now hear
  SEs closer to the ROM than Ogg listeners do.
  - Kyle's confusion sound `SE_M_DIZZY_PUNCH`: se:176:63 12.3 -> 22.8 dB, se:176:-64 8.1 -> 23.1 dB (Ogg 14.4 / 10.2).
  - SE_SELECT 12.8 -> 35.6; Confuse Ray se:196:0 2.9 -> 18.1; BALL_TRAY_ENTER se:114:0 2.7 -> 10.9 (Ogg 5.6).
- **Encoder comparison at equal bitrate** (vs the Ogg, 3 SEs): Apple 56 kbps already beats ffmpeg 96 kbps on two of three; bitrate sweep from lossless
  on 20 hot / worst SEs (median): 56k 12.4, 80k 15.3, **96k 17.9**, 128k 23.2 (Ogg 10.3, old 7.6). 96k is the first that beats the Ogg on all 20.
- **Cries vs the Ogg** (422 files; no lossless on the Mac): ffmpeg's encoder overshoots its 16 kbps target on many cries (cry-285 32 KB), Apple's holds
  it, so Apple at 16k was smaller (3.39 MB) and worse (median 10.6 vs 12.3). At 20k: 12.0 (176 worse). At **24k: 14.6, 21 worse by > 0.5 dB**
  (the overshoot files), +0.34 MB. Chosen.
- **Songs** (8 files, same 64k): 16.9 -> 20.0 dB vs the Ogg, none worse.

## Cost to a player on Safari / iPhone

Only AAC listeners download these. SE twins average 12.3 KB (was 7.6 KB), so the first battle's prefetch (about 80-90 SEs) is roughly +0.4 MB;
later battles reuse the cache. The start-up prefetch (`PREFETCH_SE`, 7 ids) grows by a few tens of KB. The battle music (bgo1) is still fetched first.

## Site note

The ENGINE_BUILD stamp hashes the headless output, which does not include audio files, so this change alone keeps the stamp. When the site takes
a build that includes aac2, re-upload the archived `/engines/<stamp>/` copy if the stamp is unchanged (same trap as bgo1).

## Tests

`tests/aud245AudioFallback.test.ts`: no pending Ogg, every arc1 pan has a twin, encoder / bitrates / `seFromLossless` 530 pinned, size bound
1.2x -> 1.3x of the Ogg set. `tests/aud245AudioPlayer.test.ts`: the pending fallback is tested on a manifest with one twin removed, and a new case
plays se:148:-64 as itself in AAC. Audio set (18 files, 135 tests) passes.
