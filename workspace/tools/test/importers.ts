// Which tests/**/*.test.ts (transitively) import a changed file, and a resumable batched runner for them.
//   node --experimental-strip-types tools/test/importers.ts list FILE... [--changed REF] [--src-hops N|--deep]
//   node --experimental-strip-types tools/test/importers.ts run FILE... [--changed REF] [--src-hops N|--deep] [--batch 25] [--timeout 540] [--out DIR] [--retry-failed] [--budget SECONDS]
// Wrapper: tools/test/importers.sh. Doc: docs/cln240-test-gate.md "Importer set".
// Exit codes (run): 0 every batch passed; 1 a batch failed or timed out; 2 usage; 3 --budget reached with batches still to run
//   (last line "BUDGET: k of n batches done; rerun the same command to resume"); 128+N when killed by signal N (below).
// Resume (same --out): a recorded PASS batch is skipped; a recorded FAIL batch is RE-RUN (so fix + the same command turns it green);
//   a batch with no result (killed or timed out mid-run) is re-run. --retry-failed is accepted as a no-op alias (the default now).
// --budget SECONDS: start no new batch once that much wall time has passed since the run began (a running batch is never cut
//   short; it can take up to --timeout more). Resume needs a fixed --out DIR; loop a tool call with
//   `until importers.sh run FILE... --out DIR --budget 480; [ $? -ne 3 ]`. Do not wrap the run in `timeout`.
// SIGTERM / SIGINT / SIGHUP: the runner kills the running batch's process group (the pid it spawned, also written to
//   batch-NN/pid) and exits 143 / 130 / 129 without writing a result for that batch, so a resume re-runs it once.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, normalize, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SCAN_DIRS = ["src", "tests", "tools"];
const SPECIFIER = String.raw`["'](\.{1,2}(?:\/[^"'\n]*)?)["']`;
const IMPORT_RES = [
  new RegExp(String.raw`\b(?:import|export)\b[^;"'` + "`" + String.raw`]*?\bfrom\s*` + SPECIFIER, "g"),
  new RegExp(String.raw`\bimport\s*` + SPECIFIER, "g"),
  new RegExp(String.raw`\b(?:import|require)\s*\(\s*` + SPECIFIER, "g"),
  new RegExp(String.raw`\bvi\s*\.\s*(?:mock|doMock|importActual|importMock|unmock)\s*\(\s*` + SPECIFIER, "g"),
  // A test that runs a tools/ script in a child process (execFileSync(node, [new URL("../tools/x.ts", import.meta.url)...]))
  // depends on everything that script imports; tests/parityMacRoundReplayFixtures.test.ts is the case that hid a round
  // orchestrator regression from dig5's importer set (2026-12-10).
  new RegExp(String.raw`\bnew\s+URL\s*\(\s*` + SPECIFIER + String.raw`\s*,\s*import\.meta\.url`, "g"),
];
const TS_FILE = /\.(?:ts|tsx|mts|cts)$/;

function walk(root: string, dir: string, out: string[]): void {
  const abs = join(root, dir);
  if (!existsSync(abs)) return;
  for (const entry of readdirSync(abs, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) walk(root, rel, out);
    else if (entry.isFile() && TS_FILE.test(entry.name)) out.push(rel);
  }
}

function stripComments(text: string): string {
  return text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^[ \t]*\/\/.*$/gm, "");
}

export function importSpecifiers(text: string): string[] {
  const code = stripComments(text);
  const found = new Set<string>();
  for (const re of IMPORT_RES) for (const m of code.matchAll(re)) found.add(m[1]);
  return [...found];
}

function isFile(root: string, rel: string): boolean {
  const abs = join(root, rel);
  return existsSync(abs) && !readdirOrNull(abs);
}
function readdirOrNull(abs: string): boolean {
  try {
    readdirSync(abs);
    return true;
  } catch {
    return false;
  }
}

// Bundler-style resolution: exact file, then .ts/.tsx/.d.ts/.js-to-.ts swap, then directory index.
export function resolveSpecifier(root: string, from: string, spec: string): string | undefined {
  const target = normalize(join(dirname(from), spec)).split("\\").join("/");
  if (target.startsWith("..")) return undefined;
  const candidates = [target];
  const swapped = target.replace(/\.(m?)js$/, ".$1ts");
  if (swapped !== target) candidates.push(swapped);
  for (const ext of [".ts", ".tsx", ".mts", ".json"]) candidates.push(target + ext);
  for (const idx of ["index.ts", "index.tsx"]) candidates.push(`${target}/${idx}`);
  return candidates.find((c) => isFile(root, c));
}

// A quoted "name.ts" string in a tests/ or tools/ file counts as a reference to a changed file with that basename: tests that
// read src by path (readFileSync(join("src", "engine", "x.ts"))) are invisible to the import scan otherwise.
const QUOTED_TS = /["'`](?:[\w.@-]+\/)*([\w.-]+\.ts)["'`]/g;

export interface ImportGraph {
  tests: string[];
  importedBy: Map<string, Set<string>>;
  mentionedBy: Map<string, Set<string>>;
}

export function buildGraph(root: string): ImportGraph {
  const files: string[] = [];
  for (const dir of SCAN_DIRS) walk(root, dir, files);
  const importedBy = new Map<string, Set<string>>();
  const mentionedBy = new Map<string, Set<string>>();
  for (const file of files) {
    const text = readFileSync(join(root, file), "utf8");
    if (!file.startsWith("src/")) {
      for (const m of stripComments(text).matchAll(QUOTED_TS)) {
        let set = mentionedBy.get(m[1]);
        if (!set) mentionedBy.set(m[1], (set = new Set()));
        set.add(file);
      }
    }
    for (const spec of importSpecifiers(text)) {
      const resolved = resolveSpecifier(root, file, spec);
      if (!resolved) continue;
      let set = importedBy.get(resolved);
      if (!set) importedBy.set(resolved, (set = new Set()));
      set.add(file);
    }
  }
  return { tests: files.filter((f) => f.startsWith("tests/") && f.endsWith(".test.ts")), importedBy, mentionedBy };
}

// Every tests/**/*.test.ts that is, or imports, any of `changed` (paths relative to root). Importers are followed
// through tests/ and tools/ modules freely, and through at most `srcHops` chained src/ importers (default 1: a test that
// imports a src file which itself imports a changed file). The full closure (Infinity) runs through src hubs such as
// factorySession.ts and is over half the suite.
export function importersOf(graph: ImportGraph, changed: string[], srcHops = 1): string[] {
  const hops = new Map<string, number>(changed.map((f) => [f, 0]));
  const changedSet = new Set(changed);
  const queue = [...changed];
  while (queue.length) {
    const node = queue.pop()!;
    const base = node.slice(node.lastIndexOf("/") + 1);
    for (const parent of [...(graph.importedBy.get(node) ?? []), ...(changedSet.has(node) ? graph.mentionedBy.get(base) ?? [] : [])]) {
      const next = hops.get(node)! + (parent.startsWith("src/") ? 1 : 0);
      if (next > srcHops || next >= (hops.get(parent) ?? Infinity)) continue;
      hops.set(parent, next);
      queue.push(parent);
    }
  }
  return graph.tests.filter((t) => hops.has(t)).sort();
}

function usage(message: string): never {
  console.error(`importers: ${message}\nusage: importers.sh list|run FILE... [--changed REF] [--src-hops N|--deep] [--batch N] [--timeout SEC] [--out DIR] [--budget SEC] [--retry-failed (no-op: a resume always re-runs FAILed batches)]`);
  process.exit(2);
}

interface BatchResult {
  files: string[];
  status: "pass" | "fail";
  failedFiles: string[];
  extraFiles: string[];
  seconds: number;
}

const BUDGET_EXIT = 3;
let activeBatchPid: number | undefined;
for (const [signal, code] of [["SIGTERM", 143], ["SIGINT", 130], ["SIGHUP", 129]] as const) {
  process.on(signal, () => {
    if (activeBatchPid !== undefined) {
      try {
        process.kill(-activeBatchPid, "SIGKILL");
      } catch {
        /* already gone */
      }
    }
    process.exit(code);
  });
}

function runBatch(root: string, files: string[], timeoutSec: number, jsonOut: string, logPath: string, pidPath: string): Promise<{ timedOut: boolean; code: number | null }> {
  const workers = process.env.POKEBENCH_VITEST_MAX_WORKERS || "2";
  // Absolute paths: vitest file args are substring filters, so a relative path can match a second file.
  const args = ["vitest", "run", "--no-watch", "--pool=forks", "--testTimeout=20000", "--reporter=json", `--outputFile=${jsonOut}`, ...files.map((f) => join(root, f))];
  return new Promise((done) => {
    const log: Buffer[] = [];
    const child = spawn("npx", args, {
      cwd: root,
      detached: true,
      env: { ...process.env, POKEBENCH_VITEST_MAX_WORKERS: workers, NODE_OPTIONS: process.env.NODE_OPTIONS ?? "--max-old-space-size=8192" },
      stdio: ["ignore", "pipe", "pipe"],
    });
    activeBatchPid = child.pid;
    writeFileSync(pidPath, `${child.pid}\n`);
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      try {
        process.kill(-child.pid!, "SIGKILL");
      } catch {
        /* already gone */
      }
    }, timeoutSec * 1000);
    child.stdout.on("data", (d: Buffer) => log.push(d));
    child.stderr.on("data", (d: Buffer) => log.push(d));
    child.on("close", (code) => {
      clearTimeout(timer);
      activeBatchPid = undefined;
      writeFileSync(logPath, Buffer.concat(log).toString("utf8").slice(-200_000));
      done({ timedOut, code });
    });
  });
}

async function run(root: string, tests: string[], batchSize: number, timeoutSec: number, outDir: string, budgetSec: number): Promise<number> {
  mkdirSync(outDir, { recursive: true });
  const runStarted = Date.now();
  const batches: string[][] = [];
  for (let i = 0; i < tests.length; i += batchSize) batches.push(tests.slice(i, i + batchSize));
  const doneCount = (): number =>
    batches.filter((files, i) => {
      const resultPath = join(outDir, `batch-${String(i).padStart(2, "0")}`, "result.json");
      return existsSync(resultPath) && (JSON.parse(readFileSync(resultPath, "utf8")) as BatchResult).files.join("\n") === files.join("\n");
    }).length;
  const failing: string[] = [];
  let bad = 0;
  let retried = 0;
  for (let i = 0; i < batches.length; i++) {
    const name = `batch-${String(i).padStart(2, "0")}`;
    const dir = join(outDir, name);
    mkdirSync(dir, { recursive: true });
    const resultPath = join(dir, "result.json");
    const label = `${name} (${batches[i].length} files)`;
    if (existsSync(resultPath)) {
      const prior = JSON.parse(readFileSync(resultPath, "utf8")) as BatchResult;
      const same = prior.files.join("\n") === batches[i].join("\n");
      if (same && prior.status === "pass") {
        console.log(`${label}: PASS (resumed, ${prior.seconds}s)`);
        continue;
      }
      if (same) retried++;
    }
    if (Date.now() - runStarted >= budgetSec * 1000) {
      if (bad) console.log(`FAIL so far: ${bad} batches failed; files: ${failing.join(" ")}`);
      console.log(`BUDGET: ${doneCount()} of ${batches.length} batches done; rerun the same command to resume`);
      return BUDGET_EXIT;
    }
    const started = Date.now();
    const jsonOut = join(dir, "vitest.json");
    rmSync(jsonOut, { force: true });
    const { timedOut, code } = await runBatch(root, batches[i], timeoutSec, jsonOut, join(dir, "log.txt"), join(dir, "pid"));
    const seconds = Math.round((Date.now() - started) / 1000);
    if (timedOut) {
      console.log(`${label}: TIMEOUT after ${timeoutSec}s (no result written; rerun resumes here)`);
      bad++;
      failing.push(...batches[i].map((f) => `${f} (batch timed out)`));
      continue;
    }
    let failedFiles: string[] = [];
    let extraFiles: string[] = [];
    let parsed = false;
    if (existsSync(jsonOut)) {
      try {
        const json = JSON.parse(readFileSync(jsonOut, "utf8")) as { testResults: { name: string; status: string }[] };
        const ran = new Map(json.testResults.map((r) => [relative(root, r.name).split("\\").join("/"), r.status]));
        const wanted = new Set(batches[i]);
        failedFiles = batches[i].filter((f) => ran.get(f) !== "passed");
        extraFiles = [...ran.keys()].filter((f) => !wanted.has(f));
        parsed = true;
      } catch {
        /* fall through to exit code */
      }
    }
    if (!parsed) failedFiles = batches[i].slice();
    const status: "pass" | "fail" = code === 0 && failedFiles.length === 0 ? "pass" : "fail";
    const result: BatchResult = { files: batches[i], status, failedFiles, extraFiles, seconds };
    writeFileSync(resultPath, JSON.stringify(result, null, 2));
    console.log(`${label}: ${status.toUpperCase()} (${seconds}s)${extraFiles.length ? ` EXTRA FILES RAN: ${extraFiles.join(" ")}` : ""}${failedFiles.length ? ` failing: ${failedFiles.join(" ")}` : ""}`);
    if (status === "fail") {
      bad++;
      failing.push(...failedFiles);
    }
  }
  const retriedNote = retried ? `, ${retried} previously failed batch${retried === 1 ? "" : "es"} re-run` : "";
  if (bad === 0) console.log(`PASS: ${tests.length} files in ${batches.length} batches, 0 failed${retriedNote} (results in ${outDir})`);
  else console.log(`FAIL: ${bad} of ${batches.length} batches failed${retriedNote}; files: ${failing.join(" ")}`);
  return bad === 0 ? 0 : 1;
}

async function main(): Promise<void> {
  const [cmd, ...rest] = process.argv.slice(2);
  if (cmd !== "list" && cmd !== "run") usage("first argument must be list or run");
  const root = process.cwd();
  const files: string[] = [];
  let changedRef: string | undefined;
  let batchSize = 25;
  let timeoutSec = 540;
  let outDir = "";
  let budgetSec = Infinity;
  let srcHops = 1;
  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i];
    if (arg === "--changed") changedRef = rest[++i] ?? usage("--changed needs a REF");
    else if (arg === "--batch") batchSize = Number(rest[++i]);
    else if (arg === "--timeout") timeoutSec = Number(rest[++i]);
    else if (arg === "--out") outDir = rest[++i] ?? usage("--out needs a DIR");
    else if (arg === "--retry-failed") continue; // no-op alias: a resume always re-runs FAILed batches
    else if (arg === "--budget") budgetSec = Number(rest[++i]);
    else if (arg === "--src-hops") srcHops = Number(rest[++i]);
    else if (arg === "--deep") srcHops = Infinity;
    else if (arg.startsWith("--")) usage(`unknown option ${arg}`);
    else files.push(relative(root, resolve(root, arg)).split("\\").join("/"));
  }
  if (!(batchSize >= 1) || !(timeoutSec >= 1)) usage("--batch and --timeout must be positive numbers");
  if (!(budgetSec > 0)) usage("--budget must be a positive number of seconds");
  if (changedRef) {
    const diff = spawnSync("git", ["diff", "--name-only", changedRef, "--", "src", "tools", "tests"], { cwd: root, encoding: "utf8" });
    if (diff.status !== 0) usage(`git diff failed: ${diff.stderr}`);
    files.push(...diff.stdout.split("\n").filter(Boolean));
  }
  if (!files.length) usage("no FILE given (and --changed found nothing)");
  const missing = files.filter((f) => !existsSync(join(root, f)));
  const present = files.filter((f) => existsSync(join(root, f)));
  if (missing.length) console.error(`importers: note: not on disk (deleted?), importers of their former path are still listed: ${missing.join(" ")}`);
  const tests = importersOf(buildGraph(root), [...new Set(present.concat(missing))], srcHops);
  if (cmd === "list") {
    if (tests.length) console.log(tests.join("\n"));
    return;
  }
  if (!tests.length) {
    console.log("PASS: no importing tests");
    return;
  }
  process.exit(await run(root, tests, batchSize, timeoutSec, outDir || join(root, ".integration", "importers", `run-${new Date().toISOString().replace(/[:.]/g, "-")}`), budgetSec));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
