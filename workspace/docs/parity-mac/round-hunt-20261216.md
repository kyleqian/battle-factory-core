# Round hunt 2026-12-16: 2130673-ai-v1-cancel-c1, battle 4 (step rhd3)

A real engine omission, not a tool artifact. Before: `.integration/evidence/rhd3/before/` (battle 4 diverges after 2 of 13 states; the ROM drive then stops at "action menu
without a move decision"). After: `.integration/evidence/rhd3/after/` (all 6 ROM battles match, battle 4 15 of 15 states).

- Cause: Mightyena's Poison Fang (EFFECT_POISON_FANG: `setmoveeffect MOVE_EFFECT_TOXIC; goto BattleScript_EffectHit`, battle_scripts_1.s:2640, 30% secondary) hits a Poison-type Roselia
  with Poison Point. When the 30% roll succeeds, `SetMoveEffect` takes the Toxic branch for a Poison/Steel target and sets `gMoveResultFlags |= MOVE_RESULT_DOESNT_AFFECT_FOE`
  (battle_script_commands.c:2468-2472; the flag is in `MOVE_RESULT_NO_EFFECT`, constants/battle.h:228). Moveend's Poison Point gate
  (`AbilityBattleEffects` ABILITYEFFECT_ON_DAMAGE, battle_util.c:2806, from `Cmd_moveend` battle_script_commands.c:4281) requires `!(gMoveResultFlags & MOVE_RESULT_NO_EFFECT)`, so
  it never reaches its `Random() % 3`. The engine's Toxic case (`applySetMoveEffect`, battleScriptHitChainOpcode.ts) called that branch "provably dead" (true for
  `BattleScript_EffectToxic`, false for Poison Fang) and left the flag clear, so it drew one extra roll; every later AI choice shifted.
- Fix: that branch now sets `MOVE_RESULT_DOESNT_AFFECT_FOE`. No ability/item code site was added (census and gate6 manifest unchanged).
- ROM proof (mechanicLab, Mightyena Poison Fang x4 vs Roselia slot 1 / Nidoqueen slot 0 with Poison Point, foe Splash x4, challenge 1 battle 3; `.integration/evidence/rhd3/lab/`,
  single-stepped `Random()` callers with the rng value): every Poison Fang with a secondary roll under 30 (26, 29, 26, 23, 22 in four labs) has no `AbilityBattleEffects` draw;
  every roll of 30 or more (31, 34, 36, 62, 80, 86, 89, 95, 96) is followed by the Poison Point draw. Control (`C`, Bite vs Roselia): the Poison Point draw on all 5 hits.
- Tier-1: `tests/battleScriptHitChainOpcode.test.ts` "TOXIC secondary ... Poison/Steel target" (fails without the fix). Round fixture
  `rhd3-poison-fang-poison-target-no-poison-point` (whole 6-battle run; `romRoundFixture.py` cuts only battle 0); fails at battle 4 without the fix.
