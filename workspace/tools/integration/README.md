# tools/integration

## Scoring the T2 corpora (ten + T2P + T2Q): `score9/score9.sh`

One command replaces the per-step `tXkNN/run.sh` / `queue.sh` / `totals.py` copies:

    tools/integration/score9/score9.sh NAME [on|off|both] [--corpora t2,t2x,...] [--base-json FILE] [--fresh]
    tools/integration/score9/score9.sh --wait NAME      # poll, returns within 540 s: exit 0 done, 1 failed / dead, 2 still running (call again)
    tools/integration/score9/score9.sh --status NAME    # grid of cells;  --table NAME [--base-json FILE] re-renders the table

- Scores T2 (`t2n`), T2X / T2Y / T2Z / T2W / T2V / T2U / T2T / T2S / T2P / T2R (`tXx1/corpus`; T2R held out since 2026-12-01: totals only, 23 aligned seeds per scene since 2026-12-02 = 11 of t2r1 + 12 of t2r2; T2P = `t2p1/corpus`, seed 7640 split off T2R, a one-seed TUNING corpus, aligned count 1 per scene; T2S tunable) from the MAIN checkout's `.integration/evidence` through
  `t2u1/score.sh` with absolute corpus dirs; works in a fresh worktree (creates `.integration/evidence/score9/NAME/`). `both` runs the ON and OFF queues side by side (2 jobs, `nice -n 10`),
  each in its own `on/` / `off/` dir, so nothing shares a temp name. It detaches (nohup / setsid) and returns at once; a nine-corpus run takes about 15-25 minutes, so poll with `--wait`.
- A cell FAILS loudly when a seed dropped (aligned count not 25 / 24 for T2 ON / OFF, 1 for T2P, 23 for T2R, 16 for T2Q, 12 elsewhere) or a replay failed; re-running the same NAME resumes (finished cells are kept, `--fresh` redoes all).
- Output: `totals.md` (exact / offset / missing / extra / mass per cell plus two sums: the older tuning corpora T2..T2S, "no T2P, no T2R", unchanged from before, and the same plus T2P) and `totals.json`. `--base-json` adds base-mass and delta columns; it takes any earlier
  `totals.json`, or `score9/rec4.json` (rec4 final mass, `ddf067cca` era + rec fold) as a fixed reference.
  A pre-2026-12-02 run dir still renders with `--table`, but its 12-seed T2R cell is listed under PROBLEMS (aligned 12, expected 23) and exit code 1; its sum row has no T2P part.
- **Held-out switch (t2q1, 2026-12-02).** `SCORE9_HELDOUT=t2r` (default, the current run) or `SCORE9_HELDOUT=t2q` (the next run), read by `score9.sh` and `table.py`, and stored as `heldout=...` in `OUT/args` / `totals.json`, so `--wait` / `--table` re-render a run the way it started (an old run dir without the field renders as `t2r`).
  - `t2r` mode: T2R held out (totals only, 23 aligned seeds); T2Q (`t2q1/corpus`, 16 aligned seeds per scene, drawn by `t2q1/drawSeeds.py`, queue `t2q1/runq.sh`) is *reserved*: totals only, never in the tuning sums, and not in the default corpus list (score it with `--corpora t2q` or `--corpora t2,...,t2r,t2q`; its windows are not read).
  - `t2q` mode: T2Q held out (totals only, in the default list, outside the tuning sums); T2R is a TUNING corpus (windows may be ranked as leads) and sits inside both tuning sums, whose labels read "no T2P, no T2Q" / "incl. T2P (no T2Q)".
  - Start the next run with `SCORE9_HELDOUT=t2q tools/integration/score9/score9.sh NAME`; the T2R held-out *cell* totals are unchanged by the switch, only the labels and sums move.
