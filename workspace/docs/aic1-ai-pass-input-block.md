# aic1: the opponent's AI pass blocks the action menu's input (ROM measurement, model, decision)

Question (follow-up of rpa12, `docs/parity-mac/round-replay.md` "A ROM difference, proved"): after a turn the next action menu is drawn but the ROM reads no key while the foe's AI scores its moves.
Can the engine predict, exactly, for how many frames, so the menu can take no key and freeze the bounce for that long?

**Decision: no. No `src/` change.** The ROM measurement is solid and the class is real, but the length of the pass is not predictable to the frame from anything the engine has: the best held-out exact-frame result
is 62.7 % (turn split) and 45 % (seed split), against the 90 % bar. What this step adds is tools, the measurement, and a compare class for the rpa12 rows (`rom-ai-pass-input-block`, tools only).

## What the ROM does (measured)

`AgbMain` runs `ReadKeys` -> `BattleMainCB1` (the controllers and the AI) -> `BattleMainCB2` (`AnimateSprites`, `BuildOamBuffer`, text, tasks) -> `WaitForVBlank`. The player's menu is installed early in the pass
(`HandleInputChooseAction` is the controller at the next boundary: rpa12's `menuReady`), and `OpponentHandleChooseMove` (`battle_controller_opponent.c:1551`, call at 1567) then runs `BattleAI_ChooseMoveOrAction`
(`battle_ai_script_commands.c:382`) inside the same pass: `Cmd_get_how_powerful_move_is`, `Cmd_if_can_faint` -> `AI_CalcDmg` ... For `B` frames no pass reaches its top, so no key is read and no `AnimateSprites` runs.
`B` = the first frame whose `ReadKeys` finds the controller on the choose-action state, minus the first VBlank frame that shows it.

Tool: `tools/audio/aiPassTracer.py`, hooked into the drive by `ROM_AI_PASS_OUT=file` (`soundEventProbe.py drive_lab`; unset = no change to the drive, and the four pixel re-drives' traces equal the earlier runs' of the same seeds, event for event). At the start of every
action-selection round it restores the save state two frames back, single-steps the CPU through the same frames with the driver's own keys and on with no key until the first `ReadKeys` after `BattleAI_ChooseMoveOrAction` returned,
logging every `ReadKeys`, `VBlankIntr`, `AnimateSprites`, every `Cmd_*` entry (cycles to the next entry), `AI_CalcDmg` / `TypeCalc` counts, the foe's and own `gBattleMons`, the AI flags and a screen hash per frame boundary; then restores the live state.
The trace of the first menu of a battle is not taken (the ring is not full yet): the rows below are the menus after a turn, i.e. rpa12's turn >= 1; "turn 1 keeps #87's path" is untouched.

Batch (`.integration/evidence/aic1/`, `job.sh SEED SCENE` = `romDriveSeed.sh` with the tracer): **26 drives, 557 turns after the first, 18 seeds Scene OFF (challengeNum 0, 1, 2, 3, 4, 5, 6) and 8 seeds Scene ON.** Every drive's ROM decisions equal the engine's
(`matched == engineStates`, no divergence, all 26). Report: `python3 tools/audio/aiPassModel.py RUNS [PXRUNS]`.

| | Scene OFF | Scene ON |
| --- | --- | --- |
| turns / seeds | 376 / 18 | 181 / 8 |
| challengeNum < 2 (no AI script: `GetAiScriptsInBattleFactory` mask 0) | B = 0 on 90 / 90 turns | B = 0 on 16 / 16 |
| challengeNum >= 2: turns | 286 (14 seeds) | 165 (7 seeds) |
| B mean / median / max | 2.55 / 2 / 16 | 2.33 / 1 / 15 |
| B >= 1 / B >= 3 | 91 % / 31 % | 85 % / 34 % |
| AI flags 1 (bad-move check only) | 175 turns, B mean 1.33, max 4 | 94 turns, mean 0.90, max 4 |
| AI flags 7 (+ try-to-faint, viability: high streaks) | 111 turns, B mean 4.47, max 16 | 71 turns, mean 4.23, max 15 |

B histogram, Scene OFF, challengeNum >= 2: 0:25 1:79 2:92 3:15 4:27 5:30 6:4 7:3 8:3 9:3 10:1 11:1 14:1 15:1 16:1. Scene ON: 0:25 1:64 2:20 3:10 4:15 5:23 6:2 7:2 10:2 15:2. The two scenes behave alike (the pass does not depend on the scene).

**The sprite bounce freezes.** `AnimateSprites` runs once per pass, in `BattleMainCB2`, after the pass's `BattleMainCB1`: in each of the 401 turns with B >= 1 the blocked window holds exactly one entry (the pass's own, at its end): 401 of 1113 blocked frames
see one, the other 712 do not (`aiPassModel.py`, "sprite animation"). **The picture freezes too**: with a screen hash per frame boundary (4 drives, 66 turns with B >= 2, seeds 2179800 off and on, 2179804, 2179805), 264 of 330 frame
transitions in the window left the whole screen unchanged, and in all 66 turns the only changing transition is the pass's last frame (the `AnimateSprites` + OAM upload): B - 1 frozen frames, then one that moves.

## Cycle table (451 AI turns, both scenes; cycles from a `Cmd_*` entry to the next one)

Mean pass = 718,593 cycles = 2.56 frames (1 frame = 280,896 cycles); the pass's start phase and its pre-AI work (mean 50,603 cycles from the pass's top to `BattleAI_ChooseMoveOrAction`) and tail make up the constant K of the model.

| command | calls / turn | mean cycles / call | share of the AI's cycles |
| --- | --- | --- | --- |
| `Cmd_get_how_powerful_move_is` | 7.0 | 65,211 | 63.4 % |
| `Cmd_if_effect` | 486.6 | 295 | 20.0 % |
| `Cmd_if_type_effectiveness` | 3.3 | 13,398 | 6.2 % |
| `Cmd_if_can_faint` | 1.6 | 27,113 | 5.9 % |
| `Cmd_if_user_goes` | 0.2 | 46,133 | 1.1 % |
| `Cmd_end` / `Cmd_if_equal` / `Cmd_get_ability` / `Cmd_if_move` | 6.9 / 17.3 / 6.1 / 8.3 | 850 / 286 / 500 / 366 | 0.8 / 0.7 / 0.4 / 0.4 % |

`AI_CalcDmg` 13.0 calls per turn. The per-call cost is data-dependent (`__umodsi3` / `__divsi3` loops inside `AI_CalcDmg` and `TypeCalc`, one `Random()` draw for the roll): the means above hide a wide spread from board to board
(the fits below show it as error, not as a measured range).

## Model accuracy (the decision)

`B_pred = floor((K + predicted AI cycles) / 280896)`, K fitted on the training half (451 AI turns; held-out half exact-frame accuracy; every other turn, and every other seed):

| predictor of the AI's cycles | turn split: held-out exact / within 1 | seed split: held-out exact / within 1 |
| --- | --- | --- |
| ceiling: the ROM's own AI cycles (perfect), K = 149,000 | 99.6 % / 100 % | 98.3 % / 100 % |
| exact ROM command counts x mean cycles per command | 44.0 % / 88.4 % | 25.8 % / 57.5 % |
| exact ROM command + `AI_CalcDmg` / `TypeCalc` counts, least squares | 49.3 % / 91.1 % | 26.7 % / 80.0 % |
| board only (foe's moves: power > 1, PP, fixed damage; per AI flag set), least squares | 62.7 % / 89.3 % | 45.0 % / 70.8 % |

Reading: the frame phase and the constant tail are not the problem (the ceiling row: with the true AI cycles the rule is 98-99 % exact). The AI's cycle count is: even with the ROM's exact command counts (more than the engine can offer:
`factoryAiDecisionPolicy.ts` and friends are a port that does not execute the AI script, so engine-side command counts would need new instrumentation) a per-command table is off by 297k..887k cycles rms (1.1..3.2 frames), because the cost
of one `get_how_powerful_move_is` or `if_can_faint` depends on the stats, types and HP it divides. The AI's cost is not a function of "counts" at the exactness a frame needs, and the 90 % bar is out of reach by 27 to 45 points on the held-out half.
A rule that is the wrong frame count on 37 % (turn split) to 55 % (seed split) of the turns is not a faithful timing, so none is implemented. The engine's `lockedHandoffFoeAiChoiceDelta` (the locked handoff only) is untouched.

Not tried: modelling `AI_CalcDmg` itself (per-call cycles from the damage formula's operands: a cycle-accurate port of `__udivsi3`/`__umodsi3` over the engine's own stats, ~ the work of a CPU model of the ROM's division routine); that is the only path to the missing accuracy and
it is a project of its own (the ceiling shows the rest of the rule is ready).

## The compare class (tools only): `rom-ai-pass-input-block`

`tools/integration/actionReplay.ts` `aiPassBlockedFirstKey`, used by `battleActionCompare`: a `menu-wander` / `menu-b-start` visit at turn >= 1 whose first press is lost to the pass keeps `match: false` and gets `knownDifference: "rom-ai-pass-input-block"`
and `matchExceptKnown: true` (the battle's `knownBattleAction`, rolled into the battle's `matchExceptKnown` by `soundCensusRomReplay.ts`) when ALL of: the ROM's row 0 drew `Random()` (the AI's, inside the press's window) and the engine's none;
the ROM cursor stayed on the key (lost); rows 1.. have the same key, frame, frames-to-next-input and draws on both sides; and each side's cursors are exactly the 2x2 action menu applied to its own keys (the ROM's with the first key dropped).
Turn 0 (the first menu) is never covered, nor `move-b` or any other row. The text actions' `menuReady` row has its own function (`textActionKnownRows`, rpa12c: B bounded 0..16, > 0 only at challengeNum >= 2).

Press-phase proof (the rows are real: `.integration/evidence/rpa12/batch/Bmwt2`, `Bmbt2`, seed 2179811, challengeNum 2; `tests/aic1AiPassBlock.test.ts` carries them):

| row | ROM | engine | proof from the aic1 trace |
| --- | --- | --- | --- |
| `Bmwt2` turn 2 `menu-wander`, row 0 | RIGHT at frame 0 not taken (cursor 0), 1 draw | RIGHT taken (cursor 1), 0 draws | seed 2179811, the menu after the 2nd turn: B = 2 (frames 0 and 1 of the menu blocked); the press at frame 0 is inside the window |
| rows 1, 2 | DOWN at frame 2: 0 -> 2, LEFT 2 -> 2 | 1 -> 3, 3 -> 2 | frame 2 >= B: taken; the cursors differ only because of row 0 (the 2x2 check); equal from row 3 on |
| `Bmbt2` turn 2 `menu-b-start`, row 0 | B at frame 0, 1 draw | 0 draws | same window (B = 2); the key is a no-op either way, the draw is the AI's |
| seed 2179800, text-stray turn 0 sweep (rpa12) | RIGHT n frames after the move's A not taken for n = 690..701, taken for n >= 702; menu state seen at 694 | engine takes it from 691 | the trace of the same menu (start frame 691): B = 8 = 702 - 694 |

Every seed's B at the same menu (the turn rpa12 calls turn 1 is trace 0, turn 2 is trace 1): 2179810 B = 0 (challengeNum 0: `Bmwt1` / `Bmbt1` MATCH), 2179811 B = 2 (DIFFERS, now the class), 2179800 B = 8, 2179802 B = 4, 2179803 B = 2, 2179805 B = 5, 2179801 / 2179806 B = 0.

## Not done / limits

- No `src/` change, so no census, `compare:differential`, `npm run compare` or importers run (their gates apply only to a src change). Tools-side gates: `npm run typecheck` = 0, `tests/aic1AiPassBlock.test.ts` + rpa9 / rpa11 / rpa12 tests + `executableFrontierRatchet` green.
- The pixel check covers 4 drives (66 turns), not all 26. The first action menu of a battle is not traced (rpa12: not blocked there, why not found).
- The cycles are CPU-stepped masterCycles; K absorbs the pass's start phase, so the "frame phase at the start" is not a separate fitted input (the ceiling row shows it is not needed).
- The traces and the report live in `.integration/evidence/aic1/` (not committed): `runs/{off,on}/ai-SEED.json`, `runs-px/`, `report.txt`, `job.sh`.

## aic3: the rule, applied (2026-12-23; ISSUES #248; evidence `.integration/evidence/aic3/`)

aic1 set a 90 % bar and declined; aic2 (`.integration/evidence/aic2/report.md`) showed that simple rules beat today's B = 0 in both seed-split directions. aic3 applies one under `docs/faithful-timing.md` D4 (one deterministic
dominant measured policy, residuals quantified, no capture- or species-indexed table). aic2's per-move-effect table was not used: it memorises its 14 seeds.

**Choice (`eval.py`, `eval_mode.py` on aic2's `dataset.json`: 451 ROM AI turns, 14 seeds, both scenes).** Two candidates: (a) one B per AI mask; (b) one B per (mask, rls1's damaging-move count: power > 1, PP > 0, not
Focus Punch; the same `foeAiDamagingMoveCount` that `lockedHandoffFoeAiChoiceDelta` now calls). Each cell is fitted as the mode of its training turns (as aic2's constant); the median and the rounded mean were checked too and give
the same ranking.

| rule | leave-one-seed-out ex / w1 / mean abs err | split A->B ex / mae | split B->A ex / mae |
| --- | --- | --- | --- |
| B = 0 (before) | 11.1 % / 42.8 % / 2.47 | 0.0 % / 4.22 | 15.1 % / 1.83 |
| (a) per mask (1 -> 1, 7 -> 5) | 32.8 % / 74.9 % / 1.15 | 33.3 % / 1.57 | 39.3 % / 0.81 |
| **(b) per (mask, damaging count)** | **38.6 % / 78.5 % / 1.00** | **45.0 % / 1.57** | **48.3 % / 1.29** |

(b) has the lower LOSO error and beats B = 0 on mean error and exact share in both directions, so it is the rule. Table (`ACTION_MENU_AI_PASS_INPUT_BLOCK_FRAMES`, `battleResolutionPresentation.ts`):

| damaging moves | 0 | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- | --- |
| mask 1 (challenge 2-3): B, ROM turns | 0 (50 of 50 turns) | 1 (59 / 59) | 1 (78 of 129; 2 on 51) | 2 (23 of 31; 4 on 8) | 2: no ROM turn, nearest measured count |
| mask 7 (challenge >= 4): B, ROM turns | 1: no ROM turn, nearest measured count | 1 (6 of 8) | 2 (36 of 78; 4 on 24) | 5 (45 of 59) | 4 (10 of 37; spread 3..16) |

Mask 0 (challenge < 2, no AI script) and a locked foe (STATUS2_MULTIPLETURNS / RECHARGE, no AI run; rls1's gate) give B = 0. The first menu of a battle keeps #87's path (no block).

**Engine.** `settledCommandForResolutionHandoff` (the action menu after a resolved turn, also after a forced switch-in) sets `aiPassInputBlockFrames` on the command presentation. While it is > 0 on the action menu,
`battleCommandAiPassReadLost` is true: `core.ts` skips that tick's key read like rpa18's `summaryReadLost` (no `newKeys`, `keyRepeat` not advanced), and `advanceBattleCommandPresentation` counts it down with no bounce step
(the ROM runs no `AnimateSprites` in the pass). The orchestrator-level drivers that mirror core's read loss do the same (`soundCensusRomReplay.ts` step, and its menu wait `phase()` waits out the block before a pulse).
`battleScene.ts`'s `actionMenuInputReady` is the legacy Battle-2 route and is not involved. No RNG, decision or outcome change (Tier-1: same kernel trace and AI history for presses after the block).

**How a player meets it.** For B frames after the next menu is drawn the ROM's `ReadKeys` does not run: a tap that starts and ends inside them is lost; a key still held when the pass ends is a new press on the
first frame after it (`newKeys` is the difference to the last sample, taken before the pass). The engine does the same from its key reader. The player's sprite and healthbox bounce hold still for those frames.

**Residual (D4).** The rule is right on 38.6 % of held-out ROM turns (LOSO), within one frame on 78.5 %, mean error 1.00 frame (was 2.47). Mask 1 is the good half; mask 7 with 3-4 damaging moves spreads 3..16 frames (the
`AI_CalcDmg` division loops, aic1: the only path to more is a cycle model of the damage formula). In-sample on all 451 turns: Scene OFF 59.8 % exact / 0.75 mean error (B = 0: 8.7 % / 2.55), Scene ON 82.4 % / 0.44 (15.2 % / 2.33).

**ROM proof (fresh drives, `rom/{before,after}`, Scene OFF, `REPLAY_BATTLE_ACTION=0:1:menu-wander,0:2:menu-wander`, the same ROM drive on both sides; before = the base src checked out, after = aic3).** Seeds 2179811
(challenge 2), 2179802 (2), 2179803 (3), 2179805 (6), 2179800 (6): 10 post-turn menu visits.

| | before | after |
| --- | --- | --- |
| visits whose cursors / frames / `after` equal the ROM's on every row | 0 / 10 | 8 / 10 |
| rows equal (all fields) | 64 / 100 | 84 / 100 |
| `matchExceptKnown` | 4 / 10 (`rom-ai-pass-input-block`) | 8 / 10 (`rom-ai-pass-draws-window`) |
| exact `match` | 0 / 10 | 0 / 10 |

No visit is an exact match on either side: once both sides lose the same key, the rows differ only in `draws` (the ROM's AI draws `Random()` inside the row's window, the engine's AI draws at the commit). That is the new
compare class `rom-ai-pass-draws-window` (`actionReplay.ts` `aiPassDrawsOnlyRows`: turn >= 1, challenge >= 2, every row equal but `draws`, a differing row's ROM draws >= 1 where the engine's are 0, at a frame <= 16).
2179802 stays DIFFERS both ways: the ROM loses the first two keys (aic1: B = 4), the engine (2 damaging moves at mask 1) one.

**Known regression.** `tests/tbd8SpeedBoostAfterWeatherTick.test.ts` `tbd8-pu-dig-s1-on` (ROM lab, challenge 2, foe Dig x 4: the engine's B = 2 at mask 1 / 4 damaging moves, a cell with no ROM turn): turn 2's
Speed Boost print -> next turn's first print is ROM + 4 rows, the test allows 0..2. The lab's 2-frame A pulse lands on menu frame 0 and is lost in the engine, not on the ROM. Not re-pinned (a ROM lab, not a soak seed).

Not done: no new ROM AI traces (the brief: aic2's data only); the per-(mask, count) cells with no ROM turn (mask 1 x 4, mask 7 x 0) are unmeasured.
