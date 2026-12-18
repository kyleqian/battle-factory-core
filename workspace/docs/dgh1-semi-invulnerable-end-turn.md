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
