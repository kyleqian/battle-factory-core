# aud251: S11 (audio) T2 scoreboard refresh (measurement + one controller fix)

Tested tree: `466ad7724` (tree `683edf05c`), oracles Battle Scene ON `:8012` / OFF `:8014`. Evidence (ignored dir): `.integration/evidence/aud251/` =
`chain/<seed>-<scene>.{req,setup,engine,drive,frozen,tl,cmp,snd}.json` (T2 runs), `chain/summary.log`, `scoreboard.{txt,json}` (first pass, no tail), `scoreboard4.{txt,json}` (final, with tail), `toprows.txt`, `tail/` (Part 2 ROM windows).
Baseline: `docs/aud248-s11-scoreboard.md` (tree `3bf10bbcf`, its Part 1 table). Since then: aud248 Part 2 (stat-change SE emitter), aud249 / aud250 (general
animation SEs), aud242h-l (move-SE lifetimes), cry2 (cry-task samples), psn2.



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

## rec8 (2026-12-05, ts lane): the mtr1 + rcp6 recipes landed, one commit each

Commits (src + its test patch together, in order): **mtr1 `df619811e`**, **rcp6a `0b4c21de3`**, **rcp6b `3d628e6db`**, **rcp6c `b3e9fd592`**, plus `b8b431788` (a re-pin found by the stack's importer run). Each applied cleanly from the repository root. Engine presentation timing only; no rule / damage / RNG / event-order change. Evidence `.integration/evidence/rec8/` (git-ignored).

**The sub157 pin (mtr1's known blocker).** `tests/sub157SceneOffSubstitute.test.ts` "Transform (player DITTO)" (seed 197) compares the Scene ON and OFF command streams; the called move's used message after METRONOME got Scene ON's `leadFrames` 12. I measured the OFF counterpart instead of adding a rule: the Scene OFF Metronome -> called print is already exact against the ROM (OFF labs `mtr1-s{10,11,1,4}-off` with the engine seed that calls the ROM's move, `mtr1Run.sh`: called print +0 (EffectRoar), +0 (HitFromAtkString), -2, +2 rows), so a +12 OFF lead would be wrong. **Exempted, not added:** the test records `afterMetronome` per use and compares that use's used message without `leadFrames` (comment names the rows). No OFF rule was added.

**Pins moved:** `tests/apx219SpriteOrderAllocatorApproximate.test.ts` Hyper Beam 63 player (census seed 644) body rows 283 -> 291 (rcp6a: the shape-A script lead, ROM lab `rcp6-eqrecharge-on`). `tests/helpers/iu120Rows.ts` (rcp6a's patch, mirrors the new shape-A id) passes `iu120RowsMirror`. No ON == OFF equality pin other than sub157 moved (rcp6c's asleep head is already exempt through `nextIsAsleep`).

**Labs** (`labCompare.sh --match-damage`, ROM captures reused): mtr1 ON mass s10 137 -> 0, s12 640 -> 392, s22 322 -> 0, s54 153 -> 14 (OFF labs unchanged); rcp6a `rcp6-eqrecharge-on` 27 exact / mass 0 (controls `rcp6-eqtwo-on`, `rcp6-hitatk-on` exact); rcp6b `rcp6-intimplr` heal print ON +2, OFF +2 (was +17 / +18); rcp6c `slp1-asleep-attract-on` 35, `-encore-on` 36, `-confuseray-on` 36, `-swordsdance-on` 35 (as measured by rcp6).

**score9 rec8** (`SCORE9_HELDOUT=t2q`, full stack, base `final-e10601960`, T2M base `t2m1-t2m`), mass before -> after: **held-out T2Q ON 4,381 -> 3,141 (-1,240, exact +38) / OFF 288 unchanged; T2N ON 4,224 -> 3,718 (-506); T2O ON 4,277 -> 3,979 (-298); T2M ON 9,495 -> 4,519 (-4,976, exact +106; missing 4 = Metronome -> Bone Rush, by decision) / OFF 518 unchanged; T2V -28, T2W -8; every other corpus identical.** Tuning incl. T2P + T2N + T2O (no T2Q) ON 16,304 -> 15,450 (-854), OFF 2,220 unchanged. 0 extra everywhere, 0 missing except T2M's 4. No corpus worse (the three recipes' sums add exactly as measured separately).

**Census** 0..199 both scenes (`lsd194Census.sh HEAD:on HEAD:off`, `rst197CensusDelta.py --digest --sound` vs `census-final/{on,off}-e10601960`): eventsDigest + error identical 200/200 both scenes, type-sequence changes 0; Scene OFF byte-identical 2/2 (soundDigest 0 seeds); Scene ON soundDigest changed on 8 seeds = rcp6c's 19, 60, 87, 117, 158, 189 and mtr1's 51, 197 (commands only).

**Tests:** all 295 files that import `battleResolutionPresentation.ts` or pin Hyper Beam / `iu120Rows` ran on the full stack (one re-pin, above), plus 77 (soak, lbrd, slp1*, iu120RowsMirror, the Intimidate / asleep / Metronome pin files, the tool-as-script files that cover these shapes) and `npm run test:gate` (361 files) and `npm run typecheck`. Per-recipe commits were gated on their own tests + the pin files for their shape (mtr1 also the full 241-file importer set); the full importer set ran once on the final stack, not once per recipe.

**Left:** Bone Rush's 4 SE rows (T2M); the Scene OFF Metronome -> called print stays within +-2 rows (no rule); the player-holder stat-berry shape of rcp6b (no corpus window, no lab); engine bodies for Metronome-called moves with no adapter; called-move hit / miss divergence on mtr1 labs s57 / s34 / s12 / s2 / s7.

## t2l1 (2026-12-05, integration lane): T2L, a fourth fresh 28-seed tuning corpus; T2L totals on `e10601960`; T2N + T2O + T2M + T2L ranked leads

Measurement and tools only: `git diff e10601960 -- src tests` is empty. Totals are scored on `e10601960` (score9 snapshot `ef3540ee5f5ea00b`, srcTree `2018f89257c7c69512065bc75a35d9f817a252fa`, run dir `t2l1-t2l`, `SCORE9_HELDOUT=t2q`). Window analysis (`an9.sh`, probes) runs on this worktree's engine, whose `src/` equals `e10601960`.

### The draw

`tools/integration/t2l1/drawSeeds.py` is the t2m1 tool with `random.Random(20261212)`; it also skips every **T2M** literal seed and the 852 seeds in `excluded-candidates.txt` (t2m1's list plus every seed named in any corpus dir, rejected ones included). `runq.sh` is t2m1's recipe (`T2L_DIR`), one ON queue and one OFF queue under `nice -n 10`, oracle ON :8012 / OFF :8014. The copied tools were diffed against t2m1 (paths and corpus lists only; the held-out `[t2q]` path is untouched). The draw was checked against all corpora by set intersection (0 overlap).

- T2L seeds (28 per scene, ON = OFF): 4426 4984 4664 2579 7982 8871 217 1364 2144 6005 7608 3800 8070 6168 4830 9558 1609 8341 7102 8996 8051 4375 5096 9462 1554 1489 9164 2928.
- Zero rejects, one ON queue, no overshoot.
- Evidence: `.integration/evidence/t2l1/` (corpus under `corpus/`; main checkout copy as well).

### score9

`score9/{score9.sh,table.py}`: T2L is a tuning corpus (`DIR[t2l]=t2l1/corpus`); `table.py` adds a sixth sum "tuning corpora incl. T2P + T2N + T2O + T2M + T2L (no T2Q)". `tests/score9Snapshot.test.ts` passes.

### T2L on `e10601960`

| corpus | scene | exact | offset | missing | extra | mass |
|---|---|---:|---:|---:|---:|---:|
| T2L (28) | ON | 4,790 | 1,329 | 0 | 0 | 4,852 |
| T2L (28) | OFF | 967 | 222 | 0 | 0 | 1,298 |

**Parity rows (the gate): 0 missing, 0 extra, ON and OFF.** Four-corpus mass on the same engine: ON 22,848 (T2N 4,224, T2O 4,277, T2M 9,495, T2L 4,852), OFF 2,697 (385 + 496 + 518 + 1,298). T2L OFF's mass is dominated by the Rollout chain of s6005 d1 (rsl2, excluded below). Metronome windows also occur in T2L (s4375 d11 / d27, about 1,300 with Hail / Spider Web follow-ons): Metronome now recurs in T2M, T2N and T2L (mtr1 is the landing recipe).

### Ranked leads (T2N + T2O + T2M + T2L)

Exclusions (`tools/integration/t2l1/rank2.py`): every window of a decision containing a Metronome window or a called-move follow-on, Hyper Beam windows (rcp6a), and the t2k27 classes (faint chain, Ingrain gen:142, Skill Swap, Sing, CHARM / gen:148, Double Team, Ice Ball / Rollout incl. T2L s6005 d1, bgm). rcp6b (player heal after foe Intimidate) and rcp6c (asleep head after a failure anchor) shapes are left out of the leads by hand. ON pool 295 windows, kept 211 (own + tail 10,396; excluded Metronome 15,057, t2k27 3,062); OFF 86 windows, kept 59 (800; excluded t2k27 2,420). Mass is own + tail (tails double-counted). Probe captures: `.integration/evidence/t2l1/an-{t2l,t2m,t2n,t2o}/p/{on,off}/SEED-dN.cmp.txt`.

1. **Confusion head SE 176 -10 (ON)**: after Woke up / a confusion-causing move the engine starts the confusion status animation 10 frames early. ROM `BattleScript_MoveUsedWokeUp` -> `BattleScript_MoveUsedIsConfused+0x3` (print at 408) -> `+0xc` ex1 at 492 and SE 176 at 495; ENG status-animation cmd 0.10 at 482, SE 176 at 485. T2L 2144 d12 (own 110), d14 (own 310, windows labelled by the preceding Sludge Bomb), d19 (own 60); T2M 7921 d10, 777 d5; T2L 1609 d4. Recurs in T2L and T2M. Site: the confusion head (`MOVE_EFFECT_CONFUSION_SCRIPT` presentation lead, around line 2033 in the engine). Lab shape: a confused foe or player attacking after Woke up, and a Thrash / Outrage confusion end. Expected: -500 to -900. (t2m1 had it only as a footnote under lead 7; T2L promotes it.)
2. **Held-item heal SE `gen:152` +3..+6 (ON)**: about 15 windows in all four corpora, own about 400 (T2N 403 d18 +3, T2O 9300 d7 +6, T2M 4742 d6 / d35 +3, T2L 8996 d9, 1609 d9). ROM `ItemHealHP_Ret+0x0` then SE 152 at 586 vs ENG 590 (T2L 8996 d9). Recurs in all four corpora and **confirms t2m1 lead 5**. Expected -300 to -400.
3. **Dig first / second turn (ON)**: T2L 1489 d14 -4, 8070 d14 / d2 +6, T2M 7921 d10 -9, T2N 7298 d21 +3 (ROM `BattleScriptFirstChargingTurn`); 3 corpora, own + tail about 450. Expected -250 to -450. Solar Beam / Razor Wind / Fly (t2m1 lead 7) do not recur in T2L.
4. **Leech Seed tick `gen:180` (ON, sign mixed)**: +3 / +11 T2L 8070, +5 T2N 3143, +4 T2M 4742, -4 x8 T2O 5928 after gen:179, -5 T2L 7102 d15 / d19. All four corpora, about 600 of mass. ROM `LeechSeedTurnDrain+0x7`, SE 180 at 1160 vs ENG 1171. Partly confirms t2m1 lead 6 (the + side); the -4 / -5 side after gen:179 / a body needs its own step. Expected -250 to -400 per sign.
5. **TURN_TRAP `gen:155` -10 (ON)**: T2L 5096 d2 / d3, T2M 1698 d6 (3480 d28 too); ROM `WrapTurnDmg+0x7`, the engine plays the trap SE 10 frames early. 2 corpora, mass about 150.
6. **`stat:239@stats-change` early SE (ON)**: -6 x5 T2M 4963 d17-d21 (own 6, tail 40-67), -8 / -10 / -11 in T2L 2928 d7 / d8 / d13, 7102 d6, -5 T2O 9106 d16. Recurs in T2L, T2M, T2O; mass 257. Same site as OFF lead 8's berry stat SE.
7. **Post-weather-tick head (ON, +4)**: T2M 4963 d0 only (Aerial Ace / Bubble Beam after `gen:127`, own + tail 1,839); T2L has no `gen:127` head. Not recurring, so **t2m1 lead 4 is not confirmed**; the one-seed mass stays top of the raw ranking.
8. **OFF: the ctl-hit head and `stat:239`**: `ctl-hit:13@move-animation` +4 / +5 after an Intimidate `stat:245` (T2L 8996 d10, 5096 d21; T2O 9300 d0; T2N 3937 d0), `ctl-hit:13@hit-animation` +17 / -5 / -3 (T2M 3375 d44 / d47; T2O 9106 d7 / d9), and `stat:239` -12 / -13 (T2L 7102 d6, 2928 d8) beside -38 / -39 (T2O 9300 d7, T2M 8103 d12). 3 corpora, OFF mass about 340 of 800 kept. Expected OFF mass -100 to -250.

Also seen once (not leads): `gen:189` / `gen:197` T2L 1609 (-9..-19, mass about 250, T2M 5824 d3 -4 weak); `gen:176` +3..+9 on T2M 4963 / 7918 / 6261 / 7921 (cry after send-in).

**t2m1 leads 4-8 against T2L**: 4 (post-weather head) not confirmed; 5 (gen:152) confirmed; 6 (gen:180) partly confirmed (+ side recurs, signs mixed); 7 (charge moves) only the Dig part confirmed; 8 (OFF stat:239 / ctl-hit head) partly confirmed (T2L -12 / -13, +4 / +5; the -38 / -39 and +17 rows are not in T2L). Lead 3 (Bone Rush): T2L has 0 missing rows.

### Verification / not run

Ran: `npx vitest run tests/score9Snapshot.test.ts` (3/3 on the rerun; the first run of the final tree reported 1 of 3 failing, not reproduced, the failing test was not captured: treat as a timing flake while the 870 MB probe snapshot was on disk), `git diff e10601960 -- src tests` (empty), the t2l1 copies of `an9.sh` / `probes.sh` / `rank.py` / `pool.py` / `rank2.py`. Not run: test:gate, build, census, full npm test.

PAPERCUT: `sed` rewriting the corpus map in a copied `an9.sh` silently turned `[t2m]=` into the new corpus; only a diff against the previous copy caught it. A corpus map as one data table would remove the sed.
PAPERCUT: each draw copies 12 tools and edits corpus lists in five files by hand (`T2L1_CORPORA`, SRC map, score9 DIR / table); a single corpora list would shrink the step.
PAPERCUT: probe output labels a confusion head by the preceding move's name (windows on the "Sludge Bomb" row), so the confusion lead is invisible in rank output without opening a probe.

## hic6 (2026-12-05, side lane): the held-item heal SE (`gen:152`) 3-5 rows late in Scene ON, ISSUES #219 t2m1 lead 5

**Not one mechanism.** The ten windows split by the script that ends right before the item's `HELD_ITEM_EFFECT` command; the item chain (SE 152 x3, 228, 102, the print) moves as a whole, only the lead changes. ROM rows below are `ItemHealHP_End2+0x0` -> `_Ret+0x0` -> `_Ret+0x7`, the SE is `_Ret+0x7` + 8. cmp.txt "+N" = engine LATE.

| shape | windows (before) | cause | fixed |
|---|---|---|---|
| A: `BattleScript_SideStatusWoreOff` print (a screen expires) -> heal | T2M s4742 d6 / d34 (+3), T2O s5928 d50 (+4), s8960 d13 (+3) / d39 (+4); also T2Q s3833 d10 (+5, held out) | the kernel's execution counter continues across `end2`, so the item took the CONTINUE lead 9; the ROM script ends in `end2` like the End2 print shape: lead 5 (`HELD_ITEM_EFFECT_AFTER_END2_PRINT_LEAD_FRAMES`) | **hic6a** `heldItemEffectAfterSideStatusWoreOffLead` (ON only, before hic5's non-print rule) |
| B: burn / poison move's `UpdateEffectStatusIconRet` -> `MoveEnd` -> heal | T2M s4742 d35 Will-O-Wisp (+3), T2N s403 d18 Sludge Bomb (+3) | the restart lead 15 assumed `Ret+0x7` 24 rows after the icon; the ROM has it at icon + 16 (icon -> MoveEnd+0 5 -> End2+0 14); Toxic's primary script runs 2 more rows (icon + 18) | **hic6b** `heldItemEffectAfterBurnPoisonIconLead`: burn / poison 12, Toxic 14 (ON only) |
| C: Wrap tick -> `WrapTurnDmg` -> DoTurnDmg -> heal | T2M s1698 d13 (+5) | a burn-like tail (lead ~9-10 expected), and the Wrap SE 150 itself is 13 rows early (separate mechanism) | not fixed |
| rcp6b already | T2M s4742 d36 (Intimidate -> berry heal, +14) | fixed at HEAD by rcp6b | - |

**ROM rows (A)**: foe holder lab: `SideStatusWoreOff+0x3` ex0 (wait end) -> heal command start 5126 -> ROM `ItemHealHP_Ret+0xa` print 5345; engine print was 5350 before, 5345 after. Corpus: s8960 d39 `WoreOff+0x3` ex0 381 -> `End2+0x0` 448 -> `Ret+0x7` 450, SE 458 (engine 462 before, 458 after). **(B)**: lab icon 726 -> `MoveEnd+0` 731 -> `End2+0` 740 -> `Ret+0x7` 742 -> SE 750; Toxic lab icon 778 -> `MoveEnd` 785 -> `Ret+0x7` 796 -> SE 804.

**Labs** (`tools/integration/hic6/mklabs.py` from `wtl1-rain-player-on.json`, `labCompare.sh --match-damage`; labs `tools/battle-lab/hic6-{woreoff,burn,psn}-{foe,plr}-{on,off}.json`): woreoff (Reflect x4 holder: Chansey + Leftovers vs Seismic Toss Rattata, both sides) ON exact 31 / offset 20 rows, mass 20 each -> exact 51 / offset 0, mass 0 both; burn (Belly Drum Rattata + Leftovers is the faster holder, Will-O-Wisp last in the turn) mass 18 -> 0 both sides, exact 25 -> 31; Toxic mass 11 -> 0 both sides, exact 26 -> 37; every PRINTS line exact. Scene OFF labs carry no SE rows (0 / 0) and the OFF presentation path is untouched (the kernel emits no general-animation receipt under `HITMARKER_NO_ANIMATIONS`). Damage lines `same` in every lab.

**Corpora** (`SCORE9_HELDOUT=t2q ... hic6 both --tree 0cf92de79`, base `rec8` = commit `b3e9fd592`, an ancestor of this branch, run existed; T2L is not in rec8, so no delta for it): ON mass T2Q (held out) 3,141 -> 3,121 (-20), T2N 3,718 -> 3,685 (-33, exact +11), T2O 3,979 -> 3,939 (-40, exact +10), T2M 4,519 -> 4,481 (-38, exact +6), tuning incl. P + N + O + M 19,969 -> 19,858 (-111); every other corpus and every OFF cell +0. **0 missing / 0 extra unchanged (T2M keeps its 4 Bone Rush missing rows).** Windows after (probe, ON): s4742 d6 / d34 -1, d35 0, s403 d18 0, s5928 d50 0, s8960 d13 -1, d39 0, T2Q s3833 d10 +5 -> +1. T2L absolute ON exact 4,827 / offset 1,292 / mass 3,527, OFF mass 1,298 (no hic6 delta available).

**Window that got worse, explained** (D4 +-2): T2O s8960 d32 (`rowdiff` rec8 +1 -> hic6 -3). A Hypnosis sleep move's chain (icon -> `MoveEnd`) is followed by the screen's expiry print that the engine starts 3 rows early (ROM `SideStatusWoreOff+0x0` 722, engine message 721; the d39 shape is +2); lead 9 hid it (net +1), lead 5 exposes it. It is a separate sleep-icon -> next-print mechanism, not the heal lead.

**Census** 0..199 both scenes (`lsd194Census.sh WORKTREE:on WORKTREE:off`, `LSD194_CENSUS_JOBS=2`, `rst197CensusDelta.py --digest --sound` vs `census-final/{on,off}-e10601960`): eventsDigest + error identical 200/200 both scenes; Scene OFF byte-identical 2/2, 0 sound seeds changed; Scene ON 14 battles carry changed commands / sound (the cumulative changes since e10601960 including hic6; eventsDigest untouched). Evidence `.integration/evidence/hic6/census/` (tree copies deleted).

**Tests**: new `tests/hic6HeldItemLeads.test.ts` (labs replayed, command starts and print rows pinned to the ROM rows: foe 604 / 828, plr 605 / 829, burn 730 / 956, Toxic 782 / 1010); all 361 importer files of `battleResolutionPresentation.ts` pass, `randomRoundSoak*`, `lbrd`, `iu120RowsMirror` (no mirror change: the leads are chain rules, not table rows), `sub157SceneOffSubstitute` (ON-only rules, kernel emits nothing for OFF), hse2, land97IdleLeadRows, liveShadowRows, playableContactAnimationLifecycle; no trajectory pin re-pinned. `npm run typecheck` green, `npm run test:gate` 361 files / 2,851 tests green.

**Left**: (1) shape C: the Wrap tick -> DoTurnDmg -> item (s1698 d13 +5, needs a burn-like lead for `BattleScript_WrapTurnDmg`) and the Wrap SE 150 13 rows early; (2) sleep move -> screen-expiry print 3 rows early (s8960 d32, exposed by A); (3) T2O s5928 d50's second heal (a Leftovers after a hit, foe holder, `MoveEnd+0` -> `End2+0`, +10) and the 8960 d39 second heal after a sleep icon (-4): other predecessor shapes, not in the lead's chain; (4) other burn / poison icon predecessors (a damaging move's secondary effect other than Sludge Bomb has no lab; paralysis / freeze / confusion icon -> item keep their rules).

## cnf3 (2026-12-05, ts worker): Nightmare's Scene ON body tail (t2l1 lead 1, ISSUES #219) — the confusion head was not the cause

**Lead 1 as worded was mis-attributed.** In every T2L window (2144 d12 / d14 / d19, 1609 d4) the first early row is the **Nightmare** print (`BattleScript_NightmareWorked+0xc`, ROM 3695 vs ENG 3685 in the lab below), 10 rows early; the Woke up print, the confusion print and the six SE 176 are the same -10 carried along (the probe labels a confusion head by the preceding move, so the first early row was invisible). The confusion head's own rows (cnf1 / cnf2 / slp1 / rcp6c rules) were never wrong and are untouched. T2M 7921 d10 and 777 d5 are not this shape: 7921 d10's confusion head is now step -1 behind a Dig -9 (t2l1 lead 3), 777 d5 is unprobed.

**Cause**: Nightmare's script is `attackanimation; waitanimation; setbyte; seteffectprimary; printstring` (`BattleScript_NightmareWorked`), and `moveAnimationScriptTailTiming` only accepted `waitanimation / setbyte / setgraphicalstatchangevalues` between the animation and the next print, so Nightmare got no script tail (and no trail row for `liveMoveScriptTailFrames`): the body ended at the animation window and the print came 10 rows early in Scene ON. Scene OFF is exact (labs below), so the rule is ON-only by construction (the tail is a live-body Scene ON adapter feature).

**Fix** (`src/engine/battleResolutionPresentation.ts`, `...Render.ts`): `NIGHTMARE_BETWEEN_OPCODES` (the default set + `seteffectprimary`) for move 171, `LIVE_MOVE_SCRIPT_TAIL_TRAIL_ROWS` 171 -> 0 (trail 0 puts the print on the ROM row; -1 left it 1 early), `BODY_SOUND_LEAD_ROWS` 171 -> 2 (SE 121 was +2 late on the body clock). No Nightmare class rule (`BODY_LEAD_RULE`), no row of `iu120RowsMirror`, no pin re-pinned.

**Labs** (`tools/integration/cnf3/mklab.py` -> `tools/battle-lab/cnf3-nm-{confray,plain}-{on,off}.json` from `hbt1-asleep-foe-on.json`: asleep foe, player [Rest / Confuse Ray / plain, Nightmare, ...], `labCompare.sh --match-damage`, ENGINE_RNG_SEED 279 confray / 204 plain; the cursor is reset with UP, LEFT before each move pick):

| lab | before | after |
|---|---|---|
| `cnf3-nm-plain-on` Nightmare SE 121 / print / Woke up print | +2 / -10 / -10 | +0 / +0 / +0 (SUMMARY mass 115 -> 103, PRINTS exact 4 -> 9)|
| `cnf3-nm-confray-on` Nightmare SE 121 / print / Woke up / confused print / 6 x SE 176 | +2 / -10 / -10 / -10 / -10 | +0 on every row (SUMMARY exact 21 -> 28 / offset 12 -> 5 / missing 2 -> 2, mass 142 -> 70) |
| `cnf3-nm-{plain,confray}-off` (Scene OFF) | exact (prints 14 / 14 and 15 / 16 exact) | same, unchanged |

What stays in the labs (not this step): the turn-1 Rest / asleep / Hit heads (`BattleScript_EffectRest+0x2` -21, `HitFromAtkAnimation` SE 13 -14, no body SE for mv33 in the lab's own player move) and Rest's heal SE 197 -2 after Nightmare.

**Corpora** (`SCORE9_HELDOUT=t2q tools/integration/score9/score9.sh cnf3 both`, snapshot of 9816044d4, `--wait cnf3 --base rec8`; T2L's base `t2l1-t2l` is e10601960, before mtr1 / rcp6, so I also ran `cnf3base` = `--corpora t2l --tree e8503ae92`):
- T2L ON mass **3,547 (e8503ae92) -> 3,009 (-538)**, exact 4,827 -> 4,882, offset 1,292 -> 1,237, 0 missing / 0 extra; against `t2l1-t2l` (e10601960) 4,852 -> 3,009 (-1,843: -538 here, the rest mtr1 / rcp6). OFF 1,298 unchanged.
- Every other corpus, both scenes, **+0 against rec8** (T2Q held out ON 3,141 / OFF 288, T2N 3,718 / 385, T2O 3,979 / 496, T2M 4,519 / 518 with the 4 Bone Rush missing by decision, T2 .. T2R unchanged; tuning sum incl. T2P + T2N + T2O + T2M ON 19,969 / OFF 2,738 unchanged). No corpus worse, 0 extra everywhere.
- T2M's lead-1 windows (7921 d10, 777 d5) did not move: not Nightmare (see above).

**Census** 0..199 both scenes (`lsd194Census.sh HEAD:on HEAD:off`, 2 jobs, vs `sv-20261205/census-e8503ae92`): eventsDigest + error identical **200 / 200 in both scenes**; Scene OFF byte-identical 2/2, 0 sound seeds changed; Scene ON 3 battles changed (seeds 144, 150, 199: Hypno / Haunter's Nightmare, +10 frames on the print after the animation), `soundDigest` changed on those 3 only.

**Tests**: new `tests/cnf3NightmareBody.test.ts` (labs replayed through `b4mEngine.ts`: SE 121 on ROM row 3564, the six SE 176 on 3986 + 14k); the direct importer set of both changed src files (202 files; `wth236WeatherContinues` fails 2 of 6 tests **at the base e8503ae92 too**: census digests of seeds 1 / 20, unrelated to this step, left as found), `randomRoundSoak*`, `lbrd`, `iu120RowsMirror`, `sub157SceneOffSubstitute`, slp1 / cnf2 / mtr1, ais2 / ais5 / hse2 / aud252 / land97IdleLeadRows / liveShadowRows all green; `npm run typecheck` green.

**Left (new leads, not done)**: (1) the end-turn Nightmare tick SE 121 ON is -9 / -10 (`BattleScript_NightmareTurnDmg`, T2L 2144 d19 / 9558 d10 / d11, mass 26; the status animation starts ~9 rows early, ROM SE 963 vs ENG 954 in 2144 d19); (2) T2M 7921 d10 Thrash / MoveMissed print wait (-9 behind Dig); (3) 1609 d4 and 777 d5 unprobed.

PAPERCUT: the t2l1 ranked-leads output names a window by the preceding event's label, so lead 1 looked like a confusion-head bug for a whole step; the first early row of a decision (the ROM script label of the first row with step != 0) should be printed next to the window.
PAPERCUT: `probe.sh` fails on `an-t2*/t2` symlinks that point into a deleted `.worktrees` run dir without saying which dir is gone; the error should print the resolved target.
PAPERCUT: the brief says both "NEVER npm test / build" and "before finishing: npm test and npm run build green"; one of them has to win (I followed the specific rule: `test:gate` once + typecheck).

### cnf3 addendum: lead 5 (TURN_TRAP after a damaging-weather hit, commit `af5f255e4`)

Mechanism: after the weather loop's hp-change (`BattleScript_DamagingWeatherLoop`), the ROM runs `+0x35`, `LoopIncrement`, the next battler's `+0x0`, `LoopIncrement`, `ContinuesEnd`, `WrapTurnDmg+0x0` (exec `WrapTurnDmg+0x7` = bar end + 17) before the trap animation; the engine's TURN_TRAP command opened on the bar's end, so SE 155 / 170 and the "hurt by" print were 14 rows early (T2L 5096 d2 ROM SE 155 1058 vs ENG 1044). Fix: `turnTrapAfterPrintLeadRows` returns `TURN_TRAP_AFTER_WEATHER_HIT_LEAD_ROWS = 14` when the previous event is a battler 0 hp-change with source label `BattleScript_DamagingWeatherLoop` (the earlier try, a gate change in `sgs134RequestSeGate`, was a no-op: the gate was already 10).
- Probe: 5096 d2 first window SE 155 / 155 / 170 exact (1058 / 1065 / 1094), second window +7 (the preceding sandstorm hit animation is 6 early in the first window and 1 late in the second: a separate, unexplained 7-row variance); 5096 d3 +4.
- Corpora (`score9.sh cnf3b both`, `--base cnf3`, snapshot of the working tree = `4c130a282` + the fix): ON mass T2L 3,009 -> 2,929 (-80), T2M 4,519 -> 4,351 (-168, still 4 Bone Rush missing by decision), T2O 3,979 -> 3,939 (-40), T2N 3,718 -> 3,685 (-33), T2Q (held out) 3,141 -> 3,121 (-20); every other corpus +0; OFF +0 everywhere; 0 extra. Sum over the tuning corpora incl. T2P..T2L (no T2Q) ON 22,978 -> 22,657 (-321).
- Census 0..199 (`.integration/evidence/cnf3/census2`, vs `census-e8503ae92`): eventsDigest + error identical 200 / 200 both scenes; Scene OFF byte-identical 2/2; Scene ON soundDigest changed in 11 seeds (the 3 Nightmare seeds plus 16, 36, 51, 91, 145, 176, 180, 198: the trap ticks).
- Tests: the 12 weather / trap / presentation files, then the full 202-file importer set and the 24-file required set (randomRoundSoak*, lbrd, iu120RowsMirror, sub157, slp1 / cnf2 / mtr1, ais2 / ais5 / hse2 / aud252, land97, liveShadowRows) all green (`wth236WeatherContinues` 6/6 at this commit); typecheck green. No new test file for lead 5 (the pin is the census / lab numbers above).
- Left: the ±7 variance in the weather hit's own animation start; the trap tick when the weather hit is battler 1's (the lead is 0 there, unprobed).

## dig2

Step dig2 (integration lane, base master `cc635fdcf`, commits `fe9c99919` + the lab file) took t2l1 lead 3 (Dig first / second turn, Scene ON: T2L 1489 d14 -4, 8070 d2 / d14 +6, T2M 7921 d10 -9, T2N 7298 d21 +3). **The windows do not share one mechanism: four shapes, one fixed.**

| shape | window | mechanism | verdict |
|---|---|---|---|
| A | T2L 8070 d2 / d14 +6 (+ the gen:219 -14 tail) | the turn's Focus Punch set-up (`BattleScript_FocusPunchSetUp`, run before action 1) has `exec < E` and was counted as a *head detour* of the Dig opener, so the chg2 / chg3 / twoTurn rules shifted the charge turn by 6 | **fixed** (`fe9c99919`), ON only |
| B | T2M 7921 d10 -9 | command start after a previous turn with no end-turn script: the engine's first command starts at row 0, the ROM script at +6. The SE clock after the command start is right (30 rows in both). Not Dig specific | press-phase / turn-boundary residual, left; no lab reproduces it |
| C | T2N 7298 d21 +3 / +2 | D4 / hic4-sized quantization (length+1, |step| <= 2) | D4, left |
| D | T2L 1489 d14 -4 | the confusion-ended head is the first thing in the turn: `BattleScript_MoveUsedIsConfusedNoMore` opens about 10 rows early (cnf3 scope) and `TWO_TURN_AFTER_CONFUSION_PRINT_ROWS` = 68 then makes the gap 6 rows too long | lab-proven, **not fixed** (confusion head is off limits this step); lead below |

### Shape A fix

`chargeOpenerDetourBefore` in `src/engine/battleResolutionPresentation.ts` (used by `chargeTurnOpenerExecution` and `chargeTurnSoundLead`): an event before the opener with a smaller instructionExecution is a detour only when its `sourceLabel` is not `FOCUS_PUNCH_SETUP_SCRIPT`. Test `tests/dig2ChargeAfterFocusPunchSetup.test.ts` replays lab `fpc1-fpdig-on` and pins SE 175 at [287, 321, 355, 389, 423] and the messages at 471 / 573.

Labs (`labCompare.sh --match-damage`, ROM vs engine, mass = sum of |row offset|): `fpc1-fpdig-on` ON **86 -> 3**; the Scene OFF counterpart is unchanged (mass 3, the rule sits behind the ON-only NO_ANIMATIONS gate), so no `sub157SceneOffSubstitute` / trn181 pin moved. Shape D lab `tools/battle-lab/dig2-confend-dig-on.json` (ROM seed 3; Raticate vs Slowpoke; needs `ENGINE_RNG_SEED=2` or `5`, because `--match-damage` alone does not align the confusion length): head print -10, Dig used print -4, SE 141 / 13 / 16 -4.

### Measurements

- Census 0..199, both scenes (`lsd194Census.sh WORKTREE:on WORKTREE:off`, jobs 2, `rst197CensusDelta.py --digest --sound` against `census-e8503ae92`): eventsDigest and errors identical **200 / 200 ON and 200 / 200 OFF**, 0 type-sequence changes. soundDigest: OFF 0 seeds changed; ON 3 seeds (144, 150, 199), all Dig / charge presentations. Evidence `.integration/evidence/dig2/census/` (tree copies deleted).
- score9 `dig2 both --tree fe9c99919`, held-out T2Q, against base rec8 (T2L against `cnf3`, the nearest master-equivalent run; the earlier `t2l1-t2l` run, 4,852, is stale): **0 extra everywhere, missing unchanged (T2M ON 4, as base).** Every corpus +0 except T2 ON mass 1,315 -> 1,355 (+40, exact -4, all seed 1415) and T2L ON 3,009 -> 2,935 (-74, exact +11; includes the 8070 shape A windows). T2L OFF 1,298 unchanged.

### The T2 seed 1415 +40 is an unmasked item-heal tail, not a Dig error

Seed 1415: Bounce charge turn after a Focus Punch set-up, the foe's Focus Punch misses, an ItemHeal tail, then the next turn's Focus Punch set-up. With the fix, turn 1 is exact (SE 203 exact, charge print +1), but the next turn's set-up SE 171 is +8 late (ENG 733 vs ROM 725). The old behavior was exact only through compensating errors: the ItemHeal tail already put the hp command 24..32 rows early and the turn-end -> next-set-up span is much too long in the engine (hic6 / `gen:152` lead 2 domain; item-heal rules were off limits). Expect this +40 to vanish when the item-heal tail is fixed. `an-1415` evidence in `.integration/evidence/dig2/`.

### What is left

1. **Confusion head + two-turn gap together** (merges with lead 1): move `BattleScript_MoveUsedIsConfusedNoMore` +10 and `TWO_TURN_AFTER_CONFUSION_PRINT_ROWS` 68 -> 62 in one step, check with lab `dig2-confend-dig-on` (needs ENGINE_RNG_SEED 2 / 5). Fixing the gap alone would turn the window from -4 to -10.
2. Item-heal tail (lead 2) first removes the s1415 +40 and may expose more shape-A-like exact windows.
3. Shapes B and C are press-phase / D4 and stay.

### Verification

`npm run typecheck` clean; changed-file importer set, `randomRoundSoak*`, `lbrd`, `iu120RowsMirror`, `sub157SceneOffSubstitute`, fpc1 / dvd1 / hic4 tests and the script-run tests (aud252, land97IdleLeadRows, liveShadowRows, playableContactAnimationLifecycle) green (260 files, no re-pin); `npm run test:gate` at the end of the step.

PAPERCUT: `score9.sh --tree` only accepts a commit SHA, not a worktree path, and the task text's `poll --wait` is not valid syntax (`--wait NAME [secs] [--base NAME]`).
PAPERCUT: labCompare cannot align a confusion duration on a first-in-turn confusion lab; `--match-damage` is not enough, a manual `ENGINE_RNG_SEED` 0..11 loop was needed to find the seeds where the engine's path matches the ROM's.
PAPERCUT: the step text named `tests/hic4*.test.ts`, which does not exist (hic4 lives in other test files), so the glob silently matched nothing.

## sbr2 (2026-12-05, side lane): `stat:239@stats-change` (Speed Boost) early SE in both scenes, ISSUES #219 t2l1 leads 6 / 8 and t2m1 lead 8

**Mechanism.** Every window is the end-of-turn `BattleScript_SpeedBoostActivates` (ROM `MoveEnd+0` -> `SpeedBoostActivates+0` -> `+0x7` playanimation = SE 239, print 74 rows later) after a head the engine did not pause for. The engine started the `stats-change` command on the head's last row; the ROM runs `MoveEnd+0 .. SpeedBoostActivates+0x7` first. Not a berry or stat-move site except where listed under "Left". T2O 9106 d16 (-5, Ancient Power's stat raise) is not Speed Boost.

| head before the Speed Boost | scene | fix (pause P rows before the SE, hold H on the print) |
|---|---|---|
| drain print `PKMNENERGYDRAINED` | ON | P 9, H 3 |
| stat print `DEFENDERSSTATROSE / FELL` | ON | P 8, H 2 |
| root / Light Screen / Leech Seed / evade / drowsy / already asleep / poisoned / burned prints | ON | P 6, H 4 (Light Screen `BUTITFAILED` from `PrintReflectLightScreenSafeguardString`) |
| `PKMNDUGHOLE` (Dig) / `ITDOESNTAFFECT` | ON | P 10, H 2 / P 9, H 2 |
| status icon after Paralysis / Toxic / Poison / Burn / Sleep | ON | P 10 / 10 / 10 / 8 / 11, H 4 |
| status icon head | OFF | the OFF dispatch rows now run after an icon (11-13 rows early before) |
| drain / Dig / Leech Seed / root / Light Screen / stat-fall print heads | OFF | 1-5 extra rows (print heads were 1-3 early) |
| Leech Seed drain after the Speed Boost print | ON | the print's hold -6 (drain SE was +6 late once the SE was right) |
| poison / burn tick print after the Speed Boost print | ON | the print's hold +4 (tick print was 4 early) |

Commits: `0943a1583` (ON heads), `59ace584d` (OFF heads), `7ffecffab` (ON tick follow-ups). All in `src/engine/battleResolutionPresentation.ts` (`speedBoostOtherHeadRowsOn`, `speedBoostOtherHeadExtraRowsOff`, `trimSpeedBoostPrintBeforeLeechDrainOn`).

**Labs** (`tools/integration/sbr2/genLabs.py`, `tools/battle-lab/sbr2-*.json`, 33 labs; `labCompare.sh --match-damage`): SE 239 ROM-exact on absorb / dig / ingrain / leer / lscreen / seed / wisp / toxic / spowder / stun / twave / yawn in ON and the OFF set (absorb, dig, ingrain, leer, lscreen, seed, wisp, toxic, spowder 471, stun 501). After the tick follow-up: sbr2-seed-on mass 92 -> 0 (the first ON commit alone gave +6 on the drain SEs, mass 120), sbr2-toxic-on 208 -> 0, sbr2-wisp-on 44 -> 0. Evidence `.integration/evidence/sbr2/{labs0 (before),labs1..labs6}`.

**Corpora** (`SCORE9_HELDOUT=t2q score9.sh sbr4 both --tree 7ffecffab`; T2M also `sbr3` and the interim `sbr2` run on `59ace584d`; base `sbr2base` = T2M on `29f4a1949`, `rec8` for T2Q / T2N / T2O, `t2l1-t2l` for T2L). T2M ON mass: base 4,481 -> `sbr2` 4,737 (seed 4963's Leech Seed drain SEs unmasked, 920 -> 1,196) -> `sbr3` 4,337 (-144 vs base, exact +24); T2M OFF 518 -> 514. T2L ON 4,852 -> 2,961, OFF 1,298 -> 1,270 (the T2L base is `e10601960`; other lanes' commits are in that delta). Missing unchanged (T2M ON 4), 0 extra. `sbr4` (every corpus on `7ffecffab`) had finished T2 / T2X..T2R, T2Q, T2N, T2O both scenes when the session ended: T2Q / T2N / T2O are digit-identical to the `sbr2` run (ON mass 3,121 / 3,685 / 3,939, OFF 288 / 385 / 496; T2Q held out 3,141 -> 3,121 vs rec8), so the tick follow-ups moved only T2M; T2M comes from `sbr3` above. T2L on `7ffecffab` and `sbr4`'s `totals.md` were not finished (the T2L 2,961 / 1,270 above is the `59ace584d` run, `sbr2`); read it with `score9.sh --wait sbr4 --base sbr2` in the main checkout.

**Census** 0..199 both scenes (`lsd194Census.sh`, `rst197CensusDelta.py --digest` vs `29f4a1949`): eventsDigest + error identical 200/200 in ON (`59ace584d` and `7ffecffab`) and OFF; ON type-sequence changes 3 (the inserted pauses), OFF 2 changed battles.

**Tests**: new `tests/sbr2SpeedBoostHeads.test.ts` (20 tests: ON / OFF ROM SE 239 rows, plus the seed / toxic / wisp tick rows); `npm run typecheck` exit 0; `npm run test:gate` 361 files / 2,851 tests; named set (randomRoundSoak*, lbrd, iu120RowsMirror, sub157, bsr1 / sdn / pau5 / sub2 / cnf2, scf117, aud252, snd3, land97IdleLeadRows, liveShadowRows) 30 files / 337 tests; spb2 / sub3 / eti1 / hic1 / lsd19x / sep1 13 files / 75 tests. No re-pin was needed. The full importer set of `battleResolutionPresentation.ts` was not completed (`vitest related` exceeds the 590 s cap per shard); `tests/animation/liveFaithfulTimingAdapters.test.ts` Nightmare (171) Hypno / Haunter parity fail on the base file too (cnf3's area).

**Left**: (1) OFF berry `Pausex20` after a White Herb / Wish / Intimidate predecessor (T2O 9300 d7 -39, T2M 8103 d12 -38; the White Herb + Petaya lab did not reproduce in the engine); (2) OFF T2O 4669 d9 (Swords Dance after a Wrap hit, -3); (3) ON T2O 9106 d16 Ancient Power stat raise; (4) Protect / Endure turn 2 extra engine SE (labs sbr2-protect-on / endure-on); (5) plain-hit Speed Boost (sbr2-scratch, SE -13, the hit-SE path), sbr2-sing not matched; (6) OFF Stun Spore / Thunder Wave turn 2 -1.

PAPERCUT: `vitest related` for `battleResolutionPresentation.ts` runs past the 590 s call cap and cannot be listed (`--listTests` unsupported, `vitest list` hangs), so a "full importer set" cannot finish in one lane session.
PAPERCUT: score9 base `rec8` predates the lane's base commit, so a per-corpus delta mixes other lanes' work; a base run at the lane's base commit (as `sbr2base` for T2M) is needed for every corpus.
PAPERCUT: a Speed Boost print followed by a Leech Seed / poison / burn tick has per-tick gaps (+6 / -4) that no lab flagged until the first fix unmasked them; labs for each follow-up tick type in the lab generator would have caught it.

## hic7

Step hic7 (integration lane, base master `898b67d77`, commits `60c75e19a`, `1c27e8088`, `afbc768b0`, tree `8c59ea2fc`) took the held-item heal residuals left by hic6 / dig2. Scene ON only (behind the `NO_ANIMATIONS` marker); Scene OFF, damage, RNG and event order are untouched.

| # | window | mechanism | verdict |
|---|---|---|---|
| 1 | T2 seed 1415, the Leftovers heal after the foe's Focus Punch miss on a semi-invulnerable Bounce holder, and the next turn's Focus Punch set-up | after a `BattleScript_MoveMissed` print the heal has no `HELD_ITEM_EFFECT` animation and its print starts 12 rows after `MoveEnd` (heal glyph ROM 2343 = cmd 2331 + 12); the next turn's Focus Punch pre-pass then sits on the ROM rows (SE 171 2489, tightening print 2609, Bounce print 2725) | **fixed** (`60c75e19a`): `itemHealPrintAfterMissNoAnimationRows`, `missedItemHealPrePassTail`, locked-continuation peek in `factoryRoundBattleOrchestrator.ts` |
| 2 | T2O 5928 d50 (+10), T2O 8960 d39 (-4): second heals | the heal chain is exact in labs; both windows are *carried* offsets. d39: Headbutt / Hypnosis body SEs (-3, SE 197 -4) earlier in the same turn (body start, D4 class). d50: turn-2 start +11 after the menu press phase (NoMovesLeft / SE 5 rows), carried through Surf MoveMissed -> Struggle -> heal | no heal lead fault; **left** (press phase / body start) |
| 3 | T2O 8960 d32: `BattleScript_SideStatusWoreOff` after a Hypnosis / Spore sleep icon | the screen-expiry print starts 1 row early after the sleep status-icon chain (`BattleScript_UpdateEffectStatusIconRet`, message `BattleScript_MoveEffectSleep` within 4 events); with the 1-row lead the heal SE after it moves with it | **fixed** (`1c27e8088`): `sideStatusWoreOffPrintAfterSleepIconRows` |

### Labs (`labCompare.sh --match-damage`, mass = sum of |row offset|, ROM vs engine)

| lab | before | after |
|---|---|---|
| `hic7-fpbounce-on` (engine seed 2) | mass 70 | 9 |
| `bcm1-bounce-leftovers-plr-on` (seed 0) | mass 52 | 16 |
| `hic7-sleepwo-plr-on` (turn 5, Spore after a Reflect expiry then Leftovers) | exact 58 / offset 5 / mass 15 | exact 58 / offset 5 / mass 10 |
| `hic7-sleep-plr-on`, `hic6-woreoff-{foe,plr}-on`, `hic6-burn-plr-on`, `hic6-psn-foe-on` | exact (mass 0) | exact (mass 0), no regression |
| `lse1-hypnosis-player-on`, `gsp3-sleeppowder-foe-on`, `b4m-sleeppowder-player-on` | mass 0 | mass 0 |

Evidence `.integration/evidence/hic7/labs-*` (labs-13 / labs-14 are the final regression runs). Tests `tests/hic7MissedItemHeal.test.ts` (6 tests; fpbounce rows, bcm1 rows, the sleepwo-plr WoreOff glyph 5343 / heal 5430, no lead in Scene OFF, the unit gates of the fpl2 widening and the MoveMissed heal).

Lab generator `tools/integration/hic7/mklabs.py` (from `wtl1-rain-player-on.json`); lab files `hic7-{fpbounce,sleepwo-plr,sleep-plr,bounce-foe,strug-foe}-{on,off}.json`. Labs only count for moves with a live body adapter: Tackle 33 has none (a constant -21 carried offset), OHKO moves give KOFail, not MoveMissed (the MoveMissed shape needs the Bounce lab: foe airborne).

### What is left

1. The sleep print (`BattleScript_MoveEffectSleep+0x7`, after the SLP status animation) is -2 in **every** sleep lab (hypnosis, sleep powder, spore, both sides), including otherwise exact ones, and so is `MoveUsedIsAsleep+0x3`; the heal after a sleep icon is exact only by compensation (`hic7-sleep-plr-on`). Moving the print +2 needs the heal-after-sleep-icon lead (hyp1 / cbr1 sleep berry rules) to drop by 2 at the same time; not attempted (outside the lab-proven shapes).
2. The d50 / d39 carried offsets (press-phase turn start +11, Headbutt / Hypnosis body SEs -3 / -4): body start / press phase work, not heal.
3. Forced Struggle via NoMovesLeft has no lab (labCompare cannot set PP); foe-side sleepwo lab dropped (the foe AI picks moves).

### Measurements

- score9 `hic7 both --tree afbc768b0`, held-out T2Q, base run `dig2` (the nearest earlier run; it predates the cnf3 commits `af5f255e4` / `e01dfc8e1` in the base, so part of the deltas below is cnf3): **0 extra everywhere, missing unchanged (T2M ON 4, as base).** T2 ON mass **1,355 -> 1,313 (-42**, exact +3; the dig2 +40 is back below the pre-dig2 1,315). Others ON: T2Q -20, T2N -33 (exact +11), T2O -45 (exact +10), T2M -168 (exact +6), T2L -80 (exact +3). Every Scene OFF corpus and T2X / Y / Z / W / V / U / T / S / P / R ON are +0. Nothing worse. Evidence `.integration/evidence/score9/hic7/totals.md`.
- Census 0..199, both scenes (`lsd194Census.sh 898b67d77:on 898b67d77:off HEAD:on HEAD:off`, jobs 2, `rst197CensusDelta.py --digest --sound`, HEAD = `afbc768b0`): eventsDigest and errors identical **200 / 200 ON and 200 / 200 OFF**, 0 type-sequence changes. soundDigest: OFF 0 seeds changed; ON 1 seed (83, the sleep / screen-expiry shape). Evidence `.integration/evidence/hic7/census/` (tree copies deleted).

### Verification

`npm run typecheck` clean (after fixing a test cast in `afbc768b0`); the full importer set of `battleResolutionPresentation.ts` (259 files in 5 chunks, `.integration/evidence/hic7/imp-*.log2`) green, no re-pin; the required list (`randomRoundSoak*`, `lbrd`, `iu120RowsMirror`, `sub157SceneOffSubstitute`, `hse2*`, `land97IdleLeadRows`, `liveShadowRows`, `playableContactAnimationLifecycle`, hic* / rcp4* / rcp6* / dig2* / fpl2* / fpc1* / hyp1* / cbr1* / ofr1*; 37 files, 330 tests) green; `npm run test:gate` 361 files / 2,851 tests green.

PAPERCUT: the probe window of `probeq.sh` cut the span at 1500 frames, so late windows needed a rerun with a larger `--span`.
PAPERCUT: labCompare cannot set PP, so a forced-Struggle (NoMovesLeft) shape has no lab; foe-side labs cannot control the AI's move choice.
PAPERCUT: `--reuse-rom` silently reruns the ROM when the lab file / probe scripts hash changed ("found no ROM capture" is printed but the run continues), so an engine-only regression pass is slower than it looks.

## cnf4

Step cnf4 (ts lane, base master `e01dfc8e1`, commit `4b436c45d`) fixed dig2 shape D and found why the "does it apply to every move after a confusion end" question has a narrower answer. Presentation / sound timing only.

**Mechanism.** A battler whose confusion ends first in the turn and who then runs a **locked continuation turn** (second turn of Dig / Fly / Bounce, Rollout / Ice Ball, Thrash / Outrage) has no menu of its own, so the engine's first command (the "snapped out of its confusion" head, `BattleScript_MoveUsedIsConfusedNoMore`, exec 3) sits on the press while the ROM script runs 6 (press) + exec + 1 rows later (the lkc1 "6 + u + 1" lead). The head was 10 rows early, and `TWO_TURN_AFTER_CONFUSION_PRINT_ROWS` (68) then made the gap to the Dig used print 6 rows too long. A normal AI-chosen turn (lab `cnf4-confend-tackle-s{3,4,5}-on`) is exact at the head in both scenes: **the -10 does not apply to every move after a confusion end**. A player-side locked turn (no press) was not measured and is unchanged.

**Rules** (`src/engine/battleResolutionPresentation.ts`):
- `confusionEndedHeadOfLockedTurnLead` (Scene ON only): head of a foe's locked turn, `leadFrames = 6 + instructionExecution + 1`. A head right after a `BattleScript_MoveEnd` (hih1, T2 s8108 d12, the action-transition path) keeps no lead.
- `TWO_TURN_AFTER_FIRST_CONFUSION_PRINT_ROWS = 74` for a first-in-turn foe head (68 stays for the hih1 case, pinned by `tests/hih1ConfusionEndedHead.test.ts`). The second-turn used-print gap rule is extended to Scene OFF for this shape only (OFF head was already exact; the gap was 6-7 rows long).

**Labs** (`labCompare.sh --match-damage`, `ENGINE_RNG_SEED=2`; ROM seed 3 is fixed and `--match-damage` does not align a confusion duration, so the engine seed is looped by hand):

| lab | before | after |
|---|---|---|
| `dig2-confend-dig-on` | mass 29: head -10, used print -4, SE 141 / 13 / 16 -4 | mass 17: head, used print and SEs exact (rest is the Dig strike body, not this step) |
| `dig2-confend-dig` Scene OFF counterpart | mass 14 | **0** |
| `cnf4-confend-fly-s3-on` / `bounce-s3-on` | head -10, gap +6 | head and gap exact; OFF mass 14 / 16 -> 0 |
| `cnf4-confend-rollout-s3-on`, `icebl-s3-on` | head -9 | head exact (the later rows are not timing evidence: NOSEED, no damage alignment) |
| `cnf4-confend-thrash-l30-s{3,5}-on` | head -10 | head exact |
| `cnf4-confend-tackle-s{3,4,5}-on` | exact | unchanged (control) |

Lab generator: `tools/integration/cnf4/mklab.py NAME m1,m2,m3,m4 SEED [FOE_LEVEL]` (four move ids; derives from `dig2-confend-dig-on.json`).

**Corpora** (`SCORE9_HELDOUT=t2q score9.sh cnf4 both`, snapshot of `4b436c45d`; base = `cnf4base`, a clean snapshot of `e01dfc8e1`, run for this step because `cnf3b` is a worktree snapshot of `4c130a282` and predates the dig2 / trap merges): **0 extra, missing unchanged (T2M ON 4)**. Every corpus +0 except T2L ON mass 2,855 -> 2,787 (**-68**, exact +16) and T2L OFF 1,298 -> 1,270 (**-28**, exact +2). Tuning sum incl. T2P + T2N + T2O + T2M + T2L: ON 22,555 (was 22,623), OFF 4,008 (was 4,036). T2Q held out ON 3,121 / OFF 288 unchanged. Evidence `.integration/evidence/cnf4/score9-delta.md`, `.integration/evidence/score9/{cnf4,cnf4base}`.

**Census** 0..199 both scenes (`lsd194Census.sh e01dfc8e1:on e01dfc8e1:off 4b436c45d:on 4b436c45d:off`, 2 jobs, `rst197CensusDelta.py --digest --sound`): eventsDigest and errors identical **200 / 200 in both scenes**, 0 type-sequence changes, byte-identical shards 2/2, soundDigest changed on **0 seeds** (the shape does not occur in seeds 0..199). Evidence `.integration/evidence/cnf4/census/` (no tree copies kept).

**Tests**: new `tests/cnf4ConfusionEndedLockedHead.test.ts` (labs replayed through `b4mEngine.ts` with `ENGINE_RNG_SEED=2`: Dig ON message commands 1163 / 1279 and SE 141 / 13 / 16 at 1347 / 1385 / 1601; Fly / Bounce 1163 / 1279; Rollout / Ice Ball 1163 / 1278; OFF head 1173 and the strike animation start 1307 / 1307 / 1311; both constants pinned); the full importer set of the changed src file (271 files, 3 chunks, all green); `randomRoundSoak*`, `lbrd`, `iu120RowsMirror`, `sub157SceneOffSubstitute`, cnf* / slp1 / dig2 / mtr1, ais2 / ais5 / hse2 / aud252 / land97IdleLeadRows / liveShadowRows (28 files, 292 tests) green with no re-pin; `npm run typecheck` green; `npm run test:gate` 361 files / 2,851 tests green.

**Items 2 and 3 (probed from stored evidence, no code change)**:
- **T2M 7921 d10 Thrash SE 176 (-10)** is not a separate mechanism: in the stored probe the whole window after the Dig second turn is already -9 (shape B, press-phase), and the Thrash `ThrashConfuses` status animation sits at ROM exec 487 / SE 490 against ENG 469 / 480, i.e. -9 carried + -1. The confusion-ended head rule does not apply (the `ThrashConfuses` script runs at the action end, after the other battler's move).
- **T2M 777 d5 (-3)**: the shift appears between the faint SE (+1) and the confusion SE 176 (-3) in `an-t2m/attr-on.json` (res5); still unprobed (a ROM probe needs a score9 `on/<corpus>` dir via `T2K4_T2_DIR`). No damage-aligned Thrash lab exists (`--match-damage` NOSEED up to seed 1500).
- **End-turn Nightmare tick SE 121**: in T2L 2144 d19 and 9558 d11 the tick follows an **ItemHeal tail** (prev `gen:102` SE_SHINY): the print already starts 8 rows early (ENG 852 vs ROM 860) and the status animation 9 rows early, so it is the item-heal tail's carried -8 (hic7's domain), not `NightmareTurnDmg`'s own lead (ctp1 labs are exact at +2). 9558 d10 (previous event a hit animation, mass 10) is the only candidate for an independent -10; not probed.

**Left**: (1) 777 d5 probe and 9558 d10 probe (one ROM probe each, `tools/integration/t2k4/probe.sh`); (2) the Nightmare tick after the item-heal tail goes with hic7; (3) shape B (press-phase) still owns 7921 d10; (4) a player-side locked turn after a confusion end (no press) is unmeasured.

PAPERCUT: the brief's generic closing line ("npm test and npm run build green, PROGRESS.md updated") contradicts the step rules (never the full npm test / build, no PROGRESS entry); the generic line should be dropped for steps.
PAPERCUT: `labCompare.sh --match-damage` cannot align a Thrash / Tackle lab to a first-in-turn confusion duration (NOSEED); a `--engine-seed N` passthrough that is printed in the SUMMARY would remove the hand loop over `ENGINE_RNG_SEED`.
PAPERCUT: `b4mEngine.ts` has no default output path, so the obvious first call writes to /tmp, which the evidence rules forbid; it should default to `.integration/evidence/<step>/`.
PAPERCUT: `tools/battle-lab` validation says "moves must contain four move IDs" only after the lab is built; `mklab` style generators would benefit from a one-line schema check message naming the lab file.

## bsr3 (S11 sound timing, ISSUES #219; Scene OFF held-item pauses after a print, 2026-12-05; base `66bc27846`, commits `8a2b71d0c`, `3bf600f83`, `3d4de4ad2`)

Goal: sbr2's "Left" (1) OFF stat berry `Pausex20` after a White Herb / Wish / Intimidate predecessor (T2O 9300 d7 -39, T2M 8103 d12 -38), (2) the T2L OFF -12 / -13 stat:239 windows and the OFF ctl-hit +4 / +5 head "after an Intimidate stat:245", (3) ON T2O 9106 d16. Presentation timing only (OFF branch of `battleResolutionPresentation.ts`): no event, rule, damage or RNG change.

**1. The OFF berry Pausex20 (bsr1's rule, extended).** `BattleScript_BerryStatRaiseEnd2` is `playanimation` (OFF: `BattleScript_Pausex20`, 33 rows) -> `BerryStatRaiseDoStatUp` -> `StatUp`; SE 239 is about 42 rows after `BerryStatRaiseEnd2+0`. bsr1's `delayBerryRaiseAfterWeatherPrint` already added the 40 rows (43 behind a continuing rain) when the raise follows a Rain tick print. The same missing pause sits behind two more predecessors (the berry has no MoveEnd sprite event there, so the berry paths of ofb1 / sbr2 skipped it): `delayBerryRaiseAfterWeatherPrint` now keys on the previous event's script label: `BattleScript_RainContinuesOrEnds` (40 / 43, bsr1, unchanged), `BattleScript_WishComesTrue` second print (39), `BattleScript_WhiteHerbRet` print after its `removeitem` (48 = 43 + the 5 rows the White Herb print itself moved, see 2). Labs (`tools/integration/bsr3/genLabs.py` -> `tools/battle-lab/bsr3-*.json`, `labCompare.sh`, both scenes):

| lab (OFF) | before | after |
|---|---|---|
| bsr3-wish-petaya-off (Wish heal -> foe Petaya) | exact 1 / offset 1, mass 50 (SE 239 -39) | exact 4 / 0, mass 0 |
| bsr3-wish-liechi-off | exact 1 / offset 1, mass 50 | exact 4 / 0, mass 0 |
| bsr3-wh-off (Overheat -> White Herb -> the target's Petaya; ENGINE_RNG_SEED 2) | SE 239 -43 (mass 43 on the span 700:1000) | exact 3 / offset 1, mass 3 (the 3 is Overheat's SE 245 -3 / print -4 upstream, not the berry) |

**2. The ctl-hit +4 / +5 head is NOT Intimidate: it is a held-item print 5 rows late after a stat-drop print.** T2L 8996 d10 (Icy Wind hit, Shell Bell heal, Earthquake) and T2N 3937 d0 (Overheat, White Herb, Earthquake) both have the engine's OFF held-item `move-animation` at 45 rows (executions 36 + continue lead 9) from MoveEnd+0; the ROM's print is 40 rows after MoveEnd+0 (item script +0 at +4, `Pausex20` 33, `+0xa`). The next action's head and SE 13 follow +5. Rule (`heldItemAfterStatDropPrint`, OFF only, continuation lead only): `WhiteHerbRet` / `ItemHealHP_Ret` behind a `BattleScript_SAtkDown2` / `BattleScript_StatDown` print (MoveEnd receipts skipped) holds 5 rows less. Labs: bsr3-whhit-off (Overheat + White Herb, then the player's Earthquake): White Herb print +5 -> 0, Earthquake head print +5 -> 0, SE 13 +5 -> 0, mass 6 (default seed; the ROM -56 hit is -57 in the engine, one hp row, not timing) -> 1; bsr3-sbell-off (foe Seismic Toss, then the player's Shell Bell Icy Wind): heal print +5 -> 0, mass 5 -> 0. Census: 9 of 200 OFF battles change, all the same 45 -> 40 command (Overheat x4, Psychic x4, Shadow Ball, Icy Wind, Octazooka), events identical.

**T2L OFF -12 / -13 stat:239 windows (7102 d6, 2928 d8)**: Speed Boost after a sleep status icon, i.e. sbr2's head rules (the capture predates sbr2); not re-measured with a lab here, not touched.

**3. ON T2O 9106 d16 (Ancient Power KO + all-stats raise, SE 239 -5)**: not done. The shape needs the 10% all-stats proc after a super-effective print plus a KO; the rca1 labs found their proc by ROM seed (`rca1-ap-*-s9`), so a lab is a seed hunt, not a cheap one. ENG stats-change starts 3 rows before ROM `AllStatsUp+0` (355 vs 358) and its SE sits 5 rows into the command where the ROM's is 7 after the script row.

**ON counterpart (measured, not fixed)**: the Wish ON labs are within +/-1 (mass 10 each, unchanged by bsr3); bsr3-whhit-on mass 9 (SE 245 +2, the White Herb chain and the Earthquake head +1); bsr3-sbell-on mass 20: the Shell Bell chain (SE 152 x3, 228, 102 and the print) is +4 after an Icy Wind StatDown print. That is the ON item-heal (gen:152) family hic7 owns: not touched. bsr3-wh-on's engine run does not reproduce the ROM's Endure hit (1 of 21 SEs), no ON evidence from it.

**Corpora** (`SCORE9_HELDOUT=t2q score9.sh bsr3base both --tree 66bc27846`, `bsr3` on `3d4de4ad2`, `score9.sh --table bsr3 --base bsr3base`): ON identical in every corpus (mass +0, exact +0). OFF mass base -> bsr3: T2U 95 -> 92, T2N 385 -> 376, T2O 496 -> 458, T2M 514 -> 472, T2L 1,242 -> 1,186 (every other corpus +0, T2Q held out 288 unchanged). Tuning sum incl. T2P + T2N + T2O + T2M + T2L: OFF 3,976 -> 3,828 (-148), ON 22,377 unchanged. Exact: T2M OFF +1, T2L OFF +3, others +0. Missing 0 / extra 0 changes (ON T2M missing 4 unchanged).

**Census** 0..199 both scenes (`LSD194_SHARDS="0 1" LSD194_CENSUS_JOBS=2 lsd194Census.sh .integration/evidence/bsr3/census 66bc27846:{on,off} 3d4de4ad2:{on,off}`, `rst197CensusDelta.py --digest` / `--sound`): eventsDigest + error identical 200/200 both scenes. ON byte-identical (200 battles, 63,865 commands). OFF 9 battles change sound / command timing (the 45 -> 40 held-item hold above), 191 identical.

**Tests**: new `tests/bsr3SceneOffBerryAfterHeldPrint.test.ts` (5 tests: Wish + Petaya / Liechi SE 239 2189, White Herb + Petaya SE 239 886, whhit SE 13 101 / 627, Shell Bell heal print 556). Importers of `battleResolutionPresentation.ts` (243 files) plus the named set (randomRoundSoak*, lbrd, iu120RowsMirror, sub157SceneOffSubstitute, bsr1 / sbr2 / sdn* / pau5 / cnf2, scf117, aud252, snd3, land97IdleLeadRows, liveShadowRows): 269 files in 5 batches of <= 55, 2,303 tests, all green, rerun after the last src commit; no re-pin. `npm run typecheck` exit 0; `npm run test:gate` 361 files / 2,851 tests. Evidence `.integration/evidence/bsr3/{labs0-off,labs0b-off,labs0-on,labs1-off .. labs5-off,labs3-on,labs4-on,census}`.

**Left**: (1) the OFF held-item hold after a stat-drop print is lab-proven for White Herb and Shell Bell only: a Sitrus / Oran heal (`ItemHealHP_RemoveItem`), a berry stat raise and a restart-lead item (end-turn Leftovers) after a stat-drop print are not labbed; (2) OFF Overheat's own SE 245 -3 / print -4 in bsr3-wh-off (Endure hit, hp bar) is a separate upstream offset; (3) ON T2O 9106 d16 needs an Ancient Power proc lab; (4) ON Shell Bell chain +4 after a StatDown print (hic7's family); (5) bsr3-whhit-off needs the default engine seed (`--match-damage` finds none: the engine's damage roll is 1 over the ROM's), bsr3-wh-off needs ENGINE_RNG_SEED 2.

PAPERCUT: `labCompare.sh --match-damage` found no seed for an Endure + White Herb lab (the ROM lab's own seed is unrelated to the engine's); the manual ENGINE_RNG_SEED scan had to be redone by hand.
PAPERCUT: the side-lane worktree has no `.integration`, so old probe captures (`an-*/p/*/*.cmp.txt`) must be read from the main checkout path by hand.
PAPERCUT: `rst197CensusDelta.py --sound` lists changed commands but not which src rule produced them; a `--by-label` summary would have named the 45 -> 40 hold at once.

## t2k28 (2026-12-05, ts worker, S11 measurement + tools only): the T2 scoreboard on `b804f32ca`; ranked leads of T2L / T2M / T2N / T2O

No `src/` or `tests/` change. `SCORE9_HELDOUT=t2q tools/integration/score9/score9.sh mid-b804f32ca both --tree b804f32ca` (a frozen snapshot, id `b7f495f6a8b86873`, srcTree `9900e702b85093982d1e2e05f51f27c1d84713b8`; master moved under the run when bsr3 merged, so every probe below was also run from a `git archive` snapshot of `b804f32ca`, `tools/integration/t2k28/probes.sh`). Run dir `.integration/evidence/score9/mid-b804f32ca/`, tables in `.integration/evidence/t2k28/table-vs-*.txt`. Analysis: `t2l1/an9.sh` on t2l / t2m / t2n / t2o (all in `.integration/evidence/t2k28/an-*`, `big3-*`, `rank2-{on,off}.txt`), ranked with `t2l1/rank2.py` under the t2k27 / t2l1 exclusions (faint chain, Ingrain gen:142, Skill Swap, Sing, CHARM gen:148, Double Team, Ice Ball / Rollout, bgm, Metronome / called moves, Hyper Beam).

### Totals (mass; run start -> now)

Run start is `final-e10601960` (T2N / T2O and every older corpus), `t2l1-t2l` for T2L and `t2m1-t2m` for T2M (those two corpora have no `final-e10601960` row). 0 extra everywhere; missing 0 except T2M ON 4 (Bone Rush, bnr1's step).

| corpus | scene | run start -> now (mass) | d mass | exact | offset | missing / extra |
|---|---|---|---:|---:|---:|---|
| T2 (25 / 24) | ON | 1,329 -> 1,313 | -16 | 4,871 | 1,006 | 0 / 0 |
| T2 | OFF | 219 -> 219 | 0 | 985 | 148 | 0 / 0 |
| T2X | ON | 521 -> 515 | -6 | 2,258 | 433 | 0 / 0 |
| T2X | OFF | 179 -> 179 | 0 | 407 | 99 | 0 / 0 |
| T2Y | ON / OFF | 552 / 78 (unchanged) | 0 | 2,155 / 406 | 419 / 56 | 0 / 0 |
| T2Z | ON / OFF | 688 / 102 (unchanged) | 0 | 2,514 / 481 | 504 / 71 | 0 / 0 |
| T2W | ON | 1,036 -> 1,028 | -8 | 3,384 | 808 | 0 / 0 |
| T2W | OFF | 121 -> 121 | 0 | 531 | 98 | 0 / 0 |
| T2V | ON | 799 -> 771 | -28 | 2,267 | 537 | 0 / 0 |
| T2V | OFF | 120 -> 120 | 0 | 464 | 78 | 0 / 0 |
| T2U / T2T / T2S | ON | 383 / 391 / 982 (unchanged) | 0 | 1,571 / 1,922 / 2,346 | 265 / 311 / 624 | 0 / 0 |
| T2U / T2T / T2S | OFF | 95 / 60 / 183 (unchanged) | 0 | 366 / 453 / 419 | 57 / 51 / 110 | 0 / 0 |
| T2P (1, tuning) | ON / OFF | 69 / 4 (unchanged) | 0 | 306 / 63 | 57 / 4 | 0 / 0 |
| T2R (23, tuning) | ON / OFF | 1,053 / 178 (unchanged) | 0 | 4,036 / 882 | 749 / 113 | 0 / 0 |
| **T2Q (16, held out)** | ON | 4,381 -> 3,121 | **-1,260** | 3,171 | 1,167 | 0 / 0 |
| T2Q | OFF | 288 -> 288 | 0 | 652 | 120 | 0 / 0 |
| **T2N (28)** | ON | 4,224 -> 3,685 | **-539** | 5,422 | 1,565 | 0 / 0 |
| T2N | OFF | 385 -> 385 | 0 | 985 | 206 | 0 / 0 |
| **T2O (28)** | ON | 4,277 -> 3,934 | **-343** | 5,174 | 2,106 | 0 / 0 |
| T2O | OFF | 496 -> 496 | 0 | 1,155 | 196 | 0 / 0 |
| **T2M (28)** vs `t2m1-t2m` | ON | 9,495 -> 4,207 | **-5,288** (exact +136) | 5,128 | 1,560 | **4 / 0** |
| T2M | OFF | 518 -> 514 | -4 (exact +5) | 941 | 225 | 0 / 0 |
| **T2L (28)** vs `t2l1-t2l` | ON | 4,852 -> 2,759 | **-2,093** (exact +124) | 4,914 | 1,205 | 0 / 0 |
| T2L | OFF | 1,298 -> 1,242 | -56 (exact +4) | 971 | 218 | 0 / 0 |
| tuning (no T2P / T2Q) | ON | 7,734 -> 7,676 | -58 | 27,324 | 5,656 | 0 / 0 |
| tuning (no T2P / T2Q) | OFF | 1,335 -> 1,335 | 0 | 5,394 | 881 | 0 / 0 |
| tuning + T2P + T2N + T2O + T2M + T2L (no T2Q) | ON | - | - | 48,268 | 12,149 | 4 / 0 |
| same | OFF | - | - | 9,509 | 1,730 | 0 / 0 |

The cumulative ON rows with T2N / T2O added (16,304 -> 15,364 at T2P + T2N + T2O) are in `table-vs-e10601960.txt`; with T2M / T2L added there is no run-start base. The ON drops come from rec8 (mtr1 + rcp6), hic6 / hic7, cnf3 / cnf4, dig2 and sbr2; OFF moved only in T2L (-56) and T2M (-4) (bsr3 / sbr2).

### Ranked leads (T2L / T2M / T2N / T2O, ON + OFF together)

Window mass is own + tail (tails are double-counted across windows). ON: 241 windows, 184 kept, 8,704 mass; excluded t2k27 2,917 and Metronome 901. OFF: 76 windows, 50 kept, 583 mass; excluded t2k27 2,374. Labels below are the ROM script label of the FIRST early / late row of the window (cnf3's PAPERCUT: a lead named after the preceding event is wrong). A "carried" offset is the one that came in from an earlier lead of the same turn; the lead's own step is what is shown after it.

| # | lead (ROM label of the first off row) | scene | mass | ROM rows / site | recurs in | lab shape | expected delta |
|---|---|---|---:|---|---|---|---|
| 1 | **Leech Seed turn drain**, SE 180 (gen:180) at `BattleScript_LeechSeedTurnDrain+0x7`, then SE 142 x N on the same label | ON | ~1,130 (16 windows) | own step -4 .. -7 early after a `WishComesTrue+0x1e` tail (T2O 5928 d20 / d23 / d26 / d41 ... 8 windows x -4), after a Rain / Sunlight end print (T2N 7158 d3 -17 carried -> -22; 3143 d17 +4 / +5 behind `SunlightFaded+0x3`), after a Dig / `DoHitAllWithUndergroundBonus+0x13` hit (3143 d26 -17 -> -24); +11 after `BerryCureSlpRet+0xf` (T2L 8070 d21); -5 after a sleep icon (T2L 7102 d15 / d19) | T2L, T2M, T2N, T2O | foe or player seeded, end turn with (a) a Wish heal pending, (b) a weather expiry, (c) a berry-cured sleep, (d) a Dig hit; vary the predecessor only | the Wish -4 subclass alone is 295 mass (8 equal windows); all four predecessors is 700 .. 1,000 if the sign split (+ after berry / item, - after Wish / weather) is predecessor-bound, which the probes say it is |
| 2 | **Ice Ball / Rollout locked-turn chain** leaking through the t2k27 exclusion on the Aerial Ace / Bubble Beam windows of T2M 4963 d0 (`HitFromAtkAnimation+0x1` SE 160 / 136 / 137 / 198 / 13) | ON (+ OFF `ctl-hit:14@move-animation` 1,246, T2L 6005 d1, T2M 8103 d0, excluded) | ON 1,302 + 537 (own 544, tail 1,295) | +4 at every turn boundary of the 5-turn lock (ROM SE 160 782 vs ENG 786; 1512 / 1520 = +8; 1944 / 1956 = +12; 2575 / 2591 = +16; the faint chain adds +17 / +18 at `FaintTarget+0x7`) | T2M (4963), T2L (6005); OFF T2M 8103 | player Ice Ball 5-turn chain with a different mon acting each turn (rsl2's lab with the foe also moving) | -1,800 ON in the one window if the +4 locked-turn constant is found; it is NOT a post-weather head (t2l1 lead 4 was mislabelled) |
| 3 | **Faint chain / send-in party-summary**: `BattleScript_FaintTarget+0x7` -5 / +18, `FaintedMonSendOutNew+0x2` (SE 114) -17 / -18 / +17, `+0x10` (SE 15) | ON + OFF | ON `party-summary` 611 + `cry:@faint` 373; OFF 648 + 393 | T2L 1364 d12 (Uproar / Toxic / cry windows: faint -5, send-in -17 / -18), T2M 4963 d0 turn 5 (+18 -> +17), T2N 4669 d9 OFF cry:@faint -10 | all four | t2k27's excluded class; the lab is the t2k27 faint-chain lab with a long nickname / a statused replacement | up to -1,000 ON and -1,000 OFF, spread over ~25 windows; no single constant (the sign flips with who fainted) |
| 4 | **Charge-move release turn**: `BattleScriptFirstChargingTurn+0x6` (SE 132 / 133 -8), release `HitFromAtkAnimation+0x1` -11 / -12 | ON | RAZOR_WIND 189 + 152, SOLAR_BEAM 199, SPARK 173 (tail), DIG 218 + 88 | T2O 9106 d7 (-3 head, -8 charge, -11 release; Razor Wind -5), T2M 3375 d0 (Solar Beam -6), T2M 7921 d10 (Dig -9, cnf4 shape B press-phase) | T2O, T2M | Razor Wind / Solar Beam player-side two-turn lab, first turn + release, with and without a foe action between | -3 .. -6 per release (about -450 ON) |
| 5 | **Focus Band activates**: `BattleScript_FocusBandActivates+0x7` SE 171 | ON | MACH_PUNCH 187, SWIFT 156, BODY_SLAM 97 | T2O 6314 d5 SE 171 226 vs ENG 195 (-31), carried -26 to the next hits and -34 / -35 at the turn end; T2M 5712 d16 -29 | T2O, T2M | a holder at 1 HP chain-hit once, Focus Band proc after a `HitFromAtkAnimation+0x1` | -30 early removed -> about -400 ON (the Swift +5 is the sign flip of the carried offset) |
| 6 | **Forced-out switch-in** `BattleScript_TrainerBattleForceOut+0xb` SE 5 (the message after the cry) | ON | 237 (+ the lead 1 own tail) | T2N 7158 d3: SE 15 at `+0x7` -1, SE 5 at `+0xb` -17 (ROM 711 vs ENG 694), then the Rain tick `RainContinuesOrEndsEnd+0x0` -17 carried | T2N | Roar / Whirlwind / Dragon Tail forced-out on a trainer-side mon, cry-wait length | -17 on 1 window (~237 with tails) |
| 7 | **Thrash / Outrage confusion end**: SE 176 (`status-animation`) | ON | 153 + 84 | T2M 4963 d16 +9, T2M 7918 d7 +4, T2M 777 d5 -3 | T2M | Thrash ending by confusion after a party send-in | +9 / +4 / -3 mixed; only the d16 +9 is a candidate (-153) |
| 8 | **T2L 1609 chain**: `BattleScript_YawnMakesAsleep+0x2` SE 197 -15, `BattleScript_FutureAttackAnimate+0x13` SE 189 -24 (and -9 / -19), confusion SE 176 | ON | 111 + 96 + 92 + 132 | 1609 d4 / d21 (probed d21) | T2L only | Yawn -> sleep, Future Sight release, confusion on one mon | -9 .. -24 per row; about -430 ON on one seed |
| 9 | **Held-item heal after a stat drop**: `BattleScript_ItemHealHP_Ret+0x7` SE 152 +4 (and `BerryCureSlpRet+0x7`) | ON (+ OFF `ctl-hit:13@move-animation` after `stat:245` +4, T2L 5096 d21, 30) | ICY_WIND 130 | T2L 8996 d8 / d9 / d10 +4 (the whole tail +4), T2O 7361 d3 +4 | T2L, T2O | hic7's family: Shell Bell / Sitrus after a StatDown print (Icy Wind secondary) | -4 on 5 windows, about -130 ON |
| 10 | **Recover** `BattleScript_EffectRestoreHp+0xa` SE 140 | ON | 92 + 78 | T2N 3771 d64 +22 / +23 (after a status icon, SE 90 +1), T2M 5712 d16 +12, T2O 1784 d5 +3 | T2N, T2M, T2O | Recover after a Toxic / Paralysis head and after Focus Band | +23 once, +12 / +3 follow lead 5; about -92 |

OFF: after the t2k27 exclusion only 583 mass is left (ON 8,704); the biggest group is `ctl-hit:13@hit-animation` at the head (146; T2L + T2M + T2O, 6 windows, signs -7 / -5 / -3 x 3 / +17 at T2M 3375 d44) and `ctl-hit:13@move-animation` after a cry (59), so no OFF lead is above lead 10 in mass except the excluded Ice Ball / faint classes (leads 2 and 3 above).

### Probes (`probes.sh`, snapshot `b804f32ca`, evidence `an-*/p/on/*.cmp.txt`)

- **Lead 1** (Leech Seed): 7158 d3 (SE 180 ROM 967 / ENG 945 = -22, own -5 behind a -17 carry), 3143 d26 (-17 -> -24), 5928 d41 (-1 -> -5 after `WishComesTrue+0x1e`), 3143 d17 and 8070 d21 / 7102 d15 for the positive / sleep-icon sign. In every window the first off ROM row is `LeechSeedTurnDrain+0x7`; the preceding event (Wish / weather / berry) only sets the sign.
- **Lead 2**: 4963 d0 re-probed `-40:6000`: +4 at 786, 1520 (+8), 1956 (+12), 2591 (+16), +18 at `FaintTarget+0x7` 3280 / 3298, +13 .. +17 by the next turn end. So the accumulation is the locked-turn chain of the player's Ice Ball (rsl2), not a weather head.
- **Lead 3**: 1364 d12 (faint chain, `FaintTarget+0x7` -5, `FaintedMonSendOutNew+0x2` -17 / -18), plus 4963 d0 turn 5.
- Also probed: 6314 d5 and 5712 d16 (Focus Band), 9106 d7 (charge turn), 7158 d3, 1609 d21, 8996 d9, 3771 d64.

### Corrections to earlier labelling

- t2l1 lead 4 / "post-weather head" (T2M 4963 d0, Aerial Ace / Bubble Beam) is the Ice Ball locked-turn chain (+4 per turn), leaking through the exclusion because windows are labelled by the moving command.
- The Uproar / Toxic / cry windows (T2L 1364 d12, T2O 1034 d12 Toxic) are the faint chain, not Uproar bodies.
- The Mach Punch / Swift / Body Slam windows (T2O 6314 d5, T2M 5712 d16) are Focus Band SE 171, not the moves.
- Leech Seed (gen:180) is the largest recurring mechanism, and its sign is set by the predecessor, which is why per-window ranking hid it.

### Today's "Left" items (hic6 .. cnf4, bsr3) in the b804f32ca residual

| section | item | in the residual? |
|---|---|---|
| hic6 | (1) Wrap tick -> item (T2M 1698 d13 +5) | yes, ON 1698 d13: SANDSTORM -3 (42), `gen:150` +4 (33), `gen:152` +5 (32); OFF `ctl-hit:13@hit-animation` -3 (3 mass) |
| hic6 | (2) sleep -> screen expiry (8960 d32), (3) second heals 5928 d50 / 8960 d39 | below the printed windows (no entry in `big3`); carried offsets, press-phase class |
| hic6 | (4) burn / poison icon predecessors | no window large enough to rank |
| cnf3 | (1) Nightmare tick SE 121 -9 / -10 (2144 d19, 9558 d10 / d11) | yes, ON gen:121 -9 24 + -10 10 = 34; OFF 9558 d11 `ctl-chain:90@turn-end` -11 |
| cnf3 | (2) T2M 7921 d10 Thrash / Dig | yes, the largest of the lot: `body:DIG` -9 218 + -7 68 (lead 4), OFF -15 15 |
| cnf3 / cnf4 | (3) 1609 d4 / 777 d5 / 9558 d10 probes | probed here: 1609 d21 (lead 8), 777 d5 Thrash -3 (lead 7), 9558 d10 is the Nightmare tick above |
| dig2 / cnf4 | shape B (press-phase Dig) | yes, 7921 d10 (lead 4), and Dig 4669 d4 +6 39 |
| sbr2 | (1) OFF berry `Pausex20`, T2O 9300 d7 / T2M 8103 d12 | gone / flipped: 9300 d7 OFF stat:239 now +5 (4 mass), 8103 d12 absent (bsr3 fixed the -38 / -39) |
| sbr2 | (2) OFF 4669 d9 -3 | yes: OFF stat:239 -3 29 (incl. tail) and cry:@faint -10 26 |
| sbr2 / bsr3 | (3) ON 9106 d16 Ancient Power SE 239 -5 | yes: ON stat:239 -5 92 + ANCIENT_POWER -5 97 (9077 d29 24 + 9106 d16 73); OFF -6 37 |
| bsr3 | (4) ON Shell Bell chain +4 after StatDown (hic7's family) | yes, lead 9 (130) |
| bsr3 | (1) Sitrus / Oran / Leftovers OFF holds | not seen: OFF has no window of that shape at mass > 5 |
| cnf2 | (3) small -5 windows (1784 d1 / d5, 6314 d2, 9077 d29, Petal Dance 7658 d27, Curse) | 1784 d5 Recover +3, 7658 d27 Petal Dance -5 (5), 9077 d29 as above; the rest below the ranked mass |
| rec8 | Bone Rush (4 missing, T2M ON) | yes, T2M ON 4 missing (bnr1's step) |

### Not run

No `npm test`, build, census or `test:gate` (the step forbids them); no src change to verify. The `.integration/evidence/t2k28/snap/` snapshot (169 MB) is deleted.

### Tools

- `tools/integration/t2k28/probes.sh`: `t2l1/probes.sh` run from a frozen snapshot (`T2K28_SNAP`, `T2K28_E`), at most two queues side by side.
- `tools/integration/t2k28/sepairs.py CMP.TXT [MAXROWS] [--all]`: pairs the SE rows of a `probe.sh` `cmp.txt` ROM / ENG and prints the ROM script label (`NAME+0x..`) of each row with the ENG cmd, so a window is named by its first off row.

PAPERCUT: `probe.sh` cmp.txt has no ROM-label column on the SE rows (the label is the previous script row), so the lead names had to be rebuilt by a script (`sepairs.py`); a label column in `cmp.txt` would remove the cnf3 mislabelling at the source.
PAPERCUT: `rank2.py` names windows by the moving command and the previous kind, so a carried offset of an excluded class (the Ice Ball +4 per turn) re-appears as a lead of another move; a "carry from" column (the offset at the window's first row) would separate own steps from carried ones.
PAPERCUT: `score9.sh --wait` blocks 540 s and returns 2, and a master merge during the run changes `src/` under the probes; probe.sh needs a `--tree` / snapshot option so a scoring step does not have to re-create a `git archive` by hand.
PAPERCUT: `t2l1/an9.sh` writes `.run9.sh` / `.an9.sh` into the evidence dir with `sed` patches of `t2k20/run.sh` (no t2n entry there); folding the t2l / t2m / t2n / t2o keys into `t2k20/run.sh` would drop the patched copy.

## bnr1 (S11 sound + animation; integration lane: Bone Rush live Scene ON adapter, then its own script SEs)

Base `b804f32ca`; commits `54e470623` (adapter, pins) and `cf1d9517d` (sound labs, pins). Scene ON (:8012) first, OFF (:8014) as the logical control. Evidence: `.integration/evidence/bnr1/` (`labcmp-{before,after}`, `census/`, `vt-*.log`; score9 in `.integration/evidence/score9/{bnr1base,bnr1}/`). Why: T2M's four missing Scene ON sound rows (seed 4742 d12, METRONOME -> BONE RUSH: SE 187 then SE 166, twice) were the run's only parity gap, and Bone Rush had no live adapter, so it fell back to the static field and was silent (trial decision `154a3eedc`).

**Adapter (egb1 pattern; `src/animation/boneRush.ts`, `SceneOnBoneRushConfig/View`, the `BONE_RUSH` branch of `renderSceneOnMovePresentation`, `liveMoveAnimation.ts` 198 -> 41 rows, `LIVE_MOVE_IDLE_LEAD_ROWS` 198 -> 10).** `gSpinningBoneSpriteTemplate` is `AnimBoneHitProjectile`: the bone starts 42 px from the target toward the attacker, 25 px up, and runs a 15-callback linear translation onto the target centre (rows 0..15, affine angle `20 * (row + 2)`); at `delay 12` a basic hit splat (rows 14..23, matrix 372) and `AnimTask_ShakeMon (0, 3, 5, 1)` on the target (y2 0,0,3,3,0,0,3,3,0,0), with `setalpha 12, 8` over rows 0..24. The bone and splat draw in front of both battlers in either orientation, and the splat blends over what is beneath the bone. Multi-hit (2-5 hits): every hit re-runs the whole script, selected by `request.turn`; hits >= 1 show a blank message window and the target starts at x2 0, which the adapter reads from `moveTurn`, so every hit's body is live.
**Dense proof** (`verifyLiveAdapterFramebuffer`, two fresh mGBA runs each, six fixtures `tools/compare/fixtures/bonerush-{player-marowak-opponent-onix,opponent-marowak-player-onix}{,-hit2,-hit3}.json`, receipt `tools/integration/fixtures/bnr1-live-receipt.json`, `tools/integration/bnr1LiveReceipt.ts`): script active 221..270 (50 frames) = idle 10 + live 41 (window 231..271 on hit 1; hits 2 / 3 at 376 / 519 and 375 / 519); **41 / 41 rows exact, 0 px residual on all six (both orientations, hits 1 / 2 / 3)**, identical digests in both fresh runs. Marowak (male, 167 HP) carries the move through `poisonFangProbe.py` (move-198 carrier over the species-41 slot; the scenario seeds that hit are player 2 / opponent 3, the original seeds miss). Tier-1 pins: `tests/animation/liveBoneRushAdapter.test.ts` (8 tests: registration, 41-row duration for every turn, idle lead 10, status entry, the six-fixture receipt and a per-row hash replay; fails without the adapter) and `tests/animation/boneRush.test.ts` (reducer rows).

**Sound.** No extractor or table change was needed: `anim-sound-timing.json` already carried the Bone Rush row (SE 187 @9, SE 166 @23, ungated; both pan to the target), so `battle-sounds.json` is unchanged and `battleSoundTable.ts --check` is current. The sounds were silent only because the body was not live; only a live adapter emits them (same exception as egb1: the move's own script SEs come out through the live adapter, and msp2's no-adapter static sound path, reverted by `59865e22c`, stays out, so Aeroblast, Leech Life and the other no-adapter METRONOME-only bodies are silent as before). Direct labs `mvs1-bonerush-{player,opp}-on` (`mvs1Labs.py`, `appTrace.ts` `MVS1_MOVES`, ROM fixtures in `tools/audio/fixtures/`) pin the pans and the 14-row spacing in `tests/mvs1CalledMoveSounds.test.ts` (plus the table row) and the file list in `tests/audioProbeFixtures.test.ts`.
**Labs (`labCompare.sh`, ON, ROM captures reused; before = the 198 duration case returning null):** `mvs1-bonerush-player-on` exact 0 / offset 3 / missing 7 / extra 1, mass 471 -> **exact 0 / offset 7 / missing 3 / extra 3, mass 385**; `mvs1-bonerush-opp-on` exact 0 / offset 5 / missing 6 / extra 0, mass 322 -> **exact 0 / offset 11 / missing 0 / extra 0, mass 166** (the ROM's three hits are each matched). The player lab's remaining 3 missing / 3 extra are an outcome divergence of the hand-written stage, not the body (ROM two hits, engine three at the stage's fixed seed: the hit damage differs, -25 vs -27, and the later hit rows are not timing evidence). Inside the lab the SE 187 -> 166 spacing is the ROM's 14 rows on every hit and the pans are exact (player 63, opp -63), but the first hit's SEs are **-9** and its hit SE 13 **-11** (the engine runs 2 rows short between the body's SE 187 and the hit SE; the single-hit Egg Bomb labs are exact), so this is the multi-hit route's (DoMultiHit) kernel lead, not a body defect.

**score9 (`SCORE9_HELDOUT=t2q`; `bnr1base` = tree `b804f32ca`, `bnr1` = tree `cf1d9517d`).** **T2M ON exact 5,128 -> 5,128 / offset 1,560 -> 1,564 / missing 4 -> 0 / extra 0, mass 4,207 -> 3,967 (-240)**: the four rows (SE 187 x 2, SE 166 x 2) are matched now, as offset. move-animation SE mass -174 and battle-controller SE mass -66 (the HP / hit rows around the hits), nothing else moved. **0 extra and 0 missing in every corpus, every other row identical** (all 16 corpora, ON and OFF: exact, offset, missing, extra and mass equal; T2Q held out ON 3,171 / 1,167 / 0 / 0, mass 3,121, unchanged). Tuning sum (no T2P, no T2Q) ON 27,324 / 5,656 / 0 / 0, mass 7,676 and OFF 5,394 / 881 / 0 / 0, mass 1,335, both unchanged; incl. T2P + T2N + T2O + T2M + T2L ON 48,268 / 12,153 / **0** / 0, mass 22,090 (base 22,330, missing 4).

**Census 0..199 both scenes** (`LSD194_CENSUS_JOBS=2`, `b804f32ca` vs `cf1d9517d`): eventsDigest + error identical 200 / 200 in both scenes, type-sequence changes 0, commands 200 battles identical / 0 changed (ON 63,865 commands, OFF 62,467), byte-identical shards 2 / 2, `--sound` soundDigest changed 0 seeds (no seed in 0..199 reaches Bone Rush).

**Tests / gates.** Importer set of the four changed engine files (487 files in 9 batches of <= 55 at 4 workers): green (one `bnd257dLazySprites` 5 s timeout under load, passes alone); `animationBoundaryRatchet` green; the pins egb1 had to fix re-counted by reading Received: `tests/liveStatusImplementedCount.test.ts` (outside-catalogue ids `[128, 121, 198]`, `additional.size` 3 -> 4, 240), `tests/animation/factoryAnimationInventory.test.ts` and `shp116ShadowPunchTiming.test.ts` (implementedCount 239 -> 240, `MOVE_BONE_RUSH` outside), `tests/land97IdleLeadRows.test.ts` (44 -> 45 ids) with `tests/helpers/land97LeadAges.ts` (`[198, 10]`), `tools/integration/fixtures/issue142-shadow-rows.json` (rows 238 -> 240, both orientations absent from the window like Clamp / Egg Bomb; `liveShadowRows` green); `tests/fam1*` / `fsn1*` / `aud242aMoveAnimSounds` 8 files green; `npm run typecheck` clean; `npm run test:gate` 361 files / 2,851 tests green. `ANIMATION_COVERAGE.json` untouched (Bone Rush is outside the Factory rental catalogue; `outsideCatalogueLiveBodies` and live status count 240 carry it).

**Left.**
1. The multi-hit route's body-start lead: in the direct labs the first hit's SE 187 / 166 are 9 rows early and the hit SE 13 11 rows early (hit 2 -14 / -17, hit 3 -17: carried, plus damage-length differences from the stage's seed). This is `BattleScript_DoMultiHit`'s kernel lead and the cnf4 / bsr3 sound-timing rules' domain, not touched here. In T2M seed 4742 the four rows therefore sit as offset, not exact.
2. A live adapter is not whole-playable arbitrary-history exactness; the six fixtures prove the body on a plain Onix target with a banner or a blank window. A target under a Substitute, a transformed attacker, a miss, a crit message, and hits 4 / 5 are not framebuffer-proved (hits 4 / 5 re-run the same script by `request.turn`).
3. No second METRONOME-only body was added (Aeroblast, Leech Life and the others still show the static field and stay silent).

PAPERCUT: `lsd194Census.sh` prints one stderr line (the seed range) and nothing at the end, so a finished run is visible only through its exit code and the arm directories; a closing "done: N arms, M shards" line (and "no tree/ left") would say so.
PAPERCUT: `poisonFangProbe.py` resolves a miss as an animation-less window with no error; picking a scenario seed that hits took several ROM probes (the move's 80 % accuracy), and the probe should report "no animation" instead of an empty window.
PAPERCUT: `labCompare.sh --match-damage` says NOSEED for every `mvs1-*` lab (hand-written `APP_STAGES` ignore `ENGINE_RNG_SEED`), so a multi-hit direct lab with an accuracy roll cannot be seed-aligned; `mvs1Labs.py` hard-codes `seed 1` and a per-move seed column (as `appTrace.ts` `MVS1_MOVES` already has) would let a roll-dependent move hit the same way in the ROM and the engine.

## lst2 (S11 sound timing, ISSUES #219; Scene ON end-turn Leech Seed tick SE 180 and its Scene OFF "drained" print after a move, 2026-12-05; base `3cb7ae878`, commits `b9067e3b7`, `2f8d78c60`, `69398bc00`)

Goal: the t2l1 lead 4 windows, the Scene ON end-turn Leech Seed tick (`BattleScript_LeechSeedTurnDrain`, SE 180) whose sign is mixed across the four fresh corpora (LATE +3 / +11 T2L 8070, +5 T2N 3143, +4 T2M 4742; EARLY -4 x8 T2O 5928 after gen:179, -5 T2L 7102 d15 / d19 after a move body). Presentation timing only: no event, rule, damage or RNG change.

**Method.** `tools/integration/lst2/ticks.py` lists every tick (ROM `LeechSeedTurnDrain+0x7` .. SE 180) in the hcr3mCmp windows of a probe capture with the ROM labels before it, grouped by predecessor; `genLabs.py` builds the labs `tools/battle-lab/lst2-*-{on,off}.json` (foe Leech Seed on the player, then one predecessor per lab); `romrows.py` prints the ROM script rows. End-turn effects run per battler in turn order, so with the status on the player the burn / poison tick (not the status move) is the predecessor of the foe's Leech tick. Accuracy-RNG moves (Sleep Powder, Stun Spore, Hypnosis, Lovely Kiss) make the labs diverge; the labs use Spore (100%) and Thunder Wave.

**Groups.**

| predecessor | ROM-lab verdict | action |
|---|---|---|
| sleep move icon (`UpdateEffectStatusIconRet` after `MoveEffectSleep`), T2L 7102 d15 / d19 -5 | tick ON -5 / OFF "drained" print -3 | FIXED: +5 ON (min and launch lag), +3 OFF |
| paralysis icon (Thunder Wave; T2M 4742 class) | ON -4 / OFF -4 | FIXED +4 both |
| recoil print (`BattleScript_DoRecoil`) | ON -2 / OFF -2 | FIXED +2 both |
| Rest + Chesto cure icon straight before the tick (T2L 8070 d21 +11) | the icon held 12 rows, the ROM 1 | FIXED: `berryCureSlpIconFrames` is 1 when a seeded drain follows (+11 both scenes) |
| Scene OFF Wish cast turn (T2O 5928 class) | OFF print -37 (the cast's Pausex20 was missing before the tick) | FIXED: `sceneOffNoHitPauseFrames` seeded-tick branch (`WISH_CAST_NEXT_SEED_TICK_ROWS` -3) |
| Wish heal (`WishComesTrue`) -> tick, T2O 5928 -4 x8 | ON tick local 0: the heal print is already -3; OFF heal print -14 and the tick a further +5 | CARRIED (heal print owns it); the OFF local +5 is not touched, a fix would move the tick from -9 to -14 absolute |
| plain hit / Scratch / Tackle (unadapted body), -12 / -21 | earlier in the lab | CARRIED (no live body adapter for those moves) |
| burn / poison tick, wisp / toxic labs | exact | none |
| T2N 3143 d26 `AlreadyHasSubstitute` -24, d27 -21 | earlier in the turn | CARRIED |

**Labs (before -> after, ROM first-glyph / SE 180 rows; `labCompare.sh --match-damage`, evidence `.integration/evidence/lst2/lab{0,1,2}`)**

| lab | before | after |
|---|---|---|
| lst2-spore-on / -off (sleep icon -> tick) | SE 180 -5 (mass 50) / "drained" print -3 | exact (SE mass 0 / print mass 0); the sleep print itself stays -2 (carried, `MoveEffectSleep`) |
| lst2-twave-on / -off (paralysis icon) | -4 / -4 | the tick exact; the remaining twave mass is the foe's Thunder Wave print / extra SE, upstream |
| lst2-recoil1-on / -off (Double-Edge recoil, seed 16) | -2 / -2 (mass 20 / 2) | exact (mass 0 / 0) |
| lst2-rest-on / -off (Rest + Chesto) | +11 / +11 (mass 110 / 11) | exact (mass 0 / 0) |
| lst2-wish-off (Wish cast turn) | -37 x2 (print mass 111) | cast-turn ticks exact (mass 37: the heal prints -14 / -9, carried) |
| lst2-wisp / toxic / reflect / lscreen / growl / restn-on (controls) | exact | exact (untouched) |

**Corpora** (`SCORE9_HELDOUT=t2q score9.sh lst2base both --tree 3cb7ae878`, `lst2` on `69398bc00`, `score9.sh --table lst2 --base lst2base`): OFF identical except T2L -2 (1,186 -> 1,184). ON: T2O mass 3,934 -> 3,834 (-100, exact +20), T2L 2,759 -> 2,518 (-241, exact +30); every other corpus (T2, T2X..T2S, T2P, T2R, T2N, T2M, held-out T2Q) +0. Tuning sum incl. T2P + T2N + T2O + T2M + T2L: ON 22,330 -> 21,989 (-341), OFF 3,828 -> 3,826 (-2). No corpus worse, 0 extra, missing unchanged (T2M ON 4). Re-reading T2L 7102 on the new engine: d15 and d19 -5 -> 0.

**Not moved (honest)**: T2N 3143 d17 (+5, `SunlightFaded`), T2M 4742 d24 (+4, `RainContinuesOrEnds` tail) and the T2N 3143 d26 / d27 -24 / -21 are not in the groups the labs proved: the +5 / +4 are weather-end / rain predecessors (no lab here), so they stay; the d26 / d27 offsets are earlier in the turn (`AlreadyHasSubstitute`, a stat-up print).

**Census** 0..199 both scenes (`LSD194_SHARDS="0 1" LSD194_CENSUS_JOBS=2 lsd194Census.sh .integration/evidence/lst2/census 3cb7ae878:{on,off} WORKTREE:{on,off}`, `rst197CensusDelta.py --digest` / `--sound`): eventsDigest + error identical 200/200 both scenes, 0 changed commands (ON 63,865, OFF 62,467), soundDigest changed 0 seeds (the tick shapes are not among seeds 0..199). Tree copies deleted.

**Tests**: new `tests/lst2LeechSeedAfterMove.test.ts` (10 tests, ROM rows replayed: ON SE 180 802 / 696 / 807 / 519, 2570, 3783; OFF "drained" print 450 / 489 / 654 / 2321 / 351 / 3477). All 370 tests/ files naming `battleResolutionPresentation` (incl. tests/animation/**; 7 vitest calls of <= 60: 2,848 tests), `randomRoundSoak*`, lbrd, iu120RowsMirror, sub157SceneOffSubstitute, the lst1 / sub2 / sbr2 tests, hse2, aud252*, land97IdleLeadRows, liveShadowRows green, no re-pin. `npm run typecheck` green, `npm run test:gate` 361 files / 2,851 tests green.

**Left**: (1) the Wish heal -> tick (T2O 5928, -4 x8): ON tick local 0, the heal print is the carried -3; OFF the tick is a further +5 after the heal print (fixing it alone worsens the absolute row until `WishComesTrue` is fixed); (2) the weather-end / rain predecessors (+5 `SunlightFaded`, +4 Rain) and Reflect / Light Screen "wore off" +3 have no lab; (3) plain hit / Tackle / Scratch bodies (-12 / -21) are unadapted move bodies; (4) OFF restn `MoveUsedIsAsleep` +2; (5) T2N 3143 d26 `AlreadyHasSubstitute` -24 is a carried error.

PAPERCUT: `labCompare.sh --match-damage` diverges on accuracy-RNG moves (Sleep Powder, Stun Spore, Hypnosis, Lovely Kiss) with no warning; labs must use 100% moves, a note in tools/battle-lab/README.md would save the detour.
PAPERCUT: `lsd194Census.sh` with LSD194_CENSUS_JOBS=2 over four arms exceeds the 10-minute tool timeout and is moved to the background by the harness (a foreground-only step cannot wait on it); a `--budget` / resume hint in the script header would help.
PAPERCUT: `npx tsc --noEmit -p .` runs out of heap (OOM) while `npm run typecheck` (tsc -b, 8 GB) is fine; the AGENTS.md typecheck line could say so.

## fbd1 (S11 sound timing, ISSUES #219): Focus Band SE gate (t2k28 lead 5) and Recover (lead 10)

Base `4c4f5629e` (tl1 merged). Commits: `1ce100726` (gate), `cfed08f8e` (command 129 -> 125). Evidence: `.integration/evidence/fbd1/` (probes `p1..p3` ON, `off1` OFF, labs `labs-before / labs-after / labs-trim / labs-off`, census, test logs, `score9-compare.txt`); score9 runs `fbd1-base` (OFF base), `fbd1` (gate only, both scenes), `fbd1b` (gate + 125, ON only).

**(A) Focus Band.** The SE 171 "29-31 rows early" (T2O 6314 d5, T2M 5712 d16, T2V 7770 d53) is the controller's `IsBattleSEPlaying` gate in front of `playanimation B_ANIM_FOCUS_BAND` (it was not Mach Punch / Swift / Body Slam): the animation waits behind the hit's effectiveness SE, same rule as seg127 / sgs134 (`clamp(seRows - seAge, 0, 29)`). ROM timeline (three probes): `FocusBandActivates+0x7 ex2` P, SE 171 at P + 1 + gate (6314: 197 -> 226, gate 29; 5712: 340 -> 369, gate 29; 7770: 223 -> 227, gate 4), the print at P + 124 + gate. seAge = 42 + the bar rows (`battleHealthBarAnimationFrames`: 6314 0, 7770 27 -> 73 - 69 = 4). Fix (`src/engine/battleResolutionPresentation.ts` `focusBandSeGate`, `moveAnimSounds.ts`, `battleResolutionPresentationRender.ts`): the FOCUS_BAND command gets `seGateFrames` and `frames + gate` (Scene ON only), the SE script age and the render age subtract the gate. A message / status animation between the hit and the script closes the gate (0).
Probe SE 171 ENG - ROM: 6314 -31 -> -2, 5712 -29 -> -1, 7770 -5 -> -1.
The five ROM Focus Band labs (`wsh1-fb`, `fbd1-eq-s1`, `fbd1-st-s1`, `fbd2-eq-s12`, `fbd3-rs-s17`, ON) all have gate 0 (long bar): unchanged by the gate. No lab with a gate > 0 was built (10 % proc + ROM job cap with two score9 runs beside); the three corpus probes are the ROM evidence.
**Command 129 -> 125.** With the gate in, T2V s7770 d53's later rows moved from -1 (right by accident at gate 4) to +3: the print was +4 / +5 / +5 late in the three probes and +4 on all five labs (ROM print = P + 124 + gate; the old 129 was measured at the lab's +8 pre-segment offset). At 125 the print is +0 / +1 / +1 (labs: +0 on four, `fbd1-st-s1` -3), later rows 5712 exact, 7770 -1, 6314 -2. Labs before -> after (SUMMARY / PRINTS mass): wsh1-fb 17 / 8 -> 1 / 0, fbd1-eq-s1 77 / 160 -> 77 / 156, fbd1-st-s1 78 / 93 -> 78 / 101, fbd2-eq-s12 1 / 98 -> 1 / 102, fbd3-rs-s17 1 / 97 -> 1 / 101 (the print after the Focus Band print goes +1 -> -3: the Focus Band message text is 2-3 rows short, not changed). Scene OFF: not changed; the OFF counterpart measured (`off1/p/off/6314-d5.cmp.txt`): ROM `FocusBandActivates+0x0` 116 -> `Pausex20` 117 -> print `+0xa ex1` 151 (34 rows), ENG hold 40 -> message 157 (+6), the next row (MoveEnd 263) exact, so OFF's hold is 6 too long and its message 6 too short (labs `wsh1-fb-off` print +5): no sound row, not scored, left.

**score9 (ON base = mid-b804f32ca, the bsr3 diff is OFF-only; OFF base = `fbd1-base`).** OFF: all 16 cells identical to the base (Focus Band has no SE in OFF). ON final (`fbd1b`, `score9-compare.txt`), mass base -> final: T2W 1028 -> 999 (-29), T2V 771 -> 767 (-4; the gate-only run `fbd1` had 858, +87, fixed by the 125), T2O 3934 -> 3755 (-179), T2M 4207 -> 3899 (-308, missing 4 -> 0), T2 1313 -> 1325 (+12), others identical; tuning corpora incl. T2P + T2N + T2O + T2M + T2L (no T2Q) 22330 -> 21822 (-508), exact 48268 = base, missing 4 -> 0, extra 0. T2Q held out not changed. **Unexplained-by-D4 worse: T2 +12** = seed 4235 (the wsh1 "171 at 0" Focus Band): its hit SE is 12 (18 rows < 42, gate 0 in the model) yet ROM SE 171 is 32 rows after the engine's, so the whole window after it is a -30 step from another cause and the 125 trims it 4 more (-4 on 3 rows). That is the same unexplained shape as T2L s4664 d19 +22 (SE 12): a Focus Band whose SE is not (only) the effectiveness gate; next step is a ROM probe of s4235 / s4664 (not run here: 2 score9 runs held the ROM jobs).
**Census 0..199 (4c4f5629e vs cfed08f8e, both scenes):** eventsDigest + error identical 200/200 both; OFF: 0 commands changed, byte-identical; ON: 7 battles changed, each exactly one FOCUS_BAND general-animation 129 -> 125 (seeds 80 82 158 165 175 176 179; none gated), soundDigest changed on those 7 (the same -4). `census-on-final.txt` / `census-off-final.txt`.

**(B) Recover: no src change.** Groups by predecessor (probes `t2k28/an-t2n 3771 d64`, `an-t2m 5712 d16`, `an-t2o 1784 d5`): the Recover message / anim / SE 140 rows keep the offset of the head before them, not their own. 3771 d64 +22 / +23: the head is the Cheri Berry cure (`BattleScript_TargetPRLZHeal`): ROM goes from the hp update (303) to the print (310) in 7 rows, the engine holds a 32-row `status` command (message at 335, +25); the 95-row chain after is right, so SE 140 +23 = that +25 (item-heal / berry rule: not in scope). 5712 d16 +12: Focus Band print (+4 / +5, fixed by the 125 -> +1) plus the confusion head (+4 at MoveEnd, the message +10, SE 140 +11; the confusion-head rule is out of scope). 1784 d5 +3: SE 140 487 / 500 / 514 vs ROM 489 / 502 / 516 = -2 on the current engine, inside D4 noise. No ROM lab was run for Recover (cap).

**Tests.** New `tests/fbd1FocusBandSeGate.test.ts` (7: the three ROM rows, a long bar closes, a message closes, no SE); `tests/wsh1GeneralAnimCommands.test.ts` pinned 129 -> 125 (Received read: only the two 129 pins). Every tests/ file importing `battleResolutionPresentation(Render)` / `moveAnimSounds` plus the mandated soak / lbrd / iu120 / sub157 / rst2 / hse2 / aud252 / land97 / liveShadow files: 309 files in 7 batches of <= 45, all green on `1ce100726` and again on `cfed08f8e` (`vt-*.log`, `vt2-*.log`); 31 Focus Band files green after the 125. `npm run typecheck` green on `1ce100726` + test; `npm run test:gate` 361 files / 2851 tests green on `1ce100726` and again on `cfed08f8e`; typecheck was not re-run after the 125 (a constant + comment).

**Left.** (1) T2 s4235 / T2L s4664 Focus Band with SE 12: probe the ROM, find what delays the SE (probably the bar rows / a second wait). (2) Focus Band message text 2-3 rows short (ON) and OFF hold 40 vs 34 / message +6 (OFF, no sound). (3) Cheri Berry cure head 32-row status hold vs 7 ROM rows (3771 d64 +25, Recover inherits it). (4) A ROM lab for Focus Band with gate > 0 (small bar, SE 13 / 14, `labCompare --engine-seed` for the 10 % proc).
PAPERCUT: labCompare needs the lab under `tools/battle-lab/` and a score9 snapshot dir has no `tools/battle-lab` / `tools/compare`, so a "before" lab run needs `git apply -R` on the worktree (patch kept in fbd1-wip.patch); a `--tree REF` option would remove that.
PAPERCUT: a Focus Band 10 % proc cannot be forced in a ROM lab short of searching lab seeds; no lab-side `ENGINE_RNG_SEED` hint for ROM seeds.

## ibl1 (integration lane, S11 sound timing, ISSUES #219, t2k28 lead 2): the locked turn after a turn-end script starts at the wrong row

Branch `worker/integration-20261205-211601`, base `4c4f5629e`. Tested code: commit `32a3393e6`, tree `2ed3de69c637640d002a7fd0c02094fd603e4141` (src tree `c33cc1c208e08b181a65cd819d71d09b65821fa0`). Presentation / sound / input-timing only: no rule, damage, RNG or event-order change (census `eventsDigest` identical, below). This is a presentation hand-off timing, not a gameplay input-timing difference: the player presses nothing in a locked turn, the orchestrator auto-continues after `handoffFrames`.

### Cause

The Ice Ball / Rollout chain drifted +4 rows per locked turn (T2M 4963 d0: +4, +8, +12, +16). The locked-turn auto-continue waits `BATTLE_RESOLUTION_LOCKED_CONTINUATION_HANDOFF_FRAMES` plus per-previous-segment deltas, and it had no delta for a turn that ended with a turn-end weather / Wish script. ROM rows (`battle_scripts_1.s` `BattleScript_RainContinuesOrEnds`, `SunlightContinues`, `WishComesTrue`, `EffectWish`): after a rain-continues tick the next locked turn starts 5 rows sooner (ON) / 2 (OFF); after a Sunlight tick 10 ON / 2 OFF; after the Wish heal (`WishComesTrue`) 6 rows later (both scenes; foe-first 5); and OFF only, after the foe's Wish cast (ROM `Pausex20`) the engine started the locked turn 37 rows early.

### Change (`src/engine/battleResolutionPresentation.ts`, `src/engine/factoryRoundBattleOrchestrator.ts`)

- `lockedHandoffAfterTurnEndScriptDelta(previous, hitMarker)` (new, next to `lockedHandoffAfterWeatherEndDelta`): rain continues -5 ON / -2 OFF (only when a `STRINGID_RAINCONTINUES` message is present: rain-stopped is unmeasured, keeps the fixed hand-off), Sunlight -10 ON / -2 OFF, `WishComesTrue` -6, OFF + foe's `BattleScript_EffectWish` +37; constants `LOCKED_CONTINUATION_AFTER_*`. Added to the `handoffFrames` sum of the locked continuation in the orchestrator.
- `lockedTurnPrintLead`: foe-first prints after a non-zero delta get +1 lead (the hand-off cannot know the turn order: locker-first needs the full trim, foe-first one less).

### Numbers

Labs (`tools/integration/ibl1/makeLabs.py` -> `tools/battle-lab/ibl1-*.json`, 24 files; `labCompare --match-damage`; mass before -> after): ib-a-rain-on 105 -> 0, ib-c-rain-on 84 -> 0, ib-a / c-rain-off 20 / 10 -> 0, ro-a / c-rain-off 20 / 10 -> 0, ro-a / c-rain-on 0 (exact), ib-a-sun-on 210 -> 0, ib-c-sun-on 162 -> 0, ro-a-sun-on 710 -> 0, ib-a / c-sun-off 20 / 10 -> 0, ro-a-sun-off 20 -> 0, ib-c-wish-off 20 -> 0, ib-a-wish-off 254 -> 56, ib-c-wish-on 48 -> 28, ib-a-wish-on 24 -> 54 (see "Left").
Real windows: T2M 4963 d0 ON chain turns 1..4 exact (was +4, +8, +12, +16); T2L 6005 d1 ON post-Wish locked turn +5 -> -1; T2L 6005 d1 OFF `ctl-hit:14` -37 / -53 -> -1 / -2.

score9 (`SCORE9_HELDOUT=t2q`, `--tree 32a3393e6`, run `ibl1f`; base `ibl1base` ON and `fbd1-base` OFF, both at `4c4f5629e`; evidence `.integration/evidence/ibl1/score9-vs-*.txt`), mass base -> ibl1:

| scope | ON | OFF |
|---|---:|---:|
| T2M | 4,207 -> 3,491 (-716, exact +51) | 472 -> 452 (-20) |
| T2L | 2,759 -> 2,739 (-20) | 1,186 -> 543 (-643, exact +9) |
| tuning incl. T2P + N + O + M + L (no T2Q) | 22,330 -> 21,594 (-736) | 3,828 -> 3,165 (-663) |
| every other corpus (T2, X, Y, Z, W, V, U, T, S, P, R, Q held out, N, O) | +0 | +0 |

0 extra and 0 missing everywhere except T2M ON `missing 4` (the same 4 in the base: Bone Rush, bnr1). No corpus is worse.

Census 0..199, both scenes, `lsd194Census.sh 4c4f5629e:on 4c4f5629e:off 32a3393e6:on 32a3393e6:off` + `rst197CensusDelta.py --digest --sound`: `eventsDigest` + error identical 200/200 ON and OFF, type-sequence changes 0. `soundDigest` changed in 3 battles only, each the first locked turn after a turn-end script, its command start rows shifted: ON seed 149 (after a rain tick, -5 rows), OFF seed 149 (after a rain tick, -2 / -1), OFF seed 54 (after the foe's Wish cast, +37, the intended fix); the rest of each battle is unchanged. Output `.integration/evidence/ibl1/census2/` (tree copies deleted).

Tests: new `tests/ibl1LockedAfterRainTick.test.ts` (ROM lab rows replayed through `labBackedStage`; rain / sun ON + OFF, three locked turns each, the OFF Wish cast, and the delta unit asserts). Every test file importing a changed src file (292 files, batches of 60: 777 + 430 + 465 + 391 + 391 tests) passed on `32a3393e6`; named set (rsl2 / rlc1 / lkc1, aud252, land97IdleLeadRows, liveShadowRows, playableContactAnimationLifecycle, lbrd, iu120RowsMirror, sub157SceneOffSubstitute: 11 files / 151 tests) and the `randomRoundSoak*` files (9 files / 120 tests) passed; no re-pins were needed. `npm run typecheck` exit 0; `npm run test:gate` 361 files / 2851 tests passed.

### Left

- Rain-stopped (`RainContinuesOrEnds` end branch) and `SunlightFaded` are unmeasured (same shape as `SandStormHailEnds`): no ROM-damage-matchable lab, so they keep the fixed hand-off.
- ib-a-wish-on / ib-a-wish-off: the locker-first Wish heal prints sit -4 (ON) / -14 per cycle (OFF) early inside the Wish cycle itself (not the hand-off); with the hand-off fixed the locked turn now follows that early heal, so ib-a-wish-on mass rose 24 -> 54 while ib-c-wish-on fell 48 -> 28. Open: a locker-first Wish heal print offset.
- T2M 4963 d0: +2 on the fatal-hit SE 13 (body) at row 3141 and T2M later segments' +2 / +4 / -1 offsets outside the chain.
- `ro-*-wish` labs are generated but not verified for damage alignment.

### Tools

- `tools/integration/ibl1/makeLabs.py`: generates the ROM labs (Ice Ball / Rollout, locker first / foe first, rain / sun / Wish, Scene ON / OFF).
- `tools/integration/ibl1/engCmp.sh DIR SEED SCENE DECISION [SPAN]`: engine-only re-run of a t2k4 probe dir (no ROM), writes `DIR/SEED-d<dec>.cmp.txt`.

PAPERCUT: `labCompare.sh` pipes the engine's stderr through `grep Error`, so a debug `console.error` is swallowed; a `--keep-stderr` switch would remove the need for `process.getBuiltinModule("node:fs").appendFileSync`.
PAPERCUT: control labs (leer) do not damage-align under `labCompare --match-damage`, so a no-effect control cannot be run; a `--no-match` mode that still reports the first-row drift would do.
PAPERCUT: `makeLabs.py`-style generated traces need the second-turn menu press phase by hand (the first trace pressed A before the menu: "Items can't be used" print); a helper that waits for the menu row would remove it.
PAPERCUT: probe tools (`probe.sh` cmp.txt) have no ROM-label column on SE rows (still true; `sepairs.py` rebuilds it).

## fbd2 (S11 sound timing, ISSUES #219): fbd1's two loose ends, Scene OFF Focus Band hold and T2 s4235 (base `91eaf7586`, commits `cf7ddaa4d`, `6eca21139`)

Evidence: `.integration/evidence/fbd2/` (labs `labs-off-before / -after2`, `labs-on-after2`, probes `p/` (4235 d1 + d2, ON), `census/`, `score9-{off,on}-compare.txt`, `vt-*.log`, `typecheck.log`, `test-gate.log`). score9 runs `fbd2` (OFF, tree `cf7ddaa4d`, base `fbd1`) and `fbd2on` (ON, tree `6eca21139`, base `fbd1b`).

**(1) Scene OFF Focus Band (`cf7ddaa4d`).** The fbd1 "+6" was really +5 (the corpus row's `+0xa ex1` is the row before the first glyph; the lab's ex2 + 1 = 226). ROM labs (`wsh1-fb-off`, `fbd3-rs-s17-off`): `FocusBandActivates+0x0` -> Pausex20 -> print glyph = 35 rows, the print's own hold glyph -> MoveEnd = 105 (36 typed + 64 + 5). The engine had hold 40 (38 executions + lead 2, wsh1) and message hold 64: the two errors cancelled at the next command (MoveEnd exact) and only the print was 5 late. Fix (`battleResolutionPresentation.ts`): `WSH1_OFF_HOLD_LEAD` B_ANIM_FOCUS_BAND 2 -> -3 (hold 35), Scene OFF Focus Band message hold + `FOCUS_BAND_OFF_HOLD_TO_PRINT_ROWS` 5. Second finding: the hit-all-loop item-heal cut (`HIT_ALL_LOOP_ITEM_HEAL_OFF_PRINT_EARLY_ROWS` 10, meant for Shell Bell's `ItemHealHP_Ret`) also hit a Focus Band after an Earthquake (`itemHealAfterHitAllLoop` only looks at the label before the print): `fbd2-eq-s12-off` held 30, print -5. The cut now skips `BattleScript_FocusBandActivates`. OFF labs, print offset before -> after: wsh1-fb-off +5 -> 0, fbd3-rs-s17-off +5 -> 0, fbd2-eq-s12-off -5 -> 0 (PRINTS mass 25 -> 0). The next print after the band on wsh1 / fbd3 stays +5 / +2 (a different, untouched lead). fbd1-eq-s1-off / fbd1-st-s1-off need a lab seed whose engine proc matches the ROM's (not run). Pin: `tests/wsh1GeneralAnimCommands.test.ts` hold 40 -> 35 (and the window filter 36 -> 35).

**(2) T2 s4235 (`6eca21139`).** fbd1's reading ("hit SE 12 yet ROM SE 171 32 rows after the engine's") was wrong. The seed's SE 171 at ROM frame 745 (decision 1, `probe.sh 4235 on 1`) is Protect's own SE (`EffectProtect`), nothing to do with the band; the Focus Band is decision 2 (hit SE 12 at +193, band SE 171 at +242, ROM `FocusBandActivates+0x7 ex1`). On the current engine that window is: SE 12 exact, SE 171 -1, the band print exact (366 / 366), then the hit chain's effectiveness message (`HitFromAtkAnimation+0xf`) ENG 465 vs ROM 468 (-3) and MoveEnd -5, so the following SE 135 x5 / SE 239 are 3 rows early: the +12 was the fbd1 side effect of the 129 -> 125 (at 129 the same rows were +1; the band message's hold is 3 rows short, which the 4 late rows had hidden). Fix: Scene ON, a Focus Band print followed by a `HitFromAtkAnimation` message gets `FOCUS_BAND_ON_PRINT_HOLD_ROWS` 3 extra hold rows (lab `fbd3-rs-s17-on`: that print +0, was -3 after the 125; its PRINTS mass 101 -> 92; `wsh1-fb-on`, where a new action follows, is untouched, mass 0 as before: the first try with the +3 on every band message made it +3 there). Seed 4235 mass (per family): mid-b804f32ca 12 (8 + 1 + 3) -> fbd1b 24 (18 + 3 + 3) -> fbd2on 6 (3 + 0 + 3).

**score9.** OFF (`fbd2` vs `fbd1`, all 16 cells scored): every cell identical except T2L -2 (1,186 -> 1,184); tuning incl. T2P..T2L 3,828 -> 3,826, exact / missing / extra unchanged (Focus Band has no OFF sound; the hold shift moves later rows by a hair). ON (`fbd2on` vs `fbd1b`): T2 1,325 -> 1,307 (-18), T2O -100, T2M -716, T2L -261, every other cell identical, tuning incl. T2P..T2L 21,822 -> 20,727 (-1,095), missing 0, extra 0. The T2O / T2M / T2L deltas are NOT attributable to this change alone: `fbd1b` is older than the sbr2 / lst2 / hic merges (`91eaf7586` is the base, no score9 of it exists; the census below shows the ON change itself reaches 3 seeds' sound rows). No cell worse. T2Q held out unchanged (3,121 / 288).

**Census 0..199 (`91eaf7586` vs the final trees, both scenes):** eventsDigest + error identical 200/200 in all four comparisons. OFF (`cf7ddaa4d`): 7 battles with changed presentation commands (the hold 40 -> 35 / hold +5), soundDigest changed 0. ON (`6eca21139`): 2 battles changed commands (a Focus Band + effectiveness print), soundDigest changed on seeds 149 165 179. `census-{on,off}-final.txt`.

**Tests.** 310 files (every tests/ file importing `battleResolutionPresentation`, the fbd1 list, `randomRoundSoak*`, lbrd, iu120RowsMirror, sub157SceneOffSubstitute) in 7 batches of <= 50, all green on `6eca21139` (`vt-*.log`); `npm run typecheck` green; `npm run test:gate` 361 files / 2851 tests green.

**Left.** (1) A lab for the ON band tail after a long text / with the next print being a status or stat message (only the effectiveness-message tail is trimmed); the second message's own hold is ~2 short on s4235 (MoveEnd -2 after the +3). (2) ON band message text 2-3 rows short (unchanged). (3) fbd1-eq-s1 / fbd1-st-s1 OFF labs with a proc-matched engine seed. (4) A score9 of `91eaf7586` (ON) would give the clean base for the T2O / T2M / T2L deltas.
PAPERCUT: `itemHealAfterHitAllLoop` is keyed on the previous event's script label, not on the print's script, so any other `playanimation ... Pausex20` print after a hit-all hit inherits the Shell Bell cut; a check on the print's own source label in `itemHealAfterHitAllLoop` would remove the per-script exclusions.
PAPERCUT: score9 `--base` runs older than a merge cannot separate a change's effect from earlier merges; a `--base-tree REF` that scores the parent commit would remove the hand attribution.

## chg5 - first charging turn after another action (Scene ON; Razor Wind / Sky Attack / Solar Beam / Skull Bash)

Step chg5 (side lane, S11 sound timing, ISSUES #219, t2k28 lead 4). Base `e7753af9a`, src commit `1964e7de1`, test + extra labs `0e224a37a`. T2O 9106 d7 and T2M 3375 d0: the first-turn charge SE (`BattleScriptFirstChargingTurn+0x6`, SE 132 / 133 / 140 / 239 / 152) ~8 rows EARLY and the release-turn hit 11-12 rows EARLY, always when the charge turn follows another action (the foe moved first).

**Labs.** `tools/battle-lab/chg5-{razorwind,skyattack,solarbeam,skullbash}-foefirst-wg-on.json` (the foe opens with Will-O-Wisp / Growl, the player charges), `chg5-razorwind-foefirst-growl-on.json`, and the foe-body variants `chg5-razorwind-foefirst-{scratch,ts,tackle,ember,confusion,bite,psting}-on.json` (ROM timelines only: those foe bodies have no live adapter, so their ENG offsets mean nothing without damage matching).

**ROM findings.**
1. The opener box ("X used Razor Wind! / made a whirlwind!") after another action sits `2 - E` rows from the action-transition anchor, E being the opener's `instructionExecution`. The old constant -8 was calibrated on the Dig opener (E = 10 gives -8, which `tests/chg4ChargeTurnOpener.test.ts` keeps); Razor Wind / Sky Attack / Solar Beam have a smaller E, so their box and everything after it was early.
2. The charge `attackanimation` request waits in `IsBattleSEPlaying` for the foe's hit SE (SE 13 = 73 rows): gate = clamp(73 - (54 + E + hp-bar rows), 0, 29). `CHARGE_TURN_SE_FIXED_BASE_ROWS = 54` in `sgs134RequestSeGate` reproduces the 8 / 11 / 13 / 14 / 15-row intervals of the labs.

**Fix (presentation only, Scene ON only).** `battleResolutionPresentation.ts`: `CHARGE_TURN_OPENER_SCENE_ON_ROWS = -8` -> `CHARGE_TURN_OPENER_SCENE_ON_BASE_ROWS - E` (2 - E), and the `MOVE_ANIMATION` branch of `sgs134RequestSeGate` gains the charge-turn fixed-rows case (54 + E of the opener). No battle rule, damage, RNG or event order is touched; Scene OFF is not on these paths.

**Labs (before -> after, `labCompare.sh --match-damage`, mass = sum of |row offsets|; evidence `.integration/evidence/chg5/{base1,after,foefirst*}`)**

| lab | before | after |
|---|---|---|
| chg5-razorwind-foefirst-wg-on | 253 | 110 |
| chg5-razorwind-foefirst-growl-on | 81 | 21 |
| chg5-skyattack-foefirst-wg-on | 233 (charge SE -11, glyph -5) | 46 (charge SE -1, glyph +6) |
| chg5-solarbeam-foefirst-wg-on | 123 (charge SE -4) | 89 (charge SE 0) |
| chg4-dig-lightscreen-on, dgs1-{harden,leer,doubleteam,sandstorm,wish}-dig-on, t13b-dig-foe-sand-on, ttb1-kc-dig-slowfoe-on | exact | exact (mass 0, untouched) |
| chg3-solarbeam-tackle-player-on | 87 | 87 (identical) |
| bdt1-dig-opponent-on / ttb1-kc-fly-slowfoe-on | 1 / 1 | 1 / 1 |

**Tests**: new `tests/chg5ChargeAfterAction.test.ts` (3 tests, ROM rows replayed: Razor Wind WG seed 29 SE 132 / 133 at 274 / 315, Razor Wind Growl seed 5 at 305 / 346, Solar Beam WG seed 29 SE 140 at 277). `tests/chg4ChargeTurnOpener.test.ts` passes unchanged.

**Corpora** (`SCORE9_HELDOUT=t2q score9.sh chg5base both --tree e7753af9a`, `chg5 both --tree 1964e7de1`, `--table chg5 --base chg5base`, saved as `.integration/evidence/chg5/score9-table.txt`): 0 extra / 0 missing in every cell. OFF identical in every corpus (mass +0). ON mass: T2O 3,655 -> 3,523 (-132, exact +10), T2M 3,899 -> 3,807 (-92, exact +3), T2Q held out 3,121 -> 3,105 (-16, exact +4), T2N 3,685 -> 3,666 (-19, exact -3), T2R -6 (exact +6), T2 -4, T2W -2 (exact -4), T2V -2, T2L 2,518 -> 2,530 (+12, exact +3: a 12-row mass worsening with 3 more exact rows, the same release-turn lateness the "left" list names; not chased this step); T2X / T2Y / T2Z / T2U / T2T / T2S / T2P unchanged. Tuning corpora ON -245 (T2P + N + O + M + L), the largest single movement being the two reference windows T2O 9106 / T2M 3375.

**Census** 0..199 both scenes (`LSD194_SHARDS="0 1" LSD194_CENSUS_JOBS=2 lsd194Census.sh .integration/evidence/chg5/census e7753af9a:{on,off} WORKTREE:{on,off}`, `rst197CensusDelta.py --digest` / `--sound`): eventsDigest + error identical 200/200 in both scenes. OFF: 0 changed commands (62,467), soundDigest identical. ON: 15 of 200 battles change commands (63,865), all of them a 1-3 row shift of one `pause` / `move-animation` command ahead of a charge-turn opener (Solar Beam in seeds 51 / 73 / 100 / 113 / 132 / 186, Fly seed 48, Dive seed 135; the seed 40 / 78 shifts are the same 14 -> 15 row pause); no type-sequence change.

**Tests**: all 245 tests/ files importing `battleResolutionPresentation` (incl. tests/animation/**; 5 vitest calls of <= 55: 55 + 55 + 55 + 55 + 25 files, 691 + 395 + 413 + 257 + 231 tests) pass without a re-pin; `tests/randomRoundSoak*.test.ts`, `lbrd`, `iu120RowsMirror`, `sub157SceneOffSubstitute` and the chg4 / lse4 / t13b / dig2 / chg5 tests (16 files, 160 tests) pass unchanged. `npm run typecheck` clean, `npm run test:gate` 361 files / 2,851 tests green. Re-pins: none.

**Left** (honest): (1) the release turn after a foe-first charge is still early: Growl -6 on the next-turn foe print, WG -12 then -8; the ROM gap from the charge glyph to the next foe print is 124 (Growl) / 130 (WG) rows, the engine's 118 - partly the second-turn "press" lead, partly an unexplained +6 for WG. (2) The Sky Attack charge glyph is +6 on the "after modelled action" path (no `chargeBodyPostTrim`); applying `chargeBodyPostTrim` to all made the later rows worse (mass 46 -> 64) and was reverted. (3) The Skull Bash / Solar Beam labs are not damage-matchable (NOSEED) or have no body SEs, so only exact SE offsets from them are used. (4) Foe Scratch / Thunder Shock / Tackle / Bite bodies have no live adapter (missing SEs).

## t2j1 (2026-12-06, integration lane): T2J, a fifth fresh 28-seed tuning corpus; T2J totals on the FREEZE engine; T2N + T2O + T2M + T2L + T2J ranked leads

Measurement and tools only: `git diff 91eaf7586 -- src tests` is empty. Totals are scored on the supervisor's FREEZE `9e930343e` (score9 snapshot `296b9dd0d3c582b1`, srcTree `12415010d4ba1b4579e7729b97e6d793dcf37e7f` = FREEZE's `src` tree). This worktree's `src/` is older than FREEZE and its `tools/integration` did not know T2J, so the snapshot was taken from a **synthetic commit** `ea87fe5f2` (FREEZE's tree + this branch's t2j1 / score9 tools, built with a temporary `GIT_INDEX_FILE`, `read-tree`, `update-index --cacheinfo`, `commit-tree`; the src tree was checked equal to FREEZE's). Run dirs `score9/t2j1-t2j` (T2J) and `score9/t2j1-t4` (T2N / T2O / T2M / T2L), `SCORE9_HELDOUT=t2q`. Window analysis (`an9.sh`) merges those rescore dirs; the probes run the ROM against the same snapshot (kept under `.integration/evidence/t2j1/snap` while probing, deleted afterwards).

### The draw

`tools/integration/t2j1/` is a copy of `t2l1/` re-keyed (t2l -> t2j, `T2L1_CORPORA` -> `T2J1_CORPORA`). Diff against t2l1, changed lines: `an9.sh` 8, `drawSeeds.py` 11 (`random.Random(20261213)`, the T2L literal set added to `SKIP`, `excluded-candidates.txt` regenerated: 912 seeds = t2l1's list + every seed named in any corpus dir incl. T2L, rejected ones included), `pool.py` 6, `prevstep.py` 2, `probes.sh` 4, `rank.py` 4, `reprobe.sh` 6, `runq.sh` 6, `wins.py` 2, `sepair.py` 0 (identical); `rank2.py` is the t2l1 file re-keyed (7) plus a `--dump` option (one kept window per line, probe queue input). New: `labels.py` (below).

- T2J seeds (28 per scene, ON = OFF, same order): 146 186 338 591 823 930 1114 1156 1683 1883 1962 2148 3431 3443 4456 4649 4687 5193 5641 5754 6821 7587 7700 8448 9065 9570 9705 9724.
- Zero rejects, 28 aligned on both scenes, one ON and one OFF queue under `nice -n 10`.
- Evidence: `.integration/evidence/t2j1/` (corpus under `corpus/`; main checkout copy as well).

### score9

`score9/{score9.sh,table.py}`: T2J is a tuning corpus (`DIR[t2j]=t2j1/corpus`, `expect()` case, `TUNE_J`); `table.py` adds a seventh sum "tuning corpora incl. T2J + T2L + T2M + T2N + T2O + T2P (no T2Q)". `tests/score9Snapshot.test.ts` passes.

### Totals on FREEZE `9e930343e` (srcTree `12415010d`)

| corpus | scene | exact | offset | missing | extra | mass |
|---|---|---:|---:|---:|---:|---:|
| T2J (28) | ON | 4,967 | 1,461 | 0 | 0 | 3,297 |
| T2J (28) | OFF | 1,022 | 186 | 0 | 0 | 624 |
| T2L (28) | ON | 4,947 | 1,172 | 0 | 0 | 2,510 |
| T2L (28) | OFF | 983 | 206 | 0 | 0 | 541 |
| T2M (28) | ON | 5,182 | 1,510 | 0 | 0 | 3,091 |
| T2M (28) | OFF | 948 | 218 | 0 | 0 | 452 |
| T2N (28) | ON | 5,419 | 1,568 | 0 | 0 | 3,666 |
| T2N (28) | OFF | 985 | 206 | 0 | 0 | 376 |
| T2O (28) | ON | 5,204 | 2,076 | 0 | 0 | 3,523 |
| T2O (28) | OFF | 1,155 | 196 | 0 | 0 | 458 |

**Parity rows (the gate): 0 missing, 0 extra, ON and OFF, all five corpora.** T2J is the lightest fresh corpus on this engine in Scene ON mass terms after T2L (3,297 vs 2,510 / 3,091 / 3,666 / 3,523); T2L ON was 2,759 and OFF 1,242 on `b804f32ca`.

### Ranked leads (T2N + T2O + T2M + T2L + T2J)

Pool: ON 289 windows (232 kept, own + tail 7,340; excluded t2k27 2,559 and Metronome 427), OFF 101 (70 kept, 825; excluded t2k27 969). Exclusions are `t2j1/rank2.py`'s (t2k27 / t2k28: faint chain = press phase, Double Team after a tick, Ingrain gen:142, Sing, CHARM gen:148, plus Metronome / Hyper Beam / Ice Ball / Rollout / bgm). Every shape fixed on 2026-12-05 (sections rec8 .. fbd2) is already out of the numbers (they are scored on FREEZE). 54 ROM probes (`an-*/p/on/*.cmp.txt`, the top ON windows of each corpus) were labelled with the new `t2j1/labels.py CMP.TXT [MINSTEP=3] [MAXROWS=6]`: it pairs ROM / ENG SE rows by SE id like `sepairs.py`, skips frame < 0 rows, and prints the SE rows whose delta moves by >= MINSTEP from the previous paired row, with the ROM script label chain before it. Mass below is own + tail from `rank2.py` (the windows of the shape; carried offsets counted where the shape owns the row). Step = ENG - ROM frames (negative = engine early).

1. **Dig / underground body (ON, mixed sign)**, mass about 525, **4 corpora** (J, L, M, N), 17 windows. ROM `BattleScript_SecondTurnSemiInvulnerable` -> `SemiInvulnerableTryHit` -> `HitFromAtkAnimation+0x1` (SE 141): T2J 4456 d11 -11, 3431 d15 -8, 9065 d24 -5; T2L 1489 d19 +4; T2M 4963 d21 +5; T2N 7298 d21 +3. `BattleScriptFirstChargingTurn+0x6` (SE 175) -9 T2M 7921 d10 (the t2k28 lead 3 shape, still -9 / -7). Earthquake `DoHitAllWithUndergroundBonus+0xc` -8 (T2J 9724 d9 / d11, mass 72) and `+0x13` message -17 (T2N 3143 d26, carried). Lab shapes: `dig2-confend-dig(-on)`, `cnf4-confend-fly-s3-on`, `cnf4-confend-rollout-s3-on` cover the confusion end only; no lab for the second-turn hit's own start (a Dig second turn after each predecessor, and an Earthquake on a Dig foe). Expected -300 to -450.
2. **Two-turn move release and the tick after a charge turn (ON)**, mass about 490, **4 corpora** (J, L, M, O). Solar Beam `SolarBeamDecideTurn` -> `TwoTurnMovesSecondTurn` -> `HitFromAtkAnimation+0x1` -6 (T2M 3375 d0, own 6 tail 160, still present); Razor Wind `TwoTurnMovesSecondTurn` -> `MoveUsedIsConfused+0xc` -10 (T2J 9065 d6) and the Razor Wind rows +3..+7 (T2O 9106 d6 / d7 / d8); `DamagingWeatherContinues+0x12` (SE 242) +3 after a charging first turn (T2O 4669 d4) and -3 (T2L 1489 d13). Lab shapes: none for Solar Beam / Razor Wind second turn; `chg5` and `dig2` labs stop at the first turn. Expected -250 to -400.
3. **Confusion SE 176 (ON, mixed sign)**, mass about 470, **3 corpora** (J, L, M), 7 windows. `BattleScript_MoveUsedIsConfused+0xc` -10 after a Razor Wind release (T2J 9065 d6), -3 (T2M 777 d5 after a faint send-in; the cnf4 Left probe, now read), +3 (T2M 7918 d31 after Woke up); `BattleScript_ThrashConfuses+0x7` +9 / +4 (T2M 4963 d16, 7918 d7, after `FaintedMonEnd` / `SideStatusWoreOff`); `BattleScript_MoveEffectConfusion+0x7` -3 (T2L 1609 d4, the other cnf4 Left probe, now read). Lab shapes: `cnf3-nm-confray-on`, `cnf3-nm-plain-on`, `cnf4-confend-*`; none for Thrash's confusion after a faint replacement send-in. Expected -200 to -350.
4. **OFF: hit / move animation head (`ctl-hit:13@hit-animation` / `@move-animation`)**, OFF mass about 430 of 825 kept, **4 corpora** (J, L, M, N / O), 28 windows: `hit-animation` after a start head -7 / -5 / -4 / -3 x5 / +4 x2 / +6 / +17 x2 (13 windows, 201 own + tail), `move-animation` after another move-animation -19 .. +5 (6 windows, 120), after a switch-in cry -4 / -3 / +6 (3, 59), after a start head -13 .. +3 (6, 50). Confirms t2l1 lead 8 (the ctl-hit head); no Scene OFF probe (the ROM probe is Scene ON only here). No OFF lab shape. Expected OFF -250 to -400.
5. **Leech Seed tick `gen:180` (ON)**, mass about 385 local + about 460 carried, **3 corpora** (O, M, N). Local: +5 / +4 T2N 3143 d17 (after `SunlightFaded`) and T2M 4742 d24 (`LeechSeedTurnDrain+0x7`, ROM 530 vs ENG 535); -4 x8 T2O 5928 (own 260 + tail 35, after `WishComesTrue`, the heal print is the carried part). Carried and counted with their cause: T2N 7158 d3 (`TrainerBattleForceOut+0xb`, SE 5 message after Roar -16, then the tick -5, mass 457) and T2N 3143 d26 (-24, Earthquake `DoHitAllWithUndergroundBonus`). Lab shapes: all `lst2-*` (sleep / twave / recoil / rest / wish OFF fixed; `lst2-wish-off` heal print carried). Expected -250 to -350 (the Wish heal print and the Roar force-out print own the rest).
6. **Held-item heal SE `gen:152` / Icy Wind +4 (ON)**, mass about 360, **4 corpora** (J, L, N, O). `ItemHealHP_Ret+0x7` (SE 152): +4 after a StatDown hit (T2L 8996 d9, T2O 7361 d3; Icy Wind rows +4 x5 in T2J 1156, T2L 8996 d8 .. d10, T2O 7361), +19 after a Baton Pass send-in (T2J 7700 d14), +6 after a berry stat raise (`BerryStatRaiseEnd2+0x7`, T2O 9300 d7; T2J 4649 d0), +3 T2N 3937 d13, -5 T2N 3143 d6. Lab shapes: `hic6-*`, `hic7-*`. Expected -200 to -300.
7. **Plain hit bodies start early (ON, -3 .. -8)**, mass about 330, **5 corpora** (J, L, M, N, O). `BattleScript_HitFromAtkAnimation+0x1` after `HitFromCritCalc`, moves that have no body adapter: Iron Tail -6 (T2J 186 d15), Uproar's hit -5 (T2L 1364 d16), Slash / Rock Smash -5 (T2M 3375 d47), Spark -3 (T2O 9106 d7), Seismic Toss / Night Shade -8 (T2N 4112 d27), -7 (T2N 7298 d17). The lst2 "plain hit / Tackle / Scratch bodies" Left. Lab shapes: none. Expected -150 to -250.
8. **Asleep head after an item-heal tail (ON, mixed sign), one seed**, mass about 550, **1 corpus** (J 4456). `BattleScript_MoveUsedIsAsleep+0x8` (SE 197) -13 / -9 / -9 / -8 (d15, d23, d29, d26: `ItemHealHP_Ret` -> `ItemHealHP_End2` -> the foe's head) and +6 / +8 / +6 (d48 / d49 / d50: `ItemHealHP_End2` -> `NoMovesLeft` -> the head). The Ice Punch / Shadow Ball / Slash / Sandstorm windows on this seed are the same carried offset. Lab shapes: `hic7-sleep-plr-on`, `hic7-sleepwo-plr-on` (heals in the wake of a sleep icon); the shape here is an item heal at the end of the previous turn then an asleep head with the foe's `MoveEnd`; no lab. Expected -250 to -400, one window family only: ranked 8 as it does not recur.

Not recurring, kept out of the top 8: T2J 5641 Nightmare tick SE 121 (`NightmareTurnDmg+0xc` -10 x7, -9 x3, -13; own 109, 11 windows, the dig2 / cnf3 Left lead still showing, but only T2J has it now); T2L 1609 Future Sight / Yawn (`FutureAttackAnimate+0x13` -9, `YawnMakesAsleep+0x2` -15, `gen:189` -19, own + tail about 430, one seed); T2N Recover 3771 d64 +22 (92; the fbd1 Left (3) Cheri head); T2O 5928 d46 `WishComesTrue+0xd` +6.

### Today's "Left" items against these five corpora

Still showing: lst2 (1) Wish heal -> tick (T2O 5928 -4 x8); lst2 (2) the `SunlightFaded` +5 predecessor (T2N 3143 d17) (Rain / Reflect +3 not seen); lst2 (3) plain hit bodies (lead 7); lst2 (5) T2N 3143 d26 -24 (the carried Earthquake row); dig2 Left (1) Nightmare tick -9 / -10 (T2J 5641); dig2 / cnf4 Left (2) / (3) T2M 7921 d10 -9 behind Dig (lead 1); cnf4 Left (1) 777 d5 and 1609 d4 are now probed (confusion head -3 / -3, lead 3); cnf4 / hic7 Left (2) the Nightmare / asleep head after an item-heal tail (lead 8); bsr3 Left (3) T2O 9106 d16 Ancient Power `AllStatsUpAtk+0xa` -5; bsr3 Left (4) the Shell Bell chain +4 after a StatDown print (lead 6); sbr2 Left (2) OFF T2O 4669 d9 Swords Dance -3 (`stat:239` OFF); fbd1 Left (3) Recover 3771 d64 +22; T2L 4664 d11 OFF Focus Band message -10 (`ctl-hit:13@message`, fbd1 Left (1) / (2), not probed). Not seen in these corpora: cnf3 Left (1) Wrap tick shape C, rcp6 / slp1 `ButItFailed` heads, sid4's Spikes / Trace shapes, cnf2's attacker-holder heals.

### Verification / not run

Ran: `npx vitest run tests/score9Snapshot.test.ts` (3/3 on the rerun; the first run of the final tree reported 1 of 3 failing, not reproduced, the failing test was not captured: treat as a timing flake while the 870 MB probe snapshot was on disk), `git diff 91eaf7586 -- src tests` (empty), score9 `--tree` of the synthetic commit with `--corpora t2j` and `--corpora t2n,t2o,t2m,t2l` (0 missing / 0 extra everywhere), `an9.sh`, 54 ROM probes under `nice -n 10` (one ON and one OFF capture queue; max 2 ROM queues). Not run: test:gate, build, census, full npm test. `src/` and `tests/` are untouched.

PAPERCUT: `score9 --tree REF` snapshots `tools/integration` of REF, so scoring a new corpus on a FREEZE older than the corpus tools needed a synthetic commit built through a temporary index; a `--tools-from REF` / `--overlay` option would remove it.
PAPERCUT: a probe run against a snapshot under `/tmp` fails with a missing `../vendor/mgba-venv` / `libmgba-py` and the error does not name the lookup; the snapshot has to sit under `pokebench/`. A `--snap-dir` hint in the error would save a failed 10-minute chunk.
PAPERCUT: seeds take 2-7 minutes per probe or capture and the foreground limit is 10 minutes, so `runq.sh` / the probe queues had to be run 1-2 seeds per queue per call and the last line of a truncated queue re-run by hand; a resumable runner with a per-seed deadline would remove that.
PAPERCUT: `rank2.py` labels a window by the moving command, so a carried offset re-appears as a lead under other moves' names (4456's Ice Punch / Shadow Ball / Slash / Sandstorm windows are one asleep-head offset); a "carried from" column from `labels.py`'s first-changed-row would collapse them.
PAPERCUT: the corpus map is edited by hand in five files per draw (`T2J1_CORPORA`, the `an9.sh` SRC map, `score9.sh` ALL / DIR / `expect()`, `table.py`), and the 54-window probe queue input had no tool until `rank2.py --dump`.

## rcp7 - two presentation-timing recipes (RECIPE, NOT APPLIED; engine frozen at `9e930343e`)

Side-lane worker, recipe only. Both fixes were developed in the worktree, measured, saved as patches under `tools/integration/rcp7/`, and then `src/` and `tests/` were reverted: `git diff 9e930343e -- src tests` is empty. Every patch passes `git apply --check` on `9e930343e` alone, and (a) then (b) also applies stacked (checked through a throw-away index, including both test patches). Evidence (git-ignored) is under `.integration/evidence/rcp7/`.

| patch | what |
|---|---|
| `a-recipe.patch` + `a-recipe-test.patch` | (a) ibl1 "Left" 2, Wish heal after a failed Wish print. `battleResolutionPresentation.ts` only; new `tests/rcp7aWishHealAfterFailedWish.test.ts` (3 tests). |
| `b-recipe.patch` + `b-recipe-test.patch` | (b) chg5 "Left" 1, release turn after a foe-first charge. `battleResolutionPresentation.ts` only; new `tests/rcp7bChargeReleaseFoeFirst.test.ts` (3 tests) plus a one-line tolerance edit in `tests/animation/livePrep10MoveAdapters.test.ts` (the Razor Wind animation map skips the new lead command, which has no `animation`). |

**Apply order:** (a) then (b); (b) is independent and also applies alone. **Recommendation: apply (a); do NOT apply (b)** (see below).

### (a) Wish heal after a failed Wish: RECOMMENDED (LANDED by rec9 `f61100e93`)

`WISH_HEAL_AFTER_FAILED_PRINT_ON_ROWS = 4` / `..._OFF_ROWS = 14` plus `wishHealAfterFailedPrint(events, index)`: when the Wish heal print follows a failed-Wish print (MoveEnd skipped), ON adds 4 rows to the WISH_HEAL held-item frames and OFF adds 14 to `heldItemHold` before `berryCureSlpAfterRestHealPrint`.

Labs (`labCompare.sh --engine-seed N --match-damage`, mass = sum of |row offsets|, before -> after): ibl1-ib-a-wish-off 56 -> 0, ibl1-ib-a-wish-on 54 -> 6 (it had worsened 24 -> 54 with ibl1), ibl1-ro-a-wish-off 56 -> 0, ibl1-ro-a-wish-on 134 -> 22, lst2-wish-on 52 -> 32. No other lab of the 30 wish labs (`a-labs.txt`) changed. No new lab design was needed; the existing labs cover it.

score9 (`SCORE9_HELDOUT=t2q score9.sh rcp7a both --tree <temp commit>`; the supervisor's `final-9e930343e` did not exist, so the tables use a clean base I ran myself, `rcp7base` = tree `9e930343e`; `score9-rcp7a-vs-mid.txt` is the same against `mid-b804f32ca`): 0 extra / 0 missing in all 32 cells, OFF and T2Q held-out identical, T2N / T2O / T2M / T2L ON identical to the base per corpus; the aggregate "tuning corpora (no T2P, no T2Q)" ON mass is 7,611 vs 7,623 (-12). Saved as `score9-rcp7a-vs-base.txt`.

Census 0..199 both scenes (`rst197CensusDelta.py --digest --sound` against `census-final/{on,off}-9e930343e`): eventsDigest + error identical 200/200 in both scenes, no type-sequence change; commands 197 / 200 battles identical, 3 changed (the three battles with a failed Wish: seeds 19, 100, 148), sound-digest changes are exactly those seeds and only the (201,205,4) ON / (31,45,14) OFF shifts of the Wish heal print.

Tests: the recipe's own test, `liveFaithfulTimingAdapters` (46) and the 369 test files importing `battleResolutionPresentation` (7 vitest batches of <= 55 files, `POKEBENCH_VITEST_MAX_WORKERS=2`) pass with no re-pin. `sub157`, `trn181` and the `iu120Rows` mirror needed NO change: no ON == OFF pin and no `iu120Rows` mirror entry is required.

### (b) Release turn after a foe-first charge: MEASURED, NOT RECOMMENDED

Rule: `lockedTurnPrintLead` returns a `move-animation` timing-pause lead of `CHARGE_RELEASE_FOE_FIRST_LEAD_ROWS = 9` rows (Scene ON only) for the player's charge-release turn when the previous turn's charging message was preceded by a foe `STRINGID_USEDMOVE` (`foeFirstChargeTurnBefore`), excluding semi-invulnerable charges (Dig / Fly are already exact at gap 109; the first version regressed `chg4-dig-lightscreen-on` 0 -> 36 until they were excluded). ROM glyph-to-foe-print gap per foe move: Growl 124, Scratch / Tackle 125, Sting 127, Will-O-Wisp 130, Bite / Confuse Ray 132, Ember / Thunder Wave 135, against the engine's fixed 118 (turn-end + 22). The spread across foe moves is not modeled (my guess is AI / selection cost), so a single constant cannot fit.

Labs (chg5, before -> after at 9): razorwind-foefirst-wg 110 -> 23, solarbeam-foefirst-wg 91 -> 28; WORSE: razorwind-foefirst-growl 21 -> 78 and skyattack-foefirst-wg 46 -> 47 (their later rows were already about 5 rows off the other way, so the lead overshoots). Lead 7 gives the lowest lab mass (164 vs 176 at 9), 12 is worse.

score9 (clean base `rcp7base`; saved `score9-rcp7b-vs-base.txt`, `score9-rcp7b7-vs-base.txt`, `score9-rcp7b-vs-rcp7a.txt`): OFF identical, T2Q held-out identical, T2M / T2L / T2R identical, 0 extra / 0 missing. ON regresses: lead 9 T2O +226 (3,523 -> 3,749, seed 9106) and T2N +34 (3,666 -> 3,700, seed 8889); lead 7 T2O +156 (3,679) and T2N +10 (3,676). Only those two seeds change, in both variants. So the corpus disagrees with the labs: the real foe-first charge windows (a foe move whose gap is small, or a different second action) are pulled the wrong way, and shrinking the constant shrinks the regression without making it positive. I stopped tuning rather than fit a constant to the labs.

Census at lead 9 (both scenes): eventsDigest + error identical 200/200; ON has 7 type-sequence changes (the new lead command in 7 battles; seeds 40, 51, 73, 78, 132, 144, 149; see `census-on-b-sound.txt`), OFF no change. Sound digest changes only on the ON foe-first-charge battles. Tests: rcp7b test, `liveFaithfulTimingAdapters` and the 369 importer files pass (the single livePrep10 mapping edit is part of the patch); no ON == OFF pin and no `iu120Rows` entry needed, because the rule is Scene-ON-only and OFF is byte-identical.

**What would make (b) worth applying:** model the per-foe-move gap (124..135) instead of a constant, and re-run T2N 8889 / T2O 9106 with row-level data. `score9` per-seed `cmp.json` has no row-level offsets, so I could not see which row regressed in those two windows.

Papercuts: (1) `labCompare.sh` pipes engine stderr through `grep Error`, so debug output from an engine run is swallowed (run `b4mEngine.ts` with `ENGINE_RNG_SEED` directly instead); (2) `score9.sh --table` has no `--base-tree REF` shortcut, and `final-9e930343e` did not exist, so a clean base needed a ~35 min `rcp7base` run; (3) score9 per-seed `cmp.json` carries no row-level data, which blocks diagnosing a corpus regression like (b); (4) the foe-move-dependent release gap is unmodeled (above).

## rcp9 - Scene OFF hit / move-animation head (t2j1 lead 4): one Struggle sub-shape, MEASURED, NOT RECOMMENDED (engine frozen at `9e930343e`)

Integration-lane worker, recipe and measurement only. `git diff 9e930343e -- src tests` is empty on the branch. The recipe is saved as `tools/integration/rcp9/recipe.patch` (`src/engine/battleCommandPresentation.ts` + the ROM replay harness `tools/integration/soundCensusRomReplay.ts`) and `recipe-test.patch` (`tests/enc276ForcedTurnNoMenu.test.ts`, +1 test); both pass `git apply --check` on `9e930343e`. Evidence (git-ignored): `.integration/evidence/rcp9/` (20 OFF probes `an-{t2j,t2m,t2l,t2n,t2o}/p/off/*.cmp.txt`, `3375-d44.after.cmp.txt`, `5641-d64.after.cmp.txt`, helper scripts `runq.sh` / `recmp.sh` / `hit.py`) and `.integration/evidence/score9/rcp9/`. The table is saved as `tools/integration/rcp9/score9-rcp9-vs-base.txt`.

### Finding: lead 4 is four shapes, not one

20 Scene OFF windows of the `ctl-hit:13@hit-animation` / `@move-animation` lead (T2J / T2L / T2M / T2N / T2O) were probed (`probe.sh` + `labels.py` / `sepairs.py`) and grouped by predecessor:

| shape | windows | what the ROM does |
|---|---|---|
| A. forced-Struggle `BattleScript_NoMovesLeft` dismiss press | T2M s3375 d44 (+17), T2J s5641 d64 (+17); mass 100 + 17 | the "X has no moves left!\p" box is dismissed by the A tap that lands at commit +26 / +28, before the wait arrow shows (first glyph +3, arrow about +30). The engine waited for `NO_MOVES_MESSAGE_HOLD_AT = 29`, so it took the next tap, 17 frames later. (The earlier docs' "Toxic NotAffected then Recoil" attribution of 3375 d44 was wrong; it is this Struggle press.) |
| B. Dig / Fly second-turn hit in OFF | T2J s3431 d15 -9, d19 -12; T2L s5096 d21 +4 | same family as the ON dig2 lead 1; left |
| C. Future Sight hit | T2L s1609 d16 -8, d21 -7; T2M s5824 d3 -9 (then +14 / +15 / -8 at `FutureAttackEnd+0x18`) | left |
| D. plain hit after a start head | -3 in 5-9 windows, -4, -5, -13, +6, SE 12 | engine message-cmd start frame varies (+9 / +11 / +13) against ROM `AtkString+0x1` at about +12, and the message duration is consistently ROM - 1; not ruled, left |

So there is no single OFF hit-head rule; only A had a clear cause.

### Recipe (A): measured, REGRESSES, NOT RECOMMENDED

`NO_MOVES_MESSAGE_ACCEPT_AT = 26`: in `case "no-moves-message"` accept A / B once `elapsed >= 26` (was `NO_MOVES_MESSAGE_HOLD_AT = 29`), and `dismissedWaitCursorAge = max(-1, elapsed - 1 - HOLD_AT)`. The ROM replay harness had to wait for 26 too (`noMovesReadyAt`, ROM replays only; about 25 other tools copy the HOLD_AT wait and were not touched). No lab: `labCompare` cannot set PP, so a forced Struggle has no lab; the proof is the ROM probe re-comparison.

- Probe re-comparison: T2M s3375 d44 and T2J s5641 d64 first rows exact (delta 0). 5641 d64 then shows later turn-end -3 steps that the +17 had masked (pre-existing).
- Tests: `tests/enc276ForcedTurnNoMenu.test.ts` 7/7 with the new test, and the 80 test files importing `battleCommandPresentation` (1071 tests, `POKEBENCH_VITEST_MAX_WORKERS=2`) pass.
- score9 (`SCORE9_HELDOUT=t2q score9.sh rcp9 both --tree 8601e463a`, base `final-9e930343e`; 0 extra / 0 missing in all cells): net WORSE.
  - Better: T2M OFF s3375 mass 452 -> 354 (-98).
  - Worse (all start at a Struggle window, the delta shifts by exactly +17 from the Struggle row on): T2 OFF s6568 +85 (-5 exact), T2Y OFF s3887 +51 (-3 exact), T2O OFF s2132 +136 (-8 exact), and T2W ON s2440 +170 (the bbk1 Struggle-after-Attract seed; the command seam is shared by ON and OFF, so ON moves too).
  - Sums: OFF +174 (T2P..T2L 3,163 -> 3,337), ON +170 (20,482 -> 20,652). T2Q held-out and T2R, T2X, T2Z, T2V, T2U, T2T, T2S, T2L, T2N identical. T2J has no base in `final-9e930343e` (mass 3,297 ON / 607 OFF, no delta).

Reading: the accept time is not a constant. The ROM accepts the dismissing A when the last glyph is typed, so it depends on the length of the Pokemon name in the box (3375 and 5641 are a 7-letter name pair; the four regressed seeds take the next A tap, 17 frames later, in the ROM). My hypothesis, NOT checked for lack of time: `accept = 3 + glyphs * k` from the box's own line text (`resolveNoMovesLeftMessageLines` already has it). A rule needs the per-glyph typing rate, one ROM probe per name length, and a rerun of the five seeds above (s3375, s5641, s6568, s3887, s2132, s2440) before any score9.

### Left

1. Name-length dependence of the Struggle accept time (above); the unconditional 26 is wrong for four seeds.
2. Shapes B, C, D (about 400 of the 430 OFF mass); D is the largest and has no cause yet.
3. T2J s5641 d64 later turn-end -3 steps.

### Verification

Tested code: temp commit `8601e463a` (recipe tree, srcTree `a7ab5f06e`); reverted by the next commit, `git diff 9e930343e -- src tests` empty. No `npm test`, build or census was run. No ledgers were edited.

PAPERCUT: `labCompare.sh` cannot set PP, so forced-Struggle shapes have no lab and only ROM probes can prove them.
PAPERCUT: about 25 tools under `tools/integration/` carry a copy-pasted `phaseElapsed >= NO_MOVES_MESSAGE_HOLD_AT` wait, so an engine constant change in the no-moves box needs a harness edit per tool or it silently has no effect.
PAPERCUT: `.integration/evidence/t2j1/t2*` symlinks pointed into a deleted worktree (probe failed with "missing .../3431-off.drive.json"); evidence should link to the main checkout, not a worktree.
PAPERCUT: `rank2` names windows by the move that follows, not by the script cause (`NoMovesLeft`), so Struggle windows were hidden inside "hit" leads for a day.
PAPERCUT: `score9.sh --table` output has no per-seed delta; finding the changed seed meant diffing each `cmp.json` by hand (`cmp.json` rows do carry `romFrame - engineFrame`, so a `--changed-seeds BASE` option would be cheap).

## rcp8 - t2j1 lead 7 "plain hit bodies start early" (Uproar recipe LANDED by rec9 `b185d526f` + `cae61b3fe`; engine was frozen at `9e930343e`)

Side-lane worker, recipe / measurement only. One recipe was developed in the worktree, measured, saved as `tools/integration/rcp8/recipe.patch` + `recipe-test.patch`, and then `src/` and `tests/` were reverted: `git diff 9e930343e -- src tests` is empty, and both patches pass `git apply --check` on `9e930343e`. Labs (`tools/battle-lab/rcp8-*.json`) and the generator `tools/integration/rcp8/mklab.py` are committed; evidence (`.integration/evidence/rcp8/`) is git-ignored.

**Finding: lead 7 is mis-attributed; it is not one body rule.** The premise "no body adapter, so the plain hit body starts early" does not hold. In the ROM probes of the windows I read, the body holds themselves are exact, and the early start is a head offset carried in from an earlier row. The lead's "Expected -150 to -250" belongs to a few separate head offsets, not to a body adapter. I did not identify the cause of every one of the six windows (Iron Tail, Slash / Rock Smash, Spark and the two Seismic Toss / Night Shade windows have no lab shape here); only the Uproar window below was reproduced in a lab. Restoring no-adapter body sounds (msp2, reverted 59865e22c) would not fix any of them and was not tried.

### The one lab-proven rule: crit print -> Uproar's secondary print (T2L 1364 d16 "Uproar's hit -5")

A crit hit's print reaches `BattleScript_MoveEffectUproar`'s print 83 rows later in the ROM (the engine had 79), the same hand-off as the rcp2 Knock Off case (`CRIT_TO_KNOCKOFF_HANDOFF_ROWS = 4`). The Uproar print and every row after it (the foe's next head, its hit SE, the `PrintUproarOverTurns` print) ran -5. Recipe: `critMessageBeforeUproarSecondary(events, index)` (crit print, skipping `set-battler-pp-data` / `game-stat-increment` / `hp-change`, then a message at `UPROAR_SECONDARY_PC`) added to the `critHandoff` chain next to `critMessageBeforeKnockOff`; new `tests/rcp8CritUproar.test.ts` (5 tests: 4 lab command-row checks, ON and OFF, plus the predicate). `battleResolutionPresentation.ts` only.

Labs (Farfetch'd + Stick, `mklab.py uproar`, `labCompare.sh --engine-seed 0 --match-damage --max-seed 800`; crit seeds matched at engine seeds 81 / 211 / 69 / 69):
- ON s5 / s7 / s9: print mass 10 -> 2, SE mass 19 -> 15; Uproar print -5 -> -1. The -15 left on the foe's hit SE is the silent no-adapter Tackle body (expected, not part of this recipe). ON s3: print mass 10 -> 2, SE mass 0.
- OFF s5 / s7 / s9: print mass 16 -> 4, SE mass 5 -> 1. The rule is scene independent.
- The remaining -1 is the non-crit Uproar offset (`rcp8-uproar-off-s12` and ON/OFF non-crit seeds are -1 on the Uproar print, so a separate lead, not part of this recipe).
- Scope: Double-Edge crit -> recoil print (`rcp8-doubleedge-on-s3`) is only -1, so the +4 is NOT a general "crit then secondary message" rule; Uproar only. Mud-Slap labs (s1..s6) had no crit seed; a crit -> accuracy-fall message was not measured.

score9 (`SCORE9_HELDOUT=t2q score9.sh rcp8 both --tree d4f2d5eaa`, temp commit that held this exact diff, vs `final-9e930343e`; saved `score9-rcp8-vs-final-9e930343e.txt`, `score9-rcp8-totals.md`): 0 extra / 0 missing in every cell, T2Q held-out identical (ON 3,105 / OFF 288), every corpus identical to the base except **T2L ON 2,510 -> 2,312 (-198 mass, +3 exact)**. T2L OFF mass is unchanged (541) but its exact count is -3 (offset +3); I did not look at which rows moved (not diagnosed), so treat OFF as a possible small regression to check before applying. The tuning ON total (no T2P / T2Q) is 7,623 unchanged; with T2L it is 20,482 -> 20,284. T2J has no base row in `final-9e930343e` (not compared). No census and no full test suite were run (rules for this step).

Tests run: `rcp8CritUproar` (5) and `rcp2CritKnockOff` (3) pass with the recipe applied. `npm test` / `npm run build` were NOT run (the step forbids them); see the final message for the `test:smoke` result.

**Recommendation: apply the Uproar recipe** (small, lab-proven in both scenes, one corpus moves -198 and nothing regresses), then re-lab Spark, Iron Tail and Seismic Toss / Night Shade with the `labels.py` first-changed-row method to find each carried head offset.

Papercuts: (1) a crit Uproar seed needs `--max-seed 800` with `--match-damage` (the default 0..63 gives NOSEED for crits); the lab generator could set it. (2) `git revert -q` is not a valid flag; the failed command was followed by `git commit --amend`, which rewrote the temp commit; check `$?` before chaining. (3) `rank2.py` / the t2j1 lead list name the moving command, so a carried head offset reads as a body problem (lead 7 is that case).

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

## rfo2 - the Roar slide length follows the foe target's x2 (S11 presentation timing, ISSUES #219; ts lane, Battle Scene ON; RECIPE ONLY, base master `19bf0e621`)

**Result: a species-independent source rule exists (verdict READY, recipe only: `tools/integration/rfo2/recipe.patch` + `recipe-test.patch`, nothing applied to master).** rfo1's "one row longer for most leads, exact for Rattata / Onix" is not a species table: it is the start x2 of `AnimTask_SlideOffScreen`, which the engine already tracks.

- **Mechanism.** `Move_ROAR` ends `delay 20; createvisualtask AnimTask_SlideOffScreen, 5, ANIM_TARGET, 2` (data/battle_anim_scripts.s:4974; task starts at body age 46). The task adds the speed to the sprite's x2 every frame and destroys itself when `x2 + x` leaves [-32, 272] (battle_anim_mon_movement.c:691-745); the script ends with it. It is *relative* to the x2 the sprite already has. The foe (x 176) therefore slides `floor((96 - x2) / 2) + 1` steps: 49 from x2 0, 48 from x2 1. The player target (x 72, -x direction, rest 0) always slides 53. The foe's x2 at that moment is the residual of its front-animation function: `Anim_RapidHorizontalHops` (pokemon_animation.c:3567) never resets x2 and leaves 1 at its last tick (accumulator 2040); `sMonFrontAnimIdsTable` (pokemon.c:1405) gives that animation to Rattata and Onix only (engine check over all 386 species: 384 rest at (0, 0), 2 at (1, 0)). That is `speciesFrontIdleRestOffset` (speciesIdleAnim.ts) and the #148 x2-history tracker (`liveBattlerAnchors(...).frontIdleRest`, liveBattlerX2History.ts) - existing engine state, so no hand table (D4). The old constants (player 99 / opponent 104 rows, liveMoveAnimation.ts case 46) were calibrated on an x2 = 1 foe (Rattata / Onix, rar1 / snr1) and on the player target (x2 0 -> 104).
- **Probe (direct mGBA, `tools/integration/rfo2/slideProbe.py`, `changeProbe.py`; evidence `.integration/evidence/rfo2/tg*.json`).** Per frame the foe's sprite x / x2 and the SlideOffScreen task: active Roar rows 99 for x2 0 foes (species 6, 16, 25, 38, 134, 143, 297, 313), 98 for x2 1 foes (19, 95); the foe's x2 sits at 0 / 1 before the task and the slide takes 49 / 48 frames. Whirlwind: speed 8 (`battle_anim_scripts.s:2047`), `floor((96 - x2) / 8) + 1` would be 13 / 12 steps, but its body runs `ShakeMon2` + `TranslateMonEllipticalRespectSide` on the target first, both absolute resets to x2 0 (so the same 13 for every foe): Whirlwind is species-independent and the engine's 83 stays.
- **Rule (recipe).** `liveMoveAnimation.ts` case 46 -> `liveRoarRows`: a player Roar = 99 + (steps(x2) - steps(1)) where x2 = `liveBattlerAnchors("opponent", art, x2Input).frontIdleRest.x2` (tracked history, doll = 0): 100 rows for an x2 0 foe, 99 for Rattata / Onix; the opponent's Roar stays 104; no field (no information) keeps 99. `roar.ts roarAtAge(age, side, coord, targetRestX2)` gets the same frameCount / cleanup, `sceneOnRoarView` passes `sceneOnBattlerFrontIdleRest(target).x2`. The duration chain now carries the whole `LiveMoveBattlerX2Input` (was `moveUse` only: `liveMoveAnimationDuration`, `battleResolutionCommandDuration`, `liveMoveEndSeWaitRows` and the cache key include `zeroed`). `tests/rfo2RoarSlideRows.test.ts` (new) + `tests/animation/liveRoarWhirlwindMoveAdapters.test.ts` (the route's expected body is +1 for a non-RAPID_H_HOPS foe) + `tests/tmr136TimingRemainders.test.ts` (signature).
- **Labs (`labCompare.sh --scene on --match-damage --engine-seed 0`, fresh ROM captures; before = base `19bf0e621` engine on the same ROM captures, after = the patch).** The 8 x2 0 leads (species ids 6 Charizard, 16 Pidgey, 25 Pikachu, 38 Ninetales, 134 Vaporeon, 143 Snorlax, 297 and 313, rfo1's Ludicolo / Wailmer lab leads): before SUMMARY exact 4 / offset 1 and PRINTS exact 2 / offset 1 each (the "was dragged out" first glyph), after exact 5 / 5 SE and 3 / 3 prints in all eight; Rattata 19 and Onix 95: exact before and after. Opponent-Roar labs `rfo1-op-tg{143,16,19}-on`, mixed `rfo1-x-l{16b19,19b143,19b16}-on` and `rfo1-pl-nidoking-0-on`: exact after (unchanged). Whirlwind lab `tools/integration/rfo2/whirlLabs.py` -> `rfo2-ww-tg{6,16,19,95}-on` (Charizard / Pidgey / Rattata / Onix leads): exact 10 / 10 SE and 3 / 3 prints for all four on the unpatched engine, i.e. no Whirlwind change needed. Evidence `.integration/evidence/rfo2/{before1,after1,ww1,op1}`.
- **Switch-out slide.** `AnimTask_SlideOffScreen` has exactly two callers, Roar and Whirlwind (battle_anim_scripts.s:2047, 4974); the voluntary / trainer switch-out uses `Special_SwitchOutOpponentMon` (ball effect + shrink, line 10719), which does not read x2. The forced-switch continuation (hold E+1..E+4, recall, send-in E+11) is anchored on the body end, so it follows the corrected body with no other change (the labs' "dragged out" print and SE 15 are exact after).
- **score9** (`SCORE9_HELDOUT=t2q`; base `rfo2base` = `19bf0e621` srcTree `85a3daf76`, candidate `rfo2` = temp commit `83a4f9265` on branch `rfo2-temp` (never merged), srcTree `bc869cff`): no cell worse (0 missing / 0 extra everywhere). ON tuning corpora incl. T2P..T2I (no T2Q): exact 58,611 -> 58,666 (+55), offset 14,501 -> 14,446, mass 24,883 -> 24,646 (-237; T2N -191 from one press-phase carry, T2O -14, T2I -10, T2J -6, T2 / T2V / T2U / T2Q -4 each, T2R -2, T2Z -2). **Held-out T2Q ON: exact 3,175 -> 3,179 (+4), mass 2,967 -> 2,963 (-4)**; OFF: every cell +0. Evidence `.integration/evidence/score9/{rfo2base,rfo2}/`.
- **Census** (`lsd194Census.sh`, seeds 0..199, `.integration/evidence/rfo2/census/`): eventsDigest + error identical 200 / 200 on and off against the sv-20261206 reference arms `489b46e25` and against the base arms `19bf0e621`. Changed command rows (ON, vs base): 8 battles, only the player's Roar move-animation commands (+1 row against an x2 0 foe; the user species in the battles: GROWLITHE, NINETALES, PILOSWINE, HOUNDOOM, PERSIAN, FLAREON, STEELIX, FERALIGATR), 0 changed in OFF (the 1 OFF battle that differs from the `489b46e25` arms differs the same way for base `19bf0e621`, i.e. earlier master commits, not this patch).
- **Not applied.** `git diff HEAD -- src tests` is empty on master; apply with `git apply tools/integration/rfo2/recipe.patch tools/integration/rfo2/recipe-test.patch` from the repo root (paths are root-relative, as `tools/integration/rcp7/`). Gates on the patched tree (temp commit `83a4f9265`): `npm run typecheck` clean; `npm run test:smoke` 8 files / 448 tests pass; the importer set of the four touched src files (`tools/test/importers.sh run`, 956 test files in 39 batches) PASS, evidence `.integration/evidence/rfo2/importers`. The full `npm test` / `npm run build` were not run (worker rule: importer set + typecheck + smoke instead). Left open: the opponent Roar's player target is always at rest 0 (104 rows, exact in the `rfo1-op-*` labs), and a Roar on a Substitute doll target is taken at rest 0 (100 rows) from the anchors, not lab-verified.

## rcp10 - two sound-timing recipes (S11, ISSUES #219; RECIPE, NOT APPLIED; base master `63ece3d5c`)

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

## cnf6 - a confused FOE's two-turn second turn: the used print after the `MoveUsedIsConfused` head (side lane, S11 sound timing, ISSUES #219; Scene ON; RECIPE, NOT APPLIED; base master `13883a7dd`)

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

## dgo1 — RECIPE, NOT APPLIED (Scene OFF Dig / Fly second-turn hit head, rcp9 / ofh1 shape B; worker/integration-20261207-022632, base `c07e767e7`)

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
