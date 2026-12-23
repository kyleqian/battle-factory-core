# cln244: unreferenced evidence and one-off scripts under tools/compare (finish plan Cleanup 1 + 7)

Tools only; no `src/`, `tests/`, fixtures or traces change. One deletion commit, plain `git rm`; history is not rewritten.

## Counts

| Group | Tracked | Deleted | Kept |
|---|---|---|---|
| `tools/compare/evidence/*` (flat files) | 751 (619.4 MB) | **87 (37.7 MB)**: 29 `.gz`, 36 `.txt`, 22 `.json` | 664 (581.7 MB) |
| `tools/compare/<file>` (top level) | 922 candidates (7 entry/harness files not candidates) | **7 (0.06 MB)**: `draftSameSpecies.ts`, `focusPunchStagingProbe.py`, `frustrationStagingProbe.py`, `painSplitProbe.py`, `poisonStingProbe.py`, `softBoiledProbe.py`, `waterPulseStagingProbe.py` | 915 |

Total 94 files, 37.7 MB. `tools/compare/evidence` goes from 593 MB to 557 MB on disk. The 593 MB target is not reachable
by this rule: the evidence is named in the animation ledger and read by tests (see Missed references).

## Rule

A candidate is KEPT if any of these holds, otherwise DELETED (fixed point, so a candidate referenced only by
another deleted candidate is deleted too):

- (a) its path or basename appears in a tracked file under `src/`, `tests/`, `package.json`, `vite*.config.ts`,
  `tsconfig*.json`, `tools/` (outside the candidate itself and outside other DELETE candidates), or in
  `/srv/pokebench/ops/*.sh`. Template strings and globs (`evidence/foo-${side}-dense-state.json.gz`,
  `take-down-changemap-*.txt`) are resolved to a regex on the basename and match every file they can reach, so the
  `flail-natural-hp-${orientation}-power-${power}-...` style readers keep exactly the files they name. No code
  `readdirSync`s `tools/compare/evidence` (the `readdirSync` hits read fixtures or `src/engine`), so no whole-directory keep.
  For scripts the stem also counts (Python `import`).
  **Data directories do not count as referrers:** `tools/compare/fixtures/`, `tools/compare/traces/` and
  `tools/compare/traces-groundtruth/` name evidence files only as provenance strings (638 evidence files are named
  in fixtures). Counting them would keep all 751; a name in a fixture is not a read.
- (b) touched in git since 2026-12-02 (25 scripts; no evidence file).
- (c) named in `ANIMATION_COVERAGE.json`, or in a `docs/` file touched since 2026-12-02, or in `docs/cax31-session-handoff.md`, `ROADMAP.md`,
  `AGENTS.md`, `SUPERVISOR.md`, `ISSUES.md`, `ANIMATION_*.md`. `docs/archive/` is excluded: it holds the old
  PROGRESS log moved unchanged on 2026-12 and names 365 evidence files historically. Doc wildcards count only inside a
  `evidence/...` path (a bare `revenge-*.json` in prose is a fixtures glob).
- (d) unsure: kept (e.g. a `${..}` template whose variable part could not be resolved is a wildcard).

Entry points never candidates: `run.ts`, `appTrace.ts`, `harnessPlayerName.ts`, `app-differential.ts`, `batch.ts`,
`cli.ts`, `inspect-frame.ts`. The harness modules they import stay by rule (a).

## Missed references (restored before the final commit)

The first pass, which counted only code, docs and `ANIMATION_*.md`, selected 306 evidence files and 116 scripts
(111.2 MB + 0.8 MB). Two gaps showed up when the tests ran:

1. `npm run test:gate` failed 8 files / 9 tests with ENOENT on `air-cutter`, `baton-pass`, `ice-beam`, `octazooka`, `protect`,
   `sand-tomb`, `sweet-scent` and `teeter-dance` evidence: a kept `tools/compare/verify*Reducer.ts` or a test opens a path
   it reads from a fixture field (`receipt.changeMap`, `fixture.scenario`, ...), so the name is never a literal in code.
   Those 35 files were restored and the gate passed (361 files, 2,866 tests).
2. The full suite then reported ENOENT on `tools/compare/destinyBondStagingProbe.py`, `hyperVoiceProbe.py`,
   `skyAttackStagingProbe.py`, `spikesSourceAudit.ts` and more evidence: `ANIMATION_COVERAGE.json` (the Factory acceptance
   ledger; rule (c) had only globbed `ANIMATION_*.md`) lists them in its `evidence` arrays and tests walk those
   arrays. 293 of the remaining 387 deleted paths are named there, so they are kept: **any path named in
   `ANIMATION_COVERAGE.json` is KEPT**. What is left is the 94 files above.

Counting every fixture that code names as a referrer would keep 713 of 751 evidence files, so fixtures stay
non-referrers and the ledger rule plus the suite are the detectors.

Known limits, left in place: `ANIMATION_COVERAGE.json` (a Factory ledger, not edited here) may still name some of the 94 deleted paths
in entries no test walks. Fixtures in
`tools/compare/fixtures/` keep provenance strings that now name deleted files. Large kept files stay because a kept
`*Evidence.ts` or test names them (tri-attack changemaps 77 MB, sky-uppercut 29 MB, zap-cannon 26 MB).
A later pass that checks whether those kept tools actually open the files could delete more.

## Restore

    git log --oneline --grep cln244                                  # the deletion commit
    git show <commit>^:workspace/tools/compare/evidence/<name>       # print one file
    git checkout <commit>^ -- workspace/tools/compare/evidence/<name>   # restore one file (or a tools/compare script)

The classifier and the table (`path, group, bytes, verdict, reason`) are under `.integration/evidence/cln244/`
(not in git); `delete-final2.txt` there lists the 94 deleted paths, which are also the `D` lines of
`git show --name-status <commit>`.

## Verification

See the final report of the step (typecheck, `test:gate`, full `npm test`, `npm run build`, the two compare commands).
