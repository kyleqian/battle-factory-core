// ldt1: node module hooks for tools/perf/deferredReadProbe.mjs. Every `src/**/*.json` module is replaced by a stub that re-exports the real file
// behind a recording Proxy (`globalThis.__LDT1_PROBE__.read(name)` on the first read of each file); the data itself is unchanged.
import { fileURLToPath } from "node:url";

export async function load(url, context, nextLoad) {
  const bare = url.split("?")[0];
  if (!bare.startsWith("file://") || !bare.endsWith(".json") || !bare.includes("/src/") || url.endsWith("?real")) return nextLoad(url, context);
  const name = fileURLToPath(bare).replace(/^.*\/src\//, "src/");
  const source = `import real from ${JSON.stringify(`${bare}?real`)} with { type: "json" };
const note = () => globalThis.__LDT1_PROBE__?.read(${JSON.stringify(name)});
export default new Proxy(real, {
  get: (t, k) => (note(), Reflect.get(t, k)),
  has: (t, k) => (note(), Reflect.has(t, k)),
  ownKeys: (t) => (note(), Reflect.ownKeys(t)),
  getOwnPropertyDescriptor: (t, k) => (note(), Reflect.getOwnPropertyDescriptor(t, k)),
});`;
  return { format: "module", source, shortCircuit: true };
}
