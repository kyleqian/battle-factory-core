# pcm1: the party menu's remembered right-column slot (fcs16 F1)

**Merge this branch (`worker/side-20261221-000431`) first next run.** It is a post-freeze carry: not merged in the run that prepared it
(the supervisor's wind-down gates were running on master). Source-proven engine fix, same rule in both scenes
(`docs/factory-finish-scope.md`).

## The C (reference/pokeemerald/src/party_menu.c)

`sPartyMenuInternal->lastSelectedSlot` (a 3-bit field, :191) has exactly these writers:

- `InitPartyMenu` :507 sets it to 0. Every `InitPartyMenu` call resets it: the in-battle open (`OpenPartyMenuInBattle` :5776, keepCursorPos FALSE, voluntary and forced alike) and the
  return from SUMMARY (`CB2_ReturnToPartyMenuFromSummaryScreen` :2790-2795, keepCursorPos TRUE keeps `slotId` only, not `lastSelectedSlot`).
  The action window opening / closing (CursorCb_Cancel1, refusal messages) does not call `InitPartyMenu`.
- `UpdatePartySelectionSingleLayout` MENU_DIR_LEFT :1578-1582, from slot 1 or 2 only (not from 0, Confirm, Cancel): stores the slot, moves to 0.
- Readers: MENU_DIR_RIGHT :1568-1576, from slot 0 with more than one mon: slot 1 if `lastSelectedSlot == 0`, else `lastSelectedSlot`.
- UP / DOWN (:1537-1566) never touch it. (Lines :1648-1679 are the double layout, not used by the Factory.)

## The rule in the engine

`rightColumnCursor` (battlePartySelect.ts / partySelect.ts state) is `lastSelectedSlot`, with 1 standing for the ROM's 0 and 1 (RIGHT reads both as slot 1).

- `movePartyMenuCursor` (src/engine/partyMenuCursor.ts): UP / DOWN keep it; LEFT from 1 / 2 stores that slot; RIGHT from 0 goes to it; everything else leaves it.
  Before: DOWN set it to the new slot, UP from 2 / from CANCEL set it to 1 / 2.
- Summary return (`menuAfterSummaryReturn` in battlePartySelect.ts, the exit-edge branch in partySelect.ts): `rightColumnCursor: 1` (was: the viewed slot).
- Menu open (both): already 1.

## Tests (tier 1; the 6 new / changed assertions fail on the pre-fix source)

- `tests/pcm1PartyCursorMemory.test.ts`: unit tests of `movePartyMenuCursor` (UP / DOWN never change it, LEFT stores, RIGHT reads, no-ops keep it, the fcs16 paths) and the forced menu session (UP / DOWN then LEFT / RIGHT).
- `tests/battlePartySelect.test.ts`: voluntary session, UP / DOWN then LEFT / RIGHT.
- `tests/sum241PartyActionWindow.test.ts`: SUMMARY return resets the slot, voluntary and forced (store 2 by LEFT, open SUMMARY, return, RIGHT lands on 1); the existing return test now expects `rightColumnCursor: 1` where it expected 2.

## ROM proof (fcs16's catcher recipe; GAME = export of commit 363a09031a; JOBS=1, KEEP=0)

Evidence: `.integration/evidence/pcm1/` (`game/`, `traces/` regenerated, `oldtraces/` = fcs16's, `runnew/`, `runold/`, `cmp/*.txt` = `cmpvisits.py` output).
`cmpvisits.py` compares the party / submenu cursor path of every battle party-menu visit, engine vs ROM.

| trace | fcs16 (buggy engine) | fcs16's trace replayed on the fixed engine | trace regenerated with the fixed engine |
|---|---|---|---|
| full-29402-on | F1 visit at engine 20530 / ROM 21146 differs | 14 / 14 visits same path (20530 / 21146 now same); gameplay identical, 70 menus | 11 / 11 same path; gameplay identical, 53 menus |
| full-29405-off-s21-mut | F1 visit 13812 / 14401 differs (twice) | 15 / 15 same path (13812 / 14401 now same); gameplay identical, 44 menus | 9 / 9 same path; gameplay identical, 40 menus |
| full-29407-off | F1 visit 8603 / 8939 differs (`0 2 cancel` vs ROM `0 1 2 7`) | 6 of 7 same path; 8603 / 8939 now same; see below | 5 / 5 same path; gameplay identical, 18 menus |

- Total visits: 60 of 61 same cursor path with the fixed engine (25 regenerated + 36 old-trace replays; the three F1 visits of these traces all differ in fcs16). 29422 and 29425 were not re-run. The regenerated traces' policy follows the fixed engine, so the runs are shorter / different (29402: 27627 frames, 1 battle, was 52951 / 2); the old-trace replays keep the F1 visits at the same frames and show them fixed.
- The one non-same visit: old-trace 29407, the visit at engine 9567 / ROM 10054. Up to the last button the two sides press the same keys visit-for-visit (including `RIGHT, DOWN` and `LEFT, UP` at the same step on both; the engine's 108 presses against the ROM's 68 are the ROM driver stopping early: `stuck-at-unplanned-menu`, the ROM's action menu after a party B that the stale trace's plan did not list). It is the stale trace running on after the fix moved the cursor, not a cursor difference; the regenerated 29407 has no such visit. Not triaged further.
- ROM-driven UP / LEFT / RIGHT: the replayed visits contain those presses on the ROM (the catcher's driver presses the trace's buttons on the ROM; e.g. the 29407 visit above: `RIGHT 128, DOWN 358, LEFT 891, UP 894` ROM-side), so no separate check was written.

## Gates

Run: the new tests + the cursor / party-select test files (97 tests); `npm run typecheck` (clean); importers of partyMenuCursor.ts / battlePartySelect.ts / partySelect.ts via `tools/test/importers.sh` (947 files, 38 batches, 0 failed, no seeded pin moved); `npm run test:gate` (361 files, 2860 tests).
Not run (by the brief): full `npm test`, `npm run build`, soaks. The soak driver (`tools/soak/randomRoundSoakDriver.ts` ~:2465) wanders the party menu with this cursor; a soak or score9 run after the merge will show whether its seeded paths moved.
