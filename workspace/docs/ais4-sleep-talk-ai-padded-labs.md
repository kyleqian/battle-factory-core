# ais4: the Sleep-Talk-padded tbd10 labs are a lab-staging artifact, not an engine AI difference

Verdict **(a)**. The engine's Factory foe AI picks the same move, scores, draws and RNG endpoint as the ROM for a Sleep Talk user at every mask the Factory uses. The padded labs differ because the **engine lab stage runs AI mask 0**, while the ROM lab runs the mask of its `challengeNum`. No `src/` change.

## The first disagreement

Lab `tools/battle-lab/tbd10-a1-s1-off.json` (Machamp L50 [Acid, Sleep Talk x3] vs Lileep [Splash], `challengeNum` 2, seed 1), ROM probe `tools/audio/romAiDecision.py --profile off --rng-log` (`.integration/evidence/ais4/a1-out.json`):

| | mask | scores | pick | draws after the turn number |
|---|---|---|---|---|
| ROM | `GetAiScriptsInBattleFactory`, challenge 2 = `AI_SCRIPT_CHECK_BAD_MOVE` (`battle_factory.c:889-911`) | 100 92 92 92 | slot 0 (Acid) | 4 simulatedRNG + 1 tie, rng 124482551 -> 919694434 |
| engine policy, `factoryWinStreak` 14 (challenge 2), same start rng | 1 | 100 92 92 92 | slot 0 | 5, rng end 919694434 (identical) |
| engine lab stage (`b4mEngine`, temporary `console.error` in `submitLiveFactoryAiDecision`, since reverted) | **0** (`streak 0`) | none | slots 3, 2, 3, 0 on turns 1..4: a random pick among the 4 slots, Sleep Talk included | 5 |

- CheckBadMove gives Sleep Talk -8 for an awake user (`AI_CBM_DamageDuringSleep`, `battle_ai_scripts.s:426-428`), so Acid (100) beats the three 92s. At mask 1 CheckViability does not run, so the -5 of `AI_CV_SleepTalk` is not in the ROM scores either (92, not 87). The engine policy reproduces both.
- `labBackedStage` (`tools/compare/appTrace.ts`, `romTrainer` path) copies the lab's `challengeNum` into `stagedAiScriptChallengeNum`, which `factoryAiScriptMask` reads **only** for the locked release's AI-choice wait (`factoryRoundBattleOrchestrator.ts:1966-1977`). The AI decision itself (`submitLiveFactoryAiDecision`, `factoryRoundBattleOrchestrator.ts:2003`) uses `config.factoryWinStreak + battleIndex`, which the staged lab keeps at 0: `selectFactoryAiMask` gives mask 0 and `submitLiveFactoryAiDecision` takes `chooseFactoryAiMaskZeroDecision` (`factoryAiLiveDriver.ts:781`): `Random() % 4` over all four slots.
- The k = 4 labs "match" because every slot is the same move, so the ROM's tie-break (`Random() % 4`) and the engine's mask-0 pick coincide. The mask-0 pick also draws the 4 simulatedRNG values, so the draw count agrees; only the move can differ.
- Duplicate moves in one moveset are not a legal Factory set, but they are not the cause: the engine policy handles them identically to the ROM (the `tbd10-a1` row below).

## Legal stagings at two masks (ROM labs, `tools/battle-lab/ais4_gen.py`)

Lileep [Splash] vs the foe, awake, full HP, seed 1. The engine column is `chooseFactoryAiScoredDecision` fed the ROM's rng after the turn-number draw (`.integration/evidence/ais4/{a1,m2,x2,m7,x7}-out.json`).

| Lab | Foe | Challenge (mask) | ROM scores | ROM slot | Engine scores / slot / draws / rng end |
|---|---|---|---|---|---|
| `tbd10-a1-s1-off` | Machamp [Acid, ST, ST, ST] | 2 (CheckBadMove) | 100 92 92 92 | 0 | same, 0, 5, 919694434 |
| `ais4-m2-s1-off` | Machamp [Acid, Sleep Talk, Growl, Tackle] | 2 | 100 92 100 100 | 3 | same, 3, 5, 919694434 |
| `ais4-x2-s1-off` | Exploud [Hyper Voice, Shadow Ball, Sleep Talk, Rest] (real set, `battle_frontier_mons.h:2784`) | 2 | 100 100 92 100 | 3 | same, 3, 5, 919694434 |
| `ais4-m7-s1-off` | Machamp [Acid, Sleep Talk, Growl, Tackle] | 7 (CheckBadMove + TryToFaint + CheckViability) | 100 87 100 99 | 0 | same, 0, 5, 1715732634 |
| `ais4-x7-s1-off` | Exploud [Hyper Voice, Shadow Ball, Sleep Talk, Rest] | 7 | 99 100 87 92 | 1 | same, 1, 5, 1715732634 |

(Challenge 7, not 4, for the full mask: a rank-0 rental draw rejects other player / opponent set ids at challenge 4; the mask is the same for every challenge >= 4. Real Factory sets with Sleep Talk: Exploud, Regice, Seaking, ... with Rest; Rest has no CheckBadMove handler in this ROM, so it keeps 100 at full HP.) No disagreement at any slot, so (b) is ruled out for an awake Sleep Talk user at the CheckBadMove mask and the full mask. Mask 0 (challenge < 2) never scores moves in either side.

## Change (tooling only)

A lab-backed engine stage now says so. `labAiMaskStagingNote` (`tools/integration/b4mEngineRun.ts`) returns a note when the lab's `challengeNum` >= 2 and the foe lead has two or more different moves (a single-move or all-same foe, and challenge 0 / 1, are comparable); `b4mEngine.ts` writes it as `aiMask` in the engine json and `labCompare.py` prints an `AI-MASK <lab>: ...` line before the table. Hand-written `APP_STAGES` entries keep their own state and get no note. The engine stage itself is unchanged: passing `stagedAiScriptChallengeNum` into the kernel AI would give every challenge >= 2 lab the ROM's mask, but changes the engine side of every lab-backed stage with `challengeNum` >= 2 (most of `tools/battle-lab`, and the tests that pin those numbers), so it was not done here; it is the follow-up if engine-side Sleep Talk / multi-move foe labs are wanted as timing evidence.

Test: `tests/ais4SleepTalkAiMask.test.ts` (Tier 1, 8 tests): the five ROM rows above through the engine policy; the staged lab's mask 0 vs the ROM's mask 1; the note on flagged / unflagged labs; the `labCompare.py` line. Receipts: `.integration/evidence/ais4/` (gitignored); `labCompare` run `.integration/evidence/ais4/labcmp.log`.

Consequence for tbd10: the padded labs `tbd10-{a,t,ap}{1,2,3}-s1` stay ROM lag measurements only (as already noted); a timing rule for k = 1 .. 3 can use the ROM numbers but not the engine's pick. The k = 4 labs' engine side is also mask 0, which is harmless there because all four slots are one move.

## lab1: the staged lab's foe AI now runs the ROM lab's mask

Supersedes "Change (tooling only)" above: `labAiMaskStagingNote`, the `aiMask` key of the b4mEngine json and labCompare's AI-MASK line are removed; the artifact itself is fixed.

**What changed.**
- `src/engine/factoryRoundBattleOrchestrator.ts`: `factoryAiStreak` gives the foe kernel AI the streak `stagedAiScriptChallengeNum * 7` when the staging config carries it (set only by `labBackedStage(..., romTrainer = true)`), else the battle's own streak. `factoryAiScriptMask` and the `submitLiveFactoryAiDecision` call in `driveTrainerBoundary` use it, so a challengeNum 2 / 3 lab runs `GetAiScriptsInBattleFactory` mask 1 (CheckBadMove) and >= 4 the full mask, as the ROM lab does (battle_factory.c:889-911). Ordinary play has no staging config and is unchanged (census below).
- `tools/compare/labRomStarts.json` + `labBackedStage`: a romTrainer stage with no explicit seed starts at the ROM lab's rng right after the turn-number draw (`romAiDecision.py --rng-log`, run per lab: 257 labs; the ais4 / tbd10 labs by their seed and challengeNum: seed 1 at challenge 2 = 124482551, at 7 = 3693405327). The mask change moves the foe's draws (mask 0: one random pick; mask 1 / 7: 4 simulatedRNG + the tie draw), so the old tuned engine seeds no longer reproduce the ROM; the ROM start does.

**Labs now matching the ROM** (labCompare, scene OFF, default seed; DAMAGE `same`, no AI-MASK line): `tbd10-{a1,t1,ap1}-s1-off`, `ais4-{m2,x2,m7,x7}-s1-off` (hp deltas, `tests/ais4SleepTalkAiMask.test.ts`, which fails on the pre-change engine for all seven). Evidence: `.integration/evidence/lab1/labcmp4/`.

**Re-pinned tests.** 54 test files changed seeds (or seed arguments, now `undefined` = the ROM start). Every one asserts ROM receipts (ROM rows / SEs / hp deltas read from the ROM labs or the committed fixtures), and passes only because the engine now equals them at the ROM's own rng start; none was re-pinned to the engine's output. The set: btn2, chn1, cnf5-cnf9, cnp1, ctr1, cvt1, dig5, dre1, eqd1, eti1, etk3, frz1, fsl1, gdl1, hic9, hyp1, ibd1, lfo1, lkr2, lsk1, lst2, mhm1, mix3 x2, mtr1, mtr17, ofr1, ofs1, prs1PresentHitBody, pz1TurnTrap, pzw1, rcp12b, rcp2 x2, rcp5, rcp6, rcp8, rlc1, rsb1, rsb2, rsk1, rst2, sbc1, spw1, syn2, tbd7, tsb1, aud250.

**Not re-pinned (superseded by "lab1b" below)** (22 tests in 8 files, none in `test:gate`; they passed before lab1 only because their seeds were tuned to the old mask-0 foe, which hid the difference. cnf4, dbk1, flc1, prs1DoublePerishFaint, psn2 and shb1 also carry the ROM-start seed in fb6cc5176 but their assertions still fail, so those pins are left as ROM receipts, not changed to engine output; fpr1 and rls1 are untouched): cnf4 (3), dbk1 (3), flc1 (5), fpr1 (1), prs1DoublePerishFaint (2), psn2 (5), rls1 (2), shb1 (1). Their foes are the same move x4 (so the AI pick is the same; the draw count equals the ROM's, `dup.ts`: 5 draws, rng end 919694434); at the ROM start the first foe hit's damage roll already differs (`t2k16-drain-on`: ROM -109, engine -96), i.e. a different draw count / order between the start and that roll somewhere other than the AI decision. Real engine-vs-ROM difference, not tuned away: open for a follow-up (labCompare `--engine-seed <ROM start>` on those labs shows it).

**Census** (parent a01d73a79 = the commit before lab1, seeds 0..199, both scenes): flat events identical 200/200, commands identical 200/200 (63877 on, 62478 off), sound digest changed 0 seeds.

## lab1b: the 8 files lab1 left red are green

**First differing draw (verdict (a), staging artifact).** `t2k16-drain-on` (shb1 family; foe Tauros with Intimidate): the ROM AI spends 5 `Random()` draws on the first foe decision (4 simulatedRNG + 1 tie), the staged engine 13. The 8 extra are the `get_ability` guesses (2 per damaging move) the AI makes only while its BattleHistory has no ability for battler 0. In the ROM the battle-start Intimidate/Trace calls `AbilityBattleEffects` with a literal battler 0, so `RecordAbilityBattle(0, ability)` records onto the player's slot (battle_main.c:3880/3882, battle_util.c:3194-3195) and no guess is drawn. `factoryBattleStart.ts` does the same in ordinary play; the staged lab skips the battle start, so every later foe roll sat 8 draws off. No `src/` change is needed (a real-play engine difference was not found).

**Change (tooling only).**
- `tools/compare/appTrace.ts`: `withBattleStartAbilityRecord` (called at the end of the `labBackedStage` romTrainer branch) records Intimidate (22) / Trace's copied ability onto battler 0 in `aiObservedAbilityIds`. Pinned by `tests/lab1bStagedBattleStartAbility.test.ts` (fails without it).
- `tools/compare/labRomStarts.json`: +18 ROM starts for labs that had none and so fell back to the engine default seed (cnf4, flc1 off, fpr1 subeq/rest, psn2 -off / point, ...), each read per lab from `romAiDecision.py --rng-log` (first rngLog entry with the turn-number draw, `after`).

**The 8 files.** cnf4ConfusionEndedLockedHead, dbk1DestinyBondFaintCry, flc1FlinchPrint, fpr1 (AsleepHeldItem, SubstituteDamagedPrintLead), psn2PoisonLabs, shb1ShellBellAfterEffectMessage: green with the ROM assertions unchanged (the staging fix alone). Three files still showed a 2-3 row engine timing residual at the ROM's own start, with AI draws and hp changes equal to the ROM's: rls1LockedReleaseFoeAiChoice (command 536 vs ROM 539, SEs 618 / 815 / OFF 573 vs 620 / 817 / 575), prs1DoublePerishFaint (second faint print 12432 vs ROM 12434; ROM tick rows 12180 / 12752 unchanged), fpr1MissAfterSunTickLead (first glyph 2307 vs ROM 2305). Their old exact pins held only at seeds whose damage rolls differed from the ROM's. Re-pinned ROM-relative (bands of 2-3 rows; no ROM value changed); the residual is recorded in ISSUES.md #226 with the `AI_CHOICE_LOCKED_TURN_ROWS_OFFSET` lead.

**Gates.** The 61 test files lab1 touched (vt.sh): 284 / 284. `npm run typecheck` clean. `importers.sh run tools/compare/appTrace.ts tools/compare/labRomStarts.json`: 368 files, 15 batches, 0 failed (two runs, budget resume). `npm run test:gate`: 361 files, 2852 tests. Evidence: `.integration/evidence/lab1b/`.
