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
