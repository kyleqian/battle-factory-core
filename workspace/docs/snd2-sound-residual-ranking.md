# snd2: the S11 sound residual ranked by cause class (analysis only)

Step snd2, side lane, master `66e5e63b2`. Nothing under `src/` or `tests/` changed; no ROM job and no score9 run was started (every cell needed was finished).
Input runs: tuning corpora `score9/tbd9` (commit `bd31c9ef4`, 46 of 46 cells done) and held-out `score9/final-t2h-dd2b5db87` (T2H, 40 seeds, both scenes).
Totals re-derived from the per-seed files equal the run tables exactly: tuning ON 37,130 / OFF 6,460, T2H ON 3,511 / OFF 651 (0 missing / 0 extra everywhere, so all mass is row-offset mass).

## Method

1. Windows. `segdiff.windows()` (the score9 segment pairing: `menuK` = menu open -> commit, `resK` = commit -> next menu open; SE 5 `SE_SELECT` is not scored) per seed, both scenes, every corpus of both runs.
   20,641 windows have scored ROM rows, 6,288 have mass > 0 (tuning ON 4,315 / OFF 1,576, T2H ON 286 / OFF 111). Every mass > 0 window is a `res` window.
2. First differing ROM row (the brief's / wsd1's method). The first ROM row (ROM frame order) whose engine-minus-ROM offset is not 0, with the preceding scored ROM row (or `START` = the commit) and the turn's moves (the engine `timeline` row at the decision's commit: `[player, foe]` last moves).
   A class is "first row family after preceding row family": HIT = SE 12 / 13 / 14 (`SE_NOT_EFFECTIVE` / `SE_EFFECTIVE` / `SE_SUPER_EFFECTIVE`), ANIM = any other `SE_M_*` (ANIM after ANIM split at a 90-row gap: same body vs the next action), STAT = SE 239 / 245, TRAY = `SE_BALL_TRAY_ENTER`, BALL = `SE_BALL_OPEN`, LOWHP = `SE_LOW_HEALTH`, CRY, BGM.
   The whole window's mass is charged to its class (table A).
3. Step attribution (cross-check, because a first row at +-1 says little). In each window the offsets form steps (a row whose offset differs from the previous row's). Each window's mass is split over its steps in proportion to `abs(step) * rows from that step to the window end`, and each step is classed by its own row and preceding row. Steps with abs(step) >= 3 are the "large-step" part (table B).
4. What-if (exact, no ROM). For a candidate rule "row R after row P is k rows off", shift row R and every later row of the window by k in EVERY occurrence (also the windows that are exact today) and re-sum abs(offsets). A rule that is right lowers the mass; a +-1 that is phase noise raises it.
5. Press gate. `SE_SELECT` rows (unscored) were paired engine vs ROM in order per `res` window to find presses the engine accepted one A pulse (the ROM drive pulses A every 17 frames) earlier or later than the ROM.

Commands (rerunnable, scripts in the appendix; about 20 s each pass):

```sh
ln -s /srv/pokebench/pokeemerald-factory-core/workspace/.integration .integration   # worktree only; removed at the end
python3 /tmp/snd2/collect_all.py tbd9 tbd9 /tmp/snd2/all.jsonl
python3 /tmp/snd2/collect_all.py final-t2h-dd2b5db87 t2h /tmp/snd2/all.jsonl
python3 -c "import json; [print(l, end='') for l in open('/tmp/snd2/all.jsonl') if json.loads(l)['mass'] > 0]" > /tmp/snd2/w.jsonl
python3 /tmp/snd2/tables.py           # tables A and B
python3 /tmp/snd2/selall.py           # SE_SELECT pairing (press gate)
python3 -c "from whatif import *; ..."  # what-ifs, the predicates are in the tables below
```

## Headline

- Most of the mass is +-1 / +-2 row steps: tuning ON 52.9 % (abs 1) + 17.7 % (abs 2), OFF 38.6 % + 13.3 % of the step-attributed mass. Large steps (abs >= 3) are ON 10,926 (29.4 %), OFF 3,107 (48.1 %); in held-out T2H they are a larger share (ON 1,860 = 53 %, OFF 424 = 65 %), because the tuning corpora were mined.
- The +-1 classes look like rules at first: several are one-signed (TRAY after FAINT 183 - / 6 +, BALL after TRAY 76 - / 0 +, LOWHP after HIT ON 186 + / 7 -). They are not. In each of them most occurrences are exact today, and the same fainted species with the same ROM gap gives -1 in one seed and 0 in another (74 of 121 such repeated keys are mixed).
  Every blanket +-1 shift makes the tuning mass worse (table C). This is the D4 CPU-phase class (`ISSUES.md` #219, the 2026-12-04/05 run: 82 % D4 on the mined corpora). No step should chase it.
- The single largest recurring large-step mechanism is the **press gate**. `fainted!\p` (`src/battle_message.c:74-75`) waits for A / B (`TextPrinterWaitWithDownArrow`, `src/text.c:865`, `PlaySE(SE_SELECT)`). The ROM drive pulses A every 17 frames, so a 1-frame difference in the accept edge moves everything after it by 17 rows.
  105 of 26,564 paired `SE_SELECT` rows are exactly one pulse off (80 engine early). 81 of them sit right after a faint (2.3 % of the 3,534 post-faint selects), and they produce the 15..18-row TRAY / BALL / cry jumps.

## Table A: first differing ROM row, top 15 classes by mass (both scenes)

Cells: windows / **mass** (share of the scene's tuning mass) / tuning corpora of 23 / seeds / T2H windows: mass / median first offset / share of the class mass in windows whose first offset is abs <= 2 / sign count. Tuning = `tbd9`; T2H = `final-t2h-dd2b5db87`.

| # | first differing ROM row after the preceding row | ON | OFF | total (incl. T2H) |
|---|---|---|---|---:|
| 1 | ANIM after ANIM (gap >= 90: the next action after a status action) | 858 / **8,657** (23.3%) / 23 / 263 / 37: 1175 / +1 / 70% / 516+ 379- | - | 9,832 |
| 2 | ANIM after HIT (the next action after a damaging hit) | 616 / **6,334** (17.1%) / 23 / 261 / 44: 776 / -1 / 70% / 246+ 414- | - | 7,110 |
| 3 | ANIM after START (the turn's first SE) | 578 / **6,682** (18.0%) / 23 / 196 / 27: 340 / -1 / 80% / 256+ 349- | 2 / **7** (0.1%) / 2 / 2 / 0: 0 / -1 / 100% / 0+ 2- | 7,029 |
| 4 | HIT after ANIM (the hit SE inside a move body) | 1013 / **6,457** (17.4%) / 23 / 329 / 67: 388 / +1 / 99% / 587+ 493- | - | 6,845 |
| 5 | TRAY after FAINT (the replacement's party tray) | 173 / **790** (2.1%) / 21 / 149 / 16: 116 / -1 / 93% / 6+ 183- | 241 / **1,120** (17.3%) / 22 / 197 / 23: 105 / -1 / 81% / 22+ 242- | 2,131 |
| 6 | STAT after HIT (secondary stat change) | 104 / **791** (2.1%) / 22 / 81 / 13: 91 / +1 / 88% / 97+ 20- | 139 / **411** (6.4%) / 22 / 100 / 11: 36 / -1 / 69% / 28+ 122- | 1,329 |
| 7 | ANIM after ANIM (gap < 90: inside one body) | 129 / **1,123** (3.0%) / 22 / 77 / 15: 200 / -1 / 88% / 33+ 111- | - | 1,323 |
| 8 | HIT after START (OFF: the turn's first SE) | 1 / **22** (0.1%) / 1 / 1 / 0: 0 / +1 / 100% / 1+ 0- | 354 / **1,252** (19.4%) / 23 / 166 / 15: 45 / +1 / 68% / 200+ 169- | 1,319 |
| 9 | HIT after HIT (OFF: the next action after a hit) | - | 204 / **859** (13.3%) / 21 / 131 / 14: 310 / -1 / 57% / 28+ 190- | 1,169 |
| 10 | ANIM after STAT | 95 / **1,043** (2.8%) / 21 / 74 / 12: 103 / +1 / 58% / 59+ 48- | - | 1,146 |
| 11 | ANIM after CRY (the first action after a send-in) | 128 / **1,032** (2.8%) / 22 / 109 / 9: 43 / -1 / 83% / 49+ 88- | - | 1,075 |
| 12 | CRY after HIT (the faint cry after the KO hit) | 48 / **343** (0.9%) / 19 / 43 / 2: 72 / +1 / 66% / 30+ 20- | 46 / **606** (9.4%) / 20 / 41 / 0: 0 / -1 / 41% / 12+ 34- | 1,021 |
| 13 | LOWHP after HIT (the low-health beep) | 184 / **719** (1.9%) / 22 / 150 / 9: 77 / +1 / 86% / 186+ 7- | 33 / **144** (2.2%) / 15 / 31 / 6: 23 / -1 / 68% / 7+ 32- | 963 |
| 14 | ANIM after SE_SHINY (after an item / cure body: `General_HeldItemEffect`, Aromatherapy, Refresh, Heal Bell) | 42 / **932** (2.5%) / 17 / 34 / 3: 8 / -1 / 25% / 21+ 24- | - | 940 |
| 15 | BALL after TRAY (send-out ball after the tray) | 32 / **298** (0.8%) / 15 / 32 / 1: 3 / -1 / 100% / 0+ 33- | 41 / **133** (2.1%) / 18 / 38 / 2: 5 / -1 / 100% / 0+ 43- | 439 |

Read: every class recurs in 15..23 corpora and in T2H, but in 13 of 15 classes 57..100 % of the mass is in windows whose first offset is +-1 / +-2. The first differing row only marks where a 1-row phase drift starts. Classes 14 and 12 OFF are the exceptions (large first offsets).

## Table B: large steps (abs(step) >= 3), step-attributed, by cause class

Cells: windows / **step mass** (share of the scene's tuning mass) / tuning corpora / T2H windows: mass / median step (engine minus ROM).
The classes are checked in this order (first match wins): the press quantum (R2), the rest of the faint chain, a turn with Dig / Bounce / Fly / Dive (R1), after `SE_SHINY` (R3), the turn start, then by the preceding row.

| # | cause class | ON | OFF | total (incl. T2H) |
|---|---|---|---|---:|
| 1 | next action after a status / no-hit action (ON ANIM >= 90 rows after ANIM) | 140 / **2,702** (7.3%) / 20 / 20: 560 / -4 | 12 / **187** (2.9%) / 10 / 2: 8 / -6 | 3,456 |
| 2 | next action after a damaging hit | 79 / **2,058** (5.5%) / 17 / 8: 157 / -3 | 48 / **556** (8.6%) / 18 / 6: 190 / -4 | 2,961 |
| 3 | R1: a turn with a two-turn semi-invulnerable move (Dig / Bounce / Fly / Dive) | 67 / **1,249** (3.4%) / 16 / 3: 583 / +3 | 31 / **388** (6.0%) / 11 / 1: 112 / -3 | 2,332 |
| 4 | faint / replacement / victory chain, other (Static / Poison Point after the faint, item after a KO, victory BGM) | 62 / **1,014** (2.7%) / 20 / 5: 143 / -4 | 37 / **514** (8.0%) / 19 / 5: 67 / -3 | 1,739 |
| 5 | turn-start lead (the turn's first SE; tbd10's class for EffectHit-family foe moves) | 51 / **1,175** (3.2%) / 11 / 3: 21 / +3 | 18 / **305** (4.7%) / 10 / 2: 6 / -3 | 1,507 |
| 6 | R2: faint -> replacement tray / ball, 10..20-row quantum (press gate) | 15 / **512** (1.4%) / 11 / 2: 49 / -16 | 21 / **679** (10.5%) / 14 / 0: 0 / -15 | 1,240 |
| 7 | in-body SE spacing (a row < 90 rows after the previous SE) | 49 / **605** (1.6%) / 17 / 8: 304 / +3 | 1 / **12** (0.2%) / 1 / 0: 0 / +12 | 921 |
| 8 | R3: the next row after an item / cure `SE_SHINY` body | 34 / **876** (2.4%) / 13 / 0: 0 / -5.5 | - | 876 |
| 9 | row after a cry (send-in cry, faint cry, Roar) | 22 / **352** (0.9%) / 13 / 2: 21 / +3.5 | 14 / **260** (4.0%) / 9 / 3: 34 / -3 | 668 |
| 10 | next action after the low-health beep | 18 / **385** (1.0%) / 13 / 2: 21 / -4 | 9 / **205** (3.2%) / 7 / 1: 6 / -3.5 | 617 |

Classes 1, 2, 3, 5, 8 are made of many shapes of 1..3 windows each (largest single shapes: T2C s3852 res10 Flamethrower -> foe Blizzard +30, 450; T2D s673 res12 Flatter -> Mud-Slap -30, 257; T2H s7277 res11 / res15 Recover -> Dig strike +17, 425). Not one recurring rule. The recurring, one-signed shapes found by scanning every (row, preceding row, gap side) pair over ALL occurrences (exact ones included):

| shape (Scene ON unless said) | occurrences / abs(step) >= 3 / sign | tuning corpora / T2H | steps |
|---|---|---|---|
| press gate after `fainted!\p` (both scenes, the jumps of R2 and part of class 4) | 3,534 post-faint selects / 81 one-pulse jumps / 63 engine early | 12 ON + 11 OFF / 6 windows | -15 .. -18, +13 .. +17 |
| `SE_M_THUNDERBOLT2` (Static's paralysis animation) after `SE_FAINT` of the Static holder | 9 / 9 / all - | 7 / 1 | -7 .. -14; the following tray is then one pulse early (-18) in 4 of 4 |
| `SE_M_SOLAR_BEAM` (release) after `SE_M_MEGA_KICK` (Solar Beam's own charge SE, `SolarBeamSetUp`), gap >= 90 | 8 / 6 / all - (the other 2 are -2) | 4 (t2c x2, t2f, t2m, t2q) / 1 | -2 .. -6, never 0 |
| Aromatherapy / Refresh body: `SE_M_MORNING_SUN` after `SE_M_STAT_INCREASE` (94 rows) | 14 / 14 / all - | 5 / 0 | -4 every time (the body's first SEs +4, MORNING_SUN back on time) |
| Dig strike (`SE_M_MEGA_KICK2`, `DigUnleash`) after the charge (`SE_M_DIG`), gap >= 100 | 50 / 16 / 10 - 6 + | 10 / 0 | -3 .. -8 at gap 380 .. 399, +3 at gap 487 .. 616: mixed, needs the foe's in-between move |

## Table C: what-ifs (the +-1 classes are not rules)

| candidate rule (shift that row and the rest of its window) | tuning: occurrences, mass before -> after, better / worse | T2H |
|---|---|---|
| ON tray after faint +1 | 648, 4,982 -> 5,548 (+566), 296 / 345 | 358 -> 382 (+24) |
| OFF tray after faint +1 | 647, 2,441 -> 2,792 (+351), 280 / 360 | 166 -> 208 (+42) |
| ON / OFF ball open after tray +1 | 759, +600 / 759, +359 | +15 / +35 |
| ON low-health beep after a hit -1 | 537, 3,737 -> 5,793 (+2,056), 121 / 388 | +163 |
| ON stat SE after a hit -1 | 429, +1,082, 116 / 300 | +97 |
| ON next action after an NVE / EFF / SE hit (+1 / +1 / -1) | +3,826 / +14,935 / +2,362 | +260 / +1,180 / +110 |
| ON first SE of a turn +1, OFF -1 | +88,236 / +18,870 | +6,306 / +1,494 |
| **press gate: the engine catches the ROM's pulse** (rows after the jumped select moved by -delta) | ON 50 windows 2,712 -> 1,241 (**-1,471**), OFF 41 windows 1,376 -> 525 (**-851**) | ON -153, OFF -34 |
| of which: no upstream drift (the last scored row before the select is within +-2) | 49 windows, ON -899, OFF -625 (**-1,524**) | -85 |
| of which: an upstream lead error >= 3 (same sign) carried across a pulse | 47 windows, ON -572, OFF -426 | -102 |
| ON Solar Beam release after its charge +3 (+4) | 7, 274 -> 136 (**-138**), 5 / 0 (+4: -168, 5 / 2) | 33 -> 9 (-24) |
| ON Static anim after the holder's faint: remove its step and the tray jump behind it | 8 windows, 463 -> 142 (**-321**) | 65 -> 6 (-59) |
| ON Aromatherapy / Refresh body first SEs -4 | 14 windows, 251 -> 173 (-78) | 0 |
| ON Dig strike after the charge (gap < 400) +3 | 91, 920 -> 6,921 (+6,001) | +333 |

## The three best next steps

1. **Press gate: the `fainted!\p` accept edge (both scenes).**
   - Why: the largest recurring large-step class: R2 plus part of class 4, 12 ON + 11 OFF tuning corpora, present in T2H, and 10.5 % of OFF tuning mass on its own.
     It is one mechanism (one 17-frame A pulse), and it is invisible to the scoreboard because `SE_SELECT` is not scored. Of the 105 one-pulse jumps, 51 (49 tuning + 2 T2H) have no upstream drift (the last scored row before the select is within +-2: the accept edge itself), and 36 of those 51 are the engine accepting one pulse EARLY right after the faint SE or the faint cry's BGM-duck restore.
     So the engine's accept edge for `fainted!\p` is about one frame early in part of the faint prints. #223 (btn1 / btn2) modelled the edge as "print + glyph count".
   - Source suspect: `reference/pokeemerald/src/text.c:865` / `:884` (`TextPrinterWaitWithDownArrow` / `TextPrinterWait`: `JOY_NEW(A_BUTTON | B_BUTTON)` -> `PlaySE(SE_SELECT)`), `src/battle_message.c:74-75` (`sText_AttackerFainted` / `sText_TargetFainted` end in `\p`), `data/battle_scripts_1.s:2817` (`BattleScript_FaintTarget`: `playfaintcry`, `pause B_WAIT_TIME_LONG`, `dofaintanimation`, `printstring`), `src/battle_controller_player.c:1143` (`CompleteOnInactiveTextPrinter`). The jump rate does not depend clearly on the faint cry's length: with the cry's duck restore after `SE_FAINT` (long cries) it is OFF 2.9 % / ON 2.2 %, without it OFF 1.9 % / ON 2.3 %. Still, check whether the print or its accept waits on `IsCryPlaying`.
   - Lab recipe (mechanicLab `overrides.parties`, 3 mons a side, both scenes): player Machamp lv 50 [Cross Chop x4], Machamp, Machamp; foe lead lv 5 [Growl x4], two lv 50 fillers [Growl]. Turn 1 KOs the lead; the foe sends #2.
     Two driver variants: (a) the tbd8 `pu` style 1-frame A pulses, so the ROM's first accepting frame is read directly (ROM `SE_SELECT` frame minus `SE_FAINT` frame, against the engine's); (b) 17-frame pulses at 17 phase offsets, to reproduce the quantum.
     Vary the lead's species for name length (Zubat vs Vileplume) and cry length (short vs long cry, duck restore before / after `SE_FAINT`). Avoid Static / Poison Point leads here (step 3).
   - Expected mass: at most -1,524 tuning (ON -899, OFF -625) and -85 T2H if the accept edge alone is fixed (the 49 no-drift jumps). The other 47 jumps go away only when their upstream leads are fixed: up to -998 tuning / -102 T2H more.
   - First, a tools-only change (not `src/`): a diagnostic `SE_SELECT` offset column in `segdiff` / `soundScoreboard`, so the quantum is visible per window.
2. **Solar Beam release turn after a foe-first move (Scene ON, chg5 "Left (1)").**
   - Why: one-signed in all 8 corpus occurrences (-2 .. -6, never exact), in 4 tuning corpora plus T2H. Labs already exist, and the cheapest rule step on the list.
   - Source suspect: `reference/pokeemerald/data/battle_anim_scripts.s` `SolarBeamSetUp` (SE `SE_M_MEGA_KICK`) / `SolarBeamUnleash` (`panse SE_M_SOLAR_BEAM`); the release turn's start after the charge turn, `BattleScriptFirstChargingTurn` -> the locked second turn. chg5 measured the ROM charge-glyph -> next-foe-print gap 124 / 130 rows against the engine's 118.
   - Lab recipe: extend `tools/battle-lab/chg5-solarbeam-foefirst-wg-on.json` (player Venusaur lv 50 [Solar Beam x4], 2 fillers; foe faster lead Ninetales [Will-O-Wisp] / [Protect] / [Endure] / [Thunder Wave], 2 fillers). These foe moves do no damage, so the NOSEED damage problem of chg5 (3) does not apply to the release SE row. Compare the release SE and the next print (`labCompare.sh`, Scene ON).
   - Expected mass: about -138 tuning (shift +3: 5 better / 0 worse) to -168 (+4: 2 worse), and -24 .. -32 T2H.
3. **Static's paralysis animation after the Static holder faints (Scene ON).**
   - Why: 9 of 9 occurrences early by 7 .. 14 rows, in 7 tuning corpora plus T2H. The early lead then crosses an A pulse on the following `fainted!\p` (the tray -18 in 4 of 4), so this step also removes the press-gate jumps of step 1 that have upstream drift. The same shape exists for Poison Point (`SE_M_TOXIC` after `SE_FAINT`, 32 mass), which `ISSUES.md` #219 lists as the pft1 "faint -> poison status animation" recipe.
   - Source suspect: `reference/pokeemerald/src/battle_util.c:2821` (`case ABILITY_STATIC:` in `AbilityBattleEffects(ABILITYEFFECT_MOVE_END)`, which runs after `tryfaintmon`'s `BattleScript_FaintTarget`, `data/battle_scripts_1.s:2817`), then `BattleScript_ApplySecondaryEffect` (`:4199`) -> `BattleScript_MoveEffectParalysis` (`:3905`, `statusanimation`).
     The ROM places the status animation 56 .. 65 rows after `SE_FAINT`; the engine 7 .. 14 rows sooner. Measure where the faint slide / print ends before moveend's ability effect starts.
   - Lab recipe: player Machamp lv 50 [Cross Chop x4] (a contact move), 2 fillers; foe lead Electrode or Electabuzz lv 5 (Static) [Growl x4], 2 lv 50 fillers. Turn 1 KOs the lead; Static paralyses Machamp at 30 %, so pick the lab seed by the ROM roll or run seeds 0..15. Variant: Poison Point (Nidoking / Qwilfish lv 5). Scene ON (no OFF row of this shape in any corpus).
   - Expected mass: up to -321 tuning / -59 T2H, including the tray jump behind it.

Cheaper extra, if time allows: the Aromatherapy / Refresh body (`battle_anim_scripts.s:4137` / `:8472`: `SE_M_STAT_INCREASE`, `waitforvisualfinish`, `SE_M_MORNING_SUN`). Its first SEs are +4 and `SE_M_MORNING_SUN` is back on time in all 14 occurrences (5 corpora). The fix is an anim-sound-timing table entry, lab Meganium [Aromatherapy] vs anything, no damage: -78 tuning.

## Not recommended / excluded

- The +-1 / +-2 bulk (table A classes 1..13, ON about 70 % and OFF about 52 % of the mass): D4 CPU-phase, not a rule (table C). It is the same class the 2026-12-04/05 run called 82 % D4.
- Turn-start lead before EffectHit-family foe moves: tbd9 (b) found it "not labbable further" (the opponent's turn-start path). tbd10 is on it in the main tree. Its large-step share here is table B class 5: 1,175 ON / 305 OFF tuning, 11 / 10 corpora, T2H 21 / 6.
- Dig / Bounce / Fly / Dive turns (table B class 3, 2,332 incl. 695 T2H): the largest move-centred family, but mixed sign. The charge -> strike row is exact in 76 of 105 occurrences, and a blanket shift loses (table C).
  The T2H mass is mostly one held-out seed (s7277 Recover -> Dig strike +17, 425; s1284 Bounce / Dig, 220), which no tuning corpus shows, so a step built on it would tune on held-out data. A useful next cut is the foe's in-between move (the -3 .. -8 cases have a foe action between the charge and the strike).

## What is left unexplained

- Table B classes 1 and 2 (the next action after a status action / after a hit, about 5.4k incl. T2H): one-off shapes of 1..3 windows (Flamethrower -> Blizzard +30, Flatter -> Mud-Slap -30, Substitute -> Surf -39, Fire Blast -> Shadow Ball +20, Psych Up -> Weezing cry -33). No shape recurs in 3 corpora with one sign.
- 1,017 `res` windows where the engine and the ROM play a different NUMBER of `SE_SELECT` rows (unscored, so not in any mass). These are presses on other gated screens (party menu, `\p` prints); not looked at.
- The R3 rows after item bodies (876 ON, 13 corpora, 0 T2H, median -5.5): Leftovers -> Leech Seed drain is +3 in its 5 large-step windows (2 corpora), the rest are single windows.
- OFF `CRY after HIT` (606, 41 % small): the faint cry after the KO hit, mixed sign (-5 median for the large steps).

## Appendix: scripts (in `/tmp/snd2`, run from the worktree's `workspace/`)

`collect_all.py` (one JSON line per window with scored rows; `w.jsonl` = the lines with mass > 0):

```python
import json, re, sys
from pathlib import Path
sys.path.insert(0, "tools/integration/score9"); sys.path.insert(0, "tools/audio")
import segdiff as SD
R = Path("reference/pokeemerald/include/constants")
MOVES = {int(m.group(2)): m.group(1) for m in re.finditer(r"#define MOVE_(\w+) (\d+)\n", (R / "moves.h").read_text())}
SPEC = {int(m.group(2)): m.group(1) for m in re.finditer(r"#define SPECIES_(\w+) (\d+)\n", (R / "species.h").read_text())}
SONG = {}
for m in re.finditer(r"#define ((?:SE|MUS)_\w+)\s+(\d+)", (R / "songs.h").read_text()):
    SONG.setdefault(int(m.group(2)), m.group(1))
def nm(kind, i):
    return f"cry:{SPEC.get(i, i)}" if kind == "cry" else SONG.get(i, f"{kind}{i}")
run, label = sys.argv[1], sys.argv[2]
rd = SD.resolve_run(run); out = open(sys.argv[3], "a")
for (corpus, scene), st in sorted(SD.run_cells(rd).items()):
    if not st.startswith("done"): continue
    d, seeds = SD.seed_files(rd, corpus, scene)
    for seed in seeds:
        eng, drv, rom = SD.load_seed(d, seed, scene)
        tl = {r[0]: r for r in eng["timeline"]}
        decs = [x for x in eng["decisions"] if x["commitFrame"] is not None]
        anchors = drv["drive"]["anchors"]
        for name, (mass, rr, ex) in SD.windows(eng, drv, rom).items():
            if not rr: continue
            k = int(re.sub(r"\D", "", name)); rows = sorted(rr.items())
            lo = anchors[k]["commitFrame"] if name.startswith("res") else anchors[k]["menuOpenFrame"]
            i = next((j for j, (_, s) in enumerate(rows) if s != 0), 0)
            key, off = rows[i]; prev = rows[i - 1][0] if i else None
            t = tl.get(decs[k]["commitFrame"]) if k < len(decs) else None
            out.write(json.dumps({"run": label, "corpus": corpus, "scene": scene, "seed": seed, "seg": name, "dec": k, "mass": mass,
                "fd": nm(key[1], key[2]), "fdKind": key[1], "fdRel": key[0] - lo, "off": off,
                "prev": nm(prev[1], prev[2]) if prev else "START", "prevRel": (prev[0] - lo) if prev else 0,
                "moves": [MOVES.get(t[5], t[5]), MOVES.get(t[6], t[6])] if t else None,
                "rows": [[kk[0] - lo, nm(kk[1], kk[2]), s] for (kk, s) in rows]}) + "\n")
```

Step attribution (`steps.py`; `fam()` maps a row name to the families of the method section):

```python
for w in W:
    rows = w["rows"]; n = len(rows); last = 0; prev = ("START", 0); cand = []
    for i, (rel, name, st) in enumerate(rows):
        if st != last: cand.append((i, rel, name, st - last, prev)); last = st
        prev = (name, rel)
    ws = [abs(s) * (n - i) for (i, rel, name, s, p) in cand]; tot = sum(ws)
    for (i, rel, name, s, p), c in zip(cand, ws):
        S.append({"w": w, "mass": w["mass"] * c / tot, "row": name, "prev": p[0], "gap": rel - p[1], "step": s})
```

What-if (`whatif.py`):

```python
def whatif(label, scene, pred, d):          # pred(row, prev_row, gap, window)
    for w in W:                              # W = all windows (all.jsonl), exact ones included
        if w["scene"] != scene: continue
        shift = 0; new = []
        for i, (rel, name, st) in enumerate(w["rows"]):
            p = w["rows"][i - 1] if i else [0, "START", 0]
            if pred(name, p[1], rel - p[0], w): shift += d
            new.append(st + shift)
        # before = sum(abs(r[2]) for r in w["rows"]), after = sum(abs(x) for x in new), per run (tuning / T2H)
```

Press-gate pairing (`selall.py`): per `res` window (the `segments()` pairing of `soundSegmentDiff`), the engine `se 5` rows and the ROM `SE_SELECT` events are paired in order when their counts match. The delta is classed 0 / +-1..3 / +-15..19 / other, and the preceding ROM event (not a select) is recorded.
Result: ON 13,104 exact / 56 one-pulse / 1 other / 509 count-differs windows; OFF 13,353 / 49 / 1 / 508.

## snd3: the "fainted!\p" accept edge is exact (no src rule; the S11 press-gate residual is upstream SE_FAINT +-1)

Question (the snd2 step's #1 class, 105 one-pulse SE_SELECT jumps, what-if -1,524): does the ROM accept A on a different frame than the engine at "<mon> fainted!\p"
(`src/battle_message.c:74-75` `STRINGID_TARGETFAINTED` / `ATTACKERFAINTED` end in `\p`; `src/text.c:865` `JOY_NEW(A_BUTTON | B_BUTTON)` -> `SE_SELECT` after `CHAR_PROMPT_CLEAR` -> `RENDER_STATE_CLEAR`, text.c:1102-1105 / 1171-1179)?

Answer: no. The ROM rule is R = (first glyph row) + (glyph count) - 1; a press at P is accepted iff P >= R (the wait cursor starts the frame after the last glyph; fnt1 / btn1 / btn2). The engine already implements it
(`promptGatedMessageCommands`, `GATE_ACCEPT_LEAD_ROWS = 2`, `isBattleResolutionButtonMessageAcceptable`). Nothing was changed in `src/`.

### Labs (ROM mechanicLab `overrides.parties`, 3 mons a side, seed 1; `tools/battle-lab/snd3_gen.py`, run with `tools/battle-lab/snd3_run.sh` = `labCompare.sh --scene both --ignore-ids ''`)

Drives: `oK` = idle K frames, then A held 1 frame + 16 idle, repeated (the ROM drive's 17-frame cadence at offset K); `qK` = A held 1 frame + 1 idle (A on every other frame, offset K).
Cases: `fz` foe Zubat (17 offsets o0..o16 + q0 q1), `fv` foe Vileplume (o1..o15 odd + q0 q1), `pz` player Zubat, `ps` player Salamence (o3 o9 q0 q1), `pv` player Vileplume (q0 q1),
`lh` player faint after the low-HP beep (turn 2), `sw` end-turn Sandstorm faint (turn 2). Both scenes in each.

| case | labs | faint SE ROM = ENG | accept (first SE 5 after SE_FAINT) ROM - ENG |
|---|---|---|---|
| fz | 19 x 2 scenes | OFF 344 / ON 401 | 0 in all 38 |
| fv | 10 x 2 | OFF 343 / ON 400 | 0 in all 20 |
| pz | 10 x 2 | OFF 348 / ON 405 | 0 in all 20 |
| ps + pv | 8 x 2 | OFF 260 / 347 ; ON 317 / 404 | 0 in all 16 |
| lh | 4 x 2 | OFF 1350 / ON 1551 | 0 in all 8 |
| sw | 6 x 2 | OFF 2038 / ON 2390 | 0 in all 12 |

Foe Zubat: R = 382 (OFF) / 439 (ON) from the q-train; the o-train accept frames follow the press pulses (e.g. o3 383 / 451, o9 389 / 440) and match frame for frame. Foe Vileplume R = 385 / 442.
The print row (first glyph) is faint SE + 21 for a foe faint, + 17 or + 18 for a player faint (species-dependent); ROM = engine on every lab.
Before = after (no src change): every accept row is 0.

`tests/snd3FaintPressGate.test.ts` pins 18 of these labs (engine accept frame == ROM frame, both scenes). It passes without a src change and cannot fail for the old code (there is no fix);
as a check, `GATE_ACCEPT_LEAD_ROWS = 1` makes it fail on fz / fv labs.

### Why the corpus still jumps (snd3 vs snd2)

Pairing each corpus `res` window's faint press with its upstream SE_FAINT offset (engine - ROM, `dF`; script /tmp/snd3_jumps.py over the snd2 `all.jsonl`):

| scene | dF = 0 | dF = -1 | dF = +1 | abs(dF) >= 2 |
|---|---|---|---|---|
| OFF | 1 jump / 1457 (0.1 %) | 9 / 85 (10.6 %) | 0 / 55 | 24 / 73 (33 %) |
| ON | 2 / 1251 (0.2 %) | 15 / 137 (10.9 %) | 3 / 177 (1.7 %) | 20 / 104 (19 %) |

The one-pulse jump at the faint press is the engine's SE_FAINT (D4 phase noise) landing on the other side of a 17-frame press boundary; at equal SE_FAINT the accept frame is the same in both.
So the snd2 what-if (-1,524 for fixing the accept) is not obtainable at the accept edge; the lever is the upstream SE_FAINT offset (the hp-bar / faint-cry chain), already classed D4. Three dF = 0 jumps
(t2 s7682 res9 OFF, t2n s6752 res5 ON, t2h s2193 res5 ON) were not explained (not chased).

### Adjacent findings (measured, not fixed: out of the accept-edge scope)

- Scene OFF, foe faint, after the replacement send-in the next menu-ready SE 5 is 8 frames early in the engine on the q-train (ROM 626, ENG 618; fz-q0) and one pulse (-17) early on the o-train (fz 17 of 19 labs, fv 8 of 10). ON: 0.
  A different gate (the send-in -> menu hand-off), not the faint `\p`.
- Player faint: the next SE 5 (forced party menu / next gate) is 4 frames early in the engine on the q-train, in both scenes (pz-q0 462 / 458, ps / pv / lh the same); the o-train labs show 0.
- Sandstorm end-turn faint, ON, o/q trains: the ROM shows no second SE 5 inside the 2600-frame window; OFF has the -4 / -17 pattern above.

## snd4: the contact-ability status after the holder's faint starts 9 script rows after the dismissal, behind SE_FAINT (Static / Flame Body / Effect Spore join Poison Point)

Rule (engine, Scene ON only; no rule, damage, RNG or event order changes). When the Static / Flame Body / Effect Spore holder faints from the contact hit, `tryfaintmon` returns through `BattleScript_FaintTarget` (`data/battle_scripts_1.s:2817`) into the move's MoveEnd, where `AbilityBattleEffects(ABILITYEFFECT_MOVE_END)` (`battle_util.c:2821`, ABILITY_STATIC; the Poison Point / Flame Body / Effect Spore cases sit next to it) queues `BattleScript_ApplySecondaryEffect` (`battle_scripts_1.s:4199`) -> `BattleScript_MoveEffectParalysis` (`:3905`; Burn / Sleep / Poison / Toxic alike) -> `statusanimation`.
That is MoveEnd+0 / ApplySecondaryEffect+0 / MoveEffect*+0 / statusanimation: 9 script rows after the "fainted!" print is accepted, and `PlayerHandleStatusAnimation` / `OpponentHandleStatusAnimation` then hold on `IsBattleSEPlaying` (`battle_controller_player.c:2770`, soundTimer cap 30), so the first status SE lands at max(9, SE_FAINT + 53) (51 in the engine's row convention, `FAINT_POISON_SE_ROWS`).
pft1 had this for Poison Point only (`FAINT_POISON_POINT_LEAD_ROWS = 9`, `heldItemFaintSeGate.ts`); the engine started Static's PRZ animation at the dismissal (9 rows early, 7..14 across the corpus with the gate) and the following replacement tray was then one press interval early.
snd4 generalizes it: `FAINT_CONTACT_STATUS_SCRIPTS` (`battleResolutionPresentation.ts`, next to `FAINT_POISON_POINT_LEAD_ROWS`: MoveEffectPoison / Toxic / Paralysis / Burn / Sleep) selects the Scene ON `status` lead (`faintPoisonLead`) and the unfrozen timing the SE_FAINT gate rewrites (`faintPoison`); `heldItemFaintSeGate.ts` accepts PSN / PRZ / BRN / SLP.
Scene OFF is unchanged by construction (no status-animation SE; the lead is gated on `HITMARKER_NO_ANIMATIONS == 0`) and measured identical (below).

### Labs (`tools/battle-lab/snd4_gen.py`; 46 `snd4-*` labs; `snd4_sweep.py` searches the engine seed so the 30 % proc roll and the crits match the ROM's)

Shapes: es = Electrode Static (o3 / q0 trains), nk / qf = Nidoking / Qwilfish Poison Point, mg = Magcargo Flame Body, pa = Parasect Effect Spore; sN = lab seed (s0 = no trigger = control).
Before -> after, Scene ON, the lab's first status SE (engine - ROM rows) and the replacement tray (engine - ROM):

| lab | SE mass | PRINTS mass | status SE | tray |
|---|---|---|---|---|
| es-o3-s1 (Static PRZ) | 283 -> 2 | 145 -> 2 | -9 -> 0 | -18 -> -1 |
| es-q0-s1 (Static PRZ, q-train) | 161 -> 12 | 86 -> 7 | -9 -> 0 | -11 -> -1 |
| mg-o3-s1 (Flame Body BRN) | 221 -> 189 | 129 -> 104 | -9 -> 0 | -8 -> +1 |
| mg-o3-s6 (Flame Body BRN) | 221 -> 189 | 129 -> 104 | -9 -> 0 | -8 -> +1 |
| es-o3-s0, s2..s5, ... (controls, no trigger) | unchanged | unchanged | - | unchanged |

Totals over the 46 labs: Scene ON SE mass 9468 -> 9008 and PRINTS mass 3574 -> 3429; Scene OFF SE mass 19242 -> 19242 and PRINTS mass 17351 -> 17351 (0 of 46 labs changed).
es-o3-s6 / es-o3-s11 (and pa-s7 / s8) are seed-mismatch noise: the engine's crit / proc differs from the ROM's at every engine seed 0..23, so their faint SE differs before the rule (excluded from the interpretation; they are the only labs whose mass rose, 1258 -> 1437 / 1349 -> 1204).
Poison Point nk / qf were already exact before (pft1). Effect Spore (pa): no engine seed reproduced the ROM's proc, so there is no clean Effect Spore trigger lab; it takes the same code path as the others (MoveEffectPoison / Paralysis / Sleep are in the set) but is only covered by the shared rule, not by an exact lab.
`tests/snd4FaintContactStatus.test.ts` pins `snd4-es-o3-s1` (engine PRZ status-animation command at frame 377 = ROM, 368 without the rule) and the s0 control (no status animation).

### Corpus

score9 (`snd4 both --tree <worktree> --base tbd9`, 46 cells, 0 missing / 0 extra everywhere): Scene OFF 0 mass change in all 23 corpora; Scene ON tuning total (T2P..T2C) 37,130 -> 36,814 (-316): T2F -145, T2D -60, T2C -60, T2G -23, T2L -10, T2N -9, T2I -9, all other corpora +-0; no cell worse.
T2H held-out (score9 `snd4h`, base `final-t2h-dd2b5db87`, 0 missing / 0 extra): Scene ON mass 3,511 -> 3,452 (-59, the 9 / 9 ranking occurrences), Scene OFF 651 -> 651.
Census 0..199 (`.integration/evidence/snd4/census`): flat events identical 200/200 and segmentation identical 200/200 in both scenes vs `census-m1/{on,off}-d5c21f662`; against the pre-snd4 master (`fff16c7e9`, same census) Scene ON changes 3 seeds' commands (2, 49, 53) and Scene OFF 0 (soundDigest changes 0 seeds OFF). The `d5c21f662` soundDigest differences (138 / 137 seeds) are the earlier master commits between it and `fff16c7e9`, not snd4.
Gates: `tests/sa125StatusAnimationCommand.test.ts` reads the lead (+9 on the status command) and the dismissal-time gate as ROM rows; `tests/tbd8SpeedBoostAfterWeatherTick.test.ts` (tbd8-pu-dig-s1 on / off, "4 <= 2") fails identically on `fff16c7e9` (importers run: 39 of 40 batches pass; the failure is not snd4).

## snd5: Solar Beam's release turn after a foe-first move takes the foe's print lead u (Scene ON); Aromatherapy's body is an S-class lead plus the StatusClearedEffect load lag

Presentation timing only (no battle-rule, damage, RNG or event-order change). Two leads, each with at least 3 labs plus a control.

### Lead A: Solar Beam release turn, foe first (Scene ON)

Rule. The release turn is a locked turn (`BattleScript_TwoTurnMovesSecondTurn`, `data/battle_scripts_1.s:785`; no action menu). When the foe moves first the ROM's glyph -> foe print interval is 113 + u, where u is the foe's first print's own `provenance.instructionExecution` (the same u the foe-first Scene OFF locked turns already add); the engine kept a constant 113 in Scene ON, so the foe's print, the foe's animation SEs and the Solar Beam strike (SE 201 / 12) all landed 3..7 rows early.
`lockedTurnPrintLead` (`battleResolutionPresentation.ts`, the Scene ON branch next to the Scene OFF one) now returns a `move-animation` `timingPause` lead of `minimumFrames: u` for a foe-first Solar Beam release, guarded by `u <= USED_MOVE_LEAD_MAX_U` and `endsInChargeTurnPrint(previous)` (the previous segment ends in the charge-turn print; without the guard `snd5-sw` got worse).
Scene OFF is unchanged by construction (the branch is `!sceneOff`) and measured identical (11 labs).

Labs (`tools/battle-lab/snd5_gen.py`; `snd5-*-s1`: player Venusaur [Solar Beam], foe lead Ninetales (faster, so it moves first) with a no-damage move; the controls use a slower Snorlax), Scene ON, SE mass / PRINTS mass before -> after:

| lab | shape | SE mass | PRINTS mass |
|---|---|---|---|
| snd5-ss-s1 | foe-first Splash | 11 -> 1 | 11 -> 3 |
| snd5-st-s1 | foe-first Thunder Wave | 4 -> 2 | 6 -> 4 |
| snd5-sg-s1 | foe-first Growl | 19 -> 1 | 23 -> 1 |
| snd5-sm-s1 | foe-first Double Team | 37 -> 1 | 15 -> 3 |
| snd5-sw-s1 | foe-first Will-O-Wisp (unchanged; this lab got worse before the `endsInChargeTurnPrint` guard) | 7 -> 7 | 12 -> 12 |
| snd5-cw-s1, snd5-cs-s1 | controls (slow foe, player first: Will-O-Wisp / Splash) | 9 -> 9, 26 -> 26 | 28 -> 28, 18 -> 18 |

The existing Solar Beam release labs (chg2 player / opponent, ttf1 slowfoe, tbd2, bht1, chg3, ...) have identical summaries with and without the rule. After the rule SE 201 / 12 are within -1 / 0 of the ROM.
`tests/snd5SolarBeamReleaseFoeFirst.test.ts` pins ss / sg / sm / st and the cw / cs control (SE 201 stays at 914 / 596); it fails (4 tests) without the rule.

### Lead B: Aromatherapy body (Scene ON)

Rule. Aromatherapy's animation (`data/battle_anim_scripts.s:4137`) opens with `AnimTask_StatusClearedEffect` = `StartMonScrollingBgMask` (`battle_anim_utility_funcs.c:812-936`, destroyed at call 90). Its creating step decompresses a tilemap, image and palette, which costs 4 wall frames of load lag before the first following command; `tools/extract/extract-anim-sound-timing.ts` carries the lag as `STATUS_CLEARED_LOAD_LAG = 4` (next to the METALLIC_SHINE 4 / SCARY_FACE 6 / HEARTS_BACKGROUND 3 entries; the table `src/data/gen/anim-sound-timing.json` is regenerated, only move 312 changed: `[0:202, 197:239, 291:228, 363:102]` player / `[0:202, 193:239, 287:228, 359:102]` opponent).
Aromatherapy (312) also joins the S-class body lead (`LEAD4_S_LEAD_MOVE_IDS`, `BODY_LEAD_RULE` "s-lead"): `bodyLeadFrames` = animation - (used + 1) - presentedSinceUsed = 6 - 3 - 0 = 3, which moves the first body SE +4 -> 0. The lag is restricted to `Move_AROMATHERAPY` on purpose: applying it to Refresh as well regressed Refresh (mass 10 -> 18).

Labs, Scene ON SE mass before -> after:

| lab | SE mass |
|---|---|
| aud261 aromatherapy player | 14 -> 6 |
| aud261 aromatherapy opponent | 14 -> 6 |
| mechanic-aromatherapy-player-vileplume-opponent-onix | 12 -> 4 |
| prep11-audit-golem-prep5-aromatherapy-player | 12 -> 4 |
| Heal Bell control (same shape, no StatusClearedEffect) | 0 -> 0 |

All four body SEs (202 / 239 / 228 / 102) are exact in the four Aromatherapy labs; the remaining mass is the later Seismic Toss (+2), which is out of scope. `tests/snd5SolarBeamReleaseFoeFirst.test.ts` pins them (aud261 player 62 / 259 / 353 / 425, opponent 66 / 259 / 353 / 425, mechanic lab 76 / 273 / 367 / 439, Heal Bell 195 at 92 / 127 / 162, 228 at 200, 102 at 275); `tests/aud261MoveAnimSounds.test.ts` and `tests/helpers/iu120Rows.ts` (S_LEAD_RULE_IDS) follow the new table.

Not fixed (named residual): Refresh (`battle_anim_scripts.s:8472`, same StatusClearedEffect) stays at SE mass 10 -> 10. Its body is +6 late because no body lead is presented: `commandsPresentedSinceUsedPrint` returns null when a non-`stat` command (the `status` command) sits between the used print and the body. Fixing it needs that count to learn the `status` command; the lag must then be added to Refresh in the same step.
Not attempted: the Dig / Razor Wind / Skull Bash labs from `snd5_gen.py` (`snd5-d*`, `snd5-r*`, `snd5-k*`, `snd5-sh` / `snd5-sl`) are committed as measurement only; Protect / Endure release labs were RNG-coupled in turn 2 and were deleted.

### Corpus

score9 (`snd5 both --tree <worktree> --base snd4`, 46 cells, 0 missing / 0 extra everywhere): Scene OFF 0 mass change in all 23 corpora; Scene ON tuning total (T2P..T2C) 36,814 -> 36,674 (-140): T2N -44, T2M -36, T2F -18, T2G -16, T2E -16, T2L -8, T2C -2, all other corpora +-0 (T2, T2X..T2S, T2P, T2R, T2Q, T2O, T2J, T2I, T2D); no cell worse.
T2H held-out (score9 `snd5h`, base `snd4h`, 0 missing / 0 extra): Scene ON mass 3,452 -> 3,452, Scene OFF 651 -> 651 (no T2H hit).
Census 0..199 (`.integration/evidence/snd5/census`, parent `a01d73a79` vs `a676826d4`): flat events identical 200/200 and segmentation identical 200/200 in both scenes; Scene ON soundDigest changes 4 seeds (51, 73, 132, 144; 4 type-sequence changes = the added `timingPause` leads, commands 196 / 200 battles identical); Scene OFF soundDigest changes 0 seeds, 2/2 shards byte-identical.
Gates: `npm run typecheck` green; `npm run test:gate` green; importers run on `battleResolutionPresentation.ts`, `extract-anim-sound-timing.ts` and the table: 39 of 40 batches pass. Batch 32 (`rst1RestThenChargeStrikeOn`, `rsx1AttackerFaintCry`, `rsx1HealBodySounds`, `sac2AsleepHeadSe`, `sbm1ClearMonBgTail`: 27 tests, "expected [] to deeply equal ...") fails identically on the parent `a01d73a79` when the 25 files run together and passes when the 5 files run alone, so it is test-order contamination inside the batch, not snd5.

## snd6: Refresh's body lead and StatusClearedEffect lag (Scene ON)

Presentation timing only (no battle-rule, damage, RNG or event-order change). Closes snd5's named residual "Refresh stays at SE mass 10 -> 10".

Rule. `BattleScript_EffectRefresh` (`data/battle_scripts_1.s:2520`) runs `attackcanceler; attackstring; ppreduce; cureifburnedparalyzedorpoisoned; attackanimation; waitanimation; printstring STRINGID_PKMNSTATUSNORMAL`. The cure is a controller-free instruction (no wait), the engine presents it as a 1-row `status` command (`REFRESH_CURE_STATUS_TIMING`, `battleResolutionPresentation.ts`), so the used print -> `attackanimation` interval is 3 executions of which 1 row is presented: `bodyLeadFrames` = animation - (used + 1) - presentedSinceUsed. `commandsPresentedSinceUsedPrint` returned null on any non-`stat` command, so the body presented no lead and the sounds, the body's rows and the following "status returned to normal" print were late (SE 239 +6, 228 / 102 +2, print -2).
- `commandsPresentedSinceUsedPrint` now also counts a `status` command whose kernel event's opcode is `B_SCR_OP_CUREIFBURNEDPARALYZEDORPOISONED` (matched through `eventSequence`; Rest's `trysetrest` status, Yawn / Attract / Perish Song / Heal Bell keep the old null / unchanged path: a source search of every `BattleScript_Effect*` with a status-writing opcode before `attackanimation` finds only Heal Bell `healpartystatus`, Perish Song, Attract, Yawn, Refresh, none of which emits a `status` command with that opcode).
- Refresh (287) joins the S-class body lead (`LEAD4_S_LEAD_MOVE_IDS`, next to Aromatherapy 312).
- `STATUS_CLEARED_LOAD_LAG = 4` (snd5) now applies to every `AnimTask_StatusClearedEffect` body, i.e. Refresh as well (`tools/extract/extract-anim-sound-timing.ts`; the table's only change is move 287: `[6:239, 100:228, 172:102]`, was 96 / 168). snd5 had to leave Refresh out: with the lead missing the +2 later SEs were exact only because the 6-row-late body cancelled the short wait.

Labs (`tools/battle-lab/snd6_gen.py`, 13 labs, ROM = mGBA, `labCompare.sh --scene both --ignore-ids ''`; before = parent `e7fc4883d`, after = the change). Refresh rows = the Refresh used print, the 3 body SEs and the "returned to normal" print, offsets ENG - ROM:

| lab | shape | Refresh rows before | after | SE mass before -> after | PRINTS mass before -> after |
|---|---|---|---|---|---|
| aud261-refresh-player-on | rattata, Thunder Wave foe (existing) | 0, +6, +2, +2, -2 | all 0 | 10 -> 0 | 2 -> 0 |
| aud261-refresh-opponent-on | same, foe refreshes (existing) | not re-measured before (snd5: Refresh 10) | all 0 (SE 1262 / 1356 / 1428 exact) | -> 0 | -> 0 |
| snd6-rpa-s1 | player Chansey, foe Ninetales Will-O-Wisp first, Refresh in turn 1 | 0, +6, +2, +2, -2 | all 0 | 10 -> 0 | 289 -> 287 (turn 2 diverges on the foe's accuracy roll, not Refresh) |
| snd6-rpb-s1 | player Ninetales, foe Machamp Toxic, Refresh turn 2 | 0, 0, +6, +2, +2, -2 | all 0 | 88 -> 26 (the 26 is the Toxic -1 offset after it, unchanged) | 11 -> 3 |
| snd6-rpc-s1 | player Chansey, foe Snorlax slower, Will-O-Wisp | 0, 0, +6, +2, +2, -2 | all 0 | 10 -> 0 | 235 -> 229 |
| snd6-rpd-s1 | player Machamp, foe Ninetales Toxic, 2 Refreshes | 0, +6, +2, +2, -2 (x2) | all 0 | 20 -> 0 | 4 -> 0 |
| snd6-roa-s1 | foe Chansey refreshes, player Ninetales Will-O-Wisp, 2 Refreshes | 0, +6, +2, +2, -2 (x2) | all 0 | 20 -> 0 | 4 -> 0 |
| snd6-rob-s1 | foe Ninetales refreshes, player Machamp Toxic | 0, 0, +6, +2, +2, -2 | all 0 | 88 -> 26 | 11 -> 3 |
| snd6-roc-s1 | foe Chansey refreshes, player Snorlax Will-O-Wisp | 0, 0, +6, +2, +2, -2 | all 0 | 10 -> 0 | 230 -> 228 |
| snd6-rod-s1 | foe Machamp refreshes, player Ninetales Toxic, 2 Refreshes | 0, +6, +2, +2, -2 (x2) | all 0 | 20 -> 0 | 4 -> 0 |
| snd6-hbp-s1 / hbo-s1 | controls: Heal Bell player / foe | no Refresh rows | unchanged | 1110 -> 1110 / 0 -> 0 | 192 -> 192 / 0 -> 0 |
| snd6-arp-s1 | control: Aromatherapy | unchanged | unchanged | 888 -> 888 | 334 -> 334 |
| snd6-rsp-s1 / rso-s1 | controls: Rest (trysetrest `status` before its body) player / foe | unchanged | unchanged | 0 -> 0 | 0 -> 0 |

Scene OFF: every lab's SE and PRINTS mass is identical before and after (no animation SEs in Scene OFF; the Refresh print rows are 0 both ways). The large hbp / arp / rpa masses are the foe's second-turn Will-O-Wisp / Toxic rolling differently in the engine than on the ROM (RNG-coupled, identical before and after); they are controls only for "unchanged". Evidence: `.integration/evidence/snd6/{base0,before,after}`.
`tests/snd6RefreshBody.test.ts` pins 5 Refresh labs (aud261-refresh-player-on 1258 / 1352 / 1424, snd6-rpb 1086 / 1180 / 1252, rpa 461 / 555 / 627, roa 466 / 560 / 632, rob 1090 / 1184 / 1256) and the Heal Bell control (195 at 491 / 526 / 561, 228 at 599, 102 at 674); the 5 Refresh tests fail without the change, the control passes both ways. `tests/aud261MoveAnimSounds.test.ts` (Refresh table `6:239, 100:228, 172:102`, offset constant) and `tests/helpers/iu120Rows.ts` (S_LEAD_RULE_IDS) follow.

### Corpus

score9 (`snd6 both --tree <worktree> --base snd5`, 46 cells, 0 missing / 0 extra everywhere): Scene OFF 0 mass change in all 23 corpora; Scene ON tuning total (T2P..T2C) 36,674 -> 36,616 (-58): T2E -30 (seed 7939, three windows, first SE 239 +6 -> 0 each), T2F -28 (seed 9241 res10, 76 -> 48, first SE 239 +6 -> 0); every other corpus +-0; segdiff over the 46 cells: only those four windows moved, all better.
T2H held-out (`snd6h` vs `snd5h`, 0 missing / 0 extra): Scene ON 3,452 -> 3,452, Scene OFF 651 -> 651 (no T2H hit).
Census 0..199 (`.integration/evidence/snd6/census`, parent `e7fc4883d` vs `aca123d97`): flat events identical 200/200 and segmentation identical 200/200 in both scenes, 0 type-sequence changes, commands identical (63,881 ON / 62,478 OFF), soundDigest changed 0 seeds in both scenes (no random-play battle in seeds 0..199 reaches Refresh).
Gates: `npm run typecheck` green; `npm run test:gate` green (361 files / 2,852 tests); importers on `battleResolutionPresentation.ts`, `extract-anim-sound-timing.ts` and the table: 994 files in 40 batches, 0 failed (batch 32 passes this time).
