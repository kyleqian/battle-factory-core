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

## rec11 - land rcp11 a / b and rcp12 a / b1 (S11, ISSUES #219; LANDED; base master `02ae2fa18`, engine src == `e059cef81`)

Four commits, one per recipe (src + its test patch), applied with `git apply` unchanged (all four checked clean): `a30821ed4` rcp11 (a) Scene ON Refresh cure without the 32-row hold; `64531941f` rcp11 (b) Scene OFF `Pausex20` before a stat-berry raise after a Sunlight tick / faint send-out; `21a046945` rcp12 (a) player Dig / Fly first charge turn behind a locked foe +9; `3a65dc15d` rcp12 (b1) Focus Punch pre-pass lead before a paralysed head. Temp refs `refs/rcp11/temp-{a,b}`, `refs/rcp12/temp-{a,b}` deleted.

- **Labs** (before -> after, `labCompare.sh`, `.integration/evidence/rec11/lab{1,2,3,4}-*`): rcp11a par-foe / par-plr 103 -> 10, brn-plr 1326 -> 140, psn-plr 831 -> 176, par-plr OFF 0 -> 0; rcp11b sun-plr 43 -> 0, sun-foe 43 -> 0, fnt-plr 34 -> 0, sun-plr ON 6 -> 6; rcp12a dig-pd 486 -> 306, dig-th 441 -> 261, fly-pd 290 -> 272, dig-gr ON / OFF unchanged; rcp12b1 prp-s2 (engine seeds 6 / 16) print mass 395 -> 383 / 375 -> 363, SE mass 661 -> 644 / 665 -> 648, prz-s1 unchanged. All equal the recipe sections.
- **score9 `rec11a`** (recipes 1-3, `--base final-e059cef81`, held-out T2H never scored): T2M ON 2,861 -> 2,681 (-180), T2Q OFF 282 -> 248 (-34), every other cell +0, 0 missing / 0 extra in all 40 cells; tuning incl. T2G ON 28,664 -> 28,484 (-180) / OFF 4,765 -> 4,731 (-34). T2F (no base cell; `--table --base t2f1-t2f`): ON 3,411 -> 3,039 (-372 = -240 rcp11a, -132 rcp12a), OFF 565 -> 488 (-77). The T2F cell is the same run (not a second `rec11a-t2f` run; the default corpora list includes t2f).
- **score9 `rec11b`** (+ b1, `--base rec11a` = exactly b1): T2F ON 3,039 -> 3,013 (-26, +1 exact), T2F OFF 488 -> 482 (-6), T2Q ON 2,033 -> 2,022 (-11, +2 exact), T2Q OFF 248 -> 249 (+1, -1 exact: inside D4 +-2); every other cell +0; 0 missing / 0 extra. Full stack vs `final-e059cef81` / `t2f1-t2f`: T2F ON 3,411 -> 3,013 (-398), OFF 565 -> 482 (-83); tuning incl. T2G ON 28,664 -> 28,473, OFF 4,765 -> 4,732. b1's OFF movement is a Focus Punch pre-pass path shared by both scenes (T2F OFF -6).
- **Census** (`lsd194Census.sh` seeds 0..199, tree `3a65dc15d`, `.integration/evidence/rec11/census/`, `delta-{on,off}.txt`): eventsDigest + error identical 200 / 200 on and off against `census-final/{on,off}-e059cef81`; type-sequence changes 0; sound digest changed ON seeds 32, 74 / OFF seeds 74, 83.
- **Tests:** the four recipe tests, the importer set of `battleResolutionPresentation.ts` (314 files, 13 batches, run on the a+b+a stack before b1) pass; `tests/randomRoundSoak*`, `land97IdleLeadRows`, `liveShadowRows`, `playableContactAnimationLifecycle`, `iu120UniversalRows`, `iu120RowsMirror`, `sa125` (coverage guard unmoved), `sub157` pass (16 files / 257 tests); b1 on top: its test + 26 files of the focus / paralysis / rcp / sa125 / iu120 / sub157 set pass; `npm run test:gate` 361 files / 2,851 tests (with b1); `npm run typecheck` 0. No trajectory pin moved; `tests/helpers/iu120Rows.ts` mirrors none of the touched tables. Full `npm test` / `npm run build` not run (worker rule).

**Left.** (1) rcp12 b2 (confusion -> paralysis head, about +3 rows) and the Refresh body gaps / Refresh lead beyond T2F -240 stay open; (2) T2F ON 3,013 is the largest tuning cell still; (3) the b1 labs' SE mass is dominated by the engine seed differing from the ROM's hits (labs prp / prz): the print-row deltas are the evidence. Evidence (git-ignored): `.integration/evidence/rec11/`, `.integration/evidence/score9/{rec11a,rec11b}`.

## t2e1 (2026-12-08, integration lane, base `02ae2fa18`, engine src == `e059cef81`'s): T2E, a ninth fresh 28-seed tuning corpus; T2E totals on master's engine; ranked T2E + T2F + T2G + T2I + T2J + T2L + T2M + T2N + T2O + T2Q

**Engine:** frozen. `git diff e059cef81 -- src` is empty; srcTree `5f79c0b1ea641adc432b8ab2b7e4cc0a1d9f4aad`. No `src/` or `tests/` change. T2H stays held out (never drawn from, scored, ranked or probed).

**Draw:** `tools/integration/t2e1/` is `tools/integration/t2f1/` re-keyed (`random.Random(20261218)`, t2f1->t2e1, T2F1->T2E1, T2F_DIR->T2E_DIR, an9 default corpus t2e; `drawSeeds.py` also skips the 28 T2F seeds; `excluded-candidates.txt` regenerated, 1,182 -> 1,242 seeds; `chunk.sh` busy threshold 4 -> 5 other ROM/mGBA jobs per the step's rule). A diff against t2f1 shows only that. Excluded: every seed of every corpora.tsv corpus, the excluded candidates and the Brain seeds. 28/28 drawn, no rejects, identical ON and OFF lists:

`2281 2372 2466 2880 3279 3424 4180 4570 4676 4890 4920 5203 559 6313 6362 643 6630 6637 6774 7318 7596 7662 7939 8664 8757 9629 9801 9842`

Registered ONE line in `tools/integration/score9/corpora.tsv`: `t2e	t2e1/corpus	seeds	fresh` (`tests/score9CorpusRegistry.test.ts` + `score9Snapshot.test.ts`, 8 passed). Commit `62f54f71e44e2d79429d3c1b0df66e941b840f4b`. Corpus: `.integration/evidence/t2e1/corpus`.

### T2E totals (score9 `t2e1-t2e`, snapshot of `62f54f71e`, id `e7cd36dfbde037a7`, srcTree `5f79c0b1ea64...`)

| scene | aligned | exact | offset | missing | extra | mass |
|---|---:|---:|---:|---:|---:|---:|
| ON | 28/28 | 6,184 | 2,117 | **40** | 0 | 6,361 |
| OFF | 28/28 | 1,065 | 253 | 0 | 0 | 927 |

T2E is the largest ON mass of the fresh corpora; 2,549 of the ranking-window ON mass is Metronome (below), so it is not a cleaner or dirtier corpus than T2F, only one with more Metronome.

### Event parity: 40 missing ON rows, 0 extra, OFF 0 / 0

All 40 missing rows are SE rows of moves that Metronome called, in two seeds (ROM plays the called move's animation SE, the engine emits move-animation commands but no SE because the called move has no live adapter):

| class | seed / decision | missing rows | moves called |
|---|---|---:|---|
| no-adapter body behind Metronome | 9842 d5 | 13 | one called move (Water Sport / Synthesis family) |
| no-adapter body behind Metronome | 9801 d90 | 5 | Bubble / Bide family |
| no-adapter body behind Metronome | 9801 d99 | 20 | the same Metronome chain, several called moves |
| no-adapter body behind Metronome | 9801 d110 | 2 | |

Class: "no-adapter body" (bnr1 Bone Rush, msp2 Egg Bomb, 2026-11-21 trial decision), now reached through mtr1's Metronome pause. Nothing else is missing or extra. This is the first fresh-corpus parity gap since the t2g1 runs; the fix is one live adapter per called move (Water Sport, Synthesis, Bubble, Bide here), not a pause rule. These windows also carry the largest single-window steps of the corpus (9842 d5 -209, 9801 d99 -232) and are excluded from the leads as `metronome`.

### Ranked leads (T2E + T2F + T2G + T2I + T2J + T2L + T2M + T2N + T2O + T2Q)

**Method:** `an9.sh` for T2E (from `t2e1-t2e`), reuse of t2f1's `an-*` / `big3` for the other nine (same engine, `final-e059cef81` and `t2f1-t2f`), `rank2.py --dump` (LANDING extended with the T2E recurrences of rcp11a / rcp11b and the rcp12 windows), `firstrows2.py` for the FIRST changed row of every decision from the newest ROM probe `cmp.txt` (about 75 new probes in two queues at nice 10 so most mass is labelled; a decision's carried offsets are collapsed into its first row), `leads.py` (`--by-cause` splits the generic damaging-move head by move). Excluded as landed or recipe shapes: rcp11 (ON Refresh cure hold; OFF stat-berry Pausex20), rcp12 (ON Dig / Fly first charge behind a retained locked foe action; Focus Punch pre-pass before a paralysed head), cnf6, dgo1a, rfo2, rcp8, Metronome (`metronome` 2,549), t2k27. Kept ON 9,518, OFF 1,368; unprobed: ON 176 decisions / 1,736, OFF 51 / 213. Evidence `.integration/evidence/t2e1/{rank2,firstrows,dump}-{on,off}.txt`.

**Scene ON (kept 9,518)**

| # | mass | first changed ROM row | decisions (corpus seed dN, step) | shape and site | expected delta | recurs |
|---:|---:|---|---|---|---:|---:|
| 1 | 787 | SE197 rom139..143, 331/332 `BattleScript_MoveUsedIsAsleep+0x8` | T2Q 8373 d45/d46 (+3, 103 each), T2J 4456 d48/d49/d50 (+6/+8) and d26, **T2E 9629 d3 (+3/+4, 85), d16/d17 (+3, 66 each)**, T2E 6774 d29 (33), T2L 8070 d10, T2M 2653 d13 (-12) | the sleep print after a head; the T2E 9629 form is the Focus Punch set-up message then a Bulk Up / Protect / Toxic whose actor is asleep (a Focus Punch pre-pass before a SLEEP head; rcp12's pre-pass was before a paralysed head). 13 decisions, steps -12..+8, no single sign | up to 787, a single rule likely covers the +3 group (about 520) | 5/10 (E, J, L, M, Q) |
| 2 | 628 | SE201/141/135 `BattleScript_HitFromAtkAnimation+0x1` (second-turn release) | Solar Beam: T2M 3375 d0 (-6, 166), T2Q 8490 d0 (-8), T2G 7808 d11 (-6); Dig: T2I 412 d14 (-6, 157), T2J 3431 d15 (-8), T2I 2704 d1/d5, T2N 7298 d21, T2J 9065 d24; Fly: T2Q 4333 d27 (+15) | sth1's Left list: the release strike of Dig / Solar Beam / Fly after a foe-first or foe-miss head. (T2E adds Fissure: T2E 4890 d5, -12, 128, `EffectOHKO` -> `HitFromAtkAnimation`, a separate 1/10 lead) | ~600 | 6/10 (G, I, J, M, N, Q) |
| 3 | 499 | SE5 rom28/29 `BattleScript_NoMovesLeft+0x3` | T2G 7598 d59/d65/d71 (+17), T2G 2265 d92 (+17) | Struggle: the `NoMovesLeft` print opens 17 rows late; OFF has the same head (OFF #4). Labs cannot set PP | 499 | 1/10 (G) |
| 4 | 460 | SE180 `BattleScript_LeechSeedTurnDrain+0x7` | T2O 5928 d20..d38 (7 windows, -4, 30 each), T2E 4570 d7/d18/d24 (30-36), T2N 3143 d26 (-7, 70), T2L 8070 d15 (+3) | the seeded drain's SE 180: engine 4 early in the T2O group, 3 late in others (two signs, same site); 14 windows | up to 460 | 5/10 (E, I, L, N, O) |
| 5 | 436 | SE152 `BattleScript_ItemHealHP_Ret+0x7` | **T2E 6774 d15/d24/d25/d33 (-6, 254 together)**, T2F 3979 d3 (97), T2J 823 d6, T2N 7298 d1, 3937 d13, T2Q 4333 d26 | the held-item heal print (Leftovers / Sitrus) 6 rows early in the T2E group, 3 late in T2F/T2N/T2Q (hic9's Left) | up to 436 | 5/10 (E, F, J, N, Q) |
| 6 | 433 | SE176 `BattleScript_MoveUsedIsConfused+0xc` | T2M 7918 d31 (+3, 108), **T2E 2466 d22 (-6, 93; Solar Beam second turn)**, T2M 777 d5 (-3), T2F 1127 d10 (-9), T2O 8960 d1, T2J 5641 d3/d11 | confusion head (cnf6/cnf8 Left lists) | ~433 | 5/10 (E, F, J, M, O) |
| 7 | 386 | SE234 rom153..156 `BattleScript_DoHitAllWithUndergroundBonus+0xc` | **T2E 2466 d1/d9 (-8, 54 each), d3/d11 (-7, 47 each)**, T2J 9724 d9 (-8, 102) and d11 (-8, 26, Loafing too), T2M 4963 d6, T2J 591 d1 | Earthquake's animation SE 7..8 rows early; in T2E 2466 and T2J 9724 d11 the window follows the foe's Truant `MoveUsedLoafingAround` head (the ROM's Earthquake starts at +110 after the loaf message, the engine at +98). 8 windows | ~386 | 3/10 (E, J, M) |
| 8 | 283 | SE212 `BattleScript_MoveUsedIsInLove+0xc` | T2G 6737 d12 (-12, 142), T2Q 7170 d9 (-3), T2Q 8373 d43 (+3), T2N 3771 d49 (+3) | infatuation print | ~283 | 3/10 (G, N, Q) |
| 9 | 246 | SE242/219 `BattleScript_DamagingWeatherContinues+0x12` | T2O 4669 d4 (+3, 123), T2L 1489 d13 (-3), **T2E 4180 d3 (-3, 44)**, T2J 4456 d5 (-3) | pz1's weather tick, leftover +-3 | ~246 | 4/10 (E, J, L, O) |
| 10 | 215 | SE176 `BattleScript_ThrashConfuses+0x7` | T2M 4963 d16 (+9, 104), 7918 d7 (+4), 6261 d4 (+3), 7921 d15 | Thrash / Outrage ending in confusion (cnf8 Left) | 215 | 1/10 (M) |

Next in line: `WhiteHerbRet` 201 (T2I 8561 d3, 1185 d19, T2E 7662 d5; +5 each; 2/10), Snore head 192 (T2F, T2G; -3), Shadow Ball head 190 (T2I 1732 d10 +20, T2N 7298 d17 -7), Petal Dance head 189 (3/10), `EffectToxic+0x50` 160 (T2O), `EffectRestoreHp+0xa` 152 (G, M, N), Fissure 128 (T2E 4890 d5 -12), Wrap 127, Water Pulse 126, `MoveUsedIsParalyzed+0x8` 119 (T2N 4057 d5, T2O 9077 d29/d40/d42, -5; the rcp12b1 remainder), `FutureAttackAnimate` 107 (E, L). The 30 other generic `HitFromAtkAnimation+0x1` heads have steps -17..+20 and no common rule.

**Scene OFF (kept 1,368)**

| # | mass | first changed ROM row | decisions | shape and site | expected delta | recurs |
|---:|---:|---|---|---|---:|---:|
| 1 | 306 | SE13 `BattleScript_HitFromAtkAnimation+0x1` after `Pausex20` | 12 decisions, steps -50..+6: T2J 3431 d19 (-12, 87), **T2E 9801 d13/d21 (-50, 50 each)**, T2L 5096 d21, T2G 7808 d11, T2I 8561 d9, T2N 4057 d0 | the OFF "second animation" family of pz1: the T2E 9801 form is the foe's Water Pulse (mv352) behind a Wish, SE 13 rom261 `HitFromAtkAnimation > Pausex20 > HitFromAtkAnimation`, played 50 rows early (pz1's was +62..65 late) | up to 306 (100 for the 9801 pair) | 8/10 (E, G, I, J, L, M, N, O) |
| 2 | 190 | SE14 `BattleScript_HitFromAtkAnimation+0x1` | T2F 5404 d29/d21, 9241 d6, T2Q 8490 d0, T2F 72 d5, T2I 412 d14, 8561 d3 (-11..-5, +8) | same head, SE 14 | up to 190 | 3/10 (F, I, Q) |
| 3 | 145 | SE239 `BattleScript_StatUpPrintString+0x0` | **T2E 9801 d18/d27 (-48, 48 each)**, T2O 4669 d9 (-3), T2J 3431 d26 (-16), T2N 3143 d27 | stat-up print; the 9801 pair is Harden (mv106) `StatUpAttackAnim > Pausex20 > StatUpAttackAnim > StatUpDoAnim > StatUpPrintString` behind a Wish, SE 239 rom257/258, 48 rows early (the same family as OFF #1) | 96 for the pair, 145 total | 4/10 (E, J, N, O) |
| 4 | 117 | SE5 rom27/29 `BattleScript_NoMovesLeft+0x3` | T2M 3375 d44 (+17, 100), T2J 5641 d64 (+17) | Struggle head, same as ON #3 | 117 | 2/10 (J, M) |
| 5 | 100 | SE12 `BattleScript_HitFromAtkAnimation+0x1` | T2M 7921 d14 (-20), T2F 72 d13 (-17), T2M 1698 d6, 7921 d10, T2O 6299 d0, T2L 1364 d6, T2N 8889 d29, T2M 4963 d21 | same head, SE 12 | 100 | 5/10 (F, L, M, N, O) |
| 6 | 48 | SE13 `BattleScript_DoSelfConfusionDmg+0x7` | T2L 4664 d11 (-10), 1609 d4 | confusion self-hit | 48 | 1/10 |
| 7 | 44 | SE5 `BattleScript_FaintTarget+0xc` | T2L 1364 d12 (-16) | rcp8 shape | 44 | 1/10 |
| 8 | 37 | SE239 `BattleScript_AllStatsUpAtk+0xa` | T2O 9106 d16 (-6) | | 37 | 1/10 |
| 9 | 22 | SE203 `BattleScript_DoCastformChange+0x1` | **T2E 643 d4 (+12)** | Castform change | 22 | 1/10 (E, new) |
| 10 | 20 | SE90 `BattleScript_DoTurnDmg+0xd` | T2L 9558 d11, T2G 8135 d3 | | 20 | 2/10 |

(Next: `MoveEffectParalysis+0x7` 19 (T2N 4314 d14 -17), `TrainerBattleForceOut` 18 (T2E 7662 d25 -16), SE14 hit-animation head 18 (T2E 3424 d0 -6), `DoFutureAttackHit` 16.) T2E's OFF Sun berry stat raise (559 d4, -43) and the Refresh +37 (7939 d5/d9/d17) are the rcp11b / rcp11a shapes and are excluded.

### Lab shapes for the top leads (sketches; `overrides.parties` on `wtl1-rain-player-on.json` as in `tools/integration/pz1/mklabs.py`, `mon(species, level, moves)`)

- **ON #1 sleep head after a Focus Punch pre-pass (T2E 9629 d3/d16/d17).** Start from `slp1-asleep-focuspunch` / `slp1-asleep-swordsdance`: player Hitmonchan-class mon `[264 Focus Punch, ...]` against a foe that is asleep (Spore 147 / Hypnosis 95 from the player on turn 1) and uses `[339 Bulk Up]` on turn 2, then Protect (182) and Toxic (92) as separate turn labs; the ROM `MoveUsedIsAsleep+0x8` SE 197 row is 3 later than the engine. Compare against `9629-d3.cmp.txt` for which side sleeps before building.
- **ON #2 second-turn release (T2M 3375 d0, T2I 412 d14).** Existing near-misses `sth1-dig-tackle`, `sth1-sbeam-shellbell`, `chg5-solarbeam-foefirst-wg`: player `[76 Solar Beam, 150 Splash]` (or `[91 Dig]`) against a faster foe `[150 Splash]`/a tackle at 50 level 50, three turns; the lab that reproduces -6 is the first one where the foe's head and the charge turn are the same turn (foe-first) and the release comes on turn 2.
- **ON #3 Struggle (`NoMovesLeft`).** Cannot be a lab (PP); needs a ROM-driven state or a `ppUps` / PP override first. Use the seed `T2G 7598 d59` ROM probe, and `hic7-strug-foe/plr` as the nearest lab.
- **ON #7 (not in the top 3 but the best build-in-minutes shape, 8 windows, one sign): Earthquake behind a Truant loaf.** Player `[89 Earthquake]` vs foe Slaking (289, Truant) `[150 Splash]` for four turns; ROM Earthquake starts at +110 after `MoveUsedLoafingAroundMsg`, engine at +98.
- **OFF #1 second animation (T2E 9801 d13/d21).** Player `[273 Wish, 150 Splash]`, foe `[352 Water Pulse]` (a confusing hit), 4 turns, Scene OFF; compare `HitFromAtkAnimation > Pausex20 > HitFromAtkAnimation` SE 13 against `pz1-wishsand-off` and `wsh1-wish`; the engine plays the SE 50 rows earlier than ROM rom261.
- **OFF #2 / #3 (T2E 9801 d18/d27).** Same shape with the foe `[106 Harden]`: SE 239 rom257/258 (`StatUpAttackAnim > Pausex20 > StatUpAttackAnim > StatUpDoAnim`), 48 early.

### Do two leads share a target window?

- ON leads 1-10 are disjoint at the decision level (each decision has exactly one first changed row). Sharing a seed: T2E 6774 (ON #1 d29 and ON #5 d15/d24/d25/d33), T2E 2466 (ON #6 d22 and ON #7 d1/d3/d9/d11), T2J 3431 (ON #2 d15 and OFF #1 d19), T2J 4456 (ON #1, #9). Parallel workers on #5 and #1 must not both edit the `battleResolutionPresentation.ts` item-heal / status-head helpers in the same hunk, but their windows do not overlap.
- **OFF #1 (9801 d13/d21) and OFF #3 (9801 d18/d27) share the same seed and the same Wish turns and are one cause (a Pausex20 second animation behind a Wish): give them to ONE worker.**
- ON #1's 9629 form is adjacent to rcp12's Focus Punch pre-pass recipe (same head, SLEEP instead of paralysis); do not run both in parallel.

### Which t2f1 leads still recur

1. Refresh +37 (t2f1 ON #1): recurs, T2E 7939 d5/d9/d17 (3 windows), excluded as rcp11a.
2. Dig first charge SE175 (ON #2): recurs only in the rcp12a windows (T2F 5404 d29, T2M 7921 d10, T2E has none); excluded.
3. Release head (ON #3): recurs, now ON #2 (628, 6/10); T2E adds only Fissure.
4. `MoveUsedIsAsleep` (ON #4): recurs, now ON #1 (787, 5/10; T2E adds 4 windows).
5. NoMovesLeft (ON #5): recurs, ON #3 / OFF #4 (no T2E window).
6. Confusion SE 176 (ON #6): recurs, ON #6 (5/10, T2E 2466 d22) and Thrash ON #10 (T2M only).
7. `MoveUsedIsParalyzed` (ON #7): rcp12b1 landed; remainder T2N 4057 d5, T2O 9077 d29/d40/d42 (119).
8. In-love (ON #8): recurs (3/10), nothing in T2E. Weather tick (ON #9): recurs (4/10, T2E 4180 d3). Thrash: T2M only.
9. OFF Pausex20 head (OFF #1): recurs, 8/10 plus the new -50 form in T2E 9801. OFF berry `StatUp` (OFF #3): rcp11b, recurs in T2E 559 d4 (-43), excluded.
New in this run: Metronome no-adapter missing rows (T2E 9842, 9801), Truant-loaf Earthquake (-8, ON #7), T2E's sleep head after a Focus Punch pre-pass, held-item heal 6 early (T2E 6774), OFF Wish second animation -50 (T2E 9801).

### Verification, tools and PAPERCUTs

Tools only: `tools/integration/t2e1/` and one `corpora.tsv` line; `git diff 02ae2fa18 -- src tests` and `git diff e059cef81 -- src` empty (tests differ from e059cef81 only through the base's own later commits). `tests/score9CorpusRegistry.test.ts` + `tests/score9Snapshot.test.ts` 8 passed on `62f54f71e`; no `test:gate` / build / census run (S11 measurement only). `rank2.py` LANDING extended (committed `99631be54`); the T2O 9300 d7 OFF +5 stays unlabelled (rcp11b does not cover it). ROM probes ran at nice 10 in at most 2 queues, probe snapshots under `/srv/pokebench`.

PAPERCUT: a shell wait loop of the form `while ps | grep "[t]2e1/pq.sh"` matches its own `bash -c` command line and never ends (about 10 minutes lost); `wait $PID` on the queue PIDs is the safe form. A `tools/integration/t2e1/pq.sh` header comment should say so.
PAPERCUT: `chunk.sh` calls longer than 600 s are moved to the background by the harness mid-run and an unbounded cutoff leaves the queue holding locks; a 270-420 s cutoff per call is the working size and is nowhere documented.
PAPERCUT: `score9.sh` reports `missing` but not what the missing rows are; the class table above was derived from the cmp rows by hand. A per-decision "missing by move" line in `final.log` would save it.
PAPERCUT: `rank2.py` LANDING is a hand-edited tuple per (scene, corpus, seed, decision); every recurrence of a landed shape in a fresh corpus needs a new entry, and a missed one shows up as a false new lead.
PAPERCUT: the t2k20 / an9 chain hardcodes `MAIN`, so a worktree run needs the `.integration` symlink and the corpus must exist in the main checkout's path; `tools/integration/t2e1/an9.sh` inherits that.


## hds1 (ts lane worker, Scene ON :8012 / OFF :8014): the immobilised pre-move head family, rules (a)-(d), sound / print timing only

**Rules** (each is a source mechanism in the lead chain of `src/engine/battleResolutionPresentation.ts`; no species, seed or window constant; presentation timing only, no battle-rule / damage / RNG / event-order change; Scene ON only).

| rule | commit | mechanism | lab before -> after | corpora (ON) |
|---|---|---|---|---|
| (a) in-love head behind a retained locked foe action | `54e1d6bab` | `sceneOnPlainHitContinuation` treats the in-love head print like a USEDMOVE print, so the confirm walk applies | `hds1-icc-3/6`: print and SE 212 -10 -> 0; icc-3 exact 3 / offset 13 / mass 4846 -> 6 / 10 / 4816; icc-6 exact 0 / mass 4851 -> 3 / 4801 | T2G 6737 d12 -12 |
| (b) Focus Punch pre-pass lead before an in-love head | `73a5c57f7` | the pre-pass lead is `5 + u` for the in-love head as for the used / paralysis heads | `hds1-ilf-1/2/3`: print + SE 212 -2 -> 0; ilf-3 exact 15 / offset 17 / mass 40 -> 24 / 8 / 14; ilf-1 exact 9 / mass 12651 -> 21 / 20 | T2Q 7170 d9 -3 |
| (c) paralysis head after a confusion head | `8fafa52bd` | the confusion `status2animation; jumpifbyte; return` re-enters `attackcanceler`: `PRE_MOVE_CONFUSION_TO_PARALYSIS_HEAD_PRINT_ROWS = 5` | `hds1-cfp-2`: head print -5 -> 0 (its SE 119 is not pairable: the hand-set lab diverges in RNG, "no live body adapter" rows) | T2O 9077 d40 (was -3 print / -4 SE, predicted about +2 / +1, ROM window carries a +1 confusion-head offset from a Curse predecessor) |
| (d) asleep head after the Focus Punch pre-pass | `0f4f5414e` | lead is `2 + u` (u = the effect script's rows before the attackcanceler: 2 Earthquake / Sandstorm, 4 Harden), not `5 + u` | `hds1-sef-1` SE 197 +3 -> 0, `hds1-slf-3` +1 -> 0 (slf-1/2 exact); sef-1 exact 17 / offset 13 / mass 49 -> 19 / 11 / 42; slf-3 exact 18 / 14 / 20 -> 19 / 13 / 22 (print keeps its -2 bias: sef-1 +1 -> -2, slf-3 -1 -> -2) | T2M 2653 d13 +3, T2L 8070 d10 +3 (SE) |

Tier-1 tests (each fails without its rule): `tests/hds1aInLoveHeadBehindLockedFoe.test.ts`, `hds1bFocusPunchPrePassInLoveHead`, `hds1cConfusionToParalysisHead`, `hds1dAsleepHeadAfterFocusPunchPrePass` (all `labBackedStage` + `traceAdvances` over the committed labs). Labs and generator: `tools/integration/hds1/mklabs.py`, `tools/battle-lab/hds1-{icc,ilf,cfp,sef,slf}-*-on.json`; evidence `.integration/evidence/hds1/`.

**Checks.** Census 0..199, both scenes: eventsDigest identical 200 / 200; ON sound digest changes on seeds 2 and 193 only, OFF unchanged; type-sequence changes 0. Importer set 314 files green (batch 05 needed `--timeout 520 --retry-failed`). The eight named tests: 16 files / 293 tests green. `npm run typecheck` clean. `npm run test:gate` 361 files / 2851 tests green.

**score9 `hds1` (both scenes, snapshot of `0f4f5414e`, T2H held out, vs `rec11b`).** 0 missing / 0 extra on every corpus except the 40 Metronome missing rows of T2E ON that t2e1 recorded (T2E has no base). ON mass (delta vs rec11b): T2 -4, T2S -36, T2Q -54, T2O -68, T2L -56, T2G -134, T2F -6, rest +0; tuning ON incl. T2P..T2F 31,486 -> 31,128 (-358), exact +. Tuning ON without T2N / T2O 9,430 -> 9,336 (-94). Cells worse than before: T2M ON exact -5 at mass +0 (rows moved between exact and 1-2 off, no mass change), T2F ON exact -4 at mass -6, T2F OFF mass +2. OFF is not touched by any hds1 rule (census OFF digest unchanged); the OFF deltas (T2Q OFF -59, T2 OFF -3, T2M OFF -3, T2F OFF +2) come from the base: `rec11b` was scored at `c755f5acc`, before `3a65dc15d` (rcp12 b1) and the t2e1 tool commits that sit under the hds1 base `e89314aa1`. No cell is worse than 2 rows per window on a window an hds1 rule touches.

**Left.**
- Asleep heads after `BattleScript_NoMovesLeft` (T2Q 8373 d45 / d46, T2J 4456 d48-50) and the in-love T2Q 8373 d43 after it: the engine is late by about `10 - u` rows (+6 at u = 4, +8 at u = 2); `NO_MOVES_DISMISS_HOLD_FRAMES = 9` was fitted to used prints and ignores the head's u. No ROM lab: 0 PP cannot be staged (the lab schema has `ppUps` only, which raises PP).
- T2J 4456 d26 and T2L 2144 d19: STALE in the t2f1 ranking.
- The asleep head print's -2 bias (rule (d) fixes the SE only).
- NoMore -> paralysis head (+1 in cfp-2) and T2N 4057 d5 (a NoMore predecessor): a different shape, untouched.
- T2O 9077 d29 / d42: no probe.
- Weather-move predecessor (T2L 8070 d10 Sandstorm) fits u = 2 by construction, slp1's Left note on weather predecessors still stands for the other move kinds.
- `--match-damage` reports NOSEED on hand-set RNG-divergent labs (Cute Charm, Static, sfq); heads there were read directly. Untracked evidence-only labs: `hds1-cfp-4/5/6`, `hds1-sfq-1/2`, `hds1-slc-1`.

PAPERCUT: `labCompare.sh --match-damage` reports NOSEED on every hand-set lab whose engine RNG diverges (Cute Charm / Static / Rest chains); a note in the script header would say it is a limit, not a failure.
PAPERCUT: the lab schema has no PP override, so any `BattleScript_NoMovesLeft` window is unstageable; a `pp` field per move would unlock the largest remaining head family.
PAPERCUT: `tools/test/importers.sh run` batches over the 280 s default need `--retry-failed --timeout 520`, and a 600 s foreground call kills it mid-run (resumable, but undocumented).
PAPERCUT: `score9.sh --wait` with `| tail` loses all output when `timeout` kills it (exit 124); write to a file instead.
PAPERCUT: `lsd194Census.sh` leaves an 872 MB `tree/` copy per arm under the evidence dir.

## mtr2: live Scene ON adapters for the METRONOME-called moves of T2E (Bubble 145, Mud Sport 300)

Step: S11, Scene ON first. Presentation only: no battle rule, damage, RNG or event-order change. Base: master b1d87df61 (src tree `c21ebbbf8a47`). Code commits: 749650921 (Bubble adapter), 1e8517dba (Bubble SEs), be5f37539 (Mud Sport adapter), 4e16f834e (Mud Sport SEs), 19ed0bebf (asset-table repair), b85d2e25f (issue142 pin rows). Each adapter commit is the egb1 / bnr1 exception: `emitMoveAnimSounds` emits the table's script SEs only for a live move-animation command, so the SEs of Bubble and Mud Sport come out only through their live adapters; msp2's no-adapter static sound path stays reverted.

### The 40 missing T2E ON sound rows, mapped

| decision | called move | missing rows | ROM SEs | after mtr2 |
|---|---|---:|---|---|
| T2E 9842 d5 | Mud Sport 300 | 13 | SE 175 x3 (ROM 259 / 293 / 327), SE 125 x10 (360..395) | 0 |
| T2E 9801 d90 | Morning Sun 234 | 5 | SE 228 x4 (425 / 464 / 504 / 544), SE 179 x1 (621) | 5 (Left) |
| T2E 9801 d99 | Bubble 145 | 20 | SE 124 x6 (660..700), SE 125 x6 (760..800), SE 126 x8 (824..880) | 0 |
| T2E 9801 d110 | Bide 117 (set-up turn) | 2 | SE 152 x2 (563, 572) | 2 (Left) |

### Adapters

- **Bubble 145** (`src/animation/bubble.ts`, 250 rows, idle lead 10): the Bubble Beam components with Bubble's own argument rows (six projectiles every 8 rows, `setalpha 12, 8`, eight pops). Dense framebuffer proof, both orientations, twice fresh: 250 / 250 rows at 0 px (`tools/integration/fixtures/mtr2-bubble-live-receipt.json`, fixtures `tools/compare/fixtures/bubble-{player,opponent}-surskit-*.json`). SEs: labs `mvs1-bubble-{player,opp}-on` equal the ROM's 20 rows on frames and pans.
- **Mud Sport 300** (`src/animation/mudSport.ts`, 232 script rows, 230 presented, idle lead 3): `AnimTask_Splash` six hops of the attacker (affine + y2 compensation from the picture height: Surskit player 42, opponent 34), three rising clod pairs and ten falling clods (blinking on landing). Dense proof, both orientations, twice fresh: 230 / 230 rows at 0 px (`mtr2-mudsport-live-receipt.json`). The opponent orientation needed the clods drawn between the opponent and the player battlers (clod subpriority = attacker's - 2). SEs: labs `mvs1-mudsport-{player,opp}-on` equal the ROM's 13 rows. The generic sound clock put every SE 5 rows late (the script's kernel lead is shorter than the generic 7), so move 300 joined `SCRIPT_START_CLOCK_MOVE_IDS` (the Transform / Substitute / Will-O-Wisp clock); both labs are then exact.
- Claim class: exact for the proved windows, not whole-playable arbitrary-history exactness. Neither move joined `LIVE_SPRITE_ALLOCATOR_NET_ZERO_MOVE_IDS`. `anim-asset-moves.json` was hand edited (the generator needs recordings): Mud Sport's `sand-tomb-mud-sand` is a static import, so it does not belong in `byMove` (19ed0bebf, caught by `dl4AnimAssets` in the importer run).

### score9 (mtr2 = commit 4e16f834e, snapshot src `fd7ae41afd86`; all 21 default corpora, both scenes; T2H not scored)

- **T2E ON: missing 40 -> 7 (the 7 are Morning Sun 5 + Bide 2, both Left); extra 0 in every cell.** T2E ON exact 6,184 -> 6,217 (+33), mass 6,082 -> 4,015 (-2,067); T2E OFF unchanged (1,066 / 252 / 0 / 0, mass 884). Base for T2E: `mtr2c` = score9 of b1d87df61 itself (`--corpora t2e --tree b1d87df61`). `t2e1-t2e` (srcTree `5f79c0b1`, an older engine) reads -2,346 mass / +33 exact for ON, -43 / +1 for OFF.
- **rec11b is NOT master's engine.** Its snapshot srcTree is `c46e57a7` (commit c755f5acc, with a diff), while `git rev-parse b1d87df61:workspace/src` is `c21ebbbf8a47`: master carries hds1 (a) 54e1d6bab and (b) 73a5c57f7 on top of it. Against rec11b the table therefore shows hds1's gains (T2S ON -36 mass / +4 exact, T2Q ON -54 / +4, T2Q OFF -59 / +6, T2G ON -134 / +4, tuning sums ON -90, OFF -59) and two cells slightly worse: T2F ON d exact -4 (mass 3,007, base 3,013 is -6) and T2F OFF mass +2 (484 vs 482). `mtr2b` = score9 of b1d87df61 on T2F reads ON 3,007 / OFF 484: identical to mtr2, so those two cells are master's (hds1), not mtr2's. Every other cell: d mass +0, d exact +0 (T2 .. T2X, T2P, T2R, T2N, T2O, T2M, T2L, T2J, T2I).
- Evidence: `.integration/evidence/score9/{mtr2,mtr2b,mtr2c}/`, `.integration/evidence/mtr2/score9-mtr2-totals-vs-rec11b.md`.

### Census 0..199, both scenes (HEAD 19ed0bebf, vs `rec11/census/{on,off}-3a65dc15d`)

`LSD194_CENSUS_JOBS=2`, output `.integration/evidence/mtr2/census/` (tree copies deleted). ON: eventsDigest + error identical 200 / 200, 0 type-sequence changes, 63,866 commands, 0 changed battles, byte-identical shards 2 / 2; soundDigest changed on 0 seeds. OFF: identical 200 / 200, 62,468 commands, 0 changed, soundDigest changed on 0 seeds (no seed in 0..199 reaches Bubble or Mud Sport through Metronome).

### Tests

- Pins re-counted after reading Received (each in the adapter commits): `liveStatusImplementedCount` (implementedCount 242, outsideCatalogueLiveBodies MOVE_MUD_SPORT, `docs/animation-integration-live-status.json`), `factoryAnimationInventory`, `shp116ShadowPunchTiming`, `land97IdleLeadRows` + `helpers/land97LeadAges`, `audioProbeFixtures` (four new fixtures), `tools/integration/fixtures/issue142-shadow-rows.json` (+4 rows, b85d2e25f, `liveShadowRows` was the failing test).
- Importer set of all 42 changed files (`importers.sh run <42 files>`, 996 test files in 40 batches of 25): all 40 batches PASS after two repairs (`dl4AnimAssets` after 19ed0bebf, `liveShadowRows` after b85d2e25f; both re-run green; batches 0-18 ran before those two commits and touch neither file). `animationBoundaryRatchet` 3 / 3, `battleSoundTable.ts --check` (tools/bundle) current, `mvs1CalledMoveSounds` + `audioProbeFixtures` green, `npm run typecheck` rc 0, `npm run test:smoke` 8 files / 448 tests, `npm run test:gate` 361 files / 2,851 tests (HEAD b85d2e25f). No full `npm test` / build (forbidden by the brief).

### METRONOME-reachable moves that still lack a live adapter (from data)

`liveMoveAnimationDurationCaseMissing` (the engine's own "no adapter" test) over ids 1..354 minus the 18 moves of `sMovesForbiddenToCopy`: 336 reachable, **56 without a live adapter** (`.integration/evidence/mtr2/metronome-no-adapter.json`). Of the 264 reachable moves in the Factory rental catalogue (level50 + open-only) none lacks one; all 56 are outside the catalogue (reachable only by being called): POUND 1, SCRATCH 10, CUT 15, WING_ATTACK 17, VINE_WHIP 22, JUMP_KICK 26, HORN_ATTACK 30, FURY_ATTACK 31, TACKLE 33, POISON_STING 40, GROWL 45, MIST 54, STRENGTH 70, POISON_POWDER 77, STRING_SHOT 81, THUNDER_SHOCK 84, MEDITATE 96, RAGE 99, TELEPORT 100, BIDE 117, MIRROR_MOVE 119, BONE_CLUB 125, WATERFALL 127, SKULL_BASH 130, CONSTRICT 132, KINESIS 134, POISON_GAS 139, LEECH_LIFE 141, SPLASH 150, SHARPEN 159, CONVERSION 160, MIND_READER 170, AEROBLAST 177, POWDER_SNOW 181, LOCK_ON 199, SACRED_FIRE 221, VITAL_THROW 233, MORNING_SUN 234, TWISTER 239, NATURE_POWER 267, CHARGE 268, ASSIST 274, IMPRISON 286, ARM_THRUST 292, CAMOUFLAGE 293, SLACK_OFF 303, BLAST_BURN 307, HYDRO_CANNON 308, WEATHER_BALL 311, BULLET_SEED 331, ICICLE_SPEAR 333, FRENZY_PLANT 338, VOLT_TACKLE 344, WATER_SPORT 346, DOOM_DESIRE 353, PSYCHO_BOOST 354. (Some, like Leech Life and Transform, have script-driven sound paths of their own; the list is adapters, not SEs.)

### Left

- Morning Sun 234 (T2E 9801 d90, 5 rows: SE 228 x4, SE 179 x1): needs the adapter and a change to its gated, empty sound-table variant (extractor / table work, out of scope).
- Bide 117 set-up turn (T2E 9801 d110, 2 rows: SE 152 x2): a two-turn first-turn body (`choosetwoturnanim BideSetUp`); sits next to rls1's two-turn release head, so not started.
- These two are the 7 remaining T2E ON missing rows.

PAPERCUT: `tools/test/importers.sh --changed REF` run from `workspace/` of a worktree gets repo-root-relative paths (`workspace/src/...`) from `git diff --name-only`, treats all of them as deleted and silently lists 798 test files instead of 996; `--relative` (or listing the files by hand) is the fix. About 25 minutes were spent on the wrong set.
PAPERCUT: `.integration` is missing in a new worktree (it must be symlinked by hand), and `score9 --table` / `final.log` still do not name the missing rows (the 40-row map was derived by hand from the cmp rows).
PAPERCUT: `rec11b`, named in the brief as master's engine, is a WORKTREE snapshot whose srcTree differs from master's by the hds1 commits; `score9.sh` has no check that a `--base` snapshot equals a given tree, so the comparison needs a second score9 of master on the changed corpora.
PAPERCUT: `src/assets/gen/anim-asset-moves.json` is hand edited per move (the generator needs recordings), and `dl4AnimAssets` only flags a wrong `byMove` entry in the importer run, not in a move's own test.
PAPERCUT: `tools/compare/poisonFangProbe.py` hardcodes the sprite template names per move id (one `if MOVE_ID == ...` per adapter) and returns an empty window instead of an error when the template is missing.
PAPERCUT: harness commands that import `liveMoveAnimation.ts` through plain node/tsx are moved to the background after 120 s; `npx vitest run` with a log under `.integration/evidence/` and an explicit `timeout` parameter is the working form.

## rls1

Step rls1 (t2f1 lead 3: the two-turn second-turn release head, `BattleScript_HitFromAtkAnimation+0x1`; Solar Beam 254 / Dig 251 / Fly 93). Base master `ffef6f46c` (engine e059cef81 + rcp11 a / rcp11 b / rcp12 a). Commits: `3022174fd` (rule), `288afa65f` (Focus Punch slots add no wait, Fly / Dig labs), `207e99de0` (Scene ON only).

**Rule (one): the player's locked two-turn release waits for the foe's AI move choice.** C: with the player's action forced (no menu), `HandleTurnActionSelectionState` runs the foe's `ChooseMoveOrAction_Singles`, whose scripts reach `Cmd_if_can_faint` (battle_ai_script_commands.c:1743-1786: `AI_CalcDmg` + `TypeCalc` for every foe move with power >= 2; Mirror Coat / Counter have power 1 and skip it). That CPU time is whole frames on the critical path (controller exec flag ex2, c0 4 -> 5). ROM dwell: 1 / 1 / 2 / 5 / 8 rows for 0..4 such moves (3n - 4). The fixed locked handoff already stands for two of them, so `lockedHandoffFoeAiChoiceDelta` (battleResolutionPresentation.ts, summed into `handoffFrames` in factoryRoundBattleOrchestrator.ts) adds 3 rows per damaging move beyond two (0 / 3 / 6 for 2 / 3 / 4). A locked foe (MULTIPLETURNS / RECHARGE) runs no AI; a Focus Punch slot counts for nothing (three ROM Focus Punch labs, hic7-fpbounce-on and fpl2-focuspunch-forced-{,leftovers-}on, show no dwell; a mixed set is not labbed); Scene OFF is exempt (below). Mklab: `tools/integration/rls1/mklab.py` -> `tools/battle-lab/rls1-chg-p{1g3,2g2,3g1}-*`, `rls1-semi-{fly,dig}-*` (foe movesets over `dig1-player-harden`).

**Labs (ROM, Scene ON, `labCompare.sh --match-damage`), before -> after.** sth1-chg-psychic (4 damaging): first print -7 -> 0, mass 30 -> 10. sth1-psb-psychic: first print -12 -> -5, mass 75 -> 34. rls1-chg-p3g1 (3 damaging): -6 -> -3, mass 19 -> 7. rls1-semi-fly (player Fly, Psychic x4): mass 108 -> 24. rls1-semi-dig (player Dig): mass 96 -> 24. Unchanged (<= 2 damaging): sth1-chg-growl, p1g3, p2g2, mcfail. Focus Punch labs: with the rule applied to Focus Punch slots hic7-fpbounce-on moved +6 (SE mass 39 -> 759 in `lab4b`); with the guard they are back on their pins (`hic7MissedItemHeal` passes). Scene OFF labs (not landed): sth1-chg-psychic-off mass 24 -> 4, sth1-psb-psychic-off 197 -> 177.

**Corpus windows re-read engine-only on the existing ROM captures** (`.integration/evidence/rls1/win/`). T2G 7808 d11 ON (Solar Beam): SE 201 -6 -> 0 (exact). T2Q 8490 d0 (Solar Beam): SE 201 -8 -> -5 ON, SE 13 -8 -> -5 OFF (OFF not landed). T2Q 4333 d27 (Fly): still +15 (SE 135, not this rule). No ROM script capture was available locally for T2M 3375, T2I 412 ON, T2J 3431 d15, T2N 7298, T2J 9065, T2I 2704; those are judged only through score9.

**Corpora (score9 `rls1`, snapshot of `288afa65f`, vs `rec11a`, whose src equals the base; ON and OFF both with the rule).** 0 missing / 0 extra in every cell. ON mass: T2J 2,689 -> 2,549 (-140, +16 exact), T2I 2,253 -> 2,099 (-154, +9), T2G 3,312 -> 3,265 (-47, +5), T2Q 2,033 -> 2,015 (-18); worse: T2X 515 -> 586 (+71, -5 exact), T2F 3,039 -> 3,087 (+48, -21), T2S 980 -> 1,022 (+42, -12), T2R +12, T2M +11, T2L +9; T2, T2Y/Z/W/V/U/T/P/N/O +0. ON tuning total (T2P + T2N .. T2F, no T2H) 31,523 -> 31,357 (-166); OFF 5,219 -> 5,312 (+93). Full table: `.integration/evidence/score9/rls1/totals.md`. OFF with the rule was worse in net (+93 over the tuning sum: T2M +58, T2X +28, T2S +22, T2R +9, T2L +9 against T2G -21, T2Q -12, T2I -12), so **OFF is exempted** (`207e99de0`, `hitMarker & NO_ANIMATIONS`): the ROM corpus driver presses A every 17 frames, which absorbs part of the wait that the press-free OFF labs show (the dig3 / dig4 A-press-phase confound). OFF cells re-scored in `rls1b` on the final commit `207e99de0` (OFF only, `--base rec11a`): **every OFF cell equals rec11a (+0 mass, +0 exact), 0 missing / 0 extra, OFF tuning total 5,219 = base** (`.integration/evidence/score9/rls1b/totals.md`); ON cells are the `rls1` run (the ON path is byte-identical between `288afa65f` and `207e99de0`).

**Why ON cells got worse (hypothesis only, not confirmed).** The per-window `idDeltas` (rls1 vs rec11a) show the hurt windows moving by +3 rows from (1 -> 4) or (0 -> 3): windows whose engine row was already at or after the ROM row before the rule, so the 3 added rows overshoot. The winners are windows at -17 .. -6 (T2J / T2I Dig strikes, T2G Solar Beam). The suspected cause is the A-press-phase confound (the ROM corpus driver presses A every 17 frames; the labs press nothing), but no lab reproduces a late window, so no discriminator was found and the rule is not narrowed further. The corpus score9 cells keep no ROM script rows, so a hurt window needs a fresh ROM probe to inspect.

**Census** 0..199 vs `census-final/{on,off}-e059cef81` on `207e99de0` (`.integration/evidence/rls1/census/`): eventsDigest + error identical 200 / 200 ON and OFF, type-sequence changes 0; sound digest changed ON seeds 28 29 32 72 78 132 149 163 179, OFF seed 83 only (the base's own rcp12 change; OFF byte-identical shards 1 / 2).

**Tests.** `tests/rls1LockedReleaseFoeAiChoice.test.ts` (5: rows by moveset incl. Focus Punch / OFF / Mirror Coat / locked foe; sth1-chg-psychic-on release print 547 and SE 201 / 13 within 1 of ROM 620 / 817; Fly / Dig labs SE 135 / 141 within 2 of ROM 415 / 591; OFF keeps 570; growl keeps command 532); each fails without its part (the Focus Punch guard by `hic7MissedItemHeal`). The final commit was not re-run through the importer set (only the OFF exemption changed since the green `288afa65f` run). Passing: randomRoundSoak* (9 files, 120 tests), sub157SceneOffSubstitute, iu120RowsMirror, animation/liveFaithfulTimingAdapters, sa125StatusAnimationCommand, land97IdleLeadRows, liveShadowRows, playableContactAnimationLifecycle; importer set of the two changed src files (396 files, 16 batches) green on `288afa65f`; `npm run typecheck` clean and `npm run test:gate` 361 files / 2,851 tests green on `207e99de0`.

**Left.** (1) The ON worsening above (T2X / T2F / T2S, +161): the discriminator for windows that already carry the wait. (2) Foe-first first print after a locked-player boundary, Scene ON (sth1-psb-growl-on -6; ROM has a u=7 script run between `EffectAttackDown+0` and the glyph the engine's lead-0 message lacks): no C mechanism. (3) The OFF residual (sth1-psb-psychic-off ~177 mass; OFF corpora contradict the OFF labs). (4) T2Q 8490 d0 keeps a -5 residual (a foe Mirror Coat turn precedes the release). (5) The +11 (T2I 2704 d5) and +15 (T2Q 4333 d27, Fly) windows: not analysed. (6) Mixed Focus Punch + other movesets are not labbed.

PAPERCUT: the shell guard blocks `rm -rf $VAR/*/tree`, so the census tree-cleanup recipe needs literal paths.
PAPERCUT: `lsd194Census.sh` / `importers.sh` runs exceed the 600 s tool cap and need several resumes; one score9 on both scenes takes about 56 min.
PAPERCUT: score9 corpus cells keep no ROM script rows, so a hurt window cannot be inspected without a fresh ROM probe.

## rls2

Step rls2 (side lane, base rls1 `552dfa8d3`; S11 sound timing, ISSUES #219): explain or narrow rls1's locked-release foe AI-choice wait. Commits: `a9a408ccb` (a: the wait needs AI scripts), `bad00d779` (b: Scene OFF shares the rule). Evidence `.integration/evidence/rls2/` (`winsplit.py`: per corpus / seed / decision segment mass of two score9 runs; `winsplit-on.tsv` / `winsplit-off.tsv` = rls1 vs rec11a, `winsplit-rls2.tsv` = rls2 vs rec11a; ROM probes `an-t2j*/`), score9 `.integration/evidence/score9/rls2`.

**Helped / hurt split (score9 rls1 vs rec11a, every window whose mass moved).** ON: 29 windows. Hurt: T2F 72 d1 +3 / d14 +66, T2J 4456 d11 +25, T2J 9065 d16 +2, T2L 9462 d8 +9, T2M 3528 d13 +16, T2M 7996 d15 +12, T2R 1333 d24 +12, T2S 237 d9 / d11 / d17 / d20 (+7 / +17 / +9 / +16), T2X 1328 d4 +12, T2X 4037 d30 / d34 / d38 (+25 / +22 / +12). Helped: T2I 412 d14 -154, T2J 4456 d15 -131 / d3 -15 / d7 -15, T2G 7808 d11 -41, T2Q 8490 d0 -18, T2F 9241 d14 -15, T2M 7996 d7 -15, T2G 6737 d3 -6, T2J 9065 d24 -6, T2F 72 d10 -6, T2S 237 d15 -7, T2M 7996 d19 -2. OFF (rls1's first run had the rule in both scenes): 28 windows, the same seeds.

**Cause: the hurt windows are challenge 0 / 1 battles, which run no AI script.** Every hurt window except T2J 4456 d11 is in a battle whose setup has `challengeNum` 0 or 1 (T2F 72, T2J 9065, T2L 9462, T2M 3528 / 7996, T2R 1333, T2S 237, T2X 1328 / 4037). `ChooseMoveOrAction_Singles` (battle_ai_script_commands.c:396-411) runs one script per set bit of `aiFlags`, and a Factory battle takes them from `GetAiScriptsInBattleFactory` (battle_factory.c:889-911): 0 below challenge 2 (and in the Tent), AI_SCRIPT_CHECK_BAD_MOVE for 2 / 3, all three from 4. With no script there is no `get_how_powerful_move_is` / `if_can_faint`, so no `AI_CalcDmg` and no wait; the engine was already exact there (offsets 0 / +1 before, +3 / +4 with the rule). The helped challenge 0 / 1 windows (T2F 72 d10, T2J 9065 d24, T2M 7996 d7 / d19, T2S 237 d15) were luck (an unrelated -3 there) and return to their rec11a values. The rls1 labs all run challenge 2 (mask 1), so they still need the wait. Not the cause: the A-press cadence, the trigger (every firing was a real Dig / Dive / Solar Beam release), the foe's moveset.

**Final rule.** `lockedHandoffFoeAiChoiceDelta(playerLockedMove, foe, aiScriptMask)`: 3 rows per damaging foe move beyond two (rls1), 0 when the source mask is 0. The orchestrator passes `selectFactoryAiMask` of the battle's challenge (win streak + battle index, trainer id: the same input as `submitLiveFactoryAiDecision`). Staged labs keep win streak 0 for the kernel AI policy, so `labBackedStage` (b4mEngine path) passes the ROM lab's `challengeNum` through the presentation-only config field `stagedAiScriptChallengeNum`, read by nothing else. Writing the lab's challenge into `factoryWinStreak` instead moved 33 pinned lab tests through the scored AI's RNG / rule-R path, which is out of scope here (Left 3). **Both scenes.** The AI does not depend on the scene. With the gate, the OFF rls1 windows behind the exemption (T2M +58, T2X +28, T2S +22 ...) are all challenge 0 / 1, and the OFF challenge >= 2 windows sum -41, so rls1's OFF exemption (`207e99de0`) is dropped.

**Score9 `rls2` (commit `bad00d779`, `--base rec11a`).** 0 missing / 0 extra in every cell. ON: T2J 2,689 -> 2,553 (-136, +16 exact), T2I 2,253 -> 2,099 (-154, +9), T2G 3,312 -> 3,265 (-47, +5), T2Q 2,033 -> 2,015 (-18), T2F 3,039 -> 3,024 (-15); every other ON cell +0 (T2X, T2S, T2R, T2M, T2L are back to rec11a). OFF: T2G 501 -> 480 (-21), T2Q 248 -> 236 (-12), T2I 324 -> 312 (-12), T2J 574 -> 575 (+1, +3 exact), T2F 488 -> 491 (+3); the rest +0. Tuning sum (T2P + T2N .. T2F, no T2H): ON 31,523 -> 31,153 (-370; rls1 -166), OFF 5,219 -> 5,178 (-41; rls1 +0 with the exemption). Table: `.integration/evidence/score9/rls2/totals.md`.

**Windows still worse than rec11a, with ROM rows** (`winsplit-rls2.tsv`; fresh probes, current engine):
- ON T2J 4456 d11 (+25; challenge 2, foe Signal Beam / Thunderbolt / Ice Punch / Tail Glow, asleep through the charge turn). `an-t2j/p/on/4456-d11.cmp.txt`: Leftovers End2 tail ends at ROM 644 / 646, the foe goes first and wakes up (`MoveUsedWokeUp+0x0` ROM 666, engine 667; rec11a 664 = -2). The wait at the head is real. The foe's Thunderbolt then misses the digger and the engine drifts +2 on its own (`PrintMoveMissed` print 759 -> 761, `MoveMissed` 823 -> 825, the strike's used print 934 -> 936), so SE 141 lands on 995 vs ROM 992 (+3) and the berry rows land +2. In rec11a the -2 head hid that +2. It is the same foe and pattern as d7, which the rule improves (152 rows -3 -> 0).
- OFF T2J 4456 d3 (+9: rows 13 / 28 / 16 at +2 -> +5). `an-t2j-off/p/off/4456-d3.cmp.txt`: the Leftovers tail ends at ROM 555; the foe's AI dwell is visible as ex2 with `gCurrentMove` 306 (Crush Claw, i.e. AI_CalcDmg) on 562-564; the foe-first Sandstorm print starts at 572, engine 578. The OFF handoff after a Leftovers End2 tail into a foe-first status move was already about +2..3 rows long in rec11a, and the real wait stacks on that. ON, the same window goes -3 -> 0.
- OFF T2J 4456 d7 (+3: row 12, +6 -> +9). `an-t2j-off7/p/off/4456-d7.cmp.txt`: the tail ends at ROM 513, AI dwell ex2 `gCurrentMove` 85 (Thunderbolt) on 519-523, woke-up print 535, engine 544. The OFF woke-up head after a Leftovers tail was already +6 in rec11a.
- OFF T2F 9241 d14 (+3): three rows from -1 to +2, inside D4 noise.

**Labs** (rls1's labs; the b4mEngine path now uses each lab's challenge, so all of them run mask 1). ON is unchanged from rls1: sth1-chg-psychic-on release print 539 + 8 and SE 201 / 13 within 1 of ROM 620 / 817; rls1-semi-fly / -dig strike SE within 2 of ROM 415 / 591; sth1-chg-growl-on command 532. OFF: sth1-chg-psychic-off hit SE 13 moves 570 -> 576 (ROM 575). These are the pinned rows in `tests/rls1LockedReleaseFoeAiChoice.test.ts`; no labCompare mass re-run.

**Census** 0..199 on `bad00d779` vs `census-final/{on,off}-e059cef81` (`.integration/evidence/rls2/census/`): eventsDigest + error identical 200 / 200 in ON and OFF, type-sequence changes 0. Sound digest changed: ON seeds 28 29 32 78 132 149 163 (rls1 also had 72 and 179), OFF 28 29 78 83 132 149 163.

**Tests.** `tests/rls1LockedReleaseFoeAiChoice.test.ts` (6): the rows by moveset, plus the mask-0 case, which fails without the gate; challenge 2 labs ON; sth1-chg-psychic-off within 1 of ROM 575 (fails with the exemption, which gives 570). The 30 b4mEngine-backed test files pass (121 tests). The importer set of the three changed files (`importers.sh run` on battleResolutionPresentation.ts, factoryRoundBattleOrchestrator.ts, tools/compare/appTrace.ts: 849 files, `.integration/evidence/rls2/importers/`): all 43 batches pass. `npm run test:gate`: 361 files / 2,851 tests pass. `npm run typecheck` is clean.

**Left.** (1) The OFF handoff after a Leftovers End2 tail into a foe-first head (T2J 4456 OFF d3 +2, d7 +6 before rls2): its own rule, needs an OFF lab. (2) The +2 drift in the foe-woke-up-then-missed-the-digger path, ON (T2J 4456 d11). (3) Staged labs run the kernel AI at win streak 0 while the ROM lab runs its `challengeNum`. Using the real challenge moves 33 lab pins (AI RNG / rule R) and needs its own step. (4) rls1 Left (2) .. (6) still stand, except the OFF residual, which this step answers.

PAPERCUT: `importers.sh run` over the three files is 849 test files (43 batches, about 100 s each under load), which takes several 600 s tool slices.

## etk1

Step etk1 (ts lane, main tree; S11 sound timing, ISSUES #219; base master `1fff08352`, rls2 and mtr2 merged beside it). Leads from t2e1's Scene ON ranking: (A) Leech Seed drain SE 180, (B) item-heal `BattleScript_ItemHealHP_Ret` SE 152, (C) Earthquake SE 234. Commits (one per rule): `bde522020` (C), `35f900ef0` (A1), `b240ea920` (`mkleech.py`, labs only), `d47d9d0aa` (typecheck: an unused set dropped), `e6efaf0d2` (A1 refinement). Evidence `.integration/evidence/etk1/` (scratch labs in `scratch-labs/`, `census/`, `t2u2865/`). T2H was never scored or probed.

| rule | mechanism | ROM lab (before -> after) |
|---|---|---|
| C `bde522020` | a turn that opens with `STRINGID_PKMNLOAFING` (Truant) holds the loafing print like an immobilised head: `LOAFING_HEAD_SCRIPT`, `turnOpensWithLoafingPrint` / `...Hold`, `STRINGID_PKMNLOAFING` in `UNPRINTED_BODY_HEAD_MESSAGES` | etk1-tru-1 / etk1-trs-1 ON: SE 234 -7 / -8 -> 0, SE 13 -2 / -3 -> 0; OFF hit SE 13 exact |
| A1 `35f900ef0` | a Wish heal behind ANY move's last print + MoveEnd (not only ButItFailed / recoil) takes the recoil shape's +4 ON command rows; Scene OFF's held-item hold gets +9 (`WISH_HEAL_AFTER_MESSAGE_OFF_ROWS`; the failed-print shape keeps +14) | etk1-wsf-38-on: heal print -3 -> +1, SE 180 -3 -> +1 (turn 2) / +0 (turn 3), SUMMARY mass 42 -> 22; etk1-wsf-38-off: SUMMARY mass 0, print mass 22 -> 5 (Wish print -9 -> 0). 11 other wish labs (lst2 / lst3 / ibl1 ...) unchanged |
| A1 refinement `e6efaf0d2` | the +4 is skipped when the message is a hit's trap print (`BattleScript_MoveEffectWrap` right after the hit's `hp-change`) | corpus: T2U 2865 SE 155 / 170 +2 -> +6 under `35f900ef0` -> +2 again (first WISH_HEAL command 205 -> 201) |

The refinement came out of score9: T2U ON +12 (seed 2865, three events x +4: the foe's Bind Wrap print then the player's Wish heal, the ROM keeps the 201-row command there). The score9 below is the snapshot of `b240ea920` (C + A1, before the refinement); a second score9 was not run (one per step). Seed 2865 was re-replayed on the refined engine: its decision frames are back to hds1's (decision 9 menu 6827).

**Tier-1 tests.** `tests/etk1aTruantLoafHead.test.ts` (3: the four ROM labs in both scenes, fails without the loaf hold), `tests/etk1bWishHealAfterMessage.test.ts` (lab etk1-wsf-38-on print / SE 140 / 179 / 180 rows, fails without A1), `tests/etk1cWishHealAfterHitTrapPrint.test.ts` (T2U 2865 setup replay: the first WISH_HEAL command is 201, 205 without the refinement; fixture `tests/fixtures/etk1-t2u-2865-wrap-wish-setup.json`). Labs: `tools/battle-lab/etk1-{tru-1,trs-1,wsf-38}-{on,off}.json`, generator `tools/integration/etk1/{mklabs,mkleech}.py` (Truant, Leech Seed, Wish, Ancient Power kinds).

**Checks.** Named tests: `randomRoundSoak*` (11 files) 137 passed; `sub157SceneOffSubstitute`, `iu120RowsMirror`, `liveFaithfulTimingAdapters`, `sa125StatusAnimationCommand` 57 passed; `land97IdleLeadRows` + `liveShadowRows` + `playableContactAnimationLifecycle` 99 passed (run through vitest). Importer set of `src/engine/battleResolutionPresentation.ts` (856 files, 35 batches, `importers.sh run --retry-failed --timeout 520`) PASS on `35f900ef0`; not re-run for the refinement (it only narrows A1, the named tests, the gate and the etk1 tests ran after it). `npm run typecheck` 0, `npm run test:gate` 361 files / 2,851 tests passed (both after `e6efaf0d2`). Census 0..199 on `b240ea920` (explicit tree-ish): eventsDigest + error identical 200 / 200 in ON and OFF, type-sequence changes 0; sound digest changed on seeds 41 46 58 68 100 106 111 113 148 192 in each scene (191 battles identical / 9 changed commands: ON 63,866, OFF 62,468 commands). The refinement is a duration narrowing and was not re-censused.

**Score9 `etk1` (snapshot `b240ea920`, `--base hds1`).** 0 missing / 0 extra in every cell except T2E ON's 40 Metronome rows. Mass (cell base -> etk1): ON T2O 3,174 -> 3,034 (-140), T2E 5,871 -> 5,415 (-456), T2J 2,689 -> 2,617 (-72), T2G 3,178 -> 3,142 (-36), T2W 997 -> 963 (-34), T2N 2,772 -> 2,760 (-12), T2F 3,007 -> 2,995 (-12), T2M 2,681 -> 2,675 (-6), **T2U 358 -> 370 (+12, explained above, fixed by `e6efaf0d2`)**; OFF T2E 884 -> 860 (-24), T2J 574 -> 560 (-14), T2M 423 -> 414 (-9), T2G 501 -> 494 (-7), T2W 121 -> 118 (-3); every other cell +0. Tuning sums (no T2H, incl. T2P..T2E): ON 36,999 -> 36,243 (-756), OFF 6,035 -> 5,978 (-57).

**Left.**
- (A2) The weather tick -> Leftovers heal -> Leech Seed drain +3 chain (6 windows, about 190 mass): the labs `rnl` / `rnq` / `rnm` are relatively exact but the corpus heal-to-SE gap is 374 against 369 in the labs (exec flag ex1 vs ex2 unresolved), so no rule.
- (A3) T2N 3143 d26 (AlreadyHasSubstitute, one window).
- (B) All of the `BattleScript_ItemHealHP_Ret+0x7` SE 152 lead: T2E 6774 d15 / d24 / d25 (-9 / -8 / -10: an Ancient Power all-stats secondary with two of five stats already clamped, then Leftovers), d33 (Attract predecessor, -4), d27 / d29 (Curse, -2 / -3), T2F 3979 d3, T2J 823 d6, T2N 7298 d1 / 3937 d13, T2Q 4333 d26. Lab apl-2 with all five stats rising is already exact (~111-112 rows print -> SE 152), so the corpus gap is the clamped stat blocks; the foe's clamped state cannot be staged (random foe AI, no matching seed, no lab field for stat stages or a forced secondary proc).
- (C) T2M 4963 d6 and T2J 591 d1; the Truant labs are NOSEED (damage not matched), so only relative gaps are evidence.
- OFF: the Leech drain print after a Wish heal print is +5 (lst2-wish-off, wsf-off); lst3-wishrec-off -11 / -6.
- Hit-then-Wrap-print Wish heal: ROM lab not built (the exclusion rests on the T2U 2865 corpus window only).

PAPERCUT: `lsd194Census.sh` resolves HEAD at call time, so merges by other workers mid-run give mixed census arms; pass explicit `<commit>:on <commit>:off` tree-ishes.
PAPERCUT: `importers.sh run` over a 856-file importer set needs about 50 min in one foreground call chain (the harness moved it to the background at 600 s).
PAPERCUT: lab foes pick moves with the random AI and no field pins the foe's move or stat stages or forces a secondary-effect proc, so clamped-stat and multi-move shapes have no deterministic lab.
PAPERCUT: moving `tools/battle-lab/etk1-*.json` to a scratch dir also swept tracked etk1 labs (restore with `git ls-files -d tools/battle-lab | xargs git checkout --`).

## pzw1 (ts lane worker, Scene OFF first: the second animation after a Wish cast's Pausex20; ISSUES #219)
Base `92582b20f`. t2e1's largest OFF leads were one family: the OFF "second animation" after a `Pausex20` pair (`HitFromAtkAnimation > Pausex20 > HitFromAtkAnimation`; Scene OFF sets HITMARKER_NO_ANIMATIONS, so `Cmd_attackanimation` (battle_script_commands.c:1743) runs `BattleScript_Pausex20` and returns). Windows split by what precedes the pair: (1) Wish cast (`BattleScript_EffectWish`: attackcanceler, attackstring, ppreduce, trywish, attackanimation, waitanimation, MoveEnd) followed by an action head print; (2) the semi-invulnerable second-turn release heads (sth1's documented Left, about 12 windows, mixed sign: not retried); (3) one-off shapes (no common rule).

**Rule 1 (`a8e201744`).** `sceneOffNoHitPauseFrames` (src/engine/battleResolutionPresentation.ts): after the Wish cast's MoveEnd sprite-visibility receipt the next action's head print only got the cast's Pausex20 gap when it was a USEDMOVE, a weather tick or a Leech Seed tick. The in-love head (`BattleScript_MoveUsedIsInLove`) and the confusion-ends head (`MoveUsedIsConfusedNoMore`, STRINGID_PKMNHEALEDCONFUSION) are the same C mechanism (a pre-move head after the cast's Pausex20), so they take the USEDMOVE rows (`WISH_CAST_NEXT_HEAD_PRINTS`). Not a per-species / per-seed constant.

**Labs** (`tools/integration/pzw1/mklabs.py` generates `tools/battle-lab/pzw1-*.json` from hbt1-inlove-foe-off; kept: wishlove-hd, wishconf, both scenes; ROM prints exact after): pzw1-wishlove-hd-off head print -49 -> 0 (ROM 1231), SE 239 -48 -> +1 (ROM 1402); pzw1-wishconf-off (engine seed 2) head print -49 -> 0 (ROM 1231). Same shape in the corpus: T2E 9801 d13 / d21 (-50), d18 / d27 (-48). Controls: pzw1-*-on, USEDMOVE / weather / seed-tick heads after a Wish cast and the Wish tests unchanged; the rule is in the OFF-only function, so the ON windows are untouched (score9 ON +0 in every corpus, T2E ON included; pzw1-wishlove-hd-on / wishconf-on labCompare ON runs: prints / SE offsets are the pre-existing ones).
**Test** `tests/pzw1WishCastNextHeadOff.test.ts` (fails without the rule).
**score9 `pzw1` vs `pzw1base` (`92582b20f`)**: T2E OFF mass 860 -> 666 (-194, exact +2, 0 missing / 0 extra); every other corpus and scene +0 (T2H not scored). **Census** 0..199 on `a8e201744` vs `92582b20f` (explicit tree-ishes, `.integration/evidence/pzw1/census`): eventsDigest + error identical 200 / 200 in ON and OFF, sound digest unchanged (0 seeds), 0 changed commands. typecheck 0, `test:gate` 361 files / 2,851 tests passed, Wish tests (8 files) passed. Importer set of `battleResolutionPresentation.ts` (856 files, 35 batches) PASS on `a8e201744`.

**Left.**
- The wake-up head after a Wish cast (`BattleScript_MoveUsedWokeUp`, lab pzw1-wishslp-off print -49): the engine's head message is preceded by a `set-battler-status-data` event after the MoveEnd receipt, so the existing guard returns null. Skipping that event did not move the row (the lab diverges on RNG afterwards), no ROM-matching lab, so no rule.
- Paralysis / sleep / frozen / flinch heads after a Wish cast: no ROM lab shows them (the pzw1-wishpar foe never printed a head), so the set stays at in-love and confusion-ends.
- WishButFullHp lab rows (pzw1-wishpar / wishslp / wishconf, +17 / -4 / -18) are RNG-desynced labs, not evidence.
- The semi-invulnerable release heads (sth1) and the one-off OFF windows stay Left.

PAPERCUT: `importers.sh run` without `--out DIR` starts a new run dir every call, so a harness-terminated call never resumes; pass a fixed `--out` and run it detached.
PAPERCUT: `importers.sh` needs `bash` (`sh` fails on `set -o pipefail`).
PAPERCUT: `git stash -q push FILE` is a usage error (put `push` first); a failed stash silently makes a before/after lab compare use the same code.
PAPERCUT: lab RNG: the ROM lab keeps its `seed`, the engine uses ENGINE_RNG_SEED, so Water Pulse / Attract labs desync (a `b4mEngine` test needs the seed spelled out, `--match-damage` found none up to 600 for the wp labs).

## mtr3: live Scene ON adapters for the last two METRONOME-called moves of T2E (Morning Sun 234, Bide 117 set-up turn)

Step: S11, Scene ON first. Presentation only: no battle rule, damage, RNG or event-order change. Base: master 74806f724. Code commits: e4601497c (Bide set-up adapter), 85e9058dd (Bide SEs, script-start clock for 117, labs `mvs1-bide-{player,opp}-on`), 37aa2beab (Morning Sun adapter), 0e75b7d12 (Morning Sun SEs, table variant ungated, labs `mvs1-morningsun-{player,opp}-on`), e4d872af5 (typecheck cast in the Morning Sun adapter test). Each adapter commit is the mtr2 / egb1 / bnr1 exception: the move's own script SEs come out only through the live adapter (msp2's reverted no-adapter static path stays out).

### The 7 missing T2E ON sound rows, mapped

| decision | called move | missing rows | ROM SEs | after mtr3 |
|---|---|---:|---|---|
| T2E 9801 d90 | Morning Sun 234 | 5 | SE 228 x4 (ROM 425 / 464 / 504 / 544), SE 179 x1 (621) | 0 |
| T2E 9801 d110 | Bide 117 (set-up turn) | 2 | SE 152 x2 (563, 572) | 0 |

### Adapters

- **Bide 117, set-up turn** (`choosetwoturnanim BideSetUp`; 64-row body): dense framebuffer proof, both orientations, twice fresh: 64 / 64 rows at 0 px. The unleash turn is NOT adapted.
- **Morning Sun 234** (`src/animation/morningSun.ts`, `assets/morning-sun.json`, 258 rows): BG1 light beam (four passes of 40 logic frames, the four ROM lag rows 8 / 9 / 166 / 167 modelled), palette blend to white, fifteen AnimGreenStar parents with two children each, HealingEffect blue stars from row 205. Faithful-random bucket: the 15 star x offsets are Random2 words from the presentation host (`outsideCatalogueFaithfulRandomBodies.MOVE_MORNING_SUN`, faithfulRandomCount 14). Dense proof, both orientations, twice fresh: 258 / 258 rows at 0 px (`tools/integration/fixtures/mtr3-morningsun-live-receipt.json`).
- **Sound**: `tools/extract/extract-anim-sound-timing.ts` now resolves move 234's gate (the beam task's four same-song restarts are bounded and, for the last three, exact, so the `waitsound` resolves); table variant `6 / 45 / 85 / 125: SE 228, 202: SE 179`, gated 0. `SOUND_EXTRA_LAG_ROWS[234] = -2` and `SCRIPT_START_CLOCK_MOVE_IDS` gains 117 make the direct labs exact (ROM 444 / 483 / 523 / 563 / 640 for Morning Sun). `battle-sounds.json` regenerated (`battleSoundTable.ts --check` current).
- Claim class: exact for the proved windows, not whole-playable arbitrary-history exactness.

### score9 (all 21 default corpora, both scenes; T2H not scored)

- **T2E ON: missing 7 -> 0, extra 0 in every cell.** T2E ON exact 6,377 (unchanged), offset 1,957 -> 1,964, mass 3,348 -> 3,362 (+14: the seven rows now exist and sit at an offset instead of being missing, see Left). T2E OFF unchanged (1,074 / 244 / 0 / 0, mass 860). Base for T2E: `mtr3base`. `mtr3e` = score9 of 0e75b7d12 (T2E only).
- All-corpora run `mtr3` (snapshot HEAD = 0e75b7d12, srcTree `e3888f03a8d8`, the same src tree as the later e4d872af5) vs `--base final-74806f724`: **every other cell is +0 mass / +0 exact in both scenes**; the tuning-corpora totals are ON 79,710 exact / 20,755 offset / 0 missing / 0 extra, mass 33,820 vs 33,806 (+14, T2E only); OFF 15,704 / 2,770 / 0 / 0, mass 5,937 (+0).
- Evidence: `.integration/evidence/score9/{mtr3base,mtr3e,mtr3}/`, `.integration/evidence/score9/mtr3/totals.md`.

### Census 0..199, both scenes (0e75b7d12 vs 74806f724)

`.integration/evidence/mtr3/census/` (tree copies deleted). ON: eventsDigest + error identical 200 / 200, 0 changed battles, 63,866 commands; OFF: identical 200 / 200, 62,468 commands, 0 changed; soundDigest changed on 0 seeds in both.

### Tests

- Pins re-counted after reading Received: `liveStatusImplementedCount`, `factoryAnimationInventory`, `shp116ShadowPunchTiming` (`[236, 14, 27]`), `land97IdleLeadRows` + `helpers/land97LeadAges` (`[234, 1]`), `audioProbeFixtures` (four new fixtures), `liveRandom2R1MoveAdapters`, plus the new `morningSun.test.ts`, `liveMorningSunAdapter.test.ts` and the `mvs1CalledMoveSounds` table and lab tests.
- Importer set of all 53 changed files (`importers.ts run <53 files> --retry-failed --timeout 520`, 1,009 test files in 41 batches of 25): all 41 batches PASS (batch 21 needed a second resumed run; it passed in 471 s). `animationBoundaryRatchet` 3 / 3.
- `npm run test:gate` on e4d872af5: 361 files / 2,851 tests pass. `npm run typecheck`: the only error left is `src/engine/battleResolutionPresentation.ts(6030,7) TS6133 'WISH_HEAL_AFTER_RECOIL_PRINT_LABELS' is declared but never read`, present in master 74806f724 (file untouched by mtr3, introduced by etk1 / lst3); mtr3's own TS2352 in `liveMorningSunAdapter.test.ts` is fixed in e4d872af5.
- Tested code: commit e4d872af57dd, src tree `e3888f03a8d8` (identical to 0e75b7d12's).

### Left

- Bide 117 **unleash turn** is not adapted.
- The Metronome-route residual: in T2E the engine's Morning Sun rows (with the lab-exact -2) and Bide's SE 152 rows sit at -2 vs ROM (offset +7 in T2E ON) although the direct labs are frame-exact; lead to check: `calledMoveUsedPrintAfterMetronomeLeadRows` / `METRONOME_TO_CALLED_PRINT_BASE_ROWS` in `battleResolutionPresentation.ts`.
- The METRONOME-reachable moves without a live adapter listed in mtr2 (56, all outside the Factory catalogue; Morning Sun and the Bide set-up turn no longer count among the T2E gaps; not re-counted here).

PAPERCUT: `src/engine/battleResolutionPresentation.ts` has an unused `WISH_HEAL_AFTER_RECOIL_PRINT_LABELS`, so `npm run typecheck` fails on master 74806f724 (TS6133).
PAPERCUT: the Morning Sun direct lab needs a damaged user (`OTHER_LEVELS = {"morningsun": 51}` in `mvs1Labs.py`), and its clock differs from the T2E Metronome route by 2 rows.
PAPERCUT: `ANIM_SOUND_BLOCKERS_BY_MOVE` lists only unmodelled-lifetime blockers, not `waitsound` gates, so the reason a variant stays gated has to be read from the extractor.
PAPERCUT: the importer set over 53 files is 1,009 test files (41 batches) and needs several 600 s tool slices; `importers --changed` from a worktree needs `--relative`.

## mix3 (ts lane worker, 2026-12-08): weather-tick residual, White Herb +5, Bide set-up next action; 4 rules, Scene ON / OFF presentation timing only

Base `15e685e36`. Commits: `5532ab63f` (player charge-print hold -> locked strike turn lead; narrowed by `e7deaf409`), `aafca6b8a` (Heal Bell tail before the end-turn Hail tick), `4829de614` (White Herb after a stat-drop move's own print; Scene OFF half removed again by `cf4bf79ec`), `d5b29c54c` (Scene ON action after Bide's set-up turn). All four are scene-independent source mechanisms in the existing lead chains except the Bide one (ON only; the OFF direct lab was already within +-1).

### Rules, ROM labs, before -> after (`labCompare.sh --match-damage`, mass = sum of |ENG - ROM| rows)

| Rule | Lead | Source mechanism | Labs | Before -> after |
|---|---|---|---|---|
| Dig charge then Hail tick (`5532ab63f`, `e7deaf409`) | 9: T2O 4669 d4 (+3) | the charge print's 3-row after-action hold (`CHARGE_TURN_PLAYER_AFTER_ACTION_HOLD_ROWS`) belongs to the locked strike turn's lead, not before `BattleScript_DamagingWeatherContinues` | mix3-dighail-plr-on, -plr-ss-on (+ foe, OFF) | mass 47 -> 14, 56 -> 14 (tick row exact; the strike turn keeps -1, D4) |
| Heal Bell then end-turn Hail tick (`aafca6b8a`) | 9: T2E 4180 d3 (-3) | `HEAL_BELL_TAIL_ROWS` = 4 (hbt1) also precedes the end-turn weather tick | mix3-healbellhail-on / -off | ON 48 -> 0, OFF 8 -> 0 |
| White Herb after `BattleScript_StatDownPrintString` (`4829de614`) | 3: T2I 8561 d3, T2E 7662 d5 (+5) | `WhiteHerbRet` runs 6 rows (not 5) after the drop print; Scene OFF early rows 6 (`heldItemAfterStatDropPrintOffEarlyRows`) | mix3-herb-tw-foe-on/off, mix3-herb-tw-plr-on/off | ON foe 25 -> 0, ON plr 30 -> 0 (Scene OFF labs foe 6 -> 0, plr 18 -> 0 at `4829de614`, then reverted, see score9) |
| Bide set-up turn, next action (`d5b29c54c`) | 2: Metronome-route residual | the action after Bide's set-up turn opens 16 rows after the animation (ON) | mix3-bide-direct-on, mtr1-s439-on (Metronome route, ROM seed 439) | print mass 56 -> 2 (direct), 43 -> 2 (route); the lab's SE 152 was already exact (243 / 252) |

Tier-1 tests: `tests/mix3PlayerChargeTick.test.ts`, `mix3HealBellTick.test.ts`, `mix3StatDownWhiteHerb.test.ts`, `mix3BideNextAction.test.ts` (each pins the lead and its ROM row and fails without its rule). Labs built by `tools/integration/mix3/mklabs.py` (`tools/battle-lab/mix3-*.json`, `mtr1-s439-on.json`).

`e7deaf409`: the census of `d5b29c54c` found seed 14 (ON, a message hold -3): the hold-skip fired when the Hail tick was followed by an in-segment next action (no next segment to receive the 3 rows). `nextMessageIsDamagingWeatherTick` now requires no later USEDMOVE message in the events, i.e. the tick ends the segment. Seed 14 is identical to base afterwards.

### score9 (all 21 default corpora, both scenes, T2H not scored): `mix3` on `e7deaf409` vs `--base base-15e685e36`

0 missing / 0 extra in every cell. Scene ON mass (all rest +0): T2E 3,362 -> 3,293 (-69), T2O -33, T2V -25, T2X -8, T2I -5, T2J -2; tuning total ON 33,808 -> 33,666 (-142, exact +~42). Scene OFF: T2E 666 -> 662 (-4, Heal Bell tail); **T2I OFF 312 -> 330 (+18) is the only worse cell**: seed 8561 alone (the cited T2I 8561 d3 window): the Scene OFF White Herb early-rows (6) moved the herb's print AND every row after it by -6 (SE 14 / cry 124 / SE 16 at engine 2544 / 2788 / 2854, ROM 2575 / 2819 / 2885, offset -25 -> -31) while the ROM's following rows do not move; the OFF labs only compare the print, so they did not show it. Narrowed in `cf4bf79ec`: the OFF branch for StatDownPrintString + WhiteHerbRet is removed (the function returns 0 again as on base, so T2I OFF is back to the base code path; re-scored on `cef40cfe0` (run `mix3b`, `--corpora t2i`, OFF): T2I OFF 1,028 / 174 / 0 / 0, mass 312 vs base 312, +0, 0 missing / 0 extra). The Scene ON half stays (ON T2I -5, T2E -69 incl. the Bide rule).

Evidence: `.integration/evidence/score9/mix3/` (snapshot `e7deaf409`, srcTree `e2e782d3b1d3f6f32ad2f56d1788af79dbca88a9`), `.integration/evidence/mix3/`.

### Census 0..199, both scenes, final `cf4bf79ec` vs `15e685e36`

`.integration/evidence/mix3/census/` (tree copies deleted). ON: eventsDigest + error identical 200 / 200, 0 changed battles, 63,866 commands; OFF: identical 200 / 200, 62,468 commands, 0 changed; soundDigest changed on 0 seeds in both. (The earlier run at `d5b29c54c` found ON seed 14 -3; fixed by `e7deaf409`.)

### Tests

- Named set (randomRoundSoak*, sub157, iu120, liveFaithfulTimingAdapters, sa125, land97IdleLeadRows, liveShadowRows, playableContactAnimationLifecycle + the four mix3 tests): 20 files / 302 tests pass on `e7deaf409`; the four mix3 tests + bsr3* + wbh1 re-run green on `cf4bf79ec` (20 tests).
- Importer set `importers.sh run --changed 15e685e36` (319 files, 13 batches of 25): all PASS on `e7deaf409`; no trajectory pin needed re-pinning.
- `npm run typecheck` clean (rc 0, the TS6133 papercut is gone); `npm run test:gate` 361 files / 2,851 tests pass; `npm run test:smoke` 8 files / 448 tests pass.

### Left

- T2J 4456 d5 (sleep icon then the Sandstorm tick: lab reproduces print -2 / tick -3; suspect `STATUS_ANIMATION_ADDED_ROWS.SLP`, not safely changeable) and T2L 1489 d13 (confusion head then the foe's Dig charge: no lab).
- Scene OFF White Herb after a stat-drop print: print is +6 in the labs but the rows after the herb must not move; needs a lab that records the next action (the herb's own hold is 6 longer, not shorter) before any OFF rule.
- T2I 1185 d19 (not separately verified), the Morning Sun route -2 (no ROM seed calling 234 in ~140 seeds scanned), Bubble / Mud Sport in T2E (no route labs), the Bide unleash turn and the remaining BideStoringEnergy +2 / +1, and Scene OFF for the Bide rule (direct lab within +-1).

PAPERCUT: `importers.sh run` over 319 files needs ~25 min; the tool's 600 s foreground limit moves it to the background (the run continues, resumable with `--retry-failed`).
PAPERCUT: `rst197CensusDelta.py` and `lsd194Census.sh` need the `<dir>/<scene>-<commit>` layout spelled out; no `--help` text names it.
PAPERCUT: the lab comparator only checks the lab's own rows, so a rule that shifts the rows after a lab's last event (the OFF herb) is invisible until score9; a `--tail` check would catch it.

## cnf9

Step cnf9 (side lane, base `74806f724`; S11 sound timing, ISSUES #219): the confusion-head family of t2e1's Scene ON ranking, (A) `BattleScript_MoveUsedIsConfused+0xc` SE 176 and (B) `BattleScript_ThrashConfuses+0x7` SE 176. Presentation / sound timing only; battle rules, damage and RNG untouched. Evidence `.integration/evidence/cnf9/` (`mklabs.py` in `tools/integration/cnf9/` generates the labs; runs r1..r17, `census/`, `importers.log`, `gate.log`).

**Rules (one commit each).**
1. `9a11bb46b` (B): ThrashConfuses' SE gate after the turn's weather tick is the tick's own rows, not the rcp2 hit-tail 8: RAIN_CONTINUES 5 (the engine's rain command ends 5 rows before the ROM's next exec row, lst3), SUN_CONTINUES 0. Labs cnf9-wfo-1-on / cnf9-wfo-3-on (rain) relative +3 -> exact, cnf9-wfs-1-on (sun) +8 -> exact. Corpus windows T2M 6261 d4 (+3) and 7921 d15 (+4).
2. `db146c6f8` (B): a decision window opened by the forced send-in (`BattleScript_FaintedMonSendOutNew`) counts as cnf5's in-window faint, so the hit-tail 8 is dropped. Labs cnf9-snd-3-on / cnf9-snd-4-on +8 -> exact (SE 176 at ROM 2277). Corpus window T2M 4963 d16 (+9, 104 mass).
3. `143ab02ea` + `43c4cb8c3` (A): Confuse Ray's confusion message does not hold the script tail rows when the next action opens with a wake-up print (the wake-up print counts them itself; `wakeUpPrintExecution`). The first commit read `events[next]` past the end of the events and made seed 2 of the Scene OFF census lose 36 commands (a type-sequence change); `43c4cb8c3` guards `next < events.length`, census type-sequence changes 0. Lab cnf9-wok-1-on (engine seeds 5 / 8): mass 27 (every row +3) -> 0. Corpus windows T2M 7918 d31 (+3, 108 mass), T2J 5641 d3 / d11 (+3, 20 each).

**Tests (Tier 1, fail without the rule).** `tests/cnf9ThrashAfterWeatherTick.test.ts` (rules 1 and 2: seGate 5 / 0 and the status-animation start against the ROM rows of the labs), `tests/cnf9WokeUpAfterConfuseRay.test.ts` (rule 3: messages 1706 / 1796, SE 176 at 1887 .. 1957 on `b4mEngine cnf9-wok-1-on`, ENGINE_RNG_SEED=5). No trajectory pin changed.

**Census** 0..199 both scenes, base `74806f724` vs `43c4cb8c3` (`lsd194Census.sh`, `LSD194_CENSUS_JOBS=2`, `rst197CensusDelta.py --digest --sound`): eventsDigest + error identical 200 / 200 in ON and OFF, type-sequence changes 0. ON 3 battles change command timing (seeds 139 and 179: Foe Gloom Petal Dance -8 = rule 2; seed 158: Umbreon Confuse Ray -3 x2 = rule 3), OFF 1 (seed 158). Sound digest changed: ON 139 158 179, OFF 158.

**Other gates.** Importer set (`importers.sh run --changed 74806f724 --retry-failed --timeout 520`): 12 of 13 batches passed; batch 05 hit the 520 s cap and its 25 files pass in a 2-worker vitest run (506 tests). Named set (randomRoundSoak*, sub157SceneOffSubstitute, iu120RowsMirror, liveFaithfulTimingAdapters, sa125StatusAnimationCommand, land97IdleLeadRows / liveShadowRows / playableContactAnimationLifecycle, cnf5..cnf9): 23 files, 312 tests pass. `npm run test:gate`: 361 files / 2851 tests pass. `npm run typecheck`: one error, `WISH_HEAL_AFTER_RECOIL_PRINT_LABELS` declared but never read (battleResolutionPresentation.ts:6039), present at `74806f724` and not touched here.

**Left.**
- (A) T2F 1127 d10 (-9, 80 mass): the turn-opening confusion head on a Stun Spore turn. The engine's first message starts at commit 0, the ROM's print glyph at about commit + 9. The lab (cnf9-par-*, player confused using Stun Spore into a paralysed foe) never reproduced the ROM path: Confuse Ray's accuracy and the sleep / confusion counters diverge per RNG, so no ROM-matching lab: Left.
- (A) T2M 777 d5 (-3, after a faint with Thrash locked), T2E 2466 d22 (-6, Solar Beam second turn; cnf7's charge-turn carry), T2O 8960 d1 (-4, 28 mass): no lab.
- (B) T2M 7918 d7 (+4, `SideStatusWoreOff` before the Thrash animation): needs a Reflect setup lab. Weather-END shapes (SunlightFaded / RainStopped before ThrashConfuses) are not lab-proven.
- Side observation: ThrashConfuses after the other mon's stat-raise print is a consistent -1 in labs (snd labs at L42, seeds 1 / 3 / 4 / 6), no corpus window.

PAPERCUT: `importers.sh` has no `--relative` option (the step brief names it); run from `workspace/` it prints "not on disk" for every changed path and still lists the importers.
PAPERCUT: `lsd194Census.sh` / `importers.sh` / a both-scene score9 each exceed a 600 s tool slice; a one-line `--status` with a done-count would save polling.
PAPERCUT: `WISH_HEAL_AFTER_RECOIL_PRINT_LABELS` unused at base makes `npm run typecheck` fail on every branch.

## cnf10

Step cnf10 (side lane, base cnf9 `7eef82d0a`; S11 sound timing, ISSUES #219): explain T2G ON +34 (all in seed 7177) of score9 `cnf9` vs `final-74806f724`. Commit `b6942cbf0` (rule). Evidence `.integration/evidence/cnf10/` (`dbg/` engine replays of the windows, `census/`, `named.log`, `gate.log`, `typecheck.log`), score9 `.integration/evidence/score9/cnf10` (`totals-vs-cnf9.md`, `totals-vs-final-74806f724.md`).

**Cause: rule 2 (`db146c6f8`).** T2G 7177 d17 (engine 17677, ROM switch press 17626): Petal Dance faints the player's Girafarig, the forced send-in (Wobbuffet) runs, then the turn end runs the field's `ENDTURN_WISH` (battle_util.c:1323-1328, `BattleScript_WishButFullHp`: two prints, `waitmessage B_WAIT_TIME_LONG`, `end2`) before the battler's `ENDTURN_THRASH`. The window's events are send-out x5, Wish message x2, ThrashConfuses. cnf9's walk back from the animation reached the send-out label (no hp change in between) and dropped the hit-tail 8. ROM rows: ball open 17773 -> SE 176 18080 (307). Engine at base: 17824 -> 18133 (309, +2). cnf9: 18125 (301, -6). Every later row of the seed was 8 rows early. In T2M 4963 d16 (the lab-proven window) the send-out's `switchinanim` / `waitstate` (battle_scripts_1.s:2890-2897) is the event right before the animation.

**Narrowing.** `thrashConfusesAfterFaint`: the send-out counts as the faint only when it is the event right before the animation (`i === index - 1`). Another end-turn script in between, which ends on a print's `waitmessage`, keeps the 8. cnf5's in-window `faint-animation` walk is unchanged, and so are rules 1 and 3. The engine sound of 7177 is byte-identical to `final-74806f724`. T2M 4963 stays byte-identical to cnf9.

**Score9 `cnf10` (b6942cbf0, T2G / T2M / T2J, both scenes).** 0 missing / 0 extra in every cell. vs `cnf9`: T2G ON 3,129 -> 3,095 (-34), T2M ON 2,463 -> 2,473 (+10), every other cell +0. vs `final-74806f724`: T2G ON +0 / OFF +0, T2M ON -202 (+6 exact), T2M OFF -3 (+1), T2J ON -38 (+12), T2J OFF -6 (+2). The T2M +10 vs cnf9 is all T2M 7918 d7, the same shape as 7177 (send-in, `BattleScript_SideStatusWoreOff` print, ThrashConfuses). ROM ball 9884 -> SE 176 10058 (174). Base / cnf10 178 (+4), cnf9 170 (-4): cnf9 flipped the sign of an offset it had listed under Left, and cnf10 returns it to base. A print between the send-in and the animation wants about 6 (7177) and 4 (7918) rows, not 8 or 0. With no C source for that count, it is not fitted.

**Census** 0..199 both scenes, `b6942cbf0` vs cnf9's arms of `74806f724` and `43c4cb8c3` (the same commits, `.integration/evidence/cnf9/census/`; `delta.txt`). eventsDigest + error are identical 200 / 200 in ON and OFF, with 0 type-sequence changes. vs `74806f724`: sound digest changes in ON seeds 158 179 and OFF seed 158. vs `43c4cb8c3`: ON seed 139 only (one of cnf9's Petal Dance -8 battles, now back to base), OFF none.

**Tests.** `tests/cnf9ThrashAfterWeatherTick.test.ts` gains the cnf10 cases on `thrashConfusesAfterFaint` (now exported). The event shapes are T2M 4963 d16 (true) and T2G 7177 d17 (false; fails without the narrowing). The named set (randomRoundSoak*, sub157SceneOffSubstitute, iu120RowsMirror, sa125StatusAnimationCommand, cnf5..cnf9) has 19 files / 169 tests passing. `npm run test:gate`: 361 files / 2,851 tests pass. `npm run typecheck`: only the pre-existing `WISH_HEAL_AFTER_RECOIL_PRINT_LABELS` error.

**Left.** The ThrashConfuses lead after an end-turn print that follows a forced send-in (T2G 7177 d17 +2, T2M 7918 d7 +4): needs a lab with a Reflect / Wish end-turn print and a source count of the rows. cnf9's Left stands.

PAPERCUT: the step brief's census line names `43c4cb8c3` (cnf9's commit) as the new arm; the cnf10 arm is the rule commit, and the base arms were reused from cnf9's census of the same commits.

## mtr4: nine more Metronome-reachable live adapters plus their own script SEs

Nine of the 54 remaining no-adapter Metronome-reachable moves (the mtr2 list minus Morning Sun and Bide) got a live Scene ON adapter (dense framebuffer ROM-exact in both orientations, twice fresh, receipts `tools/integration/fixtures/mtr4-*-live-receipt.json`) and then their own script SEs through the live adapter only (each SE commit is the same exception; msp2's no-adapter static sound path stays out). Cheapest first, ranked by reuse:

| move | id | rows | reuse |
|---|---|---|---|
| Pound | 1 | Double Slap body | Double Slap reducer |
| Strength | 70 | Secret Power body | Secret Power reducer |
| Tackle | 33 | 42 | Double Slap hitsplat + ShakeMon behind a horizontal lunge |
| Cut | 15 | Aerial Ace slice + shake (shake first age 17) | Aerial Ace reducer |
| Bone Club | 125 | 10 idle lead rows | Bone Rush body + darkened-row palette blend |
| Horn Attack | 30 | Headbutt reducer + Horn Hit overlay (double-size attacker affine box) | Headbutt |
| Poison Sting | 40 | the staged reducer made live (needle matrix via `tangentMatrix`) | Twineedle/Poison Sting staged |
| Poison Powder | 77 | 190, 7 idle lead rows | Sleep Powder particle body on the poison_powder palette (`POISON_POWDER_PALETTE`, age + 4) |
| Jump Kick | 26 | 44, 10 idle lead rows | Hi Jump Kick foot and hitsplat behind a horizontal lunge + ShakeMon after contact |

Lead tables: `[26, 10]` and `[77, 7]` (plus Bone Club's 10) in `LIVE_MOVE_IDLE_LEAD_ROWS`, `tests/helpers/land97LeadAges.ts` and `tests/land97IdleLeadRows.test.ts` (length 52). `[77, 3]` in `SOUND_EXTRA_LAG_ROWS` (the generic SE clock was 3 rows early: engine 72 vs ROM 75). Direct sound labs `mvs1-<move>-{player,opp}-on` for all nine: ROM == engine on frame and pan (poisonpowder: SE_M_POISON_POWDER x6 at 75/85/96/107/118/129 player, 79/89/100/111/122/133 opp).

### Evidence

- Census 0..199, both scenes, explicit commits `15e685e36` vs `258c888ea` (`.integration/evidence/mtr4/census/`, tree copies deleted, `census-digest.txt`): ON eventsDigest + error identical 200 / 200, 0 changed battles, 63,866 commands; OFF identical 200 / 200, 62,468 commands, 0 changed; soundDigest changed 0 seeds in both scenes.
- score9 `mtr4 both` (snapshot id `b588e1947e40390f`, commit 258c888ea, no diff, 21 corpora, T2H held out) vs `--base base-15e685e36`: **0 missing / 0 extra in every cell, every cell +0 mass / +0 exact in both scenes** (all-tuning ON exact 79,710 / offset 20,755 / mass 33,808, OFF 15,706 / 2,768 / 5,743, all +0). No corpus reaches the nine moves. Totals: `.integration/evidence/score9/mtr4/totals.md`, `.integration/evidence/mtr4/score9-wait.txt`.
- Tests passed on c7965f240: `animationBoundaryRatchet`, `liveStatusImplementedCount`, `factoryAnimationInventory`, `shp116ShadowPunchTiming`, `land97IdleLeadRows` + helper, `audioProbeFixtures`, `liveRandom2R1MoveAdapters`, `liveShadowRows` (issue142-shadow-rows.json), `dl4AnimAssets`, `mvs1CalledMoveSounds`, `liveMtr4Adapters`. Re-pinned after reading Received: the three count pins (ordinals "ninth" and "tenth"), land97 length 49 -> 52, `liveShadowRows` coverage (shadow.py rows for each new id).
- `npm run typecheck` clean on c7965f240 (c7965f240 only removes an unused Tackle `mirror` local and adds a missing `SceneOnSleepPowderConfig` import; no behaviour change since the score9/census snapshot 258c888ea, src differs only in those two lines).
- NOT run before the cap: the importer set (`importers.sh run --changed 15e685e36`) and `npm run test:gate`.

### Left (45 of the 54, re-counted with `liveMoveAnimationDurationCaseMissing`)

10 Scratch, 17 Wing Attack, 22 Vine Whip, 31 Fury Attack, 45 Growl, 54 Mist, 81 String Shot, 84 Thunder Shock, 96 Meditate, 99 Rage, 100 Teleport, 119 Mirror Move, 127 Waterfall, 130 Skull Bash, 132 Constrict, 134 Kinesis, 139 Poison Gas, 141 Leech Life, 150 Splash, 159 Sharpen, 160 Conversion, 170 Mind Reader, 177 Aeroblast, 181 Powder Snow, 199 Lock-On, 221 Sacred Fire, 233 Vital Throw, 239 Twister, 267 Nature Power, 268 Charge, 274 Assist, 286 Imprison, 292 Arm Thrust, 293 Camouflage, 303 Slack Off, 307 Blast Burn, 308 Hydro Cannon, 311 Weather Ball, 331 Bullet Seed, 333 Icicle Spear, 338 Frenzy Plant, 344 Volt Tackle, 346 Water Sport, 353 Doom Desire, 354 Psycho Boost.

Judged too costly for the cap: Splash (3 hops of 38 rows, unclear y2/affine model), Vital Throw (Counter-like, 111 rows), Rage (damage-dependent shake), Growl (cries), Fury Attack and Wing Attack (turn-dependent two-turn anim choice), Thunder Shock.

PAPERCUT: `liveShadowRows` requires every live id to be covered even for idle-lead moves, so `shadow.py`-style rows must be added for each new adapter; the failure does not say so.
PAPERCUT: the debug scripts under `.integration` fail with a symlink realpath ENOENT, so they must live under `tools/integration/`.
PAPERCUT: `npm run typecheck` caught two errors that the vitest pins did not (an unused local and a missing type import), so run typecheck before freezing the snapshot for score9.
PAPERCUT: Pound going live broke the iu120UniversalRows "no live adapter: Pound" control; it was repointed to Mimic 102.
PAPERCUT: score9 `both` starts the ON and OFF queues side by side, which does not fit well with a 2-ROM-job cap, and the full 21-corpus run outlasts the remaining cap if started with under an hour left.

## fx1: post-freeze triage of the 12 tests mtr4 broke (a2de8c112)

Method: ROM probes via `tools/integration/labCompare.sh` (oracle :8012; evidence `.integration/evidence/fx1/lc*`) on the current tree and on a throwaway worktree of `fc582f720` (the commit before the mtr4 merge, same ROM captures via `--rom-from`). Every nine-move body is ROM-exact in its own rows in these labs: Tackle SE 139 +0 on every turn, hit SE 13 -1 (the generic -1), Pound SE 134 +0. What changed is the rows AROUND those bodies.

| test | class | evidence |
|---|---|---|
| apx210 (unscripted no-adapter control) | A, fixed | `req(1)` Pound -> Mimic 102 (still no duration case, no script body: `other:no-adapter-unscripted`) |
| apx217 (transformed body without a case) | A, fixed | same repoint, `req(102, 0)` |
| aud242a agility-player | improved, re-pinned | the later Tackle SE `391:139:-63` the test listed as ROM-only (declined body never emitted) is now emitted on exactly the ROM row; `romOnly` dropped |
| fkt1 x4 (kols / kotoxic / kosand / fnt2-hit) | improved, re-pinned | labCompare, ROM vs engine SE 16 / faint box: kols 939 / 958 vs now 933 / 952 (was 920 / 939), kotoxic 907 / 926 vs 899 / 918 (was 886 / 905), kosand 1144 / 1163 vs 1136 / 1155 (was 1123 / 1142), fnt2-hit-lv50-on 319 / 336 vs 318 / 328 (was 305 / 315). The foe's Tackle is +13 rows; "SE 16 -> box 19 = ROM" still holds. Mass: kols 243 -> 87, fnt2-hit 28 -> 2. Residual -6 / -8 / -8 / box -8 is the missing hit tail (see B2) |
| ont193 / trn178 / trn181 (Rest, synthetic route) | improved, re-pinned | the route's foe Tackle is live (+13): Rest anchorEnd -14 -> -1, anchorStart -22 -> -9. The "-14 = bars 15 rows vs the ROM lab's 8" attribution in the old comments was mostly the missing Tackle rows (13); only -1 is left |
| ttb1 "after a placeholder body (Tackle)" | **B1, test left failing** | see below |
| aud242p revenge-player (4 rows) | **B2, test left failing** | see below |

### B1: ttb1 (ttf1-solarbeam-slowfoe-tackle-on), residual grew 5 -> 8 rows

ROM SE 201 1288 / SE 13 1485. Engine before mtr4 1283 / 1481 (-5 / -4); now 1296 / 1494 (+8 / +9); the test pins 1283 / 1481. Rows: Tackle SE 139 1096 +0, SE 13 1125 vs 1124 (-1), then the foe's Solar Beam used print ROM 1211 vs ENG 1220 (+9). The span SE 13 -> next print is ROM 86, ENG 96, and it was 96 before mtr4 too (1111 -> 1207): the engine's 10-row excess is the press lead (`twoTurnSecondPrintLead`, `src/engine/battleResolutionPresentation.ts:5260`) that is still added because `previousActionBodyIsPlaceholder` (:5090) answers true for Tackle: `bodyLeadRuleApplies(33)` is false (`BODY_LEAD_RULE`, :4965, has none of the nine ids). The lead was cover for the placeholder's 14 missing rows; with the body's rows present it double counts. ROM-exact would drop the lead for Tackle (bht1 class: KC / Slash residual 0 / -2 / -3) -> ~1286. DAMAGE line of this lab differs (ROM -19 / ENG -20 on the first hit, no engine seed 0..63 matches), so this lab is an approximate timing witness only.

### B2: aud242p revenge-player, the named +13 is now +8

ROM SE 152 / 193 / 123 / 141 at 195 / 270 / 287 / 297; engine 187 / 262 / 279 / 289 (was ROM - 13; the test pins ROM - 13 and gets ROM - 8). labCompare (damage same, 2 hp changes): the foe's Pound is ROM-exact (print 32, SE 134 69, SE 13 97 vs 98), then the player's used print ROM 160 vs ENG 152 (-8): everything after is a constant -8 (SE 14 335 / 327, faint SE 16 580 / 572). So the hit-to-next-action hold after Pound's live body is 8 rows short: the nine moves are in no `*_SHAPE_A_MOVE_IDS` set (hit tail `6 - pre - post`, `liveMoveHitTailRows`; Pound's `pre` is 0), the same -8 as fkt1's Tackle -> end-turn print gap. The old test comment ("the 13 is the opponent's Pound body") was 5 rows right and 8 rows wrong.

Next run: register the nine ids in the shape-a (and BODY_LEAD_RULE) tables with their lead / hit-tail rows, then re-check ttb1 (expect ~1286 / 1485), aud242p revenge (delta 0), fkt1 residuals (-6 / -8 -> 0). Until then B1 / B2 keep failing on master.

**mtr4 REVERTED from master (supervisor, 2026-12-09 02:45):** fx1 found two real divergences (ttb1: the second-turn print after a now-live Tackle +8 / +9 vs the ROM, was -5 / -4; aud242p revenge-player: the next used print after a live Pound -8) because the nine ids are in neither `BODY_LEAD_RULE` nor the shape-a hit-tail tables. The engine was frozen, so mtr4 (and fx1's re-pins) left master; the adapters + fx1's diagnosis are kept on branch `carry/mtr4-fx1` (tip `051391b1b`) for the next run: register the nine ids in those tables, re-check ttb1 / revenge-player / the fkt1 residuals, then merge. fx1's apx210 / apx217 control repoint (Pound -> Mimic 102) stays on master (valid either way).

## t2d1 (2026-12-09, integration lane, base `a2de8c112`, engine src == `a2de8c112`'s): T2D, a tenth fresh 28-seed tuning corpus; T2D totals on the frozen engine; ranked T2D + T2E + T2F + T2G + T2I + T2J + T2L + T2M + T2N + T2O + T2Q

**Engine:** frozen. `git diff a2de8c112 -- src` is empty; no `src/` or `tests/` change. T2H stays held out (never drawn from, scored, ranked or probed).

**Draw:** `tools/integration/t2d1/` is `tools/integration/t2e1/` re-keyed (`random.Random(20261219)`, t2e1->t2d1, T2E1->T2D1, T2E_DIR->T2D_DIR, an9 default corpus t2d; `drawSeeds.py` also skips the 28 T2E seeds; `excluded-candidates.txt` regenerated, 1,242 -> 1,893 seeds, one per line; `chunk.sh` busy threshold 5 -> 4 other ROM/mGBA jobs per the step's rule). A diff against t2e1 shows only that. Excluded: every seed of every corpora.tsv corpus (T2E-T2H included), the excluded candidates and the Brain seeds. 28/28 aligned in both scenes, identical ON and OFF lists (seed 8773 was rejected in both scenes at the 80,000-frame cap, kept under `corpus/rejected/`; a 29th ON-only seed 8519 sits in `corpus/spare/`):

`48 673 1221 1876 1925 2598 2648 2879 3251 3281 4034 4365 4670 5516 5544 6122 7048 7266 7340 7745 7899 8085 8165 8228 8829 8963 9234 9789`

Registered ONE line in `tools/integration/score9/corpora.tsv`: `t2d	t2d1/corpus	seeds	fresh` (`tests/score9CorpusRegistry.test.ts` + `score9Snapshot.test.ts` pass; the `--status` test is timing-flaky under load, passes on a re-run). Tools commit `188764b9066a81ac13edbc9807d7a2baa8c72b6f`, tree `62d5fad78b47b057228f32beba7eb543f5d9d041`. Corpus: `.integration/evidence/t2d1/corpus`.

### T2D totals (score9 `t2d1-t2d`, snapshot id `eb07cc3f47440e55`, srcTree `d69e703f63766c19f81da551a8f2ff2662f90ee5`)

| scene | aligned | exact | offset | missing | extra | mass |
|---|---:|---:|---:|---:|---:|---:|
| ON | 28/28 | 4,353 | 1,125 | **0** | 0 | 2,857 |
| OFF | 28/28 | 1,015 | 178 | 0 | 0 | 1,119 |

### Event parity: 0 missing, 0 extra (T2D and all ten other corpora of `final-a2de8c112`), ON and OFF

The 40 Metronome-called missing rows of T2E (t2e1) are gone (mtr2-mtr4 adapters). T2D has no parity gap, so nothing is mapped to moves.

### Per-corpus final mass (`final-a2de8c112`)

Base for the deltas is `final-e059cef81` (T2E / T2F: `t2e1-t2e` / `t2f1-t2f`). ON / OFF.

| corpus | ON | ON delta | OFF | OFF delta |
|---|---:|---|---:|---|
| T2D | 2,857 | (new) | 1,119 | (new) |
| T2E | 3,293 | -3,068 (vs 6,361) | 662 | -265 (vs 927) |
| T2F | 2,980 | -431 (vs 3,411) | 487 | -78 (vs 565) |
| T2G | 3,095 | -217 | 473 | -28 |
| T2I | 2,094 | -159 | 312 | -12 |
| T2J | 2,441 | -248 | 555 | -19 |
| T2L | 1,969 | -56 | 524 | +0 |
| T2M | 2,473 | -388 | 411 | -15 |
| T2N | 2,760 | -12 | 376 | +0 |
| T2O | 3,001 | -241 | 433 | +0 |
| T2Q | 1,950 | -83 | 178 | -104 |
| sum | 28,913 | | 5,530 | |

### Ranked leads (the eleven corpora)

**Method:** `an9.sh` per corpus on `final-a2de8c112` (about 120 new ROM probes, nice 10, two queues), `rank2.py --dump` (LANDING extended with the shapes landed today and the T2E recurrences of rcp11a / rcp11b), `firstrows2.py` for the FIRST changed ROM row per decision from the newest probe `cmp.txt` (carried offsets collapsed into their cause), `leads.py --by-cause`. Excluded as landed or recipe shapes: rcp11a / rcp11b, rcp12a / rcp12b1, rcp8, rfo2, metronome (431 ON), t2k27 (3,859 ON / 2,533 OFF). Kept ON 8,291 (unprobed 923 in 107 decisions), OFF 1,366 (unprobed 46 in 16). Evidence `.integration/evidence/t2d1/{rank2,firstrows,dump,leads}-{on,off}.txt`. Recurrence is out of the 11 corpora.

**Scene ON (kept 8,291)**

| # | mass | first changed ROM row | decisions (corpus seed dN, step in rows) | lab shape | recurs |
|---:|---:|---|---|---|---|
| 1 | 523 | SE197 rom139..143 `BattleScript_MoveUsedIsAsleep+0x8` | 13 decisions, steps -12..+8: T2Q 8373 d45/d46 (+6, 103 each), T2J 4456 d48/d49/d50 (67-91), d26 (18), T2L 4830 d2 / d10 / d27 / d39 (+4, 15 each; Brick Break, Hypnosis), T2L 2144 d19, T2M 2653 d13 | asleep head after a `NoMovesLeft` print is late by about 10 u; T2L 4830 d2 Brick Break and d10 Hypnosis are separate labbable asleep-head shapes (+4) | 5/11 (E, J, L, M, Q) |
| 2 | 499 | SE5 rom28/29 `BattleScript_NoMovesLeft+0x3` | T2G 7598 d71 (193) / d59 (113) / d65 (85), T2G 2265 d92 (108); +17 each | Struggle after PP runs out; no PP override, so no lab (nearest `hic7-strug-foe/plr`) | 1/11 (G); OFF twin T2M 3375 d44 / T2J 5641 d64 |
| 3 | 403 | SE152 `BattleScript_ItemHealHP_Ret+0x7` | 11 decisions: T2F 3979 d3 (97, +3), T2E 6774 d24 / d25 / d15 (80 / 60 / 36, -6), T2J 823 d6, T2N 7298 d1 / 3937 d13, T2F 530 d0, T2I 9371 d4, T2Q 4333 d26, T2J 4456 d20 | Leftovers / Sitrus heal after a clamped-stat secondary (etk1 B residual); nearest `apl-2`; a clamped foe cannot be staged | 6/11 (E, F, I, J, N, Q) |
| 4 | 285 | SE176 `BattleScript_MoveUsedIsConfused+0xc` | T2E 2466 d22 (93, -6), T2M 777 d5 (84, -3, Thrash), T2F 1127 d10 (80, -9), T2O 8960 d1 (28) | confusion head after a multi-turn move | 4/11 |
| 5 | 271 | SE159 rom630 `BattleScript_HitFromAtkAnimation+0x1`, -30 | T2D 673 d12 only (OFF -29, 56) | NEW: foe Mud Slap (mv189) after the player's Flatter (mv260) hit `BattleScript_OwnTempoPrevents`; the engine's Mud Slap animation SE is 30 rows early and the ability-prevent message runs earlier than the ROM's `OwnTempoPrevents+0x6` | 1/11 (D) |
| 6 | 250 | SE180 `BattleScript_LeechSeedTurnDrain+0x7` | T2N 3143 d26 (70, -7), T2E 4570 d7 / d13 / d18 / d24 (30-36, +3), T2L 8070 d15, T2I 4993 d5 | etk1 A2 residual (+3 weather -> Leftovers -> drain chain) | 4/11 |
| 7 | 210 | SE201 `HitFromAtkAnimation+0x1`, Solar Beam release | T2M 3375 d0 (166, -6), T2Q 8490 d0 (29, -8), T2F 3870 d7 (15) | rls1 / rls2 residual | 3/11 |
| 8 | 192 | SE197 Snore head | T2F 8794 d4 (144, -3), T2G 7943 d31 / d35 (24 each) | | 2/11 |
| 9 | 190 | SE168 Shadow Ball head | T2I 1732 d10 (141, +20), T2N 7298 d17 (49, -7) | | 2/11 |
| 10 | 189 | SE202 Petal Dance head | T2F 9241 d6, T2M 7918 d6, T2F 1127 d8, T2O 6299 d0 | | 3/11 |

Next in line, ON: FutureAttackAnimate+0x13 185 (T2D 7745 d5, 8829 d12 new, 3/11); StatUpAttackAnim 176 (T2D 8085 d25 +3, 4/11); Fly head 168 (T2D 48 d10 +15, T2Q 4333 d27); EffectRestoreHp 164; EffectToxic+0x50 160; MoveEffectParalysis 148; Dig head 143 (T2D 8085 d8 +13, probe has no changed row; T2D 7048 d13 first charge SE175 -10); WrapTurnDmg 130; Fissure 128 (T2E 4890 d5); Wrap head 127; Water Pulse head 126; PresentHealTarget 122; DamagingWeatherContinues 118.

**Scene OFF (kept 1,366)**

| # | mass | first changed ROM row | decisions | lab shape | recurs |
|---:|---:|---|---|---|---|
| 1 | 252 | SE13 `HitFromAtkAnimation+0x1`, generic head | 14 decisions, steps -13..+12: T2J 3431 d19 (87, -12), T2D 8085 d8 (36, +12), T2L 5096 d21 (30), T2J 4456 d3, ... | no common rule (steps -13..+12); split per move first | 9/11 (D, F, G, I, J, L, M, N, O) |
| 2 | 222 | SE14 head | T2D 673 d12 (56, -29; the same Mud Slap / Flatter / Own Tempo window as ON #5), T2F 5404 d29 / d21 (33 / 30), T2F 9241 d6 (32), T2F 72 d5 (27), T2Q 8490 d0 (20), T2I 8561 d3 (18) | player `[260 Flatter]` vs foe with Own Tempo (Slowpoke / Lickitung / Spinda) using Mud Slap (mv189), 2-3 turns, ON and OFF | 5/11 (D, F, I, M, Q) |
| 3 | 146 | SE239 `BattleScript_StatUp+0x7`, rcp11b residual | T2D 2598 d19 (81, -81; `BerryStatRaiseEnd2 > BerryStatRaiseDoStatUp > StatUp` after a Wish), T2D 7899 d4 (48, -48), T2E 7939 d35 (9), T2O 1739 d11, 9300 d7 | | 3/11 (D, E, O) |
| 4 | 125 | SE12 head | 14 decisions (T2M 7921 d14 -20, T2F 72 d13 -17, ...) | | 6/11 (F, G, L, M, N, O) |
| 5 | 118 | SE13 `BattleScript_DoSelfConfusionDmg+0x7` | T2D 2598 d11 (49, -49), T2L 4664 d11 (39, -10), T2E 2466 d22, T2L 1609 d4, T2E 3279 d7, T2D 8829 d25 | | 3/11 (D, E, L) |
| 6 | 117 | SE5 `NoMovesLeft+0x3` | T2M 3375 d44 (100, +17), T2J 5641 d64 | as ON #2 | 2/11 (J, M) |
| 7 | 49 | SE239 `StatUpPrintString+0x0` | T2O 4669 d9 (29), T2J 3431 d26 (16), T2N 3143 d27 (4) | | 3/11 |
| 8 | 44 | SE5 `FaintTarget+0xc` | T2L 1364 d12 (-16) | | 1/11 |
| 9 | 37 | SE239 `AllStatsUpAtk+0xa` | T2O 9106 d16 | | 1/11 |
| 10 | 36 | SE90 `DoTurnDmg+0xd` | T2L 9558 d11, T2G 8135 d3, T2M 777 d13, T2I 5146 d10, T2E 4570 d24 | | 5/11 |

### Finding outside the ranking: Memento self-faint (T2D 5544 d7)

The t2k27 exclusion class (faint chains) swallowed the largest single window of the eleven corpora. Chain `BattleScript_EffectMemento > AbilityNoStatLoss > EffectMementoTrySpAtk > EffectMementoTryFaint > FaintAttacker`: the foe's ability blocks the stat drop. ON: SE16 rom768 `FaintAttacker+0x7`, engine +69 late (faint cry window 334 plus party-summary 196, step -3; later rows SE5 `FaintedMonEnd` -5, `MoveEnd` -10). OFF: SE16 rom471, +101 (engine too slow after a Pausex20; 502 plus party-summary 108; later rows -25, -9). About 530 ON and 610 OFF in one decision, larger than any ranked lead. Lab shape: Memento (mv262) vs a foe whose ability blocks stat loss (Clear Body 29 / White Smoke 73). A candidate first lead for the next run.

### Which t2e1 leads still recur

Still present: the asleep head after a NoMovesLeft print (ON #1, 5/11, a residual after hds1 d); NoMovesLeft (ON #2, OFF #6); release head (ON #7 Solar Beam; Dig heads in next-in-line); `ItemHealHP_Ret` (ON #3, 6/11); Leech Seed (ON #6); confusion (ON #4); in-love and weather tick (next-in-line, 118); OFF Pausex20 SE13 head (OFF #1, 9/11, now generic; the -50 Wish form is landed by pzw1); OFF berry `StatUp` (OFF #3, the rcp11b residual). Landed and gone: Metronome missing rows, Earthquake behind a Truant loaf (etk1 C), the asleep head after a Focus Punch pre-pass (hds1 d), the OFF Wish second animation (T2E 9801, pzw1).

### Verification

`git diff a2de8c112 -- src` empty; `tests/score9CorpusRegistry.test.ts` + `tests/score9Snapshot.test.ts` pass (retry once for the load-flaky `--status` test). No `test:gate`, build, census or full `npm test`. `rank2.py` carries a LANDING fix (the sed re-key had turned the T2E keys of the rcp11 entries into `t2d`).

PAPERCUT: `chunk.sh` / `pq.sh` take over 120 s; the harness backgrounds a foreground call unless it is given `timeout: 600000`.
PAPERCUT: `an9.sh` / `anloop.sh` need about 4-6 min per corpus (11 corpora about 55 min in two loops) and need the `.integration` symlink in a worktree.
PAPERCUT: `anloop.sh` writes `.done` even when `an9.sh` fails (the pipe to `tail` hides the exit status).
PAPERCUT: a sed re-key of a tool directory corrupts the corpus-keyed LANDING entries in `rank2.py` (T2E -> T2D); check the diff.
PAPERCUT: the t2k27 exclusion in `rank2.py` hides large new shapes (the T2D Memento faint window, 530 ON / 610 OFF); list the biggest excluded windows in the dump header.
PAPERCUT: `firstrows2.py` hardcodes the main checkout's evidence path.
PAPERCUT: `score9Snapshot.test.ts` "--status" is timing-flaky under load (load average about 20).
PAPERCUT: `score9.sh` still reports missing rows without classes (carried from t2e1).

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

Two Metronome-only moves landed, each as an adapter commit plus a script-SE commit (the mtr6 precedent); the other five cheapest candidates (Leech Life, Poison Gas, Waterfall, Water Sport, Powder Snow, Twister) were dropped, not attempted: every one is a many-sprite, palette-blend or task-driven body (bubble pairs and drifting bubbles, snowballs, twister leaves, AbsorbEffect + HealingEffect) that needs its own multi-hour dense-window proof, and the two landed moves used the time before the gates had to start.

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
