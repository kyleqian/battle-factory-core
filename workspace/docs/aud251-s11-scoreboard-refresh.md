# aud251: S11 (audio) T2 scoreboard refresh (measurement + one controller fix)

Tested tree: `466ad7724` (tree `683edf05c`), oracles Battle Scene ON `:8012` / OFF `:8014`. Evidence (ignored dir): `.integration/evidence/aud251/` =
`chain/<seed>-<scene>.{req,setup,engine,drive,frozen,tl,cmp,snd}.json` (T2 runs), `chain/summary.log`, `scoreboard.{txt,json}` (first pass, no tail), `scoreboard4.{txt,json}` (final, with tail), `toprows.txt`, `tail/` (Part 2 ROM windows).
Baseline: `docs/aud248-s11-scoreboard.md` (tree `3bf10bbcf`, its Part 1 table). Since then: aud248 Part 2 (stat-change SE emitter), aud249 / aud250 (general
animation SEs), aud242h-l (move-SE lifetimes), cry2 (cry-task samples), psn2.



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

## rec10 - land the five READY post-freeze recipes (S11 sound timing, ISSUES #219; ts lane, both scenes; base master `597a46267`, engine src == `500c2a719`)

**Landed, one commit per recipe (src + test patch together), in this order:** (1) rfo2 `677731454` (Scene ON player Roar slide follows the foe target's x2), (2) rcp10 b `9f36b539f` (item-heal print after a semi-invulnerable charge turn), (3) rcp10 a `2e1623504` (Rain / Sun continues line after a faint-replacement Spikes hit), (4) cnf6 a `bdece8ebe` (confused foe's two-turn second turn: used print after the confusion head), (5) dgo1 A `56341c053` (Scene OFF foe Razor Wind miss at a digger: miss print at +u). dgo1 B / C not applied. Presentation / sound timing only: no battle-rule, damage, RNG or event-order change.
**Applicability.** `git apply --check` OK for (1)-(4) in order. (5) conflicts textually with (4) (both insert a function before `twoTurnSecondPrintLead`): ported by hand, the two edits are exactly the patch's hunks (`foeRazorWindMissPrintLeadSceneOff` after `twoTurnUsedPrintAfterConfusedHead`; the Scene OFF `return null` of `twoTurnSecondPrintLead` calls it); both functions kept; the test patch applied unchanged.

**score9** (`SCORE9_HELDOUT=t2q`, run `rec10` = snapshot of `56341c053`, srcTree `933970500b20`, `--base final-500c2a719`): 0 missing / 0 extra in all 36 cells, **no cell worse**. ON tuning incl. T2P..T2I (no T2Q): mass 24,883 -> **24,278 (-605)**, exact 58,676; OFF 4,055 -> **4,037 (-18)**. Moved cells: T2J ON 3,083 -> 2,709 (-374 = rcp10 b -272, cnf6 -96, rfo2 -6; exact +16), T2N ON 3,473 -> 3,282 (-191, rfo2), T2O ON -14, T2I ON -10, T2 / T2V / T2U ON -4 each, T2Q (held out) ON 2,967 -> 2,963 (-4, exact +4), T2Z / T2R ON -2 each; T2J OFF 592 -> 574 (-18, dgo1). Every other cell +0 (T2Q OFF 282, T2L / T2M ON +0). Matches the recipe docs' sums. T2H not scored (held out for the supervisor).
**Census** 0..199 (`lsd194Census.sh`, `LSD194_CENSUS_JOBS=2`, `.integration/evidence/rec10/census/{on,off}-56341c053`) vs `.integration/validation/sv-20261206/census-final/{on,off}-500c2a719` (`rst197CensusDelta.py --digest --sound`): **eventsDigest + error identical 200 / 200 in both scenes**, 0 type-sequence changes; soundDigest changed ON seeds 6, 12, 15, 28, 47, 83, 94, 110, 116, 136, 167, 171, 192, 198 (14: rfo2's 8 Roar battles, rcp10 b 6 / 28 / 83 / 110, rcp10 a 198, cnf6 94), OFF seed 198 (rcp10 a). The tree copies were deleted after.
**Labs before -> after** (`labCompare.sh --engine-seed N [--match-damage] --reuse-rom`, before = the base src on the same ROM captures; `.integration/evidence/rec10/lab-{before,after}-{A,B}`): `rfo1-tg16-on` (Pidgey lead) SE exact 4 / 5 -> **5 / 5**, prints 2 / 3 -> 3 / 3; `rfo1-tg19-on` (Rattata) exact 5 / 5 both; `rcp10-spikesrain-on` SE 24 / 25 -> **25 / 25**, print mass 16 -> 0; `rcp10-spikessun-on` the same; `rcp10-spikesrain-off` print mass 16 -> 2 (the known +1 glyph), SE 8 / 8 both; `rcp10-digheal-foe-on` print mass 15 -> 1; `hic7-bounce-plr-on` (seed 24) SE mass 170 -> 6, prints 104 -> 6; `cnf6-rw-s1-on` (seed 1) SE exact 26 -> 38 (mass 478 -> 4), prints 149 -> 1; `cnf6-dig-s1-on` (seed 1) SE mass 199 -> 10; `dig3-rwmiss-off` SE exact 0 / 3 -> **3 / 3** (mass 27 -> 0), prints mass 81 -> 0. All equal the recipe docs' numbers.
**Tests.** Each recipe commit: its own test file + `sub157SceneOffSubstitute`, `iu120RowsMirror`, `animation/liveFaithfulTimingAdapters` (+ `rfo2`'s `liveRoarWhirlwindMoveAdapters` / `tmr136TimingRemainders`, cnf6 / dgo1's `cnf4ConfusionEndedLockedHead`, `dig3DigStrikeFoeFirstLead`) green. Full stack: `tools/test/importers.sh run --changed 597a46267` **610 files / 25 batches PASS** (`.integration/evidence/rec10/importers`; includes `tests/animation/**`, `land97IdleLeadRows`, `liveShadowRows`, `playableContactAnimationLifecycle`), `tests/randomRoundSoak*` 9 files / 120 tests pass, `npm run typecheck` clean. No trajectory pin moved; `iu120Rows` mirror needed no change (the new constants are not in its tables).
**Left:** the Left lists of the four sections stand (cnf6's player / second-in-turn / OFF cases and T2M windows 777 d5 / 7918 d31; dgo1 B / C (d19 FS head after a Dig charge, d21 poison-tick handoff trim: needs a lab with a non-Poison foe); rcp10's turn-3 wake-up path; the +1 Spikes glyph in OFF); T2H and the next fresh corpus are the supervisor's.

## cnf7 (ts worker, 2026-12-07, base `99a9a4b45`; the confusion-head siblings of cnf6, ISSUES #219)

**Rules (two commits, both in `twoTurnSecondPrintLead`, `src/engine/battleResolutionPresentation.ts`; presentation / sound timing only, census eventsDigest identical):**
- **cnf7a `40022ed7f` (Scene ON):** the PLAYER's locked two-turn second turn behind an unhurt confusion head (Razor Wind / Dig / Fly / Solar Beam) takes the foe's cnf6 used-print leads: 5 rows after the confusion `status-animation`, 13 when the head runs invisible (Dig / Fly: no animation). The only change is dropping the `attacker === 1` condition of the cnf6 rule. Labs `cnf7-{rw,dig,fly,solar}-p1-on` (ROM seed 1, engine seed 10; built by `tools/integration/cnf7/mklab.py` from `chg2-razorwind-player-on`: foe Confuse Ray, player Growl + the move). Mass before -> after: Razor Wind 360 -> 17, Dig 127 -> 19, Fly 178 -> 15, Solar Beam 184 -> 72 (the rest is the known charge-turn carry, -6 / -9; the Fly "extra" rows are the engine reaching a 4th turn inside the fixed trace after the timeline shortened). Test `tests/cnf7PlayerLockedConfusedHead.test.ts`.
- **cnf7b `ea5a6bd6a` (Scene OFF):** the FOE's locked second turn behind an unhurt head (the cnf6 shape in OFF): the used print was 5 (Razor Wind) / 7 (Dig, Fly) rows early, every later row of the turn too; lead 5, +2 when the foe is semi-invulnerable (the same invisible-head split as ON's 5 / 13; state-keyed on `status3`, no move or seed constant). Labs `cnf7-{rw,dig,fly}-f1-s1-off` (`mkfoe.py`, ROM seed 1, engine seed 1; the foe moves first via the player's Vital Throw): used glyph ROM 1273 / 1275 / 1275 now exact; SE mass Razor Wind 10 -> 0, Dig 14 -> 0, Fly 0, print mass 13 / 17 -> 3 (the +1 head glyph). Test `tests/cnf7FoeLockedConfusedHeadOff.test.ts`. The player's OFF turn needs no rule (`cnf7-{rw,dig}-p1-s1-off`, engine seeds 7 / 9 / 11 / 13: SE exact 3 / 3, mass 0 for Dig, 2 for Razor Wind), so the OFF lead is foe-only.

**Measured, no rule:** second-in-turn (the confused head after another action's MoveEnd): player-second `cnf7-rw-p2-s2-on` (engine seed 4, mass 50) and `cnf7-dig-p2-s2-on` (engine seed 0, mass 25), foe-second `cnf7-dig-f2-s12-on` (engine seed 1, exact +-1, mass 17): only the uniform earlier carry, no residual of the head / used print; the transition after a MoveEnd already carries the ROM row.

**Census** (`lsd194Census.sh`, 0..199 both scenes, `.integration/evidence/cnf7/census/{on,off}-ea5a6bd6a` vs `rec10/census/*-56341c053`): eventsDigest + error identical 200 / 200 ON and OFF; sound digest changed ON seed 144, OFF seed 94 (one battle each, the rules firing).

**score9** (`SCORE9_HELDOUT=t2q`, `cnf7 both` at `ea5a6bd6a` vs `--base rec10`, `.integration/evidence/score9/cnf7`): 0 missing / 0 extra, every one of the 18 corpora x 2 scenes d mass +0 / d exact +0 (ON tuning 24,278 -> 24,278, OFF 4,037 -> 4,037, T2Q ON 2,963 / OFF 282 unchanged): neutral, the shapes are in no corpus window (the lab gains are lab-only, no corpus confirmation).

**Tests:** cnf7 files + `cnf6TwoTurnConfusedHead`, `cnf4ConfusionEndedLockedHead`, `sub157SceneOffSubstitute`, `iu120RowsMirror`, `animation/liveFaithfulTimingAdapters` green; importer set `tools/test/importers.sh run --changed 56341c053` **310 files / 13 batches PASS** (`.integration/evidence/cnf7/importers`); `tests/randomRoundSoak*` + `land97IdleLeadRows` + `liveShadowRows` + `playableContactAnimationLifecycle` + sub157 + iu120 14 files / 236 tests pass; `npm run typecheck` clean; `npm run test:gate` 361 files / 2851 tests pass. No trajectory pin moved. The full `npm test` / `npm run build` were not run (worker rule).

**Left (not lab-proven, no rule):**
- Sky Attack player lab (`cnf7-sky-p1-on`): the ROM capture had no hp change (unproven). Razor Wind foe-second `cnf7-rw-f2-*`: no engine seed matches the ROM's confusion roll (the confusion duration / hurt roll are engine-RNG rolls `--match-damage` does not align).
- The hurt head ("It hurt itself in its confusion!") into the next action and the plain unhurt head (normal move) around an end-turn script: not measured (no lab built; cre1 / cfa1 / sac1 already pin the unhurt used print exact).
- Thrash / Outrage / Petal Dance confusion after `SideStatusWoreOff` and the OFF +13 (cnf5 Left): OFF labs are not damage-aligned (NOSEED), unchanged.
- The Scene ON player head with a hurt roll cancels the locked move (no used print): not separately measured.

## t2g1 (2026-12-07, integration lane): T2G, a seventh fresh 28-seed tuning corpus; held-out swap (T2H is the held-out set, T2Q tuning); T2G totals on master's engine; ranked T2G + T2I + T2J + T2L + T2M + T2N + T2O + T2Q leads

Measurement and tools only (Battle Scene ON oracle :8012 and OFF :8014); `git diff 597a46267 -- src` is empty (engine `src` tree `1560dc916ee6c4c5be1194007b8d6f858754541a` = 500c2a719's). Tools in `tools/integration/t2g1/` (a re-keyed copy of `t2i1`; `diff -r` against t2i1 shows only the key `random.Random(20261216)`, `chunk.sh` taking a cutoff and a scene list (`chunk.sh CUT "on off"`), the `T2I` / `T2H` literal sets in `SKIP`, the regenerated `excluded-candidates.txt` (1,122 seeds), the `T2G_DIR` / `t2g1` paths, `an9.sh` / rank tools reading fresh + tune corpora from the registry, and the five-shape `LANDING` exclusions in `rank2.py`).

### T2G draw (`tools/integration/t2g1/chunk.sh`, `runq.sh`)
28 / 28 seeds on both scenes, zero rejects, identical ON / OFF lists (an extra OFF-only seed 9262 was moved to `corpus/rejected/`). Seeds: 1249 7200 9034 3356 8643 8135 7808 2594 4105 9905 8246 7598 5054 9420 6737 5145 536 9454 7065 7152 2265 2160 2417 5663 7177 3167 8953 7943. Excluded: every seed of every registered corpus (incl. T2H, T2I, T2J, T2L, T2M, T2N, T2O, T2Q), their excluded candidates, the Brain seeds. Registered with one line (`t2g	t2g1/corpus	seeds	fresh`). Evidence `.integration/evidence/t2g1/corpus/` (copied into the main checkout).

### The held-out swap (smallest tooling change)
T2H (40 seeds, group `heldx`) is THE held-out set; T2Q (16 seeds) is tuning. Exact edits: `corpora.tsv` (t2q group `heldx` -> `tune`, header comments), `corpora.py` (`default_list` takes `tune` + `fresh` for `heldout in (t2q, t2h)`; default `(env or "t2h")`, so an empty `SCORE9_HELDOUT` is the default), `score9.sh` (`HELDOUT=${SCORE9_HELDOUT:-t2h}`, mode case `t2h|t2r|t2q`, the loop adds `tune` / `fresh` unless t2r), `table.py` (accepts t2h; a corpus is labelled tuning when `c == t2q and held == t2h`; `nm = held.upper()`; sums read "no T2H"). `t2q` / `t2r` still work and old run dirs record `heldout=` in `args`, so they render the old way: `final-*`, `mid-b804f32ca`, `t2h1-t2h`, `t2i1-t2i`, `t2j1-t2j`, `t2j1-t4` render byte-identically under SCORE9_HELDOUT unset / t2q / t2r (`score9.sh --table final-500c2a719` still renders). T2H is scored only with `--corpora t2h` (totals only, no windows). Tests: `tests/score9CorpusRegistry.test.ts` adjusted where it pinned the old grouping (the heldx loop covers t2r / t2q / t2h; the cumulative label is now derived from `corpora.py fresh` instead of the literal "no T2R" / "T2I + T2ZZ" pin; new test "T2Q is tuning in t2h mode, held out in t2q mode, reserved in t2r mode"); `tests/score9Snapshot.test.ts` unchanged and green.

### T2G score (`tools/integration/score9/score9.sh t2g1-t2g both --corpora t2g`)
Snapshot commit `5dcf5be1b`, id `7499eb5e82b02e70`, srcTree `1560dc916ee6c4c5be1194007b8d6f858754541a` (master's engine = the frozen `500c2a719` tree), heldout=t2h. **0 missing, 0 extra in both scenes (the event-parity gate is clean; nothing to class).**

| scene | exact | offset | missing | extra | mass |
|---|---:|---:|---:|---:|---:|
| ON | 5,746 | 1,631 | 0 | 0 | 3,627 |
| OFF | 1,186 | 205 | 0 | 0 | 762 |

Per kept window set: T2G ON kept mass 1,489, OFF 329 (T2I was 2,382 ON). Run dir `.integration/evidence/score9/t2g1-t2g/` (copied into the main checkout).

### Ranked leads (T2G + T2I + T2J + T2L + T2M + T2N + T2O + T2Q; base run `final-500c2a719`, new run `t2g1-t2g`)
`rank2.py` with the existing exclusions (t2k27 classes, Metronome, Hyper Beam, rcp8) plus the five shapes being landed: rfo2 (Roar slide; no slide window in these corpora; T2N 3143 d19 `body:ROAR` -6 dropped as the rfo2 touch), rcp10 a / b (Spikes -> weather continues; item-heal print after a charge turn: no window in these corpora at those steps), cnf6 (T2J 9065 d6 Razor Wind confused head, -10, 98), dgo1 A (OFF T2J 3431 d15, -9, 18). ON: 402 windows, kept 317 (own+tail 10,251; excluded t2k27 3,066, Metronome 427, rcp8 74, cnf6 98, rfo2 93). OFF: 134 windows, kept 85 (1,253; t2k27 1,356, rcp8 12, dgo1a 18). Leads are labelled by the ROM script label of the FIRST changed row (`firstrows.py`: 11 T2G probes + 8 T2Q probes here, the 68 t2i1 probes for the older corpora); carried offsets are collapsed into their cause (T2N 3143 d26 `gen:180` -24 is the Earthquake-on-Dig -17 shape; T2Q 8373 d25 `ctl-hit:13` / `DYNAMIC_PUNCH` are the confusion print). Mass = own + tail of the kept windows in the lead (an upper bound on the gain, not a forecast). Tables `rank2-on.txt`, `rank2-off.txt`, `dump-*.txt`, `firstrows-all.txt` in `.integration/evidence/t2g1/`.

| # | lead (ROM first changed row, label) | ROM rows / sites | lab shape | step (ENG-ROM) | corpora (fresh + T2Q) | ON mass (windows) |
|---|---|---|---|---|---|---|
| 1 | Two-turn move second-turn hit head, `BattleScript_HitFromAtkAnimation+0x1` after `SecondTurnSemiInvulnerable` / `HitFromAtkString`; Dig / Dive / Fly / Solar Beam release; plus `BattleScriptFirstChargingTurn+0x6` (SE175) | SE178 rom780 (T2G 3356 d28 Dive), SE201 rom787 (T2G 2594 d14 Solar Beam), rom497 (T2Q 8490 d0), rom591 (T2M 3375 d0), SE135 rom228 (T2Q 4333 d27 Fly), SE141 rom992 / rom925 / rom879 (T2I 412 d14, 2704 d5; T2M 4963 d21), SE175 rom39 (T2M 7921 d10) | a charge turn then the release behind a foe action, per move (the dig3 / slp2 / hic7 labs cover Dig / Bounce; Dive, Fly, Solar Beam release unlabbed) | mixed -15 .. +17 (-9, +17, -8, -6, +15, -6, +11, +5, -9) | 8/8 (T2G 6 windows 286, T2I, T2J, T2L, T2M, T2N, T2O, T2Q) | 1,510 (29) |
| 2 | Asleep / Rest / Yawn heads, SE197: `MoveUsedIsAsleep+0x8`, `YawnMakesAsleep+0x2`, `PresentHealTarget+0x1` | MoveUsedIsAsleep rom139..765 (T2J 4456 x8 -8..-13, +6, +8; T2Q 8373 d45 +6; T2L 8070 d10 +3), YawnMakesAsleep rom678 / rom1064 (T2Q 8373 d26, T2L 1609 d21, -15 both), PresentHealTarget rom936 (T2G 3356 d8 -10; T2G 5663 d28 -12) | a sleeping attacker; Yawn -> sleep; Rest after an item heal | -15 .. +8 | 5/8 (T2G, T2J, T2L, T2N, T2Q) | 1,105 (19) |
| 3 | A first text print 16-17 rows early: `BattleScript_HitFromAtkAnimation+0x8` (T2Q 5977 d8, Toxic body), `DoHitAllWithUndergroundBonus+0x13` (T2N 3143 d26, Earthquake on a digger), `TrainerBattleForceOut+0xb` (T2N 7158 d3) | SE5 rom337 / rom353 / rom711 (cmd0.3 / 0.3 / 0.11 message) | not built; first probe a Toxic into a double-hit chain, the Earthquake-on-digger shape has `dgo1`-style labs nearby | -17, -17, -16 | 2/8 (T2N, T2Q), not in T2G | 954 (3) |
| 4 | Confusion print, SE176: `MoveEffectConfusion+0x7`, `ThrashConfuses+0x7`, `MoveUsedIsConfused+0xc` (the cnf6 "left" windows 777 d5 -3, 7918 d31 +3 are here) | rom710 (T2Q 8373 d14), rom337 (T2L 1609 d4), rom222 / rom329 (T2M 4963 d16, 7918 d7), rom980 / rom714 (T2M 777 d5, 7918 d31) | Dynamic Punch / Thrash confusion roll; cnf6 foe two-turn heads | -7, -3, +9, +4, -3, +3 | 3/8 (T2L, T2M, T2Q), not in T2G | 864 (10) |
| 5 | **new:** `BattleScript_NoMovesLeft+0x3` (SE5) then Struggle body, a PP-exhausted mon | SE5 rom28 / rom29 (T2G 7598 d59 / d65 / d71, 2265 d92) | a mon with 0 PP in every slot (Struggle) | +17 on the print, +18 / +19 on the Struggle body | 1/8 (T2G only) | 499 (4) |
| 6 | Held-item / berry heal print, SE152: `ItemHealHP_Ret+0x7`, `BerryStatRaiseEnd2+0x7`, `WhiteHerbRet+0x7` | rom287 (T2J 7700 d14 +19), rom586 x2 (T2L 8996 d9, T2O 7361 d3, +4), rom820 (T2I 4905 d2 -10), rom332 (T2I 8561 d3 +5), rom1377 (T2O 9300 d7 +6); T2Q 8373 d20 / d23 -7 after Curse | held item heal after a hit / after Icy Wind / after Curse | +3 .. +19, -7, -10 | 7/8 (T2G 5663 d40 +3, 9420 d6 +3, 7598 d63 -3) | 484 (19) |
| 7 | End-turn weather / wrap tick, `DamagingWeatherContinues+0x12` (SE219 / SE242), `WrapTurnDmg+0x7` (SE150) after `WishButFullHp` / `DamagingWeatherContinuesEnd` | SE219 rom781 (T2G 9034 d20 -16), SE150 rom856 (T2G 8246 d6 -21), SE242 rom617 / rom1158 (T2O 4669 d4 +3, T2L 1489 d13 -3) | Wish with a full-HP holder + Sandstorm; Wrap after a weather tick | -21, -16, -3, +3 | 6/8 (T2G 4 windows) | 272 + 35 (gen:150) (10 + 2) |
| 8 | Leech Seed tick, `BattleScript_LeechSeedTurnDrain+0x7` (SE180) | rom947 (T2O 5928 d20..d41 -4 x7), rom864 (T2I 4993 d13) | Leech Seed after a Rain tick / Wish (lst3 landed one shape) | -4 .. -6 | 3/8 (T2I, T2L, T2O), not in T2G | 260 (9) |

Next: in-love print `MoveUsedIsInLove+0xc` (SE212) T2G 6737 d12 -12 (142, new, T2G only; first row after `HitFromAtkCanceler`), Nightmare tick SE121 (123, T2J / T2L), Toxic SE148 (T2O).

OFF (kept 1,253): (1) **new, T2G only: a `BattleScript_Pausex20` second animation, ~+62 .. +65 rows**: T2G 7065 d7 `HitFromAtkAnimation+0x1` SE13 rom618 +62 (a hit chain `HitFromAtkAnimation > Pausex20 > HitFromAtkAnimation`, then -11 / -8 carried at `FaintAttacker`), T2G 7943 d17 `StatUpPrintString+0x0` SE239 rom593 +65 (`StatUpAttackAnim > Pausex20 > StatUpAttackAnim`), 288 mass, the largest OFF windows; (2) `ctl-hit:13@hit-animation` heads, 161 (11 windows, T2J / T2L / T2M / T2Q, -7 .. +17); (3) `ctl-hit:13@move-animation` heads, 126 + 59 + 53 + 50 (T2I / J / L / M / N / O; the T2J 3431 d15 one is excluded as dgo1 A).

### t2i1 leads in T2G
| t2i1 lead | recurs in T2G? |
|---|---|
| 1 Leech Seed `gen:180` | no (0 windows) |
| 2 Dig / semi-invulnerable body | yes, 6 windows / 286 mass (Dive 3356 d28 -9, d12 -8, d4 +7; Solar Beam 2594 d14 +17, 7808 d11 -6; Dig 6737 d3 -6); the largest ON lead now (#1 above) |
| 3 OFF hit / move-animation head | yes but another shape (7065 d7 and 7943 d17 `Pausex20`; small `ctl-hit:13` -4 x2, `9034 d20` -16) |
| 4 weather tick after send-in / charge | yes (9034 d20 SE219 -16 after `WishButFullHp`, 8246 d6 `WrapTurnDmg` -21, 8246 d5 -3 / -10) |
| 5 item / berry heal SE152 | yes, small (5663 d40 +3, 9420 d6 +3, 7598 d63 -3) |
| 6 asleep head SE197 | the sleep family yes (3356 d8 / d4 Rest -10, 5663 d28 Rest -12, 3167 d7 -7), not `MoveUsedIsAsleep` |
| 7 confusion SE176 | no |
| 8 Nightmare SE121 | no |

New in T2G, not in t2i1's list: the Struggle / `NoMovesLeft` shape (#5), the OFF `Pausex20` pair, the in-love print.

### Verification
`npx vitest run tests/score9CorpusRegistry.test.ts tests/score9Snapshot.test.ts` (5 + 3 tests pass); `git diff 597a46267 -- src` empty; `score9.sh --table final-500c2a719` renders; no test:gate / build / census / full npm test. Evidence (git-ignored, copied into the main checkout): `.integration/evidence/t2g1/` (incl. `corpus/`), `.integration/evidence/score9/t2g1-t2g/`.

PAPERCUT: `an9.sh` needs the base run dir inside the worktree's `.integration/evidence/score9/` (a symlink to the main copy was the fix); `probe.sh` names OFF-scene artefacts `*-on.*` in `p/off/`; `firstrows.py` reads only `p/on/` (OFF first rows were read with `labels.py` by hand); `rank2.py` had no per-window exclusion hook (added `LANDING`).

## sth1 (ts worker, base `092fa31ba`; ISSUES #219 / t2g1 lead 1: the two-turn / semi-invulnerable SECOND-turn hit head, `HitFromAtkAnimation+0x1` after Dig / Dive / Fly / Solar Beam, ~1,510 mass, mixed sign)

Split: 36 probe windows over the 8 corpora (`.integration/evidence/sth1/{probe-list,labels-all,shape2-all}.txt`; `tools/integration/sth1/shape{,2}.py`), classified by the ROM script chain before the release effect script and by who acts first. Labs `tools/battle-lab/sth1-*.json`, generated by `tools/integration/sth1/mklab.py` from `dig1-player-harden-*` (seed 3, two turns). The window mass was spread over many small shapes (one window each), so only the two shapes with a ROM-matching lab and a C mechanism landed. Scene ON only (the OFF labs `sth1-sbeam-shellbell-off` / `sth1-dig-*-off` carry no error there).

| rule | commit | mechanism | lab before -> after (labCompare mass) | corpus window |
|---|---|---|---|---|
| sth1a: the foe's two-turn release after a MoveEnd item-heal tail keeps no press lead | `49de18827` | `ItemHealHP_Ret` (Shell Bell) is called from `MoveEnd`, then `MoveEnd+0x6` runs the next effect script: the transition already carries the ROM row like a plain MoveEnd (`twoTurnSecondPrintLead`'s null case); the engine added the 18-row press lead on top | `sth1-sbeam-shellbell-on` 49 -> 33 (print 18 / SE 17 rows late -> exact: used print 1977, SE 201 within 1 of 2054) | T2G s2594 d14 (+17) |
| sth1b: the foe's locked Thrash / Rollout continuation that misses a digger keeps no charge-chain carry in its used -> `MoveMissed` hold | `a3fcf63a0` | the ROM's used -> `MoveMissed` gap is 59 / 63 rows (`BattleScript_PrintMoveMissed+0x1` -> `MoveMissed+0x2`) with the charge turn's `MoveEnd` receipt before it, as in dvd1 (52 with its 30-row lead); the 8-row `chargeChainCarry` was added to that hold (67 / 71) | `sth1-dig-thrash-on` 157 -> 93, `sth1-dig-rollout-on` 100 -> 68 (MoveMissed print +11 / +13 -> +3 / +5) | T2I s2704 d5 (+11), T2M s4963 d16 (+12) |

Tier-1 tests: `tests/sth1FoeReleaseAfterItemHealTail.test.ts`, `tests/sth1FoeLockedMissAfterDigChargeGap.test.ts`. Not changed: Fly labs (`sth1-fly-shellbell-on` 88, no heal fired), the psb / chg / dig-tackle labs (identical rows before and after).

Verification: census 0..199 both scenes eventsDigest + sound digest identical vs cnf7 `ea5a6bd6a` (200 / 200, byte-identical shards; `.integration/evidence/sth1/census`); importer set 310 files / 13 batches green; `tests/randomRoundSoak*`, sub157, iu120RowsMirror, liveFaithfulTimingAdapters, land97IdleLeadRows, liveShadowRows, playableContactAnimationLifecycle 282 tests green; `npm run typecheck` clean; `npm run test:gate` 361 files / 2851 tests green. No full `npm test` / `npm run build` (the standing never-run rules win over the brief's "npm test and build green").

score9 `sth1` vs `base-ea5a6bd6a` (0 missing / 0 extra everywhere; OFF all cells +0): tuning corpora incl. T2P + T2N + T2O + T2M + T2L + T2J + T2I + T2G ON mass 30,723 -> 30,577 (-146); per cell T2G ON 3,482 -> 3,395 (-87, exact +3), T2I ON 2,415 -> 2,332 (-83, exact +3), T2M ON 2,864 -> 2,888 (+24), every other cell +0. **T2M +24 explained:** seed 7921 d14, a Petal Dance continuation that misses the player's Dig after the Sunlight tick (`SunlightContinues+0xd` -> `EffectRampage` -> `PrintMoveMissed`, the previous event is not a MoveEnd): the engine's used print stands 8 rows early (no lkc1 lead, `PrintMoveMissed` is not an lkc1 label and the segment-start status2 has no MULTIPLETURNS) and the old carry hold hid that error at the `MoveMissed` print (SE 141 -1 -> -9). The new gap is the ROM's (66 / 66). Not narrowed: a re-score would be a second score9 run; the narrowing (absorb the carry only when the previous event is the charge turn's MoveEnd) is the next step together with the lkc1 lead for `PrintMoveMissed` (+8 rows after a weather tick).

Left (1): the player's Solar Beam release after a foe-first charge turn (chg5 Left (1)): the next-turn foe print is 6 .. 14 rows early (ROM gap 118 / 124 / 126 vs ENG 112 = +u and +8 for a damaging foe move); the 8 rows are a controller wait (`ex2`, c0=5) with no C mechanism identified. (2) The player's Dig / Dive strike after the foe's normal-move miss (dig3 rule 1, dropped in dig4): no new discriminator. (3) `sth1-dig-thrash-on`: the player's charge print after the foe's Thrash hit is +9 late and the Dig strike +3, the Thrash confusion print +7 (labs `sth1-dig-thrash-on` / `-rollout-on`; damage rolls differ, `--match-damage` finds no seed, timing rows before the first hit are exact). (4) `sth1-dig-tackle-on` (Tackle has no live body adapter): -17 .. -29 rows at the charge turn, the lab is not a clean control. (5) 7 of the 36 windows have no ENG turn-1 animation row in the probe (the release is in a later segment than the probe covers).

PAPERCUT: lab traces have no A pulses while the corpus driver pulses A every 17 frames, so a lab-proven rule can be neutral in the corpora (the sth1a shape never moved in score9 beyond T2G); the probes only cover first-changed-row windows (many dump windows have no probe); `cmp.txt`'s anim delta compares the ENG command start with the ROM label row and so is not comparable across shapes; `lsd194Census.sh` leaves a `src` dir in each arm even with LSD194_FINAL=1 (removed by hand).

## slp3 (ts worker, side lane, 2026-12-07, base master `5ecb6e985`, engine src == `ea5a6bd6a`; S11 sound timing, ISSUES #219; t2g1 lead 2: the sleep-family heads)

**Rule landed (one commit, `7a04135cd`, `src/engine/battleResolutionPresentation.ts`; presentation / sound timing only, census eventsDigest identical):**
- **slp3a: Yawn's sleep after an end-turn sandstorm tick** (`BattleScript_YawnMakesAsleep+0x2`, SE 197). Source mechanism: `PlayerHandleStatusAnimation` / `OpponentHandleStatusAnimation` (`battle_controller_*.c`, the `IsBattleSEPlaying` poll before `Task_StartStatusAnimation`) wait out the hit's SE 13 (73 rows), so SE 197 = SE 13 + 76 in both labs. The engine's hp tail after the last tick was 4 rows; the ROM's bar end -> first poll is 11 rows, plus 6 per undamaged `BattleScript_DamagingWeatherLoop` iteration after the hit (`WEATHER_TICK_YAWN_TAIL_FRAMES` = 11, `WEATHER_LOOP_UNDAMAGED_ITERATION_ROWS` = 6 x `weatherIterationsAfter`; the existing weather-loop count, no constant per window). The status-animation's SE gate is now `seg127StatusSeGateRows` of the tick's own age (hit minimum + bar + tail + 1; the ROM poll is one row after the script row), not the fixed seg127 "yawn" 53. Two more rows are in every ROM Yawn lab: the Yawn print is SE 197 + 96, the animation table gives 94 (`YAWN_SLEEP_PRINT_EXTRA_ROWS` = 2), which moves the held-item chain after Yawn (`HELD_ITEM_EFFECT_AFTER_YAWN_SLEEP_LEAD_FRAMES` 9 -> 7; hic1 mass unchanged at 26). Scene OFF has no status animation; its sleep print lead gains 6 per undamaged iteration after a first-in-loop tick (`yawnSleepOffUndamagedIterationRows`).
- Labs (`tools/integration/slp3/mklabs.py`, built from `hbt1-asleep-foe-on.json`; `tools/battle-lab/slp3-{ywx,ywy}-{on,off}.json`): `ywx` = the player's Yawn, the foe splashes, the end-turn sandstorm tick is the last in the loop (the T2L 1609 d21 shape); `ywy` = a sand-immune Golem player behind a faster foe, one undamaged iteration after the tick (the seg127 receipt shape).

**Labs before -> after** (`labCompare.sh --match-damage`, same ROM captures, engine src before / after; `.integration/evidence/slp3/{ywx,ywy,ywx-a1,ywy-a1,ywx-a1off,ywy-a1off}`): `slp3-ywx-on` SE+print mass 23 -> 10 (every Yawn row exact; the residual is the +2 Sonic Boom hit SE carry, not this rule), `slp3-ywy-on` 29 -> 16 (same), `slp3-ywx-off` 0 -> 0, `slp3-ywy-off` print -6 -> 0. The 27 Yawn labs in `tools/battle-lab` (`*yawn*`, `ywn1-*`, `fsg1-yawn-*`, `hic1-*`, `aud242k-yawn-*`): total mass 84 -> 62, none worse (`fsg1-yawn-s1-on` 12 -> 4, `ywn1-psn-pf-on` 19 -> 7, `ywn1-brn-pf-on` 4 -> 2) (`.integration/evidence/slp3/{base,after}-yawn.sum`).

**Corpora (score9 `slp3 both`, snapshot of `7a04135cd`, srcTree `7ba87abac222`, `--base base-ea5a6bd6a`, T2H held out and not scored, `.integration/evidence/score9/slp3`):** **0 missing / 0 extra in all 38 cells, no cell worse.** Moved cells (ON only): **T2L ON mass 2,132 -> 2,059 (-73)** (1609 d21 is the shape), **T2R ON 1,045 -> 1,029 (-16)**; every other cell +0 (T2Q ON 2,963 / OFF 282, T2G ON 3,482 / OFF 762 unchanged). Tuning ON (no T2P, no T2H) 10,474 -> 10,458; incl. all eight tuning corpora 30,723 -> 30,634 (-89); OFF 5,081 -> 5,081.

**Census** (`lsd194Census.sh`, `LSD194_CENSUS_JOBS=2`, 0..199 both scenes, `.integration/evidence/slp3/census/{on,off}-7a04135cd` vs `.integration/evidence/cnf7/census/{on,off}-ea5a6bd6a`, `rst197CensusDelta.py --digest --sound`): **eventsDigest + error identical 200 / 200 ON and OFF**, 0 type-sequence changes; command identity ON 196 identical / 4 changed battles (soundDigest changed ON seeds 58, 87, 117, 183: the rule firing), OFF 200 / 200 byte-identical. `tree/` copies deleted.

**Tests:** new `tests/slp3YawnAfterWeatherTick.test.ts` (3: ON tail 11 + 6k, gate 12 - 6k and `minimumFrames` for ywx / ywy with the ROM rows in the comments: ywx SE 197 2261 / print 2357, ywy 2096 / 2192; OFF lead 11 / 17); `hic1YawnSleepChain` (`HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES - 8`) and `sag130StatusSeGate` (the yawn gate path takes the production `seGateFrames`, extra 2) re-pinned after reading Received, each pin named to its ROM row. Importer set `tools/test/importers.sh run --changed 5ecb6e985` **311 files / 13 batches PASS** (`.integration/evidence/slp3/importers.txt`); `tests/randomRoundSoak*` (9 files) + `land97IdleLeadRows` + `liveShadowRows` + `playableContactAnimationLifecycle` 12 files / 219 tests pass; `sub157SceneOffSubstitute` (the rule is ON-gated by `!leads.sceneOff`, the OFF change is a separate lead), `iu120RowsMirror`, `animation/liveFaithfulTimingAdapters` 63 tests pass; `npm run typecheck` clean; `npm run test:gate` 361 files / 2,851 tests pass. No full `npm test`, no `npm run build` (the worker rules; the brief's "npm test and npm run build green" line conflicts with them).

**Left (no ROM-matching lab, not guessed):**
- **T2Q 8373 d26 (-15), a confusion self-hit followed by the end-turn Yawn sleep** (no weather tick). Lab `slp3-ysh-s4-on` (the player's Yawn, a faster foe's Confuse Ray, the player's Tackle self-hits; ROM seed 4, engine seed 0, damage aligned, `.integration/evidence/slp3/ysh4m`, files in `ysh-labs/`) reproduces the shape but NOT the corpus window: `BattleScript_DoSelfConfusionDmg+0x19` waits 24 rows in the lab and 13 in the window (SE 13 -> SE 197 is 79 vs 76), the ROM-driver A-press phase effect seen in dig4. A rule from the lab would not fix the window, so none is landed (the engine stays at the seg127 53-row path there).
- **Rest after an end-turn item heal** (`BattleScript_PresentHealTarget+0x1`, T2G 3356 d8 -10, 5663 d28 -12): the head follows a Leftovers print into a locked-in (no menu) turn; only 3356 d8 has a ROM capture, and a lab needs the foe AI to pick Rest on a specific turn (the engine's AI sim diverges from the ROM's), so no ROM-matching lab was built. A plain Rest (`lst2-rest-on`) is exact (SUMMARY 50 / 50, mass 0).
- **`MoveUsedIsAsleep` head after `NoMovesLeft`** (T2J 4456 d48..d50 +6 / +8, T2Q 8373 d45 +6): `overrides` carries `ppUps` only (no PP value; `oracle/battle_lab.py` is out of scope), so a 0-PP lab cannot be built. T2J 4456 d15 / d23 / d26 / d29 and the -8..-13 windows are slp2's carried item-heal print (not touched). T2L 8070 d10 +3 stays slp1's Left.

**Evidence** (git-ignored, copied into the main checkout): `.integration/evidence/slp3/` and `.integration/evidence/score9/slp3/`.

PAPERCUT: `labCompare.sh --reuse-rom` does not find the main checkout's `labcmp` captures from a worktree (the path is joined wrongly; `--rom-from` with an absolute path works); `labCompare.sh` silently probes the ROM when no capture exists, so a first call exceeds the default 120 s tool timeout; `npx tsc --noEmit` runs out of heap (only `npm run typecheck`, via `tsc -b` with 8 GB, works); a lab cannot set PP (`ppUps` only), which blocks every `NoMovesLeft` shape; `importers.sh list --changed` prints a "not on disk (deleted?)" note for paths prefixed `workspace/` although it still lists the importers.

## fpr1 (ts worker, base `dadc3106b`, engine src == `a3fcf63a0`; S11 sound timing, ISSUES #219; t2g1 lead 3, the first text print of a window 16-17 rows early, plus sth1's T2M s7921 d14 follow-up)

**Rules landed (presentation / sound timing only, census eventsDigest identical; both in `src/engine/battleResolutionPresentation.ts`):**
- **fpr1a `ae30cdb46`: the hit's "The SUBSTITUTE took damage" print starts one row after the hp-bar start** (`Cmd_healthbarupdate`, `battle_script_commands.c:1818`: the controller exec starts one row after the bar, the `\p` accept follows the first glyph). `SUBSTITUTE_DAMAGED_PRINT_LEAD_ROWS = 1` on `STRINGID_SUBSTITUTEDAMAGED`, both scenes. T2Q 5977 d8 (`BattleScript_HitFromAtkAnimation+0x8`, rom337) and T2N 3143 d26 (`BattleScript_DoHitAllWithUndergroundBonus+0x13`, rom353): the first glyph was the ROM's row, but the A press at the `\p` landed one row before the ROM's accept row (ROM accept = A at P iff P >= first glyph + glyph count), so the accept chain (SE 5) shifted 16-17 rows through the 17-frame pulse period.
- **fpr1b `bb49c7377`: the foe's locked continuation that misses a digger right after a Sunlight tick** prints its used string 14 rows after the tick's last exec (ROM `BattleScript_EffectRampage+0x0` +10, `PrintMoveMissed+0x1` ex2 +13, glyph +14): `lockedContinuationPrintLead` now also covers `PrintMoveMissed` after `SunlightContinues` (no menu press: lead 6 + u = 9, no `LOCKED_CONTINUATION_EXTRA_ROWS`). The sth1b carry hold (`chargeChainCarryAbsorbedByMiss`) stays: with the lead the window is exact, so no narrowing was needed.

**Labs before -> after** (`labCompare.sh --match-damage`, same ROM captures): rule 1, `hpf4m-subhit-off` first glyph 383 / accept 420-421 exact (accept was 1 row early), `fpr1-subeq-n0/n1-{on,off}` (A-mash Substitute labs, `tools/integration/fpr1/mklab.py`) accept 428-430 OFF / 605-607 ON exact; 28-lab Substitute sweep (`.integration/evidence/fpr1/a1` before / `b1` after) strictly improved or equal in prints, SE identical (`hpf4m-subhit-on` keeps its own -21 hit-animation offset: Tackle has no live adapter). Rule 2, `fpr1-pdsun-s1-on` (Snorlax Sunny Day, Jolteon Petal Dance vs Dig) SUMMARY mass 182 -> 101 (the residue is the tick anchor, -2 from the lab's damage mismatch); the other 39 labs of the sweep (`sth1-*`, `lkc1-*`, `ibl1-*-sun`, `dig3-*`, `etp1/kse1/rcp10/rfo1/lst3/sbm1/eti2` sun labs; `.integration/evidence/fpr1/c2a` after / `c2b` before) are byte-identical.

**Corpora (score9 `fpr1 both`, snapshot of `bb49c7377`, `--base sth1`, T2H held out and not scored, `.integration/evidence/score9/fpr1`):** **0 missing / 0 extra in all 38 cells; OFF all +0.** ON: **T2Q 2,963 -> 2,436 (-527)** (5977 d8 move-animation SE mass 527 -> 0), **T2N 3,282 -> 2,772 (-510)** (3143 d26 SE mass 893 -> 400), **T2M 2,888 -> 2,861 (-27)** (7921 d14 SE 275 -> 257: the sth1 +24 is gone); every other cell +0. Tuning corpora incl. T2P + ... + T2G ON 30,577 -> 29,513 (-1,064), OFF 5,081 -> 5,081.

**Census** (`lsd194Census.sh`, `LSD194_CENSUS_JOBS=2`, 0..199 both scenes, `.integration/evidence/fpr1/census/{on,off}-bb49c7377` vs `.integration/evidence/sth1/census/{on,off}-a3fcf63a0`, `rst197CensusDelta.py --digest --sound`): **eventsDigest + error identical 200 / 200 ON and OFF**, type-sequence changes 0; commands 194 identical / 6 changed per scene (the Substitute-damaged lead and the sound digest on 5 seeds per scene).

**Tests:** new `tests/fpr1SubstituteDamagedPrintLead.test.ts` (3) and `tests/fpr1MissAfterSunTickLead.test.ts` (2) pin the leads and the ROM rows; importer set 310 files / 13 batches green; `tests/randomRoundSoak*`, sub157, iu120RowsMirror, liveFaithfulTimingAdapters, land97IdleLeadRows, liveShadowRows, playableContactAnimationLifecycle 282 tests green; no trajectory pin moved; `npm run typecheck` green; `npm run test:gate` 361 files / 2,851 tests green. The full `npm test` and `npm run build` were not run (the brief forbids them).

**Left:**
- **T2N 7158 d3** (`BattleScript_TrainerBattleForceOut+0xb`, dragged-out): rfo1's known species-dependent Roar-animation 1-row offset amplified by the 17-period pulse phase; unchanged by fpr1 (D4: a per-species constant would be needed).
- Rain / other weather ticks before a locked-continuation miss, and the other lead families: the rule is labbed for Sunlight only (`ibl1-*-rain`, `*-wish` are exact without it); no ROM-matching lab for the others.
- `fpr1-pdsun-s2/s3/s4` (untracked, not committed) are other shapes (confusion / an extra turn / no miss); only s1 is ROM evidence. The OFF scene is untouched by rule 2 (returns null for NO_ANIMATIONS).

**Evidence** (git-ignored): `.integration/evidence/fpr1/` and `.integration/evidence/score9/fpr1/`.

PAPERCUT: labs carry no A pulses, so a lab-proven press-phase rule needs a hand-built A-mash lab (`tools/integration/fpr1/mklab.py`); the `cmp` `ex1/ex2` row vs first glyph + 1 convention is undocumented (ROM print = ex2 row + 1); lab species ids are INTERNAL pokeemerald ids (Groudon 405, Jolteon 135, Snorlax 143), easy to mistake for national dex numbers (a national id silently runs another species); `labCompare.sh --reuse-rom` silently probes the ROM when a capture is missing, so one call can exceed the 590 s tool timeout and get auto-backgrounded; `tools/integration/t2g1/reprobe.sh` hard-codes the t2g1 evidence dir (fpr1 copy added).

## cnf8 - confusion print SE 176 (side lane, S11 sound timing, ISSUES #219, t2g1 lead 4; Scene ON, base `dadc3106b`, engine src == `a3fcf63a0`)

**Windows (lead 4, 864 mass, 3 corpora, steps -7 .. +9):** `MoveEffectConfusion+0x7` rom710 (T2Q 8373 d14 -7, d25 -8), rom337 (T2L 1609 d4 -3); `ThrashConfuses+0x7` rom222 / rom329 (T2M 4963 d16 +9, 7918 d7 +4); `MoveUsedIsConfused+0xc` rom980 / rom714 (T2M 777 d5 -3, 7918 d31 +3). Split by shape: (1) Dynamic Punch (T2Q, two windows; the biggest mass), (2) NVE / SE print before a 10-20% confusion secondary (T2L 1609 d4), (3) Thrash after FaintedMonEnd / SideStatusWoreOff, (4) confused head after a faint send-in / Woke up. Labs by `tools/integration/cnf8/mklab.py` (Dynamic Punch, Confusion Ray-class control: `cnf8-{dyn-se,dyn-nve,dyn-neu}-s{1,2,3}-on`, `cnf8-cc-nve-s{1,2,3}-on`); seed-dependent engine misses (DP has 50% accuracy) make s2 / s3 unusable as ROM-exact references (`cnf8-dyn-*-s3` run, 26 ROM sounds vs 13 ENG, a different branch), s1 and the cnf5 / aud259 / mechanic DP labs are the evidence.

**Rule 1, cnf8a `2a9bdf66f` - Dynamic Punch's hit tail:** DP (move 223) is a leadless body (`bodyLeadFrames == 0`): its live window ends on the 5th `SE_M_SELF_DESTRUCT` and the ROM's `hitanimation` command starts 9 rows after that A end, as `LIVE_MOVE_LEADLESS_TAIL_ROWS` holds for the other leadless bodies; DP was missing from the table, so the hit (and with it the hp bar, the confusion print and SE 176 x5) started 9 rows early. `[223, 9]` in `battleResolutionPresentationRender.ts` (helper mirror in `tests/helpers/iu120Rows.ts`). Side effect fixed in the same commit: `faintControllerLag` (`battleHitSounds.ts`) subtracted only the lead-body extra rows, so a faint SE after a leadless-tail body (aud259 DP KO) went +7; it now also subtracts the body's `liveMoveHitTailRows` (`max(0, sceneLag - extra - leadlessTail)`), exact again. Labs before -> after (`labCompare.sh --match-damage`, `--engine-seed 51`): `cnf8-dyn-se-s1-on` SUMMARY exact 19 / offset 7 / mass 68 -> exact 20 / offset 6 / mass 12, `cnf8-dyn-nve-s1-on` mass 12 after this rule (confusion print / SE 176 -9 .. -11 -> -2 left for rule 2), `cnf5-dyn-s2-on` exact 16 / offset 7 / mass 68 -> exact 23 / offset 0 / mass 0, `mechanic-dynamic-punch-opponent-hitmonchan-player-shuckle` exact 6 / offset 7 / mass 56 -> exact 13 / 0 / 0, `aud259-dynamicpunch-player-on` exact 6 / offset 2 / mass 4 -> exact 8 / 0 / 0 (faint SE included).

**Rule 2, cnf8b `29219eb2e` - the effectiveness line before a confusion secondary:** after the hit's super-effective / not-very-effective print (`BattleScript_HitFromAtkAnimation`, `STRINGID_SUPEREFFECTIVE` / `NOTVERYEFFECTIVE`) the ROM runs `waitmessage` completion and `seteffectwithchance` before `BattleScript_MoveEffectConfusion`; the engine's status-animation started 2 rows early. `RESULT_MESSAGE_TO_CONFUSION_SECONDARY_ROWS = 2` holds that message 2 rows longer, Scene ON only, only when the next event is a status-animation from `MOVE_EFFECT_CONFUSION_SCRIPT` (a neutral hit has no such print; chs1's hp -> animation 7 rows and the animation -> print 2 rows are untouched). Labs: `cnf8-dyn-se-s1-on` SE 176 -2 -> exact (SUMMARY exact 26 / offset 0 / mass 0), `cnf8-dyn-nve-s1-on` the same (26 / 0 / 0), `cnf8-cc-nve-s1-on` was exact before and after (13 / 0 / 0). Tier-1: `tests/cnf8DynamicPunchConfusion.test.ts` (lab command starts: move-animation 489, hit-animation 621, hp 656, message 733, status-animation 820 for the SE case; 487 / 619 / 654 / 668 / 758 for the NVE case).

**Verification:** census 0..199 both scenes vs `sth1` (`a3fcf63a0`): eventsDigest + error identical 200 / 200 in both scenes; OFF byte-identical (2 / 2 shards, sound digest unchanged); ON sound digest changed in 8 seeds (7, 19, 23, 30, 117, 157, 174, 179), every one a Dynamic Punch body (+9 move-animation / hit rows, seeds 7 and 30) or a Water Pulse / Psybeam confusion print after an effectiveness line (+2 rows on the status-animation and its SE 176 x5, seeds 19, 23, 117, 157, 174, 179); no other leadless-tail body moved, so the general `faintControllerLag` subtraction needed no narrowing (`.integration/evidence/cnf8/census`). Importer set 356 files / 15 batches green (`--changed dadc3106b`); `tests/randomRoundSoak*` (9 files), sub157SceneOffSubstitute, liveShadowRows, cnf8DynamicPunchConfusion 217 tests green; iu120RowsMirror, liveFaithfulTimingAdapters, land97IdleLeadRows and playableContactAnimationLifecycle are in the importer set; `npm run typecheck` clean; `npm run test:gate` 361 files / 2851 tests green; `npm run build` green.

**score9 `cnf8` vs `base-sth1`** (0 missing / 0 extra in every cell; OFF all cells +0, so the rules are ON-only in effect): ON mass by cell T2 1,230 -> 1,218 (-12), T2U 379 -> 353 (-26), T2T 379 -> 377 (-2), T2R 1,045 -> 1,023 (-22), **T2Q 2,963 -> 2,635 (-328)**, T2O 3,296 -> 3,284 (-12), T2L 2,132 -> 2,098 (-34), T2I 2,332 -> 2,302 (-30), every other cell +0 (T2X, T2Y, T2Z, T2W, T2V, T2S, T2P, T2N, T2M, T2J, T2G). Tuning corpora incl. T2P + T2N + T2O + T2M + T2L + T2J + T2I + T2G ON 30,577 -> 30,111 (-466), OFF 5,081 -> 5,081. No cell is worse than base (none exceeds the D4 +-2 rows/window noise). Lead-4 windows (frame-level cmp rows, `.integration/evidence/score9/cnf8`): T2Q 8373 rows move +9 and +18 (the two DP windows -7 / -8 -> ~exact), T2L 1609 d4 +2 (-3 -> -1: the NVE print -> confusion hold), T2M 4963 / 7918 / 777 unchanged (+0 rows).

**Left:** (1) T2M 4963 d16 (+9) and 7918 d7 (+4), `ThrashConfuses+0x7` after FaintedMonEnd / SideStatusWoreOff: one window each; the wore-off shape needs a 5-turn Reflect / Light Screen setup and the FaintedMonEnd shape's predecessor is not the cnf5 `faint-animation` between the hit and the animation; no ROM-matching lab built, not guessed. (2) T2M 777 d5 (-3, confused head after a faint send-in) and 7918 d31 (+3, after Woke up): no lab (cnf5 / cnf6 Left stands). (3) T2L 1609 d4 residual about -1: Psybeam / Confusion / Water Pulse have a 10-20% confusion chance, no engine seed matches a ROM roll for a lab. (4) Seed-dependent DP misses (50% accuracy) keep `cnf8-dyn-*-s2` / `-s3` from being exact references; they are committed as measurements. (5) Scene OFF's +13 after a thrash send-in (cnf5 Left) not touched.

PAPERCUT: `labCompare.sh` and `importers.sh run` are auto-backgrounded by the tool at 120 s / 590 s unless an explicit long timeout is given and a resumable out dir is reused; `--reuse-rom` found no capture across worktrees for the cnf5 lab; mklab-built labs need a manual `-on` rename; `score9.sh --base sth1` needs the base run dir symlinked into the worktree's `.integration/evidence/score9/`; the per-window `wins.py` tooling needs `an-*` dirs that base score9 run dirs lack; the base census arms live in the main checkout's `.integration/evidence/`, not the worktree's.

## pz1 (ts worker, base `787387dd0`, engine src == `4d8b7cec2`'s; S11 sound timing, ISSUES #219; t2g1 leads 1 and 7: the OFF "second animation" +62..+65 rows and the end-turn weather / wrap tick; presentation timing only)

Three source rules, one commit each, every one with a ROM lab and a Tier-1 test pinning the lead and the ROM row it matches. Labs: `tools/battle-lab/pz1-{fbcrit-s2,wishsand,wrapsand,wrapgate,firesand}-{on,off}.json` (generator `tools/integration/pz1/mklabs.py`; ROM compare dirs under `.integration/evidence/pz1/`); the existing `wsh1-fb-off` is the second lab for rule 1. No battle-rule / damage / RNG / event-order change.

### Rules
| # | commit | rule (C source) | ROM rows | tests |
|---|---|---|---|---|
| 1 | `244b55e79` | Scene OFF Focus Band right after a critical-hit print: `BattleScript_FocusBandActivates` (`playanimation` = `BattleScript_Pausex20`, `pause 32`) follows `B_SCR_OP_CRITMESSAGE`'s `waitmessage`; the hold had counted the crit print's waitmessage retries twice (97 rows, +60). `FOCUS_BAND_AFTER_CRIT_OFF_PAUSE_EARLY_ROWS = 60` (hold 97 -> 37); the next action's head no longer re-adds the Focus Band print's +5 hold (`anchorRows -= FOCUS_BAND_OFF_HOLD_TO_PRINT_ROWS`) | pz1-fbcrit-s2-off crit `HitFromAtkAnimation+0xb` 915 -> `FocusBandActivates+0xa` 1031 (116 rows; was 176) -> next used print 1153 (was +5); wsh1-fb-off print 226 -> next print 343 (was 348) | `tests/pz1FocusBandAfterCritOff.test.ts` (5) |
| 2 | `69940f99e` | A full-HP Wish: `BattleScript_WishButFullHp` (`printstring STRINGID_PKMNHPFULL; waitmessage B_WAIT_TIME_LONG; end2`) is an end-turn print like `WishComesTrue`: its first print starts 11 rows after the last MoveEnd (`endTurnWeather` in the head formula) and the weather tick after it 5 rows later (`END_TURN_PRINT_PREVIOUS_SCRIPTS`) | pz1-wishsand-{on,off}; T2G s9034 d20 SE219 -16 (the window rule 2 was cut from; its residual after both Wish and trap rules is in the T2G ON -63) | `tests/pz1WishButFullHpWeather.test.ts` (2) |
| 3 | `f4d75fc3b` | The trap tick (`BattleScript_WrapTurnDmg`, `TURN_TRAP` animation) after the end-turn weather loop: the controller's `IsBattleSEPlaying` gate releases at the weather hit's SE + 73 and the trap SE is the weather SE + 76 rows in every ON lab, so the launch is `max(lead, gate + 10)` (`TURN_TRAP_AFTER_WEATHER_HIT_SCRIPT_ROWS`; the old fixed lead 14 / 10 stays for a battler-0 bar / other prints); Scene OFF: the Pausex20 starts 3 rows later (`TURN_TRAP_OFF_AFTER_WEATHER_HIT_LATE_ROWS`) | pz1-wrapsand-{on,off}, pz1-wrapgate-{on,off}, pz1-firesand-{on,off}; T2G s8246 d6 SE150 -21 -> -1 | `tests/pz1TurnTrapAfterWeather.test.ts` (7) |

### Corpora (score9 `pz1` on commit `fc514e719`, base `pz1base`; 0 missing, 0 extra in every cell, both scenes)
| corpus | scene | mass before -> after |
|---|---|---|
| T2G | OFF | 762 -> 501 (-261: T2G 7065 d7 SE13 +64 -> +2, 7943 d17 SE239 +65 -> 0) |
| T2G | ON | 3,395 -> 3,332 (-63: 9034 d20 SE219 -16 and 8246 d6 SE150 -21 -> -1 among the moved windows) |
| T2I | ON / OFF | 2,332 -> 2,278 (-54) / 374 -> 363 (-11) |
| T2M | ON | 2,861 -> 2,851 (-10) |
| T2O | OFF | 438 -> 433 (-5) |
| all other cells (T2, T2X..T2S, T2P, T2R, T2Q, T2N, T2L, T2J, T2M OFF, T2O ON) | both | +0 |

All-tuning sum (T2P + T2N + T2O + T2M + T2L + T2J + T2I + T2G, no T2H): ON 29,424 -> 29,297 (-127), OFF 5,081 -> 4,804 (-277). No cell is worse; T2H was not scored. The remaining T2G 8246 d6 -1 is inside D4 noise (+-2 rows per window).

### Census 0..199 (both scenes, tools/integration/lsd194Census.sh + rst197CensusDelta.py --digest --sound; evidence `.integration/evidence/pz1/census/`)
eventsDigest + error identical 200/200 on ON and OFF against `fpr1`'s `{on,off}-bb49c7377` and against the base `787387dd0`. Against the base, 5 (ON) / 9 (OFF) battles change presentation only (seeds 10, 36, 41, 90, 193 ON; + 82, 158, 175, 176 OFF): Wrap / Sandstorm / Confusion / Hail trap heads +10 ON / +3 OFF, Wish-but-full-HP head +5, Focus Band next print -5 and the -60 hold (seed 175 OFF). One type-sequence change (seed 148, both scenes): rule 2's end-turn head pause now precedes a full-HP Wish print after Wobbuffet's Counter (an 11-frame `pause` move-animation command, the same one every other end-turn print gets; digest identical).

### Soak re-pins (`tests/randomRoundSoak.test.ts`, commit `fc514e719`)
Seed 21's seven-win trajectory frames 43,282 -> 43,262 (rule 1 alone: reverse-applying it restores 43,282), the Baton Pass pin 14 -> 1 (scan 0..39: candidates 1, 26) and the carry-14 pin 16 -> 19 (scan 0..29: only 19). Trajectory pins, not ROM frames; the ROM rows that moved them are pz1-fbcrit-s2-off print 1031 -> 1153 and wsh1-fb-off 226 -> 343.

### Left
- A max HP < 48 small-bar TURN_TRAP gate: +1 on the trap SE (lab pz1-wrapsmall-on, Abra lvl 20; the bar-model difference of hpb202's maxHp < 48 path; the lab was removed, no rule).
- T2G rom856 -1 residual; the Wrap vs Fire Spin SE inner offset (8 vs 3 rows) is not modeled separately (both are covered by the launch rule's max()).
- The OFF hold after a Focus Band that follows a non-crit print, and Focus Band behind other script heads: only the crit shape has a lab.

## hic9 (side worker, base `787387dd0`; S11 sound timing, ISSUES #219; t2g1 lead 6, the held-item / berry heal SE 152 timing)

**Method:** lead 6's windows were split by heal source (Leftovers / Shell Bell / Sitrus / Oran / stat berry / White Herb), the predecessor row (status icon, tick, print) and scene; one ROM-matching lab per shape (generator `tools/integration/hic9/mklabs.py`, `mkwish.py`; labs `tools/battle-lab/hic9-*-{on,off}.json`), the mechanism read from the decomp (`ItemBattleEffects` ITEMEFFECT_MOVE_END holds the status-cure berries and the White Herb but not HP / stat berries; ITEMEFFECT_NORMAL at ENDTURN_ITEMS1/2 holds Sitrus / Oran / the stat berries), then one commit per rule in `src/engine/battleResolutionPresentation.ts` (separate functions, merge-clean against pz1). Presentation / sound timing only.

**Rules landed (each a source mechanism, none a per-seed constant):**
- **hic9a `9edae7f04`: the held-item heal after a paralysis secondary effect's status icon takes lead 12** (`heldItemEffectAfterBurnPoisonIconLead` now also covers `BattleScript_MoveEffectParalysis`; same MoveEnd-tail shape as burn / poison). Lab `hic9-para-plr-on` mass 15 -> 0. T2G s5663 d40 / s9420 d6 +3 -> exact.
- **hic9b `c6c42f6d8`: the berry heal after a Wrap tick takes the Burn tick's DoTurnDmg-tail lead 10** (`BattleScript_WrapTurnDmg` joins `BattleScript_BurnTurnDmg` in `heldItemEffectAfterEndTurnTailLead`). Labs `hic9-wrap-{plr,foe}-on` mass 33 -> 8, heal SE +6 -> +1. T2M s1698 d13 / T2Q s1921 d28 +5 -> 0.
- **hic9c `843a93395`: the end-turn berry after a White Herb restore takes lead 8** (`BattleScript_WhiteHerbRet` then the ITEMEFFECT_NORMAL berry in the same loop; hic8's Left). Labs `hic9-herb-{plr,foe}-on` mass 31 / 25 -> 6, SE 152 +6 -> -1. T2O s9300 d7 / T2J s4649 d0 +6 -> exact / -1.
- **hic9d `886dfb1d5`: `BattleScript_WishButFullHp`'s first print after a stat-drop print starts 11 rows after the MoveEnd rows, and Scene OFF holds the stat berry after its second print** (the 39-row `BERRY_STAT_RAISE_AFTER_WISH_PRINT_ROWS` now covers WishButFullHp too). Labs `hic9-wishcharm-on` mass 64 -> 10, `-off` 50 -> 0. T2I s4905 d2 SE 152 -10 -> +1, T2G s9034 d20 SE 219 -16 -> -5.
- **hic9e `aa312d0e8`: Curse's clamped-stat prints ("won't go higher") start 4 rows after the previous print's wait** (`statbuffchange` with `STAT_CHANGE_ALLOW_PTR`). Labs `hic9-curse-plr-{on,off}` prints mass 11 / 9 -> 0 / 0. T2Q s8373 d20 SE 152 -7 -> +1.
- **hic9f `39b1ec53e`: the Sitrus / Oran heal after the Ingrain tick takes lead 7** (`BattleScript_IngrainTurnHeal` hp-change then ITEMEFFECT_NORMAL). Labs `hic9-ingr-{plr,foe}-on` SE 152 +6 -> -2 (the carried Ingrain-tick -2 stays); mass 84 -> 64 / 28 after. T2I s8561 d6 +5 -> -3.

**Tests:** `tests/hic9HeldItemLeads.test.ts` (17) pins each lead constant and the ROM-matched command starts (seeds: para 24, wrap plr 4 / foe 3, herb 15, ingr-foe 9; wishcharm and curse pins are seedless). Importer set (312 files, 13 batches) green; `tests/randomRoundSoak*`, sub157, liveShadowRows, playableContactAnimationLifecycle 219 tests green (iu120RowsMirror, liveFaithfulTimingAdapters, land97IdleLeadRows are in the importer set); `npm run typecheck` green; `npm run test:gate` 361 files / 2,851 tests green. No trajectory pin moved. Logs under `.integration/evidence/hic9/`.

**Corpora** (score9 `hic9final both`, snapshot of `39b1ec53e`, `--base pz1base`, T2H held out and never scored, `.integration/evidence/score9/hic9final`): **0 missing / 0 extra in all 38 cells.** ON mass (tuning sums incl. T2G): **29,424 -> 29,151 (-273)**; per corpus T2 1,230 -> 1,200 (-30), T2Q 2,436 -> 2,361 (-75), T2O 3,296 -> 3,254 (-42), T2M 2,861 -> 2,841 (-20), T2J 2,709 -> 2,689 (-20), T2I 2,332 -> 2,283 (-49), T2G 3,395 -> 3,353 (-42); T2U +5 (below). OFF: **5,081 -> 5,020 (-61)** (T2I 374 -> 324, T2G 762 -> 751); all other cells +0. Exact rows +6 ON (T2O +6, T2G +5, T2I -5).
- **T2U ON +5 (379 -> 384), the one worse cell:** seed 733 decision 23 (Thunderbolt paralysis secondary effect then the held-item heal). The base engine heal gap after the last SE 119 was 181 against the ROM's 180 (+1); lead 12 makes it 178 (-2), so the window and its carried 3 SE 152 + SE 228 rows read 1 -> 2 each. The rule is the same ROM-matched mechanism as the labs (`hic9-para-plr-on` exact); the window sits inside D4 noise (+-2 rows) and no other corpus moves the other way, so the rule is not narrowed.

**Census** (`lsd194Census.sh`, `LSD194_CENSUS_JOBS=2`, 0..199, `.integration/evidence/hic9/census/{on,off}-39b1ec53e` vs `.integration/evidence/fpr1/census/{on,off}-bb49c7377`, `rst197CensusDelta.py --digest --sound`): **eventsDigest + error identical 200 / 200 ON and OFF**, type-sequence changes 0; OFF byte-identical (sound digests 0 changed); ON sound digest changed on seeds 10, 13, 33 (hic9) plus 58, 87, 117, 183 (slp3, already in the base). tree/ copies deleted.

**Left (recorded, not guessed):**
- **T2J 4456 d11 heal +7 after a stat-up** (124 mass, the biggest remaining SE 152 window): no ROM-matching lab (the foe's stat-up move plus the berry timing could not be staged with the picks available).
- **Post-hit heals T2Q 8373 d16 / T2J 823 d6 / T2G 7598 d63** (Shell Bell / Leftovers after a damaging hit): different predecessor rows, no lab with >= 2 windows built.
- **Ingrain heal itself SE -2** (the Ingrain tick's own SE row, carried into hic9f's lab): not touched.

**Evidence** (git-ignored, in the main checkout through the `.integration/evidence` symlink): `.integration/evidence/hic9/` (labs `l-*`, `census/`, `importers/`, `score9-final.txt`, logs) and `.integration/evidence/score9/hic9final/`.

PAPERCUT: `importers.sh run` prints nothing until a batch ends and dies silently under a 600 s tool timeout (resume works, but pipe the output to a file); a worktree's `.integration/evidence` is a symlink into the main checkout, so "copy the evidence into main" is already true and a copy would be a self-copy; `labCompare.sh --match-damage` does not search when the engine and ROM hp-change counts differ (a hand `--engine-seed` loop is needed); the oracle lab `picks` use uppercase button names and a wrong case fails with `KeyError: 'Right'`.

## t2f1 (2026-12-08, integration lane, base `47b33dbd9`): T2F, an eighth fresh 28-seed tuning corpus; T2F totals on master's engine; ranked T2F + T2G + T2I + T2J + T2L + T2M + T2N + T2O + T2Q

**Engine:** frozen. `git diff 47b33dbd9 -- src` is empty; srcTree `5f79c0b1ea641adc432b8ab2b7e4cc0a1d9f4aad`, identical to the supervisor's `final-e059cef81` snapshot (commit `e9bd2475c`, id `f42a4168f40e404c`). T2H stays held out (never drawn from, scored, ranked or probed).

**Draw:** `tools/integration/t2f1/` is `tools/integration/t2g1/` re-keyed (`random.Random(20261217)`, t2g1->t2f1, T2G->T2F; `drawSeeds.py` also skips the 28 T2G seeds; `excluded-candidates.txt` regenerated, 1,122 -> 1,182 seeds). A diff against t2g1 shows only the re-key, the T2G set, the regenerated exclusion list and docstring wording. Seeds, identical for ON and OFF (1 reject: 6412 aligned OFF but hit the frame cap ON, so it left both lists):

`1363 9241 5404 6443 876 4717 6170 2881 530 5282 642 1127 6394 8276 8794 4457 8232 3870 1850 7387 72 4111 3979 3031 5669 9374 1645 9137`

Registered ONE line in `tools/integration/score9/corpora.tsv`: `t2f	t2f1/corpus	seeds	fresh` (`tests/score9CorpusRegistry.test.ts` + `score9Snapshot.test.ts`, 8 passed). Commit `e16db0572920a91f1967f88bedc340299b9ba47f`, tree `0a94c5c5357d5696bf6749e56d0dad36a7d98514`. Corpus: `.integration/evidence/t2f1/corpus` (513 MB, also copied into the main checkout because `t2k20/run.sh` hardcodes `MAIN`).

### T2F totals (score9 `t2f1-t2f`, snapshot of `e16db0572`, id `93cd74fe20929019`, srcTree `5f79c0b1ea64...`)

| scene | aligned | exact | offset | missing | extra | mass |
|---|---:|---:|---:|---:|---:|---:|
| ON | 28/28 | 5,506 | 1,791 | 0 | 0 | 3,411 |
| OFF | 28/28 | 1,153 | 191 | 0 | 0 | 565 |

**Parity rows: 0 missing / 0 extra in both scenes, so there is no missing/extra class table to give.** T2F ON is the largest mass of the corpora in this table (T2G 3,312 and T2O 3,242 on the same engine); one decision (s9241 d10, 937) is 27% of it.

### Final run vs earlier runs (`final-e059cef81`, 38 cells, 0 missing / 0 extra everywhere)

Mass now (delta vs `final-500c2a719`); no other corpus moved:

| corpus | ON | OFF |
|---|---|---|
| T2 | 1,188 (-46) | 211 (+0) |
| T2Z / T2V / T2U / T2T | 686 (-2) / 748 (-4) / 358 (-25) / 377 (-2) | +0 |
| T2R | 1,007 (-40) | +0 |
| T2Q | 2,033 (-934) | 282 (+0) |
| T2N | 2,772 (-701) | 376 (+0) |
| T2O | 3,242 (-68) | 433 (-5) |
| T2M | 2,861 (-3) | 426 (+0) |
| T2L | 2,025 (-107) | 524 (+0) |
| T2J | 2,689 (-394) | 574 (-18) |
| T2I | 2,253 (-172) | 324 (-50) |
| T2G | 3,312 | 501 |

T2G has no `final-500c2a719` row; against its `t2g1-t2g` run on 500c2a719 (ON 3,627 / OFF 762) it is ON -315 / OFF -261, against `base-ea5a6bd6a` ON -170 / OFF -261. Tuning sum (no T2P, no T2H): ON 9,441 (-1,053 vs final-500c), OFF 1,603 (+0). T2P+N+O+M+L+J+I: ON 25,352 (-2,498), OFF 4,264 (-73); against `base-ea5a6bd6a` ON 27,241 -> 25,352 (-1,889), OFF 4,319 -> 4,264 (-55). Same set plus T2G: ON 28,664, OFF 4,765. Tables: `.integration/evidence/t2f1/table-final-vs-500c.txt`, `table-final-vs-ea5a.txt`.

### Ranked leads (T2F + T2G + T2I + T2J + T2L + T2M + T2N + T2O + T2Q)

**Method:** `an9.sh` for T2F (from `t2f1-t2f`) and the eight others (from `final-e059cef81`), `rank2.py --dump` for windows, `firstrows2.py` for the FIRST changed row of every decision from the newest ROM probe `cmp.txt` (labelled by the ROM script label of that row; a decision's carried offsets are collapsed into it, so a lead's mass is the decision's whole kept-window mass), `leads.py` to group by label (`--by-cause` splits the generic damaging-move head by move). Probes: 18 ON + 24 OFF NEED decisions, then about 30 more (new or stale) in two further queues; 7 old cmps remain flagged STALE and the rest of the unprobed decisions are small (the pq queue was cut at the time limit). Windows already attributed to shapes that landed today (rec10 rfo2/rcp10/cnf6a/dgo1A, cnf7, sth1a/b, slp3, fpr1, cnf8, pz1, hic9) are excluded by `rank2.py`'s `LANDING` table where it carries them (ON: t2k27 3,195, metronome 427, rcp8 74, rfo2 93 excluded; 325 of 421 windows kept, 9,521 mass). **Caveat:** `LANDING` is per-window and was only partly updated for today's landings, so some "leads" below are the residuals those workers listed as Left; they are named as such. ON: 270 decisions, 183 (2,268 mass, 24%) have no probe because each is small (< 12 mass); OFF: 88 decisions, 40 (154 mass, 13%) unprobed. Every ROM row below is `SE id rom<row>@label`, delta = engine row minus ROM row of the first changed row (negative = the engine is early).

**Scene ON (kept 9,521 mass)**

| # | mass | first changed ROM row | decisions (corpus seed dN, step) | lab shape and site | expected delta | recurs |
|---:|---:|---|---|---|---:|---:|
| 1 | 937 | SE239 rom45 `BattleScript_EffectRefresh+0x9` | T2F 9241 d10 (+37) | the foe's Refresh (attacker 1) curing a status after a `DoTurnDmgEnd` turn tail: ROM goes `EffectRefresh+0x2` -> `+0x9` animation in ~12 rows, the engine holds the cure's `status` command (min 32) before the move animation, so every row of the window and the next three windows (-4/-5/-6, Petal Dance, Dragon Claw) carry +37. Lab: a poisoned/burned foe using Refresh behind a DoT tail (site `battleResolutionPresentation.ts` status-cure body) | up to 937 (one decision; the carried -4/-5/-6 follow-ups may remain) | 1/9 (T2F only, new) |
| 2 | 719 | SE175 rom39 `BattleScriptFirstChargingTurn+0x6` | T2F 5404 d29 (-9, 433), T2M 7921 d10 (-9, 286) | the player's Dig first charge turn at the head of a turn (after a SandStorm end or a MoveEnd print): engine SE 175 at +30, ROM +39 (the charge animation starts 9 rows later), 5 repeats follow. Lab: player Dig as first action, any turn tail. chg161 / chg2 code is in `battleResolutionPresentation.ts` (`CHARGE_TURN_SCRIPT`) | 719 | 2/9 |
| 3 | 598 | SE201/141/135 rom591/992/228 `BattleScript_HitFromAtkAnimation+0x1` | Solar Beam 254: T2M 3375 d0 (-6), T2Q 8490 d0 (-8), T2G 7808 d11 (-6); Dig 251: T2I 412 d14 (-6, 157), T2J 3431 d15 (-8), T2N 7298 d21, T2J 9065 d24 (-5/-6), T2I 2704 d5 (+11); Fly 93: T2Q 4333 d27 (+15) | sth1's Left list (Solar Beam release after a foe-first charge turn, Dig/Dive strike after a foe miss, Thrash-then-Dig); needs the head of the second-turn release | ~600 | 6/9 (G, I, J, M, N, Q) |
| 4 | 537 | SE197 rom139..143 `BattleScript_MoveUsedIsAsleep+0x8` | T2Q 8373 d45/d46 (+3, 103 each), T2J 4456 d48/d49/d50 (+6/+8, 225 together) and d26, T2L 8070 d10, 2144 d19, T2M 2653 d13 (-12) | slp3's Left: `MoveUsedIsAsleep` after `NoMovesLeft` (0-PP) and after a sleeping head; labs cannot set PP, so the lab shape is a sleeping mon whose next action fails, no ROM-matching lab with >= 2 windows | up to 537 | 4/9 (J, L, M, Q) |
| 5 | 499 | SE5 rom28/29 `BattleScript_NoMovesLeft+0x3` | T2G 7598 d59/d65/d71 (+17), T2G 2265 d92 (+17) | Struggle: all PP spent, `NoMovesLeft` print opens +17 rows late; OFF has the same head (T2M 3375 d44 100, T2J 5641 d64 17). Lab: needs a 0-PP mon (the labs cannot set PP), so this one needs a ROM-driven state | 499 ON + 117 OFF | 3/9 (G ON; J, M OFF) |
| 6 | 272 | SE176 rom94/714/980 `BattleScript_MoveUsedIsConfused+0xc` | T2M 7918 d31 (+3), T2M 777 d5 (-3), T2F 1127 d10 (-9, after Paralyze) | cnf6/cnf8 Left lists (the hurt head, a confusion head behind a paralysis head) | ~272 | 2/9 (F, M) |
| 7 | 256 | SE119 rom349/714/1027 `BattleScript_MoveUsedIsParalyzed+0x8` | T2F 5669 d4 (-4, 191, Thunder), T2O 9077 d40 (-5), T2N 4057 d5 (-5) | the "fully paralyzed" print/animation after a damaging head: engine 4-5 rows early. New. Lab: paralysed mon repeatedly attempting a move until the 25% | ~256 | 3/9 (F, N, O) |
| 8 | 256 | SE212 rom118/149/341 `BattleScript_MoveUsedIsInLove+0xc` | T2G 6737 d12 (-12, 142), T2Q 7170 d9 (-3), T2Q 8373 d43 (+3) | the infatuation print (t2g1's "next" lead); Attract setup then the immobilised turn | ~256 | 2/9 (G, Q) |
| 9 | 202 | SE242/219 rom617/1158/981 `BattleScript_DamagingWeatherContinues+0x12` | T2O 4669 d4 (+3, 123), T2L 1489 d13 (-3), T2J 4456 d5 (-3, SE 219) | pz1's weather tick, leftover +-3 | ~202 | 3/9 (J, L, O) |
| 10 | 191 | SE176 rom222/329/899 `BattleScript_ThrashConfuses+0x7` | T2M 4963 d16 (+9, 104), T2M 7918 d7 (+4), T2M 6261 d4 (+3) | cnf8 Left: Thrash/Outrage ending in confusion | 191 | 1/9 (M only) |

Next in line: Shadow Ball head 190 (T2I 1732 d10 +20, T2N 7298 d17 -7; 2/9), Petal Dance head 189 (T2F 9241 d6 / 1127 d8, T2M 7918 d6, T2O 6299 d0; steps -3/-3/+3/+10; 3/9), `EffectToxic+0x50` 160 (T2O 1034 d12, 9300 d12; -3), `WhiteHerbRet` 151 (T2I 8561 d3 +5), Snore head 144 (T2F 8794 d4), `DoHitAllWithUndergroundBonus` 136 (T2J 9724 d9 -8, T2M 4963 d6; 2/9), `ItemHealHP_Ret+0x7` 127 (T2F 3979 d3, T2N, T2Q; +3 each; 3/9, hic9's Left), `EffectRestoreHp+0xa` 124 (T2G, T2N). The other generic `HitFromAtkAnimation+0x1` heads (Wrap 127, Water Pulse 126, Iron Tail 70, Night Shade 64, Knock Off 51, Spark 42) are single windows with different signs (-17..+20), no common rule found. Nightmare (gen:121) T2J 5641 d38..d53 (-9..-13, 89) and the Leech Seed gen:180 T2O 5928 d20..d41 (-4 x7, 210) are still present in `rank2-on.txt` as windows, not first rows.

**Scene OFF (kept 1,168 mass)**

| # | mass | first changed ROM row | decisions | shape and site | expected delta | recurs |
|---:|---:|---|---|---|---:|---:|
| 1 | 517 | SE12/13/14 `BattleScript_HitFromAtkAnimation+0x1` after `Pausex20` | 27 decisions, steps -20..+8: T2J 3431 d19 (-12, 87), T2F 5404 d29/d21 (-11/-10), T2F 9241 d6 (+8), T2Q 8490 d0 (-8), T2L 5096 d21, T2F 72 d5/d13 (-9/-17), T2M 7921 d14 (-20), T2I 412 d14, 8561 d3, T2G 7808 d11 | pz1 landed only the +62..65 form of the OFF second animation; the smaller head steps remain. One rule if it exists is the OFF hit-animation head after a move-animation Pause (`battleResolutionPresentation.ts`) | up to 517 | 9/9 (F, G, I, J, L, M, N, O, Q) |
| 2 | 117 | SE5 rom27/29 `BattleScript_NoMovesLeft+0x3` | T2M 3375 d44 (+17, 100), T2J 5641 d64 (+17) | Struggle head, same as ON #5 | 117 | 2/9 |
| 3 | 117 | SE239 rom326/760/934/941 `BattleScript_StatUp+0x7` | T2F 3870 d9 (-43), T2Q 4333 d2 (-35, 36), T2F 5282 d6 (-34), T2O 9300 d7 (-38, stale cmp) | a berry's stat raise after `BerryStatRaiseEnd2`: the engine plays SE 239 34..43 rows early. New. Lab: a stat-raising berry eaten in OFF (not yet staged) | 117 | 3/9 (F, O, Q) |
| 4 | 49 | SE239 `BattleScript_StatUpPrintString+0x0` | T2O 4669 d9 (-3), T2J 3431 d26 (-16), T2N 3143 d27 | stat-up print | 49 | 3/9 |
| 5 | 48 | SE13 `BattleScript_DoSelfConfusionDmg+0x7` | T2L 4664 d11 (-10), T2L 1609 d4 (-5) | confusion self-hit | 48 | 1/9 |
| 6 | 44 | SE5 `BattleScript_FaintTarget+0xc` | T2L 1364 d12 (-16) | the rcp8 shape (a faint print after a hit) | 44 | 1/9 |
| 7 | 37 | SE239 `BattleScript_AllStatsUpAtk+0xa` | T2O 9106 d16 (-6) | | 37 | 1/9 |
| 8 | 20 | SE90 `BattleScript_DoTurnDmg+0xd` | T2L 9558 d11, T2G 8135 d3 | | 20 | 2/9 |
| 9 | 19 | SE5 `BattleScript_MoveEffectParalysis+0x7` | T2N 4314 d14 (-17) | | 19 | 1/9 |
| 10 | 16 | SE13 `BattleScript_DoFutureAttackHit+0x0` | T2M 5824 d3, T2J 3431 d21 | | 16 | 2/9 |

(Next: `SpeedBoostActivates+0x7` 14, T2J 4456 d19 +14.)

### Which t2g1 leads still recur

1. Two-turn release head: recurs; sth1 left it (ON #3, 6/9) and the charge-turn SE 175 shows up as ON #2 (2/9).
2. Sleep family: `MoveUsedIsAsleep` recurs (ON #4, 4/9); `YawnMakesAsleep+0x2` is 93.
3. First text print 16-17 rows early: fpr1 landed it; only T2N 3143 d26 -7 remains (OFF `StatUpPrintString` 49).
4. Confusion SE 176: smaller, in T2F, T2M, T2L (ON #6, #10).
5. NoMovesLeft Struggle (T2G): recurs (ON #5), and now also in OFF (T2J, T2M).
6. Held-item heal SE 152: small, in `ItemHealHP_Ret`, `WhiteHerbRet`.
7. Weather / wrap tick: ON #9, 202.
8. Leech Seed gen:180 (T2O 5928): the 7 windows remain.
OFF Pausex20: reduced to OFF #1 (517, 9/9). In-love SE 212 (t2g1's next lead): recurs (ON #8). New this run: Refresh +37 (ON #1), `MoveUsedIsParalyzed` head (ON #7), OFF berry `StatUp` (OFF #3).

### Verification, tools and PAPERCUTs

Tools committed in `tools/integration/t2f1/`: the t2g1 set re-keyed, plus `anloop.sh` (resumable an9 over several corpora of one score9 run), `pq.sh` (resumable probe queue with a time cut-off), `firstrows2.py` (the first changed row per decision for either scene, STALE flag for old cmps), `leads.py` (group by first-row label, `--by-cause`). Evidence (git-ignored): `.integration/evidence/t2f1/` (`an-*`, `rank2-{on,off}.txt`, `dump-*`, `firstrows-*`, `probes-*.log`, `table-*`) and `.integration/evidence/score9/t2f1-t2f`. `npx vitest run tests/score9CorpusRegistry.test.ts tests/score9Snapshot.test.ts`: 8 passed. No census, build, gate or full test was run.

PAPERCUT: a fresh worktree has no `.integration`; score9/an9/rank need `SCORE9_EVIDENCE` plus per-entry symlinks to the main evidence, and `t2k20/run.sh` hardcodes `MAIN`, so the corpus must also be copied into the main checkout.
PAPERCUT: `an9.sh` rewrites the shared `.run9.sh` / `.an9.sh` in its OUT dir, so two an9 runs cannot share one OUT.
PAPERCUT: `chunk.sh` has no per-seed timeout; one seed ran ~12 minutes and the foreground call outlived the 10-minute Bash cap.
PAPERCUT: `firstrows.py` reads only `p/on`; `probe.sh` names OFF artefacts `*-on.*`.
PAPERCUT: `rank2.py`'s `LANDING` table is per-window and hard-coded, so each landing needs a hand edit and the probes behind both lead tables go stale after every landing.

## rcp11 - two sound-timing recipes from the t2f1 leads (S11, ISSUES #219; LANDED by rec11 (`a30821ed4` a, `64531941f` b); base master `22bd41103`)

Both recipes are saved as patches only. `git diff 22bd41103 -- src tests` is empty on this branch; the labs, generators and patches are committed. Apply from the repo root, a then b (independent: different functions of `src/engine/battleResolutionPresentation.ts`; each applies alone on master and both stack, `git apply --check` for a, b, and a+b all clean).

| recipe | patches (`tools/integration/rcp11/`) | verdict |
|---|---|---|
| (a) t2f1 lead, Scene ON: `BattleScript_EffectRefresh+0x9` SE 239 +37 rows late | `a-recipe.patch` (src), `a-recipe-test.patch` (`tests/rcp11aRefreshCureNoHold.test.ts`) | READY (ON only; OFF unchanged by code path and in every lab; every score9 cell vs `final-e059cef81` +0) |
| (b) t2f1 lead, Scene OFF: berry stat raise (`BerryStatRaiseEnd2` / `StatUp+0x7`) SE 239 plays 34..43 rows early | `b-recipe.patch` (src), `b-recipe-test.patch` (`tests/rcp11bBerryRaiseOffLeads.test.ts`, SE 239 at 536 / 2054 / 998) | READY (T2Q OFF -34 mass, T2F OFF -77, every other cell +0); the foe-side faint shape is corpus-proven (T2F 5282 d6), not lab-proven |

**(a) rule.** A `status` command from a `B_SCR_OP_CUREIFBURNEDPARALYZEDORPOISONED` event (the Refresh cure) gets `REFRESH_CURE_STATUS_TIMING = { minimumFrames: 1 }` instead of the 32-row `STATUS_TIMING` hold, so the Refresh move animation starts one row after the cure like the ROM. Labs (`tools/integration/rcp11/mklabs.py` -> `tools/battle-lab/rcp11-refresh-{psn,brn,par}-{foe,plr}-{on,off}.json`; `labCompare.sh --match-damage`), mass before -> after: par-foe 103 -> 10, par-plr 103 -> 10, brn-plr 1326 -> 140, psn-plr 831 -> 176; psn-foe and brn-foe 103 -> 10 (their engine path differs from the ROM after the first hit, see Left); all six OFF labs unchanged at mass 0. Residual in the labs: SE 239 +6, SE 228 +2, SE 102 +2, print -2 rows (Refresh body table gaps, not fixed here).

**(b) rule.** In `delayBerryRaiseAfterWeatherPrint` (Scene OFF only, `BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS`): the held-item `Pausex20` (33 rows) that precedes the berry raise is also held after a `BattleScript_SunlightContinues` tick message (43 rows, `BERRY_STAT_RAISE_AFTER_SUNLIGHT_PRINT_ROWS`) and after a faint replacement's `switch-in-animation` labelled `BattleScript_FaintedMonSendOutNew` (34 rows, `BERRY_STAT_RAISE_AFTER_FAINT_SEND_OUT_ROWS`), next to the existing Rain / White Herb rows. Labs (`mklabsb.py` -> `tools/battle-lab/rcp11-bsr-{sun,fnt}-{plr,foe}-{on,off}.json`), mass before -> after: sun-plr 43 -> 0, sun-foe 43 -> 0, fnt-plr 34 -> 0 (prints 35 -> 0); the ON labs are unchanged by code path. The foe-side fnt lab stalls at the party menu in the ROM and is left unproven.

**score9** (`SCORE9_HELDOUT` default t2h, never scored; `--base final-e059cef81`; candidates are temp commit objects `refs/rcp11/temp-{a,b}`, not on any branch; 590 s `--wait` polls):

| run | tested commit / srcTree | result vs base |
|---|---|---|
| rcp11a | `26ca333f7f7d9c34465567934df1b6d8032e2c14`, srcTree `b1febe5cc5f0b8d9a9d0c5efcaa63d0a3743bf20` (snapshot c19b4f6fc691726e) | every cell ON and OFF +0 mass / +0 exact, 0 missing, 0 extra. `final-e059cef81` has no T2F cell; against `t2f1-t2f`: T2F ON mass 3,411 -> 3,171 (-240), T2F OFF +0 |
| rcp11b | `f5391bfe1f6dba240452f289a71e5e07285646b5`, srcTree `c6d0514ec6897d5408e10560afe3e6cd94df4527` (snapshot 04b1ec74e85b276f) | T2Q OFF mass 282 -> 248 (-34); T2F (vs `t2f1-t2f`) OFF 565 -> 488 (-77, +2 exact); every other cell +0, every ON cell +0; 0 missing, 0 extra; tuning incl. T2G OFF 4,765 -> 4,731 |

No cell is worse. T2F is the corpus the leads came from (tuning-set gain); T2Q OFF -34 is a corpus that contains the Sunlight / berry shape independent of the labs.

- **Census** (`lsd194Census.sh`, seeds 0..199, a+b worktree tree `0f10e650a6e6dd119d0e9d8fe85fbba21f39b1bd`, `.integration/evidence/rcp11/census/`, digests `census-digest-{on,off}.txt`): eventsDigest + error identical 200 / 200 on and off against `.integration/validation/sv-20261207/census-final/{on,off}-e059cef81`. ON sound digest 0 changed; OFF sound digest changed for seed 83 only; command type-sequence changes 0.
- **Tests** (a+b applied): `rcp11aRefreshCureNoHold`, `rcp11bBerryRaiseOffLeads`, `sub157SceneOffSubstitute`, `iu120RowsMirror`, `animation/liveFaithfulTimingAdapters`, `sa125StatusAnimationCommand` and the neighbouring set: 10 files / 123 tests pass; `npm run typecheck` clean (`.integration/evidence/rcp11/typecheck.log`). The (a) test fails without recipe (a); the (b) test fails without recipe (b) (493 / 2011 / 964 against 536 / 2054 / 998). The full `npm test` / `npm run build` were not run (worker rule).
- **Not applied.** Apply with `git apply tools/integration/rcp11/a-recipe.patch tools/integration/rcp11/a-recipe-test.patch tools/integration/rcp11/b-recipe.patch tools/integration/rcp11/b-recipe-test.patch` from the repo root. Evidence (git-ignored): `.integration/evidence/rcp11/` and `.integration/evidence/score9/{rcp11a,rcp11b}`.

**Left.** (1) T2F ON moved only -240 of the 937-mass Refresh lead; the rest was not investigated. (2) Refresh body gaps SE 239 +6 / 228 +2 / 102 +2 / print -2. (3) psn-foe-on and brn-foe-on labs: `--match-damage` finds no engine seed whose hp path matches the ROM (a manual seed loop 0..15 also found none), so those two are proven only on the first hit (103 -> 10). (4) The foe-side faint berry-raise lab (fnt-foe) stalls at the ROM party menu. (5) Temp refs `refs/rcp11/temp-a` and `refs/rcp11/temp-b` keep the tested commits alive; delete once landed.

PAPERCUT: `labCompare.sh --match-damage` does not search when the engine and ROM hp-change counts differ, and says nothing about it.
PAPERCUT: lab JSON species ids are internal (Shedinja is 303; 292 gives a 72 HP non-faint mon), with no name lookup or validation.
PAPERCUT: the ROM stalls at the faint print and the party-menu replacement unless the trace presses A repeatedly (`[A, W(120)]*14`).
PAPERCUT: `labCompare.sh` swallows engine stderr, so a debug `console.error` in the engine never shows; run `b4mEngine.ts` directly.
PAPERCUT: a fresh worktree has no `.integration`; the evidence has to be created and copied to the main checkout by hand.
PAPERCUT: the score9 base `final-e059cef81` has no T2F cell; use `t2f1-t2f` for T2F.
PAPERCUT: the census leaves ~872 MB `tree/` copies per arm unless `LSD194_FINAL=1`.

## rcp12 - two sound-timing recipes from the t2f1 leads (S11, ISSUES #219; LANDED by rec11 (`21a046945` a, `3a65dc15d` b1); base master `b40b5d499`)

Both recipes are patches only. `git diff b40b5d499 -- src tests` is empty on this branch. Apply from the repo root, a then b (different functions of `src/engine/battleResolutionPresentation.ts`; `git apply --check` is clean for a, b, each test patch, and all four together; a+b stacked tests pass).

| recipe | patches (`tools/integration/rcp12/`) | verdict |
|---|---|---|
| (a) t2f1 ON lead 2: `BattleScriptFirstChargingTurn+0x6` SE 175, -9 rows (player Dig / Fly first charge turn behind a retained locked foe action) | `a-recipe.patch`, `a-recipe-test.patch` (`tests/rcp12aChargeOpenerAfterLockedFoe.test.ts`) | READY (ON only; T2M ON -180 mass, T2F ON -132, every other cell +0, 0 missing / 0 extra) |
| (b1) t2f1 ON lead 7: `BattleScript_MoveUsedIsParalyzed+0x8` SE 119, -4/-5, the Focus Punch pre-pass followed by a paralysed-head print | `b-recipe.patch`, `b-recipe-test.patch` (`tests/rcp12bFocusPunchPrePassParalysisHead.test.ts`) | DO NOT APPLY until score9 rcp12b finishes clean (lab + census evidence good: SE 119 / print -3 -> 0, eventsDigest identical 200/200) |

**(a) rule.** In `sceneOnPlainHitContinuation`, a player charge-turn opener (`isChargeTurnOpener`) after a retained locked foe action is NOT an appended continuation, so it takes the confirm walk (+9). Labs (`mklabs.py` -> `tools/battle-lab/rcp12-{dig,fly}-{gr,pd,th}-{on,off}.json`), print mass before -> after: dig-pd 165 -> 102, dig-th 150 -> 87, fly-pd 90 -> 63 (SE mass 486 -> 306, 441 -> 261, 290 -> 272); the Petal Dance / Thrash gr labs and the OFF lab are unchanged. The test fails without the rule.

**(b1) rule.** In `focusPunchPrePassMessageTiming` the "tightening focus" lead is `5 + u`, u the next print's `instructionExecution`; u was read only for `STRINGID_USEDMOVE`, now also for a `PARALYSIS_HEAD_SCRIPT` print. Labs (`mklabsb.py`, `rcp12-prp-s{1..4}-on.json`, `rcp12-prz-s{1,2,3}-on.json`): `rcp12-prp-s2-on` (ROM seed 2, engine seeds 6 / 16), paralysis head print -3 -> +0, SE 119 -3 -> +0, print mass 395 -> 383 / 375 -> 363; the prz labs (paralysed foe, foe Splash head u=2) are exact before and after. Corpus replay: T2F 5669 d4 SE 119 -4 -> 0, later SEs -5 -> -1 (`.integration/evidence/rcp12/b/p/on/`).

**score9** (`--base final-e059cef81`, t2h never scored, temp commit objects `refs/rcp12/temp-{a,b}`):

| run | tested commit / srcTree | result vs base |
|---|---|---|
| rcp12a | `cb21d2fb6308a1e5336adcf6c7634e1fee8c0a8d`, srcTree `d7595f6d957b3d2c45668e45dfdbdd62cbcb76c1` (snapshot 1e2f24ea6a8d1ef4) | T2M ON mass 2,861 -> 2,681 (-180, +10 exact); every other cell +0; 0 missing, 0 extra. T2F vs `t2f1-t2f`: ON 3,411 -> 3,279 (-132, +5 exact), OFF +0 (`totals-vs-t2f1-t2f.md`) |
| rcp12b | `a636c010cd5e70fb9ef642478565f26fa9666aee`, srcTree `ef2e6f0241aa4c3948cc9a17c7a900aea6c1ef93` (snapshot 211648335226f0f6) | NOT FINISHED at the 04:55 hard stop (about 22 of 40 cells done when the session ended, 0 missing / 0 extra in every finished cell seen). Re-check with `tools/integration/score9/score9.sh --wait rcp12b --base final-e059cef81`; the driver keeps running and writes `.integration/evidence/score9/rcp12b/totals.md` |

- **Census** 0..199 vs `census-final/{on,off}-e059cef81`: (a) eventsDigest + error identical 200 / 200 ON and OFF (`census-a/`); (b) eventsDigest + error identical 200 / 200 ON and OFF, type-sequence changes 0, one battle with changed command timing in each scene (`census-b/`).
- **Tests** (a+b applied): the two new tests, `sub157SceneOffSubstitute`, `iu120RowsMirror`, `animation/liveFaithfulTimingAdapters`, `sa125StatusAnimationCommand`, `sth1FoeLockedMissAfterDigChargeGap`: 7 files / 81 tests pass; `npm run typecheck` clean. Each new test fails without its rule. Full `npm test` / `npm run build` not run (worker rule).
- **Not applied.** `git apply tools/integration/rcp12/a-recipe.patch tools/integration/rcp12/a-recipe-test.patch tools/integration/rcp12/b-recipe.patch tools/integration/rcp12/b-recipe-test.patch` from the repo root. Evidence (git-ignored): `.integration/evidence/rcp12/`, `.integration/evidence/score9/{rcp12a,rcp12b}`.

**Left.** (1) b2: the confusion -> paralysis head (T2O 9077 d40, print -3 / SE -4) needs a paralysis-head case in `preMoveConfusionToUsedPrintRows` (about +3 rows); located, no fix or lab. (2) T2N 4057 d5 (faint after Ice Beam) unexplained. (3) `--match-damage` returns NOSEED for the (a) labs. (4) Temp refs `refs/rcp12/temp-a` and `refs/rcp12/temp-b` keep the tested commits alive; delete once landed.

PAPERCUT: `score9.sh --wait` with a 590 s tool timeout still left the call running past the Bash cap once; a 240 s call was moved to the background by the harness.
PAPERCUT: `rst197CensusDelta.py --digest` against a missing baseline dir prints "0/0 identical" instead of failing.
PAPERCUT: `score9.sh --wait X --base B` overwrites `totals.md`; a second base needs a manual copy.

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
