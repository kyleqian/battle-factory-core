// dcf2 part B (dca3 D1): Cmd_switchineffects stores gBattleStruct->hpOnSwitchout for both sides in its else branch, AFTER the Spikes pass
// (battle_script_commands.c:5226-5282), and Cmd_hpthresholds2 (:6286-6306) reads it for STRINGID_RETURNMON's hpScale (battle_message.c:2081-2090).
// A foe that lands on Spikes (faint replacement, Whirlwind drag, Baton Pass) is stored at its post-Spikes HP, so a player who switches out
// before damaging it prints "<MON>, that's enough! Come back!" (hpScale 0). The ledger stored the HP at the send-in commit (before Spikes) and printed
// "<MON>, come back!" (12 % damage). The fixture is the ROM's own text (Scene OFF) of the staged battles in docs/parity-mac/stages/dcf2-spikes-*.json.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const script = new URL("../tools/integration/soundCensusRomReplay.ts", import.meta.url).pathname;
const fixtures = JSON.parse(readFileSync(new URL("./fixtures/dcf2-spikes-switchout-rom.json", import.meta.url), "utf8")) as Record<string, { setup: unknown; romReturnLine: string }>;

function engineLines(stage: string): string[][] {
  const dir = mkdtempSync(join(tmpdir(), "dcf2b-"));
  writeFileSync(join(dir, "setup.json"), JSON.stringify(fixtures[stage]!.setup));
  const stagePath = new URL(`../docs/parity-mac/stages/${stage}.json`, import.meta.url).pathname;
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", script, "replay", `--stage=${stagePath}`, "--scene=off", `--setup=${join(dir, "setup.json")}`, "--events=1", `--out=${join(dir, "e.json")}`],
    { stdio: "pipe", maxBuffer: 1 << 28, env: { ...process.env, ROM_REPLAY_POLICY: "script", ROM_REPLAY_SYMBOLS: "0" } });
  const engine = JSON.parse(readFileSync(join(dir, "e.json"), "utf8"));
  expect(engine.error).toBeNull();
  return engine.turnEvents[2].commands.filter((c: any) => c.type === "message").map((c: any) => c.lines as string[]);
}

describe("dcf2: the switch-out line after a foe took Spikes without being damaged (hpOnSwitchout stored after the Spikes pass)", () => {
  for (const stage of ["dcf2-spikes-replacement-then-switch", "dcf2-spikes-drag-then-switch"]) {
    it(`${stage}: the engine prints the ROM's line`, () => {
      const lines = engineLines(stage);
      const rom = fixtures[stage]!.romReturnLine.replace(/\//g, " ");
      expect(lines[0]!.join(" ").replace(/’/g, "'")).toBe(rom);
    }, 120_000);
  }
});

describe("dcf2: the Spikes hp command of every switch-in script is marked (Baton Pass lab sid3-bp-lefto-off)", () => {
  it("BattleScript_SpikesOnAttacker's hp command carries switchInSpikes; no other hp command does", () => {
    const appTracePath = "../tools/compare/appTrace.ts";
    return import(/* @vite-ignore */ appTracePath).then(({ labBackedStage }: any) => {
      const lab = JSON.parse(readFileSync(new URL("../tools/battle-lab/sid3-bp-lefto-off.json", import.meta.url), "utf8"));
      let state: any = labBackedStage("sid3-bp-lefto-off.json", createInitialState({ appRoute: "generated-orchestrator", battleScene: "off" }), undefined, "off", true);
      const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
      const marked = new Set<string>(); const unmarked = new Set<string>();
      for (const advance of traceAdvances(lab.trace.segments)) {
        if (advance.frame > total) break;
        state = tick(state, advance.buttons);
        const res: any = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
        for (const segment of res?.segments ?? []) {
          for (const command of segment.commands) {
            if (command.type !== "hp") continue;
            const label = (segment.events ?? []).find((e: any) => e.sequence === command.eventSequence)?.provenance?.sourceLabel ?? "?";
            (command.switchInSpikes === true ? marked : unmarked).add(label);
          }
        }
      }
      expect([...marked]).toEqual(["BattleScript_SpikesOnAttacker"]);
      expect(unmarked.has("BattleScript_SpikesOnAttacker")).toBe(false);
    });
  }, 240_000);
});
