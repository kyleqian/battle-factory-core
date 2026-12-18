# aac1: AAC twin quality audit (ranked list for a re-encode decision)

> **Done in aac2 (2026-12-18, the Mac):** every twin re-encoded with Apple's encoder, SEs from their lossless recordings at 96 kbps, cries 24 kbps,
> the 160 arc1 twins made, `alt.pending` gone. Numbers and the CoreAudio timing check: `docs/aac2-apple-aac.md`.

Step aac1 (doc and evidence only; no `src/` change). Question from cfs1 (`docs/cfs1-kyle-confusion-sound.md` "Playback findings"): the AAC twins are 56 kbps
transcodes of the Vorbis -0.1 Ogg and sit 9-14 dB SNR below it on five files. How bad is that across **every** SE, on cries, and against the lossless ROM
recording, and what would a re-encode cost? The top layer owns encoding (this box has **no AAC encoder**, see "Not measurable").

## Headline

- **All 380 SEs decode in Chromium (Ogg and AAC) with the player's timing right**: AAC-vs-Ogg lag equals the manifest bias in 380 of 380 (|error| <= 3 samples at 44.1 kHz
  after direct cross-correlation; 229 files lead 306 / 150 lead 0 / 1 file `se-090` lead 250 all match). Timing is not the problem; quality is.
- **AAC SE quality is low everywhere, not just on the chick**: SNR of AAC vs Ogg median **12.0 dB** (p10 5.0, p90 16.1, min 2.0, max 21.8);
  137 of 380 files are below 10 dB, 52 below 6 dB. Against the lossless ROM recording (181 SEs where the aud244a raw WAV, the Ogg's own source, exists): Ogg median **14.2 dB**,
  AAC median **10.7 dB** (the AAC transcode costs a further 3.4 dB median relative to the Ogg; generation loss, since AAC was made from the Ogg).
- **Cries (20 species, NORMAL)**: AAC v Ogg median 10.8 dB (min 7.3), Ogg v lossless median 14.7, AAC v lossless median 9.6 dB (min 6.5).
- **Play frequency is extremely concentrated**: in 1600 census games (306,915 SE starts), `SE_SELECT` (se:5) is 40% of SE starts (77 per game), the top 5 files 52%, the top 30 files 77%.
  So the worst-SNR files are mostly rare (the worst 30 by SNR carry only 4.3% of plays); the audible damage is in the few hot files (EFFECTIVE, BALL_OPEN, BALL_TRAY_*, FAINT, TOXIC, TAKE_DOWN, DIZZY_PUNCH).
- **Recommendation**: do not re-encode blindly; A/B on the iPhone first with a 58-file tier (worst 30 + top-30 played, 79% of SE plays, 286 KB of AAC today) at 96-128 kbps from the lossless WAVs
  (+0.20 to +0.37 MB). If it helps, re-encode all SEs at 96 kbps (+1.83 MB, x1.63 of today's 2.90 MB SE AAC). Details and the cry option below.

## Method

Everything runs on this box; scripts and raw outputs under `.integration/evidence/aac1/` (gitignored).

1. `decodeAll.mjs` (cfs1's `aacDecode.mjs` loader, same headless Chromium 156 under `.integration/browser`, `AudioContext` 44.1 kHz): `decodeAudioData` of, for every one of the **380 SE** manifest entries, `<stem>.ogg`,
   `aac/<stem>.m4a`, and the lossless WAV; plus the Ogg / AAC / lossless of 20 species' cry files. All three go through Chromium's own resampler to 44.1 kHz, so no resampling difference between them. 0 decode errors.
2. `analyze.py`: per file, length (Ogg, AAC, lossless, manifest), AAC-vs-Ogg lag by FFT cross-correlation (both channels summed; the best of the top 40 correlation peaks plus the manifest's expected lag +-3 by SNR, because tonal PSG
   SEs such as SE_SELECT have ambiguous correlation peaks), SNR = 10 log10(sum ref^2 / sum (ref - test)^2) over both channels at that lag, and median 20 ms segmental SNR. The five cfs1 files reproduce cfs1's numbers to within 0.4 dB
   (se:176:63 14.4, se:176:-63 9.0, se:184:63 10.5, se:13:63 10.1, se:207:63 9.0; cfs1 used the louder channel only).
3. **Lossless references.** The aud244a raw WAVs (`.integration/evidence/aud244a/raw`, ignored, 62 MB) exist on this box for **183 SEs and all 1,128 cry (species, mode) sounds** but **not** for the 197 SE tuples added later
   (snd1 / snd3). I re-recorded all 380 SEs with the recorder (`tools/audio/soundRecorder.py ... --kinds se`, 30 s, one ROM job) and 20 NORMAL cries (6 s). In the tables a bare number is against the aud244a raw (the Ogg's source);
   `~` marks a fresh re-recording (see "Recorder reproducibility": it may not be the waveform the Ogg was made from, so `~` numbers are indicative only, and the AAC v Ogg column does not depend on any reference).
4. **Play frequency**: the engine sound rows (`[frame, kind, id, pan]`) of the sv-20261214 census runs (`census-mtr19/20, rhd1, rhd2, tbd3b, wbl2`, Scene on and off, **1600 games**, 306,915 SE starts, 16,390 cry starts; `tally.py`).
   `plays/game` = starts per game. 160 played (id, pan) tuples (12,093 starts, 3.9%) have no recorded asset; the player plays the nearest recorded pan of the same id, and I credit those starts to that file.
   The census is engine output, not live-player traffic (the player also drops starts it preempts), so it is a weight, not a count of what is heard.

## SE results: the 30 worst by AAC-vs-Ogg SNR

(`s` = Ogg duration; `~` = vs a fresh re-recording; sum of plays/game of these 30 = 8.19, 4.3% of SE starts, AAC bytes 132,850.)

| # | key | SE | s | plays/game | Ogg B | AAC B | AAC v Ogg dB | Ogg v lossless | AAC v lossless |
|---|---|---|---|---|---|---|---|---|---|
| 1 | se:196:-64 | SE_M_CONFUSE_RAY | 0.73 | 0.01 | 8,473 | 6,041 | 2.0 | ~6.5 | ~1.4 |
| 2 | se:196:-63 | SE_M_CONFUSE_RAY | 0.73 | 0.57 | 8,476 | 6,051 | 2.4 | ~6.5 | ~1.6 |
| 3 | se:196:0 | SE_M_CONFUSE_RAY | 0.72 | 1.23 | 8,381 | 6,049 | 2.4 | ~6.7 | ~1.7 |
| 4 | se:155:42 | SE_M_SCRATCH | 0.36 | 0.00 | 6,785 | 3,492 | 2.5 | ~7.1 | ~1.8 |
| 5 | se:168:-63 | SE_M_MIST | 0.39 | 0.42 | 6,667 | 4,249 | 2.5 | ~5.7 | ~1.2 |
| 6 | se:155:22 | SE_M_SCRATCH | 0.37 | 0.00 | 6,320 | 3,486 | 2.6 | ~6.9 | ~1.6 |
| 7 | se:168:-64 | SE_M_MIST | 0.39 | 0.06 | 6,644 | 4,342 | 2.6 | ~5.8 | ~1.2 |
| 8 | se:155:-63 | SE_M_SCRATCH | 0.36 | 0.03 | 6,535 | 3,394 | 2.6 | ~6.6 | ~1.4 |
| 9 | se:196:63 | SE_M_CONFUSE_RAY | 0.73 | 0.53 | 8,498 | 6,005 | 2.8 | ~6.4 | ~1.9 |
| 10 | se:155:-64 | SE_M_SCRATCH | 0.37 | 0.12 | 6,311 | 3,488 | 2.8 | ~6.5 | ~1.6 |
| 11 | se:168:63 | SE_M_MIST | 0.40 | 0.51 | 6,793 | 3,691 | 2.8 | ~5.8 | ~1.5 |
| 12 | se:166:-64 | SE_M_HORN_ATTACK | 0.33 | 0.02 | 6,110 | 3,323 | 3.0 | ~7.5 | ~1.8 |
| 13 | se:155:-22 | SE_M_SCRATCH | 0.37 | 0.00 | 6,280 | 3,426 | 3.0 | ~6.7 | ~1.8 |
| 14 | se:166:-63 | SE_M_HORN_ATTACK | 0.33 | 0.17 | 6,088 | 3,321 | 3.0 | ~7.4 | ~1.8 |
| 15 | se:155:-21 | SE_M_SCRATCH | 0.37 | 0.00 | 6,494 | 3,476 | 3.1 | ~6.8 | ~1.9 |
| 16 | se:155:0 | SE_M_SCRATCH | 0.37 | 0.00 | 6,417 | 3,607 | 3.1 | ~6.6 | ~1.9 |
| 17 | se:155:-42 | SE_M_SCRATCH | 0.37 | 0.00 | 6,551 | 3,499 | 3.1 | ~6.8 | ~1.9 |
| 18 | se:213:-64 | SE_M_CHARGE | 1.25 | 0.01 | 11,790 | 9,771 | 3.4 | ~6.4 | ~1.9 |
| 19 | se:155:-43 | SE_M_SCRATCH | 0.37 | 0.00 | 6,444 | 3,457 | 3.5 | ~6.7 | ~2.1 |
| 20 | se:213:63 | SE_M_CHARGE | 1.25 | 0.00 | 11,744 | 9,891 | 3.5 | ~6.4 | ~2.2 |
| 21 | se:155:43 | SE_M_SCRATCH | 0.36 | 0.00 | 6,523 | 3,451 | 3.5 | ~6.9 | ~2.2 |
| 22 | se:159:-63 | SE_M_SAND_ATTACK | 0.50 | 0.16 | 7,448 | 4,467 | 3.5 | ~8.2 | ~2.7 |
| 23 | se:195:-64 | SE_M_HEAL_BELL | 0.48 | 0.14 | 6,595 | 4,439 | 3.6 | ~9.4 | ~3.1 |
| 24 | se:155:63 | SE_M_SCRATCH | 0.36 | 0.09 | 6,585 | 3,466 | 3.7 | ~7.1 | ~2.4 |
| 25 | se:114:0 | SE_BALL_TRAY_ENTER | 0.25 | 3.73 | 6,090 | 2,766 | 3.7 | 5.1 | 2.0 |
| 26 | se:155:21 | SE_M_SCRATCH | 0.37 | 0.00 | 6,548 | 3,406 | 3.7 | ~7.0 | ~2.4 |
| 27 | se:159:-64 | SE_M_SAND_ATTACK | 0.50 | 0.04 | 7,466 | 4,483 | 3.8 | ~8.2 | ~2.8 |
| 28 | se:195:-63 | SE_M_HEAL_BELL | 0.48 | 0.00 | 6,669 | 4,493 | 3.8 | ~9.5 | ~3.4 |
| 29 | se:180:-63 | SE_M_ABSORB | 0.36 | 0.12 | 6,470 | 3,402 | 3.9 | ~7.9 | ~2.7 |
| 30 | se:159:63 | SE_M_SAND_ATTACK | 0.50 | 0.25 | 7,433 | 4,418 | 4.0 | ~8.2 | ~2.9 |

These are noise-channel and filtered-noise sounds (Confuse Ray, Scratch, Mist, Horn Attack, Charge, Sand Attack, Heal Bell, Absorb) plus `SE_BALL_TRAY_ENTER` (a short click). SNR is a waveform measure: noise-like content cannot be
coded waveform-accurately at 56 kbps by either codec, and it may sound acceptable (noise substitution); I could not listen. They are listed because they are the largest measured deviation.

## SE results: the 20 most played

| # | key | SE | s | plays/game | Ogg B | AAC B | AAC v Ogg dB | Ogg v lossless | AAC v lossless |
|---|---|---|---|---|---|---|---|---|---|
| 1 | se:5:none | SE_SELECT | 0.30 | 77.25 | 5,502 | 2,922 | 12.2 | 21.3 | 12.0 |
| 2 | se:13:-64 | SE_EFFECTIVE | 0.78 | 6.87 | 8,985 | 6,825 | 9.2 | 9.8 | 6.7 |
| 3 | se:15:none | SE_BALL_OPEN | 0.60 | 6.32 | 7,558 | 5,321 | 13.3 | 13.8 | 10.8 |
| 4 | se:13:63 | SE_EFFECTIVE | 0.78 | 5.24 | 8,974 | 6,805 | 10.1 | 9.9 | 7.2 |
| 5 | se:114:0 | SE_BALL_TRAY_ENTER | 0.25 | 3.73 | 6,090 | 2,766 | 3.7 | 5.1 | 2.0 |
| 6 | se:115:-64 | SE_BALL_TRAY_BALL | 0.22 | 3.00 | 5,533 | 2,914 | 16.1 | 17.6 | 14.2 |
| 7 | se:115:63 | SE_BALL_TRAY_BALL | 0.22 | 3.00 | 5,493 | 2,837 | 14.0 | 17.5 | 12.5 |
| 8 | se:116:-64 | SE_BALL_TRAY_EXIT | 0.12 | 3.00 | 4,683 | 1,631 | 11.4 | 13.1 | 9.6 |
| 9 | se:116:63 | SE_BALL_TRAY_EXIT | 0.12 | 3.00 | 4,684 | 1,788 | 12.1 | 13.1 | 10.1 |
| 10 | se:148:63 | SE_M_TOXIC | 0.55 | 2.27 | 7,378 | 4,857 | 12.9 | 15.4 | 11.1 |
| 11 | se:16:-64 | SE_FAINT | 0.84 | 2.26 | 9,150 | 6,897 | 8.6 | 10.2 | 6.8 |
| 12 | se:152:-64 | SE_M_TAKE_DOWN | 0.87 | 2.22 | 9,441 | 7,027 | 15.2 | 14.9 | 12.2 |
| 13 | se:16:63 | SE_FAINT | 0.84 | 2.13 | 9,190 | 6,904 | 9.4 | 10.4 | 7.3 |
| 14 | se:152:63 | SE_M_TAKE_DOWN | 0.87 | 2.13 | 9,451 | 6,984 | 14.9 | 15.2 | 12.0 |
| 15 | se:176:63 | SE_M_DIZZY_PUNCH | 0.40 | 2.13 | 6,796 | 3,968 | 14.4 | 14.2 | 11.5 |
| 16 | se:176:-64 | SE_M_DIZZY_PUNCH | 0.39 | 2.09 | 6,510 | 3,523 | 8.4 | ~9.8 | ~6.9 |
| 17 | se:135:63 | SE_M_DOUBLE_TEAM | 0.46 | 1.99 | 6,780 | 4,319 | 17.1 | 11.8 | 10.9 |
| 18 | se:131:-63 | SE_M_ROCK_THROW | 0.68 | 1.89 | 8,185 | 5,864 | 12.3 | 12.8 | 9.6 |
| 19 | se:148:-63 | SE_M_TOXIC | 0.54 | 1.88 | 7,634 | 4,565 | 14.0 | ~16.8 | ~12.4 |
| 20 | se:131:63 | SE_M_ROCK_THROW | 0.68 | 1.84 | 8,403 | 5,884 | 12.5 | 14.0 | 10.5 |

## SE results: weighted by plays (noise energy share = plays x 10^(-SNR/10)), top 20

This ranks where AAC coding noise adds the most total noise across the census.

| # | key | SE | s | plays/game | Ogg B | AAC B | AAC v Ogg dB | Ogg v lossless | AAC v lossless |
|---|---|---|---|---|---|---|---|---|---|
| 1 | se:5:none | SE_SELECT | 0.30 | 77.25 | 5,502 | 2,922 | 12.2 | 21.3 | 12.0 |
| 2 | se:114:0 | SE_BALL_TRAY_ENTER | 0.25 | 3.73 | 6,090 | 2,766 | 3.7 | 5.1 | 2.0 |
| 3 | se:13:-64 | SE_EFFECTIVE | 0.78 | 6.87 | 8,985 | 6,825 | 9.2 | 9.8 | 6.7 |
| 4 | se:196:0 | SE_M_CONFUSE_RAY | 0.72 | 1.23 | 8,381 | 6,049 | 2.4 | ~6.7 | ~1.7 |
| 5 | se:13:63 | SE_EFFECTIVE | 0.78 | 5.24 | 8,974 | 6,805 | 10.1 | 9.9 | 7.2 |
| 6 | se:196:-63 | SE_M_CONFUSE_RAY | 0.73 | 0.57 | 8,476 | 6,051 | 2.4 | ~6.5 | ~1.6 |
| 7 | se:16:-64 | SE_FAINT | 0.84 | 2.26 | 9,150 | 6,897 | 8.6 | 10.2 | 6.8 |
| 8 | se:176:-64 | SE_M_DIZZY_PUNCH | 0.39 | 2.09 | 6,510 | 3,523 | 8.4 | ~9.8 | ~6.9 |
| 9 | se:15:none | SE_BALL_OPEN | 0.60 | 6.32 | 7,558 | 5,321 | 13.3 | 13.8 | 10.8 |
| 10 | se:196:63 | SE_M_CONFUSE_RAY | 0.73 | 0.53 | 8,498 | 6,005 | 2.8 | ~6.4 | ~1.9 |
| 11 | se:168:63 | SE_M_MIST | 0.40 | 0.51 | 6,793 | 3,691 | 2.8 | ~5.8 | ~1.5 |
| 12 | se:242:0 | SE_M_HAIL | 0.67 | 1.69 | 8,210 | 5,703 | 8.0 | 9.8 | 6.3 |
| 13 | se:16:63 | SE_FAINT | 0.84 | 2.13 | 9,190 | 6,904 | 9.4 | 10.4 | 7.3 |
| 14 | se:168:-63 | SE_M_MIST | 0.39 | 0.42 | 6,667 | 4,249 | 2.5 | ~5.7 | ~1.2 |
| 15 | se:14:-64 | SE_SUPER_EFFECTIVE | 1.56 | 1.65 | 13,878 | 12,345 | 8.7 | 9.4 | 6.3 |
| 16 | se:116:-64 | SE_BALL_TRAY_EXIT | 0.12 | 3.00 | 4,683 | 1,631 | 11.4 | 13.1 | 9.6 |
| 17 | se:137:63 | SE_M_ICY_WIND | 0.47 | 1.17 | 7,234 | 4,308 | 7.6 | 11.9 | 6.7 |
| 18 | se:169:-64 | SE_M_POISON_POWDER | 0.33 | 0.55 | 5,969 | 3,316 | 4.7 | 8.0 | 3.5 |
| 19 | se:116:63 | SE_BALL_TRAY_EXIT | 0.12 | 3.00 | 4,684 | 1,788 | 12.1 | 13.1 | 10.1 |
| 20 | se:137:-63 | SE_M_ICY_WIND | 0.47 | 0.94 | 7,246 | 4,307 | 7.4 | 12.0 | 6.5 |

## SE distribution and bytes

| SNR (AAC v Ogg) | files | share of SE starts | AAC bytes today |
|---|---|---|---|
| < 6 dB | 52 | 5.8% | 232,343 |
| < 8 dB | 84 | 7.9% | 433,307 |
| < 10 dB | 137 | 20.5% | 808,515 |
| < 12 dB | 190 | 27.3% | 1,191,464 |
| all 380 | 380 | 100% | 2,904,773 (Ogg 3,659,009) |

Play-weighted mean SNR 11.8 dB (unweighted median 12.0). Median segmental SNR 12.3 dB.

## Cries: 20 species, NORMAL cry (lossless = aud244a raw)

Species picked deterministically: every 19th of the 376 NORMAL cries from SPECIES 10 up (`cry-species.json`); the census cry rows carry species and pan but no mode, so cry weights are flat (about 100 starts per species in 1600 games,
10.2 cry starts per game) and are not used for ranking.

| # | species | s | AAC v Ogg dB | Ogg v lossless | AAC v lossless |
|---|---|---|---|---|---|
| 1 | 325 LUVDISC | 0.49 | 7.3 | 13.1 | 6.5 |
| 2 | 306 SHROOMISH | 0.65 | 8.1 | 13.8 | 7.5 |
| 3 | 183 MARILL | 0.88 | 9.4 | 14.7 | 8.6 |
| 4 | 344 CACNEA | 0.68 | 9.9 | 12.3 | 8.3 |
| 5 | 382 ARON | 0.68 | 10.4 | 14.3 | 9.2 |
| 6 | 48 VENONAT | 0.98 | 10.4 | 13.5 | 8.9 |
| 7 | 363 ROSELIA | 0.72 | 10.5 | 13.8 | 9.1 |
| 8 | 221 PILOSWINE | 0.87 | 10.6 | 15.1 | 9.4 |
| 9 | 143 SNORLAX | 0.53 | 10.6 | 16.3 | 9.8 |
| 10 | 67 MACHOKE | 0.86 | 10.8 | 13.2 | 9.2 |
| 11 | 287 MIGHTYENA | 1.14 | 10.8 | 13.8 | 9.2 |
| 12 | 10 CATERPIE | 0.71 | 10.8 | 15.0 | 9.7 |
| 13 | 105 MAROWAK | 0.92 | 11.3 | 15.9 | 10.1 |
| 14 | 86 SEEL | 1.10 | 11.5 | 15.0 | 10.0 |
| 15 | 202 WOBBUFFET | 1.18 | 11.6 | 15.2 | 10.3 |
| 16 | 240 MAGBY | 0.92 | 11.6 | 16.1 | 10.4 |
| 17 | 164 NOCTOWL | 1.25 | 11.8 | 16.6 | 10.8 |
| 18 | 124 JYNX | 2.45 | 12.2 | 14.4 | 10.6 |
| 19 | 401 REGIROCK | 1.69 | 12.3 | 16.8 | 11.0 |
| 20 | 29 NIDORAN_F | 0.75 | 13.2 | 14.6 | 11.2 |

The cry AAC set is 4,553,498 B (16 kbps mono, 16 kHz) = 63% of all AAC bytes, so a cry change is the expensive one.

## Lag and length (manifest bias)

- AAC v Ogg lag minus the manifest's `leadSamples` (converted to 44.1 kHz): **0 of 400 files off by more than 3 samples** (SE and cries). The unconstrained cross-correlation agrees (0 of 400). So the player's `leadSamples` bias is right for every SE
  here, including the pan variants whose lead differs between twins (306 vs 0, noted in aud245 as unexplained) and `se-090` (250).
- Ogg v lossless lag (aud244a raw refs) is 0 samples in every file that correlates (>= 10 dB: 44 lead-0, 102 lead-306 files).
- AAC decodes longer than the Ogg in every SE (median +962 samples at 44.1 kHz, max +3798); the player bounds playback by `lengthSamples`, so the tail is cut.
- cfs1's unexplained "Ogg 256 samples (9.6 ms) shorter than the manifest" is systematic: **199 of the 229 lead-306 SEs** decode exactly 256 native samples short of `lengthSamples` in Chromium (most others are shorter by 50-235), the 146 lead-0 SEs and one lead-306 match.
  Since the Ogg-v-lossless lag is 0 for these too, the shortfall is at the tail (near-silent), not a start shift. Not changed.

## Recorder reproducibility (affects what "re-encode from lossless" means)

- Two fresh runs of the recorder in this session are **identical for all 380 SEs** (same sha256; aligned SNR 177-199 dB).
- But the fresh recordings **do not match the aud244a raw WAVs** for the 183 tuples that have both: 72 identical, **82 below 20 dB aligned SNR** (typically noise-channel SEs, e.g. SE_BALL_OPEN, SE_FAINT, teeter dance), the rest in between
  (a few samples of trim / start differences). aud244a's doc claimed run-to-run determinism for 4 sounds; that holds within a recorder state but not between that session and this one (cause not investigated: recorder / emulator
  state or build differences).
- Consequence: the Oggs in git were encoded from the old recordings. Re-encoding AAC from a **fresh** recording gives a different noise waveform than the Ogg for those files (both are valid ROM output, but A/B tests that compare Ogg to AAC
  would then differ by more than the codec). To keep the twins consistent, encode both from one source set: for the 183 aud244a tuples use `aud244a/raw` (present here and on the Mac only if copied; it is not in git),
  for the 197 later tuples there is no old WAV left, so either re-record (30 s, deterministic now) and re-encode **both** Ogg and AAC for the noise-channel ones, or accept AAC from fresh and Ogg from history.

## Recommendation

SNR against a lossless source is the only objective handle here; whether it is audible on an iPhone is unmeasured. Order of work for the top layer (which has the Mac encoder: `afconvert -f m4af -d aac -b <bps> -r 32000 in.wav out.m4a`
for SEs, or ffmpeg; re-measure `leadSamples` after any encoder change, `tools/extract/extract-audio-aac.ts` does that):

1. **Encode from the lossless WAVs, not from the Ogg.** The current AAC is a transcode (Ogg v lossless 14.2 dB median, AAC 10.7 dB); a direct encode removes a generation and, with CoreAudio / a better encoder than ffmpeg's native AAC,
   should be better at the same bitrate (expectation, not measured: no AAC encoder here).
2. **Tier 1 A/B (cheap)**: the 58 files in the union of the worst 30 by SNR and the 30 most played (79% of SE starts, 285,650 AAC bytes today) at 96 kbps: about **+0.20 MB**; at 128 kbps **+0.37 MB**. Listen to SE_SELECT (se:5),
   EFFECTIVE (se:13), BALL_OPEN (se:15), BALL_TRAY_ENTER (se:114), FAINT (se:16), Confuse Ray (se:196) and Scratch (se:155) on the iPhone against the Ogg.
3. **Tier 2**: all 380 SEs at 96 kbps stereo 32 kHz: SE AAC bytes 2.90 MB -> about **4.74 MB (+1.83 MB, x1.63)**; at 128 kbps about 6.20 MB (+3.30 MB, x2.14); at 80 kbps 4.00 MB (+1.10 MB, x1.38).
   Estimate = (366.7 s of audio x kbps / 8) + 338 KB of per-file container/tail overhead measured on today's files; a VBR or constrained-VBR encode will differ. Stereo is stored for every SE; some pan-0 / `nopan` SEs may be dual-mono, so
   joint-stereo or mono for the `nopan` / pan-0 files could cut the added bytes (not measured).
4. **Cries (only if the iPhone A/B says cries are rough)**: 16 -> 24 kbps mono is +2.28 MB (x1.5 of 4.55 MB); 32 kbps +4.55 MB. The cry AAC is 16 kbps at 16 kHz; its SNR v lossless is 9.6 dB median against the Ogg's 14.7. Cries are about 10 starts per game
   against about 190 SE starts, so spend bytes on SEs first.
5. **Not worth doing**: re-encoding only the 30 worst-SNR files. Together they are 8.2 starts per game and most of that is two tuples (se:114:0 BALL_TRAY_ENTER 3.7, se:196:0 Confuse Ray 1.2); the rest are 0.00-0.6 per game
   and hold noise that is hard to code at any SE bitrate. The hot files (tier 1 includes both) matter more.

## Not measurable here

- **Safari / CoreAudio** (and whether Kyle's iPhone takes the AAC path at all): no Safari, iOS version unknown. All decode results are Chromium's.
- **Any re-encoded AAC**: no AAC encoder on the box (no ffmpeg or afconvert; WebCodecs `AudioEncoder` in this Chromium reports `mp4a.40.2` unsupported, Opus supported). So there is no measured SNR-v-bitrate curve; the bytes above are linear estimates from today's 56 kbps files
  and the SNR gain at 96 / 128 kbps is not measured.
- **Audibility**: SNR is a waveform metric; low values on noise-like sounds may not be audible.
- Looping SEs (se:90, se:132, se:153) have a one-period Ogg against a 25 s capped recording; their v-lossless columns are skipped (AAC v Ogg is reported).
- Cry weights (the census rows have no cry mode), the other 356 species' cries (the 20 are a sample), cry modes WEAK / FAINT / task, BGM and fanfares (songs: AAC 64 kbps) were not measured.
- The fresh re-recordings of the 197 later SEs may not be the waveform their Ogg came from, so `~` v-lossless numbers are indicative.

## Evidence

`.integration/evidence/aac1/`: `decodeAll.mjs` / `decodeOld.mjs` (Chromium decode), `analyze.py`, `perFile.json` (every file: lengths, lags, SNRs, segmental SNRs), `tally.py` / `tally.json` (play frequency), `report.py` / `report.json` / `tables.md`,
`reproducibility.json`, `summary.py`, `rawse/` `rawse2/` (fresh SE recordings, two runs), `rawcry/` (20 fresh cries), `dec/` (decoded float32), `makeDoc.py` (this doc's tables).

## arc1: why a fresh recording differs from the aud244a raw, and which source set to encode from (2026-12-15)

**Answer.** A `soundRecorder.py` recording is not a function of the ROM sound alone. It also depends on emulator audio state that mGBA does not put in a
savestate and that therefore survives `load_raw_state` from one recording to the next inside a process: the resampler / blip-buffer phase (`GBAAudio.clock`)
and the last mixed sample (`lastLeft` / `lastRight`; src/gba/audio.c, vendor/mgba-src, not in the state struct). So each recording depends on **what was
recorded before it in the same process** (order and frame count of the preceding sounds) and on the **RTC start** the bootstrap runs under. Two fresh runs
agree because they replay the same order under the same pinned clock; aud244a differs because it ran in another order and, being pre-rtc1, under the process
start time. I did not isolate which single variable carries the state (the source reading is "consistent with" the measurements, not proved by a patched
emulator). Every recording is still real ROM output; there is no "wrong" one, only a different resampler phase, which is audible only on the noise channel
(its waveform is chaotic enough that a sub-sample phase change moves every later sample) and in cries (below).

**Refuted: the noise LFSR.** `ch4.lfsr` is serialised in the state and reset on the NR44 trigger, and cries (DirectSound only, no PSG) drift too.

Probe: `tools/audio/recorderClockProbe.py` (boots the recorder's own `Recorder`, optionally sets `emerald_core.RTC_START`, records keys in chosen order
after chosen histories, compares with the aud244a raw: bit-exact or best aligned SNR within +-64 samples). Evidence in `.integration/evidence/arc1/` (not in git).

| Test | Result |
|---|---|
| Same SE after different histories in one session (7 keys: 5 SE, 2 cries; reversed order, repeat after others, 1 / 2 / 5 idle frames, 0..N extra frames before the load) | the sha changes with history; one-shots on a fresh boot with `pre` extra frames fall in two classes with a repeating pattern in `pre` (a phase effect, not noise) |
| Replay the **old asset list in the old order** (commit 2dc772a95) under a non-pinned clock | **183 / 183 SE and 1128 / 1128 cries bit-exact vs aud244a** |
| Same old list and order, RTC pinned to 2026-11-22 12:00 (rtc1) | 158 / 183 exact (25 SE move) |
| Current 380-SE list (the order aac1 used), pinned clock / non-pinned clock | 72 / 183 and 81 / 183 exact |
| Clock sweep (other dates and times) | only the pinned 2026-11-22 midday alters the old-order replay; other clocks reproduce it |
| snd1 raws (187 tuples) regenerated under a non-11-22 clock | 183 / 187 identical (se:15:+-63, se:238:+-64 differ) |
| Manifest fingerprint (`sounds[key]` lengthSamples / onsetSamples / peak / rms vs the old-order replay) | 181 / 183 identical, so the replay is the recording the committed Oggs were encoded from |
| Cries, 20 species (aac1 `--only` run vs the 1128-cry aud244a run) | 10 / 20 differ by the same effect (each of 20 recordings starts from a different history than inside the full run); the old-order full run is bit-exact |

**Consequence for the re-encode.** Both are real ROM output, so the choice is about consistency, not truth. The Oggs in git were encoded from the aud244a raw
(or snd1 / snd3 raws for the later tuples), so the AAC twin must come from the same waveform or an Ogg-vs-AAC A/B differs by more than the codec.
Source set for the Mac, in order of preference:

1. Regenerate the aud244a raw bit-exactly: `soundRecorder.py` on the **old** asset list (`git show 2dc772a95:tools/audio/aud244a-asset-list.json`), old order, with the
   RTC left at the process start time (no `RTC_START` pin; any date except 2026-11-22 midday). Verify with the manifest fingerprint (lengthSamples / onsetSamples / peak / rms of
   `sounds[key]`: 181 / 183 match) before using it. If the raw WAVs still exist on the Mac, use those directly.
2. For the 197 later tuples (snd1 / snd3 and these arc1 pans) use the list-order batch recipe in `docs/snd3-pan-recordings.md` section 4 under the pinned clock.
3. Do **not** re-record `--only` subsets for a re-encode: the result depends on the subset (cries 10 / 20, SE se-200-panm33 below).
4. If a canonical, history-free source is wanted instead, re-record **every** sound and re-encode **both** Ogg and AAC from it, one process per sound
   (`--only KEY`, about 3 s per boot). That changes all 380 SE Oggs (82 audibly, noise-channel) and is a separate decision; not done here.

**The 160 arc1 recordings** (`tools/audio/arc1-extra-se.json`, below) are one batch in list order under the pinned clock; two runs were byte-identical. A solo
`--only` re-recording of 8 of them (every 20th row): 7 / 8 bit-identical, 1 (`se:200:-33`, noise channel) differs by 2 samples of length, 22 dB aligned SNR. So they are
as reproducible as the aud244a set: exact within the recipe, a different noise phase outside it.

## arc1: the 160 unrecorded pans

The census (1600 games, 306,915 SE starts) plays 160 (id, pan) tuples with no asset: 12,093 starts, 3.9 %. They are now recorded with the existing recorder
(`PlaySE12WithPanning`, 26758 Hz, `--kinds se`, list `tools/audio/arc1-extra-se.json`, none capped or silent) and encoded like the existing SEs (`add-audio-recordings.ts`: Vorbis -0.1,
pinned serial) and added to `manifest.json`: 1788 sounds in 970 files.

| | before | after | delta |
|---|---|---|---|
| Ogg SE bytes | 3,659,009 | 4,916,444 | **+1,257,435** (160 files, 7.9 KB mean) |
| Ogg total | 10,351,721 | 11,609,156 | +1,257,435 |
| AAC total | 10,127,867 | 10,127,867 | +0 now; about +1.0 MB when the twins exist (SE AAC / Ogg = 0.794 in the current set) |

**AAC twins: pending, the Mac's step.** This host has no AAC encoder (the only ffmpeg here is Playwright's, no `aac`). The 160 Oggs are listed in `manifest.alt.pending`.
The player does not use a pending sound in AAC format (it plays the nearest pan that has a twin, exactly as before, and the start-up prefetch skips it), so Safari
listeners lose nothing and gain nothing until the twins exist. Ogg listeners hear the exact pan now. On the Mac:

```
FFMPEG=/path/to/ffmpeg-with-aac node --experimental-strip-types tools/extract/add-audio-recordings.ts --keys <the 160 keys of tools/audio/arc1-extra-se.json> --raw RAW
```

with `RAW` the 160 WAVs (record them with `soundRecorder.py tools/audio/arc1-extra-se.json RAW --kinds se --rate 26758` under the pinned clock; the tool refuses to continue
if the re-encoded Ogg is not byte-identical to the committed one). It then writes the `.m4a`, measures `leadSamples`, empties `alt.pending`
and updates the AAC totals. `tests/aud245AudioFallback.test.ts` pins "one .m4a per .ogg except the pending ones" and passes with the pending list empty.
