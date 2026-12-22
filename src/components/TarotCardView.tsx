import React from 'react';
import type { DrawnCard } from '../types/tarot';
import { TarotCardArtwork } from './TarotCardArtwork';
import { TarotCardBack } from './TarotCardBack';

interface TarotCardViewProps {
  drawn: DrawnCard;
  cardImageUrl?: string;
  cardBackUrl?: string | null;
  onFlipOrInspect: () => void;
  sizeClass?: string;
  compact?: boolean;
  hideCaption?: boolean;
}

export const TarotCardView: React.FC<TarotCardViewProps> = ({
  drawn,
  cardImageUrl,
  cardBackUrl,
  onFlipOrInspect,
  sizeClass = 'w-44 h-66 sm:w-48 sm:h-72',
  compact = false,
  hideCaption = false,
}) => {
  const orientationLabel = drawn.isReversed ? 'กลับหัว' : 'ตั้งตรง';
  const ariaLabel = drawn.isRevealed
    ? `${drawn.position.titleTh}: ${drawn.card.nameTh} (${orientationLabel}) — กดเพื่อดูรายละเอียด`
    : `${drawn.position.titleTh} — กดเพื่อเปิดไพ่`;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className={`relative ${sizeClass}`}>
        <button
          type="button"
          onClick={onFlipOrInspect}
          aria-label={ariaLabel}
          className="group relative w-full h-full tarot-perspective focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B46A] focus-visible:ring-offset-2 rounded-[14px] transition-transform duration-200 hover:-translate-y-1 active:scale-[0.98]"
        >
          <div className={`tarot-card-inner ${drawn.isRevealed ? 'is-flipped' : ''}`}>
            {/* Back of Card */}
            <div className="tarot-card-face">
              <TarotCardBack imageUrl={cardBackUrl} />
              {!drawn.isRevealed && (
                <span className="pointer-events-none absolute inset-x-3 bottom-3 rounded-lg bg-[#FDFBF5]/92 border border-[#D4B46A]/65 py-1 text-[11px] font-medium text-[#6F5B35] shadow-sm opacity-95 group-hover:bg-[#FFFBE6] transition-colors">
                  แตะเพื่อเปิดไพ่
                </span>
              )}
            </div>

            {/* Front of Card: rotate only the card artwork 180deg when Reversed */}
            <div className="tarot-card-face tarot-card-front">
              <div
                data-testid={drawn.isRevealed ? `card-orientation-${drawn.card.id}` : undefined}
                data-reversed={drawn.isReversed ? 'true' : 'false'}
                className={`w-full h-full transition-transform duration-300 ${
                  drawn.isReversed ? 'rotate-180' : ''
                }`}
              >
                <TarotCardArtwork
                  card={drawn.card}
                  imageUrl={cardImageUrl}
                  compact={compact}
                />
              </div>
            </div>
          </div>
        </button>
      </div>

      {/* Upright Caption Below Card (always readable even when card is reversed) */}
      {!hideCaption && (
        <div className="text-center max-w-[200px]">
          <p className="text-xs font-semibold text-[#5E4C28] leading-snug">
            {drawn.position.titleTh}
          </p>
          {drawn.isRevealed ? (
            <p className="text-[12px] text-[#6F665A] mt-0.5 leading-snug">
              {drawn.card.nameTh}
              <span aria-hidden="true"> · </span>
              <span className={drawn.isReversed ? 'text-[#9B5E52] font-medium' : 'text-[#5A7B64] font-medium'}>
                {orientationLabel}
              </span>
            </p>
          ) : (
            <p className="text-[11px] text-[#8E8374] mt-0.5">รอเปิดไพ่</p>
          )}
        </div>
      )}
    </div>
  );
};
