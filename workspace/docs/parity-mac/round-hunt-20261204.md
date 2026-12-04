# Round hunt 2026-12-04: the 13 DIFFER rounds, re-driven (step rht2)

The day job's hunt (`.integration/evidence/round-hunt/20261204/`) ran 2,143 rounds: 2,130 MATCH, 13 DIFFER, 0 tool error. All 13 were re-driven
with their `rerun.txt` lines into `.integration/evidence/rht2/` (git-ignored; base master `4d3a3b468`, engine source unchanged). The one
non-cap round (2011240) ran with the day job's caps (`redrive/`); the 12 cap-shaped rounds ran with `REPLAY_FRAME_BUDGET=260000
REPLAY_DRIVE_FRAMES=260000` (`redrive-raised/`), and the three that still showed a last-state difference ran again at 420,000
(`redrive-raised2/`).

| class | rounds |
|---|---|
| Real difference, source-proven: **replay-tool alignment**, not the engine (2011240) | 1 |
| Cap artifact: MATCH once the caps are raised (the battle ends on its own) | 6 |
| Endless Struggle stall: engine = ROM state for state up to the cap, neither side ever ends it | 6 |
| Tool error | 0 |

## The real difference: 2011240 (alignment picks k=17, the right one is k=18)

Not an engine rule. The engine's AI decision is draw-for-draw the ROM's (absorber `%3` at `battle_ai_switch_items.c:128`, then
`HasSuperEffectiveMoveAgainstOpponents(FALSE)` `%10` at `:305`, four sims `battle_ai_script_commands.c:341`, 8 `Cmd_get_ability`-shaped draws in
CheckBadMove, one CheckViability draw, the tie draw). What is off is where the round replay lines the engine up with the ROM.

- `tools/integration/soundCensusRomReplay.ts` `alignedPlay` (:701-739) picks `fresh` = the ROM menu rng stepped back k draws, and accepts the
  first k (0..48) where the engine's `gRandomTurnNumber` equals the ROM's and the engine's action-menu rng is within 32 draws behind the ROM menu.
  The comment at :706-709 already says the 16-bit turn number can repeat by chance.
- Here it repeats on two adjacent states: the ROM chain is `4071034146 -> 23942125 -> 23941724 -> 4190927263`, and both `23942125` and
  `23941724` have upper 16 bits 365 (the state sits next to the LCG's near-fixed point). The ROM's real turn-number draw (frame 1867,
  `BattleTurnPassed`, `battle_main.c:4013`) is the first (`23942125`); the ROM then draws the absorber (`23942125 -> 23941724`) and the
  HasSuper `%10` (`-> 4190927263`) before the sims (`421042982, 3559130017, 4227267072, 3830764147` = 92, 96, 94, 96, equal to
  `setup.opponentAiSimulatedRng`). ROM call sites, from a one-step Random probe (`.integration/evidence/rht2/ai/sites.json`):
  absorber at `battle_ai_switch_items.o+0x278` (`0x8062e70`), HasSuper at `+0x648` (`0x8063240`, the `Random` return inside
  `HasSuperEffectiveMoveAgainstOpponents`).
- The tool chose k=17 (`engine.json` battle 0: `alignment.candidates = [{k:17, j:15, verified:true}]`): the engine's turn-number draw is then
  the ROM's absorber draw, and the engine is one draw late for the whole turn-1 AI decision (engine sims 96,94,96,85; ROM 92,96,94,96; the
  turn-2 choice flips to Fire Blast against the ROM's Blizzard, because the engine's TryToFaint then scores Fire Blast 37 vs Blizzard 36).
  k=18 is also turn-number-consistent and also "verified" (the sims only have to appear somewhere in the forward draws from the engine's menu
  rng), but it is the right one: the engine's drawA/drawB and its absorber/HasSuper then fall on the ROM's turn-number/absorber/HasSuper.
- Proof: the engine's `round` mode on the saved setup with `--known-k=18` (`.integration/evidence/rht2/k18/`) matches the ROM's first 8
  states (0 before). It cannot be driven to the end from here: the ROM drive is closed loop and
  followed the k=17 engine's decisions, so a faithful re-drive needs the fix below.
- Fix, one step for the next worker (tool, not engine; no engine change is needed or proposed): in `alignedPlay`, do not stop at the first
  verified candidate. For each candidate also require the engine's own turn-1 AI sims (from the live driver's decision draws, e.g. record
  them in `play()` where `submitLiveFactoryAiDecision` runs, `factoryRoundBattleOrchestrator.ts:1962`) to equal `setup.opponentAiSimulatedRng`
  exactly, instead of "four consecutive values appear among the forward draws" (`simVerified`, :711-716). Then re-drive 2011240 and add a round
  fixture. Rounds with a single hit are unaffected; only rounds where two adjacent states share the turn number change.
  Cost to find it: the ROM's menu rng is read after the whole AI decision, so "the engine is one draw late" only shows up as shifted sims.

## One row per round

| id (seed) | class | first diff | cause / fix |
|---|---|---|---|
| 2011240 (power-v1 random c5) | real: alignment tool | battle 0, state 0 (engine row `[9,0,138,325,2321504506,...]`, ROM `[0,0,138,155,2808860221,...]`); ROM drive then ends "party menu without a switch decision" | `alignedPlay` took k=17, k=18 is right (above); `--known-k=18` gives 8 matched states |
| 2010235 (census weakest c2 on) | cap artifact, MATCH | ROM frame-cap | MATCH 17/17, 3 battles |
| 2010422 (random-v1 never c3 on) | cap artifact, MATCH | ROM frame-cap | MATCH 94/94 |
| 2010651 (random-v1 cancel c2 on) | cap artifact, MATCH | ROM frame-cap | MATCH 92/92, 2 battles |
| 2011201 (census never c3) | cap artifact, MATCH | ROM frame-cap | MATCH 167/167 |
| 2011730 (power-v1 random c3 on) | cap artifact, MATCH | ROM frame-cap | MATCH 108/108, 3 battles |
| 2011834 (census never c1) | cap artifact, MATCH | ROM frame-cap | MATCH 42/42, 3 battles |
| 2010067 (power-v1 cancel c2 r3) | endless stall | none: 398 of 398 states match, engine stops at its budget | Struggle (165, 165) on 2,636 of 4,659 rows |
| 2010517 (power-v1 cancel c4 r3) | endless stall | none: 377 of 377 | 1,081 of 4,389 rows |
| 2010957 (random-v1 weakest c7) | endless stall | none: 335 of 335 | 1,749 of 4,170 rows |
| 2011931 (power-v1 weakest c2 d151@5) | endless stall | none: 401 of 402 (the last state is past the ROM's cap row) | 3,294 of 4,309 rows |
| 2011390 (power-v1 weakest c7, battle 2) | endless stall | none: 675 of 679 at 420,000 (425 of 427 at 260,000) | 6,698 of 7,159 rows; the last 4 engine states lie past the ROM's last row (the ROM stops mid end-of-turn: player healed to 176, foe at 93; the engine's next state has the foe at 95, which reads as the next heal) |
| 2011825 (ai-v1 weakest c4 on, battle 1) | endless stall | none: 454 of 456 at 420,000 (293 of 294 at 260,000) | 4,388 of 4,837 rows |

`wideDiffPoints` is 0 in all 12 cap-shaped rounds. Per-round output: `.integration/evidence/rht2/redrive-raised{,2}/ID.{cmp.json,drive.json,req.json,stderr,d/}`
(`.integration/evidence/rht2/classify.py DIR` prints the table; the day job's own files are in `round-hunt/20261204/`).

## Stall or long?

The 6 MATCH rounds are finite battles that the day job's 80,000-frame ROM cap cut off (the same finding as rht1). The 6 stalls are Struggle
loops as in rht1: (165, 165) is the last-move pair on 25-94 % of the rows, HP stays in a band (for example 2011390 last quarter: player 165-176, foe
75-95), and the ROM timeline and the engine agree to the cap. The recommendation of `round-hunt-20261203.md` stands (default cap about 200,000,
report "stall (match so far)" instead of DIFFER); with it only the alignment case would remain in this hunt's DIFFER list.

## Not done

- The alignment fix and the 2011240 round fixture (above). No engine file changed, so no new Tier-1 test; `npm test` and `npm run build` were not
  run (they conflict with the box rules).
- Whether other rounds in the 2,130 MATCH set carry two verified `alignedPlay` candidates and were matched by luck is not measured. `alignedPlay`
  stops at the first verified k, so `engine.json` cannot show it; the fix should log every verified candidate to make it countable.

## rht3: the alignment fix, 2011240 re-driven, 32-round regression

Step rht3 (base master `caca048b2`, engine source unchanged; evidence `.integration/evidence/rht3/`, git-ignored).

**The fix** (`tools/integration/romReplayAlignment.ts`, used by `alignedPlay` in `soundCensusRomReplay.ts`). rht2's suggestion held. `setup.opponentAiSimulatedRng`
is the ROM's `gBattleResources->ai->simulatedRNG` read at the lab's first action menu (`soundEventProbe.py:480`, `romRoundDriver.py:198`); it is valid when
the opponent's reply byte 1 is 10 (a move chosen). The engine's own turn-1 sims are computed from its action-menu state: the switch policy's draws
(`evaluateFactoryAiSwitchPolicy`, the function the live driver runs first), then four `100 - Random() % 16` draws; both the scored and the mask-0 chooser draw
the sims first (`factoryAiDecisionPolicy.ts:1022`, `:367`). A candidate k is STRICT when those four equal the ROM's exactly, in order. The first strict k wins; with
none the old rule decides (first loosely verified, else first turn-number hit). `alignment.path` is `strict`, `known` (the earlier search's k, reused only when
not strict-false), `fallback-verified`, `fallback-first` or `no-reference` (no valid ROM sims); every candidate carries `verified`, `strict` and the engine's
sims (`engine.json` battles[].alignment, and the `alignment` block of each `round-compare` row). `ROM_REPLAY_ALIGN_SCAN=1` scans all 49 k after a hit.
On 2011240: k=17 engine sims 96,94,96,85 (not strict, but "verified" by the old rule), k=18 sims 92,96,94,96 = the ROM's (strict).

**2011240**: `REPLAY_OUT=.../rht3/main REPLAY_SCENE=off tools/audio/romRoundReplay.sh 2011240 power-v1 random 5` (the day job's exact line, default caps):
MATCH, alignment k=18 on the strict path, 14 of 14 engine states on the ROM timeline, wide diff points 0, the ROM's battle ends as a loss (outcome 2)
and so does the engine's (`roundLost`). No engine difference: the whole difference was the tool's k. Fixture
`tests/fixtures/round-replay/alignment-adjacent-turn-number-2011240.json.gz` (3 KB, in `parityMacRoundReplayFixtures.test.ts`) and
`tests/romReplayAlignment.test.ts` (pure helpers; and the engine's own search on the fixture: k=17 `verified` and not `strict`, k=18 strict).

**Regression** (32 rounds that MATCHED in the day job, picked across the plan: policies power-v1 14 / census 7 / ai-v1 7 / random-v1 4; swaps cancel 11,
weakest 10, never 6, random 5; scene off 19 / on 13; challenges 0..7 (c5 with symbols 1: 3 rounds, symbols 1 in all 3 of the gold rounds); 4 three-round
chains (r3); 5 `REPLAY_PROMPT_DELAY` rounds; 85 battles, 1,421 turns). Commands: `.integration/evidence/rht3/reg/rerun.txt` (built from plan.txt as `round-one.sh`
does; plan `reg-plan.txt`). Result: **32 of 32 MATCH**, 0 tool errors.

| alignment path (full search per battle, engine-only scan of the saved setups, `scan/`) | battles |
|---|---|
| strict | 32 (battle 0 of each round, the only battle with a valid ROM reference) |
| fallback (verified or first) | 0 |
| no-reference (old rule, unchanged) | 53 |
| chosen k differs from the old rule's | 0 |

Ambiguity under the OLD check: 1 of the 32 referenced battles had two loosely verified candidates (2011628-power-v1-cancel-c6-d64@1, battle 0: k=18 and
k=19); the old rule took the first (18), so it was luck-matched, and the strict check confirms 18 (so rht2's open question: 1 of 32 = 3 %, 1 of 85 battles had
more than one turn-number hit at all). The drive runs themselves (`reg/*.cmp.json`) show `known` for later re-runs of a battle.

**Open finding**: for battle n >= 1 of a round the lab's snapshot has the opponent reply `[33,0,0,0]` (no move yet), so `opponentAiSimulatedRng` is stale; the engine's
sims at the chosen k equal it in 0 of 53 such battles. Those 53 battles have no sims discriminator (the old rule: first turn-number hit, as before; all 53
turn compares MATCH). A 16-bit turn number repeats inside the 48-draw window about once in 4,000 seeds, so the risk is small but not zero; a discriminator
for them would need another ROM fact (for example the ROM's draw count between the turn number and the menu). Not done.

## Night triage tool (rht4)

`tools/replay-hunt/triageRoundHunt.sh .integration/evidence/round-hunt/YYYYMMDD` automates what rht1 and rht2 did by hand (how-to: `round-replay.md`, "Night
triage of a round-hunt day"). It sorts each DIFFER round by shape (cap-shaped: engine "frame budget" or ROM "frame-cap" with the first divergence at 90 %
of the 80,000 cap or later; early: everything else, listed first and re-driven with the exact `rerun.txt` line), re-drives the cap-shaped ones with
`REPLAY_FRAME_BUDGET=REPLAY_DRIVE_FRAMES=260000` (3 parallel, `nice -n 10`, per-round timeout, output under its own triage dir, resumable) and classifies
the result into `needs-worker`, `still-differ`, `tool-error`, `stall`, `cap-artifact` or `now-match`, with `triage.md` / `triage.json`. On both existing days it
reproduces the hand triage exactly: 20261203 = 2 now-match (the two early Color Change rounds, fixed since) + 9 cap-artifact + 7 stall in 20.5 minutes;
20261204 = 1 now-match (2011240, the rht3 alignment fix) + 6 cap-artifact + 6 stall in 13.5 minutes (13 rounds); no round is left for a worker on either
day. The stall rule needed one correction from the data: a Struggle loop where one side is paralysed shows last move 65535 on that side's rows, so the
test is "165 is the only last move on at least 40 % of the rows and 70 % of the last quarter", not the (165, 165) pair alone (2000086: 16 % pair, 51 % /
74 % by the final rule). Evidence: `.integration/evidence/rht4/{20261203,20261204}/`.

