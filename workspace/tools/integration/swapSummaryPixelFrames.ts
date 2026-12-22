// rpa23b: the engine's swap SUMMARY rendered at each advance of a ROM drive's key schedule (romRoundDriver.py with RPA23B_FRAME_DIR set), as raw RGBA files (NNNN.rgb, advance since the A on SUMMARY),
// for tools/integration/swapSummaryPixelCompare.py against the ROM's framebuffers.
// Usage: swapSummaryPixelFrames.ts DRIVE.json ENGINE.json OUTDIR [FRAMES]
import "../../src/engine/monPicPixelsInstall.ts";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { renderEngineSwapSummary } from "./swapScreenFrames.ts";
import { romKeyPresses } from "./draftSummaryReplay.ts";

const [driveFile, engineFile, outDir] = [process.argv[2]!, process.argv[3]!, process.argv[4]!];
const drive = JSON.parse(readFileSync(driveFile, "utf8"));
const engine = JSON.parse(readFileSync(engineFile, "utf8"));
const sum = drive.battles[0].between.screens.summary;
const records = engine.battles[0].screens.summary.rentalRecords;
const keys = romKeyPresses(sum).map((k) => ({ key: k.key, at: k.at }));
const frames = Number(process.argv[5] ?? sum.bFrame - sum.aFrame);
mkdirSync(outDir, { recursive: true });
renderEngineSwapSummary(keys, frames, sum.slot, records, (t, fb) => writeFileSync(`${outDir}/${String(t).padStart(4, "0")}.rgb`, fb));
console.log(JSON.stringify({ frames, keys }));
