# ldt1: phone load time of the browser library

Goal: less is loaded before `ready` on a phone. Base: master 91c039f2e (about 2.0 MB over the wire, gzip, before `ready`).

## Method

`tools/perf/loadTime.mjs` (Playwright + CDP). It serves `dist-lib` compressed (gzip), throttles the network and the CPU (x4), mounts the
library on a 393x659 viewport and records `ready`, the first frame, mount-to-ready, and the bytes each chunk had delivered before `ready`
(and what finished after it).

    node tools/perf/loadTime.mjs --dist dist-lib --label L --runs 3 --codec gzip --settle 20 [--profiles 4g,slow4g]

Profiles: `4g` = 9 Mbps down / 4 up / 170 ms; `slow4g` = 1.6 Mbps down / 0.75 up / 150 ms. Medians of 3 runs. Output:
`.integration/evidence/ldt1/loadTime-<label>.json`.

`tools/perf/deferredReadProbe.mjs` (with `probeHooks.mjs`, a node loader hook) answers "which generated JSON does a play-through read, and
when": every `src/**/*.json` sits behind a recording Proxy, a seeded `winning-swap` run plays through the draft and the first battles, and each
file reports its first read at module scope (`import`) or per (tick/render, stage). A file may move behind the deferred chunk only when it
has no `import` read and no read in the draft stage (stage fields all null).

## Result

| profile | | base | after |
|---|---|---|---|
| 4g | ready | 4112 ms | 3171 ms (-23%) |
| 4g | first frame | 4106 ms | 3163 ms |
| 4g | mount to ready | 771 ms | 515 ms |
| slow4g | ready | 11950 ms | 8401 ms (-30%) |
| slow4g | first frame | 11945 ms | 8388 ms |
| slow4g | mount to ready | 839 ms | 545 ms |
| both | bytes before ready (gzip) | 2050 KiB | 1320 KiB |

Bytes before ready per chunk (KiB, gzip):

| chunk | base | after |
|---|---|---|
| index (engine, headless graph) | 945.8 | 947.1 |
| assets-gen | 415.0 | 97.7 |
| data-gen | 251.2 | 223.9 |
| data-battle-script | 227.5 | gone (in `deferred-data`) |
| audio-data | 126.8 | 0 (126.8 after ready, +692 ms) |
| animation-assets | 34.4 | 34.4 |
| player | 34.0 | 0 (34.0 after ready, +268 ms) |
| picture files / virtual stubs | 9.3 + 3.6 + 1.8 | same |
| deferred-data | n/a | 0 (663.7 after ready, +1142 ms) |

ENGINE_BUILD: base `eb-ebfa28633e3f81e6`, after `eb-704a059839e12e0b` (src changes in the headless graph move it; ticks, traces and digests do not).

## What moved

- `deferred-data` chunk (one dynamic chunk, `tools/build/deferredData.ts`): 58 generated JSON files, about 10.9 MB raw (battle-anim-*, menu-*, party-menu-*,
  battle-room-*, sprite palettes, mon icons, anim sound timing, the four battle-script catalogs program / graph / topology / macro-emissions,
  frontier-trainer-pics, ...). In the lib build each import of a listed file resolves to a stub backed by a Proxy
  (`src/engine/deferredData.ts`); the real JSON comes from `?deferred-real` in the deferred chunk. App and headless builds are untouched (eager).
- Fetch starts at `ready` (`src/engine/deferredDataStore.ts`, the same store pattern as dl3 / dl4: one retry, then a sticky failure).
- Battle start waits: `battleDataNeeded(state)` (`src/engine/battleDataNeeds.ts`) is true as soon as any of the 16 stage fields is set. While the data
  is pending, `picturesReady()` is false, the loop holds (no tick, no draw), and a frame that read pending data is discarded (`takeMissed`).
  The draft is the only phase that runs without it. Pinned by `tests/ldt1DeferredData.test.ts` (delayed loader: no tick past the draft, frame and state frozen, replay digest equal).
- Audio (`player`, `audio-data`) now starts loading at `ready`, no longer at mount.
- Module-scope reads of the battle-script catalogs became lazy (`src/engine/lazyOnce.ts`, `lazyBattleScriptProgram`): 16 modules plus the PC / topology constants in
  `battleResolutionPresentation.ts` and `factoryBattleStart.ts`. The values are unchanged; they are computed on first use.

## What remains

- `index` (947 KiB gzip) is the engine: draft, battle engine, presentation and the shared headless graph. Splitting `factory-core` so the battle half arrives after the draft
  is the next step and is out of scope here. Not deferred: `battle-frontier-trainers`, `battle-frontier-mons` and others whose readers run at session start (the opponent is generated when the session is constructed).
- A resume (fast-forward) mount waits for all deferred data before it starts; `resumeSync` is not deferred-aware.
- `data-gen` / `assets-gen` still carry about 320 KiB of draft-time data.
