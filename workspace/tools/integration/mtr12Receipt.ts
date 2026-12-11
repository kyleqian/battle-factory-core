// mtr12: two fresh direct-mGBA runs per fixture of a METRONOME-only move against the production live renderer -> tools/integration/fixtures/mtr12-<name>-live-receipt.json.
// usage: node --experimental-strip-types --no-warnings tools/integration/mtr12Receipt.ts <name> OUT.json fixture.json...
import { readFileSync, writeFileSync } from "node:fs";
import { verifyLiveAdapterFramebuffer } from "./liveAdapterFramebuffer.ts";

const [name, outPath, ...paths] = process.argv.slice(2);
const receipt: Record<string, unknown> = {
  schema: `mtr12-${name}-live-receipt/v1`,
  note: "Fresh direct-mGBA poisonFangProbe.py runs (2 per fixture, digests identical) against the production live renderer; live = sha256 of the rendered RGBA row, source = sha256 of the ROM RGB frame; every row 0 px.",
};
let failed = false;
for (const path of paths) {
  const runs = verifyLiveAdapterFramebuffer(path);
  const first = runs[0]!;
  const comparisons = (JSON.parse(readFileSync(`${first.scratch}/live-comparison.json`, "utf8")) as { comparisons: { age: number; frame: number; residualPixels: number; source: string; live: string }[] }).comparisons;
  const ok = runs.every((r) => r.digest === first.digest && r.exactRows === r.rows && r.expectedDuration === r.rows + r.ageOffset);
  if (!ok) failed = true;
  console.log(path, runs.map((r) => `${r.exactRows}/${r.rows} ${r.residualPixels}px`).join(" | "), ok ? "OK" : "FAIL");
  receipt[path] = {
    rows: first.rows, exactRows: first.exactRows, residualPixels: first.residualPixels, expectedDuration: first.expectedDuration,
    freshRuns: runs.length, digest: first.digest, identical: runs.every((r) => r.digest === first.digest),
    frames: comparisons.map((c) => [c.age, c.frame, c.residualPixels, c.source, c.live]),
  };
}
writeFileSync(outPath!, JSON.stringify(receipt, null, 1) + "\n");
if (failed) process.exitCode = 1;
