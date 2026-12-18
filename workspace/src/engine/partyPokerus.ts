// dcf3 D1: `RandomlyGivePartyPokerus` + `PartySpreadPokerus` (pokemon.c:6078-6111, 6194-6224), called at battle exit by
// `ReturnFromBattleToOverworld` (battle_main.c:5221-5222). gPlayerParty in a Factory challenge is the 3 rentals (slots 0..2), slots 3..5 empty.
// The Pokerus byte of each slot is the only state; it is cleared when a rental is swapped (the new mon is a fresh CreateMon) and starts at 0
// with each challenge's rentals. Reads of the byte in Factory: the next exit's rolls below (draw count), and the summary screen's PKRS status
// icon (pokemon_summary_screen.c:4087, GetMonAilment); the party menu draws no icon (party_menu.c:4213).
import { advanceRngValue } from "./rng.ts";

export const PARTY_POKERUS_SLOTS = 6;
/** Factory gPlayerParty: the three rentals fill slots 0..2 (FRONTIER_PARTY_SIZE). */
export const FACTORY_PARTY_SIZE = 3;

export type PartyPokerus = readonly number[];

export const PARTY_POKERUS_NONE: PartyPokerus = Object.freeze(new Array<number>(PARTY_POKERUS_SLOTS).fill(0));

export type PokerusExit = Readonly<{ rngValue: number; bytes: PartyPokerus; draws: number }>;

/** The ROM's Pokerus byte for a fresh strain draw `rnd2` (pokemon.c:6101-6109). */
export function pokerusByteForDraw(rnd2: number): number {
  let v = rnd2 & 0xff;
  if (v & 0xf0) v &= 0x7;
  v = (v | (v << 4)) & 0xff;
  v &= 0xf3;
  return (v + 1) & 0xff;
}

/** RandomlyGivePartyPokerus then PartySpreadPokerus from `rngValue` (the cursor before the exit frame's first Random()). */
export function battleExitPokerusRoll(
  rngValue: number,
  current: PartyPokerus = PARTY_POKERUS_NONE,
  occupiedSlots: number = FACTORY_PARTY_SIZE,
): PokerusExit {
  const bytes = Array.from({ length: PARTY_POKERUS_SLOTS }, (_, i) => current[i] ?? 0);
  let rng = rngValue >>> 0;
  let draws = 0;
  const random = (): number => {
    rng = advanceRngValue(rng);
    draws += 1;
    return rng >>> 16;
  };

  const rnd = random();
  if (rnd === 0x4000 || rnd === 0x8000 || rnd === 0xc000) {
    let slot: number;
    do slot = random() % PARTY_POKERUS_SLOTS; while (slot >= occupiedSlots);
    if (bytes[slot] === 0) {
      let rnd2: number;
      do rnd2 = random() & 0xff; while ((rnd2 & 0x7) === 0);
      bytes[slot] = pokerusByteForDraw(rnd2);
    }
  }

  if (random() % 3 === 0) {
    for (let i = 0; i < PARTY_POKERUS_SLOTS; i += 1) {
      if (i >= occupiedSlots) continue;
      const pokerus = bytes[i]!;
      if (pokerus === 0 || (pokerus & 0xf) === 0) continue;
      if (i !== 0 && (bytes[i - 1]! & 0xf0) === 0) bytes[i - 1] = pokerus;
      if (i !== PARTY_POKERUS_SLOTS - 1 && (bytes[i + 1]! & 0xf0) === 0) {
        bytes[i + 1] = pokerus;
        i += 1;
      }
    }
  }
  return Object.freeze({ rngValue: rng, bytes: Object.freeze(bytes), draws });
}

/** A swapped-in rental is a fresh CreateMon (Pokerus 0) copied over the slot (battle_factory_screen.c:2354). */
export function clearPartyPokerusSlot(current: PartyPokerus | undefined, slot: number): PartyPokerus {
  const bytes = Array.from({ length: PARTY_POKERUS_SLOTS }, (_, i) => current?.[i] ?? 0);
  if (slot >= 0 && slot < PARTY_POKERUS_SLOTS) bytes[slot] = 0;
  return Object.freeze(bytes);
}
