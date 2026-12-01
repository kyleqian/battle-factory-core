# tools/integration

## Scoring the nine T2 corpora: `score9/score9.sh`

One command replaces the per-step `tXkNN/run.sh` / `queue.sh` / `totals.py` copies:

    tools/integration/score9/score9.sh NAME [on|off|both] [--corpora t2,t2x,...] [--base-json FILE] [--fresh]
    tools/integration/score9/score9.sh --wait NAME      # poll, returns within 540 s: exit 0 done, 1 failed / dead, 2 still running (call again)
    tools/integration/score9/score9.sh --status NAME    # grid of cells;  --table NAME [--base-json FILE] re-renders the table

- Scores T2 (`t2n`), T2X / T2Y / T2Z / T2W / T2V / T2U / T2T / T2S / T2R (`tXx1/corpus`; T2R held out since 2026-12-01: totals only; T2S tunable) from the MAIN checkout's `.integration/evidence` through
  `t2u1/score.sh` with absolute corpus dirs; works in a fresh worktree (creates `.integration/evidence/score9/NAME/`). `both` runs the ON and OFF queues side by side (2 jobs, `nice -n 10`),
  each in its own `on/` / `off/` dir, so nothing shares a temp name. It detaches (nohup / setsid) and returns at once; a nine-corpus run takes about 15-25 minutes, so poll with `--wait`.
- A cell FAILS loudly when a seed dropped (aligned count not 25 / 24 for T2 ON / OFF, 12 elsewhere) or a replay failed; re-running the same NAME resumes (finished cells are kept, `--fresh` redoes all).
- Output: `totals.md` (exact / offset / missing / extra / mass per cell plus the 8-corpus sums) and `totals.json`. `--base-json` adds base-mass and delta columns; it takes any earlier
  `totals.json`, or `score9/rec4.json` (rec4 final mass, `ddf067cca` era + rec fold) as a fixed reference.
