# pty1: the party menu takes input on the ROM's frames (open, return to the action menu, return from SUMMARY, forced replacement)

Found by rpa11 (`docs/parity-mac/round-replay.md`, "The party menu from the action menu"): four input-frame differences between the ROM and the engine in the party menu, all presentation / input timing. LCG draws are 0 on both sides while the menu waits, so the battle RNG is untouched; the rule is the same in Scene ON and OFF.

## Gates (ROM frame vs engine, before -> now)

| finding | ROM | engine before | engine now |
|---|---|---|---|
| (a) A on POKEMON -> the list's first accepted press | A+67 (n = 62, 64, 66 ignored) | A+63 | A+67 |
| (b) B / CANCEL on the list -> action menu's first key | 78 | 79 | 78 |
| (c) B on SUMMARY -> the party list's first key | b+69 (56, 62, 68 ignored) | b+54 | b+69 |
| B10 (a) forced replacement menu: first press | cursor first moves at 646 (lab) | 641 | 645 (the app shows a cursor move one frame early, a systematic 1) |
| B10 (c) forced replacement, B on SUMMARY: first key | 857 | 856 | 856 (same systematic 1) |
| (d) A on a mon / B out of its window: next input | 3 | 2 | unchanged (lag-frame class, see below) |

## Cause (C)

- (a), (c), B10: the list's task takes keys only under `!gPaletteFade.active` (`src/party_menu.c:1261`, `:2740`). `gPaletteFade.active` outlives the visible fade by about 4 passes (`IsSoftwarePaletteFadeFinishing`, `src/palette.c:807-828`). The engine's `PARTY_SELECT_OPEN_TOTAL_FRAMES` came from the screen's timeline, so it opened its gate when the fade looked finished.
- (c): closing SUMMARY runs `CB2_ReturnToPartyMenuFromSummaryScreen`, which rebuilds the list through `InitPartyMenu` (`party_menu.c:2790-2795`) behind a black screen and fades in again under the same gate: black hold 32 ticks (was 20), then the 4-pass finish.
- (b): the same one-frame family as bfx1 (`docs/bfx1-bag-run-input-frame.md`): the tick that restores the action menu also takes a key (`HandleChooseActionAfterDma3`, `src/battle_controller_player.c:2565`).

## Fixes

- `src/engine/battlePartySelect.ts`: `PARTY_SELECT_OPEN_INPUT_FRAMES = PARTY_SELECT_OPEN_TOTAL_FRAMES + SUMMARY_FADE_FINISH_TICKS` (66, presses read from tick 66); `summaryReturnLock` holds keys `SUMMARY_FADE_FINISH_TICKS - 1` ticks after the SUMMARY hand-back.
- `src/engine/summaryScreen.ts`: `SUMMARY_PARTY_RETURN_BLACK_HOLD_TICKS = 32` for `returnTarget === "battleParty"` (the draft's 20 and the factory swap's 25 are unchanged); `battlePartySummaryRender.ts` uses it for the exit black hold.
- `src/engine/battleCommandPresentation.ts` / `factoryRoundBattleOrchestrator.ts`: the cancel-restoring tick takes the keys (`takeCommandKeys`).
- B10 (forced menu, `src/engine/partySelect.ts`): `PARTY_LIST_INPUT_ELAPSED = PARTY_ENTRY_SETTLED_START + SUMMARY_FADE_FINISH_TICKS` (84) and the same `summaryReturnLock`. The ROM lab proved both gates (rpa0 row B10), so both were fixed.
- Observers: `tools/integration/battleActionEngine.ts`, `soundCensusRomReplay.ts` read the new frames.

## Class (d), left unfixed

After A on a mon and after B out of its window the ROM's next input is 3 frames, the engine's 2. Proof (rpa11 `lag/`): the ROM skips `ReadKeys` on a lag frame, so a press / release / press inside three frames is no new edge. The engine has no lag frames and a person cannot produce that sequence. Not a rule to implement.

## Tests that fail without each fix (Tier 1)

`tests/pty1PartyMenuInput.test.ts` (a, b, c; B10 a, c). Compare traces (Tier 2, `npm run compare`): `tools/compare/traces/pty1-party-summary-exit-on.json`, `pty1-forced-party-mash-on.json`, `pty1-forced-summary-exit-on.json`.

## Proof

- rpa11's 60-run batch re-run (8 OFF T0, 2 ON, 2 T1 per action): every row matches except (d) and the known turn-1 ignored first press (`ROM_REPLAY_ACTION_FIRST_DELAY`); a few 1-frame ROM jitters (lag frames) are recorded in the cmp.json rows. Evidence `.integration/evidence/pty1/batch`.
- Census seeds 0..199 in both scenes vs `census-final/{on,off}-19b62b2a5`: the flat events digests are identical everywhere; only two Scene ON seeds (30, 136) moved a foe SING move-animation lead (-13 / -3), a frame-phase effect of the later replacement press.
- `compare:differential` on party / switch traces vs `5ae191219d`: only the three new pty1 traces move.
- Residual: in the lab party the ROM's forced-menu black hold after SUMMARY reads 31 against the app's 32 (fade-in visible 835 vs 836); the cause is not isolated, a real 3-mon party presumably gives 32.

## Tests that moved with the change (not engine bugs)

- Pinned to the new frames: `ais3PlayerRecallFrames` compares at the scripted player's +4 shift (all 25 frames byte-identical at that shift); `dsr1DraftSummaryReturn` pins the battle party's 32-tick hold.
- Seeded bots press later, so their games moved; same criteria, new seeds (scans in each test's comment): `flow1MenuCursorsAndLockedSwitchRecall` (seed 82's pair now MASQUERAIN -> PHANPY), `hit1MoveHitTiming` (36 -> 42), `factoryLibrary` (player 4 -> 0), `lbrd` (WIN_TWO 16 -> 32, retire / loss 3), `pic3DrawnFieldCheck` (2 -> 0). The generated-command replays and `liveMoveAnimationPalette` wait for `PARTY_SELECT_OPEN_INPUT_FRAMES` instead of the literal 62.
- pty1b re-pinned the three left red, same criteria, scans in each test's comment (evidence `.integration/evidence/pty1b/`):
  - `rc1ResultHold` WIN_SEED 3 -> 28: the lowest of seeds 0..40 that passes all nine cases in both scenes (28, 32, 33, 37; seeds 1, 4, 9, 10, 14, 17, 24, 36, 39, 40 pass Scene OFF only).
  - `sst1SandstormContinues` seed 26 -> 4: the lowest of seeds 1..49 with at least 5 sandstorm end turns and both print timings (+258 / +264) in the first five; every turn is still SE +88 and print +258 or +264. The timing order pin is now [258, 258, 264, 264, 258].
  - `randomRoundSoak` (five cases, not seven: two assertions share a test): strong-route seed 21 frames 40_411 -> 40_419 and renderCalls 2_829 -> 2_828 (same battle 7, turn 5, seven wins, diagnostics); Baton Pass seed 14 -> 1 (`batonPassSearch.ts --seeds 0:40`: candidates 1, 4, 32, 37); "full" seed 0 73_606 / battle 4 / depth 3 / turn 15 (was 29_574 / 2 / 1 / 5) and seed 1 27_078 / 2 / 1 / 5 (was 72_031 / 4 / 3 / 21), both new games of the exploring policy, still OK and roundLost; "vanilla" frames only, seed 0 9_292 -> 9_300 and seed 1 9_344 -> 9_352; the #104 chain seed 3 -> 14 (`--policy winning --max-rounds 3 --seeds 0:50`: 14, 24, 28, 32, 33, 37, 40 chain two round wins).
- Final gates (tree `workspace` after `git merge master`; master brought no `src/` change): importers of pty1's six `src/` files 1037 files / 42 batches, 0 failed; `npm run test:gate` 361 files / 2859 tests passed; `npm run typecheck` 0.
- Soaks (the 60-seed runs need about 95-160 s per seed, so about 30 min per policy at `--parallel 3`; the 120-minute session could not hold both): `--policy winning` seeds 0..18, 20..26 and 40..44 (31 seeds): OK 31, CRASH 0, HANG 0 (all reach the 1,000,000-frame budget while progressing); `--policy winning-swap` seeds 0..11: OK 12, CRASH 0, HANG 0. Seeds 19, 27..39 and 45..59 (winning) and 12..59 (winning-swap) are NOT run; the supervisor owes those.
