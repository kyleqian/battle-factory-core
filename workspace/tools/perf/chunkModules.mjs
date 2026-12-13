/**
 * esp1: what is inside each chunk of the browser library build? Runs the lib config in memory (write:false) with a capture plugin and, per chunk,
 * lists every module's rendered bytes plus a gzip -9 / brotli q9 estimate of the esbuild-minified code (each module compressed alone, scaled so the chunk's modules sum
 * to the chunk's real gzip / brotli size). Output: JSON with chunks[], modules[] (chunk, id, rendered, gz, br) and a printed per-chunk / per-directory table.
 *   node tools/perf/chunkModules.mjs [--chunk index] [--out FILE] [--top 30] [--config vite.lib.config.ts]
 */
import { writeFileSync } from "node:fs";
import { gzipSync, brotliCompressSync, constants } from "node:zlib";
import { build } from "vite";
import { transformSync } from "esbuild";

const args = process.argv.slice(2);
const flag = (name, fallback) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : fallback);
const wantChunk = flag("chunk", "index");
const out = flag("out", null);
const top = Number(flag("top", "30"));
const configFile = flag("config", "vite.lib.config.ts");

const captured = [];
const graph = {};
const capture = {
  name: "esp1-capture",
  buildEnd() {
    for (const id of this.getModuleIds()) {
      const info = this.getModuleInfo(id);
      graph[id.replace(/^.*\/workspace\//, "")] = { imports: info.importedIds.map((x) => x.replace(/^.*\/workspace\//, "")), dynamic: info.dynamicallyImportedIds.map((x) => x.replace(/^.*\/workspace\//, "")) };
    }
  },
  generateBundle(_options, bundle) {
    for (const item of Object.values(bundle)) {
      if (item.type !== "chunk") continue;
      captured.push({
        fileName: item.fileName,
        name: item.name,
        isEntry: item.isEntry,
        isDynamicEntry: item.isDynamicEntry,
        code: item.code,
        imports: item.imports,
        dynamicImports: item.dynamicImports,
        modules: Object.entries(item.modules).map(([id, m]) => ({ id, rendered: m.renderedLength, code: m.code ?? "" })),
      });
    }
  },
};

await build({ configFile, logLevel: "warn", plugins: [capture], build: { write: false, reportCompressedSize: false } });

// The website minifies the package (tools/perf/loadTime.mjs does the same), so sizes are of esbuild-minified code.
const min = (s) => { try { return transformSync(s, { minify: true, format: "esm", target: "es2022", legalComments: "none" }).code; } catch { return s; } };
const gz = (s) => gzipSync(Buffer.from(s), { level: 9 }).length;
const br = (s) => brotliCompressSync(Buffer.from(s), { params: { [constants.BROTLI_PARAM_QUALITY]: 9, [constants.BROTLI_PARAM_SIZE_HINT]: s.length } }).length;
const rel = (id) => id.replace(/^.*\/workspace\//, "").replace(/^.*\/node_modules\//, "node_modules/");
const dirOf = (id) => {
  const r = rel(id.replace(/\?.*$/, ""));
  if (r.startsWith("node_modules/")) return "node_modules";
  if (r.startsWith("\0") || !r.includes("/")) return "(virtual/root)";
  const parts = r.split("/");
  if (parts[0] !== "src") return parts[0];
  return parts.length <= 2 ? "src" : `src/${parts[1]}`;
};

const chunks = [];
const modules = [];
for (const c of captured) {
  const chunkMin = min(c.code);
  const chunkGz = gz(chunkMin);
  const chunkBr = br(chunkMin);
  const rows = c.modules.filter((m) => m.rendered > 0).map((m) => ({ chunk: c.fileName, id: rel(m.id), dir: dirOf(m.id), rendered: m.rendered, gzRaw: gz(min(m.code)), brRaw: br(min(m.code)) }));
  const sumGz = rows.reduce((a, r) => a + r.gzRaw, 0) || 1;
  const sumBr = rows.reduce((a, r) => a + r.brRaw, 0) || 1;
  for (const r of rows) {
    r.gz = (r.gzRaw * chunkGz) / sumGz;
    r.br = (r.brRaw * chunkBr) / sumBr;
    modules.push(r);
  }
  chunks.push({ fileName: c.fileName, name: c.name, isEntry: c.isEntry, isDynamicEntry: c.isDynamicEntry, bytes: c.code.length, minBytes: chunkMin.length, gz: chunkGz, br: chunkBr, modules: rows.length, imports: c.imports, dynamicImports: c.dynamicImports });
}

const kib = (n) => (n / 1024).toFixed(1).padStart(8);
console.log("chunk".padEnd(48), "raw KiB".padStart(9), "min KiB".padStart(8), "gz KiB".padStart(8), "br KiB".padStart(8), "modules");
for (const c of chunks.sort((a, b) => b.bytes - a.bytes)) console.log(c.fileName.padEnd(48), kib(c.bytes), kib(c.minBytes), kib(c.gz), kib(c.br), String(c.modules).padStart(5));

const sel = modules.filter((m) => m.chunk.replace(/^chunks\//, "").replace(/-[\w-]{8}\.js$/, "").replace(/\.js$/, "") === wantChunk);
const tot = (rows, k) => rows.reduce((a, r) => a + r[k], 0);
console.log(`\nchunk "${wantChunk}": ${sel.length} modules, rendered ${(tot(sel, "rendered") / 1024).toFixed(1)} KiB, gz est ${(tot(sel, "gz") / 1024).toFixed(1)} KiB, br est ${(tot(sel, "br") / 1024).toFixed(1)} KiB`);
console.log(`\nTop ${top} modules by gzip estimate`);
for (const m of [...sel].sort((a, b) => b.gz - a.gz).slice(0, top)) console.log(kib(m.rendered), kib(m.gz), kib(m.br), " ", m.id);
const byDir = new Map();
for (const m of sel) {
  const d = byDir.get(m.dir) ?? { dir: m.dir, rendered: 0, gz: 0, br: 0, n: 0 };
  d.rendered += m.rendered; d.gz += m.gz; d.br += m.br; d.n += 1;
  byDir.set(m.dir, d);
}
console.log("\nPer directory");
for (const d of [...byDir.values()].sort((a, b) => b.gz - a.gz)) console.log(kib(d.rendered), kib(d.gz), kib(d.br), String(d.n).padStart(5), " ", d.dir);
if (out) writeFileSync(out, JSON.stringify({ chunks, modules, graph }, null, 1));
