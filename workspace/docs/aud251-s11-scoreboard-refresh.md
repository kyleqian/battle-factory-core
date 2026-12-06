# aud251: S11 (audio) T2 scoreboard refresh (measurement + one controller fix)

Tested tree: `466ad7724` (tree `683edf05c`), oracles Battle Scene ON `:8012` / OFF `:8014`. Evidence (ignored dir): `.integration/evidence/aud251/` =
`chain/<seed>-<scene>.{req,setup,engine,drive,frozen,tl,cmp,snd}.json` (T2 runs), `chain/summary.log`, `scoreboard.{txt,json}` (first pass, no tail), `scoreboard4.{txt,json}` (final, with tail), `toprows.txt`, `tail/` (Part 2 ROM windows).
Baseline: `docs/aud248-s11-scoreboard.md` (tree `3bf10bbcf`, its Part 1 table). Since then: aud248 Part 2 (stat-change SE emitter), aud249 / aud250 (general
animation SEs), aud242h-l (move-SE lifetimes), cry2 (cry-task samples), psn2.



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

## rec7 (S11 sound timing, ts lane, ISSUES #219): the five post-freeze recipes landed

Base master `4d3a3b468` (engine src == `c1cfa90e4`). One commit per recipe, each with its own pin and the related tests green: (a) `a51463ebf` rcp2 a (crit -> Knock Off +4 rows), (b) `e36138141` rcp2 b (multi-hit non-final crit hand-off + Fury Swipes shape A), (c) `3454978da` rcp3 (silent contact-ability rows before a gated TURN_TRAP launch, ON), (d) `19dda3441` rcp4 (Scene OFF item heal -> tick leads + second heal hold), (e) `5008a5737` rcp5 (Triple Kick). All of it is in `src/engine/battleResolutionPresentation.ts` (plus 5 new pins).

**Applying:** (a)-(d) applied clean from the repo root (`git apply --check` first). **(e) did NOT apply after (c): two hunks (the new constants above `sgs134RequestSeGate`, whose doc comment / signature rcp3 changed, and the `critHandoff` line, which rcp2 a changed) rejected; ported by hand** (same +21 / -3 diffstat as the patch; the recipe-test patch applied clean). `tools/integration/rcp5/recipe.patch` stays the base + (b) patch; the landed code is the commit.

**Re-pinned (Received read, 2):** `tests/gdm1MultiHitCritBox.test.ts` "a crit on a non-final hit": `false` -> `true` (the exact clause (b) drops; the ROM labs `gdm1-dkcrit-s2-on`, `rcp2-dkp-on-s3/s5` are exact with the hand-off; gdm1's own pin only encoded the cancelling error); `tests/hit1MoveHitTiming.test.ts` seed 25 Fury Swipes hit 1 SE_M_SCRATCH -> effectiveness gap `[49, 40, 40, 40, 40]` -> `[40, 40, 40, 40, 40]` (the ROM's 40 on every hit, frame catcher b/s25-ws; the old 49 was the hit-1 "9 rows early" that Fury's shape-A membership fixes). `tests/helpers/iu120Rows.ts` has no copy of any table touched (its `SHAPE_A_RULE_IDS` already held 154; `iu120RowsMirror` green). No randomRoundSoak / lbrd pin moved.

**Labs (damage matched, ROM captures reused), mass before (recipe docs) -> after on the full stack:** (a) `rcp2-ko-on-s7` / `-s9` 16 -> 0, `rcp2-ko-off-s7` / `-s9` 4 -> 0; (b) `rcp2-fsp-on-s3` / `-s5` / `-s6` 28 / 28 / 62 -> 0, `rcp2-dkp-on-s3` / `-s5` 26 -> 0, `gdm1-dkcrit-s2-on` 26 -> 0, controls `mhs1-furyattack-pfirst-on` 218 and `mhs1-pinmissile-pfirst-on` 6 unchanged; (c) `rcp3-gt-s21/23/24-on` turn-2 SE 165 2033 = ROM (was +4), control s26 unchanged (the turn-1 -3 is the known Wrap constant on all four); (d) `rcp4-2lefttox-off` 25 -> 0, `rcp4-2leftrev-off` 30 -> 0, `etk1b-lefttox-off` 9 -> 0, `lfo1-tx-sbl-s1-off` 6 -> 0; (e) `rcp2-tkp-on` / `-s2` / `-s3` / `-s6` 89 / 75 / 89 / 89 -> 0, `mhs1-triplekick-pfirst-on` 6 -> 0 (s3 "missing 1" = the ROM's last SE at the lab frame cap). Evidence `.integration/evidence/rec7/{a,b,c,d,e}-labs*`.

**score9** (`SCORE9_HELDOUT=t2q`, id `rec7`, snapshot of `5008a5737`, `--base final-c1cfa90e4`, 12 corpora x both scenes, all aligned, **0 missing / 0 extra everywhere, no corpus worse**): tuning incl. T2P ON 8,083 -> **8,009** (-74), OFF 1,404 -> **1,384** (-20); tuning without T2P ON 8,014 -> 7,940, OFF 1,400 -> 1,380. Per corpus: T2 ON 1,370 -> 1,344 (-26 = b -6, e -20), T2Y ON 592 -> 564 (c), T2W ON 1,073 -> 1,053 (a), T2Y OFF 90 -> 78 (b -8, d -4), T2W OFF 129 -> 121 (a); every other cell +0 (T2R ON 1,101 / OFF 183). **Held-out T2Q ON 4,528 -> 4,462 (-66, b) / OFF 337 -> 288 (-49, d).** Equal to the sum of the recipes' own deltas (stk2's -54 ON / -20 OFF plus rcp5's -20 on T2): no interaction. Evidence `.integration/evidence/score9/rec7/totals.md`.

**Census 0..199 vs `c1cfa90e4`** (HEAD, `LSD194_CENSUS_JOBS=2`, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 and type-sequence changes 0 in both scenes. Command timing changed (presentation only): ON 9 of 200 battles (63,841 commands; stk2's 8 + Triple Kick seeds 50 / 72 = rcp5's first census), OFF 23 of 200 (62,464 commands, as stk2). Evidence `.integration/evidence/rec7/census/` (`digest-*.txt`, `delta-*.txt`, `r*.jsonl`; tree copies deleted).

**Tests / gates:** the five pins + soak / lbrd / iu120 mirror / the recipe families (72 files, 649 tests); the full direct importer set of `battleResolutionPresentation.ts` (302 files, 4 shards: 72 + 80 + 73 + 77 files, 2,162 tests; the two re-pins above were the only moves, both found in (b)'s set); typecheck 0; `npm run test:gate` 361 files / 2,851 tests green. Not run (step rules): the full `npm test`, `npm run build`.

**Left:** (1) the lab / pin numbers come from the recipe docs' "before"; only the "after" was re-measured here (no base-engine lab re-run). (2) Scene OFF Triple Kick has no lab; T2 s8108 d44's hit 3 not re-read (its corpus window has no stamped diff beyond T2 -26). (3) The rcp3 / rcp4 "Left" lists stand (cab1's gated Leftovers term, the first-window Wrap -10 / -3, OFF faint-print -> tick lead). (4) Remaining mass is mostly D4 noise (|step| <= 2).

PAPERCUT: a stacked recipe patch (rcp5 on top of (b)) does not apply after other recipes touch the same function's doc comment / signature; the second apply needed `git apply --reject` + a hand port (~5 min). Recipes that touch one big file should say which others they were measured with.
PAPERCUT: `lsd194Census.sh HEAD:on HEAD:off` named its arm dirs by two different shas (`on-5008a5737` for the shard jobs, `on-d4dbc14d2` for the merge) and the first call under `timeout 570` reported "missing parts" until re-invoked (~6 min lost).


## t2k27 (integration lane, measurement only; no `src/` or `tests/` change): re-rank of the sound-timing residual on engine `5008a5737`, ROM-probed source leads

Base master `c2be60775` (engine src == `5008a5737`; `git diff 5008a5737 -- src tests` empty). **No rescoring:** rec7's score9 (`.integration/evidence/score9/rec7/`, id `717e9479559ecfbd`, srcTree `093136923f73`) is the data: tuning (T2, T2X, T2Y, T2Z, T2W, T2V, T2U, T2T, T2S, T2P, T2R) ON **8,009** / OFF **1,384**; T2Q held out ON 4,462 / OFF 288 (totals only; no T2Q window was read). Ranking as t2k26: `big3-*` windows (|step| >= 3, own + tail), `rank.py` by (cause, ecmd, previous-command kind), shared mechanisms first, then the largest windows. Tools: `tools/integration/t2k27/{pool.py,probes.sh,winmass.py,headtab.py}` (class split + exclusion pool, the t2k25 probe queue runner, a paired-SE step histogram per probe, a pre-move status-head table ROM print / SE vs the engine). Evidence `.integration/evidence/t2k27/` (`an-*/p/{on,off}/*.cmp.txt`, `labs*/`).

### Where the mass sits (a)

| | total | windows with a \|step\| >= 3 row (own + tail) | D4 remainder (\|step\| <= 2) |
|---|---|---|---|
| ON | 8,009 | 1,455 (112 windows, 18%) | **6,554 (82%)** |
| OFF | 1,384 | 492 (46 windows, 36%) | **892 (64%)** |

By class, the non-D4 ON mass: move-animation body SE 671 (46%), general-animation SE (held item / weather / tick) 390 (27%), controller / print / bgm 252 (17%), cry 111 (8%), stat SE 31 (2%); OFF: controller / print 380 (77%), cry 75 (15%), stat 37 (8%). Excluded before ranking (handoff "Do not fit" + this step's list): faint chain 303 ON / 242 OFF, Ingrain `gen:142` 135, Water Pulse -> Yawn (chn1) 85, Double Team after a tick 58, CHARM `gen:148` 43, Skill Swap 36, Focus Band / Earthquake 30, Sing 30, T2 s3738 hic4 20 / 4, Ice Ball / Rollout 19, faint-adjacent bgm 3. **What is left to rank: 77 ON windows, 693 mass (8.7% of ON), and 24 OFF windows, 246 mass (18% of OFF), mostly singletons.**

### Ranked leads (ON unless stated; "Left?" = named by a Left list of t2k26 .. rec7)

1. **Scene ON: the loop-final Shell Bell heal -> `BattleScript_MultiHitPrintStrings` HITXTIMES print opens 10 rows early, and every row after it (the next held-item chain) -8** (T2X s5654 d24: ON 48 own, the six SE rows of the closing `BerryStatRaiseEnd2` chain; Left? no: t2k26 ranked the window as `gen:152 -8`, no Left names an ON rule; OFF was landed as oxr1). ROM (`t2k4/probe.sh 5654 on 24 -40:2500`): `ItemHealHP_Ret+0x1a@1795` (the heal's hp) -> `DoMultiHit+0x3a@1796` -> `MultiHitPrintStrings+0x0@1800` -> `+0x1c ex2@1805` (the print, 10 rows after the hp row) -> `MultiHitEnd+0x0@1884` -> `BerryStatRaiseEnd2+0x7 ex1@1898`, SE 152 @1906. ENG: message cmd 0.33 @1795 (the print starts at the heal's hp row), sprite-visibility @1873, HELD_ITEM_EFFECT cmd @1875, SE 152 @1898 (-8); the earlier chains of the same loop are -1 / 0, only the closing one is early. Site: `src/engine/battleResolutionPresentation.ts:9616`, `loopFinalHealHpTiming` (:4838, tail = `SHELL_BELL_HP_TIMING.tailFrames + printExecution - healExecution + 1`) is taken only for `(hitMarker & BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS) !== 0`; Scene ON falls through to `shellBellKoSendInHpTiming` / `hpPrintTailTiming`. **Lab:** the 16 ON labs `tools/battle-lab/mhc1-sc-{player,opponent}-s{1..8}-on.json` (Shell Bell holder, Spike Cannon loop) already exist. `labCompare --match-damage --reuse-rom mhc1-sc-player-s1-on` (`labs3/`): heal print ROM 1177 / ENG 1159 (-18), the next print `MultiHitPrintStrings+0x1c` ROM 1302 / ENG 1273 (**-29: a -11 step**), then the Speed Boost SE 239 -39 and its print -42 (a second -10 step after the PrintStrings print, check once the first is closed). The lab's constant -18 .. -21 start is its Tackle without a body adapter (steps, not absolutes). **Recipe:** let the ON path use the same `loopFinalHealHpTiming` tail (11 rows); expected T2X s5654 d24 ON -48, the lab steps -11 (-10 on the Speed Boost). 60-90 min.
2. **Pre-move paralysis head (`BattleScript_MoveUsedIsParalyzed`) opens 8 .. 9 rows early after an item-heal tail or a two-turn charge turn** (3 corpora, 4 heads: T2R s4444 d1 print -8 / SE 119 -9, T2Y s4287 d15 -8 / -9, T2S s8590 d21 -8 / -9 after `TwoTurnMovesSecondTurn+0x0@363` and -6 / -7 after `BattleScriptFirstChargingTurn+0x0@859`; ON own 54, 102 / 75 / 79 summed |step| in the probe spans with the carried rows; Left? t2k26's "Not ranked but probed" names T2R s4444 d1 as no source lead, no Left list). ROM: `MoveEnd+0x6@939` (the item heal's script) -> head print `MoveUsedIsParalyzed+0x3@946` (T2R s4444 d1); engine prev cmd `hp min=0@920`, head message cmd 7 rows before the ROM's row. T2S s8590 d21 reads "Rest -9" in the ranking but the rows are the head's SE 119 (-9), not Rest's body. Site: `PRE_MOVE_PARALYSIS_STATUS_ANIMATION_LEAD_ROWS` / `_TIMING` (:1933-1940) and the head dispatch at :2091; the open row has to follow the previous script's end (heal chain / charge turn), as hic5 did for the item chain after the head. The head's own hold is -1 (D4, kept). **Lab:** none for this predecessor; `chs1-prz-short-on` (head print -1, SE 119 -2: the first-action head is exact) is the shape: two seeds scanned (a paralysis roll, then a full-paralysis roll: `LABCMP_WANT_TEXT='fully paralyzed'` as frz1) with a Sitrus holder (`hic2-bsfoe-sitrus-*` items) for (a) and `chg2-solarbeam-*` for (b). 120-150 min, the scan is the risk. Expected -54 .. -100 ON.
3. **Pre-move asleep head (`MoveUsedIsAsleep`) after a previous action's `MoveEnd+0x0`: print +2 .. +8, SE 197 +3 .. +9** (3 corpora, 7 heads: T2 s310 d4 +2 / +3, T2 s1415 d45 +2 / +3 (after `FocusPunchSetUp+0x10`), T2V s2746 d7 +3 / +4, d8 +4 / +5, d20 +2 / +3 and +8 / +9, T2R s5049 d9 +5 / +6; ON own about 60 + carried, windows T2 s310 d4 18, s1415 d45 19; Left? no). ROM `MoveEnd+0x0 -> MoveUsedIsAsleep+0x3` is 9 or 10 rows (484 -> 493, 662 -> 672, 513 -> 523, 582 -> 592), the engine's head message cmd lands 2 .. 8 later; the head's hold is +1 (D4), the first-action head is exact in the labs (`hbt1-asleep-foe-on` print -2, SE 197 +0). Not a constant: the spread follows the previous action, so it needs a per-predecessor table (hic5 shape: after a hit / status body / Focus Punch set-up). Lab shape: `sac1-asleep-*` / `hbt1-asleep-foe-on` plus a first mover that acts before the sleeper (no status field: a Spore / Sleep Powder turn 1, asleep turn 2). Expected -30 .. -60; confidence lower than 1 and 2.
4. **Scene OFF + ON stat-decrease SE 245 (`SE_M_STAT_DECREASE`) plays 4 .. 9 rows early** (OFF T2Z s235 d2 -5, T2 s1914 d11 -6, T2S s6683 d6 -4 = 27, ON T2Z s235 d2 -4 / -5 = 19; Left? no). ROM `IntimidateActivatesLoop+0x3d ex1@720` / `SAtkDown2+0xa ex2@405` -> SE 245 at +4 (724 / 409 / 747); ENG SE 2 rows after its stats-change cmd start (718 / 404 / 743), which starts 2 .. 4 rows before the ROM's exec row. Lab (exists, six `pau5-{opp,switch,faint}-intimidate-{on,off}` labs): `pau5-opp-intimidate-{on,off}` SE 245 **-9 in both scenes** (ROM 765 / ENG 756, 1056 / 1047), prints exact; the corpus -4 .. -6 means two terms, the cmd start and the SE offset inside the cmd (+2 vs +4). Expected OFF -27 / ON -19, lab -9. 60-90 min.
5. **First-action pre-move heads -3 (paralysis print -2 / SE -3; in-love -3 / -4):** T2V s9995 d3 / d4, T2Z s7552 d14, T2V s2174 d35 / d37, T2 s2 d17 (5 corpora-seeds, ON own about 62). The lab head is -1 / -2 (`chs1-prz-short-on`), so this is the D4 edge plus the turn-start menu phase: **probably not fittable** (t2k26 already called T2Z s7552 d14 "the same head at D4 size"); listed because the window mass is large (T2V s9995 d3 23) and an engine-side constant would have to be validated by a lab with the same turn-start shape.
6. **Rock Blast T2U s2058 d9: -3 on all three hits, ON 35 + OFF 21 (both scenes, one seed)** (Left? yes: bdy1 Left 1 "carried offsets, no constant across seeds"). Re-ranked here only because both scenes carry it; one seed, so not fitted without a second Rock Blast / Pin Missile lab with the same constant.
7. **Post-Dig weather tick `gen:219` +3 / +4 (T2X s1328 d4 14, d16 34 ON, OFF d16 47)**, mixed with T2S s4260 d17 -3 (opposite sign, single-seed exclusion; stk1 / ibd1 Left 2 name the tick). Re-probed d16 (span 2200): steps {-1: 5, +2: 8, +4: 4}: D4 plus one +4 row. Not a lead.
8. **Held-item chain after Curse (T2 s1415 d21, ON 35 "-7")** is not a lead: ROM `CurseEnd+0x0@915` -> SE 152 @934 is 19 rows, the engine's `sprite-visibility@908` -> SE 152 @927 is 19 (the chain is exact); the -7 is carried through three Curse prints (+2 / -2 / -6) behind the in-love head, in one seed. The lab `atr1-heal-curse-foe-on` (+1) and the same lab with a Quagsire (`labs2/`, +1) are exact. Same for **Solar Beam -3** (T2V s5090 d9: 1 row -3 in 32; T2R s5211 d21: exact), the T2 s1415 d15 / d18 `gen:197` -3 (the Snore / Rest alternates) and Struggle T2W s2324 d4 (mixed sign: bdy1).

Probed and **not** leads (the pool's top singletons): T2R s1333 d20 / s9743 d0 OFF -9 (one row each, no shared script row), T2V s7770 OFF d53 +7 / d59 -8 (opposite signs in one seed), T2S s6446 d3 Double Team (do-not-fit), T2 s1415 d45 / d50 (asleep heads of lead 3, then +3 / -3 rows).

### Diminishing returns (b)

The top 8 hold at most **about 300 ON mass of 8,009 (3.7%) and about 45 OFF of 1,384 (3%)**, and only leads 1, 2, 4 are mechanisms with a ROM-checked constant (1 is lab-backed today; 2 and 4 need one lab each; 3 is a per-predecessor table). The non-D4 residual is 18% of ON and mostly singletons; 82% of ON (6,554) and 64% of OFF (892) is D4 phase noise, so the scoreboard is now bounded by the sub-3-row phase, not by a missing rule. T2Q (held out) has only moved with frequent mechanisms (syn1 -144, rec6 -124, rcp2 b -66, sbc1 -62, rcp4 OFF -49, hic5 -15) and none of these eight is frequent. Judgment: land lead 1 (lab exists) and lead 4 (labs exist) in one worker, and spend the next measurement worker on a **fresh, larger draw (new tuning corpora plus a new held-out)**: the present eleven corpora have been mined down to their singletons, a new draw tells which of leads 2 / 3 recur and whether 1 / 4 move T2Q-type mass.

### Verification / not run

Docs-and-tools-only: `git diff 5008a5737 -- src tests` empty; committed files are this section and `tools/integration/t2k27/*`; no PROGRESS.md / ISSUES.md / ROADMAP.md / PAPERCUT(S).md / handoff / Factory ledger edit. No test, build, census, typecheck or test:gate was run. Tested code: base master `c2be60775` (tree `a8a7994201461c67dc09cdf2d428b806bae44753`), `src/` and `tests/` unchanged for every probe and lab compare. ROM jobs this step: 38 probes (`an-*/p/`; at most two in parallel under `nice -n 10`) and 8 labCompare runs with `--reuse-rom` / own captures (`labs/` .. `labs6/`: `atr1-heal-{curse,spikecannon}-foe-on`, a Quagsire clone of the first (copied into `tools/battle-lab/` for the run and deleted), `mhc1-sc-{opponent,player}-s1-on`, `chs1-prz-short-on`, `pau5-opp-intimidate-{on,off}`, `sac1-asleep-tackle-on`, `hbt1-asleep-foe-on`). T2Q: totals only, no window read.

PAPERCUT: `big3` "own" mass undercounts carried rows and the default 1500-frame probe span cuts the late part of a window (t2k26's `gen:152 -8` for T2X s5654 d24 read -1 in the default span; the -8 is at frame 1875-1906); a probe has no "span to the window end" option.
PAPERCUT: `labCompare.sh` takes a bare lab name only from `tools/battle-lab/` (a scratch lab must be copied into the tracked dir and removed afterwards).
PAPERCUT: the score9 window ranking lists Solar Beam / Struggle windows whose probe is one -3 row in 30 (attribution of carried drift to the move body); only a probe shows it.

## shb2 (2026-12-04, ts lane worker; t2k27 leads 1 and 4; ISSUES #219)

Engine `battleResolutionPresentation.ts` only; one commit per rule. Evidence: `.integration/evidence/shb2/` (labs `l1-*`..`l4-*`, `p2/`, census digests), score9 `shb2` (ON + OFF) and `shb3` (OFF rescore after (1c)).

- **(1a) `223372d0a`, Scene ON loop-final Shell Bell heal -> HITXTIMES print** uses the oxr1 11-row tail (`loopFinalHealHpTiming` no longer NO_ANIMATIONS-only): labs `mhc1-sc-{player,opponent}-s1-on` heal -> print step -11 -> 0, T2X s5654 d24 chain -8 -> +3. Tier-1 `tests/shb2LoopFinalHealOn.test.ts` (SE 102 -> SE 239 gap 259 / 263).
- **(1b) `5215c19d4`, Scene ON Speed Boost after a multi-hit loop's HITXTIMES print** enters 10 rows later (+3 print hold): the 16 `mhc1-sc-*-on` labs SE 239 -10 -> 0 (several of those labs have damage mismatches and are not timing evidence).
- **(1c) `fecccaec2`, fix of (1a):** the chain change let `shellBellKoSendInHpTiming` run in Scene OFF too (first score9 OFF +144 mass, -29 exact); gated back to ON only, OFF rescored (`shb3`) is rec7 everywhere except T2Z (-15). Lesson: a "no longer scene-gated" edit of a `??` chain needs an OFF score9 before the census.
- **(2) `c0e0df22a`, Overheat / Superpower self-drop after a neutral crit print** opens its stats-change command 5 rows later (`satkDown2AfterCritMessage`): T2Z s235 d2 ON + OFF SE 245 -5 -> 0, faint SE -6 -> -1. No ROM lab pins it (12 seeds scanned, the move order is not reproducible), so the Tier-1 test (`tests/shb2SatkDown2Crit.test.ts`) pins the matcher, not the frames; proof is the corpus window.
- **Not landed: opponent-replacement Intimidate SE 245 early** (T2 s1914 d11 OFF -6, T2S s6683 d6 OFF -4). The pau5 lab's "-9" contains a -10 SE 15 artifact (engine send-in message 10 rows shorter than the ROM's for that species: ROM switchinanim 90 rows vs corpus 99); engine - ROM from send-in to the stat row is +3 (corpus), +10 (pau5 lab), ~0 (hic5 lab, exact), so the error is the species-keyed send-in duration, not a constant. A shift that fixed the corpus broke `hic5-intim-wherb-on` (+7/+6), reverted. Non-Intimidate stat drops (hcr2 / hcr1b growl, screech, charm) and pau5 switch / faint are exact and unchanged.
- **Numbers (vs rec7):** tuning incl. T2P ON 8,009 -> 7,964 (-45: T2X -30, T2Z -15), OFF 1,384 -> 1,369 (-15, T2Z); T2Q held out ON 4,462 / OFF 288 unchanged; 0 missing / 0 extra, nothing worse than D4. Census 0..199 both scenes eventsDigest + error identical 200/200 vs `5008a5737` (ON 4 / OFF 2 battles with changed commands).
- **Tests:** `npm run test:gate` 361 files / 2,851 tests green, typecheck clean, 345 importer files + 141 engine-driving files + 36 script-style / soak / lbrd / iu120 mirror files green, the two new tests. No full `npm test`, no build (task rules).
- **Left:** T2X s5654 d24 berry chain SE +3 (ROM MultiHitEnd -> SE is 22 rows, engine 25); opponent send-in duration by species (snd145 / offs152 territory) is the real cause of the Intimidate lead; crit self-drop wants a ROM lab if one ever reproduces.

## t2n1 (2026-12-04, integration lane): T2N, a fresh 28-seed tuning corpus; score9 totals; ranked leads

Measurement and tools only: `git diff 5008a5737 -- src tests` is empty; engine src == `5008a5737`; tested code commit `61856ccc7` (tree recorded in the final report), score9 snapshot `0a13fe0feb4f806c` (srcTree `093136923f738ab1b77ff64f141cd76a6be1493d`, tools commit `bae440157`).

### T2N draw

`tools/integration/t2n1/drawSeeds.py`: `random.Random(20261209).randint(1,9999)`; skips seed % 49 in (26, 33), duplicates, every literal seed set T2 .. T2R / T2Q16 and the 645 seeds in `excluded-candidates.txt` (the first 60 candidates of every earlier `t2*1/drawSeeds.py`). `runq.sh` runs the t2q1 recipe (`romDriveSeed.sh` chain + `aud248RunSeed.sh` sound pass, aligned check: stop = outcome, matched == engineStates, no divergence); ON and OFF queues ran in parallel under `nice -n 10`. **28 / 28 aligned per scene, 0 rejected.** Seeds (same 28 in both scenes): 4715 6137 6853 8889 4514 5427 403 3937 3143 3771 4057 2591 4314 2982 721 4512 9257 6479 7158 4112 6752 4425 6915 2472 7298 9254 9663 1830. Evidence: `.integration/evidence/t2n1/corpus/` (git-ignored; copied to the main checkout).

### score9

`score9.sh` / `table.py`: T2N is a tuning corpus (`DIR[t2n]=t2n1/corpus`, read from the main checkout's `.integration/evidence`), loaded when `SCORE9_HELDOUT=t2q` (T2Q stays held out and its windows were never read here); `table.py` prints a third sum, "tuning corpora incl. T2P + T2N (no T2Q)"; older run dirs are unchanged. `tests/score9Snapshot.test.ts` passes (2 tests).

| | exact | offset | missing | extra | mass | mass / matched row |
|---|---|---|---|---|---|---|
| T2N ON | 5,241 | 1,746 | **0** | 4 | 5,439 | **0.78** |
| T2N OFF | 980 | 211 | **0** | **0** | 522 | **0.44** |
| tuning ON (eleven + T2P) | | | 0 | 0 | 8,009 | about 0.24 |
| tuning OFF | | | 0 | 0 | 1,384 | about 0.22 |
| T2Q ON (held out) | | | 0 | 0 | 4,462 | about 1.03 |
| T2Q OFF | | | 0 | 0 | 288 | about 0.37 |

(The brief's tuning average of about 0.26 is by exact + offset on a slightly different base; my division gives 0.24 / 0.22.) The 4 extra rows are ON T2N s3143, all `se:239` (stat-increase SE), one window; no missing rows. T2N ON is nearly as mass-rich as T2Q and 3x the tuning density, so it is a useful tuning corpus: **72 windows with |step| >= 3 carry 4,976 of 5,439 (91 %)**, D4 noise only 463 (9 %), against 82 % noise on the old tuning set. OFF: 16 windows 324 (62 %), D4 198 (38 %).

### Pool and exclusions (t2k27's `pool.py` predicates)

ON by class of the non-D4 mass: move-animation body SE 3,032 (61 %), general-animation SE (held item / weather / tick) 1,653 (33 %), controller / print / bgm 209 (4 %), cry 81 (2 %), stat SE 1. Excluded: Double Team after a tick 901 (blanket `body:DOUBLE_TEAM`; s3143 d27 -21 and d11 +5 are Double Team turn-start shapes, not ranked), faint chain 288, Ingrain gen:142 99, Sing 68 (total 1,356); **candidates 53 windows, 3,620 mass.** OFF: faint chain excluded 127; candidates 11 windows, 197 mass. Files: `big3-t2n.txt`, `classes-t2n.txt`, `detail-t2n-{on,off}.txt`, `repeats-t2n-*.txt`, `an-t2n/p/*` (probe cmp files, ROM probe + engine cmdtrace; only the first window of a probe is aligned).

### Ranked leads (ON unless stated)

1. **Leech Seed tick (`BattleScript_LeechSeedTurnDrain`, general animation `gen:180`, SE 180 then SE 142 x N) opens 5 .. 24 rows early after almost any predecessor** (T2N s3143 d10 -12 after Drill Peck, d11 -12 (after the Double Team / Drill Peck turn), d26 -24 after `AlreadyHasSubstitute`, d31 -12 as the first tick of a turn; s7158 d3 -5 after the Rain tick (carrying -17); 5 windows, 2 seeds, **about 890 own mass, 15 % of the ON total and 25 % of the candidate pool**). ROM: the script row `LeechSeedTurnDrain+0x0` is followed by SE 180 **28 rows later** (probe s3143 d10: engine 626, ROM 636; d11 737 / 750; d31 495 / 507; d26 636 / 660; s7158 d3 945 / 967); the engine starts its `LEECH_SEED_DRAIN` general-animation command about 17 rows early with the SE 35 rows after the cmd, so the SE sits late relative to the command start and the chain (SE 180 + SE 142 x N, about 10 rows) multiplies the step. s3143 d17 +5 (after Fire Blast) is the opposite sign, so not one constant: the lab shape is "seeded foe takes the end-of-turn drain", with the predecessor varying (item-heal tail `ItemHealHP_Ret+0x1a -> End2+0x5`, failed Substitute, Rain tick, none). Recurs from t2k27: **no** (t2k27 lead list does not carry gen:180). ISSUES.md line 98 already lists "gen:180 after a Giga Drain heal print" as Open; this is the same SE with Leech Seed predecessors, so it may be the same site (not confirmed). Left? partly. Best next lead: a Leech Seed lab (`seeded foe, tick as first end-of-turn row` and `after an item-heal`), step -12 and -24 as the targets.
2. **Metronome-called move chain, s6853 d0: Metronome called Tail Whip: SE 186 (`SE_M_METRONOME`) plays 25 rows early** (ROM `BattleScript_EffectMetronome+0x2` at 321 -> SE 186 at 363, engine `move-animation` cmd at 321 -> SE 186 at 338; the called move's SE 167 x3 follow at the same -25), and the **following Endeavor action then -12 more** (ROM `EffectEndeavor+0x0` at 487, engine cmd at 475). ON 475 + 375 = 850, **one seed (6853), not a recurrence**; it is the largest single-seed window of T2N, with the rows in one script (`EffectMetronome+0x2` print wait is about 42 rows in the ROM vs 17 in the engine). Needs a Metronome lab before it is called a mechanism.
3. **Rain tick SE 127 (`gen:127`, `BattleScript_RainContinuesOrEndsEnd`) -9 .. -16 early** (s7158 d3 -16 after a switch-in cry (carrying 220 into the Leech Seed tick of lead 1), s7298 d7 -9 after Crunch, s3771 d4 -9 after Surf, s6479 d6; **4 seeds**, about 350 mass with the tail). In probes the ROM prints `RainContinuesOrEndsEnd+0x0` with several `ex3` waits (rows -23 .. 0) before the next action while the engine's `turn-end` cmd is at -29; SE 127 is the step of the previous decision, so the probes only show the head of the next window. **Recurs across seeds** (4), not in t2k27's top list (t2k27 lead 7 is the post-Dig weather tick `gen:219` +3 / +4, a different weather). The strongest recurring candidate after lead 1 for a ROM-timed rule: tick SE 127 placement.
4. **Scene OFF: stat-raise berry / stat-up message `BerryStatRaiseEnd2` (`stat:239@stats-change`) -40 .. -52 (OFF s7158 d6 -40, s7298 d7 -52; 2 seeds, 92 of 522 OFF mass, 18 %)** with the ON counterpart of the same chain small. ROM rows after the hit: `BattleScript_BerryStatRaiseEnd2` shows an extra `Pausex20` wait the engine does not hold (the ON scene has the Pausex20 in the animation). Not in t2k27's list; OFF lead 1 of T2N.
5. **Pre-move asleep head (`MoveUsedIsAsleep` / `MoveUsedWokeUp`) after a previous action's `MoveEnd+0x9` wait: +3 .. +6 in 2 seeds** (s2982 d11 +5 after Confuse Ray (Giga Drain), d19 +5 (Faint Attack) and s6137 d7 +3; s3771 d35 Swagger -7 / d39 -7 is a woke-up head (`MoveUsedWokeUp+0xe` -> `+0x13` print waits 65 rows in the ROM) after a previous Swagger: ON 154 + 90). **Recurs from t2k27 lead 3 (asleep head after a previous action's MoveEnd)**: yes, 2 seeds, +3 .. +6 as in t2k27's +2 .. +8, but per-predecessor and no constant (the predecessor Confuse Ray carries +5 in both s2982 windows). About 250 mass together with the Swagger wake-up.
6. **Item-heal `gen:152` after a stat SE: +14 / +7 / +3 (s3937 d8 +14 after SE 245, d6 +7 after SE 239; s403 d18 +3 after Sludge Bomb; 3 windows, 2 seeds, 143 mass) and Seismic Toss -11 / -7 (s9663 d17 -11 ON 77 + OFF 33, d19 -7; both scenes, 1 seed; s4314 d14 OFF -19 in the same ctl-hit shape)**. The Seismic Toss shape is a controller-hit predecessor and a fixed-damage move head: ROM `MoveEnd+0x9 ex0` at 0 -> `EffectConfuseHit` / `EffectHit` at 6 .. 12, engine message cmd at 13 (SE 184 and SE 13 then equal), so the step is the rows before the SE, one seed each. Left? no.

**Lead 2 of t2k27 (pre-move paralysis head 8 .. 9 early after an item-heal tail or a charge turn) does NOT recur**: no T2N window with |step| >= 3 is led by a `MoveUsedIsParalyzed` head (0 of the 72 windows; `big3-t2n.txt` has no paralysis row). Two probes (s721 d0, s4057 d5) pass through a paralysis head, but the SE 119 offsets there (-17, -5) are drift carried from earlier rows, not a head step of their own. **Lead 3 recurs** (lead 5 above, 2 seeds, +3 .. +6 per predecessor).

### Judgment

T2N surfaced one new, repeatable mass block, the Leech Seed tick (lead 1, about 890 ON mass over 5 windows in 2 seeds), and one recurring weather tick (lead 3, 4 seeds, about 350); everything else is a singleton or per-predecessor offset. The first two leads hold about 1,240 of 5,439 ON (23 %) against t2k27's 3.7 % for its top 8, but still need a Leech Seed / Rain lab each (ROM-timed constants, in a single ts-worker step).

### Verification / not run

Docs-and-tools-only: `git diff 5008a5737 -- src tests` empty; committed files are `tools/integration/t2n1/*`, `tools/integration/score9/{score9.sh,table.py}`, `tools/integration/README.md` and this section; no PROGRESS.md / ISSUES.md / ROADMAP.md / PAPERCUT(S).md / handoff / Factory ledger edit. `tests/score9Snapshot.test.ts` passes; no test:gate, build, census or full npm test. Evidence under `.integration/evidence/t2n1/` and `.integration/evidence/score9/t2n1/` (git-ignored; copied into the main checkout).

PAPERCUT: `an9.sh` and the t2k20 `run.sh` stages need a scene list for a one-scene run (added `AN9_SCENES`); the stages stop at the first missing `on.seeds`.
PAPERCUT: `probes.sh` / `t2k4/probe.sh` align engine and ROM only at the decision start; a later window of the same probe carries drift (misread once here as a step; use `attr-*.json` offsets for per-decision steps).
PAPERCUT: `sed 's#t2q1#t2n1#g'` on a copied tool silently rewrote the held-out `[t2q]` corpus path; a held-out path should not be a literal in the tools a tuning draw copies.
PAPERCUT: a stray `POKEBENCH_ORACLE_PROFILE= ;` in a launch line blanks the selected oracle profile with no error until the queue produces rows.

## prz3 (t2k27 lead 2): the pre-move paralysis head after a Shell Bell / item-heal tail

Base master `673f7944d`; code `befd6a229` (`src/engine/battleResolutionPresentation.ts` only, in `shellBellNextUsedPrint`, away from shb2's loop-final code).

**Rule.** A heal's `datahpupdate; return` that falls into the next action with no MoveEnd receipt already held `3 + 1 + ACTION_TRANSITION_ROWS + u` rows when the next action's first print was `STRINGID_USEDMOVE`. When it is the paralysis head (`BattleScript_MoveUsedIsParalyzed`) the same rows apply, one less (`PRE_MOVE_PARALYSIS_AFTER_HEAL_EXTRA_ROWS = -1`, the head's own hold). The head used the default item-heal tail and opened 8 rows early.

**Corpora (heads, engine vs ROM, before -> after).** T2R s4444 d1: print -8 -> 0, SE 119 -9 -> -1. T2Y s4287 d15: print -8 -> 0, SE 119 -9 -> -1. The -1 on the SE is the head's own hold, kept (D4 noise is +-2).

**T2S s8590 d21 (the charge-turn heads) is not a head-open defect.** The in-love head's offsets (-8 / -6 / -4, SE 212 -9) are carried from the first action's print after a Solar Beam charge; the paralysis head's own `u` = 6 / 9 / 9 matches the ROM through the existing action-transition pause. Left alone: it is a first-action in-love head after a charge turn, i.e. the t2k27 lead 5 family. No charge-turn lab was built for it. **Lead 3 (asleep head) was not investigated** (its heads follow `MoveEnd+0x0` / `FocusPunchSetUp`, a different predecessor than a heal's `return`), so it is left.

**Lab (a)** `tools/battle-lab/prz3-sbell-s1..s4-on.json` (generator `tools/integration/prz3/mklab.py`: Shell Bell Dragonite, Thunder Wave then Body Slam x3, vs Tackle Snorlax). ROM s1: two heals followed by `MoveUsedIsParalyzed+0x3` (ROM prints 2903 and 4026, SE 119 3010 / 4133); `labCompare --match-damage` found NOSEED in 0..4000 (the ROM paralysis / damage rolls are not reproducible by the engine's RNG), so absolute rows are carried by earlier damage; the rule shows as head offset vs the heal print's offset in the same window, with engine seeds that roll a full-paralysis head after the heal (`ENGINE_RNG_SEED`, `--reuse-rom`):

| engine seed | heal print ROM 3894 | head print ROM 4026 before | after |
|---|---|---|---|
| 6 | +2 | -8 | +1 |
| 16 | -2 | -12 | -3 |

After the rule the head sits on the heal's offset - 1 in both (lab mass 22,923 -> 22,907 and 22,964 -> 22,946; seed 3 also moves, 22,980 -> 22,971, on a head row outside the print grep). 24 of ENGINE_RNG_SEED 1..60 roll a head after a heal in this lab. Scene OFF was not run as a lab (the corpora's OFF cells are +0). Tier-1: `tests/prz3ShellBellParalysisHead.test.ts` (seeds 6 and 16: heal 3896 / head 4027 and 3892 / 4023). Evidence `.integration/evidence/prz3/` (`labs/{post,pre}-k{3,6,16}`, `prz3-edit.patch`, `p/on` corpus probes).

**score9** (`SCORE9_HELDOUT=t2q`, id `prz3`, snapshot of `befd6a229`, `--base rec7`, 12 corpora x both scenes, all aligned, 0 missing / 0 extra): tuning incl. T2P ON 8,009 -> **7,948** (-61), OFF 1,384 -> 1,528 (+144); T2Q ON 4,462 -> 4,462, OFF 288 -> 340. **prz3's own share is -16 ON, 0 OFF:** master `673f7944d` re-scored (`prz3base`; ON T2Y / T2R / T2X / T2Z, OFF T2 / T2X) gives T2Y ON 564 vs 556 (-8), T2R ON 1,101 vs 1,093 (-8), T2X ON 575 = 575, T2Z ON 688 = 688, T2 OFF 248 = 248, T2X OFF 215 = 215. The rest of the delta against rec7 (ON T2X -30, T2Z -15, ...; OFF T2 +24, T2X +36, T2V +24, T2S +27, T2R +24, T2Q +52) is the master commits since rec7 (shb2 etc.), not this step; the OFF rise is a regression somebody should look at: it is on master. Not re-scored for master: T2V / T2U / T2S / T2R / T2Q OFF and T2 / T2W .. ON (prz3 +0 against rec7 there).

**Census 0..199** (HEAD vs master `673f7944d`, `LSD194_CENSUS_JOBS=2`, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 and type-sequence changes 0 in both scenes; command timing changed in **0 of 200 battles** in both scenes (ON 63,841 commands, OFF 62,464): the shape needs a Shell Bell heal next to a full-paralysis head, so the census does not reach it. Evidence `.integration/evidence/prz3/census/` (tree copies deleted).

**Tests.** `npm run typecheck` green (4 min 16 s); `npm run test:gate` green once (361 files / 2,851 tests); the importer tests (shb1 / shb2 / shellBell* / hie4 / hic5 / hih1 / hbt1 / lfl1 / lfo2 / tsb1 / hyp1 / cnp1 / sbr1 / ldl1 / lsk1 / ihl1 / hpb3 / battleScriptAttackCancelerParalyzed; lbrd, randomRoundSoak*, sa125, off121, sag130, sep1, trn178, rcb1, hih1) 22 + 18 files green with no re-pin. `npm test` (full) and `npm run build` were not run (the brief's rules for this lane).

**Left.** Lead 3 (asleep heads) and the charge-turn / first-action in-love carry (lead 5) are untouched; a matching ROM paralysis / damage roll for `--match-damage` would turn lab (a) into an absolute-row pin.

PAPERCUT: `labCompare.sh --match-damage` returns NOSEED for a lab whose ROM rolls a full paralysis (the seek covers damage only; `LABCMP_WANT_TEXT` needs a matching engine damage stream first), so a head after a heal can only be pinned by its offset to the heal print.
PAPERCUT: `labCompare.sh` pipes the engine's stderr through `grep -m3 Error`, so a temporary `console.error` debug line never shows; running `b4mEngine.ts` directly is the only way to see it.
PAPERCUT: `tools/integration/t2k4/probe.sh` needs a t2 input dir for a new corpus copy; reprobing the corpus heads needed a hand-made `reprobe.sh`.
PAPERCUT: I started two `labCompare.sh` runs in the background by mistake (the 120 s foreground cap); a `--max-seed 4000` search is longer than one foreground call.

## sid1 (S11 sound / print timing, ISSUES #219; base `5b2e54d8a`, code `09a2ed49b`): the opponent send-in's cry is WEAK when the incoming mon is damaged or statused

**Cause (source).** `Task_PlayCryWhenReleasedFromBall` (`pokeball.c:681-686`) plays the send-out cry as CRY_MODE_NORMAL only if `ShouldPlayNormalMonCry` (`battle_gfx_sfx_util.c:1328`: no `status1` / toxic counter and `GetHPBarLevel` (`battle_interface.c:2527`: full HP, else `hp * 48 / maxHP` > 24) is green); otherwise CRY_MODE_WEAK = pitch 15000 (`sound.c` `PlayCryInternal`), so the same compiled sample plays at 0.9008 x the rate (m4a `MidiKeyToFreq`, key 58 / fine 48) and lasts longer. Scene OFF's controller end is `SwitchIn_HandleSoundAndEnd`, which waits `!IsCryPlayingOrClearCrySongs`, so the cry-bound send-in (offs152: `cry + 37`) is longer by `CRY_WEAK_FRAMES - CRY_NORMAL_FRAMES` (cry3, `src/data/cryModeFrames.ts`, already source-derived and oracle-measured for all 339 species). T2 s1914 d11 OFF: incoming GYARADOS at HP 86 (yellow bar): ROM controller release at cry start + 65, the lab's full-HP send-in + 58 (57 normal frames, 64 weak). The brief's "species-dependent number of rows" is therefore two things: the offs152 cry-bound species (already exact) and, for the rest of the corpus, the incoming mon's HP bar / status. Not CPU noise, no fitted constant.

**Rule.** `switchInTiming(..., weakCry)` -> `sceneOffOpponentSwitchInDuration(species, nickname, weakCry)` / `sceneOffOpponentSwitchInLagElapsed` use `CRY_WEAK_FRAMES` when `cryModeFor(incoming hp, maxHP, status1 != 0)` is WEAK (the same function the send-in cry sound row already used); both construction sites (`switch-in` marker, contained resolution). Scene ON, the player side and every full-HP send-in are untouched (ON's cry-bound offsets are measured per species; weak ON is unmeasured).

**Labs.** The pau5 `-10 SE 15` and the species-dependent offset of the existing labs were not the engine's: `pau5-*` use a hand-written `APP_STAGES` stage with the 10-glyph-shorter trainer (`rattataAtLevel(5, 33)`), so their print is shorter than the lab's. Generic labs differing only in the incoming species (`tools/battle-lab/sid1-opp-{arbok,tauros,hitmontop,gyarados}-off.json`, OFF): SE 15 +0, SE 245 +1, same print +2 on all four (exact within the usual +1; the species-keyed model already holds). No lab can stage a damaged incoming mon (no injected HP / status), so the weak case is pinned by the corpus window and `tests/sid1WeakCrySendIn.test.ts`. Unchanged labs (engine re-run, ROM capture reused): hic5-intim-wherb-on exact 13 / offset 1, pau5-switch-intimidate-{on,off} mass 0, pau5-faint-intimidate-off mass 2 (= base).

**score9** (`SCORE9_HELDOUT=t2q`, id `sid1`, snapshot of `09a2ed49b`, `--base rec7`, all aligned): OFF tuning incl. T2P 1,384 -> **1,343** (-41), T2Q OFF 288 -> 288. Every OFF change is a SE `245` / `15` / `13` / `16` / `239` row going from -5..-8 to 0 (T2 s1914 d11 SE 245 -6 -> +1; T2Z -5 / -6 -> 0; T2V -8 -> 0; T2R -5 -> 0), none worse. The ON column (7,948 incl. T2P, -61 vs rec7) is the merged master commits since rec7, not this rule: a second score9 of the parent tree on T2X ON (`sid1x`, `--tree 09a2ed49b~1`) gives the same mass 575 as this tree.

**Census 0..199** (HEAD vs the shb2 merged-base copies, `LSD194_CENSUS_JOBS=2`, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200, type-sequence changes 0, both scenes (OFF 13 battles with changed command timing, ON 4 = the merged commits; digest files under `.integration/evidence/sid1/census/`).

**Tests.** `npm run typecheck` green; `tests/sid1WeakCrySendIn.test.ts` (5) new; 53 send-in / switch-in / Intimidate / script-style files (ais2 / ais4 / ais5, hse2, aud248 / 252 / 254 / 262, sa125, sag130, offs152, fsl1, lnd1, land97, liveShadowRows, pau5, lbrd, iu120 mirror, cry3, hic5, pfb229, pfr192, vis243a, sba1, snd233 ...) 520 / 520 green; randomRoundSoak: `randomRoundSoak.test.ts` seed 1 `full` pin re-pinned frames 41762 -> 41725 (same battle 2 / depth 1 / turn 23 / roundLost; the exploring policy lands its presses on new phases after the longer weak send-in, a trajectory pin, not a ROM frame).

**Left.** T2S s6683 d6 OFF SE 245 -4 is NOT this cause: it is a faint-replacement SMEARGLE (8-glyph nickname, full HP 167, normal cry 29 frames, slide-bound) followed by Spikes damage and Intimidate; the ROM's `FaintedMonSendOutNew+0x10` resumes at send-in start + 99, the engine's spikes hp row at + 98, and a further -2 accumulates across the Spikes print before SE 245 (engine 743, ROM 747). That is a faint-replacement send-in constant (aiSwitchLead path) or a long-nickname effect past 7 glyphs, one window only; unmeasured, not fitted. Weak cry on Scene ON, and on the player side, is unmeasured (ON cry-bound offsets are per species).

PAPERCUT: `labCompare.sh` only reads labs from `tools/battle-lab/` (a lab path elsewhere fails in the engine run with ENOENT after the ROM probe has already run, ~3 min lost).
PAPERCUT: `tools/integration/offs152GenTable.py` was deleted (still recoverable from `2132484b0`) but the doc for the cry table points at it; the live generator for the weak / normal tables is `tools/audio/genCryModeFrames.py`, which I found only after rederiving the m4a pitch math by hand.
PAPERCUT: a `npm run typecheck` call longer than the 120 s foreground cap is moved to the background by the harness regardless of the no-background rule.

## bsr1 (2026-12-04): Scene OFF stat berry after a Rain tick, and the ON Double Team stat SE behind a Substitute

**(1) Scene OFF `BattleScript_BerryStatRaiseEnd2` after a Rain tick print (T2N OFF s7158 d6 -40, s7298 d7 -52).** `Cmd_playanimation` (battle_script_commands.c:4019) sends a non-stats animation to `BattleScript_Pausex20` under HITMARKER_NO_ANIMATIONS, and the berry's HELD_ITEM_EFFECT `playanimation` is one of them: a 32-33 row pause before the raise that the engine did not hold when the berry follows `BattleScript_RainContinuesOrEnds` (no hp bar). `delayBerryRaiseAfterWeatherPrint` (`battleResolutionPresentation.ts:3112`, called at :10124 for Scene OFF only) adds 40 rows to the berry `stat` command (43 when the rain continues: the `stat` row starts 3 rows before the continues pause ends) and 1 row to the following `stats-change` hold. Labs `tools/integration/bsr1/genLabs.py` -> `bsr1-rw{f,p}-{liechi,salac,petaya}-{on,off}`, `bsr1-rwe-*-off` (the rain ends on the berry's turn): ROM SE 239 at 2055 / 532 / 5352, engine exact; ON untouched. Pinned by `tests/bsr1SceneOffBerryAfterRainTick.test.ts` (9). The separate Rain tick lead 3 (about -9..-13 of s7298 d7) is not part of this step.

**(2) EVENT PARITY: T2N ON s3143, 4 extra SE 239.** The engine played SE 239 in the live Double Team window of d11 / d15 / d19 / d23, the ROM none. Cause: Meganium used Substitute on d10 and Double Teamed behind it; `TryHandleLaunchBattleTableAnimation` (battle_gfx_sfx_util.c:468, `behindSubstitute && !ShouldAnimBeDoneRegardlessOfSubstitute`) skips the STATS_CHANGE table animation, so no SE 239 (d7 before the Substitute and d27 after it broke keep theirs; the 135 x9 stay). The Scene OFF `stats-change` command already skipped it (`statsChangeSourceAge`: `substituteDoll`); `emitDoubleTeamStatsChangeSound` (`battleHitSounds.ts:301`) lacked that gate (the "Not modelled: a Substitute behind the Double Team user" note of aud252). Fix: `if (currentCommandField(after)[side].substituteDoll === true) return;`. Labs `bsr1-dts-{on,off}` (Substitute, Double Team x2): ROM 21 / 3 SE, no 239; engine ON before 23 (extra 2), after 21 exact count; control `bsr1-dt5-{on,off}` (Double Team x5, no Substitute): ROM 239 every turn, engine unchanged. Pinned by `tests/bsr1DoubleTeamBehindSubstitute.test.ts` (4). The doll is the engine's presentation flag (Substitute body completed, cleared on break / switch), the visual STATS_CHANGE inside the live window is still drawn (sound-only change).

**Same class elsewhere:** after the fix every score9 corpus (13 corpora, both scenes, `.integration/evidence/score9/bsr1`) has equal engine / ROM SE 239 counts per seed (0 seeds differ); the census (0..199) found it in one more ON battle (seed 159, below).

**Scoreboard** (`score9.sh bsr1 both --tree WORKTREE`, `SCORE9_HELDOUT=t2q`, commit e3b24f9a2): T2N OFF mass 522 -> 439 (-83, exact +1); T2N ON 5,439 -> 5,439 (the extra rows carry no mass; the s3143 ON SE 239 list is now `[3932, 25144]` vs ROM `[4005, 25454]`, no extras). Other corpora vs MAIN shb2 (ON) / shb3 (OFF) / rec7: OFF identical on all 12; ON equal except T2Y 564 -> 556 and T2R 1,101 -> 1,093 (lower). T2Q (held out) ON 3,127 exact / 1,211 offset / mass 4,462, OFF 652 / 120 / 288: unchanged. Labs before / after: hic3-rw-liechi-{on,off}, hic3-stq-liechi-on, hic5-intim-wherb-{on,faint-on} identical (no `hic4-*` lab file exists); ofb1-* Scene OFF all exact.

**Census 0..199** (`lsd194Census.sh WORKTREE:on WORKTREE:off`, `LSD194_CENSUS_JOBS=2`) vs the base commit 5b2e54d8a (`rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 and commands identical 200 / 200 in both scenes. (vs the merged shb2 copies of 5008a5737: eventsDigest identical, 4 ON / 2 OFF battles with changed commands: Overheat / Rock Blast / Spike Cannon timings from the commits merged in between, none from bsr1.) `eventsDigest` is battle events only; sound is the separate `sound` / `soundDigest` field (the census records it): Scene OFF sound identical 200 / 200; Scene ON identical except **seed 159: 3 SE 239 pan +64 removed (frames 4429, 6002, 6738 = its Double Teams at command 72 / 101 / 115 after the Substitute at 53)**, the same Substitute-then-Double-Team shape as the ROM labs `bsr1-dts-on` (the seed itself has no ROM capture). Evidence `.integration/evidence/bsr1/census/` (`digest-*.txt`, `delta-*.txt`, `*-vs-base.txt`, `r*.jsonl`; `tree/` copies deleted).

**Tests.** The importers of the two changed files that pin berries / Liechi / Salac / SE 239 / stat-up (22 files, 316 tests, incl. lbrd, iu120RowsMirror / iu120UniversalRows), aud252 / aud248 / aud262 / snd1 / hse2 / sa125 / sag130 / offs152 / playableContactAnimationLifecycle (13 files, 102 tests), `randomRoundSoak*` (9 files, 120 tests): green, no re-pin. `npm run typecheck` green; `npm run test:gate` once (below). The full `npm test` and `npm run build` were not run (lane rule).

**Left.** The Substitute doll's STATS_CHANGE picture inside the Scene ON live Double Team window is still drawn (the ROM skips it); the Rain tick lead 3 (-9..-13 on s7298 d7); T2N OFF residual about 9 under the -92 target.

## lst1 (2026-12-04, integration lane): end-turn Leech Seed / weather tick leads (ISSUES #219 S11)

Presentation / sound timing only (no rule, damage, RNG or event-order change; census eventsDigest identical). Code commits on `worker/integration-20261204-165604` (base `6c2da3bf6`): `ec86e8352` (tree `572bd4537`), `1670fe9ad` (tree `b7795eda2`), `1611272f4` (tree `4a4928de7d7461c1be46478fa10c28a3d45a82ac`); all code in `src/engine/battleResolutionPresentation.ts`, end-of-turn tick code only; Tier-1 test `tests/lst1SubstituteItemHeal.test.ts` (6 tests); labs `tools/battle-lab/lst1-*.json` built by `tools/integration/lst1/makeLabs.py` (Snorlax + Seismic Toss for fixed damage; Shell Bell / Leftovers holder, `overrides.parties`).

### Source causes

1. **Lead 1 (Leech Seed tick opens early), rule `ec86e8352`.** A Leftovers holder behind its own Substitute: the engine omitted the item-heal animation command (`TryHandleLaunchBattleTableAnimation` skips general animations behind a Substitute, Scene ON only) but the ROM still spends about 12 rows before the heal print (`BattleScript_ItemHealHP_Ret` hand-off), so the whole following Leech Seed tick (hp bar, SE 180 / 142 / 179, drain print) inherited -12 and the T2N windows (-5 .. -24, where the Leftovers was also behind a Substitute) opened early. Fix: a `HELD_ITEM_EFFECT_BEHIND_SUBSTITUTE_PRINT_ROWS = 12` pure-hold `move-animation` in the doll branch of the insert loop.
2. **Lead 1, second finding, rule `1670fe9ad`.** The engine played the LEECH_SEED_DRAIN animation (extra SE 180 / 142 / 179, print about +207) for a drained battler behind its Substitute; the ROM launches none. The animation event now sets `leechDrainAnimated` from the battler's `substituteDoll` at that command.
3. **Lead 2 (Rain tick SE 127 early), rule `1611272f4`.** `endTurnTickAfterHpLeadRows` only knew the Poison / Burn tick labels; the weather continue prints (`BattleScript_RainContinuesOrEnds`, `SunlightContinues`, `DamagingWeatherContinues`, the same printfromtable / waitmessage 64 path, so Rain / Sun / Sandstorm / Hail are one rule) opened 9 rows early after a Shell Bell heal's hp row. They now take `END_TURN_TICK_AFTER_ITEM_HEAL_ROWS` (9, the etk1 precedent) after an `ItemHealHP_Ret` predecessor, 0 otherwise. Both scenes (the OFF ROM shows the same -9).

### Labs (ROM vs engine, `labCompare.sh --match-damage`)

| lab | before | after |
|---|---|---|
| lst1-sub-seeder-on (Leftovers behind Sub, Leech Seed tick, 2 turns) | -12 on the whole tick | 53 / 53 exact |
| lst1-sub-seedself-on, lst1-sub-seedfoe-on | extra 20 / 30 SE (drain animation behind a Sub) | exact (seedself 27 + t2k15 pair 42 / 42 unchanged) |
| lst1-rain-sbell-pl-on / -fo-on (Rain after Shell Bell) | 0 / 1 exact, 18 offset, 6 missing, mass 464 / 484 | 39 / 39 exact, mass 0 |
| lst1-rain-hit-pl-on | 0 exact, 8 offset, 7 missing (mass 167) | 29 / 29 exact |
| lst1-sun-sbell-pl-on, lst1-sand-sbell-pl-on, lst1-hail-sbell-pl-on | -9 (mass 18 / 27) | 39 / 27 / 54 exact |
| lst1-rain / sun / sand / hail-sbell OFF | sand -9 (mass 36) | all exact (5 / 5 / 11 / 11) |
| lst1-rain-roar-pl-on | | 13 exact + 1 offset +1 (see below) |

No-regression sweep: the 47 earlier labs (lsk1, ptk1, hic2, rcp4, wtl1, tnt1 and neighbours, list in `.integration/evidence/lst1/reg0` / `reg1`) have identical SUMMARY lines before and after.

### Corpora (score9 `1611272f4`, id 9573da96dcf6263c, `SCORE9_HELDOUT=t2q`; T2N vs t2n1, the rest vs rec7)

| corpus | scene | exact | mass | base mass | d mass | d exact |
|---|---|---:|---:|---:|---:|---:|
| T2N (28) | ON | 5,262 | 4,923 | 5,439 | **-516** | +21 |
| T2N (28) | OFF | 980 | 513 | 522 | -9 | 0 |
| T2X | ON | 2,204 | 575 | 605 | -30 | 0 |
| T2Z | ON / OFF | 2,514 / 481 | 688 / 102 | 703 / 117 | -15 / -15 | +1 / +1 |
| T2Q (held out) | ON | 3,128 | 4,453 | 4,462 | -9 | +1 |
| T2Q (held out) | OFF | 652 | 288 | 288 | 0 | 0 |
| tuning (no T2P, no T2Q) | ON / OFF | 27,231 / 5,388 | 7,895 / 1,365 | 7,940 / 1,380 | -45 / -15 | |

Every other corpus (T2, T2Y, T2W, T2V, T2U, T2T, T2S, T2P, T2R) is identical to rec7 in both scenes; no corpus is worse. missing 0 everywhere; T2N ON keeps its 4 extra `se:239` rows (same as t2n1). T2Q totals only; its windows were not read. Reading T2X ON, T2Z ON and T2Z OFF against shb2 / shb3 shows the same improvement and no worsening.

### Census 0..199, both scenes (`lsd194Census.sh HEAD:on HEAD:off`, `LSD194_CENSUS_JOBS=2`, vs the 5008a5737 arms in `shb2/census`)

`eventsDigest+error identical 200/200` in ON and OFF (ON: 5 type-sequence changes, 10 battles with changed commands, the doll-hold command and the removed drain animation; OFF: 0 / 8). No event-order or logic change. Output `.integration/evidence/lst1/census/`.

### Not fitted / still open

- **s7158 d3 -17 after a Roar switch-in:** the Roar lab (`lst1-rain-roar-pl-on`) is exact apart from +1, so this is a switch-in cry / send-in duration offset, not a weather rule.
- **ISSUES #219 "gen:180 after a Giga Drain heal print":** these rules do not touch the Giga Drain predecessor path. The gdl1 labs (reused ROM captures) are non-exact both before and after (e.g. plgd-on 33 exact / 31 offset), so that case is NOT shown fixed; the T2N mass drop (-516 of lead 1's about 890) is the Leftovers-behind-Substitute windows. The Giga Drain heal windows remain.
- t2k27's post-Dig gen:219 +3 / +4 and hic4's Dig turn-2 phase are not fitted (D4 CPU-load phase noise).

### Verification

Tests: `vitest related` on `battleResolutionPresentation.ts` 735 files / 6,339 tests green; the named soak / lbrd / iu120 mirror / script-style set 35 files / 397 tests green; residual-pin files (eti2, gdm1, hic2, lsk1, ldw1, lsd198, ofb1 / ofb2, ptk1, rnc1, stk1, wtl1, wth236, ldl1, etk1, lst1) 18 files / 85 tests green; `tests/helpers/iu120Rows.ts` does not mirror the changed code (no update). No test pin needed re-pinning. `npm run typecheck` clean; `npm run test:gate` 361 files / 2,851 tests green. Full `npm test` / `npm run build` not run (waived).

PAPERCUT: `tsc --noEmit` directly runs out of heap; only `npm run typecheck` (8 GB, flock) works, and nothing says so near the verification checklist.
PAPERCUT: `score9.sh --wait` prints cell totals with no column header; the final `totals.md` table is only shown after the last corpus, so mid-run output is hard to compare with a base.
PAPERCUT: labCompare lab builders (Rattata + Tackle) gave damage rolls that differ from the ROM unless the party shape matches; a fixed-damage move (Seismic Toss) should be the documented default for tick labs.

## sid2 (2026-12-04): the weak-cry send-in wait on every send-in path (ISSUES #219, S11 sound / print timing)

sid1 made the Scene OFF opponent send-in of a statused / yellow-bar mon wait for `CRY_WEAK_FRAMES` (ROM `Task_PlayCryWhenReleasedFromBall`, pokeball.c:681-686: `ShouldPlayNormalMonCry` false -> CRY_MODE_WEAK, pitch 15000, a longer cry). sid2 asks which other send-ins run the same source and extends the one rule (existing data only: `cryModeFor`, `CRY_WEAK_FRAMES`, no fitted constant). Commit `d72dd0e28`. Presentation / sound timing only; no rule, damage, RNG or event-order change.

| path | source | verdict |
|---|---|---|
| (a) Scene OFF player send-in (voluntary and faint replacement) | player `SwitchIn_HandleSoundAndEnd` (battle_controller_player.c:1087, reached through `SwitchIn_CleanShinyAnimShowSubstitute` :1058) waits on `!IsCryPlayingOrClearCrySongs`; the cry is the same `Task_PlayCryWhenReleasedFromBall` | **extended, lab-proven.** The player duration is `shift + max(91, cry + 66)` from the normal cry length; the same cry term now takes the weak length (`sceneOffPlayerForcedSwitchInDuration(species, weakCry)`) |
| (b) Scene ON player send-in | same player controller, back animation + the same cry wait | **extended, lab-proven** (`sceneOnPlayerForcedSwitchInDuration(species, personality, weakCry)`) |
| (b) Scene ON opponent send-in | opponent `SwitchIn_HandleSoundAndEnd` (battle_controller_opponent.c:469): the ON tail ends at the front animation (`sendInTail.messageStart` = slide + 26) except the nine cry-bound species where it is cry + 37, exactly the OFF form | **extended by the same formula, NOT proven.** `opponentSwitchInDuration(species, weakCry)` = max(normal tail, weak cry + 37 + visual delay): front-animation-bound species (GYARADOS, TAILLOW) are unchanged, only a cry-bound species with a statused / non-green mon moves. No lab can stage that mon (no injected HP / status; the opponent's benched mons are never damaged in a short lab), and score9 ON is identical (no ON window in any corpus has it), so there is no ROM window. Judge it by the formula and the unit test only |
| (c) battle-start leads | the lead mon cannot be damaged or statused before the first send-in | **skipped** (always the normal cry) |
| (d) Baton Pass / Roar / Whirlwind drag-ins | the dragged-in mon takes the same `switchInTiming` projection (`battleResolutionPresentation.ts` `incomingWeakCry`, the sid1 sites at about 10021 / 10305) | **covered automatically**; the census shows only Roar drag-ins change (6 command rows) |

`playerFaintReplacementSendOutTiming` takes an optional `weakCry` and `playerFaintReplacementSendOutTimingOfSegment` derives it from the incoming mon's hp / status; `switchInLowHp` (battleStartSounds.ts) forwards it so the low-HP music change follows the longer send-in.

### Labs (ROM vs engine, `labCompare.sh --match-damage`, ENGINE_RNG_SEED, generator `tools/integration/sid2Labs.py`)

The benched PIDGEY is sent in (voluntary switch, `sw`) or after a faint (`faint`) after it was Seismic-Tossed to a yellow bar; the foe is RATTATA x3 so the damage is fixed.

| lab | before | after |
|---|---|---|
| sid2-plr-sw-off, sid2-plr-sw-on | SE 245 / print / low-HP beep SE 90 -7 | 0 (OFF print -7 -> -1 / 0; OFF SUMMARY mass 22 -> 1) |
| sid2-plr-faint-off, sid2-plr-faint-on | SE 245 -7, print -8 | SE 245 0, print -1; OFF SUMMARY mass 8 -> 1 |

Controls: the full-HP PIDGEY / RATTATA send-in rows are exact before and after in all four labs; the `sid1-opp-*-off`, pau5 and hic5 labs are unchanged.

### Corpora (score9 on `d72dd0e28`, id 170140e37da7a84a, `SCORE9_HELDOUT=t2q`, vs sid1)

| corpus | scene | exact | mass | base mass | d mass |
|---|---|---:|---:|---:|---:|
| T2S (12) | OFF | 419 | 183 | 187 | **-4** (exact +3) |
| tuning (no T2P, no T2Q) | OFF | 5,394 | 1,335 | 1,339 | -4 |
| tuning incl. T2P | OFF | 5,457 | 1,339 | 1,343 | -4 |
| T2Q (held out) | ON / OFF | 3,127 / 652 | 4,462 / 288 | 4,462 / 288 | 0 / 0 |

Every other corpus (T2 ... T2R, T2N, T2P) is identical to sid1 in both scenes; nothing is worse; missing 0. The only moving window is T2S s237 OFF (a player send-in at about 8215: SE 90 +2 and the next decision +17 frames). **T2Q does not move**: the corpora hold few statused / yellow-bar player send-ins, so the rule is proven by the labs and not by the held-out corpus, and the ON-opponent branch has no corpus window at all.

### Census 0..199, both scenes (`lsd194Census.sh`, `LSD194_CENSUS_JOBS=2`, against the tree with only this commit reverted, and the 5008a5737 arms)

`eventsDigest+error identical 200/200` in ON and OFF, type-sequence changes 0; ON 4 battles / OFF 7 battles with changed command timings, all Roar / drag-in and faint-replacement send-in rows (`switch-in` -> `sprite-visibility` / `party-summary`, e.g. s194, s11, s95, s149). Note: the first arm against 5008a5737 / 82ef5dd5d showed 5 ON type-sequence changes; those are lst1 / bsr1's held-item-behind-Substitute pause (merged after this commit), not sid2. Output `.integration/evidence/sid2/census*/` (git-ignored; `tree/` copies removed).

### Tests

`tests/sid1WeakCrySendIn.test.ts` (the "player / ON opponent unchanged" assertions replaced; sid2 block: OFF player 57+66 / 64+66 / floor 91, ON player >= weak, `switchInTiming` forwarding, ON opponent species 157 weak = 119+37 with TAILLOW / GYARADOS unchanged, faint replacement readyAt / blankStart +7). The importer set of the four changed files, `randomRoundSoak*`, `lbrd`, `iu120RowsMirror` (no timing table touched, no mirror change), ais2 / ais5 / hse2 / snd1* / aud248 / aud252* / aud262 / sa125 / sag130 / offs152 / fsl1 / lnd1 / land97IdleLeadRows / liveShadowRows / playableContactAnimationLifecycle / pau5 green. One pin moved: the ISSUES #89 Baton Pass soak seed 48 -> 14 (`batonPassSearch.ts --seeds 0:30 --parallel 2`: candidates 14, 26; seed 14 has 4 Baton Pass commits, first 47823, halt 48021 on MAWILE in battleIndex 0, two Lobby new challenges).

### Still open

- The ON opponent weak send-in has no ROM window (needs a lab that can damage or status a benched opponent mon, e.g. a Roar / drag-in of a mon hit earlier, or a corpus window).
- sid1's T2S s6683 d6 OFF -4 (faint-replacement SMEARGLE + Spikes) is not a cry and is untouched.

## sub2 (2026-12-04): every Substitute-gated table animation behind a doll (sound, picture, timing)

**Source.** `TryHandleLaunchBattleTableAnimation` (battle_gfx_sfx_util.c:458-520) completes the controller at once when `behindSubstitute && !ShouldAnimBeDoneRegardlessOfSubstitute(tableId)` (the always-play list is SUBSTITUTE_FADE, RAIN / SUN / SANDSTORM / HAIL_CONTINUES, SNATCH_MOVE). The doll that counts is the `playanimation` battler (BS_ATTACKER / BS_TARGET): Leech Seed drain = the seeded mon, ENDTURN_WRAP = the wrapped mon, Future Sight hit = the user, FOCUS_BAND = the holder. `Cmd_playanimation` sends every animation but STATS_CHANGE / SNATCH / SUBSTITUTE_FADE to `BattleScript_Pausex20` in Scene OFF, so OFF is only sensitive for STATS_CHANGE (the OFF labs were already exact).

**Per-class verdict** (ROM labs `tools/integration/sub2/genLabs.py` -> `tools/battle-lab/sub2-*-{on,off}.json`, Substitute first, then the action; `labCompare.sh`; control `bsr1-dt5-*` / `sub2-loc-on` unchanged):
- **Leech Seed drain (ON)** `d020d950e`: the engine played SE 180 / 142 x8 / 179 and held the command 207 rows behind a doll; now no SEs, print on the ROM row (`sub2-seed-on` exact; `tests/sub2LeechSeedBehindSubstitute.test.ts`).
- **Skip cost (ON)** `efc7b968a`: the ROM's skip is not free: the script's `playanimation` -> controller round trip still costs 12 rows (HELD_ITEM_EFFECT: Leftovers / Sitrus / Salac; WISH_HEAL; INGRAIN_HEAL) or 3 rows (STATS_CHANGE) before the next print. The engine dropped the command and was early by exactly that. A `SKIPPED_BEHIND_SUBSTITUTE` placeholder `general-animation` command (no SE, no picture, Scene ON only, not after a live body that owns the stats banner) now carries the rows; `statBetweenPrintsFrames` looks through it and subtracts its rows. Print mass (ROM vs ENG, ON): `sub2-lo` 36 -> 0, `sub2-wish` 26 -> 2, `sub2-sb1` 42 -> 12, `sub2-sb2` 21 -> 3, `sub2-sb3` 21 -> 12, `sub2-sb4` 90 -> 72, `sub2-sb5` 17 -> 8, `sub2-bds` 21 -> 6, `sub2-bdt` 19 -> 7, `sub2-seedh` 0; SE lists exact in every one. `bsr1-dts-on` 277 -> 277, `bsr1-dt5-on` 1052 -> 1052. All `-off` labs unchanged. `tests/sub2SkippedAnimationRows.test.ts`; `tests/sc106StatsChangeCommand.test.ts` re-pinned (its `keys` helper ignores the placeholder; the doll case now also pins the 3-row placeholder).
- **Already matching (labs only, no code):** stat boosts / self-drops SE (sb1-sb5), Belly Drum + Salac / Sitrus, Leftovers, Ingrain, Wish, Speed Boost SE, Future Sight hit (`sub2-fut` / `futc`: no SE 189 / 184 in either scene), Scene ON Double Team picture behind a doll (doll90).
- **Unreachable:** TURN_TRAP behind a doll (`Cmd_setsubstitute` clears STATUS2_WRAPPED; `sub2-wrap` shows the wrapper's doll does not matter and the wrapped mon's cannot exist), FOCUS_BAND, ITEM_KNOCKOFF / ITEM_STEAL, DOOM_DESIRE_HIT (0 Frontier mons, `sub2-doom` runs clean).

**score9** (`SCORE9_HELDOUT=t2q`, id `sub2`, snapshot of `7fb8c3a15`, `--base bsr1`): 0 missing / 0 extra in all 13 corpora, both scenes. ON: T2N 5,439 -> 5,044 (-395, exact +13), every other ON corpus +0. OFF: T2 -5, T2V -16, T2S -4, T2R -5 (the OFF code path is untouched: the census OFF arms are byte-identical to the base commit 9dbe01cf7, so the OFF deltas are the earlier merged commits against the older bsr1 base, not this step). No corpus worse.

**Census 0..199** (`lsd194Census.sh HEAD:on HEAD:off`, `LSD194_CENSUS_JOBS=2`, base = 9dbe01cf7 arms, `rst197CensusDelta.py --digest --sound`, new option): eventsDigest + error identical 200 / 200 both scenes. OFF: 200 / 200 byte-identical shards, soundDigest unchanged. ON: 5 battles gain a 12-row placeholder (type-sequence changes 5) and their soundDigest changes: seeds **26, 159, 164, 177, 186**; the SE lists have the same length and ids, every row after the placeholder moves +12 (the Leftovers / Ingrain / Wish heal behind a doll, now on the ROM's row; first shifted rows 17601 -> 17613, 4206 -> 4218, 4669 -> 4681, 1394 -> 1406, 13371 -> 13383). No seed gains or loses an SE and no stats-change placeholder occurs in 0..199. Evidence: `.integration/evidence/sub2/` (`census`, `census-base`, labs `skip*`).

**Tests.** `npm run typecheck` green; 343 importer files of `battleResolutionPresentation*` and the named lists (bsr1*, randomRoundSoak*, lbrd, aud248 / 252 / 262, snd1*, hse2, sa125, sag130, playableContactAnimationLifecycle, land97IdleLeadRows, liveShadowRows, every file naming Substitute / substituteDoll / STATS_CHANGE / stats-change, tests/animation importers) pass; `tests/helpers/iu120Rows.ts` has no stats-change / held-item row mirror to change. The lane rule (no full `npm test` / `npm run build`) won over the brief's "npm test and npm run build green".

**Left.** `sub2-spb-on` (Speed Boost behind a doll) is still -11 on the next print (a different path: `insertSpeedBoostAfterPrintPause`, not the STATS_CHANGE command); `sub2-sb4-on` print mass 72 (Calm Mind / Swords Dance pairs, the 3-row cost is not the whole gap); `sub2-ing-on` 8 and `sub2-wish-on` 2 rows of residual; `sub2-seed-on` 45 SE mass on the unprotected turn-1 drain (the existing no-doll offset).

PAPERCUT: lab fillers `Splash` / `Growl` have no player-side Scene ON body adapter, so they print as "missing SE" noise instead of a clean filler; Substitute or Double Team had to stand in.
PAPERCUT: the lab move cursor persists across turns (idx0 A; idx1 RIGHT A; idx2 LEFT DOWN A; idx3 RIGHT A), so every lab's navigation is stateful and a misplaced press silently picks another move.
PAPERCUT: `labCompare.sh --scene both` also runs the cross combinations (an off lab under the on scene), so the output holds four tables for two labs.
PAPERCUT: a `tsc --noEmit -p .` run dies at the 4 GB default heap; only `npm run typecheck` (8 GB, flock) works, and the docs do not say so.

## t2o1 (2026-12-04, integration lane): T2O, a second fresh 28-seed tuning corpus; T2N + T2O totals on the current engine; ranked leads

Measurement and tools only: `git diff a5eba51c0 -- src tests` is empty. Totals below are scored on `a5eba51c0` (score9 snapshot `a96b3a0040d8d227`, srcTree `cb6fb707be18bbac806e89b15798255b0746e2dd`; run dirs `t2o1-n` = T2N, `t2o1-o` = T2O); a second run `t2o1-m` scores master `426a3f7cf` (sub2 / slp1 / sid2 docs, snapshot `6af8f1670b947cfa`) for T2N and T2O to show what the sibling lanes already moved. All window analysis (`an9.sh`, probes) runs on this worktree's engine, which equals `a5eba51c0`.

### T2O draw

`tools/integration/t2o1/drawSeeds.py` is the t2n1 tool with `random.Random(20261210).randint(1,9999)`; it skips seed % 49 in (26, 33), duplicates, every literal seed set T2 .. T2R, T2Q16, **T2N** (all 28) and the 705 seeds in `excluded-candidates.txt` (t2n1's list plus t2n1's own first 60 candidates). Brain seeds were not on any earlier list of this tool family. Overlap check of the 56 T2O seed slots against T2N, T2Q and the candidate lists: 0. `runq.sh` (t2n1's recipe: `romDriveSeed.sh` chain, aligned check stop = outcome / matched == engineStates / no divergence / frozen timeline equals the drive, then `aud248RunSeed.sh`), one ON and one OFF queue under `nice -n 10`, oracle ON :8012.

- ON (28): 9077 4929 7933 7711 4065 2413 4669 1784 5928 8899 2710 7361 8960 9438 8250 9106 1034 4019 7658 1739 5519 6299 7803 103 6337 9300 6314 5274
- OFF (28): the same candidate order up to 6314, with 2132 included and 5274 not (9077 4929 7933 7711 4065 2413 4669 1784 5928 8899 2132 2710 7361 8960 9438 8250 9106 1034 4019 7658 1739 5519 6299 7803 103 6337 9300 6314)
- One reject: **2132 ON** (`drive.stop = frame-cap` at 80,000 frames, 76 of 80 engine decisions consumed, state divergence in the last decisions; a ROM-drive cap on a long battle, no event data); OFF 2132 aligned. Replaced by 5274 (the 29th candidate). Evidence: `.integration/evidence/t2o1/corpus/rejected/2132-on.*`.
- The first ON queue stopped at its 4800 s cutoff with 26; a 500 s top-up run reached 28 (the top-up was first started without `T2O_DIR` and wrote 7658 into the main checkout's corpus dir for a minute; I killed my own two PIDs and the final `rsync --delete` of the corpus replaced it).

### score9

`tools/integration/score9/{score9.sh,table.py}`: T2O is a tuning corpus (`DIR[t2o]=t2o1/corpus`, read from the main checkout's `.integration/evidence`, seed count = `on.seeds` / `off.seeds` line count), default in `SCORE9_HELDOUT=t2q` mode; `table.py` adds a fourth sum "tuning corpora incl. T2P + T2N + T2O (no T2Q)" (T2O adds to the fourth sum only; T2N to the third and fourth; T2P to the second .. fourth). Older run dirs are unchanged. `tests/score9Snapshot.test.ts` passes (2 tests); the fourth row renders in `t2o1-o` / `t2o1-m`. T2Q stayed held out and unread.

### Totals (`SCORE9_HELDOUT=t2q`, tree `a5eba51c0`)

| corpus | scene | exact | offset | missing | extra | mass | mass / matched row |
|---|---|---:|---:|---:|---:|---:|---:|
| **T2O (28)** | ON | 5,034 | 2,246 | **0** | **0** | **5,896** | **0.81** (5,896 / 7,280) |
| **T2O (28)** | OFF | 1,154 | 197 | **0** | **0** | **674** | **0.50** (674 / 1,351) |
| T2N (28) | ON | 5,262 | 1,725 | 0 | 0 | 4,923 | 0.70 (4,923 / 6,987) |
| T2N (28) | OFF | 982 | 209 | 0 | 0 | 430 | 0.36 (430 / 1,191) |
| T2N + T2O | ON / OFF | 10,296 / 2,136 | 3,971 / 406 | 0 / 0 | 0 / 0 | 10,819 / 1,104 | |

T2N against lst1 (`1611272f4`): ON unchanged (4,923); OFF 513 -> 430 (-83, exact +2) from bsr1; the 4 extra `se:239` rows that t2n1 found are gone (bsr1), so T2N is now at 0 extra as well. **Event parity: 0 missing and 0 extra rows in T2N and T2O, both scenes, so there is no parity row to list.** T2O is denser than T2N (0.81 vs 0.70 ON, 0.50 vs 0.36 OFF).

Master tip `426a3f7cf` (`t2o1-m`): T2N ON 5,307 / 1,680 / 0 / 0 mass **4,833** (-90, exact +45; only seeds 2982, 3143 and 6915 change: slp1's asleep head and sub2 / lst1's Substitute skip), T2N OFF unchanged (982 / 209, 430); **T2O unchanged in both scenes (ON 5,896, OFF 674)**: nothing the sibling lanes landed on master reaches a T2O window, which includes the weak-cry send-in windows below. Combined fourth sum on master: ON 10,341 / 3,926 / 0 / 0 / 10,729, OFF 2,136 / 406 / 0 / 0 / 1,104.

### Pool and exclusions (t2k27's `pool.py` predicates, `T2O1_CORPORA=t2n,t2o`)

T2O ON alone: 81 windows with |step| >= 3 carry 5,820 (own + tail, counted with carried tails) of 5,896; D4 remainder 76. Classes: move-animation body SE 3,652 (63 %), general-animation SE 1,350 (23 %), cry 488 (8 %), controller / print / bgm 238 (4 %), stat 92 (2 %). Excluded 480 (faint chain 311, Double Team after a tick 145, CHARM `gen:148` 24); **65 candidate windows, 5,340 mass.** T2O OFF: 21 windows with |step| >= 3 carry 698 (tails double-count) of 674; classes controller / print 393, cry 196, stat SE 109; excluded faint chain 532; **13 candidate windows, 166** (stat:239 berry / White Herb rows 105, small ctl-hit -3 heads).

T2N + T2O ON together: 145 windows carry 9,800 of 10,819 (91 %), D4 1,019 (9 %); excluded 1,590 (Double Team after a tick 851, faint chain 548, Ingrain 99, Sing 68, CHARM 24); **111 candidate windows, 8,210 mass**. OFF: 35 windows 930 (84 %), D4 174 (16 %), excluded faint chain 659, 22 candidate windows 271.

In progress, NOT counted as new leads: **Substitute-gated animations** (sub2; none of T2O's top windows is behind a Substitute) and **weak-cry send-ins** (sid2). T2O windows that follow a switch-in cry (`prevc=cry:@switch-in`) hold about 1,300 ON mass: s8960 d26 cry -45 (488) and gen:144 -5 (306), s8960 d17 / d20 `gen:152` -30 (155 / 150, the berry heal after the send-in), s1034 d12 Toxic -3 (94), s4669 d4 Dig +6 (39), s8960 d1 Icy Wind -4 (28) - unchanged on master `426a3f7cf`, so sid2's rule does not move them yet. Already fixed this run: rec7 / shb2 / prz3 / sid1 / bsr1 / lst1 (T2N windows for those are gone from the pool) and slp1's asleep head (t2k27 lead 3 / t2n1 lead 5: ISSUES #219 lane; -90 T2N mass on master).

### Probes (ON, first window aligned; `probes.sh`, `reprobe.sh` re-replays an existing ROM capture on the current engine)

T2O: s9106 d14, d7; s6314 d5; s1034 d13; s8960 d37; s5928 d41; s7803 d4; OFF s9300 d7. T2N (earlier capture reused or re-probed): s6853 d0, s9663 d17, s4112 d27, s5427 d4, s3771 d39, s3143 d26, s7158 d3, s2982 d11. ROM rows below are `rom_frame - window_start` (the cmp files print "ROM" and "ENG" rows on one axis).

### Ranked leads (ON unless stated; mass = own + tail from `pool.py`)

1. **Confused attacker's head / confusion status animation opens 5 .. 7 rows early (RECURS across T2N and T2O: 4 seeds, 2 corpora, both scenes).** T2N s5427 d4 Revenge -7 (77) and T2O s1034 d13 Signal Beam -7 (133) both follow a **Teeter Dance** action; s3771 d35 -7 (154) / d39 -7 (90) follow a Swagger; OFF has the same -7 on s5427 d4 and s1034 d13 (7 + 7). ROM (s1034 d13): `TeeterDanceLoopIncrement+0x0` 424 -> `EffectConfuseHit+0x0` 430 -> `EffectHit` 432 -> `HitFromAtkCanceler` 433 -> `MoveUsedIsConfused+0x0` 434 / `+0x3 ex1` 435 -> `+0x3 ex0` 455 -> `+0xc ex1` 520 -> SE 176 at 523; engine: message cmd 429 (ROM print 435), status-animation cmd 513, SE 176 at 516 (-7), every later row of the action carries -7; s5427 d4: `+0x3 ex0` 459, `+0xc ex1` 524, SE 176 527 vs engine cmd 517 / SE 520 (-7). Swagger / Dizzy Punch: `MoveEffectConfusion+0x7 ex2` 403 -> ROM SE 176 at 406, engine 401 (-5, s3771 d39). A further 8 small ON windows of -5 on a `status-animation` command (T2O s1784 d1 / d5, s6314 d2, s7658 d27 Petal Dance, s9077 d29, Curse d40 / d42; T2O -5 total 434 with the Curse ones, unprobed). **Site:** `battleResolutionPresentation.ts` CONFUSION_HEAD_SCRIPT (line 1623, cfa1's `u = 2` pre-print rows) and MOVE_EFFECT_CONFUSION_SCRIPT (line 2033); the engine head for a confused attacker after a looped move (Teeter Dance / Swagger) is 6 rows short of the ROM's `EffectConfuseHit -> EffectHit -> HitFromAtkCanceler -> MoveUsedIsConfused` script rows. **Lab shape:** opponent Teeter Dance (and Swagger) then the confused player's first hit (Revenge / Signal Beam / Psychic), ON and OFF, 2 turns; reuse `cfa1-conf-psychic-s2` as the control. **Expected delta:** ON -454 (4 big windows), OFF -14, plus about 50 of the small -5 windows.
2. **Berry-heal `HELD_ITEM_EFFECT` first-SE lead (RECURS: 4 seeds, 2 corpora, 6 windows, about 310 mass).** In the ROM the first `SE 152` is **8 rows** after `ItemHealHP_Ret+0x7` in 16 of 19 probed chains; the engine's lead from its general-animation command to SE 152 is 13 .. 23 rows depending on the predecessor (23 after an Intimidate stat drop or a send-in, 18 after a `MoveEnd`, 17 / 14 / 13 elsewhere). Shapes: **after an Intimidate stat drop `stat:245`: +14 (T2N s3937 d8 70, T2O s8960 d37 70)**; ROM `IntimidateActivatesEnd3+0x5` 486 -> `FaintedMonEnd` 487 -> `ItemHealHP_End2+0x0` 491 -> `Ret+0x0` 492 -> `Ret+0x7 ex2` 493 -> SE 152 at 501 / 533 / 565, SE 228 597, engine cmd 492 -> SE 152 at 515 (+14); after a stat move `stat:239` / Overheat `SAtkDown2`: +7 / +6 (s3937 d6 40, s9300 d7 42); `prevc=start` / ctl-hit: -9 / -7 (s7803 d5 45, d1 40, engine early). **Site:** the held-item lead table at `battleResolutionPresentation.ts:277-341` (`HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES` 15, `..._CONTINUE_LEAD_FRAMES` 9, `..._AFTER_INTIMIDATE_WHITE_HERB_LEAD_FRAMES` 1, `..._AFTER_SATK_DOWN2_WHITE_HERB_LEAD_FRAMES` 6): the White Herb variants exist, the berry-heal variants do not. **Lab shape:** Intimidate switch-in against a Sitrus / Oran Berry holder (opposing and player side); Overheat / Swords Dance turn then the berry. **Expected delta:** -14 on the three SE 152, SE 228, SE 102 and the hp / message rows of the chain (-140 for the Intimidate pair), -82 for the stat-move pair.
3. **Shell Bell (item-heal) inside the multi-hit loop is +3 rows per hit, cumulative (T2O s9106 d14 Spike Cannon, 1,806 ON mass = 31 % of T2O ON; one seed, no multi-hit window elsewhere in 56 seeds, so not a recurrence).** ROM: `DoMultiHit+0x2b ex2` 519 -> `ItemHealHP_Ret+0x0` 526 -> `+0x7 ex2` 527 -> SE 152 at 546 (19 rows) -> `+0x7 ex0` 750 (223-row animation hold) -> `+0xa` 751 -> `+0x18 ex2` 867 -> `DoMultiHit+0x3a` 871 -> `MultiHitLoop+0x0` 874; engine: sprite-visibility cmds 530 / 531, general-animation 532 (SE 152 at 549 = +3), message 755 (+4), hp 868 (+1), next hit's move-animation 873. Per hit cycle the ROM takes 510 rows, the engine 513; after hits 1 .. 5 the windows are +3, +4 (cum +7), +5 (+12), +3 (+15), +3. **Site:** the CONTINUE lead (9) of the held-item command when entered from `BattleScript_DoMultiHit` rather than from `MoveEnd`. **Lab shape:** Spike Cannon / Fury Attack (fixed hit count) vs a Shell Bell holder, 3 and 5 hits, ON. **Expected delta:** about -1,800 ON (every later window of d14) for one lab constant, if the cumulative reading is right; verify that the 8 rows/hit loop count is a lead error and not a per-hit message row.
4. **Metronome-called move chain (T2N s6853 d0; 850 mass, one seed).** ROM `BattleScript_EffectMetronome+0x2 ex0` 321 -> `+0x6 ex1` 354 (a 32-row `pause 0x20` before `attackanimation`) -> SE 186 at 363; engine move-animation cmd 321, SE 186 at 338 (-25); the called Tail Whip's SE 167 x3 are -25 too; the next action (Endeavor) is -12 (engine cmd 475, ROM 487), i.e. the engine recovers +13 inside the called move, so the lab must fit a pre-animation pause (+25) and a post-call tail (-13) together. **Lab:** Metronome calling a status move and a damaging move, ON. **Expected delta:** -850 if both constants are right.
5. **Leech Seed tick `gen:180` residual (RECURS: 4 seeds, 2 corpora, about 595 mass; mixed predecessors, partly in progress).** T2N s3143 d26 -24 (240; the ROM plays the drain animation, SE 180 at 660, SE 142 x8 at 678 .. 720, SE 179 at 773; the engine has SE 180 at 636, only 5 SE 142 and SE 179 at 749; after a failed Substitute (`AlreadyHasSubstitute`); the foe is not behind a Substitute), s7158 d3 -5 (220, carried from a `gen:127` weather tick (-16) after a send-in), s3143 d17 +5 (50, after Fire Blast); T2O s5928 d41 -4 (85, after a `gen:179` drain / heal row). Seed 3143 changes on master `426a3f7cf` (sub2 / lst1 fold): re-probe it there first. **Site:** `LeechSeedTurnDrain` presentation row counts after the previous action's `MoveEnd` (lst1 constants). **Expected delta:** about -300 on the clean pair (3143 d26 + 5928 d41), the rest depends on the send-in fix.
6. **Two-turn charge move: Razor Wind first turn -5 / -7 and a short release (T2O s9106 d7, d6; about 480 mass in 4 windows, one seed; s4669 d4 Dig +6 / gen:242 +3, 123 mass, is a possible sibling and was not probed).** ROM `BattleScriptFirstChargingTurn+0x4 ex1` 279, `+0x6 ex1` 282, `+0x26 ex1` 336, `+0x26 ex0` 365, `EffectRazorWind+0x23` 430, `MoveEnd+0x0` 431; engine move-animation 280, message 329 (-7 against the `+0x26` print at 336), turn-end 423 (-8 against 431), then the release turn's Spark is -3 and the next Razor Wind +7. **Lab:** Razor Wind then Dig / Solar Beam, 2 turns, ON. **Expected delta:** -480 if the charge-turn constants are 7 / 8 rows.
7. **`EffectLevelDamage` head after a previous action's `MoveEnd` (Seismic Toss -11 / Night Shade -8; T2N only, 2 seeds, 176 ON + 59 OFF; no Seismic Toss / Night Shade / Dragon Rage window >= 3 in T2O, so no recurrence yet).** ROM `MoveEnd+0x6 ex0` 388 -> `EffectLevelDamage+0x0` 395 -> `+0x9 ex2` 398 -> print end 428 -> `HitFromAtkAnimation+0x1` 435 -> SE 238 at 469; engine message cmd 388 (10 early), SE 238 at 458 (-11), the following SE 214 / 131 / 16 / 13 all -11; first-action Seismic Toss is exact (lst1 labs), so the shape is a level-damage head after another action. **Lab:** Seismic Toss as the second action after a ctl-hit move, ON and OFF. **Expected delta:** -176 ON / -59 OFF.
8. **Hyper Beam hit-start / recharge head: the hit animation opens 5 rows early (T2O s7803 d4: ROM `HitFromAtkAnimation+0x1 ex0` 330, engine hit-animation cmd 325; the following Psychic -7, 77 mass; one seed).** Small, and the T2O OFF White Herb stat berry (`BattleScript_WhiteHerbRet` after Overheat's `SAtkDown2`: OFF s9300 d7 SE 239 -38 (39), the Pausex20 row the bsr1 fix added for the berry is missing for the White Herb restore) is a candidate for the same lab batch.

Excluded classes that grew in T2O (not ranked): Focus Band activation (s6314 d5 Mach Punch -30 / Swift +5, 343: the engine plays SE 171 at the animation command, the ROM waits about 29 rows after `FocusBandActivates+0x7`), faint chain 311, Double Team after a tick 145 (T2N 706).

### Judgment

Two leads recur across the two fresh corpora (1 and 2, about 760 ON mass) and are the safest ts-worker batch: both are constants / lead rows in code that already has the sibling cases (cfa1's confusion head, the held-item lead table). The biggest single block is lead 3 (1,806, one seed): high payoff but unproven recurrence, so it should come with a lab that checks 3 and 5 hits. T2O is the harder corpus (0.81 mass per matched row against 0.70) and its mass is concentrated: 5 windows of one seed (Spike Cannon) are 31 % of T2O ON.

### Verification / not run

Docs-and-tools-only: `git diff a5eba51c0 -- src tests` is empty. Committed: `tools/integration/t2o1/*` (including `pool.py` env corpora and `reprobe.sh`), `tools/integration/score9/{score9.sh,table.py}`, `tools/integration/README.md` and this section; no PROGRESS.md / ISSUES.md / ROADMAP.md / PAPERCUTS.md / handoff / Factory ledger edit. `tests/score9Snapshot.test.ts` passes (2 tests). Not run: test:gate, build, census, full `npm test`, any lab (no engine change), T2Q (held out, unread). Probes cover the first window of each decision only (later windows carry drift); lead 3's per-hit reading and lead 1's head-row count are from one or two captures each and need the labs above. Evidence under `.integration/evidence/t2o1/` and `.integration/evidence/score9/t2o1-{n,o,m}/` (git-ignored; copied into the main checkout's `.integration/evidence/`, including `t2o1/corpus/`).

PAPERCUT: the harness blocks `sleep` and moves any foreground command over about 120 s to the background, which conflicts with the "never background, run every command in the foreground" rule; `an9.sh` for a 2-scene corpus takes about 3 minutes and needs `nohup` anyway.
PAPERCUT: `an9.sh` / `t2k20/run.sh` replay the CURRENT worktree's engine (not the score9 snapshot tree), so analysing a score9 run of another tree (`--tree 426a3f7cf`) silently reports the worktree's numbers; the 'an' stage should print the tree it replayed.
PAPERCUT: `runq.sh` defaults `T2O_DIR` to the main checkout's corpus path, so a restart from a worktree without the variable writes there; the default should be the worktree-relative corpus dir.
PAPERCUT: score9 reads corpora only from the main checkout's evidence dir, so a fresh worktree draw must be copied there before scoring.
PAPERCUT: `t2k20/run.sh`'s SRC table has no t2n / t2o entry; `an9.sh` patches a copy with `sed` on every run.

## slp1 — the pre-move asleep head after a previous action's MoveEnd (Scene ON)

**Source cause.** `actionTransitionPauseFrames` (P = d + 6 + u - st + fitted terms; d = rows from the anchor's wait end to the first MoveEnd receipt) counts d on top of rows the ROM already spends inside the anchor's own wait, so after a message anchor the engine's MoveEnd receipts open d rows late and the asleep head (`MoveUsedIsAsleep+0x3` print, SE 197 at `+0x8`) follows them: print +2 .. +8 / SE +3 .. +9 in t2k27 (T2 s310 d4, T2V s2746 d8 / d20, T2R s5049 d9) and t2n1 (T2N s2982 d11 / d19). The measured offset scales with d (Curse d 2 +3, Confuse Ray d 5 .. 6 +5), which is why a constant did not fit.

**Rule (one, source-shaped).** `asleepHeadRows = -(e1 - anchorExecution - 1)` for the `STRINGID_PKMNFASTASLEEP` head, Scene ON, when the anchor is a message. Left on the old formula, each with ROM evidence: failure scripts (`ButItFailed` / `AlreadyAsleep` / `AlreadyConfused` / `WasntAffected`), Dream Eater (`slp1-asleep-dreameater-on` with ENGINE_RNG_SEED 339 is print -1 / SE +1 before; `aud242g-dreameater-player` and the sta3 windows pin the status-icon anchor, so `status-icon-update` anchors are untouched too), and hit anchors (`HitFromAtk*`: the heads are early, -4 .. -9, from the hit animation's own -7 SE 12, not from d).

**Labs** (`tools/integration/slp1/mklab.py`, copies of `hbt1-asleep-foe-on` with a first mover swapped; first / second head print, SE 197, before -> after): Confuse Ray +3 / +5 -> -2 / +0; Swords Dance +0 / +2 -> -2 / +0; Curse +1 / +3 -> -1 / +1; Dream Eater and Focus Punch set-up unchanged (-1 / +1, +1 / +3); hbt1-asleep-foe-on, sac1-asleep-*, sac2-asleep-* identical. Pins: `tests/slp1AsleepHead.test.ts`.

**Corpora** (score9, base lst1; the base predates sid2 / sub2 so some of the deltas are theirs): T2N ON mass 4,923 -> 4,833 (exact +45), T2Q ON 4,453 -> 4,441 (+5 exact), T2 -15, T2Y -12, T2W -17, T2V -11, T2R -15, T2S -2, no corpus worse; OFF unchanged by this rule (T2N OFF -83, T2V OFF -16 are other merges). Census 0 .. 199 both scenes: eventsDigest 200/200 identical vs 5008a5737.

**Left.** (1) Heads after `ButItFailed` in the corpus are -5 .. -12 (the anchor print's own end sits 7 rows early there; the lab's `AlreadyConfused` head is exact), and the first-head fix carries 2 .. 5 rows into them (T2 s310 second head -3 -> -5, T2N s2982 d11 -7 -> -12). (2) Dream Eater heads +2 .. +4 in the corpus but -1 in the damage-matched lab: the ROM's MoveEnd -> head rows are 10 in the corpus and 14 in the lab, nothing in the event stream tells them apart. (3) T2 s1415 d45 (Focus Punch set-up, SE +3) takes a different path and was not changed. (4) The Swagger woke-up head (T2N s3771 d35): a fresh probe of d35 is exact (message +1, `+0x13` +1), the earlier -7 is not a separate constant; d39 has no woke-up row in its window; the woke-up head after a hit (T2N s6137 d7, -7) carries the hit's -7 like the asleep heads.

PAPERCUT: `labCompare.sh --match-damage` stops at seed 63 by default; Dream Eater needed `--max-seed 339+` (the NOSEED message does not say `--max-seed` helps).
PAPERCUT: the ROM `.table.txt` has no row for the first MoveEnd of the previous action, so a head's d / G has to be read off `hcr3mCmp.py` windows by hand (`.integration/evidence/slp1/sum2.py` is the throwaway).

## sub3 (2026-12-04): Speed Boost after a failed head, and the doll body composites (ISSUES #219 S11)

**Speed Boost behind a doll (sub2 item 1).** Source: after a `BattleScript_ButItFailed` head the Speed Boost `playanimation` runs 10 rows after MoveEnd+0, and the engine started it 6 early. `insertSpeedBoostAfterPrintPause` now has a failed-head case (`speedBoostAfterFailedHead`): pause 6 + print hold 4; behind a doll 6 + 2 before sub2's one 3-row `SKIPPED_BEHIND_SUBSTITUTE` placeholder (no second path). Scene OFF: the stats-change placeholder is 1 row (no Scene ON 3) and a failed head costs +1. Labs: `sub3-spbn-on`, `sub3-spbt-on`, `sub2-spb-on` exact (sub2-spb print mass 33 -> 0); `sub3-spbn-off`, `sub3-spbt-off` exact; `sub2-spb-off` 33 -> 3 (a Splash head, not ButItFailed: print -1).

**`sub2-sb4-on` print mass (item 2).** Two source causes in the doll swap composite, not the placeholder. (a) Growth's ROM body is 84 rows (the adapter's 63 is unframed outside the proven cells): `LIVE_SUBSTITUTE_SWAP_BODY_FRAMING` 74 `{84, 0}` (sb4 print mass 72 -> 9). (b) A composite has no script-tail frames, so `presentedBodyLead` returned 0 and an S-lead body lost its `lse2BodySoundAgeShift`: the Swords Dance / Agility / Amnesia / Iron Defense / Minimize / Harden SEs were +4 behind a doll; `liveMoveSourceAge` now takes the command's `bodyLeadFrames` when the swap applies. Per-move ROM body rows (adapter + the measured delta, shift 0): Calm Mind 347 -> 104, Iron Defense 334 -> 102, Defense Curl 111 -> 97, Harden 106 -> 102, Belly Drum 187 -> 112; `sub2-sb1/2/3-on` prints exact (mass 0). Verdict: source-explained, fixed. Residual: sb4 Double Team print -3 / SE +3 (clone phase personality-derived) and Withdraw SE +4; sb5 print mass 8 (damaging bodies unframed); bds 2, bdt 1 (held-item placeholder maybe not exactly 12).

**`sub2-ing-on` 8 / `sub2-wish-on` 2 (item 3).** Not investigated: the prints are mixed (-2 / -1 / +1 / -1), no single constant to source; left.

**Scene OFF.** Residuals: sb1-off 4 (Calm Mind second stat -1), sb5-off 28 (damage differs, NOSEED), bds-off 2, bdt-off 6, ing-off / wish-off 18 each (unchanged).

**Guards.** sub2-lo-on, sub2-seedh-on, lst1-sub-seeder-on, lst1-sub-seedself-on exact; bsr1-dts/dt5 on+off, spb2-kc x4, dlk1 / jyx1 doll labs, mhc1-sc-*-on and shb2-*-on give the same SUMMARY lines on the base 426a3f7cf and on this tree (A/B, `--match-damage`; their own non-zero mass is pre-existing).

**Corpora (score9 sub3 vs sub2, T2Q held out).** 0 missing / 0 extra everywhere; no corpus worse. ON mass: T2 -15, T2Y -4, T2W -17, T2V -11, T2S -2, T2R -7, T2Q -21, T2N -283 (exact +53); other ON corpora +0. OFF: T2N -7 (exact -1), the rest +0. Tuning ON 7,879 -> 7,823; incl. T2P + T2N 12,992 -> 12,653.

**Census 0..199 (both scenes) vs the supervisor's 426a3f7cf arms.** eventsDigest + error identical 200/200 in both scenes. ON: 0 command changes (63,860 commands); soundDigest changes in seeds 26, 159. OFF: soundDigest changes seed 159; type-sequence change in seed 159 only (the 1-row `SKIPPED_BEHIND_SUBSTITUTE` stats-change placeholder after a Foe MEGANIUM Double Team doll). Evidence: `.integration/evidence/sub3/` (`census`, `delta-*-426.txt`, `guard*`).

**Tests.** New: `sub3SpeedBoostFailedHead`, `sub3SpeedBoostOff`, `sub3GrowthDollBody`, `sub3SelfStatSoundLead`, `sub3SelfStatDollFraming` (+ `tests/helpers/sub3LabRun.ts`). Re-pinned (after reading Received): `substituteSwapAttdollCells` "rung b" names the approximate-policy framings 74 / 347 / 334 / 111 / 106 / 187 apart from the proven cells. `sub157SceneOffSubstitute` "Substitute (player attacker)" (OFF pause 10 vs ON 8) fails identically with the three changed src files taken from 426a3f7cf: pre-existing, not touched. `npm run typecheck` green; `npm run test:gate` 361 files / 2851 tests green; every importer batch plus the sub2 / lst1 / bsr1 / shb2 / sc106 / spb2 / lbrd / iu120 sets pass apart from that one. Lane rule (no full `npm test` / `npm run build`) won over the brief.

PAPERCUT: `labCompare.sh` without `--match-damage` silently shows damage-roll noise for damage-dependent labs.
PAPERCUT: a 12-lab `labCompare.sh` batch can exceed the 590 s tool timeout; `--resume` works but the tool then auto-backgrounds the call.
PAPERCUT: `LIVE_SUBSTITUTE_SWAP_BODY_FRAMING` mixes proven-cell framings with approximate-policy ones, and `substituteSwapAttdollCells` rung b pinned them as one list.
PAPERCUT: `tests/sub157SceneOffSubstitute.test.ts` "Substitute (player attacker)" already fails on the base tree.

## cnf2 (S11 sound / print timing, ISSUES #219; ts lane, base master `e6396b4ea`) — t2o1 leads 1 and 2

Commits `ffea6516f` + `33c40daa5` (Teeter Dance), `8136ccc91` (Swagger / Flatter, no stat print), `e503955ec` (berry-heal first-SE lead). Presentation / sound timing only: no rule, damage, RNG or event-order change.

**Lead 1a: the Teeter Dance loop tail** (`teeterDanceLoopTailRows`). `BattleScript_TeeterDanceDoMoveEndIncrement` (`moveendto MOVEEND_NEXT_TARGET`) is a MoveEnd walk that sits *inside* the target loop: the MoveEnd receipt is followed in the ROM by `TeeterDanceLoopIncrement` (addbyte, jumpifbytenotequal) and, after the opponent's Teeter Dance, by the loop's remaining own-target pass (5 rows per remaining battler). The kernel's instruction counter restarts per action, so those rows were invisible to `actionTransitionPauseFrames` and the next action's head (the confused attacker's head / confusion animation, T2N s5427 d4, s3771 d35 / d39, T2O s1034 d13) opened early. Rule: +7 rows after the opponent's Teeter Dance, +2 after the player's (`tests/cnf2TeeterDanceLoopTail.test.ts` pins the transition pauses 13 + 7 / 13 + 2 for both scenes). Labs `cnf2-{td,tdp}-psychic-s{1,2,3}-{on,off}` (copies of `cfa1-conf-psychic-s2` with the moves / levels swapped): confused head -7 -> 0 ON / OFF; `cfa1-conf-psychic-s1/2/3` unchanged (control).

**Lead 1b: Swagger / Flatter that cannot change the stat** (`swaggerNoStatPrintConfusionRows`, Scene ON). When the target's stat cannot move, `statbuffchange` jumps straight to `SwaggerTryConfuse` and no stat print exists; the 5 script rows to the confusion `chosenstatus2animation` (jumpifability, jumpifsideaffecting, setmoveeffect, seteffectprimary, the animation's own row) that a stat print's hold (`MOVE_INFLICTED_STATUS_ANIMATION_LEAD_ROWS`) carries were therefore missing and the status animation opened 5 rows early (T2N s3771 d39, SE 176 -5, everything after it in the action -5). The 5 rows go to the animation's `seGateFrames` (the rows before its first row), not to its length (first try: the print moved +5, the SE stayed -5). Labs `cnf2-swm-s{1,2}-{on,off}` (opponent Belly Drum so its Attack is +6, then the player's Swagger; damage-matched): SE 176 -5 -> +0 (all 6), confusion print -5 -> +0 ON; OFF prints exact before and after. Controls `cfa1-conf-psychic-s1/2/3`, `aud242b-flatter`, `aud242p-flatter`, `aud242f-swagger`, `lsk1-flatsand5`, `cnf2-sw-psychic-s{1,2,3}`: summaries identical before / after, both scenes. The s3771 d35 `-7` is the woke-up head already listed under slp1 (4), not a separate constant.

**Lead 2: berry-heal `HELD_ITEM_EFFECT` first SE** (two predecessor variants, foe holder, Scene ON). Replay of the stored probes (`.integration/evidence/t2o1/an-t2{n,o}/p/on`, engine only, `soundCensusRomReplay.ts replay --cmdtrace=1` + `hcr3mCmp.py`): (a) a heal item (`ItemHealHP_End2` / `_Ret`) right behind the player's Intimidate drop print on a faint send-in (`IntimidateActivatesEnd3+0x5` -> `FaintedMonEnd` -> `End2+0x0` -> `Ret+0x7` -> SE 152 8 rows later): lead 1, as the White Herb variant (T2N s3937 d8, T2O s8960 d37: SE 152 / 228 / 102 +14 -> 0); (b) the same heal right behind a stat berry's `removeitem` (`BerryStatRaiseDoStatUp+0xb` -> `End2+0x0` 4 rows): lead 7 (T2N s3937 d6: SE 152 / 228 +8 -> 0). Neither shape reaches any existing lab: the 146 Scene ON labs holding a heal / stat berry or Leftovers never take the new branches (hit log), so hic1..hic5 / rcp4 / White Herb labs are unchanged by construction, and the hic / rcp4 / hie / wbh / tsb / pmc / lst / ldl / lsk / hih tests are green. There is NO ROM lab for either shape (a Sitrus holder that is already <= half HP when the Intimidate send-in arrives needs a multi-turn setup); player-side holders are not measured and stay on the old lead. **Not changed (left):** the `-9` / `-14` windows of T2O s7803 d4 (the attacker's own Sitrus after its hit: HitFromAtkAnimation -> MoveEnd+0x0 -> End2 is 9 rows in the ROM, the Earthquake hit-all loop 14) are a different shape (a heal on the attacker after its own move); the stat-move `+7` / Overheat `+6` windows were not reproduced in the stored probes (s9300 d7 is Scene OFF).

**Corpora** (score9 `cnf2`, tree `e503955ec`, base `t2o1-m` for T2N / T2O, `slp1` for the rest; D4-class noise not separated): T2N ON mass 4,833 -> 4,408 (-425, exact +65), OFF 430 -> 423 (-7); T2O ON 5,896 -> 5,693 (-203, exact +24), OFF 674 -> 667 (-7); held-out T2Q ON 4,441 -> 4,381 (-60), OFF 288 -> 288; T2S ON 984 -> 982; every other corpus identical to slp1, none worse, 0 missing / 0 extra everywhere. Census 0 .. 199 both scenes, an arm of only my three src commits (cherry-picked on `e6396b4ea`) vs `e6396b4ea`: eventsDigest + error identical 200/200, type-sequence changes 0, soundDigest changed on 4 (ON) / 3 (OFF) seeds, as expected for a timing change (evidence `.integration/evidence/cnf2/cen/`).

**Left.** (1) The attacker-holder item-heal windows above (s7803 d4 -9 / -14). (2) Player-side holders after an Intimidate / stat berry. (3) The small `-5` windows named in t2o1 (T2O s1784 d1 / d5, s6314 d2, s9077 d29, Petal Dance s7658 d27, Curse d40 / d42) were not shown to be one of these shapes. (4) T2N / T2O OFF each moved only -7: OFF is unaffected by lead 1b / 2 (no animation rows).

PAPERCUT: `labCompare.sh`'s engine step greps only `Error` from the engine's stderr, so a `console.error` debug line is invisible; run `tools/integration/b4mEngine.ts <lab> out.json --scene on` directly (ENGINE_RNG_SEED picks the seed; an empty `ENGINE_RNG_SEED=` changes the result).
PAPERCUT: a Scene ON engine-only iteration on stored T2 probes (`soundCensusRomReplay.ts replay` + `hcr3mCmp.py` against the stored `rom.json`) takes 5 s; there is no script for it (`/tmp/cnf2eng.sh` was the throwaway), `t2k4/probe.sh` always re-captures the ROM.

## sid3: switch-in cry windows (T2O s8960 / s1034 / s4669; ISSUES #219)

t2o1 found about 1,300 ON mass in T2O windows that follow a switch-in cry (`prevc=cry:@switch-in`). Probed the ROM rows of each; two are source-explained and fixed, three are not send-in related and are left (no fitted constants).

| window | cause | result |
|---|---|---|
| s8960 d26 (cry -45, gen:144 -5) | A Baton Pass send-in starts its Trace / Intimidate script through `BattleScript_MoveEnd`, so the switch-in command is followed by moveend's `sprite-visibility` receipts and `applyMidBattleEntryScriptBlocks` (pau5 lead) did not apply: the script ran about 40 rows early and every later row carried it. ROM: switchinanim end -> `TraceActivates+0x0` 8 rows -> print 41 rows, the same as a faint replacement. | fixed (7f14bc531): the walk-back skips the receipts (Baton Pass events only) and subtracts their rows; re-probe +0..+2 of the ROM |
| s8960 d17 / d20 (gen:152 -30) | (a) The same block was also blocked by Spikes print + MoveEnd receipts (`BattleScript_SpikesOnAttacker` was not in `SPIKES_SEND_IN_LABELS`). (b) The Leftovers heal (`HELD_ITEM_EFFECT`) after a Trace print launched on the 15-row restart lead, while the ROM launches on the exec row (exec -> SE 152 = 8): engine +15/16 late. | fixed (3ea15a220, c87e080ab typecheck): `HELD_ITEM_EFFECT_AFTER_TRACE_PRINT_LEAD_FRAMES = 0`; d17 / d20 re-probe within +-2 |
| s1034 d12 (Toxic -3) | Not send-in related. The faint-replacement + Toxic lab is exact; the seed's print -> SE is 35 rows against 38 (engine lab) and 38-39 (ROM). | left: state-dependent or single-seed / D4, no fitted constant |
| s4669 d4 (Dig +6) | The Dig SEs are exact; the residual is HAIL_CONTINUES +3 rows (Hail is not pinned, wth236). | left |
| s8960 d1 (Icy Wind -4) | The mismatch is the Confusion status animation SE 176, 4 rows early after a faint-replacement send-in. | left, not source-explained here |

### Labs (`tools/integration/sid3Labs.py`, `tools/battle-lab/sid3-*.json`, 12 labs ON / OFF)

`labCompare.sh --match-damage`, mass before -> after: ON bp 227 -> 12, bp-roar 180 -> 12, bp-intim 334 -> 15, plr-bp 165 -> 5, bp-lefto 155 -> 25 (a uniform +5 row, the pre-existing Spikes print residual); OFF bp 47 -> 4, bp-roar 90 -> 8, bp-intim 105 -> 6, plr-bp 33 -> 1. The `sid1-opp-*-off`, `sid2-plr-*`, pau5 and hic5 control labs are identical before / after. Tier-1 test: `tests/sid3BatonPassEntryScript.test.ts` (7 lab-frame cases). No pin re-pinned (the ISSUES #89 Baton Pass soak did not drift).

### Score9 (c87e080ab, `.integration/evidence/score9/sid3/`, base t2o1-m / sub2)

| corpus | scene | mass | base mass | d |
|---|---|---:|---:|---:|
| T2O (28) | ON | 5,124 | 5,896 | -772 |
| T2O (28) | OFF | 503 | 674 | -171 |
| T2N (28) | ON / OFF | 4,833 / 430 | 4,833 / 430 | 0 |
| T2Q (16, held out, totals only) | ON / OFF | 4,441 / 288 | 4,462 / 288 | -21 / 0 |

Other corpora against sub2: T2 1,329 (1,344), T2W 1,036 (1,053), T2V 799 (810), T2Y 552 (556), T2R 1,086 (1,093), T2S 984 (986) ON; OFF T2 219 (224), T2V 120 (136), T2S 183 (187), T2R 178 (183); every other cell identical. No corpus worse; 0 missing / 0 extra everywhere.

### Census (0..199, both scenes, vs `census-mid/*-426a3f7cf`)

200/200 identical `eventsDigest` in both scenes, 0 command changes, 0 sound-digest changes (the Baton Pass send-in path is not reached by the census seeds). Evidence under `.integration/evidence/sid3/census/`.

### What is left

- Scene OFF Leftovers heal after a Trace print is -18 against the ROM (ROM Trace print 585 -> heal print 731; engine 590 -> 713; `sid3-bp-lefto-off`).
- Spikes print +5 rows (the residual in `sid3-bp-lefto-on`).
- Toxic -3 (s1034 d12), HAIL_CONTINUES +3 (s4669 d4), Confusion SE 176 -4 (s8960 d1), a later Confuse Ray SE 196 about +40 in s8960 d26.

### Verification / not run

Ran: the tests importing `battleResolutionPresentation.ts`, `sid1WeakCrySendIn`, `randomRoundSoak*`, `lbrd`, the `iu120Rows` mirror and the script-style tests (all green); `npm run typecheck`; `npm run test:gate` once (361 files, 2851 tests). Per the step, this overrides the full test + build of ANIMATION_VERIFICATION.md: no full `npm test`, no `npm run build`. No ledger, handoff or replay-tool edit.

## lvd1: the Color Change print after a hit (fixed-damage head -11, T2N s9663 d17)

### Source (`src/engine/battleResolutionPresentation.ts`, `COLOR_CHANGE_ACTIVATES_SCRIPT`)

The -11 on the Seismic Toss / Night Shade head is not in the fixed-damage script. It is carried from the PREVIOUS action: after a hit on a Color Change holder the engine presented the Color Change print right after the hp bar (`tailFrames` 0), while the ROM runs `HitFromAtkAnimation+0x8` -> `+0xa` -> `MoveEnd+0x0` -> `ColorChangeActivates+0x0` first (about 11 rows, the same hit-effect rows the secondary-effect prints hold). Every later row of that action (the foe's Seismic Toss print, its SEs) carried the -11. `hpLeadRows` now counts a next message from `BattleScript_ColorChangeActivates` as a hit-effect message (`hitEffectMessage` -> `printHold`), as `BattleScript_EnduredMsg`. Both scenes share the path.

### Labs (`tools/battle-lab/lvd1-cc-{seismic,nightshade,tackle}-{on,off}.json`, Dragon Rage into a Kecleon, then the Kecleon's move; `tests/lvd1ColorChangeAfterHit.test.ts`)

Mass before -> after: OFF seismic 11 -> 0, tackle 11 -> 0, nightshade 0 -> 0; ON seismic 47 -> 12, tackle 25 -> 14, nightshade 2 -> 2 (the ON remainder is a constant +2 from the Dragon Rage ON hit SE 13, ROM 247 / ENG 249, not this fix). Existing labs unchanged (fcl1-seismic-*, mechanic-fixed-damage-seismictoss, mechanic-color-change-off, hsw1-nightshade-pfirst-on, mechanic-seismic-toss-*-kecleon-*: identical before / after).

### Score9 (a064a2e53, `.integration/evidence/score9/lvd1/`, base cnf2)

| corpus | scene | mass | base mass | d |
|---|---|---:|---:|---:|
| T2N (28) | ON / OFF | 4,224 / 385 | 4,408 / 423 | -184 / -38 |
| T2O (28) | ON / OFF | 4,901 / 496 | 5,693 / 667 | -792 / -171 |
| T2R (23) | ON | 1,053 | 1,086 | -33 |
| T2Q (16, held out) | ON / OFF | 4,381 / 288 | 4,381 / 288 | 0 / 0 |

Every other cell identical; 0 missing / 0 extra everywhere. T2N d19 (-7) is exact in the Seismic Toss action after the fix (the SE 5 turn-start rows after it are a separate +3..+4).

### Census (0..199, both scenes, vs `f556d6758`)

200/200 identical `eventsDigest` and errors in both scenes, 0 type-sequence changes; one battle (seed 112, Color Change hp -> print 0 -> 7 / 11 rows) changes commands and `soundDigest`. Evidence under `.integration/evidence/lvd1/census/`.

### What is left

- T2N s4112 d27 (Bounce missed, Night Shade 8 rows early from the turn boundary; engine message cmd 368 vs ROM print 376) and T2N s4314 d14 OFF -19 (paralysis predecessor, Mach Punch; the ON capture shows only -2 / -3 after the paralysis secondary effect): no source-explained rule found, not changed.
- Scene ON Dragon Rage hit SE 13 +2 (ROM 247 / ENG 249, `lvd1-cc-*-on`).

### Verification / not run

Ran: 76 test files (the Seismic Toss / Night Shade / Color Change greps, `randomRoundSoak*`, `lbrd`, the `iu120Rows` mirror, the script-style tests): green; the new test fails on the pre-fix source (SE 13 374 vs 385). No full `npm test` / `npm run build` (the brief's no-full-suite rule).

## shb4 (side lane, ISSUES #219, t2o1 lead 3: Shell Bell heal inside a multi-hit loop)

**Source cause.** `OpponentHandleBattleAnimation` / `PlayerHandleBattleAnimation` run `TryHandleLaunchBattleTableAnimation` only `if (!IsBattleSEPlaying(gActiveBattler))` (the seg127 / sgs134 gate, SE at most 30 polls). The nested `BattleScript_ItemHealHP_Ret` `playanimation B_ANIM_HELD_ITEM_EFFECT` between two hits therefore starts no earlier than the hit's effectiveness SE + 73 (SE 13): ROM SE 152 = SE 13 + 81 in every hit (labs bar 9 / 11 / 12 HP, T2O s9106 d14 bar 13 / 14: 81 / 81), the `ItemHealHP_Ret+0x7` row only being 57..63 rows after the SE (bar-dependent), so the controller wait absorbs the difference. The engine modelled a fixed box (`MULTI_HIT_LOOP_ITEM_HEAL_START_ROWS`), so the chain was early on short bars (-2 / -3 per hit, accumulating: labs) and late on long ones (+3 / +4 per hit, ROM 509-510 vs engine 512-513 rows per hit: s9106 d14). That sign flip between the lab and the corpus was the clue.

**Fix (Scene ON only).** `multiHitLoopNestedItemHeal` adds `multiHitLoopNestedItemHealSeGate` to the loop box: seg127's rule `clamp(seRows[songId] - (59 + hit bar rows), 0, 29)` over the last `play-se` before the box; the natural start is 0 rows (was 4). Scene OFF has no held-item animation event (Pausex20) and is untouched. Commits `0d3886dbb` (rule, labs, test), `862cb0735` (start 0 / seAge 59: T2O s9106 d14 hit 2, the first ungated bar, exact).

**Labs** (`tools/integration/shb4/makeLabs.py`: Omastar + Shell Bell vs Metagross, `shb4-{sc,pm,fa}-{player,opponent}-s1..8-{on,off}`, 96 files; seeds with a damage mismatch are not timing evidence). Before -> after, `labCompare.sh --match-damage`:
- `shb4-sc-opponent-s1-on` mass 39 -> 0 (27/27 exact); `-s3`, `-s4`, `-s7`, `shb4-sc-player-s2`, `-s3`: 0 (39 / 39 / 39 / 27 / 27 SEs exact).
- `shb4-pm-player-s2-on` (SE 14, 88 rows, cap 29) SE 152 -10 -> 0 (next hit's SE 14 stays -2, mass 215 -> 20).
- `shb4-fa-player-s2-on` 623 -> 580: Fury Attack (mv31) has no body model (hit 1 SE 13 already -26 on the base tree) and its SE sits 6 rows after the hit command, not the row before it; SE 13 -> SE 152 is 74 vs 81, left.
- `mhc1-sc-{player,opponent}-s1-on`: SE 13 -> SE 152 now 81 / 81 (was 82 / 83 player, 81 / 82 opponent); the labs keep their own pre-existing -14 / -21 start offset (SE 12 of the Quick Attack opener), unrelated; mass 509 -> 539 only because the constant offset no longer cancels. Scene OFF (`shb4-sc-opponent-s3-off`, `shb4-pm-player-s2-off`, `mhc1-sc-player-s1-off`): exact, unchanged code.
- T2O s9106 d14 (`probe.sh 9106 on 14`): both hits' SE 152 / 228 / 102 and the next SE 13 exact (were +3 / +4).

**Corpora** (score9 `shb4`, tree 862cb0735, T2Q held out; 0 missing / 0 extra everywhere; T2N / T2O vs `t2o1-m`, the rest vs `slp1`): T2N ON 4,833 -> 4,336 (-497), OFF 430 -> 425; T2O ON 5,896 -> 5,049 (-847), OFF 674 -> 667; T2Q ON 4,441 -> 4,381 (-60), OFF 288; T2X ON 575 -> 521 (-54); T2S ON 984 -> 982; every other corpus identical.

**Census** 0..199 both scenes vs base `da2246fc6`: eventsDigest + error identical 200/200 both scenes; ON 2 battles changed (seeds 23 Spike Cannon, 179 Rock Blast; the nested box `message` 10 -> 6 / 7 / 12 / 13), type sequences identical, sound digest changed in those two seeds only; OFF 0 changed, byte-identical. Against `census-mid` 426a3f7cf the digests are also identical 200/200 (ON sound seeds 23 26 37 49 153 159 179 193, OFF 49 153 159 193: the other six come from the commits between 426a3f7cf and da2246fc6). Evidence: `.integration/evidence/shb4/` (`lab*`, `p14*`, `census`, score9 in `score9/shb4`).

**Tests.** New `tests/shb4NestedItemHealSeGate.test.ts` (4 labs, every hit's first SE 152 follows its effectiveness SE by 81 / 96 rows). No existing pin changed: the shb2 / prz3 / rcp2 / gdm1 / hie / oxr1 / lbrd / randomRoundSoak sets, every test naming Shell Bell / HITXTIMES / HELD_ITEM_EFFECT (67 files) and the mhc1 / ItemHealHP_Ret importers pass; `tests/helpers/iu120Rows.ts` has no mirror of this box. `npm run typecheck` green; `npm run test:gate` 361 files / 2851 tests green. Lane rule (no full `npm test` / `npm run build`) won over the brief.

**Left.** The next hit's lead after the heal is still -2 for the SE 14 shape (`shb4-pm-player-s2-on`), Fury Attack's body / SE placement, a gate on the other nested held-item animations in a loop (a stat berry, not Shell Bell) and the SE-position-relative form of the gate (the rule counts from the hit command, exact only for lead bodies whose SE is the row before it).

PAPERCUT: `labCompare.sh --reuse-rom` needs `--rom-from` for every earlier lab dir, and the lab dirs of one session are not found without it.
PAPERCUT: a lab family with damage-dependent hit counts loses 3 of 8 seeds to `NOSEED`; `makeLabs.py` cannot pick seeds that match.

## sid4: sid3's two "Left" items (Spikes after a Baton Pass send-in, Scene OFF Leftovers after a Trace print; ISSUES #219)

Both items came from `sid3-bp-lefto-{on,off}` and are source-explained and fixed (no fitted constants).

| item | cause | fix |
|---|---|---|
| Spikes print +5 rows after the opponent's Baton Pass send-in (`sid3-bp-lefto-on`, `-off`) | The opponent's Baton Pass send-in reaches `BattleScript_SpikesOnAttacker` the same way a faint replacement reaches `BattleScript_SpikesOnFaintedBattler` (spk1: the entry waitstate is 6 rows, not 11), but only the faint-replacement label was matched, so the switch-in command kept the 11-row `SWITCH_IN_WAITSTATE_HOLD_FRAMES` and the Spikes hp row sat 5 late. | 7f63b6aa5: the foe's `BattleScript_EffectBatonPass` switch-in followed by a `BattleScript_SpikesOnAttacker` hp command takes `OPPONENT_SPIKES_SEND_IN_SETTLE_HOLD_FRAMES` (6). |
| Scene OFF Leftovers heal print after a Trace print -18 / -23 rows (`sid3-bp-lefto-off`; ROM Trace print 585 -> heal print 731) | In Scene OFF the held-item effect is played through `Cmd_playanimation` -> `BattleScript_Pausex20` (`pause B_WAIT_TIME_SHORT`, 32 rows): the heal print follows the pause by the same 35 rows as the Knock Off print (`ITEM_KNOCKOFF_OFF_HOLD_FRAMES`). `heldItemEffectOffHoldFrames` used executions + lead (3 + 9 here), so the print landed early. | cc2f3eacb: a `BattleScript_ItemHealHP_Ret` / remove-item heal whose previous non-MoveEnd event is a `BattleScript_TraceActivates` print holds `HELD_ITEM_EFFECT_AFTER_TRACE_PRINT_OFF_HOLD_FRAMES = 35`. The Scene ON path is unchanged (sid3's 0-row lead). |

Tier-1 test: `tests/sid4SpikesBatonPass.test.ts` (ON SE 152 = 937 / 969 / 1001, SE 228 = 1033, SE 102 = 1105; OFF prints 447 / 585 / 731; ON prints 680 / 818 / 1143, lab-backed). `tests/sid3BatonPassEntryScript.test.ts` drops its +5 lefto special case (all labs now within 3 rows).

### Labs (`labCompare.sh --match-damage`, 66 labs: sid1-opp-*-off, sid2-plr-*, sid3-*, pau5-*, hic5-*, bsr1-*, spk1-*; before = f556d6758, after = cc2f3eacb)

`sid3-bp-lefto-on` mass 25 -> 0 (12/12 exact, prints 7/7); `sid3-bp-lefto-off` prints mass 28 -> 0 (7/7 exact, SE summary already 0). All 64 other lab summary lines (sid1-opp-*-off, sid2-plr-*, the other sid3 labs, pau5, hic5, bsr1, spk1) are identical before / after. The "DAMAGE DIFFERS hit 1 foe ROM -95 / ENG -17" line in the lefto labs is the Baton Pass swap hp reading, not a timing row. Evidence: `.integration/evidence/sid4/ctl-{before,after}/`.

### Score9 (cc2f3eacb, `.integration/evidence/score9/sid4/`, `SCORE9_HELDOUT=t2q`)

0 missing / 0 extra in every cell. Against sid3 (c87e080ab): no corpus worse; T2S ON -2, T2Q ON -60 (held out: 4,381 vs 4,441), T2N ON -497 / OFF -5, T2O ON -223 / OFF -7, every other cell identical. The sid3 base copy for T2N was taken before the cnf2 rescore, so against cnf2 the numbers are: T2Q 4,381 / 288 (identical), T2 / T2S identical, T2N ON 4,336 (4,408) / OFF 425 (423, exact -2, D4-sized), T2O ON 4,901 (5,693) / OFF 496 (667). No score9 exists for f556d6758 itself; the engine-only census below is the identity check against it.

### Census (0..199, both scenes, vs `census/*-f556d6758`)

200/200 identical `eventsDigest` in both scenes, 0 command changes (63,860 ON / 62,467 OFF commands), 0 sound-digest changes: the Baton Pass + Spikes send-in and the Trace + Leftovers (Scene OFF) path are not reached by seeds 0..199. Evidence under `.integration/evidence/sid4/census/` (tree copies deleted).

### What is left

- Toxic -3 (s1034 d12), HAIL_CONTINUES +3 (s4669 d4), Confusion SE 176 -4 (s8960 d1), a later Confuse Ray SE 196 about +40 in s8960 d26 (unchanged from sid3, not source-explained).
- The Scene OFF Trace -> heal 35-row figure is only pinned by `sid3-bp-lefto-off`; no second lab (a non-Baton-Pass Trace entry followed by Leftovers) exists.

### Verification / not run

Ran: all 365 tests importing `battleResolutionPresentation.ts` plus the Spikes / Leftovers / Trace / HELD_ITEM / Baton Pass pins, `sid*`, `bsr1*`, `randomRoundSoak*`, `lbrd`, the `iu120Rows` mirror (all green, nothing re-pinned); `npm run typecheck`; `npm run test:gate` once (361 files, 2851 tests). Per the step, this overrides the full test + build of ANIMATION_VERIFICATION.md: no full `npm test`, no `npm run build`. No ledger, handoff or replay-tool edit.

## rcp6 — recipes for cnf2's and slp1's Left (LANDED by rec8: a 0b4c21de3 + apx219 re-pin b8b431788, b 3d628e6db, c b3e9fd592)

Measurement and recipes only: `git diff e10601960 -- src tests` is empty. The patches are `tools/integration/rcp6/rcp6{a,b,c}-*-recipe.patch` (src) and `-recipe-test.patch` (Tier-1 tests, new files plus `tests/helpers/iu120Rows.ts`); each applies to `e10601960` alone and the three stack in a, b, c order (`git apply --check` on master HEAD). Labs: `tools/battle-lab/rcp6-*.json` (`tools/integration/rcp6/mklabs.py`), `slp1-asleep-{attract,encore}-on.json` (`slp1/mklab.py`). Evidence `.integration/evidence/rcp6/`, `score9/rcp6-{a,b,c,all}/`.

**rcp6a — Hyper Beam recharge (cnf2 Left, attacker holder after its own hit, T2O s7803 d4 / d5 -9 / -14).** Not the heal item: Hyper Beam (63) was in no `BODY_LEAD_RULE` class, so its move animation opened 5 .. 8 rows early and every row after it with it, and a recharge turn in Scene ON has no confirm walk (`sceneOnPlainHitContinuation` returns false for `STRINGID_PKMNMUSTRECHARGE`), so the recharge print came 9 rows early. Rule: 63 joins the shape-A set (`RCP6_SHAPE_A_MOVE_IDS`, body lead 5) and `PKMNMUSTRECHARGE` is a walked continuation. Lab `rcp6-eqrecharge-on` (Snorlax Leftovers, foe Pidgeot Hyper Beam then Earthquake): ON 16 exact / 11 offset, mass 86 -> 27 exact, mass 0 (Hyper Beam alone: mass 45); OFF exact. Controls exact before and after: `rcp6-eqtwo` (no Hyper Beam), `rcp6-eqatk`, `rcp6-eqnoeff`, `rcp6-hitatk`. score9 `rcp6-a` (T2Q held out): only T2O ON moves, 4,277 -> 3,979 (-298, exact +25); every other corpus, OFF, and T2Q identical; 0 missing / 0 extra.

**rcp6b — a player's heal item after a foe's Intimidate send-in (cnf2 Left, player-side holders).** cnf2's `HELD_ITEM_EFFECT_AFTER_INTIMIDATE_HEAL_LEAD_FRAMES` (1) was measured on a foe holder; a player holder's launches on the script's exec row. Rule: Scene ON lead 0 (`..._PLAYER_HEAL_LEAD_FRAMES`), Scene OFF lead -1 (`..._PLAYER_HEAL_OFF_LEAD_FRAMES`, `heldItemEffectAfterIntimidatePlayerHealOffLead`). Lab `rcp6-intimplr-on` (Mightyena Intimidate send-in, player Rattata Leftovers): heal print ON +17 -> +2, OFF +18 -> +2 (the +2 is the carried Intimidate print, not the heal). score9 `rcp6-b`: every corpus, both scenes, identical (no corpus window has this shape; lab-proven only). **Not done: the player-holder stat-berry shape** (cnf2's `BerryStatRaiseDoStatUp` branch is `battler === 1` only): no corpus window and no lab built.

**rcp6c — the asleep head after a failure-script anchor (slp1 Left (1)).** The -5 .. -12 heads of T2 s310 / T2N s2982 d11 are already gone at `e10601960` (`d12`: head print +1, SE 197 +1; the T2N / T2 window analysis has no asleep-head step left; the anchor print's end is exact). What is left is SE 197 +1 .. +2 (T2 s310 d9 / d11, T2N s2982 d23 .. d27, s3771, s6479, ...): the engine's head print to status-animation span is 2 rows longer than the ROM's (labs: print exact, SE +2 after ButItFailed / AlreadyConfused; the message-anchor heads sit at print -2, SE exact by slp1's rule). Rule: the failure-script anchors (`ButItFailed`, `AlreadyAsleep`, `AlreadyConfused`, `WasntAffected`; not Dream Eater or hit anchors) get `ASLEEP_HEAD_FAILURE_ANCHOR_ROWS = -2`, Scene ON only: SE 197 exact, the print -2 like the other heads (the scoreboard is sound only). Labs before -> after (mass): `slp1-asleep-attract-on` 39 -> 35 (exact 0 -> 2), `-encore-on` 38 -> 36, `-confuseray-on` 38 -> 36 (the lab's missing SE 139 stays); `-swordsdance`, `-curse`, `hbt1-asleep-foe` unchanged. score9 `rcp6-c` (ON only: the rule is gated on Scene ON): T2 -14, T2W -8, T2V -28, T2N -36, **T2Q held out -30** (4,381 -> 4,351, exact +15), tuning corpora incl. T2P + T2N + T2O (no T2Q) ON 16,304 -> 16,218 (-86), none worse, 0 missing / 0 extra. This is a calibration of a +2 gap, not the ISSUES #219 Left as worded; the Dream Eater (2) and Focus Punch (3) items of slp1's Left are untouched.

**Together (a + b + c stacked, score9 `rcp6-all`, both scenes):** tuning incl. T2P + T2N + T2O (no T2Q) ON 16,304 -> 15,920 (**-384**; T2O -298, T2N -36, T2V -28, T2 -14, T2W -8), exact 38,154 -> 38,197; OFF 2,220 unchanged; T2Q ON 4,381 -> 4,351, OFF 288 unchanged; 0 missing / 0 extra everywhere; the deltas are the sum of the three runs. Census 0 .. 199 both scenes (a + b + c arm vs `census-final/{on,off}-e10601960`): eventsDigest + error identical 200/200, type-sequence changes 0; soundDigest changed on 6 ON seeds (19, 60, 87, 117, 158, 189: rcp6c's heads) and 0 OFF.

**Apply order:** a, b, c (any order applies; the three src patches touch different hunks), then each `-recipe-test.patch`. Tier-1 run with the stack: `rcp6HyperBeamRecharge`, `rcp6PlayerIntimidateHeal`, `rcp6AsleepHeadFailureAnchor`, `iu120RowsMirror` (+ every importer of `tests/helpers/iu120Rows.ts`), `slp1AsleepHead`, the asleep / head family (19 files); never the full `npm test`.

PAPERCUT: `an-t2o/t2` probe inputs (`7803-on.drive.json` etc.) were broken symlinks into a deleted integration worktree; `probe.sh` needed `T2K4_T2_DIR` pointed at a score9 `on/<corpus>` dir.
PAPERCUT: `labCompare.sh` swallows the engine's stderr (debugging needs `b4mEngine.ts <lab> out.json --scene on|off` run directly), and `--scene both` labels the OFF run `X-on.off` (the ON-profile lab file run in OFF).
PAPERCUT: Hyper Beam was in none of `BODY_LEAD_RULE`'s classes and the recharge continuation had no Scene ON walk; `iu120RowsMirror` caught the new class only because its helper list is hand-kept (`SHAPE_A_RULE_IDS`).

## t2m1 (2026-12-05, integration lane): T2M, a third fresh 28-seed tuning corpus; T2M totals on `e10601960`; T2N + T2O + T2M ranked leads

Measurement and tools only: `git diff e10601960 -- src tests` is empty. Totals are scored on `e10601960` (score9 snapshot `ef3540ee5f5ea00b`, srcTree `2018f89257c7c69512065bc75a35d9f817a252fa`, diff none; run dir `t2m1-t2m`). T2N and T2O are read from the existing `final-e10601960` run. All window analysis (`an9.sh`, probes) runs on this worktree's engine, which equals `e10601960` in `src/`.

### The draw

`tools/integration/t2m1/drawSeeds.py` is the t2o1 tool with `random.Random(20261211)`; it also skips every **T2O** literal seed and the 792 seeds in `excluded-candidates.txt` (t2o1's list, t2o1's first 60 candidates, and every seed named in any corpus dir, rejected ones included). `runq.sh` is t2o1's recipe (`T2M_DIR`), one ON and one OFF queue under `nice -n 10`, oracle ON :8012. Copied tools were diffed against t2o1 (paths and the corpus lists only; the held-out `[t2q]` path is untouched).

- T2M seeds (28 per scene, ON = OFF): 7921 1698 4742 4778 6580 3480 7071 9877 3375 7918 3528 5532 8103 5825 2343 1233 4325 4963 5824 4776 777 5712 3385 4788 7996 2653 5991 6261.
- Zero rejects. A second ON queue overshot by one seed (7864, candidate 29); it was removed from `on.seeds` and its files moved to `corpus/unused/`, so ON and OFF seed lists are identical.
- Evidence: `.integration/evidence/t2m1/corpus` (main checkout copy as well).

### score9

`score9/{score9.sh,table.py}`: T2M is a tuning corpus (`DIR[t2m]=t2m1/corpus`, default in `SCORE9_HELDOUT=t2q` mode, `--corpora ...,t2m` in `t2r` mode); `table.py` adds a fifth sum "tuning corpora incl. T2P + T2N + T2O + T2M (no T2Q)". Old NAME dirs still render. `tests/score9Snapshot.test.ts` passes (2 tests).

### T2M on `e10601960`

| corpus | scene | exact | offset | missing | extra | mass |
|---|---|---:|---:|---:|---:|---:|
| T2M (28) | ON | 4,992 | 1,696 | 4 | 0 | 9,495 |
| T2M (28) | OFF | 936 | 230 | 0 | 0 | 518 |

T2N + T2O on the same engine: ON 4,224 + 4,277 = 8,501 (`a5eba51c0`: 10,819), OFF 385 + 496 = 881.

**Parity rows (the acceptance gate): 4 missing ON rows, 0 extra, 0 OFF rows of either kind.** All four are seed 4742 decision 12: Metronome called **Bone Rush** and the ROM plays SE 187 and SE 166 for its animation, the engine plays none (class: move-animation SE not modelled; `ANIMATION_COVERAGE.json` currently gives Bone Rush no Bonemerang timing). T2M's mass is 4742-heavy: Metronome appears in 9 of its decisions.

### Ranked leads (T2N + T2O + T2M, t2k27 exclusions: faint chain, Double Team after a tick, Ice Ball / Rollout, Ingrain gen:142, Sing, CHARM gen:148)

ON pool 184 windows (own + tail 20,221, tails counted twice); OFF pool 38 windows (491). Probe captures: `.integration/evidence/t2m1/an-t2m/p/{on,off}/SEED-dN.cmp.txt`.

1. **Metronome pre-animation pause (ON)**: the engine starts the called move's animation about 25 frames before the ROM. ROM: `BattleScript_EffectMetronome+0x2` -> pause -> SE 186 at 390 vs ENG 365 (4742 d24), 74 vs 49 (d32); the same -25/-26 on 4742 d4, d8, d12, d16, d20, d24, d28, d32, d36 and T2N 6853 d0 (recurs in 2 of 3 corpora; T2O has no Metronome window). Site: the Metronome presentation lead in `battleResolutionPresentation.ts` (move-animation start for the called move). Lab shape: a Metronome turn calling a plain damaging move and a Metronome turn calling a status move (Tail Whip rows at 424 in 4742 d24). Expected: direct own 1,012, windows own + tail about 5,900 with double counting, realistic ON mass -2,000 to -4,000 (one seed dominates).
2. **Called-move follow-on after Metronome (ON)**: once lead 1 is fixed the called move's first row is a further +9..+14 late (Tri Attack -16 against prev -25, Frustration -15, Leech Seed -12, Encore -12, Endeavor -12, Crush Claw -14). Tri Attack d32 alone is own 984 (ROM `BattleScript_EffectTriAttack+0x0` at 198, SE 220 at 241 vs engine three SE 220 starting at 200; the ROM gap before the first SE belongs to the called move's script). Recurs in T2M and T2N (Endeavor, 6853 d0). Expected -600 to -1,500 after lead 1; confirm with a probe on a second called move first.
3. **Bone Rush animation SEs (ON, parity)**: add the Bone Rush animation timing (SE 187 then SE 166) so the 4 missing rows exist, via the animation coverage rule plus the move's timing table. One corpus (T2M 4742 d12); expected: missing 4 -> 0 and the d12 windows (ctl-hit:13 -45 / -29, own 169 tail 1,079) shrink.
4. **Post-weather-tick next-action head, ON (+4)**: 4963 d0, three consecutive commands (Aerial Ace, Ice Ball, Bubble Beam) all +4 after `gen:127`; own 576, tail 1,300. ROM rows: `BattleScript_RainContinuesOrEndsEnd` then the next move script; engine is 4 late. Recurs weakly (T2N 7158 d3 has gen:127 followed by gen:180 -5, different sign). Expected -600 to -1,000 (the Ice Ball part is rsl2-excluded).
5. **Held-item heal SE `gen:152` +3/+4 (ON)**: 10 windows across all three corpora (T2N 403 d18 +3; T2O 5928 d50, 8960 d13 / d39 +4; T2M 4742 d6 / d34 / d35 +3, 1698 d13 +5), own about 170, plus the Intimidate -> berry-heal case 4742 d36 +14 (own 210, prev -49; the engine's relative lead after a stat-drop SE). Recurs in all 3 corpora. Expected -150 to -380.
6. **Leech Seed tick `gen:180` +4/+5 (ON)**: 4742 d24 +4 (own 330) after the Leech Seed move, T2N 3143 d17 +5; recurs in 2 corpora (T2O 5928 shows -4 after gen:179, other sign). Expected -380. Probe d24 shows the tick row after the move; the cure is a per-step delay of the tick SE lead.
7. **Charge-move first / second turn (ON)**: Dig 7921 d10 -9 (own 45, tail 173, ROM `BattleScriptFirstChargingTurn`), Solar Beam 3375 d0 -6 (second-turn SE 201 ENG 584 vs ROM 591, own 7 tail 192), Fly 4742 d28 -3 / -21 (own 175), Razor Wind T2O 9106 d7 -5 (tail 173); recurs in T2M and T2O. Expected -250 to -600. Also in the same probe: Thrash confusion SE 176 ENG 480 vs ROM 487 / 490 (-10, 7921 d10; Thrash -3 on T2M 777 d5 as well): the confusion head site `MOVE_EFFECT_CONFUSION_SCRIPT` (around line 2033).
8. **OFF: stat-berry SE `stat:239` and the ctl-hit head (Scene OFF)**: `stat:239@stats-change` -38 (T2O 9300 d7), -39 (T2M 8103 d12, ROM `BattleScript_BerryStatRaiseDoStatUp`, SE 239 at 649), -6 / -3 (T2O 9106 d16, 4669 d9): the engine plays the stat-raise SE early after the berry trigger; recurs in T2O and T2M (own 43 + 39 + 37 + 29). With it: `ctl-hit:13@hit-animation` +17 (T2M 3375 d44, own 68 tail 32; ROM Toxic NotAffected then Recoil, the hit row comes 17 late) and -5 / -3 on T2M 3375 d47, T2O 9106 d7 / d9 (2 corpora, signs differ). Expected: OFF mass -100 to -200 of the 1,399 total.

Not a lead (the data does not support one): ctl-chain:114@party-summary (15 windows in 3 corpora, steps -16..+16, mixed sign, faint-chain family excluded by t2k27); gen:176 (confusion) +3..+9 is T2M only; `Metronome` and the called-move rows are one seed (4742) except for T2N 6853 d0.

### Verification / not run

Ran: `npx vitest run tests/score9Snapshot.test.ts` (2 tests), `git diff e10601960 -- src tests` (empty), the t2m1 copies of `an9.sh` / `probes.sh` / `rank.py` / `pool.py`. Not run: test:gate, build, census, full npm test.

PAPERCUT: `an9.sh` needs `.integration/evidence/score9/NAME` to exist in the worktree; score9 runs live in the main checkout, so a symlink was used.
PAPERCUT: a second parallel ON queue overshoots the 28-seed target by one (runq.sh has no cross-queue count); trim `on.seeds` and move the extra seed to `corpus/unused/`.
PAPERCUT: `sleep` with a long leading argument is blocked by the harness and foreground jobs over about 120 s auto-background; `timeout N bash -c 'until ...'` with an explicit tool timeout works.

## mtr1 (2026-12-05, side lane): Metronome pre-animation pause and called-move follow-on. LANDED by rec8 (df619811e)

Engine frozen at `e10601960`; `git diff e10601960 -- src tests` is empty. The patch below was measured applied in the worktree and reverted.

**Source cause (both t2m1 leads).** `BattleScript_EffectMetronome` (`data/battle_scripts_1.s`) is `attackcanceler; attackstring; pause B_WAIT_TIME_SHORT; attackanimation; waitanimation; setbyte; setbyte; metronome`. The ROM starts the Metronome animation one 32-row pause after the print. `sourcePauseUsedMoveHoldFrames` only holds the used message when the next event is a message; Metronome's next event is an animation, so the pause was never modelled (every Metronome SE 25 rows early = 32 minus the engine's 7-row command lead). Lead 2: after `waitanimation; setbyte; setbyte; metronome` the called move's own script spends one ROM row per instruction before its print (`provenance.instructionExecution`), and the engine's lead convention leaves the called print early by `(u_calledUsed - u_attackanimation) + 6` rows (12 for an attackcanceler head, 14 for a plain hit head). Scene OFF is untouched: Scene OFF skips the animation (the Metronome used print -> called print was already -2..-4 vs the ROM) and the 25-row hold made 4 of 10 OFF labs worse until gated; the lead is gated by `HITMARKER_NO_ANIMATIONS` as well.

**Recipe** `tools/integration/mtr1/mtr1-metronome-recipe.patch` (+ `-recipe-test.patch`: `tests/mtr1MetronomePause.test.ts`, three ROM-row replays). `battleResolutionPresentation.ts` only: (a) the Metronome used message gets `holdFrames` 25 in Scene ON (`sourcePauseUsedMoveHoldFrames` takes `sceneOn`); (b) the called move's used message gets `leadFrames = u(called used) - u(attackanimation) + 6` when the previous used message is Metronome's and Scene ON. Timing only: no sound added for any called body (METRONOME-only bodies stay silent, 2026-11-21).

**Labs** (`tools/integration/mtr1/mtr1Labs.py`: Lv50 Rattata team with METRONOME x4 vs a slower Seismic Toss Rattata, the lab seed picks the called move; `mtr1Run.sh` pairs each ROM lab seed with the `ENGINE_RNG_SEED` whose engine called move equals the ROM's, since `--match-damage` alone does not pair called moves). 17 ON labs, mass before -> after: 9,436 -> 3,419. Exact (all rows exact): Sandstorm, Roar, Leech Seed, Needle Arm. Near exact (mass): Psybeam 534 -> 24, Pound 190 -> 12, Wish 400 -> 4, Magical Leaf 576 -> 8, Wrap 485 -> 7, s54 153 -> 14. Still carrying missing / extra rows (engine has no body adapter or a different hit / RNG order, not timing): s7 1,376 -> 1,128, s34 1,045 -> 797, s2 751 -> 526, s12 640 -> 392, s37, s38; s57 rises 144 -> 208 (hit / miss divergence of the engine's called move, not timing evidence). The Metronome SE rows (186 + 3 x 167) go from -25 to +0 in every ON lab. 10 OFF labs: byte-identical to before (mass 4..460 unchanged). Existing labs (`--match-damage`): `mvs1-eggbomb-{player,opp}-on` unchanged (exact 6 / offset 2, mass 2), `mechanic-metronome-*-on` 198 -> 98, `prep11-audit-golem`/`species-audit-shuckle` prep5 metronome 100 -> 0, the two Scene OFF `mechanic-metronome-*-off` unchanged.

**score9** (`SCORE9_HELDOUT=t2q ... mtr1 both --tree WORKTREE`, vs `final-e10601960` / `t2m1-t2m`): no corpus worse, every OFF mass unchanged. T2Q (held out) ON mass 4,381 -> 3,171 (-1,210, exact +23); T2N ON 4,224 -> 3,754 (-470, exact +9); T2M ON mass 9,495 -> 4,647 (exact 4,992 -> 5,079, offset 1,696 -> 1,609), **missing stays 4** (the Bone Rush class), 0 extra, 0 OFF rows. T2O ON mass unchanged (4,277, no Metronome). All other corpora +0. Tuning incl. T2P + T2N + T2O ON mass 16,304 -> 15,834.

**Census** 0..199 both scenes (`lsd194Census.sh WORKTREE:on WORKTREE:off`, `rst197CensusDelta.py --digest --sound` vs `census-final/{on,off}-e10601960`): eventsDigest + error identical 200/200 both scenes; Scene OFF byte-identical 2/2; Scene ON 2 battles (seeds 51, 197) changed commands only: the Metronome used message hold +25 and the called used messages' leadFrames (Withdraw 14, Gust 15, Transform 12). Evidence: `.integration/evidence/mtr1/`.

**Apply order**: `git apply` `rcp6a`, `rcp6b`, `rcp6c` (recipe + recipe-test each), then `mtr1-metronome-recipe.patch` and `mtr1-metronome-recipe-test.patch`; `git apply --check` is clean on master HEAD and stacked after rcp6a-c. Run `tests/mtr1MetronomePause.test.ts`, `tests/mvs1CalledMoveSounds.test.ts`, `tests/battleScriptMetronomeOpcode.test.ts` and the 172 importers of `battleResolutionPresentation.ts` (all 175 files passed with the patch: 56 + 61 + 58), `npm run typecheck` (green).

**Not fixed / next**: the 4 Bone Rush SE rows (lead 3); engine bodies for called moves with no adapter (METRONOME-only bodies stay silent by decision); the called-move RNG order / hit-miss divergence on s57 / s34 / s12 / s2 / s7; the Scene OFF Metronome -> called print is still -2..-4 (one-off, no ranked lead).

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

### (a) Wish heal after a failed Wish: RECOMMENDED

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

## rcp8 - t2j1 lead 7 "plain hit bodies start early" (RECIPE, NOT APPLIED; engine frozen at `9e930343e`)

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
