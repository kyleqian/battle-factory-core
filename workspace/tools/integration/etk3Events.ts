// etk3 scratch, engine: the semantic events (label / opcode / payload) and commands of the segment holding "Player defeated": etk3Events.ts LAB SCENE SEED
import "../../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../../src/engine/core.ts";
import { labBackedStage } from "../compare/appTrace.ts";
import { traceAdvances } from "../compare/traceReplay.ts";
import { readFileSync } from "node:fs";
const [lab, scene, seedArg] = process.argv.slice(2) as [string, "on" | "off", string];
const seed = seedArg === "-" ? undefined : Number(seedArg);
let state: any = createInitialState({ appRoute: "generated-orchestrator", battleScene: scene });
state = labBackedStage(`${lab}.json`, state, seed, scene, true);
const segments = JSON.parse(readFileSync(new URL(`../battle-lab/${lab}.json`, import.meta.url), "utf8")).trace.segments;
for (const advance of traceAdvances(segments)) {
  state = tick(state, advance.buttons);
  const res: any = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
  const seg = res?.segments?.[res.segmentIndex];
  const cmd = seg?.commands?.[res.commandIndex];
  if (cmd?.type === "message" && /Player defeated/.test(cmd.lines.join(" "))) {
    const evs = seg.events as any[];
    const i = evs.findIndex((e) => e.payload.kind === "message" && e.payload.messageId === "STRINGID_PLAYERDEFEATEDTRAINER1");
    for (const e of evs.slice(Math.max(0, i - 14), i + 1)) console.log("E", e.sequence, e.payload.kind, e.payload.messageId ?? "", e.provenance?.sourceLabel, e.provenance?.opcodeName);
    for (const [k, c] of seg.commands.entries()) if (k >= res.commandIndex - 14) console.log("C", k, c.type, c.eventSequence, JSON.stringify(c.timing), c.endTurnWinHold ? "HOLD" : "");
    break;
  }
}
