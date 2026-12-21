// rpa8b: the engine's rental screen rendered at each advance of a ROM drive's press schedule (draftActionFrames.ts), as raw RGB888 files (NNNN.rgb, advance since the start), for
// tools/integration/draftPixelCompare.py against the ROM's framebuffers (romRoundDriver.py with RPA8B_FRAME_DIR set).
// Usage: draftPixelFrames.ts DRIVE.json OUTDIR
import "../../src/engine/monPicPixelsInstall.ts";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { render } from "../../src/engine/core.ts";
import { measureEngineDraftAction } from "./draftActionFrames.ts";
import type { DraftActionOption } from "./draftMenuReplay.ts";

const [driveFile, outDir] = [process.argv[2]!, process.argv[3]!];
const drive = JSON.parse(readFileSync(driveFile, "utf8"));
const rec = (drive.battles as { between?: { draftMenu?: Record<string, any> } }[]).map((b) => b.between?.draftMenu).find((d) => d !== undefined && d.presses !== undefined)!;
const option = (rec.variant === "decline" ? { round: rec.round, variant: "decline", via: rec.via }
  : rec.variant === "refuse" ? { round: rec.round, variant: "refuse", slot: rec.slot ?? null, stage: rec.stage === true }
  : { round: rec.round, variant: "noop", keys: rec.keys, rents: rec.rents }) as unknown as DraftActionOption;
mkdirSync(outDir, { recursive: true });
let size = 0;
const engine = measureEngineDraftAction(option, { rentalMons: rec.rentalMons, rngStart: rec.rngStart, presses: rec.presses, keyRows: rec.keyRows ?? [] }, (t, st) => {
  const fb = render(st);
  size = fb.length;
  writeFileSync(`${outDir}/${String(t).padStart(4, "0")}.rgb`, fb);
});
writeFileSync(`${outDir}/engine.json`, JSON.stringify({ size, ballTrace: engine.ballTrace, ready: engine.ready, sent: engine.sent }));
console.log(JSON.stringify({ size, frames: engine.ballTrace.length }));
