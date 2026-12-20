# Round hunt 20261220 (hnt20a): round 2171548-ai-v1-weakest-c6-r3

Day-job triage left two `needs-worker` rounds. This page is the first, `2171548-ai-v1-weakest-c6-r3` (`REPLAY_ROUNDS=3 tools/audio/romRoundReplay.sh 2171548 ai-v1 weakest 6`).

## Result: class (c), a replay-tool fault. The engine is right; no `src/` change

Battle 3 diverged at its first state: Fake Out (252) did 24 on the engine (opponent HP 150 -> 126) and 52 on the ROM (150 -> 98). The engine's own rolls were
fine. What differed was where the replay started the engine on the ROM's RNG chain (`alignedPlay`, `tools/integration/soundCensusRomReplay.ts`).

ROM chain around battle 3's first action menu (probe: `Random()` entry breakpoint with caller and `gAIScriptPtr`, `.integration/evidence/hnt20a/trace_draws.py`):

| state | draw | caller (ROM) |
|---|---|---|
| 435282868 -> 2425826327 | turn number 37015 | `TryDoEventsBeforeFirstTurn+0x26f` |
| 2425826327 -> 2425825342 | switch | `FindMonThatAbsorbsOpponentsMove+0x1d` |
| 2425825342 -> 2090034905 | switch; **the ROM snapshot (`setup.snapshot.rngValue`) is this state** | `HasSuperEffectiveMoveAgainstOpponents+0x85` |
| 2090034905 + 4 | the four `100 - Random() % 16` sims: 85, 96, 95, 94 | `BattleAI_SetupAIData` |

`2425826327` and `2425825342` are adjacent states with the same 16-bit value 37015 (they differ by 985), so both `k=3` (j=1) and `k=4` (j=2) pass the
turn-number test. The rht3 rule (strict engine sims against `setup.opponentAiSimulatedRng`) is the tie-break, but it needs the ROM's sims, and here the
snapshot is taken after the ROM's switch draws and before its move choice: `opponentReply = [33, 0, 0, 0]` (byte 1 is not 10), and the sims in the setup,
87 / 93 / 86 / 86, are left over from the earlier battle. With no reference the first candidate (`k=3`) was taken; the engine's turn number draw then sat one
draw late, its AI (2 switch + 4 sims + 5 ability guesses + tie-break, 12 draws, the same count as the ROM's) started one draw late, and every roll after it
(Fake Out's accuracy, crit and damage roll) came from the wrong state: the engine rolled 91 % and no crit (27 -> 24) where the ROM hit for 52 (base 27 with a
crit, 97 %). With `k=4` the engine's AI sims are exactly the ROM's `[85, 96, 95, 94]`, its first state is HP 98 and its RNG chain is the ROM's.

Not ISSUES #244 (no sound-mixer CPU load involved: the ROM's own draw chain is explained draw by draw); not a rule difference (the engine's 12 AI draws
equal the ROM's, per draw site).

## Fix (tools only)

- `tools/integration/romReplayAlignment.ts`: `engineTurn1AfterSwitchRng` (the engine's rng right after its turn-1 switch evaluation; `engineTurn1AiSims` now uses
  it). With no ROM sims, `chooseAlignment(candidates, false, target)` takes the candidate whose switch evaluation ends exactly at the ROM's snapshot rng
  (path `no-reference-switch-end`); otherwise the first candidate as before (`no-reference`).
- `tools/integration/soundCensusRomReplay.ts` `alignedPlay`: without ROM sims the scan no longer stops at the first hit, it tries two more `k`.
- Test: `tests/romReplayAlignment.test.ts` "hnt20a" (the pinned ROM chain, the sims, the choice rule).

## Proof

| check | result |
|---|---|
| re-drive `REPLAY_ROUNDS=3 ... 2171548 ai-v1 weakest 6` (Scene OFF) | **MATCH**, `rc=0`, 9 battles, battle 3 now `k=4`, 14 / 14 states; the 3-round run goes through (before: stopped at battle 3) |
| `tests/romReplayAlignment.test.ts` | 9 / 9 (3 new) |
| `npm run typecheck` | 0 |

Evidence: `.integration/evidence/hnt20a/` (`redrive/`, `pass1.json`, `pass2.json`, `rngtrace.txt`, `trace_draws.py`, `engine3*.json`).

## Class

Every round replay battle whose snapshot is taken after the ROM's AI switch draws and before its move choice (reply byte 1 not 10) has no sims to check
the alignment, so a turn number that repeats on two adjacent ROM states (about 1 in 4,000 seeds per battle, rht3) picks the first candidate. The new rule
covers it when the engine's switch evaluation lands on the snapshot; a battle whose snapshot is before the AI (j = 0) or mid way through other draws keeps the old first-candidate choice,
so a still-differing `no-reference` battle whose first diff is a one-draw shift is the signature to look for.

## hnt20c: the reported hnt20a regression (round 2179005) does not reproduce on any committed tree

The supervisor's batch (`.integration/validation/sv-20261220/hnt20a-batch/`, 13:56-14:16) had 2179005 (`REPLAY_ROUNDS=3 ai-v1 weakest c6`) stop after 5 ROM battles with `the engine stopped before battle 5: battle 0: Error: no draw count gives the ROM's gRandomTurnNumber 59889 ...`, and a re-run with the pre-hnt20a tools (f8b0fa78a, 14:12) match with 11 battles. The first run's engine run for battle 5 (14:05:29) lost battle 0's alignment, which the five earlier engine runs of the same round (14:04-14:05, same setups, same known-k feed-back) had not.

Findings:

- Offline replay of the driver's engine loop (`soundCensusRomReplay.ts round` on setup-0..n for n = 0..5, `--known-k` and `--player-variants` fed back as `romRoundDriver.py run_engine` does) from the stored setups of that failing run passes at every commit tried: 390db50ce (hnt20a itself), e330949112 (the tree's HEAD at 14:05), 2a3e2a86ed, a8b58330c8 and HEAD. Battle 0 is `strict` at k=7 (it has ROM sims), so the hnt20a path (`sim === null`) is never taken for it: the new scan and `chooseAlignment` rule are not involved in battle 0 at all; the extra scan only runs when `sim === null`, and `known` handling is unchanged.
- The 14:05 failure needs the engine's battle-0 state to differ from the one every committed tree gives. The batch ran in the shared tree while the btn1 lane was editing `src/engine` (core.ts, keyRepeat.ts, battleCommandPresentation.ts; commits 14:00, 14:08); the pre-hnt20a "pass" at 14:12-14:16 is later than the failure, so the comparison was confounded by the tree's state, not only by the tools.
- Re-drive on the ROM with the settled tree (HEAD, hnt20a tools, Scene OFF): `REPLAY_ROUNDS=3 ... 2179005 ai-v1 weakest 6` = rc 0, 11 battles, all `matchExceptKnown` (identical to the pre-hnt20a result); `... 2171548 ai-v1 weakest 6` = rc 0, 9 battles, all match (battle 3 k=4 as in hnt20a).

No code change: nothing in the alignment code was wrong at the commits where it could be tested, and a speculative change would have no failing case to pin. Pinned instead (Tier 1, `tests/romReplayAlignment.test.ts` "hnt20c", fixture `tests/fixtures/round-replay/alignment-no-sims-rounds-2179005-2171548.json.gz`, the ROM-recorded setups): all 11 battles of 2179005 align (k = 7,4,4,2,2,2,2,2,2,2,2, with the full search and with the driver's known-k feed-back), and 2171548 battle 3 takes k=4 on `no-reference-switch-end` out of candidates [3, 4]. Operational rule: do not run a ROM batch from a tree other lanes are editing; use a scratch worktree at a fixed commit.

| check | result |
|---|---|
| 2179005 re-drive (the failing command) | **MATCH**, rc 0, 11 battles, all `matchExceptKnown` |
| 2171548 re-drive | **MATCH**, rc 0, 9 battles |
| 10 chains 2179010..2179019 (`REPLAY_ROUNDS=3 ai-v1 weakest c6`) | 10 / 10 `match` (4, 5, 9, 10, 11, 11, 11, 12, 16, 16 battles), no known class needed |
| 6 plain-mix rounds on fresh seeds (power-v1 weakest c3, random-v1 cancel c2, census never c5, power-v1 random c1, ai-v1 random c4, random-v1 weakest c6) | 6 / 6 `match` |
| 25 test files importing the alignment / replay tools (`tools/test/vt.sh`) | 167 / 167 |
| `npm run typecheck` | 0 |

Evidence: `.integration/evidence/hnt20c/` (`rom-head/`, `batch/`, `o-*/` offline per-commit loops, `loop.sh`, `batch.sh`).
