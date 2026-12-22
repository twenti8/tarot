import type { TarotCard } from '../types/tarot';
import { MAJOR_ARCANA } from './majorArcana';
import { WANDS_AND_CUPS } from './minorWandsCups';
import { SWORDS_AND_PENTACLES } from './minorSwordsPentacles';

export const TAROT_DECK: TarotCard[] = [
  ...MAJOR_ARCANA,
  ...WANDS_AND_CUPS,
  ...SWORDS_AND_PENTACLES,
];

export const TAROT_DECK_MAP: Record<string, TarotCard> = Object.fromEntries(
  TAROT_DECK.map((card) => [card.id, card]),
);
