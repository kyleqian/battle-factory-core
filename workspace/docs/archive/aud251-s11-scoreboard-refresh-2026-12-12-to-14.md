# aud251 archive: the sections of 2026-12-12 .. 2026-12-14

Moved unchanged from `docs/aud251-s11-scoreboard-refresh.md` on 2026-12-17 (Cleanup 2, cln37): mtr14, mtr15, mtr16, mtr17, mtr18, wbl1, wbl2, mtr19, mtr20.

## mtr14 (2026-12-12, integration lane, base `6196bf5d8`): Assist and Imprison live Scene ON adapters, 2 of the 23

| move | commit | dense rows (both orientations, two fresh runs) | script SEs | surrounding lab (the move, then the other side's Tackle) |
|---|---|---|---|---|
| Assist 274 | `0938eb809` | 55 / 55 rows 0 px (five paw prints, static sprites on the plain battle background), idle lead 4 | SE_M_SCRATCH x4 | SUMMARY exact 7 / offset 0, PRINTS exact 3 / offset 0 |
| Imprison 286 | `6fa1ddcc5` | 174 / 174 rows 0 px (Psychic background and its palette rotation with the 2-tick pause, five hollow orbs, red X sign, HorizontalShake of both mons), idle lead 8 | SE_M_HORN_ATTACK x5 (8 / 9 / 9 / 9 apart), SE_M_HYPER_BEAM | SUMMARY exact 8 / offset 0, PRINTS exact 3 / offset 0 (opponent lab), the player lab's SE rows ROM == engine (seed 0) |

Receipts: `tools/integration/fixtures/mtr14-{assist,imprison}-live-receipt.json` (`mtr14Receipt.ts`). Both are shape-A class (Assist: HPD4 body tail 9; Imprison: tail 3); `iu120Rows` / `land97LeadAges` mirrors and the
`issue142-shadow-rows.json` rows are registered in the same commits. Direct sound labs `mvs1-{assist,imprison}-{player,opp}-on` are ROM == engine on every row of the move's own script.

Ranking (cheapest first, by what the script needs that the tree does not have): (1) Assist, only static sprites; (2) Imprison, which reuses the Psychic background (`psychicBackground.ts`), the Earthquake
HorizontalShake and one new asset (hollow orb + X sign). Not started, heavier: Charge (about 250 rows of linear-translated particles and a growing affine orb), Mind Reader and Lock-On (white palette flash and
reload), Psycho Boost, Water Sport (AnimTask_WaterSport), Bullet Seed, Skull Bash (a two-turn double body), Weather Ball (the script branches on the weather), and the Pokemon-type finishers Blast Burn, Hydro Cannon,
Frenzy Plant, Volt Tackle, Aeroblast, Sacred Fire, Twister. Mirror Move 119 and Nature Power 267 have no animation of their own (they jump to the called move's script), Teleport 100 is unreachable.

Imprison details worth keeping: the hollow orbs are semi-transparent OBJs, so on the GBA they blend with the pixel beneath them, which is the mon pixel where the mon is opaque (a BG-only blend left 159 px per row);
`AnimTask_HorizontalShake` with MAX_BATTLERS_COUNT writes `sprite->x2` of the visible battlers directly, which drops the opponent's front-idle x2; Gen 3 Imprison fails (no animation) unless the attacker shares a move
with the foe, so the mvs1 labs give the user Imprison x4 and the other side Seismic Toss x3 + Imprison (`mvs1-other-side.json` `sharedMove` / `otherLastMove`; the appTrace stages follow it).

Not claimed for Imprison: the engine does not present the Sealed print after the body, nor a foe that picks a sealed move (or Struggles when every foe move is sealed): the whole turn then has no presentation, so the labs
keep one unsealed foe move; in the mvs1 player lab the ROM's foe AI picks the sealed slot while the engine's picks Seismic Toss, so only the body's own six SE rows are compared there.

Remaining Metronome-only moves without a live adapter: **21** (23 - Assist - Imprison): 100 Teleport (unreachable), 119 Mirror Move, 127 Waterfall, 130 Skull Bash, 141 Leech Life, 170 Mind Reader,
177 Aeroblast, 181 Powder Snow, 199 Lock-On, 221 Sacred Fire, 239 Twister, 267 Nature Power, 268 Charge, 307 Blast Burn, 308 Hydro Cannon, 311 Weather Ball, 331 Bullet Seed, 338 Frenzy Plant,
344 Volt Tackle, 346 Water Sport, 354 Psycho Boost.

PAPERCUT: Imprison's lab needs a shared move or the ROM plays no animation at all (a first probe captured nothing); `jumptocalledmove` bodies (Assist) need the bench to carry a non-banned move.
PAPERCUT: `tests/mvs1CalledMoveSounds.test.ts` `ourLab` fails with `APP_STAGES[...] is not a function` for a new mvs1 lab until its `MVS1_MOVES` entry exists in `tools/compare/appTrace.ts`.

## mtr15 (2026-12-13, integration lane, base `a09e2ba54`): Psycho Boost, Mind Reader, Charge and Lock-On live Scene ON adapters, 4 of the 21

| move | commit | dense rows (both orientations, two fresh runs) | script SEs | surrounding lab (the move, then the other side's Tackle) |
|---|---|---|---|---|
| Psycho Boost 354 | `566de12cb` | 386 rows (player attacker) and 387 rows (opponent attacker, whose closing fade holds one row longer), 0 px on every row, idle lead 8 | SE 200 x20, 203, 192 | surrounding lab ROM == engine (see its commit; the engine-wide SAtkDown2 stat-drop residual is Psycho Boost's own rows only) |
| Mind Reader 170 | `4596528d6` | 106 / 106 rows 0 px (opening eye, OBJ-blended halo, black colour cycle, 18 rotated alerts), idle lead 13 | SE 196, 192 | every SE row and print +0 |
| Charge 268 | `c6dc2e12b` | 290 / 290 rows 0 px (black ramp on the BG, 60 converging particles, 64x64 blended pulsing orb, two puffs), idle lead 16, HPD4 body tail 3 | SE 213 x11, 119 | every SE row and print +0 |
| Lock-On 199 | `3aa0f1300` | 161 / 161 rows 0 px (reticle and four corners hopping onto the target, white flash of the field and both battlers with the red palette reload, 8-toggle flicker), idle lead 4, no body tail | SE 210 x20, 192 | every SE row and print +0 |

Receipts: `tools/integration/fixtures/mtr15-{psychoboost,mindreader,charge,lockon}-live-receipt.json` (`mtr15Receipt.ts`). All four are shape-A class; `iu120Rows` / `land97LeadAges` mirrors and the `issue142-shadow-rows.json` rows are registered in the
same commits. Direct sound labs `mvs1-<move>-{player,opp}-on` are ROM == engine on every row of the move's own script (the SE frames are hand-written `TimedOp` lists calibrated against the ROM labs).

Remaining Metronome-only moves without a live adapter: **17** (21 - Psycho Boost - Mind Reader - Charge - Lock-On):
- blocked on the unported `invert_screen_color`: 221 Sacred Fire, 307 Blast Burn, 308 Hydro Cannon;
- skipped, Random2 in the script: 127 Waterfall, 331 Bullet Seed, 346 Water Sport;
- skipped, `AnimTask_GetWeather`: 311 Weather Ball;
- unreachable, no `attackanimation` of their own: 100 Teleport, 119 Mirror Move, 267 Nature Power;
- not started (past the 00:07 cutoff for starting a move): 141 Leech Life, 177 Aeroblast, 181 Powder Snow, 239 Twister, 130 Skull Bash (two-turn double body), 344 Volt Tackle, 338 Frenzy Plant (not examined, likely heavy).

PAPERCUT: `soundEventProbe.py --frames 300` drops the later SEs of a move plus the foe's Tackle; surrounding labs need `--frames 900`.
PAPERCUT: `liveAdapterFramebuffer.ts` deletes its scratch dir and has no live-frame dump, so tuning a dense render against the probe frames needs a scratch script.
PAPERCUT: a hand-edited `animAssetsFull.ts` is caught only by `tests/dl4AnimAssets.test.ts`; regenerate it with `tools/build/generateAnimAssetsFull.ts`.
PAPERCUT: `tests/audioProbeFixtures.test.ts` holds a sorted fixture-name list, so a new fixture must be inserted in sorted position.
PAPERCUT: `mknext.py` with a level argument makes speed ties for non-damaging moves; for damaging moves that KO the foe use a lower foe level.
PAPERCUT: `npm run typecheck` takes about 4.5 min, longer than most tool timeouts; run it in the background to a file.

## mtr16 (2026-12-13, integration lane, base `960cb41c7`): Sacred Fire and Blast Burn live Scene ON adapters, 2 of the 17

Ranking: cheapest first by what the ROM script needs that the engine does not already draw. Sacred Fire first (it brings the one new piece of machinery, `invert_screen_color`, plus the fire plumes and large flames from existing art), then Blast Burn (reuses the plumes, the invert and the hitsplat), then the rest only if a probe looked cheap.

| move | commit | dense rows (both orientations, two fresh runs) | script SEs | surrounding lab (the move, then the other side's Tackle) |
|---|---|---|---|---|
| Sacred Fire 221 | `64cca739e` | 233 / 233 rows 0 px, idle lead 7 (eight plumes with the front/behind sprite sort, three screen inversions, three affine flames, eight scatter flames) | see `SACRED_FIRE_OPS` | every SE row and print +0 |
| Blast Burn 307 | `fa7906112` | 106 / 106 rows 0 px, idle lead 11 (plumes, inverted BG with the BG3 platform shake, the target as a BG mon drawn behind every sprite, blended hitsplats) | SE 149, 145, 145 | six SE rows and both prints through the foe's Tackle +0; the recharge-turn print after it is 2 rows early in the player lab (not pinned) |

Receipts: `tools/integration/fixtures/mtr16-{sacredfire,blastburn}-live-receipt.json`. Both are shape-A class; the `iu120Rows` / `land97LeadAges` mirrors are registered in the same commits. Direct sound labs `mvs1-<move>-{player,opp}-on` are ROM == engine.

Dropped or not attempted (nothing committed in src for any of them):
- 181 Powder Snow: probed (288 / 290 rows, idle lead 9); needs the BG-and-battler palette blend, 14 wiggling particle snowballs, ice crystal hits with affine and blend and a Blizzard-class OAM order plan. Too large for the window.
- 130 Skull Bash: probed (Metronome plays the 113-row attack half, idle lead 1); needs a rotated attacker battler with the rotation-derived y offset, a white BG palette flash, two shakes in place and a flashing hitsplat: four new mechanisms.
- 338 Frenzy Plant, 308 Hydro Cannon, 177 Aeroblast, 344 Volt Tackle, 141 Leech Life, 239 Twister: read from their scripts, each needs new art and/or palette / sprite-order machinery (not started).
- Random2 in the script: 127 Waterfall, 331 Bullet Seed, 346 Water Sport; `AnimTask_GetWeather`: 311 Weather Ball; unreachable: 100 Teleport, 119 Mirror Move, 267 Nature Power.

Remaining Metronome-only moves without a live adapter: **15** (17 - Sacred Fire - Blast Burn): 100 Teleport (unreachable), 119 Mirror Move (unreachable), 127 Waterfall, 130 Skull Bash, 141 Leech Life, 177 Aeroblast, 181 Powder Snow, 239 Twister, 267 Nature Power (unreachable), 308 Hydro Cannon, 311 Weather Ball, 331 Bullet Seed, 338 Frenzy Plant, 344 Volt Tackle, 346 Water Sport.

PAPERCUT: after a recharge move (Blast Burn), the player-orientation surrounding lab's `BattleScript_MoveUsedMustRecharge` print and the rows after it land 2 rows early in the engine (ROM 447 vs engine 445); the move and the foe's Tackle are exact.
PAPERCUT: `monbg` on the target makes it a BG mon: it draws behind every OBJ, so a live render that draws the target as an ordinary sprite sorts wrongly in the opponent orientation (fix: subpriority 255).
PAPERCUT: the ROM-to-engine frame offset for hand-written script SEs is move-dependent (Blast Burn: ROM minus 65; Sacred Fire: ROM minus 67); calibrate against the mvs1 lab, never reuse another move's offset.

## mtr17 (2026-12-13, integration lane, base `91c039f2e`): Hydro Cannon, Frenzy Plant, Leech Life and Aeroblast live Scene ON adapters, 4 of the 15

Order given: 308 Hydro Cannon, 338 Frenzy Plant, 130 Skull Bash, 177 Aeroblast, 344 Volt Tackle, 141 Leech Life, 181 Powder Snow, 239 Twister, 311 Weather Ball, then Random2 (127, 331, 346). Leech Life was done out of the listed order (third, after Frenzy Plant): its script was the cheapest of the rest (a needle, eight absorb orbs and the heal stars, all existing art). One commit per move, each with the mtr16 registrations (shape-A, `iu120Rows` + mirror, `liveShadowRows` rows, idle lead rows, pins, fixtures).

| move | commit | dense rows (both orientations, two fresh runs) | script SEs | surrounding lab (the move, then the other side's Tackle) |
|---|---|---|---|---|
| Hydro Cannon 308 | `95370dd01` | 167 / 167 rows 0 px | hand-written ops; `mvs1-hydrocannon-{player,opp}-on` ROM == engine | every SE row and print +0; the player lab's recharge-turn rows after the Tackle are 2 rows early (not pinned) |
| Frenzy Plant 338 | `f551423d3` | 172 / 172 rows 0 px | `mvs1-frenzyplant-{player,opp}-on` ROM == engine | every SE row and print +0; the player lab's recharge-turn rows 2 rows early (not pinned) |
| Leech Life 141 | `8c7f0cfb6` | 214 / 214 rows 0 px | `LEECH_LIFE_OPS` (SE 180, eight 142, 179) | every SE row and print +0 |
| Aeroblast 177 | `90ff384b8` | 209 / 209 rows 0 px, idle lead 11 (sky BG with hardware-BLDY fades, twenty crescent pairs, the BG-mon target shake, the blended hitsplat) | generic table (20 x SE 143 on the attacker, SE 136 on the target) already exact | 24 / 24 SE rows and both prints +0 (engine seed 21) |

Receipts: `tools/integration/fixtures/mtr17-{hydrocannon,frenzyplant,leechlife,aeroblast}-live-receipt.json` (where each exists).

Dropped (nothing committed in src):
- 130 Skull Bash: dense 113 / 113 rows exact in both orientations, dropped because the sounds cannot be made exact: the charge-turn command's sound clock cannot emit the first SE without a catch-up, and the foe's Tackle SE 139 / 13 after it cannot also be exact. Work archived in `.integration/evidence/mtr17/dropped-skullbash` (not committed).

Not started (past the 100-minutes-left cutoff for starting a move, after Aeroblast): 344 Volt Tackle (custom tasks: bolt, attacker disappear / reappear, orb slide), 181 Powder Snow, 239 Twister, 311 Weather Ball (needs the live path to read the weather; nothing cheap found), and Random2 127 Waterfall, 331 Bullet Seed, 346 Water Sport (D3, last).

Remaining Metronome-only moves without a live adapter: **11** (15 - Hydro Cannon - Frenzy Plant - Leech Life - Aeroblast): 100 Teleport (unreachable), 119 Mirror Move (unreachable), 127 Waterfall, 130 Skull Bash (dropped, above), 181 Powder Snow, 239 Twister, 267 Nature Power (unreachable), 311 Weather Ball, 331 Bullet Seed, 344 Volt Tackle, 346 Water Sport. Eight of them are reachable.

PAPERCUT: `mknext.py`'s level argument sets every party's level (a speed tie for the foe); for a damaging move that KOs the Lv25 foe, patch only the foe party's level in the generated lab (Aeroblast: foe Lv40).
PAPERCUT: after a recharge move (Hydro Cannon, Frenzy Plant) the player-orientation surrounding lab's recharge-turn rows after the Tackle are 2 rows early in the engine; the move and the Tackle are exact.
PAPERCUT: a charge-turn command's sound clock (Skull Bash) cannot emit the first SE without a catch-up, and the next turn's Tackle spacing is 29 vs the ROM's 30.
PAPERCUT: the HPD4 table has no effect for leadless bodies.
PAPERCUT: the generic sound table is one row late through the live adapter for a body that is not yet in `MTR8_SHAPE_A_MOVE_IDS`; register shape-A before calibrating hand-written ops (Leech Life needed +1 afterwards).
PAPERCUT: `monbg` on the target (Aeroblast, as in Blast Burn) makes it a BG mon that draws behind every OBJ in both orientations; the same note as in mtr16, found again by a 96 / 209 opponent-orientation row count.

## mtr18 (2026-12-13, integration lane, base `606b21d47`): Volt Tackle and Powder Snow live Scene ON adapters, 2 of the 11

Order given: 239 Twister, 130 Skull Bash (only with a sound clock rule found in 30 minutes), 311 Weather Ball (only if the live path sees the weather cheaply), then Random2 127 / 331 / 346 as D3. Volt Tackle and Powder Snow (done first: no Random2, all-deterministic scripts) landed. One commit per move, each with the mtr16 / mtr17 registrations.

| move | commit | dense rows (both orientations, two fresh runs) | script SEs | surrounding lab (the move, then the other side's Tackle) |
|---|---|---|---|---|
| Volt Tackle 344 | `b902d8dc7` | 273 / 274 rows 0 px | `mvs1-volttackle-{player,opp}-on` ROM == engine | every SE row and print +0 |
| Powder Snow 181 | `511ebae40` | 288 / 290 rows 0 px (the length follows the last snowball's death row, which moves with the target / attacker pic Y) | `powderSnowOps(last)`: 11 ICY WIND SEs every 6 rows from last + 8; `mvs1-powdersnow-{player,opp}-on` ROM == engine | every SE row and print +0 (player lab was +3 until the crystal start, blend close, window and SE frames were made functions of the last snowball row) |

Receipts: `tools/integration/fixtures/mtr18-{volttackle,powdersnow}-live-receipt.json`.

Not landed (nothing committed in src):
- 311 Weather Ball: `BattleResolutionDisplayedField` (the live path's only field input) carries two battlers and no weather, so the script's `AnimTask_GetWeather` branch (Normal / Fire / Water / Sandstorm / Ice, five different bodies) cannot be chosen; a no-weather-only body would draw the wrong art under any active weather. Needs the displayed weather threaded into the live request first.
- 130 Skull Bash: not retried; the blocker found in mtr17 (the charge-turn command's sound clock cannot emit the first SE without a catch-up) is unchanged and no rule was found; archive `.integration/evidence/mtr17/dropped-skullbash`.
- 239 Twister: eleven AnimMoveTwisterParticle leaves, three rocks and two `create_random_pos_hitsplat_sprite` (Random2): a D3 faithful-random body with pinned-word proofs; not started inside the window.
- 127 Waterfall, 331 Bullet Seed, 346 Water Sport: D3 faithful-random bodies (Random2 bubbles, seeds, `AnimTask_WaterSport`), not started.

Remaining Metronome-only moves without a live adapter: **9** (11 - Volt Tackle - Powder Snow): 100 Teleport (unreachable), 119 Mirror Move (unreachable), 267 Nature Power (unreachable), 127 Waterfall, 130 Skull Bash, 239 Twister, 311 Weather Ball, 331 Bullet Seed, 346 Water Sport. Six of them are reachable.

PAPERCUT: the live path's displayed field has no weather, so every weather-dependent body (Weather Ball) is unreachable for an exact adapter until it is threaded through.
PAPERCUT: a script whose length depends on pic Y (Powder Snow: the snowballs leave the screen at a species-dependent row) needs its SE ops built from the computed last-particle row, not a fixed table; a table calibrated on one species is +3 on another.
PAPERCUT: a generated mvs1 surrounding lab where the foe's follow-up move reuses an SE id (Seismic Toss reuses 137) makes the `mvs1` test's row count too long; slice to the move's own rows.

mtr18 acceptance: `npm run typecheck` clean (after the last src commit `8890ac720`); score9 `mtr18` (both scenes, 23 corpora, 46 cells, commit `8a778672d`, src identical to `511ebae40`) against `wfb2m`: 0 missing / 0 extra, every cell +0 mass and +0 exact; a one-corpus spot check `mtr18b` (t2p, both scenes) on `8890ac720` equals the base (ON 306 / 57 / 0, OFF 63 / 4 / 0). `tests/ldt1DeferredData.test.ts` 7 / 7. Importer set (8 src files + `tests/liveShadowRows.test.ts`, 44 batches): 24 of 44 batches done inside the cap, all pass except batch-00's stale `animationBoundaryRatchet` failure from before `8890ac720` (re-run: 3 / 3 pass); batches 24-43 and `npm run test:gate` not run (the 210-minute cap).

## wbl1 (2026-12-14, integration lane, base `bd0a26be1`): Weather Ball 311, weather threaded into the live request, Normal and Fire bodies live; Water, Sandstorm and Ice not started

Order given: (1) thread the battle's weather into the live move-animation request (read-only); (2) one commit per Weather Ball body (Normal / Fire / Water / Sandstorm / Ice, chosen by `AnimTask_GetWeather`), each with its dense proof, direct sound labs and surrounding lab.

Mechanism (`f798d086d`): `AnimTask_GetWeather` reads `gWeatherMoveAnim`, bytes 12-13 of the controller's MOVE_ANIMATION buffer = `gBattleWeather` when `WEATHER_HAS_EFFECT2` (Cloud Nine / Air Lock zero it). The `BattleMoveAnimationRequest` now carries `weather` (the hit-chain opcode passes the 7th argument; `battleAnimWeatherOf` maps it to none / sun / rain / sandstorm / hail in the script's own match order sun, rain, sandstorm, hail). Nothing in rules, damage, RNG or event order changed. `tests/battleScriptWeatherBallOpcode.test.ts` (23 tests) pins rain / sun / sandstorm / hail / none, permanent vs temporary bits and the two suppressing abilities.

| body | commit (tree) | dense rows (both orientations, two fresh runs, 0 px) | script SEs | surrounding lab (the move, then the other side's Tackle) |
|---|---|---|---|---|
| Normal (no weather) | `8776c2666` (`ee6faf9b3`) | 165 / 142 | SE_M_SWAGGER, SE_M_DETECT, SE_M_MEGA_KICK2: `mvs1-weatherballnormal-{player,opp}-on` ROM == engine | every SE row and print +0 |
| Fire (sun) | `5d9143929` (`f2da0c4e1`) | 204 / 181 | SE_M_SWAGGER, SE_M_DETECT, SE_M_FLAME_WHEEL x3, SE_M_FLAME_WHEEL2: `mvs1-weatherballfire-{player,opp}-on` (turn 2 under a real Sunny Day) ROM == engine | every SE row and print +0 (13 / 15 SE rows, 7 / 9 prints; ENGINE_RNG_SEED 52) |

Fire details: three `gWeatherBallFireDownSpriteTemplate` embers (SMALL_EMBER frames, 4 ticks each) born 18 / 30 / 42 rows after the white blend start, 25-tick linear fall onto the target, the target's ShakeMon 28 rows after the last birth; no hitsplat. The opponent-orientation dense proof and test run with `POKEBENCH_LIVE_ORDER_INPUT=none`: the production sprite-order tracker has no plan unit for the preceding Weather Ball body (the adapter does not consume the order). Staging: turn 1 the other side sets the sun with a real Sunny Day (`weatherSetters` in `tools/integration/mvs1-other-side.json`); turn 2's Weather Ball takes the Fire body. Rain, sandstorm and hail requests still decline to the no-adapter pause (`WEATHER_BALL_IMPLEMENTED_KINDS`, `tests/animation/liveMtr18Adapters.test.ts`).

Receipts: `tools/integration/fixtures/mtr18-weatherball{normal,fire}-live-receipt.json`.

Not started (past the cutoff for starting a body; each needs its own sprite template assets, effect body, weather staging with Rain Dance 240 / Sandstorm 201 / Hail 258, a dense ROM proof and two sound labs):
- Water (rain): `WaterDown` x3, SE_M_CRABHAMMER, SE_M_GIGA_DRAIN.
- Sandstorm: `RockDown` x3, SE_M_ROCK_THROW, SE_M_STRENGTH, the scatter and ShakeMon2.
- Ice (hail): `IceDown` x3, SE_M_HAIL, ShakeMon2, SE_M_ICY_WIND and IceCrystalEffectShort.
Weather Ball therefore stays adapted for the none and sun weathers only; a battle under rain, sandstorm or hail still gets the bounded pause.

Remaining Metronome-only moves without a live adapter: **9** by move id (Weather Ball is now partly adapted, so it stays on the list until its other three bodies land): 100 Teleport (unreachable), 119 Mirror Move (unreachable), 267 Nature Power (unreachable), 127 Waterfall, 130 Skull Bash, 239 Twister, 311 Weather Ball (Normal and Fire only), 331 Bullet Seed, 346 Water Sport. Six of them are reachable; 311 has two of its five bodies.

PAPERCUT: the production sprite-order tracker (`fixtureSpriteOrder`) has no plan unit for body 311, so an opponent-orientation dense proof that has a Weather Ball as the preceding body needs `POKEBENCH_LIVE_ORDER_INPUT=none`.
PAPERCUT: a two-turn weather lab leaves the move-menu cursor on the weather setter's slot; the second turn's trace needs LEFT / UP before A or the move never runs (the mvs1 opponent lab's second-turn move silently failed that way and only the Weather Ball rows were compared).
PAPERCUT: a Lv25 foe is KO'd by the Lv50 Weather Ball, so the mvs1 weather labs need a foe level exception (49) and the surrounding opponent lab needs a resisting target (ONIX) to survive two Weather Balls and still Tackle.
PAPERCUT: the dense window of a fixture can run one row past the effect's end (the last rows are the idle field); a labCompare on the next print finds it (Fire opponent 182 -> 181).

wbl1 acceptance: `npm run typecheck` clean (exit 0, 4 m 27 s) after the last src commit `5d9143929`; score9 `wbl1` (both scenes, 23 corpora, 46 cells, commit `5d9143929`, src tree `191e7b997`) against `tbd1m` (the supervisor's run of `bd0a26be1`): 0 missing / 0 extra in every cell, every cell +0 mass and +0 exact (no corpus reaches Weather Ball). `tests/ldt1DeferredData.test.ts` 7 / 7. The importer set (the 11 src files changed since `bd0a26be1` + `tests/liveShadowRows.test.ts`, 54 batches) was 30 of 54 batches done with 0 failures when the 180-minute cap came; the rest, and `npm run test:gate`, were not run (score9 took 57 minutes of the budget).

## wbl2 (2026-12-14, integration lane, base `72d92bd55`): Weather Ball 311 Water, Sandstorm and Ice bodies live; every body of Weather Ball is now adapted

Same mechanism as wbl1 (the request's `weather` picks the body; `src/animation/weatherBall.ts` simulates it row by row). One commit per body, each with the dense proof, the two sound labs, the surrounding lab, the tests and the shadow rows registered together.

| body | commit (tree) | dense rows (both orientations, two fresh runs, 0 px) | script SEs | surrounding lab (the move, then the other side's Tackle) |
|---|---|---|---|---|
| Water (rain) | `beb9934eb` (`b8edb412c`) | 181 / 158 | SE_M_SWAGGER, SE_M_DETECT, SE_M_CRABHAMMER x3, SE_M_GIGA_DRAIN: `mvs1-weatherballwater-{player,opp}-on` (turn 2 under a real Rain Dance 240) ROM == engine | every SE row and print +0 (ENGINE_RNG_SEED 52 / 6) |
| Sandstorm | `22633cbd3` (`c5fef69b6`) | 179 / 156 | SE_M_SWAGGER, SE_M_DETECT, SE_M_ROCK_THROW x3, SE_M_STRENGTH: `mvs1-weatherballsandstorm-{player,opp}-on` (a real Sandstorm 201) ROM == engine | every SE row and print +0 (seeds 1505 / 32) |
| Ice (hail) | `cff9c93b7` (`d266ca894`) | 231 / 208 | SE_M_SWAGGER, SE_M_DETECT, SE_M_HAIL x3, SE_M_ICY_WIND x8 (the ShakeMon2's and the seven crystals'): `mvs1-weatherballice-{player,opp}-on` (a real Hail 258) ROM == engine | every SE row and print +0 (40 / 41 SE rows, 9 / 10 prints; seeds 1505 / 67) |

Details: Water: three `gWeatherBallWaterDownSpriteTemplate` bubbles (SMALL_BUBBLES tiles 4..7, affine 0x150) born 0 / 10 / 25 rows apart, ShakeMon. Sandstorm: three `gWeatherBallRockDownSpriteTemplate` rocks (BasicRock cell 2, -5 rotation per tick) born 0 / 7 / 23 rows apart, then the four `gRockScatterSpriteTemplate` fragments at the target's battle position and ShakeMon2. Ice: three hail particles (ANIM_TAG_HAIL, affine 0x150) born 0 / 12 / 24 rows apart after a 3-row lead (the second `loadspritegfx`), ShakeMon2 28 rows after the last birth with the seven `IceCrystalEffectShort` crystals (the Ice Punch hit crystals; the x offsets are negated for the opponent attacker). BLDCNT is clear through the Weather Ball script, so the OBJ-blend crystals draw opaque (not the 12 / 8 alpha of the Ice Beam). The opponent windows are one row shorter than the ROM's active span (Water 1178, Sandstorm 156, Ice 208): the last row is the idle field.

Receipts: `tools/integration/fixtures/mtr18-weatherball{water,sandstorm,ice}-live-receipt.json`. Weather staging: turn 1 is the other side's real setter (Rain Dance 240 / Sandstorm 201 / Hail 258) in `overrides.parties` (`weatherSetters` in `tools/integration/mvs1-other-side.json`); the sandstorm and hail turn 1 runs longer (the end-of-turn animation and buffets), so those fixtures' scenarios and the labs carry a lengthened turn-1 segment (`weatherTurn1Frames` 1400) and the fixtures' field HP is the post-buffet value.

Remaining Metronome-only moves without a live adapter: **8** by move id (Weather Ball drops off the list, all five bodies adapted): 100 Teleport (unreachable), 119 Mirror Move (unreachable), 267 Nature Power (unreachable), 127 Waterfall, 130 Skull Bash, 239 Twister, 331 Bullet Seed, 346 Water Sport. Five of them are reachable.

PAPERCUT: the dense window of a fixture can run one row past the effect's end; the opponent orientation of Water (1179 -> 1178), Sandstorm (157 -> 156) and Ice (209 -> 208) needed the trim, found by the surrounding lab's +1 on the next print (the dense diff alone does not see it because the idle field matches).
PAPERCUT: sandstorm and hail make turn 1 run longer (end-of-turn animation, buffets), so a scenario or lab trace built for a no-weather turn 1 loses the turn-2 inputs silently (no cursor SE, the move never runs); lengthen turn 1 (1400 frames) and re-check that the move ran.
PAPERCUT: ROM sound probes of the two-turn weather labs need `--frames` 1700 or more, 2300 with the lengthened turn 1 of sandstorm / hail.
PAPERCUT: `labCompare --match-damage` can pick an engine seed whose roll is a crit on a killing hit (same HP deltas, an extra "A critical hit!" message and a faint offset); read the PRINTS row and re-run with a non-crit `--engine-seed` (Sandstorm opp needed 32).
PAPERCUT: the full `extract` run rewrites the rocks and scripts assets; revert them before committing.
PAPERCUT: a scenario trace edited in the same shell command as a blocked `rm -rf $var` is silently not applied; do the trace edit in its own command with literal paths.
PAPERCUT: the rocks of the Sandstorm scatter use `GetBattlerSpriteCoord` (the battle position), not the pic-offset point the falling sprites use.

wbl2 acceptance: `npm run typecheck` clean after the last src commit `dfbdb2c16` (tree `4ceca3666`, workspace src tree `08bedc824`); score9 `wbl2` (both scenes, 23 corpora, 46 cells, 71 table rows, commit `dfbdb2c16`) against `m1214` (the supervisor's run of `72d92bd55`): 0 missing / 0 extra in every cell, every cell +0 mass and +0 exact (no corpus reaches Weather Ball). The importer set (the 8 src files changed since `72d92bd55` + `tests/liveShadowRows.test.ts`, 1051 files in 43 batches): 1051 passed, 0 failed. `npm run test:gate`: 2851 / 2851 passed (exit 0). T2H was never scored.

## mtr19 (2026-12-14, integration lane, base `b0edeead5`): Bullet Seed 331 and Water Sport 346 live Scene ON adapters as D3 faithful-random bodies; Twister 239 and Waterfall 127 not started

Order: the step listed Twister, Waterfall, Bullet Seed, Water Sport; Bullet Seed was done first (the cheapest: a linear flight plus a scatter) and Water Sport second, and the 40-minute drop rule left no room for a Twister or Waterfall attempt before the stop-adding cutoff (100 minutes left). Both landed bodies are faithful random (a presentation Random2 plan, pinned-word proofs, counted in `faithfulRandomAdapters` / `faithfulRandomCount` and `outsideCatalogueFaithfulRandomBodies`, never in `implementedCount` / `LIVE_MOVE_ANIMATION_IDS`, never exact): `faithfulRandomCount` 14 -> 16, `implementedCount` unchanged.

- **Bullet Seed 331** (`849d0e0c2`): ten `AnimBulletSeed` sprites, one per 7 rows (a 20-tick linear flight, then two Random2 words per seed at ages 25 + 7k for the 16-tick scatter) and the target's ShakeMon2; idle lead 4, 111 rows. Dense framebuffer exact under the pinned words, 111 / 111 rows at 0 px, both orientations, two fresh runs each (`tools/integration/fixtures/mtr19-bulletseed-live-receipt.json`). Direct sound labs `mvs1-bulletseed-{player,opp}-on` ROM == engine (ten SE_M_HORN_ATTACK); surrounding labs `mtr19-bulletseed-next-{player,opp}-on` (the faster foe's Tackle first, then the hits) exact on the first turn (13 / +0), the second use is +4 as Icicle Spear's.
- **Water Sport 346** (`8ed8d72c2`): `AnimTask_WaterSport`'s phase machine, 91 `gSmallWaterOrbSpriteTemplate` droplets (one per 2 task steps, a 16-tick arc, then three Random2 words at ages 22 + 2k and a 6-tick arc), idle lead 6, 245 rows. The droplets use the ROM's gSprites slots (lowest free above the five reserved ones) and its OAM tie order: equal (subpriority, y) sprites keep the previous frame's order, a lower OAM index draws on top. Dense framebuffer exact under the pinned words, 245 / 245 rows at 0 px, both orientations, two fresh runs each (`tools/integration/fixtures/mtr19-watersport-live-receipt.json`). Direct sound labs `mvs1-watersport-{player,opp}-on` ROM == engine (three SE_M_SURF and the swept fourth); surrounding labs `mtr19-watersport-next-{player,opp}-on` exact on all six SE rows and the print after the body (+0; the script ends on the last SE_M_SURF, 5 rows past the 245-row window, `LIVE_MOVE_LEADLESS_TAIL_ROWS` 346).
- **Twister 239** and **Waterfall 127**: not started. Twister is ten leaf and rock sprite families with split background priority; Waterfall is a blended monbg, bubble pairs and ice crystals plus the hit. Neither could be proven pixel-exact inside the 40-minute rule before the cutoff.
- **Skull Bash 130**: out of scope for this step.

Remaining Metronome-only moves without a live adapter: **6** by move id (Bullet Seed and Water Sport drop off the list): 100 Teleport (unreachable), 119 Mirror Move (unreachable), 267 Nature Power (unreachable), 127 Waterfall, 130 Skull Bash, 239 Twister. Three of them are reachable.

PAPERCUT: the sound-op frames are not simply the ROM sound frame minus 67; Water Sport's ops needed minus 65 (the idle lead moves them), so a first guess from the Hydro Cannon pattern is 2 rows early on both sides. Pin the ops against the `mvs1-*` labs before anything else.
PAPERCUT: the dense diff cannot see a script that ends on its last SE: only the surrounding lab's print after the body (-5 for Water Sport) does, so read the print rows, not just the SE rows.
PAPERCUT: `labCompare --match-damage` reports "same" (no seed) for a lab whose default seed already matches; the test must then use the lab's own seed (1), not the other side's searched seed (Water Sport opp).
PAPERCUT: when a ROM sprite is born on frame k its OAM entry first appears on row k + 1 (callbacks run before the task, the OAM is built before the creation); rendering it on row k is one row early on every creation row.
PAPERCUT: `tests/audioProbeFixtures.test.ts` pins an alphabetical list, so a new `mvs1-*` fixture goes where it sorts (after `mvs1-volttackle`), not next to the previous move's.


mtr19 acceptance (code tree 016c8caec, identical src to the docs snapshot): `npm run typecheck` exit 0 after each src commit; ldt1 7 passed; score9 vs `m1214` 46 cells, 0 missing / 0 extra, +0 mass / +0 exact everywhere (T2H not scored); importer set 1056 files in 43 batches, PASS, 0 failed; `npm run test:gate` 2850 passed / 1 failed (361 files, 360 passed). The one failure is `tests/gate6CoverageManifest.test.ts` (regenerated manifest differs only by `ability:ABILITY_LEVITATE` `engineReferenceCount` 14 vs 15), unrelated to mtr19 (no Levitate reference changed since b0edeead5; the census sites last moved in 82ca6d2af) and left for the owner of that manifest.
PAPERCUT: the committed gate6 coverage manifest is stale against the Levitate census (14 committed vs 15 regenerated); `test:gate` is red on a clean mtr19 tree until it is regenerated.
PAPERCUT: a docs commit made from the main checkout path (`cd .../workspace` instead of the worktree) landed on `master`; it was undone by a compare-and-swap `update-ref` (master back at fa23a308b) and re-applied in the worktree.

## mtr20 (2026-12-14, integration lane, base `5fa3edd26`): Waterfall 127 and Twister 239 live Scene ON adapters as D3 faithful-random bodies; both reachable moves of the last step landed

Both bodies are faithful random (a presentation Random2 plan, pinned-word proofs, counted in `faithfulRandomAdapters` / `faithfulRandomCount` and `outsideCatalogueFaithfulRandomBodies`, never in `implementedCount` / `LIVE_MOVE_ANIMATION_IDS`, never exact): `faithfulRandomCount` 16 -> 18, `implementedCount` unchanged. One commit per move.

- **Waterfall 127** (`1f869ce72`): a blended monbg on the target, the attacker's ShakeMon and lunge, eight bubble pairs, then nine groups of a water hit splat and two drifting bubbles (two Random2 words each, 36 in all) with the target's ShakeMon2; idle lead 13, 158 rows. Dense framebuffer exact under the pinned words, 158 / 158 rows at 0 px, both orientations, two fresh runs each (`tools/integration/fixtures/mtr20-waterfall-live-receipt.json`). Direct sound labs `mvs1-waterfall-{player,opp}-on` ROM == engine (eight SE_M_CRABHAMMER on the attacker's pan, SE_M_WATERFALL on the target's); surrounding labs `mtr20-waterfall-next-{player,opp}-on` (the foe's Tackle after the body) exact on all twelve SE rows and both prints (+0; `LIVE_MOVE_LEADLESS_TAIL_ROWS` 127: 8 rows).
- **Twister 239** (`85cf8fac4`): twelve `AnimMoveTwisterParticle` sprites (nine leaves and three rocks on a sine climb, split background priority: in front of the mons while the wave phase is below 0x80, behind otherwise), then four hit splats (two basic, two `AnimHitSplatRandom` with two Random2 words each) and the target's ShakeMonInPlace; idle lead 13, 187 rows. Dense framebuffer exact under the pinned words, 187 / 187 rows at 0 px, both orientations, two fresh runs each (`tools/integration/fixtures/mtr20-twister-live-receipt.json`). Direct sound labs `mvs1-twister-{player,opp}-on` ROM == engine (SE_M_TWISTER, then four SE_M_COMET_PUNCH on the target's pan); surrounding labs `mtr20-twister-next-{player,opp}-on` exact on all eight SE rows and both prints (+0; `LIVE_MOVE_LEADLESS_TAIL_ROWS` 239: 8 rows).
- **Skull Bash 130**: out of scope for this step.

Remaining Metronome-only moves without a live adapter: **4** by move id (Waterfall and Twister drop off the list): 100 Teleport (unreachable), 119 Mirror Move (unreachable), 267 Nature Power (unreachable), 130 Skull Bash (out of scope). None of the three reachable moves of mtr19 remains except Skull Bash.

PAPERCUT: the dense ROM sort key is the OAM top y (centre minus half the sprite height), not the centre; sorting Twister's leaves, rocks and splats by centre y put 9 of 187 rows wrong wherever different-size sprites overlapped.
PAPERCUT: lower OAM priority bits draw on top, so a sprite with priority 1 (Twister's leaf on the near half of its wave) is in front of the mons and priority 3 behind them; the painter's priority sort runs descending.
PAPERCUT: a sprite that dies on a frame frees its OAM slot only after that frame's creations, so a same-frame creation cannot reuse it; the persistent-slot tie order depends on it.
PAPERCUT: Twister's sound-op frames are the ROM sound frame minus 64 (not 63) for the player lab, and the same engine frames serve the opponent lab (ROM +4); pin them against the `mvs1-*` labs first.
PAPERCUT: `npx tsc --noEmit -p .` runs out of heap; use `npm run typecheck` (8 GB, flock-serialised, 5 to 7 minutes when another session holds the lock).

mtr20 acceptance (code tree `85cf8fac4`, src identical to the docs snapshot `c5055affe`): `npm run typecheck` exit 0 after each src commit; ldt1 8 passed (Waterfall commit); score9 `mtr20` vs `m1214b` 46 cells, 0 missing / 0 extra, +0 mass / +0 exact in every cell (T2H not scored); importer set 1063 files in 43 batches, PASS, 0 failed; `npm run test:gate` 361 files, 2851 passed / 0 failed (the gate6 Levitate manifest was regenerated since mtr19).
