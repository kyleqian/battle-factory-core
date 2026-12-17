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

## dcf2: the replay tool presses refusals (Part A) and hpOnSwitchout follows the Spikes pass (Part B, dca3 D1)

Base `645960bc2`; Part A `8fd89c6f3`, Part B `f35d023ab`.

### A. Every engine-side replay path applies `move-refused` (and `switch-refused` has nothing to apply)

- **The gap.** `tools/integration/soundCensusRomReplay.ts` wrote a refusal probe into the decision list and the ROM driver pressed it, but the engine side did nothing ("the engine does nothing"). After dcf1 a refused move leaves `gCurrentMove` set, so a plain switch right after a refused Baton Pass inherits the carry-over on the ROM and not in the replayed engine: a replay divergence that is a tool artefact. `play()` now presses the probe in the engine's own fight menu (action menu -> FIGHT -> cursor to the slot -> A -> the "rejection-message" phase, which runs `refuseFactoryCommandMove`), holds the message, presses A and is back in the fight menu for the next probe or the real action (a switch backs out with B first). The probe's `commitFrame` is the frame of the A press, after the menu opened.
- **`switch-refused` has no state effect.** `TrySwitchInPokemon` (party_menu.c:5800-5880) writes only message strings (`gBattleTextBuff*`, the trapped / already-in-battle text) and returns FALSE; no `gCurrentMove`, no volatile. Nothing to apply on the engine side (the engine's party menu already shows the refusal).
- **ROM receipt, staged battle** `docs/parity-mac/stages/dcf2-refused-baton-pass-then-switch.json` (dcf1's Ninjask / Taunt lab: SD, refuse Baton Pass, switch to Pikachu). Before the change: diverges at wide state 3, Pikachu's stages [6,6,6,6] against the ROM's [6,8,6,7] (class legality). After: match, 0 diff points over 20 states, `expect` rows present. The existing refusal stages (`disable-refused`, `imprison`) still match with their 2 probes each.
- **Test** `tests/dcf2RefusedMoveReplay.test.ts` (3, fixture `tests/fixtures/dcf2-refused-baton-pass-rom.json` = the ROM read-back and per-decision battlers): all three fail with the old tool.
- **Census, 80 seeds, engine-only before / after:** the outputs are identical. Six of the seeds contain `move-refused` probes; every one is a no-PP refusal (writes nothing), so no seed reaches the carry case. A seed changes only if a Taunt / Disable / Imprison / Choice refusal is followed by a plain switch under Baton Pass.

### B. D1: hpOnSwitchout is stored after the switch-in's Spikes pass

- **ROM.** `Cmd_switchineffects` runs `BattleScript_SpikesOn{Target,Attacker,FaintedBattler}` first and calls itself again when the script returns; only the else branch stores `gBattleStruct->hpOnSwitchout[side] = gBattleMons[i].hp` for every battler (battle_script_commands.c:5226-5282), after Spikes, any switch-in ability (Intimidate, Trace, Forecast: no HP change) and the White Herb item check (jumps away and never stores). `Cmd_hpthresholds2` (:6286-6306) compares it with the foe's current HP for the STRINGID_RETURNMON hpScale (battle_message.c:2081-2090). Only the foe side's value is ever read for text (the foe's own return line has no scale).
- **Engine before.** The display ledger set `hpOnSwitchout = displayedHp` at the `switch-in` command commit, before the Spikes `hp` command, so a Spikes-damaged foe read as "damaged since I stored" (120 -> 105 is 12 %, hpScale 1).
- **ROM lab** (Scene OFF; `.integration/evidence/dcf2/lab/`): Skarmory (Spikes, Drill Peck) against Caterpie / Bulbasaur / Charmander, Splash only. Turn 1 Spikes, turn 2 Drill Peck KOs the lead, Bulbasaur comes in and "is hurt by SPIKES!" (120 -> 105), turn 3 Skarmory switches out without damaging it. ROM line: **"SKARMORY, that's enough! / Come back!"** (hpScale 0, stored 105). The engine printed "SKARMORY, come back!". The same ROM line for a Whirlwind drag (`BattleScript_SpikesOnTarget`, 152 -> 133).
- **Change.** The `hp` presentation command is marked `switchInSpikes` when its source script is one of the three Spikes scripts (`battleResolutionPresentation.ts`, `SWITCH_IN_SPIKES_SCRIPTS`); `commitCompletedResolutionCommandDisplay` (`factoryRoundBattleOrchestrator.ts`) stores both sides' displayed HP as `hpOnSwitchout` on that command (not when the Spikes damage KOs: `tryfaintmon` never reaches the store, the next switch-in writes it). The switch-in commit keeps its own store for switch-ins that take no Spikes.
- **Paths.** Faint replacement (`SpikesOnFaintedBattler`) and drag (`SpikesOnTarget`): staged ROM battles `dcf2-spikes-replacement-then-switch` and `dcf2-spikes-drag-then-switch`, both match the ROM (0 diff points) and now print the ROM's line. Baton Pass (`SpikesOnAttacker`): the sid3 lab `sid3-bp-lefto-off` carries the marked hp command (the other hp commands are not marked). A Baton Pass send-in under White Herb jumps to `BattleScript_WhiteHerbEnd2` and never stores (the existing note in `battleScriptSwitchinOpcode.ts`); the ledger is presentation-only so the rules are unchanged.
- **Battle intro** (battle_main.c:3421-3422 stores both sides' battle-start HP): the engine's absent value is the foe's max HP, i.e. the full HP of a Factory lead; pic9's ROM receipt (ELEKID 26 / 138 against the stored 138, "good! Come back!") is that case. Nothing to change.
- **Test** `tests/dcf2HpOnSwitchoutSpikes.test.ts` (3, fixture `tests/fixtures/dcf2-spikes-switchout-rom.json` = the ROM read-back and the ROM's line): the replacement and drag lines (fail without the change: "SKARMORY, come back!") and the marked Baton Pass hp command.
- **Reachability.** A player who leaves a Spikes layer, KOs or drags a foe, and then switches out before damaging the newcomer: the line differs (the engine reads the Spikes damage as damage dealt, so "come back!" or "OK! Come back!" where the ROM prints "that's enough!"). Ordinary play reaches it (Spikes is in the Factory pool). Presentation text only: no rules, no RNG.
- **Out of scope** (kept off this branch): D2 (aif2), D3.

## Gates

Census doc / gate6 manifest regenerated (the pinned recovered-site line moved 3012 -> 3040 in `tools/report/ability-item-parity-census.ts`); the generated docs were byte-identical.
