# fcs1: frame catcher on synthetic games, master engine (2026-12-13)

Gameplay check of the main tree with the frame catcher's gameplay compare
(`gameplayCompare.py`: both parties, moves, PP, items and RNG at every battle action menu), on
traces made by `tools/frame-catcher/makeTrace.mjs` with fresh seeds. No `src/` change.

- Engine under test: master HEAD at the start of the step, `src/` exported with `git archive` to
  `/srv/pokebench/fcs1-export/workspace` (`GAME=`). Commit: **068acd74266e2bfe8e7862cda91ea8d54a17e087**.
- ROM: pokeemerald at the pinned `83df84e40` via mGBA (the catcher's usual set-up).
- Run: `GAME=... JOBS=2 KEEP=0 nice -n 10 tools/frame-catcher/run.sh OUTDIR TRACE...`.

**Archived sections (2026-12-18, Cleanup 2, cln38):** the fcs1 body (from "In short" on) and the 8 sections fcs2 .. fcs9 (2026-12-13 .. 2026-12-15) moved unchanged to `docs/archive/fcs1-synthetic-catcher-2026-12-13-to-15.md`: fcs1, fcs2, fcs3, fcs4, fcs5, fcs6, fcs7, fcs8, fcs9. The title and run recipe above stay live; fcs10 and fcs11b follow.

# fcs10: the same check after rhd3 / tbd8 (Poison Fang vs Poison / Steel, the three tbd8 timing rules, the Rattata / Onix front-idle rest), 2026-12-16

Tenth gameplay check on fresh synthetic games. Since fcs9 master gained rhd3 (Poison Fang's Toxic secondary on a Poison / Steel target sets MOVE_RESULT_DOESNT_AFFECT_FOE, so the target's Poison Point skips its Random()%3), the tbd8 timing rules (a Speed Boost print behind its own battler's sandstorm / hail tick comes 153 rows after the weather hit animation;
a turn ending on a Speed Boost print after Splash / a charge head hands over 5 (OFF) / 6 (ON) rows sooner; a turn ending on the Ingrain heal bar hands over 3 (OFF) / 2 (ON) rows sooner) and the presentation change that drops the opponent RATTATA / ONIX Quick Attack / Aerial Ace front-idle rest. Battle length moves the post-battle VBlank RNG, so a length error would show as an RNG difference at the next battle's later menus. Question: does the ROM still agree at every action menu? No `src/` change, no tool change (the scan columns are a scratch copy).

- Engine under test: **6f4c01035** (`git archive 6f4c01035 workspace/src workspace/tools/soak workspace/tools/compare workspace/package.json workspace/tsconfig.json` to `.integration/evidence/fcs10/game`, `GAME=.../game/workspace`, `node_modules` linked). ROM: pokeemerald 83df84e40 via mGBA.
- Run: `GAME=... JOBS=2 KEEP=0 nice -n 10 tools/frame-catcher/run.sh .integration/evidence/fcs10/catcher{,2,3} TRACE...` (6 + 4 + 6 traces; `run1.log` .. `run3.log`).
- **Menus compared are the same as fcs6 .. fcs9**: at every battle action menu both parties (incl. bench), moves, PP, items, status, stat stages and RNG at the turn's start (the driver sets gRngValue at a battle's first turn).
- **Seeds**: `--scan-only` over about 1,100 seeds (OFF / ON; ws / full / cf; streaks 0 / 14 / 28; Open Level included) with a scratch `scanLines.mjs` = fcs9's columns plus `weather=` (sandstorm / hail setters), `pfang=`, `ppoint=` and `quick=`; the scan cannot say which mons are played, so candidate traces were made (seconds each) and their `.lines.txt` grepped for the rule shapes (`shapes.py`: a Speed Boost line right behind the battler's own sandstorm / hail tick, a charge head + Speed Boost, an Ingrain heal after a print).
  **Not producible**: Poison Fang vs a Poison / Steel Poison Point holder (Zubat idx 25, Mightyena_1 202, Arbok_1 217 carry Poison Fang, but in no scanned seed did one meet a Poison / Steel Poison Point target on the field), Splash + Speed Boost, and an opponent Rattata / Onix Quick Attack / Aerial Ace (Scene ON). So **rhd3, the Splash rule and the Rattata / Onix presentation change were not exercised**; only Poison Point in general was (6 holders ticked, Roselia / others; no gameplay difference).
  The Ingrain traces are Lileep / Vileplume foes (OFF 3 traces and ON 3), the Speed Boost under weather traces have a player's Yanma under the foe's sandstorm (Magcargo) / hail (Sealeo, Delibird).

## Traces and verdicts

| Trace | Seed | Scene | Policy | Streak | Outcomes | Frames (ours / ROM) | Menus compared (RNG + driver-set) | Menus followed | Gameplay verdict | Sound diffs | Why chosen |
|---|---|---|---|---|---|---|---|---|---|---|---|
| t18107-off-winning-swap-s0-5b | 18107 | off | ws | 0 | w w l | 49,685 / 52,116 | 131 (127+4) | 252 | identical | 0 | OFF Ingrain: 9 heals after a print, 4 after a failed Ingrain, a faint replacement under it (tbd7) |
| t18137-off-winning-swap-s0-5b | 18137 | off | ws | 0 | w l | 36,398 / 37,566 | 69 (65+4) | 148 | identical | 0 | OFF Ingrain: 13 + 7 heals, a poison tick + heal (tbd7b), a faint replacement |
| t18333-off-winning-swap-s0-5b | 18333 | off | ws | 0 | w l | 26,433 / 27,412 | 52 (47+5) | 118 | identical | 0 | OFF Ingrain: 12 + 6 heals, 2 faint replacements |
| t18450-on-winning-swap-s0-5b | 18450 | on | ws | 0 | w w w w w | 88,853 / 92,221 | 155 (144+11) | 333 | identical | 0 | ON: player Yanma Speed Boost under the foe's hail, 5 weather-tick > Speed Boost turns (tbd8), 27 other Speed Boost ticks |
| t18452-on-winning-swap-s0-5b | 18452 | on | ws | 0 | w w w l | 52,547 / 54,216 | 78 (71+7) | 194 | identical | 0 | ON: Yanma under hail (7 weather-tick > Speed Boost), Poison Point holders (3), a hail from both battlers |
| t18386-off-winning-swap-s0-5b | 18386 | off | ws | 0 | w w w w w | 55,404 / 57,896 | 125 (113+12) | 259 | identical | 0 | OFF: Speed Boost ticks (10), no weather |
| t18421-on-winning-swap-s0-5b | 18421 | on | ws | 0 | w w w w w | 82,325 / 85,082 | 154 (145+9) | 309 | identical | 0 | ON Ingrain: foe Lileep, 10 + 4 heals (the ON -2 rows rule), a faint replacement |
| t18786-on-winning-swap-s14-5b | 18786 | on | ws | 14 | w w w w w | 79,596 / 82,194 | 124 (112+12) | 257 | identical | 0 | ON s14: Speed Boost, long game |
| t19101-off-winning-swap-s0-5b | 19101 | off | ws | 0 | w w w w w | 74,303 / 78,347 | 167 (154+13) | 349 | identical | 0 | OFF Ingrain: 10 + 6 heals, Poison Point (2), a faint replacement |
| t19108-off-winning-swap-s0-5b | 19108 | off | ws | 0 | w w w w w | 67,175 / 70,607 | 132 (123+9) | 285 | identical | 0 | OFF: Yanma under the foe Magcargo's sandstorm, 4 weather-tick > Speed Boost turns (tbd8), 26 other ticks |
| t18138-off-winning-swap-s0-5b | 18138 | off | ws | 0 | w w w w w | 43,333 / 44,540 | 75 (67+8) | 159 | identical | 0 | OFF: charge head + Speed Boost (Dive foe Luvdisc, sbs2 / tbd8 head rule), confusion |
| t18450-on-full-s0-5b | 18450 | on | full | 0 | w l | 46,425 / 47,898 | 69 (67+2) | 190 | identical | 0 | ON full: hail + Speed Boost (3) and an Ingrain heal |
| t18452-on-coverage-fight-s0-5b | 18452 | on | cf | 0 | w w l | 78,631 / 80,915 | 139 (136+3) | 278 | identical | 0 | ON cf: same seed as the ws game, a different battle path |
| t18728-on-winning-swap-s14-5b | 18728 | on | ws | 14 | w w w l | 48,726 / 50,331 | 54 (46+8) | 134 | identical | 0 | ON s14: foe Ninjask, charge head > Speed Boost (3) |
| t19108-off-full-s0-5b | 19108 | off | full | 0 | w l | 43,229 / 44,922 | 70 (68+2) | 269 | identical | 0 | OFF full: Speed Boost (11) |
| t19165-on-winning-swap-s28-5b | 19165 | on | ws | 28 | w w w w w | 66,156 / 68,149 | 79 (66+13) | 194 | identical | 0 | ON s28: foe Vileplume Ingrain (4 heals after a print), poison + heal (2), a faint replacement |

Totals: **16 traces (OFF 8, ON 8; ws 13, full 2, cf 1; streak 0: 13, 14: 2, 28: 1), 62 battles (54 won, 8 lost), 1,673 action menus identical** (RNG compared at 1,551, set by the driver at 122), 3,728 menus followed to the end, no ROM desync, no driver stop, no unplanned menu, **0 sound differences in 16 runs**.
Messages (textCompare): only the README's known noise (trainer speeches, the next battle's intro, the cut last turn).

## What the 16 games played

From the `.lines.txt` and the classified turns (`turns10.py`: the stretch's d = ROM length minus ours, SE count, first-SE gap, last SE gap, tail from the last matched SE). Ours / ROM SE counts are equal in every stretch listed.

| Rule shape | Traces | d (ROM - ours) | SE gaps | Tail |
|---|---|---|---|---|
| tbd8, Speed Boost behind its own battler's weather tick (single tick; 19 turns: OFF sandstorm 4, ON hail 15) | t19108 st123 / st125 / st127 / st131 (OFF); t18450 st277 / st279 / st283, t18452 st89 / st91 / st107, t18450-full (ON) | -1 .. -6 | first -1..+3, last gap -1..+3 (the weather-hit SE -> stat SE: **exact to 1 frame**) | -4 .. -6 (the known Speed Boost tail, ours holds ~5 frames longer) |
| Speed Boost behind both battlers' hail ticks (ON, 2) | t18452 st93 / st99 | +30 / +21 | **last gap +24 on the stat SE** (below) | +6 / -3 |
| Charge head > Speed Boost (sbs2 / tbd8 head rule; 5) | t18138 st145 / st147 (OFF), t18728 st83 / st85 (ON), 1 more in t18728 | OFF +17 / +1, ON +60 / -5 | OFF st147 gap 0, ON st85 last gap -2; st145 last gap +18 (confusion + charge, known), st83 +13 (below) | +1 / -1 / -3 |
| Ingrain heal after a print, ON (t18421, t19165, t18450-full; about 30 turns) | as listed | -1 .. +9 | the heal is the last event: tails **-1 in all**, d 0..+5 in 24 of 26, +9 / +9 from confusion SE gaps | **-1** (fcs9: -3; the tbd8 ON -2 rows) |
| Ingrain heal after a failed move, ON (about 10) | t18421, t19165 | 0 .. +5 | | -1 |
| Ingrain heal after a print, OFF (t18107, t18137, t18333, t19101; 44 turns) | as listed | -3 .. +16 | SE rows identical | -1..-3 in about half; **+7 .. +16 in the rest** (below) |
| tbd7 faint + replacement + heal | t18107, t18137, t18333 (x2), t18421, t19101, t19165 | -2 .. | | -3 as in fcs9 |

## Findings

- **Gameplay: no difference.** 16 / 16 traces identical at every one of 1,673 action menus; the RNG is the ROM's at every later non-first menu (1,551 compared), including after the games with 30 weather-tick > Speed Boost turns, charge heads, OFF / ON Ingrain heal chains and Poison Point holders. No desync, no driver stop, no sound difference.
- **tbd8: the Speed Boost behind a single weather tick is exact.** The weather-hit SE -> stat SE gap is within -1..+3 frames in all 19 turns (OFF 4, ON 15), i.e. the 153-row rule holds in both scenes; the stretch tails (-4..-6) are the known Speed Boost tail, nothing new.
- **tbd8 Ingrain: ON exact.** ON heal-after-a-print and after-a-fail turns end with tail -1 in all of about 40 stretches (the fcs9 tail was -3; the 2 rows came off). 
- **Open presentation gaps (no press, no RNG; localized, none fixed, no `src/` change):**
  1. *OFF Ingrain heal after a damaging foe move, ROM +7 .. +16 tail* (the fcs9 "OFF Ingrain tails (+6..13)" shape is still there, neither fixed nor worse by tbd8's OFF -3 rows). t18333 st65 / st67 / st75 (d +12 / +2 / +16) and t18107 st185 / st217 (+9 / +11): ENG and ROM have the same SE offsets in every stretch (`rows10.py`), so the delay is a hold after the last SE; it does not follow the heal bar's pixels / damage dealt in a way I could read from the rows (not correlated). The ROM holds the heal print longer after a damaging foe move (Acid / Ancientpower / Psybeam) than after a status move.
  2. *ON, Speed Boost behind BOTH battlers' hail ticks, ROM +24 on the stat SE* (new, t18452 b3 st93 and st99: "Hail continues to fall. | YANMA is pelted by HAIL! | Foe WAILMER is pelted by HAIL! | YANMA's SPEED BOOST raised its SPEED!"; the SE rows: weather-hit SEs match, SE_M_STAT_INCREASE comes +24 later in the ROM; stretch d +30 / +21). The tbd8 rule covers a single tick (st89 / st91, the foe not hit, exact); the second battler's tick adds a hold in the ROM that ours lacks. Same family as fcs9's "ON Speed Boost behind a sandstorm tick +23..+26".
  3. *Charge head + confusion* (t18138 st145 OFF +17, last gap +18, known fcs8 class), *charge + Speed Boost ON* (t18728 st83, d +60 tail +47, last gap +13: a KO / send-out in the same stretch, partly the known KO class).
  4. *KO stretches through another press* (+60 / +312, t18450 st281, t18452 st101): the known KO / press-through classes; the swap-screen fades.
  5. *Sound rows around the changed ticks*: weather-hit SE -> SE_M_STAT_INCREASE -1..+3 (OFF sandstorm st123 first 2 / last 1, st125 0 / -1, st127 0 / -1, st131 0 / -1; ON hail st89 3 / 3, st91 0 / 0, st283 1 / 1, st107 1 / 1, st277 -1 / -1, st279 -1 / -1); Ingrain heal turns (SE_M_ABSORB / bar) ON rows within -1..+6 (t18421 st241 last gap +10, st251 +6, st247 +5: confusion hurt-itself SEs), OFF rows 0..+1 with the +7..+16 tail after the last SE.
- **Sound differences: 0 in 16 runs.** Sound gaps: 91.7 % within 1 frame overall (the table's per-run column).
- **Not covered**: rhd3 (no Poison Fang user on the field against a Poison / Steel Poison Point holder in any of ~1,100 scanned seeds), the Splash + Speed Boost rule, the opponent Rattata / Onix Quick Attack / Aerial Ace rest in Scene ON (none appeared), Skull Bash (undealable, fcs9), rule turns in battles beyond 5.

PAPERCUT: the `--scan-only` columns are still a scratch copy outside the repo; no scan column could say whether a Poison Fang mon meets a Poison / Steel Poison Point holder, so rhd3 coverage needs a matchup-aware seed search or a hand-built trace.

## Evidence (fcs10)

- `.integration/evidence/fcs10/`: `traces/` (16 traces, json + lines.txt), `catcher/`, `catcher2/`, `catcher3/` (reports, summary.md, per trace gameplay.json / findings.json / timelines), `scan/`, `cand/`..`cand4/` (candidate traces for the text grep), `game/` (the pinned export), `mt/` (scratch `scanLines.mjs` with the weather / pfang / ppoint / quick columns),
  `run1.log`, `run2.log`, `run3.log`, helpers (`classes.py`, `turns10.py`, `tickgaps10.py`, `rows10.py`, `ingbar.py`, `shapes.py`, `table10.py`, `table10.txt`); not committed.
- Step times: 15:40-17:15 UTC (fcs10); the workspace's `.integration` was a symlink to the main tree's, removed before finishing.


# fcs11b: the gameplay check after aif1 / dcf1 / aif2 / tbd9 / rqa3 (AI funcResult carry, refused selection, AI last-move record, Speed Boost behind both weather ticks, Mach Punch vs ONIX / RATTATA), 2026-12-18

Eleventh gameplay check on fresh synthetic games (a restart of fcs11, whose first attempt was killed by the account limit after 2 identical verdicts; nothing of it is reused). Engine commit **7bd299e36**, exported to a clean tree for the run (`GAME=.../fcs11b/game/workspace`). Since fcs10 (6f4c01035) the engine gained aif1 (the AI's funcResult survives into CheckViability: a stale 3 = HAIL for a Steel / Ground / Rock Fly / Dig user vs a Speed Boost target), dcf1 (a refused move selection sets gCurrentMove; ActionFinished clears the last-landed move, i.e. the Magic Coat bounce), aif2 (the AI records the player's last move only on turns that run the move chooser, not on AI switch / Encore / Struggle turns), tbd9 (a Speed Boost print behind BOTH battlers' weather ticks lands 153 rows after the last hit animation) and rqa3 Scene ON (Mach Punch vs an ONIX / RATTATA target, RATTATA / ONIX idle rest).

- Run: `tools/frame-catcher/run.sh` with `JOBS=2 KEEP=0 nice -n 10`, four batches (7 + 9 + 2 + 2 traces). 20 traces: 11 Scene OFF, 9 Scene ON; winning-swap 15, coverage-fight 3, full 2; `--start-streak` 0 (15), 14 (4: t23650 off / on, t23691 off, t23693 on), 28 (1: t23756 on). Battles 2..5 played (`--battles` 3..7 asked; the games end at the first loss or the 110,000-frame cap).
- Menus compared: **2,400 action menus** in 20 traces (party, moves, PP, items, status, stat stages at every menu; the RNG at every menu except each battle's first, 2,225 compared and 175 driver-set).
- Seed selection: `--scan-only --seeds` over about 1,320 seeds with new scan columns (below): AI switches (`withdrew`), Encore text, Magic Coat text, Speed Boost behind one / both weather ticks (`tick1` / `tick2`), Fly/Dig SGR users vs Speed Boost (`aif1`, `sgrFly`), Mach Punch vs ONIX / RATTATA (`machOnix`). Scan results: `scan/*.txt` (not committed).
- Tool change (the only code touched, committed in 755d73130): `tools/frame-catcher/scanLines.mjs` gained the columns `withdrew encoreTxt coat tick1 tick2 machOnix` and the held-set columns `encore magicCoat protect batonPass sgrFly aif1 sandHail`; `tests/frameCatcherScanLine.test.ts` pins them (4 frame-catcher test files, 26 tests, ran green; the full suite / `npm test` / build were not run by instruction).

## Traces and verdicts

Every verdict: **gameplay identical, sound differences 0**.

| trace | seed | scene | policy | start streak | outcomes | engine / ROM frames | menus (RNG compared) | sound diffs | verdict | why chosen |
|---|---|---|---|---|---|---|---|---|---|---|
| t23027-off-ws-s0 | 23027 | OFF | winning-swap | 0 | w w w w w | 65,811 / 68,860 | 164 (153 RNG compared) | 0 | identical | AI switch x1 + Encore text x2, foe Fly/Dig SGR user, both weathers |
| t23035-off-ws-s0 | 23035 | OFF | winning-swap | 0 | w w w w w | 66,906 / 69,332 | 118 (108 RNG compared) | 0 | identical | AI switch x2, Magic Coat text x1 |
| t23082-off-ws-s0 | 23082 | OFF | winning-swap | 0 | w w w w w | 59,368 / 61,480 | 131 (124 RNG compared) | 0 | identical | Speed Boost both sides, sandstorm/hail, aif1 foe Fly/Dig SGR vs Speed Boost, Magic Coat set |
| t23082-on-ws-s0 | 23082 | ON | winning-swap | 0 | w w w w l | 85,100 / 87,480 | 148 (142 RNG compared) | 0 | identical | Speed Boost both sides, sandstorm/hail, aif1 foe Fly/Dig SGR vs Speed Boost, Magic Coat set |
| t23193-off-ws-s0 | 23193 | OFF | winning-swap | 0 | w w w w w | 48,262 / 50,534 | 68 (61 RNG compared) | 0 | identical | AI switch x2, foe Baton Pass, SGR Fly/Dig both |
| t23204-off-ws-s0 | 23204 | OFF | winning-swap | 0 | w w w w w | 59,878 / 62,085 | 121 (108 RNG compared) | 0 | identical | tbd9 shape (tick2=1: Speed Boost behind both weather ticks), Speed Boost player under hail |
| t23204-on-ws-s0 | 23204 | ON | winning-swap | 0 | w w w w w | 77,600 / 80,126 | 123 (111 RNG compared) | 0 | identical | tbd9 shape (tick2=1: Speed Boost behind both weather ticks), Speed Boost player under hail |
| t23006-on-ws-s0 | 23006 | ON | winning-swap | 0 | w w w w w | 79,354 / 81,684 | 132 (120 RNG compared) | 0 | identical | ON Speed Boost both + 3 single-tick Speed Boost prints (tbd8), sandstorm+hail, player Fly/Dig SGR |
| t23413-off-full-s0 | 23413 | OFF | full | 0 | w w l | 57,524 / 60,099 | 132 (127 RNG compared) | 0 | identical | Encore text x2, foe Magic Coat set, foe Encore |
| t23650-off-ws-s14 | 23650 | OFF | winning-swap | 14 | w w w w l | 51,708 / 54,581 | 105 (94 RNG compared) | 0 | identical | AI switch, Encore, Baton Pass both, Speed Boost player |
| t23691-off-ws-s14 | 23691 | OFF | winning-swap | 14 | w w w w w | 71,936 / 75,104 | 139 (128 RNG compared) | 0 | identical | AI switch x2, streak 14 |
| t23693-on-ws-s14 | 23693 | ON | winning-swap | 14 | w w w w l | 70,219 / 72,336 | 85 (77 RNG compared) | 0 | identical | AI switch x2, Encore, Baton Pass player, Speed Boost player, streak 14 |
| t23756-on-ws-s28 | 23756 | ON | winning-swap | 28 | w w w l | 53,225 / 55,323 | 72 (68 RNG compared) | 0 | identical | AI switch x2, Encore (player), streak 28 |
| t23842-off-cf-s0 | 23842 | OFF | coverage-fight | 0 | w w | 57,841 / 60,616 | 177 (169 RNG compared) | 0 | identical | Encore text x5, player Encore, Speed Boost under sandstorm/hail (cf policy) |
| t23858-on-cf-s0 | 23858 | ON | coverage-fight | 0 | w w l | 86,920 / 89,419 | 171 (164 RNG compared) | 0 | identical | Magic Coat text x9 (player Magic Coat + Baton Pass) |
| t23861-off-cf-s0 | 23861 | OFF | coverage-fight | 0 | w w w w l | 79,141 / 82,053 | 168 (158 RNG compared) | 0 | identical | aif1 foe Fly/Dig SGR user + Speed Boost player, Magic Coat, Speed Boost + weather |
| t24508-off-ws-s0 | 24508 | OFF | winning-swap | 0 | w w w w w | 51,364 / 53,633 | 98 (84 RNG compared) | 0 | identical | tbd9 + tick1 x2 (Speed Boost behind weather ticks), Encore both, Magic Coat player, aif1 foe |
| t24508-on-ws-s0 | 24508 | ON | winning-swap | 0 | w w w w w | 67,469 / 69,708 | 104 (98 RNG compared) | 0 | identical | tbd9 + tick1 x2 (Speed Boost behind weather ticks), Encore both, Magic Coat player, aif1 foe |
| t23413-on-full-s0 | 23413 | ON | full | 0 | l | 18,847 / 19,540 | 33 (31 RNG compared) | 0 | identical | Encore text x2, foe Magic Coat set, foe Encore |
| t23650-on-ws-s14 | 23650 | ON | winning-swap | 14 | w w w w l | 64,411 / 67,076 | 111 (100 RNG compared) | 0 | identical | AI switch, Encore, Baton Pass both, Speed Boost player |


## What the 20 games played

- **AI switches (a foe trainer's "X withdrew Y!"): 9** in the 20 compared games (t23027 1, t23035 2, t23193 1, t23650 off 1 / on 1, t23691 1, t23693 1, t23756 1; counted from the compared game text with `stats11b.py`). The scan column and the trace logs (`lines.txt`) list 13 `withdrew` lines for the same traces (t23193, t23691, t23693, t23756 show 2 where the compared game has 1; e.g. t23193 logs the same BEAUTIFLY -> MASQUERAIN withdraw at frames 37140 and 37941, which I did not classify), so 9 is the number verified against the catcher's texts. Every one was followed by an identical menu (party, PP, stages and RNG). **Encore: 11 Encore sets** (t23413 off 2 / on 1, t23650 off 1 / on 1, t23693 1, t23027 1, t23842 4; 4 on the foe AI, all in t23842; 8 ended); no desync after any, including the first turn after the AI was Encore-locked (aif2: the AI's last-move record skipped on the Encore turn; the next chooser turn's move choice matched the ROM).
- Magic Coat set 9 (1 bounce on a damaging move, t23858 ON, st87), Baton Pass 8 (no refused selection isolated; the dcf1 shape needs a Baton Pass with no party member left), Struggle 0.
- Speed Boost prints 121 (menus with a Speed Boost mon in play: 429); aif1 shape: **36 menus** with a foe Pupitar / Vibrava (Fly / Dig, SGR type) against a Speed Boost player (23 in OFF, 13 in ON), every move choice the ROM's.
- Weather: sandstorm and hail in both scenes; single-tick Speed Boost behind own weather tick (tbd8) 7 turns; both-tick (tbd9) 4 turns.

### tbd9 / tbd8 sound rows (the fcs10 gap)

| shape | turn | engine frames vs ROM | weather SE -> stat SE (last gap) | game gap |
|---|---|---|---|---|
| tbd9, hail (OFF) | t23204 st231 (YANMA, "Hail continues to fall. / YANMA is pelted by HAIL! / Foe GLOOM is pelted by HAIL! / YANMA's SPEED BOOST...") | 1083 / 1092 (d +9; a KO and send-out earlier in the stretch) | SE_EFFECTIVE -> SE_M_STAT_INCREASE | **-1** |
| tbd9, hail (ON) | t23204 st243 | 1344 / 1348 (d +4) | same | **-1** |
| tbd9, sandstorm (OFF) | t24508 st127 (BEAUTIFLY send-out, "The sandstorm rages. / YANMA is buffeted / Foe BEAUTIFLY is buffeted") | 1089 / 1096 (d +7) | same | **-1** |
| tbd9, sandstorm (ON) | t24508 st141 | 1417 / 1422 (d +5) | same | **-1** |
| tbd8 (single tick), sandstorm | t24508 off st113 / st121; on st133 / st139 | d -5, -5; -5, -6 | same | -1 in all 4 |

The fcs10 "ROM +24 on the stat SE" (hail, ON, both ticks) is gone: all 4 tbd9 turns end with the stat SE at -1, in both scenes and both weathers. The stretch totals' +4..+9 are KO / send-out stretches (known classes), not the Speed Boost gap. The other Speed Boost stretches (`turns11.py sb`, 68 in the first 7 games and the same shapes after) have the stat SE within -15..+10 frames of the ROM; +5..+10 only where a KO is in the stretch, as in fcs9 / fcs10.

## Findings

- **Gameplay: no difference.** 20 / 20 traces identical at all 2,400 action menus, including every AI switch, Encore, Magic Coat, Baton Pass and Speed Boost / weather shape above, with `--start-streak` 14 and 28 (the 4 / 5 / 9 "ROM party records unreadable at a menu" in t23650, t23691, t23693, t23756 are the known checksum-read artifact; their species / item / moves / PP skipped at those menus only, the other fields compared).
- **Sound differences: 0 in 20 runs.** Sound gaps within 1 frame: 78.6 % .. 95.5 % per run (mean 89.6 %); OFF runs 78.6-89.8 %, ON 90.9-95.5 %.
- **tbd9 verified** (table above): -1 on the stat SE in all 4 turns.
- **Open presentation observation (no press, no RNG, no sound; localized, not fixed, `src/` untouched): ON, a Dig-ed player mon is drawn during the weather-tick text.** t23006-on-ws-s0 picture diffs #1 (ROM only, x43 y45 70x67) and #2 (ours only, x36 y45 65x67): battle 1 (3 stretches, battle 5 once), first at ours frame 7443 / ROM 7550, worst ours 7501 vs ROM 7594-7595. After the player's RHYHORN "dug a hole!" (Dig charge turn) the ROM hides RHYHORN's back sprite on the "Hail continues to fall." text (the underground mon is not drawn); ours keeps RHYHORN's back sprite on screen for that text (images `catcher2/t23006-on-ws-s0/images/d01-rom-7594.png`, `d02-ours-7501.png`). Not listed in the earlier fcs / hpd / tbd docs as a known class (those cover the charge-turn text and the Dig move itself, not the weather tick text after it); a candidate for a Scene ON presentation step. All other ON diffs are the known classes (Perish / KO stretches d about +301, Magic Coat bounce last gap +5 in t23858 st87, the swap-screen fades).
- **Not covered:** (1) rqa3 Mach Punch vs an ONIX / RATTATA target: `machOnix` was 0 in all ~1,320 scanned seeds, so no trace plays it; (2) the dcf1 refused-selection shape (a plain switch after a refused Baton Pass carrying stat stages) was not isolated: no scan column says that a Baton Pass is refused; (3) the rqa3 RATTATA / ONIX idle-rest bodies are only covered where the games happened to show them (none flagged).

PAPERCUT: the scan columns for `machOnix` and a refused Baton Pass cannot find seeds (0 of ~1,320), so a trace with those shapes needs a purpose-built hand trace, not `--scan-only`; and `table11b.py` / `stats11b.py` / `turns11.py` stay scratch outside the repo.

## Evidence (fcs11b)

- `.integration/evidence/fcs11b/`: `traces/` (20 traces, json + lines.txt), `catcher/`, `catcher2/`, `catcher3/`, `catcher4/` (reports, summary.md, per trace gameplay.json / findings.json / timelines; KEEP=0, frame stores deleted), `scan/`, `game/` (the 7bd299e36 export), `run1.log`..`run4.log`, helpers (`mk.sh`, `stats11b.py`, `turns11.py`, `sbsum.py`, `table11b.py`); not committed.
- Step times: 13:32-15:10 UTC (fcs11b); the workspace's `.integration` was a symlink to the main tree's, removed before finishing.
