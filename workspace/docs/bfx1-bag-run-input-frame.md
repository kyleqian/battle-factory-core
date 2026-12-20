# bfx1: the action menu takes input on the ROM's frame after BAG and after RUN-NO / RUN-B (and the Torment reopen)

Found by rpa9 (`docs/parity-mac/round-replay.md`, "Player actions no round drove"): after BAG's A the ROM accepted the next key 99 frames after the A and the engine 100; after NO or B on the forfeit question the ROM 7 frames after the press and the engine 8. LCG draws were 0 on both sides. Drawn frames were already pixel-exact (`tests/frf250aBagRunMenu.test.ts`, `docs/frf250b-forfeit.md`), so only the *input gate* moves.

## ROM gate frames

| after | ROM accepts the next key at | engine before | engine now |
|---|---|---|---|
| BAG's A | +99 (+98 is lost) | +100 | +99 |
| NO / B on the forfeit question | +7 (+6 is lost) | +8 | +7 |
| the dismissing A / B of the Torment rejection message (move menu reopen) | +9 (lab frame 977 for the dismiss at 968; the menu is redrawn at 978) | +10 | +9 |

Measured with the press-phase sweep (`ROM_REPLAY_ACTION_PROBE=n`: one LEFT n frames after the visit's last press): BAG 98 no / 99 yes, run-no 6 no / 7 yes, on the ROM and now on the engine. The Torment reopen was swept in the lab (`tools/battle-lab/mechanic-selection-reject-torment-off.json` with one RIGHT at dismiss+k, k = 3..11, `npm run compare`): all nine 15/15 after the fix; k = 9 was the only one that differed before (the ROM moved the cursor to GUST, the engine stayed on TACKLE).

## Cause (C)

BAG runs `BattleScript_ActionSelectionItemsCantBeUsed` (`data/battle_scripts_1.s:4426`); `Cmd_endselectionscript` (`src/battle_script_commands.c:3999`) sets `selectionScriptFinished`; `HandleTurnActionSelectionState` takes `STATE_SELECTION_SCRIPT` (`src/battle_main.c:4486`) to `STATE_BEFORE_ACTION_CHOSEN` (`:4143`), which emits CHOOSE_ACTION. `PlayerHandleChooseAction` (`src/battle_controller_player.c:2575`) installs `HandleChooseActionAfterDma3` (`:2565`), which installs `HandleInputChooseAction` once DMA3 is idle; the menu is drawn from the next VBlank. So the ROM's input gate opens on the frame the function pointer is installed, one frame before the screen shows the menu. The engine's `BAG_MESSAGE_RETURN_AT = 99` / `FORFEIT_CLOSING_RETURN_AT = 7` come from the lab's *screen* timeline, and the reducer only took keys on the tick after the phase changed. The Torment reopen is the same shape: the move menu's input is live the frame before its redraw (`docs/torment-selection-rejection-ground-truth.md`: dismiss 968-969, CHOOSEMOVE 974, redraw 978). A scanline probe was not run.

## Fix (`src/engine/battleCommandPresentation.ts`)

The `bag-message`, `forfeit-closing` and `rejection-reopen` cases no longer `return` on the tick that restores the menu: they set the phase (`action-menu` / `fight-menu`, elapsed 0, same fields as before) and fall through to the shared key handling. The constants and every drawn frame are unchanged (the lab timelines and pixel tests are the proof). `tools/integration/battleActionEngine.ts` `observeAction` reports "action" one tick early for the same two phases, as the forfeit yes/no already did.

## Other message-then-return paths

- move-menu B back (`fight-closing` to `action-menu`): already falls through to the key handling in the source; not changed, not separately swept on the ROM.
- the "can't use" family = the move-selection rejection (Torment): fixed above, Scene OFF lab only; the B-dismiss variant has the same engine path (A and B both enter `rejection-reopen`) but was not swept.
- refused switch (fainted / active mon message) and the NO-moves / Struggle message: not examined, nothing proven. The NO-moves message goes straight to `submitting` on its A, so it has no return-to-menu gate.

## Proof

| check | result |
|---|---|
| ROM replay, `bag` / `run-no` / `run-b`, turn 0, Scene OFF seeds 2179200, 201, 202, 206, 207, 209, 211, 213 | 24 of 24 match (was 0 of 24) |
| same, Scene ON 2179200, 2179201 | 6 of 6 match (was 0 of 6) |
| Torment lab sweep k = 3..11 (OFF) | 9 of 9 at 15/15 frames (k = 9 was 6 of 15 captures wrong) |
| `tests/frf250aBagRunMenu.test.ts`, `tests/bfx1BagRunInputFrame.test.ts`, `tests/battleCommandPresentation.test.ts`, Torment tests | green (the bfx1 cases fail without the fix) |
| census seeds 0..199 vs `.integration/validation/sv-20261219/census-final/{on,off}-19b62b2a5` | OFF and ON: flat events 200/200 identical, segmentation 200/200, 0 type-sequence changes, 0 changed commands (62478 / 63813), shards byte-identical. The census presses only A on FIGHT and then a legal move (`tools/integration/lsd194Census.ts`), so it never opens BAG / RUN or a rejection |
| `tools/test/importers.sh` for `src/engine/battleCommandPresentation.ts` | 1024 files, 41 batches, 0 failed |
| `npm run test:gate` | 361 files / 2859 tests pass |
| `npm run typecheck` | rc 0 |

Evidence: `.integration/evidence/bfx1/{ba,on,sweep,t1,torment,census,importers}`.

## Turn 1 (`REPLAY_BATTLE_ACTION=0:1:bag`, seeds 2179201 and 2179202)

Not an engine rule difference, no engine fix. On the ROM the turn-1 action menu loses the first key presses for 2 (seed 2179201) or 3 (2179202) frames after the menu's input is live (a ROM CPU-time lag window, the class of rpa7b / rsd2 / rpa1b, with AI-related LCG draws in the window; the AI cause is inferred, not scanline-traced). With the new opt-in `ROM_REPLAY_ACTION_FIRST_DELAY=2` / `3` (both sides hold the first key of a BAG / RUN visit that many frames after the menu is seen) the rows match exactly. Without it the replay of turn >= 1 will show the first-press row differing; use the delay or stay on turn 0.
