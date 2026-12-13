// ldt1: the generated JSON a library build keeps out of the files that load before `ready` (tools/build/deferredData.ts lists them). In such a
// build every import of a listed file is a `deferredJson` stub: a live view that forwards each read to the installed source, like lazyAnimAsset.
// A host (the lib) installs a source whose files arrive right after `ready`; a read before that throws DeferredDataPending and the loop holds
// (deferredDataStore.ts, lib.ts). No JSON import and no side effect: the headless graph never reaches this module.

/** Thrown by a read of a deferred file that has not arrived. The lib loop catches it (or sees `takeMissed`) and holds. */
export class DeferredDataPending extends Error {
  override readonly name = "DeferredDataPending";
  readonly file: string;
  constructor(file: string) {
    super(`deferred data ${file} has not loaded`);
    this.file = file;
  }
}

export interface DeferredDataSource {
  /** The parsed file (path relative to src/); throws DeferredDataPending when it has not arrived. */
  get(file: string): object;
}

let installed: DeferredDataSource | undefined;

export function installDeferredData(source: DeferredDataSource): void {
  installed = source;
}

/** The installed source (the lib tells a store's own source apart by identity). */
export function installedDeferredData(): DeferredDataSource | undefined {
  return installed;
}

function read(file: string): object {
  if (installed === undefined) throw new Error(`deferred data ${file} read before a source was installed`);
  return installed.get(file);
}

/** The module value of a deferred JSON file. `isArray` gives the stand-in the right shape (Array.isArray, length). */
export function deferredJson<T extends object>(file: string, isArray = false): T {
  const target = (): T => read(file) as T;
  return new Proxy((isArray ? [] : {}) as T, {
    get: (_unused, key) => Reflect.get(target(), key),
    has: (_unused, key) => Reflect.has(target(), key),
    ownKeys: () => Reflect.ownKeys(target()),
    getOwnPropertyDescriptor: (_unused, key) => {
      const real = target();
      const descriptor = Reflect.getOwnPropertyDescriptor(real, key);
      if (descriptor === undefined) return undefined;
      // An array's own `length` is non-configurable on the stand-in, so it must be reported as such.
      return { value: Reflect.get(real, key), writable: true, enumerable: descriptor.enumerable, configurable: !(isArray && key === "length") };
    },
  });
}
