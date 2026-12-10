# Live games of 2026-12-09 through the frame catcher (fcl1)

The 22 challenge traces of `.integration/evidence/live-traces/20261209/` (manifest: 8 builds, 8 core commits), each played on its own core
commit's engine and on the ROM (battle scene on). Evidence: `.integration/evidence/fcl1/` (`out/<commit>/<id>/report.md` per run,
`out2/` the re-runs with message logging, `states/` the engine's per-menu state, `text-<id8>.txt` the message compares).

**Verdict: 22 traces; 7 compared, 15 skipped (the player left before the draft was finished, so the engine has no rentals and the ROM has
nothing to play). Gameplay: 7 identical, 0 different. No gameplay finding.** Presentation differences remain (below).

| id | build | core | frames | battles reached (action menus) | gameplay | presentation (stretches content/timing; picture / sound diffs; sound gaps within 1 frame) | tool notes |
|---|---|---|---|---|---|---|---|
| 2cc9c504 | 01c15b77 | aeac1cdcb | 272 | 0 | nothing to compare | none | never finished the draft; skipped (skipped.txt) |
| f3e9a7e2 | 01c15b77 | aeac1cdcb | 357 | 0 | nothing to compare | none | never finished the draft; skipped (skipped.txt) |
| 35fde257 | 01c15b77 | aeac1cdcb | 1187 | 0 | nothing to compare | none | never finished the draft; skipped (skipped.txt) |
| 7ddf2aa0 | c3f7c43f | dfd34c432 | 24230 | 1 (14) | same: species, HP, speed, stages, status, turn at every menu; messages same | 46/29; 163 / 2; 83% of 230 | a TORMENTed move refused on both sides; the refusal print is not in the engine message log the compare reads (below) |
| b46ef24b | c3f7c43f | dfd34c432 | 544 | 0 | nothing to compare | none | never finished the draft; skipped (skipped.txt) |
| e9b28d7a | c3f7c43f | dfd34c432 | 1132 | 0 | nothing to compare | none | never finished the draft; skipped (skipped.txt) |
| f4416f65 | c3f7c43f | dfd34c432 | 374 | 0 | nothing to compare | none | never finished the draft; skipped (skipped.txt) |
| a76065e4 | c3f7c43f | dfd34c432 | 3220 | 0 | nothing to compare | none | never finished the draft; skipped (skipped.txt) |
| 52a71a3c | 12ab30de | f09378446 | 707 | 0 | nothing to compare | none | never finished the draft; skipped (skipped.txt) |
| 1d70e0be | 12ab30de | f09378446 | 556 | 0 | nothing to compare | none | never finished the draft; skipped (skipped.txt) |
| 359e0c72 | 12ab30de | f09378446 | 342 | 0 | nothing to compare | none | never finished the draft; skipped (skipped.txt) |
| 8a026216 | aeaa423d | 32c233e62 | 7946 | 1 (2) | same at both menus; no battle text yet on either side | 26/33; 84 / 0; 82% of 22 | trace ends in the first turns |
| 1a174f5c | aeaa423d | 32c233e62 | 41483 | 3 (38) | same: species, HP, speed, stages, status, turn at every menu; messages same | 53/84; 343 / 0; 87% of 454 |  |
| e5e34e3f | bc9f337e | 57c549323 | 39958 | 2 (23) | same: species, HP, speed, stages, status, turn at every menu; messages same | 36/49; 441 / 1; 83% of 413 |  |
| 5fe4c71e | 97fc8ce3 | 8233b6344 | 709 | 0 | nothing to compare | none | never finished the draft; skipped (skipped.txt) |
| e5ec3174 | 97fc8ce3 | 8233b6344 | 487 | 0 | nothing to compare | none | never finished the draft; skipped (skipped.txt) |
| 3b690b40 | 5bb4335e | 9669044e4 | 24203 | 1 (14) | same: species, HP, speed, stages, status, turn at every menu; messages same | 20/29; 252 / 0; 94% of 154 |  |
| 1b435195 | 5bb4335e | 9669044e4 | 35877 | 1 (32) | same: species, HP, speed, stages, status, turn at every menu; messages same | 18/63; 44 / 0; 93% of 322 |  |
| 927742c7 | 5bb4335e | 9669044e4 | 60685 | 3 (48) | same: species, HP, speed, stages, status, turn at every menu; messages same | 45/89; 325 / 0; 95% of 563 | first run desynced at 33252 ROM frames (SELECT move switching, tool bug, fixed); the row is the re-run |
| d01144e1 | 5bb4335e | 9669044e4 | 229 | 0 | nothing to compare | none | never finished the draft; skipped (skipped.txt) |
| 24dc6a4e | 990a0d78 | 9cf94bf89 | 600 | 0 | nothing to compare | none | never finished the draft; skipped (skipped.txt) |
| cc567e30 | 990a0d78 | 9cf94bf89 | 655 | 0 | nothing to compare | none | never finished the draft; skipped (skipped.txt) |

## Gameplay

What was compared, per trace, between the engine and the ROM: at every battle action menu (171 menus across the 7 traces; the engine's
count equals the ROM's in all 7) the turn number, both active mons' species, HP, speed, 8 stat stages and status1; the whole trace's battle
messages as word streams (`textCompare.py`); the catcher's own picture/sound compare. Everything matches, so no set-up mismatch, no dying
ROM run, no desync before the first battle, no different move/text order, faint or winner at the end of a battle in these 7 games.

Not compared (no ROM-side reader yet): bench mons' HP, PP, held items, the RNG at the menu (the ROM's menu is read a few frames apart and
before the driver writes the RNG, so only noted). The 15 skipped traces never reached a battle, so there is no ROM battle to match them
against; they say nothing about gameplay.

The differences the message compare printed were all explained, none is a game difference:

- Trainer speeches (win/lose lines), and the next battle's intro ("X would like to battle!"): the ROM's speech strings start with control
  codes and are filtered, the intro is not a resolution message of the engine. 6 of 7 games.
- The last turn of a trace is cut on the ROM (the driver stops with the plan): `1a174f5c` f41437, `e5e34e3f` f39920, `927742c7` f60682.
- `7ddf2aa0` f23708: the ROM prints "GROWLITHE can't use the same move in a row due to the TORMENT!" when the player picks FLAME WHEEL under
  Torment (`BattleScript_SelectingTormentedMove`, `battle_scripts_1.s:3563`, a menu message); the engine rejects the same choice
  (`src/engine/battleScriptActionAdmission.ts:2711`, cause "tormented"), the turn that follows is the same on both sides, the message is
  only not in the log the compare reads. Presentation of a menu message at most.

## Presentation, by kind (picture differences: 1,652 over the 7 compared traces)

Counted by where on the screen the differing box is (all are "content/timing" differences against the ROM; each trace's report.md ranks
them with images):

| region of the differing box | ours only | ROM only |
|---|---|---|
| field middle (sprites, effects, HP boxes), y 56..112 | 407 | 455 |
| top (y < 56) | 349 | 362 |
| bottom text box / menu (y >= 112) | 30 | 46 |
| half the screen or more | 1 | 2 |

By menu context the differences are mostly `battle.fight` (904: one side shows the text/animation a few frames before the other), then
`draft.yesno` (178), `battle.party` (167), `battle.partySub` (114), `draft.cursor` (71), `swap.menu` (63), `summary` (57), `swap.yesno` (36),
`draft.menu` (20), `battle.action` (25), `swap.pick` (14), `field.yesno` (3).

- Sound: 3 differences in 7 traces (7ddf2aa0: a music duck at the summary screen is one stretch later in ours than on the ROM, 1 missing + 1 extra;
  e5e34e3f: an extra sound stop in the draft at engine frame 2596). Sound timing: 82-95% of the gaps within 1 frame per trace.
- The three half-screen differences are 37, 8 and 14 frames long (`7ddf2aa0` ROM only at ROM frame 24472, the battle end; `1a174f5c` ours
  only at 41474, the trace end; `e5e34e3f` ROM only in `swap.yesno` at 20583): fades at a boundary, not looked at in detail.
- A text shown by one side a few hundred frames before the other, e.g. `1b435195` "RHYHORN fainted!" at ~5200 (the ROM's text-box timing),
  is the usual "timing" stretch.

Still reachable on the current engine (master `4bd7e5f9b`)? Two traces were re-run on it with the same catcher (`out3/`): `3b690b40` 20
content / 29 timing stretches, 241 picture differences (252 on its own build) and `1b435195` 18 / 63, 44 (44). So the presentation
differences above are unchanged on master for these two; the other 5 were not re-run. No sound difference remains in those two.

## Catcher and tool findings (fixed in `tools/frame-catcher/`)

1. `romRun.py` did not model the SELECT move switching ("Switch which?"): the ROM reads as no menu there, the driver lost the fight menu
   ("anchor-left-early", stuck at an unplanned `battle.party` after 33,252 of 60,685 frames in `927742c7`). Fixed: `HandleMoveSwitching`
   counts as `battle.fight`. After it the run followed 135/135 menus.
2. `romRun.py` / compare crashed on a trace with no finished draft (`facts.rentals` None). Fixed in `run.sh` (writes `skipped.txt`).
3. New: `engineStates.mjs` + `gameplayCompare.py` (state at every action menu) and `textCompare.py` (battle messages, with the ROM's
   `texts` from `romRun.py`). See the README section.
4. Not fixed: compare deletes `engine/frames.bin` unless `KEEP=1`, so a compare can not be re-run without the engine stage.

## Commands used

```
# per commit: GAME=<git archive export of the commit's src+package.json> JOBS=2 nice -n 10 tools/frame-catcher/run.sh OUTDIR TRACE...
GAME=$EV/exports/<commit>/workspace JOBS=2 nice -n 10 tools/frame-catcher/run.sh $EV/out/<commit> $T/<id>.json ...
node --experimental-strip-types --no-warnings tools/frame-catcher/engineStates.mjs $T/<id>.json $EV/states/<id8>.json --game $EV/exports/<commit>/workspace
nice -n 10 python3 tools/run-mgba-probe.py $d/rom/done.json -- python3 tools/frame-catcher/romRun.py $d/engine $d/rom
python3 tools/frame-catcher/gameplayCompare.py $EV/states/<id8>.json $d
python3 tools/frame-catcher/textCompare.py $EV/states/<id8>.json $d
JOBS=2 nice -n 10 tools/frame-catcher/run.sh $EV/out3 $T/3b690b40....json $T/1b435195....json     # current engine
```

## fcl2: the wider compare over the same 7 games

`tools/frame-catcher/` now compares, at every battle action menu, more than fcl1 did (README, "Gameplay and text checks"): both sides' whole
party with the bench (personality, species, HP, status1, held item, moves, PP), both active battlers' four moves, PP and item (gBattleMons),
the turn number, and the RNG at the turn's start; and `run.sh` runs it (engineStates + gameplayCompare + textCompare) by default
(`GAMEPLAY=0` off), with the verdict at the top of each `report.md` and in `summary.md`. Evidence: `.integration/evidence/fcl2/`
(`out/<core commit>/<id>/report.md`, `gameplay.txt`, `text.txt`, `states.json`; `coverage.md`; `run-*.log`). The 7 games were re-run with the
fcl1 exports, each at its own core commit.

**Verdict: all 7 identical, 171 action menus, no gameplay difference** (the ROM run followed every engine menu in every game):

| id | core | menus | RNG compared | gameplay | messages |
|---|---|---|---|---|---|
| 7ddf2aa0 | dfd34c432 | 14 | 11 | identical | 2 stretches, the fcl1 ones (speech, torment refusal) |
| 8a026216 | 32c233e62 | 2 | 0 (the first turn only) | identical | none yet |
| 1a174f5c | 32c233e62 | 38 | 35 | identical | 3, the fcl1 ones (2 speeches, cut last turn) |
| e5e34e3f | 57c549323 | 23 | 20 | identical | 2, the fcl1 ones |
| 3b690b40 | 9669044e4 | 14 | 13 | identical | 1, the fcl1 one |
| 1b435195 | 9669044e4 | 32 | 31 | identical | 1, the fcl1 one |
| 927742c7 | 9669044e4 | 48 | 45 | identical | 3, the fcl1 ones |

The compare was not empty: in these games 299 menus had a bench mon below full HP, 44 a mon with status1, 8 a held item that changed (a berry
eaten), 273 a PP change of some mon; 0 ROM party records failed the checksum (the EncryptBoxMon reader artifact did not occur). The message
compare gives the same stretches as in fcl1 (same counts, same text).

Not a game difference, found on the way (tool findings, fixed in `tools/frame-catcher/`):

1. **The RNG at the ROM's menu is not the engine's, and cannot be read on the same frame**: the ROM's menu opens 6 to 7 frames after
   `HandleTurnActionSelectionState` starts, and the foe's AI move choice draws in between (`battle_controller_opponent.c:1567`); 12 of 13
   menus of 3b690b40 differ at the menu, and the ROM's value at the turn's start equals the engine's menu value on all of them. The compare
   uses that turn-start value (155 menus over the 7 games, all equal); a battle's first turn is set by the driver, not counted.
2. A first version of that read took the return from the party menu to the action menu as a new turn start (the ROM leaves `BattleMainCB2`
   there), and showed a false RNG difference at menu 3 of 1a174f5c; fixed, the game is identical.
3. `gEnemyPartyCount` reads 0 at a Factory battle's menu; the parties are read as all six slots.
