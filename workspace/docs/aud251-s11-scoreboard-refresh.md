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

The 2026-12-11 sections (mtr9, mtr10, rcl1, mtr11, mtr12, mtr13) are in `docs/archive/aud251-s11-scoreboard-refresh-2026-12-11.md` (cln36).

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

## wbl1 (2026-12-14, integration lane, base `bd0a26be1`): Weather Ball 311, weather threaded into the live request, Normal and Fire bodies live; Water, Sandstorm and Ice not started

Order given: (1) thread the battle's weather into the live move-animation request (read-only); (2) one commit per Weather Ball body (Normal / Fire / Water / Sandstorm / Ice, chosen by `AnimTask_GetWeather`), each with its dense proof, direct sound labs and surrounding lab.

Mechanism (`f798d086d`): `AnimTask_GetWeather` reads `gWeatherMoveAnim`, bytes 12-13 of the controller's MOVE_ANIMATION buffer = `gBattleWeather` when `WEATHER_HAS_EFFECT2` (Cloud Nine / Air Lock zero it). The `BattleMoveAnimationRequest` now carries `weather` (the hit-chain opcode passes the 7th argument; `battleAnimWeatherOf` maps it to none / sun / rain / sandstorm / hail in the script's own match order sun, rain, sandstorm, hail). Nothing in rules, damage, RNG or event order changed. `tests/battleScriptWeatherBallOpcode.test.ts` (23 tests) pins rain / sun / sandstorm / hail / none, permanent vs temporary bits and the two suppressing abilities.

| body | commit (tree) | dense rows (both orientations, two fresh runs, 0 px) | script SEs | surrounding lab (the move, then the other side's Tackle) |
|---|---|---|---|---|
| Normal (no weather) | `8776c2666` (`ee6faf9b3`) | 165 / 142 | SE_M_SWAGGER, SE_M_DETECT, SE_M_MEGA_KICK2: `mvs1-weatherballnormal-{player,opp}-on` ROM == engine | every SE row and print +0 |
| Fire (sun) | `5d9143929` (`f2da0c4e1`) | 204 / 181 | SE_M_SWAGGER, SE_M_DETECT, SE_M_FLAME_WHEEL x3, SE_M_FLAME_WHEEL2: `mvs1-weatherballfire-{player,opp}-on` (turn 2 under a real Sunny Day) ROM == engine | every SE row and print +0 (13 / 15 SE rows, 7 / 9 prints; ENGINE_RNG_SEED 52) |

Fire details: three `gWeatherBallFireDownSpriteTemplate` embers (SMALL_EMBER frames, 4 ticks each) born 18 / 30 / 42 rows after the white blend start, 25-tick linear fall onto the target, the target's ShakeMon 28 rows after the last birth; no hitsplat. The opponent-orientation dense proof and test run with `POKEBENCH_LIVE_ORDER_INPUT=none`: the production sprite-order tracker has no plan unit for the preceding Weather Ball body (the adapter does not consume the order). Staging: turn 1 the other side sets the sun with a real Sunny Day (`weatherSetters` in `tools/integration/mvs1-other-side.json`); turn 2's Weather Ball takes the Fire body. Rain, sandstorm and hail requests still decline to the no-adapter pause (`WEATHER_BALL_IMPLEMENTED_KINDS`, `tests/animation/liveMtr18Adapters.test.ts`).

Receipts: `tools/integration/fixtures/mtr18-weatherball{normal,fire}-live-receipt.json`.

Not started (past the cutoff for starting a body; each needs its own sprite template assets, effect body, weather staging with Rain Dance 240 / Sandstorm 201 / Hail 258, a dense ROM proof and two sound labs):
- Water (rain): `WaterDown` x3, SE_M_CRABHAMMER, SE_M_GIGA_DRAIN.
- Sandstorm: `RockDown` x3, SE_M_ROCK_THROW, SE_M_STRENGTH, the scatter and ShakeMon2.
- Ice (hail): `IceDown` x3, SE_M_HAIL, ShakeMon2, SE_M_ICY_WIND and IceCrystalEffectShort.
Weather Ball therefore stays adapted for the none and sun weathers only; a battle under rain, sandstorm or hail still gets the bounded pause.

Remaining Metronome-only moves without a live adapter: **9** by move id (Weather Ball is now partly adapted, so it stays on the list until its other three bodies land): 100 Teleport (unreachable), 119 Mirror Move (unreachable), 267 Nature Power (unreachable), 127 Waterfall, 130 Skull Bash, 239 Twister, 311 Weather Ball (Normal and Fire only), 331 Bullet Seed, 346 Water Sport. Six of them are reachable; 311 has two of its five bodies.

PAPERCUT: the production sprite-order tracker (`fixtureSpriteOrder`) has no plan unit for body 311, so an opponent-orientation dense proof that has a Weather Ball as the preceding body needs `POKEBENCH_LIVE_ORDER_INPUT=none`.
PAPERCUT: a two-turn weather lab leaves the move-menu cursor on the weather setter's slot; the second turn's trace needs LEFT / UP before A or the move never runs (the mvs1 opponent lab's second-turn move silently failed that way and only the Weather Ball rows were compared).
PAPERCUT: a Lv25 foe is KO'd by the Lv50 Weather Ball, so the mvs1 weather labs need a foe level exception (49) and the surrounding opponent lab needs a resisting target (ONIX) to survive two Weather Balls and still Tackle.
PAPERCUT: the dense window of a fixture can run one row past the effect's end (the last rows are the idle field); a labCompare on the next print finds it (Fire opponent 182 -> 181).

wbl1 acceptance: `npm run typecheck` clean (exit 0, 4 m 27 s) after the last src commit `5d9143929`; score9 `wbl1` (both scenes, 23 corpora, 46 cells, commit `5d9143929`, src tree `191e7b997`) against `tbd1m` (the supervisor's run of `bd0a26be1`): 0 missing / 0 extra in every cell, every cell +0 mass and +0 exact (no corpus reaches Weather Ball). `tests/ldt1DeferredData.test.ts` 7 / 7. The importer set (the 11 src files changed since `bd0a26be1` + `tests/liveShadowRows.test.ts`, 54 batches) was 30 of 54 batches done with 0 failures when the 180-minute cap came; the rest, and `npm run test:gate`, were not run (score9 took 57 minutes of the budget).

## wbl2 (2026-12-14, integration lane, base `72d92bd55`): Weather Ball 311 Water, Sandstorm and Ice bodies live; every body of Weather Ball is now adapted

Same mechanism as wbl1 (the request's `weather` picks the body; `src/animation/weatherBall.ts` simulates it row by row). One commit per body, each with the dense proof, the two sound labs, the surrounding lab, the tests and the shadow rows registered together.

| body | commit (tree) | dense rows (both orientations, two fresh runs, 0 px) | script SEs | surrounding lab (the move, then the other side's Tackle) |
|---|---|---|---|---|
| Water (rain) | `beb9934eb` (`b8edb412c`) | 181 / 158 | SE_M_SWAGGER, SE_M_DETECT, SE_M_CRABHAMMER x3, SE_M_GIGA_DRAIN: `mvs1-weatherballwater-{player,opp}-on` (turn 2 under a real Rain Dance 240) ROM == engine | every SE row and print +0 (ENGINE_RNG_SEED 52 / 6) |
| Sandstorm | `22633cbd3` (`c5fef69b6`) | 179 / 156 | SE_M_SWAGGER, SE_M_DETECT, SE_M_ROCK_THROW x3, SE_M_STRENGTH: `mvs1-weatherballsandstorm-{player,opp}-on` (a real Sandstorm 201) ROM == engine | every SE row and print +0 (seeds 1505 / 32) |
| Ice (hail) | `cff9c93b7` (`d266ca894`) | 231 / 208 | SE_M_SWAGGER, SE_M_DETECT, SE_M_HAIL x3, SE_M_ICY_WIND x8 (the ShakeMon2's and the seven crystals'): `mvs1-weatherballice-{player,opp}-on` (a real Hail 258) ROM == engine | every SE row and print +0 (40 / 41 SE rows, 9 / 10 prints; seeds 1505 / 67) |

Details: Water: three `gWeatherBallWaterDownSpriteTemplate` bubbles (SMALL_BUBBLES tiles 4..7, affine 0x150) born 0 / 10 / 25 rows apart, ShakeMon. Sandstorm: three `gWeatherBallRockDownSpriteTemplate` rocks (BasicRock cell 2, -5 rotation per tick) born 0 / 7 / 23 rows apart, then the four `gRockScatterSpriteTemplate` fragments at the target's battle position and ShakeMon2. Ice: three hail particles (ANIM_TAG_HAIL, affine 0x150) born 0 / 12 / 24 rows apart after a 3-row lead (the second `loadspritegfx`), ShakeMon2 28 rows after the last birth with the seven `IceCrystalEffectShort` crystals (the Ice Punch hit crystals; the x offsets are negated for the opponent attacker). BLDCNT is clear through the Weather Ball script, so the OBJ-blend crystals draw opaque (not the 12 / 8 alpha of the Ice Beam). The opponent windows are one row shorter than the ROM's active span (Water 1178, Sandstorm 156, Ice 208): the last row is the idle field.

Receipts: `tools/integration/fixtures/mtr18-weatherball{water,sandstorm,ice}-live-receipt.json`. Weather staging: turn 1 is the other side's real setter (Rain Dance 240 / Sandstorm 201 / Hail 258) in `overrides.parties` (`weatherSetters` in `tools/integration/mvs1-other-side.json`); the sandstorm and hail turn 1 runs longer (the end-of-turn animation and buffets), so those fixtures' scenarios and the labs carry a lengthened turn-1 segment (`weatherTurn1Frames` 1400) and the fixtures' field HP is the post-buffet value.

Remaining Metronome-only moves without a live adapter: **8** by move id (Weather Ball drops off the list, all five bodies adapted): 100 Teleport (unreachable), 119 Mirror Move (unreachable), 267 Nature Power (unreachable), 127 Waterfall, 130 Skull Bash, 239 Twister, 331 Bullet Seed, 346 Water Sport. Five of them are reachable.

PAPERCUT: the dense window of a fixture can run one row past the effect's end; the opponent orientation of Water (1179 -> 1178), Sandstorm (157 -> 156) and Ice (209 -> 208) needed the trim, found by the surrounding lab's +1 on the next print (the dense diff alone does not see it because the idle field matches).
PAPERCUT: sandstorm and hail make turn 1 run longer (end-of-turn animation, buffets), so a scenario or lab trace built for a no-weather turn 1 loses the turn-2 inputs silently (no cursor SE, the move never runs); lengthen turn 1 (1400 frames) and re-check that the move ran.
PAPERCUT: ROM sound probes of the two-turn weather labs need `--frames` 1700 or more, 2300 with the lengthened turn 1 of sandstorm / hail.
PAPERCUT: `labCompare --match-damage` can pick an engine seed whose roll is a crit on a killing hit (same HP deltas, an extra "A critical hit!" message and a faint offset); read the PRINTS row and re-run with a non-crit `--engine-seed` (Sandstorm opp needed 32).
PAPERCUT: the full `extract` run rewrites the rocks and scripts assets; revert them before committing.
PAPERCUT: a scenario trace edited in the same shell command as a blocked `rm -rf $var` is silently not applied; do the trace edit in its own command with literal paths.
PAPERCUT: the rocks of the Sandstorm scatter use `GetBattlerSpriteCoord` (the battle position), not the pic-offset point the falling sprites use.

wbl2 acceptance: `npm run typecheck` clean after the last src commit `dfbdb2c16` (tree `4ceca3666`, workspace src tree `08bedc824`); score9 `wbl2` (both scenes, 23 corpora, 46 cells, 71 table rows, commit `dfbdb2c16`) against `m1214` (the supervisor's run of `72d92bd55`): 0 missing / 0 extra in every cell, every cell +0 mass and +0 exact (no corpus reaches Weather Ball). The importer set (the 8 src files changed since `72d92bd55` + `tests/liveShadowRows.test.ts`, 1051 files in 43 batches): 1051 passed, 0 failed. `npm run test:gate`: 2851 / 2851 passed (exit 0). T2H was never scored.

## mtr19 (2026-12-14, integration lane, base `b0edeead5`): Bullet Seed 331 and Water Sport 346 live Scene ON adapters as D3 faithful-random bodies; Twister 239 and Waterfall 127 not started

Order: the step listed Twister, Waterfall, Bullet Seed, Water Sport; Bullet Seed was done first (the cheapest: a linear flight plus a scatter) and Water Sport second, and the 40-minute drop rule left no room for a Twister or Waterfall attempt before the stop-adding cutoff (100 minutes left). Both landed bodies are faithful random (a presentation Random2 plan, pinned-word proofs, counted in `faithfulRandomAdapters` / `faithfulRandomCount` and `outsideCatalogueFaithfulRandomBodies`, never in `implementedCount` / `LIVE_MOVE_ANIMATION_IDS`, never exact): `faithfulRandomCount` 14 -> 16, `implementedCount` unchanged.

- **Bullet Seed 331** (`849d0e0c2`): ten `AnimBulletSeed` sprites, one per 7 rows (a 20-tick linear flight, then two Random2 words per seed at ages 25 + 7k for the 16-tick scatter) and the target's ShakeMon2; idle lead 4, 111 rows. Dense framebuffer exact under the pinned words, 111 / 111 rows at 0 px, both orientations, two fresh runs each (`tools/integration/fixtures/mtr19-bulletseed-live-receipt.json`). Direct sound labs `mvs1-bulletseed-{player,opp}-on` ROM == engine (ten SE_M_HORN_ATTACK); surrounding labs `mtr19-bulletseed-next-{player,opp}-on` (the faster foe's Tackle first, then the hits) exact on the first turn (13 / +0), the second use is +4 as Icicle Spear's.
- **Water Sport 346** (`8ed8d72c2`): `AnimTask_WaterSport`'s phase machine, 91 `gSmallWaterOrbSpriteTemplate` droplets (one per 2 task steps, a 16-tick arc, then three Random2 words at ages 22 + 2k and a 6-tick arc), idle lead 6, 245 rows. The droplets use the ROM's gSprites slots (lowest free above the five reserved ones) and its OAM tie order: equal (subpriority, y) sprites keep the previous frame's order, a lower OAM index draws on top. Dense framebuffer exact under the pinned words, 245 / 245 rows at 0 px, both orientations, two fresh runs each (`tools/integration/fixtures/mtr19-watersport-live-receipt.json`). Direct sound labs `mvs1-watersport-{player,opp}-on` ROM == engine (three SE_M_SURF and the swept fourth); surrounding labs `mtr19-watersport-next-{player,opp}-on` exact on all six SE rows and the print after the body (+0; the script ends on the last SE_M_SURF, 5 rows past the 245-row window, `LIVE_MOVE_LEADLESS_TAIL_ROWS` 346).
- **Twister 239** and **Waterfall 127**: not started. Twister is ten leaf and rock sprite families with split background priority; Waterfall is a blended monbg, bubble pairs and ice crystals plus the hit. Neither could be proven pixel-exact inside the 40-minute rule before the cutoff.
- **Skull Bash 130**: out of scope for this step.

Remaining Metronome-only moves without a live adapter: **6** by move id (Bullet Seed and Water Sport drop off the list): 100 Teleport (unreachable), 119 Mirror Move (unreachable), 267 Nature Power (unreachable), 127 Waterfall, 130 Skull Bash, 239 Twister. Three of them are reachable.

PAPERCUT: the sound-op frames are not simply the ROM sound frame minus 67; Water Sport's ops needed minus 65 (the idle lead moves them), so a first guess from the Hydro Cannon pattern is 2 rows early on both sides. Pin the ops against the `mvs1-*` labs before anything else.
PAPERCUT: the dense diff cannot see a script that ends on its last SE: only the surrounding lab's print after the body (-5 for Water Sport) does, so read the print rows, not just the SE rows.
PAPERCUT: `labCompare --match-damage` reports "same" (no seed) for a lab whose default seed already matches; the test must then use the lab's own seed (1), not the other side's searched seed (Water Sport opp).
PAPERCUT: when a ROM sprite is born on frame k its OAM entry first appears on row k + 1 (callbacks run before the task, the OAM is built before the creation); rendering it on row k is one row early on every creation row.
PAPERCUT: `tests/audioProbeFixtures.test.ts` pins an alphabetical list, so a new `mvs1-*` fixture goes where it sorts (after `mvs1-volttackle`), not next to the previous move's.


mtr19 acceptance (code tree 016c8caec, identical src to the docs snapshot): `npm run typecheck` exit 0 after each src commit; ldt1 7 passed; score9 vs `m1214` 46 cells, 0 missing / 0 extra, +0 mass / +0 exact everywhere (T2H not scored); importer set 1056 files in 43 batches, PASS, 0 failed; `npm run test:gate` 2850 passed / 1 failed (361 files, 360 passed). The one failure is `tests/gate6CoverageManifest.test.ts` (regenerated manifest differs only by `ability:ABILITY_LEVITATE` `engineReferenceCount` 14 vs 15), unrelated to mtr19 (no Levitate reference changed since b0edeead5; the census sites last moved in 82ca6d2af) and left for the owner of that manifest.
PAPERCUT: the committed gate6 coverage manifest is stale against the Levitate census (14 committed vs 15 regenerated); `test:gate` is red on a clean mtr19 tree until it is regenerated.
PAPERCUT: a docs commit made from the main checkout path (`cd .../workspace` instead of the worktree) landed on `master`; it was undone by a compare-and-swap `update-ref` (master back at fa23a308b) and re-applied in the worktree.

## mtr20 (2026-12-14, integration lane, base `5fa3edd26`): Waterfall 127 and Twister 239 live Scene ON adapters as D3 faithful-random bodies; both reachable moves of the last step landed

Both bodies are faithful random (a presentation Random2 plan, pinned-word proofs, counted in `faithfulRandomAdapters` / `faithfulRandomCount` and `outsideCatalogueFaithfulRandomBodies`, never in `implementedCount` / `LIVE_MOVE_ANIMATION_IDS`, never exact): `faithfulRandomCount` 16 -> 18, `implementedCount` unchanged. One commit per move.

- **Waterfall 127** (`1f869ce72`): a blended monbg on the target, the attacker's ShakeMon and lunge, eight bubble pairs, then nine groups of a water hit splat and two drifting bubbles (two Random2 words each, 36 in all) with the target's ShakeMon2; idle lead 13, 158 rows. Dense framebuffer exact under the pinned words, 158 / 158 rows at 0 px, both orientations, two fresh runs each (`tools/integration/fixtures/mtr20-waterfall-live-receipt.json`). Direct sound labs `mvs1-waterfall-{player,opp}-on` ROM == engine (eight SE_M_CRABHAMMER on the attacker's pan, SE_M_WATERFALL on the target's); surrounding labs `mtr20-waterfall-next-{player,opp}-on` (the foe's Tackle after the body) exact on all twelve SE rows and both prints (+0; `LIVE_MOVE_LEADLESS_TAIL_ROWS` 127: 8 rows).
- **Twister 239** (`85cf8fac4`): twelve `AnimMoveTwisterParticle` sprites (nine leaves and three rocks on a sine climb, split background priority: in front of the mons while the wave phase is below 0x80, behind otherwise), then four hit splats (two basic, two `AnimHitSplatRandom` with two Random2 words each) and the target's ShakeMonInPlace; idle lead 13, 187 rows. Dense framebuffer exact under the pinned words, 187 / 187 rows at 0 px, both orientations, two fresh runs each (`tools/integration/fixtures/mtr20-twister-live-receipt.json`). Direct sound labs `mvs1-twister-{player,opp}-on` ROM == engine (SE_M_TWISTER, then four SE_M_COMET_PUNCH on the target's pan); surrounding labs `mtr20-twister-next-{player,opp}-on` exact on all eight SE rows and both prints (+0; `LIVE_MOVE_LEADLESS_TAIL_ROWS` 239: 8 rows).
- **Skull Bash 130**: out of scope for this step.

Remaining Metronome-only moves without a live adapter: **4** by move id (Waterfall and Twister drop off the list): 100 Teleport (unreachable), 119 Mirror Move (unreachable), 267 Nature Power (unreachable), 130 Skull Bash (out of scope). None of the three reachable moves of mtr19 remains except Skull Bash.

PAPERCUT: the dense ROM sort key is the OAM top y (centre minus half the sprite height), not the centre; sorting Twister's leaves, rocks and splats by centre y put 9 of 187 rows wrong wherever different-size sprites overlapped.
PAPERCUT: lower OAM priority bits draw on top, so a sprite with priority 1 (Twister's leaf on the near half of its wave) is in front of the mons and priority 3 behind them; the painter's priority sort runs descending.
PAPERCUT: a sprite that dies on a frame frees its OAM slot only after that frame's creations, so a same-frame creation cannot reuse it; the persistent-slot tie order depends on it.
PAPERCUT: Twister's sound-op frames are the ROM sound frame minus 64 (not 63) for the player lab, and the same engine frames serve the opponent lab (ROM +4); pin them against the `mvs1-*` labs first.
PAPERCUT: `npx tsc --noEmit -p .` runs out of heap; use `npm run typecheck` (8 GB, flock-serialised, 5 to 7 minutes when another session holds the lock).

mtr20 acceptance (code tree `85cf8fac4`, src identical to the docs snapshot `c5055affe`): `npm run typecheck` exit 0 after each src commit; ldt1 8 passed (Waterfall commit); score9 `mtr20` vs `m1214b` 46 cells, 0 missing / 0 extra, +0 mass / +0 exact in every cell (T2H not scored); importer set 1063 files in 43 batches, PASS, 0 failed; `npm run test:gate` 361 files, 2851 passed / 0 failed (the gate6 Levitate manifest was regenerated since mtr19).

## sbs1 (2026-12-15, integration lane, base `3af9ed730`): Skull Bash 130 live in Scene ON (charge turn) with exact sounds; the rule found

**The rule (source: `BattleScriptFirstChargingTurn`, the shared two-turn script).** The ROM runs the pre-box pause (`chargeTurnBoxLeadRows`, E-2 rows) and then an 8-row empty box before the body command; the animation's own clock A0 is ROM row 38 and its first SE (script frame 0) fires on row 39. The engine starts the body *command* at row 42 (pre-box pause + 8-row empty box), so a body whose script clock starts with `scriptRow > 0` has already passed its first SE when the first body tick runs. Fix (`moveAnimSounds.ts`, `CHARGE_TURN_CATCH_UP_MOVE_IDS = {130}`): on the first tick, ops with `frame < scriptRow` are emitted at once, stamped earlier by `scriptRow - frame` ticks (`setSoundTickLead`). The body command is pre 3 + idle 1 + 113 dense = 117 rows (the 5-row hit tail does not belong to the charge turn, so no `LIVE_MOVE_LEADLESS_TAIL_ROWS` entry). The off-by-one on the foe's Tackle after the charge turn (29 vs 30) is the hit SE lead: the turn opens on the charge box, not a used-print, so `usedMoveHitSoundLeadOf` gives that Tackle the one-tick `USED_MOVE_SOUND_LEAD` (Scene ON, segment 0 only). The stat chain after the charge print (`stat` 3 rows, stats-change extra hold 4, no used-print SE tick lead) is gated on the `chargeBox` flag of `BattleStatTiming` (Scene ON only; the OFF branch is unchanged). The strike turn declines to the bounded pause (`case 130` returns null on odd turns); it is presentation only (no battle rule, damage, RNG or event-order change).

**Evidence.** Dense framebuffer both orientations, twice fresh: 113 / 113 rows at 0 px each (`tools/integration/fixtures/mtr17-skullbash-live-receipt.json`, digests identical to the archive's). Direct labs `mvs1-skullbash-{player,opp}-on` ROM == engine (the two SE 152, `slice(0, 2)`: the strike turn's own SE 152 is not adapted). Surrounding labs `mtr17-skullbash-next-{player,opp}-on` (seeds 532 / 126): every compared row +0 (SE 152 @39 and @95, print 159, SE 239 @257, print 331 / 431, SE 139 @477, SE 13 @506; opponent lab exact 5 / 5). `chg5-skullbash-foefirst-wg-on`: charge turn exact.

**Measured, not fixed (strike turn, unadapted).** In the player lab the turn-2 print is +2 and the strike SEs (152 @625, 20 / 141 @677 / 685 / 694) are missing, with SE 13 and SE 16 / faint far early (-120 to -41). In the foefirst lab the turn-2 first print is -5 (it was +2 before the change: the sum of a +7 charge-chain error and the same -5 tail error). The Water Gun SE 13 at 195 is -1 (pre-existing). Dig-class charge turns have no hit lead (unmeasured).

**score9** (`sbs1 both --tree <worktree>`, commit `2a2f63667`, tree `c96c6ed06eea0a1c09b6fe40fa7f8d6d81f11c24`) vs `final-ed0cf7f3c`: 46 of 46 cells, 0 missing / 0 extra, +0 mass in 45 cells. T2J ON is +6 mass (2,217 -> 2,223), -5 exact, in two windows: seed 4456 `res19` (9 -> 13) and seed 3431 `res1` (56 -> 58); in both the first differing row is SE 239 (the Skull Bash charge-turn stat SE), which moved earlier toward the ROM (A +5 -> B +2 and A +4 -> B +1) while later rows of the same window got worse, and the engine's frame count after that window is one frame later than before (`cmp.json` engineFrame +1 from seed 4456's window on). These windows reach the new charge-turn body; the residual SE 239 +2 / +1 (the labs are +0) was not chased inside the step's time (T2H not scored, ranked or probed). Evidence: `.integration/evidence/sbs1/` (score9-wait8.txt, segdiff-t2j.txt).

PAPERCUT: `labCompare.sh` hides `console.error` from the engine run, so a debug line in `src/` never shows; a scratch vitest (`npx vitest run FILE --maxWorkers=1`) printing the ops is the quick way to see a body clock.
PAPERCUT: `tar xzf` fails in this shell; `tar -xzf` works.

## sbs2 (2026-12-15, integration lane, base `81622c75f`): the sbs1 T2J ON +6 explained and fixed; Skull Bash's stat chain is Skull Bash's only

**Cause.** sbs1 gave the charge turn's own stat change (Skull Bash's DEFENSE up, `battle_scripts_1.s:1811-1822`) a Scene ON timing (`chargeBox`: stat row 3, SE lead 0, stats-change hold 4). The gate was "a STATS_CHANGE that follows a charge-script message", so it also caught the foe's end-of-turn Speed Boost (`BattleScript_SpeedBoostActivates`) after the player's Dig charge print. In seed 4456 res19 and seed 3431 res1 (a Ninjask / Sableye foe faster than the player's Dig) it moved SE 239 three rows earlier (towards the ROM, by accident) but also put the Speed Boost print and everything after it one row later (+4 on the print), so the window grew 9 -> 13 and 56 -> 58.

**Older error under it, also fixed.** The player's charge print after a foe action keeps `CHARGE_TURN_PLAYER_AFTER_ACTION_HOLD_ROWS` (3). The ROM has no such hold when an end-turn chain follows (weather tick, poison / burn tick, already exempt); Speed Boost is the same chain (`BattleScript_SpeedBoostActivates` is the end-turn ability tick), so it now joins them (`nextMessageIsSpeedBoostTick`, in the hold condition and in `playerChargeTickHandoffRows`).

**Fix** (`battleResolutionPresentation.ts`, presentation only): `chargeTurnStatTiming` returns the `chargeBox` timing only when the animation's source label is `BattleScript_EffectSkullBash`; the Speed Boost tick drops the 3-row hold. No rule, damage, RNG or event-order change; Scene OFF untouched.

**Lab** `sbs2-digfoefirst-speedboost-{on,off}` (`tools/integration/sbs2/genLabs.py`; player Rattata L40 [Dig], foe Ninjask L50 [Slash], 2 turns), ROM vs engine (`--match-damage`, engine seed 21): SE 175 x5 at 260 .. 396, SE 239 at 543 and the Speed Boost print at 617, all exact with the fix. Unfixed sbs1 gave SE 239 543 (exact by accident) and print 621 (+4); the pre-sbs1 code gave 546 / 620 (+3). Tier-1: `tests/sbs2DigSpeedBoostAfterFoe.test.ts` (fails on the committed pre-fix source, passes with the fix).

**Windows** (engine replay, `aud249Rescore.sh`): seed 4456 res19 9 (tbd6) / 13 (sbs1) -> 6; seed 3431 res1 56 / 58 -> 53; first-row SE 239 offset +5 / +4 (tbd6) -> +2 / +1. Residual +2 / +1: the ROM's SE 175 -> SE 239 gap varies by window (147 in the lab, 148 and 146 in the two real ones) while the engine's is 147 / 150 / 148; not explained, left.

**Latent, not touched.** The Scene OFF path has the same loose "after a charge message" shape for stat timing; Scene OFF is +0 everywhere and no OFF corpus reaches it, so it was left.

**score9** (`sbs2 both --tree <worktree>`, commit `586c16949`) vs `tbd6`: 46 of 46 cells, 0 missing / 0 extra, every cell +0 mass / +0 exact except T2J ON -6 mass (2,217 -> 2,211); no corpus that reaches Skull Bash moved. Scene OFF +0 in every cell. Tuning sums (no T2P, no T2H): ON 8,723 (+0), OFF 1,454 (+0); with every tuning corpus ON 37,378 vs 37,384 (-6). T2H not scored.

**Checks.** `npm run typecheck` exit 0 (586c16949); Tier-1 set (chg4 / chg5 / dgt1 / mix3 / mtr17 / mvs1 / sbr2 / sbs1 / tbd1-6 / liveShadowRows / liveStatusImplementedCount + the new test) 24 files, 356 tests; importers for `battleResolutionPresentation.ts`: 965 files in 39 batches, 0 failed; `npm run test:gate` 361 files, 2,851 tests, exit 0.

PAPERCUT: `labCompare.sh` hides the engine's `console.error` and a damage mismatch only shows as a "DAMAGE differs" warning; `--match-damage` finds the engine seed (21 here).
PAPERCUT: engine-only replay (`tools/audio/aud249Rescore.sh FROM TO SEED on`, ~9 s a seed) is the fast way to iterate on a score9 window; a full `score9 both` is ~80 minutes.
PAPERCUT: `exec`-ing another lab generator (`genLabs.py`) fails with `NameError: __file__`; load its helpers by splitting the source at its `for n, d in labs.items():` loop and exec with `__file__` set.
PAPERCUT: `workspace/.integration` does not exist in a fresh worktree; the evidence / corpora paths need a symlink to the main checkout's `workspace/.integration` (removed again before finishing).

## sbs3 (2026-12-15, integration lane, base `06e4a0752`): the Skull Bash STRIKE turn live in Scene ON, pixels and sounds exact

**Before.** sbs1 adapted only the charge turn; `case 130` returned null on odd turns, so the strike turn declined to the bounded pause (no strike SEs, print +2 in the player lab, the foefirst lab's turn-2 print -5).

**Body** (`src/animation/skullBash.ts` `skullBashStrikeAtAge`, `SKULL_BASH_STRIKE_LAST_AGE` 138; `sceneOnPresentation.ts` `sceneOnSkullBashView`; `battleScene.ts` `renderSceneOn_SKULL_BASH`; `liveMoveAnimation.ts` config / duration). The turn parity is `request.turn & 1` (the strike is the second, odd, turn). ROM script (`SkullBashAttack`): `SkullBashPosition` mode 0 (8 rows of +-3 x2, a rotate of 8 x 0xC0, 8 shakes of +-2 held 2 rows each, 12 hold rows, 3 dash rows of +-8), `SE_BANG` with the BG black (3 rows) then white (5 rows) blend (blend_y 14), `AnimTask_ShakeMonInPlace` on both mons (attacker 2, target 10, 40 shakes), `gFlashingHitSplatSpriteTemplate` (visible every other row, 6 flashes) and `SkullBashPosition` mode 1 (the rotation unwinds in 8 rows). Measured: **5 idle lead rows, 139 dense window rows**. No battle-rule, damage, RNG or event-order change; Scene OFF untouched.

**Harness** (`tools/integration/liveAdapterFramebuffer.ts`, no engine behaviour): `precedingBodies[].turn` is now passed through (`fixtureBattlerX2Input` dropped it, so the target's retained x2 history of a preceding body ran as turn 0) and `orderUnlent` gives a body the sprite order of a plain attacker where the production order tracker has no plan unit for 130.

**Evidence (pixels).** Dense framebuffer in both orientations, two fresh direct-mGBA runs each, digests identical: **139 / 139 rows at 0 px in both orientations** (`tools/integration/fixtures/sbs3-skullbash-strike-live-receipt.json`; ROM fixtures `tools/compare/fixtures/skullbash-strike-{player-surskit-opponent-onix,opponent-surskit-player-onix}.json`; battle-lab fixtures `tools/battle-lab/sbs3-skullbash-strike-{player,opponent}-onix.json`). Pinned by `tests/animation/liveSbs3SkullBashStrike.test.ts` (duration 139 on odd / 113 on even turns, receipt, every row's hash). Three residuals on the way, all fixed in the body: target HP (103) in the fixtures, the age-52-only mismatch (`shakeTick` starts one row before the impact), and y2 applying to both sides' rotation rows.

**Evidence (sounds).** The strike's SEs (`SKULL_BASH_STRIKE_OPS`, `animSoundOps.ts`; `variantOf` picks by `turn & 1`): SE 152 pan -64 at script frame 1, SE_BANG 20 at 53, SE 141 (pan +63) at 53 / 61 / 70. Labs `mvs1-skullbash-{player,opp}-on` are now compared over **all** SE 152 / 20 / 141 rows (the `slice(0, 2)` is gone): ROM == engine, 7 rows (player) / 2 (opp) in `tests/mvs1CalledMoveSounds.test.ts`; labCompare: player exact 13 / 13, opp exact 7 / 7, 0 missing / 0 extra, all +0 (prints 4 / 4 and 3 / 3 exact).

**Surrounding labs** (`tests/mtr17SurroundingLabs.test.ts` now `ids [152, 239, 139, 13, 20, 141]`, 11 rows player / 5 opp, and the vitest labs now pass `romTrainer` like labCompare): `mtr17-skullbash-next-player-on` exact 12 / 12 and prints 5 / 5, `mtr17-skullbash-next-opp-on` exact 5 / 5 and prints 3 / 3, **+0 on every compared row, the strike rows included**, damage the same in both (labCompare with the test seeds 532 / 126). `chg5-skullbash-foefirst-wg-on` (engine seed 29; `--match-damage` seed 21 rolled an extra message once the timing moved: the engine's RNG is timing-coupled) turn 2: the first print 684 +0 (was -5), the Skull Bash print 916, SE 152 @951, SE 20 and SE 141 @1003, SE 141 @1011 / 1020, SE 13 @1093 and SE 16 @1309 all +0 (summary exact 18 / offset 2, mass 2: the two offsets are the foe's Water Gun SE 13 at 195 / 847, -1 in turn 1 as in turn 2, pre-existing and not Skull Bash's). Pinned by `tests/sbs3SkullBashStrikeTurn.test.ts`.

**Timing rules the labs needed** (`battleResolutionPresentation.ts`, Scene ON, Skull Bash strike only; each is a ROM row the engine did not have):
- `SKULL_BASH_STRIKE_PRINT_TRIM_ROWS` 2: the player strike's "used Skull Bash" print came 2 rows after the ROM's (the two-turn second print lead, `twoTurnSecondPrintLead`).
- `SKULL_BASH_STRIKE_AFTER_ACTION_LEAD_ROWS` 1: the player's strike right after the foe's action (`BattleScript_MoveEnd` before, no placeholder body).
- `SKULL_BASH_STRIKE_FOE_FIRST_LEAD_ROWS` 5 (`lockedTurnPrintLead`, a prepended `timingPause` command): the foe's action ahead of the strike in the same turn.
- `SKULL_BASH_STRIKE_AFTER_LEVEL_DAMAGE_ROWS` 3: the foe's Seismic Toss (`BattleScript_EffectLevelDamage`, the mvs1 lab) has a ~3-row longer tail in the ROM than the engine models; the pause is gated to the strike.
- The hit SE lead (`usedMoveHitSoundLeadOf`) is the persisted used-move lead for a strike in a continuation segment, and the body sound lead (`usedMoveBodySoundLeadOf`) is 0 there (the turn-1 lead leaked into turn 2's SE 152, 2 rows early).

**Latent, not touched.** `LIVE_BATTLER_X2_MOVE_TABLE` has no measured entry for 130: after the strike the target's retained x2 history is treated as zeroed where the ROM's idle retains it (the dense receipt covers the strike window, not the rows after it).

**score9** (`sbs3 both --tree <worktree>`, commit `64b4bb3f4`, the last src commit, tree `a1abe283ea37461b91e7d65f4aed4a6b5c403189`) vs `sbs2`: 46 of 46 cells, 0 missing / 0 extra, **every cell +0 mass / +0 exact** (no corpus reaches a Skull Bash strike turn). Scene OFF +0 everywhere. Tuning sums (no T2P, no T2H): ON 8,723 (+0), OFF 1,454 (+0); with every tuning corpus ON 37,378 / OFF 6,475 (+0). T2H not scored, ranked or probed.

**Checks.** `npm run typecheck` exit 0 after the last src commit `64b4bb3f4` (an unused `SkullBashState` import found by the first run was dropped); the surrounding / pin tests (mtr17 + mvs1 155 tests, `liveShadowRows`, `liveMtr17Adapters`, `liveStatusImplementedCount`, `audioProbeFixtures`, `iu120RowsMirror`, `land97IdleLeadRows`, `factoryAnimationInventory`, `shp116ShadowPunchTiming` 2,880 tests, and the new `liveSbs3SkullBashStrike` / `sbs3SkullBashStrikeTurn`) pass; the Tier-1 chg4 / chg5 / dgs1 / dgt1 / lkc1 / rls1 set (30 tests) passes. Importer set (the 7 changed src files + `tests/liveShadowRows.test.ts`): **1,151 files in 47 batches, 0 failed**. `npm run test:gate`: 361 files, 2,851 tests, exit 0. No pin changed; no new `unsupported-branch` barrier.

PAPERCUT: the vitest surrounding labs (`mtr17SurroundingLabs`) ran `labBackedStage` without `romTrainer` while `labCompare.sh` passes it, so a vitest lab could be 3 rows off from the labCompare table for the same seed; `tests/chg5ChargeAfterAction.test.ts` and similar still omit it.
PAPERCUT: the engine's RNG is timing-coupled: once a presentation timing moves, `--match-damage`'s seed (21) can stop matching (an extra crit-like message, a +80 faint row); re-run `--match-damage` / try seeds after every timing edit (29 here).
PAPERCUT: sound ops depend on context: the persisted turn-1 `usedMovePrintU` body sound lead leaks into a continuation segment's first body (SE 152 2 rows early) unless a move opts out (`usedMoveBodySoundLeadOf`).
PAPERCUT: `fixtureBattlerX2Input` in `liveAdapterFramebuffer.ts` omitted `turn` for `precedingBodies`, so a preceding two-turn body ran as turn 0 (a 1,140 px residual).
PAPERCUT: the foe's Seismic Toss (`BattleScript_EffectLevelDamage`) tail is ~3 rows shorter in the engine than in the ROM; only the Skull Bash strike pauses for it (a general fix would move other labs).
PAPERCUT: `score9` is `tools/integration/score9/score9.sh` (no `bin/score9`); a full `both` took ~70 minutes here and the importer set 45+ minutes, so start both before the 100-minute mark.

## sbs4 (2026-12-16, integration lane, base `d198ca3ba`): the rows after the Skull Bash strike exact; `LIVE_BATTLER_X2_MOVE_TABLE` 130

**The rule** (`src/engine/liveBattlerX2History.ts`, two table entries and the doc comment; no battle rule, damage, RNG or event-order change). Measured with dense all-frames ROM captures (`tools/compare/sbs4DenseAllProbe.py`, `SBS4_ALL_FRAMES=1`; reads gSprites x2 / y2 every frame) in both orientations plus an ONIX-attacker lab:
- Target (opponent ONIX, player-orientation lab): x2 stays at its idle 1 from the strike's end (frame 775) through 957 and on through the foe's next (relative) Tackle to 1294. Source: the strike hits with the relative `AnimTask_ShakeMonInPlace`. So 130 is **target `keep`** (before: the fallback "power > 0 means the target is zeroed", which drew ONIX at x2 0, **1,091 px** on every ordinary row after the strike).
- Attacker (opponent ONIX doing Skull Bash): x2 1 -> 0 after the charge turn (frame 162, `SlideMonToOffsetAndBack`) and stays 0 after the strike (`AnimTask_SkullBashPosition` writes x2 absolutely). So 130 is **attacker `zeroed`** on both turns. With a Surskit attacker and an ONIX player target nothing changes (the player side has no idle rest offset), and the ONIX-attacker rows already match.

**Evidence (pixels).** `tools/integration/fixtures/sbs4-skullbash-poststrike-receipt.json` (generator `tools/integration/sbs4/genReceipt.ts`, rows rendered by the production ordinary-row and `hit-animation` path in `tools/integration/sbs4/postStrikeRows.ts`): three windows from the strike's last row to the next body, **182 (player lab, ROM 775..956) + 179 (opponent lab, 1248..1426) + 180 (ONIX-attacker lab, 1246..1425) = 541 rows, every sprite rect (opponent x136..215 y0..75, player x24..119 y56..111) at 0 px**, hit-blink rows included (blink starts at ROM 780 / 1254 / 1251; target invisible for d = 1..4, 9..12, ...). The full frame is also 0 px on the 40 rows before the target's HP drain (775..814, player lab); after that only the HP bar (2-6 px) and message text differ, which this step does not touch. **Two fresh direct-mGBA runs** produced byte-identical receipts. Pin: `tests/animation/liveSbs4PostStrike.test.ts` (7 tests: both turns' roles, the tracker's history for ONIX as target and attacker, the three windows against the receipt, a stale-history control).

**Surrounding labs unchanged** (all pass): `mtr17-skullbash-next-{player,opp}-on`, `chg5-skullbash-foefirst-wg-on`, `mvs1-skullbash-{player,opp}-on` (`tests/mtr17SurroundingLabs`, `mvs1CalledMoveSounds`, `sbs3SkullBashStrikeTurn`, `audioProbeFixtures`, `liveSbs3SkullBashStrike`, `liveBattlerX2History`, `liveShadowRows`: 275 + 2,729 tests).

**score9** (`sbs4 both --tree <worktree>`, commit `863c34d5c`, the last src commit; vs `final-dd2b5db87`): 46 of 46 cells, **0 missing / 0 extra, every cell +0 mass / +0 exact** (no corpus reaches Skull Bash). T2H not scored.

**Checks.** `npm run typecheck` exit 0 on the final tree (the first run found an unused `attackerSide` parameter in the new tool, TS6133, dropped in `362177a2b`; src unchanged since `863c34d5c`); importer set (`src/engine/liveBattlerX2History.ts` + `tests/liveShadowRows.test.ts`): PASS 559 files in 23 batches, 0 failed; `npm run test:gate` 361 files / 2,851 tests pass.

PAPERCUT: `LIVE_BATTLER_X2_MOVE_TABLE`'s unmeasured fallback ("power > 0 means the target is zeroed") is wrong for every relative-shake move, and the error is a whole-sprite 1,091 px on an ONIX / RATTATA opponent; a move that is reachable only through called moves (no Factory set carries it) has no corpus that would show it, so the next such move needs its own dense probe.
PAPERCUT: `score9.sh --wait` prints nothing when an outer `timeout` kills it and the harness moves a call over ~540 s to the background; use `--status` (non-blocking) between waits and keep `--wait` under 450 s.
PAPERCUT: `tools/run-mgba-probe.py` probes (`poisonFangProbe.py` copies) create their rgb dir themselves and fail with FileExistsError on a pre-made one; the frame filter in `poisonFangProbe.py` keeps only `currentMove == MOVE_ID` frames, so the rows after a move need the all-frames copy (`sbs4DenseAllProbe.py`).
