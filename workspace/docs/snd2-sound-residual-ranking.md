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

## snd7: the sound residual re-ranked after snd3 .. snd6 (analysis only)

Step snd7, side lane, master `38f0e6bd4`. No `src/` / `tests/` change, no ROM job, no score9 run. Inputs: tuning `score9/snd6` (commit `aca123d97`, 46 of 46 cells) and held-out `score9/snd6h` (T2H, 40 seeds, both scenes); `score9/tbd9` (the snd2 input) as the baseline column.
Totals re-derived from the per-seed files equal the run tables: tuning ON 36,616 / OFF 6,460, T2H ON 3,452 / OFF 651; tbd9 ON 37,130 / OFF 6,460 (= snd2). The snd2 scripts are now committed: `tools/integration/score9/snd7Rank.py` (its header is the usage).

```sh
ln -s /srv/pokebench/pokeemerald-factory-core/workspace/.integration .integration   # worktree only; removed at the end
python3 tools/integration/score9/snd7Rank.py collect snd6 tune /tmp/snd7/all.jsonl   # ~15 s each
python3 tools/integration/score9/snd7Rank.py collect snd6h t2h /tmp/snd7/all.jsonl
python3 tools/integration/score9/snd7Rank.py collect tbd9 tbd9 /tmp/snd7/all.jsonl
python3 tools/integration/score9/snd7Rank.py rank /tmp/snd7/all.jsonl --base tbd9    # tables A and B below
python3 tools/integration/score9/snd7Rank.py shapes /tmp/snd7/all.jsonl              # recurring one-signed large-step shapes
python3 tools/integration/score9/snd7Rank.py exposure /tmp/snd7/all.jsonl            # the tbd10 / tbd8 question
python3 tools/integration/score9/snd7Rank.py whatif /tmp/snd7/all.jsonl on SE_M_SOLAR_BEAM SE_M_MEGA_KICK ge90 5
```

### Table A after today's fixes: first differing ROM row, top 15 by mass (both scenes)

Cells: windows / **mass** (share of the scene's tuning mass) / tuning corpora of 23 / seeds / T2H windows: mass / median first offset / share of the class's step-attributed mass (tuning + T2H) in abs-1 | abs-2 steps / sign +:- of the first offset / the tbd9 (snd2) mass.
Note: the snd2 column "share in windows whose first offset is abs <= 2" is replaced here by the step share (method 3), which is the stricter measure of how much is +-1 / +-2 phase.

| # | class | ON | OFF | total (incl. T2H) |
|---|---|---|---|---:|
| 1 | ANIM after ANIM (gap >= 90) | 853 / **8,376** (22.9%) / 23 / 263 / 37: 1175 / +1 / 49% \| 19% / 514+ 376- / 8,657 | - | 9,551 |
| 2 | ANIM after HIT | 616 / **6,325** (17.3%) / 23 / 261 / 44: 776 / -1 / 43% \| 20% / 246+ 414- / 6,334 | - | 7,101 |
| 3 | ANIM after START | 576 / **6,656** (18.2%) / 23 / 196 / 27: 340 / -1 / 54% \| 19% / 254+ 349- / 6,682 | 2 / **7** (0.1%) / 2 / 2 / 0: 0 / -1 / 100% \| 0% / 7 | 7,003 |
| 4 | HIT after ANIM | 1014 / **6,312** (17.2%) / 23 / 330 / 67: 388 / +1 / 75% \| 10% / 588+ 493- / 6,457 | - | 6,700 |
| 5 | TRAY after FAINT | 173 / **790** (2.2%) / 21 / 149 / 16: 116 / -1 / 67% \| 23% / 6+ 183- / 790 | 241 / **1,120** (17.3%) / 22 / 197 / 23: 105 / -1 / 59% \| 20% / 22+ 242- / 1,120 | 2,131 |
| 6 | ANIM after ANIM (gap < 90) | 129 / **1,123** (3.1%) / 22 / 77 / 15: 200 / -1 / 33% \| 37% / 33+ 111- / 1,123 | - | 1,323 |
| 7 | HIT after START | 1 / **22** (0.1%) / 1 / 1 / 0: 0 / +1 / 15% \| 0% / 1+ 0- / 22 | 354 / **1,252** (19.4%) / 23 / 166 / 15: 45 / +1 / 44% \| 9% / 200+ 169- / 1,252 | 1,319 |
| 8 | STAT after HIT | 103 / **781** (2.1%) / 22 / 81 / 13: 91 / +1 / 62% \| 15% / 96+ 20- / 791 | 139 / **411** (6.4%) / 22 / 100 / 11: 36 / -1 / 39% \| 22% / 28+ 122- / 411 | 1,319 |
| 9 | HIT after HIT | - | 204 / **859** (13.3%) / 21 / 131 / 14: 310 / -1 / 29% \| 14% / 28+ 190- / 859 | 1,169 |
| 10 | ANIM after STAT | 95 / **1,036** (2.8%) / 21 / 75 / 12: 103 / +1 / 38% \| 20% / 58+ 49- / 1,043 | - | 1,139 |
| 11 | ANIM after CRY | 128 / **1,032** (2.8%) / 22 / 109 / 9: 43 / -1 / 58% \| 13% / 49+ 88- / 1,032 | - | 1,075 |
| 12 | ANIM after SE_SHINY | 46 / **1,026** (2.8%) / 17 / 36 / 3: 8 / -1 / 21% \| 12% / 23+ 26- / 932 | - | 1,034 |
| 13 | CRY after HIT | 48 / **343** (0.9%) / 19 / 43 / 2: 13 / +1 / 27% \| 24% / 30+ 20- / 343 | 46 / **606** (9.4%) / 20 / 41 / 0: 0 / -1 / 11% \| 10% / 12+ 34- / 606 | 962 |
| 14 | LOWHP after HIT | 184 / **717** (2.0%) / 22 / 150 / 9: 77 / +1 / 53% \| 8% / 186+ 7- / 719 | 33 / **144** (2.2%) / 15 / 31 / 6: 23 / -1 / 19% \| 19% / 7+ 32- / 144 | 961 |
| 15 | BALL after TRAY | 32 / **298** (0.8%) / 15 / 32 / 1: 3 / -1 / 58% \| 11% / 0+ 33- / 298 | 41 / **133** (2.1%) / 18 / 38 / 2: 5 / -1 / 70% \| 0% / 0+ 43- / 133 | 439 |

Step shares (all windows): tuning ON abs 1 53.7 % / abs 2 18.0 % / abs >= 3 10,373 (28.3 %); OFF 38.6 % / 13.3 % / 3,107 (48.1 %); T2H ON 32.8 % / 15.1 % / 1,800 (52.2 %); T2H OFF 23.3 % / 11.6 % / 424 (65.1 %).
What moved since snd2 (tbd9 -> snd6, -514 ON, OFF +-0, T2H ON -59): ANIM after ANIM >= 90 -281, HIT after ANIM -145, ANIM after STAT -7, STAT after HIT -10 (snd4 Static / Flame Body, snd5 Solar Beam / Aromatherapy, snd6 Refresh); ANIM after SE_SHINY +94 is a re-classification (windows whose earlier first row became exact now start at the item body; total mass fell), not a regression (snd5 / snd6 segdiff: no cell worse).
Read: the picture is unchanged. Every top class recurs in 15 .. 23 corpora and in T2H; 13 of 15 are > 50 % abs-1 / abs-2 step mass (D4 CPU phase, `ISSUES.md` #219; snd2 table C: every blanket +-1 shift loses).

### Table B after today's fixes: large steps (abs >= 3), step-attributed

| # | class | scene | tuning windows / mass / corpora | T2H windows / mass | median step | sign +:- |
|---|---|---|---|---|---|---|
| 1 | ANIM after ANIM (gap >= 90) | ON | 125 / **2,306** / 19 | 17 / 991 | -3 | 52:92 |
| 2 | ANIM after HIT | ON | 70 / **1,990** / 18 | 9 / 498 | -3 | 27:54 |
| 3 | ANIM after START | ON | 44 / **1,128** / 12 | 3 / 21 | +3 | 25:22 |
| 4 | ANIM after SE_SHINY | ON | 34 / **845** / 13 | 0 / 0 | -3 | 15:19 |
| 5 | TRAY after FAINT | OFF | 35 / **798** / 15 | 2 / 26 | -4 | 12:25 |
| 6 | ANIM after STAT | ON | 26 / **695** / 11 | 6 / 42 | -3.5 | 10:22 |
| 7 | TRAY after FAINT | ON | 37 / **634** / 17 | 4 / 88 | -3 | 11:30 |
| 8 | HIT after HIT | OFF | 28 / **282** / 15 | 4 / 275 | -4 | 9:23 |
| 9 | ANIM after CRY | ON | 21 / **486** / 11 | 2 / 21 | +4 | 15:8 |
| 10 | HIT after START | OFF | 25 / **396** / 12 | 2 / 6 | -4 | 7:20 |
| 11 | ANIM after LOWHP | ON | 17 / **368** / 13 | 2 / 21 | -4 | 4:15 |
| 12 | HIT after ANIM | ON | 29 / **319** / 12 | 2 / 11 | +3 | 20:11 |
| 13 | CRY after HIT | OFF | 12 / **285** / 10 | 0 / 0 | -5 | 4:8 |
| 14 | ANIM after FAINT | ON | 6 / **245** / 6 | 1 / 32 | -5 | 2:5 |
| 15 | CRY after ANIM | ON | 6 / **262** / 6 | 0 / 0 | -7.5 | 2:4 |

Large-step classes 1 .. 3 are still many one-off shapes (snd2 "unexplained"). TRAY after FAINT lt90 (the `fainted!\p` one-pulse jumps, -15 .. -18) is excluded: snd3 showed the accept edge is exact and the jump is the upstream SE_FAINT +-1 (D4).

### Recurring one-signed shapes (`shapes`: >= 4 large steps, >= 80 % one sign, >= 3 tuning corpora; exact occurrences counted)

| shape | occurrences / large / sign | corpora / T2H | verdict |
|---|---|---|---|
| OFF tray after SE_FAINT, gap >= 200 (the foe faints with NO damaging hit from the player: player Confuse Ray x2, Double Team, Reflect, Will-O-Wisp, Seismic Toss; foe move NONE) | 6 / 6 / all +7 .. +8 | 5 (t2e x2, t2j, t2m, t2n, t2s) / 0 | **new lead** (step 1); the KO-hit cases at the same gap (38) are 0 / +1, the 2 -18 are the press quantum |
| ON Solar Beam release after its charge (gap >= 90) | 8 / 4 / all -5 .. -6 | 3 / 1 (T2H 28) | residual after snd5 (step 2): the four early ones are all res0 / res1 (charge on the battle's first or second turn), the four exact / +-2 ones are res5 .. res42 |
| ON Status_Sleep (`SE_M_SNORE`) after the foe's Sing | 39 / 7 / all + (+3 .. +16) | 4 / 0 | the engine's Sing -> sleep gap is a constant 249 rows; the ROM's is 233 .. 249 in the late cases and 246 / 249 / 289 in the 32 exact ones; what shortens it is not identified (step 3) |
| ON `General_HeldItemEffect` (SE_M_TAKE_DOWN) after SE_FAINT, lt90 | 94 / 5 / 4- 1+ | 5 / 0 | 70 of 94 exact: one-offs, not a rule |
| ON paralysis animation (`SE_M_THUNDERBOLT2`) at a turn start / after a hit | 124 / 16 / all -3; 120 / 10 / -5 | 4; 5 / T2H | mixed with exact rows at the same gaps: what-if +3 / +5 = +220 / +399 tuning (worse): not a rule |
| ON low-health beep after SE_EFFECTIVE, lt90 | 219 / 12 / all +5 | 8 / T2H 28 | 194 of 219 at -2 .. +1 at the same gaps: not a rule |
| ON Leech Seed drain (`SE_M_ABSORB`) after Leftovers (SE_SHINY), gap 198 | 96 / 6 / all +3 | 3 / 0 | 20 of 25 at gap 198 exact: not a rule |

### The three best next steps

1. **Scene OFF: the replacement tray after a foe faint that is not the player's KO hit (+7 / +8).**
   - Why: one-signed in 6 of 6 occurrences in 5 tuning corpora (the only clean new rule in the large-step data), and the KO-hit faints at the same ROM gap are exact (no blanket-shift risk: the predicate "player move power <= 1" separates them).
     Related to snd3's adjacent finding (Scene OFF, foe faint, the send-in -> menu hand-off 8 frames early on the q-train): the same 8-frame size, here on the tray row, opposite sign; the faint path is a confusion self-hit / end-turn residual faint, not `BattleScript_FaintTarget` behind a hit.
   - Source suspect: `data/battle_scripts_1.s` `BattleScript_FaintTarget` reached from the end-turn / confusion path (`BattleScript_MoveUsedIsConfused` self-hit -> `tryfaintmon`; `BattleScript_BurnTurnDmg` / `PoisonTurnDmg` -> `tryfaintmon`) vs the move-end path, then `BattleScript_HandleFaintedMon` -> `openpartyscreen` / `switchinanim`; Scene OFF only.
   - Lab recipe: start from snd3's `sw` labs (`tools/battle-lab/snd3_gen.py`: end-turn Sandstorm faint, both scenes; read the tray row, which snd3 did not report). Add: player Gengar lv 50 [Confuse Ray, Will-O-Wisp, Splash] vs foe lead lv 5 (low hp) + 2 fillers: (a) Confuse Ray then Splash until the foe self-KOs (seed search), (b) Will-O-Wisp, burn tick KO, (c) control: Seismic Toss KO and a damaging KO. `labCompare.sh --scene both`, compare the `SE_BALL_TRAY_ENTER` row after `SE_FAINT`.
   - Expected mass: what-if tray -7 on the 6 windows: tuning OFF 131 -> 9 (**-122**), 6 better / 0 worse; T2H 0 (no occurrence). -8: -104.
2. **Scene ON: Solar Beam release after a charge on the battle's first / second turn (-5 / -6).**
   - Why: snd5 fixed the foe-first print lead (u); what is left are four windows, all res0 / res1 (t2c s4173, t2m s3375, t2q s8490, T2H s7566), foe moves Thunder Wave / Protect / Mirror Coat / Rest, the foe's next print and hit follow at the same -5 (the whole release turn is early). The four late-battle releases (res5 .. res42) are -1 .. +2. tbd10's note "turn 1 is not affected (the first command opens behind the intro)" makes the turn-1 -> turn-2 locked handoff the suspect: the locked release handoff (`BATTLE_RESOLUTION_LOCKED_CONTINUATION_HANDOFF_FRAMES` + `lockedHandoffFoeAiChoiceDelta`) may be missing the battle-start AI / first-turn cost on turn 2.
   - Lab recipe: extend `tools/battle-lab/chg5-solarbeam-foefirst-wg-on.json` / `snd5_gen.py`: player Venusaur lv 50 [Solar Beam x4] + 2 fillers; foe lead with no-damage moves (Protect / Rest / Thunder Wave, aiScriptMask on: challenge >= 2) charging on turn 1 vs on turn 3 (Splash first twice, then Solar Beam); both scenes (Scene OFF as a check). Compare the release SE and the next print.
   - Expected mass: what-if +5 on every release after its charge: tuning ON 254 -> 114 (-140, 3 better / 4 worse); restricted to the res0 / res1 cases about **-150 tuning, -26 T2H**.
3. **Scene ON: the sleep status animation after the foe's Sing (+3 .. +16): lab first, then decide.**
   - Why: 7 of 7 large steps late, 4 corpora (t2c, t2e x3, t2i x2, t2s), 186 step mass; 0 T2H. The engine's Sing body -> Status_Sleep gap is 249 rows in every occurrence, the ROM's varies (233 .. 249). The 32 exact cases (player Sing 246, foe Sing 249 / 289) do not separate from the late ones by move or ability in the data; the player's name length / the "fell asleep!" print and a Cute Charm (foe ability 56) check are candidates.
   - Source suspect: `data/battle_anim_scripts.s` `Move_SING` -> `Status_Sleep` (:10260); `BattleScript_EffectSleep` (`attackanimation`, `waitanimation`, `setmoveeffect MOVE_EFFECT_SLEEP`, `seteffectprimary`) -> `BattleScript_MoveEffectSleep` (`statusanimation`, `printfromtable`).
   - Lab recipe: foe Wigglytuff / Jigglypuff lv 50 [Sing x4] vs player 3 mons of different name length (Mew / Charizard / Masquerain), slower than the foe; seeds where Sing hits on turn 1. Read `SE_M_SING` -> `SE_M_SNORE`.
   - Expected mass: what-if -5 on the 6 late windows -68 tuning (an exact rule would reach about -180); 0 T2H. Lower value than 1 and 2; queue only if 1 / 2 are done.

Not recommended: the +-1 / +-2 bulk (table A, D4), the `fainted!\p` press jumps (snd3: upstream SE_FAINT, D4), the paralysis / low-health / Leech Seed shapes (mixed with exact rows at the same gap, what-ifs worse), Dig / Bounce turns (snd2: mixed sign).

### tbd10 verdict: the AI-cost menu-turn lag + a tbd8 trim re-fit would not move score9

- The tbd10 term lives in the menu branch of the `next-command-handoff`. In score9 every scored row is relative to its own window start (the commit of a `res` window, the menu open of a `menu` window) and a `res` window ends at the next menu open, so a delay before the menu opens moves no scored row of a menu turn.
  That is why tbd10's own score9 run was +0 in all 46 cells. Exposure (`snd7Rank.py exposure`): 13,092 tuning `res` windows (mass 26,868) and 937 T2H ones (mass 1,977) have a foe with k >= 2 damaging moves (the rule's domain); the rule moves 0 rows in all of them.
- The tbd8 (b) trims (`SPEED_BOOST_PLAIN_TURN_END_TRIM_ROWS_{ON,OFF}`, a Speed Boost turn end after a Splash / `BattleScriptFirstChargingTurn` head) are visible only when the next turn has no menu (a locked release inside the same window). Corpus windows with a Speed Boost holder in and the player on a two-turn charge: 27 tuning windows (mass 185; t2j s3431 / s4456, t2m s4963, t2x s4037: 4 seeds, 3 corpora), **0 in T2H**.
  The step mass right after the Speed Boost SE in those windows is 54 (t2j s4456 res19 OFF +14 is most of it); 10 of the 27 have foe k = 1, where max(0, k - 1) = 0 changes nothing, and the locked branch already carries rls1's `lockedHandoffFoeAiChoiceDelta`.
- So: expected score9 mass for "tbd10 + re-fit tbd8 trims" is 0 for every menu turn and at most about +-50 tuning (4 seeds, t2j / t2m / t2x), 0 T2H. Do not queue it for S11 score; queue it only if the lab-fidelity target (tbd10 / tbd8 labs, `ISSUES.md` #226) is wanted, and then score it by the tbd8 / tbd10 / rls1 lab set, not by score9.

## snd8: Scene OFF, a Leftovers heal print behind a tick faint's print is 44 rows after the SE (lead 8, not the restart 15)

- Rule (Scene OFF only, presentation timing): in the end-turn loop a poison / burn tick faint runs `BattleScript_FaintAttacker` (print, `+0xc` SE 5); with the foe first in the turn order the player's end-turn item then runs *before* `HandleFaintedMon` -> `FaintedMonSendOutNew` (tray SE 114): `BattleScript_ItemHealHP_Ret` (`playanimation HELD_ITEM_EFFECT`, print `+0xa`, healthbar). The ROM prints that heal 44 rows after the SE; the engine used the restart lead 15 (51 rows), so the heal print, and the tray after it, were +7 (+5 over the -2 lab baseline). Engine: `src/engine/battleResolutionPresentation.ts` `heldItemEffectAfterFaintAttackerPrintOffLead` (`HELD_ITEM_EFFECT_AFTER_FAINT_ATTACKER_PRINT_OFF_LEAD_FRAMES = 8`), first in `heldItemEffectOffHoldFrames`'s lead chain after the asleep lead.
- The tray lead (`opponentPartySummaryDrawTiming`) was not the cause: the snd7 "tray +7/+8" was the Leftovers heal's lead carried forward.
- Labs (`tools/battle-lab/snd8_gen.py`, ROM starts in `labRomStarts.json`), tray / heal print offsets vs the -2 baseline, Scene OFF before -> after: pl +5 -> -2, wl +5 -> -2 (SE/PRINTS mass pl 116/96 -> 26/32). Scene ON unchanged (pl 104, wl 96 before and after). Controls exact: cf, wo, po, st (KO hit), pf / wf (tick KO without the item heal).
- Test: `tests/snd8FaintAttackerItemHealOff.test.ts` (fails with `[51]` at lead 15).
- score9 OFF (snd8 vs snd6, `--corpora` without t2p because `t2p1/corpus` is missing from the evidence dir): 0 missing / 0 extra everywhere; T2S -21 (+3 exact), T2N -21 (+3), T2M -17 (+1), T2J -14 (+3), T2E -42 (+6); total -115 over the 22 corpora, every other cell +0. The snd7 what-if was -122 including T2P.

## snd9: the early Solar Beam release SE (-5 / -6 in 4 corpus windows) is a foe-AI-cost term, no rule proven (measurement only)

- Target: the 4 early S11 windows, all battle 0, all Scene ON: t2c 4173 res1 (-6, foe Thunder Wave), t2m 3375 res0 (-6, Protect then Toxic), t2q 8490 res0 (-5, Mirror Coat), T2H 7566 res0 (-5, Rest). The charge SE is exact in all four; the 4 later releases are exact (t2c 1200 res5 +2, t2f 3870 res7 -1, t2g 3356 res38 / res42 0). Challenge number, the turn the charge is on and the foe's T1 move do not separate them.
- Not the cause (labs `tools/battle-lab/snd9_gen.py`, challenge 4 battle 0, Venusaur Solar Beam on turn 1 or 3, ROM start 1409974173 in `labRomStarts.json`): the battle's turn index (charge on turn 1 vs 3: identical, release SE -1 / -2 both), a faster / slower foe, the foe's T1 move being Splash / Growl / Double Team / Harden / Rest / Mirror Coat / Will-O-Wisp, and the turn counter. The ROM probe of the frozen t2m 3375 lab (Altaria vs Glalie) has the same script labels as the Splash lab up to `HitFromAtkAnimation` (551) and the SE 46 rows later (597), so the difference is the engine's input, not an animation interval.
- What does reproduce it (Scene ON, labCompare absolute offsets, engine from the ROM start): the release's first print / SE against the foe's move set. Splash / Growl / Double Team / Harden / Rest x4: SE -1 / -2. Foe-first slot set Splash + Tackle + Ember + Ember (`k1`, 3 damaging slots): print -4, SE -5 (the t2q shape: 3 damaging moves, -5). Protect + Confuse Ray x3 (`q1s`, T1 Protect first by priority, player first in T2): print -5, SE -6 (the t2m shape).
- The ROM wait is longer than the engine's for sets the engine prices at 0 or 2 rows: the ROM's `BattleScript_MoveEnd` (end of T1) -> `BattleScript_TwoTurnMovesSecondTurn` gap (player first, slow foe) is 23 rows for Splash x4 / Double Team / Harden, 24 for Toxic / Confuse Ray / Growl x4, 25 for Mirror Coat x4 and Splash + Confuse x3, 26 for any set with Protect (`x1s`, `q1s`, the t2m 3375 ROM lab). `lockedHandoffFoeAiChoiceDelta` (rls1) prices only the `AI_CalcDmg` moves (3n - 6): a status move's AI script (Protect most) costs frames it does not count, and n = 3 / 2 are also short (k1 -5, t2c 4173 -6). The corpus's exact windows are the sets where all 4 slots are damaging (n = 4).
- No rule: the per-effect costs are not separable from the labs yet (a 4x-identical set gives 0.25-row steps, the engine error does not follow the ROM gap one-to-one: m1 gap 25 / SE -2, g1s gap 24 / SE -1), and a "+3 rows per Protect in the set" fit would cover 1 of the 4 windows (t2m 3375) on one lab. Not implemented; no `src/` change, so score9 / census are the baseline by construction.
- Next step: measure per-effect AI cost with 4 distinct-move foe sets (ROM `ChooseMoveOrAction_Singles` frames, `ex2` dwell in the controller's exec flag, `romAiDecision.py --rng-log`), then price status effects in `lockedHandoffFoeAiChoiceDelta`; expected gain if all 4 windows close: about -22 mass here (4 windows, 5-6 rows each, plus the shifted print / hit rows behind them in the same windows).
- Labs: `snd9_gen.py SEED CASE...` (case = foe kind + turn [+ `s` slow foe]): s g d w k r p t m c q u v x y o h b; the ROM starts are in `labRomStarts.json`. Release SE / print offset (engine - ROM, Scene ON): s1 -2 / -1, s1s -1 / -2, s3s - / -3, g1 -1 / 0, g1s -1 / -2, d1 -1 / 0, d1s -1 / -2, h1s -1 / -2, r1 -2 / -1, r1s -2 / -3, m1 -2 / -3, k1 -5 / -4, q1s -6 / -5. Labs whose ROM run blocks or fails the release (Protect x4 `p1`, `p3`, `p1s`, Toxic-Rest-Protect-Thunder Wave `c1`, `c3`, Thunder Wave `t1`) have no SE 201 row and are kept as ROM-only evidence.

## snd10: the locked Solar Beam handoff's foe AI cost, measured per move set: no single rule, no src change (measurement only)

- Question (snd9's next step): price each foe move's AI cost in `lockedHandoffFoeAiChoiceDelta`, so the 4 early Solar Beam releases (t2c 4173 res1 -6, t2m 3375 res0 -6, t2q 8490 res0 -5, T2H 7566 res0 -5) close. Answer: the ROM gap does not separate into per-move-effect costs; no rule fits every lab within 0-1 rows, and the part that does fit (damaging-move count) is what rls1 already prices. No `src/` change: score9 / census are the baseline by construction (`final-bf5f983cf` / `census-m1/{on,off}-00677938a` stand).
- Tools: `tools/battle-lab/snd10_gen.py SEED NAME...` (snd9's slow-foe Solar Beam lab, challenge 4 battle 0, the foe holds **4 distinct moves**: base `[Splash, Double Team, Harden, Growl]`, a name is `<slot><letter>` pairs replacing slots; 12 seed-1 labs and their ROM starts are committed) and `tools/integration/snd10AiCost.py` (`--gap-only`: the ROM gap in rows plus the foe's move history, 8 s per run; full run: single-steps the CPU from the end of the charge turn to `BattleScript_TwoTurnMovesSecondTurn` with `core.step()` and the master cycle counter: cycles per frame / function, `BattleAI_ChooseMoveOrAction` inclusive cycles, callers of `AI_TypeCalc`). Gap = rows from the last `BattleScript_MoveEnd` entry (end of the foe's turn-1 move) to `BattleScript_TwoTurnMovesSecondTurn`. 324 gap runs (seeds 1-8, 46 move sets), then `labCompare.sh --scene both --ignore-ids ''` on the 12 labs.
- The foe's turn-1 move is an AI pick among equal scores (it changes with the seed), so every cell is split by it. ROM gap by the number n of damaging foe moves (power > 1) and the foe's turn-1 move class:

  | n | T1 status move (Splash / Double Team / Harden / Confuse Ray ...) | T1 Protect | T1 damaging move |
  | --- | --- | --- | --- |
  | 0 | 23.8 (139 runs, 23-25; Splash T1 23.1) | 25.6 (12, 25-26) | - |
  | 1 | 24.6 (89, 23-25) | 26.0 (3) | - |
  | 2 | 26.4 (30, 24-27) | - | 27.6 (8, 26-28) |
  | 3 | 28.3 (12, 28-30) | - | 30.0 (8) |
  | 4 | - | - | 32.0 (8) |

  One-slot swaps against the base (slot 3 = the move, gap over 6-8 seeds, T1 Double Team / Harden): 23 = Sing, Sleep Powder (base 23.0-23.1); 24 = Tackle, Poison Sting, Wing Attack, Mud-Slap, Quick Attack, Sand-Attack, Substitute, Swords Dance, Will-O-Wisp, Confuse Ray, Toxic / Rest / Recover / Leech Seed / Mirror Coat (23 when the T1 move is Splash, 24 otherwise); 25 = Ember, Water Gun, Thunder Shock, Powder Snow, Psychic, Absorb, Ice Beam, Flamethrower, Vine Whip. Protect in the set: 24 unless the foe used Protect on turn 1 (26; with a second status move 25-26), and then the foe's priority +3 turn-2 Protect often goes first (a foe-first release, 11 rows, not this gap).
- Per-move cost is not a function of the move: a damaging move's cost does not follow type effectiveness against Venusaur (Wing Attack x2 = 24, Water Gun x0.5 = 25), power or slot (Tackle 24, Ember 25 alone; Ember + Tackle 27 but Scratch + Pound 25 for the same n = 2; the slot pairs 0/1, 1/2, 2/3, 0/3 all 26-28).
- Cause (cycles, 3t s1 vs 3t s4): `BattleAI_ChooseMoveOrAction` is 150k (Splash x4) .. 155k (Toxic) .. 253k cycles (Mirror Coat, `AI_CalcDmg` skipped at power 1) = 0.5-0.9 of a 280,896-cycle frame; the same set with T1 Splash vs Double Team is 23 vs 24 rows with the AI at 154k both times: the whole gap is 6,517,289 vs 6,794,266 cycles, one frame apart, and the extra frame is in the 9 vs 10 rows before `HandleTurnActionSelectionState` (WaitForVBlank idle +207k, `?` +79k, no function gained work). So the row count is a frame-quantised sum of the foe AI's CPU time and a frame phase that earlier foe AI work (the turn-1 choice) sets; it is a cycle model, not a per-effect row price. Protect on turn 1 adds a real cost (seen on one pair, x1s vs s1s, not isolated further): in x1s `gLastLandedMoves[foe]` is Solar Beam at `OpponentHandleChooseAction` (0 in s1s) and `ShouldSwitch` reaches `FindMonWithFlagsAndSuperEffective` (4 more `AI_TypeCalc`, a party walk; x1s vs s1s), +2-3 rows.
- Candidate rules and their misses (ROM mean vs the engine's `22 + max(0, 3n - 6)` for a non-damaging T1, anchor = the Splash lab's -1 / -2 offset):

  | rule | n = 0 / 1 / 2 / 3 | miss |
  | --- | --- | --- |
  | rls1 now (0 / 0 / 0 / 3, 22 + that) | ROM - rule = +1.8 / +2.6 / +4.4 / +3.3 | n = 2 / 3 / 1 short by 2.5 - 4.4 rows |
  | `2n - ...` fit (0 / 1 / 3 / 5 on top of the n = 0 baseline) | residual 0 / -0.2 / -0.4 / -0.5 on the means, spread within a set 1-2.4 rows | fits means, not sets: n = 2 sets run 24.6 .. 27.0 (the Scratch + Pound pair vs Ember + Tackle) |
  | "+2 after a turn-1 Protect" | 3p 26, 2c3p 26, 2p3D 26 vs 24 | right on 3 sets (25.6 mean, 2m3p / 2p3m 25-26); the corpus t2m 3375 (Protect T1) is the one window it can reach |
  | "+1 for any status move in place of Growl" | 24 vs 23 | 3n / 3S (Sing, Sleep Powder) are 23; every Splash-T1 run is 23 |

  Against the corpus the n-fit would also move windows rls1 got right: the corpus releases with k = 2 are -6 / -5 (t2c 4173 res1, T2H res0, t2j 186 res15) and -1 / -2 / -3 (t2c 4173 res5, t2f 3870 res7, t2j 591, t2n 8889 res13 / res34, t2g 7598, t2v 5090 res9) for the same k, and k = 3 is +2 / -4 / -5 (t2c 1200 res5, t2c 9955 res3, t2q 8490 res0): k does not separate them (snd7 `all.jsonl` windows, Scene ON), and the labs' own set means (n = 2: 26.4 vs the engine's 22) predict -5 for all of the k = 2 windows alike.
- Labs vs the engine (`labCompare` Scene ON, release SE 201 offset engine - ROM; only labs where the engine's foe picks the same turn-1 move are comparable, the rest differ in the foe's T1 move / damage roll and are ROM evidence only): 3m (T1 Double Team, gap 24) -2; 3E (Ember, 25) -3; 1F2E3D (n = 3, T1 Splash, 28) -3; 0G1F2E3D (n = 4, T1 Pound, 32) **0**; Scene OFF prints (same labs): -2, -3, -4, 0. The engine's n = 3 / T1-Splash is 3 rows short, n = 4 is exact; rls1's `3n - 6` is the right size at n = 4 only.
- Not done / next: a rule needs a cycle model of the foe AI (per `Cmd_*` cycles + the frame phase), not row prices; the turn-1 move class (Protect) is the only history term that behaved like a rule. `snd10AiCost.py --cmds` has the per-command cycle log if that model is wanted. Expected gain if only the Protect term were added: the t2m 3375 window (166 mass in snd7's collect, -6 -> about -3).

## snd11: the foe's Sing -> Status_Sleep (SE_M_SNORE) gap follows the note geometry (rule landed, Scene ON presentation timing only)

- Problem (snd7 rank): the sleep status animation after a foe-first Sing was 3..16 rows late in 7 of 7 large corpus steps (186 step mass, 0 in T2H). The engine's SE_M_SING -> SE_M_SNORE gap was a constant 249.
- Labs (`tools/battle-lab/snd11_gen.py SEED CASE...`, 15 labs `snd11-<foe><player>-s1`, challenge 2 battle 2, foe lv 50 [Sing x4] vs a Splash player, 3 turns, ROM starts in `tools/compare/labRomStarts.json`; evidence `.integration/evidence/snd11/{before,after}`). Foe: w = Wigglytuff, j = Jigglypuff, l = Lapras (c = Clefable, not used); player: m Muk, c Charizard, q Masquerain (fast: act first, Sing lands on a Splash turn), s Snorlax, b Wobbuffet, k Shuckle, p slow Muk (slow = foe acts first, the sleeping player's SNORE follows). `wp` diverges on the foe's roll (ENG 15 vs ROM 11 SE) and is not evidence.
- ROM SE_M_SING -> SE_M_SNORE gap: fast players (wm wc wq jm jc jq lm lc lq) 249 = the engine's; slow/sleeping players: ws 241, wb 237, wk 241, js 245, ls 244 (engine 249: SNORE +8, +12, +8, +4, +5). The SING SE itself is exact; the ROM `Move_SING` body (A0 -> A1) is 240 rows for Wigglytuff -> Snorlax.
- Term that explains it: the ROM body is the music notes' flight time (`AnimWavyMusicNotes`, `battle_anim_effects_1.c:5297`: the notes fly attacker -> target pic coordinates and are destroyed outside x -16..256 / y -16..128; the script's `waitforvisualfinish` waits for the last one, then a geometry-independent 97-row tail). The engine already ports this as `liveSingBodyRows` (doll90: last on-screen note + 7 + 97) but used it only for the Substitute-swap composite and the quiet-BGM restore; the presented body (`liveMoveAnimationDuration`, `src/engine/liveMoveAnimation.ts` `case 47`) was the constant 245 / 248. `liveSingBodyRows` gives exactly the five ROM gaps (241 / 237 / 241 / 245 / 244) and 249 for the six fast-player pairs.
- Ruled out: the target's name length (the same target gives different gaps for different foe species), Cute Charm / the foe's ability (Lapras has none and is late by the same mechanism), the player speed itself (it only decides whether the sleep animation follows Sing at once), RNG / damage (DAMAGE lines equal in every lab).
- Rule: `src/engine/liveMoveAnimation.ts` `case 47`: `liveSingBodyRows(request, field) - 1` (the engine's duration is the ROM gap - 1), the old constants as the fallback (no field, and re-entry from `liveSingBodyRows` itself via `singBodyRowsInProgress`). Tier-1: `tests/snd11SingBody.test.ts` (5 lab pairs fail without the rule, 3 fast-player controls keep 248).
- Labs before -> after (labCompare, SE mass): Scene ON ws 16 -> 0, wb 24 -> 0, wk 16 -> 0, js 8 -> 0, ls 10 -> 0 (74 -> 0), the other 9 labs 0 -> 0; Scene OFF 0 -> 0 everywhere. PRINTS mass (message first glyph) 174 -> 140 (ws 16 -> 8, wb 24 -> 8, wk 16 -> 8, ls 10 -> 8); the remaining 6..8 per lab is the labs' own message-offset floor, unchanged.
- score9 (`snd11` vs `final-19b62b2a5`, both scenes, 46 cells): 0 missing / 0 extra, ON mass 36,616 -> 36,431 (-185: T2I -118, T2S -30, T2C -24, T2E -13), OFF 6,345 -> 6,345, no cell worse (segdiff; every moved window is an SE_M_SNORE 197 row, +3..+16 -> 0, one T2E window 5 -> 2 with the row now 1 early).
- T2H (`snd11t` vs `final-t2h-19b62b2a5`): 0 missing / 0 extra, ON 3,452 -> 3,452, OFF 651 -> 651 (the rule does not apply there; snd7 had 0 step mass in T2H).
- Census (`.integration/evidence/snd11/census`, parent `92d7020cbb` vs `543b664fc5`, seeds 0..199, both scenes): flat events identical 200/200 and segmentation identical 200/200 in both scenes; OFF byte-identical (0 sound seeds); ON sound digest changed in 2 seeds (30: Foe ALTARIA's Sing command -13 rows, 136: Foe BLISSEY's Sing -3 rows), no other command moved.
- Gates: `npm run typecheck` clean; importers on `src/engine/liveMoveAnimation.ts` 589 files / 24 batches, 0 failed; `npm run test:gate` (see the step's final report).
- Not done: the 6 residual PRINTS rows per lab (a separate message-offset floor, not Sing), the foe-Sing-on-turn-2 and Clefable / Charizard-vs-slow-foe labs (`snd11-c*` cases exist in the generator, not measured), and the corpus Sing windows whose ROM gap is 289 / 246 (not explained by the note flight alone: those carry other terms).
- Next: any remaining Status_Sleep SE 197 offset in `snd7Rank.py` after this rule is not the Sing body; re-rank from `score9/snd11`.
