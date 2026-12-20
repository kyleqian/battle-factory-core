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
- Not re-pinned (the code-change cutoff passed): `randomRoundSoak` (7 cases), `rc1ResultHold` (2 Scene ON cases) and `sst1SandstormContinues` (seed 26, 4 of 5 turns) fail the same way (seeded soak trajectories moved); each needs a seed scan.
