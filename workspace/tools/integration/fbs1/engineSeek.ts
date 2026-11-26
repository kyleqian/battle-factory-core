// fbs1: search ENGINE_RNG_SEED (b4mEngine.ts's knob) for the first seed whose engine run of a lab (a) hits the target for the ROM's first-hit damage and (b) procs the secondary status (Scene ON: the FRZ / BRN status-animation command; Scene OFF has none: the `status` command).
//   node --experimental-strip-types --no-warnings tools/integration/fbs1/engineSeek.ts <lab-name> <damage> <FRZ|BRN> [maxSeed]   -> "SEED n" / "NOSEED"
import "../../../src/engine/monPicPixelsInstall.ts";
import { readFileSync } from "node:fs";
import { createInitialState, tick } from "../../../src/engine/core.ts";
import { traceAdvances } from "../../compare/traceReplay.ts";

const [name, dmgArg, want, maxArg] = process.argv.slice(2) as [string, string, string, string?];
const lab = JSON.parse(readFileSync(new URL(`../../battle-lab/${name}.json`, import.meta.url), "utf8"));
const scene: "on" | "off" = lab.profile === "battle-scene-on" ? "on" : "off";
const targetBattler = name.includes("-player-") ? 1 : 0;
const dmg = Number(dmgArg);
const { labBackedStage } = (await import("../../compare/appTrace.ts")) as any;
const frames = lab.trace.segments.reduce((n: number, s: any) => n + s.frames, 0);

function proc(seed: number): boolean {
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene, true);
  let last = "";
  let hit = false;
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > frames) break;
    state = tick(state, advance.buttons);
    const res: any = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const cmd = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
    const key = cmd === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key === last) continue;
    last = key;
    if (key === "") continue;
    if (cmd.type === "hp" && cmd.battler === targetBattler && cmd.to !== cmd.from && !hit) {
      if (cmd.from - cmd.to !== dmg) return false;
      hit = true;
    }
    if (cmd.type === (scene === "on" ? "status-animation" : "status") && cmd.battler === targetBattler && (scene === "off" || cmd.animation === want)) return hit;
  }
  return false;
}
const max = maxArg === undefined ? 400 : Number(maxArg);
for (let seed = 0; seed <= max; seed += 1) if (proc(seed)) { console.log(`SEED ${seed}`); process.exit(0); }
console.log("NOSEED");
