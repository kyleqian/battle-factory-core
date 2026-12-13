# tbd1: trap residual after a message print (the Dig / Fly charge turn)

Finding (docs/fcs1-synthetic-catcher.md "t9856 b6", fcs4): after a Dig charge turn that ends in "hurt by BIND!" the ROM's next turn starts +8 / +14 / +19 frames later than the engine.
Cause and fix are presentation timing only; no rule, damage, RNG or event order changed.

## Source rule

`BattleScript_WrapTurnDmg` runs at the end turn after MoveEnd, End2 and the turn-end script rows (`TURN_TRAP_AFTER_PRINT_LEAD_ROWS` = 10 rows before its `playanimation` / `Pausex20` and the "is hurt by" print).
The engine already counted those 10 rows in three places: Scene ON's TURN_TRAP animation command (`turnTrapAfterPrintLeadRows`), the tail of an hp bar that precedes the tick, and nowhere else. It missed them when the residual print directly follows a **message** and no TURN_TRAP animation is presented:

- Scene OFF (`HITMARKER_NO_ANIMATIONS`: `Cmd_playanimation` takes `BattleScript_Pausex20`, 32 frames, no animation receipt): `heldItemEffectOffHoldFrames` has `WSH1_OFF_HOLD_LEAD[B_ANIM_TURN_TRAP] = 0` and no hp bar in front.
- Scene ON with a hidden semi-invulnerable trapped battler (the dug / flying mon): no TURN_TRAP receipt is shown.

Cases: the charge print ("X dug a hole!" / "flew up high!"), the Dig / Fly hit-turn result print, and the print of the trapping move itself ("squeezed by" / "was squeezed"), each followed only by MoveEnd sprite-visibility receipts. The OFF charge print needs one more row (11): `BattleScriptFirstChargingTurn` adds `return; setsemiinvulnerablebit; goto MoveEnd` rows before MoveEnd.

## Fix (`src/engine/battleResolutionPresentation.ts`)

- `messageBeforeTurnTrapTick(events, index)`: the message the tick directly follows (skipping MoveEnd visibility receipts and status icons), else null.
- Scene OFF: the TURN_TRAP hold (`heldItemHold`) adds `TURN_TRAP_AFTER_PRINT_LEAD_ROWS` (+ `TURN_TRAP_OFF_AFTER_CHARGE_PRINT_EXTRA_ROWS` = 1 after the charge script's print).
- Scene ON, no animation receipt: a draw-nothing `move-animation` with `actionTransition: true` (it leaves the dug battler's hide alone; `timingPause` alone un-hid the sprite, found by the compare traces) and `minimumFrames` = 10.

## Labs (`tools/battle-lab/tbd1-*.json`, both scenes, overrides.parties, 3 mons a side)

`bind-dig`, `wrap-dig`, `firespin-dig`, `bind-fly`, `bind-digneu` (trap + Dig / Fly; digneu = neutral Dig hit), controls `bind-tackle` (the same residual on a plain move turn) and `nobind-dig` (Dig without a trap), `bind-afterprint` (wrap print -> residual). The hand-written damage differs from the ROM at later hits (DAMAGE lines), so only turn 1 and the hit turn up to the first differing hit are timing evidence.

Residual gap, engine minus ROM, from the preceding print (labCompare print rows):

| row | OFF before -> after | ON before -> after |
|---|---|---|
| charge print -> residual (bind / wrap / firespin / digneu / fly) | -11 .. 0 | -10 .. 0 |
| Dig hit-turn result print -> residual | -10 -> 0 | 0 -> 0 |
| wrap print -> residual (bind-afterprint) | -10 -> 0 | 0 -> 0 |
| control bind-tackle residual | 0 -> 0 | 0 -> 0 |
| control nobind-dig | no residual rows | no residual rows |

The next turn's first print: -7 / -8 before, about 0 after (the fcs4 +8 / +14 / +19 growth was the charge turn's -10 plus the hit turn's -10).
Absolute turn-1 residual print (engine - ROM) after: 0 for bind-dig / wrap-dig / firespin-dig / fly OFF; fly ON +3 and digneu -1 (carried from their own preceding print, a pre-existing charge-print offset / 1 hp damage difference).

ROM gaps pinned by `tests/tbd1TrapResidualAfterCharge.test.ts` (command starts; 12 of 15 fail without the fix, the 3 that pass are the controls and the ON hit turn): OFF charge print -> residual 129 (Dig / Wrap / Fire Spin), 132 (Fly), 130 (digneu); ON 103 / 106 / 104 (the ON charge print starts 8 frames before its ROM print row, print-to-print 95 / 98); hit-turn result -> residual 132 OFF / 165 ON; wrap print -> residual 153 OFF; control bind-tackle 170 OFF / 214 ON.

## Compare traces (`tools/compare/traces/tbd1-{bind-dig,bind-fly,bind-tackle}-{on,off}.json`, oracleProfile explicit, 255-capture windows from the charge print through the residual and its hp bar)

Pixel-matched captures of 255, before -> after: bind-dig OFF 152 -> 211, ON 161 -> 217; bind-fly OFF 186 -> 236, ON 147 -> 186; control bind-tackle OFF 165 -> 165, ON 160 -> 160 (unchanged). The remaining differing captures are the hp number / bar after the residual (the lab's damage), the OFF charge print's sprite-visibility edge (485..490 / 405..410) and fly ON's +3 charge print: all present before the fix.

## Gates

- Tier-1: tbd1 (15), wfb2, hpf5, rcp3, trp1 and `parityMacRoundReplayFixtures` (18) green: 77 tests.
- wfb2-{nve,se,neutral}-{on,off} and trp1-{bind,wrap,firespin}-{opp,player}-{on,off} compare traces: `compare:differential --base 8567faf91`, 1,542 captures byte-identical across 18 traces.
- Census 0..199 both scenes (`lsd194Census.sh`, base 8567faf91 vs the fix, `rst197CensusDelta.py --digest`): flat events identical 200 / 200 in both scenes; ON: 200 battles identical, 0 changed commands (63,877); OFF: 17 battles with changed commands, all the TURN_TRAP hold `move-animation` +10 frames (30 -> 40, 35 -> 45, 34 -> 44; the battles with a trap residual after a message), command type sequences identical. `.integration/evidence/tbd1/census-*.txt`.
- Importer set of `battleResolutionPresentation.ts` (37 batches): two failing pins, both re-pinned: `tests/etk3EndTurnWinTail.test.ts` etk3-wrap15s0-off gap 50 -> 58 (that file's own note gives the ROM lab's gap as 58: the engine's press phase now equals the ROM's) and `tests/lbrd.test.ts` WIN_TWO_SEED 10 -> 2 (a scan of 0..20; 2, 14 and 17 pass every Scene OFF case, the soak deal moved with the OFF timing).
- `npm run typecheck`: no errors.

## Left

The hand-written Dig damage differs from the ROM at later hits, so a damage-matched ROM lab of the whole Dig turn pair (and Fire Spin's neutral hit rows) is not measured; the fly ON charge print is +3 on its own (not this step).
