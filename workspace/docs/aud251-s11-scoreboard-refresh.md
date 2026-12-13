# aud251: S11 (audio) T2 scoreboard refresh (measurement + one controller fix)

Tested tree: `466ad7724` (tree `683edf05c`), oracles Battle Scene ON `:8012` / OFF `:8014`. Evidence (ignored dir): `.integration/evidence/aud251/` =
`chain/<seed>-<scene>.{req,setup,engine,drive,frozen,tl,cmp,snd}.json` (T2 runs), `chain/summary.log`, `scoreboard.{txt,json}` (first pass, no tail), `scoreboard4.{txt,json}` (final, with tail), `toprows.txt`, `tail/` (Part 2 ROM windows).
Baseline: `docs/aud248-s11-scoreboard.md` (tree `3bf10bbcf`, its Part 1 table). Since then: aud248 Part 2 (stat-change SE emitter), aud249 / aud250 (general
animation SEs), aud242h-l (move-SE lifetimes), cry2 (cry-task samples), psn2.



**Archived sections (2026-12-12, Cleanup 2, cln35):** the 6 sections of 2026-12-09 .. 2026-12-10 moved unchanged to `docs/archive/aud251-s11-scoreboard-refresh-2026-12-10.md`: dig5, dig5b, dig5c, dd2, mtr6 / mtr7, mtr8.

**Archived sections (2026-12-11, Cleanup 2, cln34):** the 4 sections of 2026-12-09 moved unchanged to `docs/archive/aud251-s11-scoreboard-refresh-2026-12-09.md`: mmt1, mmt2, mtr5, t2c1 (dig5 stays with dig5b / dig5c).

**Archived sections (2026-12-09, Cleanup 2, cln32):** the 12 sections of 2026-12-07 (with the recipes rcp11 / rcp12 that rec11 landed) moved unchanged to `docs/archive/aud251-s11-scoreboard-refresh-2026-12-07.md`: rec10, cnf7, t2g1, sth1, slp3, fpr1, cnf8, pz1, hic9, t2f1, rcp11, rcp12.

**Archived sections (2026-12-08, Cleanup 2, cln31):** the 17 sections of 2026-12-06 (with the recipes rfo2 / rcp10 / cnf6 / dgo1 A that rec10 landed) moved unchanged to `docs/archive/aud251-s11-scoreboard-refresh-2026-12-06.md`: rec9, t2i1, hic8, wtk1, lst3, ofh1, dig3, dig4, fsg1, slp2, t2h1, rfo1, cnf5, rfo2, rcp10, cnf6, dgo1.

**Archived sections (2026-12-07, Cleanup 2, cln30):** the 20 sections of 2026-12-05 (with the recipes rcp7 (a) / rcp8 that rec9 landed) moved unchanged to `docs/archive/aud251-s11-scoreboard-refresh-2026-12-05.md`: rec8, t2l1, hic6, cnf3, dig2, sbr2, hic7, cnf4, bsr3, t2k28, bnr1, lst2, fbd1, ibl1, fbd2, chg5, t2j1, rcp7, rcp9, rcp8.

**Archived sections (2026-12-06, Cleanup 2, cln29):** the 21 sections of 2026-12-04 (with the recipes rcp6 / mtr1 that rec8 landed) moved unchanged to `docs/archive/aud251-s11-scoreboard-refresh-2026-12-04.md`: rec7, t2k27, shb2, t2n1, prz3, sid1, bsr1, lst1, sid2, sub2, t2o1, slp1, sub3, cnf2, sid3, lvd1, shb4, sid4, rcp6, t2m1, mtr1.

**Archived sections (2026-12-05, Cleanup 2, cln28):** the 24 sections of 2026-12-03 (with the recipes rcp2 / rcp3 / rcp4 / rcp5 / stk2 that rec7 landed) moved unchanged to `docs/archive/aud251-s11-scoreboard-refresh-2026-12-03.md`: rec6, egb1, hic4, t2k25, hic5, sbc1, lkr2, frz1, chn1, t2k26, syn1, frz2, rst2, ptk1, gdm1, syn2, bdy1, gdm2, rcp1, rcp3, rcp2, rcp4, stk2, rcp5.

**Archived sections (2026-12-04, Cleanup 2, cln27):** the 25 sections of 2026-12-02 (with the recipes ywn1 / hic3 / rsb1 / dvd1 / rsb2 that rec6 landed) moved unchanged to `docs/archive/aud251-s11-scoreboard-refresh-2026-12-02.md`: rec5, fsk1, cnp1, t2r2, stk1, msp1, par2, t2k23, rlc1, lov1, hic1, mix2, hic2, t2k24, cab1, t2q1, lkr1, fpc1, msp2, ibd1, ywn1, hic3, rsb1, dvd1, rsb2.

**Archived sections (2026-12-03, Cleanup 2, cln26):** the 27 sections of 2026-12-01 (with the recipes rcb2 / ovh1 / prs1 / dit1 that rec5 landed) moved unchanged to `docs/archive/aud251-s11-scoreboard-refresh-2026-12-01.md`: t2k20, msx1, dbk1, rec4, nve2, spb2, fix3, lfl1, t2k21, tl1, t2r1, tdb1, ctr1, dtm1, lsk1, ceh1, spk1, t2k22, lfo2, fps2, rcb1, tnt1, dgs1, rcb2, ovh1, prs1, dit1

**Archived sections (2026-12-02, Cleanup 2, cln25):** the 30 sections of 2026-11-30 (with the 2026-11-29 recipes btp3 / rdg1 / tsb1 they landed) moved unchanged to `docs/archive/aud251-s11-scoreboard-refresh-2026-11-30.md`: btp3, rdg1, tsb1, rec3, sdn1, eqd1, sdn2, t2k18, psb1, rsx1, spw1, fix2, lfo1, dlk1, hyp1, rst1, sws1, rhp1, ofr1, t2k19, fcr1, fsw1, mix1, itm1, pft1, pin1b, scf2, rdf1, frs1, asl1

**Archived sections (2026-12-01, Cleanup 2, cln24):** the 20 sections of 2026-11-29 moved unchanged to `docs/archive/aud251-s11-scoreboard-refresh-2026-11-29.md`: rec2, asr2, shb2, cbr1, eti1, ofs1, mhf1, eti2, hpb1, tvo1, fsl1, lhp1, csw1, t2k17, flc1, rsk1, pml1, btn2, sbs1, t2s1

**Archived sections (2026-11-30, Cleanup 2, cln23):** the 25 sections of 2026-11-28 moved unchanged to `docs/archive/aud251-s11-scoreboard-refresh-2026-11-28.md`: asr1, rec1, pdc1, psn4, swr1, rmp1, eqk2, t2u1, ofb1, btp1, pmc2, ofb2, psm1, lsw1, rsl2, t2k16, dig1, fmh1, shb1, pin1, lsd3, gdl1, t2t1, hbt1, sty1

**Archived sections (2026-11-29, Cleanup 2, cln22):** the 27 sections of 2026-11-27 moved unchanged to `docs/archive/aud251-s11-scoreboard-refresh-2026-11-27.md`: rcp1, rcp2, fsm1, trb1, t2w1, jyx1, plk1, rcg1, chb1, chb2, lfh1, bbk1, s13a, trt1, ohs1, chb3, t2k15, eqk1, ldl1, pau1, atr1, t2v1, rzw1, cvt1, psn2, psn3, ibg1.

**Archived sections (2026-11-28, Cleanup 2, cln21):** the 23 sections of 2026-11-26 moved unchanged to `docs/archive/aud251-s11-scoreboard-refresh-2026-11-26.md`: fpl3, prz2, fold1, t2x1, mho1, lsd2, sse1, fix1, sac1, ofp1, sac2, mhc1, t2y1, spl2, oxr1, etk1, lkc1, oxr2, etk2, mhe1, frc1, ark1, t2z1.

**Archived sections (2026-11-27, Cleanup 2, cln20):** the 97 sections of 2026-11-23 .. 2026-11-25 moved unchanged to `docs/archive/aud251-s11-scoreboard-refresh-2026-11-23-to-25.md`: aic1m, ldw1, fkt1, ohr1, rsl1, ldw2, t2k8, ptc1, fbp1, fpf1, ptc2, kse1, ttf1, swi1, bht1, pmc1, hsw1, ztl1, mhs1, bwf1, cfa1, ohr2, bwf2, t2k9, cfm1, lrm1, stm1, tnm1, ohm1, ssm1, ihm1, lpm1, mhm1, lcm1, ecm1, bcm1, fpm1, chp1, mem1, crs1, lrl1, fpl1, mhl1, ssl1, msc1, tnl1, ihl1, t2k10, pmk1, kst1, fcl1, cfx1, snr1, cre1, ttb1, mtl1, sdb1, mmc1, fpr1, mlb1, hic1, dgt1, opr1, lpa1, t2k11, rca1, wcl1, tkc1, lnd1, fpl2, rcl1, nve1, cbf1, t2k12, chs1, fpi1, sef1, pe1, eqh1, hih1, upr1, t2k13, t13a, hpf3, t13b, t13c, wfb1, sdt1, clp1, ctp1, t2k14, fps1, prz1, fbs1, wsh3, sbr1, rar1.

**Archived sections (2026-11-26, Cleanup 2):** the 80 sections of 2026-11-17 .. 2026-11-22 moved unchanged to `docs/archive/aud251-s11-scoreboard-refresh-2026-11-17-to-22.md`: aud255, t2cls, eru1, eru2, aud256, aud257, aud258, aud259, aud260, aud261, aud262, aud263, t2off, out1, out2, t2r, ctl1, t2o, c1k, t2n, gsp1m, hcr1m, fsc1m, hcr1, hcr1b, gsp2 / gsp2b, hcr1c, fsc1, hcr2, hcr2b, hcr2c, hcr2d, fsc2m, chg1, hcr3m, b4m, drv1, b4l, t2k, stc1, hcr3, b4l2, bdt1, gsp3, fch1, stc2, t2k2, chg2, hie5, eqk1, itm1, mxp1, t2k3, fch2m, hie6m, hse1m, g180m, t68m, hse2, chg4, hie7, t2k4, drv2, bbk1, etp3, t2k5, shb1, fsi1, ekd1, cfs1, sep1, sbm1, swt1, t2k6, rcv1, pso1, ftp1, ohs1, t2k7, fsl1m. Later sections stay below.

## Commands (identical to aud248)

```sh
# per seed / scene: request -> ROM setup -> engine replay -> closed-loop ROM drive -> timeline -> compare, then the ROM sound pass (hybrid lab on the frozen trace)
nice -n 19 tools/audio/aud248RunSeed.sh SEED on|off .integration/evidence/aud251/chain      # 2 at a time (xargs -P 2); 41 runs, ~55 min wall on a loaded box
python3 tools/audio/soundScoreboard.py .integration/evidence/aud251/chain --out .integration/evidence/aud251/scoreboard4.json   # the first pass ran before the Part 2 tail (see below)
```

Seeds unchanged: ON 21 (`2 6 165 499 830 1028 1415 1914 2230 2741 3158 3738 4235 4686 5063 5569 6079 6912 7295 8108 8612`), OFF 20
(`2 165 499 830 1028 1415 1914 2230 2741 3158 3738 4235 4686 5063 5569 6079 6568 6912 7295 7682`). **All 41 still align to battle end** (every engine state
matched, drive stop = outcome, 0 chain FAIL), so no seed needed replacing from the pool rule.

score9 (`tools/integration/score9/score9.sh`, its header is the full usage): `score9.sh NAME [on|off|both] [--corpora ...] [--base NAME]` starts a detached run, `--wait NAME [SECONDS]` / `--status NAME` poll it and (sdf1) both print one `cells: N of M done` line after the cell grid. Diff two FINISHED runs per (corpus, scene, seed, segment) with `python3 tools/integration/score9/segdiff.py RUN_A RUN_B [--corpora t2j,t2d] [--scene on|off|both] [--top N] [--min-delta K] [--json]` (a run dir or a NAME, resolved like `--base`): per cell the mass A -> B (delta = B - A, + = B worse) and the top-N windows (seed, segment `menuK` / `resK`, mass A -> B, the first differing ROM row with the engine's offset in A and in B), ranked by |delta|; a cell missing or not `done` in one run is a message; it only reads `OUT/cells` and the per-seed `*.{engine,drive,snd}.json`, about 35 s for 46 cells. Test: `tests/score9SegDiff.test.ts`.

Per-lab ROM vs engine timing (the b4m / bdt1 / gsp3 labs): `tools/integration/labCompare.sh LAB.json...` (cln12; `tools/battle-lab/README.md` "Lab compare"), not the per-step `b4mRun.sh` / `bdt1Run.sh` / `gsp3Cmp.py` copies.

## Family table, before (aud248 Part 1) vs now

Rows: matched `exact` (same offset from the segment start) / `offset` (matched, different offset) / ROM-only `missing` / engine-only `extra`.

| family | ON missing before -> now | ON extra before -> now | ON exact+offset before -> now | OFF missing before -> now | OFF extra before -> now | OFF exact+offset before -> now |
|---|---|---|---|---|---|---|
| move-animation SE | 1569 -> **206** | 0 -> 0 | 2422 -> 3785 | 0 -> 0 | 0 -> 0 | 0 -> 0 |
| stat-change SE (239 / 245) | 85 -> **15** | 0 -> 0 | 0 -> 70 | 89 -> **0** | 0 -> 0 | 0 -> 89 |
| cries | 8 -> **0** | 0 -> 0 | 163 -> 171 | 0 -> 0 | 0 -> 0 | 161 -> 161 |
| battle-controller SE | 17 -> 19 | 31 -> **17** | 610 -> 624 | 6 -> 6 | 20 -> **4** | 695 -> 711 |
| BGM | 0 -> 0 | 5 -> **0** | 0 -> 5 | 0 -> 0 | 4 -> **0** | 0 -> 4 |
| fanfare / screen SE | 0 / 0 | 0 / 0 | 0 | 0 / 0 | 0 / 0 | 0 |
| **total** | 1679 -> **240** | 36 -> **17** | 3195 -> 4655 | 95 -> **6** | 24 -> **4** | 856 -> 965 |

Now (full counts, after Part 2's tail window below): ON exact 337 / offset 4318 / missing 240 / extra 17; OFF exact 34 / offset 931 / missing 6 / extra 4. Without the tail (first pass of the 41 runs): ON 238 / 36, OFF 6 / 24; the controller and BGM rows of this table are the tail-window figures.
Matched-row frame delta (engine minus ROM, from segment start): move-animation SE median -2 (p10 -20, p90 +6), controller SE -5 / -3 (ON / OFF), cries -9 / -7, stat-change -2 / +2: same character as aud248 (engine a few frames early; ordered content matches, few exact offsets).
SE_SHINY (102), 107 ROM-only rows in aud248 Scene ON, is gone from the list (the shiny sparkle is now emitted with the general animation sounds).

## Top ROM-only / engine-only rows per scene (kind, id, count over the seeds)

Scene ON: missing SE_M_CONFUSE_RAY 196 x65, SE_M_ENCORE 222 x18, SE_M_STAT_INCREASE 239 x15, SE_M_ROCK_THROW 131 x15, SE_EFFECTIVE 13 x15, SE_M_THUNDERBOLT 118 x12, SE_M_COMET_PUNCH 139 x12,
SE_M_SWAGGER2 194 x8, SE_M_ABSORB_2 179 x8, SE_M_BIND 170 x8, SE_M_STRENGTH 214 / SE_M_METRONOME 186 / SE_M_MEGA_KICK 140 / SE_M_TRI_ATTACK2 221 / SE_M_MORNING_SUN 228 x6 each, then 21 more ids at 1-5.
Engine-only (with tail): SE_EFFECTIVE 13 x15, SE_BALL_OPEN 15 x2 (no-tail pass: x16, plus MUS_VICTORY_TRAINER 412 x5).
Scene OFF: no move-animation row at all. missing SE_EFFECTIVE 13 x4, SE_LOW_HEALTH 90 x1, SE_BALL_OPEN 15 x1; engine-only SE_EFFECTIVE 13 x4 (no-tail pass: SE_BALL_OPEN x16, victory BGM x4 as well).

## Re-ranked gap list

| # | family (scene) | rows | note |
|---|---|---|---|
| 1 | move-animation SE (ON) | 206 missing (was 1569): Confuse Ray 65, Encore 18, Rock Throw 15, Thunderbolt 12, Comet Punch 12, Swagger / Absorb / Bind 8 each | the other worker's lifetime family (ISSUES #219); long tail, now 13% of aud248's size |
| 2 | controller (both) | 17 ON / 4 OFF extra (was 31 / 20: SE_EFFECTIVE x15 / x4 pairs in seed 2741 plus SE_BALL_OPEN x2 ON), 19 / 6 missing | the artifact half is closed (Part 2); the rest is an ordering / pan difference in seed 2741 and 2 + 3 SE_BALL_OPEN rows ON in a different place |
| 3 | stat-change SE (ON) | 15 missing (OFF 0) | secondary-effect stat changes the presentation does not run as a `stats-change` command (aud248 Part 2 "not closed") |
| 4 | frame offsets | 4318 ON / 931 OFF matched at a different offset, median -2..-9 | presentation lengths, not content; aud243d section 5 |
| closed since aud248 | cries (8 -> 0), SE_SHINY (107 -> 0), stat-change OFF (89 -> 0) | | |

Not re-measured: T1 census classes (declined bodies BEAT UP / WITHDRAW / ROCK SMASH, gated ops, cry-task, pan-task): only the T2 table was in scope; the aud242k / l entries in `PROGRESS.md` hold the latest T1 gated count (0..99 ON 308).
S11 stays "not met" (acceptance is the 0..999 census at 0 missing / 0 extra).

## Part 2: the controller "extras" are window-end artifacts (tooling fix, no `src/` change)

Cause: `romDriveSeed.sh` stops the closed-loop drive at `gBattleOutcome != 0` and the sound pass replays only those frames, so the ROM window of the last resolution ends before the victory BGM
(`PlayBGM(MUS_VICTORY_TRAINER)`, ROM +22 after the last faint box is dismissed) and before the loss path's `returnopponentmon1toball` SE_BALL_OPEN; the engine plays both (aud241c-proven: `src/engine/battleEndSounds.ts:35`, `:70`).
Proof: `soundEventProbe.py lab` on the frozen trace plus 500 idle frames (`.integration/evidence/aud251/tail/`, Scene OFF seeds 2, 499, 1028): the ROM plays victory BGM 412 at +377 (window end +376) and SE_BALL_OPEN 15 at +350 / +975 (window ends +343 / +968)
and the ordered rows equal the engine's (pinned: `tests/aud251OutcomeTail.test.ts`, `tests/fixtures/aud251-outcome-tail.json`; engine-minus-ROM offsets 0..+28 / -29..0 per row).
Fix: `tools/audio/aud248RunSeed.sh` appends `AUD_TAIL_FRAMES` (default 500) idle frames to the frozen trace for the sound pass (`<seed>-<scene>.frozen-tail.json`); the matched rows of the pre-existing windows are the same ROM frames.
All 29 ROM-only-window extras of SE 15 / BGM 412 lay in the last resolution of their run (checked on the no-tail pass); the whole 41-run table was re-run with the tail. Result: BGM extras 5 / 4 -> 0 (all 9 now matched, offsets -71..+23), SE 15 extras 16 -> 2 ON / 0 OFF.
Not closed: ON SE_BALL_OPEN 2 extra + 3 missing (a different position in the last resolution of a few ON seeds; not looked at), SE_EFFECTIVE pairs in seed 2741 (missing + extra at neighbouring offsets), SE_LOW_HEALTH 90 x1.
Sound-only by construction: tooling and a test fixture only, no `src/` change (frame hashes and census commands untouched).

## aud252: controller rows left after Part 2 (sound-only fixes, `src/engine/battleHitSounds.ts`, `battleEndSounds.ts`, `tickSounds.ts`)

Same 41 seeds and chain (rescored with `tools/audio/aud249Rescore.sh` on the ROM files of aud251; the engine side is ~7 s / seed). Battle-controller SE, before (aud251 + the engine at `fcaa41542`) -> now:

| | ON missing | ON extra | OFF missing | OFF extra |
|---|---|---|---|---|
| SE_EFFECTIVE 13 pairs (item 1) | 19 -> **4** (all controller rows) | 17 -> **2** | 6 -> **2** | 4 -> **0** |
| SE_BALL_OPEN 15, loss path (item 2) | 4 -> **2** | 2 -> **0** | 2 -> 2 | 0 -> 0 |

**(1) End-turn weather damage pans by `gBattlerTarget`, not by the damaged battler** (seed 2741). `BattleScript_DamagingWeatherLoop` runs `effectivenesssound; hitanimation BS_ATTACKER`
(`data/battle_scripts_1.s:3212`). `Cmd_effectivenesssound` (`battle_script_commands.c`) plays through `gActiveBattler = gBattlerTarget`, and `PlayerHandlePlaySE` pans by that battler's side (player -64, else +63).
`DoFieldEndTurnEffects` (`battle_util.c:1186-1191`) sets `gBattlerTarget` to the first present battler, the player, before the loop, so the SE is **always -64**, also when the opponent takes the damage.
The engine panned by the damaged battler (so the opponent's hit played +63 and the pair sat at neighbouring rows of the scoreboard). `effectivenessSong` now carries `weatherLoop` (event provenance `sourceLabel === "BattleScript_DamagingWeatherLoop"`)
and `emitBattleHitSounds` pans such a row by battler 0. ROM window: `tools/audio/fixtures/aud252-hail-damage-player.json` (Scene ON Hail lab: Rattata Lv50 Hail vs Lv12 Rattata Seismic Toss, step mode, 1500 frames):
the ROM plays SE 13 at 579 / 988 / 1136, all pan -64, the second one damaging the opponent; ours are the same rows, engine-minus-ROM -8 / -2 / -10 (presentation length, not this step). `tests/aud252EndTurnSounds.test.ts`
(registered in `tests/audioProbeFixtures.test.ts`).

**(2) The loss path's SE_BALL_OPEN is `returnopponentmon1toball`, which runs after the turn's remaining commands.** `BattleScript_LocalBattleLostPrintTrainersWinText` (`battle_scripts_1.s:2960-2968`) is entered from
`HandleEndTurn_BattleLost`, i.e. after anything else the turn's script still does. The engine fired the ball open at the faint box's dismissal + 24 (`OPPONENT_BALL_OPEN_AFTER_FAINT_DISMISS`, calibrated on the
aud241c windows, where nothing lies between the two). When the opponent has a held-item effect to run after the faint (Shell Bell heal, ON seeds 1914 / 2230, and 25 / 61 / 73 in the census) the SE fell inside the
HELD_ITEM_EFFECT animation: engine SE 15 at the item's first SE + 5, ROM after its last one + 182 (1914 ON: ROM `16, 5, 152, 152, 152, 228, 102, 15`; the engine had `16, 5, 152, 15, 152, 152, 228, 102`).
Now `emitLossBallOpenSound` (`battleEndSounds.ts`, called from `tickSounds.ts`) plays it `OPPONENT_BALL_OPEN_AFTER_RETURN_TO_BALL = 22` ticks after the first tick of the presented
`sprite-visibility` command whose provenance is `BattleScript_LocalBattleLostPrintTrainersWinText` (the ball-return command); the old dismissal branch is gone. 22 is the measured delta that keeps both
aud241c loss windows frame-exact (`aud241c-loss-on-window` / `-off-window`, deltas 0): there the return-to-ball command starts 2 ticks after the faint box's dismissal (24 - 22).
Pinned by `tests/aud252LossBallOpen.test.ts` (live `soundCensusRomReplay.ts replay` of seeds 1914 / 2230 Scene ON from `tests/fixtures/aud252-loss-itemeffect.json` = T2 setup + the ROM's rows from the faint SE on):
same ordered rows as the ROM, engine-minus-ROM of the ball open **+1 / +14** (it was -364 / -350 before). OFF: 1914 / 2230 ball-open error 168 -> 19 / 18.

Acceptance: census seeds 0..99 (`lsd194Census.sh`, `6d6b5cf36` vs `0a61fd169`): commands identical 100 / 100 in Scene ON and in Scene OFF; `soundCensusDelta.py` arm-vs-arm: 95 / 100 seeds identical in each scene,
the 5 that move differ only in SE 15 rows (no other row or frame changed; the shifts are the loss-path ball opens, +187 / +365 where an item effect now sits before it). `compare:differential` on the Hail / Spark traces
(`--base fcaa41542`): 133 captures byte-identical. T2 rescore: ON controller missing 19 -> 2 and extra 17 -> 0, OFF 6 -> 2 / 4 -> 0.

**(3) Scene ON Double Team: the stat SE lives in the move window, not in a stats-change command.** The 15 ROM-only SE 239 rows of aud251 were not secondary effects (Metal Claw / Steel Wing) but Double Team
(seed 2 x5 and the other ON seeds): sc106 presents its STATS_CHANGE inside the 230-row live move window (`STATS_CHANGE_OWNING_LIVE_MOVE_IDS`, `battleResolutionPresentation.ts`), so there is no `stats-change` command and
`emitStatsChangeSounds` stayed silent. `General_StatsChange` plays SE_M_STAT_INCREASE (`battle_anim_utility_funcs.c`) with pan SOUND_PAN_ATTACKER; the ROM rows are **34 frames after the last SE_M_DOUBLE_TEAM** (script row 131 + 34 = 165,
seed 2 ROM 1174 -> 1208, 3121 -> 3155, 4420 -> 4454, pan +64 for the opponent). `emitDoubleTeamStatsChangeSound` (`battleHitSounds.ts`, called from `tickSounds.ts`) emits it from the live move source age
(`age - 8 == 165`, the same clock as the move's SEs) only when the segment's next events (before the next USEDMOVE) hold a STATS_CHANGE animation of the attacker (so not at +6). Pinned by
`tests/aud252DoubleTeamStatSe.test.ts` (live replay of T2 seed 2 ON from `tests/fixtures/aud252-doubleteam-statse.json`: same 135 / 239 rows and pans as the ROM, the 239 gap to the last 135 = 34 as the ROM; the rows
carry the move's own presentation residual, e.g. -22 / +82 / +136). T2 ON: stat-change SE missing 15 -> **0**, extra 0. Census 0..99 ON (`0a61fd169` vs `2a5b424a9`): commands 100 / 100 identical; sound differs
only by added SE 239 rows (18 pan -64, 14 pan +64); differential (`--base 441805b40`, Hail / Spark traces): 90 captures byte-identical. Scene OFF is unchanged (its Double Team has a stats-change command).
Not modelled: a Substitute behind the Double Team user (the ROM skips the stats animation; the live window does not either). Metal Claw / Steel Wing secondary effects: the lab fixtures show the engine's staged roll does not
run the effect; no ROM-only 239 row in T2 comes from them, so that gap is not measured (`tests/aud248StatChangeSounds.test.ts` keeps the named null residuals).

Still open (controller family) at the end of aud252 was the opponent's AI switch and SE_LOW_HEALTH 90; both are handled in the next section.

## aud253: the opponent's AI mid-battle switch, SE_LOW_HEALTH at the player's switch-in (sound-only: `battleStartSounds.ts`, `midBattleOpponentPartySummary.ts`, `screenSounds.ts`)

Evidence: `.integration/evidence/aud253/` (ROM step windows `2741-off-step.json` / `2-on-lowhp.json`, rescored chain files `chain/`); committed windows `tools/audio/fixtures/aud253-ai-switch-2741-off.json`, `aud253-lowhp-switchin-2-on.json`.

**(1) AI switch (seed 2741 res5).** The ROM path is `BattleScript_ActionSwitch`: printstring RETURNMON, `returnatktoball` (`EmitReturnMonToBall`; SE_BALL_OPEN 2 ticks into the ball return), `drawpartystatussummary`
(SE 114 pan 0), printstring SWITCHINMON, `hidepartystatussummary`, `switchinanim` (SE_BALL_OPEN at +18, the cry +16). ROM step window (OFF, hooks on the controller emits): SE 15 at 2821, 114 at 2852 (31 later),
SE 15 at 3007 (155 after the 114), cry 57 at 3023. The kernel's AI switch emits only draw-party-status-summary / switch / SWITCHINMON / hide / switch-in-animation (no RETURNMON, no return-to-ball), so the recall
SE_BALL_OPEN was missing and the whole sequence is **~75-77 frames shorter than the ROM's** (the RETURNMON message + ball-return animation, a presentation gap, out of scope: pixels). Sounds keep following the engine's own
presentation, with one new row: the recall SE_BALL_OPEN rides the tick of an opponent `party-summary` draw with no lead (a draw after an opponent faint has `OPPONENT_SUMMARY_FAINT_LEAD_FRAMES`, so it is not
an AI switch), ahead of the tray SE (`emitOpponentPartySummarySounds`). Pinned by `tests/aud253AiSwitchLowHp.test.ts` (live replay of seed 2741 OFF): same four rows in the ROM's order; engine minus ROM = +31 (recall ball open: the ROM's
is 31 earlier than the tray SE), 0, -2, -2 (send-in ball open / cry).

**(2) SE_LOW_HEALTH 90 (seed 2).** Not a hit: it is `HandleLowHpMusicChange` called by `SwitchIn_HandleSoundAndEnd` (`battle_controller_player.c:1087`) on the frame the cry is done and the BGM is restored
(`m4aMPlayVolumeControl 0x100`), when the incoming mon's bar is red (a Blastoise at low HP switched in, 9). Two parts were missing: the call itself, and the BGM restore, which the engine schedules only for known cry lengths and a WEAK
(CRY_MODE_WEAK, pitch 15000) cry's length was known for Onix only. `startCry` / `playSendOutCry` take an on-restore callback; the player's mid-battle switch-in passes `handleLowHpMusicChange(hp, maxHP)`. `WEAK_CRY_FRAMES` gains the
species measured in the aud251 chain windows (duck-to-restore 62 / 25 / 65 / 54 frames for 9 / 83 / 130 / 198, i.e. length 61 / 24 / 64 / 53; the model `ceil(2^(360/3072) * native)+3` fits 3 of 5, not used). Scene OFF: the SE is on the restore frame (seed 2 OFF res: restore 7148 = SE 90 7148).
**Scene ON: SE 90 comes 71 frames after the restore** (window 10860+200: restore 10948, `HandleLowHpMusicChange` 11019; the healthbox's special animation still runs): one oracle window, taken as a constant
(`SWITCH_IN_LOW_HP_AFTER_RESTORE_SCENE_ON`, chosen by the segment's NO_ANIMATIONS hit marker); seed 2 ON is exact (engine minus ROM 0 for the cry, both ducks and the SE). Pinned by the same test (seed 2 ON). Not wired: the
party-menu forced send-out (`emitPartySendOutSounds`: no scene flag there, no low-HP ROM window; the faint-replacement low-HP SE is still unmodelled) and WEAK species without a measured length (their restore, and so this SE, stay silent).

T2 rescore (current engine, ROM files reused: `aud249Rescore.sh`, seeds 2 and 2741 both scenes): controller SE missing / extra **0 / 0** in OFF and in ON (before this step ON missing 6 / extra 4 and OFF missing 6 / extra 4 on these two seeds,
of which SE 15 / 90 and the SE 13 pair were aud252's and this step's); ON still lists the move-animation SE rows (se 214 / 123 / 131 ..., other worker). Census 0..99 (`lsd194Census.sh`, `2cdf86ba3` vs `7a8b8cec4`): commands identical 100 / 100 in
Scene ON and OFF; `soundCensusDelta.py`: 88 / 100 seeds identical in each scene, the 12 that move differ only by added rows: 11 x SE 15 (the AI-switch recall, 11 AI switches in 100 seeds) and 1 x duck 476 (a WEAK restore); no
other row moved. Only seed 2741 has a ROM window for the AI-switch recall; the other 10 AI-switch seeds are unmeasured. `compare:differential` (`--base 2cdf86ba3`, `turn5-switchin` / `turn13-switchin`): 483 captures byte-identical.

Still open (ais1, `docs/ais1-ai-switch-withdraw.md`, closed the AI switch's RETURNMON text + ball return and moved the recall SE to its ROM frame): the forced party-menu send-out low-HP SE, WEAK cry lengths for the other species, and the Scene ON +71 constant needs a second window.

## aud254: the forced send-in's low-HP SE, the Scene ON low-HP delay model, the restore-vs-next-cry order (sound-only: `screenSounds.ts`, `battleStartSounds.ts`)

Source: `SwitchIn_HandleSoundAndEnd` (`battle_controller_player.c:1087`) is shared by the voluntary and the forced (after a faint, party menu) send-in: once the healthbox slide and the cry are done (Scene ON also the back-sprite animation,
`SpriteCB_PlayerMonFromBall` -> `BattleAnimateBackSprite`) it runs `m4aMPlayVolumeControl(BGM, 0x100)` and `HandleLowHpMusicChange` (SE_LOW_HEALTH if red, else a logged stop of 90). Callback order: `main.c:190-194` runs callback1 (the battle
controllers and scripts) before callback2 (`RunTasks`), so `PlayCry_ByMode` (counter = 2, `sound.c:316`) beats `Task_DuckBGMForPokemonCry` (`sound.c:542`) on a shared frame.

(1) Forced send-in: `emitPartySendOutSounds` now schedules `handleLowHpMusicChange` at the controller end, `blankStart - 13` in the party-menu send-out elapsed domain (= B + D - 2, `switchInTail.ts`'s forced switch-in duration D; `blankStart` = B + D + 11), at the
restore frame when that is already past. (2) The Scene ON "+71 after the restore" constant is gone: both the mid-battle switch-in and the forced send-in use one model, delay after the cry start = D - 65 (D = `sceneOn/OffPlayerForcedSwitchInDuration`),
from the cry's restore. The second ROM window (seed 237 T2 chain, `aud248RunSeed.sh 237 on|off`; other species, other pan) refutes the constant: cry -> SE 90 / stop 90 is ROM 36 (Gligar) and 28 (Pupitar) in OFF, 86 and 38 in ON, engine the same; the +71 rule was right
for Blastoise (seed 2, ON, still exact: 133) and wrong by -10 (Pupitar) / +50 (Gligar) for these. OFF Pupitar's SE (10/164, red) is on the restore frame (controller end 26 < restore 28), as the ROM. (3) seed 71 ON: no natural ROM window has a restore on a
cry-start frame (scan of the three T2 chains: none), so it is argued from source: the restore task is flagged and runs after the frame's other scheduled sounds, a cry starting on that frame supersedes it (no restore row; the next restore is the new cry's). ROM
evidence for the same-frame order of ordinary rows: the restore duck follows an SE of the same frame (`aud242e-toxic-player` 366, `faint-cry-length-129` 257, `71-on` 1641).

Fixtures / tests: `tools/audio/fixtures/aud254-forced-sendin-237-{off,on}.json` (ROM step windows, registered in `tests/audioProbeFixtures.test.ts`); `tests/fixtures/aud254-switchin-lowhp.json` + `tests/aud254SwitchInLowHp.test.ts` (4 windows: Gligar
healthy and Pupitar red, both scenes; engine minus ROM 0 on every row incl. the SE / stop 90); `tests/aud254CryRestoreOrder.test.ts` (restore vs next-cry, same frame / one frame later).

Acceptance: census 0..99 (`lsd194Census.ts` in place, `75338ad61` vs HEAD): commands identical 100 / 100 in Scene ON and OFF (`rst197CensusDelta.py`). `soundCensusDelta.py`: 98 / 100 seeds identical in each scene; the 4 that move (all intended):
OFF seed 95: SE 90 added at the forced send-in's controller end (5553) and the later SE 90 (5998) gone, since the loop is already playing (`lowHpPlaying`); ON seed 95: the same pair (+SE 90 6837, -SE 90 7474) and the healthy voluntary switch-in's stop 90 moved 3778 -> 3707
(+71 constant -> model, -71); ON seed 71: one duck 476 removed (the restore on the next faint cry's frame, 1642); OFF seed 21: an order-only change on one frame (6541: duck 256 restore now after stop 90 / bgm 412, the battle-end rows are callback1's). Count: +2 SE 90, -2 SE 90,
1 stop 90 moved, -1 duck, 1 order swap. `compare:differential` (`--base 75338ad61`, `turn5-faint`, `turn13-dragonbreath-faint`, `turn5-switchin`, `turn13-switchin`): 734 captures byte-identical. Gates: `typecheck` 0, `test:gate` 362 files green, `tests/aud2*` + `tests/cry*` 46 files green.

Caveats: the census battle is not the T2 replay's battle (different player sets), so most red-bar census events do not reproduce in a ROM chain; only seed 237 does (Pupitar 10/164), so the SE side rests on that seed's windows (two species, two scenes, one forced and one voluntary-shaped model).
The seed 21 order swap has no ROM window. Both coincidence cases (3) are source-argued.

Sections of the 2026-12-08 run (rec11, t2e1, hds1, mtr2, rls1, rls2, etk1, pzw1, mtr3, mix3, cnf9, cnf10, mtr4, fx1, t2d1) are in `docs/archive/aud251-s11-scoreboard-refresh-2026-12-08.md` (cln33).

## mtr9 (2026-12-11, integration lane, base `f91ab866b`): Poison Gas live Scene ON adapter, 1 of the 36

One Metronome-only move landed (adapter commit `a5d4909c0` + script-SE commit `dbac1198b`, the mtr6 precedent). The other candidates probed were dropped, not committed: each one needs RNG-driven sprites or several unsolved sprite-order / palette-blend plans, and a hand-guessed approximation would break the dense ROM-exact bar.

| move (id) | live adapter | dense fixtures | script SEs |
|---|---|---|---|
| Poison Gas (139) | `src/animation/poisonGas.ts`: six `gPoisonGasCloudSpriteTemplate` clouds (64-tick sine-wobbled run, 80-tick drift behind / in front of the monbg target, exit run) alpha-blended over the BG-only backdrop with the target's BG layer depth-sorted against them, then the target's purple blend cycle; 14 idle lead rows; `C_LEAD_WINDOW_ADJUST` `[139, 2]` | 245 rows, both orientations, ROM-exact 245/245, twice fresh (`tools/integration/fixtures/mtr9-poisongas-live-receipt.json`) | `POISON_GAS_OPS` hand-written in `animSoundOps.ts`: six SE_M_MIST playsewithpan (pan -64), the looped `loopsewithpan` written as its own row, last SE pan +63; direct labs `mvs1-poisongas-{player,opp}-on` and `mtr9-poisongas-next-{player,opp}-on` ROM == engine (12 SE rows, both orientations) |

Surrounding-timing labs (`labCompare --scene on`, engine seed 10 makes Poison Gas hit and reproduce the ROM damage): prints 4/4 and SE rows 26/26 exact at +0 (20 SE rows pinned in `mtr9SurroundingLabs.test.ts`).

Dropped, with the reason found by probing: Waterfall (127; RNG-drifting bubbles and the rising-water hit, plus sprite-order words), Twister (239; random-position hitsplats), Water Sport (346; RNG droplet task), Powder Snow (181; 288 rows, 14 snowballs, a BG|battlers palette blend, ice-crystal hits with affine / slot order), Leech Life (141; needle + AbsorbEffect + HealingEffect sprite-order plans + BG blend).

| gate | result |
|---|---|
| `npm run typecheck` (before the score9 snapshot) | exit 0 (4 m 36 s) |
| census 0..199, both scenes (`f91ab866b` vs `dbac1198b`, `LSD194_CENSUS_JOBS=2`, explicit commits, `rst197CensusDelta.py --digest --sound`) | ON flat events + segmentation (eventsDigest) identical 200 / 200, 0 changed battles (63,867 commands), soundDigest changed 0; OFF identical 200 / 200, 0 changed (62,469 commands), soundDigest changed 0 |
| score9, both scenes, 23 corpora (T2H held out), `dbac1198b` snapshot (`srcTree f9117060e495`, diff none) vs `final-f91ab866b` | **0 missing / 0 extra**, **+0** in every cell (46 / 46) and every cumulative tuning row (ON 89,067 exact / 39,278 mass, OFF 17,796 / 6,722) |
| importers of every file changed vs `f91ab866b` (50 explicit `git diff --relative --name-only` paths, 1,071 test files, 43 batches of 25) | **1,071 files run, 1,071 passed, 0 failed** (10,588 tests: 10,569 passed, 0 failed, the rest skipped) |
| pins (`liveStatusImplementedCount`, `factoryAnimationInventory`, `land97IdleLeadRows`, `audioProbeFixtures`, `liveShadowRows`, `dl4AnimAssets`, `mvs1CalledMoveSounds`, `iu120RowsMirror`, `shp116ShadowPunchTiming`, `fsn1FirstUseSounds`, `liveMtr9Adapters`, `mtr9SurroundingLabs`) + `animationBoundaryRatchet` | pass (inside the importer set) |

Remaining Metronome-only moves without a live adapter: **35** (36 - Poison Gas): 17 Wing Attack, 31 Fury Attack, 45 Growl, 54 Mist, 81 String Shot, 84 Thundershock, 99 Rage, 100 Teleport, 119 Mirror Move, 127 Waterfall, 130 Skull Bash, 134 Kinesis, 141 Leech Life, 150 Splash, 160 Conversion, 170 Mind Reader, 177 Aeroblast, 181 Powder Snow, 199 Lock-On, 221 Sacred Fire, 239 Twister, 267 Nature Power, 268 Charge, 274 Assist, 286 Imprison, 293 Camouflage, 307 Blast Burn, 308 Hydro Cannon, 311 Weather Ball, 331 Bullet Seed, 333 Icicle Spear, 338 Frenzy Plant, 344 Volt Tackle, 346 Water Sport, 354 Psycho Boost. The five probed-and-dropped moves above (127, 141, 181, 239, 346) are the expensive ones; the not-yet-probed single-sprite or palette-only bodies (Growl, Mist, Teleport, Splash, Conversion, Mind Reader, Lock-On, Camouflage, Imprison, Charge) look cheaper next.

Evidence: `.integration/evidence/mtr9/` (cen/ jsonl shards, delta-{on,off}.txt, score9-compare.txt, importers/, lc1-3 labCompare outputs, typecheck.log), `.integration/evidence/score9/mtr9/`.

PAPERCUT: `importers.sh run` batches still run past a single 600 s tool call for a ~1,000-file set (43 batches, ~50 min wall), and every outer `timeout` kill leaves the in-flight vitest batch orphaned and unrecorded, so the next call re-runs it; the runner could take a `--budget SECONDS` that stops between batches.
PAPERCUT: the Poison Gas tint probe needed a per-row palette-coefficient table recovered by hand from framebuffer diffs (`poisonGasTintAtRow`); a probe that prints the BlendPalettes coefficient per row from the ROM's palette RAM would have skipped that.

## mtr10 (2026-12-11, integration lane, base `a768dc522`): Splash live Scene ON adapter, 1 of the 35

One Metronome-only move landed (adapter commit `252324563` + script-SE / surrounding-timing commit `55a797f46`, the mtr6 / mtr9 precedent). Splash was the cheapest of the not-yet-probed single-sprite bodies: no sprites, only the attacker's three affine hops.

| move (id) | live adapter | dense fixtures | script SEs |
|---|---|---|---|
| Splash (150) | `src/animation/splash.ts`: the attacker's three `AnimTask_Splash` hops (`gSplashEffectAffineAnimCmds`, y2 from the y scale plus the hop velocity, END resets y2 and the matrix); 2 idle lead rows, 114 rows | 114 rows, both orientations, ROM-exact 114/114, twice fresh (`tools/integration/fixtures/mtr10-splash-live-receipt.json`) | `SPLASH_OPS` hand-written in `animSoundOps.ts`: one `loopsewithpan` SE_M_TAIL_WHIP at frame 4 (wait 38, times 3, pan -64); the table-derived loop was 6 rows late; direct labs `mvs1-splash-{player,opp}-on` ROM == engine (64 / 102 / 141 and 68 / 106 / 145) |

Surrounding-timing labs (`labCompare --scene on --match-damage`, Splash then the foe's Tackle): without a registration the "But nothing happened!" print and every later row were 5 rows early. The cause was the tail detector rejecting Splash's `incrementgamestat` between `waitanimation` and `printstring`; allowing it for Splash (`SPLASH_BETWEEN_OPCODES`), plus the S-lead class (trail -1, sound clock lead 1) mirrored in `tests/helpers/iu120Rows.ts`, puts all 3 prints and all 5 SE rows at +0 in both orientations (pinned in `mtr10SurroundingLabs.test.ts`, seed 0).

| gate | result |
|---|---|
| `npm run typecheck` (before the score9 snapshot) | exit 0 (4 m 35 s) |
| census 0..199, both scenes (`a768dc522` vs `55a797f46`, `LSD194_CENSUS_JOBS=2`, explicit commits, `rst197CensusDelta.py --digest --sound`) | ON flat events + segmentation (eventsDigest) identical 200 / 200, 0 changed battles (63,867 commands), soundDigest changed 0; OFF identical 200 / 200, 0 changed (62,469 commands), soundDigest changed 0 |
| score9, both scenes, 23 corpora (T2H held out), `55a797f46` snapshot vs `mtr9` | **INCOMPLETE at the 90-minute cap**: 44 of 46 cells done (T2D ON still running, T2C ON not started when the cap hit): every finished cell **0 missing / 0 extra / +0 mass / +0 exact** against `mtr9` (`.integration/evidence/mtr10/table.log`); the two unfinished cells and the totals row were not read |
| importers of every file changed vs `a768dc522` (35 explicit `git diff --relative --name-only` paths, 43 batches of 25) | **INCOMPLETE**: 19 of 43 batches (475 of the 1,071-file set) ran, all 19 passed, 0 failed; batches 19..42 were not run (cap). The pin tests above were run directly instead, `npm run test:gate` was NOT run |
| pins (`liveStatusImplementedCount`, `factoryAnimationInventory`, `land97IdleLeadRows`, `audioProbeFixtures`, `iu120RowsMirror`, `iu120UniversalRows`, `ont193SceneOnTails`, `mvs1CalledMoveSounds`, `trn178`, `trn181`, `ttb1`, `aud242p`, `fkt1`, `liveMtr10Adapters`, `mtr10SurroundingLabs`) | pass when run directly |

Remaining Metronome-only moves without a live adapter: **34** (35 - Splash): 17 Wing Attack, 31 Fury Attack, 45 Growl, 54 Mist, 81 String Shot, 84 Thundershock, 99 Rage, 100 Teleport, 119 Mirror Move, 127 Waterfall, 130 Skull Bash, 134 Kinesis, 141 Leech Life, 160 Conversion, 170 Mind Reader, 177 Aeroblast, 181 Powder Snow, 199 Lock-On, 221 Sacred Fire, 239 Twister, 267 Nature Power, 268 Charge, 274 Assist, 286 Imprison, 293 Camouflage, 307 Blast Burn, 308 Hydro Cannon, 311 Weather Ball, 331 Bullet Seed, 333 Icicle Spear, 338 Frenzy Plant, 344 Volt Tackle, 346 Water Sport, 354 Psycho Boost.

Evidence: `.integration/evidence/mtr10/` (cen/ jsonl shards, delta-{on,off}.txt, importers/, lc1-5 labCompare outputs, typecheck.log), `.integration/evidence/score9/mtr10/`.

PAPERCUT: this branch's `tools/test/importers.ts` predates `--budget` (the main checkout has it), so the brief's `importers.sh run --budget 480` fails with "unknown option" here; the runner file had to be copied over by hand.
PAPERCUT: a ~1,000-file importer set (43 batches) plus a detached score9 on the same 8 cores slow each other ~5x (one batch 37 s alone, 411 s next to score9); neither fits inside one 90-minute cap together.
PAPERCUT: `soundEventProbe.py --frames 300` silently drops every SE after frame 300, so a surrounding lab pinned from it shows only the body's SEs; the labCompare table (500 frames) showed the foe's Tackle rows the fixture lacked.

## rcl1 (2026-12-11, main / ts lane, base `17aa852f4`): the asleep head that opens a Struggle turn (t2d1 ON #1, re-checked on `mtr10`)

**Lead re-check (no new ranking probes):** `.integration/evidence/rcl1/recheck.py` reads the t2d1 decisions' windows from the score9 per-seed files of `final-f9b62813a` and `mtr10` (= base engine). Every cited window still has the same mass on `mtr10`:

| t2d1 lead | decisions (windows) | mass f9b62813a -> mtr10 | corpora with a window >= 10 |
|---|---|---:|---|
| ON #1 asleep head `MoveUsedIsAsleep+0x8` | 12 | 529 -> 529 | J, L, M, Q |
| ON #3 `ItemHealHP_Ret+0x7` | 11 | 403 -> 403 | E, F, I, J, N, Q |
| ON #4 confusion head | 4 | 288 -> 288 | E, F, M, O |
| ON #6 `LeechSeedTurnDrain+0x7` | 7 | 267 -> 267 | E, I, L, N |
| ON #7 Solar Beam release | 3 | 210 -> 210 | F, M, Q |
| ON #10 Petal Dance head | 4 | 197 -> 197 | F, M, O |
| OFF #2 Flatter / Own Tempo | 7 | 161 -> 188 (T2D added) | D, F, I, Q |
| OFF #5 `DoSelfConfusionDmg+0x7` | 6 | 67 -> 120 (T2D added) | D, E, L |

ON #1 is not one shape: by the t2d1 first rows (`firstrows-on.txt`) 431 of its 529 are the asleep head as the turn's **first** action after the player's "has no moves left!" box (T2Q s8373 d45 / d46, T2J s4456 d48-50); the rest are a locked Dig continuation (T2L s4830, 60), a Focus Punch pre-pass (T2M s2653) and a Swords Dance second action (T2J d26). A scan of all 23 `mtr10` corpora (`scan.py`: decisions whose player moves all have 0 PP, foe sleep counter > 0) finds the Struggle + asleep-foe-first shape in **3 corpora, 6 decisions**: T2C s3753 d55 (67), T2J s4456 d48 / d49 / d50 (67 / 91 / 67), T2Q s8373 d45 / d46 (103 / 103): **ON 498**, OFF 4 + 4 + 6 + 4 + 4 + 4 = 26. Every row of the window is late by the same amount: ON 11 - u, OFF 9 - u (u = the asleep print's instructionExecution: Hit 3, PoisonHit / SpecialDefenseDownHit 5). The player-first variant (Struggle, then the asleep foe: T2C d56 / d57, T2W s5281 d73 / d74, +1 / -2, 72) is another shape and is left.

**Mechanism:** `struggleOpensResolution` decides the dismissed box's hold from the turn's first **used** print. The asleep head prints none (attackcanceler jumps to `BattleScript_MoveUsedIsAsleep`), so the player's later Struggle print counted as the opener and the turn took Struggle's own dismiss hold (`NO_MOVES_DISMISS_HOLD_FRAMES` 9 ON / 8 OFF, enc276 / hse2: Struggle's `EffectRecoil` -> `HitFromAtkString` rows). In the ROM the asleep battler's script starts 7 rows after the box and prints on row u, the same as on a plain turn.

**Rule** (`ca0d4ec4b`, `src/engine/battleResolutionPresentation.ts` `struggleTurnAsleepHeadHold`): when the Struggle turn's first non-status-write event is `STRINGID_PKMNFASTASLEEP`, the hold is the plain asleep head's (`turnOpensWithAsleepPrintHold`: ON u - 2, OFF u - 1). Both scenes, presentation only.

**Labs** (`tools/battle-lab/rcl1-strug-rest-{on,off}.json`, damage-free: a Lv5 Rattata with Endeavor only against a faster Lv100 Pressure Aerodactyl with Rest only; Endeavor's 5 PP go in 3 turns, the foe Rests on turn 2, turn 4 is the Struggle with the foe asleep, u = 2): labCompare before -> after: ON SE 197 +9 -> 0, Struggle SE 13 +9 -> 0, mass 58 -> 5 (Struggle's body SEs 162 x 4 / 141 stay -1: before the rule they were also 1 row less late than the head, a pre-existing body-clock residual of this shape, not this rule's); OFF SE 13 +7 -> 0, mass 7 -> 0; the asleep print ROM 4019 vs ENG 4017 ON / 4018 OFF (the plain asleep turn's -2 / -1). Two first tries were RNG-bound (Spore + Tackle / Sludge Bomb: the engine's sleep turns and damage differ from the ROM's, --match-damage found no seed) and were deleted. `tests/rcl1StruggleAsleepHead.test.ts` pins the ROM rows (ON SE 197 4116, SE 13 4370; OFF SE 13 4192) and fails without the rule (4125 / 4199).

| gate | result |
|---|---|
| `npm run typecheck` (before the score9 snapshot) | exit 0 |
| census 0..199 both scenes (`17aa852f4:on 17aa852f4:off 2f4dd74cb:on 2f4dd74cb:off`, `LSD194_CENSUS_JOBS=2`, `rst197CensusDelta.py --digest --sound`) | ON and OFF: flat events identical 200 / 200, segmentation identical 200 / 200, 0 changed battles (63,867 / 62,469 commands), soundDigest changed 0, byte-identical shards 2 / 2 |
| score9 `rcl1` (`2f4dd74cb` snapshot) vs `mtr10`, 23 corpora x 2 (T2H held out) | **0 missing / 0 extra** in all 46 cells; 40 cells +0; T2Q ON **-196** / OFF -8, T2J ON **-210** / OFF -14, T2C ON **-62** / OFF -4; total 46,000 -> 45,506 (**-494**); no cell worse |

segdiff `mtr10 rcl1` (the only windows that moved): T2Q s8373 res45 / res46 103 -> 5 each (first row SE 197 +6 -> 0), OFF 4 -> 0 (SE 13 +4 -> 0); T2J s4456 res49 91 -> 5 (SE 197 +8 -> 0), res48 / res50 67 -> 5, OFF 6 / 4 / 4 -> 0; T2C s3753 res55 67 -> 5, OFF 4 -> 0. The 5 left per ON window is the Struggle body's -1 (five SEs), as in the lab.

Evidence: `.integration/evidence/rcl1/` (recheck.py / recheck-mass.txt, scan.py / struggle-decisions.txt, rows.py, lab1..lab4 labCompare runs, census/ + census-delta.txt, score9-*.txt, segdiff.txt, importers/, typecheck.log), `.integration/evidence/score9/rcl1/`.

## mtr11 (2026-12-11, integration lane, base `17aa852f4` = carry/mtr10 merged): Camouflage, Mist, Conversion and Growl live Scene ON adapters, 4 of the 34

Ranking: cheapest first, by what the script needs that the tree does not have yet: (1) an art asset or a task already ported (Mist's clouds and palette cycle, Camouflage's BG-alpha fade, Conversion's sixteen ObjBlend tiles, Growl's RoarEffect lines reused from Howl's `roarEffectWaveAt`), (2) a move reachable from a trainer battle at all (Teleport is not), (3) new art extraction plus a whole-scene palette operation (Lock-On), (4) a task with hundreds of rows of particles plus affine orbs (Charge), a new psychic-background orb task (Imprison) or three new sprite sheets (Mind Reader). The order tried was Teleport (dropped), Camouflage, Mist, Conversion, Lock-On (dropped), Growl.

| move | commit | live rows | dense framebuffer (both orientations, two fresh ROM runs each) | direct labs `mvs1-<move>-{player,opp}-on` | surrounding labs `mtr11-<move>-next-*` (move, then the foe's Tackle) |
|---|---|---|---|---|---|
| Camouflage 293 | `06ddc4906` | 139 | 139 / 139 rows 0 px | SE_M_FAINT_ATTACK ROM == engine | every print and SE row +0 |
| Mist 54 | `54de1b2e1` | 320 | 320 / 320 rows 0 px | 15 looped SE_M_MIST ROM == engine | 17 SE rows and 3 prints +0 |
| Conversion 160 | `02bcfa3a8` | 178 | 178 / 178 rows 0 px | 4 SE_M_SWIFT + SE_M_BARRIER ROM == engine | 7 SE rows and 3 prints +0 (engine seed 1) |
| Growl 45 | `b11e557b7` | 49 drawn + the cry wait | 49 / 49 rows 0 px | SE_M_STAT_DECREASE ROM == engine, cry rows GROWL_1 / GROWL_2 and the restore ROM == engine (`cry1CryTasks`) | 3 SE rows and 3 prints +0 (engine seed 1) |

Receipts: `tools/integration/fixtures/mtr11-{camouflage,mist,conversion,growl}-live-receipt.json` (`mtr11Receipt.ts`: SURSKIT carrier, all four slots the move, vs ONIX). Types: Camouflage and Conversion need a Surskit user (a Normal user fails against the lab environment).

Growl specifics: the attacker's GROWL_1 / GROWL_2 cry task rows (script frames 3 and 19, the restore after GROWL_2 + its length; `cryModeFrames.ts` gained the generated `CRY_GROWL_2_FRAMES` table, `genCryModeFrames.py` one MODES entry) and sbs1's SoundTask_WaitForCry hold (`growlCryWaitFrames`, now in `growl.ts`) are part of the live duration: 20 body rows + max(29, min(99, cry)), S-lead class (trail -1), so the sbs1 labs stay within 1 row. The target's ShakeMon2 replaces its idle x2 from its first tick and leaves it at 0.

Dropped:
- **Teleport 100**: unreachable in a trainer battle (`BattleScript_ButItFailed` runs before `attackanimation`), so no ROM window exists to match.
- **Lock-On 199** (about 20 minutes in, then deferred): needs a new `lock_on.png` art extraction (32x40, a 32x32 target plus 16x16 corners), a multi-step sprite state machine and a whole-scene white palette flash; it did not fit.
- **Charge 268, Imprison 286, Mind Reader 170**: not started. Charge is about 250 script rows (60 charging particles with linear translations and per-particle anim frames, a growing affine orb, a BG blend and monbg alpha); Imprison needs the psychic background plus `AnimTask_ImprisonOrbs`; Mind Reader needs three sheets (teal alert, opening eye, round halo) that are not extracted. The 15:28 cutoff left no room for any of them inside the 35-minute drop rule.

| gate | result |
|---|---|
| `npm run typecheck` (before the score9 snapshot) | exit 0 (4 m 46 s) on `6499916b2`; the first run caught an unused import in `battleResolutionPresentation.ts` (fixed in `6499916b2`) |
| census 0..199, both scenes (`17aa852f4` vs `6499916b2`, `LSD194_CENSUS_JOBS=2`, explicit commits, `rst197CensusDelta.py --digest --sound`) | ON flat events + segmentation (eventsDigest) identical 200 / 200, 0 changed battles (63,867 commands), soundDigest changed 0; OFF identical 200 / 200, 0 changed (62,469 commands), soundDigest changed 0 (no battle in 0..199 reaches a new move) |
| score9, both scenes, 23 corpora (T2H held out), `6499916b2` snapshot vs `mtr10` | all 46 cells done (T2C included): **0 missing / 0 extra / +0 mass / +0 exact in every one of the 72 table rows** (cells, sums); `.integration/evidence/score9/mtr11/totals.md` |
| importers of every file changed vs `17aa852f4` (85 explicit `git diff --relative --name-only` paths -> 1,085 test files, 44 batches of 25) | **INCOMPLETE**: 18 of 44 batches (450 of 1,085 files) ran, all 18 passed, 0 failed; the rest did not fit the 180-minute cap (score9 took until 16:11) |
| `npm run test:gate` (`--maxWorkers=2`, last) | 361 files / 2,851 tests passed, 0 failed (1 m 30 s) |

Remaining Metronome-only moves without a live adapter: **30** (34 - Camouflage, Mist, Conversion, Growl): 17 Wing Attack, 31 Fury Attack, 81 String Shot, 84 Thundershock, 99 Rage, 100 Teleport (unreachable), 119 Mirror Move, 127 Waterfall, 130 Skull Bash, 134 Kinesis, 141 Leech Life, 170 Mind Reader, 177 Aeroblast, 181 Powder Snow, 199 Lock-On, 221 Sacred Fire, 239 Twister, 267 Nature Power, 268 Charge, 274 Assist, 286 Imprison, 307 Blast Burn, 308 Hydro Cannon, 311 Weather Ball, 331 Bullet Seed, 333 Icicle Spear, 338 Frenzy Plant, 344 Volt Tackle, 346 Water Sport, 354 Psycho Boost. The five mtr9 drops (Waterfall, Twister, Water Sport, Powder Snow, Leech Life) are in that list but are not candidates.

Evidence: `.integration/evidence/mtr11/` (census/ shards, delta-{on,off}.txt, importers/, typecheck.log, lc-growl-*), `.integration/evidence/score9/mtr11/`.

PAPERCUT: the Camouflage commit shipped a typecheck error (`appTrace.ts` `species: species!`, fixed in the Mist commit) and Growl's moved helper left an unused import: no per-commit typecheck is cheap enough (about 5 minutes) to run on each move commit.
PAPERCUT: `soundEventProbe.py --frames 300` silently drops every SE after frame 300; surrounding labs need `--frames 900`.
PAPERCUT: the mvs1 direct labs fail for type-changing moves with a Normal user (Camouflage, Conversion); the carrier has to be a Surskit (`mvs1-other-side.json`).

## mtr12 (2026-12-11, integration lane, base `c5438a26c` = master with mtr11 merged): Rage, Fury Attack, Wing Attack and Icicle Spear live Scene ON adapters, 4 of the 30

Ranking: cheapest first, by how much of the script is a recombination of ported parts. (1) Rage 99: the Swagger anger marks, Horizontal Lunge, BlendMonInAndOut and ShakeTargetBasedOnMovePowerOrDmg are all ported; no new art. (2) Fury Attack 31: Horn Attack's horn art, Headbutt's attacker rotation and flashing hitsplat, ShakeMon. (3) Wing Attack 17: Steel Wing's contact body (elliptical sway, two gusts, slide out and back) without the metallic shine; no new art. (4) Icicle Spear 333: Pin Missile's arc reducer (`pinMissileEffectAtAge`) with one new 32x32 icicle sprite. Not attempted after those (nothing left looked like it would be dense ROM-exact inside the 35-minute rule): Bullet Seed (Random2 per seed, the faithful-random plan class), Thundershock (the lab foe Onix is Ground-type, so the move fails; a new foe needs new target-geometry fixtures), and the heavier moves listed below.

| move | commit | live rows | dense framebuffer (both orientations, two fresh ROM runs each) | direct labs `mvs1-<move>-{player,opp}-on` | surrounding labs `mtr12-<move>-next-*` (move, then the foe's Tackle) |
|---|---|---|---|---|---|
| Rage 99 | `d914543ec` | 71 | 71 / 71 rows 0 px | SE_M_SWAGGER2 x2 + SE_M_VITAL_THROW2 ROM == engine | 6 SE rows ROM == engine; the Tackle print +0 (the later "Rage is building" print is +5, see PAPERCUT) |
| Fury Attack 31 | `65574f042` | 37 | 37 / 37 rows 0 px | SE_M_HORN_ATTACK ROM == engine | Tackle, first hit and print +0; the second hit's SE 166 is +2 (PAPERCUT) |
| Wing Attack 17 | `b1e5081fe` | 87 | 87 / 87 rows 0 px | SE_M_WING_ATTACK x2 + SE_M_DOUBLE_SLAP x2 ROM == engine | 7 SE rows, both prints +0 |
| Icicle Spear 333 | `59b3777b3` | 83 | 83 / 83 rows 0 px | SE_M_ICY_WIND + SE_M_HORN_ATTACK x3 ROM == engine | 7 SE rows on the first turn +0; the second use is +4 (PAPERCUT) |

Receipts: `tools/integration/fixtures/mtr12-{rage,furyattack,wingattack,iciclespear}-live-receipt.json` (`mtr12Receipt.ts`, SURSKIT carrier vs ONIX). All four joined shape-A (`MTR8_SHAPE_A_MOVE_IDS` / `SHAPE_A_RULE_IDS`: 292, 233, 99, 31, 17, 333), the `iu120Rows` mirror and the issue142 shadow rows in the same commit. Script SEs come through the live adapters only; the Icicle Spear SE table frames (9, 32, 49, 65) are correct once shape-A is registered, no hand-written ops. `ont193SceneOnTails` control moved from Wing Attack to Thief 168 (still 32 rows). `811ff622c` regenerates `animAssetsFull.ts` with its generator (the hand-added icicle entry broke `tests/dl4AnimAssets.test.ts`; the importer run caught it; contents unchanged, only import numbering).

Dropped / not attempted (none of the four above were dropped):
- **Bullet Seed 331**: Random2 per seed, the faithful-random plan class (`outsideCatalogueFaithfulRandomBodies`); not attempted.
- **Thundershock 84**: the lab foe Onix is Ground-type, so the move fails against it; a new foe needs new target-geometry fixtures; not attempted.
- **Kinesis 134, Aeroblast 177, Sacred Fire 221, String Shot 81, Hydro Cannon 308, Skull Bash 130, Weather Ball 311, Psycho Boost 354, Volt Tackle 344, Blast Burn 307, Frenzy Plant 338**: new art, backgrounds, screen inversion or multi-sheet sprites; not started. Mirror Move 119, Assist 274 and Nature Power 267 call other moves.
- Teleport (unreachable), the five mtr9 drops, Lock-On, Charge, Imprison and Mind Reader were skipped as the brief says.

| gate | result |
|---|---|
| `npm run typecheck` | exit 0 on `811ff622c` (final HEAD, 4 m 46 s); also exit 0 on `59b3777b3` (4 m 30 s) |
| census 0..199, both scenes (`c5438a26c` vs `59b3777b3`, explicit commits, `rst197CensusDelta.py --digest --sound`) | ON flat events and segmentation identical 200 / 200, 0 type-sequence changes, 63,867 commands identical, soundDigest changed 0; OFF identical 200 / 200, 62,469 commands |
| score9, both scenes, 23 corpora (T2H held out), `59b3777b3` snapshot vs `m1-c5438a26c` | all 46 cells done: **0 missing / 0 extra / +0 mass / +0 exact in every table row**; `.integration/evidence/score9/mtr12/totals.md` (the snapshot predates `811ff622c`, which only reorders `animAssetsFull.ts` imports) |
| importers of every file changed vs `c5438a26c` (81 changed paths -> 639 test files, 26 batches of 25) | **COMPLETE**: 26 of 26 batches ran; batch 14 failed once (`dl4AnimAssets`, fixed in `811ff622c`) and passed on the re-run; every other batch passed first time; `.integration/evidence/mtr12/importers/` |
| `npm run test:gate` (`--maxWorkers=2`, run on `59b3777b3`; `811ff622c` changes only the generated file) | 361 files / 2,851 tests passed, 0 failed (1 m 40 s) |

Remaining Metronome-only moves without a live adapter: **26** (30 - Rage, Fury Attack, Wing Attack, Icicle Spear): 81 String Shot, 84 Thundershock, 100 Teleport (unreachable), 119 Mirror Move, 127 Waterfall, 130 Skull Bash, 134 Kinesis, 141 Leech Life, 170 Mind Reader, 177 Aeroblast, 181 Powder Snow, 199 Lock-On, 221 Sacred Fire, 239 Twister, 267 Nature Power, 268 Charge, 274 Assist, 286 Imprison, 307 Blast Burn, 308 Hydro Cannon, 311 Weather Ball, 331 Bullet Seed, 338 Frenzy Plant, 344 Volt Tackle, 346 Water Sport, 354 Psycho Boost.

Evidence: `.integration/evidence/mtr12/` (census/, importers/, gate.log, typecheck2.log, per-move probes and labs), `.integration/evidence/score9/mtr12/`.

PAPERCUT: after Rage the engine's "Rage is building" print is +5 on both surrounding labs (not pinned).
PAPERCUT: multi-hit hits beyond the first are unpinned: Fury Attack's second-hit SE 166 is +2, and after Icicle Spear's first turn the engine prints an extra multi-hit message and the second use is +4 on both labs.
PAPERCUT: `steelWing.ts`'s Wingull-pair Y_PIC_OFFSET constants are not generic; `wingAttack.ts` cancels them for the Surskit carrier.
PAPERCUT: a hand-edit of the generated `animAssetsFull.ts` is only caught by `tests/dl4AnimAssets.test.ts`, which is outside the per-move test set; run `node --experimental-strip-types tools/build/generateAnimAssetsFull.ts` after adding an asset.
PAPERCUT: `tsc --noEmit` runs out of heap; use `npm run typecheck` (8 GB, flock, `tsc -b`, about 5 minutes).
PAPERCUT: a Thundershock lab needs a non-Ground foe (the shared Onix lab foe blocks Electric moves).

## mtr13 (2026-12-11, integration lane, base `230b40fcc` = master with mtr12 merged): Thundershock, String Shot and Kinesis live Scene ON adapters, 3 of the 26

Written by the supervisor at the 2026-12-12 fold: the worker stopped on an expired login (the 12-11 run's end) after its score9 and before this section.

| move | commit | dense rows (both orientations, two fresh runs) | script SEs |
|---|---|---|---|
| Thundershock 84 | `2e2050366` | 141 / 141 rows 0 px (ElectricBolt's five sprites, target + background black blends, eight ElectricityEffect arcs) | 118, 119, hit 13 |
| String Shot 81 | `d99258b92` | 214 / 214 (Spider Web's thread task with 18 recycled threads, monbg + background black blend, three string-wrap sprites) | 129 x6, 130 |
| Kinesis 134 | `7c8f0e43d` | 266 / 266 (Psychic background fade, the bent-spoon sprite, the alert zap sprites) | 189, 196 x2, 176 x3, 194 |

Each move's Tackle surrounding lab is +0. Receipts: `tools/integration/fixtures/mtr13-{thundershock,stringshot,kinesis}-live-receipt.json` (`mtr13Receipt.ts`). Dropped: Weather Ball 311 (its
script branches on battle weather; the live adapter path could not see the weather, so only the no-weather case would be exact).

Gates: score9 `mtr13` vs `mtr12` +0 in all 46 cells, 0 missing / 0 extra (worker). Supervisor, on the merge with master `1cd2abb1c` (`9dc07f0a3`, src == the fold `018424822`): importer set of the 14
changed src files 1,088 files / 44 batches, 0 failed; `test:gate` 361 files / 2,851 tests; census 0..199 vs `1cd2abb1c`: flat events, segmentation, commands and soundDigest identical 200 / 200 in both scenes
(byte-identical shards).

Remaining Metronome-only moves without a live adapter: **23** (26 - Thundershock, String Shot, Kinesis): 100 Teleport (unreachable), 119 Mirror Move, 127 Waterfall, 130 Skull Bash, 141 Leech Life,
170 Mind Reader, 177 Aeroblast, 181 Powder Snow, 199 Lock-On, 221 Sacred Fire, 239 Twister, 267 Nature Power, 268 Charge, 274 Assist, 286 Imprison, 307 Blast Burn, 308 Hydro Cannon, 311 Weather Ball,
331 Bullet Seed, 338 Frenzy Plant, 344 Volt Tackle, 346 Water Sport, 354 Psycho Boost.

PAPERCUT: a Thundershock lab needs a non-Ground foe (the shared Onix lab foe blocks Electric moves).

## mhm1: multi-hit hits 2+ and after the last hit (Fury Attack, Icicle Spear, Rage)

Finding. The mtr12 PAPERCUT ("extra print", "+4 on the second use", Fury Attack hit 2 SE 166 +2, Rage print +5) had four independent causes.
- Extra print: not a behaviour difference. `BattleScript_DoMultiHit` (`data/battle_scripts_1.s`: `critmessage; waitmessage LONG; printstring STRINGID_EMPTYSTRING3; waitmessage 1`) runs the same empty-string box in the ROM; it is a one-frame printer pulse that `rom_prints` drops (rcp1), while the table counted the engine's empty `message` command. Fixed in the tool: `b4mEngine.ts` flags a message whose lines are all empty (`emptyBox`), `labCompare.py` skips it (test `mhm1LabCompareEmptyBox`).
- Fury Attack 31 / Icicle Spear 333 were in neither `MHS1_SHAPE_A_MOVE_IDS` nor `MULTI_HIT_LOOP_LEAD_TRIM_7_MOVE_IDS`, so hits 2+ ran the non-shape-A loop (SE 166 +2 on every later hit). Added to both: hit 2+ SEs are +0 (test `mhm1MultiHitLaterHitSound`: 166 / 166 spacing 121, 166 -> 13 29). The "+4 on the second use" no longer reproduces on this base.
- Every shape-A DoMultiHit move closed its Scene ON final box 17 rows before the HITXTIMES print; the ROM is 15 (labs mhs1-{pinmissile,rockblast,spikecannon,twineedle,bonemerang}-pfirst-on, mtr12-{iciclespear,furyattack}-next-*-on: HITXTIMES print and every row after it +2). `MULTI_HIT_SHAPE_A_FINAL_BOX_ON_TRIM_ROWS = 2` (Fury Swipes / Triple Kick keep their own 2 from rcp2); Scene OFF is unchanged.
- Rage (`BattleScript_RageIsBuilding`, MoveEnd print after the hit's `datahpupdate`): the engine held the 28-row hp floor (bar 13 rows for an 11 hp drop; ROM print at hp start + 23, engine + 28). The print is now an hp -> print hold like Endure / Color Change (`hpMessageLeadRows`), no floor (test `mhm1RageBuildingPrint`).

Numbers (labCompare, seed 66 / 66 / 21, mtr12 ROM captures reused). Before -> after, Scene ON: Icicle Spear next-opp / next-player SE exact 8 / offset 4 (mass 8) -> 12/12 exact both, extra prints 2 -> 0; Fury Attack SE exact 5 / offset 1 (mass 2, the second 166 +2) -> 6/6 exact both, extra prints 2 -> 0; Rage SE 6/6 exact, prints exact 2 / offset 1 (mass 5) -> exact 3 / offset 0. Rage Scene OFF (fresh ROM probe): exact 3 / 0, SE 2/2. Common-move labs (new `mhm1-{pinmissile,doublekick}-next-{opp,player}-on`, `--match-damage`): Pin Missile opp / player ON SE 12/12 exact and OFF 3/3 exact, prints 3 exact (seed 66); Double Kick player ON 6/6, OFF 3/3, prints 4 exact (seed 111); Double Kick opp: the engine cannot reproduce the ROM's damage roll (hit 1 foe -26 / -25, NOSEED 0..300), not timing evidence. mhs1 pfirst labs after the final-box trim, ON (exact / offset): Fury Attack 7/0, Pin Missile 13/0, Rock Blast 9/0, Spike Cannon 17/0, Triple Kick 9/0, Twineedle 13/0, Bonemerang offset 4, Icicle Spear offset 3; OFF all offset 0 except Icicle Spear 1.

Census 0..199 (`base 1cd2abb1c`, final `0d0a99a40`, both scenes, `rst197CensusDelta.py --digest --sound`): flat events identical 200/200 and segmentation identical 200/200 on both scenes, type-sequence changes 0. Scene OFF: 200/200 battles byte-identical, soundDigest unchanged. Scene ON: 3 battles changed (seeds 20 Bonemerang, 170 Pin Missile, 179 Rock Blast), each one final-box command -2 rows (the trim), soundDigest changed on those 3 seeds.

score9 (`mhm1` on `0d0a99a40` vs `m0-1cd2abb1c`, 0 missing / 0 extra in every cell): Scene OFF no cell moved. Scene ON moved: T2R 1,007 -> 893 (-114), T2D -141, T2F -78, T2E -60, T2G -26, T2O -16, T2L -10, T2I -8 (all exact up, 0 missing / extra); worse: T2U 358 -> 362 (+4), one window, seed 2058 res9: 35 -> 39, first differing ROM row f9310 cry#77 A -1 B -3 (a cry row after a multi-hit loop already 1 early, now 3: the 2-row final trim does not hold for the loop that ends in front of that cry; not investigated). T2H not scored.

Dropped / open (measured, not fixed): Icicle Spear mhs1 lab -1 on the HITXTIMES print and rows after it in both scenes (the `MultiHitPrintStrings+0x1` resultmessage hold path, not the box); Bonemerang hit 1 SE 13 -1 and hit 2 SEs +1; Bullet Seed has no live adapter.

PAPERCUT: `labCompare.sh --out DIR` truncates `summary.txt` per invocation, so a loop over labs with one `--out` keeps only the last lab; use one `--out` per lab or one call with every lab.
PAPERCUT: `labBackedStage` has no default seed that matches a `--match-damage` seed; a Tier-1 test over a lab has to pass the labCompare seed (or compare spacings) by hand.

## mtr14 (2026-12-12, integration lane, base `6196bf5d8`): Assist and Imprison live Scene ON adapters, 2 of the 23

| move | commit | dense rows (both orientations, two fresh runs) | script SEs | surrounding lab (the move, then the other side's Tackle) |
|---|---|---|---|---|
| Assist 274 | `0938eb809` | 55 / 55 rows 0 px (five paw prints, static sprites on the plain battle background), idle lead 4 | SE_M_SCRATCH x4 | SUMMARY exact 7 / offset 0, PRINTS exact 3 / offset 0 |
| Imprison 286 | `6fa1ddcc5` | 174 / 174 rows 0 px (Psychic background and its palette rotation with the 2-tick pause, five hollow orbs, red X sign, HorizontalShake of both mons), idle lead 8 | SE_M_HORN_ATTACK x5 (8 / 9 / 9 / 9 apart), SE_M_HYPER_BEAM | SUMMARY exact 8 / offset 0, PRINTS exact 3 / offset 0 (opponent lab), the player lab's SE rows ROM == engine (seed 0) |

Receipts: `tools/integration/fixtures/mtr14-{assist,imprison}-live-receipt.json` (`mtr14Receipt.ts`). Both are shape-A class (Assist: HPD4 body tail 9; Imprison: tail 3); `iu120Rows` / `land97LeadAges` mirrors and the
`issue142-shadow-rows.json` rows are registered in the same commits. Direct sound labs `mvs1-{assist,imprison}-{player,opp}-on` are ROM == engine on every row of the move's own script.

Ranking (cheapest first, by what the script needs that the tree does not have): (1) Assist, only static sprites; (2) Imprison, which reuses the Psychic background (`psychicBackground.ts`), the Earthquake
HorizontalShake and one new asset (hollow orb + X sign). Not started, heavier: Charge (about 250 rows of linear-translated particles and a growing affine orb), Mind Reader and Lock-On (white palette flash and
reload), Psycho Boost, Water Sport (AnimTask_WaterSport), Bullet Seed, Skull Bash (a two-turn double body), Weather Ball (the script branches on the weather), and the Pokemon-type finishers Blast Burn, Hydro Cannon,
Frenzy Plant, Volt Tackle, Aeroblast, Sacred Fire, Twister. Mirror Move 119 and Nature Power 267 have no animation of their own (they jump to the called move's script), Teleport 100 is unreachable.

Imprison details worth keeping: the hollow orbs are semi-transparent OBJs, so on the GBA they blend with the pixel beneath them, which is the mon pixel where the mon is opaque (a BG-only blend left 159 px per row);
`AnimTask_HorizontalShake` with MAX_BATTLERS_COUNT writes `sprite->x2` of the visible battlers directly, which drops the opponent's front-idle x2; Gen 3 Imprison fails (no animation) unless the attacker shares a move
with the foe, so the mvs1 labs give the user Imprison x4 and the other side Seismic Toss x3 + Imprison (`mvs1-other-side.json` `sharedMove` / `otherLastMove`; the appTrace stages follow it).

Not claimed for Imprison: the engine does not present the Sealed print after the body, nor a foe that picks a sealed move (or Struggles when every foe move is sealed): the whole turn then has no presentation, so the labs
keep one unsealed foe move; in the mvs1 player lab the ROM's foe AI picks the sealed slot while the engine's picks Seismic Toss, so only the body's own six SE rows are compared there.

Remaining Metronome-only moves without a live adapter: **21** (23 - Assist - Imprison): 100 Teleport (unreachable), 119 Mirror Move, 127 Waterfall, 130 Skull Bash, 141 Leech Life, 170 Mind Reader,
177 Aeroblast, 181 Powder Snow, 199 Lock-On, 221 Sacred Fire, 239 Twister, 267 Nature Power, 268 Charge, 307 Blast Burn, 308 Hydro Cannon, 311 Weather Ball, 331 Bullet Seed, 338 Frenzy Plant,
344 Volt Tackle, 346 Water Sport, 354 Psycho Boost.

PAPERCUT: Imprison's lab needs a shared move or the ROM plays no animation at all (a first probe captured nothing); `jumptocalledmove` bodies (Assist) need the bench to carry a non-banned move.
PAPERCUT: `tests/mvs1CalledMoveSounds.test.ts` `ourLab` fails with `APP_STAGES[...] is not a function` for a new mvs1 lab until its `MVS1_MOVES` entry exists in `tools/compare/appTrace.ts`.

## mtr15 (2026-12-13, integration lane, base `a09e2ba54`): Psycho Boost, Mind Reader, Charge and Lock-On live Scene ON adapters, 4 of the 21

| move | commit | dense rows (both orientations, two fresh runs) | script SEs | surrounding lab (the move, then the other side's Tackle) |
|---|---|---|---|---|
| Psycho Boost 354 | `566de12cb` | 386 rows (player attacker) and 387 rows (opponent attacker, whose closing fade holds one row longer), 0 px on every row, idle lead 8 | SE 200 x20, 203, 192 | surrounding lab ROM == engine (see its commit; the engine-wide SAtkDown2 stat-drop residual is Psycho Boost's own rows only) |
| Mind Reader 170 | `4596528d6` | 106 / 106 rows 0 px (opening eye, OBJ-blended halo, black colour cycle, 18 rotated alerts), idle lead 13 | SE 196, 192 | every SE row and print +0 |
| Charge 268 | `c6dc2e12b` | 290 / 290 rows 0 px (black ramp on the BG, 60 converging particles, 64x64 blended pulsing orb, two puffs), idle lead 16, HPD4 body tail 3 | SE 213 x11, 119 | every SE row and print +0 |
| Lock-On 199 | `3aa0f1300` | 161 / 161 rows 0 px (reticle and four corners hopping onto the target, white flash of the field and both battlers with the red palette reload, 8-toggle flicker), idle lead 4, no body tail | SE 210 x20, 192 | every SE row and print +0 |

Receipts: `tools/integration/fixtures/mtr15-{psychoboost,mindreader,charge,lockon}-live-receipt.json` (`mtr15Receipt.ts`). All four are shape-A class; `iu120Rows` / `land97LeadAges` mirrors and the `issue142-shadow-rows.json` rows are registered in the
same commits. Direct sound labs `mvs1-<move>-{player,opp}-on` are ROM == engine on every row of the move's own script (the SE frames are hand-written `TimedOp` lists calibrated against the ROM labs).

Remaining Metronome-only moves without a live adapter: **17** (21 - Psycho Boost - Mind Reader - Charge - Lock-On):
- blocked on the unported `invert_screen_color`: 221 Sacred Fire, 307 Blast Burn, 308 Hydro Cannon;
- skipped, Random2 in the script: 127 Waterfall, 331 Bullet Seed, 346 Water Sport;
- skipped, `AnimTask_GetWeather`: 311 Weather Ball;
- unreachable, no `attackanimation` of their own: 100 Teleport, 119 Mirror Move, 267 Nature Power;
- not started (past the 00:07 cutoff for starting a move): 141 Leech Life, 177 Aeroblast, 181 Powder Snow, 239 Twister, 130 Skull Bash (two-turn double body), 344 Volt Tackle, 338 Frenzy Plant (not examined, likely heavy).

PAPERCUT: `soundEventProbe.py --frames 300` drops the later SEs of a move plus the foe's Tackle; surrounding labs need `--frames 900`.
PAPERCUT: `liveAdapterFramebuffer.ts` deletes its scratch dir and has no live-frame dump, so tuning a dense render against the probe frames needs a scratch script.
PAPERCUT: a hand-edited `animAssetsFull.ts` is caught only by `tests/dl4AnimAssets.test.ts`; regenerate it with `tools/build/generateAnimAssetsFull.ts`.
PAPERCUT: `tests/audioProbeFixtures.test.ts` holds a sorted fixture-name list, so a new fixture must be inserted in sorted position.
PAPERCUT: `mknext.py` with a level argument makes speed ties for non-damaging moves; for damaging moves that KO the foe use a lower foe level.
PAPERCUT: `npm run typecheck` takes about 4.5 min, longer than most tool timeouts; run it in the background to a file.

## mtr16 (2026-12-13, integration lane, base `960cb41c7`): Sacred Fire and Blast Burn live Scene ON adapters, 2 of the 17

Ranking: cheapest first by what the ROM script needs that the engine does not already draw. Sacred Fire first (it brings the one new piece of machinery, `invert_screen_color`, plus the fire plumes and large flames from existing art), then Blast Burn (reuses the plumes, the invert and the hitsplat), then the rest only if a probe looked cheap.

| move | commit | dense rows (both orientations, two fresh runs) | script SEs | surrounding lab (the move, then the other side's Tackle) |
|---|---|---|---|---|
| Sacred Fire 221 | `64cca739e` | 233 / 233 rows 0 px, idle lead 7 (eight plumes with the front/behind sprite sort, three screen inversions, three affine flames, eight scatter flames) | see `SACRED_FIRE_OPS` | every SE row and print +0 |
| Blast Burn 307 | `fa7906112` | 106 / 106 rows 0 px, idle lead 11 (plumes, inverted BG with the BG3 platform shake, the target as a BG mon drawn behind every sprite, blended hitsplats) | SE 149, 145, 145 | six SE rows and both prints through the foe's Tackle +0; the recharge-turn print after it is 2 rows early in the player lab (not pinned) |

Receipts: `tools/integration/fixtures/mtr16-{sacredfire,blastburn}-live-receipt.json`. Both are shape-A class; the `iu120Rows` / `land97LeadAges` mirrors are registered in the same commits. Direct sound labs `mvs1-<move>-{player,opp}-on` are ROM == engine.

Dropped or not attempted (nothing committed in src for any of them):
- 181 Powder Snow: probed (288 / 290 rows, idle lead 9); needs the BG-and-battler palette blend, 14 wiggling particle snowballs, ice crystal hits with affine and blend and a Blizzard-class OAM order plan. Too large for the window.
- 130 Skull Bash: probed (Metronome plays the 113-row attack half, idle lead 1); needs a rotated attacker battler with the rotation-derived y offset, a white BG palette flash, two shakes in place and a flashing hitsplat: four new mechanisms.
- 338 Frenzy Plant, 308 Hydro Cannon, 177 Aeroblast, 344 Volt Tackle, 141 Leech Life, 239 Twister: read from their scripts, each needs new art and/or palette / sprite-order machinery (not started).
- Random2 in the script: 127 Waterfall, 331 Bullet Seed, 346 Water Sport; `AnimTask_GetWeather`: 311 Weather Ball; unreachable: 100 Teleport, 119 Mirror Move, 267 Nature Power.

Remaining Metronome-only moves without a live adapter: **15** (17 - Sacred Fire - Blast Burn): 100 Teleport (unreachable), 119 Mirror Move (unreachable), 127 Waterfall, 130 Skull Bash, 141 Leech Life, 177 Aeroblast, 181 Powder Snow, 239 Twister, 267 Nature Power (unreachable), 308 Hydro Cannon, 311 Weather Ball, 331 Bullet Seed, 338 Frenzy Plant, 344 Volt Tackle, 346 Water Sport.

PAPERCUT: after a recharge move (Blast Burn), the player-orientation surrounding lab's `BattleScript_MoveUsedMustRecharge` print and the rows after it land 2 rows early in the engine (ROM 447 vs engine 445); the move and the foe's Tackle are exact.
PAPERCUT: `monbg` on the target makes it a BG mon: it draws behind every OBJ, so a live render that draws the target as an ordinary sprite sorts wrongly in the opponent orientation (fix: subpriority 255).
PAPERCUT: the ROM-to-engine frame offset for hand-written script SEs is move-dependent (Blast Burn: ROM minus 65; Sacred Fire: ROM minus 67); calibrate against the mvs1 lab, never reuse another move's offset.

## mtr17 (2026-12-13, integration lane, base `91c039f2e`): Hydro Cannon, Frenzy Plant, Leech Life and Aeroblast live Scene ON adapters, 4 of the 15

Order given: 308 Hydro Cannon, 338 Frenzy Plant, 130 Skull Bash, 177 Aeroblast, 344 Volt Tackle, 141 Leech Life, 181 Powder Snow, 239 Twister, 311 Weather Ball, then Random2 (127, 331, 346). Leech Life was done out of the listed order (third, after Frenzy Plant): its script was the cheapest of the rest (a needle, eight absorb orbs and the heal stars, all existing art). One commit per move, each with the mtr16 registrations (shape-A, `iu120Rows` + mirror, `liveShadowRows` rows, idle lead rows, pins, fixtures).

| move | commit | dense rows (both orientations, two fresh runs) | script SEs | surrounding lab (the move, then the other side's Tackle) |
|---|---|---|---|---|
| Hydro Cannon 308 | `95370dd01` | 167 / 167 rows 0 px | hand-written ops; `mvs1-hydrocannon-{player,opp}-on` ROM == engine | every SE row and print +0; the player lab's recharge-turn rows after the Tackle are 2 rows early (not pinned) |
| Frenzy Plant 338 | `f551423d3` | 172 / 172 rows 0 px | `mvs1-frenzyplant-{player,opp}-on` ROM == engine | every SE row and print +0; the player lab's recharge-turn rows 2 rows early (not pinned) |
| Leech Life 141 | `8c7f0cfb6` | 214 / 214 rows 0 px | `LEECH_LIFE_OPS` (SE 180, eight 142, 179) | every SE row and print +0 |
| Aeroblast 177 | `90ff384b8` | 209 / 209 rows 0 px, idle lead 11 (sky BG with hardware-BLDY fades, twenty crescent pairs, the BG-mon target shake, the blended hitsplat) | generic table (20 x SE 143 on the attacker, SE 136 on the target) already exact | 24 / 24 SE rows and both prints +0 (engine seed 21) |

Receipts: `tools/integration/fixtures/mtr17-{hydrocannon,frenzyplant,leechlife,aeroblast}-live-receipt.json` (where each exists).

Dropped (nothing committed in src):
- 130 Skull Bash: dense 113 / 113 rows exact in both orientations, dropped because the sounds cannot be made exact: the charge-turn command's sound clock cannot emit the first SE without a catch-up, and the foe's Tackle SE 139 / 13 after it cannot also be exact. Work archived in `.integration/evidence/mtr17/dropped-skullbash` (not committed).

Not started (past the 100-minutes-left cutoff for starting a move, after Aeroblast): 344 Volt Tackle (custom tasks: bolt, attacker disappear / reappear, orb slide), 181 Powder Snow, 239 Twister, 311 Weather Ball (needs the live path to read the weather; nothing cheap found), and Random2 127 Waterfall, 331 Bullet Seed, 346 Water Sport (D3, last).

Remaining Metronome-only moves without a live adapter: **11** (15 - Hydro Cannon - Frenzy Plant - Leech Life - Aeroblast): 100 Teleport (unreachable), 119 Mirror Move (unreachable), 127 Waterfall, 130 Skull Bash (dropped, above), 181 Powder Snow, 239 Twister, 267 Nature Power (unreachable), 311 Weather Ball, 331 Bullet Seed, 344 Volt Tackle, 346 Water Sport. Eight of them are reachable.

PAPERCUT: `mknext.py`'s level argument sets every party's level (a speed tie for the foe); for a damaging move that KOs the Lv25 foe, patch only the foe party's level in the generated lab (Aeroblast: foe Lv40).
PAPERCUT: after a recharge move (Hydro Cannon, Frenzy Plant) the player-orientation surrounding lab's recharge-turn rows after the Tackle are 2 rows early in the engine; the move and the Tackle are exact.
PAPERCUT: a charge-turn command's sound clock (Skull Bash) cannot emit the first SE without a catch-up, and the next turn's Tackle spacing is 29 vs the ROM's 30.
PAPERCUT: the HPD4 table has no effect for leadless bodies.
PAPERCUT: the generic sound table is one row late through the live adapter for a body that is not yet in `MTR8_SHAPE_A_MOVE_IDS`; register shape-A before calibrating hand-written ops (Leech Life needed +1 afterwards).
PAPERCUT: `monbg` on the target (Aeroblast, as in Blast Burn) makes it a BG mon that draws behind every OBJ in both orientations; the same note as in mtr16, found again by a 96 / 209 opponent-orientation row count.

## mtr18 (2026-12-13, integration lane, base `606b21d47`): Volt Tackle and Powder Snow live Scene ON adapters, 2 of the 11

Order given: 239 Twister, 130 Skull Bash (only with a sound clock rule found in 30 minutes), 311 Weather Ball (only if the live path sees the weather cheaply), then Random2 127 / 331 / 346 as D3. Volt Tackle and Powder Snow (done first: no Random2, all-deterministic scripts) landed. One commit per move, each with the mtr16 / mtr17 registrations.

| move | commit | dense rows (both orientations, two fresh runs) | script SEs | surrounding lab (the move, then the other side's Tackle) |
|---|---|---|---|---|
| Volt Tackle 344 | `b902d8dc7` | 273 / 274 rows 0 px | `mvs1-volttackle-{player,opp}-on` ROM == engine | every SE row and print +0 |
| Powder Snow 181 | `511ebae40` | 288 / 290 rows 0 px (the length follows the last snowball's death row, which moves with the target / attacker pic Y) | `powderSnowOps(last)`: 11 ICY WIND SEs every 6 rows from last + 8; `mvs1-powdersnow-{player,opp}-on` ROM == engine | every SE row and print +0 (player lab was +3 until the crystal start, blend close, window and SE frames were made functions of the last snowball row) |

Receipts: `tools/integration/fixtures/mtr18-{volttackle,powdersnow}-live-receipt.json`.

Not landed (nothing committed in src):
- 311 Weather Ball: `BattleResolutionDisplayedField` (the live path's only field input) carries two battlers and no weather, so the script's `AnimTask_GetWeather` branch (Normal / Fire / Water / Sandstorm / Ice, five different bodies) cannot be chosen; a no-weather-only body would draw the wrong art under any active weather. Needs the displayed weather threaded into the live request first.
- 130 Skull Bash: not retried; the blocker found in mtr17 (the charge-turn command's sound clock cannot emit the first SE without a catch-up) is unchanged and no rule was found; archive `.integration/evidence/mtr17/dropped-skullbash`.
- 239 Twister: eleven AnimMoveTwisterParticle leaves, three rocks and two `create_random_pos_hitsplat_sprite` (Random2): a D3 faithful-random body with pinned-word proofs; not started inside the window.
- 127 Waterfall, 331 Bullet Seed, 346 Water Sport: D3 faithful-random bodies (Random2 bubbles, seeds, `AnimTask_WaterSport`), not started.

Remaining Metronome-only moves without a live adapter: **9** (11 - Volt Tackle - Powder Snow): 100 Teleport (unreachable), 119 Mirror Move (unreachable), 267 Nature Power (unreachable), 127 Waterfall, 130 Skull Bash, 239 Twister, 311 Weather Ball, 331 Bullet Seed, 346 Water Sport. Six of them are reachable.

PAPERCUT: the live path's displayed field has no weather, so every weather-dependent body (Weather Ball) is unreachable for an exact adapter until it is threaded through.
PAPERCUT: a script whose length depends on pic Y (Powder Snow: the snowballs leave the screen at a species-dependent row) needs its SE ops built from the computed last-particle row, not a fixed table; a table calibrated on one species is +3 on another.
PAPERCUT: a generated mvs1 surrounding lab where the foe's follow-up move reuses an SE id (Seismic Toss reuses 137) makes the `mvs1` test's row count too long; slice to the move's own rows.

mtr18 acceptance: `npm run typecheck` clean (after the last src commit `8890ac720`); score9 `mtr18` (both scenes, 23 corpora, 46 cells, commit `8a778672d`, src identical to `511ebae40`) against `wfb2m`: 0 missing / 0 extra, every cell +0 mass and +0 exact; a one-corpus spot check `mtr18b` (t2p, both scenes) on `8890ac720` equals the base (ON 306 / 57 / 0, OFF 63 / 4 / 0). `tests/ldt1DeferredData.test.ts` 7 / 7. Importer set (8 src files + `tests/liveShadowRows.test.ts`, 44 batches): 24 of 44 batches done inside the cap, all pass except batch-00's stale `animationBoundaryRatchet` failure from before `8890ac720` (re-run: 3 / 3 pass); batches 24-43 and `npm run test:gate` not run (the 210-minute cap).
