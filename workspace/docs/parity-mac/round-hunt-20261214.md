# Round hunt 2026-12-14: 2111177-power-v1-weakest-c4-r5, battle 19 (step rhd1)

A real engine omission, not a tool artifact. Before: `.integration/evidence/rhd1/before/` (battle 19 diverges, `match false`). After: `.integration/evidence/rhd1/after/`
(`REPLAY_SCENE=off REPLAY_ROUNDS=5 tools/audio/romRoundReplay.sh 2111177 power-v1 weakest 4`: `match true`, 20 of 20 battles).

## Root cause

Battle 19 has streak 10, so the AI flags are 0 (`battle_factory.c:889-911`): no AI scripts, only `AI_TrySwitchOrUseItem` and then the tie draw.
`AI_TrySwitchOrUseItem` -> `ShouldSwitch` calls `AI_TypeCalc` for every move of the active mon (`battle_ai_switch_items.c:61/105`, `:277/300`, `:404/415`).
`AI_TypeCalc` runs `ModulateDmgByType2` once per matching type-chart row (`battle_script_commands.c:1502-1505`, `:1600-1640`) and that writes
`gBattleMoveDamage = gBattleMoveDamage * mult / 10`, floored to 1 unless `mult == 0`. Nothing resets it before the action phase when the mask is 0.

Hitmonchan with four Fighting moves (Detect is Fighting type) into a Psychic target (x0.5): 0 -> 1, then 1*5/10 -> 0 -> 1. `gBattleMoveDamage` is 1 when the action phase starts.
The previous turn's end-of-turn Future Sight hit left the target's `gSpecialStatuses` physicalDmg/specialDmg set (battle_util.c:1815; cleared only by
`SpecialStatusesClear` at the next action's finish), so Detect's moveend `ITEMEFFECT_KINGSROCK_SHELLBELL` check (`battle_util.c:3769-3786`, gated by `if (gBattleMoveDamage)`)
passes and draws `Random() % 100` even though Detect is not a damaging move. The engine's moveend port (`battleScriptMoveEndOpcode.ts:883`) was already faithful; the
engine just never had a nonzero `gBattleMoveDamage` there, so it drew once less and its tie draw came one draw early (Detect slot 2 vs the ROM's Counter slot 3).

## Fix

`src/engine/factoryAiSwitchPolicy.ts`: `aiTypeCalc` applies ModulateDmgByType2 to a scratch that starts at the rules' `battleMoveDamage`, per chart row in table order (type1
match, then type2 if distinct), on every call; the policy result carries `battleMoveDamage`. `src/engine/factoryAiLiveDriver.ts`: the action phase starts with that scratch
for AI mask 0 (and for the forced-move path, where the precheck also ran). Switch choices are unchanged (the next `BattleTurnPassed` zeroes it).

Nonzero masks (the scripts' own `AI_CalcDmg` / type-probe writes) are modelled by rhd2 (masks 7, Detect-only mask 1) and rhd5 (mask 1 in full).

## Proof

- ROM labs (mechanicLab, challenge 1 battle 3, mask 0; player Future Sight x4, opponent Hitmonchan Detect x4 with King's Rock; `.integration/evidence/rhd1/lab/`):
  Psychic target (`fs-detect-kr-c1.json`): `gBattleMoveDamage` 0 -> 1 at the precheck, Detect with the stale special status draws a King's Rock `Random()`
  (`ItemBattleEffects+0x1249`, frame 1828); the next turn (no stale status) does not. Water target (`fs-detect-kr-water.json`, Fighting vs Water has no chart row): the
  scratch stays 0 and Detect draws no King's Rock roll even with the same stale status. Both now match the engine's model.
- Tier-1: `tests/rhd1SwitchPrecheckDamageScratch.test.ts` (fails without the fix). Round fixture `rhd1-switch-precheck-damage-scratch` (the whole 20-battle run: `romRoundFixture.py` has
  no per-battle cut; fails at battle 19 without the fix).

# rhd2: gBattleMoveDamage left by the AI scripts (masks 1 and 7)

rhd1 modelled only the switch precheck's scratch (mask 0). With nonzero AI flags the scripts overwrite it before the action phase, so the King's Rock / Shell Bell
check (`battle_util.c:3769-3786`, `if (gBattleMoveDamage)`) saw 0 in the engine where the ROM holds a value (and a stale Future Sight damage flag then spends a `Random()`).

## Source

- Mask selection `battle_factory.c:889-911`: challenge < 2 -> 0, < 4 -> 1 (CheckBadMove), else 7 (CheckBadMove | TryToFaint | CheckViability). `ChooseMoveOrAction_Singles`
  (`battle_ai_script_commands.c:396-415`) runs one script at a time over slots 0..3; PP 0 / empty slots are skipped; only AI battler 1 runs in singles.
- Writers: `Cmd_get_how_powerful_move_is` (:1174-1234, raw unscaled `AI_CalcDmg` of the last slot with power > 1 and a non-ignored effect), `Cmd_if_can_faint` (:1743-1770,
  scaled estimate x simulatedRNG/100), `Cmd_if_type_effectiveness` (:1515-1554, a 40-based `AI_TypeCalc` probe with remap 120->80, 240->160, 30->20, 15->10; STAB applies even
  for Levitate/Ground; immune rows leave the 0 `ModulateDmgByType2` wrote because `gMoveResultFlags` is never set in the non-BUGFIX build).
- TryToFaint (`battle_ai_scripts.s:2616`) writes for every considered slot (even non-damaging ones, via the x4 probe); a not-most-powerful move jumps to `Score_Minus1` first and
  leaves the raw value. CheckViability (:652) writes only through 14 type-probe effect handlers. CheckBadMove (:51) writes through its preamble for moves with power > 1 and
  through probe handlers (Explosion, Dream Eater, OHKO, Paralyze, Spit Up/Swallow, Will-O-Wisp and the HighRiskForDamage effects).

## Change

`factoryAiFullMaskDamageScratch` (`src/engine/factoryAiTryToFaint.ts`) models the last-writer value for mask 7; `factoryAiCheckBadMoveWritesNothing` lets mask 1 keep the
precheck scratch when no considered move can reach a CheckBadMove writer (e.g. Detect-only). Threaded through `withSwitchPrecheckDamageScratch` in `submitLiveFactoryAiDecision`
(`factoryAiLiveDriver.ts`). Mask 1 with damaging / probe-effect moves is rhd5's change below (it replaced `factoryAiCheckBadMoveWritesNothing`).

## Labs (mechanicLab, battle-scene-off, Hitmonchan with King's Rock vs a Future Sight lead; `.integration/evidence/rhd2/lab/`)

| mask | opponent moves | lead | ROM gBattleMoveDamage at action phase | engine before | engine after |
|---|---|---|---|---|---|
| 7 (c7) | Detect x4 | Alakazam | 20 (+ King's Rock `Random()` at `ItemBattleEffects+0x1249`) | 0 | 20 |
| 7 | KarateChop, Submission, MachPunch, Detect | Alakazam | 20 | 0 | 20 |
| 7 | Detect x4 / mixed | Gengar (control) | 0, no King's Rock draw | 0 | 0 |
| 1 (c2) | Detect x4 | Alakazam | 1 | 0 | 1 |
| 1 | Detect x4 | Gengar (control) | 0 | 0 | 0 |

## Other readers of a stale gBattleMoveDamage (audit)

`HandleAction_ActionFinished` (`battle_util.c:671`) and `BattleTurnPassed` (`battle_main.c:3982`) zero it, so only the first action of a turn can see the AI value. Nearly all
`if (gBattleMoveDamage ...)` sites in `battle_script_commands.c` (:1324, 1505, 2638, 2845, 5243, 6623, 6749, 6914-6928, 7580-7634, 7822, 8478, 8632, 8797, 8877, 9312) assign it
first. Readers that can see the stale value in Factory singles: (1) the King's Rock / Shell Bell check (battle_util.c:3769, only a visible effect with a stale
`gSpecialStatuses` damage flag, i.e. Future Sight); (2) the status-move animation argument (scene ON, already handled for mask 0 by rhd1 and now masks 1/7); (3) `Cmd_healthbarupdate` (:3940) /
exp paths are reached only after a damage assignment. `battle_ai_switch_items.c:775-783` assigns before reading.

# rhd5: the mask-1 (AI_CheckBadMove only) last gBattleMoveDamage writer

**ROM verdict: the value differs from the engine's old model, and the King's Rock draw follows it.** With mask 1 the engine kept the previous scratch (usually 0)
whenever any considered move could reach a `gBattleMoveDamage` writer; the ROM leaves the last writer's value, so a stale Future Sight flag plus a first-acting
non-damaging move (Detect, priority +3) spends a King's Rock `Random()` in the ROM and not in the engine.

## Population

`GetAiScriptsInBattleFactory` (`battle_factory.c:889-911`): Brain -> 7; challengeNum (win streak / 7) 0-1 -> 0; **2-3 -> 1 (`AI_CheckBadMove` only)**; >= 4 -> 7.
Mask 1 is therefore every non-Brain Factory trainer at win streaks 14..27 (Level 50 challenge 2 and 3).

## Writers (per slot, in the order the script visits them)

| writer | where | value left |
|---|---|---|
| raw | `Cmd_get_how_powerful_move_is` (`battle_ai_script_commands.c:1174-1234`) runs for every moveset slot with power > 1 and a non-ignored effect; CheckBadMove re-runs it for the soundproof gate | `AI_CalcDmg` + `TypeCalc` of the last eligible slot of the whole moveset (not scaled by the simulated RNG) |
| probe | `Cmd_if_type_effectiveness` (:1515-1554), reached by the preamble and by the Explosion / Dream Eater (asleep) / OHKO / HighRisk (+ Magnitude after its Levitate check) / Paralyze / Spit Up / Swallow / Will-O-Wisp handlers | 40-based `TypeCalc` through STAB and the chart (remap 120->80, 240->160, 30->20, 15->10); an immune row leaves 0 |

Later slots overwrite earlier ones, so the value is the last writer across slots 0..3. Fissure / Horn Drill skip the first preamble; power-other moves skip NegatesType.
Only the first action of a turn can see it (`HandleAction_ActionFinished` / `BattleTurnPassed` zero it), so it matters when the AI side acts first (Detect / Endure) with a
stale target damage flag on its own battler.

## Change

`runCheckBadMovePreamble` (`src/engine/factoryAiCheckBadMove.ts`) records which writer last touched the scratch (`damageWriterAfter`: `none | raw | probe`) at each of the
sites above; `factoryAiDecisionPolicy.ts` carries it per slot (`checkBadMoveDamageWriters`); `factoryAiCheckBadMoveDamageScratch` (`src/engine/factoryAiTryToFaint.ts`) walks slots 3..0
and returns the probe value or the last eligible slot's raw `aiCalcDmgTypeCalc`, or `null` when nothing wrote (the switch precheck's scratch then stays). The mask-1 branch of
`scriptsDamage` in `submitLiveFactoryAiDecision` (`src/engine/factoryAiLiveDriver.ts`, ~:825) uses it. This replaces `factoryAiCheckBadMoveWritesNothing`. Root cause was that
branch keeping the state's previous value for every moveset that could write.

## Labs (mechanicLab, challenge 2 battle 3, seed 12, Hitmonchan with King's Rock vs a Future Sight lead; `.integration/evidence/rhd5/lab/`, receipts in `tests/fixtures/rhd5-checkbadmove-damage-scratch-labs.json`)

The Detect on turn 3 must succeed (a failed protect roll sets `MOVE_RESULT_MISSED`, which is NO_EFFECT and skips the King's Rock roll); seed 12 gives that. Four labs in both directions:

| lab | opponent moves | lead | writer | ROM gBattleMoveDamage | King's Rock `Random()` | rand count after Detect | engine before | after |
|---|---|---|---|---|---|---|---|---|
| tw-ditto-c2 | Detect x3, Thunder Wave | Ditto | probe | 40 | yes (`ItemBattleEffects+0x1249`) | 8956 | 0 | 40 |
| up-exploud-c2 | Detect x3, Uproar | Exploud (Soundproof) | raw | 35 | yes | 8956 | 0 | 35 |
| tw-sandshrew-c2 | Detect x3, Thunder Wave | Sandshrew (Ground) | probe | 0 | no | 8955 | 0 | 0 |
| up-gengar-c2 | Detect x3, Uproar | Gengar | raw | 0 | no | 8955 | 0 | 0 |

Window 1650..1900 draws: Ditto / Exploud `Cmd_setprotectlike+0x59`, `ItemBattleEffects+0x1249`; Sandshrew / Gengar `Cmd_setprotectlike+0x59` only. Final rand count / `gRngValue`:
8969 / 0x56f56ecf (Ditto, Exploud, Sandshrew), 8968 / 0x2b591e4c (Gengar).

## Proof

- Tier-1: `tests/rhd5CheckBadMoveDamageScratch.test.ts` reads the fixture and checks the engine's action-phase `gBattleMoveDamage` for all four labs (plus streak 27 as mask 1 and streak 10 as mask 0).
  It fails without the fix (Ditto 0 != 40, Exploud 0 != 35).
- A census of seeds can move: any round with a mask-1 trainer whose AI-side Detect / Endure acts first on a stale Future Sight flag now spends the extra King's Rock `Random()`.
  No full census was run in this step.
