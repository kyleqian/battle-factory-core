# aud251 S11 scoreboard refresh: sections of 2026-11-26 (archived 2026-11-28, Cleanup 2, cln21)

Moved unchanged from `docs/aud251-s11-scoreboard-refresh.md` (the live doc keeps an index of the moved section names). Section names are the step ids the handoff, PROGRESS and supervisor notes cite.

## fpl3 (main ts lane, Scene OFF profile, ROM labs in both scenes): fps1's Focus Punch pre-pass start -4 LANDED for the handoff-opened pre-pass only

Base `0dbc8a7ac` (engine `5f8e02d71`); code + pins `f612dd1cb`. Presentation / sound timing only: no rule, damage, RNG or event-order change; one ROM-faithful play change, named: in a turn that opens with a Focus Punch pre-pass the confirm handoff after the Fight-menu A press lasts 4 frames longer (resolution starts 4 frames later; no press gate moves). Evidence (git-ignored): `.integration/evidence/fpl3/` (`t2-{base,after}`, `lab-{base,after}`, `cen`, `gate.txt`, `imp-run.txt`).

**What separates the two pre-passes (source-named).** fps1's start fix is a 4-frame hold in `advanceBattleResolutionConfirmHandoff` at `stop-bounce-request` (the handoff that follows the Fight-menu A press, `focusPunchPrePass`). A pre-pass in an appended continuation segment (`appendResolutionSegment` from `appendBattleResolutionActionContinuation`: fpl2's locked Bounce turn after a Leftovers heal, no menu, no handoff, `forcedTurnPrePassAfterItemHeal`) never sees the hold, so its command start is not 4 rows later and the terms that were fitted behind the held start must not give 4 rows back. `projectBattleResolutionCommands(..., prePassHandoffHeld = true)` takes the segment's origin (continuation = false; `unheldPrePassRows`): the unheld terms are the recipe's old values.

| term | handoff-held (recipe) | continuation (as before fps1) |
|---|---|---|
| handoff hold at `stop-bounce-request` | 4 frames | none (no handoff) |
| SE 171 script age (`FOCUS_PUNCH_SETUP_SCRIPT_AGE` / `_UNHELD_`, picked by the command's `unheldPrePass`) | 1 | 5 |
| fallback action lead (no USEDMOVE next) | 7 | 11 |
| `BODY_SOUND_LEAD_ROWS` 264 | 2 | -2 |
| lost-focus strike print lead after a message / an hp row | 13 / 3 | 17 / 7 |

**Numbers (labs `labCompare.sh --scene both --match-damage`, ROM captured once, the engine re-run; mass SUMMARY, base -> after).**
- `aud250-focuspunch-opponent-on` ON 12 -> 4, OFF 3 -> 1; `aud250-focuspunch-player-on` ON 12 -> 4, OFF 3 -> 1 (the 12 -> 4 of fps1).
- **fpl2 (the known defect): `fpl2-focuspunch-forced-on` ON 23 -> 23, OFF 4 -> 4, every SE row identical (fps1's ungated recipe: 23 -> 27); `fpl2-focuspunch-forced-leftovers-on` turn-2 SE 171 ROM 2289 / ENG 2290 (+1) unchanged, its other SE rows identical; whole-lab mass ON 1,609 -> 1,573, OFF 6 -> 2 (the turn-1 pre-pass is handoff-held and now lands; the turn-2 strike tail stays the standing shape mismatch of fpl2).** `fpl2-focuspunch-forced-on` PRINTS mass 49 -> 45 (ON), 45 -> 41 (OFF).
- `mechanic-focus-punch-*` (damaged / undamaged / opponent-breloom-starmie / player-breloom-starmie / player-breloom-staryu): ON 13 / 7 / 6 / 7 / 10 -> 11 / 1 / 2 / 1 / 2, OFF 3 / 3 / 3 / 3 / 6 -> 1 / 1 / 1 / 1 / 2.
- T2 (`rescoreAll.sh`, `t2-base` re-measured on this tree: ON 2,500 / exact 4,509 / offset 1,368, OFF 353 / 950 / 183): **ON 2,500 -> 2,340 (exact 4,519, offset 1,358), OFF 353 -> 331 (exact 950, offset 183), 0 missing / 0 extra both scenes.** ON is 20 better than fps1's own 2,360: **s1415 si101 stays 15** (fps1: 15 -> 35). `winmass.py` windows: s310 si5 42 -> 8, si7 7 -> 5, s1415 si79 / si87 7 -> 1, si81 / si85 / si91 -16 each, si95 60 -> 18, si97 20 -> 0, si99 27 -> 25; no other window moves.
- Census 0..199 both scenes (`lsd194Census.sh` + `rst197CensusDelta.py --digest`, `0dbc8a7ac` vs `f612dd1cb`): eventsDigest + error identical 200 / 200 ON and OFF, 0 type-sequence changes (5 battles per scene carry a changed command timing); no `tree/` copies left.
- Tests: the 306 files importing `moveAnimSounds` / `battleResolutionPresentation`, `tests/animation/live*`, `fam1*`, every Focus Punch file, `randomRoundSoak*`, `lbrd` green (3,130 tests); `battleSoundTable.ts --check` current; `tests/helpers/iu120Rows.ts` mirrors no Focus Punch / pre-pass lead (only the shared post-row-side and shape-A id tables, untouched). `npm run typecheck` clean, `npm run test:gate` 361 files / 2,851 tests green, `npm run build` ok.

**Pins (re-pinned as fps1's patch had them; each names the origin).** `fpp150FocusPunchPrePassPresentation` (OFF handoff 1 -> 5 frames; glyphs 72 / 109 / 215 -> 76 / 113 / 219, ON 72 / 199 / 305 -> 76 / 203 / 309, `pass` true -> false), `fpc180FocusPunchLive` (OFF `[72, 109, 209, 246]` -> `[76, 113, 213, 250]`, ON 299 -> 303, `5 + u` cards +4, fallback hold `LEAD - 9`, fpr1 lead -2 -> 2) and `ont193SceneOnTails` (ON `[199, 424]` -> `[203, 428]`, `[199]` -> `[203]`, OFF `[109, 246]` -> `[113, 250]`): these compare turn-order-anchored rcp143 R4 / fpc177 rows, which are 4 rows earlier than the commit-relative labs and T2 windows (the open conflict named in the fps1 section stands: a ROM capture of the R4 focus arm with its A press frame would settle which origin the pins should keep; the three commit-relative sources and 140 T2 rows say the engine was 4 early). New pin `tests/fpl3UnheldPrePass.test.ts` (hold 4, ages 1 / 5, fallback 7 / 11, USEDMOVE lead untouched, body lead 2 / -2, lost-focus 13 / 3 and 17 / 7, the command flag).

**Left.** The continuation (forced-turn) pre-pass is pinned by one lab pair and one T2 window (s1415 si101, unchanged at 15; the `-4` there is a fitted term of fpl2's `+11`, not a separate rule). The unheld lost-focus and fallback leads (17 / 7 / 11) have no ROM window of their own (no lab of a forced turn with a lost-focus strike or a non-USEDMOVE next print); they are the pre-fps1 values, kept by construction. s310 si5 strike print and SE 152 / 228 / 102 (-1), s1415 d49 SE 144 +2, d47 SE 135 +1: D4-sized.

## prz2 (ts lane, main tree): prz1's paralysis recipe landed

**Landed (`d109585cd`):** `tools/integration/prz1/recipe.patch` as measured (`ACTION_TRANSITION_NEXT_PRINTS` += `STRINGID_PKMNISPARALYZED` both scenes; `PRE_MOVE_PARALYSIS_STATUS_ANIMATION_TIMING` 64 + 1 for `BattleScript_MoveUsedIsParalyzed`, Scene ON; `statusAnimationScriptAge` PRZ at 0 (a one-line addition to the SLP / CONFUSION / INFATUATION list, fbs1 adds FRZ / BRN to the same line); `paralysisSecondaryNext` hp tail 7 before a neutral-hit PRZ, ON). Presentation / sound timing only; no rule, damage, RNG or event-order change.

| | base `c2cdbf4a3` | prz2 |
|---|---|---|
| T2 ON mass / exact (25 seeds) | 2,340 / 4,519 | **2,246 / 4,527** (-94 / +8), 0 missing / 0 extra |
| T2 OFF mass / exact (24 seeds) | 331 / 950 | 331 / 950 (unchanged), 0 / 0 |
| labs, 13 prz1 candidates (`labCompare --scene auto --match-damage`) | `chs1-prz-short-on` PRINTS mass 13 (exact 1) | PRINTS mass 1 (exact 2); SE mass stays 0; the other 12 identical (`bht1-status-*` stay 114, a damage-roll difference) |
| labs, five PRZ labs in Scene OFF (`--scene off`) | identical before / after | |
| census 0..199 eventsDigest (`lsd194Census.sh`, `rst197CensusDelta.py --digest`) | | 200 / 200 identical ON and OFF; ON 14 battles' commands changed, OFF 0 command changes at equal type sequence |

**Scene OFF note: LANDED by sse1 (ROM-measured, the entry stays in both scenes; see "sse1" below).** Original note, not ROM-measured at the time: `STRINGID_PKMNISPARALYZED` as an action-transition print also applies in Scene OFF (the rule is scene-independent: `MoveUsedIsParalyzed` is reached through `attackcanceler` like the confusion / asleep / in-love heads), so in 34 of the 200 census battles per scene the OFF command list gains the transition `move-animation` pause before a paralysis head that follows another action (e.g. seed 2, after "used LIGHT SCREEN!"). T2 OFF sound and every OFF lab are unchanged, but no OFF lab or T2 OFF window has a full-paralysis head after another action, so that OFF row count is source-derived, not a ROM receipt. Left for a lab: one OFF lab with a first mover's action then a paralysed second mover (ROM seed scan).

**Tests:** `tests/sa125StatusAnimationCommand.test.ts` and `tests/sag130StatusSeGate.test.ts` get a named PRZ exception (`prz2PreMoveParalysisOffHold`: the OFF "can't move" head print 64 + 3 is read at the ON 64 + 1, ROM rows T2 ON s165 si41 / si43, s3738 si93, s5569 si39; `prz2NeutralHitParalysisNext`: the ON hp before a neutral-hit PRZ, bar + 1 + tail 7, is read at the OFF 28-row floor, ROM rows T2 ON s2741 si5, s2230 si3 / si7 and lab `chs1-prz-short-on`), like cfa1 / chs1 for confusion: sa125 181 anchored / 35 unanchored (limit unchanged), sag130 184 / 20. `tests/lbrd.test.ts` RETIRE_SEED 10 -> 0 (10's retire case lost its continuation, Received "loss"; a scan of 0..15 found 0 / 2 / 4 / 13 / 14 passing it). `tests/helpers/iu120Rows.ts` has no PRZ row; the `tests/animation/live*` and `tests/fam1*` files (82) pass; `battleSoundTable.ts --check` current.

**Left:** S3 Static (s2 si35, 7 mass): needs about +10 rows before the PRZ for the skipped `HitFromAtkAnimation+0xa` / MoveEnd / ApplySecondaryEffect rows; the engine has no event for them, so it is not built (new events would need the ability provenance; one T2 window). The D4-sized remainders (s2230 si3 +2 / si7 -1, s5569 si33, s8612 si29 / si37) and s2230 d1 Bounce +3 are untouched. Evidence: git-ignored `.integration/evidence/prz2/` (`lab-base`, `lab-after`, `labOFF-*`, `labP-*`, `t2-base`, `t2-after`, `cen`).
## fold1: land fbs1 / wsh3 / sbr1 / rar1 (side lane; one commit each, tip `4544326da`)

### What landed

| Commit | Recipe | Change | Pins moved |
|---|---|---|---|
| `ccbdf6059` | fbs1 | `FRZ` / `BRN` in the age-0 list of `statusAnimationScriptAge` (ROM `MoveEffectFreeze` / `MoveEffectBurn` +0x2 row) | none; the 12 `fbs1-*-player-*.json` labs' top-level `seed` 1 -> 14 so they reproduce the ROM captures |
| `dd2eb62f5` | wsh3 | `WISH_HEAL_MESSAGE_TAIL_LEAD = 5`: Wish heal SE plays 5 rows later behind a message tail (ROM SE = MoveEnd + 46 in all four s3738 windows) | none |
| `73340e2b6` | sbr1 | `LOSS_RECALL_ITEM_HEAL_LEAD_FRAMES = 17` (ROM `LostPrintTrainersWinText+0x11` SE 15) after an ItemHealHP event; new lab `sbr1-loss-shellbell-ko-off` + `tests/sbr1LossShellBellRecall.test.ts` pin frame 5907 | none (new pin) |
| `4544326da` | rar1 | `leadFrames: 1` on the "was dragged out!" print, **Scene ON only** (adaptation, see below) | `tests/randomRoundSoak.test.ts` `runSeed(19)` -> `runSeed(4)` (seeds 4 / 14 / 16 / 46 / 47 carry 14) |

### Labs and T2, before -> after

- fbs1: ON labs mass down to 0 / 1 in the fbs1e set; 25 primary-status controls identical; the no-message labs measure +6 mass each (the documented separate -5 hp -> status start gap, not chased). T2 ON 2,500 -> 2,483.
- wsh3: 6 labs identical to the recorded numbers. T2 ON 2,483 -> 2,451.
- sbr1: new lab SE 15 +7 -> 0 (mass 11 -> 4). T2 OFF 353 -> 339.
- rar1: second window = 12 new labs `rar1-roar{,b}-{onix,pikachu,butterfree}-{on,off}` (dragged-in names of 4 / 7 / 10 letters, press grids a / b one row apart; `tools/integration/rar1/makeLabs.py`, `phase.json`). The recipe as written takes ON from -2 (grid b) to +0 in all six ON labs, but **regresses OFF to +2 on grid a** (base OFF is exact on both grids). Landed as an ON-only lead (`sceneOnMoveAnimationSeen`): all 12 labs +0 on both grids. T2 ON 2,451 -> 2,434 (exact 4,516 / offset 1,361). T2 OFF unchanged (the lead cannot fire in OFF).

T2 ON chain: 2,500 base -> 2,483 (fbs1) -> 2,451 (wsh3) -> 2,434 (rar1). T2 OFF: 353 base -> 339 (sbr1).

### Checks on the tip

- Census seeds 0..199, both scenes, vs `0dbc8a7ac`: eventsDigest + error identical 200 / 200 on ON and OFF (21 / 8 battles carry a changed command timing field, no type-sequence change).
- `npm run typecheck`, `npm run test:gate` (361 files / 2,851 tests), `npm run build` green; `battleSoundTable.ts --check` current; `tests/fam1*` 6 files / 286 pass; `tests/animation/live*` 76 files / 981 pass; randomRoundSoak, lbrd, msg2, etp1 and the forced-switch / prompt-gate files pass.

### Left

- The -5 hp -> status start gap in the no-message fbs1 labs.
- wsh3: the hp-tail windows (d30 -10, d6 0).
- rar1: ON accepts the press 1 row early in the labs but starts the message on the ROM row in T2 (the engine's accept formula is 1 row early in both scenes; OFF is already exact). Whether the ON message start in labs and the accept formula have a common source is unmeasured.
## t2x1 (integration lane, measurement only): held-out corpus T2X, 12 fresh seeds per scene, current engine scored; nothing landed

Base `9497c5fbe` (engine `5f8e02d71` + fpl3). **No `src/` or `tests/` change** (the one scratch edit below was reverted; `git diff -- src tests` empty). Evidence (git-ignored): `.integration/evidence/t2x1/` (`corpus/` the ROM captures, `t2x/` the rescore, `t2x-scoreboard.{txt,json}`, `an/` the t2k4 chain, `classes.txt`, `detail-{on,off}.txt`, `permove-*`, `repeats-*`, `bigwin.txt`, `big3.txt`, `s-mh/` + `s-mh-t2/` the scratch rescore, `t2-base-on/` T2 re-scored on this tree). Tools: `tools/integration/t2x1/` (`drawSeeds.py`, `candidates.txt`, `runq.sh`, `recipe.patch`).

**Method.** Draw: `random.Random(20261126)` over 1..9999, skipping the 27 T2 seeds, Brain seeds (`seed % 49` in {26, 33}) and duplicates (`drawSeeds.py 40` -> `candidates.txt`, in draw order). Capture: `runq.sh SCENE CUTOFF` per scene (`romDriveSeed.sh` chain, then `aud248RunSeed.sh` ROM sound pass, exactly the T2 chain), accepting a seed only when stop = outcome, every engine state matched, no divergence / engine error and the frozen timeline equals the drive; a reject moves to `rejected/`. **The first 12 candidates were all accepted in both scenes (0 stalls, 0 rejects): 7778 7289 520 1328 4774 5321 3686 4827 1706 6687 5654 4037**, `on.seeds` = `off.seeds`. Score: `tools/audio/rescoreAll.sh .integration/evidence/t2x1/t2x .integration/evidence/t2x1/corpus` (unchanged, `--romdrive` cadence) + `soundScoreboard.py`; classes: `T2K4_DIR=.../an SEEDS_DIR=<abs corpus> t2k4/cmd.sh`, `t2k4/attr.py`, then `t2k10/classes.py`, `t2k11/{detail,permove,repeats}.py`, `t2k12/bigwin.py`, `t2k14/big3.py`; probes `t2k4/probe.sh` for s4827 ON d22, s5654 ON / OFF d23, s5321 ON d26, s4037 OFF d20, s7289 OFF d6.

**(1) Totals, T2X (12 seeds) next to T2 (T2 re-scored on this tree: ON 25 seeds 2,340 / 4,519 / 1,358, OFF 24 seeds 331 / 950 / 183).**

| scene | exact | offset | missing | extra | mass | matched rows | mass / matched | T2 mass / matched |
|---|---|---|---|---|---|---|---|---|
| T2X ON | 1,730 | 961 | 0 | 0 | 6,308 | 2,691 | 2.34 | 0.40 (2,340 / 5,877) |
| T2X OFF | 362 | 144 | 0 | 0 | 6,197 | 506 | 12.25 | 0.29 (331 / 1,133) |

ON families (exact / offset / mass): move-animation SE 1,420 / 765 / 5,399, stat 30 / 37 / 189, cry 51 / 34 / 127, battle-controller 225 / 124 / 577, bgm 4 / 1 / 16. OFF: stat 44 / 23 / 848, cry 60 / 25 / 235, battle-controller 255 / 94 / 5,096, bgm 3 / 2 / 18. **T2X is worse than T2: 6x (ON) and 42x (OFF) per matched row.** The mass is concentrated, not spread: three seeds carry most of it (ON s5654 2,002 + s4827 1,937 of 6,308; OFF s7778 2,778 + s5654 2,748 of 6,197). Without s5654 / s7778 / s4827 the other nine seeds are ON 2,192 (243 / seed vs T2 94 / seed) and OFF 525 (58 / seed vs T2 14 / seed): still 2.6x / 4x T2, i.e. T2 does not cover these classes. The large windows are multi-hit loops (OFF) and Spike Cannon / Spikes / Leech Seed turns (ON) in 3 of the 12 seeds; whether T2 holds such turns at all was not checked.

**D4 share (|step| <= 2, the VBlank-phase size).** ON 1,044 of 6,308 mass (17%), 201 of 321 windows; OFF 164 of 6,197 (3%), 49 of 96 windows. `|step| >= 3`: ON 5,264 mass in 120 windows, OFF 6,033 in 47. So T2X's mass is almost all non-D4 (T2 ON is mostly D4 now).

**(2) Class table (t2k10 classes, windows owned from one nonzero step to the next; mass / windows / clean-start mass).**

| class | ON mass | win | clean | OFF mass | win | clean | D4 mass ON / OFF |
|---|---|---|---|---|---|---|---|
| 03 hit SE 12 / 13 / 14 | 211 | 60 | 31 | **4,334** | 49 | 868 | 211 / 88 |
| 07a move body first row (per-move constant) | **3,317** | 136 | 1,338 | 0 | 0 | 0 | 442 |
| 05 end-of-turn tick / status animation | 1,378 | 16 | 1,246 | 0 | 0 | 0 | 60 |
| 08 stat SE 239 / 245 | 169 | 24 | 86 | 838 | 21 | 195 | 57 / 8 |
| 09 SE 90 / hp command | 90 | 9 | 18 | 636 | 3 | 39 | 9 / 1 |
| 07b status-application body | 460 | 17 | 192 | 0 | 0 | 0 | 106 |
| 02 held-item / berry chain | 460 | 20 | 80 | 0 | 0 | 0 | 60 |
| 01b send-in / recall / party summary | 145 | 23 | 55 | 280 | 14 | 32 | 66 / 54 |
| 01a faint chain | 20 | 5 | 12 | 91 | 6 | 91 | 20 / 13 |
| 06 two-turn charge | 42 | 9 | 13 | 0 | 0 | 0 | 13 |
| 10 other bgm | 16 | 2 | 0 | 18 | 3 | 0 | 0 / 0 |

**Every |step| >= 3 window, grouped by cause** (the ten windows below carry ~80% of both scenes; step = engine - ROM, engine early is negative).

| cause | scene | seed / decision | step(s) | mass |
|---|---|---|---|---|
| OFF multi-hit loop: each later hit's pause (move-animation SE 12 / 13) lands later than the last by +62 (Comet Punch) / +166 (Spike Cannon); ROM spacing is constant | OFF | s7778 d1 / d3 / d4 / d9 (+74, +74, +74 + 5, +73 / +135 / +197 / +259 and the 13 hit at +29), s5654 d23 / d24 (+208, +373, then +16 on SE 90 and -34 on stat 239) | +73 .. +373 | s7778 2,778, s5654 2,748 (of 6,197; 4,334 class 03 + 636 class 09 + 563 class 08 downstream) |
| ON Spike Cannon per-hit item-heal chain (general-animation / body rows) | ON | s5654 d23 / d24 (+26, -9, +19, -9, +19 / +10) | -9 .. +26 | 1,696 |
| ON Leech Seed / Spikes first row at segment start | ON | s4827 d20 / d21 / d22 / d23 (gen:180 -38, -38, -33; body:SPIKES -38) | -38, -33 | 1,726 (570 body + 1,156 gen:180 over 4 windows, 15 / 10 / 10 / 12 rows each); the s4827 OFF d21 hp -38 / d23 faint cry -33 echoes it (138) |
| ON per-move status animation constants | ON | s5321 d1 / d2 / d6 / d7 / d10 / d15 / d18 / d19 / d23 / d26 / d28: Confuse Ray -3 (20 rows, d18 / d26, 14 rows d6), Seismic Toss -5, Rain Dance -5, Sing -3, Bite -3, Attract -3 / -7, Facade -3 (status-animation), Drill Peck -4; s3686 Protect -5, Attract -7, Hydro Pump -7; s6687 Taunt -> gen:219 -19, gen:148 -9, Poison Fang +7 / Crush Claw -7; s4774 Mirror Coat -7 | -3 .. -19 | ~1,150 (s5321 818, s3686 387 mixed with D4) |
| OFF stat 239 / 245 after a hit | OFF | s4037 d6 -45, d20 -9 / -10, d29..d33 -15 / -39 (two in a row), s7289 d6 -50, s520 d0 / d4 -8 | -8 .. -50 | ~290 (s4037 229, s7289 50) |
| gen:152 held-item chain | ON | s5321 d2 +14, s520 d3 +8, s5321 d10 -3 | +14, +8 | ~160 |
| party summary / send-in / bgm after a faint | both | s7778 d4 114@party-summary -16 (OFF), s1328 d16 bgm -11 (OFF) / +4 (ON), s5321 d28 bgm -10 | -4 .. -16 | ~150 |

**(3) Missing / extra rows: none.** 0 missing / 0 extra in both scenes over all 24 seed-scenes (2,691 ON and 506 OFF matched rows). The event-parity side holds on the held-out seeds; T2X's gap is timing only.

**(4) Ranked Next (at most 6; 1 is measured with a scratch edit and has a recipe).**
1. **[LANDED by mho1, see the mho1 section at the end]** **OFF multi-hit loop: the per-hit move-animation pause grows with the loop** (class 03 / 09 / 08, OFF; the largest item, 4,334 + 636 + 563 mass in the two seeds). ROM rows: Comet Punch OFF SE 12 hits are constant ~101 frames apart (s7778 d9: five hits), Spike Cannon OFF constant ~262 (s5654 d23 / d24); the engine's grow +62 / +166 per hit because `projectBattleResolutionCommands` sets `usedMoveInstructionExecution` only at `STRINGID_USEDMOVE` (src/engine/battleResolutionPresentation.ts ~6998), so the OFF `SCENE_OFF_ATTACK_PAUSE` command (~7390: `minimumFrames: 1 + interveningInstructions + SCENE_OFF_MOVE_PAUSE_FRAMES`, `interveningInstructions = hitExecution - usedMoveInstructionExecution - executedPauseCallbacks`) counts every earlier hit's instructions (minimum 52 / 114 / 176 / 238 / 300 for Comet Punch, 52 / 218 / 384 Spike Cannon). ON is untouched (the ON `sgs134RequestSeGate` is clamped, not the cause). **Measured (scratch, `recipe.patch`, reverted): every later hit of one loop takes the first hit's minimum. T2X OFF 6,197 -> 1,428 (exact 362 -> 360, offset 144 -> 146, mass -4,769; s5654 2,748 -> 424, s7778 2,778 -> 331, s4774 18 -> 20), T2 OFF unchanged (331 / 950 / 183, 0 missing / 0 extra), ON unaffected (Scene OFF only).** The scratch is a crude carrier (a Map keyed by the loop's USEDMOVE baseline); the landing should re-baseline `usedMoveInstructionExecution` (or the instruction counter) at each loop hit, and needs the cmdtrace / lab confirmation that the first hit's own minimum is the right constant for hits 2+ (the +2 on s4774 suggests a non-loop pause shares the key). What stays after the scratch: s5654 424 and s7778 331 (the s5654 d24 SE 90 / stat 239 tail and the s7778 d4 party-summary -16 were not re-attributed).
2. **[LANDED by mhc1 (Scene ON; OFF partly)]** **ON Spike Cannon per-hit item-heal chain** (class 07a / 02, s5654 d23 / d24, 1,696 + 190): the body's general-animation rows land +26 / +19 / +10 late and the move-animation rows -9 early, repeating per hit; the OFF twin (+166 per hit) shares the instruction counting of item 1 (per-hit Leftovers / berry heal instructions), so check it after item 1. Expected ON: -1,700 of 6,308 (s5654 2,002 -> ~300).
3. **[LANDED by lsd2: not a Leech Seed / Spikes origin; the capped stat-up pause]** **ON Leech Seed / Spikes drain at the segment start** (class 05 / 07a, s4827 d20..d23, 1,726; s4827 OFF d21 hp -38 / d23 faint cry -33 follow): the end-of-turn `gen:180` and `body:SPIKES` first rows are 38 (33 in d23) frames early with prev 0 = the segment-start origin, all rows after the first share it. Suspected: the end-of-turn residual / Spikes entry origin in `projectBattleResolutionCommands` (the first command of a segment that opens with a residual); expected ON -1,700, OFF -140.
4. **ON per-move status-animation constants** (class 07a / 07b, ~1,150): s5321 Confuse Ray -3 (20-row body), Seismic Toss / Rain Dance -5, Sing -3, Attract -3 / -7, Facade -3, Drill Peck -4 (all `ecmd = status-animation` or move-animation first rows), s3686 Protect -5, Hydro Pump / Attract -7 after Surf, s6687 Taunt -> `gen:219` -19, `gen:148` -9, s4774 Mirror Coat -7. Source: the per-move `BODY_SOUND_LEAD_ROWS` / status-animation lead table (`moveAnimSounds` side). Expected ON -800 to -1,000, each a per-move constant (3 to 9 rows each).
5. **LANDED by sse1 (see "sse1" below).** **OFF stat 239 / 245 after a hit** (class 08, ~290): s4037 d6 -45, d20 -9 / -10, d29 / d31 / d32 / d33 -12 .. -15 (+ -39 on a second stat in d33), s7289 d6 -50, s520 -8 (the engine's stat SE lands early after the hit pause; ON the same rows are -6 .. -8). Expected OFF -250 to -290; check item 1's tail first (the d33 -39 follows another stat row).
4. **[PARTIALLY LANDED by sac1: not per-move constants, four shared pre-move head / CantAttack rows; the rest is listed in the sac1 section at the end]** **ON per-move status-animation constants** (class 07a / 07b, ~1,150): s5321 Confuse Ray -3 (20-row body), Seismic Toss / Rain Dance -5, Sing -3, Attract -3 / -7, Facade -3, Drill Peck -4 (all `ecmd = status-animation` or move-animation first rows), s3686 Protect -5, Hydro Pump / Attract -7 after Surf, s6687 Taunt -> `gen:219` -19, `gen:148` -9, s4774 Mirror Coat -7. Source: the per-move `BODY_SOUND_LEAD_ROWS` / status-animation lead table (`moveAnimSounds` side). Expected ON -800 to -1,000, each a per-move constant (3 to 9 rows each).
5. **OFF stat 239 / 245 after a hit** (class 08, ~290): s4037 d6 -45, d20 -9 / -10, d29 / d31 / d32 / d33 -12 .. -15 (+ -39 on a second stat in d33), s7289 d6 -50, s520 -8 (the engine's stat SE lands early after the hit pause; ON the same rows are -6 .. -8). Expected OFF -250 to -290; check item 1's tail first (the d33 -39 follows another stat row).
6. **Small (each < 60):** `gen:152` (+14 s5321 d2 after a switch-in cry, +8 s520 d3, -3), party summary 114 -4 / -16, `bgm` -10 / -11 after a faint (T2 had the same shape), D4-sized hit SE -1 / -2 (ON 211, OFF 88).

**Left.** All of it. T2X is a regression corpus until items 1-4 land; after item 1 re-run `rescoreAll.sh` on both corpora (T2 OFF 331 / 950 must not worsen, T2 ON 2,340 / 4,519 unchanged). The probes of s5654 ON d23, s4827 OFF d23 and s5321 ON d26 were captured under `an/p/` but their ROM rows were read only through the window tables above. Item 3 (Leech Seed / Spikes origin) was isolated to the segment-start origin, not to a source line.

## mho1 (ts lane, main tree): Scene OFF multi-hit loop per-hit pause re-baselined at the ROM loop point (t2x1 Next item 1 **LANDED by mho1**; ISSUES #219)

**Bug (t2x1 item 1).** In Scene OFF each later hit of a multi-hit loop held longer than the one before (Comet Punch +62, Spike Cannon +166 per hit); the ROM spacing is constant (~101 / ~262). `SCENE_OFF_ATTACK_PAUSE`'s `minimumFrames = 1 + interveningInstructions + SCENE_OFF_MOVE_PAUSE_FRAMES` counted from `usedMoveInstructionExecution`, which is set once, at `STRINGID_USEDMOVE`.

**Fix (`src/engine/battleResolutionPresentation.ts`, OFF only: gated on `payload.animationId === "SCENE_OFF_ATTACK_PAUSE"` and the `BattleScript_DoMultiHit` / `BattleScript_DoTripleKickAttack` labels).**
1. Hits 2+ count from the loop's own previous `printstring STRINGID_EMPTYSTRING3` (ROM `data/battle_scripts_1.s` `BattleScript_DoMultiHit`, the `printstring STRINGID_EMPTYSTRING3; waitmessage 1` before `decrementmultihit BattleScript_MultiHitLoop`; `BattleScript_DoTripleKickAttack` for Triple Kick) instead of the USEDMOVE print: `multiHitLoopPreviousBox`. The interval's instruction rows less the frames that box and the two sprite-visibility commands already present (`presentedFramesSinceMessage`) are what the pause adds, so the plain loop's per-hit step is the ROM's constant. Hit 1 keeps the USEDMOVE baseline.
2. A script the loop called in between (Spike Cannon's per-hit held-item heal chain, `BattleScript_ItemHealHP_Ret`) has controller waits that are not instruction rows, so the count restarts at that chain's last receipt (`multiHitLoopNestedEnd`; the plain rule threw "move/hit provenance is not ordered" there: E=160, 33 pause rows, 135 presented, -8).
3. The completed loop's closing `printstring STRINGID_EMPTYSTRING3` box lasts to the PrintStrings print (-1) instead of the 24-row text minimum (`offFinal` in `hitAllLoopEmptyBoxTiming`; ROM: the loop falls straight into `resultmessage` / HITXTIMES). It was +24 late on every OFF loop (lab s7: HITXTIMES print ROM 383, engine 407 -> 383 exact; the next used print and the next hit SE +24 -> +0). ON keeps its cfa1 / mhs1 / mhl1 clock (shape-A trims 5 / 7 / 8; the non-shape-A 24-row final box) untouched.

**ROM-faithful play change (named):** Scene OFF multi-hit moves get shorter (Comet Punch / Double Slap / Fury Attack / Spike Cannon / Pin Missile / Bone Rush / Arm Thrust / Barrage / Rock Blast / Twineedle / Double Kick / Bonemerang / Triple Kick: each later hit by the accumulated surplus, and the closing box by 24 rows).

**Labs** (`tools/battle-lab/mho1-{cometpunch-s1..s12,doublekick-s1..s3,doubleslap-s1..s6}-off.json`, `labCompare.sh --scene off --reuse-rom --match-damage --max-seed 255`; SUMMARY mass before -> after). Damage-matched (hp changes equal the ROM's; per-hit SE rows +0 each hit): cometpunch s1 170 -> 0, s4 171 -> 0, s5 170 -> 0, s7 (3 hits) 513 -> 0, s9 (3 hits) 514 -> 0, s10 / s11 0 -> 0; doublekick s1 166 -> 0, s3 166 -> 0; doubleslap s1 171 -> 0, s4 172 -> 0, s5 171 -> 0. NOSEED (no ENGINE_RNG_SEED in 0..255 reproduces the ROM's hp changes, so the rows after the first differing hit are not timing evidence): cometpunch s2 171 -> 2, s3 640 -> 127, s6 156 -> 156, s8 156 -> 156, s12 460 -> 126; doublekick s2 288 -> 4; doubleslap s2 172 -> 2, s3 640 -> 126, s6 156 -> 156. No damage-matched 4- or 5-hit lab was found (s3 / s12 are the 5-hit ROM runs): the 4 / 5-hit rows are covered by T2X s7778 (five Comet Punch hits) and s5654 (Spike Cannon), not by a lab.

**Corpus (`rescoreAll.sh`, 0 missing / 0 extra in every run).** T2X OFF 6,197 -> **1,142** (exact 362 -> 370, offset 144 -> 136; s7778 2,778 -> 47, s5654 2,748 -> 424, every other seed identical). T2 OFF 317 -> 317 (exact 951 / offset 182 unchanged; no multi-hit loop in T2 OFF). T2X ON 6,293 -> 6,293 (exact 1,730 / offset 961 identical; the change cannot reach ON). Census 0..199: eventsDigest identical 200/200 in both scenes; ON commands byte-identical (200 battles, 63,664 commands); OFF 31 of 200 battles change commands (the multi-hit battles; 62,369 commands, type sequences unchanged).

**Left (s5654 OFF 424).** Spike Cannon's per-hit item-heal chain: the s5654 battle-controller rows still carry 355 + stat-change 66 of mass after the restart at the chain's last receipt (matched-row deltas 0 .. +42 / +83 on the last hits); the chain's ROM rows were not probed with a lab, so the cause is not isolated. t2x1 Next item 2 (the ON twin of the same chain, ~1,700 ON mass) was **not** attempted (no lab).

**Tests.** `tests/randomRoundSoak.test.ts` re-pinned after reading Received: seed 21 (`stopAtFirstRoundDecision`) frames 43,695 -> 43,282 and renderCalls 3,056 -> 3,029 (same battle 7, turn 3, end state and diagnostics: the OFF play is shorter); seed 1 roundLost frames 42,299 -> 41,705 (same battle 2 / depth 1 / turn 23); the chain test (b) seed 4 now carries 7, re-scanned seeds 0..29 (`tools/soak/randomRoundSoak.ts --policy winning --max-rounds 3 --render-every 0 --seeds 0:30 --parallel 2`): 0, 13, 14, 16 and 19 chain two round wins (carry 14), so 0 is pinned. `tests/lbrd.test.ts` `WIN_THEN_LOSE_SEED` 0 -> 2 (0 never loses before the stop condition; scan of 1..12: 2 and 4 lose; WIN_TWO / RETIRE stay 0). No test pinned a multi-hit OFF row. `tests/ais2AiSwitchFrames.test.ts` seed 2741 (ON and OFF frame hashes) fails on the unmodified base too (not touched by this step). `tests/helpers/iu120Rows.ts` has no multi-hit table; `tests/animation/live*`, 78 files / 1,019 tests, green. `npm run typecheck`, `npm run test:gate` (361 files, 2,851 tests), `npm run build`: green.

Evidence (git-ignored): `.integration/evidence/mho1/` (`t2-{base,after}`, `t2x-{base,after}` + `-sb.json`, `t2x-on-{base,after}`, `lab-{before,after}`, `census/`, `s5654`).
## lsd2 (integration lane, Scene ON first, OFF checked): t2x1 Next item 3 LANDED: the Leech Seed / Spikes rows are 38 early because the opponent's capped Double Team skips its `pause B_WAIT_TIME_SHORT`

Base `db72320bd`; one commit `6db0e633b` (`src/engine/battleResolutionPresentation.ts` +3 / -1, `tests/randomRoundSoak.test.ts` one pin, two labs, `tools/integration/lsd2/makeLabs.py`). Evidence (git-ignored): `.integration/evidence/lsd2/`. Presentation timing only; census eventsDigest identical.

**Cause (not the segment-start origin t2x1 suspected).** s4827 d20 .. d23 all open with the opponent's Double Team at evasion +6 (the AI repeats it). ROM probe (`an/p/on/4827-d20.cmp.txt`): `BattleScript_EffectStatUpAfterAtkCanceler+0x1` (the "used" print) 9 -> 39, then `StatUpPrintString+0x5` (the "won't go higher!" print) at 76: the source is `statbuffchange; jumpifbyte NOT_EQUAL B_MSG_STAT_WONT_INCREASE -> StatUpAttackAnim; pause B_WAIT_TIME_SHORT; goto BattleScript_StatUpPrintString` (`data/battle_scripts_1.s:494-497`), so the print comes 32 + 4 rows after the used print. The engine printed it right after the used print: every row behind it (the player's used print, the move body, `gen:180` Leech Seed drain, `body:SPIKES`) was 38 early (33 in d23, a shorter name). `sourcePauseUsedMoveHoldFrames` already holds the used print for the StatDown twin (chg2, `STAT_DOWN_PRINT_LABEL`: "a print at that label with no animation receipt before it is the pause path") but its 3-instruction look-back for `pause` cannot see a `pause` behind the `goto`, and the StatUp label was not listed. **Change:** the StatUp print label joins the StatDown one (`STAT_UP_PRINT_LABEL = BattleScript_StatUpPrintString`); the hold is `next - used + 1`, both scenes (the pause runs in both).

**Labs** (`tools/battle-lab/lsd2-*.json`, `makeLabs.py`; labCompare, DAMAGE `same` in every lab; base -> after, SUMMARY mass / PRINTS mass):

| lab | scene | base | after |
|---|---|---|---|
| `lsd2-dtcap-first-on` (Chansey Double Team x8 vs seeded Snorlax: the capped mover first, drain behind) | ON | SE exact 131 / offset 11, mass 411; PRINTS offset 4, 152 | exact 141 / offset 1, mass 7; PRINTS 35 / 35 exact |
| `lsd2-sdcap-second-on` (Snorlax Swords Dance x4, the capped mover second) | ON | exact 47 / offset 10, mass 380; PRINTS 76 | exact 57 / 57, mass 0; PRINTS exact |
| `swords-dance-cap-wontincrease-off` (existing lab, both scenes) | OFF | PRINTS exact 13 / offset 3, mass 114 (-38 x3) | exact 16 / 0, mass 0 |
| the same lab run in ON | ON | PRINTS exact 10 / offset 6, mass 482 | exact 12 / offset 4, mass 368 (the remaining offsets are Splash's body: no live adapter) |

The +7 left in `lsd2-dtcap-first-on` is SE 90 (hp command) after the drain heal (`BattleScript_LeechSeedTurnDrain+0x14`, T2X s4827 d13 / d21 +7): a separate item, not touched.

**T2 / T2X (`rescoreAll.sh`, ON and OFF; 0 missing / 0 extra everywhere).**

| corpus | scene | base exact / offset / mass | after |
|---|---|---|---|
| T2X (12 seeds) | ON | 1,730 / 961 / 6,293 | 1,766 / 925 / 4,569 (s4827 1,937 -> 213; no other seed moved) |
| T2X | OFF | 362 / 144 / 6,197 | 364 / 142 / 6,069 (s4827 146 -> 18) |
| T2 (25 / 24 seeds) | ON | 4,534 / 1,343 / 2,180 | identical |
| T2 | OFF | 951 / 182 / 317 | identical |

Census seeds 0..199 (`lsd194Census.sh`, `db72320bd` vs `6db0e633b`, `rst197CensusDelta.py --digest`): ON and OFF eventsDigest + error identical 200 / 200, type-sequence changes 0, 14 battles' command timings changed (63,664 / 62,369 commands compared); the tree/ copies were removed (`LSD194_FINAL=1`).

**Pins moved (named).** `tests/randomRoundSoak.test.ts` seed 0 / `full` exploring policy: frames 39428 -> 41951, turn 22 -> 25 (same battle 2 / depth 1 / OK / roundLost; the exploring presses land on new phases; a trajectory pin, not a ROM frame; the ROM row is the used print -> "won't go higher" print +38 of the labs above). No other file in the 245 importers of the module or `tests/randomRoundSoak*` moved; `tests/helpers/iu120Rows.ts` has no stat-up cap table (grep empty). No move animation script / `moveAnimSounds.ts` touched (battleSoundTable --check and fam1 not needed).

**Left.** The s4827 residual (ON 213, OFF 18: the SE 90 +7 after the drain heal, `ctl-chain` 15 / 114 -1 .. -4 after the faint). t2x1 items 1 / 2 (the OFF / ON multi-hit loops, s5654 / s7778, 5,000+ of the remaining T2X mass) belong to mho1; items 4 / 5 are untouched.
## sse1 (side lane): Scene OFF stat SE after a hit, and the OFF full-paralysis head measured

Presentation / sound timing only; no rule, damage, RNG or event-order change. Source of the t2x1 item 5 windows: not a secondary effect but two end-of-hit scripts, both after the last hit's MoveEnd rows (`src/engine/battleResolutionPresentation.ts`, `hpMoveEndStatRaise` and the `sgs134RequestSeGate` Speed Boost branch):
- **Speed Boost** (`BattleScript_SpeedBoostActivates`, end of turn after the turn's last hit): ROM Scene OFF, datahpupdate row + 17 = animation start, SE 239 = + 4, print = + 78. hp command tail 16 (`HP_MOVEEND_SPEED_BOOST_TAIL_FRAMES_OFF`), stats-change hold +1, and the `IsBattleSEPlaying` wait behind the hit's SE 13 (73 rows): `sgs134RequestSeGate` fixed rows 55 (`SPEED_BOOST_SE_FIXED_ROWS_OFF`, OFF only; ON still presents 0).
- **Stat berry** (`BattleScript_BerryStatRaiseEnd2`: Pausex20 + `BattleScript_StatUp`): datahpupdate row + 54 = animation start; hp tail 50 (`HP_MOVEEND_BERRY_STAT_RAISE_TAIL_FRAMES_OFF`), stats-change hold +1.
Both apply only in Scene OFF (`HITMARKER_NO_ANIMATIONS`) after a hit; the ON paths are untouched.

**Labs** (`tools/integration/sse1/makeLabs.py`, 24 labs `sse1-{sb-hit,sb-atk,bry-liechi}-{player,opponent}-{on,off}`; `labCompare.sh --scene off --match-damage`, SE mass):

| lab (OFF) | before | after |
|---|---|---|
| sb-hit-opponent / player (Ninjask Tackle first, Chansey's Tackle hits it last) | -7 each | 0 / 0 |
| sb-atk-opponent / player (Quick Attack first, Ninjask's Tackle hits last) | -15 / -16 | +1 / 0 (player: a damage-roll difference, ROM -11 / ENG -10, no seed reproduces it; opponent seed 16) |
| bry-liechi-opponent / player (Liechi Berry holder, Seismic Toss to 1/4) | -31 each | 0 / 0 |
| the same 6 labs in Scene ON (control) | identical before / after | |

**T2X (12 seeds, OFF)**, `rescoreAll.sh` over the main checkout's `t2x1/corpus`: mass 6,197 -> 6,076, exact 362 -> 363 (matched 506 unchanged), stat-change family mass 848 -> 727 (exact 44 -> 45), 0 missing / 0 extra. The stat 239 offsets -54 / -50 / -15 x3 / -13 are gone. **T2 (OFF 24 seeds, ON 25 seeds):** OFF 951 / 182 mass 317 unchanged, ON 4,534 / 1,343 mass 2,180 unchanged (ON measured with the edit and with HEAD's file), 0 / 0.

**Census 0..199** (`lsd194Census.sh` `WORKTREE:` vs `HEAD:`, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 ON and OFF, 0 type-sequence changes; OFF 9 battles carry changed command timing, ON 0.

**Item (b), the OFF full-paralysis head after another action: the ROM agrees with prz2's entry.** Labs `sse1-prz-{opponent,player}-s5-off` (`makePrzLabs.py`: the faster Ninjask's Thunder Wave, then the slower Chansey rolls full paralysis; a seed scan of 1..8 per side, opponent 3 / 5 / 7 and player 2 / 5 roll it): ROM `BattleScript_MoveUsedIsParalyzed+0x3` first glyph row 238, engine 239 (+1, D4 size). With `STRINGID_PKMNISPARALYZED` taken out of `ACTION_TRANSITION_NEXT_PRINTS` the engine's head lands at 223 (-15), so the 10-row transition pause is measured and the entry stays in both scenes (no code change). Pinned by `tests/sse1SceneOffStatSeAfterHit.test.ts`.

**Tests.** `tests/sse1SceneOffStatSeAfterHit.test.ts` (6 stat-gap pins: ROM gap from the last hit's SE 13 to SE 239 + the engine's bar delta, +-1; 2 paralysis-head pins). `tests/randomRoundSoak.test.ts` seed 0 "full": frames 39,428 -> 39,432 (a trajectory pin, not a ROM frame). `tests/lbrd.test.ts` `WIN_TWO_SEED` 0 -> 2 (0's two Scene OFF continuation cases lost, Received "loss" / playOn never stops; a scan of 1..17 found 2, 13, 14, 17 passing all 15). `tests/helpers/iu120Rows.ts` has no Speed Boost / berry row.

**Left.**
1. **LANDED by ofp1.** OFF Speed Boost at the end of a turn whose last action was a full-paralysis head (labs `sse1-prz-*-s5-off`): ROM SE 239 / print 358 / 432 (player) and 354 / 428 (opponent), engine -7 / -8, a separate term (the head's tail before the end-of-turn script).
2. T2X OFF stat windows still off: -45, -37 (and a -14 / -12 / -9 pair), not Speed Boost / berry hits; and the 563 outlier. Not diagnosed.
3. **LANDED by ofp1; red rows fixed forward by spl2.** Scene OFF player-side Splash (`BattleScript_...ButItFailed` path) print about -39 in the ROM labs (found while building these labs; the first lab design used Splash and was moved to Tackle).
2. **PARTLY LANDED by oxr1 (stat berry after a print-ended hit / after Speed Boost's print, hit -> Overheat self drop; the DIG second-turn and -14 / -12 / -9 windows stay, see "oxr1")** T2X OFF stat windows still off: -45, -37 (and a -14 / -12 / -9 pair), not Speed Boost / berry hits; and the 563 outlier. Not diagnosed.
3. **LANDED by ofp1.** Scene OFF player-side Splash (`BattleScript_...ButItFailed` path) print about -39 in the ROM labs (found while building these labs; the first lab design used Splash and was moved to Tackle).
4. **[PARTLY LANDED by ark1: the ON Speed Boost chain after a hit and the stat berry after its print, lab `ark1-sbhit2-on`; see "ark1"]** ON Speed Boost / berry rows (sse1 ON labs mass 49 / 51 / 91 / 97) are untouched; the ON Tackle body adapter gap shows as `missing` rows there.


## fix1 (ts lane, main tree): the two red tests of the 2026-11-26 folds

No `src/` change (tests and one fixture only), so labs / T2 / T2X / census are unchanged by construction (engine `6495796d3`).

**1. `tests/ais2AiSwitchFrames.test.ts` seed 2741, both scenes: prz2's term is right; the fixture's engine-frame window moved.** Bisect: the `STRINGID_PKMNISPARALYZED` entry in `ACTION_TRANSITION_NEXT_PRINTS` alone moves the window (removing just that entry puts OFF at shift 0 and ON at -2; the other prz2 terms are the ON -2). Scanning the engine frames (`.integration/evidence/fix1/ais2scan.mjs`, replay `--render` over lo - 60 .. hi + 60 against the fixture md5s) finds **288 / 288 (OFF) and 251 / 251 (ON) md5s identical at shift +20 / +18**: the withdraw, ball effect, tray and send-in frames are unchanged; only where they start moved. Cause: seed 2741's turn 2 holds a paralysed second mover's head ("is paralyzed! It can't move!") after another action, and the head now takes the transition pause (+20 OFF; ON +20 - 2 for the 64 + 1 head hold). ROM check (`2741-{off,on}.drive.json` anchors = ROM menu-open frames vs the engine's `decisions`, prz2's t2-base / t2-after engine runs): the ROM's turn 2 (menu k = 2 -> 3) is **545 frames OFF / 812 ON**; the engine was **-15 / -20** before prz2 and is **+5 / -2** after; every other turn's difference is unchanged by prz2. So the rule stays (prz1's labs, sse1 item (b) and this real-play turn agree); the fixture's `lo` / `hi` are engine frames and its `romFrameOffset` the engine / ROM drift, re-pinned as earlier folds did (hcr2c, tnl1, pso1, mlb1): OFF 2791:3078 -> 2811:3098 (offset -6 -> -26), ON 3883:4133 -> 3901:4151 (-2 -> -20). The fixture note names it.

**2. `tests/lbrd.test.ts` (2 Scene OFF continuation cases).** `WIN_TWO_SEED` 2 -> **13**: on the merged tree seed 2's continuation never stops (`playOn: the stop condition was not reached`; the replay case Received `"loss"`). A scan of 0..17 in the WIN_TWO role (scratch copies, `.integration/evidence/fix1/lbrdscan.log`): 4, 13, 14, 17 pass all 15 cases (0 and 2 fail those two, 16 fails 4, 10 fails 6, the rest 10); 13 also passed sse1's scan. RETIRE_SEED 0 and WIN_THEN_LOSE_SEED 2 still pass. Trajectory pins, not ROM frames: the cause is the stacked timing folds (prz2, sse1, mho1, lsd2) shifting the soak player's presses.

**3. Sweep of files outside `test:gate`.** The only `src/` files changed tonight (`9d4c836d1..6495796d3`) are `battleResolutionPresentation.ts` and `moveAnimSounds.ts`. Every test importing them or a module that imports them, not in the gate (532 files), plus every test that runs the replay / soak / lab tools or reads a ROM-frame fixture, or has a sound / timing / transition / tick name (64 more): all pass (2 workers, batches of 110 files: 1,102 + 1,418 + 1,795 + 609 + 2,103 tests; 0 failures). The ais2 miss was this class: it launches `soundCensusRomReplay.ts` as a script, so no import ties it to the modules.

**Left:** the +5 / -2 residual of seed 2741's turn 2 (ROM 545 / 812) and the other turns' D4-sized differences are untouched.

## sac1 (integration lane, Scene ON first, OFF checked): t2x1 Next item 4 PARTIALLY LANDED: the pre-move InLove / Confused heads, not per-move constants

Base `3eadaab7d` (engine `db72320bd` + lsd2); four production commits `033172cdb`, `e936cc795`, `4eb3733c6`, `81188ce07` (all `src/engine/battleResolutionPresentation.ts`) plus the test re-pin `df70726b5` (`tests/sa125StatusAnimationCommand.test.ts`, `tests/sag130StatusSeGate.test.ts`) and the labs (`tools/integration/sac1/makeLabs.py`, `tools/battle-lab/sac1-*.json`). Evidence (git-ignored): `.integration/evidence/sac1/`. Presentation / sound timing only, Scene ON only (census OFF: 0 commands changed).

**Cause (shared, script-level).** The Facade / Seismic Toss / Rain Dance / Attract / Confuse Ray windows of s5321 are the rows behind a pre-move head script (`BattleScript_MoveUsedIsInLove`, `...InLoveCantAttack`, `...IsConfused`, `...ConfusedNoMore`), not the move bodies: the head waits for the effect script's instructions up to `attackcanceler` (`u`: 2 EffectLevelDamage / RainDance, 3 EffectHit, 5 EffectFacade / FlinchHit) before the print. Four rows were missing:

| # | change | ROM evidence | before -> after |
|---|---|---|---|
| 1 | the InLove head waits `u - 2` like the Confused / ConfusedNoMore heads (`usedMovePrintLeadU`) | `sac1-inlove-facade-on`: head print + SE 212 -3 | exact |
| 2 | InLove CantAttack print waits 3 more rows after the INFATUATION animation (`PRE_MOVE_IN_LOVE_TO_CANT_ATTACK_PRINT_ROWS = 3`) | `sac1-inlove-{facade,tackle}-on`: print 100 rows after the animation start, engine 97 | -3 -> exact |
| 3 | a non-hurting Confused head followed by the InLove head holds 5 rows (`PRE_MOVE_CONFUSION_TO_IN_LOVE_HEAD_PRINT_ROWS = 5`) | `sac1-confinlove-seismic-on`: head print -5 -> 0 and every row after | exact |
| 4 | ConfusedNoMore followed by the InLove head starts 4 rows later (`CONFUSED_NO_MORE_TO_IN_LOVE_HEAD_PRINT_ROWS = 4`) | T2X s5321 d11 ROM probe: head print 116 / SE 212 at 220 | exact (the lab `sac1-nomorelove-seismic-on` diverges on RNG before the chain: a record only) |

**Labs** (labCompare, ON): `sac1-inlove-facade-on` SUMMARY exact / offset / mass 4 / 21 / 54 -> 17 / 8 / 12 (PRINTS mass 120 -> 83); `sac1-inlove-tackle-on` PRINTS mass 162 -> 153; `sac1-confinlove-seismic-on` 19 / 29 / 63 -> 31 / 21 / 23. The asleep labs and `sac1-confinlove-tackle-on` diverge on damage (engine and ROM RNG), so they are not timing evidence.

**T2 / T2X ON (`rescoreAll.sh`; 0 missing / 0 extra).**

| corpus | base exact / offset / mass | after |
|---|---|---|
| T2X (12 seeds) | 1,766 / 925 / 4,569 | 1,914 / 777 / 3,835 (step by step 4,569 -> 4,376 -> 4,124 -> 3,924 -> 3,835) |
| T2 | 4,534 / 1,343 / 2,180 | 4,541 / 1,336 / 2,116 (never worse at any step) |

OFF scoreboards were not re-run: the census shows 0 OFF commands changed. OFF logical parity (`labCompare.sh --scene off`): the InLove head print is exact; the OFF CantAttack print is -1 on the first comparable turn (not touched).

**Census 0..199** (`lsd194Census.sh`, `rst197CensusDelta.py --digest`): ON eventsDigest identical 200 / 200, 13 battles' command timings changed; OFF identical 200 / 200, 0 changed.

**Pins moved (named).** `tests/sa125StatusAnimationCommand.test.ts` and `tests/sag130StatusSeGate.test.ts` (`cfa1PreMoveConfusionRows`: the INFATUATION / `STRINGID_PKMNINLOVE` command length may carry 3 (CantAttack, ROM labs above) as well as 4 (USEDMOVE) extra rows over gate + 97). The 277 importers of the module, `tests/randomRoundSoak*` and `tests/lbrd.test.ts` pass otherwise, except `tests/ais2AiSwitchFrames.test.ts` seed 2741 (both scenes), which fails identically at base `3eadaab7d` without these changes (pre-existing). `iu120Rows.ts` / `tests/animation/live*` untouched (no timing table changed); no move animation script or `moveAnimSounds.ts` touched. Typecheck, `test:gate` (361 files / 2,851 tests) and `build` green.

**Left (genuine per-move or other-owner constants, not touched).** Held-item heal animation (`gen:152`) +3 after Confuse Ray / Attract (s5321 d1 / d6 / d26; ROM s5321 d6 SE 152 at 844, engine 848; `EffectConfuse+0x36` 822 -> `ItemHealHP_End2` 834) and +6 s3686 d5; Dragon Breath status animation +4 (s3686 d18); Taunt -> `gen:219` -19 (s6687 d7); Mirror Coat -7 (s4774 d4 / d12, general animation after the hit, SE 13); Poison Fang +7 / Crush Claw -7 (s6687 d10); `gen:148` -9 (s6687 d12); s5321 d28 bgm -13; s4037 stat 239 -8 .. -15; s4827 `gen:180` +5; s520 Overheat -3 / Shadow Ball -3; s5654 Spike Cannon (multi-hit, mho1). Candidate: `turnOpensWithAsleepPrint` (gsp3) is not `u`-aware (asleep head -4 .. -6 in the sac1-asleep labs, unconfirmed because those labs diverge on damage). **LANDED by sac2 (a)**; the held-item heal +3 / +4 after Confuse Ray / Attract and the +6 s3686 d5 **LANDED by sac2 (b)**.
## ofp1 (side lane): Scene OFF player-side Splash print (-39) and Speed Boost after a print-ended action

Presentation / sound timing only; no rule, damage, RNG or event-order change. Engine base: master db72320bd + fold-20261126b. Labs: `tools/integration/ofp1/makeLabs.py` (`ofp1-<case>-{player,opponent}-{on,off}`: one side uses the status move, the other Tackle) and `makeSbLabs.py` (`ofp1-sb-{splash,harden,butfail}-{player,opponent}-off`: a Speed Boost Ninjask's Tackle first, then a Chansey's non-damaging move); `labCompare.sh --scene off --match-damage`.

**(a) The rule Splash exposes: a kernel receipt between the attack receipt and the print.** `BattleScript_EffectSplash` is `attackanimation; waitanimation; incrementgamestat GAME_STAT_USED_SPLASH; printstring BUTNOTHINGHAPPENED` (`battle_scripts_1.s:1172-1181`); Scene OFF's `Cmd_attackanimation` substitutes `BattleScript_Pausex20` (32-row pause). The engine's `sceneOffNoHitPauseFrames` (the move-animation command that presents that pause, off108) walks the kernel events after the attack receipt and gives up at any receipt it does not know; the player's `incrementgamestat` emits a `game-stat-increment` receipt (the foe's does not: GAME_STAT only counts the player), so the player-side body command was dropped and the "But nothing happened!" print followed the used print directly (ROM used print -> print 58 rows, engine 19: -39 on every later row). Fix: `game-stat-increment` is skipped like `set-battler-pp-data` (its execution row still counts). No other script has an `incrementgamestat` after an `attackanimation` (grep: Struggle's is on the hit path).

| lab (Scene OFF, `--match-damage`) | before | after |
|---|---|---|
| ofp1-splash-player-off (player Splash after the foe's Tackle) | PRINTS mass 39 (second print -39) | PRINTS mass 0 |
| ofp1-splash-opponent-off | PRINTS mass 6 | unchanged by construction (no receipt) |
| control, player side, same path: teleport / protect / rest / encore / disable / transform | PRINTS mass 0 / 0 / 0 / 0 / 3 / 5 (D4 size) | not touched |

So the -39 is Splash-only; the other status-only moves (a failed Teleport / Encore / Disable, Protect, Rest, Transform) are within D4 noise. Splash is in Factory play only through Metronome (the same script). ON: not touched (`SCENE_OFF_ATTACK_PAUSE` exists only in Scene OFF); `ofp1-splash-*-on` labs exist for the next ON adapter step.

**(b) Speed Boost after a print-ended action, Scene OFF.** The term is not specific to the paralysis head: the same early start shows after Splash / Harden / "But it failed" (labs `ofp1-sb-*`, -9 each side). ROM (`BattleScript_SpeedBoostActivates` after the last action's `MoveEnd+0x0`): animation start = MoveEnd row + the kernel's executions from that MoveEnd receipt to the STATS_CHANGE `playanimation` + 6 (9 rows for 3 executions after a one-receipt MoveEnd, 10 for 4 after the head's two); the engine started the stats-change command straight after the MoveEnd sprite-visibility rows. New `insertSpeedBoostAfterPrintPause` (Scene OFF only, a MoveEnd chain that follows a MESSAGE receipt, not sse1's `datahpupdate` path) inserts a draw-nothing `move-animation` hold of `execDelta + 7 - presentedSpriteRows` before the stats-change command. The constant is 7, not the 6 that fits the head labs exactly (+0 / +0, print labs -2): 7 splits it +1 / -1.

| lab (Scene OFF) | SE 239 before | after |
|---|---|---|
| sse1-prz-player-s5-off / opponent | -7 / -8 | +1 / +1 (mass 7 -> 1; at 6 rows 0 / 0) |
| ofp1-sb-splash / harden / butfail, player and opponent | -9 each (SUMMARY mass 9) | -1 each (mass 1) |
| sse1-sb-hit-player / sb-atk-opponent / bry-liechi-player (the hit path, control) | 0 / +1 / 0 | 0 / +1 / 0 |

**Acceptance.** T2 / T2X (`rescoreAll.sh`, base = HEAD~2 `battleResolutionPresentation.ts`, evidence `.integration/evidence/ofp1/{t2,t2x}-{base,after}-{on,off}`), mass / exact, 0 missing / 0 extra everywhere:

| corpus | base | after |
|---|---|---|
| T2 OFF (24 seeds) | 951 exact / 182 offset, mass 317 | identical |
| T2X OFF (12 seeds) | 365 / 141, mass 5,948 (stat-change SE mass 727) | 365 / 141, mass **5,922** (stat-change 696; p10 of the stat-change offsets -8 -> -1) |
| T2 ON | (sse1: 4,534 / 1,343, mass 2,180) | identical |
| T2X ON | 1,766 / 925, mass 4,569 | identical |

**Census 0..199** (`lsd194Census.sh` HEAD vs HEAD~2 per scene, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 in both scenes. ON byte-identical shards, 0 type-sequence changes. OFF: 3 battles (seeds 9, 82, 157; Speed Boost after a Quick Attack / Feather Dance / Sand-Attack / Screech / Mega Kick / Water Pulse / Harden / Amnesia print) gain the new `move-animation` pause command before the stats-change (a presentation command, no event change); the other 197 are identical. `tree/` copies deleted.

**Tests.** `tests/sse1SceneOffStatSeAfterHit.test.ts` +4 pins (Splash used print -> "But nothing happened!" ROM 58 player / 62 opponent, +-1; Speed Boost SE 239 at ROM rows 358 / 354, +-2). Pins moved: `tests/randomRoundSoak.test.ts` seed 0 "full" frames 41,955 -> 41,841 (a trajectory pin, not a ROM frame; turn 25 / battle 2 / OK / roundLost unchanged); `tests/lbrd.test.ts` `WIN_TWO_SEED` 2 -> 13 (2's two Scene OFF continuation cases lost, Received "loss"; 13 is one of sse1's 2 / 13 / 14 / 17 passers and passes all 15). Other soak files, the presentation / sgs134 / sc106 / off148 / msg175 / lsd194 tests, the Encore / Protect receipts pass. `tests/helpers/iu120Rows.ts` has no Splash / Speed Boost row (grep empty); no move animation script / `moveAnimSounds.ts` touched (battleSoundTable --check, fam1 not needed).

**Left.** (1) The ON Splash body has no live adapter (ON labs `ofp1-splash-*-on` ready; ON T2 unaffected). (2) The +-1 / -1 residual of Speed Boost after a print is the head's print-end offset (+1 first glyph) vs the plain print's (the two groups differ by 2 rows in the ROM's MoveEnd -> print-end relation); not split further. (3) Speed Boost after a print-ended action with an intervening `hp`-less hit-all or berry script, and the Scene OFF stat berry after a non-hit (`BattleScript_BerryStatRaiseEnd2`), are unmeasured. (4) T2X OFF stat windows -45 / -37 and the 563 outlier (sse1 left 2) are untouched.

## sac2 (ts lane, main tree, Scene ON first, OFF unchanged by construction): the asleep head is `u`-aware; the held-item heal after Confuse Ray / a cure berry

Engine base master 6f3bb745e; commits `5556d7652` (a), `06236308f` + `d41b0c46d` (b). Presentation / sound timing only (no rule / damage / RNG / event-order change; census eventsDigest identical).

**(a) LANDED by sac2: `turnOpensWithAsleepPrintHold`.** `turnOpensWithAsleepPrint` (gsp3) held the asleep head a flat amount; the Confused / InLove heads (sac1) are `u - 2` rows. In Scene ON the head now waits `u - USED_MOVE_LEAD_MIN_U` (u = the print's `instructionExecution`; Scene OFF keeps `u - 1`). Damage-free ROM labs `sac2-asleep-<move>-on` (tools/integration/sac2/makeLabs.py: Snorlax Spores the faster Jolteon, which then uses Rain Dance u 2 / Double Team u 3 / Swords Dance u 4 / Growl / Harden u 4): the head's SE 197 and the rows after it were u - 2 early (u = 2 exact, 3 -1, 4 -2); now exact (SE) and -1 (the later prints, was -(u - 1); the head print itself stays -2 at u 2, the gsp3 print-vs-animation spacing, not touched). Pins: `tests/sac2AsleepHeadSe.test.ts` (first SE 197 after frame 1000 at ROM 1568 / 1569 / 1570).

**(b) LANDED by sac2: the item chain after a Confuse Ray print.** Labs `sac2-heal-{confuseray,attract,taunt,swordsdance}-foe-on` (Seismic Toss first, then the foe's move, Leftovers on the foe) and `sac2-berry-{persim,lum}-confuseray-foe-on` (the player's cure berry).
- Two terms, both source-named. (1) `heldItemEffectAfterPrintLead` counted `BattleScript_EffectConfuse`'s 3 rows between the confusion print's wait and MoveEnd (`+0x36 / +0x37 / +0x3a`) although mtl1's `confuseResultMessageTailRows` already spends them in the print command: they are subtracted once (Leftovers SE 152 / 228 / 102 and the item print +4 -> +1, the +1 is the confusion head's own offset; lab `sac2-heal-confuseray-foe-on` mass 26 -> 11). (2) A cure berry's `BattleScript_BerryCure{Confusion,ChosenStatus}Ret` reaches its `playanimation` row at MoveEnd + 5 (ROM s3686 4692 -> 4697, lab 903 -> 908; Leftovers' `ItemHealHP_End2` / `_Ret` is MoveEnd + 11): the chain is `HELD_ITEM_EFFECT_BERRY_CURE_AFTER_PRINT_EARLY_ROWS` = 6 earlier, and as a continuation (not a restart) it now takes the print-aware lead too (labs persim +6 -> +1, mass 36 -> 11; lum +7 -> +2, 41 -> 16, the status command's extra row is left).
- Swords Dance / Taunt / Attract heal labs and `hie5-{yawn,swordsdance}` stay exact (the Attract lab never had the +3; the T2X +3 was the same Confuse Ray term, s5321 d26). Rest + Chesto (`BerryCureSlpRet`) is a different shape and is excluded by label (the first, unrestricted version moved T2 s319 / s5063 / s6079 / s8612 -5 and was dropped).
- T2X s5321 d6 +4 -> +1, d26 +3 -> 0, s3686 d5 +6 -> ~+1. Pins: `tests/sac2AsleepHeadSe.test.ts` (SE 176 -> SE 152 rows 209 / 203 / 204 on the ROM labs).

**Numbers (Scene ON; OFF is byte-identical).** T2 (`.integration/evidence/t2n`) exact / offset / mass: 4,541 / 1,336 / 2,116 -> 4,589 / 1,288 / 1,965 (a) -> unchanged by (b); 0 missing / 0 extra. T2X (`t2x1/corpus`): 1,914 / 777 / 3,835 -> 1,927 / 764 / 3,780 (a) -> 1,932 / 759 / 3,725 (b); 0 / 0. Census seeds 0..199: ON eventsDigest identical 200/200 (17 battles change timing only), OFF identical 200/200 and byte-identical shards 2/2; `tree/` deleted. Tests: every importer / held-item file (64 files, 2,080 tests), `randomRoundSoak*` + `lbrd` (135), no pin moved. `tests/helpers/iu120Rows.ts` and `moveAnimSounds.ts` untouched (no table touched; battleSoundTable --check / fam1 not needed).

**(c) NOT landed (no source-named term).** Taunt -19 (s6687 d7): the ROM / engine chain inside the window agrees (taunt print -> weather print 76 / 75, weather print -> SE 219 89 / 88), so the -19 is the window's head (the `SE 5` row before the taunt print), not the Taunt script; the heal-after-Taunt lab is exact. Mirror Coat -5 / -6 (s4774 d4 / d12, the Leftovers chain after the counter hit): ROM `MoveEnd+0x0` 4295 -> `ItemHealHP_Ret+0x7` 4300 (MoveEnd + 5, like the berry), engine hp-preceded lead 9; it needs a Mirror Coat ROM lab with a special first hit (damage-matched), not built.

**Left.** (1) Mirror Coat above (T2X s4774 d4 -5 / d12 -6, and the same MoveEnd + 5 row for an hp-preceded Leftovers after a counter). (2) Taunt -19 is a window-head offset (`SE 5` row), unlocated. (3) Lum's chain is +1 beyond the head (HELD_ITEM_EFFECT_AFTER_STATUS_EXTRA_FRAMES with a berry). (4) Remaining T2X gen:152 outliers: s520 +8, s5321 d? +13 / -4, s5654 +38 (Spike Cannon, mho1), s4037 -4, s3686 d18 Dragon Breath +4. (5) The asleep labs' later turns still diverge on the following sleep / damage RNG (unscored).

## mhc1 (side lane, Scene ON first, OFF checked): t2x1 Next item 2 LANDED: the Shell Bell heal chain between two hits of a multi-hit loop

Presentation / sound timing only; no rule, damage, RNG or event-order change (census 0..199, both scenes: eventsDigest + error identical 200/200; 2 battles per scene change commands). Source: `src/engine/battleResolutionPresentation.ts` (`multiHitLoopNestedItemHeal`, `hitAllLoopEmptyBoxTiming`, `multiHitLoopContinues`, `multiHitLoopHitLead`).

**Labs.** `tools/integration/mhc1/makeLabs.py` writes 32 labs `tools/battle-lab/mhc1-sc-{player,opponent}-s{1..8}-{on,off}.json`: Omastar (139) holding Shell Bell (219) with Spike Cannon (131) vs a faster Ninjask (302) with Tackle, so the user is hurt first and Shell Bell heals after each hit; seeds 1..8, both sides. `labCompare.sh --match-damage --max-seed 255` finds the seed that gives a 2-hit loop (s1 ON: ENGINE_RNG_SEED 41). Ninjask's Tackle has no live ON body adapter (a constant -20 on every row of every lab, not this step's term), so read the labs as steps between rows.

**ROM rows (lab s1 ON, = T2X s5654 d23).** Hit 1: SE 13 at 385, the loop's `printstring STRINGID_EMPTYSTRING3; waitmessage 1` (`BattleScript_DoMultiHit+0x2b`, exec 437) goes straight to the nested `BattleScript_ItemHealHP_Ret` (+0x7 playanimation, exec 445; the controller starts the animation 13 rows later), SE 152 x3 / 228 / 102 at 466 .. 634 (+8 after the anim start), the heal print 672, then the next hit's SE 160 at 828 (chain's healthbarupdate row 783 -> `DoMultiHit` attackanimation row 802, anim start 804), hit 2's SE 13 at 890, chain 2 at 971.. (print 1177), the last print 1302.
**Cause.** (1) The loop box before the nested chain got the 24-row text default (the continuation / PrintStrings detection stops at the nested script's label), so the whole chain landed +26 (hit 1) / +19 (hit 2) late. (2) After the chain `multiHitLoopHitLead` returned 0 (its previous message was not the loop's own EMPTYSTRING3), so each later hit's move-animation SEs were -9 early.
**Change.** (1) The box lasts (animation row - print row + 1 - visibility receipts + 4) rows: the ROM goes from the print row to the playanimation row with no intervening wait (hie1's 0 rows), the engine's HELD_ITEM_EFFECT command leads its animation by 9 (`MULTI_HIT_LOOP_ITEM_HEAL_START_ROWS = 4`); Scene ON only. `multiHitLoopContinues` skips the nested `BattleScript_ItemHealHP_Ret` events. (2) After a nested chain the next hit's lead counts from the chain's last receipt (`MULTI_HIT_LOOP_NESTED_LEAD_ROWS = 5` more than the plain loop's `exec - (box + 1) - trim`).

**Labs before -> after (ON, step to the previous anchor).** s1: heal SEs +26 -> +1 (-20 vs the lab's constant -20/-21), hit 2's SEs -9 -> 0, chain 2 +19 -> +2, last print -11 / -11. s5 (3 hits) and opponent-side s1 / s4: every chain +-1 and every hit step 0, chain 2 +2. (s3 / s5 hit counts diverge from the ROM's past the first two hits: not evidence.) OFF lab s1: summary mass 104 -> 60 (see Left).

**T2 / T2X (rescoreAll.sh + soundScoreboard.py, 0 missing / 0 extra).**
| | before | after |
|---|---|---|
| T2 ON (25 seeds) | 4,534 / 1,343, mass 2,180 | unchanged |
| T2 OFF (24 seeds) | 951 / 182, mass 317 | unchanged |
| T2X ON (12 seeds) | 1,766 / 925, mass 4,569 | **1,771 / 920, mass 2,707** (s5654 2,002 -> 140) |
| T2X OFF (12 seeds) | 373 / 133, mass 867 | 373 / 133, **mass 631** (s5654 424 -> 188) |

**Tests.** All 202 files that mention multi-hit / Shell Bell / held-item-heal (`hie*`, `shellBell*`, `sbr1`, `opr1`, `fpr1`, `hih1`, `battleScriptMultiHitFamily`, ...), `battleResolutionPresentation`, `lbrd`, `randomRoundSoak*` and `bbk1` pass; **no pin moved**. `tests/helpers/iu120Rows.ts` has no multi-hit / item-heal table; no move animation script / `moveAnimSounds.ts` touched.

**Left.** (1) OFF: s5654 188 and lab s1 OFF mass 60: the OFF chain has no HELD_ITEM_EFFECT animation event (box, two visibility receipts, then the `ItemHealHP_Ret` message), so the ON box helper does not apply; the heal print is +18 late (hit 1) and -14 / -32 early on hit 2 and the last print +46 / Speed Boost +42, which come from `heldItemEffectOffHoldFrames` (executions + lead) and mho1's restart, not fitted. (2) The ON residual is the Tackle adapter (-20 per lab) and chain 2's +2. (3) Pin Missile (trim 7) and a user at +-0 hp (no heal) were not labbed.
## t2y1 (integration lane, measurement only): second held-out corpus T2Y, 12 fresh seeds per scene, current engine scored; nothing landed

Base `6e6280e91` (the merged master tip: engine with mho1 / lsd2 / sse1 / prz2; sac1 and ofp1 are unmerged and not in it). **No `src/` or `tests/` change** (`git diff -- src tests` empty; no test:gate / build needed). Evidence (git-ignored): `.integration/evidence/t2y1/` (`corpus/` the ROM captures with `on.seeds` / `off.seeds`, `t2y/` `t2x/` `t2/` the three rescores, `{t2y,t2x,t2}-scoreboard.{txt,json}`, `an/` `anx/` `ant/` the t2k4 chains, `classes.txt` `detail-*` `permove-*` `repeats-*` `bigwin.txt` `big3.txt` for T2Y, `x/` and `t2c/` the same tools for T2X and T2, `an/p/{on,off}/SEED-dN.cmp.txt` the probes). Tools: `tools/integration/t2y1/` (`drawSeeds.py`, `candidates.txt`, `runq.sh`, `on.seeds`, `off.seeds`, `d4share.py`).

**Method.** Draw: `random.Random(20261127)` over 1..9999, skipping the T2 seeds, the T2X seeds, Brain seeds (`seed % 49` in {26, 33}) and duplicates (`drawSeeds.py 60` -> `candidates.txt`, draw order). Capture exactly as T2 / T2X: `runq.sh` runs the `romDriveSeed.sh` chain per seed (kept only if stop = outcome, all states matched, no divergence, frozen timeline = drive) and then the `aud248RunSeed.sh` sound pass. All 12 first candidates aligned in both scenes (no stall, no reject): `605 9709 4287 4954 8865 2411 2736 4650 6449 3887 4392 1418` (candidate 13, 2650, was captured by a racing runner and dropped from the lists). Score: `rescoreAll.sh` on T2Y, T2X and T2 with the same engine, then `soundScoreboard.py`.

**(1) Totals, three corpora, same engine (exact / offset / missing / extra / mass).**

| corpus | scene | exact | offset | missing | extra | mass | matched rows | mass / matched |
|---|---|---|---|---|---|---|---|---|
| T2 (25 / 24 seeds) | ON | 4,534 | 1,343 | 0 | 0 | 2,180 | 5,877 | 0.37 |
| T2 | OFF | 951 | 182 | 0 | 0 | 317 | 1,133 | 0.28 |
| T2X (12) | ON | 1,766 | 925 | 0 | 0 | 4,569 | 2,691 | 1.70 |
| T2X | OFF | 373 | 133 | 0 | 0 | 893 | 506 | 1.76 |
| T2Y (12) | ON | 1,861 | 713 | 0 | 0 | 2,576 | 2,574 | 1.00 |
| T2Y | OFF | 381 | 81 | 0 | 0 | 278 | 462 | 0.60 |

T2X was 6,308 (ON) / 6,197 (OFF) at t2x1; mho1 (OFF multi-hit), lsd2 and sse1 took it to 4,569 / 893. Does T2X look like T2? On event parity yes (no missing / extra anywhere in 3 corpora). On timing, not yet: T2X is 4.6x T2's mass per row (ON) and 6x (OFF), and T2Y sits between (2.7x ON, 2.1x OFF). T2X's largest single term is s5654's Spike Cannon item-heal chain (about 1,696 ON mass, the carried t2x1 item 2), so the held-out gap is real but narrower than t2x1 showed.

**D4 share (|step| <= 2, the VBlank-phase size).**

| corpus | scene | D4 share | D4 mass |
|---|---|---|---|
| T2 | ON | 77% | 1,683 |
| T2 | OFF | 61% | 193 |
| T2X | ON | 22% | 1,010 |
| T2X | OFF | 15% | 134 |
| T2Y | ON | 25% | 653 |
| T2Y | OFF | 31% | 86 |

T2 is a D4 corpus (its non-D4 classes were burned down by the fix lanes); both held-out corpora are 69-85% non-D4. D4 cannot be the next lever on held-out seeds.

**(2) Class table (t2k10 classes; mass / windows / clean-start mass).**

| class | T2Y ON | win | T2Y OFF | win | T2X ON | win | T2X OFF | win | T2 ON | T2 OFF |
|---|---|---|---|---|---|---|---|---|---|---|
| 07a move body first row (per-move constant) | 819 | 83 | 0 | 0 | 2,732 | 135 | 0 | 0 | 898 | 0 |
| 05 end-of-turn tick / status animation | 777 | 31 | 0 | 0 | 282 | 14 | 0 | 0 | 188 | 0 |
| 02 held-item / berry chain | 535 | 30 | 0 | 0 | 460 | 20 | 0 | 0 | 345 | 0 |
| 03 hit SE 12 / 13 / 14 | 166 | 30 | 35 | 12 | 211 | 60 | 449 | 42 | 271 | 152 |
| 01b send-in / recall / party summary | 137 | 21 | 68 | 16 | 111 | 23 | 72 | 14 | 99 | 86 |
| 01a faint chain | 60 | 6 | 65 | 9 | 20 | 5 | 35 | 6 | 46 | 38 |
| 08 stat SE 239 / 245 | 42 | 18 | 96 | 6 | 169 | 24 | 219 | 20 | 42 | 35 |
| 06 two-turn charge | 16 | 2 | 0 | 0 | 42 | 9 | 0 | 0 | 99 | 0 |
| 09 SE 90 / hp command | 15 | 3 | 12 | 1 | 66 | 9 | 100 | 2 | 15 | 4 |
| 07b status-application body | 3 | 2 | 0 | 0 | 460 | 17 | 0 | 0 | 102 | 0 |
| 04 Focus Punch | 4 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 73 | 0 |
| 10 other bgm | 2 | 3 | 2 | 2 | 16 | 2 | 18 | 3 | 2 | 2 |
| TOTAL | 2,576 | | 278 | | 4,569 | | 893 | | 2,180 | 317 |

What is new relative to T2: class 05 is 777 on T2Y against 188 on T2 (4x, and 40% of T2Y ON's non-D4 mass); class 02 is 535 against 345; class 07a's T2Y share is T2's, but T2X is 3x (per-move constants not seen in T2). Class 03 / 08 OFF carry the remaining OFF mass (T2Y 35 + 96, T2X 449 + 219).

**|step| >= 3 windows by cause (T2Y, `bigwin.txt` / `big3.txt`; engine - ROM, negative = engine early).**

ON (`bigwin.txt`, windows worth > 25 mass):
- PSN / burn end-of-turn tick `gen:148` starts -8 .. -11, 6 rows each, after an item-heal hp chain (`gen:102`), a Wrap tick (`gen:165`) or a faint: s2736 d14 / d15 / d16 (84 / 66 / 54), s3887 d90 / d92 / d93 (24 / 54 / 54), s4287 d10 / d11 (108 / 54). About 618 mass in 18 windows.
- Held-item `gen:152` (SE 152 trio) +5 .. +14, 5 rows each: s3887 d40-42, d82-90, s9709 d10 (+14, 65), d12 (+4 behind a `ctl-chain:90` +12), d11, d13. About 535 mass.
- Wrap / turn-trap tick `gen:155` -9 .. -13 after a multi-hit end: s2411 d0 / d1 / d2 / d3 (33 and 39 mass in d0 and d1), about 120.
- Per-move body constants: ICE_BALL -9 at segment start (s8865 d2 / d4 / d6 / d7, 135), FRUSTRATION -7 (s4287 d10, 135), WATER_GUN +18 (s2736 d1, 72), SLASH -7 (s4954 d0, 30), ICE_BEAM -3 (36), plus the T2X per-move constants in `x/permove-on.txt` (s5321 Confuse Ray -3, Seismic Toss / Rain Dance -5, Sing -3, Attract -3 / -7, Facade -3, Drill Peck -4; s3686 Protect -5, Hydro Pump -7; s6687 Taunt `gen:219` -19; s4774 Mirror Coat -7).
- `ctl-chain:114@party-summary` -16 after a faint (s3887 d96, 51), `cry@faint` -11 / +7 (s4392 d8, 30, both scenes), s9709 d12 `ctl-chain:90@sprite-visibility` +12 (both scenes).

OFF (all small, 278 total): stat 239 after a hit -45 (s4392 d10, s1418 d1; T2X s4037 d6 -45, d33 -38, s7289 d6 -50), `cry@faint` -11 / +7 (30), `ctl-chain:90` +12, party summary -6 after a party send-out (s4392 d9, s6449 d1; both scenes).

**(3) Missing / extra.** None in T2Y, T2X or T2 (ON and OFF).

**Probes (ROM `script` rows vs engine cmdtrace, `tools/integration/t2k4/probe.sh`; frames from the segment's commit).**
- s4287 d11 (ON, class 05): ROM `ItemHealHP_Ret+0x1a` 846, `MoveEnd+0x6` 847, `PoisonTurnDmg+0x0` 853, `DoStatusTurnDmg` 948, SE 148 at 949. Engine: the item-heal print at 846 and SE 148 at 940 (-9). The engine's end-turn chain adds `END_TURN_PRINT_AFTER_PRINT_ROWS` only after a print; here the previous event is an item-heal hp, so that is the suspected missing term (not yet measured).
- s3887 d86 (ON, class 02): ROM item command 881, `ItemHealHP_Ret+0x0` 889, SE 152 at 898; engine SE 152 at 904 (+6).
- s2411 d1 (ON, class 05 `gen:155`): ROM `MultiHitEnd+0x0` 611, `WrapTurnDmg+0x0` 624, SE 155 at 628; the engine's turn-trap command starts at 612 and SE 155 at 615 (-13). After Rollout (s2736) the engine is within +1, so the lead is specific to the post-multi-hit path.
- s8865 d2 (ON, ICE_BALL, move 301): the engine's move-animation command is at 26 where the ROM's `EffectRollout+0x2 ex0` is at 35; SE 137 at 45 against 54 and SE 198 at 75 against 84 (-9 constant, every ICE_BALL segment start).
- s1418 d1 (OFF, class 08): ROM `HitFromAtkAnimation+0xf ex0` 326 (hit ends), `MoveEnd+0x0` 392, `BerryStatRaiseEnd2+0x0` 401, `BerryStatRaiseDoStatUp+0x0` 436, `StatUp+0x0` 438, SE 239 at 443; engine `stat` command 391, `stats-change` 393, SE 239 at 397 (-46). This is the berry-triggered `BerryStatRaiseEnd2` path (a stat berry after a hit); sse1's stat tails covered Speed Boost and not this path (inferred, not measured).
- s4287 d10 (ON): the probe's PSN rows are only 2 early (SE 148 engine 171 against ROM 173), while the class table has `gen:148 -9` for that window; not reconciled.

**(4) Next (ranked; new relative to T2 unless stated).**

1. **[LANDED by etk1 (ticks after an item heal / a Wrap tick / a tick) and etk2 (the tick after a faint message), see the etk1 and etk2 sections]** **ON PSN / burn tick after an item-heal / Wrap / faint hp chain: -8 .. -11 per tick row set** (s4287 d11, s2736 d14-16, s3887 d90-93; about 618 mass, 18 windows; T2 had 2). ROM rows above (`PoisonTurnDmg+0x0` 853 -> `DoStatusTurnDmg` 948 -> SE 949; engine SE 940). Site: `endTurnChainLeadRows` / `END_TURN_PRINT_AFTER_PRINT_ROWS` in `battleResolutionPresentation.ts` (~2060): it adds lead only when the previous event is an end-turn print. The same lead is needed when the previous event is an item-heal hp or a `WrapTurnDmg` hp, and the `END_TURN_STATUS_DAMAGE_LEAD_ROWS` (~1595) for `status-animation`. Expected delta: ON about -600 (T2Y 2,576 -> about 1,975), T2 effect unmeasured (its 2 windows of this shape must be rechecked).
2. **[LANDED by etk2 for the second heal of an end turn (s3887 d84-d90, s9709); s3887 d40-42, T2X s5321 / s520 not re-measured, see the etk2 section]** **ON held-item second chain: SE 152 trio +5 .. +14** (s3887 d40-42 / d82-90, s9709 d10 / d11 / d13; T2X s5321 d2 +14, s520 d3 +8; about 535 + 60 mass). ROM s3887 d86: command 881, `Ret+0x0` 889, SE 152 at 898, engine 904. Site: HELD_ITEM_EFFECT SE age in `moveAnimSounds.ts` (~411) or the lead behind an item-heal hp chain; same family as item 1 (the engine over-runs by +6 where item 1's under-runs by -9, so one hp-chain constant may not explain both). Expected delta: ON -400 .. -500.
3. **ON Wrap / TURN_TRAP tick start after a multi-hit end: -9 .. -13** (s2411 d0-d3, about 120 mass). ROM `MultiHitEnd+0x0` 611 -> `WrapTurnDmg+0x0` 624 -> SE 155 at 628; engine SE 155 at 615. Site: trp1's TURN_TRAP command start (`battleResolutionPresentation.ts` ~3818, `TURN_TRAP_COMMAND_FRAMES` ~214); needs a post-multi-hit lead. Expected delta: ON about -100 .. -150.
4. **[PARTIALLY LANDED by lkc1: ICE_BALL -9 was not a per-move constant but the foe's locked-continuation used-print lead (shared with Rollout / Rampage moves), see the lkc1 section at the end; WATER_GUN / SLASH / FRUSTRATION / ICE_BEAM left]** **ON per-move body constants** (ICE_BALL -9 at every segment start, FRUSTRATION -7, WATER_GUN +18, SLASH -7, ICE_BEAM -3; the T2X list above): site `moveAnimSounds.ts` per-move body lead tables (the T2 "07a" family, not new in kind but new in moves). ICE_BALL alone is about 135 mass in 4 windows. Expected delta: ON -135 for ICE_BALL; -800 .. -1,000 across the listed moves on T2X + T2Y.
5. **OFF stat 239 / 245 after a stat berry hit: -45 .. -50** (T2Y s1418 d1, s4392 d10; T2X s4037 d6 / d33, s7289 d6; s520 d4 -8). ROM above: `BerryStatRaiseEnd2+0x0` 401 -> SE 443 against engine 397. sse1 landed the Speed Boost half only. Site: the stat SE age for the berry-raise script in `moveAnimSounds.ts` / the OFF stat presentation head. Expected delta: OFF about -200 .. -250 (T2Y -90, T2X -140).
6. **Carry-over (t2x1 item 2, not new): s5654 Spike Cannon per-hit item-heal chain** (ON about 1,696 mass in T2X; OFF `ctl-hit:13` +42 / +41 per hit, still growing after mho1). Unchanged since mho1; the largest single seed.

Small, unranked (each < 60): party summary -6 after a party send-out (s4392 d9, s6449 d1, both scenes), `cry@faint` -11 / +7 (s4392 d8, both scenes), s9709 d12 `ctl-chain:90@sprite-visibility` +12 (both scenes), s3887 d96 party summary -16 (ON), Struggle +/-1.

**Scratch measurement.** None was made: items 1 and 2 share a hp-chain site and should be measured together by the lane that owns `endTurnChainLeadRows`.

## spl2 (fix-forward, Scene OFF): ofp1's Splash pause turned six ROM-row tests red

**What was red.** ofp1 (f644588a2) made `sceneOffNoHitPauseFrames` keep the player Splash's attackanimation -> `BattleScript_Pausex20` pause (+39 rows). Six tests failed on 6f3bb745e: `ais5SameTurnSwitch` (ais5-both-switch / sp1-52 / sp19-6 / sp75-40 `-off`), `hse2OffStatusHeads` (enc276-struggle-off), `snd1BattleMenuSounds` (snd1-struggle-off).

**Finding: no ROM row was captured wrongly; ofp1's rule is right.** The ROM has the Splash pause in every lab. The old engine matched those rows only through two compensating errors.
- **enc276 / snd1 (hand-written stage).** `enc276Stage` (`tools/compare/appTrace.ts`) defaulted `usedMessageHoldFrames` to `USED_MESSAGE_SPLASH_CONTROLLER_HOLD_FRAMES` = 39 (the legacy route-scoped SPLASH hold; production uses 0), which now counted the pause twice. Fix: Scene OFF enc276 stage `usedMessageHoldFrames: 0`.
- **ais5-*-off (Perish Song count turn end).** The engine's turn that ends on `BattleScript_PerishSongCountGoesDown` was 39 early (no pause) and 3 rows late at the menu; with the pause fixed the lab's fixed A presses missed the menu and the trace skipped turns. ROM proof: the lab's A mash accepts the action-menu press on frame 586 (even-frame presses) / 587 (odd-frame presses; new lab `tools/battle-lab/spl2-perish-menu-odd-off.json` = ais5-sp1-52-off with one more idle frame), so the menu is ready on 586; the engine accepted on 590 / 589. Fix: `sceneOffPerishCountTurnEnd` takes 3 rows off the generic 8-row turn end for a Scene OFF turn whose last print is the Perish count and whose count chain follows Splash's print or the cast's "faint in three" print (the measured shapes). The paralysis / "But it failed!" / recoil / not-affected tails (seed 2741's ROM frames in `ais2AiSwitchFrames`, `psw2PursuitAiSwitchout`) keep the generic rows: a first, un-narrowed trim broke those two tests (186 render frames; psw2 stay control).

**Numbers.** Labs (`labCompare.sh --scene off`, SE): ais5-* ROM 7 matched exact 0 / missing 5 / mass about 2160 -> exact 6 / missing 0 / mass 1 (ai-only 0 exact / missing 5 -> exact 4 / mass 1); enc276-struggle-off missing 1 -> exact 1; ofp1 / etk1 / snd1 labs unchanged. ofp1-splash-player-off print mass 0 kept (tests/sse1SceneOffStatSeAfterHit.test.ts). T2 / T2X / T2Y Scene OFF (RESCORE_SCENES=off, `.integration/evidence/spl2/`): T2 951 exact / 182 offset / 0 / 0 / mass 317 -> same; T2X 373 / 133 / 0 / 0 / 631 -> same; T2Y 381 / 81 / 0 / 0 / 278 -> same (Scene ON not re-run: both changes are gated on Scene OFF; the census ON arm is byte-identical). Census 0..199: eventsDigest + error identical 200/200 in both scenes; Scene OFF 2 battles changed commands (the Perish turn-end trim), ON 0.

**Tests.** Every test importing the changed files (305 files, 2435 tests, incl. `randomRoundSoak*`, `lbrd`, `pso1PerishCountPrints`, `ais2AiSwitchFrames`, `psw2`, `sac2`, `sse1`) passes. New pins: `ais5SameTurnSwitch.test.ts` "Scene OFF menu after the Perish Song count print (spl2)" (ais5-sp1-52-off [586, 592], spl2-perish-menu-odd-off [587, 593]). `tests/helpers/iu120Rows.ts` has no Splash / Perish / turn-end rows.

**What is left.** The Perish count tail rows after paralysis / "But it failed!" / recoil are unmeasured against a controlled ROM lab (seed 2741 is the only ROM evidence and already matches); a lab per tail would show whether the -3 belongs to them too. The ofp1-*-player-off SE mass (about 150 each) predates this step.
**Left.** (1) **LANDED by oxr1 (the OFF multi-hit Shell Bell chain; see "oxr1" at the end)** OFF: s5654 188 and lab s1 OFF mass 60: the OFF chain has no HELD_ITEM_EFFECT animation event (box, two visibility receipts, then the `ItemHealHP_Ret` message), so the ON box helper does not apply; the heal print is +18 late (hit 1) and -14 / -32 early on hit 2 and the last print +46 / Speed Boost +42, which come from `heldItemEffectOffHoldFrames` (executions + lead) and mho1's restart, not fitted. (2) The ON residual is the Tackle adapter (-20 per lab) and chain 2's +2. (3) Pin Missile (trim 7) and a user at +-0 hp (no heal) were not labbed.

## oxr1 (side lane, Scene OFF): Shell Bell loop chain, stat berry after a print, Overheat self drop (T2X OFF 631 -> 326; ISSUES #219)

Presentation / sound timing only, Scene OFF only (`HITMARKER_NO_ANIMATIONS`); no rule, damage or RNG change, census eventsDigest identical. Source: `src/engine/battleResolutionPresentation.ts`. The named ROM-faithful change: the OFF multi-hit + Shell Bell heal chain now runs on the kernel's ROM rows, and the OFF stat berry / Overheat stat-drop animations start on the ROM rows (a draw-nothing `move-animation` hold or an hp tail from the kernel's `instructionExecution` gaps; ON untouched).

**What landed (one commit per mechanism).**
1. `a09535b20` Shell Bell heal chain inside a multi-hit loop (mhc1 Left 1: `multiHitLoopOffNestedHealPrint` / `multiHitLoopOffNestedBox`, the heal hp tail `loopFinalHealHpTiming`, the last hit's hp tail to HITXTIMES). Labs `mhc1-sc-*-off` (`--match-damage`): player s1 mass 60 -> 4, opponent s1 61 -> 4, opponent s4 116 -> 4. T2X OFF 631 -> 500.
2. `39215d52a` a stat berry (`BattleScript_BerryStatRaiseEnd2`: Pausex20, then `BattleScript_StatUp`) after a print-ended hit: `insertSpeedBoostAfterPrintPause` now also holds the stats-change command to the berry's animation row (12 rows after the MoveEnd dispatch). Labs `oxr1-bry-se-{player,opponent}-off` (Liechi Magikarp hit by a Thunder Shock): mass 45 -> 0 each. T2X OFF 500 -> 410.
3. `c196e5f42` the same berry after Speed Boost's print (`afterSpeedBoostPrint`, 1 row after the print). Labs `oxr1-bry-sb-*-off` (Ninjask + Liechi vs Seismic Toss): mass 38 -> 2 each. T2X OFF 410 -> 374.
4. `b19cdb2ee` a hit falling straight into its own two-stage stat drop (`hitSelfStatChangeHpTiming`, `BattleScript_SAtkDown2` and the other `...Down2` labels only: rcl1's AllStatsUp is excluded, it regressed T2 seed 7295). hp tail = animation execution - hp execution + 1 over the 28-row floor. Labs `oxr1-ovh-*-off` (Overheat on Chansey): mass 19 -> 3 each. T2X OFF 374 -> 326.
5. `329f84e45` a typecheck fix (optional chaining on the berry request's provenance).
Labs: `tools/integration/oxr1/makeLabs.py` writes `tools/battle-lab/oxr1-{bry-se,bry-sb,ovh}-{player,opponent}-{on,off}.json`. Tests: `tests/oxr1OffStatBerryAfterPrint.test.ts` (6: ROM SE gaps +-1 / +-2) and `tests/oxr1OffShellBellLoop.test.ts` (mhc1-sc-player-s1-off, seed 41, hit SEs `[[96,12],[321,13],[581,13]]`).

**T2 / T2X (`rescoreAll.sh` + `soundScoreboard.py`, 0 missing / 0 extra).**
| | before | after |
|---|---|---|
| T2 OFF (24 seeds) | 951 / 182, mass 317 | 951 / 182, mass 317 (unchanged) |
| T2X OFF (12 seeds) | 373 / 133, mass 631 | **381 / 125, mass 326** |
| T2 ON (25 seeds) | not re-run at the base | 4,589 / 1,288, mass 1,965 (other lanes moved the base since mhc1's 2,180; ON is proven unchanged by the census below) |
| T2X ON (12 seeds) | not re-run at the base | 1,937 / 754, mass 1,888 (same note) |

**Census 0..199** (`lsd194Census.sh` `ef1c8a68c` vs `WORKTREE`, `rst197CensusDelta.py --digest`): ON eventsDigest + error identical 200 / 200, 0 command changes, byte-identical 2/2; OFF eventsDigest identical 200 / 200, 8 battles with changed commands (9 type-sequence changes: the inserted berry hold `move-animation`).

**Tests / checks.** `tests/randomRoundSoak*.test.ts`, `tests/lbrd.test.ts`, `tests/oxr1*.test.ts`, `tests/animation/live*` (88 files, 1,123 tests) and the 17 files that import the presentation file and mention berry / Speed Boost / Overheat / Shell Bell / multi-hit (232 tests) pass; no pin moved; no residual pin of the touched constants in tests/ (grep). `tests/helpers/iu120Rows.ts` holds none of these tables. `npm run typecheck`, `npm run test:gate` (361 files, 2,851 tests), `npm run build` green. No move animation script or `moveAnimSounds.ts` was touched.

**Left (T2X OFF 326, from the `t2k11 detail.py off` re-rank).**
- class 03 hit SE (175): Dig's second-turn hit (s1328 d16 -5 and d4 -7; s4037 d20 / d30 +6 / +7 after a stat row, the opposite sign suggests the OFF Dig hit's `move-animation` length: ROM Pausex20 at +761, HitFromAtkAnimation+0x1 at +794, SE +796; the engine's move-animation (min 42) starts at 748 and the hit-animation at 790); s5321 d28 Surf -5; s7778 d4 +5; s3686 d3 Surf -4. Needs an OFF Dig lab. **s1328 d4 / d16 (the foe-first locked turn) LANDED by oxr2; s4037 d20 / d30 not.**
- 01b (72): s520 d6 switch-out +11, s7778 d4 party summary -10. 01a (35): faint cries s520 d6 +6, s4827 d23 +5. 08 (25): small +-1 / 2 windows. bgm (17): s1328 d16 -11.
- the OFF Speed Boost after a multi-hit loop's last HITXTIMES print is -4 (mhc1 lab).
## etk1 (integration lane, Scene ON first, OFF unchanged by construction): t2y1 Next item 1 PARTIALLY LANDED: the poison / burn tick's print after an hp bar gets its own ROM lead; item 3 not attempted

**What landed** (`src/engine/battleResolutionPresentation.ts`, `endTurnTickAfterHpLeadRows`, called from `endTurnChainLeadRows`, Scene ON only): the first glyph of the end-turn `BattleScript_PoisonTurnDmg` / `BurnTurnDmg` print starts later than the engine's hp tail when the previous presented event is an hp bar of the same end turn. ROM rows after the hp bar's `datahpupdate` (`+0x1a`) to the tick's print are the same 7 rows in every shape; the engine's hp command end drifts against them by a small inherited term, so the leads (rows of lead on the message command, measured over the lab and T2Y windows) are:

| previous hp bar | lead | exact in |
|---|---|---|
| item heal (`ItemHealHP_Ret`, the heal's battler is not the one already healed this end turn) | 9 | etk1b-lefttox-on, T2Y s3887 d92 / d93, s4287 d10 (tick part) / d11 |
| item heal that is the second heal of the same end turn (b0 then b1, then the tick) | 3 | T2Y s3887 d85 tick (-3 -> 0) |
| previous tick's `DoTurnDmg` | 10 | etk1b-faintpsn-on (mass 120 -> 0), T2Y s2736 d15 |
| `WrapTurnDmg`'s `DoTurnDmg` (told apart by the Wrap print in front of the hp) | 11 | etk1b-wraptox-on PSN rows (-11 / -14 -> -10 / -13 = the Wrap print's own term) |

The t2y1 text said "-8 .. -11"; the exact value depends on what the chain before it already lags, so the table is rows after the engine's hp command end, not a shift of the chain. s4287 d10's tail was settled from ROM rows first: the probe's -2 is the move-effect poison SE (`BattleScript_MoveEffectPoison`), the end-turn tick is -18 = -9 inherited from the item-heal chain + -9 own (now -9 + 0).

**ROM labs** (`tools/integration/etk1bMakeLabs.py` writes `tools/battle-lab/etk1b-*-{on,off}.json` from `wtl1-rain-player-on.json`; Seismic Toss / Dragon Rage so damage is fixed; `ENGINE_RNG_SEED` per lab), labCompare mass before -> after (ON):

| lab | seed | before | after |
|---|---|---|---|
| etk1b-lefttox-on (poisoned mon, berry heal, then the tick) | 0 | 70 | 16 (all -1 on the heal chain's own rows; tick rows exact relative to it) |
| etk1b-faintpsn-on (tick, faint, next tick) | 2 | 120 | 0 |
| etk1b-wraptox-on (Wrap + Toxic ticks) | 31 | 1014 | 948 (PSN rows -10 / -13 are the Wrap print's inherited term) |
| etk1b-sitrustox-on, etk1b-wrapmulti-on | - | unusable: sitrustox ROM / ENG diverge (20 extra SE), wrapmulti Double Kick damage `NOSEED` in 0..600 | |

The OFF labs are built but not measured (the change is Scene ON only).

**T2 / T2X / T2Y, ON** (`tools/audio/rescoreAll.sh`, `soundScoreboard.py`; evidence `.integration/evidence/etk1/{t2,t2x,t2y}-{base,after}`; 0 missing / 0 extra everywhere): T2Y 2,561 -> 2,099 (exact 1,865 -> 1,927, offset 709 -> 647; s2736 356 -> 224, s4287 429 -> 321, s3887 821 -> 599: d92 / d93 exact, d85-d90 keep -1 / +6 from item 2 below), T2X 3,750 -> 3,750, T2 1,965 -> 1,965. T2Y has no OFF seeds; T2 / T2X OFF are untouched (`sceneOn` guard).

**Census** 0..199, both scenes, HEAD~1 vs HEAD: eventsDigest + error identical 200 / 200 (ON and OFF); OFF commands identical (0 changed), ON 7 battles changed commands (the tick leads). **Checks:** `npm run typecheck` green; vitest (2 workers): lbrd, randomRoundSoak*, etp1, hie1 / hie3 / hie4, hih1, hpd1, hpf3 / hpf5, ptc2, lnd1, opr1, trp1, aud252EndTurnSounds, shellBell, battleEndTurnOrchestration, endTurnResume / FaintResume, battleCommandPresentation, battleResolutionAdapter, wsh1, ing1: 31 files green, no pin re-pinned. No move script, `moveAnimSounds.ts` or `iu120Rows.ts` table was touched.

**Left**
1. **Tick after a faint message** (T2Y s2736 d16, ~7 .. 9): the previous event is a message, not an hp bar; not covered. s2736 d14 keeps -3 (21 mass), s4287 d10 keeps its -9 item-heal chain term (201).
2. **ON held-item second chain: the foe-side `HELD_ITEM_EFFECT` command is 229 rows against the player side's 224 and the ROM's 214 + start** (T2Y s3887 d85-d90: SE 152 trio +6 after the second heal; this is t2y1 Next item 2, unchanged).
3. **t2y1 Next item 3 (Wrap tick after a multi-hit end) not attempted.** New finding from etk1b-wraptox-on: the Wrap tick's `TURN_TRAP` SE is -10 in the turn the foe's Wrap was applied (ROM SE 155 at 719, engine 709, after the Wrap print and its sprite-visibility) and -13 in the turn of an already-wrapped Wrap hit (ROM 1499, engine 1486), the same shape as the s2411 -9 .. -13: the `general-animation TURN_TRAP` command (`heldItemEffects`, ~7495) has no lead, unlike a message. Expected: a lead on the TURN_TRAP command of 10 after a Wrap-apply print and 13 after a plain hit; check the trp1 labs (exact today, tick one turn after the application) stay exact.

## lkc1 (ts lane, Scene ON first, OFF checked): t2y1 Next item 4 (Ice Ball part) LANDED by lkc1: the foe's locked continuation used print (not a per-move constant)

Base `b825c57a8`; production commit `e7d7b8319` (`src/engine/battleResolutionPresentation.ts`: `lockedContinuationPrintLead`, called first by `twoTurnSecondPrintLead`), labs `tools/integration/lkc1/makeLabs.py` -> `tools/battle-lab/lkc1-{iceball,rollout,outrage}-{a,b,c,d}-{on,off}.json` (+ `lkc1-mhwg*` below), pin `tests/lkc1LockedContinuationLead.test.ts`. Evidence (git-ignored): `.integration/evidence/lkc1/`. Presentation / sound timing only, Scene ON only; no rule, damage or RNG change. The named ROM-faithful change: the foe's locked continuation turn starts its used print later (see the term).

**The term (source-named).** A locked multi-turn move (Rollout, Ice Ball, Thrash, Petal Dance, Outrage) on a continuation turn has no menu of its own. When it is the foe's turn-first action, the ROM runs the effect script from the player's confirm press: press + 6 rows to `attackcanceler`, then the used print after u ROM executions (u = 3 for `BattleScript_EffectRollout`, 4 for `BattleScript_EffectRampage`'s `accuracycheck`; the kernel's `instructionExecution` of that print is u - 1 = 2 / 3), the same `6 + u` as the two-turn moves' second turn (`TWO_TURN_SECOND_PRINT_PRESS_ROWS`). The engine started that print at the press, so every row of the turn was 9 (Rollout / Ice Ball) or 10 (Rampage) early; the T2Y ICE_BALL -9 at every continuation start (s8865 d2 / d4 / d6 / d7) is this. Measured: the lead is `6 + instructionExecution + 1` = 9 / 10 (`LOCKED_CONTINUATION_EXTRA_ROWS = 1`; `6 + 2` left every lab row -1, the +1 is the kernel-count offset). Gate: the attacker is the foe with STATUS2_MULTIPLETURNS set before the action, the print is the USEDMOVE message of those two labels, the previous event is not `BattleScript_MoveEnd` (after another action's MoveEnd the transition already carries the row: `lkc1-*-b` exact +2) and the scene is ON.

**Labs (labCompare, ON, SE + print rows).** `lkc1-iceball-d` continuation print / SE 137 -9 -> 0, the Dragon Rage after it -10 -> -1 / +1 (mass 3,914 -> 2,832, exact 7 -> 16); `lkc1-rollout-d` print / SE -9 -> -1 / 0; `lkc1-outrage-d` print -10 -> 0. The whole-lab mass of the rollout-d / outrage-d labs is not an acceptance number (ROM / ENG sound counts differ, 148 / 137 and 63 / 69; mass 140,068 -> 138,366 and 29,719 -> 30,718): the rows after the Outrage print stay about 9 short because mv200 has no body adapter (no body SE), and the Rollout drift below keeps growing. OFF labs are built, not measured (the change is Scene ON only).

**T2 / T2X / T2Y, ON** (`rescoreAll.sh` + `soundScoreboard.py`, `.integration/evidence/lkc1/{t2,t2x,t2y}-{base,after}`; 0 missing / 0 extra, T2Y / T2X D4 noise unchanged).
| | exact | offset | mass |
|---|---|---|---|
| T2 base -> after | 4,589 -> 4,589 | 1,288 -> 1,288 | 1,965 -> 1,965 |
| T2X base -> after | 1,937 -> 1,937 | 754 -> 754 | 1,863 -> 1,863 |
| T2Y base -> after | 1,927 -> 1,942 | 647 -> 632 | 2,099 -> 1,949 (-150) |

The expected -800 .. -1,000 was not available: ICE_BALL was 135 of it (T2Y -150 with the Rollout rows around it); the other moves are not source-named per-move constants (below).

**Census** 0..199, both scenes, working tree vs HEAD~1 (`lsd194Census.sh` + `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 (ON and OFF); OFF commands identical (0 changed); ON 4 battles changed (seeds 45 Petal Dance, 103 Ice Ball, 156 / 157 Rollout; the used print's `leadFrames` 9 / 10 and the rows after it).

**Tests.** Every test importing `battleResolutionPresentation.ts` (360 files), `randomRoundSoak*`, `lbrd`, `tests/animation/live*` (76 files) pass with no re-pin; no `tests/helpers/iu120Rows.ts` change (no timing table touched, no move script / `moveAnimSounds.ts` change). New pin: `tests/lkc1LockedContinuationLead.test.ts` (census seeds 103 / 156 / 157 / 45: `leadFrames` 9 / 9 / 9 / 10 on the continuation prints, none in Scene OFF).

**Checked, not landed (no source-named shared term found; each is a real, single-window or context constant).**
- **[LANDED by mhe1: the cause was the completed loop's closing box, see "mhe1" at the end]** **WATER_GUN +18 (T2Y s2736 d1) is not a Water Gun constant.** The player-side lab `aud242e-watergun-player-on` is exact (SE 124 72 / 72, 142 x3 exact, 13 -1). In s2736 d1 the engine's SE 124 is 536 against the ROM's 518 = the command start, because the foe's action follows the player's multi-hit end: ROM `MultiHitEnd+0x0` 455 -> `EffectHit+0x0` 467 -> `HitFromAtkString+0x1 ex2` 471 -> print ~473 -> `HitFromAtkAnimation+0x1 ex2` 506 -> SE 518; engine: the transition `move-animation` pause (15) at 473 + two `sprite-visibility` rows, print at 490, SE at 536. After a multi-hit end the engine's action-transition pause (about 17 rows) is not in the ROM (the engine's `MultiHitEnd` tail is exact, ROM 95 / ENG 95). Same family as t2y1 Next item 3 (Wrap tick after a multi-hit end, engine early, opposite sign), so a lane that takes item 3 should take this transition term with it. Labs `lkc1-mhwg-{on,off}` (Fury Swipes then Water Gun) do not run: the ROM rolls a hit count the engine's seeds 0..63 never reproduce (`NOSEED`); the control `lkc1-mhwg-ctl-on` (Scratch then Water Gun) is -12 on the foe's whole action (the known Tackle / Scratch adapter family), so it does not isolate the term.
- **WATER_GUN +18 (T2Y s2736 d1) is not a Water Gun constant.** The player-side lab `aud242e-watergun-player-on` is exact (SE 124 72 / 72, 142 x3 exact, 13 -1). In s2736 d1 the engine's SE 124 is 536 against the ROM's 518 = the command start, because the foe's action follows the player's multi-hit end: ROM `MultiHitEnd+0x0` 455 -> `EffectHit+0x0` 467 -> `HitFromAtkString+0x1 ex2` 471 -> print ~473 -> `HitFromAtkAnimation+0x1 ex2` 506 -> SE 518; engine: the transition `move-animation` pause (15) at 473 + two `sprite-visibility` rows, print at 490, SE at 536. After a multi-hit end the engine's action-transition pause (about 17 rows) is not in the ROM (the engine's `MultiHitEnd` tail is exact, ROM 95 / ENG 95). Same family as t2y1 Next item 3 (Wrap tick after a multi-hit end, engine early, opposite sign), so a lane that takes item 3 should take this transition term with it. Labs `lkc1-mhwg-{on,off}` (Fury Swipes then Water Gun) do not run: the ROM rolls a hit count the engine's seeds 0..63 never reproduce (`NOSEED`); the control `lkc1-mhwg-ctl-on` (Scratch then Water Gun) is -12 on the foe's whole action (the known Tackle / Scratch adapter family), so it does not isolate the term.
- **SLASH -7 (s4954 d0), FRUSTRATION (-7 / +2, s4287 d10), ICE_BEAM -3:** one window each in T2Y, with a non-clean neighbour (`permove-on.txt`: SLASH clean 0, FRUSTRATION steps -7 and +2). No lab was built; they stay per-move constants to be measured with labs (`aud242a-slash-opponent-on`, `aud242m-frustration-player-on` exist for the first look).

**Left.**
1. **The player's own locked continuation turn** (no press): +3 rows of cumulative drift per turn in `lkc1-*-a` / `-c` (Rollout, Ice Ball, Outrage); a different, unsolved term.
2. **Outrage / Thrash / Petal Dance body rows after the print** about 9 short: mv200 has no body adapter, so the body SE rows are missing (ROM `lkc1-outrage-d`).
3. **Rollout cumulative drift** (rol1: the post-hit hold grows with the HP drain; the model's `hp` command is flat).
4. **WATER_GUN / SLASH / FRUSTRATION / ICE_BEAM** as listed above (SLASH / FRUSTRATION / ICE_BEAM still open); **[the transition pause after a multi-hit end: LANDED by mhe1 as a different term, the pause was not extra; see "mhe1" at the end]** (ROM 12 rows from `MultiHitEnd+0x0` to `EffectHit+0x0`, engine about 17 more).
4. **WATER_GUN / SLASH / FRUSTRATION / ICE_BEAM** as listed above; the transition pause after a multi-hit end (ROM 12 rows from `MultiHitEnd+0x0` to `EffectHit+0x0`, engine about 17 more).
- the OFF Speed Boost after a multi-hit loop's last HITXTIMES print is -4 (mhc1 lab). **LANDED by oxr2 (see "oxr2" at the end).**

## oxr2 (side lane, Scene OFF): foe-first locked turn print, Speed Boost after a multi-hit loop (T2X OFF 326 -> 312; ISSUES #219)

Presentation / sound timing only, Scene OFF only (`HITMARKER_NO_ANIMATIONS`); no rule, damage or RNG change. Source: `src/engine/battleResolutionPresentation.ts`. Named ROM-faithful change: none in play (no press gate / menu frame moved).

**Re-rank (t2k tools, OFF, base `98a4ca246`).** T2X OFF 326: class 03 hit SE 175 (Dig second-turn hit: s1328 d4 -7 / d16 -5, s4037 d20 / d30 +6 / +7), 01b (s520 d6 +11, s7778 d4 -10, s4037 d22 +3), 01a (s520 d6 +6, s4827 d23 +5), Surf (s5321 d28 -5, s3686 d3 -4). T2Y OFF (188) was re-ranked too; its |step| >= 3 windows are the same classes, none a new mechanism.

**What landed (one commit per mechanism).**
1. `8f2950f4a` the player's locked second turn (Dig / Fly / Bounce, no menu) when the FOE acts first (its failed Sandstorm / Fake Out / Follow Me ...): `lockedTurnPrintLead` gave no lead for a foe first print with u <= 3 (`TURN_START_PRINT_BASE_U`), so the print came 6 rows early. ROM: the script start is 26 rows after the turn-end marker when the foe acts first after a weather-damage end of turn, 19 when the locked Dig acts first (`hcr3mProbe.py` rows, dig5 598 -> 624 vs dig6 596 -> 615): lead = u + 3 - 3 = u in general (`LOCKED_TURN_FOE_FIRST_EXTRA_ROWS` 3) and u + 4 after a turn that ended in `BattleScript_DamagingWeatherLoop` / `...Continues` (`LOCKED_TURN_FOE_FIRST_AFTER_WEATHER_EXTRA_ROWS` 7). The weather condition is empirical (Sandstorm u 2 and Fake Out u 3 after a weather chain: 7; Follow Me u 2 and Flash miss u 6 without one: 3; T2 s3738 res35 / res47 rejected a flat 7).
2. `af89fc781` Speed Boost after a multi-hit loop's last `BattleScript_MultiHitPrintStrings` print: `insertSpeedBoostAfterPrintPause` + 4 rows (`SPEED_BOOST_AFTER_MULTIHIT_PRINT_EXTRA_ROWS`). Labs `mhc1-sc-{player-s1,player-s2,opponent-s1,opponent-s4}-off` (`--match-damage`): SE 239 and the Speed Boost print -4 -> 0, mass 4 -> 0 each.
Labs: `tools/integration/oxr2/makeLabs.py` writes `tools/battle-lab/oxr2-{dig-sand,dig-sandslow,fly-sand,bounce-sand}-{player,opponent}-{on,off}.json` (a Golem Dig / Pidgeot Fly / Bounce vs a Chansey Sandstorm; dig-sandslow has the Dig user acting first). OFF results (`--match-damage`): `oxr2-dig-sand-player-off` SE mass 12 -> 0 (print mass 30 -> 0), `oxr2-dig-sandslow-player-off` 0 -> 0, `oxr2-{fly,bounce}-sand-player-off` 0 (the Fly / Bounce second turn already matched), all four opponent-side OFF labs 0; chg1-* labs unchanged. Test: `tests/oxr1OffShellBellLoop.test.ts` gained the Speed Boost SE 239 at 898 (mhc1-sc-player-s1-off, seed 41).

**T2 / T2X / T2Y OFF (`rescoreAll.sh` + `soundScoreboard.py`, 0 missing / 0 extra).**
| | before (exact / offset, mass) | after |
|---|---|---|
| T2 OFF (24 seeds) | 951 / 182, 317 | 952 / 181, 314 (mechanism 1; mechanism 2 no window) |
| T2X OFF (12 seeds) | 381 / 125, 326 | 383 / 123, 312 |
| T2Y OFF (12 seeds) | 382 / 80, 188 | 382 / 80, 188 (unchanged) |
ON was not re-scored (OFF-only code path; the census proves it).

**Census 0..199** (`lsd194Census.sh`, `rst197CensusDelta.py --digest`): mechanism 1 vs `98a4ca246`: ON eventsDigest identical 200 / 200, byte-identical 2/2; OFF identical 200 / 200 with 13 battles whose commands changed (the inserted lead `move-animation`). Mechanism 2 vs `8f2950f4a`: ON and OFF identical 200 / 200, 0 command changes.

**Tests / checks.** `tests/randomRoundSoak*.test.ts` (9 files), `tests/lbrd.test.ts`, the 16 files that import the presentation file and mention locked turns / Dig / Fly / Bounce, and the 13 that mention Speed Boost / multi-hit pass; no pin moved; no residual pin of the touched constants in tests/ (grep `LOCKED_TURN|lockedTurnPrintLead|SPEED_BOOST`). `tests/helpers/iu120Rows.ts` holds none of these. `npm run typecheck`, `npm run test:gate`, `npm run build`: see the final report. No move animation script or `moveAnimSounds.ts` was touched.

**Left (T2X OFF 312).**
- s4037 d20 / d30 Dig second-turn hit +5 / +6 (stat SE before it is +1): the 263 vs 257 frames between the stat SE and the hit sit in the end-of-turn print + turn lead after a player stat row; an OFF lab with the same shape was not found (a Ninjask Speed Boost vs Chansey Splash showed no Speed Boost print in the ROM, so the s4037 stat row is another ability / item). Undiagnosed.
- 01b (s520 d6 switch-out +11, s7778 d4 party summary -10, s4037 d22 +3), 01a (faint cries s520 d6 +6, s4827 d23 +5), Surf (s5321 d28 -5, s3686 d3 -4), bgm s1328 d16 -11.
- the foe-first +7 vs +3 split rests on four ROM windows (two labs, T2 s3738, T2X s1328); a weather-free Sandstorm-first lab (e.g. Rain Dance first) would pin it.
1. **[LANDED by etk2]** **Tick after a faint message** (T2Y s2736 d16, ~7 .. 9): the previous event is a message, not an hp bar; not covered. s2736 d14 keeps -3 (21 mass), s4287 d10 keeps its -9 item-heal chain term (201).
2. **[LANDED by etk2: not a foe-only term, see the etk2 section]** **ON held-item second chain: the foe-side `HELD_ITEM_EFFECT` command is 229 rows against the player side's 224 and the ROM's 214 + start** (T2Y s3887 d85-d90: SE 152 trio +6 after the second heal; this is t2y1 Next item 2, unchanged).
3. **[LANDED by etk2]** **t2y1 Next item 3 (Wrap tick after a multi-hit end) not attempted.** New finding from etk1b-wraptox-on: the Wrap tick's `TURN_TRAP` SE is -10 in the turn the foe's Wrap was applied (ROM SE 155 at 719, engine 709, after the Wrap print and its sprite-visibility) and -13 in the turn of an already-wrapped Wrap hit (ROM 1499, engine 1486), the same shape as the s2411 -9 .. -13: the `general-animation TURN_TRAP` command (`heldItemEffects`, ~7495) has no lead, unlike a message. Expected: a lead on the TURN_TRAP command of 10 after a Wrap-apply print and 13 after a plain hit; check the trp1 labs (exact today, tick one turn after the application) stay exact.

## etk2 (integration lane, Scene ON first, OFF checked): etk1 "Left" items 1-3 LANDED: the Wrap / TURN_TRAP tick, the tick after a faint print, the second held-item heal

Recipe sections LANDED by etk2: etk1 "Left" (1) tick after a faint message, (2) the second held-item chain (foe-side 229 vs 224), (3) the Wrap tick after a multi-hit end (TURN_TRAP lead); t2y1 Next items 1 / 2 / 3. All three are presentation timing (`src/engine/battleResolutionPresentation.ts`, `battleResolutionPresentationRender.ts`, `moveAnimSounds.ts`); no rule, damage, RNG or event-order change.

**1. TURN_TRAP (Wrap / Bind / Fire Spin tick animation, Scene ON only; commit 69591b1a0).** ROM script flow: `MoveEnd+0` -> `WrapTurnDmg+0x7` `playanimation B_ANIM_TURN_TRAP` exec = MoveEnd + 10 rows, TURN_TRAP SE = exec + 3. Two shapes, both from etk1b-wraptox-on:
- After a hit (the turn of an already-wrapped Wrap hit, SE 13 / 14 / 12 played): the animation launch is the controller's `IsBattleSEPlaying` wait, the same rule as the other gated requests (`sgs134RequestSeGate`, new TURN_TRAP branch, fixed rows 54 + the hit bar's |from - to|; ROM SE 13 -> MoveEnd 1473, exec 1483, launch 1496 = SE row + 73). The command's `seGateFrames` carries it; the render age and the sound rows (`moveAnimSounds.ts`) subtract it.
- After a print (the Wrap-apply print, "X was squeezed", multi-hit end): exec = MoveEnd + 10 while the engine's command opens at the end of the MoveEnd receipts: a 10-row lead (`turnTrapAfterPrintLeadRows`, skips the MoveEnd sprite-visibility receipts and `status-icon-update`).
Labs (ON, `labCompare.sh --match-damage`, ROM captures reused): etk1b-wraptox-on mass 948 -> 811 (Wrap SEs and Wrap print exact in turns 1 and 2; the rest is the NVE / multi-hit print terms below); trp1-{bind,clamp,firespin,sandtomb,whirlpool}-{player,opp}-on, trp1-wrap-{player,opp}-on stay exact (mass 0), trp1 OFF labs mass 0, etp1-wrap-on 29 and etp1-wrap-off 1141 unchanged (NOSEED desync labs). hpf4m-{wrap,bind,clamp}-on are hand-written stages with different damage (mass 3274 .. 5331 before and after, not timing evidence).
T2Y 2,099 -> 1,988 (s2411 208 -> 100: 155 rows from -13 / -11 / -9 to -1 / -3 / +1; s2736 224 -> 221). **Residual:** s2736 d14 (T2Y res14, SE 13 then a 12-HP bar) went from -3 to +4 (7 rows, +7 mass): the ROM launches at SE + 78 there against the lab's SE + 73 for a 6-HP bar, the gate model (73 - 54 - bar) adds 7 on top of an engine chain that already runs 9 rows longer than the lab's; using `battleHealthBarAnimationFrames` for the bar length (instead of |from - to|) did not move it. Not split further.

**2. Tick after a faint print (commit 177a45968).** The next battler's PSN / burn tick right after the end-turn faint's `STRINGID_ATTACKERFAINTED` (`BattleScript_FaintAttacker`) print starts 9 rows after the engine's print end (`END_TURN_TICK_AFTER_FAINT_PRINT_ROWS`, `endTurnTickAfterHpLeadRows`, Scene ON only): T2Y s2736 d16 SE 148 x6 -9 -> 0. T2Y 1,988 -> 1,934. etk1b-faintpsn-on stays 0, lefttox 16, wraptox 811.

**3. Second held-item heal of an end turn (commit 098b11c42).** The foe-side 229 vs 224 is not a foe-only term: every +6 SE 152 trio in s3887 d84 .. d90 is the second heal of the same end turn (its `HELD_ITEM_EFFECT` follows the first heal's `ItemHealHP_Ret` hp bar directly), which launches 6 rows earlier than the generic restart lead 15 (`heldItemEffectAfterItemHealLead`, `HELD_ITEM_EFFECT_AFTER_ITEM_HEAL_LEAD_ROWS`). The tick after it then needs 9, the plain after-item-heal lead, so etk1's second-heal tick lead of 3 (fitted against the late heal) is dropped (3 + 6 = 9). s3887 d84-d90: SE 152 / 228 / 102 and the tick SE 148 all exact (inherited -1 on the 162 / 141 rows left). T2Y 1,934 -> 1,664 (s3887 599 -> 359, s9709 343 -> 313). No ROM lab has two heals in one end turn (etk1b-sitrustox-on is unusable: ROM / ENG diverge), so the evidence is the ROM-driven T2Y rows (7 windows); the 18 held-item / tick labs (etk1b lefttox / faintpsn / sitrustox, hie1, hie2, hie5, hih1, ON and OFF) are identical before and after.

**T2 / T2X / T2Y** (`rescoreAll.sh`, `soundScoreboard.py`; evidence `.integration/evidence/etk2/{t2,t2x,t2y}-{base,a,b,c,d}`; 0 missing / 0 extra everywhere): T2Y ON 2,099 -> 1,664 (exact 1,927 -> 1,973, offset 647 -> 601; s2411 208 -> 100, s2736 224 -> 167, s3887 599 -> 359, s9709 343 -> 313), T2X ON 1,863 -> 1,863, T2 ON 1,965 -> 1,965, T2 OFF 317 -> 317, T2X OFF 631 -> 631 (T2Y has no OFF seeds).

**Census** 0..199, both scenes, 8399b33af vs 098b11c42: eventsDigest + error identical 200 / 200 (ON and OFF); OFF commands identical (0 changed), ON 26 battles changed commands (the three leads). **Checks:** `npm run typecheck`, `npm run test:gate` (361 files / 2,851 tests) and `npm run build` green; `battleSoundTable.ts --check` current; vitest (2 workers) green: fam1*, lbrd, randomRoundSoak*, trp1 / order45 / etp1 / hie* / hih1 / hpd1 / hpf* / aud252EndTurnSounds / aud56 / shellBell / battleEndTurnOrchestration / factoryRoundBattleOrchestrator / liveSpriteOrderHost and the others importing the changed files; no pin was moved. `tests/aud252LossBallOpen.test.ts` seed 2230 (select row -4 against the pin -3) is red at 8399b33af already (checked with items 1-2 reverted): not from etk2, left as is. No `iu120Rows.ts` table or move animation script was touched.

**Left**
1. NVE / multi-hit-end / stat-down / paralysis print terms (-1 .. -3, +1) on the Wrap rows of etk1b-wraptox-on (mass 811, mostly the late turn-2 rows after an NVE print) and the s2736 d14 +4 above.
2. **[LANDED by ark1: s3887 d40-42 = the hit-all (Earthquake) loop's empty-box lead, `cac1d9cb9`; s5321 / s520 stay not re-measured; see "ark1"]** s3887 d40-42 and T2X s5321 d2 / s520 d3 (the older "second chain" rows of t2y1 item 2) were not re-measured after the second-heal lead; s4287 d10 keeps its item-heal chain term.
3. A ROM lab with two end-turn item heals (both sides holding Sitrus / Leftovers) would pin item 3 beyond the T2Y rows.

## mhe1 (ts lane, main tree, Scene ON first, OFF checked): lkc1 "Left" item 4 / etk1 / t2y1 item 3 "after a multi-hit move ENDS" term LANDED (T2Y ON mass 1,514 -> 1,391, T2X ON 1,863 -> 1,795, T2 and T2X OFF unchanged)

**The ~17-row "transition pause" does not exist.** Labs `mhe1-{dk,tw,bm}-{a,b,c,d}-{on,off}` (`tools/integration/mhe1/makeLabs.py`: Double Kick / Twineedle / Bonemerang, each side first, followed by the other side's Water Gun and an end-turn Leftovers tick; Rattata / Shuckle L100): the engine's `HITXTIMES` print -> next used print is the ROM's (95 / 95, as oxr1 / etk1 already said of `MultiHitEnd`). What the T2Y s2736 d1 WATER_GUN +18 (and the lab dk-a +19) carried was the closing box of a completed NON-shape-A loop: it kept the 24-row text minimum and put the `HITXTIMES` print 18 - 19 rows late; the move after it inherited that.

**What landed (`battleResolutionPresentation.ts`, `hitAllLoopEmptyBoxTiming` and the message-timing handoff; no rules / damage / RNG / event-order change):**
1. `onFinal`: the Scene ON closing box of a completed non-shape-A loop (Double Kick, Fury Swipes, Double Slap, Comet Punch, Fury Attack, Bone Rush, Arm Thrust, Barrage) lasts to the `PrintStrings` print like shape A / mho1's OFF (ROM box exec -> HITXTIMES exec 15 rows), plus `MULTI_HIT_FINAL_BOX_PLAIN_BODY_ROWS` = 5 (6 gave +1; the box's `hp` tail now uses the message rows instead of the 28-row floor, so 5 gives the 28 -> 13 back).
2. `MULTI_HIT_RESULT_TO_HITS_PRINT_ROWS` = 4: after `BattleScript_MultiHitPrintStrings`' `resultmessage; waitmessage` the `HITXTIMES` print starts 4 rows later (ROM print 638 -> 727 = 21 + 1 + 64 + 3 script rows; lab dk-c). Scene OFF's chain after that print was already exact (dk-c-off Leftovers heal +3 with the +4 alone), so the OFF `HITXTIMES` hold gives the 4 rows back: the print is exact and the rest is as before.
3. `MULTI_HIT_LATER_HIT_BOX_ROWS` = 7: ROM `DoMultiHit+0x1b` repeats every 107 rows for every hit (T2X s7778 d9 Comet Punch x5: 156 / 263 / 370 / 477); the engine's hits 3+ ran 100 (hit 1 -> 2: 109). The old over-long final box hid that shortfall (base s7778 d9 was +1 by cancellation); the first version of the final-box fix made s7778 d9 -22 and T2X ON worse by 46 until this landed.

**Named ROM-faithful play change:** Scene ON completed non-shape-A multi-hit moves present a shorter closing box (the following "Hit N time(s)!" print and everything after it earlier by 18 - 19 rows in the typical case); hits 3+ of a long loop are 7 rows longer; the `HITXTIMES` print after a result message is 4 rows later (both scenes). Shape-A moves (Bonemerang, Twineedle, Triple Kick, Spike Cannon, Pin Missile) are untouched in ON.

**Labs before -> after** (`labCompare.sh --match-damage --max-seed 200`, mass): ON dk-a 226 -> 38, dk-b 226 -> 38, dk-c 15 -> 10, dk-d 527 -> 527 (NOSEED: the hand-written lab ignores the seed, damage differs, so its mass is not timing evidence); tw-a / b / c / d 162 / 54 / 26 / 26 and bm-a / b / c / d 58 / 58 / 22 / 22 unchanged (shape A, already exact up to the constants below). OFF (all 12 labs): SE mass 0 everywhere except dk-d-off 2 (NOSEED) and tw-a-off 2; dk-c-off PRINTS mass 3 -> 1 (the `HITXTIMES` print -4 -> 0).

**T2 / T2X / T2Y** (`rescoreAll.sh`, `soundScoreboard.py`; evidence `.integration/evidence/mhe1/{t2,t2x,t2y}-{on-,off-,}{base,after}`; 0 missing / 0 extra everywhere; exact / offset / mass): T2Y ON 1,988 / 586 / 1,514 -> 1,992 / 582 / 1,391; T2X ON 1,937 / 754 / 1,863 -> 1,942 / 749 / 1,795; T2X OFF 383 / 123 / 312 unchanged; T2 ON 4,589 / 1,288 / 1,965 and OFF 952 / 181 / 314 unchanged (no completed non-shape-A loop in those windows moves).

**Census** 0..199, both scenes, 022002354 vs 0e24faa12: eventsDigest + error identical 200 / 200 (ON and OFF); type sequences unchanged; ON 28 battles changed commands, OFF 22 (the later-hit +7 and the OFF `HITXTIMES` hold). Tests: every file importing the changed file that names multi-hit scripts, `tests/randomRoundSoak*`, `tests/lbrd.test.ts`, `tests/iu120*`, `tests/animation/live*` pass without a re-pin.

**Recipe sections LANDED by mhe1:** lkc1 "Left" item 4 (the transition pause after a multi-hit end: the term was the closing box, not a pause) and the "WATER_GUN +18 (T2Y s2736 d1)" bullet; etk1 / t2y1 item 3 (the Wrap tick) was already LANDED by etk2.

**Left**
1. After the foe's single hit the Leftovers item-heal chain is +8 / +9 in the ON labs (dk-a / b 38, tw-a 162; a separate known term, not touched).
2. Bonemerang / Twineedle keep a +2 constant per hit in ON (shape A, exact elsewhere); the first loop interval is +2 in every multi-hit lab (the 107-row period starts from hit 2).
3. T2X s7778 OFF d4: the SE after a multi-hit end stays +5 (an OFF chain after a faint, not in the labs).
4. `mhe1-dk-d-{on,off}` are NOSEED labs (hand-written APP_STAGES): damage-dependent rows are not evidence; rebuild them from a seed-matched lab if the Double Kick KO path needs a pin.
5. The player's own locked continuation turn (no press), +3 per turn in `lkc1-*-a` / `-c`: not attempted.
## frc1 (side lane: 01a / 01b re-rank, Scene ON Shell Bell KO -> send-in)

**Re-rank** (t2k10 `classes.py` windows over T2 + T2X + T2Y, both scenes; fbp1 one-row dismissPress gap windows excluded). Almost all 01a / 01b mass is D4-sized (party summary -1 / -2): left alone. The |step| >= 3 windows are small and mixed-sign: faint cry +-4 / 5 with no side or move correlation (the hit-to-cry gap is exact in ~95% of KOs), plus single windows. The one shared shape with a mechanism: Scene ON-only party summary (SE 114) 3-5 rows early after a KO followed by a Shell Bell heal chain (OFF exact in all six windows): T2 s2 d6 / d12, T2X s4774 d5 / d13, s4827 d1, T2Y s4287 d13.

**Landed (LANDED by frc1): ON Shell Bell heal after a KO that falls into GiveExp / send-in, hp tail +4 rows.** ROM chain: `FaintTarget` -> `MoveEnd` -> `BattleScript_ItemHealHP_Ret` (item SE 152 / 152 / 152 / 228 / 102, print, hp heal) -> `MoveEnd+0x6` -> `GiveExp` -> `HandleFaintedMon` -> `FaintedMonSendOutNew` (SE 114 = GiveExp + 19). The engine's hp command starts at ROM `+0x18` ex1 - 2 in ON (same as the non-KO hie1-shellbell labs); OFF's KO chain already starts ~4 rows later (calibrated), so only ON's summary came 4 rows before GiveExp. `SHELL_BELL_KO_SEND_IN_ON_HP_TIMING` (`src/engine/battleResolutionPresentation.ts`, `shellBellKoSendInHpTiming`) gives the heal's hp command `tailFrames` 3 + 4 when the next event is `draw-party-status-summary`; the summary lead keeps its `afterShellBellHeal` -6 for both timings.

Labs (`tools/battle-lab/frc1-shellbell-ko-sendin-{on,off}.json`, player Shell Bell holder, Rattata L5 first foe; `labCompare.sh`): ON mass 12 -> 0 (exact 12 -> 15 of 15), OFF 0 -> 0. The other 20 related labs (fnt2-shellbell-ko, hie1-shellbell / leftovers, etp1-shellbell, ihm1-sbell, issue129-shellbell, mechanic-shell-bell, shb1-holder-first, t13a-sbell, sbr1-loss-shellbell-ko) have identical SUMMARY lines before / after.

**T2 / T2X / T2Y** (`rescoreAll.sh`, `soundScoreboard.py`; `.integration/evidence/frc1/{t2,t2x,t2y}-{base,after}`; 0 missing / 0 extra), mass / exact: ON T2 1,965 -> 1,937 (4,589 -> 4,595 exact); T2X 1,863 -> 1,833 (1,937 -> 1,940); T2Y 1,514 -> 1,508 (1,988 unchanged). OFF unchanged in all three (T2 952 / 181 / 314; T2X 383 / 123 / 312; T2Y 382 / 80 / 188).

**Census** 0..199, both scenes: eventsDigest + error identical 200 / 200; OFF 0 changed battles, ON 16 battles with changed commands (timing only, no type-sequence change). Tests: importer files, `randomRoundSoak*`, `lbrd`, `test:gate` green; no pins moved.

**Left**
1. T2Y s3887 d96 ON -17 (party summary after an end-turn poison faint, OFF exact); s4392 d8 / d9 (cry -11, summary -6, both scenes); s2411 d18 Grudge -4 (both scenes).
2. Faint cry +-4 / 5 jitter (mixed sign, no rule found).
3. The foe-holder shape (opponent Shell Bell KOs the player) has no lab and no corpus window.
## ark1 (integration lane, Scene ON only): re-rank of the T2X / T2Y ON remainder; five shared presentation causes LANDED, each with a ROM lab

Presentation timing only (`src/engine/battleResolutionPresentation.ts`); no rule, damage, RNG or event-order change. Recipe items tagged LANDED by ark1: etk2 "Left" 2 (s3887 d40-42 only) and sse1 Next 4 (partly); the ON Overheat self drop that oxr1 left is the `a4d383ff6` row below. Labs `tools/battle-lab/ark1-*-{on,off}.json` (built by `tools/integration/ark1MakeLabs.py`); `labCompare.sh --match-damage` for the damage-dependent ones; `ark1-ohdrop2` needs its ROM seed 2 (its first SE / print rows are the evidence, the later turns miss differently).

| commit | mechanism (shared, not a per-move constant) | ROM lab, before -> after | T2X | T2Y | T2 |
|---|---|---|---|---|---|
| `7c1cdca51` | end-turn held-item animation after the FOE's faint-replacement send-in: lead 15 -> 1 (`HELD_ITEM_EFFECT_AFTER_FOE_SEND_IN_LEAD_FRAMES`) | `ark1-foesendleft{,2}-on` mass 70 -> 0 | 1,863 -> 1,803 | 1,664 -> 1,604 | 1,965 |
| `cac1d9cb9` | item heal after a hit-all loop's `printstring EMPTYSTRING3; waitmessage 1` box: starts 8 rows earlier (lead 15 -> 7; numeric `waitmessage N` + 3 rows, own-MoveEnd skip only) | `ark1-eqleft-on` 15 -> 0, `ark1-eqleftp-on` -> 5 (residual +/-1 prints) | 1,803 | 1,604 -> 1,524 | 1,965 |
| `a4d383ff6` | ON hit falling into its own `SAtkDown2` self drop (Overheat) starts 8 rows later, as Scene OFF already did (`hitSelfStatChangeHpTiming` in both scenes) | `ark1-ohdrop2-on` SE 245 -7 -> +1, print -9 -> -1 | 1,803 -> 1,663 | 1,524 | 1,965 |
| `9c5203572` | ON Speed Boost after a hit: chain 13 rows after the hp row, print hold +3, and the stat berry after Speed Boost's print 12 rows earlier (`HP_MOVEEND_SPEED_BOOST_TAIL_FRAMES_ON`, `HELD_ITEM_EFFECT_AFTER_SPEED_BOOST_PRINT_EARLY_ROWS`) | `ark1-sbhit2-on` mass 26 -> 0 (SE 18 / prints 6 exact) | 1,663 -> 1,591 | 1,524 | 1,965 |
| `77b7d08a2` | ON hit -> two MoveEnd rows -> end-turn item heal (`BattleScript_ItemHealHP_Ret` restarted): the hit's bar is floor-free (no 28-row `HP_TIMING` floor) and waits only the hit SE (`HP_ITEM_RESTART_SE_FIXED_ROWS` 54, the other item shape's `HP_ITEM_ANIMATION_SE_FIXED_ROWS` is 49) | `ark1-hitleft-on` mass 80 -> 0 (slower L8 foe's Seismic Toss, then the player's Leftovers; ROM seed matched) | 1,591 | 1,524 -> 1,447 | 1,965 |

Totals (`tools/audio/rescoreAll.sh`, `RESCORE_SCENES=on`, 0 missing / 0 extra): T2X ON 1,863 -> 1,591, T2Y ON 1,664 -> 1,447, T2 ON 1,965 -> 1,965. Census 0..199, both scenes, `9cb3aaac5` vs `77b7d08a2`: eventsDigest + error identical 200 / 200 (ON 45 battles change command timing, OFF 0). Checks: `npm run typecheck`, `npm run test:gate` (361 files / 2,851 tests), `npm run build` green; vitest (2 workers) hie1-3 / hie7 / hih1 / hic1 / opr1 / hpb3 / sa125 / fpr1 / tnl1 / randomRoundSoak* / lbrd / iu120RowsMirror / iu120UniversalRows green. Pins moved: `tests/hie7SendInResume.test.ts` (foe send-in lead 15 -> 1; ROM `ark1-foesendleft-on`, restart lead 1 matches the heal SE rows).

Tried and dropped: a lead-only helper for the hit -> MoveEnd -> item shape (T2 regressed to 2,115 / 2,215), the hp floor removal without the SE gate (lab mass 80 -> 110), the SE gate with fixed rows 44 (wrong direction, lab mass 100; 54 gives 0).

**Left (T2X / T2Y ON, `big3.py` |step| >= 3, lkc1-owned windows excluded).** (1) T2Y party-summary `ctl-chain:114`: -16 (s3887 d96), -6 (s6449 d1, s4392 d9, s9709 d4), -3 (s4287 d13). (2) T2Y `gen:165` s2736 and `stat:239` +3 after Dragon Dance. (3) T2X Comet Punch s7778 d9 -5, `gen:180` +5 (s4827), Mirror Coat -7 (s4774), `gen:219` -19 (s6687 d7), `gen:152` s5654 d24 -8, Poison Fang +7, d20 / d30 -6 after Dig. (4) `ark1-ohdrop2`'s later turns diverge from the ROM (only its first SE / print rows are meaningful). (5) The `ark1-hitleft` lab covers Scene ON only; the ON Tackle body adapter is still missing (the first Speed Boost lab with Tackle was unusable). s9709 d12 `ctl-chain:90` is fixed by `77b7d08a2`.

## t2z1 (integration lane, measurement only): third held-out corpus T2Z, 12 fresh seeds per scene, current engine scored; nothing landed

Base `31798491a` (master tip after etk1 / etk2 / mhe1 / frc1). **No `src/` or `tests/` change** (`git diff -- src tests` empty; no test:gate / build / census / labs were run because nothing in the engine moved). The brief's "T2X" corpus name means T2Z here (T2X already exists; T2Z is the new one). Evidence (git-ignored): `.integration/evidence/t2z1/` (`corpus/` the ROM captures with `on.seeds` / `off.seeds`, `t2z/` `t2y/` `t2x/` `t2/` the four rescores, `<d>-{on,off}-scoreboard.{txt,json}`, `an*/` the t2k4 chains, `classes*.txt`, `detail-*`, `permove-*`, `repeats-*`, `bigwin*.txt`, `big3*.txt` (unsuffixed = T2Z, `-t2y` `-t2x` `-t2` = the others), `an/p/on/SEED-dN.cmp.txt` the probes). Tools: `tools/integration/t2z1/` (`drawSeeds.py`, `candidates.txt`, `runq.sh`, `on.seeds`, `off.seeds`, `d4share.py`). The supervisor can re-score any later engine with `tools/audio/rescoreAll.sh OUT .integration/evidence/t2z1/corpus` unchanged.

**Method.** Draw: `random.Random(20261128)` over 1..9999, skipping Brain seeds (`seed % 49` in {26, 33}), the T2, T2X and T2Y seeds and duplicates (`drawSeeds.py 60` -> `candidates.txt`, draw order). Capture exactly as T2 / T2X / T2Y: `runq.sh` runs the `romDriveSeed.sh` chain per seed (kept only if stop = outcome, all states matched, no divergence, frozen timeline = drive) and then the `aud248RunSeed.sh` sound pass (500-frame tail). All 12 first candidates aligned in both scenes (no stall, no reject): `235 932 1564 1571 1877 3815 5877 5897 6395 6454 7552 8986`. Score: `rescoreAll.sh` on T2Z, T2Y, T2X and T2 with the same engine (per-scene symlink dirs for `soundScoreboard.py`), then the t2k4 chain (`cmd.sh`, `attr.py`) and the t2k10 / t2k11 / t2k12 / t2k14 tools, `d4share.py`, and `t2k4/probe.sh` for the ROM rows below.

**(1) Totals, four corpora, same engine (exact / offset / missing / extra / mass).**

| corpus | scene | exact | offset | missing | extra | mass | matched rows | mass / matched |
|---|---|---|---|---|---|---|---|---|
| T2 (25 / 24 seeds) | ON | 4,595 | 1,282 | 0 | 0 | 1,937 | 5,877 | 0.33 |
| T2 | OFF | 952 | 181 | 0 | 0 | 314 | 1,133 | 0.28 |
| T2X (12) | ON | 1,945 | 746 | 0 | 0 | 1,765 | 2,691 | 0.66 |
| T2X | OFF | 383 | 123 | 0 | 0 | 312 | 506 | 0.62 |
| T2Y (12) | ON | 1,992 | 582 | 0 | 0 | 1,385 | 2,574 | 0.54 |
| T2Y | OFF | 382 | 80 | 0 | 0 | 188 | 462 | 0.41 |
| **T2Z (12)** | **ON** | **2,036** | **982** | **0** | **0** | **3,541** | **3,018** | **1.17** |
| **T2Z** | **OFF** | **454** | **98** | **0** | **0** | **257** | **552** | **0.47** |

Does T2Z look like T2? On event parity yes (no missing / extra in any corpus, ON or OFF). On timing it is worse than every earlier corpus in ON: 3.5x T2's mass per matched row (1.17 vs 0.33), 1.8x T2X and 2.2x T2Y, which the fix lanes had pulled to 0.66 / 0.54. OFF is 1.7x T2 (0.47 vs 0.28) and in T2X / T2Y's band. T2Z ON is concentrated: three seeds carry about 56% of the mass (s6395 about 890, s1564 about 560, s1571 about 530; `bigwin.txt`), and the mass in them is mostly offsets carried through an end-of-turn Leech Seed drain, so each upstream cause below is multiplied.

**D4 share (|step| <= 2, the VBlank-phase size; `d4share.py`).**

| corpus | scene | D4 share | D4 mass |
|---|---|---|---|
| T2 | ON | 79% | 1,539 |
| T2 | OFF | 61% | 193 |
| T2X | ON | 48% | 839 |
| T2X | OFF | 37% | 115 |
| T2Y | ON | 44% | 607 |
| T2Y | OFF | 46% | 87 |
| T2Z | ON | 56% | 1,969 |
| T2Z | OFF | 48% | 123 |

T2Z's D4 mass is the biggest of any held-out corpus (1,969 ON), but only because it has the most windows (232 windows of |step| <= 2); its non-D4 mass (1,572 ON: 580 at |step| 3-5, 992 above 5) is also the biggest. D4 is not the next lever on T2Z either.

**(2) Class table (t2k10 classes; mass / windows; "clean" = windows that start with no carried offset).**

| class | T2Z ON | win | clean | T2Z OFF | win | T2Y ON | T2X ON | T2 ON |
|---|---|---|---|---|---|---|---|---|
| 05 end-of-turn tick / status animation | 1,264 | 36 | 216 | 0 | 0 | 93 | 274 | 148 |
| 07a move body first row (per-move constant) | 1,136 | 111 | 877 | 0 | 0 | 654 | 736 | 844 |
| 02 held-item / berry chain | 530 | 21 | 310 | 0 | 0 | 265 | 235 | 275 |
| 01b send-in / recall / party summary | 183 | 25 | 60 | 51 | 15 | 131 | 78 | 75 |
| 03 hit SE 12 / 13 / 14 | 163 | 64 | 50 | 79 | 27 | 100 | 127 | 259 |
| 01a faint chain | 124 | 7 | 22 | 69 | 7 | 60 | 20 | 46 |
| 08 stat SE 239 / 245 | 48 | 12 | 42 | 42 | 11 | 42 | 135 | 42 |
| 06 two-turn charge | 34 | 11 | 22 | 0 | 0 | 16 | 42 | 81 |
| 07b status-application body | 28 | 3 | 13 | 0 | 0 | 3 | 90 | 77 |
| 09 SE 90 / hp command | 28 | 13 | 14 | 16 | 3 | 15 | 28 | 15 |
| 04 Focus Punch | 3 | 1 | 3 | 0 | 0 | 4 | 0 | 73 |
| TOTAL | 3,541 | | | 257 | | 1,385 | 1,765 | 1,937 |

What is new relative to T2: class 05 is 36% of T2Z ON (T2 8%). Only 216 of its 1,264 is clean-start: the rest is the Leech Seed drain (`gen:180`, 10 rows per tick) carrying an offset from a hit / heal / miss before it (s6395 d13 / d17 / d20 -18 x 170 each, s1571 d10 / d22 +8 and d14 / d18 +5, s1564 d17 -22 at the Thrash confusion, `gen:176`). Class 07a is 1,136 against T2's 844 over about half the matched rows, 77% of it clean-start (per-move constants), but with new moves (below). Class 01a is 124 ON / 69 OFF (T2 46 / 38): faint cries and the party summary after a Leech Seed / Fly faint. OFF is dominated by 03 (79), 01a (69), 01b (51) and 08 (42).

**|step| >= 3 windows by cause (T2Z, `bigwin.txt` / `big3.txt`; engine - ROM, negative = engine early; mass in rows).**

ON:
- **Second-turn Fly miss, then carried (s6395 d13 / d17 / d20 / d21): about 890 mass.** The turn's Fly second turn is a miss (`SemiInvulnerableMiss`); every following row is -17 / -18: item heal SE 152 -18 (d13, d17: 90 own + 170 drain tail each), Light Screen first row -18 (d20: 108 own + 170 tail), faint cry -10 and party summary -8 (d21).
- **Rampage-end confusion (s1564 d17): 268.** Petal Dance's hit row -3, then `gen:176` (SE 176 x 6) -22 with a 115 tail; the following berry-cure confusion item chain rides on it.
- **Held-item heal after a damaging hit (s1571 d10 +8, d14 +5, d18 +5, d22 +7; about 400 own, plus the drain tail).** The ROM item chain is later than the engine's by 5-8 rows; the carried drain (`gen:180` 90 / 60 / 60 / 90 tails) is on top.
- **Per-move body constants:** TRI_ATTACK -5 over 22 rows (s3815 d14, 110), SCARY_FACE -4 over 30 rows (s1564 d2, 120), SLUDGE_BOMB -3 over 19 rows (s5877 d1, 57), CROSS_CHOP -7 over 10 rows (s5897 d2, 50), OVERHEAT SE 147 -3 over 4 rows at 7 windows (s235 d2 / d4 / d10, s7552 d8 / d28 / d36; about 93 plus the following hit +3 and stat 245 -4 .. -7: s235 d4 110, d10 86, d2 55), SHADOW_BALL -3 (s3815 d1 53, d6 45), SCREECH -7 (s1564 d1, 33), ENDEAVOR -3, CRUNCH -10 (s6454 d16, 27), DOUBLE_EDGE -6, EARTHQUAKE -5 right after DIG and its hit +6 (s1571 d22; foe-side -4 s3815 d17), Dig +15 (s1571 d26).
- **Faint / party summary:** `ctl-chain:114@party-summary` -14 (s1877 d1, 72), -8 (s6395 d21), -6 (s235 d5), `cry@faint` -18 (s235 d4), -10 (s6395 d21), switch-out -17 (s1571 d28), `ctl-chain:90@hp` +7 (s1571 d19), `ctl-chain:114` +4 (s1564 d2).
- **Poison / burn tick:** `gen:148` -9 (s1564 d11, after an item heal hp: etk1 / etk2 land that, this one is still -9, 48) and -7 (s1564 d9, after a Sludge hit, 36); Leech Seed drain `gen:180` -4 (s5877 d4, 40).

OFF (all small, 257 total): `cry@faint` +10 / +7 (s1571 d22, s6395 d21), party summary -8 / -6 (s6395 d21, s235 d5), `ctl-chain:15@switch-out` +8 (s235 d10), stat 245 after a hit -3 .. -5 (s235 d2 / d4: Overheat's self drop), hit SE 14 -7 (s5897 d2, Cross Chop), `ctl-chain:90@hp` +7 (s1571 d19).

**(3) Missing / extra.** None in T2Z, T2Y, T2X or T2 (ON and OFF): every ROM sound row has an engine row and vice versa. There is no event-parity gap to report.

**Probes (ROM `script` rows vs engine cmdtrace, `tools/integration/t2k4/probe.sh`; frames from the segment's commit; `an/p/on/`).**
- **s6395 d13 / d20 (Fly second-turn miss, ON).** ROM: `EffectSemiInvulnerable+0x0` 6, `SecondTurnSemiInvulnerable` 7, `SemiInvulnerableTryHit` 13, `SemiInvulnerableMiss` 14, `PrintMoveMissed+0x0` 16 / `+0x1 ex2` 17 .. 35, `MoveMissedPause+0x0` 36, `MoveMissed+0x0` 68, `+0x2 ex2` 70 .. 95, `MoveEnd+0x0` 160. Engine: the message command 1.1 at 53, the miss animation at 141, its last message at 153. The next move's rows are 18 early: d20 Light Screen `EffectLightScreen+0x2 ex1` 170 ROM, engine move-animation 179 against ROM 197 (-18), SE 207 vs 225; d13 `ItemHealHP_End2+0x0` 368 ROM, engine SE 152 360 vs ROM 378 (-18), SE 228 456 vs 474, SE 102 528 vs 546. The Fly charge turn itself is exact (s6395 d21: `FirstTurnFly` 9, SE 158 at 25 both sides), so the lead is in the miss chain's tail. Leech Seed's turn-end `PrintAndUpdateHp+0x23` rows before it are 26-29 before commit in both.
- **s1564 d17 (Petal Dance end, `BattleScript_ThrashConfuses`, ON).** ROM `ThrashConfuses+0x0` 729, `+0x7 ex2` 730, SE 176 at 733, 747, 761, 775, 789, 803 (SE_M_DIZZY_PUNCH), `+0x7 ex0` 830, `+0xa` 831 .. 872, then the berry cure `BerryCureConfusionEnd2+0x0` 939, `Ret+0x7 ex2` 941, SE 152 at 949. Engine: status-animation CONFUSION command at 705, SE 176 at 708 .. 778 (-25 on the first), message at 805, held-item command at 909.
- **s1571 d10 (Earthquake, then Shell-Bell-type item heal, ON).** ROM `MoveEnd+0x0` 379, `EffectEarthquake+0x0` 386, `+0x2 ex1` 388 .. 412; `ItemHealHP_End2+0x0` 799, `Ret+0x0` 800, `Ret+0x7 ex1` 801, SE 152 at 809 / 841 / 873. Engine: HELD_ITEM_EFFECT general-animation command at 794 (min 229), SE 152 at 817 / 849 / 881 (+8). The command starts 5 rows before `End2` and the SE age after it is 8 rows too long; d14 / d18 (+5) are the same chain after a different hit.
- **s5897 d2 (Cross Chop, ON).** ROM `HitFromAtkAnimation+0x1 ex2` 553, SE 140 (MEGA_KICK) at 565, SE 136 (RAZOR_WIND) at 607; engine SE 140 at 560, SE 136 at 602 (-5 each; the `bigwin` step on the first row is -7).
- **s6395 d21 (Leech Seed faint, ON).** ROM `FaintAttacker+0x0` 644, SE 16 at 711, `LeechSeedTurnPrintAndUpdateHp+0x1c` 764, `GiveExp` 768, SE 114 (party summary) at 785, `FaintedMonSendOutNew+0x0` 784, ball open SE 15 at 940. Engine: faint command 632, SE 16 at 701 (-10), party-summary command 744 with SE 114 at 767 (-18), SE 15 at 922 (-18).

**(4) Next (ranked; classes T2 does not contain, except where noted).**

1. **ON Fly second-turn miss chain ends 17-18 rows early** (s6395 d13 / d17 / d20 / d21; about 890 mass including drain tails; T2 / T2X / T2Y have no Fly miss on the locked second turn). ROM rows above: `SemiInvulnerableMiss` 14 -> `PrintMoveMissed` 16 -> `MoveMissedPause` 36 -> `MoveMissed` 68 -> `MoveEnd` 160; engine's chain ends at 153 and the next print / animation is -18. Suspected site: the Scene ON missed-move chain in `src/engine/battleResolutionPresentation.ts` (the off108 `sourcePauseUsedMoveHoldFrames` pause and the MoveMissed message row counts, near `NO_EFFECT_ATTACKANIMATION_HOLD_LABELS`) for the `SemiInvulnerableMiss` path; which row count is short (the pause at 36 -> 68 or the MoveMissed message at 70 -> 95) is not isolated, only the 18-row total (suspicion, not measured). Expected delta: ON about -700 .. -850 (one seed, four windows; the Light Screen first row and the item SEs both follow).
2. **ON held-item heal after a damaging hit: +5 .. +8 per chain** (s1571 d10 +8, d22 +7, d14 / d18 +5; about 400 own + the carried drain tails, about 600 in total). ROM: `ItemHealHP_End2+0x0` 799 -> `Ret+0x0` 800 -> SE 152 at 809, engine command 794 and SE 152 at 817. Site: HELD_ITEM_EFFECT SE age (`moveAnimSounds.ts` ~411) and the lead for a heal that follows a hit move (etk2 landed the second heal of an end turn; this is the first heal after a hit, so a different lead). Expected delta: ON -350 .. -550.
3. **ON rampage-end confusion `BattleScript_ThrashConfuses`: -22 .. -25** (s1564 d17: Petal Dance / Thrash; 268 mass + the berry-cure confusion item chain). ROM `ThrashConfuses+0x0` 729 -> SE 176 at 733; engine command 705 and SE 176 at 708. Site: the CONFUSION status-animation command lead after a rampage's last hit in `battleResolutionPresentation.ts` (no ROM-row lead for `BattleScript_ThrashConfuses` today; lkc1 only did the used-print lead for locked continuations). Expected delta: ON -250 .. -300. One window, so confirm with a Thrash lab first.
4. **[LANDED by trb1, see "trb1"]** **ON secondary-effect status animation after a hit (Tri Attack burn / paralysis / freeze, `BattleScript_MoveEffectBurn`): -5 over 22 rows** (s3815 d14, 110 mass; the ROM `MoveEffectBurn` rows were not probed, the engine rows are only from the class table; s5897 d2's Poison Hit tail SEs, by contrast, are exact). Site: per-move lead for TRI_ATTACK in `moveAnimSounds.ts`. Expected delta: ON -110.
5. **ON per-move body constants** (class 07a, mostly new moves): OVERHEAT SE 147 -3 (LANDED by ohs1; 7 windows, 93, plus the hit +3 and OFF / ON stat 245 -3 .. -7: s235 d2 / d4 / d10, about 230 across), SCARY_FACE -4 (120), CROSS_CHOP -5 / -7 (62 ON + 21 OFF), SLUDGE_BOMB -3 (57), SHADOW_BALL -3 (98, also T2X s520 d4), SCREECH -7 (33), CRUNCH -10 (27), DOUBLE_EDGE -6 (18), EARTHQUAKE -5 / +6 after DIG (about 15), Dig +15 (12). Site: `moveAnimSounds.ts` per-move body lead tables (T2's 07a family: new moves, not a new kind). Expected delta: ON -500 .. -700 if the table rows are fitted from the ROM; OFF about -40 (Overheat stat 245, Cross Chop hit SE 14).
6. **Faint -> party summary / switch-out ON -8 .. -18, `cry@faint` ON -10 / -18 and OFF +7 / +10** (s1877 d1 -14, s6395 d21 -8 / -18, s1571 d28 -17, s235 d4 -18 / d5 -6; about 250 ON, about 60 OFF). ROM: `FaintAttacker+0x0` 644 -> SE 16 at 711 -> `GiveExp` 768 -> SE 114 at 785, engine SE 16 at 701 and SE 114 at 767. This is the t2y1 "small" party summary lead (s3887 d96 -16) on a larger sample: the summary after a faint through Leech Seed / end-of-turn faint is 16-18 early, the cry is mixed-sign. Site: the party-summary lead after a faint in `battleResolutionPresentation.ts`. Expected delta: ON -150 .. -250.

Small, unranked: `gen:148` -9 after an item heal (s1564 d11, 48) and -7 after a Sludge hit (s1564 d9, 36), `gen:180` -4 (s5877 d4, 40), `ctl-chain:90@hp` +7 (s1571 d19, both scenes), OFF switch-out +8 (s235 d10), s235 d0 THUNDER_WAVE -8 / +11, MOONLIGHT +4 (s1564 d21 / d29).

**Scratch measurement.** None: items 1 and 2 share a lead site in the Scene ON item / missed-move chain and the probes above are the evidence; no `recipe.patch` was left. The worker had 150 minutes, measurement only, and chose the corpus + ranked ROM rows over a speculative edit.
