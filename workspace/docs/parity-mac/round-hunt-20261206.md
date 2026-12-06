# Round hunt 2026-12-06: the 2 needs-worker rounds, re-driven (step rht6)

The triage (`.integration/evidence/round-hunt-triage/20261206/triage.md`, re-drive caps 260,000) counted needs-worker 2, stall 2, cap-artifact 6.
Both needs-worker rounds are Scene ON, swap policy `never`, every engine turn state matching, the ROM ending by outcome, and differ only in the wide
read of the player's third party slot (`parties.0.2.{species,pp,item}`), where the ROM values look like garbage. Both are a **reader artifact**: the
engine is right, the ROM's party box was read wrongly. No engine change, no census (nothing under `src/` moved).

| class | rounds |
|---|---|
| Replay-tool reader artifact (the ROM reader decoded a party box wrongly), engine = ROM | 2 (2030946, 2030670) |

The 2 `stall` and 6 `cap-artifact` rounds need no worker (Struggle loops that match to the cap; finite battles that MATCH once the caps are raised;
the same classes as `round-hunt-20261205.md`). Their rows are in `triage.md`.

## One row per round

| id | class | first diff | cause |
|---|---|---|---|
| 2030946-power-v1-never-c5-on | reader artifact | battle 0, wide index 8 (decision 8, move slot 2): `parties.0.2.species` engine 122, ROM 36960; pp 10/15/6/15 vs 16/159/83/52; item 186 vs 15343 | the ROM box was caught half decrypted (words 0 and 1 plain, 2..11 still encrypted) and the reader took it as plain |
| 2030670-random-v1-never-c3-on | reader artifact | battle 1, wide indexes 20 and 21: `parties.0.2.species` engine 319, ROM 25931; pp 9/9/14/10 vs 125/109/150/0; item 141 vs 2581 | the ROM box was caught fully plain (decrypted) and the reader took it for encrypted and XORed it a second time |

Not a state difference in either: the same wide point's HP and `status1` of that slot match, no other wide field differs at those points, and
`wideFinal` is empty. The compare counts one wide diff point in A and two consecutive ones in B (20, 21: the same mon, the same box state). Comparing
the drive's and the engine's wide lists by hand also shows `battlers.0.isFirstTurn` 0 vs 2 at A index 3 and 9 and B index 14; the compare does not
count those (`wideDiffPoints`), and they are not part of this step.

## The mechanism

`tools/audio/soundEventProbe.py:92-110` `read_party_member` decodes the 48 data bytes of a party box. `GetBoxMonData` / `SetBoxMonData` decrypt the
box in place and encrypt it again before they return, and an emulator frame can end inside one, so the box can be encrypted, plain, or half way.
The reader tells them apart with the box checksum (the sum of the 24 plain halfwords, `pokemon.c`): it tries the all-XOR reading first (the
encrypted state), then the raw bytes (the plain state), and accepts the first whose sum equals the stored checksum; a box that passes neither is
re-read on a later frame (`drive_lab`, `soundEventProbe.py:190-196`, only when `species is None`).

A 16-bit sum is not a fingerprint. Raw dumps of the two reads (`.integration/evidence/rht6/{A,B}/raw.jsonl`, from a re-drive with a wrapper that
logs `raw[0:100]` of every read whose species is impossible):

- **B** (personality 0x12540dee, OT id 0x18cc699a, key 0x0a986474): the box is **plain** at the two reads. All-XOR also gives a sum equal to the
  checksum (a collision: for this mon's data and this key `sum(h ^ key) == sum(h)` mod 65536; the mon reads `ks = [0, 12]`, both readings pass, on
  53 of the 82 reads of that slot in the battle, the rest read `[0]` alone). The reader tries the XOR first, so it takes the wrong one on exactly the frames the box is
  plain. The plain reading is species 319 (0x013f), item 141, PP 9/9/14/10 (and 9/8/14/10 at index 21), which is the engine's.
- **A** (personality 0x2399f980, key 0x3b55901a): the box is **half decrypted**: the first two words are plain (the EV substructure's `ff 00 00 00`,
  `ff 00 00 00`), the other ten still encrypted (`DecryptBoxMon` was interrupted by the frame end after two words). Neither whole-box reading is
  right, but the raw reading's sum equals the checksum by a collision as well, so it is accepted: its substructures decode to species 0x9060,
  PP 16/159/83/52. Decrypting words 2..11 only gives species 122 (0x007a), item 186 (0x00ba), exp 125000, moves 271/259/94/85 and PP 10/15/6/15, which
  is the engine's.

The collision rate is about 3e-5 to 4e-5 per (mon, key) (Monte Carlo over random keys on these two mons' real plain data, 200,000 / 400,000 keys), so
a night hunt meets it rarely but not never; the box states themselves (half decrypted, plain) are rare reads too (A: 2 of 132 reads of the slot).

## Re-drive with a corrected reader: MATCH

`.integration/evidence/rht6/probe_fixed.py` runs `tools/audio/romRoundDriver.py` unchanged with `soundEventProbe.read_party_member` replaced (the
file itself may not be edited on the box). The replacement tries every plain / encrypted split of the 12 words, keeps a candidate only if its
checksum matches **and** the decoded growth / attack substructures are plausible (species 1..411, item < 377, moves < 355, PP <= 64), and prefers
the all-encrypted reading, then the all-plain one:

```python
NUM_SPECIES, MOVES_COUNT, ITEMS_COUNT = 412, 355, 377
def candidates(words, key):
    seen = []
    for k in (0, 12, *range(1, 12)):   # k=0 all encrypted, 12 all plain; then a decrypt loop (first k plain) or an encrypt loop (first k encrypted) stopped after k words
        for cand in ([w if i < k else w ^ key for i, w in enumerate(words)], [w ^ key if i < k else w for i, w in enumerate(words)]):
            if cand not in seen:
                seen.append(cand)
    return seen
def plausible(growth, attacks):
    species, item = struct.unpack_from("<HH", growth, 0); moves = struct.unpack_from("<4H", attacks, 0)
    return 1 <= species < NUM_SPECIES and item < ITEMS_COUNT and all(m < MOVES_COUNT for m in moves) and all(p <= 64 for p in attacks[8:12])
# in read_party_member: `words = list(struct.unpack_from("<12I", raw, 32))`; for cand in candidates(words, key): physical = struct.pack("<12I", *cand);
# skip unless sum(struct.unpack("<24H", physical)) & 0xFFFF == checksum and plausible(growth, attacks); first hit wins; none -> species None (re-read).
```

Re-drive results (same request files and arguments as the `rerun.txt` lines, then `soundCensusRomReplay.ts round-compare`):

| id | battles | result |
|---|---|---|
| 2030946-power-v1-never-c5-on | 2 | MATCH: battle 0 11/11 states and 0 wide diff points, battle 1 9/9 (`.integration/evidence/rht6/A/f/cmp.json`) |
| 2030670-random-v1-never-c3-on | 3 | MATCH: battle 0 31/31, battle 1 36/36 and 0 wide diff points, battle 2 13/13 (`.integration/evidence/rht6/B/f/cmp.json`) |

## What changed in the repo

- `tools/replay-hunt/triageRoundHunt.py`: new class `reader-artifact` (`is_reader_artifact`): every engine state matches, the ROM ends by outcome, no
  later battle differs, and every wide difference of the first differing point is under `parties.` with a ROM species outside 1..411. Both rounds
  classify so on their existing compare files; a real ROM species (e.g. 150), a battler difference, a state divergence or a differing later battle
  keeps `needs-worker`. Test `tests/triageRoundHunt.test.ts`. A future night's triage no longer lists these as needs-worker.
- Nothing under `src/`.

## Follow-ups (report only)

- **PAPERCUT (top layer, `tools/audio/soundEventProbe.py`, not editable on the box):** `read_party_member` (`:92-110`) should use the candidate +
  plausibility scheme above, and `drive_lab`'s re-read (`:190-196`) should also fire when a read species is outside 1..411 (today only on `None`).
  The wide compare's "two traps" paragraph (`wide-compare.md`) should say the checksum can collide, the box can be half decrypted from either loop, and
  that a collision on a persistent key makes the plain state undecodable by the current order.
- Both rounds' shared properties (Scene ON, swap `never`, player slot 2 = the active mon, OT id 0x18cc699a) are not causes of the artifact: the reader
  has no scene or swap input, and slot 2 is the active player mon in both (the box the battle code touches around the menu). Scene OFF was not driven.
