import { useEffect, useRef, useState } from 'react';
import {
  SPRITE_ASSETS,
  getCandidateStaticPaths,
  type SpriteAssetKey,
} from '../data/spriteManifest';
import { sliceSpriteSheetBlob } from './spriteCropper';

async function fetchStaticImageBlobForKey(key: SpriteAssetKey): Promise<Blob | null> {
  const candidates = getCandidateStaticPaths(key);
  for (const path of candidates) {
    try {
      const res = await fetch(path, { cache: 'no-cache' });
      if (!res.ok) continue;
      const contentType = (res.headers.get('content-type') ?? '').toLowerCase();
      // Guard against Vite/Express SPA fallback returning 200 text/html for missing files
      if (!contentType.startsWith('image/')) {
        continue;
      }
      const blob = await res.blob();
      if (blob.size > 0) {
        return blob;
      }
    } catch {
      // Try next extension
    }
  }
  return null;
}

export function useTarotDeckAssets() {
  const [slicedCardImages, setSlicedCardImages] = useState<Record<string, string>>({});
  const [cardBackUrl, setCardBackUrl] = useState<string | null>(null);
  const cardBackObjectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadStaticAssets = async () => {
      const nextSliced: Record<string, string> = {};
      let nextCardBack: string | null = null;

      await Promise.all(
        SPRITE_ASSETS.map(async (spec) => {
          const blob = await fetchStaticImageBlobForKey(spec.key);
          if (!blob || cancelled) return;

          if (spec.kind === 'back') {
            nextCardBack = URL.createObjectURL(blob);
          } else {
            const sliced = await sliceSpriteSheetBlob(blob, spec, 'static');
            Object.assign(nextSliced, sliced);
          }
        }),
      );

      if (cancelled) {
        if (nextCardBack) {
          URL.revokeObjectURL(nextCardBack);
        }
        return;
      }

      if (cardBackObjectUrlRef.current) {
        URL.revokeObjectURL(cardBackObjectUrlRef.current);
      }
      cardBackObjectUrlRef.current = nextCardBack;
      setCardBackUrl(nextCardBack);
      setSlicedCardImages(nextSliced);
    };

    void loadStaticAssets();

    return () => {
      cancelled = true;
      if (cardBackObjectUrlRef.current) {
        URL.revokeObjectURL(cardBackObjectUrlRef.current);
        cardBackObjectUrlRef.current = null;
      }
    };
  }, []);

  return {
    slicedCardImages,
    cardBackUrl,
  };
}
