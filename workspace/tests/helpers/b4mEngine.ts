import { prepareB4mEngine } from "../../tools/integration/b4mEngineRun.ts";

export type B4mEngineOutput = { cmds: unknown[][]; se: unknown[][]; sounds: unknown[][]; noBody: number[][]; hps: number[][] };

/** What `node tools/integration/b4mEngine.ts <lab> out.json [--scene S]` writes (with ENGINE_RNG_SEED = seed), run in this process; JSON round trip keeps the file's value shapes. */
// Typed `any` like the JSON.parse it replaces: every caller casts to its own row shape.
export function runB4mEngine(lab: string, seed: number | undefined, scene?: "on" | "off"): any {
  const { run } = prepareB4mEngine(lab, { scene });
  const r = run(seed);
  return JSON.parse(JSON.stringify({ cmds: r.cmds, se: r.se, sounds: r.sounds, noBody: r.noBody, hps: r.hps }));
}
