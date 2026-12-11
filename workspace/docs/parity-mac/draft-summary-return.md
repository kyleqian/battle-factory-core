# The rental screen's way back from SUMMARY (dsr1)

## Finding (rwr3)

`REPLAY_DRAFT_SUMMARY` (round-replay.md, "The rental screen's SUMMARY") opened the SUMMARY of a rental candidate in a next-round draft. In
all 12 applied rounds the engine gave the draft menu its input 53 frames after the B, the ROM 56 (2 rounds) or 57 (10 rounds). Every draft
frame draws one VBlank `Random()` (main.c:365), so the engine's RNG was 3-4 draws short after the view, and everything rolled later (the
next battle's RNG, the trainers) moved: a gameplay difference in live play whenever a player opens a summary. The swap screen's way back
(rwr2, 42 frames) already matched.

## The ROM's way back

Frames below are counted as in round-replay.md (the B at advance 0, a row is the first advance that shows it; "takes a press" is one later).

| B + | What | Source |
|---|---|---|
| 1..21 | `CloseSummaryScreen` waits for the exit fade (`!gPaletteFade.active`), then `SetMainCallback2(CB2_InitSelectScreen)` | pokemon_summary_screen.c |
| 23 | `CB2_InitSelectScreen` state 0: `CpuFill32` of all VRAM, `ResetBgsAndClearDma3BusyFlags`, `InitBgsFromTemplates`, `InitWindows` | battle_factory_screen.c:1141 |
| 24 or 25 | states 1..10, one per frame; state 4 begins the fade-in (`BeginNormalPaletteFade(PALETTES_ALL, 0, 16, 0, RGB_BLACK)`, :1215); state 10 creates `Select_Task_HandleMenu` in `STATE_MENU_RESHOW` (:1282) | :1153-1284 |
| 34 or 35 | `STATE_MENU_RESHOW` (13): `Select_ShowMenuOptions`, then `STATE_MENU_REINIT` (12) | :1663 |
| 56 or 57 | `STATE_MENU_REINIT` sees `!gPaletteFade.active`: `STATE_MENU_HANDLE_INPUT` (3) | :1651 |

`STATE_MENU_REINIT` holds the input for as long as the fade is active. palette.c clears `active` only after the last blend plus
`IsSoftwarePaletteFadeFinishing`'s extra calls, the latency the summary's own entry already models (`SUMMARY_FADE_FINISH_TICKS` = 4,
summaryScreen.ts: input at P+63 = 20 + 24 + 15 + 4). The engine's way back was `EXIT_FADE_OUT_TICKS` 18 + `EXIT_BLACK_HOLD_TICKS` 20 +
`FADE_IN_TICKS` 15 = 53, ending at the visible settle with no such latency.

### 56 or 57: a lag frame in state 0

State 0 sometimes takes two frames. Instruction stepping of the canonical draft (`.integration/evidence/dsr1/stepProbe.py`, VCOUNT at each
event; slot 5 rented, B 176 frames after the A on SUMMARY) shows it:

| viewed slot | state 0 starts (scanline) | VRAM clear ends | `InitWindows` ends | state 1 | B to menu input |
|---|---|---|---|---|---|
| 2 | 189 (after the VBlank handler) | 102 | 157 (3 lines before VBlank) | next frame | 56 |
| 0 | 194 | 106 | 188 of the next frame (crossed line 160) | one frame later | 57 |

The VRAM clear and the window allocations take about 190 of the frame's 228 scanlines, so whether the state ends before VBlank depends on
how long the VBlank handler before it ran: the VBlank callback, `ProcessDma3Requests`, `m4aSoundMain` (the mixer, whose cost follows the
music). Only CPU timing changes, never a rule. The same view held for different times shows it (canonical draft, slot 0, B at A + 151..301
in steps of 3, Battle Scene off): 57 on 40 of 51 holds, 56 on 11 (B at A + 214-217, 232-244, 259-265). The engine does not model CPU cycles or
the sound mixer's cost. 57 (the lag frame) is the common case and the one the summary compare traces pin (their exit fade frames are the
lag-frame timeline: `summary-info-*` capture 65 frames after a B at A + 63 and match; that view probes 57 on slots 0..2, B at A + 63..65).

The first draft is no different: on the canonical draft (`.integration/evidence/dsr1/firstDraftProbe.py`, RAM-timed like rwr3's
`DraftSummaryScript`) every slot 0..5 gives 57, Battle Scene on and off, with B 176 or 177 frames after the A; with slot 5 rented, slots 0
and 1 give 57 and slots 2..4 give 56. LCG steps over the view equal the frames in every case (no rented ball rocks during it).

## The fix

`summaryScreen.ts`: when the way back to the rental screen (`returnTarget` "draft") ends its fade-in, `inputLockTicks` =
`SUMMARY_FADE_FINISH_TICKS`, counting down on the closed state; `core.ts` reads no draft-menu key while it is above 0 (the
`STATE_MENU_REINIT` branch). The draft screen's own per-frame work (ball anims and their `Random()`, species-name fade) runs through it as on
the ROM. B to menu input is now `SUMMARY_DRAFT_RETURN_INPUT_TICKS` = 57. The swap screen's way back (`factorySwap`) and the in-battle party
menu's (`battleParty`) are unchanged. Shared engine code; the draft screen has no scene split.

## Numbers

- Engine (`tools/integration/draftSummaryFrames.ts`): B to menu input 53 to 57; hold 176: 233 advances, 233 draws (was 229).
  Tier 1: `tests/dsr1DraftSummaryReturn.test.ts` (fails 4 / 4 without the src change); `tests/rwr3DraftSummaryReplay.test.ts` pins 57.
- rwr3's 12 applied rounds, re-driven from the fix (`.integration/evidence/dsr1/opt/`, same commands as rwr3's `batch*.txt`): 10 / 12
  MATCH in every row (B to menu 57 / 57; draws 233 / 233 where compared), each with every battle of the round matching. The two that
  differ are the ROM's lag-free views: `2080020-census-cancel-c0-r3-dsum2-2-0` and `2080281-random-v1-weakest-c7-r3-dsum3-2`, B to menu
  57 / 56 and draws 233 / 232 (before the fix 53 / 56, 229 / 232). Before the fix: 0 / 12.
- Summary compare traces (`npm run compare`, before = after): 18 traces fully matched before and after; the three pre-existing failures
  are unchanged (`summary-info-quilava-v-stretch` 48 / 91, `summary-info-quilava-v-stretch-settled` 48 / 91,
  `sum259-swap-summary-mon-change` 208 / 242).
- Census seeds 0..199, both scenes (1929217a4 against 60cb58af0): flat events identical 200 / 200, sound digests unchanged (the census opens
  no summary).
