# tbd1: trap residual after a message print (the Dig / Fly charge turn)

Finding (docs/archive/fcs1-synthetic-catcher-2026-12-13-to-15.md "t9856 b6", fcs4): after a Dig charge turn that ends in "hurt by BIND!" the ROM's next turn starts +8 / +14 / +19 frames later than the engine.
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

# tbd3: the tbd2 leftovers (poison / burn tick on a charge turn, Fly charge print, wrap tick -> foe-first print)

Presentation timing only; no rule, damage, RNG or event order changed. Labs: the existing `tools/battle-lab/tbd1-*` / `tbd2-*` (overrides.parties, 3 mons a side), measured with `labCompare.sh` (print rows) before and after.

## (a) Scene ON: the poison / burn tick after the player's Dig / Fly charge print was +3 late

Source rule: the 3 hold rows after the player's charge print (`CHARGE_TURN_PLAYER_AFTER_ACTION_HOLD_ROWS`, dgt1) are absent in the ROM when the next message is the poison / burn tick that ends the turn (`BattleScript_PoisonTurnDmg` / `BurnTurnDmg`; the weather tick already had the same exemption, mix3). Unlike the weather tick, the locked turn behind a status tick also starts 3 rows earlier (print -> next print unchanged), so no handoff rows come back. `nextMessageIsStatusTick`.

Charge print -> tick print, ROM / engine before / after: psn-dig 96 / 99 / 96, brn-dig 96 / 99 / 96, pp-dig 96 / 99 / 96, psn-fly 97 / 100 / 97, brn-fly 97 / 100 / 97; tick -> next print (117 / 124 / 121 / 121 / 132) exact before and after; control tbd2-psn-sb-on 103 unchanged. Pinned by `tests/tbd3ChargeTickOn.test.ts`.

## (c) Scene ON: the Fly charge print after another action was +3 late (it did NOT share (a)'s cause)

Source rule: the 8-row lead before the player's charge print (`CHARGE_TURN_PLAYER_AFTER_ACTION_LEAD_ROWS`) was fitted on Dig, whose opener (`STRINGID_EMPTYSTRING3`) is instruction execution 10; the glyph row sits E rows after the effect script's start, so Fly (E = 7) opens 3 rows earlier and Sky Attack / Razor Wind / Skull Bash (E = 6) 4 rows. The lead becomes 8 - (10 - E) and the hold after the glyph carries the rows (`chargeAfterActionOpenerShortfall`), so everything after the glyph stays where it was (SE rows, the next action). Where the hold does not apply (the status tick: see (a); a wrap tick) the rows are not carried; with the weather-tick handoff they come back through `playerChargeTickHandoffRows`. Player only: the foe's charge print has no ROM lab for E < 10 (the census showed the foe's Fly prints moving, so the shortfall was restricted to attacker 0).

Charge print engine - ROM: tbd1-bind-fly-on +3 -> 0, tbd2-psn-fly-on +4 -> +1, tbd2-brn-fly-on +4 -> +1 (the remaining +1 is the old constant of those labs), chg5-skyattack-foefirst-wg-on +6 -> +2 (the next print +3 unchanged). Dig labs (chg4-dig-lightscreen-on 15 / 15 exact, tbd2-psn-dig-on, tbd1-bind-dig-on) and the Solar Beam control tbd2-psn-sb-on unchanged. tbd1-bind-fly-on's wrap tick is now exact too (+3 -> 0). The command-start pins moved with the lead: `tests/tbd1TrapResidualAfterCharge.test.ts` bind-fly-on 106 -> 103 (print-to-print unchanged 98), `tests/tbd3ChargeTickOn.test.ts` fly cases use lead 5. chg5-skullbash-foefirst-wg-on is a lab with 7 missing SE rows (a separate, existing mismatch); its print moved 4 rows earlier.

## (b) Scene OFF: the foe-first print behind the wrap tick was +4 late

Source rule: after the wrap tick (`BattleScript_WrapTurnDmg`, its hp bar) the no-menu locked turn's foe-first print (the Bind / Wrap that the Dig / Fly misses) opens 4 rows after the ROM's: `LOCKED_TURN_FOE_FIRST_AFTER_WRAP_TICK_OFF_TRIM_ROWS` = 4 in `lockedTurnPrintLead` (the same place as tbd2's status-tick trim).

Tick print -> foe's print, ROM / engine before / after: bind-dig-off 126 / 130 / 126, wrap-dig-off 126 / 130 / 126, bind-fly-off 128 / 132 / 128, bind-digneu-off 123 / 127 / 123 (the 4 following prints exact; digneu keeps its carried -1). Pinned by `tests/tbd3WrapTickLockedTurnOff.test.ts`. Not matched: tbd1-firespin-dig-off (ROM 139, engine 135 -> 131): its tick -> print gap is 13 rows longer than the Bind / Wrap labs' in the ROM against 5 in the engine (a longer tick text / hp bar of that lab), an existing -8 that the +4 had been hiding as -4; that lab was already misaligned later (exact 0).

## Measured, not fixed

- Scene ON, the same wrap tick -> foe-first print behind a hidden (Dig / Fly) battler is -3 early (tbd1-bind-dig-on 126 / 123, bind-fly-on 128 / 125); it is the same in Dig and Fly, unchanged by this step.
- The OFF charge print is +1 (pre-existing).

## Gates

- Tier-1: tbd1, tbd2 (2 files), tbd3 (2 files), wfb2, hpf5, rcp3, trp1, etk2, etk3, lbrd, parityMacRoundReplayFixtures and the charge pins (chg4, chg5, dgs1, dgt1, dig5b, dvd1, nve1, t13b, ttb1, lnd1): green.
- Census 0..199 both scenes (base 72d92bd55 vs the fix, `rst197CensusDelta.py --digest`): flat events identical 200 / 200 in both scenes. ON: 199 battles identical / 1 changed (seed 72: a poison tick after the player's charge print, hold -3), type sequences unchanged; OFF: 199 identical commands, 1 battle with a type-sequence change (seed 50: a locked-turn lead of <= 4 rows becomes 0 and its `move-animation` disappears). `.integration/evidence/tbd3/`.

# tbd3b: the two cells tbd3 made worse (score9 tbd3 584116c1a vs m1214 72d92bd55)

Both were single windows; neither was (a) / (c) over-applying.

## T2M ON +64 (seed 4963, res21): an unintended constant change in (b), fixed

`32f8d4b21` (tbd3 (b), Scene OFF) set `DIG_STRIKE_AFTER_LEECH_SEED_TRIM_ROWS` from 4 to 0 by mistake. That constant is dig3's lab-exact Leech Seed trim of the Dig strike behind the foe's first print (ON 4, `_SCENE_OFF` 3; T2M s4963 d21 is dig3's own window: strike SE #141 +1 -> +5). `tests/dig3DigStrikeFoeFirstLead.test.ts` was red on the tbd3 tip (1906 against 1902). Restored in `7d9af7ced`; the window is back to its m1214 mass (11).

## T2G ON +16 (seed 3356, res4): (a) and (c) are right; a hidden -12 sat behind the old +4

The window: the foe's Dragon Dance, the player's Dive charge print (shortfall 1, rule (c)), the foe's poison tick (rule (a)), the player's Leftovers heal, then a foe-first locked Dive turn (the foe's Rest). m1214 had the 6 tick SEs at +4 and every later row at -6; tbd3 moved the tick to 0 (correct: ROM labs `tbd3b-psn-dive-on` / `-lefty-on` show Dive's charge and tick prints at the same +1 old constant as the Fly and Dig labs) and left the later rows at -10, so the 5-SE Leftovers trio, the Rest SE and every later row grew in |offset|. The -10 was already in m1214 (hidden by the +4).

Source of the -10: the Leftovers heal of a hidden (Dive) holder has no HELD_ITEM_EFFECT animation event, and its print directly behind the tick's `DoTurnDmg` bar opens 12 rows after the engine's command. ROM lab `tbd3b-dd-dive-psnfoe-bd-lefty-on` (Cloyster Belly Drum to be below max HP, Leftovers, Toxic on a Gyarados that Dragon Dances, then Dive; 3 complete mons per side, Scene ON): tick print 3786 exact, heal print ROM 3985 / engine 3973 (-12), the next turn's prints -10. Same with a level 45 foe (heal print ROM 3983 / ENG 3971 -> 197 rows after the tick). After the fix: tick +0, heal print +0 in both labs, the next turn +2 (the remaining 2 rows are the hidden heal's own hp bar -> turn end, left as is). Rule: `itemHealPrintAfterPoisonTickNoAnimationRows` (`ITEM_HEAL_PRINT_AFTER_POISON_TICK_NO_ANIMATION_ROWS` = 12, Scene ON, `ItemHealHP_Ret` print whose previous event is a poison / Toxic `DoTurnDmg` hp-change); it deliberately leaves `itemHealPrintAfterMissNoAnimationRows` (and its `endsInItemHealAfterMissNoAnimation` pre-pass handoff) alone. Pinned by `tests/tbd3bHiddenLeftoversAfterPoisonTick.test.ts` (tick print -> heal print 199 / 197 rows; 187 / 185 without the rule).

Effect on the T2G window (score9 tbd3b): the Rest SE and the Leftovers trio go from -10 to +2, but the strike turn's SEs go from -3 to +9, so the window mass stays 84 (m1214 68): a third offset, +7 between the Rest turn's Leftovers and the Dive strike turn (the foe asleep from Rest; no lab of it staged: the foe's Rest needs an AI-chosen move), was cancelling the -12 in m1214 and tbd3. The cell is still +16 against m1214 in this one window; the rule above is lab-exact in its own right and moves no other cell.

## Measured, not fixed

- T2G s3356 res4 after this step: Rest +2, Leftovers trio +2, strike turn +9 (see above); the +7 between the Rest turn's end and the strike turn is unlabbed.
- A tick -> next-SE gap that is 7 to 16 rows short in the engine exists in 12 other windows of the tbd3 and m1214 runs (t2c s255 / s2775 / s8772 / s9880 x3, t2d s9234, t2e s7939, t2f s1850, t2i s5146 x2: next SE offset -7 .. -16 behind a poison tick at 0 / +1); unchanged by tbd3 and not part of this step.
- After the hidden Leftovers print the next turn is +2 (lab above).

## tbd3b results and gates

score9 `tbd3b` (last src commit 63741a489) against `m1214`: tuning corpora ON 37,900 vs 37,987 (-87; tbd3 alone was -23), OFF 6,510 vs 6,510 (+0); 0 missing / 0 extra in every cell. The only cell worse than m1214 is T2G ON +16 (3,076 vs 3,060), the unlabbed +7 strike-turn offset above (brief item 3: an old offset hiding behind another; no ROM lab proves the +7, so nothing was forced). T2M ON is back to +0 (2,345 vs 2,345). T2L -41, T2S -60.

Gates: Tier-1 set (tbd1 / tbd2 / tbd3 / wfb2 / hpf5 / rcp3 / trp1 / etk2 / etk3 / lbrd / chg4 / chg5 + new tbd3b test) 16 files / 142 tests green; parityMacRoundReplayFixtures 18/18; `npm run typecheck` clean; `npm run test:gate` 361 files / 2851 tests green. Importers: partial, 25 of 37 batches PASS, 0 failed, not completed in the cap. Census 0..199 Scene ON: not run (time).

# tbd4: the tick -> next-SE shortfall windows (score9 `tbd4a` on 457cbee62)

## (1) The windows, classified

Scene ON scan of the tbd3b run (tick SE 148 -> the next non-tick SE, offset jump 7 .. 16 rows short; the T2G one is +7 long):

| window | tick | next | class |
|---|---|---|---|
| t2c s2775 res2, s9880 res11 / res12, t2i s5146 res1 / res2 (5) | poison / Toxic | TURN_TRAP SE 155, -9 | wrap tick right behind the status tick's bar (rule 1) |
| t2c s9880 res10, s8772 res2 (2) | poison, tick on b0 | TURN_TRAP of the other battler, -14 / -15 | rule 1 (the same -9) plus a small-bar term / cross-battler residual (-5 / -6 left) |
| t2c s255 res10 / res16 | tick after SE 90 | next SE | not labbed (the -16 starts behind a non-tick SE) |
| t2d s9234 res12 | poison on b0 | foe's Ingrain heal (SE 142), -7 | not labbed (Ingrain heal on the other battler, an AI-chosen move) |
| t2e s7939 res24 | tick | next turn's first SE 14, -10 | not labbed (tick, then the turn end) |
| t2f s1850 res3 | tick | faint cry, -12 | not labbed |
| t2g s3356 res4 | poison tick, Leftovers, then the foe's Rest + berry | the player's Dive strike, +7 | rule 2 (Rest turn's Chesto cure -> locked strike print) |

Hidden battler: T2G s3356 (the Dive user) is the only window where the strike's attacker is semi-invulnerable; the others were not checked for it. All 13 were scanned in Scene ON; none moves in OFF except T2C s9880 res12 (OFF cry -10 -> -1, rule 1's OFF half).

## (2) ROM labs (Scene ON and OFF, `mechanicLab` `overrides.parties`, 3 complete mons a side; `tools/battle-lab/tbd4_gen.py`)

- `tbd4-wt-{psn,toxic,brn}-{on,off}` (+ `-l20` variants, `tw-toxic`): Wrap, then a status move; the wrap tick behind the status tick. ROM: the status tick's last SE -> TURN_TRAP SE and (OFF) tick print -> "is hurt by WRAP" print are 9 rows longer than the engine's for poison, burn and Toxic counter 2+, 10 for Toxic's first 1/16 bar (ON gate: the animation also waits for the tick's last SE: lead = max(9, 25 - bar rows), the eti1 shape). `tw-toxic` (Toxic first) has a damage difference and is not timing evidence.
- `tbd4-rest-dive-{on,off}`: foe Rest + Chesto Berry (damaged by a poison tick first), the player's Poison Powder then Dive. ON: Rest, berry SEs and the Dive charge SEs exact (+0 / +1). OFF: the charge print after the berry cure is -6 and the next turn's prints -7 (measured, not fixed).
- `tbd4-sand-rest-dive-{on,off}`: the player's Sandstorm then Rest + Chesto Berry (damaged by the sand), the foe's locked Dive. ON: berry message -> the foe's strike print ROM 130, engine 147 (leadFrames 17); OFF exact.

Labs before / after: the TURN_TRAP SE (ON) and the wrap print (OFF) behind the status tick were -9 (psn, burn, Toxic counter 2+) / -10 (Toxic's first bar) before and are +0 after in all of wt-psn / wt-brn / wt-toxic ON and wt-psn / wt-toxic OFF (labCompare after: ON 41 / 38 / 49 exact SEs, 3 offset each = the first wrap tick's +1, which has no status tick before it; OFF prints 16 exact, 1 offset = the same first wrap print). sand-rest-dive ON: the strike print and its SEs +17 before, +0 after.

## (3) Rules (one commit each, tests in `tests/tbd4StatusTickTurnTrap.test.ts`, both fail without the rule)

1. `8095dbff2` (ON + OFF): the wrap tick (`WrapTurnDmg`'s TURN_TRAP animation, OFF: its print behind the Pausex20) behind a poison / Toxic / burn tick's `DoTurnDmg` bar opens 9 rows after the engine's command (`TURN_TRAP_AFTER_STATUS_TICK_LEAD_ROWS`); ON also `max(9, 25 - bar rows)` (`TURN_TRAP_AFTER_STATUS_TICK_SE_GATE_ROWS`). Source: the `DoTurnDmg` tail (tryfaintmon, checkteamslost, End2), then the end-turn loop's step to the wrap case (battle_util.c `DoBattlerEndTurnEffects`).
2. `457cbee62` (ON): the locked Dive strike's used print right after a Rest turn's Chesto Berry cure (`BattleScript_BerryCureSlpRet`, a MoveEnd item effect whose `removeitem` is the action's last event) keeps no press lead, like the item-heal tail (`endsAtMoveEndSleepCureBerryTail`).

## Measured, not fixed

- OFF: the player's Dive charge print after a foe's Rest + berry cure is -6 (lab `tbd4-rest-dive-off`, ROM 1684 / ENG 1678), the next turn -7.
- Cross-battler status tick -> the other battler's wrap tick keeps about -5 / -6 (T2C s8772 res2, s9880 res10), and the Ingrain heal behind a poison tick -7 (s9234): no lab of either (the Ingrain user is the AI-picked foe).
- ON, labs `tbd4-wt-*`: the first wrap tick (no status tick before it) is +1 in ENG (a separate constant, untouched).

## tbd4 results and gates

score9 run `tbd4a` on 457cbee62 (the last src commit; the run was started on it, the tree was not changed afterwards, so it is the `tbd4` run) against `m1214`: tuning corpora (no T2H) ON 37,622 vs 37,987 (-365), OFF 6,475 vs 6,510 (-35); against `tbd3b`: ON -278 (37,900 -> 37,622), OFF -35 (6,510 -> 6,475); 0 missing / 0 extra in every cell, no cell worse than m1214 (T2G ON 3,020 vs 3,060: the +16 of tbd3b becomes -40; s3356 res4 84 -> 28). Moved cells: T2C ON -152 / OFF -35, T2S -60, T2I -54, T2L -41, T2G -40, T2Q -9, T2F -9. T2H was not scored or probed.

Gates: Tier-1 (tbd1, tbd2 x2, tbd3 x2, tbd3b, tbd4, dig3, wfb2, hpf5, rcp3, trp1, etk2, etk3, lbrd, chg4, chg5, sth1, parityMacRoundReplayFixtures) 20 files / 169 tests green; `npm run typecheck` clean; `npm run test:gate` 361 files / 2851 tests green; importers of `battleResolutionPresentation.ts`: 37 / 37 batches PASS (924 files). Census 0..199 (`.integration/evidence/tbd4/census`, 457cbee62 vs `census-rhd1` 72d92bd55): ON flat events identical 200/200, 196 battles identical / 4 changed, type sequences unchanged; OFF flat events identical 200/200, 197 identical / 2 changed, 1 type-sequence change (the tbd3 locked-turn lead trim, seed 50; the base predates tbd3).

# tbd5: the leftovers of tbd3b / tbd4 / fcs7 (ROM labs `tools/battle-lab/tbd5_gen.py`, evidence under `.integration/evidence/tbd5/`)

Three rules, one commit each, tests in `tests/tbd5HiddenLeftoversAfterEarthquakeMiss.test.ts` (each fails without its rule).

1. `610a867d1` + `a523ef3c7` (fcs7 lead (a); ON, then OFF): a hidden (Dive) holder's Leftovers print after the player's Earthquake / Magnitude own miss (`BattleScript_HitAllWithUndergroundBonusMissed`, whose sprite-visibility receipt carries that label, not MoveEnd's) has no HELD_ITEM_EFFECT animation; the print opens 12 rows after the engine's command (ON: ROM 100 rows from the miss print, engine 88; OFF 133, engine 139: the OFF heal print was +6 until the second commit). Lab `tbd5-lefty-psn-s1-{on,off}` (Machamp Earthquake against Dive Qwilfish + Leftovers, Poison Point poisons the player). Heal print -12 -> 0 (ON), +6 -> 0 (OFF); the poison tick behind it stays -1 / -2 (hp bar length). The engine RNG cannot be matched to the lab's Poison Point roll (`--match-damage` found no seed), so the labs were compared with `--engine-seed 3 / 7` (the engine poisons) on print timings only; ON mass 144 -> 72 (seed 3), 136 -> 64 (seed 7).
2. `fa426d982` (tbd4 lead (c); OFF): the Dive charge print after a foe's Rest + Chesto Berry cure. The cure's status-icon command lasted the fixed 12 rows (`BERRY_CURE_SLP_ICON_FRAMES`), the ROM's icon -> `FirstChargingTurn+0x4` printstring is 17 rows (the same used-print placement as `STRINGID_USEDMOVE` after the icon); Scene OFF's charge-turn empty box now takes that placement (`berryCureSlpIconFrames`). `tbd4-rest-dive-off`: charge print -6 -> 0 (ROM 1684), the next turn -7 -> -1; PRINTS mass 103 -> 79. Scene ON is not changed (its opener is not the next command; `tbd4-rest-dive-on` / `tbd4-sand-rest-dive-{on,off}` unchanged: ON prints mass 7).
3. `0700adbda` (tbd4 lead, the Ingrain heal; both scenes): the poison tick's print behind `BattleScript_IngrainTurnHeal`'s hp bar opens 8 rows after the engine's bar ends (`END_TURN_POISON_TICK_AFTER_INGRAIN_HEAL_ROWS`, `endTurnTickAfterHpLeadRows`). Labs `tbd5-ingrain-psn-s1-{on,off}` (foe Rattata Ingrain, the player's Poison Powder) and `tbd5-ingrain-psn2-s1-{on,off}` (Machamp Ingrain against a Poison Powder Snorlax): heal print -> tick print ROM 124, engine 116, in all four labs; after it 124 / 124. ON mass 156 -> 60 (psn), OFF 72 -> 56.

## Measured, not fixed

- Lead (b) (fcs7 t13309 b2, ON: the poison tick 15 rows later after Masquerain's Intimidate on a drag-in): not labbed (it needs a benched poisoned mon and a random drag-in target); seen once.
- The Ingrain heal print itself after a failed move's print (labs `tbd5-ingrain-psn-s1-off`: `ButItFailed` print -> heal ROM 123, engine 109, -14; `tbd5-ingrain-psn2-s1-off`: after `AlreadyPoisoned` -9 net of the damage noise): OFF only (ON -2); the two shapes differ, so no rule. The cross-battler tick -> wrap tick -5 / -6 of tbd4 stays unlabbed.

## tbd5 results and gates (last src commit `0700adbda`)

- score9 `tbd5` (`--tree` the worktree, base `m1214b` = master 5fa3edd26 before tbd4): tuning corpora (no T2H) ON 37,622 vs 37,900 (-278), OFF 6,475 vs 6,510 (-35); 0 missing / 0 extra in all 46 cells. `--table tbd5 --base tbd4a`: every one of the 46 cells is +0 (the corpora hold no window of the three rules; no cell worse). T2H was not scored.
- Census 0..199 against `55f51f0f7`, both scenes: flat events identical 200/200, segmentation identical 200/200, type-sequence changes 0 (commands: ON 199 battles identical / 1 changed, OFF 199 / 1; flat events are the logic verdict).
- Tier-1 tests (tbd1 / tbd2 / tbd3 / tbd3b / tbd4 / tbd5 / dig3 / wfb2 / hpf5 / rcp3 / trp1 / etk2 / etk3 / lbrd / chg4 / chg5 / sth1 / parityMacRoundReplayFixtures): 21 files, 175 tests pass. Importer set of `battleResolutionPresentation.ts`: 960 files in 39 batches, 0 failed. `npm run typecheck` exit 0 (4 m 39 s); `npm run test:gate` 361 files / 2851 tests pass.

# tbd6: the Ingrain heal after a failed move's print (both scenes) and the fcs7 Intimidate lead (ROM labs `tools/battle-lab/tbd6_gen.py`, evidence under `.integration/evidence/tbd6/`)

Tests: `tests/tbd6IngrainHealAfterPrint.test.ts` (7 tests, labs `hic9-ingr-plr-*`, `tbd5-ingrain-psn-s1-*`, `tbd5-ingrain-psn2-s1-off`, controls `ing1-player-*`).

1. `40852d974` (lead (a), Scene OFF): `BattleScript_IngrainTurnHeal` is `playanimation INGRAIN_HEAL; printstring; ...`; under HITMARKER_NO_ANIMATIONS the animation is the 32-row `Pausex20` hold. Behind a non-hit move's print the ROM's heal print comes 44 rows after the sprite-visibility receipt, the Wish heal shape: the hold gets +14 rows after `ButItFailed` and +9 after any other print (`WISH_HEAL_AFTER_FAILED_PRINT_OFF_ROWS` / `WISH_HEAL_AFTER_MESSAGE_OFF_ROWS`, `ingrainHealAfterPrint`). Labs: hic9-ingr-plr-off print gaps 126 / 125 / 109 -> 135 / 134 / 123 (= ROM); tbd5-ingrain-psn-s1-off -14 -> 0; psn2 (AlreadyPoisoned) 128 -> 137 = ROM; controls (heal behind a damaging move, ing1-player-off 363) unchanged.
2. `23089645f` (lead (a), Scene ON): the INGRAIN_HEAL `general-animation` launches 2 rows later behind a non-hit move's print (`INGRAIN_HEAL_AFTER_PRINT_ON_ROWS`, a `seGate` launch gate, so `minimumFrames` and the SEs shift with it; `moveAnimSounds.ts` subtracts `seGateFrames` for the heal as for Focus Band / Turn Trap). Labs: hic9-ingr-plr-on heal print and SEs (142 x7, 179) -2 -> exact (13/13 prints, 60/60 SEs); tbd5-ingrain-psn-s1-on 17/17 prints, 62/62 SEs; controls ing1-player-on (849), ing1-opp-on, etp1-ingrain-on 21/21 unchanged.
3. `090632786`: `tests/hic9HeldItemLeads.test.ts` pinned the old -2 carry for the Sitrus Berry print after the Ingrain tick (3414 / 2418, hic9-ingr-plr-on / hic9-ingr-foe-on seed 9). The engine is now the ROM print (3416 / 2420); the expectation moved. Found only by the importer run.

## Lead (b), measured, no rule (`3ae6e87ad`)

fcs7 t13309 battle 2 (ON, poison tick 15 rows later after Masquerain's Intimidate) is not reproducible on the final engine. Labs `tbd6-faint-psn-s28-{on,off}` (foe Snorlax [Toxic, Tackle]; player Masquerain (internal species 312, cry id 312) Splash plus two lv2 Rattata; trace FIGHT + SWAP + REPLACE; the replacement menu needs A first, then RIGHT, A, A after a ~900-frame wait). ON: ROM Intimidate SE 245 at 4167 -> poison tick SE 148 at 4458 is 291 rows, the engine 290 (print -1, tick -1; SUMMARY 44 exact / 9 offset); OFF exact (4124 -> tick 4322, within -1; 15 exact / 2 offset). The fcs7 engine was master 55f51f0f7 (gap 275 vs the ROM's 290); the later tbd rules closed it. A Roar drag-in prints no Intimidate in the ROM (Intimidate shows only after a faint replacement or a switch-in at turn flow). Lab recipe: the foe AI picks differently in the ROM and the engine for one lab seed; `labCompare.sh --engine-seed 5` with ROM seed 28 aligns them.

## tbd6 results and gates (last src commit `23089645f`; later commits are tests / labs / doc)

- score9 `tbd6` (`--tree` the worktree, base `final-ed0cf7f3c`): tuning corpora (no T2H) ON 37,384 vs 37,622 (-238), OFF 6,475 vs 6,475 (+0); 0 missing / 0 extra in all 46 cells; no cell worse than the base (ON gains in T2S -18, T2N -90, T2L -18, T2I -28, T2D -84; every other cell +0).
- Tier-1 (tbd1 / tbd2 / tbd3 / tbd3b / tbd4 / tbd5 / dig3 / wfb2 / hpf5 / rcp3 / trp1 / etk2 / etk3 / lbrd / chg4 / chg5 / sth1 / parityMacRoundReplayFixtures plus tbd6): 22 files / 182 tests pass. `npm run typecheck` clean. `npm run test:gate`: 361 files / 2,851 tests pass. Importer set of `battleResolutionPresentation.ts`, `moveAnimSounds.ts` and `hic9HeldItemLeads.test.ts`: 964 files in 39 batches, 0 failed (after the hic9 fix above).
- Census 0..199 both scenes (`b3bc2776e`, src = `23089645f`) against `ed0cf7f3c` (`sv-20261214/census-final`): flat events identical 200/200 and segmentation identical 200/200 in both scenes, type-sequence changes 0; commands: ON 197 battles identical / 3 changed, OFF 197 / 3 (the changed commands are the Ingrain heal rows behind a non-hit print).

# tbd7: fcs8 leads (a) / (b) / (c) (ROM labs `tools/battle-lab/tbd7_gen.py`, evidence under `.integration/evidence/tbd7/`)

Tests: `tests/tbd7IngrainHealAfterSendOut.test.ts` (6 tests), `tests/tbd7IngrainHealAfterPoisonTick.test.ts` (3 tests); each fails without its rule.

1. `221605240` + `083e2c2fb` (lead (a), OFF then ON): `BattleScript_IngrainTurnHeal` as the first thing after a faint replacement's `BattleScript_FaintedMonSendOutNew` (a `switch-in-animation` event, not a message, so tbd6's rule missed it). OFF: the Pausex20 hold gets +12 rows (`INGRAIN_HEAL_AFTER_SEND_OUT_OFF_ROWS`); ON: the INGRAIN_HEAL animation launches 8 rows earlier (`INGRAIN_HEAL_AFTER_SEND_OUT_ON_ROWS = -8`, a negative seGate). Labs `tbd7-faint-ingrain-atk-s10-{on,off}` (engine seed 3) and `tbd7-faint-ingrain-s1-{on,off}` (engine seed 23): heal print OFF 4765 -> 4777 / 2564 -> 2576 (ROM), ON 4953 -> 4945 and its SEs 142 x8 / 179 exact; controls (turn-2 heal 1558 / 1858) unchanged.
2. `5b8a3956e` (lead (b), OFF + ON): the Ingrain heal directly behind the other battler's poison tick (`BattleScript_PoisonTurnDmg`, lab: Poison Point Qwilfish rooted, player Machamp Mach Punch): tick print -> heal print ROM 144 rows (OFF), engine 135; the hold gets +9 (`INGRAIN_HEAL_AFTER_POISON_TICK_OFF_ROWS`), ON +8 (`..._ON_ROWS`). Labs `tbd7-psn-ingrain-s2` (engine seed 5), `-s4` (seed 1). OFF all three heals exact; ON the heal print -8 / -9 -> its tick's own -1.
3. Lead (c), no rule (`f904e0eae`, labs only): labs `tbd7-eqmiss-lefty-p-s{3,4}-{on,off}` (Machamp Earthquake vs a Dive Qwilfish with Leftovers; trace of 4-frame A pulses so the next turn starts the frame the menu is ready). Own-miss turns end 4 frames (the pulse resolution) later in the engine than in the ROM, with Leftovers (turn 3) and without (turn 1); an ordinary hit turn's tail is exact. The fcs8 -9 .. -17 is not reproduced, and the engine RNG cannot match the foe's Dive damage (NOSEED 0..400), so no rule.

## tbd7 results and gates (last src commit `5b8a3956e`; later commits are labs / doc)

- Tier-1 (the 21 named prefixes incl. tbd7): 25 files / 207 tests pass. `npm run typecheck` exit 0. `npm run test:gate` 361 files / 2851 tests pass.
- Census 0..199 both scenes (`f904e0eae`) against tbd6 `b3bc2776e`: flat events identical 200/200 and segmentation identical 200/200 in both scenes, type-sequence changes 0; commands 198 battles identical / 2 changed in both ON and OFF.
- score9 `tbd7` (`--tree` the worktree, `f904e0eae`): 45 of 46 cells done at the cap (T2C ON still running), 0 missing / 0 extra in every done cell; the `--base final-ed0cf7f3c` delta table and the `--wait tbd7 --base tbd6` call were NOT completed (cap).
- Importer set of `battleResolutionPresentation.ts`: 18 of 39 batches PASS at the cap; the remaining 21 were NOT run.

# tbd7b: the Scene ON Ingrain-heal-behind-a-poison-tick gate depends on the tick (ROM labs `tools/battle-lab/tbd7b_gen.py`, evidence under `.integration/evidence/tbd7b/`)

Finding (score9 `tbd7` vs `tbd6`): every OFF cell +0, T2D ON +72. Seed 9234 res12 (Toxic tick 10) improved (SE 142 A -7 -> B +1) but res13 / res14 / res15 (ticks 20 / 30 / 40, the same window shape) went from A -2 / -1 / -2 to B +6 / +7 / +6: tbd7's rule (b) used a constant +8 ON.

Condition (C source): `BattleScript_IngrainTurnHeal` opens with `playanimation B_ANIM_INGRAIN_HEAL`; `PlayerHandleBattleAnimation` (battle_controller_player.c:3066) starts with `if (!IsBattleSEPlaying(gActiveBattler))`, and IsBattleSEPlaying (battle_gfx_sfx_util.c:554) holds while the poison tick's last SE 148 is still playing (soundTimer cap 30). The heal animation therefore cannot start earlier than the SE 148 tail, so the SE 148 -> first SE 142 gap is `max(53, 38 + tick)` in the ROM (ticks 9 / 10 / 12 / 14: 53; 16: 54; 24: 62; 10 / 20 / 30 / 40 Clefable ticks 53 / 58 / 68 / 78) against the engine's `36 + tick` (the hp bar, 1 HP per frame). While the bar is short the SE wait dominates (early launch 17 - tick rows: tick 9 -> 8, 10 -> 7, 12 -> 5); once the bar dominates the engine is 2 rows early (a constant 2). The tbd7 constant 8 is right only for ticks 9 / 10.

Rule: Scene ON `ingrainHealAfterPoisonTick` gate = `max(2, 17 - tick)` rows (tick = `from - to` of the `BattleScript_DoTurnDmg` hp-change right before the heal). Scene OFF keeps the constant +9 hold: the ROM OFF tick print -> heal print gap is `135 + tick` at ticks 9, 10, 12, 15, 20, 24 (labs tbd7-psn-ingrain-s2-off, tbd7b-psn{25,30,36,50}-s2-off), no floor.

Labs: `tbd7b-psn{25,30,40,60}-s2-on` (Machamp level 25 / 30 / 40 / 60 Mach Punch vs the rooted Poison Point Qwilfish; ticks 10 / 12 / 16 / 24; ROM tick print -> heal print 377 / 377 / 378 / 386, engine before 378 / 380 / 384 / 392) and `tbd7b-psn60-s2-off` (159). Tick 15 (psn33) is 1 row early (376 vs 377), tick 9 (the tbd7 lab) stays exact. Test: `tests/tbd7IngrainHealAfterPoisonTick.test.ts` (4 new ON cases fail without the narrowing, 1 OFF control).

## tbd7b results and gates (last src commit `4aee5af34`; later commits are doc)

- score9 `tbd7b` (`--tree` the worktree, `--wait tbd7b --base tbd6`): 0 missing / 0 extra in all 46 cells; every OFF cell +0; ON: T2S -54 (rule (a), unchanged), T2D -164 vs tbd6 (tbd7 was +72; res12 stays improved, res13-15 now at or better than tbd6 with the constant-2 floor), every other cell +0; tuning corpora incl. T2C (no T2H) ON mass 37,166 vs 37,384 (-218), OFF 6,475 (+0).
- Tier-1 (chg4 / chg5 / hic9 / sbs1 / tbd1 / tbd2 / tbd2w / tbd3 / tbd3b / tbd4 / tbd5 / tbd6 / tbd7 x2 / parityMacRoundReplayFixtures): 16 files / 121 tests pass. `npm run typecheck` exit 0. `npm run test:gate` 361 files / 2851 tests pass.
- Census 0..199 both scenes (`4aee5af34`) against tbd6 `b3bc2776e`: flat events identical 200/200 and segmentation identical 200/200 in both scenes, type-sequence changes 0; commands 198 battles identical / 2 changed in both (the same two as tbd7).
- Importer set of `battleResolutionPresentation.ts`: 966 files in 39 batches, 0 failed.

# tbd8: fcs9 presentation leads (a) / (b) / (c) (ROM labs `tools/battle-lab/tbd8_gen.py`, evidence under `.integration/evidence/tbd8/`)

Labs are `mechanicLab` `overrides.parties` (3 complete mons per side), weather staged by a real move (Sandstorm); the `pu*` / `pv*` / `ih*` labs press A in 1- / 2-frame pulses so the next turn starts the row the menu is ready and a turn's tail shows as the next turn's first print.

1. `ddb40c0d0` (lead (a), both scenes; the fcs9 ON +23 .. +26): Speed Boost's print behind the battler's own sandstorm tick (`BattleScript_DamagingWeatherLoop` -> `BattleScript_SpeedBoostActivates`: `playanimation`, `printstring`, `waitmessage`). `PlayerHandleBattleAnimation` waits on `IsBattleSEPlaying` (battle_gfx_sfx_util.c:554, 30-call cap), so the print is a constant 153 rows after the weather hit animation starts, the bar length does not matter: buffeted print -> Speed Boost print 251 rows (255 for the foe's labs) in ON and OFF (`tbd8-sd-*`, `tbd8-nosand-*` controls). The engine's bar-dependent sum was 23 .. 33 rows short. Scene OFF shows the same gap (the fcs9 corpus had no such OFF turn). Test `tests/tbd8SpeedBoostAfterWeatherTick.test.ts` (13).
2. `d3a2e81dc` (lead (b), both scenes): a turn that ends on the Speed Boost print after a Splash / a charge turn's first print (`BattleScriptFirstChargingTurn`) hands over 5 (OFF) / 6 (ON) rows sooner than the generic 8-row turn end (Speed Boost print -> next first print ROM 125 / 129 / 128 / 133, engine +5 / +6 before, 0 .. +2 now). A hit-ending turn (the Dig strike, the foe's Tackle) was within +1 .. +2 and keeps the generic rows. `pu-splash` OFF mass 56 -> 6, `pu-dig` OFF 0, `pu-dig` ON exact 30 / mass 8. Test: the 8 `(b)` cases in the same file; they fail with both trims at 0.
3. `d2db670fc` (lead (c), partial): a turn that ends on `BattleScript_IngrainTurnHeal`'s hp bar hands over 3 (OFF) / 2 (ON) rows sooner (labs `tbd8-ih-l{30,50,80,100}-s1-{on,off}`: the player's Tackle on a Lileep that only knows Ingrain; heal print -> next first print ROM 142 .. 148, engine +1 .. +4 OFF / +1 .. +3 ON before, -1 .. +1 after, for every head: Ingrain's own print, `ButItFailed`, the hit; the foe's level 30 .. 100 does not move it). OFF mass 32 / 26 / 36 -> 22 / 18 / 14 (l30 / l50 / l80; l100 106 -> 156 only because the engine's damage -6 vs the ROM's -7 shifts the first heal print by -10 before and after, the tail itself is exact); ON l50 147 -> 35, l80 56 -> 92 (the trim 2 overshoots by 1 per turn there: the ON tails were 3,3,3,2 (l50) and 2,1,1,2 (l80)). Test `tests/tbd8IngrainHealTail.test.ts` (6, all fail without the rule). Controls `hic9-ingr-plr-{on,off}`, `tbd5-ingrain-psn-s1-{on,off}`, `tbd7-faint-ingrain-s1-{on,off}`: mass 0 / 0 / 0 / 0 / 1 / 1 (unchanged).
   - NOT explained: the fcs9 OFF heals whose tail is ROM +6 .. +13 (t17151 st137 / st145 / st151, t17133 st171; "SPINDA used PSYBEAM! | Foe LILEEP used ACID! | absorbed nutrients"). The lab's -3 engine-long tail matches the other 7 of 11 fcs9 OFF heals (-1 .. -3), so those 4 remain a separate rule; the ig-acid labs (`tbd8-ig-acid-*`, the foe picks Acid / Ingrain at random) are not usable: the engine's RNG cannot match the ROM's damage rolls (NOSEED 0..63), so nothing but the deterministic `ih` labs proves a rule. The trim makes those 4 turns 3 rows worse in the engine; no lab shows them.
4. Lead (d) (Earthquake own-miss + Leftovers + another print, ROM tail 9 .. 17 shorter): not attempted; tbd7 (c) already built the labs (`tbd7-eqmiss-lefty-p-s{3,4}-*`) and could not reproduce it.

Measured, not fixed: in the pulse labs Scene ON's Speed Boost SE is 6 rows early and its print 10 rows early after a Splash (`pu8`); no fcs9 turn shows it.

## tbd8 results and gates (last behaviour commit `d2db670fc`; `31665f71e` only narrows a type for `tsc`)

- score9 `tbd8` (`--tree` the worktree, `--wait tbd8 --base final-dd2b5db87`): 46 of 46 cells, 0 missing / 0 extra; every cell +0 except T2J ON 2,181 vs 2,211 (-30) and T2J OFF 413 vs 428 (-15); tuning corpora (no T2P, no T2H) ON 8,669 (+0), OFF 1,454 (+0); with every tuning corpus ON 37,130 vs 37,160 (-30), OFF 6,460 vs 6,475 (-15). T2H was not scored, ranked or probed.
- Tier-1 (tbd1 .. tbd8 incl. tbd2w / tbd3b / tbd7 x2 / tbd8 x2, sbs1 / sbs2 / sbs3, hic9, dig3, wfb2, hpf5, rcp3, trp1, etk2, etk3, lbrd, chg4, chg5, sth1 x2, parityMacRoundReplayFixtures): 30 files / 249 tests pass.
- Census 0..199 both scenes (`d2db670fc` against master `bdbce105f`, `.integration/evidence/tbd8/census`): flat events identical 200/200 and segmentation identical 200/200 in ON and OFF, type-sequence changes 0; commands: 195 battles identical / 5 changed in each scene.
- Importer set of `battleResolutionPresentation.ts`: 972 files in 39 batches, 0 failed. `npm run typecheck` exit 0 (after the `31665f71e` narrowing: rule (a)'s first version read `commands[index - 1]!.timing` through a union, TS2532 / TS18048). `npm run test:gate` 361 files / 2,851 tests pass.

## tbd9 results and gates (last src commit `a165b47c0`; `bd31c9ef4` adds labs only)

1. Lead (a), Scene ON and OFF: the Speed Boost print behind BOTH battlers' weather ticks. Labs `tbd9-{hl-both,sd-both,hl-foe}-s1-{on,off}` (mechanicLab `overrides.parties`, 3 mons a side; Yanma [Hail | Sandstorm, Splash] vs Wailmer, and the mirror: player Wailmer [Hail, Splash] vs foe Yanma), controls `tbd9-{hl-one,sd-one,hl-foeone}` (the other battler is immune, one tick).
   - ROM rule: `BattleScript_DamagingWeatherLoop` -> `BattleScript_SpeedBoostActivates` (`playanimation`, `printstring`, `waitmessage`); `PlayerHandleBattleAnimation` waits on `IsBattleSEPlaying` (battle_gfx_sfx_util.c:554), so the print is a constant 153 rows after the LAST weather hit animation, whichever battler ticked last and whatever the bar length. tbd8 had that for the Speed Boost holder's own tick; the engine's `speedBoostNext` in the hp lead (`battleResolutionPresentation.ts`, the `hpLeadRows.set` line) also required `events[index + 1].payload.battler === battler`, so the other battler's tick (the usual second tick) kept the pre-tbd8 tail. Fix: drop that clause (`a165b47c0`).
   - Labs before -> after (PRINTS mass, ROM vs engine, ON / OFF): hl-both 48 / 96 -> 0 / 0; sd-both 48 / 96 -> 0 / 0; hl-foe 48 / 96 -> 0 / 0; controls hl-one, sd-one, hl-foeone 0 / 0 -> 0 / 0 (unchanged). Message gaps pelted|buffeted -> Speed Boost: 246 (hl-both), 242 (hl-foe), 257 (sd-both), 240 (hl-one control), in both scenes.
   - Test `tests/tbd9SpeedBoostBehindBothWeatherTicks.test.ts` (8 cases; the three both-tick labs fail without the rule).
2. Lead (b), Scene OFF: the Ingrain heal's longer ROM tail after a damaging foe move. NO rule found; no src change. Labs committed (`bd31c9ef4`): `tbd9-ig-{sb,dr,acid,ap}-s1..` (foe Lileep [Ingrain x3, move] vs Machamp Sonic Boom), `tbd9-i2-{sb,dr,st,acid,ap}-s1` (player Lileep [Ingrain] vs a single-move foe Machamp: no AI roll), `tbd9-i3-{st,acid,ap}-s1` (the same without Ingrain: Splash). Heal print -> next turn's first print, ROM vs engine (Scene OFF):
   - fixed-damage foe move (Sonic Boom, Dragon Rage, Seismic Toss; `i2-sb`, `i2-dr`, `i2-st`; the hp changes equal): ROM 142 .. 145, engine 141 .. 142 (-1 .. -3), `i2-dr` / `i2-st` PRINTS mass 36 / 16.
   - real-damage foe move (Acid, Ancient Power; `i2-acid`, `i2-ap`; turn 1, the hit differs by 1 .. 2 hp so only that turn is comparable): ROM 149 .. 150, engine 145 (+4 .. +5), later turns ROM 147 .. 150 (the ROM tail is constant, 147 .. 150, with every heal, hit and effect shape).
   - without any heal (`i3-acid` / `i3-ap` vs `i3-st`, player Splash): the foe's first print on turn 2 is ROM +5 .. +6 after the engine for Acid / Ancient Power (HitFromAtkString), +2 for Seismic Toss (EffectLevelDamage). So the extra rows are not an Ingrain-heal hold (the bar is the same 8 hp, SE offsets are identical): they sit in the next turn's start in front of an `EffectHit`-family move, and are not a hold after the last SE. fcs10's +7 .. +16 was not reproduced beyond +4 .. +6.
   - Not labbable further: `--match-damage` finds no seed (NOSEED 0..255, closest 4 of 9 hp changes) for the Acid / Ancient Power labs (damage-roll and accuracy / AI picks are the ROM's own random), and `ig-*` lose alignment after ~3 hits. The source suspect left is the turn-start path of the opponent (`OpponentHandleChooseMove` / AI scoring cost, a lag frame count per damaging move) which no lab here isolates; nothing was committed in `src/`.
3. Acceptance: Tier-1 (tbd1 .. tbd9, sbs1 / sbs2 / sbs3, hic9, dig3, wfb2, hpf5, rcp3, trp1, etk2, etk3, lbrd, chg4, chg5, sth1 x2, parityMacRoundReplayFixtures): 31 files / 258 tests pass. score9 `tbd9` (`--tree` the worktree, `--wait tbd9 --base tbd8`): 46 of 46 cells, 0 missing / 0 extra, every cell +0 mass and +0 exact (tuning corpora, no T2P, no T2H: ON 8,669, OFF 1,454, both +0; no corpus reaches a both-battler weather tick with Speed Boost). T2H was not scored, ranked or probed. Census 0..199 both scenes (`a165b47c0` against master `3bef207b8`, `.integration/evidence/tbd9/census`): flat events identical 200/200 and segmentation identical 200/200 in ON and OFF, 0 type-sequence changes, 0 changed commands (ON 63,877, OFF 62,478). Importer set of `battleResolutionPresentation.ts`: 978 files in 40 batches, 0 failed. `npm run typecheck` exit 0 (4 m 23 s). `npm run test:gate` 361 files / 2,852 tests pass.

# tbd10: the menu turn's foe AI move-choice cost (the tbd9 lead: turn 2's first foe print)

Presentation timing only (D4 "faithful timing", `docs/faithful-timing.md`); no rule, damage, RNG or event order changed, both scenes keep the same logical events.

1. ROM evidence (new instrument `tools/integration/tbd10LagProbe.py`: the PlayTimeCounter vblank count in `gSaveBlock2Ptr` is bumped once per main-loop pass, so a frame whose pass delta is 0 is a CPU-load lag frame; per frame it also records `gBattleControllerExecFlags`, `gBattleMainFunc`, `gBattlescriptCurrInstr`). The tbd9 lead (`tbd9-i3-{acid,ap,st}-s1`, foe's first print of turn 2 +5 .. +6 / +2 rows late in the ROM) is the turn start of a MENU turn:
   - `BattleTurnPassed` -> `HandleTurnActionSelectionState` runs the opponent's `OpponentHandleChooseMove` -> `BattleAI_ChooseMoveOrAction` (exec flag bit 1) inside the turn start. `Cmd_if_can_faint` runs `AI_CalcDmg` + `TypeCalc` once per foe move with power > 1 (battle_ai_script_commands.c:1743-1786; the same cost `rls1` found on a locked turn's critical path, 3 rows per move there). The player's command menu opens only after that choice, so with ASAP 1-frame presses every following row of the turn is as late as the foe's choice took.
   - Lag frames in the turn-start window (`BattleTurnPassed` .. the foe's first print): 6 / 6 / 7 / 8 / 9 for a foe with 0 / 1 / 2 / 3 / 4 moves of power > 1 (Machamp, any of Acid / Tackle / Ancient Power; turn 2 and turn 3 identical), i.e. 1 frame per such move beyond the first; Dragon Rage / Seismic Toss (power 1), Growl: 6. `i3-acid` and `i3-ap` (four slots of the move) are the 9-lag cases, `i3-st` the 6-lag control. The turn-start window to the first print is +25 .. +28 frames (0 .. 1 moves) and +29 .. +32 (4 moves).
   - Turn 1 is not affected (the first command opens behind the intro; ROM = engine +0 in every lab); the fixed engine handoff therefore stood for the 0-move shape and was short by the lag frames at every later menu turn.
2. Candidate rule (D4, measured; reverted, NOT shipped, see item 5): handoff frames += max(0, k - 1), k = the foe's moves with PP and power > 1 (Focus Punch excluded as in `lockedHandoffFoeAiChoiceDelta`), 0 for `aiScriptMask` 0, 0 for a locked foe, added to the menu branch of the `next-command-handoff` in `factoryRoundBattleOrchestrator.ts` (a `menuHandoffFoeAiChoiceDelta` beside `lockedHandoffFoeAiChoiceDelta`; the code is in commit `ca2fc0f3c`, removed again by the revert commit; the Tier-1 test is kept in `.integration/evidence/tbd10/shelved/`).
3. Labs (mechanicLab `overrides.parties`, 3 legal mons a side; `tools/battle-lab/tbd10_gen.py`; player Lileep [Splash] lv50 vs Machamp lv50, 1-frame presses, seed 1): moves that show the lead `tbd10-{a4,t4,ap4}-s1-{on,off}` (Acid / Tackle / Ancient Power x4), controls that do not `tbd10-{growl,dr,st}-s1-{on,off}` (Growl / Dragon Rage / Seismic Toss, power <= 1). `--match-damage` finds no seed for the n=4 labs (the damage roll differs by 1 hp from hit 1), so only the turn-2 first print is cited below.
   - With the candidate rule, turn-2 first foe print, engine - ROM (Scene OFF), before -> after: t4 -6 -> -2, a4 -6 -> -2, ap4 -8 -> -4; controls st -2 -> -2, dr -2 -> -2, growl 0 -> 0 (unchanged).
   - PRINTS mass, ROM vs engine (before -> with the rule): Scene OFF t4 730 -> 294, a4 429 -> 417, ap4 157 -> 141, growl 16 -> 16, dr 30 -> 30, st 14 -> 14; Scene ON t4 482 -> 200, a4 642 -> 620, ap4 317 -> 259, growl 132 -> 132, st 14 -> 14. Evidence `.integration/evidence/tbd10/lab-{before,after1,before-on,after-on}`.
4. Not proven / left open: (a) k = 1 .. 3 in the engine. The ROM probe measures 6 / 7 / 8 lags for k = 1 / 2 / 3 (labs `tbd10-{a,t,ap}{1,2,3}-s1`, Sleep Talk padding), but the engine's lab stage runs foe AI mask 0 (a random pick among the 4 slots) while the ROM lab runs CheckBadMove for its `challengeNum` 2 (ais4, `docs/ais4-sleep-talk-ai-padded-labs.md`: the engine AI policy itself matches the ROM scores, pick and draws; the stage is the artifact), so those labs diverge in events and are not timing evidence (the padded labs `tbd10-{a,t,ap}{1,2,3}-s1` are committed for their ROM lag measurement only; their engine side is not timing evidence). (b) The ROM per-move cost is about 1 lag frame, the print moves 4 frames for 3 lag frames on the n=4 labs (the frame phase), a 1:1 rule leaves -2 .. -4 on turn 2; a fit to 1.3 / move would be a one-lab fit and was not made. (c) Dragon Rage / Seismic Toss turn 2 stays -2 (the power <= 1 shape has no extra AI calc but is still 2 rows early: a different cause, not the AI window).
5. Why the rule was reverted (found by the importer set, not by the labs): `tests/tbd8SpeedBoostAfterWeatherTick.test.ts` (`tbd8-pu-dig-s1-{off,on}`) failed with the rule (gap engine - ROM +4 > the pinned +2). That lab's foe is Pupitar [Dig x4] (a foe with k = 4); its ROM gaps Speed Boost print -> next turn's first print are 128 / 133 / 128 against 125 for the Splash foes (`tbd8-pv-splash`): the same AI move-choice cost (+3 for k = 4, +8 on the turn after the foe's own Dig strike), already folded into the tbd8 (b) trim constants `SPEED_BOOST_PLAIN_TURN_END_TRIM_ROWS_{ON,OFF}` (battleResolutionPresentation.ts ~7498, fitted on those labs), so the new term counted it twice. A correct change has to re-fit the tbd8 (b) trims and any other fit that absorbed the AI cost together with this term (tbd8 labs `tbd8-pv-*` / `tbd8-pu-*`, rls1) against the 46 score9 cells again; that did not fit in the cap. The ROM numbers above (6 / 6 / 7 / 8 / 9 lag frames for k = 0 .. 4) and the tbd8-pu-dig gaps agree with each other (+3 for k = 4), so the rule's direction is supported; only the rest of the engine has to give back the frames it already carries.
6. Acceptance of what was committed: score9 `tbd10` (`--tree HEAD` = the rule, vs `tbd10base` = 66e5e63b2, the pre-rule tree, `--table tbd10 --base tbd10base`): 46 of 46 cells, 0 missing / 0 extra, every cell +0 (tuning corpora no T2P / T2H: ON 8,669, OFF 1,454, both +0; with every tuning corpus ON 37,130, OFF 6,460, both +0): the corpora hold no window the rule moves (real presses are later than the foe's choice), so score9 does not see the rule either way. Census 0..199 both scenes (`7d371baea` vs `66e5e63b2`, `.integration/evidence/tbd10/census`): flat events and segmentation identical 200 / 200 in ON and OFF, 0 changed commands (ON 63,877, OFF 62,478). Against the supervisor's older `7bd299e36` census ON shows 149 / 200 (not caused by this step: the 51 changed battles are src changes merged between `7bd299e36` and `66e5e63b2`; OFF 200 / 200). Importer set of `battleResolutionPresentation.ts` / `factoryRoundBattleOrchestrator.ts` with the rule: 40 batches, 6 files failed once under load (all pass alone) and `tbd8SpeedBoostAfterWeatherTick` for real (item 5). After the revert the src is identical to `66e5e63b2` for these two files and that test passes (21 / 21).
