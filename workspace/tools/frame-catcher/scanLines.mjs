// Frame catcher: what a made game's battle text (makeTrace.mjs's .lines.txt lines) shows, for makeTrace.mjs --scan-only (tlp6).
// The win kinds mirror winPress.py's win_kind (the text of the resolution before the battle's "ended (won)").
const EOT = /(poison|sapped|buffeted|pelted|hail|burn)[^|]*\| Foe [^|]* fainted! \| Player defeated/;
const FS = /(FUTURE SIGHT attack|DOOM DESIRE attack)[^|]*\| Foe [^|]* fainted! \| Player defeated/;

// wfb2: a trapping move's wrap print (Bind / Wrap / Fire Spin / Clamp / Whirlpool / Sand Tomb) right after an effectiveness line
const TRAP_EFF = /effective[!…][^|]*\| [^|]*(was squeezed by|was WRAPPED by|was trapped\s+in the vortex|CLAMPED|was trapped\s+by SAND TOMB)/;

export function scanLines(lines) {
  const r = { metronome: false, futureSightHit: false, futureSightWin: false, eotWin: false, trapEff: false };
  let last = null;
  for (const line of lines) {
    const text = line.split(" :: ").slice(1).join(" :: ");
    if (text.includes("-- battle") && text.includes("ended (won")) {
      if (last !== null && FS.test(last)) r.futureSightWin = true;
      else if (last !== null && EOT.test(last)) r.eotWin = true;
    } else if (!text.startsWith("-- ")) {
      last = text;
      if (TRAP_EFF.test(text)) r.trapEff = true;
      if (/METRONOME|waggling a finger/i.test(text)) r.metronome = true;
      if (/took the (FUTURE SIGHT|DOOM DESIRE) attack/.test(text)) r.futureSightHit = true;
    }
  }
  return r;
}

// tlp7: which sides held a King's Rock / Shell Bell at a battle's action menu. `held` is {kingsRock: Set<"player"|"foe">, shellBell: Set<...>, ...}
// (makeTrace.mjs fills it from the orchestrator's kernel parties with noteHeldItems). tlp8: the same for Leftovers holders, Ingrain / Earthquake / Dive-or-Sky-Attack
// users (a move in a mon's four moves) and Rest + Chesto Berry (one mon with both).
const MOVE_EARTHQUAKE = 89, MOVE_SKY_ATTACK = 143, MOVE_REST = 156, MOVE_INGRAIN = 275, MOVE_DIVE = 291;

export function newHeldItems() {
  return { kingsRock: new Set(), shellBell: new Set(), leftovers: new Set(), ingrain: new Set(), earthquake: new Set(), diveSky: new Set(), restChesto: new Set() };
}

export function noteHeldItems(held, playerParty, foeParty) {
  for (const [side, party] of [["player", playerParty], ["foe", foeParty]]) {
    for (const m of party ?? []) {
      if (m?.itemName === "ITEM_KINGS_ROCK") held.kingsRock.add(side);
      else if (m?.itemName === "ITEM_SHELL_BELL") held.shellBell.add(side);
      else if (m?.itemName === "ITEM_LEFTOVERS") held.leftovers.add(side);
      const moves = m?.moves ?? [];
      if (moves.includes(MOVE_INGRAIN)) held.ingrain.add(side);
      if (moves.includes(MOVE_EARTHQUAKE)) held.earthquake.add(side);
      if (moves.includes(MOVE_DIVE) || moves.includes(MOVE_SKY_ATTACK)) held.diveSky.add(side);
      if (m?.itemName === "ITEM_CHESTO_BERRY" && moves.includes(MOVE_REST)) held.restChesto.add(side);
    }
  }
}

const sides = (set) => (set.size === 2 ? "both" : set.size === 1 ? [...set][0] : "no");

export function scanLine(seed, lines, frames, battles, held = newHeldItems()) {
  const r = scanLines(lines);
  const yn = (b) => (b ? "yes" : "no");
  return `seed ${seed}: metronome=${yn(r.metronome)} futureSightHit=${yn(r.futureSightHit)} futureSightWin=${yn(r.futureSightWin)} eotWin=${yn(r.eotWin)} trapEff=${yn(r.trapEff)} kingsRock=${sides(held.kingsRock)} shellBell=${sides(held.shellBell)} leftovers=${sides(held.leftovers)} ingrain=${sides(held.ingrain)} earthquake=${sides(held.earthquake)} diveSky=${sides(held.diveSky)} restChesto=${sides(held.restChesto)} frames=${frames} battles=${battles}`;
}
