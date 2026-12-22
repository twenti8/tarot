import test from 'node:test';
import assert from 'node:assert/strict';
import { TAROT_DECK } from '../data/tarotDeck';
import {
  buildLocalReadingSummary,
  drawCardsFromDeck,
  evaluateYesNo,
  filterAndSearchCards,
  formatReadingForCopy,
  getRequiredCardCount,
  getSpreadPositions,
  shuffleDeck,
} from './tarotLogic';

test('TAROT_DECK contains complete 78 unique cards (22 Major + 56 Minor)', () => {
  assert.equal(TAROT_DECK.length, 78);

  const ids = new Set(TAROT_DECK.map((c) => c.id));
  assert.equal(ids.size, 78);

  const majors = TAROT_DECK.filter((c) => c.suit === 'major');
  const wands = TAROT_DECK.filter((c) => c.suit === 'wands');
  const cups = TAROT_DECK.filter((c) => c.suit === 'cups');
  const swords = TAROT_DECK.filter((c) => c.suit === 'swords');
  const pentacles = TAROT_DECK.filter((c) => c.suit === 'pentacles');

  assert.equal(majors.length, 22);
  assert.equal(wands.length, 14);
  assert.equal(cups.length, 14);
  assert.equal(swords.length, 14);
  assert.equal(pentacles.length, 14);

  for (const card of TAROT_DECK) {
    assert.ok(card.nameEn.trim().length > 0);
    assert.ok(card.nameTh.trim().length > 0);
    assert.ok(card.meaningUp.trim().length > 20);
    assert.ok(card.meaningRev.trim().length > 20);
    assert.ok(card.yesNoReason.trim().length > 5);
    assert.ok(['yes', 'no', 'maybe'].includes(card.yesNo));
  }
});

test('shuffleDeck preserves all elements without mutation', () => {
  const original = TAROT_DECK.map((c) => c.id);
  const shuffled = shuffleDeck(TAROT_DECK, () => 0.42);
  assert.equal(shuffled.length, 78);
  assert.deepEqual(
    TAROT_DECK.map((c) => c.id),
    original,
  );
  assert.deepEqual(
    new Set(shuffled.map((c) => c.id)),
    new Set(original),
  );
});

test('getSpreadPositions returns exact counts for 1-card, 3-card, and 10-card spreads', () => {
  assert.equal(getRequiredCardCount('one-card'), 1);
  assert.equal(getRequiredCardCount('three-card'), 3);
  assert.equal(getRequiredCardCount('celtic-cross'), 10);

  assert.equal(getSpreadPositions('one-card').length, 1);
  assert.equal(getSpreadPositions('three-card', 'time').length, 3);
  assert.equal(getSpreadPositions('three-card', 'guidance')[1].titleTh, '2. อุปสรรคหรือบทเรียน');
  assert.equal(getSpreadPositions('celtic-cross').length, 10);
});

test('drawCardsFromDeck respects allowReversed toggle and selected indices', () => {
  const drawnUpright = drawCardsFromDeck(TAROT_DECK, [17, 0, 6], 'three-card', 'time', false, () => 0.05);
  assert.equal(drawnUpright.length, 3);
  assert.equal(drawnUpright[0].card.id, 'major-17-star');
  assert.equal(drawnUpright[0].isReversed, false);
  assert.equal(drawnUpright[1].card.id, 'major-00-fool');

  const drawnReversed = drawCardsFromDeck(TAROT_DECK, [17], 'one-card', 'time', true, () => 0.1);
  assert.equal(drawnReversed[0].isReversed, true);
});

test('evaluateYesNo handles upright and reversed meanings cleanly', () => {
  const theStar = TAROT_DECK.find((c) => c.id === 'major-17-star')!;
  const uprightEval = evaluateYesNo(theStar, false);
  assert.equal(uprightEval.verdict, 'yes');
  assert.equal(uprightEval.labelTh, 'ใช่ (Yes)');

  const reversedEval = evaluateYesNo(theStar, true);
  assert.equal(reversedEval.verdict, 'maybe');
  assert.equal(reversedEval.labelTh, 'อาจจะ (Maybe)');
  assert.ok(reversedEval.explanationTh.includes('กลับหัว'));
});

test('filterAndSearchCards filters by suit and Thai/English search query', () => {
  assert.equal(filterAndSearchCards(TAROT_DECK, 'all', '').length, 78);
  assert.equal(filterAndSearchCards(TAROT_DECK, 'major', '').length, 22);
  assert.equal(filterAndSearchCards(TAROT_DECK, 'cups', '').length, 14);

  const starByEn = filterAndSearchCards(TAROT_DECK, 'all', 'the star');
  assert.equal(starByEn.length, 1);
  assert.equal(starByEn[0].id, 'major-17-star');

  const starByTh = filterAndSearchCards(TAROT_DECK, 'all', 'เดอะ สตาร์');
  assert.equal(starByTh.length, 1);
  assert.equal(starByTh[0].id, 'major-17-star');
});

test('buildLocalReadingSummary and formatReadingForCopy produce complete Thai reading text', () => {
  const drawn = drawCardsFromDeck(TAROT_DECK, [17, 6, 19], 'three-card', 'time', false);
  const summary = buildLocalReadingSummary('ความรักช่วงนี้เป็นอย่างไร', 'three-card', 'time', drawn);
  assert.ok(summary.includes('ความรักช่วงนี้เป็นอย่างไร'));
  assert.ok(summary.includes('เดอะ สตาร์'));
  assert.ok(summary.includes('เดอะ ซัน'));

  const copied = formatReadingForCopy('ความรักช่วงนี้เป็นอย่างไร', 'three-card', 'time', drawn, summary);
  assert.ok(copied.includes('Pastel Sky Tarot'));
  assert.ok(copied.includes('THE STAR'));
  assert.ok(copied.includes('สรุปคำทำนายภาพรวม'));
});
