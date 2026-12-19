# rpa3d: the rolls between GO ON and the battle start, ROM vs engine

rpa3 made the next-trainer roll at GO ON follow the live `gRngValue`. The read-only scout rpa3c (`.integration/briefs/rpa3c-rolls.md`) listed five more
rolls that read a stored cursor. rpa3d measured each on the ROM first, then fixed the one the ROM proves and the engine can follow exactly (item 1).
Evidence: `.integration/evidence/rpa3d/` (`rerun.txt`; `rom/` the ROM rounds, `table.py` their battle-start rows, `paths.txt`, the engine probes).

## The measurement

The round driver's gap record (`REPLAY_GAP=1`, any `REPLAY_DWELL`, `tools/audio/romRoundDriver.py` `drive_between`) now runs on to the next battle's start:
every frame whose LCG did not step exactly once (a script or loop draw), each change of the enemy party's three personalities, the transition task's id
(`Task_BattleTransition` `tTransitionId`) and `gRngValue` at the frame `gMain.inBattle` sets. A new dwell screen `intro` holds the presses K frames from
the battle room's first frame (the walk-in and the opponent's intro text, after the prompt is answered). The engine side is
`tools/integration/gapEngine.ts --dwell-probe intro:K1,K2,..` (`engineBattleStartUnderDwell`): the reference game walks from its anchor to the next battle's
first command with the presses held the same way and reads the same values. (The ROM's presses cannot be replayed past the roll: the engine's reference game
meets another trainer, so its text pages differ.)

ROM runs (Scene off, power-v1): 2993001 never (no dwell, `20@0:room`, `150@0:intro`, `REPLAY_ROUNDS=2`), 2160000 never c3 (no dwell, `20@5:room` before the
Factory Head), 2160062 weakest c0 (no dwell, `30@1:room`, `200@1:intro`, a swap every gap). 46 gaps with a battle start.

| # | Roll | ROM | Engine before rpa3d | Verdict |
|---|------|-----|---------------------|---------|
| 1 | The battle's RNG (turn 1 on) | the battle starts from `gRngValue` at the inBattle frame: the first action menu is k = 2 or 4 draws on, the round replay's alignment k for the same battle, 46 of 46. A dwell moves it: 2993001 battle 2 `e9014a40` (no dwell) / `2f210c31` (room 20); the Head 2160000 battle 7 `6020b654` / `c0d15fa6` (room 20); after a swap 2160062 battle 3 `06d5340e` / `69a718f5` (intro 200) | the round's stored value (roll end): seed 28 battle 2 menu RNG `14a696e5` at intro dwells 0, 250 and 400 (inBattle at 1287 / 1331 / 1450) | **DIFFERS** at every timing after the roll (room, intro; goon / postwin move the roll, so the stored value moved only with them). **Fixed** (below) |
| 2 | Opponent personalities / ability slots | rolled at the battle start from the live cursor, one rejection loop per mon, the three loops 4..12 frames apart: 2993001 battle 2 `7eabeb72,9e727eed,59aab188` (no dwell) / `1252977d,330f8272,59aab188` (room 20, intro 150); 2160062 battle 3 `fb5c904f,..` / `60fd0930,b4cce2b0,e8662031` (intro 200) | fixed at the GO ON roll: seed 28 `a2dd2dce,49559fba,38e1a272` at all three intro dwells | **DIFFERS** (intro / room dwell). Not fixed: see "What blocks 2-5" |
| 3 | Factory Head party | `FillFactoryBrainParty` at the battle start from the live cursor: 2160000 battle 7 sets [307, 195, 208] in both runs (the set-id rejection loop converged: 131 vs 145 draws end on the same stream position), third personality `759e0cc4` (no dwell) / `a25067bc` (room 20) | rolled at the swap's resolution from the stored battle-end value: no timing moves it | **DIFFERS** (room dwell; the personalities, the species only when the loops do not converge). Not fixed |
| 4 | Transition | one `Random() % 11` after the third loop, live: 29 / 39 (2993001 battle 2, no dwell / room 20), 29 / 40 (2160062 battle 3, intro 200). The loops draw 43..351 non-VBlank values in 18..31 frames (`table.py`; 46 gaps) | live, but after a fixed 278-draw block at elapsed 0 / 11 / 18 and the draw at 26: seed 28 table index 9 / 11 / 5 at intro 0 / 250 / 400 | **DIFFERS** (the cursor: the block is the anchor trace's counts, not the opponent's). Not fixed |
| 5 | Draft rentals' personalities | rolled when the select screen opens: 2993001 round 2 (`REPLAY_ROUNDS=2`), the three rented personalities are draws 402, 412 and 483 after the deal's last draw (the briefing's VBlank frames, which its A presses gate) | back to back after the deal's first-opponent roll (a function of the deal alone) | **DIFFERS** (one timing measured: ~400 draws the engine does not have). Not fixed |

## Fix: item 1 (an RNG-timing change)

`core.ts` hands its live `rngValue` to `advanceFactoryRoundBattleStartIntro` once the intro is past the inBattle frame (rngMode `frontierBattle`: the VBlank
draws have stopped, so the value is the ROM's `gRngValue` at inBattle); the orchestrator keeps it (`liveBattleRngValue`, one-shot) and `startCurrentBattle`
seeds the battle from it (`preCommandRngCalls` 0: the battle's own start draws make the k). Every path into a battle goes through that one seam: the first
battle after a draft, later battles with and without a swap, the Factory Head, a chained round's first battle, `start: "after-save"`
(`paths.txt`: 49 battles over 11 sessions, liveToMenu = 2 on every one).

Injected cursors still win: a round built with `adoptedInitialOpponent` / `adoptedInitialBrainOpponent` (the round replay's `adoptedOrchestrator`, the
canonical anchor's `createFactoryAnchorSession` with `ANCHOR_BATTLE_1_BATTLE_INIT_RNG_VALUE`) keeps its `freshBattleRngValue` / `preCommandRngCalls` for
battle index 0, and the round mode the replay tools run never passes a live value (they drive the orchestrator, not core), so their battles start from
the ROM's cursor exactly as before.

Tier 1: `tests/rpa3dLiveBattleSeed.test.ts` (the ROM's inBattle -> menu values of seven battle starts, no swap / Head / after a swap, each with and without
a dwell; the engine's battle RNG at its first command = the live value at inBattle + 2 at intro dwells 0 / 250 / 400, three different battles; fails
without the fix).

What the site changes: from the first battle of every challenge on, the battle's rolls (turn order ties, accuracy, damage, crits, the AI's random
choices) follow when the player pressed through the room, the intro text and the transition, as on the cartridge; the distribution is unchanged. Older
recorded games replay on their own build only.

## What blocks 2-5

The ROM rolls the opponent's three personalities (and the Head's sets) inside one long main-loop pass: the VBlank interrupt keeps drawing `Random()`
while `CreateMonWithEVSpreadNatureOTID` builds each mon, so the loops start 4..12 frames apart (`mons@` in `table.py`: [0, 9, 17], [0, 7, 17], [0, 4, 11],
[0, 12, 19], ..) and a loop can be cut by a VBlank draw (2993001 battle 3's third loop: 8 candidates in one frame, 11 in the next). The spacing is CPU
time (no fixed schedule: 18..31 frames from the first loop to the transition draw, and [0, 4, 11] came with two different trainers' teams), so the engine can only land on the ROM's personalities, transition and
battle-start cursor with a cycle-cost model of mon creation; with its fixed 0 / 11 / 18 / 26 schedule it would roll from the live value but on the ROM's
cursor almost never (none of the 46 gaps has that schedule). Item 5 has the same shape (six `CreateMon` loops at the select screen's open). Rejection
loops partly converge (item 3's species), which a model would have to reproduce too. Next step for these: measure the per-mon creation cost (species,
learnset length, loop count) on ROM frame traces, then decide.

## Re-pins and gates (commit `7cbf58465`)

Re-pinned (every seeded battle moved; the assertions are unchanged, the seeds or trajectory values move): `factoryLibrary` (two wins: player seed 3 -> 4),
`flow1` (Dig recall 163 -> 82), `hit1` (Twineedle 363 -> 8, Rock Blast 2 -> 26, Fury Swipes 40 -> 36; every hit on the ROM's rows), `lbrd` (all roles -> 16),
`randomRoundSoak` (seven-win seam and full seeds 0 / 1 trajectory values, Baton Pass 13 -> 4, chain 2 -> 3), `sst1` (37 -> 26), and `rnc1` re-recorded from a
new frame-catcher ROM run of seed 12 (`CATCHER_RNG2=1`: the 20 pinned rows pixel-identical with the ROM's words). Scans: `.integration/evidence/rpa3d/scan*.ts`.

Importers of `core.ts` and the orchestrator 726 files PASS; `npm run test:gate` 361 files / 2,852 tests PASS; typecheck 0. Census 0..199 both scenes vs
`sv-20261219/census-m1`: identical 200 / 200 (flat events, segmentation, commands, byte-identical shards): the census plays its battles through the
orchestrator's round mode, which has no live value, so it does not move. Day job: 8 matched rounds of `round-hunt/20261219` re-driven on the new tree
(Scene off and on, never / weakest / random / cancel, chained `REPLAY_ROUNDS` 3 and 5, a prompt delay; 90 battles): 8 / 8 MATCH. Soaks: `--policy vanilla --seeds 0:20` OK 20 / 20 (0 crash, 0 hang), `--policy winning --seeds 0:20 --parallel 2` OK 20 / 20.

## rpa3e: the CPU cost of the battle-start rolls (items 2-5), measured; no engine change

Question: is the frame on which each VBlank draw lands between the battle start's main-thread draws (the three personality rejection loops, the
transition's `Random() % 11`) a deterministic function of what the engine knows (species, set, nature target, loop count, start phase), so that the
engine could roll items 2-4 on the ROM's cursor? Answer: **no** (decision (b)); no `src` change. Evidence: `.integration/evidence/rpa3e/` (`rerun.txt`).

**Measurement.** `cycwrap.py` runs the round driver (`romRoundDriver.py`, the rpa3d gap record) with a savestate ring: when the opponent party's first
personality changes it rewinds 12 frames and re-runs them by single-stepping the CPU (`core.step`, same keys; the re-run is checked against the
frame-level run) to the transition draw + 1 frame, recording every `Random()` call (caller, scanline, master cycles), the entries of
`DoSpecialTrainerBattle` / `CreateMonWithEVSpreadNatureOTID` / `CreateMon` / `CalculateMonStats` / `VBlankIntr`, and main-thread cycles apart from
IRQ cycles (CPU mode). 24 ROM rounds, Scene off and on: the eight rpa3d views, day-job seeds 2160003 / 2160009 / 2160011 / 2160110 (challenges 2, 3,
7), fresh seeds 2997000-2997007 (two lost battle 1), dwells at room / intro: **84 battle starts, 72 distinct** (a battle start repeated
byte-identically in another view counts once), one of them the Factory Head (2160011 c2 battle 7: `FillFactoryBrainParty`, its set-id loop draws in
`GetFactoryMonId`). Level 50 only.

**Where the CPU goes.** The rejection loop is cheap (~3,200 cycles per candidate: `Random32` and a `% 25`). Each mon costs 0.88M..3.29M main-thread
cycles from its loop to the next one (median 2.06M, ~7 frames): `CreateBoxMon` / `GiveMonInitialMoveset` / two `CalculateMonStats`, i.e. hundreds of
`GetSubstruct` (a `% 24` of the personality in libgcc's shift-subtract divide), `CalculateBoxMonChecksum`, `DecryptBoxMon`. The pass starts mid-frame:
`DoSpecialTrainerBattle` runs 176,077..218,126 cycles after the VBlank interrupt (a script pass that began the frame before), and every frame's IRQ
work (VBlank: the sound mixer, DMA, the battle-scene presentation) takes 31,213..67,034 cycles (mean 43,602, sd 7,738; Scene on the same).

**Is it deterministic?** The main-thread part nearly is: a mon with the same species, set and personality costs the same to within 0..802 cycles in 40
of 43 repeats (2,892 / 2,898 / 8,798 in three: the interrupt lands at another point of the prefetch / wait-state pattern); the same set with another
personality moves it by up to 128k cycles (candidate count and the personality's divide costs). The rest is not: the same battle start under another
view (a dwell at an earlier screen, Scene on) moves the start phase by up to 4,430 cycles and the window's IRQ total by up to 38k (the sound mixer's
load follows the music's position, which the engine does not model; audio is deferred).

**What a model must hit.** A view's "signature" (between which main-thread draws each VBlank draw falls) fixes the opponent's personalities, the
transition id and the battle-start cursor. Margin of a gap = the smallest distance, in main-thread cycles, from a VBlank draw to a main-thread draw:
>= 1,000 cycles in 54 / 72 gaps, >= 3,000 in 48, >= 10,000 in 41, >= 30,000 in 19 (`margin.txt`). Hit rates of model classes that use the ROM's
**exact** per-mon main-thread costs (an upper bound for any cost model the engine could carry):

| Model (main-thread costs exact from the ROM) | Hit |
|---|---|
| start phase and per-frame IRQ exact (the trace itself) | 72 / 72 |
| IRQ exact, phase = median (195,679) | 45 / 72 |
| phase exact, IRQ = each gap's own per-frame median | 50 / 72 |
| phase exact, IRQ = global mean per frame | 18 / 72 |
| phase = median, IRQ = mean (the best an engine without a CPU / sound-cost model can do) | **23 / 72 (32 %)** |
| the current engine's fixed schedule (loops at frames 0 / 11 / 18, transition draw at 26, no split loop) | 0 / 72 |

So the >= 90 % bar needs the per-frame IRQ cost (the m4a mixer's CPU load) and the start phase to within ~1,000 cycles, plus a cycle-accurate port of
the creation path's costs; even then the 18 gaps with a margin under 1,000 cycles sit inside the ~800-cycle jitter of identical main-thread work.
That is CPU and sound emulation, not a timing model: a deterministic dominant timing (D4) does not exist here. A partial model (23 / 72 at best with
exact costs) is not shipped: it would need the cost port first and still miss two thirds of the views.

**Item 5** (the draft's six rentals at the select screen's open) was not cycle-traced; it is the same creation path in one pass (rpa3d: draws 402 /
412 / 483 after the deal), so the same IRQ and phase terms apply. **Item 3:** the 2160000 c3 battle-7 rows of rpa3d are a regular trainer in the trace
(three `CreateMonWithEVSpreadNatureOTID` from `DoSpecialTrainerBattle`, no `GetFactoryMonId` draw); the Head's start is the 2160011 c2 battle 7 trace.

**What a fix would need:** a per-frame CPU-load model of the VBlank work (sound mixer by song position and voices, presentation DMA), the script
pass's cost up to `DoSpecialTrainerBattle`, and per-call costs of the box-mon accessors and libgcc divides by personality, validated to < 1 kcycle
over ~7M cycles; or recording the ROM's draw schedule per view, which is replay, not a model. Until then items 2-5 stay rolled from a fixed schedule:
same distribution, not the ROM's draws for the same presses.
