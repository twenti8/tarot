import { MAJOR_ARCANA } from './majorArcana';
import { SWORDS_AND_PENTACLES } from './minorSwordsPentacles';
import { WANDS_AND_CUPS } from './minorWandsCups';

export type SpriteAssetKey =
  | 'card_back'
  | 'major_1'
  | 'major_2'
  | 'wands_1'
  | 'wands_2'
  | 'cups_1'
  | 'cups_2'
  | 'swords_1'
  | 'swords_2'
  | 'pentacles_1'
  | 'pentacles_2';

export interface SpriteAssetSpec {
  key: SpriteAssetKey;
  path: string;
  fileName: string;
  labelTh: string;
  kind: 'back' | 'sheet';
  rowCounts: readonly number[];
  cardIds: readonly string[];
}

const wands = WANDS_AND_CUPS.filter((c) => c.suit === 'wands').map((c) => c.id);
const cups = WANDS_AND_CUPS.filter((c) => c.suit === 'cups').map((c) => c.id);
const swords = SWORDS_AND_PENTACLES.filter((c) => c.suit === 'swords').map((c) => c.id);
const pentacles = SWORDS_AND_PENTACLES.filter((c) => c.suit === 'pentacles').map((c) => c.id);

export const SPRITE_ASSETS: readonly SpriteAssetSpec[] = [
  {
    key: 'card_back',
    path: '/tarot/card_back.jpg',
    fileName: 'card_back',
    labelTh: 'ลายหลังไพ่',
    kind: 'back',
    rowCounts: [1],
    cardIds: [],
  },
  {
    key: 'major_1',
    path: '/tarot/major_1.jpg',
    fileName: 'major_1',
    labelTh: 'ชุดใหญ่ 1: 0–X',
    kind: 'sheet',
    rowCounts: [6, 5],
    cardIds: MAJOR_ARCANA.slice(0, 11).map((c) => c.id),
  },
  {
    key: 'major_2',
    path: '/tarot/major_2.jpg',
    fileName: 'major_2',
    labelTh: 'ชุดใหญ่ 2: XI–XXI',
    kind: 'sheet',
    rowCounts: [6, 5],
    cardIds: MAJOR_ARCANA.slice(11, 22).map((c) => c.id),
  },
  {
    key: 'wands_1',
    path: '/tarot/wands_1.jpg',
    fileName: 'wands_1',
    labelTh: 'ไม้เท้า 1: 1–7',
    kind: 'sheet',
    rowCounts: [4, 3],
    cardIds: wands.slice(0, 7),
  },
  {
    key: 'wands_2',
    path: '/tarot/wands_2.jpg',
    fileName: 'wands_2',
    labelTh: 'ไม้เท้า 2: 8–King',
    kind: 'sheet',
    rowCounts: [4, 3],
    cardIds: wands.slice(7, 14),
  },
  {
    key: 'cups_1',
    path: '/tarot/cups_1.jpg',
    fileName: 'cups_1',
    labelTh: 'ถ้วย 1: 1–7',
    kind: 'sheet',
    rowCounts: [4, 3],
    cardIds: cups.slice(0, 7),
  },
  {
    key: 'cups_2',
    path: '/tarot/cups_2.jpg',
    fileName: 'cups_2',
    labelTh: 'ถ้วย 2: 8–King',
    kind: 'sheet',
    rowCounts: [4, 3],
    cardIds: cups.slice(7, 14),
  },
  {
    key: 'swords_1',
    path: '/tarot/swords_1.jpg',
    fileName: 'swords_1',
    labelTh: 'ดาบ 1: 1–7',
    kind: 'sheet',
    rowCounts: [4, 3],
    cardIds: swords.slice(0, 7),
  },
  {
    key: 'swords_2',
    path: '/tarot/swords_2.jpg',
    fileName: 'swords_2',
    labelTh: 'ดาบ 2: 8–King',
    kind: 'sheet',
    rowCounts: [4, 3],
    cardIds: swords.slice(7, 14),
  },
  {
    key: 'pentacles_1',
    path: '/tarot/pentacles_1.jpg',
    fileName: 'pentacles_1',
    labelTh: 'เหรียญ 1: 1–7',
    kind: 'sheet',
    rowCounts: [4, 3],
    cardIds: pentacles.slice(0, 7),
  },
  {
    key: 'pentacles_2',
    path: '/tarot/pentacles_2.jpg',
    fileName: 'pentacles_2',
    labelTh: 'เหรียญ 2: 8–King',
    kind: 'sheet',
    rowCounts: [4, 3],
    cardIds: pentacles.slice(7, 14),
  },
] as const;

export const STATIC_EXTENSIONS = ['.jpg', '.jpeg', '.png'] as const;

export function getCandidateStaticPaths(key: SpriteAssetKey): string[] {
  return STATIC_EXTENSIONS.map((ext) => `/tarot/${key}${ext}`);
}

export const SPRITE_SHEETS = SPRITE_ASSETS.filter(
  (asset): asset is SpriteAssetSpec & { kind: 'sheet' } => asset.kind === 'sheet',
);

const VALID_KEYS = new Set<string>(SPRITE_ASSETS.map((a) => a.key));

/**
 * Matches an uploaded filename (e.g. "major_1.jpg", "Card-Back.PNG", "cups_2 (1).jpg")
 * to its canonical SpriteAssetKey.
 */
export function matchUploadedFilenameToSpriteKey(filename: string): SpriteAssetKey | null {
  const stem = filename
    .trim()
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[\s-]+/g, '_')
    .replace(/_\(\d+\)$/, '');

  if (VALID_KEYS.has(stem)) {
    return stem as SpriteAssetKey;
  }

  for (const key of VALID_KEYS) {
    if (stem === key || stem.endsWith(`/${key}`) || stem.endsWith(`\\${key}`)) {
      return key as SpriteAssetKey;
    }
  }

  return null;
}
