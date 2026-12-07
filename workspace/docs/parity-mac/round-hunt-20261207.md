# Round hunt 2026-12-07: the 4 remaining rounds, re-driven (step rht7)

The triage (`.integration/evidence/round-hunt-triage/20261207/triage.md`, re-drive caps 260,000) counted needs-worker 3, still-differ 1, stall 9,
cap-artifact 5. The 9 stalls and 5 cap artifacts need no worker (same classes as `round-hunt-20261205.md`). The other four rounds were re-driven or
checked into `.integration/evidence/rht7/` (git-ignored). **No engine difference was found; nothing under `src/` moved, so no census.** Three
triage-tool changes (`tools/replay-hunt/triageRoundHunt.py`, `tests/triageRoundHunt.test.ts`) take these four classes off the worker list.

| class | rounds |
|---|---|
| ROM reader artifact (a party box mis-decoded; engine = ROM, re-drive MATCH with the corrected reader) | 1 (2041330) |
| Struggle stall missed by the share threshold (engine = ROM up to both caps, again at 400,000) | 1 (2041272) |
| Replay-tool limit (`constructionCursor`), not an engine difference | 2 (2040872, 2041198) |

## One row per round

| id | class | first diff | cause |
|---|---|---|---|
| 2041330-census-weakest-c2 (OFF) | reader artifact | battle 0, 15/15 states, wide index 8 (move slot 0): `parties.0.0.pp.1/2/3` engine 8/3/18, ROM 129/192/77 (species, item, pp.0 right) | the ROM party box was caught half way through `EncryptBoxMon` and the reader took the wrong reading, below |
| 2041272-power-v1-never-c3-on (ON) | stall (was still-differ) | battle 1, 256/257 states at 260,000; at 400,000 366/368 | Struggle loop, `stall` once the share threshold is 0.30 |
| 2040872-ai-v1-weakest-c3-r3 (OFF) | replay-tool limit | the engine stopped before battle 11 (battles 0..10 all MATCH): "no RNG cursor produces personality 1262216074" | the ROM's VBlank `Random()` between the personality's two words |
| 2041198-power-v1-never-c1 (OFF) | replay-tool limit | the engine stopped before battle 3 (battles 0..2 MATCH): "no RNG cursor produces personality 1824416757" | same |

## A: 2041330 is rht6's reader artifact, with a PP signature

Re-drive with `probe_fixed.py` (rht6's corrected `read_party_member`, same request, same arguments as the `rerun.txt` line; `.integration/evidence/rht7/A/fixed/`):
**MATCH, all 5 battles, 0 wide diff points** (15/15, 15/15, 14/14, 14/14, 16/16 states). So the engine's PP is right.

Raw dump of the reads that decode impossibly (`.integration/evidence/rht7/A/raw.jsonl`, `probe_raw_pp.py`, same wrapper idea as rht6's): the bad read is
personality 0x470fe09a, key 0x5fc38900, stored checksum 0xc6ca. Words 0..5 of the 48 data bytes are still **encrypted** and words 6..11 are already
**plain** (`EncryptBoxMon` interrupted by the frame end after 6 words; the attacks substructure, moves 0x013d/0x00ee, PP 3/8/..., sits in the plain
half). The reader's all-XOR reading sums to the stored checksum too (50890, a 16-bit collision), and it tries all-XOR first, so it decrypted the plain
half a second time: the growth substructure (species 57, item 198) came out right, the attacks substructure came out XORed with the key. PP byte 0 is
right only because the key's low byte is 0; PP 1..3 became 129 / 192 / 77. The other eight dumped reads of the battle are `species None` (re-read by
`drive_lab`, harmless).

This is why the triage did not class it `reader-artifact`: its rule asked for a species outside 1..411, and here the species decodes correctly. Fixed
in the triage (below).

## B: 2041272 is a Struggle stall, not a real last-state difference

At 260,000: battle 1 matched 256/257, engine "frame budget" at 257,851, ROM "frame-cap" at 258,641 (HP 161/147 against the engine's 158/150: two mid-turn rows
at different frames; the ROM runs about 165 frames longer per Struggle turn, `round-hunt-20261205.md`). Re-driven with `REPLAY_FRAME_BUDGET=400000
REPLAY_DRIVE_FRAMES=400000` (`.integration/evidence/rht7/B/cap400k/`, 6 min 21 s): both caps are hit again, now at frame 397,563, **366 of 368 states
match**, no earlier battle differs, the ROM timeline has Struggle (165) as the only last move on 2,713 of 4,924 rows (55 %; 89 % of the last quarter), HP in
147..161 / 132..173 the whole last quarter. The battle never ends in 400,000 frames, so there is no last state to differ: an endless Struggle loop, as
the nine stalls. It was `still-differ` only because its Struggle share at 260,000 was 38.6 % (it enters the loop late), under the 40 % threshold.

## C, D: the `constructionCursor` limit (one check each)

`tools/integration/soundCensusRomReplay.ts:196-202` finds the RNG cursor whose next two `Random()` words are the personality's low and high halves
(`Random32`). One check per personality (all 65,536 candidate states of the first draw, then 0, 1 and 2 extra draws between the words):

| round | personality | consecutive words | one draw between | two draws between |
|---|---|---|---|---|
| 2040872 (battle 11) | 0x4b3be38a | none | 2 cursors | 1 cursor |
| 2041198 (battle 3) | 0x6cbe63f5 | none | 2 cursors | none |

So the ROM did build each personality from two words with a `Random()` between them, the VBlank handler's (`main.c:365-366`, outside frontier battles), as in
`round-hunt-20261205.md`. Every battle before the stop matches (11 and 3 battles, all states), so no engine difference is hidden before it.

## What changed in the repo

`tools/replay-hunt/triageRoundHunt.py` (test `tests/triageRoundHunt.test.ts`; re-judging the saved 18 results of this day gives exactly the four
changes below and no other):
- `reader-artifact` also fires on an impossible **PP** (a party-record difference with ROM PP above `MAX_PP` = 64: base 40, the maximum in
  `battle_moves.h`, with three PP Ups) and not only on a species outside 1..411. A real species beside the garbage, a possible PP (7, 64), a battler
  difference, a state divergence or a later differing battle still keep `needs-worker`. 2041330 -> `reader-artifact`. The bound is global (the diff carries no move id),
  so a collision that leaves every PP <= 64 is not caught; the corrected-reader re-drive remains the check for it.
- New class `tool-limit`: every battle before the stop matches and the round's error is "no RNG cursor produces personality". 2040872 and 2041198 -> `tool-limit`. Any other engine stop, or a differing earlier battle, stays `needs-worker`.
- `STRUGGLE_SHARE` 0.40 -> 0.30 (finite long battles measured 0.00..0.25, stalls 0.39..0.90; the 24-hour rule of thumb in the comment is updated). 2041272 ->
  `stall`; the nine stalls and five cap artifacts are unchanged. No "both caps hit" class is needed: the stall rule already covers an engine budget or
  a ROM cap.
- `docs/parity-mac/round-replay.md` "Night triage tool" updated for the three changes.

## Follow-ups (report only)

- **PAPERCUT (top layer, `tools/integration/soundCensusRomReplay.ts:196-202`, not editable on the box):** `constructionCursor` should also accept a
  personality whose two words have one `Random()` between them (the VBlank draw): search `advance(advance(s1)) >>> 16 === high` when no consecutive pair
  exists (2 cursors for 2040872 and 2041198). The engine then needs that draw in its construction model: `constructionRngValues` carries one cursor per
  member and the engine replays two consecutive draws from it, so a gap needs either a second value or the ROM's own `rngBefore` / trace draws.
  Unblocks 2040872 (battle 11 of 14) and 2041198 (battle 3). Until then the triage lists both as `tool-limit`.
- **PAPERCUT (top layer, `tools/audio/soundEventProbe.py:92-110`, not editable on the box):** `read_party_member` also takes a box caught half
  **encrypted** (an `EncryptBoxMon` loop stopped after k words) when the all-XOR sum collides, not only the half-decrypted one of `round-hunt-20261206.md`;
  rht6's candidate + plausibility scheme (every split k of the 12 words, from either loop, checksum **and** plausible species / item / moves / PP <= 64) fixes
  both. A plausibility test must include PP: here species and item were right and only PP was garbage.
