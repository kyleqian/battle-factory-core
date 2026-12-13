# sps1: the draft's final YES/NO and the summary peek cry (frame-catcher findings)

Two findings recurred in the fcs2 / fcs3 / fcs4 catcher runs, gameplay-identical each time. Both are **catcher-driver artifacts**: the ROM and the engine agree
(measured below), so no `src/` file changed. Fixed in `tools/frame-catcher/romRun.py` (commits `2494fc215`, `a1447d913`), python unittests in `tools/test_frame_catcher.py`
(`RomMenuReadyTest`, which fails on the old `romRun.py`).

## Cause (both): a ROM menu was detected when its task was created, not when its screen takes input

`romRun.py` `TASK_MENUS` binds a ROM menu to a live task function. The task exists well before the screen takes keys, and the driver replayed the engine's presses from that early anchor.

### A. Draft YES/NO (fcs2 t9047 frame 313, fcs3 t9416 frame 428, fcs4 t9916 frame 319: ours-only SE_SELECT)

- `Select_Task_HandleYesNo` is alive from advance 1 after the third rent's A (`data[0]` = 10, STATE_YESNO_SHOW_MONS), draws the box after 44 advances (`Select_ShowYesNoOptions`
  sets `yesNoCursorPos` = 0, `data[0]` = 5) and takes keys from there.
- Until then `sFactorySelectScreen+7` holds the previous YES/NO's cursor ("1" in t9047, where an earlier question was answered NO). The driver read it as the ROM's cursor,
  logged `cursor-differs-before-press` and steered (DOWN / UP) a cursor that was not on screen; `steer_sounds` then dropped the first ROM SE_SELECT within 8 frames of the last steer,
  which was the ROM's real A. Net: the engine's A SE_SELECT looked ours-only.
- Fix: `Rom.menu_ready`: draft.yesno and swap.yesno count as a menu only at `data[0]` == 5.

### B. Summary peek cry (fcs3 t9605 swap screen after battle 1, fcs4 t9823 draft peek, fcs4 t9965 swap screen after battle 2: ours-only duck x2 + cry + stop; t9965: ROM-only stop)

- `Task_HandleInput` is created at summary init state 22, but it runs only under the summary's `MainCB2`, and takes keys only once `!gPaletteFade.active` (the open fade begins at init
  state 24). `SpriteCB_Pokemon` plays the cry on the same condition, after `RunTasks` in the same frame (`pokemon_summary_screen.c:3998`).
- The engine's summary menu is ready at its first input frame (A + 63, or A + 43 for a swap-screen summary opened after a summary return, srt1). The ROM's anchor was 20..40 frames earlier,
  so the engine's B (14..22 frames after its own cry) landed on the ROM's first input frame. A B on that frame closes before the sprite callback runs: SE_SELECT only, no cry, no duck, no stop.
- Fix: `Rom.menu_ready`: a summary counts as a menu only when the main callback is the summary's `MainCB2` and `gPaletteFade.active` (bit 31 of the word at +4) is 0.
  (The first try used the fade flag alone: on the swap screen it is 0 for the frames between task creation and `BeginNormalPaletteFade`, so t9965 lost its anchor and desynchronised (33 sound
  differences, 530 SE_SELECT rows). The `MainCB2` condition fixed that.)

## ROM vs engine (key-poll, `nice -n 10`, one ROM job at a time besides the catcher batch)

First-input gate ("first taken": advance of the first probe press that changes the state, trigger = advance 0). Evidence: `.integration/evidence/sps1/` (not in git:
`yesNoGates.py`, `engineYesNo.ts`, `runpeek.py`, `engineSummary.ts`, `sp-*.json`, `yn-*.json`).

| place | probe | ROM Scene off | ROM Scene on | engine before | engine after |
|---|---|---|---|---|---|
| final draft YES/NO, third rent's A (dwell 45 / 60 / 90 before the rent) | DOWN | 45 | 45 | 45 | 45 |
| same | B | 45 (dwell 60) | 45 (dwell 60) | 45 | 45 |
| same: box drawn / cursor when drawn | - | advance 44 / 0 (task state 10 from advance 1) | - | advance 45 / 0 | same |

Sounds of a draft summary closed by B at advance b after the A on SUMMARY (A = advance 0, summary open at A + 63; times relative to A; ROM Scene off and on identical; swap
screen likewise, opened after the swap YES: first input A + 63, 29904 vs A 29841):

| B at | ROM | engine (`engineSummary.ts`, collectSoundTick) |
|---|---|---|
| 6 and 31 (before the gate, ignored) | cry + duck at 63, restore duck at 134; no SE for the B | same |
| 63 (first input frame) | SE_SELECT only, at 63: no cry, duck, stop or restore (stop and restore are no-ops, the ROM log drops them) | SE_SELECT at 63; stop + restore duck at B + 22 are the engine's unconditional calls, which `compare.py` `drop_silent_cry_stops` / `drop_unchanged_volume` remove, as for every close |
| 64 | duck + cry 63, SE_SELECT 64, stop + duck 86 | same |
| 70 | duck + cry 63, SE_SELECT 70, stop + duck 92 | same |

## Catcher before / after (same traces, Scene as in each name)

"ours-only / ROM-only sound rows" = the report's "ours plays, the ROM does not" plus "the ROM plays, ours does not" lines (fcs reports before, `sps1/catcher*` after).

| trace | finding | rows before | rows after | sound differences after |
|---|---|---|---|---|
| t9047-off-ws-4b | A | 1 (SE_SELECT draft.yesno 313) | 0 | 0 |
| t9416-on-ws-4b | A | 1 (428) | 0 | 0 |
| t9916-on-cf-4b | A | 1 (319) | 0 | 0 |
| t9605-off-full-2b | B | 3 (duck x2, cry, stop) | 0 | 0 |
| t9823-off-ws-5b | B | 3 (107 draft peek) | 0 | 0 |
| t9965-off-full-3b | B | 3 (39686: duck, cry, ROM-only stop) | 0 | 0 |

Gameplay check in every run: identical at all action menus. The existing driver notes (`anchors-skipped draft.cursor`, `rescue-a` in t9605) are unchanged.

## Not changed

- `compare.py` `steer_sounds` still drops the first SE_SELECT within 8 frames after a steer press; with no spurious steers that is only for real steering. A real steer whose press
  was ignored would still swallow the real A's SE; not seen after the fix.
- Census not run (no src change). Importers, typecheck, gate: see the final report of the session.
