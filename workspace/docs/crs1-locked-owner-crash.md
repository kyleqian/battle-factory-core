# crs1: retained locked-action owner crash

Engine exception `FactoryRoundOrchestratorError: retained locked action owner does not match the intervening command`, thrown from `beginCommandResolution` in `src/engine/factoryRoundBattleOrchestrator.ts`.

## Repro

Found by the frame catcher: seed 27714, `--scene on --policy full --start-streak 14`, engine frame 29674, while the foe PARASECT was in a Dig loop.

Scene OFF is not immune. At the pre-fix commit (16ebaee8c), 960 `full`-policy runs (seeds 27700-27859, Scene ON/OFF, streaks 0/14/28) threw four times, always this error: 27714 ON s14, 27767 ON s14, 27767 OFF s14, 27814 OFF s28. The two scenes play different random games from the same seed, so the earlier observation that OFF was clean came from a different game.

Reduced shape: the foe holds a two-turn or recharge lock (Dig, Fly, recharge). The player opens the fight menu and then either
1. picks a move the ROM refuses at selection (Disable, Taunt, Imprison, Choice; the rejection message appears and the menu returns), then picks a legal move, or
2. swaps two moves with SELECT, then picks a move.

## Cause

The orchestrator retains the foe's locked-action resolution across the player's command and reclaims it after the move is submitted. Ownership is checked by identity: `retained.resolution.pendingBattle === state.battle`, plus request id, side, battler and kernel lock identity.

Two command-phase operations replace `state.battle` with a new object without touching the foe's lock:
- `refuseFactoryCommandMove` (dcf1 D5) builds a new BattleState because the refusal writes `gCurrentMove` / `gLastUsedItem` (`selectionRefusalGlobals`: Disable, Taunt, Imprison, Choice). Torment and no-PP write neither.
- `switchFactoryCommandMoves` (msw1, SELECT) also replaces `state.battle`.

The retained owner still pointed at the old object, so the identity check failed and the engine threw.

ROM: `HandleInputChooseMove` (battle_controller_player.c:471; A at :481, SELECT at :599) and `HandleTurnActionSelectionState`, `B_ACTION_USE_MOVE` (battle_main.c:4359-4403; `TrySetCantSelectMoveBattleScript` at :4382, `stateIdAfterSelScript = STATE_WAIT_ACTION_CHOSEN`) return to the move selection. The write to `gCurrentMove` comes from battle_util.c:976-1080 (Disable :986, Taunt :1016, Imprison :1031, Choice :1053). `gLockedMoves` is written only in battle_script_commands.c (2572, 2607, 2731, 2859, 7124, 8552), and the foe's lock lives in `gBattleMons[foe].status2` and `gLockedMoves[foe]`. Selection never touches it, so the lock must survive. The ROM has no "owner" concept; the owner is a presentation-layer retention.

Reachable by a real player: yes. It needs only the same button presses, namely a refused move or a SELECT swap on the turn the foe is mid-lock.

## Fix

`rebindRetainedLockedActionOwner` in `src/engine/factoryRoundBattleOrchestrator.ts`. When the command layer replaces the battle (refusal or move swap), the retained owner is rebound to the new battle (`pendingBattle`, `pendingBoundary`) only if it was bound to the old one. Every other identity check stays, so the assertion is unchanged. It only fires when the battle really diverges from the retained one.

## Proof

Tier-1 tests in `tests/factoryRoundBattleOrchestrator.test.ts`, both fail without the fix:
- refused move selection with Disable writing `gCurrentMove`;
- SELECT move swap at the fight menu.

| Check | Result |
| --- | --- |
| census 0..199, Scene ON and OFF, vs `census-m1` | flat events identical 200/200 both; segmentation identical 200/200; 0 type-sequence changes; 0 changed commands (63813 ON, 62478 OFF); byte-identical shards, exit 0 |
| `npm run soak -- --policy winning --seeds 0:60 --parallel 3` | OK 60, CRASH 0, HANG 0 |
| frame catcher, fix export, Scene ON, `full`, streak 14 | t27714 gameplay identical 126/126 menus, sound 0, picture 114; t27764 115/115, sound 0, picture 636; t27767 32/32, sound 0, picture 88 |
| sibling scan, fix, 960 runs | 0 exceptions of any type (base: 4, all this error) |
| importers gate | PASS, 707 files, 29 batches |
| `npm run test:gate` | 361 files, 2852 tests pass |
| `npm run typecheck` | 0 errors |
| `npm run build` | OK |
