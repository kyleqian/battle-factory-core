# aud251: S11 (audio) T2 scoreboard refresh (measurement + one controller fix)

Tested tree: `466ad7724` (tree `683edf05c`), oracles Battle Scene ON `:8012` / OFF `:8014`. Evidence (ignored dir): `.integration/evidence/aud251/` =
`chain/<seed>-<scene>.{req,setup,engine,drive,frozen,tl,cmp,snd}.json` (T2 runs), `chain/summary.log`, `scoreboard.{txt,json}` (first pass, no tail), `scoreboard4.{txt,json}` (final, with tail), `toprows.txt`, `tail/` (Part 2 ROM windows).
Baseline: `docs/aud248-s11-scoreboard.md` (tree `3bf10bbcf`, its Part 1 table). Since then: aud248 Part 2 (stat-change SE emitter), aud249 / aud250 (general
animation SEs), aud242h-l (move-SE lifetimes), cry2 (cry-task samples), psn2.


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

## fpl3 (main ts lane, Scene OFF profile, ROM labs in both scenes): fps1's Focus Punch pre-pass start -4 LANDED for the handoff-opened pre-pass only

Base `0dbc8a7ac` (engine `5f8e02d71`); code + pins `f612dd1cb`. Presentation / sound timing only: no rule, damage, RNG or event-order change; one ROM-faithful play change, named: in a turn that opens with a Focus Punch pre-pass the confirm handoff after the Fight-menu A press lasts 4 frames longer (resolution starts 4 frames later; no press gate moves). Evidence (git-ignored): `.integration/evidence/fpl3/` (`t2-{base,after}`, `lab-{base,after}`, `cen`, `gate.txt`, `imp-run.txt`).

**What separates the two pre-passes (source-named).** fps1's start fix is a 4-frame hold in `advanceBattleResolutionConfirmHandoff` at `stop-bounce-request` (the handoff that follows the Fight-menu A press, `focusPunchPrePass`). A pre-pass in an appended continuation segment (`appendResolutionSegment` from `appendBattleResolutionActionContinuation`: fpl2's locked Bounce turn after a Leftovers heal, no menu, no handoff, `forcedTurnPrePassAfterItemHeal`) never sees the hold, so its command start is not 4 rows later and the terms that were fitted behind the held start must not give 4 rows back. `projectBattleResolutionCommands(..., prePassHandoffHeld = true)` takes the segment's origin (continuation = false; `unheldPrePassRows`): the unheld terms are the recipe's old values.

| term | handoff-held (recipe) | continuation (as before fps1) |
|---|---|---|
| handoff hold at `stop-bounce-request` | 4 frames | none (no handoff) |
| SE 171 script age (`FOCUS_PUNCH_SETUP_SCRIPT_AGE` / `_UNHELD_`, picked by the command's `unheldPrePass`) | 1 | 5 |
| fallback action lead (no USEDMOVE next) | 7 | 11 |
| `BODY_SOUND_LEAD_ROWS` 264 | 2 | -2 |
| lost-focus strike print lead after a message / an hp row | 13 / 3 | 17 / 7 |

**Numbers (labs `labCompare.sh --scene both --match-damage`, ROM captured once, the engine re-run; mass SUMMARY, base -> after).**
- `aud250-focuspunch-opponent-on` ON 12 -> 4, OFF 3 -> 1; `aud250-focuspunch-player-on` ON 12 -> 4, OFF 3 -> 1 (the 12 -> 4 of fps1).
- **fpl2 (the known defect): `fpl2-focuspunch-forced-on` ON 23 -> 23, OFF 4 -> 4, every SE row identical (fps1's ungated recipe: 23 -> 27); `fpl2-focuspunch-forced-leftovers-on` turn-2 SE 171 ROM 2289 / ENG 2290 (+1) unchanged, its other SE rows identical; whole-lab mass ON 1,609 -> 1,573, OFF 6 -> 2 (the turn-1 pre-pass is handoff-held and now lands; the turn-2 strike tail stays the standing shape mismatch of fpl2).** `fpl2-focuspunch-forced-on` PRINTS mass 49 -> 45 (ON), 45 -> 41 (OFF).
- `mechanic-focus-punch-*` (damaged / undamaged / opponent-breloom-starmie / player-breloom-starmie / player-breloom-staryu): ON 13 / 7 / 6 / 7 / 10 -> 11 / 1 / 2 / 1 / 2, OFF 3 / 3 / 3 / 3 / 6 -> 1 / 1 / 1 / 1 / 2.
- T2 (`rescoreAll.sh`, `t2-base` re-measured on this tree: ON 2,500 / exact 4,509 / offset 1,368, OFF 353 / 950 / 183): **ON 2,500 -> 2,340 (exact 4,519, offset 1,358), OFF 353 -> 331 (exact 950, offset 183), 0 missing / 0 extra both scenes.** ON is 20 better than fps1's own 2,360: **s1415 si101 stays 15** (fps1: 15 -> 35). `winmass.py` windows: s310 si5 42 -> 8, si7 7 -> 5, s1415 si79 / si87 7 -> 1, si81 / si85 / si91 -16 each, si95 60 -> 18, si97 20 -> 0, si99 27 -> 25; no other window moves.
- Census 0..199 both scenes (`lsd194Census.sh` + `rst197CensusDelta.py --digest`, `0dbc8a7ac` vs `f612dd1cb`): eventsDigest + error identical 200 / 200 ON and OFF, 0 type-sequence changes (5 battles per scene carry a changed command timing); no `tree/` copies left.
- Tests: the 306 files importing `moveAnimSounds` / `battleResolutionPresentation`, `tests/animation/live*`, `fam1*`, every Focus Punch file, `randomRoundSoak*`, `lbrd` green (3,130 tests); `battleSoundTable.ts --check` current; `tests/helpers/iu120Rows.ts` mirrors no Focus Punch / pre-pass lead (only the shared post-row-side and shape-A id tables, untouched). `npm run typecheck` clean, `npm run test:gate` 361 files / 2,851 tests green, `npm run build` ok.

**Pins (re-pinned as fps1's patch had them; each names the origin).** `fpp150FocusPunchPrePassPresentation` (OFF handoff 1 -> 5 frames; glyphs 72 / 109 / 215 -> 76 / 113 / 219, ON 72 / 199 / 305 -> 76 / 203 / 309, `pass` true -> false), `fpc180FocusPunchLive` (OFF `[72, 109, 209, 246]` -> `[76, 113, 213, 250]`, ON 299 -> 303, `5 + u` cards +4, fallback hold `LEAD - 9`, fpr1 lead -2 -> 2) and `ont193SceneOnTails` (ON `[199, 424]` -> `[203, 428]`, `[199]` -> `[203]`, OFF `[109, 246]` -> `[113, 250]`): these compare turn-order-anchored rcp143 R4 / fpc177 rows, which are 4 rows earlier than the commit-relative labs and T2 windows (the open conflict named in the fps1 section stands: a ROM capture of the R4 focus arm with its A press frame would settle which origin the pins should keep; the three commit-relative sources and 140 T2 rows say the engine was 4 early). New pin `tests/fpl3UnheldPrePass.test.ts` (hold 4, ages 1 / 5, fallback 7 / 11, USEDMOVE lead untouched, body lead 2 / -2, lost-focus 13 / 3 and 17 / 7, the command flag).

**Left.** The continuation (forced-turn) pre-pass is pinned by one lab pair and one T2 window (s1415 si101, unchanged at 15; the `-4` there is a fitted term of fpl2's `+11`, not a separate rule). The unheld lost-focus and fallback leads (17 / 7 / 11) have no ROM window of their own (no lab of a forced turn with a lost-focus strike or a non-USEDMOVE next print); they are the pre-fps1 values, kept by construction. s310 si5 strike print and SE 152 / 228 / 102 (-1), s1415 d49 SE 144 +2, d47 SE 135 +1: D4-sized.

## prz2 (ts lane, main tree): prz1's paralysis recipe landed

**Landed (`d109585cd`):** `tools/integration/prz1/recipe.patch` as measured (`ACTION_TRANSITION_NEXT_PRINTS` += `STRINGID_PKMNISPARALYZED` both scenes; `PRE_MOVE_PARALYSIS_STATUS_ANIMATION_TIMING` 64 + 1 for `BattleScript_MoveUsedIsParalyzed`, Scene ON; `statusAnimationScriptAge` PRZ at 0 (a one-line addition to the SLP / CONFUSION / INFATUATION list, fbs1 adds FRZ / BRN to the same line); `paralysisSecondaryNext` hp tail 7 before a neutral-hit PRZ, ON). Presentation / sound timing only; no rule, damage, RNG or event-order change.

| | base `c2cdbf4a3` | prz2 |
|---|---|---|
| T2 ON mass / exact (25 seeds) | 2,340 / 4,519 | **2,246 / 4,527** (-94 / +8), 0 missing / 0 extra |
| T2 OFF mass / exact (24 seeds) | 331 / 950 | 331 / 950 (unchanged), 0 / 0 |
| labs, 13 prz1 candidates (`labCompare --scene auto --match-damage`) | `chs1-prz-short-on` PRINTS mass 13 (exact 1) | PRINTS mass 1 (exact 2); SE mass stays 0; the other 12 identical (`bht1-status-*` stay 114, a damage-roll difference) |
| labs, five PRZ labs in Scene OFF (`--scene off`) | identical before / after | |
| census 0..199 eventsDigest (`lsd194Census.sh`, `rst197CensusDelta.py --digest`) | | 200 / 200 identical ON and OFF; ON 14 battles' commands changed, OFF 0 command changes at equal type sequence |

**Scene OFF note: LANDED by sse1 (ROM-measured, the entry stays in both scenes; see "sse1" below).** Original note, not ROM-measured at the time: `STRINGID_PKMNISPARALYZED` as an action-transition print also applies in Scene OFF (the rule is scene-independent: `MoveUsedIsParalyzed` is reached through `attackcanceler` like the confusion / asleep / in-love heads), so in 34 of the 200 census battles per scene the OFF command list gains the transition `move-animation` pause before a paralysis head that follows another action (e.g. seed 2, after "used LIGHT SCREEN!"). T2 OFF sound and every OFF lab are unchanged, but no OFF lab or T2 OFF window has a full-paralysis head after another action, so that OFF row count is source-derived, not a ROM receipt. Left for a lab: one OFF lab with a first mover's action then a paralysed second mover (ROM seed scan).

**Tests:** `tests/sa125StatusAnimationCommand.test.ts` and `tests/sag130StatusSeGate.test.ts` get a named PRZ exception (`prz2PreMoveParalysisOffHold`: the OFF "can't move" head print 64 + 3 is read at the ON 64 + 1, ROM rows T2 ON s165 si41 / si43, s3738 si93, s5569 si39; `prz2NeutralHitParalysisNext`: the ON hp before a neutral-hit PRZ, bar + 1 + tail 7, is read at the OFF 28-row floor, ROM rows T2 ON s2741 si5, s2230 si3 / si7 and lab `chs1-prz-short-on`), like cfa1 / chs1 for confusion: sa125 181 anchored / 35 unanchored (limit unchanged), sag130 184 / 20. `tests/lbrd.test.ts` RETIRE_SEED 10 -> 0 (10's retire case lost its continuation, Received "loss"; a scan of 0..15 found 0 / 2 / 4 / 13 / 14 passing it). `tests/helpers/iu120Rows.ts` has no PRZ row; the `tests/animation/live*` and `tests/fam1*` files (82) pass; `battleSoundTable.ts --check` current.

**Left:** S3 Static (s2 si35, 7 mass): needs about +10 rows before the PRZ for the skipped `HitFromAtkAnimation+0xa` / MoveEnd / ApplySecondaryEffect rows; the engine has no event for them, so it is not built (new events would need the ability provenance; one T2 window). The D4-sized remainders (s2230 si3 +2 / si7 -1, s5569 si33, s8612 si29 / si37) and s2230 d1 Bounce +3 are untouched. Evidence: git-ignored `.integration/evidence/prz2/` (`lab-base`, `lab-after`, `labOFF-*`, `labP-*`, `t2-base`, `t2-after`, `cen`).
## fold1: land fbs1 / wsh3 / sbr1 / rar1 (side lane; one commit each, tip `4544326da`)

### What landed

| Commit | Recipe | Change | Pins moved |
|---|---|---|---|
| `ccbdf6059` | fbs1 | `FRZ` / `BRN` in the age-0 list of `statusAnimationScriptAge` (ROM `MoveEffectFreeze` / `MoveEffectBurn` +0x2 row) | none; the 12 `fbs1-*-player-*.json` labs' top-level `seed` 1 -> 14 so they reproduce the ROM captures |
| `dd2eb62f5` | wsh3 | `WISH_HEAL_MESSAGE_TAIL_LEAD = 5`: Wish heal SE plays 5 rows later behind a message tail (ROM SE = MoveEnd + 46 in all four s3738 windows) | none |
| `73340e2b6` | sbr1 | `LOSS_RECALL_ITEM_HEAL_LEAD_FRAMES = 17` (ROM `LostPrintTrainersWinText+0x11` SE 15) after an ItemHealHP event; new lab `sbr1-loss-shellbell-ko-off` + `tests/sbr1LossShellBellRecall.test.ts` pin frame 5907 | none (new pin) |
| `4544326da` | rar1 | `leadFrames: 1` on the "was dragged out!" print, **Scene ON only** (adaptation, see below) | `tests/randomRoundSoak.test.ts` `runSeed(19)` -> `runSeed(4)` (seeds 4 / 14 / 16 / 46 / 47 carry 14) |

### Labs and T2, before -> after

- fbs1: ON labs mass down to 0 / 1 in the fbs1e set; 25 primary-status controls identical; the no-message labs measure +6 mass each (the documented separate -5 hp -> status start gap, not chased). T2 ON 2,500 -> 2,483.
- wsh3: 6 labs identical to the recorded numbers. T2 ON 2,483 -> 2,451.
- sbr1: new lab SE 15 +7 -> 0 (mass 11 -> 4). T2 OFF 353 -> 339.
- rar1: second window = 12 new labs `rar1-roar{,b}-{onix,pikachu,butterfree}-{on,off}` (dragged-in names of 4 / 7 / 10 letters, press grids a / b one row apart; `tools/integration/rar1/makeLabs.py`, `phase.json`). The recipe as written takes ON from -2 (grid b) to +0 in all six ON labs, but **regresses OFF to +2 on grid a** (base OFF is exact on both grids). Landed as an ON-only lead (`sceneOnMoveAnimationSeen`): all 12 labs +0 on both grids. T2 ON 2,451 -> 2,434 (exact 4,516 / offset 1,361). T2 OFF unchanged (the lead cannot fire in OFF).

T2 ON chain: 2,500 base -> 2,483 (fbs1) -> 2,451 (wsh3) -> 2,434 (rar1). T2 OFF: 353 base -> 339 (sbr1).

### Checks on the tip

- Census seeds 0..199, both scenes, vs `0dbc8a7ac`: eventsDigest + error identical 200 / 200 on ON and OFF (21 / 8 battles carry a changed command timing field, no type-sequence change).
- `npm run typecheck`, `npm run test:gate` (361 files / 2,851 tests), `npm run build` green; `battleSoundTable.ts --check` current; `tests/fam1*` 6 files / 286 pass; `tests/animation/live*` 76 files / 981 pass; randomRoundSoak, lbrd, msg2, etp1 and the forced-switch / prompt-gate files pass.

### Left

- The -5 hp -> status start gap in the no-message fbs1 labs.
- wsh3: the hp-tail windows (d30 -10, d6 0).
- rar1: ON accepts the press 1 row early in the labs but starts the message on the ROM row in T2 (the engine's accept formula is 1 row early in both scenes; OFF is already exact). Whether the ON message start in labs and the accept formula have a common source is unmeasured.
## t2x1 (integration lane, measurement only): held-out corpus T2X, 12 fresh seeds per scene, current engine scored; nothing landed

Base `9497c5fbe` (engine `5f8e02d71` + fpl3). **No `src/` or `tests/` change** (the one scratch edit below was reverted; `git diff -- src tests` empty). Evidence (git-ignored): `.integration/evidence/t2x1/` (`corpus/` the ROM captures, `t2x/` the rescore, `t2x-scoreboard.{txt,json}`, `an/` the t2k4 chain, `classes.txt`, `detail-{on,off}.txt`, `permove-*`, `repeats-*`, `bigwin.txt`, `big3.txt`, `s-mh/` + `s-mh-t2/` the scratch rescore, `t2-base-on/` T2 re-scored on this tree). Tools: `tools/integration/t2x1/` (`drawSeeds.py`, `candidates.txt`, `runq.sh`, `recipe.patch`).

**Method.** Draw: `random.Random(20261126)` over 1..9999, skipping the 27 T2 seeds, Brain seeds (`seed % 49` in {26, 33}) and duplicates (`drawSeeds.py 40` -> `candidates.txt`, in draw order). Capture: `runq.sh SCENE CUTOFF` per scene (`romDriveSeed.sh` chain, then `aud248RunSeed.sh` ROM sound pass, exactly the T2 chain), accepting a seed only when stop = outcome, every engine state matched, no divergence / engine error and the frozen timeline equals the drive; a reject moves to `rejected/`. **The first 12 candidates were all accepted in both scenes (0 stalls, 0 rejects): 7778 7289 520 1328 4774 5321 3686 4827 1706 6687 5654 4037**, `on.seeds` = `off.seeds`. Score: `tools/audio/rescoreAll.sh .integration/evidence/t2x1/t2x .integration/evidence/t2x1/corpus` (unchanged, `--romdrive` cadence) + `soundScoreboard.py`; classes: `T2K4_DIR=.../an SEEDS_DIR=<abs corpus> t2k4/cmd.sh`, `t2k4/attr.py`, then `t2k10/classes.py`, `t2k11/{detail,permove,repeats}.py`, `t2k12/bigwin.py`, `t2k14/big3.py`; probes `t2k4/probe.sh` for s4827 ON d22, s5654 ON / OFF d23, s5321 ON d26, s4037 OFF d20, s7289 OFF d6.

**(1) Totals, T2X (12 seeds) next to T2 (T2 re-scored on this tree: ON 25 seeds 2,340 / 4,519 / 1,358, OFF 24 seeds 331 / 950 / 183).**

| scene | exact | offset | missing | extra | mass | matched rows | mass / matched | T2 mass / matched |
|---|---|---|---|---|---|---|---|---|
| T2X ON | 1,730 | 961 | 0 | 0 | 6,308 | 2,691 | 2.34 | 0.40 (2,340 / 5,877) |
| T2X OFF | 362 | 144 | 0 | 0 | 6,197 | 506 | 12.25 | 0.29 (331 / 1,133) |

ON families (exact / offset / mass): move-animation SE 1,420 / 765 / 5,399, stat 30 / 37 / 189, cry 51 / 34 / 127, battle-controller 225 / 124 / 577, bgm 4 / 1 / 16. OFF: stat 44 / 23 / 848, cry 60 / 25 / 235, battle-controller 255 / 94 / 5,096, bgm 3 / 2 / 18. **T2X is worse than T2: 6x (ON) and 42x (OFF) per matched row.** The mass is concentrated, not spread: three seeds carry most of it (ON s5654 2,002 + s4827 1,937 of 6,308; OFF s7778 2,778 + s5654 2,748 of 6,197). Without s5654 / s7778 / s4827 the other nine seeds are ON 2,192 (243 / seed vs T2 94 / seed) and OFF 525 (58 / seed vs T2 14 / seed): still 2.6x / 4x T2, i.e. T2 does not cover these classes. The large windows are multi-hit loops (OFF) and Spike Cannon / Spikes / Leech Seed turns (ON) in 3 of the 12 seeds; whether T2 holds such turns at all was not checked.

**D4 share (|step| <= 2, the VBlank-phase size).** ON 1,044 of 6,308 mass (17%), 201 of 321 windows; OFF 164 of 6,197 (3%), 49 of 96 windows. `|step| >= 3`: ON 5,264 mass in 120 windows, OFF 6,033 in 47. So T2X's mass is almost all non-D4 (T2 ON is mostly D4 now).

**(2) Class table (t2k10 classes, windows owned from one nonzero step to the next; mass / windows / clean-start mass).**

| class | ON mass | win | clean | OFF mass | win | clean | D4 mass ON / OFF |
|---|---|---|---|---|---|---|---|
| 03 hit SE 12 / 13 / 14 | 211 | 60 | 31 | **4,334** | 49 | 868 | 211 / 88 |
| 07a move body first row (per-move constant) | **3,317** | 136 | 1,338 | 0 | 0 | 0 | 442 |
| 05 end-of-turn tick / status animation | 1,378 | 16 | 1,246 | 0 | 0 | 0 | 60 |
| 08 stat SE 239 / 245 | 169 | 24 | 86 | 838 | 21 | 195 | 57 / 8 |
| 09 SE 90 / hp command | 90 | 9 | 18 | 636 | 3 | 39 | 9 / 1 |
| 07b status-application body | 460 | 17 | 192 | 0 | 0 | 0 | 106 |
| 02 held-item / berry chain | 460 | 20 | 80 | 0 | 0 | 0 | 60 |
| 01b send-in / recall / party summary | 145 | 23 | 55 | 280 | 14 | 32 | 66 / 54 |
| 01a faint chain | 20 | 5 | 12 | 91 | 6 | 91 | 20 / 13 |
| 06 two-turn charge | 42 | 9 | 13 | 0 | 0 | 0 | 13 |
| 10 other bgm | 16 | 2 | 0 | 18 | 3 | 0 | 0 / 0 |

**Every |step| >= 3 window, grouped by cause** (the ten windows below carry ~80% of both scenes; step = engine - ROM, engine early is negative).

| cause | scene | seed / decision | step(s) | mass |
|---|---|---|---|---|
| OFF multi-hit loop: each later hit's pause (move-animation SE 12 / 13) lands later than the last by +62 (Comet Punch) / +166 (Spike Cannon); ROM spacing is constant | OFF | s7778 d1 / d3 / d4 / d9 (+74, +74, +74 + 5, +73 / +135 / +197 / +259 and the 13 hit at +29), s5654 d23 / d24 (+208, +373, then +16 on SE 90 and -34 on stat 239) | +73 .. +373 | s7778 2,778, s5654 2,748 (of 6,197; 4,334 class 03 + 636 class 09 + 563 class 08 downstream) |
| ON Spike Cannon per-hit item-heal chain (general-animation / body rows) | ON | s5654 d23 / d24 (+26, -9, +19, -9, +19 / +10) | -9 .. +26 | 1,696 |
| ON Leech Seed / Spikes first row at segment start | ON | s4827 d20 / d21 / d22 / d23 (gen:180 -38, -38, -33; body:SPIKES -38) | -38, -33 | 1,726 (570 body + 1,156 gen:180 over 4 windows, 15 / 10 / 10 / 12 rows each); the s4827 OFF d21 hp -38 / d23 faint cry -33 echoes it (138) |
| ON per-move status animation constants | ON | s5321 d1 / d2 / d6 / d7 / d10 / d15 / d18 / d19 / d23 / d26 / d28: Confuse Ray -3 (20 rows, d18 / d26, 14 rows d6), Seismic Toss -5, Rain Dance -5, Sing -3, Bite -3, Attract -3 / -7, Facade -3 (status-animation), Drill Peck -4; s3686 Protect -5, Attract -7, Hydro Pump -7; s6687 Taunt -> gen:219 -19, gen:148 -9, Poison Fang +7 / Crush Claw -7; s4774 Mirror Coat -7 | -3 .. -19 | ~1,150 (s5321 818, s3686 387 mixed with D4) |
| OFF stat 239 / 245 after a hit | OFF | s4037 d6 -45, d20 -9 / -10, d29..d33 -15 / -39 (two in a row), s7289 d6 -50, s520 d0 / d4 -8 | -8 .. -50 | ~290 (s4037 229, s7289 50) |
| gen:152 held-item chain | ON | s5321 d2 +14, s520 d3 +8, s5321 d10 -3 | +14, +8 | ~160 |
| party summary / send-in / bgm after a faint | both | s7778 d4 114@party-summary -16 (OFF), s1328 d16 bgm -11 (OFF) / +4 (ON), s5321 d28 bgm -10 | -4 .. -16 | ~150 |

**(3) Missing / extra rows: none.** 0 missing / 0 extra in both scenes over all 24 seed-scenes (2,691 ON and 506 OFF matched rows). The event-parity side holds on the held-out seeds; T2X's gap is timing only.

**(4) Ranked Next (at most 6; 1 is measured with a scratch edit and has a recipe).**
1. **[LANDED by mho1, see the mho1 section at the end]** **OFF multi-hit loop: the per-hit move-animation pause grows with the loop** (class 03 / 09 / 08, OFF; the largest item, 4,334 + 636 + 563 mass in the two seeds). ROM rows: Comet Punch OFF SE 12 hits are constant ~101 frames apart (s7778 d9: five hits), Spike Cannon OFF constant ~262 (s5654 d23 / d24); the engine's grow +62 / +166 per hit because `projectBattleResolutionCommands` sets `usedMoveInstructionExecution` only at `STRINGID_USEDMOVE` (src/engine/battleResolutionPresentation.ts ~6998), so the OFF `SCENE_OFF_ATTACK_PAUSE` command (~7390: `minimumFrames: 1 + interveningInstructions + SCENE_OFF_MOVE_PAUSE_FRAMES`, `interveningInstructions = hitExecution - usedMoveInstructionExecution - executedPauseCallbacks`) counts every earlier hit's instructions (minimum 52 / 114 / 176 / 238 / 300 for Comet Punch, 52 / 218 / 384 Spike Cannon). ON is untouched (the ON `sgs134RequestSeGate` is clamped, not the cause). **Measured (scratch, `recipe.patch`, reverted): every later hit of one loop takes the first hit's minimum. T2X OFF 6,197 -> 1,428 (exact 362 -> 360, offset 144 -> 146, mass -4,769; s5654 2,748 -> 424, s7778 2,778 -> 331, s4774 18 -> 20), T2 OFF unchanged (331 / 950 / 183, 0 missing / 0 extra), ON unaffected (Scene OFF only).** The scratch is a crude carrier (a Map keyed by the loop's USEDMOVE baseline); the landing should re-baseline `usedMoveInstructionExecution` (or the instruction counter) at each loop hit, and needs the cmdtrace / lab confirmation that the first hit's own minimum is the right constant for hits 2+ (the +2 on s4774 suggests a non-loop pause shares the key). What stays after the scratch: s5654 424 and s7778 331 (the s5654 d24 SE 90 / stat 239 tail and the s7778 d4 party-summary -16 were not re-attributed).
2. **[LANDED by mhc1 (Scene ON; OFF partly)]** **ON Spike Cannon per-hit item-heal chain** (class 07a / 02, s5654 d23 / d24, 1,696 + 190): the body's general-animation rows land +26 / +19 / +10 late and the move-animation rows -9 early, repeating per hit; the OFF twin (+166 per hit) shares the instruction counting of item 1 (per-hit Leftovers / berry heal instructions), so check it after item 1. Expected ON: -1,700 of 6,308 (s5654 2,002 -> ~300).
3. **[LANDED by lsd2: not a Leech Seed / Spikes origin; the capped stat-up pause]** **ON Leech Seed / Spikes drain at the segment start** (class 05 / 07a, s4827 d20..d23, 1,726; s4827 OFF d21 hp -38 / d23 faint cry -33 follow): the end-of-turn `gen:180` and `body:SPIKES` first rows are 38 (33 in d23) frames early with prev 0 = the segment-start origin, all rows after the first share it. Suspected: the end-of-turn residual / Spikes entry origin in `projectBattleResolutionCommands` (the first command of a segment that opens with a residual); expected ON -1,700, OFF -140.
4. **ON per-move status-animation constants** (class 07a / 07b, ~1,150): s5321 Confuse Ray -3 (20-row body), Seismic Toss / Rain Dance -5, Sing -3, Attract -3 / -7, Facade -3, Drill Peck -4 (all `ecmd = status-animation` or move-animation first rows), s3686 Protect -5, Hydro Pump / Attract -7 after Surf, s6687 Taunt -> `gen:219` -19, `gen:148` -9, s4774 Mirror Coat -7. Source: the per-move `BODY_SOUND_LEAD_ROWS` / status-animation lead table (`moveAnimSounds` side). Expected ON -800 to -1,000, each a per-move constant (3 to 9 rows each).
5. **LANDED by sse1 (see "sse1" below).** **OFF stat 239 / 245 after a hit** (class 08, ~290): s4037 d6 -45, d20 -9 / -10, d29 / d31 / d32 / d33 -12 .. -15 (+ -39 on a second stat in d33), s7289 d6 -50, s520 -8 (the engine's stat SE lands early after the hit pause; ON the same rows are -6 .. -8). Expected OFF -250 to -290; check item 1's tail first (the d33 -39 follows another stat row).
4. **[PARTIALLY LANDED by sac1: not per-move constants, four shared pre-move head / CantAttack rows; the rest is listed in the sac1 section at the end]** **ON per-move status-animation constants** (class 07a / 07b, ~1,150): s5321 Confuse Ray -3 (20-row body), Seismic Toss / Rain Dance -5, Sing -3, Attract -3 / -7, Facade -3, Drill Peck -4 (all `ecmd = status-animation` or move-animation first rows), s3686 Protect -5, Hydro Pump / Attract -7 after Surf, s6687 Taunt -> `gen:219` -19, `gen:148` -9, s4774 Mirror Coat -7. Source: the per-move `BODY_SOUND_LEAD_ROWS` / status-animation lead table (`moveAnimSounds` side). Expected ON -800 to -1,000, each a per-move constant (3 to 9 rows each).
5. **OFF stat 239 / 245 after a hit** (class 08, ~290): s4037 d6 -45, d20 -9 / -10, d29 / d31 / d32 / d33 -12 .. -15 (+ -39 on a second stat in d33), s7289 d6 -50, s520 -8 (the engine's stat SE lands early after the hit pause; ON the same rows are -6 .. -8). Expected OFF -250 to -290; check item 1's tail first (the d33 -39 follows another stat row).
6. **Small (each < 60):** `gen:152` (+14 s5321 d2 after a switch-in cry, +8 s520 d3, -3), party summary 114 -4 / -16, `bgm` -10 / -11 after a faint (T2 had the same shape), D4-sized hit SE -1 / -2 (ON 211, OFF 88).

**Left.** All of it. T2X is a regression corpus until items 1-4 land; after item 1 re-run `rescoreAll.sh` on both corpora (T2 OFF 331 / 950 must not worsen, T2 ON 2,340 / 4,519 unchanged). The probes of s5654 ON d23, s4827 OFF d23 and s5321 ON d26 were captured under `an/p/` but their ROM rows were read only through the window tables above. Item 3 (Leech Seed / Spikes origin) was isolated to the segment-start origin, not to a source line.

## mho1 (ts lane, main tree): Scene OFF multi-hit loop per-hit pause re-baselined at the ROM loop point (t2x1 Next item 1 **LANDED by mho1**; ISSUES #219)

**Bug (t2x1 item 1).** In Scene OFF each later hit of a multi-hit loop held longer than the one before (Comet Punch +62, Spike Cannon +166 per hit); the ROM spacing is constant (~101 / ~262). `SCENE_OFF_ATTACK_PAUSE`'s `minimumFrames = 1 + interveningInstructions + SCENE_OFF_MOVE_PAUSE_FRAMES` counted from `usedMoveInstructionExecution`, which is set once, at `STRINGID_USEDMOVE`.

**Fix (`src/engine/battleResolutionPresentation.ts`, OFF only: gated on `payload.animationId === "SCENE_OFF_ATTACK_PAUSE"` and the `BattleScript_DoMultiHit` / `BattleScript_DoTripleKickAttack` labels).**
1. Hits 2+ count from the loop's own previous `printstring STRINGID_EMPTYSTRING3` (ROM `data/battle_scripts_1.s` `BattleScript_DoMultiHit`, the `printstring STRINGID_EMPTYSTRING3; waitmessage 1` before `decrementmultihit BattleScript_MultiHitLoop`; `BattleScript_DoTripleKickAttack` for Triple Kick) instead of the USEDMOVE print: `multiHitLoopPreviousBox`. The interval's instruction rows less the frames that box and the two sprite-visibility commands already present (`presentedFramesSinceMessage`) are what the pause adds, so the plain loop's per-hit step is the ROM's constant. Hit 1 keeps the USEDMOVE baseline.
2. A script the loop called in between (Spike Cannon's per-hit held-item heal chain, `BattleScript_ItemHealHP_Ret`) has controller waits that are not instruction rows, so the count restarts at that chain's last receipt (`multiHitLoopNestedEnd`; the plain rule threw "move/hit provenance is not ordered" there: E=160, 33 pause rows, 135 presented, -8).
3. The completed loop's closing `printstring STRINGID_EMPTYSTRING3` box lasts to the PrintStrings print (-1) instead of the 24-row text minimum (`offFinal` in `hitAllLoopEmptyBoxTiming`; ROM: the loop falls straight into `resultmessage` / HITXTIMES). It was +24 late on every OFF loop (lab s7: HITXTIMES print ROM 383, engine 407 -> 383 exact; the next used print and the next hit SE +24 -> +0). ON keeps its cfa1 / mhs1 / mhl1 clock (shape-A trims 5 / 7 / 8; the non-shape-A 24-row final box) untouched.

**ROM-faithful play change (named):** Scene OFF multi-hit moves get shorter (Comet Punch / Double Slap / Fury Attack / Spike Cannon / Pin Missile / Bone Rush / Arm Thrust / Barrage / Rock Blast / Twineedle / Double Kick / Bonemerang / Triple Kick: each later hit by the accumulated surplus, and the closing box by 24 rows).

**Labs** (`tools/battle-lab/mho1-{cometpunch-s1..s12,doublekick-s1..s3,doubleslap-s1..s6}-off.json`, `labCompare.sh --scene off --reuse-rom --match-damage --max-seed 255`; SUMMARY mass before -> after). Damage-matched (hp changes equal the ROM's; per-hit SE rows +0 each hit): cometpunch s1 170 -> 0, s4 171 -> 0, s5 170 -> 0, s7 (3 hits) 513 -> 0, s9 (3 hits) 514 -> 0, s10 / s11 0 -> 0; doublekick s1 166 -> 0, s3 166 -> 0; doubleslap s1 171 -> 0, s4 172 -> 0, s5 171 -> 0. NOSEED (no ENGINE_RNG_SEED in 0..255 reproduces the ROM's hp changes, so the rows after the first differing hit are not timing evidence): cometpunch s2 171 -> 2, s3 640 -> 127, s6 156 -> 156, s8 156 -> 156, s12 460 -> 126; doublekick s2 288 -> 4; doubleslap s2 172 -> 2, s3 640 -> 126, s6 156 -> 156. No damage-matched 4- or 5-hit lab was found (s3 / s12 are the 5-hit ROM runs): the 4 / 5-hit rows are covered by T2X s7778 (five Comet Punch hits) and s5654 (Spike Cannon), not by a lab.

**Corpus (`rescoreAll.sh`, 0 missing / 0 extra in every run).** T2X OFF 6,197 -> **1,142** (exact 362 -> 370, offset 144 -> 136; s7778 2,778 -> 47, s5654 2,748 -> 424, every other seed identical). T2 OFF 317 -> 317 (exact 951 / offset 182 unchanged; no multi-hit loop in T2 OFF). T2X ON 6,293 -> 6,293 (exact 1,730 / offset 961 identical; the change cannot reach ON). Census 0..199: eventsDigest identical 200/200 in both scenes; ON commands byte-identical (200 battles, 63,664 commands); OFF 31 of 200 battles change commands (the multi-hit battles; 62,369 commands, type sequences unchanged).

**Left (s5654 OFF 424).** Spike Cannon's per-hit item-heal chain: the s5654 battle-controller rows still carry 355 + stat-change 66 of mass after the restart at the chain's last receipt (matched-row deltas 0 .. +42 / +83 on the last hits); the chain's ROM rows were not probed with a lab, so the cause is not isolated. t2x1 Next item 2 (the ON twin of the same chain, ~1,700 ON mass) was **not** attempted (no lab).

**Tests.** `tests/randomRoundSoak.test.ts` re-pinned after reading Received: seed 21 (`stopAtFirstRoundDecision`) frames 43,695 -> 43,282 and renderCalls 3,056 -> 3,029 (same battle 7, turn 3, end state and diagnostics: the OFF play is shorter); seed 1 roundLost frames 42,299 -> 41,705 (same battle 2 / depth 1 / turn 23); the chain test (b) seed 4 now carries 7, re-scanned seeds 0..29 (`tools/soak/randomRoundSoak.ts --policy winning --max-rounds 3 --render-every 0 --seeds 0:30 --parallel 2`): 0, 13, 14, 16 and 19 chain two round wins (carry 14), so 0 is pinned. `tests/lbrd.test.ts` `WIN_THEN_LOSE_SEED` 0 -> 2 (0 never loses before the stop condition; scan of 1..12: 2 and 4 lose; WIN_TWO / RETIRE stay 0). No test pinned a multi-hit OFF row. `tests/ais2AiSwitchFrames.test.ts` seed 2741 (ON and OFF frame hashes) fails on the unmodified base too (not touched by this step). `tests/helpers/iu120Rows.ts` has no multi-hit table; `tests/animation/live*`, 78 files / 1,019 tests, green. `npm run typecheck`, `npm run test:gate` (361 files, 2,851 tests), `npm run build`: green.

Evidence (git-ignored): `.integration/evidence/mho1/` (`t2-{base,after}`, `t2x-{base,after}` + `-sb.json`, `t2x-on-{base,after}`, `lab-{before,after}`, `census/`, `s5654`).
## lsd2 (integration lane, Scene ON first, OFF checked): t2x1 Next item 3 LANDED: the Leech Seed / Spikes rows are 38 early because the opponent's capped Double Team skips its `pause B_WAIT_TIME_SHORT`

Base `db72320bd`; one commit `6db0e633b` (`src/engine/battleResolutionPresentation.ts` +3 / -1, `tests/randomRoundSoak.test.ts` one pin, two labs, `tools/integration/lsd2/makeLabs.py`). Evidence (git-ignored): `.integration/evidence/lsd2/`. Presentation timing only; census eventsDigest identical.

**Cause (not the segment-start origin t2x1 suspected).** s4827 d20 .. d23 all open with the opponent's Double Team at evasion +6 (the AI repeats it). ROM probe (`an/p/on/4827-d20.cmp.txt`): `BattleScript_EffectStatUpAfterAtkCanceler+0x1` (the "used" print) 9 -> 39, then `StatUpPrintString+0x5` (the "won't go higher!" print) at 76: the source is `statbuffchange; jumpifbyte NOT_EQUAL B_MSG_STAT_WONT_INCREASE -> StatUpAttackAnim; pause B_WAIT_TIME_SHORT; goto BattleScript_StatUpPrintString` (`data/battle_scripts_1.s:494-497`), so the print comes 32 + 4 rows after the used print. The engine printed it right after the used print: every row behind it (the player's used print, the move body, `gen:180` Leech Seed drain, `body:SPIKES`) was 38 early (33 in d23, a shorter name). `sourcePauseUsedMoveHoldFrames` already holds the used print for the StatDown twin (chg2, `STAT_DOWN_PRINT_LABEL`: "a print at that label with no animation receipt before it is the pause path") but its 3-instruction look-back for `pause` cannot see a `pause` behind the `goto`, and the StatUp label was not listed. **Change:** the StatUp print label joins the StatDown one (`STAT_UP_PRINT_LABEL = BattleScript_StatUpPrintString`); the hold is `next - used + 1`, both scenes (the pause runs in both).

**Labs** (`tools/battle-lab/lsd2-*.json`, `makeLabs.py`; labCompare, DAMAGE `same` in every lab; base -> after, SUMMARY mass / PRINTS mass):

| lab | scene | base | after |
|---|---|---|---|
| `lsd2-dtcap-first-on` (Chansey Double Team x8 vs seeded Snorlax: the capped mover first, drain behind) | ON | SE exact 131 / offset 11, mass 411; PRINTS offset 4, 152 | exact 141 / offset 1, mass 7; PRINTS 35 / 35 exact |
| `lsd2-sdcap-second-on` (Snorlax Swords Dance x4, the capped mover second) | ON | exact 47 / offset 10, mass 380; PRINTS 76 | exact 57 / 57, mass 0; PRINTS exact |
| `swords-dance-cap-wontincrease-off` (existing lab, both scenes) | OFF | PRINTS exact 13 / offset 3, mass 114 (-38 x3) | exact 16 / 0, mass 0 |
| the same lab run in ON | ON | PRINTS exact 10 / offset 6, mass 482 | exact 12 / offset 4, mass 368 (the remaining offsets are Splash's body: no live adapter) |

The +7 left in `lsd2-dtcap-first-on` is SE 90 (hp command) after the drain heal (`BattleScript_LeechSeedTurnDrain+0x14`, T2X s4827 d13 / d21 +7): a separate item, not touched.

**T2 / T2X (`rescoreAll.sh`, ON and OFF; 0 missing / 0 extra everywhere).**

| corpus | scene | base exact / offset / mass | after |
|---|---|---|---|
| T2X (12 seeds) | ON | 1,730 / 961 / 6,293 | 1,766 / 925 / 4,569 (s4827 1,937 -> 213; no other seed moved) |
| T2X | OFF | 362 / 144 / 6,197 | 364 / 142 / 6,069 (s4827 146 -> 18) |
| T2 (25 / 24 seeds) | ON | 4,534 / 1,343 / 2,180 | identical |
| T2 | OFF | 951 / 182 / 317 | identical |

Census seeds 0..199 (`lsd194Census.sh`, `db72320bd` vs `6db0e633b`, `rst197CensusDelta.py --digest`): ON and OFF eventsDigest + error identical 200 / 200, type-sequence changes 0, 14 battles' command timings changed (63,664 / 62,369 commands compared); the tree/ copies were removed (`LSD194_FINAL=1`).

**Pins moved (named).** `tests/randomRoundSoak.test.ts` seed 0 / `full` exploring policy: frames 39428 -> 41951, turn 22 -> 25 (same battle 2 / depth 1 / OK / roundLost; the exploring presses land on new phases; a trajectory pin, not a ROM frame; the ROM row is the used print -> "won't go higher" print +38 of the labs above). No other file in the 245 importers of the module or `tests/randomRoundSoak*` moved; `tests/helpers/iu120Rows.ts` has no stat-up cap table (grep empty). No move animation script / `moveAnimSounds.ts` touched (battleSoundTable --check and fam1 not needed).

**Left.** The s4827 residual (ON 213, OFF 18: the SE 90 +7 after the drain heal, `ctl-chain` 15 / 114 -1 .. -4 after the faint). t2x1 items 1 / 2 (the OFF / ON multi-hit loops, s5654 / s7778, 5,000+ of the remaining T2X mass) belong to mho1; items 4 / 5 are untouched.
## sse1 (side lane): Scene OFF stat SE after a hit, and the OFF full-paralysis head measured

Presentation / sound timing only; no rule, damage, RNG or event-order change. Source of the t2x1 item 5 windows: not a secondary effect but two end-of-hit scripts, both after the last hit's MoveEnd rows (`src/engine/battleResolutionPresentation.ts`, `hpMoveEndStatRaise` and the `sgs134RequestSeGate` Speed Boost branch):
- **Speed Boost** (`BattleScript_SpeedBoostActivates`, end of turn after the turn's last hit): ROM Scene OFF, datahpupdate row + 17 = animation start, SE 239 = + 4, print = + 78. hp command tail 16 (`HP_MOVEEND_SPEED_BOOST_TAIL_FRAMES_OFF`), stats-change hold +1, and the `IsBattleSEPlaying` wait behind the hit's SE 13 (73 rows): `sgs134RequestSeGate` fixed rows 55 (`SPEED_BOOST_SE_FIXED_ROWS_OFF`, OFF only; ON still presents 0).
- **Stat berry** (`BattleScript_BerryStatRaiseEnd2`: Pausex20 + `BattleScript_StatUp`): datahpupdate row + 54 = animation start; hp tail 50 (`HP_MOVEEND_BERRY_STAT_RAISE_TAIL_FRAMES_OFF`), stats-change hold +1.
Both apply only in Scene OFF (`HITMARKER_NO_ANIMATIONS`) after a hit; the ON paths are untouched.

**Labs** (`tools/integration/sse1/makeLabs.py`, 24 labs `sse1-{sb-hit,sb-atk,bry-liechi}-{player,opponent}-{on,off}`; `labCompare.sh --scene off --match-damage`, SE mass):

| lab (OFF) | before | after |
|---|---|---|
| sb-hit-opponent / player (Ninjask Tackle first, Chansey's Tackle hits it last) | -7 each | 0 / 0 |
| sb-atk-opponent / player (Quick Attack first, Ninjask's Tackle hits last) | -15 / -16 | +1 / 0 (player: a damage-roll difference, ROM -11 / ENG -10, no seed reproduces it; opponent seed 16) |
| bry-liechi-opponent / player (Liechi Berry holder, Seismic Toss to 1/4) | -31 each | 0 / 0 |
| the same 6 labs in Scene ON (control) | identical before / after | |

**T2X (12 seeds, OFF)**, `rescoreAll.sh` over the main checkout's `t2x1/corpus`: mass 6,197 -> 6,076, exact 362 -> 363 (matched 506 unchanged), stat-change family mass 848 -> 727 (exact 44 -> 45), 0 missing / 0 extra. The stat 239 offsets -54 / -50 / -15 x3 / -13 are gone. **T2 (OFF 24 seeds, ON 25 seeds):** OFF 951 / 182 mass 317 unchanged, ON 4,534 / 1,343 mass 2,180 unchanged (ON measured with the edit and with HEAD's file), 0 / 0.

**Census 0..199** (`lsd194Census.sh` `WORKTREE:` vs `HEAD:`, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 ON and OFF, 0 type-sequence changes; OFF 9 battles carry changed command timing, ON 0.

**Item (b), the OFF full-paralysis head after another action: the ROM agrees with prz2's entry.** Labs `sse1-prz-{opponent,player}-s5-off` (`makePrzLabs.py`: the faster Ninjask's Thunder Wave, then the slower Chansey rolls full paralysis; a seed scan of 1..8 per side, opponent 3 / 5 / 7 and player 2 / 5 roll it): ROM `BattleScript_MoveUsedIsParalyzed+0x3` first glyph row 238, engine 239 (+1, D4 size). With `STRINGID_PKMNISPARALYZED` taken out of `ACTION_TRANSITION_NEXT_PRINTS` the engine's head lands at 223 (-15), so the 10-row transition pause is measured and the entry stays in both scenes (no code change). Pinned by `tests/sse1SceneOffStatSeAfterHit.test.ts`.

**Tests.** `tests/sse1SceneOffStatSeAfterHit.test.ts` (6 stat-gap pins: ROM gap from the last hit's SE 13 to SE 239 + the engine's bar delta, +-1; 2 paralysis-head pins). `tests/randomRoundSoak.test.ts` seed 0 "full": frames 39,428 -> 39,432 (a trajectory pin, not a ROM frame). `tests/lbrd.test.ts` `WIN_TWO_SEED` 0 -> 2 (0's two Scene OFF continuation cases lost, Received "loss" / playOn never stops; a scan of 1..17 found 2, 13, 14, 17 passing all 15). `tests/helpers/iu120Rows.ts` has no Speed Boost / berry row.

**Left.**
1. **LANDED by ofp1.** OFF Speed Boost at the end of a turn whose last action was a full-paralysis head (labs `sse1-prz-*-s5-off`): ROM SE 239 / print 358 / 432 (player) and 354 / 428 (opponent), engine -7 / -8, a separate term (the head's tail before the end-of-turn script).
2. T2X OFF stat windows still off: -45, -37 (and a -14 / -12 / -9 pair), not Speed Boost / berry hits; and the 563 outlier. Not diagnosed.
3. **LANDED by ofp1; red rows fixed forward by spl2.** Scene OFF player-side Splash (`BattleScript_...ButItFailed` path) print about -39 in the ROM labs (found while building these labs; the first lab design used Splash and was moved to Tackle).
2. **PARTLY LANDED by oxr1 (stat berry after a print-ended hit / after Speed Boost's print, hit -> Overheat self drop; the DIG second-turn and -14 / -12 / -9 windows stay, see "oxr1")** T2X OFF stat windows still off: -45, -37 (and a -14 / -12 / -9 pair), not Speed Boost / berry hits; and the 563 outlier. Not diagnosed.
3. **LANDED by ofp1.** Scene OFF player-side Splash (`BattleScript_...ButItFailed` path) print about -39 in the ROM labs (found while building these labs; the first lab design used Splash and was moved to Tackle).
4. **[PARTLY LANDED by ark1: the ON Speed Boost chain after a hit and the stat berry after its print, lab `ark1-sbhit2-on`; see "ark1"]** ON Speed Boost / berry rows (sse1 ON labs mass 49 / 51 / 91 / 97) are untouched; the ON Tackle body adapter gap shows as `missing` rows there.


## fix1 (ts lane, main tree): the two red tests of the 2026-11-26 folds

No `src/` change (tests and one fixture only), so labs / T2 / T2X / census are unchanged by construction (engine `6495796d3`).

**1. `tests/ais2AiSwitchFrames.test.ts` seed 2741, both scenes: prz2's term is right; the fixture's engine-frame window moved.** Bisect: the `STRINGID_PKMNISPARALYZED` entry in `ACTION_TRANSITION_NEXT_PRINTS` alone moves the window (removing just that entry puts OFF at shift 0 and ON at -2; the other prz2 terms are the ON -2). Scanning the engine frames (`.integration/evidence/fix1/ais2scan.mjs`, replay `--render` over lo - 60 .. hi + 60 against the fixture md5s) finds **288 / 288 (OFF) and 251 / 251 (ON) md5s identical at shift +20 / +18**: the withdraw, ball effect, tray and send-in frames are unchanged; only where they start moved. Cause: seed 2741's turn 2 holds a paralysed second mover's head ("is paralyzed! It can't move!") after another action, and the head now takes the transition pause (+20 OFF; ON +20 - 2 for the 64 + 1 head hold). ROM check (`2741-{off,on}.drive.json` anchors = ROM menu-open frames vs the engine's `decisions`, prz2's t2-base / t2-after engine runs): the ROM's turn 2 (menu k = 2 -> 3) is **545 frames OFF / 812 ON**; the engine was **-15 / -20** before prz2 and is **+5 / -2** after; every other turn's difference is unchanged by prz2. So the rule stays (prz1's labs, sse1 item (b) and this real-play turn agree); the fixture's `lo` / `hi` are engine frames and its `romFrameOffset` the engine / ROM drift, re-pinned as earlier folds did (hcr2c, tnl1, pso1, mlb1): OFF 2791:3078 -> 2811:3098 (offset -6 -> -26), ON 3883:4133 -> 3901:4151 (-2 -> -20). The fixture note names it.

**2. `tests/lbrd.test.ts` (2 Scene OFF continuation cases).** `WIN_TWO_SEED` 2 -> **13**: on the merged tree seed 2's continuation never stops (`playOn: the stop condition was not reached`; the replay case Received `"loss"`). A scan of 0..17 in the WIN_TWO role (scratch copies, `.integration/evidence/fix1/lbrdscan.log`): 4, 13, 14, 17 pass all 15 cases (0 and 2 fail those two, 16 fails 4, 10 fails 6, the rest 10); 13 also passed sse1's scan. RETIRE_SEED 0 and WIN_THEN_LOSE_SEED 2 still pass. Trajectory pins, not ROM frames: the cause is the stacked timing folds (prz2, sse1, mho1, lsd2) shifting the soak player's presses.

**3. Sweep of files outside `test:gate`.** The only `src/` files changed tonight (`9d4c836d1..6495796d3`) are `battleResolutionPresentation.ts` and `moveAnimSounds.ts`. Every test importing them or a module that imports them, not in the gate (532 files), plus every test that runs the replay / soak / lab tools or reads a ROM-frame fixture, or has a sound / timing / transition / tick name (64 more): all pass (2 workers, batches of 110 files: 1,102 + 1,418 + 1,795 + 609 + 2,103 tests; 0 failures). The ais2 miss was this class: it launches `soundCensusRomReplay.ts` as a script, so no import ties it to the modules.

**Left:** the +5 / -2 residual of seed 2741's turn 2 (ROM 545 / 812) and the other turns' D4-sized differences are untouched.

## sac1 (integration lane, Scene ON first, OFF checked): t2x1 Next item 4 PARTIALLY LANDED: the pre-move InLove / Confused heads, not per-move constants

Base `3eadaab7d` (engine `db72320bd` + lsd2); four production commits `033172cdb`, `e936cc795`, `4eb3733c6`, `81188ce07` (all `src/engine/battleResolutionPresentation.ts`) plus the test re-pin `df70726b5` (`tests/sa125StatusAnimationCommand.test.ts`, `tests/sag130StatusSeGate.test.ts`) and the labs (`tools/integration/sac1/makeLabs.py`, `tools/battle-lab/sac1-*.json`). Evidence (git-ignored): `.integration/evidence/sac1/`. Presentation / sound timing only, Scene ON only (census OFF: 0 commands changed).

**Cause (shared, script-level).** The Facade / Seismic Toss / Rain Dance / Attract / Confuse Ray windows of s5321 are the rows behind a pre-move head script (`BattleScript_MoveUsedIsInLove`, `...InLoveCantAttack`, `...IsConfused`, `...ConfusedNoMore`), not the move bodies: the head waits for the effect script's instructions up to `attackcanceler` (`u`: 2 EffectLevelDamage / RainDance, 3 EffectHit, 5 EffectFacade / FlinchHit) before the print. Four rows were missing:

| # | change | ROM evidence | before -> after |
|---|---|---|---|
| 1 | the InLove head waits `u - 2` like the Confused / ConfusedNoMore heads (`usedMovePrintLeadU`) | `sac1-inlove-facade-on`: head print + SE 212 -3 | exact |
| 2 | InLove CantAttack print waits 3 more rows after the INFATUATION animation (`PRE_MOVE_IN_LOVE_TO_CANT_ATTACK_PRINT_ROWS = 3`) | `sac1-inlove-{facade,tackle}-on`: print 100 rows after the animation start, engine 97 | -3 -> exact |
| 3 | a non-hurting Confused head followed by the InLove head holds 5 rows (`PRE_MOVE_CONFUSION_TO_IN_LOVE_HEAD_PRINT_ROWS = 5`) | `sac1-confinlove-seismic-on`: head print -5 -> 0 and every row after | exact |
| 4 | ConfusedNoMore followed by the InLove head starts 4 rows later (`CONFUSED_NO_MORE_TO_IN_LOVE_HEAD_PRINT_ROWS = 4`) | T2X s5321 d11 ROM probe: head print 116 / SE 212 at 220 | exact (the lab `sac1-nomorelove-seismic-on` diverges on RNG before the chain: a record only) |

**Labs** (labCompare, ON): `sac1-inlove-facade-on` SUMMARY exact / offset / mass 4 / 21 / 54 -> 17 / 8 / 12 (PRINTS mass 120 -> 83); `sac1-inlove-tackle-on` PRINTS mass 162 -> 153; `sac1-confinlove-seismic-on` 19 / 29 / 63 -> 31 / 21 / 23. The asleep labs and `sac1-confinlove-tackle-on` diverge on damage (engine and ROM RNG), so they are not timing evidence.

**T2 / T2X ON (`rescoreAll.sh`; 0 missing / 0 extra).**

| corpus | base exact / offset / mass | after |
|---|---|---|
| T2X (12 seeds) | 1,766 / 925 / 4,569 | 1,914 / 777 / 3,835 (step by step 4,569 -> 4,376 -> 4,124 -> 3,924 -> 3,835) |
| T2 | 4,534 / 1,343 / 2,180 | 4,541 / 1,336 / 2,116 (never worse at any step) |

OFF scoreboards were not re-run: the census shows 0 OFF commands changed. OFF logical parity (`labCompare.sh --scene off`): the InLove head print is exact; the OFF CantAttack print is -1 on the first comparable turn (not touched).

**Census 0..199** (`lsd194Census.sh`, `rst197CensusDelta.py --digest`): ON eventsDigest identical 200 / 200, 13 battles' command timings changed; OFF identical 200 / 200, 0 changed.

**Pins moved (named).** `tests/sa125StatusAnimationCommand.test.ts` and `tests/sag130StatusSeGate.test.ts` (`cfa1PreMoveConfusionRows`: the INFATUATION / `STRINGID_PKMNINLOVE` command length may carry 3 (CantAttack, ROM labs above) as well as 4 (USEDMOVE) extra rows over gate + 97). The 277 importers of the module, `tests/randomRoundSoak*` and `tests/lbrd.test.ts` pass otherwise, except `tests/ais2AiSwitchFrames.test.ts` seed 2741 (both scenes), which fails identically at base `3eadaab7d` without these changes (pre-existing). `iu120Rows.ts` / `tests/animation/live*` untouched (no timing table changed); no move animation script or `moveAnimSounds.ts` touched. Typecheck, `test:gate` (361 files / 2,851 tests) and `build` green.

**Left (genuine per-move or other-owner constants, not touched).** Held-item heal animation (`gen:152`) +3 after Confuse Ray / Attract (s5321 d1 / d6 / d26; ROM s5321 d6 SE 152 at 844, engine 848; `EffectConfuse+0x36` 822 -> `ItemHealHP_End2` 834) and +6 s3686 d5; Dragon Breath status animation +4 (s3686 d18); Taunt -> `gen:219` -19 (s6687 d7); Mirror Coat -7 (s4774 d4 / d12, general animation after the hit, SE 13); Poison Fang +7 / Crush Claw -7 (s6687 d10); `gen:148` -9 (s6687 d12); s5321 d28 bgm -13; s4037 stat 239 -8 .. -15; s4827 `gen:180` +5; s520 Overheat -3 / Shadow Ball -3; s5654 Spike Cannon (multi-hit, mho1). Candidate: `turnOpensWithAsleepPrint` (gsp3) is not `u`-aware (asleep head -4 .. -6 in the sac1-asleep labs, unconfirmed because those labs diverge on damage). **LANDED by sac2 (a)**; the held-item heal +3 / +4 after Confuse Ray / Attract and the +6 s3686 d5 **LANDED by sac2 (b)**.
## ofp1 (side lane): Scene OFF player-side Splash print (-39) and Speed Boost after a print-ended action

Presentation / sound timing only; no rule, damage, RNG or event-order change. Engine base: master db72320bd + fold-20261126b. Labs: `tools/integration/ofp1/makeLabs.py` (`ofp1-<case>-{player,opponent}-{on,off}`: one side uses the status move, the other Tackle) and `makeSbLabs.py` (`ofp1-sb-{splash,harden,butfail}-{player,opponent}-off`: a Speed Boost Ninjask's Tackle first, then a Chansey's non-damaging move); `labCompare.sh --scene off --match-damage`.

**(a) The rule Splash exposes: a kernel receipt between the attack receipt and the print.** `BattleScript_EffectSplash` is `attackanimation; waitanimation; incrementgamestat GAME_STAT_USED_SPLASH; printstring BUTNOTHINGHAPPENED` (`battle_scripts_1.s:1172-1181`); Scene OFF's `Cmd_attackanimation` substitutes `BattleScript_Pausex20` (32-row pause). The engine's `sceneOffNoHitPauseFrames` (the move-animation command that presents that pause, off108) walks the kernel events after the attack receipt and gives up at any receipt it does not know; the player's `incrementgamestat` emits a `game-stat-increment` receipt (the foe's does not: GAME_STAT only counts the player), so the player-side body command was dropped and the "But nothing happened!" print followed the used print directly (ROM used print -> print 58 rows, engine 19: -39 on every later row). Fix: `game-stat-increment` is skipped like `set-battler-pp-data` (its execution row still counts). No other script has an `incrementgamestat` after an `attackanimation` (grep: Struggle's is on the hit path).

| lab (Scene OFF, `--match-damage`) | before | after |
|---|---|---|
| ofp1-splash-player-off (player Splash after the foe's Tackle) | PRINTS mass 39 (second print -39) | PRINTS mass 0 |
| ofp1-splash-opponent-off | PRINTS mass 6 | unchanged by construction (no receipt) |
| control, player side, same path: teleport / protect / rest / encore / disable / transform | PRINTS mass 0 / 0 / 0 / 0 / 3 / 5 (D4 size) | not touched |

So the -39 is Splash-only; the other status-only moves (a failed Teleport / Encore / Disable, Protect, Rest, Transform) are within D4 noise. Splash is in Factory play only through Metronome (the same script). ON: not touched (`SCENE_OFF_ATTACK_PAUSE` exists only in Scene OFF); `ofp1-splash-*-on` labs exist for the next ON adapter step.

**(b) Speed Boost after a print-ended action, Scene OFF.** The term is not specific to the paralysis head: the same early start shows after Splash / Harden / "But it failed" (labs `ofp1-sb-*`, -9 each side). ROM (`BattleScript_SpeedBoostActivates` after the last action's `MoveEnd+0x0`): animation start = MoveEnd row + the kernel's executions from that MoveEnd receipt to the STATS_CHANGE `playanimation` + 6 (9 rows for 3 executions after a one-receipt MoveEnd, 10 for 4 after the head's two); the engine started the stats-change command straight after the MoveEnd sprite-visibility rows. New `insertSpeedBoostAfterPrintPause` (Scene OFF only, a MoveEnd chain that follows a MESSAGE receipt, not sse1's `datahpupdate` path) inserts a draw-nothing `move-animation` hold of `execDelta + 7 - presentedSpriteRows` before the stats-change command. The constant is 7, not the 6 that fits the head labs exactly (+0 / +0, print labs -2): 7 splits it +1 / -1.

| lab (Scene OFF) | SE 239 before | after |
|---|---|---|
| sse1-prz-player-s5-off / opponent | -7 / -8 | +1 / +1 (mass 7 -> 1; at 6 rows 0 / 0) |
| ofp1-sb-splash / harden / butfail, player and opponent | -9 each (SUMMARY mass 9) | -1 each (mass 1) |
| sse1-sb-hit-player / sb-atk-opponent / bry-liechi-player (the hit path, control) | 0 / +1 / 0 | 0 / +1 / 0 |

**Acceptance.** T2 / T2X (`rescoreAll.sh`, base = HEAD~2 `battleResolutionPresentation.ts`, evidence `.integration/evidence/ofp1/{t2,t2x}-{base,after}-{on,off}`), mass / exact, 0 missing / 0 extra everywhere:

| corpus | base | after |
|---|---|---|
| T2 OFF (24 seeds) | 951 exact / 182 offset, mass 317 | identical |
| T2X OFF (12 seeds) | 365 / 141, mass 5,948 (stat-change SE mass 727) | 365 / 141, mass **5,922** (stat-change 696; p10 of the stat-change offsets -8 -> -1) |
| T2 ON | (sse1: 4,534 / 1,343, mass 2,180) | identical |
| T2X ON | 1,766 / 925, mass 4,569 | identical |

**Census 0..199** (`lsd194Census.sh` HEAD vs HEAD~2 per scene, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 in both scenes. ON byte-identical shards, 0 type-sequence changes. OFF: 3 battles (seeds 9, 82, 157; Speed Boost after a Quick Attack / Feather Dance / Sand-Attack / Screech / Mega Kick / Water Pulse / Harden / Amnesia print) gain the new `move-animation` pause command before the stats-change (a presentation command, no event change); the other 197 are identical. `tree/` copies deleted.

**Tests.** `tests/sse1SceneOffStatSeAfterHit.test.ts` +4 pins (Splash used print -> "But nothing happened!" ROM 58 player / 62 opponent, +-1; Speed Boost SE 239 at ROM rows 358 / 354, +-2). Pins moved: `tests/randomRoundSoak.test.ts` seed 0 "full" frames 41,955 -> 41,841 (a trajectory pin, not a ROM frame; turn 25 / battle 2 / OK / roundLost unchanged); `tests/lbrd.test.ts` `WIN_TWO_SEED` 2 -> 13 (2's two Scene OFF continuation cases lost, Received "loss"; 13 is one of sse1's 2 / 13 / 14 / 17 passers and passes all 15). Other soak files, the presentation / sgs134 / sc106 / off148 / msg175 / lsd194 tests, the Encore / Protect receipts pass. `tests/helpers/iu120Rows.ts` has no Splash / Speed Boost row (grep empty); no move animation script / `moveAnimSounds.ts` touched (battleSoundTable --check, fam1 not needed).

**Left.** (1) The ON Splash body has no live adapter (ON labs `ofp1-splash-*-on` ready; ON T2 unaffected). (2) The +-1 / -1 residual of Speed Boost after a print is the head's print-end offset (+1 first glyph) vs the plain print's (the two groups differ by 2 rows in the ROM's MoveEnd -> print-end relation); not split further. (3) Speed Boost after a print-ended action with an intervening `hp`-less hit-all or berry script, and the Scene OFF stat berry after a non-hit (`BattleScript_BerryStatRaiseEnd2`), are unmeasured. (4) T2X OFF stat windows -45 / -37 and the 563 outlier (sse1 left 2) are untouched.

## sac2 (ts lane, main tree, Scene ON first, OFF unchanged by construction): the asleep head is `u`-aware; the held-item heal after Confuse Ray / a cure berry

Engine base master 6f3bb745e; commits `5556d7652` (a), `06236308f` + `d41b0c46d` (b). Presentation / sound timing only (no rule / damage / RNG / event-order change; census eventsDigest identical).

**(a) LANDED by sac2: `turnOpensWithAsleepPrintHold`.** `turnOpensWithAsleepPrint` (gsp3) held the asleep head a flat amount; the Confused / InLove heads (sac1) are `u - 2` rows. In Scene ON the head now waits `u - USED_MOVE_LEAD_MIN_U` (u = the print's `instructionExecution`; Scene OFF keeps `u - 1`). Damage-free ROM labs `sac2-asleep-<move>-on` (tools/integration/sac2/makeLabs.py: Snorlax Spores the faster Jolteon, which then uses Rain Dance u 2 / Double Team u 3 / Swords Dance u 4 / Growl / Harden u 4): the head's SE 197 and the rows after it were u - 2 early (u = 2 exact, 3 -1, 4 -2); now exact (SE) and -1 (the later prints, was -(u - 1); the head print itself stays -2 at u 2, the gsp3 print-vs-animation spacing, not touched). Pins: `tests/sac2AsleepHeadSe.test.ts` (first SE 197 after frame 1000 at ROM 1568 / 1569 / 1570).

**(b) LANDED by sac2: the item chain after a Confuse Ray print.** Labs `sac2-heal-{confuseray,attract,taunt,swordsdance}-foe-on` (Seismic Toss first, then the foe's move, Leftovers on the foe) and `sac2-berry-{persim,lum}-confuseray-foe-on` (the player's cure berry).
- Two terms, both source-named. (1) `heldItemEffectAfterPrintLead` counted `BattleScript_EffectConfuse`'s 3 rows between the confusion print's wait and MoveEnd (`+0x36 / +0x37 / +0x3a`) although mtl1's `confuseResultMessageTailRows` already spends them in the print command: they are subtracted once (Leftovers SE 152 / 228 / 102 and the item print +4 -> +1, the +1 is the confusion head's own offset; lab `sac2-heal-confuseray-foe-on` mass 26 -> 11). (2) A cure berry's `BattleScript_BerryCure{Confusion,ChosenStatus}Ret` reaches its `playanimation` row at MoveEnd + 5 (ROM s3686 4692 -> 4697, lab 903 -> 908; Leftovers' `ItemHealHP_End2` / `_Ret` is MoveEnd + 11): the chain is `HELD_ITEM_EFFECT_BERRY_CURE_AFTER_PRINT_EARLY_ROWS` = 6 earlier, and as a continuation (not a restart) it now takes the print-aware lead too (labs persim +6 -> +1, mass 36 -> 11; lum +7 -> +2, 41 -> 16, the status command's extra row is left).
- Swords Dance / Taunt / Attract heal labs and `hie5-{yawn,swordsdance}` stay exact (the Attract lab never had the +3; the T2X +3 was the same Confuse Ray term, s5321 d26). Rest + Chesto (`BerryCureSlpRet`) is a different shape and is excluded by label (the first, unrestricted version moved T2 s319 / s5063 / s6079 / s8612 -5 and was dropped).
- T2X s5321 d6 +4 -> +1, d26 +3 -> 0, s3686 d5 +6 -> ~+1. Pins: `tests/sac2AsleepHeadSe.test.ts` (SE 176 -> SE 152 rows 209 / 203 / 204 on the ROM labs).

**Numbers (Scene ON; OFF is byte-identical).** T2 (`.integration/evidence/t2n`) exact / offset / mass: 4,541 / 1,336 / 2,116 -> 4,589 / 1,288 / 1,965 (a) -> unchanged by (b); 0 missing / 0 extra. T2X (`t2x1/corpus`): 1,914 / 777 / 3,835 -> 1,927 / 764 / 3,780 (a) -> 1,932 / 759 / 3,725 (b); 0 / 0. Census seeds 0..199: ON eventsDigest identical 200/200 (17 battles change timing only), OFF identical 200/200 and byte-identical shards 2/2; `tree/` deleted. Tests: every importer / held-item file (64 files, 2,080 tests), `randomRoundSoak*` + `lbrd` (135), no pin moved. `tests/helpers/iu120Rows.ts` and `moveAnimSounds.ts` untouched (no table touched; battleSoundTable --check / fam1 not needed).

**(c) NOT landed (no source-named term).** Taunt -19 (s6687 d7): the ROM / engine chain inside the window agrees (taunt print -> weather print 76 / 75, weather print -> SE 219 89 / 88), so the -19 is the window's head (the `SE 5` row before the taunt print), not the Taunt script; the heal-after-Taunt lab is exact. Mirror Coat -5 / -6 (s4774 d4 / d12, the Leftovers chain after the counter hit): ROM `MoveEnd+0x0` 4295 -> `ItemHealHP_Ret+0x7` 4300 (MoveEnd + 5, like the berry), engine hp-preceded lead 9; it needs a Mirror Coat ROM lab with a special first hit (damage-matched), not built.

**Left.** (1) Mirror Coat above (T2X s4774 d4 -5 / d12 -6, and the same MoveEnd + 5 row for an hp-preceded Leftovers after a counter). (2) Taunt -19 is a window-head offset (`SE 5` row), unlocated. (3) Lum's chain is +1 beyond the head (HELD_ITEM_EFFECT_AFTER_STATUS_EXTRA_FRAMES with a berry). (4) Remaining T2X gen:152 outliers: s520 +8, s5321 d? +13 / -4, s5654 +38 (Spike Cannon, mho1), s4037 -4, s3686 d18 Dragon Breath +4. (5) The asleep labs' later turns still diverge on the following sleep / damage RNG (unscored).

## mhc1 (side lane, Scene ON first, OFF checked): t2x1 Next item 2 LANDED: the Shell Bell heal chain between two hits of a multi-hit loop

Presentation / sound timing only; no rule, damage, RNG or event-order change (census 0..199, both scenes: eventsDigest + error identical 200/200; 2 battles per scene change commands). Source: `src/engine/battleResolutionPresentation.ts` (`multiHitLoopNestedItemHeal`, `hitAllLoopEmptyBoxTiming`, `multiHitLoopContinues`, `multiHitLoopHitLead`).

**Labs.** `tools/integration/mhc1/makeLabs.py` writes 32 labs `tools/battle-lab/mhc1-sc-{player,opponent}-s{1..8}-{on,off}.json`: Omastar (139) holding Shell Bell (219) with Spike Cannon (131) vs a faster Ninjask (302) with Tackle, so the user is hurt first and Shell Bell heals after each hit; seeds 1..8, both sides. `labCompare.sh --match-damage --max-seed 255` finds the seed that gives a 2-hit loop (s1 ON: ENGINE_RNG_SEED 41). Ninjask's Tackle has no live ON body adapter (a constant -20 on every row of every lab, not this step's term), so read the labs as steps between rows.

**ROM rows (lab s1 ON, = T2X s5654 d23).** Hit 1: SE 13 at 385, the loop's `printstring STRINGID_EMPTYSTRING3; waitmessage 1` (`BattleScript_DoMultiHit+0x2b`, exec 437) goes straight to the nested `BattleScript_ItemHealHP_Ret` (+0x7 playanimation, exec 445; the controller starts the animation 13 rows later), SE 152 x3 / 228 / 102 at 466 .. 634 (+8 after the anim start), the heal print 672, then the next hit's SE 160 at 828 (chain's healthbarupdate row 783 -> `DoMultiHit` attackanimation row 802, anim start 804), hit 2's SE 13 at 890, chain 2 at 971.. (print 1177), the last print 1302.
**Cause.** (1) The loop box before the nested chain got the 24-row text default (the continuation / PrintStrings detection stops at the nested script's label), so the whole chain landed +26 (hit 1) / +19 (hit 2) late. (2) After the chain `multiHitLoopHitLead` returned 0 (its previous message was not the loop's own EMPTYSTRING3), so each later hit's move-animation SEs were -9 early.
**Change.** (1) The box lasts (animation row - print row + 1 - visibility receipts + 4) rows: the ROM goes from the print row to the playanimation row with no intervening wait (hie1's 0 rows), the engine's HELD_ITEM_EFFECT command leads its animation by 9 (`MULTI_HIT_LOOP_ITEM_HEAL_START_ROWS = 4`); Scene ON only. `multiHitLoopContinues` skips the nested `BattleScript_ItemHealHP_Ret` events. (2) After a nested chain the next hit's lead counts from the chain's last receipt (`MULTI_HIT_LOOP_NESTED_LEAD_ROWS = 5` more than the plain loop's `exec - (box + 1) - trim`).

**Labs before -> after (ON, step to the previous anchor).** s1: heal SEs +26 -> +1 (-20 vs the lab's constant -20/-21), hit 2's SEs -9 -> 0, chain 2 +19 -> +2, last print -11 / -11. s5 (3 hits) and opponent-side s1 / s4: every chain +-1 and every hit step 0, chain 2 +2. (s3 / s5 hit counts diverge from the ROM's past the first two hits: not evidence.) OFF lab s1: summary mass 104 -> 60 (see Left).

**T2 / T2X (rescoreAll.sh + soundScoreboard.py, 0 missing / 0 extra).**
| | before | after |
|---|---|---|
| T2 ON (25 seeds) | 4,534 / 1,343, mass 2,180 | unchanged |
| T2 OFF (24 seeds) | 951 / 182, mass 317 | unchanged |
| T2X ON (12 seeds) | 1,766 / 925, mass 4,569 | **1,771 / 920, mass 2,707** (s5654 2,002 -> 140) |
| T2X OFF (12 seeds) | 373 / 133, mass 867 | 373 / 133, **mass 631** (s5654 424 -> 188) |

**Tests.** All 202 files that mention multi-hit / Shell Bell / held-item-heal (`hie*`, `shellBell*`, `sbr1`, `opr1`, `fpr1`, `hih1`, `battleScriptMultiHitFamily`, ...), `battleResolutionPresentation`, `lbrd`, `randomRoundSoak*` and `bbk1` pass; **no pin moved**. `tests/helpers/iu120Rows.ts` has no multi-hit / item-heal table; no move animation script / `moveAnimSounds.ts` touched.

**Left.** (1) OFF: s5654 188 and lab s1 OFF mass 60: the OFF chain has no HELD_ITEM_EFFECT animation event (box, two visibility receipts, then the `ItemHealHP_Ret` message), so the ON box helper does not apply; the heal print is +18 late (hit 1) and -14 / -32 early on hit 2 and the last print +46 / Speed Boost +42, which come from `heldItemEffectOffHoldFrames` (executions + lead) and mho1's restart, not fitted. (2) The ON residual is the Tackle adapter (-20 per lab) and chain 2's +2. (3) Pin Missile (trim 7) and a user at +-0 hp (no heal) were not labbed.
## t2y1 (integration lane, measurement only): second held-out corpus T2Y, 12 fresh seeds per scene, current engine scored; nothing landed

Base `6e6280e91` (the merged master tip: engine with mho1 / lsd2 / sse1 / prz2; sac1 and ofp1 are unmerged and not in it). **No `src/` or `tests/` change** (`git diff -- src tests` empty; no test:gate / build needed). Evidence (git-ignored): `.integration/evidence/t2y1/` (`corpus/` the ROM captures with `on.seeds` / `off.seeds`, `t2y/` `t2x/` `t2/` the three rescores, `{t2y,t2x,t2}-scoreboard.{txt,json}`, `an/` `anx/` `ant/` the t2k4 chains, `classes.txt` `detail-*` `permove-*` `repeats-*` `bigwin.txt` `big3.txt` for T2Y, `x/` and `t2c/` the same tools for T2X and T2, `an/p/{on,off}/SEED-dN.cmp.txt` the probes). Tools: `tools/integration/t2y1/` (`drawSeeds.py`, `candidates.txt`, `runq.sh`, `on.seeds`, `off.seeds`, `d4share.py`).

**Method.** Draw: `random.Random(20261127)` over 1..9999, skipping the T2 seeds, the T2X seeds, Brain seeds (`seed % 49` in {26, 33}) and duplicates (`drawSeeds.py 60` -> `candidates.txt`, draw order). Capture exactly as T2 / T2X: `runq.sh` runs the `romDriveSeed.sh` chain per seed (kept only if stop = outcome, all states matched, no divergence, frozen timeline = drive) and then the `aud248RunSeed.sh` sound pass. All 12 first candidates aligned in both scenes (no stall, no reject): `605 9709 4287 4954 8865 2411 2736 4650 6449 3887 4392 1418` (candidate 13, 2650, was captured by a racing runner and dropped from the lists). Score: `rescoreAll.sh` on T2Y, T2X and T2 with the same engine, then `soundScoreboard.py`.

**(1) Totals, three corpora, same engine (exact / offset / missing / extra / mass).**

| corpus | scene | exact | offset | missing | extra | mass | matched rows | mass / matched |
|---|---|---|---|---|---|---|---|---|
| T2 (25 / 24 seeds) | ON | 4,534 | 1,343 | 0 | 0 | 2,180 | 5,877 | 0.37 |
| T2 | OFF | 951 | 182 | 0 | 0 | 317 | 1,133 | 0.28 |
| T2X (12) | ON | 1,766 | 925 | 0 | 0 | 4,569 | 2,691 | 1.70 |
| T2X | OFF | 373 | 133 | 0 | 0 | 893 | 506 | 1.76 |
| T2Y (12) | ON | 1,861 | 713 | 0 | 0 | 2,576 | 2,574 | 1.00 |
| T2Y | OFF | 381 | 81 | 0 | 0 | 278 | 462 | 0.60 |

T2X was 6,308 (ON) / 6,197 (OFF) at t2x1; mho1 (OFF multi-hit), lsd2 and sse1 took it to 4,569 / 893. Does T2X look like T2? On event parity yes (no missing / extra anywhere in 3 corpora). On timing, not yet: T2X is 4.6x T2's mass per row (ON) and 6x (OFF), and T2Y sits between (2.7x ON, 2.1x OFF). T2X's largest single term is s5654's Spike Cannon item-heal chain (about 1,696 ON mass, the carried t2x1 item 2), so the held-out gap is real but narrower than t2x1 showed.

**D4 share (|step| <= 2, the VBlank-phase size).**

| corpus | scene | D4 share | D4 mass |
|---|---|---|---|
| T2 | ON | 77% | 1,683 |
| T2 | OFF | 61% | 193 |
| T2X | ON | 22% | 1,010 |
| T2X | OFF | 15% | 134 |
| T2Y | ON | 25% | 653 |
| T2Y | OFF | 31% | 86 |

T2 is a D4 corpus (its non-D4 classes were burned down by the fix lanes); both held-out corpora are 69-85% non-D4. D4 cannot be the next lever on held-out seeds.

**(2) Class table (t2k10 classes; mass / windows / clean-start mass).**

| class | T2Y ON | win | T2Y OFF | win | T2X ON | win | T2X OFF | win | T2 ON | T2 OFF |
|---|---|---|---|---|---|---|---|---|---|---|
| 07a move body first row (per-move constant) | 819 | 83 | 0 | 0 | 2,732 | 135 | 0 | 0 | 898 | 0 |
| 05 end-of-turn tick / status animation | 777 | 31 | 0 | 0 | 282 | 14 | 0 | 0 | 188 | 0 |
| 02 held-item / berry chain | 535 | 30 | 0 | 0 | 460 | 20 | 0 | 0 | 345 | 0 |
| 03 hit SE 12 / 13 / 14 | 166 | 30 | 35 | 12 | 211 | 60 | 449 | 42 | 271 | 152 |
| 01b send-in / recall / party summary | 137 | 21 | 68 | 16 | 111 | 23 | 72 | 14 | 99 | 86 |
| 01a faint chain | 60 | 6 | 65 | 9 | 20 | 5 | 35 | 6 | 46 | 38 |
| 08 stat SE 239 / 245 | 42 | 18 | 96 | 6 | 169 | 24 | 219 | 20 | 42 | 35 |
| 06 two-turn charge | 16 | 2 | 0 | 0 | 42 | 9 | 0 | 0 | 99 | 0 |
| 09 SE 90 / hp command | 15 | 3 | 12 | 1 | 66 | 9 | 100 | 2 | 15 | 4 |
| 07b status-application body | 3 | 2 | 0 | 0 | 460 | 17 | 0 | 0 | 102 | 0 |
| 04 Focus Punch | 4 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 73 | 0 |
| 10 other bgm | 2 | 3 | 2 | 2 | 16 | 2 | 18 | 3 | 2 | 2 |
| TOTAL | 2,576 | | 278 | | 4,569 | | 893 | | 2,180 | 317 |

What is new relative to T2: class 05 is 777 on T2Y against 188 on T2 (4x, and 40% of T2Y ON's non-D4 mass); class 02 is 535 against 345; class 07a's T2Y share is T2's, but T2X is 3x (per-move constants not seen in T2). Class 03 / 08 OFF carry the remaining OFF mass (T2Y 35 + 96, T2X 449 + 219).

**|step| >= 3 windows by cause (T2Y, `bigwin.txt` / `big3.txt`; engine - ROM, negative = engine early).**

ON (`bigwin.txt`, windows worth > 25 mass):
- PSN / burn end-of-turn tick `gen:148` starts -8 .. -11, 6 rows each, after an item-heal hp chain (`gen:102`), a Wrap tick (`gen:165`) or a faint: s2736 d14 / d15 / d16 (84 / 66 / 54), s3887 d90 / d92 / d93 (24 / 54 / 54), s4287 d10 / d11 (108 / 54). About 618 mass in 18 windows.
- Held-item `gen:152` (SE 152 trio) +5 .. +14, 5 rows each: s3887 d40-42, d82-90, s9709 d10 (+14, 65), d12 (+4 behind a `ctl-chain:90` +12), d11, d13. About 535 mass.
- Wrap / turn-trap tick `gen:155` -9 .. -13 after a multi-hit end: s2411 d0 / d1 / d2 / d3 (33 and 39 mass in d0 and d1), about 120.
- Per-move body constants: ICE_BALL -9 at segment start (s8865 d2 / d4 / d6 / d7, 135), FRUSTRATION -7 (s4287 d10, 135), WATER_GUN +18 (s2736 d1, 72), SLASH -7 (s4954 d0, 30), ICE_BEAM -3 (36), plus the T2X per-move constants in `x/permove-on.txt` (s5321 Confuse Ray -3, Seismic Toss / Rain Dance -5, Sing -3, Attract -3 / -7, Facade -3, Drill Peck -4; s3686 Protect -5, Hydro Pump -7; s6687 Taunt `gen:219` -19; s4774 Mirror Coat -7).
- `ctl-chain:114@party-summary` -16 after a faint (s3887 d96, 51), `cry@faint` -11 / +7 (s4392 d8, 30, both scenes), s9709 d12 `ctl-chain:90@sprite-visibility` +12 (both scenes).

OFF (all small, 278 total): stat 239 after a hit -45 (s4392 d10, s1418 d1; T2X s4037 d6 -45, d33 -38, s7289 d6 -50), `cry@faint` -11 / +7 (30), `ctl-chain:90` +12, party summary -6 after a party send-out (s4392 d9, s6449 d1; both scenes).

**(3) Missing / extra.** None in T2Y, T2X or T2 (ON and OFF).

**Probes (ROM `script` rows vs engine cmdtrace, `tools/integration/t2k4/probe.sh`; frames from the segment's commit).**
- s4287 d11 (ON, class 05): ROM `ItemHealHP_Ret+0x1a` 846, `MoveEnd+0x6` 847, `PoisonTurnDmg+0x0` 853, `DoStatusTurnDmg` 948, SE 148 at 949. Engine: the item-heal print at 846 and SE 148 at 940 (-9). The engine's end-turn chain adds `END_TURN_PRINT_AFTER_PRINT_ROWS` only after a print; here the previous event is an item-heal hp, so that is the suspected missing term (not yet measured).
- s3887 d86 (ON, class 02): ROM item command 881, `ItemHealHP_Ret+0x0` 889, SE 152 at 898; engine SE 152 at 904 (+6).
- s2411 d1 (ON, class 05 `gen:155`): ROM `MultiHitEnd+0x0` 611, `WrapTurnDmg+0x0` 624, SE 155 at 628; the engine's turn-trap command starts at 612 and SE 155 at 615 (-13). After Rollout (s2736) the engine is within +1, so the lead is specific to the post-multi-hit path.
- s8865 d2 (ON, ICE_BALL, move 301): the engine's move-animation command is at 26 where the ROM's `EffectRollout+0x2 ex0` is at 35; SE 137 at 45 against 54 and SE 198 at 75 against 84 (-9 constant, every ICE_BALL segment start).
- s1418 d1 (OFF, class 08): ROM `HitFromAtkAnimation+0xf ex0` 326 (hit ends), `MoveEnd+0x0` 392, `BerryStatRaiseEnd2+0x0` 401, `BerryStatRaiseDoStatUp+0x0` 436, `StatUp+0x0` 438, SE 239 at 443; engine `stat` command 391, `stats-change` 393, SE 239 at 397 (-46). This is the berry-triggered `BerryStatRaiseEnd2` path (a stat berry after a hit); sse1's stat tails covered Speed Boost and not this path (inferred, not measured).
- s4287 d10 (ON): the probe's PSN rows are only 2 early (SE 148 engine 171 against ROM 173), while the class table has `gen:148 -9` for that window; not reconciled.

**(4) Next (ranked; new relative to T2 unless stated).**

1. **[LANDED by etk1 (ticks after an item heal / a Wrap tick / a tick) and etk2 (the tick after a faint message), see the etk1 and etk2 sections]** **ON PSN / burn tick after an item-heal / Wrap / faint hp chain: -8 .. -11 per tick row set** (s4287 d11, s2736 d14-16, s3887 d90-93; about 618 mass, 18 windows; T2 had 2). ROM rows above (`PoisonTurnDmg+0x0` 853 -> `DoStatusTurnDmg` 948 -> SE 949; engine SE 940). Site: `endTurnChainLeadRows` / `END_TURN_PRINT_AFTER_PRINT_ROWS` in `battleResolutionPresentation.ts` (~2060): it adds lead only when the previous event is an end-turn print. The same lead is needed when the previous event is an item-heal hp or a `WrapTurnDmg` hp, and the `END_TURN_STATUS_DAMAGE_LEAD_ROWS` (~1595) for `status-animation`. Expected delta: ON about -600 (T2Y 2,576 -> about 1,975), T2 effect unmeasured (its 2 windows of this shape must be rechecked).
2. **[LANDED by etk2 for the second heal of an end turn (s3887 d84-d90, s9709); s3887 d40-42, T2X s5321 / s520 not re-measured, see the etk2 section]** **ON held-item second chain: SE 152 trio +5 .. +14** (s3887 d40-42 / d82-90, s9709 d10 / d11 / d13; T2X s5321 d2 +14, s520 d3 +8; about 535 + 60 mass). ROM s3887 d86: command 881, `Ret+0x0` 889, SE 152 at 898, engine 904. Site: HELD_ITEM_EFFECT SE age in `moveAnimSounds.ts` (~411) or the lead behind an item-heal hp chain; same family as item 1 (the engine over-runs by +6 where item 1's under-runs by -9, so one hp-chain constant may not explain both). Expected delta: ON -400 .. -500.
3. **ON Wrap / TURN_TRAP tick start after a multi-hit end: -9 .. -13** (s2411 d0-d3, about 120 mass). ROM `MultiHitEnd+0x0` 611 -> `WrapTurnDmg+0x0` 624 -> SE 155 at 628; engine SE 155 at 615. Site: trp1's TURN_TRAP command start (`battleResolutionPresentation.ts` ~3818, `TURN_TRAP_COMMAND_FRAMES` ~214); needs a post-multi-hit lead. Expected delta: ON about -100 .. -150.
4. **[PARTIALLY LANDED by lkc1: ICE_BALL -9 was not a per-move constant but the foe's locked-continuation used-print lead (shared with Rollout / Rampage moves), see the lkc1 section at the end; WATER_GUN / SLASH / FRUSTRATION / ICE_BEAM left]** **ON per-move body constants** (ICE_BALL -9 at every segment start, FRUSTRATION -7, WATER_GUN +18, SLASH -7, ICE_BEAM -3; the T2X list above): site `moveAnimSounds.ts` per-move body lead tables (the T2 "07a" family, not new in kind but new in moves). ICE_BALL alone is about 135 mass in 4 windows. Expected delta: ON -135 for ICE_BALL; -800 .. -1,000 across the listed moves on T2X + T2Y.
5. **OFF stat 239 / 245 after a stat berry hit: -45 .. -50** (T2Y s1418 d1, s4392 d10; T2X s4037 d6 / d33, s7289 d6; s520 d4 -8). ROM above: `BerryStatRaiseEnd2+0x0` 401 -> SE 443 against engine 397. sse1 landed the Speed Boost half only. Site: the stat SE age for the berry-raise script in `moveAnimSounds.ts` / the OFF stat presentation head. Expected delta: OFF about -200 .. -250 (T2Y -90, T2X -140).
6. **Carry-over (t2x1 item 2, not new): s5654 Spike Cannon per-hit item-heal chain** (ON about 1,696 mass in T2X; OFF `ctl-hit:13` +42 / +41 per hit, still growing after mho1). Unchanged since mho1; the largest single seed.

Small, unranked (each < 60): party summary -6 after a party send-out (s4392 d9, s6449 d1, both scenes), `cry@faint` -11 / +7 (s4392 d8, both scenes), s9709 d12 `ctl-chain:90@sprite-visibility` +12 (both scenes), s3887 d96 party summary -16 (ON), Struggle +/-1.

**Scratch measurement.** None was made: items 1 and 2 share a hp-chain site and should be measured together by the lane that owns `endTurnChainLeadRows`.

## spl2 (fix-forward, Scene OFF): ofp1's Splash pause turned six ROM-row tests red

**What was red.** ofp1 (f644588a2) made `sceneOffNoHitPauseFrames` keep the player Splash's attackanimation -> `BattleScript_Pausex20` pause (+39 rows). Six tests failed on 6f3bb745e: `ais5SameTurnSwitch` (ais5-both-switch / sp1-52 / sp19-6 / sp75-40 `-off`), `hse2OffStatusHeads` (enc276-struggle-off), `snd1BattleMenuSounds` (snd1-struggle-off).

**Finding: no ROM row was captured wrongly; ofp1's rule is right.** The ROM has the Splash pause in every lab. The old engine matched those rows only through two compensating errors.
- **enc276 / snd1 (hand-written stage).** `enc276Stage` (`tools/compare/appTrace.ts`) defaulted `usedMessageHoldFrames` to `USED_MESSAGE_SPLASH_CONTROLLER_HOLD_FRAMES` = 39 (the legacy route-scoped SPLASH hold; production uses 0), which now counted the pause twice. Fix: Scene OFF enc276 stage `usedMessageHoldFrames: 0`.
- **ais5-*-off (Perish Song count turn end).** The engine's turn that ends on `BattleScript_PerishSongCountGoesDown` was 39 early (no pause) and 3 rows late at the menu; with the pause fixed the lab's fixed A presses missed the menu and the trace skipped turns. ROM proof: the lab's A mash accepts the action-menu press on frame 586 (even-frame presses) / 587 (odd-frame presses; new lab `tools/battle-lab/spl2-perish-menu-odd-off.json` = ais5-sp1-52-off with one more idle frame), so the menu is ready on 586; the engine accepted on 590 / 589. Fix: `sceneOffPerishCountTurnEnd` takes 3 rows off the generic 8-row turn end for a Scene OFF turn whose last print is the Perish count and whose count chain follows Splash's print or the cast's "faint in three" print (the measured shapes). The paralysis / "But it failed!" / recoil / not-affected tails (seed 2741's ROM frames in `ais2AiSwitchFrames`, `psw2PursuitAiSwitchout`) keep the generic rows: a first, un-narrowed trim broke those two tests (186 render frames; psw2 stay control).

**Numbers.** Labs (`labCompare.sh --scene off`, SE): ais5-* ROM 7 matched exact 0 / missing 5 / mass about 2160 -> exact 6 / missing 0 / mass 1 (ai-only 0 exact / missing 5 -> exact 4 / mass 1); enc276-struggle-off missing 1 -> exact 1; ofp1 / etk1 / snd1 labs unchanged. ofp1-splash-player-off print mass 0 kept (tests/sse1SceneOffStatSeAfterHit.test.ts). T2 / T2X / T2Y Scene OFF (RESCORE_SCENES=off, `.integration/evidence/spl2/`): T2 951 exact / 182 offset / 0 / 0 / mass 317 -> same; T2X 373 / 133 / 0 / 0 / 631 -> same; T2Y 381 / 81 / 0 / 0 / 278 -> same (Scene ON not re-run: both changes are gated on Scene OFF; the census ON arm is byte-identical). Census 0..199: eventsDigest + error identical 200/200 in both scenes; Scene OFF 2 battles changed commands (the Perish turn-end trim), ON 0.

**Tests.** Every test importing the changed files (305 files, 2435 tests, incl. `randomRoundSoak*`, `lbrd`, `pso1PerishCountPrints`, `ais2AiSwitchFrames`, `psw2`, `sac2`, `sse1`) passes. New pins: `ais5SameTurnSwitch.test.ts` "Scene OFF menu after the Perish Song count print (spl2)" (ais5-sp1-52-off [586, 592], spl2-perish-menu-odd-off [587, 593]). `tests/helpers/iu120Rows.ts` has no Splash / Perish / turn-end rows.

**What is left.** The Perish count tail rows after paralysis / "But it failed!" / recoil are unmeasured against a controlled ROM lab (seed 2741 is the only ROM evidence and already matches); a lab per tail would show whether the -3 belongs to them too. The ofp1-*-player-off SE mass (about 150 each) predates this step.
**Left.** (1) **LANDED by oxr1 (the OFF multi-hit Shell Bell chain; see "oxr1" at the end)** OFF: s5654 188 and lab s1 OFF mass 60: the OFF chain has no HELD_ITEM_EFFECT animation event (box, two visibility receipts, then the `ItemHealHP_Ret` message), so the ON box helper does not apply; the heal print is +18 late (hit 1) and -14 / -32 early on hit 2 and the last print +46 / Speed Boost +42, which come from `heldItemEffectOffHoldFrames` (executions + lead) and mho1's restart, not fitted. (2) The ON residual is the Tackle adapter (-20 per lab) and chain 2's +2. (3) Pin Missile (trim 7) and a user at +-0 hp (no heal) were not labbed.

## oxr1 (side lane, Scene OFF): Shell Bell loop chain, stat berry after a print, Overheat self drop (T2X OFF 631 -> 326; ISSUES #219)

Presentation / sound timing only, Scene OFF only (`HITMARKER_NO_ANIMATIONS`); no rule, damage or RNG change, census eventsDigest identical. Source: `src/engine/battleResolutionPresentation.ts`. The named ROM-faithful change: the OFF multi-hit + Shell Bell heal chain now runs on the kernel's ROM rows, and the OFF stat berry / Overheat stat-drop animations start on the ROM rows (a draw-nothing `move-animation` hold or an hp tail from the kernel's `instructionExecution` gaps; ON untouched).

**What landed (one commit per mechanism).**
1. `a09535b20` Shell Bell heal chain inside a multi-hit loop (mhc1 Left 1: `multiHitLoopOffNestedHealPrint` / `multiHitLoopOffNestedBox`, the heal hp tail `loopFinalHealHpTiming`, the last hit's hp tail to HITXTIMES). Labs `mhc1-sc-*-off` (`--match-damage`): player s1 mass 60 -> 4, opponent s1 61 -> 4, opponent s4 116 -> 4. T2X OFF 631 -> 500.
2. `39215d52a` a stat berry (`BattleScript_BerryStatRaiseEnd2`: Pausex20, then `BattleScript_StatUp`) after a print-ended hit: `insertSpeedBoostAfterPrintPause` now also holds the stats-change command to the berry's animation row (12 rows after the MoveEnd dispatch). Labs `oxr1-bry-se-{player,opponent}-off` (Liechi Magikarp hit by a Thunder Shock): mass 45 -> 0 each. T2X OFF 500 -> 410.
3. `c196e5f42` the same berry after Speed Boost's print (`afterSpeedBoostPrint`, 1 row after the print). Labs `oxr1-bry-sb-*-off` (Ninjask + Liechi vs Seismic Toss): mass 38 -> 2 each. T2X OFF 410 -> 374.
4. `b19cdb2ee` a hit falling straight into its own two-stage stat drop (`hitSelfStatChangeHpTiming`, `BattleScript_SAtkDown2` and the other `...Down2` labels only: rcl1's AllStatsUp is excluded, it regressed T2 seed 7295). hp tail = animation execution - hp execution + 1 over the 28-row floor. Labs `oxr1-ovh-*-off` (Overheat on Chansey): mass 19 -> 3 each. T2X OFF 374 -> 326.
5. `329f84e45` a typecheck fix (optional chaining on the berry request's provenance).
Labs: `tools/integration/oxr1/makeLabs.py` writes `tools/battle-lab/oxr1-{bry-se,bry-sb,ovh}-{player,opponent}-{on,off}.json`. Tests: `tests/oxr1OffStatBerryAfterPrint.test.ts` (6: ROM SE gaps +-1 / +-2) and `tests/oxr1OffShellBellLoop.test.ts` (mhc1-sc-player-s1-off, seed 41, hit SEs `[[96,12],[321,13],[581,13]]`).

**T2 / T2X (`rescoreAll.sh` + `soundScoreboard.py`, 0 missing / 0 extra).**
| | before | after |
|---|---|---|
| T2 OFF (24 seeds) | 951 / 182, mass 317 | 951 / 182, mass 317 (unchanged) |
| T2X OFF (12 seeds) | 373 / 133, mass 631 | **381 / 125, mass 326** |
| T2 ON (25 seeds) | not re-run at the base | 4,589 / 1,288, mass 1,965 (other lanes moved the base since mhc1's 2,180; ON is proven unchanged by the census below) |
| T2X ON (12 seeds) | not re-run at the base | 1,937 / 754, mass 1,888 (same note) |

**Census 0..199** (`lsd194Census.sh` `ef1c8a68c` vs `WORKTREE`, `rst197CensusDelta.py --digest`): ON eventsDigest + error identical 200 / 200, 0 command changes, byte-identical 2/2; OFF eventsDigest identical 200 / 200, 8 battles with changed commands (9 type-sequence changes: the inserted berry hold `move-animation`).

**Tests / checks.** `tests/randomRoundSoak*.test.ts`, `tests/lbrd.test.ts`, `tests/oxr1*.test.ts`, `tests/animation/live*` (88 files, 1,123 tests) and the 17 files that import the presentation file and mention berry / Speed Boost / Overheat / Shell Bell / multi-hit (232 tests) pass; no pin moved; no residual pin of the touched constants in tests/ (grep). `tests/helpers/iu120Rows.ts` holds none of these tables. `npm run typecheck`, `npm run test:gate` (361 files, 2,851 tests), `npm run build` green. No move animation script or `moveAnimSounds.ts` was touched.

**Left (T2X OFF 326, from the `t2k11 detail.py off` re-rank).**
- class 03 hit SE (175): Dig's second-turn hit (s1328 d16 -5 and d4 -7; s4037 d20 / d30 +6 / +7 after a stat row, the opposite sign suggests the OFF Dig hit's `move-animation` length: ROM Pausex20 at +761, HitFromAtkAnimation+0x1 at +794, SE +796; the engine's move-animation (min 42) starts at 748 and the hit-animation at 790); s5321 d28 Surf -5; s7778 d4 +5; s3686 d3 Surf -4. Needs an OFF Dig lab. **s1328 d4 / d16 (the foe-first locked turn) LANDED by oxr2; s4037 d20 / d30 not.**
- 01b (72): s520 d6 switch-out +11, s7778 d4 party summary -10. 01a (35): faint cries s520 d6 +6, s4827 d23 +5. 08 (25): small +-1 / 2 windows. bgm (17): s1328 d16 -11.
- the OFF Speed Boost after a multi-hit loop's last HITXTIMES print is -4 (mhc1 lab).
## etk1 (integration lane, Scene ON first, OFF unchanged by construction): t2y1 Next item 1 PARTIALLY LANDED: the poison / burn tick's print after an hp bar gets its own ROM lead; item 3 not attempted

**What landed** (`src/engine/battleResolutionPresentation.ts`, `endTurnTickAfterHpLeadRows`, called from `endTurnChainLeadRows`, Scene ON only): the first glyph of the end-turn `BattleScript_PoisonTurnDmg` / `BurnTurnDmg` print starts later than the engine's hp tail when the previous presented event is an hp bar of the same end turn. ROM rows after the hp bar's `datahpupdate` (`+0x1a`) to the tick's print are the same 7 rows in every shape; the engine's hp command end drifts against them by a small inherited term, so the leads (rows of lead on the message command, measured over the lab and T2Y windows) are:

| previous hp bar | lead | exact in |
|---|---|---|
| item heal (`ItemHealHP_Ret`, the heal's battler is not the one already healed this end turn) | 9 | etk1b-lefttox-on, T2Y s3887 d92 / d93, s4287 d10 (tick part) / d11 |
| item heal that is the second heal of the same end turn (b0 then b1, then the tick) | 3 | T2Y s3887 d85 tick (-3 -> 0) |
| previous tick's `DoTurnDmg` | 10 | etk1b-faintpsn-on (mass 120 -> 0), T2Y s2736 d15 |
| `WrapTurnDmg`'s `DoTurnDmg` (told apart by the Wrap print in front of the hp) | 11 | etk1b-wraptox-on PSN rows (-11 / -14 -> -10 / -13 = the Wrap print's own term) |

The t2y1 text said "-8 .. -11"; the exact value depends on what the chain before it already lags, so the table is rows after the engine's hp command end, not a shift of the chain. s4287 d10's tail was settled from ROM rows first: the probe's -2 is the move-effect poison SE (`BattleScript_MoveEffectPoison`), the end-turn tick is -18 = -9 inherited from the item-heal chain + -9 own (now -9 + 0).

**ROM labs** (`tools/integration/etk1bMakeLabs.py` writes `tools/battle-lab/etk1b-*-{on,off}.json` from `wtl1-rain-player-on.json`; Seismic Toss / Dragon Rage so damage is fixed; `ENGINE_RNG_SEED` per lab), labCompare mass before -> after (ON):

| lab | seed | before | after |
|---|---|---|---|
| etk1b-lefttox-on (poisoned mon, berry heal, then the tick) | 0 | 70 | 16 (all -1 on the heal chain's own rows; tick rows exact relative to it) |
| etk1b-faintpsn-on (tick, faint, next tick) | 2 | 120 | 0 |
| etk1b-wraptox-on (Wrap + Toxic ticks) | 31 | 1014 | 948 (PSN rows -10 / -13 are the Wrap print's inherited term) |
| etk1b-sitrustox-on, etk1b-wrapmulti-on | - | unusable: sitrustox ROM / ENG diverge (20 extra SE), wrapmulti Double Kick damage `NOSEED` in 0..600 | |

The OFF labs are built but not measured (the change is Scene ON only).

**T2 / T2X / T2Y, ON** (`tools/audio/rescoreAll.sh`, `soundScoreboard.py`; evidence `.integration/evidence/etk1/{t2,t2x,t2y}-{base,after}`; 0 missing / 0 extra everywhere): T2Y 2,561 -> 2,099 (exact 1,865 -> 1,927, offset 709 -> 647; s2736 356 -> 224, s4287 429 -> 321, s3887 821 -> 599: d92 / d93 exact, d85-d90 keep -1 / +6 from item 2 below), T2X 3,750 -> 3,750, T2 1,965 -> 1,965. T2Y has no OFF seeds; T2 / T2X OFF are untouched (`sceneOn` guard).

**Census** 0..199, both scenes, HEAD~1 vs HEAD: eventsDigest + error identical 200 / 200 (ON and OFF); OFF commands identical (0 changed), ON 7 battles changed commands (the tick leads). **Checks:** `npm run typecheck` green; vitest (2 workers): lbrd, randomRoundSoak*, etp1, hie1 / hie3 / hie4, hih1, hpd1, hpf3 / hpf5, ptc2, lnd1, opr1, trp1, aud252EndTurnSounds, shellBell, battleEndTurnOrchestration, endTurnResume / FaintResume, battleCommandPresentation, battleResolutionAdapter, wsh1, ing1: 31 files green, no pin re-pinned. No move script, `moveAnimSounds.ts` or `iu120Rows.ts` table was touched.

**Left**
1. **Tick after a faint message** (T2Y s2736 d16, ~7 .. 9): the previous event is a message, not an hp bar; not covered. s2736 d14 keeps -3 (21 mass), s4287 d10 keeps its -9 item-heal chain term (201).
2. **ON held-item second chain: the foe-side `HELD_ITEM_EFFECT` command is 229 rows against the player side's 224 and the ROM's 214 + start** (T2Y s3887 d85-d90: SE 152 trio +6 after the second heal; this is t2y1 Next item 2, unchanged).
3. **t2y1 Next item 3 (Wrap tick after a multi-hit end) not attempted.** New finding from etk1b-wraptox-on: the Wrap tick's `TURN_TRAP` SE is -10 in the turn the foe's Wrap was applied (ROM SE 155 at 719, engine 709, after the Wrap print and its sprite-visibility) and -13 in the turn of an already-wrapped Wrap hit (ROM 1499, engine 1486), the same shape as the s2411 -9 .. -13: the `general-animation TURN_TRAP` command (`heldItemEffects`, ~7495) has no lead, unlike a message. Expected: a lead on the TURN_TRAP command of 10 after a Wrap-apply print and 13 after a plain hit; check the trp1 labs (exact today, tick one turn after the application) stay exact.

## lkc1 (ts lane, Scene ON first, OFF checked): t2y1 Next item 4 (Ice Ball part) LANDED by lkc1: the foe's locked continuation used print (not a per-move constant)

Base `b825c57a8`; production commit `e7d7b8319` (`src/engine/battleResolutionPresentation.ts`: `lockedContinuationPrintLead`, called first by `twoTurnSecondPrintLead`), labs `tools/integration/lkc1/makeLabs.py` -> `tools/battle-lab/lkc1-{iceball,rollout,outrage}-{a,b,c,d}-{on,off}.json` (+ `lkc1-mhwg*` below), pin `tests/lkc1LockedContinuationLead.test.ts`. Evidence (git-ignored): `.integration/evidence/lkc1/`. Presentation / sound timing only, Scene ON only; no rule, damage or RNG change. The named ROM-faithful change: the foe's locked continuation turn starts its used print later (see the term).

**The term (source-named).** A locked multi-turn move (Rollout, Ice Ball, Thrash, Petal Dance, Outrage) on a continuation turn has no menu of its own. When it is the foe's turn-first action, the ROM runs the effect script from the player's confirm press: press + 6 rows to `attackcanceler`, then the used print after u ROM executions (u = 3 for `BattleScript_EffectRollout`, 4 for `BattleScript_EffectRampage`'s `accuracycheck`; the kernel's `instructionExecution` of that print is u - 1 = 2 / 3), the same `6 + u` as the two-turn moves' second turn (`TWO_TURN_SECOND_PRINT_PRESS_ROWS`). The engine started that print at the press, so every row of the turn was 9 (Rollout / Ice Ball) or 10 (Rampage) early; the T2Y ICE_BALL -9 at every continuation start (s8865 d2 / d4 / d6 / d7) is this. Measured: the lead is `6 + instructionExecution + 1` = 9 / 10 (`LOCKED_CONTINUATION_EXTRA_ROWS = 1`; `6 + 2` left every lab row -1, the +1 is the kernel-count offset). Gate: the attacker is the foe with STATUS2_MULTIPLETURNS set before the action, the print is the USEDMOVE message of those two labels, the previous event is not `BattleScript_MoveEnd` (after another action's MoveEnd the transition already carries the row: `lkc1-*-b` exact +2) and the scene is ON.

**Labs (labCompare, ON, SE + print rows).** `lkc1-iceball-d` continuation print / SE 137 -9 -> 0, the Dragon Rage after it -10 -> -1 / +1 (mass 3,914 -> 2,832, exact 7 -> 16); `lkc1-rollout-d` print / SE -9 -> -1 / 0; `lkc1-outrage-d` print -10 -> 0. The whole-lab mass of the rollout-d / outrage-d labs is not an acceptance number (ROM / ENG sound counts differ, 148 / 137 and 63 / 69; mass 140,068 -> 138,366 and 29,719 -> 30,718): the rows after the Outrage print stay about 9 short because mv200 has no body adapter (no body SE), and the Rollout drift below keeps growing. OFF labs are built, not measured (the change is Scene ON only).

**T2 / T2X / T2Y, ON** (`rescoreAll.sh` + `soundScoreboard.py`, `.integration/evidence/lkc1/{t2,t2x,t2y}-{base,after}`; 0 missing / 0 extra, T2Y / T2X D4 noise unchanged).
| | exact | offset | mass |
|---|---|---|---|
| T2 base -> after | 4,589 -> 4,589 | 1,288 -> 1,288 | 1,965 -> 1,965 |
| T2X base -> after | 1,937 -> 1,937 | 754 -> 754 | 1,863 -> 1,863 |
| T2Y base -> after | 1,927 -> 1,942 | 647 -> 632 | 2,099 -> 1,949 (-150) |

The expected -800 .. -1,000 was not available: ICE_BALL was 135 of it (T2Y -150 with the Rollout rows around it); the other moves are not source-named per-move constants (below).

**Census** 0..199, both scenes, working tree vs HEAD~1 (`lsd194Census.sh` + `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 (ON and OFF); OFF commands identical (0 changed); ON 4 battles changed (seeds 45 Petal Dance, 103 Ice Ball, 156 / 157 Rollout; the used print's `leadFrames` 9 / 10 and the rows after it).

**Tests.** Every test importing `battleResolutionPresentation.ts` (360 files), `randomRoundSoak*`, `lbrd`, `tests/animation/live*` (76 files) pass with no re-pin; no `tests/helpers/iu120Rows.ts` change (no timing table touched, no move script / `moveAnimSounds.ts` change). New pin: `tests/lkc1LockedContinuationLead.test.ts` (census seeds 103 / 156 / 157 / 45: `leadFrames` 9 / 9 / 9 / 10 on the continuation prints, none in Scene OFF).

**Checked, not landed (no source-named shared term found; each is a real, single-window or context constant).**
- **[LANDED by mhe1: the cause was the completed loop's closing box, see "mhe1" at the end]** **WATER_GUN +18 (T2Y s2736 d1) is not a Water Gun constant.** The player-side lab `aud242e-watergun-player-on` is exact (SE 124 72 / 72, 142 x3 exact, 13 -1). In s2736 d1 the engine's SE 124 is 536 against the ROM's 518 = the command start, because the foe's action follows the player's multi-hit end: ROM `MultiHitEnd+0x0` 455 -> `EffectHit+0x0` 467 -> `HitFromAtkString+0x1 ex2` 471 -> print ~473 -> `HitFromAtkAnimation+0x1 ex2` 506 -> SE 518; engine: the transition `move-animation` pause (15) at 473 + two `sprite-visibility` rows, print at 490, SE at 536. After a multi-hit end the engine's action-transition pause (about 17 rows) is not in the ROM (the engine's `MultiHitEnd` tail is exact, ROM 95 / ENG 95). Same family as t2y1 Next item 3 (Wrap tick after a multi-hit end, engine early, opposite sign), so a lane that takes item 3 should take this transition term with it. Labs `lkc1-mhwg-{on,off}` (Fury Swipes then Water Gun) do not run: the ROM rolls a hit count the engine's seeds 0..63 never reproduce (`NOSEED`); the control `lkc1-mhwg-ctl-on` (Scratch then Water Gun) is -12 on the foe's whole action (the known Tackle / Scratch adapter family), so it does not isolate the term.
- **WATER_GUN +18 (T2Y s2736 d1) is not a Water Gun constant.** The player-side lab `aud242e-watergun-player-on` is exact (SE 124 72 / 72, 142 x3 exact, 13 -1). In s2736 d1 the engine's SE 124 is 536 against the ROM's 518 = the command start, because the foe's action follows the player's multi-hit end: ROM `MultiHitEnd+0x0` 455 -> `EffectHit+0x0` 467 -> `HitFromAtkString+0x1 ex2` 471 -> print ~473 -> `HitFromAtkAnimation+0x1 ex2` 506 -> SE 518; engine: the transition `move-animation` pause (15) at 473 + two `sprite-visibility` rows, print at 490, SE at 536. After a multi-hit end the engine's action-transition pause (about 17 rows) is not in the ROM (the engine's `MultiHitEnd` tail is exact, ROM 95 / ENG 95). Same family as t2y1 Next item 3 (Wrap tick after a multi-hit end, engine early, opposite sign), so a lane that takes item 3 should take this transition term with it. Labs `lkc1-mhwg-{on,off}` (Fury Swipes then Water Gun) do not run: the ROM rolls a hit count the engine's seeds 0..63 never reproduce (`NOSEED`); the control `lkc1-mhwg-ctl-on` (Scratch then Water Gun) is -12 on the foe's whole action (the known Tackle / Scratch adapter family), so it does not isolate the term.
- **SLASH -7 (s4954 d0), FRUSTRATION (-7 / +2, s4287 d10), ICE_BEAM -3:** one window each in T2Y, with a non-clean neighbour (`permove-on.txt`: SLASH clean 0, FRUSTRATION steps -7 and +2). No lab was built; they stay per-move constants to be measured with labs (`aud242a-slash-opponent-on`, `aud242m-frustration-player-on` exist for the first look).

**Left.**
1. **The player's own locked continuation turn** (no press): +3 rows of cumulative drift per turn in `lkc1-*-a` / `-c` (Rollout, Ice Ball, Outrage); a different, unsolved term.
2. **Outrage / Thrash / Petal Dance body rows after the print** about 9 short: mv200 has no body adapter, so the body SE rows are missing (ROM `lkc1-outrage-d`).
3. **Rollout cumulative drift** (rol1: the post-hit hold grows with the HP drain; the model's `hp` command is flat).
4. **WATER_GUN / SLASH / FRUSTRATION / ICE_BEAM** as listed above (SLASH / FRUSTRATION / ICE_BEAM still open); **[the transition pause after a multi-hit end: LANDED by mhe1 as a different term, the pause was not extra; see "mhe1" at the end]** (ROM 12 rows from `MultiHitEnd+0x0` to `EffectHit+0x0`, engine about 17 more).
4. **WATER_GUN / SLASH / FRUSTRATION / ICE_BEAM** as listed above; the transition pause after a multi-hit end (ROM 12 rows from `MultiHitEnd+0x0` to `EffectHit+0x0`, engine about 17 more).
- the OFF Speed Boost after a multi-hit loop's last HITXTIMES print is -4 (mhc1 lab). **LANDED by oxr2 (see "oxr2" at the end).**

## oxr2 (side lane, Scene OFF): foe-first locked turn print, Speed Boost after a multi-hit loop (T2X OFF 326 -> 312; ISSUES #219)

Presentation / sound timing only, Scene OFF only (`HITMARKER_NO_ANIMATIONS`); no rule, damage or RNG change. Source: `src/engine/battleResolutionPresentation.ts`. Named ROM-faithful change: none in play (no press gate / menu frame moved).

**Re-rank (t2k tools, OFF, base `98a4ca246`).** T2X OFF 326: class 03 hit SE 175 (Dig second-turn hit: s1328 d4 -7 / d16 -5, s4037 d20 / d30 +6 / +7), 01b (s520 d6 +11, s7778 d4 -10, s4037 d22 +3), 01a (s520 d6 +6, s4827 d23 +5), Surf (s5321 d28 -5, s3686 d3 -4). T2Y OFF (188) was re-ranked too; its |step| >= 3 windows are the same classes, none a new mechanism.

**What landed (one commit per mechanism).**
1. `8f2950f4a` the player's locked second turn (Dig / Fly / Bounce, no menu) when the FOE acts first (its failed Sandstorm / Fake Out / Follow Me ...): `lockedTurnPrintLead` gave no lead for a foe first print with u <= 3 (`TURN_START_PRINT_BASE_U`), so the print came 6 rows early. ROM: the script start is 26 rows after the turn-end marker when the foe acts first after a weather-damage end of turn, 19 when the locked Dig acts first (`hcr3mProbe.py` rows, dig5 598 -> 624 vs dig6 596 -> 615): lead = u + 3 - 3 = u in general (`LOCKED_TURN_FOE_FIRST_EXTRA_ROWS` 3) and u + 4 after a turn that ended in `BattleScript_DamagingWeatherLoop` / `...Continues` (`LOCKED_TURN_FOE_FIRST_AFTER_WEATHER_EXTRA_ROWS` 7). The weather condition is empirical (Sandstorm u 2 and Fake Out u 3 after a weather chain: 7; Follow Me u 2 and Flash miss u 6 without one: 3; T2 s3738 res35 / res47 rejected a flat 7).
2. `af89fc781` Speed Boost after a multi-hit loop's last `BattleScript_MultiHitPrintStrings` print: `insertSpeedBoostAfterPrintPause` + 4 rows (`SPEED_BOOST_AFTER_MULTIHIT_PRINT_EXTRA_ROWS`). Labs `mhc1-sc-{player-s1,player-s2,opponent-s1,opponent-s4}-off` (`--match-damage`): SE 239 and the Speed Boost print -4 -> 0, mass 4 -> 0 each.
Labs: `tools/integration/oxr2/makeLabs.py` writes `tools/battle-lab/oxr2-{dig-sand,dig-sandslow,fly-sand,bounce-sand}-{player,opponent}-{on,off}.json` (a Golem Dig / Pidgeot Fly / Bounce vs a Chansey Sandstorm; dig-sandslow has the Dig user acting first). OFF results (`--match-damage`): `oxr2-dig-sand-player-off` SE mass 12 -> 0 (print mass 30 -> 0), `oxr2-dig-sandslow-player-off` 0 -> 0, `oxr2-{fly,bounce}-sand-player-off` 0 (the Fly / Bounce second turn already matched), all four opponent-side OFF labs 0; chg1-* labs unchanged. Test: `tests/oxr1OffShellBellLoop.test.ts` gained the Speed Boost SE 239 at 898 (mhc1-sc-player-s1-off, seed 41).

**T2 / T2X / T2Y OFF (`rescoreAll.sh` + `soundScoreboard.py`, 0 missing / 0 extra).**
| | before (exact / offset, mass) | after |
|---|---|---|
| T2 OFF (24 seeds) | 951 / 182, 317 | 952 / 181, 314 (mechanism 1; mechanism 2 no window) |
| T2X OFF (12 seeds) | 381 / 125, 326 | 383 / 123, 312 |
| T2Y OFF (12 seeds) | 382 / 80, 188 | 382 / 80, 188 (unchanged) |
ON was not re-scored (OFF-only code path; the census proves it).

**Census 0..199** (`lsd194Census.sh`, `rst197CensusDelta.py --digest`): mechanism 1 vs `98a4ca246`: ON eventsDigest identical 200 / 200, byte-identical 2/2; OFF identical 200 / 200 with 13 battles whose commands changed (the inserted lead `move-animation`). Mechanism 2 vs `8f2950f4a`: ON and OFF identical 200 / 200, 0 command changes.

**Tests / checks.** `tests/randomRoundSoak*.test.ts` (9 files), `tests/lbrd.test.ts`, the 16 files that import the presentation file and mention locked turns / Dig / Fly / Bounce, and the 13 that mention Speed Boost / multi-hit pass; no pin moved; no residual pin of the touched constants in tests/ (grep `LOCKED_TURN|lockedTurnPrintLead|SPEED_BOOST`). `tests/helpers/iu120Rows.ts` holds none of these. `npm run typecheck`, `npm run test:gate`, `npm run build`: see the final report. No move animation script or `moveAnimSounds.ts` was touched.

**Left (T2X OFF 312).**
- s4037 d20 / d30 Dig second-turn hit +5 / +6 (stat SE before it is +1): the 263 vs 257 frames between the stat SE and the hit sit in the end-of-turn print + turn lead after a player stat row; an OFF lab with the same shape was not found (a Ninjask Speed Boost vs Chansey Splash showed no Speed Boost print in the ROM, so the s4037 stat row is another ability / item). Undiagnosed.
- 01b (s520 d6 switch-out +11, s7778 d4 party summary -10, s4037 d22 +3), 01a (faint cries s520 d6 +6, s4827 d23 +5), Surf (s5321 d28 -5, s3686 d3 -4), bgm s1328 d16 -11.
- the foe-first +7 vs +3 split rests on four ROM windows (two labs, T2 s3738, T2X s1328); a weather-free Sandstorm-first lab (e.g. Rain Dance first) would pin it.
1. **[LANDED by etk2]** **Tick after a faint message** (T2Y s2736 d16, ~7 .. 9): the previous event is a message, not an hp bar; not covered. s2736 d14 keeps -3 (21 mass), s4287 d10 keeps its -9 item-heal chain term (201).
2. **[LANDED by etk2: not a foe-only term, see the etk2 section]** **ON held-item second chain: the foe-side `HELD_ITEM_EFFECT` command is 229 rows against the player side's 224 and the ROM's 214 + start** (T2Y s3887 d85-d90: SE 152 trio +6 after the second heal; this is t2y1 Next item 2, unchanged).
3. **[LANDED by etk2]** **t2y1 Next item 3 (Wrap tick after a multi-hit end) not attempted.** New finding from etk1b-wraptox-on: the Wrap tick's `TURN_TRAP` SE is -10 in the turn the foe's Wrap was applied (ROM SE 155 at 719, engine 709, after the Wrap print and its sprite-visibility) and -13 in the turn of an already-wrapped Wrap hit (ROM 1499, engine 1486), the same shape as the s2411 -9 .. -13: the `general-animation TURN_TRAP` command (`heldItemEffects`, ~7495) has no lead, unlike a message. Expected: a lead on the TURN_TRAP command of 10 after a Wrap-apply print and 13 after a plain hit; check the trp1 labs (exact today, tick one turn after the application) stay exact.

## etk2 (integration lane, Scene ON first, OFF checked): etk1 "Left" items 1-3 LANDED: the Wrap / TURN_TRAP tick, the tick after a faint print, the second held-item heal

Recipe sections LANDED by etk2: etk1 "Left" (1) tick after a faint message, (2) the second held-item chain (foe-side 229 vs 224), (3) the Wrap tick after a multi-hit end (TURN_TRAP lead); t2y1 Next items 1 / 2 / 3. All three are presentation timing (`src/engine/battleResolutionPresentation.ts`, `battleResolutionPresentationRender.ts`, `moveAnimSounds.ts`); no rule, damage, RNG or event-order change.

**1. TURN_TRAP (Wrap / Bind / Fire Spin tick animation, Scene ON only; commit 69591b1a0).** ROM script flow: `MoveEnd+0` -> `WrapTurnDmg+0x7` `playanimation B_ANIM_TURN_TRAP` exec = MoveEnd + 10 rows, TURN_TRAP SE = exec + 3. Two shapes, both from etk1b-wraptox-on:
- After a hit (the turn of an already-wrapped Wrap hit, SE 13 / 14 / 12 played): the animation launch is the controller's `IsBattleSEPlaying` wait, the same rule as the other gated requests (`sgs134RequestSeGate`, new TURN_TRAP branch, fixed rows 54 + the hit bar's |from - to|; ROM SE 13 -> MoveEnd 1473, exec 1483, launch 1496 = SE row + 73). The command's `seGateFrames` carries it; the render age and the sound rows (`moveAnimSounds.ts`) subtract it.
- After a print (the Wrap-apply print, "X was squeezed", multi-hit end): exec = MoveEnd + 10 while the engine's command opens at the end of the MoveEnd receipts: a 10-row lead (`turnTrapAfterPrintLeadRows`, skips the MoveEnd sprite-visibility receipts and `status-icon-update`).
Labs (ON, `labCompare.sh --match-damage`, ROM captures reused): etk1b-wraptox-on mass 948 -> 811 (Wrap SEs and Wrap print exact in turns 1 and 2; the rest is the NVE / multi-hit print terms below); trp1-{bind,clamp,firespin,sandtomb,whirlpool}-{player,opp}-on, trp1-wrap-{player,opp}-on stay exact (mass 0), trp1 OFF labs mass 0, etp1-wrap-on 29 and etp1-wrap-off 1141 unchanged (NOSEED desync labs). hpf4m-{wrap,bind,clamp}-on are hand-written stages with different damage (mass 3274 .. 5331 before and after, not timing evidence).
T2Y 2,099 -> 1,988 (s2411 208 -> 100: 155 rows from -13 / -11 / -9 to -1 / -3 / +1; s2736 224 -> 221). **Residual:** s2736 d14 (T2Y res14, SE 13 then a 12-HP bar) went from -3 to +4 (7 rows, +7 mass): the ROM launches at SE + 78 there against the lab's SE + 73 for a 6-HP bar, the gate model (73 - 54 - bar) adds 7 on top of an engine chain that already runs 9 rows longer than the lab's; using `battleHealthBarAnimationFrames` for the bar length (instead of |from - to|) did not move it. Not split further.

**2. Tick after a faint print (commit 177a45968).** The next battler's PSN / burn tick right after the end-turn faint's `STRINGID_ATTACKERFAINTED` (`BattleScript_FaintAttacker`) print starts 9 rows after the engine's print end (`END_TURN_TICK_AFTER_FAINT_PRINT_ROWS`, `endTurnTickAfterHpLeadRows`, Scene ON only): T2Y s2736 d16 SE 148 x6 -9 -> 0. T2Y 1,988 -> 1,934. etk1b-faintpsn-on stays 0, lefttox 16, wraptox 811.

**3. Second held-item heal of an end turn (commit 098b11c42).** The foe-side 229 vs 224 is not a foe-only term: every +6 SE 152 trio in s3887 d84 .. d90 is the second heal of the same end turn (its `HELD_ITEM_EFFECT` follows the first heal's `ItemHealHP_Ret` hp bar directly), which launches 6 rows earlier than the generic restart lead 15 (`heldItemEffectAfterItemHealLead`, `HELD_ITEM_EFFECT_AFTER_ITEM_HEAL_LEAD_ROWS`). The tick after it then needs 9, the plain after-item-heal lead, so etk1's second-heal tick lead of 3 (fitted against the late heal) is dropped (3 + 6 = 9). s3887 d84-d90: SE 152 / 228 / 102 and the tick SE 148 all exact (inherited -1 on the 162 / 141 rows left). T2Y 1,934 -> 1,664 (s3887 599 -> 359, s9709 343 -> 313). No ROM lab has two heals in one end turn (etk1b-sitrustox-on is unusable: ROM / ENG diverge), so the evidence is the ROM-driven T2Y rows (7 windows); the 18 held-item / tick labs (etk1b lefttox / faintpsn / sitrustox, hie1, hie2, hie5, hih1, ON and OFF) are identical before and after.

**T2 / T2X / T2Y** (`rescoreAll.sh`, `soundScoreboard.py`; evidence `.integration/evidence/etk2/{t2,t2x,t2y}-{base,a,b,c,d}`; 0 missing / 0 extra everywhere): T2Y ON 2,099 -> 1,664 (exact 1,927 -> 1,973, offset 647 -> 601; s2411 208 -> 100, s2736 224 -> 167, s3887 599 -> 359, s9709 343 -> 313), T2X ON 1,863 -> 1,863, T2 ON 1,965 -> 1,965, T2 OFF 317 -> 317, T2X OFF 631 -> 631 (T2Y has no OFF seeds).

**Census** 0..199, both scenes, 8399b33af vs 098b11c42: eventsDigest + error identical 200 / 200 (ON and OFF); OFF commands identical (0 changed), ON 26 battles changed commands (the three leads). **Checks:** `npm run typecheck`, `npm run test:gate` (361 files / 2,851 tests) and `npm run build` green; `battleSoundTable.ts --check` current; vitest (2 workers) green: fam1*, lbrd, randomRoundSoak*, trp1 / order45 / etp1 / hie* / hih1 / hpd1 / hpf* / aud252EndTurnSounds / aud56 / shellBell / battleEndTurnOrchestration / factoryRoundBattleOrchestrator / liveSpriteOrderHost and the others importing the changed files; no pin was moved. `tests/aud252LossBallOpen.test.ts` seed 2230 (select row -4 against the pin -3) is red at 8399b33af already (checked with items 1-2 reverted): not from etk2, left as is. No `iu120Rows.ts` table or move animation script was touched.

**Left**
1. NVE / multi-hit-end / stat-down / paralysis print terms (-1 .. -3, +1) on the Wrap rows of etk1b-wraptox-on (mass 811, mostly the late turn-2 rows after an NVE print) and the s2736 d14 +4 above.
2. **[LANDED by ark1: s3887 d40-42 = the hit-all (Earthquake) loop's empty-box lead, `cac1d9cb9`; s5321 / s520 stay not re-measured; see "ark1"]** s3887 d40-42 and T2X s5321 d2 / s520 d3 (the older "second chain" rows of t2y1 item 2) were not re-measured after the second-heal lead; s4287 d10 keeps its item-heal chain term.
3. A ROM lab with two end-turn item heals (both sides holding Sitrus / Leftovers) would pin item 3 beyond the T2Y rows.

## mhe1 (ts lane, main tree, Scene ON first, OFF checked): lkc1 "Left" item 4 / etk1 / t2y1 item 3 "after a multi-hit move ENDS" term LANDED (T2Y ON mass 1,514 -> 1,391, T2X ON 1,863 -> 1,795, T2 and T2X OFF unchanged)

**The ~17-row "transition pause" does not exist.** Labs `mhe1-{dk,tw,bm}-{a,b,c,d}-{on,off}` (`tools/integration/mhe1/makeLabs.py`: Double Kick / Twineedle / Bonemerang, each side first, followed by the other side's Water Gun and an end-turn Leftovers tick; Rattata / Shuckle L100): the engine's `HITXTIMES` print -> next used print is the ROM's (95 / 95, as oxr1 / etk1 already said of `MultiHitEnd`). What the T2Y s2736 d1 WATER_GUN +18 (and the lab dk-a +19) carried was the closing box of a completed NON-shape-A loop: it kept the 24-row text minimum and put the `HITXTIMES` print 18 - 19 rows late; the move after it inherited that.

**What landed (`battleResolutionPresentation.ts`, `hitAllLoopEmptyBoxTiming` and the message-timing handoff; no rules / damage / RNG / event-order change):**
1. `onFinal`: the Scene ON closing box of a completed non-shape-A loop (Double Kick, Fury Swipes, Double Slap, Comet Punch, Fury Attack, Bone Rush, Arm Thrust, Barrage) lasts to the `PrintStrings` print like shape A / mho1's OFF (ROM box exec -> HITXTIMES exec 15 rows), plus `MULTI_HIT_FINAL_BOX_PLAIN_BODY_ROWS` = 5 (6 gave +1; the box's `hp` tail now uses the message rows instead of the 28-row floor, so 5 gives the 28 -> 13 back).
2. `MULTI_HIT_RESULT_TO_HITS_PRINT_ROWS` = 4: after `BattleScript_MultiHitPrintStrings`' `resultmessage; waitmessage` the `HITXTIMES` print starts 4 rows later (ROM print 638 -> 727 = 21 + 1 + 64 + 3 script rows; lab dk-c). Scene OFF's chain after that print was already exact (dk-c-off Leftovers heal +3 with the +4 alone), so the OFF `HITXTIMES` hold gives the 4 rows back: the print is exact and the rest is as before.
3. `MULTI_HIT_LATER_HIT_BOX_ROWS` = 7: ROM `DoMultiHit+0x1b` repeats every 107 rows for every hit (T2X s7778 d9 Comet Punch x5: 156 / 263 / 370 / 477); the engine's hits 3+ ran 100 (hit 1 -> 2: 109). The old over-long final box hid that shortfall (base s7778 d9 was +1 by cancellation); the first version of the final-box fix made s7778 d9 -22 and T2X ON worse by 46 until this landed.

**Named ROM-faithful play change:** Scene ON completed non-shape-A multi-hit moves present a shorter closing box (the following "Hit N time(s)!" print and everything after it earlier by 18 - 19 rows in the typical case); hits 3+ of a long loop are 7 rows longer; the `HITXTIMES` print after a result message is 4 rows later (both scenes). Shape-A moves (Bonemerang, Twineedle, Triple Kick, Spike Cannon, Pin Missile) are untouched in ON.

**Labs before -> after** (`labCompare.sh --match-damage --max-seed 200`, mass): ON dk-a 226 -> 38, dk-b 226 -> 38, dk-c 15 -> 10, dk-d 527 -> 527 (NOSEED: the hand-written lab ignores the seed, damage differs, so its mass is not timing evidence); tw-a / b / c / d 162 / 54 / 26 / 26 and bm-a / b / c / d 58 / 58 / 22 / 22 unchanged (shape A, already exact up to the constants below). OFF (all 12 labs): SE mass 0 everywhere except dk-d-off 2 (NOSEED) and tw-a-off 2; dk-c-off PRINTS mass 3 -> 1 (the `HITXTIMES` print -4 -> 0).

**T2 / T2X / T2Y** (`rescoreAll.sh`, `soundScoreboard.py`; evidence `.integration/evidence/mhe1/{t2,t2x,t2y}-{on-,off-,}{base,after}`; 0 missing / 0 extra everywhere; exact / offset / mass): T2Y ON 1,988 / 586 / 1,514 -> 1,992 / 582 / 1,391; T2X ON 1,937 / 754 / 1,863 -> 1,942 / 749 / 1,795; T2X OFF 383 / 123 / 312 unchanged; T2 ON 4,589 / 1,288 / 1,965 and OFF 952 / 181 / 314 unchanged (no completed non-shape-A loop in those windows moves).

**Census** 0..199, both scenes, 022002354 vs 0e24faa12: eventsDigest + error identical 200 / 200 (ON and OFF); type sequences unchanged; ON 28 battles changed commands, OFF 22 (the later-hit +7 and the OFF `HITXTIMES` hold). Tests: every file importing the changed file that names multi-hit scripts, `tests/randomRoundSoak*`, `tests/lbrd.test.ts`, `tests/iu120*`, `tests/animation/live*` pass without a re-pin.

**Recipe sections LANDED by mhe1:** lkc1 "Left" item 4 (the transition pause after a multi-hit end: the term was the closing box, not a pause) and the "WATER_GUN +18 (T2Y s2736 d1)" bullet; etk1 / t2y1 item 3 (the Wrap tick) was already LANDED by etk2.

**Left**
1. After the foe's single hit the Leftovers item-heal chain is +8 / +9 in the ON labs (dk-a / b 38, tw-a 162; a separate known term, not touched).
2. Bonemerang / Twineedle keep a +2 constant per hit in ON (shape A, exact elsewhere); the first loop interval is +2 in every multi-hit lab (the 107-row period starts from hit 2).
3. T2X s7778 OFF d4: the SE after a multi-hit end stays +5 (an OFF chain after a faint, not in the labs).
4. `mhe1-dk-d-{on,off}` are NOSEED labs (hand-written APP_STAGES): damage-dependent rows are not evidence; rebuild them from a seed-matched lab if the Double Kick KO path needs a pin.
5. The player's own locked continuation turn (no press), +3 per turn in `lkc1-*-a` / `-c`: not attempted.
## frc1 (side lane: 01a / 01b re-rank, Scene ON Shell Bell KO -> send-in)

**Re-rank** (t2k10 `classes.py` windows over T2 + T2X + T2Y, both scenes; fbp1 one-row dismissPress gap windows excluded). Almost all 01a / 01b mass is D4-sized (party summary -1 / -2): left alone. The |step| >= 3 windows are small and mixed-sign: faint cry +-4 / 5 with no side or move correlation (the hit-to-cry gap is exact in ~95% of KOs), plus single windows. The one shared shape with a mechanism: Scene ON-only party summary (SE 114) 3-5 rows early after a KO followed by a Shell Bell heal chain (OFF exact in all six windows): T2 s2 d6 / d12, T2X s4774 d5 / d13, s4827 d1, T2Y s4287 d13.

**Landed (LANDED by frc1): ON Shell Bell heal after a KO that falls into GiveExp / send-in, hp tail +4 rows.** ROM chain: `FaintTarget` -> `MoveEnd` -> `BattleScript_ItemHealHP_Ret` (item SE 152 / 152 / 152 / 228 / 102, print, hp heal) -> `MoveEnd+0x6` -> `GiveExp` -> `HandleFaintedMon` -> `FaintedMonSendOutNew` (SE 114 = GiveExp + 19). The engine's hp command starts at ROM `+0x18` ex1 - 2 in ON (same as the non-KO hie1-shellbell labs); OFF's KO chain already starts ~4 rows later (calibrated), so only ON's summary came 4 rows before GiveExp. `SHELL_BELL_KO_SEND_IN_ON_HP_TIMING` (`src/engine/battleResolutionPresentation.ts`, `shellBellKoSendInHpTiming`) gives the heal's hp command `tailFrames` 3 + 4 when the next event is `draw-party-status-summary`; the summary lead keeps its `afterShellBellHeal` -6 for both timings.

Labs (`tools/battle-lab/frc1-shellbell-ko-sendin-{on,off}.json`, player Shell Bell holder, Rattata L5 first foe; `labCompare.sh`): ON mass 12 -> 0 (exact 12 -> 15 of 15), OFF 0 -> 0. The other 20 related labs (fnt2-shellbell-ko, hie1-shellbell / leftovers, etp1-shellbell, ihm1-sbell, issue129-shellbell, mechanic-shell-bell, shb1-holder-first, t13a-sbell, sbr1-loss-shellbell-ko) have identical SUMMARY lines before / after.

**T2 / T2X / T2Y** (`rescoreAll.sh`, `soundScoreboard.py`; `.integration/evidence/frc1/{t2,t2x,t2y}-{base,after}`; 0 missing / 0 extra), mass / exact: ON T2 1,965 -> 1,937 (4,589 -> 4,595 exact); T2X 1,863 -> 1,833 (1,937 -> 1,940); T2Y 1,514 -> 1,508 (1,988 unchanged). OFF unchanged in all three (T2 952 / 181 / 314; T2X 383 / 123 / 312; T2Y 382 / 80 / 188).

**Census** 0..199, both scenes: eventsDigest + error identical 200 / 200; OFF 0 changed battles, ON 16 battles with changed commands (timing only, no type-sequence change). Tests: importer files, `randomRoundSoak*`, `lbrd`, `test:gate` green; no pins moved.

**Left**
1. T2Y s3887 d96 ON -17 (party summary after an end-turn poison faint, OFF exact); s4392 d8 / d9 (cry -11, summary -6, both scenes); s2411 d18 Grudge -4 (both scenes).
2. Faint cry +-4 / 5 jitter (mixed sign, no rule found).
3. The foe-holder shape (opponent Shell Bell KOs the player) has no lab and no corpus window.
## ark1 (integration lane, Scene ON only): re-rank of the T2X / T2Y ON remainder; five shared presentation causes LANDED, each with a ROM lab

Presentation timing only (`src/engine/battleResolutionPresentation.ts`); no rule, damage, RNG or event-order change. Recipe items tagged LANDED by ark1: etk2 "Left" 2 (s3887 d40-42 only) and sse1 Next 4 (partly); the ON Overheat self drop that oxr1 left is the `a4d383ff6` row below. Labs `tools/battle-lab/ark1-*-{on,off}.json` (built by `tools/integration/ark1MakeLabs.py`); `labCompare.sh --match-damage` for the damage-dependent ones; `ark1-ohdrop2` needs its ROM seed 2 (its first SE / print rows are the evidence, the later turns miss differently).

| commit | mechanism (shared, not a per-move constant) | ROM lab, before -> after | T2X | T2Y | T2 |
|---|---|---|---|---|---|
| `7c1cdca51` | end-turn held-item animation after the FOE's faint-replacement send-in: lead 15 -> 1 (`HELD_ITEM_EFFECT_AFTER_FOE_SEND_IN_LEAD_FRAMES`) | `ark1-foesendleft{,2}-on` mass 70 -> 0 | 1,863 -> 1,803 | 1,664 -> 1,604 | 1,965 |
| `cac1d9cb9` | item heal after a hit-all loop's `printstring EMPTYSTRING3; waitmessage 1` box: starts 8 rows earlier (lead 15 -> 7; numeric `waitmessage N` + 3 rows, own-MoveEnd skip only) | `ark1-eqleft-on` 15 -> 0, `ark1-eqleftp-on` -> 5 (residual +/-1 prints) | 1,803 | 1,604 -> 1,524 | 1,965 |
| `a4d383ff6` | ON hit falling into its own `SAtkDown2` self drop (Overheat) starts 8 rows later, as Scene OFF already did (`hitSelfStatChangeHpTiming` in both scenes) | `ark1-ohdrop2-on` SE 245 -7 -> +1, print -9 -> -1 | 1,803 -> 1,663 | 1,524 | 1,965 |
| `9c5203572` | ON Speed Boost after a hit: chain 13 rows after the hp row, print hold +3, and the stat berry after Speed Boost's print 12 rows earlier (`HP_MOVEEND_SPEED_BOOST_TAIL_FRAMES_ON`, `HELD_ITEM_EFFECT_AFTER_SPEED_BOOST_PRINT_EARLY_ROWS`) | `ark1-sbhit2-on` mass 26 -> 0 (SE 18 / prints 6 exact) | 1,663 -> 1,591 | 1,524 | 1,965 |
| `77b7d08a2` | ON hit -> two MoveEnd rows -> end-turn item heal (`BattleScript_ItemHealHP_Ret` restarted): the hit's bar is floor-free (no 28-row `HP_TIMING` floor) and waits only the hit SE (`HP_ITEM_RESTART_SE_FIXED_ROWS` 54, the other item shape's `HP_ITEM_ANIMATION_SE_FIXED_ROWS` is 49) | `ark1-hitleft-on` mass 80 -> 0 (slower L8 foe's Seismic Toss, then the player's Leftovers; ROM seed matched) | 1,591 | 1,524 -> 1,447 | 1,965 |

Totals (`tools/audio/rescoreAll.sh`, `RESCORE_SCENES=on`, 0 missing / 0 extra): T2X ON 1,863 -> 1,591, T2Y ON 1,664 -> 1,447, T2 ON 1,965 -> 1,965. Census 0..199, both scenes, `9cb3aaac5` vs `77b7d08a2`: eventsDigest + error identical 200 / 200 (ON 45 battles change command timing, OFF 0). Checks: `npm run typecheck`, `npm run test:gate` (361 files / 2,851 tests), `npm run build` green; vitest (2 workers) hie1-3 / hie7 / hih1 / hic1 / opr1 / hpb3 / sa125 / fpr1 / tnl1 / randomRoundSoak* / lbrd / iu120RowsMirror / iu120UniversalRows green. Pins moved: `tests/hie7SendInResume.test.ts` (foe send-in lead 15 -> 1; ROM `ark1-foesendleft-on`, restart lead 1 matches the heal SE rows).

Tried and dropped: a lead-only helper for the hit -> MoveEnd -> item shape (T2 regressed to 2,115 / 2,215), the hp floor removal without the SE gate (lab mass 80 -> 110), the SE gate with fixed rows 44 (wrong direction, lab mass 100; 54 gives 0).

**Left (T2X / T2Y ON, `big3.py` |step| >= 3, lkc1-owned windows excluded).** (1) T2Y party-summary `ctl-chain:114`: -16 (s3887 d96), -6 (s6449 d1, s4392 d9, s9709 d4), -3 (s4287 d13). (2) T2Y `gen:165` s2736 and `stat:239` +3 after Dragon Dance. (3) T2X Comet Punch s7778 d9 -5, `gen:180` +5 (s4827), Mirror Coat -7 (s4774), `gen:219` -19 (s6687 d7), `gen:152` s5654 d24 -8, Poison Fang +7, d20 / d30 -6 after Dig. (4) `ark1-ohdrop2`'s later turns diverge from the ROM (only its first SE / print rows are meaningful). (5) The `ark1-hitleft` lab covers Scene ON only; the ON Tackle body adapter is still missing (the first Speed Boost lab with Tackle was unusable). s9709 d12 `ctl-chain:90` is fixed by `77b7d08a2`.

## t2z1 (integration lane, measurement only): third held-out corpus T2Z, 12 fresh seeds per scene, current engine scored; nothing landed

Base `31798491a` (master tip after etk1 / etk2 / mhe1 / frc1). **No `src/` or `tests/` change** (`git diff -- src tests` empty; no test:gate / build / census / labs were run because nothing in the engine moved). The brief's "T2X" corpus name means T2Z here (T2X already exists; T2Z is the new one). Evidence (git-ignored): `.integration/evidence/t2z1/` (`corpus/` the ROM captures with `on.seeds` / `off.seeds`, `t2z/` `t2y/` `t2x/` `t2/` the four rescores, `<d>-{on,off}-scoreboard.{txt,json}`, `an*/` the t2k4 chains, `classes*.txt`, `detail-*`, `permove-*`, `repeats-*`, `bigwin*.txt`, `big3*.txt` (unsuffixed = T2Z, `-t2y` `-t2x` `-t2` = the others), `an/p/on/SEED-dN.cmp.txt` the probes). Tools: `tools/integration/t2z1/` (`drawSeeds.py`, `candidates.txt`, `runq.sh`, `on.seeds`, `off.seeds`, `d4share.py`). The supervisor can re-score any later engine with `tools/audio/rescoreAll.sh OUT .integration/evidence/t2z1/corpus` unchanged.

**Method.** Draw: `random.Random(20261128)` over 1..9999, skipping Brain seeds (`seed % 49` in {26, 33}), the T2, T2X and T2Y seeds and duplicates (`drawSeeds.py 60` -> `candidates.txt`, draw order). Capture exactly as T2 / T2X / T2Y: `runq.sh` runs the `romDriveSeed.sh` chain per seed (kept only if stop = outcome, all states matched, no divergence, frozen timeline = drive) and then the `aud248RunSeed.sh` sound pass (500-frame tail). All 12 first candidates aligned in both scenes (no stall, no reject): `235 932 1564 1571 1877 3815 5877 5897 6395 6454 7552 8986`. Score: `rescoreAll.sh` on T2Z, T2Y, T2X and T2 with the same engine (per-scene symlink dirs for `soundScoreboard.py`), then the t2k4 chain (`cmd.sh`, `attr.py`) and the t2k10 / t2k11 / t2k12 / t2k14 tools, `d4share.py`, and `t2k4/probe.sh` for the ROM rows below.

**(1) Totals, four corpora, same engine (exact / offset / missing / extra / mass).**

| corpus | scene | exact | offset | missing | extra | mass | matched rows | mass / matched |
|---|---|---|---|---|---|---|---|---|
| T2 (25 / 24 seeds) | ON | 4,595 | 1,282 | 0 | 0 | 1,937 | 5,877 | 0.33 |
| T2 | OFF | 952 | 181 | 0 | 0 | 314 | 1,133 | 0.28 |
| T2X (12) | ON | 1,945 | 746 | 0 | 0 | 1,765 | 2,691 | 0.66 |
| T2X | OFF | 383 | 123 | 0 | 0 | 312 | 506 | 0.62 |
| T2Y (12) | ON | 1,992 | 582 | 0 | 0 | 1,385 | 2,574 | 0.54 |
| T2Y | OFF | 382 | 80 | 0 | 0 | 188 | 462 | 0.41 |
| **T2Z (12)** | **ON** | **2,036** | **982** | **0** | **0** | **3,541** | **3,018** | **1.17** |
| **T2Z** | **OFF** | **454** | **98** | **0** | **0** | **257** | **552** | **0.47** |

Does T2Z look like T2? On event parity yes (no missing / extra in any corpus, ON or OFF). On timing it is worse than every earlier corpus in ON: 3.5x T2's mass per matched row (1.17 vs 0.33), 1.8x T2X and 2.2x T2Y, which the fix lanes had pulled to 0.66 / 0.54. OFF is 1.7x T2 (0.47 vs 0.28) and in T2X / T2Y's band. T2Z ON is concentrated: three seeds carry about 56% of the mass (s6395 about 890, s1564 about 560, s1571 about 530; `bigwin.txt`), and the mass in them is mostly offsets carried through an end-of-turn Leech Seed drain, so each upstream cause below is multiplied.

**D4 share (|step| <= 2, the VBlank-phase size; `d4share.py`).**

| corpus | scene | D4 share | D4 mass |
|---|---|---|---|
| T2 | ON | 79% | 1,539 |
| T2 | OFF | 61% | 193 |
| T2X | ON | 48% | 839 |
| T2X | OFF | 37% | 115 |
| T2Y | ON | 44% | 607 |
| T2Y | OFF | 46% | 87 |
| T2Z | ON | 56% | 1,969 |
| T2Z | OFF | 48% | 123 |

T2Z's D4 mass is the biggest of any held-out corpus (1,969 ON), but only because it has the most windows (232 windows of |step| <= 2); its non-D4 mass (1,572 ON: 580 at |step| 3-5, 992 above 5) is also the biggest. D4 is not the next lever on T2Z either.

**(2) Class table (t2k10 classes; mass / windows; "clean" = windows that start with no carried offset).**

| class | T2Z ON | win | clean | T2Z OFF | win | T2Y ON | T2X ON | T2 ON |
|---|---|---|---|---|---|---|---|---|
| 05 end-of-turn tick / status animation | 1,264 | 36 | 216 | 0 | 0 | 93 | 274 | 148 |
| 07a move body first row (per-move constant) | 1,136 | 111 | 877 | 0 | 0 | 654 | 736 | 844 |
| 02 held-item / berry chain | 530 | 21 | 310 | 0 | 0 | 265 | 235 | 275 |
| 01b send-in / recall / party summary | 183 | 25 | 60 | 51 | 15 | 131 | 78 | 75 |
| 03 hit SE 12 / 13 / 14 | 163 | 64 | 50 | 79 | 27 | 100 | 127 | 259 |
| 01a faint chain | 124 | 7 | 22 | 69 | 7 | 60 | 20 | 46 |
| 08 stat SE 239 / 245 | 48 | 12 | 42 | 42 | 11 | 42 | 135 | 42 |
| 06 two-turn charge | 34 | 11 | 22 | 0 | 0 | 16 | 42 | 81 |
| 07b status-application body | 28 | 3 | 13 | 0 | 0 | 3 | 90 | 77 |
| 09 SE 90 / hp command | 28 | 13 | 14 | 16 | 3 | 15 | 28 | 15 |
| 04 Focus Punch | 3 | 1 | 3 | 0 | 0 | 4 | 0 | 73 |
| TOTAL | 3,541 | | | 257 | | 1,385 | 1,765 | 1,937 |

What is new relative to T2: class 05 is 36% of T2Z ON (T2 8%). Only 216 of its 1,264 is clean-start: the rest is the Leech Seed drain (`gen:180`, 10 rows per tick) carrying an offset from a hit / heal / miss before it (s6395 d13 / d17 / d20 -18 x 170 each, s1571 d10 / d22 +8 and d14 / d18 +5, s1564 d17 -22 at the Thrash confusion, `gen:176`). Class 07a is 1,136 against T2's 844 over about half the matched rows, 77% of it clean-start (per-move constants), but with new moves (below). Class 01a is 124 ON / 69 OFF (T2 46 / 38): faint cries and the party summary after a Leech Seed / Fly faint. OFF is dominated by 03 (79), 01a (69), 01b (51) and 08 (42).

**|step| >= 3 windows by cause (T2Z, `bigwin.txt` / `big3.txt`; engine - ROM, negative = engine early; mass in rows).**

ON:
- **Second-turn Fly miss, then carried (s6395 d13 / d17 / d20 / d21): about 890 mass.** The turn's Fly second turn is a miss (`SemiInvulnerableMiss`); every following row is -17 / -18: item heal SE 152 -18 (d13, d17: 90 own + 170 drain tail each), Light Screen first row -18 (d20: 108 own + 170 tail), faint cry -10 and party summary -8 (d21).
- **Rampage-end confusion (s1564 d17): 268.** Petal Dance's hit row -3, then `gen:176` (SE 176 x 6) -22 with a 115 tail; the following berry-cure confusion item chain rides on it.
- **Held-item heal after a damaging hit (s1571 d10 +8, d14 +5, d18 +5, d22 +7; about 400 own, plus the drain tail).** The ROM item chain is later than the engine's by 5-8 rows; the carried drain (`gen:180` 90 / 60 / 60 / 90 tails) is on top.
- **Per-move body constants:** TRI_ATTACK -5 over 22 rows (s3815 d14, 110), SCARY_FACE -4 over 30 rows (s1564 d2, 120), SLUDGE_BOMB -3 over 19 rows (s5877 d1, 57), CROSS_CHOP -7 over 10 rows (s5897 d2, 50), OVERHEAT SE 147 -3 over 4 rows at 7 windows (s235 d2 / d4 / d10, s7552 d8 / d28 / d36; about 93 plus the following hit +3 and stat 245 -4 .. -7: s235 d4 110, d10 86, d2 55), SHADOW_BALL -3 (s3815 d1 53, d6 45), SCREECH -7 (s1564 d1, 33), ENDEAVOR -3, CRUNCH -10 (s6454 d16, 27), DOUBLE_EDGE -6, EARTHQUAKE -5 right after DIG and its hit +6 (s1571 d22; foe-side -4 s3815 d17), Dig +15 (s1571 d26).
- **Faint / party summary:** `ctl-chain:114@party-summary` -14 (s1877 d1, 72), -8 (s6395 d21), -6 (s235 d5), `cry@faint` -18 (s235 d4), -10 (s6395 d21), switch-out -17 (s1571 d28), `ctl-chain:90@hp` +7 (s1571 d19), `ctl-chain:114` +4 (s1564 d2).
- **Poison / burn tick:** `gen:148` -9 (s1564 d11, after an item heal hp: etk1 / etk2 land that, this one is still -9, 48) and -7 (s1564 d9, after a Sludge hit, 36); Leech Seed drain `gen:180` -4 (s5877 d4, 40).

OFF (all small, 257 total): `cry@faint` +10 / +7 (s1571 d22, s6395 d21), party summary -8 / -6 (s6395 d21, s235 d5), `ctl-chain:15@switch-out` +8 (s235 d10), stat 245 after a hit -3 .. -5 (s235 d2 / d4: Overheat's self drop), hit SE 14 -7 (s5897 d2, Cross Chop), `ctl-chain:90@hp` +7 (s1571 d19).

**(3) Missing / extra.** None in T2Z, T2Y, T2X or T2 (ON and OFF): every ROM sound row has an engine row and vice versa. There is no event-parity gap to report.

**Probes (ROM `script` rows vs engine cmdtrace, `tools/integration/t2k4/probe.sh`; frames from the segment's commit; `an/p/on/`).**
- **s6395 d13 / d20 (Fly second-turn miss, ON).** ROM: `EffectSemiInvulnerable+0x0` 6, `SecondTurnSemiInvulnerable` 7, `SemiInvulnerableTryHit` 13, `SemiInvulnerableMiss` 14, `PrintMoveMissed+0x0` 16 / `+0x1 ex2` 17 .. 35, `MoveMissedPause+0x0` 36, `MoveMissed+0x0` 68, `+0x2 ex2` 70 .. 95, `MoveEnd+0x0` 160. Engine: the message command 1.1 at 53, the miss animation at 141, its last message at 153. The next move's rows are 18 early: d20 Light Screen `EffectLightScreen+0x2 ex1` 170 ROM, engine move-animation 179 against ROM 197 (-18), SE 207 vs 225; d13 `ItemHealHP_End2+0x0` 368 ROM, engine SE 152 360 vs ROM 378 (-18), SE 228 456 vs 474, SE 102 528 vs 546. The Fly charge turn itself is exact (s6395 d21: `FirstTurnFly` 9, SE 158 at 25 both sides), so the lead is in the miss chain's tail. Leech Seed's turn-end `PrintAndUpdateHp+0x23` rows before it are 26-29 before commit in both.
- **s1564 d17 (Petal Dance end, `BattleScript_ThrashConfuses`, ON).** ROM `ThrashConfuses+0x0` 729, `+0x7 ex2` 730, SE 176 at 733, 747, 761, 775, 789, 803 (SE_M_DIZZY_PUNCH), `+0x7 ex0` 830, `+0xa` 831 .. 872, then the berry cure `BerryCureConfusionEnd2+0x0` 939, `Ret+0x7 ex2` 941, SE 152 at 949. Engine: status-animation CONFUSION command at 705, SE 176 at 708 .. 778 (-25 on the first), message at 805, held-item command at 909.
- **s1571 d10 (Earthquake, then Shell-Bell-type item heal, ON).** ROM `MoveEnd+0x0` 379, `EffectEarthquake+0x0` 386, `+0x2 ex1` 388 .. 412; `ItemHealHP_End2+0x0` 799, `Ret+0x0` 800, `Ret+0x7 ex1` 801, SE 152 at 809 / 841 / 873. Engine: HELD_ITEM_EFFECT general-animation command at 794 (min 229), SE 152 at 817 / 849 / 881 (+8). The command starts 5 rows before `End2` and the SE age after it is 8 rows too long; d14 / d18 (+5) are the same chain after a different hit.
- **s5897 d2 (Cross Chop, ON).** ROM `HitFromAtkAnimation+0x1 ex2` 553, SE 140 (MEGA_KICK) at 565, SE 136 (RAZOR_WIND) at 607; engine SE 140 at 560, SE 136 at 602 (-5 each; the `bigwin` step on the first row is -7).
- **s6395 d21 (Leech Seed faint, ON).** ROM `FaintAttacker+0x0` 644, SE 16 at 711, `LeechSeedTurnPrintAndUpdateHp+0x1c` 764, `GiveExp` 768, SE 114 (party summary) at 785, `FaintedMonSendOutNew+0x0` 784, ball open SE 15 at 940. Engine: faint command 632, SE 16 at 701 (-10), party-summary command 744 with SE 114 at 767 (-18), SE 15 at 922 (-18).

**(4) Next (ranked; classes T2 does not contain, except where noted).**

1. **ON Fly second-turn miss chain ends 17-18 rows early** (s6395 d13 / d17 / d20 / d21; about 890 mass including drain tails; T2 / T2X / T2Y have no Fly miss on the locked second turn). ROM rows above: `SemiInvulnerableMiss` 14 -> `PrintMoveMissed` 16 -> `MoveMissedPause` 36 -> `MoveMissed` 68 -> `MoveEnd` 160; engine's chain ends at 153 and the next print / animation is -18. Suspected site: the Scene ON missed-move chain in `src/engine/battleResolutionPresentation.ts` (the off108 `sourcePauseUsedMoveHoldFrames` pause and the MoveMissed message row counts, near `NO_EFFECT_ATTACKANIMATION_HOLD_LABELS`) for the `SemiInvulnerableMiss` path; which row count is short (the pause at 36 -> 68 or the MoveMissed message at 70 -> 95) is not isolated, only the 18-row total (suspicion, not measured). Expected delta: ON about -700 .. -850 (one seed, four windows; the Light Screen first row and the item SEs both follow).
2. **ON held-item heal after a damaging hit: +5 .. +8 per chain** (s1571 d10 +8, d22 +7, d14 / d18 +5; about 400 own + the carried drain tails, about 600 in total). ROM: `ItemHealHP_End2+0x0` 799 -> `Ret+0x0` 800 -> SE 152 at 809, engine command 794 and SE 152 at 817. Site: HELD_ITEM_EFFECT SE age (`moveAnimSounds.ts` ~411) and the lead for a heal that follows a hit move (etk2 landed the second heal of an end turn; this is the first heal after a hit, so a different lead). Expected delta: ON -350 .. -550.
3. **ON rampage-end confusion `BattleScript_ThrashConfuses`: -22 .. -25** (s1564 d17: Petal Dance / Thrash; 268 mass + the berry-cure confusion item chain). ROM `ThrashConfuses+0x0` 729 -> SE 176 at 733; engine command 705 and SE 176 at 708. Site: the CONFUSION status-animation command lead after a rampage's last hit in `battleResolutionPresentation.ts` (no ROM-row lead for `BattleScript_ThrashConfuses` today; lkc1 only did the used-print lead for locked continuations). Expected delta: ON -250 .. -300. One window, so confirm with a Thrash lab first.
4. **[LANDED by trb1, see "trb1"]** **ON secondary-effect status animation after a hit (Tri Attack burn / paralysis / freeze, `BattleScript_MoveEffectBurn`): -5 over 22 rows** (s3815 d14, 110 mass; the ROM `MoveEffectBurn` rows were not probed, the engine rows are only from the class table; s5897 d2's Poison Hit tail SEs, by contrast, are exact). Site: per-move lead for TRI_ATTACK in `moveAnimSounds.ts`. Expected delta: ON -110.
5. **ON per-move body constants** (class 07a, mostly new moves): OVERHEAT SE 147 -3 (LANDED by ohs1; 7 windows, 93, plus the hit +3 and OFF / ON stat 245 -3 .. -7: s235 d2 / d4 / d10, about 230 across), SCARY_FACE -4 (120), CROSS_CHOP -5 / -7 (62 ON + 21 OFF), SLUDGE_BOMB -3 (57), SHADOW_BALL -3 (98, also T2X s520 d4), SCREECH -7 (33), CRUNCH -10 (27), DOUBLE_EDGE -6 (18), EARTHQUAKE -5 / +6 after DIG (about 15), Dig +15 (12). Site: `moveAnimSounds.ts` per-move body lead tables (T2's 07a family: new moves, not a new kind). Expected delta: ON -500 .. -700 if the table rows are fitted from the ROM; OFF about -40 (Overheat stat 245, Cross Chop hit SE 14).
6. **Faint -> party summary / switch-out ON -8 .. -18, `cry@faint` ON -10 / -18 and OFF +7 / +10** (s1877 d1 -14, s6395 d21 -8 / -18, s1571 d28 -17, s235 d4 -18 / d5 -6; about 250 ON, about 60 OFF). ROM: `FaintAttacker+0x0` 644 -> SE 16 at 711 -> `GiveExp` 768 -> SE 114 at 785, engine SE 16 at 701 and SE 114 at 767. This is the t2y1 "small" party summary lead (s3887 d96 -16) on a larger sample: the summary after a faint through Leech Seed / end-of-turn faint is 16-18 early, the cry is mixed-sign. Site: the party-summary lead after a faint in `battleResolutionPresentation.ts`. Expected delta: ON -150 .. -250.

Small, unranked: `gen:148` -9 after an item heal (s1564 d11, 48) and -7 after a Sludge hit (s1564 d9, 36), `gen:180` -4 (s5877 d4, 40), `ctl-chain:90@hp` +7 (s1571 d19, both scenes), OFF switch-out +8 (s235 d10), s235 d0 THUNDER_WAVE -8 / +11, MOONLIGHT +4 (s1564 d21 / d29).

**Scratch measurement.** None: items 1 and 2 share a lead site in the Scene ON item / missed-move chain and the probes above are the evidence; no `recipe.patch` was left. The worker had 150 minutes, measurement only, and chose the corpus + ranked ROM rows over a speculative edit.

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
- Poison Point / poison with an effectiveness message between hp and status (psn2-point-eff-on): the status command needs +5 (ROM message end 289 -> `MoveEnd+0x0` 291 -> `ApplySecondaryEffect+0x0` 293 -> `MoveEffectPoison+0x0` 295 -> SE 296; engine was 5 early). A commit made it ROM-exact but `tests/sag130StatusSeGate.test.ts` (seed 446 PSN opponent inflicted, ON - OFF 78 vs 73) pins the status command at 2 rows, so it was reverted; patch `.integration/evidence/psn2/pointeff-commit.patch`. Re-pin sag130 with the ROM rows to land it.
- **LANDED by psn3** (see the "psn3" section; the patches were removed from tools/integration/psn2/): Scene OFF secondary Poison / Toxic print is 7 rows early (neutral Sludge Bomb / Poison Fang; 2 early after an effectiveness message): `burnFreezeNext` excludes OFF. Variant: OFF 5-row tail + 2 rows ahead of the status command made all five OFF labs ROM-exact (`+0x0` 280 -> `+0x7` print 283; next-action SE 13 at 460 / 462 / 405 / 360 / 438) and moved the OFF corpora mass t2 305 -> 298, t2x 312 -> 308, t2y 188 -> 177, t2z 239 -> 218, t2w 228 -> 220 (0 missing / 0 extra), but `sa125StatusAnimationCommand` and `sag130StatusSeGate` pin ON - OFF = the animation's controller rows around a 2-row OFF status command, and the variants broke them (+2 on the status: ON - OFF 71 vs 73; +2 ahead of it: PSN anchors lost). Reverted; patches `off-variant1-commit.patch` / `off-variant2-uncommitted.patch`.
- After a berry cure the next action is 2 rows early (Lum and Pecha, SE 238 at 990 vs 988); Poison Fang body (`liveMoveAnimation.ts` case 305: 104) is a constant 2 rows short (fang-neutral-on 7 exact / 18 offset).
- Not run in this step (time cap): `npm run test:gate`, `npm run build` (typecheck was green on the pre-revert tree).

## psn3 (S11 sound timing, ISSUES #219; ts lane, Scene OFF first, ON checked): psn2's Scene OFF secondary Poison / Toxic recipe landed

**LANDED by psn3** (psn2 "Left", first bullet of the OFF recipe; the committed variant, hand-merged because master had moved: `git apply --check` failed on 2 hunks after 3adaba8a9):
- `battleResolutionPresentation.ts` `applyHpHitTails`: `poisonOffNext` (Scene OFF, hit, `leads.poisonSecondaryNext`, `status` + message next) takes the same 5-row `seteffectwithchance` tail as BRN / FRZ / PSN ON (Poison Point: the 10-row tail), and `SCENE_OFF_POISON_STATUS_EXTRA_ROWS = 2` rides on the `status` command (also after an effectiveness message, where Poison Point's +5 term is added OFF only). `poisonSecondaryNext` now also sees the `BattleScript_MoveEffectPoison` / `Toxic` message within 3 events (OFF has no status animation). Scene ON code path untouched (the ON point-eff +5 of psn2 "Left" stays open).
- ROM labs (labCompare `--scene off --match-damage`, reused psn2 ROM captures; point-eff-off engine seed 2): psn2-{sludge-neutral,sludge-se,fang-neutral,point,point-eff}-off all ROM-exact (SE 13 of the next action at 460 / 462 / 405 / 360 / 438; prints exact 4 / 5 / 4 / 4 / 5, 0 missing / 0 extra, mass 0; before: print 7 rows early, measured in psn2). Pinned by the OFF case of `tests/psn2PoisonLabs.test.ts`.
- Named PSN / TOX OFF exception in `tests/sa125StatusAnimationCommand.test.ts` (anchors + SA3) and `tests/sag130StatusSeGate.test.ts`: these pin ON - OFF = the animation's controller rows around a 2-row OFF `status`, so they read the OFF poison `status` command (status1 & 0x8) at 2 rows and the OFF hp row before it (bar + 1 + tail 5 / 10, no 28-row floor) at the floor, like the ON hp. Nothing else loosened (sa125 182 anchored / 34 unanchored as before; sag130 184 anchored, 20 gated, the PSN gated classes covered again: contact-ability|PSN|opponent 5 / 1, hit-secondary|PSN). The ROM rows these cases now match are the five psn2 OFF labs above (e.g. psn2-point-eff-off +0x0 -> print row, SE 13 at 438; seed 446 #0 PSN opponent: OFF status 9 rows = 2 + 5 + 2).
- Corpora (tools/audio/rescoreAll.sh, mass, 0 missing / 0 extra everywhere): Scene OFF T2 305 -> 298, T2X 312 -> 308, T2Y 188 -> 177, T2Z 239 -> 218, T2W 228 -> 220. Scene ON identical to base on T2 1827, T2X 1397, T2Y 904, T2Z 1467 (base re-scored on the same tree), T2W 2594 (= psn2). Census 0..199: eventsDigest identical both scenes (ON commands byte-identical; OFF 13 / 200 battles' commands changed, 0 type-sequence changes).
- Evidence: `.integration/evidence/psn3/`.

**Left:** the Scene ON point-eff +5 (status command after an effectiveness message; needs sag130 re-pinned with the ON ROM rows), the after-berry-cure +2, the Poison Fang body (psn2 "Left").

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

## asr1 (integration lane, measurement only): the foe AI's voluntary switch-out recall behind a Substitute (t2v1 "Next 3"); source-named term found, recipe ready, nothing landed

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
