# Round hunt 2026-12-08: the one remaining round, re-driven (step rht8)

The triage (`.integration/evidence/round-hunt-triage/20261208/triage.md`, re-drive caps 260,000) left one round for a worker, `2050335-ai-v1-never-c1-on-r3`
(`still-differ`, Scene ON, 3 rounds): battles 0..8 MATCH, then the driver stops with "the engine replayed battle 0 differently on a later run (not
deterministic)" (`tools/audio/romRoundDriver.py:504-510`). **No engine difference and no engine non-determinism: the code under `src/` changed under the
re-drive.** Nothing under `src/` moved in this step, so no census. The round MATCHes when re-driven on a quiet tree.

| round | class | evidence |
|---|---|---|
| 2050335-ai-v1-never-c1-on-r3 (ON, 3 rounds) | tool artifact: the re-drive's own tree moved (c) | re-drive at `21a046945`: MATCH, 16 battles, 452 engine states, 0 wide diff points |

## What the driver compares

`romRoundDriver.py` runs the engine's `round` mode once per battle `n` with setups `0..n` (and the earlier runs' `engineDrawsBeforeActionMenu` /
`playerVariant` as `--known-k` / `--player-variants`), then raises if any earlier battle's `decisions` or `swapAfter` differ from the previous run's
(`:504-510`). That check is a determinism test of the engine code between two consecutive engine processes of one driver run, ten minutes or more apart.

## The engine side alone is deterministic

`.integration/evidence/rht8/chain.py` runs the driver's exact engine command (same env, `--known-k`, `--player-variants`) for n = 0..9 on the redrive's own
setup files (`redrive/2050335-ai-v1-never-c1-on-r3.d/setup-0..9.json`) and diffs each run's battles 0..n-1 against the previous run:

- Ten consecutive runs at `21a046945`: **no difference** (`chainA/engine-0..9.json`), and `engine-9.json` is byte-for-byte the triage's `d/engine.json`
  (all ten battles, every field).
- So the same inputs through the same code give the same decisions: no leaked module state, no `Date` / `Math.random` (`grep` of `soundCensusRomReplay.ts` /
  `romReplay*.ts` finds none), no known-k / variant misreading at round 2 or 3 (battle 0 is rebuilt from `setup-0.json` each run and `playerVariant` is 0 for every
  battle).

## Different code, different battle 0

Same inputs, other code (`one.py`: run n = 8 and n = 9 on an extracted `git archive` of each commit, `known-k` from the HEAD chain):

| src at | battle 0 `decisions` vs `21a046945` |
|---|---|
| `02ae2fa18` (start of the day) | differ (n = 8 and 9) |
| `a30821ed4` (rcp11 a) | differ; equals `02ae2fa18` |
| `64531941f` (rcp11 b) | differ; equals `a30821ed4` |
| `21a046945` (rcp12 a) | the reference |

Only the **frames** of battle 0's decisions move: from decision 2 on `menuOpenFrame`, `fightMenuFrame` and `commitFrame` are 10 frames later at `21a046945`
(1952 -> 1962, 2461 -> 2471, ... 8583 -> 8593), i.e. rcp12 (a), "player Dig / Fly first charge turn behind a retained locked foe action takes the +9
confirm walk" (battle 0 has such a turn). `decisions` carry presentation frames, so a presentation-timing change in `battleResolutionPresentation.ts`
is a difference in `decisions`. The other two commits leave battle 0 unchanged.

## Timeline (all UTC, 2026-12-08)

The triage ran the re-drive in the **main checkout** (`workspace/`), where rec11 was working on `battleResolutionPresentation.ts`:

| time | event |
|---|---|
| 13:35:29 | re-drive starts (`setup-0` 13:35:43) |
| 13:37:32 | rcp11 (a) committed (`a30821ed4`); runs 7 and 8 (13:37:46, 13:38:04) agree with each other |
| 13:38:04 -> 13:40:24 | ROM drive of battle 8 (154,340 frames, a 173-turn loss) |
| 13:39:55 | rcp11 (b) committed (`64531941f`) |
| 13:40:24 | `setup-9` written, engine run n = 9 starts (`engine.json` 13:40:41): it sees the edit of rcp12 (a), committed 13:42:56 (`21a046945`) |
| 13:40:41 | the driver compares run 8 with run 9: battle 0 differs |

The drive of battle 8 is the only window long enough for an edit to land between two engine runs, and it is the only one that failed (runs 1..8 are 10-25 s
apart). The working tree edit precedes its commit by minutes, so run 9 saw rcp12 (a) at 13:40, before the 13:42:56 commit.

## Re-drive on a quiet tree

`REPLAY_OUT=.integration/evidence/rht8/redrive REPLAY_SCENE=on REPLAY_ROUNDS=3 REPLAY_DRIVE_FRAMES=260000 nice -n 10 tools/audio/romRoundReplay.sh 2050335 ai-v1 never 1`
(own worktree at `21a046945` + the triage change below, Battle Scene ON oracle code path, 11 minutes): **MATCH**, `rc=0`, 16 battles in 3 rounds, 0 wide
diff points, every battle on the `known` alignment path (battle 15 `no-reference`, the last):

| battle | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| states | 14 | 34 | 16 | 12 | 15 | 9 | 19 | 11 | 173 | 18 | 5 | 29 | 29 | 38 | 7 | 23 |

Round 1 wins all seven (battle 6 `roundComplete`), round 2 loses at its second battle (8, `roundLost`, ROM 154,340 frames: the day job's 80,000 cap was
the cap artifact), round 3 wins all seven (15 `roundComplete`). The day job's own first divergence (battle 8, frame 79,967) was that cap.

## What changed in the repo

`tools/replay-hunt/triageRoundHunt.py` (test `tests/triageRoundHunt.test.ts`, `docs/parity-mac/round-replay.md` "Night triage tool"): a round-level `romError`
"differently on a later run (not deterministic)" with every battle before it MATCHing is a `tool-error` with `detail.movedSrc`, and the row's note says to redo
it on a quiet tree with `--redo-errors` (a repeat on an unchanged tree would be a real engine non-determinism). The check looks only at the battles the ROM drove (`romStop` set): the compare also lists the engine's next battle, which the ROM never started, so a plain "all battles match" would have missed this round. A differing driven battle keeps its usual class.
Re-judging 2050335's saved result gives `tool-error`, which `--redo-errors` re-drives, instead of a `still-differ` that asked for a worker.

## Follow-ups (report only)

- **PAPERCUT (top layer, `tools/audio/romRoundDriver.py:504-510`, not editable on the box):** the "not deterministic" error cannot tell a changed
  engine from a non-deterministic one. Record `git rev-parse HEAD` plus a hash of `git diff HEAD -- src tools` (and `git ls-files -o --exclude-standard -- src tools`)
  before every `run_engine` and raise "the engine code changed under the run (HEAD / diff hash differs)" when it differs from the run before; the same
  fingerprint in the drive result would also explain any spurious difference after a long ROM drive. Cost to us: ~25 min of this step.
- **PAPERCUT (`tools/replay-hunt/triageRoundHunt.py`, editable, not done here):** the triage re-drives in the live checkout (`ws`) for 20+ minutes at 3 jobs, so
  any sibling edit of `src/` or `tools/` in that window is in the re-drive. Running it from a `git archive` snapshot of HEAD (with `node_modules` and `reference`
  symlinked, as `.integration/evidence/rht8/at-*` did in 20 s) would make a triage result a statement about one commit.
