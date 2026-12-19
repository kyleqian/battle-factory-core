import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { Sha256 } from "../src/engine/sha256.ts";

function lcg(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s;
  };
}

function bytesOf(next: () => number, length: number): Uint8Array {
  const out = new Uint8Array(length);
  for (let i = 0; i < length; i += 1) out[i] = next() & 0xff;
  return out;
}

function hashSplit(bytes: Uint8Array, cuts: readonly number[]): string {
  const hash = new Sha256();
  let at = 0;
  for (const cut of cuts) {
    hash.update(bytes.subarray(at, cut));
    at = cut;
  }
  hash.update(bytes.subarray(at));
  return hash.digest();
}

describe("rsp12 sha256 fast path equals node:crypto for any chunking", () => {
  it("matches across random lengths and random split patterns (partial block + whole-block paths)", () => {
    const next = lcg(12);
    for (let round = 0; round < 300; round += 1) {
      const length = next() % 700;
      const bytes = bytesOf(next, length);
      const cutCount = next() % 8;
      const cuts = Array.from({ length: cutCount }, () => (length === 0 ? 0 : next() % (length + 1)))
        .sort((a, b) => a - b);
      const expected = createHash("sha256").update(bytes).digest("hex");
      expect(hashSplit(bytes, cuts), `round ${round} length ${length} cuts ${cuts}`).toBe(expected);
    }
  });

  it("matches when updates are strings that straddle block boundaries", () => {
    const next = lcg(99);
    for (let round = 0; round < 100; round += 1) {
      const parts = Array.from({ length: 1 + (next() % 6) }, () => "abéピ".repeat(next() % 60));
      const hash = new Sha256();
      const reference = createHash("sha256");
      for (const part of parts) {
        hash.update(part);
        reference.update(part);
      }
      expect(hash.digest()).toBe(reference.digest("hex"));
    }
  });

  it("negative control: a one-byte change or a dropped byte changes the digest", () => {
    const next = lcg(7);
    const bytes = bytesOf(next, 200);
    const base = hashSplit(bytes, [13, 64, 130]);
    const flipped = bytes.slice();
    flipped[100] ^= 1;
    expect(hashSplit(flipped, [13, 64, 130])).not.toBe(base);
    expect(hashSplit(bytes.subarray(0, 199), [13, 64, 130])).not.toBe(base);
  });
});
