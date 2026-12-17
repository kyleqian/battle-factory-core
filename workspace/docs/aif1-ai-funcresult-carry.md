# aif1: the AI `funcResult` register carries across CheckBadMove -> TryToFaint -> CheckViability

Scope: Factory trainer AI (singles), Battle Scene OFF. Source: dca2 audit finding F1.

## The ROM behaviour

`AI_THINKING_STRUCT->funcResult` is one register shared by every AI script and every move slot.

- It is zeroed once per decision, in `BattleAI_SetupAIData` (`battle_ai_script_commands.c:319`).
- Scripts run in the order CheckBadMove -> TryToFaint -> CheckViability, for slots 0..3 in order (`ChooseMoveOrAction_Singles`, `:405-414`, `:572-616`). Slots with 0 PP or no move run no commands. Nothing resets the register between slots or scripts.
- `get_weather` (`:1644-1665`) is the non-BUGFIX build: it writes only when a weather bit is set. In clear weather it leaves whatever an earlier command wrote.
- Only the values 0..3 collide with `AI_WEATHER_SUN/RAIN/SANDSTORM/HAIL`.

The readers of that stale value are the `get_weather`-based handlers in CheckViability:

- `AI_CV_HealWeather`: Morning Sun, Synthesis, Moonlight.
- `AI_CV_SemiInvulnerable`: Fly, Dig, Dive, Bounce (`battle_ai_scripts.s:2197-2246`).
- The weather setters: Rain Dance, Sunny Day, Hail, Sandstorm.

Before this step the engine started the CheckViability pass with `undefined` ("never collides") unless a TryToFaint slot had run `get_how_powerful_move_is`. That is only right if CheckBadMove wrote nothing.

## What CheckBadMove writes

Every slot's preamble (`battle_ai_scripts.s:51-93`) ends with `get_ability AI_TARGET`, so a slot that falls through leaves the target's ability id (Stench 1, Drizzle 2, Speed Boost 3, none 0). The other writers, all now modelled in `factoryAiCheckBadMove.ts`:

| Command | Final value |
|---|---|
| `get_how_powerful_move_is` (`:55`, non-OHKO moves; the x0 exit keeps this value) | 0 power-other, 1 not most, 2 most |
| `get_curr_move_type` (Volt/Water/Flash/Levitate exits) | move type id |
| `get_ability` (Wonder Guard exit and the normal fall-through) | ability id |
| `check_ability` (`:1407-1462`) | always 0/1/2: 2 if the resolved ability is NONE, 1 match, 0 otherwise |
| `get_target_type1/2` (Toxic, Leech Seed) | type ids; Toxic exits early on Steel/Poison |
| `count_usable_party_mons` (Roar, Explosion, Baton Pass, Memento) | party count |
| `get_gender` (Attract) | male 0 |
| `get_stockpile_count` (Stockpile, Spit Up), `get_used_held_item` (Recycle), `is_first_turn_for` (Fake Out) | the value read |
| `get_weather` (weather setters) | the weather, only if one is set |

## The change

- `factoryAiCheckBadMove.ts`
  - A module-scoped register is written by every site above.
  - `runCheckBadMovePreamble` takes `funcResultCarry` (the incoming value) and `mostPowerfulFuncResult` (a thunk, run only for the non-OHKO move block).
  - Scored results return `funcResultAfter`.
  - The `AiWeatherValue | undefined` convention is kept: `undefined` means "out of 0..3".
- `factoryAiDecisionPolicy.ts`
  - Pass 1 starts at 0 (the ROM's once-per-decision zero) and threads `funcResultAfter` slot to slot.
  - `ttfExitFuncResult` now starts as the CheckBadMove exit value, not `undefined`.
  - TryToFaint's own writes override it exactly as before.
- `tools/report/ability-item-parity-census.ts`: the pinned quoted-string site lines for `factoryAiCheckBadMove.ts` moved. The regenerated `docs/ability-item-parity-census.md` and `docs/gate6-coverage-manifest.json` are unchanged.

## ROM proof (mechanicLab, battle-scene-off, level 50, trainer 222, challenge 7)

The lab is Skarmory (Fly, Steel Wing, Aerial Ace, Drill Peck; level 10) against a level 5 Ninjask (species 302, Speed Boost, so `get_ability` leaves 3 = HAIL). Every move passes `if_can_faint`, so TryToFaint writes nothing. Skarmory is Steel, so its Fly goes down the `AI_CV_SemiInvulnerable` Hail branch to `TryEncourage`. The control, Pidgeot, is not Steel, Ground or Rock, so the Hail branch does not end in `TryEncourage`. It differs from the Skarmory lab only in the user and its stats.

Draws are counted from the turn-number draw. The policy starts 3 draws later (turn number plus two switch checks).

| Lab | Seed | Scores | ROM draws | Unfixed engine | Fixed engine |
|---|---|---|---|---|---|
| Skarmory | 1 | 104 104 104 104 | 9 (policy: 6), rng end 3693657463 | 5 policy draws, fails | matches |
| Skarmory | 4 | 105 104 104 104 | 9 (policy: 6), rng end 994190313 (roll >= 80, +1) | fails | matches |
| Pidgeot (control) | 1 | 104 x4 | 8 (policy: 5), rng end 3644022420 | matches | matches |

The ROM spends the extra `Random()` (and, for seed 4, the +1) that the unfixed engine omits. The control proves the extra draw comes from the carried 3, not from the lab setup.

Receipts: `.integration/evidence/aif1/` (gitignored): `gen.py` builds the lab, `run.sh KIND SEED` runs it and prints the draw chain, and `{skarmory-s1,skarmory-s4,pidgeot-s1}{,-out}.json` hold the inputs and ROM outputs.

## Tests

`tests/aif1AiFuncResultCarry.test.ts` (Tier 1, 8 tests).

- Three policy-level tests reproduce the table above (scores, draw count, RNG endpoint). The Skarmory ones fail without the fix.
- Five CBM unit tests cover the Speed Boost -> HAIL exit, an out-of-range ability -> `undefined`, the x0 exit (classification, or the carry-in for OHKO moves), weather moves, and Toxic vs a Poison target (3).

## Which other readers the carry now reaches, and whether a Factory set can reach them

The carry changes the incoming value for every CheckViability handler that reads it: HealWeather, SemiInvulnerable and the weather setters. Every other CV handler passes the value through unchanged or overwrites it before reading.

- Factory pool: 130 sets contain a reader move.
- The new carry only matters when all four TryToFaint slots take `if_can_faint` (no write). A status move never can-faint, so the user must have four damaging moves. That leaves the all-damaging Dig users, Gligar #210 and Kabutops #261. HealWeather and the weather setters are status moves, so TryToFaint always writes for them and the carry is irrelevant there.
- The only way to be in the Hail branch with a Ground/Rock/Steel user is a recorded Speed Boost (3) on the target. The native carriers (Ninjask #238/#343, Yanma #161) are Flying, so Dig cannot can-faint them. TryToFaint then writes the Dig slot's classification, and the carry never reaches the Hail value.
- That leaves an ability copy: a player-side Skill Swap or Role Play (sets #63, #80, #169, #226, #235, #325, #596, #613) on an opposing Ninjask/Yanma, with Speed Boost then recorded when it activates. This is player-driven, and reaching it end to end also needs the trainer to field Gligar/Kabutops after that Ninjask/Yanma.
- Other values can be left behind by a CBM write: Poison type (3) from Toxic, a weather move's own value, a party count. They need the same four-damaging-move user, so they only matter for Gligar and Kabutops, whose last CBM slots are Quick Attack and Knock Off (both end at `get_ability`).
- I did not enumerate which trainer teams pair these. The route is reachable in principle by a player's choice of rentals and is now correct if it occurs. The dca2 lab recipe (Alakazam Skill Swap vs Ninjask then Gligar) was not run in this step. The ROM proof above exercises the same mechanism through a synthetic Skarmory/Ninjask pair.
