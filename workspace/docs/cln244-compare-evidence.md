# cln244: unreferenced evidence and one-off scripts under tools/compare (finish plan Cleanup 1 + 7)

Tools only; no `src/`, `tests/`, fixtures or traces change. One deletion commit, plain `git rm`; history is not rewritten.

## Result

**4 files deleted (about 32 KB), no evidence file.** `tools/compare/evidence` stays at 751 tracked files (593 MB on disk).
Deleted: `tools/compare/draftSameSpecies.ts`, `focusPunchStagingProbe.py`, `frustrationStagingProbe.py`, `poisonStingProbe.py`.

The brief's premise (593 MB that nothing reads) does not hold. Tests read the evidence through data (fixture fields, the
`ANIMATION_COVERAGE.json` ledger), not through literal paths, so a reference scan cannot separate read from unread files.
No evidence file is provably unread, so none was deleted ("when unsure, keep").

## Rule

Candidates: the 751 files in `tools/compare/evidence/` and 922 top-level `tools/compare/*` files (7 entry/harness files such as
`run.ts`, `appTrace.ts`, `app-differential.ts`, `batch.ts`, `cli.ts`, `inspect-frame.ts`, `harnessPlayerName.ts` are never candidates).
A candidate is KEPT if any of these holds, otherwise DELETED (fixed point: a candidate referenced only by another deleted candidate is deleted too):

- (a) its path, basename (or stem, for scripts) appears in a tracked file under `src/`, `tests/`, `tools/`, in `package.json`, vite/tsconfig
  configs, or `/srv/pokebench/ops/*.sh`. `${..}` templates and `*` globs are converted to basename regexes and keep every file they can reach.
  `tools/compare/fixtures/`, `traces/` and `traces-groundtruth/` are data and do not count as referrers (they name evidence only as provenance).
- (b) touched in git within 21 days (since 2026-12-02).
- (c) named in `ANIMATION_COVERAGE.json`, in a `docs/` file touched within 21 days (`docs/archive/` excluded), or in the handoff,
  `ROADMAP.md`, `AGENTS.md`, `SUPERVISOR.md`, `ISSUES.md`, `ANIMATION_*.md`.
- (d) unsure: kept.

## Missed references found by running the suite (all restored, none deleted in the final commit)

The first pass, without the ledger clause, selected 306 evidence files and 116 scripts for deletion. Running the tests showed it was wrong:

1. `npm run test:gate` failed 8 files with ENOENT (`air-cutter`, `baton-pass`, `ice-beam`, `octazooka`, `protect`, `sand-tomb`,
   `sweet-scent`, `teeter-dance`): kept verifiers open paths read from fixture fields (`receipt.changeMap`, `fixture.scenario`), so
   the names are never literals in code. 35 files restored; the gate then passed.
2. The full suite then hit ENOENT / module-not-found on evidence and scripts (`destinyBondStagingProbe.py`, `hyperVoiceProbe.py`,
   `skyAttackStagingProbe.py`, `spikesSourceAudit.ts`, ...) that `ANIMATION_COVERAGE.json` lists in `evidence` arrays that tests walk.
   293 ledger-named paths were restored and clause (c) was extended to the ledger.
3. A rerun of the failing files still hit more evidence and scripts; 90 further paths were restored. Final state: 38 previously failing
   files pass (155 tests).

The restored lists are in `.integration/evidence/cln244/restore1.txt`, `restore2.txt`, `restore3.txt` (not in git).
Counting fixtures that code names as referrers keeps 713 of 751 evidence files, so that stricter rule predicts no better.

## Next step if more space is wanted

Trace actual opens instead of scanning: run the full suite and the compare commands once under `strace -f -e trace=openat` (or an `fs`
preload) and delete evidence that was never opened and is not in `ANIMATION_COVERAGE.json`; or move the evidence out of git.
The ledger would then still name deleted paths, which needs its owner's agreement. The 293 ledger-named files were restored as a
blanket keep, not proven read.

## Restore

    git log --oneline --grep 'cln244: delete'                          # the deletion commit
    git show <commit>^:workspace/tools/compare/<name>                  # print one file
    git checkout <commit>^ -- workspace/tools/compare/<name>           # restore it

The classifier and `classify.tsv` (`path, group, bytes, verdict, reason`) are under `.integration/evidence/cln244/` (not in git).

## Verification

Tested code commit `8ba601fc8e` (tree `e894ec183722de8dee76e9203b05e01231bed50b`); the later commit only adds this doc.

- `npm run typecheck`: exit 0.
- `npm run test:gate`: 361 files, 2,866 tests passed.
- Full `npm test` (2 workers, 3,106 s), run while earlier, larger deletion sets were in the tree: 38 files failed / 2,440 passed / 44 skipped (68 tests failed, 21,332 passed). Those failures are the misses above; the 38 files pass on the final tree (155 tests), and every later state only restored files, so the passes stand.
- `npm run build`: exit 0.
- `npm run compare -- sendout --summary`: starts; 255/256 frames (known issue #18, tick 1496), unrelated.
- `npm run compare:differential -- sendout s6-acceptance --base HEAD~1 --summary`: PASS, 484 captures byte-identical across 2 traces.
