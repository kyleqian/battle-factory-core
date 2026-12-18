// b4m: the engine's presentation commands of a battle lab (tools/battle-lab/<name>.json, the file the oracle runs), with each command's full timing and the frame the
// live move body's ROM-calibrated source clock (liveMoveSourceAge) reaches age 0. A name with an APP_STAGES entry uses it; any other Rattata-pair lab uses the cln10 generic stage.
// ENGINE_RNG_SEED=n overrides the engine kernel RNG start value of a lab-backed stage (the ROM lab keeps its own seed; chg1 / chg2 pick the value whose accuracy rolls agree with the ROM).
//   node --experimental-strip-types --no-warnings tools/integration/b4mEngine.ts <lab-name-without-.json> <out.json> [--scene on|off]
// Prefer tools/integration/labCompare.sh (ROM probe + this engine + the aligned table in one run). --scene runs a lab file in the other scene (profile override; hand-written APP_STAGES entries keep their own scene).
// Output: { cmds: [frame, segment, command, type, battler, move, timing, age0][], se: [frame, id, pan][], sounds: [frame, kind, id, pan][] (se / cry / bgm / fanfare),
//   noBody: [frame, moveId][], aiMask?: string (ais4: a lab-backed stage whose ROM foe AI mask is not 0 and whose lead has two or more different moves) }. noBody = move-animation commands whose move has no live body adapter (liveMoveAnimationDurationCaseMissing: Tackle, Pound, Scratch, Splash ...):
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
const { hasAppStage, aiMaskNote, run } = prepareB4mEngine(arg, { scene: sceneFlag, romHps, wantText });

// --all-seeds (tlp8): list every matching seed in 0..K (up to --limit, default 8) as "SEEDS a,b,c" so labCompare can pick the one whose prints / sounds also agree (a contact-ability proc, a status roll). A NOSEED line names the closest seed.
const allSeeds = flags.includes("--all-seeds");
const seedLimit = flags.indexOf("--limit") >= 0 ? Number(flags[flags.indexOf("--limit") + 1]) : 8;
if (romHps !== undefined) {
  if (hasAppStage) { console.log("NOSEED (hand-written APP_STAGES entry: ENGINE_RNG_SEED is ignored)"); process.exit(0); }
  const found: number[] = [];
  let best = { seed: -1, matched: -1, why: "" };
  for (let seed = 0; seed <= seedMax && found.length < (allSeeds ? seedLimit : 1); seed += 1) {
    const r = run(seed);
    const changes = r.hps.filter((h) => h[3] !== h[2]);
    if (!r.hpMismatch && changes.length === romHps.length && (!wantFlinch || r.flinched) && (wantText === undefined || r.textSeen)) { found.push(seed); continue; }
    // matched = the hp changes equal to the ROM's before the first difference (a hit that differs breaks the run: hpMismatch)
    const matched = r.hpMismatch ? changes.length - 1 : Math.min(changes.length, romHps.length);
    if (matched > best.matched) {
      const why = r.hpMismatch ? `hit ${matched + 1} rolled ${changes[changes.length - 1]![3]! - changes[changes.length - 1]![2]!} (battler ${changes[changes.length - 1]![1]}) vs the ROM's ${romHps[matched]?.[1] === undefined ? "none" : `${romHps[matched]![1]!} (battler ${romHps[matched]![0]})`}`
        : changes.length < romHps.length ? `the run ended after ${changes.length} hp changes (a roll that adds a tick / proc / hit did not happen; the ROM has ${romHps.length})`
        : wantText !== undefined && !r.textSeen ? "the wanted message never printed" : "a wanted flinch never printed";
      best = { seed, matched, why };
    }
  }
  if (found.length > 0) console.log(allSeeds ? `SEEDS ${found.join(",")}` : `SEED ${found[0]}`);
  else console.log(`NOSEED (no ENGINE_RNG_SEED in 0..${seedMax} reproduces the ROM's ${romHps.length} hp changes; closest: seed ${best.seed} matched ${best.matched} of ${romHps.length}, then ${best.why})`);
  process.exit(0);
}
const r = run(process.env.ENGINE_RNG_SEED === undefined ? undefined : Number(process.env.ENGINE_RNG_SEED));
writeFileSync(out, JSON.stringify({ cmds: r.cmds, se: r.se, sounds: r.sounds, noBody: r.noBody, hps: r.hps, ...(aiMaskNote === null ? {} : { aiMask: aiMaskNote }) }));
