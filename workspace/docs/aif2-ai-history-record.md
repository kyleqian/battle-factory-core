# aif2: the player's last move enters the AI history only on turns that run the move chooser

Scope: Factory trainer AI (singles), both scenes. Source: audit finding D2.

## The ROM behaviour

`BATTLE_HISTORY->usedMoves[target]` is the AI's memory of the player's moves. It has one writer in singles:

- `RecordLastUsedMoveByTarget` (`battle_ai_script_commands.c:618-633`) stores `gLastMoves[target]` in the first empty slot (it stops at a match, so a move is stored once, and the 4th slot is the last).
- Its only caller is `ChooseMoveOrAction_Singles` (`:403`), which `BattleAI_ChooseMoveOrAction` reaches only from `OpponentHandleChooseMove` (`battle_controller_opponent.c:1551-1567`).

Turns on which the chooser does not run, so nothing is recorded:

| Turn | Why the chooser is skipped |
|---|---|
| The AI switches | `OpponentHandleChooseAction` runs `AI_TrySwitchOrUseItem` only (`battle_controller_opponent.c:1540-1544`); a switch ends the action selection, no `ChooseMove` request follows |
| Every foe move is unusable (Struggle) | `AreAllMovesUnusable()` (`battle_main.c:4184-4190`) leaves action selection without `BtlController_EmitChooseMove` |
| The foe is Encored | `encoredMove != 0` (`battle_main.c:4191-4197`) does the same |

`gLastMoves[player]` is overwritten every turn, so a move the player used on one of those turns is simply lost to the history. It is not "recorded late".

Readers of that history: `if_has_move` / `if_doesnt_have_move` / `if_has_move_with_effect` with `AI_TARGET` at `battle_ai_scripts.s:779-780, 1345, 1419, 1903-1904, 2187, 2198, 2535-2536`. The lab reader is `AI_CV_ChargeUpMove` (`:2184-2194`): Protect in the target's history gives -2 to a charge-up move (Solar Beam, Sky Attack, ...).

## What the engine did

`submitLiveFactoryAiDecision` called `syncFactoryAiBattleHistory` before it ran the switch policy, and that sync recorded `rulesContext.moveHistory.lastMoves[0]` unconditionally. So every turn (AI switch, forced Struggle, Encore) added the player's move.

## The change

`src/engine/factoryAiLiveDriver.ts`:

- The record step is now `recordFactoryAiLastTargetMove`, and `syncFactoryAiBattleHistory(history, rules, { recordTargetMove })` runs it unless `recordTargetMove === false`. The default stays true, so the other callers of the sync are unchanged.
- `submitLiveFactoryAiDecision` evaluates the switch policy first, then syncs with `recordTargetMove: switchPolicy.selectedPartyIndex === null && !battlerMoveSelectionIsForced(rules, 1)`. The clears, the known abilities/items and the party-index bookkeeping still run on every turn (they are not part of `ChooseMoveOrAction_Singles`).
- The phases ("switch", "forced-move", "move"), the draws and the submissions are unchanged.

No new quoted-string site was added, so `docs/ability-item-parity-census.md` regenerates byte-identical; `docs/gate6-coverage-manifest.{json,md}` were regenerated (the only change is the new Tier-1 test listed under `STATUS3_PERISH_SONG`).

Not mine and unchanged: the `ai-v1` random replay player in `tools/integration/romReplayPlayers.ts:212` has the same record-before-switch order. It is a measurement tool, not the engine path; it needs the same `recordTargetMove` argument if its history must match.

## ROM receipts

Mechanic Lab, scene OFF (`:8014`), `overrides.parties`. Player Smeargle L50 [Encore, Protect, Tackle, Tackle] (Encore/control) or Exploud L50 (Soundproof, unaffected by its own Perish Song) [Perish Song, Protect, Tackle, Tackle]; foe Jolteon L50 [Splash x3, Solar Beam]. The three Splash slots keep every slot at 100 (a damaging slot would take the `AI_TryToFaint` -1 for "not the most powerful move"), so `AI_CV_ChargeUpMove` is the only score that moves. Snapshots are taken at action-menu exit (the chooser runs a few frames after the menu opens). Draw counts are from the turn-number draw (turn number 1, then the policy: 4 simulatedRNG, 1 roll, 1 tie = 6 here).

Encore route (seed 1; the player Encores the foe into Splash on T2, then Protects on T3):

| Turn | Player's last move | ROM history | Foe action | Draws |
|---|---|---|---|---|
| T2-T6 | Encore, Protect, Tackle x3 | `[]` | Encored Splash (forced) | 1 each |
| T7 (Encore over) | Tackle | `[Tackle]` | scores 100 100 100 100, Splash | 6, final rng 1327045584 |

Seed 4, T5: history `[Tackle]`, scores 100 x4, **Solar Beam chosen**, final rng 719800248.

AI-switch route (Perish Song; the foe switches when its timer reaches 0):

| Turn | Player's last move | ROM history | Foe action | Draws |
|---|---|---|---|---|
| T2 | Perish Song | `[Perish Song]` | scores 100 x4 | 6 |
| T3 | Tackle | `[Perish Song, Tackle]` | scores 100 x4 | 6 |
| T4 | Protect | unchanged | AI switch | 1 |
| T5 | Tackle | `[Perish Song, Tackle]` | scores 100 x4, Splash | 6, final rng 1920291958 |

Seed 2, T5: same history, scores 100 x4, **Solar Beam chosen**, final rng 1857269776.

Control (no Encore, no switch, seed 1):

| Turn | History | Scores | Draws |
|---|---|---|---|
| T2 | `[Tackle]` | 100 100 100 100 | 6 |
| T3 (after Protect) | `[Tackle, Protect]` | 100 100 100 **98** | 6, final rng 724352597 |

### Engine before and after (same seed, same stats, rng at the turn-number draw)

The rng endpoint is identical before and after (the tie roll is one draw at modulus 3 or 4), so the scores, the tie modulus and the chosen slot are what show the difference.

| Decision | Pre-fix history | Pre-fix scores / tie modulus / chosen | Fixed history | Fixed scores / tie modulus / chosen | ROM |
|---|---|---|---|---|---|
| encore s1 T7 | `[Encore, Protect, Tackle]` | 100 100 100 98 / 3 / slot 2 | `[Tackle]` | 100 x4 / 4 / slot 1 (Splash) | Splash |
| encore s4 T5 | `[Encore, Protect, Tackle]` | 100 100 100 98 / 3 / slot 0 | `[Tackle]` | 100 x4 / 4 / slot 3 (Solar Beam) | Solar Beam |
| perish s1 T5 | `[Perish Song, Tackle, Protect]` | 100 100 100 98 / 3 / slot 0 | `[Perish Song, Tackle]` | 100 x4 / 4 | Splash |
| perish s2 T5 | `[Perish Song, Tackle, Protect]` | 100 100 100 98 / 3 / slot 1 | `[Perish Song, Tackle]` | 100 x4 / 4 / slot 3 (Solar Beam) | Solar Beam |

Before the fix, the engine could never pick Solar Beam on those turns, and the ROM did (s4, s2).

## Tests

`tests/aif2AiHistoryRecord.test.ts` (Tier-1):

- Driver-level, through `submitLiveFactoryAiDecision`: the control records Protect and scores 98; Encore forced turns (Protect, Splash, Tackle as the last move) leave the history empty and the next chooser turn has `[Tackle]`, scores 100 x4, modulus 4; an all-PP-0 Struggle turn records nothing; a Perish Song AI switch turn does not record Protect and the next chooser turn scores Solar Beam 100.
- Sync-level: `recordTargetMove` defaults to recording, `false` leaves the history alone.
- The five ROM decisions above (scores, 5 engine draws = the ROM's 6 minus the turn-number draw, final rng, tie modulus, chosen move).

Without the fix the Encore, Struggle and switch tests fail (history `[182]`, `[182]`, `[195, 33, 182]`). `tests/factoryAiR13dEvidence.test.ts` had one case that pinned the old behaviour (Protect recorded on an AI switch turn); it now expects the ROM's empty history.

## Reachability in ordinary play

Measured on census seeds 0..99, scene OFF, with a throwaway instrument in the driver (not committed): 1922 foe decisions in 100 battles.

| Turn type | Count | Of which the old code would have recorded a new move |
|---|---|---|
| move chooser | 1877 | n/a |
| AI switch | 7 | 4 |
| forced (Struggle / Encore) | 38 | 1 |

Those 5 turns left the history different at 6 later chooser decisions, in 3 of the 100 battles (the history carried an extra entry; in one battle it held 4 entries early, so a later move was not recorded). No decision in those battles changed its output: the census events are identical.

Ingredients, from the 850 Factory sets: Encore is on 7, Perish Song on 4, Protect or Detect on 45 (the lab reader, `AI_CV_ChargeUpMove`, also needs a charge-up move on the foe). The effect needs three things at once: an AI switch / Encore / Struggle turn, a player move on that turn that the player has not shown before, and a later history read whose score or tie set depends on that move. All three together are rare, which matches 0 changed battles in the 400 census runs (200 seeds x 2 scenes). The ROM differs in the lab-built positions above; ordinary random play rarely reaches one that matters.

## Census (seeds 0..199, both scenes)

`LSD194_CENSUS_JOBS=2 LSD194_SPLIT=4 LSD194_SHARDS="0 1"`, arms `f612a77e1:on` / `f612a77e1:off`, compared with `rst197CensusDelta.py --digest` to `census-m0/{on,off}-3bef207b8`:

| Scene | Flat events | Segmentation | Command identity | Byte-identical shards |
|---|---|---|---|---|
| ON | 200/200 identical | 200/200 | 200 identical / 0 changed (63877 commands) | 2/2 |
| OFF | 200/200 identical | 200/200 | 200 identical / 0 changed (62478 commands) | 2/2 |

No battle changed, so there is nothing to explain per battle. The reachability numbers above say why.
