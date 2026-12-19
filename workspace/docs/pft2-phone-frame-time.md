# pft2: phone frame time of the built browser library

Measurement step, tools + docs only (no `src/` change). Tool: `tools/perf/frameTime.mjs` (pure helpers in `tools/perf/frameTimeStats.mjs`, pinned by `tests/frameTimeStats.test.ts`).

## Question

rsp1/rsp2/rsp3 cut renderer cost for specific moves. Does a player on a phone feel it? Metric: the cost of one game-frame callback of the built library (`session.tick` + `render` + `putImageData`) during real play, per frame, and the share of frames over the 16.7 ms display budget.

## Method

- Build: `npm run build:lib` in a `git archive` of each commit (`dist-lib`, readable output). The tool serves `dist-lib` from a local http server and minifies each file with esbuild, like the website's Vite build.
- Page: Playwright Chromium (headless 1248, aarch64), viewport 393x659 (phone profile), CDP `Emulation.setCPUThrottlingRate` x4 (x1 = unthrottled). One browser at a time, `nice -n 10`.
- Game: `mountFactoryGameInternal` from `dist-lib/index.js`. `requestAnimationFrame` is replaced by a MessageChannel pump with a synthetic 60 Hz clock, so each callback runs exactly one game frame back to back (no real-time pacing; cost per frame is measured, not waited out). Wrappers on `session.tick`, `CanvasRenderingContext2D.prototype.putImageData` and `Uint8ClampedArray.prototype.set` split a frame into tick / render+rest / blit; the total is the whole callback measured with `performance.now()`. Frames the library "holds" (assets not loaded) are excluded and counted separately.
- Inputs: the soak `RandomPlayer` ("winning-swap", `tools/soak/randomRoundSoakDriver.ts`) generates a run-length button trace per (scene, seed, frames) node-side; the page replays it keyed on `game.frame`, and the trace the page actually played is checked against the input (`traceOk`). Same traces for every build, so before/after play identical frames (all runs `trace ok`, 0 errors).
- Broad set: seeds 1,2,3,4,7,8 x 4500 frames = 27128 measured frames per run, Scene ON and OFF. Targeted set (ON only): seeds 42,23,19 x 6000 frames = 18085 frames; chosen because they reach ATTRACT (213), SANDSTORM (201), ROCK SLIDE (157), DIVE (291), which rsp1-rsp3 optimized and which random play seldom reaches.
- State label of a frame: from `state.factoryRoundBattleOrchestrator.battleResolutionPresentation` (`move:<id>` while a `move-animation` command runs, else `cmd:<type>`), otherwise `battle:intro`, `battle:command`, `room`, `prebattle`, `phase:*`, `draft/other`.
- Over budget: cost > 16.7 ms. Over-budget time = sum of (cost - 16.7) over those frames; the ranking is by that. Tables are medians across runs (3 runs for x4, 1 run for x1; head-t 2 runs).
- Builds: **before** = `0fdbb75d3` (before rsp1), **after** = master `5d411ee75` (rsp1+rsp2), **head** = `10363fc8d` (rsp3 on top, bonus, targeted set only).
- Host: aarch64 Neoverse-N1, 8 CPUs, Node 22.22.3. Absolute numbers depend on the host; x4 is an emulation of a low-end phone, not a phone. Run-to-run noise on shares is about +-0.3 points, on over-budget time about +-5 %.

## Headline

Share of frames over 16.7 ms, CPU x4, **Scene ON**:

| set | before 0fdbb75d3 | after 5d411ee75 (rsp1+rsp2) | head 10363fc8d (+rsp3) |
|---|---|---|---|
| broad (27128 frames) | 8.04 % (2182) | 7.94 % (2153) | not run |
| targeted (18085 frames) | 11.11 % (2009) | 11.12 % (2011) | 5.78 % (1046) |

Reading: on broad random play rsp1+rsp2 do not move the share (within noise); p99 116 -> 112 ms, over-budget time 107.5 -> 102.9 s. On the targeted set rsp1+rsp2 cut the p95 from 108.7 to 48.9 ms and the over-budget time from 135.6 to 76.4 s but the *count* of slow frames stays the same (those frames just got cheaper but are still > 16.7 ms at x4); rsp3 then halves the count (11.1 % -> 5.8 %). In both sets the biggest remaining cost is not a move: it is `battle:intro` (below).

## Summary tables

| scene | build | CPU | runs | frames | mean ms | p50 | p95 | p99 | max | over 16.7 | share | over-budget time |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ON | before | x4 | 3 | 27128 | 9.55 | 4.10 | 34.1 | 116.1 | 488 | 2182 | 8.04 % | 107.5 s |
| ON | after | x4 | 3 | 27128 | 9.21 | 4.10 | 34.5 | 112.2 | 492 | 2153 | 7.94 % | 102.9 s |
| OFF | before | x4 | 3 | 27128 | 7.28 | 3.20 | 25.5 | 114.9 | 517 | 1593 | 5.87 % | 82.8 s |
| OFF | after | x4 | 3 | 27128 | 7.39 | 3.20 | 25.6 | 119.2 | 503 | 1591 | 5.86 % | 85.6 s |
| ON | before | x1 | 1 | 27128 | 2.05 | 0.60 | 9.1 | 27.6 | 112 | 1082 | 3.99 % | 8.2 s |
| ON | after | x1 | 1 | 27128 | 2.07 | 0.60 | 8.4 | 27.9 | 105 | 1083 | 3.99 % | 9.0 s |
| OFF | before | x1 | 1 | 27128 | 1.55 | 0.50 | 6.1 | 27.2 | 104 | 698 | 2.57 % | 7.0 s |
| OFF | after | x1 | 1 | 27128 | 1.63 | 0.50 | 6.2 | 27.8 | 107 | 715 | 2.64 % | 8.0 s |
| ON, targeted | before-t | x4 | 3 | 18085 | 13.41 | 4.20 | 108.7 | 125.3 | 508 | 2009 | 11.11 % | 135.6 s |
| ON, targeted | after-t | x4 | 3 | 18085 | 10.15 | 4.30 | 48.9 | 116.8 | 519 | 2011 | 11.12 % | 76.4 s |
| ON, targeted | head-t | x4 | 2 | 18085 | 8.13 | 3.95 | 21.8 | 113.9 | 462 | 1046 | 5.78 % | 49.9 s |

Scene ON costs more than OFF mainly through the battle-scene move animations (below); the frame-cost distribution outside battles is the same. The x1 rows show the problem is a phone problem: unthrottled, p95 is 8-9 ms and 4 % of frames are over budget, 87 % of the over-budget time is `battle:intro` (697 of its 3418 frames), 11 % ROCK TOMB.

## Top 10 states by over-budget time (Scene ON, CPU x4, broad set)

Columns: frames in the state, frames over 16.7 ms, total over-budget time, share of all over-budget time, p95 / max cost, mean tick / render+rest / blit ms.

### after (5d411ee75)

| # | state | frames | over | over-budget time | share | p95 ms | max ms | tick / render+rest / blit |
|---|---|---|---|---|---|---|---|---|
| 1 | battle:intro | 3418 | 869 | 68.12 s | 66.2 % | 116.0 | 164 | 0.20 / 26.77 / 0.35 |
| 2 | move ROCK TOMB (317) | 372 | 372 | 22.23 s | 21.6 % | 88.9 | 118 | 0.94 / 75.43 / 0.41 |
| 3 | battle:command | 1917 | 400 | 4.50 s | 4.4 % | 30.8 | 87 | 0.29 / 7.91 / 0.32 |
| 4 | room | 2600 | 123 | 3.62 s | 3.5 % | 15.8 | 72 | 0.14 / 5.26 / 0.30 |
| 5 | cmd:message | 5293 | 27 | 1.49 s | 1.4 % | 6.0 | 492 | 0.73 / 2.69 / 0.30 |
| 6 | phase:forced-party-handoff | 88 | 24 | 0.64 s | 0.6 % | 56.8 | 65 | 0.50 / 13.91 / 0.34 |
| 7 | cmd:party-summary | 620 | 17 | 0.58 s | 0.6 % | 9.3 | 75 | 0.65 / 4.41 / 0.33 |
| 8 | move SILVER WIND (318) | 410 | 135 | 0.57 s | 0.6 % | 22.2 | 147 | 1.19 / 12.34 / 0.40 |
| 9 | move ICY WIND (196) | 299 | 6 | 0.22 s | 0.2 % | 13.8 | 211 | 1.17 / 9.20 / 0.37 |
| 10 | move DIG (91) | 279 | 48 | 0.19 s | 0.2 % | 21.0 | 27 | 0.97 / 10.87 / 0.36 |

### before (0fdbb75d3)

| # | state | frames | over | over-budget time | share | p95 ms | max ms | tick / render+rest / blit |
|---|---|---|---|---|---|---|---|---|
| 1 | battle:intro | 3418 | 871 | 70.38 s | 65.5 % | 119.1 | 179 | 0.20 / 27.36 / 0.35 |
| 2 | move ROCK TOMB (317) | 372 | 372 | 23.31 s | 21.7 % | 88.9 | 109 | 0.87 / 76.47 / 0.40 |
| 3 | battle:command | 1917 | 400 | 4.58 s | 4.3 % | 30.3 | 95 | 0.30 / 7.85 / 0.30 |
| 4 | room | 2600 | 123 | 3.71 s | 3.5 % | 16.0 | 73 | 0.14 / 5.24 / 0.29 |
| 5 | cmd:message | 5293 | 25 | 1.39 s | 1.3 % | 6.1 | 488 | 0.74 / 2.71 / 0.30 |
| 6 | phase:forced-party-handoff | 88 | 25 | 0.72 s | 0.7 % | 56.4 | 74 | 0.42 / 14.85 / 0.37 |
| 7 | cmd:party-summary | 620 | 18 | 0.64 s | 0.6 % | 9.6 | 82 | 0.68 / 4.70 / 0.34 |
| 8 | move SILVER WIND (318) | 410 | 137 | 0.51 s | 0.5 % | 21.2 | 162 | 1.04 / 12.21 / 0.39 |
| 9 | move ICY WIND (196) | 299 | 17 | 0.50 s | 0.5 % | 18.8 | 425 | 1.12 / 12.78 / 0.37 |
| 10 | move DIG (91) | 279 | 72 | 0.25 s | 0.2 % | 22.0 | 40 | 1.00 / 12.13 / 0.40 |

## Top states, Scene OFF, CPU x4, broad set (after)

| # | state | frames | over | over-budget time | share | p95 ms | max ms | tick / render+rest / blit |
|---|---|---|---|---|---|---|---|---|
| 1 | battle:intro | 3163 | 869 | 73.08 s | 85.4 % | 124.2 | 194 | 0.20 / 29.98 / 0.35 |
| 2 | battle:command | 2750 | 496 | 5.39 s | 6.3 % | 29.8 | 83 | 0.27 / 7.06 / 0.32 |
| 3 | room | 2600 | 122 | 3.77 s | 4.4 % | 16.1 | 68 | 0.15 / 5.29 / 0.30 |
| 4 | cmd:message | 6743 | 34 | 1.77 s | 2.1 % | 5.8 | 503 | 0.64 / 2.45 / 0.30 |
| 5 | phase:forced-party-handoff | 86 | 23 | 0.66 s | 0.8 % | 55.4 | 65 | 0.49 / 13.93 / 0.40 |
| 6 | cmd:party-summary | 1102 | 18 | 0.57 s | 0.7 % | 5.9 | 58 | 0.40 / 3.18 / 0.31 |
| 7 | cmd:move-animation | 2473 | 4 | 0.12 s | 0.1 % | 4.9 | 58 | 0.41 / 2.35 / 0.30 |
| 8 | prebattle | 1230 | 13 | 0.06 s | 0.1 % | 12.1 | 32 | 0.14 / 5.44 / 0.35 |
| 9 | draft/other | 1515 | 7 | 0.05 s | 0.1 % | 9.0 | 45 | 0.25 / 3.09 / 0.33 |
| 10 | cmd:switch-in | 533 | 1 | 0.01 s | 0.0 % | 7.0 | 28 | 0.40 / 3.56 / 0.34 |

Before (OFF) has the same ranking and the same shares within noise (battle:intro 84.7 %, battle:command 6.6 %, room 4.6 %).

## Targeted set (Scene ON, x4): where rsp1-rsp3 show up

before-t (0fdbb75d3):

| # | state | frames | over | over-budget time | share | p95 ms | max ms | tick / render+rest / blit |
|---|---|---|---|---|---|---|---|---|
| 1 | cmd:general-animation | 721 | 462 | 48.11 s | 35.5 % | 129.9 | 179 | 0.57 / 78.32 / 0.38 |
| 2 | battle:intro | 1796 | 439 | 35.32 s | 26.1 % | 114.6 | 173 | 0.24 / 26.93 / 0.36 |
| 3 | move ATTRACT (213) | 446 | 267 | 21.71 s | 16.0 % | 105.1 | 347 | 0.96 / 57.91 / 0.38 |
| 4 | move SANDSTORM (201) | 178 | 154 | 16.03 s | 11.8 % | 143.6 | 167 | 0.85 / 104.98 / 0.38 |
| 5 | move ROCK SLIDE (157) | 150 | 150 | 9.13 s | 6.7 % | 85.6 | 169 | 1.00 / 76.45 / 0.41 |
| 6 | battle:command | 1049 | 285 | 3.44 s | 2.5 % | 31.1 | 107 | 0.38 / 9.99 / 0.32 |

after-t (5d411ee75):

| # | state | frames | over | over-budget time | share | p95 ms | max ms | tick / render+rest / blit |
|---|---|---|---|---|---|---|---|---|
| 1 | battle:intro | 1796 | 443 | 36.92 s | 48.3 % | 122.8 | 185 | 0.26 / 27.11 / 0.37 |
| 2 | cmd:general-animation | 721 | 462 | 15.10 s | 19.8 % | 53.2 | 78 | 0.59 / 32.12 / 0.38 |
| 3 | move ROCK SLIDE (157) | 150 | 150 | 9.26 s | 12.1 % | 84.6 | 164 | 0.99 / 80.14 / 0.39 |
| 4 | move SANDSTORM (201) | 178 | 154 | 5.18 s | 6.8 % | 60.2 | 71 | 0.91 / 42.60 / 0.41 |
| 5 | move ATTRACT (213) | 446 | 267 | 3.42 s | 4.5 % | 33.8 | 87 | 1.08 / 18.33 / 0.37 |
| 6 | battle:command | 1049 | 280 | 3.38 s | 4.4 % | 30.8 | 90 | 0.36 / 9.97 / 0.33 |

head-t (10363fc8d, rsp3):

| # | state | frames | over | over-budget time | share | p95 ms | max ms | tick / render+rest / blit |
|---|---|---|---|---|---|---|---|---|
| 1 | battle:intro | 1796 | 437 | 35.31 s | 70.8 % | 115.4 | 154 | 0.23 / 26.70 / 0.34 |
| 2 | move ROCK SLIDE (157) | 150 | 150 | 8.82 s | 17.7 % | 82.3 | 161 | 0.97 / 74.14 / 0.38 |
| 3 | battle:command | 1049 | 284.5 | 3.46 s | 6.9 % | 31.2 | 92 | 0.35 / 9.97 / 0.33 |
| 4 | cmd:message | 5089 | 19 | 1.23 s | 2.5 % | 5.2 | 462 | 0.71 / 2.78 / 0.32 |
| 5 | move DIVE (291) | 680 | 112.5 | 0.54 s | 1.1 % | 19.7 | 95 | 0.96 / 9.42 / 0.35 |
| 6 | move ICY WIND (196) | 299 | 8.5 | 0.15 s | 0.3 % | 13.8 | 133 | 1.28 / 9.52 / 0.39 |

(`cmd:general-animation` is the general-animation command state, not a move id; it is where the Sandstorm / Attract work outside the `move:` label shows up (not split further here). It is absent from head-t's list.) rsp1+rsp2 cut Attract 21.7 -> 3.4 s and Sandstorm 16.0 -> 5.2 s of over-budget time (render+rest 58 -> 18 ms and 105 -> 43 ms per frame at x4); the frame *count* over budget stays because the frames are still 20-60 ms at x4. rsp3 removes them from the list. Almost all cost is in "render+rest"; tick is about 1 ms and blit about 0.4 ms in every state, so tick and `putImageData` are not targets.

## Ranked remaining targets (next optimization candidates)

Ranked by over-budget time, Scene ON, CPU x4, build 5d411ee75 (broad set), with the head-t result where it applies.

1. **`battle:intro`** (battle start: pre-send-out, slide scene, player/opponent release). 66 % of all over-budget time ON, 85 % OFF, ~560 frames per battle, 869 of 3418 frames over budget, render+rest mean 26.8 ms at x4 (6.7 ms unthrottled). Scene-independent, so it is the single biggest item for every phone player, and rsp1-rsp3 do not touch it. Not JIT warm-up (same cost across seeds and later battles). A node cpu profile of the intro frames points at `renderGeneratedBattleStartPreSendOut` (`src/engine/battleScene.ts` ~5331), `drawSlideScene` (~13940), `renderGeneratedBattleStartPlayerRelease` (~6186), `drawGeneratedOpponentRelease` (~5765) and `sendOutDispatcher.lastWritten`. Lines are from this commit; re-grep before use.
2. **move ROCK TOMB (317)**, Scene ON only: 22.2 s (21.6 %), 372/372 frames over budget, render+rest 75 ms mean at x4 (p95 89 ms). The only broad-set move that is over budget on every frame. Not yet optimized by rsp1-rsp3.
3. **move ROCK SLIDE (157)** (targeted set): 150/150 frames over budget, 74-80 ms render+rest mean at x4 in all three builds, 8.8-9.3 s. Unchanged by rsp1-rsp3, so it is the biggest move target after ROCK TOMB. Same family as ROCK TOMB: probably a shared falling-rock sprite path.
4. **`battle:command`** (command menu): 4.5 s, 400 of 1917 frames over, p95 31 ms, render+rest ~8 ms mean at x4 (OFF has the same). A steady-state cost on a frame that is shown for a long time, so likely a cheap win for the share metric (it needs to drop below ~17 ms at x4, about 2x).
5. **`room`**: 3.6 s, 123 of 2600 frames over (p95 15.8 ms): spikes on entry rather than steady cost.
6. **`cmd:message`**: 1.5 s total, but 27 rare outliers up to ~500 ms at x4 (also 460-519 ms in all builds). Probably one-time work (asset decode/first draw); worth a look as a hitch, not as a share.
7. **`phase:forced-party-handoff`**: 0.64 s, 24 of 88 frames over, render+rest 14 ms mean at x4.
8. **`cmd:party-summary`**: 0.58 s, 17 of 620 over.
9. **move SILVER WIND (318)**: 0.57 s, 135 of 410 over, 12 ms render+rest mean; max 147 ms.
10. **move ICY WIND (196)** (0.22 s after, 0.15 s head; max 133-211 ms: one hitch) and **move DIG (91)** (0.19 s, 48 of 279 over). Also **move DIVE (291)** 0.54 s in head-t (112 of 680 over, 9.4 ms mean).

Order of leverage for "share of frames over 16.7 ms at x4, Scene ON": battle:intro (437-869 frames, depends on set) >> ROCK TOMB / ROCK SLIDE (372 / 150 frames) > battle:command (400). The move-specific work (rsp1-rsp3) is already worth less than the intro: even a perfect fix of every move leaves about 7 % of broad-set frames over budget.

## Caveats

- Random play is not human play: it reaches a different mix of moves and spends more time in `battle:intro` than a player who skips ahead would. Shares depend on the input set; compare builds on the same traces, not across sets.
- The synthetic clock removes real-time pacing. A real browser drops a frame when a callback overruns, then catches up with several ticks in one callback (the library's accumulator); this tool measures cost per game frame, which is the quantity that decides it.
- CDP x4 throttling scales JS main-thread CPU only; it does not model a phone GPU, memory or thermal throttling.
- Broad-set before/after differences below ~0.3 points of share or ~5 % of over-budget time are noise (3 runs). x1 rows are single runs.
- head-t is a bonus (2 runs, targeted set only; no broad-set head run).
- Not whole-playable arbitrary-history exactness: this is a cost measurement over replayed traces, not a behaviour check.

## Reproduce

```
# build each commit's lib (build:lib only), then:
nice -n 10 node --experimental-strip-types tools/perf/frameTime.mjs \
  --dist /path/to/dist-lib --label after --scene on,off \
  --seeds 1,2,3,4,7,8 --frames 4500 --runs 3 --cpu 4
nice -n 10 node --experimental-strip-types tools/perf/frameTime.mjs \
  --dist /path/to/dist-lib --label after-t --scene on \
  --seeds 42,23,19 --frames 6000 --runs 3 --cpu 4
node --experimental-strip-types tools/perf/frameTime.mjs --report .integration/evidence/pft2/runs/after-on-cpu4-run*.json
bash tools/test/vt.sh tests/frameTimeStats.test.ts
```

Raw run JSON (per-frame cost/tick/render/blit and state label) is under `.integration/evidence/pft2/runs/` (not committed; traces in `.../traces/`). Use `--out` / `--trace-dir` to move them.

## rsp4: battle intro and the rock moves (presentation-neutral)

Commits: `36f255006` (intro slide scene), `25263a561` (`drawStaticBgShiftedY`), `5d305b863` (type declaration so typecheck is green again; pft2's test had left TS7016). Only `src/engine/battleScene.ts` changed in `src/`.

**Cause.** In the built lib every top-level property read of a JSON asset (`battleBg.static`, `battleBg.palette`, `battleBg.entrySlide`) goes through the `deferredJson` Proxy. The intro slide scene and `drawStaticBgShiftedY` re-read those per pixel, so the same code that costs ~1.5 ms/frame in node cost ~28 ms/frame at x4 in the browser.

**Change (same pattern as rsp3).**
- Intro slide scene: BG3 goes through the existing `drawStaticBgShiftedXRows`; BG1 blend is a new `drawSlideBg1Blend` that hoists the tilemap, tiles and palettes and walks 8-pixel runs on integer shifts, with the old per-pixel formulas as the fallback for non-integer shifts. `entrySlidePixel` is gone (unused).
- `drawStaticBgShiftedY`: integer shifts use a packed `Uint32Array` word path (little-endian, aligned, full-size fb only); everything else runs the old loop.

**Rock Tomb / Rock Slide.** Their cost was in the same Proxy-per-pixel background shift, and dropped with the `drawStaticBgShiftedY` change (commit `25263a561`; I did not separately attribute it per commit). Rock Tomb had already fallen from ~75 ms (pft2) to ~11.7 ms render at x4 on the launch HEAD (rsp3), and is now 3.7 ms; Rock Slide went 78.6 -> 4.9 ms.

### Proof

| Check | Result |
|---|---|
| Whole-run frame hashes, 12 runs x 4500 frames (scene on/off, 6 seeds), first fix | identical |
| `drawStaticBgShiftedY` equivalence harness (old vs new, incl. fade, palette override, non-integer and negative shifts) | 3,304 cases, 0 mismatches |
| `compare:differential`, `--base 5fa62022a`, 5 traces (sendout, s6-acceptance, sta6m-intro-both-off, sta6m-intro-both-on, battle2-turn1-rockslide) | PASS, 2,677 captures byte-identical |
| rsp1 dump harness, 277 moves, 4 parts | byte-identical to `rsp1/after0..3.json` |
| `npm run typecheck` | green |
| importer set of `src/engine/battleScene.ts` | 796 files / 32 batches, 0 failed |
| `npm run test:gate` | 361 files, 2,851 tests, all pass |

### Frame time (built lib, phone viewport, CPU x4, same traces)

Before = launch HEAD `5fa62022a`; after = `25263a561`. Broad set: seeds 1,2,3,4,7,8 x 4500 frames, 27,128 frames per run, median over 2 runs per side (the brief asked for 3; the 150-minute cap allowed 2).

| Scene | Build | mean ms/frame | p95 | p99 | frames over 16.7 ms | over-budget time |
|---|---|---|---|---|---|---|
| ON | before | 8.59 | 25.55 | 119.2 | 1816 (6.70 %) | 88,954 ms |
| ON | after | 5.11 | 11.65 | 30.6 | 855 (3.15 %) | 12,501 ms |
| OFF | before | 7.07 | 25.55 | 112.7 | 1582 (5.83 %) | 81,771 ms |
| OFF | after | 4.15 | 8.70 | 30.6 | 713 (2.63 %) | 12,485 ms |

Per state (ms/frame is render+rest+tick+blit, render alone in parentheses):

| State | Scene | before | after | frames over 16.7 ms before -> after |
|---|---|---|---|---|
| battle:intro | ON | 30.04 (29.46) | 4.24 (3.72) | 878 -> 8 |
| battle:intro | OFF | 29.02 (28.49) | 3.87 (3.36) | 866 -> 5 |
| move ROCK TOMB (317), seed 2 ON | ON | 13.03 (11.66) | 4.78 (3.73) | 34 -> 1 |
| move ROCK SLIDE (157), seeds 23,19,42 x 6000, 1 run | ON | 79.88 (78.57) | 6.13 (4.86) | 150 -> 2 |
| battle:command | ON | 8.74 | 8.61 | 404 -> 402 |
| battle:command | OFF | 7.55 | 7.68 | 501 -> 498 |

What is left over 16.7 ms is no longer the intro: the remaining over-budget time after the change is `battle:command` (~4.7 s of 12.5 s ON), `room` (~3.8 s), `cmd:message` (a single ~490 ms outlier plus a long tail), `phase:forced-party-handoff`, `cmd:party-summary`, and the wind/dig moves (SILVER WIND 318, ICY WIND 196, DIG 91, 12-14 ms/frame, unchanged). `battle:command` at ~8 ms/frame is the next target. The remaining ranking in "Ranked remaining targets" above still applies with battle:intro, ROCK TOMB and ROCK SLIDE removed.

### Not done

- `battle:command`, `room` and the wind moves were not touched (out of scope for rsp4; none was changed, so nothing is claimed for them).
- The BG0 window-frame pass of the slide scene was left as is: it was not part of the profile and I did not want to risk it without a proof for it.
- Browser render numbers are x4 with 2 runs per side (Rock Slide: 1 run per side, targeted set); the Rock Slide before/after gap (about 16x) is far outside noise.

Raw runs: `.integration/evidence/rsp4/ft/` (not committed).

## rsp5: battle:command, room, SILVER WIND, DIG, SCARY FACE (presentation-neutral)

Before = `dd2b5db87`; after = `ad9720735`. Broad set: seeds 1,2,3,4,7,8 x 4500 frames (27,128 frames per run), Scene ON and OFF, x4, **1 run per side** back to back (`nice -n 10`; the 3-run matrix did not fit the 160 min cap, and the machine was loaded, so treat deltas under ~10 % as noise). Built with `build:lib` from `git archive` of each commit.

| Scene | Build | mean ms/frame | p95 | p99 | frames over 16.7 ms | over-budget time |
|---|---|---|---|---|---|---|
| ON | before | 5.26 | 11.90 | 30.9 | 871 (3.21 %) | 12,753 ms |
| ON | after | 4.50 | 9.40 | 12.6 | 106 (0.39 %) | 2,599 ms |
| OFF | before | 4.34 | 9.20 | 31.0 | 726 (2.68 %) | 12,841 ms |
| OFF | after | 3.81 | 7.50 | 11.2 | 101 (0.37 %) | 2,568 ms |

Per state (frames over 16.7 ms before -> after; render+rest mean ms in parentheses):

| State | Scene | frames | over before -> after | over-budget ms before -> after | render mean ms |
|---|---|---|---|---|---|
| battle:command | ON | 1917 | 400 -> 5 | 4,842 -> 147 | 8.06 -> 3.47 |
| battle:command | OFF | 2750 | 499 -> 17 | 5,847 -> 191 | 7.18 -> 3.43 |
| room | ON | 2600 | 111 -> 8 | 3,774 -> 62 | 5.26 -> 3.14 |
| room | OFF | 2600 | 117 -> 8 | 3,772 -> 64 | 5.35 -> 3.22 |
| move SILVER WIND (318) | ON | 410 | 145 -> 9 | 529 -> 166 | 12.68 -> 8.59 |
| move DIG (91) | ON | 279 | 47 -> 0 (left the top 10) | 260 -> - | 11.43 -> below top 10 |
| cmd:party-summary | OFF | 1102 | 18 -> 2 | 617 -> 24 | 3.33 -> 2.74 |
| battle:intro | ON | 3418 | n/a (below top 10) -> 8 | - -> 55 | - -> 3.86 |
| battle:intro | OFF | 3163 | 5 -> 6 | 24 -> 53 | 3.38 -> 3.56 |

battle:intro ms per frame did not move measurably (OFF 3.38 -> 3.56 render, 0.18/0.20 tick; within run noise on a loaded machine). The only intro-side change is the logo wiggle and centre-logo asset reads (hoisted out of the per-pixel loops); it only helps the wiggle transitions, which the broad seeds rarely reach. SCARY FACE (184) was fixed last and is not in these runs (a pre-fix targeted profile had 57 of 217 frames over budget).

### What changed (one commit per group; everything byte-neutral)

- `battlePartySelect.ts` (1d2c38bcd, 2c9d3cd6b): static background layer and per-(cursor, fainted) box layers cached; a draw is one `fb.set`. Old-vs-new equivalence over 24,576 cases identical.
- `battleTransitionLogoWiggle.ts`, `battleTransition.ts` (ea492d574): lazy-asset Proxy reads hoisted out of per-pixel loops. 802 + 5,052 eq cases identical.
- `battleRoomRender.ts`, `prebattleRoomRender.ts` (d5760baf0): room tileset tables read once per draw, faded palettes computed once per palette per draw. 3,498 + 8,067 eq cases identical.
- `silverWind.ts` (3a4c9b8ef), `dig.ts` (8afe1edf5): sprite painter order built incrementally and kept per input (it was replayed from age 0 up to three times per frame). 3,420 eq cases (534 error cases, same error strings) and DIG reducer digests for 526 rows x2 identical.
- `battleScene.ts` (ad9720735): SCARY FACE background tile/palette/map tables read once per draw.

### Proofs

- compare:differential `--base dd2b5db87`, 7 traces, 3,800 captures byte-identical: `sendout` (256), `s6-acceptance` (228), `sta6m-intro-both-off` (1001), `sta6m-intro-both-on` (1001), `battle2-turn1-rockslide` (191), `lead3-rocktomb-on` (1023), `factory-brain-silver-walkup-speech-flicker-off` (100, the logo-wiggle transition).
- rsp1 dump harness (hashes + reads) identical to `after*.json` for moves 91, 196, 291, 318 and 184.
- `npm run typecheck`: exit 0. Importers of every changed src file: 1110 files, 45 batches, 0 failed. `npm run test:gate`: 361 files, 2851 tests passed.

### Left out, and why

- `cmd:message` hitches (up to ~500-580 ms, 26-39 frames over): first-use lazy battle-code load plus the per-turn battle-resolution simulation tick (40-90 ms); that is simulation, not presentation, and not provably identical to change here.
- ICY WIND (196): the remaining ~10 ms render is the shared `compositeGbaObjScanlines`/`pixelAt` compositor used by every move; changing it would need a proof across all of them.
- DIVE (291): already has an order-track cache; no profile win found.

Raw runs: `.integration/evidence/rsp5/` (not committed).

## rsp6: the shared OBJ compositor and the frame darken (presentation-neutral)

Base = `f9d2644a3` (master `d198ca3ba` + carry/rsp5 + carry/sbs4); commits `619832a6a`, `6b36baa2c`, `9cb0ffaf7` on the post-freeze carry line. No frame-time (browser x4) run was made this session: the numbers below are node render times of the rsp1 dump harness (`dump.ts --only MOVE`: every age, both attackers, every field variant, framebuffer hashes, one process, nothing else running), base and tree back to back, two rounds.

**Cause.** rsp5 named it: the live move view of every Scene ON move that has OBJ staging goes through `compositeGbaObjScanlines`. For each of 160 scanlines it probed every evaluated raster at every one of the 240 pixels through a `pixelAt` call, then allocated a dense 38,400-entry `(T | null)[]` (`new Array(n).fill(null)`, ~0.3-0.5 ms and a large-object GC load per call, a 300 KB array), which the five callers then scanned pixel by pixel. Cycle-only rasters (the ones that only consume the scanline budget) each allocated their own all-`null` body as well. FLATTER and ENCORE then ran `mgbaDarkenColor` (an array-literal `for...of` per call) on every pixel of the frame.

**Change (one commit per group).**
- `619832a6a` `gbaObjCompositor.ts`: new `compositeGbaObjScanlinesSparse` walks each raster over its clipped x span per scanline (same comparisons per pixel, in the same evaluated order, per-x state in typed rows) and returns only the winning normal texels (`offsets` ascending, `pixels`) plus the unchanged `objWindowMask` / `evaluatedOamByScanline`. `compositeGbaObjScanlines` keeps its signature and result: it builds the dense array from the sparse one (used by `nativeAnimationRenderer.ts` and `tests/animation/gbaObjCompositor.test.ts`). The 5 `battleScene.ts` paint loops (BLIZZARD, ICY WIND, FLATTER, SING, ENCORE) walk the winners instead of 38,400 pixels. Five cycle-only raster sites use `sharedTransparentRasterPixels(length)`: one read-only null array per length (the compositor only reads `pixels`; nothing writes a raster's `pixels`).
- `9cb0ffaf7` (found by the randomized harness, see below): rasters whose origin is not an integer keep the old exact `pixelAt` path. A fractional row can still land on a whole index (`y = 2.5`, even width), so "draws nothing" was wrong for them; no real caller passes one, but the proof does not rely on that.
- `6b36baa2c` `darkenFrameOutsideWindows` (FLATTER's brightness loop, ENCORE's BLDY loop): three 256-entry channel tables built by calling `mgbaDarkenColor` itself (`mgbaDarkenColor(v)`, `(v << 8) >>> 8`, `(v << 16) >>> 16`; the three channels are independent in that function), applied over the unmasked rows (all 160, or 120 under WIN1) and pixels. `mgbaDarkenColor` itself is untouched.

### Proof

| Check | Result |
|---|---|
| rsp1 dump harness, 277 moves x 4 parts (hashes after every rendered age, every field variant, `liveField=false`, both hidden-side variants, asset reads), base `f9d2644a3` into `.integration/evidence/rsp6/before0..3.json`, tree into `after0..3.json` | `cmp`: byte-identical, 4 of 4 (run on the final tree; the base files are also identical to `rsp1/after0..3.json`) |
| old-vs-new compositor (`eq_comp.ts`: the old function from the base next to the new one, random rasters: normal and OBJ-window mode, priorities, holes and `undefined` texels, shared texel objects, budgets 1..3000, frame sizes, origins incl. negative, 1e9, NaN, Infinity, fractional) | 10,600 cases, 0 mismatches (`normalPixels`, `objWindowMask`, `evaluatedOamByScanline`, and the sparse winners against the dense result); the first run caught the fractional-origin case above (24 of 600) |
| old per-pixel darken loop vs `darkenFrameOutsideWindows` (bldy 0..16, negative, >16, fractional, NaN, +-Infinity, 1e9; WIN1 on/off; mask on/off; random frames) | 336 cases, 0 mismatches |
| `compare:differential --base f9d2644a3`: `presentation-rng-playable-live-bodies-seeded-on`, `lse1-blizzard-player-on`, `hpd8-surf-on`, `lead3-firepunch-on` | PASS, 3,016 captures byte-identical |
| `npm run typecheck` (timeout 900) | exit 0 |
| `npm run test:gate` | 361 files, 2,851 tests passed |
| importer set of `src/animation/gbaObjCompositor.ts` + `src/engine/battleScene.ts` (`--budget 400` loop) | **incomplete**: 25 of 34 batches (625 of ~850 files) PASS, 0 failed, when the 85-minute cap ended; batches 25-33 not run (resume with the same command; `--out .integration/evidence/rsp6/importers` holds the finished batches). Batches took 50-450 s each (the gate ran beside the first runs) |

### Render time (node, one process, per-move dump harness, base vs tree back to back)

| Move | base (round 1 / 2) | after (round 1 / 2) | ratio |
|---|---|---|---|
| ICY WIND (196) | 8.96 / 8.77 s | 3.69 / 3.79 s | 2.4x |
| ENCORE (227) | 11.35 / 11.55 s | 5.65 / 5.29 s | 2.1x |
| FLATTER (260) | 22.65 / 22.36 s | 8.68 / 8.68 s | 2.6x |

Each figure is the whole dump of the move (4 renders per age, hashing included; the md5 of the frames is ~10-30 % of it and unchanged), so the render-only gain is larger. ICY WIND's `compositeGbaObjScanlines` self time went 3.8 s -> 0.7 s of its profile. Not measured in the browser (no frame-time run); the x4 browser factor from rsp4/rsp5 (Proxy reads) does not apply here: these are plain-array loops, so expect roughly the node ratio.

### Left out, and why

- Moves that stay slow in the dump are not compositor-bound: SEISMIC TOSS (69) `drawScrolledTileBg` and MAGNITUDE (222) `drawStaticBgShiftedXRows` (already word-packed by rsp3; the remaining cost is the pixel loop itself), MACH PUNCH (183) and SIGNAL BEAM (324) `painterOrderAtAge` (timeline replays, the rsp5 SILVER WIND / DIG pattern), PURSUIT (228) `tileBgCache` `compileRgba` / `blitIndexed` (a new palette every fade frame), RAPID SPIN (229) `rapidSpin.ts` `apply`.
- `affineDoubleSpriteMaskRaster` (FLATTER / ENCORE spotlight, ~7 % of FLATTER): per-pixel float matrix math; an exact rewrite needs its own equivalence run.
- The other ~50 `mgbaDarkenColor` loops in `battleScene.ts` (per-colour palette fades, not whole-frame loops) were not touched.
- `mgbaDarkenColor` itself could drop its array literal; measured 0.75 -> 0.57 ms per frame in isolation, not worth a shared-function change.

Raw runs, harness copies (`dump.ts`, `reads.ts`, `eq_comp.ts`): `.integration/evidence/rsp6/` (not committed).

## rsp7: the `cmd:message` hitch (base `bdbce105f`, phone x4)

The brief: the biggest single frame of a run is a `cmd:message` frame (up to ~500-580 ms at x4). Presentation- and outcome-neutral reduction only.

### What the hitch is

`frameTime.mjs --profile FILE --readable` (new in rsp7: a CDP CPU profile of the whole run, unminified) on the base lib, plus a node profile of the per-turn resolution:

- It is not the battle chunk. The battle-code chunk and the deferred data start loading at `ready` (ldt1/ldt3/esp1), draft time; by the first battle message they are in, and the loop's hold (MonPicPending / AnimAssetPending) is not what the frame spends. Nothing to prefetch earlier.
- The 480-540 ms frame is the first turn resolution's TICK (`tickEngineState` -> `advanceFactoryRoundBattleCommand` -> `submitBattleDecision` -> `reduceFactoryFullTurnDecision`), the first call that needs the battle-script program. In it, at x4: `compileProgram()` of the ~5 MB catalogs (`lazyBattleScriptProgram` Proxy, ~115-135 ms), the handler table (`createBattleScriptStatusRulesHandlers`, ~200 ms inclusive: ~100 handler factories, each validating the whole program), then cold V8 compile of the resolution and projection code (`projectBattleResolutionCommands` is one 1,400-line function).
- The 35-170 ms ticks after it are one turn resolution each, cold for a move whose code path was not run yet.
- A warm per-turn resolution is 7-9 ms native (~28 ms at x4), spread flat; the one identifiable item was the handler table, rebuilt on EVERY decision (3 sites), ~16 % of the resolution.

### Fixes (two commits, no event / command / RNG change)

1. `acb790d30` `fullTurnStatusRulesHandlers()`: the full-turn handler table is built once and reused. The ports read only the context passed to each call, the factories keep no state, and the frozen program is the same object, so the table is a pure value. A throwing build caches nothing.
2. `0685c3f51` `FULL_TURN_WARM_UP_STEPS` + `warmBattleResolution` in `src/lib.ts`: once `deferred.whenLoaded()` resolves (after `ready`, while the draft is on screen) the program compile and the handler table are built, one step per `setTimeout(0)` task, errors swallowed (the decision that needs it builds it itself). No-op where `deferred` is undefined (dev, vitest, headless). Both steps only fill pure caches. The chunk graph is unchanged (the module was already in the `lib` chunk; battle-code chunk is the same size; `tests/ldt1DeferredData.test.ts` passes).

`e7daae2ff` adds the `--profile` / `--readable` flags to `tools/perf/frameTime.mjs` (tooling only).

### Frame time (built lib, seeds 1,2,3,4,7,8, 4500 frames, x4, 2 runs each, before = base `bdbce105f`, after = `0685c3f51`, back to back; median over runs)

| Scene | | frames | p50 | p95 | p99 | max | over 16.7 ms | over-budget total |
|---|---|---|---|---|---|---|---|---|
| ON | before | 27128 | 3.90 | 9.25 | 12.95 | 510.9 | 104 | 2689 ms |
| ON | after | 27128 | 3.90 | 9.30 | 13.20 | 323.4 | 114 | 2415 ms |
| OFF | before | 27128 | 3.20 | 7.45 | 11.55 | 488.7 | 106.5 | 2342 ms |
| OFF | after | 27128 | 3.05 | 7.30 | 11.10 | 340.2 | 91 | 1823 ms |

`cmd:message` (the state of the hitch):

| Scene | | frames | over 16.7 | over-ms | p95 | max | mean tick / render+rest / blit |
|---|---|---|---|---|---|---|---|
| ON | before | 5293 | 25.5 | 1460 | 5.8 | 510.9 | 0.73 / 2.72 / 0.32 |
| ON | after | 5293 | 28 | 1186 | 6.1 | 323.4 | 0.65 / 2.66 / 0.31 |
| OFF | before | 6743 | 38.5 | 1652 | 5.8 | 488.7 | 0.62 / 2.44 / 0.31 |
| OFF | after | 6743 | 35.5 | 1261 | 5.6 | 340.2 | 0.54 / 2.33 / 0.30 |

The worst frame falls by ~190 / ~150 ms (ON / OFF); `cmd:message` over-budget time by 19 % / 24 %. The other states (`move:*`, `battle:command`, `draft/other`) are within the run-to-run noise (single moves swing +-30 ms between runs; the ON `over` counts of 104 vs 114 are that noise: the two before runs were 105 / 103, the two after runs 119 / 109, with the same p50 / p95). The run-to-run max of the worst frame was 484 / 538 ms before and 294 / 353 ms after (ON), 483 / 494 and 308 / 372 (OFF).

### Proof

| Check | Result |
|---|---|
| census seeds 0..199, scene ON and OFF, vs the supervisor base `.integration/validation/sv-20261216/census-m0/{on,off}-bdbce105f` (`rst197CensusDelta.py --digest --sound`) | ON: flat events 200/200, segmentation 200/200, type-sequence changes 0, 63,877 commands identical, sound digest changed 0, byte-identical shards 2/2. OFF: the same, 62,478 commands |
| `compare:differential --base bdbce105f`: `sendout`, `s6-acceptance`, `sta6m-intro-both-on`, `battle2-turn1-rockslide`, `presentation-rng-playable-live-bodies-seeded-on` | PASS, 1,866 captures byte-identical across 5 traces |
| built lib (`libBattleSmoke` ON/OFF, `libFrameCheck` on:3:8000, off:4:8000, on:1:3000) | smoke: 0 errors, canvas lit; frame check: 0 differing pixels, 0 errors (this covers the `lib.ts` hook, which census / differential do not run) |
| `tests/ldt1DeferredData.test.ts` | 8/8 |
| `npm run typecheck` (timeout 900) | exit 0 |
| `npm run test:gate` | 361 files, 2,851 tests passed |
| importer set of `factoryBattleScriptFullTurnDecision.ts` + `lib.ts` | PASS: 600 files in 24 batches, 0 failed (`--budget 400` loop) |
| rsp1 dump harness | not needed: no move rendering touched |

### Left out, and why

- First-use cold execution (V8 lazy compile and first JIT of the resolution and projection code, ~35-60 % of what is left of the first tick): not warmable without running a scratch battle session in the idle, which would touch live RNG / engine state paths; judged not provable neutral inside this step.
- `projectBattleResolutionCommands` (`battleResolutionPresentation.ts`): the biggest cold function, but another step's file (tbd8).
- `cloneFrozenJson` / `rulesAt` (`battleDecisionBoundary.ts`, ~7 % of a warm resolution) and the per-call template-string paths in `createBattleScriptRulesContext` `requireUnsigned` (~12 % inclusive): no cheap exact fix (the strings are the error text), and the kernel files are rhd3's.
- Prefetching the battle chunk earlier: already at `ready`.

Raw runs, profiles and helper scripts: `.integration/evidence/rsp7/` (not committed).

## rsp8: the warm per-turn resolution (base `f3d960189`, outcome- and presentation-neutral)

rsp7 left the warm cost of one turn's resolution (`submitBattleDecision`, ~37 % of a warm tick) with three named leftovers: `cloneFrozenJson` / `rulesAt`, the template strings in `createBattleScriptRulesContext`'s `requireUnsigned`, and the frozen-state checks. Exact patterns only: no event, command, sound, tick, RNG draw or error text changes.

### Fixes (one commit per group)

| Commit | File | What |
|---|---|---|
| `e566cd58d` | `battleDecisionBoundary.ts` | `cloneFrozenJson` returns one of its own frozen clones as is (a `WeakSet` of produced roots; a re-clone of a clone is an equal tree, so this is exact) |
| `80bdfeece` | `battleDecisionBoundary.ts` | the clone's error path is a keys stack, joined into text only for the node that fails (was one template string per node); only root clones are remembered |
| `fcac9de77` | `battleScriptRulesContext.ts` + `tests/rsp8ErrorText.test.ts` | `requireUnsigned` / `requireSigned32` / `requireSigned8` / `requireRole` / `requireSideTimerBattlerId` / `createBattleScriptPartyMemberMoves` take the name pieces `(field, index, suffix[, index2, suffix2])` and build `battlers[2].pp[1]`-style text only when a check fails |
| `b29f99558` | `battleScriptMachine.ts` | frozen RNG states and RNG transition targets that already passed their checks are remembered in a `WeakSet` (a frozen object cannot change; only passing objects are added, a failing one throws the same text every time) |

Tried and dropped: a `WeakSet` memo on `assertFrozenSchedulerState` (the lookup cost more than the re-check on these small objects: 413 vs 150 ms self time in the profile).

### Warm resolution bench (node, 47 ON / 64 OFF real `submitBattleDecision` triples recorded from seeds 1,2,3,4,7,8 x 4500 frames, replayed x25 after 5 warm-up passes; base vs tree back to back, alternating)

| Scene | | per pass (ms), min / median over 3-4 rounds | per call | result digest |
|---|---|---|---|---|
| ON, 47 calls | base `f3d960189` | 150-159 / 161.4-169.1 | ~3.4 ms | `9a0347ef...b04561` |
| ON, 47 calls | tree | 108-129 / 124.5-138.9 | ~2.9 ms | identical |
| OFF, 64 calls | base `f3d960189` | 192-206 / 211-223 | ~3.4 ms | `1e1e1ef0...d0b437c` |
| OFF, 64 calls | tree | 157-164 / 164-176 | ~2.7 ms | identical |

About -16 % (ON) and -22 % (OFF) of the warm resolution; every result's JSON is digest-identical, 0 thrown on either side. (The shared machine is loaded: a single pass swings ~10 %, so the table gives ranges.)

### Frame time (built lib, seeds 1,2,3,4,7,8, 4500 frames, x4, 2 runs each, before = base `f3d960189`, after = `b29f99558`, back to back; median over runs)

| Scene | | frames | p50 | p95 | p99 | max | over 16.7 ms | over-budget total |
|---|---|---|---|---|---|---|---|---|
| ON | before | 27128 | 3.85 | 9.15 | 12.80 | 309.0 | 105 | 2366 ms |
| ON | after | 27128 | 3.90 | 9.35 | 13.35 | 313.5 | 125.5 | 2211 ms |
| OFF | before | 27128 | 3.00 | 7.20 | 10.60 | 288.9 | 79 | 1480 ms |
| OFF | after | 27128 | 3.05 | 7.35 | 10.95 | 314.2 | 91 | 1556 ms |

`cmd:message` (the state where the resolution tick runs):

| Scene | | frames | over 16.7 | over-ms | p95 | max | mean tick / render+rest / blit |
|---|---|---|---|---|---|---|---|
| ON | before | 5293 | 27 | 1178 | 5.9 | 309.0 | 0.65 / 2.59 / 0.30 |
| ON | after | 5293 | 25.5 | 990 | 5.9 | 313.5 | 0.64 / 2.67 / 0.31 |
| OFF | before | 6743 | 34.5 | 1046 | 5.5 | 288.9 | 0.47 / 2.18 / 0.27 |
| OFF | after | 6743 | 33.5 | 1038 | 5.6 | 314.2 | 0.52 / 2.37 / 0.30 |

Tick time alone (`tickMs` per frame; 4-100 ms = the warm resolution ticks, >= 100 ms = the cold first-use ticks; sums per run):

| Scene | | 4-100 ms ticks: n, sum | >= 100 ms ticks: n, sum |
|---|---|---|---|
| ON | before | 92 / 111, 1554 / 1603 ms | 2 / 2, 393 / 423 ms |
| ON | after | 123 / 94, 1532 / 1339 ms | 2 / 2, 460 / 372 ms |
| OFF | before | 61 / 65, 1244 / 1411 ms | 3 / 1, 492 / 257 ms |
| OFF | after | 68 / 58, 1309 / 1263 ms | 2 / 2, 397 / 411 ms |

The whole-run frame time did not move outside the run-to-run noise (the two before runs and the two after runs differ from each other by as much as before differs from after; the OFF after runs were slightly slower in `render+rest` with identical render code, i.e. machine load). The warm gain (~0.5-0.7 ms per resolution call native, ~2-3 ms on the x4 phone throttle) is below what a 2-run frame-time matrix resolves; the node bench is the evidence for it. The worst frames (~290-320 ms) are the cold first-use ticks and are unchanged.

### Proof

| Check | Result |
|---|---|
| census seeds 0..199, scene ON and OFF, on `b29f99558` vs `.integration/validation/sv-20261216/census-m0/{on,off}-bdbce105f` (`rst197CensusDelta.py --digest --sound`) | ON: flat events 200/200, segmentation 200/200, type-sequence changes 0, 63,877 commands identical, sound digest changed 0, byte-identical shards 2/2. OFF: the same, 62,478 commands |
| thrown messages unchanged | `tests/rsp8ErrorText.test.ts`: 18 tests (15 rules-context texts: single / double index, party member, move-slot, length and count messages, plain fields; 6 clone paths: NaN, `undefined`, function, class instance, cycle, array hole; own-clone re-submit equal and frozen) pass on the pre-change tree (`f3d960189`) and on the tree. Plus a mutation fuzz of old vs new `createBattleScriptRulesContext` on real contexts: 87,360 cases, 0 mismatches (with a working negative control) |
| `tests/battleDecisionBoundary.test.ts`, `tests/battleScriptDisableOpcode.test.ts`, `npm run test:smoke` | pass (45 tests; 448 tests) |
| `npm run typecheck` (timeout 900) | exit 0 |
| `npm run test:gate` | 361 files, 2,851 tests passed |
| importer set of `battleDecisionBoundary.ts` + `battleScriptRulesContext.ts` + `battleScriptMachine.ts` | PASS: 837 files in 34 batches, 0 failed (`--budget 400` loop, 4 passes) |

### Left out, and why

- `projectBattleResolutionCommands` (`battleResolutionPresentation.ts`) and the quickAttack / aerialAce paths: other steps' files.
- The remaining eager template strings in `battleScriptRulesContext.ts` are plain error messages on paths that run once per context, not per field.
- Context creation (~15 % of a warm resolution) and the clone (~14 %) are now allocation-bound (the frozen results themselves); cutting them further needs structural sharing of unchanged subtrees, which is a restructuring of the kernel's data flow, not an exact local pattern.
- Cold first-use execution: unchanged, see rsp7.

Raw runs, the recorder / bench scripts and the profiles: `.integration/evidence/rsp8/` (not committed).

### tlp9: the warm-resolution bench, committed (no hand patch)

rsp8 measured the warm resolution with `rec.patch.py`, a hand patch to `submitBattleDecision` in a scratch copy. `tools/perf/decisionBench.mjs` does the same with no src change:
`tools/perf/decisionBenchHooks.mjs` is a node module hook (as `probeHooks.mjs` is for the JSON reads) that, at load time, replaces `src/engine/battleDecisionBoundary.ts`
by a wrapper re-exporting the real module and pushing each `submitBattleDecision(state, submission, reducer)`'s arguments onto `globalThis.__DECISION_REC__`; the
file on disk is untouched. The bench plays seeded games through the public session API (`FactorySession.tick`, the soak's `RandomPlayer`, as `makeTrace.mjs` does),
then replays the recorded calls on the real function (the `?real` module, so the replay records nothing).

```sh
nice -n 10 node --experimental-strip-types --no-warnings tools/perf/decisionBench.mjs [--seeds 1,2,3] [--scene on|off] [--policy winning-swap] [--battles 2] \
  [--max-frames 30000] [--warm 5] [--reps 30] [--game WORKSPACE]
```

It prints a `recorded N calls ... {kind counts}` line and `replay xREPS ...: min / median ms per pass of N calls (ms per call); digest SHA256 ok K thrown T`. The digest hashes the
results of the first replay pass in order (a thrown error by its message), so it is the exactness check of a speed-only change: the same seeds and the same digest on two
trees mean the same results, and the ms compare. `--game` points at another tree's `src/` and `tools/soak/` (a `git archive <commit> src tools package.json tsconfig.json`
export with `node_modules` linked). Check run, seeds 1,2,3, 2 battles, 15 reps (128 calls: 124 use-move, 4 forced-switch; 81,653 frames played, 6 s to record): `f3d960189`
(rsp8's base) median 415.7 ms per pass (3.25 ms per call), this tree 329.7 ms (2.58 ms per call, 21 % less: rsp8's clone / context / frozen-check fixes and what came
after), digest `38111065...d7a1` on both. Two caveats: the replay is a warm, single-process loop (the numbers move 10-20 % with other jobs on the box; compare runs made together), and the
recording takes the games it plays, so a bench of one change should use the same `--seeds` / `--battles` / `--scene` on both trees. Test: `tests/perfDecisionBench.test.ts`.

## rsp9: idle scratch battle warms the first turn's resolution and projection (base `dcf1318ca`, outcome- and presentation-neutral)

After rsp7 / rsp8 the worst frame left on the phone (x4) was still the first battle resolution tick of the page load: 285-340 ms in `cmd:message`, the cold V8 compile and first JIT of the resolution (`beginCommandResolution`, the orchestrator) and the command projection (`createBattleResolutionPresentation` -> `projectBattleResolutionCommands`). rsp7's idle chain (`FULL_TURN_WARM_UP_STEPS`) warms only the decision side. rsp9 decided (A): a scratch full turn is provable neutral and was added to that chain.

### Decision (A) and the module-level state a resolution plus its projection touches

Audit of the closure (static import closure of `submitFactoryRoundPlayerDecision` / `advanceFactoryRoundBattleCommand`, then each module-level `let` / `const Map|Set|WeakMap|[]`):

| State | Kind | Reached by the scratch battle? |
|---|---|---|
| program / handler tables, trainer presentations (`ORDINARY_PRESENTATIONS`), frozen-state `WeakSet`s, `shellBellNextUsedTimings`, sprite-order plans | pure memos, keyed by their whole input, same value warm or cold | yes; harmless by construction |
| `screenSounds.ts` scheduler (`startCry` is the one ungated entry) | stateful | `startCry` not reached; `playSelectSe` is reached by the menu A edge and goes to `emitSound` |
| `soundEvents.ts` collector (`emitSound`) | stateful | `emitSound` is a no-op without a collector (`soundCollecting()` is false: scratch runs outside `collectSoundTick`) |
| `presentationContainment.ts`: `errors`, `seen`, `distinct`, `degraded` (WeakMap on command objects), `renderDepth` | stateful | not written: no render and no contained throw (error count unchanged, pinned) |
| `drawRecord.ts` active / liveDepth | stateful | not reached (no render) |
| RNG | | the scratch round has its own `rngValue` (4) and trainer id; no session RNG is read or drawn |

The scratch battle (`src/engine/battleResolutionWarmUp.ts`, `createBattleResolutionWarmUpSteps(scene)`, fresh closure per call): create the orchestrator (id `rsp9-scratch`, `generateInitial` rentals [0,1,2]) -> complete + advance the entry presentation -> action menu, A edge, fight menu -> a throwaway `submitFactoryRoundPlayerDecision` with the first legal use-move decision (warms the decision / kernel) -> A edge to the resolution (command projection). Its state is dropped at the end. `lib.ts` `warmBattleResolution` runs `[...FULL_TURN_WARM_UP_STEPS, ...scratch]` one task per step (`setTimeout(0)`, after `deferred.whenLoaded()`), errors swallowed, and the scratch steps are skipped once `battleDataNeeded(session.state)` (the battle started) or the game is destroyed. Nothing is installed anywhere; the call site is unchanged.

### Frame time (built lib, seeds 1,2,3,4,7,8, 4500 frames, x4, 2 runs each, before = `dcf1318ca`, after = `daaafcc21`, back to back; median over runs)

| Scene | | max frame (runs) | first `cmd:message` frame (runs) | `cmd:message` over-budget ms (frames over / max) | over-budget total | p50 / p95 / p99 |
|---|---|---|---|---|---|---|
| ON | before | 289.1 (292.4, 285.9) | 292.4, 285.9 | 943 (25.5 / 289.1) | 2127 ms | 3.90 / 9.20 / 12.90 |
| ON | after | 187.9 (188.6, 187.2) | 119.4, 119.2 | 703 (25 / 129.4) | 1693 ms | 3.85 / 9.10 / 12.45 |
| OFF | before | 305.6 (271.9, 339.3) | 271.9, 339.3 | 1073 (35 / 305.6) | 1746 ms | 3.20 / 7.65 / 11.70 |
| OFF | after | 128.8 (122.9, 134.7) | 107.6, 109.1 | 802 (32 / 128.8) | 1244 ms | 3.05 / 7.35 / 10.95 |

The first `cmd:message` frame (frame 1507 ON / 1405 OFF of seed 1, the first resolution) falls from ~290 to ~119 ms (ON) and from ~272-339 to ~108 ms (OFF); the remaining ~110 ms is the first draw of that message (render side, not touched). The ON worst frame is now the first use of ICY WIND's animation (188 ms), not the resolution. All runs: `traceOk`, 0 errors. The `holds` counter (105 / 161 before, 270 / 26 after ON) swings 10x between identical runs: it counts frames the loop held for a lazy file and is network / timing noise, not a signal. Other states move within run-to-run noise.

### Proof

| Check | Result |
|---|---|
| Tier 1 `tests/rsp9ResolutionWarmUp.test.ts` (fresh module graph per session, same scripted session cold vs with the warm-up run mid-draft, `RSP9_FRAMES` default 4500) | Scene ON and OFF: every frame's event stream, sound events and framebuffer hash equal over a full battle; negative control (seed 3 vs 4) is seen as different; 3/3 |
| `tests/rsp9ResolutionWarmUpIsolation.test.ts` (spies on `screenSounds`, `soundEvents`, `presentationContainment`, `drawRecord`; fresh graph per test because the suite runs `isolate:false`) | the scratch battle makes only `playSelectSe` -> `emitSound` (no-op), `soundCollecting` and `containedPresentationErrorCount` calls; 3/3 |
| census seeds 0..199, scene ON and OFF, `daaafcc21` vs `dcf1318ca` run back to back (`rst197CensusDelta.py --digest --sound`; `lsd194Census.sh`, 2 jobs) | ON: flat events 200/200, segmentation 200/200, type-sequence changes 0, 63,877 commands identical, sound digest changed 0 seeds, byte-identical shards 2/2. OFF: same, 62,478 commands. The census imports the engine, not `lib.ts`, so it pins that the new module changes nothing by being present; the warm-up itself is pinned by the two tests above and the built-lib checks |
| built lib of `daaafcc21` (`libBattleSmoke` ON and OFF, `libFrameCheck` on:3:8000, off:4:8000, on:1:3000, `libLiveHold` on:1:150, off:2:150) | smoke 0 errors, 0 page problems, canvas lit (38400 px) both scenes; frame check 0 differing pixels, 0 errors in all 3 cases; live hold 0 differing pixels, 0 errors, frames held while the chunk was held |
| `tests/ldt1DeferredData.test.ts` | 8/8 |
| `npm run typecheck` (timeout 900) | exit 0 |
| `npm run test:gate` | 361 files, 2,851 tests passed |
| `npm run test:smoke` | 448 passed |
| importer set of `src/lib.ts` + `battleResolutionWarmUp.ts` | PASS: 23 files in 1 batch, 0 failed (`--budget 400`) |

Tested code: `daaafcc21` (src); `ffa2716c6` only changes the two rsp9 test files (no src diff), tree `15b7e49b8`.

### Left out, and why

- The first draw of the first message (~110 ms ON / OFF at x4) and the first use of a move's animation (ICY WIND 188 ms, DOUBLESLAP 180 ms): render-side cold code, other steps' files.
- The scratch battle is not run once `battleDataNeeded(session.state)` is true: a user who reaches the battle within the idle window of the draft still pays the cold turn (the chain is unchanged for them, no worse than before).

Raw runs: `.integration/evidence/rsp9/` (`ft/` frame-time JSONs, `lib/` built-lib outputs, `importers/`; not committed).

## rsp10: idle move-render warm-up in the Scene ON battle intro

### Decision

Done, outcome- and presentation-neutral. In Scene ON, once the battle data and the pictures are in and while the battle has not yet started (`orchestrator.battle == null`, ~620 frames), `src/lib.ts` runs one job per `setTimeout` task: the next move of the two parties whose animation assets are loaded is rendered at ~10 sparse ages per attacking side into scratch state (`src/engine/moveRenderWarmUp.ts`). That moves V8's lazy compile and first JIT of the move's render code out of the first live use. The chain does nothing in Scene OFF, stops planning as soon as the battle or a resolution presentation exists, swallows every error, and never touches the live framebuffer, the session, the presentation RNG host of the session, the sound collector, the contained-error log or the draw record.

The module is a battle-code root (`tools/build/battleCode.ts` `BATTLE_CODE_ROOTS`, with `lib.ts` in `BATTLE_CODE_IMPORTERS`): a plain static import from `lib.ts` pulled `battleScene` / `liveMoveAnimation` into the eager chunk (the first build timed out before `ready`). `tools/perf/stubModuleScopeReads.ts`: 21 importers, 165 stubbed names, 0 module-scope reads (`planMoveRenderWarmUp` is read inside one function).

### State it reaches

| State | Treatment |
|---|---|
| framebuffer | a fresh `Uint8Array(240*160*4)` per job; never the canvas buffer |
| palette host, sprite allocator provider, presentation RNG host (`createPresentationRngHost(DEFAULT_PRESENTATION_RNG_SEED, 0)`) | fresh per job; the session's host is never read or advanced |
| displayed field | built from the party records (read only) with `battleCommandFieldBattlerFromPartyMember`; frozen |
| request | frozen scratch request (`turn 0`, `damage 30`, `friendship 70`) |
| sounds, contained errors, draw record | not reached: no collector is active, the live renderer is not called, `tests/rsp10MoveRenderWarmUpIsolation.test.ts` pins every call into `screenSounds`, `soundEvents`, `presentationContainment` and `drawRecord` (only the `active === null` no-op notes `noteMonPicRead` / `noteHealthboxComposed`, `soundCollecting`, `containedPresentationErrorCount`) |
| module-level memos the render path fills (all keyed by content, filled the same way by the first live use; patched `Map` / `Set` / `WeakMap` / `WeakSet` mutators over all 354 moves, survivors listed after GC) | `animation/memoKey.ts`, `blizzard.ts`, `dive.ts`, `eruption.ts`, `fireBlast.ts`, `grassWhistle.ts`, `iceBeam.ts`, `icyWind.ts`, `outrage.ts`, `rockThrow.ts`, `sandTomb.ts`, `speciesIdleAnim.ts`, `waterSpout.ts`, `weatherBall.ts`; `engine/battleCommandFieldArt.ts`, `battleMenu.ts`, `battleScene.ts` (3 caches), `battleScriptMachine.ts` (frozen-value WeakSets), `battleScriptProgram.ts` (opcode index per program), `battleScriptRulesContext.ts` (lazy move-effect table), `healthboxAssembly.ts`, `knownEntrySpriteAllocator.ts` (per route provider), `liveMoveAnimation.ts` (effect-order memo), `tileBgCache.ts`. Each is a pure cache: a value is a function of its key only, and nothing else reads it besides the same lookup. The whole-process dump differential below pins that filling them first changes no output |
| `done` set (job ids) | local to the lib chain; added to when a job starts |
| session state, tick, events, RNG, sound | not read beyond `session.state` fields for planning (`battleSceneMode`, the orchestrator's `battle`, `battleResolutionPresentation`, `round.rules` party records) |

### Frame time (built lib, seeds 1,2,3,4,7,8, 4500 frames, x4, 2 runs each, before = `756176c75` build, after = tree of the rsp10 commit; median over runs)

| Scene | | max frame (runs) | mean | over-budget total | holds |
|---|---|---|---|---|---|
| ON | before | 197.2 (180.1, 214.2) | 4.29 | 1929 ms | 215 |
| ON | after | 153.8 (145.9, 161.8) | 4.11 | 1716 ms | 270 |
| OFF | before | 108.0 (101.4, 114.6) | 3.25 | 1217 ms | 244 |
| OFF | after | 131.8 (122.8, 140.7) | 3.23 | 1064 ms | 258 |

OFF is the identical code path (the chain returns at once). Its max frame is the first `cmd:message` draw of seed 1; three more single runs, seed 1 only, 3500 frames, alternating builds, gave max 131.4 / 143.6 / 112.3 / 131.2 ms (after / before / after / before), so the OFF spread is machine noise. Holds are noisy too (132 to 356 in one OFF build).

First use of each move per seed (the first frame labelled `move:ID`, median of 2 runs, ms at x4; 18 move-seed pairs):

| Move (seed) | before | after |
|---|---|---|
| ICY WIND (1) | 197.2 | 38.9 |
| DOUBLESLAP (1) | 166.8 | 148.8 |
| SILVER WIND (1) | 41.4 | 15.6 |
| RAIN DANCE (1) | 20.2 | 6.8 |
| LIGHT SCREEN (3) | 19.2 | 11.5 |
| STUN SPORE (2) | 17.2 | 9.1 |
| ROCK TOMB (2) | 17.1 | 7.7 |
| BUBBLEBEAM (4) | 16.7 | 9.0 |

Sum of the 18 first-use frames 600 -> 312 ms; frames over 33.4 ms among them 3 -> 2. `cmd:message` over-budget time 729 -> 649 ms; its max 142.1 -> 108.9 ms. The worst ON frame falls from 197 to 154 ms.

### Proof

Tested code: commit `c09de9abb`, tree `e1c5eee4a4eab7cfa3ba516ac54cf4a992bf5498` (docs-only commit after it).

| Check | Result |
|---|---|
| Tier 1 `tests/rsp10MoveRenderWarmUp.test.ts` (fresh module graph per session; same scripted session cold vs with the jobs run one per frame in the intro; every frame's events, sounds, framebuffer hash and the final digest) | Scene ON seeds 3 and 8 and Scene OFF seed 3: identical every frame; no errors; negative control sees a different seed. Jobs ran only before the first battle frame (OFF: 0 jobs) |
| `tests/rsp10MoveRenderWarmUpIsolation.test.ts` | green: no sound, containment or draw-record call besides the notes listed above, `insideLiveRender()` stays false |
| whole-process dump differential (the rsp1 dump harness copied to `.scratch10`, 177 moves in two fields; cold vs warm-all-first) | `cmp` identical, 2/2 files (warm-up 23.6 s / 23.8 s, 0 errors) |
| census seeds 0..199, scene ON and OFF, tree `b56ba1f1f` (WORKTREE snapshot) vs `.integration/validation/sv-20261216/census-m2/{on,off}-6f4c01035` (`rst197CensusDelta.py --digest --sound`; `lsd194Census.sh`, 2 jobs) | ON: flat events 200/200, segmentation 200/200, type-sequence changes 0, 63,877 commands identical, sound digest changed 0, byte-identical shards 2/2. OFF: same, 62,478 commands. (The snapshot predates a one-word fix of the scratch battler's `side` label, `"opponent"` -> `"trainer"` in `moveRenderWarmUp.ts`, which the census does not import; typecheck, the tests and the built-lib checks below ran on the final tree) |
| built lib of the final tree (`libBattleSmoke` ON and OFF, `libFrameCheck` on:3:8000, off:4:8000, on:1:3000, `libLiveHold` on:1:150, off:2:150) | smoke 0 errors, 0 page problems, canvas lit (38400 px) both scenes; frame check 0 differing pixels, 0 errors in all 3; live hold 0 differing pixels, 0 errors, frames held while the chunks were held |
| `tests/ldt1DeferredData.test.ts` | green (pins that the new root stays out of the eager chunk) |
| `npm run typecheck` (timeout 900) | exit 0 |
| `npm run test:gate` | 361 files, 2,851 tests passed |
| `npm run test:smoke` | 448 passed |
| importers of `src/lib.ts` + `src/engine/moveRenderWarmUp.ts` (`--budget 400`) / `tools/build/battleCode.ts` | PASS: 23 files, 0 failed / PASS: 2 files, 0 failed |
| full `npm test`, `npm run build` | not run: the step forbids both (`build:lib` run for the lib checks) |

### Left out, and why

- DOUBLESLAP's first use (167 -> 149 ms, the first use at seed 1 frame 4413) is not improved. Its turn-0 render is warm after the job (isolated render: 26 ms cold, 5.5 ms warmed, turns 0..2 alike), so the remaining cost is not the move render the job covers; it was not attributed in this step.
- ICY WIND's first-use frame still costs 39 ms: ~26 ms of it is the tick side (`emitTickSounds`, cold sound-event code), which a render job cannot warm without touching the sound collector.
- SILVER WIND's second spike (max 154 ms in its state over 410 frames) and the cold `cmd:message` ticks of other moves are untouched.
- Jobs run only if the move's animation assets and the pictures are loaded inside the intro window; a user who reaches the battle sooner pays the cold first use as before.
- `docs/esp1-engine-split.md` still lists the roots and importers without the new module (not edited here).

Raw runs: `.integration/evidence/rsp10/` (`ft/` frame-time JSONs, `lib/`, `importers/`, `dump/`, `census-*.txt`; not committed).

## rsp11: DOUBLESLAP's first-use hitch was real work (the rain-drop order carry), and the idle scratch battle plays kernel turns

### Decision

Done, outcome- and presentation-neutral (base `d5c21f662`). Two changes:

1. DOUBLESLAP's 149 ms first use (and SILVER WIND's 130-190 ms second spike, same cause) was not cold code. The sprite-order carry of a words-unit move (`liveWordsUnitPostFree` -> `carryDrops` in `src/engine/liveMoveAnimation.ts`) rebuilt the Rain Dance / General_Rain drops by re-simulating the whole weather from age 0 for every age (`rainDanceAtAge(age)`: 187 rows for the Rain Dance window, 94 for General_Rain), O(rows^2) with a RNG chain, an occupancy set and a slot search per step. `src/animation/rainDance.ts` now has `rainDanceDropsByAge(rows, profile)` and `generalRainDropsByAge(rows, draws, occupiedSpriteSlots)`: one incremental pass that returns the drops of every age; the carry reads `dropsByAge[age]`. `simulate` / `rainDanceAtAge` / `generalRainDropsAtAge` are untouched and are the reference the new functions are tested against.
2. The rsp9 idle scratch battle (`src/engine/battleResolutionWarmUp.ts`) now plays `KERNEL_TURN_STEPS = 14` more turns, one per `setTimeout` task like the existing steps: the first available `use-move`, or the first legal switch when the boundary is a forced switch, through `submitFactoryRoundPlayerDecision` on the scratch round. It reaches faint, forced switch and end-turn tails (first forced switch at turn 11) before the first real turn. Same isolation as rsp9 (no sound collector, no containment / draw record; it stops when the real battle needs the data).

### What cost the time (CPU profile, built lib, seed 1, Scene ON, x4)

`.integration/evidence/rsp11/prof/` (`on1.cpuprofile`, grouped per task): the 204.5 ms task of the rain move is 187.5 ms in `carryDrops` <- `liveWordsUnitPostFree`, and 173 ms of that is `rainDanceAtAge` (153 ms + 20 ms in the nested frames); the render proper of the move is the remainder. The same `rainDanceAtAge` re-simulation sat behind both the DOUBLESLAP first use and SILVER WIND's spike; neither is warmed by a render job because the work is real, so rsp10 saw no gain (its isolated render of DOUBLESLAP ran 5.5 ms warm). After the change the carry is the 64-slot sort per age (`sortGbaSpriteOrder`, ~280 ages): ~40-50 ms, not touched here.

The `cmd:message` ticks (first message of a battle: 100-150 ms at x4) profile as `beginCommandResolution` 144 ms (`createBattleResolutionPresentation` 93 ms, `submitLiveFactoryAiDecision` 39 ms) and `submitFactoryRoundPlayerDecision` 192 ms with 124 ms in `runMoveAction`: the kernel's first faint / forced-switch / end-turn code, cold. The rsp9 chain only ran two turns, so the longer scratch battle warms what the first real turns still ran cold.

### Frame time (built lib, seeds 1,2,3,4,7,8, 4500 frames, x4, 2 runs each, back to back, before = `d5c21f662` build, after = tree of `6f50b29a4` (src identical to the final tree); median over runs)

Machine load, 1-minute average at the start of each invocation (`uptime`, up 65 days; the machine was shared and busy): before run 1 2.81, after run 1 6.33, before run 2 6.94, after run 2 8.43, 9.0 during the extra single-seed runs below. Order: before1, after1, before2, after2.

| Scene | | max frame (runs) | mean | over-budget total | frames over 16.7 ms (runs) | holds |
|---|---|---|---|---|---|---|
| ON | before | 169.6 (187.3, 151.8) | 4.31 | 1871 ms | 145, 94 | 100 |
| ON | after | 135.1 (95.6, 174.5) | 4.07 | 1323 ms | 129, 94 | 212 |
| OFF | before | 127.3 (122.9, 131.6) | 3.26 | 1312 ms | 93, 107 | 195 |
| OFF | after | 95.5 (93.7, 97.3) | 3.25 | 1110 ms | 85, 103 | 187 |

p50 / p95 / p99: ON 3.95 / 9.30 / 13.05 -> 3.75 / 8.90 / 13.00; OFF 3.00 / 7.35 / 11.35 -> 3.05 / 7.10 / 11.10. `cmd:message` over-budget time (sum of cost above 16.7 ms): ON 803 -> 508 ms, OFF 776 -> 643 ms; its max frame ON 151.7 -> 135.1, OFF 127.3 -> 95.5. Holds are noisy (100 to 212 in the same build between runs).

The ON after run 2 max (174.5 ms) is the first `cmd:message` of seed 1 (frame 1507 of the pump), tick 150 ms; the same frame cost 96 ms in after run 1 and 122 / 147 ms in the two before runs. Five single-seed runs (seed 1, 2000 frames, alternating builds, load ~9) gave max 117.2 / 105.8 / 107.8 (after) and 115.1 / 124.4 (before): the frame is the same cold first-message tick in both builds and its spread under load is the spread between runs, so the worst ON frame is a wash (not claimed); the claim is the move spikes and the OFF max.

First use of each move per seed (the first frame labelled `move:ID`, median of 2 runs, ms at x4; ON, 18 move-seed pairs; OFF has no move frames):

| Move (seed) | before | after |
|---|---|---|
| DOUBLESLAP (1) | 168.9 | 58.8 |
| ICY WIND (1) | 50.8 | 34.6 |
| SWIFT (3) | 18.8 | 6.2 |
| SILVER WIND (1) | 13.2 | 18.3 |
| LIGHT SCREEN (3) | 11.1 | 12.8 |
| RAIN DANCE (1) | 10.9 | 8.5 |
| ROCK TOMB (2) | 10.0 | 9.5 |
| BUBBLEBEAM (4) | 9.9 | 7.8 |

Sum of the 18 first-use frames 358 -> 213 ms; over 33.4 ms among them 2 -> 2 (DOUBLESLAP 169 -> 59, ICY WIND 51 -> 35). Worst frame inside each move's state (the move's whole run of frames, runs 1 / 2): DOUBLESLAP (55 frames) 186.0, 151.8 -> 55.7, 61.8 ms; SILVER WIND (410 frames) 187.3, 131.7 -> 38.0, 34.5 ms, over-budget time 188, 147 -> 57, 30 ms; ICY WIND (299 frames) 60.7, 41.0 -> 34.9, 34.4 ms; RAIN DANCE unchanged (max 21.5 / 15.1 -> 15.2 / 16.0). SILVER WIND's first-use frame differs by noise (13 vs 18 ms): its spike was a later frame of the same move.

### Proof

Tested code: HEAD `270575d29` (commits `d8a9a4911`, `c3233d97b`, `6f50b29a4`, `270575d29`), tree `12482acb21c88874f43359d963a773a2857dad89`; `src/` is identical to `6f50b29a4`, which is what the frame-time and built-lib runs used. Docs-only commit after it.

| Check | Result |
|---|---|
| `tests/rsp11RainDropsByAge.test.ts` (5 tests) | green: `rainDanceDropsByAge` equals `rainDanceAtAge` for 60 seeds x 5 occupancies x 187 ages, `generalRainDropsByAge` equals `generalRainDropsAtAge` for every spawn / draw set, a negative control sees a different seed, both throw the old errors (512-colour profile, "General_Rain spawn k needs 4 words") |
| `tests/rsp11KernelTurnsIsolation.test.ts` (3 tests) | green: >= 15 `submitFactoryRoundPlayerDecision` calls, at least one `switch` and one `use-move`, no call into `screenSounds`, `soundEvents`, `presentationContainment`, `drawRecord` beyond `playSelectSe` / `emitSound` / `soundCollecting` / `containedPresentationErrorCount`, collector never active, error count unchanged, both scenes; steps past the planned ones run the battle out and then stop submitting. `tests/rsp9ResolutionWarmUp.test.ts`, `rsp9ResolutionWarmUpIsolation.test.ts`, `rsp10MoveRenderWarmUpIsolation.test.ts`, `ldt1DeferredData.test.ts` green |
| `npm run compare:differential -- sendout s6-acceptance presentation-rng-playable-live-bodies-seeded-on --base d5c21f662 --summary` | PASS, 674 captures byte-identical (256 / 228 / 190) |
| whole-process dump (the rsp1 / rsp10 `dump.ts` + `reads.ts`, `--set all`, 354 moves, base tree `d5c21f662` vs HEAD) | `cmp` identical (141,097 bytes each; 17 min each) |
| census seeds 0..199, HEAD `270575d29` vs `.integration/validation/sv-20261218/census-m1/{on,off}-d5c21f662` (DONE; `rst197CensusDelta.py --digest --sound`, `lsd194Census.sh`, 2 jobs, split 4) | ON: flat events 200/200, segmentation 200/200, type-sequence changes 0, 63,877 commands identical, sound digest changed 0, byte-identical shards 2/2. OFF: same, 62,478 commands |
| built lib of the final src (`libBattleSmoke` ON and OFF, `libFrameCheck` on:3:8000, off:4:8000, on:1:3000, `libLiveHold` on:1:150, off:2:150) | smoke 0 errors, 0 page problems, canvas lit (38400 px) both scenes; frame check 0 differing pixels, 0 errors in all 3; live hold 0 differing pixels, 0 errors, frames held while the chunks were held |
| `npm run typecheck` | exit 0 |
| importers of `src/animation/rainDance.ts`, `src/engine/liveMoveAnimation.ts`, `src/engine/battleResolutionWarmUp.ts` (`importers.sh run ... --budget 480`, 5 calls) | PASS: 815 files in 33 batches, 0 failed |
| `npm run test:gate` | 361 files, 2,852 tests passed |
| full `npm test`, `npm run build` | not run: the step forbids both (`build:lib` used for the frame-time and lib checks) |

`docs/esp1-engine-split.md` now lists `engine/moveRenderWarmUp.ts` (rsp10) as a battle-code root.

### Left out, and why

- ICY WIND's tick side (~23 ms in the cold `emitTickSounds` / `emitBattleHitSounds` path of its first use; ICY WIND is still 35 ms) is untouched. A warm of the first thing that looked cold, `liveMoveUniversalRows` plus the Cmd_end SE-wait rows, was tried and reverted: no measurable gain (23.5 vs 23.4 ms tick). Warming the sound path itself needs the sound collector, which a warm-up must not touch (rsp10).
- The first `cmd:message` of a battle still costs 95-175 ms at x4 (kernel + presentation projection, steady work after the longer scratch battle: 35-70 ms ticks), and its first draw is cold render code. The kernel-turn chain moved `cmd:message` over-budget time 803 -> 508 ms (ON) but not the worst frame reliably.
- The remaining ~40-50 ms of DOUBLESLAP's first use is the 64-slot `sortGbaSpriteOrder` per age in the carry (~280 sorts). Not changed: a different sort or an incremental order would need its own equality proof against the GBA `SortSprites`.
- The idle chain runs one scratch step per task; one step is up to ~26 ms at x4, so a frame can wait behind it (the same stall as rsp9). 14 more steps lengthen the chain, not any single task.
- DOUBLESLAP's first-use frame (59 ms) is still over 33 ms and ICY WIND's 35 ms; the other 16 move first uses are under 20 ms.

Raw runs: `.integration/evidence/rsp11/` (`ft/r1`, `ft/r2`, `ft/s1` frame-time JSONs, `prof/`, `lib/`, `importers/`, `dump/`, `census/`; not committed).

## rsp12: the turn-resolution frame is steady kernel work; three pure-overhead cuts, no idle precompute

### Decision

Done, presentation-neutral (base `4c2cc5936`). Three cuts of pure overhead, nothing observable changes (events, order, RNG draws, timing rows, pixels, sounds):

1. `src/engine/sha256.ts`: the pure-JS incremental SHA-256 behind `FactorySession.hashSegments` (the per-tick digest of each new segment's events) compresses whole blocks straight from the input (no `subarray` / `set` copy per block), reads words by hand and keeps `hs[i]` reads explicit instead of typed-array destructuring. About 3x faster warm in isolation, digests identical (`tests/rsp12Sha256.test.ts`: 300 random lengths x random split points vs `node:crypto`, string updates across block boundaries, negative control).
2. `src/engine/battleDecisionBoundary.ts`: `cloneFrozenJsonNode` remembered only the depth-0 clone in `frozenJsonClones`; every nested frozen clone is remembered too, so a reducer output that reuses unchanged sub-trees of the previous rules (most of them) is no longer deep-walked and re-frozen on `stateAt` / `rulesAt`.
3. `src/engine/battleScriptRulesContext.ts`: `createBattleScriptRulesContext` ran its ~60 `requireUnsigned` checks on every battler of every call, including the battlers of the context a spread (`{ ...rulesContext, x }`) just copied. Battler objects it produced (deeply frozen, index independent, normalising to an equal value again) are now remembered in a `WeakSet` and passed through. A hand-built frozen battler is not in the set and is still validated (`tests/rsp12CloneAndBattlerMemo.test.ts`: identity reuse plus equality with a fresh normalisation of the same data, negative controls for an unfrozen copy, a hand-frozen battler and an out-of-range one).

No render, sound, RNG or rule file is touched; `compositeGbaObjScanlines` and the sound collector are untouched.

### Where the turn-resolution frame goes (built lib, x4 CPU, seeds 1,2,3,4,7,8, 4500 frames; CDP cpuprofile, cum ms per resolution tick = the contiguous `session.tick` run that contains `beginCommandResolution`, mean over ticks)

| | ON first turn (6) | ON later turns (37) | OFF first turn (6) | OFF later turns (66) |
|---|---|---|---|---|
| tick total | 51.9 | 27.0 | 41.6 | 19.8 |
| `beginCommandResolution` | 35.7 | 21.7 | 30.4 | 16.0 |
| kernel: `driveTrainerBoundary` (AI + whole-turn `reduceFactoryFullTurnDecision`) | 26.3 | 12.0 | 21.1 | 10.4 |
| of it: `createBattleScriptRulesContext` | 7.1 | 3.0 | 8.2 | 2.4 |
| of it: `stateAt` / `rulesAt` (JSON clone) | 4.0 + 3.7 | 2.0 + 2.2 | 3.2 + 4.3 | 1.7 + 1.8 |
| presentation projection (`createBattleResolutionPresentation`) | 7.8 | 8.6 | 8.6 | 5.2 |
| `hashSegments` (JSON + SHA-256) | 6.3 | 2.5 | 3.7 | n/s |
| `emitTickSounds` (sound; not touched) | 5.6 | n/s | 3.1 | n/s |

n/s = not among the 30 largest entries (not split out). The render of that frame is separate: the frame-time tool's `render+rest` mean for `cmd:message` is 2.4-2.6 ms over all its frames, but the first `cmd:message` frame of a turn draws the new message box and costs ~30-40 ms there. Splitting by node-side CPU time (`process.cpuUsage` per `session.tick`, warm, ON, native): the kernel is ~55% of the resolution tick, the projection 15-30%, the hash 5-12%.

Verdict: after rsp9-rsp11 the frame is steady work, not cold code. The kernel runs the whole turn (both moves, end-turn tail, AI scoring) in one monolithic reducer call, there is no hot spot above ~10% of it, and its inputs (the player's decision, the AI's RNG draws) only exist at the resolution tick.

### Frame time (built lib, seeds 1,2,3,4,7,8, 4500 frames, x4, 2 runs each back to back, median over runs; before = `4c2cc5936` build, after = HEAD `7bb710b55` build)

Load average (1 / 5 / 15 min at the start of the invocation; the machine was shared with sibling workers): before ON 6.95 / 6.70 / 6.88, after ON 5.43 / 5.55 / 6.31, before OFF 5.31 / 5.73 / 6.20, after OFF 3.23 / 4.31 / 5.51.

| Scene | | mean | p50 / p95 / p99 | max | over 16.7 ms | over-budget total | `cmd:message` over-budget / max / mean tick |
|---|---|---|---|---|---|---|---|
| ON | before | 4.25 | 3.80 / 9.00 / 12.75 | 103.5 | 98 | 1228 ms | 680 ms / 103.5 / 0.58 |
| ON | after | 4.07 | 3.75 / 8.80 / 12.85 | 109.3 | 111.5 | 1134 ms | 603 ms / 109.3 / 0.52 |
| OFF | before | 3.43 | 3.05 / 7.20 / 10.95 | 93.3 | 75.5 | 970 ms | 625 ms / 93.3 / 0.45 |
| OFF | after | 3.45 | 3.15 / 7.35 / 11.15 | 105.6 | 89.5 | 1085 ms | 640 ms / 105.6 / 0.46 |

Read it as: no measurable change at x4 in the browser. The ON means (4.25 -> 4.07, `cmd:message` tick 0.58 -> 0.52 ms, over-budget 680 -> 603 ms) move the right way; OFF is flat and its worst frame and over-budget total are worse in the after run, which is the run-to-run spread on a shared machine (rsp11 saw the same frame vary 96-175 ms between runs of one build). The max frames are the first `cmd:message` of a battle (cold render code), not the steady kernel cost. Node-side, alternating builds, `process.cpuUsage`, warm reps: total bench time is within +-5% noise; the profile cum of `beginCommandResolution` over three alternations was 363 / 350 / 345 ms before and 347 / 333 / 328 ms after (-4.5% every time), `hashSegments` 12 -> 5 ms of ~600. That is ~2-3 ms of a ~50 ms x4 resolution tick: real, small, not a fix for the 95-175 ms frame.

### Proof

Tested code: HEAD `7bb710b55` (commits `6dae08390` SHA-256, `7bb710b55` clone and battler memo; docs commit after it), `src/` identical to the docs-only successor.

| Check | Result |
|---|---|
| `tests/rsp12Sha256.test.ts` (3), `tests/rsp12CloneAndBattlerMemo.test.ts` (4), `tests/sha256.test.ts` | green: equality with `node:crypto` / with a fresh normalisation / identity reuse, each with a negative control |
| `npm run compare:differential -- sendout s6-acceptance presentation-rng-playable-live-bodies-seeded-on --base 4c2cc5936 --summary` | PASS, 674 captures byte-identical (256 / 228 / 190) |
| census seeds 0..199, HEAD `7bb710b55` vs `.integration/validation/sv-20261219/census-m1/{on,off}-00677938a` (`rst197CensusDelta.py --digest --sound`; `lsd194Census.sh`, 2 jobs) | ON: flat events 200/200, segmentation 200/200, type-sequence changes 0, 63,813 commands identical, sound digest changed 0, byte-identical shards 2/2. OFF: same, 62,478 commands |
| built lib (`libBattleSmoke` ON and OFF, `libFrameCheck` on:3:8000, off:4:8000, on:1:3000, `libLiveHold` on:1:150, off:2:150) | smoke 0 errors, 0 page problems, canvas lit (38400 px) both scenes; frame check 0 differing pixels, 0 errors in all 3; live hold 0 differing pixels, 0 errors, frames held while the chunks were held |
| whole-process dump | not run: no render code is touched |
| `npm run typecheck` | exit 0 |
| importers of `battleDecisionBoundary.ts`, `battleScriptRulesContext.ts`, `sha256.ts`, `factorySession.ts` (`importers.sh run --budget`, 4 calls) | PASS: 877 files in 36 batches, 0 failed |
| `npm run test:gate` | 361 files, 2,852 tests passed |
| `npm run build` | exit 0 |
| full `npm test` | not run: the importers of every changed file plus the gate cover the changed modules, and the whole suite does not fit the 150-minute cap beside the census and frame-time runs |

### Left out, and why

- An idle precompute of the AI + kernel turn between the player's decision and the resolution tick (about 24 frames) was designed and not built. The kernel is one monolithic reducer call (~12-26 ms at x4 in the profile, more under the 4x throttle of a real phone), so the precompute would be one long idle task that costs the same jank in an earlier frame; making the reducer resumable would be a kernel change. Its result would also need identity-keyed memos on the player's submit, the AI history and the challenge, and a hook from `lib.ts` into the live session.
- The projection (`createBattleResolutionPresentation`, 5-9 ms) and the per-command duration rows (`liveMoveEndSeWaitRows` etc.) already memoise per (request, field); the first computation of a fresh request is the work.
- `cloneFrozenJsonNode` is still ~9% of the resolution tick: the kernel builds its rules context from fresh objects each call, and every fresh node has to be validated, key-sorted and frozen once. Skipping that needs the kernel to emit already-canonical rules.
- The first `cmd:message` of a battle (95-175 ms in rsp11, 93-109 ms here) is still dominated by its first draw of the message box (cold render code) and by the kernel's first faint / forced-switch tails; unchanged.

Raw runs: `.integration/evidence/rsp12/` (`ft/*` frame-time JSONs, `prof/`, `census/`, `lib/`; not committed).
