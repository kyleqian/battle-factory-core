# aud251: S11 (audio) T2 scoreboard refresh (measurement + one controller fix)

Tested tree: `466ad7724` (tree `683edf05c`), oracles Battle Scene ON `:8012` / OFF `:8014`. Evidence (ignored dir): `.integration/evidence/aud251/` =
`chain/<seed>-<scene>.{req,setup,engine,drive,frozen,tl,cmp,snd}.json` (T2 runs), `chain/summary.log`, `scoreboard.{txt,json}` (first pass, no tail), `scoreboard4.{txt,json}` (final, with tail), `toprows.txt`, `tail/` (Part 2 ROM windows).
Baseline: `docs/aud248-s11-scoreboard.md` (tree `3bf10bbcf`, its Part 1 table). Since then: aud248 Part 2 (stat-change SE emitter), aud249 / aud250 (general
animation SEs), aud242h-l (move-SE lifetimes), cry2 (cry-task samples), psn2.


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

## rcp1 (measurement only: ON Fly second-turn miss lead, ark1 recheck of the item heal)

Base `c4f059e27`. **No `src/` or `tests/` change is committed** (`git diff -- src tests` empty); the edit below was applied as a scratch edit, measured and reverted, and is left as a ready recipe. Evidence (git-ignored): `.integration/evidence/rcp1/` (`t2{,x,y,z}-{base,after,after2}` ON rescores with `-on-scoreboard.{txt,json}`, `t2*-off-after` OFF, `lab-base` ROM captures, `labs-{base,after,after2}[.txt]`, `lab-fm-after2`, `an/`). Tools (committed): `tools/integration/rcp1/` (`makeLabs.py` writes the labs from `ark1-eqleft-on.json`, `romSeek.py` scans ROM lab seeds, `labPass.sh OUT [ROMFROM]` runs the 48 related labs in `relatedLabs.txt` (rcp1 4, oxr2 sand 16, ttb1 2, bdt1 2, chg2 12, cfs1 4, t13b 4, chg4 2, bht1 2), `score.sh DIR on|off`, `seeds.json`, `recipe-flymiss.patch`, `recipe-flymiss-test.patch`).

**Item 1: Scene ON Fly second-turn miss tail (T2Z s6395 d13 / d17 / d20 / d21).** Root cause: `twoTurnSecondPrintLead` (`src/engine/battleResolutionPresentation.ts`) gives the second-turn used print a press lead (`TWO_TURN_SECOND_PRINT_PRESS_ROWS` 6 + kernel `instructionExecution`) only for `BattleScript_HitFromAtkString` / `HitFromAccCheck`. A second turn that MISSES (`SemiInvulnerableMiss` -> `PrintMoveMissed` -> `MoveMissedPause` -> `MoveMissed`) prints its "X used Fly!" through `BattleScript_PrintMoveMissed` and got no lead, so the used print and everything after it (item heal SE 152, Light Screen, drain tails) were 17-18 rows early. The miss print starts one row later than the hit path's (+1, `TWO_TURN_MISS_PRINT_EXTRA_ROWS`, same +1 as lkc1's `LOCKED_CONTINUATION_EXTRA_ROWS`).

Edit (`tools/integration/rcp1/recipe-flymiss.patch`, 3 lines): `BattleScript_PrintMoveMissed` is added to the label gate, returns null unless `actionSnapshot!.attacker === 1` (foe), and adds `TWO_TURN_MISS_PRINT_EXTRA_ROWS = 1` (now exported) to `leadFrames`. **Foe only on purpose:** the all-attackers variant also moves the PLAYER's second-turn miss, which regresses T2 s1415 by +45 (a Bounce miss after the foe's Focus Punch pre-pass gets +9 rows too many) while improving the lab `chg2-bounce-player-on` 115 -> 79 (its print -10 -> -1). So the player side is mixed (lab right, corpus wrong after a pre-pass) and is left unlanded.

**Labs** (`labCompare.sh --match-damage`, ON :8012 then OFF :8014; ROM seed 38 for flymiss / flymissls): new `tools/battle-lab/rcp1-flymissls-{on,off}.json` (Venusaur [Light Screen, Leech Seed] vs Xatu [Fly], slots [0,1]: the Light Screen row after the miss) and `rcp1-flymiss-{on,off}.json` (Venusaur [Leech Seed, Light Screen]; slots [0,1]); `rcp1-flymissp-{on,off}.json` (player Xatu [Fly] vs a level-70 Venusaur [Sand-Attack], ROM seed 1) did NOT isolate the player side (the prints that differ there are the foe's Sand-Attack, base == after).

| lab (ON) | before | after |
|---|---|---|
| `rcp1-flymissls-on` | exact 2 / offset 21, mass 378 | exact 23 / 23, mass 0 |
| `rcp1-flymiss-on` (`match-damage` finds no seed here: the engine hits where the ROM misses; `ENGINE_RNG_SEED=3` by hand) | exact 1 / offset 1 / extra 3, mass 158 | exact 2 / 2, mass 0 |
| `rcp1-flymiss{,ls}-off` | 0 | 0 |
| 48 related labs (`labPass.sh`) | | only `rcp1-flymissls-on` changed |

**Corpora** (`tools/audio/rescoreAll.sh`, 0 missing / 0 extra everywhere; exact / offset / mass):

| corpus | ON before | ON after | OFF before -> after |
|---|---|---|---|
| T2Z | 2,066 / 952 / 3,061 | 2,082 / 936 / **2,293** (-768; only s6395, move-animation SE 898 -> 130) | 257 -> 257 |
| T2Y | 1,997 / 577 / 1,168 | identical | 188 -> 188 |
| T2X | 1,955 / 736 / 1,493 | identical | 312 -> 312 |
| T2 | 4,595 / 1,282 / 1,937 | identical | 314 -> 314 |

**Census** 0..199, both scenes (`lsd194Census.sh` HEAD vs WORKTREE, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 (ON and OFF), 0 changed commands (no census battle has a foe second-turn miss), byte-identical shards 2/2; the tree copies were deleted.

**Tests** (vitest, 2 workers, edit applied): `battleResolutionPresentation`, `battleScriptSemiInvulnerableOpcode`, `cfs1*`, `chg4ChargeTurnOpener`, `chg1SceneOffTwoTurn`, `chg161ChargeTurnPrint`, `flySemiInvisibleSceneOffPresentation`, `turn15FlyResolutionAdapter`, `spriteOrderFly63`, `factoryAiSemiInvulnerableTieDraw`, `battleScriptAttackCancelerRecharge`, `iu120RowsMirror`, `iu120UniversalRows`, `lbrd`, `lkc1LockedContinuationLead`, `t13bFoeChargeWeather`, `ttb1SolarBeamSecondTurn`, `turn8BindPresentationStaging`, `tests/animation/live*` (76 files), `randomRoundSoak*` (9 files): **all pass, no pin moves**; `tests/helpers/iu120Rows.ts` is untouched (no timing table, no move script). The one new pin is `tests/rcp1FlyMissLead.test.ts` (`recipe-flymiss-test.patch`: `TWO_TURN_MISS_PRINT_EXTRA_ROWS` 1; the labs above are the ROM evidence). `npm test` / `test:gate` / `build` were not run (no `src` change committed).

**Landing instructions** (from the repository root, the directory that contains `workspace/`): `git apply workspace/tools/integration/rcp1/recipe-flymiss.patch workspace/tools/integration/rcp1/recipe-flymiss-test.patch` (both checked with `git apply --check` on `c4f059e27`). Then `npm run typecheck`, `npm run test:gate`, `npm run build`, re-score the four corpora (expect T2Z ON 2,293, the other three unchanged) and re-run the two labs (`tools/integration/labCompare.sh --match-damage rcp1-flymissls-on`, and `ENGINE_RNG_SEED=3 tools/integration/labCompare.sh rcp1-flymiss-on`; ROM captures are re-taken with the oracle if the ROM dirs are gone).

**Item 2: held-item heal after a damaging hit (s1571 d10 / d14 / d18 / d22): already landed by ark1.** Re-measured on the base: s1571's four windows are now about 10 / 5 / 5 mass (was +8 / +5 / +5 / +7, about 600 with tails); nothing is left to land. The t2z1 Next item 2 is done.

**Still open (measured here, not landed).** (a) The PLAYER's second-turn miss lead: lab right (`chg2-bounce-player-on`, lead 6 - 10 + u + 1), corpus wrong after a foe pre-pass (T2 s1415 +9): needs the pre-pass term found before it can be landed, T2Z has no player-side Fly miss to measure it on. (b) The first-turn charging print is -8 in `chg2-bounce-player-on` (ROM 113 / 1135 against the engine's 105 / 1127), unrelated to this edit. (c) After the edit T2Z s6395 move-animation SE still has 130 mass.
## rcp2 (2026-11-27, integration lane, measurement only; the worker hit its 120-min cap; section written by the supervisor from its commits and log)

Engine frozen at `bfc7f8fe0`; no `src/` or `tests/` change committed.
- **Item 1, t2z1 Next 3: Scene ON rampage-end confusion (`BattleScript_ThrashConfuses`).** Recipe `tools/integration/rcp2/recipe-thrash.patch` (a lead flag plus a tail constant for a hit followed by the ThrashConfuses status animation). 36 ROM labs `tools/battle-lab/rcp2t-{thrash,petaldance,outrage}-m-{player,opponent}-{on,off}.json` (+ the earlier rcp2t set; `tools/integration/rcp2/makeLabs.py`, `rel.py`): all 12 damage-matched labs exact with the edit; **T2Z ON 3,061 -> 2,819** (0 / 0). Supervisor checks after the cap, patch applied on `1ee07a876`: census 0..199 ON eventsDigest identical (8 battles timing-only, 0 type-sequence changes), OFF byte-identical; typecheck 0; `test:gate` 361 / 361; sa125 / sag130 / randomRoundSoak / lbrd / lkc1 96 / 96. T2 / T2X / T2Y Scene ON with the patch applied are identical to the frozen engine (1,937 / 1,493 / 1,168; `.integration/evidence/rcp2-measure/`). Land only after those (and `git apply --check`).
- **[LANDED by trb1, see "trb1"; the scratch patch is removed]** **Item 2, t2z1 Next 4: Scene ON secondary burn after Tri Attack -5.** Labs `tools/battle-lab/rcp2tri-{burn,freeze,paralysis}-{player,opponent}-{on,off}.json` (`makeTriLabs.py`; seeds via `seekTri.py` / `seekTriEng.sh`: burn-player engine seed 63 is damage- and status-matched; freeze-opponent also usable). Both usable labs reproduce the -5 (the burn-animation SE 5 rows early, every later print inherits it). Scratch edit saved UNMEASURED as `tools/integration/rcp2/scratch-triburn-WIP.patch`: **T2Z ON 3,061 -> 2,951** (the targeted 110); census 0..199 ON eventsDigest identical (9 battles timing), OFF byte-identical. Supervisor check after the cap, patch applied on `a5b9d29de`: T2 / T2X / T2Y ON identical (1,937 / 1,493 / 1,168), T2Z ON 3,061 -> 2,951 (exact 2,066 -> 2,088), typecheck 0, `test:gate` 361 / 361 (`.integration/evidence/rcp2-tri/`). Labs before / after and a source name for the constant are still missing: a lead, not yet a recipe.

## fsm1 (2026-11-27, integration lane, measurement only; no `src/` or `tests/` change committed)

Target: the faint -> party-summary (SE 114), switch-out and `cry@faint` windows (T2Z s1877 d1 -14, s6395 d21 -8, s1571 d28 -17, s235 d5 -6; OFF party summary -8 / -6; T2Y s3887 d96, s4392 d8 / d9).
- **Hypothesis not reproduced: the summary after an END-TURN faint does not miss the end-turn script's tail.** Labs `tools/battle-lab/fsm1-{foels,plyrls}-on.json` (`tools/integration/fsm1/makeLabs.py`: Venusaur Leech Seed vs a 1-HP Shedinja, both sides; Harden is the Shedinja filler because Tackle has no ON body adapter and Splash differs) are exact for cry, SE 16, SE 114 and SE 15 (foels exact 53 / offset 2 / mass 4; plyrls exact 25 / offset 1 / mass 2, remaining rows are the Harden stat SE -2). With a dense A mash (A every 3-5 rows) the faint message's accept SE 5 is exact in both labs (ROM +0), so the faint message ready frame is right.
- **The corpus outliers are one-pulse (17-row) press-phase flips.** s1877 d1 shows the engine accepting the faint `\p` at 796 where the ROM accepts at 813 (print 775 vs 777, SE 16 -3); s6395 d21 carries -10 .. -12 into the faint chain (item heal / Leech Seed drain before the print). A few rows of upstream carry flip one 17-row pulse; there is no faint -> summary lead error to fit. `soundCensusRomReplay.ts` (do-not-edit) owns the pulse mapping, so no rule was landed.
- **Measured but score-neutral: the forced party menu takes its first A 2 rows later in the ROM** (lab `fsm1-{g0,g1,e}plyrls-on`, A pulses every 2 / 3 rows: ROM first menu SE 5 at the faint-message accept +82, engine +80; `PARTY_LIST_INPUT_ELAPSED = PARTY_ENTRY_SETTLED_START` in `src/engine/partySelect.ts`). Recipe `tools/integration/fsm1/recipe-forced-menu-input-gate.patch` (+2) makes the first menu accept exact in the labs, but the T2Z ON corpus is bit-identical (2,082 / 936 / 0 / 0 / mass 2,051 before and after: the replay presses the forced menu itself and the decision anchors move with it). Not committed: no corpus gain, the OFF scene and the tests that pin forced-switch frame counts were not run.
- **Not done:** poison / burn labs (`fsm1-{foetox,foewow,plyrtox,plyrwow}-{on,off}.json` are generated but not run), OFF labs, the move-KO control, T2Y s3887 d96 / s4392 probes, T2 / T2X / T2Y corpora, census, tests, typecheck, gate (nothing to gate). `cry@faint` was not touched (no deterministic term found).
- Left: if the pulse-phase flips are to be removed, the carried -2 .. -12 upstream offsets in s6395 d21 (item heal -> Leech Seed drain print) are the first term to measure with a lab that has a held Sitrus Berry before a Leech Seed faint.

## trb1 (side lane, Scene ON first, OFF checked): rcp2 item 2 / t2z1 Next 4 LANDED (the neutral-hit secondary BRN / FRZ / PRZ start, -5 rows); Goal 2 measured, not landed

Recipe sections LANDED by trb1: rcp2 item 2 and t2z1 Next item 4 (Tri Attack burn / freeze / paralysis after a hit; ISSUES #219). Presentation timing only (`src/engine/battleResolutionPresentation.ts`); no rule, damage, RNG or event-order change. Commit `6031e61bf`.

**Cause.** After a hit's HP bar the ROM runs `HitFromAtkAnimation` -> `datahpupdate`, `critmessage`, `waitmessage`, `resultmessage`, `waitmessage`, `seteffectwithchance` (one command per frame, five rows on a neutral non-crit hit), and only then `SetMoveEffect` -> `BattleScript_MoveEffect{Burn,Freeze,Paralysis}` (`statusanimation`, `printfromtable`, `waitmessage`, `updatestatusicon`). The engine's `hp` command ended 5 rows before the status animation started whenever no effectiveness message sits between them. fbs1's generic secondary-status path only moved the status-animation SE age to 0; it never touched this hp -> status start gap, which is why the -5 survived on neutral-target hits (fbs1 had listed it as a separate item). Tri Attack picks `Random() % 3 + 3` in `SetMoveEffect` and re-enters it, so it lands on the same three scripts.

**Constant.** `HP_SETEFFECTWITHCHANCE_BURN_FREEZE_TAIL_FRAMES = 5` (named after `seteffectwithchance`), applied as the `hp` tail when the hit is followed by `status` + `status-animation` BRN / FRZ (fbs1's burn/freeze secondary flag) or PRZ (the paralysis flag). It is generalised to PRZ because the two paralysis labs prove it (+2 -> 0). Scene OFF has no status-animation command, so OFF is unchanged by construction (`!leads.sceneOff`).

**Labs, ON, before -> after** (`.integration/evidence/trb1/tri5-{base,after}.txt`; `labCompare.sh --match-damage`, engine seeds from `seekTriEng.sh`):
- rcp2tri-burn-player (seed 63): SE 144 -5 -> +0, mass 5 -> 0.
- rcp2tri-freeze-player (141) / freeze-opponent (5): SE 137 -5 -> +0, SE 242 -6 -> -1, mass 11 -> 1 each.
- rcp2tri-paralysis-player (78) / paralysis-opponent (33): SE 119 +2 -> +0, mass 2 -> 0 each.
- fbs1-*-on (8 labs): mass 10 / 10 / 11 / 14 / 10 / 10 / 10 / 10 -> 0 / 0 / 1 / 4 / 0 / 0 / 0 / 0 (icebeam, blizzard, flamethrower, fireblast, player / opponent); fbs1e-* and every *-off lab unchanged.

**Corpora, ON** (`rescoreAll.sh`, `soundScoreboard.py`, 0 missing / 0 extra everywhere; `.integration/evidence/trb1/{t2,t2x,t2y,t2z}-{base,after}`): T2Z 2,051 -> 1,915 (exact 2,082 -> 2,117), T2 1,937 -> 1,921, T2X 1,493 -> 1,485, T2Y 1,168 -> 1,156. No corpus worse. T2 / T2X / T2Y gain on their paralysis / burn / freeze windows (the PRZ generalisation). Scene OFF is not re-scored (unchanged by construction; census OFF digest below).

**Census 0..199**, both scenes: identical `eventsDigest` (`lsd194Census.sh`, `rst197CensusDelta.py --digest`), so no battle rule, event or order changed.

**Tests.** All 306 importers of the changed files, `tests/randomRoundSoak*.test.ts` and `tests/lbrd.test.ts` pass; `typecheck` clean; `test:gate` 361 files / 2,851 tests green; `npm run build` green. `tests/sa125StatusAnimationCommand.test.ts` and `tests/sag130StatusSeGate.test.ts` compare ON against OFF hp bars through census battles; both gained the named exception `trb1NeutralHitStatusPairNext` (ON-only tail 5, as prz2 did for tail 7) and stay at 181 / 35 and 184 / 20. New pin in `sag130`: "a neutral hit's bar before a status + BRN / FRZ / PRZ pair has tail 5 (the seteffectwithchance rows), floor-free".

**Gap.** rcp2tri-burn-opponent has no engine seed in 0..200 that matches the ROM damage and status, so it is not a measured lab (the burn-player lab covers the same script).

**[LANDED by chb1: the E - 2 rows before the print, see the chb1 section at the end] Goal 2: Scene ON first-turn charging print (chg2-bounce-player-on ROM 113 / 1135 vs ENG 105 / 1127): measured, NOT landed, and it is not a player-side lead.** Baseline (`.integration/evidence/trb1/chg-base`, `labCompare.sh --match-damage`): the same first-turn print (`BattleScriptFirstChargingTurn+0x26`) is early on BOTH sides and by a per-move amount: Bounce -8 (player and opponent), Dive -7 / -7, Solar Beam -7 / -7, Fly -5 / -5, Sky Attack -2 / -2, Razor Wind 0 / 0. The following print inherits it (`PrintMoveMissed` / `EffectLevelDamage`, same delta). A side lead would not vary by move; this is the move's charge-animation body length (per-move body constants, out of scope for trb1), so no change was made and no recipe patch was left. The foe-side `twoTurnSecondPrintLead` is not involved (it acts on the second turn). Next step if picked up: read each charge move's animation script length in the ROM against the engine's charge animation rows and set one body constant per move (Bounce 8, Dive / Solar Beam 7, Fly 5, Sky Attack 2).

**Left.** Blizzard second SE -1 / -2 (fbs1-blizzard-opponent still mass 4), Static s2 si35, the per-move charge body constants above, and the player's second-turn miss lead (rcp1 "Still open (a)", not attempted).

## t2w1 (ts lane, main tree, measurement only): fourth held-out corpus T2W, 12 fresh seeds per scene, master `c2f20eed7` scored; nothing landed

Base `c2f20eed7` (T2Z has been tuned on by rcp1 / rcp2, so a fresh held-out corpus). **No `src/` or `tests/` change** (`git diff -- src tests` empty from this step; no test:gate / build / census / labs-for-landing were run). Evidence (git-ignored): `.integration/evidence/t2w1/` (`corpus/` the ROM captures with `on.seeds` / `off.seeds`; `spare/` the one extra ON capture, seed 7441; `t2w t2z t2y t2x t2` the five rescores, `<d>-{on,off}-scoreboard.{txt,json}`; `an/` (T2W) and `an-t2z an-t2y an-t2x an-t2` the t2k4 chains, `classes*.txt`, `detail-*`, `permove-*`, `repeats-*`, `bigwin.txt`, `big3.txt`; `an/p/on/` the probes; `labs-lk/` four ROM labs; `head/` a rescore at HEAD `ba3675716`). Tools (committed): `tools/integration/t2w1/` (`drawSeeds.py`, `candidates.txt`, `runq.sh`, `on.seeds`, `off.seeds`, `score.sh NAME on|off` = rescoreAll + per-scene symlink dir + soundScoreboard, `an.sh NAME SEEDS_DIR` = the t2k4 chain for one corpus, `d4share.py`). Re-score any later engine with `tools/audio/rescoreAll.sh OUT .integration/evidence/t2w1/corpus` unchanged.

**Method.** Draw: `random.Random(20261201)` over 1..9999, skipping Brain seeds (`seed % 49` in {26, 33}), every T2 / T2X / T2Y / T2Z seed and duplicates (`drawSeeds.py 60` -> `candidates.txt`, draw order). Capture exactly as t2z1 (`runq.sh` = `romDriveSeed.sh` chain, kept only if stop = outcome, every engine state matched, no divergence, frozen timeline = drive; then the `aud248RunSeed.sh` sound pass): the 12 first candidates aligned in both scenes with no reject and no stall: **`2324 4083 2440 3828 3165 2705 1108 1397 3762 2299 5281 627`** (ON and OFF alike; a thirteenth ON capture, 7441, came from a second parallel queue and is set aside in `spare/`; nothing was rejected). Score: `score.sh` (rescoreAll with `RESCORE_SCENES` split) on all five corpora with the same engine, the t2k4 chain per corpus, t2k10 / t2k11 / t2k12 / t2k14, `d4share.py`, `t2k4/probe.sh` for the ROM rows. The engine for every number below is `c2f20eed7`'s `src/` (the only `src/` change after it, trb1's `6031e61bf` merged at 14:58, came after every rescore; the HEAD rescore is a separate line at the end of (1)).

**(1) Totals, five corpora, same engine (exact / offset / missing / extra / mass).**

| corpus | scene | exact | offset | missing | extra | mass | matched rows | mass / matched |
|---|---|---|---|---|---|---|---|---|
| T2 (25 / 24 seeds) | ON | 4,595 | 1,282 | 0 | 0 | 1,937 | 5,877 | 0.33 |
| T2 | OFF | 952 | 181 | 0 | 0 | 314 | 1,133 | 0.28 |
| T2X (12) | ON | 1,955 | 736 | 0 | 0 | 1,493 | 2,691 | 0.55 |
| T2X | OFF | 383 | 123 | 0 | 0 | 312 | 506 | 0.62 |
| T2Y (12) | ON | 1,997 | 577 | 0 | 0 | 1,168 | 2,574 | 0.45 |
| T2Y | OFF | 382 | 80 | 0 | 0 | 188 | 462 | 0.41 |
| T2Z (12) | ON | 2,082 | 936 | 0 | 0 | 2,051 | 3,018 | 0.68 |
| T2Z | OFF | 454 | 98 | 0 | 0 | 257 | 552 | 0.47 |
| **T2W (12)** | **ON** | **2,705** | **1,487** | **0** | **0** | **12,370** | **4,192** | **2.95** |
| **T2W** | **OFF** | **497** | **132** | **0** | **0** | **418** | **629** | **0.66** |
| T2W without s2440 | ON | 2,501 | 1,121 | 0 | 0 | 3,908 | 3,622 | 1.08 |
| T2W without s2440 | OFF | 422 | 115 | 0 | 0 | 231 | 537 | 0.43 |

T2 / T2X / T2Y / T2Z are identical to the end-of-run engine numbers (T2Z ON 2,051 = 3,061 - 768 rcp1 - 242 rcp2). Does T2W look like T2? On event parity yes: 0 missing / 0 extra in every corpus, both scenes. On timing it is the worst corpus yet in ON, but **one seed is 68% of it: s2440 carries 8,462 of the 12,370 ON mass (OFF 187 of 418)**. Without s2440 T2W ON is 1.08 per matched row (T2Z 0.68, T2Y 0.45, T2X 0.55, T2 0.33): still the worst of the four held-out corpora per row, and OFF 0.43 is in the T2Z / T2Y band. Other seeds' ON mass: s5281 1,020, s1397 917, s3762 621, s4083 589, s2299 242.

At HEAD `ba3675716` (trb1's secondary-effect start landed; scored after all of the above, `head/`): T2W ON 12,370 -> **12,182** (exact 2,757 / offset 1,435), T2Z ON 2,051 -> 1,915 (exact 2,117 / offset 901).

**D4 share (|step| <= 2, the VBlank-phase size; `d4share.py`; mass / windows).**

| corpus | scene | D4 mass / windows | 3-5 | > 5 | D4 share |
|---|---|---|---|---|---|
| T2 | ON | 1,539 / 417 | 274 / 34 | 124 / 11 | 79% |
| T2 | OFF | 193 / 104 | 76 / 12 | 45 / 4 | 61% |
| T2X | ON | 813 / 207 | 333 / 41 | 347 / 19 | 54% |
| T2X | OFF | 115 / 58 | 113 / 13 | 84 / 7 | 37% |
| T2Y | ON | 633 / 161 | 196 / 25 | 339 / 11 | 54% |
| T2Y | OFF | 87 / 35 | 10 / 3 | 91 / 7 | 46% |
| T2Z | ON | 1,031 / 234 | 553 / 46 | 467 / 19 | 50% |
| T2Z | OFF | 123 / 45 | 49 / 11 | 85 / 8 | 48% |
| T2W | ON | 1,512 / 292 | 638 / 38 | 10,220 / 99 | 12% |
| T2W | OFF | 131 / 61 | 50 / 10 | 237 / 13 | 31% |

T2W's D4 mass (1,512 ON) is the same size as T2's: the corpus is not worse at the VBlank-phase level, the whole excess is |step| > 5 (10,220 ON, of which s2440's -39 .. -43 rows are 8,000+). D4 is not a lever here either.

**(2) Class table (t2k10 classes; ON mass / windows, "clean" = windows that start with no carried offset; the other corpora re-run on the same engine).**

| class | T2W ON | win | clean | T2W OFF | T2W ON without s2440 | T2Z ON | T2Y ON | T2X ON | T2 ON |
|---|---|---|---|---|---|---|---|---|---|
| 07a move body first row (per-move constant) | 9,036 | 155 | 8,095 | 0 | 1,490 | 988 | 654 | 677 | 844 |
| 02 held-item / berry chain (SE 152 / 228 / 102) | 1,284 | 40 | 939 | 0 | 1,284 | 120 | 50 | 105 | 275 |
| 07b status-application body | 835 | 31 | 755 | 0 | 177 | 28 | 3 | 90 | 77 |
| 03 hit SE 12 / 13 / 14 | 644 | 104 | 95 | 264 | 408 | 181 | 100 | 103 | 259 |
| 06 two-turn charge / second-turn body | 315 | 28 | 213 | 0 | 315 | 34 | 16 | 42 | 81 |
| 05 end-of-turn tick / status animation | 77 | 17 | 47 | 0 | 77 | 354 | 93 | 274 | 148 |
| 01b send-in / recall / party summary | 62 | 18 | 18 | 36 | 56 | 176 | 136 | 83 | 75 |
| 01a faint chain | 52 | 8 | 32 | 33 | 52 | 97 | 60 | 20 | 46 |
| 08 stat SE 239 / 245 | 33 | 18 | 25 | 47 | 33 | 42 | 48 | 71 | 42 |
| 09 SE 90 / hp command | 15 | 8 | 5 | 4 | 15 | 28 | 2 | 28 | 15 |
| 10 other bgm (ON 17; OFF `bgm:@move-animation` 34) | 17 | 2 | 0 | 34 | 17 | 0 | 2 | 0 | 2 |
| 04 Focus Punch | 0 | 0 | 0 | 0 | 0 | 3 | 4 | 0 | 73 |
| TOTAL | 12,370 | | | 418 | 3,908 | 2,051 | 1,168 | 1,493 | 1,937 |

New relative to T2Z: class 05 (the tick / status class that was 354 in T2Z) is 77 here, and the Leftovers class 02 is 1,284 (T2Z 120; every earlier corpus <= 275). OFF is dominated by 03 (264, s2440's Struggle hit SE -18 / -10: 148) and 08 (47).

**|step| >= 3 windows by cause (`bigwin.txt` / `big3.txt`; engine - ROM, negative = engine early; mass in rows).**

ON:
- **s2440 foe Jynx's psychic / Struggle moves: about 8,300.** `body:DREAM_EATER` -43 over 11 rows at 12 windows (d19 .. d35, 5,676 own; each window also carries a +38 hit SE tail of 5 .. 70), `body:LOVELY_KISS` -43 over 2 rows at 7 windows (658), `body:STRUGGLE` -39 / -41 at 5 windows (3 x 331, 2 x 210; 993 + 420), then Struggle -18 over 6-8 rows at 4 windows (548) and -9 over 6 rows at 4 windows (216). Same seed, same turn shapes repeated (a Lovely Kiss then Dream Eater loop, then a Struggle loop), so not independent windows. The ROM labs of the same moves are exact (below): not a per-move constant.
- **Leftovers heal SE 152 -11 .. -13 (3 seeds, 40 windows, class 02 1,284 total, 789 in the -11 .. -13 clean-start windows):** s5281 d45 / 49 / 53 / 57 / 59 / 61 / 63 / 65 / 67 (-11 / -12, 55 .. 72 each), s1397 d6 / 7 / 8 / 44 / 45 (-12 / -13, 60 .. 75), s4083 d6 / 11 / 14 / 15 / 16 (-4 .. -6, 40 .. 70). Earlier corpora have this class at -1 / -2 (T2 mass 275 at steps down to -7).
- **s3762 d24 Brick Break then Shadow Ball: SE 168 -54 (434)**; s1397 Shadow Ball -9 (d17 / d29, 90), Psychic -9 (d24 / d32, 58), Calm Mind -9 (d10 / d14 / d22, 195): all in one seed.
- **Single windows:** s5281 d37 Charm +20 (171), s627 d0 Flamethrower -5 over 24 rows (120), s3762 d1 / d5 Sludge Bomb +7 (84), s2324 d14 Psych Up -4 over 16 rows (64), s2324 d3 Skill Swap +4 / Struggle -11 (59), s1397 d19 Dig +17 (34), s5281 d2 Earthquake -30 (30), s1397 d54 Memento +7 (29).
- **D4-size repeats (3+ seeds, no rule):** Confuse Ray +1 (7 windows, 129), `ctl-hit:13` -1 (18 windows, 44), Dig -1 / -2 (27 windows, 303 total: the class 06 mass), party summary -1.

OFF (418 total, s2440 187): s2440 Struggle hit SE 13 -18 (d65 / d67 / d69 / d71, 141) and -10 (d57 .. d63, 40), `bgm@move-animation` -15 after the faint (d71, 33); s3165 d1 Bite hit SE -19 (19); s627 d0 Rock Slide hit SE 14 -7 (21); s2299 hit SE -7 / -4 (15).

**(3) Missing / extra.** None in T2W, T2Z, T2Y, T2X or T2 (ON and OFF): every ROM sound row has an engine row and vice versa.

**Probes (ROM `script` rows vs engine cmdtrace, `tools/integration/t2k4/probe.sh`; frames from the segment's commit; `an/p/on/`).**
- **s2440 d19 (foe Jynx's Dream Eater, ON).** ROM `EffectDreamEater+0x0` 6, `DreamEaterWorked+0x0` 9, `+0x8 ex2` 11 .. 37 (the used print), `+0xe ex2` 43; SE 189 (PSYBEAM) at **95**, SE 204 at 133, SE 193 x 8 from 163, SE 179 at 258, hit SE 13 at 394, `+0xe ex0` 392. Engine: message command 12, move-animation command 37 (bodyLead 5, min 32), SE 189 at **52**, SE 204 at 90, SE 193 from 120, SE 179 at 215 (every body SE -43), hit SE 13 at 389 (**-5**). So the animation's sounds sit 43 early but its end is 5 early: the sound row ages inside the animation are short, not the used print or the end. ROM first SE is 52 after `+0xe ex2`; the engine's is 15 after its move-animation command.
- **s2440 d18 (Lovely Kiss, ON).** ROM `EffectSleep+0x0` 6, `+0x2 ex2` 8 .. 34, `+0x36 ex2` 42, SE 200 at **91**, SE 226 (ATTRACT) at **181**, `EffectSleep+0x36 ex0` 277, SE 197 at 284. Engine: move-animation command 34, SE 200 at **48**, SE 226 at **138**, status command 275 / status-animation 277, SE 197 at 280 (so -43, -43, then the end -2, SE 197 -4: the same early-sound pattern, same end).
- **s2440 d65 (Struggle, ON).** ROM `NoMovesLeft+0x3` ex1 -1 .. 36 (the "no moves left" print), `EffectRecoil+0x0` 43, `HitFromAtkString+0x1 ex2` 51 .. 74, `HitFromAtkAnimation+0x1 ex2` 80, SE 162 (HEADBUTT) at **132** / 144 / 157 / 170, SE 141 at 198, hit SE 13 at 276. Engine: used print 52, move-animation command 74, SE 162 at **93** / 105 / 118 / 131, SE 141 at 159, hit SE 13 at 272. First SE is 52 after `HitFromAtkAnimation+0x1` in the ROM against 19 after the engine command: the same 33 .. 43 gap as the Dream Eater / Lovely Kiss rows, on a third move (hit SE 13 is only -4).
- **Labs, same moves, ROM seed from `--match-damage` (`labs-lk/`, `labCompare.sh --scene on`):** `mechanic-lovely-kiss-opponent-jynx-player-onix` and `mechanic-lovely-kiss-player-jynx-opponent-onix`: exact 4 / 4, mass 0. `mechanic-dream-eater-player-wigglytuff-opponent-onix` (engine seed 1): SE 189 ROM 1318 / ENG 1319 (+1), SE 193 +1, hit SE 13 +0 (mass 67 is the prints and the missing final row). `mechanic-dream-eater-opponent-wigglytuff-player-onix`: SE 189 / 193 +1 (the damage differs, mass 125 is its tail). So in isolation the engine's first-SE age is right (a foe Jynx Lovely Kiss is exact against Onix); only in s2440 (trainer 175, player sets 591 / 595 / 654, foe sets 599 / 572 / 569; the foe lead Jynx and the player Blissey are from the sound-row context, the exact move lists are not re-checked here) does the ROM place them 43 later. The cause is state-dependent and not isolated.
- **s5281 d63 (Truant loafing around -> Leftovers heal, ON).** ROM `MoveUsedLoafingAroundMsg+0x5 ex2` 175 .. 205, `ItemHealHP_End2+0x0` 278, `Ret+0x7 ex1` 280, SE 152 at 288 / 320 / 352 (10 after End2). Engine: general-animation HELD_ITEM_EFFECT command at 259 (19 before End2), SE 152 at 276 / 308 / 340 (-12).
- **s1397 d6 (heal after a hit on the OTHER battler, ON).** ROM hit SE and `hp` of b0 (132 -> 124 at engine 1111); `ItemHealHP_End2+0x0` 1138, `Ret+0x7 ex2` 1140, SE 152 at **1159** (21 after End2), 1191, 1223. Engine: HELD_ITEM_EFFECT command 1124 (14 before End2), SE 152 at 1147 / 1179 / 1211 (-12); the engine's gap hp command -> heal command is 13, the ROM's 27. **Same seed, d5 (no hit just before): ROM End2 648, SE 152 at 658 (10 after); engine command 638, SE 656 (-2).** So the ROM's SE age after `End2` is 21 when the end-turn heal follows a hit's hp bar and 10 otherwise; the engine's command lead (10 / 14 / 19 early) and SE age (17 / 23 / 18 after the command) do not follow that.
- **s3762 d24 (foe Brick Break, then Shadow Ball, ON).** ROM `BrickBreakAnim+0x0` 40, `Pausex20` 41 .. 74, `BrickBreakDoHit+0x0` 76 .. 118, `MoveEnd` 185, `EffectSpecialDefenseDownHit` 193, `HitFromAtkAnimation+0x1 ex2` 237, SE 168 x 5 from **299** (62 after), SE 159 at 340, hit SE 13 at 396. Engine: Brick Break move-animation command 129, second message 147, Shadow Ball move-animation command 178 (-59), SE 168 from **245**, SE 159 at 286, hit SE 13 at 341 (-55). The engine's Brick Break chain ends 59 early (Shadow Ball command 178 vs ROM `HitFromAtkAnimation` 237); its first SE is 67 after the command against 62 in the ROM, so SE 168 is -54 and hit SE 13 -55.

**(4) Next (ranked; shared mechanisms first).**

1. **ON Leftovers heal after an action: SE 152 -11 .. -13** (3 seeds: s5281 9 windows, s1397 5, s4083 5 at -4 .. -6; class 02 1,284 own, 789 in the clean -11 .. -13 windows, no earlier corpus has this size). ROM: SE 152 sits 21 rows after `ItemHealHP_End2+0x0` when the heal follows a hit's hp bar (s1397 d6) and 10 after it otherwise (s1397 d5, s5281 d63); the engine's HELD_ITEM_EFFECT command is 10 / 14 / 19 rows early with SE age 17 / 23 / 18, so the net is -2 / -12 / -12. Suspected site: the held-item lead for a heal that follows a hit / a print (`battleResolutionPresentation.ts` item-heal lead and `moveAnimSounds.ts` HELD_ITEM_EFFECT age ~411; ark1 / etk2 / frc1 each landed one of these cases, Shell Bell and the second heal of an end turn, not the Leftovers-after-a-hit case). Which row is short (the command lead after the hp bar, or the SE age) is not isolated. Expected delta: ON -600 .. -900 plus the carried tails. Confirm with one Leftovers lab (foe hit, then the holder heals; and the same without the hit).
2. **LANDED by jyx1 (Struggle's second-action remainder open, see the jyx1 section).** **ON foe animation sounds 33 .. 43 rows early in s2440 (Dream Eater -43, Lovely Kiss -43, Struggle -39 / -41; 8,300 of T2W's 12,370).** One seed, three moves, same early-sound / on-time-end pattern in the ROM rows above, labs of the same moves exact: before any rule, measure what differs from the labs (player Blissey, the foe Jynx's party state, Dream Eater on a sleeping target, the loop's repeated turn shape; try a lab with the seed's real sets: `playerSetIds` [591, 595, 654] / `opponentSetIds` [599, 572, 569], trainer 175, in `corpus/2440-on.req.json`). No per-move constant should be fitted from this seed (the exact labs would regress). If it turns out to be one cause, the expected delta is ON -7,500 .. -8,300 and OFF about -150 (Struggle hit SE -18 / -10, d57 .. d71). If it is not reproducible from a lab, this is one seed's state and should be re-ranked after the next held-out corpus.

1. **PARTLY LANDED by lfh1 (sandstorm tick / confusion self-hit predecessors; the s5281 Truant-print group is left, see the lfh1 section): ON Leftovers heal after an action: SE 152 -11 .. -13** (3 seeds: s5281 9 windows, s1397 5, s4083 5 at -4 .. -6; class 02 1,284 own, 789 in the clean -11 .. -13 windows, no earlier corpus has this size). ROM: SE 152 sits 21 rows after `ItemHealHP_End2+0x0` when the heal follows a hit's hp bar (s1397 d6) and 10 after it otherwise (s1397 d5, s5281 d63); the engine's HELD_ITEM_EFFECT command is 10 / 14 / 19 rows early with SE age 17 / 23 / 18, so the net is -2 / -12 / -12. Suspected site: the held-item lead for a heal that follows a hit / a print (`battleResolutionPresentation.ts` item-heal lead and `moveAnimSounds.ts` HELD_ITEM_EFFECT age ~411; ark1 / etk2 / frc1 each landed one of these cases, Shell Bell and the second heal of an end turn, not the Leftovers-after-a-hit case). Which row is short (the command lead after the hp bar, or the SE age) is not isolated. Expected delta: ON -600 .. -900 plus the carried tails. Confirm with one Leftovers lab (foe hit, then the holder heals; and the same without the hit).
2. **ON foe animation sounds 33 .. 43 rows early in s2440 (Dream Eater -43, Lovely Kiss -43, Struggle -39 / -41; 8,300 of T2W's 12,370).** One seed, three moves, same early-sound / on-time-end pattern in the ROM rows above, labs of the same moves exact: before any rule, measure what differs from the labs (player Blissey, the foe Jynx's party state, Dream Eater on a sleeping target, the loop's repeated turn shape; try a lab with the seed's real sets: `playerSetIds` [591, 595, 654] / `opponentSetIds` [599, 572, 569], trainer 175, in `corpus/2440-on.req.json`). No per-move constant should be fitted from this seed (the exact labs would regress). If it turns out to be one cause, the expected delta is ON -7,500 .. -8,300 and OFF about -150 (Struggle hit SE -18 / -10, d57 .. d71). If it is not reproducible from a lab, this is one seed's state and should be re-ranked after the next held-out corpus.
3. **LANDED by bbk1 (see the bbk1 section; the d24 chain was the NO_EFFECT Pausex20 path of a Brick Break on a Ghost).** **ON Brick Break -> second move chain 59 early** (s3762 d24: 434 own; Brick Break windows elsewhere are only -1 / -2, 48 total). ROM rows above (`BrickBreakAnim` 40, `Pausex20` 41 .. 74, `DoHit` 76 .. 118, `MoveEnd` 185 -> `HitFromAtkAnimation` 237); engine's Shadow Ball command is at 178. Suspected site: the Brick Break script's screen-break (`BattleScript_BrickBreakAnim` / `Pausex20`) row counts in `battleResolutionPresentation.ts` / the live Brick Break adapter. One window: confirm with a Brick Break lab first.
4. **ON s1397 first rows -9** (Shadow Ball d17 / d29, Psychic d24 / d32, Calm Mind d10 / d14 / d22: 343 own over 7 windows, one seed, three moves): same shape as item 2 (state-dependent, not per move); check with item 2's lab work.

3. **ON Brick Break -> second move chain 59 early** (s3762 d24: 434 own; Brick Break windows elsewhere are only -1 / -2, 48 total). ROM rows above (`BrickBreakAnim` 40, `Pausex20` 41 .. 74, `DoHit` 76 .. 118, `MoveEnd` 185 -> `HitFromAtkAnimation` 237); engine's Shadow Ball command is at 178. Suspected site: the Brick Break script's screen-break (`BattleScript_BrickBreakAnim` / `Pausex20`) row counts in `battleResolutionPresentation.ts` / the live Brick Break adapter. One window: confirm with a Brick Break lab first.
4. **LANDED by s13a (see the s13a section).** **ON s1397 first rows -9** (Shadow Ball d17 / d29, Psychic d24 / d32, Calm Mind d10 / d14 / d22: 343 own over 7 windows, one seed, three moves): same shape as item 2 (state-dependent, not per move); check with item 2's lab work.
5. **ON per-move bodies, single windows:** Charm +20 (s5281 d37, 171), Flamethrower -5 over 24 rows (s627 d0, 120), Sludge Bomb +7 (s3762 d1 / d5, 84), Psych Up -4 (s2324 d14, 64), Skill Swap +4 (59), Dig +17 (s1397 d19, 34) and Dig -1 .. -10 (class 06, 303 over 27 windows: s1397 6 x -1, s2299 -4 / -10), Earthquake -30 (s5281 d2). Site: `moveAnimSounds.ts` per-move lead tables (T2's 07a family). Expected delta: ON -400 .. -600 if all are fitted; Dig is the only one with several windows (3 seeds), probe it first.
6. **OFF** (T2W 418 / 231 without s2440): s2440 Struggle hit SE -18 / -10 (181), Bite hit SE -19 (s3165 d1), Rock Slide hit SE 14 -7 (s627 d0), `bgm@move-animation` -15 after a faint (s2440 d71, 33). Nothing shared outside s2440; leave until item 2 says whether the Struggle rows are one cause in both scenes.

Small, unranked: Confuse Ray +1 (7 windows, 3 seeds, 129; the D4 size), `ctl-hit:13` -1 (18 windows), party summary -1 (6 windows), stat SE 239 +2 (6 windows).

**Scratch measurement.** None: no `recipe.patch` was left. The worker (150 minutes, measurement only) built the corpus and the ranking; the one cause worth most of the mass (item 2) is not isolated yet, and item 1 needs a lab before an edit.

## jyx1 (ts lane, main tree, Scene ON first, OFF checked): t2w1 Next item 2 LANDED (the script SE clock of a subbed attacker skips the SUBSTITUTE_TO_MON swap-in; T2W ON mass 12,182 -> 5,231)

Base `ca0406fe6`, commit `633e87024`. Evidence (git-ignored): `.integration/evidence/jyx1/` (`base/` `after/` the five rescores + scoreboards, `labs-base2/` `labs-after2/`, `cen/` census, `an-after/` t2k4 attribution, `pp/` d57 probe, `p/` earlier s2440 probes).

**Cause (not a per-move constant).** s2440's foe Jynx stands behind a Substitute (status2 0x1000000) in the affected windows. The ROM's `*DoMoveAnimation` launches SUBSTITUTE_TO_MON (40 script rows opponent / 42 player, plus one idle row) BEFORE the body and MON_TO_SUBSTITUTE after it; `liveSubstituteSwap.ts` already put that composite on the frames (the animation END was within 2-5 rows), but `emitMoveAnimSounds` clocked the script's SEs from the start of the command, so every body SE of Dream Eater (cell 138), Lovely Kiss (142) and Struggle (165) played 39-43 rows early. The isolated labs had no Substitute, hence exact. **Fix (presentation only, frames follow the ROM):** `liveMoveSourceAge` (battleResolutionPresentationRender.ts) returns `swapInRows = substituteSwapScriptRows(side) + 1` when `liveSubstituteSwapApplies` (and no Castform decline), else 0; `emitMoveAnimSounds` (moveAnimSounds.ts) subtracts it from `genericRow`. No battle rule / damage / RNG / event-order change; the scoreboard rows of non-subbed attackers are untouched. Play change (named): a subbed attacker's move SEs now sound later, as in the ROM.

**Before -> after.**
- s2440 probes (ROM cmp, ON): d19 Dream Eater -43 -> -2, d18 Lovely Kiss -43 -> -2, d65 Struggle -39 -> +2 (D4).
- Corpora (ON; mass, exact / offset, 0 missing / 0 extra everywhere): **T2W 12,182 -> 5,231 (2757 / 1435 -> 2767 / 1425; s2440 8,462 -> 1,511)**; T2 1,921, T2X 1,485, T2Y 1,156, T2Z 1,915 unchanged. T2W OFF 418 (497 / 132) unchanged.
- Labs (labCompare, ON, 14 labs incl. aud242g / j / k, mechanic Dream Eater / Lovely Kiss / Substitute, mvs1, hpf4m, fpi1): all unchanged except the new **`jyx1-jynx-doll-player-on`** (player Jynx behind a Substitute using Lovely Kiss and Dream Eater; `ENGINE_RNG_SEED=1`; its Splash rows are the known "no live body adapter" missing rows): mass 602 -> 43, both moves' SEs -2.
- Census 0..199, both scenes: eventsDigest + error identical 200 / 200, 0 changed commands (ON: 26 battles of shard 0 differ only in `sound`).
- Tests: the 240 files importing the two changed files / the move constants (randomRoundSoak*, lbrd, fam1*, iu120RowsMirror, animation/live*, ais2) pass; no pin needed a re-pin (no timing table was touched, so `iu120Rows.ts` is unchanged). `npm run typecheck` green.

**Left (the rest of s2440, 1,511 ON).**
- **LANDED by rcg1 (the Struggle-second-action start; the d57 .. d63 -9 (ON) / -10 (OFF) failed-Attract windows LANDED by bbk1; the ~-4..-6 recoil-print early end in the subbed case is left, see "rcg1"). Struggle second-action windows: ON SE 162 / 141 / 13 -22 (d65 / d67 / d69), -17 (d71), -9 (d57 .. d63).** OFF has the same windows (-18 / -10, 181 mass), so this is NOT the sound clock: it is the START of the second action. d65 probe: the foe's subbed Struggle is exact (+2); the recoil print ends 6 early (ENG 440 / ROM 446); then the ROM spends 18 rows from `RecoilEnd` to the next `HitFromAtkString` (`MoveEnd` 448, next `EffectRecoil` 456, print 464) while the engine's next message starts at 442, so every row of the player's Struggle is -22. d57 is the same shape after a failed Attract (`ButItFailed` ends 180, engine's Struggle print 187 vs ROM 196, -9). Next: a lab with two consecutive actions where the first ends in a recoil / failed-print tail (not a sound-clock term; same family as the chb1 / plk1 inter-action gaps, kept out of this step).
- A constant D4 residual remains on the swap windows (Dream Eater / Lovely Kiss -2, Struggle +2); no corpus makes a constant worth tuning.
- Item 1 (Leftovers heal lead) and items 3-6 are untouched.

## plk1 (integration lane): lkc1 "Left" item 1 (the player's own locked continuation turn) LANDED by plk1 for the foe-first turn; item 2 diagnosed, not landed

Base `ed7ef77c6`; production commits `982f0f90f` (Scene OFF) and `2d9ff4ce8` (Scene ON + 0-row lead); `src/engine/battleResolutionPresentation.ts` (`lockedTurnPrintLead`, `LOCKED_TURN_FOE_FIRST_LOCKED_CONTINUATION_EXTRA_ROWS`), pin `tests/lkc1LockedContinuationLead.test.ts`.

**What the "+3 rows per turn" is.** Measured on the damage-matched ROM labs (`lkc1-{iceball,outrage,rollout}-{a,c}`, seeds 647 / 77 / 192 / 1086): it is not one continuation term. (1) Dragon Rage (mv82), the foe's filler move in the lkc1 labs, has a standing +2 print -> SE 13 body constant (ROM 220 rows, engine 222; also in `aud242b-dragonrage-player-on`): a per-move constant, out of scope, and it accumulates +2 per turn in every lab that uses it. (2) The rest is turn-start phase. ROM `BattleTurnPassed` -> the first script row of the player's no-menu locked turn is 12 rows with the locker first and 13 rows with the foe first (`HandleTurnActionSelectionState` 8 / 9 rows; hpd2's 13 / 13 / 13 / 12 jitter, measured over all lkc1 / rcp2t player labs). The engine's turn start stands for a first print on script row 3, so the foe-first turn needs `u - 3 + 1` extra rows.

**LANDED by plk1 (foe first, player Rollout / Ice Ball / rampage continuation, no press):** `lockedTurnPrintLead` now uses extra +1 (oxr2's +3 stays for every other locked move, +7 after weather damage stays), in Scene OFF as before and now in Scene ON too (ON had no lead; ON engine was 1 short per turn). A lead of 0 rows (u = 2: Endeavor, Endure) is no command (a 0-frame command still costs a frame: T2Z s1564 ON window 386 -> 266 mass, OFF 19 -> 1).
- Labs, Scene OFF (mass before -> after): `lkc1-iceball-c-off` 8 -> 0, `lkc1-outrage-c-off` 4 -> 0, `lkc1-rollout-c-off` 8 -> 0 (all print / SE rows exact over 3-4 turns); `oxr2-{dig,fly}-sand-player-off`, `lkc1-outrage-a-off` stay 0.
- Labs, Scene ON: the per-turn gap is now exact, but the mass goes up (`lkc1-iceball-c-on` 36 -> 54, `lkc1-rollout-c-on` 131 -> 168, `lkc1-outrage-c-on` 176 -> 161) because the 1-row-short gap used to cancel half of Dragon Rage's +2 per turn; what is left in those labs is Dragon Rage's constant (print -> SE 13 +2, +2 per turn in print rows). Do not read them as a regression of the term.
- Corpora (RESCORE_SCENES split, mass; exact / missing / extra unchanged except as noted): T2 ON 1937 -> 1937, OFF 314 -> 314; T2X ON 1493 -> 1493, OFF 312 -> 312; T2Y ON 1168 -> 1168, OFF 188 -> 188; T2Z ON 2051 -> 1931 (exact 2082 -> 2112), OFF 257 -> 239 (all in s1564 res2, the player's Rollout against Endeavor / Stat Down / Endure openers; 0 missing / 0 extra everywhere). Evidence `.integration/evidence/plk1/{t2,t2x,t2y,t2z}-{base,after}-{on,off}`.
- Census 0..199 both scenes: eventsDigest + error identical 200/200 (base vs final: ON 8 and OFF 6 command-type-sequence changes = the lead command added / dropped, 5 OFF battles with changed timing).
- Tests: the 18 locked / Rollout / Ice Ball / iu120 files, `tests/randomRoundSoak*` (9 files), `tests/lbrd.test.ts`, `npm run typecheck`, `npm run test:gate` (361 files), `npm run build` green. No timing table touched (`iu120Rows.ts`, `moveAnimSounds.ts` unchanged).
- Why the extra is keyed on the locked move and not on the previous turn's tail: T2 s3738 d47 (foe's Dig-turn miss print after the player's Dig charge turn, u = 6) is exact at +3 and 2 rows early at +1; that window and the oxr2 weather labs keep +3 / +7. The two populations (hit tail after a Rollout / rampage vs the charge-turn tail) cannot be told apart with the data in hand; the key was chosen to match the brief's scope.

**Not landed.**
- Item 1, player first (`lkc1-iceball-a`, `lkc1-rollout-a`): the +1 per turn is the same turn-start phase in the other direction: Rollout / Ice Ball print on script row u = 2, one row before the engine's row 3 (ROM gap after the foe's second-mover Dragon Rage hit 107 rows, Outrage u = 3 108 rows; engine 108 for both; `lkc1-outrage-a-off` is exact, `lkc1-iceball-a-off` +1 per turn, ON identical). A fix needs a negative lead, i.e. 1 row off the turn-end / handoff (`BATTLE_RESOLUTION_LOCKED_CONTINUATION_HANDOFF_FRAMES`) when the next segment's first print has u = 2; the orchestrator does not know u until the transition is driven after the handoff, so this is a structural change (peek the receipt, or shorten the previous end-turn command) and was left.
- Item 3 (Rollout cumulative drift, rol1): same two terms, Dragon Rage's +2 and the u = 2 row; no third term. `lkc1-rollout-a` is NOSEED at 1500 seeds (5 locker rolls), so only its first two turns are evidence.
- Item 2 (Outrage / Thrash / Petal Dance body rows after the print, about 9 short): not touched. Outrage (mv200) has no body adapter, so the body SE and the ~6-7 rows after the hit are missing in the engine (`lkc1-outrage-a-on` 33 offset rows, mass 429); a source-named term needs the ROM body rows of mv200 first. The rcp2t player-thrash lab also drifts (-12 .. -24 after turn 1, a ThrashConfuses / print structure difference), left as is; rcp2's ThrashConfuses lead was not re-timed.
- The plk1 Sonic Boom labs (a worker-made `tools/integration/plk1/makeLabs.py`, 5+ locker rolls per lab) could not be damage-matched (NOSEED at 1500) and were dropped, not committed.

PAPERCUT: tools/integration/labCompare.sh --match-damage reports NOSEED for any lab with more than about 3 locker damage rolls (lkc1-rollout-a, lkc1-iceball-b / d, the 5-turn Sonic Boom variants), which is exactly the multi-turn locked-move labs this work needs; a lab-side `seed` search or a per-roll damage pin would unblock them.

## rcg1: a Struggle second action starts after the ROM's action gap (LANDED)

Evidence `.integration/evidence/rcg1/`; labs `tools/battle-lab/rcg1-*.json` (15, made by `tools/integration/rcg1/makeLabs.py`: Rattata / Snorlax / Voltorb, Double-Edge, Take Down, Struggle, a failed Attract, Seismic Toss as the fixed-damage second move).

- **Probe result:** a recoil print followed by a NON-Struggle action, Double-Edge / Take Down / Struggle recoil and a failed Attract tail were already exact in both scenes. The shortfall was only a Struggle SECOND action: `BattleScript_EffectRecoil` is `setmoveeffect; jumpifnotmove MOVE_STRUGGLE, BattleScript_EffectHit; incrementgamestat GAME_STAT_USED_STRUGGLE; goto BattleScript_EffectHit`, and the kernel's no-draw `game-stat-increment` event sat between the action boundary and the used print. `actionTransitionPauseFrames`' forward scan skipped `set-battler-pp-data` but not that event, so it returned null and the pause (trn176 / trn178 / trn181) was dropped: the next action began 16-20 rows early.
- **Landed (commit `2d5eed261`):** one skip line in `src/engine/battleResolutionPresentation.ts`. Presentation timing only; census eventsDigest 0..199 both scenes identical.
- **Labs (46, both scenes, `--match-damage`):** only `rcg1-st-st-foe-first` moved, ON mass 106 -> 12, OFF 16 -> 2; the other 45 unchanged (all earlier recoil labs stay exact).
- **Corpora (RESCORE_SCENES split, 0 missing / 0 extra):** T2W ON mass 5,231 -> 4,716 (exact 2767 / offset 1425 unchanged), T2W OFF 418 -> 262 (exact 497 -> 503, offset 132 -> 126); T2 / T2X / T2Y / T2Z ON and OFF unchanged (1,921 / 314, 1,485 / 312, 1,156 / 188, 1,795 / 239).
- **Left:** the recoil print itself ends ~4-6 rows early in s2440's subbed case (ENG 440 / ROM 446 at d65), not a second-action term, no source-named cause found; the d57 failed-Attract -9 was LANDED by bbk1 (it was the no-moves hold, not the pause path); remaining T2W ON mass is other s2440 items. Goal 2 (s3762 d24 Brick Break then Shadow Ball) was probed only (LANDED by bbk1, see its section): ROM rows vs engine and the ~54-row gap are in `tools/integration/rcg1/recipe-brickbreak-s3762-d24.txt`, no source-named term, no labs.

PAPERCUT: `labCompare.sh --match-damage` finds no seed for the both-Struggle labs (`rcg1-st-st-*`, NOSEED at 0..63), so their rows compare with unmatched damage rolls.

## chb1: Scene ON first charging turn, the opener's E - 2 rows before the print (ISSUES #219 side lane) [SUPERSEDED in placement by chb2: the rows now sit BEFORE the empty box, see the chb2 section at the end; the glyph results below stand] [LANDED by chb3 (re-landed with chb2)]

**Landed (commit 5441b1edf, `battleResolutionPresentation.ts` + `battleResolutionPresentationRender.ts`, Scene ON only).** One source-derived term replaces the per-move early residuals of the trb1 Goal 2 paragraph (Bounce -8, Dive -7, Solar Beam -7, Fly -5, Sky Attack -2 and the Dig -8 of the bdt1 labs). `BattleScriptFirstChargingTurn` runs `printstring STRINGID_EMPTYSTRING3` (the opener), `ppreduce`, `attackanimation`, `waitanimation`, then `printfromtable` (+0x26, the glyph). The ROM's `gAnimScriptActive` falls and the glyph follows E - 2 instruction rows later (probe rows, Solar Beam lab: A falls at 148, glyph at 155), where E is the kernel instruction count of the opener in the charge script (Bounce / Dig 10, Dive / Solar Beam 9, Fly 7, Sky Attack / Razor Wind 6). The engine presented none of those rows (chg2's `soundAgeLeadFrames = 16 - E` fixes only the sound clock; chg3's `chargeChainCarry` re-added E - 2 rows AFTER the glyph, which hid the early print from the later rows). New `BattleMoveAnimationTiming.chargeTailRows` (= E - 2, from `chargeTurnChainRows`) is presented after the charge body (minus the body's post rows: Sky Attack nets 2) by `liveMoveHitTailRows`, and when it is presented the chain carry is dropped (the two were the same rows). Not applied: Scene OFF (NO_ANIMATIONS), a charge after a modelled action (Case 2, `playerChargePrintAfterModelledAction`: glyph already exact), a substitute swap, Razor Wind (the gap-print class already carries its rows).

**Labs (Scene ON, `labCompare.sh --match-damage`, first-glyph `BattleScriptFirstChargingTurn+0x26`, ENG - ROM before -> after):** player Bounce -8 -> 0, Dive -7 -> 0, Solar Beam -7 -> 0, Fly -5 -> 0, Sky Attack -2 -> 0 (Razor Wind 0 -> 0); opponent the same set (6 / 6); `bdt1-dig-player-on` / `-opponent-on` Dig -8 -> 0 (print 244, the following rows with it). The later prints that inherited the offset (`PrintMoveMissed`, `EffectLevelDamage`) are exact too. Print-row mass (the PRINTS lines): player chg2 six labs 574 -> 502, opponent six 88 -> 30; SE rows unchanged (the sound clock was already exact: Bounce 4 / 6, Dive 6 / 2 ...). The dig / chg4 / t13b / ttb1 labs that charge after another modelled action stay identical (chg4-dig-lightscreen 15 exact, t13b-dig-foe-sand 8 exact, ttb1-kc-fly mass 4). Skull Bash (130): the Scene ON lab (`.integration/evidence/chb1/chb1-skullbash-{player,opponent}-on.json`, the bdt1 Dig lab with move 130) is NOT measurable: the engine presents a `stat` command (the Defense raise) where the ROM prints the charge glyph (ENG 70 vs ROM 159), 7 ROM SEs missing; left.

**Corpora (RESCORE_SCENES=on, `soundScoreboard.py` TOTAL mass, before -> after):** T2 1,921 -> 1,921, T2Z 1,915 -> 1,915 (both 0 missing / 0 extra), T2X 1,485 and T2Y 1,156 after (equal to the trb1 after values; I did not regenerate a T2X / T2Y base). The tail is applied in the replay windows (instrumented: 6 times on s8108, 3 on s3738, 1 on s2230) but the scored sound rows do not move: the ROM-driven replay cadence re-anchors every row after the print, and the print itself is not a scored row. The gain is lab-only (prints), no corpus is worse.

**Census 0..199**, `lsd194Census.sh` + `rst197CensusDelta.py --digest`: Scene ON eventsDigest + error identical 200 / 200 (47 battles' command timings changed, type sequences 0), Scene OFF identical 200 / 200 and byte-identical shards 2 / 2.

**Tests.** 227 importers / soak / lbrd / ais2 / ais5 / hse2 / snd1 / aud252 / aud248 / sa125 / sag130 files pass after the re-pins below; `typecheck` clean; `test:gate` 361 files / 2,851 tests green; `build` green. Re-pinned (each read from Received): `liveDigAdapter` first Dig body 198 -> 206 and the later Dig body 195 + extra -> + 8 (ROM print 244 vs 236 on the bdt1 lab); `liveFlyBounce` charge bodies +5 (Fly) / +8 (Bounce) (chg2 Fly 89 / Bounce 113); `liveSelectorsMoveAdapters` Solar Beam charge body 108 -> 115 (chg2 Solar Beam 156); `liveQ2Adapters` Sky Attack seed 244 charge body +2 (seed 376 charges after Thunder Wave: unchanged); `chg161ChargeTurnPrint` and `trn181ActionTransitionOn` Scene ON residuals Dig 0 -> 8 and Solar Beam 0 -> 7: those two measure the glyph from the ROM's box row (the empty print, which has no glyph and no sound), the engine's box starts E - 2 rows before the ROM's opener, so the box-relative residual becomes exactly E - 2 while the absolute glyph rows are exact on the labs above. `tests/helpers/iu120Rows.ts` gained `CHB1_CHARGE_TAIL_ROWS` (91: 8, 340: 8, 291: 7, 76: 7, 19: 5, 143: 2); `iu120RowsMirror` passes.

**Goal 2 (class 07a per-move SE constants): measured, NOT landed (no shared source-named term).** Damage-matched Scene ON ROM labs, engine - ROM:

| move | lab | result | reading |
| --- | --- | --- | --- |
| Overheat 315 (**LANDED by ohs1**: the term is one VBlank-overrun lag frame per flame creation step, see "ohs1") | aud242e-overheat-player-on | SE 171 / 145 +0, the four SE 147 (SE_M_FIRE_PUNCH) at ROM 170 / 178 / 188 / 198 ENG 167 / 175 / 185 / 195 = -3 each, later rows within 1 | the only in-body constant: the first FIRE_PUNCH SE follows the `waitforvisualfinish` after the three flame batches; the extractor's flame lifetime (`AnimOverheatFlame_Step`, `exact: duration`, tools/extract/extract-anim-sound-timing.ts) releases the wait 3 frames before the ROM (the batches are created at f0, f0 + 7, f0 + 14, the wait at f0 + 21, ENG release f0 + 40, ROM f0 + 43). The wait polls every frame (`Cmd_waitforvisualfinish` does not install `WaitAnimFrameCount`), so it is not poll phase; what still counts for 3 more frames is not identified (a per-sprite or palette-task lifetime), so it stays a per-move constant |
| Scary Face 184 | aud242k-scaryface-player-on | 8 / 8 SE exact, mass 0 | the body is ROM-exact on a clean start; the corpus -4 comes from the context before it |
| Sludge Bomb 188 | aud242i-sludgebomb-player-on | 21 / 21 SE exact, mass 0 | same |
| Shadow Ball 247 | aud242b-shadowball-player-on | 4 / 4 SE exact, mass 0 | same |
| Cross Chop 238 | mechanic-cross-chop-player-machoke-opponent-onix | the rows inside the body are exact (SE 140 -> 136 +42 / +42, 136 -> 14 +38 / +38), the whole body is -21 | inherited from the first action (Tackle, "ENG has no live body adapter for mv33", hit SE 13 -14), not a Cross Chop constant |

So the 07a Scary Face / Sludge Bomb / Shadow Ball / Cross Chop deltas of t2z1 Next 5 are start offsets inherited from the previous action, not body lengths; only Overheat's four post-wait SEs are a real in-body term (-3), and I found no source-named reason to land it as a table row.

**Left.** Skull Bash first-turn print (engine presents the stat command first), the Overheat `waitforvisualfinish` +3 (LANDED by ohs1), Sky Attack's remaining print residual (prints mass 13 -> 11 / 16 -> 12: the opener's 2 post rows), a charge after a modelled action on the opponent side if a lab shows it, the player's second-turn miss lead (rcp1 "Still open (a)", not attempted), and regenerating T2X / T2Y bases. `PAPERCUT:` the trb1 evidence dir (`.integration/evidence/trb1`) is not in worktrees, so the before numbers were regenerated here (about 10 minutes).

## chb2: Scene ON first charging turn, the E - 2 rows move BEFORE the empty box (ISSUES #219 side lane) [REVERTED on fold-c (sprite-order host failures), RE-LANDED by chb3 with the `actionTransition` mark]

**What was wrong.** chb1 put the opener's E - 2 instruction rows between the engine's charge-turn empty box (`printstring EMPTYSTRING3` at `BattleScriptFirstChargingTurn`) and the charge glyph. The glyph became exact but the box became E - 2 rows early against the ROM (`chg161ChargeTurnPrint` [0,4,0] -> [8,4,7], `trn181ActionTransitionOn` Solar Beam 0 -> 7). ROM rows (`labCompare.sh --rows`, `.integration/evidence/chb2/rows1`, `rows2`): the ROM box clear is the first `BattleScriptFirstChargingTurn+0x4` ex1 (player) / ex2 (opponent) row + 1, i.e. the ROM glyph minus the chg161 box -> glyph value (Solar 119, Dig 206); the E - 2 rows sit between the script start and that box, not after it.

**What landed (presentation timing only).** `projectBattleResolutionCommands` presents the E - 2 rows as a no-visual `move-animation` pause command (`timing.minimumFrames = rows`, battler = last move attacker) BEFORE the box. The charge animation body keeps `soundAgeLeadFrames + rows` (the sound clock still starts at the script start) and a new `chargeBodyPostTrim` timing field; the render side then skips `rows.post` on that body (the post rows were the opener's own, now inside the pause), which fixed Sky Attack's glyph +2. chb1's `chargeTailRows` / `chargeTurnBodyTailTiming` after-body tail is removed; `chargeTailPresented` still dedupes the carry rows. `tools/integration/trn176Predict.ts` `productionGap` anchors the chargeOpener `first` on the box message row. No rule / damage / RNG / event order change.

**Box and glyph, ENG - ROM (Scene ON, `--rows --match-damage`; all 0 after, player and opponent):**

| move | box ROM row | glyph ROM row | box / glyph before (chb1) | after |
| --- | --- | --- | --- | --- |
| Dig (bdt1 labs) | 38 | 244 | box -8 / glyph 0 | 0 / 0 |
| Bounce | 38 | 113 | box -8 / 0 | 0 / 0 |
| Dive | 37 | 167 (player), 163 (opponent) | box -7 / 0 | 0 / 0 |
| Solar Beam | 37 | 156 | box -7 / 0 | 0 / 0 |
| Fly | 35 | 89 | box -5 / 0 | 0 / 0 |
| Sky Attack | 34 | 194 | box -2 / 0 | 0 / 0 |

Razor Wind: box -4 (ENG 30, ROM 34), glyph exact; untouched (the gap-print class, the chg161 +4 residual), left. Bounce player print mass reads 479 vs chb1's 471: a pairing artifact of the empty-box "extra" print now being exact (the box matches), not a new miss.

**Tests.** The chb1 re-pins are reverted to their ROM-exact originals: `chg161ChargeTurnPrint` [0,4,0] (box -> glyph rows, ROM glyph - box), `trn181ActionTransitionOn` Solar Beam 0 (box 37 / glyph 156), `liveDigAdapter`, `liveFlyBounce`, `liveSelectorsMoveAdapters`, `iu120Rows` (the body command no longer carries the tail). `liveQ2Adapters` seed 244 Sky Attack body `ages - 2` (post rows trimmed: chg2-skyattack-*-on box 34 / glyph 194 exact, 376 unchanged). Verified: the 17-file set (chb1 re-pins, `randomRoundSoak*`, `lbrd`, `iu120RowsMirror`) 212 / 212; `vitest related` shard 1/3 of the importer set 202 files / 1740 tests; `npm run test:gate` 361 files / 2851 tests; `npm run typecheck` and `npm run build` clean.

**Corpora (rescoreAll, ON), before -> after:** T2 1,921 -> 1,921, T2Z 1,915 -> 1,915 (0 missing / 0 extra), T2W 12,166 -> 12,166; no corpus is worse. **Census 0..199 (`lsd194Census.sh` + `rst197CensusDelta.py --digest`):** ON eventsDigest + error identical 200 / 200 (47 battles' command type sequences changed by the inserted pause command), OFF identical 200 / 200 and byte-identical shards 2 / 2.

**[Razor Wind box -4 LANDED by rzw1, see the rzw1 section at the end]** **Left.** Razor Wind box -4; the render-side substitute-swap exclusion chb1 had cannot be reproduced at projection time, so a pause may now be presented in that case; Skull Bash, the Overheat +3 and the other chb1 "Left" items; T2X / T2Y bases not regenerated; the remaining two thirds of the `vitest related` importer set (shards 2/3 and 3/3) were not run (machine load; the gate and the 17-file set cover the changed shape).

## lfh1 (integration lane): t2w1 "Next" item 1, the end-turn Leftovers heal after a hit, LANDED for the sandstorm tick and the confusion self-hit; the Truant-print group left

**Cause (ROM labs, Scene ON, `tools/integration/lfh1/makeLabs.py`).** The class-02 windows were three different predecessors of `BattleScript_ItemHealHP_End2`: s1397 d6 / d7 / d8 / d44 / d45 follow an end-turn sandstorm hit (SE 13), s4083 d6 / d14 / d16 follow a confusion self-hit (SE 13), s5281 d45 / d49 / d57 / d63 .. follow a Truant "loafing" print. ROM labs `lfh1-sandself` (Sandstorm hits the Leftovers holder), `lfh1-sandother` (it hits the other mon, the holder heals) and `lfh1-confself` (confusion self-hit, Leftovers holder) reproduce the first two at -14 (SE 152). The heal's `playanimation` is a HandleBattleAnimation request, which waits while the hit's effectiveness SE (13 = 73 rows) is still playing: the first SE 152 is max(End2 + 10, hit SE 13 + 81) (73-row gate + 8, the shb1 / ark1 relation). A short bar (Leftovers heal / sandstorm damage of a few hp) leaves the SE playing, so the ROM heal is up to 14 rows later than End2 + 10; the engine had no gate here.

**LANDED by lfh1** (`battleResolutionPresentation.ts` `endTurnItemHealSeGate`, one gate, two call sites in the hp-command tail post-pass; Scene ON only): `seg127StatusSeGateRows({songId: pendingBattleSeSong, seAgeRows: 53 + |hp change| (+1 for the self-confusion tail)})` added to the hp command's tail when the next command is the HELD_ITEM_EFFECT command (weather tick) or a sprite-visibility then HELD_ITEM_EFFECT (self-confusion hit). 53 is the engine's hp command -> item SE age with the restart lead 15 (38 + bar). It is the ark1 `HP_ITEM_RESTART_SE_FIXED_ROWS` relation (54) for the shapes that have no two MoveEnd rows. Presentation timing only: census 0..199 eventsDigest identical both scenes (ON 9 battles' command timing changed, OFF 0 changed).

**Labs (ON, `labCompare.sh --match-damage`, SE mass before -> after):** `lfh1-sandself-on` 140 -> 0 (SE 152 -14 -> 0), `lfh1-sandother-on` 145 -> 5 (the 5 left are the other rows of the lab), `lfh1-confself-on` 129 -> 64 (heal -14 -> -1, the ROM's own SE 13 is -1 here; the other 64 is Dragon Rage turns, not this item). The 52 earlier item-heal / trap labs (ark1-*, etk1b-*, etp1-sandstorm / sandstorm5 / hail / hail5 / leftovers / shellbell / curse / wrap / firespin / whirlpool, frc1-*, hie1 .. hie6m, hih1-*, kse1-*, trp1-*) are identical before and after.

**Corpora (soundScoreboard, mass, ON / OFF, 0 missing / 0 extra everywhere).** T2 4604 exact / 1921 mass ON (OFF 314) unchanged; T2X 1485 (312) unchanged; T2Y 1156 (188) unchanged; T2Z 1795 (239) unchanged; **T2W ON 12,182 -> 11,632 (exact 2757 -> 2792; s1397 730 -> 430 and s4083 561 -> 311 in move-animation SE, no other seed changed)**, T2W OFF 418 unchanged. Evidence `.integration/evidence/lfh1/{t2,t2x,t2y,t2z,t2w}-{base,after}`.

**Tests.** All 276 tests/ files importing `battleResolutionPresentation` plus `lbrd`, `randomRoundSoak*` and the tools-as-scripts set (ais2, ais5, hse2, snd1, aud252, aud248, sa125, sag130) pass with no re-pin (no table or constant that a test pins was touched; `iu120Rows.ts` untouched); `npm run typecheck`, `npm run test:gate` (361 files, 2851 tests) and `npm run build` pass.

**Left (ranked).**
1. **LANDED by trt1 (see the trt1 section; the "rule gap" below was a lab bug: lfh1's lab used species 287, which is not Slakoth).** s5281 Truant "loafing" predecessor (the -11 group, about 9 windows / 27 SE 152 rows in T2W ON).** The heal after a Truant print is ~11 rows early, but the lab `lfh1-truant-{on,off}` (the generator is `makeLabs.py` scenario `truant`) is unusable: the engine attacks on turn 1 where the ROM loafs (the engine's Truant switch-in rule differs from the ROM's, a rule gap, out of scope), so the two sides diverge before the first heal. Needs a Truant lab whose first turn agrees (a Truant mon that did not just switch in, or `truantTurn` set by a previous move), then a print lead for the second-mover Truant print; corpus evidence only until then, not fitted.
2. s4083 d14 / d16 (-5 / -6 residue, ctl-hit windows after a confusion self-hit): not reproduced by `lfh1-confself` (the lab's heal is -1), so they are a different term.

PAPERCUT: tools/integration/labCompare.sh needs the scene-suffixed lab names (`lfh1-sandself-on`, a bare `lfh1-sandself` is "no such lab"), ~3 minutes lost.
PAPERCUT: a Truant lab cannot start (the engine attacks on turn 1, the ROM loafs), so there is no way to build a lab for Truant-print timing without first fixing the rule gap, ~25 minutes lost.

## bbk1: a no-effect Brick Break and the no-moves box's dismiss hold (both LANDED)

Evidence `.integration/evidence/bbk1/` (git-ignored); labs `tools/battle-lab/bbk1-bb-*.json` (6) and `bbk1-att-st-*.json` (2), both made by `tools/integration/bbk1/makeLabs.py`. Presentation / sound timing only; census 0..199 both scenes eventsDigest identical 200/200 (arms `*-wt-2b7b59f45` vs `*-18c2c7632`), `tree/` copies deleted.

**1. s3762 d24, Brick Break then Shadow Ball (commit `91dd85a0e`).** `Cmd_attackanimation` runs `BattleScript_Pausex20` (`pause B_WAIT_TIME_SHORT`) when `gMoveResultFlags & MOVE_RESULT_NO_EFFECT` (a Ghost target for a Fighting move), and `BattleScript_BrickBreakDoHit`'s `resultmessage` is 13 instructions after its `attackanimation` (the generic ITDOESNTAFFECT branch of `sourcePauseUsedMoveHoldFrames` looked back 12). The used print therefore kept one row per interpreter execution only up to 12 and the not-affected print never got the Pausex20 / hitanimation / waitstate rows (ROM used print 31 -> print 108; engine 78 -> 92 before, 108 after). One constant: the back-scan limit 12 -> 13 (`src/engine/battleResolutionPresentation.ts`).
- Labs `bbk1-bb-ghost-{plr,foe}-{first,second}` (Machamp 68 / Misdreavus 200, Brick Break 280 then Shadow Ball 247) ON mass 379 / 379 / 9 / 8 -> 8 / 8 / 9 / 8 (the remaining 8 is the SE -1 / -2 residual, not the chain's timing); OFF 0 -> 0; `bbk1-bb-hit-*` (Vaporeon, a damaging Brick Break) 0 -> 0; the five older Brick Break labs (screens, none, aud260, mechanic-brick-break-*) unchanged.
- Pins: `tests/bbk1BrickBreakScreen.test.ts` ON `[message 78, message 92]` -> ROM used print 31 / print 108; OFF `[message 25, move-animation 53, message 92]`.
- T2W: ON 4,150 -> 3,726 (the s3762 d24 window is gone), OFF 262 unchanged; T2 / T2X / T2Y / T2Z unchanged.

**2. s2440 d57 / d59 / d61 / d63, the Struggle after a failed Attract (commit `b8f53f634`).** The ROM (d57): box wait ends (`NoMovesLeft+0x3 ex0` 32), `EffectAttract+0x0` 39, used print `+0x2 ex2` 41 (9 rows after the box), the failed print `ButItFailed+0xa` 100, MoveEnd 180, `EffectRecoil+0x0` 188, `HitFromAtkString+0x1 ex1` 196 (16 rows: the action-transition pause, exact since rcg1), SE 162 at 236. The engine's dismiss hold after the no-moves box (`NO_MOVES_DISMISS_HOLD_FRAMES` 9 ON / 8 OFF, enc276) was measured with the Struggle as the turn's FIRST action (ROM d65: box end 36 -> `EffectRecoil+0x0` 43 -> used print 51), so it contains Struggle's own `EffectRecoil` -> `HitFromAtkString+0x1` rows; with the other side acting first those rows come after that action (the 16-row pause), and counted twice put every later row +7 (ON) / +6 (OFF). Fix: the hold is `NO_MOVES_OTHER_FIRST_ACTION_HOLD_FRAMES` = 2 (both scenes) when the resolution's first used print is not the Struggle (move 165; `struggleOpensResolution`, `battleResolutionPresentation.ts`), else unchanged. The 9 / 8 minus 7 / 6 both give 2.
- Not the first guess: the engine's `move-animation b1 min 16` + two sprite-visibility commands in the d57 window are the (correct, lab-exact) action-transition pause, not a substitute swap.
- Labs `bbk1-att-st-{foe,plr}-first` (a genderless Voltorb's failed Attract, then a Rattata's Struggle move 165): print +0 everywhere, SE -1, ON mass 5, OFF 0, unchanged by the fix (they have no no-moves box, so they pin the 16-row pause, not the hold). The ROM evidence for the hold is the four T2W windows each in Scene ON and OFF (real ROM captures). A lab that makes a real no-moves Struggle (Splash under Taunt, enc276-struggle) with the foe's Attract first was not built: the first attempt (`Taunt` turn 1, second turn by AI) diverged in turn 1 and the lab runner only follows one scripted turn well; that is the missing pin.
- Windows: ON d57 / 59 / 61 / 63 mass 42 -> 0 each (168), OFF 6 -> 0 each (24); d65 .. d71 (Struggle first) unchanged. Struggle labs (14 Struggle-related labs, `rcg1-*` and `enc276-*` among them) unchanged (ON `rcg1-st-nodoll-plr` 520 with `--match-damage`). Pin: `tests/enc276ForcedTurnNoMenu.test.ts` (`struggleOpensResolution` and the hold ordering).
- T2W ON 3,726 -> 3,558, OFF 262 -> 238; T2 / T2X / T2Y / T2Z unchanged. The idle sprite bounce's `NO_MOVES_BOUNCE_STOP_AFTER` (6) is now past the 2-row hold on these turns; the ROM bounce stop was not re-measured there (visual only, no sound row).

**Numbers (RESCORE_SCENES split, 600000 ms, 0 missing / 0 extra in every corpus; base 18c2c7632 -> final b8f53f634, mass).**

| corpus | ON | OFF |
|---|---|---|
| T2 | 1,921 -> 1,921 | 314 -> 314 |
| T2X | 1,485 -> 1,485 | 312 -> 312 |
| T2Y | 1,156 -> 1,156 | 188 -> 188 |
| T2Z | 1,795 -> 1,795 | 239 -> 239 |
| T2W | 4,150 -> 3,558 (exact 2828 / offset 1364 after) | 262 -> 238 (exact 507 / offset 122 after) |

Tests: `tests/randomRoundSoak*` + `lbrd` + `iu120*` (12 files, 157 tests) and the enc276 / bbk1 / stl109 / no-PP Struggle / hse2 / sdl119 subset (36 tests) pass with no re-pin of an existing value; `iu120Rows.ts` untouched; `npm run typecheck`, `npm run test:gate` (361 files, 2851 tests) and `npm run build` pass. `tests/liveSpriteOrderHost.test.ts` fails 2 tests on the base 18c2c7632 too (not this step's; outside the gate).

**Left (ranked).**
1. A real no-moves Struggle lab with the other side's non-Struggle action first (pins the hold of 2 for Attract and the other first-mover moves; only Attract is ROM-measured here, other first-mover moves share the same 2 on faith).
2. s2440 d65 .. d71 recoil print ends ~4-6 rows early in the subbed case (unchanged, see rcg1), then the s5281 Truant group (lfh1 / trt1).

PAPERCUT: `tools/audio/rescoreAll.sh` prints only "FAIL seed scene" when a seed's compare step fails; a run-loop that greps only TOTAL then reports a corpus with one aligned seed missing as a real mass change (T2Z base looked like 1,581 / 221 until seed 6395 was re-run): check the aligned-seed count in every scoreboard.
PAPERCUT: `labCompare.sh --match-damage` reports NOSEED for the old `bbk1-brickbreak-*` hand-written labs; `npm run typecheck` takes about 4.7 minutes on this box and `npm run build` 5 minutes while another job holds the CPU.

## s13a (integration lane, Scene ON first, OFF checked): t2w1 Next item 4 LANDED (the player's asleep / woke-up head inside the foe's locked Dig strike turn)

Recipe section LANDED by s13a: t2w1 "Next" item 4 (s1397 Shadow Ball d17 / d29, Psychic d24 / d32, Calm Mind d10 / d14 / d22, first rows -9; ISSUES #219). Presentation timing only; no rule / damage / RNG / event-order change.

**Cause (one shared state, not per move).** In every -9 window the foe's turn is its Dig strike (a locked action), which the engine appends as segment 1 of the previous turn's resolution (`appendBattleResolutionLockedActionContinuation`), and the player (moving first) opens that turn with the asleep print ("is fast asleep!", the Rest sleep) or the "woke up!" print. The ROM runs that turn as a fresh one (first command at commit + 9, asleep print `BattleScript_MoveUsedIsAsleep` / `BattleScript_MoveUsedWokeUp` at 6 + u). The engine did two things differently: (1) `turnOpensWithAsleepPrint` / `turnOpensWithAsleepPrintHold` read `state.segments[0]` (the previous turn's events) instead of the current segment, so the asleep-print hold (u - 2 ON / u - 1 OFF) was never applied to a continuation segment; (2) `sceneOnPlainHitContinuation` did not recognise a continuation whose first event is the other battler's attackcanceler status row followed by the asleep / woke-up print, so the Scene ON turn got no `confirmHandoff` commit + 9 start. Fix, `battleResolutionPresentation.ts`: both asleep helpers use `state.segments[state.segmentIndex]`, and `sceneOnPlainHitContinuation` returns true for that opening (new helper `isAsleepPrintEvent`; the `set-battler-status-data` first event of the other battler at `B_SCR_OP_ATTACKCANCELER` plus a wake-up print or the asleep print).

**Lab.** `s13a-sleepdig-{on,off}` (`tools/integration/s13a/makeLabs.py`, both scenes; a level 50 Espeon Rest / Calm Mind vs a level 50 Snorlax that has only Dig; the faster Espeon is hurt by turn 2's Dig strike, Rests on turn 3 and is asleep, then wakes, during the Dig strike turns 4 and 6). ROM rows before the fix: ON asleep print -8 (segment 1), SE 197 -6, woke-up print -9. **Lab ON SE mass 86 -> 20 (asleep print / SE 197 now -2 / 0, woke-up print +0; the rest is the Rest turn and the charging turns, not this item); lab ON prints mass 83 -> 26; OFF SE mass 3 -> 3, OFF prints 589 -> 579.** Evidence `.integration/evidence/s13a/labs-{base,after}`. (Damage of the first Dig differs by 2 HP between ROM and engine, a rule-level difference unrelated to timing; the lab was compared without `--match-damage` and the rows used are before that hit's bar.)

**Corpora (soundScoreboard, mass, ON / OFF, 0 missing / 0 extra everywhere).** T2W ON 4665 -> 4348 (exact 2804 -> 2825; s1397 601 -> 284, no other seed moved); T2W OFF 418 -> 408; T2 ON 1921 -> 1875 (exact 4604 -> 4611), T2 OFF 314 -> 305; T2X 1485 (312), T2Y 1156 (188), T2Z 1795 (239) identical. The 7 target windows are now 0 / +-1 except d10 (mass 23). Evidence `.integration/evidence/s13a/{t2,t2x,t2y,t2z,t2w}-{base,after}-{on,off}`.

**Census** 0..199 both scenes: eventsDigest + error identical 200 / 200 (ON 63,769 commands, OFF 62,397), 0 changed commands.

**Tests.** The 292 files (all importers of `battleResolutionPresentation`, `randomRoundSoak*`, `lbrd`, and ais2 / ais5 / hse2 / snd1 / aud252 / aud248 / sa125 / sag130) pass with no re-pin; no timing table, `moveAnimSounds.ts` or `iu120Rows.ts` was touched; `npm run typecheck`, `npm run test:gate` (361 files, 2851 tests) and `npm run build` pass.

**Left.**
1. chb1 "Left" Overheat (four SE 147 rows -3 after a `waitforvisualfinish` on `aud242e-overheat-player-on`): **LANDED by ohs1** (see "ohs1").
2. s1397 d10 residue (mass 23 left in the window) and the remaining -2 on the ON asleep print in a continuation segment (lab: SE 197 exact, print -2; the Rest turn before it carries the same -6 .. -12 shift): not a separate cause identified.
3. The Rest turn itself in the lab (`BattleScript_EffectRest` print -6, `PresentHealTarget` -12) is a separate, unmeasured term.

## trt1 (side lane): lfh1 "Left" item 1 LANDED (the Truant "loafing" print after a no-effect / MoveEnd-only first action was 11 rows early, which moved the end-turn Leftovers heal -11; T2W ON mass 4665 -> 4141)

**No rule gap (the lfh1 note was a lab bug).** `lfh1-truant` used species 287, which is not Slakoth (SPECIES_SLAKOTH is 364, SLAKING 366, `reference/pokeemerald/include/constants/species.h`), so neither side was a Truant mon and the "ROM loafs / engine attacks" divergence was an unrelated start-up difference. With 364 / 366 the engine and the ROM agree on the loafing turn: turn 1 both attack (truantCounter 0 for a battle-start lead), turn 2 the Truant mon loafs (`BattleScript_MoveUsedLoafingAroundMsg+0x5` print, then the end-turn Leftovers heal), turn 3 it attacks again. Checked in `lfh1-truant{,fast,foe,foefast,de,deself}-{on,off}` (`tools/integration/lfh1/makeLabs.py`, Truant mon on the player side / the foe side, slower / faster than its opponent; every hp change equal in all 11 labs, DAMAGE "same"). No battle rule was touched.

**Cause (ROM lab `lfh1-truantde-on`, `-off`).** s5281 d45 / d49 / d57 / d63 (all four windows have the same engine command shape `message, message, sprite-visibility x2, message (loaf), sprite-visibility x2, HELD_ITEM_EFFECT`) are a Dream Eater that fails ("It wasn't affected!") by the faster mon, then the slower Truant mon's loaf print, then the end-turn Leftovers heal. ROM: `WasntAffected+0x6` print (row 70) -> `MoveEnd` (163) -> `EffectHit` 171 -> `MoveUsedLoafingAroundMsg+0x5` print (175) -> `ItemHealHP_End2+0x0` (278) -> SE 152 (288): the loaf print opens 104 rows after the no-effect print, exactly as a normal used-move print after the same failed move (the lab's turn 3, +0). The engine had no action-transition pause for the loaf print (`ACTION_TRANSITION_NEXT_PRINTS` had no `STRINGID_PKMNLOAFING`), so the print opened 93 rows after (-11) and the heal / its 5 SEs / the heal print inherited the -11.

**LANDED by trt1** (`battleResolutionPresentation.ts`, one name added to `ACTION_TRANSITION_NEXT_PRINTS`: `STRINGID_PKMNLOAFING`; the trn176 rule E + 1 + d + n + 6 + u applies unchanged, no constant: the lab prints are +0 in both scenes). Both scenes (the rule is scene-independent). Presentation timing only: census 0..199 eventsDigest identical both scenes (one battle, seed 20, gets a 12 / 9-row draw-nothing pause command in each scene: the 200/200 digest / error identical, 199 battles command-identical).

**Labs (SE mass / print mass, before -> after; `labCompare.sh`):** `lfh1-truantde-on` 91 / 28 -> 36 / 6 (loaf print -11 -> 0, heal SE 152 x3 + 228 + 102 + print -11 -> 0; the 36 is the Dragon Rage hit's own SE 13 +2 / heal +3 rows of turns 1 and 3), `lfh1-truantdeself-on` SE 4 -> 4, prints 11 -> 0, `lfh1-truantde-off` prints 15 -> 7 (SE 0 -> 0), `lfh1-truantdeself-off` prints 11 -> 0. Unchanged: `lfh1-truantfast-{on,off}`, `lfh1-truantfoefast-{on,off}` (the loaf is the turn's first action, no transition). **Worse by 2 rows (named):** `lfh1-truant-on` and `lfh1-truantfoe-on` (the loaf follows a Dragon Rage hit) SE 60 -> 70, prints 10 -> 14: the loaf print after a hit moved from +0 to +2 because it now follows the same hit-to-next-print chain as the next action's used print (ROM hit SE 13 -> next print 96 rows in both; the engine's SE 13 is +2 in these Dragon Rage labs, an existing offset, so the loaf print after a hit now carries it like every other next-action print); the OFF twins `lfh1-truant-off` / `lfh1-truantfoe-off` prints 7 -> 7 (exact 7 -> 8).

**Corpora (soundScoreboard mass / exact, 0 missing / 0 extra everywhere, ON / OFF; `.integration/evidence/trt1/{t2,t2x,t2y,t2z,t2w}-{base,after}`, base = HEAD `6d7438d87`):** T2 1921 / 4604 (OFF 314) unchanged; T2X 1485 (312) unchanged; T2Y 1156 (188) unchanged; T2Z 1795 (239) unchanged; **T2W ON 4665 -> 4141 (exact 2804 -> 2842; s5281 move-animation SE mass 949 -> 425, no other seed changed)**, T2W OFF 418 unchanged. So the s5281 windows d45 / d49 / d57 / d63 (-11 / -12) are exact now (38 more exact rows, -524 mass); the ~425 mass left in s5281 is other terms.

**Tests.** `vitest related` on `battleResolutionPresentation.ts`, shard 1/3: 202 files / 1740 tests pass, no re-pin (no test pins the loaf print; `iu120Rows.ts` untouched, no table / move animation touched); `tests/lbrd.test.ts` + `tests/randomRoundSoak*.test.ts` (10 files, 135 tests) pass; `npm run typecheck`, `npm run test:gate` (361 files, 2851 tests) and `npm run build` pass. Shards 2/3 and 3/3: 4 tests fail in 2 files, identically on the base `6d7438d87` with the change reverted (so not caused by trt1; ledger them): `tests/land75HiddenBattler.test.ts` (battle 533 and battle 713: `b.orderKnown && b.allocatorKnown` false, sprite-order host) and `tests/liveSpriteOrderHost.test.ts` ("tracks the order across bodies on 20 generated battles" and "host tracker == pure transform at every command edge"); every other importer file passes (shard 2: 201 / 202 files, shard 3: 200 / 201).

**Left.** (1) The remaining ~425 mass in T2W s5281 and the s4083 d14 / d16 ctl-hit residue (lfh1 Left item 2) are other terms. (2) The loaf print after a hit now carries the existing SE 13 +2 of Dragon Rage-sized hits (see the labs above): if a later step fixes the hit SE 13 offset in those labs the loaf print follows with it. (3) A Truant mon that loafs as the turn's first action (`truantfast`) has no transition: exact already.

PAPERCUT: lfh1's `makeLabs.py` Truant scenario used species 287 (not Slakoth), which sent two steps (lfh1 and this one) down a "rule gap" that did not exist; a species-name check in the lab generator (or `SLAKOTH = 364` in the table) would have caught it, ~25 minutes lost in lfh1 and ~10 here.

## ohs1 (ts lane, Scene ON first, OFF checked): chb1 "Left" Overheat LANDED (the four SE 147 rows were -3: each of the three flame creation steps overruns VBlank); Razor Wind box -4 not landed (ISSUES #219)

Presentation / sound timing only (`tools/extract/extract-anim-sound-timing.ts` -> `src/data/gen/anim-sound-timing.json`); no rule, damage, RNG or event-order change. Base `75cda97b8`, commit `1d552d832`.

**Cause (ROM lab `aud242e-overheat-player-on`, per-frame `AnimateSprites` hook).** The ROM's `AnimateSprites` log has no call at wall frames 128 / 136 / 144: the three script steps of `Move_OVERHEAT` that run `create_overheat_flame_sprite` (8 / 8 / 6 sprites in one script iteration each, `battle_anim_scripts.s` ~9288) each overrun VBlank, the same mechanism as the Thunderbolt orb / MetallicShine / ScaryFace lags. The script clock (iterations) therefore runs 1 frame behind the wall clock after every such step, so the SE 147 rows after the `waitforvisualfinish` sound 3 frames after the iteration count (ROM 170 / 178 / 188 / 198, ENG 167 / 175 / 185 / 195). The visible flame / splat body (`src/animation/overheat.ts`, flame ages 64 / 72 / 80, splats 107 / 115 / 125 / 135, first inactive age 229) was already ROM-exact; the earlier "undiagnosed per-sprite lifetime" hypothesis (docs/aud242-move-anim-sounds.md 9.4) was wrong, the wait releases on time in script iterations. `after: frame` (not `frame - 0.5` as Thunderbolt): SE 145 plays in the same iteration before the first creation step and stays exact at 127.

**LANDED by ohs1.** `OVERHEAT_FLAME_STEP_LAG = 1` in the extractor: one `lags` entry per distinct creation frame of `create_overheat_flame_sprite` (not a per-row offset). Only variant 358 (Move 315, all 12 slots) changed: SE 147 frames 103 / 111 / 121 / 131 -> 106 / 114 / 124 / 134. `create_overheat_flame_sprite` is used only by `Move_OVERHEAT` (24 lines), so no other move shares the term. `tests/aud242eMoveAnimSounds.test.ts` `overheat-player` is now `{ delta: 0 }` (no per-row exception).

**Labs (SE mass, before -> after; `labCompare.sh`).** `aud242e-overheat-player-on` 14 -> 2 (SE 147 x4 -3 -> 0; the 2 left are the self-drop SE 245 +1 and the faint SE 16 -1; the SE 13 hit is exact), `mechanic-overheat-player-solrock-opponent-shuckle-on` 12 -> 0, `mechanic-overheat-opponent-magcargo-player-shuckle-on` 13 -> 1, `prep16-hist-overheat-opp-after-tackle-on` 28 -> 16, `mechanic-overheat-solrock-shuckle-off` (Scene OFF) 2 -> 2 (no animation sounds in OFF). Both sides exact. `prep16-overheat-acc-opponent` / `prep16-overheat-alt-player` show 6661 -> 6673 / 6657 -> 6669: a pairing artifact (these labs are mis-staged, the ROM opens with a Splash and the whole body is ~834 rows off); the relative SE 147 offset improved from -3 to 0.

**Corpora (soundScoreboard mass, 0 missing / 0 extra everywhere; `.integration/evidence/ohs1/{t2,t2x,t2y,t2z,t2w}-{base,after}-{on,off}`).** T2 ON 1875 / OFF 305 unchanged; T2X ON 1485 -> 1461 (OFF 312 unchanged); T2Y 1156 / 188 unchanged; T2Z ON 1795 -> 1743 (OFF 239 unchanged); T2W ON 2733 / OFF 228 unchanged. No corpus worse. (bbk1's PROGRESS quotes T2W ON 3,558 / OFF 238; the measured base here is 2733 / 228.)

**Census** 0..199 both scenes: eventsDigest + error identical (200 / 200), tree copies deleted.

**Tests.** `tests/aud242e*` / `fam1*` / the importers of the extractor's output, `tests/randomRoundSoak*.test.ts`, `tests/lbrd.test.ts` pass; `battleSoundTable.ts --check` clean; no residual Overheat pin in tests/; `iu120Rows.ts` untouched.

**[LANDED by rzw1: the E - 2 pre-box pause now covers Razor Wind, see the rzw1 section at the end]** **Goal 2, Razor Wind first charging turn empty box (ON, ENG 30 vs ROM 34): found, NOT landed.** The term is the same E - 2 pause chb1 / chb2 modelled before the empty box (`chargeTurnOpenerExecution` E = 6 for Razor Wind as for Sky Attack, so 4 rows; the glyph is exact). chb2's production change was reverted in `8b197a1f3` (the pre-box pause invalidated the live sprite-order / palette hosts: `liveSpriteOrderHost`, `land75HiddenBattler`) and chb3 (side lane, commits `e7a79dc56`, `0108873a7`) re-lands it with `actionTransition`. A Razor-Wind-only pause here would duplicate and collide with that mechanism, so it is left to chb3.

**Left.** (1) Razor Wind box -4 (chb3). (2) The +1 / -1 after the hit in the Overheat labs (SE 245 +1, the next print and faint SE 16 -1). (3) T2Z / T2X residual Overheat-window mass that is not the flame SEs (stat 245 after the self drop, the hit).

PAPERCUT: PROGRESS.md's bbk1 T2W baselines (ON 3,558 / OFF 238) do not match the measured base (2733 / 228) after the parallel side-lane merges; a baseline snapshot per master commit in `.integration/evidence/` would have saved ~10 minutes of re-basing.

## chb3 (side lane, Scene ON): chb1 + chb2 re-landed; the live sprite-order host failures were the pause's missing `actionTransition` mark

Recipe sections LANDED by chb3: chb1 and chb2 (cherry-picked `5441b1edf`, `9e1454b0c` onto fold-c `6d856dc67`, no conflicts, plus one fix). Presentation timing only; no rule / damage / RNG / event-order change.

**Cause of the revert.** chb2's pre-box pause is a `move-animation` command with no `animation` field. The orchestrator's per-command seam (`factoryRoundBattleOrchestrator.ts`, the final `else if` after the `command.animation` / drain / turn-trap branches) treats every `move-animation` command that is not marked `actionTransition` as an unmodelled body: it calls `invalidateLiveMovePaletteHost` and `invalidateLiveSpriteAllocatorHost`. The pause shares the box message's `eventSequence`, so that invalidation landed in the middle of a Fly / Bounce / Dig charge turn: the allocator host lost `allocatorKnown`, and every later body of the battle lost `orderKnown` / `allocatorKnown` (`land75HiddenBattler` seeds 533 / 713; `liveSpriteOrderHost` "a body after an unknown one" and "later" 73 -> 74). The order host itself (`liveSpriteOrderHost.ts`, `spriteOrderEventTransform.ts`) was never wrong: it only advances on events, and the pause adds none. `applyLiveSemiInvulnerableCommand` and the render's `ordinaryRest` already skip `actionTransition` pauses, which is the property wanted here (draw-nothing, hides and live hosts untouched).

**Fix (one line, `battleResolutionPresentation.ts` `projectBattleResolutionCommands`):** the chb2 pause command carries `actionTransition: true` (it only exists in Scene ON: `chargeTurnBoxLeadRows` returns 0 under `HITMARKER_NO_ANIMATIONS`). The command's duration, sound clock (`soundAgeLeadFrames + rows`) and `chargeBodyPostTrim` are unchanged from chb2.

**Labs (Scene ON, `labCompare.sh --rows --match-damage`, ENG - ROM; before = fold-c base `6d856dc67`, after = HEAD):** glyph row -8 -> 0 (bdt1-dig-{player,opponent}, chg2-bounce-{player,opponent}), -7 -> 0 (chg2-dive-*, chg2-solarbeam-*), -5 -> 0 (chg2-fly-*), -2 -> 0 (chg2-skyattack-*); the engine's empty box now opens on the ROM row (38 Dig / Bounce, 37 Dive / Solar Beam, 35 Fly, 34 Sky Attack; the ROM probe prints no box row, so the table shows it as the "extra" print at exactly those rows, as chb2). Razor Wind untouched (glyph +0, box 30 vs ROM 34, left). SE mass before -> after: Sky Attack opponent 20 -> 12, Sky Attack player 18 -> 10; all 12 other labs identical (Dig 1 / 2, Bounce 2 / 115, Dive 4 / 4, Fly 2 / 2, Solar 4 / 4, Razor Wind 8 / 8). Evidence `.integration/evidence/chb3/labs-{base,after}`.

**Corpora (ON only; OFF commands are gated out, census-checked), soundScoreboard, 0 missing / 0 extra everywhere:** T2 4611 exact / mass 1875 -> 1875, T2X 1954 / 1485 -> 1485, T2Y 1999 / 1156 -> 1156, T2Z 2147 / 1795 -> 1795 (all identical), T2W exact 2861 -> 2863, mass 3325 -> 3309 (better). Evidence `.integration/evidence/chb3/{t2,t2x,t2y,t2z,t2w}-{base,after}`. **Census 0..199 (`lsd194Census.sh` + `rst197CensusDelta.py --digest`, base `6d856dc67` vs HEAD):** ON eventsDigest + error identical 200 / 200 (47 battles' command type sequences changed by the inserted pause command, as chb2), OFF identical 200 / 200 and byte-identical shards 2 / 2; the `tree/` copies deleted.

**Tests.** No test re-pinned in chb3. `land75HiddenBattler` + `liveSpriteOrderHost` pass unmodified (25 / 25), all 18 `spriteOrder*.test.ts` files plus `chg161ChargeTurnPrint` [0, 4, 0], `trn181ActionTransitionOn` Solar Beam 0, `iu120RowsMirror`, `liveQ2Adapters` (seed 244), `liveDigAdapter`, `liveFlyBounce`, `liveSelectorsMoveAdapters`: 25 files / 194 tests pass. `vitest related` on the two presentation files: shard 1/3 reached 184 of its ~202 files with no failure before the 10-minute call cap (machine load ~13); shards 2/3, 3/3 and the 1/6 re-split did not finish within a call, see Left.

**[Razor Wind box -4 LANDED by rzw1]** **Left.** Razor Wind box -4; the substitute-swap exclusion chb1 had (a pause may be presented there); Skull Bash, the Overheat +3 and the other chb1 "Left" items; the `vitest related` importer set was not completed (load); chg2-bounce-player SE mass 115 (a later turn's Bounce rows, not the charge turn).

## t2k15 (integration lane, measurement only; no `src/` or `tests/` change): the five-corpus re-rank on today's engine, one Leech Seed lab for the top item

Base `6d856dc67` (fold-c). Scene ON service :8012 selected, OFF :8014 for controls; no oracle was started or stopped. Rescored with `tools/integration/t2w1/an.sh` (a sed copy writing to `.integration/evidence/t2k15`; the corpora `t2`, `t2x`, `t2y`, `t2z`, `t2w` and their ROM rows are the existing evidence, not recaptured). Everything below is ISSUES #219 / S11 sound timing; D4 (|step| <= 2, the VBlank phase) is the approved "faithful timing" class of `docs/faithful-timing.md` and is reported but not proposed as a lever.

### Totals (exact / offset / missing / extra / mass)

| Corpus | ON exact | ON offset | ON mass | OFF exact | OFF offset | OFF mass |
|---|---:|---:|---:|---:|---:|---:|
| T2 | 4611 | 1266 | 1875 | 955 | 178 | 305 |
| T2X | 1954 | 737 | 1485 | 383 | 123 | 312 |
| T2Y | 1999 | 575 | 1156 | 382 | 80 | 188 |
| T2Z | 2147 | 871 | 1795 | 459 | 93 | 239 |
| T2W | 2861 | 1331 | 3325 | 503 | 126 | 252 |
| **All five** | **13,572** | **4,780** | **9,636** | **2,682** | **600** | **1,296** |

Missing and extra rows are 0 in all ten scoreboards. ON mass by |step| band (own window mass): D4 (<= 2) **5,688 (59%)**, 3-5 1,650, > 5 2,298; per corpus D4 share 80 / 55 / 54 / 56 / 52% (T2 .. T2W). OFF: D4 622 of 1,296 (48%), 37-63% per corpus. The real remainder is the **271 ON windows with |step| >= 3: 3,948 own + 1,040 chained tail = 4,988 mass (52% of ON)**, and 81 OFF windows, 674 + 158 = 832 (64% of OFF; OFF is dominated by the faint / send-in / hit-SE families listed below).

### t2k10 class table, own window mass / windows (ON; OFF in the second block)

| Class | T2 | T2X | T2Y | T2Z | T2W | all |
|---|---:|---:|---:|---:|---:|---:|
| 07a move body first row (per-move constant) | 816/148 | 669/102 | 642/73 | 732/106 | 1756/138 | 4615/567 |
| 03 hit SE 12 / 13 / 14 | 253/119 | 103/60 | 100/30 | 181/64 | 690/104 | 1327/377 |
| 05 end-of-turn tick / status animation (gen) | 148/25 | 274/13 | 93/19 | 354/35 | 50/17 | 919/109 |
| 02 held-item / berry chain | 275/48 | 105/14 | 50/19 | 120/18 | 160/25 | 710/124 |
| 01b send-in / recall / party summary | 75/32 | 83/21 | 136/20 | 176/24 | 62/18 | 532/115 |
| 07b status-application body | 71/16 | 90/10 | 3/2 | 28/3 | 261/31 | 453/62 |
| 06 two-turn charge / second turn body | 59/16 | 42/9 | 16/2 | 34/11 | 245/28 | 396/66 |
| 01a faint chain (SE 16, cry@faint) | 46/6 | 20/5 | 60/6 | 97/7 | 52/8 | 275/32 |
| 08 stat SE 239 / 245 | 42/18 | 71/24 | 48/18 | 42/12 | 33/18 | 236/90 |
| 09 SE 90 / hp command | 15/14 | 28/8 | 2/2 | 28/13 | 15/8 | 88/45 |
| 04 Focus Punch rows | 73/15 | 0/0 | 4/1 | 3/1 | 0/0 | 80/17 |
| 10 other bgm | 2/2 | 0/1 | 2/3 | 0/1 | 1/1 | 5/8 |

OFF (own mass / windows, all five): 03 hit SE 550/168; 01b 313/83; 01a 240/38; 08 stat SE 132/75; 09 37/9; 10 other 24/10. Class 07a is the biggest ON class; chb1 Goal 2 showed the Scary Face / Sludge Bomb / Shadow Ball / Cross Chop deltas inside it are start offsets inherited from the previous action, not body lengths.

### |step| >= 3 windows by cause (ON; own + chained tail; windows per corpus)

| Cause | windows | mass + tail | corpora (windows) | modal steps |
|---|---:|---:|---|---|
| body:SHADOW_BALL | 4 | 548 | T2X 1, T2Z 2, T2W 1 | -3 x3, -54 (T2W s3762 d24) |
| ctl-hit:13@move-animation | 15 | 293 | T2X 2, T2Y 1, T2Z 2, T2W 10 | -3 x7, +3 x4, +-5 |
| cry:@faint | 16 | 271 | T2 5, T2Y 5, T2Z 2, T2W 4 | +5 x5, -4 x3, -5 x2 |
| body:DIG | 11 | 259 | T2X 4, T2Y 1, T2Z 1, T2W 5 | -3 .. -7 |
| ctl-chain:114@party-summary | 10 | 241 | T2X 1, T2Y 4, T2Z 4, T2W 1 | -6 x4, -8 x2, -14, -16 |
| body:STRUGGLE | 6 | 236 | T2W 6 | +7 x4, -11 |
| body:FRUSTRATION | 1 | 189 | T2Y 1 | -7 (s4287 d10) |
| body:CHARM | 1 | 171 | T2W 1 | +20 (s5281 d37) |
| body:EARTHQUAKE | 19 | 160 | T2 5, T2X 1, T2Y 1, T2Z 7, T2W 5 | -4 x8, -5 x7 |
| gen:152 (held item) | 13 | 156 | T2 5, T2X 4, T2Z 2, T2W 2 | +3 x5, -3 x3 |
| gen:180 (Leech Seed drain) | 3 | 150 | T2X 2, T2Z 1 | +5 x2, -4 (the +1 windows are step 1, below) |
| body:SLUDGE_BOMB | 4 | 150 | T2Z 1, T2W 3 | -3 x2, +7 x2 |
| ctl-hit:13@hit-animation | 15 | 149 | T2 5, T2Y 1, T2Z 3, T2W 6 | +5 x7, -3, -6 |
| gen:148 (PSN / burn tick) | 3 | 132 | T2X 1, T2Z 2 | -9 x2, -7 |
| body:OVERHEAT | 9 | 117 | T2X 2, T2Z 7 | -3 x9 |
| stat:239@stats-change | 12 | 107 | T2X 5, T2Y 7 | +3 x8, -6, -8 |
| body:ATTRACT | 11 | 59 | T2 1, T2X 6, T2Z 2, T2W 2 | -3 x11 |

OFF |step| >= 3 (81 windows, 832 mass + tail): cry@faint 13 / 185 (all five corpora), hit 13@move-animation 14 / 162 (T2, T2X, T2Y, T2W), hit 14@move-animation 6 / 122, party-summary 5 / 76, stat 245 9 / 64, switch-out 5 / 45, the rest below 40 each.

### ROM probe rows taken this step (`tools/integration/t2k4/probe.sh`, Scene ON, in `.integration/evidence/t2k15/an-<corpus>/p/on/`)

- **T2Z s1571 d10 (Leech Seed after the victim's Leftovers)**: drain SE 180 and the 142 chain +1, print +1; the lab below reproduces it.
- **T2Y s1418 d10 (Earthquake on a Dig target)**: ROM `BattleScript_EffectEarthquake+0x2` ex0 at 349, SE 234 at ROM 365, engine 360 (-5).
- **T2Z s5897 d2 (Sludge Bomb poison secondary, then Cross Chop)**: Sludge Bomb's PSN SE 148 is +2 (D4); the next action's SEs are ROM 565 / 607 / 645 against engine 560 / 602 / 640 (-5, score window -7 with the previous +2).
- **T2Y s4287 d10 (Frustration after a poison secondary)**: Frustration SE 171 ROM 412 / engine 403; engine message 362 against ROM `EffectReturn+0x0` 365 and print ex1 370.
- **T2W s4083 d10 (Confuse Ray)**: +1 on the status animation rows only, phase-like: demoted (see "negative" below).
- Not re-probed (cited from their own sections): Shadow Ball -54 (T2W s3762 d24, rcg1 Goal 2, no source-named term), Charm +20 (T2W s5281 d37, t2w1 item 5), the Struggle +7 windows (rcg1 / t2w1), the Dig windows (t2w1 / s13a, class 06).

### Ranked "Next" list (prefer shared; per-corpus windows are ON, mass is own + tail)

1. **Leech Seed drain starts one row late after the victim's end-turn Leftovers heal (+1 on the whole drain chain).** gen:180 +1 windows: 22, mass 180 + tail 14 = **194** (T2 s648 d7 one window, T2Z s1571 d8 .. d18 twenty-one windows: two corpora, but one seed carries 21 of 22, so count it as one mechanism with a sixteen-row repeat, not a per-seed bug). ROM rows (lab, below): `BattleScript_LeechSeedTurnDrain+0x7` SE 180 ROM 2024 / ENG 2025, then SE 142 at ROM 2042, 2048, ... 2084 (six apart) and 179 at 2137, all +1, and the `BattleScript_LeechSeedTurnPrintAndUpdateHp+0x12` print ROM 2232 / ENG 2233. The control without the item is exact on every drain row (45 `LeechSeedTurnDrain` rows, 0 offset). Suspected site: the launch lag of the drain command when it follows a held-item chain, `leechSeedDrainLaunchLag` (`battleResolutionPresentationRender.ts:1926`, default `LEECH_SEED_DRAIN_SCRIPT_AGE + LEECH_SEED_DRAIN_AFTER_PRINT_EXTRA_AGE` = 9) and the `launchLagFrames: ... LEGACY_LAG + 2` sites at `battleResolutionPresentation.ts:4199 / 4234`: the drain after a `HELD_ITEM_EFFECT` command wants 10. Expected delta: **about -194 ON mass (T2Z -11%)**, OFF unchanged (Scene OFF draws no drain animation). Price check (`ctx.py`): the context (ON, gen:180, general-animation, after a gen command) has 22 rows at +1 and 3 exact first rows, so the constant must be conditioned on the previous command being the item heal, not on gen:180 alone, or 3 exact chains would go to -1.
2. **PSN secondary: the status start and the next action start 3 - 9 rows early after a poison secondary (Sludge Bomb / Poison Sting family).** 5 windows (own **259**, 4 corpora): T2X s6687 d10 (-7, with `gen:148` -9 chained at d12), T2Y s4287 d10 Frustration -7 (189), T2Z s5897 d2 Cross Chop -7, T2W s3762 d1 / d5 -7. ROM rows: s5897 d2 Cross Chop SE 565 / 607 / 645 against 560 / 602 / 640; s4287 d10 ROM `EffectReturn+0x0` 365 against engine message 362, Frustration SE 171 ROM 412 / ENG 403. Suspected site: the same `seteffectwithchance` gap trb1 landed for BRN / FRZ / PRZ (`HP_SETEFFECTWITHCHANCE_BURN_FREEZE_TAIL_FRAMES = 5`, `battleResolutionPresentation.ts`): the `burnFreezeNext` test (`battleResolutionPresentation.ts:4261`) accepts only BRN / FRZ / PRZ status animations, so a PSN / TOX status animation after the hit gets the generic tail; if the poison secondary has the same `seteffectwithchance` run, the print and the next action are early by that gap (hypothesis, not yet checked against a lab). Two shapes (the status start and the following action), so the first step is a lab pair: a Sludge Bomb / Poison Sting foe on a Scene ON lab (`overrides.parties`, player 252 Speed EVs) with the second action a plain damaging move, then the lab with no second action. Expected delta: up to -259 ON, less if part of it is the tick tail already counted under `gen:148`.
3. **(-5 shape and the T2 -4 head shape LANDED by eqk1, see the eqk1 section) Earthquake -4 / -5 (19 windows, all five corpora; 160 mass + tail).** The -5 shape (7 windows: T2 s648 d0, T2X s4827 d1, T2Y s1418 d10, T2Z s1571 d22 / d27 / s7552 d39, T2W s627 d9) is Earthquake against a target that is underground from Dig (ROM SE 234 at +16 from `EffectEarthquake+0x2` ex0 349 in s1418 d10, engine 5 early); -4 (8 windows: T2 s1415 d17 / d29 / d33, T2Z s3815 d17, s6454 d1 / d5, s7552 d37, T2W s2324 d17) has no probe yet. Suspected site: not located; the `body:EARTHQUAKE` row is produced by the shared move-body path in `moveAnimSounds.ts`, and whether it has a semi-invulnerable-target branch was not read. Needs one lab with Dig on the foe (`overrides.parties`) before any change; expected -100 own, up to -160 with tails. Shared in five corpora, which is why it is third despite the smaller mass. (The Dig windows of class 06 are a separate family, T2W-heavy, and are covered by the s13a / t2w1 sections.)
4. **Overheat -3 on the four post-wait SEs (9 windows, T2X 2, T2Z 7; 117) and Attract -3 (11 windows, 4 corpora, 59).** Overheat's four SE 147 rows -3 after a `waitforvisualfinish` are the s13a "Left" item 1 / chb1 "Left" item that nobody has started (`aud242e-overheat-player-on` is the existing lab); Attract's -3 is the in-love head row (sac1 / sac2 territory). Both are per-move constants priced at 9 and 11 windows: cheap but small (about -176 together at best).
5. **Held-item gen:152 +3 / -3 (13 windows, 4 corpora, 156) and stat 239 +3 (8 windows, T2X / T2Y, 107).** Left after sac2 (the Confuse Ray / Attract item chains landed); no new probe this step, so no suspected site named.

1. **LANDED by ldl1 (section "ldl1" at the end).** **Leech Seed drain starts one row late after the victim's end-turn Leftovers heal (+1 on the whole drain chain).** gen:180 +1 windows: 22, mass 180 + tail 14 = **194** (T2 s648 d7 one window, T2Z s1571 d8 .. d18 twenty-one windows: two corpora, but one seed carries 21 of 22, so count it as one mechanism with a sixteen-row repeat, not a per-seed bug). ROM rows (lab, below): `BattleScript_LeechSeedTurnDrain+0x7` SE 180 ROM 2024 / ENG 2025, then SE 142 at ROM 2042, 2048, ... 2084 (six apart) and 179 at 2137, all +1, and the `BattleScript_LeechSeedTurnPrintAndUpdateHp+0x12` print ROM 2232 / ENG 2233. The control without the item is exact on every drain row (45 `LeechSeedTurnDrain` rows, 0 offset). Suspected site: the launch lag of the drain command when it follows a held-item chain, `leechSeedDrainLaunchLag` (`battleResolutionPresentationRender.ts:1926`, default `LEECH_SEED_DRAIN_SCRIPT_AGE + LEECH_SEED_DRAIN_AFTER_PRINT_EXTRA_AGE` = 9) and the `launchLagFrames: ... LEGACY_LAG + 2` sites at `battleResolutionPresentation.ts:4199 / 4234`: the drain after a `HELD_ITEM_EFFECT` command wants 10. Expected delta: **about -194 ON mass (T2Z -11%)**, OFF unchanged (Scene OFF draws no drain animation). Price check (`ctx.py`): the context (ON, gen:180, general-animation, after a gen command) has 22 rows at +1 and 3 exact first rows, so the constant must be conditioned on the previous command being the item heal, not on gen:180 alone, or 3 exact chains would go to -1.
2. **LANDED by ldl1 (section "ldl1" at the end).** **PSN secondary: the status start and the next action start 3 - 9 rows early after a poison secondary (Sludge Bomb / Poison Sting family).** 5 windows (own **259**, 4 corpora): T2X s6687 d10 (-7, with `gen:148` -9 chained at d12), T2Y s4287 d10 Frustration -7 (189), T2Z s5897 d2 Cross Chop -7, T2W s3762 d1 / d5 -7. ROM rows: s5897 d2 Cross Chop SE 565 / 607 / 645 against 560 / 602 / 640; s4287 d10 ROM `EffectReturn+0x0` 365 against engine message 362, Frustration SE 171 ROM 412 / ENG 403. Suspected site: the same `seteffectwithchance` gap trb1 landed for BRN / FRZ / PRZ (`HP_SETEFFECTWITHCHANCE_BURN_FREEZE_TAIL_FRAMES = 5`, `battleResolutionPresentation.ts`): the `burnFreezeNext` test (`battleResolutionPresentation.ts:4261`) accepts only BRN / FRZ / PRZ status animations, so a PSN / TOX status animation after the hit gets the generic tail; if the poison secondary has the same `seteffectwithchance` run, the print and the next action are early by that gap (hypothesis, not yet checked against a lab). Two shapes (the status start and the following action), so the first step is a lab pair: a Sludge Bomb / Poison Sting foe on a Scene ON lab (`overrides.parties`, player 252 Speed EVs) with the second action a plain damaging move, then the lab with no second action. Expected delta: up to -259 ON, less if part of it is the tick tail already counted under `gen:148`.
3. **Earthquake -4 / -5 (19 windows, all five corpora; 160 mass + tail).** The -5 shape (7 windows: T2 s648 d0, T2X s4827 d1, T2Y s1418 d10, T2Z s1571 d22 / d27 / s7552 d39, T2W s627 d9) is Earthquake against a target that is underground from Dig (ROM SE 234 at +16 from `EffectEarthquake+0x2` ex0 349 in s1418 d10, engine 5 early); -4 (8 windows: T2 s1415 d17 / d29 / d33, T2Z s3815 d17, s6454 d1 / d5, s7552 d37, T2W s2324 d17) has no probe yet. Suspected site: not located; the `body:EARTHQUAKE` row is produced by the shared move-body path in `moveAnimSounds.ts`, and whether it has a semi-invulnerable-target branch was not read. Needs one lab with Dig on the foe (`overrides.parties`) before any change; expected -100 own, up to -160 with tails. Shared in five corpora, which is why it is third despite the smaller mass. (The Dig windows of class 06 are a separate family, T2W-heavy, and are covered by the s13a / t2w1 sections.)
4. **[Attract -3 LANDED by atr1 (HeartsBackground BG load, see "atr1"); the Overheat half LANDED by ohs1 (flame-step lag) / left to chb3 for Razor Wind]** **Overheat -3 on the four post-wait SEs (9 windows, T2X 2, T2Z 7; 117) and Attract -3 (11 windows, 4 corpora, 59).** Overheat's four SE 147 rows -3 after a `waitforvisualfinish` are the s13a "Left" item 1 / chb1 "Left" item that nobody has started (`aud242e-overheat-player-on` is the existing lab); Attract's -3 is the in-love head row (sac1 / sac2 territory). Both are per-move constants priced at 9 and 11 windows: cheap but small (about -176 together at best).
5. **[stat 239 +3 LANDED by atr1 (Dragon Dance stats-change SE lead); gen:152 +-3 has no single shared predecessor, rows recorded in "atr1" as the next step's input]** **Held-item gen:152 +3 / -3 (13 windows, 4 corpora, 156) and stat 239 +3 (8 windows, T2X / T2Y, 107).** Left after sac2 (the Confuse Ray / Attract item chains landed); no new probe this step, so no suspected site named.

### Already measured negative, landed, or out of scope (not re-proposed)

- rcp1 "Still open": (a) the player's second-turn Fly / Bounce miss lead after a foe pre-pass (T2 s1415 +9), (b) the first-turn charging print -8 in `chg2-bounce-player-on`, (c) T2Z s6395 move-animation SE 130 mass.
- plk1 "Not landed": the locked continuation when the player moves first (+1 per turn, a structural peek-the-receipt change) and the Outrage / Thrash / Petal Dance body rows (mv200 has no body adapter). rcg1 "Left": the recoil print 4 - 6 rows early in s2440's subbed case and the Brick Break -> Shadow Ball ~54-row gap (T2W s3762 d24; probed only, `tools/integration/rcg1/recipe-brickbreak-s3762-d24.txt`, no source-named term). lfh1 "Left": the Truant group (landed by trt1) and s4083 d14 / d16 (-5 / -6, a different term from `lfh1-confself`). s13a "Left": Overheat (kept above as item 4: not started) and the Rest-turn print terms. trt1 "Left": the remaining ~425 mass in T2W s5281 and the loaf print following the hit SE 13 +2 of Dragon Rage-sized hits.
- chb1 Goal 2: Scary Face / Sludge Bomb / Shadow Ball / Cross Chop are clean-start exact (their window offsets are inherited start offsets).
- **fsm1: faint -> party summary (SE 114, 10 windows, 241), switch-out and `cry@faint` (16 windows, 271; OFF 185).** Measured negative: the labs are exact, the corpus windows are one-pulse (17-row) press-phase flips from upstream carry, and `soundCensusRomReplay.ts` (do-not-edit) owns the mapping. The one term fsm1 left open is the -2 .. -12 carry before a faint in s6395 d21 (item heal -> Leech Seed drain print); item 1's drain-after-heal row is a different shape (+1) but is the same family to re-check once it lands.
- Demoted by this step's data: **Confuse Ray +1** (234, 20 windows, 17 at +1: status-animation first rows only, phase-like; the move-body rows are mostly exact, so a body constant regresses them), **Struggle +-1** (464, a single seed carries most, sign flips between windows), **Shadow Ball -1** (20 of 24 windows are D4; the -3 x3 and -54 windows are the chb1 / rcg1 start-offset cases), the Struggle second-action start (landed by rcg1; the remaining T2W +7 windows are s2440 only).
- Price warning: `permove`'s "constgain" ignores the exact rows. `tools/integration/t2k15/ctx.py` prices per (scene, cause, ecmd, previous-command kind) against the step-0 first rows; use it before proposing any per-move constant.

### The lab (item 1)

Recipe: `python3 tools/integration/t2k15/makeLabs.py` writes `tools/battle-lab/t2k15-{seedself,seedfoe,seednone}-{on,off}.json` from `wtl1-rain-player-on.json` (`overrides.parties`: Normal-type level 50 mons, Leech Seed and Harden, Leftovers on the victim, 252 Speed EVs on the player so the same-species speed tie does not flip the order); then `tools/integration/labCompare.sh --match-damage --rows --out .integration/evidence/t2k15/lab t2k15-seedself-on t2k15-seedfoe-on t2k15-seednone-on t2k15-seedself-off`.

| Lab | Scene | exact / offset / mass | Rows |
|---|---|---|---|
| t2k15-seedself-on (player seeded, holds Leftovers) | ON | 30 / 12 / 14 (42 rows; prints 10 / 1) | the drain chain +1 (SE 180 ROM 2024 / ENG 2025, 142 x8 ROM 2042 .. 2084, 179 at 2137, print 2232 / 2233); Harden SE 120 -2 twice (D4) |
| t2k15-seedfoe-on (foe seeded, holds Leftovers) | ON | 30 / 12 / 14 (prints 10 / 1) | the same chain +1 (SE 180 ROM 2036 / ENG 2037, 142 ... 2054 .. 2078) |
| t2k15-seednone-on (control, no Leftovers) | ON | 47 / 3 / 6 (50 rows; prints 15 / 0) | 45 `LeechSeedTurnDrain` rows, all exact; only the three Harden SE 120 -2 (D4) |
| t2k15-seedself-off | OFF | 3 / 0 / 0 (SE); prints 13 / 4, mass 26 | damage: same (5 hp changes, every delta equal); the print mass is the known OFF first-glyph family, unrelated |

Damage is equal in every lab (`--match-damage`); logical outcomes and RNG are untouched by construction (no `src/` change). Lab rows, ROM / engine JSON and tables are in `.integration/evidence/t2k15/lab/`.

### Tools and evidence (`tools/integration/t2k15/`)

`dump.py` (windows with chained tail), `shared.py DIR [MINCORPORA] [TOP]` (the shared-mechanism tables used above), `dumprows.py` (all matched rows), `price.py DIR [TOP]` (per-cause constant against the exact rows), `ctx.py [--min N] [--share P] ROOT NAME...` (per scene / cause / command / previous-kind step distribution, pooled across corpora), `makeLabs.py` (the labs). Evidence under `.integration/evidence/t2k15/` (gitignored): `an-<corpus>/`, `win-<corpus>.json`, `rows-<corpus>.json`, `shared.txt`, `price.txt`, `lab/`, and the probe rows in `an-<corpus>/p/on/`.

### Verification (docs / tools / labs only)

Tested base `6d856dc67`; the step adds `docs/aud251-s11-scoreboard-refresh.md`, `tools/integration/t2k15/*.py` and `tools/battle-lab/t2k15-*.json` only. `git diff -- src tests` is empty; no ledger or handoff file edited; test:gate, build and the census were not run (no production module, asset, dependency or configuration changed, per `ANIMATION_VERIFICATION.md` "Evidence, test, or tooling only").

## eqk1 (ts lane, Scene ON first, OFF checked): the Earthquake -5 after a Dig charge LANDED (a later action's body after an unprinted charge turn lacked the `7 - L` body sound clock); the -4 shape is not landed

- **Mechanism.** `usedMovePrintU` is set only when the turn's first message is STRINGID_USEDMOVE. When the first action is a semi-invulnerable charge turn (Dig / Fly / Dive / Bounce: `PKMNDUGHOLE` ... with no used print) it stays unset, and `usedMoveBodySoundLeadOf` returned the turn-level `usedMoveAnimSoundLead` for the later action's body, i.e. no `MOVE_BODY_SOUND_CLOCK_LEAD - L` shift. Earthquake's body lead is 12 (-5), 11 (-4) elsewhere. `laterActionAfterUnprintedBody` (`battleResolutionPresentation.ts`) now lets a body command in segment 0 take the ROM-calibrated body clock when its own USEDMOVE print is preceded by a semi-invulnerable charge message and no earlier USEDMOVE. A broader gate (any unset `usedMovePrintU`) regressed Struggle, Truant and confusion-hit head turns (T2W +46), and the confusion self-hit's `animation` event is not a charge, so the gate keys on `SEMI_INVULNERABLE_CHARGE_MESSAGES`.
- **ROM rows.** Lab `fsc1-dig-eq-on` (foe Dig charge, then the player's Earthquake): SE 234 ROM 383 / engine 378 before, exact after. The ROM loop for a Dig target is `BattleScript_EffectEarthquake` -> `HitsAllWithUndergroundBonusLoop` (one more row than the plain loop), SE 234 at +16.
- **Labs (ON, before -> after, `--match-damage`, damage equal):** fsc1-dig-eq mass 5 -> 0; ekd1-dig-eqko 7 -> 2 (the remaining SE 13 / 16 +1 are another term); fsc1-fly-gust 5 -> 1; fsc1-dive-surf 3 -> 1; liv2-earthquake-player, hcr2-earthquake-foe, chg4-dig-lightscreen 0 -> 0; cfs1-digconf-hit / immune / levitate 1 -> 1; bdt1-dig-opponent 1 -> 1, bdt1-dig-player 2 -> 2. Evidence `.integration/evidence/eqk1/lab0|lab3|lab3base`.
- **Corpora ON (mass, 0 missing / 0 extra everywhere):** T2 1875 -> 1870 (s648 d0 SE 234 -5 -> 0), T2X 1461 -> 1461, T2Y 1156 -> 1151 (s1418 d10), T2Z 1743 -> 1733 (s1571 d22 / d27), T2W 2717 -> 2717. No row got worse. OFF: `sceneOffOf` returns 0 before the new branch; the OFF census is byte-identical (see below).
- **Census** 0..199 both scenes: eventsDigest identical (ON 200/200, OFF 200/200). Tests: all 273 importers of `battleResolutionPresentation` plus `tests/lbrd.test.ts` pass; typecheck green.
- **Second commit `64badd656` (the -4 head shape).** The same missing `7 - L` clock when the first message is a wake-up (`STRINGID_PKMNWOKEUP`) or in-love (`STRINGID_PKMNINLOVE`) head before the action's own used print (no earlier used print, no `ITHURTCONFUSION`: the confusion self-hit, Truant and Struggle heads are exact without the shift). ROM rows: T2 s1415 d17 / d29 / d33, SE 234 -4 -> 0 (ROM start exact, SE 336 vs engine 332 before), plus s1415 seg31 SE 171 / 177 +2 -> 0. Corpora ON mass, base -> final (0 missing / 0 extra, no row worse in any): T2 1875 -> 1854, T2X 1461 -> 1451, T2Y 1156 -> 1133, T2Z 1743 -> 1701, T2W 2717 -> 2717. Census 0..199 both scenes eventsDigest identical (ON 200/200, OFF 200/200, OFF shards byte-identical); typecheck, `npm run test:gate`, build green; 41 test files (every test naming Earthquake / wake-up / in-love, `lbrd`, `randomRoundSoak*`) pass. No head lab was built (the ROM evidence is the T2 windows).
- **Left.** Of the 7 -5 windows, T2X s4827 d1 and T2W s627 d9 / T2Z s7552 d39 are not moved (a different first-action shape; the s4827 first segment is the foe's Dig charge followed by a missed print, with no body command after it). The -4 windows outside T2 (T2Z s3815 d17, s6454 d1 / d5, s7552 d37, T2W s2324 d17) are not moved by the head gate: their heads are not wake-up / in-love (probably confusion-ended or Truant-adjacent), needs a probe. Razor Wind's 4-row pre-box pause (goal 2) was not started (time).

## ldl1 (integration lane, `src/` + `tests/`): t2k15 Next items 1 and 2 landed (Leech Seed drain after Leftovers; secondary Poison / Toxic)

Base `7e9cecad8`; commits `17bb2d954` (Leech Seed), `984b7cb29` (its pin), the Poison commit and the docs commit on `worker/integration-20261127-195429`. Presentation timing only (no rule, damage, RNG or event-order change). Scene ON :8012 first, OFF :8014 for the controls.

**1. Leech Seed drain after the victim's item heal: LANDED (`LEECH_SEED_DRAIN_AFTER_ITEM_HEAL_EARLY_ROWS = 1`).** ROM chain (labs t2k15-seedself / seedfoe, ROM rows): `datahpupdate` +0x18 1984 -> return 1991 -> `BattleScript_ItemHealHP_End2` `end2` 1993 -> `LeechSeedTurnDrain+0x0` 1996 -> +0x7 1997: `ItemHealHP_End2` is `call ItemHealHP_Ret; end2` with no `MoveEnd` rows, so the drain starts one row sooner than after a print. The term is conditioned on the predecessor (the hp command whose event is the nested item heal, `MULTI_HIT_LOOP_NESTED_ITEM_HEAL`) and lowers `minimumFrames` and `launchLagFrames` of the seeded drain by 1 (the item-less control keeps its print + MoveEnd lag). `tests/ldl1SeedDrainAfterItemHeal.test.ts` pins SE 180 / 179 on the ROM rows of seedself (2024 / 2137), seedfoe (2036 / 2149) and the control (668). Labs `labCompare.sh --match-damage`, exact / offset / mass: t2k15-seedself-on and seedfoe-on 30 / 12 / 14 -> 40 / 2 / 4 (the remaining offsets are the D4 Harden SE 120 -2 rows), the print 10 / 1 -> 11 / 0, seednone control unchanged 47 / 3 / 6; damage equal.

**2. Secondary Poison / Toxic: LANDED (same `seteffectwithchance` chain as trb1's BRN / FRZ / PRZ, plus one different chain and one berry term).** ROM rows (`BattleScript_MoveEffectPoison` / `MoveEffectToxic` share `statusanimation; print; waitmessage LONG; goto UpdateEffectStatusIconRet` with Burn / Paralysis):
- T2Z s5897 d2 (seteffectwithchance): `HitFromAtkAnimation+0xa` 334 -> `MoveEffectPoison+0x0` 339 -> `+0x2` 340 (first SE 148), print 412, `UpdateEffectStatusIconRet` 502, next action (Cross Chop SE 140 / 136 / 14) 565 / 607 / 645. The engine's chain from the PSN command to the print / icon was ~6 rows short (status animation min 73, first SE at command + 7): SE +2, print -4, icon -5, next action -5.
- T2Y s4287 d10 (Poison Point, `BattleScript_MoveEnd` -> `ApplySecondaryEffect` -> `MoveEffectPoison`): `+0xa` 162 -> `+0x0` 172 -> SE 173, i.e. 10 rows, 5 more than the `seteffectwithchance` chain (the seg127 "contact-ability" path); engine Frustration SE 403 against ROM 412.
- Terms: `burnFreezeNext` (`battleResolutionPresentation.ts`) now also takes a PSN status animation whose event label is `MoveEffectPoison` / `MoveEffectToxic` (`HP_SETEFFECTWITHCHANCE_BURN_FREEZE_TAIL_FRAMES = 5`; `HP_APPLY_SECONDARY_EFFECT_POISON_TAIL_FRAMES = 10` when the print after it is `STRINGID_PKMNPOISONEDBY`); `statusAnimationScriptAge` (`moveAnimSounds.ts`) returns age 0 for those two labels (ROM SE = the `+0x2` script row, as fbs1 / prz2 for Burn / Freeze / Paralysis; the 5-row tail alone would have made the SE +7 late); `HELD_ITEM_EFFECT_BERRY_CURE_AFTER_POISON_PRINT_EARLY_ROWS = 4` for a cure berry (`BerryCureChosenStatusRet`) that follows the poison print (T2W s3165 d10: Take Down SE 152 x3 / 228 / 102 were -1 only because the old chain was 5 early; after the tail they were +4, now ROM-exact). tests/sag130StatusSeGate.test.ts reads the new PSN tail (5 / 10) at the floor like the BRN / FRZ / PRZ one; `tests/ldl1PoisonSecondaryTail.test.ts` names the constants.
- Windows after: s5897 d2 PSN SE 340 (ROM 340), icon 502 (502), Cross Chop SE 565 / 607 / 645 all exact (print +1, D4); s4287 d10 PSN SE 173 / Frustration SE 412 exact. No poison lab procs a secondary on the ROM (the labs tried, Serene Grace Chansey with Sludge Bomb / Poison Sting / Poison Fang, never reached a ROM poison within `--match-damage`'s seed range), so these are pinned on the corpus ROM windows, not on labs; the 13 existing poison / toxic / berry labs (aud242e-poison*, etp1-poison / toxic, etk1-poison-hold, etk1b-faintpsn, gsp3-toxic, sac2-berry-*, hih1-cheri / chesto) are unchanged.

**Corpora, ON** (`rescoreAll.sh` from the t2k15 rescore dirs, `soundScoreboard.py`, 0 missing / 0 extra everywhere; exact / offset / mass; `.integration/evidence/ldl1/{t2,t2x,t2y,t2z,t2w}-after`, base = the t2k15 scoreboards of `7e9cecad8`): T2 4,611 / 1,266 / 1,875 -> 4,621 / 1,256 / 1,865; T2X 1,954 / 737 / 1,485 -> 1,954 / 737 / 1,457; T2Y 1,999 / 575 / 1,156 -> 2,026 / 548 / 955; T2Z 2,147 / 871 / 1,795 -> 2,293 / 725 / 1,569; T2W 2,861 / 1,331 / 3,325 -> 2,884 / 1,308 / 3,224. Mass change per seed: s648 34 -> 24, s4827 201 -> 191, s6687 233 -> 215, s4287 305 -> 104, s1564 266 -> 236, s1571 221 -> 107, s5897 89 -> 27, s6395 214 -> 194, s3165 58 -> 41, s3762 621 -> 537; no seed and no family of any seed is worse. Mass total ON 9,636 -> 9,070 (-566). **OFF** (all five corpora) identical: T2 955 / 178 / 305, T2X 383 / 123 / 312, T2Y 382 / 80 / 188, T2Z 459 / 93 / 239, T2W 503 / 126 / 252. (A first Poison attempt without the berry term made s3165 d10 +3; the berry term fixes it.)

**Census 0..199** (`lsd194Census.sh` + `rst197CensusDelta.py --digest`, base `7e9cecad8` vs HEAD): ON and OFF eventsDigest + error identical 200 / 200, type-sequence changes 0; OFF commands 200 / 200 battles identical, ON 186 identical / 14 changed (the Leech Seed hp / drain commands -1 and the Sludge / Sludge Bomb / Poison Fang hp tails 28 -> 5 or 10).

**What is left.** (a) T2X s6687 d10 and T2W s3762 (s3762 621 -> 537, s6687 233 -> 215) improved but were not probed again row by row: read `5897 / 4287 / 3165` as the evidence, re-probe those two before the next PSN term. (b) BRN / PRZ through the Poison Point-style `ApplySecondaryEffect` (Flame Body / Static) probably have the same +5 as `HP_APPLY_SECONDARY_EFFECT_POISON_TAIL_FRAMES` (their seg127 path is "contact-ability" too); not measured. (c) A lab that makes the ROM poison (no lab did) would replace the corpus pins.

**Verification.** Related tests (lbrd, randomRoundSoak*, iu120RowsMirror, sag130, the 57 importers mentioning PSN / Poison / Toxic / tailFrames / Berry / status-animation, `tests/ldl1*`) pass; `npm run typecheck` clean. test:gate and build are in the final report.

## pau1 (side lane): Scene ON timing pauses no longer drop the live palette / allocator hosts

Base `1f26e7b12`; production `src/engine/battleResolutionPresentation.ts` (`lockedTurnPrintLead`, one flag line + the type), `src/engine/factoryRoundBattleOrchestrator.ts` (~2997, the invalidation check); pin `tests/pau1TimingPauseMark.test.ts`.

**What `actionTransition` does (why a new flag).** It is read in three more places than the orchestrator: `applyLiveSemiInvulnerableCommand` (battleResolutionPresentationRender.ts ~2389: a marked pause leaves the Fly / Dig hide untouched, an unmarked one clears it), the `ordinaryRest` opponent idle-rest gate (~3182: a marked pause counts as an ordinary row), and the census / replay listings (`rank1mCensus`, `lsd194Census` column, `generatedCommandAnimationReplay` skips marked commands). Marking a pause `actionTransition` would therefore also change the hide and the idle rest. pau1 adds a narrow `timingPause?: true` that ONLY the orchestrator's invalidation check reads (no render, hide, sound or census effect).

**Site list (every animation-less `move-animation` emitter in `src/engine`).**
- MARKED `timingPause` (Scene ON only): `lockedTurnPrintLead` (the foe-first locked-continuation lead, plk1; the only unmarked Scene ON pause).
- Already marked `actionTransition` (left): the pre-print / action-transition pauses (`anchorlessPrePrintPauseFrames` ~7590, `pause()` in the sprite-visibility path ~8223), chb2's pre-box charge pause (~7609, marked by chb3), the dragged-out entry lead (~9695).
- Left unmarked, Scene OFF only (guarded by `HITMARKER_NO_ANIMATIONS` / `SCENE_OFF_ATTACK_PAUSE` / `insertSpeedBoostAfterPrintPause` at ~8496, which runs only when the marker is set): the dispatch-rows pause (~2423), held-item hold (~7569, incl. `turnTrapHold`), Yawn lead (~7581), `sceneOffNoHitPauseFrames` (~7923), the Scene OFF attack-string substitution (~7966), the Future Sight hold (~7986). Scene OFF has no live move body, so an unmarked OFF pause has no live host to drop; marking them would only add flags to OFF commands.
- Real unmodelled bodies (animation-less, unmarked, Scene ON): none found; the test's allowlist (`REAL_UNMODELLED_BODIES`) is empty. (Focus Punch / two-turn / item leads are `message` / `stat` / `sprite-visibility` commands or the marked ones above, not bare `move-animation`.)

**Test.** `tests/pau1TimingPauseMark.test.ts`: 23 generated Scene ON battles (seeds 0, 2..8, 13, 23, 24, 25, 31, 64, 69, 94, 98, 111, 115, 135, 150, 155, 156; slots 0..3, forced switches answered) with locked Rollout continuations (205; seeds 2 / 150 hold the foe-first lead), charge turns (Dig 91), Brick Break (280): every animation-less `move-animation` carries `actionTransition` or `timingPause` (red without the new flag line: seed 2 event 55 unmarked); the retained palette host stays known across the seed-2 pause. A route reaching Struggle (165) was not found in 160 generated seeds (the generated routes never exhaust PP); Struggle is an animated body (never a bare pause) and `tests/enc276*` / `tests/factoryBattleScriptNoPpStruggleFullTurn.test.ts` own its rules.

**Presentation neutrality (nothing changed).**
- `npm run compare:differential -- rol1-rollout5-on hpd5-iceball5-on ibx1-rollout-switch-on ibx1-iceball-switch-on --base 1f26e7b12`: 3001 + 3001 + 232 + 232 captures byte-identical.
- Frame-hash replay (every presenting frame, `renderBattleResolutionLiveView`, head vs base): seeds 2 (4390 frames, 2 pause frames) and 150 (4 pause frames) identical; seeds 8 / 13 / 17 / 24 / 64 / 94 / 98 / 111 / 115 / 156 (Rollout / Brick Break, 28k frames) identical. So no pixel changed in any battle checked: where the pause occurred, no live adapter's palette / allocator history was needed later (so there is no before / after frame region to show; the invalidation was a latent drop, not yet a visible one).
- Census 0..199 Scene ON (`lsd194Census.ts`, head vs base): eventsDigest + error identical 200 / 200, every command row (timing, flags) identical, sound / soundDigest / soundAnim / soundCmd identical 200 / 200.
- Corpora (`rescoreAll.sh`, `RESCORE_SCENES=on`): T2 ON (25 seeds) TOTAL 4611 / 1266 / 0 / 0 / 1875 and T2W ON (12 seeds) 2887 / 1305 / 0 / 0 / 2717, both byte-identical (`*-on.cmp.json`, `*-on.engine.json`) to base.
- No timing table or timing field touched.

## atr1 (S11 sound timing, ISSUES #219; t2k15 items 4b and 5)

Presentation / sound timing only: no battle-rule, damage, RNG or event-order change. Base master `4f0a7fa3e`; commits `3d21ae805`, `2cff8631e`, `5ccd73a1e` (labs + generator).

**1. Attract -3 (`3d21ae805`) is a clean-start body constant, not inherited context.** `Move_ATTRACT` creates `AnimTask_HeartsBackground` and, in the same script step, `waitplaysewithpan SE_M_ATTRACT2, 0, 15`. The task's entry function loads the BG gfx / tilemap / palette (compressed) and overruns VBlank by 3 frames: the ROM per-frame `AnimateSprites` log has a 3-frame gap at body rel 157-159 (clean-start lab, no predecessor), so the already-registered wait SE plays 3 rows after its iteration count. Extractor (`tools/extract/extract-anim-sound-timing.ts`): `HEARTS_BACKGROUND_LOAD_LAG = 3`, the lag entry plus a bump of the same-step `waitplaysewithpan` events; `src/data/gen/anim-sound-timing.json` changes only variant 225 (Attract), SE 227 frame 172 -> 175. `battleSoundTable.ts --check` clean.

**2. Stat SE 239 +3 (`2cff8631e`): 7 of the 12 windows are Dragon Dance (T2Y s4287 / s4392).** The clean-start lab `atr1-heal-dragondance-foe-on` reproduced it (ROM 583 / ENG 585). The stats-change command starts on the ROM `gAnimScriptActive` edge + 1 after an S-lead body (A0 579, command 580, as in the exact Swords Dance lab), and Step2's SE is edge + 4 whatever the used print's kernel `u`. The SE tick lead was `min(u - 2, 2)`, and the foe's Dragon Dance as the later action has `u = 2` -> lead 0. `statsChangeSoundLeadOf` (`battleResolutionPresentation.ts`, used by `tickSounds.ts` for the stats-change emitter only) takes the Scene ON cap 2 after an S-lead body. Scene OFF and every other command keep their lead.

**3. Held-item `gen:152` +-3: no single shared predecessor.** Windows split into (a) D4 artifacts (prev +2 / step -3), (b) Attract-chained windows (should follow 1; not re-measured per window), (c) real after-body shifts, one per predecessor. Labs (`tools/integration/atr1/makeLabs.py`: player Rattata Seismic Toss x4, foe Rattata L40 with the move x4 and Leftovers; `tools/battle-lab/atr1-heal-*-foe-on.json`), ROM rows, ON, `--match-damage`:

| lab | before | after | note |
|---|---|---|---|
| sac2-heal-attract-foe-on | mass 3 | exact 15, mass 0 | item 1 |
| atr1-heal-dragondance-foe-on | exact 11 / off 3, mass 4 | exact 12 / off 2, mass 2 | the two left rows are SE 203 (2nd / 3rd) -1 |
| atr1-heal-curse-foe-on | exact 6 / off 5, mass 5 | unchanged | the five heal-chain SEs (152 x3, 228, 102) +1 after `ItemHealHP_Ret+0x7` |
| atr1-heal-spikecannon-foe-on | exact 12 / off 12, mass 44 | unchanged | second action's DoMultiHit SEs (160 x3, 166 x3, 13) +2; heal chain +6 (ROM 869 / 901 / 933 / 965 / 1037, ENG 875 .. 1043) |
| atr1-heal-ancientpower-foe-on | mass 2760, 1 missing | unchanged | damage differs (hit 2 ROM -24 / ENG -23, no seed 0..63): not timing evidence |
| atr1-heal-tackle-foe-on | mass 124, 1 missing | unchanged | Tackle has no live body adapter (no body SE clock), the control |

Left, in order: (i) [second-hit SEs LANDED by rzw1 (trim 7); print +2 and heal chain +4 remain] Spike Cannon: the second multi-hit action starts 2 rows late and its heal chain 6 (same predecessor as the DoMultiHit +2 plus 4 more: probe the `waitanimation` / multi-hit loop release against the ROM rows above); (ii) Curse: the heal chain +1 after `BattleScript_CurseTrySpeed` (the stat-raise SE 171 is exact, so the extra row is between the last raise and `ItemHealHP`); (iii) [LANDED by rzw1: `DRAGON_DANCE_ORB_STEP_LAG`, lab exact 14 / 14] Dragon Dance SE 203 2nd / 3rd -1: candidate a one-frame VBlank overrun at the 6-orb `create_dragon_dance_orb_sprite` step, not probed (no `AnimateSprites` gap measured yet); (iv) Ancient Power needs a lab with matching damage (another level / seed) first.

**Acceptance (ON; Scene OFF unchanged).** Corpus mass, base -> final (0 missing / 0 extra everywhere): T2 1875 -> 1858, T2X 1461 -> 1435, T2Y 1156 -> 1142, T2Z 1743 -> 1735, T2W 2717 -> 2695. Scene OFF, base -> final: T2 305 -> 305, T2X 312 -> 312, T2Y 188 -> 188, T2Z 239 -> 239, T2W 228 -> 228 (identical). Census 0..199 both scenes: eventsDigest + error identical 200 / 200 (ON and OFF; 0 changed commands). Tests: the files importing the changed modules (aud242*MoveAnimSounds, aud248, aud251OutcomeTail, aud252, audioProbeFixtures, audioSinkNeutral, mlb1, rol1, snd3, wbh1, tl204, sc106, gaf140, sgs134, pau4 / pau5, scf117, stc1, nve1, olnd113, chg1, off148, battleTurnPortability, msg2, lbrd, randomRoundSoak*) pass with no re-pin; no test pinned SE 239 583 / 585 or SE 227 172; `tests/helpers/iu120Rows.ts` untouched (no table changed).

## t2v1 (integration lane, measurement only): fifth held-out corpus T2V, 12 fresh seeds per scene, master `4f0a7fa3e` scored on all six corpora; nothing landed

Base `4f0a7fa3e` (tree `2b435d1c6`), the ohs1 merge. T2W has been tuned on all day (jyx1 / lfh1 / rcg1 / s13a / trt1 / bbk1 / ldl1), so T2V is the next fresh held-out corpus. **No `src/` or `tests/` change** (`git diff -- src tests` empty; no test:gate / build / census / lab was run: nothing in the engine moved). Evidence (git-ignored): the corpus is in the MAIN checkout, `workspace/.integration/evidence/t2v1/corpus/` (ROM captures + `on.seeds` / `off.seeds`, `rejected/` empty), so the next run finds it; the rescores, `<c>-{on,off}-scoreboard.{txt,json}`, `an-<c>/` (t2k4 chains), `classes-<c>.txt`, `detail-/permove-/repeats-<c>-{on,off}.txt`, `bigwin-<c>.txt`, `big3-<c>.txt` and the probes (`an-t2v/p/{on,off}/`) are in this worktree's `.integration/evidence/t2v1/`. Tools (committed): `tools/integration/t2v1/` (`drawSeeds.py`, `candidates.txt`, `runq.sh` (writes the main-checkout corpus by absolute path), `on.seeds`, `off.seeds`, `score.sh NAME on|off` for NAME in t2 / t2x / t2y / t2z / t2w / t2v, `an.sh NAME SEEDS_DIR`, `d4share.py`). Re-score any later engine with `tools/audio/rescoreAll.sh OUT /srv/pokebench/pokeemerald-factory-core/workspace/.integration/evidence/t2v1/corpus`.

**Method.** Draw: `random.Random(20261202)` over 1..9999, skipping Brain seeds (`seed % 49` in {26, 33}), every T2 / T2X / T2Y / T2Z / T2W seed (T2W incl. its spare 7441) and duplicates (`drawSeeds.py 60` -> `candidates.txt`, draw order). Capture exactly as t2w1 / t2z1 (`runq.sh`: `romDriveSeed.sh` chain kept only if stop = outcome, all states matched, no divergence, frozen timeline = drive; then the `aud248RunSeed.sh` sound pass, 500-frame tail). The 12 first candidates aligned in both scenes, no reject, no stall: **`2746 9995 5090 192 2174 8296 3878 8955 3871 140 4941 7770`** (ON and OFF alike). Score: `score.sh` (rescoreAll with `RESCORE_SCENES` split) on all six corpora with the same engine, `an.sh` per corpus (t2k4 `cmd.sh` + `attr.py`), t2k10 `classes.py`, t2k11 `detail.py` / `permove.py` / `repeats.py`, t2k12 `bigwin.py`, t2k14 `big3.py`, `d4share.py`, `t2k4/probe.sh` for the ROM rows. Capture cost: about 3.7 min per ON seed, 1.3 min per OFF seed (two parallel queues, about 45 min for the corpus); a six-corpus rescore about 25 min.

**(1) Totals, six corpora, same engine `4f0a7fa3e` (exact / offset / missing / extra / mass).**

| corpus | scene | exact | offset | missing | extra | mass | matched rows | mass / matched |
|---|---|---|---|---|---|---|---|---|
| T2 (25 / 24 seeds) | ON | 4,611 | 1,266 | 0 | 0 | 1,875 | 5,877 | 0.32 |
| T2 | OFF | 955 | 178 | 0 | 0 | 305 | 1,133 | 0.27 |
| T2X (12) | ON | 1,962 | 729 | 0 | 0 | 1,461 | 2,691 | 0.54 |
| T2X | OFF | 383 | 123 | 0 | 0 | 312 | 506 | 0.62 |
| T2Y (12) | ON | 1,999 | 575 | 0 | 0 | 1,156 | 2,574 | 0.45 |
| T2Y | OFF | 382 | 80 | 0 | 0 | 188 | 462 | 0.41 |
| T2Z (12) | ON | 2,159 | 859 | 0 | 0 | 1,743 | 3,018 | 0.58 |
| T2Z | OFF | 459 | 93 | 0 | 0 | 239 | 552 | 0.43 |
| T2W (12) | ON | 2,887 | 1,305 | 0 | 0 | 2,717 | 4,192 | 0.65 |
| T2W | OFF | 507 | 122 | 0 | 0 | 228 | 629 | 0.36 |
| **T2V (12)** | **ON** | **1,824** | **977** | **3** | **0** | **5,085** | **2,801** | **1.82** |
| **T2V** | **OFF** | **416** | **126** | **0** | **0** | **1,875** | **542** | **3.46** |

(T2W ON 12,370 in t2w1 is now 2,717 after the day's landings; T2 ON 1,937 -> 1,875, T2Z ON 3,541 -> 1,743. The T2V OFF mass 1,875 equals the T2 ON mass by coincidence; the files are different.)

Does T2V look like T2? Not on timing. T2V ON is 5,085 (1.82 / matched row, the worst held-out corpus once T2W's s2440 is excluded) and T2V OFF 1,875 is 6x any earlier OFF corpus. It is concentrated: ON seeds s4941 1,022, s2746 895, s192 832 (54% together), s7770 615, s3878 596; OFF s192 1,035 (55%), s3878 258, s4941 234, s7770 132. Without s192 the OFF mass is 840. Event parity: **first non-zero missing since T2: 3 ROM-only SE 125 rows (s4941 d11 ON, 135 / 157 / 173 rows after Covet's hit SE 13, mv 343, rf 3757 / 3779 / 3795; the engine has no row there; not probed to a script row, see Next 6)**; no extra, no OFF gap.

**D4 share (|step| <= 2, `d4share.py`; mass).**

| corpus | ON | OFF |
|---|---|---|
| T2 | 80% (1,497) | 63% (193) |
| T2X | 56% (815) | 37% (115) |
| T2Y | 54% (629) | 46% (87) |
| T2Z | 59% (1,026) | 44% (105) |
| T2W | 60% (1,642) | 54% (122) |
| **T2V** | **27% (1,351)** | **10% (183)** |

T2V's D4 mass is in the usual band (1,351 ON, 183 OFF); the rest is |step| >= 3: ON 1,346 at 3-5 and 2,388 above 5, OFF 589 and 1,103. Today's D4 share on the old corpora is 54-60% (T2W 60%): D4 is still not the lever, and T2V's non-D4 mass is a few large windows, not a spread.

**(2) Class table (t2k10; ON mass, T2V ON also windows / clean-start; OFF = the OFF mass).**

| class | T2V ON | win | clean | T2V OFF | T2W ON | T2Z ON | T2Y ON | T2X ON | T2 ON |
|---|---|---|---|---|---|---|---|---|---|
| 07a move body first row | 3,661 | 157 | 921 | 0 | 1,270 | 681 | 642 | 645 | 816 |
| 05 end-of-turn tick / status animation | 362 | 21 | 140 | 0 | 34 | 354 | 93 | 274 | 148 |
| 01b send-in / recall / party summary | 343 | 16 | 200 | 413 | 62 | 176 | 136 | 83 | 75 |
| 03 hit SE 12 / 13 / 14 | 175 | 77 | 47 | 1,211 | 584 | 180 | 100 | 103 | 253 |
| 02 held-item / berry chain | 160 | 8 | 45 | 0 | 160 | 120 | 50 | 105 | 275 |
| 01a faint chain | 130 | 4 | 10 | 140 | 52 | 97 | 60 | 20 | 46 |
| 06 two-turn charge / second turn | 84 | 18 | 66 | 0 | 245 | 34 | 16 | 42 | 59 |
| 07b status-application body | 81 | 7 | 46 | 0 | 261 | 28 | 3 | 90 | 71 |
| 10 other bgm | 38 | 6 | 21 | 19 | 1 | 0 | 2 | 0 | 2 |
| 08 stat SE 239 / 245 | 34 | 12 | 12 | 83 | 33 | 42 | 48 | 71 | 42 |
| 09 SE 90 / hp command | 17 | 5 | 2 | 8 | 15 | 28 | 2 | 28 | 15 |
| TOTAL | 5,085 | | | 1,875 | 2,717 | 1,743 | 1,156 | 1,461 | 1,875 |

T2V ON class 07a is 72% of the mass but 3 windows are 1,720 of its 3,661 (ROLLOUT -16 x 33 rows 561, ROCK_SLIDE +20 x 26 rows 546, FIRE_SPIN / ROLLOUT / ICE_BALL +3 .. -4 x 24 / 11 rows 336 / 242); clean-start is only 921, so most of it is carried offset. T2V OFF is class 03 (1,211) and 01b (413): all of it is s192 d13 and s3878 d3 (below).

**|step| >= 3 windows by cause (T2V; `bigwin-t2v.txt` / `big3-t2v.txt`; engine - ROM, negative = engine early; mass in rows).**

ON:
- **s192 d13, 743 ON + about 1,035 OFF (Ice Ball vs Ancient Power, the end-turn Wish heal and a Sandstorm tick; one decision).** ON: `gen:140` (WISH_HEAL) -10 over 2 rows then every later row is carried: `gen:242` -4 x 11 rows 154, ICE_BALL +5 / -4 / +3 (40 + 242 + 38), party summary -9 (17) after a faint, with a 723-row tail behind the first window. OFF: the same chain is -17 .. -20 and later -41 (below).
- **s4941 d12, 986 ON + 234 OFF (Rollout lock across a faint and two more foe actions; one decision of five turns).** ROLLOUT -16 over 33 rows (561 + 352 tail), ROLLOUT +3 x 24 (72), FIRE_SPIN +3 x 24 (336), PETAL_DANCE -3. OFF: ctl-hit -8 / -9 / -8 windows (about 220).
- **s2746 d23, 568: ROCK_SLIDE +20 over 26 rows (546)**; the same seed has `cry@faint` +20 (d9, ON 42 / OFF 40) and SPIKES / LIGHT_SCREEN / DOUBLE_EDGE +22 x 1 row (d20 / d21 / d22, 22 each, `status-animation` after a hit SE 12), plus GIGA_DRAIN +6 x 11 (66), HYPNOSIS -5 x 5 (30).
- **s3878 d3, 438 ON + 244 OFF: foe AI switch (`ctl-chain:15@switch-out` -40 x 4 rows 160 + 278 tail in both scenes).** Then ATTRACT -3 / -41 (44), `cry@faint` +9 (70). s3878 d10: DOUBLE_EDGE +3 x 9 (27), HYDRO_PUMP +8 x 6 (66, after a faint).
- **s7770 d59, 311 ON (Baton Pass -> send-in -> Body Slam).** BATON_PASS +4, SE 15 switch-in -11 (14 + 293 tail), BODY_SLAM -13 x 9 rows (180), OFF `ctl-hit:13@move-animation` -21, `stat:239` -43 (67). Also EARTHQUAKE +9 x 5 rows twice (d54 / d57, 45 each, after a hit SE 13), SOLAR_BEAM +17 x 1 row twice (d22 / d34, 17 + 18 tail; second turn after Rest), BODY_SLAM -5 / +6.
- **s140 d7, 238 ON: HEADBUTT -3 x 6, SLUDGE_BOMB -7 x 22 rows (220).**
- **s5090: `gen:148` poison/burn tick status animation -6 x 6 rows, three times (d2 / d3 / d4, 36 + 36 + 42, all `prev=gen:127`), TOXIC -3 x 14 (42), `gen:152` -4 / +7 (item chain, 10 each).**
- Small: FLATTER +3 / +4 / -3 (s2174 d7 / d18 / d19, about 40 each), SANDSTORM +5 x 6 (30), MIRROR_COAT -7 x 5 (s3878 d6, 30), REST -21 (20), DOUBLE_KICK -10 (10), bgm -16 (s2174 d51), SPARK -3 x 3 (twice), THUNDER_PUNCH -6, CHARM +5 x 5 (s4941 d2, 25), party summary -7 x 3 (s9995 d1, 21; also OFF -7).

OFF (1,875 total): s192 d13 1,035 (ctl-hit -20 x 1, -41 x 3 rows, +3 x 6 rows 414, -4 x 2 rows; party summary -8 x 3 rows 204 after the faint; the first two carry a 961 / 762 tail), s3878 d3 the same -40 switch-out (160 + 84 tail), s4941 d12 about 220, s7770 d59 `ctl-hit` -21 / `stat:239` -43 / switch-in -3, s2746 d9 `cry@faint` +20 (40) and d23 `ctl-hit` +20, s192 d12 hit-animation -47 x 1 (47), s140 d7 hit SE 14 -12 (36), s9995 `cry@faint` -7 / party summary -7.

**(3) Missing / extra.** T2V ON: 3 missing (s4941 d11, SE 125 x 3, above); no extra. T2V OFF and the five older corpora: none.

**Probes (ROM `script` rows vs engine cmdtrace, `tools/integration/t2k4/probe.sh`; frames from the segment's commit; `an-t2v/p/{on,off}/`).**
- **s192 d13 ON (Wish heal).** ROM: `BattleScript_MoveEnd+0x0` 512, `WishComesTrue+0x0` 521, `+0xd ex2` 523, SE 140 (MEGA_KICK, the Wish heal) at 558, SE 179 at 633. Engine: general-animation WISH_HEAL command 507 (min 201), SE 140 at 548 (-10), SE 179 at 623 (-10). The Ice Ball / Ancient Power turn before it is exact (SE 137 / 198 / 13 / 132 / 228 / 133 equal rows), so the Wish heal is the first mismatch; the later Ice Ball rows (second Ice Ball turn) are the 723-row tail. T2 s3738 d30 has the same window (`gen:140` -10, 20 mass, clean-step -10 in `permove-t2-on.txt`): two corpora.
- **s192 d13 OFF (Wish heal and Sandstorm).** ROM `WishComesTrue+0x10 ex1` 347, `+0x1e ex2` 443, `+0x23 ex1` 525, `DamagingWeatherContinues+0x5 ex1` 622, `DamagingWeatherLoop+0x22 ex2` 722, SE 13 (the weather tick) at 819. Engine: hp command (Wish heal) 426 (-17), message 506 (-19), message 603 (-19), message 690 (-32), hit-animation 797 (-22), SE 13 at 799 (-20). The OFF Wish chain is 17-20 early and its Sandstorm tick follows it; the second turn's rows (`EffectWish+0x2` 1047, `SandStormHailEnds+0x5` 1117) repeat it.
- **s4941 d12 ON (foe's locked Petal Dance continuation, then the player's Rollout).** ROM: foe Petal Dance hit `MoveEnd+0x0` 2333, then **17 rows with no script row**, `EffectRollout+0x0` 2350, `+0x2 ex1` 2352 .. ex0 2375, `RolloutHit` 2377; engine: sprite-visibility 2334 / 2335, message 2336 (-14 vs `EffectRollout+0x0`), move-animation 2358 (-19 vs `RolloutHit`), hit-animation 2526 (-17), hp 2561, faint 2675, SE 16 at 2749 vs ROM 2766 (-17). The other actions in the decision have 8-row gaps (Thief `MoveEnd` 817 -> `EffectRollout` 825; Rollout `MoveEnd` 1906 -> `EffectRampage` 1914) and are exact. Earlier in the same decision the Rollout SE 162 (x10) / SE 175 (x12) / SE 141 rows are +3 and the 12 SE 175 rows are 2 apart in the ROM (3 apart on the engine's first turn, `3 .. 3`): a per-move constant on top.
- **s2746 d23 ON (after the Dream Eater drain, a wake-up, Rock Slide).** ROM `DreamEaterWorked+0x3b ex2` 481, `MoveUsedWokeUp+0xe ex1` 590, `+0x13` 675, `MoveUsedIsConfusedNoMore+0x3 ex1` 679, `HitFromAtkString+0x1 ex1` 783, SE 131 x 20 from 825, SE 13 at 958. Engine: message 503 (+22 vs `DreamEaterWorked+0x3b`), move-animation 595, message 612 / 701, 805 (+22 vs `HitFromAtkString`), SE 131 at 846 (+21), SE 13 at 979 (+21). d9 has the same first step: `DreamEaterWorked+0x3b ex2` 513 vs engine message 535 (+22), then the `cry@faint` +20. So the +20 .. +22 in s2746 d9 / d20-22 / d23 starts at the message that follows Dream Eater's HP restore (engine cmd 0.5 `hp b1` 147>147 at 507 / 475, ROM `+0x2b ex2` 509 / 477), the Dream Eater move's second message.
- **s3878 d3 (foe AI switch, both scenes).** ROM `BattleScript_ActionSwitch+0x5 ex2` 8, `DoSwitchOut+0x9 ex2` 49, SE 15 (ball) at 91, `DoSwitchOut+0xc ex2` 122 with SE 114, `+0x11` 218, SE 15 at 278 (the send-in). Engine: message 9, switch-out command 49 with SE 15 at 51 (-40), SE 114 at 82 (-40), party summary 218, switch-in SE 15 at 238 (-40). The command start is exact; the ROM's recall wait before SE 15 is 42 rows, the engine's 2.
- **s4941 d11 (the missing rows).** The probe window ended before the SE 125 rows (late-window cut); ROM rows for the SE not captured.

**(4) Shared mechanisms (two or more corpora).** (a) **Wish heal**: `gen:140` -10 (T2 s3738 d30, T2V s192 d13 ON) and the OFF chain -17 .. -20 (T2V only). (b) **Dream Eater**: T2W s2440 d19 .. d35 (7 listed windows, `ctl-hit:13@move-animation` -3 after DREAM_EATER, 30 .. 98 each, about 365) and T2V s2746 d9 / d20-22 / d23 (+20 .. +22, about 700 including the Rock Slide chain): the same move, different sign (T2W's hit after it is -3; T2V's message after the drain is +22), so there is a Dream Eater tail to fit in both. (c) **Foe-recall / switch-out SE 15**: -17 (T2Z s1571 d28 ON), -16 (T2 s6568 d104 OFF), -40 (T2V s3878 d3 both scenes), +8 / +11 (T2Z OFF, T2X OFF): the engine's recall-to-ball-open wait is wrong in a signed, context-dependent way. (d) `gen:148` poison / burn tick: -6 x 3 (T2V s5090), -7 / -9 (T2Z s1564), -1 (T2Y): small, repeated. Rollout / Ice Ball (T2V s4941, s192; two seeds, one corpus) and Rock Slide (T2W s3762 -7 x 27 rows carried from Sludge Bomb, so net 0; T2V s2746 +20, a Dream Eater carry) are not shared constants.

**(5) Next (ranked; shared mechanisms first).**

1. **Wish heal (end-of-turn WISH_HEAL), ON -10 and OFF -17 .. -20** (T2V s192 d13 ON 743 / OFF about 1,035; T2 s3738 d30 ON 20). Probe rows above: ROM `WishComesTrue+0xd ex2` 523 -> SE 140 at 558 -> SE 179 at 633; engine command 507 -> SE 140 548 -> SE 179 623. OFF: ROM `WishComesTrue+0x1e` 443 -> `+0x23` 525 -> weather print 622 -> tick SE 13 at 819, engine hp 426 / message 506 / 603 / hit 799. Suspected sites: the general-animation WISH_HEAL command lead and SE age in `src/engine/moveAnimSounds.ts` (`gen:140` is the engine's tag), and the Wish end-turn message / hp-bar chain in `battleResolutionPresentation.ts` (the OFF chain is 17-20 early before the Sandstorm tick, so the OFF row counts of the Wish messages, not only the SE age). Expected delta: ON -750 (the window plus the 723 tail, which is the Ice Ball turn that follows it), OFF -900 .. -1,000 (T2V OFF 1,875 -> about 900); T2 ON -20.
2. **Dream Eater's second message / drain chain: +22 in s2746** (d9 `DreamEaterWorked+0x3b ex2` 513 vs engine message 535; d23 481 vs 503; then Rock Slide +20 x 26 rows 546, `cry@faint` +20 x 2, three +22 status-animation windows d20 / d21 / d22, GIGA_DRAIN +6; about 700 ON + 80 OFF) and T2W's -3 hit after Dream Eater (s2440, 7 windows about 365). Site: the Dream Eater `hp` + message rows (the ROM `+0x2b` / `+0x3b` pair: the HP-restore bar at 509 / 477 and the "dream eaten" message at 513 / 481) in `battleResolutionPresentation.ts`, and the per-move DREAM_EATER lead in `moveAnimSounds.ts`. Expected delta: ON about -650, T2W ON -150 .. -300 (sign to be fitted: the hit after it is -3 in T2W, so fit the T2V message first and re-measure T2W's hit).
3. **Foe AI switch (`BattleScript_ActionSwitch` / `DoSwitchOut`): the recall ball-open SE 15 is 40 early in both scenes** (T2V s3878 d3 ON 438 / OFF 244; T2Z s1571 d28 -17, T2 s6568 d104 OFF -16). ROM: `DoSwitchOut+0x9 ex2` 49 -> SE 15 at 91 (+42), `DoSwitchOut+0xc` 122 -> SE 114; engine SE 15 at 51 (+2). Site: the `switch-out` command's SE 15 age in the voluntary-switch path (a switch at the segment start, not after a faint) in `battleResolutionPresentation.ts` / `moveAnimSounds.ts`. Expected delta: ON -400, OFF -240.
4. **A locked Rampage continuation by the foe, then the player's action: the ROM gap is 17 rows, the engine's 3** (T2V s4941 d12 ROLLOUT -16 x 33 rows, 561 + 352 tail ON, about 220 OFF; ROM `MoveEnd+0x0` 2333 -> `EffectRollout+0x0` 2350, engine message 2336). Only the continuation of a Petal Dance (foe first, hit 2 of 3, the lock not yet ending) showed it; the next action after Thief / Rollout (8 rows) is exact. Site: the action gap after a locked rampage continuation in `battleResolutionPresentation.ts` (plk1 / lkc1 landed the locked-continuation print lead; this is the gap after it). Expected delta: ON -900 .. -1,100 (the window, the 352 tail and the FIRE_SPIN / ROLLOUT +3 windows behind it), OFF -200. One seed: confirm with a Petal Dance + Rollout lab.
5. **Rollout / Ice Ball body constants**: SE 162 x 10 / SE 175 x 12 / SE 141 / hit SE 13 are +3 across the rolled turns (s4941 d12), ICE_BALL +2 x 3 clean windows (`permove-t2v-on.txt`, constant gain 20) and ROLLOUT +3 (72); the ROM's SE 175 spacing is 2 on the continuation turn (3 on the first). Small (about 100); fit after item 4.
6. **[LANDED by cvt1: the item-steal presentation, see "cvt1"]** **ROM-only SE 125 x 3 after Covet's hit (s4941 d11, the only missing rows in six corpora).** The ROM plays SE 125 at 135 / 157 / 173 rows after the hit SE 13 (frame gaps 22 and 16); the engine has no row. Not probed (late-window cut at -40:900; rerun `probe.sh --force 4941 on 11 -40:2000`): ask whether Covet's `BattleScript_EffectHit` item-steal row or the foe's following action carries SE 125 before touching `moveAnimSounds.ts` (a missing row, event-parity, not timing).
7. **Per-move constants (T2V only, single seeds)**: BODY_SLAM -13 x 9 rows after a switch-in (s7770 d59, 180) and -5 / +6 / +3, SLUDGE_BOMB -7 x 22 rows (s140 d7, 220; T2Z -3, T2W +7: signed per seed, so not a constant), EARTHQUAKE +9 x 5 rows twice (s7770 d54 / d57, 90; T2 / T2X / T2Z have -4 / -5, so mixed sign), SOLAR_BEAM second turn +17 after Rest (s7770, 35), FLATTER +3 / +4 (3 clean windows), CHARM +5 (T2W s5281 d37 has +20 x 9 rows, 171: two corpora, different size), `gen:148` -6 x 6 rows x 3 (s5090, 114; T2Z -7 / -9). Site: `moveAnimSounds.ts` per-move body lead tables.

**Not a lead:** D4 / VBlank phase (T2V D4 mass 1,351 ON, 183 OFF, the usual size).

**Scratch measurement.** None; no `recipe.patch`. Probe artifacts are in `.integration/evidence/t2v1/an-t2v/p/`.

**Verification.** Measurement / tooling-only step (`ANIMATION_VERIFICATION.md` "Evidence, test, or tooling only" with no production module changed): `git diff -- src tests` empty, no ledger or handoff file edited (PROGRESS.md / ISSUES.md / ROADMAP.md / PAPERCUTS.md / `docs/cax31-session-handoff.md` untouched), no test:gate / build / census run. The numbers are rescores of the committed engine at `4f0a7fa3e` (tree `2b435d1c6`); the capture is ROM-only and independent of the engine.


## rzw1 (ts lane, Scene ON first, OFF checked): Razor Wind first charging turn box, Dragon Dance orb lag, Spike Cannon later-hit lead

Base `691c55510`; commits `e646495e5` (Razor Wind), `03517c2a6` (Dragon Dance), `8ac5e1f57` (Spike Cannon). Evidence `.integration/evidence/rzw1/` (git-ignored).

**1. Razor Wind box (chb2 / chb3 / ohs1 "Left").** `chargeTurnBoxLeadRows` no longer excludes the gap-print class, so the E - 2 (E = 6) pre-box pause (`actionTransition: true`, pau1 stays green) precedes Razor Wind's empty box: box ENG 30 -> 34 = ROM. The body keeps `soundAgeLeadFrames + rows` and `chargeBodyPostTrim`; the gap-print hit tail (`hiddenFoeLightScreenTail`) subtracts the lead rows and `liveMoveHitTailRows` drops the LSE4 windowShort (+1) when `chargeBodyPostTrim` is set, so the glyph stays exact (it was +4 with the pause alone, +1 with only the tail change). chg161 Razor Wind residual [0,4,0] -> [0,0,0] (ROM off108-razor-wind-ply-primeape-snorlax box 46 -> glyph 57). Labs chg2-razorwind-{player,opponent}-on: box 30 -> 34 exact, glyph exact, SE mass unchanged (8 / 8).

**2. Dragon Dance SE 203 2nd / 3rd -1 (atr1 "Left" iii).** ROM per-frame counters (`tools/integration/rzw1/ddProbe.py`): the six-orb creation step overruns VBlank by one frame (no `AnimateSprites` at body age 20), like Overheat's flames. `DRAGON_DANCE_ORB_STEP_LAG = 1` in `extract-anim-sound-timing.ts`; `anim-sound-timing.json` changes only variant 399 (Move 349) frames 51 -> 52, 83 -> 84. Lab atr1-heal-dragondance-foe-on exact 12 -> 14 / 14, mass 2 -> 0.

**3. Spike Cannon (atr1 "Left" i).** The second loop hit's body lead was 2 rows late: Spike Cannon joins the trim-7 set (41 / 42 / 350) on the plain DoMultiHit loop; after a Shell Bell chain it keeps trim 5 (the mhc1-sc-* hit 2+ steps were fit with 5; those 16 labs are unchanged except the two NOSEED opponent labs s6 / s8, whose damage differs and are not timing evidence). The trim is lab-fitted (like 41 / 42 / 350), not a named ROM term. Labs: atr1-heal-spikecannon-foe-on exact 12 -> 19 / 24, mass 44 -> 20; mhs1-spikecannon-pfirst-on exact 7 -> 14 / 17, mass 26 -> 6; aud242r-spikecannon-player-on unchanged.

**Left.** Spike Cannon after hit 2: the "Hit N times" print +2 and the Shell Bell heal chain +4 (ROM 768 / 869 / 1075 vs ENG 770 / 873 / 1079; the print follows the hit-animation / hp bar of the last hit, probe that box next); Curse heal chain +1; Skull Bash / the other chb1 "Left" items.

**Numbers (ON mass, base -> after; 0 missing / 0 extra everywhere).** T2 1827 -> 1827, T2X 1397 -> 1397, T2Y 918 -> 904, T2Z 1467 -> 1467, T2W 2594 -> 2594; OFF identical (305 / 312 / 188 / 239 / 228). Census seeds 0..199 both scenes: eventsDigest + error identical 200 / 200, 0 changed commands. Typecheck, `test:gate` (2851), `build` green.

**Supervisor note (2026-11-28 00:05): the Spike Cannon trim (`8ac5e1f57`) is REVERTED** — it is a lab-fitted trim (7 on the plain DoMultiHit loop, 5 after a Shell Bell chain), not a source-named term, and no corpus moved with it. Kept as `tools/integration/rzw1/recipe-spikecannon-trim.patch` (apply from the repository root) until the ROM term behind the +2 is named.

## cvt1 (integration lane, `src/` + `tests/`): the t2v1 "Next 6" item landed (Covet / Thief item steal presented: SE 125 x3 and the ROM's timing)

**Marker.** The t2v1 section (commit 077b4bc59, not on this base) lists the three ROM-only SE 125 rows after Covet's hit in T2V s4941 d11 as its item 6: **LANDED by cvt1** (commit a15429e7e). Mark that recipe section when the t2v1 docs are folded in.

**Cause.** The kernel already emitted `animation ITEM_STEAL` (BattleScript_ItemSteal's `playanimation BS_TARGET, B_ANIM_ITEM_STEAL`, General_ItemSteal = `create_item_steal_sprite`) but `projectBattleResolutionCommands` built no command for it: no SE_M_BUBBLE2 (125) rows, and the steal print appeared 127 frames early (Scene ON, Covet) / 42 (Scene OFF). AnimItemSteal plays SE 125 through `PlaySE12WithPanning` at each Sin wrap of its two bag bounces (target pan) and at the path's end (attacker pan).

**Landed (one mechanism, `src/engine/battleResolutionPresentation.ts`, `src/engine/moveAnimSounds.ts`).**
- Scene ON: an `ITEM_STEAL` general-animation command of `1 + seGate + 117 + 3` rows (`itemStealCommandFrames`), using the knock-off's IsBattleSEPlaying gate (`sgs134RequestSeGate`, 44 fixed rows), after the hit bar's tail; SE 125 at animation rows 28 / 50 (target pan) and 66 (attacker pan): pans 63 / 63 / -64 for a player thief, mirrored for an opponent thief.
- Hit bar before a steal: `knockoffHpTailRows` accepts the steal (the two `set-battler-item` events sit between the bar and the request); the bar has no 28-row floor there (Thief's 6-HP bar was 21 rows long under the floor).
- Scene OFF: the animation is skipped (`Cmd_playanimation` takes BattleScript_Pausex20): `ITEM_STEAL_OFF_HOLD_FRAMES = 37` after the hp tail (5 rows for Covet / Thief).
- Presentation / sound only: census eventsDigest and command rows identical.

**ROM labs** (`tools/battle-lab/cvt1-{covet,thief}-{player,opponent}[-control]-{on,off}.json`, generated by `tools/integration/cvt1/makeLabs.py`; Rattata with no item vs Chansey holding item 133; controls give the target no item; `labCompare.sh --scene auto --match-damage`, ENGINE_RNG_SEED 21 Covet / 6 Thief). Before -> after:
- Covet ON (both sides): mass 141 / 4 missing -> 14 / 1 missing; the steal rows are exact (SE 125 ROM 339 / 361 / 377 = ENG, print 431 = 431; opponent 343 / 365 / 381, print 435). The 14 / 1 left is Tackle's missing body adapter (also in the control: 14 / 1).
- Covet OFF (both sides): steal print -42 (mass 84) -> exact (mass 0).
- Thief OFF (both sides): mass 42 -> exact (0).
- Thief ON (both sides): missing 5 -> 2 (the SE 125 rows are present, 3 of the 5 missing); the remaining 2 are Thief's and Tackle's body SEs (no live body adapter). The whole lab sits about 107 rows early because Thief has no body (the hit SE is -107 too); the steal rows are -114 (7 rows short of the hit-to-steal spacing: the 6-HP bar, left), so the mass number (364 -> 577) pairs rows that were "missing" before and is not comparable.
- Control (nothing to steal): unchanged (Covet 14 / 1, Thief 235 / 2 missing = the Thief / Tackle body gap).

**Corpora** (`rescoreAll.sh`, ON / OFF, base 996e7ac40 vs after a15429e7e, `.integration/evidence/cvt1/{t2,t2x,t2y,t2z,t2w}-{base,after}`): identical on every corpus (no Covet / Thief steal occurs in them): ON exact / offset / missing / extra / mass: T2 4621 / 1256 / 0 / 0 / 1865, T2X 1962 / 729 / 0 / 0 / 1433, T2Y 2026 / 548 / 0 / 0 / 955, T2Z 2305 / 713 / 0 / 0 / 1517, T2W 2910 / 1282 / 0 / 0 / 2616; OFF: T2 955 / 178 / 0 / 0 / 305, T2X 383 / 123 / 0 / 0 / 312, T2Y 382 / 80 / 0 / 0 / 188, T2Z 459 / 93 / 0 / 0 / 239, T2W 507 / 122 / 0 / 0 / 228.
**Confirmation (T2V, ON, 12 seeds, not fitted):** missing 3 -> 0, extra 0 (exact 1855 / offset 949 / mass 4891).

**Pins.** `tests/cvt1ItemSteal.test.ts` (constants; Covet both sides: command 121 rows at frame 310, SE frames 339 / 361 / 377 with pans; control; Thief gate 23 / command 144; Scene OFF hold 37 after a 5-row tail). Census 0..199 both scenes: eventsDigest identical 200 / 200, 0 changed commands. All 213 tests importing the changed files (including `randomRoundSoak*`, `lbrd`), `fam1*`, `iu120RowsMirror`: green, nothing re-pinned. `battleSoundTable.ts --check` current, typecheck, `npm run test:gate` (361 files / 2851 tests) and `npm run build` green.

**Left.**
- The visual: the ROM draws an ITEM_BAG sprite (AnimItemSteal: 60 path rows from the target's pic to the attacker, two bounces, then a 51-row Step2 tail), ours draws nothing during the 121 rows (the mon sprites idle; the sounds, timing and print are the ROM's). Model it on `src/animation/itemKnockoff.ts` + the `battleScene.ts` knock-off render view; sprite-order plan entry (`spriteOrderProductionPlans.ts`) not measured.
- Thief's body adapter (and Tackle's) and the 6-HP bar's ON spacing (-7 rows).

## psn2 (S11 sound timing, ISSUES #219; t2k15 item 2 / ldl1 follow-ups: pin the three Scene ON poison-secondary terms on matched ROM labs)

Labs: `tools/integration/psn2/makeLabs.py` writes `tools/battle-lab/psn2-{sludge-neutral,sludge-se,fang-neutral,point,point-eff,pecha,lum,fang-pecha}-{on,off}.json` (Dunsparce / Chansey / Tangela / Nidorina-Nidoking shapes, attacker 252 Speed EV so a "next action" follows). `seekPsn.py` / `seekPsnEng.sh` / `rerun.sh` pick the ROM seed and the engine seed (`--match-damage` plus an engine-proc check); seeds in `seeds.json`; evidence in `.integration/evidence/psn2/`. All damage- and proc-matched.

**LANDED** (ISSUES #219 / t2k15 item 2 / ldl1 follow-ups), Scene ON:
- (a) `burnFreezeNext` takes PSN (5-row `seteffectwithchance` tail, PSN SE 148 age 0): already right. psn2-sludge-neutral-on 36/36 and psn2-sludge-se-on 35/35 ROM-exact (SE 148 first at 419 / 421, next action SE 238 at 668 / 670). No src change; pinned by `tests/psn2PoisonLabs.test.ts`.
- (b) `HP_APPLY_SECONDARY_EFFECT_POISON_TAIL_FRAMES = 10` (Poison Point): right for the neutral shape (psn2-point-on 20/20 exact, SE 148 at 298, next action 567). Pinned.
- (c) cure berry after the poison print, 4 rows earlier: right for Lum (`BerryCureChosenStatusRet`, SE 152 at 599 / 631 / 663, 228 at 695, 102 at 767); Pecha (`BerryCurePsnRet`) was +4 and now takes the same term (`POISON_PRINT_CURE_BERRY_SCRIPTS`, commit "Pecha ... term c"). Pinned for both.
- Corpora T2 / T2X / T2Y / T2Z / T2W Scene ON: identical before and after (mass 1848 / 1407 / 941 / 1509 / 2594, 0 missing / 0 extra); the fixes are lab-only shapes. Census 0..199: eventsDigest identical ON and OFF.

**Left** (measured, not landed):
- **LANDED by psn4** (Scene ON): Poison Point / poison with an effectiveness message between hp and status (psn2-point-eff-on): the status command needs +5 (ROM message end 289 -> `MoveEnd+0x0` 291 -> `ApplySecondaryEffect+0x0` 293 -> `MoveEffectPoison+0x0` 295 -> SE 296; engine was 5 early). A commit made it ROM-exact but `tests/sag130StatusSeGate.test.ts` (seed 446 PSN opponent inflicted, ON - OFF 78 vs 73) pins the status command at 2 rows, so it was reverted; patch `.integration/evidence/psn2/pointeff-commit.patch`. Re-pin sag130 with the ROM rows to land it.
- **LANDED by psn3** (see the "psn3" section; the patches were removed from tools/integration/psn2/): Scene OFF secondary Poison / Toxic print is 7 rows early (neutral Sludge Bomb / Poison Fang; 2 early after an effectiveness message): `burnFreezeNext` excludes OFF. Variant: OFF 5-row tail + 2 rows ahead of the status command made all five OFF labs ROM-exact (`+0x0` 280 -> `+0x7` print 283; next-action SE 13 at 460 / 462 / 405 / 360 / 438) and moved the OFF corpora mass t2 305 -> 298, t2x 312 -> 308, t2y 188 -> 177, t2z 239 -> 218, t2w 228 -> 220 (0 missing / 0 extra), but `sa125StatusAnimationCommand` and `sag130StatusSeGate` pin ON - OFF = the animation's controller rows around a 2-row OFF status command, and the variants broke them (+2 on the status: ON - OFF 71 vs 73; +2 ahead of it: PSN anchors lost). Reverted; patches `off-variant1-commit.patch` / `off-variant2-uncommitted.patch`.
- **LANDED by psn4** (ON and OFF): after a berry cure the next action is 2 rows early (Lum and Pecha, SE 238 at 990 vs 988); **LANDED by psn4**: Poison Fang body (`liveMoveAnimation.ts` case 305: 104) is a constant 2 rows short (fang-neutral-on 7 exact / 18 offset).
- Not run in this step (time cap): `npm run test:gate`, `npm run build` (typecheck was green on the pre-revert tree).

## psn3 (S11 sound timing, ISSUES #219; ts lane, Scene OFF first, ON checked): psn2's Scene OFF secondary Poison / Toxic recipe landed

**LANDED by psn3** (psn2 "Left", first bullet of the OFF recipe; the committed variant, hand-merged because master had moved: `git apply --check` failed on 2 hunks after 3adaba8a9):
- `battleResolutionPresentation.ts` `applyHpHitTails`: `poisonOffNext` (Scene OFF, hit, `leads.poisonSecondaryNext`, `status` + message next) takes the same 5-row `seteffectwithchance` tail as BRN / FRZ / PSN ON (Poison Point: the 10-row tail), and `SCENE_OFF_POISON_STATUS_EXTRA_ROWS = 2` rides on the `status` command (also after an effectiveness message, where Poison Point's +5 term is added OFF only). `poisonSecondaryNext` now also sees the `BattleScript_MoveEffectPoison` / `Toxic` message within 3 events (OFF has no status animation). Scene ON code path untouched (the ON point-eff +5 of psn2 "Left" stays open).
- ROM labs (labCompare `--scene off --match-damage`, reused psn2 ROM captures; point-eff-off engine seed 2): psn2-{sludge-neutral,sludge-se,fang-neutral,point,point-eff}-off all ROM-exact (SE 13 of the next action at 460 / 462 / 405 / 360 / 438; prints exact 4 / 5 / 4 / 4 / 5, 0 missing / 0 extra, mass 0; before: print 7 rows early, measured in psn2). Pinned by the OFF case of `tests/psn2PoisonLabs.test.ts`.
- Named PSN / TOX OFF exception in `tests/sa125StatusAnimationCommand.test.ts` (anchors + SA3) and `tests/sag130StatusSeGate.test.ts`: these pin ON - OFF = the animation's controller rows around a 2-row OFF `status`, so they read the OFF poison `status` command (status1 & 0x8) at 2 rows and the OFF hp row before it (bar + 1 + tail 5 / 10, no 28-row floor) at the floor, like the ON hp. Nothing else loosened (sa125 182 anchored / 34 unanchored as before; sag130 184 anchored, 20 gated, the PSN gated classes covered again: contact-ability|PSN|opponent 5 / 1, hit-secondary|PSN). The ROM rows these cases now match are the five psn2 OFF labs above (e.g. psn2-point-eff-off +0x0 -> print row, SE 13 at 438; seed 446 #0 PSN opponent: OFF status 9 rows = 2 + 5 + 2).
- Corpora (tools/audio/rescoreAll.sh, mass, 0 missing / 0 extra everywhere): Scene OFF T2 305 -> 298, T2X 312 -> 308, T2Y 188 -> 177, T2Z 239 -> 218, T2W 228 -> 220. Scene ON identical to base on T2 1827, T2X 1397, T2Y 904, T2Z 1467 (base re-scored on the same tree), T2W 2594 (= psn2). Census 0..199: eventsDigest identical both scenes (ON commands byte-identical; OFF 13 / 200 battles' commands changed, 0 type-sequence changes).
- Evidence: `.integration/evidence/psn3/`.

**Left:** the Scene ON point-eff +5, the after-berry-cure +2 and the Poison Fang body (psn2 "Left") are all **LANDED by psn4** (see the "psn4" section).

## ibg1 (integration lane, `src/` + `tests/`): Scene ON draws General_ItemSteal's ITEM_BAG sprite (the cvt1 "Left" visual), ROM framebuffer exact on both Covet labs

**Marker.** cvt1's "Left" item 1 (the visual) is **LANDED by ibg1** (commit `fc9ea61dd`, base `9760ae84a`). The Thief body adapter and the 6-HP bar's -7 ON rows stay open.

**What changed.** Presentation only (no command, event, timing, sound, RNG or gameplay code touched).
- `src/animation/itemSteal.ts` (new): `itemStealAtAge(age, victim, thief)`. AnimItemSteal creates the bag at the victim's `sBattlerCoords` x and y - 5 (`InitSpritePosToAnimTarget`, args 0 / -5; singles player (72, 80), opponent (176, 40)) and runs `AnimItemSteal_Step3` for 60 callbacks (`moveAlongLinearPath` to the thief's x / y + 10, `y2 = Sin(data0 + 128, 30 - 8 * wraps)`, `data0 += 6`; the path never reaches its end point: the last position is elapsed 59 / 60), then `AnimItemSteal_Step2` holds it 51 rows (destroyed on its 51st call; the gFallingBagAffineAnimCmds2 shake starts on callback 71). The wobble `gFallingBagAffineAnimCmds1` (rows 1..39) reuses the knock-off's `angleAtRow` / `matrixForAngle` (now exported from `itemKnockoff.ts`).
- `battleResolutionPresentationRender.ts`: the `ITEM_STEAL` general-animation command gets an effect with age = phaseElapsed - seGate - `ITEM_STEAL_BAG_CREATE_ROWS` (8; the sprite's create row; the ROM frame on that row shows no bag, so the first drawn row is age 1).
- `battleScene.ts`: `itemKnockoffRenderView` also serves `ITEM_STEAL` (victim = `command.battler`, thief = the other side); the bag is drawn over everything except the **player's battler when the opponent is the thief** (the ROM draws it behind the player's mon there: the bag's subpriority is its thief's + 2; frames 323..325 of the opponent lab differed until this).
- Scene OFF draws nothing: the command is only a general-animation in Scene ON (`ITEM_STEAL_OFF_HOLD_FRAMES` hold unchanged).

**Frame evidence** (`npm run compare -- tools/compare/traces/ibg1-covet-{player,opponent}-on.json --summary`, ROM = Scene ON :8012 running `tools/battle-lab/cvt1-covet-{player,opponent}-on.json`, engine ENGINE_RNG_SEED 21, captures 300..439 = the whole steal window incl. the frames before the bag and after its destruction):

| lab | base (no visual) | with ibg1 |
| --- | --- | --- |
| covet-player-on (bag 319..428) | 30 / 140 exact, 110 differ (319..428) | **140 / 140 exact** |
| covet-opponent-on (bag 323..432) | the same 110-frame run | **140 / 140 exact** |

Fit history (one free parameter, the create row C): C = 7 -> 58 / 140, C = 8 -> 139 / 140 (only the create row 318, bag drawn where the ROM shows none), age >= 1 draw -> 140 / 140 (player); the opponent lab then differed on 323..325 only (draw order), fixed by the behind-player layer -> 140 / 140. Both labs were fitted on the player-thief lab first and the opponent lab confirmed the geometry unfitted (the same C). The bag's first / last drawn rows are 319 / 428 (player thief; command rise 310) and 323 / 432 (opponent thief), i.e. 110 drawn rows = ages 1..110; sounds (339 / 361 / 377 and 343 / 365 / 381) and the print row (431 / 435) are cvt1's and unchanged.

**Caveat (not claimed).** The Step2 shake (gFallingBagAffineAnimCmds2, +-2 units of 1/256 turn) never changes a pixel on a 32x32 sprite in these frames (ROM frames 392..428 are identical), so its sign / phase are modelled from the source but not independently pinned by the framebuffer; a shake at its maximum would show only on a larger offset. The shadow of an elevated opponent victim / thief during the script was not probed (Chansey is not elevated; the knock-off's shadow-hide is reused for an opponent victim only). Thief and a Covet whose victim is behind a substitute doll (no animation in the ROM: the view is skipped for `substituteDoll`) were not compared; Thief's body adapter is still missing, so its lab sits 107 rows early.

**Pins.** `tests/animation/itemSteal.test.ts`: model rows (create row hidden, start / end positions, Sin bounce zero rows 22 / 44, rest at y2 0, destroyed after age 110) and 22 sampled ROM frames by sha256 of the RGBA (player lab 318 / 319 / 320 / 330 / 345 / 360 / 375 / 389 / 392 / 428 / 429; opponent lab 322..326 / 349 / 364 / 393 / 396 / 432 / 433), rendered through `renderAppTrace` from the committed traces `tools/compare/traces/ibg1-covet-{player,opponent}-on.json` (appStage `lab`, rngSeed 21). Regenerate / re-check the whole window with the `npm run compare` command above.

**Checks.** `tests/animation/animationBoundaryRatchet.test.ts`, `randomRoundSoak*` (9 files), `lbrd`, `cvt1ItemSteal`, `kno3ItemKnockoff`, `tests/animation/itemKnockoff`: 138 / 138 (+ 22) green; `npm run typecheck` 0; `npm run test:gate` 361 files / 2851 tests green (unchanged: no command / row / timing file touched, so the census 0..199 eventsDigest and the command rows are unchanged by construction; not re-run); `npm run build` green.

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

## gdl1: the end-turn Leech Seed drain after a Giga Drain heal print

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

## hbt1 (integration lane, measurement only; Scene ON first, OFF checked): the Heal Bell tail -> next action (dig1 "Left", ISSUES #219)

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

## sty1 (side lane): Sturdy stops an OHKO move (`BattleScript_SturdyPreventsOHKO`), `printstring; pause B_WAIT_TIME_LONG`, both scenes; RECIPE ONLY (2 edits in `battleResolutionPresentation.ts`, `tools/integration/sty1/recipe.patch`; the worker committed them on its branch after the freeze, so the supervisor moved them into the recipe and did not merge src; needs typecheck + test:gate + full suite + a Tier-1 pin on landing)

Step from t2t1 "Next" item 2 (T2T s3338 d9: ON 450 + OFF 225). T2T is held out: the shape was reproduced and fitted on ROM labs only.

**Labs** (`tools/battle-lab/sty1-fis-{player,foe}-{on,off}.json`; level 50, Machop with Fissure x4 vs Geodude `abilitySlot` 1 = Sturdy with Brick Break x4; player-side and foe-side OHKO user; `labCompare.sh --match-damage --max-seed 600`, engine seeds 34 / 53). ROM: `EffectOHKO+0x2` print 30, `SturdyPreventsOHKO+0x6` print 88 (92 when the foe is the user), the pause ends at exec row 187, MoveEnd 188, `EffectBrickBreak+0x9` print 200 (Tackle follow-ups in the first draft: 201). Before the edit the engine's next action printed 76 rows early (ROM 201 vs ENG 125).

**Source rows.** `BattleScript_SturdyPreventsOHKO` (`battle_scripts_1.s:4066`): `pause SHORT; printstring STRINGID_PKMNPROTECTEDBY; pause LONG; goto MoveEnd`. `Cmd_pause` only counts once the print's exec flags clear, so the pause holds like `waitmessage LONG` (print done + 64 + 1). The only other `printstring; pause LONG` in `battle_scripts_1.s` is `BattleScript_DampStopsExplosion` (:4072).

**Recipe (committed, 2 lines).** (1) `messageTimingFromSourceProvenance`: a print followed by `B_SCR_OP_PAUSE B_WAIT_TIME_LONG` returns `WAITMESSAGE_LONG_TIMING` (the engine's default hold left 64 rows out of the 76). (2) `actionTransitionPauseFrames`: the anchor print's wait is also read from a following `B_SCR_OP_PAUSE` (`ACTION_TRANSITION_WAIT_ROWS`), so the next action's attack string gets the usual MoveEnd / action-transition rows (the other 12; without it the transition pause returned null).

**Labs after the recipe:** all four exact (Scene ON: prints 30 / 88|92 / 200 and SE 122 / 122 / 123 / 13 at +0, 8 of 8 SE exact; Scene OFF: SE 13 +0, 2 of 2, prints exact) in both directions, damage matched.

**Corpora** (`T2U1_OUT=.integration/evidence/sty1 tools/integration/t2u1/score.sh NAME on|off CORPUS`, the corpora live in the main checkout's `.integration/evidence/`; TOTAL = exact / offset / missing / extra / mass): T2, T2X, T2Y, T2Z, T2W, T2V (tuning) and T2U (check), ON and OFF: **identical to the base** (`sv-20261128/final-corpora`: T2 4663/1214/0/0/1737 ON, 956/177/0/0/298 OFF; T2X 1048 / 294; T2Y 839 / 143; T2Z 1250 / 179; T2W 2347 / 220; T2V 2182 / 961; T2U 929 / 232). **T2T (final check): ON 1510 -> 1060 (-450, exact 1788 -> 1794), OFF 420 -> 195 (-225, exact 434 -> 437), 0 missing / 0 extra**: exactly the predicted deltas; the tail ~10 rows the t2t1 note expected turned out to be the action-transition rows of edit (2).

**Census** 0..199 both scenes (`lsd194Census.sh` 78c21c1cf vs HEAD, `rst197CensusDelta.py`): eventsDigest + error identical 200 / 200 (ON and OFF), type-sequence changes 0; 1 battle changed in each scene (seed 128, a Foe Steelix's Explosion into a Damp holder: one command +64 rows, the `DampStopsExplosion` print; commands 63790 ON / 62420 OFF, 199 identical).

**Damp sibling** (labs `sty1-damp-{player,foe}-{on,off}.json`, Psyduck vs Machop Explosion): the same pause-sized change lands (the move-end receipts move 1149 -> 1213, ROM MoveEnd ~1215), but the lab's trace is not button-aligned for that long 2-page print (the ROM print waits for the lab's A press at ~1123), so the lab's PRINTS line keeps a -98 mispairing both before and after the edit; Damp is **not** claimed exact. A Damp lab needs its A presses re-timed (print ~245 + page wait).

**Verification.** `npx vitest run` of the 6 test files that touch the changed functions (75 passed), `npm run test:smoke` (448 passed) and `npm run build` green; the full `npm test` / `test:gate` were not run (step brief excludes them). No test pins the new rows beyond the labs (labs are tooling; a vitest pin was not added in the cap).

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
