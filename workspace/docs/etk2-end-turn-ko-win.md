# etk2: a win by an end-of-turn KO of the foe's last Pokemon

Outcome: **engine fix** (`c66d718a7`). A win by poison / Toxic, Leech Seed, sandstorm (hail, burn, Curse, Nightmare take the same paths) printed "Player defeated" about 24 frames early in both scenes. The engine now waits for the caller script's rows to `end2` after the last "fainted!" box releases, then the shared win rows. etk1's open item (B) is closed.

## Labs (tools/integration/etk2Labs.py -> tools/battle-lab/etk2-<case>-{on,off}.json)

Shedinja (HP 1) is the foe, so any end-of-turn tick kills it; the player is three Rattata (Splash / Toxic / Leech Seed / Seismic Toss) pressing A every 18 frames (2 on, 16 off), so no menu navigation is needed. The foe has three, so the lab reaches the last one by itself.

- `sand`: foe Sandstorm x3, the tick kills Shedinja one per turn (230 presses in OFF, 420 in ON, which is longer).
- `psn`: player Toxic, lab seed 2 (every Toxic lands on its first cast); the engine needs `--engine-seed 0` for the same accuracy rolls.
- `leech`: player Leech Seed, lab seed 2.
- `ctl`: control, a direct hit (Seismic Toss on a Lv12 Rattata) in the same spam.

Perish Song, burn, Curse: not built (source only, below).

## ROM timeline

P = the release of the last "fainted!" box (text printer state 513 -> 1). The caller script's remaining rows (`tryfaintmon` returned through `BattleScript_FaintAttacker`) then run to `end2`, `HandleEndTurn_BattleWon` -> `BattleScript_FrontierTrainerBattleWon` (`playbgm`, then 4 rows) -> the win `printstring`. The win printstring executes at P + 22 + k and its first glyph is one frame later; the victory BGM is 4 rows before it (P + 20 / P + 22 in the labs). A direct hit has no caller rows left: that is wtl1's P + 26 and the two draw-nothing hold runs (5 / 19).

k = the caller script's rows left to `end2` (battle_scripts.s): `BattleScript_DoTurnDmg` (poison, burn, curse, nightmare) 2, `BattleScript_LeechSeedTurnPrintAndUpdateHp` 2, `BattleScript_DamagingWeatherLoop` (sandstorm, hail) 4, `BattleScript_PerishSongTakesLife` 1 (source only).

## Rule

`END_TURN_WIN_TAIL_BASE_ROWS = 22`, `END_TURN_WIN_SCRIPT_ROWS` (above). In `battleResolutionPresentation.ts`, before a `STRINGID_PLAYERDEFEATEDTRAINER1` message that directly follows the `STRINGID_ATTACKERFAINTED` of a `BattleScript_FaintAttacker` run whose caller `sourceLabel` is in that table, the presentation inserts a draw-nothing `move-animation` (`endTurnWinHold`, `minimumFrames` = 22 + k, `actionTransition` in Scene ON). `victoryBgmAnchor` (`battleEndSounds.ts`) times the BGM from the same hold: hold - 4 after the faint release instead of VICTORY_BGM_AFTER_FAINT_DISMISS (22). No battle rule, damage, RNG or event order changes.

## Numbers (frames; faint print = first glyph of the last "fainted!", def = first glyph of "Player defeated")

faint -> def (ROM / engine before / engine after; the ENG - ROM gap) and the lose text after def (ROM / engine after):

| lab | ROM | before | after | gap before -> after | lose text after def |
|---|---|---|---|---|---|
| sand OFF | +51 | +25 | +51 | -26 -> 0 | +101 / +101 |
| psn OFF | +49 | +25 | +49 | -24 -> 0 | +103 / +103 |
| leech OFF | +49 | +25 | +49 | -24 -> 0 | +103 / +103 |
| ctl OFF (direct hit) | +60 | +60 | +60 | 0 -> 0 | +101 / +101 |
| sand ON | +51 | +25 | +51 | -26 -> 0 | +101 / +101 |
| psn ON | +54 | +30 | +54 | -24 -> 0 | +103 / +103 (engine seed 0) |
| leech ON | +58 | +34 | +58 | -24 -> 0 | (not in the table) |
| ctl ON (direct hit) | +61 | +61 | +61 | 0 -> 0 | +101 / +101 |

The engine's lose text used to come 10-12 frames early after def (+91 / +91 vs ROM +101 / +103) because the whole tail was 24 frames early; that is gone too. Victory BGM (Scene OFF, sound rows, bgm 412): ROM = engine in the sand lab (3227 / 3227, 4 rows before the print); in psn / leech the BGM keeps the same constant ROM - engine offset as the print (-36, below). Scene ON's labCompare tables carry `se` rows only (no BGM rows), so the ON BGM is pinned by the print gap and the 4-row rule, not measured against the ROM.

The psn / leech OFF labs sit a constant 36 frames (psn, leech) before the ROM from the press phase of an earlier message (the same offset on the faint print, before and after this fix); ctl OFF sits 18 before. Those are other timing families, not this step. Gap 0 is the comparison that counts: the tail from the faint print on is exact.

## Accepted press (k-1 / k compare traces, tools/compare/traces/etk2-*-p<frame>.json, tools/integration/etk2Traces.py)

The first A "Player defeated" takes (engine: tools/integration/etk2Accept.ts): sand OFF frame 3265 (print 3231, first glyph + 34), sand ON 4453 (print 4419), ctl ON 2257 (print 2223). The pair p = k - 1 / k, replayed against the ROM, matches 3/3 frames in both traces of each pair (the slide, the lose text first glyph at p + 55, the box idle for the ignored press), so the ROM takes the press on the same frame as the engine (k - 1 ignored, k starts the trainer slide and the lose text at p + 55 = ROM). ctl OFF and the psn / leech labs are not bracketed this way: their engine frames sit 18 / 36 frames before the ROM's (earlier press phase), so one absolute press cannot bracket both; their lose-text offset after the print (table) carries the same fact at press granularity (18). `appStage.romTrainer` (new, opt-in, tools/compare/appTrace.ts) stages the lab's `challengeNum` for these traces; without it the generic lab stage is ~35 frames early at the AI-choice wait.

## Census 0..199, both scenes (f4a7c5c8a vs c66d718a7)

`rst197CensusDelta.py --digest --sound`: flat events identical 200/200 and segmentation identical 200/200 in both scenes (presentation timing only). 190 of 200 battles are command-identical; 10 battles (seeds 34, 80, 94, 97, 136, 147, 150, 161, 165, 179) gain one inserted pause command before the win print, the same 10 in both scenes: 24 rows in nine (poison / Leech Seed: DoTurnDmg / Leech Seed) and 23 in seed 34 (Perish Song: the first census battle that ends on one). Those are the battles whose last foe dies at the end of the turn; their later commands and the sound digest move by the inserted frames only. No sandstorm in the census.

## Tests and checks

- `tests/etk2EndTurnWinTail.test.ts` (Tier 1; fails without the fix: the gaps are 25 / 30 / 34): constants, and the eight labs' faint -> def gaps (both scenes) plus the BGM 4 rows before the print (OFF).
- `tests/wtl1WinTailTiming.test.ts`, `tests/fnt1FaintedBoxClear.test.ts`, `tests/lha1VictoryBgmLowHpAlarm.test.ts`, `tests/parityMacRoundReplayFixtures.test.ts`: pass.
- Importers of `battleResolutionPresentation.ts` and `battleEndSounds.ts`: 902 test files in 37 batches. 35 batches passed at once; two failed on soak pins that moved by outcome, not only in frames (the soak player's presses land on new phases after the end-of-turn win tail's 24 frames): `tests/lbrd.test.ts` (WIN_TWO_SEED 13 -> 10 and WIN_THEN_LOSE_SEED 2 -> 10, scan 0..11: only 10 passes all 15; RETIRE_SEED keeps 0) and `tests/randomRoundSoak.test.ts` (the carry-14 chain seed 19 -> 2, scan 0..29: 2 and 17 chain two round wins). Both re-pinned (commits `2f44e297a`, `f9394f1b7`); the 50 files of the two failed batches then pass (470 tests).
- `npm run typecheck`: clean. `npm run test:gate`: 361 files / 2851 tests pass.

## What stays open

- Perish Song, burn, Curse, hail: rows from the source (k = 1 / 2 / 2 / 4) and one census battle, no lab.
- The psn / leech / ctl-OFF constant offsets above.

## etk3: the other end-of-turn KOs (hail, burn, Perish Song, Wrap, Future Sight)

Outcome: **one engine fix** (`42f54ebc5`, Future Sight) and pins for four cases that already matched after etk2. Labs: `tools/integration/etk3Labs.py` -> `tools/battle-lab/etk3-<case>-{on,off}.json` (same shape as etk2: three Rattata A-spamming, a foe party whose last Pokemon dies at the end of the turn). Scratch tools: `etk3SeedScan.sh` (ROM-only seed scan, first frame of each script label), `etk3Win.ts` (engine faint / win frames per engine seed), `etk3Events.ts` (the segment's events and commands before the win).

- `hail`: player Hail, three Shedinja foes (hail kills one per turn). `burn`: Will-O-Wisp on Shedinja, lab seed 2 / engine seed 0 (same accuracy rolls). `perish`: Perish Song vs Rattata L10 x2 (killed by Seismic Toss) and a last Shedinja; three Shedinja never reach count 0 because the Factory AI switches at count 1, and Voltorb (Soundproof) skips the move. `fsight`: Future Sight, the hit KOs the last foe (engine seeds 4 / 6 only reach it).
- `wrap15s0`: Wrap (35) vs three Rattata L15 (Shedinja is immune to Wrap), lab seed 0; the last foe dies on a Wrap tick (ROM labels `BattleScript_WrapTurnDmg` -> `BattleScript_DoTurnDmg` -> `BattleScript_FaintAttacker`). No engine seed in 0..31 reproduces its seven hp changes, so the engine cannot be compared hit for hit; the compare below is the release -> win tail.

### Numbers (frames; faint print -> first glyph of "Player defeated"; ROM / engine before / after)

| lab | ROM | before | after |
|---|---|---|---|
| hail OFF | 57 | 31 (etk2 `c66d718a7^`) | 57 |
| hail ON | 49 | 23 | 49 |
| perish OFF | 47 | 24 | 47 |
| perish ON | 47 | 24 | 47 |
| burn OFF (engine seed 0) | 50 | 26 | 50 |
| burn ON (engine seed 0) | 46 | 22 | 46 |
| fsight OFF (engine seed 4) | 57 | 28 | 57 |
| fsight ON (engine seed 4) | 59 | 29 | 58 |
| wrap OFF (engine seed 0) | 58 | 26 | 50 |

hail, burn and Perish Song were etk2's "source only" cases: etk2's rule already matched them (the "before" column is the engine at `c66d718a7^`, before etk2, measured with `etk3Win.ts` on a git-archive copy; the fsight before is the engine at `741bb02e8`). The victory BGM is 4 rows before the print in the OFF labs (pinned).

- **fsight (the fix).** The hit's KO runs `BattleScript_DoFutureAttackHit` -> `BattleScript_FaintTarget` (`STRINGID_TARGETFAINTED`, not ATTACKERFAINTED), then `checkteamslost` and `FutureAttackEnd`'s rows (ROM rows +0, +6, +9, +0xf, +0x12, +0x18): k = 7. The engine had no hold for this caller (28 / 29 frames early). `endTurnWinHoldFrames` now accepts either faint message and `END_TURN_WIN_SCRIPT_ROWS.BattleScript_DoFutureAttackHit = 7`. ON: the engine's win print is on the ROM frame (6330); the engine's faint print is 1 frame late (the hit SE 13 is +1 upstream), so its gap is 58 against the ROM's 59. That +1 is upstream, not the tail.
- **wrap (a pin).** ROM gap 58 against the engine's 50 is the press phase: the last "fainted!" box released 8 frames later in the ROM (the faint print -> `DoTurnDmg+0x14` is 38 rows there against burn's 30). Release -> win print is 20 rows in both (`DoTurnDmg+0x14` 3118 -> `FrontierTrainerBattleWon+0x1f` 3138; burn 2398 -> 2418). The engine's caller `sourceLabel` is `BattleScript_DoTurnDmg` and the inserted hold is 24 = 22 + 2.
- **Curse and Nightmare: not labbed.** Both `goto BattleScript_DoTurnDmg` in `data/battle_scripts_1.s` (CurseTurnDmg, NightmareTurnDmg), the same as Wrap and burn, so the tail after the release is the measured k = 2. A lab needs the user's half-HP payment (Curse) or a sleeping target (Nightmare) with no menu navigation; not worth the time here. Fire Spin is the Wrap path (`BattleScript_WrapTurnDmg`) with another message.

### Tests and checks

- `tests/etk3EndTurnWinTail.test.ts` (Tier 1): the k = 7 constant, and the gap table above for fsight, hail, perish, burn (both scenes) and wrap (OFF) with the BGM rule. The two fsight cases fail without the fix (gap 28 / 29). `tests/etk2EndTurnWinTail.test.ts`'s row-table pin now includes `DoFutureAttackHit: 7`.
- Census 0..199, both scenes (`741bb02e8` vs `42f54ebc5`, `rst197CensusDelta.py --digest --sound`): flat events 200/200 identical, segmentation 200/200 identical, sound digest unchanged, commands 200 battles identical / 0 changed (62,479 commands OFF, 63,877 ON). No census battle ends on a Future Sight hit, so no command timing moved.
- `tests/parityMacRoundReplayFixtures.test.ts`, `tests/etk2EndTurnWinTail.test.ts`, `tests/wtl1WinTailTiming.test.ts`, `tests/fnt1FaintedBoxClear.test.ts`, `tests/lha1VictoryBgmLowHpAlarm.test.ts`: pass.
