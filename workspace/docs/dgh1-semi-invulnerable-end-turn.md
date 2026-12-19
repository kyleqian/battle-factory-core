# dgh1: a semi-invulnerable battler stays hidden through the end-turn general-table bodies (Scene ON, presentation only)

Step dgh1 of the 2026-12-18 integration lane. Presentation only: no rules, RNG, damage, event order or sound change.

## 1. The finding

fcs11b frame catcher, trace `t23006-on-ws-s0`: after the player's RHYHORN Dig charge ("dug a hole!") the ROM keeps the back sprite hidden
through "Hail continues to fall." and the hail animation; our render drew it (diff x36 y45 65x67, first at ours frame 7443 / ROM 7550).

## 2. Cause

- ROM: a Dig / Fly / Bounce / Dive charge animation sets `gSprites[].invisible` (`battle_anim_ground.c:327 / :366 / :374`, `battle_anim_flying.c`);
  every move-animation controller command ends with `CopyAllBattleSpritesInvisibilities()` (`battle_controller_player.c:2534`,
  `battle_controller_opponent.c:1513`; `battle_gfx_sfx_util.c:922`), so `battlerData[].invisible` is TRUE and `IsBattlerSpriteVisible`
  (`battle_anim.c:649`) stays FALSE for that battler. Nothing the end-turn script launches (`B_ANIM_*_CONTINUES`, turn trap, leech seed
  drain; `TryHandleLaunchBattleTableAnimation`, `battle_gfx_sfx_util.c:458`) touches that sprite, so it stays hidden until its own strike
  body, a sprite-visibility receipt, a faint or a switch (hide66, `docs/hide66-hidden-battler.md`).
- Ours, two parts:
  1. `liveMoveHiddenSides` (`src/engine/liveMoveAnimation.ts`) hides the non-attacker side only ("a hidden battler's own body is its strike").
     The general-table bodies are launched by end-turn scripts as `move` effects whose request `attacker` is only an anchor
     (`weatherContinuesBodyEffect`: `attacker: command.battler`, always 0 for weather; `leechSeedDrainAbsorbEffect`: the seed owner;
     `turnTrapBodyEffect`: the trapper). A hidden PLAYER digger is `attacker` 0 in every weather body, so it was exempt and drawn. The same for a
     hidden trapper / seed owner.
  2. `applyLiveSemiInvulnerableCommand` (`battleResolutionPresentationRender.ts`) treated an animation-less `timingPause` `move-animation`
     placeholder (battler 0) as "the battler's own next body" and un-hid the player digger early (confirmed in a debug log; it was not what drew
     the sprite in the t23006 window, but it would in a later one).

## 3. Fix

- `BattleMoveAnimationRequest.generalTable` (new, presentation-only) set by the three end-turn builders; `liveMoveHiddenSides` exempts no side for it.
- `applyLiveSemiInvulnerableCommand` ignores `timingPause` placeholders (it already ignored `actionTransition`).
- The three builders are exported for the Tier-1 test.

## 4. Staged windows (Scene ON oracle :8012 vs engine, mechanicLab `overrides.parties`, 3 legal-species mons per side)

Labs `tools/battle-lab/dgh1-*-{on,off}.json`, traces `tools/compare/traces/dgh1-*-on.json` (generator `tools/integration/dgh1/mklabs.py`; the app stage
takes the ROM's `gRngValue` at the first menu, `tools/integration/dgh1/rngat.py`). Method: `tools/integration/dgh1/scan.sh LAB START END STEP TAG`
(a 251-frame sparse capture, step 4), `receipts.py` writes `tools/integration/fixtures/dgh1/receipts.json`. Numbers are the digger's sprite box
(player x16-104 y72-112, opponent x128-224 y20-76) against the ROM, in the end-turn window, **excluding the whole-screen weather blend-phase frames**
(diff >= 15000 px; the weather blend starts / ends a few frames apart from the ROM's in both trees: open, section 6). Two fresh oracle probes per
receipt (P1 == P2, B1 == B2 byte-identical). "Before" = `HEAD~1` of the fix (`9fcf4b9b6^`, an export), "after" = the fix.

| Window (hidden digger) | Window frames | Before: max px / sum px / rows | After: max px / sum px / rows | Left |
|---|---|---|---|---|
| player Dig, Hail continues (hail-plr) | 2400-2700 | 1145 / 36813 / 38 | 170 / 1226 / 33 | hail crystal positions |
| player Dig, Sandstorm continues (sand-plr) | 2400-2700 | 1064 / 43824 / 38 | **0 / 0 / 0** | |
| player Fly, Rain continues (rain-plr-fly) | 2260-2380 | 1475 / 33196 / 40 | 86 / 641 / 40 | rain drop positions |
| player Dig + Fire Spin on the foe, trap tick (trapper-plr) | 2380-2540 | 1064 / 21280 / 38 | **0 / 0 / 0** | (the vortex on the foe is its own diff, outside the box) |
| player Dig + Leech Seed on the foe, drain to the digger (leechowner-plr) | 2400-2600 | 1131 / 49700 / 38 | 194 / 1698 / 37 | drain orb positions |
| opponent Dig, Hail continues (hail-foe) | 560-1010 | 260 / 2082 / 36 | 260 / 2082 / 36 (same) | already hidden: the weather body's attacker is always battler 0 |
| opponent Fly, Rain continues (rain-foe-fly) | 560-1010 | 172 / 5111 / 56 | same | already hidden |
| opponent Bounce in the air, Sandstorm buffet tick (sand-foe-bounce) | 800-1010 | 260 / 1471 / 3 | same | already hidden |
| player Dig, foe's Fire Spin trap tick (firespin-plr) | 2300-2600 | 0 / 0 / 0 | 0 / 0 / 0 | control, unchanged |
| player Dig, foe's Leech Seed drain (leechseed-plr) | 2300-2500 | 0 / 0 / 0 | 0 / 0 / 0 | control |
| player Dig, poison tick (toxic-plr) | 2380-2440 | 0 / 0 / 0 | 0 / 0 / 0 | control |

Five windows changed (player side); the opponent-side digger was already hidden through the weather bodies and the controls stay 0 px. What
remains inside the boxes after the fix is particle position (hail / rain / drain orbs), not the sprite (contact sheets
`.integration/evidence/dgh1/cmp/m*.png`).

## 5. Tier-1

`tests/dgh1SemiInvulnerableEndTurn.test.ts` reads `receipts.json` (two identical fresh probes, digger box under 300 px after; the changed windows
were a drawn digger before) and builds the REAL weather-continues, Fire Spin and Leech Seed bodies through the exported effect builders: the
hidden battler's side must be in `liveMoveHiddenSides`. Without the change 7 tests fail (the three weather windows, four trap / leech tests);
without the `timingPause` line the placeholder test fails. The existing `liveFlyBounce`, `trn181ActionTransitionOn`, `hide66HiddenBattler`,
`wth236WeatherContinues`, `rnc1RainContinues` tests stay green.

## 6. Shapes left open (with their measurement)

- **Opponent-side digger behind an opponent-owned trap / seed** (`firespin` / `leechseed` with the FOE as trapper / seed owner and then digging):
  not stageable in a lab (the foe repeats one move); covered by the unit test only. The bodies' `attacker` is the foe there, so the fix applies.
- **Leftovers, Ingrain, Wish, Future Sight, Speed Boost, Perish count, Nightmare / Curse on a hidden digger:** not staged and not measured on the
  ROM in this step (time); whatever body they draw goes through `liveMoveHiddenSides` with its own request, so a body whose `attacker` is the hidden
  digger would still be exempt. Poison (above) is 0 px.
- **Unflagged animation-less `move-animation` placeholders with `battler: lastMoveAttacker`** (held-item hold, yawn lead, pre-print pause)
  can un-hide a digger early; "animation-less move-animation leaves hidden alone" was tried and fails `liveFlyBounce` / `trn181ActionTransitionOn`
  (existing semantics: the battler's own next body, or any other non-live body, restores it). Left alone, unmeasured.
- **Weather blend-phase frames:** the hail / rain screen tint starts and ends a few frames off the ROM's (whole-screen 19.8k px, 2-6 frames per
  window, before and after the fix; hail-plr 2500 / 2520 / 2635, rain-plr-fly 2256-2268 / 2332-2340, hail-foe 756-776).
- **Foe digger's ground shadow in the command menu:** after a foe Dig charge the engine draws a small dark ellipse at the foe's spot in the
  menu phase (200-1839 px, `firespin-foe` lab frames 868-984, `hail-foe` frame 1100); the ROM does not. Outside the end-turn window; not touched.
- **Fire Spin vortex on the foe** during the trap tick (`trapper-plr`, 1000-1900 px outside the digger box): the flame positions differ from the ROM.

## 7. Gates

Tested commit `8004fbf0b` (fix `9fcf4b9b6`).

- Frame catcher, `t23006-on-ws-s0`, GAME = export of `4b2b6ba67`, `JOBS=2 KEEP=0`: gameplay identical, 132/132 menus compared, sound differences 0.
  The fcs11b d01/d02 findings (ROM-only 1487 px x43 y45 70x67 and ours-only 1414 px x36 y45 65x67, 361 frames) are gone from the report; the remaining
  picture diffs (1392) are other classes (hail / rain particle positions, HP numerals, weather blend phase).
- `npm run typecheck`: clean.
- Census seeds 0..199 Scene ON: flat events identical 200/200 against `census-m1/on-d5c21f662`, segmentation identical 200/200, 0 type-sequence changes.
  `--sound` shows 137 changed seeds against `d5c21f662`; against the fix's parent `abd6253cc` the census is byte-identical (2/2 shards, sound 0 changed),
  so the sound change comes from the 15 commits between `d5c21f662` and `abd6253cc` (snd3 etc.), not from dgh1.
- Importers on the three changed src files: 38 batches. Failures: `tests/rhp1RestPrints.test.ts` and `tests/rls1LockedReleaseFoeAiChoice.test.ts` failed
  once inside batch 30 (NaN row reads) and pass alone and together; `tests/tbd8SpeedBoostAfterWeatherTick.test.ts` ("tbd8 (b)" pu-dig, off and on) fails
  with the three src files restored to `9fcf4b9b6^` as well, so it predates dgh1 (not touched here).
- `npm run test:gate`: 361 files / 2852 tests passed.

---

# dgh2: a hidden FOE digger draws no ground shadow; end-turn bodies on a hidden digger (Scene ON, presentation only)

## 8. The finding

A foe Dig / Fly / Bounce / Dive turn (the Pokemon is semi-invulnerable) drew the foe's ground shadow ellipse in our command menu of the next turn and on the
first rows of its own release strike; the ROM draws none until the digger is visible again. 200 px of dark ellipse per frame at box (160,65)-(192,73) in
`hail-foe` frames 1000-1700 (162 of 176 sampled frames), 47 frames in `dig-foe` 300-1000.

## 9. Cause

`SpriteCB_EnemyShadow` (`battle_gfx_sfx_util.c:1203-1226`) hides the shadow while `gAnimScriptActive || battlerSprite->invisible` (also behind a substitute, and
for a transformSpecies with elevation 0). `CopyAllBattleSpritesInvisibilities` keeps the digger's sprite invisible from its charge until its own strike, a
sprite-visibility receipt, a faint or a switch, so the shadow is off for the whole semi-invulnerable window, menu included.

`src/engine/battleScene.ts` drew the shadow in two places without looking at the hidden state: `drawBattle2ActionMenuWindow` (the menu path, which already
carries `liveSemiInvulnerableHidden` into `spriteVisibility.opponent` and hid the sprite but not the shadow) and the `liveOpponentShadow.species` assignment
in `renderBattleResolutionLiveView` (the shp116 activation / pre-activation row of a strike that starts while the digger is still hidden).

## 10. Fix (`battleScene.ts`, two edits)

- `drawBattle2ActionMenuWindow`: `drawGeneratedOpponentShadow` moved inside the `spriteVisibility === undefined || spriteVisibility.opponent` guard.
- `renderBattleResolutionLiveView`: `diggerHidden = view.visibility?.opponent.sprite === false`; the activation-row / `preActivationRow` shadow is skipped
  while `diggerHidden` (`liveMoveOpponentShadowReturn` is unchanged).

Both entry routes are covered: the charge turn (menu of the next turn) and the release turn (its start rows, before the digger's own strike un-hides it).

## 11. Staged windows (Scene ON oracle :8012 vs engine; `tools/integration/dgh2/receipts.py`, fixture `tools/integration/fixtures/dgh2/receipts.json`, two probes each)

| lab | window | before (sum px / max) | after (sum px / max) |
|---|---|---|---|
| `hail-foe` (Dig) | 1000-1700 | 32400 / 200 | 0 / 0 |
| `dig-foe` | 300-1000 | 9400 / 200 | 0 / 0 |
| `fly-foe` | 560-900 | 12000 / 200 | 0 and 4 / 4 |
| `bounce-foe` | 300-1000 | 16210 / 200 | 10 and 28 / 22 |
| `dive-foe` | 300-1000 | 13437 / 200 | 37 and 4 / 37 |

The last px (4-37) are the shadow-return lag (ours reappears 2-4 frames after the ROM) and are shown, not hidden; see section 13.

## 12. End-turn bodies whose attacker is the hidden digger (dgh1 section 6's open item)

ROM rule: `Cmd_playanimation` (`battle_script_commands.c` ~4004-4040) skips every animation for a `STATUS3_SEMI_INVULNERABLE` battler except
`B_ANIM_STATS_CHANGE`, `SNATCH_MOVE`, `SUBSTITUTE_FADE` and the weather-continues animations; `Cmd_status2animation` (~5769) also skips. So on a hidden digger
the ROM draws nothing for Leftovers (`HELD_ITEM_EFFECT`), Ingrain / Wish heal, Curse and Nightmare; Speed Boost (`STATS_CHANGE`) does play; the Perish count is a print.
The engine kernel already emits no animation command for the hidden digger in those bodies (checked in the b4m engine dump), so `liveMoveHiddenSides` never
sees them and no fix is needed. Staged with Bounce (Dig's live body declines as a later body unless both species rest at {0,0}, so Dig player labs are not comparable):

| body | lab | result |
|---|---|---|
| Leftovers | `left-plr` | hidden window 0 px |
| Speed Boost | `speedboost-plr` (Ninjask Dig run, 1656-1992) | 0 px; the Bounce variant's timeline diverges (our foe faints, the ROM's survives), not comparable |
| Ingrain | `ingrain-plr` | hidden window clean; diffs only in the charge body 1592-1620 and turn 3 |
| Curse (ghost foe curses the digger) | `curse-plr` | end-turn window clean; body particles 1744-1760 (472 -> 140 px) are the known charge-body timing |
| Future Sight hit | `fsight-plr` | hidden window clean (diffs: menu bounce 538 px, body particles 1736-1752, turn 3) |
| Wish, Perish count | `wish-plr`, `perish-plr` | not comparable: engine and ROM take different turn orders (same-level speed ties), the hidden-digger window is not reached at the same frame |
| Nightmare | - | not reachable (a sleeping digger cannot act, and sleep cannot hit a digger) |

## 13. Shapes left open

- Shadow-return lag after the digger reappears: ours 2-4 frames after the ROM (fly-foe 904 vs 906; Splash shadow return 4 frames).
- Player-digger menu bounce-phase diff (~538 px, healthbox / back sprite) and the Bounce / Fly / Dig charge-body timing (ours ~4 frames late), the immune
  "It doesn't affect" chain (ours ~4 frames early): not shadow-rule bugs.
- Wish and Perish count on a hidden digger: rule read from the ROM source (skipped / print-only) but not confirmed by a px measurement.
- Part (3), animation-less `move-animation` placeholders (held-item hold, Yawn lead, pre-print pause) that un-hide a digger early: not attempted in this step;
  dgh1's broad rule still fails `liveFlyBounce` / `trn181ActionTransitionOn`.
- Weather blend frames, as in dgh1.

## 14. Tier-1

`tests/dgh2FoeDiggerShadow.test.ts` reads `receipts.json`: before > 0 and after <= a small bound per lab and probe, the menu and start-row shadows; it fails on the parent's `battleScene.ts`.

## 15. Gates

Tested commit `e21264c8a` (src fix `1d7625107`, src tree identical in `75c17b4aa` and `e21264c8a`).

- Census seeds 0..199 Scene ON against parent `f6d1d71df`: flat events identical 200/200, segmentation identical 200/200, 0 type-sequence changes, sound 0 changed seeds, byte-identical shards 2/2.
- `npm run typecheck`: clean.
- Importers on `src/engine/battleScene.ts`: 33 batches; 8 test files (22 tests) fail: `cnf4ConfusionEndedLockedHead`, `dbk1DestinyBondFaintCry`, `flc1FlinchPrint`,
  `fpr1MissAfterSunTickLead`, `prs1DoublePerishFaint`, `psn2PoisonLabs`, `rls1LockedReleaseFoeAiChoice`, `shb1ShellBellAfterEffectMessage`. All 22 fail identically with
  `battleScene.ts` restored to the parent `f6d1d71df` (engine event / sound-row tests, not presentation); `rcp3TurnTrapSilentCheck`, `rcp6AsleepHeadFailureAnchor` and
  `rhp1RestPrints` failed inside their batches and pass in the combined re-run on both versions (batch-order flake).
- `npm run test:gate`: 361 files / 2852 tests passed.

# dgh3: a first-action charge turn's body starts on the ROM row (Scene ON, presentation only)

## 16. The finding

A Bounce / Fly / Dig charge turn that OPENS the resolution (the charger acts first) ran its body late in Scene ON: staged windows, 3 legal mons per side, battle-scene-on :8012, `tools/integration/dgh2/scan.sh` + `tools/integration/dgh3/charge.py` (first frame the text box region clears, first body motion in the attacker's sprite box after it):

| lab | ROM clear / body | app before | app after (two fresh probes each) |
|---|---|---|---|
| `left-plr` (player Bounce, turn 2, 1540..1640) | 1578 / 1590 | 1570 / 1597 (59/101 frames matched) | 1578 / 1590 both (98/101) |
| `fly-foe` (foe Fly, 40..160) | 59 / 64 | 54 / 71 (72/121) | 59 / 64 both (113/121) |

The 3 unmatched frames of `left-plr` (1542 / 1551 / 1560) and the `fly-foe` ones are item 4's menu-bounce phase (below), not the body.

## 17. Cause

ROM `BattleScriptFirstChargingTurn` (the EMPTYSTRING3 box that clears the Fight menu, `attackanimation` one row later, `gAnimScriptActive` rising at rel 4, `waitanimation`, then the charge print): the menu stays drawn until the box, the body starts 5..12 rows after the clear. chb2 presented the E - 2 pre-box rows as a blank pause command (menu cleared too early, 8 / 7 rows before the ROM) and held the 8-row box before the body, so the body began 7 rows late and the clear 5..8 early.

## 18. Fix (`battleResolutionPresentation.ts`)

- `firstActionChargeMenuHoldRows`: the pre-box rows of a charge turn that opens the resolution (segment 0 only) are the confirm handoff's hold (`advanceBattleResolutionConfirmHandoff`, stage action-dispatch), so the menu stays drawn; no pause command (`chargeBoxShortened`, `chargePauseInHandoff`).
- The box is 1 row (`chargeBoxShortTiming`) and the charge print carries the other 7 as `leadFrames`, so the print's first glyph, the foe's used glyph and the total turn length are unchanged (chg161 anchors: Dig / Razor Wind / Solar Beam residual 0 / 0 against the off108 ROM receipts). `soundAgeLeadFrames` is compensated by the rows the box moved (`chargeBoxLeadSoundLead`), so the body's sound rows keep their frames.
- Locked-action continuations (segmentIndex > 0) keep the pause: the first version read `state.segments[0]` for every handoff and added 7 rows to the turn after a charge turn (caught by the 0..199 census: 5 seeds' sound +7 / +8).
- `liveMoveSourceAge.presentedLastAge` + `moveAnimSounds.ts`: a charge body (`chargeBodyPostTrim`) now reaches script row 0 inside its window (Razor Wind: lead 14 -> 7), which turned on the aud260 tail scheduler; the tail threshold was the pre-lead window, so SE 133 sounded twice (`aud261MoveAnimSounds` Razor Wind). The threshold is the presented window for charge bodies only; other bodies keep the parent's tail (they already double some pan updates: 12 census seeds would have lost a duplicate pan row, left alone).
- Tools: `tools/integration/dgh3/{motion.py,charge.py,receipts.py,scan.sh,mklabs.py,rows.ts}`, labs `tools/battle-lab/dgh3-imm-eq-foe-{on,off}.json`.

## 19. Strike (release) body and the other items

- Release body: the foe Fly strike starts at frame 907 against the ROM's 908 (the lab-global 1-row offset of the dgh1 / dgh2 windows); unchanged.
- Foe digger's shadow return on its strike (item 2): residual, class **other**. ROM shadow reappears at 904 and the body at 908; ours 906 / 907. The un-hide runs at the body command's row 0 while the ROM un-hides ~4 rows before the body. Fixing it needs the digger drawn before the body command exists as a row (renderer-level, not a timing constant).
- Immune "It doesn't affect" chain (item 3): residual, class **other**. Dig strike on an immune target: text clear -2 rows, menu -3; the Earthquake control (`dgh3-imm-eq-foe`): text clear +5, menu +1. The signs differ, so it is not one hold constant. The ITDOESNTAFFECT print is 90 rows (hold 66), then a 5-row box.
- Player menu bounce phase (item 4): residual, **D4**-like phase: ours bounce step events are offset ~8 rows from the oracle's (period 9) on the first menu after battle start; 538 px at fly-foe 40..47 and left-plr 1542 / 1551 / 1560. Not changed.

## 20. Tier-1 and gates

`tests/dgh3FirstActionChargeBody.test.ts` reads `tools/integration/fixtures/dgh3/receipts.json` (two fresh after-probes per lab; before from the parent) and pins the production box (1 row), the print's glyph rows against the off108 ROM, and the handoff hold rows (Dig 8, Razor Wind 4, Solar Beam 7; a continuation segment gets none): 3 of its 5 tests fail on the parent's `battleResolutionPresentation.ts`.
Parent `a72fd347f`. Final code `12cd4e2de`.

- Census seeds 0..199 Scene ON, parent vs `12cd4e2de`: flat events identical 200/200, segmentation identical 200/200, type-sequence changes 32 (the removed pause command), sound 0 changed seeds. No sound rule moved, so score9 was not run.
- `npm run typecheck`: clean. `npm run test:gate`: 361 files / 2852 tests passed. dgh1, dgh2, liveFlyBounce, trn181ActionTransitionOn, chg161, tbd3, rcp12a, aud261 green.
- Importers on `battleResolutionPresentation.ts`, `battleResolutionPresentationRender.ts`, `moveAnimSounds.ts`, `chg161Anchors.ts`: 997 files in 40 batches, 0 failed (the first run, before the tail fix, failed `aud261MoveAnimSounds` Razor Wind: SE 133 twice).
