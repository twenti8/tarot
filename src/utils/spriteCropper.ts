import type { SpriteAssetSpec } from '../data/spriteManifest';

export interface CropBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Span {
  start: number;
  end: number;
}

function median3(a: number, b: number, c: number, d: number): number {
  const arr = [a, b, c, d].sort((x, y) => x - y);
  return Math.round((arr[1] + arr[2]) / 2);
}

function sampleBackgroundColor(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
): [number, number, number] {
  const pts: Array<[number, number]> = [
    [Math.min(2, width - 1), Math.min(2, height - 1)],
    [Math.max(0, width - 3), Math.min(2, height - 1)],
    [Math.min(2, width - 1), Math.max(0, height - 3)],
    [Math.max(0, width - 3), Math.max(0, height - 3)],
  ];
  const samples = pts.map(([x, y]) => {
    const idx = (y * width + x) * 4;
    return [pixels[idx], pixels[idx + 1], pixels[idx + 2]] as const;
  });

  return [
    median3(samples[0][0], samples[1][0], samples[2][0], samples[3][0]),
    median3(samples[0][1], samples[1][1], samples[2][1], samples[3][1]),
    median3(samples[0][2], samples[1][2], samples[2][2], samples[3][2]),
  ];
}

function groupActiveIndices(
  indices: number[],
  maxGap: number,
  minSpanLength: number,
): Span[] {
  const spans: Span[] = [];
  for (const idx of indices) {
    if (spans.length === 0 || idx > spans[spans.length - 1].end + maxGap) {
      spans.push({ start: idx, end: idx });
    } else {
      spans[spans.length - 1].end = idx;
    }
  }
  return spans.filter((s) => s.end - s.start + 1 >= minSpanLength);
}

function isForegroundPixel(
  pixels: Uint8ClampedArray,
  offset: number,
  bg: readonly [number, number, number],
  threshold: number,
): boolean {
  const dr = Math.abs(pixels[offset] - bg[0]);
  const dg = Math.abs(pixels[offset + 1] - bg[1]);
  const db = Math.abs(pixels[offset + 2] - bg[2]);
  return dr > threshold || dg > threshold || db > threshold;
}

function tryDetectAtThreshold(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  bg: readonly [number, number, number],
  rowCounts: readonly number[],
  threshold: number,
): CropBox[] | null {
  const minRowPixels = Math.max(8, Math.floor(width * 0.015));
  const rowGap = Math.max(4, Math.floor(height * 0.008));
  const minBandHeight = Math.max(20, Math.floor(height * 0.14));

  const activeRows: number[] = [];
  for (let y = 0; y < height; y++) {
    let count = 0;
    const rowBase = y * width * 4;
    for (let x = 0; x < width; x++) {
      if (isForegroundPixel(pixels, rowBase + x * 4, bg, threshold)) {
        count++;
      }
    }
    if (count > minRowPixels) {
      activeRows.push(y);
    }
  }

  const rowBands = groupActiveIndices(activeRows, rowGap, minBandHeight);
  if (rowBands.length !== rowCounts.length) {
    return null;
  }

  const boxes: CropBox[] = [];
  const colGap = Math.max(4, Math.floor(width * 0.006));
  const minColWidth = Math.max(16, Math.floor(width * 0.04));

  for (let r = 0; r < rowBands.length; r++) {
    const band = rowBands[r];
    const expectedCols = rowCounts[r];
    const bandHeight = band.end - band.start + 1;
    const minColPixels = Math.max(6, Math.floor(bandHeight * 0.06));

    const activeCols: number[] = [];
    for (let x = 0; x < width; x++) {
      let count = 0;
      for (let y = band.start; y <= band.end; y++) {
        if (isForegroundPixel(pixels, (y * width + x) * 4, bg, threshold)) {
          count++;
        }
      }
      if (count > minColPixels) {
        activeCols.push(x);
      }
    }

    const colSpans = groupActiveIndices(activeCols, colGap, minColWidth);
    if (colSpans.length !== expectedCols) {
      return null;
    }

    // Tighten individual card top/bottom inside each horizontal span
    for (const col of colSpans) {
      const spanWidth = col.end - col.start + 1;
      const minSpanRowPixels = Math.max(4, Math.floor(spanWidth * 0.05));
      let top = band.start;
      let bottom = band.end;

      for (let y = band.start; y <= band.end; y++) {
        let count = 0;
        for (let x = col.start; x <= col.end; x++) {
          if (isForegroundPixel(pixels, (y * width + x) * 4, bg, threshold)) {
            count++;
          }
        }
        if (count > minSpanRowPixels) {
          top = y;
          break;
        }
      }

      for (let y = band.end; y >= top; y--) {
        let count = 0;
        for (let x = col.start; x <= col.end; x++) {
          if (isForegroundPixel(pixels, (y * width + x) * 4, bg, threshold)) {
            count++;
          }
        }
        if (count > minSpanRowPixels) {
          bottom = y;
          break;
        }
      }

      boxes.push({
        x: col.start,
        y: top,
        width: col.end - col.start + 1,
        height: Math.max(1, bottom - top + 1),
      });
    }
  }

  return boxes;
}

/**
 * Pure pixel-based sprite sheet auto-cropper.
 * Detects uniform background color from the corners and slices cards row-by-row (left-to-right).
 */
export function detectSpriteCardBoxes(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  rowCounts: readonly number[],
): CropBox[] {
  const bg = sampleBackgroundColor(pixels, width, height);
  const thresholds = [14, 18, 10, 22, 8, 28];

  for (const threshold of thresholds) {
    const detected = tryDetectAtThreshold(pixels, width, height, bg, rowCounts, threshold);
    if (detected) {
      return detected;
    }
  }

  // Fallback proportional grid split if an unconventional image has joined borders
  const rowCount = rowCounts.length;
  const rowHeight = Math.floor(height / rowCount);
  const boxes: CropBox[] = [];

  for (let r = 0; r < rowCount; r++) {
    const count = rowCounts[r];
    const cardWidth = Math.floor(width / count);
    for (let c = 0; c < count; c++) {
      boxes.push({
        x: c * cardWidth,
        y: r * rowHeight,
        width: cardWidth,
        height: rowHeight,
      });
    }
  }

  return boxes;
}

const memorySlicedSheetCache = new Map<string, Record<string, string>>();

export function getCachedSlicedCards(cacheKey: string): Record<string, string> | undefined {
  return memorySlicedSheetCache.get(cacheKey);
}

export function clearMemorySlicedCache(): void {
  for (const cardMap of memorySlicedSheetCache.values()) {
    for (const url of Object.values(cardMap)) {
      if (url.startsWith('blob:')) {
        URL.revokeObjectURL(url);
      }
    }
  }
  memorySlicedSheetCache.clear();
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('ไม่สามารถโหลดไฟล์ภาพชุดไพ่ได้'));
    img.src = src;
  });
}

function canvasToObjectUrl(canvas: HTMLCanvasElement): Promise<string> {
  return new Promise((resolve) => {
    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(URL.createObjectURL(blob));
          } else {
            resolve(canvas.toDataURL('image/jpeg', 0.92));
          }
        },
        'image/jpeg',
        0.92,
      );
      return;
    }
    resolve(canvas.toDataURL('image/jpeg', 0.92));
  });
}

/**
 * Slices a sprite sheet Blob into individual card Object URLs keyed by TarotCard['id'],
 * caching the result in memory.
 */
export async function sliceSpriteSheetBlob(
  blob: Blob,
  spec: SpriteAssetSpec,
  cacheSignature: string,
): Promise<Record<string, string>> {
  const fullCacheKey = `${spec.key}:${cacheSignature}`;
  const cached = memorySlicedSheetCache.get(fullCacheKey);
  if (cached) {
    return cached;
  }

  const tempUrl = URL.createObjectURL(blob);
  try {
    const img = await loadImageElement(tempUrl);
    const width = img.naturalWidth;
    const height = img.naturalHeight;
    if (!width || !height) {
      throw new Error(`Invalid image dimensions for ${spec.fileName}`);
    }

    const sourceCanvas = document.createElement('canvas');
    sourceCanvas.width = width;
    sourceCanvas.height = height;
    const sourceCtx = sourceCanvas.getContext('2d', { willReadFrequently: true });
    if (!sourceCtx) {
      throw new Error('Canvas 2D context unavailable');
    }
    sourceCtx.drawImage(img, 0, 0, width, height);

    const imageData = sourceCtx.getImageData(0, 0, width, height);
    const boxes = detectSpriteCardBoxes(imageData.data, width, height, spec.rowCounts);

    const result: Record<string, string> = {};
    const cardCanvas = document.createElement('canvas');
    const cardCtx = cardCanvas.getContext('2d');
    if (!cardCtx) {
      throw new Error('Card crop Canvas 2D context unavailable');
    }

    for (let i = 0; i < spec.cardIds.length; i++) {
      const box = boxes[i];
      const cardId = spec.cardIds[i];
      if (!box || !cardId) continue;

      cardCanvas.width = box.width;
      cardCanvas.height = box.height;
      cardCtx.clearRect(0, 0, box.width, box.height);
      cardCtx.drawImage(
        sourceCanvas,
        box.x,
        box.y,
        box.width,
        box.height,
        0,
        0,
        box.width,
        box.height,
      );

      result[cardId] = await canvasToObjectUrl(cardCanvas);
    }

    // Revoke any older cached version for this sheet key before setting the new one
    for (const [key, oldMap] of memorySlicedSheetCache.entries()) {
      if (key.startsWith(`${spec.key}:`)) {
        for (const url of Object.values(oldMap)) {
          if (url.startsWith('blob:')) URL.revokeObjectURL(url);
        }
        memorySlicedSheetCache.delete(key);
      }
    }

    memorySlicedSheetCache.set(fullCacheKey, result);
    return result;
  } finally {
    URL.revokeObjectURL(tempUrl);
  }
}
