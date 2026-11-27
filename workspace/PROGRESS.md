# Progress ledger

Newest entry on top. Keep only ~3 entries here; archive the rest to
`docs/archive/PROGRESS-archive.md`. Every entry: State / Did / Next / Notes.

---

## 2026-11-27 — eqk1 (worker, ts lane, main tree): Earthquake -5 after a Dig charge: a later action's body after an unprinted charge turn gets the 7 - L body sound clock; lab fsc1-dig-eq 5 -> 0, T2Y / T2Z / T2 ON -5 / -10 / -5

- **State:** commits `511f35ba7` (Dig charge) + `64badd656` (wake-up / in-love head) on master (base `4f0a7fa3e`), not pushed; ON mass T2 1875 -> 1854, T2X 1461 -> 1451, T2Y 1156 -> 1133, T2Z 1743 -> 1701. Census 0..199 both scenes eventsDigest identical; 273 importer tests, typecheck green.
- **Did:** `laterActionAfterUnprintedBody` in `battleResolutionPresentation.ts`. Doc: `docs/aud251-s11-scoreboard-refresh.md` "eqk1".
- **Next:** the other -4 heads (T2Z / T2W, not wake-up / in-love; needs a probe), Razor Wind pre-box pause (chb3 gate).

## 2026-11-27 — ohs1 (worker, ts lane, main tree): Overheat's four SE 147 rows were -3 because each flame creation step overruns VBlank; lab mass 14 -> 2, T2X ON 1485 -> 1461, T2Z ON 1795 -> 1743

- **State:** commit `1d552d832` on master (base `75cda97b8`), not pushed. Census 0..199 both scenes eventsDigest identical; T2 / T2Y / T2W unchanged, 0 missing / 0 extra everywhere.
- **Did:** `OVERHEAT_FLAME_STEP_LAG` in `extract-anim-sound-timing.ts` (variant 358 only), `tests/aud242eMoveAnimSounds.test.ts` Overheat delta 0. Doc: `docs/aud251-s11-scoreboard-refresh.md` "ohs1".
- **Next:** Razor Wind Scene ON box -4 (the E - 2 pre-box pause, chb3 owns it; not landed here); the +1 / -1 after the Overheat hit.
- **Notes:** evidence `.integration/evidence/ohs1/`; measured T2W base is ON 2733 / OFF 228, not bbk1's 3,558 / 238.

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
