import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SPRITE_ASSETS,
  SPRITE_SHEETS,
  getCandidateStaticPaths,
  matchUploadedFilenameToSpriteKey,
} from '../data/spriteManifest.ts';
import { TAROT_DECK } from '../data/tarotDeck.ts';
import { detectSpriteCardBoxes } from './spriteCropper.ts';

function createSyntheticSpriteBuffer(
  width: number,
  height: number,
  rows: Array<{ y: number; h: number; cols: Array<{ x: number; w: number }> }>,
): Uint8ClampedArray {
  const buf = new Uint8ClampedArray(width * height * 4);
  // Warm cream background (#F9F4EA) with slight JPEG-style +/-2 noise
  for (let i = 0; i < width * height; i++) {
    const jitter = (i % 3) - 1;
    buf[i * 4] = 249 + jitter;
    buf[i * 4 + 1] = 244 + jitter;
    buf[i * 4 + 2] = 234 + jitter;
    buf[i * 4 + 3] = 255;
  }

  // Paint cards in pastel sky blue (#9CC8EB) with gold border (#D4B46A)
  for (const row of rows) {
    for (const col of row.cols) {
      for (let y = row.y; y < row.y + row.h; y++) {
        for (let x = col.x; x < col.x + col.w; x++) {
          const idx = (y * width + x) * 4;
          buf[idx] = 160;
          buf[idx + 1] = 200;
          buf[idx + 2] = 230;
          buf[idx + 3] = 255;
        }
      }
    }
  }

  return buf;
}

test('detectSpriteCardBoxes accurately slices 11-card Major Arcana grid (6 top + 5 bottom)', () => {
  const w = 1200;
  const h = 680;
  const topCols = Array.from({ length: 6 }, (_, i) => ({ x: 60 + i * 185, w: 150 }));
  const botCols = Array.from({ length: 5 }, (_, i) => ({ x: 152 + i * 185, w: 150 }));
  const pixels = createSyntheticSpriteBuffer(w, h, [
    { y: 30, h: 280, cols: topCols },
    { y: 360, h: 280, cols: botCols },
  ]);

  const boxes = detectSpriteCardBoxes(pixels, w, h, [6, 5]);
  assert.equal(boxes.length, 11);
  assert.deepEqual(boxes[0], { x: 60, y: 30, width: 150, height: 280 });
  assert.deepEqual(boxes[5], { x: 60 + 5 * 185, y: 30, width: 150, height: 280 });
  assert.deepEqual(boxes[6], { x: 152, y: 360, width: 150, height: 280 });
  assert.deepEqual(boxes[10], { x: 152 + 4 * 185, y: 360, width: 150, height: 280 });
});

test('detectSpriteCardBoxes accurately slices 7-card Minor Arcana grid (4 top + 3 bottom)', () => {
  const w = 1000;
  const h = 600;
  const topCols = Array.from({ length: 4 }, (_, i) => ({ x: 80 + i * 220, w: 170 }));
  const botCols = Array.from({ length: 3 }, (_, i) => ({ x: 190 + i * 220, w: 170 }));
  const pixels = createSyntheticSpriteBuffer(w, h, [
    { y: 24, h: 250, cols: topCols },
    { y: 320, h: 250, cols: botCols },
  ]);

  const boxes = detectSpriteCardBoxes(pixels, w, h, [4, 3]);
  assert.equal(boxes.length, 7);
  assert.deepEqual(boxes[0], { x: 80, y: 24, width: 170, height: 250 });
  assert.deepEqual(boxes[3], { x: 80 + 3 * 220, y: 24, width: 170, height: 250 });
  assert.deepEqual(boxes[4], { x: 190, y: 320, width: 170, height: 250 });
  assert.deepEqual(boxes[6], { x: 190 + 2 * 220, y: 320, width: 170, height: 250 });
});

test('matchUploadedFilenameToSpriteKey matches canonical 11 tarot sheet filenames', () => {
  assert.equal(matchUploadedFilenameToSpriteKey('card_back.jpg'), 'card_back');
  assert.equal(matchUploadedFilenameToSpriteKey('Card-Back.PNG'), 'card_back');
  assert.equal(matchUploadedFilenameToSpriteKey('major_1.jpg'), 'major_1');
  assert.equal(matchUploadedFilenameToSpriteKey('cups_2 (1).jpg'), 'cups_2');
  assert.equal(matchUploadedFilenameToSpriteKey('PENTACLES_1.WEBP'), 'pentacles_1');
  assert.equal(matchUploadedFilenameToSpriteKey('random_photo.jpg'), null);
});

test('SPRITE_SHEETS covers all 78 unique tarot cards cleanly', () => {
  assert.equal(SPRITE_ASSETS.length, 11);
  assert.equal(SPRITE_SHEETS.length, 10);

  const mappedIds = SPRITE_SHEETS.flatMap((s) => s.cardIds);
  assert.equal(mappedIds.length, 78);
  assert.equal(new Set(mappedIds).size, 78);

  const deckIds = new Set(TAROT_DECK.map((c) => c.id));
  for (const id of mappedIds) {
    assert.ok(deckIds.has(id), `Expected ${id} in TAROT_DECK`);
  }
});

test('getCandidateStaticPaths tries .jpg, .jpeg, then .png in order', () => {
  assert.deepEqual(getCandidateStaticPaths('major_1'), [
    '/tarot/major_1.jpg',
    '/tarot/major_1.jpeg',
    '/tarot/major_1.png',
  ]);
  assert.deepEqual(getCandidateStaticPaths('card_back'), [
    '/tarot/card_back.jpg',
    '/tarot/card_back.jpeg',
    '/tarot/card_back.png',
  ]);
});

