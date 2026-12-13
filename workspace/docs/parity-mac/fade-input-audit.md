# fla1: first-input audit of the out-of-battle screens (after a fade or a rebuild)

Follow-up of dsr1 (`draft-summary-return.md`): back from the rental screen's SUMMARY the engine read keys 4 frames before the ROM, because
the ROM waits for `!gPaletteFade.active`. Outside battle every frame draws one VBlank `Random()` (`round-replay.md`, "Between the battles"), so
a screen that opens its input early or late moves every later draw. This audit lists every out-of-battle place where the engine hands input
back after a fade or a screen rebuild and compares the first advance that takes a key with the ROM's. In-battle screens are out of scope.

## Method

"First taken" k is counted from the press that starts the place (advance 0, the trigger) to the first advance k >= 1 whose probe press changes the
state. Both sides use this one convention (`tools/integration/swapScreenFrames.ts`, `draftSummaryFrames.ts`).

- **ROM (key-poll)**: `.integration/evidence/fla1/draftGates.py` (rental screen: replays a scripted prefix from `new_session`) and `swapGates.py` (swap
  screen: replays the recorded `battle1-swapyes-a` script to the swap prompt, 29600 frames, then branches from save states). For each k a probe button is
  pressed alone at advance k; the place's RAM signature (main callback, task list with their `data[0]`, the screen struct's first fields, `monPicAnimating`)
  is compared with the no-press run at the same advance. The smallest k that differs is "taken". Calibration: rental slot A to DOWN gives 25 on both sides.
  Run with `nice -n 10`, one ROM job at a time, Battle Scene on and off for the rental places (identical).
- **Lag-frame spread**: each ROM number was re-measured with the dwell before the trigger varied (menu open for 45..90 frames, other slots 0..5, a held trigger
  for 1..6 frames, a prior DOWN/UP walk, the swap popup held 7 / 19 / 31 frames). Every place gave one number, spread 0.
- **Engine**: `engineGates.ts`, `engSwap.ts`, `engSum.ts` (the same probes on `tick`), and the Tier-1 tests below.

## The table

"Engine before" is the tree at 1d64a25f8. Spread is the ROM's own variation over the dwell variants above.

| # | Place | ROM first input | ROM spread | Engine before | Engine now | Verdict |
|---|---|---|---|---|---|---|
| R1 | rental screen, first open (A at the title-to-draft) | 0 | 0 | 0 | 0 | match |
| R2 | rental slot A to the option menu (DOWN probe) | 25 | 0 | 25 | 25 | match (calibration) |
| R3 | menu B (close, no change), probe RIGHT | **19** | 0 (19 on 13 variants, Scene on and off) | 20 | **19** | rule, fixed (`fla1` commit 1) |
| R3b | menu OTHERS / cursor walk then B (no selection change), probe RIGHT | **19** | 0 | 20 | **19** | rule, fixed (same commit) |
| R4 | menu RENT (A on RENT), probe RIGHT / A | 20 | 0 | 20 | 20 | match |
| R5 | menu DESELECT (A on DESELECT), probe RIGHT | 20 | 0 | 20 | 20 | match |
| R6 | third rent (A, probe DOWN / B) | 45 | 0 | 45 | 45 | match |
| R7 | rent YES/NO box, B or NO, probe RIGHT | 20 | 0 | 20 | 20 | match |
| R8 | rental SUMMARY: A on SUMMARY to B / RIGHT (page) / DOWN (mon change) | 63 / 63 / 63 | 0 | 63 / 63 / 63 | 63 / 63 / 63 | match (page and mon changes use the open gate) |
| R9 | rental SUMMARY back to the menu (B to the first key) | 57 | 0 (10 of 12 views, 233 draws; dsr1) | 53 | 57 | rule, fixed by dsr1 |
| R10 | final draft YES/NO (sps1): third rent's A to the first DOWN / B; the ROM's box is drawn after 44 advances with yesNoCursorPos 0 | 45 / 45 | 0 (dwell 45 / 60 / 90, Scene on and off; the task is alive from advance 1, `data[0]` 10, and takes keys from `data[0]` 5) | 45 / 45, box shown 45, cursor 0 | 45 / 45 | match (the frame catcher's extra SE_SELECT at fcs2 t9047, fcs3 t9416, fcs4 t9916 was the driver: it read the stale cursor of the earlier YES/NO before the box was drawn) |
| R11 | rental / swap SUMMARY, B (or A) on the first input advance (A + 63, or + 43 after a summary return) | SE_SELECT only: no cry, duck, stop or restore (the ROM's B runs before the sprite callback that plays the cry) | 0 (draft, Scene on and off; swap, Scene on and off) | same (aud240b `screenSounds.ts` close rule) | same | match (the catcher's cry / duck / stop rows at fcs3 t9605, fcs4 t9823, t9965 were the driver, which pressed the engine's late B from the ROM's early task anchor) |
| R11b | the same SUMMARY, B one advance later (A + 64) | duck, cry (A + 63), SE_SELECT (A + 64), stop and restore duck at B + 22 | 0 | same | same | match |
| S1 | swap screen opened (swap prompt YES to the first A / RIGHT / B) | **64** | 0 | 99 | **64** | rule, fixed (commit 2) |
| S2 | swap picker A (option popup) to DOWN | 58 | 0 | 58 | 58 | match |
| S3 | popup SWAP, A to the beaten trainer's list (RIGHT probe) | **134** | 0 (7 / 19 / 31-frame dwell) | 133 | **134** | rule, fixed (commit 3); srt1 had it as "seen, not fixed" |
| S4 | beaten trainer's list, A to the accept prompt (DOWN) | 64 | 0 | 64 | 64 | match |
| S5 | beaten trainer's list B to the quit prompt (A) | 42 | 0 | 42 | 42 | match |
| S6 | player's list B to the quit prompt (A) | 36 | 0 | 36 | 36 | match |
| S7 | accept prompt B back to the beaten trainer's list (RIGHT) | **68** | 0 | 67 | **68** | rule, fixed (commit 3) |
| S8 | accept prompt YES to the first A in the field | 121 (field, not a screen rebuild) | - | not comparable (the engine hands over to the room) | - | not measured as a gate; the room after a swap is `rsw1`'s (hold black 13, box on the 14th..) |
| S9 | option popup B back to the player's list (RIGHT) | 56 | 0 | 56 | 56 | match |
| S10 | swap screen SUMMARY: A to the first B | 63 | - | 63 | 63 | match (rwr2: 8 applied rounds MATCH) |
| S11 | swap screen SUMMARY back to the popup (B to the first key) | 42 | - | 42 | 42 | match (rwr2, srt1) |
| S12 | same-species refusal: A to the text's first A | 25 in 8 of 9 rounds, 24 in 1 | 1 | 24 | 24 | D4-class: a 1-frame spread; the engine sits at the lower value |
| S13 | same-species refusal: dismissing A to the list's first key | **23** | 0 (9 of 9 rounds) | 24 | **23** | rule, fixed (commit 4); not reachable in a real round (`:stage` only) |
| S14 | swap screen: player's list, B / DOWN+A to the quit prompt NO, then the first RIGHT (`quitReturn`) | **39** | 0 (Scene on and off, 3 dwells) | 38 | **39** | rule, fixed (fla2 commit 1) |
| S15 | swap screen: beaten trainer's list, quit prompt NO, first RIGHT | **50** | 0 | 49 | **50** | rule, fixed (same commit) |
| S16 | `playerSwitch` (A on the player's side, first RIGHT / A) | 110 | 0 | 110 | 110 | match |
| S17 | swap-screen option popup B / RECHOOSE A back to the list; RECHOOSE after a SUMMARY | 56 / 56 / 56 | 0 | 56 | 56 | match |
| S18 | swap screen in Scene ON (entry 64, popup 58, quit return 39 / 50, playerSwitch 110, popup 56) | same as Scene OFF | 0 (dwell 0 / 70 / 163) | - | - | match (no scene branch) |
| L1 | GO ON menu (A on GO ON, first A) | 207 | 0 (Scene on and off) | 207 | 207 | match; DOWN / B changed none of the polled state (the signature does not carry the menu cursor) |
| L1b | RECORD / RETIRE select A (A on RECORD / RETIRE) to the question's first A | **72 / 63** | 0 | 71 / 62 | **72 / 63** | rule, fixed (fla2 commit 2) |
| L1c | the question's dismiss A (NO) to the re-asked GO ON menu's first A | **44** (RECORD and RETIRE) | 0 (Scene on and off) | 43 | **44** | rule, fixed (fla2 commit 3); DOWN changed none of the polled state (cursor not in the signature) |
| L2 | swap prompt YES/NO box (A on the prompt text to the first A / B) | 70 | 0 | 70 | 70 | match |
| L3a | Lobby (loss route): record question's releasing A to the YES/NO box's first UP / A / B | **24** | 0 (5 dwell variants 64..90) | 25 | **24** | rule, fixed (fla3 fix 1) |
| L3a' | Lobby (won route, seventh win): the same | 24 | 0 (2 variants) | 24 | 24 | match |
| L3b | Lobby (loss route): NO / B choice A to the farewell's first A / B | **41** | 0 (3 variants) | 39 | **41** | rule, fixed (fla3 fix 2) |
| L3b' | Lobby (won route): the same | 41 | 0 (2 variants) | 41 | 41 | match |
| L3c | Lobby (loss route): YES choice A to the "battle was recorded" message's first A / B | **73** | 0 (3 variants) | 70 | **73** | rule, fixed (fla3 fix 2) |
| L3c' | Lobby (won route): the same | **73** | 0 (2 variants) | 74 | **73** | rule, fixed (fla3 fix 2; the lbrd2a "74" was a probe one frame late) |
| L3d | Lobby (both routes): the recorded message's dismiss A to the farewell's first A | 41 | 0 (2 variants each) | 39 (loss) / 41 (won) | 41 | loss fixed with L3b, won match |
| L3e | GO ON menu RECORD-YES (battle 1 postwin): YES A to the "battle was recorded" message's first A / B | 73 | 0 (ROM Scene off, one dwell; the compare pair is Scene on) | 73 | 73 | match (compare pair `fla3-goon-rec-save-k72/k73` 15/15 on the base) |
| L3f | GO ON menu RECORD-YES: the message's dismiss A to the re-asked GO ON menu's first A | 44 | 0 | 44 | 44 | match (same gate as L1c; `fla3-goon-rec-reask-k43/k44` 15/15) |
| L3g | brain route (Noland, REPLAY_SYMBOLS=1, challenge 5): RECORD question NO A to the re-asked AskReadyForHead menu's first A / B | 71 | 0 (dwell 100 / 130 / 170; A and B) | 71 | 71 | match: the head message is longer than the ordinary re-ask's (71 against 44) and the engine's brain re-ask already takes 71 (`fla3-brain-reask-k70/k71` 15/15 on the base) |
| L3h1 | Lobby attendant, free roam after a round (loss route, Scene off): the opening A at the attendant to the first welcome page's first A / B | 58 | 0 | 58 | 58 | match |
| L3h2 | attendant welcome pages 1 / 2 / 3 (each page's A to the next page's first A) | 32 / 56 / 63 | 0 | 32 / 56 / 63 | 32 / 56 / 63 | match (page 3's DOWN / B: 63) |
| L3h3 | welcome page 4's A to the ask menu's first key, and the ask menu's A (CHALLENGE) to the level menu's first A / B | 63 / 68 | 0 | 63 / 68 | 63 / 68 | match (DOWN at the ask menu: 68) |
| L3h4 | LV. 50 / OPEN LEVEL menu: A (LV. 50) to the save question's first A / B / DOWN | **80** | 0 (dwell 20 / 60 / 100 / 140; loss and won state) | 77 | **80** | rule, fixed (fla4 fix 10) |
| L3h5 | save question YES/NO (script `yesnobox`): YES to the save dialog's first A / B / DOWN | **41** | 0 (dwell 20 / 60 / 100 / 140; loss and won state) | 42 | **41** | rule, fixed (fla4 fix 11) |
| L3h6 | save dialog's YES/NO: YES to the overwrite question's first A / B / DOWN | **60** | 0 (dwell 60 / 100 / 105 / 150 / 200; loss and won state) | 61 | **60** | rule, fixed (fla4 fix 11) |
| L3h7 | farewell after the ask / level / save question B or NO: A to the farewell's first A | 41 | 0 (FA1..FA3) | 41 | 41 | match |
| L3h8 | farewell after the save dialog's B (FA4) / the overwrite question's B (FA5) | 41 or 42 | **1: it depends on the dwell** (FA4 loss state: 42 at dwell 60 / 80 / 90 / 120..160, 41 at 100 / 101 / 102 / 110; won state 41; FA5 loss state 42 at dwell 90 / 100 / 150 / 200, won state 41; compare trace `fla4-fa4-k41` 4/19 on the base, `fla4-fa5-k41` 19/19) | 41 | 41 | not a rule: the ROM's first-taken moves with the context, the engine's 41 is one of its two values; left alone |
| L3h9 | INFO (ask menu DOWN, A): the first explain page's first A (EX1) and the last page's A (EX9) | 73 / 63 | 0 | 73 / 63 | 73 / 63 | match (DOWN at EX9: 63) |

Fixes, one commit per place (each with a Tier-1 test that fails without it):

1. rental popup B / OTHERS close: `tests/fla1CloseInputGate.test.ts` (R3 / R3b: 19, RENT / DESELECT keep 20).
2. swap-screen entry gate 99 -> 64: `tests/fla1SwapEntryInputGate.test.ts` (S1).
3. enemy list after SWAP / accept-prompt B, one frame later: `tests/fla1SwapEntryInputGate.test.ts` (S3 134, S7 68); the engine's old 133 / 67 are in
   `tests/factorySwapPresentation.test.ts` and `tests/srt1SwapSummaryReturnInput.test.ts`, moved with it.
4. refusal dismissal 24 -> 23: `tests/fla1SwapEntryInputGate.test.ts` (S13); `tests/rwr2SwapScreenReplay.test.ts` follows.

fla2 fixes, one commit per place (each with a Tier-1 test that fails without it; the ROM numbers come from `tools/probe/romKeyPoll.py`, the generalized
key-poll, tested in `tests/fla2KeyPollCore.test.ts`):

5. swap-screen quit NO / B return 38 / 49 -> 39 / 50 (`90e7c7141`): `tests/fla2SwapQuitReturnInputGate.test.ts` (S14 / S15).
6. RECORD / RETIRE question's first input 71 / 62 -> 72 / 63 (`d79ded9e5`): `tests/fla2PostwinQuestionInputGate.test.ts` (L1b); the S8 postwin tests follow.
7. re-asked GO ON menu's first input 43 -> 44 (`e249d9577`): `tests/fla2PostwinQuestionInputGate.test.ts` (L1c). The gate is in `core.ts`: the menu is still drawn on the
   clearing tick (the canonical edge), only the input waits one tick. The RECORD-YES recorded-message dismiss and the brain route's AskReadyForHead re-ask
   run the same clearing tick and take the same gate; they were not key-polled themselves.

fla3 fixes, one commit per place (Tier-1 tests in `tests/fla3LobbyInputGates.test.ts`, which fail on the base; the ROM numbers come from `tools/probe/romKeyPoll.py` run
with `--script` on the Lobby's round-end state `ROM_REPLAY_SAVE_LOBBY_STATE` of a REPLAY_LOBBY round (loss: seed 7300003 ai-v1 random c5; seventh win: seed 7300002 power-v1 never c1),
driven through the Lobby's boxes by `mash:A:16:...` steps):

8. record YES/NO box (`Task_HandleMultichoiceInput` after `multichoicedefault 20, 8, MULTI_YESNO, 1, FALSE`, script_menu.c; the box's own task takes UP / A / B 24 frames after the
   question's releasing A) on the loss route 25 -> 24 (`a1543e6d2`; `FACTORY_LOSS_TERMINAL_PROFILE.recordMenuInputDelay`; the won profile was already 24). Compare pair
   `fla3-loss-record-menu-k23` (ignored) / `-k24` (taken): the k24 trace was 5/15 on the base, 15/15 after.
9. the farewell and the recorded message (`msgbox ..., MSGBOX_DEFAULT` = message + waitmessage + `waitbuttonpress` = `WaitForAorBPress`, scrcmd.c:1323-1330): loss `declineInputDelay` 39 -> 41 and
   `recordSavedInputDelay` 70 -> 73, won `recordSavedInputDelay` 74 -> 73 (`b3130a25f`). Compare pairs `fla3-loss-decline-k40/k41`, `fla3-loss-saved-k72/k73`, `fla3-loss-farewell-k40/k41`
   (after the recorded message's dismiss), `fla3-won-saved-k72/k73`: the early presses (k40 / k72) were taken by the base engine and failed: decline 7/15, loss-saved 8/15, farewell 7/15 and the won k73 failed
   (7/15); every pair is 15/15 after. `fla3-won-decline-k40/k41` pins the already-matching won gate. The tests that pinned the old numbers moved: `tests/factoryTerminalPresentation.test.ts`,
   `tests/factoryTerminalRecordIssue104.test.ts`, `tests/lbrd.test.ts`; `tests/randomRoundSoak.test.ts` seed 0 frames only 42428 -> 42447 (+19, same battle 2 / depth 1 / turn 25 / OK / roundLost).

The loss profile's 39 / 70 were derived from the oracle's text cadence (the last glyph + 1) rather than from a first-input probe, and the won profile's 74 came from a probe pressed one frame
late; the key-poll (one press per advance from a snapshot) puts both routes at the same 41 / 73, and the existing `loss-terminal-*` / `lbrd-won-*` traces (press far from the gate) stay 80/80 .. 201/201.

The fla2 compare traces (`tools/compare/traces/fla2-*`) press the probe one frame before and at the ROM's first-taken frame: `fla2-swap-yesno-a69/a70`
(swap prompt, 70), `fla2-goon-menu-a206/a207` (207), `fla2-goon-rec-select-a71/a72`, `fla2-goon-ret-select-a62/a63`, `fla2-goon-rec-dismiss-a43/a44`. The early
presses of the fixed places matched 3/47 before and match 47/47 now; the rest were 100 % on both sides.

## What was found, in the order of the commits

- **R3 / R3b.** The popup's close tables (A / B / C) are 20 rows; `Select_Task_HandleChooseMons` returns while `monPicAnimating` is set, and
  `SpriteCB_CloseMonPic` clears it one row before the table ends when the selection did not change (B and OTHERS). RENT / DESELECT take the
  selection change and finish on the full 20. The engine's `closeMonPic(variant, selectionUnchanged)` marks the closing state `cursorInputEarly`.
- **S1.** `Swap_Task_HandleChooseMons` reaches `STATE_CHOOSE_MONS_HANDLE_INPUT` at +63 after the YES; +64 is the first press taken. The old 99 was
  the gap to the recorded traces' own A at +100. Compare traces: `fla1-swap-entry-a63` (A at +63: ignored on both sides) matches 105/105 before
  and after; `fla1-swap-entry-a64` (A at +64) went from 17/105 to 54/105 (see "Seen, not fixed").
- **S3 / S7.** The beaten trainer's list takes its first key the frame after the party-switch transition ends (ROM A+134, B+68); the engine took it on
  the handoff frame. Stable for every dwell and for the popup rebuilt after a summary (srt1's SWAP rows, A+43 / +57 / +63).
- **S13.** The ROM's `Swap_Task_HandleChooseMons` takes the first press 23 frames after the dismissing A in 9 of 9 rounds (round-replay.md, rwr2);
  the engine's handoff frame now takes it (the visuals are unchanged).

fla4 fixes, one commit per rule (Tier-1 tests in `tests/fla4AttendantInputGates.test.ts`, which fail on the base; the ROM numbers come from `tools/probe/romKeyPoll.py` run with `--script`,
`--struct @sTextPrinters:0-143 --struct @sMenu:0-12 --struct @sSaveDialogCallback:0-3 --struct @sSaveDialogTimer:0-0` (the text printer, the menu and the save dialog are static symbols, not in the
task list) on the Lobby's round-end state of a REPLAY_LOBBY round, mashed through the first conversation to each prompt; every place was re-run with 4 dwell variants and on the won-route state):

10. the save question's `yesnobox` (scrcmd.c ScrCmd_yesnobox -> script_menu.c `Task_HandleYesNoInput`, which ignores its first 5 task runs: `tRight < 5`; a multichoice's delay is 2 and already inside
    `menuDelayAfterText`): the level menu's A to the first key 77 -> 80 (`44c780f63`, `attendantMenuInputAge`, `ATTENDANT_TIMING.yesNoBoxExtraInputDelay`). Only the input gate moves; the draw age is unchanged.
    Compare pair `fla4-q2-k79` (ignored) / `-k80` (taken): k79 was 5/19 on the base, 19/19 after; k80 19/19 both.
11. the save dialog's YES/NO (start_menu.c `SaveYesNoCallback` / `SaveConfirmOverwriteCallback` draw the box; the next callback run reads it, no `sProcessInputDelay`): YES at the save question to the
    dialog's first key 42 -> 41, YES at the dialog to the overwrite question's first key 61 -> 60 (`4e517cedc`, `ATTENDANT_TIMING.saveDialogInputLead`). Compare pairs `fla4-y1-k40/k41` and
    `fla4-sd1-k59/k60`: k41 and k60 were 5/19 on the base (the engine ignored a key the ROM takes), 19/19 after; k40 / k59 19/19 both.

Every compare trace is the lbrb-overwriteno prefix (the player walks to the attendant, 4988 frames) plus the attendant's presses at fixed offsets (`.integration/evidence/fla4/gen.py`); it ends at the probe + 15 frames.
The first version of the pair stopped one stage early (the probe was the ask menu's A), so both k matched on the base: a pair is only worth committing once its k-1 passes and its k fails on the base.

fla4 checks: the existing lbra / lbrb / lbw9 / retire compare traces (38) are unchanged by the two fixes: the 19 that press at the changed prompts (lbra-forfeit / loss / retire, lbrb-happy-a..f, saveno, saveb,
savedlgno, overwriteno, lbw9-save-held / none, wrap2-saveq / savedlg) have the same counts on the base and after, all full except `lbra-forfeit-on` 805/1050 (the same before and after, a Scene-on trace outside this step);
6 `REPLAY_LOBBY=1` round re-drives (seeds 7300002, 7300003, 2080005, 2080102, 2080232, 2080508) all `match`; census seeds 0..199, both scenes, base 591316fab against 4e517cedc: flat events and segmentation identical
200/200, 0 type-sequence changes, 0 sound digests changed, byte-identical shards 2/2 each; `tests/parityMacRoundReplayFixtures.test.ts` (18) and `tests/parityMacRoundLobbyFixtures.test.ts` (10) pass.
Importers of `src/engine/factoryLobbyAttendant.ts` (484 files in 20 batches): the first run had 483 pass and 1 fail, `tests/randomRoundSoak.test.ts` ("ISSUES #89" Baton Pass pin: the fixes move the Lobby walk's press phases, so seed 1 no
longer commits Baton Pass; the census flat events are identical, so this is the usual exploring-policy re-roll, not a behaviour change). Re-scanned seeds 0..39 (`tools/soak/batonPassSearch.ts --seeds 0:40 --parallel 4`): candidates 15, 32, 33;
the pin is 1 -> 15 (commit baa5558e6). After it all 484 files pass, 0 fail. `npm run typecheck` clean; `npm run test:gate` once at the end: 361 files, 2851 tests, all pass.

sps1 (no engine change; `docs/sps1-draft-yesno-summary-cry.md`): the frame catcher's recurring extra SE_SELECT at the draft's final YES/NO and the extra summary cry / duck / stop on our side were
two driver artifacts (R10, R11, R11b above); the ROM and the engine agree on the gates and on the B-on-the-first-input-frame rule. Fixed in `tools/frame-catcher/romRun.py` (a ROM menu counts from the frame
its screen takes input).

## Seen, not fixed

- **An early A on the swap screen opens the popup on both sides but the first ball sprite's tiles differ.** With A at +64 / +80 / +90 after the YES
  (`fla1-swap-entry-a64` 54/105, `a80` 65/135, `a90` 60/135 frames matched) the popup opens at the same frame as the ROM's, and the remaining
  differences are 173..243 pixels in the first ball's sprite, with a period of about 8 frames: the engine's ball animation phase when the popup opens
  that early. Not an input gate; the traces are in `.integration/evidence/fla1/` (a63 is in `tools/compare/traces/`).
- S12's one-frame spread (ROM 24 or 25).
- The compare traces that fail before the fixes still fail the same way: `rent-slot1` 125/139, `rent-3picks` 157/190, `confirm-flow` 79/95,
  `abs1-draft-mash-a-on` 34/38, `sum259-swap-summary-mon-change` 208/242, `rsw1-swap-return-room-off` 482/488, `iss216-same-species-off` 1/2.

- **FA4 / FA5: the farewell after the save dialog's B / the overwrite question's B takes its first A at 41 or 42 depending on context** (L3h8). On the loss state FA4 is 42 at dwell 60 / 80 / 90 / 120..160 and 41
  at 100 / 101 / 102 / 110; FA5 is 42 at dwell 90 / 100 / 150 / 200; on the won state both are 41; the Scene-on compare traces agree with whichever the context gives (`fla4-fa4-k41` 4/19 and `-k42` 18/19, 5877 one capture of
  9 px before the probe; `fla4-fa5-k41` and `-k42` both 19/19). The engine's 41 is one of the two ROM values and no dwell-independent rule was found, so it was not changed. Not committed: those traces.
- **The GO ON route's recorded message typing (Scene on), `fla3-goon-rec-save` frames 26276..26314, explained**: the engine's whole message is one frame late (one glyph behind the ROM). The ROM clears the question box 22 frames
  after the YES A when the YES frame is odd and 23 frames after it when the frame is even (seven variants of the dwell before the YES, 26243 .. 26256: odd 26243 / 26245 / 26251 differ from the engine, even 26244 / 26246 / 26248 / 26256 are
  15/15 or 16/16), and the first glyph and every later glyph follow that clear. The engine uses +23 (`POSTWIN_RECORDED_BOX_CLEAR_DELAY`), the even-frame value. The ROM varies on a one-frame sound / save timing that depends on
  the YES frame's parity, not on a gate a rule can name, and the end of the message (the A gate, L3e 73) is the same at both parities, so no change. Evidence: `.integration/evidence/fla4/` (not kept in git).

## Not measured

- **L3h: the attendant's "step" message and the "saved" message** (the post-save `SaveReturnSuccessCallback` / "Now, step this way" prompts) after the save: the save wait (lbw9) is a timer and the step message was not key-polled. The Scene-on
  key-poll of the attendant prompts was not run (the prompts are Scene independent: the Lobby has no battle). The Lobby attendant's own prompts after a *win* (seventh win) were polled for Q2 / Y1 / SD1 / FA3..FA5 only.
- The rental screen's invalid-species close (the "can't pick" message path; staging-only, `iss216`) and the draft exit (the party-confirm fade out, which takes
  no key) were not probed.
- RECORD-YES's own B variant on the GO ON route (the ROM takes A and B at the same 73; the engine's reducer takes both) and the brain route's RECORD-YES save (the brain's GO ON menu was probed
  up to the question's NO only).

## Evidence

fla2: `.integration/evidence/fla2/` (not in git): `swap-*.json`, `goon-*.json`, `l1-*.json`, `l2.json` (ROM key-polls), `cmp/`, `rd/`, the census output.

fla1: all under `.integration/evidence/fla1/` (not in git): `gates-*.json` and `sw-s3-*.json` / `swap-off.json` (ROM), `cmp/`, `cmp2/` (compare before / after), the
census output, `importers/`.

fla3: `.integration/evidence/fla3/` (not in git): `a*.json`, `b*.json`, `w1.json`, `r1.json`, `g1.json` (ROM key-polls: Lobby loss / won, GO ON RECORD-YES, brain re-ask), `lobby-loss.state`, `lobby-won.state`,
`goon-brain.state` (states from the opt-in driver saves `ROM_REPLAY_SAVE_LOBBY_STATE` / `ROM_REPLAY_SAVE_GOON_STATE`, each with `..._STOP=1` to end the replay right after), `gen*.py` / `q.sh` / `recbatch.sh`
(trace generators and the key-poll invocations), `cmp/`, `rd/` (8 round re-drives, all `match`), `census/` (seeds 0..199, both scenes, base acb999994 against the final tree), `importers2/`.

fla4: `.integration/evidence/fla4/` (not in git): `kp.sh` / `chain.sh` (the key-poll invocation and the chain that reaches each prompt), `p*.json`, `v*.json`, `won1.json` (ROM key-polls), `gen.py` (compare trace generator), `engGatesW.ts` (the engine first-taken table;
point it at the worktree's src: `.integration` is a symlink to the main checkout, a relative import resolves there), `lobby-loss.state` / `lobby-won.state`, `after.txt` / `before1.txt` / `before2.txt` (compare counts), `rd/` (6 round re-drives),
`census/` (seeds 0..199, both scenes, base 591316fab against 4e517cedc), `importers/`.
