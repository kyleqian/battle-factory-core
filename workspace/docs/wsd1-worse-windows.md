# wsd1: why three score9 windows got worse (analysis only)

Step wsd1, side lane, master c02dc7b51. Nothing under `src/` or `tests/` changed. The doc is meant for the next run's fix step.

Source of the windows: ISSUES.md #219, the "Multi-hit (mhm1" and "Win tail (etk2 / etk3" lines. Tools: `tools/integration/score9/segdiff.py <base> <run> --corpora X --scene Y`, the cell files under `.integration/evidence/score9/<run>/`, and `tools/integration/labCompare.sh` (ROM at :8014, `nice -n 10`).

| window | headline | confidence |
|---|---|---|
| (a) T2U ON 2058 res9, cry#77 f9310 (-1 to -3) | NOT the mhm1 final-box trim (2 rows, ON). The trim is correct. The real error is a constant -3 rows in the **trapping move** (Fire Spin / Wrap) body after an effectiveness print (NVE or SE), before Rock Blast hit 1. mhm1 only exposed it by fixing the rows after it. Lab-confirmed. | high |
| (b) T2E 643 res16, victory BGM (-42 to -45) | Double **Perish Song** faint at end of turn (foe 198, then player 192, then win). The engine runs the two faints back to back. The ROM runs `HandleFaintedMonActions` between them and sets the outcome later. The inter-faint gap is 26 rows short, and etk2's Perish `k=1` hold is a source-only fit. | medium-low |
| (c) T2C OFF 9880 res12, bgm#412 f8392 (-15 to -17) | **Toxic tick, then Wrap tick** KO (DoTurnDmg, `k=2`). Cry to SE16 is exact. SE16 to bgm is ROM 68 vs engine 61. etk2's constants were fitted on faint print to "defeat" print in Shedinja labs. The real-seed SE16 to bgm gap is 5 to 14 rows longer than the lab fit. | low-medium |

## Method

- `/tmp`-only helper scripts (not committed) that import `segdiff.windows()`. They print the per-ROM-row offset (engine minus ROM, relative to the decision commit) of one window in base vs run, and re-run the engine replay offline for a seed (about 4 s):
  `node --experimental-strip-types --no-warnings tools/integration/soundCensusRomReplay.ts replay --seed=N --scene=on|off --setup=<cell>.setup.json --out=... --events=1`.
  That gives `turnEvents[*].events` (with the script `label`) and `commands`.
- Labs: hand-written mechanicLab files, run with `labCompare.sh --scene on|off ... --out DIR <lab>`.
- Corpus scan: per seed, the ROM gap from the last SE16 to the last bgm 412, against the engine gap, for the etk2m run.

Confirmed by segdiff:

- T2U ON seed 2058 res9: 35 to 39.
- T2E seed 643 res16: ON 94 to 97, OFF 102 to 105.
- T2C OFF seed 9880 res12: 35 to 37. T2C ON gets 2 better.

---

## (a) T2U ON seed 2058 res9: first differing ROM row cry#77 (Ponyta faint cry) at f9310

### Situation

- Foe Ponyta (77) used Fire Spin on the player's mon earlier in the window. The player then uses **Rock Blast** (350, shape-A DoMultiHit, 4 hits), and the last hit KOs Ponyta (faint cry 77).
- The order is: Fire Spin effectiveness print (not very effective in the real seed), then the Fire Spin wrap print, then Rock Blast hit 1 to hit N, then the last-hit box, then the faint cry.

### What each run does (aligned rows, engine minus ROM)

| ROM frame | row | base `m0-1cd2abb1c` | `mhm1` |
|---|---|---|---|
| 8143, 8245 | SE150, SE12 (Fire Spin hit, NVE) | 0 | 0 |
| 8552 to 9076 | Rock Blast hits 1 to 3 (SE193 / 131 / 14 each) | -3 | -3 |
| **9310** | **cry#77** | **-1** | **-3** |
| 9376 | SE16 | -1 | -3 |
| 9449 to 9620 | SE114, SE15, cry102 | -2 | -2 |

The hits are -3 in both runs: the error is already there before hit 1. The base only looked better at the cry because its final box was 2 rows too long (+2 on top of the -3, giving -1). mhm1 shortened that box, so the cry now sits at the same -3 as the hits it follows. Last hit to cry is exactly 234 rows in the ROM and in the mhm1 engine.

### Which mhm1 trim applies before cry#77

The shape-A final-box trim, `MULTI_HIT_SHAPE_A_FINAL_BOX_ON_TRIM_ROWS = 2` (Scene ON, move 350 has no per-move entry in `MULTI_HIT_SHAPE_A_FINAL_BOX_TRIM_ROWS`), in `hitAllLoopEmptyBoxTiming` (`src/engine/battleResolutionPresentation.ts` ~L909 to 950):

```
const finalTrim = shapeA && !offFinal
  ? MULTI_HIT_SHAPE_A_FINAL_BOX_TRIM_ROWS.get(...)
    ?? (multiHitLoopSceneOff(events, index) ? 0 : MULTI_HIT_SHAPE_A_FINAL_BOX_ON_TRIM_ROWS)
  : 0;
minimumFrames: printExecution - from + (offFinal ? -1 : 1)
  + (onFinal ? MULTI_HIT_FINAL_BOX_PLAIN_BODY_ROWS : 0) - finalTrim
```

It is the trim that moved cry#77 and SE16 from -1 to -3. It is correct: it makes the last-hit-to-cry distance exact (234 vs 234). I did not trace by hand whether the KO case takes this branch or the `HIT_ALL_LOOP_KO_BOX_TIMING` early return for `next.payload.kind === "play-faint-cry"`; the measured 2 row move says the trim was applied. Do not revert it. The window is worse only because it unmasked the -3 in front of hit 1.

### True cause (lab-confirmed)

The trapping-move body is 3 rows short whenever the Fire Spin damage hit is followed by an effectiveness message (NVE or SE) before the wrap message. wfb1/hpf5 (`WRAP_SECONDARY_TAIL_FRAMES = 8`, `WRAP_SECONDARY_PC`, the `wrapSecondary` hpLead entry) was fitted on neutral hits only, where there is no effectiveness print.

Labs: player lead Rock Blast, foe lead Ponyta with Fire Spin, 3 mons each side, scene ON, scripted A presses:

| lab (draft name, not committed) | player lead | Fire Spin effect | effectiveness print to wrap print, ROM | engine | diff |
|---|---|---|---|---|---|
| `wsd1-firespin-then-rockblast-on` | Rhyhorn 111 L50 | NVE | 223 to 314 = 91 | 224 to 312 = 88 | -3 |
| `wsd1-firespin-se-then-rockblast-on` | Bulbasaur 1 L50 | SE | 238 to 326 = 88 | 237 to 322 = 85 | -3 |
| `wsd1-firespin-neutral-then-rockblast-on` | Rattata 19 L50 | neutral | (no effectiveness print) wrap print 234 vs 235, intro print 345 vs 346 | | +0 (the +1 is hit 1 hp noise) |

After the wrap print, the print to print gaps agree: wrap print to Rock Blast intro print is 111 in the ROM for NVE and 111 in the engine, then every hit is spaced exactly. Hit 1 damage differs by 1 hp in all three labs (no seed match for hand-written labs), so absolute hit offsets carry a 1 row noise; the gaps do not.

ROM script labels in the lab: `BattleScript_HitFromAtkAnimation+0xf` (effectiveness print), then `BattleScript_MoveEffectWrap+0x5` (wrap print), then `BattleScript_EffectMultiHit+0x9` (Rock Blast intro print), then `BattleScript_DoMultiHit+0x1b` and `+0x1d` (hits). The engine commands: `0.4 message` to `0.5 message` to `0.6 move-animation`; the `0.5 message` hold is 3 rows short.

### Predicted effect

Adding 3 rows removes the constant -3 before hit 1 (hits, cry and SE16 all move to 0). Window 2058 res9 should drop from 39 to about 3. The remainder is +1 on the post-cry rows SE114, SE15 and cry102 (the ball tray and next-mon rows).

### Proposed rule (C lines)

In `src/engine/battleResolutionPresentation.ts`, the wrap secondary print hold (`WRAP_SECONDARY_TAIL_FRAMES = 8`, L~6371, used at L~6414 and L~6598 and built into the hpLeadRows map at L~10740): add

```
const WRAP_SECONDARY_AFTER_EFFECTIVENESS_PRINT_ROWS = 3;
// tailFrames: WRAP_SECONDARY_TAIL_FRAMES + (effectivenessPrintPrecedes ? 3 : 0)
```

where `effectivenessPrintPrecedes` is true when the damage hit is followed by a `battle-message` of kind "super effective" or "not very effective" before the wrap print (the engine already has this fact: the previous command in that turn is the `0.4 message` effectiveness message).

### Proposed lab

The three labs above (NVE, SE, neutral), as `tools/battle-lab/wfb2-*.json` or similar, with these `overrides.parties` (exactly 3 mons a side):

- player: lead Rhyhorn/Bulbasaur/Rattata L50 with 4x Rock Blast (350), then two Rattata L35 with Tackle (2) as filler
- opponent: lead Ponyta (77) L50 with 4x Fire Spin (83), then two Rattata L30 with Tackle as filler
- trace: A, 18 off, A, then 1100 off

Pass condition: the effectiveness print to wrap print gap is 91 (NVE) / 88 (SE) in both ROM and engine, and neutral stays exact. Run with `--match-damage --max-seed N` if a seed with equal hit 1 damage is wanted.

### Confidence: high

Lab-confirmed on three effectiveness cases. The only open point is whether the real seed's effectiveness print is NVE (the lab numbers are the same for NVE and SE).

Fixed by wfb2: see docs/wfb2-wrap-after-effectiveness.md (+3 rows after an effectiveness line, both scenes, ROM-exact).

---

## (b) T2E seed 643 res16: victory BGM #412 at ROM f18556 ON / f12742 OFF (base -42, etk2m -45)

### Situation

Re-running the engine for 643 shows the last turn ends with a **double Perish Song faint**:

1. End of turn: Perish count 0 on the foe (198) first. `BattleScript_PerishSongTakesLife` runs `tryfaintmon`.
2. The faint is handled, then the player's mon (192) hits count 0 and also faints.
3. The battle ends in a win (the player's last mon fainted after the foe's, with the foe's side empty first).

Last engine labels: end turn, Perish tick (foe), faint scripts, Perish tick (player), faint scripts, win.

### ROM vs engine

SE16 (faint sound) to the bgm 412:

| | ROM | engine (etk2m) | engine (base) |
|---|---|---|---|
| SE16 to bgm gap | 79 | 62 | not measured |
| inter-faint gap (first faint to second faint) | 412 | 386 | |

So the engine runs the two Perish faints 26 rows closer together than the ROM, and the BGM a further 17 rows early, relative to the last SE16.

The 79 row ROM SE16 to bgm gap is a plain direct-hit sized gap (the same as a normal KO win tail). etk2's `END_TURN_WIN_TAIL_BASE_ROWS = 22` plus `END_TURN_WIN_SCRIPT_ROWS` (Perish `k=1`) places the BGM at hold - 4 via `victoryBgmAnchor` in `battleEndSounds.ts`. That k=1 value is a source-only fit: in `docs/etk2-end-turn-ko-win.md` no lab measured Perish.

### Cause (source reasoning; not ROM-lab proven)

In `reference/pokeemerald`:

- `BattleScript_DoTurnDmg` and `DamagingWeatherLoop` end in `tryfaintmon` + `checkteamslost`, which sets `gBattleOutcome`.
- `BattleScript_PerishSongTakesLife` has **no** `checkteamslost`.
- `BattleTurnPassed`: if `gBattleOutcome == 0` it runs the field/battler end-turn effects; then `HandleFaintedMonActions` (GiveExp + `HandleFaintedMon` scripts); then `HandleWishPerishSongOnTurnEnd`, which re-enters per battler.

So for Perish the order is: tick (battler A) faints, then the faint scripts and GiveExp round (`HandleFaintedMonActions`), then the outcome is checked, and only after that the Perish tick for the next battler. The engine's etk2 rule treats Perish like DoTurnDmg (a 1 row hold, back to back) and does not model that round between the two faints. The 26 row inter-faint gap matches the length of a faint-script round (faint cry, `pause LONG`, dofaintanimation, ATTACKERFAINTED print) plus the win check.

Why the base was already early (-42): the base placed BGM at the faint dismiss + `VICTORY_BGM_AFTER_FAINT_DISMISS` (22) with no model of the faint-script round between the two Perish faints (inference from the 26 row inter-faint gap; the base replay was not re-run).

Which win path etk2 does not cover: Perish Song where **both** mons faint at end of turn (the second faint is the player's, and the win comes from the first faint having emptied the foe's side). etk2's k table has a single Perish entry for the one-faint case.

Why etk2 made it 3 worse: etk2's hold for Perish `k=1` adds BGM delay on top of the second faint, and the corpus 643 gap is dominated by the missing inter-faint round, not by the tail.

### Proposed rule (C lines)

In the end-turn win path (`src/engine/battleEndSounds.ts` `victoryBgmAnchor`, and the end-turn script rows in `battleResolutionPresentation.ts`):

```
// Perish-song double faint at end of turn
const PERISH_BETWEEN_FAINTS_ROUND_ROWS = 26;   // fit on 643; to be measured in the lab
// if (endTurnScript === "perish" && twoFaintsThisTurn) gapBetweenFaints += PERISH_BETWEEN_FAINTS_ROUND_ROWS;
// BGM tail after the SECOND faint = direct-hit KO tail (79 from SE16), not k=1 hold
```

### Proposed lab

mechanicLab, `overrides.parties`:

- player: lead Rattata 19 L50 with Perish Song (195) x4; slot 2 Rattata L50 Perish Song; slot 3 any spare (a 3rd mon is required, exactly 3 per side)
- opponent: lead Rattata 19 L50 with Splash/Tackle; Perish Song on the foe is not needed since the user's Perish Song hits both sides
- trace: A (Fight), A (Perish Song), then 3 turns of A with 18 off (count 3, 2, 1), then run to the win with a frames cap large enough (about 3000)

Both the foe lead and the player lead must be at count 0 together: the lab needs the **player to have a second party mon that survives**, otherwise the result is a draw (no win). That is why my attempt `wsd1-perish-on` stopped at the first faint: the lab frames cap ended the capture, and the press-phase offsets were +18/+36 (an extra A per turn on my side), so no BGM row came out. The next attempt should use `--frames 4000` and `--kinds se,cry,bgm`, and a trace of 1 press per turn.

Pass condition: ROM inter-faint gap is 412 rows and SE16 to bgm is 79 in the ROM. Compare per row labels `BattleScript_PerishSongTakesLife` and `BattleScript_FaintAttacker`.

### Confidence: medium-low

The path (double Perish faint) and the 26 row inter-faint gap are measured on seed 643 from the corpus. The mechanism (`HandleFaintedMonActions` between the ticks, no `checkteamslost`) is from source, and no ROM lab confirmed it. A lab is needed before editing.

---

## (c) T2C OFF seed 9880 res12: bgm#412 at f8392 (base -15, etk2m -17)

### Situation

The last turn ends with a **toxic poison tick**, then a **Wrap tick**: the foe is KOed at end of turn by DoTurnDmg (poison) or `WrapTurnDmg`. `END_TURN_WIN_SCRIPT_ROWS` DoTurnDmg `k=2` applies.

### ROM vs engine

| | ROM | engine (etk2m) | engine (base) |
|---|---|---|---|
| cry to SE16 | exact | exact | exact |
| SE16 to bgm gap | 68 | 61 | 63 |
| diff | | -7 | -5 |

So the faint itself is exact. etk2 moved the BGM earlier (-5 to -7) because its constants (P + 22 + k) were fitted on the **faint print to "Player defeated" print** gap, not the SE16 to bgm gap. The score9 scoreboard scores SE16 to bgm.

### Cause

The sand lab (etk2 `k=4`) was exact, but real seeds are 5 to 14 rows longer than the lab fit. 1328 (sand) is still -11 despite the lab fit, so the real-seed SE16 to bgm path is longer than the etk2 lab path. I did not isolate the missing rows. Possible: the end-turn faint after a **second residual** (the Wrap tick after the toxic tick: a `WrapTurnDmg` print plus the `tryfaintmon` of the second tick), the exp/level-up round, or the "foe fainted" to "Player defeated" printing path, none of which the etk2 Shedinja labs (single residual) include.

Why the base was already early (-15): not isolated. Best guess: the base's faint dismiss + `VICTORY_BGM_AFTER_FAINT_DISMISS` (22) does not include the rows of the second residual (Wrap tick) in the same end-turn, so two-residual turns are short.

Which win path etk2 does not cover: the end-turn KO when **two** residual effects are queued in the same end-turn (toxic then Wrap), and whenever an exp / level-up round (`HandleFaintedMonActions` GiveExp) happens between the faint and the win.

### Corpus scan (etk2m, SE16 to bgm outliers, engine minus ROM)

- OFF: 9880 (-7), 643, 1328 (-11), 5387, 2880, 5096, 2411.
- ON additionally: 7996, 5274, 9300, 2174. 9300 ON is 2 worse under etk2.

All are end-turn win paths; the pattern is that etk2m is short on seeds with more than one residual or a sand tick.

### Proposed rule (C lines)

Measure first, then fit the missing constant in `END_TURN_WIN_SCRIPT_ROWS` (the `DoTurnDmg` entry and the `DamagingWeatherLoop` entry) per residual count:

```
// END_TURN_WIN_TAIL_BASE_ROWS stays 22 (faint print to defeat print)
// new: END_TURN_WIN_BGM_EXTRA_ROWS (SE16 to bgm), fitted per script from the labs below
//   DoTurnDmg x1 = ?, DoTurnDmg x2 (toxic + wrap) = ?, sand = ?
```

Do not change `END_TURN_WIN_TAIL_BASE_ROWS` itself: it is correct for faint print to defeat print.

### Proposed lab

Rerun the existing etk2 labs (`tools/integration/etk2Labs.py`; Shedinja foe, `spam(n)` = 2 frames A + 16 off) with `--kinds se,cry,bgm` so SE16 to bgm is visible, for:

1. psn (single residual)
2. toxic + Fire Spin (or Wrap) on a foe that is low on hp, so the toxic tick and the wrap tick fall in the same turn
3. sand (to explain 1328)

mechanicLab `overrides.parties`: player lead with Toxic (92) and Fire Spin (83) or Wrap (35) against a foe lead (Shedinja or any low hp mon), with filler mons. The mechanicLab override does not set hp or status (`_validate_loadout_overrides` allows only moves/ppUps/item/ability/types/friendship for battlers), so the "low hp" must come from a prior hit in the trace.

### Confidence: low-medium

The path is known and the faint is exact, but the missing 5 to 14 rows were not isolated to a script label. The statement that etk2's constants are fitted on the wrong pair of rows is solid.

---

## Open points and cheap checks for the fix step

1. (a) Fix first: it is lab-confirmed and file-local. Rerun T2U ON 2058 res9 and check that the other Fire Spin / Wrap seeds with an effectiveness print improve.
2. (b) and (c): run the ROM labs listed above before editing any constant. Both rely on source reasoning plus corpus gaps.
3. (b) and (c) share `victoryBgmAnchor` / `END_TURN_WIN_*`; fit them together, otherwise (b)'s gain can cost (c).

PAPERCUT: mechanicLab requires exactly 3 mons on each side, so a 1-mon-foe lab is impossible, and "both last mons die" labs risk a draw.
PAPERCUT: `labCompare` has no seed for hand-written labs (`--match-damage` gave NOSEED), so hit 1 damage differs by 1 hp and absolute offsets carry 1 row noise; only print to print gaps are usable.
PAPERCUT: the lab frames cap stops end-of-battle labs before the win; `--frames N` has to be raised by hand.
PAPERCUT: etk2m's constants are fitted to print to print gaps, but score9 scores SE16 to bgm, so a lab fit can be exact and the corpus still short.
