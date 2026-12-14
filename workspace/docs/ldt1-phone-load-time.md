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

## ldt2: what else leaves the pre-ready download

Measured the same way as above (`node tools/perf/loadTime.mjs --dist dist-lib --runs 3 --codec gzip --settle 20 --profiles 4g,slow4g`, phone profile, CPU x4, medians of 3, gzip over the wire).
Evidence: `.integration/evidence/ldt2/` (ignored; the read probe, the module inventory and the measurements).

| chunk (KiB gz before ready) | before ldt2 | after ldt2 |
| --- | --- | --- |
| lib | 373.6 | 373.8 |
| data-gen | 225.0 | 214.3 |
| assets-gen | 98.7 | 48.9 |
| animation-assets | 34.4 | 34.4 |
| picture files / virtual stubs | 9.3 + 3.6 + 1.8 + 1.0 | 9.3 + 3.6 + 1.8 + 1.3 |
| **total before ready** | **749** | **689** |
| deferred-data (after ready) | 663.7, done +1823 ms | 729.3, done +1205 ms |
| battle-code (after ready) | 600.1, done +1541 ms | 600.5, done +2384 ms |

| profile | ready before | ready after |
| --- | --- | --- |
| 4G (9 Mbps, 170 ms) | 2349 ms | 2349 ms (noise: runs 2349 / 2371 / 2320) |
| slow 4G (1.6 Mbps, 150 ms) | 5371 ms | 5035 ms |

### What moved (27 JSON files, 60 KiB gz before ready)

Chosen by recording every read at the JSON boundary (`tools/perf/deferredReadProbe.mjs`, new `--import-readers`) over the draft, the summary and rental screens, a
`start: "after-save"` lobby start and a full round: a file moved only if no draft / construct / summary / rental frame reads it. Readers that run at module scope in an eager
chunk capture the data at import, which the probe cannot see afterwards, so those files stay.

- `assets-gen` (23 files, about 50 KiB gz): `action-highlight`, `battle-anim-{ball-open, bg-dark, extreme-speed, ice-crystals, small-bubbles, weather-ball}`, `battle-{bg, enemy-shadow,
  healthbox, interface-down-arrow, window}`, `fight-submenu-window`, `factory-lobby-terminal-{npcs, tileset}`, `prebattle-room-{npcs, tileset}`, `frontier-brain-trainer-pic`,
  `shiny-stars`, `stat-anim-banner`, `trainer-pic-brendan-back`, `turn15-field-ppu-20302`, `turn15-party-exit-obj`.
- `data-gen` (4 files, about 11 KiB gz): `battle-anim-tables`, `battle-move-anim-scripts`, `cry-durations`, `factory-lobby-terminal-layout`.

Their readers are battle-side modules (`battleScene`, the move animations, the lobby terminal), several of which read at module scope. Those modules live in the battle-code chunk,
so the order changed: `loadDeferredFiles` (`src/engine/deferredDataStore.ts`) loads the JSON first, publishes it to the store (readable, but the store is not `loaded`, so the loop
still holds), and only then imports the `virtual:` battle-code entry. A module-scope read in battle-code finds its data. Pinned in `tests/ldt1DeferredData.test.ts`.

The first live run without that publish step failed (`deferred data data/gen/battle-move-anim-scripts.json has not loaded` during the battle-code chunk's evaluation); it is the reason the
publish step exists.

### The cost

The battle side is complete about 0.8 s later after `ready` on 4G (+2384 ms against +1541 ms): one round trip for the code after the data, and 66 KiB more data ahead of it. A live
player is in the draft for much longer than that, so nothing holds. A resume (or `start: "after-save"`) waits at the draft's end for both and starts that much later. The time to
the first battle frame of a resumed game was not measured end to end; from the finish times above it is later on 4G by roughly the 0.8 s, which is more than the 0 ms gained on `ready`.
Loading data and code in parallel again would need the module-scope reads in battle-code made lazy (not done; not checked file by file which of the 27 need the order).

### What stays, and why

- `data-gen` 214 KiB: `battle-frontier-trainers` (68.7), `battle-frontier-mons` (24.8), `moves` (20.7), `battle-message-templates` (13.2), `species-stats` (10.7), `summary-front-animation` (7.1) and the rest are read when the
  session is constructed or by the draft / summary / rental screens (the opponent roster is generated at construction).
- `assets-gen` 49 KiB: `battle-shiny-palettes` (16.3, a shiny rental reads it in the draft), `front-sprites` (9.9), the `summary-*` and `menu-*` files, `pokeball`, `arrow`, `anim-asset-moves` (read by `lib.ts`),
  `prebattle-room-msgbox` / `std-window`, `castform-forms` (5.4), `battle-transition` circles (2.4).
- Candidates that need a reader change (module-scope reads in eager modules made lazy, about 30 KiB gz): `castform-forms`, `battle-transition` circles, `factory-brain-walkup-script`,
  `live-animation-palette-resources`, and part of `battle-message-templates`. Not done in this step.
- `battleResolutionPresentationRender` (11 KiB gz) into battle-code: not done. `tickSounds` runs one function of it in the draft, so it needs an extraction first.

### Checks

`libLiveHold` (on seed 1, off seed 2, 150 A taps): held at 541 / 540, 0 px, 0 errors. `libFrameCheck` on:3:8000 off:4:8000 on:5:15000 off:6:15000 on:9:40000 off:10:40000: 0 px, 0 errors.

## ldt3: the 27 files without the round trip

ldt2 loaded the 27 files first, published them, and only then `import()`ed the battle-code chunk (data, then code: two sequential downloads). ldt3 removes the sequence and keeps the byte saving.

Options, chosen by measurement. (a) A parallel warm-up cannot work: a module-scope read in battle-code needs the data published before that module evaluates, and a second chunk cannot order itself before a sibling chunk's evaluation. (b) Lazy module-scope reads is a reader-by-reader change of battleScene and the move animations (not provable in this step, and a reader change risks presentation). (c, taken) The JSON is a static import of the battle-code chunk, ahead of the roots.

### Mechanism

- `tools/build/deferredData.ts`: the 27 files moved to `BATTLE_CODE_JSON` (`?deferred-early` ids, no `manualChunks` rule, so they stay in their only importer's chunk). A virtual module `EARLY_DATA_MODULE` (`tools/build/battleCode.ts`) imports them and calls `publishEarlyDeferredData({...})` (`src/engine/deferredDataStore.ts`).
- The battle-code binder imports `EARLY_DATA_MODULE` first. ESM evaluates imports depth-first in order, so the data is published before any root evaluates: one download, no round trip. `source.get` reads the early files first, then the loaded `deferred-data` files. `resetSharedDeferredDataStore` clears them.
- `loadDeferredFiles` and its publish step are gone; `lib.ts` loads the two chunks in one `Promise.all` again.
- Resume and `start: "after-save"` mounts (`options.resume` set, or `battleDataNeeded(session.state)` true at mount) start the deferred fetch at once, beside the picture files, instead of at `ready`. A live draft still starts it at `ready`.
- Three of the 27 went back to the eager chunks: `factory-lobby-terminal-{layout, tileset, npcs}` (9 KiB gz). The `after-save` Lobby's very first frame reads them, so with ldt2 / the first ldt3 cut that frame was discarded while they were pending and the first visible frame came only with `ready` (see the table). The probe (`deferredReadProbe.mjs --start after-save`) shows them read at frame 1. The remaining 24 are read only in battle, the swap screen or the pre-battle room.
- Pinned in `tests/ldt1DeferredData.test.ts`: the early files are in the battle-code chunk, in neither a pre-ready nor the `deferred-data` chunk, the early module precedes every root in the chunk's module order, and `publishEarlyDeferredData` is readable before `load`, survives it and is cleared by reset.

### Measured (one session, interleaved, medians of 3, gzip, phone profile, CPU x4; `tools/perf/loadTime.mjs`)

parent = 133c66fa3 (before ldt2), head = 13eea8b6d's parent (ldt2), d3 = this commit. Evidence in `.integration/evidence/ldt3/` (ignored). Noise between sessions is large (sibling workers on the machine): compare only inside one table.

Normal live mount (ready; bytes before ready; battle-code / deferred-data finish after `ready`, 4G):

| | parent | head (ldt2) | ldt3 |
| --- | --- | --- | --- |
| bytes before ready (KiB gz) | 749 | 689 | 697 |
| 4G ready | 2605 ms | 2567 ms | 2547 ms |
| slow 4G ready | 5536 ms | 5216 ms | 5250 ms |
| battle-code done after ready (4G) | +1595 ms | +2384 ms (earlier session) | +1777 ms |
| deferred-data done after ready (4G) | +2012 ms | +1205 ms (earlier session) | +1695 ms |

The battle side is complete at +1777 ms against +2384 ms with ldt2 (the 0.8 s round trip is gone, the code chunk grew 600 to 658 KiB with the data in it); parent finishes its last chunk at +2012 ms (deferred-data), ldt3 at +1777 ms. The pre-ready saving over parent stays (-52 KiB; ldt2 was -60, the lobby files give back 8).

Resume path, mount to `ready` (the first interactive frame after the fast-forward). The `draft` trace is 1500 frames into the battle side (`tools/perf/makeResumeTrace.mjs`); `after-save` is the Lobby start:

| case | profile | parent | head (ldt2) | ldt3 |
| --- | --- | --- | --- | --- |
| `after-save` (no trace) | 4G | 4635 ms | 4337 ms | 4402 ms |
| `after-save` (no trace) | slow 4G | 12482 ms | 12688 ms | 12818 ms |
| `after-save` + 1500 frames | 4G | 4957 ms | 5135 ms | 4724 ms |
| `after-save` + 1500 frames | slow 4G | 13154 ms | 13210 ms | 13228 ms |
| draft + 1500 battle frames | 4G | 6480 ms | n/m | 6958 / 6788 / 7111 ms |
| draft + 1500 battle frames | slow 4G | 14494 ms | n/m | 15087 ms |

(The 4G column for head in this session was measured as the d2 cut, which is the ldt3 mechanism without the three lobby files: 4337 / 5135 / 6383 / 6298 / 6884 ms; an earlier session, same tools, measured head itself at 4457 / 5221 / 6724 ms against parent 4072 / 5011 / 6241 ms.)

Reading the table honestly: on `after-save` at 4G ldt3 is ahead of parent (-233 ms and -233 ms across two cases) and ahead of head; at slow 4G it is level with parent within the noise (+60 to +340 ms, parent run-to-run spread was larger). On the draft-then-battle resume ldt3 is NOT ahead of parent in this session: +0.3 to +0.6 s at 4G, +0.6 s at slow 4G, and 4 ldt3 / d2 runs against 1 parent run does not make that tighter than the spread (d2 alone ranged 6298 to 6884 ms). That resume is dominated by the CPU-bound replay of the 1500 battle frames (about 2.5 s at CPU x4) and the picture-file fetch after it, neither of which this step touches; the byte saving before `ready` does not shorten it. Against head (ldt2) ldt3 is better in the one session that measured both (earlier: d2 6145 vs head 6724 at 4G; 4683 vs 5221 for `after-save` + trace).

First visible frame of a plain `after-save` start (4G / slow 4G): parent 2511 / 5365 ms, head (cut without the lobby files) 4397 / 12769 ms, ldt3 2707 / 5362 ms. This is the regression ldt2 had introduced and nobody had measured: the Lobby's first frame was held until `ready`. It is fixed by moving the three lobby files back (the table above).

### Checks

- `npm run build:lib` 0, `npm run build` 0 (alone). `npm run typecheck` 0.
- `tools/perf/libLiveHold.mjs --cases on:1:150,off:2:150`: held at 541 / 542, 0 px, 0 errors. `libFrameCheck` on:3:8000 off:4:8000 on:5:15000 off:6:15000 on:9:40000 off:10:40000: 0 px, 0 errors.
- `tests/ldt1DeferredData.test.ts`, `tests/audioHeadlessBoundary.test.ts`: 11 / 11.
- Importers of `src/engine/deferredDataStore.ts` and `src/lib.ts`: 21 files, 0 failed. `npm run test:gate`: 361 files, 2851 tests, 0 failed.

### Recommendation

Keep ldt2 with ldt3: it keeps the pre-ready saving (749 to 697 KiB, ready 4G -58 ms, slow 4G -286 ms in this session), removes ldt2's 0.8 s battle-side delay (+2384 to +1777 ms), fixes the `after-save` first frame (4.4 s / 12.8 s back to 2.7 s / 5.4 s) and gains about 0.2 s on the `after-save` resume at 4G. It does not improve the draft-then-battle resume (CPU-bound; a wash within noise and possibly +0.3 s); a revert of ldt2 would not be needed for that. The remaining cost is a larger battle-code chunk (658 KiB, still after `ready`).
