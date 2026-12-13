// etk3 scratch, engine: per lab / scene / engine seed, the frame of every "fainted!" box and of "Player defeated" (first glyph) and the lose text: etk3Win.ts LAB SCENE SEED|- 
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
const faints: number[] = [];
let defeated = -1, lose = -1, last = "";
for (const advance of traceAdvances(segments)) {
  state = tick(state, advance.buttons);
  const res: any = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
  const cmd = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
  const key = cmd === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
  if (key === last) continue;
  last = key;
  if (key === "" || cmd.type !== "message") continue;
  const text = cmd.lines.join(" ");
  if (/fainted!/.test(text)) faints.push(state.frame);
  if (/Player defeated/.test(text)) defeated = state.frame;
  if (/Wow|ought|You |defeat/i.test(text) && defeated > 0 && lose < 0 && state.frame > defeated) lose = state.frame;
  if (lose > 0) break;
}
console.log(JSON.stringify({ lab, scene, seed, lastFaint: faints[faints.length - 1], nFaints: faints.length, defeated, gap: defeated - faints[faints.length - 1], lose: lose > 0 ? lose - defeated : null }));
