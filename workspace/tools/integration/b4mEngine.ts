// b4m: the engine's presentation commands of a battle lab (tools/battle-lab/<name>.json, the file the oracle runs), with each command's full timing and the frame the
// live move body's ROM-calibrated source clock (liveMoveSourceAge) reaches age 0. A name with an APP_STAGES entry uses it; any other Rattata-pair lab uses the cln10 generic stage.
// ENGINE_RNG_SEED=n overrides the engine kernel RNG start value of a lab-backed stage (the ROM lab keeps its own seed; chg1 / chg2 pick the value whose accuracy rolls agree with the ROM).
//   node --experimental-strip-types --no-warnings tools/integration/b4mEngine.ts <lab-name-without-.json> <out.json> [--scene on|off]
// Prefer tools/integration/labCompare.sh (ROM probe + this engine + the aligned table in one run). --scene runs a lab file in the other scene (profile override; hand-written APP_STAGES entries keep their own scene).
// Output: { cmds: [frame, segment, command, type, battler, move, timing, age0][], se: [frame, id, pan][], sounds: [frame, kind, id, pan][] (se / cry / bgm / fanfare),
//   noBody: [frame, moveId][] }. noBody = move-animation commands whose move has no live body adapter (liveMoveAnimationDurationCaseMissing: Tackle, Pound, Scratch, Splash ...):
//   such a body has no sound clock, so the engine plays none of its body SEs in any scene or route (labCompare.py marks the ROM's matching SEs). hps: [frame, battler, from, to][] = every hp command (pcf1: labCompare.py compares the per-hit deltas with the ROM's).
import { writeFileSync, readFileSync } from "node:fs";
import { prepareB4mEngine } from "./b4mEngineRun.ts";

const [arg, out, ...flags] = process.argv.slice(2) as [string, string, ...string[]];
const sceneFlag = flags.indexOf("--scene") >= 0 ? flags[flags.indexOf("--scene") + 1] : undefined;
if (sceneFlag !== undefined && sceneFlag !== "on" && sceneFlag !== "off") throw new Error(`--scene must be on or off, got ${sceneFlag}`);
// --seek-damage ROM_HPS.json --seeds K: pcf1, search ENGINE_RNG_SEED 0..K for the first seed whose hp changes (battler, delta) equal the ROM's (labCompare.py rom-hps); prints "SEED n" / "NOSEED"; no out file.
const seekFile = flags.indexOf("--seek-damage") >= 0 ? flags[flags.indexOf("--seek-damage") + 1] : undefined;
const romHps: [number, number][] | undefined = seekFile === undefined ? undefined : JSON.parse(readFileSync(seekFile, "utf8"));
// --want-flinch: the seed search also requires the run to print a "flinched" message (flc1: the ROM lab's secondary-flinch roll is its own RNG, the engine's seed has to reproduce it too).
const wantFlinch = flags.includes("--want-flinch");
// --want-text REGEX (sdn1): the run must also print a message line matching REGEX (a secondary stat drop: the ROM lab's roll is its own RNG, the engine's seed has to reproduce it too).
const wantText = flags.indexOf("--want-text") >= 0 ? new RegExp(flags[flags.indexOf("--want-text") + 1]!) : undefined;
const seedMax = flags.indexOf("--seeds") >= 0 ? Number(flags[flags.indexOf("--seeds") + 1]) : 63;
const { hasAppStage, run } = await prepareB4mEngine(arg, { scene: sceneFlag, romHps, wantFlinch, wantText });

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
