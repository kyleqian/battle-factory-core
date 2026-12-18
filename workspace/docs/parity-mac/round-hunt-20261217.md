# Round hunt 20261217: the one `still-differ` (rhd4)

Verdict: **(a) a tool artifact, not an engine difference.** No `src/` change.

Round: `2140295-random-v1-never-c4-r3-lobby-g0-retire` (re-run line: `REPLAY_SCENE=off REPLAY_ROUNDS=3 REPLAY_LOBBY=1 REPLAY_GOON=0:retire tools/audio/romRoundReplay.sh 2140295 random-v1 never 4`).
Battle 0 is a very long Struggle-heavy loop that never ends.

## Evidence (`.integration/evidence/rhd4/`)

| re-drive | caps (`REPLAY_FRAME_BUDGET` / `REPLAY_DRIVE_FRAMES`) | states matched | stop | first unmatched engine state |
|---|---|---|---|---|
| night triage (`round-hunt-triage/20261217/redrive/`) | 260,000 | 380 / 382 | engine `frame budget`, ROM `frame-cap` | frame 257,641 (engine hp 322, ROM's next state at 259,988 hp 319) |
| rhd4 (`redrive-600k/`, 485 s) | 600,000 | 798 / 803 | engine `frame budget`, ROM `frame-cap` | frame 595,939 (hp 322/126; ROM's next state at 599,486) |

With the cap raised, the engine's states 381 and 382 (frames 257,641 onward) MATCH the ROM, and the next five differing states again sit in the last 1 % of the new cap
(the ROM stops at its frame cap before it reaches the engine's last states: engine frame stamps trail the ROM's by 2-3k frames). The wide final difference
(`battlers.0.hp` 322 vs 319) is only where the ROM was stopped. Struggle (165) is the last move on 59 % of the 9,903 ROM timeline rows (74 % of the last quarter, both sides on 1,700).

## Why the classifier missed it

At the 260,000 cap the tail was cut: Struggle share 45 % of the rows, last quarter 63 % (under `STRUGGLE_TAIL_SHARE` 0.70), so not `stall`; and `cut_last` (trg1) accepted only
`matched == engineStates - 1`, here it was 2. At 600,000 the same round classifies `stall` by the existing rule.

## Fix (`tools/replay-hunt/triageRoundHunt.py`)

`classify_redrive` also takes the budget-cut shape with the engine's last TWO states unmatched (`CUT_UNMATCHED_MAX`), but only when: the ROM stopped at `frame-cap`, the timeline is
Struggle-heavy (>= 200 rows, share >= 0.30, the stall bar without the last-quarter test), and every other `cut_last` condition holds (engine `frame budget`, divergence within 95 % of the cap,
earlier / later battles MATCH, no `startDiffs`, no wide difference point). Three or more unmatched states, another ROM stop, no Struggle loop, an earlier divergence or a wide difference stay `still-differ`.
Interface unchanged (`tools/replay-hunt/triageRoundHunt.sh DAY --jobs 4 --budget-min 40 --timeout 1200`). Re-judged all 143 saved cap-shaped re-drives under `.integration/` with the new code: only 2140295 changes because of this step (`still-differ` -> `cap-artifact`); two older results differ from their stored class
because of earlier rule revisions (2041272 `still-differ` -> `stall`, 2050335 `still-differ` -> `tool-error`), not this one.

Test: `tests/triageRoundHunt.test.ts` (new case, fixture `tests/fixtures/round-hunt-triage/cut-at-budget.json` `cmp260kTwoUnmatched` / `drive260kTwoUnmatched`, every 8th timeline row); it fails without the fix.
The old `cutBudgetTwoUnmatched` negative (matched = n - 2) became `cutBudgetThreeUnmatched` (n - 3) plus a ROM-stop-not-frame-cap negative.

Before / after: `.integration/evidence/rhd4/classify-before-after.txt`: 260k `still-differ` -> `cap-artifact`; 600k `stall` (unchanged).
No census / coverage-manifest change (no `src/`).
