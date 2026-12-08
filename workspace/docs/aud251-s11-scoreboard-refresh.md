# aud251: S11 (audio) T2 scoreboard refresh (measurement + one controller fix)

Tested tree: `466ad7724` (tree `683edf05c`), oracles Battle Scene ON `:8012` / OFF `:8014`. Evidence (ignored dir): `.integration/evidence/aud251/` =
`chain/<seed>-<scene>.{req,setup,engine,drive,frozen,tl,cmp,snd}.json` (T2 runs), `chain/summary.log`, `scoreboard.{txt,json}` (first pass, no tail), `scoreboard4.{txt,json}` (final, with tail), `toprows.txt`, `tail/` (Part 2 ROM windows).
Baseline: `docs/aud248-s11-scoreboard.md` (tree `3bf10bbcf`, its Part 1 table). Since then: aud248 Part 2 (stat-change SE emitter), aud249 / aud250 (general
animation SEs), aud242h-l (move-SE lifetimes), cry2 (cry-task samples), psn2.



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

## rec9 (2026-12-06, ts lane): rcp7 (a) and rcp8 landed, one commit each (base `3d4c410d8`, engine src == `9e930343e`)

**Landed:** `f61100e93` rcp7 (a) (Wish heal print after a failed Wish, +4 ON / +14 OFF; test `rcp7aWishHealAfterFailedWish`), `b185d526f` rcp8 (crit print -> Uproar secondary print +4, both scenes; test `rcp8CritUproar`), `cae61b3fe` (rcp8 test only: `events` typed `any[]`, the patch failed `npm run typecheck` with TS2339). rcp7 (b) NOT applied (measured regression). Both source patches applied clean from the repository root; rcp8's test patch has root-relative `tests/` paths, so apply it with `git apply --directory=workspace` (from `workspace/` git silently skips it). Evidence (git-ignored): `.integration/evidence/rec9/`.

**score9** (`SCORE9_HELDOUT=t2q score9.sh rec9 both`, snapshot of `b185d526f`, vs `final-9e930343e`; T2J vs `t2j1-t2j`): 0 missing / 0 extra in all 34 cells. Only moves: **T2L ON 2,510 -> 2,312 (-198, +3 exact)**, **T2T ON 391 -> 379 (-12, rcp7a)**; T2L OFF mass 541 -> 541 (exact -3); everything else, T2Q (3,105 / 288) and T2J (3,297 / 624) included, +0. Tuning ON (no T2P / T2Q) 7,623 -> 7,611; incl. T2L 20,482 -> 20,272; OFF unchanged (1,332 / 3,163).

**Census** 0..199, both scenes, vs `census-final/{on,off}-9e930343e`: eventsDigest + error identical 200/200, no type-sequence change; sound digest changes only seeds 19 / 100 / 148 (the Wish seeds); rcp8 changes no census seed.

**Labs** (`labCompare.sh --engine-seed 0 --match-damage [--max-seed 800]`, mass before -> after): ibl1-ib-a-wish-off 56 -> 0, ib-a-wish-on 54 -> 6, ro-a-wish-off 56 -> 0, ro-a-wish-on 134 -> 22, lst2-wish-on 52 -> 32 (before measured for three, the others from the rcp7 section); rcp8-uproar-on-s5 / s9 SE mass 19 -> 15, rcp8-uproar-off-s5 / s9 5 -> 1 (s7 and s3 / s12 measured after only: 15 / 1 / 0 / 1).

**T2L OFF exact -3 is not a recipe regression: it is a masked error uncovered.** Only seed 1364 changes in OFF (cmp.json: one engine frame row; row level: `rows1364.py` in the evidence dir). Six sound rows move by 4, mass-neutral: d12 cry 153 / SE 16 and d16 SE 13 go -5 -> -1 (the Uproar-print rows the recipe targets), while d16's next-turn Uproar hit SE 13, faint cry 176 and faint SE 16 go 0 -> +4. The ROM probe (`probe/p/off/1364-d16.cmp.txt`) shows d16 is a two-turn Uproar: the PrintUproarOverTurns print is exact at 525 (ENG 525 vs ROM 525 after the fix), but the next turn's first hit SE is ROM 699 / ENG 703. The engine gap from the PrintUproarOverTurns print to that SE is 178 against the ROM's 174; the old -4 carried from the crit hand-off hid it. The same +4 shows in the Scene ON base probe (`t2j1/an-t2l/p/on/1364-d16.cmp.txt`: foe hit SE -5 at 630, then -1 at the next turn's 934). It is a separate lead (Uproar's later turn: PrintUproarOverTurns print -> turn end -> next turn's EffectUproar hit, engine +4), one seed, no lab shape yet, so no rule was added. T2L ON still improved by 198 with it present.

**Tests:** both recipe tests, `rcp2CritKnockOff`, `liveFaithfulTimingAdapters`, `sub157`, `iu120RowsMirror` (no mirror entry; neither recipe touches a timing table in `tests/helpers/iu120Rows.ts`), the importer set (`battleResolutionPresentation` direct importers + the five helpers' importers, 409 files in 9 batches) and the three script-running tests pass with no re-pin; `npm run typecheck` clean (after the test fix); `npm run test:gate` 361 files / 2,851 tests pass. `npm test` / `npm run build` not run (step rules).

**Left:** the Uproar later-turn tail above (+4, T2L 1364 d16); rcp8's second half (re-lab Spark, Iron Tail, Seismic Toss / Night Shade for carried head offsets); rcp7 (b) per-foe-move release gap; rcp9 shape A (do not apply); the t2j1 ranked leads.

## t2i1 (2026-12-06, integration lane): T2I, a sixth fresh 28-seed tuning corpus; corpus registry; T2I totals on the FREEZE engine; T2N + T2O + T2M + T2L + T2J + T2I ranked leads

Measurement + tools only: `git diff 3d4c410d8 -- src` is empty; `tests/` gains `score9CorpusRegistry.test.ts` and one line in `score9Snapshot.test.ts`. Engine src tree `12415010d4ba1b4579e7729b97e6d793dcf37e7f` (== `9e930343e`).

### Draw
`tools/integration/t2i1/` is a re-keyed copy of `t2j1` (`random.Random(20261214)`, T2J literal set added to `SKIP`, Brain seeds `seed % 49 in {26, 33}` skipped, `excluded-candidates.txt` regenerated 912 -> 972 seeds: t2j1's list + t2j1's first-60 draw + every seed named in any evidence corpus). One ON and one OFF queue, identical seed lists.
- T2I seeds (ON = OFF, 28 each): 1508 4993 5606 1185 623 2704 1334 4905 9087 1000 8988 412 1928 1869 9371 545 8480 6667 3019 2790 1732 502 8561 3265 9308 1808 5146 7423.
- One reject: ON seed 3539 (candidate 25; frame cap 80000, ROM diverged at decision ~77, matched 76 of 96). Its OFF pair was dropped to keep the lists identical; 7423 replaced it. No other rejects. Evidence: `.integration/evidence/t2i1/corpus/`.

### Corpus registry (`tools/integration/score9/corpora.tsv`)
One tab-separated file (key, dir, expect, group) read by `score9.sh` (pure bash), `table.py` and `an9.sh` / `pool.py` / `prevstep.py` / `rank*.py` / `wins.py` in `t2i1` (via `corpora.py`). Adding a corpus is one line; the cumulative "tuning corpora incl. T2P + ..." sums are derived. `table.py` output is byte-identical to the old one on `final-9e930343e`, `t2j1-t4`, `t2j1-t2j`, `mid-b804f32ca` in both held-out modes (old NAME dirs still render). Tests: `score9CorpusRegistry.test.ts` (3: shape, table.py derivation, hermetic repo where one appended line scores a new corpus and adds its sum) and `score9Snapshot.test.ts` (3) pass. The older per-draw `t2*1` tools and `t2k20/run.sh` keep their own lists (untouched).

### T2I score (`SCORE9_HELDOUT=t2q tools/integration/score9/score9.sh t2i1-t2i both --corpora t2i --tree 2bc8996eb --fresh`)
Snapshot id `71bc4a4a7d22a095`, srcTree `12415010d4ba1b4579e7729b97e6d793dcf37e7f`; both scenes aligned 28/28.

| scene | exact | offset | missing | extra | offset mass |
|---|---:|---:|---:|---:|---:|
| ON | 4,874 | 1,389 | 0 | 0 | 3,710 |
| OFF | 1,018 | 184 | 0 | 0 | 468 |

Parity gate: 0 missing / 0 extra rows in either scene (nothing to class). T2I is the new-corpus baseline on master's engine.

### Ranked leads (T2I + T2J + T2L + T2M + T2N + T2O; `rank2.py`)
Exclusions: t2k27 classes, Metronome, Hyper Beam, and the rcp8 shape T2L s1364 d16 (crit print -> Uproar print, recipe landing; -108). The rcp7(a) Wish-heal shape (heal after a failed Wish print) occurs in no window of these six corpora (T2O s5928 Wish -> Leech Seed -4 is a different shape). ON: 344 windows, kept 273 (own+tail 9,614; excluded t2k27 2,953, Metronome 427, rcp8 108). OFF: 121, kept 82 (1,045; t2k27 1,051, rcp8 5). T2I ON kept 44 windows, mass 2,382. Tables: `rank2-on.txt`, `rank2-off.txt`, `dump-*.txt`, `firstrows.txt` (the ROM label of the FIRST changed row for all 68 ON probes, `firstrows.py`). Many "windows" are one cause carried forward (T2I 4993 has ten `gen:180` -5 windows = one Leech Seed shape; 5146 `WrapTurnDmg` -9, 8561 `FaintTarget` -10, 2704 `FaintTarget` +6 are carried offsets); the leads below are the cause rows. Recurrence = fresh corpora (of 6) with that first-changed-row label in a probed window, or in the kept dump where noted.

| # | lead (ROM first changed row, label) | step | recurrence | ON mass (dump) | T2I |
|---|---|---|---|---|---|
| 1 | Leech Seed tick, `BattleScript_LeechSeedTurnDrain+0x7` SE180, after a Rain tick (`RainContinuesOrEndsEnd`) or a Wish heal (`WishComesTrue`) | -5 (x10 T2I 4993 / T2N 7158 d3), -4 (x8 T2O 5928), +4/+5 (T2I 4993 d26, T2N 3143 d17) | 5/6 in dump (all but T2J); 3/6 probed (T2I, T2N, T2O) | 1,604 (26 windows) | yes, 4993 d9..d26 |
| 2 | Dig / semi-invulnerable body, `SecondTurnSemiInvulnerable` -> `HitFromAtkAnimation+0x1` (SE141) and `FirstTurnSemiInvulnerable` -> `DamagingWeatherContinues` | mixed sign: -15, -11, -9, -8, -6, -5, +3, +4, +11 | 6/6 (21 probes with the chain) | 918 (17) | yes: 412 d14 -6, 2704 d5 +11 |
| 3 | OFF hit / move-animation head, `ctl-hit:13@hit-animation` after a start head (16 windows, 229) and `@move-animation` (24 windows in dump 326) | -7..+17 | 5/6 (T2I/J/L/M/O) | OFF 229 + 126 | yes: 1732 d10 (-11), 9308 d18 (-26) |
| 4 | Weather tick after a send-in / first charge turn, `DamagingWeatherContinues+0x12` SE242, `RainContinuesOrEndsEnd+0x0` SE127 | -26 (T2I 9308 d18, after `FaintedMonEnd`), -34 (2704 d16, after HP-drain `MoveEnd`), -3, +3 | 4/6 (T2I/J/L/O) | 463 (SE242) + 280 (SE127) | yes, the two largest single windows |
| 5 | Held-item / berry heal print, `ItemHealHP_Ret+0x7` / `BerryStatRaiseEnd2+0x7` / `WhiteHerbRet+0x7` SE152; includes Icy Wind +4 (x6) | +4 (Icy Wind -> item heal), +5, +19, -10 | 6/6 for SE152 (probed first rows in T2I, T2J, T2L, T2O; T2M, T2N in the kept dump); Icy Wind +4: 4/6 | 404 + 208 | yes: 4905 d2 -10, 8561 d3 +5 |
| 6 | Asleep head, `BattleScript_MoveUsedIsAsleep+0x8` SE197 | -8..-13 (T2J 4456 x8), -9 (T2I 9308 d4), +3, +6, +8 | 3/6 (T2I, T2J, T2L) | not summed | yes: 9308 d4 -9 |
| 7 | Confusion print, `MoveUsedIsConfused+0xc` / `ThrashConfuses+0x7` / `MoveEffectConfusion+0x7` SE176 | -10, -3, +3, +4, +9 | 3/6 (T2J, T2L, T2M) | 215 (4) | no |
| 8 | Nightmare tick, `BattleScript_NightmareTurnDmg+0xc` SE121 (after an asleep head + `MoveEnd`) | -10 constant (T2J 5641 d2, d10; T2I 6667 d15 after a +2 carry) | 3/6 in dump (T2I, T2J, T2L) | 170 (16) | yes: 6667 d14 / d15 |

Next after these: poison / toxic secondary SE148 (`MoveEffectPoison+0x2` T2I 8561 d9 -5; `EffectToxic+0x50` T2O 1034 d12, 9300 d12; 2/6), Shadow Ball bodies (450, T2I/J/N), Razor Wind (202, T2J/T2O), Ice Punch (T2J only).

Lab shapes to build, in order: (1) Leech Seed + Rain, then Leech Seed + Wish (two sets; ROM step -5 and -4 on the first changed row); (2) Dig two-turn with a 1-turn weather tick afterwards; (3) the rcp9 line for the OFF head (rcp9 measured one Struggle sub-shape, NOT RECOMMENDED); (4) a faint -> send-in + weather (Sandstorm / Rain) lab; (5) held-item heal after a hit (Icy Wind + Sitrus); (6) a sleeping attacker (Sleep Talk excluded); (8) Curse -> Nightmare tick.

### t2j1 leads in T2I
| t2j1 lead | recurs in T2I? |
|---|---|
| 1 Dig / underground body | yes (412 d14 -6, 2704 d5 +11; 2 of 44 windows) |
| 2 two-turn release / tick after a charge turn | no separate window; only through Dig |
| 3 confusion SE176 | no |
| 4 OFF hit / move-animation head | yes (OFF 1732 d10, 9308 d18, 8561 d9) |
| 5 Leech Seed tick `gen:180` | yes, the dominant T2I shape (4993: ten -5 windows, 777 mass) |
| 6 held-item heal `gen:152` / Icy Wind +4 | yes (4905 d2, 8561 d3; one Icy Wind) |
| 7 plain hit bodies | yes as carried heads (`HitFromAtkAnimation+0x1` first row in 1732 d10, 5146 d1, 1928 d51, 412 d14, 2704 d5); rcp8 says carried, not a body rule |
| 8 asleep head after an item-heal tail | the SE197 head recurs (9308 d4 -9), not the item-heal tail |

### Verification
`npx vitest run tests/score9CorpusRegistry.test.ts tests/score9Snapshot.test.ts`; `git diff 3d4c410d8 -- src` empty; no test:gate / build / census / full npm test. Evidence (git-ignored): `.integration/evidence/t2i1/` (copied into the main checkout), score9 run `.integration/evidence/score9/t2i1-t2i/`.

PAPERCUT: adding a corpus meant hand-editing the corpus map in five files per draw; `corpora.tsv` fixes score9.sh / table.py / an9.sh and the t2i1 tools, but the older `t2*1` tools and `t2k20/run.sh` `SRC` still carry their own lists.
PAPERCUT: score9 reads corpora from the MAIN checkout's evidence, so a worktree draw must copy `corpus/` there before it can score.
PAPERCUT: `runq.sh` re-queues a candidate that was dropped because the other scene rejected it unless a reject marker exists first.
PAPERCUT: a recursive glob over `.integration/evidence` is slow enough that the tool call was auto-backgrounded; the 10-minute foreground limit forced chunked queues (`chunk.sh`, `pq.sh`).
PAPERCUT: `labels.py` prints one probe at a time; `firstrows.py` now gives one line per window.

## hic8 (t2j1 "lead 6": the Scene ON held-item heal SE 152, two shapes landed, three left)

Step hic8, ts lane, main tree. Found with `t2j1/labels.py` on the probe cmp.txt files, split by predecessor shape. Both rules are Scene ON only; they sit in the ON lead chain of `battleResolutionPresentation.ts` beside hic5 / hic6 / hic7 and undo none of them.

| shape (first changed row) | windows | lab | lead | commit |
|---|---|---|---|---|
| Shell Bell / Leftovers chain (`ItemHealHP_Ret`) right after a `BattleScript_StatDown` print (MoveEnd receipts between): continue lead 9 -> 5 (`HELD_ITEM_EFFECT_AFTER_STAT_DOWN_PRINT_LEAD_FRAMES`) | Icy Wind rows +4 x5 (T2J 1156, T2L 8996 d8..d10, T2O 7361), T2L 8996 d9, T2O 7361 d3 | bsr3-sbell-on | 5 | `38d92902c` |
| end-turn Leftovers right after the player's Baton Pass send-in (`switch-in-animation` of `BattleScript_EffectBatonPass`, then MoveEnd receipts): restart lead 15 -> -4 (`HELD_ITEM_EFFECT_AFTER_BATON_PASS_LEAD_FRAMES`) | T2J 7700 d14 (+19) | hic8-bpass-on / -off (new, `tools/integration/hic8/mklabs.py`) | -4 | `5fb0b93d1` |

**Labs** (`labCompare.sh --match-damage`, mass before -> after): bsr3-sbell-on 20 -> 0 (exact 14 -> 19, the heal animation starts at 969, SE 152 ROM 982, print 1188, PRINTS exact); hic8-bpass-on 105 -> 10 (the heal chain and the next turn exact; the residual 10 is a pre-existing -1 on the turn-1 hit -> Leftovers chain plus the "Go!" print row the engine does not emit, both outside this step). **OFF:** hic8-bpass-off is exact (SE 6 / 6, mass 0, damage equal; one print -1 at the Leftovers print, row 2125), and the StatDown Shell Bell OFF was bsr3's (hold 5 rows less), so both rules stay ON-only and `tests/sub157SceneOffSubstitute.test.ts` / trn181 needed no change.

**score9** (`SCORE9_HELDOUT=t2q`, base `hic8base` at c0739560f, final `hic8` at 5fb0b93d1 / the merged HEAD, same `src` tree): 0 extra / 0 missing in every corpus and scene. ON mass T2J 3,297 -> 3,182 (-115, exact +5), T2L 2,312 -> 2,212 (-100, exact +20), T2O 3,523 -> 3,503 (-20, exact +5); every other corpus (T2N, T2M, T2Q held out, T2P, T2R, T2S..T2Z, T2) +0 in ON and OFF. OFF is unchanged everywhere. Tuning total (no T2Q) ON 23,569 -> 23,334 (-235).

**Census** 0..199 vs `census-final/{on,off}-9e930343e` (`LSD194_CENSUS_JOBS=2`, `rst197CensusDelta.py --digest --sound`, evidence `.integration/evidence/hic8/census`, tree copies deleted): eventsDigest + error identical 200/200 in both scenes, type-sequence changes 0. OFF sound changes only seeds 19 / 100 / 148 (rec9's Wish rule). ON sound changes 19 / 100 / 148 (Wish) and 97 (x3), 124, 136, 179: five (223 -> 219, -4) heal-chain rows after a Psychic / Shadow Ball / Octazooka secondary StatDown print, the first rule; no census seed has a Baton Pass followed by an end-turn item heal.

**Tests:** `tests/hic8HeldItemLeads.test.ts` (both leads and the ROM-pinned command starts of the two ON labs); the importer set of `battleResolutionPresentation.ts` (rec9's list plus a fresh grep, 414 files in 8 batches of <= 52, incl. tests/animation/**) passes with no re-pin; sub157, iu120RowsMirror (no table touched), lbrd, randomRoundSoak*, liveFaithfulTimingAdapters, hic4..hic7, bsr1 / bsr3, sbr2 and the three script-run tests green; `npm run typecheck` clean before each commit; `npm run test:gate` 361 files / 2,851 tests pass. `npm test` / `npm run build` not run (step rules).

**Left (not landed, no proven lab shape):**
- T2O 9300 d7 (+6) and T2J 4649 d0: a stat-raise berry (`BerryStatRaiseEnd2+0x7`, SE 152) chained after a White Herb in the same MoveEnd loop. The ROM needs lead 8 against the engine's restart 15, but bsr3-wh-on's engine run does not reproduce the ROM's Endure hit (1 of 21 SEs, `wh0` in the evidence dir) so there is no ON lab; a shape-C lab needs a different move set. No cmp.txt exists for T2J 4649.
- T2N 3937 d13 (+3) and T2N 3143 d6 (-5): no first-row probe (3937 has no cmp.txt, 3143 only d17 / d26), so whether they are carried offsets is unknown.
- Icy Wind rows outside the T2J / T2L / T2O windows above are covered by the same StatDown rule but were not individually re-probed.

## wtk1 (t2i1 "lead 4": the Scene ON end-turn weather tick after a faint send-in / an HP-drain hit, two shapes landed, one carried, two left)

Step wtk1, ts lane, main tree. First changed rows from `t2i1/firstrows.py` (`.integration/evidence/t2i1/firstrows.txt`) and `t2j1/labels.py`; labs from `tools/integration/wtk1/mklabs.py` (three Rattata L50 vs a foe party of three, the player casts the weather / Spikes and Seismic Tosses; the move cursor keeps its slot between turns, so every turn presses UP / LEFT first). The plain faint -> send-in -> weather tick is already exact (`sdt1-hailko-on` mass 0), so T2I 9308 d18's -26 is NOT a faint-chain carry: it is specific to the Spikes the send-in lands on.

| shape (first changed row) | window | lab | fix | commit |
|---|---|---|---|---|
| `BattleScript_SpikesOnFaintedBattler`'s hp (`orword; healthbarupdate; datahpupdate; call PrintHurtBySpikes`, no `attackanimation`) kept the legacy 28-row floor: ROM glyph = hp command start + bar + 1 + 11 (lab short bar 9 late, corpus long bar 11 early) | T2I 9308 d18 | wtk1-spikes{hail,sand}-{on,off} | `SPIKES_FAINT_HP_TIMING` (no floor, tail 11) | ff2547ded |
| the `DamagingWeatherContinues` line after that Spikes print (end2, SendOutNew end, FaintedMonEnd, the end-turn state machine) sat 16 rows later in the ROM than the engine's chain (both scenes, relative to the Spikes glyph) | T2I 9308 d18 (the -26 = -11 hp - 15 chain) | same labs | `SPIKES_PRINT_TO_DAMAGING_WEATHER_ROWS = 16` in `endTurnChainLeadRows` | ff2547ded |
| `BattleScript_MoveHPDrain`'s `attackstring; pause B_WAIT_TIME_SHORT; orword; healthbarupdate; datahpupdate; printstring`: the bar starts after the pause, so the restored-HP glyph is pause 34 + bar + 3 after the attack print (ROM 3595 -> bar 3629 -> glyph 3683; engine was 34 short and carried it to the Rain tick) | T2I 2704 d16 (SE 127 -34) | wtk1-absorbrain-{on,off} (Water Absorb Vaporeon) | `MOVE_HP_DRAIN_HP_TIMING` (tail 3 + 34) | 6331b5ab5 |
| the Spikes -> Intimidate return (spk1 constant 14) was fitted with the old 28 floor: all three spk1 labs 2 rows late with the new hp timing | spk1 labs | spk1-{foe-on,foe-off,plr-off} | `SPIKES_FAINT_HP_INTIMIDATE_TRIM_ROWS = 2` | 40f6cec24 |

**Labs** (`labCompare.sh --match-damage`, mass before -> after): wtk1-spikeshail-on 84 -> 0, wtk1-spikessand-on 21 -> 0 (every SE, print and the hail / sand tail exact); wtk1-spikeshail-off 12 -> 2 (the OFF Spikes glyph is +1 with tail 11, carried through its weather tail: a scene-split tail of 10 was not worth a scene argument in `hpPrintTailTiming`); wtk1-absorbrain-off 34 -> 0; wtk1-absorbrain-on 173 -> 105 (the MoveHPDrain print is exact; the rest is the foe Tackle on the player in all three turns, a -14 hit SE and a -21 Rain tick that are the same with and without a drain, plus the Tackle body SE the engine has no adapter for: not this lead).

**Both scenes changed, so no ON == OFF pin moved:** `sub157SceneOffSubstitute` / trn181 are Substitute rules and pass unchanged (they are in the key set below).

**Not landed:** (a) T2I 1489 d13 / 4669 d4 (-3 / +3, `FirstTurnSemiInvulnerable` -> `DamagingWeatherContinues`) are dig3's Dig / semi-invulnerable windows, left untouched. (b) T2I 7158 d3 gen:127 is lst3's. (c) T2I 4456 d5 (-3, Rain print after an `EffectSleep` MoveEnd) was not labelled (small); (d) the Rain / Sun print after a Spikes print has the same chain but only the damaging-weather line is measured, so only it gets the 16 rows. (e) Spikes on a Baton Pass send-in (`SpikesOnAttacker`) keeps its 28 floor: no ROM window.

**Census** 0..199 both scenes (`lsd194Census.sh HEAD:on HEAD:off`, `LSD194_CENSUS_JOBS=2`, `rst197CensusDelta.py --digest --sound`, evidence `.integration/evidence/wtk1/census2`): eventsDigest + error identical 200/200 both scenes vs `census-final/{on,off}-9e930343e`, type-sequence changes 0. soundDigest changed ON 19, 63, 97, 100, 124, 136, 148, 170, 179, 188, 198; OFF 19, 63, 100, 148, 170, 188, 198. Against the base `b6fd550fe` (census run in the same way) wtk1's own seeds are 19, 63, 170, 188, 198 in BOTH scenes (seed 19 is also rec9's Wish rule; 97 / 124 / 136 / 179 are hic8's and 100 / 148 rec9's).

**Tests:** `tests/wtk1SpikesSendInWeather.test.ts` (the ROM Spikes / weather glyph rows of the four labs, both scenes); the 59-file key set (the soak files, lbrd, iu120RowsMirror, sub157, liveFaithfulTimingAdapters, cnf3 / ibl1 / wth236 / hic8, the script-run tests, 38 Spikes / weather / drain / faint tests) passes on the final src; `npm run test:gate` 361 files / 2851 tests green. Importer set (456 files, `.integration/evidence/wtk1/all3.txt`): the first 50-file batch hit the 10-minute foreground limit at machine load ~29 (86 files passed, no failure, before the final src), then the key set (59 files) and 5 more batches of 45 (r_00 .. r_04, 225 files, 1,965 tests) passed on the final src: ~340 of 456 files ran green on the final src; r_05 .. r_08 (~140 files) did not run. The one red found along the way was spk1 (fixed, 40f6cec24).

**Left:** the OFF Spikes glyph +1 (scene-split tail); Rain / Sun after a Spikes print; the 4456 d5 shape.

**score9** (`SCORE9_HELDOUT=t2q`, base `wtk1base` at b6fd550fe finished; final `wtk1` at 40f6cec24 started 18:02 and was still running at the 150-minute cap): at 18:33 15 of 36 cells were done, t2 / t2x / t2y / t2z / t2w / t2v / t2u in both scenes and t2t OFF, every total (mass, exact-offset, extra / missing 0) identical to the base; t2t ON onwards, including T2I (the corpus holding both target windows), had not finished. Finish it with `tools/integration/score9/score9.sh --wait wtk1 --base wtk1base` (the run is detached and keeps going).

## lst3 (2026-12-06): the Scene ON end-turn Leech Seed tick after a weather tick or a Wish heal (t2i1 lead 1, ISSUES #219)

Goal: t2i1 lead 1, `BattleScript_LeechSeedTurnDrain+0x7` SE 180 (about 1,604 mass over 26 windows in 5 of 6 fresh corpora): -5 after a Rain tick (T2I 4993 d9..d26, T2N 7158 d3), -4 after a Wish heal (T2O 5928 x8), +4 / +5 (T2I 4993 d26, T2N 3143 d17 after `SunlightFaded`). Presentation timing only; no rule, damage, RNG or event-order change (census eventsDigest identical).

### Labs (`tools/integration/lst3/genLabs.py`, `tools/battle-lab/lst3-*.json`; `labCompare.sh --match-damage --engine-seed 0`)
| lab | before | after |
|---|---|---|
| `lst3-rain5-on` (foe Rain Dance x5; turns 1..4 "It's raining", turn 5 "The rain stopped.") | SE mass 240 (50 offset rows, -5 on the continues turns, +4 on the stop turn) | 0 (70 / 70 exact) |
| `lst3-sun5-on` (Sunny Day x5) | SE mass 50 (+5 on the "sunlight faded" turn; the continues turns were already exact: SUN_CONTINUES is 5 rows longer than RAIN_CONTINUES) | 0 |
| `lst3-rain5-off` / `lst3-sun5-off` | OFF drained print mass 8 / 9 (stop turn +4 / +5) | 4 / 4 (the stop turn is exact; the remainder is a pre-existing +1 on every "continues" turn, left) |
| `lst3-wishrec-on` (seeded Snorlax: Wish, then Double-Edge recoil vs a Battle Armor Kabutops; damage 36 vs 31 differs by a roll, `--match-damage` finds no seed, so absolute rows after the hit are shifted) | recoil print -> heal print ROM 298 / ENG 293, SE mass 194 | ENG 297 (heal print -11 -> -7), SE mass 154 |

### Shapes and commits
| shape | cause | commit |
|---|---|---|
| Scene ON, drain after "It's raining" (`RAIN_CONTINUES`), -5 | the engine's RAIN_CONTINUES command (2 + `GENERAL_RAIN_SCRIPT_ROWS`) ends 5 rows before the ROM's drain exec row | e4cf97204: idle-controller drain +5 (`LEECH_SEED_DRAIN_AFTER_RAIN_CONTINUES_LATE_ROWS`) |
| both scenes, drain after "The rain stopped." (+4) / "The sunlight faded." (+5) | the stop message jumps over `playanimation`; the drain opens 4 / 5 rows late | e4cf97204 (same commit): `LEECH_SEED_DRAIN_AFTER_WEATHER_END_EARLY_ROWS` (ON also shortens the launch lag) |
| Scene ON, Wish heal after a recoil print (T2O 5928 d41, SE 180 -5 -> -1) | the heal command is 205 rows after a failed Wish print (rcp7a) and the same chain after `DoRecoil` was left at 201: the 4 rows are missing after SE 179, the tick itself is local 0 (lst2-wish: heal print +1 -> tick +1) | 2a69ba639: `WISH_HEAL_AFTER_RECOIL_PRINT_LABELS` |

Test: `tests/lst3LeechSeedAfterWeather.test.ts` (ROM SE 180 rows of the rain5 / sun5 labs, OFF drained prints on the stop turns, the wishrec recoil -> heal gap).

### Numbers
- Labs: see the table above. Census 0..199 (`lsd194Census.sh`, `LSD194_CENSUS_JOBS=2`): eventsDigest + error identical 200 / 200 in both scenes against `census-final` at 9e930343e and against the base 624f6df68. Sound changes against the base: seed 106 only (the Rain Dance battle: ON drain 209 -> 214 and 218 -> 214, OFF 44 -> 40); the other seeds changed against 9e930343e (ON 19 / 97 / 100 / 124 / 136 / 148 / 179, OFF 19 / 100 / 148) come from commits between 9e930343e and 624f6df68 (rec9's Wish rule among them). The Wish recoil rule changes no census seed (rare shape).
- score9 `lst3` / `lst3base` (T2Q held out): see the final report; interim run `lst3a` (e4cf97204, the rain commit): T2N ON -100 (exact +10), T2M ON -40 (exact +10), T2O unchanged; the Wish rule alone on T2O ON (`wishchk2`, live tree): mass 3,503 -> 3,443 (-60, exact unchanged), SE 180 -5 -> -1 once, SE 142 x8 -5 -> -3 (still carried -3 behind the heal print).

### Left
1. The other Wish -> tick windows (T2O 5928 d20 / d23 / d26, -3 / -4): not the recoil shape (their ROM captures are no longer on disk); the tick is local 0 after the heal print (lst2-wish), the heal print owns them. Needs a fresh ROM window or a lab of the predecessor.
2. Scene OFF "continues" turns keep the +1 on the drained print after a weather print (ROM 578 / ENG 579 in every rain5-off turn).
3. T2N 7158 d3 stays carried (first changed row is the Roar force-out, -16); T2N 3143 d26 `AlreadyHasSubstitute` (-24) carried.
4. The recoil lab's damage roll cannot be matched (`--match-damage` 0..63); a lab with a crit-free, roll-exact recoil would give absolute rows.

PAPERCUT: `lsd194Census.sh` prints nothing while it runs and its arm dirs are named by short sha, so two runs of the same tree-ish collide in one root; a `--name` would help.
PAPERCUT: `labCompare.sh --match-damage` reports NOSEED without saying which hit's roll or crit made it fail beyond the first differing hit.
PAPERCUT: the t2i1 `reprobe.sh` needs the raw ROM capture, which is deleted after a window is analysed, so a window cannot be re-read a day later without a ROM job.

## ofh1 (2026-12-06, ts lane): rcp9 shape D is the forced handoff's missing used-print hold (Encore press, Struggle with the foe first); landed, both scenes

Step ofh1, main tree, base `2c1562cf0`. Read from the rcp9 OFF probes (`.integration/evidence/rcp9/an-*/p/off/*.cmp.txt`, `hit.py`); evidence (git-ignored) `.integration/evidence/ofh1/` (`recmp.sh` / `sedelta.sh` / `mkbase.sh` re-replay a saved ROM capture on the working tree / the score9 base snapshot and pair SEs per decision; `labs/`, `census/`, `imp/`).

### Cause of shape D's +9 / +11 / +13 spread and the "-1 duration"
- The ROM prints the turn's first used move on the `printstring` row commit + 6 + u (u = the print's instructionExecution: Paralyze-hit Spark / Speed-down-hit Mud-Slap / Icy Wind u = 6, Harden 4, Splash 2). hcr1 / hcr2 hold the stage walk `u - 2` frames on `action-dispatch` (`usedMovePrintLeadAdjust`), so an ordinary turn's message command starts on commit + 7 + u (+13 at u = 6: the exact windows, 9106 d6, 1609 d16, 4314 d14, 3431 d19).
- `usedMovePrintLeadU` returned null for every forced handoff. **+9** = an Encore press (`forced: true` in the drive, FIGHT confirms with no move menu): the fixed walk, no hold, no hit sound lead (T2O s9106 d7 / d9, u = 6: print -4, hit SE -3 in OFF; move-animation -4, body SEs -2 in ON). **+11** (from the dismissing press) = a forced Struggle whose foe acts first: bbk1's 2-frame box hold was fitted on Attract (u = 2) and never took the foe move's own u (T2J s5641 d69 Iron Tail u = 6 -4, T2M s3375 d47 Thunder u = 7 -5).
- The "message duration ROM - 1" is not an error: the engine's message command starts one row after the ROM's print row (the glyph swap, hcr1b) and the next command starts on the ROM's `waitmessage` end row; the hit SE then lands on the ROM's row through the one-tick hit lead. Exact windows show the same -1, so it needs no rule.

### Rule (`battleResolutionPresentation.ts` `usedMovePrintLeadU`, `fe13a48f0`)
An Encore press takes the plain turn's hold and sound leads; a Struggle turn whose foe acts first takes the `u - 2` hold after the box hold but no sound lead (its u = 2 turns, s5641 d65 / d66 / d68, are exact without one); a Struggle that opens the turn keeps its own hold (Struggle's u is fixed). Shared by both scenes: the ON probe of the same Encore window (`t2j1/an-t2o/p/on/9106-d7`) shows the same -4 and goes exact.

### Proof
- Labs (new, `tools/integration/ofh1/mklab.py`: enc276-encore with the player's Splash swapped; foe level-40 Rattata Encores turn 1; labCompare SE mass / print mass, master -> ofh1): `ofh1-encore-harden-off` 2 -> 0 / 10 -> 0; `-harden-on` 2 -> 0 / 7 -> 1; `-icywind-on` 4 -> 0 / 5 -> 1; `-icywind-off` 0 / 0 after with `--match-damage` (seed 39); master gives NOSEED there (its shifted later turn rolls a different hit), start-run 6 / 16.
- Corpus ROM windows re-replayed (whole seed, SE rows per decision, ROM - ENG): OFF s9106 d7 3,2,2,2,2,4,3,2 -> 0,1,1,1,1,0,1 and d9 3,3 -> 0,0; ON s9106 d7 (30 rows, 2..9 -> 0..6) and d9 (2,2,... x27 -> 0); OFF s5641 d66 2 -> 0, d69 4,4 -> 0,0; s3375 d43 1 -> 0, d46 1,1 -> 0,0, d47 5,5 -> 0,0. No other decision of these seeds moves.
- Test `tests/ofh1EncorePressPrintHold.test.ts` (4: the four labs' turn-1 -> Encore-press print gaps 494 / 480, 734, 494, 974; master 492 / 480, 732, 490, 970). Re-pin: `battleResolutionPresentation.test.ts` hcr1b walk, Encore u = 6 walks 13 (was 9; ROM s9106 d7), `ab6cd2122`.

### Numbers
score9 (`SCORE9_HELDOUT=t2q`, `ofh1` on `fe13a48f0` vs `ofh1base` on `2c1562cf0`): 0 missing / 0 extra in all 36 cells; no corpus worse. Mass ON / OFF (d exact): T2 -69 / -8 (+22 / +4), T2V -13 / -1, T2O -133 / -20 (+44 / +8), T2M -123 / -23 (+50 / +11), T2J -79 / -32 (+23 / +9), T2I -86 / -28 (+16 / +7); **held-out T2Q 3,105 -> 2,967 / 288 -> 282**; every other corpus +0. Tuning (no T2P / T2Q) ON 7,609 -> 7,527, OFF 1,330 -> 1,321; incl. T2P..T2I ON 25,691 -> 25,188 (-503), OFF 4,195 -> 4,083 (-112). Table: `.integration/evidence/ofh1/score9-ofh1-vs-ofh1base.txt`.
Census 0..199 vs `census-final/{on,off}-9e930343e`: eventsDigest + error identical 200/200 both scenes, type-sequence 0. Against a `2c1562cf0` arm: commands identical 200/200, soundDigest changes only seeds 119 / 143 / 161 (both scenes).
Tests: the new test; the 374 test files importing `battleResolutionPresentation` (15 batches, tests/animation included) after the one re-pin; enc276ForcedTurnNoMenu, randomRoundSoak* (9), lbrd, iu120RowsMirror (no mirror entry: no timing table changed), sub157SceneOffSubstitute, liveFaithfulTimingAdapters; land97IdleLeadRows / liveShadowRows / playableContactAnimationLifecycle; typecheck clean; `test:gate` 361 files / 2,851 tests.

### Shape A (forced-Struggle dismiss accept time): stopped, harness change recorded
Not applied. Facts: the box is printed in `B_WIN_MSG`, which sets `gTextFlags.canABSpeedUpPrint = 1` (battle_message.c:3016), so an A tap while the line is still typing speeds the print up instead of dismissing it, and only a tap after the last glyph (the `\p` wait) dismisses. The ROM accept time is therefore glyph count dependent (rcp9's `3 + glyphs * k` idea) AND depends on whether an earlier drive tap landed during typing; one ROM probe per name length is still needed (the six seeds rcp9 lists). Whatever rule the engine takes, the ROM replay drive must wait for the same frame: `tools/integration/soundCensusRomReplay.ts:529` waits `phaseElapsed >= NO_MOVES_MESSAGE_HOLD_AT` (constant 29); it would have to call an exported `noMovesMessageAcceptAt(lines)` (from `battleCommandPresentation.ts`, computed from `resolveNoMovesLeftMessageLines`) instead. That file is do-not-edit on this box, so the rule cannot be measured here.

### Left
1. Shape A (above). 2. Shape D's other windows are mid-turn heads, not the turn start: T2M s1698 d6 (-3 after a trap / Wrap turn), T2N s4057 d0 (-13 after a status icon). 3. Shapes B (Dig / Fly second turn OFF) and C (Future Sight hit), out of scope. 4. The remaining -1 rows of s9106 d7 OFF (Razor Wind charge turn after the Encore hit) were -1 relative already.

PAPERCUT: a forced-Struggle foe-first lab is still not buildable: Taunt-forced (enc276-struggle with the speeds swapped) never reached the Struggle turn in the ROM because A taps speed up battle text, so tap-schedule labs drift; ~15 min.
PAPERCUT: a lab-replay test sees the message command start, not labCompare's first-glyph row (and the resolution's command 0 is already the message during the confirm handoff, so a test must also require `lifecycle.phase === "presenting"`), so lab tests pin gaps; ~10 min.

## dig3 - t2j1 lead 1 "Dig / underground second-turn hit" (side lane, presentation timing only; base `d64bb4bf0`)

Three lab-proven rules in `battleResolutionPresentation.ts` (+ one handoff term in `factoryRoundBattleOrchestrator.ts`), four windows classified and left. Census eventsDigest is identical (see below); no battle rule, damage, RNG or event order changed.

**Rules (each proved on a ROM lab, `labCompare.sh --match-damage --engine-seed N`, before -> after):**
1. **The player's Dig strike turn with the foe acting first** (T2J 9065 d24 -5; labs `dig1-player-{shadowpunch,fakeout,harden,bell}-{on,off}`). After the charge turn the ROM starts the foe's first print later than the fixed handoff by a row count that follows the foe's script: a foe attack that misses the digger +5 ON / +4 OFF (`PrintMoveMissed`), a failed Fake Out +4 / +4 (`FailedFromAtkString`), Harden +2 / +1 (`EffectStatUpAfterAtkCanceler`), Heal Bell exact. `DIG_STRIKE_FOE_FIRST_LEAD_ROWS` / `..._SCENE_OFF` + `digStrikeFoeFirstLead` (previous segment ends on MoveEnd and holds the charge script; the player's first message is Dig). ON: shadowpunch exact 8 / offset 22 / mass 45 -> 10 / 20 / 27 (the rest is the carried charge-turn +2 / +1 of the foe's Shadow Punch hit), fakeout 18 / 6 / 24 -> 24 / 0 / 0, harden 16 / 10 / 20 -> 26 / 0 / 0, bell unchanged 27 / 5 / 5 (carried +1). OFF: shadowpunch 3 / 3 / 9 -> 4 / 2 / 3, fakeout 1 / 3 / 12 -> 4 / 0 / 0, harden 5 / 4 / 4 -> 7 / 2 / 2, bell unchanged 3 / 0.
2. **The player's Dig strike turn (no menu, digger underground) right after a Leech Seed drain** (T2M 4963 d21 +5; labs `dig3-leech-*` built by `tools/integration/dig3/mklab.py`, seeds 3..6). The strike starts 4 rows (Scene ON) / 3 rows (Scene OFF) sooner than the fixed handoff: `lockedHandoffDigStrikeAfterTailDelta` (last label `BattleScript_LeechSeedTurnPrintAndUpdateHp`). **The Leftovers twin (ON 2 / OFF 1 rows, lab `dig3-lefty-*`, T2N 7298 d21 +3) was built, lab-exact, then DROPPED (`abbcb81b3`)**: score9 showed it costs T2J ON +255 mass (the carried s4456 window, an item heal then a strike) for -18 on T2N ON; re-scoring T2J ON without it gives -10 vs base. The `dig3-lefty-*` labs stay committed as measurements; T2N 7298 d21 stays +3. SE 141: leech ON +4 -> 0, OFF hit SE +3 -> 0 (lefty, not applied: ON +2, OFF +1). Lab SUMMARY (numbers below measured with the lefty trim in; leech unaffected) leech ON exact 29 / offset 12 / mass 27 -> 30 / 11 / 21, leech OFF 1 / 1 / 3 -> 2 / 0 / 0, lefty OFF 2 / 3 / 5 -> 3 / 2 / 3 (the rest is turn 1's Tackle, which has no live body adapter: lefty is NOSEED in 0..63, so only its turn-2 rows are evidence). A foe-first strike after such a tail is not measured (the trim applies to it too).
3. **The player's Spikes at a digging foe** (T2L 1489 d19 +4; lab `dig3-spikes-{on,off}` = `dig1-foe-harden` with Spikes): the scattered print comes 54 rows after the last SE instead of 58 (the Light Screen at a hidden foe pattern, ctp1), so the print and the foe's strike after it were 4 late: `HIDDEN_FOE_SPIKES_SHORT_ROWS = 4` in `hiddenFoeLightScreenTail`. ON exact 25 / offset 2 / mass 8 -> 27 / 0 / 0; Scene OFF is exact without a rule (no animation), so the rule is ON-only and the ON == OFF pins (sub157 / trn181) did not move.

**Residual on the strike-first path (not changed):** in every player-first Dig strike lab (`stk1-*-dig`, `bdt1-dig-player`, `aud242j-dig-player`, now the leech / lefty labs) the used print is 2 early while SE 141 is exact (ROM glyph -> SE 141 is 56 rows, the engine's 58), SE 13 -1 and the tail -2. This is the old `twoTurnSecondPrintLead` message lead (7 against the ROM's 9) and predates dig3; fixing it needs a body change (print +2, glyph -> animation -2, tail +1) and was not attempted.

**Windows classified, no rule:**
- T2J 4456 d11 -11: a carried -12 from lead 8's wake-up head after an item-heal tail; leave.
- T2J 3431 d15 -8: the foe's Razor Wind release miss after the player's Dig charge. Lab `dig3-rwmiss-{on,off}` (measured, committed, no rule) shows the shape is real but with another sign: the miss print -6, MoveMissed +2, the strike print +2, SE 141 +4. The corpus window has SE 141 -7 (the player woke up before the Dig charge); a rule from the lab would move the corpus window the wrong way, so it stays.
- T2M 7921 d10 (`BattleScriptFirstChargingTurn+0x6` SE 175 -9): the documented shape B press-phase; leave.
- T2J 9724 d9 / d11 (Earthquake on a Dig foe, `DoHitAllWithUndergroundBonus+0xc` -8): the foe's Earthquake as the turn's first action after a poison tick (engine `bodyLead=11`). The Earthquake labs are exact (`ekd1-dig-eqko-on` +1, `cbf1-eqko-on`, `eqk1-eq-f`), so it is the predecessor (turn-end poison), not the Dig; it needs a poison-tick -> foe Earthquake lab, not built.

**Verification:**
- Tests: `tests/dig3DigStrikeFoeFirstLead.test.ts` (10 after the lefty drop: ROM rows of the labs above, engine replay through `b4mEngine.ts`). The importer set of the two changed src files (309 test files, 6 batches of <= 55, `.integration/evidence/dig3/batch.*`), incl. `tests/animation/**`, `randomRoundSoak*`, lbrd, iu120RowsMirror, sub157, liveFaithfulTimingAdapters, fpc1 / dvd1 / hic4 / dig2 / cnf4, aud252, land97IdleLeadRows, liveShadowRows, playableContactAnimationLifecycle, ctp1 / spk1 / sid4: all pass, no re-pin. `npm run test:gate` 361 files / 2851 tests green. `npm run typecheck`: one error, `tests/rcp8CritUproar.test.ts(48,50)` (not touched here, from rcp8 `b185d526f`).
- Census seeds 0..199, both scenes, vs `census-final/{on,off}-9e930343e`: eventsDigest + error identical 200/200 ON and OFF. Against this step's base `d64bb4bf0`: eventsDigest identical 200/200, sound digest changed on seeds 28 / 72 / 110 (the intended SE moves), 0 / 1 changed battles ON / OFF. Output `.integration/evidence/dig3/census{,base}/`, tree/ copies deleted.
- **score9** (`SCORE9_HELDOUT=t2q`, base `dig3base` = `d64bb4bf0`, 0 missing / 0 extra in every cell of every run). Full run `dig3` (HEAD `d8d5cf5fc`, with the lefty trim): T2J ON +255 (3552 vs 3297), T2U OFF +63, T2V ON +20 / OFF +12, T2R +2 / +4, T2J OFF +4; improvements T2M ON -64, T2N ON -18, T2L ON -12, T2U ON -4, T2N OFF -4, T2M OFF -3. Attribution by re-scoring T2J + T2N ON with the lefty branch off (`dig3b`): T2J ON 3287 (-10 vs base), T2N ON 3666 (= base), so the +255 was the item-heal (Leftovers) trim, now removed. Re-score of the affected cells on HEAD `abbcb81b3` (`dig3c`): T2J ON 3287 (-10), T2M ON 3027 (-64), T2M OFF -3, T2U ON -4, T2L ON -12 (from `dig3`, unchanged by the drop); **still worse and NOT attributed (no time left to bisect): T2U OFF 155 vs 92 (+63, seed 2058, the SE / print rows only; hit rows unchanged), T2V ON +20 (seed 3871) / OFF +12 (3871), T2R ON +2 / OFF +4 (seed 1333), T2J OFF +4 (seeds 4456 / 9065)**. The Leech OFF 3 is ruled out for T2U OFF (`dig3d`, Leech OFF zeroed: still 155); the remaining candidate for the OFF cells is rule 1's foe-first OFF extras (`DIG_STRIKE_FOE_FIRST_EXTRA_ROWS_SCENE_OFF` 4 / 4 / 1) (Spikes is ON-only, so it can only be T2V ON); each is lab-exact, so these look like corpus windows where the lab shape is not the corpus shape. First thing to do next: re-score T2U OFF + T2V with the OFF extras (`DIG_STRIKE_FOE_FIRST_EXTRA_ROWS_SCENE_OFF`) zeroed. The T2N 7298 and T2Q cells were not re-run on `abbcb81b3`; T2L, T2N (`dig3` run) as above.
- Census was run on `d8d5cf5fc` (with the lefty trim); dropping a presentation-only trim cannot change eventsDigest, not re-run.

## dig4 - dig3 bisect: rule 1 dropped, the Leech Seed and Spikes rules kept (side lane, presentation timing only; branch base dig3 `d4c3280b3`, merged with master `ff2547ded`)

**Bisect (per-seed rescore of the regression windows, `aud249Rescore.sh` on the live tree with one rule toggled, mass vs the `dig3base` cell; `.integration/evidence/dig4/{head,noOffExtras,noSpikes,noOnRule1,dbg,drop1}/`):** every unexplained dig3 regression is rule 1 (the player's Dig strike turn with the foe first, `digStrikeFoeFirstLead`). With rule 1's OFF table zeroed, T2U s2058 OFF 94 -> 31 (= base), T2V s3871 OFF 21 -> 9, T2R s1333 OFF 18 -> 14, T2J s9065 OFF 15 -> 11 (all = base); with rule 1's ON table zeroed, T2V s3871 ON 50 -> 30 and T2R s1333 ON 30 -> 28 (= base). Zeroing the Spikes rule moves nothing on those seeds (T2V ON stays 50); the Leech Seed trim was already ruled out by dig3 (`dig3d`). T2J s4456 OFF did not move at all (65 = 65; the dig3 "+4" for T2J OFF is s9065 alone).

**Cause:** rule 1 fired on every window as the same shape the labs were built on: the foe's `PrintMoveMissed` print first, previous segment = a foe hit (or Light Screen) then the player's Dig charge, ending on `MoveEnd` (instrumented engine, identical segment labels to `dig1-player-shadowpunch-*`). But the corpus base was already exact or near it at those windows, where the labs were 4-5 rows early. Engine - ROM of the strike's first SE row without the rule, rule 1 added +5 ON / +4 OFF on top:

| window | ON base | OFF base |
|---|---:|---:|
| lab `dig1-player-shadowpunch` | -5 | -4 |
| T2J s9065 d24 | -6 | 0 |
| T2U s2058 | -3 | 0 |
| T2R s1333 | -2 | +1 |
| T2V s3871 | 0 | +1 |

So the ROM gap after the charge turn is not a constant of the foe's script. The difference found: the `dig1-player-*` labs press no button in the strike turn (1100 idle frames), while the corpus ROM driver presses A every 17 frames throughout; the corpus OFF windows (all exact at base) and the ON spread (0..6) look like an A-press phase effect, not a script effect. A lab with the corpus cadence (`.integration/evidence/dig4/lab/`, `mkpresslab.py`: shadowpunch + 1-frame A every 17, phases 0 / 8) was inconclusive: the presses change the battle (damage roll at hit 2 differs, NOSEED in 0..63, extra prints) and `b4mEngine.ts` does not replay presses the way the corpus replay (`--romdrive`) does; not committed. No label-level predicate separates the lab windows from the corpus ones, so **rule 1 is dropped** in both scenes (`3a8323fcd`): `DIG_STRIKE_FOE_FIRST_LEAD_ROWS`, `..._SCENE_OFF` and `digStrikeFoeFirstLead` removed; the `dig1-player-*` labs stay. This gives back rule 1's two gains (T2J s9065 ON -10, T2U s2058 ON -4) and removes all of its regressions. Per-seed check after the drop: all nine windows (2058 on / off, 3871 on / off, 1333 on / off, 4456 off, 9065 on / off) equal the `dig3base` cells.

**Kept:** rule 2 (Leech Seed tail, `lockedHandoffDigStrikeAfterTailDelta`, ON 4 / OFF 3; T2M s4963) and rule 3 (Spikes at a digging foe, `HIDDEN_FOE_SPIKES_SHORT_ROWS` 4, ON only; T2L s1489). Their labs stay at the dig3 'after' values (`tests/dig3DigStrikeFoeFirstLead.test.ts`, now 3 tests: leech ON SE 141 1902, leech OFF SE 13 1773, spikes ON prints 1153 / 1289 + SE 141 1485; the rule-1 cases are removed with the rule). Lefty (dropped in dig3) and the rwmiss lab: unchanged.

**Census** (`lsd194Census.sh`, seeds 0..199, both scenes, `3a8323fcd` = the drop, before the master merge; `.integration/evidence/dig4/census/`): vs `census-final/{on,off}-9e930343e` eventsDigest + error identical 200/200 ON and OFF (sound digest differs on seeds 19 / 100 / 148, the rcp / hic leads already on master's base); vs dig3's base `d64bb4bf0` byte-identical 2/2 shards in both scenes (the two kept rules do not fire in seeds 0..199).

**Merge:** master `b6fd550fe` (rec9 / t2i1 / hic8; doc conflict resolved by keeping both sections, dig3 + dig4 after hic8) in `fc15555c8`, then master `ff2547ded` (wtk1, clean) in `1befe4319`.

**score9** (`SCORE9_HELDOUT=t2q`, base `dig4base` = master `ff2547ded`, candidate `dig4` = merged `1befe4319`; both started 17:12Z, `.integration/evidence/score9/dig4{,base}/` in this worktree, copied to the main checkout at 18:2xZ). **INCOMPLETE at the session cap: 26 of 36 cells per run done** (load average 20-28 on 8 cores). Every finished cell is mass-identical to the base, 0 missing / 0 extra: T2, T2X, T2Y, T2Z, T2W, T2V (765 / 120), T2U (383 / 92), T2T, T2S, T2P, T2R (1047 / 178), T2Q (held out, 3105 / 288), T2N (3641 / 376), ON / OFF. So the dig3 regressions (T2U OFF +63, T2V +20 / +12, T2R +2 / +4) are gone. By 18:25Z also T2O ON 3503 / OFF 458 (= base) and **T2M OFF 449 vs 452 (-3, the Leech Seed trim)**. **Not yet scored: T2M ON, T2L, T2J, T2I.** Expected from dig3 + the bisect: T2M ON -64 / OFF -3 (leech), T2L ON -12 (spikes), T2J ON 0 (rule 1's -10 given back), T2J OFF 0, T2O / T2I unknown. Finish with `tools/integration/score9/score9.sh --wait dig4 --base dig4base` (resumes the same run; the drivers were alive at 18:16Z).

**Tests (final HEAD):** `npm run test:gate` in 6 vitest shards: 361 files / 2851 tests green. Named set on HEAD (22 files / 215 tests: `randomRoundSoak*` (9), sub157, iu120RowsMirror, liveFaithfulTimingAdapters, dig3 (3), dig2, cnf4, fpc1, dvd1, hic3 (hic4's rule), lst2, hic8, wtk1, ctp1) green. Importer set of the two changed src files (467 files: rec9 `all2.txt` ∪ dig3 `all-tests.txt` ∪ direct importers): 165 run and green (batch 00 before the wtk1 merge, b1 incl. all 18 `tests/animation/**` importers, b2), 18 more covered by the gate; **about 285 not run** (time). `npm run typecheck` clean on HEAD (the rcp8 error is fixed on master by `cae61b3fe`). `npm test` / `npm run build` not run (the step forbids them).

## fsg1: the Future Sight / Doom Desire landing head (rcp9 shape C, ISSUES #219)

Base `512d18b31`. The landing's own holds (took-attack print -> `FutureAttackAnimate` -> SE 13) were already exact in the labs (fsl1 / fsk1 / gdm2 untouched); what was wrong is the **head**: the landing's took-attack print opens late when another end-turn step ran right before it. Labs `tools/integration/fsg1/makeLabs.py` -> `tools/battle-lab/fsg1-<shape>-s<seed>-{on,off}.json` (ROM via `labCompare.sh --match-damage`, engine-only re-runs on the saved ROM captures, `.integration/evidence/fsg1/{l1,l2,l3,r1}`).

| shape | commit | rule | labs, SE + print offset mass before -> after (OFF / ON) |
| --- | --- | --- | --- |
| Yawn sleep print -> landing | `fae1a792f` | the landing's took-attack print gets the ywn1 tick rule's +7 (`endTurnTickAfterYawnSleepRows` now also takes `MonTookFutureAttack`) | yawn s1: 7 -> 0 / 40 -> 12 (ON keeps the Yawn print's own -3, SE 13 -2) |
| weather's last hp row -> landing | `37edcf032` | +4 rows (`futureAttackLandingAfterWeatherLeadRows`), +6 per undamaged (immune) weather iteration after the last damaged battler, by turn order (`WEATHER_LOOP_UNDAMAGED_ITERATION_ROWS`) | sand s1: 4 -> 0 / 15 -> 1; sandi-fo (foe Geodude) 10 -> 0 / 39 -> 1; sandi-pl (player Geodude) 10 -> 0 / 39 -> 1 |

Pins: `tests/fsg1FutureSightLandingHead.test.ts` (6 ROM rows: sand OFF print 3804 / SE 13 3949, sand ON print 4042 / SE 189 4155, sandi-fo OFF 3651 / 3796, sandi-pl OFF 3655 / 3800, yawn OFF 3489 / 3634, yawn ON 96 rows from the Yawn print; every case fails without its line). The immune-battler-first order (a Geodude faster than the damaged battler) has no lab (a 0-EV Rattata is still faster than a 252-Speed Geodude), so its `+4` by turn-order slot is the same formula, unproven.

**Corpus windows** (engine-only `rcp9/recmp.sh` on the saved OFF ROM captures): T2L s1609 d16 SE 13 -8 and d21 SE 13 -7 are exact now (the weather -> landing and the Yawn -> landing heads). Not changed: the SE 5 steps at `BattleScript_FutureAttackEnd+0x18` (d16 +14, d21 +15, T2M -8): in every lab the next turn's first print after the landing is exact (sand / yawn OFF), so it is not an engine landing / end hold; it is the corpus replay's press placement after the turn-end (a press-phase / D4 artifact), left. T2M s5824 d3 SE 13 -9 (Wish -> landing): labs `fsg1-wish-s2/s3-off` never match a seed (`NOSEED`; the Wish heal's hp bar length shifts every later row), but relative to the preceding Wish heal print the landing print is exact (s2 +1 / +1, s3 +6 / +6), so the -9 is the Wish chain's own carried offset, not the landing head; left. T2L ON s1609 (Yawn SE 197 -15, `gen:189` -19): the landing head is covered by the yawn-on / sand-on labs; the Yawn print's own -3 and the ON SE 13 +1 after the landing (sand ON 4316 vs 4317) remain unanalysed.

**Census** (`lsd194Census.sh`, seeds 0..199, both scenes, `.integration/evidence/fsg1/census/`): vs `census-final/{on,off}-9e930343e` eventsDigest + error identical 200/200 ON and OFF. vs `512d18b31` (the base): eventsDigest identical 200/200; only seed 99 differs in the sound digest in both scenes, one landing print +10 (`Foe SANDSLASH used ROCK SLIDE!`, an immune Sandslash after the weather's last hp row: 4 + 6, the sandi shape).

**Tests:** `npm run typecheck` clean before each commit. Importer set of `battleResolutionPresentation.ts` (380 files in 16 batches of <= 25, plus the named set: Future Sight tests, `randomRoundSoak`, `lbrd`, `iu120RowsMirror`, `sub157SceneOffSubstitute`, `liveFaithfulTimingAdapters`, land97 / liveShadow / playableContact): all green, no re-pins needed.

**score9** (`SCORE9_HELDOUT=t2q`, base `fsg1base` = `512d18b31`, candidate `fsg1` = `37edcf032`, `.integration/evidence/score9/fsg1{,base}/`): 0 missing / 0 extra in every cell; only T2L moves: **ON mass 2200 -> 2132 (-68), OFF 541 -> 524 (-17, exact +1)**; every other corpus, held-out T2Q included, is mass-identical to the base (+0 / +0). `npm run test:gate` (6 shards, 361 files) green on the final HEAD.

## slp2 (2026-12-06, integration worker): asleep head after a weather move and the end-turn Nightmare tick (t2i1 leads 6 and 8, ISSUES #219)

**Window check** (first changed rows with `tools/integration/t2i1/firstrows.txt` / the probes' `cmp.txt`):
- **T2I 9308 d4 (-9)**: the first changed row is the head itself after a Hail / Sandstorm move's message (`MoveWeatherChange+8` -> MoveEnd -> `MoveUsedIsAsleep`): a real head error, landed below.
- **T2J 4456 d48..d50 (+3 / +6 / +8)**: the ItemHealHP_End2 -> `NoMovesLeft` -> head chain. `labCompare` cannot set PP, so no NoMovesLeft lab can be built (PAPERCUT). Not changed.
- **T2J 4456 d15 / d23 / d26 / d29 and the -8..-13 x8 windows**: the head row itself is exact in the window's own frame (d15: ROM head print 11 / SE 197 106, ENG 10 / 106); the offset comes from the earlier turn-end / press phase (SE 5 presses ENG -13 / -6 / -3 against ROM -9 / -4 / -2 / 0), i.e. a carried offset, not a head error. The lab `slp2-digheal-on` (seed 3 variant, foe asleep, player Dig, Leftovers) reproduces the shape: the head after the Leftovers heal is -2 print / SE exact in turn 2, and the first changed row of the Dig turn is the **end-turn Leftovers print after the charge turn, -11** (`ItemHealHP_Ret+0xa`); the locked head after it is -8 / -6 only because it carries that. That row is Dig / two-turn plus held-item heal territory (excluded here: wtk1, dig4, lst3, hic7 / hic8) so it is **left** (below).
- **T2L 8070 d10 (+3)**: Focus Punch set-up then Sandstorm user's head; `slp1-asleep-focuspunch-on` already shows the +1 / +3, slp1's Left item 3. Left.

**Labs** (`tools/integration/slp2/mklabs.py` -> `tools/battle-lab/slp2-{nmtick,wxhead,digheal}-{on,off}.json` from `hbt1-asleep-foe-on.json`; `labCompare.sh --match-damage`, seeds 31 nmtick / 1 wxhead / 8 digheal):

| lab | before | after |
|---|---|---|
| `slp2-wxhead-on` head print / SE 197 (Hail and Sandstorm) | -11 / -9 | -2 / 0 (SUMMARY mass 188 -> 35; the rest is the lab's Tackle / Rest turn-1 carry) |
| `slp2-wxhead-off` | exact (mass 0) | exact |
| `slp2-nmtick-on` first tick print / SE 121 | -10 / -10 | 0 / 0 (SUMMARY mass 107 -> 87: the second tick keeps the -19 Tackle-head carry the lab's player move has, see below) |
| `slp2-nmtick-off` first tick print | -8 | 0 (mass 0, SE exact before and after) |
| `slp2-digheal-on` (seed 8 / 3) | mass 464 / 50 | unchanged (shape left) |

**Fix** (`src/engine/battleResolutionPresentation.ts`, one commit per shape):
1. `5e41f71d4`: `BattleScript_MoveWeatherChange` joins slp1's `ASLEEP_HEAD_UNCHANGED_ANCHOR_LABELS` and the rcp6c `ASLEEP_HEAD_FAILURE_ANCHOR_LABELS` (head moves back -2 like every sleep lab: print -2, SE 197 on the ROM row). Scene ON only (the rule is Scene ON by construction; the OFF lab is exact).
2. `d20056f90`: `nightmareTickAfterAsleepHeadRows` in `endTurnChainLeadRows`: the `NightmareTurnDmg` print after the sleeper's own `MoveUsedIsAsleep` head (status animation ON / print OFF, then MoveEnd) opens +10 rows (ON) / +8 rows (OFF) later. OFF was measured (print -8, hp bar +102 after it) so it is a separate constant; `tests/sub157SceneOffSubstitute.test.ts` and trn181 needed no re-pin.

**Not changed, why:** the Curse tick (a Ghost Curse tick on a sleeper) has no lab (the fixed species of the lab roster is not Ghost) so only Nightmare is keyed; Sleep Talk excluded as assigned; the Nightmare cast's own turn-1 rows in the labs carry the lab's Tackle -19 (no live body adapter for Tackle, a lab-only carried offset).

**Tests:** `tests/slp2AsleepHeadWeatherNightmareTick.test.ts` (3 tests: wxhead SE 197 on ROM rows 1569 / 2742, nmtick SE 121 on 1260 / 1806 and SE 197 on 1594, OFF tick bar on 1566); the importer set of `battleResolutionPresentation.ts` (rec9's list plus the new test, 410 files in 11 batches of <= 38, incl. tests/animation/**) 4,128 tests pass with no re-pin; sub157, trn181, iu120RowsMirror (no table touched), lbrd, randomRoundSoak*, liveFaithfulTimingAdapters, slp1 / cnf3 / cnf4 / hic7 / rcp6, land97IdleLeadRows, liveShadowRows, playableContactAnimationLifecycle (22 files / 322 tests) green; `npm run typecheck` clean before each commit.

**Left:** (1) the Dig charge turn's end-turn Leftovers print -11 (T2J 4456 d15 .. d29 carry, `slp2-digheal-on` seed 3: asleep head, Dig charge, MoveEnd, `ItemHealHP_Ret+0xa`): in the dig4 / hic7 held-item heal rules, not touched here; (2) NoMovesLeft head +6 / +8 (T2J 4456 d48..d50): no lab possible, labCompare cannot set PP; (3) T2L 8070 d10 +3 (slp1 Left 3); (4) the Curse tick on a sleeper (no Ghost lab); (5) the second Nightmare tick in `slp2-nmtick` after a plain Tackle head still carries the lab's own -19.

**score9** (`SCORE9_HELDOUT=t2q`, base `slp2base` at 40f6cec24, final `slp2` at fad834fe2, same `src` as d20056f90): 0 extra / 0 missing in every corpus and scene, no corpus worse. ON mass T2I 3,334 -> 3,193 (-141, exact +14), T2J 3,182 -> 3,162 (-20, exact +2); OFF T2I 418 -> 410 (-8, the Nightmare tick print); every other corpus (T2, T2X..T2S, T2P, T2R, T2Q held out, T2N, T2O, T2M, T2L) +0 in ON and OFF. Tuning total (no T2Q) ON 26,573 -> 26,412 (-161), OFF 4,203 -> 4,195 (-8).

**Census** 0..199 both scenes (`lsd194Census.sh HEAD:on HEAD:off`, `LSD194_CENSUS_JOBS=2`, `rst197CensusDelta.py --digest --sound`, evidence `.integration/evidence/slp2/census`, tree copies deleted): eventsDigest + error identical 200 / 200 in both scenes, type-sequence changes 0, against both `census-final/{on,off}-9e930343e` (soundDigest differs on the earlier steps' seeds: ON 12, OFF 7) and a fresh census of the base 40f6cec24 (this step alone: Scene OFF byte-identical 200 / 200, 0 sound seeds; Scene ON soundDigest changed in seed 60 only, not individually attributed to the head or the tick rule).

**Gate:** `npm run test:gate` 361 files / 2,851 tests pass; `npm test` / `npm run build` not run (step rules).

## t2h1: T2H, a 40-seed held-out corpus (2026-12-06, measurement + tools only, no src change)
Why: T2Q (16 seeds) moved -29 % last run, mostly from one Metronome rule, so it is a noisy generalization check (`docs/cax31-session-handoff.md` "Next work" 3). T2H is a larger held-out set. Releasing T2Q to tuning is the supervisor's call; T2H is held out and no window of it was ranked or probed.

- Draw: `tools/integration/t2h1/{drawSeeds.py,runq.sh,chunk.sh,excluded-candidates.txt}` = t2i1's draw tools re-keyed (`random.Random(20261215)`, 90 candidates, target 40 per scene; the t2i1 rank / probe tools were not copied). `excluded-candidates.txt` is the union of the old list, every seed named in any `*/corpus` dir or `t2n/` (rejected ones too), every `on.seeds` / `off.seeds`, and the first 60 candidates of every `t2*1/drawSeeds.py` (T2I's own included, so T2I is now excluded; 1032 seeds); Brain seeds (`seed % 49` in 26, 33) are skipped. The 90 candidates overlap none of them. Diff against t2i1: docstring, the RNG seed, a `T2I` set, 90 candidates, the `t2h1` / `T2H_DIR` renames, target 40.
- Seeds (ON and OFF identical, 40 / 40, evidence `.integration/evidence/t2h1/corpus`): 5840 7949 8406 8595 5399 8733 2193 8994 1523 8793 4626 742 4074 9036 8663 9561 9279 2437 7347 5392 4646 1040 977 3144 4192 7566 6392 2371 7277 5956 1461 9104 3868 8792 3889 3072 1284 7135 8090 8089.
- Rejected: 3784 and 9439, both ON only (`stop=frame-cap` at 80000 frames, 90 / 93 of 122 / 130 decisions consumed); their OFF captures were aligned but moved to `corpus/rejected/` so the two lists stay identical. The next two candidates (8090, 8089) were captured in OFF afterwards.
- Registry: `corpora.tsv` row `t2h  t2h1/corpus  seeds  heldx` (placed before the fresh rows). Group `heldx` = in no default list in either mode (only `--corpora t2h`), shown by `table.py` as "held out" with totals only, in no tuning sum; T2Q is unchanged. Tests: `tests/score9CorpusRegistry.test.ts` (new t2h assertions and a scoring test for both modes), `tests/score9Snapshot.test.ts` unchanged and green.
- Score (`SCORE9_HELDOUT=t2q tools/integration/score9/score9.sh t2h1-t2h both --corpora t2h`, snapshot of the worktree at dc8019dc9, `srcTree=2d2925da525620acb1ca1ee42dbbcf85a400ac4e` = master 2c1562cf0's `src/`, diff none):

| corpus (seeds) | scene | exact | offset | missing | extra | mass |
|---|---|---:|---:|---:|---:|---:|
| T2H (40) held out | ON | 6,260 | 1,495 | 0 | 0 | 3,916 |
| T2H (40) held out | OFF | 1,405 | 219 | 0 | 0 | 717 |

Event parity (the gate): 0 missing and 0 extra rows in both scenes on all 40 seeds, so there is no parity class to report.

## rfo1 - Roar / Whirlwind forced switch-out (S11 sound timing, ISSUES #219; integration lane, presentation timing only; base master `512d18b31`)

**Finding: no src change. The T2N 7158 d3 window (the SE 5 / "X was dragged out!" message -16 / -17 rows, then the Leech Seed tick -5) is a press-phase amplification of a 1-row head offset, and the 1-row offset comes from the foe sprite's idle x2 at the moment Roar slides it off screen, state the engine does not model.**

- Windows: the only Roar window in the six fresh corpora is T2N s7158 d3 (ON); OFF has none worth a row (`.integration/evidence/t2i1/an-t2n/p/on/7158-d3.cmp.txt`, `t2n1/corpus/7158-on.*`). The SE 5 is SE_SELECT (the message-dismiss A press), which `soundScoreboard.py` ignores, so the -17 is a press-phase signal: the ROM driver pulses A 1 frame down / 16 up (period 17), a `\p` button message accepts the first pulse at or after first glyph row + glyph count, so an engine print that starts 1 row early lands its accept on the previous pulse: a 17-row jump. The press gate itself (print row + glyph count, `isBattleResolutionButtonMessageAcceptable`) is exact in dense-mash labs (`.integration/evidence/rfo1/l0..l3`, `rfo1-pl-*`).
- Cause of the head offset (labs `rfo1-tg*-on`, `rfo1-x-*-on`, `rfo1-op-tg*-on`; generator `tools/integration/rfo1/makeLabs.py`, `weatherLabs.py`): on the player's Roar the ROM animation (`Move_ROAR`: double cry, `delay 20`, `AnimTask_SlideOffScreen` on the foe target, 2 px / frame until x2 + x > 272) is 1 row longer than the engine's for most foe leads and exact for others. Bench species, user species, weather, turn number and the drag-in message length do NOT matter (`rfo1-x-l19b16/l19b143` exact, `l16b19` +1; weather labs `rfo1-w-*` unchanged). Only the Roar TARGET (the foe lead) matters: exact for Rattata (19) and Onix (95); ENG one row early for Pidgey, Pikachu, Charizard, Vaporeon, Ninetales, Wailmer, Snorlax, Ludicolo. The foe Roar on the player lead is exact for every player lead tried (`rfo1-op-tg16 / 19 / 143`): player back sprites have no such idle shift. Scene OFF (no animation) is exact for the same leads (`rfo1-tg143-off`, `rfo1-tg19-off`, `rfo1-op-tg143-off`, 4 / 4 SE exact). Hypothesis (not proven): the slide's start x2 is the foe sprite's idle front-anim x2, and a 2 px step crosses the 272 threshold one frame later when x2 starts odd; either way it is species / animation state, not anything the engine tracks. `Move_ROAR`'s own script and the slide are target-independent in the decomp.
- Why nothing was changed: a rule would have to be a per-species table fitted to the lab results, which `docs/faithful-timing.md` (D4) forbids, and a blanket +1 would break the Rattata / Onix leads that are exact today (rar1 / snr1 labs, `LIVE_MOVE_LEADLESS_TAIL_ROWS`). The earlier drag-in / force-out rules (rar1 `leadFrames: 1`, etp1 13-row end-turn print, msg2 9-row entry release, `forcedSceneOnDrag`) are untouched and exact in the labs they were built on. The -5 Leech Seed tick after the Roar is the carried -17 / -16 offset plus the tick's own rule (not touched here: Leech Seed tick belongs to a sibling lane).
- Not done: Whirlwind (same `SlideOffScreen`, same expected shape; one lab pair `weatherLabs.py MOVE NAME WHIRLWIND` is generated, not rule-relevant without a src change) and an end-turn-tick-free variant.
- Evidence: `.integration/evidence/rfo1/l0..l9` (lab tables), labs `tools/battle-lab/rfo1-*.json`.
- **score9** (`SCORE9_HELDOUT=t2q`, base `rfo1base` = `512d18b31`, candidate `rfo1` = `fbba48156`; both snapshots have srcTree `f88721a5fc7e379f057676a40ec3017eaaafc87b`, i.e. identical src): every cell +0 / +0 vs base, 0 missing / 0 extra; tuning corpora incl. T2P..T2I (no T2Q) ON 58,595 / 14,517 / 25,112, OFF 11,607 / 2,042 / 4,080 (both runs). Census, the importer test set and `test:gate` were not run: no src file changed (`npm run typecheck` clean on `fbba48156`). Tested code commit `fbba48156`, tree `f88721a5f` (src). Evidence `.integration/evidence/{rfo1,score9/rfo1base,score9/rfo1}/`.

## cnf5 - ThrashConfuses after a faint (side lane, S11 sound timing, ISSUES #219; Scene ON, base `37edcf032`)

**Windows (t2i1 lead 7 = t2j1 lead 3, 3 of 6 fresh corpora):** `MoveUsedIsConfused+0xc` -10 after a Razor Wind release (T2J 9065 d6), -3 after a faint send-in (T2M 777 d5), +3 after Woke up (T2M 7918 d31); `ThrashConfuses+0x7` +9 after FaintedMonEnd (T2M 4963 d16) and +4 after SideStatusWoreOff (T2M 7918 d7); `MoveEffectConfusion+0x7` -3 after a not-very-effective print (T2L 1609 d4).

**Proven and fixed (`c4fd416f2`, narrowed in `f5a1f9666`):** rcp2's `THRASH_CONFUSES_SE_LEAD_ROWS` (8) is fitted to a ThrashConfuses animation that directly follows the thrasher's last hit. After a faint (faint print, send-in) the ROM's SE 176 x6 and the "became confused due to fatigue" print are on the script's own rows: lab `cnf5-thr-s2-on` (`tools/integration/cnf5/mklab.py thrash 19 50 2`: a level-50 Dunsparce Thrashes a Level-50 Pidgey party, ROM seed 2, ENGINE_RNG_SEED 53) had SE 176 ROM 1719 vs ENG 1727 and the print ROM 1818 vs ENG 1826 (+8); now +0. `thrashConfusesAfterFaint` drops the 8 only when a `faint-animation` sits between the last `hp-change` and the animation. First version (any message since the SE, `c4fd416f2`) also dropped it after a hit's own crit / effectiveness print, which the ROM keeps (score9 T2S 6683 +88, T2O 6299 / 7658 +88 each, T2M 6261 +12); narrowed, those are +0.

**Labs before -> after:** `cnf5-thr-s2-on` exact 11 / offset 16 / mass 58 -> exact 17 / offset 10 / mass 10 (the rest is the +1 hp-bar rows before the faint). The 24 `rcp2t-*-on` control labs: SUMMARY lines identical base vs fix (`.integration/evidence/cnf5/ctl-{base,after}`). Scene OFF has no status-animation command: census OFF byte-identical to the base, so the rule is ON-only (ON == OFF pins sub157 / trn181 green, no re-pin).

**Census** (`lsd194Census.sh`, seeds 0..199, `.integration/evidence/cnf5/census{,-base}`): eventsDigest + error identical 200/200 ON and OFF vs `census-final/{on,off}-9e930343e` and vs the base `37edcf032`; sound digest vs base: ON seeds 50, 58 (final version; the first version also changed 32, 45, 76, 117), OFF none.

**score9** (`SCORE9_HELDOUT=t2q`; base `cnf5base` = `37edcf032`): first version `cnf5` (both scenes, `dc3aab654`): ON +208 (T2S +88, T2O +176, T2M +12, T2L -68), OFF -17 (T2L; the OFF census is byte-identical, so that is D4 noise), 0 extra / 0 missing. Final version `cnf5b` (ON only, corpora T2S / T2O / T2M / T2L, `f5a1f9666`; the other 14 corpora cannot change: the narrowed rule fires on a subset of the first version's seeds, which moved only those four corpora; the 57-minute both-scene rerun did not fit the session): T2S 980 -> 980, T2O 3,310 -> 3,310, T2M 2,864 -> 2,864 (all +0), T2L 2,200 -> 2,132 (-68; seed 1609), 0 extra / 0 missing. Tuning sum incl. T2L: 9,354 -> 9,286 on those four corpora; the ON total vs base = -68 (T2I..T2P unchanged).

**Tests:** `tests/cnf5ThrashConfusesAfterFaint.test.ts` (lab ROM rows through b4mEngine); `hit1MoveHitTiming` seed-25 pin moved to seed 31 (seed 25's play passes this shape, its battle then diverges and never reaches the Fury Swipes; seeds 31 / 33 of the same policy show the ROM's 40 x5); importer set 380 files (16 batches <= 25) green; gate 361 files / 2851 tests green (first version).

**Left (not lab-proven, no rule):**
- T2M 4963 d16 / 7918 d7 (`ThrashConfuses` after FaintedMonEnd / SideStatusWoreOff) are not moved by the faint rule (T2M +0): their predecessor is not a `faint-animation` between the hit and the animation (the wore-off print is a message, not proven by a lab).
- Scene OFF: the same faint shape in OFF labs (`cnf5-thr-s2/s7/s8-off`, ROM print 1509) has the ENG print at 1522 (+13) after an exact send-in (SE 15 1453); the OFF labs' damage does not match (NOSEED, so the rows are not damage-aligned; the +13 sits after a +0 send-in in all three). OFF rule not written.
- `MoveEffectConfusion` after a not-very-effective print: lab `cnf5-dyn-s2-on` (Dynamic Punch vs Zubat, seed 2, ENGINE_RNG_SEED 6) reproduces the shape but -9 print / -11 SE (not the corpus -3): different magnitude, no rule.
- `MoveUsedIsConfused` heads after a faint send-in (777 d5), Woke up (7918 d31), a Razor Wind release (9065 d6): no lab built.

## rfo2 - the Roar slide length follows the foe target's x2 (S11 presentation timing, ISSUES #219; ts lane, Battle Scene ON; RECIPE ONLY, base master `19bf0e621`; LANDED by rec10 (`677731454`))

**Result: a species-independent source rule exists (verdict READY, recipe only: `tools/integration/rfo2/recipe.patch` + `recipe-test.patch`, nothing applied to master).** rfo1's "one row longer for most leads, exact for Rattata / Onix" is not a species table: it is the start x2 of `AnimTask_SlideOffScreen`, which the engine already tracks.

- **Mechanism.** `Move_ROAR` ends `delay 20; createvisualtask AnimTask_SlideOffScreen, 5, ANIM_TARGET, 2` (data/battle_anim_scripts.s:4974; task starts at body age 46). The task adds the speed to the sprite's x2 every frame and destroys itself when `x2 + x` leaves [-32, 272] (battle_anim_mon_movement.c:691-745); the script ends with it. It is *relative* to the x2 the sprite already has. The foe (x 176) therefore slides `floor((96 - x2) / 2) + 1` steps: 49 from x2 0, 48 from x2 1. The player target (x 72, -x direction, rest 0) always slides 53. The foe's x2 at that moment is the residual of its front-animation function: `Anim_RapidHorizontalHops` (pokemon_animation.c:3567) never resets x2 and leaves 1 at its last tick (accumulator 2040); `sMonFrontAnimIdsTable` (pokemon.c:1405) gives that animation to Rattata and Onix only (engine check over all 386 species: 384 rest at (0, 0), 2 at (1, 0)). That is `speciesFrontIdleRestOffset` (speciesIdleAnim.ts) and the #148 x2-history tracker (`liveBattlerAnchors(...).frontIdleRest`, liveBattlerX2History.ts) - existing engine state, so no hand table (D4). The old constants (player 99 / opponent 104 rows, liveMoveAnimation.ts case 46) were calibrated on an x2 = 1 foe (Rattata / Onix, rar1 / snr1) and on the player target (x2 0 -> 104).
- **Probe (direct mGBA, `tools/integration/rfo2/slideProbe.py`, `changeProbe.py`; evidence `.integration/evidence/rfo2/tg*.json`).** Per frame the foe's sprite x / x2 and the SlideOffScreen task: active Roar rows 99 for x2 0 foes (species 6, 16, 25, 38, 134, 143, 297, 313), 98 for x2 1 foes (19, 95); the foe's x2 sits at 0 / 1 before the task and the slide takes 49 / 48 frames. Whirlwind: speed 8 (`battle_anim_scripts.s:2047`), `floor((96 - x2) / 8) + 1` would be 13 / 12 steps, but its body runs `ShakeMon2` + `TranslateMonEllipticalRespectSide` on the target first, both absolute resets to x2 0 (so the same 13 for every foe): Whirlwind is species-independent and the engine's 83 stays.
- **Rule (recipe).** `liveMoveAnimation.ts` case 46 -> `liveRoarRows`: a player Roar = 99 + (steps(x2) - steps(1)) where x2 = `liveBattlerAnchors("opponent", art, x2Input).frontIdleRest.x2` (tracked history, doll = 0): 100 rows for an x2 0 foe, 99 for Rattata / Onix; the opponent's Roar stays 104; no field (no information) keeps 99. `roar.ts roarAtAge(age, side, coord, targetRestX2)` gets the same frameCount / cleanup, `sceneOnRoarView` passes `sceneOnBattlerFrontIdleRest(target).x2`. The duration chain now carries the whole `LiveMoveBattlerX2Input` (was `moveUse` only: `liveMoveAnimationDuration`, `battleResolutionCommandDuration`, `liveMoveEndSeWaitRows` and the cache key include `zeroed`). `tests/rfo2RoarSlideRows.test.ts` (new) + `tests/animation/liveRoarWhirlwindMoveAdapters.test.ts` (the route's expected body is +1 for a non-RAPID_H_HOPS foe) + `tests/tmr136TimingRemainders.test.ts` (signature).
- **Labs (`labCompare.sh --scene on --match-damage --engine-seed 0`, fresh ROM captures; before = base `19bf0e621` engine on the same ROM captures, after = the patch).** The 8 x2 0 leads (species ids 6 Charizard, 16 Pidgey, 25 Pikachu, 38 Ninetales, 134 Vaporeon, 143 Snorlax, 297 and 313, rfo1's Ludicolo / Wailmer lab leads): before SUMMARY exact 4 / offset 1 and PRINTS exact 2 / offset 1 each (the "was dragged out" first glyph), after exact 5 / 5 SE and 3 / 3 prints in all eight; Rattata 19 and Onix 95: exact before and after. Opponent-Roar labs `rfo1-op-tg{143,16,19}-on`, mixed `rfo1-x-l{16b19,19b143,19b16}-on` and `rfo1-pl-nidoking-0-on`: exact after (unchanged). Whirlwind lab `tools/integration/rfo2/whirlLabs.py` -> `rfo2-ww-tg{6,16,19,95}-on` (Charizard / Pidgey / Rattata / Onix leads): exact 10 / 10 SE and 3 / 3 prints for all four on the unpatched engine, i.e. no Whirlwind change needed. Evidence `.integration/evidence/rfo2/{before1,after1,ww1,op1}`.
- **Switch-out slide.** `AnimTask_SlideOffScreen` has exactly two callers, Roar and Whirlwind (battle_anim_scripts.s:2047, 4974); the voluntary / trainer switch-out uses `Special_SwitchOutOpponentMon` (ball effect + shrink, line 10719), which does not read x2. The forced-switch continuation (hold E+1..E+4, recall, send-in E+11) is anchored on the body end, so it follows the corrected body with no other change (the labs' "dragged out" print and SE 15 are exact after).
- **score9** (`SCORE9_HELDOUT=t2q`; base `rfo2base` = `19bf0e621` srcTree `85a3daf76`, candidate `rfo2` = temp commit `83a4f9265` on branch `rfo2-temp` (never merged), srcTree `bc869cff`): no cell worse (0 missing / 0 extra everywhere). ON tuning corpora incl. T2P..T2I (no T2Q): exact 58,611 -> 58,666 (+55), offset 14,501 -> 14,446, mass 24,883 -> 24,646 (-237; T2N -191 from one press-phase carry, T2O -14, T2I -10, T2J -6, T2 / T2V / T2U / T2Q -4 each, T2R -2, T2Z -2). **Held-out T2Q ON: exact 3,175 -> 3,179 (+4), mass 2,967 -> 2,963 (-4)**; OFF: every cell +0. Evidence `.integration/evidence/score9/{rfo2base,rfo2}/`.
- **Census** (`lsd194Census.sh`, seeds 0..199, `.integration/evidence/rfo2/census/`): eventsDigest + error identical 200 / 200 on and off against the sv-20261206 reference arms `489b46e25` and against the base arms `19bf0e621`. Changed command rows (ON, vs base): 8 battles, only the player's Roar move-animation commands (+1 row against an x2 0 foe; the user species in the battles: GROWLITHE, NINETALES, PILOSWINE, HOUNDOOM, PERSIAN, FLAREON, STEELIX, FERALIGATR), 0 changed in OFF (the 1 OFF battle that differs from the `489b46e25` arms differs the same way for base `19bf0e621`, i.e. earlier master commits, not this patch).
- **Not applied.** `git diff HEAD -- src tests` is empty on master; apply with `git apply tools/integration/rfo2/recipe.patch tools/integration/rfo2/recipe-test.patch` from the repo root (paths are root-relative, as `tools/integration/rcp7/`). Gates on the patched tree (temp commit `83a4f9265`): `npm run typecheck` clean; `npm run test:smoke` 8 files / 448 tests pass; the importer set of the four touched src files (`tools/test/importers.sh run`, 956 test files in 39 batches) PASS, evidence `.integration/evidence/rfo2/importers`. The full `npm test` / `npm run build` were not run (worker rule: importer set + typecheck + smoke instead). Left open: the opponent Roar's player target is always at rest 0 (104 rows, exact in the `rfo1-op-*` labs), and a Roar on a Substitute doll target is taken at rest 0 (100 rows) from the anchors, not lab-verified.

## rcp10 - two sound-timing recipes (S11, ISSUES #219; RECIPE, NOT APPLIED; base master `63ece3d5c`; LANDED by rec10: b `9f36b539f`, a `2e1623504`)

Both recipes are saved as patches only. `git diff 63ece3d5c -- workspace/src workspace/tests` is empty on this branch; the labs, generators and patches are committed. Apply from the repo root, a then b (independent; they touch different functions of `src/engine/battleResolutionPresentation.ts` and stack cleanly).

| recipe | patches (`tools/integration/rcp10/`) | verdict |
|---|---|---|
| (a) wtk1 "Left": Rain / Sun "continues" line after a faint-replacement Spikes hit | `a-recipe.patch` (src, 1 predicate), `a-recipe-test.patch` (`tests/rcp10aSpikesRainSunContinues.test.ts`, 4 tests) | READY (neutral in every corpus; fixes the lab shape) |
| (b) slp2 "Left" 1: end-turn Leftovers print after a Dig / Fly / Bounce CHARGE turn (-11 rows, Scene ON) | `b-recipe.patch` (src), `b-recipe-test.patch` (`tests/rcp10bItemHealAfterChargeNoAnimation.test.ts`, 3 tests) | READY (T2J ON -272 mass, +2 exact, every other cell +0) |

**(a) rule.** `endTurnWeatherAfterSpikesPrint`: a `BattleScript_DamagingWeatherContinues` event, or a `BattleScript_RainContinuesOrEnds` / `BattleScript_SunlightContinues` continues-message event (`WEATHER_CONTINUES_PRINT_IDS`), directly after a `BattleScript_PrintHurtBySpikes` message gets the existing 16-row `SPIKES_PRINT_TO_DAMAGING_WEATHER_ROWS` end-turn lead (both scenes). Labs (`tools/integration/rcp10/mklabs.py` -> `tools/battle-lab/rcp10-spikes{rain,sun}-{on,off}.json`; `labCompare.sh --match-damage`): ON rain / sun continues print mass 16 -> 0 (all SE and prints exact); OFF print mass 16 -> 2 (the known +1 Spikes glyph carried; SE exact before and after).

**(b) rule.** In `itemHealPrintAfterMissNoAnimationRows` (Scene ON only, `NO_ANIMATIONS == 0` call site): an item-heal print whose predecessor is a `BattleScriptFirstChargingTurn` message gets 11 rows (`ITEM_HEAL_PRINT_AFTER_CHARGE_NO_ANIMATION_ROWS`), plus 3 more when the holder is the foe (`ITEM_HEAL_PRINT_AFTER_CHARGE_FOE_EXTRA_ROWS`), found through `itemHealPrintAfterChargeRows` (the `hp-change` labelled `BattleScript_ItemHealHP_Ret` within the next 4 events). Labs (`mklabsB.py` -> `rcp10-digheal-foe-{on,off}.json`; existing `slp2-digheal-on`, `hic7-bounce-{plr,foe}-on`): slp2-digheal-on seed 8 first changed row -11 -> exact (mass 464 -> 387, the residual is the turn-3 wake-up path, not this rule); hic7-bounce-plr-on 170 -> 6; hic7-bounce-foe-on prints 23 -> 9; rcp10-digheal-foe-on heal print -14 -> 0; Scene OFF unchanged in every lab.

**score9** (`SCORE9_HELDOUT=t2q`, `--base rcp10base` = snapshot of `63ece3d5c`; candidates are temp commit objects `refs/rcp10/{a,b}`, not on any branch; 590 s `--wait` polls):

| run | tested commit / srcTree | result vs base |
|---|---|---|
| rcp10a | `0f3f9cf7efb0f910171ea6a523811ee48f736e80` | every cell (T2, T2X..T2S, T2P, T2R, T2Q held out, T2N, T2O, T2M, T2L, T2J, T2I; ON and OFF) +0 mass / +0 exact, 0 missing, 0 extra; tuning incl. T2P..T2I ON 58,611 / OFF 11,608 (same as base) |
| rcp10b | `9734d3879cc04e4b9562d483efdeeae8b02cf099`, srcTree `d3b1e20d5d2a8614dd5a044c978fe7d8d807abcd` | only T2J ON moves: mass 3,083 -> 2,811 (-272), exact +2; every other cell +0; T2Q held out +0 / +0; 0 missing, 0 extra; tuning incl. T2P..T2I (no T2Q) ON 58,613 exact, mass 24,611 (base 24,883), OFF 11,608 / 4,055 (same as base) |

No cell is worse. T2J is a tuning corpus (the Dig + Leftovers shape is in its windows), so the -272 is tuning-set gain; the held-out T2Q does not move, i.e. there is no held-out confirmation beyond the labs (hic7 Bounce / slp2 Dig labs are independent of T2J).

**Census** 0..199 both scenes (`lsd194Census.sh`, `rst197CensusDelta.py --digest --sound`; evidence `.integration/evidence/rcp10/census{,base,a,b}`, `census-vs-sv489.txt`): eventsDigest and error identical 200 / 200 in both scenes for a, b and a+b, against both `.integration/validation/sv-20261206/census-489b46e25/{on,off}-489b46e25` and a fresh census of the base `63ece3d5c`; type-sequence changes 0. soundDigest vs the base: (a) ON seed 198, OFF 198; (b) ON seeds 6, 28, 83, 110, OFF none; stack ON 6, 28, 83, 110, 198, OFF 198. These are the intended sound-timing changes (no gameplay / RNG change).

**Tests.** The stack applied: 19 files / 121 tests pass (both new tests, `tests/sub157SceneOffSubstitute.test.ts`, `tests/iu120RowsMirror.test.ts`, `tests/animation/liveFaithfulTimingAdapters.test.ts` and neighbours). Each recipe alone with those three: (a) 4 files / 67 tests, (b) 4 files / 66 tests, pass. Both new tests fail on the base src (a pins `leadFrames` 16, b pins `leadFrames` 11 / 14) and pass with the recipe. `npm run typecheck` (`tsc -b`) on the stack: clean. `git apply --check` of each patch alone, and all four stacked, from the repo root on `63ece3d5c`: OK. `npm test` / `npm run build` / `test:gate` not run (step rules).

**Not covered:** the turn-3 wake-up path of slp2-digheal (residual mass 387), the +1 Spikes glyph in Scene OFF, and Fly / Dig foe-side variants beyond the labs listed.

Evidence: `.integration/evidence/rcp10/`, `.integration/evidence/score9/{rcp10base,rcp10a,rcp10b}/`. Code identities: branch base `63ece3d5c`; temp commits `refs/rcp10/a`, `refs/rcp10/b`, stack `refs/rcp10/ab` = `a111126a90590777c723e9183b8221e34becc031`.

## cnf6 - a confused FOE's two-turn second turn: the used print after the `MoveUsedIsConfused` head (side lane, S11 sound timing, ISSUES #219; Scene ON; RECIPE, NOT APPLIED; base master `13883a7dd`; LANDED by rec10 (`bdece8ebe`))

**Result: one lab-proven rule (recipe a, verdict READY, patches only), two of cnf5's three windows left open.** `git diff 13883a7dd -- workspace/src workspace/tests` is empty on this branch. Apply from the repo root: `git apply tools/integration/cnf6/a-recipe.patch tools/integration/cnf6/a-recipe-test.patch`.

| window (cnf5 "Left") | verdict |
|---|---|
| T2J 9065 d6, head after a Razor Wind release (-10) | READY as recipe (a), see below. Shape = the foe's two-turn second turn behind a confusion head; the lab-proven part is the used print, which follows the head (the head's own -10 / SE 176 come from the same `lockedContinuationPrintLead` gate) |
| T2M 777 d5, head after a faint send-in (-3) | NOT lab-proven: no lab built (the ROM slots were held by score9 for 58 minutes; a lab + test + a second score9 did not fit the 04:40 cap) |
| T2M 7918 d31, head after "woke up" (+3) | NOT lab-proven, same reason |

**Mechanism (recipe a).** A locked turn has no menu, so the foe's first command sits on the press while the ROM script starts 6 rows later; `lockedContinuationPrintLead` (lkc1 / cnf4) already carries that lead for Thrash / Outrage / Petal Dance / Rollout / Uproar heads. A two-turn move's (Razor Wind, Dig, Fly, ...) confused head on its release turn had no lead (head and SE 176 -10), and the used print behind it was +69 (hurt head) / +73 (unhurt head) late. The recipe makes the head eligible for `lockedContinuationPrintLead` when the move is in `TWO_TURN_MOVES` (head message only, foe, Scene ON), and adds `twoTurnUsedPrintAfterConfusedHead`: the `BattleScript_HitFromAtkString` used print after that head is placed at `leadFrames` 5 (previous command is the confusion status-animation: hurt head) / 13 (previous command is the head message: unhurt head). The head rule alone makes the used print worse (+69 -> +79), so the two edits are one recipe.

**Labs before -> after** (`labCompare.sh --scene on --engine-seed N --reuse-rom --rom-from .integration/evidence/cnf6`, ROM captures from `tools/integration/cnf6/mklab4.py`, labs `tools/battle-lab/cnf6-*-s*-on.json`; the confusion duration / hurt roll are engine-RNG rolls that `--match-damage` does not align, so the engine seed was searched by hand with `tools/integration/cnf6/seedloop.sh`, keeping only seeds whose engine path is the ROM's `MoveUsedIsConfused` head, not the "snapped out" head):
- `cnf6-rw-s1-on` (Razor Wind, hurt head, ROM seed 1, engine seed 1): exact 26 / offset 14 / mass 478 -> exact 38 / offset 2 / missing 0 / extra 0 / mass 4 (head glyph 1173, SE 176 x6 from 1265, used glyph 1373, SE 160 1419 exact).
- `cnf6-dig-s1-on` (Dig, unhurt head, engine seeds 1 / 18 / 19): exact 26 / offset 8 / mass 199 -> exact 29 / offset 5 / mass 10 (rest: chg2 -2 charge SEs and -5 charge print, not this rule).
- `cnf6-fly-s1-on` (Fly, unhurt head, seeds 1 / 18 / 19): exact 26 / offset 5 / mass 254 -> exact 30 / offset 1 / mass 2.
- `cnf6-solar-s1-on`, `cnf6-sky-s1-on`: no engine seed 0..14 reproduces the ROM path, so they are not proven (the rule's gate does cover those moves; they are unmeasured). The hurt-path Razor Wind variants `cnf6-rw-s2/s4/s6/s8-on` (seeds 0..19; `--match-damage` 0..300 for s4 / s6) found no matching engine seed, and `cnf6-rw-s3/s5/s7/s9/s10-on` were not used for evidence; only the hurt head of `s1` and the unhurt heads of Dig / Fly are lab-proven.

**score9** (`SCORE9_HELDOUT=t2q score9.sh cnf6a both --tree refs/cnf6/a`, then `--wait cnf6a --base final-500c2a719`; the sv-20261206 base `final-500c2a719` is the frozen engine, srcTree identical to master `13883a7dd`; temp commit `42fc916608e755333dd03f88cc7a0878548b7e59` = branch HEAD + the recipe, never on the branch): 0 missing / 0 extra in all 36 cells. **Only T2J ON moves: mass 3,083 -> 2,987 (-96), exact +8**; every other cell, ON and OFF, +0 mass and +0 exact. Held-out T2Q ON 2,967 -> 2,967 (+0), OFF +0. Tuning total ON (no T2Q): mass 24,883 -> 24,787 (-96). No cell worse. Evidence `.integration/evidence/score9/{cnf6a,final-500c2a719}/`.

**Census** (`lsd194Census.sh`, seeds 0..199, `.integration/evidence/cnf6/census/`): eventsDigest + error identical 200 / 200 ON and OFF vs `.integration/validation/sv-20261206/census-final/{on,off}-500c2a719`. Sound digest: ON seed 94 changed (the one fix battle; 199 battles identical), OFF none.

**Tests and applicability.** With the patch applied (temp commit): `tests/cnf6TwoTurnConfusedHead.test.ts` (3 tests: rw-s1 hurt head lead 5, dig-s1 / fly-s1 unhurt head lead 13; the 3 fail without the src patch), `tests/sub157SceneOffSubstitute.test.ts`, `tests/iu120RowsMirror.test.ts`, `tests/animation/liveFaithfulTimingAdapters.test.ts`: 4 files / 66 tests pass; `npm run typecheck` clean. `git apply --check` of both patches from the repo root on master `13883a7dd`: OK; stacked on `tools/integration/rfo2/{recipe,recipe-test}.patch` and `tools/integration/rcp10/{a,b}-recipe{,-test}.patch` applied in turn: OK. `tools/test/importers.sh run src/engine/battleResolutionPresentation.ts`: 34 batches / 833 test files, all pass (evidence `.integration/evidence/cnf6/importers-run`, `importers.log`). Full `npm test` / `npm run build` not run (step rules).

**Left (not lab-proven):** the player's locked two-turn turn behind a confused head and the foe's second-in-turn case (after another action's MoveEnd) are unmeasured (the rule is foe-only, Scene ON only, and keyed to `BattleScript_HitFromAtkString`); a hurt head on Dig / Fly and an unhurt head on Razor Wind need an engine seed that matches the ROM's roll (none found); Scene OFF not measured; windows 777 d5 and 7918 d31 above.

Evidence: `.integration/evidence/cnf6/`, `.integration/evidence/score9/cnf6a/`. Generators `tools/integration/cnf6/{mklab4.py,seedloop.sh}`; code identity: temp commit `refs/cnf6/a` = `42fc916608e755333dd03f88cc7a0878548b7e59`.

## dgo1 — RECIPE A LANDED by rec10 (`56341c053`; B / C not applied) (Scene OFF Dig / Fly second-turn hit head, rcp9 / ofh1 shape B; worker/integration-20261207-022632, base `c07e767e7`)

Goal: T2J s3431 d15 (-9), d19 (-12), T2L s5096 d21 (+4), all `ctl-hit:13@hit-animation`. The three windows are three different shapes (first changed rows re-measured on the base with `tools/integration/t2j1/labels.py` on the saved OFF captures, `.integration/evidence/dgo1/an-*`):

| window | first changed row | shape | status |
|---|---|---|---|
| T2J s3431 d15 | SE 13 rom647, -9 | the foe's Razor Wind release misses the digger (`PrintMoveMissed`), right after the player's Dig charge MoveEnd; the Dig strike follows. ENG opens the miss print at the effect script's first row +1, the ROM at +u (u = 9) | **recipe A, lab-proven** |
| T2J s3431 d19 | SE 13 rom587, -12 | foe Future Sight (set) first, then the player's Dig strike, after a Dig charge turn: the FS head print is already -11 (ENG 339, ROM 350), the whole turn is -11 / -12 | NOT proven (below) |
| T2L s5096 d21 | SE 13 rom798, +4 | poison tick at turn end, then the foe's Flail misses the Dive digger, then the strike: the foe's first print is +5 (ENG 578, ROM 573) | NOT proven (below) |

**(a) rule (READY).** `foeRazorWindMissPrintLeadSceneOff` in `src/engine/battleResolutionPresentation.ts`, called from `twoTurnSecondPrintLead` where Scene OFF returned null: Scene OFF, the foe's (`attacker 1`) Razor Wind (13) `BattleScript_PrintMoveMissed` used print whose predecessor is another action's `BattleScript_MoveEnd` gets `leadFrames = instructionExecution` (u = 9 on the miss path). Dig3's rule 1 (the strike-first lead), dig4's Leech Seed trim and cnf4's two-turn gap are untouched. Patches (repo-root-relative, `tools/integration/dgo1/`): `a-recipe.patch` (src, +15 / -1), `a-recipe-test.patch` (`tests/dgo1FoeRazorWindMissSceneOff.test.ts`, pins the strike SE 13 rows 581 / 1703 / 2825 of `dig3-rwmiss-off`; fails on the base src with 572 / 1694 / 2816).

Lab, before -> after (`labCompare.sh --scene off --reuse-rom --match-damage --engine-seed 0 dig3-rwmiss-off`; NOSEED for the hand-written lab as before): SE exact 0 / 3 (mass 27, every strike SE -9) -> **exact 3 / 3, mass 0**; prints exact 6 / mass 81 -> **exact 15 / mass 0** (miss print 350, `MoveMissed` 413, strike print 524 on the ROM's rows in all three turns). Corpus: T2J s3431 d15 first changed row is gone (the next changed row, `FutureAttackEnd+0x18` +2, is another shape).

**score9** (`SCORE9_HELDOUT=t2q`, `dgo1base` = snapshot of `c07e767e7` srcTree `1560dc916ee6c4c5be1194007b8d6f858754541a`; `dgo1a` = temp commit `refs/dgo1/a` = `a1c6fac61a16c5aafea9d57168efd8b47bc82c28`, srcTree `a4e5df950d9efa5b393c27f02a31ad98c6c84226`): only T2J OFF moves, mass 592 -> **574 (-18), exact +2**; every other cell (T2, T2X..T2S, T2P, T2R, T2Q held out, T2N, T2O, T2M, T2L, T2I; ON and OFF) +0 / +0; 0 missing, 0 extra everywhere; no cell worse. Tuning incl. T2P..T2I OFF mass 4,055 -> 4,037, ON unchanged. T2J is a tuning corpus, so there is no held-out confirmation beyond the lab (T2Q +0).

**Census** 0..199 both scenes (`lsd194Census.sh`, `.integration/evidence/dgo1/census/{on,off}-a1c6fac61`) against `.integration/validation/sv-20261206/census-final/{on,off}-500c2a719` (`rst197CensusDelta.py --digest`): eventsDigest and error identical 200 / 200 in ON and OFF, 0 type-sequence changes, 0 changed commands, byte-identical shards 2 / 2.

**Tests** with the patch applied: `tests/dgo1FoeRazorWindMissSceneOff.test.ts`, `tests/sub157SceneOffSubstitute.test.ts`, `tests/iu120RowsMirror.test.ts`, `tests/dig3DigStrikeFoeFirstLead.test.ts`, `tests/cnf4ConfusionEndedLockedHead.test.ts`: 5 files / 26 tests pass; `tools/test/importers.sh run src/engine/battleResolutionPresentation.ts`: 832 files in 34 batches PASS. `git apply --check` (via `--cached` on a temporary index) passes on `master` and on the base, and the stack rfo2 `recipe` + `recipe-test`, rcp10 `a`, `b` (+ tests), then dgo1 `a` (+ test) applies in order. Verdict: **READY** (apply from the repo root after rfo2 / rcp10; independent of them).

**Not proven, left as findings** (labs and generator committed: `tools/integration/dgo1/mklab.py`, `tools/battle-lab/dgo1-{fse,fsa,psn}-off.json`):
- d19: a strike lead of 12 rows after `BattleScript_EffectFutureSight` corrects the corpus row exactly (SE 13 -12 -> 0), but the foe-Future-Sight-set -> Dig strike lab `dgo1-fse-off` (foe Future Sight x4, deterministic in ROM and engine) is already exact there (FS print -2, strike -2), and the rule moves it to +10. The error in the corpus is the FS head print after a Dig charge second action (T1 -> T2 handoff, ENG has no turn-end row there), which the lab does not reproduce. `dgo1-fsa-off` (foe Harden / Future Sight mix) diverges in move choice between ROM and engine (NOSEED). Dropped.
- d21: the foe's first print after a poison-tick turn end is +5 (a Flail miss at the Dive digger). `dgo1-psn-off` could not stage the tick (the lab's foe is Poison-immune: `PSNPrevention`), and its tick-free foe Tackle miss -> strike shape is -5 (the opposite sign), so a poison-tick handoff trim (-5, like the rain / sun ticks) has no lab. Next step: a lab whose foe takes the poison (a non-Poison / Steel foe species), then a `lockedHandoffAfterTurnEndScriptDelta`-style trim in OFF for `BattleScript_PoisonTurnDmg`.

Evidence: `.integration/evidence/dgo1/`, `.integration/evidence/score9/{dgo1base,dgo1a}/`. `git diff c07e767e7 -- workspace/src workspace/tests` is empty on this branch.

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
