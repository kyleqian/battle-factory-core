// rcp1: print each presentation command's frame / type / message lines of a lab-backed engine run (usage: msgdump.ts LAB SCENE [FROM TO])
import "../../../src/engine/monPicPixelsInstall.ts";
import { readFileSync } from "node:fs";
import { createInitialState, tick } from "../../../src/engine/core.ts";
import { traceAdvances } from "../../compare/traceReplay.ts";
const [arg, scene, from = "0", to = "999999"] = process.argv.slice(2) as [string, "on" | "off", string?, string?];
const name = arg.split("/").pop()!.replace(/\.json$/, "");
const lab = JSON.parse(readFileSync(new URL(`../../battle-lab/${name}.json`, import.meta.url), "utf8"));
const { labBackedStage } = (await import("../../compare/appTrace.ts")) as any;
let state: any = createInitialState({ appRoute: "generated-orchestrator", battleScene: scene });
state = labBackedStage(`${name}.json`, state, process.env.ENGINE_RNG_SEED === undefined ? undefined : Number(process.env.ENGINE_RNG_SEED), scene, true);
let last = "";
for (const advance of traceAdvances(lab.trace.segments)) {
  state = tick(state, advance.buttons);
  const res: any = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
  const cmd = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
  const key = cmd === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
  if (key !== last) {
    last = key;
    if (key !== "" && state.frame >= Number(from) && state.frame <= Number(to)) console.log(state.frame, key, cmd.type, cmd.type === "message" ? JSON.stringify({ lines: cmd.lines, id: cmd.stringId ?? cmd.script ?? cmd.source, timing: cmd.timing, lead: cmd.leadFrames }) : "");
  }
}
