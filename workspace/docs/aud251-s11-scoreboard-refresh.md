# aud251: S11 (audio) T2 scoreboard refresh (measurement + one controller fix)

Tested tree: `466ad7724` (tree `683edf05c`), oracles Battle Scene ON `:8012` / OFF `:8014`. Evidence (ignored dir): `.integration/evidence/aud251/` =
`chain/<seed>-<scene>.{req,setup,engine,drive,frozen,tl,cmp,snd}.json` (T2 runs), `chain/summary.log`, `scoreboard.{txt,json}` (first pass, no tail), `scoreboard4.{txt,json}` (final, with tail), `toprows.txt`, `tail/` (Part 2 ROM windows).
Baseline: `docs/aud248-s11-scoreboard.md` (tree `3bf10bbcf`, its Part 1 table). Since then: aud248 Part 2 (stat-change SE emitter), aud249 / aud250 (general
animation SEs), aud242h-l (move-SE lifetimes), cry2 (cry-task samples), psn2.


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

## rec2 (ts lane, main tree): gdl1 / hbt1 / sty1 landed, one commit per recipe

Base master `9669044e4` (engine `dde454923`). `git apply --check` passed for all five patches on the base and each applied unchanged on top of the previous one. Commits: **gdl1 `b1de54766`** (recipe + `tests/gdl1GigaDrainSeedDrain.test.ts`), **hbt1 `f4644ba61`** (recipe + `tests/hbt1HealBellTail.test.ts` + the new in-love ROM lab), **sty1 `259cc6105`** (recipe + new pin `tests/sty1SturdyOhkoPause.test.ts` + re-timed Damp labs). Each commit: typecheck clean and the related tests green (gdl1 30 files / 291 tests; hbt1 101 files / 2,026; sty1 157 files / 3,299; all include `lbrd` and `randomRoundSoak*`). No pin moved; no iu120Rows mirror entry exists for these tables (`iu120RowsMirror` green). No ROM-faithful play change beyond the timing itself.

**Labs.** gdl1: all 8 labs exact in both scenes on re-run (ON 64 / 64 / 96 / 96 SE, OFF 3 / 3 / 5 / 5, prints exact; before per the gdl1 section: 54 / 10 exact / offset, mass 20..40). hbt1: dig1 / hbt1 Heal Bell labs reproduce the section's table (dig1-foe-bell-on exact, `hbt1-tackle-*-off` / `dig1-*-bell*-off` SE exact, residuals unchanged: Tackle SE 139 missing, the Harden second SE 120, the Rest SE 197). **New lab `hbt1-inlove-foe-{on,off}`** (`tools/integration/hbt1/makeLabs.py inlove-foe`: the male fast Snorlax Attracts in turn 1, Heal Bell in turns 2 / 3, the female slow foe Harden is infatuated): the Scene ON "is in love" print after Heal Bell is **-3 on the base (ENG 1550 / 2684 vs ROM 1553 / 2687) and +0 with the recipe**; lab ON SE mass 29 -> 2, SE exact 18 -> 26 (the 2 left are the engine's turn-3 immobilization roll differing from the ROM's: RNG, not timing). The +3 row is therefore confirmed by a ROM lab and kept (pin: SE 212 1656 / 1673 / 1690 / 2790 / 2807 / 2824). Scene OFF's in-love print after Heal Bell is still -5 (ENG 1318 vs ROM 1323; the recipe leaves OFF pre-move prints at 0, and the same lab has a generic OFF -2 on the first in-love print before any Heal Bell): left. sty1: `sty1-fis-{player,foe}-{on,off}` SE exact (8 / 8 ON, 2 / 2 OFF; the next action's print +0 in both turns; the MoveEnd+0x9 menu prints are not modeled by the engine, the usual "missing"). **Damp:** the four `sty1-damp-*` labs are re-timed with `tools/integration/sty1/retimeDamp.py` (per turn A, A, one A 678 frames later for page 2, then 300 frames): the ROM page-2 release lands at ~700, print exec ends 729, MoveEnd+0 794 vs the engine's turn-end 793; **the whole next turn is +0** (Brick Break print, Explosion print, Damp print, every SE; ON SE 8 / 8 and OFF 2 / 2 exact in all four labs). Damp is therefore exact on the timeline and the SEs; the PRINTS line still shows one -98 per turn, which is a pairing artifact, not a timing error: the engine models page 2 as its own message (first glyph +5 after the press) while the ROM's page 2 has no new first glyph and its MoveEnd+0x9 row is the turn menu, which the engine does not model. Not claimed as "prints exact". The Tier-1 Damp pin is not discriminating (it also passes on the base, the A press re-syncs the next turn); the sty1 pin's two Fissure tests fail on the base.

**Corpora** (final tree `259cc6105`, `T2U1_OUT=.integration/evidence/rec2/final tools/integration/t2u1/score.sh NAME on|off`; exact / offset / mass; 0 missing / 0 extra everywhere; aligned seeds T2 25 ON / 24 OFF, all others 12 / 12; base = the t2t1 table (1)):

| corpus | ON base | ON after | OFF base | OFF after |
|---|---|---|---|---|
| T2 | 4,663 / 1,214 / 1,737 | same | 956 / 177 / 298 | same |
| T2X | 2,060 / 631 / 1,048 | same | 388 / 118 / 294 | same |
| T2Y | 2,064 / 510 / 839 | same | 385 / 77 / 143 | same |
| T2Z | 2,360 / 658 / 1,250 | **2,371 / 647 / 1,209** | 468 / 84 / 179 | same |
| T2W | 2,947 / 1,245 / 2,347 | **2,959 / 1,233 / 2,302** | 511 / 118 / 220 | **513 / 116 / 212** |
| T2V | 1,917 / 887 / 2,182 | same | 436 / 106 / 961 | same |
| T2U | 1,407 / 429 / 929 | same | 350 / 73 / 232 | same |
| T2T (held out, check only) | 1,788 / 445 / 1,510 | **1,794 / 439 / 1,060** | 434 / 70 / 420 | **437 / 67 / 195** |

T2Z -41 = gdl1 -40 and hbt1 -1; T2W -45 / -8 = hbt1; T2T -450 / -225 = sty1 (as predicted); six-corpus ON mass 9,403 -> 9,317, OFF 2,095 -> 2,087. The measured numbers of the three recipe sections reproduce exactly; no corpus is worse.

**Census** 0..199, both scenes, `9669044e4` vs `259cc6105` (`lsd194Census.sh`, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 in ON and OFF, type-sequence changes 0; changed battles ON 7 / OFF 6 (the Heal Bell pause +4 / +1, seed 92 the Giga Drain drain +2, seed 128 the Damp print hold +64). The `tree/` copies were deleted. **Gate:** `npm run test:gate` 361 files / 2,851 tests green; `npm run typecheck` and `npm run build` clean; no full `npm test` (the lane rules forbid it; the supervisor's nightly owns it).

**Left.** Scene OFF "is in love" after Heal Bell (-5 in `hbt1-inlove-foe-off`, plus a generic OFF -2 on the first in-love print); the engine's turn-3 infatuation roll vs the ROM's in that lab (RNG); `labCompare` print pairing for a multi-page print whose second page has no ROM first glyph (a Damp PRINTS line stays -98); gdl1's T2Z s5877 d4 second -2 (long hit bar before the heal) and the hbt1 "Left" list are unchanged.


## asr2 (integration lane; base master `9669044e4`; ISSUES #219)

The asr1 residuals (a) pixels during the lead rows, (b) the player's switch-out behind its own Substitute, (c) Pursuit interception on a Substitute switch. Scene ON :8012 first, OFF :8014 checked. Presentation / sound timing only: no battle-rule, damage, RNG or event-order change; census eventsDigest identical.

**(a) Player switch-out behind its own Substitute (commit `cab74ddac`).** Labs `asr2-psub-switch-{on,off}` (Golem Substitute turn 1, switch to slot 1 turn 2; `tools/integration/asr2/makeLabs.py`) and the control `asr2-pnosub-switch-{on,off}` (Splash). ROM: SE 15 1486 (control) -> 1528 (+42 = `B_ANIM_SUBSTITUTE_TO_MON`, 42 script rows player, `battle_controller_player.c` `DoSwitchOutAnimation` `behindSubstitute`), send-in SE 15 1585 -> 1627, both scenes (OFF runs the animation too). asr1's rule generalized from `battler === 1` to both battlers (`ASR1_SUBSTITUTE_TO_MON_ROWS` {0: 42, 1: 40}; the foe keeps its `SYNTHESIZED_AI_SWITCH_DISPATCHER` gate). labCompare before -> after: OFF mass 84 -> 0 (exact), ON mass 87 -> 3; the control is exact in both. Pin `tests/asr2PlayerSubstituteSwitch.test.ts` (SE 15 of the four labs).

**(b) Pixels during the lead (commit `f22e68969`).** `substituteDollAtCommandStart` cleared the doll at the switch-out start, so the lead rows drew the mon at rest. Now the `switch-out` command carries `substituteSwapLead` and `createBattleResolutionPresentationRenderView` draws `substituteSwitchOutLeadRow` (`liveSubstituteSwap.ts`: `substituteSwapRows(side, true)` indexed by `phaseElapsed - 3`, `SUBSTITUTE_SWAP_LEAD_DISPLAY_LATCH = 3`: the OAM shows ROM row k three rows after the dispatch) until `lead + 3` (the last rows are still displayed while the ball return has started). The player's recall fade / ball particles (`nextResolutionFadeTick`, psw1 precedent) stand still during the lead. Dense Scene ON compare (`npm run compare`, traces `tools/compare/traces/asr2-{psub,asub,pnosub}-switch-on.json`, `appStage.opponentTrainerId` 222 for the foe lab: without it the app draws another trainer name and every frame differs):
- player lab `asr2-psub-switch-on`, lead window 1484..1530 (47 frames): 44 of 47 differing (298,845 px) -> 0 of 47 (0 px); the whole capture 1470..1540: 54 of 71 -> 10 of 71 differing (the 10 are 1531..1540, the recall effect, see below);
- foe lab `asr1-sub-ai-switch-on` (`asr2-asub-switch-on`), 3280..3345: 40 of 66 differing (max 2,551 px) -> 0 of 66;
- Scene OFF `asr2-psub-switch-off`: 54 of 71 -> 10 of 71, identical to ON (the ROM draws the swap in OFF too). Scene OFF foe (`asr1-sub-ai-switch-off`): the ROM has NO lead there (SE 15 1483 right after the switch-out dispatch 1481, engine exact), so the engine's OFF foe path never carried the lead and is unchanged (its 54 of 70 differing frames from 1486 are the pre-existing recall-effect residual).
- Remaining residual, not caused here: the player's recall effect (fade / ball) is about 2 rows late in these Golem labs: the no-Substitute control `asr2-pnosub-switch-on` shows the identical sequence (3014, 3014, 4403, 4399, 5785, ... px) 42 rows earlier (42 of 75 frames differ from 1489).
Pin `tests/asr2SubstituteSwapLead.test.ts` (row table, player rows 1487.. -5 px per row, the load row, foe +5 per row from 3297, the control has no slide); it fails with the rule reverted (3 of 4 tests).

**(c) Pursuit interception on a Substitute switch: measured, NOT landed.** Labs `asr2-psubpursuit-switch-{on,off}` (the foe's Pursuit is a level-5 Magikarp, so the doll survives; every "The SUBSTITUTE took damage" print waits for a button, the trace presses A for it). ROM: Pursuit hits the doll (print 1794 `PursuitDmgOnSwitchOut+0x11`), then a second print 1952 (`+0x14`), SE 15 at 2088, send-in SE 15 at 2187 (OFF identical rows: 2088 / 2187). The engine orders `switch-out @1947` (SE 15 1966, -122; send-in 2064, -123) BEFORE its message @2003 (+51): the psw1 branch (`returnMonPursuitPause`, the 17-row lead / 33-row pause) expects the hit's events straight after the RETURNMON print, and a doll-absorbed hit puts a "took damage" print there, so the intercepted-recall rules do not match and the plain switch-out runs. That is an event-layout / command-order issue, not a swap-lead constant, and needs its own ROM-confirmed rows (the 2 vs 1 hp changes in the DAMAGE line are the doll hit not drawing an hp change). No control lab (a no-Substitute control through the same trace is psw1-pursuit-switch-{on,off}). Nothing landed.

**Acceptance (engine = base `9669044e4` + (a) + (b); evidence `.integration/evidence/asr2/`).**
- Corpora (`score.sh`, ON / OFF; exact / offset / missing / extra / mass): T2 4,663 / 1,214 / 0 / 0 / 1,737 and 956 / 177 / 0 / 0 / 298 (25 / 24 aligned seeds); T2X 2,060 / 631 / 0 / 0 / 1,048 and 388 / 118 / 0 / 0 / 294; T2Y 2,064 / 510 / 0 / 0 / 839 and 385 / 77 / 0 / 0 / 143; T2Z 2,360 / 658 / 0 / 0 / 1,250 and 468 / 84 / 0 / 0 / 179; T2W 2,947 / 1,245 / 0 / 0 / 2,347 and 511 / 118 / 0 / 0 / 220; T2V 1,917 / 887 / 0 / 0 / 2,182 and 436 / 106 / 0 / 0 / 961; T2U 1,407 / 429 / 0 / 0 / 929 and 350 / 73 / 0 / 0 / 232; held-out T2T 1,788 / 445 / 0 / 0 / 1,510 and 434 / 70 / 0 / 0 / 420 (12 aligned seeds each). Every number equals the `dde454923` table (1): no corpus moves (no corpus battle has a Substitute switch-out).
- Census 0..199, both scenes, `9669044e4` vs `f22e68969`: eventsDigest + error identical 200 / 200 (ON 63,790 commands, OFF 62,420), 0 type-sequence changes, 0 changed commands.
- Tests: the 288 test files importing `battleResolutionPresentation(Render).ts` / `liveSubstituteSwap.ts` or named `tests/animation/live*` (including the 15 asr1 files, `iu120RowsMirror`, `pau1TimingPauseMark`, `animationBoundaryRatchet`) pass in six 50-file chunks; no timing table changed, so `tests/helpers/iu120Rows.ts` is unchanged, and no animation-less pause was added. `npm run typecheck` clean, `npm run test:gate` 361 files / 2,851 tests, `npm run build` clean.

**Left.** (1) The psubpursuit command order (above). (2) The player's recall-effect 2-row lateness in the Golem labs (`asr2-pnosub-switch-on` control). (3) The foe's print / send-in -1 in `asr1-sub-ai-switch-on` (ROM 3469 / 3523, engine 3468 / 3522; unchanged asr1 state). (4) The foe OFF recall effect residual (from 1486).

## shb2 (ts worker; S11 sound timing, ISSUES #219): the Shell Bell window after a paralysis secondary

Base `465178063`. Evidence `.integration/evidence/shb2/` (`base/`, `final/`, labs `lab5`..`lab12`). Tools `tools/integration/shb2/makeLabs.py` (lab generator: Dragonite L50 Shell Bell holder with Body Slam / Dragon Breath, Zapdos L50 Dragon Rage opens and hurts the holder first so the bell heals; Zapdos, not Tauros: the engine lab stage does not run Intimidate) and `seekPar.sh ROMDIR LAB SCENE [M]` (engine seeds that reproduce the ROM's hp changes AND its paralysis roll; `labCompare.sh --match-damage` matches hp only, not the status roll).

**(a) LANDED: the chain after `BattleScript_MoveEffectParalysis`.** The ROM script between the hit and `BattleScript_ItemHealHP_Ret`: `MoveEffectParalysis+0x0` (statusanimation, SE 119 in ON) -> `+0x7` printfromtable, `waitmessage` 64 -> `goto UpdateEffectStatusIconRet` (`updatestatusicon`, `waitstate`, `return`) -> `MoveEnd` -> `ItemHealHP_Ret+0x7` (SE 152 x3 / 228 / 102) -> `+0xa` (heal print). Labs (ROM paralyzes in `shb2-{bslf,dbrf}-s{7,8}` both scenes, `shb2-bslp-s1-on`, `shb2-dbrp-s1-on`): the paralysis print and SE 119 sit on the same offset as the hit before them, the engine's chain was +3 rows late in ON (SE 152 first row +5 vs +2) and +4 late in OFF (heal print -3 vs paralysis print -7). Cause: `heldItemEffectMessageToMoveEndRows` returned null (the status-icon event sits between the message and MoveEnd, the script was not in `HELD_ITEM_AFTER_EFFECT_MESSAGE_SCRIPTS`). Rule: `BattleScript_MoveEffectParalysis` joins the shb1 whitelist, the status-icon command's `MOVE_INFLICTED_STATUS_ICON_FRAMES` (2) rows are subtracted from the kernel's T (T 7 -> lead 6 ON / 5 OFF), and only the Shell Bell's `BattleScript_ItemHealHP_Ret` takes it (the first version also moved the Cheri Berry cure after the same message and broke `hie1-cheri-{on,off}` / `hie2b`; the restriction restored them and the T2W / T2U moves that came with them).
- Labs, paralysis SE -> chain (ROM / engine before -> after): ON `bslf-s7` (seed 33) 166 / 169 -> 166, `bslf-s8` (19) 166 / 169 -> 166, `dbrf-s7` (42) 166 -> 166, `bslp-s1` (43, the holder is the player) 170 / 173 -> 170; mass `bslf-s7-on` 37 -> 22 (the remaining 22 is the +2 the hit before carries on 11 rows). OFF paralysis print -> heal print: ROM 155; engine 159 -> 155 in `bslf-s7` (33), `bslf-s8` (19), `dbrf-s7` (42).
- Pin `tests/shb2ShellBellAfterParalysis.test.ts` (7 tests: four ON chain gaps, three OFF message gaps); all 7 fail with the rule reverted.
- NOT a rule: the OFF paralysis print itself is -7 rows early in all three OFF labs (ROM: hp done 357 -> `MoveEffectParalysis+0x7` print 366; engine: status command 357, message 359, no rows for `MoveEnd` ... `seteffectwithchance`). That is a hit -> paralysis-message OFF gap, not a Shell Bell one; ON has no such gap (the +2 is inherited). Next candidate; it needs its own labs (any Body Slam / Thunderbolt hit with a paralysis roll).
- Not measured: a poison / burn / freeze secondary with the same script shape (only paralysis has ROM evidence, so only it is whitelisted); `shb2-bslp/dbrp` OFF labs (none of the 12 ROM seeds paralyzed in OFF for the player-holder pairing); T2 s1914 d4 (Thunderbolt) is covered by the same path, not measured separately.

**(b) NOT done (time).** The sbp / sbf ON labs with a fixed-damage move, and T2V s7770 d59 (the sound rows after the Baton Pass switch-in are uniformly -13; the Shell Bell hp row -26 is not an SE row, so no lab separates it yet).

**Acceptance** (engine = base + (a); `score.sh` ON / OFF; exact / offset / missing / extra / mass; all 0 missing / 0 extra; aligned seeds 25 (T2 ON) / 24 and 12 for the others, unchanged):
- ON: T2 4,670 / 1,207 / 1,718 (base 1,737); T2X 2,060 / 631 / 1,048 (same); T2Y 2,069 / 505 / 827 (839); T2Z 2,371 / 647 / 1,209 (same); T2W 2,959 / 1,233 / 2,302 (same); T2V 1,922 / 882 / 2,167 (2,182); T2U 1,407 / 429 / 929 (same); held-out T2T 1,794 / 439 / 1,060 (same). The target windows (T2V s2746 / s5090, T2Y s4287, T2 s1914) moved by -15 / -12 / -19 mass in all.
- OFF: every corpus identical to base (T2 298, T2X 294, T2Y 143, T2Z 179, T2W 212, T2V 961, T2U 232, T2T 195).
- Census 0..199, both scenes, base vs working tree: eventsDigest + error identical 200 / 200 (`census-digest.txt`; 3 battles with changed commands per scene = the rule).
- Tests: Shell Bell / shb1 / shb2 / ofb1 / ofb2 / psm1 / oxr1 / hie1 / hie2 / ais2 / ais5 / hse2 / aud248 / aud252 / sa125 / sag130 / lbrd / iu120RowsMirror / hpb3 / ihl1 / kingsRock, randomRoundSoak x4 and the MoveEnd / orchestrator / parity census files pass; no timing table changed (`iu120Rows.ts` unchanged), no animation-less pause added. `npm run typecheck`, `npm run test:gate` (361 files, 2,851 tests) and `npm run build` green.

**Left.** (1) The OFF hit -> paralysis-message -7 above. (2) Part (b): fixed-damage sbp / sbf labs, T2V s7770 d59. (3) Foe-holder OFF / player-holder OFF labs with a paralysis ROM seed for the Dragon Breath pairing (`shb2-dbrp-s1-off`).

## cbr1 (side lane): cure berry after a status application (t2t1 Next item 3); item 4 not attempted

Step from t2t1 "Next" (ISSUES #219), base master `9669044e4`; Scene ON first, OFF checked. T2T was held out: the rule was fitted on ROM labs only and T2T scored as a check. Landed in one commit (item 3); **item 4 (Scene OFF faint chain after a multi-hit kill, SE 16 +15) was not started**: the time cap went to the T2Z regression below, so there is no lab and no measurement for it, and nothing landed for it.

**Labs** (`tools/integration/cbr1/makeLabs.py`, `seekSeed.py`, `seekEng.sh`, `rerun.sh`; labs `tools/battle-lab/cbr1-{flame-rawst,flame-lum,bslam-cheri,bslam-lum,tw-cheri,tw-lum,tox-pecha,wow-rawst}[-f]-{on,off}.json`, ROM seeds searched so the status procs): secondary Burn (Flame Wheel), Body Slam Paralysis, Thunder Wave, Toxic, Will-O-Wisp, each with a cure berry (Rawst / Lum / Cheri / Pecha) and `-f` (foe-side) variants.

**Rule.** A cure berry that fires after a status application reaches its `playanimation` row (`BerryCure*Ret+0x7`) E + 2 rows after the status icon's row, E = the interpreter's executions between the `BattleScript_UpdateEffectStatusIconRet` status-icon event and the berry's animation event: secondary Burn / Paralysis / Poison and Will-O-Wisp E = 8, Thunder Wave and Toxic E = 10. The generic restart lead put every SE of the chain (152 x3, 228, 102) 12 - E rows late (+4 / +2). The psn2 constant 4 (secondary Poison) is replaced by `12 - E` (`BERRY_CURE_AFTER_STATUS_ICON_ROWS`, `berryCureAfterStatusIconEarlyRows`), restricted to the message scripts `MoveEffect{Burn,Paralysis,Poison,Toxic}`; the next action's used print is +2 rows whenever the berry started early (the psn4 constant, now Scene ON for all of these). Scene OFF is unchanged (its berry has no 152 chain; the OFF cure print path keeps the psn4 rows).

**Sleep is not this shape.** The first version applied the rule to any status icon: T2Z s5877 d2 (Lum after Spore, `MoveEffectSleep`, E = 8) was +1 before and -3 after (T2Z ON 1250 -> 1255). The ROM chain after Sleep is only 1 row early, so Sleep keeps the generic lead (T2Z ON 1250 -> 1245). A Sleep + Lum / Chesto lab would give the +1 residual (5 rows per such window) its own rule; not built.

**Labs, Scene ON, before -> after** (SEs exact / offset, mass): bslam-{cheri,lum}[-f] 5/10, 30 -> 15/0, 0; flame-{rawst,lum}[-f] 3/10, 30 -> 13/0, 0; tox-pecha[-f] 20/10, 20 -> 30/0, 0; tw-{cheri,lum}[-f] 11/5, 10 -> 16/0, 0; wow-rawst[-f] 19/10, 30 -> 29/0, 0: **all 16 exact**; psn2-* labs unchanged; hih1-cheri-on (Thunder Wave + Cheri, then Rain Dance) exact with the icon held 12 rows (10 before). **Scene OFF labs unchanged** (mass: flame / bslam 16, tox-pecha 2, tw 11, wow 9 per lab, 1-2 SEs each): the OFF berry cure print is a separate ROM offset, left.

**Corpora** (`T2U1_OUT=.integration/evidence/cbr1/b tools/integration/t2u1/score.sh NAME on|off`; mass, base `sv-20261128/final-corpora` / t2t1 -> after; 0 missing / 0 extra everywhere, aligned seeds 25 (T2 ON) / 24 (T2 OFF) / 12): ON T2 1737 -> 1727, T2X 1048 -> 1048, T2Y 839 -> 839, T2Z 1250 -> 1245, T2W 2347 -> 2318, T2V 2182 -> 2140, T2U 929 -> 873, **T2T (held out) 1510 -> 1482**; OFF all eight identical (T2 298, T2X 294, T2Y 143, T2Z 179, T2W 220, T2V 961, T2U 232, T2T 420). No corpus worse; every moved window is a status move + cure berry. The Scene ON T2T s6096 d7 / T2U s2142 d4 / s1532 d2 / s733 d24 chains the Next item named moved to ROM rows.

**Census** 0..199 both scenes (`lsd194Census.sh` `9669044e4` vs HEAD, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 ON and OFF, type-sequence changes 0; ON 11 battles have changed command timings (the berry chains), OFF 0.

**Tests.** New `tests/cbr1CureBerryAfterStatusIcon.test.ts` (Tier 1: E = 8 -> 4 rows, E = 10 -> 2, Sleep and a berry without a status icon -> 0; fails without the rule). Updated pins that held the old Thunder Wave + Cheri shape: `hie3HeldItemSounds` (hie3-cheri-on drift -2 -> 0, first SE now exactly the ROM row 737, 16 rows before the command start), `hie2HeldItemRender` (age 12 -> 14), `hie1HeldItemEffect` (cheri command 192 -> 190), `hih1BerryCureNextPrint` (icon hold 10 -> 12), `ldl1PoisonSecondaryTail` (removed constant). Ran every test importing `battleResolutionPresentation` (295 files incl. `randomRoundSoak*`, `lbrd`, `iu120RowsMirror`; no berry rows in `tests/helpers/iu120Rows.ts`), `npm run typecheck`, `npm run test:gate` (361 files / 2851 tests) and `npm run build` green.

**Left.** (1) Item 4: Scene OFF faint chain after a multi-hit kill (SE 16 +15, T2T s8651 d4 OFF), needs the Double Kick / Fury Attack / Bonemerang kill lab in OFF and ON first. (2) Sleep + cure berry: 1 row early in the ROM (T2Z s5877 d2). (3) Scene OFF status + cure berry offsets (labs above). (4) Freeze + Lum/Aspear berry is in the script set but has no lab.

## eti1 (integration lane): the end-turn chain after another end-turn row (t2t1 "Next" item 1, ISSUES #219), two source-named rules, 2 commits

Step from t2t1 (5) Next item 1: the end-turn animation chain starts 3-10 rows early after another end-turn row (Leech Seed drain gen:180 -8 / -10 / -4, poison / burn tick gen:148 -7 / -4 / -6 / -3). Labs first; the corpora were only scored. T2T is held out (probe artifacts read as leads, scored as a check).

**Labs** (`tools/integration/eti1/makeLabs.py` builds `tools/battle-lab/eti1-{td,dt}-{pf,ff}-{on,off}.json` from `wtl1-rain-player-on.json`; Rattata Lv50 x2, Leech Seed on one side, Toxic on the other, Harden fillers, 4 turns; `td` = the poisoned battler acts first in the end turn so the tick comes first and the other side's drain second, `dt` = the seeded side first so the drain comes first and the tick second; `pf` / `ff` = which side is faster / which side is poisoned; `labCompare.sh --match-damage --max-seed 2000`, engine seed 2).

**Source rows.** End-turn order is `DoBattlerEndTurnEffects` per battler in turn order (Leech Seed before the poison case inside one battler, so "tick then drain" and "drain then tick" need two battlers). `BattleScript_PoisonTurnDmg`: `printstring HURTBYPOISON; waitmessage LONG; (DoStatusTurnDmg) statusanimation; (DoTurnDmg) healthbarupdate; datahpupdate; tryfaintmon; checkteamslost; end2`. `BattleScript_LeechSeedTurnDrain` -> `LeechSeedTurnPrintAndUpdateHp`: `healthbarupdate; datahpupdate; printfromtable; waitmessage LONG; tryfaintmon BS_ATTACKER; tryfaintmon BS_TARGET; end2`.

**Rule 1 (commit a040343b3): the drain after a poison tick** (`td` labs). The ROM's drain animation starts at A = max(E, S + 26), E = `LeechSeedTurnDrain+0x7` exec row and S = the tick's last SE 148 row (its hp row - 1): `LaunchAnimation`'s IsBattleSEPlaying wait (seg127, the same family as the weather / hit drain gates). The engine launched at E (lag 9). ENG - ROM before: -9 / -3 / 0 / 0 on the four turns (tick bars D = 7 / 13 / 19 / 25 rows); the rule is launch lag max(9, 25 - D) (`LEECH_SEED_DRAIN_AFTER_TICK_ANIMATION_LAG_ROWS`, `applyHpHitTails`'s turn-damage branch; PSN tick animation + animated seeded drain only; minimumFrames moves with the lag).

**Rule 2 (commit 4e4b0e0bf): the tick print after a drain print** (`dt` labs, both scenes). The poison / burn tick's print after `LeechSeedTurnPrintAndUpdateHp`'s print starts 7 rows earlier than the engine: `END_TURN_PRINT_AFTER_PRINT_ROWS` (5, ptc1: end2, the state machine's return, the next state's entry) + 2 (the script's two `tryfaintmon` rows after the wait). The tick's SE 148 x6 and hp row move with the print. `endTurnChainLeadRows` returns `END_TURN_PRINT_AFTER_LEECH_SEED_PRINT_ROWS` (7) when the previous message is `LeechSeedTurnPrintAndUpdateHp`.

**Labs before -> after** (SUMMARY exact / offset, mass; Scene ON): td 81 / 23, 126 -> 101 / 3, 6 (both td labs); dt 77 / 27, 174 -> 101 / 3, 6 (both dt labs). The 3 remaining offsets per lab are Harden's second SE 120 at -2 (the unnamed Harden term already listed under hbt1, every Harden in these labs). Prints 24 / 24 exact in all four ON labs. Scene OFF: dt PRINTS 20 / 4, mass 28 (the tick print -7 on every turn) -> 24 / 0, td OFF was already exact. Damage matched in every lab (`--match-damage`, seed 2).

**Corpora** (`T2U1_OUT=.integration/evidence/eti1/{base,after} tools/integration/t2u1/score.sh`, base = master 259cc6105 scored once, after = HEAD a040343b3; TOTAL exact / offset / missing / extra / mass, ON then OFF): the seven tuning corpora T2 (4663 / 1214 / 0 / 0 / 1737; 956 / 177 / 0 / 0 / 298), T2X, T2Y, T2Z, T2W, T2V, T2U are **identical to the base** in both scenes (no tuning window has a Leech Seed + poison neighbour in the two shapes the labs name; every one is 0 missing / 0 extra). Held out T2T ON: 1794 / 439 / 0 / 0 / 1060 -> **1820 / 413 / 0 / 0 / 928** (move-animation SE 1387 / 342 / 848 -> 1413 / 316 / 716; seed 8651 only: the `T2T s8651 d12` drain after a tick and the `d10` tick after a drain, exactly the two shapes); T2T OFF 437 / 67 / 0 / 0 / 195 unchanged (seed 8651 OFF's print rows moved, no sound rows).

**Census** 0..199, both scenes (`lsd194Census.sh` 259cc6105 vs HEAD, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 in ON and OFF, type-sequence changes 0, **0 changed commands** (63790 ON / 62420 OFF); `tree/` copies deleted, shards kept in `.integration/evidence/eti1/census/`.

**Verification.** `tests/eti1EndTurnChain.test.ts` (Tier-1: dt-pf-on SE 148 x24 / 180 / 179 on the ROM rows; td-pf-on SE 180 / 179; each fails with its constant neutralised, checked). 236 test files, 5,421 tests green (2 vitest workers: every test mentioning Leech Seed / `END_TURN_` / `PoisonTurnDmg` / lsd3 / ldw1 / gdl1 / ldl1 / psn / etk / ptc / hih1 / pmc2, `randomRoundSoak*`, `lbrd`, `iu120RowsMirror`, `animation/live*`); `npm run test:gate` 361 files / 2,851 tests green; `npm run typecheck` clean; `npm run build` green. `tests/helpers/iu120Rows.ts` mirrors no constant touched (the leads are message `leadFrames` and a drain launch lag, neither in the mirrored tables).

**Left (not fitted, with the reason).**
- T2U s2058 d2 (drain -10 after a Confuse Ray body + berry), T2Z s5877 d4 (drain -4 after a hit SE 12 with no other end-turn row), T2V s5090 (tick -6 x3 after gen:127), T2U s2865 d2 (tick -3 after Future Sight), T2T s2825 d20 (tick -4): other predecessors than the two shapes labbed here. No lab was built for them in this step (the drain-after-a-hit-only and Confuse Ray + Sitrus lab shapes are the next two), and none of their windows moved, so they are unexplained, not refuted.
- The burn tick after a drain (Rule 2 covers it by label, no burn lab) and the burn tick before a drain (Rule 1 is PSN-only: BRN's SE rows differ).
- Harden's second SE 120 -2.

## ofs1 (ts worker): Scene OFF status-print offsets (shb2 / cbr1 / rec2 "Left", ISSUES #219), 4 rules, 5 commits

Base master 2960b482e. Scene OFF :8014 first. Labs first (labCompare.sh `--match-damage`, recorded engine seeds, `tools/integration/cbr1/rerun.sh`), one commit per rule. Evidence: `.integration/evidence/ofs1/` (not in git).

**(a) `e315b3b06` Burn / Paralysis secondary print in OFF.** ROM rows after the hit's hp: critmessage / waitmessage / resultmessage / waitmessage / `seteffectwithchance` (5 rows) -> `BattleScript_MoveEffect{Burn,Paralysis}` -> print, the same 3-row status command as Poison (psn3). The engine's `poisonSecondaryNext` lead gated only Poison / Toxic; new `statusIconSecondaryNext` (all `isMoveInflictedStatusIconScript`) makes OFF Burn / Paralysis take the same tail + `SCENE_OFF_POISON_STATUS_EXTRA_ROWS`. Labs: shb2-{bslf-s7,bslf-s8,dbrf-s7}-off print mass 14 -> 0; cbr1-{bslam-cheri,flame-rawst}-off status print exact. Pin `tests/ofs1StatusSecondaryOff.test.ts` (Shell Bell chain gaps 366 / 365 / 359, cbr1 labs 338 / 176). Pins updated: sag130 / sa125 `isPoisonStatus` mask 0x8 -> 0x58, randomRoundSoak Baton Pass seed 34 -> 37 (presentation timing moved).

**(b) `e9556fe85` + b2 `e0d0be27b` OFF cure berry after a secondary status.** The OFF berry `playanimation` Pausex20 ends early by `3 - (E - 42)` rows (E = interpreter executions between the status icon and the berry's `playanimation`; 42 for Burn / Par / Poison / WoW, 44 for Toxic / Thunder Wave) and the icon holds 13 rows when the next action's used print follows (psn4's shape). b2: the E-dependent rule applies only where the next print is the used print (the labs' shape); any other print after the cure keeps psn4's 3 after Poison / Toxic and 0 after Burn / Paralysis (T2V s5090, Toxic + Lum then the weather line, stays exact; the first version regressed it +8 mass). New kind `tox-lum` in `tools/integration/cbr1/makeLabs.py`, labs `cbr1-tox-lum-{,f-}{on,off}`, `ofs1-tox-lum-surf-off` (Chansey tank uses Surf). Labs OFF: all 16 cbr1 + the 3 new labs print / SE mass 0 (the first-glyph "missing 1" is pre-existing on every lab). Pins: berry print + next print rows for 8 labs.

**(c) `2dca80feb` OFF "is in love" after Heal Bell.** `IN_LOVE_TRANSITION_ROWS` -2 -> 0 (gsp3's -2 was ON-fitted) and `healBellTailRows` returns `HEAL_BELL_TAIL_ROWS - iconSecondRow` for the in-love print in OFF too. hbt1-inlove-foe-off prints -2 / -5 / -5 -> 0 (mass 30 -> 5). Follow-up `HEAD`: `tests/sub157SceneOffSubstitute.test.ts` held the old ON-longer-by-2 in-love pause; now both scenes' pauses are equal.

**Corpora, Scene OFF** (`T2U1_OUT=.integration/evidence/ofs1 tools/integration/t2u1/score.sh`, exact / offset / missing / extra, mass; base 2960b482e once, after = e0d0be27b): T2 956/177/0/0 298 -> 959/174/0/0 290; T2X 388/118 294 -> 389/117 290; T2Y 385/77 143 -> same; T2Z 468/84 179 -> 470/82 175; T2W 513/116 212 -> 518/111 161; T2V 436/106 961 -> same; T2U 350/73 232 -> 352/71 199; held-out T2T 437/67 195 -> same. 0 missing / 0 extra everywhere, no window worse by more than 0 rows. ON corpora were not rescored (the rules are OFF-gated; the ON constants are unchanged).

**Census** 0..199 both scenes (`lsd194Census.sh` 2960b482e vs e0d0be27b): eventsDigest identical. **Tests:** every importer of `battleResolutionPresentation.ts` (287 files) green after the sub157 pin; randomRoundSoak*, lbrd, snd1*, ais2 / ais5, hse2, aud248 / aud252, sa125, sag130 green; `npm run test:gate` 361 files / 2851 tests, `npm run build` green, typecheck green.

**Left.** (1) A second-mover Toxic + Lum lab (`ofs1-tox-lum-surf2`): the engine shows no berry print and the Toxic print -6 against the ROM (unexamined). (2) The end-turn / weather print after an OFF cure berry (T2V s5090 shape) is exact only because b2 keeps psn4's constants; no lab. (3) In-love OFF after Heal Bell: the CantAttack print is -1 (`PRE_MOVE_IN_LOVE_TO_CANT_ATTACK_PRINT_ROWS` = 3 is ON-fitted), the used print after the in-love print +1, and a turn-3 RNG roll differs from the ROM's in hbt1-inlove-foe-off. (4) T2V's OFF mass (961) is untouched by this step.

## mhf1 (side lane): Scene OFF / ON faint chain after a one-hit multi-hit kill (t2t1 Next item 4); Leech Seed body after a faint (item 5) measured, not landed

Step from t2t1 "Next" (ISSUES #219), base fold-b `5b2bc4502`; Scene OFF first, ON checked. T2T was held out: the rule was fitted on ROM labs only and T2T scored as a check. Item 4 landed (commits `637405682`, `a041f5f36`, `83ccef88e`); item 5 is a measurement only.

**Labs** (`tools/integration/mhf1/makeLabs.py`, `makeLsLabs.py`; `tools/battle-lab/mhf1-<kind>-<p|f>-{on,off}.json`; p = the player's Rattata kills the foe Dunsparce, f = the foe's Rattata kills the player's; the f labs press the replacement). Kinds: dk / dn / fa / bm / pm = hit-2 kills (Double Kick SE and neutral, Fury Attack, Bonemerang, Pin Missile), dk1 / bm1 = the kill on hit 1 (the Dunsparce is L10: one `DoMultiHit+0x1b`, then `MultiHitPrintStrings`; this is T2T s8651 d4's shape), t1 = Tackle single-hit control. fa1 / pm1 are hit-2 kills at L50 (the damage is too low to kill on hit 1; they are extra hit-2 controls, not hit-1 labs). The hit-2 kills and the single-hit control were already exact in Scene OFF (the diagnosis of T2T d4 as a hit-2 kill was wrong).

**Rule.** A `BattleScript_DoMultiHit` loop with no previous loop box (a one-hit loop) whose own scripts (`DoMultiHit`, `MultiHitLoop`, `MultiHitPrintStrings`, `MultiHitEnd`) run straight into `play-faint-cry` closes its `printstring STRINGID_EMPTYSTRING3` box like a Scene OFF hit 2+ box: it lasts to the PrintStrings print - 1 (`offFinal`, both scenes) instead of the 24-row text minimum, which put the box 14 rows late (the kill hit's hp command has no tail, so the box starts ~4 rows before ROM `+0x2b`). The faint gate matters: T2X s7778 has one-hit loops that end without a KO (hit 2 not thrown, `HITXTIMES` then `MultiHitEnd`), and the first version without the gate made T2X OFF 294 -> 348 / ON 1048 -> 1084; it is the same census-visible `hp` command change (kill hit hp min 28 -> 0 + tail, the box's new timing flows into `hpPrintTailTiming`), validated by the labs. Triple Kick (`DoTripleKickAttack`) is untouched.

**Labs before -> after (SE exact/offset, mass; engine seed matched by `--match-damage`).** Scene OFF: dk1-p 1/1, 9 -> 2/0, 0; dk1-f 1/1, 9 -> 2/0, 0; bm1-p 1/1, 5 -> 2/0, 0; bm1-f 1/1, 5 -> 2/0, 0 (prints exact too: the HITXTIMES / result prints +6 / +10 -> 0). Scene ON: dk1-p / dk1-f 9 -> 0 (3/0); bm1-p / bm1-f 5 -> 2 (3/2: two SEs 1 row each, the Bonemerang ON body, left). Controls unchanged: dk / dn / fa / bm / fa1 / pm1 / t1 OFF mass 0 (pm OFF 1 and the ON hit-2 kills dk 2, dn 2, bm 6, pm 1 are as before; fa / fa1 / t1 ON have the pre-existing missing SEs, mass 115 / 115 / 28).

**Corpora** (`T2U1_OUT=.integration/evidence/mhf1/{base,after} tools/integration/t2u1/score.sh NAME on|off DIR`; mass, 0 missing / 0 extra everywhere, aligned seeds 25 (T2 ON) / 24 (T2 OFF) / 12 others, base with the rule's label disabled = the old engine): T2 ON 1727 -> 1727, OFF 298 -> 298; T2X 1048 / 294 unchanged; T2Y 839 / 143 unchanged; T2Z 1204 / 179 unchanged; T2W 2273 / 212 unchanged; T2V 2140 / 961 unchanged; T2U 873 / 232 unchanged; held-out T2T OFF **195 -> 128** (s8651 98 -> 31: the SE 16 +15 and the summary SEs of d4), T2T ON 1032 -> 1040 (s8651 480 -> 488: SE 16 +6 -> -8, the cry / SE 5 / SE 114 of that faint +2 each worse by 2 rows).

**Why T2T ON gets 2 rows worse.** T2T s8651 d4 drains 16 of 163 HP: the ROM's bar runs ~17 rows (`+0x1f` 480 -> `+0x22` 499), the engine's kill-hit hp command keeps `HP_TIMING` min 28 (starts 10 rows early, ends aligned). The lab-fitted box now removes the compensating +6, leaving the bar-model error visible (-8). The fix is the hp bar model (min 28 for a short drain), not a box constant; it was not attempted (single-seed, no ROM lab with a short drain; same family as the "T2T ON only +6 / -2" note of t2t1).

**Census** 0..199 both scenes (`lsd194Census.sh` `5b2bc4502` vs `83ccef88e`, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 ON and OFF, 0 type-sequence changes; 3 battles per scene have changed command timings (seeds 20 Foe Marowak Bonemerang, 41 Foe Combusken Double Kick, 85 Combusken Double Kick / Ledian Comet Punch: kill hits, box 24 -> 9..14 rows, hp 28 -> 0 + tail).

**Tests.** New `tests/mhf1OneHitMultiHitKillBox.test.ts` (Tier 1: the one-hit kill box = print - from - 1 in OFF and ON; a one-hit loop without a faint (T2X s7778) and Triple Kick keep the generic box; fails with the rule reverted). `hitAllLoopEmptyBoxTiming` is exported for it. The 203 test files naming multi-hit moves / scripts, the 114 sound / faint / animation-live files, `randomRoundSoak*`, `lbrd`, `iu120RowsMirror`, `battleResolutionPresentation` pass; no pin changed.

**(b) Leech Seed move body after a faint and send-in: measured, NOT landed.** Labs `mhf1-ls-{after,first}-{on,off}` (the foe's Dunsparce Leech Seed after the player's Rattata Scratch / as the first action; `makeLsLabs.py`; Scratch has no live body adapter in either lab, so the hit's own SE is -5 there). Findings: Scene OFF exact in both (SE 1/0, prints exact); Scene ON `first` (the foe's Leech Seed is the first action) is exact (print 30, body SEs 100.. +0); Scene ON `after` has the whole Leech Seed chain (print, body SEs, drain) -12 while the preceding hit SE is -5, i.e. the Leech Seed print starts ~7 rows early relative to the previous hit's chain. T2U s2058 d1 (ENG print 762 vs ROM 770, body SEs -11, hit before it -2: ~6 rows) matches that. T2T s8651 d8 does not: its send-in SE 15 is already -22 and the PSN tick's SEs -16..-21 before Leech Seed starts (ENG message 1510 vs ROM `EffectLeechSeed+0x0` 1523 = -13, relative +3..+6), so the d8 offset is inherited from the faint -> replacement -> PSN tick chain (fsm1 press phase / eti1 territory, out of this step), not a Leech Seed constant. `LSE2_BODY_LEAD_MOVE_IDS` (lead 36, calibrated lead 7) is therefore left as is: the `after` -7 is a print-start question of a no-damage status move after a hit in Scene ON, and one clean rule would need a non-Tackle / non-Scratch (adapter-backed) previous hit lab first.

**Left.** (1) The kill-hit hp bar model: engine min 28 vs ROM ~17 rows for a short drain (T2T s8651 d4 ON -8); needs a short-drain kill lab. (2) Bonemerang ON hit-1 kill: two SEs 1 row each (mass 2). (3) Item 5: the Leech Seed print after a hit in Scene ON (-7, needs an adapter-backed previous hit lab: Water Gun / Ember / Vine Whip) and the faint -> replacement -> PSN tick chain of T2T s8651 d8. (4) `fa` / `fa1` / `t1` Scene ON labs miss 2 / 2 / 1 SEs (pre-existing).

## eti2 (integration lane): the end-turn windows eti1 left (ISSUES #219), three source-named rules, 3 commits

Step from eti1's Left list. Labs first (`tools/integration/eti2/makeLabs.py` -> `tools/battle-lab/eti2-*-{on,off}.json`, `labCompare.sh --match-damage --max-seed 2000`, engine seed 2 unless noted); the corpora were only scored. T2T is held out (check only).

**Rule 1 (c2578c634): the poison / burn tick after Rain's / Sun's end-turn animation** (gen:127 / its Sun twin; T2V s5090 gen:148 -6 x3). The tick's print opens 6 rows (Rain) / 1 row (Sun) later than the engine launched it; one function before `endTurnChainLeadRows`. Labs eti2-{rain-psn-pl, rain-psn-fo, rain-brn-pl, rain-brn-fo, sun-psn-pl} Scene ON, SUMMARY exact / offset, mass: rain-psn 31 / 27, 150 -> 55 / 3, 6; rain-brn 30 / 7, 30 -> 34 / 3, 6; sun-psn 31 / 27, 30 -> 55 / 3, 6 (the 3 offsets are Harden's second SE 120 -2, the unnamed hbt1 term); PRINTS 24 / 24 exact. Scene OFF has no weather animation: unchanged.

**Rule 2 (4aaa2827e): the next action's print after a Persim confusion-cure print** (`BattleScript_BerryCureConfusionRet`; T2U s2058 d1 head / d2). The cure print box lasts 118 engine rows against the ROM's hold 128 (Leech Seed print, u = 2) / 130 (Harden, u = 4), so the next used print gets `leadFrames` = 8 + u (`usedPrintAfterConfusionCureBerryLeadRows`, u = the used print's `provenance.instructionExecution`); the Leech Seed drain after it moves with the print. Scene OFF: the cure's Pausex20 hold is 3 rows shorter than the ROM when the previous print is the confusion script (`BERRY_CURE_AFTER_CONFUSION_PRINT_OFF_PAUSE_EARLY_ROWS`). Labs eti2-cr-berry-{seed,drain}: ON mass 214 / 162 -> 4 / 6, OFF drain 10 -> 1.

**Rule 3 (0cb151ffe): Future Sight's cast print, Scene ON** (`BattleScript_EffectFutureSight`, STRINGID_PKMNFORESAWATTACK; T2U s2865 d2 tick -3). Opens 3 rows later (`FUTURE_SIGHT_CAST_PRINT_LEAD_ROWS`). Labs eti2-fs-psn-{pl,fo}-on: 26 / 29, 84 -> 55 / 0, 6 and 42 / 15, 42 -> 6. Scene OFF is already exact (the +3 applied to OFF made PRINTS mass 58 -> 70, so it is ON only).

**Burn tick / drain (item c): no change.** eti2-brn-{td,dt}-{pf,ff}-{on,off} (BRN twins of the eti1 labs) are already exact on both sides of the ROM; eti1's PSN-only rule 1 is not extended because the ROM shows no wait there.

**Corpora** (`.integration/evidence/eti2/scoreall.sh`, `T2U1_OUT=DIR tools/integration/t2u1/score.sh`; base = fold-b e42044945 scored once, after = HEAD 0cb151ffe; TOTAL exact / offset / missing / extra / mass; 0 missing / 0 extra everywhere; aligned seeds 25 / 24 (T2) and 12 (others) identical to the base). ON then OFF:

| corpus | base ON | after ON | base OFF | after OFF |
|---|---|---|---|---|
| T2 | 4668 / 1209 / 1727 | 4668 / 1209 / **1720** | 956 / 177 / 298 | same |
| T2X | 2060 / 631 / 1048 | 2066 / 625 / **1030** | 388 / 118 / 294 | same |
| T2Y | 2064 / 510 / 839 | 2076 / 498 / **827** | 385 / 77 / 143 | same |
| T2Z | 2371 / 647 / 1204 | same | 468 / 84 / 179 | same |
| T2W | 2966 / 1226 / 2273 | same | 513 / 116 / 212 | same |
| T2V | 1927 / 877 / 2140 | 1939 / 865 / **2036** | 436 / 106 / 961 | same |
| T2U | 1425 / 411 / 873 | 1441 / 395 / **755** | 350 / 73 / 232 | 350 / 73 / 232 |
| T2T (held out) | 1825 / 408 / 900 | 1836 / 397 / **782** | 437 / 67 / 195 | 437 / 67 / **192** |

No corpus is worse in any cell; T2V s5090 ON (tick after gen:127) and T2U s2058 d2 / s2865 d2 moved to the ROM rows. T2Z and T2W ON are unchanged (no window of these shapes). T2U OFF identical; T2T OFF 195 -> 192 (the cure pause).

**Census** 0..199, both scenes (`lsd194Census.sh` e42044945 vs HEAD, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 in ON and OFF, type-sequence changes 0; changed command timings: ON 12 battles / OFF 7 battles (63790 / 62420 commands); `tree/` and `src/` copies deleted, shards kept in `.integration/evidence/eti2/census/`.

**Verification.** `tests/eti2WeatherTick.test.ts` (6 Tier-1 pins on ROM rows: rain-psn-pl SE 148, rain-brn-pl SE 144, sun-psn-pl, cr-berry-seed-on SE 169 [951, 961, 971], cr-berry-drain-on SE 180 / 179 [676, 2706] / [789, 2819], fs-psn-pl-on seed 2 SE 148 first 323, then 822, 836; each fails without its rule). Related tests (every Leech Seed / poison / burn / eti1 / ldw1 / lsd3 / gdl1 / ldl1 / psn* / Future Sight file: 23 files / 145 tests), `randomRoundSoak*` + `tests/animation/live*` (80 files / 1073 tests) green with 2 workers; `npm run typecheck` clean; `npm run test:gate` 361 files / 2,851 tests green; `npm run build` green. `tests/helpers/iu120Rows.ts` mirrors no touched constant (message `leadFrames` and an OFF pause only).

**Left.**
- T2Z s5877 d4 (drain after a hit, -2 left after gdl1): not reproduced. The lab eti2-hit-drain-pl used Tackle, which has no live body adapter (SE 139 missing, -21 after): a lab artifact, not evidence. Next: the same lab with a body-adapter move (e.g. Scratch / Pound-class bodies that have adapters).
- Future Sight landing prints `MonTookFutureAttack+0x3` -10 and `FutureAttackMiss+0x10` -48 rows (ON and OFF): seen in the labs, no lab-fitted rule, not in any corpus window.
- Harden's second SE 120 -2 (every Harden lab).
- OFF Future Sight and the burn tick / drain labs are exact: nothing to do.

## hpb1 (side lane): the small-drain kill hp bar (mhf1 "Left" 1): measured exact, premise not confirmed, no engine change

Step from mhf1 "Left" 1 (ISSUES #219), base fold-c `e474180ed`. Scene ON first, OFF checked. T2T held out (leads only). Measurement-only: no src file changed, so the 7 tuning corpora, held-out T2T and the census are unchanged by construction (the scores are mhf1's `after`; a re-score would be identical).

**What decides the ROM bar rows.** `MoveBattleBar` / `CalcNewBarValue` (battle_interface.c): maxHP >= 48 (`B_HEALTHBAR_PIXELS`): 1 HP per frame (drain E HP = E bar frames); maxHP < 48 uses the Q_24_8 branch (`maxHP * 256 / 48` per frame). Cmd_datahpupdate waits for the controller's exec flags, so the command lasts bar frames + 1. There is no minimum in the ROM. The engine's model (`battleHealthBarAnimationFrames`, `battleResolutionCommandDuration` hp case = `max(timing.minimumFrames, bar + 1) + tailFrames`) is the same; the `HP_TIMING` 28 floor is a fit that `applyHpHitTails` (hpf1 / hpf2 / hpf4m / hpf5, shb2, mhf1) already removes for every hit -> message / MoveEnd / faint-chain shape. A debug print on T2T s8651 ON (all 18 hp commands) showed the d4 kill hits are `{minimumFrames: 0, tail 5}` (foe, hit -> message) and `{minimumFrames: 0}` (player faint chain): no 28-floor survives on them.

**Labs** (`tools/integration/hpb1/makeLabs.py`; `tools/battle-lab/hpb1-<kind>-<p|f>-{on,off}.json`, 48 labs; `--match-damage`). kN = Dragon Rage kill of a Dunsparce with HP 80 + N for N = 1 / 4 / 8 / 16 / 32 (3 turns: a 1-HP up to 32-HP drain on a full and partial bar); kdN / knN (4 / 16 / 32) = a one-hit Double Kick kill of an SE (Dunsparce) / neutral (Mudkip, T2T d4's shape) target; nN (4 / 8 / 16 / 32) = non-kill Seismic Toss of N HP; p = the player's Rattata attacks, f = the foe's (replacement presses appended; the foe has no second mon, so SE 114 is not reached). Result: every SE 13 -> SE 16 (hit to faint SE) span, i.e. the bar + the kill chain, is ROM-exact in both scenes for all of k1..k32, kd, kn (ON: ROM = ENG = bar + 111 rows, e.g. k4 115, k16 127, k32 143; the whole-lab +2 / -12 ENG-ROM offsets are the earlier Dragon Rage hit SE and the missing Tackle body adapter, constant before the kill). OFF: all kN / kdN / knN SE tables exact (mass 0). Non-kill nN: OFF exact (mass 0); ON the Seismic Toss hit -> next print is exact for n8 / n16 / n32; n4 ON has a -7 after the player's low-HP beep (SE 90 -> next message print, ROM 18 / ENG 11 rows in ON only, OFF 18 / 18) and the n4-f ON faint SE -> print is ROM 17 / ENG 10 (Tackle kill without a live body adapter; the DR / DK kills are 17 / 17), both single-class leads, not bar length.

**Where T2T s8651 d4 ON really differs.** `tools/integration/hpb1/segRows.py` on res4: the whole segment is -9 / -10 from its first row (the Scene ON low-HP loop SE 176: ROM first beep at commit + 100, ENG + 91, before any d4 action); SE 13 -10, SE 123 -10, SE 13 -10, cry -10, SE 16 -10 are all the same -10 (the d4 bar + kill is exact, as in the labs), then SE 114 / SE 15 / cry are -2: the faint SE 16 -> send-in SE 114 span is ROM 69 / ENG 77 rows (+8), a faint -> send-in chain gap, not the bar. So the mhf1 reading "SE 16 +6 -> -8 is the bar model" mislabelled a carry-in (the low-HP loop phase at the segment start) as the bar.

**Left.** (1) The Scene ON low-HP loop phase at commit (T2T s8651 res4 -9, ROM first SE 176 commit + 100 vs ENG + 91). (2) The faint SE 16 -> send-in SE 114 span in T2T s8651 d4 (+8 rows; needs a lab that sends in a replacement after a Double Kick one-hit kill; the hpb1 f labs have no second foe). (3) n4 ON: SE 90 (low-HP beep) -> next print -7 and Tackle-kill faint SE -> print -7 (adapter-less mv33 labs). (4) Tackle body (mv33) has no live adapter (SE 139 missing in every hpb1 ON lab).

**Tests.** New `tests/hpb1SmallKillBar.test.ts` (Tier 1 pin of the measurement: a 1 / 4 / 8 / 16-HP kill's hp command has `minimumFrames` 0 and lasts bar + 1 + tail rows; it fails 4/4 if the faint-chain floor is put back to 28). `npm run typecheck` green.

## tvo1 (ts worker): T2V Scene OFF's 961 mass is one decision (Sandstorm ends on a Wish cast turn)

Base `38542a440`. T2V OFF scored 961 (exact 436 / offset 106 / 0 missing / 0 extra) against 125-290 on the other OFF corpora. `tools/integration/t2k4/probe.sh` (an.sh / classes / bigwin / big3 over `.integration/evidence/tvo1/`): **one window, s192 d13, carried about 695 of the 961** (the next-largest decision is 73).

**Ranked T2V OFF list on the base** (own mass, ROM row named where one exists):
1. s192 d13 (about 695 of the mass): after a Wish cast turn on which the Sandstorm ends, every ENG row to the faint is 47 early (ENG `cmd 0.1 move-animation min=47` after the ROM `BattleScript_EffectWish` `attackanimation` Pausex20 is not on the ROM's weather-END print). ROM rows: `BattleScript_DamagingWeatherLoop+0x31..0x35` (tick), `BattleScript_DamagingWeatherContinuesEnd+0x9`, then `BattleScript_EffectRollout+0x0` (the next turn). **Landed (below).**
2. s4941 d12: hit SE 13 -8 x2 after `cry@switch-in` (73). A switch-in class, not a Wish / weather shape; no lab built.
3. s7770 d59: switch-in -3 (54 with its tail) and hit -21 (48): the ofb2 (c) Shell Bell / switch leftover.
4. s7770 d53 +7 (27).
5. s192 d13 leftovers (after the rule): +6 x3 (21), -4 x2 (14), +3 x6 (6), party summary -7 (press phase, fsm1 class).
6. s9995 d0 `cry@faint` -7 (14, press phase, fsm1 class); s2746 d0 hit +9 (9); s2174 d7 +6 (7); s5090 d4 -6 (7).
Everything under 3 is single-seed or press-phase; not fitted.

**Rule (one commit, `ad316bae0`).** Scene OFF: the 47-row `attackanimation` Pausex20 that ofb1 / off148 put after a no-hit Wish cast before the next end-turn weather TICK (`BattleScript_DamagingWeatherContinues`) also applies before the weather-END print. `BattleScript_SandStormHailEnds` is the same `printfromtable; waitmessage LONG; end2` shape as `DamagingWeatherContinues`, so the same script position and the same pause follow. Change: `weatherTick` in `sceneOffNoHitPauseFrames` (`battleResolutionPresentation.ts`) accepts `BattleScript_SandStormHailEnds`. Sandstorm lasts 5 turns and Wish casts on turn 5, so the ends turn is the cast turn.

**Labs** (`tools/integration/tvo1/genLabs.py` -> `tools/battle-lab/tvo1-{sep,sept}-{on,off}.json`; player Snorlax Sandstorm / Seismic Toss / Wish vs a Harden Chansey; sept: turn 2 is Toxic so a poison tick SE follows the ends print; Seismic Toss and Harden keep ROM and ENGINE_RNG_SEED 0 damage-matched). `labCompare.sh` before -> after: tvo1-sep-off PRINTS mass 47 -> 0; tvo1-sept-off SUMMARY mass 47 -> 0 (SE 16 -47 -> exact; the poison print -47 -> 0); tvo1-sep-on / tvo1-sept-on unchanged (PRINTS exact 21 / offset 10 / mass 124, SUMMARY 173). A Rollout-locked lab (cast turn followed by a turn without a press) was dropped: the ROM Rollout misses (90%) and no engine seed 0..300 matched damage; the follow-on no-press shape is covered by the T2V corpus only.

**Corpora** (Scene OFF mass, base -> after; 0 missing / 0 extra everywhere; aligned seeds unchanged): **T2V 961 -> 301** (exact 436 -> 439, offset 106 -> 103); T2 290 -> 290, T2X 290 -> 290, T2Y 143 -> 143, T2Z 175 -> 175, T2W 161 -> 161, T2U 199 -> 199, held-out T2T 125 -> 125. Scene ON identical to the base on all eight (T2 1,701, T2X 1,030, T2Y 815, T2Z 1,204, T2W 2,273, T2V 2,021, T2U 755, T2T 790). Arms: `.integration/evidence/tvo1base/` (base) and `tvo1b/` (after). (The ofs1 table's older T2T / T2V ON numbers came from earlier bases.)

**Census** 0..199 both scenes (`lsd194Census.sh` 38542a440 vs ad316bae0): eventsDigest + error identical 200/200 in both; ON 0 changed commands; OFF 199 / 200 battles identical, seed 148 has one command type-sequence change (the inserted Pausex20 `attackanimation` command before the Sandstorm-ends print, the ROM-faithful presentation change; its Wish / Sandstorm-end shape is the off148 case). Arms in `.integration/evidence/tvo1/cen/`.

**Tests.** New `tests/tvo1SandstormEndsAfterWish.test.ts` (Tier 1: tvo1-sept-off faint SE 16 on ROM row 6358; ENG 6311 without the rule, checked with the source file at the base). Importers: 289 files naming `battleResolutionPresentation` (3 slices), the Wish / weather / off148 / ofb / wsh family, iu120RowsMirror, lbrd, snd1*, ais2 / ais5, hse2, aud248 / aud252, sa125, sag130 green. **One failure, pre-existing:** `tests/randomRoundSoak.test.ts` "ISSUES #89: seed 3's mid-turn Baton Pass openpartyscreen halt resumes through the forced party selector" (`batonPassCommitFrame` null) fails identically with `battleResolutionPresentation.ts` at `38542a440`; not touched. `iu120Rows.ts` not touched (no table change). `npm run typecheck` green, `npm run test:gate` 361 files / 2,851 tests green (three shards), `npm run build` green.

**Left.** (1) s4941 d12 OFF hit SE 13 -8 x2 after `cry@switch-in` (73) needs a switch-in lab. (2) s7770 d59 -21 Shell Bell / switch (ofb2 (c)). (3) The T2V OFF residue is 301, mostly single-seed or press-phase. (4) The Rollout-locked variant of the Wish cast turn (next turn without a press) has no deterministic lab. (5) The pre-existing randomRoundSoak seed 3 Baton Pass failure above.

## fsl1 (integration lane): Future Sight landing prints, the failing Fake Out (ISSUES #219), 1 engine rule + 1 lab-staging fix

Step from eti2's and dig1's Left lists. Labs first (`tools/integration/fsl1/makeLabs.py` -> `tools/battle-lab/fsl1-*-{on,off}.json`, `labCompare.sh --max-seed 2000`, engine seed = the ROM lab seed unless noted); the corpora were only scored. T2T is held out (check only). Base fold-c 8b2507952.

**Rule 1 (707239093): Future Sight's landing turn** (`DoFutureSightAttacks` -> `BattleScript_MonTookFutureAttack`, `BattleScript_FutureAttackMiss`), both scenes, two terms:
- When the landing print follows a `BattleScript_DoTurnDmg` tick (poison / burn hp change) the print opens 10 rows later (`END_TURN_TICK_AFTER_TICK_ROWS`, `futureAttackLandingAfterTickLeadRows`; `MonTookFutureAttack+0x3` was -10).
- A missed landing (`BattleScript_FutureAttackMiss`: pause SHORT 32 + 6 = 38 rows before the print, `futureAttackMissPauseFrames`; was -48 before, now exact).
Labs (SUMMARY exact / offset, mass; PRINTS mass): eti2-fs-psn-pl-on 52 / 3, 6 -> 52 / 3, 6 with PRINTS 58 -> 0 (the 3 offsets are Harden's second SE 120 and the unnamed hbt1 term); eti2-fs-psn-pl-off SE exact 3 / 3, PRINTS 58 -> 0; the hit labs fsl1-fs-psn-pl-s3..s6-on 46 -> 6 (PRINTS 10 -> 0); fsl1-fs-psn-fo-s2..s4-on 6-7 / PRINTS 0; the miss labs fsl1-fs-nop-pl-s4 / -s10 on both scenes: PRINTS exact 18 / offset 0 / missing 3 / mass 0 (before: exact 17, missing 3-4, extra 0-1; the 3 missing are the ROM-only `MoveEnd+0x9` prints, see Left), SE mass 14 unchanged (ON; OFF exact 7 / 7). eti2-fs-psn-fo-{on,off} PRINTS 0.

**Fix 2 (c00b9f896, 1b4bbb6eb): a lab-staged battle starts as a fresh battle for Fake Out** (a lab-staging fix, no production behaviour). The "missing SEs 229 / 205 and the wrong strike after the failing Fake Out" were an artifact: `labBackedStage` (`tools/compare/appTrace.ts`) built the engine's stage with `isFirstTurn` 0, so a Fake Out that the ROM lab lands on its first turn (SE 229 / 205 / 13, `HitFromAtkAnimation`) failed in the engine, and Harden on turn 1 was replaced by the failure text. `Cmd_jumpifnotfirstturn` is the only reader of the flag in a lab; production `factoryBattleStart.ts:186` already sets it. `labBackedStageOptions` now passes `firstTurn: true` only when any lab party carries Fake Out (252); the cln10 / cln11 hand-written-stage equality tests keep the other labs' state.
Labs (ON mass before -> after, PRINTS): fsl1-fo-pl-s1 13254 -> 7 (122 -> 10); fsl1-fo-fo-s1 13254 -> 7 (122 -> 11); fsl1-fo-sand-s1 14720 -> 1 (289 -> 9); OFF fsl1-fo-pl-s1 and fsl1-fo-fo-s1 4416 -> 0; dig1-player-fakeout ON 640 -> 40; dig1-foe-fakeout ON 13474 -> 11.
**The failing path itself needs no rule.** `EffectFakeOut` -> `jumpifnotfirstturn` -> `FailedFromAtkString` -> `FailedFromPPReduce` -> `ButItFailed` (pause SHORT, resultmessage, waitmessage LONG) plays no SE in the ROM; the lab turn-2+ failure (also after a sandstorm tick) is exact on both sides, ON and OFF. SE 229 / 205 / 13 belong to the successful turn-1 hit only, so no sound was added (`battleSoundTable.ts --check` / fam1 not needed; no new SE emitted).

**Corpora** (`.integration/evidence/fsl1/scoreall.sh`, `T2U1_OUT=DIR tools/integration/t2u1/score.sh`; base 8b2507952 in a worktree scored once, after = HEAD; TOTAL exact / offset / mass, 0 missing / 0 extra everywhere, aligned seeds 25 / 24 (T2) and 12 (others) identical to the base). Byte-identical scoreboards in all 16 scene / corpus pairs (no Future Sight landing or Fake Out window is in a corpus):

| corpus | ON base = after | OFF base = after |
|---|---|---|
| T2 | 4675 / 1202 / 1701 | 956 / 177 / 298 |
| T2X | 2066 / 625 / 1030 | 388 / 118 / 294 |
| T2Y | 2081 / 493 / 815 | 385 / 77 / 143 |
| T2Z | 2371 / 647 / 1204 | 468 / 84 / 179 |
| T2W | 2966 / 1226 / 2273 | 513 / 116 / 212 |
| T2V | 1944 / 860 / 2021 | 436 / 106 / 961 |
| T2U | 1441 / 395 / 755 | 350 / 73 / 232 |
| T2T (held out) | 1836 / 397 / 790 | 437 / 67 / 125 |

**Census** 0..199, both scenes (`lsd194Census.sh` 8b2507952 vs HEAD, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 in ON and OFF (gameplay unchanged). Command deltas, both scenes: one battle changes timings only and one battle (seed 197, a Future Sight miss in the foe's Confuse Ray turn) gains one command, the 38-row `move-animation` pause before the miss print (`futureAttackMissPauseFrames`; Scene ON carries `actionTransition` through the same `anchorlessPrePrintPauseFrames` path as the other pre-print pauses): so `rst197CensusDelta.py --digest` reports type-sequence changes 1 (exit 1) and byte-identical shards 1 / 2 in both scenes, by design; ON 198 battles identical / 1 changed (63164 commands), OFF 198 / 1 (61817). `tree/` and `src/` copies deleted, shards kept in `.integration/evidence/fsl1/cen/`, digest lines in `census-digest.txt`.

**Verification.** `tests/fsl1FutureSightLanding.test.ts` (7 Tier-1 pins on ROM rows, each fails without its rule; the two Fake Out pins fail without the `firstTurn` line): eti2-fs-psn-pl-on seed 2 prints [3692, 3834], -off [3550, 3692]; fsl1-fs-psn-fo-s2-on prints [3655, 3793]; fsl1-fs-psn-pl-s3-on SE 189 [3805], 184 [3843, 3852], 13 [3967]; fsl1-fs-nop-pl-s4-on prints [3620, 3762] (the miss); fsl1-fo-pl-s1-on SE 229 [66], 205 [82] and prints [1503, 1560, 1652]; fsl1-fo-pl-s1-off first SE 13 at 98, no SE 229, prints 1503 / 1560. cln10LabBackedStage / cln11GenericLabStage stay green (35 tests with the fsl1 file). Related tests (414 files: every importer of the changed files, `randomRoundSoak*`, `lbrd`, every Future Sight / Fake Out / eti2 / dig1 test, the tool-as-script tests ais2 / ais5 / hse2 / snd1 / aud252 / aud248 / sa125 / sag130 / iu120RowsMirror, `tests/animation/live*`; 2 workers, 4 chunks, 4 logs `t0..t3.log`): 414 files green after the two cln files were fixed (the first `firstTurn: true` unconditioned run failed 17 tests in cln10 / cln11 by the hand-written-stage equality, hence the Fake Out gate; both files re-ran green on the gated code). `tests/helpers/iu120Rows.ts` mirrors no touched constant (a command lead and a pause only). `npm run typecheck` clean (after dropping a TS2352 cast in `labBackedStageOptions`, commit 544a2fa3d, behaviour unchanged); `npm run test:gate` 361 files / 2,851 tests green; `npm run build` green. Tested code: 544a2fa3d.

**Left.**
- The turn after a Dig charge turn: first print and strike offset engine -4 (dig1-player-fakeout), -2 (dig1-player-harden), 0 (dig1-foe-harden). Not constant, no source-named rule: not landed.
- `BattleScript_MoveUsedFlinched+0x3` after a Fake Out hit: engine -9 to -14, varying with the shape (not a constant).
- ROM-only `MoveEnd+0x9` prints with no engine row (every lab).
- T2X s1328 d4 -3 / -4 (ROM `ButItFailed+0xa` at 970 vs engine 967) is not reproduced in labs, where the failure path is exact; the corpus window may carry another term (Dig charge history).
- Future Sight miss labs (fsl1-fs-nop-*) keep SE offset 7 / mass 14 in Scene ON (unchanged by this step, not investigated) and the first-glyph gap ROM 21 / ENG 18 from the same ROM-only `MoveEnd+0x9` prints.

## lhp1 (side lane): the Scene ON "low-HP loop" at T2T s8651 d4 is the foe's confused Rollout head; one lead rule, two hpb1 leads refuted

Step from hpb1 "Left" (ISSUES #219), base fold-c `5c733e1df`. Scene ON :8012 first, OFF :8014 checked. T2T held out (scored, never fitted). Presentation timing only: no rule, damage, RNG or event-order change.

**(a) Premise refuted, class fixed.** hpb1 read the whole-segment -9 / -10 of T2T s8651 res4 as a Scene ON "low-HP loop phase at commit" (SE 176). SE 176 is `SE_M_DIZZY_PUNCH`, the `ConfusionEffect` animation (`loopsewithpan`, 6 beeps 14 frames apart); the low-HP beep is SE 90 and is not in that segment. The segment is the foe's confused Rollout continuation (`MULTIPLETURNS` set, first action of the turn). The lkc1 rule (press + 6 rows to attackcanceler + instruction execution + `LOCKED_CONTINUATION_EXTRA_ROWS` 1) already led the "used move" print of such a continuation, but not the head print `STRINGID_PKMNISCONFUSED` (`BattleScript_MoveUsedIsConfused`), so the head and everything after it was 9 rows early. Fix (`lockedContinuationPrintLead` in `src/engine/battleResolutionPresentation.ts`): the confusion head of a locked continuation gets `6 + instructionExecution (2) + 1` = 9 lead rows, Scene ON only (Scene OFF returns null earlier on `NO_ANIMATIONS`). The first guess (10) was +1 on the head; 9 is exact.

*Labs* (`tools/integration/lhp1/makeLabs.py`, `tools/battle-lab/lhp1-<kind>-s<seed>-{on,off}.json`; Rollout foe confused, `--match-damage`): lhp1-ro-s2 / s3 / s4 ON mass 126 -> 13. lhp1-ro-s1 has a damage mismatch (mass 1768, excluded). OFF labs unchanged and exact on the head.

*Corpora* (`score.sh`, rows = exact / offset / missing / extra; 0 missing / 0 extra everywhere): only T2T ON moved: mass 790 -> 691 (exact 1836 -> 1842, offset 397 -> 391). The other six tuning corpora and all OFF cells are identical to base. T2T s8651 res4 is now -1 / -2 everywhere.

*Census* 0..199 both scenes (`lsd194Census.sh` + `rst197CensusDelta.py --digest`): eventsDigest identical 200 / 200 ON and OFF; the only ON change is seed 157, two head `leadFrames` 0 -> 9.

**(b) The two n4 Scene ON leads: refuted as an engine rule.** SE 90 -> next print -7 and faint SE -> print -7 both come from the Tackle body, which has no live body adapter (also Scratch mv10, Pound mv1: SE 13 -14 / -5 / -6 and a following -7 chain). The same -7 appears with no beep at all (`lhp1-bp5` / `bp6`). With Bite (mv44, live adapter) `lhp1-bite-n4p` / `n4f` ON are exact (SE 90 -> print 18 / 18, faint SE -> print exact, 7/7 and 3/3 beeps) and OFF is exact. No change.

**(c) Faint SE 16 -> send-in SE 114: refuted as +8.** `lhp1-sd-kn4` / `kd4` (hpb1 kn4 / kd4 plus a second foe mon, Double Kick one-hit kill, A mash every 17 frames as the replay driver does): ROM 71 / ENG 69 ON (ROM 76 / ENG 74 OFF): a phase-independent -2, not +8. In T2T s8651 d4 after (a) the span is ROM 69 / ENG 68; the +8 was the carry of the -9 head. Across the corpora (`tools/integration/lhp1/spanRows.py`, ENG - ROM span of matched SE 16 -> SE 114 pairs, Scene ON) the span is 0 in about 65 % of pairs with a scatter of -2..+2 and a few larger outliers, so there is no constant to fix.

**Left.** (1) `DoSelfConfusionDmg` print -1 after the head (pre-existing, also in the dr labs). (2) Missing Tackle / Scratch / Pound body adapters (mv33 / mv10 / mv1; SE 13 -14 / -5 / -6, then a -7 chain); this is the real gap behind (b). (3) Send-in -2 in the lab (SE 114 / print / SE 15, both scenes; party-summary command `{minimumFrames 125, leadFrames 25}` -> message min 13 -> switch-in): not a corpus-wide constant, so not fitted. (4) `lhp1-dk-s4` (non-kill Double Kick vs a Tackle foe) shows extra / missing Double Kick prints and SE 123 +7: not examined. (5) `lhp1-ro-s1` damage mismatch.

**Tests.** `tests/lkc1LockedContinuationLead.test.ts` gains an lhp1 Tier-1 pin (seed 157 Scene ON: the confusion head carries 9 lead rows, Scene OFF none); it fails without the src change. Evidence: `.integration/evidence/lhp1/` (a* / b* ro labs, c* beep / bite labs, d* hd / dk / sd labs, e* OFF, base / after corpus scoring, census digests).

## csw1 (S11 sound timing, ISSUES #219; ts lane, base 0837524ff): the first action after a switch-in cry

**(b) Rule landed: the switch-in's hold before the next used-move print grows by u - 2** (`switchInUsedPrintExtraRows`, `battleResolutionPresentation.ts`; u = the USEDMOVE print's `instructionExecution`; Earthquake u = 2, Seismic Toss 3, Body Slam / Sludge Bomb 6). The ROM script runs one command per frame, so the used-move `printstring` sits u rows after script entry; the swt1 constant (`OPPONENT_SEND_IN_NEXT_PRINT_FRAMES` = 9) was fitted on u = 2, which left the first body after a switch-in cry early by u - 2 (the -3 ON / -4 OFF windows: T2Z s5877 d1 SLUDGE_BOMB, T2W s2299 d1, held-out T2T s5779 / s8033). It applies to the AI send-in and foe faint replacement (the swt1 loop) and to the player's voluntary switch (`BattleScript_DoSwitchOut`, battler 0). No battle-rule change.
- **Labs** (`tools/integration/csw1/genLabs.py`, 32 labs `csw1-{aif,ffo,pvs,pfr}{,-bs,-sb,-st}-{on,off}`: AI switch / foe faint replacement / player voluntary switch / player faint replacement, with an Earthquake, Body Slam, Sludge Bomb, Seismic Toss foe move). labCompare mass before -> after, Scene OFF: aif-bs 12 -> 0, aif-sb 12 -> 0 (exact), pvs-bs 3 -> 1, pvs-sb 3 -> 1, pvs (Earthquake) 1 -> 1, pvs-st print exact; used print is now 0 in every aif / pvs lab; Scene ON pvs print 0 (the hit rows keep the +2 / -4 sound-lead residuals of the ON machinery). The only residual left on the OFF pvs labs is the first hit SE +1 (also in the Earthquake lab), not fitted.
- **Corpora** (`score.sh`, mass base -> after; 0 missing / 0 extra everywhere; aligned seeds 25 / 24 for T2, 12 for the others): OFF T2 290 -> 287, T2X 290 -> 290, T2Y 143 -> 143, T2Z 175 -> 171, T2W 161 -> 157, T2V 301 -> 301, T2U 199 -> 199, held-out T2T 125 -> 117. ON T2 1701 -> 1688, T2X 1030 -> 1030, T2Y 815 -> 803, T2Z 1204 -> 1162, T2W 2273 -> 2267, T2V 2021 -> 2021, T2U 755 -> 755, held-out T2T 691 -> 643. No corpus worse; the +-2 per window bound was not breached by any aggregate (per-window rows not listed).
- **Census** 0..199 both scenes (`lsd194Census.sh` 0837524ff vs WORKTREE, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 ON and OFF, type-sequence changes 0; timings only: 10 battles changed in each scene (one head `message` after a `switch-in` + `party-summary`, +1 / +4 rows). `tree/` and `src/` copies deleted; arms in `.integration/evidence/csw1/cen/`, digest in `census-digest.txt`.
- **Tests.** `tests/csw1SwitchInUsedPrint.test.ts` (Tier-1: AI send-in Earthquake vs Body Slam / Sludge Bomb holds 11 + 9 vs +4; player switch +4); fails without the src change (checked). Re-pinned: `randomRoundSoak.test.ts` seed 1 (a) frames 41704 -> 41726 only (battle / turn / outcome identical; the #89 seed did not drift), `factoryVoluntarySwitchSeam` (+4 for the foe's u = 6 move), `snd2FaintCrySwitchIn` (the print now lands on the ROM row, which exposes the +1 first-hit residual: the post-hit events are compared at -1, the cries are exact).

**(a) T2V s4941 d12 Scene OFF hit SE 13 -8 x2 (73): not fitted.** It is a foe faint replacement followed by the player's Rollout / Fire Spin after a press phase, not a plain switch-in -> used-move chain. The csw1-ffo / csw1-pfr labs (the same two replacements with a press between the switch-in and the action) are 0 for every move, so the -8 is not the u rule and no constant would separate it from the press-phase cases (fsm1).

**Left.** (1) T2V s4941 d12 -8 x2 (above), T2V s7770 -13 / -21 (a Baton Pass carry, btp1 family). (2) Scene ON Earthquake first body -5 after the cry (the ON `usedMovePrintU` / `laterActionPrintU` sound-lead machinery applies only to segment 0 and was left alone). (3) The OFF first hit SE +1 after a voluntary switch (all moves). (4) `csw1-pvs-sb-on` Sludge Bomb animation sounds (offset 20): ON anim-lead machinery, pre-existing. (5) The -5 / -4 / -13 / +3 windows elsewhere were not separable by switch-in kind / side / cry; no mixed-sign group was fitted. Evidence: `.integration/evidence/csw1/` (base / after scoreboards, lab* runs, cen/).

## t2k17 (side lane, measurement only; no `src/` or `tests/` change): eight-corpus rescore on fold-d, seven-corpus re-rank, eight ROM-probed source leads

Base `3f4e827cc` (fold-d). Both oracles were running (Scene ON :8012, OFF :8014); none was started or stopped. All 16 cells (eight corpora x two scenes) were scored with `tools/integration/t2k17/run.sh NAME score-on|score-off` (a copy of t2k16's runner with T2T added; T2T = t2t1/corpus). The an / tables chain (t2k4 `cmd.sh` + `attr.py`, t2k10 `classes.py`, t2k11 `detail.py` / `permove.py` / `repeats.py`, t2k12 `bigwin.py`, t2k14 `big3.py`, t2u1 `d4share.py` / `cross.py`, t2k16 `permoveAgg.py`) ran for the seven TUNING corpora only (T2, T2X, T2Y, T2Z, T2W, T2V, T2U). **T2T: totals only; none of its windows was ranked, probed or used as a lead.** Missing and extra are 0 in all 16 scoreboards.

### Totals (exact / offset / mass; t2t1 table (1) = dde454923 alongside)

| Corpus | Scene | exact | offset | mass | mass / matched | t2t1 exact / offset / mass | d mass |
|---|---|---:|---:|---:|---:|---|---:|
| T2 (25 / 24 seeds) | ON | 4,675 | 1,202 | 1,701 | 0.29 | 4,663 / 1,214 / 1,737 | -36 |
| T2 | OFF | 959 | 174 | 290 | 0.26 | 956 / 177 / 298 | -8 |
| T2X | ON | 2,066 | 625 | 1,030 | 0.38 | 2,060 / 631 / 1,048 | -18 |
| T2X | OFF | 389 | 117 | 290 | 0.57 | 388 / 118 / 294 | -4 |
| T2Y | ON | 2,081 | 493 | 815 | 0.32 | 2,064 / 510 / 839 | -24 |
| T2Y | OFF | 385 | 77 | 143 | 0.31 | 385 / 77 / 143 | 0 |
| T2Z | ON | 2,371 | 647 | 1,204 | 0.40 | 2,360 / 658 / 1,250 | -46 |
| T2Z | OFF | 470 | 82 | 175 | 0.32 | 468 / 84 / 179 | -4 |
| T2W | ON | 2,966 | 1,226 | 2,273 | 0.54 | 2,947 / 1,245 / 2,347 | -74 |
| T2W | OFF | 518 | 111 | 161 | 0.26 | 511 / 118 / 220 | -59 |
| T2V | ON | 1,944 | 860 | 2,021 | 0.72 | 1,917 / 887 / 2,182 | -161 |
| T2V | OFF | 436 | 106 | 961 | 1.77 | 436 / 106 / 961 | 0 |
| T2U | ON | 1,441 | 395 | 755 | 0.41 | 1,407 / 429 / 929 | -174 |
| T2U | OFF | 352 | 71 | 199 | 0.47 | 350 / 73 / 232 | -33 |
| T2T (totals only) | ON | 1,842 | 391 | 691 | 0.31 | 1,788 / 445 / 1,510 | -819 |
| T2T (totals only) | OFF | 437 | 67 | 125 | 0.25 | 434 / 70 / 420 | -295 |
| **Seven tuning corpora** | **ON** | **17,544** | **5,448** | **9,799** | 0.43 | | -533 |
| **Seven tuning corpora** | **OFF** | **3,509** | **738** | **2,219** | 0.52 | | -108 |

Every cell is better than or equal to t2t1's table (1): the base carries the lhp1 / fsl1 / aud251 landings since. T2V OFF is the one cell with a large residual (mass 961 on 542 matched rows), and it is a single window chain (below, lead 1). T2Z ON was re-run once after a transient runner syntax error (the runner was edited while the ON queue invoked it); the reported cell is the clean re-run.

### Ranking method

Pooled over the seven tuning corpora: `big3-<c>.txt` windows (own mass + tail), the t2u1 `cross.py` shared-class table, the t2k16 `permoveAgg.py` per-move table (a mechanism needs 2+ corpora, or one very large window). Excluded because already measured negative or out of scope: fsm1 press-phase flips; CHARM / gen:148 per-move constants; White Herb / gen:152 constants; Rollout / Ice Ball bodies (T2V s4941 d12 / s192 d13 body windows); D4 / VBlank-phase (|step| <= 2) windows; single-seed opposite-sign constants; the Tackle / Scratch / Pound labs without body adapters. Step = engine row - ROM row (negative = engine early). Evidence: `.integration/evidence/t2k17/{totals.md,cross.txt,rank-on-kind.txt,rank-on-top.txt,rank-off-top.txt,permoveAgg-on.txt}`; probes under `an-<c>/p/{on,off}/<seed>-d<dec>.cmp.txt` (`tools/integration/t2k4/probe.sh --force`, 12 probes).

### Ranked source-level leads (ROM-probed; expected deltas are mass, from the measured windows, not a landed change)

1. **Wish cast turn followed by the weather-ends print, Scene OFF (T2V s192 d13, ROM `BattleScript_SandStormHailEnds+0x5`).** The ofb1 rule gives the Wish cast turn's Pausex20 (6 rows, `WISH_CAST_NEXT_WEATHER_TICK_ROWS`) only when the next event is `BattleScript_DamagingWeatherContinues`. In the probe the continuing tick (ROM 621, engine 618) and its SE 13 (819 / 819) are exact, but the following end-of-turn `BattleScript_SandStormHailEnds` print sits at ROM 1116 against engine 1072 (the leading -41 window, OFF big3 mass 695 / 575 + 422 + 312 are the overlapping own / tail figures of the chain behind it, the bulk of the T2V OFF mass of 961). Site: `src/engine/battleResolutionPresentation.ts` ~2672 (`const weatherTick = following.provenance?.sourceLabel === "BattleScript_DamagingWeatherContinues"`): extend to `BattleScript_SandStormHailEnds` (and the hail twin) with the same lead, after a Wish-with-weather-end OFF lab pins the row count (the label is also in the :2166 END_TURN print list). Expected: OFF up to about -690 (T2V, one measured seed; the same class ctl-hit:13@move-animation OFF shows windows in T2, T2U, T2W, T2X, unmeasured).
2. **Baton Pass switch-in, next action's first row (T2V s7770 d59, ON -189, OFF -54).** ROM `BattleScript_EffectBatonPass+0x33` ends at 311 (SE 15 ball-open 159); the engine's next USEDMOVE print is at 315 and Body Slam's SE 152 / 141 / 13 land at -13 (354 / 367, 391 / 404, 456 / 469), then the same -13 carries through the window (own 117, tail 72). Site: the Baton Pass switch-in message hold, `battleResolutionPresentation.ts` ~:8239 with `BATON_PASS_SWITCH_IN_PRINT_HOLD_FRAMES` (:5100, 2): the hold after the switch-in is 13 rows short of the ROM's next-action gap. Expected: ON about -189, OFF about -54 (one seed measured both scenes).
3. **Confuse Ray (mv109) body +1, four corpora (T2, T2V, T2W, T2X; 22 windows, +1 in 18 of 20 clean windows; T2W 7/7).** permoveAgg gain 230 (mass 270). Probe T2W s4083 d18: ROM `EffectConfuse+0x0` 178 / `MoveUsedIsConfusedNoMore` 179, engine move-animation 169. Sites: `C_LEAD_SOUND_CLOCK_LEADS` ([109, 6]) and `C_LEAD_WINDOW_ADJUST` ([109, 2]), `~3580`; the sign (engine late) means one more row of lead; verify the direction against one ROM replay before landing. Expected ON about -150 to -230.
4. **Shadow Ball (mv247), engine early by 1 (five corpora; 32 windows; -1 in 28 of 29 clean) plus -3 windows after a stat change (T2Z s3815 d1, T2X s520 d4).** permoveAgg gain 189. Site: `LEAD3_MEASURED_MOVE_IDS` (:3514, includes 247): shorten the measured lead by one row (and look at the stat-change-previous case separately). Expected ON about -150 to -300; the second half rides on the -3 windows.
5. **Skill Swap (mv285) +4 (T2W s2324 d3, T2U s2865 d8).** Probe T2U s2865 d8: ROM `EffectSkillSwap+0x0` 6, SE 217 at 82, engine 86 (+4). The lead4 comment (~3529-3531) lists 285 as "held out (no presented tail)" and `LEAD4_S_LEAD_MOVE_IDS` does not carry it. Site: add 285 with a 4-row lead after a lab confirms the printed tail. Expected ON about -107 (own 24 + tail 83; T2W also shows Struggle -11 / -3 behind it, own 68).
6. **Cure-berry chain after Toxic, then Solar Beam (T2V s5090 d9).** First held-item chain exact (SE 152 / 228 / 102 at 694-862); the second chain after the Toxic cure berry (`BerryCureChosenStatusRet+0x11` 1010) lands at -4 (SE 152 1025 / 1057 / 1089 vs ROM 1029 / 1061 / 1093; SE 228 1121 vs 1125; SE 102 1193 vs 1197) and Solar Beam SE 201 at -7 (1462 vs 1469), SE 13 at -7. Site: the post-heal tail / second held-item print (hie4, ~:4156). Expected ON about -60 for this seed; it is the same `gen:152` -4 / -8 family as T2X s5654 d24 (-8) and T2 s1415 d21 (-7, probe span ended before the window), which gives low confidence beyond this seed.
7. **Ice Beam after Earthquake, -4 / -3 (T2 s6079 d0, T2Y s4287 d23).** ON about -92 across two corpora. Probed (T2 s6079 d0): no clean site found; the lead is the first body row after an Earthquake action transition (`ACTION_TRANSITION_ROWS`, :2073, `actionTransitionPauseFrames` :2450) and needs a lab (Earthquake -> Ice Beam, both scenes) before a rule.
8. **Dig turn-2 hit, T2W s1397 d19 +17 (engine late; Mega Kick SE 141 495 vs ROM 478 with `bodyLead=5` already applied) and T2U s2058 d10 -3.** Dig is 273 ON own mass over six corpora, but steps range -10 .. +17, so it is not a constant. Rank 8 is therefore the single T2W window (about -17 to -80), reported as a lead for a body-specific lab, not a table entry.

Not leads (looked at, rejected): gen:219 after Dig (+3 / +4 / -19, single seed each, opposite signs); `ctl-chain:114@party-summary` (SE 114 send-in, -3 .. -16, mixed over six corpora); `cry:@faint` (-5 / +5 split); Earthquake +9 (T2V s7770, two windows, one seed).

### Tools and verification

New `tools/integration/t2k17/{run.sh,queue.sh,anq.sh,totals.py,rank.py}` (measurement runners only). `git diff 3f4e827cc -- src tests` is empty. Summaries and ranked lists are copied to the main checkout's `.integration/evidence/t2k17/`.

## flc1

Step from fsl1's Left list (`BattleScript_MoveUsedFlinched+0x3` after a Fake Out hit, engine 9 to 14 rows early, varying by lab; ISSUES #219 / S11 sound timing). Base fold-d 1b7ffaacf. Evidence `.integration/evidence/flc1/` (ignored by git; summaries copied into the main checkout's `.integration/evidence/flc1/`).

**ROM chain** (fsl1-fo-pl-s1-on, rows from the lab start): Fake Out's A script 65 -> 150; effectiveness SE 13 at 153 (`HitFromAtkAnimation+0x3`); hit controller 154 = A end + 4; healthbarupdate 188, hp wait 189..227; `MoveEnd+0x0` 234; the flinched battler's action starts 242; `MoveUsedFlinched+0x0` printstring 245, `+0x3` waitmessage 246, first glyph 247. The flinched action is an ordinary next action: its first print opens on the action-transition rule (E + 1 + d + n + 6 + u, trn176 / trn178 / trn181).

**Why it varied: two separate terms.**
1. (all flinches, both scenes) `STRINGID_PKMNFLINCHED` was not in `ACTION_TRANSITION_NEXT_PRINTS`, so the flinch print got no transition pause: -3 after a plain hit (Scene ON and OFF), -5 after a Rough Skin tail, -13 after a not-very-effective hit (the effectiveness print lengthens the previous action's tail, and the transition rule carries `d`). Landed (338580853), 9 labs. The secondary-flinch moves are not in any corpus-visible lab before this (the engine's seed has to reproduce the ROM's 30% flinch roll as well as the damage: `b4mEngine.ts --seek-damage ... --want-flinch`, new).
2. (Fake Out only, Scene ON) the Fake Out body was not a shape-A body: the window was the ROM's A length + 3 rows, so the hit controller, its hp bar and everything after ran 7 to 8 rows early with the effectiveness SE already exact (hit animation 146 vs ROM 154). Fake Out (252) joins the shape-A class (`FLC1_SHAPE_A_MOVE_IDS`; mirrored in `tests/helpers/iu120Rows.ts`; b0c0cddc7). Rule 1 alone leaves ON fsl1-fo-pl -8, rule 2 alone -3; together 0.

**Labs** (`labCompare.sh --match-damage`; flinch first glyph, ENG - ROM, base -> after): fsl1-fo-pl-s1-on -11 -> 0 (247), fsl1-fo-fo-s1-on 0 (249), fsl1-fo-sand-s1-on 0 (245); OFF fsl1-fo-pl / fo / sand 0 (192 / 194 / 190). New labs `tools/integration/flc1/makeLabs.py` -> `tools/battle-lab/flc1-*` (Rattata Lv50, one turn; the lab seed decides the 30% flinch; seeds searched 1..8, those that flinch kept): Headbutt player-fast (s1 / s8) -3 -> 0 ON (229 / 234) and OFF (212 / 217); the foe's Headbutt (s4) -3 -> 0 (232 / 215); Headbutt vs Geodude (not very effective; s1 / s8) -13 -> 0 (271 / 272, OFF 254 / 255); Bite (s1 / s8) -3 -> 0 (179 / 181, OFF 169 / 171); Headbutt vs Sharpedo (Rough Skin; s1) -5 -> +7 ON / OFF: the flinch print follows the Rough Skin print by the ROM's 116 rows exactly, the +7 is the Rough Skin print itself (`RoughSkinActivates+0x10` ROM 225 / ENG 232, not part of this step). dig1-{player,foe}-fakeout flinch print ENG +3 in ON and OFF, but the ROM hit is -35 / engine -38 there and no engine seed in 0..63 reproduces it (the hp bar length shifts every later row): not timing evidence. A Shell Bell lab was dropped (the player is at full hp: no heal print).

**Corpora** (`.integration/evidence/flc1/runall.sh`, `T2U1_OUT=DIR tools/integration/t2u1/score.sh`; TOTAL exact / offset / mass, 0 missing / 0 extra everywhere, aligned seeds 25 / 24 (T2) and 12 (others) identical to the base; base = 1b7ffaacf production file, after = HEAD):

| corpus | ON base -> after | OFF base -> after |
|---|---|---|
| T2 | 4675 / 1202 / 1701 = | 959 / 174 / 290 = |
| T2X | 2066 / 625 / 1030 -> 2067 / 624 / 1029 | 389 / 117 / 290 = |
| T2Y | 2081 / 493 / 815 = | 385 / 77 / 143 = |
| T2Z | 2371 / 647 / 1204 -> 2375 / 643 / 1200 | 470 / 82 / 175 -> 473 / 79 / 172 |
| T2W | 2966 / 1226 / 2273 = | 518 / 111 / 161 = |
| T2V | 1944 / 860 / 2021 -> 1945 / 859 / 2020 | 436 / 106 / 961 = |
| T2U | 1441 / 395 / 755 = | 352 / 71 / 199 = |
| T2T (held out) | 1836 / 397 / 790 -> 1841 / 392 / 785 | 437 / 67 / 125 = |

No corpus is worse; four corpora improve (nothing moves by more than 5 rows, inside the +-2 per window D4 noise per seed; the flinch rows are few).

**Census** 0..199, both scenes (`lsd194Census.sh` 1b7ffaacf vs HEAD, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 in ON and OFF (gameplay unchanged). The type sequence changes in 25 battles per scene: the new transition pause (`move-animation` with `actionTransition` in Scene ON, the `pause` command in OFF, the same path as every other transition print) before the flinch print, and the hp tail 15 -> 1 that goes with it. ON also changes one battle's timing only (seed 165, a Fake Out window 89 -> 97). tree/ copies deleted.

**Soak.** `tests/randomRoundSoak.test.ts` seed 37 stopped committing Baton Pass (the exploring presses land on new phases): re-scanned full-policy seeds 0..159, none in 0..39, lowest candidate 48; pin 37 -> 48 (c50d3c497).

**Verification.** `tests/flc1FlinchPrint.test.ts` (13 Tier-1 pins on ROM rows; ten fail without rule 1, the three Fake Out ON pins fail without rule 2): see the labs above. Related sets green: every test importing `battleResolutionPresentation.ts` / `iu120Rows` / `b4mEngine` plus every test mentioning flinch / Fake Out / dig1, `randomRoundSoak*`, `lbrd`, `tests/animation/live*`, ais2 / ais5 / hse2 / snd1 / aud252 / aud248 / sa125 / sag130, `iu120RowsMirror` (440 files, 2 workers); `npm run typecheck`, `npm run test:gate` (361 files / 2851 tests) and `npm run build` pass.

**Left.**
- The Rough Skin recoil print (`BattleScript_RoughSkinActivates+0x10`) is ENG +7 in Scene ON and OFF (flc1-hb-rough-pl-s1); everything after it inherits the offset.
- The flinch after a hit with a held-item heal (Shell Bell), a crit, or a hit that triggers a contact status secondary is not measured (the lab needs a damaged holder or an RNG-dependent roll the lab seed cannot force).
- The dig1 flinch rows need a lab where the engine's damage equals the ROM's (the Dig turn's -35 / -38) before they are timing evidence.
- fsl1's other Left items are unchanged.

## rsk1 (ts worker): Rough Skin recoil print after a hit (flc1 "Left"), 1 rule; t2k17 lead 6 measured, not landed

Base `d07623dd2` (master). Evidence (git-ignored): `.integration/evidence/rsk1/` (lab-*, base/, after1/, cen/). Labs: `tools/integration/rsk1/makeLabs.py` -> `tools/battle-lab/rsk1-<shape>-s<seed>-{on,off}.json` (Rattata L50 hits a Sharpedo holding Rough Skin: hb = Headbutt neutral, bite = Bite 0.25x, kc = Karate Chop 2x; pl / fo = which side attacks), plus the existing `flc1-hb-rough-pl-s1` and `psm1-roughskin-foe`.

**(a) Rule `5f617ca7b`: Rough Skin print right after the hit's own bar.** ROM chain (flc1-hb-rough-pl-s1-off): the hit's bar 132 -> 188, `MoveEnd+0x0` 194, `RoughSkinActivates+0x0` 196, the recoil `healthbarupdate` (+0xb) 198 (= the engine's hp-command start already: the hit's tail 11 ends there), bar 8 rows, `+0x10` printstring 207, first glyph 208. psm1's `HP_ROUGH_SKIN_TAIL_ROWS = 10` was fitted where a faint print precedes the command (the command starts 7 rows before the bar: 383 -> 390), so after the hit's bar it counted that lead twice: +7 rows late. Fix: when the previous command is the hit's own `hp` (no effectiveness / crit print between), the tail is 10 - 7 = 3 (`ROUGH_SKIN_AFTER_HIT_BAR_LEAD_ROWS`). With a print between (Bite 0.25x, psm1 faint) the tail stays 10 and the print is already exact.
- Labs, Rough Skin print ENG - ROM, base -> after (`labCompare.sh --match-damage`; ON / OFF): flc1-hb-rough-pl-s1 +7 / +7 -> 0 / 0 (225 / 208); rsk1-hb-pl-s3 and s4 +7..+9 -> 0 / 0 (226 / 209, 224 / 207); rsk1-bite-pl-s1 / s3 / s4 0 / 0 before and after (258 / 248, ...; tail 10, the control for "print between"); psm1-roughskin-foe-{on,off} 0 / 0 before and after. Every later row of these labs (the flinch print, ...) moves with it (flc1-hb-rough-pl-s1 flinch print +7 -> 0). Super-effective hits (rsk1-kc-pl-s1 / s3, kc-fo-s2) stay +1 (two prints between, tail 10): D4-size, left. rsk1-hb-fo-s2 is -1 (crit print); labs rsk1-hb-pl-s2 / kc-pl-s2 differ in damage from every engine seed 0..63 (ROM -104 vs -114) and are not evidence.
- Pin `tests/rsk1RoughSkinAfterHit.test.ts` (3 labs x 2 scenes: ROM print rows + recoil hp tail); two of the three fail with the rule removed (the Bite lab is the unchanged control).
- Corpora (`.integration/evidence/rsk1/runall.sh`; TOTAL exact / offset / mass, 0 missing / 0 extra, aligned seeds 25 / 24 (T2) and 12 (others)): **identical base -> after in all 16 cells**, no corpus window has a Rough Skin print straight after the hit's bar: ON T2 4685 / 1192 / 1688, T2X 2067 / 624 / 1029, T2Y 2081 / 493 / 803, T2Z 2376 / 642 / 1158, T2W 2967 / 1225 / 2267, T2V 1945 / 859 / 2020, T2U 1441 / 395 / 755, T2T (held out) 1854 / 379 / 638; OFF T2 960 / 173 / 287, T2X 389 / 117 / 290, T2Y 385 / 77 / 143, T2Z 474 / 78 / 168, T2W 519 / 110 / 157, T2V 439 / 103 / 301, T2U 352 / 71 / 199, T2T 439 / 65 / 117. So the rule is lab-evidenced only.
- Census 0..199 both scenes (`lsd194Census.sh` d07623dd2 vs HEAD, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 in ON and OFF; 2 battles per scene change commands (the recoil hp tail 10 -> 3). tree/ copies deleted. No play change.

**(b) t2k17 lead 6 (T2V s5090 d9): measured, not landed.** The cbr1 Toxic labs (`cbr1-tox-{lum,pecha}-{,f}-{on,off}`, 8 labs) are exact on HEAD for the cure chain (SE 152 / 228 / 102, the print, the next move). New second-mover lab `rsk1-toxsb-s1-{on,off}` (`tools/integration/rsk1/makeToxSbLabs.py`: the player's Lum Rattata charges Solar Beam, the slower foe Toxics it, Solar Beam fires on turn 2): the Toxic, the Lum chain (SE 152 / 152 / 152 / 228 / 102 at 710..878) and the cure print are exact in ON and OFF (OFF cure print -2); turn 2's used print is -3 ON / -4 OFF, SE 201 -2 ON, and the second Toxic print -5 / -6 (the foe's damage differs by 2 hp from the ROM, so rows after the hit are not evidence). The corpus window's -4 sits on a chain that follows a first held-item chain (the foe's `ItemHealHP` end-of-turn heal, ROM `BattleScript_ItemHealHP_End2`), which the lab does not have; the lab's offsets (-3 / -4 at the next turn's first print after a cure berry) have the wrong shape for the -4 chain / -7 Solar Beam SE. One lab seed, no second corpus window: not fitted.

**Left.** (1) A lab for the T2V s5090 d9 shape: foe Oran / Sitrus heal chain at turn end, then the Toxic + Lum chain next turn (two held-item chains), then Solar Beam in sun (Drought lead). (2) The first print of the turn after a second-mover cure berry is -3 ON / -4 OFF in `rsk1-toxsb-s1` (one lab; needs a second seed / shape before a rule). (3) Super-effective hit + Rough Skin is +1, crit + Rough Skin -1 (D4-size). (4) Rough Skin hp commands after a Focus Band / Shell Bell / drain are unmeasured.

**Verification.** Importers of `battleResolutionPresentation.ts` / `iu120Rows` and every test mentioning Rough Skin / psm1 / flc1 (325 files, 2 workers, three runs) green; `randomRoundSoak*` (the ISSUES #89 Baton Pass pin did not drift), `lbrd`, `iu120RowsMirror`, `tests/animation/live*`, ais5 / snd1 / aud252 / aud248 and the cure-berry tests green (33 files). No timing table changed (`iu120Rows.ts` unchanged: the tail is an inline hp-command rule, not a mirrored table).

## pml1: t2k17 leads 3, 4 and 5 (S11, Scene ON first, OFF checked)

Base fold-e f25b2981e (the t2k17 scoreboard). Presentation timing only; census seeds 0..199 `eventsDigest` + error identical 200/200 in both scenes (`.integration/evidence/pml1/cen`). Commits: 918fb109f / 156ac50ca (a, tried and reverted), 63686137f (b), 0f129e213 (c).

**(a) Confuse Ray 109 (`C_LEAD_WINDOW_ADJUST`): not landed.** Labs `tools/battle-lab/pml1-cr-*` (7) said adjust 1, but the corpora say 2: the ROM body (Move_CONFUSE_RAY, `data/battle_anim_scripts.s`) is 268 or 269 rows after the first action by window, so adjust 2 is exact in most windows (888 of 1152 SE 176 rows exact). With adjust 1, T2W ON mass went 2273 -> 2343 and SE 176 114 -> 180 exact. Reverted (156ac50ca); the t2k17 permoveAgg gain for it (230) counted only non-exact windows, so it overstated the rule. Selection-bias lesson: score total mass / idDeltas, not permoveAgg.

**(b) Shadow Ball 247 (Move_SHADOW_BALL: fadetobg BG_GHOST, waitbgfadein, delay 15, SE_M_MIST x5, SE_M_SAND_ATTACK).** `LSE4_WINDOW_SHORT_ROWS` 247: +3 (hit command / hit SE 13 and later ROM rows are 3 rows after the engine's shape-A window: A end -> hitanimation +4), and `SHAPE_A_BODY_SOUND_LATE_ROWS` 247: 1 (the body SEs 168 x5 / 159 are 1 row after the plain shape-A tick). Labs: lead3-shadowball-player-on 12 -> 0, pml1-sb-pfirst 24 -> 0, pplain 9 -> 0, ohit / phit 8 -> 1, t2first 11 (+1 on the later windows: the 268/269 ROM variation again, first mover versus later action on turn 1). `tests/hpf3CurseTickSe.test.ts` etp1-curse-on encoded the old -3 carry (1072 vs ROM 1075) and now expects 1075. Pin: `tests/pml1ShadowBall.test.ts` (fails without the rule).

**(c) Skill Swap 285 (Move_SKILL_SWAP, SE_M_SKILL_SWAP x3).** Joins `LEAD4_S_LEAD_MOVE_IDS` (lead 3) with `LIVE_MOVE_SCRIPT_TAIL_TRAIL_ROWS` `[285, -1]` (S-lead alone dropped the tail: no trail, post 0); the default sound clock lead 7 is exact. Labs prep22 / prep33 / mechanic-skill-swap-* (6): mass 12 -> 0 ON, OFF unchanged; SE 217 x3 114 / 138 / 163 (was +4), print 271 exact. iu120 mirror: `S_LEAD_RULE_IDS` + 285, `ONT193_SCRIPT_TAIL_FRAMES` 285: 6 (3 lead + 4 tail - 1 trail). Pin: `tests/pml1SkillSwap.test.ts`.

| Corpus ON mass | base | after | | OFF mass | base | after |
|---|---|---|---|---|---|---|
| T2 | 1701 | 1671 | | T2 | 290 | 290 |
| T2U | 755 | 541 | | T2U | 199 | 199 |
| T2V | 2021 | 1976 | | T2V | 301 (t2k17 961 is stale) | 301 |
| T2W | 2273 | 2087 | | T2W | 161 | 161 |
| T2X | 1030 | 936 | | T2X | 290 | 290 |
| T2Y | 815 | 756 | | T2Y | 143 | 143 |
| T2Z | 1204 | 1053 | | T2Z | 175 | 175 |
| T2T (held out) | 691 | 640 | | T2T | 125 | 125 |

0 missing / 0 extra everywhere. No window worse beyond +-2 rows.

**Left.** The stat-down SE 245 sits at -64 in `pml1-sb-pstat` / `ostat` (mass 525; a Growl-predecessor lead, not Shadow Ball). The turn-1 first-mover versus later-action 1-row ROM variation (Confuse Ray, Shadow Ball t2first) has no constant. Evidence: `.integration/evidence/pml1/` (copied to the main checkout).

## btn2

Step from t2k17's ranked leads (ISSUES #219 / S11 sound timing). Base fold-e 20f1e14d1. Evidence `.integration/evidence/btn2/` (ignored by git; summaries copied into the main checkout's `.integration/evidence/btn2/`). Labs `tools/integration/btn2/makeLabs.py` / `cloneLabs.py` (generate `tools/battle-lab/btn2-*` from snd3-batonpass-opp-on), scoring `score8.sh`, per-window diff `rowDiff.py BASE AFTER SEED SCENE`.

**Lead 2: the first row of the next action after a Baton Pass switch-in (T2V s7770 d59, 13 rows early).** ROM chain (`BattleScript_EffectBatonPass`): printstring +0x30, switchinanim +0x33, waitstate, switchineffects, goto MoveEnd. The ROM's MoveEnd+0 is the transition's E + 3 rows; the engine's MoveEnd receipt coincides with it, but the anchor walk-back in `actionTransitionPauseFrames` stopped at the pre-switch event, so the next action's first glyph (E + 1 + d + n + 6 + u, trn176 / 178 / 181) opened 3 rows early plus the per-species switch-in tail. Rule: a foe-side `switch-in-animation` event whose `sourceLabel` is `BATON_PASS_SCRIPT_LABEL`, immediately before the MoveEnd receipt, anchors the transition, with `BATON_PASS_SWITCH_IN_ANCHOR_ROWS = 3` (aae3f08c3, narrowed in 35b0be4d1). **Foe side only:** the first cut also fired for the player's party-menu Baton Pass and made T2X ON worse (1029 -> 1112; s4037 res22 and s7778 res11 +2 / +3 -> +15 / +14), so it was narrowed and the whole 8-corpus scoring redone (first-cut output kept as `after-firstcut-invalid/`, not used). The player's Baton Pass was already aligned.

**Lead 7: Ice Beam after Earthquake at -4 / -3 (T2 s6079 d0, T2Y s4287 d23).** Not a transition-row issue: the window is a critical hit on a neutral Earthquake (no effectiveness print). The hit-all loop `BattleScript_DoHitAllWithUndergroundBonus` runs `datahpupdate(+0x13); critmessage(+0x15); waitmessage LONG(+0x16); resultmessage(+0x19); waitmessage LONG(+0x1a); printstring STRINGID_EMPTYSTRING3; waitmessage 1(+0x20)`; with no result print the ROM still spends 4 rows of resultmessage / waitmessage before the empty box that the engine skipped. Rule: `HIT_ALL_CRIT_TO_BOX_HANDOFF_ROWS = 4` (`hitAllCritMessageBeforeBox`: a STRINGID_CRITICALHIT message in a hit-all loop script followed by the same script's STRINGID_EMPTYSTRING3 message), wired into the `critHandoff` chain next to `HIT_ALL_RESULT_TO_BOX_HANDOFF_ROWS = 2` (c678f395d).

**Labs** (`labCompare.sh --rows`, `--match-damage --max-seed 12000` for the crit labs; ENG - ROM mass over matched SE rows, base -> after):
- Foe Baton Pass (btn2-slam-*, 8 labs, three replacement species): ON 52 / 26 / 13 per lab -> 0 (summary mass 52 -> 0; first glyph rows match); OFF 19 -> 6 (the remainder is a pre-existing -3 chain offset in the Scene OFF send-in, not part of this rule).
- Earthquake crit then Ice Beam (Scope Lens Dugtrio vs Snorlax; ROM crit seeds 15 player-side, 5 foe-side; engine seeds 1988 / 2286): pl-s15 ON 1752 -> 0, OFF 146 -> 0; fo-s5 ON 168 -> 0, OFF 0.
- Window anchors: ROM crit print 458, Ice Beam print 559, SE 14 at 618 (pl-s15 ON; OFF 281 / 382 / 448); fo-s5 ON 464 / 565 / 620 (OFF 287 / 388 / 450).
- Other crit seeds (fo s2..17, pl s2..25) are the seed scan: no ROM crit, or the engine could not reproduce the roll (NOSEED up to 1500; found at 12000).

**Corpora** (`score8.sh` x 2 scenes, nohup + polled; TOTAL exact / offset / mass, 0 missing / 0 extra everywhere, aligned seeds 25 / 24 (T2) and 12 (others) identical to the base; base = fold-e 20f1e14d1, after = c678f395d):

| corpus | ON base -> after | OFF base -> after |
|---|---|---|
| T2 | 4675 / 1202 / 1701 -> 4691 / 1186 / 1633 | 959 / 174 / 290 -> 964 / 169 / 253 |
| T2X | 2067 / 624 / 1029 = | 389 / 117 / 290 = |
| T2Y | 2081 / 493 / 815 = | 385 / 77 / 143 = |
| T2Z | 2375 / 643 / 1200 = | 473 / 79 / 172 = |
| T2W | 2966 / 1226 / 2273 -> 2982 / 1210 / 2209 | 518 / 111 / 161 = |
| T2V | 1945 / 859 / 2020 -> 1954 / 850 / 1837 | 439 / 103 / 301 -> 439 / 103 / 275 |
| T2U | 1441 / 395 / 755 = | 352 / 71 / 199 = |
| T2T (held out, check only) | 1847 / 386 / 686 = | 437 / 67 / 125 = |

Per-seed windows that moved (ON mass): T2 s97 59 -> 51, s1415 251 -> 247, s6079 121 -> 65; T2W s2324 186 -> 122; T2V s7770 480 -> 297. OFF: T2 s97 10 -> 2, s1415 51 -> 47, s6079 22 -> 10, s7682 43 -> 30; T2V s7770 89 -> 63. No seed is worse. T2Y s4287 (the second Lead 7 window) is not an aligned seed of the current T2Y corpus, so the T2Y totals do not move.

**Census** 0..199, both scenes (`lsd194Census.sh` base vs HEAD, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 in ON and OFF (gameplay unchanged). The type sequence changes in 6 battles (9 changed battles in all), the extra transition / crit-handoff pause only. Commands ON 60771 / OFF 59434. tree/ copies deleted.

**Verification.** Tier-1 pins: `tests/btn2BatonPassNextAction.test.ts` (6 pins on the foe Baton Pass labs, ROM SE 15 / first-glyph rows, both scenes) and `tests/btn2EarthquakeCritIceBeam.test.ts` (4 pins: pl-s15 and fo-s5, ON and OFF); all fail without their rule (the crit pins 4 / 4). Related sets green (471 files in 2 workers: every test importing `battleResolutionPresentation.ts` / `iu120Rows`, Baton Pass / switch-in / Earthquake / eqk, `randomRoundSoak*` (no re-pin needed), `lbrd`, `tests/animation/live*`, ais2 / ais5 / hse2 / snd1 / aud252 / aud248 / sa125 / sag130, `iu120RowsMirror`; plus a 78-file Earthquake / crit set). No production timing table changed, so `tests/helpers/iu120Rows.ts` is unchanged. `npm run typecheck`, `npm run test:gate` (361 files / 2851 tests over three shards) and `npm run build` pass at 3f2f08d60.

**Left.**
- The Shell Bell hp row in the Baton Pass window is not checked.
- Baton Pass with Substitute / stat carry, and the next-turn replacement-acts-first lab (bp-fo-t2), are not measured; the player-side Baton Pass lab was not run (T2X s4037 / s7778 show it already aligned).
- Scene OFF Baton Pass send-in has a pre-existing -3 chain offset (T2V OFF moved -26 of the -54 the lab implies; the labs' OFF remainder 6).
- A critical Earthquake with a super-effective result (eq-ice-se-crit labs generated, not run): no crit -> result handoff was landed, only crit -> box.
- The per-species switch-in tail residual (T2V -13 vs lab -17) is the engine's species tail chain, not this rule.
- T2Y s4287 is not in the current corpus; its Lead 7 window is only covered by the labs.

## sbs1: the stat-down SE 245 after Growl (S11, Scene ON first, OFF checked)

Base fold-f 964ba4fd6. Presentation timing only (Scene ON `move-animation` `minimumFrames`); census seeds 0..199 `eventsDigest` + error identical 200/200 in both scenes, commands identical 200/200 (`.integration/evidence/sbs1/`). Commit: 568f5ddbc.

**The premise was off: the stat-down in `pml1-sb-pstat` / `ostat` is Growl's, not Shadow Ball's secondary.** The labs open with the Growl-predecessor lead (pml1's own Left line said so). The ROM rows from the Shadow Ball hit tail to the secondary's SE 245 were measured in `pml1-sb-phit-on` (hit SE 13 at 596, SE 245 at 677 = +81, print at 751 = SE + 74), but the engine never fires the secondary for engine seeds 0..23 there, so no engine rule can be fitted (labCompare's `ENGINE_RNG_SEED` cannot force a secondary). The other secondary stat-down labs (Bubble Beam: aud242f, hpd8) are already exact (+0).

**Growl 45 (Move_GROWL).** The ROM script is `SoundTask_PlayDoubleCry` (CRY_MODE_GROWL_1 reverse, length 15; GROWL_2, length 100) + `RoarEffect` + shakes + `SoundTask_WaitForCry`, then `BattleScript_StatDownDoAnim` (`attackanimation`, `waitanimation`, `playanimation` STATS_CHANGE, `printfromtable`). So the STATS_CHANGE animation starts when the attacker's cry has finished, not after a fixed 32-row body. The engine's placeholder body is 32 rows; the rule adds `clamp(cry - 2, 27, 97)` rows (cry = the attacker's CRY_MODE_NORMAL frames, `SEND_IN_TAIL_OFF_CRY_FRAMES`) in `battleResolutionPresentation.ts` (`growlCryWaitFrames`). ROM first SE 245 frame vs engine on eight species / both sides: s215 122, s200 129, s25 140, s6 149, pml1-sb-pstat 158, pml1-sb-ostat 154, s65 184, s124 189, all exact within 1 row. Pin: `tests/sbs1GrowlCry.test.ts` (8/8 fail without the rule); labs `tools/battle-lab/sbs1-growl-s*-on.json`.

| Lab (ON, mass) | base | after |
|---|---|---|
| pml1-sb-pstat / ostat | 525 | 13 |
| hcr2-growl-plr / foe | 27 | 0 |
| cre1-conf-growl-s1 | 27 | 0 |
| sdb1-growl-pikachu-foe | 45 | 0 |

Corpora (total mass, 0 missing / 0 extra everywhere): ON T2 1658, T2X 935, T2Y 744, T2Z 1007, T2W 2081, T2V 1975, T2U 541, T2T (held out) 587, all identical to base. OFF after T2 287, T2X 290, T2Y 143, T2Z 168, T2W 157, T2V 301, T2U 199, T2T 117; base OFF re-measured on T2 / T2W / T2Z / T2T is identical (the table in the pml1 section above is stale for T2W 161, T2Z 175, T2T 125). Growl is in 0 Factory pool sets, so no corpus moves, and the "second move" fit was Growl on six more species (both sides) rather than another pool move. Roar (41 pool sets) shares the double-cry / `SoundTask_WaitForCry` structure but is not measured, and is the next candidate.

**Left.**
- The Growl stat-down print is ROM = SE + 74, engine SE + 72, and every row after it is -2 (SE 245 is exact only because the stats-change command starts 1..2 rows early with SE age 5). An S-lead conversion for Growl (`LEAD4_S_LEAD_MOVE_IDS`, like Skill Swap in pml1 (c)) may remove it; not attempted. `pml1-sb-pstat` / `ostat` keep mass 13.
- The Shadow Ball secondary's SE 245 (+81 after the hit SE) cannot be measured on the engine until a lab can force the secondary roll.
- Roar and Hyper Voice (shared double-cry structure) are unmeasured.

## t2s1 (side lane, measurement only): eighth held-out corpus T2S, 12 fresh seeds per scene, frozen engine (master `81d098cff`) scored on T2S and T2T

**No `src/` or `tests/` change** (`git diff 81d098cff -- src tests` empty; no vitest / build / census run: the supervisor's wind-down gates cover the engine). Corpus (git-ignored, MAIN checkout): `workspace/.integration/evidence/t2s1/corpus/` (ROM captures, `on.seeds` / `off.seeds`, `rejected/` empty). This worktree's `.integration/evidence/t2s1/` has the two rescores (`t2s-{on,off}-scoreboard.{txt,json}`, `t2t-...`). T2S was **not analyzed**: totals only (held out).

Tools (committed): `tools/integration/t2s1/` = `drawSeeds.py` (seed 20261205, T2T added to the skip set), `candidates.txt`, `runq.sh SCENE CUTOFF [TARGET]` (the t2t1 script with t2s1 / T2S paths). Score: `T2U1_OUT=<dir> tools/integration/t2u1/score.sh t2s on|off /srv/pokebench/pokeemerald-factory-core/workspace/.integration/evidence/t2s1/corpus`.

**Method.** `random.Random(20261205)` over 1..9999, skipping Brain seeds (`seed % 49` in {26, 33}), duplicates and every seed of T2 / T2X / T2Y / T2Z / T2W (incl. spare 7441) / T2V / T2U / T2T. Capture exactly as t2t1 (`romDriveSeed.sh` chain kept only if stop = outcome, all states matched, no divergence, frozen timeline = drive; then the `aud248RunSeed.sh` sound pass), one ON and one OFF queue in parallel. The 12 first candidates aligned in both scenes, no reject: **`237 6683 372 311 6446 7256 9289 1737 8590 9113 1242 4260`** (draw order; the spares are in `candidates.txt`). Capture about 38 min per scene, in parallel.

**Totals, frozen engine (exact / offset / missing / extra / mass; 12 aligned seeds each).**

| corpus | scene | exact | offset | missing | extra | mass | matched rows | mass / matched |
|---|---|---|---|---|---|---|---|---|
| **T2S** | ON | 2,141 | 829 | 0 | 0 | 1,815 | 2,970 | 0.61 |
| **T2S** | OFF | 407 | 122 | 0 | 0 | 285 | 529 | 0.54 |
| T2T (rescored) | ON | 1,876 | 357 | 0 | 0 | 587 | 2,233 | 0.26 |
| T2T (rescored) | OFF | 439 | 65 | 0 | 0 | 117 | 504 | 0.23 |

T2S is the first corpus drawn after the freeze: no engine edit has seen it. Its mass per matched row is about 2.3x T2T's (which was tuned on after t2t1), in the same range as the first-draw numbers of earlier fresh corpora (T2T at draw 0.68 ON / 0.83 OFF, T2V 0.78 / 1.77). Missing / extra are 0 in all four cells.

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

## pft1 (side lane): Endeavor / Screech and the faint -> poison tick chain (t2k19 leads 7 and 6), MEASUREMENT + RECIPE ONLY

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

## pin1b (side lane): the PLAYER send-in Intimidate stat-down SE (SE 245 pan +64), MEASUREMENT + RECIPE ONLY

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

## scf2 (integration lane, measurement + recipe only; Scene ON :8012 first, OFF :8014 checked): the confusion self-hit KO on Scene OFF, Toxic behind its own Substitute, ISSUES #219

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

## frs1 (integration lane; Scene ON :8012 first, OFF :8014 checked; MEASUREMENT + RECIPE ONLY, ISSUES #219): rst1 / rhp1 "Left" -- the action after a foe's sleeping turn is 1 row early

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

## asl1 (side lane; Scene ON :8012 first, OFF :8014 checked; MEASUREMENT + RECIPE ONLY, ISSUES #219): frs1 "Left" -- hit SE 13 after a "fast asleep" turn is +1, the asleep print -2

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
