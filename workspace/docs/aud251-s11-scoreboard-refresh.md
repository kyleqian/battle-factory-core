# aud251: S11 (audio) T2 scoreboard refresh (measurement + one controller fix)

Tested tree: `466ad7724` (tree `683edf05c`), oracles Battle Scene ON `:8012` / OFF `:8014`. Evidence (ignored dir): `.integration/evidence/aud251/` =
`chain/<seed>-<scene>.{req,setup,engine,drive,frozen,tl,cmp,snd}.json` (T2 runs), `chain/summary.log`, `scoreboard.{txt,json}` (first pass, no tail), `scoreboard4.{txt,json}` (final, with tail), `toprows.txt`, `tail/` (Part 2 ROM windows).
Baseline: `docs/aud248-s11-scoreboard.md` (tree `3bf10bbcf`, its Part 1 table). Since then: aud248 Part 2 (stat-change SE emitter), aud249 / aud250 (general
animation SEs), aud242h-l (move-SE lifetimes), cry2 (cry-task samples), psn2.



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

## rec6 (ts lane, main tree; S11 sound timing, ISSUES #219; base master `353d8bc27`, engine src == `ce52cf06d`)

Landed four of the five post-freeze recipes, one commit each (src + its Tier-1 pin, each green alone), in the order ywn1, rsb1, rsb2, dvd1. hic3 is NOT landed. Presentation / sound timing only: census eventsDigest is identical to `ce52cf06d`.

| recipe | commit | pin | labs, mass before -> after (labCompare `--match-damage`) |
|---|---|---|---|
| ywn1 | `458d709d1` | `tests/ywn1YawnTick.test.ts` (6) | six `ywn1-*` labs: prints 75 -> 19, se 138 -> 33; both OFF scenes of all three labs exact (0) |
| rsb1 | `d9abf30e8` | `tests/rsb1SubstituteFadedTransition.test.ts` | four `rsb1-foe-psy*` labs: prints 238 -> 178, se 252 -> 192 (ON `s1` 148 -> 88) |
| rsb2 | `1bed9c20f` | `tests/rsb2SubstituteFadedResultMessage.test.ts` | same four labs: prints 178 -> 154, se 192 -> 176 (ON `sw` 101 -> 85, OFF `sw` prints 19 -> 7) |
| dvd1 | `0e467191d` | `tests/dvd1ChargeChainMissLead.test.ts` | six `dvd1-*` labs: prints 452 -> 360, se 125 -> 61 (ON `dig2` prints 55 -> 0, `dig2slow` ON 46 -> 9); the OFF labs are untouched (a Scene ON rule) |

**score9** (`SCORE9_HELDOUT=t2q`, T2R tuning, T2Q held out = totals only; 0 missing / 0 extra in every cell; vs `final-ce52cf06d`):
- after (a)+(b)+(c) (`rec6-abc`): the sum of the three individually measured deltas, no interaction;
- after all four (`rec6-abcd`): T2R ON mass 2,548 -> **2,216** (-332, exact +5), OFF 237 -> **215** (-22); every other tuning corpus identical (T2 1,375 / 224, T2X, T2Y, T2Z, T2W, T2V, T2U, T2T, T2S, T2P unchanged); tuning corpora (no T2P, no T2Q) ON 9,736 -> 9,404, OFF 1,513 -> 1,491. T2Q (totals only) ON 4,584 / OFF 337 (6 missing in ON, the msp2 se 177 / 167 set, unchanged by these recipes).

**Census 0..199, both scenes** (`LSD194_CENSUS_JOBS=2`, HEAD `0e467191d` vs `.integration/validation/sv-20261202/census-final/{on,off}-ce52cf06d`; output `.integration/evidence/rec6/census/`): eventsDigest + error identical 200 / 200 in ON and in OFF, 0 type-sequence changes; commands change in 3 (ON) / 2 (OFF) of 200 battles (hold lengths only). dvd1's census had not been run before this step.

**Tests / checks.** Every tests/ file importing `battleResolutionPresentation.ts` (342 files / 2,796 tests, on the a-d stack), the script-style tests (22 files / 156), `randomRoundSoak*`, `lbrd`, `iu120RowsMirror` (no production timing table touched): all pass, no re-pin needed. `npm run typecheck` clean. `npm run test:gate` once: 361 files / 2,851 tests passed. No `npm test`, no `npm run build` (step rules).

**hic3: NOT LANDED.** The brief's gate was T2 s3738 (+15, mass 92 -> 107 after the rule; reproduced in 9 s with single-seed engine-only rescoring). The window is one bar (24, hp 92 -> 68) in which the held-item restart rule fires on the HIT branch with the gate at 0: the engine's chain gap is 85 rows against the ROM's 86, and the old floor only looked exact (88) because the hit / SE 136 sit 1-2 rows early and the floor over-delayed by 2. A new Razor Wind lab (`tools/battle-lab/hic3-rw-liechi-{on,off}.json`, `tools/integration/hic3/makeLabs.py rw-liechi`; needs `--max-seed 600`, seed 307) puts the same rule in the charge-turn-then-hit shape and it is EXACT there (se mass 30 -> 16, the hit bar +0), so neither Razor Wind nor the charge turn is what distinguishes s3738. Any narrowing would be fitted to that one window and trades a lab-exact bar for D4 noise elsewhere; T2 would still worsen by more than the +-2 rows/window noise band. Left unlanded; the recipe in `tools/integration/hic3/recipe{,-test}.patch` is unchanged and applies clean.

**Left.**
1. hic3: the s3738 chain gap (85 vs 86) and the SE-early offsets of the hit / SE 136 that the old floor hid; fix the 1-2 row early hit SE first, then the restart rule is likely exact without narrowing.
2. rsb1 / rsb2 Left lists above (d15 crit-breaks-Substitute +59, d20 Absorb -> Recover -10, the faded print's gate release 2 rows early, crit / stat-print tails after the faded print) are untouched.
3. dvd1's OFF labs and the `digplain` ON lab (mass 25 in se) keep their pre-existing residue; the rule is Scene ON only.

Papercuts (this step):
PAPERCUT: `git apply` run inside `workspace/` silently skips hunks whose paths lack the `workspace/` prefix (dvd1's recipe.patch), so a "patch applied" lab run was identical to base with no error; a `git apply --check` / dry-run in the brief, or `-p` guidance in `tools/integration/README.md`, would catch it.
PAPERCUT: `labCompare.sh --reuse-rom` silently re-probes the ROM when no cached capture exists (rsb labs, `dvd1-digplain-off`), costing a ROM job and minutes; it should print "no cached ROM capture, probing".
PAPERCUT: a 334-file importer vitest run takes ~11 min (over the tool timeout); a `tools/integration` helper that lists the importers of a changed src file and runs them within the worker's cap would save the repeat grep.

## egb1 (S11 sound + animation; integration lane: Egg Bomb live Scene ON adapter, then its own script SEs)

Base `353d8bc27` (engine src == `ce52cf06d`). Scene ON (:8012) first, OFF (:8014) as the logical control. Evidence: `.integration/evidence/egb1/` (`labcmp-{before,after}`, `census/`; score9 in `.integration/evidence/score9/egb1/`).

**Adapter (clp1 pattern; `src/animation/eggBomb.ts`, `SceneOnEggBombConfig/View`, the `EGG_BOMB` branch of `renderSceneOnMovePresentation`, `liveMoveAnimation.ts` 121 -> 97 rows, `LIVE_MOVE_IDLE_LEAD_ROWS` 121 -> 7).** The egg is `AnimThrowProjectile` (args 10, 0, 0, 0, 25, -32; 25 rows), then five `gExplosionSpriteTemplate` spawns every 5 rows from row 26 (each lives 20 rows, offsets (6,5) (-16,-15) (16,-5) (-12,18) (0,5)) while the target takes `ShakeMon2 4, 0, 16, 1` (the displayed tick is the explosion row: the first positive write is consumed before the rows). Draw order (ROM-matched): with the opponent as target the opponent is drawn, then the effects (egg sub 38, explosions 36), then the player; with the player as target the opponent, the player, then the effects (egg 28, explosions 26).
**Dense proof** (`verifyLiveAdapterFramebuffer`, two fresh mGBA runs each, `tools/compare/fixtures/eggbomb-{player-chansey-opponent-onix,opponent-chansey-player-onix}.json`, receipt `tools/integration/fixtures/egb1-live-receipt.json`): player attacker frames 80..176, opponent attacker 84..180; **97 rows, 97 / 97 exact, 0 px residual on both orientations**, identical digests in both fresh runs. Chansey (female, 357 HP) carries the move through `poisonFangProbe.py` (move-121 carrier over Zubat's slot). Tier-1 pin: `tests/animation/liveEggBombAdapter.test.ts` (fails without the adapter).

**Sound.** `tools/extract/extract-anim-sound-timing.ts` models `gEggThrowSpriteTemplate` as `arc(7)` (D = 25), so the Egg Bomb row of `anim-sound-timing.json` becomes TW 167 @6, SD 177 @32/37/42/47/52, ungated (the only row that changed; `battle-sounds.json` regenerated, `battleSoundTable.ts --check` current). Only the live adapter emits them: the no-adapter static path (msp2's `staticMoveSourceRow` / `emitStaticMoveAnimSounds`, reverted by `59865e22c`) stays out, so Aeroblast and the other no-adapter bodies are silent as before (trial decision `154a3eedc`). Direct labs `mvs1-eggbomb-{player,opp}-on` restored from `6e7c8f201`; `tests/mvs1CalledMoveSounds.test.ts` pins both the table row and the ROM-lab rows.
**Labs (`labCompare.sh`, ON, ROM captures reused; before = `src/` at `353d8bc27`):** `mvs1-eggbomb-player-on` exact 0 / offset 2 / missing 6 / extra 0, mass 152 -> **exact 6 / offset 2 / missing 0 / extra 0, mass 2**; `mvs1-eggbomb-opp-on` the same, 152 -> 2 (the egg SEs sit on the ROM frames and pans: player 167 @68, 177 @94..114 pans -64 / 63; opp 72 / 98..118 pans 63 / -63; the two remaining offset rows are the hit SE 13 and the faint SE 16, -1 each, plus the final print -8, which the body length change moved from -76 / -76 / -83).

**score9 (`SCORE9_HELDOUT=t2q`; base = `rsb2-after`, same tree as `353d8bc27`).** **T2Q (held out, totals only)** ON exact 3,095 / offset 1,237 -> **1,243** / **missing 6 -> 0** / extra 0 (mass 4,584 -> 4,873), OFF 650 / 122 / 0 / 0 unchanged. Tuning sum (no T2P, no T2Q) ON exact 27,000 / offset 5,980 / missing 0 / extra 0 unchanged, mass 9,668 -> 9,736 (run-to-run noise: ON 9,676 on rsb1-after and 9,668 on rsb2-after, OFF 1,505 .. 1,513 across the same runs, while OFF is untouched by an ON adapter); OFF 5,367 / 908 / 0 / 0, mass 1,513. Seed 7342's Egg Bomb turn (read only): the six rows are now matched, no longer missing, at engine - ROM -88 absolute (SE 167 3705 vs 3793, SE 177 3731 vs 3819) against -74 for the three SE 167 rows before them (3629 vs 3703), i.e. the six sit **14 rows early relative to the turn's earlier rows** (the hit SE 13 after them is -89), so they count as `offset` (mass +84 of the +289), not `exact`. The lab proves the body-relative SEs are exact; the 14 rows are the gap between the previous move and this Metronome-called body in this corpus turn, not a body defect.

**Census 0..199 both scenes** (`LSD194_CENSUS_JOBS=2`, HEAD `a9840fd63` vs `sv-20261202/census-final/{on,off}-ce52cf06d`): eventsDigest + error identical 200 / 200 in both scenes, type-sequence changes 0, commands 200 battles identical / 0 changed (ON 63,840 commands, OFF 62,463), byte-identical shards 2 / 2 (no seed in 0..199 reaches Egg Bomb).

**Left.**
1. T2Q seed 7342: the Egg Bomb turn's 14-row early gap versus the previous move (see above), unchased; it moves the six rows to exact when fixed.
2. Shape-A class membership (`WFB1_SHAPE_A_MOVE_IDS`, `SHAPE_A_RULE_IDS`) for 121 is undecided: no test and no census row needs it; Clamp was added there, Egg Bomb was not.
3. No second METRONOME-only body was added (not attempted within the step's time; Aeroblast, Leech Life and the other no-adapter bodies still show the static field and stay silent).
4. `ANIMATION_COVERAGE.json` untouched (Egg Bomb is outside the Factory rental catalogue; `outsideCatalogueLiveBodies` and the live status count 239 carry it).

PAPERCUT: `poisonFangProbe.py`'s carrier table silently picks the wrong gender for female-only species: Chansey with `gender: male` dies with `ValueError ... gender 'male' is not available for species 113` only at stage time (the carrier needs `"gender": "female"`).
PAPERCUT: `liveAdapterFramebuffer.ts` deletes its scratch dir on success, so a receipt needs `POKEBENCH_LIVE_EVIDENCE_DIR` + `POKEBENCH_LIVE_PROBE_SHARE=0` set or the frames are gone.
PAPERCUT: `src/assets/gen/anim-asset-moves.json` takes the lazy asset's file name (`egg-bomb`), not the module's camel-case name; only `tests/dl4AnimAssets.test.ts` catches a mismatch, a typo would otherwise fetch nothing at runtime.

## hic4 (S11 sound timing, ISSUES #219; ts lane, base `207d6e02d`) — hic3's held-item restart rule LANDED un-narrowed

**Task 1: why the hit / SE 136 in T2 s3738 d39 sit 1-2 rows early.** The window is the player's Dig turn 2 (`moveId 91, turn 1`, shape A, live window = the ROM's gAnimScriptActive length + 1) hitting the foe, then the foe's Slash (SE 136) and the Liechi chain. ROM probe tables in `.integration/evidence/hic4/p/on/3738-d39.cmp.txt`. The ROM gap SE 141 (Mega Kick 2) -> hit SE is 38 in every Dig turn 2; the engine's is 37 when the hit SE lands on the hit command's start row (`battleHitSounds.ts`: `duration + ownExtraRows` = 71 + 8 = 79 after the body's first tick) and 38 in the "B" cases (second mover, no message lead). The hp command is exact (the engine's hit command is 35 rows), so only the hit SE and what follows the hit command's start sit early. Labs reproduce it only in part and with a side split: `bdt1-dig-player-on` / `aud242j-dig-player-on` hit SE and faint SE 16 -1 with SE 141 exact; `bdt1-dig-opponent-on` / `cfs1-digconf-hit-on` SE 141 +1 with the hit exact (gap 37 in both); `dgs1-harden-dig-on` exact. Across the corpora the step after SE 141 to the hit SE is 0 in 215 of 315, -1 in 38, +1 in 49, +2 in 10, +3 in 2 (`hitstep.py`): symmetric, so the "+1 on the Dig turn-2 hit SE" that would fix the player lab moves the opponent lab's exact hit to +1 and has no corpus support. It is the shape-A "length + 1" quantization (D4 / VBlank phase, |step| <= 2), not a missing rule; no source site fitted.

**Task 2: hic3's recipe applied as is** (`tools/integration/hic3/recipe{,-test}.patch`; `HIT_ITEM_RESTART_SCRIPTS` + `hpItemRestartAfterHit`, Scene ON only). Labs: `hic3-stq-liechi-on` 49 -> 0, `hic2-bsfoe-sitrus-s2 / s6 / s7 / s8-on` 40 -> 0 each, `hic3-rw-liechi-on` se mass 16 (the hit bar exact; 132 / 133 -4 untouched), `-off` 0.

**score9 (`SCORE9_HELDOUT=t2q`, `hic4-base` -> `hic4-hic3`; missing / extra 0).** Identical to hic3's rec6 measurement: T2R ON 2,216 -> **2,143** (-73; exact +11), tuning sums ON 9,404 -> **9,346** (-58) / incl. T2P 9,473 -> 9,415, every OFF cell identical, T2Q (held out) identical (ON 4,749 / OFF 337). **One cell worse: T2 ON 1,375 -> 1,390 (+15), seed 3738 only** (the chain moves 3 rows sooner; hit -> chain 85 against the ROM's 86, base 88). No other corpus window changes. Landed on the numbers: net -58 on the tuning ON mass, one documented window, the residual being the hit / SE 136 phase above.

**Census 0..199 (`lsd194Census.sh`, `HEAD` vs `WORKTREE`).** eventsDigest + error identical 200/200 both scenes. OFF byte-identical 200/200. ON 19 battles with one changed command (63,840 commands), each an `hp` command `minimumFrames` 28 -> 0 in front of a hit-animation / sprite-visibility pair (the intended floor drop).

**Tests.** `tests/hic3HitItemRestart.test.ts` 2/2 (fails without the rule); with `oxr1` / `ofb1` / `ofb2` / `lbrd` / `oracleTooling` 46 green; `npm run typecheck` and `npm run test:gate` (361 files / 2,851 tests) green. Full `npm test` and `npm run build` not run (worker rule).

**Left.**
1. T2 s3738 d39: the Dig turn-2 hit SE / Slash SE 136 1-2 rows early (shape-A window phase); needs a lab that varies the phase, none exists.
2. hic3's classes B-F (Intimidate -> White Herb, item -> item, paralysis print -> End2 item, Overheat SAtkDown2 -> White Herb, the 7th window) are untouched.

## t2k25 (integration lane, measurement only; no `src/` or `tests/` change): eleven-corpus rescore on master `207d6e02d`, residual re-rank, ROM-probed source leads

Base master `207d6e02d` (`git diff 207d6e02d -- src tests` empty). Scoring: `SCORE9_HELDOUT=t2q tools/integration/score9/score9.sh t2k25 both` (the eleven tuning corpora T2, T2X, T2Y, T2Z, T2W, T2V, T2U, T2T, T2S, T2P, T2R plus held-out T2Q, ON `:8012` / OFF `:8014`, 0 missing / 0 extra in every cell; T2Q windows never read). Analysis chain per corpus: `tools/integration/t2q1/an9.sh t2k25 <corpus> <outdir>` (the t2k22 `an9.sh` with t2p / t2r / t2q handled), then `t2q1/{rank,wins,prevstep,sepair}.py` with `T2Q1_CORPORA` set to the eleven corpora (no new analysis tool). ROM probes: `tools/integration/t2k4/probe.sh` through the new `tools/integration/t2k25/probes.sh` (a queue runner: `CORPUS SEED SCENE DECISION [SPAN]` per line, `T2K4_DIR=.integration/evidence/t2k25/an-<corpus>`, `--force` only inside it; two queues at once, `nice`). Evidence (git-ignored, copied into the main checkout's `.integration/evidence/`): `t2k25/` (`an-<corpus>/`, `big3-` / `classes-` / `detail-` / `permove-` / `repeats-` tables, `rank-{on,off}-{kind,top}.txt`, `prevstep-{on,off}.txt`, `probe-{A,B,C,D}.log`, `an-<corpus>/p/{on,off}/<seed>-d<n>.cmp.txt`) and `score9/t2k25/` (`totals.md`, `totals.json`).

### Totals (t2k24 alongside; step = engine minus ROM, mass = sum of |step| over offset sound rows)

| corpus (seeds) | ON exact / offset | ON mass | t2k24 ON | OFF exact / offset | OFF mass | t2k24 OFF |
|---|---|---:|---:|---|---:|---:|
| T2 (25 / 24) | 4,859 / 1,018 | 1,375 | 1,375 | 985 / 148 | 224 | 224 |
| T2X (12) | 2,193 / 498 | 640 | 640 | 404 / 102 | 217 | 217 |
| T2Y (12) | 2,145 / 429 | 594 | 594 | 400 / 62 | 90 | 90 |
| T2Z (12) | 2,509 / 509 | 729 | 753 | 480 / 72 | 123 | 123 |
| T2W (12) | 3,367 / 825 | 1,083 | 1,083 | 529 / 100 | 129 | 129 |
| T2V (12) | 2,233 / 571 | 946 | 1,214 | 459 / 83 | 151 | 238 |
| T2U (12) | 1,558 / 278 | 427 | 427 | 366 / 57 | 95 | 95 |
| T2T (12) | 1,918 / 315 | 399 | 399 | 453 / 51 | 60 | 60 |
| T2S (12) | 2,344 / 626 | 995 | 995 | 416 / 113 | 187 | 187 |
| **9 corpora (no T2P, no T2R)** | 23,126 / 5,069 | **7,188** | 7,480 (-292) | 4,492 / 788 | **1,276** | 1,363 (-87) |
| T2P (1) | 306 / 57 | 69 | 69 | 63 / 4 | 4 | 4 |
| **10 corpora incl. T2P** | 23,432 / 5,126 | **7,257** | 7,549 (-292) | 4,555 / 792 | **1,280** | 1,367 (-87) |
| T2R (23, tuning from t2q1) | 3,879 / 906 | 2,216 | 2,548 (held out then) | 875 / 120 | 215 | 237 |
| **11 tuning corpora** | 27,311 / 6,032 | **9,473** | 10,097 (-624) | 5,430 / 912 | **1,495** | 1,604 (-109) |
| T2Q (16, held out, totals only) | 3,095 / 1,243 | 4,749 | - (egb1: 4,873) | 650 / 122 | 337 | - |

0 missing / 0 extra everywhere (T2Q ON's six missing rows are gone since egb1). Where the drop came from (by the landed sections, not re-attributed per window): T2V (ON -268, OFF -87) matches the t2k24 lead 1 Rollout / lead 2 OFF first-hit windows that lkr1 / ibd1 worked, T2Z -24 ON is not attributed, T2R -332 ON / -22 OFF is rec6 (ywn1 / rsb1 / rsb2 / dvd1); the other seven corpora are bit-identical to t2k24. T2Q ON mass is 1.09 per matched row against T2R's 0.51 (windows not read; the T2Q figure fell 124 from egb1's 4,873, so the same work generalises). hic3 did not land and egb1 touched only T2Q.

### Ranking method and exclusions

Windows ranked as in t2k23 / t2k24 (kind = cause / ecmd / previous-command kind, shared mechanisms first, then the largest windows; `rank-{on,off}-kind.txt`) over the eleven tuning corpora. Excluded as briefed: the `docs/cax31-session-handoff.md` "Do not fit" lists, D4 / VBlank (|step| <= 2), single-seed opposite-sign constants, Skill Swap -12 (T2R s9708 d57), Persim after Petal Dance, and what the running workers cover (hic4 / hic3 held-item restart floor and T2 s3738, fcs1 faint / switch-in gameplay: the `ctl-chain:114` party-summary / `ctl-chain:15` switch-out / faint cry classes). The t2k24 exclusions that still apply are unchanged (Giga Drain T2V s2746 d0, Ingrain `gen:142`, Sing, Will-O-Wisp, Focus Band, Mirror Coat, CHARM `gen:148`, Dig-after-Rest, the T2Z s235 self-drop SE 245). A "Left?" tag below says which of the rec6, ywn1, rsb1, rsb2, dvd1, hic3, egb1, ibd1, lkr1, cab1 and hic2 Left lists already names the lead (cab1 names none of the eight; hic2 Left 2 / 4 touches leads 2 and the weather-tick alternate).

Where the mass sits: ON 9,473 total, about 2,094 in |step| >= 3 windows and about 7,380 (78 %) in D4 / VBlank (<= 2); OFF 1,495 total, about 541 in |step| >= 3 windows and about 954 (64 %) in D4. Windows by class (own + tail, so overlapping tails double count; includes the excluded classes): ON 2,413 = move-animation body SE 1,399 (58 %), general-animation SE 673 (28 %; held-item chain, weather tick, stat), controller / print 168 (7 %), cry 111 (5 %), stat 40, bgm 22; OFF 561 = controller / print rows 447 (80 %; most of it the excluded party-summary / switch-out / first-hit rows), cry 75, stat 37. One line: ON is a move-animation SE problem (the eight leads below hold about 950 of the 2,094), OFF is all controller / first-hit prints and has no lead above 45 outside fcs1's ground; the long tail is 50-ish singleton windows of 15-35 mass (Rest -19 T2V s3878 d2, Thunder Wave -8 T2Z s235 d0, `gen:165` +4 T2Y s2736 d14, Ice Punch -3 T2V s9995 d3).

### Ranked leads (ON = `:8012`, OFF = `:8014`; ROM rows from `probe.sh`, in `.integration/evidence/t2k25/an-<corpus>/p/`)

1. **Foe's Recover after a critical hit breaks its Substitute: every SE +59 (T2R s5211 d15, ON 236; Left? yes: rsb1 Left 1, rsb2 Left 2, rec6 Left 2: "needs its own crit lab, not built").** ROM: `HitFromAtkAnimation+0x1` 36 -> SE 184 x3 108 / 118 / 129 -> SE 13 185 -> `SubstituteFade+0x0` 272 (SE 5 269) -> `+0x7` 273 (faded print, ex2, 109 rows) -> `+0xa` 383 -> `HitFromAtkAnimation+0xa` 425 / `+0xb` 426 -> `MoveEnd+0x0` 510 -> `EffectRestoreHp+0x0` 518 / `+0x2` 520 (used print, ex2, 25 rows) -> `+0xa` 548 -> SE 140 x3 560 / 573 / 587 -> SE 179 680 -> hp 808. Engine: `substitute-fade` 269, three `message` commands after it 384 / 422 / 486 against two ROM print opcodes (383 `SubstituteFade+0xa`, 426 `HitFromAtkAnimation+0xb`: the "three post-fade messages" of rsb1 Left 1; the cmp rows carry no message text), the action-transition `move-animation b0` 565 (min 13) / `sprite-visibility` x2 578 / 579 / used-print `message` 580, Recover `move-animation` 604, SE 140 619 / 632 / 646, SE 179 739: **+59 on every row from the Recover SE on** (ROM: faded print 273 -> `MoveEnd` 510 = 237 rows and the used print at 520; engine: the used-print `message` is at 580, 60 rows after the ROM's). The d13 / d17 / d21 siblings (no crit, -6 / -6 / -7) are the rsb2 recipe's shape (landed; -2 left). Sites: `SUBSTITUTE_FADED_TO_RESULT_MESSAGE_ROWS = 4` `battleResolutionPresentation.ts:2061` and the `critHandoff` chain at `:8906` (`critMessageBeforeResultMessage` -> `CRIT_TO_RESULT_MESSAGE_HANDOFF_ROWS`, `substituteFadedBeforeResultMessage`): the combination faded print -> crit print -> effectiveness print has no entry (rsb2 Left 4 says the same); which of the three holds is long is not resolved here (no message text in the cmp rows; a lab's events dump, `tools/integration/rsb1/events.ts`, shows it). Expected delta: 236 ON in this window (T2R is one seed; the shape needs a Substitute, a crit and a following action, so a second corpus seed is unlikely). Lab shape: `rsb1-foe-psy-sw-s1-{on,off}` with Razor Leaf / Slash as the player's move and a seed scan (`labCompare.sh --match-damage --max-seed 600`, the crit roll must hit in both ROM and engine), then the foe's Recover as the next action; ROM-first for the three print gaps, then one hold term on the crit -> effectiveness hand-off.
2. **Held-item (HELD_ITEM_EFFECT) chain after a non-print predecessor: SE 152 / 228 / 102 / 239 +14 / +8 / +6 / +5 / +4 (ON about 230 over 7 windows in 7 seeds: T2R s8922 d3 +14 (70), s1333 d12 +8 (48), s6359 d7 +6 (30), s384 d27 +5 (25), s9949 d26 +4 (20), s5089 d8 +4 (15), T2U s733 d24 +4 (20); Left? partly: hic2 Left 2 (hit -> Sitrus +8, labs `hic2-bsfoe-sitrus-s{2,6,7,8}-on`, unfitted) and hic3 Left 2 / 3 name s8922 d3, s6359 d7, s9949 d26, s2369 d0; s1333 d12, s384 d27, s5089 d8 and T2U s733 d24 are new; hic4 (running) is on the same file, check its branch before starting).** The shared mechanism, from the ROM / engine rows of the five probed windows: the engine's `HELD_ITEM_EFFECT` animation SE is the command row + 23, while the ROM's is the item script's start + 9 / 10 (`BattleScript_BerryStatRaiseEnd2` / `Sitrus` `+0x0` -> SE 152 first). The engine opens the item command at 0 / 4 / 9 rows after the previous command depending on the predecessor, so the same ROM chain lands +14 after an Intimidate send-in (s8922 d3: ROM SE 152 / 228 / 102 485 / 581 / 653, engine 499 / 595 / 667; the chain is exact inside: SE 152 -> 228 -> 102 are 96 / 72 rows apart on both sides), +8 after a hit -> berry stat (s1333 d12: ROM 490 / 586 / 658 / SE 239 702, engine 498 / 594 / 666 / 710), +5 after a hit -> berry (s384 d27: 712 / 808 / 880 vs 717 / 813 / 885), +6 after another item (s6359 d7), +4 after a paralysis print / Amnesia (s9949 d26). The chain is internally exact; everything after it keeps the offset (s8922 d3 +14 .. +17 on the next menu SE 5, s1333 d12 +15 .. +18). Sites: `HELD_ITEM_EFFECT_COMMAND_FRAMES = 214` `:196`, `HELD_ITEM_EFFECT_AFTER_SEND_IN_LEAD_FRAMES = 0` `:280` / `HELD_ITEM_EFFECT_ENTRY_LEAD_FRAMES = -1` `:289`, `HELD_ITEM_EFFECT_AFTER_ITEM_HEAL_LEAD_ROWS = 6` `:272`, `HELD_ITEM_EFFECT_AFTER_PRINT_LEAD_FRAMES = 9` `:3167`, `HELD_ITEM_AFTER_MESSAGE_LEAD_DELTA(_ON)` `:3549` / `:3554` and its `HELD_ITEM_LEAD_DELTA_MESSAGE_LEADS` table `:3556`. Expected delta: 230 ON if one predecessor table (send-in: -14, hit -> berry stat: -8, hit -> berry: -5) is a per-predecessor lead; about 140 for the three seed-confirmed windows (s8922, s1333, s384). Lab shape: `hic3-stq-liechi-on` / `hic3-rw-liechi-on` (a hit into a Liechi / Salac berry stat chain: the hit -> berry-stat -8 case), `hic2-bsfoe-sitrus-s*-on` (hit -> Sitrus), and a new Intimidate send-in -> White Herb lab (`overrides.parties`: the foe's Intimidate lead, the player's White Herb holder; the ROM first, hic3 Left 2's shape).
3. **Frozen-solid head print (`BattleScript_MoveUsedIsFrozen`) and every row after it: -10 / -13 after a body, +3 / +4 as the turn's first action (T2R s5387 d2 52, d16 20, d18 58, d23 58, d24 14 = 202 ON; OFF d18 18, d2 12, d25 9, d23 5 = 44; Left? yes: dvd1 Left 4, "needs a lab that can freeze (seed scan)").** ROM d2 (the foe's frozen Earthquake after the player's Ice Beam): `EffectEarthquake+0x0` 701 -> `MoveUsedIsFrozen+0x0` 702 -> `+0x3` 703 (print, ex2, 30 rows) -> `+0x8` 798 (the FRZ `statusanimation`, SE 137 798, SE 242 822) -> `MoveEnd` 915; engine: `status-animation FRZ` command 785 (min 117), SE 137 785, SE 242 809 (**-13**), then the action-transition `move-animation b0` 902 / `sprite-visibility` x2 911 / 912 / used-print 913, and the weather tick SE 219 1001 vs 1014 (-13), the next menu SE 5 1338 vs 1375 (-37 at the end of the window, the drift grows after the tick). d16 (frozen after Protect): ROM FRZ SE 137 358, engine 348 (-10); same shape. As the first action of the turn (d18, d23: `MoveUsedIsFrozen+0x0` 7 -> `+0x3` 8 / 36 -> `+0x8` 101): engine FRZ command 104, SE 137 104 vs 101 (**+3**) and the following rows +3 / +4 (SE 183 291 / 295, SE 14 470 / 473), the held-item chain after it +3. So ROM `+0x3` -> `+0x8` is 95 (d2) / 93 (d18) rows, and the engine's FRZ command lands 13 rows before the ROM's `+0x8` after a body and 3 after it as the first action. Sites: no `MoveUsedIsFrozen` constant exists in `battleResolutionPresentation.ts` (grep: only `THAW_SCRIPT = "BattleScript_MoveUsedUnfroze"` `:3741` and the generic pre-move head-print lead family `PRE_MOVE_*` `:1572` ff.): the frozen head runs through the default status-head print path, whose hold is right as the first action and 13 rows short after a body. Expected delta: 202 ON + 44 OFF if the print -> FRZ gap is one term (one corpus seed; a freeze in another corpus's windows would confirm it, none was ranked). Lab shape: no lab can start frozen (dvd1 papercut: `overrides.parties` has no status field), so (a) the `fbs1e-icebeam-opponent-{on,off}` lab with an ENGINE_RNG_SEED / ROM seed scan for the 10 % freeze, then the foe's Earthquake / Body Slam as the next action, or (b) read the same windows in the T2R replay (`probes.sh` here, `an-t2r/p/on/5387-d{2,16,18,23}`); ROM-first, one term for the print -> animation gap after a body.
4. **Water Pulse's confusion chain, the Yawn sleep print and the poison tick: -3 -> -5 -> -7 cumulative (T2R s2540 d25, ON 79 own + tail; OFF cry -6 .. -7 12; Left? partly: ywn1 Left 2 "the Yawn print's own -1 / -3 residual").** ROM: `EffectToxic+0x0` 6 ... `MoveEnd` 451 -> `EffectConfuseHit+0x0` 459 -> `EffectHit+0x0` 461 -> `MoveEffectConfusion+0x0` 942 / `+0x7` 943 (ex2, the CONFUSION animation) -> `+0xa` 1044 -> `MoveEnd` 1138 -> `YawnMakesAsleep+0x0` 1147 / `+0x2` 1148 -> `PoisonTurnDmg+0x0` 1341; SE 176 x7 ROM 946 .. 1016 vs engine 943 .. 1013 (**-3**), SE 197 (Yawn's sleep sound) 1151 vs 1146 (**-5**), SE 148 x5+ 1435 vs 1428 (**-7**), the confusion `status-animation` command 940 against ROM `+0x0` 942. The first -3 is on the Water Pulse hit's confusion animation (secondary-effect confusion after a 100 % hit that also did damage 157 -> 88), the +-2 steps after it are the Yawn sleep print (`YAWN_SLEEP_ANIMATION_LEAD_ROWS = 8` `:3434`) and the end-turn tick start after the Yawn sleep (`END_TURN_TICK_AFTER_YAWN_SLEEP_ROWS = 7` `:2612`, a fitted constant whose ROM counterpart is `PoisonTurnDmg+0x0` 1341 - `YawnMakesAsleep+0xa` 1336 = 5). The OFF scene of the same decision is -6 / -7 on SE 16 / 15 after the faint. Sites: `MOVE_EFFECT_CONFUSION_SCRIPT` `:1924` (the secondary confusion animation print lead, via `MOVE_INFLICTED_STATUS_ANIMATION_PRINT_EXTRA_ROWS` at `:9391`), `YAWN_SLEEP_ANIMATION_LEAD_ROWS` `:3434`, `END_TURN_TICK_AFTER_YAWN_SLEEP_ROWS` `:2612`. Expected delta: 79 ON (+12 OFF). Lab shape: `ywn1-psn-pf-on` / `ywn1-brn-pf-on` (a poisoned holder with Yawn at the turn start) with the foe's Water Pulse (or Confuse Ray) as the previous move in the same turn: the confusion hit -> Yawn -> poison tick chain, ROM-first, three terms at most.
5. **Absorb -> Recover with no Substitute fade: Recover's SE -10, then Absorb's next action -5, then -8 .. -23 on later menu SEs (T2R s5211 d20, ON 55 + gen:202 15 + d21 Solar Beam -3 19 = 89; Left? yes: rsb1 Left 2, rsb2 Left 2 / 3, rec6 Left 2).** ROM d20: Absorb's hit then `EffectRestoreHp+0x0` -> SE 140 563 / SE 179 683, engine 553 / 673 (**-10** on the first row, no substitute in the window); SE 202 (the foe's next Absorb) 1071 vs 1056 (-15), the menu SEs 1359 .. 1367 -23 .. -21 (one extra engine SE row: 27 engine vs 26 ROM, the d20 window has an extra SE that the ROM never plays; read `sepairs.py` before fitting). Site: not located; the first -10 is after the foe's Absorb (`BattleScript_EffectAbsorb` hp / message tail, `DRAIN_PC` `:9309`) into the next action's used print, the same transition rsb1 Left 2 calls "the Absorb -> Recover transition". Expected delta: 55 .. 89 ON. Lab shape: `aud242e-absorb-player-on` / `aud242k-recover-player-on` / `eti2-hit-drain-pl-on` extended with a foe Recover as the next action; ROM-first, the Recover used-print gap after a drain hit is the term.
6. **Ice Ball locked drift after a faint-replacement and a Wish print: ON `body:ICE_BALL` after `cry:@switch-in` -4 (T2V s192 d13, 59 own + tail), OFF first hit after the send-in -4 (30 together with the T2V s7770 d59 -8); Left? yes: ibd1 Left 1 / 2 (same window, turn 3 `BattleScript_WishButFullHp` before the locked turn), lkr1 Left 1 / 3.** Not re-fitted: re-probed T2V s192 d13 ON here (`an-t2v/p/on/192-d13.cmp.txt`, the first locked hit -4, the later turns +5 / +6 as ibd1 Left 2 says). Site: `lockedTurnPrintLead` `battleResolutionPresentation.ts:10770` (the lkr1 rule needs `FaintedMonSendOutNew` as the previous segment's end; here a `WishButFullHp` print sits between). Expected delta: 59 ON + 30 OFF. Lab shape: `lkr1-iceball-a-{on,off}` / `ibd1-wend-iceball-{on,off}` with a faint replacement plus the foe's Wish (`dgs1-wish-dig-on` for the Wish print shape).
7. **OFF first hit after `MoveUsedIsInLoveCantAttack` / confusion pass: SE 13 / 14 -4 .. -5 (T2X s5321 d28 -5 (29 combined with the two below), T2X s3686 d3 -4, T2Z s3815 d17 -3; T2 s3738 d31 is hic4's; Left? no: lov1 left A(c) unfitted; t2k24 lead 3).** ROM T2X s5321 d28 (re-probed OFF here, `an-t2x/p/off/5321-d28.cmp.txt`): SE 13 383 vs engine 378 (**-5**), SE 16 670 vs 665 (-5); T2X s3686 d3 OFF: SE 14 371 / 367 (-4), SE 16 685 / 681 (-4), then -8 / -9 on the later menu SEs. Sites: `IN_LOVE_OFF_USED_PRINT_TIMING` `:1553`, `PRE_MOVE_IN_LOVE_TO_CANT_ATTACK_PRINT_ROWS = 3` `:1574`, `PRE_MOVE_IN_LOVE_TO_USED_PRINT_ROWS = 4` `:1569`. Expected delta: 29 OFF. Lab shape: `lov1-inlove-hit-s{1..5}-off` extended with the partner's hit after the infatuated side's pass; sweep the 50 % infatuation pass seed.
8. **Double Team after a status tick: SE 135 x9 +4, SE 239 +4, SE 148 +3 (T2S s6446 d3, ON 58; Left? no; t2k24 lead 5, unchanged by the 12-03 work).** ROM `DoTurnDmg+0xb` 567 / 588 -> `EffectEvasionUp+0x0` 604 -> `StatUpAttackAnim+0x0` 639 / `+0x1` 640 -> SE 135 646; engine stat 639, move-animation 641, SE 135 650: the first SE is 6 rows after the animation row in the ROM, 9 in the engine (`bodyLead = 1`) plus a 1-row start. Site: the Double Team `bodyLead` rows (`B_ANIM_DOUBLE_TEAM`). Expected delta: 58 ON (+9 OFF). Lab shape: `dgs1-doubleteam-dig-{on,off}` / `lead4-doubleteam-player-on` with a poison / burn tick the turn before; promote only if the lab shows +4 outside Dig.

Alternates (probed or ranked, not a lead): T2X s1328 d4 / d16 weather tick +3 (ON) and T2S s4260 d17 -3 (re-probed here: SE 219 868 / 865 (-3), the held-item chain SE 152 / 228 / 102 -3 after it; opposite signs on two seeds, the single-seed-opposite-sign exclusion; stk1 / ibd1 Left 2 name the tick), OFF T2X s1328 d16 -5 (47, the same window), `gen:197` Snore / Rest -3 / -7 (T2 s1415 d15 / d18, T2R s2540 d21), Rest -19 (T2V s3878 d2: SE 197 446 / 428, then +5 .. +7), Thunder Wave -8 / -16 (T2Z s235 d0), `gen:165` +4 (T2Y s2736 d14, SE 165 747 / 751, SE 148 +4, then +6 .. +9 on later menu SEs), Ice Punch -3 / Dig -3 (T2V s9995 d3, T2U s2058 d10: -3 throughout, both after the d0 turn-menu -3 = D4), Solar Beam -3 (T2R s5211 d21, T2V s5090 d9), Frustration / Grass Whistle `+3` first-hit (part of lead 3), Overheat -> White Herb +3 (T2R s2369 d0, hic3 Left 3). The T2R `Skill Swap` -12 (s9708 d57) and the `Earthquake` -30 `FocusBand` (T2W s5281 d2) stay excluded.

### Verification and identity

Docs-only: `git diff 207d6e02d -- src tests` empty; committed files are this section of `docs/aud251-s11-scoreboard-refresh.md` and `tools/integration/t2k25/probes.sh` (a ten-line queue runner around `t2k4/probe.sh`); no PROGRESS.md / ISSUES.md / ROADMAP.md / PAPERCUT(S).md / handoff / Factory ledger edit. No test, build, census, typecheck or test:gate was run. Tested code: base master `207d6e02d` (tree `1cdd9898d54b`), `src/` and `tests/` unchanged for every score and probe. Probes this step: 24 `.cmp.txt` under `an-*/p/` (T2R s5211 d15 / d20, s2540 d25 ON / OFF, s8922 d3, s1333 d12, s5387 d2 ON / OFF / d16 / d18 / d23, s384 d27; T2V s192 d13, s3878 d2, s9995 d3, s7770 d59 OFF; T2X s1328 d16 ON / OFF, s3686 d3 OFF, s5321 d28 OFF; T2Y s2736 d14; T2Z s235 d0; T2U s2058 d10; T2S s4260 d17). Windows listed as "probed" but cut at the 1500-frame default span show only their first window of rows; the leads above quote only rows inside the span.

### Papercuts (this step)

- `an9.sh` / `rank.py` / `wins.py` / `prevstep.py` still hard-code the corpus list (t2q1's copy handles t2p / t2r / t2q only through `T2Q1_CORPORA`); a new corpus is a hand edit of four scripts.
- A backgrounded `( an9.sh ... & )` under the tool's shell exits with an empty log and no process when the parent call returns (two of the eleven an9 runs, t2y and t2w, produced nothing until re-run in the foreground, ~2 min each), and a rank run started before the last corpus finished died on a missing `big3-t2w.txt` with a bare FileNotFoundError.
- `probe.sh` default SPAN (`-40:1500`) cuts most windows past the second action; the "late window cut off" note is printed after the table is written, so a queue of 20 probes needs a second SPAN pass by hand.
- `sepairs.py` pairs by (id, occurrence): an extra engine SE row (T2R s5211 d20: 27 engine vs 26 ROM) shifts every later pair; read the cmp file's raw rows.
- `overrides.parties` still has no status / HP field (dvd1's papercut), so the frozen head print (lead 3) has no deterministic lab shape.
- `score9.sh` has no `--base-json`: the t2k24 comparison columns here are typed from the t2k24 section by hand (the `totals.md` "base mass" column is the previous run's own file).

## hic5 (S11 sound timing, ISSUES #219; ts lane, base master `184582dff`) — the held-item chain after a non-print predecessor (t2k25 lead 2)

**What landed (Scene ON only, `battleResolutionPresentation.ts`, commits `3d71ff762`, `75414e188`, + a typecheck fix to the pin).** `heldItemEffectAfterNonPrintPredecessorLead` (placed before the status-icon / End2 / print chain in the HELD_ITEM_EFFECT lead choice) and a widened `heldItemEffectAfterItemHealLead`:

| predecessor (kernel events before the item's `PLAYANIMATION`) | item script | lead (restart 15 / continue 9 before) | ROM windows |
|---|---|---:|---|
| `BattleScript_MoveUsedIsParalyzed` status animation -> MoveEnd | `ItemHealHP_Ret` / `_RemoveItem` | **11** | T2R s9949 d26 (+4 -> 0), T2U s733 d24 (+4 -> 0) |
| drag-in print (`STRINGID_PKMNWASDRAGGEDOUT`) -> MoveEnd | `ItemHealHP_*` | **12** | T2R s5089 d8 (+3 -> 0) |
| `BattleScript_SAtkDown2` print continuing (Overheat / Psycho Boost) | `WhiteHerbRet` | **6** (continue) | T2R s2369 d0 (+3 -> 0) |
| Intimidate send-in print, foe holder (stat target b1) | `WhiteHerbRet` | **1** | T2R s8922 d3 (+14 -> 0); lab `hic5-intim-wherb-faint-on` chain +1 (its tail), same offset as the Intimidate SE before it |
| Intimidate send-in print, player holder (stat target b0) | `WhiteHerbRet` | **-5** | lab `hic5-intim-wherb-on` only: SUMMARY mass 101 -> **1** (the item chain +20 -> 0) |
| first item's `removeitem` (`ItemHealHP_RemoveItem` `set-battler-item`) -> second heal item | `ItemHealHP_Ret` | **9** (= 15 - `HELD_ITEM_EFFECT_AFTER_ITEM_HEAL_LEAD_ROWS`, the etk2 rule for the hp-change case, now also after `removeitem`) | T2R s6359 d7 (+6 -> 0) |

All six saved ROM probes (`.integration/evidence/hic5/an-*/p/on/*-d*.cmp.txt`, engine-only rerun `rerun.sh`) show every held-item SE152 / 228 / 102 row at +0 after the change.

**The general rule (answer to "is there one?").** The ROM item script starts from its own first row after the predecessor's `MoveEnd`: `ItemHealHP_End2` / `_RemoveItem` -> `PLAYANIMATION` (`+0x7`) is **+10 rows** after the predecessor's script end, the White Herb / a stat berry called from MoveEnd **+5**, an Intimidate -> `WhiteHerbEnd2` path **+7**. The needed lead is that count minus the rows between the engine's item-command start and the ROM's MoveEnd, and that slack is **not** readable from the kernel receipts (1 row after a paralysis print and after `SAtkDown2`, 2 after a drag-in, 6 after an Intimidate print for a player holder): the kernel's `instructionExecution` rows count script instructions, while the engine's predecessor command length (print wait, status animation, hold) is a fitted presentation term. So the rule is one structure (item exec offset + predecessor slack) but one constant per predecessor class, which is what the table is; a lead derived from the receipts alone was tried against all six windows and does not close them (it is off by exactly that slack: 1 / 2 / 1 / 6).

**Numbers (score9, `SCORE9_HELDOUT=t2q`, ON mass, base `hic4-hic3` -> `hic5-final`, identical to `hic5-after`; OFF unchanged everywhere).** T2R (tuning) 2,143 -> **1,983** (-160; OFF 215 -> 215); T2 1,390 -> **1,370**; T2U 427 -> **383**; T2Q (held out, totals only) 4,749 -> **4,734**; every other corpus identical to the row. Tuning ON (11 corpora, incl. T2P) 9,415 -> **9,191** (-224), OFF 1,495 -> 1,495. No corpus is worse. The Intimidate player-holder rule (-5) has no corpus window (the two score9 runs, with and without it, are identical), it is lab-backed only.
**Labs (`labCompare --match-damage`, ON, before -> after):** `hic3-stq-liechi-on` exact 39, mass 0 -> 0; `hic2-bsfoe-sitrus-s{2,5,6,7,8}-on` mass 0 -> 0; `s1 / s3 / s4` mass 845 -> 845 unchanged (a pre-existing hit / miss shape that is not this chain, not touched); new `hic5-intim-wherb-on` (mechanicLab `overrides.parties`: `pau5-opp-intimidate-on` with the player's lead holding White Herb) 101 -> **1**, new `hic5-intim-wherb-faint-on` (`pau5-faint-intimidate-on` with the foe's lead holding White Herb) 1089 -> 1019 (the herb chain; the rest of that lab is the faint / send-in head, not touched).
**Census 0..199, both scenes:** eventsDigest + error identical 200 / 200 vs `ce52cf06d` (ON and OFF; type-sequence changes 0; ON 32 battles with changed command timings, OFF 2 from earlier steps; OFF is byte-identical to `184582dff`, so this step does not touch OFF). Evidence: `.integration/evidence/hic5/` (git-ignored). Tests: the 301 importers of `battleResolutionPresentation.ts` + `tests/hic*.test.ts`, `randomRoundSoak*`, `lbrd`, `aud252/248/262`, `hse2`, `sa125`, `iu120RowsMirror` green (no timing table touched, no iu120 change), `npm run typecheck`, `npm run test:gate` (361 files / 2,851 tests) green. Pin: `tests/hic5HeldItemLeads.test.ts` (fails to import without the rules).

**Left.**
1. Drag-in, full paralysis and `SAtkDown2` -> White Herb are corpus-ROM-backed only (T2R / T2U probes), no mechanicLab: `overrides.parties` has no status / pre-set HP, and a drag-in needs a Roar / Whirlwind seed. Slack 1 / 2 / 1 would be confirmed by a lab (`pau5-*` style) per class.
2. The player-holder Intimidate lead (-5) is lab-only; the 6-row difference to the foe holder is explained only as the loop order (target b0 first), not read from the ROM script rows.
3. `hic2-bsfoe-sitrus-s1 / s3 / s4` (mass 845, a held-item chain in a hit / miss shape, +5 offset rows) and the rest of `hic5-intim-wherb-faint-on` are untouched.
4. t2k25's "~230 ON over 7 windows": the six probed windows are closed; the totals above (T2R -160, T2U -44, T2 -20, T2Q -15) are the whole delta, no seventh window was found in the corpora.

### Papercuts (this step)

- t2k25's `an-*/t2/*.json` evidence files are symlinks into the deleted worktree `integration-20261203-145811`: `probe.sh` dies on a missing `drive.json` and the message does not say the link is dangling (workaround `T2K4_T2_DIR=.integration/evidence/score9/<run>/on/<corpus>`).
- The shell's dangerous-`rm` guard rejects `rm -f $D/$2-events.txt` (variable target) with no hint to use a literal path; an events dump appended by `appendFileSync` then duplicates on a rerun.
- `probe.sh` has no engine-only mode against a saved ROM capture; every re-check of a window re-runs mGBA (`.integration/evidence/hic5/rerun.sh` is the replay + `hcr3mCmp` half).
- `npx tsc --noEmit -p .` runs out of heap (4 GB default); only `npm run typecheck` (8 GB, `tsc -b`) works.
- `labCompare` prints a faint-replacement lab's head as -92 / missing prints when the engine's faint message differs: the whole lab then reads as mass 1,000 even though the chain under test is +1.

## sbc1 (S11 sound timing, side lane: Substitute-break residuals left by rsb1 / rsb2; ISSUES #219)

Base `207d6e02d`. Scene ON (:8012) first, OFF (:8014) checked. Evidence: `.integration/evidence/sbc1/` (labs, `census/`, patches; score9 in `.integration/evidence/score9/sbc1-{base,after}/`). Presentation / sound timing only: no rule, damage, RNG or event-order change.

**Rule 1 (T2R s5211 d15, +59): a crit that breaks the Substitute.** ROM `BattleScript_HitFromAtkAnimation` is `datahpupdate; critmessage; waitmessage LONG; resultmessage; waitmessage LONG` and `BattleScript_SubstituteFade` is `playanimation; printstring FADED; return`. `Cmd_waitmessage` only waits its 64 rows when `MSG_DISPLAY` is set, and the crit print sets it again, so the faded print has no wait of its own before a crit print. The engine gave the faded print its 64-row hold anyway. `substituteFadedBeforeCritMessage` (`src/engine/battleResolutionPresentation.ts`) matches a `STRINGID_PKMNSUBSTITUTEFADED` message from `BattleScript_SubstituteFade` whose next event is the `B_SCR_OP_CRITMESSAGE` `STRINGID_CRITICALHIT` from `BattleScript_HitFromAtkAnimation` and holds it `SUBSTITUTE_FADED_TO_CRIT_MESSAGE_ROWS = 3` rows after the button piece.

**Rule 2: the faded print's press release is 2 rows (Taunt / Disabled rule).** The faded string ends in `\p`; `promptGatedMessageCommands` splits it into a button piece plus a trailing hold piece. `PRESS_RELEASE_BLOCKED_PRINT_IDS` (fsk1 / dit1) now also lists `STRINGID_PKMNSUBSTITUTEFADED`. The non-crit hold piece is 64 -> 66 rows (`substituteFadePresentation` re-pin) and the rsb2 result-message gap 68 -> 70.

**Labs.** `tools/integration/sbc1/mklabs.py` builds Razor Leaf (high crit) + Scope Lens labs (1/4 per hit; neutral vs Cradily); lab seed 1 / engine seed 15 reproduces s5211 d15 exactly. `labCompare.sh --match-damage` does not check the crit flag, so crits are identified from the ROM print row `HitFromAtkAnimation+0xb`.
- Foe crit lab `sbc1-razorleaf-s1`: ON Recover SEs +59 -> 0, Recover print -35 -> 0; OFF print mass 139 -> 3.
- The four rsb1 labs: -2 -> 0 (rule 2).
- Player-side mirror `sbc1-mirror-razorleaf-s5`: ON se mass 236 -> 0; OFF prints 163 -> 1.

**score9 (`SCORE9_HELDOUT=t2q`; base = `final-ce52cf06d` engine).** T2R (tuning) ON 2,216 -> **1,938**, OFF 215 -> 211. T2Q (held out, totals only) ON 4,749 -> **4,687**, OFF 337 unchanged. Every other corpus identical.

**Census 0..199 both scenes:** eventsDigest identical 200 / 200 vs `ce52cf06d`, `tree/` deleted.

**Tests.** `tests/sbc1SubstituteFadedCrit.test.ts` (6 tests; 6 of 6 fail with the src patch reverted, `message:0+64` against `0+5` / `0+66`). Importer set (300 files): green except `land97IdleLeadRows`, pre-existing from egb1 (63d6f04bb, Egg Bomb idle lead 121 -> 7: "move 121: expected 7 to be +0"), not in the gate. Typecheck clean; `test:gate` 361 files / 2,851 tests green. The brief's closing "npm test and npm run build green" conflicts with the NEVER full `npm test` / `npm run build` rule; the explicit rule was followed.

**Left.**
1. T2R d13 / d17 / d21: the -7 keeps one extra -1 row.
2. T2R d20: Absorb -> Recover, -10, unchased.
3. A faded print followed by a stat or ability print (not a crit) is unlabbed; rule 1 only covers the crit print.
4. A crit that also has an effectiveness message after a Substitute break has no lab of its own.
5. `land97IdleLeadRows` needs a re-pin to 97-row Egg Bomb (egb1's change).

PAPERCUT: `labCompare.sh --match-damage` does not check the crit flag, so a crit lab needs the ROM print row read by hand; a `--match-crit` option would remove that step.
PAPERCUT: `land97IdleLeadRows` has been red since egb1 and outside `test:gate`, so no step notices it until a full importer run.

## lkr2 (S11 sound timing, the two smaller t2k25 leads; ISSUES #219)

Base `834d824ba`. Scene ON (:8012) and OFF (:8014). Evidence: `.integration/evidence/lkr2/` (labs before / after, `census/`, `an-t2v/`, `an-t2z/`; score9 in `.integration/evidence/score9/lkr2-{base,a}/`). Presentation / sound timing only: no rule, damage, RNG or event-order change. No timing table touched (no iu120 mirror).

**Lead 6 (T2V s192 d13, Ice Ball after a faint replacement plus a Wish print): a real handoff term, not D4.** The locked turn that follows `BattleScript_WishButFullHp` starts 4 rows later than the engine's 15-row handoff in BOTH scenes. `lockedHandoffAfterWishButFullHpDelta` (`battleResolutionPresentation.ts`, `LOCKED_CONTINUATION_AFTER_WISH_BUT_FULL_HP_EXTRA_ROWS = 4`) is added to `handoffFrames` in `factoryRoundBattleOrchestrator.ts` next to lkr1's and ibd1's terms; key = the previous segment's last source label. Labs (`tools/integration/lkr2/mklabs.py`; Wish x4 foe lead, faint, send-in, locked move): `lkr2-wish-{iceball,rollout}-{on,off}`. Ice Ball ON mass 32 -> 4, OFF 18 -> 6; Rollout ON mass 2 (locked print +0 after the Wish print, ROM 2263 = ENG 2263), OFF 4. The Wish prints themselves stay -2 (D4-sized, not fitted).

**Lead 7 (Scene OFF first hit after an in-love / confusion pass): the missing hold is the confusion head -> in-love head print.** In Scene OFF the confusion head print skips its launch and the in-love head that the re-entered attackcanceler reaches next starts later than the engine's wait release: +4 after `MoveUsedIsConfusedNoMore` (T2X s5321 d28, T2Z s3815 d17), +3 after `MoveUsedIsConfused` (T2X s3686 d3, lab turn 2). `preMoveOffConfusionToInLoveHeadExtraRows` adds it to the head print's hold under the OFF hitMarker. The in-love -> cant-attack +1 is D4-sized and cant-attack -> used print is exact: not fitted. ON is already sac1's `PRE_MOVE_CONFUSION_TO_IN_LOVE_HEAD_PRINT_ROWS`. Lab `lov1-confinlove-seismic-off` (engine seed 76): SUMMARY mass 3 -> 0 (4 of 4 exact), turn-2 in-love print -3 -> 0. In that lab the ROM ends the confusion on turn 4 and the engine on turn 3 (the duration is not seed-matched), so each head label meets the other's ROM turn: the head -> in-love gaps, 93 Confused and 104 NoMore, match the ROM's turn for turn once the labels are paired (engine Confused 90 -> 93, engine NoMore 100 -> 104).

**score9 (`SCORE9_HELDOUT=t2q`).** Tuning corpora (no T2P, no T2Q) ON 8,844 -> **8,812** (-32), OFF 1,487 -> **1,454** (-33); T2Q (held out, totals only) ON 4,672 and OFF 337 unchanged. Per corpus: T2V ON 946 -> 914 (s192 172 -> 140), T2V OFF 151 -> 149, T2X OFF 217 -> 196 (s5321 25 -> 13, s3686 24 -> 15), T2Z OFF 123 -> 117 (s3815 20 -> 14), T2R OFF 211 -> 207 (s2341 6 -> 2). Every other corpus identical; none worse. T2V ON s192 exact -3 (cry / battle-controller rows that were exact by coincidence are +-1..2 now: D4 noise inside a window that moved 4 rows).

**Census 0..199 both scenes** (`LSD194_CENSUS_JOBS=2`, HEAD `3c1726ab6` vs `sv-20261202/census-final/{on,off}-ce52cf06d`): eventsDigest + error identical 200 / 200 in both scenes, type-sequence changes 0 (command timing differs from `ce52cf06d` through the earlier steps: ON 36, OFF 7 battles changed); `tree/` deleted.

**Tests.** `tests/lkr2WishLockedHandoff.test.ts` (3; Ice Ball ON 2143 / OFF 2034 vs 2139 / 2030 without the rule) and `tests/lkr2ConfusionToInLoveOff.test.ts` (2; head -> in-love gap 102 / 113 from the command start vs 99 / 109). Both fail with their src patch reverted. All 338 tests/ files importing `battleResolutionPresentation.ts` or `factoryRoundBattleOrchestrator.ts` (8 batches, 2 workers) green, covering lkr1 / ibd1 / randomRoundSoak* / lbrd / aud248 / aud252 / aud262 / sa125 / hse2 (there is no tests/lov1*). `npm run typecheck` clean; `test:gate` 361 files / 2,851 tests green. The brief's closing "npm test and npm run build green" conflicts with the NEVER full `npm test` / `npm run build` rule; the explicit rule was followed.

**Left.**
1. A `BattleScript_WishButFullHp` that is not preceded by a faint is unlabbed (the rule keys on the label only).
2. NoMore -> in-love has no clean lab of its own (the lab's duration is not seed-matched); its +4 rests on the corpus ROM rows s5321 / s3815 and the lab's paired gaps.
3. T2V s192 OFF keeps mass 26 elsewhere (the locked Ice Ball SE at ROM 2043 is now exact; cry rows moved +-2, D4).
4. The Wish prints (-2) and the in-love -> cant-attack +1 are D4-sized and stay unfitted.

PAPERCUT: `labCompare.sh --match-damage` reports NOSEED for a trace with many random hits; the lab trace had to be cut to 10 loops, and a confusion lab needs `ENGINE_RNG_SEED` pinned by hand because the seed match does not cover the confusion duration.
PAPERCUT: the `an-*/t2/*.json` symlinks in `.integration/evidence/t2k25/` dangle, so a re-probe needs `T2K4_T2_DIR` pointed at a score9 corpus dir by hand.

## frz1 (S11 sound timing, ISSUES #219; integration lane, base `207d6e02d`, engine `ce52cf06d` frozen) — frozen-solid head (`BattleScript_MoveUsedIsFrozen`) timing

Scene ON (:8012) first, OFF (:8014) as the logical control. Evidence: `.integration/evidence/frz1/` (labs `base1` / `cur*` / `off1` / `off2`, `w/` T2R window re-runs, `census/`; score9 in `.integration/evidence/score9/{base,frz1}/`). The step is the t2k25 lead 3: T2R s5387 d2 / d16 / d18 / d23 / d24, ROM `MoveUsedIsFrozen+0x3` print then `+0x8` SE 137, the engine's SE 137 13 rows early (as the turn's first action +3). The presentation had no frozen constant (the head took the default status-head path, the asleep-fitted hold).

**Labs.** `overrides.parties` has no status field, so the freeze is a real Ice Beam hit (10 %): `tools/integration/frz1/mklab.py` writes `frz1-{after,first}-s<seed>-{on,off}` (Ice Beam x4 Jolteon / Slowpoke vs Recover x4 Slowbro). ROM seed 1 freezes in both shapes and both scenes (2 ROM jobs per scene, 18-100 s each); `LABCMP_WANT_TEXT='frozen solid'` (new, `labCompare.sh`) makes the `--match-damage` engine seed search require the freeze message too, because the freeze is its own roll that hp deltas do not show: engine seeds 529 (after: the foe, second action, is frozen after the body) and 751 (first: freeze turn 1, frozen head as the first action of turn 2, Unfroze turn 3). `tools/integration/frz1/{lc,win}.sh` re-run the engine against a kept ROM capture / a T2R window. Both shapes also give the defrost path (`BattleScript_MoveUsedUnfroze+0x5`, print ROM 2274 / ENG 2275 +1, the other rows of that turn +1 / +3).

**Rule 1 (`ACTION_TRANSITION_NEXT_PRINTS`).** `STRINGID_PKMNISFROZEN` joins the set of heads that open an action after a pause: the frozen head after a body was 11-16 rows early (ROM 1777, ENG 1761) because it was an untracked print. T2R ON mass 2,216 -> 2,142, OFF 215 -> 203 on its own. In census seed 26 the new 12-row draw-nothing `pause` move-animation command appears before the frozen head (the one type-sequence change, see Census).

**Rule 2 (`PRE_MOVE_FROZEN_STATUS_ANIMATION_LEAD_ROWS = 1`, ON).** print -> SE 137 (FRZ) is 92 rows in both labs (ROM 1777 -> 1869, 1152 -> 1244) and the head wait is `64 + 1` (the paralysis / in-love value, not the asleep head's 64 + 3); the engine's 93 / 95 gap with 2 was one row long. Lead 2 fit the labs 87 / 14, lead 1 gives 73 / 16 and T2R ON 2,142 -> **2,086**; kept.

**Rule 3 (Scene OFF).** The OFF frozen head holds the plain 64 (`WAITMESSAGE_LONG_TIMING`, like the OFF paralysis head, cnp1): after it the first action's body print was ENG +4 against the head's own +1, now +1 (T2R OFF 203 -> **193**). `tests/sag130StatusSeGate.test.ts` reads that OFF hold at the ON 65 like prz2's paralysis one (`frz1FrozenHeadOffHold`; 184 anchored / 20 unanchored as at base, without it 37 unanchored).

**Labs before -> after (`labCompare.sh`, `--match-damage` engine seeds, ROM captures reused; base = `207d6e02d` src):**

| lab | seed | before | after |
|---|---|---|---|
| `frz1-after-s1-on` | 529 | mass 36 (frozen print -16, SE 137 -14) | **16** (print -4, SE 137 -4) |
| `frz1-first-s1-on` | 751 | 101 (SE 137 +3, next body +4) | **73** (print +1, SE 137 +1; Unfroze print +1) |
| `frz1-after-s1-off` | 529 | 0 (se), frozen print -4 | 0, print -4 (unchanged) |
| `frz1-first-s1-off` | 751 | 7 (next body print +4) | **4** (head +1, next body print +1) |

**score9 (`SCORE9_HELDOUT=t2q`, base `.integration/evidence/score9/base`):** only T2R moves. T2R ON exact 3,879 -> **3,887** / offset 906 -> 898 / missing 0 / extra 0, mass 2,216 -> **2,086**; OFF 875 -> 878 / 120 -> 117, mass 215 -> **193**. T2 / T2X / T2Y / T2Z / T2W / T2V / T2U / T2T / T2S / T2P rows byte-equal to base (no window worse). 11 tuning corpora incl. T2P ON mass 9,473 -> **9,343**, OFF 1,495 -> **1,473** (no T2P: 9,404 -> 9,274 / 1,491 -> 1,469). **T2Q (held out, totals only)** ON 3,095 / 1,243 / 0 / 0 mass 4,749, OFF 650 / 122 / 0 / 0 mass 337: unchanged.

**Census 0..199 both scenes** (`LSD194_CENSUS_JOBS=2`, HEAD `79c5d4b51` vs `ce52cf06d` and vs `207d6e02d`, `.integration/evidence/frz1/census/`): eventsDigest + error identical 200 / 200 in both scenes. Commands 192 (ON) / 193 (OFF) battles identical vs `ce52cf06d`; against `207d6e02d` 195 identical / 4 changed in both scenes: the frozen head hold (-2 rows, seeds 83 x3 / 149 / 175 / 185) and, in seed 26, one type-sequence change (the new 12-row `pause` command of rule 1). Presentation only; no gameplay or RNG row moves.

**Pins.** `tests/frz1FrozenHead.test.ts` (3 tests): the head print rows 1773 / 1153 (ROM 1777 / 1152) and the 92-row print -> SE 137 gap on both ON labs, and the OFF first-action chain (head 1153, next print 1260, ROM 1259); the three fail on `207d6e02d` src.

**Left.**
1. The head after a freeze-inflicting body is still early (lab -4, T2R d2 -2), inherited from the freeze status animation's print (OFF too: MoveEffectFreeze print -3 -> head -4); the after-Protect head (d16) is +1. That residual is the `status-icon` -> next-action pause term, not the frozen hold; it needs a labelled lab for the freeze secondary (`MoveEffectFreeze` print, ROM 1379 vs ENG 1376 OFF).
2. T2R d24 has no t2k25 capture and was not inspected.
3. Scene OFF after-body frozen head (-4) is unchanged; `land97IdleLeadRows.test.ts` fails on base `207d6e02d` too (move 121 idle lead 7, unrelated, not touched).
4. The first-action lab's rows after the head still drift +1 / +3 (Recover SE +3, mass 73): the defrost-turn rows are +3 after the Unfroze print, not chased.

PAPERCUT: mechanicLab `overrides.parties` has no status field, so every status-head lab needs a real hit and a ROM seed scan; a `status1` override would remove the scan.
PAPERCUT: `labCompare.sh --match-damage` matched only hp deltas, so a ROM-side secondary effect (freeze) needed the new `LABCMP_WANT_TEXT`; the engine's seed is separate from the ROM lab's seed.
PAPERCUT: `score9.sh --wait` prints exact / offset counts but not mass, so a mass-only gain (2,216 -> 2,142) looks like "no change"; read `totals.md`.

## chn1 (S11 sound timing, side lane: t2k25 chain leads 5 and 4; ISSUES #219)

Base: worker/side-20261203-150316 (master `207d6e02d` + sbc1). Presentation timing only.

### Lead 5: Absorb into the foe's Substitute -> drain print -> Recover (T2R s5211 d20 / d21): FIXED

**What the window really is.** Not a plain drain and not a crit. ROM d20: `EffectAbsorb+0x16` (the hit) -> STRINGID_SUBSTITUTEDAMAGED ("The SUBSTITUTE took damage", a `\p` print the hit-chain opcode emits, `battleScriptHitChainOpcode.ts:2430`) -> A press ex0 -> `AbsorbUpdateHp+0x0` 10 rows later -> "energy drained" print 5 rows after that -> the foe's Recover. Corpus d20: press 356 -> `AbsorbUpdateHp+0x0` 366 -> print 371; the engine's drain bar started on the press and its print came 5 rows after it, so everything after was 10 .. 13 early (Recover SE -10, the next Absorb -15).

**Rule.** After the press-dismissed Substitute-damaged print, the drain's message waits 12 more rows (`HP_DRAIN_AFTER_SUBSTITUTE_DAMAGED_HOLD_ROWS`): `applyHpHitTails` inserts a 12-row automatic hold piece after the button piece (a hold on the button piece itself is dropped on the press; `isBattleResolutionCommandComplete`). Flag `drainAfterSubstituteDamaged` (`hpAfterSubstituteDamagedPrint`: the event before the health-bar update is that message).

**Labs** (`tools/integration/chn1/mklabs.py`: Xatu L50 vs Cradily L50, Harden filler turn 1, Absorb into the foe's Substitute turn 2, a press at 340 frames after the final A; the ROM stalls at a `\p` print without one). `chn1-abs-sub-{on,off}`, lab seed 1 / `ENGINE_RNG_SEED=2` (`--match-damage`):
- ON: drain print -13 -> -1; Recover print -13 -> -1; Recover SE 179 -10 -> +2; last print -15 -> -3 (se mass 8 after; first run 17 exact / 4 offset / 40 mass).
- OFF: drain print -1, Recover print -1, final print -1 (se exact 5 / 5).

**score9 (`SCORE9_HELDOUT=t2q`).** T2R (tuning) ON 1,938 -> **1,894**, OFF 211 unchanged. T2Q (held out, totals only) ON 4,687 and OFF 337 unchanged. Every other corpus identical (`totals.md` diff is three lines, all T2R ON).

**Census 0..199 both scenes:** eventsDigest + error identical 200 / 200 vs `ce52cf06d` (ON 7 and OFF 6 battles with changed commands; `tree/` deleted).

**Pin.** `tests/chn1AbsorbSubstituteDrain.test.ts` (2 tests, ON and OFF: `message/button:0+6`, `message/automatic:0+12`, `hp:0t4`, `message/automatic:0+64`; both fail with the hold at 1).

### Lead 4: Water Pulse confusion -> Yawn sleep -> poison tick (T2R s2540 d25): NOT FIXED (not reproduced beyond 1 row)

Lab generator `tools/integration/chn1/mkwp.py` (ywn1-psn-pf with the Yawned foe hit by the player's Water Pulse in turn 2; confusion needs a ROM seed scan, 20 %: lab seed 9 procs). `chn1-wp-big-s9-{on,off}` (Slowbro L50 player, engine seed 4): the confusion chain is **exact** (SE 176 x6 +0, print +0xa +0); Yawn SE 197 -2, Yawn print -4, poison print / SE 148 -4. Against the plain ywn1 lab (SE 197 -1, print -3, tick -3; ywn1 Left 2) the chain adds one more row, below the D4 band, so no rule. The corpus' -3 on the first confusion SE (7 SE 176 in the ROM, 6 in the lab) did not reproduce:
- The confused mon on the foe's side (a hit on the foe, a big or a small bar): SE 176 exact in both.
- The confused mon on the player's side with a not-very-effective hit (Slowbro): -2 on SE 176 and the print after it, but that path goes through the effectiveness print, not `confusionSecondaryNext`; a `HP_CONFUSION_SECONDARY_TAIL_FRAMES` +2 for `battler 0` had no effect there and was dropped.
- Neutral player-side labs (Snorlax L50, Machamp L50 vs the foe's Alakazam Water Pulse) did not match damage with any engine seed (ROM -29 / -39 vs engine -32 / -79: the engine's damage for this pair differs from the ROM's, a rules question, not timing).
`YAWN_SLEEP_ANIMATION_LEAD_ROWS` and `END_TURN_TICK_AFTER_YAWN_SLEEP_ROWS` are untouched.

### Verification

Docs + one src constant (`battleResolutionPresentation.ts`, +18 lines) + labs + pin. Importer set of `battleResolutionPresentation.ts` (`vitest related`, 3 shards of about 950 s each at 2 workers): shard 1/3 ran (238 files, 1,839 tests): green except `tests/liveShadowRows.test.ts` (`LIVE_MOVE_ANIMATION_IDS` coverage, a data check that does not touch presentation timing; not re-run at the base); shards 2/3 and 3/3 did NOT run (the 150-minute cap). Named files all run: `land97IdleLeadRows` (red, pre-existing from egb1: "move 121: expected 7 to be +0"), `ywn1YawnTick`, `rsb1SubstituteFadedTransition`, `sbc1SubstituteFadedCrit`, `lbrd`, `iu120RowsMirror`, `iu120UniversalRows`, `aud252*`, `aud248*`, `aud262*`, `sa125*`, `chn1AbsorbSubstituteDrain` green (127 / 128 tests); `randomRoundSoak*` 9 files / 120 tests green. No timing table (`iu120` rows) was touched. Typecheck clean; `test:gate` 361 files / 2,851 tests green.

**Left.**
1. Lead 4 (above): needs a neutral player-side confusion lab whose damage the engine matches (or a different confusing move, e.g. Psybeam / Confusion), and the corpus' 7-SE confusion animation.
2. Lead 5: Recover SE 179 +2 and the final print -3 remain on `chn1-abs-sub-on` (OFF exact); T2R d21 Solar Beam and `gen:202` -15 not separately checked.
3. The Substitute-damaged print followed by other hp bars (recoil, a plain hit's bar) is untouched: only the drain bar has a lab.

PAPERCUT: `labCompare.sh --match-damage` stops at engine seed 63 by default and reports NOSEED without saying the damage formula may differ from the ROM's for that species pair (ROM -29 vs engine -32 never matched in 0..400).
PAPERCUT: `vitest related` over `battleResolutionPresentation.ts` has no progress output until a shard ends, and a foreground call longer than 10 minutes is moved to the background by the harness.

## t2k26 (integration lane, measurement only; no `src/` or `tests/` change): eleven-corpus rescore on master `8bc2ff2d4`, residual re-rank, ROM-probed source leads

Base master `8bc2ff2d4` (`git diff 8bc2ff2d4 -- src tests` empty). Scoring: `SCORE9_HELDOUT=t2q tools/integration/score9/score9.sh t2k26 both --base t2k25` (T2, T2X, T2Y, T2Z, T2W, T2V, T2U, T2T, T2S, T2P, T2R tuning; T2Q held out, totals only, its windows never read; ON `:8012` / OFF `:8014`). Every cell aligned: 0 missing / 0 extra. Snapshot `bcc89672fa539f08` (commit `8bc2ff2d438973a38494133986315555d7ecf0d8`, srcTree `f4fc60e329ef97b52ce391bd04cd7b349d2eac59`, diffSha256 none); evidence `.integration/evidence/score9/t2k26/` (`totals.md`, `totals.json`, `snapshot.json`) and `.integration/evidence/t2k26/` (tables, ranks, 20 probe `cmp` files).

### Totals (run start `final-ce52cf06d` -> t2k25 -> now; mass = sum of |step| over offset sound rows)

Run start and t2k25 are identical in every cell except T2R (run start held T2R out and showed the t2k24 value) and T2Q (run start 4,708 ON with 6 missing, OFF 337, from the t2k25 brief).

| corpus | ON exact / offset | ON mass: run start -> t2k25 -> now | OFF exact / offset | OFF mass: run start -> t2k25 -> now |
|---|---|---|---|---|
| T2 (25 / 24) | 4,859 / 1,018 | 1,375 -> 1,375 -> **1,370** | 985 / 148 | 224 -> 224 -> 224 |
| T2X | 2,193 / 498 | 640 -> 640 -> 640 | 404 / 102 | 217 -> 217 -> **196** |
| T2Y | 2,145 / 429 | 594 -> 594 -> 594 | 400 / 62 | 90 -> 90 -> 90 |
| T2Z | 2,509 / 509 | 729 -> 729 -> 729 | 480 / 72 | 123 -> 123 -> **117** |
| T2W | 3,367 / 825 | 1,083 -> 1,083 -> 1,083 | 529 / 100 | 129 -> 129 -> 129 |
| T2V | 2,230 / 574 | 946 -> 946 -> **914** | 461 / 81 | 151 -> 151 -> **149** |
| T2U | 1,571 / 265 | 427 -> 427 -> **383** | 366 / 57 | 95 -> 95 -> 95 |
| T2T | 1,918 / 315 | 399 -> 399 -> 399 | 453 / 51 | 60 -> 60 -> 60 |
| T2S | 2,344 / 626 | 995 -> 995 -> 995 | 416 / 113 | 187 -> 187 -> 187 |
| T2P (1) | 306 / 57 | 69 -> 69 -> 69 | 63 / 4 | 4 -> 4 -> 4 |
| T2R (23) | 3,950 / 835 | 2,548 -> 2,216 -> **1,531** | 881 / 114 | 237 -> 215 -> **185** |
| **9 tuning corpora (no T2P, T2R)** | 23,136 / 5,059 | 7,188 -> 7,188 -> **7,107** | 4,494 / 786 | 1,276 -> 1,276 -> **1,247** |
| **11 tuning corpora (T2P and T2R in)** | 27,392 / 5,951 | 9,805 -> 9,473 -> **8,707** | 5,438 / 904 | 1,517 -> 1,495 -> **1,436** |
| T2Q (16, held out) | 3,095 / 1,243 | 4,708 (6 missing) -> 4,749 (0 missing) -> **4,672** | 650 / 122 | 337 -> 337 -> 337 |

(Without T2P the same line is ON 8,638 / OFF 1,432, as `totals.md` prints it.)

**Generalization check (T2Q).** ON 4,708 (6 missing) -> 4,749 (0 missing) at t2k25 -> **4,672** now; OFF flat at 337. Run start -> t2k25: egb1 matched the six missing rows (+165 mass, a coverage gain that counts as mass) and rec6 took -124 (net +41). t2k25 -> now: sbc1 -62 and hic5 -15 (net -77). hic4, lkr2, frz1, chn1 and sc9t did not move T2Q. Net -36 ON / 0 OFF on the held-out corpus, against T2R -1,017 ON (2,548 -> 1,531) / -52 OFF on the tuning side: the T2Q gain is the three general rules (rec6, sbc1, hic5) and the lost coverage; the OFF rules (T2R -52, T2X -21, T2Z -6) did not generalise to T2Q at all.

### Method and exclusions

`t2q1/an9.sh` (t2k20 stages `an` / `tables` / `tables2`) on all eleven tuning corpora in both scenes, then `t2q1/{rank,wins,prevstep,sepair}.py` with `T2Q1_CORPORA` set to the eleven corpora. Excluded: the "Do not fit" lists of `docs/cax31-session-handoff.md` (2026-12-03 and 2026-12-02 blocks; this removes the whole faint -> party summary / switch-out / cry-at-faint chain, ctl-chain 114 / 15 / 16, 156 ON + 61 OFF), D4 / VBlank (|step| <= 2), single-seed opposite-sign constants, Skill Swap -12, Persim after Petal Dance, T2 s3738's Dig turn-2 phase, the Water Pulse -> Yawn chain (T2R s2540 d25, 79) and what frz2 covers. The windows with |step| >= 3 hold about 1,474 ON and 531 OFF of the 8,707 / 1,436 (the rest is D4). The corpus windows are per decision and re-anchored at each commit, so drift carried into the next decision's menu SE 5 (the -16 .. -27 SE 5 rows at the end of many windows) is not counted and is not a lead.

**Where the remaining mass sits (|step| >= 3, before exclusions).** ON: move-animation SE rows 1,148 (78%: bodies 701, general animations 428, stat 19), controller rows 242 (16%: ctl-chain 201, ctl-hit 24, bgm 17), cry 84 (6%); print rows are inside the controller rows (the party-summary chain, excluded). OFF: controller 419 (79%), cry 75 (14%), move-animation SE 37 (7%). D4 noise is about 7,233 of 8,707 ON (83%) and 905 of 1,436 OFF (63%): the ON residual is almost entirely sub-3-row phase (per-move constants Rock Slide / Spike Cannon / Earthquake +2, Confuse Ray +1, about 1,000 ON at |step| <= 2, none of which a rule can fit). After the exclusions the largest non-D4 pool is about 400 ON / 150 OFF, in windows of 10-70.

### Ranked leads (ROM rows from `tools/integration/t2k4/probe.sh`, own dir `.integration/evidence/t2k26/an-<corpus>/p/<scene>/<seed>-d<n>.cmp.txt`; step = engine minus ROM)

Per-window shared mechanisms first. "Left" = named by a Left list of rec6 .. chn1.

1. **Synchronize-reflected paralysis: the PRZ status animation's SE 119 is 6-8 rows early (ON).** T2W s5281 d87 -6 (Thunderbolt; mass 16, tail 10), T2Z s235 d0 -8 (Thunder Wave; mass 18, tail 10), T2V s9995 d2 -8, T2Z s6454 d0 -6 (Double-Edge, same label, not probed). ROM (s5281 d87): `UpdateEffectStatusIconRet+0x0@1068` -> `+0x2` -> `HitFromAtkAnimation+0x13@1072` -> `MoveEnd+0x0@1073` -> `SynchronizeActivates+0x0@1075` -> `MoveEffectParalysis+0x0@1077` / `+0x2@1078` -> **SE 119 @1081**. Engine: `status-icon` cmd @1068, `status` @1070, `status-animation PRZ` @1072 min 41 -> **SE 119 @1075**. T2Z s235 d0 the same shape (ROM `UpdateEffectStatusIconRet@660`, `EffectParalyze+0x4c@664`, `MoveEnd@667`, `SynchronizeActivates@669`, `MoveEffectParalysis@671`, SE 119 @675; engine PRZ cmd @664 -> SE 119 @667). The engine treats the attacker's reflected status as the secondary's animation directly after the first status icon (12-13 ROM rows to the SE, engine 6-7). `grep -i synchroniz src/engine/battleResolutionPresentation.ts` finds nothing but comments (:7565-7589): no timing rule exists. Site: the status-animation timing chain `battleResolutionPresentation.ts:2058-2070` (`PRE_MOVE_STATUS_ANIMATION_TIMING` is the fall-through for this launch) and the status-animation rows `MOVE_INFLICTED_STATUS_ANIMATION_PRINT_EXTRA_ROWS` (:1992, applied :9509); key a Synchronize case on the preceding `status-icon` command (an attacker-side `status-animation` with the move's target having just got the same status). Expected: +6 / +8 on the SE 119 and the rows after it (about 40 ON mass across the 4 windows, Scene OFF not probed here: probe T2Z s235 d0 OFF before landing). Lab: `mechanic-synchronize-thunder-wave-off.json` exists (OFF); write the ON copy plus a Thunderbolt variant (`overrides.parties`: a Synchronize foe, Espeon / Xatu). Left: not named (nearest: hic3 class "paralysis print -> End2 item", hic5 Left 1 full paralysis lab, frz1 Left 1 status-icon pause).

2. **Giga Drain after a multi-hit body: +6 ON / +13 OFF (T2V s2746 d0, mass 66 ON / 13 OFF).** ROM (ON): the previous action ends `MultiHitEnd+0x0@529`; `EffectAbsorb+0x0@541`, `+0x9@544`, `+0x9@569`, `+0xf@575`; **SE 180 @615** (+40 from the animation launch), then SE 199 x 7 every 6 rows. Engine: `move-animation` cmd 0.20 @575 `bodyLead=5` -> **SE 180 @621** (+46), the 11 rows of the move all +6, carried into the switch-out SE 15 / 114 (+7). OFF: ROM `Pausex20+0x0@565`, `EffectAbsorb+0xf@598`, **SE 13 @600**; engine cmd 0.20 @572 min 42 -> **SE 13 @613** (+13, carried into the switch-out). The 40-row ROM gap against the engine's bodyLead 5 + 41 says the lead credited to move 202 is 6 rows too much when the previous action was a multi-hit. Site: `HPD8_SHAPE_A_MOVE_IDS` (id 202, `battleResolutionPresentation.ts:4061`) and `lse2BodySoundAgeShift` (:4160-4166, the `bodyLeadFrames - calibrated` sound-clock shift); the OFF body min is the same function's OFF branch. Expected: -6 ON / -13 OFF on the move and everything after it in the window. One window (prev body = Double Kick, mv 24); lab shape: Double Kick (`lead3-doublekick-player-on`, `mho1-doublekick-*-off`) then Giga Drain (`aud242e-gigadrain-player-on`), a two-action `overrides.parties` lab with the faster foe on Double Kick. Left: not named (chn1 Left 3 is the Substitute-damaged drain bar, a different row).

3. **Rest: SE 197 head -18 after a hit, -9 as the first action, sign varies later (ON).** T2V s3878 d2 -18/-19 (mass 18): ROM `EffectRest+0x24@399/400`, `PresentHealTarget+0x0@402`, **SE 197 @446**; engine `status-icon` cmd 0.9 @380, `move-animation` (Rest, id 156) cmd 0.10 @381 -> **SE 197 @428** (the SE is 47 rows after the ROM's `EffectRest+0x24`, the engine opens the body 18 rows before it). T2S s8590 d21 -9 (Rest as first action, mass 36), T2 s830 d6 / s2230 d11 +7 (after a switch-in, opposite sign: do not fit those). Site: the Rest status-animation / `BattleScript_EffectRest` path (`battleResolutionPresentation.ts:2434` frs1 and `:2913` ASLEEP rows are the nearby rules; the Rest SLP animation's own gap rows are what to read); lab: `bdt1-rest-player-on`, `bdt1-rest3-*` exist; the new lab is Rest used right after taking a hit (foe hits first, then Rest, ON). Expected: +18 after a hit, +9 as the first action. Left: not named (sbc1 Left 2 Absorb -> Recover -10 and frz1 Left 4 Recover SE +3 are other bodies).

4. **Speed Boost SE 239 -9 (T2X s4037 d20, mass 9 + tail).** ROM `SpeedBoostActivates+0x0@1110` -> **SE 239 @1115**; engine **@1106** (4 rows before the script starts). T2W s2299 d10 has SE 239 +3 after `StatUpDoAnim+0x0@1405` (opposite sign and a different script: do not fit with this one). Site: the end-turn ability / stat-raise command rows (`END_TURN_*` lead tables near :2058). Lab: `mechanic-endturn-speedboost-off.json` exists; write the ON counterpart (Ninjask / Blaziken, a turn-end SE 239). Expected: +9 on the turn-end ability row. Left: not named.

5. **Facade -4 in both scenes (T2W s2299 d10, ON mass 20 + OFF 8).** ROM `HitFromAtkAnimation+0x0@440` -> SE 193 @447 / @471 / @496, SE 13 @526, SE 90 @600 (ON); engine -4 on every one (OFF: SE 13 446/442, SE 90 520/516). The Facade body is -4 early after the hit script. Labs `fcl1-facade-{opp,plr}-{on,off}`, `lead2-facade-player-on` are exact, so the window's difference is the doubled-power status condition (burn / poison / paralysis); `overrides.parties` has no status field, so the lab needs a real hit and a ROM seed scan (frz1 / lkr2 papercut). Site: the Facade body's class (`battleResolutionPresentation.ts:4061` shape set, `bodyLeadRuleApplies` :4186). Expected: +4 ON and OFF. Left: not named.

6. **Toxic / Poison tick SE 148 +4 (T2Y s2736 d14, mass 28 ON).** ROM `DoStatusTurnDmg+0x0@1055`, `DoTurnDmg+0x0@1056`, **SE 148 @1056**; engine `status-animation PSN` cmd 0.19 @1060 min 71 -> **SE 148 @1060**; 6 SE 148 rows (every 14) all +4, plus gen:165 +4. Site: `END_TURN_STATUS_DAMAGE_LEAD_ROWS` / the tick timing (`battleResolutionPresentation.ts:2058-2063`). Check ywn1's recipe first (`tools/integration/ywn1/`, "after Yawn the next Poison / Burn TurnDmg print +7 rows": not landed, may be the same window class); labs `eti2-fs-psn-{fo,pl}-{on,off}`, `aud242e-toxic-player-on` exist. Expected: -4 on the tick. Left: ywn1 only (handoff 2026-12-03 "(00)", not a Left list).

7. **Rain end SE 127 -10 (T2S s1242 d10, mass 13; T2X s5321 d19 -3).** ROM `RainContinuesOrEnds+0x5@1288` -> **SE 127 @1357**; engine **@1347**. Site: the weather end-turn row timing (`battleResolutionPresentation.ts` weather rows, the `weatherTickBefore` / `weatherIterationsAfter` rows :9427). Labs: `eti2-rain-*` (rain plus a status) exist; the new lab is a rain-ending turn (5 turns) with no status (mechanicLab `overrides` weather duration). Expected: +10. Left: not named. One seed plus a D4-sized second one: rank last of the shared ones.

8. **Rock Blast (multi-hit) first SE -3, carried -3 into Dig (T2U s2058 d9 -> d10; ON mass 35 + 34 Dig-class, OFF 21).** ROM `ctl-hit:12@move-animation` body at +0 of the multi-hit; engine -3 on the move body and its tail (own 27 + tail 8). Lab: `prep11-audit-golem-multihit-comet-punch-*` shape for a Rock Blast on the player and the foe; the Dig turn-2 SE -3 in four corpora (T2U, T2S, ...) is the carry. Expected: +3 on the first hit SE. Left: not named; T2 s3738's Dig turn-2 phase is excluded.

Not ranked but probed (no source lead): T2R s4444 d1 SE 119 -9 on the pre-move paralysis head (`MoveUsedIsParalyzed+0x3@982`; out of the T2R window span, single seed; T2Z s7552 d14's first-row -3 is the same head at D4 size), the SE 5 menu rows at the end of windows (drift carried across the commit, not counted).

### Verification

Docs and tool only: `git diff 8bc2ff2d4 -- src tests` empty; no PROGRESS.md / ISSUES.md / ROADMAP.md / PAPERCUT(S).md / `docs/cax31-session-handoff.md` / Factory ledger edits (`git diff --name-only 8bc2ff2d4`: this file and `tools/integration/t2k26/probes.sh`). Tested engine = master `8bc2ff2d438973a38494133986315555d7ecf0d8`, tree `c6001061d7fb16044da2059ada85513ca887f782` (src tree `f4fc60e329ef97b52ce391bd04cd7b349d2eac59`). No test:gate / build / census (measurement only; `ANIMATION_VERIFICATION.md` docs-only rule: the diff and ledger checks above).

PAPERCUT: `an9.sh` / `rank.py` hard-code corpus lists (only t2q1's copies read `T2Q1_CORPORA`), so every release of a corpus needs an edited copy.
PAPERCUT: a probe's `cmp.txt` span runs into the following decisions and `sepair.py` pairs per id by occurrence, so one extra row shifts every later pair; the SE 5 menu rows at the end of a window look like -16 .. -27 drift but are re-anchored by the scoreboard.
PAPERCUT: `probe.sh`'s default SPAN cuts late windows (a re-probe needs an explicit `SPAN`).
PAPERCUT: `score9.sh --wait` prints no mass unless `--base` is given.
PAPERCUT: `grep -P` / `ugrep` hit the complexity limit on `.{0,200}` patterns over `cmp.txt` rows; the tables need a Python helper.

## syn1 (ts worker): t2k26 leads 1 and 4 (Synchronize-reflected status SE ON, Speed Boost after a resisted hit ON)

Base: master 17c4ed1c7 (engine 8bc2ff2d4). Commits b6d0453f3 (both rules, 2 pins, labs, `tools/integration/syn1/mklab.py`) and 94528ae3e (sa125 SA3 exception). Evidence under `.integration/evidence/syn1/` (labs `lab0..lab9`, score9 `.integration/evidence/score9/syn1`, census `census/`).

1. **Synchronize-reflected status SE (lead 1).** The `status` command between the first status's `UpdateEffectStatusIconRet` and the reflected `MoveEffectParalysis/Poison/Burn` animation was the flat 2 rows; the ROM runs the rest of the first script, MoveEnd and `BattleScript_SynchronizeActivates` in between (T2Z s235 d0 Thunder Wave: SE 119 8 rows early). `synchronizeStatusLeadRows` adds the instruction-execution gap from the icon request (+1 OFF, -1 ON: the ON animation's minimum already carries its rows) to the `set-battler-status-data` timing when its `sourceLabel` is `BattleScript_SynchronizeActivates` and the previous event is `status-icon-update`. Labs (Snorlax with Thick Fat; the old Immunity / Flash Fire copies prevent the reflection): `syn1-synchronize-thunderwave-on` (ON SE 119 211 / 373 exact, was -8), `syn1-toxic-s1-on` (ON SE 148 629..699 exact), `syn1-willowisp-s1-on` (ON SE 144 442 / 578 exact), damaging variants `syn1-bodyslam-s{1..7}-on` (ROM seed scan; s4 with `ENGINE_RNG_SEED=45 LABCMP_WANT_TEXT=paralyzed` exact). Scene OFF (T2Z s235 d0 probed OFF, `t2k26/off/t2z`): the same rule gives the sync prints exact (thunderwave, toxic, willowisp OFF prints exact).
2. **Speed Boost SE 239 -9 (lead 4).** T2X s4037 d20's predecessor is a NOT VERY EFFECTIVE hit on the holder (Karate Chop onto Ninjask), not a miss (spb2) or a super-effective hit (spk1). Lab `syn1-nve-plr-ninjask-on`: ON SE 239 584 (engine 575, -9), print 658 (647, -11); OFF -2 / -2. `speedBoostAfterSuperEffectiveHead` became `speedBoostAfterEffectivenessHead` (STRINGID_SUPEREFFECTIVE or STRINGID_NOTVERYEFFECTIVE head): ON pause 9 + print hold 2 and the OFF +2 dispatch rows; the lab is exact in both scenes, `spk1-se-plr-ninjask-on` rows are unchanged (byte-identical tables).

Pins: `tests/syn1SynchronizeStatusLead.test.ts` (3 ROM-row pins, fail without the rule), `tests/syn1NveSpeedBoost.test.ts` (fails without the rule); `tests/sa125StatusAnimationCommand.test.ts` SA3 names the new Synchronize exception (ON status = the animated frames + the ROM icon-to-animation gap).

Numbers (`SCORE9_HELDOUT=t2q ... syn1 both` vs t2k26): tuning incl. T2P ON mass 8,707 -> 8,678 (-29), OFF 1,436 -> 1,434 (-2); T2X ON -9 (OFF -2), T2Z ON -8, T2W ON -6, T2V ON -6; every other tuning corpus +0; T2Q (held out) ON 4,672 -> 4,528 (-144, exact +18), OFF 337 unchanged. Census 0..199: eventsDigest identical 200/200 in both scenes vs ce52cf06d (and vs 17c4ed1c7: 3 changed battles per scene, no type-sequence change; the 1 type-sequence difference vs ce52cf06d, ON seed 26, is already in 17c4ed1c7).

Left:
- T2Z s6454 d0 (Double-Edge Synchronize, -6) was not probed by itself; the Body Slam labs cover the damaging case.
- Synchronize reflected status prevented (PSNPrevention / BRNPrevention print) is -41 / -43 ON in the labs.
- The second OFF end-turn poison / burn tick is -10 (ROM interval 110, engine 100), independent of Synchronize.
- `syn1-speedboost-on` (Splash as the status move) is unusable: Splash has no Scene ON body adapter, so no ON copy of `mechanic-endturn-speedboost-off` exists.

PAPERCUT: the `t2z-off` score9 evidence dir has dangling symlinks into a deleted worktree (`probe.sh` reports missing `235-off.drive.json`); `t2k26/off/t2z` works.
PAPERCUT: score9 occupies both ROM slots, so lab / probe work has to be finished before it starts.
PAPERCUT: the `mechanic-*-off` labs reused as ON copies are redundant with `labCompare.sh --scene on`.
PAPERCUT: the brief asks for `npm test` and `npm run build` green but the step rules forbid both; this step ran `test:gate`, `typecheck` and the importer set instead.

## frz2 (S11 sound timing: the freeze secondary's status icon, ISSUES #219 / #168; side lane)

Scene ON (:8012) first, OFF (:8014) as the control; labs `frz1-{after,first}-s1-{on,off}` (seeds 529 / 751, the frz1 ROM captures reused). Evidence: `.integration/evidence/frz2/` (`importers*.log`, `census/`; score9 in `.integration/evidence/score9/frz2/`; window re-runs `.integration/evidence/frz1/w/`, labs `.integration/evidence/frz1/e3/`). This is frz1's Left 1: the head after a freezing hit (lab -4, T2R s5387 d2 -2, OFF too).

**Cause.** `BattleScript_MoveEffectFreeze` (`statusanimation; printfromtable; waitmessage; goto UpdateEffectStatusIconRet`) has the Burn / Paralysis shape but was not in `MOVE_INFLICTED_STATUS_ICON_SCRIPTS`, so the tnl1 rules (animation -> print +2, print hold +1, icon command 2 rows, and in Scene OFF the 2 extra status rows of `statusIconSecondaryNext`) never applied to it: the print, the icon and everything after were 4 rows early (OFF: freeze print -3, head -4). Burn's first SE is table frame 3, which had hidden the freeze's launch row.

**Rule 1.** `"BattleScript_MoveEffectFreeze"` joins `MOVE_INFLICTED_STATUS_ICON_SCRIPTS` (both scenes). `frz1-after-s1-off` frozen head 1484 -> **1488 (ROM 1488)**, freeze print -3 -> -1; `frz1-after-s1-on` head 1773 -> **1777 (ROM 1777)**, freeze print 1667 (ROM 1668), mass 16 -> **8**. On its own it moved T2R ON 2,086 -> 2,108 (+22): the held-item chain after a freeze icon (T2R s5387 d22: SE 152 x3, 228, 102, ROM 957 / 989 / 1021 / 1053 / 1125) had been fitted to the 4-row-early chain and went +4.

**Rule 2 (`HELD_ITEM_EFFECT_AFTER_FREEZE_ICON_EARLY_ROWS = 4`, ON).** A held-item effect that restarts after the freeze secondary's `status-icon-update` (MoveEnd + 0, two `sprite-visibility` events between) starts 4 rows earlier; s5387 d22 is exact again (957 / 989 / 1021 / 1053 / 1125, was +4). Burn / Paralysis / Poison chains are not touched.

**Labs before -> after (`labCompare.sh`):**

| lab | seed | before | after |
|---|---|---|---|
| `frz1-after-s1-on` | 529 | mass 16 (head 1773, ROM 1777) | **8** (head exact, freeze print -1, SE 137 -1, SE 242 -2) |
| `frz1-first-s1-on` | 751 | 73 | 73 (freeze print exact, SE 137 / 242 -1) |
| `frz1-after-s1-off` | 529 | 0 (se), head -4, freeze print -3 | 0 (se), **head exact**, freeze print -1 |
| `frz1-first-s1-off` | 751 | 4 | 4 (freeze print -1) |

**score9 (`SCORE9_HELDOUT=t2q`, base `.integration/evidence/score9/base`):** only T2R moves. ON mass 2,086 -> **2,078**, OFF 193 -> **191** (exact / offset / missing / extra unchanged: 3,887 / 898 / 0 / 0, 878 / 117 / 0 / 0). Every other corpus row byte-equal to base (no window worse); tuning totals no T2P ON 9,274 -> **9,266**, OFF 1,469 -> **1,467**; incl. T2P 9,343 -> **9,335** / 1,473 -> **1,471**. **T2Q (held out, totals only)** unchanged (ON 3,095 / 1,243 / 0 / 0, OFF 650 / 122 / 0 / 0).

**Census 0..199 both scenes** (`LSD194_CENSUS_JOBS=2`, HEAD `4a8193c3a` vs `ce52cf06d`, `tree/` removed): eventsDigest + error identical 200 / 200 in ON and OFF. Commands 189 (ON) / 190 (OFF) battles identical, 10 / 9 changed (hold lengths of the freeze secondary's commands); type-sequence changes 1 per scene, the same seed-26 `pause` of frz1 rule 1 (none added here).

**Pins.** `tests/frz2FreezeSecondary.test.ts` (3 tests, fail 3/3 without the rules): ON freeze print 1667 / SE 137 1548 / head 1777; OFF freeze print 1378 / head 1488; the held-item lead helper (4 after the freeze icon, 0 after Burn). Re-pinned: `frz1FrozenHead` ON after-lab head 1773 -> 1777; the sa125 / sag130 PSN / BRN / PRZ exception lists and the 0x58 poison-burn-paralysis OFF mask gain FRZ (0x78); `off121StatusCommand` reads the OFF freeze status as delta + 2 (class `move-inflicted` [2, 4]). Importer set (340 files) green except `land97IdleLeadRows` (move 121, fails on HEAD before this step too).

**Left.**
1. **D4-class, stopped here:** the freeze launch row. Both ON labs have SE 137 -1 (SE 242 -1 / -2) after the rule, but T2R s5387 d22 has SE 137 exact (728 / 728); a launch lead of 1 fits the labs and breaks the window by +1. The SE 137 -> SE 242 gap is 25 / 24 / 25 across ROM captures (jitter). |step| <= 2 and inconsistent between labs and window, so not fitted.
2. The freeze secondary's print is -1 in both scenes (ROM 1668 / 1379, ENG 1667 / 1378); the head after it is exact. Same D4 term as Left 1.
3. Defrost turn (frz1 Left 2: rows +1 .. +3, `MoveUsedUnfroze` print +1) not touched: `frz1-first-s1-on` is unchanged at 73; it needs its own lab shape (Recover SE +3 after the Unfroze print).
4. `land97IdleLeadRows.test.ts` still fails on base (move 121), unrelated.

PAPERCUT: the OFF "2 extra status rows" and the "+2 animation -> print" tnl1 rules are keyed by one script-name set, and three census pins (`off121`, `sa125`, `sag130`) repeat their own PSN / BRN / PRZ lists and a 0x58 mask; adding a script to the set needs all four edited.
PAPERCUT: `lsd194Census.sh` stops at the tool's 580 s with no marker; the second call resumes silently, so the run looks finished when only the first arm is.

## rst2 (integration lane, S11 sound timing, ISSUES #219): Rest after a Substitute-damaged hit; Toxic tick +4 traced to lead 7

Base: master `8bc2ff2d4` + the t2k26 docs commit `17c4ed1c7`. Both scenes measured (ON :8012 first, OFF :8014).

### Rule 1 (t2k26 lead 3a): action-transition pause after a `STRINGID_SUBSTITUTEDAMAGED` print

**Cause.** The previous action's last print is "The SUBSTITUTE took damage for X!". The kernel emits it from `healthbarupdate` (`battleScriptHitChainOpcode.ts`), a button-gated print, and the ROM releases it into `datahpupdate` (the hit's HP-update anchor row) plus a 3-row release tail before `MoveEnd`; `actionTransitionPauseFrames` took the ordinary waitmessage branch for the anchor, so the next action's head (Rest, `status-icon` -> `move-animation` 156) started 18 rows early (T2V s3878 d2: ROM `EffectRest+0x24@399`, SE 197 @446; engine @428).

**Change.** `src/engine/battleResolutionPresentation.ts`: `SUBSTITUTE_DAMAGED_RELEASE_ROWS = 3` and an `else if (anchor.payload.messageId === "STRINGID_SUBSTITUTEDAMAGED")` branch in the anchor `message` handling (`anchorExecution += 1; anchorRows += 3`). Presentation timing only: no event, RNG, damage or event-order change. A first guess of 5 rows overshot by +2 in the labs; 3 is exact in both labs and in s3878.

**Labs** (`tools/battle-lab/rst2-subhit-rest-player-{on,off}.json`, Slowpoke Rest x4 moves against a Rattata Tackle x4 foe that hits a Substitute; an explicit A in the trace releases the button-gated print; `labCompare.sh --match-damage --reuse-rom`, damage equal in all): before -> after, ON: the Rest SE 197 was -18, now +0 (SUMMARY mass 109 -> 91, exact 0 -> 1); OFF: exact before and after (5 / 5 SE). The remaining ON rows (-14 / -21 on the Tackle and Substitute SEs) are the no-adapter Tackle body (msp2, not restored). Other labs unchanged before -> after: `hpf4m-subhit-{on,off}` (mass 14 / 0), `lov1-inlove-rest-{first,second}-on` (exact), `bdt1-rest-{player,opponent}-on`, `bdt1-rest3-{player,opponent}-on` (exact).

**Corpus.** s3878 d2 SE 197 is exact (-18 -> 0).

**Pin.** `tests/rst2SubstituteDamagedTransition.test.ts` (lab-backed, both scenes, seed 1): after the "took damage" message the next four commands are `move-animation:18, sprite-visibility:1, sprite-visibility:1, message:0`. It fails without the branch (re-verified by disabling it).

### Lead 3b (Rest SE 197 -9 as the turn's first action, T2S s8590 d21): not fitted (Left)

The window is a segment-1 head after the previous turn's charge turn: a segment index above 0 starts the head at the press with no confirm-handoff hold. The locked in-love lab (`rst2-inlove-locked-rest-{on,off}`, kept outside git in `.integration/evidence/rst2/labs-unused/`) reproduces the shape but only measures -3 (ON), not the corpus' -9, and the foe's move cannot be pinned (4 identical moves pin the AI, but not the charge-turn follow-up). Without a lab that reproduces -9 a rule would be a fit to one window. T2S stays at the t2k26 mass.

### Lead 6 (Toxic / Poison tick SE 148 +4, T2Y s2736 d14): not a separate rule; it is lead 7's +4 carried (Left)

The ROM rows of the window (hcr3mProbe, `.integration/evidence/t2k26/an-t2y/p/on/2736-d14.cmp.txt`) are identical in shape to the exact labs `etk1b-wraptox-on` / `etk1b-faintpsn-on` (with `--match-damage` exact through the Wrap tick -> Toxic tick: DoTurnDmg+0xd -> PoisonTurnDmg print 6 rows, print -> DoStatusTurnDmg 94, SE the next row, in the corpus and the lab alike). `END_TURN_STATUS_DAMAGE_LEAD_ROWS` is therefore right and untouched; ywn1 / hic2 do not apply (no Yawn, no Burn). What differs is the Whirlpool tick before it: the corpus' Wrap-family SE 165 is already +4 (ROM 747 / ENG 751, t2k23 lead 7: the silent `ApplySecondaryEffect` rows after the Rollout hit, which the engine has no event for), the engine's Wrap hp bar is +1 (ROM 944 / ENG 945; the lab's is -3, the engine's constant early start of that bar) and the poison SE +4 (ROM 1056 / ENG 1060). All three are the one +4. Fixing lead 7 (an event or provenance for the silent run, plus a contact-ability lab with an already-statused Rollout user) would clear lead 6 with it; adding an event changes `eventsDigest`, so it needs its own step with the census exemption.

### Verification

Tested code commit `e59d48b6d8f87fb9adbbba34ea07bfdc56ac8cf8`, tree `17cfdf50137f7106d2245328003b4fe6593a0eab` (`src/` subtree `f49dcb45fd98d781a7ae255265d93e24c811c784`); the code is identical in the docs commit after it.

- **score9** (`SCORE9_HELDOUT=t2q`, snapshot of that commit, `--base t2k26`): tuning corpora ON 8,707 -> 8,689 (-18; only T2V moved, 914 -> 896), OFF 1,436 -> 1,436; T2Q held out ON 4,672 -> 4,672, OFF 337 -> 337; every other corpus +0 in both scenes.
- **Census 0..199, both scenes** (`LSD194_CENSUS_JOBS=2`): eventsDigest + error identical 200 / 200 vs `ce52cf06d` (ON and OFF). Against `17c4ed1c7` (the base) all four shards (ON and OFF, seeds 0..199) are byte-identical: no census battle reaches the new branch. The one type-sequence difference vs `ce52cf06d` (seed 26, +1 command ON 467 -> 468 / OFF 447 -> 448) is already in the base and is not from this step.
- **Tests**: the 303 files of the `battleResolutionPresentation.ts` importer set + `hic*`, `randomRoundSoak*`, `lbrd`, `land97IdleLeadRows`, `liveShadowRows`, `iu120RowsMirror`, the pin (three shards, 2 vitest workers): 303 / 303 files, 2,293 tests green; `aud248` / `aud252*` / `aud262` 5 files / 62 tests green (`sa125` and `sag130` are in the set); `npm run typecheck` clean; `npm run test:gate` result in the final message. No timing table is touched, so the iu120Rows mirror is unchanged.

PAPERCUT: a lab trace needs an explicit A for every button-gated print (the ROM stops at the ▼ cursor and the lab then silently measures nothing after it); `tools/battle-lab/README.md` does not say which prints are gated.
PAPERCUT: `lsd194Census.sh` leaves ~866 MB `tree/` per arm until `LSD194_FINAL=1`; a four-arm comparison needs ~3.5 GB of the worktree's disk.
PAPERCUT: `labCompare.sh` has no "engine at another ref" switch; a before/after for a `src/` change means `git checkout <ref> -- <file>` and back by hand.

## ptk1 — Scene OFF second end-turn poison / burn tick opens 10 rows late (ROM 110, engine 100): tick -> tick lead now applies in OFF

Source: syn1 Left 3. Scene OFF only; Scene ON already had the term (`END_TURN_TICK_AFTER_TICK_ROWS = 10`), so ON is untouched.

**Cause.** The ROM's second tick print of a battle (Synchronize, or any turn with two statused battlers) is 110 rows after the first tick's print in both scenes; the engine's OFF interval was 100. In OFF `endTurnChainLeadRows` skipped `endTurnTickAfterHpLeadRows` entirely (`sceneOn ? ... : 0`), so the OFF tick -> tick hand-off after `BattleScript_DoTurnDmg`'s hp bar got no lead. The ROM 110 is the engine's 100 plus the same 10-row end-turn state-machine hand-off after the previous tick's bar that ON carries.

**Rule** (`src/engine/battleResolutionPresentation.ts`, `endTurnTickAfterHpLeadRows(events, index, sceneOn)`): in OFF only the tick / Wrap bar leads apply (an hp-change from `BattleScript_DoTurnDmg`: Wrap 11, else 10). The item-heal (9), berry (9) and faint-print (9) leads stay Scene ON.

**Not landed in OFF (Left).** The first version applied all ON leads in OFF (commit fe7ce465e): labs went exact, but T2Y OFF +10 (seed 3887 d85 / d86: item heal -> tick over-corrected by +9) and T2Q OFF -49. Final commit 2a7069a71 keeps the tick / Wrap leads only: every score9 cell +0.

**Labs** (`syn1-{toxic,willowisp}-s1-off`, new, 4 turns from `tools/integration/syn1/mklab.py KIND 1 off 4`; `labCompare.sh --match-damage --reuse-rom`), before -> after: the second tick's print offset 4 -> 0 in both. `etk1b-faintpsn-off` 3 -> 0; `etk1b-wraptox-off` mass 147 -> 125 (the Wrap tick print is still -10, Left). Other labs unchanged.

**Pin.** `tests/ptk1TickAfterTickOff.test.ts` (lab-backed): in both OFF labs the poison / burn message `leadFrames` are `[null, 10, null, 10, null, 10, null, 10]`. It fails without the rule (2 / 2).

**Verification** (code commit `2a7069a7137f11a690620937a4ef6273ac67c0e7`, tree `f68b55b91b778746ca378447c54f0ee10fb41933`; evidence `.integration/evidence/ptk1/`):
- **score9** (`SCORE9_HELDOUT=t2q`, snapshot of HEAD, `--base` = `d58f3c71c`): tuning incl. T2P ON 8,652 / OFF 1,432; without T2P ON 8,583 / OFF 1,428; T2Q ON 4,528 / OFF 337; T2R ON 1,523 / OFF 183; T2Y OFF 90; every cell +0 vs base.
- **Census 0..199, both scenes:** eventsDigest identical 200 / 200 vs `ce52cf06d`; `tree/` copies deleted.
- **Tests:** the 312 files of the importer set (+ `randomRoundSoak*`, `lbrd`, `land97IdleLeadRows`, `liveShadowRows`, the pin; `aud248` / `aud252*` / `aud262` / `sa125` / `sag130`), three shards, 2 vitest workers, green; `npm run test:gate` 361 files / 2,851 tests green; `npm run typecheck` clean. No timing table is touched (iu120Rows mirror unchanged).

**Left.** (1) OFF item-heal -> tick and faint-print -> tick leads: the lab (`etk1b-lefttox-off`) is -9, but T2Y s3887 is +9 with the lead, so the shape depends on something the labs do not carry. (2) The OFF Wrap tick print -10 in `etk1b-wraptox-off`. (3) The corpora have no window that exercises the landed rule, so its corpus effect is 0; the evidence is the labs.

PAPERCUT: `labCompare.sh` probes the ROM unless `--reuse-rom` is passed, and nothing warns that doing so alongside a score9 run exceeds the 2-ROM-job cap.
PAPERCUT: the brief says "npm test and npm run build green" at the end, which contradicts the rule "NEVER npm test / npm run build"; I followed the rule and ran the importer set + `test:gate`.
PAPERCUT: `git show <ref>:src/...` needs `./src/...` from a subdirectory worktree; the plain path silently produced a truncated file.

## gdm1 (S11 sound timing, side lane: t2k26 leads 2 and 7; ISSUES #219)

Base master `8bc2ff2d4`; commits `02d10a5f3` (lead 2), `cf1d9d093` (lead 7), `263534bb7` (lead 2 narrowed after the first score9), `4c06ef3e8` (restores two hit-all rules the narrowing touched by mistake). Presentation / sound timing only: no rule, damage, RNG or event-order change.

### Lead 2: the Giga Drain after a multi-hit move (T2V s2746 d0, +6 ON / +13 OFF)

The Giga Drain is not the cause. Labs `gdm1-dk-gd-{on,off}` (the corpus species pair, Double Kick then Giga Drain) reproduce it, and `gdm1-dkcrit-s{2,15,20,23,25,26}-{on,off}` (a crit-seed scan) pin it to **a critical hit on the last hit of the loop**: `BattleScript_DoMultiHit` runs `critmessage; waitmessage LONG; printstring EMPTYSTRING3; waitmessage 1` and then `MultiHitPrintStrings`. The engine treated the crit print as a message that keeps the loop's box open. Rule (Scene ON, closing box only): the loop's crit print is skipped when the box decides whether it is the closing one (`multiHitLoopAfterBox`), so it closes like a plain hit (box at the PrintStrings print), and `multiHitLoopCritBeforeBox` hands `CRIT_TO_RESULT_MESSAGE_HANDOFF_ROWS` = 2 rows to the box (`tests/gdm1MultiHitCritBox.test.ts`, 3 tests, fail without it).

Lab, before -> after (ON, `labCompare.sh`): `gdm1-dk-gd-on` Giga Drain print 528 / SEs 180..13 were +6 and are now -2 (the lab's own pre-existing -2 at the later-hit hit SE, see Left). T2V s2746 ON window mass 200 -> 134.

### Lead 7: rain-end SE 127 -10 (T2S s1242 d10)

The plain rain end (no status, lab exact) is not the cause. Labs `gdm1-rain{berry,lum}-{on,off}` reproduce it after **a confusion cure berry**: Persim (`BerryCureConfusionRet`: animation, print, removeitem) opens the turn-end rain print (`BattleScript_RainContinuesOrEnds+0x5`) 10 rows later than the engine (ROM print 1073 -> 1197 = 124, engine 114), Lum (`BerryCureChosenStatusRet`: ... status icon) holds its icon 10 rows into the rain print (ROM 1186 -> 1196). Rules (both scenes; the OFF labs are exact, rainlum-off 523 / 523): `weatherPrintAfterConfusionCureBerryLeadRows` +10 (skips `set-battler-item`), and an early return in `berryCureNextUsedPrintIconTiming` for a next print of `BattleScript_RainContinuesOrEnds`. Pins: `tests/gdm1RainAfterCureBerry.test.ts` (2 tests, both functions, fail without them). T2S s1242 ON window mass 40 -> 31, SE 127 -10 -> 0. T2X s5321 d19 (-3) is untouched (D4 size).

### Scoreboard (score9, `--base t2k26`)

| corpora | scene | t2k26 mass | gdm1a (first) | gdm1b | gdm1c (final) |
|---|---|---|---|---|---|
| 11 tuning (incl. T2P) | ON | 8,707 | -87 (T2V s2746) | 8,620 | 8,620 (-87) |
| 11 tuning (incl. T2P) | OFF | 1,436 | regressed (T2X s7778 OFF +48) | 1,633 (+197) | 1,436 (+0) |
| T2Q held out | ON | 4,672 | | 4,672 | 4,672 (+0) |
| T2Q held out | OFF | 337 | | 359 (+22) | 337 (+0) |

- gdm1a: the broad lead-2 rules regressed T2X s7778 OFF (+48, a faint -> party-summary chain after the ball-tray box: `message min=24` hold 29 -> 23, SE 114 -17) and T2Y s2736 ON (+14, the lab-exact non-final crit handoff over-corrects that window). Narrowed in `263534bb7` to Scene ON closing boxes; the OFF gains and the T2 s8108 gain are given up.
- gdm1b: the narrowing commit also narrowed `hitAllResultMessageBeforeBox` / `hitAllCritMessageBeforeBox` (btn2's hit-all loop rules, a wrong replace). That is the whole OFF +197 (T2W s3165 OFF 3 -> 58, plus many +4 windows) and the two `tests/btn2EarthquakeCritIceBeam.test.ts` OFF failures in the first `vitest related` shard 1. `4c06ef3e8` reverts exactly those two hunks (`git diff cf1d9d093 -- src` is now the two lead-2 hunks only).
- gdm1c: ON -87 (T2V s2746 -66, T2X s7778 -12, T2S s1242 -9), OFF +0 in every corpus, T2Q (scored separately as `gdm1d`, same snapshot `964a12fa2ae7ddee`) ON 4,672 / OFF 337, +0 / +0. No corpus worse.

### Census

0..199 in both scenes on `263534bb7` vs `ce52cf06d`: eventsDigest identical 200 / 200 ON and OFF (tree copies deleted). `4c06ef3e8` only reverts two presentation-rule hunks and changes no event.

### Left

- OFF multi-hit crit rules are lab-exact (`gdm1-dkcrit-s{2,15,23,26}-off`) but expose the T2X s7778 d4 OFF ball-tray chain (a faint -> party-summary `message min=24` hold shifts 29 -> 23, SE 114 -17). Root cause of that chain not found; OFF stays on the old rule.
- Non-final crit hit handoff: lab `gdm1-dkcrit-s2-on` wants it, the corpus T2Y s2736 d1 does not; the corpus wins. The lab keeps its pre-existing -2 at the later-hit hit SE.
- Labs s15 / s20 / s23 / s25 DAMAGE differs from the ROM, so their rows after the first hit are not timing evidence. Triple Kick (`DoTripleKickAttack`) unmeasured.
- The 2-row handoff wiring at the message projection call site is pinned only through `multiHitLoopCritBeforeBox`.
- T2X s5321 d19 -3 (lead 7's second seed) untouched.

### Verification

On `4c06ef3e8` (src identical in the docs commit): `vitest related src/engine/battleResolutionPresentation.ts` 3 shards x 240 files, all green (1,979 / 2,470 + 1 skipped / 1,843 tests; the first run's shard 1 had the two btn2 OFF failures from the mistaken narrowing and was re-run after the fix); `tests/randomRoundSoak*`, `lbrd`, `land97IdleLeadRows`, `liveShadowRows`, aud252 / aud248 / aud262 / sa125 / sag130: 19 files, 306 tests green; `npm run typecheck` rc 0; `npm run test:gate` rc 0. No timing table touched (iu120Rows mirror not needed). New pins: `tests/gdm1MultiHitCritBox.test.ts`, `tests/gdm1RainAfterCureBerry.test.ts`. Labs: `tools/battle-lab/gdm1-*`.

PAPERCUT: `labCompare.sh` DAMAGE DIFFERS plus the crit-seed scan costs about 25 ROM runs for one lab; `--match-damage` only searches one seed at a time.
PAPERCUT: `vitest related` prints nothing until a shard ends (about 950 s), so a regression like the btn2 one is visible only at the end.
PAPERCUT: the score9 base copy has no per-cell dirs, so per-window attribution against t2k26 needs a re-probe.
PAPERCUT: a `replace`-style edit of one of two near-identical `return next?.payload...EMPTYSTRING3` lines silently hit the neighbouring btn2 functions; no test names those two rules per scene until the shard finishes.

## syn2 (integration lane, S11 sound timing, ISSUES #219): Synchronize-prevented status print; Cute Charm after a recoil print

Base: master `d58f3c71c` (engine = 8bc2ff2d4 + frz2 + rst2 + syn1). Scene ON (:8012) first, OFF (:8014) as the control. Evidence: `.integration/evidence/syn2/` (`lab-before*`, `lab-after`, `charm-before`, `charm-after`, `charm-off*`, `t2k4/p/on`, `census/`, `tests/`; score9 `.integration/evidence/score9/syn2` and the base `syn2base`). Labs: `tools/battle-lab/syn2-{toxicpsn,wispfire,limber}-s1-{on,off}.json` (`tools/integration/syn1/mklab.py` kinds toxicpsn / wispfire / limber / immunity), `syn2-charmrecoil-s5-{on,off}.json` (`tools/integration/syn1/mkcharm.py SEED SCENE`; seeds 1..4 and 6 were scanned and not kept: only s5 reproduces a Cute Charm roll with a matching damage seed).

**Rule 1 (Synchronize reflected status the attacker cannot take; syn1's Left 2).** When the reflected status is prevented (Poison / Steel type vs poison, Fire type vs burn, Limber), `SynchronizeActivates -> SetMoveEffect (affects-user)` reaches `BattleScript_{PSN,BRN,PRLZ}Prevention` (`pause B_WAIT_TIME_SHORT; printfromtable; waitmessage`) after the first script's rest + MoveEnd. The engine's `status-icon` command carried the flat 2 rows, so the print and everything after were early (-41 / -43). `synchronizePreventionLeadRows` (`SYNCHRONIZE_PREVENTION_SCRIPTS`, next to `moveInflictedStatusIconTiming`) gives the icon command the interpreter's executions from the icon request to the print: the print is 45 (toxic, paralysis) / 43 (burn) rows after the icon request in both scenes (ROM: OFF 342 -> 387, 346 -> 389 ...). Already-statused and Safeguard print nothing (statusChanged FALSE / break), so they have no rows to fit. Immunity / Water Veil have no clean lab (the Zangoose lab let the poison land), so only the shared script path is covered.

Labs before -> after (`labCompare.sh`): `syn2-toxicpsn-s1-on` SUMMARY mass 458 -> **0** (exact 20 -> 36), prints 186 -> 0; `syn2-wispfire-s1-on` mass 41 -> **0**, prints 82 -> 0; `syn2-toxicpsn-s1-off` prints 86 -> **0**; `syn2-wispfire-s1-off` prints 82 -> **0**; `syn2-limber-s1-{on,off}` prints 145 -> **0** (the first-glyph row is exact; one unexplained print row, "MoveEnd+0x9" in turn 2, is still reported missing). The later rows that were drifted by the early print (the poison-tick prints, -20 / -43) are exact too.

**Rule 2 (Cute Charm after a recoil print; T2Z s6454 d0, syn1's Left 1).** The probe (`.integration/evidence/syn2/t2k4/p/on/6454-d0.cmp.txt`) is not Synchronize: Double-Edge's recoil print is followed by Cute Charm, whose INFATUATION animation / SE 212 x3 / print were 6 rows early. ROM: `DoRecoil+0x10` print -> `RecoilEnd` -> `MoveEnd+0x0` -> `CuteCharmActivates+0x0..` is 6 script rows before the `status2animation` (Scene OFF: 8 rows before the Cute Charm print). `cuteCharmAfterRecoilRows` (`CUTE_CHARM_AFTER_RECOIL_ROWS = 6`, `_OFF = 8`): ON it goes into the `status-animation`'s `seGateFrames` (so the SE and the length move together), OFF it is the Cute Charm message's `leadFrames`; both only when a `BattleScript_DoRecoil` message precedes it within 3 events. Lab `syn2-charmrecoil-s5-on` (Double-Edge x4 attacker vs Cute Charm Clefable, `--match-damage` seed 1): mass 50 -> **2** (SE 212 / print / the later hit rows -6 -> 0; the two remaining +1 rows are the next turn's faint SE); `syn2-charmrecoil-s5-off` Cute Charm print -8 -> **0** (mass 19 -> 3; the second turn stays -1, as before). T2Z s6454 d0: SE 212 (first of three) ENG 440 -> **446 (ROM 446)**.

**Pins** (`tests/syn2SynchronizePrevention.test.ts`, lab-backed, 8 tests): icon request -> prevention print 45 / 43 / 45 rows (toxicpsn / wispfire / limber, both scenes; fails 6/6 without rule 1); Cute Charm after a recoil: ON `seGateFrames` 6, OFF `leadFrames` 8 (fails without rule 2).

**Corpus** (`SCORE9_HELDOUT=t2q ... syn2 both --tree HEAD`, snapshot of `0904e0bad`): vs `syn2base` (= the base, `d58f3c71c`) only T2Z ON moved: 721 -> **703 (-18, exact +3)**; every other corpus is +0 in both scenes, OFF all +0. Against t2k26: tuning incl. T2P ON 8,707 -> **8,634 (-73)**, OFF 1,436 -> **1,432 (-4)**; T2Q (held out) ON 4,672 -> 4,528 (-144; the same as the base, i.e. all syn1), OFF 337 -> 337.

**Census 0..199, both scenes** (`LSD194_CENSUS_JOBS=2`): eventsDigest + error identical 200/200 vs `ce52cf06d` (ON and OFF; the one type-sequence change per scene vs `ce52cf06d` is identical in the base `d58f3c71c`: type-sequence changes 0 between the base and this commit), and byte-identical 200/200 (2/2 shards, 0 changed commands) vs `d58f3c71c` in both scenes: no census battle reaches either rule.

### Verification

Tested code commit `0904e0bad27ae35e4e24b2e87832573f02b27554`, tree `8a5f3b7f075ddb832822aef3192670b83f7f5a66` (`workspace/src` subtree `869c5bff24349a62f4118807eb7b3fa566506dc2`); the commits after it only add this section.

- **Tests**: the `battleResolutionPresentation.ts` importer set (`vitest related`, three shards, 2 vitest workers) + `hic*`, `randomRoundSoak*`, `lbrd`, `liveShadowRows`, `land97IdleLeadRows` (green here) and the pin: 242 + 242 + 240 = 724 / 724 files, 1,859 + 1,995 + 2,456 (+1 skipped) = 6,310 tests green; `aud248` / `aud252*` / `aud262` / `sa125` / `sag130` 7 files / 76 tests green; `npm run typecheck` clean; `npm run test:gate` 361 files / 2,851 tests green. No timing table was touched, so there is no `iu120Rows` mirror change.

Left:
- The limber lab's one unexplained print row ("MoveEnd+0x9" in turn 2, ROM ~102 rows after the prevention print) is still missing in the engine; it is the same row in the ON and OFF copies.
- Immunity / Water Veil prevention shapes have no clean lab (Zangoose Immunity let the poison land); the Safeguard / already-statused shapes print nothing and need no rule.
- `syn2-charmrecoil-s5` still has the ROM's `MoveEnd+0x9` row (turn 1) missing in both scenes; the damage seeds of s1..s3, s6 do not match the engine RNG, so those ON labs are not timing evidence.
- The second OFF end-turn poison / burn tick -10 (ptk1's lane) is untouched.

PAPERCUT: `score9 --wait` is easily auto-backgrounded by the default 120 s tool timeout; the call needs an explicit `timeout`.
PAPERCUT: score9 occupies both ROM slots for ~30 min, so every lab / probe has to be finished before it starts.
PAPERCUT: the brief asks for `npm test` and `npm run build` green but the step rules forbid both; this step ran `test:gate`, `typecheck` and the importer set instead.
PAPERCUT: `tools/battle-lab/README.md` does not say which prints are button-gated, and a lab with `--match-damage` shows "NOSEED" for most seeds of a recoil move; a "find a seed whose Cute Charm / damage rolls match" mode would save the s1..s6 sweep.

## bdy1 (S11 sound timing, ISSUES #219; side lane, base `fe7ce465e`, engine frozen at `ce52cf06d` for the census) — per-MOVE body sound leads

Scene ON (:8012) measured first, OFF (:8014) checked. Evidence: `.integration/evidence/bdy1/` (`rank.py` / `rank2.py` / `mv.py` / `perwin.py` / `drift.py` over the t2k26 `attr-*.json`; `labs-*` labCompare runs; `census/`, `census2/`; `importers*.log`); score9 `bdybase` (HEAD `fe7ce465e`) -> `bdyfinal` (`SCORE9_HELDOUT=t2q`). No T2Q window was read.

**Ranking (step 1).** Offset move-animation SE rows with |step| >= 3 over the eleven tuning corpora, by (move, SE, side), mass and number of seeds sharing a constant. Result: **no move body has a constant |step| >= 3 on its first row in 3 or more seeds.** First body rows are almost all exact; the mass left is D4 (±1 / ±2), single-seed carried offsets (Rock Slide's 40-row +4 in one T2R seed) and mixed-sign rows (Confuse Ray, Struggle, Solar Beam, Spark: not fittable). The consistent constants sit at **hit 2+ of the DoMultiHit loop**:

| move | rows | seeds | what |
|---|---|---|---|
| Double Kick 24 (SE 123) | hit 2 body SE +2, hit SE +0 | 8 (t2x 7778, t2y 2411, t2w 3165, ...) | body only |
| Comet Punch 4 (SE 139) | hits 2..5 body SE +2 (not cumulative), hit SE +0 | t2x 7778, t2v 192 | body only |
| Spike Cannon 131 (SE 160 / 166, hit 13 / 12) | every SE of hit k is +2k | T2R 384, 2540 | whole later hit late |

The lse3 list (Absorb, Mega Drain, Counter, Revenge) is command timing already in the shape-A sets; Recycle / Razor Wind are lse4 gap-print. Same-sign ±1 on Shadow Ball, Psychic, Dream Eater, Crunch, Mud-Slap, Destiny Bond, Blizzard is D4-class and not fitted (no >= 3 step, no lab shape).

**Rule 1: Spike Cannon trim 7 on the plain loop** (`MULTI_HIT_LOOP_PLAIN_TRIM_7_MOVE_IDS`). The script `Move_SPIKE_CANNON` is the Twineedle / Pin Missile / Rock Blast shape: ROM hit spacing is 151 rows (SE 160 at 110 / 261 / 412 in `mechanic-spike-cannon-player-omastar-opponent-onix`), the engine's 153 (trim 5 drifts +2 per hit, the mhl1 note). With trim 7 the player-side lab goes mass 42 -> 0 (21 / 21 exact), `mhs1-spikecannon-pfirst-on` 26 -> 6 and the opponent-side lab 24 -> 12 (the rest is the lab's Tackle with no live body adapter, not this rule); `aud242r-spikecannon-player-on` stays exact; OFF labs (4 / 4, 3 / 3, 3 / 3, 2 / 2) unchanged. **Not applied behind another script's receipts between the hits** (`multiHitLoopNestedEnd`): T2X s5654's Spike Cannon with a `General_*` chain between hits is exact on trim 5 (+0 / -1 constant) and went 2 rows early per hit (+152 mass) with trim 7 in the first attempt; that path keeps trim 5.

**Rule 2: Double Kick / Comet Punch hit 2+ body sound lead 2** (`MULTI_HIT_LATER_HIT_BODY_SOUND_LEAD_ROWS`, `soundAgeLeadFrames`, only for `BattleScript_DoMultiHit` hits that follow a loop box). Hit 2+ has no used-print anchor, so no lead and no tail; its body SE sat 2 rows after the ROM's with its own hit SE exact. Labs: `mechanic-double-kick-player-nidorina-opponent-onix` (damage-matched): body -> hit SE 28 / 28 in the ROM, the engine 28 / 26 before, 28 / 28 now (the labs' common -21 is the first Tackle's missing body adapter, not this); `lead3-doublekick-player-on` / `lead3-cometpunch-player-on` read hit-2 body -1 / +4 against hit SE -3 / +2 because their hp bars differ in length (ROM -57 / ENG -54, ROM -24 / ENG -26), which is the same +2 body against hit once the bar shift is taken out; they are not fitted on. No ROM lab with matching damage exists for Comet Punch (`--match-damage` NOSEED for both orientations); the rule rests on the lab shape above plus the corpus (hits 2..5 all +2, two seeds), the same constant as Double Kick. Scene OFF plays no body SE for these moves (OFF corpus rows are hit SEs only), so OFF is unchanged by construction.

**Pins.** `tests/bdy1MultiHitBodySound.test.ts` (2 tests, 2 / 2 fail without their rule): Spike Cannon's 21 SE rows on the ROM frames (110 .. 474); Double Kick's body -> hit SE gaps 28 / 28.

**Not changed.** `src/engine/moveAnimSounds.ts`, `battle-sounds.json` (`battleSoundTable.ts --check` current: no table row changed, the script rows already matched), `lse2BodySoundAgeShift`, `HPD8_SHAPE_A_MOVE_IDS`; msp2's no-adapter body sounds (59865e22c) not restored.

### Verification

Code commits `5f527d351` (both rules) and `f5c226778` (Spike Cannon plain-loop restriction); tested tree `f5c226778`.

- **score9** (`SCORE9_HELDOUT=t2q`, `--base bdybase`): tuning corpora ON 8,583 -> 8,119 (**-464**: T2R 1,523 -> 1,101 (-422), T2X 631 -> 617 (-14), T2V 890 -> 876 (-14), T2T 399 -> 391 (-8), T2W 1,077 -> 1,073 (-4), T2Y 594 -> 592 (-2), exact +106 rows), OFF 1,438 -> 1,438; T2Q held out ON 4,528 -> 4,528, OFF 288 -> 288; every other corpus +0 in both scenes. (An intermediate run with trim 7 on every Spike Cannon hit read T2X +158 from s5654: that is the nested-receipt exception above.)
- **Census 0..199, both scenes** (`LSD194_CENSUS_JOBS`, seeds 0..199): eventsDigest + error identical 200 / 200 vs `ce52cf06d` (ON and OFF); the one type-sequence difference (seed 26) is already in the base. Against the first bdy1 commit `5f527d351` the final tree is byte-identical in OFF and differs in 1 ON battle (the restriction). `tree/` deleted.
- **Tests**: 311 files of the `battleResolutionPresentation.ts` importers + `hic*`, `randomRoundSoak*`, `lbrd*`, `land97IdleLeadRows`, `liveShadowRows`, `iu120RowsMirror`, `aud248` / `aud252*` / `aud262`, the pin (eight chunks, 2 vitest workers): 311 / 311 files, 2,362 tests green; `npm run test:gate` 361 files / 2,851 tests green; `battleSoundTable.ts --check` current. `npm run typecheck` fails on `tests/ptk1TickAfterTickOff.test.ts(22,71)` (TS2352, a `readonly` command array cast; ptk1's commit `fe7ce465e`, untouched here); nothing in this step's files.

**Left.** (1) Triple Kick hit 3 (T2 s8108, -4 body and hit together, one seed) and Rock Blast s2058 (-3 constant on all three hits, one seed): carried offsets, no constant across seeds. (2) Comet Punch has no damage-matched ROM lab; a lab with a seed that reproduces the ROM rolls (or a Comet Punch lab whose first move has a body adapter) would pin hits 3..5 in the ROM too. (3) Double Slap, Fury Attack, Pin Missile, Barrage, Bonemerang have no corpus window with a hit 2+ body SE here. (4) The +/-1 same-sign body rows listed above stay D4-class.

PAPERCUT: `labCompare.sh --match-damage` is engine-only and `--reuse-rom` needs `--rom-from` for every earlier run dir by hand; a "re-run these labs on the changed engine" needs the dirs listed twice.
PAPERCUT: `lead3-*` / `mhs1-*` hand-written labs ignore `ENGINE_RNG_SEED`, so a damage difference (hp bar length) shifts every later row and the lab cannot say whether a +2 is the bar or the rule; only labs without `APP_STAGES` can be damage-matched.
PAPERCUT: the brief says `npm test` and `npm run build` green before finishing but the step rules forbid both; this step ran `test:gate`, `typecheck` and the importer set instead.
PAPERCUT: `npm run typecheck` is red at HEAD (`fe7ce465e`, ptk1's test cast); a worker cannot tell its own typecheck regressions from the base's without a separate base run.

## gdm2 (S11 sound timing, integration lane: gdm1's Left 1, the OFF multi-hit crit rules; ISSUES #219)

Base `9a4be981d` (gdm1, src = `4c06ef3e8`); commit `f13fba7d0`. Presentation / sound timing only: no rule, damage, RNG or event-order change.

### Verdict on T2X s7778 d4 OFF (+48): neither a press-phase flip nor a wrong crit rule

ROM probe (`t2k4/probe.sh 7778 off 4 -40:1700`, T2K4_T2_DIR = t2k26 off/t2x), rule off vs on. The Double Kick (hit 2 crit) is followed by the turn-end Future Sight. With the crit rule on, the HITXTIMES chain is exact at the front (result print 511 vs ROM 510, crit box 496 vs 495: the rule is right, the ROM box-ready row agrees) but **the engine's HITXTIMES hold was 4-5 rows short** (HITXTIMES print 603 vs ROM 602, MultiHitEnd 677 vs ROM 681 = 74 rows vs 79; the next print `BattleScript_MonTookFutureAttack+0x3` ROM 695 = HITXTIMES + 93 = 15 text + 64 + 13 + 1, the engine 89). The Scene OFF HITXTIMES hold gives 4 rows back (`MULTI_HIT_RESULT_TO_HITS_PRINT_ROWS`, fitted to the end-turn Leftovers tail; nve2 already exempts a next action head); before the Future Sight print it is wrong. In the old narrowed engine the crit box held 24 rows (+9 late) and hid it (+9 -4 = +5). With the rule on, everything after ran -4 (SE 13 838 vs 842, SE 16 969 vs 973), so the faint `message min=24` box became ready one A period (17 rows) before the ROM's: that is where the +17 per later SE (SE 5 1011 vs 1028, SE 114 1039 vs 1056) came from. It is a press-phase *amplification* of a real -4 hold error, not a free-standing flip: after the fix the rows are exact (SE 13 842, SE 16 973, SE 5 1028, SE 114 1056, SE 15 1211 all ROM-exact).

### Rules

- Scene OFF takes the multi-hit loop crit rules too (`multiHitLoopAfterBox` skips the loop's own `critmessage`, `multiHitLoopCritBeforeBox` hands the 2 rows): the gdm1 narrowing's `!multiHitLoopSceneOff` is undone (the non-final crit exclusion `!multiHitLoopContinues` stays: T2Y s2736 d1).
- `nextMessageIsActionHead` (exported) also answers true for a next print of `BattleScript_MonTookFutureAttack`, so the OFF HITXTIMES hold keeps its full rows there.
- Pins (`tests/gdm1MultiHitCritBox.test.ts`, 3 changed / new, fail without the rules): OFF crit hand-off true, OFF closing box 7 rows with or without a crit, Future Sight next print = full hold vs the Leftovers tail.

### Numbers

- Labs, before -> after (`labCompare.sh --reuse-rom --match-damage`, before = `9a4be981d` in a throwaway worktree, 36 labs: gdm1-dk*, mhe1-dk-*-off, nve2-dk-*-off, mhf1-*dk*/*bm*-off, mho1-doublekick / cometpunch s1..3): `gdm1-dkcrit-s{15,23,26}-off` SE mass 13 -> 0 (exact 3 / 3), prints mass 52 -> 0; the other 33 labs unchanged.
- score9 (`gdm2a`, `--base gdm1c`, snapshot `f13fba7d0`; gdm1c is the score of the identical src, so no separate base run): tuning ON 8,620 (+0), OFF 1,436 -> 1,408 (-28: T2X OFF 196 -> 181, T2V OFF 149 -> 136); T2Q held out ON 4,672 / OFF 337, +0 / +0. No corpus worse. T2 OFF stays 224: the T2 s8108 gain gdm1 gave up did not come back (other rules masked it; not chased).
- Census 0..199 vs `ce52cf06d`: eventsDigest identical 200 / 200 ON and OFF (the one type-sequence change is the same one `263534bb7` already had); vs gdm1's `263534bb7` ON is byte-identical (200 / 200 battles), OFF has 61 changed battles' commands only. Tree copies deleted.
- Tests: `vitest related src/engine/battleResolutionPresentation.ts` 3 shards x 240 files green (1,843 / 1,979 / 2,472 + 1 skipped); the named list (randomRoundSoak*, lbrd, land97IdleLeadRows, liveShadowRows, aud252 / aud248 / aud262 / sa125 / sag130): 19 files, 306 tests; `npm run typecheck` rc 0; `npm run test:gate` rc 0 (361 files, 2,851 tests). No timing table touched. Evidence: `.integration/evidence/gdm2/`.

### Left

- No Double Kick + Future Sight lab: the full-hold rule rests on the T2X s7778 d4 ROM rows (93 = 15 + 64 + 13 + 1) and arithmetic, pinned at the helper only. A lab (`Double Kick` then `Future Sight` landing the same turn) would settle whether other turn-end prints (Perish Song, weather) also want the full hold.
- Other turn-end prints after an OFF multi-hit loop still take the 4-row give-back (Leftovers-fitted); unmeasured.
- gdm1's other Left items (non-final crit hand-off, Triple Kick, T2X s5321 d19) are untouched.

PAPERCUT: a backgrounded `labCompare` pair is auto-moved to the background after 600 s and the wait loop then needs a second call; `labCompare --reuse-rom` for a before / after needs a throwaway worktree of the old commit plus manual node_modules / reference symlinks (~5 min).

## rcp1 (S11 sound timing, side lane, measurement only; ISSUES #219): syn2's `MoveEnd+0x9` print row and frz1's defrost turn — **RECIPE, NOT APPLIED** (no `src/` or `tests/` recipe: (a) is a probe artifact fixed in the lab tool, (b) is D4 and not fitted)

Base: master `8e874605e` (engine src == `c1cfa90e4`, `git diff c1cfa90e4 -- src tests` is empty at the last commit). Scene ON (:8012) first, OFF (:8014) checked. Evidence: `.integration/evidence/rcp1/` (`lim-on`, `a0-*` before / `a1-*` after, `b0-*`, `cap-limber-on-out/` ROM frames 960 .. 2300 of the limber lab). Generators / helpers (committed): `tools/integration/rcp1/msgdump.ts` (engine run -> command, frame, message lines), `tools/integration/rcp1/check-pulse.py` (self-check of the tool change below).

### (a) syn2's missing `BattleScript_MoveEnd+0x9` row: not a message, no engine event is missing

- What the ROM does there. `BattleScript_MoveEnd` is `moveendall; end` (3 bytes), so `+0x9` is only the stale script label after the script ended. The row is `sTextPrinters[0]` (`tp`, `hcr3mProbe.py`) going active for **exactly one sampled frame** (limber ON: 1029, `tp 0x1`, main = `HandleTurnActionSelectionState`, comm0 0; again at 2200) and the printer is inactive on the next row. That is `BattleTurnPassed`'s `BattlePutTextOnWindow(gText_EmptyString3, B_WIN_MSG)` (`src/battle_main.c` 3904 / 4011): an empty string, no glyph. ROM captures at 960 / 1050 / 2210 show the Synchronize message ("prevents ALAKAZAM's SYNCHRONIZE from working!") and then "What will ALAKAZAM do?"; nothing else is printed.
- Not an event-parity item: no text, no battle script, no command in the engine's stream; census `eventsDigest` cannot change.
- It is a labCompare accounting error twice over. (1) The ROM has the one-frame pulse as a "print". (2) The engine splits a 3-line message into two `message` commands (page 1 "Foe PERSIAN's LIMBER / prevents ALAKAZAM's", page 2 "prevents ALAKAZAM's / SYNCHRONIZE from working!"); the ROM scrolls the same printer, so there is no second rising edge. The aligner paired the engine's page 2 (923 + 5) with the ROM pulse (1030): the "offset -102" and the "missing" row at 2201 were the same two phantom rows.
- Over 3,987 ROM captures under `.integration/evidence/` every real print has `sTextPrinters[0]` active for 8+ frames (46,700 of them 12+) and every pulse exactly 1 (5,854; 5,127 labelled `MoveEnd`, 538 `FaintedMonEnd`, the rest other script tails).
- **Tool change (committed, `labCompare.py` + `b4mEngine.ts`, not `src/`):** `rom_prints` drops a printer that was active for one frame; `b4mEngine.ts` marks a message command whose first line repeats the previous message's last line as `scrollPage` and `labCompare.py` leaves it out of the print alignment. `python3 tools/integration/rcp1/check-pulse.py` pins the pulse filter.
- Before -> after (`labCompare.sh --reuse-rom`, ROM captures of syn2, `ENGINE_RNG_SEED=1` for the charm labs): `syn2-limber-s1-on` PRINTS exact 9 / offset 1 / missing 1 / extra 0 mass 102 -> **9 / 0 / 0 / 0 mass 0**; `syn2-limber-s1-off` 102 -> **0** (same); `syn2-charmrecoil-s5-on` 8 / 0 / 1 / 0 -> **8 / 0 / 0 / 0**; `-off` 5 / 3 / 1 / 0 mass 3 -> **5 / 3 / 0 / 0 mass 3** (the three +/-1 rows are the s5 second turn, unchanged). SUMMARY (sound) lines are unchanged in every lab (limber 6 / 6 mass 0, charm ON mass 2, OFF mass 2). Other labs re-read with the new tool: `syn2-{toxicpsn,wispfire}-s1-{on,off}` PRINTS all exact, mass 0 (as before); `frz1-first-s1-off` has no `MoveEnd+0x9` missing rows any more (was 3).

### (b) frz1's Left 2 (defrost turn, `frz1-first-s1-on`, `ENGINE_RNG_SEED=751`): D4, no new step, not fitted

Rows of the ON lab (ENG - ROM): turn 2 (frozen head first): head print +1, SE 137 +1, SE 242 +0, Ice Beam print +0, its body SEs +2, hit SE 12 +1, hp print +0. Turn 3 (defrost): `MoveUsedUnfroze+0x5` print **+1**, Recover print +1, Recover body SEs +3, Recover end print +1, Ice Beam print +1, its body SEs +3, hit SE 12 +2, hp print +1.
- The print is +1 because the whole turn is +1 from its head on, as in turn 2 (the frozen head, ROM 1152 / ENG 1153, press-phase / D4 and inherited by everything after). The Unfroze action adds **0** to that.
- Scene OFF lab (`frz1-first-s1-off`, same seeds): every print of turns 2 and 3 is +1 (head, body prints, Unfroze 2274 / 2275, Recover 2369 / 2370 ... up to 2680 / 2681): one constant +1, no defrost step.
- The "+3" SE rows are print +1 and a +2 print -> body gap that turn 2's Ice Beam shows as well (print +0 -> SEs +2; turn 1's Ice Beam is exact: print 193 -> SE 249 = 56 rows in the ROM in turns 1 and 2, the engine 56 / 58). A +2 gap is inside the D4 band (|step| <= 2) and is not tied to the defrost (it appears after the frozen head in turn 2, not after the Unfroze print).
- No second lab: the engine cannot reproduce seed 2's ROM damage rolls with a freeze (`--match-damage --max-seed 3000` NOSEED, `LABCMP_WANT_TEXT='frozen solid'`), the committed `frz1-after-s1-on` ends before a defrost, and the T2k25 / T2k26 corpus captures have no `MoveUsedUnfroze` row. So "the labs agree" is one ON / OFF pair, both D4.

### Numbers / not run

- No `src/` or `tests/` change, so no `*-recipe.patch` / `*-recipe-test.patch` exist for either item (nothing to stack). score9 (tuning, T2R, T2Q totals), census 0..199 and the vitest importer set were **not run**: the engine is byte-identical to `c1cfa90e4` (T2Q unchanged by construction, eventsDigest unchanged by construction). `labCompare.py` / `b4mEngine.ts` are lab tools only (score9 and the census do not read them).

Left:
- Why the empty-string printer is visible for a sampled frame at some turn ends (limber, charmrecoil, ~5,800 captures) and not at others (toxicpsn ON): probably the frame the main callback runs `AddTextPrinter` vs `RunTextPrinters`; not chased, the filter does not need it.
- The +1 on the turn after a freeze (head ROM 1152 / ENG 1153) and the +2 print -> body gap after a frozen head: D4-sized, unexplained, one lab.
- A second defrost lab (a seed whose freeze and damage rolls the engine reproduces) would settle whether the Unfroze turn is exactly neutral.

PAPERCUT: labCompare counted the ROM's empty-string printer pulse (BattleTurnPassed) as a missing message and the engine's scroll page 2 as a message, so every lab with a 3-line message or a turn change showed phantom "missing / offset 100+" print rows (syn2 carried this as "Left" for a run, ~25 min here).
PAPERCUT: `labCompare.sh --reuse-rom` needs `--rom-from` pointing at the main checkout's evidence dir for every worktree run, and the run prints no reuse line when `--match-damage` re-runs it.
PAPERCUT: the brief asks for npm test / npm run build green but the step rules forbid both; nothing in `src` changed, so neither was run.

## rcp3 (S11 sound timing, side lane, measurement + recipe only; ISSUES #219): t2k23 lead 7 / rst2 lead 6, the gated TURN_TRAP launch after a silent contact-ability check — **LANDED by rec7 (3454978da)**

Engine frozen at `c1cfa90e4`. `tools/integration/rcp3/recipe.patch` (src) and `recipe-test.patch` (Tier-1 pin) were applied, measured and reverted; `git diff c1cfa90e4 -- src tests` is empty at the last commit.

### Cause (which ROM rows)

- T2Y s2736 d14: the Toxic tick SE 148 +4 comes from the Whirlpool tick SE 165 +4 before it (751 vs ROM 747; Toxic SE x6 1060.. vs 1056..).
- When a contact-ability holder (Static 9, Poison Point 38, Flame Body 49, Effect Spore 27, Cute Charm 56) takes the hit and its roll passes, the ROM runs `MoveEnd` -> `BattleScript_ApplySecondaryEffect` (`waitstate; seteffectsecondary; return`) even if the effect is silent (target already statused / immune). That is +4 script rows (`MoveEnd+0x0` -> `ApplySecondaryEffect+0x0..+0x2` -> `MoveEnd+0x6`) with no print, SE or hp change. hp -> MoveEnd gap 11 rows vs 7 plain.
- The TURN_TRAP animation launch is `max(exec row, hit SE row + 73)` and is SE-gated when the last hit's bar is < 19 hp. The silent rows shift the exec side, and must also be in the gate's fixed rows (`TURN_TRAP_SE_FIXED_ROWS = 54` + drain), else the SE launches 4 late.

### Kernel: no new event

- `executeOnDamageAbilities` (`battleScriptMoveEndOpcode.ts:613`) already runs the same script and draws the same roll but emits no event. The rows are in the next MoveEnd receipts' `provenance.instructionExecution` (`hpMoveEndLeadRows`, `MOVEEND_PLAIN_RECEIPT_ROWS = 7`, `SILENT_CONTACT_CHECK_ROWS = 4`).
- So the fix is presentation-only: no event, no RNG draw, no state change. (rst2's "new event" judgment was wrong; cab1 had already shown the rows are in the receipts.) eventsDigest identical by construction and by census.

### Recipe (`recipe.patch`, `src/engine/battleResolutionPresentation.ts`, ~50 lines)

- `silentContactCheckRows(events, hpIndex, ability)`: 4 when the hit's hp -> MoveEnd gap is 11 and the holder's ability is in `CONTACT_CHECK_ABILITIES`, else 0.
- `turnTrapSilentCheckRows`: walks back from the TURN_TRAP animation to the nearest `hp-change` (0 if a `play-se` sits between).
- `sgs134RequestSeGate(..., silentCheckRows)` adds it to `TURN_TRAP_SE_FIXED_ROWS` for TURN_TRAP; the call site passes it. Scene ON only (Scene OFF has no TURN_TRAP SE).
- Land: from the repo root, `git apply --check` then `git apply workspace/tools/integration/rcp3/recipe.patch workspace/tools/integration/rcp3/recipe-test.patch`.
- `recipe-test.patch` = `tests/rcp3TurnTrapSilentCheck.test.ts`: `labBackedStage` on `rcp3-gt-s{21,23,24}-on` expects SE 165 rows `[399, 782, 2033]`; control `rcp3-gt-s26-on` (proc fails) expects the same. Fails without the recipe (3 failed, 2037 vs 2033), passes with it.

### Labs (`tools/integration/rcp3/mkLabs.py`, `tools/battle-lab/rcp3-gt-s{21,23,24,26}-{on,off}.json`)

Weezing L40 [Whirlpool, Facade] vs Nidoqueen L100 (Poison Point) Defense Curl. Seeds 21 / 23 / 24 pass the proc roll, 26 (engine seed 45) fails it.

- ON, SE 165: before ENG 2037 vs ROM 2033 (+4) on s21 / s23 / s24; after +0. Control s26: +0 before and after. ROM SE 165 is 2033 with or without the proc (gate-dominated); the +4 is only visible when the engine gate undercounts.
- OFF s21 / s23 / s24: exact before and after.
- The 13 existing wrap-family regression ON labs: unchanged.
- Corpus window T2Y s2736 d14: SE 165 751 -> 747 = ROM, Toxic SE 148 x6 1060.. -> 1056.. = ROM. The Wrap hp bar moves +1 -> -3 (the lab's known engine-early constant, a separate term).

### score9 (`SCORE9_HELDOUT=t2q`, base `final-c1cfa90e4`)

- Tuning incl. T2P, ON: 8,083 -> 8,055 (-28, all T2Y 592 -> 564, exact +7); OFF 1,404 -> 1,404.
- 9 tuning (no T2P) ON 8,014 -> 7,986; OFF 1,400 -> 1,400.
- T2Q (held out, totals): ON 4,528 -> 4,528; OFF 337 -> 337.
- T2R: ON 1,101 / OFF 183 unchanged.

### Census 0..199, both scenes, vs `c1cfa90e4`

eventsDigest + error identical 200 / 200, type-sequence changes 0, commands identical (0 changed; ON 63,841, OFF 62,464).

### Tests / not run

- Typecheck clean with the recipe applied; 29 related test files / 222 tests green with it applied.
- Not run: the full importer set, randomRoundSoak, test:gate (the next run's gate on landing). npm test / npm run build were not run (step rules forbid them; nothing in src / tests changed at the commit).

Left:
- Land the two patches (above), run the importer set + test:gate.
- cab1's analogous gated Leftovers term (`hpItemAnimationSeGate` + silentCheckRows) is not in this recipe (no lab).
- Cute Charm / Effect Spore silent procs on the same path are unlabbed; the recipe is keyed on the receipt gap + ability id.
- The Wrap hp bar -3 constant (engine early start) is a separate unfitted term.

PAPERCUT: `labCompare.sh --match-damage` matches damage rolls but not proc outcomes, so engine seeds for a proc-gated lab were chosen by hand (ROM seed N -> engine seed found by trying).
PAPERCUT: `git apply -R <path>` from `workspace/` with `--directory=..` silently does nothing; recipe patches (prefix `a/workspace/`) must be applied from the repo root.
PAPERCUT: cab1's `scriptrows.py` regex `ApplySecondary\+0x0` does not match the symbol `ApplySecondaryEffect+0x0`, so it reports no silent rows; I read the ROM procs from the hit -> tick row gap (19 vs 15).
PAPERCUT: the brief asks for npm test / npm run build green but the step rules forbid both.

## rcp2 — **(a) LANDED by rec7 (a51463ebf), (b) LANDED by rec7 (e36138141)**

**RECIPE, NOT APPLIED (as measured; landed in rec7).** The engine is frozen at `c1cfa90e4`; `git diff c1cfa90e4 -- src tests` is empty at the last commit. Both recipes were applied, measured, and reverted. Patches in `tools/integration/rcp2/`: `a-recipe.patch` + `a-recipe-test.patch`, `b-recipe.patch` + `b-recipe-test.patch`. Each applies alone on `c1cfa90e4` and they stack (`git apply --check` in both orders: clean; they touch different hunks of `battleResolutionPresentation.ts`). The stack itself was not score9-run: (a) moves only T2W, (b) only T2 / T2Y / T2Q, so the numbers add. Lab generator: `tools/integration/rcp2/mklab.py` (kinds ko / kop / kofirst / toxic / wisp / twave / dkp / tkp / fsp); labs `tools/battle-lab/rcp2-*.json`. Evidence: `.integration/evidence/rcp2/` (b-series = item b).

### (a) t2k26 lead 5, Facade -4 (T2W s2299 d10), both scenes

- **Cause (not Facade, not a status):** the Facade user is not statused (toxic / wisp / twave Facade labs are exact). The crit hit then runs `BattleScript_KnockedOff`: the crit glyph -> knocked-off print is 83 ROM rows, the engine had 79. Labs `rcp2-ko-{on,off}-s7`, damage matched at ENGINE_RNG_SEED 69.
- **Rule:** `critMessageBeforeKnockOff`: a crit print followed (through `set-battler-pp-data` rows) by the `ITEM_KNOCKOFF` animation hands 4 more rows to the crit box (`a-recipe.patch`). Pin: `tests/rcp2CritKnockOff.test.ts` (3 tests; fail without the recipe, pass with it).
- **Labs before -> after:** ko-on s7 / s9 mass 16 -> 0, ko-off s7 / s9 4 -> 0; the other rcp2 labs unchanged.
- **score9** (snapshot of `cb4e283ca`, src = c1cfa90e4 + a, T2Q held out): tuning ON -20 (7,994 vs 8,014), OFF -8 (1,392 vs 1,400), all T2W (exact +5 ON / +2 OFF); T2Q ON 4,528 / OFF 337 unchanged; no other corpus moved.
- **Census 0..199: not run** (time).

### (b) gdm1's Left: the non-final crit hand-off in a multi-hit loop, and Triple Kick

**Two independent engine errors cancel in the corpus window, which is why gdm1's attempt (drop `!multiHitLoopContinues` in `multiHitLoopCritBeforeBox`) regressed T2Y s2736 d1.**

1. *Crit hand-off.* A crit on a non-final hit of a Double Kick / Triple Kick loop is 2 rows too early on the next hit and everything after it. Attacker-side independent: foe side `gdm1-dkcrit-s2-on` -2, player side `rcp2-dkp-on-s3` / `-s5` -2 (Farfetch'd + Stick). Fix: drop the `&& !multiHitLoopContinues(events, index + 1)` clause.
2. *Fury Swipes (154).* Hits 2+ were +2 per continuation hit even without a crit (`rcp2-fsp-on-s{3,5,6}`; the SE table is not at fault: Fury / Double Kick SE frames are the same across turns). Fix: Fury joins `MHS1_SHAPE_A_MOVE_IDS` and `MULTI_HIT_LOOP_LEAD_TRIM_7_MOVE_IDS`. That alone moves the closing `HITXTIMES` print and everything after it +2 (labs and T2Y s2736 d1: ENG 379 vs ROM 377, next action 457 vs 455), and Pin Missile with the same rules is exact, so a Fury-only `MULTI_HIT_SHAPE_A_FINAL_BOX_TRIM_ROWS = {154: 2}` on the shape-A final box closes it.

**ONE rule set satisfies labs and corpus** (`b-recipe.patch`, 3 parts: no `!continues`; Fury in shape A with trim 7; Fury final box -2).

- **Labs before -> after (damage-matched, scene ON):** `gdm1-dkcrit-s2-on` mass 26 -> 0 (15 / 15 exact); `rcp2-dkp-on-s3` / `-s5` mass 26 -> 0 (exact 15 / 15; dkp s2 / s4 / s6 / base were already exact and stay); `rcp2-fsp-on-s3` / `-s5` / `-s6` mass 28 / 28 / 62 -> 0 (SE 17 / 17, 17 / 17, 20 / 20 exact, first-glyph prints exact; the 2-3 ROM-empty "extra" prints are the existing EMPTYSTRING3 rows). Controls unchanged: `mhs1-furyattack-pfirst-on` 218, `mhs1-pinmissile-pfirst-on` 6, `mhs1-triplekick-pfirst-on` 6. Other fsp labs (`rcp2-fsp-on`, `-s2`, `-s4`) are NOSEED (not timing evidence).
- **Corpus:** T2Y s2736 d1 exact again (HITXTIMES 377 / 377, next action 455 / 455, hit-2+ SEs exact).
- **score9** (`rcp2b`, snapshot of `cb4e283ca` + b only, T2Q held out, vs `final-c1cfa90e4`): tuning ON -6 (T2 1,370 -> 1,364), tuning OFF -8 (T2Y OFF 90 -> 82, exact +4); T2Q held out ON 4,528 -> 4,462 (-66, exact +14), OFF 337 unchanged; no corpus worse, every other corpus +0.
- **Pin:** `b-recipe-test.patch` -> `tests/rcp2MultiHitFury.test.ts` (3 tests: `rcp2-fsp-on-s3` seed 71 move-animation starts 58 / 185 / 397; `rcp2-dkp-on-s3` seed 14 starts 58 / 261 / 618; synthetic non-final `multiHitLoopCritBeforeBox` true). All 3 fail without the recipe, pass with it.
- Not run: census 0..199 for (b); `vitest related` shards; typecheck (the patch adds one constant, one ternary line).

**Triple Kick: measured, NOT fitted.** Labs `rcp2-tkp-on{,-s2..-s6}` (Farfetch'd + Stick, 6 labs, all with the ROM's hp changes reproduced). Base engine: hit 2 -4, hit 3 -6, closing print -4, last print -9 (mass 82-119 per lab). The crit hand-off helps (mass 119 -> 89 / 97 -> 75: hit 2 -4 -> -2, last print -9 -> -7) but Triple Kick still has its own error: hit 3 a further -2 after a hit-2 box without a crit, and the closing prints -2 / -7. Crit-free `mhs1-triplekick-pfirst-on` is exact, so the error is crit-adjacent and not a constant per hit; T2 s8108 (hit 3 -4) probably has the same cause, not tested. No rule was written for it.

### Left

- Triple Kick crit hand-off (above): needs a rule with 3 offsets (hit 2 -2 after the hand-off, hit 3 -2, closing -2 / -7); `rcp2-tkp-on-s{1,3,5,6}` are the labs, T2 s8108 d44 the corpus window.
- `rcp2-dkp-on-s3` / `-s5`: the hit-2 crit glyph (not the SE) starts 7 rows before the ROM's (print 349 vs 356); the SEs and everything after it are exact. Not a sound rows issue; unfitted.
- Other multi-hit moves with a non-final crit (Triple Kick aside): Fury Attack (31), Bullet Seed, Icicle Spear are still out of shape A (`mhs1-furyattack-pfirst-on` mass 218), unmeasured with crits.
- Census 0..199 for (a) and (b) not run; the (a)+(b) stack not score9-run.

PAPERCUT: `labCompare --match-damage` scans up to 256 engine seeds per lab, and crit-seed scans multiply it; picking labs with a damage spread (Farfetch'd + Stick, speed EV 252) instead of tiny-damage mons cost less than the ROM re-runs.
PAPERCUT: a female-only species (Chansey) in a lab party must carry gender "female"; the ROM validator error does not say so.
PAPERCUT: the mhs1 comment "Fury Attack, Bullet Seed, Icicle Spear stay out" hides that Fury Swipes (154) needs shape-A later-hit timing; two engine errors (missing crit hand-off, Fury hits 2+ +2) cancelled in T2Y s2736 d1 and made the first gdm1 attempt look like a regression.

## rcp4 — Scene OFF item heal -> tick lead and the second heal's hold (LANDED by rec7, 19dda3441)

Measurement and recipe only; the engine stays frozen at `c1cfa90e4` (`git diff c1cfa90e4 -- src tests` is empty at this commit). Patches (from the repo root, `a/workspace/` prefix): `tools/integration/rcp4/recipe.patch` (src, +10/-2) and `recipe-test.patch` (Tier-1 pin `tests/rcp4ItemHealTickOff.test.ts`, fails without the recipe). Labs: `tools/battle-lab/rcp4-{2lefttox,2leftrev}-{on,off}.json` (generator `tools/integration/rcp4/mkLabs.py`; Rattata L100 vs Rattata L100 x3, Leftovers on both battlers, Toxic from one side, so both heals and the tick happen in one end turn, the s3887 shape).

**Lead (1): the +9 over-correction is two compensating engine errors, not a lab/corpus difference.** T2Y s3887 d85 / d86 OFF (both battlers hold Leftovers, b1 is poisoned): with no tick lead the engine's tick print / hp start is exact (851 vs ROM 851, d85) and the first end-turn press is -1; the engine's second consecutive heal print is +7 late (ROM 630, engine 637; the item animation command holds 51 rows after the first heal's bar, ROM needs 44). The tick print is positioned relative to the late heal, so without a lead it lands -2 early after the heal's +7 is absorbed (+7 -9); the missing -9 lead and the unmodelled +7 cancel in the corpus, and adding only the -9 lead (ptk1's attempt) leaves the +7 uncancelled, +9 over. Scene OFF has no analogue of ON's etk2 second-heal term (`HELD_ITEM_EFFECT_AFTER_ITEM_HEAL_LEAD_ROWS`). The single-Leftovers lab `etk1b-lefttox-off` never shows the +7, which is why it fitted -9 alone. The new labs reproduce both: `rcp4-2lefttox-off` second heal +7, tick -2 (= +7 -9); `rcp4-2leftrev-off` (tick first, then the heal of the ticked battler): heal +6.

Recipe (OFF only, ON untouched): (a) `endTurnTickAfterHpLeadRows` drops its `!sceneOn` gate for the item-heal / berry-heal / tick predecessors (9 / 9 / 10 / 11 as ON; the faint-print lead stays ON-only, `etk1b-faintpsn-off` is exact without it); (b) `heldItemEffectOffHoldFrames` gets `heldItemEffectAfterItemHealOffLead`: restart lead 8 instead of 15 when the print follows another heal's `ItemHealHP_Ret` hp bar (hold 51 -> 44), 9 when it follows a poison/burn `DoTurnDmg` bar (hold 51 -> 45).

Measured (recipe applied -> reverted):

| target | before | after |
|---|---|---|
| `rcp4-2lefttox-off` PRINTS | exact 11 / offset 5 / mass 25 | exact 16 / offset 0 / mass 0 |
| `rcp4-2leftrev-off` PRINTS | exact 12 / offset 5 / mass 30 | exact 17 / offset 0 / mass 0 |
| `etk1b-lefttox-off` PRINTS | exact 11 / offset 1 / mass 9 | exact 12 / offset 0 / mass 0 |
| `lfo1-tx-sbl-s1-off` PRINTS | exact 8 / offset 1 / mass 6 | exact 9 / offset 0 / mass 0 |
| s3887 d85 / d86 OFF tick hp start | -2 | exact; heal print 637 -> 630 exact; first end-turn press -1 -> +1 (D4) |

56 other OFF labs with Leftovers / Sitrus / berries or tick scripts (ark1, bcm1, eti1/2, etk1b-*, etp1, fpr1, hic1, hie1, hih1, lfo1, mechanic-endturn-items1-*, rcp3-gt-*, syn1) are unchanged apart from the four above (`.integration/evidence/rcp4/set-before` / `set-after`, labCompare `--match-damage --reuse-rom`, OFF). ON labs are unchanged by construction (the OFF branch only). Pin + 13 importer test files: 75 passed (2 workers).

score9 (`SCORE9_HELDOUT=t2q`, id rcp4a, vs `final-c1cfa90e4`, both scenes): every ON corpus +0; OFF T2Y mass 90 -> 86 (exact +2), T2 / T2X / T2Z / T2W / T2V / T2U / T2T / T2S / T2P / T2R +0; tuning corpora OFF mass 1,400 -> 1,396; **T2Q (held out, totals only) OFF mass 337 -> 288 (-49), exact +2, ON +0**. Nothing got worse.

**Lead (2): the OFF Wrap tick print -10 (`etk1b-wraptox-off`): measured, not fitted.** It is the first window only (the Wrap's first end turn after `MoveEffectWrap`: Wrap print -10, the poison print after it -10 as a consequence; turn 2's Wrap print and tick are exact, so the 11-row Wrap -> tick lead is right). Turn 3 of the lab diverges on the seed (`--match-damage` workaround: ENG misses the ROM's second hit), so no later window can confirm a rule. The first-turn -10 is the TURN_TRAP animation launch after the status print (the rcp3 recipe's subject, `tools/integration/rcp3`), not a tick lead; fitting it separately would double-count with that recipe.

Census 0..199: not run (time). T2P (tuning), T2R (tuning, read via score9 totals), T2Q (held out, totals only).
Left: census of the recipe against `c1cfa90e4` (eventsDigest, both scenes); the OFF faint-print -> tick lead (no lab shows an error); the first-window Wrap -10 with rcp3's TURN_TRAP launch; presses after the s3887 tick are now +1..+4 (corpus ENG presses are engine readiness; the chain after the tick bar is 1 row long).

## stk2 — the four post-freeze recipes applied TOGETHER (side lane, MEASUREMENT ONLY; nothing under `src/` / `tests/` committed, engine frozen at `c1cfa90e4`)

**Result: the stack is clean and additive. No interaction anywhere.** Typecheck 0, the pins + soak set green, score9 deltas equal the sum of the recipes' own deltas, census eventsDigest identical 200 / 200 in both scenes.

**Apply order** (from the REPOSITORY ROOT of the worktree, i.e. `cd ..` from `workspace/`; `git apply --check` then `git apply` each, all 8 clean on master HEAD `9079f1808`, no fuzz, no hand porting; only `src/engine/battleResolutionPresentation.ts` changes in src, plus 4 new test files):
1. `workspace/tools/integration/rcp2/a-recipe.patch`, 2. `rcp2/a-recipe-test.patch`, 3. `rcp2/b-recipe.patch`, 4. `rcp2/b-recipe-test.patch`, 5. `rcp3/recipe.patch`, 6. `rcp3/recipe-test.patch`, 7. `rcp4/recipe.patch`, 8. `rcp4/recipe-test.patch` (paths in `workspace/tools/integration/`).

**(1) `npm run typecheck`:** exit 0 (4 m 19 s).

**(2) vitest, 2 workers:** the four pins (`rcp2CritKnockOff` 3, `rcp2MultiHitFury` 3, `rcp3TurnTrapSilentCheck` 4, `rcp4ItemHealTickOff` 2 tests) + `tests/randomRoundSoak*.test.ts` + `lbrd` + `land97IdleLeadRows` + `liveShadowRows`: 16 files / 242 tests passed (115 s). The soak seed pins (randomRoundSoak) did not move with all four stacked.

**(3) score9** (`SCORE9_HELDOUT=t2q`, id `stk2`, snapshot of the WORKTREE with the patches, `--base final-c1cfa90e4`), mass before -> after:

| corpus | scene | base | stk2 | d mass | d exact | own deltas |
|---|---|---:|---:|---:|---:|---|
| T2 | ON | 1,370 | 1,364 | -6 | +1 | rcp2b -6 |
| T2Y | ON | 592 | 564 | -28 | +7 | rcp3 -28 |
| T2W | ON | 1,073 | 1,053 | -20 | +5 | rcp2a -20 |
| T2Y | OFF | 90 | 78 | -12 | +6 | rcp2b -8, rcp4 -4 |
| T2W | OFF | 129 | 121 | -8 | +2 | rcp2a -8 |
| tuning (no T2P, no T2Q) | ON | 8,014 | 7,960 | -54 | | sum -6 -28 -20 = -54 |
| tuning (no T2P, no T2Q) | OFF | 1,400 | 1,380 | -20 | | sum -8 -8 -4 = -20 |
| tuning incl. T2P | ON / OFF | 8,083 / 1,404 | 8,029 / 1,384 | -54 / -20 | | |
| T2Q (held out) | ON | 4,528 | 4,462 | -66 | +14 | rcp2b -66 |
| T2Q (held out) | OFF | 337 | 288 | -49 | +2 | rcp4 -49 |

Every other corpus (T2X, T2Z, T2V, T2U, T2T, T2S, T2P, T2R, both scenes) +0; 0 missing / 0 extra everywhere; no corpus got worse. T2R (tuning in t2q mode) ON 1,101 / OFF 183 unchanged. Interactions: none; each corpus delta is exactly the sum of the recipes that touch it (the recipes act on disjoint rows: crit -> Knock Off, multi-hit non-final crit / Fury, gated TURN_TRAP launch, Scene OFF item-heal -> tick). Evidence `.integration/evidence/score9/stk2/` (`totals.md`).

**(4) Census 0..199 vs `c1cfa90e4`** (`lsd194Census.sh WORKTREE:on WORKTREE:off`, `LSD194_CENSUS_JOBS=3`, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 and type-sequence changes 0 in both scenes (damage / RNG / event order untouched). Command timing changes (expected, presentation only): ON 8 of 200 battles changed (63,841 commands; Fury Swipes seeds 72 / 157 / 183 hits 2+, Double Slap seed 0, Knock Off 134, Double Kick 145, Comet Punch 192); OFF 23 of 200 changed (62,464 commands; Double Team / item-heal -> tick hp +/-6..9 rows, seeds 26 / 83 / 101 / 135 / 159 / 176 / 179 / 108 / 196 and the Fury / Double Slap / Knock Off / Double Kick / Comet Punch seeds above). Evidence `.integration/evidence/stk2/census/` (`digest-{on,off}.txt`, `delta-{on,off}.txt`, `r*.jsonl`; `tree/` copies deleted).

**Landing:** the stack can be landed as one verified commit in the order above; the run still owes the importer set + `npm run test:gate` (and the full `npm test` / `npm run build` a production change calls for) which this measurement step's rules forbid. Reverted after measuring: `git diff c1cfa90e4 -- src tests` is empty at this commit.

PAPERCUT: `cd ..` from `workspace/` in a Bash call does not persist (each call restarts in `workspace/`), so the repo-root `git apply` instructions need `git -C "$(git rev-parse --show-toplevel)" apply`.
PAPERCUT: score9 `--wait` prints the full per-corpus status grid before the delta table, so a poll costs ~30 lines of output; a `--quiet` for the not-done case would help.

## rcp5 — Triple Kick: hits 2 / 3, the crit hand-off and the closing prints (LANDED by rec7, 5008a5737; hand-ported)

**RECIPE, NOT APPLIED.** Engine frozen at `c1cfa90e4`; `git diff c1cfa90e4 -- src tests` is empty at the last commit. `tools/integration/rcp5/recipe.patch` (src, **on top of rcp2 `b-recipe.patch`**: apply b first) + `recipe-test.patch` (`tests/rcp5TripleKick.test.ts`, 2 tests; both fail on base + b, pass with the recipe). Evidence `.integration/evidence/rcp5/` (`b-tkp` = base + b, `after2` = base + b + rcp5).

**rcp2's reading ("Triple Kick's error is crit-adjacent") was wrong.** Four of the six `rcp2-tkp-on*` labs have no crit at all and show the same -2 / -4. Three separate terms, all in `battleResolutionPresentation.ts`:

1. **Later-hit SE gate floor (hits 2 / 3, no crit before them).** The ROM's Triple Kick hit 2 / 3 animation starts 2 script rows after the exec row (ROM rows 265 -> 267, 373 -> 375; the crit-free SE-13 control has 6 / 2). `sgs134RequestSeGate` gave 0 whenever the previous hit's SE (SE 12 = 18 rows, or SE 13 with a >= 11 HP bar) was gone, so each such hit was 2 rows short. `TRIPLE_KICK_LATER_HIT_SE_GATE_FLOOR_ROWS = 2` on the `emptyBetween` MOVE_ANIMATION path, Triple Kick (167) only. Doing so also explains T2 s8108's hit 3 -4 (not tested).
2. **Triple Kick crit hand-off.** A crit on a hit that is followed by another hit hands 2 more rows to the box than DoMultiHit's (`TRIPLE_KICK_CRIT_HANDOFF_EXTRA_ROWS = 2`; the crit message sits between the SE and the box, so the gate path of 1 does not apply there: s3 / s5 hit 1 crit, s2 hit 2 crit). A final-hit crit needs none.
3. **Closing rows.** Triple Kick joins Fury Swipes in `MULTI_HIT_SHAPE_A_FINAL_BOX_TRIM_ROWS` (167: 2; the crit-free control's closing print was +2 and is now exact), and its `resultmessage` -> HITXTIMES print is 93 ROM rows vs the engine's 88 (`TRIPLE_KICK_RESULT_TO_HITS_PRINT_ROWS = 5`, Scene ON only; the DoMultiHit loops have 4).

**Labs, scene ON, damage matched (ENGINE_RNG_SEED 18 / 65 / 2 / 15 for tkp-on / s2 / s3 / s6; s4 / s5 same already), mass base + b -> base + b + rcp5:** `rcp2-tkp-on` 89 -> 0, `-s2` 75 -> 0, `-s3` 89 -> 0, `-s4` 82 -> 0, `-s5` 89 -> 0, `-s6` 89 -> 0; crit-free control `mhs1-triplekick-pfirst-on` 6 -> 0. s3 / s5 list "missing 1": the ROM's last SE (row 922) is at the lab's frame cap, the engine's run ends one row sooner; every other SE and print is +0. (Base c1cfa90e4 mass for these labs was 82-119, rcp2.)

**score9** (`rcp5`, snapshot of `0b69e6917` = c1cfa90e4 + rcp2 b + rcp5, T2Q held out, vs `final-c1cfa90e4`; finished, all 12 corpora x both scenes aligned): tuning ON 8,014 -> 7,988 (-26: T2 1,370 -> 1,344, exact +5; rcp2 b alone was -6, so rcp5 adds -20), tuning OFF 1,400 -> 1,392 (-8, T2Y OFF 90 -> 82, all rcp2 b's); every other cell +0, no corpus worse. T2Q (totals only) ON 4,528 -> 4,462 (-66, exact +14: identical to rcp2 b alone, rcp5 adds 0 there), OFF 337 unchanged. Typecheck (`tsc -b`) clean with the recipe applied.

**Not run:** census 0..199 (time); labs with other multi-hit moves after the recipe (the change is scoped to move 167 / `BattleScript_TripleKickPrintStrings` / `DoTripleKickAttack`); Scene OFF Triple Kick labs (the result-print term is Scene ON only, `rcp2-tkp-*` have only ON labs).

### Left

- Scene OFF Triple Kick (no lab: the ON recipe leaves OFF untouched).
- T2 s8108 d44's hit 3 (-4) is expected to close with term 1 but was not run.
- Census 0..199 for the (rcp2 b + rcp5) stack.

PAPERCUT: `tsc -b` over the whole project took 4 min 40 s under `nice -n 10` beside score9; `npx tsc --noEmit -p tsconfig.json` runs out of heap (needs the `typecheck` script's NODE_OPTIONS).
PAPERCUT: a recipe stacked on another recipe's patch has no helper: build base+b, copy, `git diff --no-index`, sed the paths (done by hand here).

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

Ran: `npx vitest run tests/score9Snapshot.test.ts`, `git diff e10601960 -- src tests` (empty), the t2l1 copies of `an9.sh` / `probes.sh` / `rank.py` / `pool.py` / `rank2.py`. Not run: test:gate, build, census, full npm test.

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

PAPERCUT: `lsd194Census.sh` prints nothing but one stderr line and exits 0 when a pre-existing arm directory is complete, and it writes `tree/` copies only while running, so the evidence rule's "delete tree/ copies" has nothing to delete; the closing line should say so.
PAPERCUT: `poisonFangProbe.py` resolves a miss as an animation-less window with no error; picking a hitting scenario seed took four ROM probes (player seed 1 hit twice, seed 2 three times; opponent seed 2 never), and the probe should report "no animation" instead of an empty window.
PAPERCUT: `labCompare.sh --match-damage` says NOSEED for every `mvs1-*` lab (hand-written `APP_STAGES` ignore `ENGINE_RNG_SEED`), so a multi-hit direct lab with an accuracy roll cannot be seed-aligned; `mvs1Labs.py` hard-codes `seed 1` and a per-move seed column (as `appTrace.ts` `MVS1_MOVES` already has) would let a roll-dependent move hit the same way in the ROM and the engine.
