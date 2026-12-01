# aud251: S11 (audio) T2 scoreboard refresh (measurement + one controller fix)

Tested tree: `466ad7724` (tree `683edf05c`), oracles Battle Scene ON `:8012` / OFF `:8014`. Evidence (ignored dir): `.integration/evidence/aud251/` =
`chain/<seed>-<scene>.{req,setup,engine,drive,frozen,tl,cmp,snd}.json` (T2 runs), `chain/summary.log`, `scoreboard.{txt,json}` (first pass, no tail), `scoreboard4.{txt,json}` (final, with tail), `toprows.txt`, `tail/` (Part 2 ROM windows).
Baseline: `docs/aud248-s11-scoreboard.md` (tree `3bf10bbcf`, its Part 1 table). Since then: aud248 Part 2 (stat-change SE emitter), aud249 / aud250 (general
animation SEs), aud242h-l (move-SE lifetimes), cry2 (cry-task samples), psn2.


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

## btp3 -- LANDED by rec3 (926729725) (integration lane, MEASUREMENT + RECIPE ONLY): Baton Pass send-in sound timing (ISSUES #219), Scene ON first, OFF checked

**No `src/` or `tests/` change is committed** (`git diff f1c160d39 -- src tests` empty). The recipe is exported as two patches made from the repo root (`git diff`), landing is a separate step. Tested code: base HEAD `d287d3e87` (tree `8073727f7`, frozen engine `81d098cff`) plus the two patches; the census ran on a worktree snapshot of exactly that state (tree `wt-74c46b30b`).

**Landing.** From the repo root: `git apply workspace/tools/integration/btp3/recipe.patch` (3 files in `src/engine/`: `battleResolutionPresentation.ts`, `battleStartSounds.ts`, `tickSounds.ts`), then `git apply workspace/tools/integration/btp3/recipe-test.patch` (`tests/btp3BatonPassSendIn.test.ts`, new, 6 pins; and `tests/offs152SceneOffForcedSwitch.test.ts`, see conflict below). Both `git apply --check` clean on the base. Then rebuild (`ENGINE_BUILD` changes) and re-run the landing gates.

**Recipe.**
1. Foe Baton Pass, Scene OFF (a): new `BATON_PASS_SCENE_OFF_FOE_RETURN_TO_BALL_PRINT_GAP_FRAMES = 6` for the removal gap before the SWITCHINMON print when `sceneOffRemoval && battler === 1` (OFF player-side and ON values unchanged), and the foe `BattleScript_EffectBatonPass` SWITCHINMON message +2 hold no longer requires scene ON. This moves the ball-open SE15 and the following cry by +3.
2. Player party-menu Baton Pass, both scenes (c): the switch-in command carries `batonPass: true` (only when `battler === 0` and the send-in label is `BattleScript_EffectBatonPass`); `tickSounds` passes a sound-only lead `BATON_PASS_PARTY_SEND_OUT_SOUND_LEAD_FRAMES = 3` to `emitPartySendOutSounds` (new optional `soundLeadFrames` parameter, added to the release clock). Only the sound clock moves; the visuals were not re-measured.

**Labs** (`tools/battle-lab/btp3-*`, generator `tools/integration/btp3/makeLabs.py`; plus btn2 labs). ENG-ROM mass before -> after:

| lab | OFF | ON |
|---|---|---|
| btn2-slam-{jolteon-player-golbat, onix-player-golbat, p27-repl-golem, p27-repl-shuckle, p27-player-golem} | 6 -> 0 | 0 |
| btn2-slam-p27-repl-sableye | 3 -> 0 | 0 |
| btn2-bp-pl-slam-s1 (player; SE15 549 exact) | 3 -> 0 | 3 -> 0 |
| btn2-bp-fo-slam-s1 (Ninjask passer) | 8 -> 3 | -1 residual, unchanged |
| btp3-bp-pl-swd-s1 (stat carry) | SE15 exact (2183) | SE15 exact |
| btp3-bp-pl-sub-s1 (Substitute carry) | SE15 exact (2183) | SE15 exact |

The player Swords Dance carry is the same as the control; the foe Intimidate carry is the same as the control. The foe Substitute carry is not constructible (see Left). (btn2-bp-fo-slam-s1-on "6 -> 7" in a summary is a `--kinds` artifact: the after run included the cry row; every aligned row is the same.)

**Corpora** (rescore of the frozen rows with the recipe; mass ON / OFF, base in parentheses; 0 missing / 0 extra everywhere; aligned seeds identical except the one OFF outlier below):

| corpus | ON | OFF |
|---|---|---|
| T2 | 1590 (1590) | 241 (250) |
| T2X | 923 (935) | 272 (290) |
| T2Y | 744 (744) | 143 (143) |
| T2Z | 1007 (1007) | 168 (168) |
| T2W | 2017 (2017) | 159 (157) |
| T2V | 1792 (1792) | 263 (275) |
| T2U | 541 (541) | 187 (199) |
| T2T | 587 (587) | 117 (117) |
| T2S (held-out, check only; windows not read) | 1809 (1815) | 277 (285) |

Base reruns on T2W off, T2X on/off, T2V off, T2U off reproduced the PROGRESS values exactly. T2X s4037 / s7778 player Baton Pass SE15 / cry +3 -> 0 in both scenes. Eight foe OFF Baton Pass rows in T2X / T2V / T2U improved (-3 -> 0, -4 -> -1, and the rows after them in the window).

**Census 0..199** (WORKTREE snapshot vs HEAD `d287d3e87`): ON eventsDigest + error identical 200/200 (0 changed commands); OFF identical 200/200 digests (192 battles identical, 8 changed battles / 62,463 commands changed, presentation only: the `batonPass` flag and gap are timing, the eventsDigest is unchanged).

**Tests with the recipe applied** (incl. the test patch): 25 targeted files (btn2 / btp / batonPass / asr / apx215 / sub* / substitute* / lbrd / iu120RowsMirror) 204 tests pass; `randomRoundSoak*` 9 files 120 tests pass; importers of the three changed files, 155 files in three chunks, all pass (the offs152 failure below fixed in the test patch, 6/6); `npm run typecheck` clean. Tests were run in the foreground, 2 workers.

**Conflict to resolve at landing.** `tests/offs152SceneOffForcedSwitch.test.ts` "Baton Pass (opponent attacker)" pins the foe OFF gap to the ROM recording `off148-baton-pass-opp` (glyph = removal + 5, `minimumFrames: 5`). The labs and all corpora want removal + 6 for the sound rows. The test patch points that case at the new foe constant (6); the recording and the sound labs disagree by one row, which is unresolved (the recording may time the print, the labs time SE15 / cry).

**Left.**
- The Ninjask-passer labs (btn2-bp-fo-slam-s1, btp3 bp-fo-ctl / bp-fo-int) keep -1 on print / SE15 / cry in both scenes (the ROM body-to-removal interval is 46 rows against 45; species / lab variance).
- T2W s5281 OFF: foe Baton Pass SE15 / cry goes -1 -> +2 (T2W OFF 157 -> 159). The same Baton Pass in ON is exact (SE224 -2); Espeon passer, Clamperl incoming; cause unknown.
- (b) Player Baton Pass behind a Substitute: SE224 -2 (ROM 42 rows, engine 40), one lab only; move 226 is not in `LIVE_SUBSTITUTE_SWAP_BODY_CELLS` so it is on the approximate path.
- The foe AI re-picks Substitute on turn 2 where the ROM AI Baton Passes, so the foe Substitute carry cannot be constructed.
- The engine lacks the player's SWITCHINMON print in the party-menu Baton Pass labs (lab rows after it show -37; corpus windows are anchored and do not show it).
- The player recipe moves only the sound clock; the party send-out visuals were not re-measured.

## rdg1 -- LANDED by rec3 (df2013e7a) (filed as rar1 by the worker; renamed by the supervisor: `tools/integration/rar1/recipe.patch` is the earlier landed step's) (side lane, MEASUREMENT + RECIPE ONLY): Roar's cry wait, and the Scene ON forced drag-in ball SE

**No `src/` or `tests/` change is committed** (`git diff f1c160d39 -- src tests` empty; base master `f1c160d39`, frozen engine `81d098cff`). Committed: 48 labs `tools/battle-lab/rar1w-roar-*.json` (generator `tools/integration/rdg1/crLabs.py`), `tools/integration/rdg1/recipe.patch` + `recipe-test.patch`. Evidence: `/tmp/rar1/` (not kept). **Name collision:** `tools/integration/rdg1/` already held an earlier, already landed rar1 recipe (`labs.sh`, `makeLabs.py`, `phase.json`, `t2on.sh`, old `recipe.patch`); the assignment named `recipe.patch` literally, so the old patch is overwritten here (it is in git history, commits 0a0072650 / 4544326da); the other old files are untouched.

**Q1: does Roar need Growl's double-cry wait (sbs1 `growlCryWaitFrames`)? No.** 48 labs = 12 Roar users with different cry lengths (Pidgey, Aron, Growlithe, Charizard, Vaporeon, Ninetales, Wailmer, Steelix, Wailord, Jynx, Houndour, Zangoose; cry 26..134 frames) x user side (player / opponent) x scene (ON / OFF). ROM vs engine: the Roar body, the end of the animation and every forced-switch drag row already match for every species, so no cry-dependent rule exists. Source reason: `Move_ROAR` plays `SoundTask_PlayDoubleCry` with CRY_MODE_ROAR_2 (length 60), which starts about 17 frames into the script, so the cry ends before the 99 / 104-row body (`src/animation/roar.ts` `ROAR_PLAYER_FRAME_COUNT` / `ROAR_OPPONENT_FRAME_COUNT`) and `SoundTask_WaitForCry` never waits. Growl's GROWL_2 is length 100 on a 32-row body, which is why it does.

**Q2: the one fitting rule (Scene ON only, sound only).** In every ON drag lab (both sides, Roar and Whirlwind) the forced drag-in's SE 15 (SE_BALL_OPEN) and the cry 16 rows after it were exactly 1 row early (mass 1 per lab). `BattleScript_TrainerBattleForceOut` reaches `switchinanim` one row after the voluntary send-in does. Recipe: `forcedSceneOnDrag` on the `switch-in` command (`battleResolutionPresentation.ts`: `sceneOn && forcedDraggedOut.has(battler)`, read before the `delete`), and `+1` on the ball-open elapsed in `emitMidBattleSwitchSounds` (`battleStartSounds.ts`). No engine state, RNG, row count or command order changes.

| ROM labs (mass) | base | after |
|---|---|---|
| 24 `rar1w-roar-*-on` | 1 each | 0 each (4 re-run with `--kinds se,cry`: 8 / 8 rows exact) |
| 24 `rar1w-roar-*-off` | 0 each | 0 each |
| etp1-roar-on, etp1-whirlwind-on, cry1-roar-jynx-player-on, cry1-roar-pidgey-player-on | 1 each | 0 each |

Old ROM-capture labs with a "missing 1" (subp1m-roar, mechanic-roar / whirlwind, prep11) are unchanged. `cry1-roar-pidgey-opp-on` is mass 2 -> 3 in the old `labs.sh` run (an engine-side print +3 variant, same before and after the recipe); not caused by the rule.

**Corpora** (`T2U1_OUT=<dir> tools/integration/t2u1/score.sh NAME on|off ABSOLUTE_CORPUS_DIR`; 0 missing / 0 extra everywhere, seeds aligned; mass before -> after):

| corpus | ON | OFF |
|---|---|---|
| T2 | 1,590 -> 1,575 | 250 -> 250 |
| T2X | 935 -> 927 | 290 -> 290 |
| T2Y | 744 -> 744 | 143 -> 143 |
| T2Z | 1,007 -> 999 | 168 -> 168 |
| T2W | 2,017 -> 2,017 | 157 -> 157 |
| T2V | 1,792 -> 1,786 | 275 -> 275 |
| T2U | 541 -> 537 | 199 -> 199 |
| T2T | 587 -> 587 | 117 -> 117 |
| **T2S (held out, scored only)** | **1,815 -> 1,804** | **285 -> 285** |

The 11 ON mass points on held-out T2S are the same rule firing on drags it never saw (T2S windows were not read). T2T base was re-measured (ON 587 / OFF 117).

**Gates with the recipe applied.** Census seeds 0..199, both scenes (`lsd194Census.sh` HEAD vs WORKTREE, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 in both scenes; commands identical (ON 63,832, OFF 62,463; 0 changed). `npm run typecheck` clean. `npm run test:gate` 361 files / 2,851 tests green; the importers, `randomRoundSoak*`, `lbrd`, `iu120*`, sbs1 / Growl / Roar / Whirlwind / forced-switch / etp1 / aud241 / aud254 / snd182 / plr162 / msg2 / offs152 tests green. No existing test pinned the old Scene ON forced-drag SE row, so `recipe-test.patch` only adds `tests/rar1ForcedDragBallSe.test.ts` (4 labs: first SE 15 and last cry frame equal the ROM's).

**Landing.** At the repo root: `git apply tools/integration/rdg1/recipe.patch tools/integration/rdg1/recipe-test.patch` (paths `workspace/src/...`), then `npm run typecheck`, `npm run test:gate`, the full suite, and a census 0..199 digest check. The supervisor should regenerate the patch if `emitMidBattleSwitchSounds` or the `switch-in` command changed since `f1c160d39`.

**Left.**
- Scene OFF, player-side Roar: the "dragged out" print is +1 in 10 of the 12 species labs (Aron and Jynx exact); the opponent side is exact and SE 15 is exact in OFF. It looks like a lag-frame phase effect rather than a source-named rule; not fitted.
- Hyper Voice (the other double-cry move) is still unmeasured.
- Growl's stat-down print +2 leftovers (sbs1 Left) are untouched.

## tsb1 -- LANDED by rec3 (757414762) (side lane, measurement + recipe only; Scene ON first, OFF checked): t2k17 lead 6 (T2V s5090 d9) -- the item heal after a MoveEnd cure berry is -4 early

Base 65d5e8a9b (frozen engine 81d098cff). Evidence (git-ignored): `.integration/evidence/tsb1/`. Source: the T2V s5090 d9 ON probe (t2k17 `p/t2v-on/5090-d9.cmp.txt`) is: foe Leftovers heal at the previous turn's end (`ItemHealHP_End2`, hp 70 -> 80), then the player's Solar Beam charge, the foe's Toxic, the player's Lum chain (`BerryCureChosenStatusRet`), the foe's Leftovers heal again (80 -> 90, engine SE 152 -4, `ItemHealHP_Ret+0x7` ROM 1021 -> SE 1029 vs engine 1025), then Solar Beam fires (SE 201 -7).

**Lab** (`tools/integration/tsb1/makeLabs.py SEED...` -> `tools/battle-lab/tsb1-lpt-s<seed>-{on,off}.json`; committed: s8): player Rattata L50 (speed + hp EVs, Lum) with moves [Focus Energy, Solar Beam x3], foe Rattata L50 holding Leftovers with [Double-Edge, Toxic x3]; turn 0 = player Focus Energy, foe Double-Edge (its recoil is what damages the foe, so the Leftovers heal has something to heal), turn 1 = player Solar Beam charge + foe Toxic + Lum chain, turn 2 = Solar Beam fires. The foe's AI (random among best-scoring moves) usually picks Toxic on turn 0 (which spends the Lum): the ROM seed has to be scanned, `romOrder.py CAPTURE.rom.json` prints the ROM script entry order. ROM seeds 1..16 (ON): only s8 has the corpus order (Focus Energy, Double-Edge + recoil, Leftovers, Solar Beam charge, Toxic, Lum chain, Leftovers, Solar Beam fire); s1..7, s9..12, s15, s16 pick Toxic on turn 0, s13 faints the player, s14 has Toxic fail on turn 0. (Earlier tries: a Substitute foe makes the engine drop Toxic's body animation under a Substitute; a Splash first turn has no body adapter; both left out.) The press timing needs 1400 frames after turn 0 (Double-Edge's recoil chain is long). The ROM's seed does not drive the engine's AI the same way: `labCompare.sh --match-damage` finds engine seed 61 (ON; both the damage and the AI picks then equal the ROM's); OFF has no damage-matching seed in 0..63 (`NOSEED`; engine seed 61 is still the best OFF alignment, see below).

**Measurement** (labCompare, ENGINE_RNG_SEED=61, tsb1-lpt-s8-on): the lab reproduces the corpus chain. Rows exact (ENG - ROM 0): Focus Energy / Double-Edge bodies, the first Leftovers chain (SE 152 x3 / 228 / 102 at 770..938, print 976), Solar Beam charge (SE 140), Toxic print, the Lum chain (SE 152 x3 / 228 / 102 at 2144..2312, cure print 2350). Then the second Leftovers chain is **-4** (SE 152 x3 / 228 / 102 ROM 2478 / 2510 / 2542 / 2574 / 2646, ENG 2474 ...; heal print ROM 2684, ENG 2680), the next hit's print -4 and Solar Beam SE 201 -3 (ROM 2906). Base summary `exact 23 / offset 21, mass 68`. ROM rows of the difference (ROM script rows from `rom.json`): `BerryCureChosenStatusRet+0xf` 2458 (the `updatestatusicon` row, engine `status-icon` command) -> `+0x11` ex1 2459 -> `+0x13` 2461 -> **`BattleScript_MoveEnd+0x6` 2462 -> `MoveEnd+0x9` 2463..2467 -> `ItemHealHP_End2+0x0` 2468 -> `ItemHealHP_Ret+0x0` 2469 -> `+0x7` ex2 2470** -> SE 152 2478: the heal's playanimation row is 12 rows after the icon row. The engine's `heldItemEffectAfterStatusIconLead` (hih1) uses 8: hih1's chain was the end-turn Yawn / Sleep case (`BerryCureSlpRet+0xf` 1379 -> `BerryCureSlpEnd2+0x5` -> `ItemHealHP_End2+0x0` 1385 -> `+0x7` 1387 = 8 rows, no MoveEnd in between). A cure berry that the move's own MoveEnd called (events: `set-battler-status-data` labelled `BattleScript_MoveEnd` before the cure's `animation`) returns into MoveEnd before End2.

**Recipe** (`tools/integration/tsb1/recipe.patch`, `recipe-test.patch`; src reverted here): in `heldItemEffectAfterStatusIconLead` (`battleResolutionPresentation.ts`) the rows after the icon are `HELD_ITEM_EFFECT_AFTER_MOVE_END_BERRY_CURE_ICON_ROWS = 12` when the event before the cure berry script's events is labelled `BattleScript_MoveEnd`, else the old 8. Pin `tests/tsb1MoveEndCureBerryItemHeal.test.ts` (lab s8 ON, engine seed 61: print rows 2350 / 2684 / 2833; fails without the change at 2680). Results: lab ON mass 68 -> 44 (exact 23 -> 28; the Leftovers chain, the heal print 2684 and the next hit's print 2833 all 0; Solar Beam SE 201 +1 now: the corpus's -3 inside the Solar Beam body is not reproduced by this lab, see Left). Corpora (`t2k17/run.sh NAME score-on`, TOTAL exact / offset / mass, base -> after): **T2V ON 1989 / 815 / 1792 -> 1994 / 810 / 1748 (mass -44)**; T2 4721 / 1156 / 1590, T2X 2102 / 589 / 935, T2Y 2104 / 470 / 744, T2Z 2413 / 605 / 1007, T2W 3045 / 1147 / 2017, T2U 1529 / 307 / 541 identical base -> after; T2V OFF 439 / 103 / 275 identical (the rule is Scene ON only); missing / extra 0 everywhere. T2S and T2T not scored (T2S held out; T2T not needed for a 1-window rule).

**Landing:** `git apply tools/integration/tsb1/recipe.patch tools/integration/tsb1/recipe-test.patch`, then `npx vitest run tests/tsb1MoveEndCureBerryItemHeal.test.ts` and the usual full suite. One overlapping region with btp3 / rdg1 is not expected (the patch touches only `heldItemEffectAfterStatusIconLead` and a constant above it, ~line 3034 of `battleResolutionPresentation.ts`).

**Other measurements in the same lab (not landed):** (1) Toxic's body SE 148 (the first 14-row block after the Solar Beam charge) is -3 early in the lab (ROM 1733 / 1750 ..., ENG 1730 / 1747 ...) and in the corpus (ROM 282 / ENG 279), the second block (the status animation's PSN) exact 0; the rsk1 `rsk1-toxsb-s1` lab (no foe Leftovers, no previous turn) had Toxic exact, so the difference is tied to the turn before (Double-Edge / Leftovers chain) or the foe's item: needs a second shape. (2) Scene OFF s8 (engine seed 61 is the best of 0..63, prints exact 7 / offset 6): the end-turn Leftovers heal print after the recoil chain is +4 (ROM 596, ENG 600) and after the Lum chain +3 (ROM 1978, ENG 1981; the cure print itself -2), the next hit's print +4: an OFF-side Leftovers print offset of +4 (item heal after MoveEnd), not a cure-berry rule; one lab seed, OFF engine and ROM AI picks only partly align (the later turn-2 Toxic is a different move). (3) The corpus's Solar Beam SE -7 (= -4 + -3 inside the body) is not reproduced: the lab's body is +1 relative to its chain; the hit's hp bar length (damage 67 in the corpus) may differ.

**Left.** A second lab shape / seed for (1) and (2); a Sitrus / Oran variant of the foe item (`ItemHealHP_RemoveItem`) of the same chain; the player-side mirror (foe Lum, player Toxic).

PAPERCUT: the foe's AI picks its move with the ROM's RNG, so a lab that needs a specific foe move order on turn 0 (Double-Edge before Toxic) takes a ROM seed scan (here 16 ROM runs) and then an engine seed scan (`--match-damage`); a `romOrder.py` printer for a capture's script entry order (tools/integration/tsb1/) is what made it quick, `labCompare.sh` has no equivalent.

## rec3 (ts lane, main tree): btp3 / rdg1 / tsb1 landed, one commit per recipe

Base master `207e77d86` (engine `81d098cff`). Commits: **btp3 `926729725`** (3 src files + `tests/btp3BatonPassSendIn.test.ts` + the `tests/offs152SceneOffForcedSwitch.test.ts` re-pin), **rdg1 `df2013e7a`** (`tests/rar1ForcedDragBallSe.test.ts`), **tsb1 `757414762`** (`tests/tsb1MoveEndCureBerryItemHeal.test.ts`). rdg1's `recipe.patch` did not apply on btp3 (both add a field to the `switch-in` command type, ~line 1025); the four src edits were ported by hand (`batonPass` and `forcedSceneOnDrag` side by side), its test patch applied unchanged; tsb1 applied unchanged. Each commit was green on its own (targeted tests, labs, ON / OFF corpora it touches; typecheck after btp3, rdg1 and the final tree).

**Two btp3 items resolved.** (1) T2W s5281 OFF +2: the ROM sample there is a 7-row `+0x18` -> `+0x29` interval (19353 -> 19360, print 19364), the same 7-row variant as the off148 recording; the labs / corpora mode is 8 rows (Ninjask passer 9), the engine models the mode (foe gap 6), so s5281 is controller-wait phase noise (T2W net +2, inside D4 +-2). (2) The offs152 recording pin (removal +5): re-run, it is the same 7-row sample; the Baton Pass CASES row now uses `BATON_PASS_SCENE_OFF_FOE_RETURN_TO_BALL_PRINT_GAP_FRAMES` (6) with the ROM rows named in the constant's doc and the test comment. The player constant (5) and the `50 - 45` ROM-receipt test are unchanged. **Play change, named:** the foe's Baton Pass +2 SWITCHINMON hold now also runs in Scene ON (it was OFF-only) and the player's party-menu Baton Pass send-out SE leads by 3 rows; sound / print timing only.

**Labs** (`labCompare.sh`, `--match-damage` where damage-dependent): btp3 34 Baton Pass labs: 17 improve, 17 unchanged, none worse (`btn2-slam-*` OFF mass 6 -> 0, `btn2-bp-pl-slam-s1` 3 -> 0 in both scenes). rdg1 52 labs (48 `rar1w-roar-*`, `etp1-roar-on`, `etp1-whirlwind-on`, `cry1-roar-{jynx,pidgey}-player-on`): all mass 0 (ON drag labs 1 -> 0). tsb1 `tsb1-lpt-s8-on` mass 68 -> 44 (seed 61). The 44 other ON cure-berry / item labs (cbr1 / hih1 / ofs1 / eti1 / eti2 / lsd3 / gdl1) were run after tsb1 but not re-run on the base (time): their correctness rests on the 29 cure-berry test files and the corpora.

**Corpora** (`T2U1_OUT=<dir> tools/integration/t2u1/score.sh NAME on|off`; 0 missing / 0 extra everywhere, seeds aligned; mass, run-start base -> final tree `757414762`):

| corpus | ON | OFF |
|---|---|---|
| T2 | 1,590 -> 1,575 | 250 -> 241 |
| T2X | 935 -> 915 | 290 -> 272 |
| T2Y | 744 -> 744 | 143 -> 143 |
| T2Z | 1,007 -> 999 | 168 -> 168 |
| T2W | 2,017 -> 2,017 | 157 -> 159 |
| T2V | 1,792 -> 1,742 | 275 -> 263 |
| T2U | 541 -> 537 | 199 -> 187 |
| T2T | 587 -> 587 | 117 -> 117 |
| **T2S (held out, scored only)** | **1,815 -> 1,798** | **285 -> 277** |

Per step: btp3 OFF T2 -9, T2X -18, T2V -12, T2U -12, T2W +2, ON T2X -12; rdg1 ON T2 -15, T2X -8, T2Z -8, T2V -6, T2U -4; tsb1 ON T2V -44 (T2T not moved, census not moved). Every cell was re-scored on the final tree `757414762` (all nine corpora, both scenes; the ON column per landing as well).

**Gates (final tree).** Census seeds 0..199 both scenes vs `81d098cff` (`lsd194Census.sh` HEAD:on / HEAD:off, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 in both scenes (ON 1 battle / OFF 8 battles with changed presentation commands, no event-order change). `npm run typecheck` clean, `npm run test:gate` 361 files / 2,851 tests green, `npm run build` ok. Test sets: btp3's importers (32 files / 321 tests), rdg1's 77 Roar / forced-drag / switch-in sound files, tsb1's 29 cure-berry files, `randomRoundSoak*`, `lbrd`, `iu120RowsMirror` green. The ISSUES #89 Baton Pass soak seed did not drift (no re-pin).

**Left.** T2W OFF s5281 stays +2 (7-row controller wait variant); Scene OFF player-side Roar "dragged out" print +1 in 10 of 12 species (rdg1 Left); Hyper Voice unmeasured; the full `npm test` was not run (test:gate only, as instructed). The next ranked items are the handoff "Next work" list.

## sdn1 (integration lane; Scene ON first, OFF checked): Growl joins the stat-down S-lead class; a secondary stat drop prints 74 rows after its SE

Base 207e77d86 (frozen engine 81d098cff). Evidence (git-ignored): `.integration/evidence/sdn1/`. Code commits: 7ebd51d28 (Growl), c536c4c1d (secondary stat drop), dbe79a300 / 29df4b116 (pin test).

**(a) Shadow Ball's secondary SpDef drop.** Premise correction: the sbs1 / pml1 note "SE 245 +81 after the hit, ~81 rows late" is not an engine defect. With a seed that rolls the secondary (`b4mEngine.ts --seek-damage ... --want-text fell`, new `--want-text REGEX` filter; `labCompare.sh --match-damage` alone does not roll it) pml1-sb-phit-on matches the ROM +81 exactly relative to the hit (ENGINE_RNG_SEED 122). What was wrong is the row after the SE: ROM `BattleScript_StatDown+0x7` SE 245 at 677, `+0xc` print at 751 (SE + 74); the engine printed at SE + 72 (750 vs ROM 751 with the engine SE at the known +1 first-mover row 678). Scene OFF (ROM SE 356, print 429, `BattleScript_MoveEnd+0x0` 521): the rows after the print were one early (engine turn end 520).
**Rule** (`battleResolutionPresentation.ts`, `STAT_DOWN_SECONDARY_PRINT_HOLD_ROWS` 2 ON / `_OFF` 1, on the STATS_CHANGE `extraHold` of a `BattleScript_StatDown` event): the secondary drop's SE -> print is 74 rows, the same 74 as `BattleScript_StatDownDoAnim` -> `StatDownPrintString` for a status stat-down move. Pin: `tests/sdn1GrowlPrint.test.ts` (ON print = 752 = engine SE 678 + 74; OFF turn end 521 = ROM MoveEnd); fails (750 / 520) with both constants 0.

**(b) Growl.** Growl (`SoundTask_PlayDoubleCry`, GROWL_2 length 100, `SoundTask_WaitForCry`) was the one stat-down move outside `LEAD4_S_LEAD_MOVE_IDS`; it now joins (id 45, mirrored in `tests/helpers/iu120Rows.ts`), which alone made its SE and print -2, so `GROWL_CRY_WAIT_FLOOR/CAP/SHORT` moved by +2 rows (27/97/2 -> 29/99/0). Labs, ROM SE 245 / print (engine now identical): hcr2-growl-plr-on 118 / 192, hcr2-growl-foe-on 122 / 196, sbs1-growl-s215 122 / 196, s200 129 / 203, s25 140 / 214, pml1-sb-pstat 158 / 232, pml1-sb-ostat 154 / 228, s124 189 / 263 (8 of 10 growl labs exact; s6 and s65 stay at the +/-1 cry rounding of sbs1). The other stat-down moves (Tail Whip, Leer, Screech, Charm, Scary Face, Sweet Scent, Cotton Spore, Fake Tears, Metal Sound) already sit in the S-lead class; their lab tables (`base-sd/`, measured before this step) are unchanged by it, and several still carry offsets on other rows (Leer / Cotton Spore / Screech mass 156 / 22 / 14 ON), not measured further here. String Shot has no lab in this step.

**Corpora** (T2U1 score, 0 missing / 0 extra everywhere; ON mass base -> after, OFF base -> after):

| Corpus | ON | OFF |
|---|---|---|
| T2 | 1,590 -> 1,580 | 250 -> 242 |
| T2X | 935 -> 837 | 290 -> 280 |
| T2Y | 744 -> 746 | 143 -> 138 |
| T2Z | 1,007 -> 939 | 168 -> 165 |
| T2W | 2,017 -> 2,017 | 157 -> 156 |
| T2V | 1,792 -> 1,746 | 275 -> 269 |
| T2U | 541 -> 541 | 199 -> 199 |
| T2T | 587 -> 589 | 117 -> 114 |
| **T2S (held out, scored only)** | **1,815 -> 1,781** | **285 -> 283** |

T2Y / T2T ON +2 is within D4 noise: per-seed it is mixed (T2Y seeds 605 -4, 2411 -14, 9709 +20; T2T 1641 -4, 6096 +6) and the changed ids are +/-1 sign flips of the known first-mover / later-action variation (e.g. T2T id 199 eight -1 -> +1), so the +2 hold is the lab-exact value and the ROM's +/-1 spread explains the rest. Aligned-seed counts unchanged (T2 25/24, others 12).

**Gates.** Census seeds 0..199, both scenes (`lsd194Census.sh` 81d098cff vs HEAD, `rst197CensusDelta.py --digest`, `LSD194_CENSUS_JOBS=2`): eventsDigest + error identical 200 / 200 ON and OFF, 0 type-sequence changes. 330 test files importing `battleResolutionPresentation` / `iu120Rows` / `b4mEngine` (incl. `randomRoundSoak*`, `lbrd`, `iu120RowsMirror`, sbs1 / pml1): all pass without a re-pin. `npm run typecheck` clean; `npm run test:gate` 361 files / 2,851 tests pass. Not run (task forbids): the full `npm test` and `npm run build` that ANIMATION_VERIFICATION.md asks of production changes.

**Left.**
- Growl s6 / s65: the cry-length rounding (+/-1) is untouched.
- Scene OFF secondary drop: the print command itself starts one row after the ROM's `+0xc` (430 vs 429) while every later row is exact; a split of the hold between the print and the tail needs a second OFF lab.
- Single-lab derivation of the secondary hold (pml1-sb-phit-on seed 122 ON/OFF); a second secondary-drop move (Psychic, Crunch, Bubble Beam, Icy Wind, Rock Tomb labs exist in `base-sec/` but were measured with the default engine seed, which may not roll the drop) needs the same `--want-text` seed scan.
- Not fitted by instruction: Charm (gen:148, pmc2), White Herb (gen:152, lsw1), fsm1 press-phase flips.

PAPERCUT: `labCompare.sh --match-damage` matches hp changes only, so a lab whose point is a secondary effect (stat drop, flinch with another text) needs `b4mEngine.ts --seek-damage ... --want-text REGEX` and a hand-passed `ENGINE_RNG_SEED`; labCompare has no flag for it.

## eqd1 (side lane): t2k17 lead 7 (Earthquake -> Ice Beam) measured, 1 rule landed (hit-all crit -> result handoff); lead 8 (Dig turn 2) blocked on the lab

Base `207e77d86` (engine src == `81d098cff`). Scene ON :8012 measured first, then OFF :8014. Evidence: `.integration/evidence/eqd1/` (git-ignored).

**Lead 7 (T2 s6079 d0, T2Y s4287 d23).** btn2 had already landed the crit-without-result hit-all handoff (`HIT_ALL_CRIT_TO_BOX_HANDOFF_ROWS = 4`): T2 s6079 d0 is exact at base, and T2Y s4287 is not an aligned seed (labs only). New labs `tools/integration/eqd1/makeLabs.py` -> `tools/battle-lab/eqd1-eq-ice-{pl,fo}` (plain), `eq-ice-se-{pl,fo}` (Golem takes Ice Beam super effective), `eq-ice-se-crit-{pl,fo}` (Dugtrio holding a crit item, Earthquake crit + super effective KO on Golem), `eq-ice-sx-crit-pl` (Steelix target, the non-KO crit seed scan), ON and OFF, seeds 1..3 / 15: plain and super-effective Earthquake -> Ice Beam are exact in both scenes (player and foe side); the freeze rolls of the ON s2 labs (extra 2 SE) are not reproduced by the engine (damage-roll / freeze RNG, not timing).

**The gap.** In `eqd1-eq-ice-se-crit-{pl,fo}-s15-{on,off}` (ROM crit seed 15, engine seed 18) the hit-all loop is `critmessage(+0x15); waitmessage LONG(+0x16); resultmessage(+0x19); waitmessage LONG(+0x1a)`: the ROM spends the same 2 rows after the crit wait as `BattleScript_HitFromAtkAnimation` before the super-effective print's first glyph (`CRIT_TO_RESULT_MESSAGE_HANDOFF_ROWS = 2`), but the engine applied that rule only to `HitFromAtkAnimation`, so the result print and the faint cry SE 16 after it ran 2 rows early (before: exact 2 / offset 1 / mass 2 in the pl and fo labs, both scenes).

**Rule.** `critMessageBeforeResultMessage` (`battleResolutionPresentation.ts`) accepts the hit-all loop labels (`HIT_ALL_LOOP_SCRIPTS`) as well as `BattleScript_HitFromAtkAnimation`, the next event being a super effective / not very effective message of the same label. Pin `tests/eqd1EarthquakeCritSuperEffective.test.ts` (4 pins: crit print, result print, faint SE 16; fails without the change by 2 rows). Labs after: all four `eqd1-eq-ice-se-crit-*-s15` labs exact (mass 0), ON and OFF.

**Numbers** (`T2U1_OUT=DIR tools/integration/t2u1/score.sh NAME on|off DIR`, mass, base -> after): T2U ON 541 -> 537, OFF 199 -> 195; held-out T2S ON 1815 -> 1811, OFF 285 -> 281 (check only; windows not read); T2 / T2X / T2Y / T2Z / T2W / T2V / T2T identical in both scenes. Census 0..199 (`lsd194Census.sh` base vs HEAD, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 in ON and OFF. 326 importer test files + `randomRoundSoak*` + `lbrd` green, typecheck green. The `tree/` copies were deleted.

**Lead 8 (Dig turn 2 after Rest, T2W s1397 d19 +17, T2U s2058 d10 -3): measured, not landed.** Probe `an/p/on/1397-d19.cmp.txt`: the player's Rest, then the foe's Dig strike under sandstorm. ROM: used-move print (`HitFromAtkString+0x1`) 417, `HitFromAtkAnimation+0x1` 444, SE 141 478, SE 13 516. Engine: message cmd 418, move-animation cmd 455 (bodyLead 5), SE 141 495, SE 13 533. So the engine's print -> animation hold is 37 rows against the ROM's 27, and animation -> SE is +6, together +17. The dig1 labs (foe / player Harden, Bell, Tackle, ON and OFF) show the Dig turn-2 prints and SEs exact after a plain move, so the +17 belongs to what precedes it (Rest's sleep icon / sandstorm tick) or to the window shape. A Rest -> Dig lab needs a damaged Rest user: Tyranitar (Sand Stream) as digger and a fast Snorlax Rest user hurt by the turn-1 sandstorm tick. Two tries (with and without a 300-frame lead-in for the Sand Stream intro) did not produce a usable lab: the engine's lab run and the ROM disagree on the sandstorm tick and on turn alignment (ROM -14 sandstorm hp tick against the engine's Dig hit, `--match-damage` NOSEED 0..30), including in the Harden control, so no row of those labs was read as timing evidence and the generator and lab files were not kept. T2U s2058 d10 (-3) was not probed.

**Left.** (1) A Rest -> Dig turn-2 lab: needs the lab harness to show the Sand Stream intro / sandstorm tick the same way in the engine and the ROM, or a damaged Rest user by another route (a Toxic / Leech Seed turn 1, a held Life Orb-free chip); the message -> animation hold of 27 rows (ROM) against 37 (engine) after a Rest is the number to explain. (2) A non-KO crit + super-effective Earthquake lab (no crit seed found on Steelix, seeds 2..25) and the crit + not-very-effective hit-all case (same rule, not labbed). (3) T2Y s4287 is covered by labs only. (4) fsl1's turn after a Dig charge (-4 / -2 / 0): in the dig1 labs the Dig charge SE 175 is -2 after Harden and the second Harden SE 120 is -2, same family, not attributed. (5) T2U s2058 d10.

PAPERCUT: a foreground `score.sh` run over several corpora can pass the 600 s tool limit and gets auto-backgrounded by the tool, which a worker told to run everything in the foreground cannot prevent (score one corpus per call). PAPERCUT: the `tl.json` rows' second column is not the current move, which is easy to misread (`afterMove.py` here filters on `mv==58 / prev==89` instead).

## sdn2 (integration lane; Scene ON first, OFF checked): sdn1's secondary stat-drop print rule holds on ten more labs; the OFF "430 vs 429" is a label-vs-glyph reading, not an offset. No `src/` change

Base 2f6eaf361 (cln23 fold; engine 81d098cff + sdn1). Evidence (git-ignored): `.integration/evidence/sdn2/` (`r0` sdn1's lab re-run, `r1` the 100% moves, `r2a/b` the seed scan, `r3` the engine-seed re-runs, `r4` Superpower, `g1` Growl, `sc` T2U score). Tools (committed): `tools/integration/sdn2/makeLabs.py` (labs from `pml1-sb-phit-on` / `pml1-sb-ohit-on` with the Baltoy's move swapped and a 1400-frame tail so Scene ON reaches the drop), `rows.py` (one line per labCompare table: ROM / engine SE 245, print glyph, `+0xc` label row, `MoveEnd+0` / turn end), `seekRun.sh` (the `b4mEngine.ts --seek-damage ROM_HPS --want-text fell` engine seed scan, then an engine-only labCompare re-run). Labs `tools/battle-lab/sdn2-*`.

**(a) The rule holds, nothing narrowed.** Moves picked from the rental data (`moves.json` x `battle-frontier-mons.json`, sets in brackets): Icy Wind 196 (22), Rock Tomb 317 (24), Mud-Slap 189 (21), Mud Shot 341 (4) are 100% drops, so the ROM lab always rolls them; Crunch 242 (39), Iron Tail 231 (16), Crush Claw 306 (11), Mist Ball 296 (2), Aurora Beam 62 (5) are 10-50%, so the ROM lab seed was scanned (the ROM rolled the drop on seed 1 of every move, plus Crush Claw s4 / s6 and Mist Ball s4 / s6; Aurora Beam s2-4, Crunch s2-4, Iron Tail s2-4 did not) and the engine seed by `--seek-damage --want-text fell` (Crush Claw 12 / 16, Mist Ball 12, Aurora Beam 122, Crunch 107, Iron Tail 43; the 100% labs: seed 43 / 2 / default by `--match-damage`). Drops land on Speed, Accuracy, Defense, SpDef, SpAtk and Attack, on the foe (`phit`: the Baltoy attacks the Crobat / Rattata) and on the player (`ohit`). ROM rows, every lab: the `BattleScript_StatDown+0x7` SE 245 -> the `+0xc` print glyph is **74 rows in Scene ON and in Scene OFF**, and the engine's SE -> print is 74 in all of them (the engine's SE row itself carries the known first-mover +/-1: ON Icy Wind +1, Rock Tomb +1, Mud-Slap -1, Aurora Beam +2, Mist Ball +1; the print and the turn end carry the same offset, OFF 0 everywhere).

| Lab (ROM SE / print / MoveEnd+0 -> engine SE / print / turn end) | Scene ON | Scene OFF |
|---|---|---|
| sdn2-iw-phit (Icy Wind, Speed, seed 43) | 935 / 1009 / 1098 -> 936 / 1010 / 1099 | 482 / 556 / 645 = |
| sdn2-iw-ohit | 935 / 1009 / 1094 -> 936 / 1010 / 1095 | 482 / 556 / 641 = |
| sdn2-rt-phit (Rock Tomb, Speed) | 789 / 863 / 952 -> 790 / 864 / 953 | 449 / 523 / 612 = |
| sdn2-rt-ohit | 789 / 863 / 948 -> 790 / 864 / 949 | 449 / 523 / 608 = |
| sdn2-ms-phit (Mud-Slap, Accuracy) | 568 / 642 / 735 -> 567 / 641 / 734 | 350 / 424 / 517 = |
| sdn2-ms-ohit (seed 2) | 568 / 642 / 731 -> 567 / 641 / 730 | 350 / 424 / 513 = |
| sdn2-mshot-phit (Mud Shot, Speed) | 673 / 747 / 837 = | 362 / 436 / 526 = |
| sdn2-mshot-ohit (seed 2) | 674 / 748 / 834 = | 364 / 438 / 524 = |
| sdn2-cc-phit-s4 (Crush Claw, Defense, seed 12) | 587 / 661 / 752 = | 352 / 426 / 517 = |
| sdn2-cc-phit-s6 (seed 16) | 589 / 663 / 754 = | 354 / 428 / 519 = |
| sdn2-mb-phit-s4 (Mist Ball, SpAtk, seed 12) | 850 / 924 / 1015 -> 851 / 925 / 1016 | 471 / 545 / 636 = |
| sdn2-ab-phit-s1 (Aurora Beam, Attack, seed 122) | 880 / 954 / 1044 -> 882 / 956 / 1046 | 499 / 573 / 663 = |
| sdn2-cr-phit-s1 (Crunch, SpDef, seed 107) | 663 / 737 / 828 = | 355 / 429 / 520 = |
| sdn2-it-phit-s1 (Iron Tail, Defense, seed 43) | 663 / 737 / 828 = | 362 / 436 / 527 = |

Pin: `tests/sdn2SecondaryDrop.test.ts` (10 labs x 2 scenes, engine SE / print / turn-end rows and print - SE = 74); it fails on every lab with `STAT_DOWN_SECONDARY_PRINT_HOLD_ROWS` / `_OFF` at 0, passes with sdn1's 2 / 1, so it is a regression pin of sdn1's rule on the new labs, not a pin of a new rule.

**Attacker-side drops do not take this path.** Overheat 315 (`BattleScript_SAtkDown2`, sdn1 `aud242e-overheat-player-on`): ROM SE 393, print 484 (SE + 91), engine SE +1 / print -1 (fmh1's rule, unchanged). Superpower 276 (3 sets; new labs `sdn2-sp-phit-s1` / `-ohit-s1`) runs `BattleScript_AtkDefDown` + `_TryDef`: ROM SE 245 at 423, Attack print 501 (SE + 78), Defense print 596 (+173), `AtkDefDown_End` 686; engine SE 420 (-3), prints 497 / 592 (-4 / -4), turn end 684 (-2), identical in Scene OFF (ROM 422 / 500 / 591 / 677, engine -3 / -4 / -4 / -2). `sdn2-sp-*` ON mass 2 / OFF 3 per lab. This is a separate, measured-only lead (the engine's SE comes 3 rows early and the Attack print one row more); no corpus window was checked for it (3 pool sets).

**(b) Scene OFF "print starts one row after the ROM": not an offset.** sdn1 compared the engine's print command row (430) with the ROM's `BattleScript_StatDown+0xc ex1` label row (429). The ROM's first glyph of every printstring is the row after its label row (`HitFromAtkString+0x1` 209 -> glyph 210, `StatDown+0xc` 429 -> glyph 430, `EffectLevelDamage+0x9` 30 -> 31), and the engine's message command row is the glyph row: ROM glyph 430 = engine 430 in `pml1-sb-phit-on` OFF (seed 122), and ROM glyph = engine print in all 14 OFF labs above, with `MoveEnd+0` = the engine's turn end. So the print row and the rows after it are both exact and there is nothing to split.

**(c) Growl s6 / s65: measured only.** ROM SE 245 / print and engine (Scene ON, `sbs1-growl-s6-on` foe Charizard cry 55 frames: ROM 149 / 223, engine 150 / 224, +1; `-s65` Alakazam cry 89: ROM 184 / 258, engine 183 / 257, -1; the other eight labs are exact). ROM SE minus the table cry frame (`SEND_IN_TAIL_OFF_CRY_FRAMES`, clamped 29..99): s215 93, s200 96, s25 93, s6 94, s65 95 (s124 is cap-limited, 90 on the clamp), so the ROM's real wait is not linear in the table's cry ticks (+/-1.5 around 94). The opposite signs of the two residuals and the other eight exact labs leave no single constant or source-named rule; it would be a per-species fit. Growl is in 0 pool sets, so no corpus moves. Not touched.

**Corpora.** No `src/` file changed, so every corpus number is sdn1's (T2 1,580 / 242; T2X 837 / 280; T2Y 746 / 138; T2Z 939 / 165; T2W 2,017 / 156; T2V 1,746 / 269; T2U 541 / 199; T2T 589 / 114; T2S held out 1,781 / 283). One re-score as a reproducibility check on this base: T2U ON TOTAL 1529 exact / 307 offset / 0 missing / 0 extra / mass 541 (identical to sdn1's). The census (gameplay `eventsDigest`) is unchanged by construction. Gates: `npm run typecheck` clean; `tests/sdn2SecondaryDrop.test.ts` 20 / 20; sdn1 / sbs1 pins unchanged. `npm run test:gate` is recorded in the final report.

**Left.**
- Growl s6 / s65 cry rounding (+1 / -1): per-species, no rule.
- Superpower's `AtkDefDown` drop: SE -3, prints -4, turn end -2, both scenes (labs `sdn2-sp-*`); a source rule should come from the script's own SoundTask / `playanimation` rows, and the pool corpora have not been checked for the move.
- Bubble Beam and Psychic (10%) labs were not built (each needs a ROM seed scan; the rule was move-independent in every lab above). Aurora Beam / Crunch / Iron Tail labs rolled on ROM seed 1 only (seeds 2-4 scanned, no drop).
- Not fitted by instruction: Charm (gen:148, pmc2), White Herb (gen:152, lsw1), fsm1 press-phase flips.

PAPERCUT: `labCompare.sh` writes `.romhps.json` only when the ROM and engine damage differ, so a `--seek-damage` seed scan for a lab whose default seed "matches" needs `labCompare.py rom-hps LAB.rom.json` by hand (tools/integration/sdn2/seekRun.sh does the scan but needs that file).

## t2k18 (ts lane, measurement only; no `src/` or `tests/` change): nine-corpus rescore on cb81e80c6, eight-tuning-corpus re-rank, ROM-probed source leads

Base `cb81e80c6` (master). Both oracles were running (Scene ON :8012, OFF :8014); none was started or stopped. All 18 cells (nine corpora x two scenes) were scored with `tools/integration/t2k18/run.sh NAME score-on|score-off` (a copy of t2k17's runner with T2S added; corpora T2 = `.integration/evidence/t2n`, T2X / T2Y / T2Z / T2W / T2V / T2U / T2T / T2S = t2x1 / t2y1 / t2z1 / t2w1 / t2v1 / t2u1 / t2t1 / t2s1 `/corpus`). The an / tables chain (t2k4 `cmd.sh` + `attr.py`, t2k10 `classes.py`, t2k11 `detail.py` / `permove.py` / `repeats.py`, t2k12 `bigwin.py`, t2k14 `big3.py`, t2u1 `d4share.py` / `cross.py`, t2k16 `permoveAgg.py`, t2k18 `permv.py`) ran for the EIGHT tuning corpora (T2 .. T2T). **T2S: totals only; none of its windows was read, ranked, probed or used as a lead.** Missing and extra are 0 in all 18 scoreboards.

### Totals (exact / offset / missing / extra / mass; seeds aligned; 81d098cff mass alongside)

| Corpus (seeds) | Scene | exact | offset | missing | extra | mass | matched | mass / matched | 81d098cff mass | d mass |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| T2 (25 / 24) | ON | 4,735 | 1,142 | 0 | 0 | 1,565 | 5,877 | 0.27 | 1,590 | -25 |
| T2 | OFF | 976 | 157 | 0 | 0 | 233 | 1,133 | 0.21 | 250 | -17 |
| T2X (12) | ON | 2,142 | 549 | 0 | 0 | 817 | 2,691 | 0.30 | 935 | -118 |
| T2X | OFF | 397 | 109 | 0 | 0 | 262 | 506 | 0.52 | 290 | -28 |
| T2Y (12) | ON | 2,104 | 470 | 0 | 0 | 746 | 2,574 | 0.29 | 744 | +2 |
| T2Y | OFF | 390 | 72 | 0 | 0 | 138 | 462 | 0.30 | 143 | -5 |
| T2Z (12) | ON | 2,448 | 570 | 0 | 0 | 931 | 3,018 | 0.31 | 1,007 | -76 |
| T2Z | OFF | 476 | 76 | 0 | 0 | 165 | 552 | 0.30 | 168 | -3 |
| T2W (12) | ON | 3,045 | 1,147 | 0 | 0 | 2,017 | 4,192 | 0.48 | 2,017 | 0 |
| T2W | OFF | 520 | 109 | 0 | 0 | 158 | 629 | 0.25 | 157 | +1 |
| T2V (12) | ON | 2,013 | 791 | 0 | 0 | 1,696 | 2,804 | 0.60 | 1,792 | -96 |
| T2V | OFF | 445 | 97 | 0 | 0 | 257 | 542 | 0.47 | 275 | -18 |
| T2U (12) | ON | 1,531 | 305 | 0 | 0 | 533 | 1,836 | 0.29 | 541 | -8 |
| T2U | OFF | 356 | 67 | 0 | 0 | 183 | 423 | 0.43 | 199 | -16 |
| T2T (12) | ON | 1,875 | 358 | 0 | 0 | 589 | 2,233 | 0.26 | 587 | +2 |
| T2T | OFF | 442 | 62 | 0 | 0 | 114 | 504 | 0.23 | 117 | -3 |
| T2S (12, totals only) | ON | 2,169 | 801 | 0 | 0 | 1,760 | 2,970 | 0.59 | 1,815 | -55 |
| T2S (totals only) | OFF | 412 | 117 | 0 | 0 | 271 | 529 | 0.51 | 285 | -14 |
| **Eight tuning corpora (no T2S)** | **ON** | **19,893** | **5,332** | 0 | 0 | **8,894** | 25,225 | 0.35 | 9,213 | -319 |
| **Eight tuning corpora (no T2S)** | **OFF** | **4,002** | **749** | 0 | 0 | **1,510** | 4,751 | 0.32 | 1,599 | -89 |

Every cell is at or below the 81d098cff mass except T2Y ON (+2) and T2T ON (+2) and T2W OFF (+1), all within the S11 +-2 noise of the exact/offset split. T2W ON (2,017) and T2V ON (1,696) remain the two large residuals; most of T2W ON is the Dream Eater / Lovely Kiss chain of one seed (lead 1). T2S sits at the same level (1,760 ON / 271 OFF); it is not used for anything beyond this row.

### Ranking method

Pooled over the eight tuning corpora (T2S not): `permv.py` (new: pools the t2k10 `classes.py` windows per (cause, move) across the corpora, with the modal step and the share of clean windows at it), `cross.txt`, `permoveAgg.py`, and `big3-<c>.txt` single windows. A shared mechanism needs 2+ corpora; a single window is listed only if it is among the largest. Per the pml1 lesson, ranking is by measured window mass, not permoveAgg's "constgain". Excluded as already measured negative or out of scope: fsm1 press-phase flips (party-summary, cry@faint when the previous class is a press-phase row); CHARM / gen:148 per-move constants; White Herb / gen:152; Rollout / Ice Ball bodies; Confuse Ray's window; D4 / VBlank phase (|step| <= 2 with the t2u1 d4share signature); single-seed opposite-sign constants; Tackle / Scratch / Pound without body adapters; the Dig-after-Rest window eqd1 could not lab; Growl's per-species cry rounding; and the two running workers' items (Pursuit into a Substitute switch-out, Superpower's AtkDefDown self-drop). Step = engine row - ROM row (negative = engine early). Evidence: `.integration/evidence/t2k18/{totals.md,cross.txt,permv-{on,off}.txt,permoveAgg-{on,off}.txt,rank-{on,off}-{kind,top}.txt}`; probes under `an-<c>/p/{on,off}/<seed>-d<dec>.cmp.txt` (`tools/integration/t2k4/probe.sh --force`, 18 probes, the late-window ones with SPAN `-40:1600`).

### Ranked source-level leads (ROM-probed; expected deltas are measured window mass, not a landed change)

1. **Dream Eater (mv138) and Lovely Kiss (mv142) bodies -2 in T2W s2440, Scene ON only (about -540 ON mass; OFF 7 for the whole seed).** permv: `body:DREAM_EATER` 12 / 12 windows at -2 (264), `ctl-hit:13@move-animation` after Dream Eater -3 x7 / -2 x5 / +1 x3 (189), `body:LOVELY_KISS` -2 x7 of 7 clean (84), plus Substitute -1 x5. Probe T2W s2440 d22: after `BattleScript_MoveUsedIsAsleep` the Dream Eater body SEs sit at -2 (SE 189 93 vs ROM 95, SE 204 131 / 133, SE 193 161 / 163, 167 / 169, 173 / 175). **Not a clean per-move constant:** every Dream Eater / Lovely Kiss window in the other seeds (T2Z s5877, T2W s5281, T2V s2746) starts exact (step 0, prevc start), so a `LEAD3_PREDICTED_MOVE_IDS` (:3570; 138 is a predicted, never measured, member) or `C_LEAD_WINDOW_ADJUST` (:3638; 142 = 3) edit would trade 19 windows for the exact ones. The distinguishing state is in s2440 (decisions follow a `MoveUsedIsAsleep` print and a Softboiled-turn hold), not yet isolated. Lab shape: known pieces (`aud242g-dreameater-sleep-player-on.json`, `aud242k-lovelykiss-player-on.json`, `elevated-postbody-butterfree-prep9-dream-eater-opponent.json`); the missing shape is the same body after a sleep-print turn (the foe slept by Spore / Hypnosis / Lovely Kiss, the user's `MoveUsedIsAsleep` before the attack).
2. **Recover (mv105) body SEs +2 (engine late), ON only, five corpora (T2U, T2Z, T2V, T2 ...; 10 / 10 clean windows at +2, mass 80; Scene OFF plays no body SE).** Probe T2V s5090 d3: `BattleScript_EffectRestoreHp+0x0` at 6; SE 179 (SE_M_ABSORB_2) engine 166 vs ROM 164, the SEs of the same action before it are +2 as well. Site: the generic move-body sound clock `MOVE_BODY_SOUND_CLOCK_LEAD` = 7 (`battleResolutionPresentation.ts:9652`, `usedMoveBodySoundLeadOf` ~:9803): Recover is in neither `LEAD3_*` nor `LEAD4_S_LEAD_MOVE_IDS` (:3586), so a per-move clock lead of 2 (`LEAD4_SOUND_CLOCK_LEADS` :3644 style) is the shape. Expected ON about -80. Lab shape known: `aud242k-recover-player-on.json`, `etp3-recoverls4-{on,off}.json`.
3. **Shadow Ball (mv247) hit SE 13 +1, 12 / 12 windows over seven corpora (T2X, T2W, T2, T2Z, ...; ON about -74).** Probe T2X s5321 d1: body SEs exact (SE 168 x5 at 110 .. 133, SE 159 at 151), the hit SE 13 at 208 vs ROM 207 (+1), `ctl-hit:13@move-animation` with prevc `body:SHADOW_BALL`. pml1 (63686137f) moved Shadow Ball's window by +3 rows and the body SEs 1 later; the end of the window is now one row long. Site: `LSE4_WINDOW_SHORT_ROWS` entry `[247, 3]` (:3630) (one row in the direction that moves the hit SE earlier; confirm the sign on the lab) and leave `SHAPE_A_BODY_SOUND_LATE_ROWS` (:9654, 247 = 1, the body SEs are exact). Expected ON about -74. Lab shape known: `aud242b-shadowball-player-on.json` (the pml1 lab; extend it to read the SE 13 row).
4. **The Explosion / Self-Destruct user's own faint cry after the target's faint, Scene OFF -7 (T2Y s6449 d0, T2Z s235 d4, T2V s9995 d0, T2U s5959 d0 -- four corpora, own 14 each; ON about -40 over the same shape).** Probe T2Y s6449 d0 OFF: the target's `BattleScript_FaintTarget` SE 16 is exact (528 / 528) but the attacker's `BattleScript_FaintAttacker` (ROM 583, SE 16 at 650) is early: the engine faint command is at 576 and SE 16 at 643 (-7). ROM runs `BattleScript_ExplosionLoop+0x23` (577) -> `FaintAttacker+0x0` (583): the engine's faint command follows the target's status/message commands 7 rows too soon. Site: `faintScriptPreCryFrames` (`battleResolutionPresentation.ts` ~:812, the fnt201 pre-cry row count), for a faint whose `BattleScript_FaintAttacker` follows a `FaintTarget` chain of the same action (Explosion loop). Expected OFF about -56 (4 x 14), ON about -40. Lab shape known: `gate6-damp-explosion-*-off.json` cover the move, not the double faint; a two-faint Explosion lab (target and user both fainting, OFF and ON) is needed.
5. **Poison / status animation after a faint chain, T2T s8651 d8 (Ancient Power KO of a poisoned target; -15 ON, -21 OFF; own 90 + tail).** Probe: after the target's `FaintTarget` (SE 16 746 / 746 exact) the engine's next status command (`cmd 0.23 status`, 763) and the ROM's follow-up row sit apart, and SE 15 / the sendout rows behind it are -22 (ON) / -10 (OFF). Single seed, so rank 5; the same `ctl-chain:16@faint` previous class is in lead 4. Site: the same `faintScriptPreCryFrames` / post-faint tail (`LIVE_MOVE_SCRIPT_TAIL_TRAIL_ROWS`, `battleResolutionPresentationRender.ts:1579`). Expected ON about -90. Lab shape not known (poisoned target KO'd by a move with a secondary effect).
6. **Hit-all Earthquake then the held-item heal, T2V s7770 d53 / d54 / d57 (Earthquake body +9 ON / +7 OFF; ON own 45 x2, OFF 27).** Probe d54 ON: the item-heal general-animation row (gen:152 neighbourhood) lands +9 after `ctl-hit:13@move-animation`. Single seed and gen:152-adjacent (the White Herb / gen:152 constants are excluded; this is the Earthquake body rows before the heal, not the heal's constant). Site: `HIE5_RESTORE_HP_BODY_TAIL_ROWS` (`battleResolutionPresentationRender.ts:1690`). Expected ON about -90, OFF about -27. Lab shape not known (Earthquake with a held-item heal, both scenes).
7. **Hypnosis chain, T2V s2746 d3 (-5 body, own 30, tail 43; prev Hypnosis -1).** Probe d3: the second Hypnosis in the turn lands 5 rows early with the status print (`ecmd=status`) following it. Single window of 73. Site: the C-lead / status-body tail of 95 (`C_LEAD_WINDOW_ADJUST` :3638 does not list 95). Expected ON about -73. Lab shape partly known (sleep-move labs, `mechanic-*sleep*`); the missing shape is a second sleep-inducing attempt on an already asleep foe.
8. **Earthquake after a Dig strike, T2W s5281 d2 (-30, own 30).** Probe: the first body row of the engine's Earthquake sits 30 rows early (`prevc ctl-hit:14@move-animation`). One window; eqk1 (`laterActionAfterSemiInvulnerableStrike`, ~:9815) already carries the body clock for the Dig-strike case, so this is a different gap (the action transition after a super-effective hit). Expected ON about -30. Lab shape: `fsc1-dig-eq-on` is the nearest lab.

### Rejected / not leads (looked at)

- Struggle (-1 x21 / +1 x20 over 45 windows), Double Team (+1 x4 / -1 x2 / +2 x3), Giga Drain (+2 x4 of 10), Ancient Power body (-1 x6 / +1 x3 / +2 x2, plus the -15 of lead 5), Double-Edge (-1 x11 of 13 but 9 of them in T2 s5063): mixed signs or one seed; the pml1 lesson applies, a constant would trade windows.
- Surf (-1 x16 of 19, five corpora, mass 87): the permv window start is -1 but the probe (T2X s3686 d3) shows the body SE exact (SE 163 565 / 565) and the hit SE 14 +1 (682 / 681), so the signs conflict between the window start and the hit SE; not ranked until a Surf lab (`fcl1-surf-*`) reads both rows.
- Solar Beam after Rest (T2V s7770 d22 / d34, +17) and Dig after Rest (T2W s1397 d19, +17): the same Rest-then-charge-move +17 datum, i.e. the Dig-after-Rest window eqd1 could not lab; excluded. It is worth one lab (Rest -> any charge move), since it now shows in two corpora and three moves.
- `ctl-chain:114@party-summary` (+1 x4 of 5, then -8 / -16 in the T2Z s6395 / T2Y s3887 windows): mixed (fsm1 press-phase flips).
- Fly / `cry:@faint` T2Z s6395 d21 (-10, ON) and T2U s1532 d12 (-6 / -15, OFF): the press-phase / cry flips of fsm1, excluded.
- gen:152 (850, eight corpora, -1 x53 of 93): White Herb / gen:152, excluded. Rollout / Ice Ball (173 / 102), Confuse Ray (286): excluded.
- T2V s4941 d12 Fire Spin / Rollout +3 and T2V s2746 d0 Giga Drain +6: one seed each.

### Tools and verification

New `tools/integration/t2k18/{run.sh,queue.sh,anq.sh,totals.py,rank.py,permv.py}` (measurement runners only; `permv.py DIR SCENE [MINMASS] [MINCORP]` pools the per-corpus classes windows by (cause, move) and prints the modal step per mechanism). `git diff cb81e80c6 -- src tests` is empty; no test:gate / build / census was run (the step is measurement only). Summaries and ranked lists are under `.integration/evidence/t2k18/` (git-ignored).

## psb1 (side lane; Scene ON :8012 first, OFF :8014 checked): Pursuit intercepting a switch-out behind a Substitute (the asr2 "Left" (1), ISSUES #219), both sides

Base `8532a2018` (cln23 fold). Evidence: `.integration/evidence/psb1/` (git-ignored). Kernel events are untouched (presentation order only).

**Labs.** Player side (existing, asr2): `asr2-psubpursuit-switch-{on,off}` (Golem Substitute turn 1, switches on turn 2 under the foe's Pursuit). Foe side (new): `asr2-asubpursuit-switch-{on,off}` (`tools/integration/asr2/makeLabs.py` (d), built from `asr1-sub-ai-switch-*`: the player's slot-1 Pidgey L5 carries Pursuit, the lead Altaria L5 has Perish Song x3 + Pursuit so the doll survives; the AI does switch behind its doll under Pursuit in both scenes: ROM ON 3253 / OFF 2050; the OFF trace is a no-switch-window trace on ROM-measured turn times, OFF being faster than ON).

**ROM rows.** `BattleScript_PursuitDmgOnSwitchOut` prints the doll's SUBSTITUTEDAMAGED line (+0x11; the crit line +0x14 when the hit crits), then `BattleScript_DoSwitchOut+0x9` dispatches `returnatktoball`, whose controller runs `DoSwitchOutAnimation` -> B_ANIM_SUBSTITUTE_TO_MON first (42 player / 40 opponent rows, `ASR1_SUBSTITUTE_TO_MON_ROWS`), and only then the ball return / SE 15. Player lab ON: SE 15 lands 59 rows after the doll print (17 script rows + 42 swap); foe lab ON: print end 3577, `DoSwitchOut+0x9` 3594, swap, SE 15 3636 (OFF 2353 same rows). The engine ran the swap rows (asr1/asr2 `substituteSwapLead`) at the start of the switch-out command, i.e. BEFORE the interception lead, so the ball return came ~46 rows early. The no-Substitute interception (psw1 / psw2) is unchanged.

**Rule.** `interceptedRecallSwitchOut` (`battleResolutionPresentation.ts`): a Pursuit-intercepted switch-out whose battler still has Substitute in `beforeRules` gets `leadFrames = lead + swap`, `timing.minimumFrames += swap` and the new `substituteSwapAfterFrames = lead`; the render's `substituteSwitchOutLeadRow` runs the swap on `phaseElapsed - substituteSwapAfterFrames` (`battleResolutionPresentationRender.ts`). With a doll the foe's lead is the player's 17 (ROM: print end -> `DoSwitchOut+0x9` is 17 rows on both sides), not psw2's 12 (which is the no-Substitute AI's measure). Pin `tests/psb1PursuitSubstituteSwitch.test.ts` (8 pins ON/OFF: both sides' command fields, the psw1 / psw2 controls carry no swap field, the kernel event order; fails without the change on the four command pins).

**Labs before -> after (labCompare mass).** Player (engine seed 27, the seed that reproduces the ROM crit; default-seed base 251 / 246 is the mispaired crit): ON 93 -> 9, OFF 88 -> 4 (seed-27 base; default seed 251 -> 9 / 246 -> 4). Remaining: SE 15 -1, "Go!" print -2, send-in SE -2, crit print -5 (the pre-existing message-start offset, not touched). Foe: ON 147 -> 12, OFF 189 -> 9 (SE 15 -46 -> -1, SE 114 -46 -> -1, send-in -46 -> -1/-2; the OFF Perish Song print -4 and later faint rows are a hp-bar damage-roll difference, `DAMAGE DIFFERS hit 2`, not timing). Controls unchanged: psw1-pursuit-switch-{on,off} 16 / 14 before and after (same seed), psw2-pursuit-ai-switch-{on,off} ON 9 / OFF 4 after, pinned structurally (lead 12, minimum 44, no swap field).

**Numbers** (`T2U1_OUT=DIR tools/integration/t2u1/score.sh`, ON / OFF mass, base == after, re-scored on the same set): T2 1,580 / 242 (25 / 24 aligned seeds), T2X 837 / 280, T2Y 746 / 138, T2Z 939 / 165, T2W 2,017 / 156, T2V 1,746 / 269, T2U 537 / 195, T2T 589 / 114 (12 aligned seeds each); held-out T2S 1,777 / 279 (check only; windows not read). All nine identical, as expected: no corpus battle has a Substitute switch-out. Census 0..199 both scenes (`lsd194Census.sh` 81d098cff vs HEAD, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 ON and OFF, 0 type-sequence changes; the commands differ from 81d098cff only through earlier landed steps: against the commit just before the src change (df6e15997) every command is byte-identical (200 / 200 battles ON and OFF). 245 importer test files of `battleResolutionPresentation(Render)` (incl. `randomRoundSoak*`, `lbrd`, asr1 / asr2 / psw1 / psw2) pass without a re-pin; `npm run typecheck` clean; `npm run test:gate` 361 files / 2,851 tests pass. No move animation script / table touched (no `battleSoundTable.ts --check` / `fam1*` / `iu120Rows` mirror run). The `tree/` copies were deleted. Not run (the step forbids): the full `npm test`.

**Left.**
- The player lab's remaining -1 / -2 rows and the crit print -5 (message-start offset) are the pre-existing family, not attributed here.
- The foe lab's engine does not crit where the ROM does (the ROM's RNG stream differs; the crit line is not in the foe's lab rows): a foe lab at a crit seed would pin the foe's two-print path, not done.
- The foe OFF lab's tail (Perish Song / faint) shows the engine and the ROM rolling different damage (hp bar length); not timing evidence.
- Not labbed: a Pursuit hit that breaks the doll on the switching battler (the Substitute is gone in `beforeRules`, so the no-Substitute rows apply; unmeasured against the ROM), and a Pursuit that KOs the recalled battler.

PAPERCUT: `labCompare.sh --scene both` runs every lab in both scenes (the ON lab in OFF too), doubling the ROM probes for a lab pair that only has meaning in its own scene; `--scene auto` should be the documented default for lab pairs.
PAPERCUT: the asr1 foe-switch OFF traces were recorded on ON timing and miss the AI's switch window in OFF (OFF is faster), so deriving an OFF lab from an ON lab needs a re-measured trace, which makeLabs.py had to carry by hand.

## rsx1 (ts lane; Scene ON :8012 first, OFF :8014 checked): t2k18 leads 2 (Recover / Milk Drink body SEs) and 4 (Explosion / Self-Destruct attacker faint cry) landed, lead 3 (Shadow Ball hit SE 13) rejected

Base `0aaba6326`. Commits: `f85a572ad` (a), `83f2ee3b9` (c). Evidence: `.integration/evidence/rsx1/` (git-ignored); per-corpus scorer `tools/integration/rsx1/run.sh NAME on|off`.

**(a) Recover / Milk Drink body SEs (Scene ON, `usedMoveBodySoundLeadOf`).** Labs `aud242k-recover-player-on`, `etp3-recoverls4-on`, `aud261-milkdrink-player-on`, `aud261-milkdrink-opponent-on` (SE 140 / 142 and the end SE 179 were -2 rows late against the ROM's `BattleScript_EffectRestoreHp` rows; both pins in `tests/aud242kMoveAnimSounds.test.ts` / `tests/aud261MoveAnimSounds.test.ts` re-pinned -2 -> 0 after reading the ROM rows). Rule: `HEAL_BODY_SOUND_EXTRA_LEAD` = +2 ticks of body lead for moves 105 and 208 on the generic body clock. Softboiled (135, `aud242r-softboiled-player-on`) is already exact and keeps the generic clock. Moonlight / Synthesis / Morning Sun / Slack Off: no lab run (Moonlight and Synthesis are Factory moves but not the same shape, no ROM row shows the offset; Morning Sun and Slack Off are in no Factory set). Pin: `tests/rsx1HealBodySounds.test.ts`.

**(b) Shadow Ball hit SE 13 +1: not landed.** `aud242b-shadowball-player-on` and `lead3-shadowball-player-on` are already exact at engine seed 122 (mass 0) and `pml1-sb-phit-on` shows mass 2: the lab rows do not carry the t2k18 sign. Landing `[247, 3]`-style +1 in `LSE4_WINDOW_SHORT_ROWS` scored (ON, after (a)): T2 1,557 -> 1,557, T2X 817 -> 811, T2W 2,017 -> 2,011, but T2Z 915 -> 929 (+14, beyond D4 noise); reverted.

**(c) Explosion / Self-Destruct attacker faint cry.** New labs `rsx1-{sd,ex}-{player,foe}-on` (both scenes; a Snorlax target is KO'd, the attacker faints too; A taps every 40 frames after 420 idle frames). ROM: FaintTarget printstring exec 126 (button advance) -> `ExplosionLoop+0x23..+0x31`, `FaintAttacker+0x0`, `playfaintcry` exec 134, i.e. 7 rows after the print row; the engine's `faintScriptPreCryFrames` returned 0 because the anchor message advances on a button. Rule: for a `BattleScript_FaintAttacker` cry whose anchor is the `BattleScript_FaintTarget` `STRINGID_TARGETFAINTED` print, count `cry - print - 1` rows (7), plus `ATTACKER_FAINT_AFTER_TARGET_FAINT_SCENE_OFF_ROWS` = 2 in Scene OFF (measured, same in all four labs; source of the 2 not found). Labs before -> after (labCompare cry/SE mass): ON 10 -> 0, OFF 14 -> 0 for all four labs; damage identical. Pin: `tests/rsx1AttackerFaintCry.test.ts` (fails without the change: cry 448 vs 453 / 528 vs 533).

**Numbers** (ON / OFF mass, base `0aaba6326` -> final; seeds aligned, 25/24 T2, 12 others): T2 1,565 / 233 -> 1,557 / 233; T2X 817 / 262 -> 817 / 262; T2Y 746 / 138 -> 736 / 124; T2Z 931 / 165 -> 905 / 151; T2W 2,017 / 158 -> 2,017 / 158; T2V 1,696 / 257 -> 1,670 / 243; T2U 533 / 183 -> 499 / 169; T2T 589 / 114 -> 573 / 114. No corpus worse. Held-out T2S (check only, windows not read): 1,760 / 271 -> 1,750 / 271. Census 0..199 both scenes vs `81d098cff`: eventsDigest + error identical 200/200 (ON and OFF; command timings changed only). Importer tests (178 files incl. randomRoundSoak* and lbrd): all pass.

**Left.**
- The attacker's own "fainted!" print in Scene ON is still -2 (ROM 616 / ENG 614 on `rsx1-ex-*-on`, 536 / 534 on `rsx1-sd-*-on`); it is a print first-glyph offset, not a sound, and was not touched.
- Lead 3's source-level cause is not found (the lab rows are exact); Moonlight / Synthesis body SEs are unlabbed.
- The Scene OFF +2 of (c) is a measured constant without a named source row.

PAPERCUT: `labCompare.sh` ROM probe ends silently in a print wait for lab traces without A taps (~15 min lost before the labs got periodic A presses).
PAPERCUT: `labCompare.sh` hides the engine's stderr; debugging an engine rule needs `node --experimental-strip-types tools/bundle/../integration/b4mEngine.ts LAB OUT --scene off` run by hand.

## spw1 (integration lane; Scene ON first, OFF checked): Superpower's `BattleScript_AtkDefDown` self-drop takes fmh1's attacker self-drop rule

Base b4d7ecb50 (cln23 fold). Evidence (git-ignored): `.integration/evidence/spw1/` (`a1` base labs, `b1` / `c1` / `d1` after, `oh1` Overheat / fmh1 / ark1 labs, `s1` corpora, `s0` base re-score of T2U / T2S, `census`). Tool (committed): `tools/integration/spw1/makeLabs.py` (the sdn2 generator for Superpower: `makeLabs.py TAG 276 TARGET_SPECIES SEED...`). Labs `tools/battle-lab/spw1-{mar,snor}-{phit,ohit}-s{1,2}-on.json`: Marill (neutral hit, no result print) and Snorlax (super effective, so the self-drop follows a result print), Superpower used by the player (`phit`) and by the opponent (`ohit`).

**ROM rows** (`BattleScript_AtkDefDown`, `data/battle_scripts_1.s:3624`): `setbyte sSTAT_ANIM_PLAYED, FALSE` then `playstatchangeanimation BS_ATTACKER, BIT_DEF | BIT_ATK, ...MULTIPLE_STATS` (the one animation; the two single-stat `playstatchangeanimation` rows after it are skipped by `sSTAT_ANIM_PLAYED`), `statbuffchange` -> Attack print (`+0x2a`), `waitmessage LONG` (64 rows), `_TryDef`: `statbuffchange` -> Defense print (`_TryDef+0x20`), `_End`. Rows measured on Snorlax, Scene ON, opponent hit: exec `+0x0` 568, SE 245 at `+0xa` 574 (exec + 6; the animation runs ~76 rows), Attack glyph 652 (SE + 78), Defense glyph 747 (Attack + 95; player hit 91), `_End` 837, `MoveEnd+0` 839. Scene OFF is the same 78 / 95 (SE 357, glyphs 435 / 530). The sdn2 labs (`sdn2-sp-*`): SE 423 / glyphs 501 / 596 in OFF, same SE + 78.

**Root cause.** Two label gates in `battleResolutionPresentation.ts` let only Overheat / Psycho Boost (`BattleScript_SAtkDown2`) take the attacker self-drop path: `hitSelfStatChangeHpTiming` (oxr1 / ark1: the hit's hp command tail = animation exec - hp exec + 1, excluded by `endsWith("Down2")`) and `satkDown2AfterResultMessage` (fmh1: SE +2 / print +4 after a result print, `=== "BattleScript_SAtkDown2"`). `BattleScript_AtkDefDown` matched neither, so Superpower ran the generic path: the stats-change command started with the hit's default tail and had no after-result lead. The other `...Down2` labels (`BattleScript_Effect{Attack,Defense,SpecialDefense,Speed}Down2`) are status-move scripts that never follow a damaging hit's hp, so the old `endsWith` and the new exact-label predicate select the same events apart from Superpower.

**Rule** (`isAttackerSelfDropScript`, used by both gates): the move effect's own attacker self-drop scripts (`setbyte; playstatchangeanimation` opening, `MOVE_EFFECT_AFFECTS_USER | CERTAIN`) share one command shape: the stats-change command (`statsChangeSpan` carries the arg-dependent length: SE -> print is 78 for Superpower's two-stat drop, 91 for Overheat's by-two SpAtk drop, 74 for sdn1's `BattleScript_StatDown`), the hit's hp tail from the animation exec, and the after-result lead. One rule shape covers all three attacker self-drops; sdn1's `StatDown` is the same command with a different print hold (label-gated constant `STAT_DOWN_SECONDARY_PRINT_HOLD_ROWS`), because its ROM script (`data/battle_scripts_1.s:556`) is `playanimation B_ANIM_STATS_CHANGE; printfromtable` with no `setbyte` / `playstatchangeanimation` / `statbuffchange` rows.

**Labs, SE 245 / Attack glyph / Defense glyph, ROM -> engine (offset)**; before -> after (`a1` -> `b1`, `c1`, `d1`), all four hit sides:

| Lab | Scene ON before | Scene ON after | Scene OFF before | Scene OFF after |
|---|---|---|---|---|
| snor-phit (569 / 647 / 738) | -2 / -4 / -4 (SE mass 22) | 0 / 0 / 0 (mass 0) | -3 / -4 / -4 (mass 7) | -1 / 0 / 0 (mass 1) |
| snor-ohit (574 / 652 / 747) | not run | 0 / 0 / 0 (mass 0) | not run | -1 / 0 / 0 (mass 1) |
| mar-phit (436 / 514 / 605) | -7 / -9 / -9 (mass 52) | +1 / -1 / -1 (mass 6) | -8 / -9 / -9 (mass 17) | 0 / -1 / -1 (mass 1) |
| mar-ohit (433 / 511 / 606) | not run | +1 / -1 / -1 (mass 6) | not run | 0 / -1 / -1 (mass 1) |
| sdn2-sp-phit (836 / 914 / 1005 ON) | -3 / -4 / -4 (sdn2) | 0 / 0 / 0 (mass 0) | -3 / -4 / -4 (sdn2) | -1 / 0 / 0 (mass 1) |
| sdn2-sp-ohit (837 / 915 / 1010 ON) | -3 / -4 / -4 (sdn2) | 0 / 0 / 0 (mass 0) | -3 / -4 / -4 (sdn2) | -1 / 0 / 0 (mass 1) |

Seed 2 labs repeat seed 1 (`mar-phit-s2` / `snor-phit-s2`: same rows). Damage matched on every lab (`--match-damage`: ENGINE_RNG_SEED 13 / 21 / 2). The Overheat (`aud242e-overheat-player-on`) and fmh1 labs are unchanged by construction (their label was already on the path); their residuals are the Superpower ones: after a result print ON exact, OFF SE -1; neutral ON SE +1 / print -1, OFF SE 0 / print -1.

Pin: `tests/spw1SuperpowerSelfDrop.test.ts` (4 labs x 2 scenes: engine SE / Attack print / Defense print / turn-end rows, ROM rows in the comments); it fails 8 / 8 on the base `src/` and passes 8 / 8 with the rule.

**Corpora.** Superpower (move 276) occurs in one tuning window: T2 s3158 (both scenes); its per-seed record has 0 stat-change SE rows, so it does not exercise the drop. Overheat / Psycho Boost windows run the same code as before. Result: every corpus equals the base (0 missing / 0 extra, aligned seeds 25 / 24 for T2, 12 elsewhere). ON mass: T2 1,580, T2X 837, T2Y 746, T2Z 939, T2W 2,017, T2V 1,746, T2U 537, T2T 589; OFF: T2 242, T2X 280, T2Y 138, T2Z 165, T2W 156, T2V 269, T2U 195, T2T 114; **T2S (held out, scored only, windows not read)** 1,777 / 279. T2U and T2S are 4 below sdn1's table (541 / 199, 1,781 / 283) on both scenes, but re-scoring both with the spw1 `src/` change reverted (`s0`) gives the same 537 / 195 and 1,777 / 279, so that drop comes from the fold base, not from spw1.

**Gates.** Census seeds 0..199, both scenes (`lsd194Census.sh` `LSD194_CENSUS_JOBS=2`, `rst197CensusDelta.py --digest`): 81d098cff vs HEAD: eventsDigest + error identical 200 / 200 ON and OFF, 0 type-sequence changes; the commands differ only by the folded sdn1 / earlier steps; ccd9bf3c5 (labs only, same `src/` as b4d7ecb50) vs HEAD: 200 / 200 battles byte-identical in both scenes (no census battle runs a self-drop). Tests: 300 `tests/` files importing `battleResolutionPresentation` plus 27 more via `tests/helpers/{btn1Battle,contain209Replay,contain213Battle,iu120Rows}` all pass without a re-pin. `npm run typecheck` clean; `npm run test:gate` 361 files / 2,851 tests pass (the new pin is not in `tools/test/test-gate.list`, which is generated). Not run (task forbids): the full `npm test`, `npm run build`.

**Left.**
- Shared residual of the attacker self-drop on a neutral hit (Overheat and Superpower alike, measured on 4 + 4 labs): Scene ON SE +1 / prints -1, Scene OFF prints -1; after a result print OFF SE -1. A refinement (ON hit tail -1 and hold +2, OFF hold +1, OFF after-result gate 3) was derived from the rows but not landed: each is a +/-1 below the D4 +/-2 noise, it would move the fmh1 / ark1 / oxr1 pins and the T2X Overheat windows (s520 d0 / d4), and it has no source row that names it.
- No corpus window exercises the Superpower drop; the pin is the labs.
- The ark1 / fmh1-fo Overheat labs still carry large masses (160 / 967) when run without `--match-damage` / the seed (damage mismatch, not timing); not touched.
- Not fitted by instruction: Charm (gen:148, pmc2), White Herb (gen:152, lsw1), fsm1 press-phase flips.

PAPERCUT: `labCompare.sh --reuse-rom` silently re-probes the ROM (minutes) when the capture lives in another run dir; it only finds it with `--rom-from DIR` of the exact run dir, and the message `reusing ROM files` is the only sign it worked.
PAPERCUT: `soundScoreboard.py --per-seed` prints totals only; the per-seed families are only in the JSON (`on.perSeed`), so locating the window that moved needs a hand-written json diff.

## fix2 (integration lane; Scene ON :8012 and OFF :8014): the supervisor's full1 failures (rec3 + sdn1 + eqd1 + sdn2) and one more, all test pins; no `src/` change

Base `6a260d395` (fold-c: master `0aaba6326` + spw1). Evidence (git-ignored): `.integration/evidence/fix2/` (`iw-on` = sdn2-iw-phit-s1-on re-run with ENGINE_RNG_SEED 43 on sdn2's ROM capture, `targeted.log`, `more-c1.log` / `more-c2.log`). Failure log: `.integration/validation/sv-20261130/full1-e31e6500c/test.log` (main checkout). Commits: `5157c8f01` (scf117), snd3, aud252, aud248 re-pins on `worker/integration-20261130-165749`.

| Test | Verdict | Change |
|---|---|---|
| (1) `scf117StatsChangeFinish` rung 1, both scenes, `BattleScript_StatDown` 76 (received 80 ON / 79 OFF, expected 78) | **sdn1's hold is right; scf117's anchor moved.** The two ROM measurements agree in absolute rows: sdn2-iw-phit-s1-on has exec + `anim start (A0)` 931, SE 245 at 935 (A + 4), print glyph 1009 (A + 78 = stat101 `nextRel` 77 + 1) and SE -> glyph 74 on 14 labs both scenes. What differs is where the engine's command starts relative to A: scf117's "age 0 = rel 1" is the dt60 status-move reading; the engine's `BattleScript_StatDown` command has its SE at age 5 (ON) / 4 (OFF) and in the iw lab starts at A0 (931 = 931, SE +1, glyph +1 = the SE offset). SE age 5 + 74 = rel 80, OFF 4 + 74 = 79 | the StatDown path (and the generic per-command identity) now expect `nextRel + 1 + 2` ON / `+ 1` OFF with the ROM reasoning in the test comment; every other path keeps 0 extra, so `STAT_DOWN_SECONDARY_PRINT_HOLD_ROWS` and the sdn1 / sdn2 pins are untouched |
| (2) `snd3SweepSounds` bug 5, player Baton Pass ball (received 551, expected 554) | **btp3 is right, the old pin recorded the pre-btp3 gap.** ROM SE_BALL_OPEN 550 in `snd3-batonpass-player-on-window.json` (cry 566); ours was 554 (the party-menu return to the SWITCHINMON print is 3 rows longer in the engine, pre-existing) and btp3's `BATON_PASS_PARTY_SEND_OUT_SOUND_LEAD_FRAMES = 3` moves only the sound clock: ball 551, cry 567 (+1 each). btp3's lab `btn2-bp-pl-slam-s1` has the ball exact (549) with the same lead, so the +1 is a spread between two ROM captures of one send-in; the later move's SE 238 in the snd3 window stays +4 (visuals not re-measured, btp3 Left) | pin 554 -> 551, plus the cry's +1 |
| (3) `aud252LossBallOpen` seed 1914 Scene ON (received `[0, 2, 0 x6]`, expected `[-2, 0, -2 x6]`) | **bisected to sdn1's `STAT_DOWN_SECONDARY_PRINT_HOLD_ROWS = 2`** (the test passes with the constant at 0, fails at 2; not rec3 / eqd1): seed 1914's last turn opens with the player's Icy Wind, whose Speed drop's print hold delays every later row by 2. The faint SE, the item effect's five SEs and SE_BALL_OPEN go -2 -> 0 (exact on ROM 999 / 1060 .. 1228 / 1410). The select SE (the accepted A of the loss message) goes 0 -> +2: its spacing from the faint is 36 rows in the engine against the ROM's 34 both before and after, a press-phase residual the faint's earlier -2 had been cancelling | `[0, 2, 0 x6]`, 7 of 8 rows exact; seed 2230 unchanged |
| (4, found by the sweep) `aud248StatChangeSounds` `aud242c-superpower-player.json` (received 500, expected 498) | **spw1's Superpower self-drop lands the ROM row**: ROM SE 245 at 498, ours 496 -> 498 | residual 2 -> 0 |

Sweep on this branch (2 workers, foreground): ais2, ais5, aud248, aud252 x3, btp3, hse2, offs152 x2, sa125, sag130, scf117, sdn1, sdn2, snd1 x5, snd182, snd233, snd2 x2, snd3 x2, spw1, tsb1 (29 files, 181 tests) and a further 120 sound / presentation files that run tool scripts or replay ROM fixtures (aud24x / 25x / 26x, adp1, cry*, hie3, hpf3, etp3, ofb, sse1, stc1, lnd1, sac2, sgs134, sgl138, fkt1, fmh1, nve1, rcl1, iu120, ...): all green after the four re-pins. No rule changed, so no lab / corpus / census re-run is needed (the labs above are sdn1 / sdn2's own numbers; corpora and census identical to spw1's by construction: `git diff 6a260d395 -- src` is empty).

**Left.** The aud252 select SE +2 (press phase of the loss message) and the snd3 window's later-move SE +4 (party-menu return to the SWITCHINMON print, 3 rows long in the engine) are open measured residuals, not new.

## lfo1 (side lane; Scene OFF :8014 first for (b), Scene ON :8012 for (c)): the end-turn Leftovers print after a recoil move (OFF +4) and Toxic's body SE after a charge turn (ON -3), ISSUES #219

Base fold-b `f6c1c938a`. Evidence: `.integration/evidence/lfo1/` (git-ignored). Kernel events untouched (presentation timing only).

**(a) Regression check of the cure-berry / item-heal labs against tsb1's landing.** The 44 ON labs (summary diff) and 45 OFF labs (engine-output `cmp`) are identical with and without tsb1: no lab got worse, nothing to fix or pin. (Several ON labs, e.g. eti1-*, carry large masses because their damage rolls differ; the same on both trees.)

**(b) Labs.** `tools/integration/lfo1/makeLabs.py`: Snorlax Double-Edge vs Focus Energy, 3 turns, foe holding Leftovers (`fo`) and the mirror (`pl`): `lfo1-fo-s{1,2,3}-{on,off}`, `lfo1-pl-s{1,2,3}-{on,off}` (`--match-damage --max-seed 400`: fo-s1 seed 66, fo-s3 seed 171). Plus `tsb1-lpt-s8-off` (seed 61).

**(b) ROM rows.** The Leftovers print after a recoil move: `BattleScript_DoRecoil+0x13` 551 -> `BattleScript_MoveEnd+0x0` 554 -> `ItemHealHP_End2+0x0` 563 -> `ItemHealHP_Ret+0x0` 564 -> `Pausex20` 565..597 -> `_Ret+0x7` 598 -> `_Ret+0xa` 599, first glyph 600. The engine held 51 rows from its cmd at 553 -> 604.

**(b) Rule.** `HELD_ITEM_EFFECT_AFTER_RECOIL_OFF_LEAD_FRAMES = 11` (`battleResolutionPresentation.ts`, `itemHealAfterRecoilMessage`): in Scene OFF, a held-item heal message whose previous non-MoveEnd event is the `BattleScript_DoRecoil` message uses a restart lead of 11, not 15. Windows exact after: fo-s1 print 600 (was 604), fo-s3 600 / 2010 (604 / 2014), tsb1-lpt-s8-off 596 (600). Pin: `tests/lfo1RecoilLeftoversOff.test.ts` (3 tests, fail without the change). Commit `173ba5f4c`. OFF corpora: no window touched (mass base == after, T2 233, T2X 262, T2Y 138, T2Z 165, T2W 158, T2V 257, T2U 183, T2T 114): the corpora hold no Leftovers-after-recoil window, so the rule is lab-evidenced (3 windows over 3 labs) with no corpus evidence either way.

**(c) The premise of the rsk1 note ("Toxic exact") is wrong:** `rsk1-toxsb-s1-on` has SE 148 -3 too (ROM 299 / ENG 296). Matrix (foe Toxic second mover, Scene ON, `tools/integration/lfo1/makeToxLabs.py`): after a Focus Energy (`fe`) exact; foe first mover (`ff`) exact; after a Double-Edge (`de`, damage rolls differ, not timing evidence); after a Solar Beam charge (`sb`; `sbl` = foe holds Leftovers) -3; after a Razor Wind charge (`rw`) -3. So the predecessor is the charge turn, not Leftovers, recoil or the previous turn. The Toxic command is identical in `fe` and `sb` (`move-animation` minimumFrames 32, bodyLeadFrames 10; the table SE 148 is script row 6 = elapsed 17 in both); the difference is the SE tick stamp: `usedMoveBodySoundLeadOf` gives a lead-10 body the 7 - L = -3 clock lead only when the turn's used print has a kernel `u` or `laterActionAfterUnprintedBody` holds (eqk1), and a charge turn (`BattleScriptFirstChargingTurn`: no used print, `usedMovePrintU` unset) fell to `usedMoveAnimSoundLead` = 0.

**(c) Rule.** `UNPRINTED_BODY_HEAD_MESSAGES` (`battleResolutionPresentation.ts`) now also holds the non-semi-invulnerable `gFirstTurnOfTwoStringIds` rows (Razor Wind `PKMNWHIPPEDWHIRLWIND`, Solar Beam `PKMNTOOKSUNLIGHT`, Skull Bash `PKMNLOWEREDHEAD`, Sky Attack `PKMNISGLOWING`; reference/pokeemerald battle_message.c:1025): a later action's body after a charge turn runs the same calibrated 7 - L clock as after a Dig / Fly head (eqk1 / eqk2), source-named by that table. Confirmed on two shapes: Solar Beam (`lfo1-tx-sb-s1-on`, `-sbl-`: SE 148 299, was 296) and Razor Wind (`lfo1-tx-rw-s1-on`: 240, was 237), Focus Energy `fe` unchanged (328). Skull Bash / Sky Attack share the rows but are not labbed (the Skull Bash lab's ROM and engine took different hit paths). Pin: `tests/lfo1ChargeToxicOn.test.ts` (3 of 4 fail without the change). Commit `c2cc42006`. Also exact now: `tsb1-lpt-s8-on` SE 148 1733 (was 1730); the corpus case (T2V s5090) was not re-read window by window, the T2V mass drop below is its evidence.

**Numbers** (`T2U1_OUT=DIR tools/integration/t2u1/score.sh`, Scene ON mass base -> after; T2 25 / others 12 aligned seeds): T2 1,565 -> 1,539 (SE exact 3,918 -> 3,931), T2V 1,696 -> 1,654 (1,606 -> 1,620), T2X 817, T2Y 746, T2Z 931, T2W 2,017, T2U 533, T2T 589 unchanged; held-out T2S ON 1,760 and OFF 271, base == after. No corpus worse. Census seeds 0..199, both scenes vs `81d098cff`: eventsDigest + error identical 200 / 200 (ON and OFF). Tests: all 227 importers of `battleResolutionPresentation.ts`, `randomRoundSoak*` and `lbrd` green except `snd3SweepSounds` "player's Baton Pass" (ball SE 551, test expects 554), which fails identically without either lfo1 change (pre-existing on the fold-b base). `npm run typecheck` green.

**Left.**
- OFF: the Leftovers print after a Lum cure chain is +3 (tsb1 s8 OFF ROM 1978 / ENG 1981; the cure print -2): no `lum-fo` lab shape built.
- OFF `pl` labs: +6 after the foe's successful Focus Energy print and +1 after ButItFailed; a -1 after a recoil-faint in fo-s1. Unattributed.
- ON `rw` lab turn 2: the Razor Wind hit rows are +1 and the first print -1 (hit-path difference, not the Toxic clock); `de` lab's damage differs.
- Skull Bash / Sky Attack charge shapes are not labbed (the rule covers them by table row only).

PAPERCUT: the harness moves any foreground command to the background at 600 s, so a 44-lab `labCompare.sh` pass has to be split by hand (`--resume DIR` helps only after the kill); a documented chunk size (about 20 labs per call) would save the ~10 minutes it cost here.
PAPERCUT: `labCompare.sh` has no engine-only mode for an OFF lab (`--reuse-rom` still needs a capture); comparing two trees' OFF labs needed `b4mEngine.ts` + `cmp` by hand.

## dlk1 (ts worker, main tree, base `67a7a58a7`): the subbed attacker's body SEs were -2, its hit SE 13 -5 (t2k18 lead 1)

Evidence: `.integration/evidence/dlk1/` (git-ignored: `base/` + `after/` T2W ON scoreboards, `scores/` all after-scoreboards, `after1/` lab tables, `ctl/` controls). Kernel events untouched (presentation timing only).

**The state.** Not a per-move constant and not the "D4" jyx1 called it: the Dream Eater / Lovely Kiss body is -2 in T2W s2440 because the attacker is behind a Substitute (displayed doll, status2 bit 24 in the `wide[]` snapshots), which presents the move as the swap composite (`liveSubstituteSwap.ts`: SUBSTITUTE_TO_MON, body, MON_TO_SUBSTITUTE). 19 of 19 s2440 windows with a subbed attacker are -2 on every body SE; the 16 sub-free Dream Eater / Lovely Kiss windows (T2Z s5877, T2W s5281, T2V s2746 among them) were already exact and stay byte-identical.

**Labs.** `tools/integration/dlk1/makeLabs.py` -> `dlk1-jynx-bodies-player-on` (player Substitute, then Psychic / Thunderbolt / Ice Beam at a Jynx that Substitutes too: all three bodies, every SE -2 and the hit SE 13 -5, ROM-only damage differs by 2 from hit 2, not timing evidence), `dlk1-foe-jynx-doll-on` (foe Jynx behind its Substitute: Lovely Kiss -> Dream Eater -> faint; ROM behaves as built, but the engine AI does not follow the ROM's foe choices on any ENGINE_RNG_SEED 0..24 or `--match-damage --max-seed 120`: ROM-only lab, the opponent side's evidence is the s2440 corpus, DE 12 / 12 and LK 7 / 7 windows). Existing: `jyx1-jynx-doll-player-on` (DE / LK, run with `ENGINE_RNG_SEED=1`).

**ROM rows.** Player Psychic (94): `BattleScript_HitFromAtkString+0x1` print 862 -> body SEs `BattleScript_HitFromAtkAnimation+0x1 ex1 A` 999 / 1009 / 1020 -> hit SE 13 at `BattleScript_HitFromAtkAnimation+0x3` 1118 (ENG 1113). Lovely Kiss: `BattleScript_EffectSleep+0x36` SEs 938 / 1028 -> Sleep status SE 197 at `BattleScript_MoveEffectSleep+0x2` 1133 (ENG 1129). Dream Eater: `BattleScript_DreamEaterWorked+0xe` SEs 1808 .. 1971 -> hit SE 13 at `+0x10` 2109 (ENG 2103). The swap-in is 42 script rows (player) / 40 (opponent) + 1 idle row, then the body's own script; the swap-back and the universal 3 pre + 2 post rows follow it.

**Cause.** `liveMoveSourceAge` ran the swap body's sound clock as `scriptRows + 1` and `liveMoveUniversalRows` returns no universal rows under a swap, so the 3 pre rows were never subtracted from the age (the non-swap clock subtracts them): every swap body SE was 2 rows early; and the composite (`2 * scriptRows + body + 1`) has no pre / post rows after the swap-back, so the next command (hit SE 13, the status animation, the prints) started 4..6 rows early.

**Rule.** Two constants in `liveSubstituteSwap.ts`, read in `battleResolutionPresentationRender.ts`: `SUBSTITUTE_SWAP_SOUND_EXTRA_ROWS = 2` (swap-in sound clock `scriptRows + 1 + 2`, `liveMoveSourceAge`) and `SUBSTITUTE_SWAP_COMPOSITE_TAIL_ROWS = 5` (= LIVE_MOVE_PRE_ROWS + LIVE_MOVE_POST_ROWS), returned by `liveMoveUniversalRows` as `{ pre: 0, post: 5 }` for a swap body: the command holds the composite's last row 5 rows after the window, so the composite window itself stays the ROM-measured length (first try: the 5 inside `substituteSwapCompositeDuration` fixed the same rows but moved the ROM-measured window pins of Double Team / Sing / Struggle 197 / 193 / Toxic; rejected, 1,439 vs 1,389 T2W). One rule for both sides (the opponent's 40 swap rows vs the old 38 and the player's 42 vs 40 are the same -2). **Struggle (165) takes the post rows but not the +2 sound rows:** with the +2 its SE 162 / 141 went to +4 x 12 (T2W 1,439 vs 1,389); its swap sound clock was already right, only its hit SE 13 (-4 / -5 x 21 in s2440) was the missing tail. Labs before -> after: `dlk1-jynx-bodies-player-on` exact 0 -> 23 (mass 58 -> 3; the 12 missing are the Splash bodies, no adapter), `jyx1-jynx-doll-player-on` exact 0 -> 13 (mass 43 -> 6). Tests: `substituteSwapPresentation` pins the sound clock (`swapInRows` = 42 + 1 + 2, fails without the change) and the command rows (+5: Leech Seed 267, `substituteSwapAttdollCells` Toxic 338, apx215 Solar Beam 290); the composite pins are unchanged.

**Numbers** (Scene ON mass, base `67a7a58a7` -> after; base = this session's T2W re-score and the rsx1 entry's totals): T2W 2,017 -> 1,389 (exact 3,045 -> 3,226; all of it s2440: 828 -> 200, exact 238 -> 419; the other 11 seeds identical per seed), T2 1,557 -> 1,531, T2V 1,670 -> 1,626 (s5090 150 -> 92); T2X 817, T2Y 736, T2Z 905, T2U 499, T2T 573 unchanged; held-out T2S ON 1,750 unchanged (totals only). OFF re-scored T2W / T2 / T2V / T2Y / T2Z / T2U: all unchanged (158 / 233 / 243 / 124 / 151 / 169; T2X / T2T / T2S OFF not re-run). Census 0..199 both scenes eventsDigest identical vs `81d098cff` (200 / 200). Controls `aud242g-dreameater-sleep-player-on` 26 / 26 and `aud242k-lovelykiss-player-on` 4 / 4 exact before and after.

**Left.**
- The tail is one 5 for every swap body; the labs say Dream Eater wants 6 (hit SE 13 -1) and Lovely Kiss 4 (status SE +1, prints -1). Not split by move: two moves, no corpus separation yet.
- The Substitute move's own body SEs (226 / 125 / 125) are -1 in both labs (a different command, not the swap composite).
- Opponent-side swap composite is covered by the corpus only (no engine-comparable foe lab). Struggle's doll sound clock stays unlabbed (its +2 / tail split comes from s2440 windows only).
- t2k18 lead 5 (status animation after a faint chain, T2T s8651 d8) was not reached.

PAPERCUT: `npm test` takes over 25 minutes and the harness moves it to the background at 600 s, so the last gate cannot be waited on in one call; a documented chunking (or `test:gate` as the stated minimum) would save the polling.
PAPERCUT: `t2k18/run.sh` writes every rescore over `.integration/evidence/t2k18/` with no base / after dirs, so a base copy has to be taken by hand before each change (a stale copy there mislabelled a base this session).

## hyp1 (integration lane; Scene ON :8012 first, OFF :8014 checked): t2k18 leads 7 (Hypnosis chain) and 6 (Earthquake + item heal), two rules

Base fold-c `d7d7249e7`. Evidence `.integration/evidence/hyp1/` (`r1`..`r4` lead (a) labs, `q1`..`q3` lead (b) labs, `s1`..`s3` corpora, `census/`). Tools `tools/integration/hyp1/{makeLabs,seekSeed,seekEng.sh,rerun.sh,makeEqLabs}` (labs `tools/battle-lab/hyp1-*`; the engine seed is found separately from the ROM seed, ROM seed 1 everywhere).

**(a) LANDED `f48362259` (labs `b5f5e2cee`): the Hypnosis lead was a Chesto Berry timing, not a Hypnosis body.** ROM `Move_HYPNOSIS` rows are the stock ones (hyp-none control exact, 5/5 SEs, both sides). T2V s2746 d3's -73 starts at `BattleScript_BerryCureSlpRet+0x7` (Chesto, after `MoveEffectSleep -> UpdateEffectStatusIconRet`): ROM SE 152 at 417, the engine 411. The engine put every Chesto cure on tnl1's Rest -> Chesto status row count (`BERRY_CURE_SLP_STATUS_FRAMES = 26`); after a primary sleep move the ROM runs the same chain as Lum (`BerryCureChosenStatusRet`), i.e. the generic 32. Rule: `berryCureAfterSleepIconExecutions` (a status-icon update after a `BattleScript_MoveEffectSleep` message) keeps the 26 only for the Rest shape. Labs (Dunsparce fast attacker, Chansey tank holding the berry, `-f` swaps sides): SE 152 chain player first -5 -> +1, foe first -6 -> 0 (Hypnosis); Sleep Powder +1 / +1; Lum control unchanged (+1 / 0, next action -1 / -2: cbr1 Left (2)). Pin `tests/hyp1ChestoAfterSleep.test.ts` (5 labs, fails without the rule: 4 of 5); `sa125` SA3 gained an `afterSleepMove` exclusion (census seed 60: Chesto after Sing wants 32, not 26). Scene OFF is untouched by the rule (OFF Chesto hit SE +2 in all three labs, Lum -10: not this step).

**(b) LANDED `7d79d9c3a`: the Shell Bell heal inside the hit-all loop.** The corpus window (T2V s7770 d54, +9 ON / +7 OFF) is not a target item heal but the ATTACKER's Shell Bell after Earthquake (`DoHitAllWithUndergroundBonus+0x20` -> `ItemHealHP_Ret`), which is why the ark1 labs (a Leftovers target) did not reproduce it. New labs `hyp1-eqsb-{,f-}{on,off}` (a slower Rattata L50 with the bell uses Earthquake after a faster Rattata's Seismic Toss; `hyp1-eqsb-none-*` are the no-bell controls, exact). ROM: the item animation opens on the script's own `ItemHealHP_Ret+0x7` row (759) and SE 152 / 152 / 152 / 228 / 102 follow at +8 (767 / 799 / 831 / 863 / 935), the print at 973. The engine's command start was exact (759) but its continue lead 9 (a MoveEnd continuation) made the chain +9 on both sides. Rule: `itemHealAfterHitAllLoop` -> lead `9 - HELD_ITEM_AFTER_HIT_ALL_LEAD_DELTA (9)` = 0 (Scene ON). Labs before -> after: eqsb-on mass 45 -> 0, eqsb-f-on 45 -> 0 (SE 12/12 exact, print exact), controls unchanged. Pin `tests/hyp1ShellBellHitAll.test.ts` (both sides, chain exactly on the ROM rows; fails without the rule: `[9, 9, 9, 9, 9]`).

**Numbers (ON).** T2V 1632 -> **1558** (exact 2018 -> 2020, offset 786 -> 784; s7770 d54 and its later windows; a corpus before hyp1: T2V 1696). Unchanged: T2 1565, T2X 817, T2Y 746, T2Z 931, T2W 2017, T2U 549, T2T 589; T2V OFF 257 (unchanged). Held-out T2S scored once as a check, windows not read: ON 1,760 / OFF 271 (both equal to the base). Census 0..199, both scenes: eventsDigest + error identical 200/200 and 0 type-sequence changes against `81d098cff` and against fold-c; against fold-c only 9 ON battles changed commands (Earthquake + Shell Bell general-animation 223 -> 214 in seeds 16 / 26 / 39 / 119 / 171 / 182; Sing + Chesto status 26 -> 32 in seeds 30 / 60), 0 OFF. Tests: the 94 files that mention held-item / ItemHealHP / Shell Bell / Earthquake / Magnitude / hit-all plus `randomRoundSoak*` and `lbrd` pass; `npm run typecheck` and `npm run test:gate` (361 files, 2,851 tests) green. `iu120Rows`, `moveAnimSounds` and `battleSoundTable` are not touched.

**Not a rule.** (1) The first version of (b) also subtracted the 9 from the Scene OFF hold: the OFF print first glyph went +11 -> +1 but its hp bar and the turn end (exact before) went -9 and T2V OFF 257 -> 284 (s7770 only), so the OFF hold is left alone. (2) The ROM's Shell Bell print in OFF is a message row 10 later than the engine's command start (ROM 420 vs ENG 430 start, hp bar and turn end exact): needs the hold moved from the bar to the start together. (3) CHARM / gen:148, White Herb / gen:152, Confuse Ray's window, Dream Eater / Lovely Kiss, labs built on Tackle / Scratch / Pound, the fsm1 press-phase flips: not touched.

**Left.** (1) The +1 residual on the Chesto chain (player first) and Lum's +1 / -1 (cbr1 Left (2)); the first-mover side asymmetry (D4). (2) OFF: Chesto hit SE +2 and Lum -10 after Hypnosis / Sleep Powder, and the Shell Bell print start (above). (3) T2V s7770 d53 / d57 (the other two windows of t2k18 lead 6) are not reproduced by a lab: only d54 is the Shell Bell shape. (4) The extra empty-box message row before a nested item chain shows as an `extra` print in labCompare (also in the controls; not scored).

## rst1 (side lane; Scene ON :8012 first, OFF :8014 checked): the "after Rest" window (Dig +17, Solar Beam +18), ISSUES #219

Base fold-c `f69873e8c`. Evidence (git-ignored): `.integration/evidence/rst1/` (lc1..lc9 labCompare runs, sc/sc2/sc3 scoreboards, cen/ census arms).

**Labs.** `tools/integration/rst1/makeLabs.py` (Snorlax x3 per side, repeated move slots, Belly Drum so the Rest user is damaged and the heal is deterministic): `rst1-pl-{dig,sb,rw,bs,ice}-s*-{on,off}` (player fast [Belly Drum, Rest], foe slow repeating the move) and `rst1-fo-{dig,sb,ice}-s{1,2}-{on,off}` (foe fast Rest, player slow [Surf, move]). `tools/integration/rst1/makeDigEqLabs.py`: `rst1-digeq-{se,n}-*` (lead 8, below).

**ROM rows.** Rest: `BattleScript_EffectRest` -> `BattleScript_PresentHealTarget` (heal print) -> `BattleScript_MoveEnd`; the next action's two-turn strike turn starts from that MoveEnd with the ordinary body lead; Rest is a modelled body (bdt1 `REST_HEAL_PRINT_TAIL_ROWS`), not a placeholder.

**Rule.** `previousActionBodyIsPlaceholder(..., restIsModelled)` in `battleResolutionPresentation.ts`: Scene ON, a two-turn move's strike turn directly after the player's Rest (`twoTurnSecondPrintLead` only) no longer takes the placeholder press lead. The charge-print path (`playerChargePrintAfterModelledAction`) keeps the base shape. OFF is unaffected by construction (the path is gated by `BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS`).

**Numbers.** Labs ON, mass before -> after: rst1-pl-dig-s1/s3 34 -> 0; rst1-pl-sb-s1/s2 36 -> 2 (residual SE 201 -1 and charge SE 140 -1, not this rule); rst1-pl-rw-s1 strike rows exact; pl-bs / pl-ice exact before and after; all OFF labs mass 0 before and after. Corpora ON mass base -> after: T2 1,539 -> 1,539, T2X 817, T2Y 746, T2Z 931, T2U 533, T2T 589 unchanged; T2W 2,017 -> 1,983 (2 windows of 17); T2V 1,654 -> 1,586 (4 windows of 17). Held out T2S ON 1,760 -> 1,760, OFF 271 -> 271 (check only). Census 0..199 both scenes: eventsDigest identical 200/200 vs 81d098cff; ON byte-identical vs f69873e8c. Pin: `tests/rst1RestThenChargeStrikeOn.test.ts` (4 tests, all fail without the change).

**Lead 8 (t2k18, Earthquake after a Dig strike -30): not reproduced, no rule.** `rst1-digeq-se-s1/s2` (foe fast bulky Snorlax Dig, player slow Steelix Earthquake: the strike is super effective) and `rst1-digeq-n-s1` (neutral): the Earthquake rows after the Dig strike are -1 (print `BattleScript_EffectEarthquake+0x2`, SE 234 `DoHitAllWithUndergroundBonus+0xc`), not -30; the Dig strike SE 141 is +1. The damage differs and `--match-damage` is NOSEED (0..800; the lab needs several rolls), so the later heal/faint prints (-16 / -19 se, -53 n) are not timing evidence. The corpus shape has something the lab lacks (T2W s5281 d2).

**Left.**
- fo-Rest + player Dig charge turn: mass 2 at base (rst1-fo-dig-s1-on, rst1-fo-sb-s1-on; charge print / sleeping turn -1..-2).
- Solar Beam first-body SE 201 -1 and charge SE 140 -1.
- ON heal print is -10 early in every ON shape (compensated by the +10 tail) and the Rest second print -6: unattributed.
- The foe's strike after a foe-Rest is not directly labbed (needs a damaged foe Rest user).
- Lead 8 above.

PAPERCUT: `--match-damage` returns NOSEED for any lab that needs more than one damage roll, so only deterministic setups (Belly Drum self-damage) can be damage-matched; there is no way to pin the ROM's rolls.
PAPERCUT: a corpus `score.sh` / `labCompare.sh` pass crosses the 600 s foreground limit, so corpora have to be scored one or two per call by hand.
PAPERCUT: the pin-test `labBackedStage` runs the lab's own seed, which differs from the matched engine seed, so a pin on a multi-roll lab can only cover rows that do not depend on damage.

## sws1 (ts worker, main tree; Scene ON :8012 first, OFF :8014 checked): the Substitute-swap tail by body class, Scene ON Substitute body SEs, ISSUES #219

Base `31e8414fc` (dlk1 merged). Evidence (git-ignored): `.integration/evidence/sws1/` (base / after / sub scoreboards, lab-* labCompare runs, cen2 census arms).

**Labs.** `tools/integration/sws1/makeLabs.py` -> `tools/battle-lab/sws1-jynx-{toxic-confuse,thunderwave,sing,sing-s1,sing-s2,sing-s3}-player-on` (a subbed JYNX attacker using the status move; Onix as the Toxic target because Snorlax's Immunity blocks it; Toxic needs ENGINE_RNG_SEED=0 to hit like the ROM). Not built on Tackle / Scratch / Pound.

**(a) ROM rows / rule.** A hit body runs `attackanimation; waitanimation; effectivenesssound`; a primary-status body (Sing / Thunder Wave / Toxic / Lovely Kiss) runs `attackanimation; waitanimation; setmoveeffect; seteffectprimary` and then `statusanimation`. The status animation's SE is +1 in all three status labs (Toxic, Thunder Wave, Sing x4 seeds) and in 7 of 7 T2W s2440 Lovely Kiss windows, so the swap composite tail is 4 rows for the status bodies (`SUBSTITUTE_SWAP_STATUS_TAIL_IDS` = 47 / 86 / 92 / 142 in `liveSubstituteSwap.ts`, read in `liveMoveUniversalRows`), 5 for every hit body. Commit `93155697d`. Pins: `tests/sws1StatusTail.test.ts`; iu120 / land97 / attdoll pins re-read (Toxic composite 338 -> 337).
Not fitted: Dream Eater (the player lab is -1, the corpus's opponent side is +1 in 8 of 12 windows: opposite sign, a species body-length difference, not a tail), Confuse Ray (window 268 / 269, pml1; tail 4 would worsen its lab).

**(b) ROM rows / rule.** `Move_SUBSTITUTE` = `playsewithpan SE_M_ATTRACT` + `AnimTask_MonToSubstitute` (SE 226 on script row 0, SE 125 on rows 41 and 66). Scene ON's SEs were -1 in dlk1-jynx-bodies-player-on, jyx1-jynx-doll-player-on, the sws1 labs and 15 T2W s2440 rows: the hcr2c tick lead min(u - 2, 2) = 2 where the ROM needs 1 (the sbm1 "SE 201 residual" noted in `tests/mvs1CalledMoveSounds.test.ts`). Rule: in `emitMoveAnimSounds`, Scene ON (hitMarker NO_ANIMATIONS clear) Substitute's script clock start is +1 (`SUBSTITUTE_SCENE_ON_SOUND_LATE_ROWS`); Scene OFF's mvs1 start is exact and untouched. (A negative `HEAL_BODY_SOUND_EXTRA_LEAD` entry is not possible: a negative tick lead drops the sounds.) Commit `2214f7573`. Pin: the mvs1 ON rows 9 / 50 / 75 and the ROM-lab offsets [0, 41, 66] (the tests fail without the change).

**Numbers.** ON mass (exact), base -> final: T2W 1,355 (3,228) -> 1,326 (3,257) (a: -14, b: -15); T2V 1,420 (2,046) -> 1,417 (2,049); T2 1,531, T2X 817, T2Y 736, T2Z 905, T2U 515, T2T 573 unchanged; aligned seeds 25 (T2) / 12. Labs ON: the Substitute SEs +0 in both dlk1 / jyx1 labs; the status animation exact in the sws1 labs (Toxic's own +7 stays, below). T2W / T2V OFF identical before / after (b is ON-only by its guard). Census 0..199 both scenes eventsDigest + error identical vs `81d098cff` (200 / 200). Held-out T2S ON 1,750 (the dlk1 note's base 1,750; totals only, windows not read). Tests: mvs1 / aud260 / lbrd / fam1 / soak / swap / sbm1 / sub157 files green, `battleSoundTable.ts --check` current, typecheck green, `npm run test:gate` green.

**Left.**
- Dream Eater swap tail (opposite signs, see above); Confuse Ray's window (268 / 269).
- Toxic's own status SE +7 after the rule (a window / STA5 tail issue; lab sws1-jynx-toxic-confuse-player-on).
- t2k18 lead 5 (status animation after a faint chain, T2T s8651 d8, about -90 ON): not started, time.

PAPERCUT: `labCompare.sh` run without `ENGINE_RNG_SEED` (or with `--match-damage` returning NOSEED) silently yields an engine log with 3 of 22 SEs (a different battle), indistinguishable from a real regression at first glance; it prints no seed warning.
PAPERCUT: a negative `usedMoveBodySoundLeadOf` result drops the sounds instead of delaying them, so "one row late" fixes must move the script-clock start, not the tick lead.

## rhp1 (side lane; Scene ON :8012 first, OFF :8014 checked): Rest's second print and heal print on the ROM rows, ISSUES #219

Base fold-d `347e40be0`. Evidence (git-ignored): `.integration/evidence/rhp1/` (b0 base labs, e2 after, o0/o1 other Rest labs base/after, f0/f1 OFF labs, s0/s1 corpus scoreboards base/after, cen/ census digests).

**ROM rows (rst1-pl-dig-s1-on, labCompare PRINTS / ROM probe).** `BattleScript_EffectRest+0x2` attackstring print first glyph 1164; the status write 1181; `printfromtable` (+0x1f, "slept and became healthy") first glyph 1219 = status + 38 (Scene OFF's `print - used + 1` pause; the ON path read `sceneOnStatusFrames` -> null -> the generic 32); waitmessage then `updatestatusicon` 1304; `attackanimation` 1308, A (gAnimScriptActive) 1311..1420, SE 197 1312; `healthbarupdate` 1423, `datahpupdate` 1424; `PresentHealTarget+0x12` heal print first glyph 1545 = datahpupdate + 121 (hp delta 117). Base engine: second print 1213 (-6), status-icon 1298, hp 1414 (-10), heal print 1535 (-10); the body SE sat on the ROM row only because `REST_SOUND_LEAD_ROWS = -2` cancelled the 6-row early print, and the heal print's -10 was hidden by `REST_HEAL_PRINT_TAIL_ROWS = 10` (the strike after it was exact).

**Rule.** (1) `battleResolutionPresentation.ts` status branch: a `B_SCR_OP_TRYSETREST` status write takes the Scene OFF pause (`sceneOffStatusFrames` with the pause opener) in both scenes: 38 rows, second print 1219. (2) `battleResolutionPresentationRender.ts` `LIVE_MOVE_LEADLESS_TAIL_ROWS` 156 -> 4: the restore-HP body holds so the `hp` command starts on the ROM `datahpupdate` row (1424), as the Soft Boiled / Recover tails do (hie5 / rcv1). (3) `REST_SOUND_LEAD_ROWS` -2 -> +4: with the print on its row the body's script lead is 3 (A0 - R - 3) and the pmc1 formula 7 - L = +4 puts SE 197 on 1312. (4) `REST_HEAL_PRINT_TAIL_ROWS = 10` and its `PresentHealTarget` hold removed: the heal print follows the hp command by its ordinary 121 rows, and the strike turn stays exact without the compensation. Mirror: `tests/helpers/iu120Rows.ts` `[156, 4]`.

**Numbers.** Labs ON (labCompare PRINTS exact / offset, mass), base -> after: rst1-pl-dig-s1 5/2 mass 16 -> 7/0 mass 0; rst1-fo-ice-s1 5/2 mass 16 -> 7/0 mass 0; rst1-fo-dig-s1 mass 19 -> 3; rst1-pl-sb-s1 mass 241 -> 225 and pl-rw-s1 191 -> 175 (the rest is the damage-differs tail); rst1-pl-ice-s1 16 -> 4; bdt1-rest-player-on 5/2 mass 16 -> 7/0 mass 0; bdt1-rest3-player-on mass 19 -> 3; fpr1-rest-leftovers-on mass 18 -> 2; ofp1-rest-opponent-on 91 -> 75; ofp1-rest-player-on, pau3-rest-on, tnm1-rest-chesto-* unchanged. SE SUMMARY identical to base in every lab. Scene OFF (rst1-*-off, bdt1-rest3-player-off, ofp1-rest-*-off, pau3-rest-off, fpr1-rest-leftovers-off): PRINTS / SUMMARY byte-identical to base; the OFF Rest rows 1164 / 1219 / heal print are exact (rst1-pl-dig-s1-off). Corpora ON / OFF mass, base == after (the scoreboards are byte-identical: they score SEs, and every Rest SE already sat on its row): T2 1,531 / 233, T2X 817 / 262, T2Y 736 / 124, T2Z 905 / 151, T2W 1,983 / 158, T2V 1,422 / 243, T2U 515 / 169, T2T 573 / 114; held out T2S 1,750 / 271 base == after (check only, windows not read). Census 0..199 both scenes: eventsDigest identical 200/200 vs 81d098cff, no error. Pins: `tests/rhp1RestPrints.test.ts` (message starts 1219 / 1545, status-icon 1304, hp 1424, SE 197 1312; fails on base 1213 / 1535 / 1298 / 1414), `tests/off121StatusCommand.test.ts` and `tests/sa125StatusAnimationCommand.test.ts` re-pinned (Rest status 32 -> 38, ROM 1181 -> 1219). The 214 tests importing the changed files plus `randomRoundSoak*` and `lbrd` pass after those two re-pins; `npm run typecheck` clean.

**Left.**
- The corpus scoreboards do not read prints, so the +10 / -6 removal is proven on labs only; no corpus row moved.
- pl-ice heal print +2 and fo-dig strike -1 (engine / ROM damage roll mismatch, not timing); pl-sb SE 201 -1 and charge SE 140 -1; pl-bs mass (Belly Drum setup, pre-existing); OFF pl-dig / pl-sb / pl-rw mass 142..152 is the same damage-differs tail and the Belly Drum rows, identical to base.
- Not done (time): fo-Rest -> player's charge-turn mass 2 (rst1-fo-dig-s1-on / rst1-fo-sb-s1-on) and the foe's strike after a foe Rest (unlabbed).
- The task's closing line asks for `npm test` / `npm run build`; the lane rules forbid both (only `npm run test:gate` once), so they were not run.

PAPERCUT: `labCompare.sh --reuse-rom --rom-from DIR` made the base-vs-after loop engine-only (swap the two src files with `git checkout <base> -- file`, re-run, `git checkout HEAD -- file`); a documented "compare against a base tree-ish" flag would replace that hand swap.
PAPERCUT: `score.sh` totals are SE-only, so a print-timing change shows no corpus movement; there is no corpus-level print scoreboard to prove "no print got worse" beyond labs.
PAPERCUT: a foreground `/tmp` script that loops several `score.sh` calls crosses the 600 s limit and is silently moved to the background mid-swap of source files; a per-call cap in `score.sh` (or a documented 5-run limit) would avoid it.

## ofr1 (integration lane; Scene OFF :8014 first for (a) / (b), Scene ON :8012 for (c)): three presentation rules from hyp1 / rsx1's Left lists

Base fold-d `d75772cea`. Evidence `.integration/evidence/ofr1/` (`a0` / `a1` Chesto / Lum labs, `b0` Shell Bell labs, `c0` Explosion / Self-Destruct labs, `s-*` corpus scores; base scores re-run from a detached worktree of `d75772cea`). Tool `tools/integration/ofr1Rerun.sh` (engine-only lab re-run against kept ROM captures with the per-lab `.engseed`). Tests `tests/ofr1ChestoAfterSleepOff.test.ts`, `tests/ofr1ShellBellHitAllOff.test.ts`, `tests/ofr1AttackerFaintedPrint.test.ts`. All three are presentation timing only: no gameplay, RNG or kernel-event change.

**(a) LANDED `6eede7667` (Chesto) + `3290e1a8c` (Lum): Scene OFF Chesto / Lum cure after a primary sleep move.** Labs `hyp1-{spw,hyp}-{chesto,lum}[-f]-off` (Sleep Powder / Hypnosis, both mover orders, 8 labs; the engine seed is found separately: Sleep Powder 1, Hypnosis 2 player-first / 10 foe-first). ROM rows: `MoveEffectSleep -> UpdateEffectStatusIconRet -> BerryCureSlpRet+0x0` -> `Pausex20` -> `+0x7` -> `+0xa` (print, glyph +1). The engine's OFF held-item hold ran 2 rows long, so the cure print, the status icon and the next action's print and hit SE 13 were all +2 (Chesto print ROM 236 / 232, next hit SE ROM 433 / 429 player-first and 425 / 421 foe-first; engine 435 / 431 / 427 / 423). Rule: `BERRY_CURE_AFTER_SLEEP_OFF_PAUSE_EARLY_ROWS` = 2 on the held-item hold when `berryCureAfterSleepIconExecutions` matches (Scene OFF only). Lum (`BerryCureChosenStatusRet`) after the same hold fix still left the next action -10: the icon lasted 1 row (ROM `UpdateEffectStatusIconRet` -> next print 12 rows), so the icon takes `BERRY_CURE_SLP_ICON_FRAMES` and the print one extra hold row. All 8 labs: next hit SE exact (ROM 433 / 425 / 429 / 421 Chesto, 431 / 423 / 427 / 419 Lum). Sing is not labbed; it takes the same events-based gate.

**(b) LANDED `a2d510667`: Scene OFF Shell Bell print in the hit-all loop.** Labs `hyp1-eqsb-{,f-,none-,none-f-}off` (engine seeds 11 / 2 / 11 / 2): ROM `DoHitAllWithUndergroundBonus+0x20` -> `ItemHealHP_Ret+0x0` 384 -> `Pausex20` 385 -> `+0x7` 418 -> `+0xa` print 419 (glyph 420) -> bar `+0x18` 539 -> turn end 551; the engine's message command began at 430 (f: 431) with the bar (539 / 544) and the turn end exact, so the 10 rows moved from the item hold (45 -> 35) to the message's `holdFrames` (64 -> 74) only on this path (`itemHealAfterHitAllLoop`, the nested heal outside a DoMultiHit / TripleKick loop, which keeps its own `multiHitLoopOffNestedBox` hold: the mhe1 / oxr1 / mhc1 OFF labs are not touched). Message start now ROM-exact in both bell labs, bar and turn end unchanged (the hyp1 first try that shortened the hold without moving it into the message put T2V OFF 257 -> 284; this version leaves it at 243 and engine / sound captures of T2V s7770 byte-identical to base).

**(c) LANDED `ef3c42ba6`: Scene ON Explosion / Self-Destruct attacker's own "fainted!" print.** Labs `rsx1-{ex,sd}-{player,foe}-on`, all four agree: ROM `FaintAttacker+0x7` ex0 613 (sd 533) -> `+0xc` printstring row 615 (535) -> first glyph 616 (536); the engine's faint command ended on the `+0x7` ex0 row (cry SE 16 exact at 599 / 519), so the print was 2 early (614 / 534). The target's FaintTarget chain's command already ends on its `+0xc` row. Rule: `ATTACKER_FAINT_AFTER_TARGET_FAINT_PRINT_ROWS` = 2 on the faint command's `minimumFrames` (not its lead, so the cry stays put) when the cry before it is FaintAttacker and the message before the cry is the target's TARGETFAINTED, Scene ON only (the OFF print is unlabbed). labCompare PRINTS exact 3 / 3 in all four, SE 13 / 13 unchanged.

**Numbers.** Aligned seeds T2 25 / 24, others 12. Scene OFF mass base -> after: T2W 158 -> **150** (a); T2 233, T2X 262, T2Y 124, T2Z 151, T2V 243, T2U 169, T2T 114 unchanged. Scene ON, base == after on every corpus: T2 1,531, T2X 817, T2Y 736, T2Z 905, T2W 2,017, T2V 1,490, T2U 515, T2T 573 (the three rules move prints and held-item holds, which the sound score does not read, except (a)'s next-action SE in OFF). Held-out T2S scored once as a check, windows not read: ON 1,750 / OFF 271, base == after. Census seeds 0..199, both scenes vs `81d098cff`: eventsDigest + error identical 200/200 (ON and OFF). Tests: every tests/ importer of `battleResolutionPresentation.ts` + `randomRoundSoak*` + `lbrd` (262 files) pass with no re-pin; `npm run typecheck` clean; `npm run test:gate` at the end.

**Left.**
- (a) Sing's OFF chain is not labbed. The OFF Lum cure's next-action SE moved with the Chesto chain; the +1 residuals of hyp1's Left (1) are untouched.
- (b) The engine's empty-box message (`STRINGID_EMPTYSTRING3`, the hit-all loop's box, min 5) sits at 378 where the ROM's `DoHitAllWithUndergroundBonus+0x38` print is at 391 in the no-bell control (-13) and after the bell (549) in the bell labs. It is silent and the bar and turn end are exact, so the labCompare PRINTS mass stays (161 -> 171 on the mis-pairing; the real rows are exact above).
- (c) Scene OFF attacker "fainted!" print is unlabbed (the OFF cry has its own +2, rsx1); the following command after the print (switch prompt) was not separately measured.

## t2k19 (side lane, measurement only; no `src/` or `tests/` change): nine-corpus rescore on fold-e f0667c8c0, eight-tuning-corpus re-rank, ROM-probed source leads

Base fold-e `f0667c8c0`. Both oracles were running (Scene ON :8012, OFF :8014); none was started or stopped. All 18 cells (nine corpora x two scenes) were scored with `tools/integration/t2k19/run.sh` (a copy of the t2k18 runners, two ROM jobs at a time under `nice -n 10`). Evidence is under `.integration/evidence/t2k19/` (git-ignored). T2S is in the totals only; its windows were never read or used as leads. Missing and extra are 0 in all 18 cells.

### Totals (exact / offset / missing / extra / mass; seeds aligned; t2k18 and 81d098cff mass alongside)

| corpus (seeds) | scene | exact | offset | missing | extra | mass | matched | mass/matched | 81d098cff mass | t2k18 mass | d mass vs t2k18 |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| T2 (25 / 24) | ON | 4,752 | 1,125 | 0 | 0 | 1,531 | 5,877 | 0.26 | 1,590 | 1,565 | -34 |
| T2 (25 / 24) | OFF | 976 | 157 | 0 | 0 | 233 | 1,133 | 0.21 | 250 | 233 | +0 |
| T2X (12) | ON | 2,142 | 549 | 0 | 0 | 817 | 2,691 | 0.30 | 935 | 817 | +0 |
| T2X (12) | OFF | 397 | 109 | 0 | 0 | 262 | 506 | 0.52 | 290 | 262 | +0 |
| T2Y (12) | ON | 2,106 | 468 | 0 | 0 | 736 | 2,574 | 0.29 | 744 | 746 | -10 |
| T2Y (12) | OFF | 392 | 70 | 0 | 0 | 124 | 462 | 0.27 | 143 | 138 | -14 |
| T2Z (12) | ON | 2,458 | 560 | 0 | 0 | 905 | 3,018 | 0.30 | 1,007 | 931 | -26 |
| T2Z (12) | OFF | 478 | 74 | 0 | 0 | 151 | 552 | 0.27 | 168 | 165 | -14 |
| T2W (12) | ON | 3,228 | 964 | 0 | 0 | 1,355 | 4,192 | 0.32 | 2,017 | 2,017 | -662 |
| T2W (12) | OFF | 520 | 109 | 0 | 0 | 158 | 629 | 0.25 | 157 | 158 | +0 |
| T2V (12) | ON | 2,046 | 758 | 0 | 0 | 1,420 | 2,804 | 0.51 | 1,792 | 1,696 | -276 |
| T2V (12) | OFF | 447 | 95 | 0 | 0 | 243 | 542 | 0.45 | 275 | 257 | -14 |
| T2U (12) | ON | 1,537 | 299 | 0 | 0 | 515 | 1,836 | 0.28 | 541 | 533 | -18 |
| T2U (12) | OFF | 358 | 65 | 0 | 0 | 169 | 423 | 0.40 | 199 | 183 | -14 |
| T2T (12) | ON | 1,883 | 350 | 0 | 0 | 573 | 2,233 | 0.26 | 587 | 589 | -16 |
| T2T (12) | OFF | 442 | 62 | 0 | 0 | 114 | 504 | 0.23 | 117 | 114 | +0 |
| T2S (12) | ON | 2,174 | 796 | 0 | 0 | 1,750 | 2,970 | 0.59 | 1,815 | 1,760 | -10 |
| T2S (12) | OFF | 412 | 117 | 0 | 0 | 271 | 529 | 0.51 | 285 | 271 | +0 |
| **8 tuning corpora (no T2S)** | ON | 20,152 | 5,073 | 0 | 0 | 7,852 | 25,225 | 0.31 | 9,213 | 8,894 | -1042 |
| **8 tuning corpora (no T2S)** | OFF | 4,010 | 741 | 0 | 0 | 1,454 | 4,751 | 0.31 | 1,599 | 1,510 | -56 |

The big t2k18 windows are gone (T2W ON 2,017 -> 1,355, T2V ON 1,696 -> 1,420). OFF is nearly flat (8 tuning corpora 1,510 -> 1,454). What is left is a tail of small constants (2-6 rows) on repeated mechanisms plus a few single-seed windows.

### Ranking method

Windows were classified with the t2k10 chain (`classes.py`, `detail.py`, `permove.py`, `repeats.py`, `bigwin.py`, `big3.py`, `permoveAgg.py`, `cross.py`) over the eight tuning corpora only (T2T tunable, T2S not). New `tools/integration/t2k19/wins.py DIR SCENE CAUSE-SUBSTR [MV-SUBSTR]` lists the windows of one cause (corpus, seed, decision, step, prev, rows, mass, move). Excluded as the task listed: fsm1 press-phase flips, CHARM / gen:148, White Herb / gen:152, Rollout / Ice Ball bodies, Confuse Ray's window, D4 / VBlank phase (|step| <= 2 signatures), single-seed opposite-sign constants, Tackle / Scratch / Pound labs without body adapters, the Dig-after-Rest window, Growl per-species cry rounding, the sws1 / ofr1 items, and the rsx1 (b) / eqd1 / rst1 lead 8 negatives. Rows are sorted by measured window mass, not by count (the pml1 lesson: a per-move constant trades windows when signs are mixed). Each top item was probed with `t2k4/probe.sh` (ROM rows against engine cmdtrace, long SPAN where the default -40:700 cut the window) and, where a lab exists, `labCompare.sh` reproduced the sign.

### Ranked leads (expected delta = removed window mass if the whole group lands exactly)

1. **Double-Edge recoil double KO, both scenes.** The target's `FaintTarget` SE 16 after the attacker's `FaintAttacker` is 5 rows early (ON -5 x3: T2W s4083 d35, T2T s129 d3, T2T s2882 d11; OFF -5 / -5 / -4). Probe T2T s129 d3: attacker faint exact (ON 952/952, OFF 571/571); target SE 16 ON 1067 vs ROM 1072, OFF 675 vs 680; engine faint cmd 1000 vs ROM `FaintTarget+0x0` 1005, with `RecoilEnd` between the two. Site: `faintScriptPreCryFrames` (`src/engine/battleResolutionPresentation.ts:811`): add 5 pre-cry rows for a target faint that follows a `FaintAttacker` in the same action (the inverse of rsx1's `attackerFaintAfterTargetFaint`). Expected ON -30, OFF -29. Lab: Double-Edge labs exist (`aud242b/e-doubleedge-player-on`, `hcr1b/hcr2-doubleedge-*`) but none is a double KO; one must be built.
2. **Confusion self-hit KO faint cry, ON only.** SE 16 +4 / +5 in six windows (T2 s6 d15 +5, T2 s165 d15 +5, T2Y s9709 d4 +5 (462/457), T2W s3762 d28 +5 (453/448), T2W s5281 d29 +4, T2V s2746 d16 +4). ROM `BattleScript_FaintAttacker+0x0` to SE 16 is a constant 67; the engine faint cmd is 7 rows early with lead 70. OFF is exact (T2 s165 OFF 306/307). The one exception is T2U s1403 d6 -3 (735/738), so check that sign before landing. Site: `faintScriptPreCryFrames` (:811) / the `FAINT_SCRIPT_LEAD_FRAMES` use at :9004 for the Scene ON self-confusion hit anchor (selfConfusion timing :139, :2009, `selfConfusionHitPrinted` :1453). Expected ON about -55 (mass ~56, 4 corpora). Lab: stc1 / fpl1 / ssm1 labs cover the hit; a self-hit KO lab is not known.
3. **Flatter (mv260), ON.** SE 223 +3, first SE 229 +3, second SE 229 exact (so a whole-body lead cannot fix it). Windows: T2V s2174 d6 / d7 / d13 +3, d18 / d19 +4; T2T s8651 d3 / d7 +3. Mass 64-78, 2 corpora. Reproduced exactly on lab `aud242b-flatter-player-on` (ROM 64 / 122 / 132 vs ENG 67 / 125 / 132; `aud242p-flatter-player-on` is the same shape). Site: the per-SE frames of move 260 in `src/data/gen/anim-sound-timing.json` (move rows) and the status body tail `STA5_STATUS_BODY_TAIL_ROWS` (:3621). Expected ON about -50.
4. **Steel Wing (mv211) second SE 120 -2, ON.** 19 windows, 6 corpora, mass ~38. Reproduced on `aud242b-steelwing-player-on` (ROM 102 vs ENG 100). Site: the Steel Wing / MetallicShine sound path (`src/engine/liveMoveAnimation.ts` ~:4775, `src/animation/steelWing.ts`, the move-211 row of `anim-sound-timing.json`). Expected ON about -30 to -38.
5. **Intimidate send-in stat-down SE.** ON +4 (T2 s1914 d11, s8108 d30; T2X s4037 d1; T2Z s8986 d12; T2T s3345 d4; T2W s2324 d13 +6), OFF +3 x3 with one contrary T2 -4. The engine `stat` row is exact, the `stats-change` cmd +3, the SE +4 ON / +3 OFF; ROM stat to SE is 4 rows, the engine 7. Reproduced on `pau5-switch-intimidate-on` (SE 245 ROM 531 / ENG 535); `pau5-{faint,opp}-intimidate-{on,off}` are the sibling shapes. Site: the Intimidate loop stat rows (~:6292) and `ENTRY_SCRIPT_TRAILING_ROWS` (:10452). Expected ON about -26, OFF about -9 (mind the contrary OFF -4).
6. **T2T s8651 d8 post-faint poison tick (ON, single seed, own mass 90).** The poison SE 148 chain is ~15 rows early (ENG 784 vs ROM 799) and the next action carries -21 / -22 (SE 15 1212 vs 1234, SE 148 1384 vs 1405). Site: the post-faint tail (`LIVE_MOVE_SCRIPT_TAIL_TRAIL_ROWS`, `battleResolutionPresentationRender.ts` ~:1579). Expected ON about -90; lab shape unknown.
7. **T2Z s1564 d1 Endeavor + Screech (ON, single seed).** Endeavor body SEs -3 and hit SE 13 -4; Screech SE 181 -7 (221 vs 232), SE 245 -11. About -80. No Endeavor lab is known.
8. **T2V s2746 d0 Giga Drain first SE 180 +6 (ON, mass 66, single).** The other SEs are exact; the other Giga Drain windows are mixed (+2 x4, +5, -1 / -2), so a move-wide constant trades. Site: the body lead (`usedMoveBodySoundLeadOf` :9873, `MOVE_BODY_SOUND_CLOCK_LEAD` = 7 :9717, `SHAPE_A_BODY_SOUND_LATE_ROWS` :9719) or the move-202 first-SE frame. Labs: `aud242e-gigadrain-player-on`, `fcl1-gigadrain-*`. Expected -66 with a trade risk.

### Rejected / not leads

- OFF hit SE 13 after a Baton Pass / switch-in cry -8 (T2V s7770 d59 Body Slam; s192 d13 Ice Ball -4; s4941 d12 Fire Spin and Rollout are excluded): single seeds.
- OFF Dig hit SE 14 +1 x4-5 and switch-in cry SE 15 -1 x25 (rows 2, mass 2 each): D4-like phase noise.
- T2W s5281 d2 Earthquake -30: single seed.
- Surf, Shadow Ball / Faint Attack hit SE 13 +1 (rsx1 (b) negative), Struggle, Double Team, party summary after a faint (fsm1), gen:152, Rollout / Ice Ball / Fire Spin, Confuse Ray: excluded or measured negative.

### Tools and verification

- New `tools/integration/t2k19/`: `run.sh`, `queue.sh`, `anq.sh`, `totals.py` (adds the t2k18 mass and delta columns), `rank.py`, `permv.py` (copies of t2k18 with the step name changed), and `wins.py` (window lister for one cause over the eight tuning corpora; covers only the tuning corpora).
- `git diff f0667c8c0 -- src tests` is empty. No `test:gate` / build / census was run (measurement only).

PAPERCUT: every measurement step copies `tools/integration/t2kNN/` and `sed`s the step name; a `STEP=` parameter on one shared runner would remove the copy-paste (and the hard-coded previous-step mass dictionary in `totals.py`).
PAPERCUT: `t2k4/probe.sh` defaults to SPAN -40:700 and cuts late windows ("late window cut off; rerun with SPAN -40:1600/2500"); the default should follow the decision's last row.
PAPERCUT: the t2k10 window dict uses key `d` while neighbouring tools print `dec`; `wins.py` first printed `dNone` until the key was fixed.
PAPERCUT: a fresh worktree has no `.integration/`; the runners fail on the first write instead of creating it.

## fcr1 (ts lane, main tree; Scene ON :8012 first, OFF :8014 checked): faint-cry timing after a recoil KO and after a confusion self-hit KO, t2k19 leads 1 and 2, ISSUES #219

Base `f611932f8`. Commits: `98ab5e32d` (lead 1), `ffe1bc77a` (lead 2). Evidence in `.integration/evidence/fcr1/`; labs from `tools/integration/fcr1/makeLabs.py` (Shedinja, species 303, HP 1, as the one-HP mon; filler move Harden 106, because Splash has no engine body adapter and shifts the engine timeline about 92 rows), scored with `tools/integration/fcr1/run.sh`.

### (b) Double-Edge / Take Down recoil KO: the target's FaintTarget cry starts 5 rows later (both scenes)

- Labs `fcr1-{de,td}-{plr,foe}-{on,off}` (Shedinja attacker, level-5 Rattata target). ROM SE 16 (attacker / target): de-plr-on 521 / 635, de-foe-on 529 / 675, de-plr-off 411 / 555, de-foe-off 419 / 555, td-plr-on 476 / 595, td-foe-on 484 / 595, td-plr-off 409 / 515, td-foe-off 417 / 555. All exact after the change.
- Rule: after the attacker's "fainted!" button print (`BattleScript_FaintAttacker`), the target's `BattleScript_FaintTarget` cry is 2 rows later (the printstring controller pick-up; `TARGET_FAINT_AFTER_ATTACKER_FAINT_PICKUP_ROWS`). rsx1's Explosion rule (attacker cry after the target's print) is untouched and `tests/rsx1AttackerFaintCry.test.ts` stays green.
- Pin: `tests/fcr1TargetFaintAfterRecoil.test.ts` (fails without the change).
- Nine-corpus ON mass: T2Y 736 -> 728, T2W 1326 -> 1316, T2U 515 -> 507, T2T 573 -> 553; OFF: T2Y 124 -> 116, T2W 150 -> 140, T2U 169 -> 161, T2T 114 -> 94. T2 / T2X / T2Z / T2V unchanged.

### (a) Scene ON confusion self-hit KO: the faint SE after `BattleScript_FaintAttacker` is lag 2, not the full controller lag

- Labs `fcr1-conf-{foe-s2,plr-s5}-on` (a confused Shedinja hits itself to 0; engine `ENGINE_RNG_SEED=3`, the lab RNG is its own). ROM: self-hit SE 13 -> SE 16 is 161 rows in both labs (foe-s2 1224 -> 1385, plr-s5 1220 -> 1381). Before: engine SE 16 +5 in both. After: exact in both.
- Cause: `faintControllerLag` carries `SCENE_ON_LAG` (7) for the hit chain's hit-animation -> hp rows the engine presents short; the self-hit chain is only 3 rows short, so the faint command is only 3 rows early and the SE was 5 late. Rule: when the last hp-change before the faint came from `BattleScript_DoSelfConfusionDmg`, the cry and SE use lag 2 (`SELF_CONFUSION_KO_FAINT_LAG_ROWS`; `followsSelfConfusionHit` in `src/engine/battleHitSounds.ts`, also in `faintSeOffsetRows`). Scene OFF has no lag, so it is unchanged (census OFF digests identical).
- T2U s1403 d6 (the brief's -3 exception): its faint SE moved 6392 -> 6394 engine frames (+2), -3 -> -1; the rule has the same sign on it as on the +4 / +5 windows' lag, since that window's old lag was below 2.
- Pin: `tests/fcr1SelfConfusionKoFaint.test.ts` (166 -> 161 without the change).
- Nine-corpus ON mass after (a), against the post-(b) base: T2 1531 -> 1511, T2X 817 -> 813, T2Y 728 -> 718, T2Z 905 -> 901, T2W 1316 -> 1296, T2V 1417 -> 1411, T2U 507 -> 499, T2T 553 -> 553. No corpus worse; 0 missing / 0 extra everywhere. Held-out T2S (check only): ON 1740, OFF 271.
- Census 0..199, both scenes, vs `81d098cff`: eventsDigest + error identical 200 / 200 ON and OFF.

### Left

- Around the self-hit KO, the print after the faint is -3 and later rows -1 in the labs; not fitted.
- OFF self-hit KO labs not probed: the rule is gated on Scene ON.
- Excluded as briefed: CHARM / gen:148, White Herb / gen:152, Confuse Ray, single-seed opposite-sign constants, Tackle / Scratch / Pound labs, fsm1 press-phase flips, Shadow Ball SE 13, Giga Drain.

PAPERCUT: `labCompare.sh --match-damage` fails ("different number of hits") for a self-hit lab whose engine run has a different hit count, so a seed has to be scanned by hand (`ENGINE_RNG_SEED`); a seed scan that matches on the first faint instead of the hp list would help.
PAPERCUT: a lab move with no engine body adapter (Splash, mv150) silently shifts the engine timeline about 92 rows against the ROM; labCompare should warn when a lab uses a move without an adapter.
PAPERCUT: `tools/integration/fcr1/run.sh` is another sed copy of a step runner (see the t2k19 PAPERCUT).

## fsw1 (side lane): Steel Wing's loop SE and Flatter's three SEs (t2k19 leads 4 and 3), Scene ON

Base fold-e `460376cbb`. Two commits, one per rule; evidence under `.integration/evidence/fsw1/` (`lab0` labs before, `lab1` / `lab2` labs after, `sc/` nine-corpus scoreboards).

### (a) Steel Wing / Metal Claw / Harden family: the loop SE's second play (`e08e3135b`)

- Lab `aud242b-steelwing-player-on` ON before: SE 120 ROM 72 / 102 vs ENG 72 / 100 (-2).
- ROM rows: `Move_STEEL_WING` is `loopsewithpan SE_M_HARDEN, SOUND_PAN_ATTACKER, 28, 2` and `metallic_shine permanent=FALSE` in the same script step. `Cmd_loopsewithpan` (battle_anim.c:1532-1545) creates `Task_LoopAndPlaySE`, which counts RunTasks iterations (:1547-1566), and `AnimTask_MetallicShine`'s creating step decompresses a tilemap, an image and a palette (VBlank overrun, battle_anim_dark.c:866-870). The loop's second play is therefore 28 + 2 = 30 wall frames after the first; the 2 other frames of `METALLIC_SHINE_LOAD_LAG` (4) reach only later iterations. aud242d documented this as the named `+2` residual (`extra` in `tests/aud242dMoveAnimSounds.test.ts`).
- Rule (source term, not a per-SE constant): `extract-anim-sound-timing.ts` marks every `loopsewithpan` created in the SAME step as a `metallic_shine` with `lateAfterFirst: 2` (`METALLIC_SHINE_SAME_STEP_LAG`); `animSoundOps.ts loopOffsets` adds it to every play after the first. Table delta: six variants (moves 106 Harden, 211 Steel Wing, 231 Iron Tail, 232 Metal Claw, 334 Iron Defense, 342 Poison Tail); nothing else changed.
- Labs after (ON): steelwing 6 exact / 1 offset (SE 120 now 72 / 102; the rest is the missing SE 239 / faint rows of the lab, unchanged), metalclaw (aud242b, bdt1) the same, aud242e-poisontail 11/11 exact, hcr2-harden-foe 3/3 exact, dig1-player-harden turn 0 second SE ROM 92 / ENG 92 exact (turn 1 is -2 on both SEs, the whole-body lead, not this rule).
- Pin: `tests/aud242dMoveAnimSounds.test.ts` loses the two `extra` entries (steelwing-player / metalclaw-player now exact; the test fails without the rule).

### (b) Flatter (mv260): the 38-confetti step and the body clock (this commit)

- Lab `aud242b-flatter-player-on` ON before: ROM SE 223 / 229 / 229 = 64 / 122 / 132, ENG 67 / 125 / 132. The gap between the two SE 229 rows is 10 in the ROM and 7 in the table: `Move_FLATTER` creates 38 `gFlatterConfettiSpriteTemplate` sprites in one step (nineteen `call CreateFlatterConfetti`) then `delay 5` and the second `SoundTask_PlaySE1WithPanning`; that step overruns VBlank 3 frames (measured on one step, the per-sprite split is unknown; compare `OVERHEAT_FLAME_STEP_LAG`). aud242p had recorded it as "undiagnosed".
- Rule: (1) the extractor adds `FLATTER_CONFETTI_STEP_LAG = 3` after the first confetti creation of a step (second SE 229 table frame 71 -> 74); (2) with the gap right, all three SEs sit 3 rows late of the body clock, so `SOUND_EXTRA_LAG_ROWS` (moveAnimSounds.ts, the pmc1 / psm1 map) gets `[260, -3]` (SE rows only; the stats-change SE 239 at 286 and the prints were already exact).
- Labs after (ON): `aud242b` / `aud242p` / `sta6m` flatter 16/16 exact, `mechanic-flatter-{opponent,player}`, `prep25-flatter-alt-{opponent,player}`, `sf-flatter-pin-{opponent,player}` 10/10 exact (both attacker sides).
- Pins re-pinned after reading Received: `tests/aud242cMoveAnimSounds.test.ts` flatter-player delta -3 -> 0 (Received 61:223:63 vs the ROM-shifted 64), `tests/aud242pMoveAnimSounds.test.ts` flatter deltas [-3, -3, 0] -> [0, 0, 0] (Received 64 / 122 / 132 = the ROM rows).

### Numbers (Scene ON, aligned seeds 25 for T2 and 12 for the others, missing / extra 0 in all)

| corpus | ON mass before (t2k19) | after | d |
|---|---:|---:|---:|
| T2 | 1,531 | 1,517 | -14 |
| T2X | 817 | 811 | -6 |
| T2Y | 736 | 736 | 0 |
| T2Z | 905 | 899 | -6 |
| T2W | 1,355 | 1,349 | -6 |
| T2V | 1,420 | 1,380 | -40 |
| T2U | 515 | 505 | -10 |
| T2T | 573 | 559 | -14 |
| 8 tuning | 7,852 | 7,756 | -96 |
| T2S (held out, total only) | 1,750 | 1,734 | -16 |

Exact rows rose (T2 4,752 -> 4,759, T2W 3,228 -> 3,231, T2U 1,537 -> 1,542, T2T 1,883 -> 1,888, T2S 2,174 -> 2,181). No corpus got worse. OFF is untouched by construction (the table feeds `emitMoveAnimSounds`, Scene ON); T2T OFF 114 and T2U OFF 169 rescored equal to t2k19. Census seeds 0..199 both scenes: eventsDigest + error identical 200/200 vs `81d098cff` (`/tmp/fsw1cen`, tree copies deleted).

### Verification

`battleSoundTable.ts --check` current; `tests/fam1*`, `aud242*`, `aud25x/26x`, `adp1Sounds`, `hit1`, `mvs1`, `snd3*`, `audioProbeFixtures`, `iu120RowsMirror` green (2,332 + 12 files); `randomRoundSoak*` + `lbrd` green (135); `npm run typecheck` clean. The iu120 rows mirror is untouched (no table schema change beyond the optional `lateAfterFirst`).

### Left

- Steel Wing / Metal Claw whole-body lead and the dig1 turn-1 Harden -2 (both SEs) are a separate body-clock question; Iron Defense / Iron Tail labs on the mechanic fixtures do not stage the animation at all (missing rows), so they were not usable as checks.
- The Flatter windows with +4 (T2V s2174 d18 / d19) were not re-listed after the change (no per-window pass); T2V's -40 is the likely landing.
- The confetti lag is one measured step (3 frames for 38 sprites); a second Flatter-like many-sprite step would need its own measurement.

PAPERCUT: `labCompare.sh` ROM-probes labs one at a time (about 40 s each with two ROM jobs); a 17-lab check is half an hour of wall time with no way to share ROM captures between worktrees except `--rom-from`.

## mix1: Scene OFF Explosion attacker print, Roar drag print, Sing cure chain

Base fold-e `ba2e972dd`. Evidence `.integration/evidence/mix1/` (git-ignored). Scene OFF first (:8014), nothing here touches ON.

**(a) LANDED: Scene OFF Explosion / Self-Destruct attacker print is exact; its forced party menu opens 2 rows later.** Labs: the OFF twins of `rsx1-{ex,sd}-{player,foe}-on` (`mix1-{ex,sd}-{player,foe}-t7-off`, 7-frame A grid; `mix1-ex-player-t2-off`, `mix1-ex-player-t2b-off`, `mix1-sd-foe-t2-off`, 2-frame grids; `mix1-pic7-t2-off`). All four agree: the attacker's "fainted!" first glyph is exact (labCompare PRINTS exact 3 / 3, no print change). The command after the print differs: the ROM chain is `FaintAttacker+0xc` -> `ExplosionLoop+0x38` -> GiveExp -> HandleFaintedMon -> `FaintedMonTryChoose+0x6`, which accepts the first party-menu press 2 rows later than the ordinary single-faint chain (ordinary -4, explosion -6 before the change, measured with fine A grids). Rule: `EXPLOSION_ATTACKER_FAINT_PARTY_ENTRY_LATE_ROWS` = 2, carried as `explosionAttackerFaint` on the STRINGID_ATTACKERFAINTED message when the print follows the target's faint and the hit marker is Scene OFF; `framesSinceFaintMessageDismiss` subtracts it, so the forced selector starts at elapsed -2 (fade-out start 586 in the four labs, `tests/mix1ExplosionAttackerFaintPartyEntry.test.ts`, which fails without the change). Labs before -> after (labCompare SUMMARY, `--ignore-ids ''`, mass): the 2-frame grid labs 322 -> 276 (first press row -6 -> -4, every later press shifts the same 2); the 7-frame grid labs 245 -> 245 (the 7-frame period swallows the 2 rows). What remains is the ordinary OFF -4 party-menu input readiness, not attributed and left alone.

**(b) NOT FIXED (measurement only): Roar / Whirlwind player-side "dragged out" print +1 in 10 of 12 OFF labs.** `rar1w-roar-*-player-off`: +1 in charizard, growlithe, houndour, ninetales, pidgey, steelix, vaporeon, wailmer, wailord, zangoose; exact in aron, jynx. In all 12 the SE / cry rows (`TrainerBattleForceOut+0x7` ex2) are exact. The engine's Roar move-animation start moves with the user's name length (183 for Aron / Jynx up to 188), and the engine prints at animation + 114. The ROM print (first glyph) is max(297, animation + 113): 297 at 183 (Aron, Jynx; the ROM `TrainerBattleForceOut+0x7` ex2 -> ex0 wait is 61 rows there against 60 elsewhere), then +113 for 185..188. That fits all 12 as "one row less above a floor", but the floor's owner (what makes ex0 wait one more row at 183) is not named in the script, so no rule landed.

**(c) CONFIRMED, no change: Sing's Chesto / Lum cure chain in OFF.** Labs `mix1-sing-{chesto,lum}[-f]-off` (Sleep Powder twins of `hyp1-spw-*`). With an engine seed whose Sing hits (seed 2 player-first, seed 10 for the `-f` labs; Sing is 55% and the lab's ROM hit), PRINTS exact 4 / 4 (all prints but the end `MoveEnd+0x9` one, which the engine does not print in the Sleep Powder twin either) and SE rows 1 / 1 exact in all four, as the Sleep Powder labs. Seeds where the engine's Sing misses give a mispair, not timing evidence.

**Numbers.** Scene OFF scoreboard mass base -> after, aligned seeds T2 24, others 12: T2 233 -> 233, T2X 262 -> 262, T2Y 124 -> 124, T2Z 151 -> 151, T2W 150 -> 150, T2V 243 -> 243, T2U 169 -> 169, T2T 114 -> 114 (scoreboards byte-identical: the sound score reads no party-menu press rows). Held-out T2S OFF scored once at the end: 412 exact / 117 offset, mass 271 (unchanged from the rsx1 section). ON not changed by construction (the change is gated on the OFF hit marker). Census seeds 0..199 both scenes: eventsDigest + error identical 200/200 vs `81d098cff` and vs `ba2e972dd` (commands vs `ba2e972dd`: 0 changed in both scenes). Tests: every tests/ importer of `battleResolutionPresentation.ts` / `factoryRoundBattleOrchestrator.ts` + `randomRoundSoak*` + `lbrd` (357 files) pass with no re-pin; `npm run typecheck` clean; `npm run test:gate` 361 files / 2851 tests pass; no table, animation script or `moveAnimSounds.ts` touched.

**Left.**
- (a) Scene ON Explosion party entry unmeasured; the ordinary OFF -4 first-press readiness (not attributable); the Explosion case where the target survives is unlabbed; the OFF next send-in command was measured only through the party-menu open.
- (b) The floor behind max(297, animation + 113) (above). If it is named, one row comes off the engine's drag print for names longer than 5 characters.
- (c) A Sing miss in OFF is not labbed; the four labs use seeds where Sing hits.

## itm1: opponent send-in Intimidate stat-down SE at ROM edge + 4 (t2k19 lead 5)

Base fold-f `3ede96384`. Scene ON :8012 first, OFF :8014 checked; neither oracle was started or stopped. Evidence `.integration/evidence/itm1/` (git-ignored).

**ROM rows.** `BattleScript_IntimidateActivatesLoop` (battle_scripts_1.s): `+0x24` statbuffchange (the stat write), `+0x35` setgraphicalstatchangevalues, `+0x36` playanimation (gAnimScriptActive rises = "A", the ROM probe row `+0x3d` ex1/ex2), `+0x3d` printstring, `+0x40` waitmessage. The stat-down SE 245 lands at A + 4 in both scenes. Opponent send-in windows (classified `cry:@switch-in`) are ON +4 / OFF +3; the player's forced replacement (`cry:@party-sendout`) is ON +1 and is a different shape.

**Cause.** The engine put the stat-down SE at generic `STATS_CHANGE_SE_AGE = 7` (Scene ON, with the tick lead) or 5 (Scene OFF, `STATS_CHANGE_SCENE_OFF_SECONDARY_AGE_SHIFT = 2`) of the `stats-change` command; the ROM has 4 rows from the stat write. The battle-start entry already used `ENTRY_STATS_CHANGE_SE_AGE = 3` (pau4 / snd3).

**Rule (LANDED, opponent only).** `applyMidBattleEntryScriptBlocks` and `applyDraggedOutEntryScriptLead` mark the `stats-change` command that follows an opponent (`battler === 1`) entry-script `stat` command with `entryScript: true`; `emitStatsChangeSounds` (moveAnimSounds.ts) then uses `ENTRY_STATS_CHANGE_SE_AGE` and no Scene OFF shift for it. The player's switch-in, forced replacement and faint-replacement stay on the generic age: marking them (first version) made T2 s4686 d1 worse (mass 1 -> 3, T2 ON net only -6), because the player-side corpus windows want age 7 while the player-side labs want the shift. Tier-1 pin: `tests/pau5SwitchInEntry.test.ts` "itm1: the opponent replacement's stats-change is the entry-script SE command; the player's send-ins keep the generic age" (fails without the change).

**Labs (SE rows, labCompare SUMMARY mass, before -> after).**
- `pau5-switch-intimidate-on` 4 -> 0 (exact 7 -> 8); `-off` 2 -> 0 (exact 3 -> 4). The lead-5 lab reproduces and now matches.
- `pau5-faint-intimidate-on` 1017 -> 1013 (6 SEs missing both before and after, a pre-existing gap); `-off` 2 -> 2.
- `pau5-opp-intimidate-on` 15 -> 19; `-off` 17 -> 19 (worse). The opp lab's engine block anchor is about 10 rows early (cry -10), so the lab was exact on the SE only by cancelling that offset; the corpus windows (which are anchored by the real cry) are the authority. Not a rule conflict, a lab anchor offset; left alone.
- PRINTS rows unchanged in all six (exact 3 / offset 1 / missing 1 etc., first glyph ROM 5 / ENG 4).

**Numbers (scoreboard mass, base -> after, aligned seeds T2 25 ON / 24 OFF, others 12).**
- ON: T2 1,517 -> 1,509; T2X 811 -> 807; T2Y 736 -> 736; T2Z 899 -> 895; T2W 1,320 -> 1,316; T2V 1,377 -> 1,377; T2U 505 -> 505; T2T 559 -> 555. Exact rows T2 4,759 -> 4,760.
- OFF: T2 233 -> 235 (the contrary window, T2 s1914, -4; within D4 noise, reported), T2X 262, T2Y 124, T2Z 151 -> 149, T2W 150, T2V 243, T2U 169, T2T 114 -> 112 (X/Y/W/V/U not changed). Supplied bases were used for the corpora not re-scored at base (T2W ~1,320 is approximate).
- Held-out T2S scored once at the end as a check only (windows never read): ON mass 1,734 (unchanged), OFF 271 (unchanged).
- Census seeds 0..199 both scenes: eventsDigest + error identical 200/200 vs `81d098cff` (`LSD194_CENSUS_JOBS=2`, tree copies deleted).

**Verification.** `battleSoundTable.ts --check` current; `tests/fam1*` 6 files / 286 tests green; every tests/ importer of `battleResolutionPresentation.ts` / `moveAnimSounds.ts` + `randomRoundSoak*` + `lbrd` (202 listed, 201 files / 1,931 tests) green, plus 230 of the 464 other transitively related files (2,157 tests) green; the remaining ~234 transitive files were not run (time cap), `npm run test:gate` 361 files / 2,851 tests green; no re-pin; scf117 `IntimidateActivatesLoop` PRINT_PATHS pin green; `npm run typecheck` clean. No table touched (iu120 mirror not applicable).

**Left.**
- Player-side Intimidate send-ins (switch / faint-replacement labs want the shift; the party-sendout corpus windows want generic age 7): a split that needs a per-window look at what differs in the ROM command start (A+0..A+4 variation), not a constant.
- `pau5-faint-intimidate-on` is missing 6 SEs (pre-existing); `pau5-opp-*` labs' engine block anchor is about 10 rows early, so their SE mass reads worse after the (corpus-correct) change.
- T2 s1914 OFF (-4) trades against the rule.

## pft1 -- LANDED by rec4 (01add00c4) (side lane): Endeavor / Screech and the faint -> poison tick chain (t2k19 leads 7 and 6), MEASUREMENT + RECIPE ONLY

Base master `ddf067cca` (frozen engine). **No src / tests change lands from this step**: `git diff ddf067cca -- src tests` is empty; the two rules are exported as patches in `tools/integration/pft1/` and are meant to land through the integration lane. Scene ON :8012 first, OFF :8014 checked; oracles neither started nor stopped. Evidence `.integration/evidence/pft1/` (git-ignored; corpora read from the main checkout's `.integration/evidence/`). Labs are generated by `tools/integration/pft1/makeLabs.py` (`tools/battle-lab/pft1-*.json`); scoring helpers `seedScore.sh` (per-seed ON/OFF scoreboard) and `corpusTotals.sh TAG CORPUS...` (whole-corpus totals, both scenes).

### Lead 7: T2Z s1564 d1 Endeavor / Screech (recipe `recipe-lead7.patch`)

- **Labs.** `pft1-endeavor-p-{on,off}` (player Rattata Endeavor then the opponent's Screech), `pft1-endeavor-o-{on,off}` (opponent Endeavor then Screech, the s1564 shape), `pft1-screech-p-{on,off}` (control, no Endeavor). Both Endeavor labs, Scene ON, before: offset 8 / mass 49 (the Endeavor hit chain and everything after it); the Screech control was already exact (its second-Screech differences are the engine's accuracy roll, not timing).
- **Cause / rule.** Endeavor (move 283) is a shape-A body (the lead sits in the command like the other single-hit bodies: BODY_LEAD_RULE shape-a). The patch adds `PFT1_SHAPE_A_MOVE_IDS = new Set([283])` to the shape-a spread in `battleResolutionPresentation.ts`.
- **Numbers.** Labs ON: exact 8 / mass 0 (both Endeavor labs); OFF exact before and after; Screech control unchanged. Corpus T2Z s1564 ON exact 271 -> 279, offset 77 -> 69, mass 145 -> 96 (-49), OFF unchanged (57 / 0 / 0). T2Y s8865 (the only other Endeavor seed in the tuning corpora) ON 29 / 5 / 12 and OFF 19 / 0 / 0 unchanged. T2S not examined for Endeavor.
- **Left in s1564 d1.** The player's Quick Attack hit SE is 4 / 5 rows late after the stat-down; the Rollout SE 162 volley (outside this step).

### Lead 6: T2T s8651 d8 post-faint poison tick chain (recipe `recipe-lead6.patch`)

- **Shape.** Faint (SE_FAINT 16) -> faint print -> forced send-in -> the attacker's poison (Poison Point) animation, SE 148 chain, then the next action. ROM rows (lab `pft1-synfaint-pp1-on`, seed 1, the opponent's Quick Attack KOs a Nidorina L5 lead, the benched Rattata comes in poisoned): `BattleScript_FaintTarget+0x7` ex1 SE 16 at 264, print `+0xc` 282, `BattleScript_MoveEffectPoison+0x2` ex2 SE 148 x6 at 734 .. 804, print `+0x7` 807, `BattleScript_FaintedMonSendOutNew+0x10` SE 15 at 1384, `BattleScript_PoisonTurnDmg+0x3` print 1452, `BattleScript_DoTurnDmg+0x0` SE 148 x6 at 1546 .. 1616.
- **Labs.** `pft1-synfaint-pp1-{on,off}` plus the press-time series `pp1w{280,300,320,340,400,500}` (w400 generated, not measured; first press F frames after FIGHT instead of 700, moving the press relative to SE_FAINT) and the species twins `ex1` (Exeggcute) / `vo1` (Voltorb), T2T s8651 d8's opponent species. The opponent's KO move is Quick Attack (Tackle / Splash / Scratch / Pound have no live body adapter, which made earlier iterations noisy). The ROM lab seed is the lab's `seed` (1); the engine seed that rolls the Poison Point is `ENGINE_RNG_SEED=3` (the engine's RNG is not the ROM's; pp1 needed a seed where the engine poisons too). Run with `labCompare.sh --scene on --frames 3200` (the default capture is too short for this trace).
- **Cause (two source-named terms).**
  1. The faint print's dismissal -> poison animation is 9 rows of script the engine presented as 0: `BattleScript_MoveEnd+0x0` (+1), `ApplySecondaryEffect+0x0` (+3), `MoveEffectPoison+0x0` (+5), statusanimation ex2 (+6), A0 / SE 148 (+9) counted from the print's end (press -> print end +2 / +3). Same shape as the existing `HP_APPLY_SECONDARY_EFFECT_POISON_TAIL_FRAMES` for a non-faint Poison Point, which did not apply after a faint.
  2. `PlayerHandleStatusAnimation` / `OpponentHandleStatusAnimation` poll `IsBattleSEPlaying` (soundTimer cap 29 polls), so the launch holds until SE_FAINT has played: the poison animation's first SE is >= SE_FAINT + 53 (engine row convention 51, as itm1's `FAINT_SE_ROWS`; the held-item animation after a faint is the same wait). Measured by the press series: w280 / 300 / 320 / 340 / 500 / 700 all exact once both terms are in, so the hold is a function of the dismissal row, not a constant.
- **Rule.** `battleResolutionPresentation.ts`: `FAINT_POISON_POINT_LEAD_ROWS = 9` (the status icon command before a faint-print poison anim carries +9, Scene ON only, `endsAfterFaintPrint(commands)` = [faint, status?, message, status?]) and the poison status-animation timing is planned UNFROZEN in that shape; `heldItemFaintSeGate.ts` `applyHeldItemFaintSeGate` (called at the faint message's dismissal) now also gates a PSN `status-animation`: `seGateFrames = clamp(FAINT_POISON_SE_ROWS(51) - age, 0, 29)`, `minimumFrames = base + gate`. A frozen timing object (any other plan) is left alone.
- **Labs (ON, SE rows).** `pp1`(w700): exact 11 / offset 6 / mass 54 (SE 148 chain -9) -> exact 17 / mass 0; `pp1w280/300/320/340/500` -> 17 / 0 / 0 / 0 mass 0 each; `ex1`, `vo1` -> 17 / 0 / 0 / 0 mass 0. PRINTS unchanged (first glyph ROM 5 / ENG 4; the ROM's `FaintedMonSendOutNew+0xb` print has no engine row, as before). **OFF** `pp1-off`: SEs exact 3 / 0 / 0 / 0 mass 0 (Scene OFF has no PSN animation; the print chain is ROM-long: one -1 on the `PoisonTurnDmg+0x3` print, as before).
- **Corpus totals (exact / offset / mass, base -> recipe; whole corpora, `corpusTotals.sh`).** ON: **T2T 1,893 / 340 / 535 -> 1,899 / 334 / 445**; T2Z 2,462 / 556 / 891, T2Y 2,110 / 464 / 718, T2X 2,146 / 545 / 803, T2W 3,264 / 928 / 1,286, T2V 2,058 / 746 / 1,371, T2U 1,544 / 292 / 489 all unchanged. OFF: every corpus unchanged (T2T 446 / 58 / 92, T2Z 478 / 74 / 149, T2Y 394 / 68 / 116, T2X 397 / 109 / 262, T2W 522 / 107 / 140, T2V 447 / 95 / 243, T2U 358 / 65 / 161). Held-out **T2S, totals only (windows never read): ON 2,183 / 787 / 1,724 -> 2,189 / 781 / 1,670** (+6 exact, mass -54), OFF 412 / 117 / 271 unchanged. The T2 corpus (t2n) was not rerun.
- **T2T s8651 d8 (ON).** The poison-application chain SE 148 x6 -15 -> exact (799 .. 869); the send-in SE 15 -22 -> -7 (ENG 1227 / ROM 1234); the end-turn tick SE 148 -21 -> -6 (ENG 1399 / ROM 1405).
- **Tier-1 pin.** `recipe-test.patch` adds `tests/pft1FaintPoison.test.ts` (3 tests: `endsAfterFaintPrint` shapes, the two constants, the unfrozen-PSN gate on dismissal at row 0 vs 200 and a frozen timing left alone). With the recipe applied, the 16 test files that mention poison / PSN (607 tests) and `hie1` / `hih1` / `hic1` / `fpr1` / `pfr192` / `aud252` (24 tests) are green (one vitest worker). The full `npm test` / build were NOT run: no src change lands from this step.

### Landing instructions

From `workspace/` on a tree whose engine matches `ddf067cca` for these files: `git apply tools/integration/pft1/recipe.patch` (lead 7 + lead 6; `recipe-lead7.patch` / `recipe-lead6.patch` apply independently of each other, `git apply --check` first) and `git apply tools/integration/pft1/recipe-test.patch`, then run `tests/pft1FaintPoison.test.ts`, the poison / held-item / aud252 tests above, the full suite, and re-pin by measurement any test whose rows move (none of the files above moved). The Tier-1 pin for lead 7 (Endeavor body lead) is not in `recipe-test.patch`; the lab ROM rows are the proof (`pft1-endeavor-o-on` exact 8 / mass 0).

### Left

- T2T s8651 d8: SE 15 (-7) and the tick's SE 148 (-6) still early: both sit after the poison chain's status icon and before the send-in; the lab (same shape) is exact on both rows, so the residual is a corpus-only term (press timing / the send-in clock of that window), not the faint -> poison rule.
- The lab's ROM `FaintedMonSendOutNew+0xb` print has no engine row (pre-existing, a print row only).
- s1564 d1 Quick Attack hit SE +4 / +5 and the Rollout SE 162 volley (lead 7 residual).

### PAPERCUTs (pft1)

- `tools/integration/t2k4/probe.sh` default SPAN `-40:700` cuts the late windows of a long decision; use `-40:2500`+.
- A fresh worktree has no `.integration/`: corpora must be read from the main checkout's `workspace/.integration/evidence/` (aud249Rescore / rescoreAll accept the path).
- `labCompare.sh` default ROM capture frames are too short for a long lab trace (the faint -> send-in -> tick lab needs `--frames 3200`): without it the ROM side reads "missing 12" for rows that exist.
- Splash / Tackle / Scratch / Pound have no body adapter, so labs using them as filler are noisy; use Quick Attack / Screech.
- The seg127 gate comment "the faint print closes the gate" (`statusAnimationSeGate`) misses that SE_FAINT itself holds the next status animation (the rule above).
- `npx tsc --noEmit` runs out of memory at the default heap in this repo.
- The lab ROM seed and the engine RNG seed are unrelated (`ENGINE_RNG_SEED`): a lab whose shape needs a random roll (Poison Point) must be matched by hunting for an engine seed that rolls the same.

## pin1b -- LANDED by rec4 (9163512ac) (side lane): the PLAYER send-in Intimidate stat-down SE (SE 245 pan +64), MEASUREMENT + RECIPE ONLY

Base master 3705ad858 (frozen engine ddf067cca). Goal: itm1's "Left": the player-side Intimidate send-in SE wants entry-script age 3 on the pau5-switch / pau5-faint labs and generic age 7 on the corpus windows. Scripts: `tools/integration/pin1b/` (`romIntimidate.py` ROM-only SE 15 -> SE 245 survey of a corpus dir, `intimRows.py` engine vs ROM SE 15 / cry / SE 245 rows per decision segment of a rescored dir, `se15Offsets.py` ENG - ROM of every matched SE 15, `romRows.py` hcr3mProbe script rows merged with the snd events). Evidence in `.integration/evidence/pin1b/` (git-ignored).

### What separates the two shapes: not the ROM, two engine terms

- **The ROM path is one shape.** After a player send-in (voluntary `DoSwitchOut+0x1d` or faint replacement `FaintedMonSendOutNew+0x10` exec-flag clear) the script is `IntimidateActivatesEnd3` -> `PauseIntimidateActivates` (32-row pause) -> `IntimidateActivatesLoop+0x35` (setgraphicalstatchangevalues) / `+0x36` (playanimation) / `+0x3d` (gAnimScriptActive rising edge "A") / `+0x40` (print). SE 245 lands A + 4 in both scenes, exactly as the opponent's (itm1); exec-clear -> A is 52 rows in both scenes (corpus T2 s4686). So there is no "generic age" ROM shape for a send-in: all 7 corpus windows with a ROM SE 15 -> SE 245 pan +64 inside one decision segment (T2 s4686, T2T s1641, T2U s5959, T2X s3686 / s6687, T2Z s6454 / s932; 14 seed-scene rows) are **post-faint replacements** (`FaintedMonSendOutNew`), and the labs cover both script heads. The ROM SE 15 -> exec-clear length is species / scene dependent (corpus ON 99, OFF 69 for Tauros; the ON labs show 72 for Mightyena in both scenes, so the ON labs do not reproduce the corpus ON send-in length); SE 15 -> SE 245 is 128 rows for Mightyena in the labs and the corpus OFF windows.
- **Term 1, age.** The engine's `stats-change` command after the send-in sits at a fixed distance from the ROM A edge. After a voluntary switch (`pau5-switch-intimidate-on/off`) the engine `stat` row is exact, so the edge + 4 SE is command age 3 (`ENTRY_STATS_CHANGE_SE_AGE`, the opponent's age). After a faint replacement the engine's SE 15 -> `stat` spacing is 1 row short of the ROM's (hidden in `pau5-faint-intimidate-on` by that lab's SE 15 being +1 late), so the same edge + 4 SE is command age 4.
- **Term 2, the stale used-move tick lead.** `statsChangeSoundLeadOf` -> `usedMoveAnimSoundLeadOf` carries the turn's used-move print kernel into the send-in's stat command: **2 rows ON / 1 row OFF in the post-faint corpus windows, 0 in the labs**. It is a move-animation term and has no business on a send-in script's SE (the opponent's entry SE already ignores it by being measured in lab-only shapes).
- Measured engine SE 245 ENG - ROM at base: labs +4 ON / +2 OFF (age 7), corpora +1 ON (+3 for s3686) / 0 OFF. Variants tried: age 4 + lead 0 -> corpora 14 / 14 exact, labs +1 (faint lab); age 3 + lead 0 -> labs exact, corpora -1; only the split below is exact on both.

### Rule (recipe `recipe.patch`)

- `battleResolutionPresentation.ts`: `applyMidBattleEntryScriptBlocks` marks a player send-in's following `stats-change` `entryScript: true` with `playerEntry: "switch"` (send-in `provenance.sourceLabel === "BattleScript_DoSwitchOut"`) or `"faint-replacement"` (`BattleScript_FaintedMonSendOutNew`); `statsChangeSoundLeadOf` returns 0 for a `stats-change` with `playerEntry` (Scene ON and OFF). Drag-out (`applyDraggedOutEntryScriptLead`) is not marked (no player drag-out Intimidate window exists in the corpora or the labs).
- `moveAnimSounds.ts`: `FAINT_REPLACEMENT_ENTRY_STATS_CHANGE_SE_AGE = 4`; `emitStatsChangeSounds` uses it for `playerEntry === "faint-replacement"`, `ENTRY_STATS_CHANGE_SE_AGE` (3) otherwise.
- The opponent path is unchanged (its labs and corpus rows are byte-identical).

### Numbers (Scene ON / OFF; engine SE 245 pan +64 ENG - ROM, then scoreboard)

- **Labs.** `pau5-switch-intimidate-on`: SE exact 7 / offset 1 / mass 4 -> **exact 8 / 0 / 0**; `-off`: exact 3 / offset 1 -> **exact 4 / 0 / 0**; `pau5-faint-intimidate-on`: SE 245 +4 -> **+1** (the lab's other rows unchanged: its mass 1,017 -> 1,014; the rest is the lab's late send-in chain, not this rule). PRINTS unchanged in all.
- **Corpus windows.** SE 245 ENG - ROM **0 on all 14 seed-scene rows** (SE 15 and cry rows exact in the same segments). Per seed, base -> recipe exact / offset / mass: ON T2 s4686 62 / 1 / 1 -> 63 / 0 / 0, T2T s1641 90 / 33 / 40 -> 91 / 32 / 39, T2U s5959 95 / 6 / 6 -> 96 / 5 / 5, T2X s3686 + s6687 409 / 147 / 193 -> 411 / 145 / 189, T2Z s6454 + s932 177 / 43 / 84 -> 179 / 41 / 82; OFF unchanged (already exact).
- **Whole corpora (exact / offset / mass; `pft1/corpusTotals.sh`, recipe on master 3705ad858; base = the pft1 section's base totals).** ON: T2X 2,146 / 545 / 803 -> **2,148 / 543 / 799**, T2Z 2,462 / 556 / 891 -> **2,464 / 554 / 889**, T2U 1,544 / 292 / 489 -> **1,545 / 291 / 488**, T2T 1,893 / 340 / 535 -> **1,894 / 339 / 534**. OFF: T2X 397 / 109 / 262, T2Z 478 / 74 / 149, T2U 358 / 65 / 161, T2T 446 / 58 / 92 all unchanged. Held-out **T2S, totals only (windows never read): ON 2,183 / 787 / 1,724, OFF 412 / 117 / 271, both identical to base**. The other 13 seeds that have a ROM SE 15 -> SE 245 pan +64 (T2 s499 / s5063 / s6 / s5569, T2Y s2411 / s605, T2Z s1877 / s5897, T2W s2705, T2V s3871 / s8296, T2U s2058, T2T s2825) rescore byte-identical totals ON and OFF. T2Y / T2W / T2V and the flat T2 corpus whole-corpus totals were not rerun (their windows are in the seed list above, unchanged).
- **Tests.** `recipe-test.patch` rewrites the itm1 assertion in `tests/pau5SwitchInEntry.test.ts` (it pinned "the player's send-ins keep the generic age", now the opposite) and adds the pin1b pin (switch -> `playerEntry "switch"`, faint -> `"faint-replacement"`, the two age constants). With the recipe applied: `pau5SwitchInEntry` (7), `aud248StatChangeSounds`, `stc1SceneOffStatChangeSe`, `pau4EntryScripts`, `snd3SweepSounds`, `scf117StatsChangeFinish`, `sc106StatsChangeCommand`, `olnd113SceneOffPauses`, `off148SceneOffPauses`, `aud252DoubleTeamStatSe` (94 tests in the 9 files besides pau5) green, one vitest worker; `npm run typecheck` clean. The full suite was not run (no src change lands in this step).

### Why `pau5-opp-intimidate-*` have a ~10-row early engine block anchor

- It is not Intimidate: `pau5-opp-trace-on` (Trace, no stat change) has the same **SE 15 ENG - ROM -10** (ENG 895 / ROM 905; opp-intimidate ENG 897 / ROM 907). In both labs the opponent faint replacement's `FaintedMonSendOutNew+0xb` message (ENG `message` 850 -> `party-summary` 877, 27 rows) is held 37 rows in the ROM (print edge 849 -> exec clear 887); then switch-in / SE 15 are 18 / 19 rows after, matching. So the engine's block starts 10 rows early because of the **opponent send-out message hold in these mechanicLab fixtures**, upstream of everything entry-script.
- It is lab-only: in the corpora SE 15 is exact on the matched send-in rows (T2X / T2Z / T2T seeds above: ENG - ROM histogram over the T2X / T2Z / T2T seeds, both scenes: 0 x 29, -1 / +1 x 4, -2 x 1, incl. opponent replacements), and the opponent's Intimidate SE 245 is exact in the corpora with itm1's age 3. In the lab the opponent's age-3 SE reads -9 (ENG 1047 / ROM 1056), i.e. the -10 anchor plus a +1 residual between the SE 15 and the stats-change; itm1's "exact only by cancellation" is this -10 against the lab-only timing of the entry block, so the corpus windows are the authority. The cause of the 10-row message hold (text length of the lab trainer's send-out line vs the ROM, `trainerId` 110) was not isolated; it needs the ROM string at the print, not a timing rule.

### Landing instructions

From `workspace/` on a tree whose engine matches `ddf067cca` for these files (checked: `git apply --check` clean on master 3705ad858): `git apply tools/integration/pin1b/recipe.patch`, `git apply tools/integration/pin1b/recipe-test.patch`, then run `tests/pau5SwitchInEntry.test.ts` plus the stat-change / entry-script tests listed above (one vitest worker), `npm run typecheck`, and `pft1/seedScore.sh` on T2 s4686, T2T s1641, T2U s5959, T2X s3686 / s6687, T2Z s6454 / s932 (SE 245 pan +64 ENG - ROM must read 0 with `intimRows.py`). Then the usual full gates (the engine build id changes).

### Left

- `pau5-faint-intimidate-on` SE 245 +1 (the lab's late send-in chain: SE 15 +1, its message print and several later rows are offset; the corpora, not this lab, set the faint-replacement age).
- The ON labs do not reproduce the corpus ON send-in length (SE 15 -> exec-clear 72 vs 99 rows), so ON lab rows after a send-in are not evidence for the post-faint send-in clock.
- The opponent send-out message hold -10 in the mechanicLab opp labs (above).
- Player drag-out (Roar / Whirlwind) Intimidate: no window anywhere; left unmarked.

### PAPERCUTs (pin1b)

- `hcr3mProbe.py` / `labCompare.sh` only work on labs and frozen requests, so a corpus window's ROM script rows come from the `*.frozen.json` + `tools/run-mgba-probe.py OUT -- python3 ...` path; no one-line "rows around frame F of seed S".
- `se15Offsets.py` shows SE 15 carries pan None while SE 245 carries a real pan: per-side SE filtering needs the neighbouring cry / pan SEs.
- The t2n corpus (T2) is a flat dir while t2u1 / t2t1 / ... keep their files under `/corpus`; `corpusTotals.sh` cannot take it.
- `npx tsc --noEmit` still OOMs at the default heap; `npm run typecheck` is the working command.

## scf2 -- LANDED by rec4 (baf6502f6 / 7ca62f2d9) (integration lane, measurement + recipe only; Scene ON :8012 first, OFF :8014 checked): the confusion self-hit KO on Scene OFF, Toxic behind its own Substitute, ISSUES #219

Base `3705ad858` (frozen engine `ddf067cca`). **No src / tests land from this step**: `git diff 3705ad858 -- src tests` is empty; both recipes are exported as patches in `tools/integration/scf2/` for the landing session. Evidence (git-ignored): `.integration/evidence/scf2/` (`a-*` / `b-*` labCompare runs, `t` / `r1` / `s` corpus scoreboards with the recipes, `base` / `sbase` without). `tools/integration/scf2/labs.sh a|b` re-runs the labs.

**(a) fcr1 "Left": Scene OFF self-hit KO.** The OFF twins `fcr1-conf-{plr-s4,plr-s5,plr-s7,foe-s3}-off` (existing fcr1 labs; run with `--match-damage`) show the same chain as Scene ON, one row-class smaller: the ROM runs `BattleScript_DoSelfConfusionDmg` hit-animation -> health bar -> `FaintAttacker` and the engine's hit-animation -> hp chain is short before the faint command. Scene ON is 3 rows short (the fcr1 note: the print after the faint -3, later rows -1), Scene OFF 1 row short (faint SE 16 / cry / the "fainted!" print -1 on the frozen engine). Both are the same missing hp-bar tail on the KO's hp command (the `faint` command's `minimumFrames: 0` with no `tailFrames`, `applyHpHitTails` sets none for the self-hit KO).
Recipe (`recipe.patch`, `recipe-test.patch` = Tier-1 pin `tests/scf2SelfConfusionKoOff.test.ts`, 5 cases: 3 OFF labs + 2 ON labs, the 3 OFF cases fail without the src change): in `battleResolutionPresentation.ts` `hpLeadRows` records `selfConfusionKo` (`faintNext` and `provenance.sourceLabel === "BattleScript_DoSelfConfusionDmg"`) and the faint command gets `tailFrames` 3 (ON) / 1 (OFF) (`SELF_CONFUSION_KO_BAR_TAIL_ROWS_ON / _OFF`); in `battleHitSounds.ts` `SELF_CONFUSION_KO_FAINT_LAG_ROWS` 2 -> -1 so the ON SE 16 / cry stay exact while the faint start moves 3 rows later (OFF lag stays 0).
Labs with the recipe: ON `fcr1-conf-foe-s2-on` / `plr-s5-on` faint, SE 16, cry and the print exact; OFF `plr-s4` / `plr-s5` / `plr-s7` / `foe-s3` faint, cry, SE 16 and the print exact. The residual -1 on the send-out SE 114 / SE 15 / cry 19 after the faint print is the press-pickup class (the engine ends a button-advance message at the press frame, the ROM at press + 2: the excluded fsm1 press-phase class); `OPPONENT_SUMMARY_FAINT_LEAD_FRAMES` 23 (print end -> draw) matches the ROM here, so it is not fitted.
Corpora with the recipe (mass; 0 missing / 0 extra everywhere): ON unchanged on all eight: T2 1,489, T2X 803, T2Y 718, T2Z 891, T2W 1,286, T2V 1,371, T2U 489, T2T 535. OFF, final-engine -> recipe: T2 235 -> 231, T2X 262 -> 262, T2Y 116 -> 114, T2Z 149 -> 147, T2W 140 -> 134, T2V 243 -> 241, T2U 161 -> 157, T2T 92 -> 92 (-20). Held-out T2S (totals only, windows not read): ON TOTAL line identical (2183 / 787 / 0 / 0 / 1,724); OFF 412 / 117 -> 414 / 115 (the mass column -2, same direction as the tuning corpora).
Observed, not fitted: in the hit-KO ON labs (de / td / sub) the faint cry / SE are +1 .. +2 on the frozen engine; `fcr1-conf-foe-s3-off` has a -40 shift on a later faint / send-out (a separate issue); `labCompare --match-damage` takes the first hp-agreeing engine seed, which is not always the seed the vitest `labBackedStage` run reproduces (the pin searches seeds 0..15 for the one whose SE 13 lands on the ROM row).

**(b) sws1 "Left": Toxic behind the attacker's own Substitute (`sws1-jynx-toxic-confuse-player-on`, ENGINE_RNG_SEED=0).** Named rows (ROM script / engine command): the Toxic body is `BattleScript_EffectToxic+0x2` -> `+0x50` (activation 873, TO_MON A0 885..927, body + MON_TO_SUBSTITUTE A0 928..1200 = 316 composite rows incl. the swaps, exactly the engine's 231 body rows + swaps; every body SE 148 at 935 .. 1132 is +0) -> A1 1200 -> `BattleScript_MoveEffectToxic+0x0` 1204 -> `+0x2` 1205 (status animation, SE 148 x6 at 1205 + 14k). The engine's `move-animation mv92` command ends at 1210 and its `status-animation` at 1212: +7 on all six status SEs and on the "was badly poisoned!" print (1278 -> 1285). Cause: `liveMoveHitTailRows` (`battleResolutionPresentationRender.ts`) returns the STA5 status-body tail table (`STA5_STATUS_BODY_TAIL_ROWS`, Toxic = 7 script-tail rows measured on the UNSUBBED body) before the swap check, so the swap composite (316) + 10 lead + 4 sws1 status tail + 7 = 337 presented rows; the ROM needs 330. (Not a window tail: the corpora have no subbed Toxic, below.)
Recipe (`recipe-b.patch`, `recipe-b-test.patch` = the existing `tests/substituteSwapAttdollCells.test.ts` expectation 337 -> 330 plus the lab pin `tests/scf2ToxicSubstituteStatus.test.ts`, fails without the src change): the STA5 table is skipped when `liveSubstituteSwapApplies(request, field)`; the swap composite's own tails (5 universal / 4 status) are then the only tail. Lab with it: status SEs 1205 .. 1275 +0, the print 1278 +0, the next print (1387) +0. The same skip applies to the other STA5 ids (260 / 207 / 95; 147 has 0) behind a swap: no lab or corpus window exists for them, so that part is unmeasured (it follows the same rule: the table is the unsubbed body's script tail).
Corpora with the recipe, ON mass: T2 1,489, T2X 803, T2Y 718, T2Z 891, T2W 1,286, T2V 1,371, T2U 489, T2T 535 (all unchanged: no subbed-Toxic windows); held-out T2S ON identical (totals only). Tests: `substituteSwapAttdollCells` / `substituteSwapPresentation` / `iu120RowsMirror` / `iu120UniversalRows` / `land97IdleLeadRows` / `asr2SubstituteSwapLead` / `sws1StatusTail` green with the recipe. Not run (nothing landed): `npm test`, `test:gate`, census.

**Landing** (from `workspace/`, on a branch whose engine is `ddf067cca` + `3705ad858`): `patch -p1 < tools/integration/scf2/recipe.patch` and `... recipe-test.patch` for (a); `recipe-b.patch` and `recipe-b-test.patch` for (b) (the `-test` patches create / edit tests; `git apply` from a subdirectory skips these root-relative paths silently, use `patch -p1`). Then `npm test`, `npm run test:gate`, the engine-build bump, and re-score the corpora (`tools/integration/fcr1/run.sh NAME on|off`). The (a) recipe moves OFF mass only (-20 on the tuning corpora), the (b) recipe moves no corpus.

## rdf1 (side lane): the Scene OFF player-side Roar "dragged out" print +1 (mix1 / rdg1 "Left"), MEASUREMENT ONLY

Base master 3ff48470e (frozen engine ddf067cca). `git diff 3ff48470e -- src tests` is empty. Committed: 23 labs `tools/battle-lab/rdf1-roar-*` (generator `tools/integration/rdf1/labs.py`), `tools/integration/rdf1/{dragPrint.py, romRows.py}` (the print / cry table over a labCompare `--out` dir; ROM script rows of a `.rom.json`), and `lab-fit-only.patch` (the one-line OFF recipe below, **not for landing**, no Tier-1 pin). Evidence in `/tmp/rdf1/` (not kept). Scene OFF :8014 first, Scene ON :8012 checked.

### The floor is not a floor: the ROM print is `A + 113` except at a ~9-frame cry-end phase, where it is `A + 114`

`A` = the end of the Roar user's "used Roar!" print (the engine's `move-animation` start; ROM `EffectRoar+0x2` exec flag clear). mix1 fitted `max(297, A + 113)` on 12 species. 18 more labs (user names of 3..5 characters: Muk A 182, Abra 183, Ekans / Zubat / Eevee 184; Pidgey with the foe's level 1..46, i.e. Seismic Toss damage 1..46, which moves everything after the hp bar by up to 36 rows) break it:

- Muk (A 182) prints at 295, which is below 297: no absolute floor. Ekans / Zubat / Eevee (A 184) print at 297 = A + 113, as does every A from 185 on.
- **A + 114 shows up again at A 192, 201 (Pidgey, foe level 19 / 28) and 174** (level 1), and not at 189, 193, 197, 205, 210, 213, 219. So it is not a floor at A 183; it is a periodic extra row. Over 30 player-side Roar OFF labs (12 rar1w + 5 + 13 level labs): **ROM print = A + 113 in 23, A + 114 in 7** (A 174, 183 x4 [Aron, Jynx, Abra, Pidgey level 10], 192, 201).
- Where the row comes from, ROM rows (`romRows.py`, labs `rar1w-roar-aron-player-off` vs `-charizard-`): the script is `EffectRoar+0x2` (print wait) -> Scene OFF `attackanimation` runs `BattleScript_Pausex20` (32 rows) -> `TrainerBattleForceOut+0x2` (`switchindataupdate`) -> `+0x4` `switchinanim` -> `+0x7` `waitstate` (opponent controller exec flag 2: `OpponentHandleSwitchInAnim` -> `SwitchIn_TryShinyAnim` -> `SwitchIn_ShowHealthbox` -> `SwitchIn_ShowSubstitute` -> **`SwitchIn_HandleSoundAndEnd`, which waits for `!IsCryPlayingOrClearCrySongs`**) -> `+0x8` -> `+0xb` `printstring`. Every step but the cry wait is the same row count in all 30 labs: Pausex20 32, SE 15 at switchinanim + 21, the dragged-in Rattata's cry 16 rows after it (engine and ROM equal, all 30 labs), exec clear -> printstring first glyph 3 rows. **The cry's end is the only varying term: exec clear = cry start + 26 rows, or + 27 at the 7 labs** (cry starts 258, 267, 276, 285 at the rar1w skeleton; the long-cry Onix / Butterfree-target labs are cry-bound too and exact).
- The +1 follows the **absolute lab frame of the cry start**, not A, the species or the script: hole cry starts 258, 267, 276, 285 (period 9), none at 261, 264, 265, 266, 268..273, 277, 281, 289, 294, 297, 303. The other lab skeleton (etp1, frame ~2000) agrees: `etp1-roar-off` cry at 2004 (2004 = 6 mod 9, like 258 / 267 / 276 / 285) is +30 rows to the print, `etp1-whirlwind-off` cry at 2009 +29, `subp1m-roar-off` cry at 264 +29. A beat fit (`hole <=> (cry start - phi) mod P < 1`) over these 22 cry starts has solutions only for P in about 8.7 .. 9.3 frames (and 4.5): a 9-frame-period phase between the m4a sound clock (the cry is `gMPlay_PokemonCry`; `IsPokemonCryPlaying` reads the track's channel, which the mixer frees when the sample ends) and the frame counter, not a script row. I did not probe the mixer (no memory probe of the cry channel was written; that is the next step if anyone wants the mechanism); **the phase is not named from the ROM, only measured.**

### The engine and the rule

Engine: the drag print follows the opponent send-in duration (`sceneOffOpponentSwitchInDuration`: `max(slide bound, cryFrames + 37)`), i.e. `A + 114` for the Rattata (Scene OFF opponent target) in every lab; that is the phase-hole value. A lab-fit rule (`lab-fit-only.patch`: `forcedSceneOffOpponentDrag`, `minimumFrames - 1` on the `switch-in` of a Scene OFF forced opponent drag) makes **23 / 30 of the new labs exact (was 7 / 30)** and the other 7 become -1. **It is not recommended:**

- Corpora: all nine Scene OFF totals with the patch are byte-identical to the final-engine numbers (T2 235, T2X 262, T2Y 116, T2Z 149, T2W 140, T2V 243, T2U 161, T2T 92; held-out **T2S, totals only: 412 exact / 117 offset / mass 271**), so no corpus window is moved by the print (no OFF corpus window with a player Roar / Whirlwind drag is visible to the sound score; no T2S window was read).
- Older OFF drag labs (engine-only re-run, same ROM captures) split: `etp1-whirlwind-off` PRINTS mass 1 -> 0 and `subp1m-roar-off` 3 -> 2 improve; `etp1-roar-off` 0 -> 1 (a hole case) and `issue84-whirlwind-opponent-recall-off` 2 -> 3 get worse; the other 10 forced-switch OFF labs (`rar1-roar*`, `rar1-roarb*`, `mechanic-factory-ai-roar-*`, `mechanic-forced-switch-*`) byte-identical; SE / cry SUMMARY rows unchanged in all.
- A probe of the neighbouring constant says the same: `cryFrames + 37` of every Scene OFF opponent send-in -1 (not just drags) moves corpora the wrong way (T2 OFF 235 -> 241, T2X 262 -> 263), so the +37 is right in the corpora's phases; the labs' typical value is the minority phase of the corpora, or the corpora's phase is not the labs'. Without a corpus window with a drag print the phase cannot be decided; the engine has no frame-since-boot phase to model a 9-frame beat.
- Scene ON: unchanged by construction (the patch is gated on `!sceneOn`); 12 `rar1w-roar-*-player-on`, `etp1-roar-on`, `etp1-whirlwind-on` rescored with the patch applied: PRINTS and SE / cry rows all exact (8 / 8, 12 / 12 and 19 / 22 rows), as before.

### Left

- The m4a cry-end phase (period ~9 frames) is unmodelled and unmeasured at the source level; a per-frame probe of `gMPlay_PokemonCry` track 0 channel (or `IsPokemonCryPlaying`) around the exec clear in `rar1w-roar-aron-player-off` (hole) vs `-charizard-` would name it. The same phase probably moves other cry-bound waits by one row (every `SwitchIn_HandleSoundAndEnd` / faint-cry wait); the sweeps fix one start phase, so their constants carry whichever phase they were run at.
- A real corpus window with a Scene OFF player Roar / Whirlwind drag (ROM print row available) would show which phase the corpora live in; none is in the nine corpora's scored rows.

### PAPERCUTs (rdf1)

- `labCompare.sh` print rows give no "A" (end of the previous print): `dragPrint.py` regexes the table text for `EffectRoar+0x2 ... move-animation @N`.
- No lab skeleton option to shift only the timeline (the level trick works because Seismic Toss damage is the foe's level); a `lab.json` "idle frames before the turn" field would make phase scans one-liners.
- `labs.py` first included Mew (species 151) as a Roar user: the ROM turn order / move set did not stage (PRINTS missing 3, SUMMARY missing 2 / extra 2), no error; labCompare gave no hint beyond the empty table.

## frs1 -- LANDED by rec4 (b86181d70) (integration lane; Scene ON :8012 first, OFF :8014 checked; MEASUREMENT + RECIPE ONLY, ISSUES #219): rst1 / rhp1 "Left" -- the action after a foe's sleeping turn is 1 row early

Base master `a244ef80e` (frozen engine `ddf067cca`). Evidence (git-ignored): `/tmp/frs1/` (base1, a1, a2 base labCompare runs; b1 / b2 after; sc / sc2 corpus scoreboards). Labs: `tools/integration/frs1/makeLabs.py` -> `frs1-fo3-{ice,dig}-s1-{on,off}` (rst1's fo shape plus a third player turn: the foe sleeps, then the player's move) and `frs1-fs-dig-s{1,2,3}-{on,off}` (foe fast [Rest, Dig] vs player [Surf, Harden]).

**Measured (Scene ON, ROM `BattleScript_MoveUsedIsAsleep`).** The rst1-fo-dig-s1-on / rst1-fo-sb-s1-on "charge turn after a foe Rest" mass 2 is not about the charge turn: the charge print, charge SEs and the sleeping turn's SE 197 are exact; what is early is the *strike turn*, i.e. the player's action after the foe's sleeping turn: used print -1, SE 141 -1, SE 13 -1 (Dig). The sleeping print itself is -2 with SE 197 exact (the engine's `MoveUsedIsAsleep+0x3` print is 2 rows early, compensated by its status animation; hbt1-asleep-foe-on shows the same -2, SE-only scoring does not see it). It is not two-turn specific nor Rest specific: `frs1-fo3-ice-s1-on` (Ice Beam after the sleeping turn) is -1 on 11 / 11 SEs (mass 11), and `bdt1-rest3-{player,opponent}-on` (Seismic Toss after the sleeping turn, DAMAGE same) show the same -1 on SE 238 / 214 / 131 (the old mass 3 of those labs; rhp1 left it as "mass 3").
**Not measured / refuted:** the foe's strike after a foe Rest is not reachable with this lab family: `frs1-fs-dig-s1` (foe AI used Rest / Rest) and `-s2` (the foe used Dig at turn 1 and Rest later: a different sequence, 7,891 mass from misaligned prints) never gave Rest -> foe Dig strike within the window; the Surf damage also differs (hit 1 ROM -24 / ENG -26 and -28 / -53), so those lab tables are not timing evidence. A deterministic foe strike needs a foe that is damaged without a damage roll (foe Belly Drum, an AI choice the lab cannot force). Left.

**Rule (recipe, not landed).** `battleResolutionPresentation.ts` action-transition (`actionTransitionPauseFrames`, the anchor walk and `healBellRows`): Scene ON, anchor = a `status-animation` receipt of `BattleScript_MoveUsedIsAsleep` -> `+ ASLEEP_STATUS_ANIMATION_NEXT_ACTION_ROWS (1)`. The status-animation command's own 97 rows (sa125, source table) are untouched: a first attempt that lengthened the command (`minimumFrames + 1`) failed `tests/sa125StatusAnimationCommand.test.ts` (`SLP` 98 vs 97), so the row belongs to the next action's transition, which is where the ROM spends it (MoveEnd after the `goto`). One constant, one term in the `frames` sum, no change to gameplay, RNG, damage, order or facility state (presentation rows only; Scene OFF untouched: `sceneOn` gate).

**Numbers.** Labs ON, mass before -> after: rst1-fo-dig-s1 2 -> 0; frs1-fo3-dig-s1 2 -> 0; rst1-fo-sb-s1 4 -> 2 (residual: SE 140 -1 and SE 201 -2, the known Solar Beam rows); frs1-fo3-ice-s1 11 -> 1; bdt1-rest3-player-on 3 -> 1; bdt1-rest3-opponent-on 3 -> 1. The residual 1 in the three ice / Seismic Toss labs is the hit SE 13 now +1 (it was exact before, the move-animation -> hit-animation span is 1 row longer in the engine than the ROM after this transition; a follow-up). Corpora (Scene ON mass, `tools/integration/t2u1/score.sh`; reference = PROGRESS.md final-engine numbers; all with 0 missing / 0 extra): T2 1,489 -> 1,431; T2X 803 -> 785; T2Y 718 -> 714; T2Z 891 -> 872; T2W 1,286 -> 1,235; T2V 1,371 -> 1,336; T2U 489 -> 486; T2T 535 -> 524 (T2Y / T2Z / T2U / T2T scored on an equivalent first variant that lengthened the status animation; T2W / T2 / T2V / T2X re-scored on the final transition variant: T2W 1,255 -> 1,235, T2 1,441 -> 1,431, T2V 1,341 -> 1,336, T2X identical). Held-out T2S ON 1,724 -> 1,662 (totals only, no window read). No corpus got worse. Scene OFF: T2W 140 -> 140, T2 235 -> 235 (unchanged, as built). Existing pins around the change: `hbt1HealBellTail`, `fpr1AsleepHeldItem`, `sac2AsleepHeadSe`, `bbk1AsleepPrintHead`, `off121StatusCommand`, `sa125StatusAnimationCommand`, `seg127StatusSeGate`, `eqk2BodyClockHeads`, `rhp1RestPrints`, `rst1RestThenChargeStrikeOn` pass with the patch (the first eight on the final variant, 56 tests; `rhp1RestPrints` and `rst1RestThenChargeStrikeOn` on the first variant, 5 tests; 1 vitest worker). No full `npm test` / build / census (no `src` change lands in this step).

**Landing instructions.** On a tree at `a244ef80e` (or later without conflicts): `git apply workspace/tools/integration/frs1/recipe.patch workspace/tools/integration/frs1/recipe-test.patch` (from the repo root), then run `tests/frs1AsleepNextAction.test.ts` (Tier-1 pin: SE 197 1981 / SE 141 2151 / SE 13 2189 on `rst1-fo-dig-s1-on`; fails 2150 / 2188 without the patch), the pins listed above, and the usual full gate. Expected census effect: Scene ON sound-only (the next action after an asleep turn +1 row); commands / events unchanged.

**Left.**
- The hit SE 13 +1 after the sleeping turn (Ice Beam / Seismic Toss labs): the engine's move-animation -> hit-animation span after this transition is 1 row long; needs its own source reading.
- The sleeping print itself (`MoveUsedIsAsleep+0x3`) is -2 with SE 197 exact (print-only; no scoreboard row).
- The foe's strike after a foe Rest (damaged Rest user without a damage roll) is still unlabbed; Solar Beam SE 140 / 201 residuals (rst1 / rhp1 Left) unchanged.

PAPERCUT: `labCompare.sh --reuse-rom` only finds earlier captures in `.integration/evidence/labcmp` or `--rom-from`; a worktree's own `/tmp` run dirs need `--rom-from` spelled out each call (the base-vs-after loop took five flags).
PAPERCUT: a foe's AI choice among [Rest, Dig] is invisible until the ROM runs (one-minute probe per seed), so a "foe uses X after Rest" lab is a seed search; a lab field that forces the foe's move per turn would remove it.
PAPERCUT: `score.sh` runs 90-100 s per corpus, so a nine-corpus rescore is ~15 min across three foreground calls; a `--corpora a,b,c` mode with a per-call cap would make that one documented command.

## asl1 -- LANDED by rec4 (3beb6dea8) (side lane; Scene ON :8012 first, OFF :8014 checked; MEASUREMENT + RECIPE ONLY, ISSUES #219): frs1 "Left" -- hit SE 13 after a "fast asleep" turn is +1, the asleep print -2

Base master `eec2d3efd` (frozen engine `ddf067cca`), frs1's `recipe.patch` + `recipe-test.patch` applied (`git apply` from the repository root). Evidence (git-ignored): `/tmp/asl1/` (`on` before, `on2` after). Labs: the existing `frs1-fo3-{ice,dig}-s1-on` and `bdt1-rest3-{player,opponent}-on`; no new lab file.

**Measured (Scene ON, labCompare, ROM rows).** With frs1 applied the action after the foe's sleeping turn is on the ROM for the print, SE 197 and every body SE, and only the hit SE 13 is +1:
- `bdt1-rest3-player-on` / `-opponent-on` (Seismic Toss after the sleeping turn): SE 197 2164 exact (`BattleScript_MoveUsedIsAsleep+0x8`, status-animation), used print 2270 exact (`BattleScript_EffectLevelDamage+0x9`), SE 238 / 214 / 131 2340 / 2460 / 2478 exact, SE 13 ROM 2531 / ENG 2532 (`BattleScript_HitFromAtkAnimation+0x3`, ex0).
- `frs1-fo3-ice-s1-on` (Ice Beam): SE 197 2392 exact, used print 2501 exact, SE 183 / 137 rows exact, SE 13 ROM 2735 / ENG 2736.
- The asleep print itself: `BattleScript_MoveUsedIsAsleep+0x3` ROM 2074 / ENG 2072 (bdt1; ice 2298 / 2296), -2, with SE 197 exact: ROM print -> SE 197 is 90 rows (printstring +0x3 -> statusanimation +0x8), the engine's message -> status-animation command is 89 plus the status command's 3-row SE lead = 92, so the print is 2 rows early and the engine's message hold 2 rows long. The labCompare PRINTS "offset 1" in every one of these labs is this row; SE scoring does not see it. Not changed here (no corpus window scores a print; a rule would be a message-hold change in the asleep head, unmeasured beyond these three labs and hbt1-asleep-foe-on).

**Cause of the SE 13 row.** The engine schedules a lead body's hit SE (`emitBattleHitSounds`, move-animation branch, `duration + ownExtraRows` = 233 here, every Seismic Toss) with the sound-tick lead `usedMoveSoundLead` (`setSoundTickLead` in `tickSounds.ts`). hcr2b's one-tick hit / effectiveness lead (`USED_MOVE_SOUND_LEAD`, ROM `effectivenesssound` is the row before `hitanimation`: SE 13 = command start + 232 in turns 1 / 2 of the same labs) is only set when the turn's first message is a used print (`usedMovePrintLeadU`: "a turn that opens with anything but a USEDMOVE print is not covered"). A turn that opens with the asleep head has `printU = null`, so the next action's hit SE got lead 0: start + 233. Before frs1 this was masked (the whole action was 1 row early, so SE 13 landed on the ROM row while SE 238 / 214 / 131 were -1); frs1 moved the action onto the ROM and exposed it.

**Rule (recipe, not landed; ON TOP of frs1's recipe).** `usedMoveHitSoundLeadOf(state)` in `battleResolutionPresentation.ts` (`USED_MOVE_SOUND_LEAD` = 1, source-named hcr2b / `BattleScript_HitFromAtkAnimation`'s `effectivenesssound`): the turn-level `usedMoveSoundLead` if set, else Scene ON, segment 0, `turnOpensWithAsleepPrint`, and the current command's action is a later action after an unprinted head (`laterActionAfterUnprintedBody`) -> 1. `tickSounds.ts` calls it instead of reading `usedMoveSoundLead`. Gameplay, RNG, damage, order, facility state and every command / event are untouched (sound tick only; Scene OFF returns 0).

**Numbers (Scene ON labs, mass before -> after, SE only).** frs1-fo3-ice-s1 1 -> 0; bdt1-rest3-player 1 -> 0; bdt1-rest3-opponent 1 -> 0; frs1-fo3-dig-s1 0 -> 0 (exact 11 / 11). Pin `tests/asl1AsleepHitSe.test.ts` (SE 197 2164 / SE 238 2340 / SE 13 2531 on bdt1-rest3-player-on, SE 13 2735 on frs1-fo3-ice-s1-on; both fail without the patch with 2532 / 2736).

**Corpora (Scene ON mass, `tools/integration/t2u1/score.sh`, frs1-applied reference -> frs1 + asl1; all with 0 missing / 0 extra).** T2 1,431 -> 1,418; T2X 785 -> 777; T2Y 714 -> 713; T2Z 872 -> 867; T2W 1,235 -> 1,228; T2V 1,336 -> 1,326; T2U 486 -> 483; T2T 524 -> 523; held-out T2S 1,662 -> 1,654 (totals only, no window read). No corpus got worse. Scene OFF not re-scored: the rule returns 0 for Scene OFF (the `sceneOffOf` gate), so OFF is unchanged by construction. Pins (1 vitest worker, 12 files, 64 tests, all pass with frs1 + asl1): `asl1AsleepHitSe`, `frs1AsleepNextAction`, `hbt1HealBellTail`, `fpr1AsleepHeldItem`, `sac2AsleepHeadSe`, `bbk1AsleepPrintHead`, `off121StatusCommand`, `sa125StatusAnimationCommand`, `seg127StatusSeGate`, `eqk2BodyClockHeads`, `rhp1RestPrints`, `rst1RestThenChargeStrikeOn`. No full `npm test` / build / census (no `src` change lands in this step; `git diff eec2d3efd -- src tests` is empty).

**Landing instructions.** After frs1's two patches are applied (asl1 is a separate recipe ON TOP of frs1; without frs1's `ASLEEP_STATUS_ANIMATION_NEXT_ACTION_ROWS` the lead would put SE 13 one row early, expected, not measured): `git apply workspace/tools/integration/asl1/recipe.patch workspace/tools/integration/asl1/recipe-test.patch` from the repo root, run `tests/asl1AsleepHitSe.test.ts` and `tests/frs1AsleepNextAction.test.ts`, then the usual full gate. Expected census effect: Scene ON sound-only (hit SE 13 of the action after a turn-opening asleep head -1 row, i.e. onto the ROM).


## t2k20 (side lane, measurement only; no `src/` or `tests/` change): nine-corpus rescore on the engine AFTER the six pending recipes, eight-tuning-corpus re-rank, ROM-probed source leads

Base master `662854552` (engine src == `ddf067cca`) with the six pending recipes applied **uncommitted** (frs1 two patches, pft1 `recipe-lead7` / `recipe-lead6`, pin1b `recipe`, scf2 recipes, asl1 on top of frs1, i.e. what rec4 will land; note: scf2's patches use `src/...` paths and apply from `workspace/`, the others from the worktree root). `git diff --stat` of the applied tree: 6 files, 77 insertions, 14 deletions (`battleHitSounds.ts` 2, `battleResolutionPresentation.ts` 60, `battleResolutionPresentationRender.ts` 3, `heldItemFaintSeGate.ts` 17, `moveAnimSounds.ts` 5, `tickSounds.ts` 4). Both oracles were running (Scene ON :8012, OFF :8014); none was started or stopped. All 18 cells were scored with `tools/integration/t2k20/run.sh` (a copy of t2k19's, two ROM jobs at a time under `nice -n 10`). Evidence: `.integration/evidence/t2k20/` (git-ignored; copied to the main checkout). T2S is in the totals only; its windows were never read or used as leads. Missing and extra are 0 in all 18 cells.

### Totals (exact / offset / missing / extra / mass; seeds aligned; `ddf067cca` mass alongside)

| corpus (seeds) | scene | exact | offset | missing | extra | mass | matched | mass/matched | ddf067cca mass | d mass vs ddf067cca |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| T2 (25 / 24) | ON | 4,841 | 1,036 | 0 | 0 | 1,417 | 5,877 | 0.24 | 1,489 | -72 |
| T2 (25 / 24) | OFF | 980 | 153 | 0 | 0 | 231 | 1,133 | 0.20 | 235 | -4 |
| T2X (12) | ON | 2,174 | 517 | 0 | 0 | 773 | 2,691 | 0.29 | 803 | -30 |
| T2X (12) | OFF | 397 | 109 | 0 | 0 | 262 | 506 | 0.52 | 262 | +0 |
| T2Y (12) | ON | 2,115 | 459 | 0 | 0 | 713 | 2,574 | 0.28 | 718 | -5 |
| T2Y (12) | OFF | 396 | 66 | 0 | 0 | 114 | 462 | 0.25 | 116 | -2 |
| T2Z (12) | ON | 2,497 | 521 | 0 | 0 | 816 | 3,018 | 0.27 | 891 | -75 |
| T2Z (12) | OFF | 480 | 72 | 0 | 0 | 147 | 552 | 0.27 | 149 | -2 |
| T2W (12) | ON | 3,321 | 871 | 0 | 0 | 1,228 | 4,192 | 0.29 | 1,286 | -58 |
| T2W (12) | OFF | 528 | 101 | 0 | 0 | 134 | 629 | 0.21 | 140 | -6 |
| T2V (12) | ON | 2,116 | 688 | 0 | 0 | 1,326 | 2,804 | 0.47 | 1,371 | -45 |
| T2V (12) | OFF | 449 | 93 | 0 | 0 | 241 | 542 | 0.44 | 243 | -2 |
| T2U (12) | ON | 1,551 | 285 | 0 | 0 | 482 | 1,836 | 0.26 | 489 | -7 |
| T2U (12) | OFF | 362 | 61 | 0 | 0 | 157 | 423 | 0.37 | 161 | -4 |
| T2T (12) | ON | 1,912 | 321 | 0 | 0 | 432 | 2,233 | 0.19 | 535 | -103 |
| T2T (12) | OFF | 446 | 58 | 0 | 0 | 92 | 504 | 0.18 | 92 | +0 |
| T2S (12) | ON | 2,253 | 717 | 0 | 0 | 1,600 | 2,970 | 0.54 | 1,724 | -124 |
| T2S (12) | OFF | 414 | 115 | 0 | 0 | 269 | 529 | 0.51 | 271 | -2 |
| **8 tuning corpora (no T2S)** | ON | 20,527 | 4,698 | 0 | 0 | 7,187 | 25,225 | 0.28 | 7,582 | -395 |
| **8 tuning corpora (no T2S)** | OFF | 4,038 | 713 | 0 | 0 | 1,378 | 4,751 | 0.29 | 1,398 | -20 |

The six recipes take the eight tuning corpora from 7,582 to 7,187 (ON, -395) and from 1,398 to 1,378 (OFF, -20). Biggest ON movers: T2T -103, T2Z -75, T2 -72, T2W -58. T2 ON was first scored in a race (both queues write the same `.score-<N>.sh`, so ON t2 failed) and re-run alone: 1,417.

### Ranking method

Windows were classified with the t2k10 chain (`classes.py`, `detail.py`, `permove.py`, `repeats.py`, `bigwin.py`, `big3.py`, `permoveAgg.py`, `cross.py`) over the eight tuning corpora only. New `tools/integration/t2k20/prevstep.py DIR SCENE [PREVC-SUBSTR] [MINABS]` gives the step histogram per previous-command class (and the window list for one class). **Reading the rank files:** the `step` column of `rank.py` / `wins.py` is the change against the previous window's step (`prev`), not the absolute offset; absolute offsets below come from the ROM probes (negative = engine early). Excluded as briefed: fsm1 press-phase flips, CHARM / gen:148, White Herb / gen:152, Rollout / Ice Ball bodies (and Fire Spin on the same seed), Confuse Ray, D4 / VBlank phase (|step| <= 2), single-seed opposite-sign constants, Tackle / Scratch / Pound labs, the Dig-after-Rest window, Growl cry rounding, Shadow Ball hit SE 13, Giga Drain constants, the OFF Roar / Whirlwind drag print, the integration worker's items.

Excluded after probing (mass in brackets, ON / OFF): T2X s6687 d7 Sandstorm tick -19 [38] is a press-phase flip (the engine's SE 5 sits 17 rows before the ROM's at 323 / 340 and everything after carries it); T2X s1328 d4 / d16 Sandstorm tick +3 / Dig strike -4 [about 119 / 47] is a single seed with opposite signs; party summary after a faint [134 / 45], mixed signs -16 .. +8 (fsm1); `bgm` after a faint [34], -18 / -16 / +4 (single seeds); T2X s7778 d4 Double Kick hp / gen:189 [67 / 45], signs -7 / +9 / +5 / -10 in one seed; T2U s8788 d0 Cross Chop -12 [27 / 8] follows Overheat's White Herb chain (SE 152 +3 in the probe); T2W s2299 d24 "Dig -10" [30] is the CHARM + Heal Bell block (CHARM SE 212 in the probe); OFF hit SE 13 after a switch-in cry -8 [103]: 72 of it is T2V s4941 d12 Rollout / Fire Spin, the rest T2V s7770 d59 (-8, carried to the later SE 239 / SE 245) and T2U s8788 d0 (-8), single seeds already rejected in t2k19.

### Ranked leads (expected delta = removed window mass if the group lands exactly; "Left" = named in a 2026-11-30 "Left" list dlk1 .. asl1)

1. **Speed Boost end-of-turn chain after a head with no hit animation (missed move), ON; opposite-sign OFF companion.** ON: SE 239 -6 (T2X s4037 d20 and d30, mass 70), the next action's Dig strike SE 141 -3 and SE 13 -4 (probe, rank rows `body:DIG` +3 / +4 over the -6, mass 58), T2V s2174 d7 Sandstorm body +5 after SE 239 (34, not probed). Probe T2X s4037 d20 ON: ROM `MoveEnd` 479 -> `SpeedBoostActivates+0x0` +8 -> SE 239 at 492 (+13); the engine's stats-change cmd 479 -> SE 486 (+7), so -6; then the engine's span to the next action is 3 rows too long (SE 141 745 / ROM 748, SE 13 782 / 786). OFF (probe s4037 d20): SE 239 328 / 329 (-1) but the next turn's first hit SE 13 591 vs 586 (+5), the NVE hit 744 / 739 (+5); OFF windows after SE 239: T2X s4037 d20 / d30 hit +6 / +7, T2Z s1571 d19 / d20 hp +7, T2V s2174 d7 message +6 (mass 51-58). Site: `SPEED_BOOST_AFTER_PRINT_DISPATCH_ROWS` = 7 (`src/engine/battleResolutionPresentation.ts:2686`) and `insertSpeedBoostAfterPrintPause` (:2692, called at :9335 under `BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS`, the missed-move head; the multi-hit head already has `SPEED_BOOST_AFTER_MULTIHIT_PRINT_EXTRA_ROWS` = 4 at :2689); the post-SE tail is `HP_MOVEEND_SPEED_BOOST_TAIL_FRAMES_ON` = 13 (:4499); OFF is `SPEED_BOOST_SE_FIXED_ROWS_OFF` = 55 (:3596). Expected ON -128 (s4037 pair) only if the rule is +6 rows before the SE and about -3 after it (+6 alone makes the Dig strike +3, mass-neutral on that window); OFF about -51 needs its own gate (the OFF SE is exact, the turn boundary after it is 5-6 rows long). Lab shape: `ofp1/makeSbLabs.py` (Speed Boost Ninjask vs a non-damaging foe move, OFF only) and `oxr1-bry-sb-*`, `csw1-*-sb-on`, `lfo1-tx-sb-s1-on`, `mechanic-endturn-speedboost-off`; the ON missed-head variant is unlabbed (a faster Speed Boost mon's Scratch against a Dig-charging foe, ON, then the Dig strike turn). Left: not named (oxr2 / ofp1 cover the OFF multi-hit and non-damaging heads).
2. **Destiny Bond KO chain: the faint cry of the bonded mon, both scenes.** T2Y s4392 d8 ON and OFF: first FaintAttacker SE 16 -11 (608 / ROM 619), the second faint exact (730); T2U s1532 d12 OFF: first faint -6 (743 / 749), second -17 absolute (849 / 866); ON -6 (12). Mass ON 34 (T2Y 22 + T2U 12) / OFF 68 (T2Y 22 + T2U 12 + the T2U second faint 34). Probe T2U s1532 d12 OFF ROM: `DestinyBondTakesLife+0x0` 405 .. `+0x11` 680 -> `FaintAttacker+0x0` 682 -> SE 16 at 749; engine hp 503, faint cmd 674, SE 743. Site: `faintScriptPreCryFrames` (`battleResolutionPresentation.ts:842`, used at :9097 with `FAINT_SCRIPT_LEAD_FRAMES` = 66 :798): the cry anchor for a `FaintAttacker` that follows `BattleScript_DestinyBondTakesLife` (the "took its attacker with it" message at :7797 is its anchor); the two seeds differ (-11 vs -6 on the first faint), so the exact constant needs the lab. Expected ON about -34 / OFF about -68. Lab shape: `mechanic-destiny-bond-ko-off`, `mechanic-destiny-bond-{player-wobbuffet,opponent-wobbuffet}-*` exist (no ROM row scored for the faint SE yet); fcr1's `makeLabs.py` (Shedinja KO labs) is the template for a timed pair. Left: not named (fcr1 Left covers recoil and confusion KOs only).
3. **The action after a not-very-effective hit, both scenes: -3 / -4 rows early.** ON: T2U s2058 d9 Rock Blast -3 (27), T2Y s1418 d5 Dig -3 (15), T2W s2299 d4 Dig -3 (15); OFF: T2U s2058 d9 -3 (15), T2T s5779 d6 -4 (12), T2T s8651 d8 -4 (12). Mass ON 57 / OFF 39, 4 corpora. Probes: T2W s2299 d4 ON (Flame Wheel NVE print -> Dig): ROM `HitFromAtkAnimation+0xf` print 276 -> `MoveEnd+0x0` 368 -> `EffectSemiInvulnerable+0x0` 376 (92 rows), the engine's message cmd 277 -> next cmd 365 (88), Dig SE 175 406 / 409 and every later Dig SE -3; T2T s5779 d6 OFF (Double Kick NVE x2, multi-hit print): ROM `MultiHitPrintStrings+0x1c` 342 -> `MultiHitEnd+0x0` 421 (79 rows), engine message 343 -> next cmd 417 (74), the later hit SE 13 501 / 505 and faint SE 16 675 / 679 carry -4. Caution: ON `ctl-hit:12` windows also hold +2 x11 (other causes), so the rule needs the NVE-print + MoveEnd gate. Site: the `STRINGID_NOTVERYEFFECTIVE` hold (`WAITMESSAGE_LONG_MESSAGE_IDS` :1788, `messageTimingFromSourceProvenance` :1927) and the move-end gap before the next action; the multi-hit end tail (mhe1 receipts, :476 / :695) for the Double Kick shape. Expected ON -57 / OFF -39. Lab shape: Flame Wheel / any NVE single hit then a Dig turn is unlabbed; `mhe1/makeLabs.py` and `mhc1/makeLabs.py` (multi-hit loops) for the Double Kick shape. Left: not named (nve1 is the stat-change-after-print case, :4415).
4. **Focus Band (gen:171) SE after a 1-HP survive, ON.** T2W s5281 d2 Earthquake: Focus Band SE 171 -30 (533 / 563, mass 30), T2Z s1571 d26 gen:171 -3 (26); mass 56. Probe T2W s5281 d2: ROM hp 528 -> `FocusBandActivates+0x7` 534 -> SE 171 at 563 (+29 rows after the playanimation); the engine plays SE 171 at the command start (533). Site: `FOCUS_BAND_COMMAND_FRAMES` = 129 (:204) and the focus-band anim SE frame (the general-animation 171 first-SE row in `src/data/gen/anim-sound-timing.json`), with `WSH1_OFF_HOLD_LEAD` (:3239) for OFF; the -3 on T2Z s1571 d26 is a different step, so check whether the 29-row wait is only after a hit-all (`DoHitAllWithUndergroundBonus`) loop. Expected ON about -30 (the -3 is D4-like). Lab shape: none for Focus Band at 1 HP (needs an Earthquake / hit-all against a Focus Band holder, eqh1 / cbf1 Earthquake labs are the template). Left: not named.
5. **Rest + Chesto Berry cure, then the foe's strike (T2Y s4287 d23, ON, mass 36).** The Rest chain and Chesto are exact through ROM `BerryCureSlpRet+0xf` (811); the foe's Ice Beam SE 183 is -3 (883 / 886, 893 / 896, ...). Engine: message 823, move-animation 849. Site: the held-item cure tail `HELD_ITEM_EFFECT_AFTER_STATUS_NOMINAL_PRESENT` use at `battleResolutionPresentation.ts:9295` (`berryCureSlp`, :8661) and the move-end gap after `BERRY_CURE_SLP_STATUS_FRAMES`. Expected ON -36 (single window; the frs1 / cbr1 Chesto +1 residual is a different row). Lab shape: `bdt1-rest3-*`, `hih1-chesto-*`, `hyp1-*-chesto-*` (no Rest + Chesto + foe strike lab). Left: named in frs1 Left (3) as "the foe's strike after a foe Rest is unlabbed", partly (that item is the foe's Rest; this is the player's Rest + Chesto).
6. **Ingrain heal after a low-HP hit (T2T s9180 d13, ON, mass 36).** SE 142 -4 on all seven plays (739 / 743, 745 / 749, ...); the preceding hit SE 13 exact, SE 90 +1. ROM `IngrainTurnHeal+0x7` 716 -> first SE 743 (27 rows); the engine's general-animation cmd 705 -> SE 739 (34 rows, started 11 earlier). Site: `INGRAIN_HEAL_COMMAND_FRAMES` = 198 (`battleResolutionPresentation.ts:210`) and `WSH1_OFF_HOLD_LEAD` (:3239; `B_ANIM_INGRAIN_HEAL: 0`) or the ON equivalent of the end-turn hold. Expected ON -36. Lab shape: `etp1-ingrain-{on,off}`, `mechanic-ingrain-*` exist; re-run them on the ON low-HP-hit prefix (SE 90 present). Left: not named.
7. **Mirror Coat KO faint cry, ON (T2T s2882 d3, s6096 d12; mass 34).** SE 16 -7 relative to the (+2) hit SE (probe s6096 d12: ROM `FaintTarget+0x7` 841, SE 16 842, engine 837 = -5 absolute; hit SE 13 627 / 625 = +2, SE 207 559 / 556 = +3); OFF exact. Site: `faintScriptPreCryFrames` (:842) for a `FaintTarget` whose anchor sits in `BattleScript_EffectMirrorCoat` (see `itemHealAfterMirrorCoatHit` :3349 for the same label); expected ON -34 (two seeds, one corpus). Lab shape: `mechanic-fixed-damage-mirrorcoat-hit` (not KO); a KO variant (low-HP target, foe special hit first) is needed. Left: not named.
8. **Present then Slash (T2Y s4954 d0, ON, mass 30).** Present's damage hit SE 13 -3 (241 / 244), then Slash SE 136 -10 absolute (348 / 358, 354 / 364): the span between is 7 rows short (the Present result, then the foe's action). Site: the Present hit chain (no Present branch in `battleResolutionPresentation.ts`; `BattleScript_EffectPresent` goes through the generic hit path) and the foe-action gap before Slash. Expected ON -30, single seed. Lab shape: `aud262-present-player-on`, `aud262-presentheal-player-on`, `mechanic-present-*` exist (damage branch only).

### Rejected / not leads

- Speed Boost, Destiny Bond, NVE, Focus Band are the only groups with 2+ corpora left after the exclusions; the rest of the tail is single seeds or +-1 constants (D4: `ctl-hit:13@move-animation` +-1 x31, `start` +-1 x64, `ctl-chain:16@faint` +-1 x44, `ctl-hit:12` -1 x34).
- Excluded or measured negative: see the list under "Ranking method".

### Tools and verification

- New `tools/integration/t2k20/`: `run.sh`, `queue.sh`, `anq.sh`, `totals.py`, `rank.py`, `permv.py`, `wins.py` (sed copies of t2k19), and `prevstep.py` (step histogram by previous-command class).
- Probes: `tools/integration/t2k4/probe.sh` through `/tmp/t2k20-probe.sh` (not committed), spans -40:900 .. 1900, at most two ROM jobs at a time; logs `probe-p1.log` .. `probe-p17.log` and `an-<corpus>/p/<scene>/<seed>-d<dec>.cmp.txt` in the evidence directory.
- The recipes were reverted before this commit: `git diff 662854552 -- src tests` is empty. No `npm test` / build / `test:gate` / census was run (measurement only, no `src` or `tests` change lands).

PAPERCUT: `queue.sh on` / `queue.sh off` run in parallel share `.score-<N>.sh` temp names, so the ON T2 cell failed and had to be re-run alone; per-scene temp names would remove the race.
PAPERCUT: a fresh worktree has no `.integration/`; the runners fail on the first write instead of creating it (also in t2k19).
PAPERCUT: `t2k4/probe.sh` defaults to SPAN -40:900 and cuts later windows; the default should follow the decision's last row (17 probes here, 4 reruns with a longer span).
PAPERCUT: the pending recipes disagree on the patch root (scf2 `src/...` from `workspace/`, the others from the worktree root); one `git apply` root would let rec4 apply all six in one loop.
PAPERCUT: the `step` column of `rank.py` / `wins.py` is relative to the previous window while the probes print absolute offsets; the two signs differ for the same window (Dig +3 vs -3); a column named `abs` next to `step` would stop the confusion.
PAPERCUT: every measurement step is a sed copy of the last (t2k18 -> t2k19 -> t2k20); a `STEP=` parameter on one shared runner removes the copies and the hard-coded previous-step mass dictionary in `totals.py`.

## msx1 (integration lane; Scene ON :8012 first, OFF :8014 checked): rsx1 "Left" -- Moonlight / Synthesis body SEs (landed), Explosion / Self-Destruct attacker print (already exact)

Base `662854552` (engine src == `ddf067cca` plus the rec/fix folds). Commits: labs (`mklabs.py` + `msx1-*` labs), rule `4900c8031`, aud242r re-pin, weather labs. Evidence: `.integration/evidence/msx1/` (git-ignored; `lc1`..`lc4`, `w1`, `off1`, `ex1` / `ex2` labCompare runs, `base/` and `after/` corpus scores, `census/`, `gate.log`, `typecheck.log`, `rule.patch`). Labs are written by `tools/integration/msx1/mklabs.py` (overrides.parties, three legal-shape mons per side, all four foe slots the same move, A taps after each prompt; labs only need Rattata / Gloom / Skiploom / Groudon / Kyogre stats, no Tackle / Scratch / Pound).

**(1) Moonlight 236 / Synthesis 235 body SEs (Scene ON, `usedMoveBodySoundLeadOf` via `HEAL_BODY_SOUND_EXTRA_LEAD`).** Factory sets: Moonlight in 4 frontier mons (Oddish 102, Gloom 167 / 272, Vileplume 394), Synthesis in 13 (Skiploom, Jumpluff, Bellossom x2, Roselia, Tropius, Victreebel x2, Exeggutor, Venusaur, Meganium, Shiftry, Vileplume), Morning Sun and Slack Off in none. Labs (all `--match-damage`, damage `same` in every one; rows from `labCompare.sh`, ROM rows of `BattleScript_PresentHealTarget+0x1` ex A, the animation scripts `Move_MOONLIGHT` / `Move_SYNTHESIS` of `data/battle_anim_scripts.s`; the heal script is the shared `BattleScript_EffectSynthesis` label, `BattleScript_AlreadyAtFullHp` for the fail turn):
- `msx1-{moon,syn}-{pl,foe}-{fast,slow}-on` (player / foe user, user faster / slower than the Seismic Toss, fail print at full HP on turn 1 for "fast", heal on turn 1 for "slow"), `msx1-{moon,syn}-{pl,foe}-sun-on` and `-foe-rain-on` (Groudon Drought, Kyogre Drizzle: the heal amount, hence the hp bar length, changes), and the older `etp3-{moonlight,synthesis}ls2-on`, `aud242r-moonlight-player-on`.
- ROM vs engine (before): Moonlight: SE 211 (`SE_M_MOONLIGHT`, the first body SE after the `setalpha` / `simple_palette_blend` / `waitforvisualfinish` head) and SE 179 (HealingEffect's `SE_M_ABSORB_2`) both ENG +4 in every lab (ROM e.g. 1119 / 1376 vs ENG 1123 / 1380; the 257-row gap between them is exact). Synthesis: SE 140 (`SE_M_MEGA_KICK`) and SE 179 both ENG +1 in every lab (ROM 1085 / 1167 vs 1086 / 1168). The Synthesis / Moonlight sparkle rows between them and all prints, hp rows and Seismic Toss rows were already +0. Morning Sun (`etp3-morningsunls2-on`): ENG has no live body adapter for mv234 (SE 228 x4 + 179 missing, the following rows +94), not in any Factory set, not touched.
- Rule: `HEAL_BODY_SOUND_EXTRA_LEAD` (rsx1's map, Recover 105 / Milk Drink 208 at 2) gains Synthesis 235 -> 1 and Moonlight 236 -> 4 ticks of extra body sound lead on the generic clock. Labs after: all 17 labs above exact (mass 0; before 2 per Synthesis lab, 8 per Moonlight lab with one heal, 16 with two). Scene OFF is untouched by construction (`usedMoveBodySoundLeadOf` returns 0 first; OFF twins of `msx1-moon-pl-slow-on` / `msx1-syn-foe-fast-on` exact, 2/2 SEs, damage same).
- Pin: `tests/msx1HealBodySounds.test.ts` (6 labs, ROM frames of both SEs; fails without the change: 1086 vs 1085, 1127 vs 1123, 433 vs 429, ...). `tests/aud242rMoveAnimSounds.test.ts` moonlight-player deltas re-pinned `[-4, -4]` -> `[0, 0]` after reading its ROM rows (1121:211, 1378:179 = labCompare ROM rows of `aud242r-moonlight-player-on`).

**(2) Explosion / Self-Destruct attacker's own "fainted!" print: already exact on the base.** `rsx1-{ex,sd}-{player,foe}-on` in both scenes: PRINTS exact 3/3 and SUMMARY mass 0, the `BattleScript_FaintAttacker+0xc` print is ROM 616 / ENG 616 (ex) and 536 / 536 (sd); ofr1 (`ef3c42ba6`) landed it after rsx1 wrote the "-2". The rsx1 "Left" line is stale; nothing to change.

**Numbers** (Scene ON mass, base `662854552` -> final `9b4a6dd9b`; seeds aligned 25 for T2, 12 for each of the others, both arms): T2 1,489 -> 1,489; T2X 803 -> 803; T2Y 718 -> 718; T2Z 891 -> 875; T2W 1,286 -> 1,286; T2V 1,371 -> 1,367; T2U 489 -> 489; T2T 535 -> 533. No corpus worse. Held-out T2S (check only, windows not read): 1,724 -> 1,718. The three windows that moved are Moonlight / Synthesis windows; the other six corpora hold no heal-body window that changed. Census 0..199 both scenes vs `ddf067cca`: eventsDigest + error identical 200/200 (ON: 0 changed commands, sound / timing fields only; OFF: byte-identical shards 2/2). Importer tests (219 files: every tests/ importer of `battleResolutionPresentation`, rsx1's list, `randomRoundSoak*`, `lbrd`, `aud242*` / `aud261*` / `etp3*`): all pass after the one re-pin. `npm run test:gate` 361 files / 2,851 tests pass; `npm run typecheck` clean (4 min 26 s). No move animation script or `moveAnimSounds.ts` touched (battleSoundTable `--check` current; fam1 not needed). No `src/data` table touched (no iu120 mirror).

**Left.**
- Morning Sun 234 has no live body adapter (no SE, the next rows +94); in no Factory set, so only a lab (`etp3-morningsunls2-on`) exists.
- The source of the +4 (Moonlight) / +1 (Synthesis) is a measured per-move constant on the generic body clock (like Recover's +2); the head rows of `Move_MOONLIGHT` (`simple_palette_blend` delay 1 over 16 steps + `waitforvisualfinish`) are the likely owner, not decomposed.
- Slack Off (no Factory set) is unlabbed.

PAPERCUT: `rsx1/run.sh` + two parallel 5-corpus loops in one foreground call overran the 600 s tool timeout and got auto-backgrounded while the tree was reverted for the base arm, ~10 min lost to waiting on it by hand (split the nine corpora over two calls).

## dbk1 (t2k20 leads 2 and 7, ts lane, base 55591e17b)

**Lead 2: the Destiny Bond KO chain's faint cry (commit c60792dda).** Labs `tools/battle-lab/dbk1-db-{se,ef}-{plr,foe}-{on,off}.json` (generator `tools/integration/dbk1/makeLabs.py`): a fast Destiny Bond x4 user (se = Arcanine L50, Surf is super effective; ef = Ninjask L15) is KO'd by Slowbro's Surf, plr / foe = which side owns Destiny Bond. ROM chain: `HitFromAtkAnimation+0x8` healthbarupdate (+0xf resultmessage) -> tryfaintmon -> `DestinyBondTakesLife+0x3` printstring PKMNTOOKFOE (+0x11 the attacker's hp bar, +0x13) -> `FaintAttacker+0x7` cry SE 16 (+0xc "fainted!") -> `DBTL+0x1a` -> `FaintTarget+0x7` cry. Two separate shifts, both in the print: (a) the print starts late: the lead is the kernel execution gap from the anchor (health-bar-update, or the result message less its 64-row wait) plus the 2-row controller pick-up (`DESTINY_BOND_PRINT_PICKUP_ROWS`; ef +9, se +4 rows); (b) its waitmessage holds 2 rows longer (`DESTINY_BOND_PRINT_HOLD_ROWS`). The second faint needed no change: in a corpus the press phase carries the first print's error into it (T2U OFF's -17 went away on its own). ROM SE 16 first / second: ef-plr-on 978 / 1114, ef-foe-on 982 / 1114, ef-plr-off 708 / 834, ef-foe-off 712 / 834, se-foe-on 1939 / 2074, se-plr-off 1388 / 1514, se-foe-off 1389 / 1514 (all engine-exact now; ENGINE_RNG_SEED 13 / 26 for the se labs; the engine's se-plr-on lab carries a 40-frame tap-phase artifact, not pinned). Numbers (mass, ON / OFF): T2Y 713 / 114 -> 691 / 92, T2U 482 / 157 -> 470 / 111; no other corpus moves (T2S held out 1,594 / 269 vs 1,600 / 269 base, the -6 is msx1).
**Lead 7: the Mirror Coat KO's FaintTarget cry, ON (commit d9ddac667).** Labs `dbk1-mc-{foe,plr}-{on,off}` (Abra L50 Surf vs Wobbuffet Mirror Coat x4; the doubled hit KOs Abra). ROM ON (foe): hp bar `HitFromAtkAnimation+0x5` opens 441, SE 13 440, bar end 476, `FaintTarget+0x7` SE 16 651; the engine's leadless mv243 body ended 5 rows early (hit cmd 436, hp 471, faint 572 -> SE 16 646). Rule: `LIVE_MOVE_LEADLESS_TAIL_ROWS` gets 243 -> 5 (hit / hp / faint commands on the ROM rows; SE 16 and the "fainted!" print exact, 651 / 659 ON); the hit SE anchor spends the tail (`battleHitSounds.ts`), and shb1's `HELD_ITEM_AFTER_MIRROR_COAT_LEAD_ROWS` 6 -> 1 (that +6 was hiding the same 5 rows; t2k16-mirror-on back to mass 6 exact). Labs dbk1-mc-{plr,foe}-on mass 10 -> 5 / 8 -> 3; OFF exact before and after. T2T ON 430 -> 410; every other corpus ON unchanged. Counter shares nothing: Counter (68) has no leadless-tail row, the ON counter labs (aud242e-counter-player-on, lead2-counter-player-on) are exact. The +2 hit SE 13 is NOT the same shift: it is a separate constant (SE 13 stays 442 vs ROM 440 because the SE is scheduled from the hit command and cannot precede it; SE 207 is +1 in labs, +3 in corpora, so not one constant). Census 0..199 both scenes: eventsDigest identical 200 / 200 vs ddf067cca.
**Left:** SE 13 +2 and SE 207 +1 / +3 on the Mirror Coat hit (needs the SE scheduled from the body, before the hit command); Counter's ON hit labs (`mechanic-fixed-damage-counter-hit`, `prep11-audit-golem-physical2c-counter-player`) are mass 71 / 94 (a missing ROM-only SE, not touched); T2T ON -20 of the predicted -34 (the rest of the lead-7 mass is those SEs); OFF plr Mirror Coat lab has no matching seed (hp differs -65 / -61).
**Pre-existing failures (base 55591e17b):** `tests/aud252LossBallOpen.test.ts` seed 2230 (second SE -4 vs pinned -3) and `tests/animation/liveEndeavorAdapter.test.ts` (3 route tests, ages 0..83 vs 0..78).

## rec4 (ts lane, main tree): frs1 / asl1 / pft1 / pin1b / scf2 (a) / (b) landed, one commit per recipe

Base master `662854552` (engine `ddf067cca`). Commits: `b86181d70` frs1, `3beb6dea8` asl1 (on top of frs1), `01add00c4` pft1 (both rules; the Endeavor shape-A body lead got its Tier-1 pin, `tests/pft1EndeavorBodyLead.test.ts`; apx221 Endeavor rows 73 -> 84), `9163512ac` pin1b (rewrites itm1's generic-age assertion in `tests/pau5SwitchInEntry.test.ts`), `baf6502f6` scf2 (a), `7ca62f2d9` scf2 (b), `2d1590684` typecheck fixes (no behavior change). The worker was killed (exit 143) during its final `test:gate`, before this section; the supervisor wrote it from the worker's evidence (`.integration/evidence/rec4/`), checked the census and ran the full suite on the merge.

Nine corpora, ON / OFF mass, `ddf067cca` -> `2d1590684` (0 missing / 0 extra, 25 / 24 aligned for T2, 12 for the others; `.integration/evidence/rec4/final/`): T2 1,489 -> **1,417** / 235 -> **231**; T2X 803 -> **773** / 262 -> **262**; T2Y 718 -> **713** / 116 -> **114**; T2Z 891 -> **816** / 149 -> **147**; T2W 1,286 -> **1,228** / 140 -> **134**; T2V 1,371 -> **1,326** / 243 -> **241**; T2U 489 -> **482** / 161 -> **157**; T2T 535 -> **432** / 92 -> **92**; held-out T2S 1,724 -> **1,600** / 271 -> **269**. Eight tuning corpora ON 7,582 -> 7,187, OFF 1,398 -> 1,378 (identical to t2k20's stacked-recipe measurement).

Census 0..199 vs `ddf067cca` (`rst197CensusDelta.py --digest`, base `.integration/validation/sv-20261130/census/`): eventsDigest + error identical 200 / 200 both scenes, 0 type-sequence changes (ON 39 battles' commands changed, OFF 8). No battle-rule change.

Left: each recipe section's own "Left".


## nve2 (integration lane; Scene ON :8012 and OFF :8014): t2k20 lead 3 (the action after a not-very-effective hit) and lead 4 (Focus Band SE 171)

Base fold-a `41b3bee93`. Commits: labs `7f96e2fc8`, rule `7a156761d`, nve3 labs `01cc82431`, Focus Band labs `adb527102` / `8d431d744`. Evidence: `.integration/evidence/nve2/` (git-ignored: `lc1`..`lc6`, `ra` / `rb` after / before labCompare runs, `n3`, `fb*`, `sc-base/` and `sc-after/` corpus scores, `census/`, `ruleA.patch`). Labs are written by `tools/integration/nve2/mklabs.py` (nve2 / nve3) and `mkband.py` (fbd1 / fbd2 / fbd3); `winrows.py RESCORE_DIR SEED SCENE D` prints one window's aligned sound rows.

**Labs (all labCompare `--match-damage`, ROM rows named).**
- `nve2-{fw,dk}-{nve,neu,se}-{dig,wg}-{on,off}` (24): the player's Rattata L100 hits once with Flame Wheel (Fire) or twice with Double Kick (Fighting) at a Blastoise / Rattata / Venusaur (not very effective / neutral / super effective), then the foe's Dig or Water Gun. `nve2-fwlo-{nve,neu,se}-{on,off}` (6): Shuckle with Leftovers, the Leftovers heal print after the hit. `nve3-qa-{nve,neu}-{rb,dk,wg}-{on,off}` (12): the foe's priority Quick Attack at the player's Rhyhorn (NVE) / Venusaur, then the player's Rock Blast / Double Kick / Water Gun (T2U s2058 d9's order).
- Scene OFF multi-hit, then another action (`nve2-dk-nve-wg-off`, ENGINE_RNG_SEED 29): ROM `BattleScript_MultiHitPrintStrings+0x1c` print 383, next action's `BattleScript_HitFromAtkString+0x1` print **478**, its Water Gun hit SE 13 at **546** (`HitFromAtkAnimation+0x3`); the engine printed 474 / SE 542 (-4), the T2T s5779 d6 / s8651 d8 OFF -4. The Double Kick SE-effective control (`nve2-dk-se-wg-off`) and the older mhe1-dk-{a,b,c,d}-off labs are unchanged by the rule (PRINTS mass 11 / 9 / 1 / 53 before and after).

**Rule (Scene OFF only).** mhe1's `MULTI_HIT_RESULT_TO_HITS_PRINT_ROWS` gave 4 rows back on the OFF `STRINGID_HITXTIMES` hold because the chain after it (the end-turn Leftovers print, ROM lab mhe1-dk-c-off, 750) was exact without them. That fit holds only when the end-turn tail follows; before another action (the next message is `ACTION_TRANSITION_NEXT_PRINTS` or a charge opener) the ROM hold is the full 64 (ROM next print 478 = HITXTIMES print 383 + 21 text rows + 1 + 64 + script rows). `nextMessageIsActionHead` now keeps the give-back for the tail only. Scene ON is untouched by construction (`multiHitLoopSceneOff`), and the census confirms it.

**Pin.** `tests/nve2OffMultiHitNextAction.test.ts` runs the lab through the engine: hit SEs 12 / 12 / 13 at 107 / 220 / **546** (fails without the change: 542).

**Numbers (Scene OFF mass, exact / offset / missing / extra, base -> final `8d431d744`; aligned seeds 24 for T2, 12 for each of the others, both arms).**

| corpus | base | final |
|---|---|---|
| T2 | 976 / 157 / 0 / 0, 235 | same |
| T2X | 397 / 109, 262 | 398 / 108, 258 |
| T2Y | 394 / 68, 116 | same |
| T2Z | 478 / 74, 149 | same |
| T2W | 522 / 107, 140 | same |
| T2V | 447 / 95, 243 | 447 / 95, 247 |
| T2U | 358 / 65, 161 | same |
| T2T | 446 / 58, 92 | **452 / 52, 68** |
| T2S (held out, check only, windows not read) | 412 / 117, 271 | same |

T2V is +4 in one window, over the +-2 line: T2V s2746's first action is a Double Kick and the next is the player's Giga Drain (202), whose first hit SE 13 is +9 late on the base (the Giga Drain constants of the do-not-fit list); the removed give-back had masked 4 of the 9, now +13. The T2V exact count is unchanged. Scene ON was not re-scored: the changed code is gated on `multiHitLoopSceneOff`, and the census below shows 0 of 200 ON battles with a changed command. Census 0..199 (`LSD194_CENSUS_JOBS=2`, ddf067cca vs `adb527102`, trees removed): eventsDigest + error identical 200/200 in both scenes; ON 0 changed commands, OFF 11 battles changed (the multi-hit timing). Tests: 59 files / 1,111 tests (every importer that names multi-hit, mhe1 / mhf1 / mhc1 / oxr, plus `randomRoundSoak*` and `lbrd`), 19 files / 114 tests (the script-running list ais2, ais5, hse2, snd1, aud252, aud248, sa125, sag130, offs152, fsl1), `npm run typecheck`, `npm run test:gate` (361 files / 2,851 tests): all green. No table, `anim-sound-timing.json` or `moveAnimSounds.ts` was touched (no iu120 mirror, `battleSoundTable --check` or fam1 run needed).

**Lead 3, the single-hit part: no rule, measured.**
- Flame Wheel then Water Gun / Dig (`nve2-fw-nve-{wg,dig}-{on,off}`): the next action is -1 after the not-very-effective hit in both scenes (and in the Leftovers tail, `nve2-fwlo-nve-*`); the neutral and super-effective controls are exact. The Dig corpus -3 is that -1 plus the -2 every Dig head shows after any hit (`nve2-fw-neu-dig-on`).
- The foe-first orientation does not reproduce it: `nve3-qa-nve-wg-{on,off}` (Quick Attack NVE, then the player's Water Gun) is as exact as its neutral twin, and the older Karate Chop NVE labs (bht1-nve-*) are exact. A blanket +1 on the NVE hold would break those, so it was not landed; the -1 is Flame Wheel / player-first specific or a D4-like phase. The Rock Blast windows (T2U s2058 d9: after Quick Attack's SE 12, the three Rock Blast SE 14 are -3) are not reproduced either: a Rock Blast next action has a random hit count and its damage never matched on 0..255 (`nve3-qa-{nve,neu}-rb-*` are damage-unmatched, not evidence).

**Lead 4, Focus Band SE 171: no rule, T2W s5281 d2 not reproduced.** Labs: `fbd1-{eq,st}-s1-{on,off}` (Rhydon L100 Earthquake / Strength at a foe Magikarp L5 holding the band; the band activates on ROM lab seed 1), `fbd2-eq-s12-{on,off}` (the holder is the player's), `fbd3-rs-s17-{on,off}` (Shedinja, 1 hp, Rock Slide). With an engine seed whose run also activates the band and has no critical hit (ENGINE_RNG_SEED 12 for the Earthquake labs; `--match-damage` alone picked seed 2, a critical hit whose capped damage -17 coincides with the survive-at-1 delta: not evidence), SE 171 is ROM 364 / ENG 363 (fbd1-eq), ROM 368 / ENG 367 (fbd2-eq), ROM 296 / ENG 295 (fbd3-rs): -1 everywhere, the playanimation row and its first SE coincide (ROM `FocusBandActivates+0x7`, anim start at the same frame). In T2W s5281 d2 (ROM `5281-d2.cmp.txt`) the SE is 29 rows after `+0x7` (534 -> 563) and the animation lasts 151 rows instead of 121; the holder is already at 1/145 (hp command 1>1) with no SE 90 in the window. The engine's 29-early SE is therefore a context the labs do not have (a holder that is already at 1 hp with the low-hp alarm running is the candidate; it needs a two-turn lab with two 10 % band rolls). The single-target contrast `fbd1-st-s1-on` is confounded by Strength's missing body adapter (hit SE ENG -74).

**Left.**
- The OFF Leftovers heal print after any effectiveness print is +4 (not very effective) / +5 (super effective) late (nve2-fwlo-*-off).
- The OFF Dig charge print after a hit is -43 / -103 in `nve2-*-dig-off` (not decomposed).
- Single-hit NVE next action -1 (Flame Wheel, player-first); Rock Blast -3 after Quick Attack (T2U s2058 d9); a damage-matched neutral Double Kick control needs `--max-seed 255`.
- Focus Band: a two-turn lab (first band survive leaves the holder at 1 hp, second Earthquake survives it) to reproduce T2W s5281's +29.
- T2V s2746: the Giga Drain +9 / +13 first hit SE.

PAPERCUT: `labCompare --match-damage` accepts a seed whose hp deltas agree only because a survive-at-1 / KO cap makes every roll's delta equal (a critical hit reproduced a Focus Band delta); a flag requiring the engine run to match the ROM's message ids too would have saved a misleading table.
PAPERCUT: a ROM lab's "seed" (the lab file) and ENGINE_RNG_SEED are different RNG streams with no mapping, so a 10 % event (Focus Band) needs 10-30 ROM probes of ~40 s each; a `labCompare --rom-only` loop over lab seeds printing the labels seen would shorten that.
PAPERCUT: `labCompare` prints the first-glyph PRINTS table with "extra" rows for engine messages that have no glyph (empty result boxes); marking them `(empty)` would stop them looking like regressions.

## spb2

**Target (t2k20 lead 1): the Speed Boost end-of-turn chain after a head with no hit animation (a missed move).** Labs `tools/battle-lab/spb2-kc-{player,opponent}-{on,off}.json` (generated by `tools/integration/spb2/makeLabs.py`, seed 1): a faster Speed Boost Ninjask digs (charge turn), the foe's Karate Chop misses the digger, Speed Boost fires, turn 2 is the Dig strike. Runners for the nine corpora: `tools/integration/t2k20/` (copied from the t2k20 branch; `run.sh` writes a per-scene temp score script so ON and OFF queues can run together).

**ROM rows (spb2-kc-player-on, M = `BattleScript_MoveEnd+0x0` after the missed move, 500).** `BattleScript_PrintMoveMissed+0x1` / `MoveMissed+0x2` prints, MoveEnd+0x0 at M, `BattleScript_SpeedBoostActivates+0x0` at M+8, `+0x7` playanimation at M+9, SE 239 at M+13 (513); `+0xa` print first glyph M+87; `BattleScript_MoveEnd+0x9` at M+190; `EffectSemiInvulnerable+0x0` at M+204; the Dig strike's `HitFromAtkString+0x1` at M+216, SE 141 at 772. Engine before: stats-change command at M, SE at M+7 (-6), Dig strike SE 141 -6, SE 13 -7. OFF lab: SE 239 350 / 349 (-1), the next turn's first hit SE 13 610 / 612 (+2). Corpus (T2X s4037 d20 / d30, the only real Speed Boost-after-miss window in the nine corpora: the t2k20 T2Z s1571 d19 / d20 and T2V s2174 d7 windows are Speed Boost-free, their previous SE 239 is Cosmic Power / Flatter): ON SE 239 ROM M+13 vs engine -6, the chain's next message equal to the ROM's `EffectSemiInvulnerable`, SE 141 -3, SE 13 -4; OFF SE 239 -1, next first hit +5 / +6 / +7.

**Rule (`battleResolutionPresentation.ts`).** (1) Scene ON: `insertSpeedBoostAfterPrintPause(events, commands, sceneOn)` now also runs ON; for a `BattleScript_SpeedBoostActivates` stats-change whose head (past the MoveEnd sprite receipts) is the `STRINGID_ATTACKMISSED` print (`speedBoostAfterMissHead`) it inserts `SPEED_BOOST_AFTER_MISS_PAUSE_ROWS_ON` = 6 move-animation rows before the stats-change command (MoveEnd+0 -> SpeedBoostActivates+0 8 rows, playanimation +9, SE +13; the engine's own start-to-SE is 7). (2) Both scenes: `speedBoostMissTurnEndTrim` shortens the turn-end of a turn that ends on that Speed Boost print: ON `SPEED_BOOST_MISS_TURN_END_TRIM_ROWS_ON` = 3 (net chain end +3 after the 6-row move, which puts the corpus SE 141 / SE 13 on the ROM), OFF `..._OFF` = 6 (the corpus' next hit +5..+7 -> -1..+1). Berry / print-head / hit-chain Speed Boost paths are untouched: the 114 existing `sb` labs' engine output (`b4mEngine`, both scenes) is byte-identical before / after.

**Numbers.** Labs: spb2-kc-player-on SE 239 507 -> 513 (exact), Dig strike SE 141 -6 -> -3, SE 13 -7 -> -4 (hit 1 damage differs from the ROM's, later rows are not timing evidence); spb2-kc-player-off SE 239 -1 -> -1, next SE 13 +2 -> -4. Corpora (exact / offset / mass, 0 missing / extra): T2X ON 2174 / 517 / 773 -> 2180 / 511 / 728, OFF 397 / 109 / 262 -> 399 / 107 / 238; T2 ON 1417, OFF 235; T2Y ON 713, OFF 116; T2Z ON 816, OFF 149; T2W ON 1228, OFF 140; T2V ON 1326, OFF 243; T2U ON 482, OFF 161; T2T ON 432, OFF 92 all unchanged; held-out T2S (totals only, never read) ON 2253 / 717 / 1600 -> 2262 / 708 / 1552, OFF 412 / 117 / 271 -> 413 / 116 / 249. Census seeds 0..199 vs `ddf067cca` (`lsd194Census.sh` + `rst197CensusDelta.py --digest`, 2 jobs): eventsDigest + error identical 200 / 200 in both scenes. Tests: the 217 importers of `battleResolutionPresentation.ts` plus `randomRoundSoak*` and `lbrd` pass; `randomRoundSoak.test.ts` "full" seed 0 frames re-pinned 41841 -> 41833 (the trajectory has one OFF Speed Boost-after-miss turn end, -6 plus a press-phase -2; same turn 25 / battle 2 / roundLost). Pin `tests/spb2SpeedBoostMissHead.test.ts` (ON SE 239 513 / SE 141 769, OFF SE 239 349 / SE 13 606; both fail without the patch: ON received 507 / 766, OFF SE 13 612). `npm run test:gate` 361 files / 2851 tests pass.

**Left.** (a) Lab vs corpus boundary conflict: after the SE the Dig lab's ROM boundary is 3 rows longer than the T2X corpus' in both scenes (the lab's ROM replay has the opponent AI's choose-move exchange, ex2 flips at MoveEnd+0x9; the corpus has none, or the next turn there is menu-driven instead of a locked Dig strike), so the rule follows the corpus and leaves the ON lab's Dig strike SE 141 / SE 13 -3 / -4 and the OFF lab's next SE 13 -4 (was +2). The evidence is one seed (T2X s4037, 2 decisions) plus the labs; an independent miss-head Speed Boost seed would settle the 3-row choice (no census seed has one either: digests identical). (b) The opponent-side labs' turn 2 is menu-press driven (SE 239 -6 / -1 confirmed, boundary not measured). (c) Plain-accuracy-miss heads with no MoveEnd sprite receipts take no pause (`first === at` in the inserter), unmeasured. (d) `npm run typecheck` fails on master HEAD 9163512ac (7 errors: `battleResolutionPresentation.ts:8994` status-animation timing, `asl1AsleepHitSe`, `frs1AsleepNextAction`, `pft1EndeavorBodyLead` tests), none from this step. Evidence: `.integration/evidence/spb2/`.

**Lead 6 (t2k20: Ingrain heal after a low-HP hit, SE 142 -4): measured, not reproduced, no rule.** `tools/integration/spb2/makeIngrainLabs.py` -> `spb2-ing-kc-{on,off}` (slow Lileep Ingrain, Machamp Karate Chop; Cross Chop / Brick Break dropped: no aligned ROM order). `etp1-ingrain-on` itself is exact (SE 142 x8 + print, mass 0). With `--match-damage` (engine seed 0 reproduces the ROM's two hp changes, the hit leaves the Ingrain user low) the SE 142 train is -2 (ROM 690 vs ENG 688, print 854 / 852), not the corpus' -4, and the hit print is -4 (`HitFromAtkAnimation+0xf` 566 / 562): ROM `IngrainTurnHeal+0x7` is 124 rows after that print against the engine's 126, so the lab's remainder is the hit-print offset plus 2, not a fixed heal-command constant; the ROM's action order in this lab also differs from the engine's (ROM shows `BattleScript_EffectIngrain` prints first; table rows 1-3 are +48 / +42 and are order, not timing evidence), so the shape has not been proven the corpus' (T2T s9180 d13: SE 90 low-HP beep present). Not touched: `INGRAIN_HEAL_COMMAND_FRAMES`. Left: a lab whose ROM order equals the engine's (Ingrain already active, a foe hit that leaves the user low, `--match-damage`), then re-measure the SE 142 start against `IngrainTurnHeal+0x7`.

## fix3 (side lane, base fold-b b54661503): the 4 full-suite failures on master 55591e17b, both re-pinned test-side; no src change

Evidence `.integration/evidence/fix3/` (git-ignored). `git diff b54661503 -- src` is empty, so the census / corpus gates do not apply.

- **(1) `tests/animation/liveEndeavorAdapter.test.ts`, route seeds 58 / 38 / 52 (ages expected 79, received 84): the test-side model was stale, the engine is right.** pft1 (01add00c4) made Endeavor 283 a shape-A body. Its lead is the kernel's script distance (`moveAnimationScriptLeadTiming`: `bodyLeadFrames` = 10 on all three routes, printed from the command), not the helper's default 5: `tests/helpers/iu120Rows.ts` already listed 283 in `SHAPE_A_RULE_IDS` (+5 lead, +1 tail = 79) but not in `SHAPE_A_LEADS`. Added `[283, 10]` -> 84 rows (68 live + 3 pre + 2 post + lead 10 + tail 1), the same 84 pft1 pinned in apx221 (census 415 / 419). ROM row: the lead puts the body at the ROM position, lab `pft1-endeavor-o-on` exact 8 / mass 0 (SE 167 at 75 / 99, SE 134 at 83, SE 139 at 109, hit SE 13 at 138; pinned by `pft1EndeavorBodyLead.test.ts`, green). Move_ENDEAVOR (battle_anim_scripts.s:3789) is the 68-row body the test already pins; no row the ROM does not animate was added (the 5 extra rows are the pre-body lead, not extra active body ages; `adapterActive` stays true on every age).
- **(2) `tests/aud252LossBallOpen.test.ts` seed 2230 select SE (-3 expected, -4 received): bisected to frs1 `b86181d70`** (662854552 and its parent pass; b86181d70 and 3beb6dea8 fail identically, so asl1 / pft1 / pin1b / scf2 / msx1 are not involved). Not an engine row move: `engineRows` runs `soundCensusRomReplay` without a ROM drive, where `dismissPress` dismisses a message on the first even ABSOLUTE frame at or after it becomes acceptable. frs1's later action after the SLP head shifts the whole run's absolute frames by +5 (last decision commit 21011 -> 21016; menu opens 5693 -> 5694 .. 20999 -> 21004), flipping the parity. The engine's accept moment is 554 rows after the commit in both trees (A presses at absolute 22126 before / 22130 after, both even); the sampled row went 555 -> 554. ROM select = 558, so the parity-free residual is -4 (the engine's loss message is acceptable 4 rows before the ROM's accept; the faint SE row 518, the item effect's five SEs 579 .. 747 and SE_BALL_OPEN -1 are identical before / after, frs1 is ROM-lab-proven). Direction: ROM-wise nothing moved; the earlier -4 -> -3 re-pins (2026-11-22, 11-29 "press phase") were the other parity of the same artifact. Pin now `[0, -4, 0 x5, -1]`, comment in the test names the mechanism. A parity-free test (ROM drive, or a pin on the accept row) is the real fix; not done here.
- **(3) The wider net on the fold-b base (nve2 + spb2 on top): 210 test files, 1,922 tests, all green** (every file importing `src/engine/battleResolutionPresentation.ts`, `tests/randomRoundSoak*.test.ts`, `tests/lbrd.test.ts`, and the script runners ais2 / ais5 / hse2 / snd1* / aud252 (3 files) / aud248 / sa125 / sag130 / offs152 (2) / fsl1; 6 chunks of 35 files, 2 vitest workers, `nice -n 10`; logs `run_00..05.log`). No re-pin needed from nve2 / spb2.
- **PAPERCUT (aud252):** the seed-2230 select row flips with the absolute-frame parity of any earlier engine timing change (three re-pins so far: -4 / -3 / -4); ~10 min of this step.

## lfl1 (integration lane; Scene OFF :8014 first, ON :8012 checked): nve2's Left, the OFF Leftovers print after an effectiveness print and the OFF Dig charge print

Base fold-b `a849eecfa`. Commit: rule + pin `5cb778f0e`. Evidence: `.integration/evidence/lfl1/` (git-ignored: `b-fwlo` / `a-fwlo` / `a-on` fwlo labs before / after, `base-ctl2` / `aft-ctl` control labs, `dig-now` / `dig-rows` Dig labs, `sc-base/` / `sc-after/` + `totals.txt` corpus scores, `census/`). No new labs: the nve2 labs (`nve2-fwlo-{nve,neu,se}-{on,off}`, `nve2-{fw,dk}-{nve,neu,se}-dig-{on,off}`) are the evidence.

**(1) Leftovers after a hit's effectiveness message (Scene OFF).** ROM rows, `nve2-fwlo-se-off` (Shuckle holds Leftovers; the player's Flame Wheel is the last hit): `HitFromAtkAnimation+0xf` print exec 409, wait end 431, `BattleScript_MoveEnd+0x0` 497, `ItemHealHP_End2+0x0` 506, `_Ret+0x0` 507, `Pausex20` 508 .. 540, `_Ret+0x7` 541, `_Ret+0xa` print 542 (first glyph 543). The engine's message hold ended at 495, then the end-turn item hold (`heldItemEffectOffHoldFrames`: executions 36 + the restart lead 15 = 51, behind two sprite-visibility rows) put the print at 548 (+5). The neutral twin has no message: hp bar end 401 -> MoveEnd 408 (7 rows) -> print 454, and the same 51 + 2 is exact there. After an effectiveness message the ROM's gap from the message's wait end to `MoveEnd+0x0` is 2 rows (the Shell Bell finding of ihm1 / t13a: `HELD_ITEM_AFTER_MESSAGE_LEAD_DELTA`), not the 7 the hp-preceded lead 15 is fitted on. The end-turn Leftovers restarts the script (lead 15, not the continue lead 9), so `itemHealAfterResultMessage` (continue lead only) never applied. Rule (`leftoversAfterHitMessage`, Scene OFF path only): a restart-lead `BattleScript_ItemHealHP_Ret` print whose previous message (past `MoveEnd` rows) is a `BattleScript_HitFromAtkAnimation` message takes the same delta 5.

Labs before -> after (print ENG - ROM): `nve2-fwlo-se-off` +5 -> **0** (PRINTS mass 5 -> 0); `nve2-fwlo-nve-off` +4 -> **-1** (mass 4 -> 1); the neutral twin `nve2-fwlo-neu-off` 0 -> 0. The NVE -1 is the do-not-fit single-hit NVE -1 (the ROM's "It's not very effective!" box runs 26 rows to the wait end against the engine's 24; MoveEnd is wait end + 66 in both): same offset as nve2's Flame Wheel next-action -1, not fitted. Scene ON twins `nve2-fwlo-*-on` unchanged (PRINTS mass 5 / 4 / 4, SUMMARY mass 20 / 20 / 15 before and after; the hold is the Scene OFF path). The rule fires in 7 of the ~57 other Leftovers OFF labs (engine-only trigger scan: bcm1-bounce-leftovers-plr, fmh1-fo-lefko, hic1-yawn-leftovers, lfo1-pl-s1, lfo1-pl-s3, plus the two nve2 labs); ROM-checked before -> after: bcm1 / hic1 / lfo1-pl-s1 / lfo1-pl-s3 identical, fmh1-fo-lefko PRINTS mass 167 -> 164. The other lfo1 / mhe1 / hih1 / hie1 / ihm1 / hyp1 labs do not reach the rule (no hit message before the end-turn print).

**Corpus: blind to it.** The Leftovers print and its hp bar carry no sound, and the next scored row is anchored at the next decision: Scene OFF, nine corpora, base -> after (exact / offset / missing / extra, mass; aligned seeds 24 for T2, 12 for each of the others): T2 980 / 153 / 0 / 0, 231; T2X 398 / 108, 258; T2Y 396 / 66, 114; T2Z 480 / 72, 147; T2W 528 / 101, 134; T2V 449 / 93, 245; T2U 362 / 61, 157; T2T 452 / 52, 68; T2S (held out, check only, windows not read) 414 / 115, 269: every arm identical before and after (the rule fires 10 times in T2W's OFF windows: debug count; no sound row moves). So it is a print-timing correction proven by the labs, with no corpus delta; Scene ON was not re-scored (the code is behind `NO_ANIMATIONS`; the census shows 0 changed ON commands).

**Pin.** `tests/lfl1LeftoversAfterHitMessage.test.ts` (engine run of `nve2-fwlo-{se,nve,neu}-off`, seeds 15 / 3 / 6): the Leftovers print command starts at 543 / 512 / 454; fails without the change (548 / 517 / 454).

**Census 0..199** (`LSD194_CENSUS_JOBS=2`, trees removed): ddf067cca vs `5cb778f0e` eventsDigest + error identical 200/200 in both scenes; against the fold-b base `a849eecfa`: ON 0 changed battles (byte-identical shards 2/2), OFF 14 battles changed commands (the Leftovers print hold). Tests: 60 files / 3,359 tests (every test naming Leftovers / ItemHealHP / heldItemEffect / HELD_ITEM_AFTER_MESSAGE, `randomRoundSoak*`, `lbrd`): green except `aud252LossBallOpen` seed 2230, the known base failure (the Received array is identical on `a849eecfa`); the script-running list (ais2, ais5, hse2, snd1, aud248, sa125, sag130, offs152, fsl1, aud252x2) 16 files / 109 tests; `npm run typecheck`; `npm run test:gate` (361 files / 2,851 tests): green. No table, `anim-sound-timing.json` or `moveAnimSounds.ts` was touched (no iu120 mirror, `battleSoundTable --check` or fam1 run needed).

**(2) The Dig charge print after a hit: not a rule, a table artifact.** The -43 / -103 (-42 / -100 neutral) of `nve2-{fw,dk}-*-dig-off` is the first-glyph alignment, not a timing error. ROM rows (`nve2-fw-neu-dig-off`): the foe's Dig `BattleScriptFirstChargingTurn+0x26` print exec 271 (first glyph 272), the turn's `MoveEnd+0x0` 362, and a print at `MoveEnd+0x9` 374 which is the next turn's action-menu prompt ("What will X do?"), a text printer the engine draws as menu commands, not a `message`. The engine has an extra message with no glyph (`STRINGID_EMPTYSTRING3`, 1 row, `0.7 message @230`) before the real Dig message (`0.9 message @272`, hold 64); the aligner pairs the engine's empty box (230) with the ROM's Dig print (272) and the engine's Dig print (272) with the ROM's menu prompt (372). Paired correctly the Dig print is ROM exec + 1 = engine in every lab: fw-neu 271 / 272, fw-se 352 / 353, dk-neu 462 / 463, dk-nve 525 / 526 (all the normal +1 of every print); fw-nve 307 / 307 (the single-hit NVE -1 again). The Dig `se`/SUMMARY rows are exact (mass 0) in all six OFF labs (`dig-now`, current engine, ENGINE_RNG_SEED 6 / 6 / 21 / 7 / 59 by `--match-damage --max-seed 255`; `nve2-dk-se-dig-off` needed no seed: its hp deltas equal the ROM's at the default seed). Nothing to fix, so no corpus Dig scoring was needed.

**Left.**
- Single-hit NVE next action / Leftovers print -1 (Flame Wheel, player-first; the ROM's NVE box runs 2 rows over the engine's 24 chars against SE's 1): the do-not-fit item stays; it would show as exact only with a per-message text-length correction that the foe-first labs (`nve3-qa-nve-*`) do not support.
- Corpus visibility: no sound row follows an end-turn Leftovers print, so S11 cannot tell the print timing; only labs / frame compares can (the 14 OFF census battles changed).
- Nothing else from nve2's Left was touched (Focus Band two-turn lab, Giga Drain +9 / +13, Rock Blast -3).

PAPERCUT: `labCompare` PRINTS rows pair the engine's empty boxes (`STRINGID_EMPTYSTRING3`) and the ROM's action-menu prompt (`MoveEnd+0x9`) as real prints, so a correct Dig / charge turn shows mass 140+ ("-43 / -103") and cost a decomposition (~15 min); marking empty engine boxes and the prompt row `(skip)` in `labCompare.py` would end it.
PAPERCUT: `labCompare.sh --reuse-rom` silently re-runs the ROM probes (2 per lab, ~45 s each) for every lab whose capture predates a probe-script change, so a 57-lab control pass timed out at 2 minutes and had to be killed by pid; a `--no-rom` flag that skips the lab instead would make an engine-only control scan safe (the work-around was an engine-only `b4mEngine.ts` trigger scan).

## t2k21 (ts lane, measurement only; no `src/` or `tests/` change): nine-corpus rescore (T2S in the set), residual ranking, ROM-probed source leads

Base master `c4a169522` (`git diff c4a169522 -- src tests` empty). Scoring: `tools/integration/t2k20/{run.sh,queue.sh}` with `SPB_OUT=.integration/evidence/t2k21`, all nine corpora x ON `:8012` / OFF `:8014`, 0 missing / 0 extra in all 18 cells. Ranking tools: `tools/integration/t2k21/{rank,wins,prevstep,totals}.py` (the t2k20 tools with `t2s` in the corpus lists). Evidence (git-ignored): `.integration/evidence/t2k21/` (`totals.md`, `rank-*.txt`, `an-<corpus>/p/on/*.cmp.txt`, `probe-p1..p13.log`).

### Totals (mass; t2k20 alongside)

| corpus (seeds) | ON exact / offset | ON mass | ON mass/matched | t2k20 ON | OFF exact / offset | OFF mass | OFF mass/matched | t2k20 OFF |
|---|---|---:|---:|---:|---|---:|---:|---:|
| T2 (25 / 24) | 4,841 / 1,036 | 1,417 | 0.24 | 1,417 | 980 / 153 | 231 | 0.20 | 231 |
| T2X (12) | 2,180 / 511 | 728 | 0.27 | 773 | 400 / 106 | 234 | 0.46 | 262 |
| T2Y (12) | 2,117 / 457 | 691 | 0.27 | 713 | 398 / 64 | 92 | 0.20 | 114 |
| T2Z (12) | 2,501 / 517 | 800 | 0.27 | 816 | 480 / 72 | 147 | 0.27 | 147 |
| T2W (12) | 3,321 / 871 | 1,228 | 0.29 | 1,228 | 528 / 101 | 134 | 0.21 | 134 |
| T2V (12) | 2,120 / 684 | 1,322 | 0.47 | 1,326 | 449 / 93 | 245 | 0.45 | 241 |
| T2U (12) | 1,553 / 283 | 470 | 0.26 | 482 | 366 / 57 | 111 | 0.26 | 157 |
| T2T (12) | 1,918 / 315 | 410 | 0.18 | 432 | 452 / 52 | 68 | 0.13 | 92 |
| T2S (12) | 2,268 / 702 | 1,546 | 0.52 | 1,600 | 415 / 114 | 247 | 0.47 | 269 |
| **8 corpora (no T2S)** | 20,551 / 4,674 | **7,066** | 0.28 | 7,187 (-121) | 4,053 / 698 | **1,262** | 0.27 | 1,378 (-116) |
| **9 corpora** | 22,819 / 5,376 | **8,612** | 0.31 | 8,787 (-175) | 4,468 / 812 | **1,509** | 0.29 | 1,647 (-138) |

The drop against t2k20 is the landed dbk1 / nve2 / spb2 work (T2X, T2Y, T2U OFF, T2S). T2S is the worst corpus (0.52 / 0.47 per matched row) and is where the open mass is.

### Ranking method and what is left

D4 / VBlank phase (|step| <= 2) is 59-84 % of every corpus's mass and is out of scope, as are the listed excluded classes (fsm1 press-phase flips, CHARM / gen:148, White Herb / gen:152, Rollout / Ice Ball bodies, Confuse Ray, single-seed opposite-sign constants, Tackle / Scratch / Pound labs, Dig-after-Rest, Growl cry, Shadow Ball SE 13, Giga Drain, OFF Roar drag +1, nve2 NVE -1, Focus Band, Ingrain, Mirror Coat +2). Order: T2S's own windows first, then windows seen in two or more corpora, then the largest single windows (`rank.py`, `wins.py`, `prevstep.py`, per-window mass). Probes that turned out to be an excluded class and were dropped: T2S s8590 d21 "Rest -9" (infatuation SE 212 chain = CHARM), T2Z s6454 d16 Crunch -10 (the same SE 212 chain after the Crunch hit), T2V s2174 d7 "Speed Boost Sandstorm +5" (it is the confusion status animation, item 7), Ingrain T2S s9113 / T2T (mixed signs).

"Left?" = named in a Left list of rec4 .. dbk1: none of the T2S items is. Only item 10b (Rest + Chesto -> foe's move) is partly named (frs1 Left (3)); item 5's Leftovers part is named only as "no sound row follows an end-turn Leftovers print" (nve2 / lfl1: corpus-invisible).

### Ranked top 10 (expected delta = ON mass of the window class, an upper bound until a lab fits it; sign = engine minus ROM, negative = engine early)

| # | lead | mass (ON / OFF) | Left? | probe |
|---|---|---|---|---|
| 1 | T2S Teeter Dance body | ~315 / - | no | s9289 d11 |
| 2 | T2S Endure -> effectiveness print -> Speed Boost SE 239 | 138 / 24 | no | s237 d16 |
| 3 | T2S Spikes-on-faint send-in -> Intimidate SE 245 | 41 / 42 | no | s6683 d6 |
| 4 | T2S Sing status animation +15 | 30 / - | no | s8590 d78 |
| 5 | Leech Seed -> end-turn print / faint cry short 11-12 (T2Z, T2V, T2X) | cry@faint 105 / 80 over 5 corpora | print: corpus-invisible, cry: no | T2Z s6395 d21 |
| 6 | Double Team +1 (5-6 corpora) | permove gain 180 | no | T2S s6446 d3 |
| 7 | Pre-move Confusion SE 176 start, +5 / -19 (T2V, T2S) | 34 + T2S | no | T2V s2174 d7 |
| 8 | Rock Slide SE +2 (T2S, T2Z; T2V +1) | 40 + 40 | no | T2S s9289 d13 |
| 9 | Will-O-Wisp SE -1 (T2S x3) | 80 | no | T2S s372 d5 |
| 10 | Present -> next move -9 / -10 (T2Y); 10b Chesto cure -> next command -3 (T2Y) | 30; 36 | 10b partly | T2Y s4954 d0; s4287 d23 |

**1. Teeter Dance body** (T2S s9289 d11). ROM: SE 244 (+9 against the engine: the engine is 9 rows early), then the body runs 188 rows against the engine's 172 (16 short); the later Confusion SE 176 is -19 and the Sandstorm SE 219 -21 (they just inherit the body). Site: no per-move entry; Teeter Dance (298) falls into the generic status body (`src/engine/battleResolutionPresentation.ts:3838` `C_LEAD_WINDOW_ADJUST`, `:3844` `C_LEAD_SOUND_CLOCK_LEADS` have no 298). Expected: SE 244 +9 and window +16 clears most of the ~315. Lab shape: `species-audit-*-next-teeter-dance-*` and `prep11-audit-golem-next-teeter-dance-player` are next-move audits only; a new `mechanic-teeterdance-{player,opponent}-*` (Teeter Dance into a confused / non-confused foe, Sandstorm up) is needed.

**2. Endure message -> Speed Boost** (T2S s237 d16). ROM rows: `EnduredMsg` print 436, effectiveness print 526, `MoveEnd` 614, `SpeedBoostActivates` 623, SE 239 628; engine 431 / 518 / 603 / 610: -5, -8, -11, -13, -18 at the SE. Each print gap is short (-3 after the print, -3 after the effectiveness print, then -7 to the Speed Boost activation). Sites: `battleResolutionPresentation.ts:6903` (`STRINGID_PKMNENDUREDHIT` print), `:2717` `SPEED_BOOST_AFTER_PRINT_DISPATCH_ROWS = 7`, `:3661` `SPEED_BOOST_SE_FIXED_ROWS_OFF = 55`; the hit-chain row is `battleScriptHitChainOpcode.ts:2757` (`BattleScript_EnduredMsg`). Expected: -18 on the SE -> 0, ON 138 / OFF 24 (one seed, so a fit needs a second Endure + Speed Boost seed). Lab shape: `mechanic-endure-{player,opponent}-eevee-*` exist (no Speed Boost); the missing shape is an Endure hit on a Speed Boost holder at 1 HP.

**3. Spikes on the faint send-in -> Intimidate SE 245** (T2S s6683 d6, ON -41 / OFF -42). ROM: `IntimidateActivates+0x0` follows `PauseIntimidateActivates` by 32 rows and SE 245 is at 923; the engine has no 32-row pause on this path (SE at 882). Related: T2W / T2Z SE 245 -8 / -4 after a switch-in cry. Sites: `src/engine/battleScriptFaintedActionsOrchestration.ts:74` / `:433-456` (the post-faint Intimidate dispatch, `BattleScript_IntimidateActivatesEnd3`), presentation `battleResolutionPresentation.ts:1163` (`ENTRY_STATS_CHANGE_SE_AGE`, opponent mid-battle send-in). Expected: -83 on the two scenes. Lab shape: `pau5-faint-intimidate-{on,off}` is the faint-send-in Intimidate lab; `mechanic-spikes-*` has no Intimidate: add a Spikes KO whose replacement has Intimidate.

**4. Sing +15** (T2S s8590 d78). ROM Sing body is 23 rows shorter than the engine (240 vs 263); the later sleep print is +14 and the icon +12. Site: `battleResolutionPresentation.ts:3841` `C_LEAD_WINDOW_ADJUST` entry `[47, 3]` (and `LEAD4_SOUND_CLOCK_LEADS` `:3845`). Expected: 30 (the 3 may be too large for a foe holding no berry: check against `b4m-sing-s2-player-on`, which fixed it). Lab shape: `b4m-sing-s2-player-on`, `mix1-sing-{chesto,lum}-*` (the cure chain); the missing shape is Sing with the foe already confusing / the next print.

**5. Leech Seed use -> end-turn Leftovers print and the faint cry** (T2Z s6395 d21 SE 16 -10 ON / +7 OFF). The end-turn print after the Leech Seed use is ~11-12 rows short; faint cry windows after a Leech Seed KO: T2V s3878 d3 +6, T2X s520 d6 OFF +6, T2Z s1571 d22 OFF +10. Sites: `battleResolutionPresentation.ts:2385` `LEECH_SEED_TURN_PRINT_SCRIPT`, `:2386` `END_TURN_PRINT_AFTER_LEECH_SEED_PRINT_ROWS`, the faint chain `:851` `faintScriptPreCryFrames` (fcr1 `:813`). Expected: cry@faint 105 ON / 80 OFF over 5 corpora; a realistic share is the Leech-Seed-KO subset. Lab shape: `etp1-leechseed{2,c}-*`, `etk1-leech-{hold,spam}-*`, `aud250-leechseed-*`; missing: Leech Seed drain KOing the holder, then the replacement cry, both scenes (`aud241b-faint-cry-length-*` cover only the length).

**6. Double Team +1** (T2S s6446 d3 +4 after a poison tick; +1 consistently in 5-6 corpora, permove gain 180). The turn-end -> next-decision boundary is 4 rows long after the poison tick. Site: `LEAD4_SOUND_CLOCK_LEADS` `:3845` (Double Team is the commented "98 of 190 T2 SEs"), plus the press / decision boundary (fsm1-like: check D4 before treating as real). Lab shape: `lead4-doubleteam-player-on`, `s10aside-double-team-*`, `sac2-asleep-doubleteam-on`.

**7. Pre-move Confusion SE 176** (T2V s2174 d7 +5 after the Flatter confusion; T2S -19 in item 1). ROM `MoveUsedIsConfused+0xc` is at 532, SE 176 at 535 (+3); the engine's status-animation command is at 537 and SE 176 at 540 (+5 against the ROM). Site: `battleResolutionPresentation.ts:1824` `PRE_MOVE_CONFUSION_STATUS_ANIMATION_LEAD_ROWS = 1` and the table at `:1825`. Lab shape: `aud242b-flatter-player-on`, `aud242p-flatter-player-on`, `mechanic-flatter-*`, `aud242n-confuseray-*` (Confuse Ray itself is excluded); the missing shape is a Flatter-confused attacker whose next move is Sandstorm.

**8. Rock Slide SE +2** (T2S s9289 d13, T2Z s7552 d17; T2V s2746 d23 +1). ROM `HitFromAtkAnimation+0x1` at 154, first SE 131 at 163 (+9); engine move-animation command at 148 (-6) and SE 131 at 165 (+17). So the body start is 6 early and the sound clock 8 rows older than the ROM's. Site: `:3752` `HPD8_SHAPE_A_MOVE_IDS` (157 is in the set, so the shape-a sound clock `MHS1_BODY_SOUND_CLOCK_LEAD` applies): fit a per-id lead. Expected: ~40 + 40. Lab shape: `fcl1-rockslide-{opp,plr}-{on,off}`, `hpd8-rockslide-player-on` (the hit chain with a confusion-end print in front is what the corpus window has).

**9. Will-O-Wisp -1** (T2S s372 d5 / d13 / d17). ROM SE 151 at 428 / 438 and SE 144 at 460, engine 427 / 437 / 459: all -1, constant. The engine command lead is 8 (`bodyLead=8`) against the generic sound clock lead of 7, so `lse2BodySoundAgeShift` gives +1; Will-O-Wisp is absent from `C_LEAD_SOUND_CLOCK_LEADS` (`:3842`, cf. Confuse Ray `[109, 6]`). Site: that map, one entry. Expected: ~80 (20 + 20 + 40) if the shift is one row. Lab shape: `aud260-willowisp-{player,opponent}-on`, `etp1-willowisp{,3}-*` (these already pass; the corpus window follows a confusion self-hit, so the lab must follow one).

**10. Present -> next move** (T2Y s4954 d0): Present's hit SE 13 is -3 (241 vs 244), then the next move (Slash) starts 6 rows early: print at 313 (ROM 322), SEs 136 / 136 / 13 all -10. ROM `HitFromAtkAnimation+0xa` at 304, `MoveEnd+0x0` 310, Slash `EffectHit+0x0` 318. Site: `battleResolutionPresentation.ts:3379` comment (PresentHealTarget T = 3 is kept at lead 9) and `:7934` (the Present heal print); the hit path has no Present-specific tail. Expected: 30. Lab shape: `aud262-present-player-on`, `aud262-presentheal-player-on` (Present alone; add Present followed by a damaging foe move). **10b Rest + Chesto -> foe's Ice Beam** (T2Y s4287 d23): the Rest and Chesto rows are exact up to the icon (ENG 811 / ROM `BerryCureSlpRet+0xf` 812, `MoveEnd+0x6` 814); the next move's SEs (183 / 137 / 14) are -3 (883 vs 886 ... 1062 vs 1065). Site: `BERRY_CURE_SLP_ICON_FRAMES = 12` (`:1923`) / `BERRY_CURE_SLP_PRINT_HOLD_EXTRA_ROWS = 1` (`:1922`): the tail after the icon is 3 rows short. Expected: 36. Lab shape: `bdt1-rest{,3}-*` (Rest alone), `mix1-sing-chesto-*` (Chesto cure of Sing); missing: Rest -> Chesto then a foe attack.

### Tools

`tools/integration/t2k21/{rank,wins,prevstep,totals}.py`. Probes: `tools/integration/t2k4/probe.sh --force CORPUS ...` with `T2K4_DIR` pointing at `an-<corpus>`; the default SPAN cuts rows after frame 1800, so widen with `hcr3mCmp.py --span -40:2700`.

### Verification

No `npm test`, `npm run build`, `test:gate`, census or `src/` / `tests/` edit (step rules for a measurement step); `git diff c4a169522 -- src tests` empty. ROM jobs: one at a time under `nice -n 10`.

PAPERCUT: `tools/integration/t2k4/probe.sh` runs two probes on the same seed in parallel through one `<seed>-on.rom.json`, so the first result is invalid with no warning (T2S s8590 d21 / d78); it should key the capture by decision or refuse a second job on the same seed.
PAPERCUT: probe.sh's default SPAN ends at frame 1800 and only prints "late window cut off" after the run, so most windows need a second `hcr3mCmp.py --span` pass; the default should be 2700 or the span should follow the window.

## tl1 (side lane, base fold-b 492b4067f): `score9` (one scoring command) and a parity-free aud252 pin; tools / tests only, no src change

Evidence `.integration/evidence/tl1/` (`fb1/` totals + per-cell scoreboards, `drop1/` the dropped-seed FAIL check; git-ignored, copied to the main checkout).

- **Command.** `tools/integration/score9/score9.sh NAME [on|off|both] [--corpora t2,t2x,...] [--base-json FILE]` scores the nine corpora (T2 `t2n`, T2X..T2S `t2?1/corpus`, absolute paths into the main checkout, T2S totals only) through `t2u1/score.sh`, detached (nohup / setsid), ON and OFF queues side by side in `on/` and `off/` dirs (no shared temp names), `.integration/` created if missing, a status file per cell, resumable (finished cells kept, `--fresh` redoes). `score9.sh --wait NAME` polls up to 540 s (exit 0 done / 1 failed or dead / 2 call again). A cell FAILS when the aligned-seed count is not 25 / 24 (T2 ON / OFF) or 12 (checked: a corpus copy with one seed removed gives `FAILED seeds aligned 11, expected 12`), or a replay fails. Writes `totals.md` (exact / offset / missing / extra / mass, 8-corpus sums, `--base-json` adds base mass and delta; `score9/rec4.json` is the rec4 final mass table) and `totals.json`. Documented in `tools/integration/README.md`. A full both-scene run took 15 minutes.
- **fold-b `492b4067f` totals (ON / OFF mass, 0 missing / 0 extra, aligned 25 / 24 for T2, 12 elsewhere):** T2 1,417 / 231; T2X 728 / 234; T2Y 713 / 114; T2Z 800 / 147; T2W 1,228 / 134; T2V 1,322 / 245; T2U 482 / 157; T2T 430 / 68; held-out T2S 1,546 / 247; the eight tuning corpora ON 20,543 / 4,682 exact / 7,120 mass, OFF 4,047 / 704 exact / 1,330 mass.
- **Reproduces the stacked expectation in every cell** (rec4 final, then msx1 ON T2Z -16 / T2V -4 / T2T -2 / T2S -6 (msx1's own section: held-out 1,724 -> 1,718), nve2 OFF T2T -24 / T2X -4 / T2V +4, spb2 T2X ON -45 OFF -24, T2S ON -48 OFF -22): all 18 cells equal. The one cell the brief's list does not name is T2S ON: 1,600 - 6 (msx1) - 48 (spb2) = 1,546, measured 1,546. T2X OFF 262 - 4 - 24 = 234.
- **aud252 (`tests/aud252LossBallOpen.test.ts`).** The seed-2230 select row is no longer pinned as an engine-minus-ROM delta. The replay dismisses a message on the first even absolute frame (inputs-log index + `frame0`) at or after it becomes acceptable, so the sampled row is the accept row rounded up to that parity. The test now pins the accept row relative to the last decision's commit (`ACCEPT`: seed 1914 1035, seed 2230 554, measured with the even-frame dismiss swapped for every-frame in a scratch copy of the replay) and derives the sampled row from `commit` / `frame0` (`pressRow`); the `select` entry in `DELTAS` is null. A uniform shift of the run (frs1's +5: commit 21011 -> 21016) gives 555 / 554 from the same accept row 554. A real accept-row change fails: perturbing seed 2230's `ACCEPT` 554 -> 556 gives `expected 554 to be 556`. Limit: the even grid swallows a 1-frame accept change half of the time (554 -> 553 is invisible on this parity). The other `soundCensusRomReplay` replay tests (ais1 / ais2 / ais3, aud252DoubleTeamStatSe, aud253, aud254, stc1, ohr1, opl3) have never been re-pinned for parity (their `git log` re-pins are engine moves), so none was changed.

PAPERCUT: `engineRows` in aud252 has no ROM drive, so any test sampling an accept-gated row inherits the absolute-frame parity; the replay's `--dismiss-accept` / an every-frame dismiss flag would make such pins parity-free without a derived quantisation (soundCensusRomReplay.ts is on the do-not-edit list).
PAPERCUT: the Bash tool's default 120 s timeout moves `score9.sh --wait` (540 s) to the background; call it with `timeout` 590000.

## t2r1 (integration lane, measurement only): ninth held-out corpus T2R, 12 fresh seeds per scene, scored on the run-start engine `ddf067cca` and the base `af6a1e223`

**No `src/` or `tests/` change** (`git diff af6a1e223 -- src tests` empty; no vitest / build run). Corpus (git-ignored, MAIN checkout): `workspace/.integration/evidence/t2r1/corpus/` (ROM captures, `on.seeds` / `off.seeds`, `rejected/` empty). Rescores: `.integration/evidence/t2r1/{ddf067cca,af6a1e223}/t2r-{on,off}-scoreboard.{txt,json}` in this worktree. T2R was **not analyzed**: totals only (held out). Tools (committed): `tools/integration/t2r1/` = `drawSeeds.py` (seed 20261206, T2S added to the skip set; checked against every `on.seeds` / `off.seeds` under `.integration/evidence/t2*`: no overlap), `runq.sh SCENE CUTOFF [TARGET]` (the t2s1 script with t2r1 / T2R paths).

**Method.** As t2s1 / t2t1: `random.Random(20261206)` over 1..9999, skipping Brain seeds (`seed % 49` in {26, 33}), duplicates and every seed of T2 / T2X / T2Y / T2Z / T2W (incl. spare 7441) / T2V / T2U / T2T / T2S. `romDriveSeed.sh` chain kept only if stop = outcome, all states matched, no divergence, frozen timeline = drive; then the `aud248RunSeed.sh` sound pass; one ON and one OFF queue in parallel (capture about 31 min). The 12 first candidates aligned in both scenes, **no reject**: **`9743 1142 4444 5211 8922 5706 6359 4018 384 7443 5049 7640`** (draw order; next candidates 8189 5259 2481 ...).

**Totals (exact / offset / missing / extra / mass; 12 aligned seeds each, same seeds in both scenes).** Score: `T2U1_OUT=<dir> tools/integration/t2u1/score.sh t2r on|off /srv/pokebench/pokeemerald-factory-core/workspace/.integration/evidence/t2r1/corpus`.

| engine | scene | exact | offset | missing | extra | mass | matched rows | mass / matched |
|---|---|---|---|---|---|---|---|---|
| `ddf067cca` (run start) | ON | 1,814 | 340 | 0 | 0 | 3,187 | 2,154 | 1.48 |
| `ddf067cca` (run start) | OFF | 442 | 55 | 0 | 0 | 85 | 497 | 0.17 |
| `af6a1e223` (base) | ON | 1,817 | 337 | 0 | 0 | 3,178 | 2,154 | 1.48 |
| `af6a1e223` (base) | OFF | 442 | 55 | 0 | 0 | 85 | 497 | 0.17 |

Base vs run start: ON +3 exact / -3 offset / mass -9; OFF identical. T2R ON mass per matched row (1.48) is far above T2S's (0.61 at its draw) and T2T's (0.68 at its draw), so it carries unseen ON mechanisms; OFF (0.17) is lower than any earlier first draw. Missing / extra are 0 in all four cells.

## tdb1 — Teeter Dance body landed; Sing and Will-O-Wisp not reproduced (ts lane, base `d573fe6f5`, ISSUES #219)

Leads 1, 4 and 9 of t2k21. Evidence: `.integration/evidence/tdb1/` (git-ignored). Landed commit `e195210b9`.

**(1) Teeter Dance (298), LANDED.** ROM `BattleScript_TeeterDanceLoop` skips the attacker and runs the attackanimation at `+0x46`; `Move_TEETER_DANCE` is 5 x 24-frame delays with SE 244 each. The ROM script runs 17 rows between the attackstring release and the animation, the engine had none (SE 244 9 rows early, the Confusion SE 176 that follows 19 early: T2S s9289 d11). Rule: 298 joins the c-lead class (`C_LEAD_WINDOW_ADJUST` `[298, 3]`, lead 17 from `moveAnimationScriptLeadTiming`, iu120 mirror `cLead(17, 3)`); window adjust 2 left the Confusion SE -1, 3 is exact. Labs `tdb1-teeterdance-{,sand-}{player,opponent}-on` (4 labs, committed), `ENGINE_RNG_SEED=1`, `--match-damage`: mass 306 / 230 / 285 / 230 -> 14 / 42 / 12 / 42, SE 244 x 5 and SE 176 x 6 exact (11 of 18 SEs exact each, was 0). Scene OFF labs unchanged. Pin `tests/tdb1TeeterDance.test.ts` (fails without the entry: 5 of its tests).
Residuals not fitted: a -2 print / SE after the confusion print (D4-level) and a -5 extra when the user is battler 1 (the ROM loop's extra iteration); the turn-2 pre-move Confusion SE -17 is the press phase (not this step).
**Numbers (score9, ON / OFF mass).** T2S ON 1,546 -> **1,368** (-178, exact 2,268 -> 2,279), OFF 247 unchanged. T2 / T2X / T2Y / T2Z / T2W / T2V / T2U / T2T all identical to the base in both scenes (ON 1,417 / 728 / 691 / 800 / 1,228 / 1,322 / 470 / 410). Held-out T2R scored once as a check, windows not read: ON 3,178 -> 3,178, OFF 85 -> 85. Tuning corpora ON 8,612 -> 8,434, OFF 1,509 unchanged.
**Census 0..199, both scenes (`LSD194_SHARDS="0 1"`).** vs `ddf067cca`: eventsDigest + error identical 200/200 in both scenes (ON 3 type-sequence changes, from the commits between ddf067cca and base, not this rule). vs base `d573fe6f5`: digest identical 200/200 in both scenes, 0 type-sequence changes; OFF 200/200 byte-identical, ON 4 battles changed commands, all `TEETER DANCE` move-animation lead rows (seeds 49, 82, 153, 193). Tests: the 175 importers of `battleResolutionPresentation` plus `randomRoundSoak*`, `lbrd`, `iu120RowsMirror` and the script-running set (ais2, ais5, hse2, snd1, aud252, aud248, sa125, sag130, offs152, fsl1) pass; `npm run typecheck` and `npm run test:gate` (361 files, 2,851 tests) green. No animation script, `moveAnimSounds.ts` or sound-table change, so `battleSoundTable --check` / `fam1*` were not needed.

**(2) Sing (47) body +13 / +14 / +12, NOT FITTED: the ROM body length depends on the target species, a lab shows it.** Labs: `snd3-sing-player-on` is exact (SE 172 -> SE 197 = 246 rows both sides); `snd3-sing-opp-on` (foe Sing, Rattata target) ROM 241 vs engine 249 (+8 SE 197, +6 print, +8 second SE); the corpus (T2S s8590 d78, Wigglytuff Sing on Tangela) ROM 234 vs engine 249 (+15). `Move_SING` ends on `waitforvisualfinish` of `gWavyMusicNotesSpriteTemplate` notes, whose `AnimWavyMusicNotes` velocity is aimed at the target's `GetBattlerSpriteCoord(target, BATTLER_COORD_Y_PIC_OFFSET)` and which are destroyed on leaving the screen (`battle_anim_effects_1.c:5297-5370`): the body length is a function of the attacker's and the target's pic coordinates. Same foe-Sing lab with only the player's lead species changed (`ENGINE_RNG_SEED=1`, ROM SE 172 -> 197): Rattata (19) 241, Tangela (114) 241, Unown (201) 245, Wigglytuff (40) 249. The engine's 246 / 249 is one number per side, so no per-id constant is right for all corpus rows (a [47, n] change would break the exact player lab). Fix shape (not done: needs the per-species front-pic Y offsets and elevation tables read from `reference/pokeemerald/src/data/pokemon_graphics/` and the note exit-frame model): derive the notes' exit frame from the two battlers' coordinates. Left.

**(3) Will-O-Wisp (261) SE -1, NOT FITTED: no lab reproduces it.** The corpus window (T2S s372 d5) is the other battler's confusion self-hit (`DoSelfConfusionDmg`), then WoW with `bodyLead=8`. `aud260-willowisp-{player,opponent}-on` and `etp1-willowisp*` are exact. A lab that drives that shape (player Teeter Dance turn 1 on a faster foe, WoW from slot 1 turn 2) was tried with 44 lab runs (foe filler Splash / Harden / Growl / Seismic Toss, lab seeds 1..12, several turn-1 waits): the ROM self-hit appeared only in the Splash variants (engine has no Splash adapter, so the comparison was shifted -92 / -120 and says nothing about the -1), and in the 40 Harden / Growl / Seismic Toss runs the foe never self-hit (the ROM's RNG did not follow the lab seed or the wait). With no lab showing the -1, no `C_LEAD_SOUND_CLOCK_LEADS` entry was added (`[261, 8]` would make the lab-exact lead-7 case -1). Left (needs a way to force the ROM's confusion roll, e.g. a Savestate-level RNG poke).

**Left.** Sing body length by target species (2); WoW after a confusion self-hit (3); Teeter Dance's -2 print after the confusion print and the user-is-battler-1 -5.

## ctr1 (side lane, base fold-c `73f2a4bcb`; Scene ON :8012 first, OFF :8014 checked): dbk1's Left, Counter's missing SE (a lab artifact) and Mirror Coat's hit SE 13 / SE 207

Evidence `.integration/evidence/ctr1/` (`lc-counter/` labCompare tables, `mc{foe,plr}-{base,a1,a2}.json` engine SE rows, `score9-clean/` base totals, `census/` the 0..199 arms, `rule.patch`; git-ignored, copied to the main checkout).

**(1) Counter: no missing emitter, the ROM-only SE is the countered move's own body SE.** `mechanic-fixed-damage-counter-hit` and `prep11-audit-golem-physical2c-counter-player` both have the opponent hit the player with a Pound (SE 134) / Tackle (SE 139), and Counter answers it. The engine has no body adapter for Pound / Tackle / Scratch / Splash (`liveMoveAnimationDurationCaseMissing`, `other:no-adapter-unscripted`), so that one body SE is the "missing" row and every later row carries its offset (the -13 / -16). The proof is `ctr1-counter-qa-on` (`tools/integration/ctr1/makeLabs.py`: the same lab with the opponent's move changed to Quick Attack, which has an adapter): 8 / 8 exact, mass 0, damage equal. The Golem variant (`ctr1-counter-gol-qa-on`) still shows +6 / mass 30, but its damage differs (ROM -10 / ENG -16, `--match-damage` NOSEED), so it is not timing evidence. `BattleScript_EffectCounter` itself (attackcanceler, ..., `attackstring; ppreduce; ...; adjustdamage` then the shared hit script) is already emitted by the shared path. **Why the corpora never hit it:** Factory sets carry no Pound; Scratch only on Slakoth; Tackle only on Open-Level Caterpie / Wurmple (out of scope). So there is no Counter rule to write; Pound / Tackle adapters are the do-not-fit item.

**(2) Mirror Coat (243): one source-named rule, ON.** `Move_MIRROR_COAT` is `setalpha; createsprite ... ; delay 10; SE_M_REFLECT`, a leadless body. Two parts:
- SE 13 (the hit effectiveness SE, +2 in dbk1-mc-{foe,plr}-on and in T2T s2882 d3 / s6096 d12): `BattleScript_HitFromAtkAnimation` plays `attackanimation; waitanimation; effectivenesssound`, so the hit SE belongs to the move body. A lead body (`bodyLeadFrames > 0`) already schedules it from the move-animation command at `duration + ownExtraRows`; a leadless body scheduled it from the hit command, which cannot precede it. `leadlessTailBodyOwnsHitSe` (`src/engine/battleHitSounds.ts`) lets a leadless body that has a hit tail row (`liveMoveHitTailRows` > 0, dbk1's `LIVE_MOVE_LEADLESS_TAIL_ROWS` 243 -> 5) own it too; the explosion family is excluded.
- SE 207 (Mirror Coat's one body SE, +1): `BODY_SOUND_LEAD_ROWS` 243 -> 1 (`src/engine/battleResolutionPresentation.ts`).

Labs (ROM frames from dbk1-mc-{foe,plr}-on): foe SE 207 371 / SE 13 440 (engine 372 / 442 before, equal after, seed 21), plr 379 / 448 (380 / 450 before, equal after, seed 4). The Scene OFF labs have no body SEs and never changed (census OFF 0 changed commands). **Pin** `tests/ctr1MirrorCoatHitSe.test.ts` (engine run of the two ON labs): fails without the change (372 / 442, 380 / 450), passes with it.

**Corpora (score9 both, clean base `73f2a4bcb` run from a detached worktree; mass ON / OFF):**

| corpus | base ON | ctr1 ON | base OFF | ctr1 OFF |
|---|---:|---:|---:|---:|
| T2 | 1,417 | 1,417 | 231 | 231 |
| T2X | 728 | 726 | 234 | 234 |
| T2Y | 691 | 691 | 92 | 92 |
| T2Z | 800 | 800 | 147 | 147 |
| T2W | 1,228 | 1,228 | 134 | 134 |
| T2V | 1,322 | 1,323 | 245 | 245 |
| T2U | 470 | 470 | 111 | 111 |
| T2T | 410 | 404 | 68 | 68 |
| T2S (held out) | 1,546 | 1,546 | 247 | 247 |

Target T2T ON -6 (exact 1,918 -> 1,921), T2X -2 (so +1 exact / -1 offset), T2V +1 (-1 exact), everything else equal, OFF all equal; within D4 noise (+-2 rows per window) everywhere. T2T s2882 d3: SE 207 / SE 13 now both +0 (646 / 715). s6096 d12: SE 13 +0, SE 207 +3 -> +2 (558 vs ROM 556), a window-specific residual (not fitted). Tuning corpora ON 20,551 / 4,674 / 7,066 -> 20,554 / 4,671 / 7,059.

**Census 0..199** (`LSD194_CENSUS_JOBS=2`, trees removed): ddf067cca vs `4c831c8bb` eventsDigest + error identical 200/200 in both scenes. Against the fold-c base `73f2a4bcb` ON is 0 changed battles / 0 changed commands (the census records no sound ticks); the 44 ON / 36 OFF changed-command battles against ddf067cca come from the fold-b / fold-c stack, not this step. No sound EVENT was added (the two SEs only moved), so no `soundCensusDelta.py --t1` run. **Tests:** 344 files naming Counter / counter / Mirror Coat / mirrorcoat / 243 / 68 or importing `battleHitSounds` / `battleResolutionPresentation` plus `randomRoundSoak*` / `lbrd` passed unchanged (nothing re-pinned); `battleSoundTable.ts --check` and `fam1*` pass (no table touched, so no iu120 mirror). `npm run typecheck` clean; `npm run test:gate` 361 files / 2,851 tests green.

**Left.**
- T2T s6096 d12 Mirror Coat SE 207 is +2 (a window-specific residual, the lab and s2882 are exact).
- Pound / Tackle / Scratch / Splash body adapters (do-not-fit): they are the whole Counter gap on a Pound / Tackle counter and a later row offset on every window that has one.
- No ROM-matching seed exists for the OFF player Mirror Coat lab (`--match-damage` NOSEED), so only the foe lab was rule-checked in OFF (nothing changed).
- The brief's closing "npm test and npm run build green" conflicts with its specific "never the full npm test / never npm run build" rule; the specific rule was followed (typecheck + `test:gate`).
- The clean base worktree was created at `.worktrees/ctr1-basewt` (outside this lane's worktree) because `score9` reads the live tree; removed after the run.

PAPERCUT: `score9` scores the live working tree while it runs, so an edit during a run (or a `git checkout -- src` fail-without check) silently mixes before / after code in one scoreboard (T2X ON 726 vs 728, T2T ON 404 vs 410 in a contaminated base); snapshotting the tree (a `git archive` copy like `lsd194Census.sh`) or a `--tree HEAD` flag would end it.
PAPERCUT: the disk filled to 0 B free mid-census (another process; `/` 100%), and `lsd194Census.sh` then died with tar write errors yet still left a 656 MB partial arm; an up-front free-space check would give a clear message.

## dtm1 (ts lane, 2026-12-01): t2k21 leads 6 (Double Team +1) and 8 (Rock Slide +2)

Base `6886261d2`. score9 base `.integration/evidence/score9/dtm1-base/`, after `.integration/evidence/score9/dtm1-rs/`. Evidence in `.integration/evidence/dtm1/` (window lists, lab runs, census arms).

**Lead 6, Double Team +1: no rule (D4 noise, labs exact ON and OFF).**
- Every ON window with a Double Team body and a non-zero step across the nine corpora (T2R not read): 17 windows, steps -2 x1, -1 x2, +1 x10, +2 x3, +4 x1 (`wins-doubleteam-on.txt`); no OFF window has a Double Team body step. The windows are 75-80 % exact, the signs mix, and 16 of 17 are within the +-2 D4 band, so there is no constant to fit.
- ROM labs: lead4-doubleteam-player-on exact 14 / 14 (OFF 2 / 2), s10aside-double-team-{player-onix-opponent-golbat, opponent-golbat-player-golem}-on exact apart from the engine's missing rows (OFF exact), sac2-asleep-doubleteam-on (ON / OFF: the known asleep-head missing rows, unchanged).
- Poison-tick boundary +4 (T2S s6446 d3): new labs `dtm1-dtpoison-{player,foe}-{on,off}` (species 19, Double Team vs Toxic, end-turn PSN tick, then the next turn): ON 52 / 52 exact each, OFF 2 / 2 exact. The corpus window is a press-phase commit difference (engine commit 2772 vs ROM 2779), not a Double Team / tick term; not fitted.

**Lead 8, Rock Slide (157) first SE: landed for one structure (T2S s9289 d13).**
- Plain labs (fcl1-rockslide-{opp,plr}-on, hpd8-rockslide-player-on, rsl1-rockslide-{opponent,player}-on) are exact 22 / 22, before and after; ~34 of 37 ON corpus windows are exact. The +2 windows differ in structure: the engine's command -> first SE distance is 17 against 15 in the exact window (same attacker, same body lead 5).
- T2S s9289 d13: Rock Slide is the turn's first action and opens with `BattleScript_MoveUsedIsConfusedNoMore`. In Scene ON that head leaves `usedMovePrintU` unset, so `usedMoveBodySoundLeadOf` returned the turn lead 0 instead of the plain 7 - L = 2. The lab `dtm1-rockslide-confendfirst-s{1,2,3}-on` (player Rock Slide faster than the confusing foe; s3 aligns with the ROM) reproduces it: print +0, 21 body SE 131 rows ENG +2 (exact 53 -> 73 after). s1 / s2 do not reach an aligned confusion-end head (engine RNG diverges, NOSEED), unchanged.
- Rule (`ownActionOpensWithConfusionEndHead`, `CONFUSION_END_HEAD_BODY_SOUND_CLOCK_MOVE_IDS = {157}`): Scene ON, first action's head is the ConfusedNoMore label and the move is Rock Slide with body lead >= 4 -> lead `MOVE_BODY_SOUND_CLOCK_LEAD - L`. Only Rock Slide is measured; other moves keep the turn lead. The later-action case (foe's confusion-end head first, Rock Slide second; `dtm1-rockslide-confend-s{1,2,3}-on`) was already exact and is untouched.
- Pin test `tests/dtm1ConfusionEndHeadRockSlide.test.ts` (fails without the change: lead +0 vs 2).

| corpus | base ON exact / mass | after ON exact / mass | OFF |
|---|---:|---:|---|
| T2S | 2,279 / 1,368 | 2,299 / 1,328 | equal (415 / 247) |
| T2, T2X, T2Y, T2Z, T2W, T2V, T2U, T2T | equal | equal | equal |
| tuning total (no T2R) | 22,833 / 8,427 | 22,853 / 8,387 | 4,468 / 1,509 equal |
| T2R (held out) | 1,817 / 3,178 | 1,817 / 3,178 | 442 / 85 equal |

Census 0..199 (`LSD194_CENSUS_JOBS=2`, trees removed): eventsDigest + error identical 200 / 200 vs ddf067cca in both scenes; vs HEAD `6886261d2` ON is 0 changed battles / 0 changed commands. Tests: every importer of `battleResolutionPresentation`, `randomRoundSoak*`, `lbrd`, the script-running tests, hih1 / ohr1 / eqk2 / dt60 / turn4DoubleTeam / aud262 / mvs1 and the battle-lab directory readers all pass (61 + 5 files); `npm run typecheck` clean.

**Left.**
- T2Z s7552 d17 (Rock Slide +2): the second action after a foe wake-up head (`MoveUsedWokeUp` + Stun Spore first), `usedMovePrintU` unset, so the later action's lead is 0 as well; not changed. `dtm1-rockslide-wokefirst-s{1,2,3}-on` (Spore -> Rock Slide on a sleeping Snorlax) cannot be compared: the engine's sleep length diverges from the ROM's (NOSEED on `--match-damage`), so the wake turn never aligns. Needs a forced ROM sleep roll.
- T2V s2746 d23 Rock Slide +1 and the hit SE 13 -1 that follows a +2 body (T2S s9289 d13 `ctl-hit:13`, +1 in the lab): not fitted.
- Double Team: nothing left to fit; the +1 windows are D4 noise.

PAPERCUT: mechanicLab labs with confusion / sleep chains always report NOSEED under `--match-damage` (the engine's turn RNG draws differ), so any lab that needs the ROM's confusion or sleep length to align can only be read at the rows where the two sides happen to agree; a lab-side way to force a status duration on both sides would end it.
PAPERCUT: `probe.sh --force` overwrites the capture of an earlier step in the shared `t2k21/an-*` evidence dirs (I overwrote the T2Z s7552 d17 probe); a per-step output dir default would avoid it.

## lsk1 (Leech Seed end-turn print, Scene OFF; Flatter-confused head SE 176; S11 leads 5 and 7)

Base `75eda1f90`. Corpora and census as in the other sections; `score9` base `lsk1-base`, after `lsk1-a1` (rule 1) and `lsk1-b` (rules 1 + 2).

**1(a). OFF Leftovers print after a Leech Seed USE (commit `1ad8ff4d4`).** Labs: `lsk1-leechuse2-foe-on` (foe Leftovers holder acts first, the player's Leech Seed is the last action; both scenes), the existing OFF `hie5-{yawn,curse,swordsdance}-foe-on` show the same +6. ROM (OFF): `DoLeechSeed+0x8` print, `MoveEnd`, `ItemHealHP_End2+0x0`, `ItemHealHP_Ret+0x0`, `Pausex20` (33 rows), `ItemHealHP_Ret+0x7`, `+0xa` print = MoveEnd + 44/45. The engine's HELD_ITEM_EFFECT command (min 51) held `HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES` 15 after a message -> MoveEnd (T = 1), 6 rows too long. Rule (`heldItemEffectOffHoldFrames`, helper `itemHealAfterLeechSeedUse`): after a `BattleScript_DoLeechSeed` message, the OFF hold is the hie5 after-print lead less 1. Lab OFF Leftovers print +6 -> 0 (`lsk1-leechuse2-foe-on.off` mass 6 -> 0); ON unchanged (already exact through the hie5 path). Corpus: T2Z OFF 147 -> 135 (s6395 d21 SE 16 +7 -> +1); no other corpus moved (the shape never occurs elsewhere). Census 0..199 vs `75eda1f90`: one battle changed (seed 40, one command, -6, "LUDICOLO used LEECH SEED!" then Leftovers). Pin `tests/lsk1LeechSeedItemHeal.test.ts` (OFF Leftovers message 1561, hp bar 1673; fails without the patch: 1567).

**2 (Lead 7). Flatter / Swagger that cannot confuse (commit `d2601c212`).** Lab `lsk1-flatsand5-on` (foe Flatter x4, player Rattata L20 with Sandstorm first; turn 1 confuses the player, turn 2's Flatter finds it already confused, then the confused player's Sandstorm head). Reproduced exactly: ON `MoveUsedIsConfused+0x3` print and every SE 176 +5 (2388 / 2475 ROM against 2393 / 2480). ROM: the Flatter stat print `+0x40` -> wait end -> `FlatterTryConfuse` .. `MoveEnd+0` is 91 rows in both outcomes, `MoveEnd+0` -> the head print 11 rows. The engine held the stat message `WAITMESSAGE_LONG + MOVE_INFLICTED_STATUS_ANIMATION_LEAD_ROWS` (6; fitted for the success path where those rows run to `chosenstatus2animation`), and the action transition (`actionTransitionPauseFrames`: `e1 - anchorExecution - 1 + 6 + used`) counted the same 5 script rows again. Rule (`moveInflictedStatusFailed`): when the move-inflicted-status launch shape's next event is the MoveEnd receipt, the message holds the plain wait (OFF, exact: 64) or 64 + 1 (ON, whose stat print opens 1 row early). Lab: ON print / SE 176 +5 -> 0 (all six SE rows), OFF head print exact. Corpus: T2V ON 1,323 -> 1,290, OFF 245 -> 238; nothing else moved. Census vs `75eda1f90` not run separately for rule 2; both arms vs `ddf067cca`: eventsDigest + error identical 200 / 200 in both scenes (ON type-sequence changes 3, the earlier folds'). Pin `tests/lsk1FlatterAlreadyConfused.test.ts` (ON SE 176 2475, OFF head message 2200; both fail without the patch: 2480 / 2207).

**Numbers.** Tuning corpora ON 8,605 -> 8,572, OFF 1,509 -> 1,490 (exact / offset / missing / extra ON 22,822 / 5,373 -> 22,828 / 5,367, OFF 4,468 / 812 -> 4,469 / 811, 0 / 0). Held-out T2R (totals only, windows never read): ON 3,178 -> 3,178 (1,817 / 337), OFF 85 -> 85 (442 / 55); neither rule fires there.

**Tests.** Importer / pin set (every test naming Leech Seed / Leftovers / ItemHealHP / heldItemEffect, Flatter / Swagger / confusion / 176 / MOVE_INFLICTED, plus ais2 ais5 hse2 snd1 aud252 aud248 sa125 sag130 offs152 fsl1, `randomRoundSoak*`, `lbrd`): 256 files / 6,044 tests passed unchanged, nothing re-pinned; no table touched (no iu120 mirror). `npm run typecheck` clean.

**Left.**
- 1(b) the drain-KO faint chain (T2Z s1571 d22 OFF SE 16 +10, T2X s520 d6 OFF +6, T2V s3878 d3 ON +6, T2Z s6395 d21 ON -10 on a Fly holder): not fitted, no lab reproduces it. Labs `lsk1-leechko-*`, `lsk1-leechlo{,2,3}-foe-on` (Leftovers heal -> drain KO, holder hit first) all come out within +-1. In s1571 the ROM's heal bar starts 111 rows after the Leftovers print and the engine's 118 (hp command +7 at the bar, the drain animation then 44 against the ROM's 34-36 rows: ROM `LeechSeedTurnDrain+0x0` -> `+0x12` 36, engine min 44), so the whole error is carried by the OFF-scene drain animation length plus the Leftovers bar stamp; a lab with the holder at 4 HP / 157 (a 9 HP heal bar) would be the next shape.
- The Leftovers print after a message -> MoveEnd (Yawn, Curse, Swords Dance, the holder's own Sonic Boom: `hie5-*-foe-on`, `lsk1-leechlo-foe-on`) is the same +6 / +7 in OFF; only `DoLeechSeed` was claimed (hie5 held-item view is another lane).
- ON -11 for a semi-invulnerable (Fly) holder with no item animation (s6395 d21 ON): not reproduced.
- Lead 7: the labs' other offsets after the confused self-hit (`lsk1-flatsand5-on` ON mass 3, OFF 4) are not claimed.

PAPERCUT: `labCompare` has no way to say "turn 2 starts here" for a multi-turn lab; the trace's wait between two turns is a guess (1500 frames was one turn short), so a `--until-menu` style trace segment would save a probe run.
PAPERCUT: the commit message of `1ad8ff4d4` says "1 row after the message-continue lead"; the rule is 1 row before (lead - 1); not amended.

## ceh1 (ts lane, 2026-12-01): dtm1's first-action confusion-end head rule, generalized from Rock Slide to every plain 7 - L body

Base `17807b230`. score9 after `.integration/evidence/score9/ceh1-a/`, base cells `ceh1-base` (T2V, T2Z) / `ceh1-base2` (T2 ON). Evidence (sweeps, lab runs, census arms) in `.integration/evidence/ceh1/`.

**Rule.** `usedMoveBodySoundLeadOf`: Scene ON, `usedMovePrintU` unset, the first action opens with `BattleScript_MoveUsedIsConfusedNoMore` (`ownActionOpensWithConfusionEndHead`) and the body takes the plain 7 - L clock (`plainBodySoundClockApplies`: `bodyLeadFrames >= PLAIN_BODY_SOUND_LEAD_MIN_L`, not a c-lead body, not an MHS1 shape-A body, `lse2BodySoundAgeShift == 0`) -> the lead is `7 - L - SHAPE_A_BODY_SOUND_LATE_ROWS`, as on every other turn. The `CONFUSION_END_HEAD_BODY_SOUND_CLOCK_MOVE_IDS = {157}` set is gone. The source reason is not Rock Slide specific: that head's `printstring` is not the used print, so no kernel `u` is recorded and the turn lead stayed 0 for every body.

**Labs** `ceh1-{eq,cr,ib,bs}-confendfirst-s*-on`: the dtm1 lab shape (player Rattata L51, four slots of the move; faster than the foe, whose Confuse Ray confuses it on turn 1; six turns), but the foe is a Snorlax L50 so it survives (Rattata foes died on hit 2 of Earthquake, which cut the chain before the confusion ended). Seeds swept with the ROM (`labCompare.sh --match-damage`, which is NOSEED for all of them; the engine's damage rolls never match, so I did not read rows after hit 1): Earthquake 1-12, Crunch 1-10, Ice Beam 1-12, Body Slam 4/5/7/10/11/12. **How I checked the confusion duration agrees:** the ROM's `MoveUsedIsConfusedNoMore` print and the engine's head print are at the same frame (+0) AND the engine's next command is the body's own message (a still-confused engine plays `status-animation mvCONFUSION` there, and the body print is +87..89). Aligned: Earthquake seeds 1, 4, 5, 11, 12; Crunch 10; Ice Beam 10; Body Slam 11 (kept as labs: eq s1 / s4 / s5, cr s10, ib s10, bs s11). Rows read are only those after the aligned head.

| body (L) | before: first body SEs ENG - ROM | after |
|---|---|---|
| Rock Slide 157 (5), dtm1 s3 | +2 | exact (dtm1: 53 -> 73 exact) |
| Crunch 242 s10 | +2, +2 | +0, +0 (exact 31 -> 33) |
| Ice Beam 58 s10 | +2 x all | +0 (exact 59 -> 70) |
| Body Slam 34 s11 (two SEs 152 / 141) | +2 | +0 (exact 34 -> 37) |
| Earthquake 89 (L 11) s1 / s4 / s5 / s11 / s12 | -3 | +1 (the head's body print is +1 in both runs, i.e. relative to the print exact) |

Earthquake's lead is 7 - 11 = -4: the rule also delays a long-lead body, which is the same formula the plain turns use. The +1 on the body print after the head (`EffectEarthquake` +1 against `HitFromAtkString` +0) is a separate, untouched head -> `EffectEarthquake` print offset.

| corpus | base ON exact / mass | after | OFF |
|---|---:|---:|---|
| T2 | 4,841 / 1,417 | 4,852 / 1,395 (-22) | equal (980 / 231) |
| T2X, T2Y, T2Z, T2W, T2V, T2U, T2T, T2S | equal | equal | equal |
| tuning total (no T2R; base derived from the T2 delta) | 22,859 / 8,354 | 22,870 / 8,332 | 4,469 / 1,490 |
| T2R (held out) | 1,817 / 3,178 | 1,817 / 3,178 | 442 / 85 equal |

(The tuning totals' base column is HEAD `17807b230`, not dtm1's older 22,853 / 8,387: T2Z OFF 147 -> 135 and T2V ON / OFF 1,323 -> 1,290 / 245 -> 238 came from the merged steps between, identical with and without this change.) Census 0..199 (`LSD194_CENSUS_JOBS=2`): eventsDigest + error identical 200 / 200 vs `ddf067cca` in both scenes; vs HEAD ON 0 changed battles / 0 changed commands (a sound tick lead is not a presentation command). Tests: the 146 importers of `battleResolutionPresentation`, 20 confusion / ConfusedNoMore / Rock Slide pins, `randomRoundSoak*`, `lbrd`, ais2 / ais5 / hse2 / snd1 / aud252 / aud248 / sa125 / sag130 / offs152 / fsl1 (221 files) pass; pin `tests/ceh1ConfusionEndHeadBodyClock.test.ts` (4 labs; fails without the change: lead 0 vs -4 / 2 / 2 / 2); `npm run typecheck` clean.

**Left.**
- A status body (Toxic L 10, Leech Seed L 36 with a Thick Fat Snorlax foe so the status lands; seeds 3, 4, 5, 10, 11, 12): no seed aligned the confusion-end head, so the class is unmeasured; the rule covers it only through `plainBodySoundClockApplies` (Toxic's body has no SE worth a row anyway). Multi-SE bodies are covered by Ice Beam / Body Slam / Rock Slide.
- The other "no used print" heads (wake-up `MoveUsedWokeUp`, thaw, the confused self-hit's next turn) were not measured: a sleep / freeze chain does not align ROM and engine (dtm1 Left), and the budget went to the four body labs. Those heads still keep the turn lead.
- Part 2 (t2k21 lead 10b, Rest + Chesto cure -> the foe's Ice Beam -3, T2Y s4287 d23): measured, rule not landed (time). `tools/battle-lab/ceh1-restchesto-ib-player-on.json` (tnm1-rest-chesto-player-on with the foe's Seismic Toss 69 -> Ice Beam 58) reproduces it: the Chesto cure print is exact (ROM 1625 = ENG 1625) but the foe's `HitFromAtkString` print is ROM 1750 / ENG 1747 (-3) and its four SEs 183 are -3 (1809/1806, 1819/1816, 1830/1827, 1841/1838); the Seismic Toss original is exact, so the shortfall is move-dependent after the cure icon (`BERRY_CURE_SLP_ICON_FRAMES` 12 / `BERRY_CURE_SLP_PRINT_HOLD_EXTRA_ROWS` 1, battleResolutionPresentation.ts ~:1922) and a constant there would break the exact Seismic Toss labs. `ceh1-restchesto-ib-opponent-on.json` is a freeze-chain structure, not that shape (kept as a lab only).

PAPERCUT: building confusion-end-first labs by sweeping seeds one ROM probe pair (~33 s) at a time costs ~35 min for four bodies; a seed-sweep mode in `labCompare.sh` that prints only the head print / first-body-SE rows would have saved most of it. `labCompare.sh`'s own 2-probe fan-out also doubles any outer `xargs -P2` to four mGBA processes.
