import type { SpriteAssetKey } from '../data/spriteManifest';
import type { CardArtworkEntry } from '../types/tarot';

const DB_NAME = 'pastel-sky-tarot-db';
const DB_VERSION = 2;
const CARD_STORE = 'card-artworks';
const SPRITE_STORE = 'sprite-sheets';

export interface StoredSpriteSheetEntry {
  key: SpriteAssetKey;
  blob: Blob;
  fileName: string;
  updatedAt: number;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this environment'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(CARD_STORE)) {
        db.createObjectStore(CARD_STORE, { keyPath: 'cardId' });
      }
      if (!db.objectStoreNames.contains(SPRITE_STORE)) {
        db.createObjectStore(SPRITE_STORE, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

function dataUrlToBlob(dataUrl: string): Blob | undefined {
  try {
    const [header, base64] = dataUrl.split(',');
    if (!header || !base64) return undefined;
    const mimeMatch = header.match(/data:([^;]+);base64/);
    const mimeType = mimeMatch?.[1] || 'image/png';
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: mimeType });
  } catch {
    return undefined;
  }
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to convert Blob to dataUrl'));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error('Failed to read Blob'));
    reader.readAsDataURL(blob);
  });
}

export async function loadAllArtworks(): Promise<Record<string, CardArtworkEntry>> {
  try {
    const db = await openDatabase();
    const rawEntries = await new Promise<CardArtworkEntry[]>((resolve, reject) => {
      const tx = db.transaction(CARD_STORE, 'readonly');
      const store = tx.objectStore(CARD_STORE);
      const request = store.getAll();

      request.onsuccess = () => resolve((request.result as CardArtworkEntry[]) ?? []);
      request.onerror = () => reject(request.error ?? new Error('Failed to read artworks'));
    });

    const map: Record<string, CardArtworkEntry> = {};
    for (const entry of rawEntries) {
      if (!entry?.cardId) continue;
      let resolvedUrl = entry.dataUrl;
      if (!resolvedUrl && entry.blob instanceof Blob) {
        resolvedUrl = await blobToDataUrl(entry.blob);
      }
      if (resolvedUrl) {
        map[entry.cardId] = { ...entry, dataUrl: resolvedUrl };
      }
    }
    return map;
  } catch {
    return {};
  }
}

export async function saveCardArtwork(entry: CardArtworkEntry): Promise<void> {
  const db = await openDatabase();
  const payload: CardArtworkEntry = {
    ...entry,
    blob: entry.blob ?? dataUrlToBlob(entry.dataUrl),
  };
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(CARD_STORE, 'readwrite');
    const store = tx.objectStore(CARD_STORE);
    const request = store.put(payload);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error ?? new Error('Failed to save artwork'));
  });
}

export async function deleteCardArtwork(cardId: string): Promise<void> {
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(CARD_STORE, 'readwrite');
    const store = tx.objectStore(CARD_STORE);
    const request = store.delete(cardId);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error ?? new Error('Failed to delete artwork'));
  });
}

export async function loadAllSpriteSheets(): Promise<
  Partial<Record<SpriteAssetKey, StoredSpriteSheetEntry>>
> {
  try {
    const db = await openDatabase();
    const entries = await new Promise<StoredSpriteSheetEntry[]>((resolve, reject) => {
      const tx = db.transaction(SPRITE_STORE, 'readonly');
      const store = tx.objectStore(SPRITE_STORE);
      const request = store.getAll();
      request.onsuccess = () => resolve((request.result as StoredSpriteSheetEntry[]) ?? []);
      request.onerror = () => reject(request.error ?? new Error('Failed to read sprite sheets'));
    });

    const map: Partial<Record<SpriteAssetKey, StoredSpriteSheetEntry>> = {};
    for (const entry of entries) {
      if (entry?.key && entry.blob instanceof Blob) {
        map[entry.key] = entry;
      }
    }
    return map;
  } catch {
    return {};
  }
}

export async function saveSpriteSheet(
  key: SpriteAssetKey,
  blob: Blob,
  fileName: string,
): Promise<StoredSpriteSheetEntry> {
  const db = await openDatabase();
  const entry: StoredSpriteSheetEntry = {
    key,
    blob,
    fileName,
    updatedAt: Date.now(),
  };
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(SPRITE_STORE, 'readwrite');
    const store = tx.objectStore(SPRITE_STORE);
    const request = store.put(entry);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error ?? new Error('Failed to save sprite sheet'));
  });
  return entry;
}

export async function clearAllSpriteSheets(): Promise<void> {
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(SPRITE_STORE, 'readwrite');
    const store = tx.objectStore(SPRITE_STORE);
    const request = store.clear();
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error ?? new Error('Failed to clear sprite sheets'));
  });
}

export async function compressImageFileToDataUrl(file: File): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพได้'));
      }
    };
    reader.onerror = () => reject(new Error('เกิดข้อผิดพลาดระหว่างอ่านไฟล์รูปภาพ'));
    reader.readAsDataURL(file);
  });

  if (typeof Image === 'undefined' || typeof document === 'undefined') {
    return rawDataUrl;
  }

  return await new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxW = 720;
      const maxH = 1080;
      let width = img.naturalWidth || maxW;
      let height = img.naturalHeight || maxH;

      const scale = Math.min(1, maxW / width, maxH / height);
      width = Math.round(width * scale);
      height = Math.round(height * scale);

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      try {
        const compressed = canvas.toDataURL('image/webp', 0.88);
        resolve(compressed.startsWith('data:image/') ? compressed : rawDataUrl);
      } catch {
        resolve(rawDataUrl);
      }
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}
