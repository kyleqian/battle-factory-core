# dcf1: stale gCurrentMove after a refused move (D5) and ActionFinished's clear target (D4)

Two engine differences from audit dca3 (`.integration/briefs/dca3-audit.md`), both confirmed on the ROM (Battle Scene OFF oracle) and now modelled.
Base `e5a12e2aa`; fixes `8757771bd` (D5) and `f7734ece0` (D4).

## D5: a refused move selection leaves gCurrentMove set

### ROM

`TrySetCantSelectMoveBattleScript` (battle_util.c:976-1080) writes `gCurrentMove` on four refusal paths:

| cause | line | value written | other global |
|---|---|---|---|
| Disable | :986 | the disabled move | `gBattleScripting.battler` |
| Taunt (move has no power) | :1016 | the move | |
| Imprison | :1031 | the move | |
| Choice item, locked to another move | :1053 | `*choicedMove` | `gLastUsedItem` = held item |

Torment and no-PP refusals write nothing (display-only). Nothing resets `gCurrentMove` until `HandleAction_ActionFinished` (battle_util.c:670) of the turn's first action, or `SwitchInClearSetData` (battle_main.c:3257).
`SwitchInClearSetData` (battle_main.c:3156-3215) tests `gBattleMoves[gCurrentMove].effect == EFFECT_BATON_PASS` (:3158, :3173, :3210). So a plain switch chosen after a refused Baton Pass selection gets Baton Pass carry-over (stages, and the other carried volatile state). The engine treated a refusal as display-only, so the incoming mon came in clean.

### ROM receipts (`.integration/evidence/dcf1/d5/`, lab `bp-lab.json`, Ninjask at Atk +2 / Spe +1 under the foe's Taunt, Pikachu on the bench)

| run | decisions | incoming stages | foe HP after Pikachu's Tackle |
|---|---|---|---|
| control | switch | [6,6,6,6] | 222 (13 damage) |
| refused | refuse Baton Pass, switch | [6,8,6,7] | 210 (25 damage) |
| v1 | refuse BP, refuse SD, switch | [6,6,6,6] (last writer wins) | 222 |
| v2 | refuse SD, refuse BP, switch | [6,8,6,7] | 210 |
| v3 | refuse BP, use Slash, switch next turn | neutral (no persistence) | 141 (includes the Slash hit) |
| v4 | SD, Slash, refusal on turn 3, switch | [6,8,6,8] | 128 |

### Engine change

- `selectionRefusalGlobals` (`src/engine/battleScriptActionAdmission.ts:2784`): pure; returns the `gCurrentMove` / `gLastUsedItem` values the refusal writes, or null for Torment / no-PP / no refusal.
- `refuseFactoryCommandMove` (`src/engine/factoryBattleScriptFullTurnDecision.ts:725`): applies them to the rules context at the player's command boundary.
- `stageVoluntarySwitchRules` (`factoryBattleScriptFullTurnDecision.ts:2187`) now carries `currentMove` from the prior context instead of forcing 0, so the switch-in sees it; `SwitchInClearSetData`'s own `currentMove: 0` (battleScriptSwitchinOpcode.ts:709) and ActionFinished clear it afterwards.
- `src/engine/factoryRoundBattleOrchestrator.ts:3781`: the UI refusal (presentation phase "rejection-message") calls `refuseFactoryCommandMove`, so the real press-A-on-a-refused-move path reaches it.
- Not modelled: `gBattleScripting.battler` (Disable only). Every reader of it writes it first.

### Tests

`tests/dcf1RefusedMoveCurrentMove.test.ts` (7): the refusal writes only `currentMove`; control; refuse BP then switch -> [6,8,6,7]; refuse SD then switch -> neutral; last writer wins (v1 / v2); a later move consumes it (v3); cause coverage (Taunt, Disable, Torment / no PP write nothing, Choice writes the choiced move plus `lastUsedItem`). The carry-over tests fail without the change.

### Reachability

- **Human in the browser:** a Taunted mon with Baton Pass (or Disabled Baton Pass) selects it, sees the refusal message, backs out, picks POKEMON and switches. The incoming mon inherits the stages. Reachable in ordinary play, but needs Taunt (or Disable) on a Baton Passer and a deliberate refusal press.
- **AI side:** reachable only through an AI voluntary switch that executes before the player's chosen move while the player had refused Baton Pass first; the same fixed switch path covers it.
- **Choice-locked Baton Pass and Imprison:** practically unreachable in the Factory sets.
- **Census / replay seeds:** the random-v1 replay players emit `move-refused` probes (`tools/integration/soundCensusRomReplay.ts:487`) that the replay engine still ignores ("the engine does nothing", :324). Those seeds only diverge if the refusal is followed by a switch under Baton Pass; the replay hook that presses the refusal through the UI is a follow-up (not done here).

## D4: ActionFinished clears the last-landed move at gBattlerAttacker

### ROM

`HandleAction_ActionFinished` (battle_util.c:675-676) clears `gLastLandedMoves[gBattlerAttacker]` and `gLastHitByType[gBattlerAttacker]`, while `monToSwitchIntoId` is cleared at the turn-order mover (:660). After a Magic Coat bounce `setmagiccoattarget BS_ATTACKER` (battle_scripts_1.s:3674) swaps the roles, so `gBattlerAttacker` is the Magic Coat user and the bounced mover's entry survives. The engine cleared the acting battler (`src/engine/battleActionFinished.ts`).

Consequence: `ShouldSwitchIfNaturalCure` (battle_ai_switch_items.c:218-234) reads `gLastLandedMoves[gActiveBattler]`. With NONE it draws `Random() & 1` first (`natural-cure-early`); with a stored move it skips that draw. The AI's RNG draw count differs.

### ROM receipts (`.integration/evidence/dcf1/mc-lab-s{1,2,3}.json`, `mc.py`; Magic Coat user vs Blissey (Natural Cure) using Sing x4)

| seed | gLastLandedMoves at the next menu | note |
|---|---|---|
| 1 | [0, 47] | Sing landed (Blissey asleep) |
| 2 | [0, 47] | Sing landed |
| 3 | [0, 65535] | bounced Sing missed: MOVE_UNAVAILABLE stays at the bounced mover |

The engine before the fix: [0, 0, 0, 0] for the landed case (proved by running it before the change).

### Engine change

`battleActionFinished.ts:121`: the two history clears use `rules.selectorRoles.attacker` (falling back to the acting battler when the role is unset); `monToSwitchIntoId` keeps `actingBattler`.

### Tests

`tests/dcf1ActionFinishedAttacker.test.ts` (3): landed Sing stays at the bounced mover [0,47]; hit / miss both leave the right value ([0,47] / [0,65535]) across seeds; the AI's Natural Cure check draws `natural-cure-status-move`, not `natural-cure-early`. The first and third fail without the change. `tests/battleActionFinished.test.ts` gains the mover-0 / attacker-1 case.

### Reachability

Needs a Magic Coat user and a bounced status move against a Natural Cure foe that is asleep, then the AI's ShouldSwitch Natural Cure branch. Ordinary play can reach it (Magic Coat is in the Factory move pool), but the rate is tiny; the census seeds only if one contains a bounced Sing / Hypnosis against Natural Cure. The visible effect is the AI's switch decision and every later RNG draw in that battle.

## Gates

Census doc / gate6 manifest regenerated (the pinned recovered-site line moved 3012 -> 3040 in `tools/report/ability-item-parity-census.ts`); the generated docs were byte-identical.
