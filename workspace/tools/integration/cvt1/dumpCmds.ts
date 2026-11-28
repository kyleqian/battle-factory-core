// cvt1: print every presentation command of a battle lab with its full command JSON (message ids, provenance-free) and the segment's event list.
//   ENGINE_RNG_SEED=n node --experimental-strip-types --no-warnings tools/integration/cvt1/dumpCmds.ts <lab-name> [--scene on|off]
import "../../../src/engine/monPicPixelsInstall.ts";
import { readFileSync } from "node:fs";
import { createInitialState, tick } from "../../../src/engine/core.ts";
import { traceAdvances } from "../../compare/traceReplay.ts";

const [arg, ...flags] = process.argv.slice(2) as [string, ...string[]];
const name = arg.split("/").pop()!.replace(/\.json$/, "");
const lab = JSON.parse(readFileSync(new URL(`../../battle-lab/${name}.json`, import.meta.url), "utf8"));
const scene: "on" | "off" = flags.indexOf("--scene") >= 0 ? (flags[flags.indexOf("--scene") + 1] as "on" | "off") : lab.profile === "battle-scene-on" ? "on" : "off";
const { labBackedStage } = (await import("../../compare/appTrace.ts")) as any;
let state: any = createInitialState({ appRoute: "generated-orchestrator", battleScene: scene });
state = labBackedStage(`${name}.json`, state, process.env.ENGINE_RNG_SEED === undefined ? undefined : Number(process.env.ENGINE_RNG_SEED), scene, true);
let last = ""; let dumped = false;
for (const advance of traceAdvances(lab.trace.segments)) {
  state = tick(state, advance.buttons);
  const res: any = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
  const cmd = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
  const key = cmd === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
  if (key !== last) {
    last = key;
    if (key !== "") console.log(state.frame, key, JSON.stringify(cmd));
  }
  if (!dumped && res?.segments?.[res.segmentIndex]?.events) { dumped = true; for (const e of res.segments[res.segmentIndex].events) console.log("EV", e.sequence, e.payload.kind, e.payload.messageId ?? e.payload.animationId ?? "", e.provenance?.sourceLabel ?? "", e.provenance?.instructionExecution ?? ""); }
}
