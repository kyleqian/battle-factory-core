# Animation verification contract

Shared by animation supervisors and workers. Updated by the user-authorized
2026-09-19 and 2026-09-22 maintenance passes. For animation work this overrides blanket
full-suite-at-every-commit requirements in AGENTS.md and older launch briefs.
Dense, twice-fresh, both-orientation, actual-core framebuffer acceptance and
all required variants remain unchanged.

## Choose gates from the changed files

- **Evidence, test, or tooling only:** run every affected source/staging/evidence
  verifier and test, the animation boundary and inventory checks, coverage,
  animation audit, and `git diff --check`. Run typecheck when TypeScript test
  interfaces change. No full game suite or production build is required when
  no production module, asset, dependency, production configuration, or shared
  production helper changes. A docs-only checkpoint requires only diff and ledger checks.
- **Production animation, assets, engine seam, dependencies, or production configuration:**
  run the affected semantic/framebuffer tests, applicable shared-component
  controls, smoke tests, full `npm test`, and `npm run build` once before the
  worker handoff. Preserve the unchanged dense acceptance bar.
- Record the tested code commit/tree, commands, outcomes, and scope. A result
  from before a code repair is not a receipt for the repaired code.

## Supervisor acceptance

Review the diff and independently reproduce its central source/evidence or
framebuffer claim. On a clean fast-forward or a merge with no other code
change, reuse the worker's same-code full-suite/build receipt; run affected
checks plus smoke rather than repeating both full gates. Resolve conflicts,
new master code, failed gates, production repairs, or missing receipts with a
fresh full suite/build on the actual union. Serialize heavyweight commands.

Run one independent complete suite/build at session wind-down when production
code changed during that session; a full pair already run by the supervisor on
the final code counts. Evidence/test/tooling-only sessions use their scoped
gates above. An unchanged idle session with a valid green baseline must not
repeat full tests/builds or create a ledger-only commit merely because the timer
fired. Check the derived work plan, tree/receipt identity, and blocker conditions,
then exit if there is truly no dispatchable work. This idle exception overrides
older unconditional wind-down wording. At session start,
reuse a recorded green baseline when the production tree and relevant
environment are unchanged. Tooling/test/evidence deltas need their recorded
scoped gates before dispatch; production/dependency/configuration deltas or a
missing production receipt need a full baseline. Documentation alone does not
invalidate a code receipt. Never invent or assume a green result.

## Factory engine corrections — user-approved 2026-10-13

`docs/factory-finish-scope.md` authorizes the remaining Factory animation,
presentation and battle-engine fixes in the current mission, including #165,
#141, #140 and #139. The old stage-wide presentation-only restriction no
longer blocks those corrections. Assign them to main/ts workers with explicit
files, intended source behavior and acceptance gates.

- Prove corrected engine behavior with original-source analysis, staged ROM
  routes and meaningful Tier-1 controls. Attribute exact RNG draw changes,
  damage / AI changes and event ordering where applicable. Rebaseline old
  trajectories only after establishing the intended source-correct change.
- Engine changes need affected checks, smoke, typecheck, the full suite/build,
  applicable Factory battle/AI checks and all five gameplay gates defined in
  `SUPERVISOR.md`, including its varied-RNG winning/swap profiles. The scoped
  presentation-only soak waiver does not apply to mechanics changes.
- Scene ON/OFF and different visual seeds must share the same corrected
  gameplay rules and RNG stream. Presentation rendering still cannot consume
  gameplay RNG; D3/D4 remain presentation-owned exceptions only.
- Re-run ordinary live coverage and affected presentation proofs on the
  corrected rules. Report intentional changes rather than treating unchanged
  command digests against a buggy baseline as a requirement. Preserve controls
  for unaffected cases, valid historical body proofs and truthful claim counts.
- Same-source baseline reuse and the supervisor clean-fold policy above still
  apply. Documented source-correct changes need no renewed scope permission;
  audio and settled out-of-scope exceptions remain under their prior decisions.

## Random2 live integration — user-approved D3, 2026-10-06

The user authorized a separate deterministic presentation RNG for the next
S10A run. This narrowly changes the arbitrary-play randomness claim for the
52 Random2-dependent remaining adapters; the source animation algorithms,
timing, geometry, resources, lifecycle and cleanup still need their proofs.

- Verify the source RNG recurrence, draw order/count and value transformations
  against the reproduced known-activation vectors. RNG state belongs to
  presentation, is seeded independently per battle, and never consumes or
  mutates gameplay RNG. Rendering a frame again must not advance the stream.
- Prove controlled bodies with pinned source random values through the
  production live renderer: dense full windows, both orientations, twice
  fresh, alternate species and every required variant. Vary seeds/words to
  exercise the source branches and ranges. Keep pinned and surrogate provenance
  explicit; a pinned fixture proves the controlled body, not arbitrary-play
  oracle RNG synchronization.
- Exercise ordinary surrogate-driven routes through cleanup and following
  prompts, with repeat/multi-hit/switch/faint cases as relevant. Prove unchanged
  gameplay outcomes and RNG with Scene ON/OFF and different presentation seeds.
  Persist seed and policy version in session exports; replay/reset is visually
  reproducible, including the documented default for legacy exports.
- Count promoted surrogate adapters separately as "faithful random" in the
  live inventory and reports. Preserve existing scoped exact claims and
  Factory body acceptance; no production capture-row inputs or exact credit
  for surrogate randomness. Unproved non-random host history keeps its fallback.
- Production changes still require the normal affected controls, smoke,
  typecheck where applicable, full suite/build and independent supervisor
  reproduction. Approval resolves D3 only; it does not waive any other gate.

## CPU-load timing integration — user-approved D4, 2026-10-07

The user approved D4 option (b): ship the dominant measured phase of animation
lag frames / VBlank writes as separately counted "faithful timing". This applies
to further evidenced cases of the same class without renewed approval. Follow
`docs/faithful-timing.md` for scope, banked evidence and disjoint claim accounting.

- Keep the source program, geometry, resources, allocation, task/sprite order,
  lifecycle and cleanup proofs. Identify each permitted CPU-phase parameter,
  its measured alternatives and the deterministic production policy. An
  unrelated residual remains a defect or blocker.
- Exercise complete dense production windows through cleanup, both orientations,
  twice fresh and all evidence-required variants. Require zero pixel residual on
  every measured window in the selected dominant phase. For windows in another
  measured phase, record the affected rows, pixel cost and source cause; retain
  checks that fail for residuals outside that explicitly documented difference.
  Controlled phase probes may establish the other phase, with their provenance
  named, but never grant arbitrary-play exact credit.
- Exercise ordinary real-input completion and relevant repeated/multi-hit/
  two-turn/status/switch/KO paths. Preserve Scene ON/OFF gameplay outcomes, RNG
  and facility progression. Timing is presentation-owned, render-pure and
  deterministic on replay/reset. Moves using Random2 still require every D3
  RNG/seed/export check above.
- Report faithful-timing adapters separately from scoped exact. Count adapters
  using both D3 and D4 once in faithful timing, preserving an explicit D3 flag;
  retain existing exact proofs only within their proved scopes. Factory body
  acceptance and the total of 276 accepted bodies stay unchanged.
- Production gates and independent supervisor reproduction still apply. Reuse
  already reproduced evidence for unchanged claims; do not repeatedly probe a
  settled CPU-phase limitation. New code needs its integration proof and gates.

## Approximate playback — user-approved 2026-10-26 (finish plan)

`docs/finish-plan.md` adds a fourth claim class, **approximate**. When a live
adapter would decline for a *provenance* reason (an input the ROM would supply
is not proven: Substitute doll cells, unknown sprite-order / allocator
history, Castform form, Endeavor stale power, turn 0, hidden-target lag phase,
no adapter case), the command draws the move's existing body with the best
available inputs instead of the static-field hold, and is reported as
approximate. No further user approval is needed for this class.

- Scope: provenance declines only. The static-field hold remains only where
  no body exists. Every approximate command names its decline reason (the
  reason code it would have declined with) and its fallback input choice.
- Gameplay outcomes, gameplay RNG, kernel digests and facility progression
  are unchanged; the presentation RNG (D3) is consumed only by bodies that
  already consume it. Duration may change only for the approximate command
  itself and must be render-pure and deterministic on replay/reset.
- Accounting: exact, faithful-random and faithful-timing counts never move for
  this work; the 276 accepted bodies stay unchanged. The census reports, per
  command, live / approximate (with reason) / static, and the Phase 2
  acceptance is a Scene ON census 0..999 with **0 static-field commands** for
  moves that have a body.
- Evidence per promoted class: a PNG strip of one representative command under
  `tools/integration/fixtures/approximate/`, eyeballed once by the supervisor;
  the census delta (only that class's commands change); differential on the
  standard three traces (unchanged where no approximate command is reached);
  full suite + build. No ROM pixel receipt is claimed for approximate frames.
- An exact proof that later arrives for an approximate input moves those
  commands back to their exact/faithful class through the normal gates.
- Reason codes and the per-class policy live in `src/engine/liveMovePlayback.ts`
  (`LIVE_MOVE_APPROXIMATE_POLICY`, apx210). The census reports them in lsd194
  field [21] (`live` / `approx:<reason>` / `static:<reason>` / `pause`), totalled
  by `tools/integration/apx210CensusSummary.py`. `pause` commands carry no body
  request (action-transition / no-hit pauses) and are outside the 0-static
  target. An `other:unattributed-gate-<move>` reason must be named before its
  class is promoted.

## Keep move checks local

Global totals, work-plan accounting, and queue priority are checked centrally in
`tests/animation/factoryAnimationInventory.test.ts`. A move test/audit checks
that move and its real source/component dependencies, not the total number of
accepted moves or unrelated queue members. Stable evidence hashes must exclude
global counts and unrelated queue state. Adding another accepted move must not
rewrite old ROM, semantic, or framebuffer receipts. Do not weaken per-move
source, asset, lifecycle, latch, or framebuffer assertions to satisfy this rule.

## Work exhaustion is an explicit accounting result

`animationWorkPlan()` derives all non-exact Factory moves from the inventory:
Level 50 first, then Open-only Outrage (added by the user on 2026-09-22).
Blocked Level 50 moves do not prevent dispatching ready Open-only work.
Each unfinished Factory move must appear either in `ready` or in `blocked`, with reason, evidence, and
resume condition. `ANIMATION_COVERAGE.json.queue` only sets priority; an empty
manual list never means the remaining moves are unauthorized or exhausted.
`state: blocked` differs from `state: complete`. Component reuse and dormant
contest-only track obligations never waive move acceptance or hide ready moves.
The 77 moves outside the Factory rental catalogue remain outside the general
campaign scope, with one explicit S10A exception: the user approved forced
Struggle 165 on 2026-10-11 (`docs/struggle-integration-scope.md`). Track it as
required/pending work even before its dense body acceptance. The 276 accepted
catalogue-body total does not prove S10A exhaustion or completion. Struggle
must pass the same source/framebuffer, ordinary-route and gameplay/RNG gates;
headline ordinary-play coverage includes it.

## Blend probe (bld1)

`tools/integration/blendProbe.py LAB.json OUT.json [--frames A:B] [--palettes bg|obj|both] [--slots N...] [--profile on|off]`, run as
`python3 tools/run-mgba-probe.py OUT.json -- python3 tools/integration/blendProbe.py LAB.json OUT.json ...`, replays a battle-lab design
(the same staging as `tools/audio/soundEventProbe.py lab`) and records, per frame, the buffered BLDCNT / BLDALPHA (EVA, EVB) / BLDY / WININ /
WINOUT (`sGpuRegBuffer`; BLDY is write-only on hardware) and, per palette slot, the displayed 16 colours (`gPlttBufferFaded`) against the unfaded
base (`gPlttBufferUnfaded`). Where a slot differs from its base it fits `base + (((target - base) * coeff) >> 4)` (`BlendPalette`) with one shared
target colour per slot, so a body that blends palettes (Poison Gas's purple target cycle, Leech Life, Powder Snow) needs no framebuffer-diff
recovery: read the per-frame `coeff` column and the `target` from `OUT.json` / `OUT.json.txt` (changed frames only; state holds until the next
row). Proofs (evidence `.integration/evidence/bld1/`): Poison Gas (both orientations) gives target RGB(26, 0, 26) and coefficients 2/4/6/8/10 x 8
frames, 12 x 14, 10/8/6/4/2 x 8, equal to `poisonGasTintAtRow` (carry/mtr9) on every frame; the Toxic lab's poison status cycle gives
RGB(30, 0, 31) and 2..10 x 4, 12 x 10, 10..2 x 4, equal to `statusAnimation.ts` `blendColorCycleDelay2To12`. The fit has a no-emulator test:
`python3 -m unittest tools.test_blend_probe` (python unittest, not vitest).
