// eqk2: Scene ON `usedMoveBodySoundLeadOf` puts a later Earthquake-class body (L 11) on the 7 - L body clock (lead -4) after a head whose action printed no used move.
// Each case is a ROM lab of tools/integration/eqk2Labs.py at the ENGINE_RNG_SEED that `labCompare.sh --match-damage` found (the ROM's hp changes reproduce); the gate
// it exercises is named per case. Without the gate the body falls back to the turn lead (0 / unset: SE 5-6 rows early on the ROM labs). No emulator.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import { usedMoveBodySoundLeadOf, type BattleResolutionPresentationState } from "../src/engine/battleResolutionPresentation.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (name: string, state: ReturnType<typeof createInitialState>, frame: number, scene: "on" | "off") => ReturnType<typeof createInitialState>;
};

interface BodyLead { readonly segment: number; readonly moveId: number; readonly bodyLead: number; readonly lead: number; readonly heads: readonly string[] }

/** Every move-animation command the lab's resolution reaches, with the body sound lead the presentation reports on its first tick. */
function bodyLeads(lab: string, seed: number): readonly BodyLead[] {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), seed, "on");
  const seen = new Set<unknown>();
  const out: BodyLead[] = [];
  for (const advance of traceAdvances(request.trace.segments as never)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation as BattleResolutionPresentationState | null | undefined;
    if (resolution === undefined || resolution === null) continue;
    const segment = resolution.segments[resolution.segmentIndex];
    const command = segment?.commands[resolution.commandIndex] as { type: string; animation?: { moveId: number }; timing: { bodyLeadFrames?: number } } | undefined;
    if (segment === undefined || command?.type !== "move-animation" || command.animation === undefined || seen.has(command)) continue;
    seen.add(command);
    const heads = segment.events.flatMap((event) => (event.payload.kind === "message" ? [event.payload.messageId.replace("STRINGID_", "")] : []));
    out.push({ segment: resolution.segmentIndex, moveId: command.animation.moveId, bodyLead: command.timing.bodyLeadFrames ?? 0, lead: usedMoveBodySoundLeadOf(resolution), heads });
  }
  return out;
}
const EARTHQUAKE = 89;
const turn2Earthquake = (leads: readonly BodyLead[]) => leads.filter((l) => l.moveId === EARTHQUAKE && l.heads[0] !== "USEDMOVE");

describe("eqk2: later Earthquake body clock after a head with no used-move print (Scene ON, ROM labs)", () => {
  // Gate 1 (head STRINGID_PKMNFASTASLEEP): the asleep foe's Earthquake never prints a used move first, so its own body is the later action of the sleep turn.
  it.each([["eqk2-slp-s1-on", 4], ["eqk2-slp-s3-on", 19], ["eqk2-slp-s4-on", 0]])("asleep head: %s runs the 7 - L clock (lead -4)", (lab, seed) => {
    const bodies = turn2Earthquake(bodyLeads(lab, seed));
    expect(bodies.map((b) => [b.bodyLead, b.lead, b.heads[0]])).toEqual([[11, -4, "PKMNFASTASLEEP"]]);
  });
  // Gate 1 (head STRINGID_PKMNISCONFUSED): the confused foe passes its check and its Earthquake is the first body after the head (the printed first body of the turn
  // keeps the player's later body off the clock: only the foe's own body takes it).
  it("confused-pass head: eqk2-conf-s11 foe's own Earthquake runs the 7 - L clock (lead -4)", () => {
    const bodies = turn2Earthquake(bodyLeads("eqk2-conf-s11-on", 25));
    expect(bodies.map((b) => [b.bodyLead, b.lead, b.heads[0], b.heads[1]])).toEqual([[11, -4, "PKMNISCONFUSED", "USEDMOVE"]]);
  });
  // Gate 2 (head STRINGID_ITHURTCONFUSION with a long body): the confused foe hits itself, then the player's Earthquake (L 11) is the later action.
  it.each([["eqk2-conf-s1-on", 56], ["eqk2-conf-s8-on", 62]])("confusion self-hit head with a long body: %s takes the clock (lead -4)", (lab, seed) => {
    const bodies = turn2Earthquake(bodyLeads(lab, seed));
    expect(bodies.map((b) => [b.bodyLead, b.lead, b.heads[0], b.heads[1]])).toEqual([[11, -4, "PKMNISCONFUSED", "ITHURTCONFUSION"]]);
  });
  // Gate 2's short-body exclusion: the same self-hit with a Thunderbolt (L 5) as the later body stays on the turn lead 0 (7 - L = 2 if opened; opening it for
  // Shadow Ball regressed T2W s3762 +12). Staging lab only (not a ROM-compared lab).
  it("confusion self-hit head with a short body: eqk2-confsb-s1 (Thunderbolt, L 5) does not take the clock", () => {
    const thunderbolt = bodyLeads("eqk2-confsb-s1-on", 56).filter((b) => b.moveId === 85 && b.heads.includes("ITHURTCONFUSION"));
    expect(thunderbolt.map((b) => [b.bodyLead, b.lead])).toEqual([[5, 0]]);
  });
  // Gate 3 (continuation segment after a Dig strike): the strike's own print is the head; the follow-up Earthquake (L 11) takes the clock, the Dig body (L 5) does not.
  it.each([["eqk2-dig-s1-on", 7], ["eqk2-dig-s2-on", 25]])("post-strike continuation segment: %s long body runs the clock, the L 5 strike body keeps 0", (lab, seed) => {
    const bodies = bodyLeads(lab, seed).filter((b) => b.segment === 1);
    expect(bodies.map((b) => [b.moveId, b.bodyLead, b.lead])).toEqual([[91, 5, 0], [EARTHQUAKE, 11, -4]]);
  });
  // Gate 3's L >= 10 bound: a Thunderbolt (L 5) after the same strike stays on the turn lead (opening it regressed T2 s2230 / s3738 / s1415, T2X s4037). Staging lab only.
  it("post-strike continuation segment: eqk2-digsb-s1 (Thunderbolt, L 5) does not take the clock", () => {
    const bodies = bodyLeads("eqk2-digsb-s1-on", 7).filter((b) => b.segment === 1 && b.moveId === 85);
    expect(bodies.map((b) => [b.bodyLead, b.lead])).toEqual([[5, 0]]);
  });
});
