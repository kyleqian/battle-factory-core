# aud251: S11 (audio) T2 scoreboard refresh (measurement + one controller fix)

Tested tree: `466ad7724` (tree `683edf05c`), oracles Battle Scene ON `:8012` / OFF `:8014`. Evidence (ignored dir): `.integration/evidence/aud251/` =
`chain/<seed>-<scene>.{req,setup,engine,drive,frozen,tl,cmp,snd}.json` (T2 runs), `chain/summary.log`, `scoreboard.{txt,json}` (first pass, no tail), `scoreboard4.{txt,json}` (final, with tail), `toprows.txt`, `tail/` (Part 2 ROM windows).
Baseline: `docs/aud248-s11-scoreboard.md` (tree `3bf10bbcf`, its Part 1 table). Since then: aud248 Part 2 (stat-change SE emitter), aud249 / aud250 (general
animation SEs), aud242h-l (move-SE lifetimes), cry2 (cry-task samples), psn2.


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

## aic1m (2026-11-23): s8108 k0 / k1 (SE 5 -> SE 114 +10 / +4) are the weather loop that finishes after the KO, not the AI replacement choice (measurement only; no `src/` / `tests/` change)

Evidence (git-ignored, main tree): `.integration/evidence/aic1m/` (`p/on/8108-d5.cmp.txt` k0, `8108-d30.cmp.txt` k1, `830-d6`, `5063-d47`, `1028-d10` `.cmp.txt` controls: `probe.sh --force` + `hcr3mCmp` rows from the commit; input `t2final-20261123`). New tool: `tools/integration/t2k4/aic1m.py CMP.txt` (one line per ROM SE 16: press (SE 5) -> end of the faint print script -> `GiveExp` -> `HandleFaintedMon` -> `TryChoose` -> `SendOutNew` -> SE 114, the weather-loop rows in between, and TryChoose -> SendOut).

**fsl1m's guess is refuted.** The ROM's choice in both legs costs exactly what fch1 gives: `FaintedMonTryChoose+0x0` -> `FaintedMonSendOutNew+0x0` is **7** in k0 and **7** in k1 (base 6 + extra 1), and the engine's `party-summary` lead is 24 = 23 + 1 in both (`fsl1m/cmds`, `5843` and `28370`). The ROM's TryChoose -> SendOut over the controls is 6..8 (s165 7, s3738 8, s310 6, 830 8, 1028 10 = the wide-read case); no leg shows a choice beyond fch1's 0..4 cap except the 10 of 1028 k2 (+4 extra, engine +2 there). So the candidate set (party size, move count, type checks) is not what the two legs differ in; I did not trace `GetMostSuitableMonToSwitchInto`'s reads (the hcr3m probe samples the script state, not the AI's calls), and did not need to.

**What differs: both are weather KOs** (`BattleScript_FaintAttacker` entered from `BattleScript_DamagingWeatherLoop+0x35` `tryfaintmon BS_ATTACKER`; sandstorm, the player's Armaldo is immune). After the faint print returns the script re-enters the loop (`battle_scripts_1.s:3205-3224`: `checkteamslost` -> `Increment` -> `jumpifbytenotequal gBattleCommunication, gBattlersCount, Loop` -> `ContinuesEnd` -> `end2`) and only then reaches `GiveExp`. Press = SE 5, frames from the press (ROM):

| leg | faint script end | loop rows (frame offset from the press) | GiveExp | Handle | TryChoose | SendOutNew | SE 114 | TryChoose -> SendOut |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| s8108 k0 (d5, SE 16 1389, press 1436) | +2 | Loop+0x3c +3, Increment +4, **Loop+0 +7, Increment +10**, ContinuesEnd +13 | +17 | +23 | +26 | +33 | **+34** | 7 |
| s8108 k1 (d30, SE 16 1157, press 1202) | +2 | Loop+0x3c +3, Increment +4, ContinuesEnd +7 | +11 | +17 | +20 | +27 | **+28** | 7 |
| s165 d22 (`FaintTarget`, no weather) | +2 | - | +9 | +15 | +18 | +25 | +26 | 7 |
| s3738 d38 (`FaintTarget`) | +2 | - | +9 | +15 | +18 | +26 | +27 | 8 |
| s310 d17 (`FaintAttacker`, no weather) | +2 | - | +7 | +13 | +16 | +22 | +23 | 6 |

From the faint script's end to `GiveExp` the controls take 5..9 (7 `FaintTarget`; 5 s310; 9 s5063 k1 = a Struggle recoil `RecoilEnd` -> `MoveEnd` path, not weather); k1 takes 9 (the loop's tail for a last-in-turn-order battler: +1 `Increment`, +3 `ContinuesEnd`, +4 to `GiveExp`... 9 = 1 + 1 + 3 + 4); **k0 takes 15 = k1 + 6**: the foe was first in `gBattlerByTurnOrder`, so the loop runs one more iteration (the immune player, `weatherdamage` -> 0 -> `jumpifword ... Increment`: Increment -> Loop+0 3 rows, Loop+0 -> Increment 3 rows) before `ContinuesEnd`. Everything after `GiveExp` is the same in all rows (6 + 3 + choice + 1). The engine's lead of 23 is the plain-KO chain (`GiveExp` ~6 after the print's end, `OPPONENT_SUMMARY_FAINT_LEAD_FRAMES`), with no term for the loop, so the engine is 24 where the ROM is 28 / 34: residual 4 / 10 = the weather tail (3 over the 6-row plain chain for a last battler, +6 per further battler) + the usual 1 of the leg-vs-lead offset (the table's other 29 legs sit at -1..+2).

**Recipe (not landed).** `src/engine/battleResolutionPresentation.ts:6797` (the `party-summary` builder's `opponentPartySummaryDrawTiming(lastFaintBattler === 1, ..., choiceExtra, afterShellBellHeal)` call): when the faint that set `lastFaintBattler` came from `BattleScript_DamagingWeatherLoop` (the faint event's provenance; `DAMAGING_WEATHER_LOOP_SCRIPT` is already the constant at `:1552` for the hit-sound / hp rows), add a `weatherTailFrames` argument to `opponentPartySummaryDrawTiming` (`src/engine/midBattleOpponentPartySummaryTiming.ts:27`, `leadFrames = 23 + choiceExtra + weatherTail`) of **3 + 6 * n**, n = the number of battlers after the fainted foe in `rules.battlerByTurnOrder` (singles: 0 when the foe is second, 1 when it is first; `battleScriptDamagingWeatherOpcode.ts:166` reads that array). A later battler that IS damaged adds its own `message` / `hit-animation` / `hp` commands (already emitted), so only the undamaged iterations need the 6. Expected: k0 +10 -> 0 (+1 residue), k1 +4 -> 0 (+1); 14 rows of fsl1m's leg table, and every later row of those two windows (ball-open SE 15 and after) moves with the leg. Only two legs of 31 in the 25 ON seeds; the breadth in the 200-seed census (faint events with weather provenance) is not counted, so the global mass is small and unmeasured. OFF is untouched by the leg (30 legs, 13 exact; s97 k2 +7 not looked at here).

**Not found / next.** The residual +2 legs (1028 k2 +2: its choice is 10 = 4 extra against the engine's 2; 830 k1 +2: choice 8 = 2 extra) are the known fch1 read-count error band, not weather. Whether k0's foe was first in turn order by speed was not re-derived from the engine's `battlerByTurnOrder` (inferred from the extra undamaged iteration in the ROM rows).

## ldw1 (2026-11-23): the Scene ON Leech Seed drain launches on its exec row after a weather tick or the opponent's send-in (lag 0, command 9 rows shorter)

Evidence (git-ignored): `.integration/evidence/ldw1/` (`lab-base` / `lab-after` pin labs, `lab-w-*` / `lab-f-*` new labs, `t2-base` / `t2-after` + `score-*.txt`, `p/on/` probes of s319 d18 / s648 d10 / d12, `cen/` census, `drainrows.py` = per-window SE 180 / 179 / 142 offsets of a rescore dir).

**Cause (source).** `BattleScript_LeechSeedTurnDrain+0x7` (`playanimation BS_ATTACKER, B_ANIM_LEECH_SEED_DRAIN`) goes through `HandleBattleAnimation`, which is gated by `IsBattleSEPlaying` (battle_gfx_sfx_util.c:554), so the animation starts at max(script row, end of the SE still playing). After a hit that SE is the effectiveness SE (sep1: 12 = 18 rows, 13 = 73, 14 = 88). After a weather-continues general animation or a send-in `Cmd_end` has already drained the script's own SE, nothing is pending and the lag is 0: ROM exec -> SE 180 is +27 (not the +36 the engine used = 7 + 2 + 27). The engine drain command is calibrated for start = exec - 9 (the Recover / Light Screen print lead 7 + 2); in these two contexts the command starts at the exec row, so the command is also 9 rows shorter.

**Rule (`src/engine/battleResolutionPresentation.ts`, `LEECH_SEED_DRAIN_IDLE_CONTROLLER_EARLY_ROWS = 9`).** `afterIdleController`: the seeded-drain command follows a weather-continues general animation (Sun; Hail / Sandstorm see below) or a `switch-in` of battler 1 (the opponent's faint replacement) -> `launchLagFrames: 0` and `minimumFrames - 9`. Other contexts keep their lag (print 9, hit = sep1's remaining SE, player send-in 0 = hie7).

**Numbers.**
- Labs: new `etp3-{sunls3,haills3,sandls3,foesendls2}-{on,off}` (`etp1MakeLabs.py`). etp3-sunls3-on mass 180 -> 0 (34 / 34 exact; SE 180 / 179 912 / 1025, 2915 / 3028 = ROM); etp3-foesendls2-on mass 106 -> 36 (SE 180 668 exact, turn 2 -1: 2629 vs 2630; the drain print was +9 late, now exact). Pins unchanged before -> after: etp1-leechseed(c/2)-on, aud250-leechseed-*, lse1-leechseed-player-on, hie1-*, etp3-recoverls4-on (mass 24), etp3-morningsunls2-on (2360), etp1-sun-on.
- T2 ON (25 seeds, 0 missing / 0 extra): mass 8,684 -> 8,344 (-340); exact 3,251 -> 3,281, offset 2,626 -> 2,596; move-animation SE 6,981 -> 6,641, battle-controller unchanged (1,116).
- Census 0..199 (fe5ffd11f vs HEAD): eventsDigest + error identical 200/200 in both scenes; Scene OFF 200 battles' commands identical; Scene ON 199 identical / 1 changed (timing only).
- Tests: `tests/ldw1IdleControllerSeedDrain.test.ts` (new: sunls3 912 / 2915 and 1025 / 3028, foesendls2 2629 / 2742 = ROM 2630 / 2743 - 1, recoverls4 520 / 1708 stays); no existing pin moved. All 109 other importers of battleResolutionPresentation.ts + sep1* / etp* / hie* / aud249 / randomRoundSoak / lbrd pass; `npm run typecheck`, `npm run test:gate` (360 files, 2,839 tests), `npm run build` green.

**The other probed drains (not landed; same rule does not explain them).**
- s319 d18 (+8 after a switch-in cry): the switch-in is the player's forced send-in, already lag 0 (hie7); the remaining +8 is in its hp / print heads, not the drain lag.
- s648 d10 (+7): after Pain Split the engine command starts 2 rows before the exec, so the true lead there is 2, not 9; the rule would need the previous command's modelled length, not a context flag.
- s648 d12 (-5): after Confuse Ray the engine start is 13 rows early (short confusion-message chain); same shape.
- Hail / Sandstorm drains (etp3-haills3-on mass 440, etp3-sandls3-on 418, SE -22): the engine drain starts 31 rows early after the damaging-weather loop (hit-animation / hp / message chain is short in the engine), plus the 9 lag. Separate rule, not landed.
- The ROM `healthbarupdate` hp-var wait differs by context (9 in labs, 20-23 in T2).

**Pixel caveat.** `leechSeedDrainBodyStartAge` follows the lag (lag 0 -> body age 14 = exec + 14); only the SE rows were ROM-measured, no pixel capture. If one disagrees, that function is the single place to change.

## fkt1 (2026-11-23): Scene ON faint after an end-turn tick carries no lag; a foe's weather-KO ball tray waits for the rest of the weather loop

Evidence (git-ignored): `.integration/evidence/fkt1/` (`lab-*` labCompare runs, `t2-after` = A only, `t2-final` = A + B, `score-*.json`, `cen-a` / `cen-b` census, `test-files*.txt`). Presentation / sound timing only; no battle rule, damage, RNG or event order moved.

**A (`battleHitSounds.ts`, `followsEndTurnTickDamage`).** In the ROM `FaintAttacker+0` -> SE_FAINT is 67 rows (`playfaintcry`, `pause 64`, `dofaintanimation`) and the faint box follows 19-20 rows after it, for every faint. `SCENE_ON_LAG = 7` stands for the hit chain's hit-animation -> hp rows that the engine presents shorter than the ROM's; a faint whose last `hp-change` came from `LeechSeedTurnDrain` / `LeechSeedTurnPrintAndUpdateHp` / `DoTurnDmg` / `DamagingWeatherLoop` has no hit body and no such deficit, so faintLag = 0 there (the lag stays after a hit: fnt2-hit-lv50-on 305 / 315 pinned).
- Labs (new `fkt1-{kols,kotoxic,kosand}-{on,off}`: a 1-HP Shedinja foe KOed by drain / poison / sandstorm): SE16 -> faint print 14 -> 19 in the three (ROM 19-20). Lab-absolute SE16 got 7 rows EARLIER than the ROM in kols-on (mass 236 -> 243), kosand-on (91 -> 98) and hpf4m-faintpoison-on (3394 -> 3401): their drain / tick chain upstream of the faint is 19-21 rows short, the lag used to hide that; the interval is now ROM-exact. The other pre-existing pin labs: mass identical before = after.
- Tests: `tests/fkt1FaintAfterTick.test.ts` (kols 920 / 939, kotoxic 883 / 902, kosand 1123 / 1142; hit-lag-kept pin).

**B (`midBattleOpponentPartySummaryTiming.ts`, `weatherTailFrames`, called from the party-summary builder via `weatherKoTailRows`).** A faint raised in `BattleScript_DamagingWeatherLoop` (`tryfaintmon` -> FaintAttacker) returns into the loop before the faint script's tail (HandleFaintedMon, ball tray) runs: `checkteamslost` (1 row) + the Increment block (`jumpifbyte gBattleOutcome`, `addbyte`, `jumpifbytenotequal`: 3 rows) = **4** rows, then one undamaged iteration per battler later in `gBattlerByTurnOrder` (`copyarraywithindex`, `weatherdamage`, `jumpifword` -> Increment: 6 rows). The brief said 3 + 6n; the ROM windows (s8108 k0 +10, k1 +4, labs below) give 4 + 6n, the `checkteamslost` row is the missing one. n = 1 - slot of the foe in `afterRules.battlerByTurnOrder`; no tail when a later weather hit follows the faint (the damaged second iteration is a different chain, within 1 row of the ROM: kosandfirst with a Rattata player).
- Labs (SE 114, ROM window both scenes): `fkt1-kosand` (n = 0) ON 1307 -> 1311 (ROM 1311), OFF 947 -> 951 (ROM 951); `fkt1-kosandfirst` (Shedinja Lv100 foe first, Geodude player immune to sand, n = 1) ON 1186 -> 1196 (ROM 1196), OFF 948 -> 958 (ROM 958). Labs: the pre-existing pin labs are identical after B vs after A.
- T2 s8108 ON (`t2k4/fsl1m.py`, 5 -> 114 leg): k0 +10 -> 0, k1 +4 -> 0.
- Player's faint after a weather KO: not landed (no ROM window: after the faint print the ROM rows are only input-driven SE 5 presses; the engine has no timing-bearing command there). Scene OFF: landed (same labs, ROM-exact).
- Tests: `tests/fkt1WeatherKoTray.test.ts` (the four SE 114 frames above).

**Numbers.**
- T2 (`rescoreAll.sh`, 0 missing / 0 extra everywhere): ON 25 seeds mass 8,344 -> 8,332 (A) -> 8,294 (A + B); exact 3,281 -> 3,289, battle-controller mass 1,116 -> 1,082. OFF 24 seeds: 719 before and after (battle-controller 505), no OFF seed has a weather-KO tray.
- Census 0..199 (`lsd194Census.sh` + `rst197CensusDelta.py --digest`, base 7d6b3ec01 vs the working tree): eventsDigest + error identical 200 / 200 in both scenes; ON 5 battles with changed commands, OFF 5 (timing only).
- Tests: every tests/ importer of battleResolutionPresentation.ts / midBattleOpponentPartySummaryTiming.ts / battleHitSounds.ts plus fch* fnt* itm1* hie* eqk1* mxp1* randomRoundSoak* lbrd* (208 files) green; no pin moved.
## ohr1 (Scene OFF hit SE 12 / 13 / 14 windows: pre-move head print start; S11 #219 item 0, t2k7 rank 2 OFF)

**Measurement** (`.integration/evidence/ohr1/`, git-ignored; OFF T2 `t2-base` / `t2-after2`, `an-*` = t2k4 `attr.py`, `p/` = the hse1m ROM probes re-run on this tree, `table-*.txt` = `hse1mSplit.py --ctx` + `hse1mTable.py`). OFF T2 base: **719** mass (849 exact / 284 offset, 0 missing / 0 extra); the hit SE 12 / 13 / 14 windows own **359** of it in 106 windows (330 of them start from a clean previous step, 327 are in the 15 probed seeds). `hse1mSplit.py` / `hse1mTable.py` now also decompose the windows whose engine command is a `move-animation` (message -> move-animation, 157 of the mass was skipped before) and classify every row (the "no used-print chain" label no longer needs a `hit-animation` command).

| class (ROM labels before the used print) | mass before | after |
|---|---|---|
| plain (previous action's `MoveEnd`, end-turn, item / status rows) | 131 | 131 |
| hit SE, no used-print chain (hit-all / multi-turn / parse miss) | 78 | 41 |
| Focus Punch (`EffectFocusPunch` after `FocusPunchSetUp`) | 45 | 45 |
| Struggle after `NoMovesLeft` | 32 | 16 |
| after a missed / failed / useless action | 22 | 17 |
| attackcanceler confusion path (`MoveUsedIsConfused[NoMore]`) | 21 | 1 |
| attackcanceler wake-up path (`MoveUsedWokeUp`) | 13 | 13 |
| two-turn / semi-invulnerable second turn | 11 | 11 |
| attackcanceler infatuation path (`MoveUsedIsInLove`) | 6 | 7 |
| **total (hit windows)** | **359** | **282** |

The plain class is not one rule: 289 rows over 15 seeds, median step 0; the top windows are single causes (s97 d13 +7 / 21, s7682 d107 -13 / 16 = the harness A-press phase of a Struggle chain, s6079 d0 -4, s7295 d0 -1: segment 0 / 1 starts). Struggle's 16-mass window s7682 d103 -9 and the Focus Punch tail (s1415 d45 +5 / 15) are driver / pre-pass phases, not engine rules.

**Rule landed (Scene OFF only; one commit).** The ROM's pre-move head prints that `attackcanceler` jumps to (`BattleScript_MoveUsedIsConfused`, `...ConfusedNoMore`, `...IsInLove`) are `printstring` rows after the effect script's entry rows, exactly like the used print they replace: the script row is `commit + 6 + u`, u = the kernel's instruction count to the print (`instructionExecution`: confusion u = 2 after Hit's `setmoveeffect`-less entry, 3 .. 5 after `SpeedDownHit` / `AllStatsUpHit`, whose entry is 2 .. 3 rows longer). The engine already shifted a plain used print by `u - 2` (hcr1 `usedMovePrintLeadAdjust`, a hold on `action-dispatch`) but put every head print on the stage walk's fixed commit + 9 (u = 2), so a head after a longer entry started u - 2 rows early: ROM s499 d11 (SpeedDownHit, confusion print row 11) 9 against 12, s7295 d5 / d8 (AllStatsUpHit; confusion row 11, ConfusedNoMore row 13), s830 d5 (ConfusedNoMore row 11): -2 / -4 on the print and on every row after it. `usedMovePrintLeadU` now also takes a first message whose label is one of the three head scripts in Scene OFF (`OFF_HEAD_PRINT_LABELS`), so the same `u - 2` hold applies. Asleep (the walk ends on `before-turn`) and the wake-up (a status command first) keep their rules. The used-print sound lead (OFF: one tick) follows the head turn too (ROM script-row sounds run ahead of the pixels).

The confusion self-hit's print lead (`SELF_CONFUSION_OFF_PRE_PRINT_ROWS`, stc1) was fitted with the head 2 rows early on both fixture seeds (u = 5): the 5 rows were 3 real ones + the head's 2. Against correct head starts the T2 self-hit rows read +3 (u = 2 heads: s499 d7 / s165 d2 / s7682 d27 print row 8) and +2 (u = 5 heads), so the lead is **3** (ROM `DoSelfConfusionDmg` print row 107 against the engine's 108 = the +1 plain-print convention, SE 13 204 / 199 exact on both stc1 seeds, hit command on SE + 1).

**Scene ON** is untouched by the rule (the head branch is OFF-gated; the lead is the OFF self-hit): the 200-seed census ON is byte-identical to `HEAD~1` (63530 commands). Scene ON T2 was not re-scored for that reason.

**Acceptance.**
- T2 OFF (`rescoreAll.sh`, `RESCORE_SCENES=off`, `t2-base` -> `t2-after2`, `soundScoreboard.py`): **719 -> 639 (-80)**; exact / offset 849 / 284 -> 872 / 261, missing 0 / extra 0. Per family: battle-controller SE 505 -> 443, stat-change SE 97 -> 91, cry 115 -> 103. 28 segments change, 26 down / 2 up (s1415 d15 +1 and d33 +1, the InLove head turns: the one-tick sound lead now also shifts their hit SE; the same turns' other InLove neighbours s1415 d18 / d22 / d29 improve by 1-2 each). Expected -100 .. -250 was not reached: the head rule owns 77 of the 359 hit-window mass; the rest is the table above.
- Labs (`labCompare.sh --scene off --reuse-rom`, summary mass / prints mass, before -> after): `hpf4m-confuse-off` 1424 / 493 -> 1422 / 490 (the lab is desynced after its first confusion turn), `wkl1m-wakeup-player-off` 0 / 0 -> 0 / 0, `wkl1m-wakeup-foe-off` 0 / 0 -> 0 / 0, `enc276-struggle-off` 0 / 55 -> 0 / 55.
- Census 0..199 (`lsd194Census.sh` + `rst197CensusDelta.py --digest`, `HEAD~1` against the rule): eventsDigest + error identical 200 / 200 in both scenes, type-sequence changes 0; ON 200 / 200 battles byte-identical, OFF 145 identical / 55 changed commands (timing only; the changed ones are `message`, `message`, `hit-animation` chains with a -2 head start step). Trees deleted afterwards.
- Tests: moved pins (each read): `tests/hse2OffStatusHeads.test.ts` hpf4m-confuse-off second hold-71 message 3396 -> 3397 (lab desynced there: the ROM prints Confuse Ray's used print at 3396; the engine's head has u = 3, so one row later, the ROM row it matches is T2 s7295 d5 print row 11 + 1); `tests/stc1SelfConfusionHit.test.ts` the self-hit print starts at SE 13 - 99 (ROM `DoSelfConfusionDmg` row 107 / 102) with a 3-row lead, the hit command at SE 13 + 1 (SE 13 itself 204 / 199, unchanged); `tests/randomRoundSoak.test.ts` seed 1 "full" 57634 -> 57658 (frames only, same battle 3 / depth 2 / turn 15 / roundLost). New `tests/ohr1HeadPrintStart.test.ts` + `tests/fixtures/ohr1-head-start-off.json`: head start commit + 12 / 12 / 12 / 14 for s499 d11, s830 d5, s7295 d5, s7295 d8 (ROM text-printer edges 11 / 11 / 11 / 13, + 1). `ohs1PreMoveOffHeads`, `sta3PreMoveStatusTiming`, `confusedAdmissionPresentation`, `sa125StatusAnimationCommand`, `sag130StatusSeGate`, `enc276ForcedTurnNoMenu`, `lbrd`, the stc1 / confusion / in-love full-turn files and `randomRoundSoak` seed 0 pass unchanged.

**Next (class, rule not yet source-named).** (1) **Wake-up** (13 mass, 7 windows at ROM print row 12, all -1): `BattleScript_MoveUsedWokeUp` is reached through `HitFromAtkCanceler`'s `jumpifstatus` and the engine's wake-up status command (`u - TURN_START_PRINT_BASE_U`, `sceneOffStatusFrames`) is one row short of the ROM print. (2) **Asleep head** (`turnOpensWithAsleepPrint`, walk ends on `before-turn`, 7 rows) shows -1 / -2 / -4 in the same first-print table: the head's u differs by effect entry like the confusion's did. (3) **Plain** 131: s97 d13 / s7682 d107 are harness phases (A-press cadence), the rest is one-offs at segment starts; no class larger than 12 is left there. (4) Focus Punch tail 45 (s1415 d45 / d50 / d40: the pre-pass).
## rsl1 (2026-11-23): Rock Slide's first SE 131 was 3 rows early because the masked no-pre sides dropped the ROM's 3 pre rows from the sound clock

Step rsl1 (t2k7 rank 5). Landed in `src/engine/battleResolutionPresentationRender.ts` (`liveMoveSourceAge`, new `LIVE_MOVE_SOUND_PRE_ROW_IDS`); presentation timing / sound only.

**Source.** Not a Rock Slide table row: both Rock Slide and Flame Wheel give sound-table frame 6 for the first SE, the `loadspritegfx` / `monbg` cost is the same, and the ROM is side-independent (Flamethrower and Surf are -3 on both sides; Rock Slide with the opponent attacking is exact on a lab). The cause is `LIVE_MOVE_NO_PRE_ROW_SIDES`: `liveMoveUniversalRows` returns `pre = 0` for the sides whose pre rows are not proven to be the age-0 *pixel* frame (Rock Slide `[157, 1]` = the player attacks), and `liveMoveSourceAge` read the same `pre` for the sound clock (`age = phaseElapsed - seGate - pre - ...`). The ROM fact (idle98 / iu120, `docs/iu120-universal-rows.md`: the script reaches `Cmd_attackanimation` 3 frames before `gAnimScriptActive` rises, every body) does not depend on what the pixel adapter presents; on these sides `liveMoveHitTailRows` folds the 3 rows into the hit tail (T = 6 - pre - post) so the next command lands on its row, but the sound clock lost them. Every masked damaging body with the `HitFromAtk` shape measured -3 on its labs; the masked status / heal bodies (Recover, Milk Drink, Synthesis, Soft-Boiled, Moonlight, Encore, Double Team) measure 0 with `pre = 0` and are left alone.

**Change.** The sound clock (`liveMoveSourceAge`, `age` and `lastAge`) uses `LIVE_MOVE_PRE_ROWS` (3) when `liveMoveUniversalRows(...).pre` is 0 and the move is in `LIVE_MOVE_SOUND_PRE_ROW_IDS` = {53 Flamethrower, 157 Rock Slide (player side), 185 Faint Attack, 209 Spark, 223 Dynamic Punch}, except an unmeasured-universal-row body or a Substitute swap. The pixel path (`liveMoveUniversalRows` for durations, pixel age, hit tail) is untouched: no command duration, row or hit time moves. `emitMoveAnimSounds` / `battleHitSounds` (Double Team stat SE, id 104, not in the set) are the only consumers; `moveAnimSounds.ts` and the sound table are unchanged (`battleSoundTable.ts --check`: current).

**Pixels.** The live Rock Slide body pixels were not changed and not re-measured against the ROM here: the adapter window itself is 138 / 138 rows, 0 px per the S10A receipt (`sides-live-receipt.json`) and the hpd8 trace, and the masked side's pre rows are still not proven to be the age-0 frame (that is why the mask exists). Only the SE row was wrong; the body sits on the same rows as before. Presenting the 3 pre rows on the player side (removing `[157, 1]`) would move the duration pins in `liveRockSlideSides` / `iu120` and needs a pixel proof first: not done.

**Labs** (`tools/integration/labCompare.sh --scene on`, ROM captures reused from the before run; mass before -> after, offset rows before -> after). New labs `tools/battle-lab/rsl1-rockslide-{player,opponent}-on.json` (the Flamethrower labs with `[53 x4]` -> `[157 x4]`).

| Lab | before | after |
| --- | --- | --- |
| rsl1-rockslide-player | -3 x20, mass 60 | 22 / 22 exact |
| hpd8-rockslide-player | mass 60 | 22 / 22 exact |
| rsl1-rockslide-opponent | exact | exact (unchanged) |
| aud261-flamewheel-opponent (same command shape) | mass 1 | mass 1 (unchanged) |
| aud242b flamethrower player / opponent, liv2 flamethrower | mass 3 each | 3 / 3 exact, mass 0 |
| aud242f / n spark (3 labs) | mass 25 each | mass 10 each |
| aud242i faint attack opponent / player, liv2 | 8 / 6 / 6 | 2 / 0 / 0 |
| aud259 dynamic punch player | 22 | 4 |
| Recover (3), Encore (4), Milk Drink (3), Synthesis, Double Team | unchanged | unchanged |

The 25 compared labs: total mass 453 -> 243, none worse.

**T2** (`rescoreAll.sh` into `.integration/evidence/rsl1/t2-{base,after}`, base = this tree with the one src hunk reverted, 25 ON / 24 OFF seeds, ROM files = `t2n`; `soundScoreboard.py`; 0 missing / 0 extra everywhere): ON exact / offset 3,251 / 2,626 -> 3,335 / 2,542, **mass 8,684 -> 8,403 (-281)** (move-animation SE 6,981 -> 6,700; every other family identical); base reproduces t2k7's 8,684. OFF 849 / 284, mass 719 -> 719 (identical). Seeds improved (ON): 2 (-9), 6 (-3), 97 (-3), 165 (-38), 310 (-63), 1028 (-6), 1914 (-60), 3158 (-3), 6079 (-30), 8612 (-66); none worse. Per row (`t2Attribute.py`): 129 rows closer (body 157: -260, 185: -30, 209: -30, 53: -27), 5,726 unchanged, 22 rows farther: s165 d18 Rock Slide 20 rows +5 -> +8 (+60) and s2 two Faint Attack rows +1 -> +4 (+6) - both are windows that were already carrying a positive offset from the step before them (the +4 hit-SE carry of t2k7 section 3), so the removed -3 now adds to it; the rows are not wrong, the carry is the open item.

**s8612 d8.** Now **-6** (was -9), 20 rows, all the Rock Slide first-SE rows. The leg that is left (`.integration/evidence/rsl1/p/on/8612-d8.cmp.txt`, engine / ROM frames from the commit): ROM `EffectBellyDrum+0x1a` print 252 -> ex0 302, `MoveEnd` 367, `HitFromAtkString+0x1` ex1 380, attack-animation exec 412, SE 131 421; engine stat `move-animation` 360 (min 14), `message` 375, Rock Slide `move-animation` 400, SE 415. Engine message -> animation is 25 rows against the ROM's print ex1 -> exec 32 (-7 here and -7 in the clean s1914 window, 23 against 30: the same leg, not the extra), but the Belly Drum chain before it is +10 late (print + stat animation 247 -> 374 against ROM 250 -> 367) and the hand-off then lands -5 early on the message (375 vs 380). Two signed legs in one stat-move tail, no single script rule found in this step: **not landed**.

**Census** 0..199, both scenes (`lsd194Census.sh` on `fe5ffd11f` vs `777ff88e8`, `rst197CensusDelta.py --digest`): ON eventsDigest + error identical 200 / 200, 63,530 commands, 0 changed (shards differ only in the `sound` / `soundDigest` / `soundAnim` fields, 43 / 100 battles in shard 0); OFF identical 200 / 200, 62,225 commands, byte-identical shards 2 / 2. `tree/` and `src/` copies deleted.

**Tests.** 212 files in one run (every test importing `battleResolutionPresentationRender` / `moveAnimSounds` / `battleHitSounds`, mentioning Rock Slide / ROCK_SLIDE / `moveId: 157`, `aud249*`, `fam1*`, `randomRoundSoak*`, `lbrd`, `liveRockSlideSides`, `iu120UniversalRows`, `hit1MoveHitTiming`): 4,559 tests, 2 failed before the re-pin. Re-pin (named): `tests/aud242cMoveAnimSounds.test.ts` PAN_SPECS `flamethrower-opponent` / `flamethrower-player` `delta 3 -> 0` (Received: every SE and pan row of the window now equals the ROM frame, the same rows the aud242b flamethrower labs show exact 3 / 3). All 212 pass after. `npm run typecheck`, `npm run test:gate` (360 files / 2,839 tests), `npm run build`: green.

**Left.** The s8612 d8 -6 (Belly Drum tail / hand-off); the s165 d18 +8 carry; Spark's remaining -1 / -4 rows and Dynamic Punch's -2 rows (aud242f / aud259 labs, not Rock Slide); presenting the pre rows on the masked sides (pixel proof first).

## ldw2 (2026-11-23): the Scene ON Leech Seed drain after Hail / Sandstorm waits for the weather hit's SE and for the loop's undamaged iterations

Evidence (git-ignored): `.integration/evidence/ldw2/` (`lab-base` / `lab-a1` / `lab-a2` / `lab-i1..i3` labs with ROM captures, `pin-after`, `t2-{base,after}` + `score-*.txt`, `cen/` census arms, `vitest1.txt`, `gate.txt`). New tests: `tests/ldw2WeatherLoopSeedDrain.test.ts`. New labs (`etp1MakeLabs.py`): `etp3-{sandls3,haills3}{p,f,b}-{on,off}` (p = the seeding player immune, f = the seeded foe immune, b = both; Sandshrew / Snorunt, species 27 / 346) and `etp3-sandls3fc-{on,off}` (Chansey seeder).

**Cause (source).** ldw1's "31 rows early" is not missing hp / print rows: the engine's hit / hp chain of the weather loop is right (every weather print, hit SE 13 and hp row is exact before the drain). The drain's `playanimation` (`BattleScript_LeechSeedTurnDrain+0x7`) is the `IsBattleSEPlaying` wait of ldw1 again, but here the pending SE is the weather hit's own `effectivenesssound` SE 13 (73 rows, `Cmd_effectivenesssound` in `BattleScript_DamagingWeatherLoop+0x2f`, the "yawn" path of `seg127StatusSeGate.ts` is the same wait). etp3-sandls3-on turn 1: SE 13 at 1160, script exec at 1211, the animation's first row (A0) at 1233 = 1160 + 73, SE 180 = A0 + 27 = 1260; the engine started the animation on the exec row (1211) because the legacy drain command never reads a pending SE after a weather tick (it did after a plain hit, sep1): 22 rows early (not 31; the 9 of the legacy lag are already in the command). Second term: the loop runs one iteration per battler in `gBattlerByTurnOrder`; an iteration whose battler takes no damage (immune: ROM types Rock / Ground / Steel for Sandstorm, Ice for Hail, or Sand Veil, semi-invulnerable) is `Loop+0 -> Increment` 3 rows + `Increment -> Loop` 3 rows (ROM etp3-sandls3f / haills3b rows 1050 -> 1053 -> 1056 -> `ContinuesEnd` 1059; `ContinuesEnd` +4 -> `LeechSeedTurnDrain+0x0`, +1 -> `+0x7`).

**Rule (`src/engine/battleResolutionPresentation.ts`).**
1. `applyHpHitTails`, the weather tick branch: a weather hp command followed by the animated drain gets `launchLagFrames = 9 + 6 * u + gate` and `minimumFrames + 6 * u + gate` (u = loop iterations after this battler in `battlerByTurnOrder`, new `HpLeadRows.weatherIterationsAfter`: 1 when the damaged battler is first, else 0; gate = `seg127StatusSeGateRows({ songId: pendingSeSong, seAgeRows: hit rows - 2 + bar rows + tail + 9 + 6u })`, `WEATHER_HIT_SE_AFTER_COMMAND_ROWS = 2` = ROM hit command -> SE 13). The `seAgeRows` convention is seg127's (clamp 0..29), so the long-bar case (SE ended before exec) falls out as lag 9 + 6u.
2. Nobody damaged (`afterIdleController` after a `SANDSTORM_CONTINUES` / `HAIL_CONTINUES` animation, which ldw1 treated like Sun): lag `6 * (battlers - 1) + 8` = 14 (the command starts at the continues animation's end = the first `Increment`; ROM 875 -> exec 889 on etp3-haills3b-on), the command 9 rows shorter + 14. Sun / Rain stay lag 0 (no loop).

**Numbers.**
- Labs (`labCompare.sh --scene on`, mass before -> after; ROM captured once, engine re-run): etp3-haills3-on **440 -> 0**, etp3-sandls3-on **418 -> 0**, etp3-haills3b-on 280 -> 0 (before = the tree with the SE-gate rule only, `7e31d5291`; the one-immune labs p / f already came out 0 / 0 on that first rule, since the SE gate dominates the 6 undamaged rows there), etp3-sandls3b-on 280 -> 0, etp3-{sandls3,haills3}{p,f} 0, etp3-sandls3fc 0 (all SE 180 / 179 and print rows exact, `ENG` = `ROM` frame).
- Pins unchanged (`pin-after`, all current values equal ldw1's recorded ones): etp3-sunls3-on 0, etp3-foesendls2-on 36, etp1-leechseed-on 0, etp1-leechseedc-on 0, etp1-leechseed2-on 0, etp3-recoverls4-on 24, etp1-hail-on 0, etp1-hail5-on 0, etp1-sandstorm-on 0, etp1-sandstorm5-on 0, etp2-hail-on 0, aud242b-hail-player-on 0, etp3-sandstormu3-on 0, etp3-morningsunls2-on 2360, etp1-sun-on 0.
- T2 ON (25 seeds, `rescoreAll.sh` `t2-base` -> `t2-after`, ROM files t2n): **8,063 -> 8,063**, exact / offset 3,365 / 2,512, 0 missing / 0 extra; all 25 `*-on.engine.json` byte-identical. The T2 has no hail / sandstorm turn with a seeded drain, so this step moves no T2 row (expected "few"; none). Scene OFF is not reachable by the rule (`animated` drain only); not re-scored.
- Census 0..199 (`lsd194Census.sh`, `496f970da` vs `ec2a6829b`, both scenes): eventsDigest + error identical 200 / 200, 0 changed commands (ON 63,530, OFF 62,225), byte-identical shards 2 / 2 each; tree copies deleted.
- Tests: no existing pin moved. 192 files (every importer of battleResolutionPresentation.ts + ldw1* / etp* / sep1* / hie* / aud249GeneralAnimSounds / randomRoundSoak* / lbrd + the LEECH_SEED_DRAIN / DAMAGING_WEATHER greps) 1,944 tests pass; new `ldw2WeatherLoopSeedDrain.test.ts` 10 tests. `npm run typecheck`, `npm run test:gate` (360 files / 2,839 tests), `npm run build` green. Full `npm test` not run (supervisor instruction).

**s648 d10 / d12 (ldw1's two other drains): not landed.** Neither goes through the weather loop: d10 is a Pain Split tail (engine start 2 rows before exec) and d12 a Confuse Ray tail (13 rows early); the cause there is the previous command's modelled length, not a pending SE or a loop iteration, so this rule does not touch them. (Not re-probed here.)

**Left.** The same two terms (a pending SE after a weather tick; 6 rows per undamaged loop iteration) are not applied to the other commands that follow a weather tick (a turn-end / next end-turn effect after a first battler's tick with an undamaged second battler is still the engine's 4-row tail against the ROM's 4 + 6; aic1m's weather-KO tail is the same iteration count). The weather-continues command's own length with both battlers immune was only checked for its drain successor.

## t2k8 (2026-11-23): the remaining S11 sound-timing mass re-ranked after ldw1 / rsl1 / ohr1 / ldw2 / fkt1 (measurement only; no `src/` / `tests/` change)

Tree: master `60eb8f347` (landed since t2k7's `74e01547a` base: ldw1, rsl1, ohr1, ldw2, fkt1, cln15 (tools cleanup)). The T2 replay was re-run on this tree: `rescoreAll.sh` into `.integration/evidence/t2k8/t2` (49 seeds, 25 ON / 24 OFF, ROM files = `t2n`), split per scene with symlink dirs `t2-on` / `t2-off` (`soundScoreboard.py` refuses a mixed dir), then the t2k6 / t2k7 chain: `cmd.sh` (`T2K4_DIR`, `SEEDS_DIR` absolute) -> `attr.py` -> `agg.py` / `rank6.py` / `remainder7.py` / `topwin.py` / `probe.sh`. New tool in `tools/integration/t2k4/`: `winitem.py SCENE [N]` (the N largest owned windows per `rank6.py` item: seed / decision / step / carried offset / rows / mass / cause / move / previous row's cause; `CTX=1` groups each item's windows by the previous row's cause). Evidence (git-ignored): `.integration/evidence/t2k8/` (`t2`, `t2-{on,off}`, `c/`, `attr-{on,off}.json`, `agg.txt`, `rank.txt`, `remainder.txt`, `topwin-*.txt`, `winitem-{on,off}.txt`, `score-{on,off}.{txt,json}`, `p/on/` 11 probes + `*.cmp.txt`).

### 1. T2 on this tree (missing / extra 0 / 0 in both scenes)

| scene | mass | exact / offset | move-animation SE | stat | cry | battle-controller | bgm |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ON (25 seeds) | **8,013** (t2k7 8,684) | 3,373 / 2,504 (3,251 / 2,626) | 6,360 (6,981) | 257 (253) | 311 (331) | 1,082 (1,116) | 3 (3) |
| OFF (24 seeds) | **639** (t2k7 719) | 872 / 261 (849 / 284) | 0 (0) | 91 (97) | 103 (115) | 443 (505) | 2 (2) |

ON per family, exact / offset: move-animation SE 2,785 / 2,026, stat 32 / 69, cry 104 / 98, battle-controller 450 / 308, bgm 2 / 3. OFF: stat 72 / 33, cry 147 / 45, battle-controller 651 / 181, bgm 2 / 2. ON by class (`agg.py`, t2k7 in brackets): body 4,277 (4,558), gen 2,083 (2,423), ctl-hit 556 (556), ctl-chain 526 (560), cry 311, stat 257, bgm 3. OFF has only ctl / cry / stat / bgm mass; its largest window is 27 (s7295 d8 Struggle hit SE +2 x3 after a Struggle body -11 carry), then 21 (s97 d13 Fire Blast hit SE +7 x3) and s6568 d104 -20.

**Drop since t2k7 (ON -671, -7.7 %; OFF -80, -11.1 %), per landed step.** The steps' own figures reconcile with the measured drop to the row:

| step | ON | OFF |
| --- | --- | --- |
| ldw1 (Leech Seed drain lag 0 after a weather tick) + ldw2 (SE gate on the drain launch) | -340 | 0 |
| rsl1 (sound-clock pre rows; Rock Slide first SE) | -281 | 0 |
| fkt1 A / B (faintLag 0 after a tick; weather-KO tray 4 + 6n) | -50 | 0 |
| ohr1 (OFF head prints commit + 6 + u) | 0 | -80 |
| cln15 (tools) | 0 | 0 |
| **sum = measured vs t2k7** | **-671** (8,684 -> 8,013) | **-80** (719 -> 639) |

By family the ON drop is move-animation SE -621, battle-controller -34, cry -20, stat +4 (the stat +4 is re-ownership of rows after fkt1 A: gen:148 and one stat window moved their start, not a regression); OFF is battle-controller -62, cry -12, stat -6. One apparent regression is a re-ownership too: gen:148 402 -> 418 (+16) is the rows after the fkt1 A faint (tick KO windows that now start from an offset of 0 own their own rows).

### 2. Ranked top 10 (rows owned disjointly by window, `rank6.py`; items + B4 + weather + Psychic + remainder = TOTAL)

**M** = a measured recipe exists (t2k7 or an open term of the ldw1 / rsl1 / ohr1 / ldw2 / fkt1 sections), **new** = first measured here (section 3), **inh** = inherited from the previous command. "clean" = windows that start from a previous offset of 0 (`rank.txt`).

| rank | item | mass ON / OFF (sum) | windows ON / OFF | rule of its own? | recipe status | files / lines a landing touches | expected mass |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Faint / send-in chain: SE 15 / 16 / 114, cry@faint | 645 / 254 (899) | 97 / 62 | mostly inherited / harness (clean 170 ON / 156 OFF). Own: **s165 d18 SE 114 +9 after the Knock Off print chain** (51; carried from the Knock Off hit tail, rank 6 / probe 2) and the **KO-after-poison-tick cry@faint -4** (s499 d20, s3738 d57: ON 2 rows and OFF 8 + 8) | probe 2 **new** (A), probe 1 **new** (B tail). Not engine: s6079 d3 -15 / s3738 d57 -13 SE 114 legs are the fsl1m pulse flip (108), OFF s6568 d104 -20 harness press pulse | see ranks 5 / 6 | -50 .. -100 ON, -16 OFF |
| 2 | Held-item group gen:152 / 228 / 102 (outside Focus Punch) | 800 / 0 | 61 / 0 | no: each window is the previous command's step (clean 190). Own: **s2 d10 +10 after a Rain tick** (50, probe 4); s8108 d44 (115 = carried -23 after the Triple Kick chain, probe 3: not an item rule) | probe 4 **new** (D); s1415 d18 +6 after gen:197 item heal (30): **M** handoff (2); the rest inh | `battleResolutionPresentation.ts` `hpItemAnimationRows`; shb1 `hpItemAnimationSeGate` (drop the pending-SE gate when the previous command is a weather `general-animation`: ldw1 / ldw2's term) | -50 .. -80 |
| 3 | Hit SE 12 / 13 / 14 | 439 / 282 (721) | 161 / 92 | OFF: yes, plain clean steps (clean 255 of 282; largest 27 / 21); ON: Triple Kick -3 per kick (s8108 d43 / d31 / d44, 61), Faint Attack +1 over 25 rows (s165 d24), Knock Off SE 13 +4 (A); the rest carried (clean 104 of 439) | OFF **M** hse1m rows + hit2 item 1 (traced, not landed); Triple Kick / Faint Attack new, unprobed alone | `battleResolutionPresentation.ts` hit-animation lead; `battleHitSounds.ts` 140-155 (the `hit-animation` SE `anchor`) | OFF -150 .. -250; ON -60 |
| 4 | Focus Punch segments (SE 171, lost-focus print, item rows after) | 480 / 0 | 22 / 0 | partly: the SE 90 pair (s310 d2 / s1415 d47 -9 after the SE 90 chain, 110) and s1415 d50 -2 (91) | **M** handoff (2) (Focus Punch row next after the SE 90 chain; sleep status-animation SE 197 after an item heal) and ftp1 open (constant 16); s310 d4 / d5 +5 (75) inherited | `battleResolutionPresentation.ts` `FOCUS_PUNCH_LOST_FOCUS_PRE_PRINT_ROWS`; `hpItemAnimationRows` | -110 .. -200 |
| 5 | gen:148 poison / status tick | 418 / 0 | 16 / 0 | **yes** (probe 1): the end-of-turn poison / toxic tick chain (message -> status-animation -> SE 148 -> hp) starts 3-5 rows early in 6 windows | **new** (B) | `battleResolutionPresentation.ts` `END_TURN_STATUS_DAMAGE_LEAD_ROWS` 1296 (the gsp3 print -> statusanimation rows are right: keep them), the end-turn print lead (`HP_END_TURN_PRINT_LEAD_ROWS` 2816 / ~3079, `END_TURN_PRINT_SCRIPTS` 1529); `battleHitSounds.ts` 207 (`BattleScript_DoTurnDmg` SE anchor) | -130 .. -200 |
| 6 | Rock Slide body | 324 / 0 | 5 / 0 | **yes** (probe 2): s165 d18 +8 over 23 rows (184) = the Knock Off hit tail +4 carried + step +4; s8612 d8 -10 over 21 rows (126) after Belly Drum | A **new**; s8612 d8 **M** (rsl1 left: the -6 print leg after a self-target stat move) | Knock Off per-move hit time in the move-animation script table (`moveAnimSounds.ts` / `animSoundOps.ts`; no Knock Off (282) constant exists in `battleHitSounds.ts` / `moveAnimSounds.ts`, so the first place to look is the generic script length) | -90 (A) .. -180 |
| 7 | stat SE 239 / 245 / 23 / 24 | 213 / 98 (311) | 53 / 33 | **Scary Face (184) SE 245 -12 .. -14 in 4 windows** (s499 d9, s3738 d3 / d7 / d11, 46); the rest inherited (OFF clean 90 of 98) | **new** (E: probe 5, tail of the Scary Face script 10-12 rows short) | Scary Face's script total in the move-animation table (`animSoundOps.ts` / `moveAnimSounds.ts`) | -46 |
| 8 | Confusion + Supersonic | 278 / 0 | 7 / 0 | Supersonic s5569 d12 -9 after itself (143); Confusion s8108 d8 -7 (72) and d44 -32 (48, after the Triple Kick chain) | Supersonic **M** swt1 item 2 / cfs1 (needs a lab pair); Confusion d44 carried (C), d8 inh | `battleResolutionPresentation.ts` status-animation head | -143 (with the lab pair) |
| 9 | Two-turn second family (Dig, Solar Beam) | 260 / 0 | 17 / 0 | partly: s8108 d11 Dig +9 (55), Solar Beam +17 / +18 x3 windows (59, rows 1-2) | **M** t2k4 9 (`isChargeTurnOpener`); the Solar Beam rows are new and unprobed | `battleResolutionPresentation.ts` `isChargeTurnOpener` | -50 .. -117 |
| 10 | gen:180 Leech Seed drain | 180 / 0 | 8 / 0 | the two drains ldw1 left: s648 d10 +3 over 10 rows (70, after Pain Split) and d12 -5 (50, after Confuse Ray); s319 d15 .. d18 (+4 / -2 / -1 / -1, 50) | **M** ldw1 "left" (the previous command's modelled length), ldw2 | `battleResolutionPresentation.ts` Pain Split / Confuse Ray tails; Leech Seed drain ~6537 | -120 |
| | **Items 1-10** | **4,037 / 634 (4,671)** | | | | | |
| | B4 bodies (reported separately) | 265 / 0 | 32 / 0 | | | | |
| 11 | Weather tick: Sandstorm gen:219 / Hail gen:242 | 121 / 0 | 11 / 0 | s2741 d12 hail -7 (48); the rest carried | inh | none | 0 |
| 12 | Psychic natural thaw + Shell Bell rows | 23 / 0 | 5 / 0 | landed (ftp1) | done | | 0 |
| R | remainder (395 / 4 windows) | 3,567 / 5 | | segment-start per-move constants (section 4) | | | |
| | **TOTAL** | **8,013 / 639** | | | | | |

Sum-check: ON 645 + 800 + 439 + 480 + 418 + 324 + 213 + 278 + 260 + 180 = 4,037; + 265 (B4) + 121 + 23 + 3,567 = 8,013 (`rank.txt`). OFF 254 + 282 + 98 = 634; + 5 = 639. Counts are row mass, not saving; the "expected" column is the part a rule of its own can remove (A and the Rock Slide s165 d18 window overlap: count it once).

**Moved against t2k7** (same classes): faint chain 973 -> 899 (fkt1), Leech Seed 520 -> 180 (ldw1 / ldw2), Rock Slide 514 -> 324 (rsl1), hit SE 801 -> 721 (OFF 359 -> 282, ohr1), gen:148 402 -> 418 (re-ownership), remainder 3,651 -> 3,567, stat 314 -> 311, weather 119 -> 121. Unchanged to the row: held-item group 800, Focus Punch 480, Confusion + Supersonic 278, two-turn 260, B4 265, Psychic 23.

**Which items have a measured recipe.** M: rank 3 OFF (hse1m + hit2 item 1), rank 4 (handoff 2 + ftp1 open), rank 6 s8612 (rsl1 left), rank 8 Supersonic (swt1 / cfs1), rank 9 (t2k4 9), rank 10 (ldw1 left), rank 2 s1415 d18 (gen:197). **New this step (probed):** B (rank 5 + rank 1's tick-KO tail), A (rank 6 / 1 / 3), D (rank 2), E (rank 7); C (Triple Kick, ranks 2 / 3 / 8) is measured but has no recipe-ready rule. Open terms of earlier sections with no T2 mass here: the kols / kosand upstream tick chain "19-21 rows short" does not rank (s310 d17 drain KO is exact, only two poison KOs at -4: that is B at T2 scale); "other commands after a weather tick 4 vs 4 + 6": one T2 window (s2 d10 after Rain, which has no per-battler loop), i.e. D.

**Recommended landing order** (largest certain saving per rule): (1) B, the poison tick chain lead (-130 .. -200 ON with a clean start in 172 of 418; the `gsp3-{toxic,willowisp}-{player,foe}-on` labs pin the print -> statusanimation rows, which stay; only where the chain starts after the previous command changes); (2) rank 3 OFF hit-SE rows (hit2 item 1, -150 .. -250); (3) the SE 90 pair + Focus Punch (-110, handoff 2); (4) A, the Knock Off hit tail (-60 .. -100, 4 of 4 T2 segments); (5) D and E (-50 / -46, one case each).

### 3. The probed windows (ROM `hcr3mProbe` + engine `--cmdtrace`, frames from each side's commit; `probe.sh`)

1. **B: the end-of-turn poison / toxic tick chain, s499 d20 (-4), d13, d2, s3738 d57 (-4) / d59 (-3) / d60 (-5) (rank 5; also rank 1's KO tail).** ROM: `BattleScript_DoTurnDmg+0x0` ex0 then SE 148 (`SE_M_TOXIC`) at commit -35 / -36, `DoTurnDmg+0xb` ex2, hp, `DoTurnDmgEnd` rows, the next command at commit + 6. The engine's status chain (`message` -> `status-animation` -> SE 148 -> `hp` -> `turn-end` min 8) starts 3-5 rows before the ROM's equivalent in all six windows; the hp row and everything after is exact again (the cmp windows of d60 / d20 show SE 5 and the next print on the ROM's rows). A Safeguard-ends -> tick leg is ROM 117 against engine 112 (-5). Five of the six are clean (previous offset 0), so this is the rule of the command itself and not a carry. It is also the rows behind the OFF `cry@faint` -4 windows after a poison KO (s499 d20, s3738 d57; not probed in OFF). The kols / kosand "19-21 rows short" is the same chain seen from the lab. Expected -130 .. -200 ON (gen:148 418 + the SE 16 leg after a tick KO).
2. **A: Knock Off (282) hit tail, s165 d18 (rank 6; also ranks 1 and 3).** ROM: `EffectKnockOff` +6 from the commit, `HitFromAtkAnimation+0x1` ex2 45, SE 122 / SE 139 at 60 / 70 (engine exact on both), `+0x1` ex0 97, **SE 13 at 99**; engine SE 13 at **103** (+4), `hit-animation` cmd at 104; hp 139 (engine). The Rock Slide that follows carries it: +8 over 23 rows (184) = this +4 and a step +4. The same +4 on SE 13 / 12 relative to the move's own SE 122 / 139 appears in 4 of 4 T2 Knock Off segments, and the SE 114 +9 window after it (s165 d18, 51). Expected -60 .. -100 over the windows it owns (mixed sign: the Knock Off segments' neighbours are some of the clean windows; verify with a lab).
3. **C: Triple Kick (167) multi-hit chain, s8108 d44 / d43 / d31 (345 seg mass; no recipe-ready rule).** Kick 1: ROM `DoTripleKickAttack+0x2e` ex2 59 -> SE 123 at 71, SE 13 at 100; engine SE 123 59 (-12), SE 13 85 (-15). Kick 2: ROM SE 123 185, engine 196 (+11), SE 13 +8. The Confusion print that follows is 23 rows early (SE 184 -24) and the d44 held-item rows (115) and stat (20) are carried -23. The sound clock's exec offsets differ per kick, so a per-move constant does not fit; not landed, not a rule for the item rows.
4. **D: held-item animation after a Rain tick, s2 d10 (+10, 50; rank 2).** ROM: `RainContinuesOrEndsEnd` ex0 -9 -> `EffectFlinchHit` +6 -> hit -> `MoveEnd` 155 -> `ItemHealHP_Ret+0x0` 159 -> SE 8; engine `general-animation HELD_ITEM_EFFECT` cmd 151 with the pending-SE gate (cmd -> SE 23) that applies after a hit but, as in ldw1 / ldw2, not after a weather tick (nothing pending). One window.
5. **E: Scary Face (184) tail, s3738 d3 (rank 7).** ROM SE 130 (`SE_M_STRING_SHOT2`) 188 -> anim exec end 249 -> print 252 -> SE 245 at 256; engine SE 130 190 (+2) -> `stats-change` cmd 239 (the script ends 10 rows early) -> SE 245 244: -12 (-14 in the other three windows). A per-move constant (tail of the Scary Face script), 46 mass.

### 4. Windows that are not engine rules (harness / carried)

- The 3,567 ON remainder is the long tail of per-move first-row constants (`remainder7.py`): Rest 196 (18 windows), Yawn 190, Wish 164, Ice Beam 152, Struggle 150, Double-Edge 138, Double Team 100, Surf 92 (23 windows), Bubble Beam 83, Torment 80 (one window, s165 d9), Thunderbolt 75, Ancient Power 73, Agility 70 ... each below 200, many one-window or the drv2 forced-commit anchor. Struggle s7295 d8 -11 / OFF +2 x3 is the ohr1-left head.
- OFF is a tail (largest window 27); s6568 d104 -20 is the harness's 17-frame press pulse (sep1 item 3 / fsl1m); the SE 114 legs s6079 d3 -15 and s3738 d57 -13 are fsl1m pulse flips on a carried offset.
- Carried offsets: ON hit-SE / chain / held-item windows start from a nonzero previous offset in most rows (clean 104 of 439 hit SE, 170 of 645 chain, 190 of 800 held-item).

### 5. Engine commands behind the probed windows

| window | ROM script rows | engine command | file |
| --- | --- | --- | --- |
| poison / toxic end-turn tick | `DoTurnDmg+0x0` ex0 / SE 148 at commit -35 | `message` -> `status-animation` -> `hp` -> `turn-end` (starts 3-5 rows early) | `battleResolutionPresentation.ts` 1296, 1529, 2816; `battleHitSounds.ts` 207 |
| Knock Off hit | `HitFromAtkAnimation+0x1` ex0 97 -> SE 13 at 99 | `move-animation` (bodyLead 5) -> `hit-animation` SE 13 at 103 | per-move row of the move-animation script table (`moveAnimSounds.ts` / `animSoundOps.ts`); `battleHitSounds.ts` 140-155 |
| Triple Kick | `DoTripleKickAttack+0x2e` ex2 -> SE 123 at +12 | `move-animation` turn 0 / 1 per kick | none (no rule) |
| held item after Rain | `RainContinuesOrEndsEnd` -> `ItemHealHP_Ret+0x0` -> SE 8 | `general-animation` `HELD_ITEM_EFFECT` after a weather tick | `hpItemAnimationRows` / shb1 `hpItemAnimationSeGate` |
| Scary Face tail | last SE 130 188 -> exec end 249 -> SE 245 256 | `move-animation` -> `stats-change` (10 rows early) | `moveAnimSounds.ts` / `animSoundOps.ts` |

### 6. What not to chase

- The 3,567 ON remainder (395 windows) and the per-move segment-start constants (Rest, Yawn, Wish, Ice Beam, Struggle, Double-Edge, ...): each is below 200 and most are one-window or the forced-commit anchor.
- Triple Kick (C): the exec offsets differ per kick; the d44 held-item / stat / Confusion rows are carried and fall out of any fix upstream; no per-move constant fits.
- The SE 114 legs (s6079 d3, s3738 d57) and OFF s6568 d104: fsl1m pulse flips / the harness press, not the print's length.
- ON hit-SE and chain carried mass (no per-family offsets); stat SE outside Scary Face (inherited); the held-item scatter outside D and the SE 90 pair; weather (121, carried); Psychic (done); B4 (265).
- A global Leech Seed drain lag or `HP_TIMING.minimumFrames` -> 0 (hpb3: +621); a "4 vs 4 + 6" change for other commands after a weather tick (one T2 window: D only).

Not applied: no `src/` or `tests/` change; PROGRESS / ISSUES / ROADMAP / PAPERCUTS untouched (the step forbids editing them); the one new tool is python only (`winitem.py`); `npm test` / `npm run typecheck` / `npm run build` not run (the step forbids them with other workers' runs in flight; no `.ts` / test touched).

## ptc1: end-of-turn poison / toxic tick start (S11 #219 item 0; t2k8 landing 1 = item B)

Base `6b6053243`, commit `2979d78d5` (`battleResolutionPresentation.ts` only). Presentation timing only: no event / rule / RNG change.

**Rule landed.** The `PoisonTurnDmg` / `BurnTurnDmg` first glyph runs 5 rows after the previous end-turn print (a wore-off print such as Reflect / Light Screen / Mist / Safeguard ends, i.e. the `END_TURN_PRINT_SCRIPTS` labels plus `BattleScript_SafeguardEnds`). The engine started it 5 rows short (ROM 117 / 97 / 117 vs engine 112 / 92 / 112 in the three wore-off -> tick windows, including s499 d20 and s3738 d60, whose previous print is Safeguard ends). `endTurnChainLeadRows` now returns `END_TURN_PRINT_AFTER_PRINT_ROWS = 5` for those two labels when `endTurnPrintFollowsEndTurnPrint` holds. The dependent legs of the same windows move with it: SE 148 -5 x18 -> x12, cry@faint -4 x12 -> x0 (the KO-after-tick cry@faint -4 shares this cause in the wore-off windows). The gsp3 print -> statusanimation rows are unchanged (labs identical).

**Not landed (term left).** The after-MoveEnd tick windows (s499 d19 after a miss, s3738 d59 after "But it failed", s499 d13 after a Confusion self-hit, s499 d2 after a stat-up) are carried offsets: the previous miss / fail print is ~3 rows early and the previous hit / stat SE is -4 / -6, while the tick's own deficit is ~-1. No clean rule; the lab shape (tick after a hit) is exact through the hp tail. So the "3-5 rows early in six windows" is two causes: one clean (landed) and one carried from the previous command (not a rule).
Also open: weather print after a wore-off (SunlightFaded 97 vs 92) and the Leech Seed drain after it. Applying the +5 to all `END_TURN_PRINT_SCRIPTS` labels regressed one Leech Seed drain animation (SE 142 / 179 / 180: 0 -> +5, 10 rows; the drain gate was compensated by ldw / etp3), so the rule is restricted to the Poison / Burn tick labels. Burn is in the label set by analogy; no T2 wore-off -> burn window exists, so it is unverified. Leftovers / Ingrain / Wish / Leech Seed tick windows are unaffected (labs and T2 windows unchanged).

**Numbers.**
- Labs (`labCompare.sh`): gsp3-{toxic,willowisp}-{player,foe}-on, etp1 / etp2 poison / burn, fkt1-kotoxic-on, hpf4m-faintpoison-on: identical before -> after on all 11 (OFF poison labs too).
- T2 ON: mass 8,013 -> 7,884 (-129; the expected -130..-200 is reached only at its low end, because the carried windows did not fall out), exact 3,373 -> 3,382, 0 missing / 0 extra. T2 OFF: 639 -> 633, exact unchanged, 0 / 0.
- Census 0..199 both scenes: eventsDigest + error identical 200/200 (ON and OFF), type-sequence changes 0 (ON 7 battles with changed commands, OFF 9). tree/ copies deleted.
- Tests: 15 files (gsp / etp / fkt1 / off121StatusCommand and the importers of the changed constants; no `END_TURN_STATUS_DAMAGE_LEAD_ROWS` / `HP_END_TURN_PRINT_LEAD_ROWS` pin moved), `randomRoundSoak*` 9 files / 120 tests, `lbrd`: green, no re-pin. `npm run typecheck`, `npm run test:gate` (360 files / 2,839 tests), `npm run build`: green. No new test: no ROM-probed lab for wore-off -> poison exists yet (a Reflect / Safeguard + poison lab would pin it).

Evidence: `.integration/evidence/ptc1/` (`lab-base-on`, `lab-after-on`, `t2-after*`, `score-after-{on,off}.*`, `p1/`, `cen/`).
## fbp1 (2026-11-23): the faint box's button-ready frame matches the ROM at one-frame resolution; the s6568 d104 -20 is the T2 replay's press phase, not the box rule (measurement only; no `src/` / `tests/` change)

S11 #219 item 0, t2k7 rank 1 OFF s6568 d104 (sep1 item 3): both sides start the "KANGASKHAN fainted!" box on +523 and the ROM driver presses A every 17 frames (+506, +523, +540, +557, +574). The engine takes +540, the ROM takes +557 (SE 15 -3 -> -20).

**Lab, direct frames (Scene OFF).** `tools/battle-lab/fbp1-player-faint-kangaskhan-off.json` (aud241b-player-faint-off with the player's slot 0 = Kangaskhan, so T = 18 glyphs as in s6568; trace A, 18 idle, A, 800 idle). labCompare: 2 / 2 SE and 2 / 2 prints exact (SE 16 263 / 263). One-frame press scan with a single A at f (ROM `soundEventProbe`-style capture, `r-k296..302`; engine: `Engine.step` press-at-f sweep): the ROM's printer reaches state 2 (`sTextPrinters[0]` +0x1C = 2, `\p` RENDER_STATE_CLEAR) on row 299 and takes the first A on row 300 (a press on 299 is not remembered, 300 / 301 release the box); the engine's first accepted A is also 300. The ROM rule is state-2 first row + 1 = printer rise + T + 1; the engine's `isBattleResolutionButtonMessageAcceptable` (typedRows + 1 - `GATE_ACCEPT_LEAD_ROWS` 2 from the message command's first row, which is the ROM rise + 1 in labCompare's numbering) is the same row. Nothing to land: the faint box's ready frame is already the ROM's (the btn2 / btn1 pins stay as they are).

**T2 window, same drive numbering (one-frame scan, ROM and engine, drive with a single A in +524..+700; `.integration/evidence/fbp1/V*`).** ROM: the first A it takes is +541 (the printer is in state 2 from row 541; +540 is not remembered; +542 / +544 take it one / three rows later); engine: +540 (SE 5 on 541), +541 also taken. So in this window the engine is one frame early, and the pulse at +540 is the one the 17-frame cadence puts on the edge. The engine's own rule is the same in both settings (message first tick + 17 rows pre-press = ready; replay trace: message pre-step phase 17 = acceptable, +540), so the difference is where the T2 harness places the engine's message against the ROM's printer rise: the cmp rows put the engine `message` command on the ROM rise row (523 / 523), the lab puts it one later (282 vs rise 281) - the two harnesses label the engine's scheduled sounds one row apart (lab SE 16 is the faint command's first row + lead + 1, T2 + lead + 2, on the same `lead + FAINT_SOUND_OFFSET` schedule), and the replay's `dismissPress` mapping (engine pre-step frame -> ROM drive frame from the commit anchors) follows the T2 labels, not the lab's. Moving the engine's ready frame one row later in `src/` would put the lab's engine accept on 301 against the ROM's 300 and move the pinned btn2 edge, so it is not done.

**What it is.** A one-row phase gap between the T2 replay's press mapping and its sound/commit alignment (a scratch copy of `soundCensusRomReplay.ts` with `r = commit + (k - 1 - ...)` moves the whole engine timeline one row later - SE 16 506, message 524, SE 5 542 - so the press and the sounds cannot be fixed by one shift: the mapping needs the A frames and the sound labels placed independently). That file is on the "do not edit on the box" list (docs/cax31-session-handoff.md), so it is left for the supervisor; any window where the ROM's accept row falls on a pulse edge will show the same -17 / -20 step (the 17-frame cadence makes that about 1 box in 17).

**Not run (no `src/` change):** labCompare before / after, `rescoreAll.sh` T2 base / after, the 0..199 census digests, the `npm run compare` traces and the full test set are identical to the parent by construction. The lab above is the only new file; the input-ready rule is unchanged, so there is no play change for the website.

## fpf1 (2026-11-23): Focus Punch's strike body gets the counter lead, so the hit / hp / held-item chain after it is on the ROM clock

Evidence (git-ignored): `.integration/evidence/fpf1/` (`t2-{base-on,a1,a2,a3}` + `score-*.txt`, `p/on/310-d2*` / `1415-d47` / `1415-d49` / `310-d3` probes, `lab-fp-{base,a1}`, `census/`).

**Cause (source).** s310 d2 / s1415 d47: after the red-HP hit the engine's SE 90 is on the ROM row (-2) but the SE 152 chain of the held-item animation is 9 rows early (-9). The item animation starts on the ROM's hp row, and the engine's hp / hit commands sat ~6-9 rows ahead of the ROM because Focus Punch (264) was the one strike body without a body lead (`BODY_LEAD_RULE` skipped it as unaudited): the ROM prints "used" (`HitFromAtkString+0x1` ex2), then the animation kernel's counter lead (5 rows, as Thunder Punch's class B body) runs before the first body row, and the hit SE schedules from the body end. It is not an `IsBattleSEPlaying` gate: SE 90 does not gate the item animation in these rows (the ROM SE 152 is SE 13 + 63 + bar rows, the same as lab hie1-leftovers-on).

**Rule (`src/engine/battleResolutionPresentation.ts`, commit `6d153054a`).** `HIT1_SHAPE_A_MOVE_IDS` = {9, 264}: Focus Punch is shape A (counter lead 5 in front of the body, hit tail). The post-hit command clock moves +6 rows.

**Numbers.**
- s310 d2 SE 152 chain **-9 -> -5** (3 rows: ROM 904 / 936 / 968, engine 899 / 931 / 963); s1415 d47 the same shape (-9 -> -5). The hit SE 13 goes -2 -> -3 (it now schedules from the body end); body SEs unchanged (-2); SE 90 unchanged (-2).
- Labs (`labCompare.sh --scene on`, mass before -> after): aud250-focuspunch-opponent-on 12 -> 12, aud250-focuspunch-player-on 12 -> 12, mechanic-focus-punch-opponent-breloom-player-starmie 5 -> 4, mechanic-focus-punch-player-breloom-opponent-starmie 4 -> 5; hie1-leftovers-on 5, hie1-sitrus-on 0, hie1-shellbell-on 0 (unchanged, no Focus Punch).
- T2 ON (25 seeds, `rescoreAll.sh`, ROM files t2n): **8,063 -> 7,968 (-95)**, exact / offset 3,365 / 2,512 -> 3,370 / 2,507, 0 missing / 0 extra. Move-animation SE 6,360 -> 6,262, battle-controller SE 1,116 -> 1,119 (+3, the hit SE 13), stat-change 253, cry 331, bgm 3 unchanged. T2 OFF not re-run (the rule is Scene ON presentation only; the census OFF arm is byte-identical).
- Census 0..199 both scenes (`lsd194Census.sh`, `c15514b47` vs `6d153054a`, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 in both; ON 194 battles identical / 6 changed commands (63,530 commands, timing fields only, type sequences 0 changed), OFF 200 / 0 (62,225 commands), byte-identical shards 2 / 2; tree copies deleted.
- Tests: 15 files / 222 tests (battleResolutionPresentation, aud261MoveAnimSounds, aud250GeneralAnimSounds, fpc180 / fpp150 / fps147 Focus Punch, focusPunchOracleEvidence, hit1*, hie1-4 / hie7, hpd1, lbrd) all green, no pin moved. `npm run typecheck` clean, `npm run test:gate` 360 files / 2,839 tests green, `npm run build` ok at `6d153054a` (tree `5ba16a164`).

**Lost focus 16: not landed.** `FOCUS_PUNCH_LOST_FOCUS_PRE_PRINT_ROWS` stays 16 (no source row found for it; the ROM's `EffectFocusPunch+0x0` is 12 rows after the engine message, `+0xa` ex2 4 rows later, and the item SE 152 of s1415 d49 is -1). With the new lead the fit moves: T2 ON mass 7,968 at 16, **7,957 at 17**, 7,966 at 18. It is a refit of a fitted constant, not a source rule, so it was not landed; 17 is the measured plateau if a source row is found.

**Left.**
- The SE 152 chain after Focus Punch's strike is still -5 (SE 13 -3, SE 90 -2, body -2): the lead is the ROM's counter lead, the remaining rows are the body SEs' own -2 plus the item animation's start lead (restart 15 vs continue 9).
- s310 d3: the sleep status-animation SE 197 after the item heal stays -9 (ROM SE 1025 = `ItemHealHP_Ret+0x18` ex1 start + 20; the engine plays it at the status-animation command + 3). No source row explaining the +9 was found in the time; nothing landed.
- s1415 d50 was not probed.
- No per-family offsets for carried mass (t2k7 section 6).

## ptc2 (2026-11-23): ROM labs pin ptc1's +5 after a wore-off print; the +5 now covers the weather prints and the Leech Seed drain keeps its ROM clock (S11 #219 item 0)

Base `8312740e9`; commits `94b84245e` (item 1: labs + test, no `src/`), `6ed42ef6e` (item 2: `battleResolutionPresentation.ts`, labs, test). Presentation timing only: no event / rule / RNG change.

**Item 1: the rule is right, and the 5 has a source.** ROM labs `etp3-{reflect,safeguard}{tox,wisp}5-{on,off}` (`tools/integration/etp1MakeLabs.py`; Reflect / Safeguard cast on turn 1, wore off at the end of turn 5 next to the foe's / player's Toxic or Will-O-Wisp tick): every wore-off and tick first glyph is ROM = engine, both scenes. Source (ROM per-frame trace, reflecttox5-on): the last `waitmessage` frame W, `end2` W+1, `RunBattleScriptCommands_PopCallbacksStack` W+2 (`B_ACTION_TRY_FINISH` pops `gBattleMainFunc` back to `BattleTurnPassed`), `BattleTurnPassed` W+3 (`DoFieldEndTurnEffects` has nothing left, `DoBattlerEndTurnEffects` -> `BattleScriptExecute(BattleScript_PoisonTurnDmg)`), the tick's `printstring` W+4, first glyph W+6. A same-script printstring would run on W+1, so the script hand-off is 3 rows (`battle_main.c` `BattleTurnPassed`, `battle_util.c` `BattleScriptExecute`) and the printstring -> glyph rows of the engine's command convention are the other 2. Test `tests/ptc2WoreOffTick.test.ts` (fails with the constant at 0).

**Item 2: the rule is the same hand-off, for every end-turn script.** `END_TURN_PRINT_AFTER_PRINT_LABELS` is now every `END_TURN_PRINT_SCRIPTS` label except `BattleScript_DamagingWeatherLoop` (the sandstorm / hail tick keeps its own lead). `SunlightFaded` after `SideStatusWoreOff` was "97 vs 92" in the T2 notes: that is this 5 (ROM glyph 5574 = engine, lab reflectsunls5-on). The drain after a chained print: the drain's 9-row launch lag (`LEECH_SEED_DRAIN_LEGACY_LAG + 2`) was calibrated on a print that ended 5 rows early; with the print now exact the drain after a message that carries the lead gets lag 4 and `minimumFrames` -5 (`afterChainedEndTurnPrint`), so SE 180 / 142 / 179 stay on the ROM rows (5688 / 5706..5748 / 5801 on reflectsunls5-on). ptc1's attempt without that compensation put one drain at +5.
Labs `etp3-reflect{sun,sunls,rain,sand,sandls}5-{on,off}`: ON all five ROM = engine (prints and SEs, mass 0); OFF prints sun5 / rain5 / sand5 mass 5 -> 0, sunls5 / sandls5 drain print +5 unchanged (Scene OFF drain, sbx3's Pausex20 window, not touched). Test: same file (weather prints, ON drain print).

**Item 3: no rule landed (term left).** Probed `s648` d10 / d12 and `s319` d15 / d18 (ON, `t2k4/probe.sh`; engine drain command start against the ROM `LeechSeedTurnDrain+0x0` exec - the 9-row lag is the default, so "offset" = how many rows before the exec the engine's drain command starts, minus 9). Four contexts, four different previous-command errors, two signs:
- s648 d10 (after Pain Split; drain SE 180 ROM 585 / ENG 592, +7 now): Pain Split's attack SE 194 is already +4 (the body, 366 vs 370) and its `hp` command is floor 28 against the ROM's 21 rows anim end -> print (bar 12 rows for 11 HP), so the used-print / hold chain ends 8 rows late and the drain command starts 2 rows before the exec. The hp floor (ctl1 section 3), not a lag rule.
- s648 d12 (after Confuse Ray; ROM `MoveEnd` 680, drain exec 689, engine drain cmd 676 = 13 before, -4): the engine's `MoveEffectConfusion` message holds 92 from the print against the ROM's 95 (582 -> `EffectConfuse+0x36` 677). A message-hold length, one string.
- s319 d15 (after Light Screen; ROM SE 180 428 / ENG 430, +2): engine drain cmd 394, 6 rows before the exec 400 (ROM `MoveEnd` 392 -> exec 8). The Light Screen print chain's end sits 3 late.
- s319 d18 (after OHKO KO + send-in; engine drain cmd 884 = the ROM exec 884, 9 late): the switch-in command (min 103 from 761) is 9 rows longer than the ROM's `SendOutNew+0xb` 760 -> `FaintedMonEnd` 877 -> exec 884.
A "previous command's modelled length" rule would need four separate hp / message / switch-in corrections (+8 / -3 / +3 / +9), each of them in other windows' territory; nothing landed. The ldw1 note stands (s648 d10 needs the previous command's length, not a context flag), now with the cause named: the `hp` command's 28-row floor after Pain Split.

**Numbers.**
- Labs (`labCompare.sh`, 46 ON pins: gsp3-{toxic,willowisp}-{player,foe}, etp1 / etp3 drain and weather labs, fkt1-kotoxic, ldw1 / ldw2 receipts via their tests): summary rows identical before -> after (e.g. gsp3-toxic-player-on SE mass 46 -> 46, etp3-lightscreenls6-on 112 -> 112, etp3-reflectls6-on 50 -> 50). OFF versions of the same pins identical except the three weather prints above (mass 5 -> 0). New ON labs: 0 -> 0 (all exact).
- T2 (`rescoreAll.sh`, `t2-base` / `t2-after`, 25 seeds, `soundScoreboard.py`): ON mass 7,789 -> 7,789, exact 3,387 / offset 2,490 -> same, 0 missing / 0 extra; OFF mass 627 -> 627, exact 872 -> 872, 0 / 0. **The expected ON -50 .. -150 is not reached: nothing moves.** No ON seed has a wore-off -> weather end turn inside the scored windows (the s310 d16 / s648 d6 windows of the aud263 notes were not re-probed here; the ON engine.json of those seeds is byte-identical before -> after, so this rule does not reach them); the one engine.json that differs (s310 OFF) is a +5 on an end-turn print before a decision menu, and the ROM-driven cadence absorbs it.
- Census 0..199 both scenes (`lsd194Census.sh`, `94b84245e` vs `6ed42ef6e`, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 in both; type-sequence changes 0; ON 11 battles / OFF 12 battles with a changed command (`leadFrames` +5 on the message after a message, timing only); tree/ copies deleted.
- Tests: 207 files (importers of `battleResolutionPresentation`, gsp3 / etp / ldw / fkt1 / off121, greps for `END_TURN_PRINT_SCRIPTS` / `LEECH_SEED_DRAIN`, `randomRoundSoak*`, `lbrd`, `ptc*`): 1,829 tests green, no re-pin. `npm run typecheck` clean, `npm run test:gate` 360 files / 2,839 tests green, `npm run build` green.

**Left.** Scene OFF drain print after a wore-off weather print (+5 on sunls5 / sandls5, sbx3's); the four drain-after-X windows above (hp floor after Pain Split, Confusion message hold 92 vs 95, Light Screen chain end, switch-in length); T2 has no ON window this rule moves, so its mass saving is 0 until a seed with wore-off -> weather is scored.

Evidence (git-ignored): `.integration/evidence/ptc2/` (`lab-new-base` / `lab-base` / `lab-after` / `lab-off-*`, `summary-*.txt`, `t2-{base,after}`, `p3/p/on/` probes, `census/`).
## kse1 (2026-11-23): Knock Off window, Scary Face SE wait, held item after a Rain / Sun tick (T2 ON mass 7918 -> 7576)

Evidence (git-ignored): `.integration/evidence/kse1/` (`t2-{base,A,E,E7,D}-on`, `t2-{base,D}-off`, `score-*.{txt,json}`, `lab-*` labCompare dirs, `cen/` census, `segdelta.py` = per-segment engine - ROM rows of one seed). New labs `tools/battle-lab/kse1-{rain,sun}leftovers-on.json` (Rattata Lv50 with Leftovers, Rain Dance / Sunny Day x4, foe Seismic Toss, two turns). Commits: A `aa584e655`, E `cf13c4a5a`, D `02f32df80`.

**A. Knock Off (282) live window 48 -> 44.** The ROM's `gAnimScriptActive` is high 49 rows (labs `out2-knockoff{,rev}-on`: 68 -> 117), the shape-A window (idle 6 + live) is len + 1 = 50, so the live body is 44 (it was 48: the hit SE 13 / 12 and the print after were +4). Pins: `tests/animation/livePrep6MoveAdapters.test.ts` Knock Off `duration: [44, 44]`. Labs mass: `lead3-knockoff-player-on` 16 -> 4, `out2-knockoff-on` 16 -> 12, `out2-knockoffrev-on` 40 -> 20; SE 13 and the print after the hit exact in all three. T2 ON 7918 -> 7745 (-173).

**E. Scary Face (184) body ends with Cmd_end's SE wait.** The script's SE 130 (`SE_M_STRING_SHOT2`, 60-row song from script row 146) holds `gAnimScriptActive` to row 207 (exec end 249 -> print 252 -> SE 245 / 256); the engine's S-body window lacked those 14 rows because `cmdEndSeWaitRuleApplies` excluded the lead-rule classes (`CMD_END_SE_WAIT_S_BODY_MOVE_IDS` = {184}); `HIT1_CMD_END_SE_WAIT_ROWS` carries `[184, 14]`. The body SE clock lead went 5 -> 7 (`LEAD4_SOUND_CLOCK_LEADS`): with the window right the labs were +2 on the body SEs. Pins moved: `tl204ZeroTailRows` scary-face used -> print 319 -> 333 = the ROM row 333 (residual -14 -> 0; post 2, body / hypothesis columns 304 / 2 count the SE wait's post twice), `aud248StatChangeSounds` scaryface 12 -> -2, `aud242kMoveAnimSounds` scaryface-player 0, `hit1MoveHitTiming` (rule applies, wait 14), `land97IdleLeadRows` (+14), `liveNext5MoveAdapters` ages (helper `"184@190": 12`). Labs mass: `aud242k-scaryface-player-on` 74 -> 2, `mechanic-scary-face-{player-rhyhorn-opponent-shuckle,opponent-rhyhorn-player-shuckle}` 18 -> 2 each. T2 ON 7745 -> 7621 (-124: -100 window, -24 clock).

**D. Held item after a Rain / Sun tick (the idle controller).** Not the shb1 gate: in s2 d10 the item chain is `HELD_ITEM_EFFECT` (Leftovers), whose command lead is the restart lead 15. After a Rain / Sun tick the weather script's Cmd_end drained its SE, the controller is idle, and the item's `playanimation` launches on the script's exec row (ldw1's start). Labs (ROM captured): `kse1-rainleftovers-on` all item SEs and the print after +9 in both turns (mass 90 -> 0), `kse1-sunleftovers-on` +14 with the Rain rows, +5 with 9 (mass 50 -> 0 with 14: Sun's command ends 5 rows later than the ROM's idle point). Landed: lead 15 - 9 (Rain) / 15 - 14 (Sun), Scene ON, `HELD_ITEM_EFFECT_IDLE_CONTROLLER_EARLY_ROWS`; Sandstorm / Hail untouched (their loop ends in hp rows, ldw2). New `tests/kse1WeatherItemIdleController.test.ts`. T2 ON 7621 -> 7576 (-45); s2 d10 +10 -> +1.

**Numbers.** T2 ON (25 seeds): mass 7918 -> 7576 (-342), exact 3378 -> 3391, offset 2499 -> 2486, 0 missing / 0 extra. T2 OFF (24 seeds): 639 -> 639, exact 872, offset 261. hie1 labs (`cheri` 10, `leftovers` 5, `shellbell` 0, `sitrus` 0) unchanged before / after. Census 0..199 both scenes (`19891ab6d` vs `02f32df80`): eventsDigest + error identical 200 / 200 each, type-sequence changes 0, ON 47 battles with timing-only changed commands (63,530 commands), OFF 0 changed (62,225); tree copies deleted.

**Left.**
- Scary Face SE 245 (the stat-change SE inside `STATS_CHANGE`) is still +2 in the labs: the stat-change command's own internal term, not the body.
- s165 d18: Knock Off's SE 13 is exact, and the following Rock Slide moved +8 -> +4 (SE 131 x20, 13, 322, 16) with the 114 / 15 / 47 rows after it exact; the remaining +4 is Rock Slide's own body, not probed here.
- s2 d10 keeps +1 on the item chain; the `136` cries (-2) and SE 15 / 125 (-7) before it are the send-in terms of other steps.
- Sun's +5 (the SUN_CONTINUES command length against the ROM's idle point) is folded into the item's 14; a Sun lab on the tick's own command length would remove the fit.
## ttf1 (2026-11-23): Solar Beam second turn after a super-effective hit; Supersonic lab pair (no rule)

Evidence (git-ignored): `.integration/evidence/ttf1/` (`t2-{base,a,b,after}` + `score-*.json`, `p/on/` probes of s8108 d11 / d20, s830 d1, s165 d11, s648 d0, `lab-*` runs, `census/`, `reeng.sh` / `segdiff.py` helpers). Commits: item 1 `9805a8579`, item 2 `f79f69387` (labs only).

**Item 1: Solar Beam second-turn print (landed, narrow).** s830 d1 / d10 had the second-turn Solar Beam used print + SEs +17 / +12 late. Cause (source shape): the second turn's used print (`HitFromAtkString+0x1`) carries `twoTurnSecondPrintLead` = 6 (- 10 player) + the print's kernel execution, a press lead calibrated on a locked continuation (no other action in the resolution). After another action the action transition already places the print message on its ROM row (+1), so the lead counted the effect-script rows twice. Where that transition is exact is not general, though; three lab windows measured (foe Solar Beam, slower than the player, player acts first, ROM vs engine used-print / SE rows):

| player's first action | lead kept: engine - ROM | lead dropped | landed |
|---|---|---|---|
| Karate Chop (super effective, result message `BattleScript_HitFromAtkAnimation+0xf`) | +11 | **-7** | dropped |
| Tackle (neutral, no result message) | **-4** | -22 | kept |
| Growl (stat chain, engine stat tail already 27-42 early) | -24 | -42 | kept |

So the rule is: Solar Beam (76), previous action ended on the hit script's result message (the last event before the `MoveEnd` events is a message from `BattleScript_HitFromAtkAnimation`) -> no press lead (`lastEventBeforeMoveEnd` + `twoTurnSecondPrintLead`). A neutral hit keeps the lead because the engine's transition after a bare hp command is 18-22 rows short of the ROM's (the lead is what closes it). That asymmetry is the real defect behind both signs: the transition after a hit without a result message is short; the lead masks it. Not fixed.
- Experiment (not landed): dropping the lead after any `MoveEnd` for all two-turn moves, T2 ON 7,789 -> 7,899 (+110): s165 d11 (Fly after a MoveMissed chain, engine message 12-14 rows early, +6 -> -11), s8108 res20 (Dig +4 -> -13), s3738 res47 (player Dig after the Scary Face stat chain, -9 -> -16, kse1's tail) lose more than s6 / s830 gain. Solar Beam only: 7,739; the effectiveness-message predicate: **7,755** (s830 res10 -16 is not a result-message window and stays).
- Numbers: T2 ON (25 seeds, `rescoreAll.sh` ROM files t2n): **7,789 -> 7,755 (-34)**, exact / offset 3,387 / 2,490 -> 3,388 / 2,489, 0 missing / 0 extra; s830 res1 mass 35 -> 1 (SE 201 +17 -> -1, SE 12 +18 -> 0). Below the expected -50..-250: the Dig / Fly halves are not landable (below). T2 OFF: the scoreboard has no OFF seeds in t2n; the rule only changes a Scene ON used-print lead and the census OFF arm is identical.
- Labs (`labCompare.sh --scene on`, mass before -> after): chg2-solarbeam-player-on 4 -> 4, chg2-solarbeam-opponent-on 4 -> 4, chg3-solarbeam-tackle-player-on 87 -> 87, liv2-solarbeam-player-on 4 -> 4, sbm1-sun-next-player-on 36 -> 36, sbm1-sun-same-player-on 2 -> 2, chg4-dig-lightscreen-on 30 -> 30, chg2-fly-opponent-on 4 -> 4, chg2-razorwind-opponent-on 8 -> 8. New: ttf1-solarbeam-slowfoe-supereff-on **33 -> 27**, ttf1-solarbeam-slowfoe-tackle-on 62 -> 62, ttf1-solarbeam-slowfoe-on (Growl) 150 -> 150, ttf1-dig-slowfoe-on 200 -> 200.
- Test: `tests/ttf1SolarBeamSecondTurn.test.ts` (labs: Solar Beam SE 201 / 13 at 1396 / 1594 after a super-effective hit, ROM 1404 / 1601; 1283 / 1481 after a neutral hit, ROM 1288 / 1485).

**Dig s8108 d11 (not landed).** A confused Dig first turn: ROM SE = `BattleScriptFirstChargingTurn+0` row + 25 (clean 14 -> 39, confused 512 -> 537). `chargeTurnSoundLead` returns {} for the confusion detour (the opener's execution E = 79 follows the status-animation's exec 75), so the sound lead the clean case gets (16 - E) is not applied; the lead needed is ~9, there is no formula for it, and no second window or lab (ttf1-dig-slowfoe-on is the clean shape, 200 unchanged). Term left: ~55 mass. s97 -13 x2 is the sun Solar Beam case sbm1 closed.

**Dig / Fly / Razor Wind second turn (left).** Same source shape as Solar Beam, but their windows carry other errors the lead was hiding: the MoveMissed chain (engine message 12-14 rows early after a miss, s165 d11 / s8108 d20) and kse1's Scary Face tail (s3738 res47). Fix those first, then the lead can be dropped for them too.

**Item 2: Supersonic (nothing landed; lab pair added).** The old `mechanic-supersonic-*` labs hit `Dustox` 294 / `Onix` and in the engine the Supersonic misses (seed 305419897: 55% accuracy, the engine misses where the ROM hits), so there are no body SEs (0 exact, 18-19 missing). New pair `ttf1-supersonic-{opponent-magneton-player-mantine,player-magneton-opponent-mantine}-on` (s5569's species, seeds 10 / 11 where ROM and engine both hit): both sides give s5569 d12's two constants exactly: body SE **-2** (x6), Confusion status SE **-11** (x6), the confusion print -13, the confused-self-hit print -13 / -17 (mass 144 / 155 per lab, labs 19-20 SEs). ROM rows (opponent lab): print end 70, anim launch `EffectConfuse+0x2e` 77, A0 79, first SE 86, last 106, A1 150, `MoveEffectConfusion+0x7` 155, SE 176 at 158. Engine: body command 70 -> status command 144 = lead 0 + 74.
- `[48, 0]` in `STA5_STATUS_BODY_TAIL_ROWS` (the status-tail class with the lead in front): SE -2 -> -3, status command 144 -> 127, i.e. the tail would have to be **+28** (ROM 85 = lead 9 + A0..A1 71 + 5 vs engine 57 = lead 7 + 51 - 1). 28 = 2 (lead 9 vs 7) + 5 (`clearmonbg` tail, sbm1) + 21 (ROM A0..A1 71 vs the adapter's 51 - 1 + ...: the ROM's A1 is 44 rows after the last SE, the adapter's last ring window ends 31 after it); only the 5 has a source row, the other ~21 are unexplained. `case 48: return clearMonBgTailWindow(51)` changed nothing (the presented body length is not the adapter window on this path; reverted).
- Landing a table entry would be a free fit to three windows with the same shape (s5569 d12 + two labs), not a derived rule, so nothing landed. Term left: Supersonic ~143 (s5569 d12 -2 x6 / -11 x6 + the print tail). Next step: find the ROM rows between the last ring's creation and `anim end` (44 vs 31) in `gSupersonicRingSpriteTemplate`'s `TranslateAnimSpriteToTargetMonLocation` -> `StartAnimLinearTranslation` callback chain (the unexplained rows after the last ring), then the status head's 4-row launch gap.

**Gates.** Census 0..199 (`lsd194Census.sh`, `0524ed6fd` vs `f79f69387`, SHARDS "0 1", JOBS 2): eventsDigest + error identical **200 / 200** in both scenes; ON 197 battles identical / 3 changed (63,530 commands, timing only, 0 type-sequence changes), OFF 200 / 0 (62,225 commands); tree copies deleted. Tests: 218 files / 2,125 tests green (every file importing `battleResolutionPresentation`, chg*, sbm1*, cfs1*, swt1*, fam1*, randomRoundSoak*, lbrd, `isChargeTurnOpener` / `SUPERSONIC` greps), no pin moved. `npm run typecheck` clean, `npm run test:gate` 360 files / 2,839 tests green, `npm run build` ok.

**Supervisor fold note (2026-11-23, reversible):** ttf1 item 1 (`9805a8579`, the second-turn Solar Beam press-lead drop after a result message) was **not folded**: its `src/` hunk and `tests/ttf1SolarBeamSecondTurn.test.ts` were reverted on the fold, the four labs kept. Reason: the rule is restricted to Solar Beam only because its general form (every two-turn move after `MoveEnd`) made T2 ON +110, and its own pin sits 5-8 rows off the ROM (1396 / 1594 vs 1404 / 1601), so it is a per-family fit over the real defect named above (the engine's transition after a bare `hp` command is 18-22 rows short of the ROM's). Next: measure and land that transition, then re-check the second-turn leads of Solar Beam / Dig / Fly on these labs.

## swi1 (S11 #219 item 0: the three "previous command length" terms, main/ts lane)

Base `416604dfe`; one commit (`753b51c5d`); items 1 and 2 landed nothing (no source rule). Evidence `.integration/evidence/swi1/` (git-ignored).

**Item 1, foe replacement switch-in tail: no rule to land, the two windows measure different quantities.** Probed s165 ON d22 and s319 ON d18 on the current tree. s165 d22 (the post-cry window t68m class C / t2k8 rank 5 call "-9") is **exact** now: swt1's `+9` (`OPPONENT_SEND_IN_NEXT_PRINT_FRAMES`, foe `switch-in` with `aiSwitch`) already covers the ROM rows after `BattleScript_FaintedMonSendOutNew+0x10` (the cry / `SE_BALL_OPEN` wait, exec 872 -> `FaintedMonEnd` 877 -> next script 884); the "-9" in t2k8 predates swt1. s319 d18 ("the switch-in runs 9 rows long") is the **Leech Seed drain SE after the send-in**: ROM `BattleScript_LeechSeedTurnDrain+0x0` at 884 against the engine's `general-animation LEECH_SEED_DRAIN` command at 884 (the ldw1 lag-0 drain after the opponent's send-in); the drain SE is -1, so the 9 rows ptc2 saw are the swt1 +9 already counted in the command start, not an unmodelled tail. hie7's `-6` is the player-side resume (not this window). Labs (`labCompare.sh --scene on`, before = after, no source change): swt1-foe-faint-poison mass 2,416 (pre-existing, ROM 43 / ENG 40 se, 3 missing), hie1-leftovers-on 5, hie2-sitrus-opp-on 0, hie6m-sendin-leftovers-on 0. **Term left:** swt1-foe-faint-poison's 2,416 (its own doc line, the poison tick after the replacement), not a switch-in tail.

**Item 2, Confusion message hold: no rule, the +3 is not in the hold.** The edit I tried (`BattleScript_MoveEffectConfusion` printstring holds 64 + 3 -> s648 d12 drain -5 -> -2) made the confuse labs worse (aud242n-confuseray-{player,opponent}-on SE mass 6 -> 21, mechanic-confuse-ray-player-chinchou-opponent-onix 0 -> 18, hcr2-confuseray-foe-on unchanged at 0): in those labs the hold is exact at 64 (next command and the later `MoveUsedIsConfused` SEs land on the ROM rows). Reverted. The ROM rows in s648 d12: `MoveEffectConfusion+0xa` ex0 612, `EffectConfuse+0x36` 677 (612 + 64 + 1), `MoveEnd+0x0` 680, `LeechSeedTurnDrain+0x0` 689: the extra 3 rows are `EffectConfuse+0x36 -> MoveEnd` ahead of the end-of-turn drain, i.e. the drain's launch lag after a status move's tail (engine `LEECH_SEED_DRAIN_LEGACY_LAG` + 2 ahead of the drain), not the message. **Term left:** the Leech Seed drain's launch lag after `EffectConfuse` (12 ROM rows from print end to `TurnDrain`, 9 modelled); needs a same-shape window set on other status moves before it is a rule.

**Item 3, Pain Split hp rows: landed.** The two hp commands of `BattleScript_EffectPainSplit` had the plain `HP_TIMING` (28-row floor). ROM exec rows (aud261 labs; s648 d10 `+0x10` 431, `+0x1c` ex1 434 / ex0 446, `+0x2a` 449-450, `+0x2f` 452; lab `+0x1c` 143-181, `+0x2a` 184-185, print 187): the attacker's bar runs bar + 1 rows from `+0x1c` ex1 after 3 rows from the animation's end (tail 3), the target's bar + 1 rows plus 6 to the printstring's first glyph (tail 6). `PAIN_SPLIT_ATTACKER_HP_TIMING` / `PAIN_SPLIT_TARGET_HP_TIMING` (matched by the opcode shape ORWORD after `attackanimation; waitanimation` / COPYARRAY after the attacker's `datahpupdate`), `tests/swi1PainSplitHpTail.test.ts`. The mechanic-pain-split lab's second bar is a real 20-row bar and the same tails give exactly the ROM's 23 / 27 row intervals.
Numbers: s648 ON d10 chain end +7 -> -3 (10 rows, the residual is the move-animation head, below); aud261-painsplit-{player,opponent}-on SE mass 48 -> 24, prints 18 -> 6; mechanic-pain-split-{player,opponent}-... SE mass 11 / 13 unchanged, **prints 13 -> 15 / 15 -> 17 (worse by 2)**: these labs' `move-animation` command ends 9 rows before the ROM's (SE 194 -3, hp start 517 vs ROM 526), the old floor was compensating it by luck; the hp intervals themselves are now ROM-exact. **Term left (pmc1's lane, per-move script lengths):** the Pain Split `move-animation` length: aud261 labs SE 194 +4 / hp start -3, mechanic labs SE 194 -3 / hp start -9; fix it and the residual -3 / -9 print offsets go with it.
T2 (`rescoreAll.sh` -> `t2-{base,after}`): ON mass **7,447 -> 7,407 (-40)**, exact 3,400 -> 3,400, offset 2,477, 0 missing / 0 extra; OFF **627 -> 627** (unchanged, no Pain Split window), 872 exact / 261 offset, 0 / 0. Below the -50..-150 expectation: items 1 and 2 had no rule.

**Gates.** Census 0..199 (`lsd194Census.sh`, WORKTREE vs `416604dfe`, SHARDS "0 1"): eventsDigest + error identical **200 / 200** in both scenes, 0 changed commands (63,530 ON / 62,225 OFF; the census has no Pain Split window), tree copies deleted. Tests: 84 files / 1,451 tests green (swt1*, hie*, hpb3*, cfs1*, sta*, randomRoundSoak*, lbrd, every file importing `battleResolutionPresentation`, painSplit / PAIN_SPLIT greps), no pin moved. `npm run typecheck` clean, `npm run test:gate` 360 files / 2,839 tests green, `npm run build` ok.
## bht1 (2026-11-23): action -> next-action transition after a hit / status move (no rule landed; table)

Evidence (git-ignored): `.integration/evidence/bht1/` (`lab-base1`, `lab-m1`, `lab-m2`, `lab-tt` runs and tables, `t2-base`, `resid.py` = the residual table below, `gen.py` = the lab generator). Question (ttf1's fold note): is the engine's transition from a neutral hit (hit script ends on the bare `hp` command, no result message) to the next action's used print 18-22 rows SHORT of the ROM's, with `twoTurnSecondPrintLead` (6 + exec) covering for it? **No: not a general shortfall, so no `src/` change.**

**Method.** 8 new labs on the ttf1 lab shape, both speed orders (`bht1-{neutral,supereff,nve,status}-{pfirst,ofirst}-on`: Karate Chop vs Wartortle / Snorlax / Gloom, Growl first), 2 move labs (`bht1-mv-{slash,psychic}-pfirst-on`) and 2 two-turn labs (`bht1-{kc,slash}-solarbeam-slowfoe-on`). ROM rows (`hcr3mProbe`, table frame = probe row + 1): `BattleScript_HitFromAtkAnimation` +0x3 hitanimation, +0x6 healthbarupdate (hb), +0x8 datahpupdate (exec flag 2 for the bar run = F + 2 rows, F = `battleHealthBarAnimationFrames`), +0xa critmessage, +0xb / +0xf waitmessage, +0xe resultmessage, +0x12 seteffectwithchance, +0x13 tryfaintmon, the `MoveEnd` cases, then the next action's `HitFromAtkString+0x1` print. The lab engine's RNG is not the ROM's, so the engine's damage (and F) differs from the ROM's by a few rows; compare gaps after subtracting dF.

| lab (first action -> next print) | hp start ENG-ROM | gap hb/hp -> next print ROM / ENG | dF | residual (gap diff - dF) |
|---|---|---|---|---|
| neutral KC, player first / opp first | -6 / -6 | 38 / 37 | -1 | 0 / 0 |
| super effective KC, p / o | -6 / -6 | 45 / 44 | -1 | 0 / 0 |
| not very effective KC, p / o | -6 / -6 | 15 / 15 | 0 | 0 / 0 |
| Slash (neutral) | 0 | 54 / 52 | -2 | 0 |
| Psychic | 0 | 64 / 61 | -3 | 0 |
| KC -> Solar Beam second-turn print, lead dropped (message start; with the lead the glyph is 18 later) | -6 | 46 / 45 | -1 | 0 (glyph +11 with the lead) |
| Slash -> Solar Beam second-turn print, lead dropped | 0 | 70 / 68 | -2 | 0 (glyph +16 with the lead) |

- The hp command -> next used print / result message transition is **exact after neutral, super-effective and not-very-effective hits, in both speed orders** (residual 0 in all 8 + 4 windows). There is no 18-22 row shortfall to hide.
- The offsets the labs do show come from the previous action's body: the hp start (hit animation + body) is -6 after Karate Chop, 0 after Slash / Psychic, about -21 after Tackle (no live body adapter: placeholder `minimumFrames` 32, no body SEs; SE 13 -14), and Growl's stat chain starts -27..-29 early (no Growl body adapter; ROM `StatDownDoAnim` A 59-111, print 115-191, MoveEnd 285-292, next print 297; the stat message -> next used print transition is exact). Those are pmc1's per-move animation script lengths.
- So the Solar Beam second-turn lead (`twoTurnSecondPrintLead`, 18 rows here = 6 + exec 12) does **not** compensate a general transition error. After a modelled-body hit it is simply +11 (KC) / +16 (Slash) too late; after a Tackle / Growl first action it is "right" only because those previous bodies are 21-27 rows short. ttf1's three-window table (KC +11 / -7, Tackle -4 / -22, Growl -24 / -42) is that: -7 is the KC hp-start -6 and dF -1 (residual 0); -22 is Tackle's -21; -42 is Growl's.
- Per the brief's "not general" branch nothing is landed; T2 ON stays at 7,447 (exact 3,400 / offset 2,477, 0 missing / 0 extra; `t2-base`), labs unchanged (no `src/` change; census, pin tests and typecheck not needed). Not a play change (no input-ready row moves).
- Next (belongs to pmc1's per-move bodies, not a transition rule): once Tackle / Growl-class moves have a live body adapter, the two-turn press lead can drop after every hit-ended action (expected: the T2 +110 of ttf1's experiment, the Tackle / Growl-preceded windows, is the part that stays covered by missing bodies; the MoveMissed chain (s165 d11 Fly, engine message 12-14 early) and the Scary Face stat chain (s3738 res47) are separate known errors). The labs `bht1-kc-solarbeam-slowfoe-on` and `bht1-slash-solarbeam-slowfoe-on` are the ready check (second-turn print +11 / +16 now, 0 after).

## pmc1 (2026-11-23): per-move script rows against the engine's sound clock (T2 ON mass 7447 -> 7176)

Evidence (git-ignored): `.integration/evidence/pmc1/` (`t2-{base,A,C,after}-on`, `t2-{base,after}-off`, `score-*.{txt,json}`, `lab-*` labCompare dirs, `b/` and `b2/` = `t2k4` attribution before / after, `census/`). Commits: A `07c94d95a`, B `f989f1996`, C `de0df67f1`, D `5df6c5069`. Method: for each remainder move of t2k8 section 4, the ROM script rows (`data/battle_anim_scripts.s`: pre rows, first SE row, wait rows, `Cmd_end` waits) against the live window and the sound clock (`labCompare.sh --scene on`, then `t2k4/attr.py` windows on the 25 ON seeds). The segment-start `body:X` label is the ROM's `gCurrentMove`, so a window whose first SE belongs to another command (Rest / Bulk Up / Amnesia / Earthquake: SE 197 sleep and SE 212 Charm rows) is not that move's constant.

| Move | ROM rows vs engine | Result |
|---|---|---|
| Surf 57 | `SE_M_SURF` at script row 29 (after `delay 24`), the table's model gives 26; window and hit SE exact | A: `SOUND_EXTRA_LAG_ROWS` {57: 3}; lab `hpd8-surf-player-on` 3 -> 0, T2 -57 |
| Wish 273 | script lead L = 2 against the clock's 7 (SE_M_REFLECT ROM 91, engine 96; the four SEs all +5; the next print -1 is the window, untouched) | B: `BODY_SOUND_LEAD_ROWS` +5; lab `aud242k-wish-player-on` 24 -> 4 |
| Future Sight 248 | same class, +5 (`etp1-futuresight-on` SE 189 / 184) | C: +5; lab 22 -> 12 (the rest is a later Seismic Toss, not this move) |
| Soft Boiled 135 | +5 on all three SEs (`aud242r-softboiled-player-on`) | C: +5; lab 15 -> 0 |
| Belly Drum 187 | +4 (`species-audit-golem-prep5-belly-drum-player`) | C: +4; lab 44 -> 20 (the remaining 20 is the lab's Tackle with no body adapter) |
| Mean Look 212 | +3 (`species-audit-golbat-prep4-mean-look-player`) | C: +3; lab 39 -> 21 (same Tackle artefact) | (print rows LANDED by mlb1: tail 7)
| Swagger 207 | +3 on the five body SEs (`aud242f-swagger-player-on`) | C: +3; lab 15 -> 0 |
| Smokescreen 108 | LEAD4 clock lead 5 -> 7 (SE 135 / 159 ROM 71 / 111; three T2 segment starts +2) | D: lab `aud242k-smokescreen-player-on` 6 -> 2 (the stat-change SE 245 is +2, see Left) |
| Thunderbolt 85 | window exact; SE 215 and both SE 119 are -1 after the third SE 118 (ROM 112 -> 172 = 60 rows; script 11 + two blend waits of 13 + 22 = 59). Blend model symmetric (0 -> 13 and 13 -> 0), segment sprites are not counted by `gAnimVisualTaskCount` | carried: no script term found for the extra row, a trim would be a fit |
| Torment 259, Agility 97 | labs exact (`aud258-torment-player-on`, `aud242a-agility-player-on` body SEs); the T2 -10 / -13 steps start at command 8 / 21 of a long segment, so they are inherited | carried |
| Ice Beam, Ancient Power, Earthquake, Yawn, Double-Edge (lab 1 / 0), Rest, Amnesia, Bulk Up, Bubble Beam, Double Team | own SEs and windows right; remaining mass is +-1 / 2 noise or an inherited offset | carried |
| Struggle | forced-commit anchor, skipped by the brief | - |
| Triple Kick 167 | hit 1 -12 / hit 2 +11 (3 windows): the inter-hit gap is 23 rows long in the engine, a multi-hit structure issue, not a per-move constant | carried |
| Stun Spore, Sandstorm | the -8 / -14 steps begin at command 7 / 6 of the segment, not at the first body | carried |

**Numbers.** T2 ON (25 seeds): mass 7447 -> 7176 (-271), exact 3400 -> 3464, offset 2477 -> 2413, 0 missing / 0 extra; move-animation SE 5947 -> 5676, stat-change SE unchanged (221). Stepwise: A 7447 -> 7390, B + C 7390 -> 7184, D 7184 -> 7176. T2 OFF (24 seeds): 627 -> 627, exact 872, offset 261, 0 / 0. Census 0..199 both scenes (`lsd194Census.sh`, `bd3e25bd6` vs `5df6c5069`, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 each, type-sequence changes 0, 0 changed commands in OFF (byte-identical shards 2 / 2; ON differs in the `sound` fields only), tree copies deleted. Pins that moved: `tests/aud242kMoveAnimSounds.test.ts` wish-player delta -5 -> 0 (ROM 91 / 218 / 234 / 251) and smokescreen-player -2 -> 0 (ROM 71 / 111), `tests/aud242fMoveAnimSounds.test.ts` swagger-player -3 -> 0 (the five SE 193 / 194 rows).

**Left.**
- The stat-change SE after a status body (Smokescreen SE 245, Agility SE 239) is +2 in the labs: the stats-change command's own term, as for Scary Face in kse1.
- Wish's window is 1 row short of the ROM (next print -1 after the lab), left because the adapter duration is a pixel-pinned accepted window.
- Thunderbolt's -1 after the third SE 118 (about 24 T2 mass) has no source row yet.
- The `BODY_SOUND_LEAD_ROWS` leads are calibrated on one lab side per move (player); an opponent-side lab would confirm them (T2 has both sides in the windows and none got worse).

## hsw1 (2026-11-23): the post-hit clock of every damaging NONE-class move (T2 ON mass 7136 -> 6841)

Evidence (git-ignored): `.integration/evidence/hsw1/` (`inv.json` move inventory, `tab.py` / `tab-sw.txt` per-lab table, `lab-kc-*` / `lab-sw` / `lab-g1` / `lab-g2` labCompare dirs, `t2-{base,after}`, `score-*`, `cen/` census). Method: of the 183 damaging Factory moves, `inv.ts` listed those in no body-lead class (`BODY_LEAD_RULE`: "NONE" keeps its script lead in the tail, so the hit animation / hp commands sit 6 rows early); 41 had a live body (Karate Chop from bht1 + 40 swept), each got a `hsw1-<move>-pfirst-on` lab (base `ttf1-solarbeam-slowfoe-tackle-on`, first action only) and `tab.py` read ROM gAnimScriptActive length A, the ROM hit SE (12 / 13 / 14) row and healthbarupdate start (second exec-2 run) against the engine's hit SE and hp command. The ROM A1 -> healthbarupdate is a constant 38 rows and the engine's hit -> hp a constant 35, so every offset below is the missing / extra post-hit lead, not a per-move constant.

| Move (id) | Windows | ROM A / hp start, hit SE before | Class | After | Status |
|---|---|---|---|---|---|
| Karate Chop (2) | 4 labs | 48 / -6, +1 | shape-A | 0 / 0 | landed 63fab17df |
| Mega Punch 5, Vice Grip 11, Gust 16, Rock Throw 88, Smelling Salt 265, Needle Arm 302, Mud Shot 341, Poison Tail 342, Covet 343 | 1 lab each | 159 / 41 / 130 / 86 / 120 / 107 / 144 / 197 / 135: all -6, +1 | shape-A | all 0 / 0 | landed 6e1345087 |
| Night Shade 101, Mist Ball 296, Silver Wind 318, Superpower 276 | 1 lab each | -7 .. -8, 0 .. -1 | shape-A | 0 / 0 | landed fb435aa01 |
| Luster Purge 295, Signal Beam 324 | 1 lab each | -9, -2 | shape-A | -1 / -1 | landed fb435aa01; the live body is 1 row short of A + 1, carried |
| Spark 209 | 1 lab | -11, -4 | none | -2 / -2 with shape-A, lab mass 435 -> 460 | carried: body 10 rows short of the ROM (115 vs 125) |
| Dragon Breath 225 | 1 lab | -9, -2 | none | -3 / -3 with shape-A, mass 456 | carried: body 10 rows short (83 vs 92) |
| Scratch, Tackle, Strength, Waterfall, Bone Club, Poison Sting, Fury Attack, Bullet Seed, Icicle Spear, Leech Life, Twister, Return | 1 lab each | engine window 32 = the generic body with no live adapter | none | - | carried to pmc1 (per-move bodies); the offsets above -12 .. -215 are the missing body, not the lead |
| Triple Kick, Twineedle, Pin Missile, Spike Cannon, Rock Blast, Bonemerang | 1 lab each | multi-hit: engine hit counts differ from the ROM's | none | - | carried (multi-hit structure, as pmc1's Triple Kick) |
| Dynamic Punch, Frustration, Present, Zap Cannon, Hidden Power | 1 lab each | accuracy / friendship / power divergence, or no engine output | none | - | carried (unreliable rows from the engine RNG) |

**Numbers.** T2 ON (25 seeds): mass 7136 -> 6841 (-295), exact 3464 -> 3480, offset 2413 -> 2397, 0 missing / 0 extra; move-animation SE 5636 -> 5390, battle-controller SE 1007 -> 984, stat-change SE 221 -> 195. Census seeds 0..199, both scenes: eventsDigest + error identical 200 / 200 (ON: 29 battles with changed command timing, OFF: 0). Labs (ON, mass): Karate Chop 21 -> 3 / 27 -> 4 / 18 -> 0; Mega Punch .. Covet 6 / 3 / 3 / 6 / 5 (see summary lines); Night Shade 22 -> 1, Mist Ball 47 -> 14, Silver Wind 28 -> 3, Superpower 79 -> 46, Luster Purge 52 -> 19, Signal Beam 35 -> 10.

**Pins moved.** `tests/iu120UniversalRows.test.ts` Karate Chop route (54 -> 60 rows: lead 5 + tail 1; ROM healthbarupdate in the bht1 labs) and `tests/apx221PresentationGateApproximate.test.ts` Signal Beam 324 (148 -> 156 rows = the hsw1 Signal Beam lab's window, hp start -1 from the ROM healthbarupdate). `tests/helpers/iu120Rows.ts` `SHAPE_A_RULE_IDS` carries the new ids.

**Left.** The carried bodies above (pmc1); Luster Purge / Signal Beam's 1-row body shortfall; Dragon Breath and Spark need their body windows (+10) before the class can apply; the stat-change SE after a status body stays with ztl1.
## ztl1 (2026-11-23): Scene ON zero-tail bodies re-measured; four more S-lead bodies; the stat SE after an S-lead body (T2 ON 7176 -> 7076, OFF 627 unchanged)

Evidence (git-ignored): `.integration/evidence/ztl1/` (`t2-{base,after2}`, `score-*.{txt,json}`, `lab-*` labCompare dirs, `census/`). Commits: `1b9bb9e15` (mechanism 1), `7d2ce220a` (mechanism 2). Labs: `tools/battle-lab/ztl1-*-player-on.json` (tl204's PRIMEAPE vs ONIX, ONIX all Tackle, seed 11, one lab per Factory move that tl204 / the ont193 list left at 0 frames); ROM = `labCompare.sh --scene on` (direct mGBA, per-frame script rows) against `data/battle_anim_scripts.s` and `BattleScript_Effect*`.

**Old tl204 number vs now.** The #167 numbers were stale: tl205 and kse1 had already landed the trail -1 tails. `used -> print` residual (engine - ROM), `Delta` = script tail rows:

| Move | tl204 (old) | tl205 / kse1 | ztl1 re-measured | ROM tail rows | Result |
|---|---|---|---|---|---|
| Double Team 104, Rain Dance 240, Sunny Day 241, Hail 258, Leech Seed 73 | -5 / -5 / -6 / -6 / -39 | 0 | 0 | 5 / 4 / 4 / 4 / 4 | landed (tl205) |
| Scary Face 184 | -19 | 0 (kse1) | 0 | 5 | landed (kse1) |
| Light Screen 113 | -4 | +2 | +2 | 4 | carried: the live body window is 2 rows longer than the ROM's (`Move_LIGHT_SCREEN` 89 vs 91), pixel-pinned |
| Calm Mind 347 | -10 | -1 | -1 | 5 | carried: the post-arrow stat is 1 row short (lse2 body) |
| Charm 204 | -6 | -1 | 0 | 5 | landed: trail 0 (ztl1 1): `used -> print` 217 -> 218 = ROM; labs `ztl1-charm` 1 -> 0, `mechanic-charm-*` SE 245 -1 -> 0 |
| Fake Tears 313 | -1 | -1 | -1 | 6 | carried: the body window is 4 rows longer than the ROM's (182 vs 178); a true 5-row tail would be +4 (lab SE 245 +6) |
| Spikes 191 | - (0 frames) | - | 0 | 5 | landed: S-lead, clock lead 6, trail 0; lab 44 -> 14 (the rest is the foe's Tackle with no body adapter) |
| Foresight 193 | - | - | 0 | 6 | landed: S-lead, clock lead 6, trail -1; lab 24 -> 0 |
| Destiny Bond 194 | - | - | 0 | 6 | landed: S-lead, trail -1; lab 32 -> 16 (SEs 2 and 3 stay -1, a body-internal gap) |
| Feather Dance 297 | - | - | 0 | 6 | landed: S-lead, trail 0; lab 8 -> 0 |
| Psych Up 244 | - | - | 0 (exact first mover) | 6 | held out: lab 74 -> 14 with S-lead + trail -1, but as a second mover in T2 seed 7295 its SEs go -4 -> -9 (+55 mass), so net T2 was -45 with it and -100 without |
| Cosmic Power 322 | - | - | -1 | - | carried: same post-arrow stat row as Calm Mind (lab mass 15) |
| Future Sight 248, Razor Wind 13 | - | - | - | - | carried: pmc1's Future Sight (lab 16, the rest is the later Seismic Toss); Razor Wind's second turn is the charge-turn issue (#167 (d)) |
| Camouflage, Charge, Conversion, Doom Desire, Growl, Kinesis, Lock-On, Meditate, Mind Reader, Mist, Mud Sport, Sharpen, String Shot, Transform, Water Sport, Withdraw | - | - | - | - | carried: none is a Factory L50 move with a live adapter (`factory-animation-inventory.json`), so no body exists to tail; labs measured and not committed |

**Item 2 (the stat-change SE +2 after a status body): source-derived, landed.** `statsChangeSourceAge` gave an S-lead body the generic age, but the stats-change command after an S-lead body starts 2 rows later than that age assumed (ROM: `playanimation` exec + 4). `STATS_CHANGE_AFTER_S_LEAD_BODY_AGE_SHIFT = 2`: labs `aud242k-smokescreen` 2 -> 0, `aud242k-scaryface` SE 245 +2 -> 0, `aud242a-swordsdance` 2 -> 0, `aud242a-agility` 16 -> 14 (the body SEs keep the missing SE), `aud242b-metalsound` 10 -> 8, `aud242b-sweetscent` 3 -> 1; pins `aud248StatChangeSounds` -2 -> 0 for those six. T2 stat-change SE mass 221 -> 162.

**Numbers.** T2 ON (25 seeds): mass 7176 -> 7076 (-100), exact 3464 -> 3490, offset 2413 -> 2387, 0 missing / 0 extra; stat-change SE 221 -> 162, move-animation SE 5676 -> 5641. T2 OFF (24 seeds): 627 -> 627, exact 872 / offset 261 unchanged (byte-identical engine rows). Census seeds 0..199: Scene OFF byte-identical (200 / 200 identical battles), Scene ON eventsDigest + error identical 200 / 200, no type-sequence change; 23 battles change command timing only (Charm, Foresight, Destiny Bond, Feather Dance, Spikes frames); the tree copies were deleted.

**#167 lines.** The first bullet (Scene ON zero-tail live bodies, Double Team .. Scary Face) is closed for Double Team, Rain Dance, Sunny Day, Hail, Leech Seed, Scary Face, Charm (residual 0), Spikes, Foresight, Destiny Bond, Feather Dance; open: Light Screen +2 and Calm Mind / Cosmic Power -1 (body-window rows), Fake Tears (-1, body window +4), Psych Up (second-mover offset). S11 #219's "stat SE +2 after status bodies" line is closed.

**Left.**
- Psych Up: add 244 to `LEAD4_S_LEAD_MOVE_IDS` / `LIVE_MOVE_SCRIPT_TAIL_TRAIL_ROWS` once the body lead of a second-mover Psych Up (T2 seed 7295, lead about 2) is measured: the S-lead clock formula assumes the first-mover lead of the lab.
- Light Screen / Fake Tears body windows, Calm Mind / Cosmic Power post-arrow stat row: adapter-window corrections, pixel-pinned.
- Destiny Bond's body-internal -1 on SEs 2 and 3, and the foe Tackle's missing live body (`ENG has no live body adapter for mv33`) in every lab's tail.

## mhs1 - multi-hit per-hit timing (Triple Kick, Bonemerang, Spike Cannon)

Main/ts lane, Scene ON plus an OFF check, presentation timing only (no battle rule, damage, RNG, event order). Base d405ced42.

ROM structure (labs `mhs1-*-pfirst-on`, rows from rom.json): per hit the attackanimation exec E, A (gAnimScriptActive) at E+2+g, hit blink at E+42+g, hp bar H rows, then hp end -> next exec 25 rows (DoMultiHit) / 27 (DoTripleKickAttack); hit start -> next exec = 60+H / 62+H.

Two mechanisms (`src/engine/battleResolutionPresentation.ts`):
1. `MHS1_SHAPE_A_MOVE_IDS` = Triple Kick 167, Bonemerang 155, Spike Cannon 131: hit 1 is a shape-A body (hit 1 SE / hit SE exact, was -10..-15). Spike Cannon's ROM fixture `aud242r spikecannon-player` now matches on all 6 rows (delta +9 -> 0).
2. `hitAllLoopEmptyBoxTiming` also owns the non-final `BattleScript_DoMultiHit` / `DoTripleKickAttack` EMPTYSTRING3 box: `to - from + 1 + 8` (DoMultiHit) / `+ 7` (Triple Kick); the final hit keeps the 24-row box (PrintStrings tail).

Numbers (labCompare, Scene ON mass base -> after): Triple Kick 149 -> 61, Bonemerang 112 -> 7 (6 exact), Twineedle 132 -> 134 (not shape A, see below). Scene OFF: Triple Kick 650 -> 510, Bonemerang 175 -> 155, Twineedle 206 -> 164. T2 (`rescoreAll.sh`, `soundScoreboard.py`): ON 6,735 -> 6,702 (exact 3,507 -> 3,513), OFF 627 -> 627 (872 exact), both 0 missing / 0 extra. Census 0..199 both scenes: eventsDigest + error identical 200 / 200 (30 battles change command timing per scene).

Pins moved: `aud242rMoveAnimSounds` spikecannon-player deltas +9 -> 0 (ROM SE 160 row 98 = ours, all 6 rows); `randomRoundSoak` trajectory pins (not ROM frames): seed 21 frames 43,712 -> 43,655 / renderCalls 3,058 -> 3,054, seed 1 frames 57,658 -> 58,897 / turn 15 -> 19, Baton Pass seed 5 -> 14 (scan 0..39, candidates 14, 16, 19, 29). `tests/helpers/iu120Rows.ts` SHAPE_A_RULE_IDS += 167, 155, 131.

Term left (nothing landed):
* Twineedle (41): shape A makes lab hit 1 exact but `tests/hit1MoveHitTiming` seed 363 (play, ROM 56 on 30 / 30) then reads hit 1 SE -> effectiveness 65, so the lab-vs-play lead differs; needs that lead first.
* Pin Missile 42, Rock Blast 350: the pfirst lab's ROM hit count differs from the engine's (Pin Missile ROM 13 / ENG 18 SE), no controlled hit count or ROM trace; Fury Attack, Bullet Seed, Icicle Spear have no live body (generic 32-row body); Beat Up is a separate effect, not examined.
* Hits 2+ still 0..-11 rows (Triple Kick kick 3 -8 / -11, Bonemerang hit 2 -4 / -7): the engine's hit 2+ move-animation has no `bodyLeadFrames` (the lead is counted from the used print), so SE -> hit is 20 rows against the ROM's 30; the +8 / +7 box rows compensate it. The source-exact fix is a per-hit lead counted from the previous loop box's execution (`moveAnimationScriptLeadTiming`), which also makes the box rule `to - from + 1`.
## bwf1: Battle Scene ON status-body windows (Fake Tears, Light Screen, Calm Mind, Cosmic Power; Psych Up held out)

Base `0352b3197` (fold-20261123e). Presentation and sound timing only: no battle-rule, damage or RNG change.

| Move | Change | Evidence before -> after |
|---|---|---|
| Fake Tears 313 | window 87 -> 84 (the ROM's 83 script rows + the first inactive row); S-lead class (`LEAD4_S_LEAD_MOVE_IDS`), trail -1 (`LIVE_MOVE_SCRIPT_TAIL_TRAIL_ROWS`), the idle-lead row `[313, 1]` removed | `npm run compare` 114 -> 201 of 201 frames; labs: SE 167 x4 / 245 / print exact in both orientations; tl204 residual 0 |
| Light Screen 113 | window 88 -> 86 (A rows 85 + the first inactive row) | compare 100 -> 126 of 126; labs print / SE +2 -> 0 in both orientations; tl204 residual 0 |
| Calm Mind 347, Cosmic Power 322 | stats-change starts on the ROM row: `LSE2_BODY_TAIL_ROWS` 3 -> 4, `STATS_CHANGE_AFTER_LSE2_BODY_AGE_SHIFT` 4 | compare 212 -> 311 of 311 (Calm Mind), 366 -> 466 of 466 (Cosmic Power); post-arrow prints -1 -> 0; tl204 residual 0 |
| Psych Up 244 | **held out** (see below) | unchanged |

**Psych Up.** As a first mover the S-lead + trail -1 shape is exact in the lab, but T2 seed 7295 got worse (mass 301 -> 356) with it, so it was reverted. Cause: a confusion status animation precedes the second mover in that seed, and every body after it is about 5 rows early in the base too (SE 171 / 177 / 13 / 16 at -5); Psych Up moved -4 -> -9. That is a post-confusion second-mover offset, not the Psych Up window. About -4 beyond the -5 context is unexplained; the clean second-mover lab `prep16-hist-psychup-player-after-swordsdance` is -2 with the change. Next: measure the post-confusion offset first, then add 244 to the S-lead / trail tables.

**Numbers.** T2 ON (25 seeds, `rescoreAll.sh` + `soundScoreboard.py`): mass 7036 -> 6953 (-83), exact 3490 -> 3548, offset 2387 -> 2329, 0 missing / 0 extra (the 7076 above is the earlier ztl1 refresh; this worker's base run is 7036). T2 OFF (24 seeds): 627 / 872 exact / 261 offset, unchanged. Differential (`compare:differential`, Charm / Foresight / Spikes traces, vs `0352b3197`): byte-identical 738 / 738. Census seeds 0..199 (`lsd194Census.sh`, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 in both scenes, 0 type-sequence changes; Scene OFF byte-identical (200 / 200 battles, shards 2 / 2); Scene ON changes 48 battles, `sound` fields only, all on Fake Tears, Light Screen, Calm Mind and Cosmic Power; the tree copies were deleted.

**Pins that moved.** `tests/tl204ZeroTailRows.test.ts` (Fake Tears 209 / tail 5 / 4 frames / body 178, Light Screen 121 / body 89, Calm Mind 220, residuals 0), `tests/helpers/iu120Rows.ts` (313 S-lead, tail 5; 322 / 347 lse2 tail 4), `tests/helpers/land97LeadAges.ts` + `tests/land97IdleLeadRows.test.ts` (42 -> 41 lead ids), `livePrep7MoveAdapters` (Fake Tears 84), `playableAnimationIntegration` and `liveLsbzTiming` (Light Screen 88 -> 86), `apx222` (97 -> 95), `sep1HitSeedDrainGate` (drain SE turn 1 592 -> ROM 590).

**Carried.** The opponent-side Light Screen compare keeps its pre-existing pixel differences (26 / 121 matched, unchanged by this step). Light Screen mechanic labs include an upstream no-adapter Tackle offset (-14 / -20), so the opponent lab `tools/battle-lab/bwf1-lightscreen-opponent-on.json` was used.

**Gates.** Targeted tests (name and id greps over `tests/`, `tests/animation/*` for these bodies, `tl204*`, `aud242*`, `aud248*`, `fam1*`, `randomRoundSoak*`, `lbrd`) green; `battleSoundTable.ts --check` current; `npm run typecheck` clean.

## cfa1 - Scene ON confusion status animation and multi-hit per-hit lead

Main/ts lane, Scene ON presentation / sound timing, base 6ca1e2a33. Commits f9a9ea942 (item 1) and 3b2c58a01 (item 2). No battle-rule, damage, RNG or event-order change.

**Item 1: the confusion status animation ends 5 script rows early (bwf1's post-confusion offset).** ROM `BattleScript_MoveUsedIsConfused`: `status2animation`, then (once the controller exec flags clear) `jumpifbyte`, `return`, and the re-entered `attackcanceler` / `accuracycheck` / `attackstring` before the used print's first glyph. The engine's `status-animation` command (`STATUS_ANIMATION_ADDED_ROWS` CONFUSION = 100) ended on the flags-clear row, so every later body of the action started 5 rows early. Rule (`PRE_MOVE_CONFUSION_TO_USED_PRINT_ROWS = 5`, `preMoveConfusionToUsedPrintRows`): a Scene ON confusion head (`CONFUSION_HEAD_SCRIPT`) whose next message is the used print or the self-hit message (`STRINGID_ITHURTCONFUSION`) adds 5 rows to the status animation; Scene OFF is untouched (its own `CONFUSION_OFF_USED_PRINT_TIMING` rules).

Labs (new `tools/battle-lab/cfa1-conf-{psychic,psychup}-s{1,2,3}-on.json`, `labCompare.sh --scene on`), mass before -> after: Psychic s1 24 -> 4, s2 32 -> 12, s3 32 -> 12 (the residual +-1 per row is the ROM's frame phase between seeds). T2 ON (25 seeds): 6619 -> 6465 for item 1 alone (exact 3571 -> 3589), 0 missing / 0 extra; seeds that moved: 2, 6, 165, 499, 5569, 7295, 8108 (confusion self-hits and second movers).

**Psych Up held out (S-lead 244 + trail -1).** The Psych Up labs were exact at HEAD (0 / 23 / 23) and read 55 / 78 / 78 with the confusion rule alone; with the S-lead + trail they return to 0 / 23 / 23, but T2 ON is worse with it (6465 -> 6498) and s7295 d4 (foe hurts itself, Psych Up second mover) is not exact. After the 5-row rule the self-hit print is on the ROM row (207), but the rest of that chain is not: hit-animation SE 13 ENG +5 (ROM 304 / ENG 309), hp end ENG 404 vs ROM 412 / 413, action-transition pause ENG 409 / receipt 422 vs ROM MoveEnd 417, Psych Up print ENG 423 vs ROM 426 / 427, SE 200 / 189 -4. Term: the Scene ON self-hit (`BattleScript_DoSelfConfusionDmg`) hit / hp rows after the print need the ROM's rows; then add 244 to `LEAD4_S_LEAD_MOVE_IDS` and `[244, -1]` to `LIVE_MOVE_SCRIPT_TAIL_TRAIL_ROWS`. The lab `cfa1-selfpu` (Psych Up after a foe self-hit) could not be staged (the engine stage gave 2 SEs and the foe Tackle has no live body), so the evidence is T2 s7295.

**Item 2 (mhs1 term): hits 2+ of Triple Kick 167 / Bonemerang 155 / Spike Cannon 131.** `multiHitLoopHitLead` gives hits 2+ a body lead = the script rows from the previous loop box's printstring to the hit's `attackanimation` (ROM 22 DoTripleKickAttack, 20 DoMultiHit), less a fitted trim (`MULTI_HIT_LOOP_LEAD_TRIM_ROWS`: 8 Triple Kick, 5 DoMultiHit; the trim is the rows the box / sprite receipts already present and is not source-derived: the same fit as the old +7 / +8 box rows, now giving hits 2+ the shape-A SE -> hit gap). The non-final box of these moves is `to - from + 1` (no +7 / +8); the final hit's box lasts to the PrintStrings print's execution + 1 (ROM 14 / 15 rows for a completed loop, 52 after a missed last hit), only when the loop already had a box (a one-hit loop keeps the 24-row box). Twineedle, Pin Missile, Rock Blast keep the +8 / +7 box rows and no lead.

Labs (`mhs1-*-pfirst-on`, Scene ON) mass before -> after: Triple Kick 61 -> 36 (kicks 2 / 3 SE exact, was +1 / -2 / -8 / -11; the final print +1), Bonemerang 7 -> 2, Twineedle 134 -> 134 (unchanged). Scene OFF labs 510 / 155 / 164 unchanged. T2 ON 6465 -> 6269 (s8108 738 -> 542; its Triple Kicks), 0 missing / 0 extra. Term left: Triple Kick's final chain is 13 rows short after the PrintStrings print (ROM 414 -> HitFromAtkString 505, ENG 78 rows; Bonemerang's 95 is exact), a pre-existing residual of the TK path (TripleKickPrintStrings' HITXTIMES print). The Spike Cannon lab (`mhs1-spikecannon-pfirst-on`) has a different hit count on the ROM and the engine (ROM 17 / ENG 24 SEs), so Spike Cannon is covered by the `aud242r` spikecannon-player fixture (still exact).

**Totals.** T2 ON (`rescoreAll.sh` + `soundScoreboard.py`, 25 seeds): mass 6619 -> 6269 (-350), exact 3571 -> 3594, offset 2306 -> 2283, 0 missing / 0 extra. T2 OFF (24 seeds): 627, 872 exact / 261 offset, unchanged. Census seeds 0..199 (`lsd194Census.sh`, `rst197CensusDelta.py --digest`, both items): eventsDigest + error identical 200 / 200 in both scenes, 0 type-sequence changes; Scene OFF byte-identical (shards 2 / 2); Scene ON changes only command timing (item 1: 66 battles, item 2: 3 more); the tree copies were deleted.

**Pins.** No test pin moved (targeted greps over `tests/` for confusion / status-animation / the three moves, `sta*`, `cfs1*`, `hse2*`, `ohr1*`, `hit1*`, `aud242*`, `livePrep29*`, `tl204*`, `land97*`, `randomRoundSoak*`, `lbrd`, `iu120*` green). `tests/aud241bBattleSounds.test.ts` ("super-effective-window" frame deltas [0,1,1,1,1] vs [1,1,1,1,1]) fails identically at 6ca1e2a33 (checked with the change stashed): not from this step.
## ohr2: Scene OFF wake-up and asleep head prints on ROM row 6 + u (2026-11-23)

Branch `worker/side-20261123-225125`, base fold-20261123g (`07dd75359`), rule commit `811de59c8`. Scene OFF only; one source file, `src/engine/battleResolutionPresentation.ts`.

**Source rows (ROM per-frame probes, 15 OFF seeds, `p/*-full.rom.json`).** The first print of a turn-opening head is `commit + 6 + u`, u = the printstring's `instructionExecution` (attackcanceler is the effect script's row u - 1).

| head | u | ROM print row | engine before | engine now |
|---|---|---|---|---|
| `MoveUsedWokeUp` (seven T2 windows, 13 mass) | 3 / 4 / 6 | 9 / 10 / 12 | fixed 11 | 6 + u |
| `MoveUsedIsAsleep` (14 windows; ohr1 table -1 / -2 / -4) | 2 / 3 / 5 | 8 / 9 / 11 | fixed 7 | 6 + u |

The ohr1 note that the asleep head is "the same u cause" holds. The wkl1m -15 asleep / wake print after a hit is **not** this cause: bbk1 already fixed it (wkl1m-wakeup-{player,foe}-off are at 0 mass before and after).

**Rule (three coupled pieces, all Scene OFF).**
1. Turn-opening wake-up: the status command lasts `u - TURN_START_PRINT_BASE_U` (the same `u - 3` rule gsp2 gave Scene ON), so the print lands on 6 + u. Only `index === 0` actions (the turn-opening one) take it; mid-turn wakes keep `sceneOffStatusFrames`.
2. Turn-opening asleep: `turnOpensWithAsleepPrintHold` holds the `before-turn` confirm-handoff stage `u - 1` rows (reusing `usedMoveLeadHold`), so the print lands on 6 + u.
3. `ASLEEP_ANCHOR_SCENE_OFF_ROWS = -3`: once the asleep print moved to its ROM row, the next action's first print was uniformly 3 rows late (ROM print -> next print 103 against the engine's 106; the asleep script's `statusanimation` row is skipped in Scene OFF). The old early print masked it; the hold alone raised T2 OFF mass 627 -> 669, with the -3 it is 597.

**Acceptance.**
- Labs (`labCompare.sh --scene off`, before -> after): wkl1m-wakeup-player-off 0 -> 0 mass, wkl1m-wakeup-foe-off 0 -> 0, hpf4m-confuse-off 1422 -> 1422, enc276-struggle-off 0 -> 0, pau3-rest-off 0 -> 0, etp1-spore-off 0 -> 0, bdt1-rest3-player-off SE mass 2 (1 offset) -> 0 (3 / 3 exact), print mass 3 -> 2. attack-canceler-asleep-off has no engine SE rows (ROM capture only).
- T2 OFF (24 seeds, `RESCORE_SCENES=off tools/audio/rescoreAll.sh`, `soundScoreboard.py`): mass 627 -> 597, exact 872 -> 897, offset 261 -> 236, missing 0 / extra 0. battle-controller SE 437 -> 410, stat-change SE 91 -> 85, cry 97 -> 100 (the s2230 d5 term below). All 14 turn-opening asleep windows now print on ROM 8 / 9 / 11 with the next print equal to the ROM, except s830 d10. T2 ON not re-run (commands identical, below).
- Census 0..199 (`lsd194Census.sh` 07dd75359 vs 811de59c8, `rst197CensusDelta.py --digest`): eventsDigest and error identical 200 / 200 in both scenes; Scene ON 200 / 200 battles command-identical (63530 commands); Scene OFF 172 identical, 28 changed (all asleep / wake-up turns: the move-animation / message pause 3 rows shorter, status 0 -> `-2` / `-3` rows). `tree/` copies deleted.
- Tests: `tests/ohr1*.test.ts`, `hse2*`, `factoryBattleScriptWakeUpFullTurn`, `battleScriptAttackCancelerAsleep`, `off121StatusCommand`, `randomRoundSoak*`, `lbrd` (15 files, 168 tests) green with no pin moved. `npm run typecheck` clean, `npm run test:gate` 360 files / 2839 tests green, `npm run build` green.

**Scene ON.** The ON wake-up head already has this rule (gsp2: `u - 3`), so edit 1 is ON-neutral by construction. The asleep hold and -3 are OFF-gated: no ON ROM probe of the asleep head was taken here, so ON is left alone (no T2 / lab proof). Open: an ON asleep-head probe (same 15-seed method on the ON t2n seeds) would show whether ON has a head term.

**Carried (not this rule).**
- 5 OFF wake-up windows at u = 3 stay +1: a 0-frame status command still takes one frame.
- s830 d10: the engine move (Giga Drain) differs from the ROM's (a u = 5 entry); a harness desync, not a rule.
- s2230 d5: after a Bounce first charging turn the post-miss chain has a separate +6 term that the old 6-early wake print hid; it now shows in cry mass (+3).
## bwf2: Spark / Dragon Breath live bodies and the opponent Light Screen pixels (Battle Scene ON)

Base `f60c4e61d` (fold-20261123f + the apx222 Gust re-pin). Presentation and sound timing only: no battle-rule, damage or RNG change.

| Move | Change | Evidence before -> after |
|---|---|---|
| Spark 209 | shape A (`HSW1_SHAPE_A_MOVE_IDS`), idle lead 9 (`LIVE_MOVE_IDLE_LEAD_ROWS`), window 115 -> 117, `[209, 3]` removed from `LIVE_MOVE_NO_PRE_ROW_SIDES` (ROM A 125 = idle 9 + 117 - 1) | `npm run compare` 15 -> 221 of 221 (player attacker), 221 of 221 (opponent attacker); lab hit SE 14 -4 -> 0, hit-animation @188 and hp @223 on the ROM rows (exec-2 188 / healthbarupdate 223) |
| Dragon Breath 225 | shape A, window 83 -> 87 at idle lead 6 (ROM A 66..158 = 93 rows) | compare 36 -> 161 of 161 (player), 161 of 161 (opponent); lab hit SE 13 -2 -> 0, hit-animation @162 and hp @197 on the ROM rows |
| Light Screen 113, opponent attacker | `battleScene.ts` Light Screen view draws a live opponent attacker at `spriteCorner + sceneOnBattlerFrontIdleRest` (MoveBattlerSpriteToBG reads x2; RATTATA rest +1); the staged EXEGGCUTE path had rest 0 | `bwf1-lightscreen-opponent-on` 26 -> 121 of 121 (the body was 1 px left for frames 59..153); the player compare stays 126 of 126 |
| Luster Purge 295 / Signal Beam 324 | not touched (out of time) | unchanged |

**Lead class.** Both are shape A by the hsw1 lab check (hp start = ROM `healthbarupdate`: Spark 223, Dragon Breath 197). Dragon Breath as a plain window (idle lead 11, window 90) is pixel-exact too but its hit SE sits +7 late, which is why it is shape A; shape A at idle lead 11 puts every pixel 5 rows late, so the lead stays 6 and the window is 87.

**Lab residuals (unchanged by this step).** The paralysis RNG divergence (an extra SE 119 status animation in the engine, the later prints and the Tackle with no adapter) and Spark's SE 215 / 119 at -1. The lab `mass` figures grow (Spark 435 -> 464, Dragon Breath 437 -> 462) only because the engine's extra paralysis turn now starts later against fixed ROM rows (Tackle SE +143 -> +154 / +154); the Spark / Dragon Breath own rows went exact 3 -> 4 and 7 -> 8.

**Pins that moved (each read at Received first).** `tests/helpers/iu120Rows.ts`: `[209, 3]` out of the no-pre mask (12 -> 11 ids, `tests/iu120UniversalRows.test.ts`), 209 and 225 added to `SHAPE_A_RULE_IDS`, `HIT1_CMD_END_SE_WAIT_ROWS` rows `[209, 9]` and `[225, 1]` removed (the Cmd_end SE wait is inside the longer windows: ROM Spark SE_M_THUNDERBOLT2 ends before row 126, Dragon Breath's before 93). `tests/helpers/land97LeadAges.ts` + `tests/land97IdleLeadRows.test.ts`: `[209, 9]`, 41 -> 42 ids. `tests/animation/livePrep10MoveAdapters.test.ts` (Spark 115 -> 117, route body 117 + land97 lead), `tests/animation/spark62SparkOpponent.test.ts` (115 -> 117), `tests/animation/liveHBufferS1MoveAdapters.test.ts` (Dragon Breath 83 -> 87).

**Numbers.** T2 ON (25 seeds, `rescoreAll.sh` + `soundScoreboard.py`, base vs after in `.integration/evidence/bwf2/t2-{base,after}`): mass 6652 -> 6569 (-83; move-animation SE 5282 -> 5266, battle-controller SE 973 -> 927, cry 266 -> 245), exact 3565 -> 3569, offset 2312 -> 2308, 0 missing / 0 extra. Scene OFF is not re-scored: the census shows it byte-identical. Differential (`compare:differential`, Charm / Foresight / Spikes traces, vs `f60c4e61d`): byte-identical 738 / 738. Census seeds 0..199 (`lsd194Census.sh`, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 in both scenes, 0 type-sequence changes; Scene OFF byte-identical (200 / 200 battles, shards 2 / 2); Scene ON changes 35 battles, all on Spark / Dragon Breath move-animation commands (32 -> 32 frames window shifts of +9 / +11 rows); no tree copies left.

**Gates.** `tests/animation/*` (925 files), `aud242*`, `fam1*`, `hit1*`, `iu120*`, `apx22*`, `land97*`, `tl204*`, `liveShadow*`, `lbrd`, `randomRoundSoak*`, and every non-animation test file mentioning Light Screen / Spark / Dragon Breath or `battleScene.ts` (140 files) green; `battleSoundTable.ts --check` current; `npm run typecheck` clean; `npm run test:gate` 360 files / 2839 tests green; `npm run build` ok.

## t2k9 (2026-11-24): the S11 sound-timing mass re-ranked after ptc1 .. bwf2 (measurement only; no `src/` / `tests/` change)

Tree: worker branch on master `c22d60e57`. The final T2 of this tree (`.integration/evidence/t2final-20261124`, symlinked as `t2k9/t2`; `rescoreAll.sh` was not re-run) was split per scene (`t2-on` / `t2-off`, `soundScoreboard.py` refuses a mixed dir), then the t2k6 / t2k7 chain of t2k8 ran unchanged: `cmd.sh` (second `--cmdtrace=1` replay, 98 files), `attr.py`, `agg.py`, `rank6.py`, `remainder7.py`, `topwin.py`, `winitem.py`, and four `probe.sh` windows (ROM `hcr3mProbe` + engine cmdtrace + `hcr3mCmp.py`; Scene OFF oracle `:8014` for the two OFF probes). No new tool. Evidence (git-ignored): `.integration/evidence/t2k9/` (`score-*`, `attr-*.json`, `agg.txt`, `rank.txt`, `remainder.txt`, `topwin-*`, `winitem-*`, `p/{on,off}/*.cmp.txt`). Counts are row mass (sum of |engine - ROM| frames over matched rows), not a saving.

### 1. T2 on this tree (missing / extra 0 / 0 in both scenes)

| scene | mass | exact / offset | move-animation SE | stat | cry | battle-controller | bgm |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ON (25 seeds) | **6,186** (t2k8 8,013, -1,827, -22.8 %) | 3,598 / 2,279 (3,373 / 2,504) | 5,006 (6,360) | 109 (257) | 242 (311) | 826 (1,082) | 3 (3) |
| OFF (24 seeds) | **597** (t2k8 639, -42, -6.6 %) | 897 / 236 (872 / 261) | 0 (0) | 85 (91) | 100 (103) | 410 (443) | 2 (2) |

ON per family, exact / offset: move-animation SE 2,946 / 1,865, stat 59 / 42, cry 111 / 91, battle-controller 480 / 278, bgm 2 / 3. OFF: stat 74 / 31, cry 145 / 47, battle-controller 676 / 156, bgm 2 / 2. ON by class (`agg.py`, t2k8 in brackets): body 3,401 (4,277), gen 1,605 (2,083), ctl-hit 432 (556), ctl-chain 394 (526), cry 242 (311), stat 109 (257), bgm 3. The per-row delta medians are 0 in every family (p10 -2, p90 +1 ON; p10 -1, p90 0 OFF).

**Drop since t2k8 (ON -1,827, OFF -42), per landed step** (each step's own reported figure; its own base run, so figures are the step's, not re-measured here):

| step | ON | OFF |
| --- | --- | --- |
| ldw1, rsl1, ohr1, ldw2, fkt1 | already in the t2k8 base (8,013 / 639) | |
| ptc1 (poison / toxic tick start) | -129 (8,013 -> 7,884) | -6 (639 -> 633) |
| fpf1 (Focus Punch strike body counter lead) | -95 | 0 (not re-run: ON presentation only) |
| ptc2 (+5 after a wore-off print, ROM labs) | 0 (7,789 -> 7,789: no T2 window) | 0 |
| kse1 (Knock Off window, Scary Face SE wait, item after Rain / Sun tick) | -342 | 0 |
| swi1 (previous-command-length terms, Pain Split) | -40 | 0 |
| ttf1 (Solar Beam second turn) | 0 (not folded; reverted) | 0 |
| pmc1 (per-move script rows) | -271 | 0 |
| hsw1 (post-hit clock of NONE-class moves) | -295 | 0 |
| ztl1 (zero-tail bodies, stat SE after S-lead body) | -100 | 0 |
| mhs1 (multi-hit per-hit timing) | -33 | 0 |
| bwf1 (status bodies: Fake Tears, Light Screen, Calm Mind, Cosmic Power) | -83 | 0 |
| cfa1 (confusion animation; multi-hit per-hit lead) | -350 (item 1 -154, item 2 -196) | 0 |
| ohr2 (OFF wake-up / asleep head prints) | not re-run | -30 (627 -> 597) |
| bwf2 (Spark / Dragon Breath, opponent Light Screen) | -83 | 0 |
| sbx3, ais5 | no T2 figure in their sections (sbx3: OFF drain print measurement; ais5: player send-in print and labs, same-turn switch) | |
| **sum of reported steps** | **-1,821** (measured -1,827) | **-36** (measured -42) |

The ~6 / ~6 left over are re-ownership between the steps' separate base runs (each step re-based on the then-current tree); every family in the table above is lower than at t2k8. By family the ON drop is move-animation SE -1,354, battle-controller -256, stat -148, cry -69; OFF battle-controller -33, stat -6, cry -3, bgm 0 (moves of 1-2 row mass in the tail).

### 2. Ranked top 10 (rows owned disjointly by window, `rank6.py`; items + B4 + weather + Psychic + remainder = TOTAL)

**M** = a measured recipe exists in an earlier section, **new** = first measured here (section 3), **inh** = inherited from the previous command. "clean" = windows that start from a previous offset of 0 (`rank.txt`): that part is the item's own rule; the rest is carried.

| rank | item | mass ON / OFF (sum) | windows ON / OFF | rule of its own? | recipe status | files / lines a landing touches | expected mass |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Faint / send-in chain: SE 15 / 16 / 114, cry@faint | 530 / 246 (776) | 97 / 62 | mostly inherited (clean 187 ON / 146 OFF). **Own: SE 15 `switch-out` -4 (battle-end loss recall, new, ~26 windows, see 3.A)**: ON 12 x -4 + 2 x -5 / -3 .. (64), OFF 14 x -4 + 2 x -3 / -5 (70); two more ON -21 windows (s3738 d62, s7295 d8) are another chain | **new** (A, needs a lab pair: lrc1's lab measured +22) | `battleResolutionPresentation.ts` `LOSS_RECALL_LEAD_FRAMES` 3448 (20; `switch-out` lead + 2 = the SE), loss tail 6933-6938, `LOSS_RECALL_TRAINER_SLIDE_GAP_FRAMES` 3449 (13: must shrink by the same 4); `screenSounds.ts` 226-235 | -125 .. -135 (ON -60, OFF -70) |
| 2 | Held-item group gen:152 / 228 / 102 (outside Focus Punch) | 700 / 0 | 61 / 0 | mostly inherited (clean 155). **Own: Rest -> Chesto berry cure chain +6** (s319 d24, s5063 d1, s8612 d11, 30 each over 5 rows = 90; filed under body:REST, 3.B); s648 d6 +8 after the SE 90 chain (50), s8108 d44 (60, carried -13 from the Triple Kick chain: not an item rule) | B **new**; s648 d6: **M** handoff (2) | `battleResolutionPresentation.ts` item rows after the berry's status cure: `HELD_ITEM_EFFECT_IDLE_CONTROLLER_EARLY_ROWS` 3065, `hpItemAnimationRows` / `hpItemAnimationSeGate` | -90 |
| 3 | Hit SE 12 / 13 / 14 | 373 / 254 (627) | 134 / 69 | OFF: yes, plain clean steps (clean 228 of 254, largest 24 = **s2230 d5 Bounce post-miss +6 over 4 rows**, hit SE 13 at the first hit-animation after a start); ON: clean 84 of 373 (Triple Kick -3 per kick, Faint Attack +1, rest carried) | OFF **M** hse1m rows + hit2 item 1 (traced, not landed); Bounce +6: new, one window | `battleResolutionPresentation.ts` hit-animation lead (as t2k8); `battleHitSounds.ts` 140-155 | OFF -150 .. -230 with hse1m; Bounce -24 |
| 4 | Focus Punch segments (SE 171, lost-focus print, item rows after) | 327 / 0 | 23 / 0 | partly: s1415 d50 -2 over 4 rows (52, prev -11 after gen:171); s1415 d47 -3 (30, after gen:171); s310 d4 / d5 +5 (75 inherited from the Focus Punch strike) | **M** handoff (2), ftp1 open (constant 16 -> 17 refit, -11 T2, not landed) | `battleResolutionPresentation.ts` `FOCUS_PUNCH_LOST_FOCUS_PRE_PRINT_ROWS` | -50 (the refit + s1415 d50) |
| 5 | Two-turn second family (Dig, Solar Beam) | 283 / 0 | 20 / 0 | partly: **Dig +9 after Dig (s8108 d11, 67)**, Dig -6 over 6 rows after the Confusion detour (s8108 d8, 36), Dig -6 (s6 d1, 30), s3738 d47 -9 / -4 (29, after the Scary Face stat chain); Dig has 71 offset rows / 282 mass over 14 windows across all rows | **M** t2k4 9 (`isChargeTurnOpener`); ttf1's Solar Beam rule reverted (made T2 +110 in its general form) | `battleResolutionPresentation.ts` `isChargeTurnOpener` 1563, 1793-1796 | -50 .. -120 (not landable per ttf1 without the Dig / Fly halves) |
| 6 | Confusion + Supersonic | 245 / 0 | 7 / 0 | Supersonic s5569 d12 **-11 then -2, 12 rows, 78 (the tail of the window)**, window mass 132 incl. 54 carried; Confusion s8108 d8 -7 (72, 36 own + Dig 36 carried) and d44 -32 (carried after Triple Kick) | Supersonic **M** swt1 item 2 / cfs1 (needs a lab pair); Confusion d8: cfa1 landed the 5-row rule, residual -6 / -7 | `battleResolutionPresentation.ts` `PRE_MOVE_CONFUSION_TO_USED_PRINT_ROWS` 1207; status-animation head | -78 (Supersonic, with the lab pair) |
| 7 | Rock Slide body | 232 / 0 | 4 / 0 | **s8612 d8 -6 over 21 rows after Belly Drum (126, 221 clean ON total)**; s165 d18 +4 over 23 rows (92, after the Knock Off hit +4, kse1 A landed -> a step +4 left) | s8612 d8 **M** (rsl1 left: the -6 print leg after a self-target stat move); s165 d18 new, unprobed alone | `battleResolutionPresentation.ts` `usedMovePrintLeadU` ~7057 (self-target stat move -> next print); Rock Slide per-move row | -126 (s8612 d8) |
| 8 | gen:148 poison / status tick | 202 / 0 | 15 / 0 | partly: s165 d17 -8 (36, after Block), s165 d14 -1 (30); the rest carried (clean 70). ptc1 / ptc2 landed the tick start | inh; the **Toxic next-action** term (3.C) covers the windows after a Toxic move | `battleResolutionPresentation.ts` `END_TURN_STATUS_DAMAGE_LEAD_ROWS` ~1296 (keep the gsp3 rows) | see 3.C |
| 9 | stat SE 239 / 245 / 23 / 24 | 58 / 92 (150) | 23 / 31 | **Scary Face SE 245**: 13 ON offset rows (35, `stats-change` cmd) and 9 OFF rows (24): the rest of the OFF mass is inherited (clean OFF 86 of 92); kse1 E landed Cmd_end SE wait | residual of kse1 E (s5569 d7 -11 is the largest single row); needs a lab pair per scene | `moveAnimSounds.ts` / `animSoundOps.ts` Scary Face tail | -30 |
| 10 | gen:180 Leech Seed drain | 120 / 0 | 8 / 0 | the two drains ldw1 left: s648 d10 +4 over 10 rows (30, after Pain Split), s648 d12 -5 (50, after Confuse Ray) | **M** ldw1 left, swi1 (Pain Split floor, landed -40); d12: Confuse Ray tail | `battleResolutionPresentation.ts` Confuse Ray tail; Leech Seed drain ~6537 | -50 .. -80 |
| | **Items 1-10** | **3,070 / 592 (3,662)** | | | | | |
| | B4 bodies (reported separately) | 261 / 0 | 31 / 0 | clean 236: Fake Tears / Light Screen / Cosmic Power / Calm Mind (bwf1) residuals | | | |
| 11 | Weather tick: Sandstorm gen:219 / Hail gen:242 | 87 / 0 | 10 / 0 | s8108 d3 Sandstorm -14 (42, start of the battle); the rest carried | inh | none | 0 |
| 12 | Psychic (s97 d11 natural thaw + Shell Bell rows) | 23 / 0 | 4 / 0 | landed (ftp1); residual | done | | 0 |
| R | remainder | 2,745 / 5 | 342 / 4 | segment-start per-move constants (section 4) | | | |
| | **TOTAL** | **6,186 / 597** | | | | | |

Sum-check: ON 530 + 700 + 373 + 327 + 283 + 245 + 232 + 202 + 58 + 120 = 3,070; + 261 (B4) + 87 + 23 + 2,745 = 6,186 (`rank.txt`). OFF 246 + 254 + 92 = 592; + 5 = 597. The "expected" column is the part a rule of its own can remove; A / B / C and the Dig / Rock Slide windows do not overlap.

**Moved against t2k8** (same classes): faint chain 899 -> 776, held-item group 800 -> 700, hit SE 721 -> 627, Focus Punch 480 -> 327, gen:148 418 -> 202, Rock Slide 324 -> 232, Confusion + Supersonic 278 -> 245, two-turn 260 -> 283 (+23: not re-attributed here to a step; no landed step touched the two-turn rows, so read it as re-ownership of rows between windows, as the t2k8 gen:148 +16), Leech Seed 180 -> 120, stat 311 -> 150, B4 265 -> 261, remainder 3,567 -> 2,745 (pmc1 / hsw1 / ztl1 / bwf1 / cfa1 took per-move constants out of it).

**The open terms, with their present T2 mass** (`attr-*.json`, ROM move id):

| term | present T2 | status |
| --- | --- | --- |
| Psych Up 2nd mover (s7295 d4) | 11 rows, 11 mass, 1 window | cfa1 held out (S-lead 244 + trail -1 made T2 6,465 -> 6,498); ~0 |
| Twineedle / Pin Missile / Rock Blast | **0 mass, no ON / OFF window** in the 25 + 24 seeds (the Twineedle lab 134 is lab-only) | do not chase on T2 |
| Triple Kick final chain ~13 rows short | 2 rows, 8 mass (s8108 d43 -4 / -9) + the carried d44 held-item 60 / Confusion 26 / stat 9 | ~100 behind one rule; mhs1 left; no per-move constant |
| Luster Purge / Signal Beam 1 row | Signal Beam 1 row, 1 mass; Luster Purge 0 | 1 row: not worth a rule |
| AI tray 101 / 102 (ait1) | 0 T2 mass (T2 has no SE 101 / 102 on a tray row; gen:102 is the item SE_SHINY, unrelated) | a pixel-frame item (ait1: the 101 trays stay 1 frame late); leave |
| Supersonic tail | 12 rows, 78 mass, 1 window | swt1 item 2 / cfs1, needs a lab pair (rank 6) |
| Dig confusion detour | s8108 d8: Dig 6 rows -6 (36) after Confusion 7 rows (36) | carried from cfa1's residual -6 / -7: one fix at the confusion print end |
| Thunderbolt -1 after the third SE 118 | 52 rows, 82 mass over 13 windows (ON) + 1 OFF row; windows mostly -4 / -5 start constants (s2 d17 -5 / -4, 27) | per-move constant; pmc1's "-1" is the residual |
| Scary Face SE 245 | 13 ON rows 35 mass + 9 OFF rows 24 | rank 9 |
| s2230 d5 Bounce post-miss +6 | OFF 4 rows 24 (the largest OFF hit-SE window), ON 1 row 13 (Bounce +13 start) | one window; rank 3 |
| Bounce paralysis chain -> next action (s2230 d1 Yawn -11 over 8 rows, 72) | 72 | new, section 3.D |

### 3. The probed windows (ROM `hcr3mProbe` + engine `--cmdtrace`, frames from each side's commit; `probe.sh`)

**A (new): the loss-tail recall's SE 15, `switch-out` -4 (rank 1).** Probed s4686 OFF d6 and s3158 OFF d10 (both b1 = foe, battle end); the same -4 sits in s97 d22, s319 d25, s499 d37, s648 d13, s1028 d16, s1415 d54, s4235 d9, s5569 d21, s6079 d15, s6912 d7 in **both** scenes (`attr-{on,off}.json`: 12 + 14 rows at exactly -4, 2 + 3 at -3 / -5). s4686: the foe's KO chain is exact to the row (hit SE 14 84, SE 16 faint 339, `FaintTarget+0xc` / `status` 356, SE 5 388 = ROM), then the engine `switch-out` cmd 390 (`lead=20 min=52`, = `LOSS_RECALL_SWITCH_OUT`) puts SE 15 at **412**, ROM `SE_BALL_OPEN` at **416**; s3158: SE 5 320 (exact), engine cmd 322 -> SE 15 344, ROM 349 (-5). The engine's `trainer-slide` follows 43 rows after the cmd (D + 45 model), no ROM script row in the span to compare. So the T2 ROM is `command start + 26 / 27`, the lrc1 lab (aud241c / aud252, "A + 24") measured `lead + 2 = 22` from the command start: **the lab and T2 disagree by 4 (an A-press-to-command-start constant, lead 20 -> 24)** and T2 has it in every battle-end window of both scenes. Recipe: raise the SE leg by 4 while keeping the picture / slide at D (the doc comment above `LOSS_RECALL_LEAD_FRAMES` ties the lead to the measured SE: both must move together, so the `LOSS_RECALL_TRAINER_SLIDE_GAP_FRAMES` 13 shrinks by 4 to keep the slide where it is); first confirm with one lrc1 lab pair per scene. Expected -125 .. -135 (ON -60, OFF -70) with the T2-exact rows; the -21 windows (s3738 d62, s7295 d8) are another chain.

**B (new): Rest -> Chesto berry chain +6 (rank 2, filed under body:REST).** Probed s319 ON d24 (`319-d24.cmp.txt`). ROM: `EffectRest+0x2` 218, `+0x1f` 279, `+0x24` 372, `PresentHealTarget+0x1` 376, SE 197 (`SE_M_SNORE`, the sleep status animation) 379, `+0xd` 491, `+0x12` 581, **`BerryCureSlpRet+0x7` 680, SE 152 688**. Engine: Rest chain exact to SE 197 379 (same row), `hp` 481, `message` 572, `status` cmd 676, then the Chesto `general-animation HELD_ITEM_EFFECT` SE 152 at **694 (+6)**. Same shape in s5063 d1 and s8612 d11 (+6 over 5 rows, 30 each, 90 in all): after the sleep cure `status` the held-item animation starts 6 rows late (`BerryCureSlpRet` is 4 rows after the engine's `status` cmd; the engine's idle-controller early rows for `HELD_ITEM_EFFECT` after a status cure are not modelled, cf. kse1 D and `HELD_ITEM_EFFECT_IDLE_CONTROLLER_EARLY_ROWS`). A fourth Rest window (~25) is the same chain.

**C (new): the next action after a Toxic move -3 / -4 (rank 8 + remainder).** Probed s165 ON d14 (`165-d14.cmp.txt`): Toxic (92) chain exact to SE 148 x 13 (the status animation, engine = ROM row by row, 46 .. 344), engine `status-icon` cmd 438 -> `move-animation` 439; ROM `UpdateEffectStatusIconRet+0x2` **442**; the next action's print: engine `message` **455**, ROM `EffectConfuse+0x2` **458**; so the whole Confuse Ray window is -4 / -3 over 20 rows (80). Same shape in s165 d10 Fly -8 (8), s3738 d55 Slash -4 (12), s499 d1 Knock Off -4 (12) (all `prevc=body:TOXIC`, clean start) and the s3738 d59 / s499 d19 gen:148 -3 (18 each). Rule: the engine's status-icon -> next-action gap after a bad-poison application is 3 .. 4 rows short (the ptc1 tick start rows are right; this is the command after the status move). Expected -110 (the four windows with rows) .. -150.

**D (new, unprobed at row level in this log): Bounce's paralysis secondary-effect chain -> next action (s2230 d1: Yawn -11 over 8 rows, 72; prev +2).** The first differing row is the Yawn print after Bounce's chain, 9 .. 11 rows early. One window; the Bounce body itself (post-miss +6) is the s2230 d5 OFF window of rank 3. Not a rule until a second window exists.

**E (known): Ice Beam head after `ConfusedNoMore`, s830 d5 -6 (66, 11 rows, `prevc=start`).** ROM SE 183 (`SE_M_BUBBLE_BEAM2`) 174 .. 206, SE 137 (`SE_M_ICY_WIND`) from 257, SE 14 hit 353; engine SE 183 at 168 (-6), then the second print `message` 108 -> `move-animation` 132 with `bodyLead 5`: the head is 6 rows short, SE 137 exact (the move-animation body is right). Recipe 3 of t2k8's list: the confusion cure print -> Ice Beam constant (`usedMovePrintLeadU` ~7057), -60 .. -66.

### 4. Windows that are not engine rules (harness / carried)

- The 2,745 ON remainder (342 windows) is the long tail of per-move first-row constants (`remainder7.py`): Yawn 190 (11 windows), Rest 180 (18 windows; 90 of it is B), Ice Beam 152 (6; E), Struggle 150 (9, s7295 d8 -11 over 5 rows = 55), Double-Edge 138 (15), Double Team 100 (8), Thunderbolt 75 (18), Calm Mind 68, gen:197 63, Bulk Up 60, gen:140 56, Ancient Power 53, Earthquake 52, Aerial Ace 52 (s3738 d31 -13 after Dig, carried), Sandstorm 51, Charm 48, Low Kick 44, Leech Seed 44, Blizzard 40, Sweet Kiss 40, Wish 40, Surf 38 ... each below 200 and mostly one- or two-window or the forced-commit anchor (`prevc=start`).
- OFF remainder is 5 (two ctl / bgm windows of mass 3 + 2); the OFF mass is a tail of clean steps (largest window 24). s6568 d104 SE 15 -20 is the harness's 17-frame press pulse (fbp1 / sep1 item 3), not A.
- Carried offsets: ON hit-SE 289 of 373, chain 343 of 530, held-item 545 of 700 start from a nonzero previous offset: they fall out of upstream fixes (A, B, C, the Focus Punch refit).
- The 6 / 6 unattributed mass in section 1 is base re-ownership between the steps' own T2 runs.

### 5. Engine commands behind the probed windows

| window | ROM script rows | engine command | file |
| --- | --- | --- | --- |
| loss recall SE 15 (A) | SE 5 388 (exact) -> `SE_BALL_OPEN` at command + 26 | `switch-out` (`lead=20 min=52`, `LOSS_RECALL_SWITCH_OUT`), then `trainer-slide` | `battleResolutionPresentation.ts` 3448-3456, 6933-6938; `screenSounds.ts` 226-235 |
| Rest -> Chesto (B) | `BerryCureSlpRet+0x7` 680 -> SE 152 688 | `status` -> `general-animation HELD_ITEM_EFFECT` (SE 152 at +6) | `HELD_ITEM_EFFECT_IDLE_CONTROLLER_EARLY_ROWS` 3065, `hpItemAnimationRows` |
| Toxic next action (C) | `UpdateEffectStatusIconRet+0x2` 442 -> `EffectConfuse+0x2` 458 | `status-icon` -> `move-animation` -> `message` (455) | `battleResolutionPresentation.ts` status-icon -> next-action gap (via `usedMovePrintLeadU` ~7057) |
| Ice Beam head (E) | `ConfusedNoMore` print -> SE 183 at 174 | `message` x 2 -> `move-animation` (`bodyLead 5`), SE 183 at 168 | `usedMovePrintLeadU` ~7057 |
| Supersonic tail | `Confuse` status-animation | `status-animation` head | `battleResolutionPresentation.ts` status-animation head |

### 6. What not to chase

- The 2,745 ON remainder (342 windows) and the per-move segment-start constants (Yawn, Rest outside B, Struggle, Double-Edge, Double Team, Thunderbolt, ...): each is below 200, most one- or two-window or the forced-commit anchor; Thunderbolt's -1 (13 windows, per-move start -4 / -5).
- Twineedle / Pin Missile / Rock Blast / Luster Purge / Signal Beam: no T2 mass (0 / 0 / 0 / 0 / 1); their labs (Twineedle 134) are not T2 windows. The AI tray 101 / 102 (ait1) has no T2 mass; the 101 trays stay 1 frame late by design.
- Triple Kick's final chain: 2 own rows; the d44 held-item / Confusion / stat rows are carried and fall out upstream; the exec offsets differ per kick (mhs1 left it).
- Psych Up second mover (11): held out by cfa1 (T2 worse with it).
- The SE 14 / 13 / 12 hit rows of ON (carried: clean 84 of 373), the held-item scatter outside B, the SE 90 pair and Focus Punch (a refit, not a rule), weather (87, carried), Psychic (done), B4 (261, residuals of bwf1 bodies).
- The harness' press pulse (s6568 d104 -20) and any fsl1m flip; the SE 114 legs on a carried offset.
- A global `HP_TIMING.minimumFrames` -> 0 (hpb3: +621), the general (not Solar-Beam-only) two-turn `MoveEnd` lead drop (ttf1: +110), a global Leech Seed drain lag (ldw1).

**Recommended landing order** (largest certain saving per rule, most T2-exact windows first): (1) A, the loss-recall SE 15 (-125 .. -135, 26 windows in both scenes; first an lrc1 lab pair to settle the lab's +22 vs T2's +26); (2) hse1m + hit2 item 1 on OFF (-150 .. -230, M); (3) C, the Toxic next-action gap (-110 .. -150); (4) B, the Chesto chain after a sleep cure (-90); (5) s8612 d8 Rock Slide after a self-target stat move (-126, M) and the Focus Punch constant refit (-50..-60, M); (6) Supersonic with a lab pair (-78, M); (7) E, Ice Beam after `ConfusedNoMore` (-60). A + C + B alone are ~-340 of the 6,186 / 597.

Not applied: no `src/` or `tests/` change; PROGRESS / ISSUES / ROADMAP / PAPERCUTS untouched (the step forbids editing them); no new tool (the t2k4 / t2k8 chain ran unchanged); `npm test` / `npm run typecheck` / `npm run build` not run (the step forbids them with the supervisor's soaks in flight; no `.ts` / test touched).

## cfm1 - the pre-move confusion path in both scenes: the sa125 identity holds on the ROM; cfa1's +5 is engine bookkeeping

**Test half NOT landed by lrl1** - dropping the normalisation and the exception fails (numbers in the lrl1 section).

Main/ts lane, measurement only (no `src/` / `tests/` change; the engine is `c22d60e57`). Question: sa125 / sag130 assert ON - OFF = the controller rows (100 for CONFUSION), cfa1 measured that Scene ON needs 5 more on
`BattleScript_MoveUsedIsConfused` (`printstring`, `waitmessage`, `status2animation`, `jumpifbyte`, `return`, then the used move's `attackcanceler` / `accuracycheck` / `attackstring`) and the tests carry
`cfa1PreMoveConfusionRows` as a named exception. Method: `tools/integration/labCompare.sh --scene both` (ROM `hcr3mProbe.py` rows, per-frame `gBattlescriptCurrInstr` / exec flags / `gAnimScriptActive` / `sTextPrinters[0]`;
engine `b4mEngine.ts` commands) on the cfa1 / mechanic-confuse-ray labs and 3 new seeds, then `tools/integration/cfm1Chain.py RUN_DIR LAB...` (new: the chain rows ROM ON / OFF / ON - OFF and the engine commands around it).
Evidence `.integration/evidence/cfm1/run{1,2,4}` (`*.table.txt`, `*.rom.json`, `*.eng.json`). Labs: `cfa1-conf-psychic-s{1,2,3}-on` (cfa1), `mechanic-confuse-ray-{opponent-chinchou-player-onix,player-chinchou-opponent-onix}`, `cfa1-conf-psychup-s{1,2}-on`, new
`tools/battle-lab/cfm1-conf-psychic-s{4,6,11}-on.json` (the cfa1 Psychic lab at seeds 4 / 6 / 11; each runs in both scenes). Frames are absolute lab frames; "glyph" = the printstring's `sTextPrinters[0]` rising frame + 1 (labCompare's print row).

**ROM rows, Psychic lab seed 1 (Scene ON / Scene OFF / ON - OFF), the same script and the same RNG outcome in both scenes (confusion does not hurt):**

| row | ROM ON | ROM OFF | ON - OFF |
| --- | --- | --- | --- |
| `MoveUsedIsConfused+0x3` printstring (tp rising; glyph = +1) | 547 (548) | 208 (209) | 339 |
| waitmessage release (exec flag 0) | 567 | 228 | 339 |
| `+0x6` waitmessage end (64 frames after the release) | 631 | 292 | 339 |
| `+0xc` `status2animation` (ON: exec 1, `gAnimScriptActive` 1) | 632 | 293 | 339 |
| `gAnimScriptActive` -> 0 | 731 | - | - |
| exec flags clear (the implicit `waitanimation` release) | 732 | - | - |
| `BattleScript_MoveUsedIsConfusedRet` (`return`) | 733 | 294 | **439** |
| `HitFromAtkCanceler` (attackcanceler) | 734 | 295 | 439 |
| `HitFromAccCheck` / `HitFromAtkString+0` | 735 / 736 | 296 / 297 | 439 |
| used printstring (tp rising; glyph = +1) | 737 (738) | 298 (299) | **439** |

**True ON - OFF = exactly 100 on every row from the `return` on (and exactly 0 before the animation), the sa125 identity.** All 15 chains run (Psychic s1-s11; Psych Up s1, s2; ray opponent / player; both a hurt and a
not-hurt outcome) read 339 or 338 -> 439 or 438: the +-1 is the ROM's frame phase of the whole lab, not a row term (ON status2animation 632 in seeds 1 4 6 8 10 11 and the ray labs = phase A, 631 in seeds 2 3 5 7 9 = phase B; OFF is 293 in all).
The hurt path (`BattleScript_DoSelfConfusionDmg`, ROM hurts in seeds 5, 6, 11 and the ray player lab) is the same: `status2animation` 641 / release 741 / `DoSelfConfusionDmg+0x0` 742 vs OFF 302 -> ON - OFF 439 at the row.
**Scene OFF is not 5 rows early** (the "OFF early too" reading): the engine's OFF print and used print are exact in every lab (209 / 299, 217 / 304, 209 / 298 hurt; ROM glyph = ENG start).

**Engine rows (c22d60e57), Psychic seed 1 / seed 2 and 3 / ray opponent:**

| row | ROM ON glyph / row | ENG ON | ENG - ROM | ROM OFF | ENG OFF | ENG - ROM |
| --- | --- | --- | --- | --- | --- | --- |
| confusion print first glyph | 548 / 547 / 556 | 546 / 546 / 554 | -2 / -1 / -2 | 209 / 209 / 217 | 209 / 209 / 217 | 0 |
| `status2animation` exec | 632 / 631 / 637 | 632 / 632 / 637 (command, 105 rows) | 0 / +1 / 0 | (293 / 293 / 298, no command) | - | - |
| used print first glyph (printstring row) | 738 (737) / 737 (736) / 743 (742) | 737 / 737 / 742 | **-1 / 0 / -1** | 299 / 299 / 304 | 299 / 299 / 304 | 0 |
| self-hit print first glyph (seeds 6, 11, ROM = ENG outcome) | 737 | 737 | **0** | 298 | 298 | 0 |

Engine ON - OFF between the two prints: message start -> used message start is 191 (ON, 546 -> 737) vs 90 (OFF, 209 -> 299) = 101, ROM glyph -> glyph 190 vs 90 = 100. The engine's own pieces: ON print hold 67 (= 64 + 3 launch rows) and status-animation 105
(= 100 + the 5 rows of `PRE_MOVE_CONFUSION_TO_USED_PRINT_ROWS`); OFF print hold 71 (= 64 + 3 + `CONFUSION_OFF_USED_PRINT_EXTRA_ROWS` 4).

**Verdict: both, and the conflict is an artefact of the test's OFF normalisation, not of the ROM.**
1. The identity is right on the ROM: ON - OFF = controller rows (100), on the not-hurt and the hurt path, in every lab. cfa1's "Scene ON needs +5 more" is not a ROM ON - OFF term.
2. cfa1's +5 is right for the engine's ON command but for a different reason: the 5 script rows after the animation's flags-clear row (`return`, canceler, accuracycheck, attackstring and the printstring row; hurt path 4 rows) exist in both scenes. The engine's OFF
   path already carries them inside the confusion print's hold (71 = 64 + 3 + 4; the used / self-hit print is exact), the engine's ON path did not (hold 67, then the 100-row command) until cfa1 put them on the status-animation command (105). Engine ON - OFF is then
   (67 + 105) - 71 = 101 against the ROM's 100 (the 1 = below), not 105.
3. The tests read 105 because `anchors()` (sa125 / sag130) deliberately normalises the OFF confusion print's hold 71 -> 67 ("this test is about the status animation alone", hse2): that strips the OFF's 4 tail rows from the OFF side only, so
   `a.on - a.off` = 105 = 100 + 5 and the exception appears. Un-normalised, the engine pair is 101, within 1 of the ROM identity.
4. cfa1's constant is not exact. With the engine's `status2animation` start exact (phase A: seeds 1, 4, ray opponent, hurt seeds 6 / 11) the not-hurt used print is **1 row early** (737 vs 738 on 3 of 3), the hurt self-hit print **exact** (737 / 737 on 2 of 2).
   ROM script: not-hurt = release (+100) then 5 rows to the print's tp rising edge (glyph +6 from the release), hurt = 4 rows (glyph +5). So the 5-row constant is exactly right for the self-hit print and 1 short for the used print in phase A; in phase B (seeds 2, 3: ROM
   `status2animation` 631, the engine's 632) the same 5 is exact for the used print and 1 late for the hurt print. The two are indistinguishable by phase (lab used-print error 5 rows: |1,0,0,1,1| = 3 rows; a 6-row used constant: |0,1,1,0,0| = 2 rows over seeds 1-4 + ray opponent), so cfa1's
   single 5 was a fair fit; a split constant (used 6 / self-hit 5) is a possible refinement that only T2 can accept (below).
5. Carried upstream, not part of this path: the engine ON's confusion print starts 2 rows before the ROM glyph (546 vs 548; the inflicted `MoveEffectConfusion+0xa` print too, 441 vs 443, and the Toxic / Sleep inflicted prints in the gsp3 labs: 371 / 373, 360 / 362): the engine
   ends the status-animation command on the flags-clear row, the ROM printstring executes the next row and its glyph the one after (`+2` for the inflicted path, `+6` / `+5` for the pre-move used / self-hit print). The pre-move ON print hold (67) hides it: the print is 2 early and holds 2 too long
   (ROM glyph -> `status2animation` is 84, hold 65), which is why `status2animation` is exact. Fixing the start (+2 on the status-animation -> print leads, all inflicted paths) needs the hold to drop by the same 2 and is a separate T2-gated step.
6. After the print: hit-animation SE 13 on the hurt path is ENG -2 in Scene ON (833 / 831, s6 and s11; OFF exact 394 / 394) with the print exact: the term cfa1 named for the Psych Up chain (`DoSelfConfusionDmg+0xb` onward).

**Lab caveat (not a timing term).** The engine's lab stage and the ROM disagree on whether the confusion hurts in 6 of the 15 chains (ROM hurts / engine does not: seeds 5, ray player; engine hurts / ROM does not: seeds 7-10): the engine ON and OFF agree with each other and the ROM ON and OFF agree with each other, so it is
the lab stage's RNG phase for the roll, not a scene rule (T2 and the census read 0 missing / 0 extra). The timing tables above use only the chains where both agree (seeds 1-4, 6, 11, ray opponent); seeds 5, 7-10 were deleted.

**Landing recipe for the next run (nothing in this step touches `src/` / `tests/`):**
- **Engine: keep cfa1's rule as it is** (`PRE_MOVE_CONFUSION_TO_USED_PRINT_ROWS = 5`, `battleResolutionPresentation.ts` 1207, `preMoveConfusionToUsedPrintRows` -> the status-animation `minimumFrames` at 6871). It is exact on the self-hit print, within 1 row on the used print, OFF untouched; no row 5 -> 0 revert.
- **Tests (sa125 / sag130, the 2 failures): change the test, not the engine.** In `anchors()` of both files, skip the hse2 normalisation `confusionOffHold` (71 -> 67) when the OFF confusion print is followed by the used / self-hit print
  (CONFUSION|STRINGID_PKMNISCONFUSED, the same condition as `cfa1PreMoveConfusionRows`); then the ON - OFF expectation for that path is `gate + ROWS + 1` (engine 101 vs the ROM identity 100; document the 1 = the used print's glyph row, point 4) and the `a.length` expectation
  stays `gate + ROWS + cfa1PreMoveConfusionRows` = 105. Equivalent shorter form: keep the normalisation and change the exception's comment to say the 5 is the OFF's normalised-away tail rows (4) + the used print's row, i.e. an engine bookkeeping term, not a ROM ON - OFF term; the `a.on - a.off` expectation stays gate + ROWS + 5.
  Either way the test's ROM identity block (`ROM` receipts, `controllerRows` 100) is unchanged and right.
- **Optional engine refinement (T2-gated, expected to be tiny):** a split constant, 6 for `STRINGID_USEDMOVE` after the confusion head and 5 for `SELF_CONFUSION_HIT_MESSAGE_ID`, at `preMoveConfusionToUsedPrintRows` (line 1212: return `PRE_MOVE_CONFUSION_TO_USED_PRINT_ROWS + 1` for the used print). Lab prediction: phase-A seeds (the engine's phase) used print -1 -> 0, phase-B seeds 0 -> +1, net -1 row over the 5 agreeing labs; accept only if
  `rescoreAll.sh` + `soundScoreboard.py` ON (baseline 6,186 / exact 3,598) does not rise (cfa1's moved T2 seeds were 2, 6, 165, 499, 5569, 7295, 8108).
- Do not chase the OFF side here (exact) or the ROM's +-1 lab phase (a D4 faithful-timing question, `docs/faithful-timing.md`).

Not applied: no `src/` or `tests/` change; PROGRESS / ISSUES / ROADMAP / PAPERCUTS untouched; `npm test` / `typecheck` / `build` not run (the step forbids them; only `tools/integration/cfm1Chain.py`, three lab files and this doc). The T2 effect of the split constant is predicted, not measured.
## lrm1 (2026-11-24): the loss-recall SE 15 -4 settled with a lab pair (measurement only; labs + doc, no `src/` / `tests/` change)

**LANDED by lrl1 (`bc9cbcfad`)** - see the lrl1 section at the end of this file.

Engine frozen at `c22d60e57`. New labs (the loss lab's party flow, but the player's last Pokémon is KO'd by the **foe's move** instead of its own Explosion): `tools/battle-lab/lrm1-loss-targetfaint-off.json` (Scene OFF) and `-on.json` (Scene ON, idle gaps doubled as `aud241c-loss-expl-on`). Staging: `loss-terminal-explosion-dusclops-off.json` with the player's three mons = ONIX / SHUCKLE / ONIX Lv3 (Splash x4) and the foe's three DUSCLOPS (Shadow Ball x4, the Factory AI has one legal move), seed 305419896, fixed-frame trace (A intro x3; per turn A, A, wait, A on the "fainted!" box, DOWN x1 / x2 to the next mon in the forced party menu, A, A); `battleOutcome` 2 at the end in both scenes. (The third mon is ONIX, not the Lv3 MURKROW first tried: Shadow Ball is resisted by a Dark type and the engine's not-very-effective chain is a different window.) Runs: `labCompare.sh --rows lrm1-loss-targetfaint-off lrm1-loss-targetfaint-on` (47 s, both scenes; evidence `/tmp`, not kept), `labCompare.sh --rows aud241c-loss-expl-on loss-terminal-explosion-dusclops-off` for the Explosion baseline (`aud241c-loss-off.json`'s engine side derails in labCompare, use the DUSCLOPS file), and `probe.sh 1028 off 16 -40:1000` (T2 end-of-turn faint, `T2K4_DIR` = a worktree dir whose `t2` links to `t2k9/t2-off`).

### Answer: the lab and T2 do not disagree about staging; they are three different script paths

ROM, frames from the A on the last "fainted!" box (SE_SELECT 5) to `SE_BALL_OPEN` 15, and the rows in between (both scenes read the same offsets):

| faint path (lab / window) | A | resume row (`FaintX+0xc ex0`) | GiveExp | `LocalBattleLost` | D (`...WinText+0x11 ex2`) | SE 15 | A -> SE 15 |
|---|---|---|---|---|---|---|---|
| attacker faint, Explosion (`loss-terminal-explosion-dusclops-off` OFF) | 2929 | 2931 (+2) | 2934 (+5) | 2947 (+18) | 2951 (+22) | 2953 | **24** |
| same, ON (`aud241c-loss-expl-on`) | 5729 | 5731 | 5734 (+5) | 5747 | 5751 | 5753 | **24** |
| **target faint, foe's move** (`lrm1-...-off`) | 3157 | 3159 (+2); `MoveEnd+0` 3160 | 3166 (**+9**) | 3179 (+22) | 3183 (+26) | 3185 | **28** |
| same, ON (`lrm1-...-on`) | 5957 | 5959; `MoveEnd+0` 5960 | 5966 (+9) | 5979 | 5983 | 5985 | **28** |
| **end-of-turn faint, burn** (T2 s1028 OFF d16, ROM probe) | 949 | 951 (+2); `DoTurnDmg+0x14` 952, `DoTurnDmgEnd+0` 953 | 956 (**+7**) | 971 | 973 | 975 | **26** |
| T2 s4686 OFF d6 (target faint) | 388 | 390 | (`GiveExp` 397, +9) | | | 416 | **28** |

The law, in all five chains: **`SE_BALL_OPEN` = `BattleScript_GiveExp+0` + 19** (D = GiveExp + 17, SE = D + 2), and GiveExp comes **A + 5** after the Explosion's `end` (`BattleScript_ExplosionMissed+0x1a`, `battle_scripts_1.s:409-416`), **A + 7** after the end-of-turn `DoTurnDmgEnd`, **A + 9** after `BattleScript_MoveEnd` (the `moveendall` rows, 6 frames to GiveExp against 2). The lrc1 / aud241c / aud252 lab is the Explosion path (A + 24); every T2 `switch-out` window of the -4 / -3 / -5 family (ON 16, OFF 17 rows) is a target faint (A + 28: a SE 13 / 14 / 12 hit and a `faint` right before) except s1028 d16, the end-of-turn path. Everything after D is identical in all paths (slide dispatch D + 35, win-text row D + 85 / 86), so the **whole loss tail** moves with D, not only the SE.

Engine (`c22d60e57`, same labs): the `switch-out` command starts at A + 2 on a target faint (the two player `sprite-visibility` receipts sit between the A and the command, ROM resume row +2: right) and at A + 0 on an attacker / end-of-turn faint (the receipts come before the `faint` command); the SE is `lead 20 + 2` = 22 after the command start. So engine A -> SE 15 = **24 (target faint)** vs ROM 28 = **-4**, **22 (end-of-turn, s1028 OFF: cmd 949, SE 971)** vs ROM 26 = **-4**, **22 (Explosion)** vs ROM 24 = **-2** (labCompare reads -2 on the Explosion labs now; the pinned aud241c / aud252 stage reads 0 by its own cmd start, so that -2 is a labCompare convention to keep in mind, not a T2 row). The target-faint labs read **SE 15 -4 and the lose-text first glyph -4** in both scenes (OFF 3185 vs 3181, text 3269 vs 3265; ON 5985 vs 5981, 6069 vs 6065): the lab pair reproduces T2's -4 exactly. The engine's `recall` receipt (D + 32 vs the ROM's anim end D + 30) and `trainer-slide` (D + 45 vs the dispatch row D + 35) keep the constants lrc1 measured relative to D.

### Landing recipe (supersedes 3.A's "keep the picture / slide at D")

3.A proposed raising only the SE by 4 and shrinking `LOSS_RECALL_TRAINER_SLIDE_GAP_FRAMES` 13 by 4 to keep the slide where it is. **That is wrong**: the ROM's D, the recall picture, the slide and the lose text are all 4 frames later on a target faint (labs above: text -4 as well, slide offsets constant relative to D). Move D itself:

1. `src/engine/battleResolutionPresentation.ts:3448` `LOSS_RECALL_LEAD_FRAMES` 20 -> **24** for the target-faint and end-of-turn paths. `LOSS_RECALL_SWITCH_OUT` (3452-3455) takes `minimumFrames` = lead + `RETURN_TO_BALL_SPAN_FRAMES` (32) and `leadFrames` from it, so `min` becomes 56 and the SE (`battleStartSounds.ts` `emitMidBattleSwitchSounds`, recall elapsed 2 + lead) follows; **leave `LOSS_RECALL_TRAINER_SLIDE_GAP_FRAMES` 13 and `LOSS_TRAINER_SLIDE_PRINT_GAP_FRAMES` 3 alone**. The projection is at 6933-6938 (`lossRecall`, `commands.push(... LOSS_RECALL_SWITCH_OUT)`); update the doc comment 3440-3442 ("command start + 22 = lead + 2" is the Explosion path only) and `battleEndSounds.ts:44` ("lead + 2 = 22").
2. Explosion / Self-Destruct (the `FaintAttacker` then `ExplosionMissed` `end` path, ROM D = GiveExp + 17 at A + 22, engine command at A + 0) needs **lead 22**, not 24 (a flat 24 turns the Explosion labs from -2 to +2); the T2 mass is 0 there (no `BattleScript_EffectExplosion` window), so either give the loss `switch-out` a path-dependent lead (key: the faint event's script, `FaintAttacker` reached from `BattleScript_EffectExplosion` -> 22, else 24) or keep one lead 24 and re-pin the two aud241c labs; the first is smaller. Unmeasured paths (a recoil KO `DoRecoil`, Destiny Bond, Perish Song / Leech Seed / poison / weather end-of-turn faint): the end-of-turn law (A + 7 to GiveExp) came from one burn window (s1028), the others share `DoTurnDmgEnd`'s neighbours but were not probed.
3. Keep out of the change: the item-effect windows (s1914 d13, s2230 d23: `switch-out` after the held-item `general-animation` chain, aud252; ON -2 / -1, OFF +4 / +3 now, they would become +2 / +3 and +8 / +7: that chain has its own lead), the ON -21 windows (s3738 d62, s7295 d8: the faint chain is -11 / -9 before it, carried), OFF s6568 d104 -20 (the harness's 17-frame press pulse). Condition for the new lead: the `switch-out` follows the faint box's `message` directly (no `general-animation` between).
4. Expected T2 (`attr-{on,off}.json`, `switch-out` SE 15 rows): ON 12 x -4 + 2 x -5 + 2 x -3 = 64 -> 0 + 2 x 1 + 2 x 1 = **4 (-60)**; OFF 14 x -4 + 1 x -5 + 2 x -3 = 67 -> 3 (**-64**); no row is behind it in those windows (the T2 drive stops at `gBattleOutcome`). Total **-124** (t2k9 said -125 .. -135, the same size).
5. Pins that must be checked by name when it lands: `tests/lrc1LossRecall.test.ts` (A + 24 and the dispatch B - 2 relative to the A, everything B-relative stays), `tests/aud252LossBallOpen.test.ts` (ON 1914 / 2230 item-effect, must not move), the aud241c loss windows (Explosion, lead 22), `tests/randomRoundSoak.test.ts` (frame pins move by +4 per lost battle, as lrc1's +67 did), `tests/factoryVoluntarySwitchSeam.test.ts`. Verification: `labCompare.sh --rows lrm1-loss-targetfaint-off lrm1-loss-targetfaint-on` must read SE 15 and the lose-text print `+0` (they read -4 / -4 now), and `loss-terminal-explosion-dusclops-off` / `aud241c-loss-expl-on` stay at their current -2 (22) or go to 0 with the Explosion lead; then one T2 run.

### Lab notes

- The labs' last turn has an engine-only 64-frame `message` between `hp` and `faint` (both scenes: OFF 2927, ON 5449), so the engine's SE 16 / the faint print read +76 .. +79 in the lab's final turn, and the first two KOs are exact (OFF +0, ON -2 / -3); the ROM has no such print. Not understood (a crit message the ROM did not roll, or a last-mon rule); it does not touch the SE 15 anchor, which is A-relative, and T2's foe KO chains (s4686, s3158) are exact to the row, so it is lab-specific. Worth one look if the labs are used for the faint chain.
- Not built: an end-of-turn lab pair. A Lv1 mon needs ~11 end-of-turn damage ticks per KO (burn / sandstorm / leech seed 1/8) or Toxic's 5 turns per mon; the T2 s1028 probe (OFF) gives the ROM chain instead. An ON end-of-turn probe (s1028 ON d16 has the same -4) is the first thing to run after landing.
- Not applied: no `src/` / `tests/` change; PROGRESS / ISSUES / ROADMAP / PAPERCUTS untouched; `npm test` / `typecheck` / `build` not run (the step forbids them; two lab JSON files and this section only).

## stm1 (2026-11-24) — LANDED by ssl1: Belly Drum -> next action -6 landed as a verified patch recipe; Dig first turn decomposed (measurement only; labs + doc, no `src/` / `tests/` change)

Engine frozen at `c22d60e57`. New labs (Scene ON, one Rattata L12 vs Rattata L50 per lab, `[move] x 4` sets, seed 1, trace A, 18 idle, A, 800 idle, generated from `rsl1-rockslide-player-on` by changing moves / levels): `tools/battle-lab/stm1-{bd,sd,bu,cm,ag,tackle}-rockslide-on.json` (the foe opens with Belly Drum 187 / Swords Dance 14 / Bulk Up 339 / Calm Mind 347 / Agility 97 / Tackle 33, the faster Lv50 side, then the player's Lv12 Rattata answers with Rock Slide 157) and `stm1-{bd,sd}-dig-on.json` (the same with the player's move = Dig 91). Commands: `tools/integration/labCompare.sh --scene on LAB`. ROM / engine rows below are frames from the first A.

### Item 1 (t2k9 rank 7, "s8612 d8 -6 over 21 rows after Belly Drum"): it is Belly Drum, not "a self-target stat move"

| lab (Scene ON) | rows | result |
|---|---|---|
| `stm1-bd-rockslide-on` (Belly Drum -> Rock Slide) | 27 SE | exact 6 / offset 21, **mass 126** (21 Rock Slide SE 131 all -6; the 2nd print -6; the 6 SE 185 exact) |
| `stm1-sd-rockslide-on` (Swords Dance) | 23 SE | exact 23, mass 0 |
| `stm1-cm-rockslide-on` (Calm Mind) | 25 SE | exact 25, mass 0 |
| `stm1-ag-rockslide-on` (Agility) | 27 SE | exact 27, mass 0 |
| `stm1-bu-rockslide-on` (Bulk Up) | 25 SE | exact 24 / offset 1, mass 2 (one SE, not a leg) |
| `stm1-tackle-rockslide-on` (control) | 3 SE | mass 28: the engine has no live Tackle body (`mv33`), the -14 hit SE chain is that gap, unrelated |

So the same 126 as s8612 d8 (21 rows x 6) reproduces **exactly** on the Belly Drum lab (T2: 21 x -6 = 126 with 2 more rows of -2 / -1 = 129) and on none of the other stat moves: no generic "self-target stat move -> next print" rule exists, Swords Dance / Calm Mind / Agility are exact and Bulk Up is 2 (Factory sets reach all of them; only Belly Drum is wrong).

ROM / engine rows (frames, `stm1-bd-rockslide-on`):

| row | ROM | ENG | ENG - ROM |
|---|---|---|---|
| used print `BattleScript_EffectBellyDrum+0x2` | 30 | 30 | 0 |
| 6 SE 185 (A, `+0x12 ex2`) | 70 / 87 / 104 / 113 / 122 / 131 | same | 0 |
| animation end (A1) | 172 | | |
| `healthbarupdate` (`+0x12 ex0` 173, bar start `+0x15 ex2`) | 175 | `hp` command at 172 | **-3** |
| bar end (`+0x15 ex0`) | 228 | 225 | |
| second print glyph (`+0x1a`, STRINGID_PKMNCUTHPMAXEDATTACK) | 231 | 225 | **-6** (-3 from the start, -3 from the missing tail) |
| Rock Slide used print `HitFromAtkString+0x1` | 357 | 351 | -6 |
| 21 x SE 131 (`HitFromAtkAnimation+0x1 ex1 A`) | 395 .. 471 | 389 .. 465 | -6 each |
| SE 13 | 528 | 522 | -6 |

The -6 is two 3-row legs inside Belly Drum's own script (`attackanimation; waitanimation; healthbarupdate BS_ATTACKER; datahpupdate BS_ATTACKER; printstring STRINGID_PKMNCUTHPMAXEDATTACK; waitmessage`, `battle_scripts_1.s` `BattleScript_EffectBellyDrum` line 1776):
1. animation end -> bar start: the engine's `hp` command starts on A1 (172), the ROM's bar runs from 175 (`healthbarupdate` execution row).
2. bar end -> print glyph: the ROM glyph is bar end + 3 (`datahpupdate` controller wait, then `printstring`), the engine's `hp` command (min 28 floor, bar 53) hands to the message at bar end.

The Substitute cost is the same script shape and is exact (`mvs1-substitute-opp-on`: exact 4 / offset 3, mass 3; hp @154 with `SUBSTITUTE_COST_HP_TIMING` tailFrames 3, print 184 = ROM), so both legs have an existing mechanism; Belly Drum falls outside both by one opcode each.

### Landing recipe (verified in a scratch copy of the tree, `src/` of the worktree untouched)

Two edits, both in the engine's existing tables:
1. `src/engine/battleResolutionPresentation.ts:2845` `hpPrintTailTiming`: the Substitute pattern `at(0) == DATAHPUPDATE && at(1) == PRINTFROMTABLE && at(-1) == HEALTHBARUPDATE && at(-2) == WAITANIMATION && at(-3) == ATTACKANIMATION` takes `at(1) == PRINTFROMTABLE || at(1) == PRINTSTRING` (`SUBSTITUTE_COST_HP_TIMING`, `{minimumFrames: 0, tailFrames: 3}`). Leg 2. Both scenes (the script is the same).
2. `src/engine/battleResolutionPresentationRender.ts:1684` `LIVE_MOVE_LEADLESS_TAIL_ROWS`: add `[187, 3]` (`new Map([[120, 9], [153, 9], [187, 3], ...HIE5_RESTORE_HP_BODY_TAIL_ROWS])`). The map is the hie5 / rcv1 precedent (a body that holds its animation clear so the following `hp` command starts on the ROM's `healthbarupdate` row: Recover / Soft-Boiled / Milk Drink / Moonlight 4 .. 7). Leg 1, Scene ON live bodies only. (`moveAnimationScriptTailTiming` at 2730 is not the place: its next-event gate admits only a message / `STATS_CHANGE`, and a forced `scriptTailRows: 3` there changed nothing, `hp` stayed at 172; the hie5 map is what moves the start.)

Measured with those two edits on a scratch copy (`labCompare --reuse-rom`, same ROM captures):

| check | before | after |
|---|---|---|
| `stm1-bd-rockslide-on` (ON) | 126 (21 offset rows) | **0** (27 / 27 exact; hp @175, 2nd print 231, Rock Slide print 357, SE 131 395 .. 471) |
| edit 1 alone, `stm1-bd-rockslide-on` Scene OFF (`--scene off`; ROM from the same lab) | print -3 (149 vs 152, 275 vs 278), mass 3 | print exact (152 / 278), mass 0 |
| `prep11-audit-golem-prep5-belly-drum-player` (ON, Golem, the pmc1 lab) | prints -6, mass 20 | prints exact, mass 14 (left: the Tackle no-body gap) |
| `mechanic-belly-drum-{player-poliwrath-opponent-onix,opponent-poliwrath-player-onix}` (ON) | mass 258 / 804 | 258 / 804 (prints 88 -> 82; the SE rows there are another chain, not touched) |
| T2 ON s8612 d8 (`probe.sh`, engine-only replay on the patched copy, same ROM capture) | 30 SE rows, mass 129 (21 x -6, -2, -1) | **mass 3** (28 exact, -2, -1) |
| T2 ON s8612 d9 (next window) | mass 7 | mass 7 (the later windows re-anchor on their commits, nothing carried) |
| all 25 ON T2 seeds, engine cmd-trace diff (base vs patched, both edits + Item 2's guard below) | | only s8612 (Belly Drum) and s8108 (the 5 d11 Dig SE) change; 23 seeds byte-identical |

**Expected mass: -126 (T2 ON s8612 d8, -126 of 129), labs 126 -> 0.** Not measured: Scene OFF T2 (the t2 dir holds the ON seeds only; the OFF lab above is the evidence, and a `--scene off` T2 window with Belly Drum has not been looked for). Edit 1 also matches `BattleScript_DoGhostCurse` (the same `attackanimation; waitanimation; healthbarupdate; datahpupdate; printstring STRINGID_PKMNLAIDCURSE` run, the only other script in `battle_scripts_1.s` with that shape; no lab, no T2 window): same controller flow so the same +3 is expected, unmeasured. Pins to check by name when it lands: `tests/sub183SubstituteTurnTiming.test.ts` (the pattern widened, Substitute rows must not move), `tests/aud262MoveAnimSounds.test.ts` / `tests/scf117StatsChangeFinish.test.ts` (Belly Drum bodies), pmc1's `BODY_SOUND_LEAD_ROWS` 187 -> 4 (SE rows unchanged, still exact), the hie5 / rcv1 tail tests (the map gains a key, others unchanged), `tests/randomRoundSoak.test.ts` frame pins (a Belly Drum turn is +6 frames in Scene ON, +3 in OFF).

### Item 2 (t2k9 rank 5, Dig): three different things, one of them a landable rule

**Dig first turn in the labs (Scene ON).** The charge turn's engine command has `soundAgeLeadFrames` 6 (`chargeTurnSoundLead`, 16 - E with E = 10) in all of them; what differs is the preceding action:

| lab | Dig SE 175 (5 rows) | charge print `FirstChargingTurn+0x26` | carried in |
|---|---|---|---|
| `chg4-dig-lightscreen-on` (after Light Screen) | -2 | -10 | 0 |
| `stm1-sd-dig-on` (after Swords Dance) | **-4** | -10 | 0 (SD is exact before it) |
| `stm1-bd-dig-on` (after Belly Drum) | -8 | -16 | -6 (Item 1; the Dig's own -2 / -10 on top) |
| `cfs1-digconf-hit-on` (confused Dig hits itself) | exact (mass 1) | | |
| `ttf1-dig-slowfoe-on` | 200 | | -33 carried from the Growl chain |

ROM: `FirstChargingTurn+0` (row R), A0 at R + 7, SE 175 at R + 25, `+0x26 ex1` (the print) at R + 208 (`stm1-sd-dig-on` 345 / 352 / 370 / 553; `chg4-dig-lightscreen-on` 267 / 274 / 292 / 475). Engine: the charge `move-animation` command starts at R + 1 in both, SE at command + 22 after Light Screen / Belly Drum but **+ 20 after Swords Dance** (same command, same `soundAgeLeadFrames` 6, `lse2BodySoundAgeShift` reads only directly adjacent `stat` commands, and none is adjacent here; the 2-row difference is not explained). The charge message (`isChargeTurnOpener`'s print) starts 198 rows after the command in all three, the ROM print 208 after R; the comparator reads the command start, so the lab "print -10" is the command distance, while `chg161` pinned the glyph row as exact: **do not touch the print leg before a pixel-level look** (`tests/chg161ChargeTurnPrint.test.ts`). The standing Dig SE offset (-2 / -4) has no clean constant: moving `CHARGE_TURN_SOUND_LEAD_BASE_ROWS` 16 -> 18 would fix chg4 and break the chg2 / bdt1 labs that chg3 fitted at E - 6 (unverified), so it is left open.

**LANDED by ttb1 (da065fb04, constant 11).** **s8108 d11 (+9 over the Dig SE, mass 67; measured 5 x +11 SE 175, 6 x +2 confusion SE 176, sandstorm SE -3 = 70): landable, -55.** The foe's confused Dig first turn after the player's Sandstorm. ROM: `EffectSemiInvulnerable+0` 309, `FirstChargingTurn+0` 317, then `MoveUsedIsConfused` (print 319, status animation, 6 x SE 176 at 413 .. 483, +0xc ex0 at 510), back to `FirstChargingTurn+0` at **512**, `+0x6 ex2` 517, 5 x SE 175 at 537 / 571 / 605 / 639 / 673 (= 512 + 25). Engine: the opener's `STRINGID_EMPTYSTRING3` message (min 8) is presented after the confusion status animation, cmd 0.7 at 512 and the Dig `move-animation` at 520 (not the lab's R + 1: the 8 rows were already spent before the detour in the ROM), and `chargeTurnSoundLead` returns `{}` for the detour (`before` executes earlier than the opener, the s2230 Bounce case), so the SE sits at 520 + 28 = 548 (+11). The print is -2 (engine message 718 vs ROM `+0x26 ex2` 720) and the next rows are exact from there (sandstorm SE 219 -3 is the sandstorm chain). Recipe: `src/engine/battleResolutionPresentation.ts:2682` `chargeTurnSoundLead`, the detour branch returns `{ soundAgeLeadFrames: 11 }` when `before.provenance?.sourceLabel === CONFUSION_HEAD_SCRIPT` (constant at 1179), `{}` otherwise (the Bounce wake-up keeps its own, unmeasured chain). On the scratch copy: d11 SE mass 70 -> **15** (the 5 Dig SE exact; left: the 6 confusion SE +2, the sandstorm -3); the 25-seed engine diff above shows no other window uses the branch. The lab-side backing is `cfs1-digconf-hit-on` for the confused head and `ttf1`'s detour analysis (E = 79 for Bounce); there is no lab that stages the "confused, does not hurt itself, Dig first turn" shape (the 50 % self-hit and the 2 - 5 turn duration are chance in the lab engine, which differs from the ROM's RNG), so it rests on T2 s8108 d11 alone (one window, 5 rows): treat the constant 11 (= 8 message rows + 3) as T2-fitted. Expected mass -55 (T2 d11 -55 of 70). Pins: `tests/cfs1DigLevitate.test.ts`, `tests/chg4ChargeTurnOpener.test.ts`, `tests/chg161ChargeTurnPrint.test.ts`, `tests/battleScriptSemiInvulnerableOpcode.test.ts`.

**s8108 d8 (-6 over 6 rows, 36): not a Dig rule.** The Dig there is a confused first turn that **hits itself** (the window has no SE 175; it holds 12 SE 176 only). The first -6 is the player's Confusion secondary-effect status animation (engine cmd 257 vs ROM `MoveEffectConfusion+0` 262, first SE 176 260 vs 266), and the Dig's own confusion detour carries it unchanged (print 471 vs 478, SE 176 566 vs 572, ..., 636 vs 642): -6 before the Dig, -6 after. It belongs to rank 6 (Confusion, cfa1's 5-row rule leaves -6 / -7); no Dig constant moves it. No lab: a hit's 10 % confusion is chance.

**s6 d1 (-6 over 5 rows, 30): half carried, half the lab's standing Dig offset.** The foe's Dig first turn after the player's asleep head. The sleep status animation ends 3 rows early (engine 194 vs ROM `MoveUsedIsAsleep+0x8 ex0` 197; SE 197 snore 100 vs 103), and the chain from there to the Dig command is the same length (17) in both, so the Dig command starts 3 early (211 vs R 214) and the SE at command + 22 is the labs' standing -2 / -4 on top (233 vs 239). The SE has to wait for the asleep -3 (rank 8 / ohr2 area) and the unexplained standing offset above; no landable Dig rule. No lab: sleep duration is random (a Rest route is 2 turns and flips more rows).

**Recommended order.** (1) Belly Drum, both edits, -126 (T2) and exact labs in both scenes; (2) the d11 confusion-detour lead, -55 on one window; (3) leave the rest of rank 5 (Dig -6 s6 d1, the -2 / -4 standing SE, the print) until a Dig lab pair settles the SD -4 vs Light Screen -2 two-row difference. The t2k9 rank 5 estimate "-50 .. -120" shrinks to **-55** landable plus the two carried windows (d8 -> rank 6, s6 d1 -> sleep head).

### Notes

- Only labs and this section are committed. Evidence (git-ignored): `.integration/evidence/stm1/{lab1,lab3,lab4,p/on}`; the scratch copy that carried the three edits above lived in `/tmp` and was not kept (the diff is the three one-line edits in the recipe).
- `probe.sh` keeps one ROM capture per seed (`--force` needed for the second decision of a seed): a papercut for sequential windows on the same seed.
- Not applied: no `src/` / `tests/` change; PROGRESS / ISSUES / ROADMAP / PAPERCUTS untouched; `npm test` / `npm run typecheck` / `npm run build` not run (the step forbids them with the gates frozen on c22d60e57; nothing in `src/` or `tests/` was touched).
## tnm1 (2026-11-24): the Toxic next-action gap (C) and the Rest -> Chesto chain (B) as ready recipes

Measurement only (docs / labs): no `src/` or `tests/` change, engine frozen at c22d60e57 (ENGINE_BUILD `eb-98540cad897c0482`); the sources are t2k9 section 3.C / 3.B above. Tools: `tools/integration/labCompare.sh --scene on|off` (ROM `hcr3mProbe.py` + `soundEventProbe.py` against `b4mEngine.ts`), evidence under `.integration/evidence/tnm1/` (git-ignored: `toxic-base`, `ctl`, `ctloff`, `prz`, `offrows`, `chesto-base`, `chesto-off`, `t2p`). Print convention: ROM = first glyph (tp rise + 1), ENG = the `message` command's start, as labCompare prints it. Mass = sum of |ENG - ROM|.

### 1. (C) Toxic next action: the cause is a status-infliction term, not a Toxic one (LANDED by tnl1, commit bb5ba6889; see the tnl1 section at the end)

**Lab.** `gsp3-toxic-{player,foe}-on` already is the lab (Toxic, then Seismic Toss, then the poison tick, 3 turns); no new Toxic lab file. labCompare `--scene on` (before): player SUMMARY exact 28 / offset 22, mass 46 (PRINTS exact 9 / offset 3, mass 10); foe exact 25 / offset 17, mass 44. It reproduces T2 s165 d14 exactly: the status animation chain (SE 148 x 6, `MoveEffectToxic+0x2`) is exact row by row, then everything after it is early.

**ROM rows against engine commands (player ON, Toxic turn).**

| row | ROM | ENG | ENG - ROM | engine command |
| --- | --- | --- | --- | --- |
| last SE 148 (`BattleScript_MoveEffectToxic+0x2`) | 366 | 366 | 0 | `status-animation PSN` @296 |
| "was badly poisoned!" print (`MoveEffectToxic+0x5`) | 369 | 367 | **-2** | `message` @367 |
| `updatestatusicon` (`UpdateEffectStatusIconRet+0x2`) | 463 | 460 | **-3** | `status-icon` @460 |
| next print (`EffectLevelDamage+0x9`, Seismic Toss) | 482 | 478 | **-4** | `message` @478 |
| everything after (hit SEs 238 / 214 / 131 / 13, tick print) | | | -4 carried | |

The script is `statusanimation; printstring; waitmessage B_WAIT_TIME_LONG; goto UpdateEffectStatusIconRet` (`data/battle_scripts_1.s` 3916, 3873), and the gap is three additive terms, each measured on its own row:

| term | what | scenes | rows | source row |
| --- | --- | --- | --- | --- |
| (c) | the status animation's controller rows before the print: the `status-animation` minimum is 2 short when the next instruction is the move-inflicted status print (print -2 -> 0) | ON only | +2 | print 369 vs 367 (OFF print is exact: 98 / 98) |
| (a) | the print's hold: 64 -> 65 for the PSN / TOX / BRN / PRZ message that is followed by `goto BattleScript_UpdateEffectStatusIconRet` | both | +1 | icon -3 -> -1 -> 0 (ON), icon ENG 191 vs ROM 192 (OFF) |
| (b) | `status-icon` -> the next used print | both | +1 | next print -4 -> 0 (ON), 209 vs 211 (OFF, after (a)) |

ON total +4, OFF total +2 (OFF has no animation rows). Sleep Powder (ON lab) has a different shape (ENG message 360 vs print row 361, icon ENG 447 vs ROM 449): not claimed here; land (a) for PSN / TOX / BRN / PRZ only and re-measure SLP after (c) / (b) with `gsp3-sleeppowder-player-on`.

**Same term in the other infliction scripts (controls, ON).** Will-O-Wisp (`gsp3-willowisp-player-on`): A1 321, ENG message 322 vs print 323, icon ENG 409 vs ROM 412, next 425 vs 429 = the same -1 / -3 / -4 shape. Thunder Wave / Stun Spore (PRZ, `b4m-thunderwave-player-on`, `b4m-stunspore-player-on`): A1 229, ENG message 230, icon ENG 344 vs ROM 347 = the same -3 icon. Sleep Powder: as above. OFF (`gsp3-toxic-player-off`, `gsp3-willowisp-player-off`): print exact, icon -1, next -2.

**Exact landing recipe (engine command, constant, file, lines).**

1. (c) `status-animation` (`battleResolutionPresentation.ts` 6864-6874, `minimumFrames: seGate + STATUS_ANIMATION_ADDED_ROWS[animation] + preMoveConfusionToUsedPrintRows(events, index)`): add `MOVE_INFLICTED_STATUS_ANIMATION_EXTRA_ROWS = 2` when the next receipt is the status print of a `BattleScript_MoveEffect{Toxic,Burn,Paralysis,Sleep}` script (the print's `launch`/source label, as `messageTimingFromSourceProvenance` 1400-1420 keys it). Do NOT change `STATUS_ANIMATION_ADDED_ROWS` (166-168: the pre-move / confusion / tick paths are exact at 71 / 39 / 97 / 100 and share it).
2. (a) hold: in `messageTimingFromSourceProvenance` (1400-1420), the move-inflicted branch (`MOVE_INFLICTED_STATUS_ANIMATION_TIMING` 1378 ON, `MOVE_INFLICTED_STATUS_SCENE_OFF_TIMING` 1374 OFF) adds 1 to `holdFrames` for PSN / TOX / BRN / PRZ only, i.e. when `instructions[programCounter + 2]` is `GOTO BattleScript_UpdateEffectStatusIconRet`. Not SLP (the sleep print is followed by the sleep icon script; hold exact).
3. (b) `status-icon` (6883-6891, `STATUS_ICON_TIMING` 3330 = 1 frame): the icon that follows a move-inflicted status print gets `minimumFrames: 2` (both scenes). Keep `wakeUpIconTiming` first; leave the tick's `END_TURN_STATUS_DAMAGE_LEAD_ROWS` (1370) untouched (the gsp3 poison / burn tick lead is carried: after the fix the tick print is exact and its SE 148 sits +1, which is the known tick term).
4. Guards that must stay exact: `gsp3-toxic-*-off`, `gsp3-willowisp-*-off`, `gsp3-sleeppowder-*-on`, `b4m-thunderwave-*-on`, `b4m-stunspore-*-on`, the sa125 / sag130 pre-move confusion rows (the `preMoveConfusionToUsedPrintRows` term, cfm1's lane), and `tests/` rows that pin `MOVE_INFLICTED_STATUS_*` (not edited here).

**Expected mass.** Labs (estimate, not landed): ON player 46 -> about 10 (the offset rows after the print move by +2 / +3 / +4; the tick SE +1 rows and the carried tick term remain), foe 44 -> about 10. T2: the Toxic windows (s165 d14 and its kin, -110 .. -150 each ON) are about -148 in total; the same term on Paralysis windows is about -92 more if the lab shape holds (inferred from `b4m-*` labs, not T2-probed). OFF about -6 total. The T2 ON next action at s165 d14: ENG status-icon 438 vs ROM `UpdateEffectStatusIconRet+0x2` 442 (-4), ENG message 455 vs `EffectConfuse+0x2` 458 (-3): the same terms.

### 2. (B) Rest -> Chesto berry cure chain +6 (LANDED by tnl1, commit b37a4d468; see the tnl1 section at the end)

**Labs (new, committed).** `tools/battle-lab/tnm1-rest-chesto-player-on.json` and `tools/battle-lab/tnm1-rest-chesto-opponent-on.json`: copies of `bdt1-rest-player-on` with `overrides.parties.<side>[0].item = 134` (Chesto Berry); Lv50 Rest x4 against a Lv12 Seismic Toss mon, trace `[A2, 18, A2, 1000, A2, 18, A2, 800]` (Rest on a damaged mon, Chesto cures the Rest sleep). labCompare `--scene on` (before): both labs mass 36 (one row 0 -> the berry segment).

**ROM rows against engine commands (player ON).**

| row | ROM | ENG | ENG - ROM | engine command |
| --- | --- | --- | --- | --- |
| `MoveEnd+0x0` / sprite-visibility end | 1416 | 1416 | 0 | `sprite-visibility` @1415 -> `status` @1416 (min 32) |
| `BerryCureSlpRet+0x0` (status receipt) / `+0x7` = A0 (animation starts) | 1419 / 1420 | `general-animation HELD_ITEM_EFFECT` @1448 (min 192) | | |
| SE 152 first / 228 / 102 (`+0x7`) | 1428 / 1524 / 1596 | 1434 / 1530 / 1602 | +6 | script frame 0 = command start + (min - 214) = 1426 |
| berry print (`BerryCureSlpRet+0xa`) | 1634 | 1640 | **+6** | `message` @1640 |
| `+0xf` (A1 1631 ... `updatestatusicon`) / `MoveEnd+0x6` | 1744 / 1747 | `status-icon` @1749 | | |
| next print (`EffectLevelDamage+0x9`) | 1756 | 1750 | **-6** | `message` @1750 (then SE 238 -6 ...) |

The berry run is short by +6 inside the segment and its tail is 12 short, so the tail turns +6 into -6: the chain +6 of T2 s319 d24 (ENG SE 152 694 vs ROM 688; message 900 vs ROM 893 / 894; status-icon 1015 vs 1010) and the -6 / -3 following windows (s5063 d1, s8612 d11).

**Cause and recipe (two coupled parts; land both or neither).**

- Part 1, the berry's start (+6 -> 0). A cure berry after a status receipt presents `status` (32) then `general-animation`, whose command min is `heldItem.frames - presented + HELD_ITEM_EFFECT_AFTER_STATUS_EXTRA_FRAMES` (7181-7192; `HELD_ITEM_EFFECT_AFTER_STATUS_EXTRA_FRAMES` 249, CONTINUE lead 9 at 233, `HELD_ITEM_EFFECT_COMMAND_FRAMES` 214). The SE / drawn animation epoch is `command start + min - 214` = status start + 10 regardless of how `status` is cut, because `presented` follows the status command. The ROM epoch is `MoveEnd+0x0` + 4 (A0 1420 = `BerryCureSlpRet+0x7`, `MoveEnd+0x0` 1416). So the status command is cut to 26 (set in the `set-battler-status-data` branch, 6839-6858, for a status receipt whose source label is `BattleScript_BerryCureSlpRet` / the Rest -> berry path; `sceneOnStatusFrames` 2294 returns null for it today and leaves `STATUS_TIMING` 32 at 3321) while the general-animation min stays at the value 32 gave (192): subtract a fixed `HELD_ITEM_EFFECT_AFTER_STATUS_NOMINAL_PRESENTED = 32` rather than the status command's own minimum in the 7183 `presented` line. Result: SE 152 / 228 / 102 exact and the berry print exact (ENG 1634 = ROM 1634). The ordinary Cheri-after-hit berry (hie2 / hie3: status 32, epoch exact) must keep 32: key the cut on the Rest path (the status receipt is produced from `MoveEnd`'s berry check, not from the hit), and guard with `hie1-cheri-on` (ISSUES #220 lab).
- Part 2, the berry print's tail (-6 -> 0 after part 1 it would be -12). ROM `waitmessage` -> `updatestatusicon` (+0xf) -> `MoveEnd+0x6` -> the next used print spends 12 more rows than ENG: +1 on the print's hold (the `message`'s `holdFrames`, `messageTimingFromSourceProvenance` 1400-1420 for the `BerryCure*Ret` print) and +11 between the `status-icon` (6883-6891, `STATUS_ICON_TIMING` 3330) and the next message (a berry-print icon min of 12 instead of 1). Part 2 alone makes the next action +6 (ENG 1750 + 12 against ROM 1756) and leaves the print +6; Part 1 alone makes the next action -12; the two together should make the print and the next action exact (the later hit SEs 238 / 214 / 131 / 13 follow the next action's offset). This is derived from the measured rows above, not landed: verify with the two labs after landing.
- Source rows: ROM `MoveEnd+0x0` 1416, `BerryCureSlpRet+0x7` 1420, `+0xa` 1633 / glyph 1634, `+0xf` 1744, `MoveEnd+0x6` 1747, `EffectLevelDamage+0x0` 1752 / glyph 1756 (player ON lab; the opponent lab shows the same offsets).

**OFF control (`tnm1-rest-chesto-*` with `--scene off`, `.integration/evidence/tnm1/chesto-off`).** Scene OFF has no animation rows: `status` 35 then `move-animation` 9 and the berry print is +5 off its ROM row; the same -12 tail follows. Not a T2 term (the OFF T2 windows have no Rest + Chesto), so land Part 2 in both scenes only if the OFF labs go to 0 with it; otherwise gate it ON.

**Expected mass.** ON: -90 for the chain (s319 d24 = 90, ON), plus about -24 for the next-action windows (s5063 d1, s8612 d11: -6 + -6 rows each of mass 12), about -114 in total. Chain only (Part 1 + Part 2 on one lab without the T2 next-action windows) about -72. Lab: 36 -> about 0 for both Rest + Chesto labs (estimate: every offset row in the table above moves by the same -6 / +6 / +6 amounts).

### 3. What not to chase

- The Toxic term as a Toxic-only constant (it is shared by Will-O-Wisp / Paralysis / Sleep: land it once as the move-inflicted status print rule), and a change to `STATUS_ANIMATION_ADDED_ROWS` or `END_TURN_STATUS_DAMAGE_LEAD_ROWS` (both are exact for the paths that use them).
- The ON - OFF source identity of the pre-move confusion +5 (cfm1) and the loss recall SE 15 (lrm1): other lanes, not touched here.
- The lab's `PresentHealTarget+0x12` print -10 (a hold shape in the HP leg, absorbed by the time the berry status starts at 1416 = ROM `MoveEnd+0x0`).
- Cutting the berry `status` command alone, with no tail (Part 1 without Part 2 turns the next action -6 into -12).

### 4. State and verification

No `src/` or `tests/` change; the code under test is c22d60e57 / HEAD parent (the engine is untouched); PROGRESS / ISSUES / ROADMAP / PAPERCUTS and the Factory acceptance ledgers untouched; `npm test` / typecheck / build not run (docs-only step). A live adapter is not whole-playable exactness: the recipes are measured on labs and T2 rows, not landed.

## ohm1 (2026-11-24): the AI voluntary-switch tray 101 / 102 tally, and the Scene OFF hit SE 12 / 13 / 14 mass re-ranked with probes (measurement only; tools + doc, no `src/` / `tests/` change)

Engine frozen at `c22d60e57`. Nothing under `src/` or `tests/` changed; PROGRESS / ISSUES / ROADMAP / PAPERCUTS untouched; `npm test` / typecheck / build were not run (the step brief forbids it). Tools committed: `tools/audio/ohm1TrayTally.py` (sound-gap proxy), `tools/integration/ohm1TrayRun.sh` + `ohm1TrayTable.py` + `ohm1TrayObs.py` (ROM `partyStatusDelayTimer` probe per frozen trace and the per-observation table), `tools/integration/ohm1HitWindows.py` (stepping hit-SE windows per `hse1mTable.py` class). Evidence (git-ignored): `.integration/evidence/ohm1/` (`obs.txt` = the observation table, `trays-*.json`, `table-off.txt`, `windows.txt`, `split.json`), `.integration/evidence/ohm1k/p/off/` (Bounce and seed-97 probes).

### 1. AI voluntary switch: tray -> "sent out" print, 101 or 102 frames

**Method.** `ait1TrayProbe.py --all` on the ROM (mGBA) reads `partyStatusDelayTimer` every frame from the AI's switch decision `d`: the timer first reads 1 at `d+1` (the 101 tray) or `d+2` (the 102 tray). Only independent real-play observations count: T2 ROM files in both scenes (`t2final-20261124`: 310, 2741, 3738, 5063, 5569, 6079), the nightly replay drives (10 seeds, Scene OFF), and the ait1 drive seeds; the ON duplicate of a seed whose OFF run is the same trace (ait1 2741-on) is not counted twice. The `ohm1TrayTally.py` gap proxy (engine SE 114 -> next SE 15 / cry gap minus the ROM gap; 0 = 101, -1 = 102) matched the direct probe in every case checked.

**Count (voluntary trays, the AI switching with a live mon): 20 observations, 101 in 14 (70%), 102 in 6 (30%).**

| source | n | 101 | 102 | which 102 |
|---|---|---|---|---|
| T2 ROM (310 and 2741, ON and OFF) | 4 | 4 | 0 | |
| nightly replay (OFF) | 11 | 7 (161, 1692, 311, 4671, 5493, 8149, 8461#13) | 4 | 6556 d2825, 7189 d896, 8276 d6037, 8461#6 d4332 |
| ait1 drive | 5 | 3 (15-on, 28-on, 99-off) | 2 | 26-on d15926, 61-off d6146 |
| **total** | **20** | **14** | **6** | |
| per scene | OFF 15 / ON 5 | OFF 10 / ON 4 | OFF 5 / ON 1 | |

(ait1's own notes list 26-off 102, 15-off 101, 28-off 101 too: 23 in total, 16 / 7; those three were not re-measured here.)

**Does anything predict 102? One thing does: the player also switched that turn.** The AI tray is then reached after the player's send-in (the tray sits 213 .. 238 frames after the decision instead of 79 .. 121 on a move turn). That gives 102 in 4 of 5 (6556, 7189, 8276, 8461#6 = 102; 4671, offset 262 = 101). Move turns: 101 in 13 of 15; the two 102 exceptions are 26-on (offset 121) and 61-off (offset 83). Scene, species (334 and 312 each appear under both values), turn index and trace position do not predict. Party size was not tabulated.

**Correction to ait1.** Faint-replacement trays also stall (ait1: "never stall"): 101 in 26, 102 in 5 (8461#18, T2 OFF 3738 k38, 5063 k47, 5569 k18, 6079 k3). The OFF sample is biased toward the -1 gap and T2 ON shows none, so this is a second, unexplained population; it is not part of the 20 above.

**Recommendation: keep 101 as the default.** 70% / 30% over 20 observations, and the 102 is a VBlank-phase lag frame with no source rule (the timer script is identical on both sides of the split). The only candidate predictor, "AI voluntary switch in a turn where the player also switched -> 102", fits 4 of 5 but the n is small and it would only move the replay seeds (T2 has no such trays), so it is optional: land it as a one-line rule only if the replay-seed rows become a target. Do not add a 102 for faint replacements on this data.

### 2. Scene OFF hit SE 12 / 13 / 14 on the final engine

`hse1mSplit.py` / `hse1mTable.py` re-run on the c22d60e57 attribution (the T2 final set): the owned OFF mass is **254** (69 stepping windows, 228 clean) and reproduces the earlier table. Classes by mass:

| class | windows | mass | note |
|---|---|---|---|
| plain (previous action's `MoveEnd`, end-turn, item / status rows) | 198 | 134 | steps -13 .. +7; top: s97 si27 +7 (21), s7682 si215 -13 (16), s6079 si1 -4 (12), s7295 si1 -1 (10) |
| two-turn / semi-invulnerable second turn | 11 | 36 | s2230 si11 +6 (24), si3 +6 (6), s3738 si95 -3, s830 si21 +3 |
| Focus Punch | 12 | 33 | +-2 / -3 steps, not probed |
| after a missed / failed action | 26 | 16 | one -12 (s7682 si57) |
| Struggle after `NoMovesLeft` | 68 | 16 | one -9 (s7682 si207) |
| no used-print chain / infatuation / confusion / wake-up | | 19 | |

**Probe A: Bounce second turn (s2230 d1 / d5, +6 and +6 over 4 rows; mass 30).** ROM (d5, frames from the commit): end-turn heal `ItemHealHP_End2+0x5` 580 (second pass 585 .. 588) -> `EffectSemiInvulnerable` 594 -> `SecondTurnSemiInvulnerable` 595 -> `SemiInvulnerableTryHit` 602 -> `HitFromAtkString` 605 -> **print row 606** -> SE 13 at 668. Engine: `turn-end` 581 -> `move-animation` (the second-turn lead hold, min 9) 603 -> `message` **612** -> SE 13 at 674. So the print is +6 and the SE carries it. The hold itself is right: ROM `EffectSemiInvulnerable` -> print is u = 11 on Dig / Fly (stm1 6-d1: 870 -> 881; ttf1 165-d11: 162 -> 173) and 12 on this Bounce row (594 -> 606), and the engine's hold is 8 (Dig) / 9 (Bounce), hold = u - 3 either way. The excess is in the chain before the hold: engine `turn-end` -> second-turn print is 31 rows here and also 31 on the Dig second turns that are exact (s3738 si79 / 87: `turn-end` 17192 -> `message` 17223), but those follow a failed move / `MoveEnd`, while this one follows an item heal (`hp` + `turn-end` after `ItemHealHP_End2`) and the ROM reaches the print in 26. Confound: both Bounce rows are a charger that woke up on its first turn (`MoveUsedWokeUp` detour, E = 79; `chargeTurnOpenerExecution` / `chargeTurnSoundLead` bail out for it) in the same seed, so "after an end-turn item heal" and "first turn was a wake-up" cannot be told apart on this data. Solar Beam after the same `hp` + `turn-end` (s310 si21) is exact, so the item heal alone is not enough.

*Recipe (not landed).* In `src/engine/battleResolutionPresentation.ts` the lead is `twoTurnSecondPrintLead` (~2633, applied ~6434; `TWO_TURN_SECOND_PRINT_PRESS_ROWS` 6, `exec` = the print's kernel instruction execution): leave it alone, it matches u on every measured row. The 5 .. 6 rows to remove sit between the `turn-end` command and the hold's `move-animation` (22 here; the Dig rows are 22 / 23 and exact). Gate: semi-invulnerable second turn (moves 19, 91, 291, 340), previous commands `hp` -> `turn-end` from an end-of-turn item heal. Before landing, a lab separating the two causes is needed (Fly / Dig with Leftovers after an ordinary first turn, and Bounce after a wake-up without an item), both scenes: if the Leftovers lab is exact, the cause is the wake-up path and the fix belongs next to `chargeTurnOpenerExecution`'s bail-out. Expected gain: OFF -30 (s2230 d1 + d5 = 6 + 24), ON +13 on the same Bounce rows if the rule carries. Other two-turn windows (-3 / +3) are single rows, leave them.

**Probe B: plain, `hp` -> used print (the largest plain window, s97 d13, +7, mass 21).** ROM: a held-item heal at `MoveEnd` (`ItemHealHP_Ret`, its own print) after the foe's hit (`MoveEnd+0x0` 142 -> `ItemHealHP_Ret` 146 -> print ex2 181 -> hp row 301 -> `MoveEnd+0x6` 302) -> `EffectBurnHit` 307 -> **print 313** -> SE 13 at 378. Engine: heal animation (`move-animation` min 45 from 144) -> heal `message` 189 (+8 against the ROM's 181) -> `hp` 302 (exact) -> `message` **321** (+8 against 313) -> SE 13 at 385 (+7). The heal print's hold is 7 rows short, which absorbs the animation's excess, and then the engine's `hp` -> next used print is 19 rows against the ROM's 12. s1914 si5 (+2, mass 6, `message` `hp` `message*`) and s2 si5 (+5, mass 5) have the same engine shape and are probed by shape only. The spread +2 / +5 / +7 says it is not a constant: a candidate is the heal size / HP-bar scroll (2 HP here), not checked. *Next probe, not landed:* s2 d2 (si5) and s1914 d2 (si5; si = 2d + 1 on these traces), tabulate the `hp` delta and the `hp` -> `message` gap against the ROM `MoveEnd+0x6` -> print gap; if the gap tracks the bar, the engine's trailing hold after a heal `hp` command is the term. Mass at stake: 32 (three windows). The other large plain windows (s7682 si215 -13 after a switch-in, s6079 si1 -4, s7295 si1 -1) are not probed here.

### 3. What not to chase

- A 102 default or a faint-replacement rule for the tray on this data (section 1).
- A Bounce-only rule before the separating lab: the same chain on Dig / Fly with an item heal is unmeasured.
- Focus Punch (33) and the 68 Struggle windows (16, one -9) are single-seed tails; the plain class is 134 spread over 16 seeds with no dominant window beyond the +7 above.

### 4. State

c22d60e57 untouched. Measurement only. The step brief's "keep PROGRESS.md current" and "npm test / build green" were overridden by its own "do not edit PROGRESS.md / never run npm test, typecheck, build".
## ssm1 (2026-11-24) — LANDED by ssl1: Supersonic (48) rows named and a verified recipe; Psych Up (244) second mover named, recipe measured but held

**Section 2 (Psych Up second-mover chain + 244 S-lead / trail) LANDED by fpl1 (`51a5d3d23`); the Supersonic recipe (section 1) is ssl1's and is not landed here.**

Integration lane, Scene ON, measurement only (docs / labs / tools). Engine frozen at c22d60e57 (HEAD parent 89cc84e32). No `src/` or `tests/` change; every engine edit below was a scratch edit, run, and reverted (the two patches are kept in `tools/integration/ssm1/`). New tool: `tools/integration/ssm1Probe.py` (per-frame ROM battle-animation-script trace: `sBattleAnimScriptPtr`, `sAnimFramesToWait`, `gAnimScriptActive`, visual / sound task counts, exec flags, sprite callbacks, task funcs; `python3 tools/run-mgba-probe.py OUT.json -- python3 tools/integration/ssm1Probe.py OUT.json LAB.json [--profile on|off]`). Helpers: `tools/integration/ssm1/{try.sh,t2.sh,all.sh,rows.py}` (engine-only lab re-run on cached ROM files, per-seed / all-seed T2 rescore on the current `src`, per-window matched-row deltas). Evidence (git-ignored): `.integration/evidence/ssm1/`.

### 1. Supersonic (ttf1 item 2): every row named; recipe verified (two constants)

**ROM per frame** (lab `ttf1-supersonic-opponent-magneton-player-mantine-on`, `ss1.json`; the player lab is identical shifted by its own phase). `Move_SUPERSONIC` (`data/battle_anim_scripts.s:623`): `loadspritegfx`, `monbg ANIM_ATK_PARTNER`, `splitbgprio_foes`, `setalpha 12, 8`, `createvisualtask AnimTask_ShakeMon2`, six x (`playsewithpan SE_M_SUPERSONIC`, `createsprite gSupersonicRingSpriteTemplate` duration 30, `delay 2`), `waitforvisualfinish`, `clearmonbg`, `blendoff`, `end`.

| ROM row | What | Rows |
| --- | --- | --- |
| 70 | used print released (`EffectConfuse+0x2` ex0) | |
| 71 .. 76 | `EffectConfuse+0x3 .. +0x2d` (the script rows between the print and `attackanimation`) | 7 (the body lead; the engine's counter lead is 6 + 1) |
| 77 | `+0x2e` ex2: the animation launches | |
| 77 -> 79 | `Move_SUPERSONIC+0x0` runs on 79, `gAnimScriptActive` (A) = 1 | **2** (launch gap) |
| 79 .. 86 | `+0x0`, `+0x3` (`loadspritegfx`), `+0x5` (`monbg`; `Task_UpdateMonBg` from 83); first ring + `AnimTask_ShakeMon2_Step` created on 86, SE 184 first on 86 | 7 |
| 86, 90, 94, 98, 102, 106 | the six rings (SE 184 every 4 rows: `delay 2` + the `playsewithpan` / `createsprite` rows) | |
| 110 | last `delay` done; `Move_SUPERSONIC+0x39` = `waitforvisualfinish` (visual tasks 6 rings) | |
| 116 .. 136 | the rings die every 4 rows (`DestroyAnimSprite` 116 / 120 / ... / 136): each ring lives 30 rows from its creation, so the last dies at 106 + 30 = 136 | 30 |
| 137 | visual task count 0: `waitforvisualfinish` releases | 1 |
| 138 | `+0x3d`: `clearmonbg` creates `Task_ClearMonBg` (gone on 141) | 1 |
| 138 -> 141 | `Task_ClearMonBg` / `blendoff`; the script reaches `end` (`Cmd_end`) | 3 |
| 141 -> 150 | `Cmd_end` (`battle_anim.c:476`): tasks done, then `IsSEPlaying` until the last ring's SE 184 (106) ends: 106 + 44 = 150, A = 0 | **9** |
| 150 -> 155 | exec cleared 151, `MoveEffectConfusion` reached `+0x0` on 154 (`EffectConfuse+0x2f / +0x35` on 152 / 153), `+0x7` ex1 (the confusion status animation) on 155, A = 1; SE 176 first on 158 | **5** |

So the whole presented command is 70 -> 155 = **85 rows** = 7 (print release -> exec) + 2 (launch gap) + 71 (A high 79 -> 150: 7 + 20 (the six ring SEs) + 30 (the last ring's life) + 1 + 1 + 3 + 9) + 5. The engine's c-lead command is the kernel lead 6 (+3: ROM L = A0 - R - 3, A0 = 79) + the SE-derived body window 48 (ends on ROM 127, 21 rows after the last SE) + the **28-row tail**, and those 28 rows are, from the ROM: **9** (the last ring's remaining flight, 127 -> 136) + **1** (136 -> 137, visual task count 0, `waitforvisualfinish` releases) + **1** (`clearmonbg`, 138) + **3** (`Task_ClearMonBg` -> `end`, 138 -> 141) + **9** (`Cmd_end`'s `IsSEPlaying`, 141 -> 150) + **5** (A = 0 -> the status animation's exec, 150 -> 155). None of them is the confusion animation's own lead: the confusion head starts on 155 (`Status_Confusion+0x3`, A = 1, `Task_DoStatusAnimation`) and its first SE is 3 rows later (158; ttf1's 4-row "launch gap" is that 155 -> 158). ttf1's "44 vs 31 after the last ring" is the same count: ROM last SE 106 -> A = 0 150 = 44 (the 44-row SE 184 song, `src/data/gen/se-song-rows.json`); the old engine command ended 31 rows after it.

**Engine shape and cause.** HEAD's Supersonic is a plain generic move body: `70 -> 144` = lead 0 + 74 (body SE clock 7 after the print; the window ends 11 rows before the ROM's 155; first SE -2 and every confusion SE -11, the head prints -13). The c-lead class (`BODY_LEAD_RULE` "c-lead": `C_LEAD_WINDOW_ADJUST`, `battleResolutionPresentation.ts:2498`, with `C_LEAD_SOUND_CLOCK_LEADS` 2500 and `lse2BodySoundAgeShift` 2506) already presents the kernel counter lead in front (here 6) and takes the rows after the body from a per-id adjust. cfs1 (ttf1's note, `battleResolutionPresentation.ts:2496`) tried 48 with the generic constants (adjust 2, clock lead 7) and saw s5569 d12 15 rows worse; the derived pair is different.

**Recipe (two constants, nothing else; patch `tools/integration/ssm1/supersonic-c-lead.patch`).**

```
battleResolutionPresentation.ts:2498  C_LEAD_WINDOW_ADJUST:         ... [86, 0], [78, 0], [79, 0], [48, 28]
battleResolutionPresentation.ts:2500  C_LEAD_SOUND_CLOCK_LEADS:     new Map([[109, 6], [48, 4]])
```

Derivation: the status command must start on ROM 155 = 85 rows after the print release = 7 + 2 + `animScriptSeStopRow(ops of 48)` 71 (`src/engine/animEndSeWait.ts`, A high 79 -> 150, `.integration/evidence/ssm1/stop.ts`) + 5, i.e. the window the ROM spends from the last ring SE's song end; the status command's start moves 1:1 with the adjust constant (scratch runs e1 / e2 / e3) and 28 is the value that lands it on 155 (lab table below). The sound clock lead 4 puts the six SE 184 on 86 .. 106 (the generic 7 gives 3 rows late; the clock shift is `bodyLead` 6 - 4 = +2 on the 7 clock). Dependency: the adjust applies when the next command is the status animation. Supersonic's body only plays on a hit and a hit is always followed by the Confusion status animation, except when the target cannot be confused (Own Tempo, Safeguard, already confused, a substitute): those windows skip the animation, the 28 is untested there and the next command would sit 28 rows late. The two labs hit and confuse; whether any of the 25 T2 seeds has such a Supersonic window was not searched (the all-seed rescore shows no seed other than s5569 moving): add a `next command is a status-animation` guard if one turns up.

**Verified (scratch, reverted).**

| Check | Before | After |
| --- | --- | --- |
| lab `ttf1-supersonic-opponent-magneton-player-mantine-on` (`try.sh`, `labCompare.sh --scene on`) | mass 144 (SE 184 -2 x6, SE 176 -11 x6, prints -13) | **0** (18 / 18 SEs exact; the print mass 5 = first glyph ROM 5 / ENG 4 and the missing SE 139 / 12 hit rows of the lab's hit part, unchanged) |
| lab `ttf1-supersonic-player-magneton-opponent-mantine-on` | 155 | **2** |
| T2 ON s5569 (`t2.sh`) | 242 | **94** |
| T2 ON, 25 seeds (`all.sh`, `soundScoreboard.py`) | 6,186 | **6,038 (-148)**, 0 missing / 0 extra, no other seed moved |

The residual prints (-2, the lab's "ROM 5 / ENG 4" and the s5569 print rows) are tnm1's term (c): +2 rows on the status animation before a move-inflicted status print. Land them together; they are independent of this recipe (disjoint constants: `STATUS_ANIMATION_ADDED_ROWS`, `battleResolutionPresentation.ts:166` vs the Supersonic entries). Expected mass after landing: s5569 d12 94 left (the print rows and the s5569 non-Supersonic windows), about -148 on T2 ON; Scene OFF unaffected (the c-lead table is Scene ON only).

### 2. Psych Up (244) as a second mover (T2 s7295 d4): the -4 named; recipe measured, held

After cfa1 the confusion offset is gone: ROM 207 = ENG 207 (the self-hit print). HEAD's remaining s7295 d4 offsets (`rows.py`, `probe.sh 7295 on 4`, engine - ROM): SE 176 -1 x6, **SE 13 +5**, SE 200 +1 x10, SE 189 +1. With the cfa1 candidate (244 in `LEAD4_S_LEAD_MOVE_IDS` `battleResolutionPresentation.ts:2459` + `[244, -1]` in `LIVE_MOVE_SCRIPT_TAIL_TRAIL_ROWS` `battleResolutionPresentationRender.ts:1573`) SE 200 / 189 go to **-4** (+1 - 5: `bodyLead` 2, the S-lead clock shifts the SEs by `bodyLead - 7` = -5), s7295 mass 228 -> 261. The -4 is not the Psych Up body (the labs `cfa1-conf-psychup-s{1,2,3}-on`, `ztl1-psychup-player-on`, `prep16-hist-psychup-player-after-swordsdance` show the same `bodyLead` 2 exact with the S-lead: 0 / 23 / 23, 14, 30 unchanged from HEAD) but the **self-hit chain before it**, `BattleScript_DoSelfConfusionDmg` (`data/battle_scripts_1.s:3801`). ROM vs engine, one row each:

| Step | ROM row | ENG row | Delta |
| --- | --- | --- | --- |
| self-hit print (`+0x7` ex2) / `message` | 207 | 207 | 0 |
| print released (`+0x7` ex0) = glyphs 32 rows | 239 | 239 | 0 |
| `waitmessage` 64 + `effectivenesssound` (SE 13) | SE 13 **304** | `hit-animation` command **302**, SE 13 at command + 7 (the controller lag) = **309** | cmd -2 / -3 (ROM `hitanimation` exec 305 = 3 rows after the 302), SE **+5** |
| hit blink `+0xd` ex2 (305) -> ex0 | 305 -> 338 = 33 | min 35: 302 -> 337 | hp command **-1** |
| `healthbarupdate` -> `datahpupdate` (`+0x19` ex2 341 -> ex0 412) | 341 -> 412 = 71 (74 from the print's release) | 72 | hp end **-3** (409 vs 412) |
| `MoveEnd+0x0` 417, `EffectPsychUp+0x0` 424 | print glyphs 426 | transition rows 13 + 1: glyphs 423 | **-3** (the 14 rows after the bar end are exact: ROM 412 -> 426 = ENG 409 -> 423) |
| `EffectPsychUp+0x2` ex0 (print end) | 448 | 444 | -4 (print 22 rows vs 21: -1 on top) |
| first SE 200 / 189 (HEAD, no S-lead) | 460 / 595 | 461 / 596 | +1 (the S-lead -5 -> -4) |

So the -4 of the S-lead variant = **-3 from the self-hit chain** (hit command start 3 early: the Scene ON self-hit has no `effectivenesssound` / `hitanimation` / `waitstate` rows after `waitmessage`; hit blink 35 vs 33 and bar 72 vs 74 are +2 / -2 against it) **-1** (the used print's 22 rows vs the engine's 21, the same -1 as the confusion head's SE 176 -1 in this window).

**Chain recipe (scratch, `tools/integration/ssm1/psychup-selfhit-slead.patch`, together with the S-lead + trail above):**

1. `battleHitSounds.ts:155`: the hit SE of a self-hit `hit-animation` (previous command = the `STRINGID_ITHURTCONFUSION` message, Scene ON) is 2 rows after its command start, not the controller lag 7 (the etp2 weather-loop rule's relative: the command starts 3 rows before the ROM's `hitanimation`, the SE is one row before it): SE 13 309 -> **304 = ROM**.
2. `battleResolutionPresentation.ts` hit-animation push (~6741, `HIT_ANIMATION_TIMING` 1429): `minimumFrames` 36 for the Scene ON self-hit (35 + 1): the hp command starts on **338 = ROM**.
3. `battleResolutionPresentation.ts` hp tail post-pass (3232-3262, `tailFrames`): +2 rows after a self-hit's bar: bar end 410 -> **412 = ROM**; the Psych Up print then starts on **426 = ROM** and SE 200 / 189 land on -1 (the print's 22 vs 21 and the SE 176 -1 of the same window: the confusion head phase).

After 1 + 2 + 3 + S-lead + trail, s7295 d4: SE 13 0, SE 200 / 189 -1, the d4 rows are all -1 (SE 176 x6, SE 200 x10, SE 189), s7295 total 228 -> **223**.

**Why it is held (T2 ON total).** `all.sh` over the 25 ON seeds: HEAD + Supersonic 6,038; + chain (1 + 2 + 3) only **6,231**; + chain + S-lead + trail **6,198** (against 6,186 at HEAD without Supersonic: **+12**). Seeds that move (mass, HEAD -> candidate): s7295 228 -> 223, s6 139 -> 134, s165 515 -> 513, s8108 542 -> 523, s2 215 -> 215, **s499 317 -> 353 (+36)**. s499 is the only loser, and for the reason that makes the chain right: s499 d13 / d14 (Low Kick / hurt itself in confusion) have the self-hit print **+3 late** (ENG 382 vs ROM 379: the confusion head's status command starts ROM 275 -> ENG 277, its hold +1, its 105 vs 104 +1) and the hit command exact only because the missing 3 rows cancel it: SE 13 +1 -> +2, the held-item SE 148 0 -> +3 x6 (d13) and +2 -> +5 x6 (d14), SE 90 -1 -> +2. s499 d7 / d16 improve (SE 13 +8 -> +3, +7 -> +2). The pre-print offset is the confusion head's phase (SE 176: s499 +1 / +2 / +4 over d6 .. d16, s7295 -1), not a constant; it belongs to the confusion-head term, not to Psych Up.

**Expected mass and order.** Psych Up second mover in T2 = 11 rows / mass 11 (s7295 d4, SE 200 + 189) plus the SE 13 +5 row: landing the chain + S-lead + trail alone cannot make T2 better than about -5 (s7295) while s499 +36 stays; the T2 value is carried by the confusion head's start phase (SE 176, 6 rows x 14 windows on s499 alone) which has no rule yet. Order: (1) a confusion-head phase rule (the status command's start versus the preceding "is confused!" print hold: s499 d13 +2, s7295 d4 -1, ROM exec `MoveUsedIsConfused+0xc`), (2) then the chain recipe (this section, 3 edits, -3 / +5 rows), (3) then 244 S-lead + trail. Guards: first-mover Psych Up (labs `ztl1-psychup-player-on`, `prep16-hist-psychup-player-after-swordsdance`) and cfa1 labs stay at 14 / 30 / 0 / 23 / 23 with the S-lead (measured with the scratch applied: the chain code only touches a hit-animation after the `STRINGID_ITHURTCONFUSION` message, so the labs without a self-hit are untouched).

### 3. What not to chase

- Supersonic with the generic c-lead constants (adjust 2, clock lead 7: cfs1's try): the pair is 28 / 4.
- A Psych Up S-lead without the self-hit chain (T2 +33 on s7295, cfa1's reading) and the chain without a confusion-head phase rule (s499 +36).
- The ttf1 "unexplained rows after the last ring": they are the ring life (30), `waitforvisualfinish` 1, `clearmonbg` 1 + 3, and `Cmd_end`'s SE wait 9 (the 44-row SE 184 song), nothing in `TranslateAnimSpriteToTargetMonLocation`.

### 4. State and verification

No `src/` or `tests/` change (`git diff --stat HEAD -- src tests` empty after every scratch run: the scratch edits were reverted with `git checkout -- <files>`); PROGRESS / ISSUES / ROADMAP / PAPERCUTS / ANIMATION_PROGRESS / ANIMATION_COVERAGE and the supervisor / program ledgers untouched; `npm test` / typecheck / build not run (docs / labs / tools step, ANIMATION_VERIFICATION.md: diff and ledger checks). Code under test: engine c22d60e57 (last `src` commit, HEAD parent 89cc84e32; the scratch runs were that tree plus the two patches). A live adapter is not whole-playable arbitrary-history exactness: the numbers are Scene ON labs and T2 rows, not landed.

## ihm1: Shell Bell hp -> heal -> next print (Scene OFF) and the Bounce post-miss +6

**LANDED by ihl1** (commit `7bd12062e`; edit A the hit hp floor / edit B the CONTINUE lead 5 after an effectiveness message; Scene OFF).

Measurement only. Labs `tools/battle-lab/ihm1-sbell-{hp,nve}-off.json`, the ROM / engine row merge `tools/integration/ihm1LabRows.py RUNDIR LAB.SCENE [LO:HI]`, and rescore helpers `tools/integration/ihm1/{all.sh,perseed.sh,rows.py}`. The exact scratch diff of the recipe is `docs/ihm1-landing.patch` (apply with `git apply -p2` from `workspace/`, or by hand: two edits in `src/engine/battleResolutionPresentation.ts`).

### 1. MoveEnd held-item heal: what the +2 / +5 / +7 spread depends on

It does not depend on heal size, bar length of the heal, or the item's own rows: the heal message -> next print chain is exact in every window (heal size and hpb3 `CalcNewBarValue` rows were checked). The spread is two terms ahead of the held-item print:

| window | term | size |
|---|---|---|
| s97 d13 (+7) | The hit's `hp` command keeps `HP_TIMING = {minimumFrames: 28}` (28-row floor) while the ROM's bar is 21 rows, so hp -> `MoveEnd+0x0` is 28 - 21 = 7 rows long. The Scene OFF item-heal chain (hp, 2 sprite-visibility, `move-animation`) has no floor in the ROM. | +7 |
| s2 d2 (+5), lab nve (+5/+6) | `HELD_ITEM_EFFECT_CONTINUE_LEAD_FRAMES = 9` is fitted on hp-preceded chains. After a hit-effectiveness message (`sourceLabel === "BattleScript_HitFromAtkAnimation"`) the ROM's gap to `MoveEnd+0x0` is 2 rows, not 7, so the lead is 4. | +5 |
| s1914 d2 (+2 / +4) | Same lead term (+5) plus a different message -> `MoveEnd` term of -3/-4 (ENG message command is 88 rows, ROM 92) that is not part of this recipe. | +2 net |

Exception already exact: Shell Bell after a KO / "fainted!" message (s2 res6 / res12); edit B must be restricted to `HitFromAtkAnimation` messages or s2 regresses (13 -> 38).
The item is Shell Bell in all three windows; Leftovers (hie1 lab) and Sitrus were not separated here, the Leftovers lab is exact.

### 2. Landing recipe (item 1) -- LANDED by ttb1 (bd1d24b5c; Solar Beam only, see the ttb1 section)

File `src/engine/battleResolutionPresentation.ts` (line numbers at c22d60e57):

- Edit A, `hpItemAnimationRows` (~l.3010): accept `animation.payload.kind === "message"` as well as `"animation"`; in `applyHpHitTails` (~l.3254) add `offItemHeal` (`leads.sceneOff && leads.itemAnimationRows !== null`, next three commands sprite-visibility, sprite-visibility, `move-animation`) and set the hit `hp` timing to `{minimumFrames: 0}` instead of `HP_TIMING`'s 28, then `continue`. Source rows: `HitFromAtkAnimation+0x8/+0xa/+0xf`, `MoveEnd+0x0/+0x6`, `ItemHealHP_Ret+0x0/+0x7/+0xa/+0x18/+0x1a`, `Pausex20`.
- Edit B, `heldItemEffectOffHoldFrames` (~l.2170): when `lead === HELD_ITEM_EFFECT_CONTINUE_LEAD_FRAMES (9)` and the previous non-MoveEnd event is a message whose `sourceLabel` is `BattleScript_HitFromAtkAnimation`, subtract 5 (lead 4). The scratch used `SCRATCH_AFTER_MESSAGE` from an env var; make it a named constant (`HELD_ITEM_AFTER_HIT_MESSAGE_LEAD_DELTA = 5`).

Measured with the scratch edits on the current src:

| scope | base | A | A + B |
|---|---|---|---|
| seeds 97 / 2 / 1914 / 2230 (T2 OFF mass) | 113 | 92 (s97 33 -> 12) | 90 (s2 13 -> 8, s1914 19 -> 22, s2230 unchanged 48) |
| all 24 Scene OFF seeds, `ihm1/all.sh`, TOTAL mass | 597 | | 574 (-23, no other seed moved) |

Labs: ihm1 hp lab stays exact; ihm1 nve lab +6 -> +1 (the +1 is the message's own first-glyph offset). Expected landing: T2 OFF 597 -> 574. Not covered: s1914's extra message -> `MoveEnd` -3/-4 (message command 88 rows vs ROM 92); landing B without it makes s1914 +3 worse, so land B with the s1914 term or accept it. One Scene ON check was not run (the `itemAnimation` branch for Scene ON is unchanged by A because `offItemHeal` requires `sceneOff`).

### 3. Bounce post-miss +6 (s2230 d5)

Run Scene OFF (lc6): `chg1-bounce-foe-off`, `chg1-fly-foe-off`, `chg1-dig-foe-off`, `wkl1m-wakeup-foe-off`, `hie1-leftovers-off`: all SE and prints exact (mass 0). So neither a charge turn alone, nor a wake-up alone, nor a Leftovers heal alone carries the +6; the term needs the combination (end-turn item heal -> next turn's Bounce opener). The separating lab (Fly/Dig user holding Leftovers, damaged beforehand, second turn Bounce / charge) was not built in the time cap: it needs a damaged holder, and the existing labs' Seismic Toss misses against the semi-invulnerable user, so no heal fires. Next worker: a lab where the opponent Bounce user takes damage on a non-charge turn 1 (a normal move first), then Leftovers heal, then Bounce; compare ROM `ItemHealHP_End2+0x5` -> print 26 rows against ENG `turn-end` -> `message` 31 rows (ohm1 reference: s2230 d5 580/606 vs 581/612). Until then the +6 is attributed to the item-heal predecessor chain (ENG 31 vs ROM 26 rows), not to the wake-up (ohm1's Dig second turns after a failed move / MoveEnd are exact at 31).

### 4. State

No `src/` or `tests/` change in the commit (scratch edits reverted with `git checkout`). PROGRESS / ISSUES / ROADMAP / PAPERCUTS not edited and npm test / typecheck / build not run, as the step's prohibitions say (they override the brief's closing "tests green, PROGRESS updated" line).
## lpm1 (2026-11-24): Luster Purge / Signal Beam hp start, Thunderbolt SE -1, Scary Face stat SE (items 1 and 2 **LANDED by mhl1**, item 3 has no rule)

Scene ON, measurement only (docs / labs / tools). Base: HEAD 413954b05 (tree acc83dc92), engine frozen at c22d60e57. Every number below was measured in a scratch copy of that tree with the edits applied (`.integration/scratch/lpm1tree`, git-ignored; evidence `.integration/evidence/lpm1/`, `.integration/evidence/ssm1/all-lpm1base` / `all-lpm1fix`). The two landings (items 1 and 2) are captured as one unified diff, `tools/integration/lpm1/lpm1-landing.patch` (`git apply --check` passes on this tree); item 3 has no rule. Labs: the existing `hsw1-lusterpurge-pfirst-on`, `hsw1-signalbeam-pfirst-on`, `aud262-lusterpurge-{player,opponent}-on`, `mechanic-luster-purge-*`, `mechanic-signal-beam-*`, `aud242b-thunderbolt-player-on`, `mechanic-thunderbolt-*`, `aud242k-scaryface-player-on`, `mechanic-scary-face-*` (no new lab json was needed). ROM rows: `tools/integration/ssm1Probe.py` (per-frame script trace) and `tools/integration/t2k4/probe.sh` windows.

### 1. Luster Purge (295) / Signal Beam (324): hp start -1 -> LSE4_WINDOW_SHORT_ROWS

- ROM: Signal Beam body A = rows 66..211 (145 rows), hit SE 213, healthbarupdate hp row 249. Luster Purge A = 67..399 (332 rows), hit SE 401.
- Engine (before): hit SE 212 / 400, hp 248: the shape-A window (lead 5, gap 4, tail `6 - pre - post`) is one row short of A + 1 for these two bodies, the same shortfall `LSE4_WINDOW_SHORT_ROWS` already carries for 71 (2) and 13 (1).
- **Landing recipe (1 edit):** `src/engine/battleResolutionPresentation.ts:2490`: `new Map([[71, 2], [13, 1]])` -> `new Map([[71, 2], [13, 1], [295, 1], [324, 1]])`; update the comment at ~2478 ("keep -1") to say they now carry 1 short row. The mechanism is the existing one: `liveMoveHitTailRows` adds `windowShort` to the tail (`battleResolutionPresentationRender.ts:1687-1702`) and `cmdEndSeWaitRuleApplies` (`:1604`) already excludes ids in the map.
- Result: hit SE 213 / 401 and hp 249 on the ROM row in the Luster Purge / Signal Beam labs, both seats.
- Pin that moves: `tests/apx221PresentationGateApproximate.test.ts:33` (Signal Beam 324 window 156 -> 157); check the Luster Purge pins around `tests/aud262MoveAnimSounds.test.ts` and any hsw1 window pin for 295 (window +1).

### 2. Thunderbolt (85): SE 215 and both SE 119 -1 -> a wall-clock lag, not a script row

- ROM (labs `aud242b-thunderbolt-player-on`, `mechanic-thunderbolt-*`): the third SE 118 at row 112, blend #1 123, blend #2 136, `delay 20` at 149, then `+0x143` at 171 and `+0x149` / SE 215 at 172. The engine had SE 215 at 171. SE 119 ROM 239 / 258 (player lab), 252 / 271 and 256 / 275 (mechanic labs), each -1 in the engine. The span of the ROM script from SE 118 #3 to SE 215 is 11 + 13 + 13 + 23 = 60 rows against 59 in the engine.
- Why pmc1 found no script row: there is none. The 9-sprite `createsprite gThunderboltOrbSpriteTemplate` burst overruns one VBlank on hardware (same class as METALLIC_SHINE_LOAD_LAG / the Scary Face lags in the extractor's wall-clock `lags` list), so every later row of the sound table is one wall-clock frame late.
- **Landing recipe (extractor + regenerated JSON):** `tools/extract/extract-anim-sound-timing.ts` ~line 1664, in the `if (isCreation(op))` block after the MetallicShine lag line:
  `if (op === "createsprite" && args[0] === "gThunderboltOrbSpriteTemplate" && frame !== null) lags.push({ after: frame - 0.5, frames: 1 });`
  then regenerate `src/data/gen/anim-sound-timing.json` (3 Thunderbolt SE ops shift +1: SE 215 and the two SE 119; nothing else in the file changes).
- Result: Thunderbolt labs exact on SE 215 / 119 (window already exact).

### 3. Scary Face SE 245 / the stats-change command: no rule

- Scary Face's own SE 245 is already exact in the three labs (`aud242k-scaryface-player-on`, `mechanic-scary-face-*`): the kse1 "Left" is stale. The t2k9 rank-9 rows (13 ON rows, s5569 d7 -11) are not Scary Face's own term.
- The stat SE rows that are off in T2 belong to Intimidate / secondary-effect stat drops (Rock Tomb) and the post-Smokescreen drop. ROM: SE 245 = the `playanimation` exec rise + 4 (`BattleScript_StatDown+0x7`, `BattleScript_IntimidateActivatesLoop+0x3d`). Engine: `statsChangeSourceAge` (`battleResolutionPresentationRender.ts:1849`) puts the SE at command age `STATS_CHANGE_SE_AGE` 7 with per-path shifts; the residual splits in two classes:
  - the command starts on the ROM exec row and the SE is +1 (s2741 d7: cmd 412 / ROM 416 / ENG 417; s4686 d1: cmd 295 / ROM 299 / ENG 300; s165 Rock Tomb: ROM 695 / ENG 696);
  - the command itself starts late versus the exec (s1914 d11: ROM exec 870, SE 874; the engine command starts at 874 so the SE is 879, +5; s8108 d30: ENG 1533 vs ROM 1527, +6) or the SE is early (s499 d5 after Smokescreen: ENG 589 vs ROM 590, -1).
- Scratch test of the obvious rule (+1 age shift for a stat SE whose previous command is `stat` and not after a move-animation body): T2 ON exact 3623 -> 3621, mass 6158 -> 6159, stat-change SE exact 59 -> 57. Not a rule; reverted. The +5 / +6 rows are a command-start phase (Intimidate after a faint send-in), not an SE age.

### Combined measure and expected mass

Items 1 + 2 together in the scratch tree, T2 ON (25 seeds, `tools/integration/ssm1/all.sh`): exact 3598 -> 3623, offset 2279 -> 2254, mass 6186 -> 6158 (-28), missing / extra 0 / 0. OFF not re-run (neither edit touches a Scene OFF row: no move-animation SE there). Per-edit attribution (Thunderbolt only vs Luster / Signal only) was not run.

### What not to chase

- A Thunderbolt script term: the rows are exact up to the orb burst; the +1 is a VBlank lag.
- A global stats-change SE age shift (see the item 3 test: -2 exact), and the Scary Face SE itself.
- The Intimidate +5 / +6 rows via the SE age: they are the command's start versus the exec row (post-faint send-in entry), a phase rule for the stats-change command.

### State and verification

No `src/` or `tests/` change (`git diff --stat HEAD -- src tests` empty; scratch edits live in the git-ignored scratch tree only); PROGRESS / ISSUES / ROADMAP / PAPERCUTS / ANIMATION_PROGRESS / ANIMATION_COVERAGE and supervisor ledgers untouched; `npm test` / typecheck / build not run (docs / tools step, ANIMATION_VERIFICATION.md: diff and ledger checks). Code under test: tree acc83dc92 (HEAD 413954b05, last `src` commit c22d60e57) plus the landing patch. Not landed: the numbers are Scene ON labs and T2 rows.

## mhm1 (2026-11-24): Twineedle / Pin Missile / Rock Blast — why the lab hit counts differ, Scene ON labs that agree, per-hit rows, and the landing recipe (measurement only; labs + doc, no `src/` / `tests/` change) (section 5 recipe **LANDED by mhl1**; the play-sound shift in section 4 **LANDED by msc1**)

Engine frozen at c22d60e57. Everything below was measured in a hardlinked scratch tree under `/tmp/mhm1/scratch` (the recipe edits and some debug prints lived only there); the worktree has the 8 labs and this section.

### 1. Why the lab hit counts differ

ROM `Cmd_setmultihitcounter` (`reference/pokeemerald/src/battle_script_commands.c:7139`): `Random() & 3`; if the result is > 1 the count is `(Random() & 3) + 2`, else 2. So 2 hits 3/8, 3 hits 3/8, 4 hits 1/8, 5 hits 1/8 (Twineedle always 2). The count is one draw sequence away from the seed on each side, and the two sides do not start at the same RNG state:

- ROM lab: `seed` is written to `gRngValue` **before** the intro, the dialogue and the battle script, so `Random()` has advanced an unknown (but deterministic) number of steps by the time the multi-hit counter rolls. Accuracy, damage roll, crit, effect and the foe's choice all draw before it.
- Engine: the kernel starts at `json.seed` itself (`labBackedStage`), and draws in its own order. `ENGINE_RNG_SEED` overrides the engine seed only.

So one lab seed gives two unrelated counts. The count has to be searched per move: a ROM `soundEventProbe` per seed (about 10 s each) and the engine side (`engsearch`), then keep a seed where both land on the same count. The hit count is read as the number of the move's body SE (Pin Missile 143 / 166; Rock Blast 193) before the first foe action; 1 = miss. Pin Missile's total SE count is 3 + 5 x hits (+3 for the foe's Karate Chop).

### 2. Seed -> count table (`mhs1-<move>-pfirst-on` with only `seed` changed)

| seed | ROM Pin Missile (count / nSE) | ROM Rock Blast | engine (both moves) |
|---|---|---|---|
| 1 | 2 / 13 | 2 / 9 | 3 |
| 2 | 2 / 13 | miss | 2 |
| 3 | 5 / 25 | 5 / 15 | 3 |
| 4 | 2 / 13 | 2 / 9 | 5 |
| 5 | 2 / 13 | 2 / 9 | 2 |
| 6 | 3 / 18 | 3 / 12 | miss |
| 7 | 3 / 19 | 3 / 13 | miss |
| 8 | 3 / 19 | 3 / 13 | miss |
| 9 | 3 / 19 | 3 / 13 | miss |
| 10 | miss | miss | 4 |
| 11 | miss | miss | 2 |
| 12 | 5 / 25 | 5 / 15 | 3 |
| 13 | 2 / 13 | 2 / 9 | 2 |
| 14 | 3 / 18 | 3 / 12 | 2 |
| 15 | 2 / 13 | 2 / 9 | 3 |
| 16 | 4 / 24 | 4 / 16 | 3 |
| 17 | 4 / 23 | 4 / 15 | 2 |
| 18 | miss | miss | 3 |
| 19 | 3 / 18 | 3 / 12 | 5 |
| 20 | 5 / 25 | 5 / 15 | 2 |
| 21 | 4 / 23 | 4 / 15 | 3 |
| 22 | miss | miss | 2 |
| 23 | 4 / 24 | 4 / 16 | 2 |
| 24 | 3 / 18 | 3 / 12 | 3 |
| 25 | 3 / 18 | 3 / 12 | 4 |
| 26 | 3 / 18 | 3 / 12 | 2 |
| 27 | 2 / 14 | 2 / 10 | 3 |
| 28 | 5 / 25 | 5 / 15 | 2 |
| 29 | 3 / 18 | 3 / 12 | 3 |
| 30 | 2 / 14 | 2 / 10 | 3 |

Further ROM Pin Missile probes (seed -> count): 32 1, 34 3, 40 3, 44 3, 47 5, 49 4, 53 3, 55 2, 59 1, 62 3, 64 3, 68 2, 70 3, 74 3, 77 3, 79 2, 89 2, 91 3, 92 2, 94 3, 98 3, 104 3, 107 3, 113 1, 119 1, 134 3, 149 2, 164 3, 177 2, 179 1, 183 3, 194 1, 198 2, 200 5, 209 2, 213 4, 215 2, 224 3, 228 3, 230 4, 243 5, 258 2, 273 2, 288 2, 303 3, 309 3. The engine sweep over 31..310 puts 4 / 5 hits on 32, 34, 40, 44, 47, 49, ...

**Seeds where ROM and engine agree** (the labs):

| count | Pin Missile | Rock Blast |
|---|---|---|
| 2 | 2 (also 5, 13) | 13 (also 5) |
| 3 | 29 | 29 |
| 4 | 213 (also 230) | 230 (213 reads 24 SE on the engine vs 23 on the ROM, so not used) |
| 5 | 47 | 47 |

Twineedle is always 2 hits and needs no seed search (`mhs1-twineedle-pfirst-on`, 134 mass at HEAD).

Labs committed (copies of `mhs1-<move>-pfirst-on.json`, only `seed` changed): `mhm1-pinmissile-s{2,29,213,47}-on`, `mhm1-rockblast-s{13,29,230,47}-on`. Caveats: the two **s47 labs are not clean** (ROM-only rows of about +80 per hit, a crit or message divergence between the two RNGs: Pin Missile s47 mass 2915, Rock Blast s47 1923); Pin Missile s213 has an engine-only paralysis status animation (SE 119) at the end, which is RNG noise, not timing. Use s2 / s29 / s213 and s13 / s29 / s230 as the scoreboard.

### 3. Per-hit rows (HEAD, then the recipe)

At HEAD (no shape A for 41 / 42 / 350) hit 1 is **-9** (Pin Missile / Rock Blast) and **-10** (Twineedle) against the ROM, and each later hit drifts about -5 more: -9 / -14 / -19 / -24 for 4 hits. The hit SE moves with the hit. Mass at HEAD: Pin Missile s2 127, s29 213, s213 345; Rock Blast s13 69, s29 135, s230 240; Twineedle 134.

Recipe measured in the scratch tree:

| step | Pin Missile s2 / s29 / s213 | Rock Blast s13 / s29 / s230 | Twineedle |
|---|---|---|---|
| HEAD | 127 / 213 / 345 | 69 / 135 / 240 | 134 |
| + 41 / 42 / 350 in `MHS1_SHAPE_A_MOVE_IDS` (trim 5) | 16 / 51 / 84 | 15 / 42 / 51 | 11 |
| + `BattleScript_DoMultiHit` trim 5 -> 7 | **0 / 9 / 6** | **3 / 12 / 9** | (hit 2 of Twineedle: see below) |

- Hit 1 (the used-print lead) is exact (+0) on every lab once shape A is on; it is the whole -9 / -10.
- Hits 2+ (`multiHitLoopHitLead` = box rows - trim): with the existing trim 5 the per-hit step drifts +2 per hit for Pin Missile (+0, +2, +4, +6) and +1..+3 for Rock Blast; with trim 7 all hits are +0 to +-1. **Bonemerang was fitted with 5**, so 7 cannot be a table-wide change: the trim has to be per move (42 / 350 / 41 -> 7, 155 / 131 / Triple Kick keep 5 and 8), or Bonemerang is re-measured. Bonemerang / Triple Kick ROM files were not captured in this run, so this was not verified on them.
- The DoMultiHit 25-row box (the +8 / +7 count) becomes `to - from + 1` automatically once the move is shape A (no constant needed).
- Residual: the final tail (last hit SE -> `PrintStrings` print). ROM tail = **57 + damage of the last hit** (Pin Missile 63 / 64 / 65 for damage 6 / 7 / 8; Rock Blast 69 / 70 for 12 / 13); the engine's is +0..+3 off (65 / 66 / 66 / 70 / 71 / 72). It follows the damage, so it is not a lead; not isolated (engine damage roll / HP-bar rows). `PrintStrings` -> the foe's used-move print is 95 on both sides.

### 4. Twineedle seed 363: play 65 vs lab 56

`tests/hit1MoveHitTiming.test.ts` `play()` measures the SE emission frame from its own loop `frame` and ignores `e.frame`. `collectSoundTick` stamps `e.frame = frame - lead` (`setSoundTickLead`); `usedMoveBodySoundLeadOf` (`battleResolutionPresentation.ts:7691-7709`) returns `MOVE_BODY_SOUND_CLOCK_LEAD (7) - lead` for a plain body with `lead >= PLAIN_BODY_SOUND_LEAD_MIN_L (4)` and `lse2BodySoundAgeShift(...) === 0`. With lead 15 that is -8: the **stamped** frame is 8 later than the tick that actually emitted the SE.

- The ROM-stamped labs (labCompare, T2) read the stamp, so they are exact: SE 160 at row 81, hit SE at 137, a 56-row gap.
- In play the audible SE is emitted at age 0 + 17 regardless of the lead (5880) while the hit moves +9 with the lead; SE 160 -> effectiveness reads 5880 -> 5945 = 65 against the ROM's 56. Without shape A it is 5880 -> 5936 = 56 (that is why the test currently passes and why it fails with the recipe).
- Lab and play have the same `usedMovePrintU` 4, `animLead` 2, `bodyLeadFrames` 15 (hit 1) / 12 (hit 2) and the same sound age. The difference is only the stamp vs the emission tick.
- The test already names the same issue for Fury Swipes ("plays 9 rows early on the pre-lead sound clock") and it applies to the landed Triple Kick / Bonemerang / Spike Cannon shape-A bodies: stamped T2 reads exact, the audio in play is early by `lead - 7`.

Fix experiment (scratch only): have `lse2BodySoundAgeShift` return `bodyLeadFrames - S0` for the shape-A multi-hit ids, as `LSE2_SOUND_CLOCK_LEADS` / `C_LEAD_SOUND_CLOCK_LEADS` do (`usedMoveBodySoundLeadOf` then returns `base`). S0 = 7: play SE 5888, effectiveness gap 57; lab SE stamp 79 (-2 vs ROM 81). S0 = 5: play SE 5890, gap **55** (the same +-1 class as Thunder Punch's 85 vs 86); the lab with the hook applied to all hits (including hits 2+, whose lead is already trimmed) got worse than the trim-7 run (Pin Missile s2 8, s29 21, s213 22; Rock Blast s13 7, s29 18, s230 9; Twineedle 5): the hits 2+ SEs sit +1 in that run (SE 143 / 166 all +1, hit SE 13 exact). So the play fix needs hit 1 and hits 2+ treated separately and was **not landed**. Until then the seed 363 test expects [56, 56] only without shape A for 41, or [55 or 57, ...] with the S0 shift on hit 1 only.

### 5. Landing recipe (per move)

1. `src/engine/battleResolutionPresentation.ts:2481` `MHS1_SHAPE_A_MOVE_IDS`: add **41, 42, 350** (`new Set([167, 155, 131, 42, 350, 41])`). Feeds line 2522 (`"shape-a"` rule), line 474 and `multiHitLoopHitLead` (2562-2566).
2. `:463` `MULTI_HIT_LOOP_LEAD_TRIM_ROWS`: `BattleScript_DoMultiHit` 5 -> 7 **for 42 / 350 (and 41)**, 5 stays for Bonemerang 155 and Triple Kick 8. This needs a per-move trim (the map is keyed by the label only; `multiHitLoopHitLead` has `moveId` at line 2562).
3. `tests/helpers/iu120Rows.ts:90` `SHAPE_A_RULE_IDS`: add 41, 42, 350 (it mirrors the engine set; 167, 155, 131 are already in it).
4. `tests/hit1MoveHitTiming.test.ts:188` (seed 363, expects [56, 56]): with the recipe in play it reads 65 until the play sound-clock shift above is landed; either land both together (hit-1-only shift S0 = 5 on 41) or move the test to the stamped frame.
5. Not changed: `PLAIN_BODY_SOUND_LEAD_MIN_L` (7635) and `MOVE_BODY_SOUND_CLOCK_LEAD` (7636).

**Expected mass** (labs measured, T2 not run): Pin Missile s2 127 -> 0, s29 213 -> 9, s213 345 -> 6; Rock Blast s13 69 -> 3, s29 135 -> 12, s230 240 -> 9; Twineedle 134 -> 11 (the ROM-only paralysis rows stay missing). The T2 gain on these three moves was read earlier as about Pin Missile 2045 and Rock Blast 1392 (t2k9 / mhs1 estimates) -> about 15 and 24 by the lab ratio; the replay tools were not run in this step, so that figure is an estimate.

### Notes

- Evidence (git-ignored): `/tmp/mhm1/{base,run1..run4,labs,scratch}`; the scratch edits are the two recipe lines plus debug-only prints (`MHM1_DBG`, `MHM1_SOUNDSHIFT`), not for landing.
- Not applied: no `src/` / `tests/` change; PROGRESS / ISSUES / ROADMAP / PAPERCUTS untouched; `npm test` / typecheck / build not run (the step forbids them).
## lcm1 (2026-11-24): the two -21 loss-recall windows (s3738 d62, s7295 d8) decomposed; lrm1's lead change makes both better (measurement only; doc only, no `src/` / `tests/` change)

Engine frozen at `c22d60e57` (worktree HEAD `22c925954`, tree `0516e701bf68`). Both windows probed with `tools/integration/t2k4/probe.sh SEED on DECISION -40:900` (ROM `hcr3mProbe` on the Scene ON oracle + engine `--cmdtrace=1`; `T2K4_DIR` = a worktree dir whose `t2` links to `t2k9/t2-on`; 45 s + 18 s; `cmp.txt` in `.integration/evidence/lcm1/p/on/`, git-ignored). Engine commit / ROM commit: s3738 42560 / 42414, s7295 6706 / 6782. No lab built (the probe is the ROM side; the lrm1 labs already cover the SE 15 leg).

### Answer in one paragraph

The -21 is not one "other chain". It is three stacked terms, identical in shape in both windows: **(1) an upstream offset carried into the faint** (s3738 -11, s7295 -9 at SE 16; different causes, section 1), **(2) one 17-row press-pulse step on the "fainted!" box** (SE 5 -17 in both: the engine dismisses the box on the pulse before the ROM's, section 2), **(3) lrm1's -4** (`LOSS_RECALL_LEAD_FRAMES` 20 -> 24). -11 - 6 - 4 = -21 and -9 - 8 - 4 = -21 (SE 16 offset, SE 16 -> SE 5 gap short by 6 / 8, lrm1). **lrm1's lead change is strictly better here: SE 15 -21 -> -17 in both windows (T2 mass 55 -> 51 and 103 -> 99, -8); nothing before the `switch-out` command moves.** The remaining -17 is the pulse step plus the carried term; it is not another lead.

### 1. The rows, ROM script row against engine command (frames from each side's commit; `cmp.txt`)

**s3738 d62** (foe Uproar 253 KOs the player's mon; Scene ON; T2 window mass 55 over 7 rows, all non-zero):

| leg | ROM row | ROM | engine cmd / SE | engine | engine - ROM |
| --- | --- | --- | --- | --- | --- |
| print | `EffectUproar+0xf` ex2 (wait) | 10 | `message` | 9 | -1 |
| body SE 241 x3 | `HitFromAtkAnimation+0x1` ex2 | 56 / 74 / 92 | `move-animation` SE | 53 / 71 / 89 | **-3** (T2 rows) |
| hit SE 13 | `+0x1` ex0 -> SE 13 | 121 | `hit-animation` +7 | 118 | -3 |
| hp bar | `HitFromAtkAnimation+0x8` ex1 (30-row drain) | 157 -> 188 | `hp` 29 -> 0, min 28 | 146 -> 174 | -11 .. -14 (drain 31 rows vs the 28 floor) |
| secondary print | `MoveEffectUproar+0x3` ex2 (print + wait 30) | 194 | `message` (min 0) | 176 | **-18** |
| faint | `FaintTarget+0x0` | 290 | `faint` lead 68 | 269 | **-21** |
| cry / SE 16 | SE_FAINT | 291 (cry) / 357 | cry / SE 16 (lead 68 + 2 + `SCENE_ON_LAG` 7) | 346 | **-11** (T2 rows) |
| box | `FaintTarget+0xc` ex2 | 374 | `status` 355 / `message` min 24 356 | 356 | -18 |
| A on the box | SE 5 | 402 | SE 5 | 385 | **-17** |
| loss recall | `GiveExp+0` 411, SE 15 | 430 | `switch-out` 387 (lead 20), SE 15 | 409 | **-21** (T2 row) |

**s7295 d8** (foe Struggle 165 after `ConfusedNoMore`, recoil, KO; Scene ON; window mass 103 over 9 rows):

| leg | ROM row | ROM | engine cmd / SE | engine | engine - ROM |
| --- | --- | --- | --- | --- | --- |
| confusion cure print | `ConfusedNoMore+0x3` ex2 (40 rows) | 13 | `message` | 9 | -4 |
| Struggle print | `HitFromAtkString+0x1` ex2 | 121 | `message` | 112 | **-9** |
| body SE 162 x4 / SE 141 | `HitFromAtkAnimation+0x1` ex2 | 168 / 180 / 193 / 206 / 234 | `move-animation` (`bodyLead 5`) SE | 157 / 169 / 182 / 195 / 223 | **-11** (5 T2 rows) |
| hit SE 13 | | 272 | `hit-animation` | 263 | -9 |
| hp bar target / recoil | `+0x8` ex1 308 / `DoRecoil+0xb` ex2 336, `+0xd` 342 | 308 / 342 | `hp` b0 / `hp` b1 41 -> 37 | 298 / 326 | -10 / -16 |
| recoil print | `DoRecoil+0x10` ex2 (34 rows, then 65 idle) | 343 | `message` | 334 | -9 |
| faint | `FaintTarget+0x0` (`RecoilEnd` 442, `+0x13` 443) | 444 | `faint` lead 69 | 431 | **-13** |
| cry / SE 16 | | 445 (cry -9) / 511 | | 502 | **-9** |
| box | `FaintTarget+0xc` ex2 | 528 | `status` 518 / `message` 519 | 519 | -9 |
| A on the box | SE 5 | 561 | SE 5 | 544 | **-17** |
| loss recall | `GiveExp+0` 570, SE 15 | 589 | `switch-out` 546, SE 15 | 568 | **-21** |

What the legs say:

- **s7295 is the confusion-cure family (t2k9 item E, s830 d5 Ice Beam -6), not a loss-recall chain.** The `ConfusedNoMore` print -> next move's print is 103 engine rows against the ROM's 108 (`ConfusedNoMore+0x3` 13 -> `HitFromAtkString+0x1` 121), then the body is -11; the hit (-9), the recoil chain (net +0: hp -16 .. print -9, +2 recovered) and the faint (-13 cmd, SE 16 -9) only carry it. The 4-row first print (-4) is the Struggle `NoMovesLeft` start (ROM `EffectRecoil+0` 6, `ConfusedNoMore+0` 12; the same forced-commit anchor family as the "Struggle 150 / 9 windows" remainder item of t2k9 section 4: s7295 d8 -11 over 5 rows = 55 is these SE 162 rows). Landing E (`usedMovePrintLeadU` ~7057, the confusion cure print -> next print constant, +5 / +6) moves every row after it.
- **s3738 is its own Uproar KO chain**, no shared rule with s7295. After the hit SE (-3) the engine loses 8 more rows before the faint: the `hit-animation` -> `hp` start (the engine's SE 13 is the cmd + 7 `SCENE_ON_LAG`, the `hp` start is cmd + 35; the ROM's drain starts 36 after SE 13, engine 28: the lag the faint SE 16 already compensates), the 29/60 drain (ROM 31 rows, engine floor 28), `HitFromAtkAnimation+0xa` -> the secondary print (`MoveEffectUproar+0x0`: ROM +6, engine +2, plain hit -> print is +3 in s4686), and the print -> `FaintTarget` stretch (ROM 96 from the print row, engine 93). A plain hit -> faint T2 window has SE 16 at 0 .. +2 with the same lag, so these are the Uproar KO's own -11 (cry and SE 16 -11). One window in the 25 ON seeds; not a rule on its own.
- **The faint SE is lag-compensated, which is why SE 16 hides most of the upstream deficit**: SE 16 = `faint` cmd + lead + 2 + `lag` (7 minus `moveBodyExtraRows`, `battleHitSounds.ts:28`, `:92`, `:166-178`): s3738 +77 (lag 7), s7295 +71 (lag ~2: `bodyLead 5` takes 5 of the 7), OFF s4686 +69 (lag 0). Both windows' faint cmd is early by far more than the lag (-21 / -13), hence -11 / -9 remain at SE 16.

### 2. The step between SE 16 and SE 5 (the part that made it -17, not -11 / -9)

The ROM's SE 5 is the harness press: the drive replays 1-row A taps on a 17-row grid anchored at each commit (`drive.segments`: ROM A at commit +10, +27, ... in s3738, +16, +33, ... in s7295; both sides use the same grid relative to their own commit). The box (`FaintTarget+0xc` wait / engine `message` min 24) accepts the first tap that comes after box start + 24:

| window | box start ROM / engine | + 24 | taps (ROM-relative = engine-relative) | engine takes | ROM takes |
| --- | --- | --- | --- | --- | --- |
| s3738 d62 | 374 / 356 | 398 / 380 | 367, **384**, 401 | 384 (SE 5 385) | 401 (SE 5 402) |
| s7295 d8 | 528 / 519 | 552 / 543 | 526, **543**, 560 | 543 (SE 5 544) | 560 (SE 5 561) |

So the box start -18 / -9 shows as **-17 (one tap) on SE 5 and on SE 15 behind it**, and it is a cliff, not a ramp: **the engine's box has to move only +5 (s3738) or +1 (s7295) rows later to take the ROM's tap**, after which SE 5 is exact and SE 15 reads only lrm1's -4. In the other loss windows SE 15 reads a clean -4 (attr), which means the box takes the ROM's tap there (inferred from the clean -4; only s4686 OFF was probed for SE 5, exact at 388). Conversely any partial upstream fix that moves the box by less than that leaves the -17; an overshoot of the other side (a box later than the ROM's by more than the ROM's tap slack) would produce +17, so the upstream terms should be landed whole or not at all.

### 3. lrm1's lead change on these two windows

| | now | lrm1 only (lead 24) | lrm1 + the box takes the ROM tap (section 2) |
| --- | --- | --- | --- |
| s3738 d62 SE 15 / window mass | -21 / 55 | **-17 / 51** | 0 / 34 (SE 16 and cry -11 remain, the 4 body rows -3) |
| s7295 d8 SE 15 / window mass | -21 / 103 | **-17 / 99** | 0 / 82 (the 4 SE 162 + SE 141 -11, SE 13 -9, cry / SE 16 -9 remain) |

Better in both; no row regresses (only `switch-out` and the tail behind it move; `LOSS_RECALL_TRAINER_SLIDE_GAP_FRAMES` stays; the T2 drive stops at the outcome, so there is no ROM row behind SE 15 to disagree with). The two -21 rows were excluded from lrm1's expected -124, so lrm1 gains **-8** here in addition (-132 in all).

### 4. Recipe for what is left (files / lines / rows / expected mass)

All arithmetic from the legs above, none of it landed or simulated; t2k9's "another chain" is closed as: **one E-family window and one Uproar-KO window, no shared rule.**

1. **s7295 d8 (E family + Struggle start), -82 .. -90 incl. the SE 15 step.** `battleResolutionPresentation.ts` `usedMovePrintLeadU` ~7057 and the confusion-cure -> next-print gap (+5 / +6, the same constant as s830 d5's -6; ROM `ConfusedNoMore+0x3` 13 -> `HitFromAtkString+0x1` 121 = 108 rows against the engine's 103; the first print's -4 is the `NoMovesLeft` start: ROM `EffectRecoil+0` 6 vs engine `message` 9, a separate per-move constant for Struggle if wanted). With +6 here the body and hit rows go to -5 / -3, the faint -3, the box +6 (>= the +1 the tap cliff needs), so SE 5 and SE 15 follow to exact (with lrm1's lead). Expected for the window: 103 -> ~34 (body 5 x -5 = 25, SE 13 -3, cry / SE 16 -3 -3). **Landing order: lrm1's lead first (-4), then E; land E with the s830 d5 window (-60 .. -66) so one constant is checked on two windows.**
2. **s3738 d62 (Uproar KO), -21 -> 0 on SE 15 once the box is >= +5, cry / SE 16 -11 remain.** Rows: ROM `HitFromAtkAnimation+0xa` 188 -> `MoveEffectUproar+0x0` 193 -> `+0x3` ex2 194 (print +6 against the engine's +2), print -> `FaintTarget+0` 96 rows (engine 93), drain 31 rows (engine floor 28). Files: `battleResolutionPresentation.ts` `hpLeadRows` ~6799 (`messageRows`, `moveEndRows`, `barRows`) for the KO + secondary-effect print, and `battleHitSounds.ts:166-178` `faintLag` (a KO whose chain carries a secondary-effect print has more presented rows, as `followsFutureSightHit` / `followsEndTurnTickDamage` do for theirs). Expected: -34 .. -55 for the window; **one window, so measure a second Uproar / secondary-print KO before landing** (a lab: Uproar or a status secondary effect that prints after a KOing hit, Scene ON).
3. **The tap cliff is not a rule**: do not add a constant to the box or to SE 15 for it (+17 on every window whose box is already within the tap). It resolves itself when 1 and 2 land.

### 5. What not to chase

- A bigger `LOSS_RECALL_LEAD_FRAMES` or a second SE 15 constant for -21 (it would add the 17-row cliff to the wrong side and turn the -17 into +4 .. +21 elsewhere).
- Gating the loss recall on "preceded by an uproar / recoil chain": the lead is the same; the offset comes from upstream rows.
- SE 5: it is the harness press (no `attr` row), not a sound the engine should be calibrated to.
- The lrm1 note that the labs' last turn has an engine-only 64-row `message` before the faint: this probe's two windows show no such row (`message` 176 -> `faint` 269 is the Uproar print + hold, ROM 96 rows).

### 6. State and verification

Measurement only: no `src/` / `tests/` change, no lab file added, PROGRESS / ISSUES / ROADMAP / PAPERCUTS and the Factory ledgers untouched; `npm test` / `typecheck` / `build` not run (the step forbids them). Ran: two `probe.sh` captures (mGBA, `nice -n 10`), reads of `attr-on.json`, the two `drive.json` and `eng-cmd.json`. Diff: this section only.

## ecm1 (2026-11-24): the ConfusedNoMore -> next print step (t2k9 item E s830 d5 -6, lcm1 s7295 d8 103 vs 108) is two terms, both already landed for Scene OFF; the Scene ON recipe (measurement only; doc only, no `src/` / `tests/` change)

**LANDED by lrl1 (`2681af30d`)** - see the lrl1 section at the end of this file.

Engine frozen at `c22d60e57`. Probes (`nice -n 10`, `T2K4_DIR` = a dir whose `t2` links to `t2k9/t2-on` / `t2-off`): `probe.sh 830 on 5 -40:900` (19 s) and `probe.sh 830 off 5 -40:500` for the Scene OFF reference; s7295 d8 ON is lcm1's capture (`.integration/evidence/lcm1/p/on/7295-d8.cmp.txt`, reread, not recaptured). Evidence: `.integration/evidence/ecm1/p/on/830-d5.cmp.txt`, `.integration/evidence/ecm1off/p/off/830-d5.cmp.txt` (git-ignored).

### Answer in one paragraph

The "+5 / +6 constant" is not one constant. **(1) First print, -(u - 2):** the head print starts `u - 2` rows early in Scene ON (s830 d5 -2, s7295 d8 -4); ohr1's head rule moves it in Scene OFF only (`usedMovePrintLeadU` `head = sceneOff && ...`, `battleResolutionPresentation.ts:7654`). **(2) Print -> used print, -5:** ROM wait release -> used print is 64 + 4 rows (`return`, `HitFromAtkCanceler`, `AccCheck`, `AtkString`); the engine holds 64 in Scene ON, while ohs1's `CONFUSION_NO_MORE_OFF_USED_PRINT_TIMING` (64 + 5, line 1193) is gated on `BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS` (line ~6463). The script has no `status2animation`, so nothing differs between the scenes (the cfa1 +5 `PRE_MOVE_CONFUSION_TO_USED_PRINT_ROWS` rides on the *confusion* head's status-animation command and never sees NoMore). The sum is -7 (s830 d5 SE 183 reads -6: the move-animation SE is +1 late against this print, see section 3). Same two terms, both windows, exact: s830 -2 + -5, s7295 -4 + -5.

### 1. Rows (frames from each side's commit; ROM = script row of the `+0x3` waitmessage, engine = `message` start)

| | s830 d5 ON (Freeze Hit -> Ice Beam, u = 4) | s7295 d8 ON (AllStatsUpHit -> Struggle, u = 6) | s830 d5 OFF (reference, exact) |
| --- | --- | --- | --- |
| ROM `EffectHit` / `HitFromAtkCanceler` / `ConfusedNoMore+0x0` / `+0x3` | 8 / 9 / 10 / 11 | -- / -- / 12 / 13 | 8 / 9 / 10 / 11 |
| engine first `message` | 9 (**-2**) | 9 (**-4**) | 12 (OFF convention +1) |
| ROM wait release (`+0x3` ex0) | 47 (L = 36) | 53 (L = 40) | 47 |
| ROM `HitFromAtkCanceler` / `AccCheck` / `AtkString+0x0` / `+0x1` (used print) | 112 / 113 / 114 / 115 | -- / -- / -- / 121 | 112 / 113 / 114 / 115 |
| engine used `message` | 108 | 112 | 116 |
| first print -> used print, ROM / engine | 104 / 99 (**-5**) | 108 / 103 (**-5**) | 104 / 104 (0) |
| used print -> hit SE (SE 14 / SE 13), ROM / engine | 238 / 238 (0) | 151 / 151 (0) | 0 |
| used print -> first body SE, ROM / engine | 59 (SE 183) / 60 (**+1**) | 47 (SE 162) / 45 (**-2**) | exact |
| T2 window rows (`attr-on.json`) | 11 x -6 (SE 183 x4, SE 137 x7) = 66; SE 14 -7 and the next move's SE 237 / 232 / 237 x -8 are carried | 5 x -11, SE 13 / cry / SE 16 -9 x3, SE 15 -21 = 103 | |

So everything after the pair is shifted by exactly -7 (s830) / -9 (s7295) and the hit SE is exact against the used print in both: the shift is all in the two terms. The body SE offsets *relative to the print* (+1 Ice Beam, -2 Struggle) are the moves' own body leads, not E: s7295's -11 = -9 (E) + -2 (Struggle), s830's -6 = -7 + 1 (Ice Beam).

### 2. Recipe (not landed; files / lines)

1. **Hold (`battleResolutionPresentation.ts` ~6463-6465, the `base` of the message timing):** apply `preMoveOffUsedPrintTiming` for the `BattleScript_MoveUsedIsConfusedNoMore` label in both scenes (`holdFrames = WAITMESSAGE_LONG_HOLD_FRAMES + 5`, min 0). Do NOT widen the other two labels: the Scene ON confusion head carries cfa1's +5 on its status animation, and the ON in-love print was never probed. -5 on every row after the used print start; exact in both windows.
2. **First print lead (`usedMovePrintLeadU` ~7654, `usedMovePrintLeadAdjust` ~7710 -> the `action-dispatch` hold ~7796):** let `head` (`OFF_HEAD_PRINT_LABELS`) apply the `u - 2` hold in Scene ON as well. **Only for the hold:** the call at ~7823 that stamps `usedMoveSoundLead` / `usedMoveScriptSoundLead` / `usedMoveAnimSoundLead` and (ON only) `usedMovePrintU` (~7836) must keep `head = sceneOff`, or the head turn picks up the plain turn's hit lead 1 / anim lead `min(u - 2, 2)` and the hit SE (exact against the print today) reads -1. Implementation sketch: give `usedMovePrintLeadU` a `forHold` flag, or split the head gate out of it. Check `segments[0]` vs `segments[segmentIndex]` (line ~7650) is the same segment for the head turn (it is for both windows: the head is the first message of segment 0).
3. Both together -7 .. -9 on every row after the head print; a charge / second-turn path (below) is not covered.

### 3. Expected mass (arithmetic from the rows above; not simulated)

| window | now | after 1 + 2 | note |
| --- | --- | --- | --- |
| s830 d5 si 11 (11 rows) | 66 | **11** (SE 183 / 137 +1: Ice Beam's body SE sits 1 late against this print; an `usedMoveAnimSoundLead` of 1 for head turns would zero it, but it is Ice Beam's number, do not land it from one window) | |
| s830 d5 carried: SE 14 -7, next move's three -8 | 31 | 3 (SE 14 0, three -1) | the same -7 |
| s7295 d8 si 17 (9 rows) | 103 | **14 without lrm1** (5 x SE 162 -2 = 10, SE 15 -4), **10 with lrm1's lead 24** | SE 13 / cry / SE 16 -> 0; the box lands on the ROM tap (box start ROM 528 = engine 519 + 9, taps 543 / 560, takes 560: SE 5 exact), so the -17 cliff of lcm1 section 2 clears and SE 15 reads lrm1's -4 only |
| total T2 | 200 | about 28 (-172; -176 with lrm1) | other ConfusedNoMore ON windows, if any, are in addition (see below) |

lcm1's earlier estimate for s7295 (103 -> ~34, "+6") assumed one constant with the body at -5; the measured split puts the body at -2 and the window at 10 - 14. The two windows are **one rule on two seeds**: same -5, and u - 2 = 2 / 4.

### 4. Interaction with lrm1

None before the faint. The step is upstream of the box: it moves the box start by +9 in s7295 d8 (the engine's box then starts on ROM's row 528, inside the tap cliff of lcm1 section 2), so SE 5 goes -17 -> 0 and `switch-out` / SE 15 -21 -> -4 (-> 0 with lrm1's `LOSS_RECALL_LEAD_FRAMES` 20 -> 24). **Land lrm1 first (so the -4 is not read as a leftover), E second**; if E lands alone, SE 15 shows -4 in s7295 d8 and nothing else changes.

### 5. Not covered / what not to chase

- **s8108 d12 (Dig second turn, `BattleScript_SecondTurnSemiInvulnerable` -> `ConfusedNoMore` -> `SemiInvulnerableTryHit`)** has a ConfusedNoMore in Scene ON too (ROM 170 / 171, release 210, `HitFromAtkString` 284 / 285) but a different shape (the used print follows `SemiInvulnerableTryHit` after a 75-row gap, the engine's `message` 1.4 at 250 against ROM 285); the hold in step 1 would touch it. Re-probe it (`probe.sh 8108 on 12 -40:1600`) before landing; it is the Dig / charge family (stm1 item 2), not this rule.
- Scene OFF: no change needed (ohr1 + ohs1 are exact: s830 d5 OFF first print 12 / used print 116 against ROM 11 / 115, gap 104 = 104; the 64 + 5 / u - 2 are already in OFF).
- InLove ON (`BattleScript_MoveUsedIsInLove`, adds `status2animation`): not probed here; do not copy the NoMore constant to it.
- A single "+5 / +6" confusion-cure -> next-print constant in `usedMovePrintLeadU` (the t2k8 / t2k9 wording): it would apply -5 to the used print only and leave the head's u - 2, so s7295 d8 would stay -4 on every row.

### 6. State and verification

Measurement only: no `src/` / `tests/` change, no lab, PROGRESS / ISSUES / ROADMAP / PAPERCUTS untouched; `npm test` / `typecheck` / `build` not run (the step forbids them). Ran two `probe.sh` captures (ON and OFF, `nice -n 10`) and read `attr-on.json`. Diff: this section only.
## bcm1 (2026-11-24): the combined Bounce + Leftovers lab: the Scene OFF post-miss +6 reproduces; two terms, the larger is the item-heal chain's lead after a MoveMissed message

**Term A (item-heal lead after a MoveMissed message 15 - 5) LANDED by ihl1** (commit `cd4f184c1`); term B (turn end -> second-turn print 31 vs 26) NOT landed, see "ihl1".

Measurement only (docs / labs). Engine frozen at `c22d60e57`; nothing under `src/` or `tests/` changed; PROGRESS / ISSUES / ROADMAP / PAPERCUTS untouched; `npm test` / typecheck / build not run (the step forbids them). Labs: `tools/battle-lab/bcm1-bounce-leftovers-plr-off.json` (Scene OFF) and `bcm1-bounce-leftovers-plr-on.json` (same parties, the ON-timed trace). Evidence (git-ignored): `.integration/evidence/bcm1/run{3,4,5,6}/` (run4 = both labs, run5 = the `--rows` timeline of the OFF lab, run6 = the no-heal reference `chg1-bounce-plr-off`).

### 1. The lab (ihm1 item 2's recipe, built)

Player: Rattata Lv50 holding Leftovers (item 200), moves `[69 Seismic Toss, 340 Bounce, 69, 69]`; opponent Rattata Lv40, all four moves Seismic Toss (fixed damage, no RNG; the Lv50 player is faster). Trace: turn 1 `A, 18 idle, A` (slot 0, Seismic Toss), idle 700 (OFF) / 1200 (ON; an OFF-length idle presses A into the end-turn heal, and in OFF the ROM then opens the Bag: `ActionSelectionItemsCantBeUsed`); turn 2 `A, 18, RIGHT, 10, A` (slot 1, Bounce; the button name is upper case, `RIGHT`, `oracle/emerald_core.py` `GBA_BUTTONS`), idle 900 (turn 3 is Bounce's locked second turn, no input); then `A, 18, A, 1000`. Sequence: player ST (foe hurt) -> foe ST hits the player -> Leftovers heals at end of turn 1 -> player Bounce opener, the foe's Seismic Toss MISSES the airborne user -> Leftovers heals again at the end of turn 2 -> turn 3 Bounce strike. The first attempt used Splash as the turn-1 move: wrong (Splash's own message rows differ by 39, `-39` on every following row), and Seismic Toss on both sides keeps the foe alive until the strike.

### 2. Scene OFF: the +6 reproduces (`labCompare.sh --out ...run4`, `--rows --span 970:1260` for the timeline)

Prints (ROM `sTextPrinters[0]` first glyph vs ENG `message` command start), the part up to the Bounce second-turn print:

| row | ROM | ENG | ENG - ROM |
|---|---|---|---|
| T1 player ST print / hit SE 13 / foe ST print / hit SE 13 | 31 / 98 / 204 / 275 | same | 0 |
| T1 end-turn Leftovers print (`ItemHealHP_Ret+0xa`), after a HIT | 405 | 405 | **0** (the hit-preceded heal is exact, as hie1) |
| T2 Bounce charge opener (`FirstChargingTurn+0x26`) / `PrintMoveMissed+0x1` / `MoveMissed+0x2` | 814 / 911 / 976 | 814 / 911 / 976 | 0 |
| **T2 end-turn Leftovers print (`ItemHealHP_Ret+0xa`), after the MISS** | 1113 | 1119 | **+6** |
| T3 Bounce strike print (`HitFromAtkString+0x1`) | 1258 | 1265 | **+7** |

(The ROM has no separate print row for the T2 "used Bounce!" message that the engine's `0.0 message @772` has: an alignment extra, not an offset. The SE rows are exact: SE 13 / SE 152 chains match in T1.)

So the Scene OFF Bounce post-miss +6 reproduces with a Leftovers holder: neither Leftovers alone (hie1), nor Bounce alone (chg1), nor a wake-up (wkl1m) carried it; heal after the miss, in the same turn the Bounce user is airborne, does. The +7 at the T3 print = the +6 of the heal print plus +1 net after the tail terms (section 3).

### 3. Which engine command carries it: two terms, they nearly cancel on the T3 print

ROM script rows (the `--rows` timeline) against the ENG commands, T2 end of turn onward:

| step | ROM | ENG | ENG - ROM |
|---|---|---|---|
| MoveMissed message -> `MoveEnd+0x0` / ENG `sprite-visibility` | `MoveEnd+0x0` 1068 | cmd 0.9 @1067, cmd 0.10 `move-animation` @1068 | 0 |
| MoveEnd -> Leftovers print | `ItemHealHP_End2+0x0` 1076, `Pausex20` 1078 .. 1111, `Ret+0x7` 1111, `Ret+0xa` 1112 (print glyph 1113): **45 rows** | cmd 0.10 `move-animation` `minimumFrames` **51**, then cmd 0.11 `message` @1119 | **+6** (term A) |
| print -> hp bar | `Ret+0x18` 1223 (110 after the print) | cmd 0.12 `hp` 1227 (108 after) | -2 |
| hp -> turn end | `End2+0x5` 1232 (9 after `+0x18`) | cmd 0.13 `turn-end` 1234 (7 after) | -2 |
| turn end -> next turn's print | `End2+0x5` 1232 -> `EffectSemiInvulnerable+0x0` 1245 (13) -> `HitFromAtkString+0x0` 1256 -> print glyph 1258: **26** | `turn-end` 1234 -> cmd 1.0 `move-animation` (min 9) @1256 -> cmd 1.1 `message` 1265: **31** | **+5** (term B) |

Totals: +6 - 2 - 2 + 5 = +7.

- **Term A (+6, the heal print itself): the item-heal chain's `move-animation` after a `MoveMissed` message.** `heldItemEffectOffHoldFrames` (`src/engine/battleResolutionPresentation.ts` ~l.2155) returns `executions + lead`, with `heldItemEffectExecutionsAndLead` (~l.2072): the previous event is a continuation, so the lead is `HELD_ITEM_EFFECT_CONTINUE_LEAD_FRAMES = 9`. Measured min 51 = 42 executions + 9; the ROM wants 45. The exact same shape as ihm1's edit B (after a `HitFromAtkAnimation` message the lead is 4 not 9, -5): here the previous event is the `BattleScript_MoveMissed` message and the lead should be 3 (-6) in this lab and 4 (-5) at T2 s2230 d5 (below): the same -5 as ihm1's edit B, with one row of ROM jitter in the miss message -> `MoveEnd` hold (ihm1's nve lab also kept a +1 residual with -5). Landing: extend edit B's condition from `sourceLabel === "BattleScript_HitFromAtkAnimation"` to also `"BattleScript_MoveMissed"` with the same constant (`HELD_ITEM_AFTER_HIT_MESSAGE_LEAD_DELTA = 5`). This is lab-confirmed only for Leftovers after a Bounce-miss; not tried for Sitrus / a berry or a miss that is not Bounce's (a plain accuracy miss prints the same `MoveMissed` label).
- **Term B (+5, the turn-end -> locked-continuation print): the `turn-end` command (min 8) + `BATTLE_RESOLUTION_LOCKED_CONTINUATION_HANDOFF_FRAMES` (`battleResolutionPresentationRender.ts` ~l.111) + the `move-animation` min 9 sum to 31 after a heal and also 31/32 without one; the ROM's turn end -> print is 26 after an item heal and 32 after plain MoveEnd.** Without the heal: `chg1-bounce-plr-off`: ROM `MoveEnd+0x0` 334 -> `EffectSemiInvulnerable+0x0` 353 (19) -> print 366 = 32; ENG `turn-end` 334 -> cmd 1.0 @357 -> `message` 366 = 32 (exact). After an end-turn item heal the ROM skips the 6 rows between `MoveEnd+0x0` and `BattleTurnPassed` (13 from `End2+0x5` to `EffectSemiInvulnerable+0x0`, not 19), the engine does not (turn end -> command 1.0 is 22 after a heal, 23 without). The rows live in the ENG `turn-end` -> next-segment handoff, not in cmd 1.0's own 9. A fix for B alone would be `turn-end` min 8 -> 3 after an `ItemHealHP_End2` hp, gated to a locked-continuation next turn (an action-menu next turn was not measured: the menu appears when the player presses, no lab observable).
- **Net:** A + (-2) + (-2) + B = +1 (heal print -> T3 print: ROM 145, ENG 146). So the T3 print offset equals A's +6 plus a residual +1.
- **T2 s2230 d5 confirms it (read from ohm1's existing probe, `.integration/evidence/ohm1k/p/off/2230-d5.cmp.txt`, main tree; not re-probed).** The window has the same shape: a Leftovers heal, then the Bounce user (woke up) is missed by the foe's mv246, then the Leftovers heal after the miss, then Bounce's second-turn strike. Rows (cmp frames, engine commit 4044 = ROM commit 4052): ENG `sprite-visibility` 405 / `move-animation` **min 51** @406 vs ROM `MoveEnd+0x0` 407 -> ROM `ItemHealHP_Ret+0xa` print exec 451 (glyph 452), ENG `message` 457: **+5** (term A; the lab has +6, the ROM's miss-message -> `MoveEnd` hold is 93 rows in the lab and 94 here, so the lab's term A is the same -5 / -6 pair, one row of jitter); ROM `Ret+0x18` 567 vs ENG `hp` 570 (+3, tail -2); ROM `End2+0x5` 580 vs ENG `turn-end` 581 (+1, tail -2); ROM `HitFromAtkString+0x1` print 606 vs ENG `message` 612 (**+6**: term B again, 26 vs 31, `turn-end` 581 -> cmd 1.0 `move-animation` min 9 @603 -> message 612). Chain: +5 -2 -2 +5 = +6. So the T2 +6 is the same two terms, A being the larger and B nearly cancelled by the tail; landing A alone (-5 in T2, -5 or -6 in the lab) leaves the T2 T3-print at +1 and the lab's at +1 / +2, and B must NOT be landed alone (it would overshoot to -4 / -5 against the unfixed A). If both A and B were landed the tail terms would also have to be re-fit (-2, -2).
- **Recipe, ordered:** (1) extend ihm1's edit B condition (`heldItemEffectExecutionsAndLead` lead 9 -> 4, -5, after a `BattleScript_HitFromAtkAnimation` message) to a message with `sourceLabel === "BattleScript_MoveMissed"` (the miss print), with the same -5: T2 s2230 d5 +5 -> 0 at the heal print, the second-turn print +6 -> +1; the lab +6 -> +1 at the heal print, +7 -> +2. (2) Re-run `ihm1/all.sh` (24 OFF seeds) and the s2230 d5 / `bcm1-bounce-leftovers-plr-off` windows; if the +1 / +2 residual is to go, the tail (-2, -2) and B (+5) are the next terms and must land together. Not landed here (engine frozen).

### 4. Scene ON (same lab file in the ON profile, `bcm1-bounce-leftovers-plr-on`)

Not a clean compare: SUMMARY exact 11 / offset 11 / missing 5 / extra 4, mass 1455 (ROM 27 / ENG 26 SE), PRINTS exact 3 / offset 7. Pre-heal rows are the already-known ON charge-turn terms (the Bounce charge opener -8, the miss print -8, the T2 heal print **-12**, the T3 print **-20** vs the OFF +6 / +7); after the T3 print the ROM plays Bounce's body SE 193 / 141 (ENG has none, `mv340` body lead) and the engine's strike turn diverges (an extra `message`, the foe-KO order). So Scene ON carries a different sign and different terms (the ON heal chain is `general-animation`, not the OFF `move-animation` hold); term A is a Scene OFF term only (`heldItemEffectOffHoldFrames` is the OFF branch). Not diagnosed further.

### 5. Caveats / not done

- Turn 3 in both scenes diverges after the print (ENG `message` @1320 extra; ROM strike SE 13 @1318, faint SE 16 @1465, missing in ENG; ENG hit SE @1491 = +173): an RNG / KO-order divergence of the lab's Bounce strike against a foe already at ~half HP, not timing; do not read the lab past the T3 print (`--span 970:1260`).
- The Scene OFF `PRINTS` line reads exact 6 / offset 4 / missing 1 / extra 2 and SUMMARY SE exact 2 / missing 3: only the span up to the T3 print is meaningful.
- Two samples for the -5 / -6 question (lab, T2 s2230 d5) and only Leftovers after a Bounce-miss (T2: the foe's mv246 miss on a woken Bounce user); Sitrus / a berry, or a miss on a non-semi-invulnerable target, were not tried.

## fpm1 (2026-11-24, measurement only): the lost-focus print row is a rule, not a constant (17 after a printed hit message, 7 after an hp command)

**LANDED by fpl1 (`537d1ba7f`).**

No `src/` or `tests/` change (the engine stays at c22d60e57). Evidence: the fpf1 probes `.integration/evidence/fpf1/p/on/{310-d3,1415-d49,1415-d47,310-d2.base}.cmp.txt` (main tree, git-ignored), plus labCompare runs of `aud250-focuspunch-player-on`, `aud250-focuspunch-opponent-on` (Scene ON) and `mechanic-focus-punch-damaged-off` (Scene OFF) into `/tmp/fpm1` (not kept; the numbers are below). One temporary edit of the constant (16 -> 7) was run engine-only on the three labs and reverted (`git checkout`, tree clean).

**Source rows (`BattleScript_EffectFocusPunch`, battle_scripts_1.s:2260).** `attackcanceler`, `jumpifnodamage BattleScript_HitFromAccCheck`, `ppreduce`, `printstring STRINGID_PKMNLOSTFOCUS`, `waitmessage B_WAIT_TIME_LONG`, `goto BattleScript_MoveEnd`. The lost-focus path is taken when `gProtectStructs[attacker].physicalDmg || specialDmg` (`Cmd_jumpifnodamage`, battle_script_commands.c:9148); `Cmd_attackcanceler` (:915) finishes in one row on this path (no Protect / Snatch / Magic Coat / disobedience). There is no `attackstring`, no `waitstate`, no pause before the print. Each command is one row (`RunBattleScriptCommands_PopCallbacksStack`, battle_main.c:5251, one command per frame while `gBattleControllerExecFlags == 0`).

**Every row between the previous action's `MoveEnd` and the print** (ROM, s310 d3 / s1415 d49, lab aud250 player / opponent, Scene OFF lab; all identical):

| rows after `BattleScript_MoveEnd+0x0` ex0 | what |
| --- | --- |
| 0 | `moveendall` (the row the probe labels `MoveEnd+0x0`) |
| 1 .. 7 | `end` (`Cmd_end`: `gCurrentActionFuncId = B_ACTION_TRY_FINISH`), `RunBattleScriptCommands_PopCallbacksStack` pop to `RunTurnActionsFunctions`, `HandleAction_TryFinish`, `HandleAction_ActionFinished` (next action), `HandleAction_UseMove` (`BattleScriptExecute`) and the callback hand-back: **8** rows to `EffectFocusPunch+0x0` ex0 (s310 d3 548 -> 556, s1415 d49 656 -> 664, the lab 575 -> 583, aud250 opponent likewise). The same gap is 7 or 8 for every next-action script (27 `MoveEnd` -> next-label pairs in the evidence: GiveExp 6, SemiInvulnerable 7, FocusPunch 7 / 8, EffectHit-family 8 / 9); it is the generic action prologue, not Focus Punch's. It is 7 after a charging turn (s1415 d49 Bounce 1552 -> 1559) and 8 after a damaging hit. |
| 8 | `attackcanceler` (`EffectFocusPunch+0x0`) |
| 9 | `jumpifnodamage` (taken to `+0x6`) |
| 10 | `ppreduce` |
| 11 | `printstring` |
| 12 | `waitmessage` first row (`+0xa` ex1 / ex2): 4 rows after `+0x0` in all four windows |
| 13 | **first glyph**: in every lab print row the first glyph is the `printstring` / waitmessage ex row + 1 (FocusPunchSetUp+0x10 154 -> 155, EffectLevelDamage+0x9 257 -> 258, the lost focus 587 -> 588) |

So the lost-focus first glyph is **MoveEnd + 13** (+ 12 when the prologue is 7). Nothing in this path is a wait: no row in the 13 is a `waitstate`, and the text itself (44 rows to `waitmessage` ex0 at +0xa, then the 64-row hold, `MoveEnd` 65 rows after that) is the generic print.

**Why 16 fits both T2 windows but is not a rule.** The engine's command start is not the ROM's `MoveEnd`; it depends on the previous engine command. The engine row of the lost-focus message (the command start) relative to the ROM `MoveEnd+0x0`:

| previous engine command | command start - ROM `MoveEnd` | source row |
| --- | --- | --- |
| a printed hit message ("not very effective" / "super effective"): sprite-visibility pair then the message | **-4** (s310 d3 544 vs 548; s1415 d49 652 vs 656) | ROM hit message print + waitmessage(64) + `tryfaintmon` + `moveendall`; the engine's message hold ends 4 rows earlier than the ROM's `MoveEnd` |
| an `hp` command (a hit with no effectiveness message: Seismic Toss in the labs) | **+6** (lab 581 vs 575; the hp command's tail + sprite-visibility pair end 6 rows after the ROM's `MoveEnd`) | |

Needed lead = 13 - (command start - `MoveEnd`) = **17 after a hit message, 7 after an hp command**. The constant 16 is the first value ( = the ROM `+0xa` ex row, one row before the glyph) for the first case, and is wrong by +9 (print late) for the second.

**Measured, three labs, both scenes (`labCompare.sh --scene auto`, `PRINTS` rows, Focus Punch lost-focus print, ENG - ROM):**

| lab | scene | ROM glyph | ENG at 16 (now) | ENG at 7 (temporary edit) |
| --- | --- | --- | --- | --- |
| aud250-focuspunch-player-on | ON | 588 | 597 (+9) | 588 (+0) |
| aud250-focuspunch-opponent-on | ON | 588 | 597 (+9) | 588 (+0) |
| mechanic-focus-punch-damaged-off | OFF | 357 | 366 (+9) | 357 (+0) |

PRINTS mass for each lab 17 -> 8 (the rest is the generic -4 of plain prints, unchanged); SE summary of the three labs unchanged (3 / 12 / 12), the item rows were not part of these labs. T2 windows: s310 d3 and s1415 d49 are the only lost-focus windows in the 49-seed set and both follow a printed hit message, so the constant has no T2 witness for the hp-preceded case; this is why no T2 scoring caught it. Scene ON and OFF follow the same rows (the OFF lab is +9 at 16 and exact at 7).

**Recipe (for an engine step; not landed).** In `battleResolutionPresentation.ts` the lead for `BattleScript_EffectFocusPunch` messages should depend on the previous presentation command: `17` when the previous command before the sprite-visibility pair is a `message`, `7` when it is an `hp` command (the fpf1 refit plateau 17 at 7,957 vs 7,968 is this first case, consistent with the glyph being the ex row + 1: the T2 SE chains move by +1 and nothing else). For a non-damaged-then-charging prologue (7 rows instead of 8, s1415 d49 Bounce path, no lost focus) the print is not a lost-focus print and the lead does not apply. Acceptance: labs above exact (ENG - ROM 0) with the hp rule, T2 ON 7,968 -> about 7,957, eventsDigest unchanged. Open: the engine's `MoveEnd`-relative start for the message and hp cases differs by 10 rows (-4 vs +6); the 17 / 7 pair absorbs it for this print only, other first rows of a next action after an hp command vs a message may carry the same 10-row spread (not measured here).

## chp1 (2026-11-24): the confusion head's SE 176 spread (+1 .. +4 on T2 s499, -1 on s7295) is three stacked terms, not a phase; recipe named, not landed — LANDED by cfx1 (the MoveEffectConfusion print +2 and the head's 64 + 1; see the cfx1 section)

**LANDED by fpl1 (`8b9cc0b49`), edit L restricted to the confusion head, Scene ON only; H and D as named; cfa1's used-print rows re-derived to 6.**

Scene ON, measurement only (docs / tools). Engine frozen at c22d60e57; every engine edit below was a scratch edit of `src/engine/battleResolutionPresentation.ts`, run, and reverted (`git status` clean; the edit script is `tools/integration/chp1/scratch.py`). Probes: `probe.sh 499 on 13` and `probe.sh --force 499 on 5` (one ROM capture from d5 runs to the battle's end, so every later window reads from it) with `T2K4_DIR=.integration/evidence/chp1 T2K4_T2_DIR=.integration/evidence/t2final-20261124`; s7295 d4 is ssm1's capture (reread). `tools/integration/chp1/rows.py SEED` prints one line per confusion status animation (ROM `MoveUsedIsConfused` rows, ENG message / status starts, SE 176); `labs.sh TAG` re-runs cfa1's six confusion labs engine-only on cached ROM files. Evidence (git-ignored): `.integration/evidence/chp1/`.

### Answer

**No single phase term.** SE 176 = status command start + 3 on both sides (ROM `MoveUsedIsConfused+0xc` ex2 -> SE 3 rows later in all 7 windows; engine status command -> SE 3), so the SE 176 offset is exactly the status command start offset, and that is a sum of two independent terms:

`ENG status start - ROM +0xc ex2 = D1 (head print start) + D2 (+1, constant)`, then the self-hit print has a third, D3 (+1).

| window (Scene ON) | ROM tp edge = `+0x3` ex2 / `+0xc` ex2 / SE 176 | ENG message / status / SE | D1 | D2 | SE 176 |
| --- | --- | --- | --- | --- | --- |
| s499 d7 (first mover, Toxic entry) | 8 / 96 / 99 | 9 / 98 / 101 | +1 | +1 | +2 |
| s499 d8 (same) | 8 / 96 / 99 | 9 / 98 / 101 | +1 | +1 | +2 |
| s499 d11 (first mover, SpeedDownHit entry, u = 5) | 11 / 100 / 103 | 9 / 99 / 102 | -2 | +1 | -1 |
| s499 d13 (second mover, after a Low Kick hp bar) | 186 / 275 / 278 | 187 / 277 / 280 | +1 | +1 | +2 |
| s499 d14 (second mover, after Knock Off's item print) | 401 / 490 / 493 | 404 / 494 / 497 | **+3** | +1 | **+4** |
| s499 d16 (second mover, after a Safeguard print) | 218 / 307 / 310 | 219 / 309 / 312 | +1 | +1 | +2 |
| s7295 d4 (first mover, AllStatsUpHit entry, u = 5) | 11 / 103 / 106 | 9 / 102 / 105 | -2 | +1 | -1 |

(d6 / d10 on s499 are the status-infliction animations of Confuse Ray / Swagger, `MoveEffectConfusion`, min 100: not heads.) The ROM text printer is active 22 .. 27 rows by name length and tp end -> `+0xc` ex2 is 66 in all seven; the engine's message -> status is 89 .. 93, always ROM + 1.

- **D2 = +1 (constant, 7 / 7): `PRE_MOVE_STATUS_ANIMATION_LEAD_ROWS` = 3** (`battleResolutionPresentation.ts:1350`; the `message` hold is glyphs + 64 + 3, `PRE_MOVE_STATUS_ANIMATION_TIMING` 1351, applied by `messageTimingFromSourceProvenance` 1417 to the head's `printstring; waitmessage LONG; status2animation`). The ROM spends tp end + 66 = 64 + 2 (waitmessage completing row, the launch row); sta3's 3 was fitted against a different start convention. It is also what makes the self-hit print read +3 late on s499 d13 (ssm1's "hold +1").
- **D1, first mover (u-dependent):** the engine's head message sits on the stage walk's commit + 9 for every effect entry; the ROM's tp edge is commit + 6 + u + 1 (Toxic entry 8, Hit / SpeedDownHit / AllStatsUpHit entries 11): ohr1's / ecm1's term 1, `u - 2` rows early in Scene ON (`usedMovePrintLeadU` `head = sceneOff && ...`, line ~7660). Scene OFF already holds it; in ON the hold is missing, so u = 5 heads read -2 and the +1 plain-print convention heads (u = 2) read +1.
- **D1, second mover: not a constant, it is the previous action's tail.** ROM `MoveEnd+0x0` -> head print edge is 10 after an hp bar (d13), 9 after a print (d16) and 10 after Knock Off's 2nd print (d14); the engine's `move-animation` (MoveEnd) + 1-2 `sprite-visibility` commands are 17 from the bar end / 11 + 2 / 10 + 1, i.e. +1, +1 and **+3**. The +3 on d14 is the Knock Off item-print tail (ROM `KnockedOff+0xa` ex0 325 -> `HitFromAtkAnimation+0x13` 390 = 65, `MoveEnd` 391, `EffectLowKick` 399 = 8 after, then +0x0 400 / print 401; engine `move-animation` min 11 + the two 1-row commands = 13 vs 10): a Knock Off -> next-action term, not confusion; the labs' second-mover heads (after a confusion infliction print) read -2 / -1 on their own. These are the existing "previous command tail" classes (ihm1 / bcm1 / kse1), not a head rule.
- **D3 = +1 (self-hit print only):** status start -> `DoSelfConfusionDmg+0x7` print is ROM **104** (`+0xc` ex2 -> ex0 100, then `jumpifbyte`, `cancelmultiturnmoves`, `adjustnormaldamage2`, `printstring`) in s499 d13 / d14 / d16 and s7295 d4 (275 -> 379, 490 -> 594, 103 -> 207), the engine's status command is 105 = `PRE_MOVE_CONFUSION_TO_USED_PRINT_ROWS` 5 (`preMoveConfusionToUsedPrintRows`, line 1212, which returns 5 for the self-hit message as well as for the used print). cfa1's 5 is fitted on the Psychic used print (ROM 105 = 100 + 5); the self-hit path is one script row shorter. This is the "its 105 vs 104" of ssm1 section 2.

### Scratch measurements (engine edits reverted; T2 ON mass, `ssm1/t2.sh`; `rows.py` per window)

Edits: **L** `PRE_MOVE_STATUS_ANIMATION_LEAD_ROWS` 3 -> 2; **H** the head's `u - 2` hold also in Scene ON (`usedMovePrintLeadU(..., forHold)` only for the hold, the sound-lead stamp at line ~7823 untouched, ecm1's edit 2); **D** self-hit print 4 instead of 5.

| tree | s499 | s7295 | SE 176 rows (ENG - ROM) |
| --- | --- | --- | --- |
| HEAD | 317 | 228 | s499 d7 / d8 / d13 / d16 +2, d11 -1, d14 +4; s7295 d4 / d5 / d7 -1 |
| L | 291 | 243 | d7 / d8 / d13 / d16 +1, d11 -2, d14 +3; s7295 -2 (worse: u = 5 heads lose the +1 that was hiding the missing hold) |
| L + H | 291 | 226 | u = 5 heads **+1** (d11, s7295 d4 / d5 / d7), the others +1, d14 +3 |
| L + H + D | **288** | **214** | same SE 176 rows; self-hit chain rows 1 earlier (d13 SE 13 -1, SE 148 -2, SE 90 -3: the chain edits of ssm1 section 2 are then needed) |

So with L + H every confusion head's SE 176 is **+1** (the plain-print convention) except the second movers after a tail that is not a head term (d14 +3); the spread +1 .. +4 / -1 is gone. T2 ON s499 + s7295: 545 -> 502 (-43). All 25 seeds were **not** re-scored with the three edits (the background run that was meant to give the all-seed base used the time; `ssm1/all.sh chp1base` ran only on HEAD) and the status-inflicting labs get **worse** with L: cfa1's six labs (HEAD -> L / L + H / L + H + D, summary mass) psychic s1 / s2 / s3 4 / 12 / 12 -> 14 / 10 / 10 (same in all three), psychup s1 / s2 / s3 55 / 78 / 78 -> 50 / 61 / 61. The labs' head is a second mover after a confusion-infliction print (head print -2 / -1 in HEAD, the H hold does not apply), so their used prints read -1 / 0 at HEAD only because D1 (-2 / -1) and D2 (+1) cancel; with L the used print is -2 / -1. cfa1's `PRE_MOVE_CONFUSION_TO_USED_PRINT_ROWS` 5 for the used print was fitted on exactly those labs, so it must be re-derived together with L (the labs say 6 after L + a second-mover head start of 0).

### Recipe (not landed; engine frozen)

1. `PRE_MOVE_STATUS_ANIMATION_LEAD_ROWS` 3 -> 2 **for the confusion head and the asleep head only if their windows agree** (the same constant serves `MoveUsedIsAsleep`; sta3's asleep windows were not re-measured here).
2. ecm1's edit 2: the head's `u - 2` hold in Scene ON (hold only, not the sound-lead stamp).
3. Self-hit print: `PRE_MOVE_CONFUSION_TO_USED_PRINT_ROWS - 1` for `STRINGID_ITHURTCONFUSION` (D3).
4. Then the ssm1 chain recipe (hit SE 2 rows after its command, hit minimum 36, hp tail +2) and the Psych Up S-lead + trail; with 1 - 3 in place the s499 d13 / d14 "+3 late" that made the chain lose +36 is gone, which is what ssm1 asked for.
5. Re-derive cfa1's used-print 5 on the six labs together with 1 (the labs' used print reads -2 / -1 after 1 alone) before landing, and re-run all 25 ON seeds + Scene OFF unchanged (the head hold is Scene OFF's already).

### Not done / caveats

- The all-seed T2 total with 1 - 3 was not measured (time); only s499 and s7295 (-43 together) and the six labs (mixed). The chain + S-lead + trail on top was not re-run on this base.
- The d14 +3 (Knock Off tail -> head) has one window.
- No ROM-side explanation of why the printer's `ex2` row equals the text-printer edge was needed (the two coincide in all 6 s499 windows, `tp` column of `hcr3mProbe`).

## mem1 (2026-11-24): s1914 d2's message -> `MoveEnd` -3 / -4 behind ihm1 item 1 (Scene OFF)

**LANDED by ihl1** (commit `55969d64a`, with crs1: one row per script command after waitmessage + one row of print wait = +2).

Measurement only (docs; no `src/` / `tests/` change, engine frozen at c22d60e57). Probe: `T2K4_DIR=.integration/evidence/ihm1/mem1 T2K4_T2_DIR=.integration/evidence/ihm1/all-base24 tools/integration/t2k4/probe.sh --force 1914 off 2` (the s1914 d2 Shell Bell window of the ihm1 table; engine commit 1024, ROM commit 1074), cross-read against `... probe.sh --force 2 off 2` (s2 d2, the window edit B was fitted on) and the crit-only windows `swt1/p/on/{1028-d15,2230-d11}.cmp.txt`. Rows are frames from the commit; evidence is git-ignored under `.integration/evidence/ihm1/mem1/p/off/{1914,2}-d2.cmp.txt`.

### Result: a source-backed term, not a Shell Bell rule: "the engine's message command is `L + 64`; the ROM adds one row per script command run after `waitmessage`, and one row of print wait"

ROM script (`reference/pokeemerald/data/battle_scripts_1.s:253-268`, `BattleScript_HitFromAtkAnimation`): `datahpupdate` (+0x8) -> `critmessage` (+0xa) -> `waitmessage B_WAIT_TIME_LONG` (+0xb) -> `resultmessage` (+0xe) -> `waitmessage B_WAIT_TIME_LONG` (+0xf) -> `seteffectwithchance` (+0x12) -> `tryfaintmon` (+0x13) -> `BattleScript_MoveEnd` (`moveendall`).

s1914 d2 (ROM row vs ENG command start; the target Pokémon is not fainted, Shell Bell follows):

| step | ROM rows | ENG commands |
|---|---|---|
| hp bar end -> crit print | `+0x8` ex0 194, `+0xa` 195, `+0xb` ex1 196 | `hp` 107 (exact start), `message` (crit, 0.4) 197 (+1) |
| crit message | `+0xb` ex1 196 -> ex0 212 (16 = L 15 + 1), ex0 -> `+0xf` ex1 277 = 65 (64 + the `resultmessage` row); crit -> result 81 | 0.4 -> 0.5 276 = 79 (L 15 + 64): **-2** |
| result message ("not very effective") | `+0xf` ex1 277 -> ex0 303 (26), ex0 -> `MoveEnd+0x0` 369 = 66 (64 + `seteffectwithchance` + `tryfaintmon`); 277 -> 369 = 92 | 0.5 276 -> sprite-visibility 364 = 88 (L 24 + 64), then 2 x sprite-visibility, `move-animation` at 366 vs ROM `MoveEnd+0x0` 369: **-3** at the item chain |

So the -3 / -4 in the ihm1 table is two separate, countable pieces, and neither is in edits A / B:

1. **Crit -> result handoff, -2 (the s1914-only part).** After a `critmessage` print the next print (`resultmessage`) starts L(crit) + 1 (print wait ex1 -> ex0) + 64 + 1 (the `resultmessage` command's own row) = 81 after the crit `waitmessage` row; the engine's crit `message` command lasts L + 64 = 79. Every non-crit result message is exact against this accounting (s2 d2: `+0xf` ex1 125, ENG message 126 = +1, the same +1 the crit message has at its own start: 196 vs 197), so the second message starts 2 rows early only when a crit message precedes it.
2. **Result message -> `MoveEnd`, 3 rows in the ROM (print wait 1 + `seteffectwithchance` 1 + `tryfaintmon` 1), already absorbed by edit B.** s2 d2: ROM `+0xf` ex1 125 -> `MoveEnd+0x0` 216 = 91 vs ENG 126 -> `move-animation` 216 (88 + the 2 sprite-visibility rows) = exact at `MoveEnd`; that is the 4 the lead 9 -> 4 buys. The same 66-row tail (ex0 -> next label) is in the faint tail of the same window (ROM `+0xf` ex0 692 -> `FaintTarget+0x0` 758 = 66) and 68 after a crit message with no result print (ex0 -> `MoveEnd+0x0`: swt1 1028 d15 370 -> 438, 2230 d11 391 -> 459 = 64 + `resultmessage` + `waitmessage` + `seteffectwithchance` + `tryfaintmon`).

Net at the chain start: s2 d2 ENG `move-animation` = ROM `MoveEnd+0x0` (0); s1914 d2 = -3 = -2 (crit -> result, term 1) + -1 (ROM result print 26 rows here vs 25 in the faint tail: one row of ROM jitter on the same text; not a rule).

### Verdict

- Term (source-backed, one window): when a `message` whose `sourceLabel` is `BattleScript_HitFromAtkAnimation` and whose id is the crit message (`STRINGID_CRITICALHIT`) is followed in the same command list by the result message (`STRINGID_SUPEREFFECTIVE` / `STRINGID_NOTVERYEFFECTIVE`), the crit message's hold is 64 + 2 instead of 64 (ROM 196 -> 277 = 81). It sits upstream of the item chain, so it is not specific to Shell Bell: it moves every crit -> result chain (the second print and everything after it), and landing it will move T2 seeds beyond s1914. Predicted effect on the ihm1 landing: s1914 d2's item chain goes from -3 to -1, so edit B's +3 regression on s1914 (19 -> 22) should mostly close, leaving the one-row ROM print jitter.
- Not measured: this was one crit -> result ROM window in the whole evidence tree (the grep over `.integration/evidence/*/p/*/*-d*.cmp.txt` for `+0xb` ex0 followed by `+0xf` ex1/ex2 within 70 rows finds only this one), the term was not applied to a scratch tree, and the all-seed mass of landing it was not run. The ROM side (81 = 16 + 64 + 1) is source-accounted, so before landing re-measure with a second crit -> result window (a lab with a guaranteed crit followed by a super-effective or resisted hit, Scene OFF, no held item) and run `ihm1/all.sh` on the scratch edit; if no second window shows 81, treat it as "no rule" and accept s1914's +3.
- Nothing changed in `src/`, `tests/`, PROGRESS / ISSUES / ROADMAP / PAPERCUTS; npm test / typecheck / build were not run, as the step's prohibitions say (they override the brief's closing "tests and build green" line).

## crs1 (2026-11-24): a second (and sixth) crit -> result window: the ROM is 81 every time, the engine 79 every time (Scene OFF)

**LANDED by ihl1** (commit `55969d64a`, same term as mem1; both scenes).

Measurement only (docs / lab / tool; no `src/` / `tests/` change, engine frozen at c22d60e57). Tool: `tools/integration/crs1Lab.py KIND SEED` writes `tools/battle-lab/crs1-<kind>-s<seed>-off.json` (Scene OFF, level 50, no items, mechanicLab `overrides.parties`; the foe has Seismic Toss in all four slots so its move has no RNG; three turns of A, A). Kinds: `slash` = Snorlax Slash (163) vs Onix, resisted -> "It's not very effective!"; `chop` = Machamp Cross Chop (238) vs Snorlax, weak -> "It's super effective!". Run: `nice -n 10 tools/integration/labCompare.sh --scene off --out .integration/evidence/crs1/<run> --rows crs1-<kind>-s<seed>-off` (evidence is git-ignored; ~13 s per lab). Seed search: engine-only (`b4mEngine.ts`, 3 s) and ROM (labCompare), seeds 1-24 / 1-13 slash and 1-12 chop; a window is an `hp` b1 followed by two `message` commands (engine) or `HitFromAtkAnimation+0xb` followed by `+0xf` (ROM).

### Result: the ROM crit -> result spacing is 81 rows in all 7 ROM windows (6 new + s1914 d2); the engine's is 79 in all 6 engine windows

ROM rows, `+0xb` (`waitmessage` after `critmessage`) ex1 -> `+0xf` (`waitmessage` after `resultmessage`) ex1; the crit print ex1 -> ex0 is 16 rows, ex0 -> `+0xf` ex1 is 65 (64 hold + the `resultmessage` row):

| window (ROM) | result text | `+0xb` ex1 | `+0xb` ex0 | `+0xf` ex1 | crit -> result | result print ex1 -> ex0 | ex0 -> `MoveEnd+0x0` |
|---|---|---|---|---|---|---|---|
| slash s4 turn 2 | not very effective | 852 | 868 | 933 | 81 | 25 (958) | 66 (1024) |
| slash s5 turn 2 | not very effective | 850 | 866 | 931 | 81 | 25 (956) | 66 (1022) |
| slash s11 turn 2 | not very effective | 848 | 864 | 929 | 81 | 25 (954) | 66 (1020) |
| slash s8 turn 3 | not very effective | 1353 | 1369 | 1434 | 81 | 25 (1459) | n/a (capture ends) |
| slash s12 turn 3 | not very effective | 1352 | 1368 | 1433 | 81 | 25 (1458) | n/a (capture ends) |
| chop s6 turn 1 | super effective | 382 | 398 | 463 | 81 | 22 (485) | n/a |
| s1914 d2 (mem1) | not very effective | 196 | 212 | 277 | 81 | 26 (303) | 66 (369) |

The labCompare print rows say the same from the first glyph: slash s4 ROM crit print 853, result print 934 (81).

Engine (same lab files, engine run; the `message` commands after the `hp` command): slash s2 849 -> 928, slash s5 1353 -> 1432, slash s13 852 -> 931, chop s2 / s5 / s11 383 -> 462: **79 each** (L 15 + 64). Chop s6's ROM crit print is at 383 and the engine's chop crit (seeds 2 / 5 / 11) is also at 383 (turn 1, same lab geometry), so the two sides line up on the crit and the result lands at ROM 464 vs ENG 462: -2.

So the -2 is not a one-window artifact: it holds on resisted and super-effective results, in turns 1-3, for six different seeds on the ROM, and it is the same 16 + 65 as source accounting (mem1) predicts. The result print itself (ROM ex1 -> ex0 22 / 25 / 26 rows by text) and the 66-row tail to `MoveEnd` are as mem1 described, so the rule is only the one term: the crit message's hold is 64 + 2 when the next message in the list is a result message.

### Verdict: the 81 holds -> the rule is ready to land

- Term (ready): `message` for `STRINGID_CRITICALHIT` in `BattleScript_HitFromAtkAnimation` followed by a result message (`STRINGID_SUPEREFFECTIVE` / `STRINGID_NOTVERYEFFECTIVE`) holds 64 + 2 (ROM crit `+0xb` ex1 -> `+0xf` ex1 = 16 + 65 = 81 vs engine L + 64 = 79). Not item-specific; also applies to the no-item labs above. The crit message with no result message (neutral crit) is unchanged: its 68-row tail (mem1) is a different term.
- Land it with the ihm1 check from mem1: run `ihm1/all.sh` on the scratch edit; predicted effect on s1914 d2 is item chain -3 -> -1, and every T2 crit -> result window moves 2 rows. The new labs (`crs1-slash-s{4,5,8,11,12}-off`, `crs1-chop-s6-off` have the ROM crit; `crs1-slash-s{2,5,13}-off`, `crs1-chop-s{2,5,11}-off` have the engine crit) are the regression set: after the edit the engine crit windows should read 81, which labCompare shows as the result print -2 -> 0 against the ROM windows of the same lab geometry.
- Side finding (not investigated, not part of this term): the ROM and engine do not crit on the same seed in these labs (ROM slash crits on seeds 4 / 5 / 8 / 11 / 12, engine on 2 / 5 / 13; ROM chop on 6, engine on 2 / 5 / 11), so a per-seed same-window ROM / ENG pair does not exist here; the comparison above is by lab geometry. Slash seed 5 even crits on the ROM in turn 2 and in the engine in turn 3. The crit-roll RNG alignment in labs is a separate question from message timing.
- Nothing changed in `src/`, `tests/`, PROGRESS / ISSUES / ROADMAP / PAPERCUTS; npm test / typecheck / build were not run, as the step's prohibitions say (they override the brief's closing "tests and build green" line).

## lrl1 (2026-11-24): lrm1 + ecm1 landed (ts lane, both scenes); cfm1's test half fails as written and is not landed

Two commits on `a952017d5` (engine base `c22d60e57`), presentation / sound timing only; census eventsDigest identical.

### lrm1 (`bc9cbcfad`, `src/engine/battleResolutionPresentation.ts`, `battleEndSounds.ts` comment)

- `LOSS_RECALL_LEAD_FRAMES` 20 -> **24** (target faint and end-of-turn faint). The loss `switch-out` command now picks its lead from the faint chain (`lossRecallSwitchOut`): **24** default; **22** `LOSS_RECALL_EXPLOSION_LEAD_FRAMES` when the faint is `BattleScript_FaintAttacker` after a `B_SCR_OP_TRYEXPLOSION` (Explosion / Self-Destruct); **20** `LOSS_RECALL_ITEM_CHAIN_LEAD_FRAMES` when an `animation` event sits between the faint and the recall (held-item chain, aud252: s1914 d13 / s2230 d23 stay put).
- The Explosion lead moved from the effective 20 to 22 (the doc recipe's 22): the Explosion labs went -2 -> 0.
- Labs (SE 15 = SE_BALL_OPEN, ENG - ROM): `lrm1-loss-targetfaint-{off,on}` -4 -> **0**, `loss-terminal-explosion-dusclops-off` -2 -> **0**, `aud241c-loss-expl-on` -2 -> **0** (evidence `.integration/evidence/lrl1/lab-lrm1/`).
- T2 (`rescoreAll.sh` + `soundScoreboard.py`; base = the final-engine `t2final-20261124`, src unchanged since `c22d60e57`): **ON 6,186 -> 6,118 (-68; exact 3,598 -> 3,610), OFF 597 -> 537 (-60; exact 897 -> 911)**, 0 missing / 0 extra in both (recipe expected -124; got -128).
- Pins re-read and moved: `tests/lrc1LossRecall.test.ts` A -> SE_BALL_OPEN 24 -> **28** (ROM A -> SE 15 on a target faint, labs `lrm1-loss-targetfaint-*`, 3157 -> 3185 / 5957 -> 5985); `tests/aud241cBattleEndSounds.test.ts` loss `describeWindow` deltas `[0,0,4,0,0,0,0,0]` (that stage is a Seismic Toss **target** faint, ROM A + 28, while its ROM fixtures are the player's Explosion at A + 24; the Explosion path is pinned by the labs, not this stage).

### ecm1 (`2681af30d`)

- Scene ON ConfusedNoMore -> next print: the message after `BattleScript_PrintConfusedNoMore`'s head gets the OFF `u - 2` action-dispatch hold (`usedMovePrintLeadU(..., forHold = true)` with the NoMore label) and `CONFUSION_NO_MORE_OFF_USED_PRINT_TIMING` (hold 64 + 5 = 69) in ON as well. Only the NoMore label: the confusion head and InLove in ON are untouched (unmeasured).
- T2 ON on top of lrm1 (25 seeds): **6,118 -> 5,895 (-223; exact 3,610 -> 3,614)**, 0 missing / 0 extra; s8108 d12 (Dig after ConfusedNoMore, flagged for re-probe) -9. OFF unchanged by this edit. Lrl1 total: **ON 6,186 -> 5,895 (-291), OFF 597 -> 537 (-60)**.
- Pin: `tests/ohs1PreMoveOffHeads.test.ts` `commandRows(name, scene)` + an ON message with hold 69 in `hpf4m-confuse-on` (ROM: ConfusedNoMore print -> used print 64 + 5, as OFF `hpf4m-confuse-off`).

### cfm1 (test half): not landed

Dropping the OFF-hold normalisation (71 -> 67 for STRINGID_PKMNISCONFUSED, and the now-redundant 69 -> 67 for ConfusedNoMore) and `cfa1PreMoveConfusionRows` from `tests/sa125StatusAnimationCommand.test.ts` and `tests/sag130StatusSeGate.test.ts` fails both: sa125 seed 7 CONFUSION `a.length` **105, expected 100**; sag130 seed 3 #3 CONFUSION **105, expected 100** (the first failing assertion of each, `a.length`; the `ON - OFF` assertion after it was not reached). So the ON status-animation command's own length carries cfa1's `PRE_MOVE_CONFUSION_TO_USED_PRINT_ROWS = 5` on the pre-move path, not only the tests' OFF normalisation; per the brief, no `src/` change for it and both tests were restored unchanged. The source identity (100) vs the ROM probe (100 from `return` on, cfm1) still needs the engine's 5 rows moved to where the ROM has them (print -> used print, the chp1 recipe re-deriving cfa1's 5), which is a src change for a later step.

### Acceptance

- Census 0..199 both scenes, `a952017d5` vs HEAD: eventsDigest + error identical **200 / 200 ON and OFF**, type-sequence changes 0 (ON 119 / OFF 104 battles have changed commands). Evidence `.integration/evidence/lrl1/census` (tree copies deleted).
- Tests: all 259 test files importing `battleResolutionPresentation` / `battleEndSounds` plus `randomRoundSoak*` and `lbrd`: 259 / 259 files green (2,413 tests); `test:gate` 360 files / 2,839 tests green; `typecheck` 0; `build` 0. No residual SELF-DESTRUCT / EXPLOSION / LOSS_RECALL / NoMore pins found beyond the ones re-pinned above.
- Left: cfm1's source-side move (above); the ON confusion head / InLove holds; ssl1 / mhl1 moves untouched.

## fpl1 (2026-11-24, ts lane, Scene ON first, OFF checked): fpm1 + chp1 + ssm1 Psych Up chain landed (T2 ON 5,895 -> 5,835, OFF 537 unchanged) — chp1's head hold (66) and the Psych Up aud249 / livePrep16 pins reconciled by cfx1

Three commits on master, no push: `537d1ba7f` (fpm1), `8b9cc0b49` (chp1), `51a5d3d23` (ssm1 chain). Presentation / sound timing only: census 0..199 eventsDigest + error identical 200 / 200 in both scenes after each of chp1 and ssm1 (OFF: 200 / 200 battles command-identical; ON: 66 / 58 battles with changed command timing). Evidence (git-ignored): `.integration/evidence/fpl1/`.

### What landed

- **fpm1** (`FOCUS_PUNCH_LOST_FOCUS_AFTER_MESSAGE_ROWS` 17 / `_AFTER_HP_ROWS` 7, `focusPunchLostFocusPrePrintRows`): the lost-focus print lead is 17 after a printed hit message and 7 after an hp command. Focus Punch labs: print +9 -> 0 on the hp-preceded case (fpm1 section table), T2 ON 5,895 -> 5,884 (-11).
- **chp1** (Scene ON only): the "is confused!" head holds 64 + 2 = 66 (`PRE_MOVE_CONFUSION_STATUS_ANIMATION_LEAD_ROWS` 2, ROM tp end -> `+0xc` ex2 = 66 in the seven T2 s499 / s7295 windows; the asleep head keeps sta3's 3, Scene OFF keeps 64 + 3), the confusion head shares the ConfusedNoMore `u - 2` print lead rule (`usedMovePrintLeadU`), `PRE_MOVE_CONFUSION_TO_USED_PRINT_ROWS` 5 -> 6 (used print) and 4 for the self-hit print (ROM `DoSelfConfusionDmg` 104, was 105). cfa1's six labs (summary mass, before -> after): psychic s1 / s2 / s3 4 / 12 / 12 -> 10 / 6 / 6, psychup 55 / 78 / 78 -> 61 / 72 / 72. T2 ON alone 5,884 -> 5,901 (+17): s7295 d4 / d5's self-hit chain is ssm1's term below. The six labs' head is a second mover after the infliction print, whose head print / SE 176 (-1) is not part of this rule.
- **ssm1 Psych Up chain** (Scene ON only): the self-confusion `hit-animation` is 36 rows (`SELF_CONFUSION_HIT_ANIMATION_TIMING`), its SE 13 is 2 rows after the command start (`battleHitSounds.ts`), the bar after it holds 2 more rows (`SELF_CONFUSION_HP_TAIL_EXTRA_ROWS`); Psych Up 244 joins `LEAD4_S_LEAD_MOVE_IDS` and the -1 trail table. Labs: cfa1 psychup 61 / 72 / 72 -> 6 / 17 / 17, psychic unchanged (10 / 6 / 6), `ztl1-psychup-player-on` 14 and `prep16-hist-psychup-player-after-swordsdance` 30 unchanged. T2 ON 5,901 -> 5,835 (-66: s7295 168 -> 141, s8108 515 -> 480, s165 -6, s6 -5, s2 -2; s499 +6, s5569 +3).

### T2 (rescoreAll + soundScoreboard, mass; 0 missing / 0 extra throughout)

| Step | ON | OFF |
| --- | --- | --- |
| start (ecm1, `2681af30d`) | 5,895 | 537 |
| fpm1 | 5,884 | 537 |
| chp1 | 5,901 | 537 |
| ssm1 chain | **5,835** | **537** |

### Pins moved (each read from Received)

- `sa125StatusAnimationCommand` / `sag130StatusSeGate`: the OFF confusion head is read at the ON 66 (was 67); the cfa1 exception now accepts extra 4 (self-hit) or 6 (used print), `ON - OFF = gate + controller rows + extra` unchanged. cfm1's drop of the exception was tried again and **not possible**: the 6 / 4 rows are still inside the ON status command (ON command length 106 / 104 vs 100 without them), so the exception stays.
- `sta3PreMoveStatusTiming`: aud242f swagger confusion window: message hold 66 and status start - message start = launch - print - 1 (ROM print 630 -> launch 720 = 90, engine 89 + the same 1-row plain-print convention as hcr2); the asleep window (aud242g, 93) keeps 3.
- `sst1SandstormContinues` (seed-44 trajectory, not a ROM frame): 5 sandstorm end turns inside the 120000-frame cap (was 6); per-turn ROM values unchanged (SE +88, print 264 / 264 / 258 / 258 / 258).

### Named play changes (ROM-faithful, Scene ON only)

The "is confused!" head and the used / self-hit print after it are 1 .. 2 rows earlier / later as above; the self-confusion hit blink and its bar hold are 1 and 2 rows longer, Psych Up's body sounds shift by the S-lead. Older recorded games replay on their own build.

### What is left

- The labs' second-mover confusion head (after an infliction print): head print -2 / -1 and SE 176 -1 (psychup labs still 6 / 17 / 17, psychic 10 / 6 / 6).
- s499 d13 / d14 and s5569 are the only seeds that moved up (+6 / +3): the head's remaining +1 .. +3 after a tail that is not a head term.
- cfm1: the exception in sa125 / sag130 stays until the ON command no longer carries the 6 / 4 rows (they belong in the head hold / print lead).
- ssl1 (Supersonic / Belly Drum) and mhl1 (multi-hit) untouched.

## mhl1 (2026-11-24): the mhm1 and lpm1 recipes landed (Scene ON, presentation / sound timing only)

Base master a952017d5 (engine c22d60e57). Two commits, one per recipe: `a2a0314e3` (mhm1) and `f717d455f` (lpm1), plus a comment commit; evidence `.integration/evidence/mhl1/` (git-ignored). No battle-rule / damage / RNG / event-order change.

**1. mhm1 (labs hit counts 127 / 213 / 345 -> 0 / 9 / 6).** `MHS1_SHAPE_A_MOVE_IDS` += 41 (Twineedle), 42 (Pin Missile), 350 (Rock Blast) (the supervisor's note had 41 / 42 swapped; the ids in the section are right); `MULTI_HIT_LOOP_LEAD_TRIM_7_MOVE_IDS` = {41, 42, 350} gives `BattleScript_DoMultiHit` trim 7 for them (Bonemerang 155 keeps 5, Triple Kick keeps 8: `multiHitLoopHitLead`). Test mirror `tests/helpers/iu120Rows.ts` `SHAPE_A_RULE_IDS` += 41, 42, 350 and `SHAPE_A_LEADS` 15 for them. Labs (`labCompare.sh`, ROM captures reused from the base run), mass before -> after: Pin Missile s2 / s29 / s213 127 / 213 / 345 -> 0 / 9 / 6; Rock Blast s13 / s29 / s230 69 / 135 / 240 -> 3 / 12 / 9; Twineedle `mhs1-twineedle-pfirst-on` 134 -> 5 (the section estimated 11); Bonemerang 2 -> 2, Triple Kick 36 -> 36 (unchanged). T2 ON: **no change** (6186 / 3598 exact before and after: the 25 seeds have no Twineedle / Pin Missile / Rock Blast window, as the t2k9 table already said), 0 missing / 0 extra. These labs are the only measure.
Pins that moved (each now matches the ROM lab's hit row): `tests/animation/livePhysical2bMoveAdapters` Pin Missile body ages (hit 1 lead 15, hits 2+ lead 12: the labs' `bodyLeadFrames`), `tests/animation/livePrep10MoveAdapters` Rock Blast bodies (111 / 108 / 108 = 101 + 10 / + 7 / + 7), `tests/hit1MoveHitTiming` seed 363 Twineedle effectiveness gap [56, 56] -> [65, 62]. The last is **not a ROM row**: the play loop reads the audible SE's emission tick, which stays on the pre-lead sound clock (the same play-vs-stamp gap section 4 names for the landed Triple Kick / Bonemerang / Spike Cannon bodies); the stamped lab / T2 rows are exact (ROM 56). The hit itself is now on the ROM row in play (the audible SE did not move: it is 9 rows early in play both before and after).

**2. lpm1 (landing patch applied as is, items 1 and 2).** `LSE4_WINDOW_SHORT_ROWS` += 295, 324 (Luster Purge / Signal Beam window +1: hit SE 401 / 213, hp row 249 on the ROM row); the Thunderbolt `gThunderboltOrbSpriteTemplate` one-frame wall-clock lag in `tools/extract/extract-anim-sound-timing.ts`, `src/data/gen/anim-sound-timing.json` regenerated (the extractor reproduces the committed file byte for byte; `battleSoundTable.ts --check` current). The Thunderbolt lag is a D4 faithful-timing case, recorded in `docs/faithful-timing-policy.md` ("mhl1 / lpm1": sound-table only, no count change in the 276 buckets, dominant-phase evidence = the 3 Thunderbolt labs). Labs mass before -> after: Luster Purge mechanic player / opponent 2 / 2 -> 0 / 0, aud262 player 1 -> 0, aud262 opponent 27 -> 25, hsw1 Luster Purge 19 -> 14; Signal Beam hsw1 10 -> 6, mechanic player / opponent 8 / 16 -> 8 / 14; Thunderbolt aud242b 4 -> 1 (the left row is the faint SE 16, not Thunderbolt), mechanic player / opponent 93 / 17 -> 90 / 14 (ROM-only rows stay missing). T2 ON (`rescoreAll.sh` + `soundScoreboard.py`, 25 seeds): mass **6186 -> 6158 (-28)**, exact 3598 -> 3623, offset 2279 -> 2254, 0 missing / 0 extra (as the section predicted). T2 OFF (24 seeds): 597, 897 exact / 236 offset, unchanged (0 / 0).
Pins that moved: `tests/apx221PresentationGateApproximate` Signal Beam 324 window 156 -> 157 (ROM hit SE 213, hp 249 = the lab); `tests/animation/liveProfileMoveAdapters` Signal Beam routes (145-row body + one window-short row, via `tests/helpers/iu120Rows.ts` `SHAPE_A_WINDOW_SHORT_ROWS` 295 / 324, test-side copy of the production map). No Luster Purge or Thunderbolt test pinned the moved rows (Thunderbolt's ROM fixtures aud242b / aud242e still pass).

**Census** (`lsd194Census.sh` shards 0 1 = seeds 0..199, base a952017d5 vs HEAD 4523e0432; `rst197CensusDelta.py --digest`; tree copies deleted): Scene ON eventsDigest + error identical 200 / 200, 0 type-sequence changes, 8 battles change command timing; Scene OFF eventsDigest + error identical 200 / 200, byte-identical shards 2 / 2.

**Tests / gates.** Every `tests/` file naming the moves (Pin Missile / Rock Blast / Twineedle / Luster Purge / Signal Beam / Thunderbolt, ids via the `iu120Rows` importers), `aud242*` / `aud248*` / `aud259` / `aud241b` / `fam1*` / `apx22*` / `tl204` / `lbrd` / `randomRoundSoak*`, 112 + 51 + 18 files: only the pins above moved, no `randomRoundSoak` / `lbrd` trajectory pin moved. `npm run typecheck` clean, `npm run test:gate` 360 files / 2839 tests green, `npm run build` green (code under test: tree 93ddff99a at HEAD 38f4c2407, the last `src` change is the comment commit 4523e0432).

**Left.** (a) Section 4's play sound clock for the shape-A multi-hit ids (hit 1 emission is `lead - 7` rows early in play; hits 2+ need separate handling). (b) The ROM tail after the last hit (57 + damage; engine +0..+3, follows the damage). (c) Thunderbolt mechanic labs' ROM-only rows (a foe action the engine stage does not play). (d) lpm1 item 3 (Scary Face / stat SE rows) has no rule.


## ssl1 (2026-11-24): ssm1 Supersonic and stm1 Belly Drum recipes landed (S11 sound timing, ISSUES #219)

Two commits, presentation / sound timing only. Census 0..199 on both scenes: eventsDigest and error identical 200/200 (tree copies deleted).

- **ssm1 Supersonic (48)**: `C_LEAD_WINDOW_ADJUST` [48, 28] + `C_LEAD_SOUND_CLOCK_LEADS` [48, 4], so Supersonic is in the c-lead class (its Cmd_end SE-wait tail row is therefore 0). Guard: `BattleScript_EffectConfuse` checks Own Tempo / Substitute / already-confused before `attackanimation`, so those paths never play the animation and the engine emits no Supersonic move-animation command; the tail cannot apply (pinned by `tests/ssl1Supersonic.test.ts` with `tools/battle-lab/ssl1-supersonic-owntempo-on.json`). labCompare on the two ttf1 Supersonic labs: 144 / 150 -> 0 / 2 (the brief said 144 / 155; 150 is what the baseline measured). `psychup-selfhit-slead.patch` is NOT landed and stays held.
- **stm1 Belly Drum (187)**: `hpPrintTailTiming` accepts PRINTSTRING as the follower (`datahpupdate`, print, preceded by `healthbarupdate` / `waitanimation` / `attackanimation`) with tail 3 on both scenes, plus `LIVE_MOVE_LEADLESS_TAIL_ROWS` [187, 3] (ON). stm1-bd-rockslide-on mass 126 -> 0 (ON), 3 -> 0 (OFF); stm1-bd-dig-on SE mass 40 -> 10; prep11-audit-golem-prep5-belly-drum-player 20 -> 14; mechanic-belly-drum-* 258 / 804 unchanged (player-lab prints 88 -> 82). The stm1 Dig d11 and SD-vs-Light-Screen items are untouched.
- **Ghost Curse (named ROM-faithful play change)**: `BattleScript_DoGhostCurse` shares the pattern; it improves in all 6 ON labs and the OFF lab (print mass 12 / 3 / 9 -> 0), so it is not excluded. Census: 2 changed battles (seeds 40, 133, Dusclops Ghost Curse hp command floor 28 -> tail 3), events identical.
- **T2** (`aud249Rescore.sh`): ON mass 6,186 -> 6,038 (Supersonic) -> 5,912 (both); ON exact 3,598 -> 3,616 -> 3,637; OFF mass / exact 597 / 897 unchanged. 0 missing / 0 extra.
- **Pins moved**: `hit1MoveHitTiming` Supersonic row removed from the Cmd_end SE-wait table (c-lead now, ROM row = ttf1 Supersonic labs); `aud262MoveAnimSounds` presentheal-player constant offset 2 -> -4 (the fixture stages foe hp through the Belly Drum script, now on the ROM's print tail); `tests/helpers/iu120Rows.ts` mirrors (`C_LEAD_RULE_IDS` 48, `IU120_BODY_RULES` [48, cLead(6, 28)], `HIT1_CMD_END_SE_WAIT_ROWS` 48 removed, `LIVE_MOVE_LEADLESS_TAIL_ROWS` [187, 3]).
- **Tests**: every importer of the changed files, `randomRoundSoak*`, `lbrd` and `npm run test:gate` (360 files / 2839 tests) green; typecheck and build green. Evidence: `.integration/evidence/ssl1/`.

## msc1 (2026-11-24): the shape-A multi-hit play sound clock (mhm1 section 4 LANDED; Scene ON, presentation / sound timing only)

Base `fold-20261124a` (a0ca1c70e). Mechanism commit `3bc07c8cf`; evidence `.integration/evidence/msc1/` (git-ignored). No battle-rule / damage / RNG / event-order change.

**Where the stamp and the emission diverged.** For a plain body with kernel lead L >= 4, `usedMoveBodySoundLeadOf` stamps `e.frame = tick - (7 - L)`, i.e. the lab / T2 row is `L - 7` later than the tick that emitted the SE, while the table clock (`liveMoveSourceAge`, calibrated on a 7-row lead) does not move with the presented lead. The hit and the effectiveness SE do move with it. Labs and T2 read the stamp (exact); the audio player hears the tick, so the body SEs played `L - 6` rows early against the hit: Twineedle seed 363 effectiveness 65 / 62 after SE 160 (ROM 56). Hits 1 (L 15) and 2+ (L 12) are the same shift on the same clock: the earlier "hits 2+ need separate handling" came from keeping the u-dependent stamp lead (`min(u - 2, 2)`), which moved their stamps by one.

**Fix (one mechanism, no per-move constants).** `MHS1_SHAPE_A_MOVE_IDS` bodies (Triple Kick 167, Bonemerang 155, Spike Cannon 131, Pin Missile 42, Rock Blast 350, Twineedle 41; every hit with lead >= 4): `lse2BodySoundAgeShift` returns `lead - MHS1_BODY_SOUND_CLOCK_LEAD (6)`, so the emission moves with the lead, and `usedMoveBodySoundLeadOf` returns `MHS1_BODY_SOUND_TICK_LEAD (1)` (emission = stamp + 1, as the hit / effectiveness SE `USED_MOVE_SOUND_LEAD`). Stamp = emission + (lead - 6) - 1 = emission_old + (lead - 7): **every stamped row is unchanged**. Measured in play on seed 363 (effectiveness gap; it depends only on the shift): `lead - 7` -> 57, `lead - 6` -> **56 (ROM)**, `lead - 5` -> 55; hit 2 reads the same as hit 1 at each value.

**Numbers.**
- Labs (`labCompare.sh`, 10 labs `mhs1-{triplekick,bonemerang,twineedle}-pfirst-on`, `aud242r-spikecannon-player-on`, `mhm1-pinmissile-s{2,29,213}-on`, `mhm1-rockblast-s{13,29,230}-on`), mass before -> after: **36 / 2 / 5 / 5 / 0 / 9 / 6 / 3 / 12 / 9 -> 36 / 2 / 5 / 5 / 0 / 9 / 6 / 3 / 12 / 9** (all ten tables byte-identical: the stamp is unchanged by design).
- T2 Scene ON (`rescoreAll.sh` + `soundScoreboard.py`, 25 seeds): mass 5867 -> 5867, exact 3639 -> 3639, offset 2238, 0 missing / 0 extra (the seeds have no Twineedle / Pin Missile / Rock Blast window; their Triple Kick / Bonemerang rows are stamped, so unchanged). Scene OFF not touched.
- Play (what the audio player hears): `tests/hit1MoveHitTiming` seed 363 Twineedle effectiveness [65, 62] -> **[56, 56]** (ROM 56 on 30 / 30); new pin seed 2 Rock Blast 193 -> 131 -> effectiveness **27 / 80** (the ROM lab `mhm1-rockblast-s13-on` rows 83 / 110 / 163; the same test fails at the base). The Fury Swipes seed 25 pin is unchanged ([49, 40, 40, 40, 40]: Fury Swipes 154 is not an MHS1 id; its hit 1 is still 9 rows early on the pre-lead clock, left). Triple Kick / Bonemerang / Spike Cannon / Pin Missile do not occur in the soak's seeded players (scan: coverage-fight 1..130, winning-coverage 1..40: Twineedle and Rock Blast only), so their audible rows follow by the same code path and are covered by the stamped labs / aud242r only.
- Census 0..199 (`lsd194Census.sh` shards 0 1, a0ca1c70e vs 3bc07c8cf, `rst197CensusDelta.py --digest`; tree copies deleted): Scene ON eventsDigest + error identical 200 / 200, 0 type-sequence changes, 0 command changes; 6 battles differ in the sound-lead / soundAnim fields (the stamp lead of these bodies is 1 instead of `7 - L`) and 1 battle (seed 179, Rock Blast) has its audible SE ticks 9 rows later; Scene OFF byte-identical 2 / 2.

Pins that moved: `tests/hit1MoveHitTiming` seed 363 [65, 62] -> [56, 56] (ROM 56). Pin repaired that mhl1 left stale (it failed at the mhl1 base too): `tests/playableContactAnimationLifecycle` Twineedle bodies 69 rows -> 85 / 82 (hit 1 lead 15 + tail, hit 2 lead 12 + tail: `hpd4BodyRows(41)` / `hpd4BodyRows(41, 12)`, the labs' `bodyLeadFrames`). No `randomRoundSoak*` / `lbrd` / `aud242*` / `aud248*` / `aud259` / `aud241b` / `apx22*` / `fam1*` pin moved.

**Left.** Fury Swipes (154) hit 1 and the other shape-A lead bodies that are not MHS1 ids keep the pre-lead emission (Fury Swipes seed 25 reads 49 for hit 1, ROM 40): the same rule would apply to any plain lead >= 4 body but moves their stamps' `min(u - 2, 2)` terms and was not measured. The ROM tail after the last hit (mhl1 left (b)) and the Thunderbolt labs' ROM-only rows are unchanged.


## tnl1 (2026-11-24): the tnm1 recipes C (move-inflicted status next action) and B (Rest -> Chesto chain) landed (both scenes, presentation / sound timing only)

Two commits, `src/engine/battleResolutionPresentation.ts` only (plus test pins); no battle rule / damage / RNG / event-order change (census 0..199 eventsDigest + error identical 200 / 200 in Scene ON and Scene OFF, base a0ca1c70e vs b37a4d468, `rst197CensusDelta.py --digest`). `STATUS_ANIMATION_ADDED_ROWS` is unchanged. fpl1 / msc1 were not touched.

**C (bb5ba6889), ROM-faithful play change "move-inflicted PSN / TOX / BRN / PRZ next action".** Keyed on the print / status-animation / icon's script label (`BattleScript_MoveEffect{Poison,Toxic,Burn,Paralysis}`, `statusanimation; print; waitmessage LONG; goto BattleScript_UpdateEffectStatusIconRet`): status-animation +2 rows (Scene ON), print hold 64 -> 65, `status-icon` 1 -> 2 rows (ON and OFF). Sleep (`MoveEffectSleep` falls through to the icon: different shape) is not claimed. The tnm1 recipe pointed at the stat-print launch branch for the hold; that branch is for Flatter / Swagger, so the hold is keyed on the source label in `messageTimingFromSourceProvenance`.

**B (b37a4d468), ROM-faithful play change "Chesto Berry cure after Rest".** Keyed on `BattleScript_BerryCureSlpRet` (the MoveEnd status write whose next event is that script's HELD_ITEM_EFFECT animation): the `status` command lasts 26 (was 32; ROM `MoveEnd+0x0` -> A0 is 4 rows) while the HELD_ITEM_EFFECT command keeps the 192 minimum the 32-row status gave (`HELD_ITEM_EFFECT_AFTER_STATUS_NOMINAL_PRESENTED` 32), the berry print holds 65, the `status-icon` after it 12 rows (ROM `+0xf` 1744 -> `MoveEnd+0x6` 1747 -> next print 1756). The Cheri-after-hit path (`BerryCurePrzRet`, status 32) is unchanged: hie1-cheri-on mass 10 before and after, hie3 pins unmoved by B.

**Labs (labCompare, mass = sum |ENG - ROM|; base -> after C -> after B).**

| lab | base | C | B |
| --- | --- | --- | --- |
| gsp3-toxic-player-on / foe-on | 46 / 44 | 18 / 12 | same |
| gsp3-willowisp-player-on / foe-on | 21 / 25 | 3 / 3 | same |
| gsp3-toxic-player-off / willowisp-player-off | 2 / 2 | 0 / 0 | same |
| b4m-thunderwave / stunspore (print rows) | | ON print "ROM 4 / ENG 3" left | same |
| gsp3-sleeppowder-player-on / foe-on | 4088 / 4 | unchanged (not claimed) | same |
| fkt1-kotoxic-on | | 154 (later -20 = missing mv33 body) | same |
| tnm1-rest-chesto-player-on / opponent-on (ON) | 36 / 36 | 36 / 36 | **0 / 0** |
| tnm1-rest-chesto-player-on / opponent-on (OFF) | 7 / 7 | 7 / 7 | 5 / 5 |
| hie1-cheri-on / hie1-cheri-off (ON) | 10 / 6 | 10 / 6 | 10 / 6 |

Scene OFF Rest -> Chesto: berry print -> next print is exact (122 = 122) after Part 2; the berry print itself stays +5 (OFF `status` 35 + `move-animation` 9, a separate OFF term).

**T2 (`rescoreAll.sh` + `soundScoreboard.py`, evidence `.integration/evidence/tnl1/t2-{base,c,b}`).**

| scene | step | exact | offset | missing | extra | mass |
| --- | --- | --- | --- | --- | --- | --- |
| ON | base | 3639 | 2238 | 0 | 0 | 5867 |
| ON | after C | 3687 | 2190 | 0 | 0 | 5551 |
| ON | after B | 3703 | 2174 | 0 | 0 | 5463 |
| OFF | base | 911 | 222 | 0 | 0 | 537 |
| OFF | after C | 912 | 221 | 0 | 0 | 529 |
| OFF | after B | 912 | 221 | 0 | 0 | 529 |

C -316 (ON) / -8 (OFF), B -88 (ON, the tnm1 estimate was -114) / 0 (OFF: no Rest + Chesto window).

**Moved pins (each names its ROM row).** sa125 / sag130 / gaf140 / factoryRoundBattleOrchestrator (Toxic / Paralysis print and status-animation rows; shared Taunt / Torment helper keeps hold 64) / btn1 / btn2 (Static print hold 64 + 1: `MoveEffectParalysis+0xa`) / fkt1 (`fkt1-kotoxic-on` SE 16 883 -> 887, box 902 -> 906, ROM print 369 / next print 484 exact) / hie3 (`hie3-cheri-on` commandStart 749 -> 753, drift 2 -> -2: the Thunder Wave print is ROM 606 exact, the cure berry's first SE is 739 vs ROM 737 because the berry epoch after a status receipt is the B term, not this one; equal lab mass) / ais2 md5 fixture (rows shifted, same md5s) / trn178 (Toxic icon 2 rows; off108 interior residual -2 -> 0) / sa125 SA3 (berry status 26). New pin: `tests/tnl1RestChestoChain.test.ts` (ROM MoveEnd+0x0 / print / next print rows of both Rest -> Chesto labs).

**Verification.** All test files importing `battleResolutionPresentation.ts` plus `randomRoundSoak*`, `lbrd`, and the files naming the status / berry rows: 476 files green; `npm run typecheck` clean, `npm run test:gate` 360 files / 2839 tests green, `npm run build` green.

**Left.** (a) The Toxic lab's tick SE +1 (known tick term) and Thunder Wave print "ROM 4 / ENG 3". (b) The Sleep Powder shape (`MoveEffectSleep` falls through to the icon; 4088 on the player lab is the missing multi-row move body, not this rule). (c) The Scene OFF berry print +5 after Rest (`status` 35 + `move-animation` 9). (d) hie3-cheri's first SE +2 (739 vs 737), the cure berry after Thunder Wave: the berry epoch there (Cheri after a move-inflicted status) is a separate term from the Rest -> Chesto one.

## ihl1 (2026-11-24): ihm1 + mem1 / crs1 + bcm1 term A landed (Scene OFF T2 529 -> 475); bcm1 term B not landed

All in `src/engine/battleResolutionPresentation.ts`, one commit per mechanism, Scene OFF unless named.

- **ihm1** (`7bd12062e`): the Shell Bell heal after an effectiveness message: the hit's hp command has no floor (edit A, `applyHpHitTails` + `hpItemAnimationRows` accept the message as the animation slot) and the item-heal chain's CONTINUE lead is 5 shorter (`HELD_ITEM_AFTER_MESSAGE_LEAD_DELTA`, edit B). T2 OFF 529 -> 506; lab `ihm1-sbell-nve-off` SE mass 12 -> 2.
- **mem1 / crs1** (`55969d64a`): a crit message followed by a result message (SUPEREFFECTIVE / NOTVERYEFFECTIVE, same script label) holds 64 + `CRIT_TO_RESULT_MESSAGE_HANDOFF_ROWS` (2) = 81 rows between the two prints, both scenes (ROM windows crs1-chop-s6 / crs1-slash-s4 / s1914 d2: OFF 382 -> 463, ON 440 -> 521). T2 OFF 506 -> 492, ON 5,122 -> 5,116. Pinned by `tests/ihl1MessageHandoff.test.ts` (ihm1 print rows 964 / 1094 / 1218; crs1-chop-s5-off crit -> result 81 in OFF and ON).
- **bcm1 term A** (`cd4f184c1`): the ihm1 edit B keyed per label to the expected lead: after a `BattleScript_MoveMissed` message the item chain is a RESTART (lead 15), so 15 - 5 = 10 (the ROM's 4 where the CONTINUE lead is 9). Lab `bcm1-bounce-leftovers-plr-off` Leftovers heal print +6 -> +1, SE mass 173 -> 168. T2 OFF 492 -> 475.

**Totals.** T2 OFF 529 -> 475 (exact 912 -> 919, 0 missing / 0 extra); T2 ON 5,122 -> 5,116 (exact 3,741 -> 3,754, 0 missing / 0 extra; the only ON change is crs1). Census 0..199, both scenes, eventsDigest + error identical 200 / 200 (type-sequence changes 0; OFF 89 / ON 47 battles with changed command timing). Labs (OFF, SE mass): ihm1-sbell-nve 12 -> 2; bcm1-bounce-leftovers 173 -> 168; the other 16 labs unchanged. 208 test files (`battleResolutionPresentation` importers + `randomRoundSoak*` + `lbrd`) green with no pin moved; typecheck, `test:gate` (360 files), `build` green.

**Play change (ROM-faithful, named).** The print after an effectiveness message / MoveMissed message that precedes a held-item heal (Scene OFF) comes 5 rows earlier; the crit -> result message gap is 81 rows instead of 79 (both scenes). No rule, damage, RNG or event-order change.

**Not landed: bcm1 term B** (turn end -> the locked-continuation second-turn print 31 vs 26 after an end-turn item heal). It needs three coupled edits: the hp -> `ItemHealHP_End2+0x5` tail +2, the turn-end tail +2, and the orchestrator's `BATTLE_RESOLUTION_LOCKED_CONTINUATION_HANDOFF_FRAMES` (render.ts:111, used at factoryRoundBattleOrchestrator.ts ~3500) -5 only when the previous segment ended on an item-heal hp. The net measurable gain is one print row on one lab (T3 +2 -> +1) and s2230 d5; T1 heal chains are hidden by input. Not worth a cross-file gate in the orchestrator.

**Left.** bcm1 term B (above); the crs1 labs' print masses are noise (the ROM and the engine crit on different seeds in the labs, compare by the 81-row geometry); the Scene ON lab `bcm1-bounce-leftovers-plr-on` was not re-measured for term A (the delta is Scene OFF only).

## t2k10 — re-rank of the S11 sound-timing mass by mechanism class, three recipes for classes without one (measurement only; no src/ or tests/ change)

Base: master `ea6261e2b` (tnl1 landed). Tools: `tools/integration/t2k10/` (`classes.py`, `scratchT2.sh`, `seeddiff.py`) on top of `tools/integration/t2k4/`. Evidence (git-ignored): `.integration/evidence/t2k10/`. The worktree has no `.integration`, so the T2 seeds came read-only from the main tree's t2n dir (via `evidenceDir.sh`); the engine replay and every output stayed in the worktree.

### 1. T2 on this tree (rescoreAll.sh, both scenes)

| Scene | mass | exact / offset | missing / extra | families |
|---|---:|---:|---:|---|
| ON | 5,122 | 3,741 / 2,136 | 0 / 0 | move-anim 4,136, controller 640, cry 238, stat 105, bgm 3 |
| OFF | 529 | 912 / 221 | 0 / 0 | controller 342, cry 102, stat 83, bgm 2 |

Matches the supervisor's figures minus tnl1 (ON 5,526 − 404, OFF 537 − 8).

### 2. Ranking by mechanism class (`classes.py`; every owned window, one class each)

"clean" = window starts from a zero previous offset (the class's own term); the rest is carried from an earlier window.

| # | class | ON mass / win (clean) | OFF mass / win (clean) | carries it | own or inherited | likely engine site | status |
|---|---|---:|---:|---|---|---|---|
| 1 | 07a move body first row (per-move constant) | 2,237 / 280 (1,591) | 0 | prev = hit SE 825, move body 536, segment start 520, stat SE 176 | 1,358 is ±1 / ±2 jitter windows, own; 879 is mid/big per-move constants | `BODY_SOUND_LEAD_ROWS` (`battleResolutionPresentation.ts` ~2794), per-move rows in `moveAnimSounds.ts` | D4 / VBlank-phase for the ±1/±2 part (faithful-timing); recipe 1 (Struggle) and a negative result (Ice Beam, recipe 2) below; rest needs a lab per move |
| 2 | 02 held-item / berry chain (SE 152 / 228 / 102) | 740 / 61 (160) | 0 | s1415 d1 +19 (85, ihl1 item-heal), s8108 d44 (60), s648 d6 (50, M handoff), s1415 d21 (40) | mostly inherited (580 carried) | held-item rows in the same file | ihl1 / tnl1 B being landed; do not re-measure |
| 3 | 05 end-of-turn tick / status animation (gen:148 / 180) | 585 / 64 (306) | 0 | s648 d12 Leech Seed −5 (50), s165 d17 gen:148 −8 (36), s499 d1 +5 (30), s648 d10 −7 (30) | half own | tick tables (ldw1 leftovers) | no recipe, needs a lab (Leech Seed after Confuse Ray / Pain Split) |
| 4 | 06 two-turn charge / second-turn body | 349 / 28 (154) | 0 | s8108 d11 Dig +9 (50), s8108 d8 (42), s6 d1 (30), s830 d10 Solar Beam +18 (24) | own | Dig / Solar Beam rows | stm1 item 2 (Dig); Solar Beam ttf1 reverted |
| 5 | 03 hit SE 12 / 13 / 14 | 256 / 118 (77) | 244 / 66 (218) | OFF: segment start 103, after hit SE 100; ON: after a move body 248 | ON mostly ±1 carried (D4); OFF own | hit-SE tail after the body | D4 for ±1; OFF has hse1m (M) and Bounce +6 (bcm1) |
| 6 | 04 Focus Punch setup / lost-focus / item rows | 317 / 23 (65) | 0 | s1415 d50 −2 (52), s310 d4 / d5 +5 (40 / 35) | inherited | Focus Punch rows | ftp1 refit (M) | <!-- fpr1: strike body SE -2 and the item chain after the asleep SLP animation LANDED by fpr1 (section at the end); s1415 d50 pre-pass -11 and the s1415 / s2230 item windows left -->
| 7 | 01a faint chain (SE 16, cry@faint) | 260 / 47 (72) | 90 / 19 (32) | after hit SE; cry@faint +1 clean ×26 | cry@faint +1 is a possible own rule; the rest inherited | cry-at-faint delay | no recipe; one lab (faint cry) |
| 8 | 01b send-in / recall / party summary (SE 15 / 114) | 205 / 49 (103) | 100 / 33 (66) | s6568 d104 −16 / −20 (harness press pulse) | own + harness | send-in rows | s6568 is a harness artifact; the Roar / Whirlwind drag group is LANDED by snr1 (below); the party-summary-after-faint group is a measured negative (snr1) |
| 9 | 07b status-application body (B4) | 96 / 28 (77) | 0 | status bodies | own | B4 body rows | lrm1 / stm1 style recipe per move |
| 10 | 08 stat SE 239 / 245 | 58 / 23 (44) | 90 / 31 (84) | stat rows | own | stat-change SE rows | D4 jitter |
| – | 09 SE 90 / hp | 18 / 15 | 3 / 2 | – | – | – | noise |

Total ON 5,122 / OFF 529 (classes sum exactly).

Reading the table: class 1 is 44% of ON. Of its 2,237, the 1,358 mass in ±1 / ±2 windows is the D4 / VBlank-phase class, so it is not an engine rule. The 879 in mid and big windows is a set of per-move constants (Struggle −3, Ice Beam −4 in one seed only, Rock Slide +4 after Knock Off, Aerial Ace −13, Earthquake −8 ×3, Rest / Bulk Up ±2 in s1415) that need a lab pair per move. **The s1415 Earthquake / Rest / Bulk Up terms LANDED by pmk1 (`033137706`): one mechanism (the move after an "is in love" head), not per-move constants; see the pmk1 section.** Classes 2 and 4 to 6 already have owners, so the open classes without a recipe are 1 (per move), 3, 7, 8.

### 3. Recipes

**Recipe 1 — Struggle body SE −3 (class 1, ON 70 mass).**
- Window: s5063 d43 and two more seeds (2230 / 7295). ROM `SE 162` first at 419 against engine 416, and all five body SEs sit −3 in s5063 d43.
- Lab pair: not possible. Struggle needs every move unusable, which the lab harness cannot set up.
- Scratch edit: `BODY_SOUND_LEAD_ROWS` gets `[165, -2]` (negative = later). T2 on seeds 2230 / 5063 / 7295: mass 823 → 753 (−70). With `-3` it was 758 (−65). The full 25-seed run was not done.
- Landing: add `[165, -2]` to the map and run the full T2 ON to confirm. Patch: `r1-struggle.patch`.

**Recipe 2 — Ice Beam −4: NEGATIVE result (class 1, s6079 d0).**
- Window: s6079 d0 Ice Beam body, step −4, 56 mass.
- Scratch edit: `[58, -4]` in `BODY_SOUND_LEAD_ROWS`. s6079 improves 182 → 138 (−44), but six other seeds (2230 / 5063 / 7295 / 165 / 3738 / 830) go from 1,689 to 1,953 (+264).
- Conclusion: Ice Beam is not a constant, so s6079's −4 is a carried or position term. Do not land it. Patch: `r2-icebeam.patch`.
- The s1415 d1 +19 window (85) was probed and is item heal (gen:102 after `BattleScript_ItemHealHP_End2`), so ihl1 owns it. Probe: `p/on/1415-d1.cmp.txt`.

**Recipe 3 — Knock Off print tail (class 1 / 3, ON 144 mass).**
- Window: Rock Slide s165 d18 (+4 / +5 after Knock Off, 92 mass), and s499 (52).
- Site: `ITEM_KNOCKOFF_PRINT_TAIL_ROWS = 4` (`battleResolutionPresentation.ts:228`), applied as `holdFrames` of `STRINGID_PKMNKNOCKEDOFF` (~6606).
- Scratch edit: set it to 0. T2 ON 5,122 → 4,978 (−144; s165 −92, s499 −52), OFF unchanged.
- Lab pair (labCompare, ROM vs engine): `out2-knockoff-{on,off}` and `out2-knockoffrev-{on,off}`. Base: knockoff-on 12, knockoffrev-on 20, knockoff-off 0, knockoffrev-off 2. Patched: 12 / 8 / 0 / 2, so knockoffrev-on 20 → 8 and the other labs are unchanged. PRINTS rows are identical in both.
- Landing: set the constant to 0 (or delete the tail), then check the `tests/kno3ItemKnockoff.test.ts` pin. Patch: `r3-knockoff-tail.patch`.

### 4. Not applied / not chased
- The ±1 / ±2 clean windows of class 1 and class 5 (D4 / VBlank phase; `docs/faithful-timing.md`).
- ihm1 / mem1 / crs1 / bcm1 Scene OFF item-heal and crit (ihl1 is landing them).
- s6568 d104 −16 / −20 (harness press pulse).
- Nothing from recipes 1 to 3 is applied to `src/`; every scratch edit was reverted.

### 5. Tools
- `tools/integration/t2k10/classes.py`: `T2K4_DIR=DIR python3 tools/integration/t2k10/classes.py both 4` (table above, plus per-class top windows and the previous-command breakdown).
- `tools/integration/t2k10/scratchT2.sh OUTDIR SCENE [SEED...]`: seeds-only re-score with the current engine.
- `tools/integration/t2k10/seeddiff.py BASE.json NEW.json SCENE`: per-seed mass diff of two `soundScoreboard.py --per-seed --out` runs.

## pmk1 (2026-11-24, ts lane, Scene ON first, OFF checked): the move after an "is in love" head (t2k10 class 1, s1415) landed; the other class-1 per-move rows are not constants

### What landed (`033137706`, `battleResolutionPresentation.ts`, Scene ON only)
The s1415 Earthquake -8 x3, Rest -4 and Bulk Up -4 windows were not per-move constants. Every one is the first row after a `BattleScript_MoveUsedIsInLove` head, whatever the move. Three ROM-faithful terms:
- **Used print after the head: +4 rows.** `PRE_MOVE_IN_LOVE_TO_USED_PRINT_ROWS = 4` in `preMoveConfusionToUsedPrintRows` (cfa1's analogue for the confusion head: the status animation command carries the script rows to the used print). The used print and every SE after it were 4 rows early.
- **Head hold 64 + 1.** `PRE_MOVE_IN_LOVE_STATUS_ANIMATION_LEAD_ROWS = 1` (fpl1's analogue: confusion head 64 + 2). The engine's head print -> status-animation gap was 102, the ROM's is 100, so the first-mover head SEs were +2 and carried +2 down the segment. Scene OFF keeps 64 + 3.
- **Second-mover print: `IN_LOVE_TRANSITION_SCENE_ON_ROWS = 0`** (was gsp3's -2, which Scene OFF keeps).

### Labs (labCompare.sh --reuse-rom, SE mass HEAD -> pmk1; new labs in tools/battle-lab)
| lab | before | after |
|---|---|---|
| pmk1-inlove-bulkup-first-on (player L100 Rattata Bulk Up x4, foe L12 Attract x4, seed 2; ROM 23 / ENG 23 SEs) | 29 (print mass 20) | 9 (print mass 0) |
| pmk1-inlove-bulkup-second-on (seed 6) | 23 | 7 |
| pmk1-inlove-bulkup-second2-on (seed 7) | 17 | 5 |
The residual lab rows are the Bulk Up stat SE +2 and the Attract SE 227 -3 (not in-love terms), and the engine/ROM end-of-lab RNG divergence in the last segment of the two second-mover labs (known lab RNG advance issue; it is why only seeds 2 / 6 / 7 of the eight tried are kept). Labs for Earthquake / Rest as the move after the head did not reproduce on the ROM side (RNG), so Earthquake / Rest are covered by the T2 only.

### T2 (rescoreAll + soundScoreboard, 0 missing / 0 extra throughout)
| scene | before | after |
|---|---|---|
| ON | 3,754 exact / 2,123 offset, mass 5,116 | 3,855 exact / 2,022 offset, mass 4,918 (-198, s1415 only: 1,030 -> 832) |
| OFF | mass 475 | 475 (seeddiff net 0) |
Edit 1 alone (used print +4): 5,094. Census 0..199, both scenes, WORKTREE vs HEAD: eventsDigest + error identical 200 / 200; ON 18 battles change commands (in-love heads), OFF 0.

### Pins moved (each read from Received)
- `tests/sub157SceneOffSubstitute.test.ts`: the ON action-transition pause before an "is in love" head is 10 against OFF's 8 (ROM Scene ON glyph row 2 later; OFF's gsp3 -2 unchanged). The test now allows exactly +2 when the next action's first print is `STRINGID_PKMNINLOVE`.
- `tests/sa125StatusAnimationCommand.test.ts`, `tests/sag130StatusSeGate.test.ts`: the OFF in-love head hold (67 or 70) is read at the ON hold 65 (was 67), and an INFATUATION command before the used print carries 4 extra rows (the sa125 / sag130 `cfa1PreMoveConfusionRows` rule). Unanchored (limit: a fifth of the anchors): sa125 64 -> 29 of 216, sag130 54 -> 18 of 204 once the in-love head hold is normalised.

### Not landed (class 1 list, measured on the new T2; per-move rows by window)
- **Aerial Ace -13** (s3738 d31 after Dig, s830 d4 +6): two windows with opposite signs, not a constant.
- **Rock Slide** s6 d1 -3 (start), s165 d18 +4 (after Knock Off: kst1's tail), s2741 d2 -10 (after Perish Song): three causes.
- **Ice Beam** -3 at start x2, -4 after a hit: the existing negative result (Recipe 2).
- **Surf** +4 / +3 after a hit SE 12 (s319 d4, s1914 d2), **Bite** +4 after hit SE 12, **Low Kick** +3 after hit SE 12: hit-tail carries (class 3), 2 windows each at most.
- **Rest** after a hit -3 (3 windows), status moves after a hit -2: D4 / hit-tail carries.
- **Charm** -9 (s5569 d7), **Sandstorm** -9 (s8108 d3), **Double Team** -3 (s1415 d47 after Focus Punch's lost-focus row, class 4), **Yawn** -4 / -7 (after gen:171 / Bounce): one window each, not constants.
- After the fix, s1415's largest windows are the item / berry chain (SE 152 / 228), Focus Punch setup and end-turn ticks: classes 2 / 4 / 5, not class 1.
- Struggle and Knock Off (kst1), faint-chain cry and Leech Seed rows (fcl1) were not touched.

## kst1 (2026-11-24): the t2k10 recipes 3 (Knock Off print tail) and 1 (Struggle body SE lead) landed (Scene ON first, OFF checked; presentation / sound timing only)

Base: master `bc621934d`. The t2k10 section itself lives on the t2k10 branch (`5e74360be`, not an ancestor of this branch), so the "LANDED by kst1" marks belong on its recipe 1 and recipe 3 headings when the supervisor folds both: **recipe 1 (Struggle) LANDED by kst1, recipe 3 (Knock Off print tail) LANDED by kst1; recipe 2 (Ice Beam) stays negative.** Evidence (git-ignored): `.integration/evidence/kst1/`. Two commits, one per mechanism.

### 1. Knock Off print tail: `ITEM_KNOCKOFF_PRINT_TAIL_ROWS` 4 -> 0 (commit `3f8def5ba`; constant and its branch in the `STRINGID_PKMNKNOCKEDOFF` message timing deleted)

ROM-script reason. `BattleScript_KnockedOff` (`data/battle_scripts_1.s:3643`) is `playanimation; printstring STRINGID_PKMNKNOCKEDOFF; waitmessage B_WAIT_TIME_LONG; return`; the rows after the waitmessage (`+0xc`, `return`, MoveEnd, MoveEnd+0x6, 6 rows) are the same ROM rows the generic mover-to-mover `move-animation` stub (10 .. 14 rows, out2 section B: "MoveEnd + the next canceler") already presents between a first mover's last message and the next command; kno3 added 4 of them again on the message (the two `sprite-visibility` commands present 2, the stub the rest), so the next mover's "used" print came 4 rows late. Lab proof (`out2-knockoffrev-on`: Knock Off then the player's Defense Curl): Knock Off print ROM 290 / engine 290 (exact), next "used" print ROM 410 / engine 414 before, 410 / 410 after (gap Knock Off print -> next print = 120 rows in the ROM). Scene OFF (`out2-knockoffrev-off`): the same gap is ROM 205 -> 325 = 120; engine 203 -> 327 (+4 over) before, 203 -> 323 (exact gap, the lab's constant -2 carried) after.

| | before | after |
|---|---:|---:|
| labs (labCompare, mass; ROM probe re-used from t2k10) out2-knockoff-on / -off | 12 / 0 | 12 / 0 |
| out2-knockoffrev-on / -off | 20 / 2 | **8** / 2 (the OFF SE 239 row +2 -> -2, same mass; PRINTS mass on: 8 -> 0, 4 / 4 exact) |
| out2-knockoffnoitem-on / -off | 12 / 0 | 12 / 0 |
| T2 ON (full, 0 missing / 0 extra) | 5,122, exact 3,741 | **4,978**, exact 3,764 (-144: s165 -92, s499 -52) |
| T2 OFF | 529, exact 912 | 529, 912 (no Knock Off window in the OFF seeds) |

Pins: `tests/kno3ItemKnockoff.test.ts` constants `[43, 94, 3, 35, 44, 4]` -> `[43, 94, 3, 35, 44]` (the tail is gone; the 35-row OFF hold and the command lengths are untouched). `tests/randomRoundSoak.test.ts` seed 21 "seven generated wins": frames 43,655 -> 43,695, renderCalls 3,054 -> 3,056 (a trajectory pin: the strong-route policy reads presentation state; Received read before re-pinning; same battle 7 / turn 3 / state / outcome). All 47 test files naming Knock Off / 282, the soaks and lbrd passed otherwise.

### 2. Struggle (165) body SE lead: `[165, -2]` in `BODY_SOUND_LEAD_ROWS` (commit `d52d09dbc`)

ROM-script reason. `Move_STRUGGLE` (`data/battle_anim_scripts.s:3045`) has no `delay` before its first sound: `loopsewithpan SE_M_HEADBUTT` (162, delay 12, count 4) runs on the script's first rows, then `playsewithpan SE_M_MEGA_KICK2`; the engine's generic body clock runs the SEs 2 rows early relative to the rest of the turn. There is a ROM lab after all (`aud242j-struggle-player-on`, forced Struggle with the player's moves out of PP; the t2k10 text said none exists): ROM print 36 -> SE 162 at 75, 87, 100, 113, SE 141 at 141, hit SE 13 at 179, faint SE 16 at 446. Engine before: print 30, SEs 68 / 80 / 93 / 106 / 134 (**-7**) while the hit SE 13 and faint SE 16 sit at **-5** (and the print at -6): the five body rows were 2 rows earlier than every later row of the same window. After: SEs 70 / 82 / 95 / 108 / 136 (**-5**), equal to the rows after them. Lab mass 45 -> 35. The T2 population agrees (the recipe's -3 -> -1 in s5063 d43).

| | before | after |
|---|---:|---:|
| lab aud242j-struggle-player-on (mass) | 45 | **35** |
| T2 ON | 4,978, exact 3,764 | **4,908**, exact 3,779 (-70, all in s5063; the other two recipe seeds 2230 / 7295 do not move on this tree) |
| T2 OFF | 529 | 529 (unchanged; OFF has no body) |

Pin: `tests/aud242jMoveAnimSounds.test.ts` struggle-player "5 rows at ROM = ours + 7" -> `+ 5` (ROM fixture rows 75 / 87 / 100 / 113 / 141 against ours 70 / 82 / 95 / 108 / 136; the same -5 as the hit SE 13 in that lab). `tests/stl109Struggle.test.ts` and the other 112 test files naming Struggle / 165 pass; moveAnimSounds.ts and the animation scripts are not touched, so the `battleSoundTable --check` was not needed (fam1 passes).

### 3. Combined acceptance (master `bc621934d` -> `d52d09dbc`)

- T2 ON 5,122 -> **4,908** (-214; exact 3,741 -> 3,779; 0 missing / 0 extra); T2 OFF 529 -> 529 (912 exact, 0 / 0). Per-seed ON: s165 -92, s499 -52, s5063 -70, nothing else moved.
- Census 0..199 (`lsd194Census.sh` shards 0 1, base `bc621934d` vs `d52d09dbc`, `rst197CensusDelta.py --digest`): ON eventsDigest + error identical 200 / 200, type-sequence changes 0, 12 battles changed commands; OFF identical 200 / 200, 0 type changes, 12 battles changed commands: every changed command is a Knock Off `message` (the Struggle lead is a sound age, not a command), -4 rows, the removed tail. The `tree/` copies were deleted.
- Tests: the Knock Off set (56 files incl. soaks and lbrd), the Struggle / 165 set (126 files incl. soaks, lbrd, fam1*), re-pinned as above; `npm run typecheck`, `npm run test:gate` (360 files / 2,839 tests), `npm run build` green. No full `npm test` (the lane rule).
- **Left**: the Knock Off item animation's own `+2` ON rows after the Defense Curl print in `out2-knockoffrev-on` (SE 220 / 239 +2, mass 8: a Defense Curl body term, not the tail); Struggle's body is one seed in T2 ON, so its single constant rests mostly on the lab; Scene OFF's Knock Off lab keeps its constant -2 print offset (a lab-start term, shared by the Knock Off print itself).

## fcl1 (2026-11-24): the faint chain after a lead body (t2k10 class 7, recipe A) LANDED by fcl1; the end-of-turn tick windows (class 3) have no own rule

Scene ON first, Scene OFF as the control. Base master `bc621934d`; the t2k10 section (commit `5e74360be`, side branch) ranked the faint chain 260 ON / 90 OFF with candidate "cry at faint +1".

**Diagnosis.** "+1" is not a fixed rule or jitter: it is hpd4's `lag = max(0, 7 - moveBodyExtraRows)` in `battleHitSounds.ts`. A first-use lead body whose lead / tail extra is 6 (Aerial Ace, Slash, Psychic, Facade, Leaf Blade, 35 T2 windows) left the faint cry and SE 16 one row late; extra >= 7 clamps to 0 and was already exact. ROM (the 40 one-hit-KO labs `tools/battle-lab/fcl1-<move>-<opp|plr>-<scene>.json`, built by `tools/integration/fcl1Labs.py`: 10 moves x foe / player KO x ON / OFF): hit SE -> faint cry is 94 rows for every move and the lag after a lead body is effectively 0 (BattleScript_FaintTarget: cry at +0x2, SE 16 at +0x7 = +66, print at +0xc).

**Rule.** `faintControllerLag` (`src/engine/battleHitSounds.ts`, used by the faint schedule and `faintSeOffsetRows`): after a lead body (`moveBodyExtraRows` > 0) a faint whose chain is hit -> hp -> print -> faint carries no controller lag. A faint behind a second hp command (Double-Edge recoil, aud252 seed 2230: the ROM row still shows hpd4's lag, measured by the test) keeps the old lag. A first version without the hp condition took T2 ON only to 5,081 and moved aud252 seed 2230 to -1 on 8 rows; the final one is 5,073.

**Numbers.**
- Labs (`labCompare.sh --scene on --kinds se,cry`): fcl1 aerialace / facade / leafblade / psychic / slash x opp / plr mass 2 -> 0 (10 labs; gigadrain / icebeam / surf / rockslide / seismic were 0); aud241b-player / opponent-faint 0 -> 0; fkt1-kols 262, lrm1-loss-targetfaint 188, fnt2-absorb 22 / hit 42 / foeko 14 unchanged. The 20 `fcl1-*-off` labs are 0 (the rule is `sceneLag`-gated: Scene OFF is identical by construction).
- T2 (`rescoreAll.sh`, `soundScoreboard.py`): ON mass 5,122 -> 5,073 (exact 3,741 -> 3,792, 0 missing / 0 extra); OFF 529 unchanged.
- Census 0..199 both scenes: eventsDigest identical 200 / 200 (OFF byte-identical shards, ON differs only in sound timing). Tree copies deleted.
- Pins moved: `tests/aud241bBattleSounds.test.ts` "super-effective-window" `[0, 1, 1, 1, 1]` -> `[0, 0, 0, 0, 0]` (cry / duck / SE 16 now on the ROM frames; the hit SE was already 0). No other pin moved: aud252LossBallOpen, aud242*, aud248, aud259, apx222, fam1*, hit1, mxp1, sta3, fnt*, eqk1, etp* all green. Not mine: `aud249GeneralAnimSounds` flatter-player / swagger-player fail on the base `bc621934d` too (confusion play second row, `1` vs `0`).
- Play change: none named (presentation / sound timing only; the press gates are unchanged).

**Left.**
- The remaining class 7 mass is the faint windows with their own cause: hit chains with a recoil / drain hp before the faint (the hp-conditioned case above, ROM +1 by hpd4's lag still), send-in after the faint, and s6568 d104 (harness press pulse, Mac-owned tool, untouched).
- **Class 3 (end-of-turn tick, s648 d12 Leech Seed -5 / s648 d10 -7 / s165 d17 gen:148 -8): no own rule.** Plain Leech Seed ticks are exact in every existing lab (etp1-leechseed / leechseed2 / leechseedc, aud250-leechseed-player / opponent, lse1-leechseed-player: mass 0 each), Toxic / poison ticks +1 .. +3 per turn (etp1-toxic 6, toxic3 18, poison 6, willowisp 1 / 3, the known tick term). The -5 / -7 / -8 windows therefore come from the command before the tick (Confuse Ray / Pain Split / the previous send-in, the t2k10 note), not from the tick. Next: a lab that puts the Leech Seed tick behind that exact previous command (ROM `gCurrentMove` of the window's seed 648 and 165 rows), then compare its first tick row; etk1-leech-hold / spam (1,025 mass, 6 missing) are a different (hold / spam) shape and not that lab.

## cfx1 (2026-11-24, side lane, Scene ON first, OFF checked): the six post-fpl1 test failures resolved; the chp1 confusion-head hold is 64 + 1, not 64 + 2 (presentation / sound timing only)

Commits `621144966` (confusion) and `cd6047bac` (Psych Up helpers); no push. Evidence (git-ignored): `.integration/evidence/cfx1/`.

### 1. aud249 aud242c-flatter-player / aud242f-swagger-player (second confusion play 1 frame early)

- **Source-backed term found, so no mass-based choice was needed.** `BattleScript_MoveEffectConfusion`'s animation -> print was 2 rows short in the engine (ROM 99 rows SE -> print, engine 97; seen in labs aud242f-swagger, aud242b-flatter, cfa1-conf-psychic-s2). It is the same term tnl1 landed for PSN / BRN / PRZ (`MOVE_INFLICTED_STATUS_ANIMATION_PRINT_EXTRA_ROWS` 2), now also applied to a status-animation whose source label is `BattleScript_MoveEffectConfusion` (`MOVE_EFFECT_CONFUSION_SCRIPT`). With it the message sits on the ROM's first-glyph row (print exec row + 2), and the head's ON hold falls to `PRE_MOVE_CONFUSION_STATUS_ANIMATION_LEAD_ROWS` 1 (64 + 1 = 65; chp1's 2 had absorbed the missing 2 rows in the other direction; ROM SE 176 = status animation start + 3).
- Pins: `sta3PreMoveStatusTiming` (lead 1; status start - message start = launch - print - 2 for the confusion head: ROM first glyph 632 -> launch 720 = 88 in aud242f-swagger-player-on), `sa125StatusAnimationCommand` / `sag130StatusSeGate` (the OFF confusion head is read at 65; `tnl1MoveInflictedRows` now counts a CONFUSION animation on every path except the self-hit head STRINGID_PKMNISCONFUSED). `aud249GeneralAnimSounds` passes unchanged.

### 2. Psych Up 244 body (livePrep16MoveAdapters PSYCH_UP 66/7, 15/28; liveR2GatesRoutes 244 seeds 336 / 713)

- The ROM agrees with production's 187-row body (fpl1's ssm1 S-lead + trail -1): lab `ztl1-psychup-player-on` has the body SEs 200 x10 / 189 and the prints after them at +0 (the lab's remaining mass 14 is later, unrelated rows: unchanged from fpl1). The tests' helper was stale, not production.
- `tests/helpers/iu120Rows.ts`: 244 in `S_LEAD_RULE_IDS` and `244: 5` in `ONT193_SCRIPT_TAIL_FRAMES` (mirrors production); the prep16 route length is `iu120Ages(id, ages).length`.

### 3. Acceptance (base `186c99eba` -> `cd6047bac`)

| | before | after |
|---|---:|---:|
| T2 ON mass (exact) | 4,902 (3,792) | **4,728** (3,909) |
| T2 OFF mass (exact) | 475 (919) | 475 (919), unchanged |
| labs (9: aud242f-swagger, aud242b / p-flatter, cfa1 psychic s1-3, cfa1 psychup s1-3 + ztl1-psychup) | 92 | 123 (see below) |

- T2 ON: 0 missing / 0 extra; of the seeds that changed only s2 is worse (+5), the other eight improved. Lab movers: aud242f-swagger 6 -> 0, aud242b / p-flatter 12 -> 6, cfa1 psychic s1 10 -> 0; **worse**: psychic s2 / s3 6 -> 16, psychup s1 6 -> 11, s2 / s3 17 -> 34.
- Census 0..199 (`lsd194Census.sh` shards 0 1): ON eventsDigest + error identical 200 / 200, 0 type changes, 69 battles changed commands; OFF identical 200 / 200, 0 changed commands.
- Tests: 35 files naming the confusion head / aud242* / sta3 / sa125 / sag130 and 23 aud249 / animation-live / chp1-fpl1 / soak / lbrd files pass (2,344 + 287 tests); `npm run typecheck`, `npm run build` green; `npm run test:gate` green (360 files / 2,839 tests). No full `npm test` (the lane rule).

### 4. What is left

- **(cre1: not a term; see the cre1 section.)** The cfa1 Confuse Ray / Psych Up labs rose by a uniform +1 per window: the Confuse Ray entry term (EffectConfuse +0x2e -> status animation, ex1 vs ex2) was cancelled by the old -1 / -2 error and now shows. Not fixed here (the lab regression 92 -> 123 is that term; T2 ON improved 174).
- Psych Up's own print after the S-lead body (+1 in psychup s1) and s2 +5 in T2 ON. **LANDED by cre1** (the print is the used-print `attackcanceler -> attackstring` gap, not an S-lead term; T2 s499 -5).
- cfm1: the sa125 / sag130 cfa1 exception stays.

## snr1 (2026-11-24, ts lane, Scene ON first, OFF checked): Roar / Whirlwind drag send-in LANDED (class 8 group b); party-summary-after-faint is a measured negative; the class 3 Leech Seed tick carry is a recipe (S11, ISSUES #219)

Base `8a26355b3`; commit `043f34932`. Presentation / sound timing only (no rule, damage, RNG or event-order change).

### 1. Class 8 (send-in / recall), grouped by path (T2 base, 25 ON / 24 OFF seeds)

| Path | Scene | Finding |
|---|---|---|
| Roar / Whirlwind drag (`BattleScript_SuccessForceOut` -> `TrainerBattleForceOut`) | ON (~105 mass) | The chain after the animation is exact (body end -> SE 15 is 27 rows); the engine's body end is 6 rows earlier than the ROM's animation end (A1 row, then `waitanimation`). **LANDED**: `[18, 6], [46, 6]` in `LIVE_MOVE_LEADLESS_TAIL_ROWS` (`battleResolutionPresentationRender.ts`). |
| Opponent party summary after a faint (lead 23 + AI-choice cost, hold 100) | both (~50 mass each) | Not a rule: the fch1 CPU-cost model (`aiReplacementChoiceExtraFrames = round(0.16 * moveReads - 0.3)`) is the only variable, and identical work features (logged `faintReplacementChoiceWork`) give a needed extra of 0..4 frames. No feature separates them, so no refit; left as measured jitter. |
| Single-row switch-out SE 15 after a faint (+-1..+-9) | both | Not examined to a rule (varies by sign, e.g. s3738 d62 ON -6, s1914 d13 OFF +9, s2230 d23 OFF +8; the carries come from the preceding faint / HP chain). |
| OFF switch-in rows after the party summary (-1..-3) | OFF | Not examined (small, mixed sign). |
| s2 d6 / d12 ON party summary -4 without a preceding faint SE | ON | LANDED by frc1: Shell Bell heal chain after a KO falling into GiveExp (hp tail +4, ON). |
| s6568 d104 | OFF | Left alone (harness press pulse, Mac-owned tool). |

**Drag labs** (`labCompare.sh --reuse-rom --kinds se,cry`, SE mass ROM vs engine, before -> after): etp1-whirlwind-on 19 -> 7, etp1-roar-on 16 -> 4, cry1-roar-pidgey-opp-on 16 -> 8, cry1-roar-pidgey-player-on 12 -> 4, cry1-roar-jynx-player-on 16 -> 4 (0 missing / 0 extra). The remaining -1 is a uniform body offset (the whole SE run is -1, tail exact).

**T2** (`rescoreAll.sh` over `.integration/evidence/t2n` into `.integration/evidence/snr1/t2-{base,after}`, `soundScoreboard.py`, 0 missing / 0 extra): Scene ON TOTAL mass 4,477 -> 4,391 (cry 200 -> 160, battle-controller SE 591 -> 545, move-animation SE 3,570 and the rest unchanged); Scene OFF 475 unchanged (all families identical).

**Census** 0..199 (`lsd194Census.sh` WORKTREE vs HEAD, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 both scenes; ON 21 battles change commands (the drags), OFF 0 changed (byte-identical shards 2 / 2).

**Tests:** 244 test files (every tests/ file referencing `battleResolutionPresentation*`, `randomRoundSoak*`, `lbrd`, and every file naming WHIRLWIND / ROAR / move ids 18 / 46) green in three 2-worker runs, no re-pin needed. `npm run typecheck`, `npm run test:gate`, `npm run build` recorded in PROGRESS.md (the full `npm test` is not run by workers; test:gate plus the importer tests is the accepted substitute).

### 2. Class 3 (end-of-turn tick carries): measured recipe — LANDED by mtl1 (Confuse Ray tail + Pain Split; the message-tail theory below was wrong for Pain Split, see "mtl1"); s165 d17 is a Mean Look body term, not this class

s648 d12 (-3 at the tick), s648 d10 (-3), s165 d17 (status-animation 148, -6; not probed). Probed with `probe.sh 648 on 12|10|11 -40:2000` (ROM `hcr3mProbe` + engine cmdtrace, evidence under `.integration/evidence/snr1/k/p/on/`):

- The Leech Seed tick (`BattleScript_LeechSeedTurnDrain`, general-animation LEECH_SEED_DRAIN) is exact when it follows a miss path (s648 d11: ROM `BattleScript_MoveEnd` 416, engine hold-end sprite-visibility 415, tick start 417, SE 180 453 / 453).
- Behind a **successful Confuse Ray** (d12: ROM `BattleScript_EffectConfuse+0x36` 677 -> `MoveEnd` 680 -> `LeechSeedTurnDrain+0x7` 690 -> SE 180 at 717; engine sprite-visibility 676 / 677, tick 678, SE 714) and behind **Pain Split** (d10: ROM `MoveEnd` 548, drain+0x7 558, engine tick 546, SE 180 582 engine) the ROM reaches `BattleScript_MoveEnd` 3 frames later than in the exact case, while everything after it (`MoveEnd` -> drain+0 is 9 rows, +0x7 one row, then 27 rows to the SE) is the same. So the carry is a 3-row tail at the end of the Confuse Ray (`EffectConfuse` return -> resultmessage -> waitmessage -> goto) and Pain Split final message, not a Leech Seed term.
- Needed mechanism: a 3-frame hold after the last message hold of those two script ends (a message-tail map; the existing `LIVE_MOVE_*_TAIL_ROWS` maps only extend move-animation bodies). It must be checked against every command that follows a Confuse Ray / Pain Split (not only the Leech Seed tick) with a lab per following command; Confuse Ray's entry term is cre1's, so this is left to that step.

### 3. What is left

Party-summary-after-faint (~50 mass per scene, needs a better AI-choice CPU-cost model, not a constant), switch-out SE 15 after a faint, OFF switch-in rows, ON s2 d6 / d12 (LANDED by frc1), the class 3 message tail above (LANDED by mtl1; s165 d17 status 148 -6 probed by mtl1: Mean Look body term).

## cre1 (2026-11-24, side lane, Scene ON first, OFF checked): cfx1's lab leftovers - the used print after a confusion head is a script-structure term (LANDED); the uniform +1 is the ROM's Confuse Ray CPU phase, not a term

Commits `199ceddef` (ON) and `4ed0d87bb` (OFF); no push. Evidence (git-ignored): `.integration/evidence/cre1/` (`base`, `a1`, `labs`, `off`, `off2`, `t2-{base,after}`, `census`).

### 1. Psych Up s1 (+1) and the Psych Up / Psychic labs' print term: LANDED (`attackStringCancelerGapRows`, `battleResolutionPresentation.ts`)
- After the confusion head's `status2animation` the script runs `jumpifbyte`, `return`, the re-entered `attackcanceler`, **the rows between it and `attackstring`**, then the used print. cfa1's / fpl1's `PRE_MOVE_CONFUSION_TO_USED_PRINT_ROWS` 6 was fitted on a hit move (`HitFromAtkCanceler: attackcanceler; accuracycheck; HitFromAtkString: attackstring`, gap 1). `BattleScript_EffectPsychUp` is `attackcanceler; attackstring` (gap 0): the ROM prints 1 row sooner (last SE 176 -> print 32; Psychic 33). `BattleScript_EffectStatDown` is `attackcanceler; jumpifstatus2; accuracycheck; attackstring` (gap 2): 1 row later. The gap is read from the used message's `provenance.programCounter` (instructions back to `B_SCR_OP_ATTACKCANCELER`); rows = 6 + gap - 1. 86 of the ~130 effect scripts have gap 0 (all the status moves).
- Verified on the ROM in three moves (new labs `tools/battle-lab/cre1-conf-{growl,swordsdance}-s1-on.json` = the cfa1 Psych Up s1 lab with the player's move replaced): used print ROM / ENG Psych Up 734 / 734 (was +1), Swords Dance 736 / 736 (EffectStatUpAfterAtkCanceler, gap 0), Growl 738 / 738 (gap 2). Scene OFF the same three are off by +1 / +1 / -1 at HEAD and exact after (`CONFUSION_OFF_USED_PRINT_TIMING` holdFrames + gap - 1; the OFF labs' prints: psychup s1 / s2, growl, swordsdance all exact).
- **sa125 / sag130 cfa1 exception: kept.** The rows stay inside the ON status command (the command carries 4 / 5 / 6 / 7 rows before the used / self-hit print by the used move's gap); the test whitelist is now `extra` 4..7, and the OFF normalisation of the confusion head (hold 71 -> 65) accepts 70 / 72 as well.

### 2. The uniform +1 on cfa1 s2 / s3: the ROM's Confuse Ray CPU phase (no constant can match it)
- ROM timeline, `labCompare.py table --rows --span 225:350`: s1 Confuse Ray animation end 336 -> `MoveEffectConfusion+0x7` (status2animation) 341; s2 / s3 end 335 -> 340. The same SE 130 row (233) in all three, and **animation end -> status animation start is 5 rows in all**: the body itself is 270 rows (s1) vs 269 (s2 / s3). This is the d4tails "optional lag" of MOVE_CONFUSE_RAY (`liveMoveTimingPolicy.ts` 109: 270 rows in 11 of 14 measured bodies, 269 in 3; "the phase of a window is its uninstrumented ROM body length"; a CPU / VBlank overrun during the animation's background load, not a script row). The engine takes the 270 (event) phase, which s1 and the aud242f / aud242b swagger / flatter labs match exactly; s2 / s3 are the 269 phase, so every row after the head's status animation reads +1 (16 rows Psychic, 23 Psych Up; cfx1's "Confuse Ray entry term" is this). Before cfx1 the engine was 1 row early after the print, which matched the 269 phase and missed the 270 one (s1 10) - a coincidence, not the term.
- The seed enters only through Random() values (variable-cost software divides), so the phase is not derivable from the script; I did not change the policy (majority 270 stays).

### 3. Acceptance (master `8a26355b3` -> `4ed0d87bb`)
| | before | after |
|---|---:|---:|
| labs (labCompare, ON): cfa1 psychic s1 / s2 / s3 | 0 / 16 / 16 | 0 / 16 / 16 (unchanged: no gap) |
| cfa1 psychup s1 / s2 / s3 | 11 / 34 / 34 | **0** / 23 / 23 |
| ztl1-psychup, aud242f-swagger, aud242b-flatter | 14, 0, 6 | 14, 0, 6 |
| T2 ON mass (exact) | 4,477 (4,061) | **4,472** (4,061); s499 197 -> 192, no other seed moved |
| T2 OFF mass (exact) | 475 (919) | **470** (923); s499 -3, s6568 -1, s7682 -1 |

- 0 missing / 0 extra in both. Census 0..199 (`lsd194Census.sh` shards 0 1, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 in ON and OFF, 0 type changes; 30 battles change commands in each scene (a confusion head before a gap-0 / gap-2 move: -1 / +1 on the head's command, the OFF message hold).
- Tests (every file naming psych up / confusion / sceneOff / ohs1 / aud24x / aud249 / livePrep16 / liveR2Gates / soak / lbrd / chp1 / fpl1 / ssm1 / cfx1: 158 files, 4,959 tests): the only failures were `sa125StatusAnimationCommand` / `sag130StatusSeGate` (whitelist, above); no trajectory pin moved. `npm run typecheck` green.

### 4. What is left
- Psychic s2 / s3 (16) and Psych Up s2 / s3 (23) stay at the 269-phase +1: pre-cfx1 they read 6 / 17 only because the engine sat 1 row early. A way to read the phase from state (none found) would be needed.
- (sdb1: the Defense Curl +2 of kst1 is LANDED by sdb1, the Growl / Swords Dance terms are analysed in the sdb1 section below.) Growl lab (new, not landed): the stat-down SE 245 is -25 and the print -29 after the used print (separate: the stat-down body of a confused second mover); Swords Dance lab: the SE 191 / 239 are +2 after the used print (the stat-up body rows). Neither is a head term.


## ttb1 (2026-11-24): the two-turn family's remaining S11 windows (t2k10 class 4) -- two mechanisms LANDED, the rest is a carried offset from the MoveMissed chain

Scene ON first, OFF as the control. Base `875ddb884` (fold-20261124b). Presentation / sound timing only (no rule, damage, RNG or event-order change). Evidence (git-ignored): `.integration/evidence/ttb1/`.

**Landed (one commit each, `src/engine/battleResolutionPresentation.ts`).**
1. `da065fb04` -- **confused charger's first-turn sound lead = 11** (stm1 item 2, T2 s8108 d11). After `BattleScript_MoveUsedIsConfused` the charge-turn detour keeps `CHARGE_TURN_AFTER_CONFUSION_SOUND_LEAD_ROWS = 11` instead of 0: ROM `FirstChargingTurn+0` 512, the five SE 175 at 537 (+25); the engine's opener message min is 8, so 28 - (25 - 8) = 11. T2 ON 4,849 -> 4,804.
2. `bd1d24b5c` -- **Solar Beam second turn after another action with a modelled body drops the press lead** (ttf1 item 1, re-landed with bht1's predicate `previous` = `BattleScript_MoveEnd` and a non-placeholder previous body, `previousActionBodyIsPlaceholder`). The lead was calibrated on a locked continuation and double-counts after another action; after a real hit the hp -> next print transition already carries the ROM row. A Tackle / Growl-class previous body (no adapter, 21 .. 27 rows short) keeps the lead as cover. T2 ON 4,804 -> 4,746. Pin: `tests/ttb1SolarBeamSecondTurn.test.ts` (new; lab-backed SE frames).

**Numbers.**
- Labs (30 ON labs: chg2 / chg3 / chg4, bdt1, bht1, cfs1, liv2, sbm1, stm1, ttf1; `labCompare.sh --scene on --kinds se,cry`): bht1-kc-solarbeam-slowfoe 38 -> 8, bht1-slash-solarbeam-slowfoe 35 -> 9, ttf1-solarbeam-slowfoe-supereff 37 -> 7; the other 27 unchanged (mass equal).
- T2 ON 4,849 -> **4,746** (-103; exact 3,843 -> 3,844; 0 missing / 0 extra); T2 OFF 475 -> 475 (exact 919, 0 / 0).
- Census 0..199 (`lsd194Census.sh` shards 0 1, base `875ddb884` vs `bd1d24b5c`): eventsDigest + error identical 200 / 200 in both scenes, type-sequence changes 0; ON 7 battles with changed command timing, OFF 0 (byte-identical). Tree copies deleted.
- Tests: `randomRoundSoak*` (9 files), `lbrd`, the new ttb1 test: 11 files / 137 tests green; no existing pin moved (no test names `chargeTurnSoundLead` / `twoTurnSecond*`). `npm run typecheck`, `npm run test:gate` (360 files / 2,839 tests), `npm run build` green. No move animation script or `moveAnimSounds.ts` was touched, so `battleSoundTable --check` / `fam1*` were not needed. Play change: none.

**What is left of class 4 -- carried offsets, with the commands named.**
- **LANDED by mmc1 (6f46e5712; the foe's Dig / Fly second turn, s165 d11 and both ttb1 labs; s2230 d5 Bounce and the player-side s3738 d47 are left, see the mmc1 section).** **Dig / Fly / Bounce second turns that lose in T2 (s165 d11 Fly +6, s2230 d5 Bounce +13, the s3738 d47 Dig windows)** follow a previous action that ended in `BattleScript_PrintMoveMissed` -> `BattleScript_MoveMissed` (ending in `MoveEnd`), "But it failed" (Sandstorm, Light Screen) or Follow Me. The engine's message after those chains is 12 .. 14 rows early (the known MoveMissed chain), and the second-turn press lead covers it. Dropping the Dig / Fly lead after those previous actions made the windows worse (extra -12 .. -14), and the lead is not removable until that chain has its own rule. The two new labs `ttb1-kc-dig-slowfoe-on` / `ttb1-kc-fly-slowfoe-on` (Karate Chop first, slower foe's Dig / Fly second) land in this chain: ROM `PrintMoveMissed+0x1` 1054 / `MoveMissed+0x2` 1114, engine -11 / -11, then the second-turn print +6 and its SE 141 / 13 (Dig) or 135 / 136 / 13 (Fly) +6 / +6 / +5: the +6 is the lead covering the -11. Baselines (ON, HEAD): Dig mass 27, Fly 23. Recipe: give the MoveMissed chain its own row count (print early by 11), then drop the Dig / Fly lead for every non-placeholder previous body; expected ~-50 across these two labs and the s165 / s2230 / s3738 windows.
- **LANDED by mmc1 (6f46e5712, the foe-side lead drop; s6 d2 -12 as measured here).** **Asleep head -> second turn (s6 d2 Dig, -12 of T2 ON, measured with a throw-away variant 4,746 -> 4,734):** dropping the lead when the previous action is `BattleScript_MoveUsedIsAsleep` (no move-animation) fixes that window; single window, no lab, not landed.
- **s8108 d8**: a -6 term over 6 rows after the confusion detour on Dig's second turn; a confusion term, not a Dig rule.
- **s6 d1 Dig -3**: carried from the asleep head and the standing Dig first-turn offset below.
- **Standing Dig first-turn SE -2 (after Light Screen) / -4 (after Swords Dance)**: no clean constant; the offsets differ by the previous move's body (a pmk1 / per-move body first-row constant), not by a Dig rule.
- Razor Wind, Skull Bash, Sky Attack, Dive: no T2 window in these seeds; only the chg* labs cover them, unchanged.

## mtl1 (2026-11-24, ts lane, both scenes; S11 sound timing, ISSUES #219): the Leech Seed tick behind Confuse Ray / Pain Split -- two different mechanisms LANDED, s165 d17 is a Mean Look term

Base `5872b1497`; commits `0247732ab` (Confuse Ray tail), `820078ab7` (Confuse Ray scope fix), `6940e8a34` (Pain Split). Presentation / sound timing only (census eventsDigest identical).

### 1. The general mem1 rule is not true

The hypothesis (engine message command is L+64, the ROM adds one row per script command after `waitmessage`) was tested against the scripts: it does not generalise.
- **Confuse Ray success**: `BattleScript_EffectConfuse` runs `seteffectprimary` -> `BattleScript_MoveEffectConfusion` (`chosenstatus2animation; printstring; waitmessage LONG; return`), then `resultmessage; waitmessage; goto BattleScript_MoveEnd`. After the confusion print's wait the ROM spends `return`, `resultmessage`, `waitmessage` (MSG_DISPLAY set by `resultmessage`, nothing to wait for) and `goto`: 4 rows against 1 for a plain `waitmessage; goto` (DoLeechSeed, exact). +3.
- **Pain Split** is `printstring; waitmessage; goto MoveEnd`, the same shape as Leech Seed, so its -3 is **not** a message tail: the engine's body ended 6 rows early (attacker bar command 1695 vs ROM `+0x1c ex1` 1701), the Pain Split SEs (id 194) were +3 late, and the target bar's tail (6, swi1) was 3 too long (-6 body + 3 tail = -3 at the tick).

### 2. Landed

- `confuseResultMessageTailRows` (new, `battleResolutionPresentation.ts`) + the message `timing` IIFE: the result message of `BattleScript_MoveEffectConfusion` holds the rows from `SETEFFECTPRIMARY` to the `GOTO` (3, read from `BATTLE_SCRIPT_PROGRAM`). **Scope** (`820078ab7`): only when a tick / animation follows. When the next event after `BattleScript_MoveEnd` is another action's message (the confused foe's head print, T2 s8108 d0, s2 / s165 / s5569) the engine's move-end gap before that action already spends the rows (ROM +0x36 -> first glyph 16 = the gap's 16); applying the tail there regressed those seeds by +18..21. The first commit alone (no scope) made T2 ON worse (4,293 -> 4,301); the scope fix removes it.
- Pain Split: `PAIN_SPLIT_TARGET_HP_TIMING` tail 6 -> 3, `[220, 3]` in `BODY_SOUND_LEAD_ROWS`, `[220, 6]` in `LIVE_MOVE_LEADLESS_TAIL_ROWS` (`battleResolutionPresentationRender.ts`).

### 3. Numbers (before -> after)

Labs (`labCompare.sh --reuse-rom`, SE mass): mtl1-confray-leech-s1-on / s2-on 41 -> 11 (prints 3 -> 0; the 11 left is Leech Seed turn-1 body SE -1, not this step), mtl1-painsplit-leech-s1-on / s2-on 50 -> 11 (prints 6 -> 0), aud261-painsplit-player-on / opponent-on 24 -> 3 each, OFF: mtl1-confray-leech-s1-off tick print 3 -> 0, mtl1-painsplit-leech-s1-off prints 6 -> 0, mechanic-pain-split-misdreavus-shuckle-off print 6 -> 0 (SE 3 -> 0), mechanic-pain-split-{player,opponent}-misdreavus-*-gengar print 3 -> 0. New labs (generator `tools/integration/mtl1Labs.py KIND SEED SCENE`, KIND confray|painsplit): `mtl1-confray-leech-s1-{on,off}`, `-s2-on`, `mtl1-painsplit-leech-s1-{on,off}`, `-s2-on`.

T2 (`rescoreAll.sh` into `.integration/evidence/mtl1/t2-{base,after}`, 0 missing / 0 extra): Scene ON mass 4,293 -> 4,224 (exact 4,062 -> 4,082; s648 158 -> 89, no seed worse); Scene OFF 470 unchanged (923 exact unchanged).

Census 0..199, both scenes, `5872b1497` vs HEAD: eventsDigest + error identical 200 / 200 (ON 21 battles, OFF 13 battles change commands). Tests: 208 files (every tests/ file referencing `battleResolutionPresentation*`, `randomRoundSoak*`, `lbrd`) green; re-pinned `tests/swi1PainSplitHpTail.test.ts` (target tail 6 -> 3, ROM target tail) and `tests/aud261MoveAnimSounds.test.ts` (Pain Split SE offset -4 -> -1, `mtl1-painsplit` mass 50 -> 11). `typecheck`, `test:gate` (360 files), `build` green. No move animation script / moveAnimSounds.ts touched.

### 4. s165 d17 (status 148 -6) is not this class

Probe `probe.sh 165 on 17 -40:2000`: the previous command is **Mean Look** (move 335), not Confuse Ray / Pain Split. The engine's Mean Look print starts 6 rows before the ROM's (ENG 327 vs ROM `EffectMeanLook+0x2a ex1` 333) and its message end 8 before `MoveEnd` (419 vs 427), so the poison tick's SE 148 is -6 (526 vs 532). A stat-move body term (sdb1's class), not a tail rule; left. **LANDED by mlb1** (it is Block 335, not Mean Look: print tail 7 + SE lead 3, see "mlb1").

### 5. What is left

Leech Seed turn-1 body SE -1 (new labs, 11 mass each), Mean Look body -6 / -8 (s165 d17), the T2 OFF scene has no Pain Split / Confuse Ray tick window so OFF is unchanged. No other commands following a Confuse Ray were labelled besides the tick and the next-action message (the latter is covered by the T2 seeds named above).

## sdb1 (2026-11-24, side lane, Scene ON first, OFF checked): cre1's stat-move body terms - Defense Curl / Growth body SE lead 4 (LANDED); Growl is a cry-wait body (lab-only, not landed); Swords Dance / Harden / T2 stat offsets are context terms

Commit `b0c539c20` (master `e071d1be4` -> `b0c539c20`); no push. Evidence (git-ignored): `.integration/evidence/sdb1/` (`base-on`, `dc-{base,after}`, `after-on`, `growl-fit`, `t2-{base,after}`, `cen`).

### 1. Defense Curl (111) / Growth (74) body SEs +4: LANDED by sdb1 (`BODY_SOUND_LEAD_ROWS`, `battleResolutionPresentation.ts`)
- cre1 / kst1's "+2 on Defense Curl SEs in out2-knockoffrev" is the tail of a +4 lead that is present in every context: the ROM's first SE is the script's first (Defense Curl `loadspritegfx; loopsewithpan SE_M_TRI_ATTACK`) or second (Growth `blend_color_cycle; playsewithpan SE_M_TAKE_DOWN`) command, the same shape as Belly Drum / Mean Look / Swagger in the map. Per shape, not per move: no per-move tuning, the two ids join the existing map with lead 4.
- Labs (ON, `labCompare.sh`, mass before -> after): aud242o-rollout5 196 -> 136, hpd1-sonicboom 14 -> 2, hpd1-a-toss90 10 -> 4, hpd1-dragonrage 14 -> 2, hpf1-pc-dragonrage 14 -> 2, hpf1-pa-sonicboom 18 -> 6, hcr2-defensecurl-foe 12 -> **0**, aud242f-growth-player 10 -> 2, out2-knockoffrev 8 -> 8 (the 4 DC SEs and the stat SE go +2 -> -2: that context is 2 rows late at the body start, so the lead overshoots by 2; mass-neutral). Sum over the nine 296 -> 162. The other 9 stat-move labs (Growl, Swords Dance, Agility, Smokescreen, ...) are unchanged.
- Pin moved: `tests/aud242fMoveAnimSounds.test.ts` growth-player residual -4 -> 0 (ROM SE 152 at 58 / 90 in aud242f-growth-player-on).
- What stays: the 2-6 mass left in the DC labs is the stat SE's own drift (239 is its own per-use offset, not the body's).

### 2. Growl / Tail Whip / Leer / Screech / String Shot (not landed, lab-only)
- The offset exists without a confusion head: hcr2-growl-foe-on has SE 245 at -27 and its print at -29 (cre1's -25 / -29 is the same body). Cause: the engine runs the generic 32-row placeholder body (Growl is not a live adapter, so it emits nothing); the ROM body is the cry tasks (`SoundTask_PlayDoubleCry` / `SoundTask_WaitForCry`, `Move_GROWL`) that wait for the user's cry twice, so the body length depends on the **species cry length**.
- ROM fit on four species (hcr2 foe, new labs `tools/battle-lab/sdb1-growl-{pikachu,pidgey,alakazam}-foe-on.json`): cry 1 = A0 + 4, cry 2 = cry 1 + D1 + 1, A1 = A0 + max(52, 7 + D1 + D2) with D the cry-mode task frames (`genCryModeFrames.py`). Examples: Pidgey cry at 65 / 77 then SE 245 at 121; Alakazam cry at 65 / 83, A1 176, SE 245 at 184.
- Not landed because it needs a live adapter with a species-aware duration and double-cry emission (a `cryTaskRows` GROWL mode plus new `cryModeFrames.ts` modes). Growl-family moves never appear in T2 matched rows (ON), so no T2 gain is possible; a tried `genCryModeFrames.py` / `cryModeFrames.ts` edit was reverted. Recipe is above.
- Tail Whip / Leer / Screech / String Shot: no labs built and their scripts not read (not checked whether they share the cause).

### 3. Left unresolved (context terms, no source-derivable rule)

**Swords Dance's 11 / 12 / 13 gap: mechanism found by mlb1 (carried, patch measured; see "mlb1" section 2) - not a command-shape term, the per-turn used-print lead.**
- Swords Dance +1 / +2 (cre1): the ROM command -> SE gap is a stable 11 rows; the engine gives 11 / 12 / 13 in three labs with an identical command structure, and the 191 offset equals the 239 offset, i.e. per-use whole-body start lag in the engine scheduling, not a body term.
- Harden: second SE -2 (ROM spacing 30 for wait 28, engine 28): the `loopsewithpan` task spacing / mixer phase (Defense Curl wait 18 reads 18 / 19 in the ROM). Not landed: one lab.
- T2 stat-move offsets: within-body offsets are zero; the rest are per-use start lag. No shape rule improves T2.

### 4. Acceptance (master `e071d1be4` -> `b0c539c20`)
| | before | after |
|---|---:|---:|
| T2 ON mass (exact) | 4,386 (4,061) | 4,386 (4,061); Defense Curl / Growth are not in T2 matched rows |
| T2 OFF mass (exact) | 470 (923) | 470 (923); Scene OFF draws no bodies |
| missing / extra | 0 / 0 | 0 / 0 (both scenes) |

- Census 0..199 (`lsd194Census.sh` shards 0 1, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 in ON and OFF, 0 type changes, 0 changed commands (ON shards differ byte-wise only in the timing field). tree/ copies deleted.
- Tests: every tests/ file naming `BODY_SOUND_LEAD_ROWS` / `bodyLeadFrames` + all `aud242*`, `randomRoundSoak*`, `lbrd`, `fam1*` pass (one pin moved, above). `battleSoundTable.ts --check` not needed (no animation script or `moveAnimSounds.ts` change).
- Play change named: Scene ON Defense Curl / Growth body SEs play 4 rows earlier (ROM-faithful); no battle rule / RNG / event-order change.

## mmc1 (2026-11-24): the MoveMissed / status continuation after a locked action -- LANDED (one commit), the player-side second turn is left

Scene ON first, OFF as the control. Base `5872b1497`, code commit `6f46e5712` (tree `6475af1d1`). Presentation / sound timing only: census eventsDigest identical. Evidence (git-ignored): `.integration/evidence/mmc1/`.

**Finding.** ttb1's "MoveMissed chain row count" is not the chain's script rows. In the ttb1 labs the chain `PrintMoveMissed` -> `MoveMissed` -> `MoveEnd` is within 2 rows of the ROM; what is 11 rows early is its first print. The Scene ON continuation after the foe's locked Dig / Fly (`sceneOnPlainHitContinuation`) ran the 11-row press-to-print confirm walk only when the player's first print was a plain hit (bbk1 item 3), so a miss ("But it missed!") or a status move (Sand-Attack, Follow Me) started on the press row and every later row of the window carried -11. The second-turn press lead was cover for exactly that.

**What landed (functions changed, all in `src/engine/battleResolutionPresentation.ts`):**
1. `sceneOnPlainHitContinuation`: any first used-print by the non-locked battler takes the confirm walk (the hit / miss exclusions are gone). ROM: `PrintMoveMissed` / `EffectFollowMe` printstring at commit + 12.
2. `twoTurnSecondPrintLead`: the lead drop after a `BattleScript_MoveEnd` with a non-placeholder previous body (ttb1: Solar Beam only) now also applies to the FOE's two-turn moves (Dig / Fly / Bounce ...). Measured with the player's lead dropped too: s3738 d47 +14 (the player's Dig second turn after the foe's Sand-Attack miss keeps the lead, since its first turn tail is 7 .. 10 rows short, see below).
3. `HPD8_SHAPE_A_MOVE_IDS`: Fly (19) joins the shape-a body rules (the Fly strike ended 8 rows early once the lead was gone; s165 d11 207 -> 176).
4. `TWO_TURN_AFTER_CONFUSION_PRINT_ROWS`: 46 -> 57 (46 + the 11-row walk, s8108 d12; the window alone would take 59 .. 63, 63 is its minimum at mass 385 against 397 at 57, T2-fitted, left at the derived 57).

Items 1 - 3 only improve together: the predicate alone, or the predicate with the lead drop for both sides, raised T2 (+134, then +34 with Fly missing).

**Labs (ON, `labCompare.sh --scene on`, mass before -> after):** ttb1 Dig 27 -> 15, ttb1 Fly 23 -> 6, ttf1 Dig 200 -> 192, ttf1 Solar Beam slowfoe 150 -> 111, chg2 Fly opponent 4 -> 2, chg2 Fly player 4 -> 2, prep11 Fly alt 25 -> 16; the other 19 labs (bdt1 / stm1 / cfs1 / wsh1b / ekd1 / bht1 / chg2 Bounce, Dive, Sky Attack / fsc1 / aud242j / bcm1) unchanged.
**T2 (25 ON / 24 OFF aligned seeds, 0 missing / 0 extra):** ON mass 4,293 -> **4,246** (exact 4,062 -> 4,068); changed seeds s6 121 -> 109, s165 207 -> 176, s8108 401 -> 397; OFF 470 -> 470 (exact 923 / offset 210, unchanged).
**Census 0..199:** ON eventsDigest + errors identical 200/200, 12 battles with changed commands (timing only), OFF fully byte-identical 200/200.
**Named play change:** the ROM-faithful 11-row press-to-print confirm walk now also applies when a miss or a status move is the player's first action after the foe's locked Dig / Fly (Scene ON); the Fly body gets the shape-a hit tail.
**Tests:** 237 files / 2,070 tests (every file importing `battleResolutionPresentation.ts` / `liveMoveAnimation.ts`, `randomRoundSoak*`, `lbrd`) and 39 further files / 924 tests (grep of Fly / Dig / Bounce / continuation / chg / aud2 / fam1 / apx / fch) green, no pin moved; `npm run typecheck`, `npm run test:gate` (360 files / 2,839 tests), `npm run build` green. No move animation script or `moveAnimSounds.ts` was touched (`battleSoundTable --check` / `fam1*` not needed; fam1 files were run anyway).

**Left:**
- **LANDED by dgt1 (346591ce2).** **s3738 d47 (player's Dig after the foe's Sand-Attack miss)**: the engine's first-turn tail of the player's Dig is 7 .. 10 rows short (turn-end at 578 against ROM `FirstTurnSemiInvulnerable+0x5` 588), so the second turn is -9 with the player lead and -16 without it. Fix the Dig first-turn tail, then drop the player lead.
- **LANDED by dgt1 (64ca8a034; s2230 d5 +13) / measured by dgt1 (the chg2 Bounce lab masses are an RNG artifact, see dgt1).** **s2230 d5 Bounce (+13) and chg2 Bounce labs (314 / 5114)**: unchanged; Bounce's chain has its own paralysis / wake-up offsets.
- **Fly / Dig second-turn lead for other previous bodies** (placeholder Tackle / Growl) still rely on the lead as cover.
- The after-confusion constant has a second fit (63) that one window prefers.

## fpr1 (2026-11-24, side lane, Scene ON first, OFF checked): Focus Punch strike body SE lead (LANDED), item chain after the asleep SLP animation (LANDED, t2k10 class 6 s310 d4 / d5); the rest is carried or a menu-less forced-turn term

Base: fold-20261124d (`1af980e6d`). Commits: `a4475a832` (264 body lead), `04e84697d` (asleep item lead). Evidence (git-ignored): `.integration/evidence/fpr1/` (`t2-{base,a1,b1}`, `lab-{base,a1,slp,slp2}`, `a/` probes of s1415 d38..d52 / s310 d2..d6). Re-measured windows by path: successful strike (pre-pass print, charge, body), lost focus after a hit / hp / status, second mover, behind Substitute.

### 1. Focus Punch (264) strike body SE lead -2: LANDED by fpr1 (`BODY_SOUND_LEAD_ROWS` `[264, -2]`)
- `Move_FOCUS_PUNCH` reaches its first `playsewithpan` after two `loadspritegfx`, `delay 1`, the IsContest / IsTargetPlayerSide task + jump pairs, `waitbgfadein`, monbg and `setalpha`; the four body SEs were 2 rows early on the clock in the `mechanic-focus-punch-*-on` labs and in T2 s1415 (every strike window -2). Same sign as the Struggle `[165, -2]` / Rest precedents.
- Labs (ON, mass): fpc / mechanic focus-punch set 77 -> 53. T2 ON 4,340 -> 4,316 (s1415 -24). Pin: `tests/fpc180FocusPunchLive.test.ts` (new test, 264 `soundAgeLeadFrames` -2).

### 2. Item chain after the asleep SLP status animation: LANDED by fpr1 (`HELD_ITEM_EFFECT_AFTER_ASLEEP_LEAD_FRAMES` 10, `heldItemEffectAfterAsleepLead`)
- Not Focus Punch specific: s310 d4 / d5 are a Leftovers chain behind `BattleScript_MoveUsedIsAsleep` (status-animation SLP, 3-row jump to MoveEnd, then the item script restarts). New labs `tools/battle-lab/fpr1-rest-leftovers-{on,off}.json` (Rest, then the opponent's attack on a sleeping Leftovers holder) reproduce it generically.
- ROM: `ItemHealHP_Ret+0x7` SEs sit 16 rows after the engine command start; the engine's 15-row restart lead put them 23 after, i.e. +5 (plus +2 carried from the SLP SE 197). Lead 15 -> 10 when the receipts before the item animation are the asleep status-animation + MoveEnd.
- Lab fpr1-rest-leftovers-on ON mass 38 -> 13 (item SEs now +2, carried from SE 197 +2; OFF 0 -> 0). T2 ON 4,316 -> 4,266 (all of it s310, 236 -> 186). Pin: `tests/fpr1AsleepHeldItem.test.ts`.

### 3. Acceptance (fold-20261124d -> `04e84697d`)
| | before | after |
|---|---:|---:|
| T2 ON mass (exact) | 4,340 (4,059) | 4,266 (4,079) |
| T2 OFF mass (exact) | 476 (921) | 476 (921) |
| missing / extra | 0 / 0 | 0 / 0 (both scenes) |
| labs (ON) focus-punch set / rest-leftovers | 77 / 38 | 53 / 13 |

- Census 0..199 (`lsd194Census.sh` shards 0 1, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 in ON and OFF; OFF byte-identical 2 / 2, ON 7 of 200 battles changed in timing fields only (0 type changes). tree/ copies deleted.
- Tests: all 141 files importing `battleResolutionPresentation.ts` + `randomRoundSoak*` + `lbrd` + the new files pass; no pin needed re-pinning. No animation script / `moveAnimSounds.ts` change, so `battleSoundTable.ts --check` / `fam1*` not needed.
- Play change named: Scene ON Focus Punch strike body SEs play 2 rows later, and a Leftovers animation after an asleep turn starts 5 rows earlier (both ROM-faithful); no rule / RNG / event-order change.

### 4. What is left (measured, not landed)
- s1415 d50 second Focus Punch pre-pass SE 171 is -11: the turn is a forced (menu-less) one; the ROM has ~11 extra rows (foe AI choose-move rows 705 -> 713, then `BattleScript_FocusPunchSetUp` at 718), the engine's message -> SE gap is 11 in both cases. Needs a forced-turn lead for the pre-pass message in the same place as the Struggle forced-handoff hold (`tests/enc276ForcedTurnNoMenu.test.ts`); one window, not landed. **LANDED by fpl2 (Scene ON, +11 rows on the pre-pass box after a Leftovers heal; see "fpl2").**
- **LANDED by hic1 (the Yawn-sleep shape: `BattleScript_YawnMakesAsleep` SLP animation + Leftovers chain; see "hic1")** s1415 res1 / 11 / 15 / 18 and s2230 res2 item chains after the SLP animation did not move (their receipts before the item script differ from the lab's); the recipe above covers only the status-animation + MoveEnd shape. Re-probe those seeds' preceding events before widening it.
- **LANDED by opr1 (see "opr1")** Scene OFF: the Leftovers print after the asleep turn is +8 in `fpr1-rest-leftovers-on.off` (print only, no SE, so T2 OFF cannot see it).
- SE 90 -> item chain -3 / -4 (s310 d2, s1415 d47 / d48): mostly carried from fpf1's remaining -5; +-1 / +2 body windows after Rest / Yawn / Cross Chop are jitter / carried from the preceding command.

## mlb1 (2026-11-25, ts lane, Scene ON first, OFF checked; S11 sound timing, ISSUES #219): Mean Look / Block print rows + Block SE lead (LANDED); Swords Dance and Leech Seed share one per-action used-print lead term (measured, patch carried, tests need re-pins)

### 1. Mean Look (212) / Block (335): LANDED by mlb1 (`LIVE_MOVE_LEADLESS_TAIL_ROWS` `[212, 7], [335, 7]`, `BODY_SOUND_LEAD_ROWS` `[335, 3]`)
- Block shares `BattleScript_EffectMeanLook` with Mean Look / Spider Web. ROM: the "can't escape" print is `EffectMeanLook+0x2a`, 7 rows after the animation's rows (labs: print first glyph 247 for the Mean Look command at 64, 213 for Block at 60); the engine printed it 7 rows early. A leadless body's tail moves the print: tail 7 for both.
- mtl1's "s165 d17 Mean Look" is Block (move 335): its engine body is the non-live placeholder, which also played its SEs 3 rows late: `[335, 3]` (positive = earlier). Spider Web (169) shares the script but has no lab; unmeasured.
- Labs ON: five Mean Look labs mass 21 -> 14 each (prints 14 -> 0 each; the rest is the missing Tackle mv33 body SE, not this term); new `tools/battle-lab/mlb1-block-golbat-player-on.json` mass 33 -> 14, prints exact. T2 ON mass 4,103 -> 4,069 (s165 176 -> 142), exact 4,108, 0 missing / 0 extra. OFF unaffected (no Mean Look window; census OFF byte-identical 2 / 2).
- Census 0..199 (`lsd194Census.sh` shards 0 1, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 ON and OFF, ON 8 of 200 battles changed (timing only, 0 type changes). Tree copies deleted.
- Play change named (Scene ON, ROM-faithful): the Mean Look / Block "can't escape" print starts 7 rows later and Block's SEs 3 rows earlier.
- **Re-pinned, named:** `tests/fixtures/ais2-ai-switch-rom-frames.json` (Scene ON, seed 2741): the foe's Mean Look now takes the ROM's +7 rows, so lo 3876 -> 3883, hi 4126 -> 4133, `romFrameOffset` 5 -> -2 (the same ROM md5 frames, 7 engine frames later; `BattleScript_EffectMeanLook+0x2a`). New pin: `tests/mlb1MeanLookBlockBody.test.ts` (body start -> print 183 / 153 rows, SE lead 3).

### 2. Swords Dance (14) start lag and Leech Seed (73) turn-1 SE -1: ONE mechanism, measured; **LANDED by lpa1** (see "lpa1")
- The engine's command / `liveMoveSourceAge` clock is identical in the three Swords Dance labs (same `stat` 2 rows + `move-animation` lead 1 + tail 5, age 1 at the first row, no seGate), and the stats-change SE 239 after it is off by the same 1 / 2: so it is not a command shape. The cause is the tick lead stamped on the table SEs and the stat-change SEs (`setSoundTickLead(usedMoveBodySoundLeadOf / usedMoveAnimSoundLead)` in `tickSounds.ts`): `min(u - 2, 2)` from the turn's FIRST used print (`usedMovePrintU`, hcr2c), applied to every later action of the turn. The ROM's lead follows the action's own used print: hie5 (foe Swords Dance second, own u 4, turn u 3: lead 1 -> needs 2), cre1 (player Swords Dance after a confused foe Confuse Ray, own u 73, turn u 2: lead 0 -> 2), mtl1-painsplit-leech (Leech Seed second, own u 2, turn u 3: lead 1 -> 0).
- Patch measured (kept in `.integration/evidence/mlb1/lead-per-action.patch`, 74 lines, git-ignored): `laterActionPrintU(state)` (Scene ON, segment 0, command's own preceding USEDMOVE print that is not the turn's first; u >= 2, no upper bound) feeding `actionSoundLeadBase` (replaces `base` in `usedMoveBodySoundLeadOf`) and a new `usedMoveAnimSoundLeadOf(state)` used by the two `usedMoveAnimSoundLead` stamps in `tickSounds.ts`; the turn's first action keeps the turn-level lead.
- Result before landing: labs Swords Dance mass aud242a 0 -> 0, hie5 2 -> 0, cre1 4 -> 0 (hie5 12 exact, cre1 28 exact); mtl1-painsplit-leech-s1-on 11 -> 3 (the rest is Pain Split's own `[220, 3]` lead, +1 x 3, fitted with the old second-action lead 1); etp1-leechseed-on 0 -> 0. T2 ON mass 4,069 -> 3,795 (-274), exact 4,108 -> 4,276, 0 missing / 0 extra. Census 0..199 eventsDigest + error identical 200 / 200 ON and OFF, 0 changed commands.
- Why not landed: 8 tests in 3 files move by 1 and need judged re-pins (the first chunk of the 85 sound-lead importers; the other two chunks were not run): `tests/aud260MoveAnimSounds.test.ts` (Recycle turn 2, rows +1: 1471 / 1495 / 1520 / 1610), `tests/aud262MoveAnimSounds.test.ts` (Present heal offset -4 -> -3), `tests/cry1CryTasks.test.ts` (Roar ROAR_1: pidgey-player 391 -> 392 = the ROM's, jynx-player 389 -> 390 = the ROM's, pidgey-opponent 410 -> 411 = ROM +3, worse by 1; their later rows shift one frame with it). Next step: apply the patch, re-pin the improving ones, refit Roar opponent / Pain Split's `[220, 3]` (probably 2) by lab, run the other two importer chunks, T2 OFF is untouched (Scene ON only).

### 3. Left
- Spider Web 169 (shares `EffectMeanLook`) has no lab; the Tackle (mv33) body SE missing in the Mean Look labs (mass 14 each).
- Per-action lead patch above (-274 T2 ON mass), then Pain Split `[220, 3]` and Roar-opponent refits.
- Not run by this worker: `npm run test:gate` / `npm run build` if listed in PROGRESS.md as not run (see the top entry).

## hic1 (2026-11-24, side lane, Scene ON first, OFF checked): t2k10 class 2 (held-item / berry chains) - the end-turn Yawn-sleep chain LANDED (SLP animation lead + item restart lead); the other groups are jitter or carried

### 1. Re-measure and grouping
Fresh `rescoreAll.sh` (base `2064b6f3d`) + `t2k4/cmd.sh` + `attr.py` + `t2k10/classes.py on 12`: ON T2 exact 4108 / offset 1769 / 0 missing / 0 extra / mass 4103; class 02 (held-item / berry chain) 710 mass over 59 windows, class 05 (tick / status animation) 455. Class-2 windows grouped by the command before the item script:
- **Yawn makes asleep (s1415 d11 / d15 / d18 / d1, s2230 d2)**: `BattleScript_YawnMakesAsleep` (`statusanimation; printstring FELLASLEEP; waitmessage LONG; updatestatusicon; waitstate; makevisible; end2`) then a Leftovers `ItemHealHP` chain. Item windows +6 (about 105 mass) plus the SLP SE 197 windows in class 05 (-8 .. -12, about 59 mass). **LANDED.**
- stat-message then item (+1 jitter), message-message-item (-1 jitter), hit / hp / item (-1 / -2): carried from the preceding command; not a lead.
- Not landed: s1415 d1 +19 (a second chain, status-icon 12 + berry; the ihl1 / gen:102 case), s8108 d44 (+1 after hit SE 14, previous -13), s648 d6 (Leech Seed + heal), s1415 d21 (-7 after Curse), s1415 d50 (forced-turn pre-pass, fpr1 item). (s1415 d50: **LANDED by fpl2**; s1415 d21 is a Curse-body message-spacing window, not Yawn: see "fpl2")

### 2. Landed (Scene ON only, `battleResolutionPresentation.ts`)
- `YAWN_SLEEP_ANIMATION_LEAD_ROWS` = 8, `yawnSleepAnimationLeadRows`: the `BattleScript_YawnMakesAsleep` SLP status-animation command gets `seGateFrames` 8 (when the real IsBattleSEPlaying gate is 0), so the SE and the message after it shift together. ROM (probe s1415 d11, s2230 d2): `MoveEnd+0` -> `YawnMakesAsleep+0` is 8 rows, SLP SE at MoveEnd + 12 / 13; the engine's command started on the MoveEnd row (SE at +4).
- `HELD_ITEM_EFFECT_AFTER_YAWN_SLEEP_LEAD_FRAMES` = 9 (`heldItemEffectAfterYawnSleepLead`, sibling of fpr1's asleep lead, keyed on the previous command's source label): the Leftovers command after the Yawn sleep print is 6 rows shorter than the generic 15-row restart lead (T2 item SEs +6 against the SLP SE; lab +8 -> +1).
- Lab `tools/battle-lab/hic1-yawn-leftovers-{on,off}.json` (new; Yawn foe with Leftovers, three turns, Sonic Boom so the foe survives); pin `tests/hic1YawnSleepChain.test.ts`.

### 3. Acceptance (`2064b6f3d` -> `642af57f0`)
| | before | after |
|---|---:|---:|
| T2 ON exact / offset / mass | 4108 / 1769 / 4103 | 4121 / 1756 / 4021 |
| T2 OFF exact / offset / mass | 923 / 210 / 470 | 923 / 210 / 470 |
| missing / extra | 0 / 0 | 0 / 0 (both scenes) |
| class 02 mass (windows) | 710 (59) | 615 (54) |
| class 05 mass | 455 | 468 (the SLP SE windows with a -8 head now over-shoot a few rows; net class 2 + 5 -82) |
| lab hic1-yawn-leftovers-on SE mass / PRINTS mass | 34 / 25 | 28 / 17 |
| lab hic1-yawn-leftovers-off SE / PRINTS mass | 0 / 27 | 0 / 27 |

- Census 0..199 (`lsd194Census.sh` shards 0 1, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 in ON and OFF; OFF byte-identical 2 / 2, ON 4 of 200 battles changed in timing fields only (0 type changes). tree/ copies deleted.
- Tests: tests importing the changed file + `randomRoundSoak*` + `lbrd` pass; no pin needed re-pinning.
- Play change named: Scene ON, the end-turn Yawn sleep animation / message starts 8 rows later and a Leftovers animation after it 6 rows earlier (ROM-faithful); no rule / RNG / event-order change.

### 4. What is left (measured, not landed)
- The Yawn SLP offset depends on the preceding command's tail: ROM MoveEnd -> SE is +12 after ButItFailed / hit messages but the engine's command begins 8 .. 12 rows early depending on the preceding print hold (Curse stat print vs ButItFailed); a single constant of 8 over-shoots the Curse shape (s2230 d2, s310 d3) by about 4 rows. A per-previous-command lead needs the hie5-style kernel term (exec counts do not explain it: T = 1 / 2 / 1 for the three shapes). **fpl2: does not reproduce on the merged tree (Yawn SE 197 exact after Curse in s2230 d2 / s310 d3 and in lab ycl1-yawn-after-curse-on); no rule landed (see "fpl2").**
- The items listed under 1 "Not landed". Scene OFF: the Leftovers print after Yawn sleep is -2 (turn 2) / +5 (turn 3), the hie turn-1 +6 term; print only, T2 OFF cannot see it.

## dgt1 (2026-11-24): the player's Dig first-turn tail and s2230 d5 Bounce -- LANDED (two commits)

Scene ON first, OFF as the control. Base `ae7e7d3fd` (mmc1 tip). Code commits `346591ce2` (mechanism 1) and `64ca8a034` (mechanism 2, tree `2c2cc650a`). Presentation / sound timing only: census eventsDigest identical. Evidence (git-ignored): `.integration/evidence/dgt1/`.

**Mechanism 1 (`346591ce2`): the player's charging turn after a modelled action, then the player's second-turn lead dropped.** ROM (chg4-dig-lightscreen-on, T2 s3738 d47): `BattleScriptFirstChargingTurn` animation end 468 -> dug-hole glyph 476 (the orword / setmoveeffect / seteffectprimary / copybyte / printfromtable rows), glyph -> `FirstTurnSemiInvulnerable+0x5` 560 (84 rows against the engine's 83), `MoveEnd` 562 -> next turn's used print 585 (25 against 23). The engine's glyph was 10 rows early and the chain to the next print 13 rows short; the second-turn press lead (`twoTurnSecondPrintLead`) was cover. Rule (`playerChargePrintAfterModelledAction`, Scene ON, player attacker, Dig / Fly / Dive / Bounce / Skull Bash / Sky Attack, previous action ends in `BattleScript_MoveEnd` with a modelled body): the dug-hole glyph gets `leadFrames` 10 and its hold +3; the same moves' second-turn lead is then dropped exactly as for the foe (mmc1) and Solar Beam (ttb1).
- **Play change named (Scene ON, ROM-faithful):** the player's Dig / Fly / Dive / Bounce / Skull Bash / Sky Attack first charging turn after a modelled action opens its dug-hole glyph 10 rows later with 3 more hold rows, and its second turn starts without the press lead.
- Labs: chg4-dig-lightscreen-on 44 -> 20, stm1-sd-dig-on 50 -> 24, the other 39 labs unchanged. T2 ON mass 4,246 -> 4,195 (exact 4,068, only s3738 moves: 323 -> 272; res47 second-turn SEs -9 -> -3). The first-turn SE 175 stays -4 there (a standing body-dependent offset, not touched).
- Pins: new `tests/dgt1PlayerDigTail.test.ts` (chg4-dig-lightscreen-on SE 141 / 13 at 808 / 846 and 1756 / 1794; fails on the base with 802 / 1750). `tests/animation/liveFlyBounce.test.ts` was already red on the mmc1 tip: the Fly strike body is 76 rows since mmc1's Fly shape-a body (it pinned 68); re-pinned `rows: [43, 76]` (not caused by dgt1; measured at the base with the file checked out).

**Mechanism 2 (`64ca8a034`): a charger that woke up first (s2230 d5, Bounce).** The T2 window is the player's turn opening with `BattleScript_MoveUsedWokeUp` (wake-up print + status icon), then the Bounce charge. `chargeTurnSoundLead` returned no lead for any detour except confusion, so the first SE 203 sat at engine 129 against ROM 116 (+13, all later rows of the turn within 1). Rule: `CHARGE_TURN_AFTER_WAKE_UP_SOUND_LEAD_ROWS` = 13 (sound clock only, the command durations and pixels are untouched), the wake-up twin of the after-confusion 11. One ROM window only (no lab has a woken charger); thaw is not covered.
- Labs: all 38 compared labs identical (no lab has a woken charger). T2 ON 4,195 -> **4,182** (exact 4,068 -> 4,069, only s2230: 368 -> 355). No pin moved (80 test files naming Bounce / wake / soundAgeLeadFrames green).

**Bounce labs (the 314 / 5114 masses): measured, no rule needed.** `chg2-bounce-opponent-on` 314 and `chg2-bounce-player-on` 5,114 .. 6,138 are an RNG artifact: with the default engine RNG the foe's / player's accuracy rolls disagree with the ROM, so the engine misses (or hits) where the ROM does the opposite and the rows no longer pair. With `ENGINE_RNG_SEED` 2 .. 6 (opponent lab) the mass is 5; with `ENGINE_RNG_SEED=5` (player lab) it is 192 (`b4mEngine.ts` documents the seed; the lab list does not carry it). What remains in the player lab at seed 5 is the no-previous-action first turn: dug-hole glyph -8 (Dig / Bounce -8, Dive -7, Fly -5, Sky Attack -2 at lab start, every lab above: E - 2 rows), the following print -8 .. -10 and the foe's hit SEs -9.

**Left (recipe).**
- **Lab-start (no previous action) first charging turn:** the glyph is E - 2 rows early (Dig / Bounce 8, Dive 7, Fly 5), and the rows are not just a lead: in the Dig labs the next foe chain (`PrintMoveMissed` -> `MoveMissed`) reconverges to 0 at `MoveMissed+0x2` with the glyph 8 early, so a flat +8 lead makes it +8 late; the foe's hit SEs after a Bounce (seed 5) stay -9 until the MoveMissed first-print rule (mmc1: 11 rows early) is separated from the glyph lead. Recipe: give the player's lab-start glyph its E - 2 lead only when the next action is not a miss chain, and re-measure bdt1-dig-player / chg2-bounce-player (ENGINE_RNG_SEED=5) / prep11-bounce-alt-ponyta.
- Wake-up first Bounce: only one window; a second ROM window (a woken Dig / Fly) would confirm 13 for the other moves.
- Standing: first-turn SE 175 -2 .. -4 on the Dig labs (chg4 opener).

**T2 (25 ON / 24 OFF aligned seeds, 0 missing / 0 extra):** ON mass 4,246 -> **4,182** (exact 4,068 -> 4,069; changed seeds s3738 323 -> 272, s2230 368 -> 355), OFF 470 -> 470 (exact 923 / offset 210, unchanged).
**Census 0..199** (`lsd194Census.sh` shards 0 1, base `ae7e7d3fd` vs the working tree of each commit): eventsDigest + error identical 200 / 200 in both scenes after mechanism 1 (ON 4 battles with changed command timing, OFF byte-identical 200 / 200) and after mechanism 2 (ON 200 / 200 identical commands, only the sound rows move). Tree copies deleted.
**Tests:** 423 files / 5,711 tests (every file importing `battleResolutionPresentation.ts` / `liveMoveAnimation.ts`, `randomRoundSoak*`, `lbrd`, Dig / Fly / Bounce / continuation / chg greps) green after mechanism 1 except the mmc1-stale `liveFlyBounce` pin (re-pinned); 80 files naming Bounce / wake / `soundAgeLeadFrames` green after mechanism 2; `npm run typecheck`, `npm run test:gate` (360 files / 2,839 tests), `npm run build` green. No move animation script or `moveAnimSounds.ts` was touched.

**Supervisor fold note (2026-11-25):** mechanism 1 (`346591ce2`, the player's charging-turn tail) is folded. Mechanism 2 (`64ca8a034`, `CHARGE_TURN_AFTER_WAKE_UP_SOUND_LEAD_ROWS` 13 for a charger that woke up first) is **not folded**: it rests on one T2 window (s2230 d5) with no lab, the same bar under which ttf1's Solar Beam-only drop and ait1's 102 tray were held. It stays on branch `worker/integration-20261124-230452` as a recipe; land it with a wake-up -> charge lab pair. The liveFlyBounce re-pin to the literal 76 was replaced by the mmc1 helper form (68 + `hpd4BodyRows`).

- The items listed under 1 "Not landed". **LANDED by opr1 (see "opr1")** Scene OFF: the Leftovers print after Yawn sleep is -2 (turn 2) / +5 (turn 3); print only, T2 OFF cannot see it.

## opr1 (2026-11-25, side lane, Scene OFF): the two print-only Scene OFF item residuals LANDED (Leftovers after an asleep turn, Yawn sleep print + Leftovers / berry after it, Leftovers after a ButItFailed print)

Base: fold-20261124e (`c4755ad68`). Evidence (git-ignored): `.integration/evidence/opr1/` (`lab-base`, `lab-base2`, `lab-a1`, `lab-a2`, `lab-after`, `t2-{base,after}`). All in `battleResolutionPresentation.ts`, Scene OFF hold only (the ON path is unchanged).

### 1. Item print after an asleep turn (fpr1 section 4 bullet): LANDED by opr1 (`HELD_ITEM_EFFECT_AFTER_ASLEEP_OFF_LEAD_FRAMES` 7, `heldItemEffectAfterAsleepOffLead`)
- Scene OFF skips `statusanimation`, so the kernel has no status-animation receipt: the event before the item chain is the `BattleScript_MoveUsedIsAsleep` print + MoveEnd. ROM (`fpr1-rest-leftovers-off`): `MoveEnd+0x0` 1627 -> `ItemHealHP_End2+0x0` 1635 -> Pausex20 -> `ItemHealHP_Ret+0xa` print 1672 = 45 rows; the engine's 15-row restart lead put it at 1680 (+8). The hold's lead is now 7 (the hold is the 36 script executions + lead).

### 2. Yawn sleep print and the item chain after it (hic1 section 4 bullet): LANDED by opr1 (`YAWN_SLEEP_OFF_PRINT_LEAD_FRAMES` 11, `HELD_ITEM_EFFECT_AFTER_YAWN_SLEEP_OFF_LEAD_FRAMES` 6, `BattleScript_ButItFailed` in `HELD_ITEM_LEAD_DELTA_MESSAGE_LEADS`)
- `BattleScript_YawnMakesAsleep` print (Scene OFF, `statusanimation` skipped): ROM `MoveEnd+0x0` 1638 -> `YawnMakesAsleep+0x0` 1647 -> print 1650 = MoveEnd + 12; the engine printed on MoveEnd + 1 (-11 / -12 in every OFF Yawn lab). A `move-animation` hold of 11 rows now sits before the print (a new presentation command in the segment; no event change).
- The Leftovers / Chesto print after it then came 9 rows late (-2 + 11), so the item hold's lead after the Yawn print is 6 (15 - 9): ROM print 1777 = engine 1777; the Chesto berry print in `mechanic-yawn-endturn-items2-chesto-off` -3 -> -1.
- Turn 3 shape (Yawn fails: `ButItFailed` print, MoveEnd, Leftovers): the ROM print is MoveEnd + 46, the engine's 51 (+5): the `BattleScript_MoveMissed` miss-shape delta (bcm1, `HELD_ITEM_AFTER_MESSAGE_LEAD_DELTA` 5) applies to `BattleScript_ButItFailed` too (restart lead 15): +5 -> 0.

### 3. Acceptance (`c4755ad68` -> `37a352926` + test commits)
| | before | after |
|---|---:|---:|
| lab fpr1-rest-leftovers-off PRINTS mass | 8 | 0 |
| lab hic1-yawn-leftovers-off PRINTS mass | 27 | 9 (the -1 left is carried from the asleep print of turn 3) |
| lab mechanic-yawn-endturn-items2-chesto-off / -transition-off PRINTS mass | 19 / 16 | 6 / 5 |
| other OFF item / asleep labs (hie1-{leftovers,sitrus,shellbell,cheri}, ihm1-sbell-{hp,nve}, bcm1-bounce-leftovers-plr, mechanic-yawn-landing, attack-canceler-asleep, pau3-rest, bdt1-rest3-player, etp1-{spore,leftovers}, mechanic-endturn-items1-leftovers, mechanic-sleep-talk-whiscash-spore) PRINTS mass | unchanged | unchanged (all 15 identical) |
| T2 OFF exact / offset / mass (`rescoreAll.sh`, OFF only) | 923 / 210 / 470 | 923 / 210 / 470 (SE-blind: 0 missing / 0 extra) |
| T2 ON | unchanged by construction (the ON paths are not edited; the new code is behind HITMARKER_NO_ANIMATIONS / the OFF hold) | |

- Census 0..199 (`lsd194Census.sh` shards 0 1, `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 in OFF and ON; ON byte-identical 2 / 2 (0 changes); OFF 21 of 200 battles changed (60010 commands), 4 with a type-sequence change = the inserted Yawn `move-animation` hold (a presentation command, not an event). tree/ copies deleted.
- Tests: the 260 files importing `battleResolutionPresentation.ts` or naming the constants + `randomRoundSoak*` + `lbrd` pass; one test needed a change: `tests/sag130StatusSeGate.test.ts` (ON vs OFF status-SE gate) now drops the OFF Yawn print pause from its OFF command list (it is not an SE gate; the ROM row it matches is MoveEnd + 12 above). New pin `tests/opr1OffPrintLeads.test.ts`.
- Play change named: Scene OFF, the end-turn "fell asleep" print appears 11 rows later and the Leftovers / berry print after an asleep turn, a Yawn sleep, or a failed Yawn lands on the ROM row (the next press moves with it); no rule / RNG / event-order change.

### 4. What is left (measured, not landed)
- hic1-yawn-leftovers-off: the turn-3 asleep print and the Yawn / ButItFailed prints after it are -1 (carried from the turn start, 1 row; the same -1 sits on the turn-2 Yawn print in the chesto lab).
- The Yawn sleep print lead of 11 is measured on the ButItFailed-preceded shape only (the three OFF Yawn labs); a Yawn sleep after a hit message or a Curse print is unmeasured in OFF (the ON side showed the lead depends on the previous command's tail, hic1 section 4).
- `mechanic-yawn-endturn-*-off` / `fpr1` "missing" rows are the MoveEnd+0x9 print the lab compare cannot align (unchanged).

## lpa1 (2026-11-25, integration lane, Scene ON; S11 sound timing, ISSUES #219): lead per action LANDED (mlb1 section 2), Pain Split [220, 4], Recycle [278, 5]

- **Landed** (`552bf6a43`, `battleResolutionPresentation.ts` + `tickSounds.ts`): `laterActionPrintU` / `actionSoundLeadBase` / `usedMoveAnimSoundLeadOf` (mlb1's patch, applied unchanged): in Scene ON the tick lead min(u - 2, 2) of the table SEs and the stats-change SEs is taken from the action's OWN used-move print, not the turn's first. Source argument re-read on the ROM rows of the labs: hie5-swordsdance-foe-on (the foe's Swords Dance, own u 4 after a first u 3: lead 1 -> 2; the engine's command-to-SE gaps 12 / 13 become the ROM's 11) and mtl1-painsplit-leech-s1-on (Leech Seed, own u 2 after a first u 3: lead 1 -> 0; SE 142 at ROM 1912 etc.). One addition to the patch: a called move's print inside a calling move's action (the nearest earlier used print is Metronome 118 / Mirror Move 119 / Sleep Talk 214 / Nature Power 267 / Assist 274) is not a later action and keeps the turn-level lead, because no Scene ON ROM row measures it (tests/mvs1CalledMoveSounds.test.ts METRONOME -> SUBSTITUTE Scene ON stamped rows moved 2 frames earlier without it; the Metronome labs diverge from the ROM on the called move, so they cannot judge it). Scene OFF is untouched (`laterActionPrintU` returns null; `usedMoveBodySoundLeadOf` returns 0 first).
- **Constants re-derived on their labs, same commit:** `BODY_SOUND_LEAD_ROWS` Pain Split `[220, 3]` -> `[220, 4]` (it had compensated the old second-action lead 1: mtl1-painsplit-leech-s1 / s2, aud261-painsplit-player / opponent are now ROM-exact, +1 x 3 -> 0); Recycle new `[278, 5]` (the lead change alone moved aud260-recycle-player +4 -> +5 rows; the +4 was Recycle's ATTACKSTRING -> first SE gap, ROM 36 vs ours 40, which the turn-level lead hid; the four SE rows are now the ROM's 1466 / 1490 / 1515 / 1605).
- **Labs ON (`labCompare.sh`, mass before -> after):** aud242a-swordsdance-opponent 0 -> 0, hie5-swordsdance-foe 2 -> 0, cre1-conf-swordsdance-s1 4 -> 0, mtl1-painsplit-leech-s1 / s2 11 -> 0, mtl1-confray-leech-s1 / s2 11 -> 0, aud261-painsplit-player / opponent 3 -> 0, aud260-recycle-player 21 -> 5 (the rest is the held-item rows +1), aud262-presentheal-player 24 -> 18, prep16-hist-psychup-{opp,player}-after-swordsdance 30 -> 6; unchanged: etp1-leechseed*, aud250 / lse1 leech seed (0), aud262-present-player 30, cry1-roar-* 1 / 2 / 1 (SE lab kind only), etp1-roar 1, prep16 overheat 31 / 40, silverwind-player 1218 (unrelated), subp1m-roar 35. No lab got worse.
- **T2 ON** (`rescoreAll.sh`, base `450e6e58e` -> `552bf6a43`, `.integration/evidence/lpa1/t2-{base,after}`): exact 4121 -> 4292, offset 1756 -> 1585, mass 3936 -> 3659 (-277), 0 missing / 0 extra; stat-change SE exact 55 -> 69. T2 OFF: not changed by construction (see the census).
- **Census 0..199** (`lsd194Census.sh` shards 0 1 + `rst197CensusDelta.py --digest`, `450e6e58e` vs `552bf6a43`): eventsDigest + error identical 200 / 200 ON and OFF, type-sequence changes 0; OFF byte-identical 2 / 2. Tree copies deleted.
- **Pins moved, each against its ROM fixture:** `tests/aud260MoveAnimSounds.test.ts` Recycle turn 2 rows ROM + 4 -> ROM + 0 (ROM 1466 / 1490 / 1515 / 1605); `tests/aud261MoveAnimSounds.test.ts` Pain Split offset -1 -> 0 (aud261-painsplit-player / opponent ROM rows); `tests/aud262MoveAnimSounds.test.ts` Present heal -4 -> -3 (one frame nearer the ROM's rows, lab mass 24 -> 18); `tests/cry1CryTasks.test.ts` Roar ROAR_1 drift: pidgey-player -1 -> 0 (ROM 392) and jynx-player -1 -> 0 (ROM 390) now exact, pidgey-opponent +2 -> +3 (ROM 408: **one frame worse, left**; no constant fits the two player labs and the foe lab together), the start-to-cry offsets 16 -> 17 x 3, the second-cry / duck rows follow the first (same relative rows). Importer run: all 398 files importing the sound modules (+ aud2*, cry*, animation/live*, randomRoundSoak*, lbrd): 4 chunks; no other file moved.
- **Pre-existing, not lpa1's:** `tests/animation/liveFieldfxMoveAdapters.test.ts` (BLOCK) and `tests/animation/liveHBufferS1MoveAdapters.test.ts` (MEAN_LOOK) fail on the base `450e6e58e` too (their command-row lists are 7 rows shorter than the engine's since mlb1's Mean Look / Block tail 7): they need mlb1's re-pin, verified by running them with this patch reverted.
- **Left:** Roar opponent +3; Recycle held-item rows +1 and aud262-present-player +1 .. (separate terms); Scene ON called-move (Metronome) lead has no ROM row.


## t2k11 — re-rank of the S11 sound-timing mass at the frozen engine `ffe35b64a`, ranked "Next" list for the next run (measurement only; no src/ or tests/ change)

Base: `ffe35b64a` (lpa1 landed, supervisor T2 ON 3,659 / exact 4,292, OFF 470 / 923). Tools: `tools/integration/t2k11/` (`detail.py`, `permove.py`, `repeats.py`) on top of `tools/integration/t2k10/classes.py` and `tools/integration/t2k4/`. Evidence (git-ignored): `.integration/evidence/t2k11/` (`t2/` the rescoreAll output, `c/` cmdtrace, `classes.txt`, `detail-{on,off}.txt`, `permove-{on,off}.txt`, `repeats-{on,off}.txt`, `s-poison/`, `s-tick/`, `s-tick1/`, `p/on/` probes, `lab-gsp3-base/`). The T2 seeds are the main tree's t2n dir (read-only); the engine replay and every output stayed in this worktree.

### 1. T2 on this tree (rescoreAll.sh, both scenes, run split by scene)

| Scene | mass | exact / offset | missing / extra | families |
|---|---:|---:|---:|---|
| ON | 3,659 | 4,292 / 1,585 | 0 / 0 | move-anim 2,928, controller 480, cry 153, stat 95, bgm 3 |
| OFF | 470 | 923 / 210 | 0 / 0 | controller 300, cry 87, stat 81, bgm 2 |

Matches the supervisor's figures exactly.

### 2. Ranking by mechanism class (`classes.py`; every owned window, one class each)

"clean" = window starts from a zero previous offset (the class's own term); the rest is carried from an earlier window. "<=2" = mass in windows with |step| <= 2, the D4 / VBlank-phase size (`docs/faithful-timing.md`), not an engine rule.

| # | class | ON mass / win (clean) | OFF mass / win (clean) | <=2 share ON / OFF | carries it | own or inherited | likely engine site | status |
|---|---|---:|---:|---|---|---|---|---|
| 1 | 07a move body first row (per-move constant) | 1,458 / 192 (1,043) | 0 | 803 of 1,458 (55%) / – | after hit SE 578, segment start 330, after a move body 308, after a stat SE 114 | the <=2 part (144 windows) is D4; 3-5: 322 (32 win), >5: 333 (16 win), per move (below) | `BODY_SOUND_LEAD_ROWS` (`battleResolutionPresentation.ts` ~3016), per-move rows in `moveAnimSounds.ts` | no per-class recipe; see the per-move rows below (Charm = recipe B) |
| 2 | 02 held-item / berry chain (SE 152 / 102 / 228) | 615 / 52 (255) | 0 | 380 of 615 (62%) / – | after a move body 250, after a hit SE 165, s1415 255, s5063 110, s2230 75, s8108 70 | 220 of the <=2 is carried; 4 windows > 5 = 200 | held-item rows (`HELD_ITEM_*` leads, `battleResolutionPresentation.ts`) | **hic1 Yawn overshoot after Curse (s1415 d21 -7, 50 mass) has a recipe**; s1415 d1 +19 (95) is ihl1; s5063 / s1415 loops are one seed each |
| 3 | 05 end-of-turn tick / status animation (gen:148 / 197 / 219 / 140 / 189 / 242 / 180) | 446 / 51 (229) | 0 | 212 of 446 (48%) / – | after hit SE 170, after a move body 132, after a send-in / cry 50 | gen:148 116 / 16 win (+1 x11 of 12 clean, own); gen:197 77; gen:219 75 (s2741 d9 +6 x11 rows); gen:140 56 (s3738 d30 -10) | tick table + `statusAnimationScriptAge` (`moveAnimSounds.ts` ~255) | **recipe C below (gen:148 +1)**; no other recipe |
| 4 | 03 hit SE 12 / 13 / 14 | 314 / 118 (133) | 200 / 61 (174) | 245 of 314 (78%) / 89 of 200 (45%) | ON: after a move body 306 / 117 win; OFF: segment start 90, after a hit SE 71 | ON mostly D4 (-1 x13 of 19 clean at ctl-hit:13 hit-animation); OFF own but spread: s7682 46, s1415 38, s6079 18 | hit-SE tail after the body | D4 for the -1 / -2 part; OFF s7682 d107 -13 / d28 -12 (28 mass) are one-seed; **fpr1 s1415 d50 -3 (42) has a recipe** |
| 5 | 04 Focus Punch setup / lost-focus / item rows | 236 / 19 (83) | 0 | 29 of 236 (12%) / – | after a move body 117, hp / SE 90 50, gen 40 | s1415 d50 gen:171 -17 (55), s1415 body FOCUS_PUNCH 102 over 10 windows (+2 / +3 / +5), s310 d2 / s1415 d47 -3 (25 each) | Focus Punch rows | **fpr1 s1415 d50 forced-turn pre-pass is the recipe** (the -17 / -3 pair, ~97 mass); the +3 / +5 body windows are s1415 only |
| 6 | 06 two-turn charge / second turn | 190 / 23 (130) | 0 | 96 of 190 (51%) / – | after a move body 118 | Dig 137 / 11 win: -2 x7 of 8 clean (s8108 5 windows = 66, s3738 1); s6 d1 -3 (30); s3738 d47 -4 (20); Bounce s2230 d5 +13 (13) | Dig second-turn rows | **dgt1 mechanism 2 (not folded: Bounce after a wake-up, s2230 d5 +13) needs a wake-up -> charge lab pair**; the Dig -2 is a candidate constant (s8108-heavy) |
| 7 | 01b send-in / recall / party summary (SE 15 / 114) | 116 / 38 (82) | 100 / 31 (66) | 71 of 116 / 63 of 100 | after a faint 72 / 74 | party-summary 75 / 19 win ON (-1 x5, -2 x4 clean of 12), OFF 40 / 16; s6568 d104 -16 (OFF, harness pulse) | send-in rows | **snr1 party summary after a faint = measured negative, do not retry**; s6568 is a harness artifact |
| 8 | 01a faint chain (SE 16, cry@faint) | 92 / 12 (34) | 78 / 16 (28) | 32 of 92 / 42 of 78 | after hit SE 72 / 54 | cry@faint +1 clean x7 of 12 (OFF), x3 of 7 (ON); s3738 d62 -8 (22 / 18), s7295 d1 -2 / -1 (20) | cry-at-faint delay | **Earthquake / hit-all KO cry LANDED by cbf1 (`066f3ae30`)**; possible own rule (cry@faint +1, one lab missing); fcl1 landed the lead-body part |
| 9 | 07b status-application body (B4) | 102 / 27 (84) | 0 | 93 of 102 / – | after a move body 70 | CONFUSE_RAY 24 / 3 win (+1 x3 of 3), SLEEP_POWDER 14, BRICK_BREAK 12, THUNDER_WAVE 10 | B4 body rows | **cre1 Confuse Ray 269 / 270 phase (the uniform +1) applies**; D4-sized |
| 10 | 08 stat SE 239 / 245 | 74 / 23 (58) | 87 / 30 (82) | 40 of 74 / 29 of 87 | after a hit SE 27, move body 26 (ON); hit SE 44, segment start 33 (OFF) | s7295 d0 / d1 stat -8 / -9 x2 (cross-scene, recipe A), s5569 d7 -11 (OFF, recipe B) | hp -> stat tail (`HP_STAT_NEXT_TAIL_FRAMES`) | **recipes A (LANDED by rcl1) and B below** |
| 11 | 09 SE 90 / hp command | 14 / 14 | 3 / 2 | all <=2 | – | – | – | noise |
| 12 | 10 other bgm | 2 / 2 | 2 / 2 | – | – | – | – | noise |

Total ON 3,659 / OFF 470 (classes sum exactly). The <=2 buckets add up to 2,017 mass in 445 windows of ON (55%) and 228 in 106 windows of OFF (49%): about half of what is left is the D4 / VBlank-phase class and is not an engine rule.

### 3. Class 1 per move (`permove.py`; windows grouped by the move whose body starts them)

ON 1,458 over 192 windows. Largest: DOUBLE_EDGE 138 / 15 win (+1 x10 of 11 clean; s5063 alone is 9 windows = 36, a one-seed segment-start loop, so not a rule), ICE_BEAM 108 / 6 (s6079 d0 -4; t2k10 recipe 2 is a measured negative), CONFUSION 101 / 5 (s8108 d8 -7 = 72, d44 -13 = 26: one confusion head in one seed, two windows), YAWN 68 / 8, DOUBLE_TEAM 60 / 3 (s1415 d47 -3 is cross-scene), SURF 56 / 7, THUNDERBOLT 54 / 5, ANCIENT_POWER 45 / 12 (D4), CHARM 44 / 1 (s5569 d7 -11, recipe B), BLIZZARD 40, FRUSTRATION 39 (s6079 d6 -3, cross-scene), AGILITY 36, STRUGGLE 34 (s5063 3 windows), SPORE 34, GIGA_DRAIN 30 (s830 d10 -6), BITE 28. Every per-move row is below 140 mass.

### 4. Next (ranked for the next run; recipe first where one exists)

Recipes already measured in earlier sections, with the T2 mass they sit on in this ranking:
1. **hic1 Yawn overshoot after Curse** (class 2, ON): s1415 d21 gen:152 -7 behind `body:CURSE`, 50 mass (+ the s1415 d1 +19 item-heal window is ihl1's, 95). Recipe in the hic1 section (check it against a lab of its own before landing).
2. **fpr1 s1415 d50 forced-turn pre-pass** (classes 4 + 3, ON): gen:171 -17 (55) + the hit SE -3 (42) in the same forced turn, ~97 mass; fpr1 section 4 names the pre-pass -11.
3. **dgt1 mechanism 2** (class 6, ON 13 now): not folded, one window (s2230 d5 Bounce +13), land it only with a wake-up -> charge lab pair (`CHARGE_TURN_AFTER_WAKE_UP_SOUND_LEAD_ROWS` 13, branch `worker/integration-20261124-230452`, `64ca8a034`).
4. **cre1 Confuse Ray 269 / 270 phase** (class 9, ON 24 / 3 windows, +1 each): the uniform +1 of the ROM's Confuse Ray, D4-sized; no landing without a lab.
5. **snr1 party summary after a faint** (class 7, ON 75 / OFF 40): measured negative; do not retry without a new lab shape.
6. **lpa1 Roar foe +3**, **sdb1 Growl / Harden**, **mmc1 / dgt1 lab-start charge glyph 5-8 early**, **opr1 Yawn OFF after a hit / Curse**: all four have NO T2 mass at this base (Roar windows are inside the class 7 switch-out 22 ON, not a window of their own; Growl-family moves never appear in T2 matched rows; lab-start has no previous action so no T2 segment; OFF class 2 is 0). They are lab-only residuals; do not spend a T2 run on them.

New recipes from this run (all measured on the T2 seeds, none landed):
- **A. AllStatsUp hp -> stat SE early** (class 10 + the chain after it, cross-scene own term): s7295 d0 / d1 stat:239 -8 (ON) / -9 (OFF) clean, then the carried chain: ON 199 mass (the s7295 d0 Double-Edge -2 window carries -8: 50, the cry@faint after it 20, the stat windows 16, the rest), OFF 65 (stat 18, cry@faint 20, hit -1 behind it 10). Site: the hp -> stat tail (`HP_STAT_NEXT_TAIL_FRAMES` / `_OFF`, `battleResolutionPresentation.ts` ~3225-3234), a per-effect lead for the AllStatsUp stat row. Probe: `p/on/7295-d0*` (ON and OFF).
- **B. Charm after `SafeguardProtected` -11** -- **LANDED by cbf1 (`17d7fd888`)** (class 1 ON 44 / OFF 11, one window each, s5569 d7): the Charm body SE sits 11 rows early after the Safeguard protected print. Probe `p/on/5569-d7`. One seed, so it needs a Safeguard -> Charm lab pair before landing.
- **C. End-of-turn poison / burn tick SE is +1** (class 3 gen:148, 116 mass in 16 windows, +1 x11 of 12 clean): the gsp3 labs still show it (toxic-player-on 18, toxic-foe-on 12, willowisp 3 / 3), so it is a real rule, not phase. Two scratch edits on seeds 165 / 499 / 3738 (base 112 / 158 / 228): `END_TURN_STATUS_DAMAGE_LEAD_ROWS` `BattleScript_PoisonTurnDmg` 2 -> 1 gives only -13 (s165 -12, s499 +1, s3738 -2); `statusAnimationScriptAge` for `BattleScript_DoStatusTurnDmg` 0 -> 1 gives +84 (worse), 0 -> -1 gives +1,142 (a negative age is not a usable input, the rows are lost). Not the fix; next try: split the +1 by the previous command's tail (after a hit SE vs after a move body: 26 / 24 mass, 4 windows each) and use the gsp3 labs as the check. Both edits reverted.

Cross-scene scene-free windows (the same window in ON and OFF, so the cause is not scene-specific): Ice Beam s6079 d0 -4, Charm s5569 d7, Double Team s1415 d47 -3, Frustration s6079 d6 -3, Dig s3738 d47 -4, the s7295 d0 / d1 stat chain (recipe A).

Not chased: the <=2 clean windows of classes 1, 2 (carried part), 3 and 4 (D4 / VBlank phase, 2,017 ON + 228 OFF); one-seed loops (s5063 Double-Edge / Amnesia / Curse segment-start, s1415 Cross Chop x8, s3738 Metal Claw x6, s7682 hit SE x7 OFF, `repeats.py`); s6568 d104 (harness press pulse); the Ice Beam -4 (t2k10 recipe 2, negative).

### 5. Tools
- `tools/integration/t2k11/detail.py`: `T2K4_DIR=DIR python3 tools/integration/t2k11/detail.py SCENE [TOPN]` (per class: mass by |step| bucket x clean / carried, seed concentration, per-cause steps, top windows; needs `attr-{on,off}.json`).
- `tools/integration/t2k11/permove.py`: per-cause / per-move window mass, the mode of the clean steps and the mass a constant would remove ("constgain").
- `tools/integration/t2k11/repeats.py`: windows grouped by (class, cause, previous command, command type, step) with the seed count, to tell a rule from one seed's loop.
- Reused: `tools/integration/t2k10/{classes.py,scratchT2.sh,seeddiff.py}`.

## rca1 (t2k11 recipe A: AllStatsUp hp -> stat SE early; LANDED by rcl1 -- see the rcl1 section at the end)

Engine frozen at ffe35b64a; the scratch edit below was measured and reverted (`git diff ffe35b64a -- src tests` empty).

**Move.** Ancient Power (246) / Silver Wind (318) / Ominous Wind: `BattleScript_EffectAllStatsUpHit` (`setmoveeffect MOVE_EFFECT_ALL_STATS_UP | AFFECTS_USER`, goto `BattleScript_EffectHit`) -> `BattleScript_AllStatsUp` (`jumpifstat`, then per stat `setbyte`, `playstatchangeanimation` all 5 stats, `setstatchanger`, `statbuffchange`, `printfromtable`, `waitmessage`; Atk, Def, Speed, SpAtk, SpDef; `return`). Source: vendor/pokeemerald/data/battle_scripts_1.s ~3452.

**Rows (E = the hp bar end row).** T2 ROM: AllStatsUp+0 at E+6, E+7, E+9, the stat SE at E+13. Lab ROM: the same rows but the SE at E+17 (gAnimScriptActive latency +4 after `playstatchangeanimation`; T2 has 0, cause not found). Engine: the next command after the hit is `stats-change`, not `stat`, so `applyHpHitTails` (src/engine/battleResolutionPresentation.ts ~3540-3580) takes the legacy path (hp floor 28, tail 0), starts the stats-change at the hp end and plays the SE at command start + 5: -8 ON / -9 OFF in T2 (s7295 d0 / d1); in the labs the same gap is 3-4 frames larger (see the tail fit below).

**Labs (new).** `tools/battle-lab/rca1-ap-player-s1-on.json` (player Rattata L50 [Ancient Power x4] vs foe Snorlax, ROM seed 1; run the engine with `ENGINE_RNG_SEED=3`) and `rca1-ap-foe-s9-on.json` (player Snorlax vs foe Rattata, ROM seed 9; `ENGINE_RNG_SEED=12`). The ROM lab keeps its own seed and the engine seed is a separate override, so the 10% secondary effect only fires on both sides at those pairs (found with `tools/integration/rca1/seedscan.py BASE_LAB.json OUTDIR LABEL FIRST LAST [--profile on|off]`, ~9 s per seed, ROM side only). Run: `ENGINE_RNG_SEED=3 tools/integration/labCompare.sh rca1-ap-player-s1-on`.

**Recipe (scratch-measured).** In `applyHpHitTails` treat a hit whose next command is `stats-change` like the Icy Wind shape: `statNext = (hit && rest[0]?.type === "stat") || (hit && rest[0]?.type === "stats-change") || ...` (the existing focus-band term stays), so the hp command gets a tail and the floor goes away. Constants: ON tail 8 / OFF tail 9 fit T2 (the existing `HP_STAT_NEXT_TAIL_FRAMES` 4 / `_OFF` 5 are the Icy Wind values); the labs want ON 11 / OFF 12 (the lab-vs-T2 3-4 frame gap above). A new pair of constants (e.g. `HP_STATS_CHANGE_TAIL_FRAMES` 8 / `_OFF` 9) keeps the Icy Wind rows untouched.

**Expected results (4 T2 seeds 7295 / 310 / 1415 / 499).**
- Tail 8 ON / 9 OFF: T2 ON mass 1,140 -> 1,068 (-72, all s7295 d0 / d1: 124 -> 52); OFF 151 -> 106 (-45, s7295 49 -> 4). The other three seeds are unchanged. Tail 11 / 12 (lab fit): ON 1,067 / OFF 115 (-36).
- Labs: tail 8 leaves the stat SE ON -3 / OFF -4; tail 12 gives ON +1 / OFF 0 and the first stat print -1 (mass 1 / 1).
- Residual in T2 s7295 after tail 8 (`tools/integration/rca1/seedwin.py ENGINE_DIR ROM_DIR SEED SCENE`): the carried chain behind the stat SE stays a uniform -2 (res0 / res1 rows at ROM 862-1078, i.e. tail 10 would clear it), plus unrelated D4-sized +1 / +2 (res3-8) and -1 (res4) windows. So the chain is not removed by the first-SE fit alone.

**Caveats.**
- T2 and the labs disagree by 3-4 frames (T2 ROM SE = the `+0xa` row + 4, lab ROM SE = row + 8); the choice of 8 vs 11 is T2-vs-lab, unresolved. Untested guess: `IsBattleSEPlaying`'s up-to-30-frame wait.
- The "not very effective" print shape (s310 d7, s1415 d5, Silver Wind s499 res3, ON -3 / OFF -4) is a separate +3 SE-age-after-message issue; the tail edit does not touch it.
- The recipe moves only s7295 in T2; it needs the lab pair above before landing (a landing step should re-run labCompare on both labs and the T2 rescore, and update any test that pins the hp command length of an AllStatsUp hit).
- PROGRESS.md was not edited (the step forbids it).

Tools: `tools/integration/rca1/seedscan.py`, `tools/integration/rca1/seedwin.py`.

## wcl1 (2026-11-25, integration lane, Scene ON, measurement only): the wake-up -> charge lab pair for dgt1 mechanism 2 -- **LANDED by lnd1 (`b8d654e70`)** -- VERDICT: land `64ca8a034` as is (wake-up only; thaw not covered)

Base `ffe35b64a` (T2 ON 3,659 / 4,292, OFF 470 / 923). `64ca8a034` was applied as a scratch edit (`git cherry-pick -n`, clean on this base: +7 / -1 in `battleResolutionPresentation.ts`), measured, and reverted; `git diff ffe35b64a -- src tests` is empty. Evidence (git-ignored): `.integration/evidence/wcl1/` (`base/`, `patched/`, `reg-{base,patched}/`, `t2-patched{,-off}/`, `score-{base,patched}.{txt,json}`, `labs.txt`).

**Labs.** `tools/integration/wcl1/makeLabs.py` writes `tools/battle-lab/wcl1-{dig,fly,bounce,solarbeam,skullbash,razorwind}-player-on.json` from `wkl1m-wakeup-player-off` (Snorlax L50 vs Rattata L50 Seismic Toss, seed 1, Scene ON): moves `[Rest, M, M, M]`; turns 1-3 are the wkl1m Rest turns (Rest, asleep, asleep; `A`, 18, `A`, 1000 idle: 700 is too short in Scene ON, the press lands inside the previous turn's text), turn 4 wakes and `A`, 18, `RIGHT`, 18, `A` picks slot 1 (the cursor remembers slot 0), 2000 idle covers the charge turn and the forced strike. Run: `labCompare.sh --out DIR wcl1-dig-player-on` (ROM + engine ~24 s per lab; the other five with `--reuse-rom`). RNG: the first charging turn has no accuracy roll and the lab's default engine RNG agreed with the ROM on every strike turn (no missing / extra rows in five of six), so unlike the chg2 Bounce labs these need no `ENGINE_RNG_SEED`; the rows after the strike turn's accuracy roll could still depend on it.

**Rows: first charging-turn SEs of the woken user (`BattleScriptFirstChargingTurn+0x6`), ENG - ROM.**

| lab | rows (ROM frame) | base | with `64ca8a034` |
|---|---|---:|---:|
| wcl1-dig | SE 175 x5 (3607 / 3641 / 3675 / 3709 / 3743) | +13 x5 | +0 x5 |
| wcl1-fly | SE 158 (3593) | +13 | +0 |
| wcl1-bounce | SE 203 (3596) | +13 | +0 |
| wcl1-solarbeam | SE 140 (3595) | +13 | +0 |
| wcl1-razorwind | SE 132 / 133 (3589 / 3630) | +13 x2 | +0 x2 |
| wcl1-skullbash | SE 152 x2 | no engine row: no live body adapter for mv130 (`missing`), mass 1050 both ways | unchanged (unmeasurable) |

The +13 is the same for every move with a body adapter, so the rule is a property of the wake-up detour, not of Bounce. The wake print itself (`MoveUsedWokeUp+0xe`) is +0 in every lab (the rule moves the sound clock only).
- **SUMMARY mass (labCompare), base -> patched:** dig 75 -> 10, fly 26 -> 13, bounce 25 -> 12, solarbeam 26 -> 13, razorwind 96 -> 70 (-26, two SEs), skullbash 1050 -> 1050. PRINTS lines identical before / after in all six (the print rows `FirstChargingTurn+0x26` / `MoveEnd+0x9` pair badly with an extra engine charge print in the woken turn, -54 .. -119 in the table, in both runs: a table-pairing artifact outside the rule, not measured).
- **What is left in these labs (not the rule's):** the strike turn after the charge is -3 (Dig / Fly / Bounce: the foe's `PrintMoveMissed` chain, mmc1's miss-shape terms) and Razor Wind +3 / +8; Solar Beam -1 / -2.

**T2** (`rescoreAll.sh`, `soundScoreboard.py --per-seed`): ON 3,659 / 4,292 -> **3,646 / 4,293** (-13, exact +1; 0 missing / 0 extra), only s2230 moves (move-animation SE 286 -> 273; the d5 Bounce window). OFF **470 / 923 / 210 unchanged** (24 aligned seeds, rule is Scene ON). The base figures reproduce t2k11 exactly.
**Regression labs:** 53 labs (chg2-* / chg3 / chg4 / bdt1-dig / ttb1 / ttf1 / stm1 / wkl1m / prep18-dig / prep11-bounce-alt / prep11-fly-alt / bcm1-bounce / mechanic-bounce / cfs1-dig / ekd1 / fsc1 `-on`; list in `labs.txt`; the three `mechanic-bounce-*` labs do not run in the engine stage, base or patched): 50 SUMMARY lines byte-identical base vs patched, i.e. no existing lab has a woken charger (the earlier "no lab" statement holds) and no lab got worse.

**Verdict: land as is.** Two independent ROM windows now agree: T2 s2230 d5 (Bounce) and five lab moves (Dig / Fly / Bounce / Solar Beam / Razor Wind), all +13 on the base and +0 after, with T2 -13 and no lab regression. The constant 13 is exact on the labs, not just a fit to one window.
- **Recipe:** `git cherry-pick 64ca8a034` (or its diff): `workspace/src/engine/battleResolutionPresentation.ts`, constant `CHARGE_TURN_AFTER_WAKE_UP_SOUND_LEAD_ROWS = 13` beside `CHARGE_TURN_AFTER_CONFUSION_SOUND_LEAD_ROWS`, and in `chargeTurnSoundLead` the after-detour branch returns `{ soundAgeLeadFrames: 13 }` when the event before the opener has `sourceLabel === WAKE_UP_SCRIPT`. Expected: the six labs above (five SE rows exact as in the table), T2 ON 3,646 / 4,293, OFF unchanged, census eventsDigest unchanged (sound rows only; dgt1 measured 200 / 200). Pin to add when landing: `wcl1-*-player-on` first-charge SE rows ENG == ROM (frames in the table; Dig 3607 / 3641 / 3675 / 3709 / 3743).
- **Caveats.** Player side only (the foe-side lab was not built: a foe that rests then charges depends on the AI picking Rest at full HP; the code path is side-agnostic). Skull Bash cannot be confirmed at the SE level (no mv130 body adapter); it takes the same lead through the same branch. The Bounce wake-up lab needed no seed override but the strike-turn rows were not checked against other seeds.

**Thaw: does NOT share the rule on the evidence, and the patch leaves it out.** The patch keys on `WAKE_UP_SCRIPT`; `BattleScript_MoveUsedUnfroze` (`THAW_SCRIPT`) falls through to `{}` as before. Structurally the thaw detour differs (no `bicword`, and ftp1 measured its ROM print -> icon at 91 rows against the wake-up's 81 / 82), so the 13 cannot be assumed. A frozen-charger lab cannot be built deterministically (freeze is a 10% roll, thaw 20% per turn, both seed-dependent in the ROM and engine), and no T2 window or census seed with thaw -> charge was found (the T2 engine / cmdtrace files carry no script labels; a census scan for `MoveUsedUnfroze` followed by `BattleScriptFirstChargingTurn` was not run). Recipe for later: search the 0..199 census for that pair, ROM-probe the seed with `labCompare` / a T2 replay, and add a thaw constant only if its first-SE offset is not 13.

## tkc1 — t2k11 recipe C measured: the end-of-turn poison / burn tick SE is +1 except after a send-in (measurement only; no src/ or tests/ change) -- **recipe C LANDED by lnd1 (`ade61ff01`)**

Base: `ffe35b64a` (engine frozen; `git diff ffe35b64a -- src tests` empty). Evidence (git-ignored): `.integration/evidence/tkc1/` (`b/`, `a1/`, `a2/` = `ticks.sh` runs on seeds 165 / 499 / 3738 at base / first scratch / final scratch, `full-a2-{on,off}/` = the scratch engine on every ON / OFF T2 seed, `lab-gsp3-a2/`, `lab-on-a2/`, `lab-off-a2/`, `lab-base/` the lab compares, `a2.patch`). Tools: `tools/integration/tkc1/ticks.sh OUTDIR "SEED..."` (cmdtrace replay + `t2k4/attr.py` for the given T2 seeds, then `tickrows.py`: one line per end-of-turn tick with the first-row offset, the previous row's offset, the step and the previous command), `tickrows.py`, `after.py` (the rows after each tick, several attr files side by side), `recipeC.patch` (the scratch edit, `git apply` from `workspace/`).

### 1. The 20 end-of-turn ticks of ON T2 grouped by what precedes the tick (SE 148, `mv 0`, `ecmd status-animation`; `step` = tick offset minus the previous row's offset)

| preceding command | ticks | step at base | seeds / decisions |
|---|---:|---|---|
| a hit SE (SE 12 / 13, hit-animation) | 7 | +1 x7 (3 of them carry a prior -1 / -3: absolute 0 / -2 / 0) | s165 d23, s499 d1 / d13 / d14, s3738 d55 / d56 / d57 |
| a move body (Block, Confuse Ray, 2 x Toxic) | 4 | +1 x4, all clean | s165 d14 / d17, s499 d19, s3738 d59 |
| a stat SE 239 | 2 | +1 x2 (s499 d3 carries -5: absolute -4) | s499 d2 / d3 |
| an hp / SE 90 command | 2 | +1 (s165 d11); **-1** (s3738 d61, SE 90 after a self-confusion hit) | |
| segment start (after a Safeguard expiry print) | 1 | +1 (s499 d20) | |
| a wore-off print (Safeguard -> tick, ptc1) | 1 | 0 (s3738 d60) | |
| **a send-in** (`FaintedMonSendOutNew`: party-sendout 185 / 83, switch-in 198) | 3 | **0 x3** | s165 d16 / d22, s499 d12 |

So the +1 does not depend on a hit / body / print / item heal in front of it: 15 of 20 ticks are +1 (11 of them clean, prev offset 0), 4 are 0 and 1 is -1. The 0 cases are all the three send-ins (plus the one wore-off tick), so the split t2k11 asked for is "after a send-in or not", not by command type. There is no item-heal group (no tick follows a Leftovers / berry row in T2).

### 2. ROM / engine rows

`BattleScript_PoisonTurnDmg` / `BurnTurnDmg`: `printstring; waitmessage LONG; goto BattleScript_DoStatusTurnDmg` (statusanimation row, `B_ANIM_STATUS_PSN` / `BRN`, then `datahpupdate`, `end2`). The engine models it as the tick print command whose hold is `WAITMESSAGE_LONG_HOLD_FRAMES + END_TURN_STATUS_DAMAGE_LEAD_ROWS[label]` (`battleResolutionPresentation.ts` ~1437: Poison 2, Burn 3, read in `messageTimingFromSourceProvenance` ~1512), then the `status-animation` command whose SE age is `statusAnimationScriptAge` 0 for `BattleScript_DoStatusTurnDmg` (`moveAnimSounds.ts` ~255). Lab `gsp3-toxic-player-on` at base: the tick print first glyph is exact (810 / 810, 1578 / 1578, 2600 / 2600) and the first tick SE is ROM 904 / ENG 905, every tick (+1 x6 per tick, 18 mass), burn the same (3 / 3). So the hold after the tick print is one row too long, in the labs and in T2.

Why the earlier scratch edits failed: (a) `statusAnimationScriptAge` +1 moves the SE the wrong way (+84) and -1 loses SE row 0 (a negative script age is not an input: +1,142); (b) the lead 2 -> 1 for every tick moved the three send-in ticks from 0 to -1 (s165 d16 / d22, s499 d12: 18 mass) and cancelled most of the gain (-13).

### 3. The recipe (measured, not landed)

`tools/integration/tkc1/recipeC.patch` (3 insertions / 2 deletions, `battleResolutionPresentation.ts` only): `messageTimingFromSourceProvenance` takes a `keepTickLead` flag and returns `holdFrames: WAITMESSAGE_LONG_HOLD_FRAMES + tickLead - (keepTickLead ? 0 : 1)`; the call site (~6826) passes `events[index - 1]?.payload.kind === "switch-in-animation"`. In words: the Poison / Burn tick print's hold is one row shorter (Poison 2 -> 1, Burn 3 -> 2) unless the tick print directly follows a faint send-in (`BattleScript_FaintedMonSendOutNew`). The constants `END_TURN_STATUS_DAMAGE_LEAD_ROWS` stay as the send-in values. No change to `statusAnimationScriptAge` and no change to the rows after the status animation (the tick's own length is the old hold, the whole chain after the tick moves 1 earlier with the print hold, which is what the ROM shows: the cry@faint / SE 16 after a KO tick were +1 with the tick).

Measured with the patch (scratch, then reverted):

| | before | after | notes |
|---|---:|---:|---|
| T2 ON mass / exact / offset | 3,659 / 4,292 / 1,585 | **3,624 / 4,349 / 1,528** | -35 mass, +57 exact; move-animation 2,928 -> 2,896, cry 153 -> 151, controller 480 -> 479; seeds: s165 112 -> 88, s499 158 -> 153, s1028 39 -> 35, s3738 228 -> 226, no other ON seed changes |
| T2 OFF mass / exact / offset | 470 / 923 / 210 | 467 / 929 / 204 | s1028 15 -> 13, s3738 33 -> 31, s499 19 -> 20 |
| ticks with step 0 (ON, 3 seeds) | 4 of 20 | **18 of 20** | the 2 left: s3738 d60 (wore-off -> tick, 0 -> -1) and s3738 d61 (after a self-confusion hit, -1 -> -2) |
| labs `gsp3-{toxic,willowisp}-{player,foe}-on` SE mass | 18 / 12 / 3 / 3 | **0 / 0 / 0 / 0** | all SE rows exact, print first glyphs unchanged (12 / 8 / 12 / 12 exact) |
| `etp1-{poison,toxic,toxic3,willowisp,willowisp3}-{on,off}`, `aud242e-toxic-player-on`, `aud260-willowisp-{player,opponent}-on`, `hcr2-toxic-foe-on`, `gsp3-{toxic,willowisp}-player-off`, `hcr1b-toxic-foe-off`, `fkt1-kotoxic-off` | exact on the after tree (no regression) | 18 labs, mass 0 | |
| `fkt1-kotoxic-on` | 154 | 161 | the lab's own -21 print offset (a desynced lab), the tick is moved 1 earlier on top of it |
| `hpf4m-{burn,toxic}-{on,off}`, `hpf4m-faintpoison-{on,off}` | desynced labs (missing rows) | 22,349 -> 22,348, 34,812 -> 34,800, 3,377 -> 3,414 (ON); OFF 11 -> 10 | not readable |

The gain is 10 clean ticks (-6 each, -8 with a KO) = -68; the loss is the ticks that sit on a negative carry (s499 d3 stat -5, d13 / d14 and s3738 d56 hit -1 / -3, d60, d61: +39), where the +1 and an earlier -1 .. -5 had cancelled: when the hit SE -1 (D4) / stat -5 windows are fixed those losses turn into gains, so the true value of the rule is about -70 ON.

Landing checklist (not done: engine frozen): apply the patch; the nine test files that name the tick (`gaf140StatusGateAge`, `sag130StatusSeGate`, `randomRoundSoak`, `swt1OpponentSendInNextPrint`, `sub157SceneOffSubstitute`, `sa125StatusAnimationCommand`, `ptc2WoreOffTick`, `trn178ActionTransition`, `factoryRoundBattleOrchestrator`) pass with the patch applied (166 tests, vitest run in this session), so no re-pin is expected; add a Tier-1 pin of the tick print -> status-animation start row (lab gsp3-toxic-player-on: print 810, status-animation start 904) and run `rescoreAll.sh` on both scenes.

### 4. Caveats / next
- The send-in exception is measured on three T2 windows only (no lab): the tick after a send-in is exact at lead 2 and -1 at lead 1 in all three. A lab with a poisoned mon whose end-of-turn tick follows the foe's faint replacement (`FaintedMonSendOutNew`) would pin it; staging it needs a KO plus a replacement in one turn, not built here (time).
- s3738 d61 (-1 -> -2, tick after a self-confusion hit) and d60 (the Safeguard wore-off tick, 0 -> -1; s499 d20, the same shape, is +1) are one window each and are not modelled.
- Scene OFF takes the same -1 (labs OFF exact, T2 OFF -3); gating it to Scene ON would give up the 3 OFF mass for no reason.
- Not a gameplay / RNG change (the hold is presentation timing); a census digest check was not run (measurement only).

## lnd1 (2026-11-25, main lane, ts, Scene ON first / OFF as control): landed the two measured recipes -- dgt1 mechanism 2 (wake-up charger) and tkc1 recipe C (tick SE +1)

Base master `8233b6344` (t2-base re-measured on this tree: ON 3,659 / 4,292, OFF 470 / 923, both identical to t2k11). Presentation / sound timing only; two commits, `src/engine/battleResolutionPresentation.ts` only. Evidence (git-ignored): `.integration/evidence/lnd1/` (`t2-{base,m1,m2}`, `score-*.txt`, `m1-after*`, `m2-{base,after}*`, `census/`).

**1. `b8d654e70` -- dgt1 mechanism 2 (`git cherry-pick -n 64ca8a034`, clean on today's master; the mechanism 1 fold did not touch these lines).** `CHARGE_TURN_AFTER_WAKE_UP_SOUND_LEAD_ROWS = 13`: a charger that woke up first (`BattleScript_MoveUsedWokeUp` -> `FirstChargingTurn+0`) opens its animation sound 13 rows earlier.
- Labs (`labCompare.sh --reuse-rom`, wcl1 ROM captures; first charging-turn SE ENG - ROM, mass base -> after): wcl1-dig 75 -> 10 (+13 x5 -> +0 x5), fly 26 -> 13, bounce 25 -> 12, solarbeam 26 -> 13, razorwind 96 -> 70 (SE 132 / 133 +13 -> +0), skullbash 1050 -> 1050 (no mv130 body adapter, unmeasurable). The after figures equal wcl1's patched run exactly (56 / 56 SUMMARY lines identical). Regression set (the 49 chg2 / chg3 / chg4 / bdt1 / ttb1 / ttf1 / stm1 / wkl1m / prep11 / prep18 / bcm1 / cfs1 / ekd1 / fsc1 labs of `.integration/evidence/wcl1/labs.txt`, `mechanic-bounce-*` excluded): all SUMMARY lines identical to base, so dgt1 / ttb1 / mmc1 / chg2 charge labs do not move.
- T2: ON 3,659 / 4,292 -> **3,646 / 4,293** (only s2230, move-animation SE 286 -> 273); OFF 470 / 923 unchanged (Scene ON rule); 0 missing / 0 extra.
- Pin (new): `tests/lnd1WakeUpChargeSound.test.ts` (first-charge SE rows of the five wcl1 labs on the ROM frames: Dig 175 at 3607 / 3641 / 3675 / 3709 / 3743, Fly 158 at 3593, Bounce 203 at 3596, Solar Beam 140 at 3595, Razor Wind 132 / 133 at 3589 / 3630). No other test moved; `tests/helpers/iu120Rows.ts` has no wake-up / charge-lead table.

**2. `ade61ff01` -- tkc1 recipe C (`tools/integration/tkc1/recipeC.patch`, applied with `patch -p1`: `git apply` from `workspace/` silently skips it because the patch paths have no `workspace/` prefix).** `messageTimingFromSourceProvenance(..., keepTickLead)`: the Poison / Burn tick print's hold is one row shorter (2 -> 1, 3 -> 2) unless it directly follows a `switch-in-animation` (the faint send-in).
- Labs (mass, base -> after): gsp3-toxic-player-on 18 -> 0, gsp3-toxic-foe-on 12 -> 0, gsp3-willowisp-player-on 3 -> 0, gsp3-willowisp-foe-on 3 -> 0 (the 36 of the brief), etp1-{poison,toxic,toxic3,willowisp,willowisp3}-on 6 / 6 / 18 / 1 / 3 -> 0, `gsp3-*-player-off` / etp1 `-off` / aud242e / aud260 / hcr1b / fkt1-kotoxic-off exact (fkt1-kotoxic-off 2 -> 0; hcr2-toxic-foe-on mass 0 before and after, its one extra row unchanged). Only worse: fkt1-kotoxic-on 154 -> 161 (tkc1: the lab's own -21 from the missing mv33 body; the tick moves one row earlier on top).
- T2: ON 3,646 / 4,293 -> **3,611 / 4,350** (-35 mass, +57 exact; total ON this run 3,659 -> 3,611); OFF 470 / 923 -> **467 / 929**; 0 missing / 0 extra both scenes. These are tkc1's predicted -35 / -3.
- Re-pins (both frames only, read from Received): `tests/randomRoundSoak.test.ts` seed 0 exploring pin 40615 -> 40590 (same battle 2 / depth 1 / turn 24 / roundLost; a trajectory pin, not a ROM frame; the 25 ticks one frame shorter); `tests/fkt1FaintAfterTick.test.ts` fkt1-kotoxic-on SE 16 / box 887 / 906 -> 886 / 905 (SE 16 -> box stays 19; the ROM is 907 / 926 and the lab's -21 is the missing mv33 body). Every other tick-naming file (the nine of tkc1's checklist + all tests naming gsp3 / etp1 / fkt1 / hcr2 / PoisonTurnDmg / BurnTurnDmg: 53 files, 2,288 tests) passes.
- Pin (new): `tests/lnd1TickSoundLead.test.ts` (gsp3-toxic-player-on SE 148 904 .. 974 / 1672 .. 1742 / 2694 .. 2764, gsp3-toxic-foe-on 941 .. 1011 / 2711 .. 2781, gsp3-willowisp-player-on burn SE 144 857 / 1649 / 2671, all the ROM rows).

**Acceptance.** Census 0..199, both scenes, base `8233b6344` vs `ade61ff01` (`lsd194Census.sh` + `rst197CensusDelta.py --digest`): eventsDigest + error identical 200 / 200 ON and OFF, 0 type-sequence changes (43 ON / 43 OFF battles carry changed command timing: the tick holds); tree copies deleted. `npm run test:gate` 360 / 360 files (2,839 tests), `npm run typecheck` 0 errors, `npm run build` green (a first build was OOM-killed by the neighbouring workers and re-run under the typecheck flock). Not a rule, damage, RNG or event-order change; no ROM-faithful play change beyond timing: the tick hold and the wake-up charge sound clock only (press timing after a tick in play moves with the hold, one frame earlier per tick).

**Left.** The tick after a send-in is pinned only by three T2 windows (no lab: needs a KO plus a replacement in one turn); s3738 d60 (Safeguard wore-off tick, 0 -> -1) and d61 (after a self-confusion hit, -1 -> -2) are unmodelled single windows; thaw -> charge is not covered by the wake-up lead (no ROM window); the wcl1 strike turn after the charge (Dig / Fly / Bounce -3, Razor Wind +3 / +8) and Skull Bash's missing mv130 body adapter; fkt1-kotoxic-on's mv33 body. Next in t2k11's order: recipe A (rca1) / B, forced-turn Focus Punch pre-pass, Yawn-after-Curse lead.

## fpl2 (2026-11-25, integration lane, Scene ON, OFF checked): the forced-turn Focus Punch pre-pass after a Leftovers heal LANDED; the hic1 Yawn-after-Curse overshoot does not reproduce (measured, no rule)

Base `8233b6344` (supervisor T2 at `ffe35b64a`: ON 3,659 / exact 4,292, OFF 470 / 923). Presentation / sound timing only; code commit `c5d9cd040` (+ a typecheck follow-up, `findLast` -> loop, same behaviour). Evidence (git-ignored): `.integration/evidence/fpl2/`.

### 1. fpr1 s1415 d50 forced-turn pre-pass: LANDED (`FOCUS_PUNCH_PRE_PASS_FORCED_AFTER_ITEM_HEAL_ROWS` = 11, `forcedTurnPrePassAfterItemHeal`)
- The "forced turn" is the player's locked Bounce second turn (no menu) after a Leftovers end-of-turn heal, opened by the foe's `BattleScript_FocusPunchSetUp` pre-pass. Lab `fpl2-focuspunch-forced-on` (no heal, same locked turn) is exact (+0), so the term belongs to the item-heal tail, not to the locked turn: ROM `BattleScript_ItemHealHP_Ret+0x18` -> `FocusPunchSetUp+0x0` is 14 / 15 rows (T2 s1415 d50: -11 on SE 171) while the engine's empty-box command started on the `ItemHealHP_Ret+0x18` row. With no menu press the fpo187 menu-SE wait (2 rows) is absent: 13 + 3 - 2 = +11.
- Rule (Scene ON only, `appendBattleResolutionActionContinuation`, previous segment's last source label starts with `BattleScript_ItemHealHP`, first event the `BattleScript_FocusPunchSetUp` empty box): the pre-pass message command's `minimumFrames` +11. Play change named (ROM-faithful): the foe's Focus Punch pre-pass in a menu-less locked turn after a Leftovers heal starts 11 rows later; no rule / RNG / event-order change.
- Labs: new `fpl2-focuspunch-forced-leftovers-on` (damaged Leftovers holder, Defense Curl, Bounce locked second turn) turn-2 SE 171 -10 -> +1; `fpl2-focuspunch-forced-on` +0 -> +0. Whole-lab mass 1,541 -> 1,609: the turn-2 tail of this lab is a standing shape mismatch before the change (the engine's second-turn strike SEs and the heal 197 .. 241 rows late, 5 extra / 1 missing; ROM 193 / 141 / 13 at 2562 .. 2609 against the engine's Focus Punch set), and the 11 rows shift that unaligned tail along with the aligned row; it is not read as a regression of the rule (T2 windows below). The other Focus Punch labs (aud250-focuspunch-{opponent,player}-on, mechanic-focus-punch-* ON) identical before / after.
- Pin: new `tests/fpl2ForcedPrePass.test.ts` (widening on `ItemHealHP_Ret` / `_End2` tails; Scene OFF, other tails, other first events untouched). No existing pin moved (`fpc180`, `fpp150`, `ont193`, `fps147`, `enc276`, `fpr1AsleepHeldItem`, `flow1`, `factorySceneOffLockedMovePresentation`, `lbrd`, `randomRoundSoak*`: 19 files / 207 tests green); `tests/helpers/iu120Rows.ts` has no Focus Punch / item-heal row mirror.

### 2. hic1 Yawn SLP overshoot after Curse: NOT REPRODUCED (no rule)
- New labs `ycl1-yawn-after-curse-{on,off}` (the player's Curse is the last action before the end-turn Yawn sleep; the foe's Yawn fails with `ButItFailed` first): ON SE 197 +0 (turn 2) / +2 (turn 3), the `YawnMakesAsleep+0x5` print -2; mass 2 (SE). ROM `MoveEnd+0x0` 1977 -> `YawnMakesAsleep+0x0` 1985 (8) -> SE 1989; the engine's command at 1978 with `seGateFrames` 8 lands the SE on 1989.
- T2 windows named by hic1: s2230 d2 SE 197 886 / 886 and s310 d3 1025 / 1025 (exact on the current tree; spd2 / hpd4 timing since hic1 moved the Curse tail). The 8-row lead is therefore right for the Curse shape too.
- s1415 d21 `gen:152 -7 behind body:CURSE` (measured -10 now) is not a Yawn window: it is the foe's Curse (Quagsire) followed by a Leftovers animation. The three Curse stat prints are spaced 90 / 105 rows in the ROM against 89 / 101 in the engine (the gap grows 4 rows per print and the item animation inherits it). Lab `ycl2-curse-quagsire-leftovers-on` (the same Quagsire Curse + Leftovers) spaces them 93 / 94 on both sides and the item animation is +3 (+2 carried from the Sonic Boom SE 13), so the T2 growth is not the Curse body; unexplained, carried (class 2, ~50 mass).

### 3. Acceptance
| | before | after |
|---|---:|---:|
| T2 ON mass / exact / offset | 3,659 / 4,292 / 1,585 | 3,571 / 4,297 / 1,580 |
| T2 OFF mass / exact / offset | 470 / 923 / 210 | 470 / 923 / 210 |
| missing / extra | 0 / 0 | 0 / 0 (both scenes) |
| lab fpl2-focuspunch-forced-leftovers-on turn-2 SE 171 | -10 | +1 |
- T2 ON families: move-animation 2,928 -> 2,873, cry 153 -> 142, controller 480 -> 458, stat 95 unchanged; s1415 alone 722 -> 634.
- Census 0..199 (`lsd194Census.sh` shards 0 1, `rst197CensusDelta.py --digest`, base `8233b6344` vs the working tree): eventsDigest + error identical 200 / 200 in ON (63,530 commands, 0 changed) and OFF (62,235 commands, 0 changed), byte-identical shards 2 / 2. tree/ copies deleted.
- `npm run typecheck`, `npm run test:gate`, `npm run build`: see the final report.

### 4. What is left
- fpl2-focuspunch-forced-leftovers-on turn-2 tail (strike / heal rows 200+ late, 5 extra / 1 missing SEs): a shape mismatch of the lab, not measured further.
- The hit SE 13 / faint SE 16 of s1415 d50 carry about -3 beyond the pre-pass (class 4).
- Generic locked-turn used-print after an item heal (a plain Tackle after the Bounce) is unmeasured (the control lab diverged on the airborne player).
- s1415 d21 Curse stat-print spacing in the T2 (ROM 90 / 105 against 89 / 101); no lab reproduces it.

## rcl1 (2026-11-25, side lane): t2k11 recipe A (AllStatsUp hp -> stat SE early) LANDED, one rule fits both the labs and T2

Commits: `7ea69a0f9` (src, `battleResolutionPresentation.ts`), then the pin `tests/rcl1AllStatsUpTiming.test.ts`.

### 1. Why the labs (want tail 11/12) and T2 (tail 8 ON / 9 OFF) disagreed (ROM rows)
Both are the same script (`BattleScript_AllStatsUpHit` -> `BattleScript_AllStatsUpAtk`: ONE `playstatchangeanimation`, then per stat statbuffchange / printfromtable / waitmessage). In both, the playstatchangeanimation executes 9 rows after the hp bar's last row E, and the stat SE plays at exec + 4. The difference is `IsBattleSEPlaying` (battle_gfx_sfx_util.c): the controller's HandleBattleAnimation waits while the effectiveness SE (13 = 73 rows) is still playing. In T2 the hp bar is long (99 rows), the SE is long over: wait 0, stat SE at E + 13. In the labs the bar is short (24 rows): the SE still plays 4 rows, wait 4, stat SE at E + 17. From the effectivenesssound row to the animation request's exec row is 45 + the bar's rows = 46 + |from - to|, in both scenes. So the lab/T2 gap of 3-4 frames is the SE wait, not a different tail.

### 2. What landed (AllStatsUp only; keyed on the `playstatchangeanimation` program counter of BattleScript_AllStatsUpAtk, so Superpower / Overheat / other self-stat moves are untouched)
- hp command tail 8 (ON) / 9 (OFF) before the stats-change command (`HP_STATS_CHANGE_TAIL_FRAMES[_OFF]`, `applyHpHitTails`).
- seg127 gate for that stats-change request: `ALL_STATS_UP_SE_FIXED_ROWS` 46 + drain (`sgs134RequestSeGate`), which reproduces the wait only when the bar is short.
- first stat print hold +2 (ON) / +1 (OFF) (`ALL_STATS_UP_PRINT_EXTRA_HOLD_ROWS` + `HP_STATS_CHANGE_EXEC_TAIL_FRAMES` 9 - tail), the start offset of the stats-change command relative to the exec row.
Presentation/sound timing only: census 0..199 both scenes eventsDigest + error identical 200/200 (only s58 Silver Wind and s63 Ancient Power change commands).

### 3. Acceptance
- Labs (rca1-ap-player-s1-on, rca1-ap-foe-s9-on, both scenes, labCompare.sh): before ON SUMMARY mass 8 / PRINTS 60 and 50, OFF SUMMARY 19 / PRINTS 60 -> after all four runs exact (SUMMARY mass 0, PRINTS mass 0).
- T2 (rescoreAll.sh, 0 missing / 0 extra both scenes): ON mass 3,659 -> 3,573 (exact 4,292 -> 4,301); OFF mass 470 -> 422 (exact 923 -> 928). Only s7295 moves.
- Tests: 63 focused files (every AllStatsUp / stats-change / Silver Wind / Ancient Power / tests/lbrd / randomRoundSoak) green with no re-pin; new pin `tests/rcl1AllStatsUpTiming.test.ts` (ON tail 8 / hold 3, OFF tail 9 / hold 2); typecheck, `npm run test:gate` (360 files), `npm run build` green.

### 4. What is left
- The engine's lab damage differs by 1 from the ROM (RNG seed override), so the engine gate is 3 vs the ROM's 4; the SE is still exact because the gated SE time is bar-independent. The gate slope was validated on two labs only (bar 24 rows), not a third short-bar lab.
- Superpower / Overheat / Draco Meteor-style self-drops share no measured row and stay on the legacy path.
- LANDED by nve1 (below): the "not very effective" print shape (+3 SE age after the message; s310 d7, s1415 d5, s499 res3). The unrelated D4-sized windows in s7295 are separate and not touched.

## nve1 (2026-11-25, worker on master): AllStatsUp after a not-very-effective / super-effective result print LANDED (class 1); Dig second-turn -2 (class 2) LANDED, see "Class 2" below

Commits: item 1 `00b85b01c` (src `battleResolutionPresentation.ts`, the three labs, pins); item 2 the next commit (Dig charge-turn opener).

### 1. What the "not very effective" windows are (ROM rows)
The +3 rows (s310 d7, s1415 d5, s499 res3; ON -119 mass, OFF -17 mass in the T2) are Ancient Power / Silver Wind (`BattleScript_AllStatsUpAtk`) hits whose result message is STRINGID_NOTVERYEFFECTIVE (or SUPEREFFECTIVE) from `BattleScript_HitFromAtkAnimation`. The ROM executes the `playstatchangeanimation` at first glyph + 92 in both scenes (stat SE 239 at exec + 4; first stat print = SE + 76). The engine's message -> stats-change command gap put the exec 4 rows early on the OFF convention and 3 on the ON convention. The rcl1 neutral-hit rule (hp tail + gate 46 + bar + print hold) does not run there (no hp -> command gap of that shape after a result print).
Labs (new, `tools/battle-lab/`): `nve1-ap-player-nve-on`, `nve1-ap-foe-nve-on` (Ancient Power into a resisting target, player / foe attacker, same attacker as the neutral rca1 labs), `nve1-ap-player-super-on` (Slugma target). ROM seed 1 fires the 10% effect in both; engine `ENGINE_RNG_SEED` 3 (player nve, super) / 12 (foe nve).

### 2. What landed
- `allStatsUpAfterResultMessage` (keyed on the AllStatsUp `playstatchangeanimation` program counter whose nearest preceding message is `BattleScript_HitFromAtkAnimation` STRINGID_NOTVERYEFFECTIVE / SUPEREFFECTIVE): the stats-change request's seGate gains `ALL_STATS_UP_AFTER_RESULT_MESSAGE_EXEC_ROWS` (4) - the scene's exec lead (OFF 4 / ON 3), and the command's `holdFrames` gains the rcl1 extra hold (+ the exec lead), so the stat SE and the first stat print follow the ROM rows. `statsChangeNextReceiptHoldFrames` keeps the command's own hold.
- Neutral hits, Superpower / Overheat-class self-drops: unchanged (62 existing AP / Silver Wind labs bit-identical).

### 3. Acceptance
- Labs (labCompare.sh, both scenes): nve1-ap-player-nve-on ON SUMMARY mass 3 / PRINTS 25 -> 0 / 0, OFF 4 / 30 -> 0 / 0; nve1-ap-foe-nve-on ON 3 / 25 -> 0 / 0, OFF 0 / 0 after (before not recorded); nve1-ap-player-super-on ON SUMMARY 1 / PRINTS 14 -> 2 / 10, OFF 2 / 17 -> 2 / 12 (every row after the result print is now one constant +2: the super-effective result print itself lands 2 rows late, ROM 305 / 208 vs ENG 307 / 210 in both before and after; the stat SE -1 / -2 and stat prints -3 are gone).
- T2 (rescoreAll.sh, 0 missing / 0 extra both scenes): ON mass 3,437 -> 3,318 (exact 4,364 -> 4,389); OFF mass 419 -> 402 (exact 934 -> 938). Only s310 / s499 / s1415 move.
- Census 0..199 both scenes: eventsDigest + error identical 200/200 (4 battles change commands each scene), trees deleted.
- Tests: `tests/scf117StatsChangeFinish.test.ts` AllStatsUp identity now `firstMessage = minimumFrames + nextDelta + 2 + (holdFrames - 1)` (neutral rows have hold 1; after-result rows ON +2 / OFF +1; ROM: nve1 labs, BattleScript_AllStatsUpAtk+0x1b print = SE + 76 in both scenes). `tests/randomRoundSoak.test.ts` seed 1 "full" trajectory pin 59054 / battle 3 / depth 2 / turn 19 -> 42292 / battle 2 / depth 1 / turn 23 (a trajectory pin, not a ROM frame). New pin `tests/nve1AllStatsUpAfterResult.test.ts`. Typecheck, `npm run test:gate` (360 files, 2839 tests) and `npm run build` green.

### 4. What is left
- The super-effective result print is +2 rows late in `nve1-ap-player-super-on` (the not-very-effective prints are exact): a separate class, not measured further. **Measured by sef1 (see "sef1" at the end): a lab artifact (damage roll), not a print rule; nothing to land.**
- A SE-print lab outside Ancient Power / Silver Wind (other `seteffectwithchance` stat moves) was not built.

### 5. Class 2: the Dig "second turn" -2 (t2k10 class 06, s8108 d6 / d11 / d14 / d19 / d22 / d25) LANDED by nve1
The -2 windows are not the strike turn: they are the five SE 175 rows of the Dig CHARGE turn (`BattleScriptFirstChargingTurn+0x6`) of a Dig that follows another action in the same turn (`classes.py`: body DIG, prev Light Screen / Dig / Sandstorm / stat 239; 5 rows, mass 10 each). The labs outside s8108 show the same rows: `chg4-dig-lightscreen-on` (Dig after the foe's Light Screen) SE 175 ROM 292 .. 428 / 1240 .. 1376 against ENG -2 on both instances, and `ttb1-kc-dig-slowfoe-on` (Dig after Karate Chop) ROM 215 .. 351 against -3. The strike-turn SEs (SE 141 / 13) were exact in both.
- `CHARGE_TURN_OPENER_SCENE_ON_ROWS` -10 -> -8 (the ON chain's own 2 rows were counted twice): the charge SEs move +2.
- That alone put the downstream +2 late (chg4 SE 141 810 / 1758 against ROM 808 / 1756, pinned by `tests/dgt1PlayerDigTail.test.ts`), so `CHARGE_TURN_PLAYER_AFTER_ACTION_LEAD_ROWS` 10 -> 8 (dgt1's lead had absorbed the 2 early rows; the ROM rows 476 glyph / 808 / 846 stay exact).
- Labs (labCompare.sh, Scene ON): chg4-dig-lightscreen-on SUMMARY mass 20 -> 0 (15/15 exact), PRINTS 0; ttb1-kc-dig-slowfoe-on SUMMARY 15 -> 5 (SE 175 -3 -> -1); stm1-sd-dig-on SUMMARY 24 -> 14.
- T2 (rescoreAll.sh, 0 missing / 0 extra): ON mass 3,318 -> 3,222 (exact 4,389 -> 4,419); OFF unchanged 402 / 938 (the rule is Scene ON). The opener -8 alone gives 3,212 (exact 4,422) but breaks the chg4 lab's strike turn by +2 and the dgt1 pin; the lead 8 costs 10 T2 mass in contexts the labs do not cover.
- Census 0..199 both scenes: eventsDigest + error identical 200/200 (ON 21 battles change commands, OFF none). Tests: `tests/chg4ChargeTurnOpener.test.ts` ON Dig pause 8 -> 10 (ROM chg4 lab SE 175 292), `tests/dgt1PlayerDigTail.test.ts` gains the SE 175 rows 292 .. 428 / 1240 .. 1376; the other 22 Dig / charge / two-turn files, `randomRoundSoak`, `lbrd`, typecheck, `npm run test:gate` (360 files, 2839 tests) and `npm run build` green.
- Left: ttb1 SE 175 is still -1 (Dig after a damaging move, not a status move); the lead 8 against T2's strike turns after Dig / Sandstorm / a stat SE (+10 mass) is unresolved; Solar Beam / Fly / Bounce openers share the -8 but have no lab after another action.


- The "not very effective" print shape (+3 SE age after the message; s310 d7, s1415 d5, s499 res3) and the unrelated D4-sized windows in s7295 are separate and not touched.

## cbf1 (2026-11-25, integration lane, Scene ON first, OFF as control): t2k11 recipe B (Charm after `SafeguardProtected`) and class 8 (the cry at faint, Earthquake / hit-all KO) LANDED -- two commits, `battleResolutionPresentation.ts` only

Base `2b4b91ea5` (t2k11 numbers reproduce: ON 3,611 / 4,350 after lnd1, OFF 467 / 929). Presentation / sound timing only; no rule, damage, RNG or event-order change. Evidence (git-ignored): `.integration/evidence/cbf1/` (`t2-{base,after,after2}`, `score-*.txt`, `lab-*`, `reg-*`, `eqlab`, `eqko-*`, `eqreg-{base,after,after2}`, `census/`, `k/` the attr / detail / probe tree for class 8). Tools: `tools/integration/cbf1/makeLabs.py` (the Safeguard labs).

### 1. Recipe B -- LANDED by cbf1 (`17d7fd888`)
- Missing ROM term: `BattleScript_SafeguardProtected` = `pause B_WAIT_TIME_SHORT; printstring STRINGID_PKMNUSEDSAFEGUARD; waitmessage B_WAIT_TIME_LONG; end2`. `end2` returns to RunTurnActionsFunctions, not `BattleScript_MoveEnd`, so the next action's first glyph is `5 + u` rows after the waitmessage (u = the next used-move print's `instructionExecution`; the Focus Punch pre-pass shape, fpp150 / fpc180). `safeguardProtectedMessageTiming` reuses `FOCUS_PUNCH_PRE_PASS_ACTION_LEAD_BASE_FRAMES` (5) and chains before `chargeTurnEmptyBoxTiming`.
- Labs (`labCompare.sh`, both scenes, with a control): `cbf1-sg-on` mass 145 -> 81 (the 81 left equal the control `cbf1-ctl-on`'s own residuals), `cbf1-sg-off` 31 -> 0, `cbf1-ctl-{on,off}` unchanged; the 16 other Safeguard labs identical. Pin: `tests/cbf1SafeguardProtectedLead.test.ts`.
- T2: ON 3,611 / 4,350 -> **3,567 / 4,354**, OFF 467 / 929 -> **456 / 930**, 0 missing / 0 extra. Census 0..199: eventsDigest identical 200 / 200 ON and OFF. 44 test files passed, no re-pin.

### 2. Class 8, the cry at faint -- LANDED by cbf1 (`066f3ae30`)
- Grouping (`k/detail-on.txt`, 12 ON windows, 92 mass; the cry and the SE 16 that follows it are 66 rows apart in both engine and ROM in every one of the 120 ON / 120 OFF faints, so each window is one offset on the cry): by the move whose hit precedes the faint, EARTHQUAKE is the biggest group (7 of 12 ON windows: +1 x4 clean, -1, -3 x2 carried). Earthquake player-side KOs with a neutral hit are +1 in both scenes, ~40 non-Earthquake KOs of the same shape are 0, so it is not D4 phase (balanced +-1 would be). The other ON windows are carried (UPROAR -8, ANCIENT_POWER -2 behind a stat window, s2741 d5 -3) or single-seed (CRUSH_CLAW / PSYBEAM +5, s6 d15 / s165 d15).
- Missing ROM term: the hit-all loop's `printstring STRINGID_EMPTYSTRING3; waitmessage 1; tryfaintmon` box (`BattleScript_DoHitAllWithUndergroundBonus`, Earthquake / Magnitude) is the faint chain's anchor in `faintScriptPreCryFrames`. After a hit that printed nothing the cry follows 1 row earlier than the generic print anchor (lab `cbf1-eqko-{on,off}`: foe Earthquake KOs a level-12 Rattata, hit SE 13 exact, cry / SE 16 / next print +1 in both scenes; the `aud241b-player-faint` control with Seismic Toss is 0). After a result message (super effective: `issue129-kingsrock-eq-ko-off`, `issue129-shellbell-ko-*`, T2 s3158 d0) the cry follows 1 row later (-1 in the labs). `faintScriptPreCryFrames` takes -1 / +1 for an anchor that is the `HIT_ALL_LOOP_KO_BOX_TIMING` box of a `HIT_ALL_LOOP_SCRIPTS` script, by whether the command before it is a message.
- Labs (mass, base -> after): `cbf1-eqko-on` 2 -> 0, `cbf1-eqko-off` 2 -> 0, `fsc1-eqko-on` 2 -> 0, `fsc1-eqko-off` 2 -> 0, `liv2-earthquake-player-on` 2 -> 0, `ekd1-dig-eqko-on` ON 10 -> 8 / OFF 2 -> 0, `issue129-kingsrock-eq-ko-off` 35 -> 33, `issue129-shellbell-ko-control-off` 44 -> 42, `-heal-off` 41 -> 39, `aud262-magnitude-player-on` 98 -> 96. 49 related labs (every lab with Earthquake / Magnitude): no lab worse, total mass 1,597 -> 1,581.
- T2: ON 3,567 / 4,354 -> **3,553 / 4,362** (cry family 151 -> 144, battle-controller SE 479 -> 472), OFF 456 / 930 -> **442 / 940** (cry 85 -> 78, battle-controller 299 -> 292), 0 missing / 0 extra. Per window: s3158 d0 -1 -> 0, s97 d19 -3 -> -2, s1415 d33 -2 -> -1.
- Census 0..199: eventsDigest + error identical 200 / 200 ON and OFF, 0 type-sequence changes, 45 battles per scene carry changed command timing; tree copies deleted.
- Re-pin (read from Received): `tests/randomRoundSoak.test.ts` seed 21 seven-win pin `renderCalls` 3_056 -> 3_057 (frames 43_695, battle 7, turn 3 unchanged; a trajectory pin, not a ROM frame). Pin (new): `tests/cbf1HitAllKoCry.test.ts` (cbf1-eqko-on cry 377 / SE 16 443, cbf1-eqko-off 200 / 266, issue129-kingsrock-eq-ko-off cry 369 / SE 16 435; all ROM frames). 143 test files (every direct importer outside `tests/animation/`, `randomRoundSoak*`, `lbrd`) passed after that re-pin. No table (`iu120Rows.ts`), animation script or `moveAnimSounds.ts` touched.

### 3. Left -- the ON +1 / -1 item LANDED by eqh1 (ON labs `eqh1-ko-sef*-on` confirm the cry; the "-1 after a result message" was 2 missing rows in the result -> box handoff, the rule is a single +1)
- (was: the ON +1 / -1 is pinned in Scene ON only by the T2 windows; a lab for it is the obvious next check.)
- Not landed, not re-grouped after the landing: CRUSH_CLAW / PSYBEAM +5 (s6 d15, s165 d15, ON only, clean, one seed each), the carried windows behind UPROAR -8 / ANCIENT_POWER -2, s2741 d5 -3, s97 d19 -2 and s1415 d33 -1 (upstream chain). The remaining cry@faint steps of +-1 outside Earthquake look like D4 phase (OFF has a balanced -1 / +1); nothing was landed on them.
- `ekd1-dig-eqko-on` ON keeps 8 mass: the Dig turn's own earlier residuals (-8 print, -5 Earthquake SE), not the cry.

## t2k12 — re-rank of the S11 sound-timing mass at master `f4838442c`, ranked "Next" list (measurement only; no src/ or tests/ change)

Base: `f4838442c` (lnd1, fpl2 and rcl1 landed; supervisor T2 ON 3,437 / exact 4,364, OFF 419 / 934). Tools: `tools/integration/t2k12/bigwin.py` plus `tools/integration/t2k11/{detail,permove,repeats}.py` on `tools/integration/t2k10/classes.py` and `tools/integration/t2k4/`. Evidence (git-ignored): `.integration/evidence/t2k12/` (`t2/` rescore, `c/` cmdtrace, `attr-{on,off}.json`, `classes.txt`, `detail-*`, `permove-*`, `repeats-*`, `bigwin.txt`, eight ROM probes `p*/p/on/*.cmp.txt`). Rescore run split by scene, ~4 min each.

### 1. T2 on this tree

| Scene | mass | exact rows | missing / extra | owned windows (offset / exact-start) |
|---|---:|---:|---:|---:|
| ON | 3,437 | 4,364 | 0 / 0 | 546 / 516 |
| OFF | 419 | 934 | 0 / 0 | 133 / 483 |

Matches the supervisor's figures exactly. Since t2k11 (3,659 / 470): ON -222, OFF -51.

### 2. Ranking by mechanism class (`classes.py`)

"clean" = window starts from a zero previous offset (the class's own term); the rest is carried. "<=2" = mass in windows with |step| <= 2, the D4 / VBlank-phase size (`docs/faithful-timing.md`): **not an engine rule**.

| # | class | ON mass / win (clean) | OFF mass / win (clean) | <=2 share ON / OFF |
|---|---|---:|---:|---|
| 1 | 07a move body first row (per-move constant) | 1,440 / 191 (1,043) | 0 | 783 (54%) / – |
| 2 | 02 held-item / berry chain (SE 152 / 228 / 102) | 615 / 52 (260) | 0 | 385 (63%) / – |
| 3 | 05 end-of-turn tick / status animation (gen) | 342 / 33 (166) | 0 | 108 (32%) / – |
| 4 | 03 hit SE 12 / 13 / 14 | 317 / 118 (154) | 186 / 60 (170) | 281 (89%) / 75 (40%) |
| 5 | 04 Focus Punch setup / lost-focus / item rows | 181 / 19 (83) | 0 | 29 (16%) / – |
| 6 | 06 two-turn charge / second-turn body | 177 / 22 (117) | 0 | 96 (54%) / – |
| 7 | 01b send-in / recall / party summary | 116 / 36 (85) | 100 / 28 (66) | 71 (61%) / 63 (63%) |
| 8 | 07b status-application body (B4) | 102 / 27 (84) | 0 | 93 (91%) / – |
| 9 | 01a faint chain (SE 16, cry@faint) | 72 / 11 (34) | 58 / 13 (22) | 12 (17%) / 22 (38%) |
| 10 | 08 stat SE 239 / 245 | 58 / 21 (42) | 69 / 28 (64) | 40 (69%) / 29 (42%) |
| 11 | 09 SE 90 / hp command | 15 / 14 (11) | 4 / 2 (4) | 15 / 1 |
| 12 | 10 other bgm | 2 / 2 (2) | 2 / 2 (2) | – |
| | **total** | **3,437 / 2,081 clean** | **419 / 328 clean** | **1,915 (56%) / 192 (46%)** |

About half of what is left is D4 / VBlank phase and is not a rule. Class 03 OFF is now 186 (was 200), class 05 ON fell from 446 to 342 (lnd1 tick SE +1), class 04 from 236 to 181 (fpl2), class 10 stat from 74 to 58 (rcl1).

### 3. Class 1 (07a) per move (`permove.py`; windows grouped by the move whose body starts them)

ON 1,440 over 191 windows; largest per move (mass / windows, mode of the clean steps):

| move | mass / win | clean-step mode | note |
|---|---:|---|---|
| ICE_BEAM | 108 / 6 | +2 x2 of 6 (s6079 d0 -4, 56) | t2k10 recipe 2 measured negative |
| CONFUSION | 101 / 5 | s8108 d8 -7 (72), d44 -13 (26) | **Next 1** |
| DOUBLE_EDGE | 88 / 14 | +1 x10 of 11 | D4 phase; s5063 alone is a segment-start loop |
| YAWN | 68 / 8 | -1 x2 of 3 | s2230 d1 -7 (40) after a Bounce, s310 d2 -4 |
| AGILITY | 66 / 2 | 0 clean | carried, s499 d3 (nve1's chain, see section 5) |
| DOUBLE_TEAM | 60 / 3 | -1 x2 of 3 | s1415 d47 -3 (30), forced Focus Punch turn |
| SURF | 56 / 7 | -2 x2 of 6 | s1914 d2 +3 (27) after a hit |
| THUNDERBOLT | 54 / 5 | +1 x2 of 3 | s1914 d4 +7 / -4 |
| ANCIENT_POWER | 45 / 12 | +1 x3 of 9 | s2230 d5 -6 (16) |
| CHARM | 44 / 1 | -11 (s5569 d7) | cbf1 (in flight) |
| BLIZZARD | 40 / 2 | +2 | s97 d10 +6 behind a Solar Beam hit |
| FRUSTRATION | 39 / 2 | -3 x1 of 2 | s6079 d6 (27), **Next 6** |
| STRUGGLE / SPORE / GIGA_DRAIN / BITE / FIRE_BLAST | 34 / 34 / 30 / 28 / 27 | single windows | s6 d0 Spore -2 (D4), s830 d10 Giga Drain -6, s2 d2 Bite +4 |

Everything below 25 is one window each. SANDSTORM (s8108 d3 -11) and RAIN_DANCE (s8612 d1 -11) are 29 / 28 and are **Next 3**.

### 4. Next (ranked; at most 6; D4-sized windows are listed as not rules, section 6)

Excluded because they are in flight tonight: the "It's not very effective" print shape +3 and the Dig second-turn -2 (nve1), Charm after `SafeguardProtected` and cry@faint +1 (cbf1). Expected delta = the mass of the named windows that should go exact plus the carried tail after them; they are estimates, not measured by a scratch edit.

1. **LANDED by chs1 (hp tail 7, see the chs1 section).** **Confusion hit-secondary status animation after a short hp bar** (class 1, ON, scene-free untested for OFF; step -6 / -7 / -13).
   - Windows: s8108 d8 (80: `body:CONFUSION` -7 / 12 rows / 72) and s8108 d44 (97: `body:CONFUSION` -13 / 2 rows / 26 plus its chain), both after `ctl-hit:13`.
   - ROM rows (probe `p/on/8108-d8.cmp.txt`): `BattleScript_HitFromAtkAnimation+0x8` (hp 163 -> 134, 29 rows) -> `+0xa` -> `BattleScript_MoveEffectConfusion+0x0` at 262 -> `+0x7` ex2 at 263 -> `SE 176` (SE_M_DIZZY_PUNCH) at 266, 280. Engine: `status-animation` command at 257, `SE 176` at 260, 274. All six SE rows are -6 (command -5), so the offset is one constant after this hp bar, not a drift.
   - Suspected engine site: the `SEG127_FIXED_ROWS` hit-secondary term (44) in `src/engine/seg127StatusSeGate.ts` / `sgs134RequestSeGate` (`battleResolutionPresentation.ts` ~2598). The hit-effectiveness SE 13 (73 rows) is still playing when a 29-row bar ends, and the ROM's next controller request waits for it (`SE age at E = 43 + drain`, kno2); the engine's gate is 6 rows short here. rcl1 used the same gate for AllStatsUp.
   - Lab: none for Confusion after a bar; probe above is the ROM evidence. Expected delta: ON about -100 (72 + 26 and the tail), 0 OFF (no OFF window).
2. **Held-item heal command start after a status-icon / hp / print predecessor** (class 2, ON; steps +19, +8, -7, -3). **LANDED by hih1 (`229a81239`; the -7 / -3 low-HP SE 90 predecessor windows are not landed, see the hih1 section)**.
   - Windows: s1415 d1 `gen:152` +19 / 5 rows (95), s648 d6 `gen:152` +8 / 5 rows (52), s1415 d21 `gen:152` -7 (50, behind `body:CURSE`, hic1), s2230 d3 -3 (35), s1415 d47 -3 (25).
   - ROM rows (probes `pd/p/on/1415-d1`, `pg/p/on/648-d6`): after `BattleScript_BerryCureSlpRet+0xf` (status-icon command, 12 rows, ROM 1379) the script runs `BattleScript_ItemHealHP_End2+0x0` at 1385, `_Ret+0x0` at 1386, `_Ret+0x7` ex2 at 1387 and SE 152 (SE_M_TAKE_DOWN) at **1395** = exec + 8, then 1427, 1459, SE 228 at 1491, SE 102 at 1563. Engine: `general-animation` HELD_ITEM_EFFECT (min 229) at 1391, SE 152 at **1414** = cmd + 23: +19 on every SE row of the chain. s648 d6: ROM `_Ret+0x7` at 828 -> SE 152 at 836; engine cmd 823 -> SE 846 (+10, then +8 at the later rows). The same chain in the earlier exact part of s1415 d1 (ROM 1063 = ENG 1063) has min 224 and a hp / print predecessor, so the failing windows are the ones whose predecessor is a status-icon (12 rows) or an SE 90 command: the engine adds the full 15 / 9 lead after the predecessor's last row, the ROM overlaps part of it.
   - Suspected engine site: `HELD_ITEM_EFFECT_AFTER_STATUS_EXTRA_FRAMES` (1), `HELD_ITEM_EFFECT_CONTINUE_LEAD_FRAMES` (9) / `RESTART_LEAD` (15) and the `HELD_ITEM_EFFECT_COMMAND_FRAMES` (214) start in `battleResolutionPresentation.ts` (~190-250, ~2381): the command should start at the ROM's `ItemHealHP_Ret+0x7` exec row minus the animation lead, not after the status-icon command's full min.
   - Lab: ihl1 owns the earlier part of this chain (hp-preceded item chains landed); no lab for berry-cure -> heal after a status-icon. Expected delta: ON about -200 (95 + 52 + 50 and carried tails). The +19 / +8 / -7 will not collapse to one constant, so land per predecessor shape.
3. **Status-move "used" print / animation 8 rows early after a print-only head** (class 1, ON; -11 on the first row, SE -11). **LANDED by hih1 (`fb19284c5` ConfusedNoMore head, `b9921b8b1` berry-cure icon)**.
   - Windows: s8108 d3 `body:SANDSTORM` -11 / 1 row (29), s8612 d1 `body:RAIN_DANCE` -11 / 2 rows (28 = 18 + chain after a `THUNDER_WAVE` / `ParalysisIcon` print). s5569 d7 Charm (-11, 44 ON + 11 OFF) is the same shape; it is cbf1's and is only listed here so it is not fixed twice.
   - ROM rows (`pc/p/on/8108-d3`, `pe/p/on/8612-d1`): `BattleScript_MoveUsedIsConfusedNoMore+0x0` at 157 (print), `BattleScript_EffectSandstorm+0x0` at 257 -> `+0x2` at 259, `BattleScript_MoveWeatherChange+0x0` at 286, SE 219 (SE_M_SANDSTORM) at 293. Engine: message at 251, `move-animation` (bodyLead 3) at 274, SE 219 at 282 (-11). The engine begins the status move's script 6 rows early after a print-only command and the animation command's own lead (`bodyLead` 3 / 5 / 9) does not make it up.
   - Suspected engine site: the body lead after a message-only head (`bodyLead` / `AFTER_PRINT_LEAD` 9 in the status-move body path of `battleResolutionPresentation.ts`).
   - Lab: none (cbf1's Safeguard -> Charm lab pair would cover the shape). Expected delta: ON about -57 now, -101 / -11 OFF once Charm is folded in.
4. **NOT LANDED by chs1 (measured reason in the chs1 section; no rule); LANDED by upr1 (shape-A lead for 253 + hp tail 7, see the upr1 section; the d62 faint chain's own residual is in it).** **s3738 d62 Uproar faint chain** (classes 9 + 1 + 7, both scenes; steps -8, -6, -3, +9).
   - Windows: `body:UPROAR` -3 / 4 rows (12), `cry:@faint` -8 / 2 rows (22 ON, 18 OFF) after `ctl-hit:13`, `ctl-chain:15@switch-out` -6 (17 ON) / +9 (0 OFF carried). Decision total ON 51 + OFF 19 = 70.
   - ROM rows (`pf/p/on/3738-d62`): `BattleScript_EffectUproar+0xf` at 10 -> 35, `BattleScript_UproarHit+0x0` 37, SE 241 (SE_M_UPROAR) 56 / 74 / 92 (engine 53 / 71 / 89, -3), SE 13 at 121 (engine 118, -3), `BattleScript_MoveEffectUproar+0x0` at 193, SE 16 (SE_FAINT) at 357 (engine 346 = -11).
   - Suspected site: the faint-chain SE 16 / cry@faint start after the hit-effectiveness SE (not confirmed: the Uproar body is -3 on all three SE 241 rows, the faint chain is -11 at SE 16, so the faint term is its own). t2k11 listed s3738 d62 -8 (22 / 18) as open and it still is.
   - Lab: none. Expected delta: ON about -50, OFF about -19 (the -8 faint cry is scene-free).
5. **Focus Punch lost-focus -> item / setup body** (class 4 + 2 + 1, ON; steps +3 / +4 / +5, -3) **PROBED by fpi1, NOT LANDED (fpi1 section).**
   - Windows: s1415 d47 (69: `DOUBLE_TEAM` -3 / 10 rows 30, `FOCUS_PUNCH` +3, `ctl-hit:13` -3, `gen:152` -3 / 5 rows 25), s310 d2 (48: `YAWN` -4, `FOCUS_PUNCH` +4, `gen:152` -3 25), s1415 d45 (42), d40 (25: `FOCUS_PUNCH` +3 / 4 rows 20), d42 (25: +5 / 4 rows 20).
   - ROM rows: not probed in this run (see the fpr1 / fpl2 sections for the Focus Punch rows). From `bigwin.txt`: the `gen:152` window follows a `ctl-chain:90@general-animation` command, the same SE 90 predecessor shape as s648 d6 in Next 2.
   - Suspected site: not named (unprobed); the item windows probably share Next 2's predecessor rule, the +3 / +4 / +5 setup windows are fpl2's remaining term.
   - Lab: fpr1 / fpl2 labs exist (forced-turn Focus Punch). Expected delta: ON about -100 (the +3 / +5 setup windows and the -3 item windows; the 5-row item windows move with Next 2).
6. **s6079 d6 Frustration -3 / `gen:189` -7 and s6079 d0 Ice Beam -4** **PROBED by fpi1, NOT LANDED: the Frustration -3 is an Earthquake print gap (fpi1 section).** (class 1 + 3, ON, `ctl-hit:12` / `:13` predecessor; Frustration -3 / OFF 6 is also scene-free).
   - Windows: s6079 d6 `body:FRUSTRATION` -3 / 9 rows (27) + `gen:189` -7 / 3 rows (27) (total 70, OFF 6), s6079 d0 `body:ICE_BEAM` -4 / 14 rows (56, OFF 12 as `ctl-hit:14` -4).
   - ROM rows: not probed (`gen:189` is an end-of-turn tick in `classes.py`'s TICK set; its SE was not identified here); the Ice Beam -4 is t2k10 recipe 2, a measured negative, so only the Frustration part is new.
   - Lab: none. Expected delta: ON about -55 (Frustration + `gen:189`), the Ice Beam part stays open.

Not ranked: s2230 d1 Yawn -7 after a Bounce (40; dgt1 mechanism 2 territory), s1914 d4 Thunderbolt +7 / -4 (30), s97 d10 Blizzard +6 (14), s830 d10 Giga Drain -6 (30), s2230 d5 Ancient Power -6 (16): one window each.

### 5. Cross-notes for the in-flight lanes

- **nve1** (the "+3" print shape and the Dig -2): the real mass behind the +3 is larger than its own window. s499 d3 (63 ON / 9 OFF, `AGILITY` -2 / 12 rows carried, `stat:239` -3 / -4 after `ctl-hit:12`), s310 d7 (28 / 4) and s1415 d5 (28 / 4) are all a `stat:239` -3 ON / -4 OFF window after `ctl-hit:12`: 136 mass in all (119 ON + 17 OFF). A correct NVE print shape should show them going to 0 together; if they do not, the stat SE lead after a not-very-effective message is a second term.
- **cbf1**: Charm after `SafeguardProtected` is the -11 shape of Next 3 (Sandstorm after ConfusedNoMore, Rain Dance after a paralysis print); a fix that lands the Charm recipe should be checked on s8108 d3 / s8612 d1 for free.
- lnd1 / fpl2 / rcl1 are not re-proposed; their windows are no longer in the top of `bigwin.txt`.

### 6. Not rules and not chased

- The <=2 windows (1,915 ON / 192 OFF, section 2): D4 / VBlank phase. Largest single ones: `DOUBLE_EDGE` +1 x10 (88), class 4 hit SE -1 (class 03 `ctl-hit:13@hit-animation` -1 x13 of 20, 108) and `gen:152` +1 x16 of 31 clean (the held-item first SE, 120 of the class's `constgain`).
- One-seed loops (`repeats.py`): s5063 Double-Edge segment-start, s1415 Cross Chop x8, s3738 Metal Claw x6, s7682 hit SE x7 OFF.
- s6568 d104 -16 OFF (harness pulse, snr1).

### 7. Tools

- `tools/integration/t2k12/bigwin.py`: `T2K4_DIR=DIR python3 tools/integration/t2k12/bigwin.py [MINMASS]` lists every (seed, decision) by its ON + OFF owned-window mass with the windows of |step| >= 3 spelled out (cause, step, rows, mass, previous command), so a decision whose mass is spread across several windows (s3738 d62, s1415 d47) shows up as one line.
- Reused: `tools/integration/t2k11/{detail,permove,repeats}.py`, `tools/integration/t2k10/classes.py`, `tools/integration/t2k4/probe.sh` (one ROM capture per seed per `T2K4_DIR`; a second decision of a seed needs a second `T2K4_DIR` or `--force`, and a longer span such as `-40:1700` for late windows).

## chs1 — confusion as a hit secondary (t2k12 Next 1, landed) and the s3738 d62 Uproar chain (t2k12 Next 4, measured, not landed)

Base `6843ca429`, Scene OFF oracle (:8014) for the labs; ON labs capture ROM in the lab's own profile. Evidence (git-ignored): `.integration/evidence/chs1/` (`t2-base/`, `t2-after/`, `lab-*`).

**Next 1 — landed (`36e1aa3a3`).** The six-row-early SE 176 after a hit's confusion secondary (s8108 d8 / d44, Confusion / Psybeam / Dynamic Punch / Water Pulse) is not a seg127 / sgs134 gate error: the existing `statusAnimationSeGate` already gives the right wait (SE 13 lasts 73 rows; gate = clamp(73 - (44 + bar), 0, 29) after the hit-secondary fixed rows). The engine's hp command in front of the animation was too short. ROM: `BattleScript_MoveEffectConfusion`'s `chosenstatus2animation` executes at the hp bar's wait-end row + 7, and the status SE sits 3 rows after the animation start (= max(exec, SE 13 + 73) + 3). The engine used the 28-row legacy floor / bar + 1 with tail 0. Rule: `HP_CONFUSION_SECONDARY_TAIL_FRAMES` = 7 in `applyHpHitTails` (ON; next kernel event is the confusion `status-animation`, no 28 floor). Paralysis and the other `statusanimation` secondaries are unchanged (the PRZ lab `chs1-prz-short-on` is the negative control: already exact).
- Labs (`tools/battle-lab/chs1-conf-{short,long}-on.json`, `chs1-prz-short-on.json`): short bar mass 144 -> 0; long bar (gate active) +2 only, from a 2-row engine damage difference under a different RNG seed (formula holds); PRZ exact before and after.
- T2 ON: mass 3,437 -> **3,370** (-67), exact 4,364 -> 4,365, 0 missing / 0 extra; only s8108 moves (397 -> 330), its SE rows go -6 -> +1 (the +1 is the upstream SE 13 +1). T2 OFF: 419 / 934 exact, 0 / 0, unchanged.
- Census 0..199 both scenes: eventsDigest + error identical 200/200 ON and OFF; ON 5 battles changed (seeds 0, 5, 49, 139, 176: hp `minimumFrames` 28 -> 0, `tailFrames` 0 -> 7 only), OFF 0 changed.
- Tests: `tests/chs1ConfusionSecondaryTiming.test.ts` (new pin; Dynamic Punch vs a Normal / Flying target, hp timing `{minimumFrames: 0, tailFrames: 7}`, ROM row `MoveEffectConfusion` exec at T2 s8108 d8 / lab chs1-conf-short-on); `tests/sag130StatusSeGate.test.ts` re-pinned: its `anchors()` reads the ON hp (tail 7, min 0) before a status-animation as the 28 floor, because that test measures the status-SE gate alone and its OFF hp keeps the floor (ROM row: the same `BattleScript_MoveEffectConfusion` / `BattleScript_StatusAnimation` windows). Green: the 6 status-animation files (sa125, battleScriptStatusPrimaryOpcode, confuseRayInflictionPresentationRepro, sta3PreMoveStatusTiming, battleScriptHitChainOpcode, rcl1), randomRoundSoak*, lbrd. `tests/helpers/iu120Rows.ts` has no row for the touched hp shape (grep: no match); no move animation script or `moveAnimSounds.ts` change.
- Left: s8108 d44 -13 is a different term (Swagger body SE and its carried chain); the paralysis print -7 observed in the PRZ lab; the long lab's engine-vs-ROM damage difference under a different RNG seed.

**Next 4 — s3738 d62 Uproar: measured, no rule landed.** The faint cry -8 and SE 16 -11 are not a faint-chain term. Rows (`pf/p/on/3738-d62`, ROM `BattleScript_UproarHit` -> `HitFromAtkAnimation` -> `MoveEffectUproar` -> `FaintTarget`): the engine's SE 16 sits 170 rows after the hp bar's end, exactly as the ROM does (bar end 176 / 187, SE 16 346 / 357), so the whole -11 is carried from the bar start: SE 241 x3 -3 (the Uproar body), SE 13 -3, and the hit-animation -> hp gap, where the engine hp starts 11 rows before the ROM bar (146 against 157; in an ordinary hit, s648 d6, the engine hp starts on the ROM bar row). So the move-animation command for Uproar (move 253) ends about 5 .. 8 rows before the ROM's `anim end` (the SE 241 loop is -3 early, the animation's tail after the last SE is 26 ROM rows against ~21 engine). A second, separate term hides behind it: the message after the bar (`BattleScript_MoveEffectUproar+0x3`, ROM +8 after the bar's wait-end) has no hp tail in the engine.
- Lab of its own: `tools/battle-lab/chs1-uproar-on.json` (Rattata Uproar vs Snorlax, no faint), ON, engine seed 3: SUMMARY exact 0 / offset 9 / extra 1, mass 91 (`.integration/evidence/chs1/lab-uproar/`). SE 241 -3 x3, SE 13 -2, the Uproar message print -16 (ROM 211 / ENG 195: hit -> hp -7, hp bar end -> message glyph -8 and the -2 / -3 carried), then everything after carries -16. It reproduces both terms but its mass is 91 with no rule in hand: the animation length of move 253 (the animation-script duration, `moveAnimSounds.ts` / the bundled animation tables, which needs `battleSoundTable.ts --check` and fam1* re-pins) and the Uproar message's hp tail would be two separate edits, and the lab has one window each, so neither was landed.
- Next (LANDED by upr1 as (a) the shape-A lead class and (b) hp tail 7): (a) give move 253 its animation end (ROM `anim end` - last SE 241 = 26 rows) once a second Uproar window exists (T2 has only s3738 d62); (b) the hp tail 8 before `BattleScript_MoveEffectUproar` (the same shape as chs1's tail, one window so far). Expected: ON about -50, OFF about -19 together.

**Acceptance (this step):** typecheck / `test:gate` / `build` results are in the final report of the chs1 session.

## fpi1 — Focus Punch pre-pass / strike (t2k12 Next 5) and s6079 d6 Frustration (t2k12 Next 6): probed, nothing landed

No src change; no tests changed; census eventsDigest trivially identical (no engine change). Evidence `.integration/evidence/fpi1/` (git-ignored).

**Baselines.** T2 (rescoreAll, ROM-driven) ON 25 seeds: exact 4377 / mass 3312 / 0 missing / 0 extra; OFF 24 seeds: exact 945 / mass 394. Focus Punch labs ON (labCompare, `--reuse-rom`): aud250 opponent / player mass 12 / 12, mechanic breloom-starmie (opp / player) 6 / 7, breloom-staryu 10, fpl2 forced 22, fpl2 forced-leftovers 1609 (1 missing / 3 extra, pre-existing).

**Next 5 (Focus Punch lost-focus -> item / setup): the +3 / +4 / +5 windows are one coupled set of terms, measured.** All five windows (s1415 d47 / d45 / d40 / d42, s310 d2) are a successful Focus Punch strike after a non-damaging player move (Double Team, Yawn, ...). ROM / engine rows (`p/on/*.cmp.txt`, s1415 d47): `FocusPunchSetUp+0x3` 6, playanimation `+0xd` ex2 9, SE 171 at 14, `+0xd` ex0 132, `+0x10` sTextPrinters edge 133; the engine's FOCUS_PUNCH_SETUP general-animation command starts at 6 and its next message at 130, so the T2 pre-pass second print is 3 rows ahead of the ROM edge (4 in the labs). Downstream of it the strike's print -> body SE (SE 141) gap is engine +3 (T2) / +4 (labs) long (BODY_SOUND_LEAD_ROWS 264 = -2, fpr1), SE 13 comes 3 rows early after the body (ROM SE 141 -> SE 13 = 63, engine 60) and the end-of-move -> strike print gap is engine 13 vs ROM 11-12. The Double Team -3 / Yawn -4 windows are mostly the carried pre-pass offset.

Experiments (T2 ON s1415 + s310 subset, base exact 505 / mass 768; `t2-x1..x4`):
- `[264, -2]` -> `[264, 1]` alone: 477 / 812 (worse).
- `FOCUS_PUNCH_SETUP_COMMAND_FRAMES` 124 -> 127 alone: 481 / 834 (worse).
- 127 + `[264, 1]`: 505 / **710** (-58). Full T2 ON: exact 4377 / mass **3254** (-58, all in s1415 / s310; 0 missing / 0 extra), OFF identical (945 / 394, 188 offset). Labs: aud250 opponent / player 12 / 12 -> **0 / 0 (exact)**, mechanic breloom-starmie 6 / 7 -> 2 / 1, breloom-staryu 10 -> 1, but fpl2 forced 22 -> 46 (its charging-turn rows already carry +6 of their own error) and forced-leftovers 1609 -> 1623.
- 127 + `[264, 1]` + `LSE4_WINDOW_SHORT_ROWS[264] = 3` (the hit-animation SE 13 -3): 500 / 754 (worse than without the window term; the SE 13 gap is not separable from the carried offsets).

**Why it is not landed.** The 127 term moves the visible print 3 rows later, and 7 ROM-receipt pins say the print is already ON the ROM at 124: `tests/fpp150FocusPunchPrePassPresentation.test.ts` (rcp143 R4: empty box 72, focus glyph 199, the foe's 305; Received 202 / 308), `tests/fpc180FocusPunchLive.test.ts` (recall / Go, next-pre-pass 299, action lead, fpr1 -2) and `tests/ont193SceneOnTails.test.ts` (Fight-menu first pre-pass 199 = 127 rows after E; Received 440 vs 437). Re-pinning them to the lab's ROM rows would contradict rcp143's receipts, so the two ROM sources disagree on the print edge by 3-4 rows: the T2 / lab probes (sTextPrinters rising edge, `+0x10`) vs rcp143's glyph frame (engine empty box -> glyph 127 rows). Resolving which frame definition the visible print should match is the open question; until then the sound-only gain cannot be taken without a print regression. Reverted; the tree is unchanged.
- Next (a): a sound-only term that shifts SEs after a pre-pass without moving the print (a separate soundAgeLead on the strike / hit rows of the turn after a pre-pass) with the T2 s1415 / s310 subset above as the acceptance (about -58 ON); (b) first reconcile the print edge (rcp143 glyph vs `+0x10` edge) with a probe that records both on the same run.
- Labs kept (11 new ON labs, Focus Punch after Splash / Harden / Growl / Swords Dance / Mist / Haze / Protect / Tail Whip / Defense Curl / Smokescreen / Substitute): `tools/battle-lab/fpi1-fp-after-*-on.json`. With the 127 + [264, 1] build the setup-move ones are within mass 1-4 (Harden 3, Haze 20, Protect 1, Smokescreen 3 (5 missing), Substitute 4, Swords Dance 3, Tail Whip 4, Defense Curl 4); Growl (350, ROM SE 245 -56: the stat-change SE of the foe's Growl), Splash (460, Splash has no live body adapter, 3 missing SE 167) and Mist (1515, 15 missing) are other, pre-existing gaps, not Focus Punch.

**Next 6 (s6079 d6 Frustration -3, `gen:189` -7): probed, not a Frustration term.** ROM rows (`t6/p/on/6079-d6.cmp.txt`): Earthquake (89) SE 234 48 / SE 12 257 exact; then `DoHitAllWithUndergroundBonus+0x1a` ex1 324 (engine message 325, effectiveness print) and `+0x20` ex1 415 (engine second message 413, -2), `EffectReturn` 427, `HitFromAtkString+0x1` 432 (engine message 430, move-animation 460), SE 171 481 (engine 478, -3). The -3 / -2 appears between the Earthquake's two post-hit prints (ROM 324 -> 415 = 91 rows, engine 325 -> 413 = 88); Frustration's own print -> SE gap is then ROM 49 / engine 48 after the carried -2. So the Frustration window inherits an Earthquake (spread-loop) tail of -3; the cause is not in Frustration's body, and no lab was built (an Earthquake -> any move lab is the needed one; `gen:189` was not probed). Span note: a late window needs `-40:2600` (probe.sh warns at 1700).
- Next: lab `earthquake` hit-all after-print gap (ROM 91) vs engine 88, then re-score s6079 d6 (-27 ON expected plus the carried part). **LANDED by eqh1** (see the eqh1 section at the end).

**Acceptance (this step):** no landing. Not run (no engine change): labs after / census / typecheck / build; `test:gate` result is in the final report.

## sef1 (2026-11-25, worker on master): "It's super effective!" print +2 (measured: damage-roll artifact, nothing to land); Scene OFF hit-SE class 03 (measured: no cross-seed rule, nothing to land)

No `src/` / `tests/` change. Base master `61b7ef123` (+ later doc commits). Evidence (git-ignored): `.integration/evidence/sef1/` (`t2-base`, `a/` attribution + classes / detail / permove, `lab-base`, `lab-base3`, `lab-seed2`, `lab-fp-*`).

### 1. Super-effective result print (nve1's `nve1-ap-player-super-on`: ROM first glyph 305 ON / 208 OFF, engine 307 / 210)
- The +2 is not the print. In the lab the engine's hit does 68 HP of damage and the ROM's 66 (hp command payload 115 -> 47 against the ROM HP trace 115 -> 49): the HP bar of a >= 48 max HP mon moves 1 HP per row, so the engine's `hp` command is 2 rows longer, and the print after it lands 2 rows later (`battleHealthBarAnimationFrames`, `hpMessageLeadRows`; no SE wait between the bar and the print: IsBattleSEPlaying is polled only by the MoveAnimation / StatusIcon / StatusAnimation / BattleAnimation controller handlers, so SE 14's length (`SEG127_EFFECTIVENESS_SE_ROWS`) does not reach the print).
- Check: `ENGINE_RNG_SEED=2 tools/integration/labCompare.sh --scene both nve1-ap-player-super-on` gives the same damage (66) and the print is **exact in both scenes (ROM 305 ON / 208 OFF = engine 305 / 208)**, SE 14 at 197 / 100 exact. With `ENGINE_RNG_SEED=3` (nve1's) it is the +2 again (ON SUMMARY mass 2 / PRINTS 10, OFF 2 / 12; before == after, no source change). No seed in 0..160 gives damage 66 together with the stat-effect roll the lab needs (the ROM lab keeps its own seed), so the lab cannot be exact on counts and damage at once in the engine.
- General check: in the T2 (fresh base rescore) the rows after a SE 14 hit are exact at the next row in 46 / 60 ON and 39 / 40 OFF windows (step 0). Not-very-effective (SE 12) prints are exact as nve1 found. No super-effective-specific rule exists; the lab's +2 is an engine / ROM damage-roll difference of one lab seed.

### 2. Scene OFF hit SE class (t2k12 class 03: 60 windows, mass 186 on the fresh base)
- Grouped by preceding command (t2k11 detail / permove on the fresh attribution): the clean windows are scattered D4-sized steps (-1 / -2, the VBlank-phase jitter, `docs/faithful-timing.md`) plus single big windows, each a driver / pre-pass phase or one seed: s7682 d107 -13 (the switch-in cry / Struggle chain A-press phase, harness), s7682 d28 -12 (hit SE 12 after Mirror Coat), s7682 d103 -7 (Struggle), s6079 d0 -4 (segment 0 start).
- The only cluster is nine -3 `hit-animation` segment-start windows on Focus Punch strike / forced turns (s1415 d38 / 39 / 43 / 50 / 52 and d49, s310 d2 / d3, s2230 d20); s1415 supplies 6 of the 9, and its siblings d40 / d42 / d45 are +1 / +2 and s830 d10 is +3 (opposite sign), so it is not a constant.
- Labs `mechanic-focus-punch-damaged-off` / `mechanic-focus-punch-undamaged-off` (OFF) show the same hit SE -3 (SE 13 273 / 276, SE 12 452 / 455) but the whole turn is -4 from the focus print (ENG 105 / ROM 109, plus an engine message at 68 the lab start has), the pre-pass print edge the fpp150 / fpi1 sections already pin to the ROM-receipt 108 / 109 (7 pins, "Why it is not landed"). The -3 SE is that carry, not a hit-SE term; a hit-SE term would be the fpi1 "Next (a)" sound-only shift, which is separately blocked on the rcp143 print edge.
- Verdict: D4 plus one-seed / harness phases; **nothing landed**.

### Acceptance
Labs before -> after: unchanged (no engine change). T2 unchanged: ON exact 4,432 / mass 3,097, OFF exact 949 / mass 377, 0 missing / 0 extra both. Census / tests / build not re-run (no source change); `test:gate` result in the final report.

### What is left
Only the Focus Punch OFF pre-pass edge (fpi1 Next (a) / (b)): the print edge versus the labs' 4 rows; everything else in class 03 is D4 or single-seed.

## pe1 — which frame the Focus Punch print is measured against (pixels): the definitions agree, the pins are right, nothing landed

Base `20606a2fc`, Scene OFF oracle (:8014). Evidence (git-ignored): `.integration/evidence/pe1/` (`px-on.json`, `px-off.json`, `png-on/`, `png-off/`, `lab-*`, `t2-base/`, `t2-h4/`). New tool: `tools/integration/pe1PrintPixelProbe.py` (per ROM frame: script pointer, `sTextPrinters[0].active/.state`, `gDisplayedStringBattle[0..3]`, ink pixels in the text box y 112..159, box hash, optional PNGs; same frame clock as `hcr3mProbe.py` / `labCompare.py`).

**Part 1 — verdict: there is no 3-4 row definitional offset.** On the ROM the first glyph pixel of a print is on the frame after the printstring row: on the row the script pointer reaches `+0x10`, `sTextPrinters[0]` goes active and `gDisplayedStringBattle` changes, and the box ink first grows one frame later (ON row 154 -> ink at 155; OFF row 64 -> 65). That is exactly `labCompare.py`'s PRINTS definition (ROM print = printer edge row + 1) and exactly rcp143's receipt definition (first glyph = message-change frame + 1, `docs/rcp143-engine-fix-receipts.md` R4: OFF empty 71, focus 108; ON empty 71, anim 76-195, focus 198, foe 304). The engine convention is the same (a message command's first frame shows its first glyph; ordinary prints are exact on labs: Leech Seed lab 30 = 30, PRZ lab 34 = 34). So `labCompare.py` PRINTS lines, `hcr3mProbe.py` / `t2k4/probe.sh` rows and the receipts can be compared as they are; no correction recipe is needed for the tools.

**What is really off: the live start of the pre-pass empty box.** Labs `aud250-focuspunch-*` (A last frame 22, turn order 24): ROM empty-box glyph 28 (A end + 6, the same as rcp143 R4: A 66 -> glyph 72), engine 24. Everything after carries the 4 rows (the empty -> focus interval itself is right: 127 on the ROM = engine 124 + the 3-frame empty command, fpo187). The 7 pins (`tests/fpp150FocusPunchPrePassPresentation.test.ts` R4 glyph 199, `tests/fpc180FocusPunchLive.test.ts` x4, `tests/ont193SceneOnTails.test.ts` 437) stay green because `tools/integration/fpp150Anchors.ts` anchors them at ROM turn-order row + `STOP_BOUNCE_REQUEST_LAG` (3, fitted on the control arm) + handoff frames, i.e. they test intervals from a fitted anchor, not the live walk. They are right and are not re-pinned. fpi1's reason for not landing 127 (the 7 pins) stands: 127 moves the focus print 3 rows late relative to the empty box.

**Part 2 — experiments, not landed.**
- h4: `FOCUS_PUNCH_PRE_PASS_HANDOFF_HOLD_FRAMES = 4` at the `stop-bounce-request` stage of a pre-pass handoff plus `FOCUS_PUNCH_SETUP_SCRIPT_AGE` 5 -> 1 (the 5 was calibrated against the early start; with a correct start SE 171 = playanimation row + 5 needs 1). Labs: aud250 opponent / player ON SUMMARY mass 12 / 12 -> 4 / 4, OFF 3 / 3 -> 1 / 1; prints exact through the strike print. **T2 ON worsened: mass 3,097 -> 3,215 (+118; exact 4,432 -> 4,403), only s1415 and s310**; OFF base 949 exact / 377 mass, 0 / 0 (not re-run with h4). On T2 s1415 d47 the engine's empty box with h4 is already at ROM glyph 7 (ROM +0x3 at 6, engine message at 7), i.e. in T2 the base start is not 4 early the way it is in labs, so a uniform hold overshoots there.
- fpi1's 127 + `[264, 1]` (T2 -58) is the downstream coupling, not the start; it needs the 7 pins re-pinned and was not combined with h4 (it would double count).
- Reverted both edits (`git checkout`); no src / tests changed; census eventsDigest identical trivially (no engine change).

**What is left.**
1. Explain lab -4 vs T2 0 / -3 at the pre-pass start: both arms must be read at the same handoff stage. The lab arm is a press followed by the turn order at A + 2; the T2 arms (s1415 d47, s310 d2) reach the pre-pass after a prior decision's tail. Find the discriminator (the previous action kind or the `before-turn` hold that `usedMoveLeadHold` already carries) on `.integration/evidence/pe1/px/p/on/1415-d47.cmp.txt` with the hold reverted.
2. With the discriminator, apply the h4 hold only to the lab-shaped arm, `FOCUS_PUNCH_SETUP_SCRIPT_AGE` = 1, then fpi1's 127 + `[264, 1]` terms, and re-pin the 7 pins to the live walk (drop the fitted lag in `fpp150Anchors.ts`) in one commit.
3. Strike-print gap: after h4 it is +4 (it was 0 by coincidence at base); it belongs to the same change.

**Acceptance (this step):** no landing. Labs before -> after for the h4 experiment only (above); T2 base ON mass 3,097 -> h4 3,215 (rejected). Not run (no engine change): census, typecheck / build after; `test:gate` result is in the final report.

## eqh1 (2026-11-25, worker on master, Scene OFF main lane, ROM labs in both scenes): the hit-all loop's result message -> EMPTYSTRING3 box handoff is +2 rows LANDED (fpi1 Next 6); the hit-all KO cry is a single +1 (cbf1 §3 "Left")

One commit, `battleResolutionPresentation.ts` only (+ 12 labs, a lab generator and a Tier-1 test).

**Mechanism.** The hit-all loop (`BattleScript_DoHitAllWithUndergroundBonus`) prints the effectiveness result (`+0x1a`, `resultmessage; waitmessage B_WAIT_TIME_LONG`) and then the EMPTYSTRING3 box (`+0x20`). ROM (labs `eqh1-res-{pl,foe}-{on,off}`, `eqh1-se-pl-*`, engine damage roll matched with `ENGINE_RNG_SEED`): `+0x1a` ex1 -> `+0x20` ex1 is 90 rows (result glyph at +2; the engine's print lasted length + 64 hold = 88). The ROM spends one row on the `waitmessage` end -> `printstring` and one on the controller pick-up, the same handoff as the existing crit -> result `CRIT_TO_RESULT_MESSAGE_HANDOFF_ROWS`. New `HIT_ALL_RESULT_TO_BOX_HANDOFF_ROWS = 2` (`hitAllResultMessageBeforeBox`: a `B_SCR_OP_RESULTMESSAGE` message directly before an EMPTYSTRING3 message of the same loop label). The box -> next used-move print (17 rows) and the neutral hit (no result message: `eqh1-neu-pl-*`) were already exact. fpi1's -3 at s6079 d6 had 2 rows from this term; the other row is not a loop term (lab -2 vs T2 -3; the remaining -1 is the carried part).

**cbf1 item (2), ON confirmation.** Labs `eqh1-ko-sef-on` (foe Earthquake KOs the player's Pikachu, super effective) and `eqh1-ko-sef-pl-on` (player Earthquake KOs a foe Arcanine), seed 1: at base (cbf1's `-1` after a result message) cry / SE 16 are already exact in ON and OFF (sound mass 0 / 0 / 0 / 0), so the ON rule is CONFIRMED as far as the sound rows go. But the rule was compensating for the missing 2 rows: with only the +2 handoff the cry / SE 16 / FaintTarget print came out +2 late (ON ko-sef cry ROM 462 / engine 464). `faintScriptPreCryFrames` now uses a single `hitAllKoAdjust = 1` for every hit-all KO box, with or without a result message: cry, SE 16 and the FaintTarget print exact in ON and OFF (ON 462 / 528 / 546, OFF 285 / 351 / 369; foe KO ON 458 / 524 / 545, OFF 281 / 347 / 368); the print after the faint chain is where the base was -2.

**Labs, before -> after (sound mass, `--kinds se,cry` unless noted; 12 new labs + every Earthquake / Magnitude lab, both scenes).** New: `eqh1-ko-sef-on` / `eqh1-ko-sef-pl-on` 0 -> 0 (all four arms; FaintTarget print -2 -> 0 in ON and OFF), `eqh1-res-pl-on` (all kinds, seed 6) ON mass 133 -> 137 / exact 2 -> 4 (used print +0; the second action's Frustration SE 139 / 194 rows carry their own +24..+42, 4 extra, the 4 mass is the SE 12/13 rows that now sit on the ROM), OFF 2 -> 0 (exact); `eqh1-res-foe-*` and `eqh1-se-pl-*` the same shape (used print -2 -> 0, se-pl keeps its +6 damage-roll offset). Existing, unchanged: `cbf1-eqko-*`, `fsc1-eqko-*`, `liv2-earthquake-player-on` 0 / 0, `issue129-kingsrock-eq-ko-off` 3 / 33, `issue129-shellbell-ko-*` 109 / 42 and 106 / 39, `fnt2-shellbell-ko-*`, `ekd1-dig-eqko-on`, `aud262-magnitude-*`, `mechanic-magnitude-*`. Only the two `mechanic-earthquake-{player-dugtrio-opponent,opponent-dugtrio-player}-onix` OFF labs move (+2 mass each, 9 -> 11 and 2 -> 4): their result print is already +9 / +11 off the ROM at the default seed (damage roll); with a seed that matches (seed 6 -1, seed 4 -1) they are mass 1 / 2.

**T2 (rescoreAll, `.integration/evidence/eqh1/t2-{base,after}`).** ON mass 3,097 -> **3,005** (exact 4,432 -> **4,465**; move-animation SE 2,494 -> 2,408, battle-controller SE 423 -> 417; s6 78 -> 34, s1914 70 -> 52, s6079 144 -> 120), OFF 377 -> **371** (exact 949 -> **950**; battle-controller 272 -> 266; s6079 19 -> 15, s1914 16 -> 14), 0 missing / 0 extra in both. Cry family unchanged in T2 (the cry rows were already +1 in the T2 windows that hit this chain). gen:189 -7 (t2k12 item 6) is on the same seed; s6079's whole mass moves -24 ON / -4 OFF, I did not re-attribute that single row.

**Census 0..199** both scenes: eventsDigest + error identical 200 / 200, 0 type-sequence changes, 53 battles carry changed command timing; tree copies deleted.

**Tests.** New `tests/eqh1HitAllResultHandoff.test.ts` (ROM frames: res-pl-off SE 13 339, res-foe-off 342, ON SE 171 493 / 496, ko-sef cry / SE 16 as above). No existing pin moved; `tests/cbf1HitAllKoCry.test.ts`, `fsc1HitTiming`, `eqk1HitAllTail`, `issue129KingsRockKoReceipt`, `mxp1MagnitudeWindow`, `shellBellHealReceipt`, `lsd194PrintFloorAndDrain`, `off148SceneOffPauses`, `lbrd`, `randomRoundSoak`, the earthquake / magnitude animation tests and the live prep38 windows pass. No table (`iu120Rows.ts`), animation script or `moveAnimSounds.ts` touched.

**Left.** (1) The loop's crit message before the result message (`critMessageBeforeResultMessage` covers only `BattleScript_HitFromAtkAnimation`): the loop's crit -> result handoff probably needs the same +2; no lab built. (2) The ON Frustration second action in the `eqh1-res-*-on` labs has its own animation residuals after the used print (SE 139 / 194 rows +24..+42, 4 extra; not this loop). (3) s6079 d6's remaining -1.

## hih1 (2026-11-25, integration lane, Scene ON first, OFF as control; S11 sound timing, ISSUES #219): t2k12 Next 2 (held-item heal command start) and Next 3 (status-move "used" print after a print-only head) LANDED

Three commits on `worker/integration-20261125-161752` (base `85e2e5467`), presentation timing only (census eventsDigest identical, 200 / 200 both scenes at every step).

### 1. Held-item heal command start per predecessor -- LANDED (`229a81239`)
- After a berry-cure status icon (`BattleScript_BerryCure*Ret`) the HELD_ITEM_EFFECT command starts 8 rows after the icon's ROM row (`HELD_ITEM_EFFECT_AFTER_BERRY_CURE_ICON_ROWS`, lead = 8 - icon minimum: -4 against the old lead; T2 ON s648 / s1415 d1).
- After an end2-ended end-turn print (`BattleScript_LeechSeedTurnPrintAndUpdateHp` print, waitmessage, end2) the lead is 5 (`HELD_ITEM_EFFECT_AFTER_END2_PRINT_LEAD_FRAMES`; s648 d6 min 219).
- Labs `hih1-{chesto,leech}-{on,off}` (tools/integration/hih1/makeLabs.py): chesto ON mass 144 -> 49, leech ON 226 -> 126 (exact 6 -> 16); the other 16 related labs unchanged. T2 ON mass 3,379 -> 3,234 (exact 4,376 -> 4,386; only s648 / s1415 moved), OFF unchanged (394 / 945). Census 0..199: ON 3 commands changed, OFF 0.
- Not landed: s1415 d21 (-7 / -10) is carried Curse-print drift (no item-start rule); s1415 d47 / s310 d2 (-3 after a low-HP SE 90 hit) need the low-HP predecessor term. `hih1-leech-on` still lacks 9 ROM SE 152 rows in the last turn (pre-existing; OFF 1 of 3).

### 2. ConfusedNoMore head as an action-transition print -- LANDED (`fb19284c5`)
- cbf1's end2 term does NOT apply: `BattleScript_MoveUsedIsConfusedNoMore` is `printstring; waitmessage B_WAIT_TIME_LONG; return`. The relevant rule is trn176's: `STRINGID_PKMNHEALEDCONFUSION` joins `ACTION_TRANSITION_NEXT_PRINTS` (s8108 d3 head ROM 158 / engine 149; Sandstorm SE 219 -11 -> -1).
- `TWO_TURN_AFTER_CONFUSION_PRINT_ROWS` 57 -> 68: the 57 (mmc1 fit, s8108 d12 Dig second turn) had absorbed the missing head transition; ROM re-probe of d12 keeps the used glyph row 285.
- T2 ON mass 3,234 -> 3,208 (exact 4,386, 0 missing / 0 extra, only s8108 moved), OFF 394 -> 383 (exact 945, 0 missing / 0 extra). Census 0..199 eventsDigest identical both scenes; 43 inserted `move-animation` action-transition pauses in 29 battles, both scenes (no other type-sequence change).
- Labs: no battle lab reaches a confusion-ended head followed by a status move (confusion length is RNG); the 10 existing confusion labs are unchanged (hpf4m-confuse-* are desynced from the ROM, mass 62,969 / 36,454 ON, 1,422 / 492 OFF, before and after). T2-pinned only (tests/hih1ConfusionEndedHead.test.ts). Re-pinned after reading Received: tests/randomRoundSoak.test.ts seed 0 (40590 / turn 24 -> 39428 / turn 22, same battle 2 / depth 1 / roundLost) and seed 1 (59054 / battle 3 / depth 2 / turn 19 -> 73671 / battle 4 / depth 3 / turn 18): exploring-policy trajectories move with the presentation clock, as at fsw235; no ROM frame.

### 3. Berry-cure icon before the next action's used print (Rain Dance after a paralysis cure) -- LANDED (`b9921b8b1`, Scene ON only)
- `BattleScript_BerryCureChosenStatusRet+0x11` (ROM row 666) returns through MoveEnd (+0x6, 668) into `BattleScript_EffectRainDance+0x2` (exec 675) with no MoveEnd receipt, so `actionTransitionPauseFrames` had nothing to count from: the icon now holds 1 + 1 + ACTION_TRANSITION_ROWS + u (u = 2) = 10 (the shb1 Shell Bell shape; `berryCureNextUsedPrintIconTiming`, skipping the `removeitem` event).
- Lab `hih1-cheri-{on,off}` (foe Thunder Wave Lv50, player Cheri + Rain Dance Lv40): ON mass 28 -> 10 (exact 6 -> 8; Rain Dance SE 127 +0), OFF 0 / 0 (no sound rows). T2 ON mass 3,208 -> 3,190 (exact 4,388 / offset 1,489, 0 missing / 0 extra; only s8612 moved, 107 -> 89), OFF unchanged 383. Census 0..199: eventsDigest identical both scenes, ON 16 battles with changed command timing, OFF byte-identical.

### 4. Totals and what is left
- T2 ON 3,379 -> 3,190 (-189), exact 4,376 -> 4,388; OFF 394 -> 383. 0 missing / 0 extra in both.
- Left: the low-HP SE 90 predecessor term (s1415 d47 / s310 d2, -3); s1415 d21 Curse-print drift; the `BerryCureParRet+0x7` item SEs stay +2 in `hih1-cheri-on` (also before); Scene OFF has no ROM measurement of the berry-cure icon rows.

## upr1 — Uproar (253) animation-end rows and the hp tail before its message (landed)

Base `065c0bb19`, Scene OFF oracle (:8014); ROM labs in both scenes. Evidence (git-ignored): `.integration/evidence/upr1/` (`t2-base/`, `t2-after/`, `lab-*`, `census/`).

**(a) Not an animation-length constant: the lead-body class.** chs1 read SE 241 -3 x3 / SE 13 -2 / "hp bar starting early" as a missing animation end. The animation script is fine (`liveMoveAnimation.ts` case 253 = 73 rows; `Move_UPROAR` = 3 x SE_M_UPROAR, delay 16, `waitforvisualfinish`). The engine presented move 253 as a *leadless* body: the kernel's script lead in front of the animation (`BattleScript_EffectUproar` -> `UproarHit` -> `HitFromCritCalc` -> `HitFromAtkAnimation`, 8 instruction-counter rows) was not presented, so the three SEs, SE 13 and the hit / hp start all sat 8 rows early relative to the ROM's A rise, against a hit tail that was 6 rows after the hit command. Rule: `LSE4_SHAPE_A_MOVE_IDS` gains 253 (`BODY_LEAD_RULE` "shape-a": `bodyLeadFrames` = the kernel lead 8 in front, hit tail `6 - pre - post`), the same class Revenge 279 / Absorb 71 / Magnitude 222 use. No `moveAnimSounds.ts` / animation-script change (so `battleSoundTable.ts --check` / fam1* are not touched).

**(b) hp tail 7 before `BattleScript_MoveEffectUproar+0x3`.** `HpLeadRows.uproarSecondary` (the next kernel event is the `BattleScript_MoveEffectUproar` print) gives the hp command `{minimumFrames: 0, tailFrames: 7}` (`UPROAR_SECONDARY_TAIL_FRAMES`), the same shape as chs1's confusion / wrap secondary tails (chs1 estimated 8; 7 is the value that makes the first glyph exact in all three labs). A crit message between the bar and the print keeps its own tail (no change).

**Labs** (`tools/battle-lab/upr1-uproar-{rattata,exploud,foe}-on.json`, new, independent of chs1's: other species, foe attacker, continuation turns; run `--scene both`; ENGINE_RNG_SEED=7 makes the engine's damage equal the ROM's 29 / 26 / 42, so the turn-1 rows are comparable). labCompare SE mass before (default seed) -> after (seed 7), ON: chs1-uproar 101 -> 10, rattata 282 -> 42, exploud 471 -> 36, foe 86 -> 0; OFF: chs1 15 -> 10, rattata 16 -> 16, exploud 28 -> 8, foe 6 -> 0. Turn 1 is exact in all three (SE 241 x3, SE 13, hit, "caused an UPROAR!" first glyph +0, both scenes). What is left is not Uproar's: the continuation turn's "is making an UPROAR!" first glyph is +3 / +4 (the turn-boundary term carried from turn 1's end; the in-body rows of that turn are consistent), and the exploud lab's later turns diverge from the ROM with RNG (engine ends at 18 SE rows, ROM 32: a different battle, not a timing term).

**T2** (`tools/audio/rescoreAll.sh`, 600000 ms timeouts, `soundScoreboard.py`): ON mass 3,097 -> 3,060 (-37), exact 4,432 -> 4,433; OFF mass 377 -> 363 (-14), exact 949 -> 949; 0 missing / 0 extra in both scenes. The chs1 expectation was about -50 / -19: s3738 d62 is a faint chain (classes 9 + 1 + 7), its faint / fall rows (steps -8, -3, +9) have no rule here and were not re-measured per row; the T2 gain is the Uproar hit-and-message rows.

**Census** 0..199, both scenes (`065c0bb19` vs `fcb8c1dae`, `lsd194Census.sh` + `rst197CensusDelta.py --digest`): ON and OFF eventsDigest + error identical 200/200, 0 commands changed (no census battle uses Uproar; the change is presentation only, no kernel event moved). tree/ copies deleted.

**Tests.** New `tests/upr1UproarTiming.test.ts` (pins `bodyLeadFrames` 8 on the 253 body; the hp before the "caused an UPROAR!" message `{0, 7}` in both scenes; ROM rows: labs upr1-uproar-*, chs1-uproar-on, T2 s3738 d62). `tests/helpers/iu120Rows.ts`: `[253, shapeA(253)]` and `SHAPE_A_LEADS` 253 -> 8; re-pin read from Received of `tests/animation/livePrep8MoveAdapters.test.ts` ("completes ordinary UPROAR": 84 expected rows with the default shape-A lead 5, 87 received = 73 + lead 8 + tail 6, the lead the kernel reports and the labs' hit row 136 matches). Green: the 221 test files importing `battleResolutionPresentation` / `iu120Rows` plus `randomRoundSoak*`, `lbrd`, `iu120RowsMirror` (run in 45-file chunks, 2 workers); no other test pins move 253 timing (grep of tests/ for 253 / Uproar: only fixtures and the animation checkpoints, unchanged). `npm run typecheck`, `npm run test:gate` (361 files / 2,851 tests) and `npm run build` green. The supervisor's full `npm test` was not run here (per the step rules).

**Left.** (1) The turn-boundary +3 / +4 on the continuation turn's first glyph (needs a second continuation-turn window with a ROM-equal RNG; the exploud lab's later turns need the engine's RNG to follow the ROM past turn 1). (2) s3738 d62's faint chain rows (steps -8 / -3 / +9). Neither is an Uproar rule.

## t2k13 — re-rank of the S11 sound-timing mass at master `e3063e499`, ranked "Next" list (measurement only; no src/ or tests/ change)

Base: `e3063e499` (HEAD `1725de377` only adds spd3's test change; `git diff e3063e499 -- src` is empty). Landed since t2k12: lnd1, fpl2, rcl1, cbf1, nve1, chs1, hih1, upr1, eqh1. Tools: `tools/integration/t2k11/{detail,permove,repeats}.py` + `tools/integration/t2k12/bigwin.py` on `tools/integration/t2k10/classes.py` and `tools/integration/t2k4/` (`cmd.sh`, `attr.py`, `probe.sh`); new `tools/integration/t2k13/labpass.sh`. Evidence (git-ignored): `.integration/evidence/t2k13/` (`t2/` rescore, `c/` cmdtrace, `attr-{on,off}.json`, `classes.txt`, `detail-*`, `permove-*`, `repeats-*`, `bigwin.txt`, `p/on/{8108-d44,2-d2,2230-d5,830-d10}.cmp.txt`, `lab2/` lab pass).

### 1. T2 on this tree (`rescoreAll.sh`, split by scene, ~3 min each)

| Scene | mass | exact rows | missing / extra |
|---|---:|---:|---:|
| ON | 2,787 | 4,478 | 0 / 0 |
| OFF | 354 | 950 | 0 / 0 |

Equals the supervisor's figures. Since t2k12 (3,437 / 419): ON -650, OFF -65.

### 2. Class table (`classes.py`; "clean" = window starts from a zero previous offset; "<=2" = mass in windows with |step| <= 2, D4 / VBlank phase, **not rules**)

| # | class | ON mass / win (clean) | OFF mass / win (clean) | <=2 share ON / OFF |
|---|---|---:|---:|---|
| 1 | 07a move body first row | 1,167 / 187 (920) | 0 | 685 (59%) / – |
| 2 | 03 hit SE 12 / 13 / 14 | 321 / 119 (166) | 169 / 59 (153) | 283 (88%) / 76 (45%) |
| 3 | 02 held-item / berry chain | 410 / 48 (155) | 0 | 325 (79%) / – |
| 4 | 05 end-of-turn tick / status animation | 312 / 33 (219) | 0 | 92 (29%) / – |
| 5 | 01b send-in / recall / party summary | 99 / 35 (86) | 100 / 27 (70) | 74 (75%) / 63 (63%) |
| 6 | 04 Focus Punch setup / item rows | 181 / 19 (83) | 0 | 29 (16%) / – |
| 7 | 07b status-application body | 102 / 27 (84) | 0 | 93 (91%) / – |
| 8 | 06 two-turn charge / second turn | 83 / 16 (37) | 0 | 67 (81%) / – |
| 9 | 08 stat SE 239 / 245 | 49 / 18 (33) | 41 / 23 (41) | 40 (82%) / 24 (59%) |
| 10 | 01a faint chain | 46 / 6 (28) | 38 / 8 (14) | 4 (9%) / 16 (42%) |
| 11 | 09 SE 90 / hp, 10 bgm | 17 / 16 (13) | 6 / 4 (6) | 17 / 3 |
| | **total** | **2,787 (1,824 clean)** | **354 (284 clean)** | **1,709 (61%) / 182 (51%)** |

Since t2k12: class 1 1,440 -> 1,167, class 2 615 -> 410 (hih1), class 3 342 -> 312, class 6 (two-turn) 177 -> 83 (nve1 / lnd1), class 9/10 faint + stat down to 46 / 49 ON. Class 03 OFF 186 -> 169. More than half of what is left is D4-sized (61% ON / 51% OFF).

### 3. Class 1 per move (`permove.py`; ON 1,167 / 187 windows; label = the move whose body starts the window, so "BITE" / "SURF" rows can really be the item chain behind them)

| move | mass / win | clean-step mode | note |
|---|---:|---|---|
| ICE_BEAM | 108 / 6 | +2 x2 of 6, s6079 d0 -4 (56) | t2k10 recipe 2, measured negative |
| FOCUS_PUNCH (class 4) | 102 / 10 | +2 / +3 / +5 | fpi1 / pe1 negative, excluded |
| DOUBLE_EDGE | 88 / 14 | +1 x10 of 11 | D4; s5063 loop (9 windows) |
| YAWN | 68 / 8 | -1 x2 of 3 | s2230 d1 -7 (40) after a Bounce; s310 d2 -4 |
| DOUBLE_TEAM | 60 / 3 | -1 x2 of 3 | s1415 d47 -3 (30), Focus Punch forced turn |
| SURF | 56 / 7 | -2 x2 of 6 | s1914 d2 +3 (27), s319 d4 +4 (20): the item chain, **Next 2** |
| THUNDERBOLT | 54 / 5 | +1 x2 of 3 | s1914 d4 +7 / -4 |
| DIG (class 6) | 51 / 5 | -2 x2 | nve1's -2 landed, residual is carried |
| ANCIENT_POWER | 45 / 12 | +1 x3 of 9 | s2230 d5 -6 (16) |
| BLIZZARD | 40 / 2 | +2 | s97 d10 +6 behind a Solar Beam hit |
| STRUGGLE / GIGA_DRAIN / CONFUSION / BITE / FIRE_BLAST | 34 / 30 / 29 / 28 / 27 | single windows | GIGA_DRAIN s830 d10 -6 is the asleep head (**Next 3**); BITE s2 d2 +4 is the item chain (**Next 2**); CONFUSION s8108 d44 -13 is **Next 1** (was 101 before chs1) |

Gone since t2k12: CHARM 44 (cbf1), AGILITY 66 (nve1), SANDSTORM / RAIN_DANCE -11 (hih1). Everything below 25 is one window each.

### 4. Next (ranked; at most 6; every |step| below is > 2; expected delta = mass of the named windows plus their carried tail, estimated, not a scratch edit)

Excluded (tonight's measured negatives, no new evidence found): the Focus Punch after-setup lab-vs-T2 pre-pass clock (fpi1 / pe1: s1415 d40 / d42 / d45 body +3 / +5, and the forced-turn item windows s1415 d47 / s310 d2 `gen:152` -3 behind an SE 90 hit, which sit inside it), super-effective +2 (sef1), OFF hit-SE D4 (sef1), Yawn-after-Curse (fpl2: s1415 d21 -7), the Ice Beam -4 (t2k10 recipe 2).

1. **Move body after a Triple Kick end print is 13 rows early** (class 1 + carried class 2 / 3, ON; scene-free untested for OFF: no OFF window). **LANDED by t13a (`6c6c53906`)**.
   - Windows: s8108 d44 (97: `body:CONFUSION` -13 / 2 rows 26, then the hit SE 14 and the `gen:152` chain carry -13 / -12). It was t2k12 Next 1's second window; chs1's hp tail fixed d8 only.
   - ROM rows (probe `p/on/8108-d44.cmp.txt`, **confirmed**): `BattleScript_TripleKickEnd+0x0` 392, `BattleScript_EffectConfuseHit+0x0` 400, `HitFromAtkString+0x1` ex1 406, SE 184 (SE_M_SUPERSONIC) **508**, SE 14 585, `BerryStatRaiseEnd2` SE 152 799 / 831 / 863, SE 228 895. Engine: the Triple Kick end message command 394, the Confusion `move-animation` (bodyLead 5) at 417, SE 184 **495**, SE 14 572, SE 152 787 / 819 / 851, SE 228 883. The Triple Kick strikes themselves (SE 123 / 13) and its hp rows are exact. The engine's body SE is 78 after its command and the ROM's 102 after the script's ex1, so the engine assumes its command sits 24 rows after ex1 and here it is 11: the lead from the Triple Kick `TripleKickPrintStrings` / `TripleKickEnd` message (min 0) to the next action's body is 13 short.
   - Suspected site: the multi-hit end print -> next action transition (`bodyLead` 5 after a message-only predecessor, `battleResolutionPresentation.ts`; msc1 / mhm1 shape-A multi-hit tail).
   - Lab: none (mhm1 labs end at the multi-hit; none follows it with another action). Expected ON about -90 to -97 (one seed, one window; the generic form needs a Triple Kick -> status / damage lab pair before landing).
2. **Held-item heal first SE after a not-very-effective result print is +3 / +4 late** (class 2, ON). **LANDED by t13a (`0c1e618c3`)**.
   - Windows: s2 d2 (28: labelled `body:BITE` +4 / 7 rows), s1914 d2 (27: `body:SURF` +3 / 9 rows), s319 d4 (20: `body:SURF` +4 / 5 rows), all `prevc=ctl-hit:12@move-animation` (SE 12 = not very effective) with `ecmd=general-animation`. Total 75.
   - ROM rows (probe `p/on/2-d2.cmp.txt`, **confirmed on s2 d2 only**): hit SE 12 83, hp 119, `HitFromAtkAnimation+0xf` message 135 -> 160, `BattleScript_MoveEnd+0x0` 226, `ItemHealHP_Ret+0x0` 230, `+0x7` ex1 231, SE 152 (SE_M_TAKE_DOWN) **239**, 271, 303, SE 228 335, SE 102 407. Engine: `general-animation` HELD_ITEM_EFFECT (min 223) at 226 = the MoveEnd row, SE 152 **243** (+4, +4, +4, +4, +4): SE = exec + 8 in the ROM, command + 17 in the engine. The Bite body itself (SE 161 50, SE 12 83) is exact, so the +4 is the item command's lead after this predecessor, not the body.
   - Suspected site: `HELD_ITEM_EFFECT_CONTINUE_LEAD_FRAMES` / `HELD_ITEM_EFFECT_COMMAND_FRAMES` (214) path in `battleResolutionPresentation.ts` after a result-print predecessor (hih1 landed the status-icon and end2-print predecessors, not this one); the ROM's `MoveEnd` -> `ItemHealHP_Ret+0x7` is 5 rows, then the SE at +8.
   - Lab: none found for Leftovers after a not-very-effective hit (hih1 labs: chesto / leech / cheri). Expected ON about -70 (the three windows; s1914 d2 and s319 d4 are not probed, check their previous command first).
3. **ON asleep head: the SLP animation / SE 197 is up to 6 rows early** (classes 1 + 4, ON; the open question in ohr2 "an ON asleep-head probe"). **Measured by t13a: no lab agrees, not landed (see "t13a").**
   - Windows: s830 d10 (30: `body:GIGA_DRAIN` -6 / 5 rows), s6 d2 (SE 197 -6), s1415 d15 -3 (30), d18 -3 (12), d11 -4 (24, after a Rest), s6 d1 -3, s830 d9 -3, s2230 d4 -3, s8612 d23 -3. Head SE 197 in the 94 T2 ON SE 197 rows sits at rel 99..105 in the ROM and rel 99 / 100 in the engine, so the steps run 0 / -1 / -2 / -3 / -6.
   - ROM rows (probe `p/on/830-d10.cmp.txt`, **confirmed**): `EffectAbsorb+0x0` 6, `MoveUsedIsAsleep+0x3` ex1 **8** (print), `MoveUsedIsAsleep+0x8` ex1 **99** (SLP animation), SE 197 (SE_M_SNORE) **102**, ex0 196. Engine: `status` 0 / message at **1**, `status-animation` SLP (min 97) at **93**, SE 197 **96**, next command 190: the print starts 7 rows early, the print -> animation distance is the ROM's (92 vs 91), the animation -> SE 3 is the ROM's.
   - Suspected site: the asleep head start (`PRE_MOVE_STATUS_ANIMATION_LEAD_ROWS` 3, sta3, kept at 3 for the asleep head by chp1; ohr2 fixed the Scene OFF side to ROM row 6 + u only). The 0 .. -6 spread says the ROM head lands 99 .. 105 depending on the segment's phase, so only the -6 pair (s830 d10, s6 d2) is a candidate rule; the -3 windows are phase (|step| 3 is on the edge of D4 size).
   - Lab: none (sleep length is random; `attack-canceler-asleep-off` is OFF only). Expected ON about -45 for the -6 pair and the chains after it; -100 if the -3 windows fit the same fix (probably not).
4. **s8108 weather SE 219 -8 x4** (class 4, ON: 51 mass over 7 windows, 32 clean). **LANDED by t13b** (see the t13b section at the end).
   - Windows: s8108 d6, d14, d19, d22 `gen:219` -8 / 5 rows, `prevc` a move body (`repeats.py`: one seed, 4 windows, the same step).
   - ROM rows: **not probed in this run**. Suspected: the Sandstorm / hail damage tick animation start after a move body (`statusAnimationScriptAge` / tick table, `moveAnimSounds.ts` ~255); the earlier s8108 d3 Sandstorm was a -11 head (hih1).
   - Lab: etp1 / etp3 weather labs exist (`etp1-sandstorm*`, `etp3-sandls3`, mass 0 in the t2k11 pins), so a rule that breaks them is wrong. Expected ON about -50.
5. **s6079 d6 `gen:189` -7 / 3 rows** (**LANDED by t13c**) (class 4, ON 36 / OFF 2): the end-of-turn tick behind a hit SE 13; eqh1 moved the seed's other rows and left this one. ROM rows: not probed (fpi1 found the Frustration -3 in this decision was an Earthquake print gap and landed nothing). Lab: none. Expected ON about -21.
6. **s2230 cluster d1 / d3 / d4 / d5 / d20 / d21** (190 ON): Yawn after a Bounce -7 (40), Ancient Power -6 (16) / `gen:152` -3 behind it (35), d20 50 and d21 30 with no >= 3 window of their own (pure carry). lnd1 landed the wake-up charger term, what remains is carried drift from d1. ROM rows: probe `p/on/2230-d5.cmp.txt` covers only the Bounce second-turn part (SE 193 exact; the held-item chain behind the missed Bounce -1); the Ancient Power window is past the span (needs `-40:1800`). Lab: none (`chg2-bounce-*` are RNG-desynced, section 6). Expected ON about -60 if d1's -7 is fixed and the rest follows; may not collapse.

Not ranked: s6079 d0 Ice Beam -4 (56 + OFF 12, negative), s1914 d4 Thunderbolt +7 / -4 (34), s97 d10 Blizzard +6 (41), s3738 d30 `gen:140` -10 (20), s2741 d9 `gen:242` (22, carried), s2 d6 / d12 party summary -4 (12 each, snr1 negative; LANDED by frc1), s7682 d107 OFF -13 (22, one seed), s6568 d104 -16 OFF (harness pulse).

### 5. Not rules and not chased (D4 / VBlank-phase sized, |step| <= 2)

1,709 ON / 182 OFF (section 2). Largest: `gen:152` +1 x16 of 29 clean (item first SE, 110), class 03 `ctl-hit:13@move-animation` +1 x13 (115) and `ctl-hit:13@hit-animation` -1 x13 (73), DOUBLE_EDGE +1 x10 (59), Confuse Ray +1 x3 (24), party summary -1 / -2 (OFF 40, ON 75), cry@faint +1. One-seed loops (`repeats.py`): s5063 Double-Edge / Amnesia / Curse / Struggle (segment start, 9 windows each), s1415 Cross Chop x8, s3738 Metal Claw x6, s7682 hit SE x8 OFF.

### 6. What the T2 corpus cannot see (lab-only residuals)

Cheap pass: `tools/integration/t2k13/labpass.sh` (engine-only `labCompare.sh --reuse-rom` over the labs that already have a ROM capture in the ptc2 / cbf1 / etp1 / sep1 / fcl1 / nve1 / dgt1 / hsw1 evidence dirs: 273 labs, the first 140 alphabetically, `aud*` .. `etp3-*`, finished in the 8-minute cap; the rest was not run, and the full 2,895-lab set is not cheap). Per-lab SE mass, ON unless noted:

| mass | lab | cause | status |
|---:|---|---|---|
| 5,114 / 1,455 / 314 | `chg2-bounce-player-on`, `bcm1-bounce-leftovers-plr-on`, `chg2-bounce-opponent-on` | Bounce accuracy / paralysis roll differs from the ROM (missing 5 / extra 2): RNG artifact | dgt1 section: no rule needed |
| 2 x 1,002 | `etk1-leech-hold-on`, `etk1-leech-spam-on` | **Growl stat-down SE 245 is -27** (`BattleScript_StatDownPrintString`, `stats-change` @1321 vs ROM 1353), carried as -29 onto the Leech Seed drain and the faint; 27 rows exact before it | sdb1: Growl is a cry-wait body, lab-only, not landed. T2 never matches a Growl row. **The largest real lab family** (about 2,000 with the duplicate) |
| 2,360 / 910 | `etp3-morningsunls2-on`, `etp3-slackoffls2-on` | **no engine body adapter for Morning Sun (mv234) / Slack Off (mv303)**: 5 / 2 SE missing and the Leech Seed drain after them -91 | Factory sets do not carry the moves; add only if a Factory set needs them |
| 336 / 20 | `chg2-skyattack-player-on` / `-opponent-on` | Sky Attack charge turn | dgt1 / mmc1 lab-start charge glyph; no T2 segment |
| 284 / 136 | `eqk1-mag-p-on` / `-f-on` | Magnitude (random power) | eqk1 section |
| 114 x 2 | `bht1-status-pfirst-on` / `-ofirst-on` | `DAMAGE ... DIFFERS hit 1` (ROM -42 / ENG -45): not timing evidence | damage roll |
| 87, 79, 64, 48, 41 | `chg3-solarbeam-tackle-player-on`, `cbf1-sg-on`, `aud262-magnitude-*`, `cbf1-ctl-on` | chg3 solar-beam-then-hit; cbf1-sg is the Safeguard lab (2 missing); Magnitude; cbf1-ctl (1 missing) | each owned by its landed section |
| <= 50 | 20 labs (`etp3-reflect / lightscreen / recover ls*`, `chg2-razorwind`, `ekd1`, `aud242j`, `chg4-dig-lightscreen-off`, ...) | 4 .. 50 each | the standing -1 / -2 lab offsets |

Everything else in the 140 (all `aud*`, most `bht1-*`, `cbf1-*` bar two, `chg1-*`, `chg3-*`, `dgt1-*`, `ekd1-*`, `etp1-*`) is at or near mass 0. So T2 sees nearly nothing of the Growl family; if a Factory set can lead with a stat-down move, a Growl body fix (sdb1 has the rows) is the one lab-only item worth scheduling, with a Growl lab as its own check.

### 7. Tools / check

- `tools/integration/t2k13/labpass.sh OUTDIR [N]`: the lab pass above (engine only, ROM captures reused).
- Reused as in t2k12 (`bigwin.py` run from `tools/integration/t2k12/`, `T2K4_DIR=.integration/evidence/t2k13`).
- Scratch edits: none. `git diff e3063e499 -- src tests` is empty apart from spd3's own `tests/spd2RentalSwapSpindaSpots.test.ts` and `tests/fixtures/spd2-spinda-traces.json` change (base HEAD `1725de377`, not mine).

## t13a — t2k13 Next 1 / 2 landed, Next 3 measured negative (S11 sound timing, ISSUES #219)

Base `d8903b2e3`; commits `6c6c53906` (Triple Kick end) and `0c1e618c3` (ON item heal after a hit-effectiveness print). No battle-rule / damage / RNG / event-order change.

| step | labs (exact / mass) | T2 ON mass | T2 OFF mass |
|---|---|---|---|
| base | | 2,787 | 354 |
| 1 Triple Kick end print | `mhs1-triplekick-pfirst-on` print -> print 91 vs 78 (offset 33 -> 6) | 2,702 | 354 |
| 2 ON item heal after a NVE print | `t13a-sbell-nve-on` 11 / 44 -> 22 / 0; `t13a-sbell-neutral-on` 21 / 0 unchanged | 2,628 | 354 |

T2: 0 missing / 0 extra both scenes. Census 0..199 both scenes: eventsDigest + errors identical 200/200 (ON: 13 battles carry changed commands = the two rules; OFF: 0 changed). `typecheck`, `test:gate` (361 files / 2,851 tests), `build`, `randomRoundSoak*` (9 files) + `lbrd` (135 tests) green; no pin changed.

### 1. Triple Kick end print (LANDED)
`BattleScript_TripleKickEnd` skips the `MoveEnd` sprite-visibility receipts, so `actionTransitionPauseFrames` (trn176 / trn178: next used-print first glyph = E + 1 + d + n + 6 + u) never applied. `tripleKickEndMessageTiming` adds the source-named 9 + u rows to the "Hit N time(s)!" wait (ROM print -> next used print 91 vs 78). Scene OFF: the ROM OFF print -> print is also 91 and the rule adds the same +13, but the OFF lab run is desynced in the engine before and after (a pre-existing OFF hit-loop shape issue), so there is no clean OFF engine evidence; T2 OFF is unchanged (no OFF window).

### 2. ON item heal after a hit-effectiveness print (LANDED)
After a `BattleScript_HitFromAtkAnimation` result print the ROM's item chain (SE 152 x3, 228, 102, the item print) runs 4 rows earlier than the hp-preceded continue lead 9 (ROM SE 152 = `MoveEnd` row + 13, engine + 17; the neutral hit, hp-preceded, is exact). `HELD_ITEM_AFTER_MESSAGE_LEAD_DELTA_ON` = 4 (the Scene ON analogue of ihm1's OFF delta 5) applies to the continue lead only. Labs `t13a-sbell-nve-on` (Slash [adapted body] -> Golem NVE -> Shell Bell, seed 11 via `--match-damage`) and `t13a-sbell-neutral-on` (Slash -> Machamp, control). Tackle is not a usable lab move (no live body adapter). Existing item labs (hie1 x4, hie2, fnt2, etp1, bcm1, hic1, kse1, ycl2, fpl2, fpr1, ON) are identical before and after. Leftovers / Sitrus are not hit-preceded in these windows (Sitrus after a NVE hit was not labbed). The MoveMissed / ButItFailed restart-lead predecessors are not extended in ON (no ON evidence).

### 3. ON asleep head (measured negative, not landed)
Existing ON sleep labs put the asleep head exactly where the engine does or +2: `gsp3-sleeppowder-foe-on` SE 197 0 / +2 / +2 (print -2), `gsp3-sleeppowder-player-on` / `b4m-sleeppowder-player-on` 0 (print -2). No lab shows the -6 of s830 d10 / s6 d2; the ROM's head lands 99..105 after the head start, so the -6 pair is segment phase after a charge-turn `MoveEnd` (s830 d10: Solar Beam charge turn -> asleep), not a head constant. `PRE_MOVE_STATUS_ANIMATION_LEAD_ROWS` stays 3.

### Tools
Labs: `tools/battle-lab/t13a-sbell-{nve,neutral}-on.json`; pin: `tests/hie1HeldItemEffect.test.ts` constant. Evidence under `.integration/evidence/t13a/` (git-ignored).

## hpf3 (2026-11-25, side lane, Scene ON + OFF): the tick-bar family re-measured after hpf5; the Curse / Nightmare tick SE age LANDED

Recipe sections LANDED by hpf3: none of the t2k10 / t2k11 / t2k12 recipes; the hpf4m tick / weather / wrap / Substitute proposals were already LANDED by hpf5 (hpf3 re-verified them on the labs: every tick lab is SE-exact in both scenes). hpf3's own landing is the class-05 row "Curse / Nightmare end-of-turn status animation": `statusAnimationScriptAge` returns 0 for `BattleScript_CurseTurnDmg` / `BattleScript_NightmareTurnDmg` (same shape as `DoStatusTurnDmg`), commit `134eab537`, pin `tests/hpf3CurseTickSe.test.ts`.

- **Labs before -> after** (`labCompare.sh --match-damage`, ROM captures reused): `etp1-curse-on` mass 30 -> 18 (unmatched seed 193 -> 18), extra SE 1 -> 0; the other 31 lab lines (etp1 toxic / willowisp / hail / sandstorm / leechseed / ingrain / perish / wrap / firespin / whirlpool, etp3, gsp3, fkt1, and the Scene OFF curse / wrap / firespin / whirlpool / perish) are unchanged.
- **T2** (`rescoreAll.sh` + `soundScoreboard.py`): ON 2,787 / 4,478 and OFF 354 / 950, 0 missing / 0 extra, identical before and after (the seeds hold no Curse / Nightmare tick).
- **Census 0..199** (both scenes, `e008d3f4f` vs `134eab537`): eventsDigest identical 200 / 200; Scene ON sound rows change in 5 battles, Scene OFF none.
- **Left** (class 05, ON 312 mass / 33 windows): sandstorm after Dig (s8108, 4 x -8), hail s2741, Sleep s1415, SE 140 s3738, the Curse tick print hold (about 2 rows; a lead entry made the lab worse, reverted), Fire Spin / Wrap / Whirlpool hit SE -> bar gap (animation lane; **LANDED by wfb1**, below). Details: `docs/hpd1-hp-hold.md` "hpf3-ticks".

## t13b (2026-11-25, ts lane, Scene ON; ROM labs in both scenes): t2k13 Next 4 (the s8108 weather SE 219 -8 x4) LANDED; Next 5 / 6 / 7 measured, not landed

Recipe sections LANDED by t13b: t2k13 Next 4 (marked above).

**Next 4 (landed).** The -8 is the FOE's dug-hole print. The player's first charging turn after another modelled action already had `CHARGE_TURN_PLAYER_AFTER_ACTION_LEAD_ROWS` (8, dgt1); the foe's did not, so its charge print, the end-turn weather print behind it, SE 219 and the weather-damage SE 13 were all 8 rows early (s8108 d6 / d14 / d19 / d22). Fix (Scene ON only, `playerChargePrintAfterModelledAction(..., attacker = 1)` takes the same lead; the 3-row hold stays player-only, `battleResolutionPresentation.ts`). ROM lab `t13b-dig-foe-sand-on` (player Sandstorm, foe Dig, seed 1): charge print 546, weather print 646, SE 219 734, SE 13 1006, all exact after.
- **Labs before -> after** (`labCompare.sh --reuse-rom`, about 70 chg / bdt1 / ttb1 / dgt1 / mmc1 labs plus the new ones): `t13b-dig-foe-sand-on` sound mass 16 -> 0 and prints mass 24 -> 0; `ttb1-kc-dig-slowfoe-on` prints 7 -> 1, `ttb1-kc-fly-slowfoe-on` 170 -> 162; no lab got worse.
- **T2** (`rescoreAll.sh` into `.integration/evidence/t13b/t2-{base,x1}`): ON mass 2,628 -> **2,596** (exact 4,490 -> 4,494; only s8108 moves: 161 -> 129, exact 361 -> 365), OFF unchanged (354, exact 950; the rule is Scene ON only), 0 missing / 0 extra in both.
- **Census 0..199**: eventsDigest identical 200 / 200 in both scenes (ON: 7 battles change presentation commands only; OFF: byte-identical).
- **Tests**: `tests/t13bFoeChargeWeather.test.ts` (new; SE 219 62 / 734, SE 13 1006), tests/chg4 / dgt1 / ttb1 / lnd1 / lbrd and randomRoundSoak* green, no pin changed.
- **Residual (measured, not fixed).** The player-Dig mirror lab `t13b-dig-player-sand-on` has the weather print / SE 219 / SE 13 at +3: the player's hold-3 rule (dgt1) was measured for the next used print, not an end-turn print; the next turn's print is -3 (two-turn-lock menu skip), so removing the hold would make that print -6. Left as is.

**Next 5 (s6079 d6 `gen:189` -7): measured, not a Future Sight / end-turn term. LANDED by t13c (Frustration / Return in the shape-A class).** ROM rows (`t13b/p/on/6079-d6.cmp.txt`): the whole Future Sight tail (SE 189, SE 184 x2, SE 13 at -6) is carried from the foe Frustration's hit: its move-animation command ends 4 rows before the ROM's animation end (696 / 700) and the hit-animation command that follows starts 7 before the ROM's `HitFromAtkAnimation+0x5` ex1 (703); the effectiveness SE 13 is exact (a +6 offset inside the command), the hp bar starts 731 against the ROM's `datahpupdate` 738 (drain length 99 / 98 is right) and everything after is -7. The Scene ON player Frustration lab `aud242m-frustration-player-on` shows the same 6 early hp start; its faint chain is exact only because the faint command's lead (73) absorbs it, so a non-KO Frustration hit is where it shows. A fix changes Frustration's animation length, the SE 13 offset and the faint lead together; it needs a non-KO foe Frustration lab (not built).

**Next 6 (s2230 cluster; the d5 Bounce strike part LANDED by t13c, d1 Yawn after a Bounce -7 not analysed) and Next 7 (Earthquake crit message in the hit-all loop): not landed, time box.** Next 6 was not probed past the t2k13 reading (d1 Yawn after a Bounce -7, d5 Ancient Power -6 with `gen:152` -3 behind it; the Ancient Power window needs `-40:1800`; the chg2-bounce labs are RNG-desynced). Next 7: one lab capture was built (Dugtrio with Scope Lens, four Earthquakes, against a level-100 Blissey with four Splashes, seed 1, Scene ON; the engine has no Splash body adapter, which shifts every later row by -92 .. -129, so the table is not timing evidence): three ROM Earthquake hits, no crit. A crit needs a long capture (one turn is about 1,160 rows) or a seed search; no lab was kept.

### Tools
Labs: `tools/battle-lab/t13b-dig-{foe,player}-sand-{on,off}.json`; pin: `tests/t13bFoeChargeWeather.test.ts`. Evidence under `.integration/evidence/t13b/` (git-ignored).

## t13c (2026-11-25, ts lane, Scene OFF main profile; ROM labs in both scenes): Frustration (218), Return (216) and Bounce (340) join the shape-A move-body class; t13b Next 5 and the s2230 d5 Bounce strike LANDED

Presentation / sound timing only; the census eventsDigest is identical. The one rule in all three commits is `HSW1_SHAPE_A_MOVE_IDS` in `src/engine/battleResolutionPresentation.ts` (mirrored by `SHAPE_A_RULE_IDS` in `tests/helpers/iu120Rows.ts`): the move's hit-animation command starts on the ROM's animation end + 4, so the hit SE (+3) and the hp bar start (A1 + 39, six rows earlier than the old start) sit on the ROM rows, and the faint chain behind them stops being absorbed by the faint lead.

### 1. Frustration (218) -- LANDED (`016a81edc`; t13b Next 5, s6079 d6 `gen:189` -7)
The foe Frustration chain in s6079 d6 has exactly the shape-A signature (hit SE +1 / hp start -6 / window = ROM `gAnimScriptActive` length + 6). `aud242m-frustration-player-on` carries the same 6-row hp start; its faint SE 16 was right only through the faint lead (now SE 13 296 / SE 16 456 on the ROM rows). T2 ON mass 2,596 -> 2,570 (s6079 120 -> 102), OFF unchanged. Pin: `tests/t13cFrustrationHit.test.ts` (Frustration is shape A; SE 13 / 16 frames). Named re-pin: `tests/animation/liveReturnAdapter.test.ts` body-length pin `[229 + iu120Extra(218)]` -> `[iu120Ages(218, 229).length]` (240 rows: lead 5 + hit tail 1 on the shape-A ROM row).

### 2. Return (216) -- LANDED, weak branch only (`1ae32825a`)
Return reads the same Frustration-style body (`Move_RETURN` in `data/battle_anim_scripts.s`); the weak branch lab `aud242m-return-player-on` is exact (hit SE 13 at 150, Quick Attack SE 238 / 214 / 131 / 13 at 281 / 401 / 419 / 472, pinned). The medium / strong branches have no body adapter (+7 on those labs, unchanged by this step). Factory rewrites Return to Frustration (ret165), so Return only arises via Metronome.

### 3. Bounce (340) -- LANDED (`f12a60bdf`; s2230 d5)
The strike has the shape-A signature too. T2 ON 2,570 -> 2,522 (s2230 315 -> 267, exact 4,497 -> 4,498), only s2230 moves. Labs (mass, `--match-damage` where the damage line says DIFFERS / NOSEED is not timing evidence): chg2-bounce-opponent-on 4 -> 2, prep11-bounce-alt-ponyta 25 -> 16, bcm1-bounce-leftovers-plr-off/on 114 -> 112, wcl1-bounce-player-on +1, fpl2-focuspunch-forced-on +1 (the latter carries its own Focus Punch pre-pass +4 offset). Pin: `bodyHitTailRuleApplies(340)` in `tests/t13cFrustrationHit.test.ts`. A frame pin was tried and dropped: the lab table's rows are relative to a different anchor than the absolute engine frames.

### 4. Totals
- **T2** (`rescoreAll.sh` + `soundScoreboard.py`, 0 missing / 0 extra): ON mass 2,596 -> **2,522** (exact 4,497 -> 4,498); OFF **354 / 950 unchanged** (24 aligned seeds).
- **Census** 0..199 (`lsd194Census.sh` + `rst197CensusDelta.py --digest`, base `e00afafb2` vs HEAD): both scenes eventsDigest + error identical 200/200, type-sequence changes 0; ON 19 battles carry changed command timing (63,573 commands), OFF 0 changed.
- Tests: 402 files (every importer of the touched files, `tests/randomRoundSoak*`, `tests/lbrd.test.ts`, `tests/animation/live*`) pass; `npm run test:gate` 361 files / 2,851 tests; `npm run typecheck` and `npm run build` green.

### 5. Left
- s2230 d1 Yawn after a Bounce -7: not analysed in this step.
- Return medium / strong branches: no body adapter (+7).
- `species-audit-golbat-prep8-frustration-player` mass 398 -> 421 is a damage difference (ROM -100 / ENG -108, NOSEED), not timing.
- Bounce labs `wcl1-bounce-player-on` / `fpl2-focuspunch-forced-on` +1 each.

Evidence under `.integration/evidence/t13c/` (git-ignored).

## wfb1 (2026-11-25, integration lane, Scene ON + OFF): the trapping moves' first hit (hit SE -> bar -7 / -8) LANDED

Recipe sections LANDED by wfb1: hpf3 "Left" item (the Fire Spin / Wrap / Whirlpool hit SE -> bar gap) here and in `docs/hpd1-hp-hold.md` hpf3-ticks "Left" (4).

**Cause.** The hp bar was exact; the move body was the short term. The trapping moves (Bind 20, Wrap 35, Fire Spin 83, Whirlpool 250, Sand Tomb 328) had a live adapter but were leadless bodies, so the hit command started about 6 rows before the ROM's `BattleScript_HitFromAtkAnimation` exec (ROM Fire Spin: A 65..168, SE 13 at 171, hitanimation exec 172, bar at 207), and the hit SE and every later row were early by the same rows. They have the shape-A body (lead 5 in front, window = live + idle - 1, gap 4, hit tail `6 - pre - post`) like Wrap's sibling bodies.

**Landed (presentation / sound timing only; no rule / damage / RNG / event-order change).**
1. `de97fc449` `WFB1_SHAPE_A_MOVE_IDS` = {20, 35, 83, 250, 328} join `BODY_LEAD_RULE` "shape-a" (`battleResolutionPresentation.ts`). Two named window terms in `LSE4_WINDOW_SHORT_ROWS`: Sand Tomb 328 +1 (adapter window 123, ROM row one later), Bind 20 -3 (adapter window 45 vs the ROM's A 41; Wrap 38 vs 37 and Fire Spin / Whirlpool are exact without a term). `tests/helpers/iu120Rows.ts` mirrors both (`SHAPE_A_RULE_IDS`, `SHAPE_A_WINDOW_SHORT_ROWS`).
2. `6d67fe1ed` `WRAP_SECONDARY_TAIL_FRAMES` 7 -> 8: once the hit starts on its ROM row, `BattleScript_MoveEffectWrap`'s print is E + 8 after the bar (every row after the hit was -1: ON mass 5..8 per trp1 lab, OFF mass 1). Pin `tests/hpf5HpHold.test.ts` T2 now `tailFrames: 8` (wrap / bind / firespin, both scenes). The end-of-turn trap tick (`BattleScript_WrapTurnDmg` + B_ANIM_TURN_TRAP, hpf5 T1) is unchanged; its labs were not worse.

**Labs before -> after** (`labCompare.sh --match-damage`, ROM captures reused; mass, player / opp where the lab has both):

| lab (Scene ON) | before | after |
|---|---|---|
| `etp1-firespin-on` | 80 | 0 |
| `etp1-whirlpool-on` | 80 | 0 |
| `trp1-firespin` | 67 / 36 | 0 / 0 |
| `trp1-whirlpool` | 67 / 36 | 0 / 0 |
| `trp1-sandtomb` | 99 / 52 | 0 / 0 |
| `trp1-wrap` | 94 / 50 | 1 / 0 |
| `trp1-bind` | 128 / 67 | 6 / 3 |
| `trp1-clamp` (Clamp 128 has no live adapter, left leadless) | 781 / 100 | 776 / 95 |
| `etp1-wrap-on` (damage -31 vs -30, NOSEED, miss-turn desync: not timing evidence) | 153 | 29 |

Scene OFF control (ROM OFF captured at base, `lab-{base,c2}-off`): the 12 `trp1-*-off` / `etp1-{firespin,whirlpool}-off` labs mass 1 -> 0 (all rows exact; only the secondary tail applies in OFF, commit 2), `etp1-wrap-off` 1140 -> 1141 (the same NOSEED desync). Dense compare (`labCompare.py table --span 160:225 --rows`, `trp1-firespin-player-on`): hit command 176 = ROM `HitFromAtkAnimation+0x5` exec 176, hp command 211 = ROM 211, hit SE 175 / 175.

**T2** (`rescoreAll.sh` ON + OFF, `soundScoreboard.py`): ON 2,628 mass / 4,490 exact, OFF 354 / 950, 0 missing / 0 extra, identical before and after (the engine replays are byte-identical: no T2 seed has a trapping first hit). **Census 0..199** (`f9a11082b` vs `6d67fe1ed`): eventsDigest + errors identical 200 / 200 in both scenes; commands changed in 20 (ON) / 13 (OFF) battles (the timing rules), type sequence 0 changes.

**Left.** (1) Bind body SE is -3 at base and after (ROM 65, engine 62; Wrap's is exact): a separate sound clock in `moveAnimSounds.ts` (not touched here), Bind `trp1` mass 6 / 3 is this. (2) Clamp 128: no live adapter (generic 32-row body), mass about 780; a Factory set does not use it, and an adapter is a body-animation job. (3) `etp1-wrap-on` / `-off` and the hpf4m-wrap labs have a damage / hand-written-stage desync (NOSEED), so they are not evidence; `trp1-wrap-*` are the clean wrap labs. (4) Bind / Wrap second and later hits are the end-turn tick (unchanged).

Tools: no new tool; evidence under `.integration/evidence/wfb1/` (git-ignored).


## sdt1 (2026-11-25, side lane, Scene ON + OFF): the sandstorm tick after a foe Dig turn and the weather line after a foe faint replacement LANDED

Recipe sections LANDED by sdt1: t2k13 "Next" (sandstorm tick after a Dig, s8108 d6 / d14 / d19 / d22) and hpf3 "Left" (class 05, sandstorm after Dig, 4 x -8) in `docs/hpd1-hp-hold.md`; the s2741 hail d9 window (hail after a foe KO + send-in) is also landed. Overlaps the t13b charge-turn item (4): the same foe-charge print rule.

**Labs (new, `etp1MakeLabs.py`, no AI choice: `mechanicLab` `overrides.parties`, the opponent's four slots one harmless move).** `sdt1-{digsand,plainsand,digsandimm,plainsandimm,foedig,foeplain,hailko,sandko}-{on,off}`: the player Sandstorm turn 1 then Dig / a plain move (`digsand` / `plainsand`, the immune-foe pair `*imm`); the mirrored foe-Dig labs (`foedig` / `foeplain`: the player Sandstorms, the foe digs on turns 2-3); `hailko` / `sandko` (Seismic Toss KOs the foe on turn 2, the replacement is sent in, the weather ticks). Damage-dependent labs read with `--match-damage` (DAMAGE line `same` on every row).

**Cause 1 (Dig, source).** The four T2 windows are the FOE digging second in the turn. The ROM's `BattleScriptFirstChargingTurn` runs `orword`, `seteffectprimary`, `copyarray` rows between the Dig animation's end and the `printfromtable` glyph ("dug a hole!"): the charge print sits 8 rows after the engine's. That lead existed only for the player's charge print after a modelled action (`CHARGE_TURN_PLAYER_AFTER_ACTION_LEAD_ROWS`); the foe's print had none, and the sandstorm tick SE inherits it (the `DamagingWeatherContinues` +0x12 SE, -8). The player-Dig labs (`digsand`, `plainsand`) were already exact: the player's Dig is the first mover there. Rule (`battleResolutionPresentation.ts`, `playerChargePrintAfterModelledAction`): the 8-row lead applies to either battler's charge print after a modelled action; the player-only +3 hold stays player-only (applying it to the foe made the tick +3).

**Cause 2 (faint replacement, source).** `FaintedMonSendOutNew+0x10` -> `FaintedMonEnd` -> `BattleScript_DamagingWeatherContinues+0x5`: the damaging-weather line is T+13 (Scene OFF) / T+14 (Scene ON) after the `waitstate` release, where swt1's 9-frame next-print hold is calibrated to T+12 (poison / burn / rain; swt1 noted the +13 / +14 variants). Labs `sdt1-{hailko,sandko}-on`: the whole tail (weather print, the ten hail SE 242 or the sandstorm SE 219, both damage prints and hit SE 13) was -2 ON / -1 OFF, matching T2 s2741 d9 (ten SE 242 and ctl:13, all -2). Rule: `OPPONENT_SEND_IN_WEATHER_PRINT_EXTRA_ROWS_{OFF,ON}` (1 / 2) added to the `aiSwitch` send-in's next-print `settleHoldFrames` when the next command's message is `BattleScript_DamagingWeatherContinues`.

- **Labs before -> after** (49 lines run before and after the Dig change; `labCompare.sh --match-damage`): `sdt1-foedig-on.on` mass 28 -> 12 (exact 16 -> 18, the rest is the strike turn: the Light Screen / used prints +2, the ROM's Dig hit SE 141 / 13 missing in the engine's miss (an RNG-divergent hit, run without `--match-damage`) and the weather tail after it +6, unchanged); every other line unchanged. After the second change: `sdt1-hailko-{on}` ON 24 -> 0 (46 / 46 SE exact), OFF 2 -> 0; `sdt1-sandko` ON 6 -> 0, OFF 2 -> 0; prints exact 12 / 12 in all four.
- **T2** (`rescoreAll.sh` into `.integration/evidence/sdt1/t2-{base,after}`, 25 ON / 24 OFF seeds, 0 missing / 0 extra): ON exact / offset / mass 4,490 / 1,387 / 2,628 -> 4,505 / 1,372 / 2,574 (the Dig change -32 on its own: 2,628 -> 2,596; the weather change -22); OFF 950 / 183 / 354 -> 950 / 183 / 353.
- **Census 0..199** (both scenes, `7f70dcbb3` vs `b969a0f37`): eventsDigest + error identical 200 / 200 in both scenes, 0 type-sequence changes; commands changed (timing only) in 14 battles ON, 7 OFF.
- **Tests**: 271 files (every importer of `battleResolutionPresentation.ts`, `randomRoundSoak*`, `lbrd`) green; one re-pin, `tests/randomRoundSoak.test.ts` seed 21 `renderCalls` 3_057 -> 3_056 (a trajectory pin: frames 43_695 unchanged; the ROM row is `BattleScript_DamagingWeatherContinues+0x5` in the `sdt1-{hailko,sandko}` labs).
- **Left**: the foedig strike turn keeps a +2 on the Light Screen / used prints (not read further; the hit differs by RNG in the batch run, so the +6 weather tail behind it is not a rule); the s2741 hail d12 window (+1 on ten SE 242 and ctl:13, carried from rows at ROM 10711 / 10815, i.e. before the weather) is not a loop term and is unmeasured by a lab; the player's own Dig charge print stays -8 on `digsand` but the next hold absorbs it (every SE after it exact). Not landed: Sleep s1415, SE 140 s3738, Curse tick print hold (unchanged from hpf3).

## clp1 (2026-11-25, integration lane, Scene ON + OFF): live Clamp (128) body adapter and Bind's body SE LANDED

Recipe sections LANDED by clp1: the wfb1 "Left" items (1) Bind body SE -3 and (2) Clamp 128 has no live adapter.

**Clamp (128).** There was no live adapter (the generic 32-row body). Built from `Move_CLAMP` (`battle_anim_scripts.s`): two `gClampJawSpriteTemplate` jaws (`AnimBite`, affine rotations of +/-64 so they close horizontally from x -/+ 32; Bite's `step = age < 10 ? age + 1 : 19 - age`, `x2 = +/-(819 * step >> 8)`, ages 0..18), the basic hitsplat at ages 12..21, `AnimTask_ShakeMon` (3, 0, 5, 1) of the target from age 12, target blend {12, 8} ages 0..24. Body = 28 live rows after 10 idle lead rows (script active 37 + 1). Pieces: `src/animation/clamp.ts` (reducer), `tools/compare/extractClampAssets.ts` -> `src/animation/assets/clamp.json` (clamp.png + sharp_teeth.png palette), `sceneOnClampView` (`sceneOnPresentation.ts`), a `CLAMP` branch in `battleScene.ts`, registration in `liveMoveAnimation.ts` (id list, both orientations, duration 28, config) and `LIVE_MOVE_IDLE_LEAD_ROWS` `[128, 10]`, `src/assets/gen/anim-asset-moves.json` byMove 128 -> clamp. The ROM measure that fixed the paint order: the jaw OAM sort is the larger OAM y first, ties to the lower slot (hitsplat slot 5, y - 16, over slot 3 over slot 4); the jaw matrices are slot 3 `{0, -256, 256, 0}`, slot 4 `{0, 256, -256, 0}`.

**Dense ROM proof** (`tools/compare/poisonFangProbe.py` 128, a Shellder carrier added for move 128; `verifyLiveAdapterFramebuffer`, two fresh mGBA runs each, digests identical): both fixtures `tools/compare/fixtures/clamp-{player-shellder-opponent-onix,opponent-shellder-player-onix}.json`, window frames 222..249 = 28 rows (the whole body, name window and exact frame count), 28 / 28 exact rows, 0 residual pixels, expected duration 28. Per-row source / live hashes: `tools/integration/fixtures/clp1-live-receipt.json`.

**Shape-A class.** 128 joins `WFB1_SHAPE_A_MOVE_IDS` (lead 5, window = live + idle - 1, gap 4, hit tail `6 - pre - post`) and `SHAPE_A_RULE_IDS` in `tests/helpers/iu120Rows.ts`. No `LSE4_WINDOW_SHORT_ROWS` term was needed: the Clamp labs are exact without one.

**Bind body SE (-3 -> 0).** Bind (20) is in the no-pre-row mask (`LIVE_MOVE_NO_PRE_ROW_SIDES` both sides), so its sound clock lost the 3 pre rows; Wrap's identical script (`BindWrap`: `playsewithpan SE_M_BIND` after the same `createvisualtask` + `goto`) keeps them and was exact. The rsl1 fix for that shape is `LIVE_MOVE_SOUND_PRE_ROW_IDS` (the sound clock keeps the pre rows where the pixel adapter does not present them); Bind (20) joins it. `moveAnimSounds.ts` and the sound table are unchanged (the `playsewithpan` rows were right; the Move_BIND and Move_WRAP rows of `anim-sound-timing.json` are the same variant). `battleSoundTable.ts --check`: battle-sounds.json is current.

| lab | before (mass / exact rows) | after |
|---|---|---|
| `trp1-clamp-player-on` | 776 / 0 | 0 / 15 (all) |
| `trp1-clamp-opp-on` | 95 / 5 | 0 / 12 (all) |
| `trp1-clamp-{player,opp}-off` | 0 | 0 |
| `trp1-bind-player-on` | 6 | 0 |
| `trp1-bind-opp-on` | 3 | 0 |
| `trp1-bind-{player,opp}-off` | 0 | 0 |

(`labCompare.sh --match-damage`, DAMAGE "same" in every lab; the ROM captured once, the before arm is the engine at `d1d1109d5`.) PRINTS mass 0 in all.

**T2** (`RESCORE_SCENES=off|on tools/audio/rescoreAll.sh`, `soundScoreboard.py`): Scene ON mass 2,628 -> 2,596, exact 4,490 -> 4,494 (the Bind seeds), 0 missing / 0 extra; Scene OFF 354 / 950 unchanged. **Census 0..199** (`lsd194Census.sh`, `LSD194_SHARDS="0 1"`, `d1d1109d5` vs `9a1f224af`): `rst197CensusDelta.py --digest` eventsDigest + error identical 200 / 200 in both scenes, type-sequence changes 0, no changed command in either scene. No gameplay / RNG change.

**Registry.** Clamp is outside the 276-move animation catalogue and not in `ANIMATION_COVERAGE.json` `additionalRequiredBodies` (that ledger is not edited here). `docs/animation-integration-live-status.json` gets a `MOVE_CLAMP` entry in `implementedAdapters` (count 238) and a new `outsideCatalogueLiveBodies` key (required false); `tests/liveStatusImplementedCount.test.ts`, `factoryAnimationInventory.test.ts`, `fp100FocusPunchTiming.test.ts`, `shp116ShadowPunchTiming.test.ts` and `remainingAdaptersCensus.mjs` read it. 128 is not added to the sprite allocator net-zero list. `tests/land97IdleLeadRows.test.ts` / `tests/helpers/land97LeadAges.ts` gain `[128, 10]`.

**Pins.** `tests/animation/clamp.test.ts` (reducer), `clampAssets.test.ts` (byte-for-byte regeneration), `liveClampAdapter.test.ts` (registration, duration 28, idle lead 10, shape-A rule, both fixtures rendered row by row to the receipted hashes), `tests/clp1BindSoundClock.test.ts` (SE_M_BIND on ROM frame 65 / 61 / Wrap 65; fails 62 / 58 without the fix).

**Gates** (tested commit `9a1f224af`, repo tree `987a40787152af89c92aebb500eda6b7dcc6b262`; this section is the only later change): `npm run typecheck` clean; `tests/animation/live*` 76 files / 981 tests; `tests/randomRoundSoak*` + `tests/lbrd.test.ts` 10 files / 135 tests; `tests/dl4AnimAssets.test.ts` + `tests/fam1*` 7 files / 295 tests (run before the Bind change; the Bind change moves no asset read); `npm run test:gate` 361 files / 2,851 tests; `npm run build` ok.

**Left.** The Clamp body is proven on a Shellder carrier against Onix; a Factory set does not use Clamp, so no other species pair was probed.

Tools: `tools/compare/extractClampAssets.ts`, `tools/compare/poisonFangProbe.py` (move 128 carrier); evidence under `/tmp/clp1` (not kept).

- **Left**: the foedig strike turn's +2 on the Light Screen / used prints is **LANDED by ctp1** (below; it was read as the player's Light Screen ending 2 rows sooner at a hidden foe) (earlier note: not read further; the hit differs by RNG in the batch run, so the +6 weather tail behind it is not a rule); the s2741 hail d12 window (+1 on ten SE 242 and ctl:13, carried from rows at ROM 10711 / 10815, i.e. before the weather) is not a loop term and is unmeasured by a lab; the player's own Dig charge print stays -8 on `digsand` but the next hold absorbs it (every SE after it exact). Not landed: Sleep s1415, SE 140 s3738, Curse tick print hold (unchanged from hpf3).


## ctp1 (2026-11-25, side lane, Scene ON + OFF): the Curse / Nightmare tick print hold and the Light Screen at a hidden foe LANDED

Recipe sections LANDED by ctp1: hpf3-ticks "Left" (2) in `docs/hpd1-hp-hold.md` and the class-05 "Left" "Curse tick print hold (about 2 rows)" above; sdt1 "Left" (the foedig strike turn +2 on the Light Screen / used prints).

**1. Curse / Nightmare tick (`BattleScript_CurseTurnDmg` / `BattleScript_NightmareTurnDmg`, `battleResolutionPresentation.ts`, `END_TURN_STATUS2_DAMAGE_LEAD_ROWS`).** Read with seed-matched no-carry labs (`labCompare.sh --match-damage`). Their `statusanimation` runs after the tick print like Poison's, with the same row shape plus the ROM `goto` (one more row, as Burn's lead 3 vs Poison's 2), so the print -> status2animation hold is 102 rows in Scene ON (was 104), +1 in Scene OFF (the skipped status animation), and the status animation command carries the goto row. The tick print -> SE gap is now the ROM's 108 in both. The whole tick, bar and SE included, is exact in both scenes at a foe with no upstream carry.
- Labs (new, `etp1MakeLabs.py`, `ctp1-*`): `ctp1-cursest-{on,off}` (the player Curses; the foe uses Seismic Toss Lv12, no Shadow Ball carry), `ctp1-foecurse-{on,off}` (the mirror: the foe Gastly Lv50 Curses), `ctp1-nmare{2,4,6}-on` (Nightmare; lab seeds 2 / 4 / 6 reach a tick: the equal-level foe desynced on the speed tie / sleep length).
- **Labs before -> after (mass, `labCompare.sh --scene both --match-damage`):** `ctp1-cursest-on.on` 6 -> 0, `ctp1-foecurse-on.on` 6 -> 0 (the foe-side first lab desynced on a Splash foe; swapped roles), both `.off` 0 -> 0. `etp1-curse-on.on` 18 -> 22 and `ctp1-nmare{2,4,6}-on.on` 34 / 26 / 26 -> 38 / 28 / 28 get WORSE in mass although the tick itself is exact: they carry an upstream offset (below), which the 2-row move exposes (the tick rows were offset the other way and cancelled part of it). `.off` 0 -> 0.
- **Left (animation lane, not landed):** (a) `etp1-curse-on`'s Shadow Ball foe hit carry (ROM SE 14 816, engine 814, print 869 / 867); the pin `tests/hpf3CurseTickSe.test.ts` is 1072 vs ROM 1075 with that -2 carry named. (b) The Nightmare cast body (`mv171`) ends 10 rows early in the engine, SE +2 (ROM-measured in `ctp1-nmare*`): its length is a live-body term. (c) hpf4m-nightmare / hpf4m-curse stay NOSEED-class desyncs.

**2. The player's Light Screen at a semi-invulnerable foe (`hiddenFoeLightScreenTail`).** The strike turn's +2 started at the player's Light Screen print: with the foe underground / flying the ROM drops the age-68 / 69 lag frames (fix74's "hidden-target" decline), so its body, the "Light Screen raised" print and every row after are 2 rows sooner. Two labs agree (`sdt1-foedig-on`, `sdt1-foefly-on`, `etp1MakeLabs.py`); the controls (`sdt1-foeplain-on`, `etp3-lightscreen6-on`) stay 0. The rule subtracts 2 rows from the body's script tail when the attacker is the player, the move is 113 and the foe's sprite is hidden (`hitTargetSpriteInvisible`). Scene OFF has no body and was already exact.
- **Labs before -> after (mass ON):** `sdt1-foedig-on.on` 8 -> 0, `sdt1-foefly-on.on` 16 -> 6 (the rest is the Fly charge SE -3, a `moveAnimSounds.ts` clock, not touched), controls 0 -> 0, every `.off` 0 -> 0. `sdt1-foebounce-on` (new, divergent: the Bounce hit / paralysis RNG, mass 412 -> 402 ON) was read only to the Light Screen print, which now agrees.
- New pin: `tests/ctp1HiddenFoeLightScreen.test.ts` (foedig, seed 2: Light Screen SE 207 at ROM 1819, the strike-turn SE 141 / 13 at ROM 2062 / 2100, the engine's were 2064 / 2102).

**T2** (`rescoreAll.sh` ON + OFF into `.integration/evidence/ctp1/t2-{base,after}`, base measured on `7e6e99788` src): `soundScoreboard.py` TOTAL exact / offset / mass ON 4,509 / 1,368 / 2,500 and OFF 950 / 183 / 353, identical before and after, 0 missing / 0 extra in both (25 ON / 24 OFF seeds): no T2 seed has a Curse tick or a hidden-foe Light Screen. **Census 0..199** (`7e6e99788` vs `5a6c27798`): eventsDigest + errors identical 200 / 200 in both scenes, 0 type-sequence changes; commands changed (timing only) in 6 battles ON, 5 OFF.
**Tests**: every importer of `battleResolutionPresentation.ts` (273 files), `randomRoundSoak*`, `lbrd`, and `tests/animation/live*` (75 files / 977 tests) green; one re-pin (`hpf3CurseTickSe`, 1074 -> 1072, ROM row `BattleScript_CurseTurnDmg` status animation SE 121, above) and the new files above. `iu120Rows.ts` mirrors the live pre / post tables, none touched.
Tools: no new tool; evidence under `.integration/evidence/ctp1/` (git-ignored).

## t2k14: T2 sound-timing re-rank at the frozen final engine (measurement only, nothing landed)

Base: `9d4c836d1` (engine `5f8e02d71`; `git diff 9d4c836d1 -- src tests` is empty). Same method and tools as t2k11 / t2k13: `tools/integration/t2k11/{detail,permove,repeats}.py` + `t2k12/bigwin.py` on `t2k10/classes.py` and `t2k4/`, plus `tools/integration/t2k14/big3.py` (every owned window with |step| >= 3, ranked by own + tail, then grouped by (scene, cause, step)) and `tools/integration/t2k14/labpass.sh` (the t2k13 lab pass with `LABEVID=` for the ROM-capture dir). Evidence: `.integration/evidence/t2k14/` (rescore `t2/`, `attr-{on,off}.json`, `classes.txt`, `detail-*`, `permove-*`, `repeats-*`, `bigwin.txt`, `big3.txt`, probes `p/on/*.cmp.txt`, scratch runs `s-prz/` and `s-frzbrn/`, `lab-wish/`, `lab-sb/`, `labpass/`) and `t2k14{b,w4,w12,w22,w26,s97,s1028,off1914,off2230}/p/*` (second decisions of seeds already captured in `p/`).

### 1. T2 on this tree

Reproduces the supervisor's numbers exactly (`rescoreAll.sh`, RESCORE_SCENES split): **ON 2,500 mass / 4,509 exact, OFF 353 / 950, 0 / 0 missing / extra.**

### 2. Class table (`classes.py`; mass / owned windows (incl. exact-start) / windows starting from a zero offset; "<= 2" = D4 / VBlank-phase sized windows, mass)

| class | ON mass | win | clean | ON <= 2 | OFF mass | win | clean | OFF <= 2 |
|---|---|---|---|---|---|---|---|---|
| 07a move body first row (per-move constant) | 1,037 | 185 | 833 | 701 | 0 | 0 | 0 | 0 |
| 03 hit SE 12 / 13 / 14 | 283 | 119 | 170 | 245 | 168 | 59 | 152 | 75 |
| 02 held-item / berry chain (SE 152 / 228 / 102) | 365 | 48 | 155 | 280 | 0 | 0 | 0 | 0 |
| 05 end-of-turn tick / status animation (gen) | 237 | 27 | 144 | 70 | 0 | 0 | 0 | 0 |
| 01b send-in / recall / party summary | 99 | 35 | 86 | 74 | 100 | 27 | 70 | 63 |
| 04 Focus Punch setup / lost-focus / item rows | 181 | 19 | 83 | 29 | 0 | 0 | 0 | 0 |
| 07b status-application body (B4) | 102 | 27 | 84 | 93 | 0 | 0 | 0 | 0 |
| 06 two-turn charge / second-turn body | 91 | 16 | 35 | 65 | 0 | 0 | 0 | 0 |
| 01a faint chain (SE 16, cry@faint) | 46 | 6 | 28 | 4 | 38 | 8 | 14 | 16 |
| 08 stat SE 239 / 245 | 42 | 18 | 33 | 33 | 41 | 23 | 41 | 24 |
| 09 SE 90 / hp command | 15 | 14 | 11 | 15 | 4 | 2 | 4 | 1 |
| 10 other bgm | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| **total** | **2,500** | 516 + 518 exact | | **1,611 (64%)** | **353** | 121 + 485 exact | | **181 (51%)** |

ON: 422 of the 516 non-exact windows are |step| <= 2, and they carry 1,611 of 2,500 mass; the |step| >= 3 windows carry 889. OFF: 94 of 121 windows, 181 of 353; |step| >= 3 carry 172. The rest is a handful of 5 .. 17-row windows (Next below).

### 3. Class 1 per move (`permove.py`; top of the ON list; label = the move whose body starts the window, so rows can really be the item chain behind it)

| move / row | ON mass / windows | clean steps | owner / note |
|---|---|---|---|
| gen:152 (item chain), class 2 | 365 / 48 | -1 x11, +1 x16, -2 x2 | D4; the -3 / -7 windows are Focus Punch / Curse contexts (excluded, below) |
| ctl-hit:13@move-animation | 113 / 33 | +1 x14, -1 x7 | D4; ON hit SE +1 is the sef1 negative |
| ICE_BEAM body | 108 / 6 | +2 x2, -2 .. -4 | s6079 d0 -4 (56) is the excluded Ice Beam -4 |
| FOCUS_PUNCH setup / body (class 4) | 102 / 10 | +2 .. +5 | excluded (fpi1 / pe1) |
| ctl-hit:13@hit-animation | 102 / 51 | -1 x14, -3 x5 | D4 + Focus Punch carry (s1415 d45 / d50 -3) |
| DOUBLE_EDGE body | 88 / 14 | +1 x10 | D4 |
| gen:197 (asleep head SE 197) | 77 / 5 | -4, -3 | t13a item 3 (measured negative) |
| ctl-chain:114@party-summary | 75 / 18 | -1 x6, -2 x4, -4 x2 | snr1 (party summary), D4-sized |
| DOUBLE_TEAM body | 60 / 3 | -1, -3 | s1415 d47 -3 (30) is behind the Focus Punch item chain |
| gen:140 (Wish heal SE) | 56 / 6 | -5 x2, -4 x2, -10 | **new, Next item 3** |
| THUNDERBOLT body + PRZ animation | 54 / 5 | +1 x2, +7 | **Next item 2** |
| YAWN body | 52 / 8 | -1 x2, -4 | s2230 d1 -7 (24) is the Bounce pair, Next item 6; the Yawn-after-Curse -4 is fpl2 (excluded) |
| cry@faint | 46 / 6 | +5 x2, -4 | mixed signs, not a rule |
| BLIZZARD body + FRZ animation | 40 / 2 | +2 | **Next item 1** (s97 d10) |

OFF (353): ctl-hit:13@move-animation 63 / 23 (-1 x14), ctl-hit:13@hit-animation 47 / 17, party summary 40 / 14, cry@faint 38 / 8 (-1 x3), `ctl-chain:15@switch-out` 34 / 7 (**+8 / +9 x2, Next item 5**; the -16 is s6568 d104), stat 239 30 / 15, switch-in 26 / 6, ctl-hit:14 24 / 5.

### 4. Next (ranked, at most 6)

Expected deltas are T2 mass; "measured" means a scratch edit was run through `rescoreAll`/`attr.py` and reverted. Nothing below is landed.

1. **FRZ / BRN secondary-effect status animation plays its first SE 3 rows after its command, not 10 (age 7 -> 0 outside a B4 body)** (class 5 / 6, ON; both exist in OFF too, not measured).
   - Windows: ON s97 d10 (Blizzard freeze: SE 137 +7, then SE 242 +7 behind it, mass 36 -> 22), s1028 d12 (Flamethrower burn: SE 144 +5, mass 7 -> 4).
   - ROM rows (probes `t2k14s97/p/on/97-d10.cmp.txt`, `t2k14s1028/p/on/1028-d12.cmp.txt`): `MoveEffectFreeze+0x2` ex2 879 -> SE 137 at 879 (engine command 879, SE 886); `MoveEffectBurn+0x2` ex1 451 -> SE 144 at 454 (engine command 449, SE 459).
   - Suspected site: `statusAnimationScriptAge()` final `return` in `src/engine/moveAnimSounds.ts` (the `name === "SLP" || "CONFUSION" || "INFATUATION"` list; the 7 comment says "Poison / Burn / Paralysis outside a B4 body: ROM minus ours 2 / 3 at 7").
   - **Measured:** adding `FRZ` and `BRN` to that list: ON mass 2,500 -> 2,483, exact 4,509 -> 4,511, exactly three attribution cells move (SE 137 29 -> 22, SE 242 7 -> 0, SE 144 7 -> 4), no id worse. The gsp3 end-of-turn burn tick (s1028 BurnTurnDmg) already sits at age 0 and is not this window.
   - Lab: no lab proves it (aud242b-flamethrower-*, aud242f-blizzard-*, aud242f-icebeam-* exist but a freeze / burn proc is random; not run). Run those plus etp1-willowisp* before landing. Expected ON -17 (measured), OFF unmeasured.
2. **PRZ status animation (paralysis head and secondary) plays 5 .. 10 rows late in 7 windows but early in 6: a two-term problem, a blanket age change is a measured net negative** (classes 5 / 7 / 2, ON).
   - Windows (late, engine SE 119 after ROM): s1914 d4 (+7, cmd 497, SE 507 vs ROM 500), s830 d4, s165 d4, s5569 d19, s2230 d1. Early: s2741 d2, s3738 d46, s2 d17 / d18, s165 d20 / d21, s2230 d3 (items follow: the `gen:152` -3 / -7 behind them are this chain).
   - ROM rows: `BattleScript_MoveEffectParalysis+0x2` ex1 497 -> SE 119 at 500 (secondary effect, engine +10); head: `BattleScript_MoveUsedIsParalyzed+0x3` 434 .. 472 then `+0x8` 537 (s2741 d2; the engine's message command starts at 415 against the ROM 433, so the head sign is the message-start lead, not the animation age). Probes `p/on/{1914-d4,830-d4,165-d4,5569-d19,2230-d1,2-d17,2741-d2,3738-d46}.cmp.txt`, `t2k14b/p/on/2-d11.cmp.txt`.
   - Suspected site: the same `statusAnimationScriptAge()` return for PRZ (the late windows) plus the `message` command start lead in front of a `MoveUsedIsParalyzed` head (the early windows). **Measured:** PRZ at age 0 alone: ON +19 (worse). Both terms have to land together; the sign is not a function of the previous command (message-preceded windows occur on both sides, so is `status`-preceded).
   - Lab: no clean ON paralysis-head lab (bht1-status-* have a damage roll mismatch). Expected ON about -90 to -190 only if both terms land; a probe of the head message start in 2 more seeds is the next step.
3. **Wish Comes True heal SE (140, then 179) is 4 .. 5 rows early after an action, 10 after an hp tail** (class 5, ON).
   - Windows: s3738 d4 (-5), d12, d22, d26 (-4 / -5 each), d30 (-10, mass 20); 56 mass in `gen:140` plus the `gen:179` row behind it.
   - ROM rows (probes `p/on/3738-d4.cmp.txt`, `t2k14w{4,12,22,26}/`, `t2k14b/p/on/3738-d30.cmp.txt`): `BattleScript_MoveEnd+0x0` 651 -> `WishComesTrue+0x0` 660 -> `+0xd` ex2 662 -> SE 140 at 697 (MoveEnd + 46); the engine's `general-animation` WISH_HEAL command is at 651 and its SE at 692 (cmd + 41). SE 179 follows ROM 772 vs engine 767 (the same -5).
   - Suspected site: `WISH_HEAL_SCRIPT_AGE = 6` (`moveAnimSounds.ts`), which is calibrated on lab-only `wsh1` rows; the T2 command start sits 5 rows ahead of the lab's.
   - Lab: yes, and they are within -1 (`lab-wish/`), so a lab-safe form is a lead term that applies only behind an action tail (the T2 shape), not a global age change. Expected ON about -50.
4. **Rain-continues weather SE after a forced switch (Roar) is 17 rows early** (class 5, ON; 1 window).
   - Windows: s2 d11 (-16 / -17, mass 17; `prevc=ctl-chain:90@switch-in`), s2 d12 (-6).
   - ROM rows (`t2k14b/p/on/2-d11.cmp.txt`): `BattleScript_EffectRoar+0x2` 240 .. 262, SE 15 432, `BattleScript_RainContinuesOrEnds+0x0` 638 -> `+0x5` ex1 639 .. 663 -> SE 127 at 732; the engine `general-animation` RAIN_CONTINUES command is at 710 and SE 715: the command starts 72 rows after the ROM script row, then the SE is only cmd + 5.
   - Suspected site: the end-of-turn weather command's start behind the forced switch-in (a post-switch-in settle lead), then `General_Rain`'s own age. Lab: etp1 / etp3 weather labs (mass 0) must stay; no Roar-then-rain lab. Expected ON about -23.
5. **OFF recall after a Shell Bell KO: `switch-out` SE 15 is +8 / +9 late** (class 1b, OFF; 15 mass).
   - Windows: OFF s1914 d13 (+9, 8) and s2230 d23 (+8, 7), both `prevc=ctl-chain:16@faint`.
   - ROM rows (`t2k14off1914/p/off/1914-d13.cmp.txt`, `t2k14off2230/p/off/2230-d23.cmp.txt`): faint SE 16, then `BattleScript_ItemHealHP_Ret+0x0 .. +0x1a` (Shell Bell heal after the KO), `MoveEnd+0x6`, `BattleScript_GiveExp+0x0` 845 (engine `switch-out` command also 845), `HandleFaintedMon` 851, `FaintedMonEnd` 853, SE 15 at 863 (GiveExp + 18); the engine plays SE 15 at 871 = command + 26 (`lead=24`, LOSS_RECALL_LEAD_FRAMES). s2230: GiveExp 623, ROM SE 642 (+19), engine 649 (+26).
   - Suspected site: `LOSS_RECALL_LEAD_FRAMES = 24` versus `LOSS_RECALL_ITEM_CHAIN_LEAD_FRAMES = 20` in `battleResolutionPresentation.ts` (~4059): the item chain lead is not chosen here (cmdtrace shows `lead=24`), and 20 would still leave +3 / +4, so these windows need a lead of about 17.
   - Lab: `fnt2-shellbell-ko-off` is exact (3 / 3, mass 0; `lab-sb/`), so the lab's command starts 4 rows earlier than T2's: a different hp-hold shape, not a missing rule; `issue129-shellbell-ko-heal-off` has a damage roll difference. Expected OFF about -15 (ON has no window of this shape: its s2230 d23 is -1 behind a Double-Edge).
6. **s2230 d1 Bounce second turn +9 / Yawn after it -7** (classes 6 / 7, ON; 34 own, about 40 in the tail).
   - Windows: s2230 d1 `body:BOUNCE` +9 (prev +1, mass 10) then `body:YAWN` -7 (prev +10, mass 24); the PRZ animation in front of it (item 2) starts the chain.
   - ROM rows: not probed beyond `p/on/2230-d1.cmp.txt` (the PRZ SE); the Bounce second turn / Yawn pair is the t2k13 item 6 remainder. Suspected site: Bounce's second-turn body age. Lab: `chg2-bounce-*` labs are RNG-desynced (below), so no usable lab. Expected ON about -34, after item 2.

### 5. D4 / VBlank-phase sized (|step| <= 2): not rules

ON 1,611 of 2,500 mass and OFF 181 of 353 sit in windows with |step| <= 2 (class table above). They are per-move constants and carried drift of 1 .. 2 rows: ON 07a 701 of 1,037 (the per-move first-row constants, mode +1 / -1 / +2), ON 03 245 of 283 (hit SE +1 / -1), ON 02 280 of 365 (`gen:152` +1 / -1 / -2), ON 07b 93 of 102, ON 06 65 of 91, party summary -1 / -2 (ON 74 / 99, OFF 63 / 100), OFF stat 239 24 of 41 and OFF 03 75 of 168. Not rules; the measured no-ops (sef1 super-effective +2, OFF hit-SE D4) stand.

Also not new (excluded or measured negative, listed so the supervisor does not re-queue them): Focus Punch s1415 d40 / d42 / d45 / d47 / d48 and s310 d2 .. d6 (fpi1 / pe1; 181 ON in class 4), asleep head SE 197 s1415 d11 / d15 / d18 (t13a item 3; 66), Ice Beam s6079 d0 -4 (56) and s830 d5 / s2230 d20 +2 (D4), Yawn after Curse (fpl2), cry@faint +5 / -4 (mixed signs: s6 d15 +5, s165 d15 +5, s97 d19 -4, s2741 d5 -3: no constant), party summary (snr1).
Not classified (single windows): s830 d10 Giga Drain -6 (30, a head `status-animation` after the segment start: a probable twin of Next item 2), s3738 d61 -2 (12), s8108 d12 +6 (12, `gen:219`).

### 6. What the T2 corpus cannot see (lab-only residuals)

`labpass.sh` (t2k13's, `LABEVID` = the main checkout's evidence for the ROM captures; 140 labs, engine only, finished inside the cap) returns the same list as t2k13 section 6, unchanged: chg2-bounce-player-on 5,112 / bcm1-bounce-leftovers-plr-on 1,455 / chg2-bounce-opponent-on 314 (Bounce roll RNG artifact), `etk1-leech-{hold,spam}-on` 2 x 1,002 (Growl SE 245 -27, carried onto the drain: lab-only, sdb1), `etp3-morningsunls2-on` 2,360 / `etp3-slackoffls2-on` 910 (no engine adapter for Morning Sun / Slack Off), chg2-skyattack 336 / 20, eqk1-mag 284 / 136 and aud262-magnitude 64 / 48 (random power), bht1-status-* 114 x 2 (damage roll), chg3-solarbeam-tackle 87, cbf1-sg 79, cbf1-ctl 41; the rest is at or under 50 (the standing -1 / -2 lab offsets). No large new family: the Growl body (sdb1 rows) remains the one lab-only item worth scheduling if a Factory set can lead with a stat-down move. The Wish lab family (`lab-wish/`) and the Shell Bell KO labs (`lab-sb/`: fnt2 exact, issue129 damage differs) are within -1 and agree with Next items 3 and 5 only as "the lab-side shape is already right".

### 7. Tools / check

- `tools/integration/t2k14/big3.py` (needs `T2K4_DIR`), `labpass.sh OUTDIR [N]` (`LABEVID=` the evidence dir holding the earlier ROM captures).
- Scratch edits (reverted, never committed): `statusAnimationScriptAge()` PRZ added to the age-0 list (ON +19 mass), then FRZ + BRN added (ON -17, exact +2). `git diff 9d4c836d1 -- src tests` is empty at the end.
- The exact ROM probes used a per-decision `T2K4_DIR` because `probe.sh` keeps one capture per seed per dir.
- `npm test` was not run (the wind-down soak rule); see the final message for `npm run build` / `test:smoke`.

## fps1: what separates the lab arm from the T2 arm at the Focus Punch pre-pass start (measurement only; engine frozen at `5f8e02d71`, src / tests at `9d4c836d1`)

**Answer: nothing at the start. pe1's "the T2 base start is already on the ROM glyph" is wrong; the next print carries the offset.** pe1's `px/p/on/1415-d47.cmp.txt` was captured with h4 applied (fpi1's base cmp files and a fresh cmdtrace of the frozen engine both show the base start 4 rows early). Per decision window, relative to the decision commit (the A press, SE 5):

| | ROM empty-box glyph | engine empty message | start |
|---|---|---|---|
| labs `aud250-focuspunch-{opponent,player}-on`, `fpl2-focuspunch-forced-on` (3 labs, ROM rows) | commit + 7 (lab: glyph 28 on a commit at 21) | commit + 3 | -4 |
| T2 ON s1415 d40 / d42 / d43 / d45 / d47 / d48 / d49 / d50 / d52, s310 d2 / d3 (11 windows, ROM rows; `arms.py`) | commit + 7 | commit + 3 | -4 |

So the pre-pass START is the same in every arm (engine 4 rows early). What differed is the NEXT print, which is why the labs look "-4 on the start" and T2 looks "on the glyph":

- next print = USEDMOVE: the `5 + u` lead was fitted on the early start, so it carries the 4 and the used-move interval is exact once the start is fixed;
- next print = not USEDMOVE (asleep / woke-up, s1415 d40 / d42 / d45): `FOCUS_PUNCH_PRE_PASS_ACTION_LEAD_FRAMES` 11 was fitted to absorb the 4 (it is 4 too long once the start is fixed);
- lost-focus strike print (`FOCUS_PUNCH_LOST_FOCUS_AFTER_{MESSAGE,HP}_ROWS` 17 / 7): about +4 after the start is fixed.

A uniform start fix therefore regresses the non-USEDMOVE and lost-focus windows unless those leads give the 4 back. fpi1's lab-only hold plus 127 was not needed: the hold is universal, and `[264, 1]` (fpi1) double counts, `[264, 2]` is the T2 fit.

### Experiment table (scratch edits, all reverted; T2 ON s1415 + s310 mass, base 621)

| patch | mass |
|---|---|
| h4 hold (4 frames at `stop-bounce-request` of a pre-pass handoff) + `FOCUS_PUNCH_SETUP_SCRIPT_AGE` 5 -> 1 | 739 |
| + fallback lead 11 -> 7 | 653 |
| + fallback lead 6 | 641 |
| + fallback 7 + `[264, 1]` | 541 |
| + fallback 7 + `[264, 2]` | 513 |
| + lost-focus leads 17 -> 13, 7 -> 3 (**the recipe**) | **481** |

### Recipe: `tools/integration/fps1/recipe.patch` (`git apply` from the repo root; src + tests; applies clean on `9d4c836d1`)

**LANDED by fpl3 (`f612dd1cb`), with the second-pre-pass gate this section's "Left" asked for: every term below applies to the handoff-opened pre-pass only (see the "fpl3" section at the end).**

Universal, not lab-shaped: (1) `FOCUS_PUNCH_PRE_PASS_HANDOFF_HOLD_FRAMES = 4` held at `stop-bounce-request` in `advanceBattleResolutionConfirmHandoff` when `focusPunchPrePass` (a 4-frame hold using the `usedMoveLeadHold` counter); (2) `FOCUS_PUNCH_SETUP_SCRIPT_AGE` 5 -> 1 (SE 171 stays +0, the command is 4 rows later); (3) `FOCUS_PUNCH_PRE_PASS_ACTION_LEAD_FRAMES` 11 -> 7; (4) `BODY_SOUND_LEAD_ROWS` `[264, -2]` -> `[264, 2]`; (5) lost-focus leads 17 -> 13 after a message, 7 -> 3 after an hp row.

Measured (all against the frozen tree, same seeds; labs by `labCompare.sh --scene on --match-damage`, T2 by `tools/integration/fps1/t2sub.sh`):

| | base | recipe |
|---|---|---|
| lab `aud250-focuspunch-opponent-on` | SUMMARY mass 12 (PRINTS 8) | 4 (PRINTS 0) |
| lab `aud250-focuspunch-player-on` | 12 (PRINTS 8) | 4 (PRINTS 0) |
| lab `fpl2-focuspunch-forced-on` | 23 (PRINTS 49) | 27 (PRINTS 41): the second pre-pass SE 171 / 193 / 123 / 141 / 13 turn -4 (see residuals) |
| T2 ON, 25 seeds (`soundScoreboard.py`) | 2,500 (exact 4,509 / offset 1,368) | **2,360** (exact 4,514 / offset 1,363); only s1415 and s310 move |
| T2 OFF, 24 seeds | 353 (exact 950 / offset 183) | **331** (exact 950 / offset 183) |

T2 windows that moved (`winmass.py`): s310 si5 42 -> 8, s1415 si95 60 -> 18 (SE 135 -3 -> +1), si97 20 -> 0, si81 / si85 / si91 -16 each (SE 193 / 123 / 141 +5 -> +1), s1415 si79 / si87 -6 each, si99 -2; worse: **s1415 si101 15 -> 35 (+20)**, where a double pre-pass's second pre-pass now sits -4 early (fallback / lead terms give the 4 back to a start that no longer needs it) and si81 / si85 / si91 keep one +1 drift. No other seed changes.

### Pins the recipe moves (seven assertions in nine tests; re-pinned in the patch, the three files then pass 21 / 21)

**LANDED by fpl3 (`f612dd1cb`): the nine tests are re-pinned as the patch had them.**

- `tests/fpp150FocusPunchPrePassPresentation.test.ts` (R4 anchors are turn-order rows; the engine is now ROM + 4 in that frame): OFF handoff 1 -> 5 frames, OFF `[72, 109, 215]` ROM vs production 72 / 109 / 215 -> 76 / 113 / 219, `pass` true -> false; ON 72 / 199 / 305 -> 76 / 203 / 309 and the SETUP command start +4; the post-pre-pass residual vs the control arms 0 -> +4.
- `tests/fpc180FocusPunchLive.test.ts`: two-users OFF `[72, 109, 209, 246]` -> `[76, 113, 213, 250]`, ON third glyph 299 -> 303; the `5 + u` cards `[72, 109, 215]` -> `[76, 113, 219]` (the tightening -> used span is unchanged); the fallback hold `withUsed + 2` -> `withUsed + LEAD - 9` (= -2 at 7); fpr1 `soundAgeLeadFrames` -2 -> 2.
- `tests/ont193SceneOnTails.test.ts`: ON two-users `[199, 424]` -> `[203, 428]`, hit-scratch `[199]` -> `[203]`, OFF `fpc177-b1-two-users-off` `[109, 246]` -> `[113, 250]`; every Fight-menu first pre-pass card is now ROM + 4.

**Open conflict to settle before adopting the recipe:** these pins compare against rcp143 / fpc177 ROM rows that are anchored on the turn-order row, with `STOP_BOUNCE_REQUEST_LAG` (3) fitted on the control arm's first glyph and the pre-pass arm assumed to bypass the 7-frame walk (1 handoff frame). Labs and T2 are commit-relative and say the engine is 4 early. The two disagree by exactly the hold, and the R4 receipt has no commit frame for its focus arms (its turn-order row is 68 vs 36 on the control arm; the cursor goes to slot 2, so the commit-to-turn-order gap per arm is unmeasured). The commit-relative evidence (3 labs, 11 T2 windows with ROM rows, and 140 T2 sound rows of mass) is stronger, but a ROM capture of the R4 focus arm with its A press frame would settle which origin the pins should keep.

### Left

- s1415 d50 / si101 (+20 above, second pre-pass of a double pre-pass, and the lab turn-1 pre-pass of `fpl2`: SE 171 -4 with `FOCUS_PUNCH_SETUP_SCRIPT_AGE` 1): a pre-pass not opened by the handoff hold wants age 5; gating the age on the handoff-opened pre-pass is the next small step (not tested).
- s310 si5 strike print and SE 152 / 228 / 102 (-5 on base, -1 with the recipe), s1415 d49 SE 144 +2, d47 SE 135 +1: D4-sized, not chased.
- The lab `fpl2` first pre-pass empty box is "extra" in the print table (the ROM records no print row for the empty box): not a timing difference.

### Tools / check

- `tools/integration/fps1/`: `cmd.sh` (cmdtrace replay of every T2 seed, ON or OFF), `windows.py` (every engine pre-pass window with its commit-relative frame and predecessors), `arms.py` / `armsRun.sh` (ROM vs engine glyph rows per window), `t2sub.sh` (re-score a T2 subset against the current engine), `winmass.py` (per-window mass diff of two scored dirs), `recipe.patch`.
- Scratch edits were applied to src / tests and reverted; `git diff 9d4c836d1 -- src tests` is empty. `npm test` was not run (the step bans it; the generic "npm test / build green / PROGRESS.md updated" boilerplate conflicts with the step's own bans); the three pin files, the 43 Focus Punch / handoff test files (3 expected failures, re-pinned) and `labCompare` / T2 re-scores were the checks. Evidence is under the git-ignored `.integration/evidence/fps1/`.

## prz1 (side lane, measurement only): T2 PRZ status-animation windows by path

Engine frozen at `5f8e02d71`, src / tests at `9d4c836d1`. Scene OFF oracle `:8014`. Base: T2 ON 2,500 mass / 4,509 exact, OFF 353 / 950. Every edit below was scratch and reverted (`git diff 9d4c836d1 -- src tests` is empty). `npm test` was not run (the step bans it); the checks were targeted vitest files, `npm run build`, `npm run test:smoke`, `labCompare`, and T2 rescores.

### Paths (13 windows late in 7 / early in 6, plus the other PRZ windows on the 9 seeds)

| path | ROM shape | T2 windows | engine before |
|---|---|---|---|
| head: `BattleScript_MoveUsedIsParalyzed` | ROM SE = status-animation exec + 3; print -> animation about 104-105 rows | s165 si41, s165 si43, s3738 si93, s5569 si39 (early) | head hold lacked the paralysis transition, lead 0, age 7: SE 5-8 late or early |
| S1: move-inflicted `MoveEffectParalysis` after a hit with a result message (e.g. super effective) | the message wait already spaces the PRZ | s165 si9, s830 si9, s1914 si9 | already exact in the print; the SE carried the age 7 |
| S2: neutral hit, no result message | PRZ exec about 7 rows after the hp wait end | s2741 si5 (-11), s2230 si3 / si7, `chs1-prz-short-on` lab | the command started about 7 rows early, the SE was exact only by cancellation |
| S3: Static / Effect Spore ability (`HitFromAtkAnimation+0xa` -> MoveEnd -> ApplySecondaryEffect -> `MoveEffectParalysis`) | about 10 rows the engine skips | s2 si35 (-3 / -2 / -2) | not changed (residual) |
| Thunder Wave / Stun Spore / Glare | status move: the PRZ is the move's own effect | labs `b4m-thunderwave`, `b4m-stunspore`, `aud260-glare` already 0 mass | unchanged |

### Experiments (9 ON seeds 2 165 830 1914 2230 2741 3738 5569 8612, `t2sub.sh`)

| edit | subset ON mass |
|---|---|
| base | 987 |
| B: `STRINGID_PKMNISPARALYZED` into `ACTION_TRANSITION_NEXT_PRINTS` | 1,005 (alone it is worse: the message lands right, the SE does not) |
| C: B + ON head hold lead 1 (`PRE_MOVE_PARALYSIS_STATUS_ANIMATION_LEAD_ROWS`) | 977 |
| D: C + PRZ status-animation age 0 (`statusAnimationScriptAge`) | 914 |
| E: D + hp tail 7 before a neutral-hit PRZ secondary (`paralysisSecondaryNext`, like `HP_CONFUSION_SECONDARY_TAIL_FRAMES`) | 893 |

The message-start lead and the animation age land together: B and C alone move toward the ROM only on the message, D / E move the SE.

### Recipe: `tools/integration/prz1/recipe.patch` (src only, 80 lines, `git apply` clean on `9d4c836d1`)

**LANDED by prz2** (`d109585cd`; `git apply` clean on `c2cdbf4a3`, which already carried fpl3's Focus Punch change in the same files; the new constants were moved above the pmk1 comment).

1. `ACTION_TRANSITION_NEXT_PRINTS` += `STRINGID_PKMNISPARALYZED` (both scenes).
2. `PRE_MOVE_PARALYSIS_STATUS_ANIMATION_TIMING` (hold 64 + 1) for `BattleScript_MoveUsedIsParalyzed`, Scene ON only.
3. `statusAnimationScriptAge`: `PRZ` joins SLP / CONFUSION / INFATUATION at age 0.
4. `HpLeadRows.paralysisSecondaryNext` and `paralysisNext` in `applyHpHitTails`: tail 7, ON only, when the next command (after an optional `status`) is the PRZ `status-animation`.

The new constants sit between the pmk1 doc comment and the in-love constants (cosmetic; move them when applying).

### Results

| | base | recipe |
|---|---|---|
| T2 ON (25 seeds) mass / exact | 2,500 / 4,509 | 2,406 / 4,517 (-94 mass, +8 exact) |
| T2 OFF (24 seeds) mass / exact | 353 / 950 | 353 / 950 (unchanged) |
| PRZ SE 119 windows on the 9 seeds | 25 offsets | 17, every one within 3 rows of the ROM |

The t2k14 estimate was -90 .. -190 ON; this recipe takes the low end (-94). Labs (`labCompare.sh --scene auto --match-damage`, 13 candidate labs, before in `lab-base`, after in `lab-after`): only `chs1-prz-short-on` moves (PRINTS mass 13 -> 1, exact 1 -> 2; SE mass stays 0); the other 12 are identical (Thunder Wave / Stun Spore / Glare / Thunderbolt / Body Slam / Thunder / hcr2 / btn2-static 0 mass; `bht1-status-{pfirst,ofirst}-on` stay at the earlier 114, a damage-roll difference, not this path).

### Tests the recipe moves (**LANDED by prz2**: the PRZ exception below) (the other 32 targeted files in the PRZ / transition / hp-tail neighbourhood pass: 778 tests in 34 files, 2 fail)

- `tests/sa125StatusAnimationCommand.test.ts` "each status-animation command sits at its receipt ...": unanchored 35 -> 41 (limit `< total / 5` = 35), anchored 181 -> 175.
- `tests/sag130StatusSeGate.test.ts` "every gated class lands its following print on the ROM row": unanchored 18 -> 35, anchored 186 -> 169 (limit 33.8).

Cause: both anchor an ON span to the same OFF span by command `shape` (frames included). The recipe adds ON-only frames on purpose (hold lead 1 on the PRZ head, tail 7 on the hp before a neutral-hit PRZ), so those spans no longer match. Loosening the ratio (`/ 4`) is not enough: the classes `PRZ|STRINGID_PKMNISPARALYZED|player` and `hit-secondary|PRZ|player` then fail their coverage asserts because every window of them is unanchored. The fix when the recipe lands is a PRZ analogue of `cfa1PreMoveConfusionRows` / `tnl1MoveInflictedRows` in both tests (subtract the ON-only rows before matching shapes).

### Residuals

- S3 Static (s2 si35, 7 mass): needs about +10 rows before the PRZ; the ROM skips `HitFromAtkAnimation+0xa` / MoveEnd / ApplySecondaryEffect, the engine has no event for them. Not tried: one window, and a new hp tail would need the ability provenance.
- s2230 si3 +2 / si7 -1, s5569 si33 five SE at -1, s8612 si29 / si37 +1 each: D4-sized remainders.
- s2230 d1 Bounce +3 (S4) is untouched.
- Item-chain `gen:152` carry (s1914 si9, s2230 si3) remains the bigger part of those windows.

### Files

`tools/integration/prz1/t2sub.sh` (re-score a T2 subset), `recipe.patch`. Evidence under the git-ignored `.integration/evidence/prz1/` (`base`, `e1`, `full-on`, `full-off`, `lab-base`, `lab-after`, `wip-*.patch`). No new labs were added: `chs1-prz-short-on` and the existing Thunder Wave / Stun Spore / Glare / Static labs already cover the paths.

## fbs1: **[LANDED by fold1]** FRZ / BRN secondary-effect status animation first SE (t2k14 Next item 1): labs prove it; land the one-line recipe (measurement only; engine frozen at `5f8e02d71`, src / tests at `9d4c836d1`)

**Answer: yes, the first SE of the secondary Freeze / Burn animation is at age 0, and the labs prove it once the lab has the T2 shape (an effectiveness message in front of the secondary). Recipe: `tools/integration/fbs1/recipe.patch`** (`git apply` from the repo root; one return line in `statusAnimationScriptAge()` + its two comments; applies clean on `9d4c836d1`). T2 ON 2,500 -> **2,483** (exact 4,509 -> 4,511, 0 / 0 missing / extra), OFF 353 / 950 **unchanged**. Moves no test (below).

### Labs (new, `tools/battle-lab/fbs1-*` / `fbs1e-*`, 32 files; made by `tools/integration/fbs1/makeLabs.py`)

A level-50 Dunsparce with Serene Grace (the 10 % chance doubles) uses Ice Beam / Blizzard / Flamethrower / Fire Blast once on a level-50 target; the other side is the target with Seismic Toss; one turn, 1,100 frames. Both sides attack (player / opponent), both scenes. The proc is a ROM RNG outcome: `romSeek.py` searches the lab `seed` (ROM oracle, ~2.4 s per seed; the player labs proc at seed 14, the opponent labs at seed 1; ON and OFF agree), `engineSeek.ts` the `ENGINE_RNG_SEED` whose engine run hits the target for the ROM's first-hit damage and procs the same status (`seeds.sh`; ON 89 player / 42 or 122 opponent; list in `engineSeeds.txt`), `run.sh` runs `labCompare.sh` per lab with that seed (`DAMAGE ... same` in every lab).

- `fbs1-*`: target Chansey (Normal): **no effectiveness message** in front of the secondary.
- `fbs1e-*`: target Vileplume (Grass / Poison): Ice and Fire are super effective, so the message and its hold sit in front of the secondary, as in T2 s97 d10 / s1028 d12.

### Result (ENG - ROM of the first status SE; SUMMARY mass = labCompare, ON; every lab 0 missing / 0 extra)

| lab set | base (age 7) | recipe (age 0) |
|---|---|---|
| `fbs1e` Ice Beam / Blizzard, 4 labs (FRZ SE 137, then 242) | SE **+7 / +6**; mass 13 / 14 / 13 / 13 | SE **0 / 0**; mass 1 / 0 / 1 / 1 (the one offset row is the second SE) |
| `fbs1e` Flamethrower / Fire Blast, 4 labs (BRN SE 144) | SE **+7**; mass 7 / 7 / 7 / 7 | SE **0**; mass 0 / 0 / 0 / 0 |
| `fbs1` Ice Beam / Blizzard, 4 labs | SE **+2 / +1**; mass 4 / 4 / 3 / 2 | SE -5 / -5 (-6 / -7); mass 10 / 10 / 11 / 14 |
| `fbs1` Flamethrower / Fire Blast, 4 labs | SE **+2**; mass 7 / 7 / 7 / 7 | SE -5; mass 10 / 10 / 10 / 10 |

Why the two shapes differ, and why the recipe is still right: the ROM plays the first SE on the `MoveEffectFreeze+0x2` / `MoveEffectBurn+0x2` script row plus the table row (Freeze 0, Burn 3: s97 d10 `+0x2 ex2` 879 = SE 137 879; fbs1e Burn `+0x2` 847 -> SE 144 850), i.e. age 0 of the engine's status-animation command. The engine's command starts on that row after an effectiveness message (fbs1e and both T2 windows: print / command offsets 0), so the old age 7 is +7 there and the edit makes it 0. In the `fbs1` (no-message) labs the engine's `status` command starts **5 rows early** (ROM: the hit's hp bar -> `MoveEffect+0x2` takes 44 rows for 36 hp of 325, engine 37; the print after the status is also -5 / -6 / -8, and the end-turn burn tick -5), so the old age 7 hid a carried -5 as +2: the edit exposes that carry (SE -5 = the following print's -5), it does not add error. Relative to the carry the SE is 0 after and +7 before in all 16 ON labs. That no-message start gap (hp -> secondary status with no effectiveness message in between: engine 5 rows early ON; OFF -7 on the print after a secondary burn, `fbs1-flamethrower-*-off`; `fbs1e` OFF print -2) is a separate hp-bar / status-start item, not in T2 (the two T2 windows both follow a message); not chased.

**Scene OFF:** the ROM plays no status-animation SE at all (the `fbs1` / `fbs1e` OFF labs: ROM 2 SE = the two hits, ENG 2, mass 0; 16 labs), the engine has no `status-animation` command there (`status` + `status-icon` only), so `statusAnimationScriptAge()` never runs: the recipe cannot move OFF (T2 OFF 353 / 950 before and after, 24 seeds).

### Primary-status controls (`controls.txt` / `controls.sh`, 25 labs, ROM captures reused): base vs recipe SUMMARY and PRINTS lines **identical in all 25**

Will-O-Wisp (`etp1-willowisp{,3}-{on,off}`, `aud260-willowisp-{opponent,player}-on`, `gsp3-willowisp-{foe,player}-on`, `gsp3-willowisp-player-off`: mass 0, exact), Toxic / Poison (`etp1-toxic{,3}`, `etp1-poison`, `aud242e-toxic-player-on`, `gsp3-toxic-{foe,player}-on`, both scenes where present: mass 0), Thunder Wave (`etp1-twave-{on,off}`, `b4m-thunderwave-player-on`: the standing 1 missing / 4 extra Thunder Wave rows, unchanged), `hpf4m-{burn,poison,toxic}-on` (unchanged, standing large residuals of that lab family), `aud242b-flamethrower-{opponent,player}-on` (no proc, 3 / 3 exact). Will-O-Wisp's Burn stays at age 0 through the B4 body rule and the end-turn tick through `END_TURN_STATUS_DAMAGE_LABELS`; Poison / Paralysis are not in the list.

### T2 and tests

- T2 (`rescoreAll.sh` per scene, RESCORE_SCENES split): ON **2,500 -> 2,483**, exact 4,509 -> 4,511; the cells: SE 137 29 -> 22, SE 242 7 -> 0, SE 144 7 -> 4 (t2k14), no id worse; OFF 353 / 950 identical.
- Tests: no test file moves. Run with the recipe applied: the 23 test files that mention `statusAnimationScriptAge` / `STATUS_ANIMATION_*` / `Status_Burn` / `Status_Freeze` / `"BRN"` / `"FRZ"` / `moveAnimSounds` (350 / 350), the aud242l / aud260 / aud242f / seg127 / aud245 sound tests plus the etp1 / gsp3 / Will-O-Wisp test files (29 files, 2,358 passed / 18 skipped), and without it, with the 32 new labs in place, the 9 test files that read `tools/battle-lab` by directory (134 / 134). No lab test pins the old +7.

### Tools / check

`tools/integration/fbs1/`: `makeLabs.py` (the labs), `romSeek.py LAB [max] [first]` (ROM seed that procs), `engineSeek.ts LAB DAMAGE FRZ|BRN [max]` + `seeds.sh seek.txt...` (engine seed), `engineSeeds.txt` (the 32 seeds), `run.sh OUTDIR SEEDS [filter]` (labCompare per lab with its seed), `controls.{sh,txt}`, `recipe.patch`. Evidence (git-ignored): `.integration/evidence/fbs1/` (`base/`, `edit/`, `ctl-base/`, `ctl-edit/`, `t2edit/`, seek files, summaries). The scratch edit was applied to `src/engine/moveAnimSounds.ts` and reverted; `git diff 9d4c836d1 -- src tests` is empty. `npm test` was not run (banned by the step; the targeted test files above were run instead); `npm run build` was not run either (no src change is committed).

## wsh3: **[LANDED by fold1]** Wish Comes True heal SE (t2k14 Next item 3): a lead behind a message tail, measured; the hp-tail windows are a different, unsolved term (measurement only; engine frozen at `5f8e02d71`, src / tests at `9d4c836d1`)

**Answer: the -4 / -5 windows (s3738 d4 / d12 / d22 / d26) are all behind a message tail; a lead of 5 on the Wish SE in that shape alone takes them to 0 / +1 and moves no lab. Recipe: `tools/integration/wsh3/recipe.patch`** (`git apply` from the repo root; one constant + a 4-line predecessor test in the `WISH_HEAL` branch of `emitGeneralAnimSounds`, `moveAnimSounds.ts`; checked to apply on `9d4c836d1`). T2 ON **2,500 -> 2,468** (exact 4,509 -> 4,513, 0 / 0 missing / extra; the whole delta is `move-animation SE` 2,002 -> 1,970), OFF 353 / 950 **unchanged** (Wish heal is a Scene ON `general-animation` only). The t2k14 estimate was about -50: the hp-tail window (d30, -10, mass 20) is not covered (below), so the ceiling of this recipe is -32 of the 56.

### What precedes the Wish heal (engine commands before the `WISH_HEAL` command, `wishPred.py` on the t2k14 cmdtrace; ROM rows from the probes)

| window | engine predecessor (sprite-visibility pair skipped) | engine cmd - ROM `MoveEnd` | ROM `WishComesTrue+0x0` - `MoveEnd` | ENG - ROM SE 140 / 179 (step) | mass |
|---|---|---|---|---|---|
| s3738 d4 | `message` (after the hit's hp) | 0 | 9 | -5 | 10 |
| s3738 d12 | `message` (Follow Me, then a move that missed) | +1 | 9 | -4 | 8 |
| s3738 d22 | `message` (after the hit's hp) | 0 | 9 | -5 | 10 |
| s3738 d26 | `message` (Wish's failure print) | 0 | 8 | -4 | 8 |
| s3738 d30 | `hp` (b1, 65 > 37, min 28) | -5 | 9 | **-10** | 20 |
| s3738 d6 | `hp` (b1, 131 > 122, min 28) | +14 | 9 | **0** | 0 |

ROM side: `MoveEnd+0x0` -> `WishComesTrue+0x0` is 8 .. 9 rows, `+0xd` (playanimation) 2 rows later, and **SE 140 is `WishComesTrue+0x0` + 37 in every window except d6** (d4 660 -> 697, d12 503 -> 540, d22 580 -> 617, d26 442 -> 479, d30 542 -> 579; SE 179 is +75 behind it). The engine plays SE 140 at its command + 41 (`WISH_HEAL_SCRIPT_AGE` 6 + script row 35). The labs put the ROM SE at command + 42 (`wsh2-wish-opp-on`: command 1623, ROM SE 1665, ENG 1664), i.e. the lab's command sits at `MoveEnd` + 4 / `WishComesTrue` - 5. Behind a message tail the T2 engine command sits at `MoveEnd` + 0 / + 1 (`WishComesTrue` - 8 .. -9), 4 .. 5 rows earlier than in the labs: the offset is the command's start, not the age, so a lead keyed on the predecessor is the lab-safe shape (the labs are hp-tail ones).

### Recipe and result

`WISH_HEAL_MESSAGE_TAIL_LEAD = 5`; in the `WISH_HEAL` branch, walk back over `sprite-visibility` commands in the same segment and, if the command before them is a `message`, play the SE at age `WISH_HEAL_SCRIPT_AGE + 5` instead of 6. Scratch-measured per lead (s3738 only, `prz1/t2sub.sh`, ON): base mass 169, lead 4 -> 137, lead 5 -> 137 (the four windows are -5 / -4 / -5 / -4, so 4 and 5 leave the same 4 mass: 5 is picked for the two hit-then-message windows; d12 / d26 end at +1). Full ON rescore with lead 5: **2,468**.

- Labs touched: none. The six Wish labs (`aud242k-wish-player-on`, `etp1-wish-on`, `wsh1-wish-on`, `wsh1b-wish{dig,sub}-on`, `wsh2-wish-opp-on`; `labCompare.sh --scene auto --match-damage --reuse-rom --rom-from .integration/evidence/t2k14/lab-wish`) have identical SUMMARY lines before and after (mass 4 / 6 / 6 / 24 / 7 / 6; the SE 140 / 179 rows stay -1; `DAMAGE same` in all six). Their engine predecessor is an `hp` command, so the branch never fires.
- Tests it would move: none. With the recipe applied, the 19 test files that mention `WISH_HEAL` / `WishHeal` / `wsh1` / `aud242k-wish` / `emitGeneralAnimSounds` / `moveAnimSounds` (1,961 passed / 18 skipped) and 26 aud242 / aud249 / aud250 / aud26x / etp / hit2 / fcm test files (285 / 285) pass. `npm test` was not run (banned by the step).

### Not solved: the hp-tail windows (d30 -10, d6 0)

Both are `hp` (b1, `minimumFrames` 28) -> sprite-visibility pair -> Wish, yet d30 is -10 and d6 is 0 (and the labs, also hp-tail, are -1), so **no rule on the previous command separates them**; a lead of 10 behind an hp tail fixes d30 (-20 mass) and breaks d6 (+20): net 0, not landed. What differs is the hp bar's ROM duration, which the engine's fixed 28 rows does not follow: `HitFromAtkAnimation+0x8` ex2 -> ex0 is 29 rows for 28 hp (d30), 10 rows for 9 hp (d6, ROM `+0xa` 525 against the engine's command start 543), so the engine's Wish command is 9 rows ahead of the ROM's `MoveEnd` in d30 (-5, with `WishComesTrue` - 14) and 14 rows behind it in d6 (+14). In d6 the ROM's SE is also 9 rows later after the playanimation row (`+0xd` ex2 542 -> SE 586 = +44 against 35 in the other five windows; unexplained, the script rows between are the same). That makes d6's 0 a coincidence of two opposite errors (late hp tail +18, later ROM SE -9 ... net 0 against the aligned hit SE), so a Wish-only fix there would be wrong; the real term is the hp bar duration after a b1 hit (every later row in those windows carries it), which is a separate item. Probe: `wsh3/p/on/3738-d6.cmp.txt` (new; the other five are the t2k14 probes).

### Tools / check

`tools/integration/wsh3/`: `recipe.patch`, `wishPred.py CMDTRACE.json` (the predecessor listing above). The T2 subset run is `tools/integration/prz1/t2sub.sh OUTDIR on 3738` (9 s). Evidence (git-ignored): `.integration/evidence/wsh3/` (`base/`, `wl4/`, `wl5/` subset runs, `t2/` ON and `t2off/` OFF full rescores with the recipe, `lab-after/`, `p/on/3738-d6.cmp.txt`). The scratch edit was applied to `src/engine/moveAnimSounds.ts` and reverted; `git diff 9d4c836d1 -- src tests` is empty. `npm run build` was not run (no src change is committed).

## sbr1: **[LANDED by fold1]** Scene OFF loss recall after a Shell Bell KO (t2k14 Next item 5): recipe, T2 OFF 353 -> 339 (measurement only; engine frozen at `5f8e02d71`, src / tests at `9d4c836d1`)

Cause (not a hp-hold shape difference, and the lab is not evidence for the recall): `fnt2-shellbell-ko-off` is exact only because it **ends at the faint SE** (3 SE: two hits and the faint, no recall; the lab has no loss tail), so it never exercised the recall lead. In both T2 windows (OFF s1914 d13, s2230 d23) the opponent's Shell Bell holder KOs the player's last mon, and the engine picks the recall's lead in `lossRecallSwitchOut` (`battleResolutionPresentation.ts` ~4079) from the events between the last `faint-animation` and the `switch-out`. The aud252 item-chain rule (lead 20) looks for an `animation` event (the ON `playanimation` of the Shell Bell heal). **Scene OFF has no such event**: the events there are `faint-animation, set-battler-status-data, message (FaintTarget), 2x set-battler-sprite-visibility (MoveEnd), message, health-bar-update, hp-change (all BattleScript_ItemHealHP_Ret), sprite-visibility (LocalBattleLostPrintTrainersWinText)`, so the chain test is false and the plain target-faint lead 24 applies (the debug print of exactly those event lists for both seeds). The OFF heal path is message + hp only, with the animation skipped, so its script rows between `ItemHealHP_Ret+0x1a` and `GiveExp` are not 20 + a printed animation but about 17 from the command to the dispatch.

ROM rows (t2k14 probes): `GiveExp+0` -> SE 15 is +18 (s1914: 845 -> 863) and +19 (s2230: 623 -> 642); the engine's SE is at command + lead + 2, so lead 16 gives 0 / -1 and lead 17 gives +1 / 0 (equal mass; 17 chosen, the t2k14 estimate).

**Recipe** (`tools/integration/sbr1/recipe.patch`, 3 lines in `battleResolutionPresentation.ts`): `LOSS_RECALL_ITEM_HEAL_LEAD_FRAMES = 17`, and in `lossRecallSwitchOut` after the `animation` test: any event with `provenance.sourceLabel === "BattleScript_ItemHealHP_Ret"` between the faint and the recall returns that lead. ON is untouched (its Shell Bell chain has the `animation` event and keeps 20); the explosion / end-of-turn / target-faint leads are untouched.

| | before | after |
|---|---|---|
| s1914 + s2230 OFF (t2sub 2 seeds) | exact 45, offset 25, mass 50 | exact 46, offset 24, mass 36 |
| T2 OFF, 24 seeds (`rescoreAll.sh`, t2n) | exact 950, offset 183, **mass 353** (battle-controller SE 251) | exact 951, offset 182, **mass 339** (battle-controller SE 237) |
| T2 ON | not run: the recipe cannot reach ON's chain (the `animation` test returns first) | unchanged by construction |

-14 against the -15 estimated (the two SE 15 rows go +9 / +8 to +1 / 0; one row of the 16 in the windows' tail does not move).

Lab check (`labs.sh`, 8 OFF labs, base vs recipe, SUMMARY lines **identical in all 8**): `fnt2-shellbell-ko-off` 3 / 0 mass 0; `issue129-shellbell-ko-heal-off` 4 / 1 mass 39 and `-control-off` 2 / 3 / 1 extra mass 41 (the standing damage-roll differences); `lrm1-loss-targetfaint-off` 8 / 1 mass 79; `aud241c-loss-off` mass 10,675 (standing, unrelated); `loss-terminal-explosion-dusclops-off` 5 / 3 mass 18; `etp1-` and `hie1-shellbell-off` mass 0. No existing lab ends in a loss after a Shell Bell KO, so none proves the recall lead: the evidence is the two T2 windows. **Open: a loss lab (opponent Shell Bell holder KOs the player's last mon, Scene OFF) to pin 17 beyond two ROM rows; the +18 / +19 spread (1 row) is the same ItemHealHP print-gap noise as the t2k14 item-SE offset 19 vs 13.**

Tests it would move: none. With the recipe applied, green: 11 files that mention the loss recall (`aud241cBattleEndSounds`, `aud252LossBallOpen` (both loss seeds' ON item chain stays 20), `audioProbeFixtures`, `aud252DoubleTeamStatSe`, `battleScriptFaintedActionsOrchestration`, `factoryVoluntarySwitchSeam`, `aud252EndTurnSounds`, `factoryBattleScriptFullTurnDecision`, `presentationStringTerminalSeamLoss`, `lrc1LossRecall`, `hdl1HeadEndOfBattleLines`: 1,793 / 1,793, 18 skipped), the 25 test files that mention `ItemHealHP_Ret` / Shell Bell (241 / 241), and `randomRoundSoak` (64 / 64). `npm test` was not run (instructions).

Tools: `tools/integration/sbr1/{t2sub.sh,labs.sh,recipe.patch}`. Evidence (git-ignored): `.integration/evidence/sbr1/` (`t2base/`, `t2after/`, `base/`, `after/`, `dbg/`, `lab-base*`, `lab-after/`). Apply with `git apply tools/integration/sbr1/recipe.patch` from the repo root. The scratch edit is reverted: `git diff 9d4c836d1 -- src tests` is empty.

## rar1: **[LANDED by fold1 (Scene ON only)]** rain-continues SE after a Roar (t2k14 Next item 4): the "dragged out!" press lands one pulse early; recipe, T2 ON 2,500 -> 2,483 (measurement only; engine frozen at `5f8e02d71`, src / tests at `9d4c836d1`)

**Cause (not the weather command, not the switch-in send-in tail).** In s2 d11 the ROM's `BattleScript_RainContinuesOrEnds+0x0` -> SE 127 is 94 rows in every window (swt1 s2 d10 843 -> 937, s8612 d4 1245 -> 1339, t2k14b s2 d11 638 -> 732) and the engine's `general-animation` command -> SE is the same 5 rows; what moved is the engine's rain message: it starts at 610 against the ROM's 638 -> 28 rows early (8 .. 11 in the exact windows). Walking back: the send-in chain is exact (engine SE 15 431 / ROM 432, SE 90 580 / 581, the "dragged out!" message command at 583 = ROM `TrainerBattleForceOut+0xb` 583), but the **press that dismisses "Blastoise was dragged out!" (SE 5) is the engine's 608 against the ROM's 625: exactly one harness press period (the frozen trace is A + 16 idle = 17 rows)**. The ROM's printer accepts a press only from print row + glyph count (btn2: `GATE_ACCEPT_LEAD_ROWS`, "dragged out 319 = 292 + 27" in the roar lab); the message here has 26 glyphs, so the ROM accepts from 583 + 26 = 609 and misses the 608 pulse; the engine's `typedRows - 1` accepts at 583 + 25 = 608 and takes it. In the lab the engine's message command starts one row after the ROM script row (so the same formula is exact there); in this T2 window it starts on it. The rain message (engine 610 -> 627), the rain command (710 -> 727) and the SE 127 (715 -> 732) all follow the press 17 rows later: ROM 732 = engine 732.

**Recipe** (`tools/integration/rar1/recipe.patch`, `git apply` from the repo root; checked to apply on `9d4c836d1`): one line in the message command build of `projectBattleResolutionCommands` (`battleResolutionPresentation.ts` ~7084): `...(payload.messageId === "STRINGID_PKMNWASDRAGGEDOUT" ? { leadFrames: 1 } : {})` (typed rows + 1, so the acceptance moves to 609), plus the `randomRoundSoak.test.ts` re-pin below.

| | before | after |
|---|---|---|
| s2 d11 window (`rar1/p/on/2-d11.cmp.txt`) | SE 5 608 / 625 (-17), rain msg 610 / 627, SE 127 715 / 732 (-17) | SE 5 625 / 625, rain msg 627 / 627 (ROM `+0xb ex0` 627), SE 127 732 / 732 |
| T2 ON, 25 seeds (`t2on.sh`, t2n) | exact 4,509, offset 1,368, **mass 2,500** (move-animation SE 2,002) | exact 4,510, offset 1,367, **mass 2,483** (move-animation SE 1,985); 0 / 0 missing / extra |
| T2 OFF | not run: the drag's message is in both scenes but the Scene OFF press grid / rows were not measured here (etp1 / subp1m OFF labs are unchanged, below) | unknown |

Only seed 2 changes (every other ON `cmp.json` row set is identical; seed 2's later ROM-driven anchors move 17 rows with the press). **-17 against the -23 t2k14 estimated**: s2 d12's -6 is not probed here and its ROM rows were not read: the recipe leaves its mass unchanged (seed 2 changes only by the d11 SE and the 17-row anchor shift), so it is a separate term.

**Labs** (`tools/integration/rar1/labs.sh`, `labCompare.sh --scene auto --match-damage --reuse-rom`; 16 Roar / Whirlwind drag labs, base vs recipe, SUMMARY lines **identical in all 16**): `cry1-roar-{jynx-player,pidgey-opp,pidgey-player}-on` mass 1 / 2 / 1, `etp1-roar-on` 1, `etp1-whirlwind-on` 1, `etp1-{roar,whirlwind}-off` 0, `subp1m-roar-{on,off}` 35 / 1, `mechanic-roar-{opponent,player}-houndour-*` 34 / 35, `mechanic-whirlwind-*` 711 / 147, `prep11-roar-alt-vaporeon` 35, `prep11-whirlwind-alt-beautifly` 141, `issue84-whirlwind-opponent-recall-off` 1 (the standing mechanic / subp1m rows are the old lab-ROM differences, unchanged). The labs compare SE / cry rows only, so the lead is **not** pixel-checked: `leadFrames` also delays the first glyph by one row; if a pixel lab on the dragged-out box exists it would move by one row. A form that delays only the acceptance (not the glyphs) would avoid that but needs a new command field.

**Tests it would move: one, re-pinned in the patch.** `tests/randomRoundSoak.test.ts` "a winning seed genuinely chains through >= 2 full round wins (carry >= 14)": seed 19 now carries 7 (the usual press-phase pin; the soak's presses move with any message length). Re-scanned seeds 0..49 (`tools/soak/randomRoundSoak.ts --policy winning --max-rounds 3 --render-every 0 --seeds 0:50 --parallel 4`, evidence `rar1/soakscan.txt`): seeds 4, 14, 16, 46, 47 carry 14, **seed 4 pinned** (patch passes the file: 64 / 64). The other 96 files that mention DRAGGED / ROAR / WHIRLWIND / `TrainerBattleForceOut` / etp1 / msg2 / snr1 are green with the recipe (2,398 / 2,399 before the re-pin). `npm test` was not run (instructions).

**Open:** (a) a one-row glyph delay vs acceptance-only form (above); (b) the real root is that the engine's message command and the ROM's script row differ by 0 in T2 and 1 in the lab, so one more dragged-out T2 window with a different glyph count (name length 8 .. 11) would confirm the +1 (only s2 d11 is a ROM-probed drag in the current T2, and s2 d10 in the older swt1 probe is exact at 830 / 830 with its different name length); (c) s2 d12 -6.

Tools: `tools/integration/rar1/{t2on.sh,labs.sh,recipe.patch}`. Evidence (git-ignored): `.integration/evidence/rar1/` (`p/on/2-d11.cmp.txt` after, `t2after-on/`, `lab-after/`, `lab-base/`, `lab-base.sum`, `soakscan.txt`, `scratch.patch`). The scratch edits are reverted: `git diff 9d4c836d1 -- src tests` is empty.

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
5. **ON per-move body constants** (class 07a, mostly new moves): OVERHEAT SE 147 -3 (7 windows, 93, plus the hit +3 and OFF / ON stat 245 -3 .. -7: s235 d2 / d4 / d10, about 230 across), SCARY_FACE -4 (120), CROSS_CHOP -5 / -7 (62 ON + 21 OFF), SLUDGE_BOMB -3 (57), SHADOW_BALL -3 (98, also T2X s520 d4), SCREECH -7 (33), CRUNCH -10 (27), DOUBLE_EDGE -6 (18), EARTHQUAKE -5 / +6 after DIG (about 15), Dig +15 (12). Site: `moveAnimSounds.ts` per-move body lead tables (T2's 07a family: new moves, not a new kind). Expected delta: ON -500 .. -700 if the table rows are fitted from the ROM; OFF about -40 (Overheat stat 245, Cross Chop hit SE 14).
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
3. **ON Brick Break -> second move chain 59 early** (s3762 d24: 434 own; Brick Break windows elsewhere are only -1 / -2, 48 total). ROM rows above (`BrickBreakAnim` 40, `Pausex20` 41 .. 74, `DoHit` 76 .. 118, `MoveEnd` 185 -> `HitFromAtkAnimation` 237); engine's Shadow Ball command is at 178. Suspected site: the Brick Break script's screen-break (`BattleScript_BrickBreakAnim` / `Pausex20`) row counts in `battleResolutionPresentation.ts` / the live Brick Break adapter. One window: confirm with a Brick Break lab first.
4. **ON s1397 first rows -9** (Shadow Ball d17 / d29, Psychic d24 / d32, Calm Mind d10 / d14 / d22: 343 own over 7 windows, one seed, three moves): same shape as item 2 (state-dependent, not per move); check with item 2's lab work.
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
- **Struggle second-action windows: ON SE 162 / 141 / 13 -22 (d65 / d67 / d69), -17 (d71), -9 (d57 .. d63).** OFF has the same windows (-18 / -10, 181 mass), so this is NOT the sound clock: it is the START of the second action. d65 probe: the foe's subbed Struggle is exact (+2); the recoil print ends 6 early (ENG 440 / ROM 446); then the ROM spends 18 rows from `RecoilEnd` to the next `HitFromAtkString` (`MoveEnd` 448, next `EffectRecoil` 456, print 464) while the engine's next message starts at 442, so every row of the player's Struggle is -22. d57 is the same shape after a failed Attract (`ButItFailed` ends 180, engine's Struggle print 187 vs ROM 196, -9). Next: a lab with two consecutive actions where the first ends in a recoil / failed-print tail (not a sound-clock term; same family as the chb1 / plk1 inter-action gaps, kept out of this step).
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

## chb1: Scene ON first charging turn, the opener's E - 2 rows before the print (ISSUES #219 side lane) [SUPERSEDED in placement by chb2: the rows now sit BEFORE the empty box, see the chb2 section at the end; the glyph results below stand]

**Landed (commit 5441b1edf, `battleResolutionPresentation.ts` + `battleResolutionPresentationRender.ts`, Scene ON only).** One source-derived term replaces the per-move early residuals of the trb1 Goal 2 paragraph (Bounce -8, Dive -7, Solar Beam -7, Fly -5, Sky Attack -2 and the Dig -8 of the bdt1 labs). `BattleScriptFirstChargingTurn` runs `printstring STRINGID_EMPTYSTRING3` (the opener), `ppreduce`, `attackanimation`, `waitanimation`, then `printfromtable` (+0x26, the glyph). The ROM's `gAnimScriptActive` falls and the glyph follows E - 2 instruction rows later (probe rows, Solar Beam lab: A falls at 148, glyph at 155), where E is the kernel instruction count of the opener in the charge script (Bounce / Dig 10, Dive / Solar Beam 9, Fly 7, Sky Attack / Razor Wind 6). The engine presented none of those rows (chg2's `soundAgeLeadFrames = 16 - E` fixes only the sound clock; chg3's `chargeChainCarry` re-added E - 2 rows AFTER the glyph, which hid the early print from the later rows). New `BattleMoveAnimationTiming.chargeTailRows` (= E - 2, from `chargeTurnChainRows`) is presented after the charge body (minus the body's post rows: Sky Attack nets 2) by `liveMoveHitTailRows`, and when it is presented the chain carry is dropped (the two were the same rows). Not applied: Scene OFF (NO_ANIMATIONS), a charge after a modelled action (Case 2, `playerChargePrintAfterModelledAction`: glyph already exact), a substitute swap, Razor Wind (the gap-print class already carries its rows).

**Labs (Scene ON, `labCompare.sh --match-damage`, first-glyph `BattleScriptFirstChargingTurn+0x26`, ENG - ROM before -> after):** player Bounce -8 -> 0, Dive -7 -> 0, Solar Beam -7 -> 0, Fly -5 -> 0, Sky Attack -2 -> 0 (Razor Wind 0 -> 0); opponent the same set (6 / 6); `bdt1-dig-player-on` / `-opponent-on` Dig -8 -> 0 (print 244, the following rows with it). The later prints that inherited the offset (`PrintMoveMissed`, `EffectLevelDamage`) are exact too. Print-row mass (the PRINTS lines): player chg2 six labs 574 -> 502, opponent six 88 -> 30; SE rows unchanged (the sound clock was already exact: Bounce 4 / 6, Dive 6 / 2 ...). The dig / chg4 / t13b / ttb1 labs that charge after another modelled action stay identical (chg4-dig-lightscreen 15 exact, t13b-dig-foe-sand 8 exact, ttb1-kc-fly mass 4). Skull Bash (130): the Scene ON lab (`.integration/evidence/chb1/chb1-skullbash-{player,opponent}-on.json`, the bdt1 Dig lab with move 130) is NOT measurable: the engine presents a `stat` command (the Defense raise) where the ROM prints the charge glyph (ENG 70 vs ROM 159), 7 ROM SEs missing; left.

**Corpora (RESCORE_SCENES=on, `soundScoreboard.py` TOTAL mass, before -> after):** T2 1,921 -> 1,921, T2Z 1,915 -> 1,915 (both 0 missing / 0 extra), T2X 1,485 and T2Y 1,156 after (equal to the trb1 after values; I did not regenerate a T2X / T2Y base). The tail is applied in the replay windows (instrumented: 6 times on s8108, 3 on s3738, 1 on s2230) but the scored sound rows do not move: the ROM-driven replay cadence re-anchors every row after the print, and the print itself is not a scored row. The gain is lab-only (prints), no corpus is worse.

**Census 0..199**, `lsd194Census.sh` + `rst197CensusDelta.py --digest`: Scene ON eventsDigest + error identical 200 / 200 (47 battles' command timings changed, type sequences 0), Scene OFF identical 200 / 200 and byte-identical shards 2 / 2.

**Tests.** 227 importers / soak / lbrd / ais2 / ais5 / hse2 / snd1 / aud252 / aud248 / sa125 / sag130 files pass after the re-pins below; `typecheck` clean; `test:gate` 361 files / 2,851 tests green; `build` green. Re-pinned (each read from Received): `liveDigAdapter` first Dig body 198 -> 206 and the later Dig body 195 + extra -> + 8 (ROM print 244 vs 236 on the bdt1 lab); `liveFlyBounce` charge bodies +5 (Fly) / +8 (Bounce) (chg2 Fly 89 / Bounce 113); `liveSelectorsMoveAdapters` Solar Beam charge body 108 -> 115 (chg2 Solar Beam 156); `liveQ2Adapters` Sky Attack seed 244 charge body +2 (seed 376 charges after Thunder Wave: unchanged); `chg161ChargeTurnPrint` and `trn181ActionTransitionOn` Scene ON residuals Dig 0 -> 8 and Solar Beam 0 -> 7: those two measure the glyph from the ROM's box row (the empty print, which has no glyph and no sound), the engine's box starts E - 2 rows before the ROM's opener, so the box-relative residual becomes exactly E - 2 while the absolute glyph rows are exact on the labs above. `tests/helpers/iu120Rows.ts` gained `CHB1_CHARGE_TAIL_ROWS` (91: 8, 340: 8, 291: 7, 76: 7, 19: 5, 143: 2); `iu120RowsMirror` passes.

**Goal 2 (class 07a per-move SE constants): measured, NOT landed (no shared source-named term).** Damage-matched Scene ON ROM labs, engine - ROM:

| move | lab | result | reading |
| --- | --- | --- | --- |
| Overheat 315 | aud242e-overheat-player-on | SE 171 / 145 +0, the four SE 147 (SE_M_FIRE_PUNCH) at ROM 170 / 178 / 188 / 198 ENG 167 / 175 / 185 / 195 = -3 each, later rows within 1 | the only in-body constant: the first FIRE_PUNCH SE follows the `waitforvisualfinish` after the three flame batches; the extractor's flame lifetime (`AnimOverheatFlame_Step`, `exact: duration`, tools/extract/extract-anim-sound-timing.ts) releases the wait 3 frames before the ROM (the batches are created at f0, f0 + 7, f0 + 14, the wait at f0 + 21, ENG release f0 + 40, ROM f0 + 43). The wait polls every frame (`Cmd_waitforvisualfinish` does not install `WaitAnimFrameCount`), so it is not poll phase; what still counts for 3 more frames is not identified (a per-sprite or palette-task lifetime), so it stays a per-move constant |
| Scary Face 184 | aud242k-scaryface-player-on | 8 / 8 SE exact, mass 0 | the body is ROM-exact on a clean start; the corpus -4 comes from the context before it |
| Sludge Bomb 188 | aud242i-sludgebomb-player-on | 21 / 21 SE exact, mass 0 | same |
| Shadow Ball 247 | aud242b-shadowball-player-on | 4 / 4 SE exact, mass 0 | same |
| Cross Chop 238 | mechanic-cross-chop-player-machoke-opponent-onix | the rows inside the body are exact (SE 140 -> 136 +42 / +42, 136 -> 14 +38 / +38), the whole body is -21 | inherited from the first action (Tackle, "ENG has no live body adapter for mv33", hit SE 13 -14), not a Cross Chop constant |

So the 07a Scary Face / Sludge Bomb / Shadow Ball / Cross Chop deltas of t2z1 Next 5 are start offsets inherited from the previous action, not body lengths; only Overheat's four post-wait SEs are a real in-body term (-3), and I found no source-named reason to land it as a table row.

**Left.** Skull Bash first-turn print (engine presents the stat command first), the Overheat `waitforvisualfinish` +3, Sky Attack's remaining print residual (prints mass 13 -> 11 / 16 -> 12: the opener's 2 post rows), a charge after a modelled action on the opponent side if a lab shows it, the player's second-turn miss lead (rcp1 "Still open (a)", not attempted), and regenerating T2X / T2Y bases. `PAPERCUT:` the trb1 evidence dir (`.integration/evidence/trb1`) is not in worktrees, so the before numbers were regenerated here (about 10 minutes).

## chb2: Scene ON first charging turn, the E - 2 rows move BEFORE the empty box (ISSUES #219 side lane)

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

**Left.** Razor Wind box -4; the render-side substitute-swap exclusion chb1 had cannot be reproduced at projection time, so a pause may now be presented in that case; Skull Bash, the Overheat +3 and the other chb1 "Left" items; T2X / T2Y bases not regenerated; the remaining two thirds of the `vitest related` importer set (shards 2/3 and 3/3) were not run (machine load; the gate and the 17-file set cover the changed shape).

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

## trt1 (side lane): lfh1 "Left" item 1 LANDED (the Truant "loafing" print after a no-effect / MoveEnd-only first action was 11 rows early, which moved the end-turn Leftovers heal -11; T2W ON mass 4665 -> 4141)

**No rule gap (the lfh1 note was a lab bug).** `lfh1-truant` used species 287, which is not Slakoth (SPECIES_SLAKOTH is 364, SLAKING 366, `reference/pokeemerald/include/constants/species.h`), so neither side was a Truant mon and the "ROM loafs / engine attacks" divergence was an unrelated start-up difference. With 364 / 366 the engine and the ROM agree on the loafing turn: turn 1 both attack (truantCounter 0 for a battle-start lead), turn 2 the Truant mon loafs (`BattleScript_MoveUsedLoafingAroundMsg+0x5` print, then the end-turn Leftovers heal), turn 3 it attacks again. Checked in `lfh1-truant{,fast,foe,foefast,de,deself}-{on,off}` (`tools/integration/lfh1/makeLabs.py`, Truant mon on the player side / the foe side, slower / faster than its opponent; every hp change equal in all 11 labs, DAMAGE "same"). No battle rule was touched.

**Cause (ROM lab `lfh1-truantde-on`, `-off`).** s5281 d45 / d49 / d57 / d63 (all four windows have the same engine command shape `message, message, sprite-visibility x2, message (loaf), sprite-visibility x2, HELD_ITEM_EFFECT`) are a Dream Eater that fails ("It wasn't affected!") by the faster mon, then the slower Truant mon's loaf print, then the end-turn Leftovers heal. ROM: `WasntAffected+0x6` print (row 70) -> `MoveEnd` (163) -> `EffectHit` 171 -> `MoveUsedLoafingAroundMsg+0x5` print (175) -> `ItemHealHP_End2+0x0` (278) -> SE 152 (288): the loaf print opens 104 rows after the no-effect print, exactly as a normal used-move print after the same failed move (the lab's turn 3, +0). The engine had no action-transition pause for the loaf print (`ACTION_TRANSITION_NEXT_PRINTS` had no `STRINGID_PKMNLOAFING`), so the print opened 93 rows after (-11) and the heal / its 5 SEs / the heal print inherited the -11.

**LANDED by trt1** (`battleResolutionPresentation.ts`, one name added to `ACTION_TRANSITION_NEXT_PRINTS`: `STRINGID_PKMNLOAFING`; the trn176 rule E + 1 + d + n + 6 + u applies unchanged, no constant: the lab prints are +0 in both scenes). Both scenes (the rule is scene-independent). Presentation timing only: census 0..199 eventsDigest identical both scenes (one battle, seed 20, gets a 12 / 9-row draw-nothing pause command in each scene: the 200/200 digest / error identical, 199 battles command-identical).

**Labs (SE mass / print mass, before -> after; `labCompare.sh`):** `lfh1-truantde-on` 91 / 28 -> 36 / 6 (loaf print -11 -> 0, heal SE 152 x3 + 228 + 102 + print -11 -> 0; the 36 is the Dragon Rage hit's own SE 13 +2 / heal +3 rows of turns 1 and 3), `lfh1-truantdeself-on` SE 4 -> 4, prints 11 -> 0, `lfh1-truantde-off` prints 15 -> 7 (SE 0 -> 0), `lfh1-truantdeself-off` prints 11 -> 0. Unchanged: `lfh1-truantfast-{on,off}`, `lfh1-truantfoefast-{on,off}` (the loaf is the turn's first action, no transition). **Worse by 2 rows (named):** `lfh1-truant-on` and `lfh1-truantfoe-on` (the loaf follows a Dragon Rage hit) SE 60 -> 70, prints 10 -> 14: the loaf print after a hit moved from +0 to +2 because it now follows the same hit-to-next-print chain as the next action's used print (ROM hit SE 13 -> next print 96 rows in both; the engine's SE 13 is +2 in these Dragon Rage labs, an existing offset, so the loaf print after a hit now carries it like every other next-action print); the OFF twins `lfh1-truant-off` / `lfh1-truantfoe-off` prints 7 -> 7 (exact 7 -> 8).

**Corpora (soundScoreboard mass / exact, 0 missing / 0 extra everywhere, ON / OFF; `.integration/evidence/trt1/{t2,t2x,t2y,t2z,t2w}-{base,after}`, base = HEAD `6d7438d87`):** T2 1921 / 4604 (OFF 314) unchanged; T2X 1485 (312) unchanged; T2Y 1156 (188) unchanged; T2Z 1795 (239) unchanged; **T2W ON 4665 -> 4141 (exact 2804 -> 2842; s5281 move-animation SE mass 949 -> 425, no other seed changed)**, T2W OFF 418 unchanged. So the s5281 windows d45 / d49 / d57 / d63 (-11 / -12) are exact now (38 more exact rows, -524 mass); the ~425 mass left in s5281 is other terms.

**Tests.** `vitest related` on `battleResolutionPresentation.ts`, shard 1/3: 202 files / 1740 tests pass, no re-pin (no test pins the loaf print; `iu120Rows.ts` untouched, no table / move animation touched); `tests/lbrd.test.ts` + `tests/randomRoundSoak*.test.ts` (10 files, 135 tests) pass; `npm run typecheck`, `npm run test:gate` (361 files, 2851 tests) and `npm run build` pass. Shards 2/3 and 3/3: 4 tests fail in 2 files, identically on the base `6d7438d87` with the change reverted (so not caused by trt1; ledger them): `tests/land75HiddenBattler.test.ts` (battle 533 and battle 713: `b.orderKnown && b.allocatorKnown` false, sprite-order host) and `tests/liveSpriteOrderHost.test.ts` ("tracks the order across bodies on 20 generated battles" and "host tracker == pure transform at every command edge"); every other importer file passes (shard 2: 201 / 202 files, shard 3: 200 / 201).

**Left.** (1) The remaining ~425 mass in T2W s5281 and the s4083 d14 / d16 ctl-hit residue (lfh1 Left item 2) are other terms. (2) The loaf print after a hit now carries the existing SE 13 +2 of Dragon Rage-sized hits (see the labs above): if a later step fixes the hit SE 13 offset in those labs the loaf print follows with it. (3) A Truant mon that loafs as the turn's first action (`truantfast`) has no transition: exact already.

PAPERCUT: lfh1's `makeLabs.py` Truant scenario used species 287 (not Slakoth), which sent two steps (lfh1 and this one) down a "rule gap" that did not exist; a species-name check in the lab generator (or `SLAKOTH = 364` in the table) would have caught it, ~25 minutes lost in lfh1 and ~10 here.
