# esp1: what is in the engine chunk, and the battle half behind the ldt1 hold

Base: master 92c33d35a (after ldt1). Follow-up of `docs/ldt1-phone-load-time.md`: `index` (the engine) was 947 KiB gzip of the 1,320 KiB loaded before `ready`.

## Tools

- `tools/perf/chunkModules.mjs`: runs the lib build in memory with a capture plugin; per chunk and per module the rendered bytes and a gzip -9 / brotli q9
  estimate of the esbuild-minified code (each module compressed alone, scaled so the modules sum to the chunk's real size; the website minifies, so does
  `loadTime.mjs`). It also dumps the module import graph. `node tools/perf/chunkModules.mjs --chunk index --out FILE --top 30` (about 65 s).
- `tools/perf/deferredCodeProbe.mjs`: the code twin of `deferredReadProbe.mjs`. V8 precise coverage (call counts, reset at each take) around seeded
  `FactorySession` plays, per src module and phase (`import` / `construct` / `draft` / `battle`) the number of functions called. The draft ends where
  `battleDataNeeded(state)` (the lib's gate) turns true. 12 runs: scenes on/off x policies winning-swap / full (the second also opens the SUMMARY
  screens) x seeds 1-3; seed 1 of winning-swap plays on into its first battle (20,000 frames). About 2 min.
- `tools/perf/libBattleSmoke.mjs`: the BUILT `dist-lib` in headless Chromium: records a seeded play in node (draft plus 1500 battle frames), mounts the lib with
  it as `resume` (the fast-forward waits for the deferred chunks), then mashes A at 8x for N seconds. Fails on any onError / pageerror / console error /
  blank canvas. This is the only check that runs the real stubs and the real chunk.
- `tools/perf/libFrameCheck.mjs` (esp2, from the supervisor's brief): the pixel check of the BUILT `dist-lib` against the headless engine. Per case `scene:seed:frames`
  it records a seeded winning-swap trace headless, resumes it in the built lib in Chromium, lets it idle about 3 s, then synchronously takes frame + trace + canvas pixels and
  destroys; the returned trace is replayed headless to the same frame and every pixel must be equal (no pageerror / console error / onError either). The check that
  the stubs, the real chunk and the hold produce the headless picture, up to 40,000 frames:
  `node --experimental-strip-types tools/perf/libFrameCheck.mjs --dist dist-lib --cases on:3:8000,off:4:8000,on:5:15000,off:6:15000,on:9:40000,off:10:40000`.
- `tools/perf/stubModuleScopeReads.ts` (esp2): TypeScript-AST scan of every importer in `BATTLE_CODE_IMPORTERS`: lists each stubbed name and every reference, and fails
  if one is read at module scope (class `extends`, static members count). See the esp2 section.

## Measurement: the `index` chunk before esp1 (771 modules, 7,939 KiB rendered, 947.0 KiB gz est, 796.0 KiB br est)

Per directory (KiB):

| directory | modules | rendered | gz est | br est |
|---|---|---|---|---|
| src/engine | 341 | 5742.6 | 608.8 | 506.8 |
| src/animation | 359 | 2093.2 | 317.8 | 274.1 |
| src/data | 4 | 56.1 | 9.9 | 6.6 |
| src (root) | 5 | 34.9 | 5.5 | 4.8 |
| virtual / root | 58 | 5.0 | 3.8 | 2.7 |
| src/audio | 4 | 6.7 | 1.2 | 1.0 |

Top 30 modules (KiB; draft = the module runs a function while the draft plays, battle = only once a battle-side stage is up, `-` = no function ever runs after import):

| rendered | gz est | module | draft |
|---|---|---|---|
| 1689.4 | 116.6 | engine/battleScene.ts | draft (setPixel / affine helper from summaryInfoPage only) |
| 470.0 | 40.8 | engine/battleResolutionPresentation.ts | battle |
| 274.1 | 23.5 | engine/liveMoveAnimation.ts | battle |
| 143.3 | 12.7 | engine/battleScriptHitChainOpcode.ts | battle |
| 127.9 | 12.6 | engine/core.ts | draft |
| 154.0 | 12.6 | engine/battleSceneCanonical.ts | battle |
| 101.4 | 11.8 | engine/battleResolutionPresentationRender.ts | battle |
| 171.3 | 11.6 | animation/sceneOnPresentation.ts | battle |
| 167.1 | 10.7 | engine/factoryAiCheckViability.ts | battle |
| 98.1 | 10.6 | engine/factoryRoundBattleOrchestrator.ts | draft (construct) |
| 134.6 | 10.0 | animation/speciesIdleAnim.ts | battle |
| 64.3 | 8.1 | engine/liveOamMoves.ts | battle |
| 78.1 | 8.0 | engine/factoryBattleScriptFullTurnDecision.ts | battle |
| 68.4 | 7.4 | engine/battleScriptRulesContext.ts | draft |
| 92.9 | 6.9 | animation/backSendOutAnim.ts | battle |
| 80.6 | 6.9 | engine/battleEndTurnOrchestration.ts | battle |
| 77.4 | 6.7 | engine/battleScriptActionAdmission.ts | battle |
| 31.9 | 5.9 | data/cryModeFrames.ts | - |
| 34.4 | 5.3 | engine/liveMoveOamAssembler.ts | battle |
| 33.4 | 5.0 | animation/shockWave.ts | battle |
| 43.4 | 4.8 | engine/battleScriptSwitchinOpcode.ts | battle |
| 34.2 | 4.7 | engine/battlePartySelect.ts | battle |
| 29.2 | 4.6 | engine/spriteOrderProductionPlans.ts | battle |
| 43.5 | 4.3 | engine/summaryFrontAnimation.ts | draft |
| 34.0 | 4.3 | engine/summaryInfoPage.ts | draft |
| 32.8 | 4.2 | engine/battleMenu.ts | battle |
| 57.5 | 4.0 | engine/liveMoveTimingPolicy.ts | battle |
| 53.8 | 3.9 | engine/factoryAiCheckBadMove.ts | battle |
| 22.6 | 3.8 | animation/iceBeam.ts | battle |
| 26.4 | 3.7 | engine/liveSpriteOrderHost.ts | battle |

Draft-executed vs battle-only (the probe loaded 705 src modules; the `index` chunk has 771 modules, 69 of them never loaded by the probe):

| class | modules | gz est KiB |
|---|---|---|
| calls a function in construct / draft | 48 | 184.7 (116.6 of it `battleScene.ts`, reached only through the affine helper) |
| first called in battle | 230 | 363.7 |
| loaded, no function ever called (module scope only) | 424 | 388.8 |
| not loaded by the probe | 69 | 9.8 |

So the draft runs code from 48 modules. Of their 184.7 KiB, 68.1 KiB is real (`core.ts`, the orchestrator, summary screens, the opponent / rental generation) once the
one false dependency is removed (below); the rest of the chunk is never executed during the draft. Most of the 424 modules with no function called are
`animation/*` leaf files (one per move animation: 348 modules, 299 KiB gz) that only the battle scene's tables import; they never run in a probe at all.

## Plan (and what was done: the cut is clean, so it is implemented)

The cut is a root cut: pick a few battle-only modules (ROOTS) and let everything only they reach move with them. Eager set = what `lib.ts` reaches without passing a root.
A naive "every battle-only module" cut is 345 import edges from 19 modules; three roots capture most of it:

| roots | moved (gz) | eager left (gz) | import edges eager -> root |
|---|---|---|---|
| engine/battleScene.ts | 135 KiB | | 7 (6 once the affine helper is moved) |
| + engine/liveMoveAnimation.ts, animation/sceneOnPresentation.ts | 485.9 KiB (407 modules) | 461.0 KiB (364 modules) | 14 (13 after the helper move; 11 importer files) |

### The false dependency

`summaryInfoPage.ts` (the draft's SUMMARY screen) imported `drawSpriteSheetAffineRotate` from `battleScene.ts`, the only draft-time use of the 117 KiB module.
`drawSpriteSheetAffineRotate`, `setPixel` and `blendComponentToward` moved verbatim to `src/engine/spriteAffine.ts`; `battleScene.ts` imports them and re-exports
`drawSpriteSheetAffineRotate` and `setPixel` (tests and probes import them from there). One src import edge changed. Differential: byte-identical.

### The mechanism (lib build only, `tools/build/battleCode.ts`)

The brief's criterion was "<= ~10 import edges changed": 1 src edge is edited. The other 13 are not edited in src: the lib-only plugin rewrites them at resolve time, so src, tests,
app and headless builds are untouched and the headless graph stays eager.

- `resolveId`: an import of a ROOT from one of the 11 listed importer files (`BATTLE_CODE_IMPORTERS`) resolves to a stub `\0pokebench-battle-stub:<root>.js`.
- The stub has the root's named exports (`getModuleInfo`-style `exports` via `this.load`) as live bindings: `export let a, b; export function __bind(ns) { a = ns.a; ... }`.
- `virtual:pokebench-battle-code` imports the three real roots and the three stubs and binds them at module evaluation. It is one more entry in the ldt1 deferred
  loaders (`deferredDataPlugin({ battleCode: true })`), so the existing store loads it in the same `Promise.all` as the JSON; `loaded` is true only after it has bound.
- The loop's hold is unchanged: `battleDataNeeded(state)` is true from the first battle-side stage field, `picturesReady()` is false until the store has loaded, no tick and no draw
  run meanwhile. A stub called before it is bound would throw (`undefined is not a function`); no draft code calls one (probe: zero functions of the three roots run in the draft).
- Rollup places the roots and everything only they reach in the dynamic chunk `chunks/_virtual_pokebench-battle-code-*.js` (408 modules, 494.6 KiB gz). Nothing is shared with
  the pre-ready chunks except through their own exports.

The 11 importers are (edges): `battleResolutionPresentation` (liveMoveAnimation), `battleResolutionPresentationRender` (liveMoveAnimation), `battleStartSounds` (battleScene),
`core` (battleScene x2, sceneOnPresentation), `factoryBattleStartIntro` (battleScene), `factoryRoundBattleOrchestrator` (liveMoveAnimation, battleScene), `liveMovePlayback`
(liveMoveAnimation), `liveSubstituteFade` (liveMoveAnimation), `liveSubstituteSwap` (liveMoveAnimation), `midBattleOpponentPartySummary` (battleScene), `stagedBattleTurn`
(battleScene). All paths under `src/engine/`. (13 edges are stubbed; `summaryInfoPage`, the 14th, now imports `spriteAffine` instead.)

### Risks checked

- Module-scope side effects: the roots' module scope now runs when the chunk loads, not at import. Their own imports are the same graph, so any registration they do still happens before
  the first battle tick. No eager module reads a root's export at module scope (a stub would be `undefined` there): the bundle imports and the draft plays (probe, `libBattleSmoke`, `play:random`).
- ENGINE_BUILD: unchanged, `eb-b323226389f8201f` before and after (measured from both builds; the hash covers the headless entry's output, which does not reach `summaryInfoPage` or `battleScene`).
- Headless / test graph: untouched (the plugin is `enabled` only in `vite.lib.config.ts`; `tests/audioHeadlessBoundary.test.ts` builds the lib without it and still resolves).
- Resume: `resumeSync` waits for the whole deferred set before its first replayed tick (ldt1); the battle code is in that set, so a resume mount works (`libBattleSmoke` resumes 1,726 frames, 1,500 of them battle).
- A new eager importer of a root would silently pull the root back into `index`. `tests/ldt1DeferredData.test.ts` fails then (roots in a pre-ready chunk; importer list pinned).
- Rollup keeps the entry's export signature, so the 947 KiB entry became `chunks/lib-*.js` (460.8 KiB) behind a 0.4 KiB `index.js` that re-exports it: one more serial request for the
  loader (included in the numbers below; the website's bundler folds it). `preserveEntrySignatures: "allow-extension"` would avoid the hop and would leak internal names into the package's exports; not done.

## Result

`node tools/perf/loadTime.mjs --dist D --label L --runs 3 --codec gzip --settle 20 --profiles 4g,slow4g` (medians of 3, CPU x4), both builds measured in one session:

| profile | | base 92c33d35a | esp1 |
|---|---|---|---|
| 4g | ready | 3218 ms | 2465 ms (-23%) |
| 4g | first frame | 3208 ms | 2461 ms |
| 4g | mount to ready | 498 ms | 492 ms |
| slow4g | ready | 8402 ms | 5904 ms (-30%) |
| slow4g | first frame | 8396 ms | 5902 ms |
| slow4g | mount to ready | 551 ms | 530 ms |
| both | bytes before ready (gzip) | 1320 KiB | 834 KiB |

Bytes before ready per chunk (KiB gzip): `index` 947.2 -> `lib` 461.0 + `index` 0.4; data-gen 223.9 -> 224.0; assets-gen 97.7 -> 97.9; animation-assets 34.4 same; picture files 9.3 + 3.6 + 1.8 same.
After `ready`: `deferred-data` 663.7 (done +1519 ms at 4g, was +1128), `battle-code` 494.8 (+1298 ms), audio-data 126.8, player 34.0. The draft now sits in front of ~1.16 MB instead of 0.66 MB
after ready; at 4g the chunks finish about 1.3-1.5 s after `ready`, a player who reaches the first battle (about 225 frames of draft in the probe, a few seconds when mashed) before the chunks have arrived waits in the hold, as ldt1 already does for the JSON.

Checks: `npm run compare:differential -- abs1-draft-mash-a-on abs1-tackle-mash-a-off abs1-tackle-mash-a-on --base 92c33d35a` PASS, 376 captures byte-identical; `tests/ldt1DeferredData.test.ts`
pins the new chunk (roots absent from every pre-ready chunk, present in one dynamic chunk that only the loaders import, importers pre-ready); `tools/perf/libBattleSmoke.mjs` on the final `dist-lib`:
resumed 1,735 frames, then 15 s at 8x to frame 8,976, 0 errors; `play:random -- --minutes 3 --scene both --lobby-new-challenge`: 0 pageerrors / 0 console errors / 0 overlays, 12 + 20 orchestrator battles, 0 divergences.

## What remains

Measured on the eager `lib` chunk (461.0 KiB; 68.1 KiB of it is draft-executing code): further battle-only roots, each with the importer edges it needs (gz saved if moved alone):
`factoryAiLiveDriver` 21.5 (1 edge), `factoryAiDecisionPolicy` 14.1 (1), `sendOutDispatcher` 12.0 (2), `factoryAiCheckViability` 10.7 (1), `speciesIdleAnim` 10.0 (1), `battleResolutionPresentation` 44.8 (12),
`battleScriptHitChainOpcode` 12.7 (69, not worth it). The single-edge ones overlap (the AI files are one subgraph); about 60 KiB for four importer files. The floor is the 68 KiB the draft runs plus the
shared base. `data-gen` / `assets-gen` (320 KiB of draft-time data) are the other half of what stays before `ready` (ldt1 note). The 12-importer allow-list means each further root is one line in `battleCode.ts`.

## esp2: the AI, the send-out dispatcher and the resolution presentation move too

Base: master c557beb17. Same mechanism as esp1 (`tools/build/battleCode.ts`); no `src/` file changed. The lib build only: three more roots, nine more stubbed importer files.

| group | commit | new root(s) | moves with it (private subgraph) | importer files (new) | gz est moved |
|---|---|---|---|---|---|
| AI | 962eb1e37 | `engine/factoryAiLiveDriver.ts` | `factoryAiDecisionPolicy`, `factoryAiCheckViability`, `factoryAiCheckBadMove`, `factoryAiTryToFaint` | none (`factoryRoundBattleOrchestrator` was already one) | 22.0 KiB |
| send-out | 181b498c3 | `animation/sendOutDispatcher.ts` | `speciesIdleAnim`, `rainDance`, `howl`, `growl`, `shakeMon2` | `switchInTail` (`battleResolutionPresentationRender` already) | 14.8 KiB |
| resolution | 6b0c161f2 | `engine/battleResolutionPresentation.ts` | `data/battleIntroStrings`, `seg127StatusSeGate` | `factoryBattleStartEntry`, `turn15FlyResolutionAdapter`, `turn16FirePunchResolutionAdapter`, `battleCommandPresentationRender`, `tickSounds`, `sceneOffPresentation`, `battleHitSounds`, `moveAnimSounds`, `heldItemFaintSeGate` (it left the importer list: it is a root now) | 43.3 KiB |

All three went through the stub plugin with a root line plus importer lines and nothing else. 14 modules, 80 KiB gz est, left the `lib` chunk (`chunkModules.mjs` before / after, `.integration/evidence/esp2/chunks-{base,after}.json`). The importer list is now 20 files, the root list 6. The stubs carry 164 named exports in all (the scan below).

### Module-scope reads (the `undefined`-captured-forever risk)

`node --experimental-strip-types tools/perf/stubModuleScopeReads.ts` (add `--quiet` for the summary line): for each importer it parses the file with the TypeScript compiler, takes every named non-type import of a root (default and namespace imports and `export *` would fail), and walks the AST for every
reference to the local name outside type positions, import / export specifiers and property names. A reference is "module scope" when no function-like ancestor (function, arrow, method, constructor, accessor, instance field initializer) lies between it and the file; class `extends` clauses, static fields and static blocks count as module scope.
Result: **20 importers, 164 stubbed names, 283 value references, 0 module-scope reads** (all references are inside functions). One live re-export exists, `export { ENTRY_SCRIPT_END_HELD_ROWS }` in `factoryBattleStartEntry`: a re-exported live binding is fine, and no eager file reads it (the only other src file naming it is the root itself). The scanner was checked against a deliberate violation (a `const x = [stubbedName]` appended to `core.ts` and `midBattleOpponentPartySummary.ts`: 2 violations reported, change reverted).
It sees direct reads only. A module-scope CALL of a local function that reads a stub would also throw at load, which `libFrameCheck` / `libBattleSmoke` (they load the built chunk and run it) would show as a load error: none.

### Draft probe

`node --experimental-strip-types tools/perf/deferredCodeProbe.mjs --seeds 1,2,3,4,5,6 --out .integration/evidence/esp2/probe-all.json`: 24 runs (scenes on / off x policies winning-swap / full x seeds 1-6; seed 1 of winning-swap plays 20,000 frames into its first battle). For every moved module and all six roots, functions called in `construct` and `draft`: **0**
(`battleScene` 0 / 0, `liveMoveAnimation` 0 / 0, `sceneOnPresentation` 0 / 0, `factoryAiLiveDriver` 0 / 0, `factoryAiDecisionPolicy` 0 / 0, `factoryAiCheckViability` 0 / 0, `sendOutDispatcher` 0 / 0, `speciesIdleAnim` 0 / 0, `battleResolutionPresentation` 0 / 0). Functions that run at import only (module scope of the moved module building its tables; in the lib this now happens when the chunk loads, off the pre-ready path):
`speciesIdleAnim` 239, `battleScene` 18, `battleResolutionPresentation` 11, `liveMoveAnimation` 9.
SUMMARY views: the "full" policy opens them in 4 of the 6 seeds in both scenes (seeds 2, 4, 5, 6: 47 / 63 / 64 / 33 functions of `summaryInfoPage` + `summaryFrontAnimation` called in the draft with the scene on, 29 / 46 / 45 / 28 off; seeds 1 and 3 never open one), so 8 of the 12 "full" drafts contain SUMMARY views. The probe now prints this per run (`SUMMARY-screen functions called in the draft`).

### Result

`loadTime.mjs --runs 3 --codec gzip --settle 20 --profiles 4g,slow4g` (medians of 3, CPU x4), both builds measured in one session (base = master c557beb17 built with `build:lib`, copy at `/tmp/esp2-dist-base`; evidence `loadTime-esp2-{base,after}.json`):

| profile | | before (c557beb17) | esp2 |
|---|---|---|---|
| 4g | ready | 2988 ms | 2576 ms (-14%) |
| 4g | first frame | 2967 ms | 2563 ms |
| 4g | mount to ready | 575 ms | 585 ms |
| slow4g | ready | 6032 ms | 5467 ms (-9%) |
| slow4g | first frame | 6015 ms | 5454 ms |
| slow4g | mount to ready | 584 ms | 577 ms |
| both | bytes before ready (gzip) | 835 KiB | 744 KiB |

Per chunk before ready (KiB gzip): `lib` 461.3 -> 369.3; data-gen 224.0 -> 225.0; assets-gen 97.9 -> 98.0; the rest unchanged. After `ready`: `battle-code` 497.8 -> 597.7 KiB (done +1348 -> +1673 ms at 4g), `deferred-data` 663.7 (done +1613 -> +1755 ms). The draft now sits in front of about 1.26 MB instead of 1.16 MB after `ready`; the hold behaves as in esp1.
(Against esp1's own table: 1320 KiB -> 834 KiB, ready 3218 -> 2465 ms at 4g was measured on a different day / load; compare within a table only.) ENGINE_BUILD is `eb-9cd0013572e62f6f` before and after (no `src/` file changed).

Checks (final tree; evidence `.integration/evidence/esp2/`): `npm run compare:differential -- abs1-draft-mash-a-on abs1-tackle-mash-a-off abs1-tackle-mash-a-on --base c557beb17` PASS, 376 captures byte-identical; `tests/ldt1DeferredData.test.ts` extended (the new roots are in the one battle-code chunk and in no pre-ready chunk because `BATTLE_CODE_ROOTS` is looped; `ESP2_MOVED_WITH_ROOTS` pins `factoryAiDecisionPolicy`, `factoryAiCheckViability` and `speciesIdleAnim` as moved with a root, and the 20 importers as pre-ready);
`libFrameCheck` on:3:8000, off:4:8000, on:5:15000, off:6:15000, on:9:40000, off:10:40000: 6 / 6 OK, 0 differing pixels, 0 errors; `libBattleSmoke` scene on (resumed 1,733 frames, 20 s at 8x to frame 11,367) and off (1,729 -> 11,325): onError 0, page problems 0; `npm run typecheck` clean; importer set of the changed `.ts` files (`tools/build/battleCode.ts`, `tools/perf/stubModuleScopeReads.ts`, `tests/ldt1DeferredData.test.ts`): 2 test files, PASS.

### What remains (eager `lib` chunk, 369 KiB gz est)

Top remaining modules (gz est): `battleScriptHitChainOpcode` 12.2 (69 importer edges, still not worth it), `core` 12.1 (draft), `battleResolutionPresentationRender` 11.3 (no function runs in the draft; 7 eager importers: `core`, `factoryBattleStartEntry`, `factoryRoundBattleOrchestrator`, `tickSounds`, `heldItemFaintSeGate`, `battleHitSounds`, `moveAnimSounds`, all already stubbed importers, so the next root is cheap; note `tickSounds` runs one function in the draft, an eager importer calling into a stub on a draft path must be checked first), `factoryRoundBattleOrchestrator` 10.2 (constructed with the session), `factoryBattleScriptFullTurnDecision` 7.7, `battleScriptRulesContext` 7.0, `backSendOutAnim` 6.6, `battleEndTurnOrchestration` 6.6, `battleScriptActionAdmission` 6.4. The floor is still the 68 KiB the draft runs plus the shared base; `data-gen` / `assets-gen` (323 KiB) are the other half of what stays before `ready`.

- `tools/perf/libLiveHold.mjs` (supervisor, 2026-12-13): the built library played live (not resumed) with the battle-code and deferred-data chunks withheld by the test server: the draft completes, the game holds at the end of the draft (frame frozen, no error), runs on after release, and the final frame equals a headless replay (0 px). First run on `60c7886ed`: on / off held at 542 / 538, 0 px.

## rsp10: the idle move-render warm-up is a root too

Base: master 756176c75 (`tools/build/battleCode.ts`, no other change to the mechanism). The root list is now 7: the six above plus `engine/moveRenderWarmUp.ts` (`src/lib.ts` calls it from the idle battle intro, once the battle data and the pictures are in). `lib.ts` is its only importer and is in `BATTLE_CODE_IMPORTERS` (21 files, `lib.ts` the one outside `src/engine/`). A plain static import from `lib.ts` pulled `battleScene` / `liveMoveAnimation` into the eager chunk (the first build timed out before `ready`); behind the stub the module and its private subgraph stay in the battle-code chunk. `tools/perf/stubModuleScopeReads.ts`: 21 importers, 165 stubbed names, 0 module-scope reads. `tests/ldt1DeferredData.test.ts` pins it (the roots are looped from `BATTLE_CODE_ROOTS`). Details: `docs/pft2-phone-frame-time.md` (rsp10).
