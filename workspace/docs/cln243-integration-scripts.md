# cln243: step-id one-off scripts in tools/integration (finish plan Cleanup 1, first batch)

Tools only; no `src/`, `tests/` or `tools/compare` change. One deletion commit; history is not rewritten.

## Counts

`tools/integration` had 810 top-level entries (576 tracked files at depth 1 plus 234 directories).
**112 deleted** (110 scripts, `r3ProfileExtraCases.json`, and the directories `random2R4`, `random2R5`, one file each),
**698 kept**: 420 by a reference from a root, 183 by a reference from another kept entry, 57 by git activity
in the last 21 days, 38 by a recently touched or named doc.

## Rule

An entry (file or directory) is KEPT if any of these holds, otherwise DELETED:

- (a) its name, or its stem for scripts, appears as a token in a tracked file outside `tools/integration` (`src/`,
  `tests/`, `package.json`, configs, every `tools/*` tree, launchers; `*.md` excluded; `tools/compare` counts only
  its top-level `*.ts`, classifying with all of `tools/compare` as roots gives the identical result) or in
  `/srv/pokebench/ops/*.sh` (the daily / day-hunt / round scripts);
- (b) a kept entry (for a directory, any file inside) references it; iterated to a fixed point;
- (d) it was touched in git since 2026-12-02;
- (e) a doc touched since 2026-12-02, or `ROADMAP.md`, `AGENTS.md`, `SUPERVISOR.md`, `LOCAL_SETUP.md`,
  `ANIMATION_*.md`, `docs/cax31-session-handoff.md`, `tools/integration/README.md`, names it;
- (f) it is a directory a kept file reads from (covered by (a)/(b): a directory name is a token like any other).

Matching is by bare token, comments included, so it errs toward keeping: about 160 entries are kept only
because a comment in `src/engine/battleResolutionPresentation.ts` cites them. A later comment-stripped pass
(as `tools/cleanup/keepClosure.ts` does) could delete more.

The classifier and the full table (`entry, type, tracked_files, verdict, reason`) are under
`.integration/evidence/cln243/` (not in git). The deleted paths are the 112 `tools/integration/<name>` lines
of the deletion commit (`git show --stat --name-status <commit>`).

## Deleted

abs1MakeTraces adp1(Cmp, Fixtures, Scenarios) ait1TrayProbe b4lScore cfm1Chain chg2(MakeLabs, Trace) crs1Lab
curseLiveCheck curseStagedDigest dolldefRouteScan elevated\* (Faint, OffApp/Compare/Diff/Stage/Sweep, Postbody,
RendererRoutes) etp1\* etp2SeLab fch1\* fch2mWin fcl1Labs fkt1Events fnt2\* fsc2m\* g180m\* gsp3MakeLabs hcr3m\*
hdt2m\* hie5-7\* hpd1AppOnly hpf1/3/4m\* hse1m\* ihm1LabRows lead1mCensus liv2Labs lse1Labs lse2Se mtl1Labs
nrv1Rng oam1AssemblerCheck ofr1Rerun ohm1\* orderCrossBodyReceipt pe1PrintPixelProbe phy1m\* prep10/13/14/16/23/24/38
\* r3ExtraScenarios r3ProfileExtraCases.json r3ProfileFixtures r3ProfileReceipt random2R4 random2R5 rank1mCensus
returnLiveFixtures rmw1RoomProbe rolloutLiveFixtures sar131Census sba1\* sbx1\* sbx2BoxRuns spark62\* ssm1Probe
subp1mProbe t68m\*.

## Restore an entry

    git show <commit>^:workspace/tools/integration/<name>                 # print one file
    git checkout <commit>^ -- workspace/tools/integration/<name>          # restore a file or directory

`<commit>` is the cln243 deletion commit (`git log --oneline --grep cln243`).

## Verification

`npm run typecheck` 0; `npm run test:gate` 361 files / 2,866 tests passed; full `npm test` exit 0 (2,478 files passed,
44 skipped; 21,400 tests passed, 243 skipped; 3,111 s with 2 workers); `npm run build` 0. The five tools still start
(`score9.sh --status`, `romRoundReplay.sh`, `romRoundSummary.py`, `triageRoundHunt.sh --help`,
`swapSummaryPixelFrames.ts`; the no-argument ones stop at their own argv check, none names a deleted entry).
No deletion needed a restore; no missed reference.
