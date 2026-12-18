// Frame catcher: what a made game's battle text (makeTrace.mjs's .lines.txt lines) shows, for makeTrace.mjs --scan-only (tlp6).
// The win kinds mirror winPress.py's win_kind (the text of the resolution before the battle's "ended (won)").
import { readFileSync } from "node:fs";

const EOT = /(poison|sapped|buffeted|pelted|hail|burn)[^|]*\| Foe [^|]* fainted! \| Player defeated/;
const FS = /(FUTURE SIGHT attack|DOOM DESIRE attack)[^|]*\| Foe [^|]* fainted! \| Player defeated/;

// wfb2: a trapping move's wrap print (Bind / Wrap / Fire Spin / Clamp / Whirlpool / Sand Tomb) right after an effectiveness line
const TRAP_EFF = /effective[!…][^|]*\| [^|]*(was squeezed by|was WRAPPED by|was trapped\s+in the vortex|CLAMPED|was trapped\s+by SAND TOMB)/;

export function scanLines(lines) {
  const r = { metronome: false, futureSightHit: false, futureSightWin: false, eotWin: false, trapEff: false };
  let last = null; r.withdrew = 0; r.encoreText = 0; r.coatBounce = 0; r.speedBoostLines = 0; r.tick2 = 0; r.tick1 = 0; r.machOnix = 0;
  for (const line of lines) {
    const text = line.split(" :: ").slice(1).join(" :: ");
    if (text.includes("-- battle") && text.includes("ended (won")) {
      if (last !== null && FS.test(last)) r.futureSightWin = true;
      else if (last !== null && EOT.test(last)) r.eotWin = true;
    } else if (!text.startsWith("-- ")) {
      last = text;
      if (TRAP_EFF.test(text)) r.trapEff = true;
      if (/withdrew/.test(text) && /Foe|TRAINER|[A-Z]{3,} [A-Z]{3,} withdrew/.test(text)) r.withdrew += (text.match(/withdrew/g) || []).length;
      if (/ENCORE/i.test(text) && /got an ENCORE/i.test(text)) r.encoreText += 1;
      if (/bounced|MAGIC COAT/.test(text)) r.coatBounce += 1;
      if (/SPEED BOOST raised/.test(text)) { const n = (text.match(/is buffeted by the sandstorm|is pelted by HAIL/g) || []).length; if (n >= 2) r.tick2 += 1; else if (n === 1) r.tick1 += 1; }
      if (/MACH PUNCH/.test(text) && /ONIX|RATTATA/.test(text)) r.machOnix += 1;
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

// tlp9: the columns fcs9 / fcs10 kept in scratch copies, appended after `battles=`. poison: Toxic / PoisonPowder / Poison Gas; skull: Skull Bash;
// charge: a two-turn move (Dig, Fly, SolarBeam, Skull Bash, Sky Attack, Dive); weather: Sandstorm / Hail or a Sand Stream holder;
// speedBoost: a Speed Boost holder; matchup: a Poison Fang (305) user in one party against a Poison- or Steel-type Poison Point holder in the other
// (the value names the Poison Fang user's side; the types come from src/data/gen/species-types.json).
const POISON_STATUS_MOVES = [92, 77, 139], MOVE_SKULL_BASH = 130, CHARGE_MOVES = [91, 19, 291, 76, 130, 143], WEATHER_MOVES = [201, 258], MOVE_POISON_FANG = 305;
const SPECIES_TYPES = new Map(
  JSON.parse(readFileSync(new URL("../../src/data/gen/species-types.json", import.meta.url), "utf8")).species.map((s) => [s.name, s.types]),
);

export function newHeldItems() {
  return {
    kingsRock: new Set(), shellBell: new Set(), leftovers: new Set(), ingrain: new Set(), earthquake: new Set(), diveSky: new Set(), restChesto: new Set(),
    encore: new Set(), magicCoat: new Set(), protect: new Set(), batonPass: new Set(), sgrFly: new Set(), aif1: new Set(), sandHail: new Set(), speedBoost: new Set(), poison: new Set(), skull: new Set(), charge: new Set(), weather: new Set(), matchup: new Set(),
  };
}

const hasPoisonFang = (m) => (m?.moves ?? []).includes(MOVE_POISON_FANG);
const isPoisonPointTarget = (m) => m?.abilityName === "ABILITY_POISON_POINT" && (SPECIES_TYPES.get(m?.speciesName) ?? []).some((t) => t === "TYPE_POISON" || t === "TYPE_STEEL");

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
      if (m?.abilityName === "ABILITY_SPEED_BOOST") held.speedBoost.add(side);
      if (moves.some((x) => POISON_STATUS_MOVES.includes(x))) held.poison.add(side);
      if (moves.includes(MOVE_SKULL_BASH)) held.skull.add(side);
      if (moves.some((x) => CHARGE_MOVES.includes(x))) held.charge.add(side);
      if (moves.includes(227)) held.encore.add(side);
      if (moves.includes(277)) held.magicCoat.add(side);
      if (moves.includes(182) || moves.includes(197)) held.protect.add(side);
      if (moves.includes(226)) held.batonPass.add(side);
      if ((moves.includes(19) || moves.includes(91)) && (SPECIES_TYPES.get(m?.speciesName) ?? []).some((t) => ["TYPE_STEEL", "TYPE_GROUND", "TYPE_ROCK"].includes(t))) held.sgrFly.add(side);
      if (moves.some((x) => WEATHER_MOVES.includes(x)) || m?.abilityName === "ABILITY_SAND_STREAM") held.weather.add(side);
    }
  }
  const sgr = (m) => ((m?.moves ?? []).includes(19) || (m?.moves ?? []).includes(91)) && (SPECIES_TYPES.get(m?.speciesName) ?? []).some((t) => ["TYPE_STEEL", "TYPE_GROUND", "TYPE_ROCK"].includes(t));
  if ((foeParty ?? []).some(sgr) && (playerParty ?? []).some((m) => m?.abilityName === "ABILITY_SPEED_BOOST")) held.aif1.add("foe");
  if ((playerParty ?? []).some((m) => m?.abilityName === "ABILITY_SPEED_BOOST") && [...(playerParty ?? []), ...(foeParty ?? [])].some((m) => (m?.moves ?? []).some((x) => WEATHER_MOVES.includes(x)) || m?.abilityName === "ABILITY_SAND_STREAM")) held.sandHail.add("player");
  if ((foeParty ?? []).some((m) => m?.abilityName === "ABILITY_SPEED_BOOST") && [...(playerParty ?? []), ...(foeParty ?? [])].some((m) => (m?.moves ?? []).some((x) => WEATHER_MOVES.includes(x)) || m?.abilityName === "ABILITY_SAND_STREAM")) held.sandHail.add("foe");
  if ((playerParty ?? []).some(hasPoisonFang) && (foeParty ?? []).some(isPoisonPointTarget)) held.matchup.add("player");
  if ((foeParty ?? []).some(hasPoisonFang) && (playerParty ?? []).some(isPoisonPointTarget)) held.matchup.add("foe");
}

const sides = (set) => (set.size === 2 ? "both" : set.size === 1 ? [...set][0] : "no");

export function scanLine(seed, lines, frames, battles, held = newHeldItems()) {
  const r = scanLines(lines);
  const yn = (b) => (b ? "yes" : "no");
  return `seed ${seed}: metronome=${yn(r.metronome)} futureSightHit=${yn(r.futureSightHit)} futureSightWin=${yn(r.futureSightWin)} eotWin=${yn(r.eotWin)} trapEff=${yn(r.trapEff)} kingsRock=${sides(held.kingsRock)} shellBell=${sides(held.shellBell)} leftovers=${sides(held.leftovers)} ingrain=${sides(held.ingrain)} earthquake=${sides(held.earthquake)} diveSky=${sides(held.diveSky)} restChesto=${sides(held.restChesto)} frames=${frames} battles=${battles} speedBoost=${sides(held.speedBoost)} poison=${sides(held.poison)} skull=${sides(held.skull)} charge=${sides(held.charge)} weather=${sides(held.weather)} matchup=${sides(held.matchup)} encore=${sides(held.encore)} magicCoat=${sides(held.magicCoat)} protect=${sides(held.protect)} batonPass=${sides(held.batonPass)} sgrFly=${sides(held.sgrFly)} aif1=${sides(held.aif1)} sandHail=${sides(held.sandHail)} withdrew=${r.withdrew} encoreTxt=${r.encoreText} coat=${r.coatBounce} tick1=${r.tick1} tick2=${r.tick2} machOnix=${r.machOnix}`;
}
