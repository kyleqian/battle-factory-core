// etk2 scratch, engine: smallest press frame T (after the spam prefix) at which "Player defeated" accepts the A: the lose text then starts ~55 frames later
import "../../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../../src/engine/core.ts";
import { labBackedStage } from "../compare/appTrace.ts";
function currentMessage(state: any) {
  const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation as any;
  const segment = resolution?.segments[resolution.segmentIndex];
  const command = segment?.commands[resolution.commandIndex];
  if (!command || command.type !== "message") return null;
  const payload = segment.events.find((event: any) => event.sequence === command.eventSequence)?.payload;
  return { messageId: payload && "messageId" in payload ? payload.messageId : null };
}
const [lab, scene, prefixFrames, seedArg, from, to] = process.argv.slice(2) as [string, "on" | "off", string, string, string, string];
const seed = seedArg === "-" ? undefined : Number(seedArg);
const m = Number(prefixFrames);
function run(T: number) {
  let state: any = createInitialState({ appRoute: "generated-orchestrator", battleScene: scene });
  state = labBackedStage(`${lab}.json`, state, seed, scene, true);
  let defeated = -1, lose = -1;
  for (let f = 1; f <= T + 120; f += 1) {
    const inSpam = f <= m * 18 && (f - 1) % 18 < 2;
    const press = f > m * 18 ? (f >= T && f < T + 2) : inSpam;
    state = tick(state, press ? ["A"] : []);
    const cur = currentMessage(state);
    if (cur?.messageId === "STRINGID_PLAYERDEFEATEDTRAINER1" && defeated < 0) defeated = f;
    if (cur?.messageId === "STRINGID_TRAINER1LOSETEXT" && lose < 0) lose = f;
  }
  return { defeated, lose };
}
for (let T = Number(from); T <= Number(to); T += 1) { const r = run(T); console.log(T, r.defeated, r.lose, r.lose > 0 ? r.lose - T : "-"); }
