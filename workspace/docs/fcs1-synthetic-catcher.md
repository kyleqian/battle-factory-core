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
