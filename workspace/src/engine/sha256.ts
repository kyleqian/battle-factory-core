// Synchronous, dependency-free SHA-256 (FIPS 180-4) with an incremental
// update() API, so the browser library and the headless replay compute the
// same kernel-events digest the census tools compute with node:crypto
// (tools/integration/*Census.ts: sha256 over each new resolution segment's
// JSON-encoded events, hex, first 16 chars). Pinned against node:crypto in
// tests/sha256.test.ts.

const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

const encoder = new TextEncoder();

export class Sha256 {
  private readonly h = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  private readonly block = new Uint8Array(64);
  private readonly w = new Uint32Array(64);
  private blockLength = 0;
  private totalBytes = 0;
  private finished = false;

  /** An independent copy of the running state, so a digest can be read mid-stream. */
  clone(): Sha256 {
    const copy = new Sha256();
    copy.h.set(this.h);
    copy.block.set(this.block);
    copy.blockLength = this.blockLength;
    copy.totalBytes = this.totalBytes;
    copy.finished = this.finished;
    return copy;
  }

  update(data: string | Uint8Array): this {
    if (this.finished) throw new Error("Sha256: update() after digest()");
    const bytes = typeof data === "string" ? encoder.encode(data) : data;
    const length = bytes.length;
    this.totalBytes += length;
    let offset = 0;
    if (this.blockLength > 0) {
      const take = Math.min(64 - this.blockLength, length);
      for (let i = 0; i < take; i += 1) this.block[this.blockLength + i] = bytes[i]!;
      this.blockLength += take;
      offset = take;
      if (this.blockLength < 64) return this;
      this.compress(this.block, 0);
      this.blockLength = 0;
    }
    // Whole blocks are compressed straight from the input: no copy, no subarray.
    while (offset + 64 <= length) {
      this.compress(bytes, offset);
      offset += 64;
    }
    for (let i = offset; i < length; i += 1) this.block[i - offset] = bytes[i]!;
    this.blockLength = length - offset;
    return this;
  }

  /** Hex digest; the instance cannot be updated afterwards. */
  digest(): string {
    if (this.finished) throw new Error("Sha256: digest() twice");
    this.finished = true;
    const bitLength = this.totalBytes * 8;
    this.block[this.blockLength] = 0x80;
    this.blockLength += 1;
    if (this.blockLength > 56) {
      this.block.fill(0, this.blockLength);
      this.compress(this.block, 0);
      this.blockLength = 0;
    }
    this.block.fill(0, this.blockLength, 56);
    // 64-bit big-endian length; lengths beyond 2^53 bits are out of scope.
    const high = Math.floor(bitLength / 0x100000000);
    const low = bitLength >>> 0;
    const view = new DataView(this.block.buffer);
    view.setUint32(56, high);
    view.setUint32(60, low);
    this.compress(this.block, 0);
    let hex = "";
    for (const word of this.h) hex += word.toString(16).padStart(8, "0");
    return hex;
  }

  private compress(chunk: Uint8Array, offset: number): void {
    const w = this.w;
    const hs = this.h;
    for (let i = 0, o = offset; i < 16; i += 1, o += 4) {
      w[i] = (chunk[o]! << 24) | (chunk[o + 1]! << 16) | (chunk[o + 2]! << 8) | chunk[o + 3]!;
    }
    for (let i = 16; i < 64; i += 1) {
      const w15 = w[i - 15]!;
      const w2 = w[i - 2]!;
      const s0 = ((w15 >>> 7) | (w15 << 25)) ^ ((w15 >>> 18) | (w15 << 14)) ^ (w15 >>> 3);
      const s1 = ((w2 >>> 17) | (w2 << 15)) ^ ((w2 >>> 19) | (w2 << 13)) ^ (w2 >>> 10);
      w[i] = (w[i - 16]! + s0 + w[i - 7]! + s1) >>> 0;
    }
    let a = hs[0]!;
    let b = hs[1]!;
    let c = hs[2]!;
    let d = hs[3]!;
    let e = hs[4]!;
    let f = hs[5]!;
    let g = hs[6]!;
    let h = hs[7]!;
    for (let i = 0; i < 64; i += 1) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i]! + w[i]!) >>> 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }
    hs[0] = (hs[0]! + a) >>> 0;
    hs[1] = (hs[1]! + b) >>> 0;
    hs[2] = (hs[2]! + c) >>> 0;
    hs[3] = (hs[3]! + d) >>> 0;
    hs[4] = (hs[4]! + e) >>> 0;
    hs[5] = (hs[5]! + f) >>> 0;
    hs[6] = (hs[6]! + g) >>> 0;
    hs[7] = (hs[7]! + h) >>> 0;
  }
}

export function sha256Hex(data: string | Uint8Array): string {
  return new Sha256().update(data).digest();
}
