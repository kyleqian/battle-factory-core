# Progress ledger

Newest entry on top. Keep only ~3 entries here; archive the rest to
`docs/archive/PROGRESS-archive.md`. Every entry: State / Did / Next / Notes.

---

## 2026-11-27 — bbk1 (worker, ts lane, main tree): a no-effect Brick Break's used print holds to the not-affected print; the no-moves box's hold drops to 2 when the other side acts first; T2W ON 4,150 -> 3,558, OFF 262 -> 238

- **State:** commits `91dd85a0e` (Goal 1) and `b8f53f634` (Goal 2) on master, not pushed. Census 0..199 both scenes eventsDigest identical; T2 / T2X / T2Y / T2Z unchanged, 0 missing / 0 extra everywhere. Typecheck, test:gate (2851), build green.
- **Did:** `sourcePauseUsedMoveHoldFrames` scan 12 -> 13 (Pausex20 path); `NO_MOVES_OTHER_FIRST_ACTION_HOLD_FRAMES` = 2 via `struggleOpensResolution` (s2440 d57..d63). Labs `bbk1-bb-*` / `bbk1-att-st-*`. Doc: `docs/aud251-s11-scoreboard-refresh.md` "bbk1".
- **Next:** a real no-moves Struggle lab with a foe-first non-Struggle action; the ~-4..-6 recoil-print early end in s2440's subbed case (d65..d71); s1397 / Overheat; Truant (trt1).
- **Notes:** `tests/liveSpriteOrderHost.test.ts` fails 2 tests on base 18c2c7632 too (not this step's).

---

## 2026-11-27 — rcg1 (worker, ts lane, main tree): a Struggle second action's action-transition pause survives the recoiler's game-stat-increment; T2W ON 5,231 -> 4,716, OFF 418 -> 262

- **State:** commit `2d5eed261` on master, not pushed. Census 0..199 both scenes eventsDigest identical; T2 / T2X / T2Y / T2Z unchanged; 46 labs unchanged except `rcg1-st-st-foe-first` (ON 106 -> 12, OFF 16 -> 2). Typecheck, test:gate, build green.
- **Did:** `actionTransitionPauseFrames` skips the no-draw `incrementgamestat GAME_STAT_USED_STRUGGLE` event (EffectRecoil). Doc: `docs/aud251-s11-scoreboard-refresh.md` "rcg1".
- **Next:** s3762 d24 Brick Break then Shadow Ball (probed, recipe note in tools/integration/rcg1); the ~-4..-6 recoil-print early end in s2440's subbed case; lfh1 / chb1 helpers.
- **Notes:** evidence `.integration/evidence/rcg1/`.

## 2026-11-27 — jyx1 (worker, ts lane, main tree): Scene ON animation sounds of a subbed attacker now follow the SUBSTITUTE_TO_MON swap-in; T2W ON 12,182 -> 5,231

- **State:** commit `633e87024` on master (`ca0406fe6` base), not pushed. Census 0..199 both scenes eventsDigest identical; T2 / T2X / T2Y / T2Z ON and T2W OFF unchanged; 14 labs unchanged except the new `jyx1-jynx-doll-player-on` (602 -> 43). Evidence `.integration/evidence/jyx1/`.
- **Did:** `liveMoveSourceAge` returns `swapInRows` (substituteSwapScriptRows + 1 when the attacker is subbed) and `emitMoveAnimSounds` shifts its script-SE clock by it (s2440's foe Jynx Dream Eater / Lovely Kiss / Struggle were 39-43 rows early). Play change: those SEs sound later, as in the ROM. Doc: `docs/aud251-s11-scoreboard-refresh.md` "jyx1" (t2w1 Next item 2 marked LANDED).
- **Next:** the s2440 Struggle second-action start (ON -22 / -17 / -9, OFF -18 / -10: the 18-row ROM gap after a recoil / failed-print tail), then t2w1 Next item 1 (Leftovers heal lead).

---
