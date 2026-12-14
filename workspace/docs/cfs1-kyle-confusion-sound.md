# cfs1: Kyle's iPhone, "the confusion chick sound effect seemed off"

Report: the handoff's "the confusion sound on Kyle's iPhone" (`docs/cax31-session-handoff.md`, top-layer section of 2026-12-14). Game
`ee79763f33dddae89b8725f7f774abdc` from `.integration/evidence/live-traces/20261214-kyle-iphone/` (iPhone 15, Safari, Scene ON; build
eb-8706033257631e29 = core 9ab012e8a, 55,013 frames, 3 wins).

## Verdict

- **Events match the ROM.** Every confusion moment (the Confusion move's SE_M_SUPERSONIC, the six-quack SE_M_DIZZY_PUNCH loop of "is confused!" / "became confused!", the
  self-hit SE_EFFECTIVE, Confuse Ray's pan sweep) has the same kind, id and pan as the ROM, in the same order, within 2 frames of the ROM's offset from the
  menu. The catcher reports 0 sound differences in the game on either engine. No engine change was made.
- **The player's schedule of the chick loop is faithful** (ROM loop vs player model: within about 1% per-frame RMS; see Playback).
- **The likely culprit is the AAC fallback**: an iPhone Safari that cannot decode Vorbis-in-Ogg (the manifest's note: iOS before 18.4 only in some builds; I could not check Kyle's iOS version) would make `src/audio/player.ts` pick the 56 kbps AAC twins.
  Those decode with the right timing in Chromium but a low signal-to-noise ratio against the Ogg (9-14 dB), on a short, bright quack
  played six times in a row. **Safari/CoreAudio itself is unverified from this box**; I found no concrete, testable player bug, so no player change.

## 1. Frame catcher on the game, on its own build (9ab012e8a)

`tools/frame-catcher/liveBatch.sh` on the live trace, evidence in `.integration/evidence/cfs1/catch/`.

- Gameplay: **identical at all 40 action menus** (species, HP, speed, stages, status, moves, PP, items, both parties).
- Sound: 615 sound-to-sound gaps in 3 battles, 93.2% within 1 frame; 0 sound differences (kind/id/pan) in the confusion moments.
- Text: 4 differing stretches in 831 words (the README's known noise; none at a confusion line).
- Pictures: 97 differing frames (not looked at; not sound).

## 2. Every confusion moment, ROM vs engine (core 9ab012e8a)

"since menu" is the frame count from the last action menu (the catcher's anchor), since the ROM driver is paced differently from the live game
(ROM 55,612 frames vs 55,013), so the absolute frames differ; `diff` = ROM since-menu minus engine since-menu. The ROM frame is the frame the
sound's command ran in the ROM (`PlaySE12WithPanning` etc.); the engine frame is the timeline's outer frame.


### 1 Rhyhorn "became confused!" (Confusion move 10% secondary)  (ROM frames 5300-5760)
ROM texts: 5314:EXEGGCUTE used CONFUSION! | 5718:Foe RHYHORN became confused!
| row | sound | pan | ROM frame | ROM since menu | engine frame | engine since menu | diff |
|---|---|---|---|---|---|---|---|
| 1 | SE_SELECT (5) | None | 5302 | 126 | 5295 | 125 | +1 |
| 2 | SE_M_SUPERSONIC (184) | 63 | 5417 | 241 | 5412 | 242 | -1 |
| 3 | SE_EFFECTIVE (13) | 63 | 5493 | 317 | 5488 | 318 | -1 |
| 4 | SE_M_DIZZY_PUNCH (176) | 63 | 5620 | 444 | 5614 | 444 | +0 |
| 5 | SE_M_DIZZY_PUNCH (176) | 63 | 5634 | 458 | 5628 | 458 | +0 |
| 6 | SE_M_DIZZY_PUNCH (176) | 63 | 5648 | 472 | 5642 | 472 | +0 |
| 7 | SE_M_DIZZY_PUNCH (176) | 63 | 5662 | 486 | 5656 | 486 | +0 |
| 8 | SE_M_DIZZY_PUNCH (176) | 63 | 5676 | 500 | 5670 | 500 | +0 |
| 9 | SE_M_DIZZY_PUNCH (176) | 63 | 5690 | 514 | 5684 | 514 | +0 |

### 2 Rhyhorn "is confused!" + self-hit  (ROM frames 5800-6140)
ROM texts: 5822:Foe RHYHORN is confused! | 6015:It hurt itself in its confusion!
| row | sound | pan | ROM frame | ROM since menu | engine frame | engine since menu | diff |
|---|---|---|---|---|---|---|---|
| 1 | SE_M_DIZZY_PUNCH (176) | 63 | 5914 | 738 | 5908 | 738 | +0 |
| 2 | SE_M_DIZZY_PUNCH (176) | 63 | 5928 | 752 | 5922 | 752 | +0 |
| 3 | SE_M_DIZZY_PUNCH (176) | 63 | 5942 | 766 | 5936 | 766 | +0 |
| 4 | SE_M_DIZZY_PUNCH (176) | 63 | 5956 | 780 | 5950 | 780 | +0 |
| 5 | SE_M_DIZZY_PUNCH (176) | 63 | 5970 | 794 | 5964 | 794 | +0 |
| 6 | SE_M_DIZZY_PUNCH (176) | 63 | 5984 | 808 | 5978 | 808 | +0 |
| 7 | SE_EFFECTIVE (13) | 63 | 6112 | 936 | 6106 | 936 | +0 |

### 3 Corsola "became confused!"  (ROM frames 44400-44930)
ROM texts: 44422:EXEGGCUTE used CONFUSION! | 44776:Foe CORSOLA became confused! | 44879:Foe CORSOLA became confused!
| row | sound | pan | ROM frame | ROM since menu | engine frame | engine since menu | diff |
|---|---|---|---|---|---|---|---|
| 1 | SE_M_SUPERSONIC (184) | 63 | 44525 | 402 | 43989 | 403 | -1 |
| 2 | SE_EFFECTIVE (13) | 63 | 44602 | 479 | 44065 | 479 | +0 |
| 3 | SE_M_DIZZY_PUNCH (176) | 63 | 44678 | 555 | 44140 | 554 | +1 |
| 4 | SE_M_DIZZY_PUNCH (176) | 63 | 44692 | 569 | 44154 | 568 | +1 |
| 5 | SE_M_DIZZY_PUNCH (176) | 63 | 44706 | 583 | 44168 | 582 | +1 |
| 6 | SE_M_DIZZY_PUNCH (176) | 63 | 44720 | 597 | 44182 | 596 | +1 |
| 7 | SE_M_DIZZY_PUNCH (176) | 63 | 44734 | 611 | 44196 | 610 | +1 |
| 8 | SE_M_DIZZY_PUNCH (176) | 63 | 44748 | 625 | 44210 | 624 | +1 |
| 9 | SE_SELECT (5) | None | 44898 | 12 | 44357 | 11 | +1 |

### 4 Corsola "is confused!" (no self-hit)  (ROM frames 46200-46520)
ROM texts: 46219:Foe CORSOLA is confused! | 46414:Foe CORSOLA used MIRROR COAT!
| row | sound | pan | ROM frame | ROM since menu | engine frame | engine since menu | diff |
|---|---|---|---|---|---|---|---|
| 1 | SE_M_DIZZY_PUNCH (176) | 63 | 46311 | 1408 | 45769 | 1407 | +1 |
| 2 | SE_M_DIZZY_PUNCH (176) | 63 | 46325 | 1422 | 45783 | 1421 | +1 |
| 3 | SE_M_DIZZY_PUNCH (176) | 63 | 46339 | 1436 | 45797 | 1435 | +1 |
| 4 | SE_M_DIZZY_PUNCH (176) | 63 | 46353 | 1450 | 45811 | 1449 | +1 |
| 5 | SE_M_DIZZY_PUNCH (176) | 63 | 46367 | 1464 | 45825 | 1463 | +1 |
| 6 | SE_M_DIZZY_PUNCH (176) | 63 | 46381 | 1478 | 45839 | 1477 | +1 |
| 7 | SE_M_REFLECT (207) | 63 | 46469 | 1566 | 45929 | 1567 | -1 |

### 5 Corsola "snapped out of confusion!"  (ROM frames 46780-46900)
ROM texts: 46795:Foe CORSOLA snapped out of confusion! | 46900:Foe CORSOLA used BUBBLEBEAM!
| row | sound | pan | ROM frame | ROM since menu | engine frame | engine since menu | diff |
|---|---|---|---|---|---|---|---|
| 1 | SE_SELECT (5) | None | 46784 | 86 | 46240 | 85 | +1 |

### Confusion move itself (SE_M_SUPERSONIC, 11 casts)
| ROM text | sound | pan | ROM frame | ROM since menu | engine frame | engine since menu | diff |
|---|---|---|---|---|---|---|---|
| EXEGGCUTE used CONFUSION! | SE_M_SUPERSONIC | 63 (engine 63) | 5417 | 241 | 5412 | 242 | -1 |
| EXEGGCUTE used CONFUSION! | SE_M_SUPERSONIC | 63 (engine 63) | 6734 | 158 | 6726 | 159 | -1 |
| Foe DROWZEE used CONFUSION! | SE_M_SUPERSONIC | -63 (engine -63) | 20450 | 241 | 20209 | 242 | -1 |
| EXEGGCUTE used CONFUSION! | SE_M_SUPERSONIC | 63 (engine 63) | 22251 | 270 | 22010 | 271 | -1 |
| EXEGGCUTE used CONFUSION! | SE_M_SUPERSONIC | 63 (engine 63) | 23560 | 151 | 23322 | 152 | -1 |
| Foe DROWZEE used CONFUSION! | SE_M_SUPERSONIC | -63 (engine -63) | 23913 | 504 | 23675 | 505 | -1 |
| Foe DROWZEE used CONFUSION! | SE_M_SUPERSONIC | -63 (engine -63) | 25070 | 449 | 24833 | 450 | -1 |
| EXEGGCUTE used CONFUSION! | SE_M_SUPERSONIC | 63 (engine 63) | 41435 | 522 | 40896 | 524 | -2 |
| EXEGGCUTE used CONFUSION! | SE_M_SUPERSONIC | 63 (engine 63) | 44525 | 402 | 43989 | 403 | -1 |
| EXEGGCUTE used CONFUSION! | SE_M_SUPERSONIC | 63 (engine 63) | 46059 | 1156 | 45519 | 1157 | -1 |
| EXEGGCUTE used CONFUSION! | SE_M_SUPERSONIC | 63 (engine 63) | 47454 | 756 | 46912 | 757 | -1 |
The same check on the other confusion moments of the game (the Drowzee and Exeggcute casts) found the same ids and pans, with diffs of -2..-1.
Rows with +5 (Absorb / Crabhammer after the self-hit in moment 2) are the foe's next move, not confusion sounds, and are in the catcher's own gap table.

## 3. Current engine (this worktree, HEAD)

The same presses on HEAD give a shorter game (2 battles, 30 of 30 action menus identical, 0 gameplay differences). The confusion moments in it, by ROM-vs-engine since-menu diff (all ids and pans equal):

| moment (ROM text) | sound | count | diff |
|---|---|---|---|
| Exeggcute Confusion, Rhyhorn confused, "is confused!", self-hit | SUPERSONIC 184 pan 63 / EFFECTIVE 13 pan 63 / DIZZY_PUNCH 176 pan 63 | 1 / 2 / 12 | -1 / -1,0 / 0 |
| Exeggcute Confusion | SUPERSONIC 184 / EFFECTIVE 13 | 1 / 1 | -1 / 0 |
| Drowzee Confusion (x2) | SUPERSONIC 184 pan -63 / SUPER_EFFECTIVE 14 | 1 / 1 each | -1 / 0 |
| Magby Confuse Ray, Drowzee "became confused!", "is confused!", self-hits | CONFUSE_RAY 196 (pan -62, then 18..40 step 2) / DIZZY_PUNCH 176 pan 63 x12 / SUPERSONIC 184 pan -63 / EFFECTIVE 13 pan -64 | 14 / 12 / 1 / 1 | +1 / +1 / -1 / -1 |
| Drowzee "snapped out of confusion!" | EFFECTIVE 13, TOXIC 148 | 1 / 6 | +1 / +2 |

## 4. Fix

None: every engine sound row equals the ROM's. (Per the step: the check is "the engine's sound rows vs the ROM's", and they match, so there is no ROM-lab fix; no src change, so no new test.)

## 5. Playback

### 5.1 The chick loop: ROM vs player model

`ConfusionEffect` is `loopsewithpan SE_M_DIZZY_PUNCH, SOUND_PAN_TARGET, 13, 6`: six starts 14 frames apart. The id (176) is 26 frames long (10858 samples
at 26,758 Hz), so each start lands on the previous quack's tail and the ROM's SE preemption (`startSong`, SE1/SE2/SE3 with priority) decides what is audible.
I played the loop on the ROM (register-poke probe `tools/audio/soundRecorder.py`, evidence `chick/`) and compared its per-frame RMS to `player.ts`'s model of the
same preemption (`chickModel.py`): within about 1% RMS per frame; the only difference is a -20 dB pulse in the tail after the last quack.

### 5.2 The format path on an iPhone

`player.ts` picks Ogg unless `canPlayType('audio/ogg; codecs="vorbis"')` is empty, then AAC (`src/assets/gen/audio/aac/*.m4a`, AAC-LC 56 kbps at
32 kHz for SEs) with a per-file `leadSamples` bias to skip the decoder delay. `docs/aud245-audio-player.md` says Safari/CoreAudio is unverified, and it still is.
Chromium's `decodeAudioData` of the Ogg/AAC twins (`aacDecode.mjs`, `aacCompare.py`, louder channel, lag by cross-correlation):

| stem | manifest lead (32 kHz) | measured lag (44.1 kHz) | SNR vs Ogg | AAC tail past the Ogg |
|---|---|---|---|---|
| se-176-panp63 (chick, right) | 306 | 422 (= 306 x 44.1/32) | 14.4 dB | 2990 samples, rms 0.0003 |
| se-176-panm63 (chick, left) | 306 | 422 | 9.1 dB | 0 |
| se-184-panp63 (Confusion move) | 306 | 422 | 10.8 dB | 0 |
| se-013-panp63 (EFFECTIVE) | 0 | 0 | 10.1 dB | 2656 samples, rms 0.00007 |
| se-207-panp63 (control) | 0 | 0 | 9.1 dB | 0 |

- **Timing**: the lag equals the manifest's bias in every file, so in a decoder that honours the MP4 edit list as Chromium does, the AAC starts on time. The
  two lead values (229 files with edit-list `media_time` 718 / lead 306; 150 with 1024 / lead 0) come from the encoder's edit list; the player's bias is
  correct for both. If CoreAudio trims differently the chick would shift by at most 9.6 ms (306 samples at 32 kHz): not the "seemed off" Kyle describes.
- **Tails**: the AAC twin of some files decodes longer than the Ogg, but near silent (-43 dB and below re the clip's RMS); the player bounds playback by `lengthSamples`, so it is cut off.
- **Quality**: SNR vs the Ogg is 9-14 dB across all five (which includes the control, se-207, so it is the 56 kbps SE bitrate in general, not the chick). Short, bright quacks, six in a row, are
  where coding noise would be audible. This is the best candidate for "off", but it is a bitrate/asset choice, not a testable player bug, and I cannot hear Safari.
- Unexplained: Chromium's Ogg length for se-176-panp63 and se-184 is 256 samples (9.6 ms at 26,758 Hz) shorter than the manifest's `lengthSamples`
  (10,602 vs 10,858; 23,509 vs 23,766), while se-013 and se-207 match to a sample. The tail it clips is near silent and the player bounds by the manifest, so I left it.
- `se-13` is stored as `se-013-*` (an earlier decode with the unpadded stem failed with an EncodingError because the file did not exist; not a bad m4a).

## 6. What would settle it

A listening test of `aac/se-176-panp63.m4a` vs `se-176-panp63.ogg` on a real iPhone (or iOS Simulator with CoreAudio), or a build of the SE twins at
a higher bitrate (e.g. 96 kbps) for A/B. Not done here (audio assets are out of this step's scope and Safari is not available).

## Evidence

`.integration/evidence/cfs1/` (gitignored): `catch/`, `catch-head/` (catcher runs), `table.md`, `build-moments.txt`, `head-moments.txt`, `chick/`, `aacDecode.json`, `aacCompare.json`.
