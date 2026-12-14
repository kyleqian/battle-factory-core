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

# tbd2: the weather loop in front of a trap tick, and the poison / burn tick in front of a locked turn

Two more presentation-timing gaps from t9856 (fcs5). No rule, damage, RNG or event order changed. Labs `tools/battle-lab/tbd2-*.json` (generator `tbd2_gen.py`, overrides.parties, 3 mons a side, both scenes).

## (a) "X is hurt by BIND!" after "The sandstorm rages."

Source rule: `BattleScript_DamagingWeatherLoop` visits both battlers; an undamaged iteration is 6 rows, a hit adds the hp bar. The wrap tick follows the loop, but the engine only counted the loop when an hp bar preceded the tick. Scene OFF event order is message / animation (DamagingWeatherContinues) -> message (WrapTurnDmg), or hp-change (DamagingWeatherLoop) -> message (WrapTurnDmg). The loop order is `[firstActor, 1 - firstActor]` taken from the first message's `actionSnapshot.attacker` (`beforeRules.battlerByTurnOrder` is only the turn-start default).

Fix: `turnTrapWeatherLoopTailRows` (`battleResolutionPresentation.ts`): after a hit, 6 rows per battler still to visit (Scene OFF only; ON already exact); with no hit, 6 rows per battler plus 7 rows (OFF) / 2 rows (ON) (`TURN_TRAP_NO_WEATHER_HIT_{OFF,ON}_EXTRA_ROWS`). Added to the OFF TURN_TRAP hold and to the ON trap lead.

Engine minus ROM, before -> after (frames, from the weather print): imm OFF -19 -> 0 (turns 1 and 2, ROM gap 138), imm ON -14 -> 0 (ROM 338), ty (hit by the foe, wrap print) OFF -6 -> 0 (ROM 297), mach / rock OFF offset 1 -> 0. Unchanged: ty ON, mach ON, rock ON, rain-bind both scenes (its own damage-differs offsets), the controls. Pinned by `tests/tbd2WeatherTrap.test.ts` (7 cases).

## (b) Poison / burn tick, then a no-menu locked turn (the Dig / Fly charge turn)

Source rule: after an end turn that ends on the poison / burn tick (`BattleScript_PoisonTurnDmg` / `BattleScript_BurnTurnDmg`), a Scene OFF locked turn whose foe moves first started 2 rows late in the engine. The locker-first turn and Scene ON are exact; the charge print -> tick gap was already exact; controls with a menu next (psn-tackle / brn-tackle) are unchanged.

Fix: `LOCKED_TURN_FOE_FIRST_AFTER_STATUS_TICK_OFF_TRIM_ROWS` = 2 in `lockedTurnPrintLead` (`endsInStatusTick(previous)`; the lead command disappears, so the next print key is 1.0). Engine minus ROM, tick -> next print: +2 in all 8 foe-first cases (psn / brn / pp, dig / fly / sb, turns 1 and 3) -> 0. Pinned by `tests/tbd2StatusTickLockedTurn.test.ts` (ROM gaps psn-dig 117, psn-fly 121, brn-dig 124, brn-fly 132, psn-sb 121, control psn-sb-lf 130).

The t9856 b5 "-6" (menu -> SE_EFFECTIVE) is not fully reproduced by the labs: they show the +2 component only.

## Compare traces (`tools/compare/traces/tbd2-*.json`, oracleProfile explicit, 255 captures)

Matched captures before -> after: sand-bind-imm OFF 183 -> 244, ON 130 -> 244 (the 11 left are the hp bar), sand-bind-ty OFF 141 -> 194, psn-dig OFF 180 -> 186 (the rest is the lab's damage / hp bar and the pre-existing +1 charge print).

## Gates

- Tier-1: tbd2 (2 files), tbd1, wfb2, hpf5, rcp3, trp1, etk2, etk3, lbrd and `parityMacRoundReplayFixtures` pass; lbrd not re-pinned.
- Census 0..199 both scenes (base d7d94e063 vs the fix, `rst197CensusDelta.py --digest`): flat events identical 200 / 200 in both; ON 198 identical / 2 changed battles, OFF 196 / 4 (the TURN_TRAP hold lengthened where a weather tick precedes a trap, seeds 36, 90, 134, 196), type sequences unchanged 0. `.integration/evidence/tbd2/census-*`.
- Importer set of `battleResolutionPresentation.ts`: 920 files in 37 batches, 0 failed.
- `npm run typecheck`: no errors.

## Left

Scene ON poison tick on a charge turn is +3 late (charge print -> tick 96 vs 99 in psn-dig-on); the wrap tick -> foe-first print after a Bind-missed print is +4 in tbd1-bind-dig-off; the OFF charge print +1 is pre-existing.
