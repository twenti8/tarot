export type ArcanaType = 'major' | 'minor';

export type SuitType = 'major' | 'wands' | 'cups' | 'swords' | 'pentacles';

export type YesNoValue = 'yes' | 'no' | 'maybe';

export type SpreadMode = 'one-card' | 'three-card' | 'celtic-cross';

export type ThreeCardVariant = 'time' | 'guidance';

export type GalleryFilter = 'all' | SuitType;

export interface TarotCard {
  id: string;
  deckIndex: number; // 0..77
  number: number; // 0..21 for major, 1..14 for minor
  romanNumeral: string;
  nameEn: string;
  nameTh: string;
  arcana: ArcanaType;
  suit: SuitType;
  suitLabelTh: string;
  keywordsUp: string[];
  keywordsRev: string[];
  meaningUp: string;
  meaningRev: string;
  yesNo: YesNoValue;
  yesNoReason: string;
  visualMotif: string;
  accentTint: 'sky' | 'sun' | 'lavender' | 'mint' | 'rose';
}

export interface SpreadPosition {
  index: number;
  titleTh: string;
  subtitleTh: string;
}

export interface DrawnCard {
  card: TarotCard;
  isReversed: boolean;
  isRevealed: boolean;
  position: SpreadPosition;
}

export interface CardArtworkEntry {
  cardId: string;
  dataUrl: string;
  blob?: Blob;
  source: 'upload';
  updatedAt: number;
}
