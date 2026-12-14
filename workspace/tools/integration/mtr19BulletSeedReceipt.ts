// mtr19-bulletseed: two fresh direct-mGBA runs per Bullet Seed (331) fixture against the production live renderer -> tools/integration/fixtures/mtr19-bulletseed-live-receipt.json.
// usage (an existing OUT.json is extended, so each fixture can be run in its own call): node --experimental-strip-types --no-warnings tools/integration/mtr19BulletSeedReceipt.ts OUT.json fixture.json...
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { verifyLiveAdapterFramebuffer } from "./liveAdapterFramebuffer.ts";

const [outPath, ...paths] = process.argv.slice(2);
const receipt: Record<string, unknown> = existsSync(outPath!) ? JSON.parse(readFileSync(outPath!, "utf8")) : {
  schema: "mtr19-bulletseed-live-receipt/v1",
  note: "Fresh direct-mGBA poisonFangProbe.py 331 runs (2 per fixture, digests identical) against the production live renderer; live = sha256 of the rendered RGBA row, source = sha256 of the ROM RGB frame; every row 0 px; the words are the pinned presentationRngActivation draw plan (D3 faithful random).",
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
