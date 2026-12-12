// b4m: the engine's presentation commands of a battle lab (tools/battle-lab/<name>.json, the file the oracle runs), with each command's full timing and the frame the
// live move body's ROM-calibrated source clock (liveMoveSourceAge) reaches age 0. A name with an APP_STAGES entry uses it; any other Rattata-pair lab uses the cln10 generic stage.
// ENGINE_RNG_SEED=n overrides the engine kernel RNG start value of a lab-backed stage (the ROM lab keeps its own seed; chg1 / chg2 pick the value whose accuracy rolls agree with the ROM).
//   node --experimental-strip-types --no-warnings tools/integration/b4mEngine.ts <lab-name-without-.json> <out.json> [--scene on|off]
// Prefer tools/integration/labCompare.sh (ROM probe + this engine + the aligned table in one run). --scene runs a lab file in the other scene (profile override; hand-written APP_STAGES entries keep their own scene).
// Output: { cmds: [frame, segment, command, type, battler, move, timing, age0][], se: [frame, id, pan][], sounds: [frame, kind, id, pan][] (se / cry / bgm / fanfare),
//   noBody: [frame, moveId][] }. noBody = move-animation commands whose move has no live body adapter (liveMoveAnimationDurationCaseMissing: Tackle, Pound, Scratch, Splash ...):
//   such a body has no sound clock, so the engine plays none of its body SEs in any scene or route (labCompare.py marks the ROM's matching SEs). hps: [frame, battler, from, to][] = every hp command (pcf1: labCompare.py compares the per-hit deltas with the ROM's).
import "../../src/engine/monPicPixelsInstall.ts";
import { readFileSync, writeFileSync } from "node:fs";
import { collectSoundTick } from "../../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../../src/engine/core.ts";
import { currentCommandField, liveMoveSourceAge } from "../../src/engine/battleResolutionPresentationRender.ts";
import { liveMoveAnimationDurationCaseMissing } from "../../src/engine/liveMoveAnimation.ts";
import { traceAdvances } from "../compare/traceReplay.ts";

const [arg, out, ...flags] = process.argv.slice(2) as [string, string, ...string[]];
const name = arg.split("/").pop()!.replace(/\.json$/, "");
const sceneFlag = flags.indexOf("--scene") >= 0 ? flags[flags.indexOf("--scene") + 1] : undefined;
if (sceneFlag !== undefined && sceneFlag !== "on" && sceneFlag !== "off") throw new Error(`--scene must be on or off, got ${sceneFlag}`);
const lab = JSON.parse(readFileSync(new URL(`../battle-lab/${name}.json`, import.meta.url), "utf8"));
const scene: "on" | "off" = sceneFlag ?? (lab.profile === "battle-scene-on" ? "on" : "off");
const { APP_STAGES, labBackedStage } = (await import("../compare/appTrace.ts")) as any;
const frames = lab.trace.segments.reduce((n: number, s: any) => n + s.frames, 0);
const ownScene = scene === (lab.profile === "battle-scene-on" ? "on" : "off");
const hasAppStage = APP_STAGES[name] !== undefined && ownScene;
// --seek-damage ROM_HPS.json --seeds K: pcf1, search ENGINE_RNG_SEED 0..K for the first seed whose hp changes (battler, delta) equal the ROM's (labCompare.py rom-hps); prints "SEED n" / "NOSEED"; no out file.
const seekFile = flags.indexOf("--seek-damage") >= 0 ? flags[flags.indexOf("--seek-damage") + 1] : undefined;
const romHps: [number, number][] | undefined = seekFile === undefined ? undefined : JSON.parse(readFileSync(seekFile, "utf8"));
// --want-flinch: the seed search also requires the run to print a "flinched" message (flc1: the ROM lab's secondary-flinch roll is its own RNG, the engine's seed has to reproduce it too).
const wantFlinch = flags.includes("--want-flinch");
// --want-text REGEX (sdn1): the run must also print a message line matching REGEX (a secondary stat drop: the ROM lab's roll is its own RNG, the engine's seed has to reproduce it too).
const wantText = flags.indexOf("--want-text") >= 0 ? new RegExp(flags[flags.indexOf("--want-text") + 1]!) : undefined;
const seedMax = flags.indexOf("--seeds") >= 0 ? Number(flags[flags.indexOf("--seeds") + 1]) : 63;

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

if (romHps !== undefined) {
  if (hasAppStage) { console.log("NOSEED (hand-written APP_STAGES entry: ENGINE_RNG_SEED is ignored)"); process.exit(0); }
  let found: number | undefined;
  for (let seed = 0; seed <= seedMax && found === undefined; seed += 1) {
    const r = run(seed);
    if (!r.hpMismatch && r.hps.filter((h) => h[3] !== h[2]).length === romHps.length && (!wantFlinch || r.flinched) && (wantText === undefined || r.textSeen)) found = seed;
  }
  console.log(found === undefined ? `NOSEED (no ENGINE_RNG_SEED in 0..${seedMax} reproduces the ROM's ${romHps.length} hp changes)` : `SEED ${found}`);
  process.exit(0);
}
const r = run(process.env.ENGINE_RNG_SEED === undefined ? undefined : Number(process.env.ENGINE_RNG_SEED));
writeFileSync(out, JSON.stringify({ cmds: r.cmds, se: r.se, sounds: r.sounds, noBody: r.noBody, hps: r.hps }));
