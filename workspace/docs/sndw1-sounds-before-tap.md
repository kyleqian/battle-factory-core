# sndw1: sounds download before the first tap (Mac, 2026-12-23)

Kyle (iPhone, live site, 12-23): "the first time I hear sounds sometimes they're delayed or get cut in. like when scrolling through the
rental options", and the Salac Berry speed-raise sound "doesn't seem to play right".

## Cause

Two first-use loads (fsn1's rule then decides: a short sound up to 0.25 s late plays whole but late, a later one joins part-way):

1. **The prefetch waited for the first gesture.** A browser starts an `AudioContext` only inside a user gesture (Safari always), and
   `prefetchAhead` ran only once the context was live. After every page load (Kyle reloads mid-round often: 9 loads of one challenge on
   12-21 .. 12-23) the start-up set and the battle request's files began downloading on the first tap, while that same tap and the next
   ones already played sounds.
2. **The rental draft's cries were not in any prefetch.** The rental SUMMARY plays the mon's cry on the first open and on every mon change
   (`screenSounds.ts`), but fsn1's request names only battle parties, so each of the six rentals' cries was a first-use load.

## Change (`src/audio/player.ts`, `src/audio/battleSoundNeeds.ts`; `src/engine/screenSounds.ts` only exports `summaryCrySpecies`)

- While sound is on and the context is not live, the player **downloads** (does not decode) the start-up set and the latest battle request's
  files (`warmAhead`, 4 workers as before). Each URL is fetched once (`fetchOnce`); the decode on the live context reads the bytes from memory
  and drops them. Sound off downloads nothing. A context that is already live keeps the old path.
- `BattleSoundRequest.cries`: the draft's six species (NORMAL cries), named as soon as the draft deals them; before the first battle the
  request carries the battle music and the common battle SEs too (`bgm` = `factoryBattleBgm(false)`, as the pre-battle walk already did).
- New counters: `warmed` (downloaded before live), `warmHits` (decodes that used them).
- ENGINE_BUILD unchanged (`eb-1e7d2e19cdbb08f2` on `b32437b65f`): the player is not in the headless graph, so replays are unaffected.

## Checks

- `tests/sndw1WarmBeforeGesture.test.ts` (7): downloads before the gesture, no decode; the gesture decodes from memory with no second
  download; shared in-flight downloads; sound off; the live path unchanged; the draft names its six cries and the player downloads them.
  4 of the first 5 fail on the old player.
- The 23 test files importing `player.ts` / `battleSoundNeeds.ts`: 193 pass. `test:smoke` 448 pass. `tsc -b` 0, `build`, `build:lib` 0.
- `tools/browser/firstSoundCheck.mjs` (headless Chromium, Safari's gesture rule enforced in the page, each sound file served after 150 ms
  plus its bytes at 1.5 Mbit/s, no HTTP cache, a seeded key press every 300 ms for 30 s from the draft): late voices
  **old 3, 3, 4, 3 -> new 1, 1, 1, 1** (look 3 s and 1 s before the first key, two runs each; 46 voices started). The one left is
  `lateClipped` in both builds: a long sound joining part-way, most likely the draft music that starts with the page, which no page can
  play before the gesture. 39 .. 41 files were downloaded before the gesture after 3 s, 17 after 1 s.
- Not checked on a real iPhone.
