// b4m engine run: the in-process core of tools/integration/b4mEngine.ts (that file is the CLI; tests/helpers/b4mEngine.ts calls this directly instead of spawning a node per lab).
import "../../src/engine/monPicPixelsInstall.ts";
import { readFileSync } from "node:fs";
import { collectSoundTick } from "../../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../../src/engine/core.ts";
import { currentCommandField, liveMoveSourceAge } from "../../src/engine/battleResolutionPresentationRender.ts";
import { liveMoveAnimationDurationCaseMissing } from "../../src/engine/liveMoveAnimation.ts";
import { traceAdvances } from "../compare/traceReplay.ts";

export type B4mRunResult = { cmds: unknown[][]; se: unknown[][]; sounds: unknown[][]; noBody: number[][]; hps: number[][]; hpMismatch: boolean; flinched: boolean; textSeen: boolean };
export type B4mOptions = { scene?: "on" | "off"; romHps?: [number, number][]; wantFlinch?: boolean; wantText?: RegExp };

export async function prepareB4mEngine(arg: string, options: B4mOptions = {}): Promise<{ hasAppStage: boolean; run: (seed: number | undefined) => B4mRunResult }> {
  const { scene: sceneFlag, romHps, wantFlinch = false, wantText } = options;
  const name = arg.split("/").pop()!.replace(/\.json$/, "");
  const lab = JSON.parse(readFileSync(new URL(`../battle-lab/${name}.json`, import.meta.url), "utf8"));
  const scene: "on" | "off" = sceneFlag ?? (lab.profile === "battle-scene-on" ? "on" : "off");
  const { APP_STAGES, labBackedStage } = (await import("../compare/appTrace.ts")) as any;
  const frames = lab.trace.segments.reduce((n: number, s: any) => n + s.frames, 0);
  const ownScene = scene === (lab.profile === "battle-scene-on" ? "on" : "off");
  const hasAppStage = APP_STAGES[name] !== undefined && ownScene;
  function run(seed: number | undefined): { cmds: unknown[][]; se: unknown[][]; sounds: unknown[][]; noBody: number[][]; hps: number[][]; hpMismatch: boolean; flinched: boolean; textSeen: boolean } {
    let state: any = createInitialState({ appRoute: "generated-orchestrator", battleScene: scene });
    state = hasAppStage ? APP_STAGES[name](state) : labBackedStage(`${name}.json`, state, seed, scene, true);
    const cmds: unknown[][] = []; const se: unknown[][] = []; const sounds: unknown[][] = []; const noBody: number[][] = []; const hps: number[][] = []; let last = ""; let lastLines: string[] | null = null;
    let age0: number | null = null;
    let hpMismatch = false;
    let flinched = false;
    let textSeen = false;
    for (const advance of traceAdvances(lab.trace.segments)) {
      if (advance.frame > frames) break;
      const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
      state = result.result;
      for (const e of result.events) {
        if (e.kind === "se") se.push([e.frame, e.id, e.pan]);
        if (e.kind === "se" || e.kind === "cry" || e.kind === "bgm" || e.kind === "fanfare") sounds.push([e.frame, e.kind, e.id, e.pan]);
      }
      const res: any = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
      const cmd = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
      const key = cmd === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
      if (key !== last) {
        last = key;
        age0 = null;
        // rcp1: a 3-line message is two engine `message` commands (the second repeats the first's last line); the ROM prints it once (the scroll is the same printer), so labCompare skips the second page.
        const scrollPage = key !== "" && cmd.type === "message" && lastLines !== null && lastLines.length > 1 && cmd.lines[0] === lastLines[lastLines.length - 1];
        if (key !== "") lastLines = cmd.type === "message" ? cmd.lines : null;
        // mhm1: the loop's EMPTYSTRING3 box (printstring "" + waitmessage 1) is a 1-frame printer pulse in the ROM, which rom_prints drops; labCompare skips it too.
        const emptyBox = key !== "" && cmd.type === "message" && cmd.lines.every((l: string) => l.trim() === "");
        if (key !== "") cmds.push([state.frame, res.segmentIndex, res.commandIndex, cmd.type, cmd.battler ?? null, cmd.animation?.moveId ?? cmd.animation ?? null, cmd.type === "message" && (cmd.leadFrames || scrollPage || emptyBox) ? { ...cmd.timing, ...(cmd.leadFrames ? { msgLead: cmd.leadFrames } : {}), ...(scrollPage ? { scrollPage: true } : {}), ...(emptyBox ? { emptyBox: true } : {}) } : cmd.timing ?? null, null]);
        if (key !== "" && cmd.type === "move-animation" && cmd.animation !== undefined && liveMoveAnimationDurationCaseMissing(cmd.animation, currentCommandField(res))) noBody.push([state.frame, cmd.animation.moveId]);
        if (key !== "" && cmd.type === "message" && cmd.lines.some((l: string) => /flinched/.test(l))) flinched = true;
        if (wantText !== undefined && key !== "" && cmd.type === "message" && cmd.lines.some((l: string) => wantText.test(l))) textSeen = true;
        if (key !== "" && cmd.type === "hp") {
          hps.push([state.frame, cmd.battler, cmd.from, cmd.to]);
          if (romHps !== undefined && cmd.to !== cmd.from) {
            const seen = hps.filter((h) => h[3] !== h[2]);
            const want = romHps[seen.length - 1];
            if (want === undefined || want[0] !== cmd.battler || want[1] !== cmd.to - cmd.from) { hpMismatch = true; break; }
          }
        }
      }
      if (key !== "" && cmd.type === "move-animation" && age0 === null) {
        const a = liveMoveSourceAge(res);
        if (a !== null && a.age >= 0) { age0 = state.frame; (cmds[cmds.length - 1] as unknown[])[7] = state.frame; }
      }
    }
    return { cmds, se, sounds, noBody, hps, hpMismatch, flinched, textSeen };
  }
  return { hasAppStage, run };
}
