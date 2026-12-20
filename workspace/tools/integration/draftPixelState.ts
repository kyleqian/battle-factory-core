// bal1: the engine's rental-screen state (mode, mon-pic phase / elapsed, confirm reveal) at each advance of a ROM drive's press schedule, one JSON row per advance on stdout.
// Usage: draftPixelState.ts DRIVE.json
import { readFileSync } from "node:fs";
import { measureEngineDraftAction } from "./draftActionFrames.ts";
import type { DraftActionOption } from "./draftMenuReplay.ts";

const drive = JSON.parse(readFileSync(process.argv[2]!, "utf8"));
const rec = (drive.battles as { between?: { draftMenu?: Record<string, any> } }[]).map((b) => b.between?.draftMenu).find((d) => d !== undefined && d.presses !== undefined)!;
const option = (rec.variant === "decline" ? { round: rec.round, variant: "decline", via: rec.via }
  : rec.variant === "refuse" ? { round: rec.round, variant: "refuse", slot: rec.slot ?? null, stage: rec.stage === true }
  : { round: rec.round, variant: "noop", keys: rec.keys, rents: rec.rents }) as unknown as DraftActionOption;
const rows: Record<string, unknown>[] = [];
measureEngineDraftAction(option, { rentalMons: rec.rentalMons, rngStart: rec.rngStart, presses: rec.presses, keyRows: rec.keyRows ?? [] }, (t, st) => {
  const d = st.draftScreen;
  rows.push({ t, mode: d.mode, pic: `${d.monPic.phase}:${d.monPic.elapsed}`, reveal: d.confirmReveal ? `${d.confirmReveal.phase}:${d.confirmReveal.elapsed}` : null, sel: d.selectedIds.join("") });
});
console.log(JSON.stringify(rows));
