import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { applyLiveBattlerX2Event, LIVE_BATTLER_X2_IDLE, liveBattlerX2MoveRoleClass, type LiveBattlerX2History } from "../../src/engine/liveBattlerX2History.ts";
import { POST_STRIKE_SPECS, RECTS, blinkAge, historyAfterStrike, rectHash, renderPostStrikeRow } from "../../tools/integration/sbs4/postStrikeRows.ts";

// sbs4: the rows AFTER the Skull Bash strike (message row + target hit blink). Dense ROM proof:
// tools/integration/fixtures/sbs4-skullbash-poststrike-receipt.json (541 rows over 3 windows, every row's sprite rects 0 px, two fresh runs).
const receipt = JSON.parse(readFileSync("tools/integration/fixtures/sbs4-skullbash-poststrike-receipt.json", "utf8"));
const sha16 = (rgba: Uint8Array, rect: readonly [number, number, number, number]) => rectHash(rgba, 4, rect).slice(0, 16);

describe("sbs4 Skull Bash x2 roles", () => {
  it("both turns: the attacker ends zeroed, the target keeps its x2", () => {
    for (const turn of [0, 1]) {
      expect(liveBattlerX2MoveRoleClass(130, "attacker", turn)).toBe("zeroed");
      expect(liveBattlerX2MoveRoleClass(130, "target", turn)).toBe("keep");
    }
  });

  it("ONIX target keeps its idle x2 through the charge, the foe's move and the strike; an ONIX attacker ends zeroed", () => {
    const strike = (from: LiveBattlerX2History, side: "player" | "opponent") => [[130, 0], [33, 0], [130, 1]].reduce(
      (h, [moveId, turn], i) => applyLiveBattlerX2Event(h, { kind: "move-body", moveId, attackerSide: i === 1 ? (side === "player" ? "opponent" : "player") : side, turn }), from);
    expect(strike(LIVE_BATTLER_X2_IDLE, "player")).toEqual({ player: "zeroed", opponent: "idle" });
    expect(strike(LIVE_BATTLER_X2_IDLE, "opponent")).toEqual({ player: "idle", opponent: "zeroed" });
  });
});

describe("sbs4 rows after the Skull Bash strike", () => {
  it("the receipt covers the three windows", () => {
    expect(receipt.specs.map((s: { name: string; rows: unknown[] }) => [s.name, s.rows.length])).toEqual([
      ["player-surskit-opponent-onix", 182], ["opponent-surskit-player-onix", 179], ["opponent-onix-player-onix", 180],
    ]);
  });

  for (const spec of POST_STRIKE_SPECS) {
    const entry = receipt.specs.find((s: { name: string }) => s.name === spec.name);
    it(`${spec.name}: every row's sprite rects and the pre-HP-drain full frames are 0 px against the ROM`, () => {
      expect(entry.firstFrame).toBe(spec.firstFrame);
      const history = historyAfterStrike(spec, "player");
      const cache = new Map<number | null, Uint8Array>();
      const live = (d: number | null) => cache.get(d) ?? (cache.set(d, renderPostStrikeRow(spec, history, d)), cache.get(d)!);
      let compared = 0;
      for (const [frame, age, oppHash, plrHash, fullHash] of entry.rows as [number, number | null, string, string, string | null][]) {
        expect(age).toBe(blinkAge(spec, frame));
        const fb = live(age);
        expect([frame, sha16(fb, RECTS.opponent)]).toEqual([frame, oppHash]);
        expect([frame, sha16(fb, RECTS.player)]).toEqual([frame, plrHash]);
        if (fullHash !== null) expect([frame, sha16(fb, [0, 0, 240, 160])]).toEqual([frame, fullHash]);
        compared++;
      }
      expect(compared).toBe(entry.rows.length);
    }, 120_000);
  }

  it("an ONIX target drawn from a zeroed history (the pre-sbs4 fallback) misses the ROM rows", () => {
    const spec = POST_STRIKE_SPECS[0];
    const entry = receipt.specs[0];
    const stale = renderPostStrikeRow(spec, { player: "zeroed", opponent: "zeroed" }, null);
    expect(sha16(stale, RECTS.opponent)).not.toBe(entry.rows[0][2]);
  });
});
