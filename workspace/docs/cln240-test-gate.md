# cln240 — `npm run test:gate` (finish plan Cleanup step 5, first half)

`npm run test:gate` runs a curated subset of `tests/` that finishes in under five minutes on the CAX31 host with the
default two Vitest workers. It is for workers' mid-step and pre-finish checks. `npm test` (the full suite) is unchanged;
it stays nightly / supervisor. Deleting superseded frame-pin tests is a later step (candidates below, nothing deleted here).

## Mechanism

| File | Role |
|---|---|
| `tools/test/test-gate.list` | The committed selection: one `tests/...test.ts` path per line, sorted. Reviewable in a diff. |
| `vitest.gate.config.ts` | Loads `vite.config.ts` unchanged (same pool settings, `isolate: false`, setup files) and replaces `test.include` with the list. |
| `package.json` `test:gate` | `vitest run --config vitest.gate.config.ts --no-watch --pool=forks --testTimeout=20000` (same flags as `npm test`). |
| `tools/test/generateTestGate.ts` | Regenerates the list. `node --experimental-strip-types tools/test/generateTestGate.ts`; `--check` fails if the list is stale; `--budget-ms N` overrides the budget. Also writes `tools/test/test-gate.reasons.tsv` (file, why selected, reference ms). |
| `tools/test/gate-durations.tsv` | Per-file `path, test count, ms` for the 1,740 files that passed in the last full suite (`sv-20261103/gates-final/suite.log`, 1,787 files, 2 workers, 2,935 s wall). Copied from the log with the ANSI codes removed; the log itself is untouched. |
| `tests/testGateSelection.test.ts` | Pins: list sorted / unique / files exist, contains all of `test:smoke`, `test:gate` is wired through the gate config and `npm test` has no `--config` or file filter, and the list equals the generator output. |

Regeneration is deterministic (sorted walk, ties broken by path; no clock, no randomness): same durations file plus the
same `tests/` and `src/` trees gives the same list. `tests/testGateSelection.test.ts` fails when the list is stale, so
adding or removing a source import that changes the selection forces a regenerate and a reviewed diff.

## Selection rule

1. Everything in `test:smoke` (8 files) and the gate self-check test.
2. Named families, up to the 3 cheapest files each (cap 25 s per file): headless build hash (`engineBuildHash`), audio
   headless boundary, `libTypesParity`, the frontier ratchet, the gate6 coverage manifest, lib API (imports `src/lib.ts`),
   audio emitters (`src/audio/*` sink / emit / plumbing), live animation adapters (imports `liveMoveAnimation.ts`),
   round / draft / swap controllers.
3. Area coverage: for every `src/` directory, every top-level `src/*.ts` module and every module of 1,500+ lines, if no
   selected file imports it, add the cheapest passing file that does (cap 15 s per file). "Imports" means a direct
   `import` / `import()` of the module from the test or from a non-test helper under `tests/`.
4. Breadth fill: greedily add the file with the most not-yet-imported `src/` modules per millisecond until the summed
   reference test time reaches the budget (160 s). Per-file cap 15 s.

Never selected: the two files that failed in the reference run (`sc106StatsChangeCommand`, `sgl138SeGateLive`; both are
Scene ON frame pins, see candidates) and any file absent from the durations TSV (new since the reference run), except
the gate self-check.

Result at this commit: 364 files, 2,928 tests, 463 of 630 `src/*.ts` modules imported directly by a selected file.
Every `src/` directory (`animation`, `animation/assets`, `assets`, `assets/gen`, `audio`, `data`, `data/gen`, `engine`)
and every top-level module except `main.ts` / `vite-env.d.ts` is covered; of the large modules only
`src/engine/battleSceneCanonical.ts` has no direct importer in any test (it is reached through `battleScene.ts`, which is
covered). `src/main.ts` is the browser shell and has no Vitest importer.

## Measured wall time (this host, `source /etc/pokebench-runner.env`, 2 workers, nothing else running)

Final list, `npm run test:gate`, exit 0 both times:

| Run | `time` real | Vitest "Duration" | Files / tests |
|---|---|---|---|
| 1 | 3m38.0s (218 s) | 216.2 s (collect 272 s, tests 137 s) | 364 / 2,928 |
| 2 | 3m37.0s (217 s) | 215.0 s (collect 271 s, tests 136 s) | 364 / 2,928 |

Earlier iterations while tuning the budget (same host): 391 files at 230 s budget = 4m12s; 379 files at 190 s = 3m57s.
Collect time (module import) dominates, so wall time falls slowly with the budget; the 160 s budget leaves about 80 s of
headroom under the 300 s cap for a noisier host. If a later run exceeds 270 s, lower `DEFAULT_BUDGET_MS` in the
generator and regenerate. Typecheck (`npm run typecheck`) was run once on this host: exit 0, 4m14s.

## What is NOT covered, and when to run more

The gate samples; it is not the full suite (1,787 files, about 2,935 s here, 14,458 tests). About 1,420 test files are
outside it, mostly the per-move animation reducers / adapters, the per-step receipt tests and the long soak / route-pin
tests (the 40 slowest files are about 40% of all test time). A green gate does not show that a change is safe outside the
modules it imports.

Workers must still run, in addition to `test:gate`:

- every test file that imports a module they changed (`git grep -l "<module basename>" tests`), or whose name matches the
  step they touched, and the pins that name the behaviour they changed;
- the executable-frontier ratchets and any census / differential gate their step names in its acceptance;
- the full `npm test` when the step's own finish requirement says so. The supervisor runs the full suite on the exact
  folded code before a production change is accepted; the daily / nightly run also runs the full suite.

Do not widen the gate by hand-editing the list; change the generator (or the durations file) and regenerate.

## Candidate list: frame-pin tests the census may supersede (nothing deleted; a later step decides)

Basis. The Scene ON and Scene OFF censuses (`tools/integration/lsd194Census.sh` over seeds 0..999, both scenes, with
`rst197CensusDelta.py` comparing every battle's flat events digest (cdg1: segmentation-blind, `docs/cln10-tooling-papercuts.md`), command list and per-command frame fields against the previous
tree) already catch a changed frame count on any production command class, and they run on real random battles instead
of hand-picked seeds. Evidence on record: ROADMAP "Current execution priority" (Scene ON census 0..999 has 0
static-field commands; kernel digests identical in every census since Oct 14), `docs/cax31-session-handoff.md` (census
`sv-20261102/vis243a-evidence/census-final/{on,off}-dac9cd2fe`, gates-final census 2026-11-03/04), and the per-step
`*CensusDelta` reports. This list is by file headers and durations only: nobody has yet compared each file's assertions to
the census's coverage, so a human must confirm before deleting each one. A pin is only a deletion candidate if the census
delta would move when the pinned frame moves; a pin on a ROM receipt that no census route reaches stays.

Likely superseded (a test whose assertions are "production frames on seeds N equal committed numbers"):

| File (tests, reference ms) | What it pins | Superseding evidence |
|---|---|---|
| `sc106StatsChangeCommand` (11; 4 failed in the reference run, 41 s) | Scene ON `stats-change` command, 76 / 90 frames per path on named seeds, "base frames pinned on bddc3d69c" | Census command histogram by (type, changed fields) in `rst197CensusDelta.py`; failed in the reference run only because go246's intro hold moved its pins; re-pinned by the supervisor in `04c8ea71e` and green since |
| `sgl138SeGateLive` (6; 4 failed, 12 s) | SE-gate rows 44 / 62 on census seeds 0, 19, 808, 9, both scenes | Same census routes by construction ("proof through production on census routes"); its reference-run failure was the same go246 re-pin (`04c8ea71e`), green since |
| `sa125StatusAnimationCommand` (11, 42 s, 27 seed mentions) | Scene ON `status-animation` command frames per animation on named seeds | Census command-type / frame-field delta |
| `wth236WeatherContinues` (5, 8 s, 14 seed mentions) | Weather continues general-animation command and its frames | Census command-type delta (weather side is among the "drawn" items in ROADMAP) |
| `lsd194PrintFloorAndDrain` (12, 0.7 s, 16 seed mentions) | Leech Seed drain row layout and print floor, both scenes | `rst197CensusDelta.py` exists for this exact change (two trees both carrying the drain, no inserted commands) |
| `off148SceneOffPauses` (10, 10 s, 16 seed mentions) | Scene OFF no-hit pauses on production routes vs ROM rows | Scene OFF census command frames. Keep any case whose ROM row is not reached by a census seed |
| `trn178ActionTransition` (6, 1 s) | Scene OFF action-transition pause P = d + 6 + u | Scene OFF census frame deltas; the rule itself is documented in `docs/trn176-action-transition.md` |
| `ont193SceneOnTails` (7, 0.8 s) | Scene ON script tails of no-hit bodies, Focus Punch wait | Scene ON census command frames |
| `chg161ChargeTurnPrint` (3, 0.5 s), `enc160Receipts` (11, 1 s), `inv142StatusAnimationInvisible` (5, 0.3 s), `sst200SecondStatRows` (27, 1 s) | Row counts between prints against ROM receipts | Census print / command deltas. Cheap, so low priority |

Pins around approximate classes: `apx215SubstituteDollApproximate` (4, 4.5 s), `apx217TransformApproximate` (5, 12 s),
`apx219SpriteOrderAllocatorApproximate` (4, 9.8 s), `apx221PresentationGateApproximate` (11, 41 s),
`apx222LastStaticClassesApproximate` (11, 25 s). They pin which census-reachable bodies are drawn as "approximate" and
with what duration. The census approximate counters (reported separately from exact / faithful) supersede the counts, but
the claim-class assertions (what is approximate vs exact) are not frame pins; split before deleting.

Not candidates, even though slow: `liveDiveAttackAdapter` (233 s) and `liveDiveSetupAdapter` (103 s), the
`*ActualCore` animation tests and `summaryAllFactorySpecies` (145 s) are exact reducer / data proofs against ROM rows, not
frame pins on a route; they are candidates for speeding up (shared fixtures), not deletion. The soak pins
(`randomRoundSoak*`, `contain209*`, `contain213*`) pin the soak driver, not frames.

Time at stake in the table above: roughly 150 s of the 4,866 s summed test time, so deleting these alone does not reach
the "full suite under 15 minutes" target. The slow exact-proof files above are where that time is.


Supervisor note (2026-11-05): `sc106StatsChangeCommand` / `sgl138SeGateLive` are green on master (re-pinned in `04c8ea71e` after the
reference run); they stay out of the gate only because the durations file records them as failed. Supervisor rerun of the gate on
`1b43ab577`: 364 / 364 files, 2,928 tests, 217 s wall.

## Importer set (`tools/test/importers.sh`, imp1)

"Which tests does my src change reach" without hand-built lists. `tools/test/importers.sh list FILE...` (or `--changed REF`,
from `git diff --name-only REF -- src tools tests`) prints every `tests/**/*.test.ts` (incl. `tests/animation/**`) that imports
a FILE through static / `export from` / dynamic `import()` / `vi.mock` specifiers, following importers through `tests/**` and
`tools/**` modules freely and through at most `--src-hops N` chained `src/` importers (default 1; `--deep` = full closure).
A test that only reads a FILE by path (`join("src", "engine", "x.ts")`) is also listed. Sizes for
`src/engine/battleResolutionPresentation.ts`: hops 0 = 333, default 831 (contains all 409 of rec9's hand-built `all2.txt`), `--deep` 1254.
`importers.sh run FILE... [--batch 25] [--timeout 540] [--out DIR] [--retry-failed] [--budget SECONDS]` runs the set with `npx vitest run` in batches
of exact absolute file paths (vitest file args are substring filters), `POKEBENCH_VITEST_MAX_WORKERS` default 2, one summary
line per batch and a final PASS / FAIL with the failing files; a batch with a `result.json` under `--out` (default
`.integration/importers/run-<ts>/`) is skipped on rerun only if it PASSed; a FAILed batch is re-run on resume (so fix + the same command turns it green; `--retry-failed` is a no-op alias since tlp7), and so is a batch with no result (killed or timed out mid-run; a timed-out batch writes none). The last line counts failed batches
(`PASS: n files in m batches, 0 failed, 1 previously failed batch re-run` / `FAIL: k of m batches failed; files: ...`). Exit 0 only if every batch passed.

**Long sets (tlp2).** A ~1,000-file set takes far longer than one shell tool call, and a `timeout N` wrapper kills only the node
runner, not the detached vitest batch (a resume then ran the same batch twice). Do not wrap `run` in `timeout`. Pass a fixed
`--out DIR` and `--budget SECONDS` (e.g. 480): no new batch starts once that much wall time has passed (a running batch is never
cut short, so allow up to `--timeout` more), and the run ends with exit code **3** and the last line
`BUDGET: k of n batches done; rerun the same command to resume`. Loop it in one call or across calls:
`until tools/test/importers.sh run FILE... --out DIR --budget 480 >> DIR.log; [ $? -ne 3 ]; do :; done`. Exit codes: 0 all pass,
1 a batch failed / timed out, 2 usage, 3 budget reached, 143 / 130 / 129 killed by SIGTERM / SIGINT / SIGHUP. On those signals the
runner kills the running batch's process group (the pid it spawned, also written to `batch-NN/pid`; no pattern kill) and writes no
`result.json` for it, so the resume re-runs that batch once and nothing is left running. Tests: `tests/importersRunBudget.test.ts`.

## tst1: cutting the slowest test files (finish-plan Cleanup item 5, second half)

**Method.** `npx vitest run FILE --poolOptions.forks.execArgv=--cpu-prof --poolOptions.forks.execArgv=--cpu-prof-dir=DIR` with one
worker (`POKEBENCH_VITEST_MAX_WORKERS=1`), then aggregate self / inclusive time per function from the `.cpuprofile`. The time was
repeated work, not assertions: the same tilemaps / allocator / timelines rebuilt on every age or every call. No assertion, test
name or test count was changed; nothing was skipped or deleted. Each fix keeps the original result byte-for-byte.

**Fixes (one commit each).**

- `src/engine/fadeRender.ts` `drawTileBgFaded` draws unscrolled >= 30x20 maps through the compiled tile layer (`drawCompiledTileBg`,
  faded subpalettes built per call) and otherwise through a tighter per-pixel raster; `src/engine/summaryInfoPage.ts` memoizes the
  shiny-portrait frame, the paginated info tilemap and the moves-select tilemap (fresh tilemap objects per call defeated
  `tileBgCache`). New `tests/fadeRenderTileBgFaded.test.ts` keeps the original per-pixel loop inline and compares it byte-for-byte
  (200 random cases x 8 repeats: scroll, flips, palette holes, fade levels, wrap sizes). Importers of `fadeRender.ts` run green.
- `src/engine/knownEntrySpriteAllocator.ts` / `spriteOrderProvider.ts`: `createKnownEntrySpriteAllocatorProvider(route)` and
  `knownEntryStateThrough(route, dropLast)` are memoized per route (both are frozen / immutable). Importer set (4 batches) green.
- `src/animation/iceBeam.ts` (`iceBeamTimeline`) and `shockWave.ts` (`painterOrderAtAge`): the timeline / painter-order caches were
  keyed by object identity, but the live adapter rebuilds an equal profile / inputs for every age, so they never hit and each age
  recomputed the whole timeline up to it. They now also hit by value (JSON key, 8 entries; an Ice Beam profile carrying
  `immutableGameplayState` is still identity-only because frames return it by reference). Importer set green.

**Table** (single worker, machine under load average ~9-10; "before" is the full-suite `full.log` figure, "after" is the file's own
run, test time in ms; test counts equal before and after).

| File | Tests | Before | After |
|---|---|---|---|
| summaryAllFactorySpecies | 6 / 6 | 203,595 | 41,220 |
| substituteDollDefenderLive | 60 / 60 | 99,816 | 40,020 |
| animation/shockWaveActualCore | 1 / 1 | 71,862 | 16,040 |
| animation/liveLsbzBlizzard | 4 / 4 | 56,236 | 33,470 |
| fam1MoveAnimationReads4 | 70 / 70 | 171,744 | 132,730 |
| fam1MoveAnimationReads1 | 71 / 71 | 118,517 | 110,230 |
| fam1MoveAnimationReads2 | 70 / 70 | 147,675 | 156,130 (noise; no gain claimed) |
| fam1MoveAnimationReads3 | 70 / 70 | 160,417 | 165,230 (noise; no gain claimed) |
| fadeRenderTileBgFaded (new) | 1 | - | 4,980 |

Summed saving on the files that improved: about 163 s + 60 s + 56 s + 23 s + 39 s + 8 s = about 350 s of the summed file time.
The suite figure stays far above the < 15 min target, so the target is **not met** by this step.

**What remains.** `fam1MoveAnimationReads1-4` (about 570 s together) spend their time in `renderSceneOnMovePresentation`
(`battleScene.ts`) and `liveMoveAnimationPresentation`, rendering every age of every move once; a faster live-move path or fewer
repeated ages needs a `src/engine/liveMoveAnimation.ts` change whose importer set is most of the suite. Not touched:
`parityMacRoundReplayFixtures` / `parityMacRoundLobbyFixtures` (child `node --experimental-strip-types` spawns pay about 1.3-2.5 s of
TypeScript stripping each; a compile cache gave only about 10%), `pic3DrawnFieldCheck` (diffuse rendering, no single hot spot),
`rng244OutcomeRates`, `rc1ResultHold`, `contain213CommandsThrow`, `ofs1StatusSecondaryOff` (not profiled). Config: `vite.config.ts`
already uses `pool=forks`, `isolate:false` and an env-capped worker count; no further global change was measured safe.

## tst2: the slow files tst1 left (finish-plan Cleanup item 5, test speed)

**Method.** As tst1: per-file `--cpu-prof` profiles with `POKEBENCH_VITEST_MAX_WORKERS=1`, self / inclusive time aggregated, and per-file
durations from `--reporter=json`. "Before" figures come from the same file at the parent commit (changed files stashed), "after" from the
file as committed. No assertion, test name or test count changed; every table row has equal counts before and after.

**Fixes (one commit each).**
- `0d13a9dac` `src/engine/factoryTrainerPresentation.ts`: `getFactoryTrainerPresentation` memoized per ordinary trainer id (the result is pure
  and deeply frozen; the live round asked for it every tick). The brain path and the throwing checks are untouched.
- `8109aa1c1`, `7c55a496f`, `4f36b66f2`, `52464339b`: `tools/integration/b4mEngine.ts` is now a thin CLI over the importable
  `tools/integration/b4mEngineRun.ts` (`prepareB4mEngine(...).run(seed)`, byte-identical output); 37 lab-replay tests call it in-process through
  `tests/helpers/b4mEngine.ts` (`runB4mEngine`, a JSON round trip of the result) instead of spawning one `node --experimental-strip-types` per lab
  (each spawn paid the ~3 s module load).
- `492096cc8` `tools/integration/soundCensusRomReplay.ts` has a new mode `round-and-compare` (`round`, then `round-compare` of its own `--out` against
  `--drive`, written to `--cmp-out`); `tests/helpers/roundReplayFixture.ts` and `tests/parityMacRoundLobbyFixtures.test.ts` use it, so each case pays the
  ~3.5 s module load once instead of twice. `engine.json` and `cmp.json` were compared byte for byte against the two-process run on four fixtures
  (never-swap, lobby-seven-wins, swap-every-win, goon-record-battle-1): identical.

**Table** (single worker, other sessions running, so absolute numbers move by 10-20 %; seconds per file).

| File | Tests | Before | After |
|---|---|---|---|
| 37 b4mEngine lab-replay files (cnf2/3/4/5/9, dgo1, dig2/3/5/5b, fpc1, fpr1, hic7, lfo2, lsk1, mix3, mtr1, ofs1, prz3, pz1, pzw1, rls1, shb1/2, slp2, sth1; dig5MergedLockedTurn keeps one soundCensus spawn) | 108 / 108 | 379.8 (summed) | 30.9 (summed) |
| parityMacRoundLobbyFixtures | 10 / 10 | 136.8 | 77.7 |
| parityMacRoundReplayFixtures | 19 / 19 | 197.7 | 138.7 |
| rc1ResultHold | equal | about 52 | about 35 (memo) |

The 37-file "before" sum includes `ofs1StatusSecondaryOff` at 1.1 s as reported by the JSON run, which I do not trust (it spawned 14 children); the
real before is higher, so the saving is understated. Summed saving: about 350 s (labs) + 119 s (round fixtures) + about 17 s (rc1) = about 485 s.

**No safe hot spot (looked at, left alone).**
- `rng244OutcomeRates`: diffuse battle-script stepping; a src change would have a 377-file importer set and a test-side change would alter what is asserted.
- `contain213CommandsThrow` (2 tests, 51 s): 54 % of the time is `render` (`renderBattleResolutionPresentation`, `drawSpriteSheet`, `drawText`) called once
  per step of the battle by the test itself; the per-frame rendering is the test's subject.
- `pic3DrawnFieldCheck` (7 tests, 151 s): the soak tests render and check every frame of whole rounds (86 s + 50 s + 15 s); diffuse rendering, as tst1 said.
- `fam1MoveAnimationReads1-4` (about 570 s): not touched. A memo in `liveMoveAnimation.ts` / `battleScene.ts` would need its full importer set and a
  `compare:differential` run, and no value-keyed, immutable-input cache was clearly safe in the time left.

**What remains.** The whole-suite figure is still far above the < 15 min target; the render-bound files above (fam1 x4, pic3, contain213, rc1,
rng244) are what is left, and each needs either a src render-path change or a change to what the test renders.

## tst3: fam1MoveAnimationReads1-4 (finish-plan Cleanup item 5, test speed): no safe gain, nothing changed

**Result.** No code or test change was committed: every tools-side idea either gave nothing on the whole move set or made it slower. This section records
the profile and the measurements so the next step starts from them. The per-shard before / after table is therefore a baseline only (no "after").

**Method.** As tst1 / tst2 (`--cpu-prof`, self / inclusive time per function), but run through plain `node --experimental-strip-types` on a scratch dump
script instead of vitest, so the recorded output could be diffed. Equivalence baseline: `recordMoveAnimationReads(id)` (moveId, reads, requests, rows,
fields, errors, undrawn) for all 277 ids of `factoryMoveIds()`, written to `.integration/evidence/tst3/before.json` (md5 `ebd1647ca7b68b4303346714db52013f`;
276,807 rows over 2,076 requests, 0 errors, 24 undrawn requests). Every candidate below was diffed against it (or against the same subset) and was
byte-identical; none was kept.

**Baseline** (node, one process per half, load average 3 at the time): 485 s summed over the 277 moves, about 1.75 s per move, 1.75 ms per drawn row.
Heaviest: 201 52.9 s, 213 33.4, 257 22.1, 59 21.7, 222 21.4, 258 20.0, 260 16.0, 205 15.7, 126 14.5, 69 14.5 (the top ten are half the total; the rest is a long tail).

| Shard (vitest, single worker) | Tests | Time |
|---|---|---|
| fam1MoveAnimationReads1 / 2 / 3 / 4 | 71 / 70 / 70 / 70 | unchanged: 110 / 156 / 165 / 133 s (tst1 table) |

**Where the time goes.**
- A broad sample (every 9th move, 31 moves, 41 s): `renderSceneOnMovePresentation` (`battleScene.ts`, the whole raster, with `drawTileBg`, `drawSpriteSheet`,
  `compositeGbaObjScanlines` inlined) 69 %, `liveMoveAnimationPresentation` 16 %, GC 8 %, the recording source a few %.
- The heaviest moves are per-pixel loops written inline in the render function, each pixel going through the `lazyAnimAsset` proxy and so through the
  recording source (Sandstorm's BG1 loop `battleScene.ts:18985-18997`, Attract's hearts loop `:36749-36758`).
- Mid-weight moves (Fire Blast 126, Rollout 205, Blizzard 59, Dive, Hyper Beam) spend it in timelines replayed from age 0 for every age
  (`fireBlast.ts allocateSprites` / `ringAtAge`, `rollout.ts particleSlotsAtAge`, `blizzard.ts blizzardImpactStartAge`, `dive.ts diveOrderTrack`,
  `hyperBeam.ts orbPainterOrderAtAge`): the tst1 pattern again, but one module per move family and each only 2-20 s of the 485.

**Tried (tools side), measured, dropped.**
1. *Skip a render whose state equals one already rendered* (JSON key of the state, so variants that read a field but draw the same frames are not
   re-rendered): hits were 0 on 213, 257, 222, 260, 205, 126; only 258 (50 %) and 69 (91 %). Too rare to pay for the extra rule.
2. *Map cache in the recording source* (first read of a name records, later reads are a Map hit): 213 went 32.5 -> 28.1 s, the 31-move sample 44.2 -> 44.1 s
   (two runs each). No gain on the set; dropped.
3. *V8 `--max-optimized-bytecode-size`*: the render function is about 1.2 MB of bytecode (a limit of 1,000,000 changes nothing, 1,500,000 does), far over
   V8's 60 KB default, so TurboFan never touches it and the per-pixel loops run unoptimized. With the limit raised, 213 went 32 -> 12.7 s, 257 19 -> 9 s,
   201 52 -> 28 s, with identical output. But on the 31-move sample it is **slower** (44.1 / 44.6 s -> 58.3 / 58.3 s) and RSS goes 0.8 -> 2.2 GB:
   every move's first run of a new branch deoptimizes the function and the whole 1.2 MB is recompiled (12 compiles in 3 moves), and the compile threads'
   malloc arenas keep each compile's memory (about 400 MB per move; 4.2 GB after 10 moves, 13.5 GB over a 139-move half, one dump process was OOM-killed).
   `--no-concurrent-recompilation` stops the growth but only as a process-start flag (`v8.setFlagsFromString` after start does nothing for it), and
   vitest 2.1.9 cannot give one test file its own `execArgv`. A child process per shard would work for memory and still lose on the broad sample.

**What would work (not done: src, importer set is most of the suite, plus `compare:differential`).** Splitting `renderSceneOnMovePresentation` into one
function per move (each under 60 KB, so V8 optimizes the ones that are hot, and a deopt recompiles one move's branch instead of 1.2 MB), and
value-keyed timeline memos in the five animation modules above. Either is a presentation-path change that needs its own step.

## rsp1: `renderSceneOnMovePresentation` split into one function per move block (commit `49977de9f`)

**Change.** `src/engine/battleScene.ts` only. The ~42,000-line function (1.2 MB of bytecode, never optimized by V8, see tst3) is now 319 module-level
functions `renderSceneOn_<MOVE>[_<MOVE>...]` (one per top-level `if (state.config.move === "X" [|| ...]) { ... }` block), `renderSceneOnFirePunchDefault`
(the 31 statements after the last block: the Fire Punch staging every move without a block falls to), and a thin `renderSceneOnMovePresentation` (same
export, same signature and defaults) that builds the three prelude locals exactly as before (`liveSceneOnBattlerArt`, `battleBackSpritesAsset`,
`opponentFrontSpritesAsset`, eagerly, in the original order, before any dispatch) and `switch`es on `state.config.move`. Each block's `if` statement moved
byte-for-byte, with its original condition and indentation (so TypeScript narrowing is unchanged); each function takes only the parameters its block names
(`fb`, `state`, `liveField`, `hiddenSides`, and the three prelude locals; `noUnusedParameters` is on).

**Why it is the same program.**
- Every one of the 319 blocks is `if (...) { ... }` with no `else`, its last statement a `return` or `throw`, so no block falls through; the only code between
  blocks is the three prelude `const`s before the first and the tail after the last (no comments or `var`s between). First match wins in the original, so a
  `switch` over the same string literals is the same dispatch: all 329 move names occur once (no duplicate name, so nothing is shadowed), and a name with no
  block reaches the tail as before.
- `.integration/evidence/rsp1/verify.mjs` re-parses the original and the new file and asserts: all 319 block statements and the 31-statement tail are
  textually identical, every move name of every original condition maps to its own function, and the text outside the function is byte-identical.
  `transform.mjs` (the AST-slicing script) is next to it; it is a one-off (it hard-codes this function), so it is not under `tools/`.

**Proof.**
| Check | Result |
|---|---|
| tst3 reads dump, 277 `factoryMoveIds()` | identical: md5 `ebd1647ca7b68b4303346714db52013f` (276,807 rows, 2,076 requests, 0 errors, 24 undrawn) |
| framebuffer hash after every rendered age, all 277 moves, both attackers, every field variant (276,807 frames) | before (master `0fdbb75d3`) vs after: byte-identical files, 4 parts |
| the same frames re-rendered with `liveField=false`, hidden player side, hidden opponent side (3 more fb hashes per move, errors hashed) | byte-identical |
| `compare:differential --base 0fdbb75d3` on `presentation-rng-playable-live-bodies-seeded-on`, `lse1-blizzard-player-on`, `hpd8-surf-on`, `lead3-firepunch-on` | 190 + 780 + 1023 + 1023 = 3016 captures byte-identical |
| `npm run typecheck` | green (twice, 4.5 min) |
| importer set of `src/engine/battleScene.ts` (`tools/test/importers.sh`, `--budget 400` loop) | 792 files in 32 batches, 0 failed |
| `npm run test:gate` | 361 files, 2,851 tests passed |

The harness is `.integration/evidence/rsp1/dump.ts` + `reads.ts` (a copy of `tools/bundle/animAssetMoveReads.ts` that also hashes `fb` after each render; the
"before" side imports a verbatim copy of the old `battleScene.ts` under another name in the same directory, so both sides ran the same code state otherwise).
The Scene ON orientations are the harness's two attackers (0 and 1) on both fields.

**Before / after** (single worker, `vitest run --maxWorkers=1`, one shard at a time, load average 4-5 from other lanes, so +-10 % noise):

| Shard | Tests | Before | After |
|---|---|---|---|
| fam1MoveAnimationReads1 | 71 / 71 | 108 s | 107 s |
| fam1MoveAnimationReads2 | 70 / 70 | 152 s | 134 s |
| fam1MoveAnimationReads3 | 70 / 70 | 166 s | 113 s |
| fam1MoveAnimationReads4 | 70 / 70 | 126 s | 100 s |
| **sum** | 281 / 281 | **552 s** | **454 s** (-18 %) |

Render micro-benchmark (`dump.ts --only`, one process, main render only, Scene ON live): Attract (213) 33.5 -> 13.0 s, Heat Wave (257) 24.6 -> 10.4 s,
Blizzard (59) 22.3 -> 21.4 s, Fire Blast (126) 14.2 -> 13.3 s (4 moves 94.6 -> 58.0 s). The last two spend their time in the timeline modules the tst3 section
named (`blizzard.ts`, `fireBlast.ts`), not in the raster, so the split cannot help them; the moves whose time was in an inline per-pixel loop gain 2-3x.
The all-moves hash dump (4 renders per frame, 4 parallel processes) summed per-move times 2,325 s before -> 1,715 s after (-26 %).

**Optimization confirmed** (`node --trace-opt`): Attract (213) optimizes `renderSceneOn_ATTRACT` (5 compiles) and Heat Wave (257) `renderSceneOn_HEAT_WAVE` (9);
logs in `.integration/evidence/rsp1/trace_opt_*.log`. Before, `renderSceneOnMovePresentation` itself was never optimized (tst3).

**What remains.** The fam1 shards are still dominated by the timeline replays (Fire Blast, Rollout, Blizzard, Dive, Hyper Beam: tst3's second item), and by
`liveMoveAnimationPresentation`; those are the next presentation-path steps. The prelude locals are passed as parameters (only the ones a block names), not a context object: the same values, built once per call in the dispatcher.

## rsp2: value-keyed timeline memos for Rollout, Blizzard, Fire Blast, Hyper Beam (commits `c058dc892`, `8382a34bf`, `c85306170`, `ec5e8665d`)

**Change.** One commit per module, presentation-neutral. rsp1 left the per-age timeline replays as the cost of these moves: every age re-folded the timeline
from tick 0, so a move of N ages cost O(N^2). Each module now keeps a **value-keyed incremental track**: a pure fold over ticks `0..N`, cached under a key made
of the exact numbers that determine the timeline (never object identity), extended one tick at a time, with a per-tick snapshot kept. Every returned object
is a fresh copy (or a clone of the snapshot), so a caller that mutates a result cannot corrupt the cache.
- New `src/animation/memoKey.ts`: `numberKey(values)` (comma-joined, `-0` kept distinct) and `LruMemo<V>` (bounded, hit moves to newest end, oldest evicted).
- `rollout.ts`: `particleSlotsAtAge` in `LruMemo(1024)` keyed `counter:age`; painter order in a track (`LruMemo(16)`, key = counter + attacker start / target end).
- `blizzard.ts`: snowball and large-crystal particles via per-key incremental `advanceSnowball` / `advanceLargeCrystal` snapshots (`LruMemo(256)`);
  `blizzardImpactStartAge` memoized (`LruMemo(256)`, a throw is not cached); the OAM-order cache is now an `LruMemo(16)`, not an unbounded `Map`.
- `fireBlast.ts`: sprite-allocation track and painter-order track (`LruMemo(16)` each, key = attacker + target picture centres).
- `hyperBeam.ts`: per-orb incremental snapshots plus painter order per source age (`LruMemo(8)`, key = side, centres, target subpriority and 5 numbers per orb).
- Bounds: tracks cache ages up to 512 (Hyper Beam 110 + 1024); a larger age folds on a throwaway track. Fractional ages equal `floor(age)` (schedules are
  integers); NaN and negative ages give empty results exactly as before.
- **Dive is left unchanged.** `dive.ts` already has a tst1-style value-keyed `diveOrderTrack` (LRU 32). Its remaining cost is the `JSON.stringify` key
  (about 18 % of the Dive 291 render), which is not an O(N) replay; a numeric key would be a separate, tiny step.

**Why it is the same program.** `eq_*.ts` in `.integration/evidence/rsp2/` runs the old module (verbatim copy under `old/`) and the new one side by side
over many synthetic geometries, counters, sides and ages (including fractional, negative, NaN, out-of-order and repeated ages, and the cases where the old
code throws "sprite allocation pool is full"): 0 mismatches, errors compared as strings.

**Proof.**
| Check | Result |
|---|---|
| rsp1-style reads dump, 277 `factoryMoveIds()`, both attackers, every field variant, plus `liveField=false` and both hidden-side variants | byte-identical to `.integration/evidence/rsp1/after0-3.json` (`cmp`, 4 parts) |
| `compare:differential --base 06e4a0752`: `presentation-rng-playable-live-bodies-seeded-on`, `lse1-blizzard-player-on`, `hpd8-surf-on`, `lead3-firepunch-on`, plus Scene ON `hpd8-fireblast-on`, `rol1-rollout5-on`, `fsc1-dive-surf-on` | 190 + 780 + 1023 + 1023 + 1023 + 3001 + 499 = 7539 captures byte-identical |
| `npm run typecheck` (timeout 900) | green (4 min 19 s) |
| importer set of the 5 changed files (`tools/test/importers.sh`, `--budget 400` loop) | 535 files in 22 batches, 0 failed |
| `npm run test:gate` | 361 files, 2,851 tests passed |

No Scene ON trace uses Hyper Beam; it is covered by the 277-move framebuffer dump and the `eq_hyperBeam` comparison.

**Before / after** (single worker, `vitest run --maxWorkers=1`, one shard at a time; before = a `git archive` of `06e4a0752` run back to back with the after
runs under the same load from other lanes, which was heavy, so +-15 % noise):

| Shard | Tests | Before | After |
|---|---|---|---|
| fam1MoveAnimationReads1 | 71 / 71 | 121 s | 87 s |
| fam1MoveAnimationReads2 | 70 / 70 | 153 s | 135 s |
| fam1MoveAnimationReads3 | 70 / 70 | 140 s | 116 s |
| fam1MoveAnimationReads4 | 70 / 70 | 130 s | 121 s |
| **sum** | 281 / 281 | **544 s** | **459 s** (-16 %) |

Render micro-benchmark (`dump.ts --only`, one process, main render only, Scene ON live, same machine and load, before then after):

| Move | Before | After |
|---|---|---|
| Attract (213) | 38.1 s | 38.3 s (code unchanged) |
| Heat Wave (257) | 33.7 s | 31.9 s (code unchanged) |
| Blizzard (59) | 64.5 s | 8.0 s |
| Fire Blast (126) | 40.3 s | 1.8 s |
| Rollout (205) | 51.4 s | 22.1 s |
| Dive (291) | 11.1 s | 11.4 s (code unchanged) |
| Hyper Beam (63) | 13.0 s | 3.3 s |

(The machine was far busier than during the rsp1 bench: Attract / Heat Wave took 13.0 / 10.4 s there. Only the before/after pairs above are comparable.)

**What remains.** The timeline modules are no longer the cost of those five moves. The shards are now bound by raster per-pixel loops that run through the
lazy-asset proxy (for example `drawStaticBgShiftedXRows` in `battleScene.ts` for Magnitude 222, and moves 258, 201, 69, 213, 257), then by
`liveMoveAnimationPresentation`. Rollout's remaining 22 s is raster too. `liveMoveAnimation`'s `blizzardDurationCache` is still an unbounded keyed cache; it
was left alone as outside the five modules.

## tlp8: tooling papercuts (labCompare, scan-only, run.sh, vitest guard)

Five small tool fixes, one commit each (tools + tests + docs, no `src/`):

1. **`labCompare.sh --engine-stderr`** (or env `LABCOMPARE_ENGINE_STDERR=1`): the engine run's stderr (a `console.error` debug line in `src/`) is passed through to the script's stderr and kept in `DIR/<lab>.<scene>.eng.stderr`. Default output unchanged (stderr is still only grepped for the first 3 `Error` lines). Test `tests/tlp8LabCompareEngineStderr.test.ts`.
2. **`labCompare.sh --match-damage --match-procs`** and a better NOSEED line. Finding: the seed matcher does follow a proc that changes hp (a Poison Point tick is an hp change the seed must reproduce): `tbd5-lefty-psn-s1-{on,off}` match at seed 34 (seeds 34, 124, 125, 215, 252 in 0..255, identical prints / SE), `tbd5-ingrain-psn2-s1-*` at 11, no NOSEED. A proc that changes no hp (Static / Effect Spore status, a missed secondary) is invisible to the matcher, so the first hp-matching seed can differ from the ROM there; and the chance that one seed matches every damage roll and the ROM's 30 % proc roll is small (~1/16 per damage roll), so a NOSEED in `0..63` is a search-width miss (`--max-seed 255` / 600), not an engine difference. Fix (tool side): `--match-procs` lists up to 8 hp-matching seeds (`b4mEngine.ts --all-seeds [--limit N]`), builds the table for each and keeps the one with the fewest missing + extra print / SE rows, then the least offset mass (a tie keeps the lowest seed = the plain answer). A NOSEED now names the closest seed: `closest: seed 0 matched 0 of 8, then hit 1 rolled -18 (battler 1) vs the ROM's -20 (battler 1)` (a damage roll) or `the run ended after K hp changes` (a tick / proc / hit that did not happen). Test `tests/tlp8LabCompareMatchProcs.test.ts`. No engine difference found; nothing in `src/` touched.
3. **`makeTrace.mjs --scan-only`** columns after `shellBell=`: `leftovers=` (holder), `ingrain=` / `earthquake=` / `diveSky=` (a mon with that move; Dive or Sky Attack), `restChesto=` (one mon with Rest and a Chesto Berry), each `no|player|foe|both`. Tests `tests/frameCatcherScanLine.test.ts`, `tools/test_frame_catcher.py` (scan-line regex).
4. **`tools/frame-catcher/run.sh`** ends with one `verdict <trace>: gameplay identical|partial|DIFFERENT; N/M menus compared; sound differences K; picture diffs P` line per trace (skipped / failed traces say so), also written to `OUTDIR/verdicts.txt` (`verdicts.py OUTDIR` rebuilds it from any finished run dir). Test `tools.test_frame_catcher` `VerdictLines`.
5. **`tools/test/vt.sh FILE... [-- vitest opts]`**: `npx vitest run` on exactly those files; exit 2 for an empty list / empty name / a directory (`tests/`) / a name that is not a file, so `vt.sh $(grep ...)` with an empty expansion can no longer run the whole suite. One line in `AGENTS.md` "Tests". Test `tests/tlp8VtGuard.test.ts`.

## rsp3: BG raster hoists and packed-word writes, Dive key, bounded Blizzard cache, Hail single simulation (commits `8381868ac`, `c4101829f`, `10363fc8d`, `47dcbc76f`)

Presentation-neutral: not one pixel, event or sound changes. One commit per fix group, found by `--cpu-prof` over moves 222, 258, 201, 69, 213, 257, 205.

**Change.**
1. `8381868ac` `battleScene.ts` raster loops: the asset / tile / palette / tileset lookups inside the per-pixel loops of `drawStaticBgShiftedXRows`,
   `drawScrolledTileBg`, the Sandstorm and Heat Wave BG1 loops and Attract's BG loop are read once per row or tile instead of once per pixel (each name goes
   through the lazy-asset proxy). The first read of each asset stays where the loop's first read was, before any pixel write, so a missing asset throws / is
   recorded at the same point and the `animAssetMoveReads` dump is unchanged. With an integer scroll the entry / tile / flip / sub-palette lookups happen once per 8-pixel run.
2. `c4101829f` `dive.ts`: the `diveOrderTrack` memo key is a field string (`diveOrderKey`, same fields as the old `JSON.stringify` key) instead of
   `JSON.stringify`. `liveMoveAnimation.ts`: `blizzardDurationCache` is a 256-entry `LruMemo` (rsp2's), values unchanged.
3. `10363fc8d` `hail.ts`: `hailAtAge` simulates `age` and `age - 1` once each and reuses them (it simulated each age 66 times); the hardware palette's faded
   colours come from `fadedPaletteAtAge`, which no longer recurses through every lower age. Move 258 went from 88.8 s to 5.4 s.
4. `47dcbc76f` `battleScene.ts`: for integer scrolls the two BG raster functions write one RGBA word per pixel into a `Uint32Array` view of `fb`, from sub-palette
   rows packed once per run (`packedPaletteRow`). Only used on a little-endian host with a 4-byte-aligned, full-size `fb`; anything else takes the old per-pixel byte path.

**Why identical.** `r & 255 | (g & 255) << 8 | (b & 255) << 16 | 0xff000000` is exactly what the byte stores `fb[o] = r; ... fb[o + 3] = 255` leave in memory
(ToUint8 is `& 255` for any number, including fractional, NaN and out-of-range), and the write order and skip rules (missing colour, missing tile / entry, index 0 in the
static BG only) are unchanged. `eq_raster.ts`, `eq_dive.ts`, `eq_hail.ts` in `.integration/evidence/rsp3/` run the old function (verbatim from `5d411ee75`) and the new one on
random inputs: 800 BG draws (shifts 0, +-1, 7, 8, 255..257, 511..513, 1000, 1e9+3, 2.5, -0.5, NaN, Infinity; holes in the palettes, fractional channels, a short fb, a
fb view at byte offset 1..3, y ranges out of 0..160), all byte-equal; Dive keys and Hail results equal as well. (The first run of `eq_raster` caught that
`drawScrolledTileBg` draws palette index 0 while the static BG does not; `packedPaletteRow` takes a first index, and that bug never reached a commit.)

**Proof.**
| Check | Result |
|---|---|
| rsp1-style reads dump, 277 moves, every variant | byte-identical to `.integration/evidence/rsp1/after0-3.json` (`cmp`, 4 parts, hashes and reads) |
| `compare:differential --base 5d411ee75`: `presentation-rng-playable-live-bodies-seeded-on`, `lse1-blizzard-player-on`, `hpd8-surf-on`, `lead3-firepunch-on`, `hpd8-fireblast-on`, `rol1-rollout5-on`, `fsc1-dive-surf-on` | 7,539 captures byte-identical across 7 traces |
| `npm run typecheck` (timeout 900) | green |
| importer set of `battleScene.ts`, `dive.ts`, `hail.ts`, `liveMoveAnimation.ts` (`--budget 400` loop) | 1,094 files in 44 batches, 0 failed |
| `npm run test:gate` | 361 files, 2,851 tests passed |

**Before / after** (single worker per shard, `vitest run --maxWorkers=1`; before = a `git archive` of `5d411ee75`, run back to back with the after run):

| Shard | Tests | Before | After |
|---|---|---|---|
| fam1MoveAnimationReads1 | 71 / 71 | 86.9 s | 70.4 s |
| fam1MoveAnimationReads2 | 70 / 70 | 134.1 s | 85.6 s |
| fam1MoveAnimationReads3 | 70 / 70 | 118.9 s | 87.3 s |
| fam1MoveAnimationReads4 | 70 / 70 | 118.0 s | 98.5 s |
| **sum** | 281 / 281 | **457.9 s** | **341.8 s** (-25 %) |

Render bench (`dump.ts --only`, two processes in parallel, main render plus md5 of every age; before and after each measured once, so +-15 % noise):

| Move | Before | After |
|---|---|---|
| Magnitude (222) | 92.6 s | 29.9 s |
| Hail (258) | 88.8 s | 5.4 s |
| Sandstorm (201) | 55.7 s | 12.5 s |
| Attract (213) | 42.3 s | 7.1 s |
| Heat Wave (257) | 40.5 s | 6.7 s |
| (69) | 82.4 s | 31.8 s |
| Rollout (205) | 30.3 s | 24.0 s |
| Dive (291) | 11.0 s | 10.3 s |

**What remains.** In a profile of 222 + 69 after these commits about a third of the time is the harness's own md5 (`crypto update`, not shipped code), then
`drawStaticBgShiftedXRows` (13 s) and `drawScrolledTileBg` (10 s), which are now the per-pixel word writes themselves; going further means caching the composed BG
per scroll (the `tileBgCache.ts` compiled layers were considered and rejected: too much to prove identical for the shifted / blocked BG). Rollout's 24 s is about half
harness md5. No Scene OFF / ON playback number was taken.

## tst4: order leaks (isolate:false)

Three importer batches failed only in their batch order (snd5 batch 32, lab1 batch 22, dgh1 batch 30) and passed alone. Cause, all three: a **polluter** file
that mocks engine modules at the top level (`vi.mock` spies over `screenSounds.ts`, `soundEvents.ts`, `presentationContainment.ts`, `drawRecord.ts`, and in rsp11
`factoryRoundBattleOrchestrator.ts`) and rebuilds its graph with `vi.resetModules()`, but never undid either. With `isolate: false` the worker's mock registry and
module graph outlive the file, so every later file in that worker that reads sound events (`collectSoundTick` / `traceAdvances` lab replays) got a second, spy-wrapped
`soundEvents` graph and recorded **no SE / print rows** (`expected []`, `expected undefined to be 150`, the NaN row reads).

| polluter | victims (seen failing) | leaked state |
|---|---|---|
| `tests/rsp10MoveRenderWarmUpIsolation.test.ts`, `tests/rsp11KernelTurnsIsolation.test.ts` | snd5 b32: `rst1RestThenChargeStrikeOn`, `rsx1AttackerFaintCry`, `rsx1HealBodySounds`, `sac2AsleepHeadSe`, `sbm1ClearMonBgTail`; dgh1 b30: `rhp1RestPrints`, `rls1LockedReleaseFoeAiChoice` | top-level `vi.mock` of the four sound / containment / draw-record modules (+ the orchestrator in rsp11) and a `resetModules`'d graph |
| `tests/rsp9ResolutionWarmUpIsolation.test.ts` | lab1 b22: `rhp1RestPrints`, `rsx1HealBodySounds` (with rsp10/rsp11) | same four mocks |

Reproduce: `tools/test/vt.sh tests/rsp11KernelTurnsIsolation.test.ts tests/sbm1ClearMonBgTail.test.ts -- --pool=forks --maxWorkers=1` (4 failed before, pass now).
Bisect: each batch file plus the victim, `--maxWorkers=1`; only the `vi.mock`-spy files fail it (rsp9 / rsp10 `WarmUp` with `vi.resetModules` but no mock do not).

Fix (tests only, no `src/` change): each of the three files gets `afterAll(() => { vi.doUnmock(<each mocked path>); vi.resetModules(); })`, the pattern the handoff
test note and `tests/audioSinkPlumbing.test.ts` already use. Batches in their original order now pass (snd5 b32 25 files / 174 tests, lab1 b22 25 / 132, dgh1 b30
25 / 105, `--pool=forks --maxWorkers=2 --testTimeout=20000`). Any new test with a top-level `vi.mock` needs the same `afterAll`; `tests/factoryAiScoredWiringParity.test.ts`
still mocks three scorers (pass-through wrappers) without an undo and has not been seen to leak.
