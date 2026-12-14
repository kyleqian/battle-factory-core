// ldt1: the browser's provider of the deferred JSON (deferredData.ts): one load of the `deferred-data` chunk, started by `start()` (the lib calls it
// right after `ready`, or earlier when the first screen already needs it) and awaited by the loop's hold. Same shape as the other stores
// (animAssetStore.ts): a read before arrival records the miss, starts the load and throws DeferredDataPending; one retry, then a sticky failure.
// No JSON import and no side effect: the headless graph never reaches this module.
import { DeferredDataPending, type DeferredDataSource } from "./deferredData.ts";

export interface DeferredDataStore {
  readonly source: DeferredDataSource;
  readonly loaded: boolean;
  /** Starts the load (once). */
  start(): void;
  /** Resolves when every file has arrived (starting the load); rejects with the load error after one retry. */
  whenLoaded(): Promise<void>;
  /** True when a read hit an unloaded file since the last call (cleared by the call), even if a `catch` swallowed the throw. */
  takeMissed(): boolean;
  readonly failure: Error | null;
}

export interface DeferredDataStoreOptions {
  /** Every listed file, parsed, by path relative to src/. `publish` makes a part of them readable early (see loadDeferredFiles). */
  load(publish: (early: Record<string, object>) => void): Promise<Record<string, object>>;
}

/**
 * ldt2: loads every entry of the loaders module (tools/build/deferredData.ts). The JSON files arrive first and in parallel and are published (readable, though the
 * store is not `loaded` yet); only then are the `virtual:` entries (the battle-side code) imported: its modules read some of the JSON at module scope, so its chunk
 * must not be evaluated before the data is readable.
 */
export async function loadDeferredFiles(
  loaders: Readonly<Record<string, () => Promise<{ default: object }>>>,
  publish: (early: Record<string, object>) => void,
): Promise<Record<string, object>> {
  const entries = Object.entries(loaders);
  const loadAll = (list: typeof entries) => Promise.all(list.map(async ([file, load]) => [file, (await load()).default] as const));
  const data = await loadAll(entries.filter(([file]) => !file.startsWith("virtual:")));
  publish(Object.fromEntries(data));
  const code = await loadAll(entries.filter(([file]) => file.startsWith("virtual:")));
  return Object.fromEntries([...data, ...code]);
}

export function createDeferredDataStore(options: DeferredDataStoreOptions): DeferredDataStore {
  let files: Record<string, object> | undefined;
  let early: Record<string, object> | undefined;
  let promise: Promise<void> | undefined;
  let missed = false;
  let failure: Error | null = null;

  function attempt(count: number): Promise<void> {
    early = undefined;
    return options.load((part) => {
      early = part;
    }).then(
      (loaded) => {
        files = loaded;
      },
      (error: unknown) => {
        if (count < 1) return attempt(count + 1);
        failure ??= new Error(`deferred data failed to load: ${error instanceof Error ? error.message : String(error)}`);
        throw failure;
      },
    );
  }

  function start(): Promise<void> {
    if (promise === undefined) {
      promise = attempt(0);
      promise.catch(() => undefined);
    }
    return promise;
  }

  return {
    source: {
      get(file) {
        const value = files?.[file] ?? early?.[file];
        if (value !== undefined) return value;
        if (files !== undefined) throw new Error(`deferred data ${file} is not in the loaded set`);
        missed = true;
        if (failure === null) start();
        throw new DeferredDataPending(file);
      },
    },
    get loaded() {
      return files !== undefined;
    },
    start() {
      if (failure === null) start();
    },
    whenLoaded: start,
    takeMissed() {
      const was = missed;
      missed = false;
      return was;
    },
    get failure() {
      return failure;
    },
  };
}

let current: DeferredDataStore | undefined;

/** The shared store of this page; created once. */
export function sharedDeferredDataStore(create: () => DeferredDataStore): DeferredDataStore {
  current ??= create();
  return current;
}

/** The shared store when `source` (the installed source) is its own, else undefined. */
export function activeDeferredDataStore(source: DeferredDataSource | undefined): DeferredDataStore | undefined {
  return current !== undefined && source === current.source ? current : undefined;
}

/** Test seam: forget the shared store. */
export function resetSharedDeferredDataStore(): void {
  current = undefined;
}
