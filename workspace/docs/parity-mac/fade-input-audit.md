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
| L1 | GO ON menu (record / rest / retire) and its prompts | - | - | - | - | not key-polled; see "Not measured" |
| L2 | swap prompt YES/NO box (Lobby script) | - | - | - | - | not key-polled; see "Not measured" |
| L3 | Lobby record / save prompts | - | - | - | - | not key-polled; see "Not measured" |

Fixes, one commit per place (each with a Tier-1 test that fails without it):

1. rental popup B / OTHERS close: `tests/fla1CloseInputGate.test.ts` (R3 / R3b: 19, RENT / DESELECT keep 20).
2. swap-screen entry gate 99 -> 64: `tests/fla1SwapEntryInputGate.test.ts` (S1).
3. enemy list after SWAP / accept-prompt B, one frame later: `tests/fla1SwapEntryInputGate.test.ts` (S3 134, S7 68); the engine's old 133 / 67 are in
   `tests/factorySwapPresentation.test.ts` and `tests/srt1SwapSummaryReturnInput.test.ts`, moved with it.
4. refusal dismissal 24 -> 23: `tests/fla1SwapEntryInputGate.test.ts` (S13); `tests/rwr2SwapScreenReplay.test.ts` follows.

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

## Seen, not fixed

- **An early A on the swap screen opens the popup on both sides but the first ball sprite's tiles differ.** With A at +64 / +80 / +90 after the YES
  (`fla1-swap-entry-a64` 54/105, `a80` 65/135, `a90` 60/135 frames matched) the popup opens at the same frame as the ROM's, and the remaining
  differences are 173..243 pixels in the first ball's sprite, with a period of about 8 frames: the engine's ball animation phase when the popup opens
  that early. Not an input gate; the traces are in `.integration/evidence/fla1/` (a63 is in `tools/compare/traces/`).
- S12's one-frame spread (ROM 24 or 25).
- The compare traces that fail before the fixes still fail the same way: `rent-slot1` 125/139, `rent-3picks` 157/190, `confirm-flow` 79/95,
  `abs1-draft-mash-a-on` 34/38, `sum259-swap-summary-mon-change` 208/242, `rsw1-swap-return-room-off` 482/488, `iss216-same-species-off` 1/2.

## Not measured

- **L1 GO ON menu, L2 swap prompt YES/NO, L3 Lobby record / save prompts.** These are overworld script menus (`msgbox` / `yesnobox`, the lobby's
  `SaveGame` and record prompts), not fades or rebuilt screens; their first input is the text printer's end plus the YES/NO box's own task, and the
  probe's replay prefix cannot reach them without re-recording a run for each. Indirect evidence only: `REPLAY_GOON` (rwr1) rounds and the four Lobby
  recordings of `tests/parityMacRoundLobbyFixtures.test.ts` match every later battle start, RNG record included, with the catcher pressing by RAM
  state. That would hide a one-frame input difference; it is not a key-poll.
- The player's-list return after the quit prompt NO (`quitReturn`), `playerSwitch`, and the swap screen's `summaryReturn` for RECHOOSE were not key-polled
  (their first-input rows were not in `swapGates.py`); srt1 / swi1 measured the summary return and the popup after it.
- The rental screen's invalid-species close (the "can't pick" message path) and the draft exit (the party-confirm fade out) were not probed.
- Scene ON for the swap screen: the replay prefix is a Scene-off recording; the engine's swap-screen code has no scene branch.

## Evidence

All under `.integration/evidence/fla1/` (not in git): `gates-*.json` and `sw-s3-*.json` / `swap-off.json` (ROM), `cmp/`, `cmp2/` (compare before / after), the
census output, `importers/`.
