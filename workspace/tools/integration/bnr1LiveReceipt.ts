// bnr1: two fresh direct-mGBA runs per Bone Rush (198) fixture against the production live renderer -> tools/integration/fixtures/bnr1-live-receipt.json.
// usage: node --experimental-strip-types --no-warnings tools/integration/bnr1LiveReceipt.ts OUT.json fixture.json...
import { readFileSync, writeFileSync } from "node:fs";
import { verifyLiveAdapterFramebuffer } from "./liveAdapterFramebuffer.ts";

const [outPath, ...paths] = process.argv.slice(2);
const receipt: Record<string, unknown> = {
  schema: "bnr1-live-receipt/v1",
  note: "Fresh direct-mGBA poisonFangProbe.py 198 runs (2 per fixture, digests identical) against the production live renderer; live = sha256 of the rendered RGBA row, source = sha256 of the ROM RGB frame; every row 0 px. Fixtures: hit 1 (message banner) and hits 2 / 3 (blank message window, requestFields.turn) per orientation.",
};
let failed = false;
for (const path of paths) {
  const runs = verifyLiveAdapterFramebuffer(path);
  const first = runs[0]!;
  const comparisons = (JSON.parse(readFileSync(`${first.scratch}/live-comparison.json`, "utf8")) as { comparisons: { age: number; frame: number; residualPixels: number; source: string; live: string }[] }).comparisons;
  const ok = runs.every((r) => r.digest === first.digest && r.exactRows === r.rows && r.expectedDuration === r.rows);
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
