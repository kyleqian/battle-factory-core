# aud251: S11 (audio) T2 scoreboard refresh (measurement + one controller fix)

Tested tree: `466ad7724` (tree `683edf05c`), oracles Battle Scene ON `:8012` / OFF `:8014`. Evidence (ignored dir): `.integration/evidence/aud251/` =
`chain/<seed>-<scene>.{req,setup,engine,drive,frozen,tl,cmp,snd}.json` (T2 runs), `chain/summary.log`, `scoreboard.{txt,json}` (first pass, no tail), `scoreboard4.{txt,json}` (final, with tail), `toprows.txt`, `tail/` (Part 2 ROM windows).
Baseline: `docs/aud248-s11-scoreboard.md` (tree `3bf10bbcf`, its Part 1 table). Since then: aud248 Part 2 (stat-change SE emitter), aud249 / aud250 (general
animation SEs), aud242h-l (move-SE lifetimes), cry2 (cry-task samples), psn2.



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

## mmt1 (2026-12-09, ts lane, base `a48a45011`, engine src == `f9b62813a`'s): Memento against a stat-drop-blocking ability: STOPPED, a battle-rule difference (the engine prints the block message twice); no `src/` change

**Result: no rule landed.** The T2D 5544 d7 window (ON SE16 `FaintAttacker+0x7` +69, OFF +101) is not a timing rule. The engine emits a second `BattleScript_AbilityNoStatLoss` message that the ROM does not print, so every later row is late by one message hold. Removing it changes which prints appear (the kernel's message events and the census eventsDigest), which the brief reserves for the supervisor's explicit go.

**Source.** `BattleScript_EffectMemento` (data/battle_scripts_1.s:2204) calls `statbuffchange STAT_CHANGE_ALLOW_PTR` twice on the target, Atk (`:2218`) then SpAtk (`:2226`). In `ChangeStatBuffs` (src/battle_script_commands.c:6992-7005, Clear Body / White Smoke; the Mist branch `:6967-6977` is the same shape) the first call pushes and runs `BattleScript_AbilityNoStatLoss` and sets `gSpecialStatuses[target].statLowered = 1`; the second call finds `statLowered` set and jumps silently to the pointer. So the ROM prints once. `src/engine/battleScriptStatBuffs.ts:25-29` documents that `statLowered` is not modeled ("every move this registration drives calls ChangeStatBuffs at most once"), which is false for Memento: the engine's second call (`blockedMessage("BattleScript_AbilityNoStatLoss")`, `:270`, also Mist `:256`) prints again. Keen Eye / Hyper Cutter (`AbilityNoSpecificStatLoss`, `:7009-7030`) do not read or set `statLowered` (they print on every call; the Hyper Cutter lab shows no extra print because only the Atk call is blocked and SpAtk then really drops).

**Labs** (`mechanicLab`, `overrides.parties`, Lv50 Rattata with Memento x4 against a Splash x4 foe, generator `.integration/evidence/mmt1/mk.py`, labs `.integration/evidence/mmt1/labs/mmt1-*.json`, labCompare `--match-damage`, runs `lc0` / `lc1`; damage identical in all 16). Not committed (no rule to pin):

| lab | scene | prints ROM / ENG | SE16 ENG - ROM | mass |
|---|---|---|---:|---:|
| player Memento into Tentacool (Clear Body) | ON / OFF | 3 / 4 | +73 / +105 | 73 / 105 |
| player Memento into Torkoal (White Smoke) | ON / OFF | 3 / 4 | +72 / +104 | 72 / 104 |
| foe Memento into player Tentacool (Clear Body) | ON / OFF | 3 / 4 | +69 / +101 | 69 / 101 |
| unblocked control, Snorlax, player and foe | ON / OFF | 4 / 4 | exact (mass 4 / 2) | 4 / 2 |
| player Memento into Krabby (Hyper Cutter: Atk blocked, SpAtk drops) | ON / OFF | 4 / 4 | no extra print; ON -37..-44 on every row | 78 / 9 |

The foe-Memento labs reproduce T2D's +69 / +101 to the row. In every blocked lab the table shows `0.3 message` (the block print, ROM `AbilityNoStatLoss+0x6`) followed by `0.4 message` with no ROM print, then `0.5 faint`; OFF puts the second message's hold before `FaintAttacker`, ON after it.

**Second finding (ON only, timing, independent of the above):** the ON block print after Memento's animation is 40 rows early (ROM 281 vs engine 241 in the Clear Body lab; Hyper Cutter -40 as well; OFF -1), so after the duplicate print goes, ON still has about -40 on the block print and its successors. The control (no block) is exact, so the animation length is right; the missing 40 is the `pause B_WAIT_TIME_SHORT` before the print in ON. Not touched: a fix in isolation would be overwritten by the rule fix's shift.

**Other Memento windows.** One Factory set carries Memento (`battle_frontier_mons.h:3512`, Weezing: Memento / Sludge Bomb / Facade / Destiny Bond). Across the probed windows of the eleven corpora only T2D 5544 d7 contains `BattleScript_EffectMemento` (ROM logs under `.integration/evidence/t2d1/`); the per-seed rows of `final-f9b62813a` do not name moves, so unprobed windows could not be scanned.

**Proposed rule (needs the supervisor's go):** model `statLowered` for the stat-drop prevention branches (Mist and Clear Body / White Smoke only; Keen Eye / Hyper Cutter do not use it): a per-battler-per-move-action flag reset at `Cmd_attackcanceler`'s clear of `gSpecialStatuses`; the second `ALLOW_PTR` call jumps to the pointer without the push. Expected effect: Memento into a blocker prints once, which removes the +69..+105 and the OFF `0.4 message` hold; census eventsDigest will change for exactly the games that use Memento against a blocker (rare: one set). Then the ON -40 pause.

Verification: engine unchanged (`git diff f9b62813a -- src` empty); no census, score9, importer set or `test:gate` run (nothing to measure).

PAPERCUT: `labCompare.sh` / `b4mEngine.ts` read labs by name from `tools/battle-lab/` only, so scratch labs under `.integration/evidence/` need temporary symlinks there; ~3 minutes.

## mmt2 (2026-12-09, ts lane, base `ec213a286^` = `bd4f54cbe`, engine base `f9b62813a`): `SpecialStatus::statLowered` modelled; Memento / Tickle against Mist, Clear Body, White Smoke print the block once

**Landed (`ec213a286`, one rule, shared engine so both scenes get it).** `battleScriptStatBuffs.ts` sets `gSpecialStatuses[battler].statLowered` only in the Mist branch and the Clear Body / White Smoke branch of `ChangeStatBuffs`, only with `STAT_CHANGE_ALLOW_PTR`, and reads it in the same two branches (set: jump silently to BS_ptr; clear: push, print the block message, set it). Keen Eye / Hyper Cutter are unchanged. The bit is cleared by `clearRepresentedSpecialStatus` (`battleActionFinished.ts`), which runs where `SpecialStatusesClear` does in the source (`battle_main.c:3041`, `:3902`, `battle_util.c:663`: battle start and after every action, not per turn). `BattleScriptSpecialStatus.statLowered?: 0 | 1` (`battleScriptRulesContext.ts`).

**Tier-1** `tests/mmt2StatLowered.test.ts`: 8 tests (print count and jump per branch, second call silent, Keen Eye / Hyper Cutter unchanged, clear point after the action, no bit without ALLOW_PTR); 6 fail without the src change.

**Labs** (`mechanicLab`, `.integration/evidence/mmt2/labs/`, generator `mk.py`, `labCompare.sh --match-damage`, both scenes, damage identical in all 24; before = `f9b62813a`, after = `ec213a286`). OFF mass, ROM == engine on print count and rows (the remaining 1 is the unblocked control's own -1 offset); ON mass:

| lab | ON mass before -> after | OFF mass before -> after |
|---|---:|---:|
| player Memento into Clear Body (Tentacool) | 73 -> 33 | 105 -> 1 |
| player Memento into White Smoke (Torkoal) | 72 -> 33 | 104 -> 1 |
| foe Memento into a Clear Body player (= T2D 5544 d7) | 69 -> 33 | 101 -> 1 |
| player Memento into a Mist side (Mist staged with the real move) | 909 -> 909 (see Left) | 94 -> 1 |
| foe Memento into a Mist side | 909 -> 909 (see Left) | 90 -> 1 |
| Tickle into Clear Body | 36 -> 36 (ON-only gap, see Left; one message row fewer) | 0 -> 0 |
| clear-point control: Tail Whip x4 turns into Clear Body (one block print per action, `pw-cb`) | 0 -> 0 | 0 -> 0 |
| its unblocked control (Tail Whip into Snorlax, `pw-ctl`) | 0 -> 0 | 0 -> 0 |
| unblocked control (Snorlax) | 4 -> 4 | 2 -> 2 |
| Hyper Cutter (Memento: Atk blocked, SpAtk drops; unchanged) | 78 -> 78 | 9 -> 9 |

The table's `message` rows: before, every blocked Memento lab had a second `AbilityNoStatLoss` / `MistProtected` message the ROM did not print; after, ROM and engine print once. RNG draw counts identical (`state.rng.calls` asserted in the test; labs equal damage; census digests below).

**T2D 5544 d7:** the foe-Memento lab reproduces the window (ON +69, OFF +101) and goes to ON 33 / OFF 1. Real T2D at `f9b62813a` vs `ec213a286` (score9 `mmt2d-base` vs `mmt2`): ON 2,857 -> 2,699 (-158), OFF 1,119 -> 625 (-494); only seed 5544 moves (cry 135 -> 71 / 202 -> 4, battle-controller SE 205 -> 111 / 303 -> 7); exact / offset / missing / extra are identical in every cell.

**Census 0..199, both scenes** (`f9b62813a` vs `ec213a286`, `lsd194Census.sh` + `rst197CensusDelta.py --digest --sound`, jobs 2, `.integration/evidence/mmt2/census/`): eventsDigest and soundDigest identical on 200 / 200 seeds in ON and OFF, so **no changed seed to attribute** (no census seed meets Memento / Tickle / a multi-drop against Mist, Clear Body or White Smoke).

**score9** (`mmt2` both scenes on `ec213a286`, `--base final-f9b62813a`): **0 missing / 0 extra on all 21 corpora x 2 scenes; every cell d mass +0 / d exact +0** except T2D (the base had no T2D cell; measured above). Held-out T2H not scored.

**Tests:** importer set `--changed f9b62813a`: 210 files, 210 passed, 0 failed; `tests/randomRoundSoak*.test.ts` 9 files / 120 tests passed (no trajectory pin moved, none re-pinned); `npm run test:gate` 361 files / 2,851 tests passed; `npm run typecheck` clean.

**Left.**
- **ON block print after the Memento / Tickle animation is 40 / 41 rows early** (ROM: animation end + about 6 script instructions + `pause B_WAIT_TIME_SHORT` 32 rows before the print; engine starts the message at the animation end; Hyper Cutter shows the same -40 in ON, so it is not a blocker-rule effect). Not landed: Memento and Tickle differ by 1 row and the lead hook (`prePrintPause` chain, `battleResolutionPresentation.ts` ~10104) has no ROM-measured explanation for it yet. Labs `mmt2-pm-cb-on`, `-pm-ws-on`, `-fm-cb-on` (33 each) and `mmt2-pt-cb-on` (36) carry it.
- **Scene ON does not play Mist's own animation sounds** (ROM 18 SE rows, engine 4 in `mmt2-*-mist-on`, mass 909, identical before and after): a separate sound-adapter item for the `Mist` move, not part of this rule.
- The `pw` labs (Tail Whip x4) show ON `missing 3` (ROM sound rows the engine lacks, ROM 3 / ENG 0) before and after identically; mass 0, so it is an existing sound-adapter gap and not this rule. Tickle OFF is mass 0 in both states.

PAPERCUT: `labCompare.sh` still reads labs from `tools/battle-lab/` only; the 24 scratch labs needed temporary symlinks there (removed).
PAPERCUT: `score9.sh --wait` needs 8+ calls of about 500 s for a full run; a `--wait` with a timeout above its own 540 s cap would save the retyping.
PAPERCUT: a score9 `--base` that lacks a corpus prints `-` for that cell with no hint; score the base for that corpus with `--tree <commit> --corpora <key>`.

## mtr5 (2026-12-09, integration lane, base `a48a45011`, engine src == `f9b62813a` + mtr4 re-applied): the nine live ids join the body-lead / hit-tail tables

**Re-apply.** `git revert --no-edit f9b62813a` (b791bf825; the aud251 doc conflict kept both texts), then `edd82a979` (5948e8a67, fx1's re-pins). Engine src is then mtr4's.

**Registration (presentation only; no rule, damage, RNG or event-order change).** `src/engine/battleResolutionPresentation.ts`:
- `MTR5_SHAPE_A_MOVE_IDS` = Pound 1, Cut 15, Tackle 33, Poison Sting 40, Strength 70, Bone Club 125, Horn Attack 30, Jump Kick 26, spread into the `BODY_LEAD_RULE` shape-a list (lead = the kernel counter in front, gap 4, hit tail `6 - pre - post`, `liveMoveHitTailRows`). The same entry makes `previousActionBodyIsPlaceholder(33)` answer false, so `twoTurnSecondPrintLead` no longer adds the press lead after a live Tackle (the ttb1 +10 excess). The stale "placeholder body (Tackle / Growl, no adapter)" comment is rewritten: only Growl is still a placeholder.
- Poison Powder 77 joins the c-lead class: lead 10 (the presented `bodyLeadFrames` of the Metronome-called lab), `C_LEAD_WINDOW_ADJUST` `[77, 2]`, and the `[77, 3]` entry is removed from `SOUND_EXTRA_LAG_ROWS` (`moveAnimSounds.ts`). With `[77, 0]` the status SEs after the body were +3 and the status animation -2; with `[77, 2]` and no lag all 22 mvs1 / mtr4 Poison Powder SEs are exact. Caveat: the lead 10 is measured only on the Metronome-called lab; there is no direct Poison Powder ROM lab (`mtr4-*` and `mvs1-*` only), so direct use is unverified.
- `tests/helpers/iu120Rows.ts` (the test-side mirror, `iu120RowsMirror` / `iu120UniversalRows`) gains the same ids: eight in `SHAPE_A_RULE_IDS`, 77 in `C_LEAD_RULE_IDS` and `[77, cLead(10, 2)]` (6b6049804).

**The two divergences (ROM rows; the tests pass at ROM values, not by re-pinning to the engine):**

| lab | mtr4 (before) | mtr5 (after) |
|---|---|---|
| aud242p revenge-player (SE 152 / 193 / 123 / 141 at 195 / 270 / 287 / 297) | -8 on all four | 0 / 0 / 0 / 0 (8 of 8 SEs exact) |
| ttb1 (ROM print 1211, SE 13 1485, SE 201 1288) | SE 201 +8 / SE 13 +9 | SE 201 1286 (-2), SE 13 1484 (-1) at the default roll; labCompare seed 202 (same damage roll as the ROM): print 1211 = ROM, SE 13 1485 = ROM, SE 201 1287 (-1). The default-roll -2 / -1 is the damage-roll difference (-20 vs ROM -19), not timing |

**fkt1 residuals (ROM 939 / 907 / 1144 / 319; box 958 / 926 / 1163 / 336):**

| lab | mtr4 | mtr5 |
|---|---|---|
| kotoxic SE 16 | 899 (-8) | 907 = ROM, box 926 = ROM |
| kosand SE 16 | 1136 (-8) | 1144 = ROM, box 1163 = ROM |
| fnt2-hit SE 16 / box | 318 / 328 | 319 / 336 = ROM |
| kols SE 16 | 933 (-6) | 941 (+2 vs ROM 939), box 960 (+2) |

kols +2 is a pre-existing Leech Seed drain (hp change -> print row) offset that the placeholder Tackle's missing rows were hiding; it is not caused by the registration. The test pins 941 / 960 with this comment.

**Re-pins (each read from Received, with its ROM row):**
- `ont193SceneOnTails`, `trn178ActionTransition`, `trn181ActionTransitionOn` (Rest, synthetic route): anchors `{ anchorStartDelta: -1, anchorEndDelta: 7 }`, residual list `[0, 0, 0, 7]`. The foe Tackle is live (-14 -> -1 under mtr4, fx1) and now carries Tackle's shape-A hit tail (+8): -1 -> +7. Inferred attribution: the route's 15-row hit bar vs the ROM lab's 8 (a +7 residual); no direct ROM row for the synthetic route.
- `ttb1`: the Tackle case is renamed "after a live Tackle body (mtr5: shape-A hit tail, no press lead) the print sits within 2 rows of the ROM"; pins SE 201 1286, SE 13 1484 (ROM 1288 / 1485).
- `aud242p`: revenge-player deltas `[0, 0, 0, 0]`. `fkt1`: kols 941 / 960, kotoxic 907 / 926, kosand 1144 / 1163, fnt2 { se16: 319, print: 336 }.

**mvs1 direct sound labs** (`labCompare`, ROM vs engine, both orientations, 18 labs): pound, strength, cut, boneclub, hornattack, jumpkick and poisonpowder ROM == engine. tackle and poisonsting differ only by the hand-written lab stage's damage roll (not timing evidence; `--match-damage --max-seed` runs `md1` / `md2`). The recorded-fixture `mvs1CalledMoveSounds` passes 55 of 55. No-adapter control: apx210 / apx217 keep the fx1 repoint (Mimic 102, still without an adapter); the msp2 no-adapter body sounds (59865e22c) stay reverted.

**Census 0..199, both scenes, explicit commits** (`f9b62813a` vs `202e0d226`; `lsd194Census.sh` + `rst197CensusDelta.py --digest --sound`, `LSD194_CENSUS_JOBS=2`): ON and OFF eventsDigest + error identical 200 of 200, type-sequence changes 0, 0 changed battles, soundDigest changed 0 seeds (ON 63,866 commands, OFF 62,468). `git diff 202e0d226 -- src` stays empty for the later commit (test helper only), so the census covers the final engine.

**score9** (`score9.sh mtr5 both --tree <worktree>`, snapshot 202e0d226, `--base final-f9b62813a`): 0 missing / 0 extra, every cell +0 exact and +0 mass in the 21 based corpora x ON / OFF (22 corpora run). T2D (28 seeds) has no base cell (the base run predates it). T2H held out. No corpus reaches the new rows differently from the ROM, so no cell moved; evidence `.integration/evidence/score9/mtr5/`.

**Tests:** importer set of the 125 changed files (explicit file args) 1050 files in 42 batches, all pass (batch 27's `iu120RowsMirror` failed on the first pass, 3 tests, until the helper mirror was updated; re-run green). The 13 fx1 / ratchet files (apx210, apx217, aud242a, aud242p, fkt1, ont193, trn178, trn181, ttb1, factoryAnimationInventory, liveMtr4Adapters, shp116, animationBoundaryRatchet) 13 files / 111 tests pass. `npm run typecheck` clean. `npm run test:gate` (once, at the end): 361 files / 2851 tests pass.

PAPERCUT: `importers.sh --changed <rev>` run from a worktree lists `workspace/...` paths as "not on disk (deleted?)"; explicit file args from `git diff --relative` are the working form.
PAPERCUT: the importer set runs past the tool's 600 s limit and is auto-backgrounded; `--retry-failed` resumes cleanly.
PAPERCUT: `cd .integration/...` through the evidence symlink moves the shell into the main checkout, so `git log` there shows the main HEAD, not the worktree's.

## t2c1 (2026-12-09, side lane, worktree of `88fdaeee1`, engine src == `f9b62813a`'s): T2C, an eleventh fresh 28-seed tuning corpus; T2C totals; T2C ranked alone

**Engine:** frozen. `git rev-parse HEAD:workspace/src` == `f9b62813a:workspace/src` (tree `9748dc9757d0d7a020785da52f45abb348ab835e`), `git diff f9b62813a -- src` empty; no `src/` or `tests/` change. T2H stays held out (never drawn from, scored, ranked or probed). The other corpora were not re-ranked (their rows on `f9b62813a` equal `final-a2de8c112`, which t2d1 ranked).

**Draw:** `tools/integration/t2c1/` is `tools/integration/t2d1/` re-keyed (`random.Random(20261220)`, t2d1->t2c1, T2D1->T2C1, T2D_DIR->T2C_DIR, an9 default corpus t2c; `drawSeeds.py` also skips the 28 T2D seeds; `excluded-candidates.txt` 1,893 -> 1,953 seeds = t2d1's file plus t2d1's first 60 candidates; every seed of every corpus dir, rejected / spare included, was already in it; `chunk.sh` busy threshold 4 -> 5 other ROM / mGBA jobs per the step's rule). Excluded: every seed of every `corpora.tsv` corpus (T2D-T2H included), their excluded candidates and the Brain seeds. **28/28 aligned in both scenes, identical ON and OFF lists, no rejected seed** (the first 28 candidates in draw order were all kept; 3827 was the 28th). Seeds:

`255 397 1200 1471 1557 2033 2675 2775 2944 3710 3753 3827 3852 4058 4173 4752 4815 6340 7764 7958 8772 8884 8966 8977 9235 9880 9921 9955`

Registered ONE line in `tools/integration/score9/corpora.tsv`: `t2c	t2c1/corpus	seeds	fresh` (`tests/score9CorpusRegistry.test.ts` + `score9Snapshot.test.ts`: 8/8 pass). Draw commit `a3972d8eb9ac3741d8399982961b78c6f88c4c76`. Corpus: `.integration/evidence/t2c1/corpus`.

**Re-key check (t2d1 PAPERCUT):** `diff tools/integration/t2d1/rank2.py tools/integration/t2c1/rank2.py` is the docstring and `T2D1_CORPORA` -> `T2C1_CORPORA` only (plus the new `--hidden` mode below); every `LANDING` key is unchanged (no `t2d` key exists, the t2e / t2f / t2j / t2m / t2n / t2q keys are intact). The same diff over all other copied files shows only the re-key lines.

### T2C totals (score9 `t2c1-t2c`, both scenes, `--corpora t2c --tree <this worktree>`, snapshot id `e106d0db8b860015`, srcTree `9748dc9757d0d7a020785da52f45abb348ab835e` = `f9b62813a`'s src tree, snapshot commit `a3972d8eb`)

| scene | aligned | exact | offset | missing | extra | mass |
|---|---:|---:|---:|---:|---:|---:|
| ON | 28/28 | 4,920 | 1,412 | **9** | 0 | 6,319 |
| OFF | 28/28 | 1,061 | 192 | 0 | 0 | 673 |

ON by family (exact / offset / missing / mass): move-animation SE 4,058 / 1,021 / 9 / 3,907, battle-controller SE 611 / 282 / 0 / 1,648, cry 159 / 65 / 0 / 634, stat-change SE 86 / 41 / 0 / 126, bgm 6 / 3 / 0 / 4. OFF: battle-controller 762 / 131 / 0 / 476, cry 180 / 38 / 0 / 141, stat-change 107 / 20 / 0 / 39, bgm 6 / 3 / 0 / 17, move-animation 6 / 0 / 0 / 0. ON mass is high only because of one seed: 2675 alone is 1,977 (Doom Desire, below); 255 is 881, 3753 531, 3852 475. Evidence `.integration/evidence/score9/t2c1-t2c/totals.md`.

### Event parity: 9 missing ON rows, 0 extra, OFF 0 / 0 (acceptance gate NOT met in ON)

All nine are in ONE seed, T2C 2675, and are the same class as T2E's: Metronome called a move that has no live adapter, so the engine plays the move-animation commands but no SE. The move is **Doom Desire (353)**, one of the 56 no-adapter moves of the mtr2 list that neither mtr2 nor the nine mtr4 ids (`carry/mtr4-fx1`) cover. Doom Desire is delayed: the SEs of the use turn and of the hit two turns later are both missing.

| class | seed / decision | missing rows | what the ROM plays | engine |
|---|---|---:|---|---|
| no-adapter body behind Metronome (Doom Desire first use) | 2675 d9 (player Raichu used Metronome 118, called 353) | 1 | SE 189 pan -64 at rel 251 | `move-animation` command with no SE |
| delayed hit of the same Doom Desire | 2675 d11 (player Reflect; the hit lands at the turn end after a faint) | 8 | SE 196 x3 (rel 1137 / 1148 / 1159), SE 177 x5 (1186 .. 1218); chain `BattleScript_FutureAttackAnimate > BattleScript_FutureHitAnimDoomDesire > BattleScript_DoFutureAttackHit` | hit animation with no Doom Desire hit animation SE; the whole decision is -237 at SE13 `DoFutureAttackHit+0x0`, mass 1,425 (own 711 + tail 714) |

So the fix is a live Doom Desire adapter covering BOTH the use animation and the delayed `FutureHitAnimDoomDesire` hit (the d11 half carries about 1,425 mass; d9 about 528). Nothing else is missing or extra in ON; OFF has no gap. The d9 window is excluded from the leads as `metronome` (528), the d11 window is not (its prev command is `gen:102`, the engine has no move id for the called move) and shows as the first row below; it is a parity item, not a timing lead.

### Ranked leads (T2C alone, `final` engine `f9b62813a`)

**Method:** `an9.sh t2c1-t2c t2c` (score9 run dir, about 4 min), `rank2.py --dump` (`T2C1_CORPORA=t2c`), 56 ROM probes (40 ON + 16 OFF kept decisions) plus the hidden-window decisions (66 queue lines in two queues, `nice -n 10`, paused while more than 5 other ROM jobs ran), `firstrows2.py`, `leads.py --by-cause`. Excluded as landed or recipe shapes: ON metronome 538, t2k27 519; OFF t2k27 219. Kept ON 4,540 in 40 decisions (unprobed 0), OFF 299 in 16 (unprobed 0). Evidence `.integration/evidence/t2c1/{big3-t2c,bigwin-t2c,dump-*,hidden-*,firstrows-*,leads-*}.txt`, probes `an-t2c/p/{on,off}/`, logs `probe{1,2}.log`. Recurrence: "t2d1 n/11" is the count of t2d1's ranked table, "-> n+1/12" adds T2C.

**Scene ON (kept 4,540); row 0 is the parity item above**

| # | mass | first changed ROM row | T2C decisions (seed dN, step) | in t2d1's ranked tables? | recurs |
|---:|---:|---|---|---|---|
| 0 | 1,425 | SE13 rom1294 `BattleScript_DoFutureAttackHit+0x0`, -237 | 2675 d11 | NEW; Doom Desire delayed hit, missing-adapter class (above) | 1/12 |
| 1 | 684 | SE141 rom665 / rom922 `HitFromAtkAnimation+0x1`, Dig | 255 d20 (640 = own 26 + carried tail 614, -26), 255 d12 (44, -3) | yes, "Dig head 143" in t2d1's next-in-line (T2D 8085 d8 +13); the first-charge form `BattleScriptFirstChargingTurn+0x6` (T2C 3753 d22, SE175 rom143, +10, 90) is t2d1's "T2D 7048 d13 first charge SE175" at the opposite sign | Dig family: recurs (count not stated in t2d1) |
| 2 | 507 | SE127 rom506 `RainContinuesOrEndsEnd+0x0` -3, then the Dive release -25 (SE178) | 397 d19 (rain tick, then the player's Dive 291 twice); 397 d7 (15, Dive +4) | no (no rain tick or Dive entry); Dive is the Fly / Dig two-turn family (t2d1 "Fly head 168") | 1/12 |
| 3 | 450 | SE153 rom509 `HitFromAtkAnimation+0x1`, foe Blizzard (59), +30 | 3852 d10 (15 rows, prev `ctl-hit:13@move-animation`) | no | 1/12 |
| 4 | 220 | SE152 `BattleScript_ItemHealHP_Ret+0x7` | 9955 d0 (195, -39), 3753 d19 (25, -3) | yes, t2d1 ON #3 (403, 6/11) | 6/11 -> 7/12 |
| 5 | 177 | SE155 / SE165 / SE150 `BattleScript_WrapTurnDmg+0x7` | 8 decisions, steps -15..-4: 9880 d12 / d10 / d11, 2775 d2, 8772 d2 / d0, 9921 d55 / d39 | yes, "WrapTurnDmg 130" in t2d1's next-in-line | recurs (count not stated) |
| 6 | 149 | SE201 `HitFromAtkAnimation+0x1`, Solar Beam release | 4173 d1 (94, -6), 9955 d3 (48, -5), 1200 d5 (7, -4) | yes, t2d1 ON #7 (210, 3/11) | 3/11 -> 4/12 |
| 7 | 143 | SE202 rom556 `HitFromAtkAnimation+0x1`, Petal Dance after Fly (`EffectRampage2`) | 1471 d1 (-9) | yes, t2d1 ON #10 (189, 3/11) | 3/11 -> 4/12 |
| 8 | 114 | SE242 rom831 `BattleScript_DamagingWeatherContinues+0x12`, +3 | 255 d16 (also a -6 Dig head) | yes, "DamagingWeatherContinues 118" in t2d1's next-in-line | recurs (count not stated) |
| 9 | 104 | SE176 rom385 `BattleScript_MoveEffectConfusion+0x7`, -4 | 8977 d3 (Water Pulse confusion secondary, plus Minimize -3) | partly: t2d1 has the Water Pulse head (126) and the confusion head `MoveUsedIsConfused+0xc` (ON #4), not this label | new label (same SE176 family) |
| 10 | 102 | SE140 `BattleScript_WishComesTrue+0xd`, -18 / -18 / +13 | 8977 d40 / d44 / d20 | no (t2d1 had only the OFF Wish -50, landed by pzw1) | 1/12 |

Next in line, ON: `MoveUsedIsAsleep+0x8` 91 (3753 d55 +6 ICY WIND, d56 / d57 -3 Mirror Coat; **t2d1 ON #1's label, 5/11 -> 6/12**); `BattleScriptFirstChargingTurn+0x6` 90 (3753 d22, +10); `DamagingWeatherLoop+0x35` 84 (255 d10 +5, the same decision as the hidden -16 below); `DoSwitchOut` 55 (2033 d6, +5, Pursuit); Wrap tick SE155 49 and StatUpAttackAnim 34 (8977 d7 / d11 -3, t2d1 next-in-line 176).

**Scene OFF (kept 299; only 9 leads exist)**

| # | mass | first changed ROM row | T2C decisions | in t2d1's ranked tables? | recurs |
|---:|---:|---|---|---|---|
| 1 | 121 | SE12 `HitFromAtkAnimation+0x1` behind `Pausex20` | 397 d19 (112, -28), 1471 d1 (9, -9) | yes, t2d1 OFF #4 (SE12 head, 125, 6/11) | 6/11 -> 7/12 |
| 2 | 93 | SE13 `HitFromAtkAnimation+0x1` behind `Pausex20` | 255 d20 (50, -25), 255 d12 / d16 (20 each, -10), 1200 d5 (+3) | yes, t2d1 OFF #1 (SE13 generic head, 252, 9/11) | 9/11 -> 10/12 |
| 3 | 31 | SE14 `HitFromAtkAnimation+0x1` behind `Pausex20` | 9955 d3 (16, -4), 2775 d5 (15, +3) | label as t2d1 OFF #2 (SE14 head, 222, 5/11); its Flatter / Own Tempo shape was NOT checked here (the OFF engine commands carry no move ids) | 5/11 -> 6/12 by label only |
| 4 | 22 | SE239 `BattleScript_StatUpPrintString+0x0`, -9 / -7 / -3 / -3 | 8977 d3 / d10 / d7 / d11 | yes, t2d1 OFF #7 (49, 3/11) | 3/11 -> 4/12 |
| 5 | 12 | SE14 `DoHitAllWithUndergroundBonus+0xc`, +4 | 4752 d9 (Earthquake) | no | 1/12 |
| 6 | 12 | SE90 `BattleScript_DoTurnDmg+0xd`, -12 behind `Pausex20` | 9921 d56 | yes, t2d1 OFF #10 (36, 5/11) | 5/11 -> 6/12 |
| 7 | 4 | SE13 `DoSelfConfusionDmg+0x7`, -4 | 1200 d14 | yes, t2d1 OFF #5 (118, 3/11) | 3/11 -> 4/12 |
| 8 | 4 | SE13 `HitFromAtkAnimation+0x1`, +4 | 3753 d55 | as #2 | |

OFF has no ranked lead above 121; the whole kept pool is 299. The OFF leads are all t2d1's heads / StatUp leads recurring in small amounts, except the Earthquake `DoHitAllWithUndergroundBonus` row.

### The faint-chain / class exclusion hides what (the t2k27 PAPERCUT, `rank2.py --hidden`)

`rank2.py` now takes `--hidden [N]` (the biggest windows the `t2k27` class swallows: faint chains, CHARM `gen:148`, Sing, Double Team, Ice Ball / Rollout, bgm). The five biggest per scene in T2C, with the FIRST changed ROM row of the decision (ROM label from the newest probe; window step, mass own + tail):

| scene | mass | window (corpus seed dN, cause, step) | first changed ROM row of the decision |
|---|---:|---|---|
| ON | 78 | 255 d10 `gen:148` -16 | the decision's first row is SE90 `DamagingWeatherLoop+0x35` +5 (kept lead above); the -16 is SE148 rom1057 `BattleScript_DoTurnDmg+0x0` (poison / burn turn damage message, `gen:148`) |
| ON | 75 | 2033 d6 `ctl-chain:15@switch-out` +5 | SE15 rom681 `BattleScript_DoSwitchOut+0x9` +5 (a Pursuit switch-out, chain `ActionSwitch > PursuitSwitchDmgLoop > DoSwitchOut`) |
| ON | 66 | 8884 d3 `gen:148` -11 | SE148 rom1379 `BattleScript_DoTurnDmg+0x0` -11 (poison turn damage after Stun Spore) |
| ON | 63 + 54 | 3710 d0 `MEGA_KICK` -10 and `ctl-chain:114@party-summary` -9 | SE119 rom962 `BattleScript_MoveEffectParalysis+0x2` -9 (Mega Kick faints the target, then its paralysis secondary effect still runs: `FaintTarget > MoveEnd > ApplySecondaryEffect > MoveEffectParalysis`) |
| ON (6th) | 50 | 3710 d1 `OVERHEAT` -9 | SE5 rom693 `BattleScript_FaintTarget+0xc` -16 |
| OFF | 54 | 3710 d0 party-summary -18 | SE5 rom693 `MoveEffectParalysis+0x7` -17 (the same Mega Kick / paralysis-after-faint window as ON) |
| OFF | 51 | 8966 d6 party-summary -16 | SE5 rom592 `BattleScript_FaintTarget+0xc` -16 behind `Pausex20` |
| OFF | 35 | 9880 d12 `cry:@faint` -10 | SE16 rom642 `BattleScript_FaintAttacker+0x7` -10 (Wrap turn damage faints the attacker) |
| OFF | 20 | 255 d10 `cry:@faint` -8 | SE16 rom871 `BattleScript_FaintAttacker+0x7` -8 (status turn damage faint) |
| OFF | 20 | 2033 d6 switch-out +5 | SE15 rom551 `DoSwitchOut+0x9` +5 (Pursuit) |

No hidden window is large this time (hidden ON total 519, OFF 219, biggest 78 / 54), unlike T2D's Memento self-faint (530 ON / 610 OFF); nothing here needs a lead of its own. New shapes worth a lab: a faint followed by `MoveEffectParalysis` after Mega Kick (ON -9, OFF -17, one seed), and the Pursuit switch-out `DoSwitchOut+0x9` +5 (both scenes).

### Which t2d1 leads recur in T2C

Recur: the asleep head (ON #1, now 6/12), `ItemHealHP_Ret` (ON #3, 7/12), Solar Beam release (ON #7, 4/12), Petal Dance head (ON #10, 4/12), the Dig / Wrap / weather ticks of t2d1's next-in-line; OFF generic SE12 / SE13 / SE14 heads (OFF #4 7/12, #1 10/12, #2 by label), `StatUpPrintString` (OFF #7), `DoTurnDmg` (OFF #10), `DoSelfConfusionDmg` (OFF #5). Not in T2C: t2d1 ON #2 (Struggle after PP), #4 (confusion head after a multi-turn move), #5 (Mud Slap / Own Tempo), #6 (Leech Seed), #8 / #9, the OFF `NoMovesLeft`, `StatUp+0x7` rcp11b and Mud Slap leads. New in T2C: Doom Desire (parity), Dive + rain tick, Blizzard head (+30), `WishComesTrue` (ON), Earthquake `DoHitAllWithUndergroundBonus` (OFF).

### Verification

`git diff f9b62813a -- src` empty and `HEAD:workspace/src` tree id equal to `f9b62813a`'s; `tests/score9CorpusRegistry.test.ts` + `tests/score9Snapshot.test.ts` pass (8/8). No `test:gate`, build, census or full `npm test`. The `.integration` symlink into the main checkout was removed before finishing. Tools commit: see `git log` ("t2c1").

PAPERCUT: `chunk.sh` / `pq.sh` foreground calls need `timeout 600000` AND a CUT of about 250-420 s: a 400 s CUT plus a run-out seed exceeded the 10-minute limit twice and left a stale `lock-SEED-SCENE` dir (and a lost seed); `chunkwait.sh` / `pqboth.sh` in `tools/integration/t2c1/` wrap the busy-retry and the two queues.
PAPERCUT: building `excluded-candidates.txt` with a recursive `glob('**')` over the main checkout's `.integration/evidence` runs for many minutes (the harness backgrounds it); glob only `*/corpus/*` and `*/*.seeds`.
PAPERCUT: `score9.sh` reports missing rows only as `missing se:ID` counts; mapping them to a decision and a move needed `soundScoreboard.score_run` by hand plus the engine `cmds` (~15 min). A `--missing` listing (seed, segment, SE id, pan) in the scoreboard text would do it.
PAPERCUT: the OFF engine `cmds` carry no move ids (`move-animation` with `moveId` is ON-only), so an OFF lead cannot be tied to a move without the ROM probe.
PAPERCUT: `firstrows2.py` (carried) hardcodes the main checkout's evidence path; the hidden-window check needed a `hid/` directory with a symlinked `an-t2c` to reuse it.

## dig5 (2026-12-09, ts lane, base `8d0d95e83`; written by dig5b): the two-turn semi-invulnerable family, three presentation rules

The dig5 worker (Sonnet) landed three rules and was stopped by a usage limit before writing its section; dig5b reconstructed it from the commits, `.integration/evidence/dig5/` (`winsummary-final.txt`, `win/` before, `win2/` after) and score9 `dig5` vs `dig5base` (`.integration/evidence/sv-20261210-start/dig5-vs-base.txt`). Presentation only; census eventsDigest identical (dig5's own run).

- **A `f61147fb4` (`factoryRoundBattleOrchestrator.ts` `driveTrainerBoundary`, `completedTurnBeforeLoop`):** when the foe's slot was locked the player's submit already resolves the turn and publishes the NEXT turn's foe command; the loop then ran that next turn inside the same presentation segment, with no turn-end hold and no locked handoff after the turn's tail print. The next turn is now its own locked-continuation segment (the shape every other locked turn already has). Labs `dig5-rain-{dive,dig}`: mass 550 -> 40 (dive ON), 338 -> 38 (dig ON), 64 -> 4 (dig OFF). Windows T2C s255 d20 ON 640 -> 27 / OFF 50 -> 10, s397 d19 ON 255 -> 39 / OFF 112 -> 0, T2F s5404 d29 ON 107 -> 16 / OFF 33 -> 3, T2D s48 d18 96 -> 12, T2D s7048 d13 60 -> 10, T2M s7921 d10 ON 38 -> 14 / OFF 15 -> 4, T2J s3431 d19 OFF 87 -> 0. Worse: T2J s3431 d19 ON 16 -> 103, d1 32 -> 70 (T2J ON +89), and 7048 d13's turn after the window (the next menu) 20 rows early; dig5b below.
- **B `1c1a70145` (`battleResolutionPresentation.ts`, `CHARGE_TURN_AFTER_CONFUSION_ENDED_SOUND_LEAD_ROWS` 10):** a charger whose confusion ends on its own turn (`BattleScript_MoveUsedIsConfusedNoMore`, `return` to `BattleScriptFirstChargingTurn+0`) gets its own opener sound lead. Lab `dig5-confend-charge-s5-on` exact; T2C s3753 d22 70 -> 20, T2J s9065 d5 26 -> 6.
- **C `5dd79982d` (`UNDERGROUND_BONUS_MISSED_SCRIPT`):** the foe's Fly / Bounce release after an Earthquake that missed the semi-invulnerable target (`BattleScript_HitAllWithUndergroundBonusMissed` leaves no `BattleScript_MoveEnd` receipt) takes no press lead. Labs `dig5-eqmiss-{fly,bounce}-on` +16 -> -1; T2D s48 d10 75 -> 10, T2Q s4333 d27 93 -> 11.

score9 `dig5` vs `dig5base`: T2C ON 6,319 -> 5,440 / OFF 673 -> 521, T2D ON 2,699 -> 2,500, T2F 2,980 -> 2,889 / 487 -> 457, T2Q ON 1,950 -> 1,868, T2M 2,473 -> 2,449 / 411 -> 400, T2J ON 2,441 -> **2,530** / OFF 555 -> 442; every other cell +0.

## dig5b (2026-12-10, ts lane, base `4bd7e5f9b`, engine src == `5dd79982d`): rule A's regressions narrowed at their source leads, not reverted

Evidence `.integration/evidence/dig5b/` (`segdiff.py` per-(seed, segment) mass of two score9 runs, `rs.sh` engine-only rescore of single seeds = score9's `aud249Rescore.sh`, `named.py`, labs `lab-c2` .. `lab-c4`, census, importers, gate). T2H was never scored or probed.

**Which windows and which commit.** Per-segment diff of score9 `dig5` vs `dig5base`, every corpus and scene: T2J ON +89 is T2J s3431 res19 +87, res1 +38, res26 -16 and s9065 res5 -20 (rule B, a gain). Engine replays of s3431 with only rule A's hunk reverted give back the base rows, so all three s3431 windows are rule A. The same windows in OFF IMPROVE under rule A (res19 87 -> 0, res1 45 -> 27, res26 16 -> 8): the split itself is the ROM's shape; what goes wrong in ON are leads that depended on the old merged shape. 7048 d13's own segment improved (60 -> 10); its loss is in the next turn's start (menu SEs are not scored).

**Mechanisms (each a lead that read the segment's start state).**
1. T2D s7048 d13: as its own segment the foe's Dig charge is the turn's first action, so chb2 (`chargeTurnBoxLeadRows`) presents its E - 2 = 8 chain rows before the box and leaves no chain carry; dvd1's 30-row lead for the next `PrintMoveMissed` (the charge at a semi-invulnerable target emits no `MoveEnd` sprite-visibility receipt) was keyed on that carry and fell away: the player's miss print and the rest of the turn 21 rows early.
2. T2J s3431 d19 / d1: `twoTurnSecondPrintLead` checks STATUS2_MULTIPLETURNS on the SEGMENT's before-rules. In the merged segment the player was not yet locked, so the player's release after the foe's action never got a lead; in its own segment it does, and after a body with no BODY_LEAD_RULE (Future Sight, Baton Pass) `previousActionBodyIsPlaceholder` keeps the 7-row placeholder cover (6 - 10 + u 11): release print and every later row 7 late.
3. T2J s3431 d1 also starts the locked turn after a Speed Boost tail (`BattleScript_SpeedBoostActivates`) 9 rows late (lab below); not landed (Left).

**Commits.**
- `cd713aeaf` (1): dvd1's lead also when the chain rows were presented before the box, less those rows (30 - 8 = 22), unless the miss print's own locked press lead already carries them (the foe's, `twoTurnSecondPrintLead`; T2C s255 d20 keeps its 18 there). Lab `dig5-rain-digslow-on` (dig5's, the 7048 shape after a rain tick; ENGINE_RNG_SEED 5): foe's last charge SE 175 -> rain tick SE 127 381 -> 403 (ROM 402); `PrintMoveMissed` print -16 -> +1 relative. 7048 d13 rows after the turn -17..-21 -> +3..+5 (base +3). Test `tests/dig5bChargeMissLead.test.ts`.
- `f638a101d` (2): Baton Pass (226) and Future Sight (248) count as modelled bodies for the release's placeholder check (`RELEASE_PREVIOUS_MODELLED_BODIES`, the existing `restIsModelled` path). New lab `dig5b-bp-dig-on` (Slowpoke L100 Dig vs Rattata L50 Baton Pass x4; `tools/integration/dig5b/mklabs.py`): send-in SE 15 -> release SE 141 215 -> 208 (ROM 208). `dig5b-fs-dig-on` turn 1: Future Sight's print, SE 189 / 184 and the next print exact (its turn 2 fails, so the FS-then-release row is corpus evidence: s3431 d19 release print ROM 816, +9 -> +2). Control `dig5b-withdraw-dig-on`: Withdraw's stat tail is 7 short (SE 239 -13 against SE 162 -6), the cover is right there and stays; a blanket "no cover after the foe acted first" (tried) made that lab 7 worse. Test `tests/dig5bReleaseAfterModelledBody.test.ts`.
- `1cb8b8a83` (3, REVERTED by `dd987ec8a`): a 9-row trim of the locked handoff after `BattleScript_SpeedBoostActivates` (lab `dig5b-sboost-dig-on`, Yanma L50 Dig x4 vs Slowpoke: Speed Boost SE 239 -> the foe's Dig charge SE 175 234 -> 225, ROM 227; s3431 d1 56 -> 13, res26 20 -> 6). score9 showed it 9 early where the LOCKER acts first after the tail (T2M s4963 d17 23 -> 237, T2X s4037 d20 / d30, T2S s237 d11 / d17: release rows -1 -> -9): those turns were already right, the lab and s3431 are foe-first. The handoff is computed before the AI choice and cannot see the order.

**Named windows (segment mass, score9 dig5base / dig5 / dig5b):** see the table in `.integration/evidence/dig5b/named.md`; T2J s3431 d19 ON 16 / 103 / 24, d1 32 / 70 / 56, d26 36 / 20 / 20, OFF d19 87 / 0 / 0, d1 45 / 27 / 27; T2D s7048 d13 60 / 10 / 10 (rows of the next turn's start +3 / -18 / +4); every dig5 window keeps its dig5 value (T2C s255 d20 ON 27, s397 d19 39, s3753 d22 20, T2D s48 d10 10 / d18 12, T2J s9065 d5 6, T2F s5404 d29 16, OFF s255 d20 10, s397 d19 0).

**Left.** (a) The foe-first locked turn after a Speed Boost tail is 9 late (s3431 d1 56 vs base 32; lab `dig5b-sboost-dig-on` regenerates from `mklabs.py`); a fix needs the turn order at the handoff (or a first-print lead that only the foe-first turn takes). (b) Foe-first locked turns start 4 .. 6 rows early in every dig5b lab with no tail (Growl / FS / Withdraw / BP: pre-existing, not dig5's). (c) `twoTurnSecondPrintLead` / chb2 still read the segment's before-rules: any other lead keyed on "the player is not locked at segment start" can move when rule A splits a turn; score9 found no other window.

**score9 `dig5b` (final engine `dd987ec8a`, all 23 tuning corpora x 2 scenes) vs `dig5base`:** 0 missing / 0 extra everywhere except T2C ON's 9 Doom Desire rows. Cells off +0: T2C ON 6,319 -> 5,440 / OFF 673 -> 521, T2D ON 2,699 -> 2,500, T2F 2,980 -> 2,889 / 487 -> 457, T2Q ON 1,950 -> 1,868, T2M 2,473 -> 2,449 / 411 -> 400, **T2J ON 2,441 -> 2,437** / OFF 555 -> 442; tuning sum ON 42,444 -> 41,165 (-1,279), OFF 7,028 -> 6,722 (-306); no cell worse. vs `dig5`: only T2J ON 2,530 -> 2,437 (-93); OFF identical. Output `.integration/evidence/dig5b/wait8.txt`, `vs-dig5.txt`; the partial run with the reverted trim in `score9-dig5b-withC2-partial/`.

**Verification:** census 0..199 `4bd7e5f9b` vs `dd987ec8a` both scenes: eventsDigest + error identical 200 / 200, soundDigest 0 changed, commands identical (`census-delta-final.txt`). Importer set of `battleResolutionPresentation.ts` (on `1cb8b8a83`, a superset of the final change): 321 files, 2,978 passed / 0 failed. `tests/dig5*.test.ts` + `randomRoundSoak*` + `iu120RowsMirror` + `animation/liveFaithfulTimingAdapters`: 17 files / 185 passed; on the final tree dig5* + ibl1 / ibd1 / lkr2: 22 passed. `npm run typecheck` 0. `npm run test:gate` (final src): 361 files / 2,851 passed.

## dig5c (2026-12-10, ts lane, base `8bc3fd3d5` = dig5 / dig5b reverted): the never-swap failure was a fixture trim, not a logic change; dig5's split and dig5b's two leads re-landed

Evidence `.integration/evidence/dig5c/` (`replay.mjs` + `ns-base/`, `ns-dig5/`: never-swap replayed without / with the split; `rerecord/`: the fresh ROM run; `census/`; `importers/`; `wait-final.txt`, `base-vs-dig5b.txt`, `final-vs-dig5b.txt`, `worse-windows.txt`). T2H was never scored or probed.

**Mechanism.** The split does not change the battle. never-swap battle 5 (seed 25, OFF), engine timelines without / with `completedTurnBeforeLoop`: every kernel state is the same and in the same order (RNG, HP, last moves, every later turn byte-identical; frames +12 from the presentation). With the split one more state appears: `[14, 81, 3285096879, 91, 19]`, the end of the player's Dig charge turn (the foe's locked Fly release), which the submit runs alone, before the foe's AI draws for the Dig release turn. Without the split the AI loop ran in the same call and the orchestrator never installed that state. `round-compare` looks each engine state up among the ROM rows in order, and `tools/audio/romRoundFixture.py` keeps only the ROM rows the recording engine matched, so the first recording dropped that row; its docstring already says to re-record when the engine "records finer states than one per turn change". A fresh ROM run of the round (`romRoundReplay.sh 25 census never 0`, OFF; whole-round match with the split) holds the state for 341 frames (2606..2946); the engine with the split holds it 335 (2298..2632). No stale `aiHistory`, no second AI draw, no win-streak or turn-counter mismatch: the continuation re-drives the same `pendingBattle` with the same history the loop would have used.

**Commits.**
- `ec6dc5756` (tests only): never-swap battle 5's ROM timeline gains that row (spliced from the fresh run; every other fixture field unchanged); the case pins it. Passes with and without the split.
- `07a428dbe`: dig5's `f61147fb4` re-landed unchanged + `tests/dig5MergedLockedTurn.test.ts` (dig5's two lab tests + dig5c: never-swap battle 5's engine turn states == the ROM rows, the locked turn's state between the Dragon Breath turn and the AI-drawn Dig release turn; fails if the split drops, adds or moves a kernel state).
- `de5e325a6` / `60b2cb505`: dig5b's `cd713aeaf` (dvd1 miss lead after chb2's chain rows, T2D s7048 d13) and `f638a101d` (no placeholder cover for a release after Baton Pass / Future Sight, T2J s3431 d19 / d1) cherry-picked; their lab tests pass (`dig5bChargeMissLead`, `dig5bReleaseAfterModelledBody`).

**score9 `dig5c` (`60b2cb505`) vs `dig5cbase` (`8bc3fd3d5`):** 0 missing / 0 extra everywhere except T2C ON's 9 Doom Desire rows. T2C ON 6,269 -> 5,440 / OFF 673 -> 521, T2D ON 2,550 -> 2,500, T2F 2,980 -> 2,889 / 487 -> 457, T2M 2,473 -> 2,449 / 411 -> 400, T2J OFF 555 -> 442, **T2J ON 2,421 -> 2,437 (+16)**; every other cell +0. Per-window (`segdiff.py`), the only windows worse than base beyond +-2 are T2J s3431 res1 32 -> 56 and res19 16 -> 24 (res26 36 -> 20): dig5b's Left (a), the foe-first locked turn after a Speed Boost tail, unchanged. vs `dig5b` (pre-revert): every cell +0.

**Verification.** Census 0..199 both scenes (`8bc3fd3d5` vs `60b2cb505`, `LSD194_CENSUS_JOBS=2`): eventsDigest + error identical 199 / 200 in each scene, type-sequence changes 0; the one seed (50, a Petal Dance locked turn) differs because the census hashes each SEGMENT's event array (`lsd194Census.ts:120`), so splitting one segment into two changes the digest; with a per-event digest (`flatCensus.ts`, the same tool with that one line changed) the event streams are identical 200 / 200 in ON and OFF (`census/flat-delta.txt`). soundDigest changed: seed 50 only (the locked turn gets its turn-end hold). Importer set of the changed files on `60b2cb505`: 418 files, 3,854 passed / 0 failed (two batches timed out under load and passed on resume). `parityMacRoundReplayFixtures` 18 / 18 + `parityMacRoundLobbyFixtures` 10 / 10 on `07a428dbe`, `de5e325a6` and `60b2cb505`. `randomRoundSoak*` 9 files, `iu120RowsMirror`, `animation/liveFaithfulTimingAdapters` pass. `npm run typecheck` 0. `npm run test:gate` 361 files / 2,851 passed.

**Left.** (a) T2J ON +16 vs `dig5cbase` (s3431 res1 +24, res19 +8): the locked handoff after a Speed Boost tail needs the turn order, and the continuation drives the AI only after the handoff. Since the drive is a pure function of `pendingBattle` and `aiHistory`, it could run before the handoff ends, like the Focus Punch pre-pass (`battleResolutionOpensWithFocusPunchPrePass`), and the handoff could be trimmed for foe-first turns only (lab `dig5b-sboost-dig-on`, ROM 227). (b) The census eventsDigest is segmentation-sensitive: any presentation-only split or merge changes it.

## dd2 (2026-12-10, side lane, base `3ef52a9b1`): carry/dd1's Doom Desire merged and proven; T2C ON 9 missing -> 0

`git merge carry/dd1` (3 commits on `0e5d8f218`) merged with no conflict (`7403fe699`): the use adapter (98 rows), the `DOOM_DESIRE_HIT` general-animation command with `General_DoomDesireHit`'s SEs, the table / mirror registrations. dd1 was stopped before any gate; dd2 ran them. One defect found and fixed (`4ec311bf7`): `src/assets/gen/battle-sounds.json` (the audio player's first-use prefetch table) was stale, move 353 lacked the use SE 189 (`tests/fsn1FirstUseSounds.test.ts` "is current" was the only importer failure); `node --experimental-strip-types --no-warnings tools/bundle/battleSoundTable.ts --write` changes that one line. Only `src/audio/playerAssets.ts` reads that file, so the score9 / census numbers below (taken on `7403fe699`) hold for the final commit.

| gate | result |
|---|---|
| T2C ON (score9, vs `dig5b`: the same engine, `srcTree 623feff8ab17` == base's `workspace/src`) | 9 missing -> **0 missing / 0 extra**; mass 5,440 -> 3,553 (-1,887); exact 4,925 -> 4,937; offset 1,407 -> 1,404 |
| T2C OFF | +0 (1,065 exact, 188 offset, 521 mass) |
| every other cell, 21 corpora x ON / OFF (T2H held out) | +0 exact, +0 offset, +0 mass, 0 missing / 0 extra; the tuning sum (no T2H) ON 89,067 exact / 39,278 mass (-1,887), OFF unchanged |
| census 0..199, both scenes (`3ef52a9b1` vs `7403fe699`, `LSD194_CENSUS_JOBS=2`, explicit commits) | `rst197CensusDelta.py --digest --sound`: ON eventsDigest identical 200/200 (63,867 commands, 0 changed), OFF identical 200/200 (62,469 commands, 0 changed); soundDigest changed 0 seeds both scenes (no census seed reaches Doom Desire) |
| labs on the merged code, ON oracle :8012, two fresh runs each (`tools/integration/dd1HitReceipt.py`) | `dd1-hit-dense-opp-on` (the player-target lab) **250/250** exact, runs identical; `dd1-hit-dense-on` (foe target) 212/250 with the idle-bounce box masked, runs identical; the receipt re-generates **byte-identical** to the committed `dd1-doomdesire-hit-receipt.json`. The 38 residual frames (2201..2238, max 167 px) are the target's +-10 px shake leaving the masked rest box: with the mask widened to the shake extent (150,38,205,75) the foe-target lab is **250/250**; unmasked, 2/250 for the pre-existing idle-bounce reason (no x2 history on the compare route, as wsh2). The 98-row use adapter's dense fixtures (both orientations) pass `liveMtr4Adapters` (every row renders to the receipted ROM frame hash) |
| importers of every file changed vs `3ef52a9b1` (`importers.sh run <explicit relative file list>`; 1,050 test files, 42 batches) | 1,050 files / 8,418 tests passed / 0 failed after the table fix (batch 24's `fsn1FirstUseSounds` was the one failure, retried green); the 8 importers of `battle-sounds.json` also pass (80 tests) |
| pins | `factoryAnimationInventory`, `liveMtr4Adapters`, `shp116ShadowPunchTiming`, `dd1DoomDesireHit`, `iu120UniversalRows`, `liveStatusImplementedCount`, `audioProbeFixtures`, `dl4AnimAssets`, `iu120RowsMirror`, `land97IdleLeadRows`, `liveShadowRows`, `mvs1CalledMoveSounds`, `animationBoundaryRatchet`: all pass |
| `npm run typecheck` / `npm run test:gate` | typecheck exit 0 (on `7403fe699`); gate on the final commit: 361 files / 2,851 tests passed |

Note: `importers.sh run --changed <base>` run from `workspace/` prints "not on disk" for every changed path (git paths carry the `workspace/` prefix) and found only 867 importers against 1,047 for the explicit list of the same src files, so the explicit list was used. ANIMATION_COVERAGE.json is unchanged (Doom Desire is Metronome-only, outside the Factory tiers); dd1's live-status JSON and count pins are the registration. Evidence: `.integration/evidence/dd2/`, `.integration/evidence/score9/{dd2,dd2t2c}/`.

PAPERCUT: `importers.sh run --changed <base>` from the `workspace/` directory silently loses ~180 importer files (git-root-prefixed paths do not resolve); pass the explicit `git diff --relative --name-only` list. ~15 min lost to the batch-run extra.
PAPERCUT: a worktree has no `.integration`; the brief says it is linked, it is not (symlink by hand, ~2 min).

## mtr6 / mtr7 (2026-12-10, integration lane, base `06e7dfcaf` = dd2's verified branch): carry/mtr6's six Metronome-only live adapters merged on top of Doom Desire and proven

carry/mtr6 (12 commits on `0e5d8f218`, stopped by a usage limit before any gate; its Constrict pair of commits is a sixth move beside the five named in the hand-over) was merged into dd2's `06e7dfcaf` as `79a19b1cc`. Eight textual conflicts, all "keep both": `sceneOnPresentation.ts` (re-applied dd1's 22 added lines onto mtr6's file: the import, `SceneOnDoomDesireConfig` / `View`, the two union members, `sceneOnDoomDesireView`), `battleScene.ts` (view imports), `liveMoveAnimation.ts` (duration table `case 353` + six mtr6 cases; config switch likewise), `animation-integration-live-status.json` (Doom Desire entry then Constrict .. Slack Off in both `outsideCatalogueLiveBodies` blocks; `implementedCount` 259), `issue142-shadow-rows.json` (mtr6's file + dd1's two Doom Desire rows: rows 280, alreadyCorrect 54, notInWindow 98), and the three count pins (`factoryAnimationInventory` outside list ends `JUMP_KICK, DOOM_DESIRE, CONSTRICT, SCRATCH, VINE_WHIP, SHARPEN, MEDITATE, SLACK_OFF` and implementedCount 259; `shp116ShadowPunchTiming` 259; `liveStatusImplementedCount` id list `..., 26, 353, 132, 10, 22, 159, 96, 303`, additional.size 24). After the merge every other pin that mtr4 / mtr6 named passed unchanged, with nothing to re-pin from Received. All six moves passed their proofs; **none was dropped**.

| move (id) | live adapter | dense fixtures | script SEs |
|---|---|---|---|
| Constrict (132) | four `Status_BindWrap` tendrils, two squeezes, ShakeMon2 on the target, 4 idle lead rows | 79 rows, both orientations | SE_M_SCRATCH x4, SE_M_BIND |
| Scratch (10) | ANIM_TAG_SCRATCH slash (five 4-tick cells) + ShakeMon, 7 idle lead rows | 26 rows | SE_M_SCRATCH |
| Vine Whip (22) | slam_hit whip after a HorizontalLunge + ShakeMon2, 4 idle lead rows | 28 rows | SE_M_JUMP_KICK, SE_M_SCRATCH |
| Sharpen (159) | ANIM_TAG_SPHERE_TO_CUBE blinking on the attacker, 4 idle lead rows | 288 rows | 7 x SE_M_SWAGGER2 |
| Meditate (96) | psychic background fade around the attacker's three-step affine stretch, 2 idle lead rows | 118 / 117 rows | SE_M_HEADBUTT, SE_M_TAKE_DOWN |
| Slack Off (303) | attacker squish then the shared HealingEffect stars, 5 idle lead rows | 110 rows | SE_M_YAWN, SE_M_ABSORB_2 (the heal message print stays 5 rows early; not claimed) |

| gate | result |
|---|---|
| `npm run typecheck` (on the merge `79a19b1cc`, before the score9 snapshot) | exit 0 (5 m 36 s) |
| dense fixtures (both orientations x 6 moves, every row renders to the receipted ROM frame hash) and the surrounding-timing labs | `liveMtr6Adapters`, `mtr6SurroundingLabs`, `liveMtr4Adapters` pass; with the other pins (`liveStatusImplementedCount`, `factoryAnimationInventory`, `land97IdleLeadRows`, `audioProbeFixtures`, `liveShadowRows`, `dl4AnimAssets`, `mvs1CalledMoveSounds`, `iu120RowsMirror`, `shp116ShadowPunchTiming`, `fsn1FirstUseSounds`, `dd1DoomDesireHit`, `animationBoundaryRatchet`): 15 files / 2,255 tests passed, 18 skipped, 0 failed (`pins1.log`) |
| sound labs re-recorded fresh from the ROM (`sound.sh`, `mvs1-<move>-{player,opp}-on` and `mtr6-<move>-next-{player,opp}-on`, the fixtures' own frame counts) | all **24** labs' events (se / stop / duck, frame, id, pan) identical to the committed ROM fixtures; the engine == ROM comparison of those fixtures is the passing `mvs1CalledMoveSounds` / `mtr6SurroundingLabs` |
| census 0..199, both scenes (`06e7dfcaf` vs `79a19b1cc`, `LSD194_CENSUS_JOBS=2`, explicit commits, `rst197CensusDelta.py --digest --sound`) | ON eventsDigest + error identical 200 / 200, type-sequence changes 0, 0 changed battles (63,867 commands); OFF identical 200 / 200, 0 changed (62,469 commands); soundDigest changed 0 seeds both scenes |
| score9, both scenes, 23 corpora (T2H held out), `79a19b1cc` snapshot (`srcTree e7ba743b5dc5`, diff none) vs `dd2` (`7403fe699`) | **0 missing / 0 extra** and **+0 exact / +0 offset / +0 mass in all 46 cells** and in every cumulative tuning row (ON 89,067 exact / 39,278 mass, OFF 17,796 / 6,722). Nothing moved, so no compared window reaches one of the six moves (inferred from the +0; not separately grepped) |
| importers of every file changed vs `06e7dfcaf` (113 explicit `git diff --relative --name-only` paths, 44 batches) | 1,087 files, 10,522 tests: 10,503 passed, 0 failed. One real failure on the way: `tests/ont193SceneOnTails.test.ts` used Scratch as its "hit body without a live adapter keeps the 32-row ON body" control; Scratch is a live adapter now (44 rows, no tail). Control moved to Wing Attack (17, still 32), Scratch's own 44-row body pinned (`38c0a3e74`); that file re-ran green with its batch |

`npm run test:gate` on the final code (src tree `e7ba743b5dc5`, identical to the census / score9 tree): 361 files / 2,851 tests passed. `animationBoundaryRatchet` passed in the pin run.

The census and score9 ran on `79a19b1cc`; the later commits are tests / docs only (`git diff 79a19b1cc -- src` is empty).

Remaining Metronome-only moves without a live adapter (`liveMoveAnimationDurationCaseMissing` over ids 1..354 minus the Metronome-forbidden table): **38** (45 at mtr4's count - Doom Desire (dd1) - six mtr6 moves): 17 Wing Attack, 31 Fury Attack, 45 Growl, 54 Mist, 81 String Shot, 84 Thundershock, 99 Rage, 100 Teleport, 119 Mirror Move, 127 Waterfall, 130 Skull Bash, 134 Kinesis, 139 Poison Gas, 141 Leech Life, 150 Splash, 160 Conversion, 170 Mind Reader, 177 Aeroblast, 181 Powder Snow, 199 Lock-On, 221 Sacred Fire, 233 Vital Throw, 239 Twister, 267 Nature Power, 268 Charge, 274 Assist, 286 Imprison, 292 Arm Thrust, 293 Camouflage, 307 Blast Burn, 308 Hydro Cannon, 311 Weather Ball, 331 Bullet Seed, 333 Icicle Spear, 338 Frenzy Plant, 344 Volt Tackle, 346 Water Sport, 354 Psycho Boost. mtr6 had already probed (ROM dense windows, not committed as adapters) Leech Life, Arm Thrust, Water Sport, Powder Snow, Poison Gas, Waterfall and Twister under `.integration/evidence/mtr6/`; those are the cheapest next. No seventh adapter was added: the gates finished with ~55 min of the 170 min cap left, under the 50 min the extra needed after re-running census / score9 / importers on a new final commit.

Evidence: `.integration/evidence/mtr7/` (census/, census-delta.txt, importers/, sound/, score9 logs, typecheck.log, pins1.log), `.integration/evidence/score9/mtr7/`.

PAPERCUT: `git merge` of two lanes that both extend the same union types / switch tables (`sceneOnPresentation.ts`) leaves interleaved hunks where a plain "keep both" regex corrupts shared tail lines; re-applying the smaller side's diff onto the other side's file (`git show <ref>:<path>` + a 7-insert script) was safer.
PAPERCUT: `score9.sh --wait` has no way to print "N of 46 cells done" (count `cells/` by hand), and a tool call that outlives 120 s is backgrounded by the harness with no way to keep waiting in one call except `timeout N bash -c 'until grep ...'`.
PAPERCUT: `ont193SceneOnTails` hard-codes "Scratch has no adapter" as a control; every adapter landing on a Metronome-only move can break a hidden "no adapter" control like it. A control that asserts `liveMoveAnimationDurationCaseMissing(request)` on its own move would fail with a clear message.

## mtr8 (2026-12-10, integration lane, base `693fd23c9`): Arm Thrust and Vital Throw live Scene ON adapters, 2 of the 38

Two Metronome-only moves landed, each as an adapter commit plus a script-SE commit (the mtr6 precedent); the other six cheapest candidates (Leech Life, Poison Gas, Waterfall, Water Sport, Powder Snow, Twister) were dropped, not attempted: every one is a many-sprite, palette-blend or task-driven body (bubble pairs and drifting bubbles, snowballs, twister leaves, AbsorbEffect + HealingEffect) that needs its own multi-hour dense-window proof, and the two landed moves used the time before the gates had to start.

| move (id) | live adapter | dense fixtures | script SEs |
|---|---|---|---|
| Arm Thrust (292) | player-side rotation matrix, HorizontalLunge (4, 3), the hands-and-feet jab, hitsplat and ShakeMon (4, 0, 6, 1), 8 idle lead rows; later hits rest the target at x2 0 | 55 rows, both orientations, ROM-exact 55/55 (hit 2 masked 0/55) | SE_M_SWAGGER (table), SE_M_DOUBLE_SLAP x2 (hand-written past the waitforvisualfinish stop), hit SE 14 |
| Vital Throw (233) | the elliptical lunge, SlideMonToOffset / SlideMonToOriginalPos on both battlers, affine-1 hitsplat over the monbg target, 8 idle lead rows | 111 rows, both orientations, ROM-exact 111/111, twice fresh | SE_M_VITAL_THROW, SE_M_VITAL_THROW2 (both already in the table), hit SE 14; no new ops |

Direct sound labs `mvs1-armthrust-{player,opp}-on` and `mvs1-vitalthrow-{player,opp}-on`: ROM == engine (frames and pans). Vital Throw is priority -1, so the mvs1 lab gives the slower foe the same move (`mvs1Labs.py OTHER_MOVE`, `appTrace.ts MVS1_OTHER_MOVES`) and the faster Rattata moves first. Surrounding labs: Vital Throw after the foe's Tackle, labCompare `--match-damage` PRINTS exact 4 / 4 and SE exact 5 at +0 in both orientations (the one extra row is the faint SE 16 beyond the ROM capture's 420 frames). Arm Thrust hits 2-5 times and the engine's multi-hit RNG draws do not reproduce the ROM's hit count / damage (`--match-damage`: NOSEED over 0..120), so its surrounding lab pins the first hit's three SE rows only.

| gate | result |
|---|---|
| `npm run typecheck` (before the score9 snapshot) | exit 0 (4 m 52 s) |
| census 0..199, both scenes (`693fd23c9` vs `4208117fe`, `LSD194_CENSUS_JOBS=2`, explicit commits, `rst197CensusDelta.py --digest --sound`) | ON eventsDigest + error identical 200 / 200, 0 changed battles (63,867 commands); OFF identical 200 / 200, 0 changed (62,469 commands); soundDigest changed 0 seeds both scenes |
| score9, both scenes, 23 corpora (T2H held out), `4208117fe` snapshot (`srcTree 36ea93a9c5bb`, diff none) vs `mtr8base` (`693fd23c9`, `srcTree e7ba743b5dc5`) | **0 missing / 0 extra**, **+0** in every cell and every cumulative tuning row (ON 89,067 exact / 39,278 mass, OFF 17,796 / 6,722); no compared window reaches Arm Thrust or Vital Throw (inferred from the +0) |
| `npm run test:gate` on `4208117fe` | 361 files / 2,851 tests passed |
| importers of every file changed vs `693fd23c9` (49 explicit `git diff --relative --name-only` paths, 1,066 test files, batches of 25) | **partial: 525 files run, 525 passed, 0 failed (6,418 tests, 0 failed)**; the remaining ~540 files (batches 21 onward, alphabetical) were not run before the 170-minute cap |
| pins named in mtr6's brief + `animationBoundaryRatchet` | pass (in the importer set and the Vital Throw / Arm Thrust pin runs: `liveStatusImplementedCount`, `factoryAnimationInventory`, `land97IdleLeadRows`, `audioProbeFixtures`, `liveShadowRows`, `dl4AnimAssets`, `mvs1CalledMoveSounds`, `iu120RowsMirror`, `shp116ShadowPunchTiming`, `ont193SceneOnTails`) |

Remaining Metronome-only moves without a live adapter: **36** (38 - Arm Thrust - Vital Throw): 17 Wing Attack, 31 Fury Attack, 45 Growl, 54 Mist, 81 String Shot, 84 Thundershock, 99 Rage, 100 Teleport, 119 Mirror Move, 127 Waterfall, 130 Skull Bash, 134 Kinesis, 139 Poison Gas, 141 Leech Life, 150 Splash, 160 Conversion, 170 Mind Reader, 177 Aeroblast, 181 Powder Snow, 199 Lock-On, 221 Sacred Fire, 239 Twister, 267 Nature Power, 268 Charge, 274 Assist, 286 Imprison, 293 Camouflage, 307 Blast Burn, 308 Hydro Cannon, 311 Weather Ball, 331 Bullet Seed, 333 Icicle Spear, 338 Frenzy Plant, 344 Volt Tackle, 346 Water Sport, 354 Psycho Boost. mtr6's probes of Leech Life, Water Sport, Powder Snow, Poison Gas, Waterfall and Twister are under `.integration/evidence/mtr6/`; Poison Gas (six gas clouds + a loopsewithpan tail) and Waterfall (eight bubble pairs then a lunge + rising-water hit) look the cheapest next.

Evidence: `.integration/evidence/mtr8/` (census/, census-delta.txt, score9-compare.txt, labcmp-vt/, importers/, gate.log), `.integration/evidence/score9/mtr8{,base}/`.

PAPERCUT: the mvs1 lab generator assumes a Seismic Toss foe that moves second; a negative-priority move (Vital Throw, -1) needs both sides to use it, which `mvs1Labs.py` and `appTrace.ts` had no knob for (two ad-hoc override tables added).
PAPERCUT: a multi-hit move's surrounding lab cannot be ROM-exact (the engine's RNG draws never reproduce the ROM's hit count / damage; `labCompare --match-damage` returns NOSEED), so only the first hit can be pinned.
PAPERCUT: `importers.sh run` batches go ~4x slower once the set contains the big presentation tests (about 70 s / batch early, ~5 min / batch late); a ~1,000-file importer set no longer fits next to adapter work in a 170-minute cap, and a killed `timeout` leaves the detached vitest child running.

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
