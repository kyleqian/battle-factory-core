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


# fcs12: the gameplay and sound check after rhd5 / dcf3 / snd4 / snd5 / dgh1 / dgh2 / rsp11 / rqa3, 2026-12-18

Twelfth gameplay check on fresh synthetic games, main / ts lane, Battle Scene OFF contract (Scene ON traces added as the picture / sound comparison). Engine commit **a72fd347fdf40a053aee9f4a576bdeb4460f9c6e**, exported to a clean tree for the run (`GAME=.../fcs12/game/workspace`). Since fcs11b (7bd299e36) the engine gained rhd5, dcf3, snd4, snd5, dgh1 / dgh2, rsp11 and rqa3; this check plays 16 new traces on the result. Beside this worker ran dgh3, snd6 and the supervisor's night round hunt; `src/` and the shared docs were not touched.

- Run: `tools/frame-catcher/run.sh` with `JOBS=2 KEEP=0 nice -n 10`; `df -BG --output=avail /` read before each batch (55 GB free, no stop). 16 traces: 8 Scene OFF, 8 Scene ON; winning-swap 13, coverage-fight 2, full 1; `--start-streak` 14 (6), 21 (6), 28 (2), 0 (2), so 14 traces start at 14 or more (the brief asked for at least 6, and 2 at 28). The games end at the first loss or the 110,000-frame cap: 83 battles played (5 lost, in t26120, t26175 on, t26220, t26425, t26481).
- Menus compared: **1,909 action menus** in 16 traces (party, moves, PP, items, status, stat stages at every menu; the RNG at every menu except each battle's first: 1,761 compared, 148 driver-set).
- Seed selection: `--scan-only --seeds` over the seed ranges in `scan/*.txt` (one file per policy and start streak; not committed), picking for King's Rock holders, Future Sight / Doom Desire users, Static / Flame Body / Effect Spore / Poison Point holders, Solar Beam users, Dig / Fly / Bounce / Dive users, Aromatherapy users, and Protect / Detect users. The scan columns are predictions from the scan's own run; the counts in "What the 16 games played" are from the compared game text and are the ones that count (several predicted shapes did not show up).
- Tool change: none. Nothing under `src/`, `tools/` or the shared docs was edited; only this section was added.

## Traces and verdicts

Every verdict: **gameplay identical** (16 of 16, no desync). Sound diffs 5 in total, classified below. Picture diffs column: ranked diffs (+ small ones).

| trace | seed | scene | policy | start streak | outcomes | engine / ROM frames | menus (RNG compared) | picture diffs | sound diffs | verdict | why chosen |
|---|---|---|---|---|---|---|---|---|---|---|---|
| t26118-off-ws-s14 | 26118 | OFF | winning-swap | 14 | w w w w w | 57,792 / 60,582 | 125 (118 RNG compared) | 133 (+66) | 0 | identical | scan: King's Rock both, Protect both, contact-ability holder foe, Solar Beam foe, Dig / Fly / Bounce / Dive foe, 1 AI switch |
| t26120-on-ws-s21 | 26120 | ON | winning-swap | 21 | w w w l | 67,504 / 69,396 | 87 (81 RNG compared) | 179 (+188) | 0 | identical | scan: Future Sight hit, contact-ability holders both, Aromatherapy foe |
| t26123-on-ws-s14 | 26123 | ON | winning-swap | 14 | w w w | 110,000 / 113,436 | 177 (165 RNG compared) | 2412 (+2204) | 0 | identical | scan: King's Rock foe, Dive / Fly user foe, Solar Beam both, Protect both, contact holders both, poison foe, 1 AI switch |
| t26125-off-ws-s14 | 26125 | OFF | winning-swap | 14 | w w w w w | 54,363 / 56,553 | 88 (79 RNG compared) | 150 (+88) | 0 | identical | scan: King's Rock both, Protect both, Solar Beam both, Dig / Fly / Bounce / Dive user player, contact holder player |
| t26148-off-ws-s21 | 26148 | OFF | winning-swap | 21 | w w w w w | 75,034 / 77,974 | 153 (142 RNG compared) | 204 (+172) | 0 | identical | scan: Future Sight hit, King's Rock foe, Protect both, contact holders both, 1 AI switch |
| t26169-on-ws-s14 | 26169 | ON | winning-swap | 14 | w w w w w | 89,523 / 92,138 | 137 (128 RNG compared) | 384 (+94) | 0 | identical | scan: King's Rock foe, Dive / Fly user foe, Solar Beam both, Protect foe, contact holders both, poison foe |
| t26173-on-ws-s21 | 26173 | ON | winning-swap | 21 | w w w w w | 79,008 / 81,901 | 127 (113 RNG compared) | 206 (+74) | 2 | identical | scan: Future Sight hit, King's Rock foe, Protect both, contact holder foe, 2 AI switches |
| t26175-off-ws-s21 | 26175 | OFF | winning-swap | 21 | w w w w w | 54,134 / 56,616 | 99 (86 RNG compared) | 186 (+98) | 0 | identical | scan: Future Sight hit, Solar Beam both, contact holders both, Protect foe, Aromatherapy player |
| t26175-on-ws-s21 | 26175 | ON | winning-swap | 21 | w w w l | 64,254 / 66,360 | 102 (95 RNG compared) | 191 (+113) | 1 | identical | same seed in Scene ON (the OFF / ON pair) |
| t26220-off-ws-s28 | 26220 | OFF | winning-swap | 28 | w w w l | 42,768 / 44,559 | 80 (74 RNG compared) | 110 (+41) | 0 | identical | scan: start-streak 28 (next AI tier), Future Sight hit, Dig / Fly / Bounce / Dive user player, contact holder player, 1 AI switch |
| t26222-on-ws-s28 | 26222 | ON | winning-swap | 28 | w w w w w | 91,666 / 94,316 | 131 (122 RNG compared) | 1208 (+950) | 1 | identical | scan: start-streak 28, King's Rock both, Dig / Fly / Bounce / Dive user foe, Protect both, contact holders both |
| t26320-off-ws-s0 | 26320 | OFF | winning-swap | 0 | w w w w w | 54,577 / 57,223 | 122 (113 RNG compared) | 114 (+46) | 0 | identical | scan: Future Sight hit, Dig / Fly / Bounce / Dive user foe, poison both, Protect both, contact holders both, 2 AI switches |
| t26325-on-ws-s0 | 26325 | ON | winning-swap | 0 | w w w w w | 69,320 / 71,360 | 128 (116 RNG compared) | 137 (+53) | 0 | identical | scan: Future Sight hit, Dig / Fly / Bounce / Dive users both, Protect both, contact holder player |
| t26425-on-cf-s14 | 26425 | ON | coverage-fight | 14 | w l | 32,089 / 33,271 | 59 (57 RNG compared) | 1167 (+1094) | 1 | identical | scan: King's Rock foe, Dive / Fly user foe, Solar Beam player, Protect foe (a short game: lost battle 2) |
| t26447-off-cf-s14 | 26447 | OFF | coverage-fight | 14 | w w w w w | 73,153 / 75,786 | 160 (145 RNG compared) | 81 (+75) | 0 | identical | scan: Solar Beam foe, Protect both, Dig / Fly / Bounce / Dive user foe, contact holders both |
| t26481-off-full-s21 | 26481 | OFF | full | 21 | w w w w l | 77,848 / 80,150 | 134 (127 RNG compared) | 149 (+118) | 0 | identical | scan: Future Sight hit, Protect foe (no King's Rock in the scan; 1 flinch came up anyway) |

Gameplay unreadable-record notes: the "ROM party records unreadable at a menu" artifact (a checksum read) shows in 14 of 16 traces (all but t26320 / t26325, 0 each); species / item / moves / PP are skipped at those menus only.

## What the 16 games played

Counts from the compared game text of the 16 games (`stats12.py`, scratch in the evidence tree):

- King's Rock held (menus with a holder in play): 127 menus (58 with a foe holder, 75 with a player holder; t26118 78, t26169 17, t26222 12, t26125 9, t26123 5, t26148 3, t26173 3). Flinch messages: 5 (t26148 1, t26169 3, t26481 1).
- Future Sight / Doom Desire: 18 set, 14 landed (t26320 5 / 4, t26325 3 / 1, t26148 2 / 2, t26173 2 / 2, t26175 off 2 / 1, t26220 2 / 2, t26120 1 / 1, t26481 1 / 1).
- Static / Flame Body / Effect Spore / Poison Point triggers: 12 (3 of them after a faint: t26175 off 1, t26222 2).
- Solar Beam: 32 charges, 29 uses (t26123 18 / 15, t26169 8 / 7, t26175 off 3 / 4, t26425 2 / 3, t26125 1 / 0).
- Dig 37 (t26123 17, t26447 8, t26125 4, t26169 4, t26222 2, t26325 2), Fly 2 (t26222), Bounce 5 (t26320 4, t26220 1), Dive 8 (t26169 6, t26123 2).
- Aromatherapy: **0** in the games (the scan flagged t26120 and t26175 as holders, but no game used it). Lock-On: 0.
- Protect / Detect: 56 uses, 94 "protected itself" lines (t26447 14 uses, t26118 8, t26123 7, t26125 7, t26148 7, t26169 3, t26320 3, t26481 3, t26173 2, t26222 2).
- AI switches ("withdrew"): 7.

## Findings

- **Gameplay: no difference.** 16 / 16 traces identical at all 1,909 action menus, in both scenes, at start streaks 0, 14, 21 and 28 (the 28 traces are the next AI tier after rhd5's mask 1).
- **New Scene ON picture class (not in the fcs / dgh docs): the Solar Beam attack animation ends with a fade to black in the ROM, and ours cuts straight back to the battle background.** t26123-on-ws-s14 (TROPIUS Solar Beam vs PLUSLE): the ROM shows the yellow sun backdrop up to ROM frame 24828, darkens it at 24836-24844, is black at 24852, brightens through grey at 24860 and shows the normal arena from 24868 (about 40 frames from the last yellow frame). Ours shows the yellow backdrop up to engine frame 23941 and the normal arena at 23942, with no dark frames. Gameplay, sound and the text are the same; only the end-of-animation backdrop fade differs. Contact sheets (ROM frames 24780-24900, the fade is in `solar-rom.png`; ours 23936-23946 in `solar-ours3.png`): `.integration/evidence/fcs12/peek/solar-rom.png`, `solar-rom2.png`, `solar-rom3.png`, `solar-ours3.png`; the frame stores are in `peek/t26123-on/{engine,rom}`. Localized, not fixed (`src/` untouched).
- **Sound differences: 5 in 16 runs** (all Scene ON; the 8 OFF runs have 0):
  - t26173-on, st237 / st238: a `duck MUS_VS_TRAINER` is in the ROM's stretch 237 (ROM frame 70928) and in ours in stretch 238 (engine frame 68539): the same duck, one stretch over, at the KO-stretch boundary (the known KO stretch class). 2 diffs, one in each direction.
  - t26175-on, st159 (swap.yesno) and t26425-on, st7 (draft.yesno): the ROM logs a `stop` (SE_EXIT / SE_SELECT) that is a no-op (`noop`, an m4aMPlayAllStop with nothing playing). Comparator artifact, not audible. 2 diffs.
  - **t26222-on-ws-s28, st69 (battle 1, battle.fight, ROM frame 21488): the ROM stops SE_SUPER_EFFECTIVE (SE 14) with a `stop` event via IsBattleSEPlaying before it starts SE 171 (SE_M_DRAGON_RAGE); ours lets the super-effective SE run on.** This is the one candidate audible difference (the effect SE is cut short in the ROM). Localized from the sound logs only; the engine path was not read for the cause, and nothing was fixed.
- **Picture diffs, the top-ranked ones viewed for a new class** (images under `.integration/evidence/fcs12/catcher/<trace>/images/`): t26325-on d01 / d02 (HAUNTER Shadow Punch, a ROM-only and an ours-only pair at the same box x105 y14 91x54, 16 frames: the same ghost-trail animation at opposite phases; timing class); t26320-off d01 (ours still shows "took the FUTURE SIGHT attack!" and the player HP box where the ROM is already at "TOGETIC fainted!": the Future Sight / KO stretch timing class); t26481-off-full-s21 d04 (MAROWAK "come back!" recall, the shrink at a different phase in the two runs; timing); t26222-on-ws-s28 d08 (draft swap screen, the cursor / ball fade; the known swap-screen fade class). Also seen in the other top diffs: HP box, last-menu cut (x120 y113), idle sprite phase, KO faint. None of these is a new class; the Solar Beam fade above is the only one.
- **Not covered:** (1) Aromatherapy 0 and Lock-On 0 in the played games; (2) Pokerus cannot be counted from the game text; (3) Protect / Detect past 4 consecutive uses only where the games happened to show it (t26447 14 uses over 6 battles, not isolated as a chain); (4) the lower-ranked picture diffs were not each opened; only the top ranks of some traces and the classes above.

PAPERCUT: the scan columns predict shapes the played game does not always reach (Aromatherapy and Lock-On were scanned but never played; King's Rock / Solar Beam counts came out different), so the per-seed column is only a hint and the "what the games played" counts need a stats script over the compared text (`stats12.py`, scratch, not in the repo).

## Evidence (fcs12)

- `.integration/evidence/fcs12/`: `traces/` (16 traces, json + lines.txt + mk.log), `catcher/` (per trace report.md, gameplay.json, findings.json, states.json, timelines, images; `summary.md`; KEEP=0, frame stores deleted), `scan/`, `game/` (the a72fd347f export), `peek/` (Solar Beam contact sheets and frame stores), `run1.log`, `stats12.py`; not committed.
- Step time: about 22:30-23:55 UTC (fcs12), inside the 130-minute cap.


# fcs13: the gameplay and sound check after rpa3 / rpa3d / rpa1 / rpa1b / slb2 / rsp12, 2026-12-19

Thirteenth gameplay check on fresh synthetic games, integration lane. Engine commit **5455f21cf** (tree `2d8e5e83a672e4847d81a89643a589123d37b3b9`), exported to a clean tree for the run (`GAME=.../fcs13/game/workspace`). Since fcs12 (a72fd347f) the engine gained rpa3 / rpa3d (battle starts from the live RNG, CATCHER_RNG2), rpa1 / rpa1b (rental-screen key lag), slb2 (Solar Beam Scene ON head fade) and rsp12 (speed only); this check plays 14 new traces on the result. Beside this worker ran rpa4b (side worktree, ROM jobs); `src/` and the shared docs were not touched.

- Run: `tools/frame-catcher/run.sh` with `GAME=`, `JOBS=2 KEEP=0 nice -n 10`; `df -BG --output=avail /` read before each batch (50 GB free at the end, no stop). 14 traces: 7 Scene OFF, 7 Scene ON; winning-swap 10, coverage-fight 2, full 2; `--start-streak` 14 (6), 21 (4), 28 (2), 0 (2), so 12 traces start at 14 or more (the brief asked for at least 4, and 2 at 28). Each trace plays 5 battles (`--battles 5 --max-frames 80000`) or stops at the first loss: **60 battles played, 55 won, 5 lost** (t27111, t27319, t27600, t27827, t27947 each lost their last battle). The first set of 7-battle, 110,000-frame traces would have run about 85 minutes at JOBS=2 and was remade at 5 / 80,000 (the run took about 47 minutes).
- Menus compared: **1,380 action menus** in 14 traces (party, moves, PP, items, status, stat stages at every menu; the RNG at every menu except each battle's first: 1,259 compared, 121 driver-set).
- Seed selection: `--scan-only --seeds` over 12 ranges of 60 seeds (27000-28159, one range per policy / streak / draft mode, `scan/*.txt`, not committed), picking for Solar Beam users (the slb2 fade), AI switches, King's Rock holders, Future Sight, Protect, Speed Boost, weather. As in fcs12 the scan columns are only a prediction; the counts in "What the 14 games played" are from the compared game text.
- **Draft key holds and repeats ("say how").** The trace maker cannot hold or fast-repeat a draft key by itself: its player presses 1-frame taps with an idle gap of 1..6 frames (`Rng.gap`), and after an A press it idles at least one frame. For the rpa1 / rpa1b key-lag check the 14 traces were made with a **scratch patch to the exported copy's `tools/soak/randomRoundSoakDriver.ts`** (draft `cursor` branch, switched by the environment variable `FCS13_DRAFT`, not in the repo): `hold` keeps the LEFT / RIGHT direction held on every frame until the cursor reaches the next target (10 traces), `fast` re-presses it with a gap of 1 frame (4 traces: t27423, t27518, t27704, t28046), unset is the normal gap 1..6. The engine therefore sees real held keys (key repeat, and the wide-print lag after each move). **The ROM does not**: `plan.py`'s Driver replays the engine's accepted press effects on the ROM as 4-frame taps with steering, never as holds, so the rpa1b lag rule is checked only through its outcome (draft result, rentals, party, RNG at the first menu, all identical) and not by a ROM-side held key. See Not covered.
- Tool change: none in the repo. Nothing under `src/`, `tools/` or the shared docs was edited; only this section was added.

## Traces and verdicts

Every verdict: **gameplay identical** (14 of 14, no desync, no driver stop; every run stopped on `battles`, `round-over` or `max-frames`). Sound diffs 10 rows in total (all non-game, classified below). Picture diffs column: ranked diffs.

| trace | seed | scene | policy | start streak | draft keys | outcomes | engine / ROM frames | menus (RNG compared) | picture diffs | sound diffs | verdict | why chosen |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| t27016-off-ws-s0-hold | 27016 | OFF | winning-swap | 0 | hold | w w w w w | 55,863 / 58,207 | 106 (93 RNG compared) | 178 | 0 | identical | scan: AI switch, Speed Boost, weather, start streak 0; draft held |
| t27111-off-ws-s14-hold | 27111 | OFF | winning-swap | 14 | hold | w w w w l | 65,855 / 68,667 | 141 (121 RNG compared) | 164 | 1 | identical | scan: Solar Beam both, 2 AI switches, King's Rock player; draft held |
| t27117-off-ws-s14-hold | 27117 | OFF | winning-swap | 14 | hold | w w w w w | 42,383 / 45,588 | 85 (78 RNG compared) | 158 | 0 | identical | scan: Solar Beam both, King's Rock foe; draft held |
| t27127-off-ws-s14-hold | 27127 | OFF | winning-swap | 14 | hold | w w w w w | 41,149 / 42,575 | 53 (46 RNG compared) | 180 | 1 | identical | scan: Solar Beam both, Speed Boost; draft held |
| t27206-on-ws-s14-hold | 27206 | ON | winning-swap | 14 | hold | w w w | 80,000 / 83,064 | 138 (125 RNG compared) | 1121 | 1 | identical | scan: Solar Beam both, King's Rock player, Protect both; draft held |
| t27305-on-ws-s21-hold | 27305 | ON | winning-swap | 21 | hold | w w w w w | 59,166 / 60,692 | 84 (74 RNG compared) | 393 | 1 | identical | scan: Solar Beam foe, AI switch, King's Rock foe, Protect; draft held |
| t27319-on-ws-s21-hold | 27319 | ON | winning-swap | 21 | hold | w w w l | 48,400 / 49,737 | 64 (60 RNG compared) | 164 | 1 | identical | scan: Solar Beam both, AI switch; draft held |
| t27423-off-ws-s28-fast | 27423 | OFF | winning-swap | 28 | fast | w w w w w | 59,874 / 62,822 | 109 (100 RNG compared) | 134 | 2 | identical | scan: start-streak 28, Solar Beam foe, 2 AI switches; fast-repeat draft |
| t27518-on-cf-s21-fast | 27518 | ON | coverage-fight | 21 | fast | w w w w w | 75,947 / 77,814 | 126 (120 RNG compared) | 117 | 0 | identical | scan: Solar Beam foe, King's Rock foe, Future Sight hit; fast-repeat draft |
| t27600-on-ws-s28-hold | 27600 | ON | winning-swap | 28 | hold | w w l | 31,423 / 32,764 | 31 (28 RNG compared) | 126 | 1 | identical | scan: start-streak 28, Solar Beam foe, 2 AI switches, King's Rock player; draft held |
| t27704-on-full-s14-fast | 27704 | ON | full | 14 | fast | w w w | 80,000 / 82,383 | 117 (113 RNG compared) | 163 | 0 | identical | scan: AI switch, King's Rock foe, hide player; fast-repeat draft (not 27714, which crashes the engine: see Findings) |
| t27827-off-full-s21-hold | 27827 | OFF | full | 21 | hold | w w l | 32,663 / 33,695 | 61 (58 RNG compared) | 80 | 1 | identical | scan: King's Rock player, Future Sight hit; draft held |
| t27947-off-cf-s14-hold | 27947 | OFF | coverage-fight | 14 | hold | w w w l | 55,337 / 57,975 | 127 (116 RNG compared) | 92 | 1 | identical | scan: Solar Beam foe, 2 AI switches, King's Rock foe; draft held |
| t28046-on-ws-s0-fast | 28046 | ON | winning-swap | 0 | fast | w w w w w | 73,573 / 75,878 | 138 (127 RNG compared) | 286 | 0 | identical | scan: 2 AI switches, weather foe, Protect both; fast-repeat draft |

"Unreadable-record" notes: the "ROM party records unreadable at a menu" artifact shows in 12 of 14 traces (all but t27016 and t28046, 0 each; 1 to 13 menus per trace); species / item / moves / PP are skipped at those menus only.

Sound timing (`timing.py`): sound-to-sound gaps within 1 frame in 82.4% to 94.3% of gaps per trace (lowest t27947, highest t28046).

## What the 14 games played

Counts from the compared game text (`stats13c.py`, a copy of fcs12's `stats12.py`, scratch in the evidence tree; the weather lines are text-pattern counts and approximate):

- King's Rock held (menus with a holder in play): 69 menus (42 with a foe holder, 27 with a player holder; t27518 23, t27827 20, t27947 9, t27319 5, t27600 5, t27305 3, t27117 2, t27206 2). Flinch messages: 7 (t27111 3, t27518 3, t27305 1).
- Future Sight / Doom Desire: 4 set, 2 landed (t27518 1 / 1, t27827 1 / 1, t27319 1 / 0, t27423 1 / 0).
- Static / Flame Body / Effect Spore / Poison Point triggers: 7 (4 after a faint: t27518 1, t27827 1, t27947 2).
- **Solar Beam: 35 charges, 30 uses** (t27206 12 / 10, t27111 6 / 6, t27127 6 / 4, t27319 4 / 3, t27518 3 / 1, t27117 2 / 1, t27947 2 / 5). The Scene ON Solar Beam stretches (t27206, t27319, t27518) are checked in Findings.
- Dig 6 (t27305 2, t27518 2, t27704 2), Fly 4 (t27016), Bounce 0, Dive 2 (t28046).
- Aromatherapy: **0**. Lock-On: **0** (neither was scanned for this round).
- Protect / Detect: 20 uses, 32 "protected itself" lines (t27600 6 uses, t27518 3, t28046 3, t27206 2, t27827 2, t27016 1, t27117 1, t27305 1, t27423 1).
- AI switches ("withdrew"): 12 (t27111 2, t28046 2, and 1 each in t27016, t27127, t27305, t27319, t27423, t27600, t27704, t27947). Player recalls ("come back!"): 10 (t27704 6, t27827 3, t27117 1).
- Speed Boost raises: 27 (t27016). Swap screens: 80 swap.pick stretches over 12 traces (t27518 and t27947 never reach a swap screen).
- Draft: all 14 drafts (14 x 6 rentals; the key holds and repeats above) ended on the same rentals, parties and RNG in both games.

## Findings

- **Gameplay: no difference.** 14 / 14 traces identical at all 1,380 action menus, in both scenes, at start streaks 0, 14, 21 and 28, with held and fast-repeated draft keys in the engine, after the rpa3 / rpa3d / rpa1 / rpa1b / slb2 / rsp12 changes. No desync, no driver stop.
- **Sound differences: 10 rows in 14 runs, none a game difference.**
  - **7 rows / 10 stretches, `draft.cursor`, `se SE_SELECT`, "the ROM plays, ours does not"** in the hold traces (t27111 st3; t27127 st3, st5; t27305 st3, st5; t27319 st5; t27600 st1, st3; t27827 st5; t27947 st1). Comparator merge, not a game difference: with a held key the engine plays the key-repeat move SE and the A press's SE on consecutive frames, and `compare.py` first moves the A press's SE back to the stretch's frame f-1 (`attribute_press_sounds`) and then `one_per_frame` merges two same-kind sounds on one frame, so the ROM (which was given taps) logs both and ours logs one. Checked for all 10 stretches. The fast-repeat and normal-gap drafts (4 + 0 traces) have **0** draft sound diffs.
  - t27206-on, st113 (`swap.yesno`, ROM frame 33153): the ROM logs an SE_SELECT that ours does not. A battle-intro text press the ROM took and ours ignored; the known press-through class, not a game difference.
  - t27423-off, st169 / st170 (battle 4): a `duck MUS_VS_TRAINER` in the ROM's stretch 169 (ROM frame 41594) and in ours in stretch 170 (engine frame 39742): the same duck, one stretch over, at the KO-stretch boundary (known KO stretch class). 2 rows, one in each direction.
  - The fcs12 audible candidate (SE_SUPER_EFFECTIVE cut by SE_M_DRAGON_RAGE) did not recur: 0 sound diffs of that shape.
- **Picture diffs: no new class.** slb2's fix holds: the fcs12 class (the ROM's Solar Beam attack animation ends with a fade to black, ours cut back to the arena) is **gone**. t27206-on has 10 Solar Beam stretches, t27319-on 3 and t27518-on 1; every diff in those stretches is timing, or a small content box of an already listed class (checked by `solar2.py`, scratch). Top-ranked diffs viewed (images under `.integration/evidence/fcs13/catcher/<trace>/images/`):
  - `t27518-on-cf-s21-fast/images/d01-ours-15046.png` (and d02-rom-15274.png): BRELOOM Mach Punch, the blue afterimage trail at a different phase in the two runs (box x170-205 y36-110): the ghost-trail animation phase class seen in fcs12 (Shadow Punch), timing.
  - `t27206-on-ws-s14-hold/images/d01-rom-23395.png`: the ROM is at "STANTLER fainted!" with the player HP box gone where ours is still at "Foe CRAWDAUNT used GUILLOTINE!" with the box at 11/137: the KO stretch timing class.
  - `t27947-off-cf-s14-hold/images/d01-rom-51379.png`: ROM "NOCTOWL fainted!" with the box gone, ours still shows the NOCTOWL back sprite and its PAR box: the same KO stretch timing class.
  - The remaining top ranks of the OFF traces (t27111, t27947) are small boxes at the HP bar / text edges in the known timing classes; the lower ranks were not each opened.
- **Latent engine exception, Scene ON `full` policy (not a ROM difference; found by the scan, not fixed, `src/` untouched):** `makeTrace.mjs --scan-only` at seed 27714 (`--scene on --policy full --start-streak 14`) throws `FactoryRoundOrchestratorError: retained locked action owner does not match the intervening command` from `beginCommandResolution` (`src/engine/factoryRoundBattleOrchestrator.ts:2361`, in the `retainedLockedActionPresentationOwner` check) at **engine frame 29674**, on an A press at the fight menu. State at the crash: the foe PARASECT in a Dig loop (Dig was retained), FURRET / BELLOSSOM alternating on the player side. Reproduced on 5455f21cf in the default, fast and hold draft modes (so it is not the scratch patch) and on the fcs12 engine a72fd347f at seed 27764, so it is **latent, not a regression of the last day's changes**. Scene OFF at the same seed does not crash. Unknown: the `full` policy browses menus, which the real player may not be able to reach in this state, so this may be a test-player-only path; the supervisor decides whether it is an issue. t27704 uses a seed that does not crash (it plays 3 battles to the 80,000-frame cap).
- **Not covered:** (1) the rpa3 / rpa3d battle-start RNG itself: the catcher sets `gRngValue` at each battle's first turn (121 driver-set menus), so those changes are invisible here (they need the oracle rolls, not this tool); (2) a ROM-side held key: the ROM driver replays presses as 4-frame taps, so rpa1b's key-lag timing is not seen on the ROM, only its outcome; (3) Aromatherapy, Lock-On and Bounce 0 in the played games; (4) rounds beyond 5 battles (t27206 and t27704 hit the 80,000-frame cap after 3 battles); (5) `full` in Scene ON past seed 27714's crash (one trace, t27704, a non-crashing seed); (6) the lower-ranked picture diffs were not each opened.

PAPERCUT: the trace maker has no way to hold or fast-repeat a key (1-frame taps, idle gap 1..6, at least 1 idle frame after A), and the ROM driver never holds one, so a key-lag rule like rpa1b can only be exercised on the engine side through a scratch patch to the exported driver (`FCS13_DRAFT`); a `--draft hold|fast` option in `makeTrace.mjs` plus a held-key mode in `plan.py` would make the check two-sided.

PAPERCUT: `scanLines.mjs` in the repo lacks the solar / hide / ... scan columns that the fcs12 scratch copy has (the export got fcs12's copy), and `table13b.py` / `stats13c.py` / `solar2.py` / `rank13.py` stay scratch outside the repo.

## Evidence (fcs13)

- `.integration/evidence/fcs13/`: `traces/` (14 traces, json + lines.txt + mk.log), `traces-long/` (the unused first 7-battle versions), `catcher/` (per trace report.md, gameplay.json, findings.json, states.json, states.texts.json, timelines, images; `summary.md`, `verdicts.txt`; KEEP=0, frame stores deleted), `scan/` (12 scan ranges), `game/` (the 5455f21cf export with the scratch `FCS13_DRAFT` patch and fcs12's scan columns), `run1.log`, helpers (`mk.sh`, `list.txt`, `table13b.py`, `stats13c.py`, `solar2.py`, `top.py`, `rank13.py`); not committed.
- Tested code: commit 5455f21cf, tree 2d8e5e83a672e4847d81a89643a589123d37b3b9 (the doc commit changes only this file).
- Step time: about 22:11-23:25 UTC (fcs13), inside the 130-minute cap.

## fcs14: L = A and the move-menu D-pad hold in whole games

Gameplay check of master after btn1 (L acts as A new and held, held L breaks D-pad repeat, a D-pad held > 59 ticks in the move menu acts as B; `docs/btn1-l-equals-a.md`), which btn1 only proved on short ROM windows. Tools and this section only, no `src/` change.

**Engine under test:** `git archive` of master HEAD 433b778fb8 (`.integration/evidence/fcs14/game`, GAME=).

**Trace options** (`tools/frame-catcher/makeTrace.mjs`, `PressMutator` in `traceFilters.mjs`; the mutator has its own mulberry32 stream, seeded by `--mutate-seed`, default 1, so the player's and the maker's RNG streams are untouched):
- `--l-for-a P`: on each A press (rising edge) with probability P, the whole press (every frame it is held) is L instead of A. All screens: draft, swap, battle menus, text advance.
- `--dpad-hold-move-menu P`: on each fresh D-pad press in the move menu (`battle.fight`, lifecycle phase `fight-menu`) with probability P, the direction is held 30..90 frames (uniform), then 2 forced idle frames. A hold that reaches 60 ticks closes the menu like B in the engine (the hold is cut when the menu closes); one of 30..59 does not. The engine drives the trace, so every press stays legal.
- Off (both 0, the default): output byte-identical to before (checked against the old maker on the same seeds, and pinned by `tests/frameCatcherFcs14.test.ts`, `tools/test/vt.sh` green: 8 tests, among them the `--l-for-a 1` run and the python `HeldDpadTest`).
- ROM driver (`plan.py`): it could only tap. A single D-pad run of more than 8 frames in the move menu is now a hold effect (`frames`, up to 150) that the driver holds for the engine's number of frames; a following menu-leave of the same hold is merged into it (`then`). New driver notes `hold-did-not-leave` (the ROM stayed in the menu after a hold that closed it in the engine) and `hold-no-effect`. L presses were already taps of the right key.
- The first muton batch showed a trace artifact, not a game difference: a mutator hold (LEFT 56 frames) ended and the player's UP followed with no idle frame; the engine's `dpadHoldFrames` kept counting (a change of direction without a release keeps the count, as in the ROM) and closed the menu, while the ROM driver always inserts a release frame between presses and reset the ROM counter. Fixed in the maker (2 forced idle frames after a hold, `RELEASE_FRAMES`) and the 6 ON traces were regenerated (old ones in `prefix/`; the two that were rerun, 29102 and 29103, were identical too).

**Traces** (all `--battles 4 --max-frames 70000`, JOBS=2, `nice -n 10`, KEEP=0). Mutation off = `*-mutoff` (6), mutation on = `*-muton` (6, `--l-for-a 0.25 --dpad-hold-move-menu 0.8`), and 3 extra heavier traces. Seed, scene, policy, start streak:
- 29101 off full s0; 29102 off winning-swap s0; 29103 off winning-swap s14; 29104 on winning-swap s14; 29105 on full s21; 29106 on winning-swap s21 (4 of the 6 at start streak 14 or 21: 29103, 29104, 29105, 29106).
- Extra: 29201 off coverage-fight s0 (`--l-for-a 0.5 --dpad-hold-move-menu 1.0`), 29202 on coverage-fight s14 (same), 29203 off winning-swap s21 (`--l-for-a 1.0 --dpad-hold-move-menu 0.8`: every A is L).

**Press counts and verdicts** (L presses / A presses = how many A presses became L; holds = move-menu D-pad holds made; "ROM" = how many of them the ROM got to see as the same hold, counted from the ROM's own key log):

| trace | L / A presses | holds (> 59 / <= 59) | ROM holds (> 59) | gameplay | menus compared (RNG-set) | anchors |
|---|---|---|---|---|---|---|
| 29101 mutoff | 0 | 0 | | identical | 48 / 48 (44) | |
| 29101 muton | 505 / 1998 | 90 (45 / 45) | 90 (45) | identical | 115 / 115 (104) | 332 / 332 |
| 29102 mutoff | 0 | 0 | | identical | 102 / 102 (94) | |
| 29102 muton | 892 / 3467 | 2 (1 / 1) | 2 (1) | identical | 114 / 114 (105) | 243 / 243 |
| 29103 mutoff | 0 | 0 | | identical | 44 / 44 (42) | |
| 29103 muton | 419 / 1628 | 6 (1 / 5) | 6 (1) | identical | 58 / 58 (52) | 130 / 130 |
| 29104 mutoff | 0 | 0 | | identical | 53 / 53 (50) | |
| 29104 muton | 659 / 2521 | 3 (1 / 2) | 3 (1) | identical | 54 / 54 (51) | 128 / 128 |
| 29105 mutoff | 0 | 0 | | identical | 57 / 57 (55) | |
| 29105 muton | 219 / 852 | 30 (16 / 14) | 30 (16) | identical | 46 / 46 (45) | 132 / 132 |
| 29106 mutoff | 0 | 0 | | identical | 90 / 90 (85) | |
| 29106 muton | 758 / 3036 | 2 (0 / 2) | 2 (0) | identical | 53 / 53 (48) | 139 / 139 |
| 29201 coverage-fight | 374 / 794 | 624 (323 / 301) | 624 (323) | identical | 556 / 556 (555) | 998 / 998 |
| 29202 coverage-fight | 438 / 860 | 602 (308 / 294) | 602 (308) | identical | 554 / 554 (551) | 974 / 974 |
| 29203 L for every A | 2276 / 2276 | 1 (0 / 1) | 1 (0) | identical | 59 / 59 (44) | 136 / 136 |

Totals over the 9 ON traces: 6,540 L presses of 17,432 A presses, 1,360 move-menu holds (695 > 59 that closed the menu, 665 <= 59 that did not; the ROM matched 1,360 / 1,360), 1,609 menus compared, 0 gameplay differences, 0 desyncs, 0 driver stops. The 6 OFF traces: 394 menus, identical. The ROM's own L / A key-run counts are a little higher than the engine's (e.g. 527 vs 505 in 29101): the driver splits a press into a retried tap or a steering tap, which the engine side does not see; no run is missing on the ROM side.

**Sound:** 1 distinct row in the 15 runs, `the ROM plays, ours does not: stop SE_EFFECTIVE` (29104, battle 1, ROM frame 12646, stretch 41 `battle.fight`). It is in the OFF and the ON trace of that seed alike, so it is not caused by L or a hold; it was not investigated further (a `stop`, not a sound start). 0 other sound differences. Picture differences: counts are in `verdicts.txt` (40 and 66 for the two coverage-fight traces); none of the images were opened, so no picture class is claimed. Driver notes: only `cursor-differs-before/after-press` x2 in 29101 muton and x1 in 29105 mutoff (an OFF trace with the same note: not caused by the mutation); no `hold-did-not-leave`, no `hold-no-effect`.

**Findings**
- **Gameplay: no difference.** 15 / 15 whole games identical at all 2,003 menus (834 in the 12 first-batch traces, 1,169 in the 3 heavy ones). The btn1 rules hold over whole synthetic games: L as A on draft, swap, battle menus and text advance (1 trace with every A as L), and the 59-tick close of the move menu is the same frame in the engine and the ROM for 695 holds (D-pad holds of 60..90 frames in the move menu), with the 665 holds of 30..59 not closing it in either game. Direction changes inside a hold are not generated (one direction per hold); the trace artifact above (a hold followed by a different direction with no idle frame) was a driver difference, not a game difference, and is now closed by the 2 idle frames.
- **Not covered:** (1) held L with a D-pad in the same press (the brief's "held L breaks D-pad repeat" is the draft / swap list repeat: the maker holds no key in the lists, so that rule is exercised only by btn1's short ROM windows and by the engine tests; the move-menu holds are D-pad only); (2) a D-pad hold in menus other than the move menu is a tap in the ROM driver (`HOLD_KINDS`), and the maker generates none there; (3) the 3 heavy traces were played with `coverage-fight` (4 battles, 70,000 frames, no battle end) for hold coverage; `full` / `winning-swap` hold few (2..6 per trace at P 0.8) because those policies seldom move the cursor in the fight menu, the `full` ones 30 and 90.

PAPERCUT: the ROM frame driver could only replay a press as a 4-frame tap (`TAP=3` really holds 4 frames), so a held key never reached the ROM and the btn1 hold rule could not be compared at all before fcs14's `plan.py` hold effects; a general "held key" effect for the list menus (draft, swap) is still missing.

PAPERCUT: `count.py` (per-trace L runs, holds, notes) stays scratch under `.integration/evidence/fcs14/`; the catcher's `summary.md` shows no press counts.

## Evidence (fcs14)

- `.integration/evidence/fcs14/`: `game/` (the pinned export), `mk.sh`, `traces/` (12 traces), `traces2/` (3 heavy traces), `prefix/` (the first, superseded ON traces and their results), `catcher/` and `catcher2/` (per trace report.md, gameplay.json, findings.json, states.json; `summary.md`, `verdicts.txt`; KEEP=0, frame stores deleted), `count.py` / `count2.py`, `run1.log`, `run2.log`, `run3.log`.
- Tested code: master 433b778fb8 (engine). Tools commits: see `git log` for `fcs14:`.
- Step time: about 15:41-16:45 UTC (fcs14), inside the 140-minute cap.

## fcs15: held D-pad and L on the draft and swap lists in whole games

Gameplay check of master after rpa1 / rpa1b / rpa4b / rpa7 (a held LEFT/RIGHT on a list repeats at 40 frames then every 5; a costly landing, name + category >= 79 px, loses the next frame's key read) and btn1 (a held L adds A, and a held L or L + D-pad never repeats). Those rules were proven on short ROM windows only; fcs14 held keys in the move menu only. Tools and this section only, no `src/` change.

**Engine under test:** `git archive` of master a46cb745555236ac836f4d327b0628b7b06bcb75 (`.integration/evidence/fcs15/game`, GAME=).

**Trace options** (`makeTrace.mjs`, `PressMutator` in `traceFilters.mjs`; own mulberry32 stream, which is drawn from only for the options that are on):
- `--dpad-hold-draft P` / `--dpad-hold-swap P`: with probability P per fresh D-pad press on the draft rental list (`draft.cursor`) / the swap lists (`swap.pick`: the player's own and the trainer's picker) the direction is held 30..120 frames, cut when the screen closes, then 2 idle frames (fcs14's `RELEASE_FRAMES`, kept).
- `--l-with-dpad P`: with probability P per A press on a menu that can lead back to a list (`draft.menu`, `swap.menu`, `swap.yesno`) the press is made on L and L is then kept down (the carry) until the player's next D-pad press on a list, which is held with L (so the hold is L + D-pad, which must not repeat). The player's next A press or 90 frames end an unused carry. A new L would be an A press that selects at once, hence the carry instead of a fresh L.
- No list hold in the first 60 frames of a trace: the ROM's first draft screen is still fading in and drops the first step (a staging artifact, not a rule).
- Off (all 0 / absent): output byte-identical (JSON and `.lines.txt`; `tests/frameCatcherFcs15.test.ts`, 11 tests, with the python `HeldListTest`, 7 tests). The JSON gets `holdDraft` / `holdSwap` / `lWithDpad` and `mutations.listHolds` / `carries` only when on.
- ROM driver (`plan.py`, `romRun.py`): a D-pad run of more than 8 frames on `draft.cursor` / `swap.pick` is a hold effect with the engine's cursor steps (`steps`: frames from press, picker signature), `lCarry` (L down before the press and through it) and `stickyL` (L kept down afterwards). The driver holds the keys for the engine's frames, reads the ROM's cursor signature each frame, and records every hold in the timeline (`holds`: engine vs ROM steps, `same`, `lOnRom`). New notes `hold-steps-differ`, `hold-l-carry-missing`. Steps compare the signature sequence and the gaps between steps; the ROM's gaps are the engine's +1 at the first step (a constant offset, ignored).
- Driver faults found by the first traces and fixed (not game differences): a hold of exactly one lap of the list (6 steps on the 6-slot draft list, 4 on the 4-slot swap list) came back to its start, looked like "no effect" and was held a second time (29304, 29305, 29308); a carried L stayed down through the next L press and its retry, so the ROM saw no key edge (`press-without-effect`, then `stuck-at-menu`, 29309). The driver now counts a hold that moved as moved, and lets go of a carried L before an A / L press. Pinned by two new `HeldListTest` tests (both fail without the fix). Four traces were re-run after the fix (`run-prefix/` holds the superseded results).

**Traces** (`--battles 3 --max-frames 60000 --dpad-hold-draft 0.9 --dpad-hold-swap 0.9 --l-with-dpad 0.9`, JOBS=2, `nice -n 10`, KEEP=0). Seed, scene, policy, start streak:
29301 off winning-swap s0; 29302 on winning-swap s0; 29303 off full s0; 29304 on full s0; 29305 off winning-swap s14; 29306 on full s14; 29307 off full s21; 29308 on winning-swap s21; 29309 off winning-swap s0; 29310 on full s0 (4 at start streak 14 or 21: 29305, 29306, 29307, 29308).

**Hold counts and verdicts.** Maker: draft / swap / with L = holds made (L + D-pad in the last column); lag = frames of those holds the engine spent in `keyReadLost` (costly landings inside holds). ROM = holds the driver replayed and tracked (draft / swap); same = of those, the ROM's cursor steps equalled the engine's.

| trace | draft | swap | with L | lag frames | ROM tracked (d / s) | same | L held on ROM | gameplay | menus compared |
|---|---|---|---|---|---|---|---|---|---|
| ws-29301-off | 1 | 1 | 0 | 3 | 1 / 1 | 2 / 2 | 0 | identical | 51 |
| ws-29302-on | 13 | 11 | 2 | 132 | 4 / 9 | 12 / 13 | 2 / 2 | identical | 78 |
| full-29303-off | 4 | 0 | 2 | 8 | 3 / 0 | 3 / 3 | 2 / 2 | identical | 69 |
| full-29304-on | 16 | 4 | 3 | 113 | 14 / 4 | 18 / 18 | 3 / 3 | identical | 96 |
| ws-29305-off-s14 | 1 | 6 | 0 | 20 | 1 / 5 | 6 / 6 | 0 | identical | 41 |
| full-29306-on-s14 | 3 | 0 | 1 | 11 | 2 / 0 | 1 / 2 | 0 | identical | 16 |
| full-29307-off-s21 | 5 | 0 | 2 | 10 | 4 / 0 | 4 / 4 | 2 / 2 | identical | 30 |
| ws-29308-on-s21 | 4 | 12 | 2 | 47 | 4 / 7 | 3 / 11 | 2 / 2 | **DIFFERENT** (26 of 47 menus) | 47 |
| ws-29309-off | 10 | 0 | 1 | 21 | 9 / 0 | 8 / 9 | 1 / 1 | identical | 10 |
| full-29310-on | 4 | 0 | 2 | 20 | 4 / 0 | 3 / 4 | 2 / 2 | identical | 32 |
| total | 61 | 34 | 15 | 385 | 46 / 26 | 60 / 72 | 14 / 14 | 9 of 10 identical | 470 |

(ws = winning-swap. "L held on ROM": in every held L + D-pad run the ROM's key log showed L down, and the held L never repeated on the ROM or the engine, one step per hold: the btn1 rule holds. "ROM tracked" is below "maker" in two places: in ws-29302-on a `draft.cursor` anchor was skipped (`anchors-skipped`, `press-without-effect`) and the holds after it were not replayed, and two swap holds at anchor 172 had `press-without-effect`; the game stayed identical and the cause was not chased.)

**Findings**
- **Gameplay: 9 of 10 identical (470 menus compared in all, 444 identical; the 26 that differ are all in 29308).** Held LEFT/RIGHT on the draft list (including holds of a full lap and more, wrapping), on the player's swap list and the trainer's, held L + D-pad (no repeat), and costly-landing lag inside holds produced the same picks, parties and RNG in the engine and the ROM in 9 whole games, at streak 0, 14 and 21, both scenes.
- **Landing lag matches nearly everywhere.** Outside 29308, about 195 landings in tracked holds lagged on both sides (the count of the per-hold gap comparison); the 4 holds that differ (first differing gap): ws-29302-on swap anchor 100 (engine frame 27070: after slot 0 the engine lags, the ROM does not), full-29306-on-s14 draft anchor 4 (engine frame 325, after slot 1: the ROM lags, the engine does not), ws-29309-off draft anchor 4 (frame 748, after slot 4: the ROM lags, the engine does not), full-29310-on draft anchor 8 (frame 388, after slot 0: the engine lags, the ROM does not). 2 engine-only and 2 ROM-only lags in all, each one a one-landing timing difference, the final picks still matched. Species were not attributed; all are presumably inside the 72..84 px band that `factoryDraftScreen.ts` documents as lagging or not by VBlank / sound-mixer CPU time, which the engine does not model (`CURSOR_MOVE_PHASE_MIN_WIDTH` 66, `MAX` 84).
- **ws-29308-on-s21: the same band, accumulated until a different pick (an input-timing difference, not fixed).** Gameplay first differs at menu #21 (battle 1, engine frame 19722 / ROM frame 20274): engine party [318573932, 2240246065, 3583175142], ROM party [318573932, 2384501292, 2240246065]. The swap picker is the player's own list (anchor 52). On that list the ROM loses a key read on every landing on slot 1 (HYPNO + HYPNOSIS, 78 px: first gap 41 and a gap of 6 after slot 1 on the ROM, consistently), while the engine prices 78 px as no lag (threshold `CURSOR_MOVE_LAG_MIN_WIDTH` 79). Slot 0 (MAGMAR, 84 px) lags on both; slot 2 (ELECTRODE, also 78 px) does not lag on the ROM, so the same width does not behave the same way: the rule is not a width threshold alone. Over a long hold the ROM steps at about 5.5 frames each against the engine's 5.2: the 4th hold (engine 114 frames from frame 17707) has 16 engine steps against 15 ROM steps, one step of drift; later holds then started from a different cursor, and the A at engine frame 18101 (engine cursor 1) landed on ROM cursor 2 (ROM frame 18524). The driver's `steer_button` has no model of `swap.pick`, so it noted `cursor-differs-before-press` and pressed A at the wrong cursor (`steerFrames` empty). The trainer's list there is BLASTOISE 108, CHARIZARD 84, SLOWKING 78 px. In the draft list of the same trace (anchor 6, engine frames 384 and 479) the ROM also lags on more landings than the engine. Battle 2 (menu #33) differs too, from the already different party. Evidence: `run/ws-29308-on-s21/` (`rom/timeline.json` holds, `gameplay.txt`, `findings.json`).
  What this needs from the engine (not done here): a per-species or per-frame model of the 72..84 px lag (rpa1b/rpa4b measured landings, not a rule), or accept that a held key through a band landing may step one slot differently. It is real only for a player who holds a key for 100+ frames through such landings and presses A at once after; the draft and swap pickers of the factory policies (`full`, `winning-swap`) otherwise tap.
- **Not covered:** the held key is one direction per hold (no direction change inside a hold); L is only carried from the menus that lead back to a list; swap hold anchors the driver could not replay (above); sound and picture differences were not read for this step.

PAPERCUT: the driver's `steer_button` has no `swap.pick` model, so a cursor drift on a swap list is noted (`cursor-differs-before-press`) but A is pressed anyway; a run that drifted by a step is judged on the wrong pick instead of being steered.

PAPERCUT: `runall.sh` with JOBS=2 needed about 585 s for 4 traces of this size (the 540 s guard timed out twice with rc 124 and nothing lost); 10 traces took about 3 batches.

PAPERCUT: the ROM hold tracking skips holds after an `anchors-skipped` anchor (ws-29302-on), so "ROM tracked" is below "maker" and the hold match rate is a lower bound.

## Evidence (fcs15)

- `.integration/evidence/fcs15/`: `game/` (the pinned export), `make.sh`, `runall.sh`, `traces/` (10 traces, `.make.log`), `run/<name>/` (report.md, findings.json, gameplay.txt/json, states.json, `rom/timeline.json` with `holds`, `engine/timeline.json`; KEEP=0), `run-prefix/` (4 superseded results from before the driver fixes), `chk`, `chk-run` (pilot).
- Tested code: master a46cb745555236ac836f4d327b0628b7b06bcb75 (engine). Tools commits: `git log` for `fcs15:`.
- Step time: about 17:53-19:10 UTC, inside the 150-minute cap.

## fcs16: the battle party menu, BAG / forfeit / refusal returns, and rented balls in whole games

Gameplay check of master after bfx1 (the action menu takes input after BAG's message and the forfeit NO / B; the move menu reopens after a refusal message), pty1 (the battle party menu's first press at A+67, its return at 78, the SUMMARY return's 32-tick hold, the forced-replacement menu), bal1 (rented-ball display on round >= 2 drafts) and snd11 (Scene ON Sing body length). fcs15's engine was a46cb7455. Tools and this section only, no `src/` change.

**Engine under test:** `git archive` of master b433b49caeca5289021c4ebd7a2d10610ba5892e (`.integration/evidence/fcs16/game`, GAME=).

**Traces** (`makeTrace.mjs --battles 3 --max-frames 60000`, JOBS=2, `nice -n 10`, KEEP=0; seeds 29401..29426; 26 traces rather than the 12 asked for, because the first 20 ran without trouble): 20 `full`, 6 `winning-swap`; 13 Scene OFF, 13 Scene ON; 14 at start streak 14 or 21; 12 with the fcs14/fcs15 mutations (`--l-for-a 0.2 --dpad-hold-move-menu 0.5 --dpad-hold-draft 0.5 --dpad-hold-swap 0.5`, "mut" in the name). Names carry seed, scene, `sN` = start streak.

**Party-menu counts.** From the engine trace (`FactorySession` replay, the orchestrator's party-select state each frame): party opens = voluntary (the action menu's POKeMON, phase `party-handoff`) / forced (`forced-party-handoff`, after a faint); submenu opens = the SHIFT/SUMMARY/CANCEL box (`submenuOpen`); cancel / select = the selector's outcome (B and the CANCEL button are not told apart there); bag msgs = BAG's refusal message; forfeit prompts = forfeit questions asked (each one was answered NO / B: `forfeit-closing` count equals it).

| trace | frames | party opens (vol / forced) | submenu opens | SUMMARY | cancel / select outcomes | bag msgs | forfeit prompts | menus compared | gameplay | sound diffs | picture diffs |
|---|---|---|---|---|---|---|---|---|---|---|---|
| full-29401-off-mut | 23500 | 10 / 2 | 24 | 0 | 2 / 8 | 8 | 16 | 66 | identical | 0 | 128 |
| full-29402-on | 52951 | 21 / 4 | 20 | 0 | 12 / 9 | 12 | 24 | 109 | identical | 1 | 147 |
| full-29403-off-s14 | 23039 | 11 / 2 | 14 | 0 | 5 / 6 | 4 | 6 | 47 | identical | 0 | 98 |
| full-29404-on-s14-mut | 23006 | 6 / 2 | 17 | 0 | 6 / 0 | 2 | 4 | 39 | identical | 0 | 58 |
| full-29405-off-s21-mut | 17166 | 7 / 2 | 23 | 0 | 4 / 3 | 6 | 6 | 40 | identical | 1 | 100 |
| full-29406-on-s21 | 15171 | 4 / 2 | 9 | 0 | 1 / 3 | 0 | 2 | 17 | identical | 0 | 54 |
| full-29407-off | 12419 | 3 / 2 | 11 | 0 | 1 / 2 | 4 | 0 | 18 | identical | 0 | 38 |
| full-29408-on-mut | 26759 | 17 / 2 | 32 | 0 | 13 / 4 | 12 | 6 | 66 | identical | 0 | 103 |
| ws-29409-off-s14-mut | 26715 | 16 / 2 | 5 | 0 | 16 / 0 | 8 | 6 | 67 | identical | 0 | 50 |
| ws-29410-on-mut | 60000 | 21 / 4 | 7 | 0 | 21 / 0 | 10 | 6 | 88 | identical | 1 | 242 |
| ws-29411-off | 14318 | 6 / 2 | 3 | 0 | 6 / 0 | 0 | 4 | 26 | identical | 0 | 62 |
| ws-29412-on-s21 | 36796 | 11 / 4 | 9 | 0 | 11 / 0 | 6 | 2 | 48 | identical | 0 | 119 |
| full-29413-off-s14-mut | 22378 | 10 / 2 | 19 | 0 | 6 / 4 | 6 | 2 | 49 | identical | 0 | 65 |
| full-29414-on-mut | 60000 | 31 / 4 | 71 | 0 | 13 / 18 | 14 | 22 | 140 | identical | 0 | 141 |
| full-29415-off | 32971 | 17 / 2 | 20 | 0 | 9 / 8 | 8 | 8 | 72 | identical | 0 | 112 |
| full-29416-on-s21 | 12872 | 4 / 2 | 15 | 0 | 1 / 3 | 0 | 0 | 13 | identical | 0 | 48 |
| full-29417-off-s21 | 19798 | 14 / 2 | 23 | 0 | 10 / 4 | 4 | 6 | 46 | identical | 0 | 120 |
| full-29418-on-s14 | 32448 | 13 / 2 | 28 | 0 | 10 / 3 | 8 | 14 | 58 | identical | 0 | 75 |
| ws-29419-off-mut | 47537 | 26 / 5 | 8 | 0 | 26 / 0 | 28 | 14 | 128 | identical | 0 | 102 |
| ws-29420-on-s14 | 45133 | 10 / 4 | 6 | 0 | 10 / 0 | 10 | 22 | 79 | identical | 0 | 246 |
| full-29421-off-s14 | 23354 | 11 / 2 | 20 | 0 | 7 / 4 | 4 | 10 | 58 | identical | 0 | 88 |
| full-29422-on-mut | 58031 | 27 / 4 | 52 | 0 | 17 / 10 | 26 | 16 | 137 | identical | 0 | 180 |
| full-29423-off-mut | 55161 | 25 / 4 | 35 | 0 | 11 / 14 | 6 | 18 | 118 | identical | 0 | 121 |
| full-29424-on-s14 | 50409 | 12 / 3 | 16 | 0 | 6 / 6 | 6 | 8 | 65 | identical | 4 | 144 |
| full-29425-off | 60000 | 15 / 4 | 42 | 0 | 4 / 10 | 16 | 10 | 116 | identical | 0 | 103 |
| full-29426-on-s21-mut | 36779 | 9 / 2 | 21 | 0 | 7 / 2 | 22 | 6 | 83 | identical | 0 | 84 |

Totals over the 26 traces: 1793 action menus compared (all identical); 357 voluntary party opens and 72 forced ones (429 visits); 550 submenu opens; 344 party-menu messages; outcomes 235 cancel / 121 select (the selects include the 72 forced ones); **0 SUMMARY opens from the battle party menu** (see Not covered); bfx1 paths: 230 BAG messages, 238 forfeit questions all answered NO / B, 1 refusal message + reopen (full-29402-on). Draft / swap menus in the same traces: 347 `draft.cursor`, 163 `draft.menu`, 157 `swap.pick`, 58 `swap.menu`, 33 `swap.yesno`, 30 `draft.yesno`, and 25 swap-screen `summary` entries.

**Verdicts: all 26 identical.** Gameplay (picks, parties, RNG, move choices, outcomes) matched at all 1793 action menus; no trace was `DIFFERENT`, none desynced, none skipped. The two ON-scene Sing bodies, the rented-ball draft screens and the BAG / forfeit / refusal returns raised no gameplay difference. Pictures: 2828 picture differences in all (timing / content stretches; the sampled party-menu stretches were fade levels, icon-bounce phase, recall sprite timing and the 3-frame submenu close, not game rules; not triaged one by one, which is the same state as fcs14 / fcs15).

**Findings**
- **F1: the party menu's remembered right-column slot differs from the ROM's (5 visits in 5 traces; no gameplay effect, not fixed).** After the cursor has moved within the right column (UP / DOWN) and the player returns to slot 0, the next RIGHT goes to the slot the engine's `rightColumnCursor` holds; the ROM goes to the slot of the last LEFT. Cursor paths (`cmpvisits.py`: the party / submenu signatures of each visit, engine vs ROM): full-29402-on visit at engine frame 20530 / ROM 21146 (engine `0 1 2 cancel 0 2 s0`, ROM `0 1 2 7 0 1 2 s0`); full-29405-off-s21-mut at 13812 / 14401 (twice in that one visit); full-29407-off at 8603 / 8939 (engine `... 2 cancel 0 2 cancel ...`, ROM `... 2 7 0 1 2 7 ...`); full-29422-on-mut at 55881 / 58163; and the end of full-29425-off at 59594 / 61329 (the last visit, cut by the trace end, ROM one press ahead; same cause or the cut, not told apart). In 418 of 423 compared visits (all other party opens, forced and voluntary) the cursor paths were identical. The rule: `party_menu.c` `UpdatePartySelectionSingleLayout` (about lines 1569-1581): `lastSelectedSlot` is reset to 0 in `InitPartyMenu` (line 507), set **only** on LEFT from slot 1 or 2 (line 1581), and RIGHT from slot 0 goes to `lastSelectedSlot` or to slot 1 when it is 0. `src/engine/partyMenuCursor.ts` instead sets `rightColumnCursor` on DOWN (to the new slot), on UP from 2 and on UP from CANCEL (to 2), so UP / DOWN also change what RIGHT returns to. Visible only to a player who moves down the right column, comes back to slot 0 by CANCEL then DOWN (or LEFT) and presses RIGHT, and then not unless the two slots differ. Also in `partySelect.ts` (forced) and `battlePartySelect.ts` (voluntary) wherever `rightColumnCursor` is written. The driver notes (`cursor-differs-before-press` 7, `cursor-differs-after-press` 5, in 29402 / 29405 / 29407 / 29422 / 29425) are the same visits: the driver steered the ROM cursor to the engine's slot, so the picks stayed identical.
- **F2: the first-press (A+67) and return (78) timings could not be tested as a ROM-engine comparison here.** The engine's party-open frame is not the ROM's input-ready frame, so the driver waits on the ROM's own signature before it presses; the comparison covers the cursor path and the picks, not the first press's frame. The 32-tick SUMMARY hold is not reached at all (0 SUMMARY, below). pty1's windows were proven on short ROM captures; a whole-game check of them needs a policy that opens SUMMARY and a catcher mode that replays presses at the engine's frame (a driver change, not done).
- **F3: swap-screen summary stretches differ in length (full-29424-on-s14, swap screen after battle 2, not a gameplay difference).** Engine summary stretches 117 / 118 last 163 and 50 frames, the ROM's 31 and 49; the engine plays SE_SELECT x4, a music duck x2, a stop and the PLUSLE cry there, the ROM none of them (4 sound rows). In the ROM driver log the same place has `anchors-skipped` for a `swap.menu` anchor (engine frames 31266..31293, a menu visit of 27 frames with UP / DOWN and A): the driver skipped that visit, so the ROM's presses (RIGHT, UP, UP, A A) are not the engine's (RIGHT, UP, A, B). Not chased; presumably a driver pairing effect.
- **Sound rows (3 more, non-gameplay):** ours-extra SE_SELECT x8 at `swap.menu` (full-29405-off-s21-mut, swap screen after battle 1) and x1 at `draft.cursor` (full-29402-on, frame 787); ROM-only `stop` 610 at `draft.yesno` (ws-29410-on-mut, ROM frame 737). With the 4 in F3, 7 sound differences in 26 traces (29402, 29405, 29410, 29424).
- **#244 band, not a finding of this step:** 4 of the 25 tracked holds had `hold-steps-differ` (29405 draft anchor 8, 29408 draft anchor 6, 29414 draft anchor 4, 29423 swap anchor 120); the draft ones are the 72..84 px landing-lag band that ISSUES #244 describes; gameplay stayed identical in all four. No new band evidence beyond that (species not attributed).
- **Driver notes:** `anchors-skipped` 30 (one or two per trace, the first draft.cursor while the ROM is still fading in, as before, plus the F3 one); `rescue-a` 5 (ws-29410-on-mut x4: ROM frames in a gap 872 / 1002 / 1202 against 631 / 761 / 961 on the engine, so the ROM's gap is longer by about 240 frames; full-29422-on-mut x1); no `stuck-at-menu`.
- **Not covered:** (1) SUMMARY from the battle party menu: the `full` / `winning-swap` policy (`randomRoundSoakDriver.ts` `onVoluntaryParty`) never moves the submenu cursor off its first entry, so 0 of 357 voluntary opens reached SUMMARY (the 25 `summary` entries are the swap screen's). The 32-tick hold and SUMMARY return were therefore not exercised. (2) B vs the CANCEL button were not separated in the cancel count. (3) bal1: 14 traces start at streak 14 or 21 and show round >= 2 drafts; rented-ball pictures are in the picture stretches, not triaged separately. (4) Pictures and sounds were sampled, not read in full. (5) Forced-replacement menu counts are the engine's; the cursor paths of the forced visits matched the ROM's except as in F1.

PAPERCUT: the catcher has no mode that presses at the engine's frame, so pty1's A+67 first press / return timing cannot be compared; the driver's input-ready wait hides it.

PAPERCUT: the `full` and `winning-swap` policies never open the battle party menu's SUMMARY, so a gameplay-check step cannot count or compare it; a policy option "open SUMMARY with probability P" would close it.

PAPERCUT: `anchors-skipped` on a short `swap.menu` visit (27 frames, UP / DOWN / A) misaligns the following summary stretches (F3); the report shows 4 sound rows for what is a driver pairing effect.

PAPERCUT: `runall.sh` with JOBS=2 needed about 180 s per trace on the larger ones; 6 traces took about 15 minutes, the 540 s guard timed out once (rc 124, resumable).

## Evidence (fcs16)

- `.integration/evidence/fcs16/` (gitignored like the earlier steps): `game/` (the pinned export), `make.sh`, `runall.sh`, `list*.txt`, `traces/` (26 traces, `.make.log`), `run/<name>/` (report.md, findings.json, gameplay.txt/json, `rom/timeline.json`, `engine/timeline.json`; KEEP=0), `run/verdicts.txt`, scratch scripts `partyCount.mjs`, `cmdCount.mjs`, `visits.py`, `cmpvisits.py` and their outputs (`partycounts*.jsonl`, `pc.*.out`, `cmdcounts.jsonl`, `table.md`).
- Tested code: master b433b49caeca5289021c4ebd7a2d10610ba5892e (engine).
- Step time: about 22:46-00:05 UTC, inside the 110-minute cap.

## fcs17: the final engine of 2026-12-23 against the ROM, whole games

Gameplay check of the engine after tonight's rule changes (btn2, rpa14b/rpa18, rpa15/17/22, rpa20/23/23b, fcc1, txp4), by the frame catcher, as in fcs14-16. Doc only; no src/ change.

**Engine under test: master 689b4631db759cd5b2b8a9729cf68a4435290c3c** (a `git archive` export under `.integration/evidence/fcs17/game`; master has since moved to b27ce04cf3, docs only). Mode: the catcher's own default (NORMAL, ROM save byte 0) for the unmutated traces; `lEqualsA` only on the traces that press L or hold (btn2). JOBS=2, `nice -n 10`, KEEP=0.

### Batch 1: 12 stock traces (seeds 29701-29712)

8 `full` (4 OFF, 4 ON) and 4 `winning-swap`; 7 of the 12 start at streak 14 or 21; 6 are mutated (`--l-for-a --dpad-hold-move-menu --dpad-hold-draft --dpad-hold-swap`). Visits come from replaying each trace on the pinned game (scratch script `visits.mjs`): party = voluntary / forced opens of the battle party menu; sub = party-submenu opens; SUMMARY = summary opens from the draft / swap screen / battle party; moves = summary move-select entries / move-position switches the policy made.

| trace | seed | scene | policy | streak | mutations (from `.make.log`) | frames | party vol / forced | sub | SUMMARY draft / swap / battle party | moves / pos switches | gameplay | menus compared | sound diffs | picture diffs |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| full-29701-off-mut | 29701 | OFF | full | 0 | L 193/984 A, move-menu holds 5, list holds 1+0 | 15756 | 11 / 2 | 16 | 1 / 0 / 0 | 0 / 0 | identical | 40 | 0 | 65 |
| full-29702-on | 29702 | ON | full | 0 | - | 8546 | 2 / 2 | 9 | 0 / 0 / 0 | 0 / 0 | identical | 11 | 0 | 57 |
| full-29703-off-s14 | 29703 | OFF | full | 14 | - | 14393 | 6 / 2 | 14 | 0 / 0 / 0 | 0 / 0 | identical | 23 | 0 | 73 |
| full-29704-on-s14-mut | 29704 | ON | full | 14 | L 787/4061 A, move-menu holds 42, list holds 0+0 | 60000 | 22 / 4 | 27 | 0 / 0 / 0 | 0 / 0 | identical | 105 | 0 | 2081 |
| full-29705-off-s21-mut | 29705 | OFF | full | 21 | L 750/3724 A, move-menu holds 67, list holds 1+0 | 60000 | 32 / 5 | 36 | 0 / 0 / 0 | 0 / 0 | identical | 178 | 0 | 208 |
| full-29706-on-s21 | 29706 | ON | full | 21 | - | 18234 | 3 / 2 | 10 | 0 / 0 / 0 | 0 / 0 | identical | 18 | 0 | 1974 |
| full-29707-off-s14 | 29707 | OFF | full | 14 | - | 11130 | 3 / 2 | 20 | 1 / 0 / 0 | 0 / 0 | identical | 25 | 0 | 53 |
| full-29708-on-mut | 29708 | ON | full | 0 | L 811/4016 A, move-menu holds 38, list holds 1+0 | 60000 | 18 / 3 | 33 | 0 / 0 / 0 | 0 / 0 | identical | 121 | 1 | 283 |
| ws-29709-off-mut | 29709 | OFF | winning-swap | 0 | L 353/1812 A, move-menu holds 0, list holds 1+3 | 28166 | 14 / 2 | 2 | 0 / 0 / 0 | 0 / 0 | identical | 52 | 0 | 160 |
| ws-29710-on-s14 | 29710 | ON | winning-swap | 14 | - | 39398 | 5 / 4 | 6 | 0 / 0 / 0 | 0 / 0 | identical | 55 | 0 | 1886 |
| ws-29711-off-s21-mut | 29711 | OFF | winning-swap | 21 | L 385/2009 A, move-menu holds 2, list holds 0+1 | 30446 | 16 / 3 | 5 | 0 / 0 / 0 | 0 / 0 | identical | 47 | 0 | 117 |
| ws-29712-on | 29712 | ON | winning-swap | 0 | - | 24459 | 9 / 3 | 8 | 0 / 0 / 0 | 0 / 0 | identical | 35 | 0 | 101 |

Totals: **12 of 12 traces gameplay-identical, 710 of 710 action menus compared** (no desync, no skipped trace; every ROM run ended `engine-trace-end` with all anchors followed). 175 party-menu visits (141 voluntary, 34 forced), 186 submenu opens, 2 SUMMARY opens (both the draft screen), **0 swap-screen SUMMARY visits, 0 battle-party SUMMARY visits, 0 move-position switches**: the stock policies never reach them (`summaryExplore` is off in makeTrace; the same coverage gap as fcs16 F-"Not covered"). So batch 1 does not exercise rpa20/23/23b or rpa14b/18 at all; it does exercise the turn-end timings (rpa15/17/22) at every compared menu, the NORMAL / `lEqualsA` split (btn2) and whatever Torment / Fury Cutter / Triple Kick the random teams happened to hold (not counted; fcc1 and txp4 were not targeted).

Sound: 1 difference in 12 traces (29708-on-mut, a ROM `stop` at SE_EFFECTIVE, the known class). Pictures are not part of the verdict; the larger counts are the ON-scene traces (29704 / 29706 / 29710: ROM-only boxes at battle.partySub and battle.action, not examined here).

**#244 band (not a finding of this step):** 7 holds were tracked; 6 had the same steps, 1 `hold-steps-differ` (full-29705-off-s21-mut, draft anchor 4, slot 3 = GENGAR; the ROM lags where the engine does not, as in fcs15). Other driver notes: `anchors-skipped` 1 per trace (2 in 29710), the first `draft.cursor` while the ROM fades in; `rescue-a` 1 (ws-29711).

### Batch 2: 8 extra traces to reach the swap SUMMARY (seeds 29721-29724, 29731-29734)

Because batch 1 never opens the swap SUMMARY, I ran 8 more traces on a **scratch copy** of the export (`game-sx/`, NOT in the repo): `randomRoundSoakDriver.ts` with `summaryExplore = true` for `full`, and for `winning-swap` a one-time A on SUMMARY at the swap screen's `playerOptions` (cursor 0) before it goes to SWITCH, then the stock `onFullSummary` presses inside it. Engine commit is the same 689b4631db. These traces are not reproducible from the repo; they are evidence of a coverage gap, not of a policy that exists.

| trace | seed | scene | policy | streak | mutations | gameplay | menus compared | sound diffs | picture diffs | SUMMARY draft / swap / bp | moves / pos switches / swaps made / swap no-op | page / mon changes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| sx-full-29721-off-s14 | 29721 | OFF | full | 14 | - | identical | 137/137 | 0 | 88 | 0 / 0 / 0 | 0 / 0 / 0 / 0 | 0 / 0 |
| sx-full-29722-on-s21 | 29722 | ON | full | 21 | - | identical | 34/34 | 0 | 83 | 0 / 0 / 0 | 0 / 0 / 0 / 0 | 0 / 0 |
| sx-full-29723-off-s21-mut | 29723 | OFF | full | 21 | L 281/1334 A, holds 22 | identical | 49/49 | 0 | 83 | 1 / 0 / 0 | 2 / 0 / 0 / 0 | 2 / 0 |
| sx-full-29724-on-s14 | 29724 | ON | full | 14 | - | identical | 89/89 | 0 | 269 | 1 / 0 / 0 | 9 / 0 / 0 / 0 | 10 / 7 |
| sxws-29731-off-s14 | 29731 | OFF | winning-swap | 14 | - | identical | 22/22 | 0 | 52 | 1 / 0 / 0 | 9 / 0 / 0 / 0 | 6 / 6 |
| sxws-29732-on-s21-mut | 29732 | ON | winning-swap | 21 | L 399/2021 A, move-menu holds 2, draft holds 2 | **DIFFERENT** (see F1) | 49/51 | 37 | 343 | 2 / 1 / 0 | 7 / 2 / 0 / 1 | 11 / 4 |
| sxws-29733-off-mut | 29733 | OFF | winning-swap | 0 | L 382/1920 A, swap holds 5 | partial: identical at 25/42, then the ROM driver stopped (`stuck-at-unplanned-menu`) | 25/42 | 29 | 64 | 0 / 3 / 0 | 8 / 7 / 1 / 1 | 6 / 3 |
| sxws-29734-on-s14 | 29734 | ON | winning-swap | 14 | - | identical | 32/32 | 5 | 1839 | 6 / 0 / 0 | 20 / 0 / 0 / 0 | 31 / 11 |

(The `sx-full` traces only reached the draft SUMMARY: the `full` policy's `exploresSummary` is wired for the draft and move select, the swap-screen SUMMARY needed the winning-swap patch.) Totals for batch 2: 4 swap-screen SUMMARY visits (29732: 1, 29733: 3), 9 move-position switches by the policy (29732: 2, 29733: 7), of which 1 swapped two moves and 2 were redraws with no swap (second selector on the same move), 0 battle-party SUMMARY visits. 6 of 8 traces identical at every compared menu (363 menus), 1 partial, 1 DIFFERENT.

### Findings

- **F1: sxws-29732-on-s21-mut, DIFFERENT at action menu #11 (battle 1; engine frame 10984 / ROM frame 11415): which player slot a swap replaces after the swap SUMMARY changed the viewed mon. Localized to a ROM-driver replay artifact, not (yet) an engine rule difference; src/ not touched.**
  - Pre-swap party [A 3729062790, Xatu 3214921125, Marowak 2999361753]; the defeated foe's Illumise 1048889472 is swapped in. Engine afterwards [A, Illumise, Marowak] (slot 1 replaced), ROM [A, Xatu, Illumise] (slot 2 replaced); 38 following fields differ (party species / HP / item / moves / PP of slots 1 and 2).
  - Engine: at the swap screen the policy picked slot 2, opened SUMMARY from `swap.menu` (engine frame ~9211), pressed RIGHT x3, A, UP / DOWN, A (move select), a position switch (A, then A on a second selector) and a no-op redraw, B out of move select, then **UP at frame 9390 to view slot 1**, returned, chose SWITCH (9481): the swap took slot 1, the last viewed mon.
  - ROM: the driver logged `anchor-left-early` for anchor 48 (summary) at ROM frame 9492 with **17 engine presses unplayed**. The ROM key log shows 11 presses in the summary (RIGHT x5, A, DOWN, UP, UP, DOWN, A at 9432-9492, then one UP at 9497) against the engine's 28 (by count the unplayed tail includes the engine's B at 9382 and the mon-change UP at 9390); then `rescue-a` at 9758 and the ROM SWITCHed on the slot it was on. The ROM's stretches (9433-9762) differ in shape from the engine's, so the ROM never saw the same input.
  - Rule, from the decomp (`battle_factory_screen.c`): `Swap_OptionSwap` sets `playerMonId = cursorPos` (3992) and the swap writes `gPlayerParty[playerMonId]` (2354-2360); on return from the summary `cursorPos = gLastViewedMonIndex` (3353). So replacing the last-viewed mon is what the decomp says, which is what the engine did. This is a reading of the source, **not a ROM-confirmed result**: the ROM driver's `steer_button` has no model of the summary's move-select, so a summary stretch with move-select presses can leave the anchor early and the rest of the engine's presses never reach the ROM. To confirm, the driver must deliver all 28 presses (or the policy must make the mon-change without a move-select first); both are catcher changes, outside this step. **Follow-up (rpa27, 2026-12-23): confirmed on the ROM with the round replay, 21 views: the swap replaces the last viewed slot, as the engine did (`docs/parity-mac/round-replay.md`, rpa27).**
- **F2: sxws-29733-off-mut stopped at `stuck-at-unplanned-menu` (25 of 42 menus compared, all identical).** Same cause: anchor 75 (swap-screen summary, after battle 2, 3 swap SUMMARY visits, 7 position switches) was `anchor-left-early` at ROM frame 17703 with 39 presses unplayed, the ROM was left in a summary the engine had already closed (`unplanned-rom-menu summary`, next engine menu `swap.menu`). The 29 sound differences (SE_SELECT x168 and the battle SEs of the following stretches, all "ours plays, the ROM does not") start at that stretch (engine frame 17196) and are the unplayed remainder, not a sound rule.
- **F3: sxws-29734-on-s14, identical at all 32 menus; 5 sound differences all at summary anchors 42-43** (SE_SELECT x17, music duck x4, GLOOM / COMBUSKEN cries, a `stop`; all "ours only"): `anchor-left-early` (1 unplayed) then `anchors-skipped` of 3 summaries at ROM frame 1901. Same driver class as F1; no gameplay effect.
- **No gameplay difference was found in the 12 stock traces (710 menus) or in the 6 clean extra traces (363 menus).** The one DIFFERENT and the one partial verdict are both from scratch-patched traces and both trace to the ROM driver leaving a summary early with the engine's presses unplayed.
- **Not covered / not confirmed:** (1) the swap-screen SUMMARY (rpa20/23/23b) was reached in only 2 traces (4 visits, 29732 and 29733) and neither finished with a ROM-confirmed swap outcome, so its page keys, the move-position switch and the persistence of a switched order into later battles are **unconfirmed** against the ROM; the draft SUMMARY's page / mon changes were identical in 4 traces (29723, 29724, 29731, 29734); (2) the battle party SUMMARY (rpa14b/18): 0 visits in all 20 traces; (3) fcc1 / txp4 were not targeted; (4) no trace ran a Torment-refused Fury Cutter pick on purpose.

PAPERCUT: the `full` / `winning-swap` policies never open the swap-screen or battle-party SUMMARY and never switch moves (`summaryExplore` is off in makeTrace); a gameplay-check step has to patch a copy of the driver to reach rpa20/23/23b. A policy option "open SUMMARY with probability P, with or without a move-position switch" would remove the scratch patch.

PAPERCUT: the ROM driver has no model of the summary's move-select (`steer_button`), so a summary stretch with move-select presses is left early (`anchor-left-early`, 17 and 39 unplayed presses here) and the swap that follows can differ for reasons that are not engine rules; every swap-SUMMARY finding must be checked against the driver log first.

PAPERCUT: `visits.mjs` (replay a trace on a game and count party / summary / position-switch visits) is the third copy of this scratch script (fcs15/16 had `partyCount.mjs`, `visits.py`); it should live in `tools/frame-catcher/`.

PAPERCUT: the Bash tool's `timeout` is in milliseconds; a `timeout 540` call backgrounds after 1 s, which cost several turns here.

## Evidence (fcs17)

- `.integration/evidence/fcs17/` (gitignored like the earlier steps): `game/` (the pinned export), `game-sx/` (export plus the scratch driver patch), `commit.txt`, `make.sh` / `makesx.sh`, `runall.sh` / `runsx.sh`, `list*.txt`, `traces/` (20 traces, `.make.log`, `.visits.json`), `run/<name>/` (12 stock runs, `summary.md`), `run-sx/<name>/` (8 extra runs, `summary.md`, `verdicts.txt`), scratch scripts `visits.mjs`, `visitsx.py`, `cmpvisits.py`, `kinds.py`, `notes.py` and their outputs (`visits*.out`, `cmpvisits-main.out`, `kinds-main.out`, `notes-main.out`).
- Tested code: master 689b4631db759cd5b2b8a9729cf68a4435290c3c (engine).
- Step time: about 01:57-02:50 UTC, inside the 105-minute cap.

## fcs18: the swap-SUMMARY move switch (rpa23 / rpa23b) in whole games

Gameplay check of tonight's swap-SUMMARY move position switch with the new catcher pieces (fct1 `--summary-visits`, fct2 summary input-task wait, `visits.mjs`). Doc only; no src/ change.

**Engine under test: master f7a0c28208e5d65047e271684a31deb6602440e3** (a `git archive` export under `.integration/evidence/fcs18/game`, gitignored like fcs17). ROM side: mgba venv python with `PYTHONPATH=/srv/pokebench/vendor/libmgba-py`. Mode: the catcher default (NORMAL), no L / hold mutations. JOBS=2, `nice -n 10`, KEEP=0. All six traces were made with `makeTrace.mjs --policy winning-swap --battles 3 --summary-visits 1,1` (every swap screen and every battle party submenu opens the SUMMARY, every swap SUMMARY tries a position switch), seeds 29801-29806, no scratch patch.

| trace | seed | scene | streak | frames (engine) | swap SUMMARY opens | battle party SUMMARY opens | move selects | position switches (swap made / redraw only) | gameplay | menus compared | sound diffs | picture diffs | ROM stop |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ws-29801-off-s14 | 29801 | OFF | 14 | 19459 | 2 | 4 | 3 | 2 (2 / 0) | identical | 35/35 | 0 | 121 | engine-trace-end |
| ws-29802-on-s14 | 29802 | ON | 14 | 11804 | 0 | 4 | 1 | 0 | identical | 12/12 | 4 | 159 | engine-trace-end |
| ws-29803-off | 29803 | OFF | 0 | 29574 | 6 | 2 (+1 draft) | 6 | 6 (4 / 2) | **partial: 0 of 53 menus** | 0/53 | 35 | 58 | stuck-at-unplanned-menu at ROM frame 130 |
| ws-29804-on-s14 | 29804 | ON | 14 | 40413 | 6 | 8 | 9 | 6 (6 / 0) | partial: identical at 60 of 67 | 60/67 | 24 | 408 | stuck-at-unplanned-menu at ROM frame 35068 |
| ws-29805-off-s14 | 29805 | OFF | 14 | 60000 (max-frames) | 4 | 12 | 4 | 4 (3 / 1) | identical | 126/126 | 1 | 125 | engine-trace-end |
| ws-29806-on | 29806 | ON | 0 | 40660 | 2 | 6 | 3 | 2 (1 / 1) | identical | 66/66 | 1 | 86 | engine-trace-end |

(Visit counts from `visits.mjs` on the pinned game; Scene ON = 3 traces, OFF = 3; streak 14 on 4.) Totals: 20 swap SUMMARY opens, 36 battle party SUMMARY opens, 22 move selects, **20 position switches the policy made, 16 of which swapped two moves** (the other 4 redraws on the same row). The three traces the ROM played to the end (29801, 29805, 29806) hold 8 of the 20 switches, 6 of them swapping, all 8 followed by identical action menus; with 29804's first 4 switches (engine frames 11924-24435, before its stop at 33842, all swaps) that is **12 switches, 10 swaps, 0 gameplay differences**. The gameplay compare checks species, HP, item, moves and PP of every party slot at every action menu, so "the next battles' move order matches" is: the ROM's party showed the same move order as the engine's at every later menu (29801: 35 menus, 29805: 126, 29806: 66, 29804: 60).

Presses (key-down entries in the two timelines, a rough measure; the ROM replays text-skip presses by frame offset, so the counts are not expected to be equal): 29801 ROM 1538 / engine 1578; 29802 945 / 914; 29804 2612 / 3175 (stopped at 35068 of 40413); 29805 4665 / 4921; 29806 3184 / 3192; 29803 10 / 2293 (stopped at frame 130). SUMMARY opens seen by the ROM / by the engine: 29801 6 / 6, 29805 16 / 16, 29806 8 / 8, 29802 3 / 4, 29804 12 / 13, 29803 1 / 8. In the three finished clean traces every summary was delivered with the input-task wait: **0 `summary-mode-timeout`, 0 `anchor-left-early`** (fcs17's F1 / F2 class did not occur), driver log entries only `anchors-skipped` of the first `draft.cursor` (all six), one `summary-peek` (29805), `rescue-a` 1 (29805, gap 252), and in 29802 one skipped `battle.partySub` at ROM frame 9672.

### Findings

- **No gameplay difference in the 5 traces that compared menus: 299 menus, 12 position switches (10 of them swapping two moves) ahead of a compared menu, all identical** (the ROM took the same move order after the swap SUMMARY's position switch as the engine, in both scenes and at streak 0 / 14). So the rpa23 / rpa23b rule is now confirmed on the ROM in whole games, which fcs17 could not do (its two traces ended DIFFERENT / partial from the old driver).
- **F1: ws-29803-off, 0 of 53 menus compared: a driver stop at the very start, on the DRAFT summary, not the swap SUMMARY.** Engine: draft.menu 0 at frame 49, A at 54 (the draft's SUMMARY), B at 114 and 117, back at draft.menu at 170; the engine's menu list has no `summary` sig in that stretch (54 `None` until 170: the visit shows no page or mon change). ROM: draft.menu at 62, `None` at 68, `summary` sig only at 130, after the replayed B presses at 114 / 117 had already gone by, so the ROM was left in the summary while the engine's next menu was `draft.menu` (`unplanned-rom-menu summary`, `nextEngine draft.menu 170`; ROM 3130 frames, 2 of 171 anchors). Cause: the ROM opens the summary about 76 frames later than the engine at this point and the presses are by frame offset, and with no engine `summary` anchor the fct2 input-task wait has nothing to wait on. A driver / anchor gap, not an engine rule; the draft summary is not part of `--summary-visits` (it is the stock policy's own draft behaviour). All 6 swap SUMMARY visits and 6 position switches of this trace went uncompared.
- **F2: ws-29804-on-s14, identical at 60 of 67 menus, then stuck at ROM frame 35068: the same class on a battle party SUMMARY.** Engine: after the first battle-party summary visit (frames 33627-33705, sigs `info:0` and `skills:0`, anchored and matched) the party submenu opens again at 33709 and a second summary visit runs 33714-33842 with **no `summary` sig in the engine's menu list**, then `battle.partySub` at 33842. ROM: `summary` sig at 35068 with the engine already past it (`unplanned-rom-menu`, `nextEngine battle.partySub 33842`). Same shape as F1: a summary visit the engine never sampled as a menu, so it has no anchor and the driver cannot steer into it or out of it. It is the battle party's SUMMARY (LOCK_MOVES, no position switch). The two switches left uncompared are at engine frames 38600 / 38770; the 4 before the stop were compared and identical.
- 29802: identical at 12 of 12, ROM ended `engine-trace-end`, but the ROM saw 3 of the engine's 4 SUMMARY opens (the skipped `battle.partySub` at ROM frame 9672); it has no swap SUMMARY visit (0 in its 3 battles), so it says nothing about rpa23.
- Sound (not part of the verdict): 29803 35 and 29804 24 are the unplayed remainder after each driver stop (the compare ran on stretches the ROM never reached); the 0-4 of the finished traces are the known class and not examined.
- **Not covered:** (1) the draft SUMMARY / battle party SUMMARY visits with no engine `summary` anchor (F1, F2) are still a driver blind spot, so a trace with one loses the rest of its compare (2 of 6 here); (2) the 8 position switches after a driver stop (29803's 6, 29804's last 2) are uncompared and unconfirmed; (3) no trace here carries L / D-pad-hold mutations, so rpa23b's `lEqualsA` interplay is not covered; (4) 3 battles per trace, so the persistence of a switched order was seen over at most 2 later battles, not through rounds 2-3.

PAPERCUT: a summary visit that opens and closes without a page or mon change leaves no `summary` sig in the engine's menu list, so the ROM driver has no anchor for it and stops with `stuck-at-unplanned-menu` (2 of 6 traces: draft summary 29803, battle party summary 29804); the engine should emit a `summary` sig for every summary open (or the driver should treat an unanchored `summary` as a stretch to wait out) so such traces keep comparing.

PAPERCUT: `run.sh` over 6 traces with JOBS=2 needs about 15 minutes, longer than a 580 s shell timeout; the timeout kills `run.sh` before `verdicts.txt` / `summary.md` are written (they were not written for the first four traces here), so a batch should be split in two (<= 3 traces each) or run without a timeout in the shell.

PAPERCUT: in `timeline.json` the `buttons` list holds both press and release entries, so `len(buttons)` is twice the number of presses; a press-delivery number for a trace has to count the entries with a key (this section did).

## Evidence (fcs18)

- `.integration/evidence/fcs18/` (gitignored): `game/` (export of f7a0c28208), `commit.txt`, `make.sh`, `list.txt`, `traces/` (6 traces, `.make.log`, `.lines.txt`, `.visits.json`), `run/` (29801-29804; the shell timeout cut the batch short of `summary.md`), `run2/` (29805-29806, `summary.md`, `verdicts.txt`), `run.log`, `run2.log`.
- Tested code: master f7a0c28208e5d65047e271684a31deb6602440e3 (engine and catcher).
- Step time: about 04:22-04:45 UTC, inside the 35-minute cap.

## fct3: the summary anchor gap (fcs18 F1 / F2) closed

Tools only; no src/ change. **Cause** (found by replaying the two stopped traces on the fcs18 export): a summary opens with a 4-frame input lock (`inputLockTicks` 4..1), and `engineMenus.mjs` counted a summary as a menu only once it takes input. The two traces close the visit with a B on the first free frame (ws-29803-off draft SUMMARY: open 113, B at 114 and 117, closed at 117; ws-29804-on-s14 battle party SUMMARY: open 33773, LEFT at 33774, B at 33777), so no sampled frame was "ready", the engine's menu list had no `summary` entry, and the ROM driver had no anchor to wait on or steer out of.

**Change** (`tools/frame-catcher/engineMenus.mjs`, `engineRun.mjs`): `menuOf(st, {openOnly})` can ignore the input lock, and the new `MenuSampler` (the menu list loop of `engineRun.mjs`, moved into the module) records a `summary` entry at the open frame when a visit closes without ever having had a sampled `summary` menu (`info:3:-` at 113, `info:0:-` at 33773). A visit that takes input keeps its list; nothing else in the engine timeline changes, and the ROM driver and `plan.py` needed no change (a short 4-frame summary anchor is waited on like any other, with the fct2 input-task wait). Test: `tests/frameCatcherFct3.test.ts` (draft shape, battle party shape, swap screen shape, a visit that takes input stays as it was, a trace ending inside a visit); all 5 fail without the change. Old default traces: ws-29801-off-s14 on the fcs18 engine (f7a0c28208) with the new catcher has engine and ROM timelines (menus, sounds, buttons, surfaces, digest, ROM menus) byte-identical to fcs18's. A trace that has an unanchored summary visit does gain its entry, by design.

**Engine under test: master fb56b4abf4 (export `.integration/evidence/fct3/game`), plus f7a0c28208 (fcs18's, for the exact F1 / F2 shapes).** `run.sh` JOBS<=2, `nice -n 10`, KEEP=0, mgba venv; separate invocations of at most 2 traces, no shell timeout (nohup, exit files).

| trace | engine | verdict | menus compared | ROM stop | sound diffs | picture diffs | position switches (swap / redraw) |
|---|---|---|---|---|---|---|---|
| ws-29803-off | HEAD fb56b4abf4 | identical | 53/53 (was 0/53) | engine-trace-end (ROM 30732 frames) | 3 | 104 | 6 (3 / 3 on HEAD), all compared |
| ws-29804-on-s14 | HEAD fb56b4abf4 | identical | 50/50 (was 60/67 and stuck) | engine-trace-end (ROM 41428) | 3 | 142 | see below |
| ws-29804-on-s14 | f7a0c28208 (fcs18's game) | identical | 67/67 (was 60/67 and stuck) | engine-trace-end (ROM 41883) | 3 | 178 | 6 (6 / 0), all compared |
| ws-29801-off-s14 | f7a0c28208 | identical | 35/35 | engine-trace-end | 0 | 95 | unchanged from fcs18, timelines byte-identical |
| ws-29801-off-s14 | HEAD fb56b4abf4 | partial: identical at 22 of 37 | 22/37 | stuck-at-unplanned-menu, ROM frame 13098 | 8 | 103 | the same with the OLD catcher |

- **The two stopped traces now reach engine-trace-end.** ws-29803: the 6 swap SUMMARY position switches that went uncompared are all compared (53/53 identical, 6 switches before compared menus); 29804 on the fcs18 game: the F2 visit is anchored (`summary info:0:-` at 33773, ROM `summary` 35075, followed), the 2 switches left over (engine frames 38600 / 38770) and the whole rest of the game are compared, 67/67 identical. **No gameplay difference in any newly compared stretch.**
- **The trace is a button recording, so on HEAD it is a different game than on f7a0c28208.** ws-29804 on HEAD plays the same buttons through the 16 engine commits since f7a0c28208 (not bisected; rpa25 / rpa26 change the move switch's key reads): `visits.mjs` counts 443 position switches (5 swaps, 22 redraws without a swap; 28 swap SUMMARY opens) instead of 6, so the HEAD run is a valid 50/50 compare but not the F2 shape; the F2 proof is the f7 run. ws-29803 on HEAD still has the draft SUMMARY shape.
- **ws-29801 on HEAD stops with `stuck-at-unplanned-menu` at ROM frame 13098 (`battle.action 2` while the driver still waits for the engine's `battle.party` of frame 12548), and this is not the fix:** run with the old catcher (`run4-oldcatcher-head`) the engine and ROM timelines and the verdict are identical (22 of 37, 27 content / 61 timing stretches, 8 sound diffs). Cause: the trace was recorded on f7a0c28208 and its frame-offset presses no longer line up with HEAD's engine; re-make a trace on HEAD before using it as a HEAD baseline (the next step's batch should, with `makeTrace.mjs` on the build under test).
- Not done: L / D-pad-hold mutations, the larger `--summary-visits` batch (next step).

PAPERCUT: a trace made on one engine build is only a valid game on that build (it records buttons, not decisions): replaying fcs18's traces on a later HEAD changed ws-29801 (clean 35/35 on f7a0c28208) to a driver stop and ws-29804 into 443 position switches; `run.sh` could print the commit the trace was made on next to the game under test.

PAPERCUT: `run.sh` run from a `git archive` copy of the workspace outside the pokebench tree (e.g. /tmp) cannot find `vendor/mgba-venv` / the ROM (the ROM stage fails silently into `rom.log`, verdict FAILED, "no findings.json"); run an older catcher from a directory under the repo.

## Evidence (fct3)

- `.integration/evidence/fct3/` (gitignored): `game/` (export of fb56b4abf4), `traces/` (copies of fcs18's three), `run/` (29803, 29804 on HEAD), `run2/` (29801 on HEAD), `run3-f7/` (29804 on f7a0c28208, game at /tmp/g_f7), `run4-oldcatcher-head/` (29801, old catcher on HEAD), `run5-newcatcher-f7/` (29801, new catcher on f7a0c28208), `*.log`, `*.exit`, `go*.sh`.
- Tested code: catcher commit a17fe5517a (fct3) on worker/side-20261223-133424 over master fb56b4abf4.

## fcs19: the swap / battle-party SUMMARY and move switches on the HEAD engine, 10 whole games

Gameplay check of the engine after rpa25 (the move switch's second selector loses key reads) and rpa26 (close-slide drawing under a mon change; the swap Moves-page late window copy), with the fct3 catcher. Doc only; no src/ or tools change (so no importer tests needed).

**Engine under test: worker/side-20261223-135902 HEAD c718f48a9cf38db37d74ad2fc2552825eb0f67fe** (master c718f48a9c, the fct3 merge; a `git archive` export under `.integration/evidence/fcs19/game`). **The traces were made on this same build** (`makeTrace.mjs --game` the export), as fct3's PAPERCUT asks. ROM side: mgba venv with `PYTHONPATH=/srv/pokebench/vendor/libmgba-py`. Mode: the catcher default (NORMAL), no L / hold mutations. `run.sh` JOBS=2, `nice -n 10`, KEEP=0, four invocations of 3 / 3 / 3 / 1 traces under nohup with exit files (no shell timeout); about 37 minutes in all. Traces: `makeTrace.mjs --policy winning-swap --battles 5 --summary-visits 1,1`, seeds 29811-29820, 5 Scene OFF and 5 Scene ON, 5 at streak 14 (`--start-streak 14`, so the swap screen is reached), 5 at streak 0.

| trace | seed | scene | streak | frames (engine) | battles ended / stop | swap SUMMARY | battle-party SUMMARY | move selects | position switches (swapped / redraw) | verdict | menus compared | ROM stop | sound | picture |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ws-29811-off-s14 | 29811 | OFF | 14 | 46368 | 5 / battles | 8 | 10 | 16 | 8 (3 / 5) | identical | 80/80 | engine-trace-end | 0 | 224 |
| ws-29812-on-s14 | 29812 | ON | 14 | 55770 | 3 / round-over | 2 | 12 | 4 | 2 (2 / 0) | identical | 81/81 | engine-trace-end | 0 | 237 |
| ws-29813-off-s14 | 29813 | OFF | 14 | 60000 | 5 / max-frames | 6 | 14 | 8 | 6 (4 / 2) | identical | 103/103 | engine-trace-end | 0 | 180 |
| ws-29814-on-s14 | 29814 | ON | 14 | 38015 | 3 / round-over | 4 | 6 | 7 | 4 (3 / 1) | identical | 55/55 | engine-trace-end | 0 | 1100 |
| ws-29815-off-s14 | 29815 | OFF | 14 | 15699 | 2 / round-over | 2 | 4 | 6 | 2 (2 / 0) | identical | 18/18 | engine-trace-end | 3 | 75 |
| ws-29816-on | 29816 | ON | 0 | 38485 | 3 / round-over | 4 | 8 | 4 | 4 (3 / 1) | identical | 43/43 | engine-trace-end | 1 | 247 |
| ws-29817-off | 29817 | OFF | 0 | 54270 | 5 / battles | 8 | 8 | 11 | 8 (4 / 4) | identical | 99/99 | engine-trace-end | 0 | 177 |
| ws-29818-on | 29818 | ON | 0 | 31899 | 3 / round-over | 4 | 4 | 7 | 4 (4 / 0) | identical | 43/43 | engine-trace-end | 0 | 269 |
| ws-29819-off | 29819 | OFF | 0 | 46429 | 4 / round-over | 4 | 12 | 7 | 4 (4 / 0) | identical | 76/76 | engine-trace-end | 0 | 139 |
| ws-29820-on | 29820 | ON | 0 | 60000 | 3 / max-frames | 6 | 10 | 10 | 6 (4 / 2) | identical | 82/82 | engine-trace-end | 0 | 137 |

(Visits from `visits.mjs --write` on the export. "battles ended / stop": makeTrace's own line: `battles` = the 5 asked for were played, `round-over` = a battle was lost and the challenge ended, `max-frames` = the 60000-frame cap. 29813 played its 5 battles and then hit the cap on the same frame. **29820 was made with `--battles 5` and again with `--battles 4`: both stop at 60000 frames with 3 battles ended** (Scene ON is slow; the 4-battle trace is the one used, it is the same game); no trace was dropped to fewer battles for the cap otherwise. Only 3 of 10 traces reached 5 battles; 5 lost a battle first (29815 already in battle 2).)

Totals: **10 of 10 traces gameplay-identical, 680 of 680 action menus compared, every ROM run ended `engine-trace-end` with every anchor matched (anchorsMatched = anchorsTotal in all 10, 83 to 312)**; no desync, no `stuck-at-unplanned-menu`, 0 `summary-mode-timeout`, 0 `anchor-left-early`. The driver log holds only `anchors-skipped` (the first `draft.cursor`, 1 per trace) and `rescue-a` (29812: 1, 29818: 2). Visits in the 10 games: 177 party-menu opens, 68 submenu opens, **48 swap-screen SUMMARY opens, 88 battle-party SUMMARY opens, 2 draft SUMMARY opens, 80 move selects, 48 move position switches (33 swapped two moves, 15 redrew on the same row), 253 page changes and 61 mon changes** inside summaries. Streak 14: 5 traces, streak 0: 5; Scene OFF 5, ON 5.

**Position switches before a compared menu: 48 of 48** (all 33 swaps too; every trace was compared to its end, so each switch is followed by at least one compared menu; the gameplay compare checks species, HP, item, moves and PP of every party slot in order at every action menu). **Later battles a switched order was seen in:** from the engine's per-menu party list (identical to the ROM's, which the verdict says), a mon whose moves are a permutation of its first-seen order (first seen in either party) shows up in a **later battle in 5 traces: 29814 (battle 2), 29816 (1), 29817 (1 and 3), 29818 (1 and 2), 29820 (1, 2 and 3): 9 battles, 10 mon-battle observations, all identical on the ROM**. The other 5 traces' 15 swaps left no net changed order at any menu (scratch check on 29815: its 2 swaps are the same pair 0<->1 on the same mon, which cancel; the others viewed mons that were not kept, or cancelled the same way). So the persistence of a switched order is confirmed on the ROM through 3 later battles (29820), but only 10 mon-battles and with at most 4 battles per trace; rounds 2-3 were not reached.

Sound (not part of the verdict): 4 differences in 2 traces, all at a battle-party SUMMARY stretch's edge. 29815: "the ROM plays, ours does not" a duck x2, the HITMONCHAN cry and a stop, in the first battle-party SUMMARY of battle 2 (engine 9056-9125 / ROM 9413-9464; the ROM's stretch is 18 frames shorter than ours); 29816: "ours plays, the ROM does not" one stop at the summary stretch of engine frame 32220 (battle 3). Not examined further: no gameplay effect (all following menus identical), the same stretch-edge class as fcs17's ROM `stop`. Pictures are not part of the verdict (the 1100 of 29814 is the ON-scene ROM-only boxes class).

### Findings

- **No gameplay difference in 10 traces / 680 menus; 48 move position switches (33 swapping) and 88 battle-party SUMMARY visits all ahead of identical menus.** So rpa25 / rpa26 and the fct3 anchor hold in whole games in both scenes at streak 0 and 14; the 443-switch oddity of fct3's replay does not occur on a trace made on the build under test (here 2-8 switches per trace).
- No driver gap: no trace stopped early. Whether this batch holds the fcs18 F1 / F2 shape (a summary visit closed with no page or mon change) was not counted per visit; the 2 draft SUMMARY opens (29812, 29819) and the 88 battle-party visits all ran through with their anchors matched.
- **Not covered:** (1) L / D-pad-hold mutations and `lEqualsA` with the SUMMARY switch (out of scope); (2) rounds 2-3 (a lost battle ends 5 of the 10 games by battle 4; the 5-battle cap is rarely reached, Scene ON hits 60000 frames at about 3 battles); (3) the 4 sound differences are not classified beyond "summary stretch edge"; (4) the "switched order seen" count is a heuristic on first-seen order, not a per-switch trace (see the PAPERCUT).

PAPERCUT: `visits.mjs --log` names the SUMMARY visits and switches by frame only; tying a swapped position switch to the mon it moved and to the later battles it shows in needed a scratch script (`.integration/evidence/fcs19/tab.py`, `sw.mjs`); the log should carry the viewed mon's personality / species and the swap screen's `selectedSlot` (`summaryScreen.selectedSlot`).

PAPERCUT: `winning-swap` loses a battle by battle 2-4 in half the seeds, so a "5 battles" batch gives 2-5; for a longer persistence check the policy needs a stronger player or `--battles` must be set high with a lobby tail and the seed chosen with `makeTrace.mjs --scan-only`.

## Evidence (fcs19)

- `.integration/evidence/fcs19/` (gitignored): `game/` (export of c718f48a9c), `commit.txt`, `make.sh`, `list.txt`, `traces/` (10 traces, `.make.log`, `.lines.txt`, `.visits.json`; 29820 also `.make5.log`), `go.sh`, `run1`-`run4` (+ `.log`, `.exit`, `summary.md`, `verdicts.txt`), `verdicts.all`, `visits.out`, `tab.py` / `tab.out`, `table.md`, `sw.mjs`.
- Tested code: c718f48a9cf38db37d74ad2fc2552825eb0f67fe (engine and catcher).
- Step time: about 14:00-14:45 UTC, inside the 75-minute cap.
