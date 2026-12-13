# aud251 archive: the sections of 2026-12-11

Moved unchanged from `docs/aud251-s11-scoreboard-refresh.md` on 2026-12-13 (Cleanup 2, cln36): mtr9, mtr10, rcl1, mtr11, mtr12, mtr13.

## mtr9 (2026-12-11, integration lane, base `f91ab866b`): Poison Gas live Scene ON adapter, 1 of the 36

One Metronome-only move landed (adapter commit `a5d4909c0` + script-SE commit `dbac1198b`, the mtr6 precedent). The other candidates probed were dropped, not committed: each one needs RNG-driven sprites or several unsolved sprite-order / palette-blend plans, and a hand-guessed approximation would break the dense ROM-exact bar.

| move (id) | live adapter | dense fixtures | script SEs |
|---|---|---|---|
| Poison Gas (139) | `src/animation/poisonGas.ts`: six `gPoisonGasCloudSpriteTemplate` clouds (64-tick sine-wobbled run, 80-tick drift behind / in front of the monbg target, exit run) alpha-blended over the BG-only backdrop with the target's BG layer depth-sorted against them, then the target's purple blend cycle; 14 idle lead rows; `C_LEAD_WINDOW_ADJUST` `[139, 2]` | 245 rows, both orientations, ROM-exact 245/245, twice fresh (`tools/integration/fixtures/mtr9-poisongas-live-receipt.json`) | `POISON_GAS_OPS` hand-written in `animSoundOps.ts`: six SE_M_MIST playsewithpan (pan -64), the looped `loopsewithpan` written as its own row, last SE pan +63; direct labs `mvs1-poisongas-{player,opp}-on` and `mtr9-poisongas-next-{player,opp}-on` ROM == engine (12 SE rows, both orientations) |

Surrounding-timing labs (`labCompare --scene on`, engine seed 10 makes Poison Gas hit and reproduce the ROM damage): prints 4/4 and SE rows 26/26 exact at +0 (20 SE rows pinned in `mtr9SurroundingLabs.test.ts`).

Dropped, with the reason found by probing: Waterfall (127; RNG-drifting bubbles and the rising-water hit, plus sprite-order words), Twister (239; random-position hitsplats), Water Sport (346; RNG droplet task), Powder Snow (181; 288 rows, 14 snowballs, a BG|battlers palette blend, ice-crystal hits with affine / slot order), Leech Life (141; needle + AbsorbEffect + HealingEffect sprite-order plans + BG blend).

| gate | result |
|---|---|
| `npm run typecheck` (before the score9 snapshot) | exit 0 (4 m 36 s) |
| census 0..199, both scenes (`f91ab866b` vs `dbac1198b`, `LSD194_CENSUS_JOBS=2`, explicit commits, `rst197CensusDelta.py --digest --sound`) | ON flat events + segmentation (eventsDigest) identical 200 / 200, 0 changed battles (63,867 commands), soundDigest changed 0; OFF identical 200 / 200, 0 changed (62,469 commands), soundDigest changed 0 |
| score9, both scenes, 23 corpora (T2H held out), `dbac1198b` snapshot (`srcTree f9117060e495`, diff none) vs `final-f91ab866b` | **0 missing / 0 extra**, **+0** in every cell (46 / 46) and every cumulative tuning row (ON 89,067 exact / 39,278 mass, OFF 17,796 / 6,722) |
| importers of every file changed vs `f91ab866b` (50 explicit `git diff --relative --name-only` paths, 1,071 test files, 43 batches of 25) | **1,071 files run, 1,071 passed, 0 failed** (10,588 tests: 10,569 passed, 0 failed, the rest skipped) |
| pins (`liveStatusImplementedCount`, `factoryAnimationInventory`, `land97IdleLeadRows`, `audioProbeFixtures`, `liveShadowRows`, `dl4AnimAssets`, `mvs1CalledMoveSounds`, `iu120RowsMirror`, `shp116ShadowPunchTiming`, `fsn1FirstUseSounds`, `liveMtr9Adapters`, `mtr9SurroundingLabs`) + `animationBoundaryRatchet` | pass (inside the importer set) |

Remaining Metronome-only moves without a live adapter: **35** (36 - Poison Gas): 17 Wing Attack, 31 Fury Attack, 45 Growl, 54 Mist, 81 String Shot, 84 Thundershock, 99 Rage, 100 Teleport, 119 Mirror Move, 127 Waterfall, 130 Skull Bash, 134 Kinesis, 141 Leech Life, 150 Splash, 160 Conversion, 170 Mind Reader, 177 Aeroblast, 181 Powder Snow, 199 Lock-On, 221 Sacred Fire, 239 Twister, 267 Nature Power, 268 Charge, 274 Assist, 286 Imprison, 293 Camouflage, 307 Blast Burn, 308 Hydro Cannon, 311 Weather Ball, 331 Bullet Seed, 333 Icicle Spear, 338 Frenzy Plant, 344 Volt Tackle, 346 Water Sport, 354 Psycho Boost. The five probed-and-dropped moves above (127, 141, 181, 239, 346) are the expensive ones; the not-yet-probed single-sprite or palette-only bodies (Growl, Mist, Teleport, Splash, Conversion, Mind Reader, Lock-On, Camouflage, Imprison, Charge) look cheaper next.

Evidence: `.integration/evidence/mtr9/` (cen/ jsonl shards, delta-{on,off}.txt, score9-compare.txt, importers/, lc1-3 labCompare outputs, typecheck.log), `.integration/evidence/score9/mtr9/`.

PAPERCUT: `importers.sh run` batches still run past a single 600 s tool call for a ~1,000-file set (43 batches, ~50 min wall), and every outer `timeout` kill leaves the in-flight vitest batch orphaned and unrecorded, so the next call re-runs it; the runner could take a `--budget SECONDS` that stops between batches.
PAPERCUT: the Poison Gas tint probe needed a per-row palette-coefficient table recovered by hand from framebuffer diffs (`poisonGasTintAtRow`); a probe that prints the BlendPalettes coefficient per row from the ROM's palette RAM would have skipped that.

## mtr10 (2026-12-11, integration lane, base `a768dc522`): Splash live Scene ON adapter, 1 of the 35

One Metronome-only move landed (adapter commit `252324563` + script-SE / surrounding-timing commit `55a797f46`, the mtr6 / mtr9 precedent). Splash was the cheapest of the not-yet-probed single-sprite bodies: no sprites, only the attacker's three affine hops.

| move (id) | live adapter | dense fixtures | script SEs |
|---|---|---|---|
| Splash (150) | `src/animation/splash.ts`: the attacker's three `AnimTask_Splash` hops (`gSplashEffectAffineAnimCmds`, y2 from the y scale plus the hop velocity, END resets y2 and the matrix); 2 idle lead rows, 114 rows | 114 rows, both orientations, ROM-exact 114/114, twice fresh (`tools/integration/fixtures/mtr10-splash-live-receipt.json`) | `SPLASH_OPS` hand-written in `animSoundOps.ts`: one `loopsewithpan` SE_M_TAIL_WHIP at frame 4 (wait 38, times 3, pan -64); the table-derived loop was 6 rows late; direct labs `mvs1-splash-{player,opp}-on` ROM == engine (64 / 102 / 141 and 68 / 106 / 145) |

Surrounding-timing labs (`labCompare --scene on --match-damage`, Splash then the foe's Tackle): without a registration the "But nothing happened!" print and every later row were 5 rows early. The cause was the tail detector rejecting Splash's `incrementgamestat` between `waitanimation` and `printstring`; allowing it for Splash (`SPLASH_BETWEEN_OPCODES`), plus the S-lead class (trail -1, sound clock lead 1) mirrored in `tests/helpers/iu120Rows.ts`, puts all 3 prints and all 5 SE rows at +0 in both orientations (pinned in `mtr10SurroundingLabs.test.ts`, seed 0).

| gate | result |
|---|---|
| `npm run typecheck` (before the score9 snapshot) | exit 0 (4 m 35 s) |
| census 0..199, both scenes (`a768dc522` vs `55a797f46`, `LSD194_CENSUS_JOBS=2`, explicit commits, `rst197CensusDelta.py --digest --sound`) | ON flat events + segmentation (eventsDigest) identical 200 / 200, 0 changed battles (63,867 commands), soundDigest changed 0; OFF identical 200 / 200, 0 changed (62,469 commands), soundDigest changed 0 |
| score9, both scenes, 23 corpora (T2H held out), `55a797f46` snapshot vs `mtr9` | **INCOMPLETE at the 90-minute cap**: 44 of 46 cells done (T2D ON still running, T2C ON not started when the cap hit): every finished cell **0 missing / 0 extra / +0 mass / +0 exact** against `mtr9` (`.integration/evidence/mtr10/table.log`); the two unfinished cells and the totals row were not read |
| importers of every file changed vs `a768dc522` (35 explicit `git diff --relative --name-only` paths, 43 batches of 25) | **INCOMPLETE**: 19 of 43 batches (475 of the 1,071-file set) ran, all 19 passed, 0 failed; batches 19..42 were not run (cap). The pin tests above were run directly instead, `npm run test:gate` was NOT run |
| pins (`liveStatusImplementedCount`, `factoryAnimationInventory`, `land97IdleLeadRows`, `audioProbeFixtures`, `iu120RowsMirror`, `iu120UniversalRows`, `ont193SceneOnTails`, `mvs1CalledMoveSounds`, `trn178`, `trn181`, `ttb1`, `aud242p`, `fkt1`, `liveMtr10Adapters`, `mtr10SurroundingLabs`) | pass when run directly |

Remaining Metronome-only moves without a live adapter: **34** (35 - Splash): 17 Wing Attack, 31 Fury Attack, 45 Growl, 54 Mist, 81 String Shot, 84 Thundershock, 99 Rage, 100 Teleport, 119 Mirror Move, 127 Waterfall, 130 Skull Bash, 134 Kinesis, 141 Leech Life, 160 Conversion, 170 Mind Reader, 177 Aeroblast, 181 Powder Snow, 199 Lock-On, 221 Sacred Fire, 239 Twister, 267 Nature Power, 268 Charge, 274 Assist, 286 Imprison, 293 Camouflage, 307 Blast Burn, 308 Hydro Cannon, 311 Weather Ball, 331 Bullet Seed, 333 Icicle Spear, 338 Frenzy Plant, 344 Volt Tackle, 346 Water Sport, 354 Psycho Boost.

Evidence: `.integration/evidence/mtr10/` (cen/ jsonl shards, delta-{on,off}.txt, importers/, lc1-5 labCompare outputs, typecheck.log), `.integration/evidence/score9/mtr10/`.

PAPERCUT: this branch's `tools/test/importers.ts` predates `--budget` (the main checkout has it), so the brief's `importers.sh run --budget 480` fails with "unknown option" here; the runner file had to be copied over by hand.
PAPERCUT: a ~1,000-file importer set (43 batches) plus a detached score9 on the same 8 cores slow each other ~5x (one batch 37 s alone, 411 s next to score9); neither fits inside one 90-minute cap together.
PAPERCUT: `soundEventProbe.py --frames 300` silently drops every SE after frame 300, so a surrounding lab pinned from it shows only the body's SEs; the labCompare table (500 frames) showed the foe's Tackle rows the fixture lacked.

## rcl1 (2026-12-11, main / ts lane, base `17aa852f4`): the asleep head that opens a Struggle turn (t2d1 ON #1, re-checked on `mtr10`)

**Lead re-check (no new ranking probes):** `.integration/evidence/rcl1/recheck.py` reads the t2d1 decisions' windows from the score9 per-seed files of `final-f9b62813a` and `mtr10` (= base engine). Every cited window still has the same mass on `mtr10`:

| t2d1 lead | decisions (windows) | mass f9b62813a -> mtr10 | corpora with a window >= 10 |
|---|---|---:|---|
| ON #1 asleep head `MoveUsedIsAsleep+0x8` | 12 | 529 -> 529 | J, L, M, Q |
| ON #3 `ItemHealHP_Ret+0x7` | 11 | 403 -> 403 | E, F, I, J, N, Q |
| ON #4 confusion head | 4 | 288 -> 288 | E, F, M, O |
| ON #6 `LeechSeedTurnDrain+0x7` | 7 | 267 -> 267 | E, I, L, N |
| ON #7 Solar Beam release | 3 | 210 -> 210 | F, M, Q |
| ON #10 Petal Dance head | 4 | 197 -> 197 | F, M, O |
| OFF #2 Flatter / Own Tempo | 7 | 161 -> 188 (T2D added) | D, F, I, Q |
| OFF #5 `DoSelfConfusionDmg+0x7` | 6 | 67 -> 120 (T2D added) | D, E, L |

ON #1 is not one shape: by the t2d1 first rows (`firstrows-on.txt`) 431 of its 529 are the asleep head as the turn's **first** action after the player's "has no moves left!" box (T2Q s8373 d45 / d46, T2J s4456 d48-50); the rest are a locked Dig continuation (T2L s4830, 60), a Focus Punch pre-pass (T2M s2653) and a Swords Dance second action (T2J d26). A scan of all 23 `mtr10` corpora (`scan.py`: decisions whose player moves all have 0 PP, foe sleep counter > 0) finds the Struggle + asleep-foe-first shape in **3 corpora, 6 decisions**: T2C s3753 d55 (67), T2J s4456 d48 / d49 / d50 (67 / 91 / 67), T2Q s8373 d45 / d46 (103 / 103): **ON 498**, OFF 4 + 4 + 6 + 4 + 4 + 4 = 26. Every row of the window is late by the same amount: ON 11 - u, OFF 9 - u (u = the asleep print's instructionExecution: Hit 3, PoisonHit / SpecialDefenseDownHit 5). The player-first variant (Struggle, then the asleep foe: T2C d56 / d57, T2W s5281 d73 / d74, +1 / -2, 72) is another shape and is left.

**Mechanism:** `struggleOpensResolution` decides the dismissed box's hold from the turn's first **used** print. The asleep head prints none (attackcanceler jumps to `BattleScript_MoveUsedIsAsleep`), so the player's later Struggle print counted as the opener and the turn took Struggle's own dismiss hold (`NO_MOVES_DISMISS_HOLD_FRAMES` 9 ON / 8 OFF, enc276 / hse2: Struggle's `EffectRecoil` -> `HitFromAtkString` rows). In the ROM the asleep battler's script starts 7 rows after the box and prints on row u, the same as on a plain turn.

**Rule** (`ca0d4ec4b`, `src/engine/battleResolutionPresentation.ts` `struggleTurnAsleepHeadHold`): when the Struggle turn's first non-status-write event is `STRINGID_PKMNFASTASLEEP`, the hold is the plain asleep head's (`turnOpensWithAsleepPrintHold`: ON u - 2, OFF u - 1). Both scenes, presentation only.

**Labs** (`tools/battle-lab/rcl1-strug-rest-{on,off}.json`, damage-free: a Lv5 Rattata with Endeavor only against a faster Lv100 Pressure Aerodactyl with Rest only; Endeavor's 5 PP go in 3 turns, the foe Rests on turn 2, turn 4 is the Struggle with the foe asleep, u = 2): labCompare before -> after: ON SE 197 +9 -> 0, Struggle SE 13 +9 -> 0, mass 58 -> 5 (Struggle's body SEs 162 x 4 / 141 stay -1: before the rule they were also 1 row less late than the head, a pre-existing body-clock residual of this shape, not this rule's); OFF SE 13 +7 -> 0, mass 7 -> 0; the asleep print ROM 4019 vs ENG 4017 ON / 4018 OFF (the plain asleep turn's -2 / -1). Two first tries were RNG-bound (Spore + Tackle / Sludge Bomb: the engine's sleep turns and damage differ from the ROM's, --match-damage found no seed) and were deleted. `tests/rcl1StruggleAsleepHead.test.ts` pins the ROM rows (ON SE 197 4116, SE 13 4370; OFF SE 13 4192) and fails without the rule (4125 / 4199).

| gate | result |
|---|---|
| `npm run typecheck` (before the score9 snapshot) | exit 0 |
| census 0..199 both scenes (`17aa852f4:on 17aa852f4:off 2f4dd74cb:on 2f4dd74cb:off`, `LSD194_CENSUS_JOBS=2`, `rst197CensusDelta.py --digest --sound`) | ON and OFF: flat events identical 200 / 200, segmentation identical 200 / 200, 0 changed battles (63,867 / 62,469 commands), soundDigest changed 0, byte-identical shards 2 / 2 |
| score9 `rcl1` (`2f4dd74cb` snapshot) vs `mtr10`, 23 corpora x 2 (T2H held out) | **0 missing / 0 extra** in all 46 cells; 40 cells +0; T2Q ON **-196** / OFF -8, T2J ON **-210** / OFF -14, T2C ON **-62** / OFF -4; total 46,000 -> 45,506 (**-494**); no cell worse |

segdiff `mtr10 rcl1` (the only windows that moved): T2Q s8373 res45 / res46 103 -> 5 each (first row SE 197 +6 -> 0), OFF 4 -> 0 (SE 13 +4 -> 0); T2J s4456 res49 91 -> 5 (SE 197 +8 -> 0), res48 / res50 67 -> 5, OFF 6 / 4 / 4 -> 0; T2C s3753 res55 67 -> 5, OFF 4 -> 0. The 5 left per ON window is the Struggle body's -1 (five SEs), as in the lab.

Evidence: `.integration/evidence/rcl1/` (recheck.py / recheck-mass.txt, scan.py / struggle-decisions.txt, rows.py, lab1..lab4 labCompare runs, census/ + census-delta.txt, score9-*.txt, segdiff.txt, importers/, typecheck.log), `.integration/evidence/score9/rcl1/`.

## mtr11 (2026-12-11, integration lane, base `17aa852f4` = carry/mtr10 merged): Camouflage, Mist, Conversion and Growl live Scene ON adapters, 4 of the 34

Ranking: cheapest first, by what the script needs that the tree does not have yet: (1) an art asset or a task already ported (Mist's clouds and palette cycle, Camouflage's BG-alpha fade, Conversion's sixteen ObjBlend tiles, Growl's RoarEffect lines reused from Howl's `roarEffectWaveAt`), (2) a move reachable from a trainer battle at all (Teleport is not), (3) new art extraction plus a whole-scene palette operation (Lock-On), (4) a task with hundreds of rows of particles plus affine orbs (Charge), a new psychic-background orb task (Imprison) or three new sprite sheets (Mind Reader). The order tried was Teleport (dropped), Camouflage, Mist, Conversion, Lock-On (dropped), Growl.

| move | commit | live rows | dense framebuffer (both orientations, two fresh ROM runs each) | direct labs `mvs1-<move>-{player,opp}-on` | surrounding labs `mtr11-<move>-next-*` (move, then the foe's Tackle) |
|---|---|---|---|---|---|
| Camouflage 293 | `06ddc4906` | 139 | 139 / 139 rows 0 px | SE_M_FAINT_ATTACK ROM == engine | every print and SE row +0 |
| Mist 54 | `54de1b2e1` | 320 | 320 / 320 rows 0 px | 15 looped SE_M_MIST ROM == engine | 17 SE rows and 3 prints +0 |
| Conversion 160 | `02bcfa3a8` | 178 | 178 / 178 rows 0 px | 4 SE_M_SWIFT + SE_M_BARRIER ROM == engine | 7 SE rows and 3 prints +0 (engine seed 1) |
| Growl 45 | `b11e557b7` | 49 drawn + the cry wait | 49 / 49 rows 0 px | SE_M_STAT_DECREASE ROM == engine, cry rows GROWL_1 / GROWL_2 and the restore ROM == engine (`cry1CryTasks`) | 3 SE rows and 3 prints +0 (engine seed 1) |

Receipts: `tools/integration/fixtures/mtr11-{camouflage,mist,conversion,growl}-live-receipt.json` (`mtr11Receipt.ts`: SURSKIT carrier, all four slots the move, vs ONIX). Types: Camouflage and Conversion need a Surskit user (a Normal user fails against the lab environment).

Growl specifics: the attacker's GROWL_1 / GROWL_2 cry task rows (script frames 3 and 19, the restore after GROWL_2 + its length; `cryModeFrames.ts` gained the generated `CRY_GROWL_2_FRAMES` table, `genCryModeFrames.py` one MODES entry) and sbs1's SoundTask_WaitForCry hold (`growlCryWaitFrames`, now in `growl.ts`) are part of the live duration: 20 body rows + max(29, min(99, cry)), S-lead class (trail -1), so the sbs1 labs stay within 1 row. The target's ShakeMon2 replaces its idle x2 from its first tick and leaves it at 0.

Dropped:
- **Teleport 100**: unreachable in a trainer battle (`BattleScript_ButItFailed` runs before `attackanimation`), so no ROM window exists to match.
- **Lock-On 199** (about 20 minutes in, then deferred): needs a new `lock_on.png` art extraction (32x40, a 32x32 target plus 16x16 corners), a multi-step sprite state machine and a whole-scene white palette flash; it did not fit.
- **Charge 268, Imprison 286, Mind Reader 170**: not started. Charge is about 250 script rows (60 charging particles with linear translations and per-particle anim frames, a growing affine orb, a BG blend and monbg alpha); Imprison needs the psychic background plus `AnimTask_ImprisonOrbs`; Mind Reader needs three sheets (teal alert, opening eye, round halo) that are not extracted. The 15:28 cutoff left no room for any of them inside the 35-minute drop rule.

| gate | result |
|---|---|
| `npm run typecheck` (before the score9 snapshot) | exit 0 (4 m 46 s) on `6499916b2`; the first run caught an unused import in `battleResolutionPresentation.ts` (fixed in `6499916b2`) |
| census 0..199, both scenes (`17aa852f4` vs `6499916b2`, `LSD194_CENSUS_JOBS=2`, explicit commits, `rst197CensusDelta.py --digest --sound`) | ON flat events + segmentation (eventsDigest) identical 200 / 200, 0 changed battles (63,867 commands), soundDigest changed 0; OFF identical 200 / 200, 0 changed (62,469 commands), soundDigest changed 0 (no battle in 0..199 reaches a new move) |
| score9, both scenes, 23 corpora (T2H held out), `6499916b2` snapshot vs `mtr10` | all 46 cells done (T2C included): **0 missing / 0 extra / +0 mass / +0 exact in every one of the 72 table rows** (cells, sums); `.integration/evidence/score9/mtr11/totals.md` |
| importers of every file changed vs `17aa852f4` (85 explicit `git diff --relative --name-only` paths -> 1,085 test files, 44 batches of 25) | **INCOMPLETE**: 18 of 44 batches (450 of 1,085 files) ran, all 18 passed, 0 failed; the rest did not fit the 180-minute cap (score9 took until 16:11) |
| `npm run test:gate` (`--maxWorkers=2`, last) | 361 files / 2,851 tests passed, 0 failed (1 m 30 s) |

Remaining Metronome-only moves without a live adapter: **30** (34 - Camouflage, Mist, Conversion, Growl): 17 Wing Attack, 31 Fury Attack, 81 String Shot, 84 Thundershock, 99 Rage, 100 Teleport (unreachable), 119 Mirror Move, 127 Waterfall, 130 Skull Bash, 134 Kinesis, 141 Leech Life, 170 Mind Reader, 177 Aeroblast, 181 Powder Snow, 199 Lock-On, 221 Sacred Fire, 239 Twister, 267 Nature Power, 268 Charge, 274 Assist, 286 Imprison, 307 Blast Burn, 308 Hydro Cannon, 311 Weather Ball, 331 Bullet Seed, 333 Icicle Spear, 338 Frenzy Plant, 344 Volt Tackle, 346 Water Sport, 354 Psycho Boost. The five mtr9 drops (Waterfall, Twister, Water Sport, Powder Snow, Leech Life) are in that list but are not candidates.

Evidence: `.integration/evidence/mtr11/` (census/ shards, delta-{on,off}.txt, importers/, typecheck.log, lc-growl-*), `.integration/evidence/score9/mtr11/`.

PAPERCUT: the Camouflage commit shipped a typecheck error (`appTrace.ts` `species: species!`, fixed in the Mist commit) and Growl's moved helper left an unused import: no per-commit typecheck is cheap enough (about 5 minutes) to run on each move commit.
PAPERCUT: `soundEventProbe.py --frames 300` silently drops every SE after frame 300; surrounding labs need `--frames 900`.
PAPERCUT: the mvs1 direct labs fail for type-changing moves with a Normal user (Camouflage, Conversion); the carrier has to be a Surskit (`mvs1-other-side.json`).

## mtr12 (2026-12-11, integration lane, base `c5438a26c` = master with mtr11 merged): Rage, Fury Attack, Wing Attack and Icicle Spear live Scene ON adapters, 4 of the 30

Ranking: cheapest first, by how much of the script is a recombination of ported parts. (1) Rage 99: the Swagger anger marks, Horizontal Lunge, BlendMonInAndOut and ShakeTargetBasedOnMovePowerOrDmg are all ported; no new art. (2) Fury Attack 31: Horn Attack's horn art, Headbutt's attacker rotation and flashing hitsplat, ShakeMon. (3) Wing Attack 17: Steel Wing's contact body (elliptical sway, two gusts, slide out and back) without the metallic shine; no new art. (4) Icicle Spear 333: Pin Missile's arc reducer (`pinMissileEffectAtAge`) with one new 32x32 icicle sprite. Not attempted after those (nothing left looked like it would be dense ROM-exact inside the 35-minute rule): Bullet Seed (Random2 per seed, the faithful-random plan class), Thundershock (the lab foe Onix is Ground-type, so the move fails; a new foe needs new target-geometry fixtures), and the heavier moves listed below.

| move | commit | live rows | dense framebuffer (both orientations, two fresh ROM runs each) | direct labs `mvs1-<move>-{player,opp}-on` | surrounding labs `mtr12-<move>-next-*` (move, then the foe's Tackle) |
|---|---|---|---|---|---|
| Rage 99 | `d914543ec` | 71 | 71 / 71 rows 0 px | SE_M_SWAGGER2 x2 + SE_M_VITAL_THROW2 ROM == engine | 6 SE rows ROM == engine; the Tackle print +0 (the later "Rage is building" print is +5, see PAPERCUT) |
| Fury Attack 31 | `65574f042` | 37 | 37 / 37 rows 0 px | SE_M_HORN_ATTACK ROM == engine | Tackle, first hit and print +0; the second hit's SE 166 is +2 (PAPERCUT) |
| Wing Attack 17 | `b1e5081fe` | 87 | 87 / 87 rows 0 px | SE_M_WING_ATTACK x2 + SE_M_DOUBLE_SLAP x2 ROM == engine | 7 SE rows, both prints +0 |
| Icicle Spear 333 | `59b3777b3` | 83 | 83 / 83 rows 0 px | SE_M_ICY_WIND + SE_M_HORN_ATTACK x3 ROM == engine | 7 SE rows on the first turn +0; the second use is +4 (PAPERCUT) |

Receipts: `tools/integration/fixtures/mtr12-{rage,furyattack,wingattack,iciclespear}-live-receipt.json` (`mtr12Receipt.ts`, SURSKIT carrier vs ONIX). All four joined shape-A (`MTR8_SHAPE_A_MOVE_IDS` / `SHAPE_A_RULE_IDS`: 292, 233, 99, 31, 17, 333), the `iu120Rows` mirror and the issue142 shadow rows in the same commit. Script SEs come through the live adapters only; the Icicle Spear SE table frames (9, 32, 49, 65) are correct once shape-A is registered, no hand-written ops. `ont193SceneOnTails` control moved from Wing Attack to Thief 168 (still 32 rows). `811ff622c` regenerates `animAssetsFull.ts` with its generator (the hand-added icicle entry broke `tests/dl4AnimAssets.test.ts`; the importer run caught it; contents unchanged, only import numbering).

Dropped / not attempted (none of the four above were dropped):
- **Bullet Seed 331**: Random2 per seed, the faithful-random plan class (`outsideCatalogueFaithfulRandomBodies`); not attempted.
- **Thundershock 84**: the lab foe Onix is Ground-type, so the move fails against it; a new foe needs new target-geometry fixtures; not attempted.
- **Kinesis 134, Aeroblast 177, Sacred Fire 221, String Shot 81, Hydro Cannon 308, Skull Bash 130, Weather Ball 311, Psycho Boost 354, Volt Tackle 344, Blast Burn 307, Frenzy Plant 338**: new art, backgrounds, screen inversion or multi-sheet sprites; not started. Mirror Move 119, Assist 274 and Nature Power 267 call other moves.
- Teleport (unreachable), the five mtr9 drops, Lock-On, Charge, Imprison and Mind Reader were skipped as the brief says.

| gate | result |
|---|---|
| `npm run typecheck` | exit 0 on `811ff622c` (final HEAD, 4 m 46 s); also exit 0 on `59b3777b3` (4 m 30 s) |
| census 0..199, both scenes (`c5438a26c` vs `59b3777b3`, explicit commits, `rst197CensusDelta.py --digest --sound`) | ON flat events and segmentation identical 200 / 200, 0 type-sequence changes, 63,867 commands identical, soundDigest changed 0; OFF identical 200 / 200, 62,469 commands |
| score9, both scenes, 23 corpora (T2H held out), `59b3777b3` snapshot vs `m1-c5438a26c` | all 46 cells done: **0 missing / 0 extra / +0 mass / +0 exact in every table row**; `.integration/evidence/score9/mtr12/totals.md` (the snapshot predates `811ff622c`, which only reorders `animAssetsFull.ts` imports) |
| importers of every file changed vs `c5438a26c` (81 changed paths -> 639 test files, 26 batches of 25) | **COMPLETE**: 26 of 26 batches ran; batch 14 failed once (`dl4AnimAssets`, fixed in `811ff622c`) and passed on the re-run; every other batch passed first time; `.integration/evidence/mtr12/importers/` |
| `npm run test:gate` (`--maxWorkers=2`, run on `59b3777b3`; `811ff622c` changes only the generated file) | 361 files / 2,851 tests passed, 0 failed (1 m 40 s) |

Remaining Metronome-only moves without a live adapter: **26** (30 - Rage, Fury Attack, Wing Attack, Icicle Spear): 81 String Shot, 84 Thundershock, 100 Teleport (unreachable), 119 Mirror Move, 127 Waterfall, 130 Skull Bash, 134 Kinesis, 141 Leech Life, 170 Mind Reader, 177 Aeroblast, 181 Powder Snow, 199 Lock-On, 221 Sacred Fire, 239 Twister, 267 Nature Power, 268 Charge, 274 Assist, 286 Imprison, 307 Blast Burn, 308 Hydro Cannon, 311 Weather Ball, 331 Bullet Seed, 338 Frenzy Plant, 344 Volt Tackle, 346 Water Sport, 354 Psycho Boost.

Evidence: `.integration/evidence/mtr12/` (census/, importers/, gate.log, typecheck2.log, per-move probes and labs), `.integration/evidence/score9/mtr12/`.

PAPERCUT: after Rage the engine's "Rage is building" print is +5 on both surrounding labs (not pinned).
PAPERCUT: multi-hit hits beyond the first are unpinned: Fury Attack's second-hit SE 166 is +2, and after Icicle Spear's first turn the engine prints an extra multi-hit message and the second use is +4 on both labs.
PAPERCUT: `steelWing.ts`'s Wingull-pair Y_PIC_OFFSET constants are not generic; `wingAttack.ts` cancels them for the Surskit carrier.
PAPERCUT: a hand-edit of the generated `animAssetsFull.ts` is only caught by `tests/dl4AnimAssets.test.ts`, which is outside the per-move test set; run `node --experimental-strip-types tools/build/generateAnimAssetsFull.ts` after adding an asset.
PAPERCUT: `tsc --noEmit` runs out of heap; use `npm run typecheck` (8 GB, flock, `tsc -b`, about 5 minutes).
PAPERCUT: a Thundershock lab needs a non-Ground foe (the shared Onix lab foe blocks Electric moves).

## mtr13 (2026-12-11, integration lane, base `230b40fcc` = master with mtr12 merged): Thundershock, String Shot and Kinesis live Scene ON adapters, 3 of the 26

Written by the supervisor at the 2026-12-12 fold: the worker stopped on an expired login (the 12-11 run's end) after its score9 and before this section.

| move | commit | dense rows (both orientations, two fresh runs) | script SEs |
|---|---|---|---|
| Thundershock 84 | `2e2050366` | 141 / 141 rows 0 px (ElectricBolt's five sprites, target + background black blends, eight ElectricityEffect arcs) | 118, 119, hit 13 |
| String Shot 81 | `d99258b92` | 214 / 214 (Spider Web's thread task with 18 recycled threads, monbg + background black blend, three string-wrap sprites) | 129 x6, 130 |
| Kinesis 134 | `7c8f0e43d` | 266 / 266 (Psychic background fade, the bent-spoon sprite, the alert zap sprites) | 189, 196 x2, 176 x3, 194 |

Each move's Tackle surrounding lab is +0. Receipts: `tools/integration/fixtures/mtr13-{thundershock,stringshot,kinesis}-live-receipt.json` (`mtr13Receipt.ts`). Dropped: Weather Ball 311 (its
script branches on battle weather; the live adapter path could not see the weather, so only the no-weather case would be exact).

Gates: score9 `mtr13` vs `mtr12` +0 in all 46 cells, 0 missing / 0 extra (worker). Supervisor, on the merge with master `1cd2abb1c` (`9dc07f0a3`, src == the fold `018424822`): importer set of the 14
changed src files 1,088 files / 44 batches, 0 failed; `test:gate` 361 files / 2,851 tests; census 0..199 vs `1cd2abb1c`: flat events, segmentation, commands and soundDigest identical 200 / 200 in both scenes
(byte-identical shards).

Remaining Metronome-only moves without a live adapter: **23** (26 - Thundershock, String Shot, Kinesis): 100 Teleport (unreachable), 119 Mirror Move, 127 Waterfall, 130 Skull Bash, 141 Leech Life,
170 Mind Reader, 177 Aeroblast, 181 Powder Snow, 199 Lock-On, 221 Sacred Fire, 239 Twister, 267 Nature Power, 268 Charge, 274 Assist, 286 Imprison, 307 Blast Burn, 308 Hydro Cannon, 311 Weather Ball,
331 Bullet Seed, 338 Frenzy Plant, 344 Volt Tackle, 346 Water Sport, 354 Psycho Boost.

PAPERCUT: a Thundershock lab needs a non-Ground foe (the shared Onix lab foe blocks Electric moves).
