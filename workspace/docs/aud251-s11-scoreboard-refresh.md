# aud251: S11 (audio) T2 scoreboard refresh (measurement + one controller fix)

Tested tree: `466ad7724` (tree `683edf05c`), oracles Battle Scene ON `:8012` / OFF `:8014`. Evidence (ignored dir): `.integration/evidence/aud251/` =
`chain/<seed>-<scene>.{req,setup,engine,drive,frozen,tl,cmp,snd}.json` (T2 runs), `chain/summary.log`, `scoreboard.{txt,json}` (first pass, no tail), `scoreboard4.{txt,json}` (final, with tail), `toprows.txt`, `tail/` (Part 2 ROM windows).
Baseline: `docs/aud248-s11-scoreboard.md` (tree `3bf10bbcf`, its Part 1 table). Since then: aud248 Part 2 (stat-change SE emitter), aud249 / aud250 (general
animation SEs), aud242h-l (move-SE lifetimes), cry2 (cry-task samples), psn2.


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

## asr1 (LANDED by rec1) (integration lane, measurement only): the foe AI's voluntary switch-out recall behind a Substitute (t2v1 "Next 3"); source-named term found, recipe ready, nothing landed

Base `06ab647f8` (tree `7f7705215`). **No `src/` or `tests/` change** (`git diff -- src tests` empty; the scratch edit was exported to `tools/integration/asr1/recipe.patch` and reverted). Evidence (git-ignored): `.integration/evidence/asr1/{an,lab1,lab-base,base,edit}/`.

**Cause (source-named).** The recall SE 15 is not 40 rows early in general: it is 40 rows early only when the foe is behind its own Substitute. ROM `DoSwitchOut` -> `returnatktoball` -> opponent controller `DoSwitchOutAnimation` (`battle_controller_opponent.c:1217`): when `gBattleSpritesDataPtr->battlerData[b].behindSubstitute` is set, state 0 launches `B_ANIM_SUBSTITUTE_TO_MON` and state 1 waits for `specialAnimActive` before `B_ANIM_SWITCH_OUT_OPPONENT_MON` (the ball return, SE 15). `Special_SubstituteToMon` -> `AnimTask_SwapMonSpriteToFromSubstitute` (`battle_anim_throw.c:2113`) is the 40-script-row swap (slide away 5 px/row, one load row, slide back; `liveSubstituteSwap.ts`: 40 rows opponent / 42 player). `behindSubstitute` is set only by `TrySetBehindSubstituteSpriteBit(move == MOVE_SUBSTITUTE)` in the move-animation controller, and the Substitute animation also runs in Scene OFF, so both scenes carry the 40 rows. T2V s3878 d3 is exactly that shape (the foe used Substitute earlier in the segment; ROM `DoSwitchOut+0x9 ex2` 49 -> SE 15 at 91 -> SE 114 at 122; engine 51 / 82).

**Recipe** (`tools/integration/asr1/recipe.patch`; from the REPO ROOT: `git apply --check workspace/tools/integration/asr1/recipe.patch && git apply workspace/tools/integration/asr1/recipe.patch`; verified `--check` clean on `06ab647f8`). One constant and one branch in the `switch-out` command construction of `projectBattleResolutionCommands` (`battleResolutionPresentation.ts` ~8288, the default branch after the psw2 interception branch): a foe (`battler === 1`) switch-out from `SYNTHESIZED_AI_SWITCH_DISPATCHER` whose `beforeRules.battlers[1].status2 & FOCUS_PUNCH_STATUS2_SUBSTITUTE` is set gets `timing.minimumFrames = SWITCH_OUT_TIMING.minimumFrames + 40` and `leadFrames = 40` (the lrc1 lead mechanism: the recall clock is `phaseElapsed - leadFrames`; `battleStartSounds.ts` already moves the ball-open SE with `leadFrames`, so SE 15 / SE 114 / the send-in SE follow with no second site). `ASR1_SUBSTITUTE_TO_MON_ROWS = 40`. No other file changed.

**Labs** (`tools/battle-lab/asr1-{sub,nosub}-ai-switch-{on,off}.json`, generated by `tools/integration/asr1/makeLabs.py` from `ais5-ai-only-*`: player Altaria Perish Song x4 vs foe Golem Substitute x4 (control: Double Team x4) + two Jolteon; the foe AI switches at the Perish count behind its Substitute). `labCompare.sh --scene on` (SE; base engine vs recipe, same ROM captures): **asr1-sub-ai-switch-on: mass 137 -> 17** (exact 0 -> 2, offset 9 -> 7, missing 3 = Splash's SE 167, no live Splash body adapter, unchanged). The foe's recall: ROM message 3253 -> SE 15 3336, SE 114 3367, send-in SE 15 3523; engine with the recipe 3336 / 3367 / 3522 (base: 40 early on each). **asr1-nosub-ai-switch-on (control): byte-identical, mass 921 -> 921** (the AI switch there is not a Substitute switch; the mass is the lab's own Double Team / Splash gaps). The remaining 17 on the sub lab is the PLAYER's recall in the same lab (+6 on SE 15 / print / send-in: ROM RETURNMON message -> SE 29 rows, engine 35; unrelated shorter text hold, not touched) and Splash. **Scene OFF labs:** the OFF lab (and seeds 2..6 of it, deleted) produced only the player's switch, no foe AI switch behind a Substitute, so OFF rests on the T2V s3878 probe: ROM SE 15 at 91 / SE 114 at 122 / send-in 278 (identical rows to ON); engine OFF with the recipe 91 / 122 / 278, base 51 / 82 / 238 (`3878-d3.cmp.{base,edit}.txt`, `probe.sh` rows).

**Corpora** (`tools/integration/t2v1/score.sh`, `rescoreAll.sh`, base vs recipe on the same tree, `-scoreboard.json` byte-identical on all ten): T2 ON 4,635 / 1,242 / 0 / 0 / 1,827, OFF 956 / 177 / 0 / 0 / 298; T2X ON 1,980 / 711 / 1,397, OFF 385 / 121 / 308; T2Y ON 2,057 / 517 / 904, OFF 383 / 79 / 177; T2Z ON 2,322 / 696 / 1,467, OFF 462 / 90 / 218; T2W ON 2,920 / 1,272 / 2,594, OFF 511 / 118 / 220 (exact / offset / missing / extra / mass): no change, because none of the five older corpora has a foe AI switch behind a Substitute. **So the other two windows named in "Next 3", T2Z s1571 d28 (-17) and T2 s6568 d104 OFF (-16), are NOT this term** (different size and sign, no Substitute; still open). **T2V (the once-only held-out check, with the recipe):** ON 1,865 / 939 / 0 / 0 / **4,451** (recorded 5,085), OFF 423 / 119 / 0 / 0 / **1,599** (recorded 1,875); seed s3878 alone ON 596 -> **173**, OFF 258 -> **18** (base per-seed numbers from the t2v1 section; T2V was not re-run at base). T2V is no longer held out for this term.

**Census 0..199** (`lsd194Census.sh` `HEAD:{on,off}` vs `WORKTREE:{on,off}`, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 in both scenes, type-sequence changes 0; commands 199 identical / **1 changed** per scene (seed 26: `switch-out` after the foe's Substitute, `minimumFrames` 32 -> 72, `leadFrames` 0 -> 40).

**Tests the edit moves: none of the existing pins.** With the recipe applied, 15 files / 148 tests pass (2 workers): `ais1AiSwitchWithdraw`, `ais2AiSwitchFrames` (seed 2741 ON / OFF), `ais3PlayerRecallFrames`, `ais4OpponentFaintReplacementSendIn`, `ais5SameTurnSwitch`, `aud253AiSwitchLowHp`, `psw1PursuitSwitchout`, `psw2PursuitAiSwitchout`, `spriteOrderOpponentSwitchOut`, `sub157SceneOffSubstitute`, `sub183SubstituteTurnTiming`, `apx215SubstituteDollApproximate`, `substituteSwapPresentation`, `lbrd`, `randomRoundSoak` (the ais2 / ais5 / psw2 fixtures never have a Substitute up at the foe's switch). The full `test:gate` / `build` were NOT run (instruction).

**Landing instructions.** (1) Apply the recipe at the repo root, `git apply --check` first. (2) Add one pin: a test on `asr1-sub-ai-switch-on` (and a recorded-ROM-row pin for s3878 d3 OFF if the trace is checked in) that the foe's switch-out gets `leadFrames` 40 only with the Substitute up and the ball-open SE is 83 rows after the print (ROM 3253 -> 3336); the nosub control stays at the existing `SWITCH_OUT_TIMING` (2 rows). (3) Run the 15 files above, `typecheck`, `test:gate`, `build`, the census 0..199 digest (expect the one-battle delta above) and the T2V score (expect ON 4,451 / OFF 1,599 on `06ab647f8`). (4) Land it as a lead only; see the residuals.

**Residuals (not claimed).** (a) Pixels: `substituteDollAtCommandStart` clears the doll at the switch-out start, so during the 40 lead rows the renderer draws the foe at rest, not the ROM's swap slide / doll; the timing is exact, the framebuffer of those rows was NOT compared (a swap-pixel step is needed: reuse `liveSubstituteSwap.ts`). (b) The player side: a player's switch-out behind a Substitute (42 rows; `battle_controller_player.c` `DoSwitchOutAnimation`) was not measured; the recipe is `battler === 1` only. (c) Pursuit interception on a Substitute switch (psw2 branch comes first and keeps its 12 rows) was not measured. (d) A Substitute that did not animate (e.g. one carried over by Baton Pass) would set `status2` without `behindSubstitute`; no corpus case. (e) The player's recall +6 in the same lab (RETURNMON hold 29 vs 35 rows). (f) T2Z s1571 d28 / T2 s6568 d104 stay open (not Substitute).

PAPERCUT: `tools/integration/t2k4/probe.sh` refuses to re-capture an existing ROM file without `--force` but has no engine-only mode, so re-measuring an engine edit against a kept ROM probe means hand-running `soundCensusRomReplay.ts replay` + `hcr3mCmp.py` (I copied the two lines from probe.sh); an `--engine-only` flag would remove that.
PAPERCUT: the worktree has no `.integration` (git-ignored), so `t2k4/probe.sh` needs `T2K4_T2_DIR` pointed at the main checkout's corpus, and the previous t2v1 probe evidence is not found from a fresh worktree; the t2v1 section names the main-checkout path only for the corpus, not the probes.

## rec1 (ts lane, Scene OFF :8014 first, ON :8012 checked; S11 sound timing, ISSUES #219): asr1 / wsh4 / dre1 recipes LANDED, one commit each

Base `a2fb749fe`. Commits: asr1 `85f452687`, wsh4 `5067932d4`, dre1 `3de3793e2`. Evidence (git-ignored) `.integration/evidence/rec1/{base,after-a,after-b,after}/` (`t2v1/score.sh` with `T2V1_OUT`; `after` = all three), `lab-*`, `census-*`, `imp-*.log`, `gate.log`.

- **asr1** (`battleResolutionPresentation.ts` switch-out branch, `ASR1_SUBSTITUTE_TO_MON_ROWS = 40`; applied clean). Pin `tests/asr1SubstituteAiSwitch.test.ts` (lab asr1-sub-ai-switch-on: foe ball-return SE 15 3336 / SE 114 3367 = ROM, send-in 3522 vs ROM 3523; fails without the change: 3296 / 3482). Labs (labCompare, ON): sub **137 -> 17**, nosub 921 -> 921, OFF labs unchanged (12 / 0: the OFF lab has no foe Substitute switch). Corpora (base -> after-a): T2 / T2X / T2Y / T2Z ON and OFF scoreboards byte-identical; T2V ON 4,871 -> 4,451, OFF 1,839 -> 1,599.
- **wsh4** (applied clean; pins: `tests/wsh4WishAfterHit.test.ts` on wsh4-p28-on SE 140 / 179 = ROM 1275 / 1350 and wsh4-x40-on 130 / 205 rows after the hit SE 13, 120 / 195 without the change; `tests/wsh1GeneralAnimCommands.test.ts` wsh1-wish-on heal command **201 -> 200**: the print lands on ROM `BattleScript_WishComesTrue+0x10`; the `WISH_HEAL_COMMAND_FRAMES` constant stays 201). **Dropped the `END_TURN_PRINT_PREVIOUS_SCRIPTS` `WISH_SCRIPT` entry** (the +5 used-print lead on census seeds 100 / 106 / 148 has no ROM lab); the census no longer changes those seeds. 24 labs (ON SE mass **241 -> 76**; OFF SE 254 -> 208, OFF print mass 633 -> 312; the ON x20 lab +2 is the hit's own +2). Corpora: T2 ON 1,827 -> **1,809** (s3738), T2 OFF / T2Y / T2Z ON identical; T2V ON 4,451 -> 3,860, OFF 1,599 -> 1,337.
- **dre1** (the recipe's `hpLeadRows.set` line conflicted with wsh4's `wishHealNext`: ported by hand, same rule; `tests/dre1DreamEaterHealLead.test.ts` pins the psfl labs' hold 68 + heal bar tail 4). Labs (print `+0x3b` ENG - ROM, ON / OFF): pnfl +16 -> **-3** / +17 -> **-2**, psfl +16 -> -3 / +17 -> -2, prdl / psdl -5 -> -1 / -4 -> 0, psfl-sub -9 -> -5 / -4 -> 0, pndl unchanged; the other 11 labs per scene (foe-attacker / crit gaps / missing rows) unchanged. Corpora: **T2W ON 2,594 -> 2,423**; T2 / T2X / T2Y / T2Z and T2W OFF identical to the after-wsh4 numbers; T2V ON 3,860 -> 3,275, OFF 1,337 -> 1,280.
- **Final (all three), exact / offset / missing / extra / mass, base -> after:** T2 ON 4,635 / 1,242 / 0 / 0 / 1,827 -> **1,809**, OFF 298 -> 298; T2X ON 1,397 -> 1,397, OFF 308 -> 308; T2Y 904 / 177 -> same; T2Z 1,467 / 218 -> same; T2W ON 2,594 -> **2,423** (exact 2,920 -> 2,929), OFF 220 -> 220; **T2V (held-out check, tuned on only through these three recipes) ON 4,871 -> 3,275, OFF 1,839 -> 1,280**. 0 missing / 0 extra everywhere; aligned seeds unchanged (T2 25 ON / 24 OFF, the five 12-seed corpora 12 / 12).
- **Census 0..199 (a2fb749fe vs 3de3793e2):** eventsDigest + error identical 200 / 200 in both scenes, 0 type-sequence changes; 10 battles per scene change command timing only (asr1 seed 26; wsh4 seeds 19 / 58 / 68 / 192; dre1 seeds 17 / 124 / 150 / 198 / 199).
- **Tests:** asr1 importer set (every tests/ file importing `battleResolutionPresentation`, plus `randomRoundSoak*`, `lbrd`, `iu120RowsMirror`, `ais5`): 285 files / 2,550 tests green; wish / held-item set 107 files, drain / Dream Eater set 142 files, ais2 / ais5 / aud248 / aud252 / snd1 / hse2 / sa125 / sag130 16 files green; **no trajectory pin moved** besides wsh1-wish-on; `tests/helpers/iu120Rows.ts` has no table for these terms. `npm run typecheck` 0, `npm run test:gate` 361 files / 2,851 tests, `npm run build` green. The full importer set was run once on the asr1 tree and targeted sets on the wsh4 / dre1 trees (time), not repeated on the final tree; typecheck ran on the final tree only.
- **Left:** wsh4: Scene OFF Wish cast turn's weather tick 47 rows early (OFF s20 / s50 labs still carry mass 104 + prints 156); asr1 residuals (a)-(f) (swap pixels, player-side Substitute switch, the player's recall +6); dre1: the 2-3 row crit-message gap upstream of the Dream Eater heal (-3 ON / -2 OFF), the foe-attacker labs. Not run: the full `npm test`.

## pdc1 (integration lane): the 17-row gap after a Petal Dance in T2V s4941 d12 is the in-segment turn boundary (t2v1 "Next 4")

Base `a2fb749fe`. Evidence (git-ignored): `.integration/evidence/pdc1/{labs-base,labs-base2,labs-after1,labs-after2,<corpus>-{base,after}}`. Labs: `tools/battle-lab/pdc1-{pd-ro,pd-dr,th-ro,ou-ro,dr-ro,pdfirst-dr,pdfirst-ro}-{on,off}.json` (`tools/integration/pdc1/makeLabs.py`; three identical L100 Rattata / Snorlax per side, IVs 31, one move repeated: foe Petal Dance / Thrash / Outrage / Dragon Rage vs the player's Rollout; `pdfirst-*` = the player first; `dr-ro` / `pdfirst-dr` / `pd-dr` = controls with an ordinary move or no Rollout).

**Cause (source-named).** It is not a foe-locked-continuation term. In T2V s4941 d12 the 17 rows (ROM `BattleScript_MoveEnd+0x0` 2333 -> `BattleScript_EffectRollout+0x0` 2350) are a TURN boundary: the foe's Petal Dance is the second action of a turn, and the player's locked Rollout continuation (no menu) opens the next turn. The engine keeps a turn where neither side has a menu in ONE resolution segment, with no turn-end command in between, so the boundary went through the in-turn action transition (8 ROM rows: `end`, HandleAction_TryFinish / ActionFinished / UseMove) and was 9 rows short (ROM: BattleTurnPassed -> HandleTurnActionSelectionState rows before the first script row). A segment boundary (dr-ro: one segment per turn, `turn-end` command) is already exact.

**Landed** (`src/engine/battleResolutionPresentation.ts`, presentation timing only): `IN_SEGMENT_TURN_BOUNDARY_ROWS = 9` added to `actionTransitionPauseFrames` when the next action's used print is a locked Rollout / Ice Ball / rampage continuation (`LOCKED_CONTINUATION_PRINT_LABELS`, `LOCKED_CONTINUATION_MOVES`) and `inSegmentTurnBoundary` reads a turn boundary off the segment's action order (the battler acted twice in a row, or it is the segment's first action's battler after two actions). Both scenes. A first version without the locked-continuation condition moved ordinary turns (T2 ON 1,827 -> 4,415): narrowed, T2 identical. Pin: `tests/lkc1LockedContinuationLead.test.ts` "pdc1" (census seed 32 Scene ON: Sunflora's Petal Dance continuation after Pupitar's Dig strike, pause 12 -> 21 rows). No existing pin moved.

**Labs** (labCompare SUMMARY mass, base -> after; ON / OFF): pd-ro 995 -> 716 / 3,012 -> 2,538; th-ro 864 -> 558 / 519 -> 465; ou-ro 854 -> 548 / 2,408 -> 2,534; pdfirst-ro 1,329 -> 663 / 65 -> 20. Controls unchanged: dr-ro 86 / 371, pdfirst-dr 281 / 419, pd-dr 114 / 76. Per boundary, pdfirst-ro ON (script rows, ROM row = first Rollout hit SE after the Petal Dance): after the confusion-ending Petal Dance the Rollout SE was -9 more than the confusion SE 90 (-24 -> -33), now exactly 0 (-15 -> -15); after a plain Petal Dance hit it was -17, now -8. OFF: the Rampage / Rollout used prints after the boundary are +2 like the in-turn ones (ROM 373 -> ENG 375, 519 -> 521; were unpaired / -7). The ou-ro OFF mass rise is the SE 13 alignment (the OFF labs' first SE 13 is an extra row, every later pair is 146 .. 577 rows off before and after; not timing evidence), the print rows improved. Lab damage rolls differ from the ROM (NOSEED), so only script-row gaps were read.

**Corpora** (soundScoreboard exact / offset / missing / extra / mass, ON then OFF; `rescoreAll.sh`, base = `a2fb749fe`). Tuning corpora identical: T2 4,635 / 1,242 / 0 / 0 / 1,827, OFF 956 / 177 / 0 / 0 / 298; T2X 1,980 / 711 / 1,397, OFF 385 / 121 / 308; T2Y 2,057 / 517 / 904, OFF 383 / 79 / 177; T2Z 2,322 / 696 / 1,467, OFF 462 / 90 / 218; T2W 2,920 / 1,272 / 2,594, OFF 511 / 118 / 220 (0 missing / 0 extra, aligned seeds 25 / 24, 12 / 12 x 4). **Held out T2V (check only, never fitted): ON mass 4,871 -> 4,601 (exact 1,861 / offset 943 unchanged), OFF 1,839 -> 1,678 (exact 419 -> 422, offset 123 -> 120)**, 12 / 12 aligned, 0 missing / 0 extra.

**Census 0..199** (`lsd194Census.sh` `a2fb749fe:{on,off}` vs `HEAD:{on,off}`, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 in both scenes, type-sequence changes 0; commands 199 identical / 1 changed per scene (seed 32: one pause 12 -> 21 rows, the Dig strike -> Petal Dance boundary above; a shape not in the labs, it takes the same 9 rows).

**Checks.** 15 importer / action-transition / lkc1 / plk1 / pau1 / iu120RowsMirror / lbrd files (84 tests), `randomRoundSoak*` + `iu120UniversalRows` + `animation/live*` (86 files / 1,111 tests) green; `npm run typecheck` 0; `npm run test:gate` 361 files / 2,851 tests green; `npm run build` green. (The brief also names `npm test`; the lane rule is test:gate only, never the full suite, so the full suite was not run.) No move animation script / `moveAnimSounds.ts` touched, so the battleSoundTable check and fam1 tests did not apply; `tests/helpers/iu120Rows.ts` mirrors no table this change touches. The ais2 / ais5 / hse2 / snd1 / aud252 / aud248 / sa125 / sag130 tools were not run (no foe-switch, hit-tail or sound-table term changed; T2 / T2X..T2W identical).

**Left (not landed).**
1. The Petal Dance / Thrash / Outrage foe hit tail: for a foe rampage hit with no lead body the engine's bar starts 7 rows before the ROM's relative to SE 13 (SE 13 -> bar start 29 against the ROM's 36, the same 36 as Rollout and Dragon Rage hits, which are exact). Labs, first foe rampage hit: SE 13 -4 / -4 / -2 and bar start -11 / -11 / -9 (Petal Dance / Thrash / Outrage, ROM bar 362 / 216 / 234). After the boundary term this is the whole residual in T2V s4941 d12 (-8 after a plain Petal Dance hit; the confusion-ending hit is exact). A fix is a rampage-hit tail of +7 on the hit-animation / hp chain with the body 2 .. 4 rows longer (SE 13 exact), fitted on the three labs, then T2V as the check.
2. Item 5 (Rollout / Ice Ball body constants +3) not started.
3. The boundary after a non-Rollout previous action (Dig strike, seed 32) uses the same 9 rows unmeasured; a lab with a Dig / Fly locker against a locked foe would confirm it.

PAPERCUT: `labCompare.sh` pairs the engine's used print with a ROM-only `BattleScript_MoveEnd+0x9` printer row when the ROM has two prints there, so its print deltas (-10 / +22) read as timing errors; read script rows from `rom.json` instead.
PAPERCUT: Scene OFF lab tables for rampage labs align the first SE 13 as an `extra`, shifting every later SE 13 pair by 146 .. 577 rows, so the OFF SUMMARY mass of such labs (pd-ro / ou-ro OFF, 2.5k) is not comparable before / after.
PAPERCUT: `tools/audio/soundScoreboard.py` already splits ON / OFF from one `rescoreAll.sh` dir, but the briefs (and older sections) describe a separate dir per scene; one dir with both scenes is enough.

## psn4 (S11 sound timing, ISSUES #219; ts lane, Scene ON first, OFF checked): the psn2 "Left" items landed, one commit per mechanism

Base `97e60db6c`; commits `1a83ece57` (a), `115b31c5f` (b ON), `707f227aa` (c), `d2d5b49ac` (b OFF). Labs: labCompare / `tools/integration/psn2/rerun.sh` against the reused psn2 ROM captures (engine seeds: ON 24 berries, OFF 24 lum / pecha, 13 fang-pecha / fang-neutral, 2 point-eff).
- **(a) Poison Point after an effectiveness message (ON, `1a83ece57`).** `applyHpHitTails`: hit, Scene ON, `poisonContactAbilityNext`, message, `status`, PSN `status-animation` -> the status command takes `HP_APPLY_SECONDARY_EFFECT_POISON_TAIL_FRAMES - HP_SETEFFECTWITHCHANCE_BURN_FREEZE_TAIL_FRAMES` = +5 (ROM `MoveEnd+0x0` 291 -> `ApplySecondaryEffect+0x0` 293 -> `MoveEffectPoison+0x0` 295 -> SE 148 at 296). psn2-point-eff-on 3 exact / 17 offset -> 20 / 0 (next action SE 238 at 565). Named "Poison Point after-effectiveness ON exception" in `tests/sag130StatusSeGate.test.ts` (ON poison status 7 rows after message + hp, PSN animation next; anchors unchanged 184 / 20 gated / 20 unanchored); `sa125StatusAnimationCommand` needed no change; pin `PE` in `tests/psn2PoisonLabs.test.ts`.
- **(b) Berry cure -> next action (`115b31c5f` ON, `d2d5b49ac` OFF).** ROM path: `BattleScript_BerryCureChosenStatusRet` / `BerryCurePsnRet` -> `updatestatusicon` -> MoveEnd -> the next `EffectLevelDamage` print. ON: `berryCureNextUsedPrintIconTiming` adds `BERRY_CURE_AFTER_POISON_PRINT_NEXT_ACTION_ROWS` = 2 when the cure print follows a poison print (SE 238 at 990 pecha / 1000 lum, was 988 / 998). OFF: the cure's `move-animation` hold is 3 rows shorter (`BERRY_CURE_AFTER_POISON_PRINT_OFF_PAUSE_EARLY_ROWS`: cure print ROM 417, was 420) and the icon -> next used print holds the ON 13 rows (ROM 531 -> 542, engine 533); only after a poison print (other OFF berry cures unmeasured, unchanged). psn2-{lum,pecha}-on 31 / 2 -> 33 / 0; psn2-{lum,pecha,fang-pecha}-off 1 exact / 1 offset (mass 249 at the wrong seed 2 / 9 at 24) -> 2 / 0; next SE 13 at ROM 613 / 603 / 548.
- **(c) Poison Fang body (`707f227aa`).** `liveMoveAnimation.ts` case 305 104 -> 106: the body SEs (161, 148 x6) were exact, everything from the hit animation on was -2 (ROM SE 13 at 183, poison SE 148 at 303, next-action SE 238 at 557). psn2-fang-neutral-on 7 / 18 -> 25 / 0, fang-pecha-on 7 / 17 -> 24 / 0; OFF fang labs unchanged (exact). `liveContactMoveAdapters` pin 104 -> 106 (no `iu120Rows.ts` entry; `iu120RowsMirror`, `animation/live*`, `fam1*`, `battleSoundTable.ts --check` green).
- **Labs after:** all eight psn2 Scene ON labs ROM-exact (mass 0); the Scene OFF berry and fang labs ROM-exact (psn3's OFF labs pinned by `psn2PoisonLabs`).
- **Corpora** (tools/audio/rescoreAll.sh, `.integration/evidence/psn4/<corpus>-{base,after}-{on,off}`, soundScoreboard exact / offset / missing / extra / mass, 0 missing / 0 extra everywhere, all seeds aligned): T2 ON 4635 / 1242 / 1809 and OFF 956 / 177 / 298 unchanged; T2X ON 1980 / 711 / 1397 -> 2001 / 690 / **1355**, OFF 308 unchanged; T2Y ON 904, OFF 177 unchanged; T2Z ON 2322 / 696 / 1467 -> 2331 / 687 / **1449**, OFF 218 unchanged; T2W ON 2423, OFF 220 unchanged; held-out T2V ON 3005 unchanged, OFF 426 / 116 / 1119 -> 430 / 112 / **1107**. No corpus got worse.
- **Census 0..199** (`lsd194Census.sh` `97e60db6c:{on,off}` vs `HEAD:{on,off}`): eventsDigest + error identical 200 / 200 in both scenes, type-sequence changes 0 (commands changed in 3 ON / 2 OFF battles; the presentation-timing deltas); `tree/` copies deleted.
- **Checks.** psn2PoisonLabs / sag130 / sa125 / ldl1 / hih1 / off121 / tnl1 / sac2 / msg175 files, `randomRoundSoak*` + `lbrd` (135 tests), live adapter / iu120RowsMirror / fam1* / aud242 files (418 tests) green; `npm run typecheck` 0; `npm run test:gate` 361 files / 2,851 tests green; `npm run build` green.

**Left.** The Scene OFF berry-cure recipe is measured only after a poison print (Lum / Pecha); other OFF cure shapes keep their generic rows. T2V ON mass 3005 is unchanged (not a psn shape).

PAPERCUT: `tools/integration/psn2/seekPsnEng.sh` cannot find engine seeds for the OFF berry labs (its OFF check requires no `ENG -- missing` row, which never holds there); the search ran past 10 min and the harness backgrounded it, so seeds had to be found with a hand loop.
PAPERCUT: `pkill -f <script>` from the harness shell matches the shell's own command line and kills the session; use the `pgrep` pid list.

## swr1 (S11 sound timing, ISSUES #219; ts lane, Scene OFF first, ON checked): the player's recall rows; the foe AI switch (a) is a replay press flip

Base `f127d1973`; commit `17ddf15f6`. Labs: `tools/integration/swr1/makeLabs.py` -> `tools/battle-lab/swr1-rs{2,3}-switch-{on,off}.json` (from the ais5 ai-only labs: player Altaria with Perish Song, foe Golem leading two Jolteon; `rs2` = the foe's move set Belly Drum x4, `rs3` = Belly Drum / Substitute alternating, so the player's recall text takes the hpScale 2 / 3 variants; see `makeLabs.py`).

- **(a) Foe AI voluntary switch without a Substitute: NOT landable, no engine change.** Both windows (T2Z s1571 d28 ON -17, T2 s6568 d104 OFF -16) are not an AI switch: they are the player's forced replacement after a faint, and the accept SE 5 in the same window is already -17 early. The corpus drive presses A every 17 rows, so this is the fsm1 replay press-pulse flip (the replay's press mapping accepts the faint message one pulse early; it lives in the do-not-edit `soundCensusRomReplay.ts`). A lab with an A press every 3 rows shows ENG = ROM on the faint accept (ROM 491), and `asr1-nosub-ai-switch-{on,off}` show the foe's own AI recall exact in both scenes.
- **(b) Player recall (`STRINGID_RETURNMON`, `BattleScript_ActionSwitch`, printed without waitmessage): the 24-row minimum is removed.** The print types L-1 rows for L glyphs, holds 9 (`RETURN_MON_POST_PRINT_HOLD_FRAMES`), then `returnatktoball`; the text variant follows `returnMonHpScale` (battle_message.c:2081-2090). The old floor made short variants (", come back!" / "good!\nCome back!") 6 rows late. `RETURN_MON_TIMING.minimumFrames` 24 -> 0; the Pursuit-intercepted recall keeps its lab-measured 24-row floor (psw1 / psw2, `PURSUIT_RETURN_MON_MINIMUM_FRAMES`).
- **Labs before -> after (mass):** swr1-rs2 OFF 6 -> 0 (print 1454 -> SE 15 1486, ROM 1486), rs2 ON 7 -> 1 (2336), rs3 OFF 12 -> 0 (1483), rs3 ON 19 -> 17 (2338 exact; the rest is unrelated), asr1-sub-ai-switch-on 17 -> 5. asr1 / ais2 / ais5 labs unchanged. Pinned by `tests/swr1ReturnMonTyping.test.ts` (first SE 15 of each lab on the ROM row).
- **Corpora (T2, T2X, T2Y, T2Z, T2W, T2V check; `.integration/evidence/swr1/`, rescoreAll.sh on / off split):** all 12 scoreboard.json byte-identical base vs after, 0 missing / 0 extra, same aligned seeds: no corpus moves (the corpus recalls are the long-text variants; the gain is lab-only). Scored on the floor-0 tree before the Pursuit branch was restored to its floor; that final edit only touches the Pursuit recall, which the lab pins (psw1 / psw2) cover, and was not re-scored.
- **Census 0..199** (`lsd194Census.sh` `f127d1973:{on,off}` vs `HEAD:{on,off}`): eventsDigest + error identical 200 / 200 in both scenes, type-sequence changes 0.
- **Tests:** all 230 files importing `battleResolutionPresentation` green; `randomRoundSoak*` / `lbrd` / ais2 / ais3 / ais5 / hse2 / snd1 / aud248 / aud252 / sa125 / sag130 / iu120RowsMirror / asr1 green. Re-pins in `tests/randomRoundSoak.test.ts`: seed 1 "(c) full" frames 41705 -> 41704 (one row off a short recall text, same battle 2 / depth 1 / turn 23 / roundLost); the ISSUES #89 Baton Pass seed 14 no longer commits Baton Pass (0 commits), re-scanned seeds 0..39: candidates 16, 34, 37, pin 14 -> 16 (first commit 77794, halt 77833, 2,167 frames inside the budget). `iu120Rows.ts` has no recall table. typecheck 0, `test:gate` 361 files / 2,851 tests, build green.

**Left.**
1. The player-side switch-out behind its own Substitute (the 42-row swap, `battle_controller_player.c` DoSwitchOut) is unmeasured: no lab built in the cap.
2. (a)'s two windows need the replay press-phase fix (do-not-edit tool), not an engine term.
3. The ON recall's remaining lab mass (rs3 ON 17) is the post-recall send-in rows, not the recall print.

PAPERCUT: `pkill -f vitest...` from the harness shell matches the shell's own command line and kills the session (and a pattern like that can hit sibling workers' runs); use the pid list from `pgrep`.

## rmp1: rampage bodies join the shape-A lead class (S11, ISSUES #219)

Base `593ef4436` (pdc1). Commit `9cfa8ca35`. Evidence (git-ignored): `.integration/evidence/rmp1/` (`lab-rcp-{base,x1,x2,x3}` rcp2t ON labs, `<corpus>-after` rescores, `cen/` census). Labs: `tools/battle-lab/rmp1-{pdp-dr,pdp-dr-slow,thp-dr,oup-dr,pdp-ro}-{on,off}.json` (player-side rampage then foe Dragon Rage / Rollout; `tools/integration/rmp1/makeLabs.py`, adapted from pdc1's).

**Cause (the pdc1 "Left" item 1).** The ROM runs `confuseifrepeatingattackends`, `goto`, `jumpifstatus2` (3 script rows) before `attackanimation` on a rampage; the engine's Thrash / Petal Dance / Outrage bodies were leadless, so the hit SE anchor (hit start + scene lag) hid part of it and the hit-animation / hp bar started 7 .. 11 rows before the ROM's on the foe side and the player side alike. Not a hit-tail constant: the missing term is the body lead.

**Landed (presentation only; census eventsDigest identical).** Moves 37 / 80 / 200 join `BODY_LEAD_RULE` "shape-a" (`RMP1_SHAPE_A_MOVE_IDS`): the kernel instruction-count lead (8 rows on the first turn, 7 on a locked continuation turn) plus the `6 - pre - post` hit tail. First hit SE 139 / 123 / 141 / 13, hit-animation and bar start are exact on every lab, foe and player, both turns (pdc1-{pd-ro,pd-dr,th-ro,ou-ro} and rmp1-*; the controls dr-ro, pdfirst-dr, pd-dr and the ordinary hit are unchanged). `THRASH_CONFUSES_OWN_HIT_EXTRA_ROWS` 7 -> -2: its 7 compensated the missing lead; after it SE 176 residual is 0 after the bar's own excess on all three `rcp2t-{thrash,outrage,petaldance}-m-player-on` (damage mismatch: `--match-damage` gives NOSEED on these, so later rows carry the cumulative bar excess).

**Numbers.**
- rcp2t ON labs (24, SUMMARY mass base -> after; the foe-side `*-opponent` labs misalign by damage / confusion rows and are not comparable): player side thrash-m 431 -> 32, outrage-m 300 -> 63, petaldance-m 374 -> 53, thrash-q 357 -> 33, outrage-q 337 -> 61, petaldance-q 382 -> 54, thrash-f / outrage-f / petaldance-f 346 / 280 / 332 -> 0, thrash-s / petaldance-s 331 / 318 -> 15 / 14, outrage-s 280 -> 0; foe side `*-q-opponent` 142 / 756 / 311 -> 112 / 733 / 285, `*-s-opponent` 1935 / 600 / 430 -> 503 / 478 / 37.
- Corpora (base = pdc1's `<corpus>-after`, the HEAD src: its last src commit 6571b903e precedes the pdc1 rescores' end; after = `rmp1/<corpus>-after`), ON exact / offset / mass, 0 missing / 0 extra everywhere, aligned seeds 25 / 24 (T2) and 12 / 12 (T2X, T2Y, T2Z, T2W, T2V): T2 4635 / 1242 / 1827 identical, T2X 1980 / 711 / 1397 identical, T2Y 2057 / 517 / 904 identical, **T2Z 2322 / 696 / 1467 -> 2333 / 685 / 1431**, T2W 2920 / 1272 / 2594 identical, **T2V (held out, check only) 1861 / 943 / 4601 -> 1862 / 942 / 4129**. Every OFF scoreboard identical (T2V OFF 1678).
- Census 0..199: eventsDigest identical 200 / 200 in both scenes; Scene ON 12 battles change commands (presentation), Scene OFF 0.

**Checks.** 110 importer / iu120Rows / soak / lbrd / pau1 / lkc1 / sa125 / sag130 test files green; two pins re-pinned after reading Received: `liveRandom2R1MoveAdapters` Thrash (first-turn body 117 rows = lead 8, locked continuation 116 = lead 7) and `livePrep11MoveAdapters` Petal Dance (258 / 257), both the ROM hit-start rows above; `tests/rmp1RampageLeadClass.test.ts` pins the class; `iu120Rows.ts` mirror (SHAPE_A ids + leads 8). `npm run typecheck` 0, `npm run test:gate` 361 files / 2,851 tests green, `npm run build` green (full `npm test` not run, lane rule). No animation script / `moveAnimSounds.ts` touched.

**Left (not landed).**
1. t2v1 "(5) Next" item 5, Rollout / Ice Ball body constants: no lab-supported residual found. pdfirst-ro / pdc1-dr-ro show the Rollout body exact on the first and continuation turns (SE 175 spacing 3 and 2 both +0); the `lkc1-{rollout,iceball}-*` labs did not damage-match (NOSEED, ROM 138 / ENG 32 se), so they cannot fit a constant. The T2V +3 is likely a lead issue; it needs damage-matched Rollout / Ice Ball labs on both sides.
2. The foe-side rcp2t `*-opponent` labs are not damage-matched, so the confusion-turn (SE 176 +4 on `thrash-q-opponent`) residual is unverified against a matched capture.
3. Scene OFF rmp1 labs were not run against the ROM (OFF scoreboards and census OFF are identical, so no OFF change is expected).

PAPERCUT: `labCompare.sh --reuse-rom` found no capture for the `rcp2t-*` and `lkc1-*` labs (no earlier run kept them), so a 24-lab rerun is a ~13 min ROM probe; `--rom-from` a previous run dir is the way to compare two engine states.

## eqk2 (Earthquake -5 / -4 windows left by eqk1; ISSUES #219, Scene ON)

Tested code: commit d5646a6d1, tree 252ba99e3 (three eqk2 commits on worker/integration-20261128-161440, base d2d5b49ac). Gate: `npm run typecheck`, `npm run build`, `npm run test:gate` (361 files / 2851 tests) green; 23 importer files that name Earthquake / sleep / confusion / semi-invulnerable pins + eqk1HitAllTail + lbrd + mvs1CalledMoveSounds (304 tests) and all `randomRoundSoak*` (120 tests) green with no re-pin. No move script / moveAnimSounds / iu120Rows table touched (no `battleSoundTable --check`, no mirror run needed). Census seeds 0..199, both scenes: eventsDigest + error identical 200/200 (ON 63790 commands, OFF 62418; arms in `.integration/evidence/eqk2/census/`).

What landed (all in `usedMoveBodySoundLeadOf`, the eqk1 `laterActionAfterUnprintedBody` gate; Scene OFF returns 0 before it, so OFF is untouched by construction and by the census):
1. Head shapes confused-pass (`STRINGID_PKMNISCONFUSED`) and asleep (`STRINGID_PKMNFASTASLEEP`) join the wake-up / in-love / charge heads (45ab65559). Labs `eqk2-slp-s1/s3/s4` mass 5 -> 1 each, `eqk2-conf-s11` 6 -> 2.
2. Confusion self-hit head (`STRINGID_ITHURTCONFUSION`) is no longer excluded when the later body is long (L >= 10, Earthquake 11 / 12) (5665c3bc6). Labs `eqk2-conf-s1/s8` 5 -> 1. Short bodies stay excluded: opening it for L 5 Shadow Ball regressed T2W s3762 +12 (the eqk1 Struggle / Truant / confusion-hit regression class).
3. A long body (L >= 10) after a Dig / Fly / Dive / Bounce strike that opens a continuation segment (segmentIndex >= 1) takes the clock (d5646a6d1). Labs `eqk2-dig-s1/s2` 6 -> 2. Gate must be L >= 10: with it open to every body, L 5 / 8 followers regressed T2 s2230 / s3738 / s1415 and T2X s4037 (+4 .. +8 each).
Labs are `tools/integration/eqk2Labs.py` (`python3 tools/integration/eqk2Labs.py conf,slp,dig <seed-lo> <seed-hi>`); all use `--match-damage`. Conf seeds 2-7, 9, 10, 12 and slp s2 were dropped: their ROM damage is not reproducible by any engine seed 0..63 (not timing evidence).

Corpora, Scene ON, mass before -> after (exact / missing / extra unchanged; 0 missing / 0 extra; aligned seeds unchanged, 25 / 12 / 12 / 12 / 12 / 12): T2 1809 -> 1773 (exact 4635 -> 4653), T2X 1355 -> 1351, T2Y 904 -> 904, T2Z 1449 -> 1445, T2W 2423 -> 2415 (exact 2929 -> 2930), T2V (check) 3005 -> 2992 (s7770 +2, inside D4 noise). Windows moved: T2X s4827 d1 (-5 -> -1), T2W s627 d9 (21 -> 17 mass), T2W s2324 d17, T2Z s7552 d37 / d39 (-4 each). T2 s499 / s648 / s830 / s1415 / s7295 also improve (shape 1). The corpora were scored per intermediate gate (v1 = commit 1, v4, v5 = HEAD); the per-seed diff lists are in `.integration/evidence/eqk2/sb-*.txt`.

Scene OFF corpora were not rescored (gate is unreachable in OFF: `sceneOffOf` returns 0 first; census OFF identical).

Left:
- T2Z s3815 d17 and s6454 d1 / d5: no seed mass change after the three gates, so their head shape is none of the above (not probed to a lab in this step). They stay unlanded; probe rows for the other windows are in `.integration/evidence/eqk2/an-*/p/on/`.
- Every landed lab keeps a -1 on the Earthquake SE (and a -1 on one print); not attributed in this step.
- Shape d (a wake-up whose failed move printed an earlier USEDMOVE without a body) was not built as a lab and is not gated.

PAPERCUT: `labCompare.sh` run in the foreground with 8 labs x 4 code states exceeded the 600 s tool limit and was moved to the background; a polling `until pgrep -f labCompare.sh` loop then matched itself and never ended, ~15 minutes lost.
PAPERCUT: `--match-damage` finds no ENGINE_RNG_SEED for most multi-hit confusion labs (damage rolls of three Lv100 Earthquakes), so about half of each lab seed range is unusable, ~10 minutes lost.

## t2u1 (side lane, measurement only): sixth held-out corpus T2U, 12 fresh seeds per scene, fold-b `2a0455542` scored on all seven corpora; nothing landed

Base `2a0455542` (fold-b: master + rmp1, not yet on master). T2V (t2v1) is being tuned on, so T2U is the next fresh held-out corpus. **No `src/` or `tests/` change** (`git diff 2a0455542 -- src tests` empty; no test:gate / build / census / lab was run: nothing in the engine moves, so none was needed). Evidence (git-ignored): the corpus is in the MAIN checkout, `workspace/.integration/evidence/t2u1/corpus/` (ROM captures, `on.seeds` / `off.seeds`, `rejected/` empty), so the next run finds it; rescores, `<c>-{on,off}-scoreboard.{txt,json}`, `an-<c>/` (t2k4 chains), `classes-<c>.txt`, `detail-/permove-/repeats-<c>-{on,off}.txt`, `bigwin-<c>.txt`, `big3-<c>.txt` and the probes (`an-t2u/p/{on,off}/`, `an-t2v/p/off/`) are in this worktree's `.integration/evidence/t2u1/`. Tools (committed): `tools/integration/t2u1/` = the t2v1 scripts renamed (`drawSeeds.py`, `candidates.txt`, `runq.sh`, `on.seeds`, `off.seeds`, `score.sh NAME on|off` for NAME in t2 / t2x / t2y / t2z / t2w / t2v / t2u, `an.sh NAME SEEDS_DIR`, `d4share.py`) plus `cross.py EVIDENCE_DIR [MIN_CORPORA]` (the |step| >= 3 windows of every `big3-<c>.txt` grouped by (scene, cause) across corpora: the "shared mechanism" list below). Re-score any later engine with `tools/audio/rescoreAll.sh OUT /srv/pokebench/pokeemerald-factory-core/workspace/.integration/evidence/t2u1/corpus`.

**Method.** Draw: `random.Random(20261203)` over 1..9999, skipping Brain seeds (`seed % 49` in {26, 33}), every T2 / T2X / T2Y / T2Z / T2W (incl. spare 7441) / T2V seed and duplicates (`drawSeeds.py 60` -> `candidates.txt`, draw order: 2058 733 2865 5084 4441 5069 1403 8905 5959 2142 1532 8788 ...). Capture exactly as t2v1 (`runq.sh`: `romDriveSeed.sh` chain kept only if stop = outcome, all states matched, no divergence, frozen timeline = drive; then the `aud248RunSeed.sh` sound pass, 500-frame tail). The 12 first candidates aligned in both scenes, no reject, no stall: **`2058 733 2865 5084 4441 5069 1403 8905 5959 2142 1532 8788`** (ON and OFF alike). Capture cost this time: about 1-3.5 min per ON seed and 1-2 min per OFF seed (one ON and one OFF queue in parallel, 25 min for the corpus); a seven-corpus rescore about 14 min (two parallel streams), the seven t2k4 chains about 9 min. Score: `score.sh` (rescoreAll with `RESCORE_SCENES` split) on all seven corpora with the same engine, `an.sh` per corpus, t2k10 `classes.py`, t2k11 `detail.py` / `permove.py` / `repeats.py`, t2k12 `bigwin.py`, t2k14 `big3.py`, `d4share.py`, `cross.py`, `t2k4/probe.sh` for the ROM rows.

**(1) Totals, seven corpora, same engine `2a0455542` (exact / offset / missing / extra / mass).**

| corpus | scene | exact | offset | missing | extra | mass | matched rows | mass / matched |
|---|---|---|---|---|---|---|---|---|
| T2 (25 / 24 seeds) | ON | 4,635 | 1,242 | 0 | 0 | 1,809 | 5,877 | 0.31 |
| T2 | OFF | 956 | 177 | 0 | 0 | 298 | 1,133 | 0.26 |
| T2X (12) | ON | 2,001 | 690 | 0 | 0 | 1,355 | 2,691 | 0.50 |
| T2X | OFF | 385 | 121 | 0 | 0 | 308 | 506 | 0.61 |
| T2Y (12) | ON | 2,057 | 517 | 0 | 0 | 904 | 2,574 | 0.35 |
| T2Y | OFF | 383 | 79 | 0 | 0 | 177 | 462 | 0.38 |
| T2Z (12) | ON | 2,342 | 676 | 0 | 0 | 1,413 | 3,018 | 0.47 |
| T2Z | OFF | 462 | 90 | 0 | 0 | 218 | 552 | 0.39 |
| T2W (12) | ON | 2,929 | 1,263 | 0 | 0 | 2,423 | 4,192 | 0.58 |
| T2W | OFF | 511 | 118 | 0 | 0 | 220 | 629 | 0.35 |
| T2V (12) | ON | 1,871 | 933 | 0 | 0 | 2,533 | 2,804 | 0.90 |
| T2V | OFF | 430 | 112 | 0 | 0 | 1,107 | 542 | 2.04 |
| **T2U (12)** | **ON** | **1,354** | **482** | **0** | **0** | **1,548** | **1,836** | **0.84** |
| **T2U** | **OFF** | **341** | **82** | **0** | **0** | **352** | **423** | **0.83** |

(Against t2v1's table: T2V ON 5,085 -> 2,533 and OFF 1,875 -> 1,107 (asr1 / wsh4 / dre1 / cvt1 / pdc1 / rmp1 landed; the 3 missing SE 125 rows are gone), T2W ON 2,717 -> 2,423, T2Z ON 1,743 -> 1,413, T2Y ON 1,156 -> 904, T2X ON 1,461 -> 1,355, T2 ON 1,875 -> 1,809. Missing / extra are 0 in all fourteen scored cells.)

T2U is the first fresh corpus in the band of the tuned ones: ON 1,548 (0.84 / matched row, a little worse than T2W / T2X, much better than T2V on the day of t2v1), OFF 352 (0.83, worse than the tuned OFF corpora 0.26 - 0.61 but half of it is two windows). Concentration (decisions with >= 25 mass, `bigwin-t2u.txt`): ON s2058 368 (Leech Seed d1 / d2, Rock Blast d9), s8905 229 (one decision, d19), s733 123, s5069 116, s2865 100, s8788 71; OFF s1532 73, s8905 50, s5084 33, s5069 29. No event-parity gap.

**D4 share (|step| <= 2, `d4share.py`; mass).**

| corpus | ON | OFF |
|---|---|---|
| T2 | 82% (1,477) | 65% (193) |
| T2X | 57% (771) | 36% (111) |
| T2Y | 65% (588) | 49% (87) |
| T2Z | 59% (836) | 48% (105) |
| T2W | 67% (1,614) | 52% (114) |
| T2V | 41% (1,048) | 8% (91) |
| **T2U** | **39% (599)** | **16% (57)** |

T2U: ON |step| 3-5 202 and above 5 747, OFF 64 and 231; the D4 part (599 ON, 57 OFF) is the usual size, the rest is a handful of large windows (s2058 d1 -9 x 21 rows, s8905 d19 -12 x 23 rows, s5069 d10, OFF s8905 d11 -50), not a spread. D4 is still not the lever.

**(2) Class table (t2k10; own window mass; T2U ON / OFF windows and clean-start in `classes-t2u.txt`).**

| class | T2U ON | T2V ON | T2W ON | T2Z ON | T2Y ON | T2X ON | T2 ON | T2U OFF | T2V OFF |
|---|---|---|---|---|---|---|---|---|---|
| 07a move body first row | 921 | 1,618 | 994 | 566 | 404 | 609 | 795 | 0 | 0 |
| 01b send-in / recall / party summary | 146 | 81 | 62 | 176 | 136 | 83 | 75 | 101 | 202 |
| 05 end-of-turn tick / status animation | 138 | 243 | 33 | 160 | 93 | 218 | 118 | 0 | 0 |
| 03 hit SE 12 / 13 / 14 | 134 | 133 | 584 | 117 | 100 | 94 | 255 | 104 | 787 |
| 02 held-item / berry chain | 80 | 180 | 155 | 165 | 50 | 85 | 275 | 0 | 0 |
| 01a faint chain | 64 | 32 | 52 | 95 | 60 | 20 | 46 | 89 | 22 |
| 06 two-turn charge / second turn | 39 | 92 | 245 | 34 | 16 | 42 | 59 | 0 | 0 |
| 07b status-application body | 10 | 85 | 261 | 28 | 3 | 90 | 71 | 0 | 0 |
| 08 stat SE 239 / 245 | 8 | 29 | 21 | 43 | 34 | 86 | 25 | 53 | 83 |
| 09 SE 90 / hp command | 5 | 17 | 15 | 26 | 2 | 28 | 15 | 2 | 8 |
| 04 Focus Punch / 10 other bgm | 0 | 0 | 1 | 3 | 4 | 0 | 73 | 3 | 1 |
| TOTAL | 1,548 | 2,533 | 2,423 | 1,413 | 904 | 1,355 | 1,809 | 352 | 1,107 |

T2U ON class 07a is 60% of the mass (921) but three windows are 565 of it (Leech Seed -9 x 21 rows 231, Spider Web +3 then Rock Slide -12 x 23 rows 228 incl. the +3 window's tail, Overheat -10 x 5 rows 106 with its tail); clean-start 314 of 921. Class 05 is one window (s2058 d2 `gen:180` -10 x 10 rows, 100 of 138). OFF has no class-07a / 05 mass: its 352 is class 01 (190), 03 (104), 08 (53; one window, s8905 d11 `stat:239` -50). T2V OFF 787 of its 1,107 is still class 03: s192 d13's Wish chain (`ctl-hit` -41 x 3 rows, -5 / +3 windows; the OFF half of t2v1 Next 1 that wsh4 did not move).

**|step| >= 3 windows by cause (T2U; `bigwin-t2u.txt` / `big3-t2u.txt`; engine - ROM, negative = engine early; mass in rows; probes below).**

ON:
- **s2058 d1, 233: Leech Seed (foe, after a hit) -9 x 21 rows** (`body:LEECH_SEED`, SE 169 x3 / SE 167 x9, ROM-vs-engine -11 each, prev -2). **s2058 d2, 100: the end-turn Leech Seed drain `gen:180` -10 x 10 rows** (SE 180 / SE 142 x 7 / SE 179, prev=Confuse Ray + a cure berry, which are exact). Same seed, two different Leech Seed mechanisms, both about 10 early.
- **s8905 d19, 228 + 207 tail: Mean Look / "SPIDER_WEB" (move 169, player) SE 129 x 6 / SE 130 +3 x 7 rows, then the foe's Rock Slide -12 relative (-9 absolute) x 23 rows** (SE 131 x 20 at spacing 4 are 9 rows early; SE 14 and the Sandstorm tick SE 219 later in the decision stay -9).
- **s5069 d10, 116: Overheat's White Herb restore after the target's faint -10 x 5 rows** (`gen:152` HELD_ITEM_EFFECT, SE 152 x 3 / SE 228, the first rows of the same Overheat are exact; faint SE 16 is -4); OFF `party-summary` +10 (18) and `stat:245` -3.
- **s2058 d9, 35: Rock Blast -3 x 9 rows** (one corpus; T2 / T2Z Rock Blast has no window). s2865 d8 SKILL_SWAP +4 / BIND -10 (48), s2865 d11 DIG -5 (25), s2865 d2 `gen:148` -3 x 6 (18), s8788 d0 CROSS_CHOP -12 x 3 after Overheat (27), s1532 d2 FLAMETHROWER +4 (26), s2142 d4 THUNDERBOLT +4 x 5 (20), s733 d24 `gen:152` +4 x 5 (20).
- **s733 d5 / d13, Baton Pass: BATON_PASS +4 x 1 row, then the replacement's SE 15 switch-in -12 / -11 x 2 rows (20 + 18 with tails).** Shared (below).
- **s5084 d0, 33 ON + 33 OFF: party summary +11 x 3 rows after a faint** (Rough Skin recoil between the faint and the exp / party summary). **s5959 d1, 23 ON + 21 OFF: party summary -7 after a `party-sendout` cry.** Shared (below).
- **s1532 d12 (double faint): `cry@faint` -6 / +5 ON (37), -6 / -15 OFF (54)**: signed, within the shared `cry@faint` spread.

OFF (352): s1532 d12 cry@faint 54, **s8905 d11 `stat:239` -50 x 1 row (a stat-raise berry after a Sandstorm tick)**, s5084 d0 party summary +11 (33), s5959 d1 party summary -7 (21), s8905 d11 / d14 / d16 hit SE 13 +4 (16 total), s5069 d10 party summary +10 (18) and `stat:245` -3, s2058 d9 hit SE 14 -3, s1532 d2 `ctl-hit:12` -19 (19), s4441 d2 `ctl-hit:13` -14.

**(3) Missing / extra.** None in any of the 14 cells.

**Probes (ROM `script` rows vs engine cmdtrace, `tools/integration/t2k4/probe.sh`; frames from the segment's commit; `an-t2u/p/{on,off}/`, T2V OFF in `an-t2v/p/off/`).**
- **s733 d5 ON (Baton Pass).** ROM `EffectBatonPass+0x2 ex2` 170, SE 224 (SE_M_BATON_PASS) at 208, `+0x30 ex2` 270, SE 15 (the replacement's ball open) at 326. Engine: move-animation command 198 (ROM `+0x2 ex0` 198: same instant), SE 224 at 212 (**+4**), switch-in command 301, SE 15 at 318 (**-8** absolute, i.e. -12 against the +4). So the body SE is 4 late and the recall-to-send-in wait is 12 short.
- **s5084 d0 ON (Rough Skin after a faint).** ROM `RoughSkinActivates+0x10 ex0` 462 -> `MoveEnd+0x6` 528 -> `GiveExp` 533 -> `HandleFaintedMon` 539 -> `FaintedMonSendOutNew+0x2 ex2` 550 with SE 114 (ball tray) at 550. Engine: party-summary command at 537 (lead 24, min 124), SE 114 at 561 (**+11**), later SE 15 at 711 vs ROM 700 (+11). The summary's 24-row lead is the plain faint chain's; with a Rough Skin recoil in front the ROM's gap from the recoil's last row to SE 114 is 13 rows shorter.
- **s5959 d1 ON (second party summary after a send-in).** ROM `FaintedMonTryChoose+0x6 ex2` 231, SE 114 at 239 (+8); engine: party-summary command at 232 with `lead=0`, SE 114 at 232 (**-7**), SE 15 (the next send-in) at 385 vs ROM 393 (-8). The first summary of the same decision (SE 15 at 146 exact) is right.
- **s2058 d1 ON (Leech Seed after a hit).** ROM `EffectLeechSeed+0x0` 770, `+0x2 ex2` 772, SE 169 x3 at 845 / 855 / 865, SE 167 x9 from 879. Engine: message 762 (= ROM `MoveEnd+0x0`), move-animation command 791 (`bodyLead=36`, the lse2 Leech Seed lead), SE 169 at 834 / 844 / 854 and SE 167 from 868 (**-11 each**).
- **s2058 d2 ON (end-turn Leech Seed drain).** ROM `MoveEnd+0x0` 1058, `LeechSeedTurnDrain+0x0` 1067, SE 180 at 1095, SE 142 x 7 from 1113, SE 179 at 1208. Engine: general-animation LEECH_SEED_DRAIN command 1049 (**9 before** the ROM's `MoveEnd`), SE 180 at 1085 (**-10**), SE 142 from 1103, SE 179 at 1198 (-10). The Confuse Ray (SE 196 x 13, SE 130, SE 176 x 6) and the Persim-type cure berry (SE 152 x 3, SE 228, SE 102) before it are exact on every row.
- **s8905 d19 ON (Mean Look, then the foe's Rock Slide).** ROM: Mean Look SE 129 x 6 at 78 / 87 / .. / 127 and SE 130 at 160; engine 81 / 90 / .. / 130 and 163 (**+3** each). `MoveEnd+0x0` 345, `EffectFlinchHit+0x0` 353, `HitFromAtkString+0x1 ex2` 359, SE 131 x 20 from 403 at spacing 4; engine move-animation command 379 (`bodyLead=5`), SE 131 from 394 (**-9** absolute), SE 14 at 527 vs 536 (-9), Sandstorm SE 219 at 831 vs 840 (-9). The engine's body SE age from the script's animation command (35) is 9 less than the ROM's (44).
- **s5069 d10 ON (Overheat, faint, White Herb).** ROM Overheat SE 171 / 145 / 147 x 4 / 14 exact; `SAtkDown2+0xa ex1` 433, SE 245 437 (engine 435); faint SE 16 at 693 (engine 689); `FaintTarget+0xc ex0` 747, `MoveEnd+0x0` 748, `WhiteHerbRet+0x0` 752, SE 152 at 764 / 796 / 828, SE 228 at 860. Engine: HELD_ITEM_EFFECT command 730 (22 before `WhiteHerbRet+0x0`), SE 152 at 750 / 782 / 814 (**-14**), SE 228 at 846 (-14).
- **s8905 d11 OFF (a stat-raise berry after a Sandstorm tick).** ROM: tick hp 662, `DamagingWeatherContinuesEnd+0x0` 673, **`BerryStatRaiseEnd2+0x0` 677, `Pausex20` 678 .. 711**, `BerryStatRaiseDoStatUp+0x0` 712, `StatUp+0x7 ex1` 715, SE 239 at 719. Engine: hp 649, stat command 663 (6 > 7), stats-change 665, SE 239 at 669 (**-50**): the engine has no 33-row `Pausex20` between the tick and the berry's raise.
- **T2V s7770 d59 OFF (same shape, `an-t2v/p/off/7770-d59.cmp.txt`).** ROM: Sitrus-type heal hp 548, `MoveEnd+0x6` 549, `BerryStatRaiseEnd2+0x0` 555, `Pausex20` 556 .. 589, `StatUp+0x7 ex2` 593, SE 239 at 597; engine: hp 516, stat 524, stats-change 526, SE 239 at 530 (**-67**, the t2v1 `stat:239` -43 window plus the carry). The ROM's stat-raise berry waits a `Pausex20` after the preceding HP row; the engine plays it 6 - 14 rows after the bar.

**(4) Shared mechanisms (two or more corpora; `cross.py .integration/evidence/t2u1 2`; tails inflate the totals, so mass is own).**
- (a) **Baton Pass**: body SE **+4** in seven windows (T2U s733 d5 / d13, T2V s7770 d59, T2X s4774 d11 / s4037 d21 / s7778 d10: always exactly +4) and the replacement's switch-in SE 15 **-9 .. -12** after it in six windows (T2U x2, T2V, T2W s5281 d41, T2X s4774; own 74, with a 293 / 307 tail in T2V s7770 d59 behind the first window: the following BODY_SLAM -13 x 9 rows, 180, is that carry).
- (b) **Party summary (`ctl-chain:114@party-summary`) after a `cry@party-sendout`**: -7 / -6 in ten windows, both scenes (T2U s5959 d1 -7, T2V s9995 d1 -7, T2Y s4392 d9 -6 and s6449 d1 -6, T2Z s235 d5 -6; each ON and OFF): the second summary's SE 114 comes with `lead=0` and the ROM has 6 - 8 rows. And after a faint (`prevc=16@faint`) the summary is signed: +11 (T2U s5084, Rough Skin), +10 / +8 (T2U / T2V OFF), -6 .. -16 (T2V s192, T2X s7778, T2Y s3887, T2Z s1877 / s6395), not one constant.
- (c) **Scene OFF stat-raise berry after an HP row**: `stat:239` -50 (T2U s8905 d11) and -43 / -67 (T2V s7770 d59); the other five OFF `stat:239` windows are -9 .. +5 (T2 / T2Z / T2W) and are not this shape.
- (d) **Spider Web / Mean Look body +3 x 7 rows** (T2U s8905 d19, T2V s3871 d1; own 21 each; clean).
- (e) **`cry@faint`** (22 ON / 17 OFF windows in six / seven corpora, steps -18 .. +10, mode +5 x 7 ON): signed, mostly D4-sized, not a constant. **Dig body** (14 windows, six corpora, -10 .. +17) and **`gen:152` held-item chain** (13 windows, six corpora, -8 .. +7) are signed and not a constant either. **`gen:148` poison / burn tick** -9 / -6 x 3 / -3 (T2U s2865 d2, T2V s5090, T2X, T2Z; 228 own with tails) is the t2v1 item 7 shape and is still small and repeated.

**(5) Next (ranked; shared mechanisms first; expected deltas are ON unless stated).**

1. **Baton Pass: the body SE +4 and the replacement's send-in SE 15 -12 (seven + six windows, T2U / T2V / T2W / T2X).** Probe rows above (s733 d5: ROM SE 224 at 208, engine 212; ROM SE 15 at 326, engine 318). Both are constants over seven decisions, so a rule, not phase. Suspected sites: (i) the Baton Pass body's SE age: move 226 is in none of the lead tables in `src/engine/battleResolutionPresentation.ts` (`LEAD3_*` :3241-3243, `LEAD4_S_LEAD_MOVE_IDS` :3254, `LSE2_BODY_LEAD_MOVE_IDS` :3248) and appears only as `[226, 3]` in `LIVE_MOVE_POST_ROW_SIDES` (`battleResolutionPresentationRender.ts:1568`), so it takes a default body clock 4 rows late (animation: `src/animation/batonPass.ts`); (ii) the send-in wait after the forced `returntoball BS_ATTACKER` removal: `batonPassRemoval` / `FORCED_RETURN_TO_BALL_SEND_IN_GAP_FRAMES` (6) / `SCENE_OFF_BATON_PASS_RETURN_TO_BALL_PRINT_GAP_FRAMES` (5) at `battleResolutionPresentation.ts:4692 / 4702 / 8338-8352` (the Scene ON path is 12 rows short once item (i) is fixed). Expected delta: ON -400 (T2V -300: the window plus the BODY_SLAM -13 carry, T2U -70, T2X -35, T2W -14), no OFF. Confirm with a Scene ON Baton Pass lab (`overrides.parties`) before landing.
2. **Scene OFF: the end-turn stat-raise berry has no `Pausex20` (`BerryStatRaiseEnd2`): `stat:239` -50 / -67 after an HP row** (T2U s8905 d11, T2V s7770 d59; Scene ON is exact on the same decisions: s8905 d11 ON mass 1). ROM: HP row -> `BerryStatRaiseEnd2+0x0` +~6 -> `Pausex20` 33 rows -> `DoStatUp` -> SE 239 at +7. Suspected site: the Scene OFF presentation of a held-item stat raise in `battleResolutionPresentation.ts` (the `stat` + `stats-change` pair that follows the `hp` command, `min=76`): add the berry's pause before the raise. Expected delta: OFF -120 .. -135 (T2U 50 -> 0, T2V 67 -> 0 incl. carry), no ON.
3. **Party summary after a `party-sendout` cry: lead 0 where the ROM has 6 - 8 rows** (ten windows, five seeds, T2U / T2V / T2Y / T2Z, both scenes; s5959 d1 above). Suspected site: the `party-summary` command's `leadFrames` for the second summary of a segment (after the first `party-sendout` / `switch-in` pair) in `battleResolutionPresentation.ts` (the summary built after `FaintedMonTryChoose`; it carries `lead=24` after a faint and `lead=0` here). Expected delta: ON -110 and OFF -100 (own + tails over the five seeds). The signed after-faint summary windows are not part of this item.
4. **Scene ON: Leech Seed body after a hit and the end-turn drain after a Leech Seed move, both about 10 early (T2U s2058 d1 233, d2 100; one seed).** d1: SE 169 / SE 167 -11 from the lse2 lead (`LSE2_BODY_LEAD_MOVE_IDS`, Leech Seed lead 36, sound clock calibrated on lead 7: `lse2BodySoundAgeShift`) in a segment that starts from a hit SE 12; d2: the LEECH_SEED_DRAIN general-animation command starts 9 before the ROM's `MoveEnd`: `LEECH_SEED_DRAIN_IDLE_CONTROLLER_EARLY_ROWS` (9, `battleResolutionPresentation.ts:4195`, applied at :4400-4405) is meant for an idle controller, and here the drain follows a Leech Seed *move* turn (the previous action was Confuse Ray + a berry). Confirm on one lab each (the foe's Leech Seed after a hit; Leech Seed move then the same-turn drain) before changing either. Expected delta: -330 (one seed, so lower priority than 1 - 3 although the largest window).
5. **Mean Look body +3 (shared, T2U + T2V) and the foe's Rock Slide after it -9 (T2U s8905 d19, 435).** Mean Look: the body SE age (move 169 = `SPIDER_WEB` in the scoreboard's tag, SE 129 x 6 / SE 130) 3 rows late: the same per-move clock as item 1 (i). Rock Slide: the engine's body SE age after the script's animation command is 35, the ROM's 44 (`EffectFlinchHit` shape, 20 SE 131 at spacing 4); T2Z has Rock Slide -1, T2W s3762 -7 (carried), T2V s2746 +20 (carried): one clean window, so a ROM lab with a foe Rock Slide after a status move is needed before any rule. Expected delta: -45 for Mean Look, -400 for Rock Slide if the lab confirms.
6. **Rough Skin after a faint: the party summary lead is 13 rows too long (s5084 d0, +11, both scenes, 66).** Site: the summary's lead (24 after a plain faint) when a recoil / ability damage chain sits between the faint and `GiveExp`. Expected delta: ON -33 + OFF -33; one seed.
7. **White Herb after a rampage-less Overheat that kills the target: the HELD_ITEM_EFFECT command starts 22 rows before `WhiteHerbRet+0x0` and its SE 152 chain is 14 early (s5069 d10, 116).** Class 02 (`gen:152`) has 13 signed windows in six corpora, so this is probably the item-chain age after a *faint* in the same action; confirm that the 13 windows share that shape before touching `battleResolutionPresentation.ts` / `moveAnimSounds.ts`. Expected delta: -116 (one seed).
8. **Left on T2V: the OFF s192 d13 Wish chain (OFF 719 of the corpus's 1,107; `ctl-hit:13@move-animation` -41 x 3 rows, 135 + tail)** is the OFF half of t2v1 Next 1 that wsh4 did not move; re-probe with `an-t2v` before the next OFF landing. Small per-move windows not re-proposed: BODY_SLAM -13 (T2V s7770 d59, a carry of item 1), SKILL_SWAP +4 (T2U s2865 d8, T2W s2324 d3: two corpora, 24 own, with a BIND -10 / STRUGGLE -11 after it), THUNDERBOLT / FLAMETHROWER +4 x 5 rows after a repeat of the same move (T2U s2142 d4, s1532 d2; T2 / T2W THUNDERBOLT -6 / +3 / +9: mixed).

**Already measured negative, landed, or out of scope (not re-proposed).** D4 / VBlank phase (T2U D4 mass 599 ON, 57 OFF, the usual size); the T2V items the day's landings took (asr1 / wsh4 / dre1 / cvt1 / pdc1 / rmp1); Dream Eater, Wish heal ON, Rollout lock gap (their sections); the `cry@faint` spread, Dig, `gen:152` and `gen:148` signed windows (listed under (4) e).

**Scratch measurement.** None; no `recipe.patch`. Probe artifacts are in `.integration/evidence/t2u1/an-t2u/p/`.

**Verification.** Measurement / tooling-only step (`ANIMATION_VERIFICATION.md` "Evidence, test, or tooling only" with no production module changed): `git diff 2a0455542 -- src tests` empty; no ledger or handoff file edited (PROGRESS.md / ISSUES.md / ROADMAP.md / PAPERCUTS.md / `docs/cax31-session-handoff.md` untouched); no test:gate / build / census / npm test run (the step excludes them: nothing in the engine moved). The numbers are rescores of the committed engine at `2a0455542`; the capture is ROM-only and independent of the engine.

## ofb1 (ts worker, Scene OFF; S11 sound timing, ISSUES #219)

Base `0b159fae3`. Three commits, presentation / sound timing only (no rule / RNG / event-order change; the census eventsDigest is identical in both scenes).

**Landed.**
- `71f3d29d3` (a): `BattleScript_BerryStatRaiseEnd2` waits a 33-row `Pausex20` after a weather tick's bar. `stat` +44 rows (+6 per battler after the holder in the weather loop that has no tick of its own, `weatherTickBefore` replaces the stale `battlerByTurnOrder`) and the print holds +1. ROM labs `ofb1-sw{p,f}-{liechi,salac,petaya}-off`: tick row 756 -> `StatUp+0x7` 803, SE 239 on 807 / 2325.
- `3052a3132` (a): the same Pausex20 after a Shell Bell heal's `datahpupdate` (ROM 497 -> `StatUp+0x7` 542, SE 546 / 550): `stat` +43, print hold +1. Labs `ofb1-sb{p,f}-{liechi,salac,petaya}-off`.
- `65884809a` (b): the Wish CAST turn's `attackanimation` takes Pausex20 (`EffectWish+0x9`, then MoveEnd +0x0 / +0x6 / +0x9) before the end-turn Sandstorm tick: ROM cast print 2142 -> tick print 2207. `sceneOffNoHitPauseFrames` returned null for a MoveEnd receipt followed by a weather tick (msg175 only knew the next "used" print); it now returns receipt - opener + 6 + the tick print's execution = 47 rows. Labs `wsh4-s20-off` / `wsh4-s50-off`: the cast-turn tick is exact (prints mass 155 -> 14 / 15, was 47 rows early); the 12 wsh4 OFF labs are otherwise unchanged. `tests/off148SceneOffPauses.test.ts` pin "Wish: no pause" moved to the 47-row pause (seed 41, ROM wsh4-s20-off 2142 -> 2207).

**Numbers (Scene OFF mass, base -> after; exact / 0 missing / 0 extra everywhere, aligned seeds as base).**

| corpus | base | after |
|---|---|---|
| T2 | 298 | 298 |
| T2X | 308 | 308 |
| T2Y | 177 | 177 |
| T2Z | 218 | 218 |
| T2W | 220 | 220 |
| T2V | 1,107 | 1,017 (berry -43, Wish cast -47) |
| T2U (held out, check only) | 352 | 302 (berry -50) |

Scene ON: all seven corpora identical to base. Census 0..199 (`lsd194Census.sh`, base `0b159fae3` vs HEAD): eventsDigest + error identical 200 / 200 ON and OFF; ON 0 changed commands; OFF seed 26 (berry after the Shell Bell heal: `stat` 2 -> 45, print hold +1) and seeds 41 / 148 (the Wish pause command inserted).

**Left.**
- The Wish HEAL turn's weather tick is still -4 (s20) / -5 (s50) in OFF: not touched (a different chain, `WishComesTrue` -> tick).
- Ganlon / Apicot cannot be labbed: the end-turn reducer barriers `HOLD_EFFECT_DEFENSE_UP` / `SP_DEFENSE_UP` (zero Factory L50 carriers). Their `BerryStatRaiseEnd2` script is the same as Liechi / Salac / Petaya's.
- The ON swp / swf Liechi labs are not exact (mass 25 / 1101); the ON stat-berry chain was not part of this step.
- T2V s7770 d59 keeps a separate 26-row early Shell Bell hp row (a different window).
- The s20 lab's damage differs from the ROM at hit 8 (engine RNG), so rows after it there are not timing evidence.

## btp1 (S11 sound timing, ISSUES #219): Baton Pass (move 226), Scene ON

Two commits, both Scene ON only, both presentation timing (no rule, damage, RNG or event-order change). Labs are ROM probes through `tools/integration/labCompare.sh` (foe labs with `--match-damage`).

1. `a6e97d01f` body SE: `BODY_SOUND_LEAD_ROWS` gains 226 = +4. The ROM `attackanimation` SE 224 lands at command start +10, the engine at +14; the command window already ended on the ROM row, so only the SE clock moved.
2. `feea63e51` foe replacement send-in: after the body, the ROM prints `BattleScript_EffectBatonPass+0x30` (SWITCHINMON) at E + 14, runs the 36-row text, then `switchinanim` plays SE 15 at exec + 18. The engine printed at E + 9 and played SE 15 at command + 17. `BATON_PASS_SCENE_ON_RETURN_TO_BALL_PRINT_GAP_FRAMES` = 10 (was 5, foe only, battler 1 Scene ON) and `BATON_PASS_SWITCH_IN_PRINT_HOLD_FRAMES` = 2 on the foe Baton Pass message. `tests/snd3SweepSounds.test.ts` foe command-order pin re-pinned (`sprite-visibility:5` -> `:10`, `message:13`) naming the ROM labs `s10a-baton-opponent-*` / `prep27-baton-opponent-ninjask-*`. The doc's earlier "-12" was relative to the +4 body; the absolute send-in error was -7/-8.

**Labs (ON), before -> after.** Player-carrier labs mass 4 -> 0. Foe labs (mechanic-opp, s10a-opp x2, prep27-opp x4): exact 0 / off 3 / missing 1 / mass 43 -> exact 2 / off 1 / missing 1 / mass 25; SE 224, the +0x30 print and SE 15 are +0 in all seven. The remaining rows are the post-pass Tackle (SE 13 offset, mv33 "no live body adapter", DAMAGE differs ROM -5 vs ENG -15, no `--match-damage` seed in 0..63), not timing evidence. prep27-repl-sableye 11 -> 0; snd3-batonpass-player 28 -> 24; snd3-batonpass-opp 134 -> 95 (lab artifact: the engine resolves trainerId 110 as "LADY ZOE sent out RATTATA!", the ROM text is 36 rows); species-audit-pgolem 59 -> 56.

**Corpora (mass, ON; all 0 missing / 0 extra; aligned-seed counts unchanged).**

| corpus | base | after |
|---|---|---|
| T2X | 1351 (2001/690) | 1327 (2003/688) |
| T2W | 2415 (2930/1262) | 2401 (2932/1260) |
| T2V | 2520 (1873/931) | 2397 (1876/928) |
| T2U (held-out, check only) | 1548 (1354/482) | 1512 (1358/478) |
| T2, T2Y, T2Z | unchanged | unchanged |

OFF unchanged on all seven. Per-window: T2U s733 res5 224 +4 -> +0 / SE 15 -8 -> -1; s733 res13 and T2V s7770 res59 +4/-7 -> +0/+0; T2X s4774 res11 +3/-8 -> -1/-1; T2W s5281 res41 +2/+0 -> -2/+0. The expected ON gain was ~-400, realised -197: T2V s7770 res59's trailing BODY_SLAM rows carry -13 after the Baton window (not a Baton term).

**Census 0..199.** OFF eventsDigest and commands identical 200/200 vs base 276e6cb7c; ON eventsDigest/errors identical 200/200, 8 battles with changed command timing (the Baton Pass foe battles), no type-sequence change.

**Left.** Residuals T2W -2 / T2X -1 (unattributed); player-side Baton Pass replacement is party-menu driven and not in the presentation chain (snd3-player SE 15 +4 is trace-driven); the T2V BODY_SLAM -13 carry; foe-lab post-pass Tackle damage mismatch; t2u1 Next item 3 (second party summary after a `party-sendout` cry) not started.

## pmc2 (the per-move constants seen in 2+ corpora; ISSUES #219, Scene ON first, OFF checked)

Base = fold-b `e594d3b8b` + eqk2 `24762477c`. Items (0) and (1) were worked from the eqk2 "Left" list and t2v1 "(5) Next" item 7.

**Landed: the poison tick after a Sitrus Berry heal (`gen:148`, T2X s6687 d12 / T2Z s1564 d11, -8 on SE 148 x6 in both tuning corpora).** The tick's print follows `BattleScript_ItemHealHP_RemoveItem` (the berry's script at MoveEnd), not the Leftovers / Shell Bell `_Ret` that etk1 measured, so `endTurnTickAfterHpLeadRows` returned 0 for it: its hp-change label is `..._RemoveItem` and a `set-battler-item` (REMOVEITEM) event sits between the hp bar and the tick. Now the walk skips that event and a `_RemoveItem` heal gives 9 rows (`END_TURN_TICK_AFTER_BERRY_HEAL_ROWS`, the same 9 as `_Ret`).
- ROM labs (`tools/integration/pmc2/makeLabs.py`; the PLAYER holds the Sitrus, since a foe-side `item` override is not honoured; the foe has Toxic / Seismic Toss and its AI order is seed-dependent): `pmc2-psb-s{1,7,11}-on` (ENGINE_RNG_SEED 23 / 5 / 5 from `--match-damage`), SE mass 54 -> 0 each (exact 46 -> 52 of 52 rows, 0 missing / 0 extra). The print is ROM 2251 vs ENG 2242 before, exact after. The other seeds (3, 5, 6, 9, 12) had a different foe-AI order (5 missing / 5 extra, unrelated) and were dropped.
- Tier-1: `tests/pmc2BerryTickLead.test.ts` (the three labs; each case fails with the new line removed).
- Corpora, Scene ON, mass before -> after (exact / offset / missing / extra unchanged, 0 / 0; aligned seeds unchanged, 25 / 12 / 12 / 12 / 12 / 12): T2X 1351 -> 1309, T2Z 1409 -> 1367, T2 1773 -> 1773, T2Y 904 -> 904, T2W 2415 -> 2415, T2V (check only) 2520 -> 2520. The -42 in T2X / T2Z is the six SE 148 rows of s6687 d12 and s1564 d11 (-8 -> about -1; the exact count stays because the remaining rows carry an inherited -1).
- Scene OFF: not rescored (`endTurnChainLeadRows` takes `tickAfterHp` only for Scene ON; census OFF identical).
- Census 0..199, both scenes: eventsDigest + error identical 200 / 200; ON: 4 battles change presentation commands (the berry ticks), type sequences unchanged; OFF: byte-identical.

**Not landed / measured.**
- Dragon Rage: its own hit SE 13 is +2 on the ROM (second Dragon Rage turn of a lab, engine 1395 vs ROM 1393, every row after carries it). Not a constant of this item (not in two tuning corpora's `gen:` lists); not fitted.
- Tackle (mv33) has no live body adapter ("ENG has no live body adapter for mv33"), so it cannot be a lab vehicle for the tick.
- CHARM (T2V +5 in 3 windows, T2W s5281 d37 +20 x 9) and `gen:148` -6 (T2V s5090 x3) / -7, -9 (T2Z): CHARM is not a clean multi-corpus constant today (the T2W +20 is a tail of one window, the T2V +5 is held-out), `gen:148` -6 in T2V s5090 is a different shape (not the Sitrus tick). No ROM lab built for either; no change.
- eqk2 "Left" windows (T2Z s3815 d17, s6454 d1 / d5): not probed to a lab in this step.
- FLATTER +3 / +4: not started.

Left:
- The berry tick's lead on the ROM-driven corpora still leaves about -1 on the six SE 148 rows (inherited from the item-heal print).
- The five other foe-AI orders of `pmc2-psb` (seeds 3, 5, 6, 9, 12) show 5 missing / 5 extra rows in ROM vs engine (a different action order than the lab's seed predicts): unattributed.

## ofb2 (ts worker, base `24ae2c5ab`)

**Landed** (two commits, one mechanism each; presentation / sound timing only, census 0..199 both scenes eventsDigest identical):
- **(a) Scene ON stat-raise berry after a weather tick / Shell Bell heal** (`cfb288e48`). Term: BerryStatRaiseEnd2's stats-change command (SE 239) was 3 rows late (nominal 47 rows after the held-item SE 152 vs the ROM's 44, `STATS_CHANGE_AFTER_BERRY_AGE_SHIFT = 3`), its tick lead was the action's used-print lead instead of the held-item animation's script lead (`statsChangeSoundLeadOf`), and the print after the raise was 1 row early (`BERRY_STAT_RAISE_PRINT_HOLD_ROWS_ON = 1`, `hpBerryStatRaiseNext` now skips ON's leading BerryStatRaiseEnd2 `playanimation`). Labs: new ON variants `tools/battle-lab/ofb1-s{w,b}{p,f}-{liechi,salac,petaya}-on.json` (genLabs.py: the ON swp / swf foe is a Seismic Toss user, because Dragon Rage's own hit SE 13 is +2 on the ROM and Splash has no live body adapter in ON). swp / swf x 3 berries SE mass **25 / 1,101 (Liechi) -> 0**, print exact (ROM SE 239 rows 1507 / 3075, print 1581 / 3149). sbp / sbf (Shell Bell heal, Dragon Rage user): berry SE, SE 239 and print now agree with each other (all +3, the inherited Dragon Rage +2 / +3), so they are exact relative to the hit and are not exact in absolute rows. OFF ofb1 labs unchanged (12 / 12 exact). Pin: `tests/ofb2SceneOnBerryRaise.test.ts`.
- **(b) Scene OFF Wish HEAL turn's weather tick** (`29f5b23d0`). Term: `BattleScript_WishComesTrue` ends `printstring REGAINEDHEALTH; waitmessage 64; end2` like the other end-turn prints, so the next end-turn print starts `END_TURN_PRINT_AFTER_PRINT_ROWS = 5` after the hold; WISH_SCRIPT was left out of `END_TURN_PRINT_PREVIOUS_SCRIPTS` by wsh4. wsh4-s20-off / s50-off SE mass **10 / 10 -> 0** (heal print 3865 -> tick print 3957 -> SE 13 4155 / 4312). wsh4-s20-on / s50-on mass 18 / 18 -> 15 / 3 (the remaining ON rows are the Sonic Boom hit's own +2). Pin: `tests/ofb2WishHealWeatherTick.test.ts` (labs damage-match on rngSeed 0).

**Corpora (soundScoreboard TOTAL mass, ON / OFF, base -> after; all seeds aligned, 0 missing / 0 extra everywhere)**: T2 1,773 / 298 -> 1,772 / 298; T2X 1,285 / 308 -> 1,282 / 308; T2Y 904 / 177 -> 902 / 177; T2Z 1,367 / 218 -> 1,368 / 218; T2W 2,401 / 220 -> 2,402 / 220; T2V 2,397 / 1,017 -> **2,347 / 994**; held-out T2U 1,512 / 302 -> 1,511 / 302 (not fitted). The +1 rows on T2Z / T2W are within D4 noise (item (a) after-run, before (b)).

**Left:**
- (c) T2V s7770 d59 (the 26-row-early Shell Bell hp row): not started (time cap spent on (a) / (b) and their acceptance); no recipe patch.
- sbp / sbf ON labs inherit Dragon Rage's +2: rebuild them with a non-Dragon-Rage fixed-damage user once one has a live ON body adapter, so their absolute rows can be pinned.

## psm1 (side lane; Scene ON first, OFF checked; base fold-c = master 0b159fae3 + btp1)

Source: "t2u1" ranked Next items 3, 6, 5. Labs are generated by `tools/integration/psm1/makeLabs.py` (`tools/battle-lab/psm1-*.json`). T2U is held out (scored, never fitted).

**Landed (one commit per mechanism).**
- **(3) The foe's party summary after the player's replacement of a double faint** (`8236e82cc` labs, `efec7b033` rule). Labs `psm1-bothko-{player,foe}-{on,off}` (an Explosion carrier KOs a level-5 target; the player replaces first, then the foe). The ROM starts the foe's summary 7 rows into the command (`FaintedMonTryChoose+0x6` -> `FaintedMonSendOutNew+0x2`, SE 114): SE 114 was -7, now +0, both scenes, both carriers. `OPPONENT_SUMMARY_AFTER_PLAYER_REPLACEMENT_LEAD_FRAMES = 7`, flat (adding the fch1 choice-work extra overshot the lab by +2 and was worse on the corpora). Pinned in `tests/obr251OpponentPartySummary.test.ts`. Windows named: T2U s5959 d1, T2V s9995 d1, T2Y s4392 d9 / s6449 d1, T2Z s235 d5.
- **(6) Rough Skin recoil hp command** (`0c54d6200`). Lab `psm1-roughskin-foe-{on,off}` (a Scratch KOs a level-5 Sharpedo; Rough Skin hurts the attacker, then the foe's summary): the engine's generic 28-row hp floor made the "is hurt by" print +11 late and the summary +13. ROM: command -> bar 7 rows (383 -> 390), bar E, print glyph E + 3 later (`BattleScript_RoughSkinActivates+0x10`, 400): `HP_ROUGH_SKIN_TAIL_ROWS = 10` with no floor. Print +11 -> +0 (both scenes), SE 114 / summary +13 -> +2 (the fch1 choice-work estimate, not Rough Skin). No test pins a Rough Skin hp command; the labs are the pin.
- **(5) Spider Web** (`85ce5a4c9`). Labs `psm1-{meanlook,spiderweb}-{player,foe}-{on,off}`. **Mean Look (212) is exact**; the scoreboard's "Mean Look" tag is move 169 = Spider Web (SE_M_STRING_SHOT x 6 / STRING_SHOT2). Its SEs were +3 on the script clock (`SOUND_EXTRA_LAG_ROWS` 169 = -3: the aud261 spiderweb fixtures' constant offset, both sides, is now 0, pin moved -3 -> 0, ROM SE 129 260 / .. / 309, SE 130 342) and the print after them (`EffectMeanLook+0x2a`) was 9 rows early (`LIVE_MOVE_LEADLESS_TAIL_ROWS` 169 = 9, mirrored in `tests/helpers/iu120Rows.ts`): foe lab ON SE 129 / 130 and the closing print all -16 = the first print's offset (before: -13, -25). OFF plays no body SEs; its prints are relative-exact (70 / 70).
- `tests/randomRoundSoak.test.ts` ISSUES #89 seed 16 -> 34 (re-scanned 0..39: candidates 34, 37; the exploring presses land on new phases).

**Corpora (mass, base -> after; 0 missing / 0 extra everywhere; aligned seeds unchanged: T2 25 ON / 24 OFF, the others 12).** T2 ON 1773 -> 1773, OFF 298 -> 298; T2X 1327 -> 1327 / 308 -> 308; T2Y ON 904 -> 863 (exact 517 -> 515 offset), OFF 177 -> 143; T2Z ON 1409 -> 1394, OFF 218 -> 199; T2W 2401 -> 2401 / 220 -> 220; T2V ON 2397 -> 2355, OFF 1107 -> 1086; **held-out T2U ON 1512 -> 1236, OFF 352 -> 304**. No corpus worse.

**Census 0..199** (base 3302fdbc0 vs `85ce5a4c9`): eventsDigest + errors identical 200/200 in both scenes, type-sequence changes 0 (ON 9 / OFF 8 battles with changed command timing).

**Tests.** The 232 test files importing the touched files, the soak / lbrd set, `aud261`, `fam1*`, `battleSoundTable.ts --check`, ais2 / ais5 / hse2 / snd1 / aud252 / aud248 / sa125 / sag130: green. `npm run test:gate` 361 files green, `npm run typecheck`, `npm run build` green. Pre-existing on fold-c (identical in the base tree, not touched): `tests/ais1AiSwitchWithdraw.test.ts` fails 2 tests.

**Left.** (a) The Rough Skin summary is +2 after the print (the fch1 choice-work model; ROM 6..10 frames varies). (b) The player-user Mean Look / Spider Web labs pair the foe's Scratch first (speed-tie order differs ROM vs engine, Scratch has no ON body adapter), so the lab SE rows there are not comparable; the foe-user labs and the aud261 fixtures are the evidence. (c) Rock Slide after Spider Web (T2U s8905 d19): the Spider Web part (+3 and the -9 tail) is fixed, the Rock Slide SE 131 x 20 -9 after a status move still needs its own lab.

## lsw1 (Leech Seed body / drain after a hit, White Herb after a faint-kill; ISSUES #219, Scene ON)

Tested code: commit 1836e9f88 (tree 7672238a1; base fold-c f19fe8aa4). Gate `npm run test:gate` 361 files / 2851 tests, `npm run typecheck`, `npm run build` green; the 149 test files naming Dive / shape-A / iu120Rows + lbrd + `tests/animation/live*` (162 files, 4916 tests) and all `randomRoundSoak*` (9 files, 120 tests) green after two re-pins (below). Census seeds 0..199, both scenes: eventsDigest + error identical 200 / 200 (ON 63790 commands, 6 battles change presentation commands; OFF 62418, byte-identical; arms in `.integration/evidence/lsw1/cen/`).

**What landed.**
1. T2U s2058 d1 (body -11 / print -10 after the hit, 233 mass): the cause is not a Leech Seed term. The foe's plain-hit -> Leech Seed shape is exact on ROM labs (`lsw1-pidgey-on`, `lsw1-rattata-on`). The hit is the player's second-turn **Dive** strike (move 291), which had no body-lead rule, so its hit-animation / hp / effectiveness print ran about 10 rows before the ROM rows and every later row (the Leech Seed body -11, the drain -10) inherited it. 291 joins the shape-A class (`HSW1_SHAPE_A_MOVE_IDS`; `SHAPE_A_RULE_IDS` in `tests/helpers/iu120Rows.ts` in the same commit), as Dig (91) already is (`bdt1-dig-player-on` exact). The charge turn is untouched (no lead there; both pins `liveDiveSetupAdapter` / `wordsOrderDeferredLend` take `lead 0` for the setup body and keep the strike at the shape-A lead).
2. ROM labs (`tools/integration/lsw1/makeLabs.py`, `--match-damage`), SE mass before -> after: `lsw1-dive-squirtle-on` 243 -> 75 (the hit SE -2 -> 0, the print -10 -> -2, the Leech Seed chain -11 -> -3 on turn 1 and +4..0 on turn 2: jitter between the two turns), `aud242o-dive-player-on` print -10 -> -2 (mass 2), `chg2-dive-opponent-on` 4 -> 2, `chg2-dive-player-on` 4 -> 2, `prep25-dive-alt-player-lanturn-golem` 93 -> 44, `prep25-dive-alt-opponent-lanturn-golem` 184 -> 136, `mechanic-dive-player-chinchou-opponent-onix` 172 -> 170, `mechanic-dive-opponent-chinchou-player-onix` 64 -> 62, `fsc1-dive-surf-on` 1 -> 1, `bdt1-dig-player-on` 2 -> 2 (Dig unchanged). 0 missing / 0 extra changes.
3. Corpora, Scene ON, mass before -> after (exact / offset / missing / extra unchanged, 0 / 0; aligned seeds unchanged 25 / 12 / 12 / 12 / 12 / 12 / 12): T2 1773 -> 1773, T2X 1285 -> 1285, T2Y 904 -> 904, T2Z 1367 -> 1367, T2W 2401 -> 2401, T2V (check) 2397 -> 2397, **T2U (held out) 1512 -> 1343** (move-animation SE 1165 -> 997, battle-controller SE 239 -> 238; s2058 d1 is the window). Scene OFF, all seven corpora: mass identical to the previous OFF scoreboards (T2 298, T2X 308, T2Y 177, T2Z 218, T2W 220, T2V 1107, T2U 352).

**Not landed / measured.**
- T2U s2058 d2 (end-turn drain -10 after a failed foe Leech Seed): not reproduced on a plain-hit lab (exact); the shape is a failed seed on an already-seeded player after the player's Confuse Ray and a foe cure berry. No lab built, part of it may be a carry of an earlier head. Left.
- T2U s5069 d10 (White Herb after a faint-kill Overheat, 116): labs `lsw1-herb-ko-on` / `lsw1-herb-ko2-on` (Overheat KO of a Lv5 foe, the PLAYER holds the White Herb; the ROM probe stops at the faint print unless the lab presses A through the replacement prompt) and the non-KO control `lsw1-herb-nonko-on` (Shuckle) are all within +-2 of the ROM (the herb print +0, SE 152 +0..+2). So the faint-kill herb is exact on its own; the s5069 -14 comes from the window's earlier rows (an ItemHealHP script just before the Overheat; the engine faint message ends about 17 rows before the ROM's) and is not a herb term. The other `gen:152` windows in the tuning corpora (T2Z s1564 d17 +4, T2V s5090 d9 -4 / d7 +3 / d4 +7, T2V s2746 d5 +3, T2X s5654 d24 -8) have different signs and different prev heads: no shared term. No src change.
- After the herb, in `lsw1-herb-nonko-on` the foe's next move print is ROM 894 / ENG 884 (-10): a possible head after a White Herb at MoveEnd, not chased.
- eqk2 "Left" windows (T2Z s3815 d17, s6454 d1 / d5): no probe rows on disk for them (only s7552 in `eqk2/an-t2z/p/on/`); not started.

Left: T2U s2058 d2 (failed Leech Seed + drain), T2U s5069 d10 head (Sitrus heal then Overheat, -17 faint message), the post-White-Herb move print -10, the three eqk2 windows. Dive's own residual on `lsw1-dive-squirtle-on` is -3 / +4 jitter between the two Dive turns.

## rsl2 (side lane; Scene ON first, OFF checked; base fold-d `a8814f812`): no src change

Source: psm1 "Left" items (1) Rock Slide after a status move (T2U s8905 d19) and (2) Rollout / Ice Ball body constants (t2v1 "(5) Next" item 5). Labs are generated by `tools/integration/rsl2/makeLabs.py` (`tools/battle-lab/rsl2-*.json`). T2U stayed held out. Evidence (git-ignored): `.integration/evidence/rsl2/`. The six tuning corpora and T2U were scored at base (`<corpus>-base`); since no src changed they are unchanged by construction (T2 ON 4653 exact / 1224 offset / 0 missing / 0 extra / mass 1773, OFF 956 / 177 / 0 / 0 / 298; T2X 2003 / 688 / 1285 and 385 / 121 / 308; T2Y 2059 / 515 / 863 and 385 / 77 / 143; T2Z 2342 / 676 / 1352 and 464 / 88 / 199; T2W 2932 / 1260 / 2401 and 511 / 118 / 220; T2V 1886 / 918 / 2355 and 432 / 110 / 996; T2U 1389 / 447 / 1236 and 345 / 78 / 254; aligned seeds 25 / 24 for T2 and 12 for the rest).

**(0) `tests/psm1RoughSkinHp.test.ts`** (`b518fd986`): pins the Rough Skin recoil hp rule (`psm1-roughskin-foe-{on,off}`: hp command `tailFrames` 10, "is hurt by" print 17 rows after the hp row); it fails with the rule removed.

**(1) Rock Slide (157) after a status / damaging move** (`ad1223fcb`). Labs `rsl2-rs-after-{web,meanlook,leer,dragonrage}`, `rsl2-rs-first`, `rsl2-rsp-after-{web,dragonrage}` (foe Rock Slide user, player L60 / L40; both scenes). After Spider Web, Mean Look and Leer the 20 SE 131 rows are ROM-exact at HEAD (e.g. `rs-after-leer-on` 23 exact, mass 0; the OFF labs mass 0), the same as after a first move. The T2U s8905 d19 -9 was the Spider Web tail that psm1 (5) fixed (T2U s8905 ON mass is now 15): no Rock Slide constant exists. Tackle / Scratch / Pound / Splash have no live body adapter and cannot be controls (Dragon Rage is a +2 SE 13 control, a standing constant).

**(2) Rollout (205) / Ice Ball (301) bodies** on damage-matchable labs `rsl2-{ro,ib}-{a,c,f,s}-{on,off}`: a level-5 Rattata locker (damage 1..5 per hit) against a level-100 target that only Leers (no-damage filler; the engine models its body). a / f: the locker is faster (Timid max-Speed Rattata vs a Speed-minimum Shuckle); c / s: slower (vs Snorlax); a, c: the player locks; f, s: the foe locks. labCompare SUMMARY (mass, exact / offset), ON: ro-a 4 (100 / 2), ro-c 0 (104 / 0), ro-f 4 (99 / 2), ib-a 11 (19 / 6), ib-c 0 (22 / 0), ib-f 6 (19 / 3); OFF: ro-a, ro-c, ib-a, ib-c, ib-f 0. ro-s, ib-s (ON and OFF) and ro-f OFF lose their seed alignment (the ROM misses a turn early, or the OFF first-SE 13 row; labCompare's `--match-damage` only matches hit deltas, so a ROM miss pattern the engine does not roll leaves the tables misaligned) and are not evidence. Every Rollout / Ice Ball print, SE 137 / 198 / 13 and hp row on counters 1..4 is exactly +0, on the first and continuation turns and on both sides (with pdfirst-ro / pdc1-dr-ro, which stay as measured by pdc1). The leading-idle `RSL2_OFFSETS` (3..17 frames) did not change the ROM's rolls, so a ROM run with a fifth locked hit exists only for ib-a (hits -1 x4, -2).

Residuals (not landed):
- Leer filler SE 192 is +2 on every lock turn >= 1 in the labs where the Leer follows the lock hit (ro-a turns 2, 3; ib-a turns 1..3; ib-f turns 1..3; the slow-locker labs, where the Leer comes first, are exact). Print -> SE is 34 on the ROM in every turn; the engine has 34 on turn 0 and 36 later although the command start, the sound clock inputs (`liveMoveSourceAge` pre 3 / shift -4, `scriptRow`) and the SE 245 after it are identical per turn, so the 2 rows sit in how `phaseElapsed` starts after a locked turn's hit. Not a Rollout / Ice Ball body constant; not chased (Leer is in most corpora, no corpus evidence it moves with the lab).
- Ice Ball counter 5 (ib-a-on turn 4): SE 13 +1, the following print +1; one sample, not fitted. The ROM's trailing `BattleScript_MoveEnd+0x9` printer row is unpaired on the engine (the known used-print pairing papercut).
- The T2V +3 is therefore not a Rollout / Ice Ball body constant on any lab-supported evidence.

**Checks.** `tests/psm1RoughSkinHp.test.ts`, `tests/gate6CoverageManifest.test.ts` green; nothing under `src/` changed, so the census / importer / soak / typecheck / gate rows are identical to fold-d.

## t2k16 (integration lane, measurement only; no `src/` or `tests/` change): the six-corpus re-rank on today's engine, T2U totals only, two Shell Bell labs

Base `272bab0bf` (fold-d). Scene ON service :8012; OFF :8014 for controls; no oracle was started or stopped. The six tuning corpora (T2, T2X, T2Y, T2Z, T2W, T2V) were rescored with `tools/integration/t2k16/run.sh NAME STAGE` (a per-NAME sed copy of `t2u1/score.sh` / `an.sh` writing to `.integration/evidence/t2k16`), then the t2k10 `classes.py`, t2k11 `detail.py`, t2k12 `bigwin.py`, t2k14 `big3.py`, `t2u1/d4share.py` and the new `permoveAgg.py` / `rows.py` / `firstrow.py` (below). T2U (`.integration/evidence/t2u1/corpus`) was scored for TOTALS ONLY: its windows were not ranked or probed.

### Totals (exact / offset / mass; missing and extra are 0 in all 14 scoreboards)

| Corpus | ON exact | ON offset | ON mass | OFF exact | OFF offset | OFF mass |
|---|---:|---:|---:|---:|---:|---:|
| T2 | 4653 | 1224 | 1773 | 956 | 177 | 298 |
| T2X | 2003 | 688 | 1285 | 385 | 121 | 308 |
| T2Y | 2059 | 515 | 863 | 385 | 77 | 143 |
| T2Z | 2342 | 676 | 1352 | 464 | 88 | 199 |
| T2W | 2932 | 1260 | 2401 | 511 | 118 | 220 |
| T2V | 1886 | 918 | 2355 | 432 | 110 | 996 |
| **Six tuning corpora** | **15,875** | **5,281** | **10,029** | **3,133** | **691** | **2,164** |
| T2U (held-out, totals only) | 1389 | 447 | 1067 | 345 | 78 | 254 |

Against t2k15 (the same five corpora, ON mass): T2 1875 -> 1773, T2X 1485 -> 1285, T2Y 1156 -> 863, T2Z 1795 -> 1352, T2W 3325 -> 2401, 9,636 -> 7,674 (T2V, 2,355, was not in t2k15). D4 (|step| <= 2, the approved faithful-timing VBlank-phase class) share of ON mass: T2 80%, T2X 61%, T2Y 66%, T2Z 63%, T2W 67%, T2V 43%; OFF 65 / 36 / 54 / 46 / 52 / 8%. OFF T2V is 996 mostly because of ONE decision (s192 d13, below).

### t2k10 class table, ON own window mass / windows (six corpora)

| Class | T2 | T2X | T2Y | T2Z | T2W | T2V | all |
|---|---:|---:|---:|---:|---:|---:|---:|
| 07a move body first row (per-move constant) | 767/135 | 597/83 | 404/58 | 562/84 | 986/121 | 1515/141 | 4831/622 |
| 03 hit SE 12 / 13 / 14 | 255/119 | 94/57 | 100/30 | 117/55 | 584/104 | 133/78 | 1283/443 |
| 02 held-item / berry chain (SE 152 / 228 / 102) | 275/46 | 91/11 | 50/19 | 171/18 | 155/22 | 145/8 | 887/124 |
| 05 end-of-turn tick / status animation (gen) | 118/21 | 170/10 | 86/16 | 112/12 | 33/14 | 243/20 | 762/93 |
| 07b status-application body (B4) | 71/15 | 90/9 | 3/2 | 28/3 | 261/29 | 85/7 | 538/65 |
| 01b send-in / recall / party summary | 75/32 | 67/20 | 102/20 | 161/23 | 48/18 | 46/14 | 499/127 |
| 06 two-turn charge / second turn body | 59/16 | 42/9 | 16/2 | 34/11 | 245/28 | 94/19 | 490/85 |
| 01a faint chain (SE 16, cry@faint) | 46/6 | 20/5 | 60/6 | 95/7 | 52/8 | 32/4 | 305/36 |
| 08 stat SE 239 / 245 | 25/12 | 86/23 | 34/11 | 43/14 | 21/13 | 22/10 | 231/83 |
| 09 SE 90 / hp command | 15/14 | 28/8 | 2/2 | 26/13 | 15/8 | 17/5 | 103/50 |
| 04 Focus Punch setup / lost-focus / item rows | 65/15 | 0/0 | 4/1 | 3/1 | 0/0 | 0/0 | 72/17 |
| 10 other bgm | 2/2 | 0/1 | 2/3 | 0/1 | 1/1 | 23/6 | 28/14 |

The class sums add to the 10,029 ON mass. OFF own mass / windows (six corpora): 03 hit SE 1239/192 (719 + 710 + 422 + 312 of it is T2V s192 d13), 01b 441/96, 01a 262/42, 08 stat SE 148/86, 09 45/11, other bgm 29/15. Classes 07a / 02 / 05 / 07b / 06 / 04 have 0 OFF mass (no body / item / tick animation rows in Scene OFF). Class 07a is still the biggest class but is not one constant: per-move deltas have mixed signs across corpora (already established by t2k15 / chb1), so the shared-mechanism cut below is by CAUSE and ecmd, not by class.

### |step| >= 3 windows by cause (ON: 239 windows, own 3,784 + chained tail 1,139; per corpus windows / own / tail: T2V 65 / 1352 / 426, T2W 48 / 783 / 153, T2X 36 / 504 / 277, T2Z 29 / 506 / 233, T2 37 / 347 / 29, T2Y 24 / 292 / 21)

| Cause | windows | own + tail | corpora (windows) | modal steps |
|---|---:|---:|---|---|
| cry:@faint | 19 | 226 + 73 | T2 5, T2V 3, T2W 4, T2Y 5, T2Z 2 | +5 x6, -4 x3, -5 x3 |
| ctl-hit:13@move-animation | 11 | 227 + 46 | T2W 10 (7 = one seed, s2440, after Dream Eater: -3), T2Y 1 | -3 x7, +5 x2 (after Shadow Punch: T2W s2299 d0 + T2Y s2411 d10), -5 x2 (after Struggle) |
| body:DIG | 12 | 179 + 93 | T2V 1, T2W 5, T2X 4, T2Y 1, T2Z 1 | +4 x2, -3 x2, -4 x2, -6 (mixed sign) |
| gen:152 (Shell Bell / herb chain) | 12 | 205 + 59 | T2 4, T2V 4, T2W 2, T2X 1, T2Z 1 | -3 x3 (prev+2 single rows, D4 carry), +3 x3, +4 x2, -7 |
| body:BODY_SLAM | 6 | 165 + 84 | T2V 4, T2W 1, T2Z 1 | one +3 (Shell Bell), -13 (T2V s7770 d59, first move after a Baton Pass switch-in), others single |
| ctl-chain:114@party-summary | 9 | 183 + 0 | T2V 2, T2W 1, T2X 1, T2Y 2, T2Z 3 | -8 x2, -3 x2, -16, -6 |
| body:DOUBLE_EDGE | 5 | 108 + 66 | T2V 2, T2X 1, T2Z 2 | +3 x4 (recoil then Shell Bell), -6 |
| body:ROLLOUT | 1 | 171 + 0 | T2V 1 | +3 (T2V s4941 d12: the Rollout 10-row SE 162 run; single seed) |
| gen:180 (Leech Seed drain) | 3 | 150 + 0 | T2X 2, T2Z 1 | +5 x2, -4 |
| body:EARTHQUAKE | 7 | 137 + 1 | T2 1, T2V 2, T2W 3, T2Z 1 | +5 x2, +9 x2 (single-seed opposite-sign constant; already out of scope) |
| body:SOLAR_BEAM | 5 | 62 + 71 | T2 2, T2V 3 | -3 x2, +17 x2 |
| gen:148 (PSN / burn tick) | 3 | 114 + 19 | T2V 3 | -6 x3 (pmc2 area) |
| gen:219 | 5 | 65 + 52 | T2 2, T2X 3 | mixed |
| body:SHADOW_BALL | 3 | 36 + 78 | T2X 1, T2Z 2 | -3 x3 |
| ctl-hit:13@hit-animation | 7 | 107 + 0 | T2 3, T2W 4 | -6 x3, +3 x2, -3 x2 |
| body:GIGA_DRAIN | 4 | 107 + 0 | T2V 2, T2X 2 | +3 x2 (Shell Bell), +6, +5 |
| stat:239@stats-change | 5 | 37 + 58 | T2X 5 | -6 x3, -8, +3 |
| body:MIRROR_COAT | 3 | 85 + 0 | T2V 1, T2X 2 | -7 x3 (Shell Bell after Mirror Coat) |

(The rest of the 239 windows are single windows below 70 mass. The full lists are `.integration/evidence/t2k16/windows-{on,off}.txt` (one line per window: corpus, seed, decision, cause, step, own, tail, class, previous command, engine command); `bigwin-` / `big3-<corpus>.txt` hold them per corpus.) OFF: 90 windows of |step| >= 3, 3,709 own + tail, of which T2V s192 d13 alone has five windows (-5, -41, -6, -4, +3; own 715, cumulative offset -4 -> -55; the window + tail sums overlap, so the true mass is bounded by T2V's 996 OFF mass); the rest are ctl-hit / cry@faint / party-summary windows of 20 to 50 mass with no shared sign.

### The ranked Next list (shared mechanisms first; each item is one window kind seen in 2+ corpora)

The common finding of the big-window pass: **the Shell Bell `BattleScript_ItemHealHP_Ret` held-item chain (SE 152 x3, 228, 102; class 07a / 02 rows, `ecmd=general-animation`) is +3 after a script segment that ends in an effect MESSAGE, and -7 after Mirror Coat**. The first-row step of every such run, pooled over the six corpora (`firstrow.py`): 56 chain runs after a hit with `general-animation` as the engine command, 34 exact, +3 x5, -7 x3, +9 x2; the other previous-command kind +3 x3, +6 x1. The 34 exact runs show the engine's lead already matches the plain-hit case, so these look like two NEW terms, not a retune (the exact runs were not split by preceding command kind).

1. **Shell Bell chain after an effect message: engine +3 late.** 11 windows, ALL SIX corpora (T2 1, T2X 3, T2Y 1, T2Z 1, T2W 1, T2V 4; own 219 + tail 74): T2V s2746 d5, s5090 d7, s7770 d55, s3878 d10; T2X s4774 d6 / d14 (Giga Drain), s4827 d4 (Double-Edge); T2Z s6395 d0 (Double-Edge); T2W s3828 d6 (Brick Break); T2Y s4287 d15 (Dragon Breath); T2 s1914 d4 (Thunderbolt paralysis message). ROM rows: the preceding segment ends in `BattleScript_DoRecoil+0x10` (recoil message) / the drain message / `MoveEffectParalysis` print, then `BattleScript_ItemHealHP_Ret+0x7` starts the anim and SE 152 plays at lab ROM 509 / ENG 512 (below); probes `.integration/evidence/t2k16/an-t2x/p/on/4827-d4.cmp.txt`, `an-t2/p/on/1914-d4.cmp.txt`, `an-t2w/p/on/3828-d6.cmp.txt`. Suspected engine site: `src/engine/battleResolutionPresentation.ts` `HELD_ITEM_LEAD_DELTA_MESSAGE_LEADS` / `itemHealAfterResultMessage` (~:2938 / :2955, used at ~:8071): it already trims the lead after an effect message in the cases it knows; extend the recognised "previous command is an effect message" set to the recoil (`DoRecoil`), drain, paralysis and Brick Break messages (the chain then lands 3 rows earlier). Expected delta: ON own -219 and most of the 74 tail rows (about -220 to -290 of 10,029, 2 - 3%), ~55 rows offset -> exact; OFF 0 in the sound scoreboard (Scene OFF has no item SE chain; the lab OFF row shows a +4 print lead after the chain that the sound scoreboard does not score).
2. **Shell Bell chain after Mirror Coat: engine -6/-7 early.** 3 windows, 2 corpora (T2X s4774 d4 / d12, T2V s3878 d6; own 85; steps -7 x3). Engine command 0.13 `general-animation` HELD_ITEM_EFFECT starts at engine 487, ROM `MoveEnd+0x0` is at 497 and the anim at 502 (`HitFromAtkAnimation+0x8` 490): the engine ends the Mirror Coat hit-animation wait ~5 rows before ROM, so the lead after Mirror Coat needs a separate +6 / +7 term (not a change to the shared lead). Expected delta: ON -85 (about -0.8%), 15 rows offset -> exact; OFF 0. The lab matches the damage exactly and gives -6; the corpus -7 windows carry prev+1 / +2, so the constant is -6 / -7 with the D4 phase deciding.
3. **gen:180 Leech Seed drain +5 after the victim's own Leftovers heal** (T2X 2, T2Z 1; own 150, +5 x2 / -4). Lab rows already exist from t2k15 (`tools/battle-lab/t2k15-seed{self,foe,none}-{on,off}.json`); the t2k15 note named the ROM rows (gen:180 +1 after the gen:102 item chain), so this is a ready recipe, not a new measurement. Expected delta ON -150. Not re-measured here (no lab, no probe).
4. **body:DIG** (12 windows, 5 corpora, own 179 + tail 93; +4 x2, -3 x2, -4 x2, -6): mixed signs, so it is probably two shapes (charge turn vs second-turn strike) under one name (not checked); needs a lab pair (Dig charge turn, Dig strike turn, mechanicLab `overrides.parties`) before any constant. Expected delta: up to -179 ON once split. NOT built here: only two labs were asked for.
5. **ctl-hit:13@move-animation after Shadow Punch +5** (T2W s2299 d0 40 mass, T2Y s2411 d10 12 mass): two corpora, own 52. A Shadow Punch (never misses) hit-SE first row; a small lab (Shadow Punch vs a bulky foe) would give the constant. Expected delta ON -52.
6. **T2V s192 d13, OFF only** (a Wish-turn chain, my reading from the cause names, not probed here: five windows, own 715 of T2V's 996 OFF mass; ONE seed). Not shared, so ranked below the shared items; the biggest single OFF lever (T2V OFF 996 -> ~280 if the chain resolves). Needs a ROM probe of that decision and a Wish lab (OFF first).

Per-corpus window counts for items 1 / 2 / 5 above are in the lines; `permoveAgg.py` pools the permove "constgain" blocks by (cause, ecmd, previous-kind) across corpora and prints the per-corpus mode, which is what the ranking used. All the first-row tables prefer the WINDOW's cause over the class, because the same ItemHealHP_Ret chain appears under 07a (as the move body that precedes it), 02 and 05 (gen:219).

### Already negative / out of scope (not re-proposed)

- fsm1 press-phase flips: faint -> party summary (`ctl-chain:114@party-summary`, 9 windows here, the -8 x2 / -3 x2 / -16 windows), cry@faint (`cry:@faint`, 19 windows, +5 x6 / -4 / -5), and the replay press-pulse flip swr1 found. These are VBlank / press-phase effects, not a row constant.
- CHARM / gen:148 (pmc2): `gen:148` -6 x3 in T2V.
- White Herb / gen:152 (lsw1): the herb windows inside `gen:152` (-3 x3 single rows are D4 carry; +4 x2, -7 are herb / Sitrus chains already measured within +-2 by lsw1).
- single-seed opposite-sign constants: SLUDGE_BOMB, EARTHQUAKE +9 x2 (T2V / T2W), Struggle -5 x2 (T2W s2440), Dream Eater -3 x7 (T2W s2440, one seed).
- the lab-fitted Spike Cannon trim (rzw1).

### ROM labs (Scene ON first; `labCompare.sh --match-damage --rows`; `.integration/evidence/t2k16/lab/`, `.../lab2/`)

Lab generator `tools/integration/t2k16/makeLabs.py` (the t2k15 template; base `wtl1-rain-player-on.json`, `overrides.parties`, player Speed 252 EVs; slots [0,0,0]): `tools/battle-lab/t2k16-recoil-{on,off}.json` (player Tauros Lv50 [Double-Edge] + Shell Bell, foe Snorlax Lv50 [Harden]), `tools/battle-lab/t2k16-mirror-{on,off}.json` (player Snorlax Lv50 [Dragon Claw], foe Snorlax Lv50 [Mirror Coat] + Shell Bell; the player hits first so the foe is below max HP and the bell heals) and `t2k16-mirrornone-{on,off}.json` (the same without the item, the control).

| Lab | scene | damage | SUMMARY (exact / offset / missing / extra, mass) | what the rows say |
|---|---|---|---|---|
| recoil | ON | `ENGINE_RNG_SEED=101` (`--max-seed 600` needed; 0..63 found none) | 10 / 16 / 0 / 0, 44 | chain SE 152 x3 / 228 / 102: ROM 509 / 541 / 573 / 605 / 677, ENG 512 / 544 / 576 / 608 / 680: **+3 on all five rows**, the same step in all three turns; the following ItemHealHP print (ROM 715 / ENG 718) and the stat-up print / SE 120 / 239 inherit +3 |
| recoil | OFF | seed 214 | 3 / 3 / 0 / 0, 12 | no item SEs in Scene OFF; the print row after the chain (`ItemHealHP_Ret+0xa`) is ENG +4 (ROM 426 / ENG 430) and the next three print / SE 239 rows inherit +4 (an OFF print lead, not in the sound scoreboard) |
| mirror | ON | seed 6 | 12 / 21 / 0 / 0, 96 | chain ROM 510 / 542 / 574 / 606 / 678, ENG 504 / 536 / 568 / 600 / 672: **-6 on all five rows** in all three turns; the item-heal print is ENG -6 as well (ROM 716 / ENG 710); the Mirror Coat print itself is -1 (`EffectMirrorCoat+0xe` ROM 288 / ENG 287), so the early end is inside the hit-animation wait |
| mirror | OFF | seed 6 | 6 / 0 / 0 / 0, 0 | no item SEs; exact |
| mirrornone | ON | seed 6 | 12 / 6 / 0 / 0, 6 | the same Mirror Coat without the bell: only 6 mass (D4), so the -6 is the item chain, not Mirror Coat |

Not recorded: a Shell Bell plain-hit control (`t2k16-hitbell`: the ROM and the engine roll different Tackle damage for seeds 0..600, so no matching seed and its rows are not timing evidence; the lab files were removed). The plain-hit chain is already exact in the corpora (34 of 56 chain runs). Next steps' input: with the +3 / -6 pair, `HELD_ITEM_EFFECT_CONTINUE_LEAD_FRAMES` / `RESTART_LEAD_FRAMES` / after-message delta in `battleResolutionPresentation.ts` stay as they are and the change to fit is a recoil-message term of -3 plus a Mirror Coat term of +6; re-run the two labs (`labCompare.sh --match-damage --max-seed 600 t2k16-recoil-on t2k16-mirror-on`) and the six corpora after it.

### Tools

`tools/integration/t2k16/`: `run.sh NAME STAGE` (score-on | score-off | an | tables for one corpus; per-NAME copies of `t2u1/score.sh` / `an.sh` so parallel runs do not race), `permoveAgg.py DIR SCENE [MINCORPORA] [TOP]` (pool the permove constgain / windows across corpora by cause, with the per-corpus mode), `rows.py CORPUS SCENE SEED DECISION` (the matched step rows of one decision's segment: the decision-to-row dump `bigwin` / `big3` lack), `firstrow.py SCENE SID ROOT CORPUS...` (the step distribution of the first row of each run of an SE id, keyed by move / ecmd / previous kind), `makeLabs.py` (the labs). Evidence is `.integration/evidence/t2k16/` (git-ignored; scoreboards, `an-<corpus>/`, class / detail / bigwin / big3 / permove files, the ROM probes under `an-t2x/p/on/{4827-d4,4774-d12}.cmp.txt`, `an-t2/p/on/1914-d4.cmp.txt`, `an-t2w/p/on/3828-d6.cmp.txt`, the lab dirs).

### Verification

Docs / tools / labs only: `git diff -- src tests` empty, no ledger edit, no test:gate / build / census run. Tested identity: base `272bab0bf` plus the t2k16 commits on `worker/integration-20261128-213736`; `git diff 272bab0bf -- src tests` is empty (src / tests trees identical to the base).

## dig1 (ts worker, main tree, Scene ON first): body:DIG windows and the Shadow Punch hit SE

Base 3834bdabd. Labs generated by `tools/integration/dig1/makeLabs.py` (`tools/battle-lab/dig1-*.json`, three legal mons per side, trace A wait A per turn).

- **(5) Shadow Punch hit SE (landed, `bafcfa2e7`).** Labs dig1-{player,foe}-shadowpunch-on and dig1-sp-{player,foe}-on: SE 13 was +5 / +6 / +5 (attacker 0) and +4 (attacker 1) late, the hit command, HP bar and the following stat prints inherited it. Term: the sp103 live window (107 / 106 rows) ends on static inactive-display rows; the ROM script leaves the animation (A end 175) and reaches `hitanimation` at 179. `liveMoveStaticTrailTrimRows` (battleResolutionPresentationRender.ts) subtracts 5 (player) / 4 (opponent) rows from the presented command only; the live window and `liveMoveAnimationDuration` (shp116 pin 107 / 106) are unchanged. Lab SE 13 / print / stat rows now step 0 (D4 +1 on the no-lag body); mass sp-player 64 -> 14, sp-foe 48 -> 12, foe-shadowpunch 44 -> 24 (the remaining mass is the SE 143 / 139 -1 and Harden SE 120 -2, unnamed). Pin moved: tests/iu120UniversalRows.test.ts (Shadow Punch composition minus 5 / 4, ROM labs above); tests/helpers/iu120Rows.ts needed no change (iu120RowsMirror green).
- **Dig / Dive / Fly pins unchanged:** the 17 existing labs (aud242j, bdt1, chg2 x4, chg4, ekd1, eqk2 x3, lsw1, s13a, stm1 x2, ttb1, wcl1) step-identical before and after (s13a-sleepdig differs from the first dig1 l1 run by -12 -> -10 on both base and after; a run-mode difference, not this change).
- **Scoreboards (ON + OFF, mass; `.integration/evidence/dig1/<corpus>-{base,after}`):** T2 1772 -> 1772, T2X 1282 -> 1282, T2Y 861 -> 839, T2Z 1353 -> 1353, T2W 2402 -> 2362, T2V 2305 -> 2305; T2U (held out, check only) 1066 -> 1066. 0 missing / 0 extra everywhere; no corpus worse. Census 0..199: eventsDigest + error identical 200/200 on both scenes (ON: 1 battle with changed commands, OFF 0).
- **(4) body:DIG not landed.** The 12 windows are not one shape: Heal Bell tail -> next action (T2W s2299 d17 / d21, lab: strike -4, charge -3, plain Harden after Heal Bell -4 too; recipe `tools/integration/dig1/recipe-healbell-tail.patch`), the Fake Out failure -> strike (T2X s1328 d4 / d16, Fake Out specific, engine lacks its SEs) and charge-after-hit (-3 x2, no matching lab hit built). Heal Bell was lab-measured but not implemented within the cap.
- **Tests:** importers of the changed file, randomRoundSoak*, lbrd, iu120 mirror, tests/animation/live*, ais2 / ais5 / hse2 / snd1 / aud252 / aud248 / sa125 / sag130 green; `npm run typecheck` green; `npm run test:gate` 361 files / 2851 tests green, `npm run build` green.

## fmh1: Overheat's SAtkDown2 after a super-effective print (T2U s5069 d10 faint-box window)

ISSUES #219. Labs (`tools/integration/fmh1/makeLabs.py`, `tools/battle-lab/fmh1-*`): `pl-{lefko,noheal}` (player Charizard Ember, then Overheat KOs a Glalie with a White Herb), `fo-{lefko,noheal}` (foe Charizard Overheat into a bulky Chansey), the pulse set `pl-lefko-p{0,4,8,12}` / `pl-noheal-p0` (a 1-frame A pulse every 17 frames after the turn-2 command, the romDecisionDriver cadence), and `{fo,pl}-seed` (failed Leech Seed + drain). All both scenes.

**Term: not the ItemHealHP rows.** The no-heal control reproduces the window: with the pulse tail the ROM-vs-engine faint box press is -17 and the White Herb SE -12..-15 with no heal at all (`fmh1-pl-noheal-p0`: SE5 -17; `fmh1-pl-lefko-p12`: -17 / -15). The cause is a 4-row drift entering the faint box that the 17-frame pulse turns into one whole pulse (the engine accepts at G+1-2, the ROM's pulse one row later is rejected and the next lands 17 on). The drift is `BattleScript_SAtkDown2` after "It's super effective!" (the nve1 shape for a stat DROP): SE 245 -2 (ROM exec+4), the following stat print's first glyph -4 (the `stat` end was already exact). ItemHealHP / Leftovers rows on the pl labs were ROM-exact once this landed.

**Landed (bb7e4757b, `battleResolutionPresentation.ts`):** a SAtkDown2 STATS_CHANGE preceded by the hit's SUPEREFFECTIVE / NOTVERYEFFECTIVE `HitFromAtkAnimation` print gets `SATK_DOWN2_AFTER_RESULT_SE_ROWS = 2` (SE gate) and +2 more print hold (`..._PRINT_ROWS = 4` in total) via the same builder as nve1. Neutral Overheat is untouched (existing labs ark1-ohdrop2 / aud242e / lsw1-herb-nonko / prep14 / prep16 within +-2 before and after). No pin moved.

| | before | after |
|---|---|---|
| fmh1-pl-noheal-on | exact 23 / offset 3, mass 8 | exact 26 / 0 / mass 0 |
| fmh1-pl-lefko-on | exact 23 / offset 8, mass 28 | exact 31 / 0 / mass 0 |
| fmh1-pl-lefko-p12-on, pl-noheal-p0-on | -17 faint press | exact 32/32, 27/27 |
| OFF (pl-lefko-off) SAtkDown2 SE / print | about -3 / -4 | -1 / 0 |

Corpora (mass, ON / OFF; 0 missing / 0 extra everywhere; aligned seeds unchanged 25/24, 12/12 x5): T2 1773 / 298 -> same; T2X 1285 / 308 -> same; T2Y 863 / 143 -> same; **T2Z 1352 / 199 -> 1264 / 179**; T2W 2401 / 220 -> same; T2V 2355 / 996 -> same; held-out **T2U 1067 / 254 -> 957 / 244** (exact 1389 -> 1397 ON). Census 0..199, both scenes: eventsDigest + error identical 200/200 (10 battles per scene changed commands, as intended). Tests: 207 files importing the presentation + randomRoundSoak* + lbrd + iu120RowsMirror + pau1 all green (1934), `test:gate` 361 files green, typecheck and build green. `iu120Rows.ts` does not mirror this table; no move animation script was touched.

**Item 2 (failed Leech Seed, T2U s2058 d2): no term found.** With the seed failing on an already-seeded target (`fmh1-{fo,pl}-seed-on`, Chansey seeder vs Snorlax, Ember filler) the failed print, the end-turn drain (SE 180 / 142 x9 / 179) and the drain print are ROM-exact on both sides (ON 39/39 and 42/42, mass 0 except the drain print +2 on the foe side). So the -10 on `gen:180` in s2058 comes from the s2058 predecessor (Confuse Ray + a cure berry, per lsw1), not from a failed Leech Seed. The OFF labs have 3 SEs and the OFF print table misaligns past turn 1 (Scene OFF probe papercut); only the SE rows are usable there (pl-seed-off 3/3 exact, fo-seed-off 2/3). A next lab: Confuse Ray, a cure berry, then the seed drain.

**Left:** (a) the foe-side Overheat SE print shape (`fmh1-fo-*`): the ROM shows two extra prints (`MoveEnd+0x9`, `HitFromAtkAnimation+0xb`, a crit the match-damage seed does not reproduce) so the foe SE offset is unmeasured; (b) the post-White-Herb next-move print is about -12 after a non-KO herb at MoveEnd (known "post-White-Herb move print -10"), not chased; (c) item 3, the eqk2 windows (T2Z s3815 d17, s6454 d1 / d5): not started, no probe rows on disk; (d) the Scene OFF ItemHealHP_Ret print +5 / WhiteHerbRet +4 after the faint on `fmh1-pl-lefko-off`; (e) a pin test for the new constants was attempted (Overheat into a Bug/Grass target in the nve1 harness) but that scenario produced no stats-change command, so it relies on the labs.

## shb1

Two Shell Bell chain (SE 152 x3, 228, 102) leads from the t2k16 ranked Next list, Scene ON, in `battleResolutionPresentation.ts`; presentation timing only (census eventsDigest identical). Base fold-d `a75bc6713`.

- **Effect message (`4173bcba0`).** The ROM term is the kernel instruction-execution count `T` from the effect message's `printstring` to the first MoveEnd receipt, minus the `waitmessage` frames (B_WAIT_TIME_LONG = 64); the animation sits at a fixed offset after MoveEnd, so the ON lead is `T + 1` (`HELD_ITEM_AFTER_EFFECT_MESSAGE_LEAD_ROWS`) and the OFF lead is `T`. `T = 5` for `BattleScript_DoRecoil`, `BattleScript_AbsorbUpdateHp` and `BattleScript_BrickBreakDoHit` (ON 6 / OFF 5, was 9); the hit-effectiveness message (T = 4, t13a) and `PresentHealTarget` (T = 3, already exact at 9) are unchanged. `heldItemEffectMessageToMoveEndRows` is whitelisted to those three scripts: the unrestricted formula regressed T2 (mass 1773 -> 1868) through the PresentHealTarget chains. The Recoil OFF +4 print lead is the same term (prints 6 / 9 -> 15 / 0).
- **Mirror Coat (`607fcd957`).** The chain after Mirror Coat's hit starts 6 rows later (`HELD_ITEM_AFTER_MIRROR_COAT_LEAD_ROWS`): the kernel spacing equals a plain hit's (hp 15 -> MoveEnd 23 -> item 26), but the ROM's `HitFromAtkAnimation+0x5` healthbarupdate opens 6 rows after the engine's hp command (ROM hp bar end 490 -> MoveEnd 497 -> SE 510; engine 504). Scene ON only.
- **Labs** (`labCompare.sh --match-damage --max-seed 600`; exact / offset / missing / extra, mass): `t2k16-recoil-on` 10/16/0/0 mass 44 -> 24/2/0/0 mass 4 (chain 509 / 541 / 573 / 605 / 677 exact, seed 101); `t2k16-drain-on` (new, Giga Drain Snorlax + Shell Bell vs Double-Edge Tauros, seed 26) 16/4 mass 12 -> 20/0 mass 0; `t2k16-recoil-off` 3/3 mass 12 -> 6/0 mass 0; `t2k16-mirror-on` (seed 6) 12/21/0/0 mass 96 -> 27/6/0/0 mass 6 (all five chain rows exactly 0, the rest are the old +-1 hit-SE / print rows); `t2k16-mirrornone-on` unchanged (mass 6). Pinned in `tests/shb1ShellBellAfterEffectMessage.test.ts`. Seeds: `makeLabs.py` gained the `drain` scenario and a `pfast` flag.
- **Corpora** (mass; 0 missing / 0 extra everywhere; base = the t2k16 rescores; no corpus worse): ON T2 1773 -> 1738, T2X 1285 -> 1161, T2Y 863 -> 863, T2Z 1352 -> 1337, T2W 2401 -> 2386, T2V 2355 -> 2232; six-corpus ON total 10,029 -> 9,717 (-312). Held-out T2U ON 1067 -> 1040, OFF 254 -> 242 (a check only, not fitted). OFF: T2 298, T2X 308 -> 304, T2Y 143, T2Z 199, T2W 220, T2V 996 -> 984; total 2,164 -> 2,148.
- **Census** 0..199, both scenes: eventsDigest and error identical 200 / 200 vs base; 3 (ON) / 2 (OFF) battles have changed presentation commands only.
- **Left.** Paralysis / Dragon Breath windows (T2V s2746 / s5090, T2Y s4287, T2 s1914) never reach the new function (`printfromtable` or a RESTART path); the gen:180 Leech Seed drain +5 late (3 windows in 2 corpora; t2k15-seed* labs) was not attempted; the Drain / Brick Break OFF second shapes are covered only by the lab above.

## pin1: the fmh1 SAtkDown2 pin and Dream Eater's crit-message gap (dre1 "Left")

Base: fold-e 3c69e04e9. Two commits, presentation timing only (no rule / damage / RNG / event-order change); both scenes.

**(0) fmh1 pin.** `tests/fmh1SAtkDown2AfterResult.test.ts` replays `fmh1-pl-{noheal,lefko}-on` through `labBackedStage` at ENGINE_RNG_SEED 3 (the `--match-damage` seed in the fmh1 `damage.txt`, not the lab's seed 1) and pins the BattleScript_SAtkDown2 `stats-change` command after the super-effective print: `seGateFrames` 2, `holdFrames` 4. With `SATK_DOWN2_AFTER_RESULT_{SE,PRINT}_ROWS` set to 0 both labs fail (the gate / hold are absent).

**(1) Dream Eater crit print.** Term: `BattleScript_DreamEaterWorked` runs the hit chain's `critmessage; waitmessage LONG; resultmessage; waitmessage LONG`, but the 2-row `CRIT_TO_RESULT_MESSAGE_HANDOFF_ROWS` only applied when the message's source label was `BattleScript_HitFromAtkAnimation`. After the crit print's wait the ROM spends one row on `resultmessage` and one on the next `waitmessage` before whatever follows: the SE print (crit -> SE first glyph 81 rows, the engine 79) or, with no effectiveness print (a neutral crit), the heal `healthbarupdate` (crit first glyph -> heal bar 84, the engine 83). `dreamEaterCritMessage()` gives the Dream Eater crit print the same 2 rows (crit hold 66 before an SE print, 70 where it also carries dre1's 4-row heal lead). Pinned in `tests/dre1DreamEaterHealLead.test.ts` (labs dre1-p{s,n}fl-{on,off}, ENGINE_RNG_SEED 2).

Labs (ENG - ROM, `--match-damage` seed 2, first-glyph rows; the chain into the Dream Eater print is already -1 from the upstream MoveUsedIsAsleep print, so -1 is the floor):

| lab | DE print +0x3b | faint SE 16 / print | PRINTS mass |
|---|---|---|---|
| dre1-psfl-on | -3 -> -1 | -2 -> 0 / -3 -> -1 | 293 -> 287 |
| dre1-pnfl-on | -3 -> -1 | -2 -> 0 / -3 -> -1 | 289 -> 285 |
| dre1-psfl-off | -2 -> -1 | (OFF has 2 SEs, exact) | 10 -> 4 |
| dre1-pnfl-off | -2 -> -1 | | 7 -> 3 |
| psdl / pndl / psfl-sub (no crit), psdl-off | unchanged | | unchanged |

ON SUMMARY (SE rows) psfl / pnfl: exact 1 -> 2, offset 25 -> 24, mass 1118 -> 1116 (the rest is Splash's missing body adapter, as dre1).

Corpora (`rescoreAll.sh` base tree = HEAD~1 snapshot in `.integration/pin1-basetree`, after = HEAD; `.integration/evidence/pin1/<corpus>-{base,after}`; every corpus aligned, 0 missing / 0 extra): T2 / T2X / T2Y / T2Z / T2W / T2V and the held-out T2U are **byte-identical** base -> after in both scenes (no corpus seed has a critical-hit Dream Eater). TOTAL exact / offset / mass, ON: T2 4653 / 1224 / 1772, T2X 2006 / 685 / 1282, T2Y 2060 / 514 / 861, T2Z 2355 / 663 / 1265, T2W 2932 / 1260 / 2402, T2V 1897 / 907 / 2305, T2U 1398 / 438 / 956; OFF: T2 956 / 177 / 298, T2X 385 / 121 / 308, T2Y 385 / 77 / 143, T2Z 468 / 84 / 179, T2W 511 / 118 / 220, T2V 433 / 109 / 973, T2U 347 / 76 / 244. Aligned seeds 25 / 12 x6 ON, 24 / 12 x6 OFF.

Census 0..199 (`lsd194Census.sh` HEAD vs HEAD~1): eventsDigest + error identical 200/200 in both scenes, type-sequence changes 0, 1 battle per scene with changed commands (the crit hold).

**Left:** (a) `dre1-psfk-on` (a crit Dream Eater that faints the target): the engine has the heal bar before the SE print (the ROM prints crit, SE, heal bar, "dream was eaten"), so its rows are not comparable until that event order is looked at (the engine's Dream Eater print is missing there); (b) the first message after the Dream Eater hp bar starts 1 row short of the hp chain (psdl, pnfl, psfl: -2 against SE 14 at -1), partly recovered by the dre1 lead on the heal bar, not chased; (c) the upstream MoveUsedIsAsleep+0x3 print is -2 in all dre1 labs; (d) no corpus seed contains a crit Dream Eater, so the gain is lab-only.

## lsd3 (integration lane, `src/` + `tests/`): t2k16 Next item 3, the gen:180 Leech Seed drain after the screen wore-off print

Base fold-e `9cee6a253`. Scene ON :8012 first, OFF :8014 for controls (nothing started or stopped). Presentation timing only (census eventsDigest identical); no battle-rule, damage, RNG or event-order change.

**Finding: the t2k16 note named the wrong head shape.** The three windows do not share an item chain. T2X s4827 d12 and d23 (+5 each) both sit after `BattleScript_SideStatusWoreOff`'s print (Light Screen / Reflect wearing off, the first end-turn print after the action's MoveEnd rows): ROM `SideStatusWoreOff+0x3` printstring -> `LeechSeedTurnDrain+0x7` is 96 rows in both (d12 558 -> 654, d23 351 -> 447), and the engine's drain command started 4 rows before the script row instead of the usual 9, so SE 180 (ROM 681 / 474), the eight SE 142, SE 179 and the "drained" print were all +5. The previous-command kinds in the t2k16 list (`prev=start`, `stat:239@move-animation`) were the window-chain labels, not the drain's predecessor. The third window, T2Z s5877 d4 (-4), is a different shape (below). Probes: `.integration/evidence/lsd3/probe/p/on/4827-d{12,23}.cmp.txt`, `probez/p/on/5877-d4.cmp.txt`.

**LANDED (commit `d285b9982`, typecheck fix `36e450450`): `endTurnWoreOffPrintCommand` (`battleResolutionPresentation.ts`, next to `LEECH_SEED_DRAIN_AFTER_ITEM_HEAL_EARLY_ROWS`).** A seeded drain whose previous command is the message of `BattleScript_SideStatusWoreOff` takes the existing `afterChainedEndTurnPrint` timing (`minimumFrames` and `launchLagFrames` minus `END_TURN_PRINT_AFTER_PRINT_ROWS` = 5; the same -5 the chained end-turn print before a drain already had, ptc1); the predicate is the wore-off script label, and it also applies to Scene OFF (the OFF drain's "drained" print was +5 in the same shape). No new constant.

**Lab** (`tools/integration/lsd3/makeLabs.py` -> `tools/battle-lab/lsd3-wore-{on,off}.json`; player Rattata Lv50 [Light Screen, Harden] with 252 Speed EVs, foe Rattata [Leech Seed]; turn 1 Light Screen, wore off at the end of turn 5 where the seeded player drains; turns 1 - 4 drain after MoveEnd rows and are the in-lab control). `labCompare.sh --match-damage --rows`, exact / offset / missing / extra, mass (damage equal in both): `lsd3-wore-on` SE 60 / 14 / 0 / 0 mass 58 -> **70 / 4 / 0 / 0 mass 8** (the four are the known D4 Harden SE 120 -2), PRINTS 25 / 1 mass 5 -> 26 / 0 mass 0; `lsd3-wore-off` SE 4 / 0 (unchanged), PRINTS 25 / 1 mass 5 -> **26 / 0 mass 0**. Pinned by `tests/lsd3WoreOffSeedDrain.test.ts` (SE 180 / 179 on the ROM rows of all five turns: 590 / 1698 / 2832 / 3966 / **5197**, 703 / ... / **5310**).

**Existing Leech Seed labs unchanged** (same exact / offset / mass as the ldl1 / fmh1 / etp1 sections): t2k15-seedself-on and -seedfoe-on 40 / 2 / 4 (prints 11 / 0), t2k15-seednone-on 47 / 3 / 6, t2k15-seedself-off SE 3 / 0, prints 13 / 4 mass 26 (same), fmh1-fo-seed-on 39 / 0, fmh1-pl-seed-on 42 / 0, fmh1-pl-seed-off SE 3 / 0, etp1-leechseed-on 25 / 0, etp1-leechseedc-on 26 / 0, etp1-leechseed-off 1 / 0 (fmh1-fo-seed-off: damage differs, NOSEED, as before). Tests run: ldl1 / ldw1 / lsd194 / lsd198 / lsd199 / ptc2 / gate6ScreenExpiry / aud250 / etp3 / hie7 / sag130 / iu120RowsMirror / randomRoundSoak* / lbrd (244 tests) green; nothing in `tests/helpers/iu120Rows.ts` or a move script was touched.

**Corpora** (`tools/integration/lsd3/score.sh TAG NAME SCENE` = shb1's `score.sh` into `.integration/evidence/lsd3/`; ON / OFF scored separately; exact / offset / mass; 0 missing / 0 extra everywhere; exact + offset unchanged in every corpus, so no seed dropped out of the TOTAL):

| corpus | ON base | ON after | OFF base | OFF after |
|---|---|---|---|---|
| T2 | 4,663 / 1,214 / 1,737 | same | 956 / 177 / 298 | same |
| T2X | 2,038 / 653 / 1,158 | **2,060 / 631 / 1,048** | 386 / 120 / 304 | **388 / 118 / 294** |
| T2Y | 2,060 / 514 / 861 | same | 385 / 77 / 143 | same |
| T2Z | 2,360 / 658 / 1,250 | same | 468 / 84 / 179 | same |
| T2W | 2,937 / 1,255 / 2,387 | same | 511 / 118 / 220 | same |
| T2V | 1,917 / 887 / 2,182 | same | 436 / 106 / 961 | same |
| T2U (held out, check only) | 1,407 / 429 / 929 | same | 350 / 73 / 232 | same |

Six-corpus ON mass 9,575 -> 9,465 (-110: the two T2X windows, own 100 + chained tail); OFF 2,105 -> 2,095. T2X moved by the move-animation SE class (-100), cry (-5) and battle-controller SE (-5); no other corpus row moved, so the shape never fires outside T2X in these seven corpora.

**Census** 0..199, both scenes (`lsd194Census.sh`, `rst197CensusDelta.py --digest`, base `9cee6a253` vs `d285b9982`): eventsDigest + error identical 200 / 200 in ON and OFF, no type-sequence change; two battles changed commands in each scene, both the drain command (218 -> 213, seeds 50 "SUNFLORA used LEECH SEED!" and 92 "WEEZING used FACADE!"). The `tree/` copies were deleted.

**Verification.** `npm run typecheck` clean (after narrowing the predicate's command type); `npm run test:gate` 361 files / 2,851 tests green; `npm run build` green. Tested code commit `36e450450` (tree `601f702d1`) on `worker/integration-20261128-234500`.

**Left.**
- T2Z s5877 d4 gen:180 **-4** (engine early): the drain follows a Giga Drain (mv 202) heal print (`AbsorbUpdateHp+0x14` message -> `AbsorbTryFainting` -> MoveEnd), ROM exec `LeechSeedTurnDrain+0x7` is command + 13 where the engine's launch lag is 9. One window, opposite sign, no lab: the next step is a Giga Drain / Mega Drain foe on a seeded player (drain-move heal message, then the end-turn drain). Do not widen the wore-off predicate to it.
- Other drain predecessors (a Safeguard / Mist wore-off print, `BattleScript_SafeguardEnds`, Wish) have the same end-turn print shape but no lab or corpus window; the predicate names only the screen wore-off label.
- Scene OFF `fmh1-fo-seed-off` still has a damage mismatch (not timing evidence).

## gdl1: the end-turn Leech Seed drain after a Giga Drain heal print — **LANDED by rec2 (b1de54766)**

Measurement step (ts lane; engine frozen at `dde454923`, base `a1b09901e`). The recipe is NOT committed to `src/`; it is `tools/integration/gdl1/recipe.patch` (+ `recipe-test.patch`, a Tier-1 pin), applied from the repo root with `git apply`. Everything below was measured with the recipe applied on a scratch worktree copy (`scratch/gdl1`), then the scratch change was reverted: `git diff a1b09901e -- src tests` is empty on the delivered branch.

**Labs** (`tools/integration/gdl1/makeLabs.py` from `wtl1-rain-player-on.json`; `tools/battle-lab/gdl1-{plgd,fogd}{,5}-{on,off}.json`). Both sides use Giga Drain (mv 202) against a Leech Seed target: `plgd` = the player drains, the foe seeded it earlier in the lab (Lv50, 2 turns, 9 hp changes); `fogd` = the foe drains a seeded player; the `5` variants are Lv5 with 3 turns (15 hp changes). Every lab matched an engine seed with `--match-damage` (`plgd` 89, `fogd` 1134, `fogd5` 1031; `plgd5` already matched without a seed). The first lab design (foe Harden, player at full HP) healed 0 (a zero-length bar) and was dropped; a 4-turn foe AI `[Leech Seed, Giga Drain]` made the engine foe diverge from the ROM on turn 3, so the foe labs stop at 2-3 turns.

**Source term.** In every lab turn the ROM runs `BattleScript_AbsorbUpdateHp` (printfromtable + waitmessage) -> `BattleScript_AbsorbTryFainting` (tryfaintmon x2, `goto MoveEnd`) -> `BattleScript_MoveEnd` -> `BattleScript_LeechSeedTurnDrain`: AbsorbTryFainting+0 -> MoveEnd+0 is **3 rows**, -> LeechSeedTurnDrain+0x7 ex2 (the animation row; SE 180) is **13 rows**. The engine's seeded-drain command starts 2 rows after the tryfaint (the two 1-row MoveEnd `sprite-visibility` commands) and its launch lag is `LEECH_SEED_DRAIN_LEGACY_LAG + 2 = 9`, so the exec row came at +11: the drain was **2 rows early** in both scenes (SE 180, the 8 SE 142 hits, SE 179 and the "drained" print in ON; the print alone in OFF).

**Recipe** (`recipe.patch`, `battleResolutionPresentation.ts`, +16 / -1): `afterDrainHealPrint` recognises "the two commands before the drain are `sprite-visibility`, the one before them is a `message` whose event is `BattleScript_AbsorbUpdateHp`" and the seeded-drain command then gets `minimumFrames + 2` (and `launchLagFrames` 9 + 2 when animated). It is checked after the idle-controller (ldw1) and wore-off (lsd3) predicates, so those keep their own rows. `recipe-test.patch` adds `tests/gdl1GigaDrainSeedDrain.test.ts` (ROM SE 180 / 179 rows of `gdl1-plgd-on` seed 89 and `gdl1-fogd-on` seed 1134; fails 2 / 2 without the recipe, passes with it).

**Labs, before -> after** (`labCompare.sh --match-damage --max-seed 2000`; SUMMARY exact / offset / missing / extra, mass; PRINTS):

| lab | ON SUMMARY before | ON after | OFF PRINTS before | OFF after |
|---|---|---|---|---|
| gdl1-plgd | 54 / 10 / 0 / 0, 20 | 64 / 0 / 0 / 0, 0 | 9 / 1, 2 | 10 / 0, 0 |
| gdl1-fogd | 54 / 10 / 0 / 0, 20 | 64 / 0 / 0 / 0, 0 | 9 / 1, 2 | 10 / 0, 0 |
| gdl1-plgd5 | 76 / 20 / 0 / 0, 40 | 96 / 0 / 0 / 0, 0 | 13 / 2, 4 | 15 / 0, 0 |
| gdl1-fogd5 | 76 / 20 / 0 / 0, 40 | 96 / 0 / 0 / 0, 0 | 13 / 2, 4 | 15 / 0, 0 |

(ON PRINTS go the same way, e.g. plgd 9 / 1 -> 10 / 0; OFF SUMMARY SE is 3 / 3 and 5 / 5 exact before and after: the OFF drain has no SE, only the "drained" print moved.) All eight labs are now exact in both scenes.

**Corpora** (`tools/integration/t2u1/score.sh`, ON / OFF scored separately; exact / offset / mass; 0 missing / 0 extra everywhere; base = `.integration/validation/sv-20261128/final-corpora/`, not re-scored):

| corpus (aligned seeds ON / OFF) | ON base | ON after | OFF base | OFF after |
|---|---|---|---|---|
| T2 (25 / 24) | 4,663 / 1,214 / 1,737 | same | 956 / 177 / 298 | same |
| T2X (12 / 12) | 2,060 / 631 / 1,048 | same | 388 / 118 / 294 | same |
| T2Y (12 / 12) | 2,064 / 510 / 839 | same | 385 / 77 / 143 | same |
| T2Z (12 / 12) | 2,360 / 658 / 1,250 | **2,370 / 648 / 1,210** | 468 / 84 / 179 | same |
| T2W (12 / 12) | 2,947 / 1,245 / 2,347 | same | 511 / 118 / 220 | same |
| T2V (12 / 12) | 1,917 / 887 / 2,182 | same | 436 / 106 / 961 | same |
| T2U (held out, check only; 12 / 12) | 1,407 / 429 / 929 | same | 350 / 73 / 232 | same |

Six-corpus (T2 .. T2V) ON mass 9,403 -> 9,363 (-40; T2U unchanged). T2Z moves only: SE 180 (-4 -> -2 in s5877 d4, and one -2 -> 0 in s6395), SE 142 (8 rows -4 -> -2 in s5877, 8 rows -2 -> 0 in s6395), SE 179 (-4 -> -2 and -2 -> 0). Scene OFF is identical in every corpus (no SE on the OFF drain).

**Census** 0..199, both scenes (`lsd194Census.sh` `HEAD:{on,off}` vs `WORKTREE:{on,off}`, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 in ON and OFF, type-sequence changes 0; commands 199 battles identical / 1 changed per scene (seed 92 "Foe VENUSAUR used GIGA DRAIN!": the drain command's timing, ON 218 -> 220 and OFF 44 -> 46 rows, the same +2). The `tree/` copies were deleted.

**Verification.** `npm run typecheck` clean on the scratch copy; related tests only (no full `npm test`, per the lane rules): gdl1 / ldl1 / ldw1 / lsd194 / lsd198 / lsd199 / lsd3 / ptc2 / aud250 / etp3 / hie7 / sag130 / iu120* / lbrd / gate6ScreenExpiryOrderReceipt / liveSpriteOrderHost / sep1HitSeedDrainGate / spriteOrderEventTransform / gate6CoverageManifest, 21 files / 171 tests green.

**Left.**
- T2Z s5877 d4 gen:180 is still **-2** (engine 1202, ROM 1204; the SE 142 x8 and SE 179 follow at -2), so that window's -4 was this term (-2, fixed) plus a second, unrelated -2. The heal's hp / message chain starts about 2 rows early after a long preceding hit bar (113 -> 83, 31 rows). A resisted Giga Drain (Charizard foe, scratch lab `gdl1-plnv`, not delivered) did NOT reproduce it: -2 on 20 rows, same as the other labs. Next step: a lab with a long hit bar (a big hit by the seeded side the turn before) rather than a drain-move message variant.
- The recipe keys on `BattleScript_AbsorbUpdateHp`'s print only; other drain-style heal prints (Dream Eater, Leech Life variants) and a Leech Seed drain after a drain move that faints the target are unlabbed.

## t2t1 (side lane, measurement only): seventh held-out corpus T2T, 12 fresh seeds per scene, master `a1b09901e` scored on all eight corpora; nothing landed

Base master `a1b09901e` (final engine `dde454923`; `git diff dde454923 a1b09901e -- src` is empty). T2U was partly exposed (three of its windows were used as leads on 2026-11-28), so T2T is the next fresh held-out corpus. **No `src/` or `tests/` change** (no test:gate / build / census / lab was run: nothing in the engine moves). Evidence (git-ignored): the corpus is in the MAIN checkout, `workspace/.integration/evidence/t2t1/corpus/` (ROM captures, `on.seeds` / `off.seeds`, `rejected/` empty), so the next run finds it; this worktree's `.integration/evidence/t2t1/` has the T2T rescore (`t2t/`, `t2t-{on,off}-scoreboard.{txt,json}`), the seven others as symlinks to `.integration/validation/sv-20261128/final-corpora/<c>` (same engine), `an-<c>/` (t2k4 chains for all eight), `classes-<c>.txt`, `detail-/permove-/repeats-<c>-{on,off}.txt`, `bigwin-<c>.txt`, `big3-<c>.txt` and the probes (`an-t2t/p/{on,off}/`, `an-t2u/p/on/2142-d4`, `an-t2z/p/on/5877-d4`).

Tools (committed): `tools/integration/t2t1/` = `drawSeeds.py` (seed 20261204, T2U added to the skip set), `candidates.txt`, `runq.sh SCENE CUTOFF [TARGET]`, `on.seeds`, `off.seeds`. Scoring and the t2k4 chain reuse the t2u1 scripts, now parameterized: `T2U1_OUT=.integration/evidence/t2t1 tools/integration/t2u1/score.sh t2t on|off CORPUS_DIR` (the optional third argument overrides the corpus table; `T2U1_OUT` redirects the output dir) and `T2U1_OUT=... tools/integration/t2u1/an.sh NAME SEEDS_DIR`; `d4share.py` / `cross.py` are used as is. Re-score any later engine on T2T with `tools/audio/rescoreAll.sh OUT /srv/pokebench/pokeemerald-factory-core/workspace/.integration/evidence/t2t1/corpus`.

**Method.** Draw: `random.Random(20261204)` over 1..9999, skipping Brain seeds (`seed % 49` in {26, 33}), every T2 / T2X / T2Y / T2Z / T2W (incl. spare 7441) / T2V / T2U seed and duplicates (`drawSeeds.py 60`; draw order 8033 129 5779 1358 3345 2825 1641 8651 9180 3338 6096 2882 9035 5496 ...). Capture exactly as t2u1 (`runq.sh`: `romDriveSeed.sh` chain kept only if stop = outcome, all states matched, no divergence, frozen timeline = drive; then the `aud248RunSeed.sh` sound pass). The 12 first candidates aligned in both scenes, no reject, no stall: **`8033 129 5779 1358 3345 2825 1641 8651 9180 3338 6096 2882`** (ON and OFF alike; ON 24 / 6 / 12 / 7 / .. decisions, seed 8033 24). Capture cost: 1.5 - 2.5 min per seed, one ON and one OFF queue in parallel (about 29 min for the corpus, in 330 s `runq` slices). Score: `score.sh` for T2T only (the other seven are the validation run's `final-corpora` numbers, same engine; re-running the T2U ON chain reproduced 1,836 / 929 and 423 / 232, so the pipeline is the same), then `an.sh` for all eight, t2k10 `classes.py`, t2k11 `detail.py` / `permove.py` / `repeats.py`, t2k12 `bigwin.py`, t2k14 `big3.py`, `d4share.py`, `cross.py`, `t2k4/probe.sh` for the ROM rows.

**(1) Totals, eight corpora, one engine (`dde454923` = master `a1b09901e`; exact / offset / missing / extra / mass).**

| corpus | scene | exact | offset | missing | extra | mass | matched rows | mass / matched |
|---|---|---|---|---|---|---|---|---|
| T2 (25 / 24 seeds) | ON | 4,663 | 1,214 | 0 | 0 | 1,737 | 5,877 | 0.30 |
| T2 | OFF | 956 | 177 | 0 | 0 | 298 | 1,133 | 0.26 |
| T2X (12) | ON | 2,060 | 631 | 0 | 0 | 1,048 | 2,691 | 0.39 |
| T2X | OFF | 388 | 118 | 0 | 0 | 294 | 506 | 0.58 |
| T2Y (12) | ON | 2,064 | 510 | 0 | 0 | 839 | 2,574 | 0.33 |
| T2Y | OFF | 385 | 77 | 0 | 0 | 143 | 462 | 0.31 |
| T2Z (12) | ON | 2,360 | 658 | 0 | 0 | 1,250 | 3,018 | 0.41 |
| T2Z | OFF | 468 | 84 | 0 | 0 | 179 | 552 | 0.32 |
| T2W (12) | ON | 2,947 | 1,245 | 0 | 0 | 2,347 | 4,192 | 0.56 |
| T2W | OFF | 511 | 118 | 0 | 0 | 220 | 629 | 0.35 |
| T2V (12) | ON | 1,917 | 887 | 0 | 0 | 2,182 | 2,804 | 0.78 |
| T2V | OFF | 436 | 106 | 0 | 0 | 961 | 542 | 1.77 |
| T2U (12) | ON | 1,407 | 429 | 0 | 0 | 929 | 1,836 | 0.51 |
| T2U | OFF | 350 | 73 | 0 | 0 | 232 | 423 | 0.55 |
| **T2T (12)** | **ON** | **1,788** | **445** | **0** | **0** | **1,510** | **2,233** | **0.68** |
| **T2T** | **OFF** | **434** | **70** | **0** | **0** | **420** | **504** | **0.83** |

Eight-corpus sums: ON mass 11,842 over 25,225 matched rows (0.47), OFF 2,747 over 4,751 (0.58). Missing / extra are 0 in all sixteen cells (no event-parity gap).

T2T is the first fresh corpus since the T2U / T2V tuning: ON 1,510 (0.68 per matched row; the tuned corpora are 0.30 - 0.56, T2U 0.51 after its tuning, T2V 0.78), OFF 420 (0.83). **It is concentrated in two seeds**: ON s3338 450 (one decision, d9) and s8651 453 (five windows, d4 / d7 / d8 / d10 / d12) are 60% of the mass, the other ten seeds are 607; OFF s3338 225 + s8651 94 = 319 of 420. No other seed is above 60 ON / 30 OFF (`bigwin-t2t.txt`: s5779 d1 37, s9180 d13 37, s6096 d7 36, s9180 d19 35, s2882 d11 30, s8033 d1 29, s8033 d10 27).

**D4 share (|step| <= 2, `d4share.py`; mass).**

| corpus | ON | OFF |
|---|---|---|
| T2 | 80% (1,390) | 65% (193) |
| T2X | 75% (785) | 38% (111) |
| T2Y | 68% (573) | 54% (77) |
| T2Z | 63% (793) | 46% (83) |
| T2W | 69% (1,619) | 52% (114) |
| T2V | 45% (983) | 8% (75) |
| T2U | 63% (587) | 24% (56) |
| **T2T** | **30% (447)** | **10% (43)** |

T2T: ON |step| 3-5 181 and above 5 882, OFF 72 and 305. The D4 part (447 ON, 43 OFF) is smaller than in any earlier corpus: the engine's phase error is near its floor and the remaining mass is a few large windows (above 5: s3338 d9 450 and s8651's -9 / -10 / -15 windows). D4 is not the lever.

**(2) Class table (t2k10; own window mass, ON for eight corpora, OFF for the three largest).**

| class | T2T ON | T2U ON | T2V ON | T2W ON | T2Z ON | T2Y ON | T2X ON | T2 ON | T2T OFF | T2U OFF | T2V OFF |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 07a move body first row | 494 | 420 | 1,396 | 988 | 497 | 404 | 473 | 732 | 0 | 0 | 0 |
| 07b status-application body | 466 | 10 | 85 | 246 | 28 | 3 | 90 | 71 | 0 | 0 | 0 |
| 05 end-of-turn tick / status animation | 242 | 138 | 188 | 33 | 112 | 86 | 60 | 118 | 0 | 0 | 0 |
| 03 hit SE 12 / 13 / 14 | 127 | 133 | 133 | 544 | 117 | 78 | 94 | 255 | 275 | 92 | 729 |
| 01a faint chain | 58 | 56 | 32 | 52 | 61 | 60 | 20 | 46 | 101 | 81 | 22 |
| 02 held-item / berry chain | 37 | 80 | 157 | 155 | 173 | 52 | 99 | 278 | 0 | 0 | 0 |
| 01b send-in / recall / party summary | 34 | 40 | 46 | 48 | 161 | 102 | 67 | 75 | 22 | 53 | 181 |
| 10 other bgm (all) | 22 | 3 | 23 | 1 | 0 | 2 | 0 | 2 | 5 | 3 | 5 |
| 09 SE 90 / hp command | 17 | 5 | 17 | 15 | 26 | 2 | 28 | 15 | 5 | 2 | 8 |
| 08 stat SE 239 / 245 | 10 | 5 | 11 | 20 | 38 | 30 | 75 | 21 | 12 | 1 | 16 |
| 06 two-turn charge / second turn | 3 | 39 | 94 | 245 | 34 | 16 | 42 | 59 | 0 | 0 | 0 |
| 04 Focus Punch | 0 | 0 | 0 | 0 | 3 | 4 | 0 | 65 | 0 | 0 | 0 |
| TOTAL | 1,510 | 929 | 2,182 | 2,347 | 1,250 | 839 | 1,048 | 1,737 | 420 | 232 | 961 |

(The T2U / T2V / ... columns are the final engine's, so they differ from the t2u1 table, which was fold-b.) T2T class 07b is one window (s3338 d9, 450 of 466) and 07a / 03 OFF's 225 of 275 is the same window's OFF half; class 05 has six windows (below). OFF has no 07a / 05 / 02 / 06 / 07b mass in T2T either: its 420 is class 03 (275: s3338 225), 01a (101: s8651 d4 cry@faint +16, 75), 01b 22, 08 12.

**|step| >= 3 windows by cause (T2T; `bigwin-t2t.txt` / `big3-t2t.txt`; engine - ROM, negative = engine early; mass in rows; probes below).** The scoreboard's `body:<MOVE>` tag is the last named move: for a window that starts at a status / general-animation command it can be stale (s8651 d4 "ROLLOUT", d8 "ANCIENT_POWER").

ON (1,510):
- **s3338 d9, 450: the foe's Brick Break after the player's OHKO move is stopped by Sturdy, -75 x 6 rows** (`body:BRICK_BREAK`, SE 122 / SE 123 / SE 12, SE 16 faint; prev=start). OFF the same decision: `ctl-hit:12@move-animation` -75 x 3 rows, 225. Both scenes, one seed.
- **s8651 d7, 119: Light Screen (foe) after a confusion-curing berry, -10 x 11 rows** (SE 207, then the rest of the decision). T2V s2746 d20 has a +3 x 1 Light Screen window: not shared. **s8651 d8, 90: the foe's Leech Seed (move 73) after a faint, a send-in and a poison tick, -15 / -16 x 6 rows** (SE 169 / SE 167). **s8651 d4, 102: pre-move confusion print of a Rollout-locked foe, -9 x 6 rows**, then OFF-shared `cry@faint` +16 / party summary -8 (below). **s8651 d12, 80: the end-turn Leech Seed drain `gen:180` after a Toxic tick, -8 x 10 rows**; **s8651 d10, 42: the poison tick `gen:148` after a Leech Seed drain's SE 179, -7 x 6 rows**; s2825 d20 the same shape -4 x 6 (18).
- **s6096 d7, 36: the Lum / chosen-status cure berry after a burn, `gen:152` +4 x 9 rows.** Shared (below).
- **s9180 d13, 36: Ingrain's end-turn heal (SE 142 x 8 / SE 179, tag `gen:142`) after an `hp` row, -5 x 9 rows** (one corpus; the drain-like SE chain is Ingrain's here).
- **First move body after a `cry@switch-in`** s5779 d1 BODY_SLAM -3 x 3 (+24 tail), s8033 d1 SKY_UPPERCUT -3 x 7 (21), s1641 d1 EARTHQUAKE -5 x 1: three seeds, shared (below).
- `cry@faint` -5 .. -7 x 2 rows (s129 d3, s2882 d11, s2882 d3, s6096 d12; 10 each), `bgm` -18 x 1 (s9180 d19), party summary +4 x 8 (s2882 d3), -8 x 3 (s8651 d4): inside the usual `cry@faint` / summary spread.

OFF (420): **s3338 d9 `ctl-hit:12` -75 (225)**, **s8651 d4 `cry@faint` +16 x 5 rows (75; ON +16 x 2 = 12)**, s8651 d8 / s5779 d6 hit SE 13 -4 x 3 (12 each), s9180 d19 hit SE 13 +3 and `bgm` -4 (10), s2882 d11 `cry@faint` -4 (10), s129 d3 `cry@faint` -5 (10), s5779 / s8033 d1 hit SE 13 -4 x 1 after a switch-in cry (4 each).

**(3) Missing / extra.** None in any of the 16 cells.

**Probes (ROM `script` rows vs engine cmdtrace, `tools/integration/t2k4/probe.sh`; frames from the segment's commit; `an-t2t/p/{on,off}/`).**
- **s3338 d9 ON / OFF (Sturdy stops an OHKO move, then the foe's Brick Break).** ROM (player's move 12): `EffectOHKO+0x2 ex1` 8, `SturdyPreventsOHKO+0x0` 36, `+0x6 ex1` 69 (the print starts), `+0x6 ex0` 106 (print done), **`MoveEnd+0x0` 171 (65 rows later)**, `EffectBrickBreak+0x0` 179, `BrickBreakAnim+0x0` 219, SE 122 at 247, SE 123 337, SE 12 at 377, faint SE 16 at 583. Engine: message 9 / 70, sprite-visibility 106 / 107, the foe's attack-string message 108, move-animation command 137 (`bodyLead=7`), SE 122 at 172 (**-75**), SE 123 262 (-75), SE 12 302 (-75), SE 16 508 (-75). The first rows (`BerryStatRaise` SE 5 x5, the print at 70 = ROM 69) are exact; the engine goes from the Sturdy print's end (106) to the next action's attack string in 2 rows where the ROM spends **65 rows** (the script's `printstring; pause B_WAIT_TIME_LONG; goto MoveEnd`, `battle_scripts_1.s:4066-4070`), plus about 10 rows more before the Brick Break animation (ROM `EffectBrickBreak+0x0` 179 -> anim 219 = 40, engine 108 -> 137 = 29). OFF the same (SE 12 -75, later SE 5 -85 .. -92: the carry grows through the decision's party-select SEs).
- **s8651 d12 ON (Leech Seed drain after a Toxic tick).** ROM Toxic tick hp row, then `LeechSeedTurnDrain+0x7 ex1` at 1021, SE 180 at 1056, SE 142 chain, SE 179 at 1169; engine: poison `status-animation` 933, `hp` 1004, general-animation LEECH_SEED_DRAIN command **1012** (= ROM +0x7 - 9), SE 180 at 1048 (**-8**), SE 142, SE 179 at 1161 (-8). The 9 is the engine's `LEECH_SEED_DRAIN_LEGACY_LAG + 2` pre-roll; there the controller is idle (the poison tick's own script ended with its SE drained), like the weather / send-in drains ldw1 fixed.
- **s8651 d8 ON (the foe's Leech Seed after a faint).** ROM `DoTurnDmgEnd+0x0` 1517, **`EffectLeechSeed+0x0` 1523**, `+0x2 ex2` 1525, `DoLeechSeed+0x0` 1590, SE 169 at 1598 / 1608 / 1618, SE 167 from 1632; engine: the new turn's first message at **1510 (13 early)**, move-animation command 1539 (`bodyLead=36`), SE 169 at 1582 (**-16**), SE 167 from 1616 (-16 / -15). The turn begins 13 rows early (ROM: poison tick `DoTurnDmg+0x0` 1476 -> `DoTurnDmgEnd` 1501 / 1506 / 1511 / 1517 -> move script 1523; engine turn-end command 1475, SE 5 x3 at 1491 / 1498 / 1501, message 1510), and the body's SE age is 3 rows shorter on top. The faint replacement's SE 15 before it is also early (1212 vs ROM 1234).
- **s8651 d7 ON (Light Screen after a confusion-curing berry).** ROM `BerryCureConfusionRet+0xa` 852 -> 909, `MoveEnd+0x6` 975, `EffectLightScreen+0x0` 980, `+0x2 ex2` 982 -> 1014, `PrintReflectLightScreenSafeguardString+0x1 ex2` 1018, SE 207 at 1042; engine: berry chain exact (SE 152 x3, SE 228, SE 102 at 815), message 973, move-animation command 1004 (`bodyLead=3`), SE 207 at 1032 (**-10**).
- **s8651 d4 ON (Rollout-locked, confused foe).** ROM: `MoveEnd+0x9` -8 / 0, `EffectRollout+0x0` 6, `MoveUsedIsConfused+0x0` 7, `+0x3 ex2` 8 (print), `+0x3 ex0` 32, **`+0xc ex2` 97** (status animation), SE 176 at 100 / 114 / .. / 170; engine: message at 0, status-animation command **88**, SE 176 at 91 (**-9**), SE 13 (self hit) 288 vs 298 (-10). The engine's print + wait is 9 rows shorter than `EffectRollout` -> `MoveUsedIsConfused` -> print -> `waitmessage LONG` (6 + 1 + 24 + 64 = 97). T2V (`body:ROLLOUT` +3, one window) is not the same size.
- **s6096 d7 ON and T2U s2142 d4 ON (cure berry after a status-application move).** s6096: Flamethrower burn, `UpdateEffectStatusIconRet+0x2` 567, engine `status` command 570 (min 32), ROM `BerryCureChosenStatusRet+0x7 ex1` **576**, SE 152 at 584 / 616 / 648, SE 228 680, SE 102 752; engine SE 152 at 588 / 620 / 652, SE 228 684, SE 102 756 (**+4 each**). T2U s2142 d4 (Thunderbolt paralysis): `UpdateEffectStatusIconRet+0x2` 1004, engine `status` 1007, ROM `+0x7 ex1` 1013, SE 152 at 1021 / 1053 / 1085, engine 1025 / 1057 / 1089 (**+4 each**, the same offsets). The ROM's SE is exec + 8, the engine's is the `status` command + 18, and that command leads the exec row by 6.
- **s9180 d13 ON (Ingrain heal after an `hp` row).** ROM SE 142 at 743 / 749 .., SE 179 at 838; engine general-animation INGRAIN_HEAL 705 (min 198), SE 142 at 739 (**-4**), SE 179 at 834 (-4).
- **s8651 d4 OFF (faint after a Double Kick kill).** ROM SE 16 at 562, engine 577 (**+15**); the summary SE 114 at 638 vs 653 (+15), SE 15 794 vs 809 (+15). ON the same decision is SE 16 673 vs 667 (+6) and SE 114 -2: the Scene OFF faint chain after a *multi-hit* kill (`MultiHitPrintStrings` ran in front of `FaintTarget`) is 15 rows long.

**(4) Shared mechanisms (two or more corpora; `cross.py .integration/evidence/t2t1 2` over the eight `big3-<c>.txt`; own mass, tails excluded).**
- (a) **End-turn animation chain (class 05) starts 3 - 10 early after another end-turn row**: Leech Seed drain `gen:180` -8 (T2T s8651 d12, prev=`gen:148` tick), -10 (T2U s2058 d2, prev = Confuse Ray body + berry), -4 (T2Z s5877 d4, prev = a hit SE 12; not probed, listed by the shape): own 220 in three corpora; poison / burn tick `gen:148` -7 / -4 (T2T s8651 d10, s2825 d20, both prev = `gen:179`, the drain's last SE), -6 x 3 (T2V s5090, prev = `gen:127`), -3 (T2U s2865 d2, prev = Future Sight): own 192 in three corpora, four of the six windows 6 rows long. The probe (s8651 d12) shows the engine's drain command exactly 9 rows before its exec row, i.e. the non-idle pre-roll.
- (b) **Cure berry after a status-application move (`gen:152` +4)**: T2T s6096 d7 (36), T2U s2142 d4 (20), s1532 d2 (26), s733 d24 (20): four windows, five seeds, two corpora, always +4 across the whole SE 152 / 228 / 102 chain (probed in T2T and T2U). `cross.py` shows `gen:152` with 13 windows in six corpora (+3 / +4 x 6, -3 x 3, -4 .. -8): this +4 subset is one shape.
- (c) **First move body after a `cry@switch-in`**: -3 in four windows (T2T s5779 d1, s8033 d1; T2Z s5877 d1 SLUDGE_BOMB x 19 rows 57; T2W s2299 d1), -5 (T2T s1641), -4 (T2V s192), -13 (T2V s7770, the Baton Pass carry) and +3 (T2V s4941): not one constant; the -3 group's own is 90 (T2Z s5877 d1 is 57 of it).
- (d) **Party summary after a faint (OFF, `ctl-chain:114@party-summary`)**: -11 .. +8 in seven windows over five corpora (T2T s8651 d4 -8, s5779 d6 +5, s2882 d3 +4), own 198: signed, not a constant. **`cry@faint`** (27 ON windows in seven corpora, 19 OFF windows in eight, -15 .. +16): signed, D4-sized, not a constant. **Dig / BODY_SLAM / EARTHQUAKE** windows (14 / 7 / 8) signed. **OFF `ctl-hit:13@move-animation`** (25 windows, six corpora, own 867, mostly the T2V Wish chain and hit SE 13 -4): T2T adds three small ones (s5779 d6 and s8651 d8 -4 x 3, s9180 d19 +3 x 3; 33 own).
- (e) The Light Screen / Rollout / Leech Seed windows of s8651 and the Sturdy window of s3338 are one seed each.

**(5) Next (ranked; expected deltas are ON unless stated).** The shared items first, then the largest single window; every item has a probe above and is a source-level lead, not a landed rule.

1. **End-turn Leech Seed drain / poison tick pre-roll (shared (a); T2T s8651 d12 80, d10 42, s2825 d20 18; T2U s2058 d2 100, s2865 d2 18; T2V s5090 x3 133; T2Z s5877 d4 40).** Site: `battleResolutionPresentation.ts` ~8346-8375, `afterIdleController` (a `general-animation` weather-continues or a `switch-in` predecessor) chooses `drainMinimumFrames - LEECH_SEED_DRAIN_IDLE_CONTROLLER_EARLY_ROWS` (9, :4282, ldw1) and launch lag 0; the T2T / T2U drains follow a `gen:148` tick's `hp` row (a status-animation then hp), a Confuse Ray + berry, and a hit. Suspected: the predecessor test is too narrow, the end-turn status-damage tick (`DoTurnDmg`, whose `Cmd_end` also drained its SE) and a cure-berry script belong in it. The -6 / -7 / -4 `gen:148` windows after `gen:179` / `gen:127` want the same check at the tick's own lead (`END_TURN_STATUS_DAMAGE_LEAD_ROWS`, :1840). Confirm with two labs (Leech Seed drain after a Toxic tick; poison tick after a Leech Seed drain) before changing. Expected delta -250 .. -350 (T2T -140, T2U -120, T2V -130 if the tick part holds, T2Z -40).
2. **Sturdy stops an OHKO move: the trailing `pause B_WAIT_TIME_LONG` (65 rows) is missing, both scenes (T2T s3338 d9: ON 450 + OFF 225 = 675; the largest window of the eight corpora).** Site: `messageTimingFromSourceProvenance` (`battleResolutionPresentation.ts:1818-1862`) derives a print's hold only from a following `B_SCR_OP_WAITMESSAGE B_WAIT_TIME_LONG`; `BattleScript_SturdyPreventsOHKO` (`battle_scripts_1.s:4066`) is `pause SHORT; printstring PKMNPROTECTEDBY; pause LONG; goto MoveEnd`, so the print gets the default timing. Sibling scripts with the same `printstring; pause LONG` tail (`BattleScript_DampStopsExplosion` :4072 and its neighbours) have no corpus window. Plus about 10 rows the ROM spends from the next action's `EffectBrickBreak` to its animation that the probe attributes to the foe's attack-string / animation lead (re-measure after the pause). One seed, but the shape is deterministic (Sturdy holder vs Fissure / Guillotine / Horn Drill); a ROM lab (`overrides.parties`, Sturdy defender, OHKO move) is cheap. Expected delta: ON -400 .. -450, OFF -225 (T2T OFF 420 -> about 195).
3. **Cure berry after a status-application move: SE 152 chain +4 (shared (b); T2T 36, T2U 66).** Site: the `status` command that clears the status for a `BerryCureChosenStatusRet` berry after `UpdateEffectStatusIconRet` (`battleResolutionPresentation.ts:2729-2760`, sac2 / psn2 fitted the confusion and poison shapes that run after `MoveEnd`; this is the after-status-icon shape): ROM exec (`+0x7`) is 6 rows after the engine's `status` command and the SE is exec + 8, the engine's first SE is command + 18; the HELD_ITEM_EFFECT command's first row should be 4 earlier relative to the status command. Expected delta -100 (the windows are 5 - 9 rows long, 20 - 36 each).
4. **Scene OFF faint chain after a multi-hit kill: SE 16 +15 (s8651 d4 OFF 75; ON +6 x 2 rows 12).** Site: the Scene OFF `faint` command's lead behind a `MultiHitPrintStrings` tail (`BattleScript_MultiHitPrintStrings` -> `FaintTarget`; the ON path is only +6). One seed, OFF only; confirm with a Double Kick / Fury Attack kill lab in OFF. Expected delta OFF -75.
5. **Leech Seed move body after a faint and send-in: the turn starts 13 rows early (ROM `DoTurnDmgEnd` -> `EffectLeechSeed+0x0` 1523, engine message 1510) and the body's SE age is 3 short on top (s8651 d8, 90 own; T2U s2058 d1 -9 / -11 is the same body early, after a hit).** Two Leech Seed windows at -9 .. -16 in two corpora with different predecessors: the shape is not clean yet. Next measurement: a Scene ON lab of the foe's Leech Seed as the first action of a turn after a PSN tick and a faint replacement, and `LSE2_BODY_LEAD_MOVE_IDS` (`battleResolutionPresentation.ts:3248`) against T2U s2058 d1.
6. **First move body after a `cry@switch-in`: -3 (shared (c); T2T s5779 d1, s8033 d1; T2Z s5877 d1; T2W s2299 d1; own 90).** Site: the body's first-row age after a `switch-in` cry command (the default `bodyLead` path in `battleResolutionPresentationRender.ts` for a move command whose previous command is a `cry`); only a rule if the -3 group is cleanly separable from -4 / -5 / +3 (not yet: 4 of 9 windows). Expected delta -90 if clean.
7. **Small, one seed each, not proposed to land:** Light Screen -10 after a confusion berry (s8651 d7, 119: T2V's Light Screen is +3), Rollout-locked confusion print -9 (s8651 d4, 102: the 6 + 1 + 24 + 64 = 97 chain vs the engine's 88), Ingrain end-turn heal -4 / -5 x 9 (s9180 d13, 36), `bgm` -18 x 1 (s9180 d19).

**Already measured negative, landed, or out of scope (not re-proposed).** D4 / VBlank phase (T2T D4 mass 447 ON, 43 OFF: below every earlier corpus; the T2T total is two seeds, 60% of ON mass); the t2k16 Next list's landings (lsd3 Leech Seed after a wore-off print, shb1, dig1, fmh1, pin1) which stay in their sections; the signed `cry@faint`, Dig, party-summary-after-faint and OFF hit-SE windows listed under (4) d.

**Scratch measurement.** None; no `recipe.patch`. Probe artifacts are in `.integration/evidence/t2t1/an-t2t/p/` (and `an-t2u/p/on/2142-d4`, `an-t2z/p/on/5877-d4`, which was probed only to confirm the +4 / drain shapes).

**Verification.** Measurement / tooling-only step ("Evidence, test, or tooling only" with no production module changed): `git diff a1b09901e -- src tests` empty; the committed files are `tools/integration/t2t1/` (new) and `tools/integration/t2u1/{score.sh,an.sh}` (an optional corpus argument and `T2U1_OUT`, default behaviour unchanged) plus this section; no ledger or handoff file edited (PROGRESS.md / ISSUES.md / ROADMAP.md / PAPERCUTS.md / `docs/cax31-session-handoff.md` untouched); no test:gate / build / census / `npm test` run (the step excludes them: nothing in the engine moved). The numbers are rescores of the committed engine; the capture is ROM-only.

## hbt1 (integration lane, measurement only; Scene ON first, OFF checked): the Heal Bell tail -> next action (dig1 "Left", ISSUES #219) — **LANDED by rec2 (f4644ba61)**

Base a1b09901e (engine `dde454923`, ENGINE_BUILD eb-5bb4335eb7e2891d). **The recipe is not landed: `git diff a1b09901e -- src tests` is empty.** Ready to apply from the repository root: `git apply workspace/tools/integration/hbt1/recipe.patch` (src, +17 / -1 in `battleResolutionPresentation.ts`) and `git apply workspace/tools/integration/hbt1/recipe-test.patch` (the Tier-1 pin `tests/hbt1HealBellTail.test.ts`, 4 tests: fails 3 / 3 labs groups on the base, green with the recipe). Both were `git apply --check`ed on the clean tree. Every number below was measured WITH the recipe applied on a scratch copy, which was then reverted.

**Source term.** The ROM's rows after the Heal Bell animation are `BattleScript_EffectHealBell+0xc` (print) -> `CheckHealBellMon2Unaffected+0x0` -> `BattleScript_PartyHealEnd+0x0` / `+0x2` -> `BattleScript_MoveEnd+0x0` -> the next action's first row (lab dig1-foe-bellctl-on: icon row 400, MoveEnd 407, `EffectDefenseUp+0` 414, used print 419). The engine's anchor is the `status-icon-update` of `BattleScript_PartyHealEnd` (the engine's `actionTransitionPauseFrames` anchor, ex 76, next receipt ex 80); the generic trn176 count (13 pause frames) puts the next print 4 rows early for every next action: a plain move (Harden, Tackle, the Dig strike) -4 in both scenes. dig1's lab already showed the Dig strike -4, the charge turn -3 and a plain Harden -4, i.e. it is the Heal Bell tail and not Dig.

**Recipe** (`actionTransitionPauseFrames`, new `healBellTailRows(nextPrint, sceneOn, iconSecondRow)`): for an anchor with `sourceLabel === "BattleScript_PartyHealEnd"` add rows to the pause by the next action's first print:
- `STRINGID_USEDMOVE` (plain move, strike): +4 in both scenes; the Dig charge opener (`STRINGID_EMPTYSTRING3`): +4 Scene OFF, +3 Scene ON (`iconSecondRow` already adds the status icon's second row before a pre-move print, so the 4 are 4 - 1);
- Scene ON `STRINGID_PKMNINLOVE`: +3 (the same composition; one corpus window, T2W s2299 d25: -3 -> 0, no lab);
- Scene ON `STRINGID_PKMNFASTASLEEP`: +1 (lab hbt1-asleep-foe-on SE 197 -1 -> 0 in both asleep turns, and T2Z s5877 d12 -1 -> 0);
- every other next print, and Scene OFF's pre-move prints: 0 (unmeasured). A first draft with a flat +4 for all prints put the asleep window at +3 and the in-love window at +1 (T2Z 1,250 -> 1,252), which is why the term is per print.

**Labs** (`labCompare.sh --match-damage [--max-seed 600] --rows`, ON first, ROM captures reused between the base and recipe runs; SE mass = sum |ENG - ROM|). dig1's existing Heal Bell labs (`dig1-{player,foe}-{bell,bellctl}-{on,off}`, Heal Bell -> Dig / Harden, both sides, both scenes) plus new `tools/battle-lab/hbt1-*.json` from `tools/integration/hbt1/makeLabs.py` (`hbt1-tackle-{player,foe}-{on,off}`: Heal Bell -> Tackle, damage matched by seed 204 / 562; `hbt1-asleep-foe-{on,off}`: the player Tackles then Heal Bells, the foe Rests then is asleep):

| lab | SE before -> after (mass) | note |
|---|---|---|
| dig1-player-bell-on | 69 -> 5 | residual: the turn-4 Heal Bell after a Dig charge turn +1 (5 SE, separate term) |
| dig1-foe-bell-on | 38 -> **0** | exact (27 / 27) |
| dig1-player-bellctl-on / dig1-foe-bellctl-on | 42 -> 6 / 42 -> 6 | Harden SE 120 +0; the residual is the second SE 120 -2 (the known unnamed Harden term, 3 rows per lab) |
| dig1-player-bell-off | 24 -> **0** | damage differs on hit 2 (ROM -36 / ENG -40, NOSEED), so only the first SE 13 is clean timing evidence |
| dig1-foe-bell-off / dig1-player-bellctl-off / dig1-foe-bellctl-off | 4 -> **0** / 12 -> **0** / 12 -> **0** | exact |
| hbt1-tackle-player-on / -foe-on | 54 -> 42 / 54 -> 42, print mass 12 -> **0** | the residual is Tackle's own SE 139 missing (no body adapter) and SE 13 -14 behind it |
| hbt1-tackle-player-off / -foe-off | 12 -> **0** / 12 -> **0** | exact; prints 12 -> 0 |
| hbt1-asleep-foe-on | 37 -> 35 | SE 197 (sleep animation) +0 both turns; residual Tackle SE 139 / 13 and the Rest SE 197 -21 |
| hbt1-asleep-foe-off | 0 -> 0 | one SE only |

**Corpora** (`tools/integration/t2u1/score.sh NAME on|off`, ON and OFF scored separately; base = `.integration/validation/sv-20261128/final-corpora`; exact / offset / mass, 0 missing / 0 extra everywhere; evidence `.integration/evidence/hbt1b` (OFF and the first ON run) and `hbt1c` (final ON run), each seven corpora). Aligned seeds unchanged: T2 25 ON / 24 OFF, the others 12 / 12.

| corpus | ON base | ON after | OFF base | OFF after |
|---|---|---|---|---|
| T2 | 4,663 / 1,214 / 1,737 | same | 956 / 177 / 298 | same |
| T2X | 2,060 / 631 / 1,048 | same | 388 / 118 / 294 | same |
| T2Y | 2,064 / 510 / 839 | same | 385 / 77 / 143 | same |
| T2Z | 2,360 / 658 / 1,250 | **2,361 / 657 / 1,249** | 468 / 84 / 179 | same |
| T2W | 2,947 / 1,245 / 2,347 | **2,959 / 1,233 / 2,302** | 511 / 118 / 220 | **513 / 116 / 212** |
| T2V | 1,917 / 887 / 2,182 | same | 436 / 106 / 961 | same |
| T2U (held out, check only) | 1,407 / 429 / 929 | same | 350 / 73 / 232 | same |

Six-corpus ON mass 9,403 -> 9,357 (-46), OFF 2,095 -> 2,087 (-8); T2U unchanged. Only seeds T2W s2299 (ON, OFF) and T2Z s5877 (ON) move (`tools/integration/hbt1/rowDiff.py BASE AFTER SEED SCENE` lists the changed rows): T2W s2299 ON res17 SE 141 / 13 -4 -> 0, res21 the Dig strike and the Heal Bell SE 141 / 13 / 152 x3 / 228 / 102 -4 -> 0 (the dig1 d17 / d21 windows), res25 the Attract SE 212 x3 -3 -> 0; OFF res17 / res21 SE 13 -4 -> 0; T2Z s5877 res12 SE 197 -1 -> 0. No row got worse.

**Census** 0..199 (`lsd194Census.sh` WORKTREE vs HEAD, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 in ON and OFF, 0 type-sequence changes. Changed commands: ON 5 battles (the histogram names seeds 54, 86, 144, 179; all the pause `move-animation` command right after a Heal Bell's status-icon command, 4 frames longer; seed 86 is the +1 asleep case), OFF 4 battles (the histogram names seeds 54, 144, 179; the same pause, 4 frames; the asleep term is Scene ON only, so the OFF arm was run on the +4 draft whose OFF code path is identical to the final recipe's).

**Verification.** `npm run typecheck` clean with the recipe. Tests run with the recipe and the pin applied (140 files, 4,832 tests green, 2 vitest workers): `tests/hbt1HealBellTail.test.ts` plus every test file mentioning actionTransition / trn176 / trn178 / trn181 / dig1 / chg4 / iu120 / Heal Bell / sleep (the presentation timing pins, `iu120RowsMirror`, `playableAnimationIntegration`, `pau1TimingPauseMark`, `spriteOrderAbsInvRoutes`, ...). Not run (no src/tests change was committed): the full `npm test` / `npm run build`; the lander must run them.

**Left.**
- Harden's second SE 120 -2 (dig1-*-bellctl-on, every Harden in the labs, with or without a Heal Bell): the unnamed Harden term.
- dig1-player-bell-on turn-4 Heal Bell after a Dig charge turn +1 (5 SE rows; the foe lab is exact): a charge-turn -> next-turn boundary term, player side only.
- Scene OFF "is in love" / "fast asleep" / other pre-move prints after Heal Bell: no lab; the recipe leaves them at 0.
- dig1's other windows (Fake Out failure -> strike, T2X s1328 d4 / d16; charge-after-hit) are untouched.

## sty1 (side lane): Sturdy stops an OHKO move (`BattleScript_SturdyPreventsOHKO`), `printstring; pause B_WAIT_TIME_LONG`, both scenes; RECIPE ONLY (2 edits in `battleResolutionPresentation.ts`, `tools/integration/sty1/recipe.patch`; the worker committed them on its branch after the freeze, so the supervisor moved them into the recipe and did not merge src; needs typecheck + test:gate + full suite + a Tier-1 pin on landing) — **LANDED by rec2 (259cc6105)**

Step from t2t1 "Next" item 2 (T2T s3338 d9: ON 450 + OFF 225). T2T is held out: the shape was reproduced and fitted on ROM labs only.

**Labs** (`tools/battle-lab/sty1-fis-{player,foe}-{on,off}.json`; level 50, Machop with Fissure x4 vs Geodude `abilitySlot` 1 = Sturdy with Brick Break x4; player-side and foe-side OHKO user; `labCompare.sh --match-damage --max-seed 600`, engine seeds 34 / 53). ROM: `EffectOHKO+0x2` print 30, `SturdyPreventsOHKO+0x6` print 88 (92 when the foe is the user), the pause ends at exec row 187, MoveEnd 188, `EffectBrickBreak+0x9` print 200 (Tackle follow-ups in the first draft: 201). Before the edit the engine's next action printed 76 rows early (ROM 201 vs ENG 125).

**Source rows.** `BattleScript_SturdyPreventsOHKO` (`battle_scripts_1.s:4066`): `pause SHORT; printstring STRINGID_PKMNPROTECTEDBY; pause LONG; goto MoveEnd`. `Cmd_pause` only counts once the print's exec flags clear, so the pause holds like `waitmessage LONG` (print done + 64 + 1). The only other `printstring; pause LONG` in `battle_scripts_1.s` is `BattleScript_DampStopsExplosion` (:4072).

**Recipe (committed, 2 lines).** (1) `messageTimingFromSourceProvenance`: a print followed by `B_SCR_OP_PAUSE B_WAIT_TIME_LONG` returns `WAITMESSAGE_LONG_TIMING` (the engine's default hold left 64 rows out of the 76). (2) `actionTransitionPauseFrames`: the anchor print's wait is also read from a following `B_SCR_OP_PAUSE` (`ACTION_TRANSITION_WAIT_ROWS`), so the next action's attack string gets the usual MoveEnd / action-transition rows (the other 12; without it the transition pause returned null).

**Labs after the recipe:** all four exact (Scene ON: prints 30 / 88|92 / 200 and SE 122 / 122 / 123 / 13 at +0, 8 of 8 SE exact; Scene OFF: SE 13 +0, 2 of 2, prints exact) in both directions, damage matched.

**Corpora** (`T2U1_OUT=.integration/evidence/sty1 tools/integration/t2u1/score.sh NAME on|off CORPUS`, the corpora live in the main checkout's `.integration/evidence/`; TOTAL = exact / offset / missing / extra / mass): T2, T2X, T2Y, T2Z, T2W, T2V (tuning) and T2U (check), ON and OFF: **identical to the base** (`sv-20261128/final-corpora`: T2 4663/1214/0/0/1737 ON, 956/177/0/0/298 OFF; T2X 1048 / 294; T2Y 839 / 143; T2Z 1250 / 179; T2W 2347 / 220; T2V 2182 / 961; T2U 929 / 232). **T2T (final check): ON 1510 -> 1060 (-450, exact 1788 -> 1794), OFF 420 -> 195 (-225, exact 434 -> 437), 0 missing / 0 extra**: exactly the predicted deltas; the tail ~10 rows the t2t1 note expected turned out to be the action-transition rows of edit (2).

**Census** 0..199 both scenes (`lsd194Census.sh` 78c21c1cf vs HEAD, `rst197CensusDelta.py`): eventsDigest + error identical 200 / 200 (ON and OFF), type-sequence changes 0; 1 battle changed in each scene (seed 128, a Foe Steelix's Explosion into a Damp holder: one command +64 rows, the `DampStopsExplosion` print; commands 63790 ON / 62420 OFF, 199 identical).

**Damp sibling** (labs `sty1-damp-{player,foe}-{on,off}.json`, Psyduck vs Machop Explosion): the same pause-sized change lands (the move-end receipts move 1149 -> 1213, ROM MoveEnd ~1215), but the lab's trace is not button-aligned for that long 2-page print (the ROM print waits for the lab's A press at ~1123), so the lab's PRINTS line keeps a -98 mispairing both before and after the edit; Damp is **not** claimed exact. A Damp lab needs its A presses re-timed (print ~245 + page wait).

**Verification.** `npx vitest run` of the 6 test files that touch the changed functions (75 passed), `npm run test:smoke` (448 passed) and `npm run build` green; the full `npm test` / `test:gate` were not run (step brief excludes them). No test pins the new rows beyond the labs (labs are tooling; a vitest pin was not added in the cap).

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

## btp3 (integration lane, MEASUREMENT + RECIPE ONLY): Baton Pass send-in sound timing (ISSUES #219), Scene ON first, OFF checked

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

## rdg1 (filed as rar1 by the worker; renamed by the supervisor: `tools/integration/rar1/recipe.patch` is the earlier landed step's) (side lane, MEASUREMENT + RECIPE ONLY): Roar's cry wait, and the Scene ON forced drag-in ball SE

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

## tsb1 (side lane, measurement + recipe only; Scene ON first, OFF checked): t2k17 lead 6 (T2V s5090 d9) -- the item heal after a MoveEnd cure berry is -4 early

Base 65d5e8a9b (frozen engine 81d098cff). Evidence (git-ignored): `.integration/evidence/tsb1/`. Source: the T2V s5090 d9 ON probe (t2k17 `p/t2v-on/5090-d9.cmp.txt`) is: foe Leftovers heal at the previous turn's end (`ItemHealHP_End2`, hp 70 -> 80), then the player's Solar Beam charge, the foe's Toxic, the player's Lum chain (`BerryCureChosenStatusRet`), the foe's Leftovers heal again (80 -> 90, engine SE 152 -4, `ItemHealHP_Ret+0x7` ROM 1021 -> SE 1029 vs engine 1025), then Solar Beam fires (SE 201 -7).

**Lab** (`tools/integration/tsb1/makeLabs.py SEED...` -> `tools/battle-lab/tsb1-lpt-s<seed>-{on,off}.json`; committed: s8): player Rattata L50 (speed + hp EVs, Lum) with moves [Focus Energy, Solar Beam x3], foe Rattata L50 holding Leftovers with [Double-Edge, Toxic x3]; turn 0 = player Focus Energy, foe Double-Edge (its recoil is what damages the foe, so the Leftovers heal has something to heal), turn 1 = player Solar Beam charge + foe Toxic + Lum chain, turn 2 = Solar Beam fires. The foe's AI (random among best-scoring moves) usually picks Toxic on turn 0 (which spends the Lum): the ROM seed has to be scanned, `romOrder.py CAPTURE.rom.json` prints the ROM script entry order. ROM seeds 1..16 (ON): only s8 has the corpus order (Focus Energy, Double-Edge + recoil, Leftovers, Solar Beam charge, Toxic, Lum chain, Leftovers, Solar Beam fire); s1..7, s9..12, s15, s16 pick Toxic on turn 0, s13 faints the player, s14 has Toxic fail on turn 0. (Earlier tries: a Substitute foe makes the engine drop Toxic's body animation under a Substitute; a Splash first turn has no body adapter; both left out.) The press timing needs 1400 frames after turn 0 (Double-Edge's recoil chain is long). The ROM's seed does not drive the engine's AI the same way: `labCompare.sh --match-damage` finds engine seed 61 (ON; both the damage and the AI picks then equal the ROM's); OFF has no damage-matching seed in 0..63 (`NOSEED`; engine seed 61 is still the best OFF alignment, see below).

**Measurement** (labCompare, ENGINE_RNG_SEED=61, tsb1-lpt-s8-on): the lab reproduces the corpus chain. Rows exact (ENG - ROM 0): Focus Energy / Double-Edge bodies, the first Leftovers chain (SE 152 x3 / 228 / 102 at 770..938, print 976), Solar Beam charge (SE 140), Toxic print, the Lum chain (SE 152 x3 / 228 / 102 at 2144..2312, cure print 2350). Then the second Leftovers chain is **-4** (SE 152 x3 / 228 / 102 ROM 2478 / 2510 / 2542 / 2574 / 2646, ENG 2474 ...; heal print ROM 2684, ENG 2680), the next hit's print -4 and Solar Beam SE 201 -3 (ROM 2906). Base summary `exact 23 / offset 21, mass 68`. ROM rows of the difference (ROM script rows from `rom.json`): `BerryCureChosenStatusRet+0xf` 2458 (the `updatestatusicon` row, engine `status-icon` command) -> `+0x11` ex1 2459 -> `+0x13` 2461 -> **`BattleScript_MoveEnd+0x6` 2462 -> `MoveEnd+0x9` 2463..2467 -> `ItemHealHP_End2+0x0` 2468 -> `ItemHealHP_Ret+0x0` 2469 -> `+0x7` ex2 2470** -> SE 152 2478: the heal's playanimation row is 12 rows after the icon row. The engine's `heldItemEffectAfterStatusIconLead` (hih1) uses 8: hih1's chain was the end-turn Yawn / Sleep case (`BerryCureSlpRet+0xf` 1379 -> `BerryCureSlpEnd2+0x5` -> `ItemHealHP_End2+0x0` 1385 -> `+0x7` 1387 = 8 rows, no MoveEnd in between). A cure berry that the move's own MoveEnd called (events: `set-battler-status-data` labelled `BattleScript_MoveEnd` before the cure's `animation`) returns into MoveEnd before End2.

**Recipe** (`tools/integration/tsb1/recipe.patch`, `recipe-test.patch`; src reverted here): in `heldItemEffectAfterStatusIconLead` (`battleResolutionPresentation.ts`) the rows after the icon are `HELD_ITEM_EFFECT_AFTER_MOVE_END_BERRY_CURE_ICON_ROWS = 12` when the event before the cure berry script's events is labelled `BattleScript_MoveEnd`, else the old 8. Pin `tests/tsb1MoveEndCureBerryItemHeal.test.ts` (lab s8 ON, engine seed 61: print rows 2350 / 2684 / 2833; fails without the change at 2680). Results: lab ON mass 68 -> 44 (exact 23 -> 28; the Leftovers chain, the heal print 2684 and the next hit's print 2833 all 0; Solar Beam SE 201 +1 now: the corpus's -3 inside the Solar Beam body is not reproduced by this lab, see Left). Corpora (`t2k17/run.sh NAME score-on`, TOTAL exact / offset / mass, base -> after): **T2V ON 1989 / 815 / 1792 -> 1994 / 810 / 1748 (mass -44)**; T2 4721 / 1156 / 1590, T2X 2102 / 589 / 935, T2Y 2104 / 470 / 744, T2Z 2413 / 605 / 1007, T2W 3045 / 1147 / 2017, T2U 1529 / 307 / 541 identical base -> after; T2V OFF 439 / 103 / 275 identical (the rule is Scene ON only); missing / extra 0 everywhere. T2S and T2T not scored (T2S held out; T2T not needed for a 1-window rule).

**Landing:** `git apply tools/integration/tsb1/recipe.patch tools/integration/tsb1/recipe-test.patch`, then `npx vitest run tests/tsb1MoveEndCureBerryItemHeal.test.ts` and the usual full suite. One overlapping region with btp3 / rdg1 is not expected (the patch touches only `heldItemEffectAfterStatusIconLead` and a constant above it, ~line 3034 of `battleResolutionPresentation.ts`).

**Other measurements in the same lab (not landed):** (1) Toxic's body SE 148 (the first 14-row block after the Solar Beam charge) is -3 early in the lab (ROM 1733 / 1750 ..., ENG 1730 / 1747 ...) and in the corpus (ROM 282 / ENG 279), the second block (the status animation's PSN) exact 0; the rsk1 `rsk1-toxsb-s1` lab (no foe Leftovers, no previous turn) had Toxic exact, so the difference is tied to the turn before (Double-Edge / Leftovers chain) or the foe's item: needs a second shape. (2) Scene OFF s8 (engine seed 61 is the best of 0..63, prints exact 7 / offset 6): the end-turn Leftovers heal print after the recoil chain is +4 (ROM 596, ENG 600) and after the Lum chain +3 (ROM 1978, ENG 1981; the cure print itself -2), the next hit's print +4: an OFF-side Leftovers print offset of +4 (item heal after MoveEnd), not a cure-berry rule; one lab seed, OFF engine and ROM AI picks only partly align (the later turn-2 Toxic is a different move). (3) The corpus's Solar Beam SE -7 (= -4 + -3 inside the body) is not reproduced: the lab's body is +1 relative to its chain; the hit's hp bar length (damage 67 in the corpus) may differ.

**Left.** A second lab shape / seed for (1) and (2); a Sitrus / Oran variant of the foe item (`ItemHealHP_RemoveItem`) of the same chain; the player-side mirror (foe Lum, player Toxic).

PAPERCUT: the foe's AI picks its move with the ROM's RNG, so a lab that needs a specific foe move order on turn 0 (Double-Edge before Toxic) takes a ROM seed scan (here 16 ROM runs) and then an engine seed scan (`--match-damage`); a `romOrder.py` printer for a capture's script entry order (tools/integration/tsb1/) is what made it quick, `labCompare.sh` has no equivalent.

## eqd1 (side lane): t2k17 lead 7 (Earthquake -> Ice Beam) measured, 1 rule landed (hit-all crit -> result handoff); lead 8 (Dig turn 2) blocked on the lab

Base `207e77d86` (engine src == `81d098cff`). Scene ON :8012 measured first, then OFF :8014. Evidence: `.integration/evidence/eqd1/` (git-ignored).

**Lead 7 (T2 s6079 d0, T2Y s4287 d23).** btn2 had already landed the crit-without-result hit-all handoff (`HIT_ALL_CRIT_TO_BOX_HANDOFF_ROWS = 4`): T2 s6079 d0 is exact at base, and T2Y s4287 is not an aligned seed (labs only). New labs `tools/integration/eqd1/makeLabs.py` -> `tools/battle-lab/eqd1-eq-ice-{pl,fo}` (plain), `eq-ice-se-{pl,fo}` (Golem takes Ice Beam super effective), `eq-ice-se-crit-{pl,fo}` (Dugtrio holding a crit item, Earthquake crit + super effective KO on Golem), `eq-ice-sx-crit-pl` (Steelix target, the non-KO crit seed scan), ON and OFF, seeds 1..3 / 15: plain and super-effective Earthquake -> Ice Beam are exact in both scenes (player and foe side); the freeze rolls of the ON s2 labs (extra 2 SE) are not reproduced by the engine (damage-roll / freeze RNG, not timing).

**The gap.** In `eqd1-eq-ice-se-crit-{pl,fo}-s15-{on,off}` (ROM crit seed 15, engine seed 18) the hit-all loop is `critmessage(+0x15); waitmessage LONG(+0x16); resultmessage(+0x19); waitmessage LONG(+0x1a)`: the ROM spends the same 2 rows after the crit wait as `BattleScript_HitFromAtkAnimation` before the super-effective print's first glyph (`CRIT_TO_RESULT_MESSAGE_HANDOFF_ROWS = 2`), but the engine applied that rule only to `HitFromAtkAnimation`, so the result print and the faint cry SE 16 after it ran 2 rows early (before: exact 2 / offset 1 / mass 2 in the pl and fo labs, both scenes).

**Rule.** `critMessageBeforeResultMessage` (`battleResolutionPresentation.ts`) accepts the hit-all loop labels (`HIT_ALL_LOOP_SCRIPTS`) as well as `BattleScript_HitFromAtkAnimation`, the next event being a super effective / not very effective message of the same label. Pin `tests/eqd1EarthquakeCritSuperEffective.test.ts` (4 pins: crit print, result print, faint SE 16; fails without the change by 2 rows). Labs after: all four `eqd1-eq-ice-se-crit-*-s15` labs exact (mass 0), ON and OFF.

**Numbers** (`T2U1_OUT=DIR tools/integration/t2u1/score.sh NAME on|off DIR`, mass, base -> after): T2U ON 541 -> 537, OFF 199 -> 195; held-out T2S ON 1815 -> 1811, OFF 285 -> 281 (check only; windows not read); T2 / T2X / T2Y / T2Z / T2W / T2V / T2T identical in both scenes. Census 0..199 (`lsd194Census.sh` base vs HEAD, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 in ON and OFF. 326 importer test files + `randomRoundSoak*` + `lbrd` green, typecheck green. The `tree/` copies were deleted.

**Lead 8 (Dig turn 2 after Rest, T2W s1397 d19 +17, T2U s2058 d10 -3): measured, not landed.** Probe `an/p/on/1397-d19.cmp.txt`: the player's Rest, then the foe's Dig strike under sandstorm. ROM: used-move print (`HitFromAtkString+0x1`) 417, `HitFromAtkAnimation+0x1` 444, SE 141 478, SE 13 516. Engine: message cmd 418, move-animation cmd 455 (bodyLead 5), SE 141 495, SE 13 533. So the engine's print -> animation hold is 37 rows against the ROM's 27, and animation -> SE is +6, together +17. The dig1 labs (foe / player Harden, Bell, Tackle, ON and OFF) show the Dig turn-2 prints and SEs exact after a plain move, so the +17 belongs to what precedes it (Rest's sleep icon / sandstorm tick) or to the window shape. A Rest -> Dig lab needs a damaged Rest user: Tyranitar (Sand Stream) as digger and a fast Snorlax Rest user hurt by the turn-1 sandstorm tick. Two tries (with and without a 300-frame lead-in for the Sand Stream intro) did not produce a usable lab: the engine's lab run and the ROM disagree on the sandstorm tick and on turn alignment (ROM -14 sandstorm hp tick against the engine's Dig hit, `--match-damage` NOSEED 0..30), including in the Harden control, so no row of those labs was read as timing evidence and the generator and lab files were not kept. T2U s2058 d10 (-3) was not probed.

**Left.** (1) A Rest -> Dig turn-2 lab: needs the lab harness to show the Sand Stream intro / sandstorm tick the same way in the engine and the ROM, or a damaged Rest user by another route (a Toxic / Leech Seed turn 1, a held Life Orb-free chip); the message -> animation hold of 27 rows (ROM) against 37 (engine) after a Rest is the number to explain. (2) A non-KO crit + super-effective Earthquake lab (no crit seed found on Steelix, seeds 2..25) and the crit + not-very-effective hit-all case (same rule, not labbed). (3) T2Y s4287 is covered by labs only. (4) fsl1's turn after a Dig charge (-4 / -2 / 0): in the dig1 labs the Dig charge SE 175 is -2 after Harden and the second Harden SE 120 is -2, same family, not attributed. (5) T2U s2058 d10.

PAPERCUT: a foreground `score.sh` run over several corpora can pass the 600 s tool limit and gets auto-backgrounded by the tool, which a worker told to run everything in the foreground cannot prevent (score one corpus per call). PAPERCUT: the `tl.json` rows' second column is not the current move, which is easy to misread (`afterMove.py` here filters on `mv==58 / prev==89` instead).
