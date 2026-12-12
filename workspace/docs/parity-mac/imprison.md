# imp1: Imprison audit

Step imp1, led by mtr14's observations (a: no Sealed print after the Imprison body; b: a sealed foe slot; c: all-sealed Struggle not presented). Imprison is not on any Factory rental set (FRONTIER_MON_RALTS, index 5, sits below the draft floor, ISSUES #72), but it is Metronome-reachable, so it is live in play.

## Source (pokeemerald, pinned 83df84e40)

- Opponent choice path (`battle_controller_opponent.c` -> `BattleAI_SetupAIData` / `BattleAI_ChooseMoveOrAction`, `battle_ai_script_commands.c:312-380`): `BattleAI_SetupAIData` draws 4 simulated RNG values. Factory AI flags by challenge number (`battle_factory.c:889-911`): below 2 none (random choice among max-score slots), 2-3 CHECK_BAD_MOVE, 4 and up (and the Brain) all three scripts.
- A move the foe cannot use is masked (`gBitTable` / `UNUSABLE` handling in `BattleAI_SetupAIData`, `battle_main.c:4180`): its score is 0 while every usable slot stays at 77 or more, so a sealed slot is never picked by score once the seal exists. A foe can still pick a move on the same turn Imprison is used, because the seal does not exist at selection time; `CANCELER_IMPRISONED` (`battle_util.c`) then prints `STRINGID_PKMNCANTUSEMOVESEALED` ("X can't use the sealed Y!\p", `BattleScript_MoveUsedIsImprisoned`, `battle_scripts_1.s:3649`) instead of the used print.
- All moves unusable (`AreAllMovesUnusable`, `battle_util.c:1125-1140`): `BattleScript_NoMovesLeft`, then Struggle.
- Imprison body (`BattleScript_EffectImprison`, `battle_scripts_1.s:2509`): used print, animation, `STRINGID_PKMNSEALEDOPPONENTMOVE` ("X sealed the opponent's move(s)!"). It draws no RNG; Pressure costs one extra PP per opposing Pressure battler.

## Gameplay (kernel vs ROM)

The kernel already matched. Hand-party stages (overrides.parties, Imprison given directly) through `tools/audio/romReplayWide.sh --stage`:

| stage | challenge | result |
|---|---|---|
| `docs/parity-mac/stages/coverage/imp1-c2-shared.json` (shared move sealed) | 2 | match, 32 matched states, 0 diff points |
| `docs/parity-mac/stages/coverage/imp1-c2-all.json` (all foe moves sealed, Struggle) | 2 | match, 69 matched states, 0 diff points |
| challenge 0 / 1 (random choice) and 4 (all scripts) stages | 0, 1, 4 | all match, 0 diff points |
| 24 hunt battles with Imprison users | mixed | all `match: true` |

So lead (b) (ROM foe picks the sealed slot, engine foe picks Seismic Toss) is not a kernel RNG or choice defect: the audio lab's engine staging does not follow the ROM RNG there. No kernel fix was needed.

## Presentation (the defect)

Before: `STRINGID_PKMNCANTUSEMOVESEALED` had no resolver (the code called it a "dead carrier"). The completeness guard threw `battleStringResolver: STRINGID_PKMNCANTUSEMOVESEALED references placeholder {B_ACTIVE_NAME_WITH_PREFIX} with no resolver supplied` inside `projectBattleResolutionCommands`, and contain213 collapsed the WHOLE turn to a single `turn-end` command: no used print, no Sealed print, no can't-use print. Probe: player Imprison vs foe Tackle, kernel events `USEDMOVE, PKMNSEALEDOPPONENTMOVE, PKMNCANTUSEMOVESEALED`, presentation commands `["turn-end"]`.

After (src/engine/battleResolutionPresentation.ts): a Taunt-pattern resolver (attacker and current move from the action snapshot), and the id is in `ACTION_TRANSITION_NEXT_PRINTS` and `PRESS_RELEASE_BLOCKED_PRINT_IDS`. The turn presents `X used IMPRISON!`, `X sealed the opponent's move(s)!`, `Foe Y can't use the sealed TACKLE!`.

ROM evidence (`labCompare.sh cnp1-imprison-sand-foe-off`, first-glyph print rows):

| row | ROM | engine before | engine after |
|---|---|---|---|
| Imprison used | 1572 | 1572 | 1572 |
| Sealed (body) | 1632 | 1632 | 1632 |
| can't use the sealed move | 1745 | 1734 (-11) | 1745 (exact) |
| next tick print after the press | 3143 | 3141 (-2) | 3143 (exact) |

PRINTS line: before exact 5 / offset 7 / extra 1; after exact 9 / offset 3 (the sandstorm +4 rows are an unrelated, pre-existing offset) / extra 1 (the post-press hold command, same as Taunt).

Scene ON (`cnp1-imprison-sand-foe-on`): the three Imprison prints are present and the can't-use print is at the same -158 offset as the body print (1625 vs 1783, 1738 vs 1896). The whole offset is the Imprison (mv286) body animation, for which the engine has no live adapter (6 SE rows missing, "ENG has no live body adapter for mv286"). That is a separate animation gap, not a print gap; not addressed here.

## Tests and numbers

- `tests/imp1ImprisonSealedPrint.test.ts` (3 tests; all 3 fail without the src change): the kernel Sealed turn presents the three prints with no contained error; the id is in `ACTION_TRANSITION_NEXT_PRINTS`; the lab OFF opens the can't-use print on 1745 and the tick print on 3143.
- Census seeds 0..199, both scenes, base 591316fab vs final e9b1a2192: flat events identical 200/200 on and off, segmentation identical 200/200, 0 changed battles (63867 commands ON, 62469 OFF), soundDigest changed 0 seeds. Expected: random Factory play never reaches Imprison, so the fix only changes the Metronome-Imprison turn.
- `tests/parityMacRoundReplayFixtures.test.ts`: 18 / 18 pass.
- Importer set of `src/engine/battleResolutionPresentation.ts` (`tools/test/importers.sh run`, 36 batches, resumed on exit 3): 900 files, 900 passed, 0 failed.
- `npm run typecheck`: exit 0. `npm run test:gate`: 361 files / 2851 tests pass.

## Not measured

- Scene ON Imprison body animation (mv286 adapter).
- The ROM-side mvs1 lab foe choice (labs exist only on branch worker/integration-20261212-182052).
