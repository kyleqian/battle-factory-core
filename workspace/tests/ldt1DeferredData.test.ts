// ldt1: the JSON the browser library keeps out of the files that load before `ready` (docs/ldt1-phone-load-time.md): the lazy stand-ins, the store,
// the hold in the mount loop (no tick past the draft until the data has arrived) and the lib build's pre-ready import graph. The store is injected
// through the shared-store seam, so the loop tests need no build and no network.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { build, type Rollup } from "vite";
import { battleDataNeeded } from "../src/engine/battleDataNeeds.ts";
import { DeferredDataPending, deferredJson, installDeferredData, installedDeferredData } from "../src/engine/deferredData.ts";
import { createDeferredDataStore, publishEarlyDeferredData, resetSharedDeferredDataStore, sharedDeferredDataStore, type DeferredDataStore } from "../src/engine/deferredDataStore.ts";
import { FactorySession } from "../src/factorySession.ts";
import { mountFactoryGameInternal } from "../src/lib.ts";
import { assetsInlineLimit, manualChunks } from "../vite.config.ts";
import { BATTLE_CODE_IMPORTERS, BATTLE_CODE_MODULE, BATTLE_CODE_ROOTS, EARLY_DATA_MODULE, battleCodePlugin } from "../tools/build/battleCode.ts";
import { BATTLE_CODE_JSON, deferredDataPlugin, DEFERRED_JSON } from "../tools/build/deferredData.ts";
import { monPicFilesPlugin } from "../tools/build/monPicFiles.ts";
import { ActionLog, RandomPlayer, Rng } from "../tools/soak/randomRoundSoakDriver.ts";

const root = resolve(import.meta.dirname, "..");
const sleep = (): Promise<void> => new Promise((done) => setTimeout(done, 0));

describe("ldt1: the deferred file list", () => {
  it("names real, distinct generated JSON files that src imports, none of them audio", () => {
    const listed = [...DEFERRED_JSON, ...BATTLE_CODE_JSON];
    expect(new Set(listed).size).toBe(listed.length);
    const sources: string[] = [];
    const walk = (dir: string): void => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const path = resolve(dir, entry.name);
        if (entry.isDirectory()) walk(path);
        else if (entry.name.endsWith(".ts")) sources.push(readFileSync(path, "utf8"));
      }
    };
    walk(resolve(root, "src"));
    const text = sources.join("\n");
    for (const rel of listed) {
      expect(existsSync(resolve(root, "src", rel)), rel).toBe(true);
      expect(rel, rel).toMatch(/^(assets|data)\/gen\//);
      expect(rel, rel).not.toMatch(/\/audio\/|battle-sounds/);
      expect(text.includes(`/${rel.split("/").pop()}"`), `${rel} is imported by src`).toBe(true);
    }
    expect(DEFERRED_JSON.reduce((sum, rel) => sum + statSync(resolve(root, "src", rel)).size, 0)).toBeGreaterThan(5_000_000);
  });
});

describe("ldt1: the lazy stand-in and the store", () => {
  afterEach(() => resetSharedDeferredDataStore());

  function gated(files: Record<string, object>): { store: DeferredDataStore; requested: () => number; release(): void } {
    let requested = 0;
    const waiting: (() => void)[] = [];
    let open = false;
    const store = createDeferredDataStore({
      load: async () => {
        requested += 1;
        if (!open) await new Promise<void>((done) => waiting.push(done));
        return files;
      },
    });
    return {
      store,
      requested: () => requested,
      release() {
        open = true;
        for (const done of waiting.splice(0)) done();
      },
    };
  }

  it("a read before arrival records the miss, starts one load and throws DeferredDataPending; afterwards it reads the real value", async () => {
    const { store, requested, release } = gated({ "a.json": { x: 1, nested: { y: [1, 2] } }, "list.json": [10, 20, 30] });
    const saved = installedDeferredData();
    installDeferredData(store.source);
    try {
      const view = deferredJson<{ x: number; nested: { y: number[] } }>("a.json");
      const list = deferredJson<number[]>("list.json", true);
      expect(() => view.x).toThrow(DeferredDataPending);
      expect(() => list.length).toThrow(DeferredDataPending);
      expect(store.takeMissed()).toBe(true);
      expect(store.takeMissed()).toBe(false);
      expect(store.loaded).toBe(false);
      store.start();
      expect(requested()).toBe(1);
      release();
      await store.whenLoaded();
      expect(store.loaded).toBe(true);
      expect(requested()).toBe(1);
      expect(view.x).toBe(1);
      expect(view.nested.y).toEqual([1, 2]);
      expect(Object.keys(view)).toEqual(["x", "nested"]);
      expect("x" in view).toBe(true);
      expect({ ...view }).toEqual({ x: 1, nested: { y: [1, 2] } });
      expect(JSON.stringify(view)).toBe('{"x":1,"nested":{"y":[1,2]}}');
      expect(Array.isArray(list)).toBe(true);
      expect(list.length).toBe(3);
      expect(list.map((value) => value + 1)).toEqual([11, 21, 31]);
      expect([...list]).toEqual([10, 20, 30]);
      expect(Object.keys(list)).toEqual(["0", "1", "2"]);
      expect(JSON.stringify(list)).toBe("[10,20,30]");
      expect(() => (deferredJson("missing.json") as Record<string, unknown>).anything).toThrow(/not in the loaded set/);
    } finally {
      if (saved !== undefined) installDeferredData(saved);
    }
  });

  it("retries a failed load once, then holds a sticky failure", async () => {
    let attempts = 0;
    const flaky = createDeferredDataStore({
      load: async () => {
        attempts += 1;
        if (attempts === 1) throw new Error("boom");
        return {};
      },
    });
    await flaky.whenLoaded();
    expect(attempts).toBe(2);
    expect(flaky.failure).toBeNull();

    const broken = createDeferredDataStore({
      load: async () => {
        attempts += 1;
        throw new Error("404");
      },
    });
    await expect(broken.whenLoaded()).rejects.toThrow(/deferred data failed to load: 404/);
    expect(broken.failure).not.toBeNull();
    expect(() => broken.source.get("a.json")).toThrow(DeferredDataPending);
    expect(attempts).toBe(4); // 2 + 2; a read after the failure does not start another load
  });

  it("ldt3: JSON published by the battle-code chunk is readable at once (before the store has loaded), survives the load, and is forgotten by the reset", async () => {
    let release = (): void => undefined;
    const arrived = new Promise<void>((done) => (release = done));
    const store = createDeferredDataStore({
      load: async () => {
        await arrived;
        return { "b.json": { name: "b" } };
      },
    });
    expect(() => store.source.get("a.json")).toThrow(DeferredDataPending);
    // what the first module of the battle-code chunk does, before any module of the chunk reads at module scope
    publishEarlyDeferredData({ "a.json": { name: "a" } });
    expect(store.source.get("a.json")).toEqual({ name: "a" });
    expect(store.loaded).toBe(false);
    expect(() => store.source.get("b.json")).toThrow(DeferredDataPending);
    release();
    await store.whenLoaded();
    expect(store.source.get("a.json")).toEqual({ name: "a" });
    expect(store.source.get("b.json")).toEqual({ name: "b" });
    expect(() => store.source.get("c.json")).toThrow("is not in the loaded set");
    resetSharedDeferredDataStore();
    const fresh = createDeferredDataStore({ load: async () => ({}) });
    expect(() => fresh.source.get("a.json")).toThrow(DeferredDataPending);
  });

  it("the draft is the only stage that needs no deferred data", () => {
    const session = new FactorySession({ battleScene: "off", gameplaySeed: 4 });
    expect(battleDataNeeded(session.state)).toBe(false);
    const lobby = new FactorySession({ battleScene: "off", gameplaySeed: 4, start: "after-save" });
    expect(battleDataNeeded(lobby.state)).toBe(true);
  });
});

describe("ldt1: the mount loop holds past the draft until the deferred data has arrived", () => {
  type Frame = (time: number) => void;
  const saved = {
    raf: (globalThis as { requestAnimationFrame?: unknown }).requestAnimationFrame,
    caf: (globalThis as { cancelAnimationFrame?: unknown }).cancelAnimationFrame,
    source: installedDeferredData(),
  };
  let queue: Frame[] = [];
  let clock = 0;
  function installRaf(): void {
    queue = [];
    clock = 0;
    (globalThis as { requestAnimationFrame?: unknown }).requestAnimationFrame = (cb: Frame) => (queue.push(cb), queue.length);
    (globalThis as { cancelAnimationFrame?: unknown }).cancelAnimationFrame = () => undefined;
  }
  function pump(ms: number): void {
    clock += ms;
    const pending = queue;
    queue = [];
    for (const cb of pending) cb(clock);
  }
  function fakeCanvas(): HTMLCanvasElement {
    return {
      width: 0,
      height: 0,
      getContext: () => ({
        createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
        putImageData: () => undefined,
      }),
    } as unknown as HTMLCanvasElement;
  }
  afterEach(() => {
    (globalThis as { requestAnimationFrame?: unknown }).requestAnimationFrame = saved.raf;
    (globalThis as { cancelAnimationFrame?: unknown }).cancelAnimationFrame = saved.caf;
    resetSharedDeferredDataStore();
  });

  function delayedStore(): { store: DeferredDataStore; loads: () => number; release(): void } {
    let loads = 0;
    let release = (): void => undefined;
    const arrived = new Promise<void>((done) => (release = done));
    const store = sharedDeferredDataStore(() =>
      createDeferredDataStore({
        load: async () => {
          loads += 1;
          await arrived;
          return {};
        },
      }),
    );
    installDeferredData(store.source);
    return { store, loads: () => loads, release };
  }

  it("the draft ticks with nothing loaded, `ready` starts the load, and no tick enters the battle side before it resolves; the trace is a plain replay", async () => {
    const delayed = delayedStore();
    installRaf();
    const events: string[] = [];
    const game = mountFactoryGameInternal({ canvas: fakeCanvas(), battleScene: "off", gameplaySeed: 4, onEvent: (event) => events.push(event.type) });
    expect(delayed.loads()).toBe(0); // nothing is fetched at mount: the draft does not need it
    const player = new RandomPlayer(new Rng(4), new ActionLog(false), "winning");
    let held = new Set<string>();
    let frozenAt: number | null = null;
    let frozenState: unknown;
    let stepsFrozen = 0;
    for (let step = 0; step < 6000 && stepsFrozen < 60; step += 1) {
      const decided = player.decide(game.session.state);
      for (const button of held) if (!decided.has(button as never)) game.release(button as never);
      for (const button of decided) game.press(button);
      held = new Set(decided);
      pump(17);
      if (step % 8 === 0) await sleep();
      if (battleDataNeeded(game.session.state)) {
        if (frozenAt === null) {
          frozenAt = game.frame;
          frozenState = game.session.state;
        }
        stepsFrozen += 1;
      }
    }
    expect(events[0]).toBe("ready");
    expect(delayed.loads()).toBe(1); // started once, right after ready (and again by nobody)
    expect(frozenAt).not.toBeNull();
    expect(stepsFrozen).toBeGreaterThanOrEqual(60);
    // 60 display frames later, with the data still in flight: not one tick ran.
    expect(game.frame).toBe(frozenAt);
    expect(game.session.state).toBe(frozenState);

    delayed.release();
    await sleep();
    await sleep();
    for (let step = 0; step < 600; step += 1) {
      const decided = player.decide(game.session.state);
      for (const button of held) if (!decided.has(button as never)) game.release(button as never);
      for (const button of decided) game.press(button);
      held = new Set(decided);
      pump(17);
    }
    game.destroy();
    expect(game.frame).toBeGreaterThan(frozenAt! + 300);
    expect(delayed.loads()).toBe(1);

    const replay = new FactorySession({ battleScene: "off", gameplaySeed: 4 });
    let frames = 0;
    for (const segment of game.sessionTrace().segments) {
      for (let at = 0; at < segment.frames; at += 1) {
        replay.replayStep(new Set(segment.buttons) as never);
        frames += 1;
      }
    }
    expect(frames).toBe(game.frame);
    expect(createHash("sha1").update(replay.digest()).digest("hex")).toBe(createHash("sha1").update(game.session.digest()).digest("hex"));
  }, 180_000);

  it("a resume waits for the data before its first replayed tick", async () => {
    const recorded = new FactorySession({ battleScene: "off", gameplaySeed: 4 });
    const player = new RandomPlayer(new Rng(4), new ActionLog(false), "winning");
    for (let frame = 1; frame <= 400; frame += 1) recorded.tick(player.decide(recorded.state), frame);
    const trace = recorded.trace();
    const delayed = delayedStore();
    installRaf();
    const game = mountFactoryGameInternal({ canvas: fakeCanvas(), battleScene: "off", gameplaySeed: 4, resume: trace });
    for (let step = 0; step < 20; step += 1) {
      await sleep();
      pump(17);
    }
    expect(game.frame).toBe(0);
    expect(delayed.loads()).toBe(1);
    delayed.release();
    await sleep();
    await sleep();
    for (let step = 0; step < 60; step += 1) pump(17);
    expect(game.frame).toBeGreaterThanOrEqual(trace.reduce((sum, segment) => sum + segment.frames, 0));
    game.destroy();
  }, 120_000);
});

// esp2: the opponent AI is one subgraph behind factoryAiLiveDriver (a root); its decision policy and viability checker are reached only through it.
// speciesIdleAnim is reached from the three older roots and from the send-out dispatcher (a root).
const ESP2_MOVED_WITH_ROOTS: readonly string[] = ["engine/factoryAiDecisionPolicy.ts", "engine/factoryAiCheckViability.ts", "animation/speciesIdleAnim.ts"];

describe("ldt1: the library build's pre-ready import graph", () => {
  it("none of the deferred JSON is in a synchronously imported chunk; it is one chunk behind dynamic imports, and the audio player stays out too", async () => {
    const result = await build({
      root: ".",
      configFile: false,
      logLevel: "silent",
      define: { __POKEBENCH_ENGINE_BUILD__: JSON.stringify("test"), __POKEBENCH_SPRITE_FILES__: "true", __POKEBENCH_SPRITE_FULL__: "false" },
      plugins: [monPicFilesPlugin(), deferredDataPlugin({ enabled: true, battleCode: true }), battleCodePlugin({ enabled: true })],
      build: {
        write: false,
        target: "es2022",
        minify: false,
        sourcemap: false,
        reportCompressedSize: false,
        assetsInlineLimit,
        lib: { entry: { index: "src/lib.ts" }, formats: ["es"], fileName: (_format, name) => `${name}.js` },
        rollupOptions: { output: { chunkFileNames: "chunks/[name]-[hash].js", manualChunks } },
      },
    });
    const outputs = (Array.isArray(result) ? result : [result]) as Rollup.RollupOutput[];
    const chunks = outputs.flatMap((output) => output.output.filter((item): item is Rollup.OutputChunk => item.type === "chunk"));
    const byName = new Map(chunks.map((chunk) => [chunk.fileName, chunk]));
    const entry = chunks.find((chunk) => chunk.isEntry)!;
    const sync = new Set<string>();
    const walk = (name: string): void => {
      if (sync.has(name)) return;
      sync.add(name);
      for (const next of byName.get(name)!.imports) if (byName.has(next)) walk(next);
    };
    walk(entry.fileName);
    const norm = (id: string): string => id.replaceAll("\\", "/");
    const syncIds = [...sync].flatMap((name) => Object.keys(byName.get(name)!.modules)).map(norm);
    const deferredChunks = chunks.filter((chunk) => /^chunks\/deferred-data-/.test(chunk.fileName));
    expect(deferredChunks).toHaveLength(1);
    const deferredChunk = deferredChunks[0]!;
    expect(sync.has(deferredChunk.fileName)).toBe(false);
    // Every listed file is in the deferred chunk, as the real module (query), and in no other chunk, plain or stubbed away.
    const inDeferred = Object.keys(deferredChunk.modules).map(norm);
    for (const rel of DEFERRED_JSON) {
      expect(inDeferred.some((id) => id.endsWith(`/src/${rel}?deferred-real`)), rel).toBe(true);
      expect(syncIds.some((id) => id.split("?")[0]!.endsWith(`/src/${rel}`)), `${rel} must not be in a pre-ready chunk`).toBe(false);
      for (const chunk of chunks) {
        if (chunk === deferredChunk) continue;
        expect(Object.keys(chunk.modules).some((id) => norm(id).split("?")[0]!.endsWith(`/src/${rel}`)), `${rel} duplicated in ${chunk.fileName}`).toBe(false);
      }
    }
    // The only way in is a dynamic import (the loaders module), and the loaders module itself is not pre-ready either.
    const loaders = chunks.find((chunk) => Object.keys(chunk.modules).some((id) => id.includes("pokebench-deferred-loaders")))!;
    expect(loaders.dynamicImports).toContain(deferredChunk.fileName);
    expect(sync.has(loaders.fileName)).toBe(false);
    expect([...sync].flatMap((name) => byName.get(name)!.dynamicImports)).toContain(loaders.fileName);
    // Nothing else loads before `ready` that should not: the audio player and its data, the deferred stand-ins' source, the lazy store.
    expect(syncIds.filter((id) => /\/src\/audio\/(player|playerAssets)\.ts$|\/assets\/gen\/audio\//.test(id))).toEqual([]);
    expect(syncIds.some((id) => id.endsWith("/src/engine/deferredData.ts"))).toBe(true);

    // esp1: the battle-side engine code (tools/build/battleCode.ts). Its three roots, and so everything only they reach, are in one chunk that only the
    // loaders module imports dynamically; no pre-ready chunk holds a root. A new importer of a root fails here (the root would be pulled into `index`).
    const battleChunks = chunks.filter((chunk) => /^chunks\/_virtual_pokebench-battle-code-/.test(chunk.fileName));
    expect(battleChunks).toHaveLength(1);
    const battleChunk = battleChunks[0]!;
    expect(sync.has(battleChunk.fileName)).toBe(false);
    expect(loaders.dynamicImports).toContain(battleChunk.fileName);
    expect(loaders.code).toContain(BATTLE_CODE_MODULE);
    const inBattle = Object.keys(battleChunk.modules).map(norm);
    for (const rel of BATTLE_CODE_ROOTS) {
      expect(inBattle.some((id) => id.endsWith(`/src/${rel}`)), `${rel} is in the battle-code chunk`).toBe(true);
      expect(syncIds.some((id) => id.endsWith(`/src/${rel}`)), `${rel} must not be in a pre-ready chunk`).toBe(false);
    }
    expect(inBattle.length).toBeGreaterThan(300); // the roots' private subgraph came along (407 modules when measured)
    // Each importer is pre-ready itself (not itself behind the hold) and imports a stub, never the real root.
    for (const rel of BATTLE_CODE_IMPORTERS) {
      expect(syncIds.some((id) => id.endsWith(`/src/${rel}`)), `${rel} is a pre-ready importer`).toBe(true);
      expect(inBattle.some((id) => id.endsWith(`/src/${rel}`)), `${rel} must not be in the battle-code chunk`).toBe(false);
    }
    // esp2: modules that are not roots but only reachable through one move with it (checked by name: the chunk-split stays pinned if an eager importer sneaks in).
    for (const rel of ESP2_MOVED_WITH_ROOTS) {
      expect(inBattle.some((id) => id.endsWith(`/src/${rel}`)), `${rel} is in the battle-code chunk`).toBe(true);
      expect(syncIds.some((id) => id.endsWith(`/src/${rel}`)), `${rel} must not be in a pre-ready chunk`).toBe(false);
    }
    // ldt3: the JSON the roots read at module scope is in the battle-code chunk itself (one download), as the `?deferred-early` module, in no other chunk, and evaluates (publishes)
    // before every root (module execution order of the chunk).
    expect(battleChunk.moduleIds.some((id) => norm(id).includes(EARLY_DATA_MODULE))).toBe(true);
    for (const rel of BATTLE_CODE_JSON) {
      expect(inBattle.some((id) => id.endsWith(`/src/${rel}?deferred-early`)), `${rel} is in the battle-code chunk`).toBe(true);
      expect(syncIds.some((id) => id.split("?")[0]!.endsWith(`/src/${rel}`)), `${rel} must not be in a pre-ready chunk`).toBe(false);
      expect(inDeferred.some((id) => id.split("?")[0]!.endsWith(`/src/${rel}`)), `${rel} must not be in the deferred-data chunk`).toBe(false);
    }
    const publishAt = battleChunk.code.indexOf("publishEarlyDeferredData({");
    expect(publishAt).toBeGreaterThan(0);
    const order = battleChunk.moduleIds.map(norm);
    const publisherAt = order.findIndex((id) => id.includes(EARLY_DATA_MODULE));
    for (const rel of BATTLE_CODE_ROOTS) {
      expect(order.findIndex((id) => id.endsWith(`/src/${rel}`)), `${rel} evaluates after the early data`).toBeGreaterThan(publisherAt);
    }
    // The draft's own pixel helpers stay out of the battle scene module.
    expect(syncIds.some((id) => id.endsWith("/src/engine/spriteAffine.ts"))).toBe(true);
  }, 300_000);
});
