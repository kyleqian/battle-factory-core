# bal1: the rented balls' drawn tile on the chained rental screen (ISSUES #247)

Presentation only. No RNG draw, ball-roll result (`Random() % 5`), input or logical outcome moves, in both scene modes (census, below). Evidence: `.integration/evidence/bal1/`.

## C path (struct change -> OAM buffer -> screen)

`CB2_SelectScreen` (`battle_factory_screen.c:1092`) per main-loop iteration: `AnimateSprites` -> `BuildOamBuffer` -> `RunTextPrinters` -> `UpdatePaletteFade` -> `RunTasks`; VBlank: `LoadOam` + `ProcessSpriteCopyRequests` + `TransferPlttBuffer`.

- `AnimateSprites` runs the sprite callback and then `AnimateSprite` per sprite, so a tile change made by `SpriteCB_Pokeball` (`:1059-1090`) reaches the SAME iteration's OAM buffer. The ball's screen tile is the struct's tile after the iteration (**delta 0**) unless the iteration overruns its frame.
- `SpriteCB_Pokeball`, ball selected (palette = SELECTED) and `animEnded`: `data[0] != 0` counts down; else `Random() % 5 == 0` -> `StartSpriteAnim(0)`, `data[0] = 32` (still, red tile 0 for one tick; the NEXT tick's else-branch `StartSpriteAnimIfDifferent(1)` starts the move: **a successful roll starts moving one tick later**); failure -> `StartSpriteAnim(1)` (tile 16 in the same iteration). Not selected: `StartSpriteAnimIfDifferent(0)`.
- The palette changes in `Select_HandleMonSelectionChange` (`:1411`, a task, so after `AnimateSprites`) and shows one iteration later: the first rent's ball stays grey for **2 advances** after the engine's rent tick, then red.
- The mon pic (`OpenMonPic` `:4067`, `CloseMonPic` `:4100`) draws affine sprites: while it is opening/open (and once 3 rents are confirmed: reveal flash / window / shown) the iteration is heavy and the frame shown is the PREVIOUS iteration's (**delta 1**).

## The rule (`advanceDraftBallAnim`, `ballAnim.ts`)

Display only; `advanceBallAnimCore` (state + RNG) is untouched and shared. With `lag = heavy + successCycle`:

| lag | displayed tile |
|---|---|
| 0 | the post-advance internal tile (light iteration, failed-roll cycle) |
| 1 | the pre-advance internal tile (heavy, or a successful-roll cycle) |
| 2 | the internal tile of the advance before that (heavy and a successful-roll cycle) |

`heavy` = mon pic opening/open or 3 rents confirmed (`core.ts` draft loop); `successCycle` = the ball is `moving` with `pendingRest > 0` before or after the advance (the cycle that started on `Random() % 5 == 0`, including its last tick). The grey period is `paletteAge` (`BALL_PALETTE_DELAY = 2`, `ballPaletteShown`).

**Gate (a modelling choice, `DraftScreenState.chainedDraft`)**: the rule is used on the chained round >= 2 drafts (`factoryRoundChaining.ts`) and by the ROM-view harnesses (`draftMenuFrames/ActionFrames/HoldFrames.ts`). The first rental (round 1) and the swap / prebattle screens keep the old trace-calibrated model (`advanceBallAnim`: 1 tick behind, 2 for slot 0's first cycle; ISSUES #7 / #9; `tests/ballAnimDisplayLag.test.ts`). Reason: the two references disagree by exactly one frame in the light phases, for ball tiles AND for cursor moves. The oracle traces (round 1, `tools/compare`) fit lag 1 / 1 (light / heavy); the ROM views (round >= 2, `romRoundDriver`, pixels) fit delta 0 / 1. Applying the views' rule to round 1 costs rent-3picks 157 -> 138 of 190 frames. The cause is unproven (round >= 2 ROM state vs the two harnesses' frame conventions); the flag records which reference each path is calibrated to.

## Pixels: the 8 rpa8b views (ball (advance, slot) pairs that differ in pixels)

| view | before (rpa8b) | after (bal1) |
|---|---|---|
| 2179400 / 2179410 / 2179441 (Scene off/on, refuse, 85 pairs) | 21 / 21 / 21 | **0 / 0 / 0** |
| 2179453 (refuse, 215 pairs) | 34 | 21 |
| 2999810 (339) | 61 | 23 |
| 2999811 (313) | 50 | **4** |
| 2999812 (337) | 45 | 8 |
| 2999813 (315) | 44 | 6 |

(`.integration/evidence/rpa8b/summary.txt` vs `.integration/evidence/bal1/summary.txt`; reproduce with `bal1/run-views.sh`.) The first-rent grey and the tile phase were pixel-checked; the first differing pair is now at advance 162 (was 34).

**Every remaining pair, with its cause** (`bal1/residual-pairs.txt`: advance, slot, engine tile, ROM struct tile):
- 2999810/812/813, slot 2, advances 162-170 (7 / 7 / 6 pairs; 2999811: 4 at 164-170): the third rent's confirm reveal (flash then window) drawn over ball box 2. In 164, 165, 168 the engine's and ROM's tiles are EQUAL, so the differing pixels (208 / 182 / 26 / 8 / 3 / 11 px) are the reveal's window/line content over the box, not the ball. At 162, 166, 170 the tiles differ by one advance while the window moves (the box shows the window edge): not a ball-display difference.
- 2999810, slots 0 and 1, advances 201-208 (16 pairs) and 2999812 slot 1 at 204: tiles equal (0 / 0, 16 / 16); 338 / 315 px: the chosen-mon pic of the late summary/confirm drawn over the boxes, not the ball.
- 2179453, slot 0 (and slot 1 at 126 / 163 / 171), 21 pairs: the engine's ball is **one advance ahead** of the ROM's (struct and screen: 56 engine tile 0 vs ROM 16, ... 168 engine 16 vs ROM 0). The ROM's slot-0 cycle after the RENT/RIGHT presses at 53..61 runs 1 advance later (a ROM CPU slip, the rpa10b class `rom-cpu-lag-frame-refuse`, one view); the engine's cycle timing is not changed (that would move RNG draws), so this is a real, named difference; at 126 the lead is 2.

## Trace scores (`npm run compare`, Scene ON oracle profile of `tools/compare`)

| trace | before | after |
|---|---|---|
| `rent-3picks.json` | 157 / 190 | **160 / 190** (frames 37, 113, 189 now match; frames 38, 114 fewer pixels: 1009 -> 819, 700 -> 510; nothing newly differs) |
| `rent-slot1.json` | 125 / 139 | **126 / 139** (frame 37 matches; frame 38: 1009 -> 819) |

The improvement is the first-rent grey period (applies to the old model too). The chained-draft model does not enter these round-1 traces. `npm run compare:differential -- abs1-tackle-hold-a-off abs1-lobby-hold-a-off abs1-faint-hold-a-off --base c03ac6deea`: PASS, 621 captures byte-identical (also accept-prebattle and battle1-swap-enemy-picker: 267 identical). Lists: `bal1/traces/`.

## Compare classes (narrowed)

`tools/integration/draftMenuReplay.ts` (the compare reads the ROM sprite's struct tile per advance):
- `ball-display-lag`: the engine's tile must be the ROM struct tile of the same advance or of the advance before (**trail 1**; was 2).
- `rom-cpu-lag-frame-refuse` ball window: **trail 2, lead 2** (was trail 3, lead 1). The trail 2 is 2179428 (ball logic 2 behind around a ROM CPU slip), the lead is 2179453 (1 at 11 advances, 2 at one); both differ in pixels, so the class tolerates a real difference there and says so.

Offline re-score of the stored drives (`bal1/rescore.sh`, 49 drives of `rpa8/b1` + `rpa10b/live`, engine re-measured): 43 applied (6 not applied) = **41 `matchExceptKnown` (18 `ball-display-lag`, 23 `rom-cpu-lag-frame-refuse`) + 2 `match` (2999821, 2999822), 0 DIFFERS** (`bal1/rescore-n22`). With the old windows and the new engine, 5 views would have been DIFFERS (`rescore-wide`): the new display is exact enough to need the narrower window, and the slot-0 success-cycle delay (above) is what removed the 1-advance lead the old lag-2 hid. Change-event offsets engine vs ROM struct: `bal1/offsets-after.txt` (all 0 or 1 except the six views named in the class).

## Census and gates

- Census seeds 0..199, Scene on and off, HEAD vs `census-final/{on,off}-19b62b2a5`: **flat events identical 200/200 in both**, segmentation identical, 0 type-sequence changes; off: 200/200 battles byte-identical; on: 198 identical, 2 changed battles (seeds 30, 136: a SING move-animation timing, -13 / -3 frames) that are NOT from bal1: the parent commit `c03ac6deea` census vs HEAD is byte-identical 2/2 shards (`bal1/census-digest.txt`). The census runs the battles, not the rental screen, so it cannot see the draft balls: it only shows nothing else moved.
- Importers of the four changed src files: 25 batches PASS; of the four changed tools files: 28 files PASS. `npm run test:gate`: 361 files, 2859 tests PASS. `npm run typecheck`: 0.
- New tests: `tests/bal1RentedBallDisplay.test.ts` (the engine's tiles on two ROM views' schedules vs the pixel-proven ROM tiles in `tests/fixtures/bal1-rental-view-*.json`; the display rule; the success-cycle delay; the grey period; the unchanged default). Both view tests fail with the chained path switched off.

## Not done / open

- Why round >= 2 is one light-phase frame earlier than the round-1 oracle: unproven (see Gate).
- The reveal window / chosen-mon pic over the ball boxes (residuals above) is not ball logic; the engine's window timing is a separate step.
- 2179453's slot-0 lead is a ROM CPU slip; the engine's logic timing is deliberately not moved.
