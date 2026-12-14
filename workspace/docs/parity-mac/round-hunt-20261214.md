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

Not modelled (follow-up): with a nonzero mask, `AI_CalcDmg` in the scripts also leaves `gBattleMoveDamage` non-zero (a mask-7 ROM lab showed dmg 20 and the same extra draw).

## Proof

- ROM labs (mechanicLab, challenge 1 battle 3, mask 0; player Future Sight x4, opponent Hitmonchan Detect x4 with King's Rock; `.integration/evidence/rhd1/lab/`):
  Psychic target (`fs-detect-kr-c1.json`): `gBattleMoveDamage` 0 -> 1 at the precheck, Detect with the stale special status draws a King's Rock `Random()`
  (`ItemBattleEffects+0x1249`, frame 1828); the next turn (no stale status) does not. Water target (`fs-detect-kr-water.json`, Fighting vs Water has no chart row): the
  scratch stays 0 and Detect draws no King's Rock roll even with the same stale status. Both now match the engine's model.
- Tier-1: `tests/rhd1SwitchPrecheckDamageScratch.test.ts` (fails without the fix). Round fixture `rhd1-switch-precheck-damage-scratch` (the whole 20-battle run: `romRoundFixture.py` has
  no per-battle cut; fails at battle 19 without the fix).
