/**
 * Reduced GBA OBJ/OBJ-window scanline compositor.
 *
 * Hardware evaluates OAM in ascending index order.  Every OBJ intersecting a
 * scanline consumes its full fetch cost even when all of its texels on that
 * line are transparent; the OBJ which exhausts the budget is still evaluated,
 * and later entries are omitted.  Normal and OBJ-window texels then arbitrate
 * by OBJ priority followed by OAM index.  An OBJ-window texel only changes the
 * color-effect mask when it is in front of the winning normal OBJ texel.
 *
 * Source:
 * - mGBA 0.10.5 `GBAVideoRendererCleanOAM` and
 *   `GBAVideoSoftwareRendererPreprocessSpriteLayer`
 * - GBA OAM priority/index rules as exercised by pokeemerald's
 *   `BuildOamBuffer`/`AddSpritesToOamBuffer`
 */

export const GBA_OBJ_CYCLE_BUDGET = 1210;
export const GBA_OBJ_HBLANK_FREE_CYCLE_BUDGET = 954;

export interface GbaObjRaster<T> {
  readonly oamIndex: number;
  readonly priority: 0 | 1 | 2 | 3;
  readonly mode: "normal" | "objWindow";
  /** Declared (pre-double-size) OBJ width used by the fetch-cost rule. */
  readonly declaredWidth: number;
  readonly affine?: boolean;
  readonly doubleSize?: boolean;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  /** Row-major local pixels; `null` is OBJ palette index zero. */
  readonly pixels: readonly (T | null)[];
}

export interface GbaObjComposite<T> {
  readonly normalPixels: readonly (T | null)[];
  /** One where the winning OBJ-window texel disables color effects. */
  readonly objWindowMask: Uint8Array;
  /** Accepted OAM indices for each scanline, useful for focused evidence. */
  readonly evaluatedOamByScanline: readonly (readonly number[])[];
}

/** Source-shaped key used by pokeemerald's persistent `sSpriteOrder` sort. */
export interface GbaSpriteOrderKey {
  readonly slot: number;
  readonly priority: 0 | 1 | 2 | 3;
  readonly subpriority: number;
  /** OAM top coordinate after the source's signed-wrap correction. */
  readonly y: number;
}

/** One source hardware-OAM entry paired with its live affine matrix. */
export interface GbaHardwareOamObject<TMatrix = readonly [number, number, number, number]> {
  readonly oamIndex: number;
  readonly attr: readonly [number, number, number];
  readonly matrixNum: number;
  readonly matrix: TMatrix;
}

/**
 * Decode pokeemerald's retained little-endian OAM hex rows.  Move display
 * plans classify these generic scanout objects by live tile/palette ranges;
 * this helper deliberately has no move, species, or controller timing data.
 */
export function decodeGbaHardwareOam<TMatrix>(
  hardwareOam: readonly unknown[],
  hardwareMatrices: readonly TMatrix[],
  identityMatrix: TMatrix,
): readonly GbaHardwareOamObject<TMatrix>[] {
  return hardwareOam.flatMap((entry, oamIndex) => {
    if (typeof entry !== "string" || !/^[0-9a-f]{16}$/iu.test(entry)) return [];
    const word = (offset: number): number => Number.parseInt(
      `${entry.slice(offset + 2, offset + 4)}${entry.slice(offset, offset + 2)}`, 16);
    const attr = [word(0), word(4), word(8)] as const;
    const matrixNum = attr[1] >>> 9 & 0x1f;
    return [{ oamIndex, attr, matrixNum,
      matrix: hardwareMatrices[matrixNum] ?? identityMatrix }];
  });
}

/**
 * Apply one stable BuildSpritePriorities/SortSprites pass. Equal keys retain
 * their order from the preceding frame, which matters when sprite slots are
 * destroyed and later reused by a move.
 */
export function sortGbaSpriteOrder(
  precedingOrder: readonly number[],
  keys: readonly Readonly<GbaSpriteOrderKey>[],
): number[] {
  const bySlot = new Map(keys.map((key) => [key.slot, key] as const));
  if (bySlot.size !== keys.length
    || precedingOrder.some((slot) => !bySlot.has(slot))
    || precedingOrder.length !== keys.length) {
    throw new Error("GBA sprite-order keys must cover each preceding slot exactly once");
  }
  return [...precedingOrder].sort((leftSlot, rightSlot) => {
    const left = bySlot.get(leftSlot)!;
    const right = bySlot.get(rightSlot)!;
    const leftPriority = left.subpriority | (left.priority << 8);
    const rightPriority = right.subpriority | (right.priority << 8);
    return leftPriority - rightPriority || right.y - left.y;
  });
}

function assertRaster<T>(raster: Readonly<GbaObjRaster<T>>): void {
  if (!Number.isInteger(raster.oamIndex) || raster.oamIndex < 0 || raster.oamIndex >= 128) {
    throw new Error(`OAM index must be an integer in [0, 127], got ${raster.oamIndex}`);
  }
  if (!Number.isInteger(raster.declaredWidth) || raster.declaredWidth <= 0) {
    throw new Error(`declared OBJ width must be positive, got ${raster.declaredWidth}`);
  }
  if (
    !Number.isInteger(raster.width)
    || !Number.isInteger(raster.height)
    || raster.width <= 0
    || raster.height <= 0
    || raster.pixels.length !== raster.width * raster.height
  ) {
    throw new Error(`OBJ raster ${raster.oamIndex} has inconsistent dimensions`);
  }
}

function fetchCycles<T>(raster: Readonly<GbaObjRaster<T>>): number {
  if (!raster.affine) return raster.declaredWidth;
  const displayWidth = raster.declaredWidth * (raster.doubleSize ? 2 : 1);
  return 10 + displayWidth * 2;
}

function rank<T>(raster: Readonly<GbaObjRaster<T>>): number {
  return raster.priority * 128 + raster.oamIndex;
}

/** Exact per-pixel lookup, kept for rasters whose origin is not an integer (a fractional row can still land on a whole index). */
function pixelAt<T>(
  raster: Readonly<GbaObjRaster<T>>,
  screenX: number,
  screenY: number,
): T | null {
  const localX = screenX - raster.x;
  const localY = screenY - raster.y;
  if (
    localX < 0
    || localX >= raster.width
    || localY < 0
    || localY >= raster.height
  ) return null;
  return raster.pixels[localY * raster.width + localX] ?? null;
}

/** The composite without the dense `normalPixels` array: only the winning OBJ texels. */
export interface GbaObjSparseComposite<T> {
  /** Frame offsets (`y * width + x`) of the winning normal texels, in ascending order. */
  readonly offsets: readonly number[];
  /** The winning texel at `offsets[i]`; never `null`. */
  readonly pixels: readonly T[];
  readonly objWindowMask: Uint8Array;
  readonly evaluatedOamByScanline: readonly (readonly number[])[];
}

export function compositeGbaObjScanlinesSparse<T>(
  width: number,
  height: number,
  rasters: readonly Readonly<GbaObjRaster<T>>[],
  cycleBudget = GBA_OBJ_CYCLE_BUDGET,
): GbaObjSparseComposite<T> {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
    throw new Error(`frame dimensions must be positive integers, got ${width}x${height}`);
  }
  if (!Number.isInteger(cycleBudget) || cycleBudget <= 0) {
    throw new Error(`OBJ cycle budget must be positive, got ${cycleBudget}`);
  }
  rasters.forEach(assertRaster);
  if (new Set(rasters.map((raster) => raster.oamIndex)).size !== rasters.length) {
    throw new Error("OBJ rasters must have unique OAM indices");
  }

  const ordered = [...rasters].sort((a, b) => a.oamIndex - b.oamIndex);
  const objWindowMask = new Uint8Array(width * height);
  const evaluatedOamByScanline: number[][] = [];
  const offsets: number[] = [];
  const pixels: T[] = [];
  const rowPixel: (T | null)[] = new Array(width).fill(null);
  const normalRank = new Float64Array(width);
  const hasNormal = new Uint8Array(width);
  const windowRank = new Float64Array(width);
  const hasWindow = new Uint8Array(width);

  for (let y = 0; y < height; y += 1) {
    let remaining = cycleBudget;
    const evaluated: Readonly<GbaObjRaster<T>>[] = [];
    for (const raster of ordered) {
      if (y < raster.y || y >= raster.y + raster.height) continue;
      evaluated.push(raster);
      remaining -= fetchCycles(raster);
      if (remaining <= 0) break;
    }
    evaluatedOamByScanline.push(evaluated.map((raster) => raster.oamIndex));

    hasNormal.fill(0);
    hasWindow.fill(0);
    let anyWindow = false;
    let normalLo = width;
    let normalHi = 0;
    const rowOffset = y * width;
    // Per raster over its clipped x span, in evaluated order: each x sees the
    // same comparisons in the same order as a per-pixel scan of `evaluated`.
    for (const raster of evaluated) {
      const rx = raster.x;
      const localY = y - raster.y;
      const exact = Number.isInteger(rx) && Number.isInteger(localY);
      const rasterWidth = raster.width;
      const start = !exact || rx < 0 ? 0 : rx;
      const end = !exact || rx + rasterWidth > width ? width : rx + rasterWidth;
      if (start >= end) continue;
      const source = raster.pixels;
      const rowBase = localY * rasterWidth - rx;
      const rasterRank = rank(raster);
      if (raster.mode === "normal") {
        if (start < normalLo) normalLo = start;
        if (end > normalHi) normalHi = end;
        for (let x = start; x < end; x += 1) {
          const pixel = exact ? (source[rowBase + x] ?? null) : pixelAt(raster, x, y);
          if (pixel === null) continue;
          if (hasNormal[x] === 0 || rasterRank < normalRank[x]!) {
            hasNormal[x] = 1;
            normalRank[x] = rasterRank;
            rowPixel[x] = pixel;
          }
        }
      } else {
        for (let x = start; x < end; x += 1) {
          const pixel = exact ? (source[rowBase + x] ?? null) : pixelAt(raster, x, y);
          if (pixel === null) continue;
          if (hasWindow[x] === 0 || rasterRank < windowRank[x]!) {
            hasWindow[x] = 1;
            windowRank[x] = rasterRank;
          }
        }
        anyWindow = true;
      }
    }
    for (let x = normalLo; x < normalHi; x += 1) {
      if (hasNormal[x] === 0) continue;
      offsets.push(rowOffset + x);
      pixels.push(rowPixel[x]!);
    }
    if (anyWindow) {
      for (let x = 0; x < width; x += 1) {
        if (hasWindow[x] !== 0 && (hasNormal[x] === 0 || windowRank[x]! < normalRank[x]!)) {
          objWindowMask[rowOffset + x] = 1;
        }
      }
    }
  }

  return { offsets, pixels, objWindowMask, evaluatedOamByScanline };
}

export function compositeGbaObjScanlines<T>(
  width: number,
  height: number,
  rasters: readonly Readonly<GbaObjRaster<T>>[],
  cycleBudget = GBA_OBJ_CYCLE_BUDGET,
): GbaObjComposite<T> {
  const sparse = compositeGbaObjScanlinesSparse(width, height, rasters, cycleBudget);
  const normalPixels: (T | null)[] = new Array(width * height).fill(null);
  for (let i = 0; i < sparse.offsets.length; i += 1) normalPixels[sparse.offsets[i]!] = sparse.pixels[i]!;
  return {
    normalPixels,
    objWindowMask: sparse.objWindowMask,
    evaluatedOamByScanline: sparse.evaluatedOamByScanline,
  };
}
