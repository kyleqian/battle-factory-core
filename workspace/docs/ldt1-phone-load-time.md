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
