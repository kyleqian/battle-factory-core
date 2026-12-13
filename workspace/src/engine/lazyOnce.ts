// ldt1: a module-scope table built from generated JSON on first use instead of at import, so the browser library can fetch that JSON after `ready`
// (deferredData.ts). The value is built once and is what the eager `const` held.
export function lazyOnce<T>(build: () => T): () => T {
  let value: T | undefined;
  let built = false;
  return () => {
    if (!built) {
      value = build();
      built = true;
    }
    return value as T;
  };
}
