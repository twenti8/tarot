import React from 'react';
import type { TarotCard } from '../types/tarot';

interface TarotCardArtworkProps {
  card: TarotCard;
  imageUrl?: string;
  compact?: boolean;
  className?: string;
}

const IDLE_WASH_CLASSES: Record<TarotCard['accentTint'], string> = {
  sky: 'from-[#CBE7FC]/85 via-[#E8F4FC]/85 to-[#FFFBE6]/90',
  sun: 'from-[#CFE9FC]/80 via-[#FCE89C]/75 to-[#FFFBE6]/95',
  lavender: 'from-[#D8DCF8]/80 via-[#E8F4FC]/85 to-[#FDF7E7]/90',
  mint: 'from-[#C7E8F9]/80 via-[#E5F5EC]/85 to-[#FFFBE6]/90',
  rose: 'from-[#D4E9FC]/80 via-[#FCE8EA]/80 to-[#FFFBE6]/90',
};

export const TarotCardArtwork: React.FC<TarotCardArtworkProps> = ({
  card,
  imageUrl,
  compact = false,
  className = '',
}) => {
  // When cropped card image is ready, show it full-bleed with clean rounded corners and zero duplicate SVG borders
  if (imageUrl) {
    return (
      <div
        className={`relative w-full h-full rounded-[14px] overflow-hidden bg-[#FDFBF5] shadow-[0_10px_28px_rgba(125,108,74,0.16)] border border-[#D4B46A]/45 select-none ${className}`}
      >
        <img
          src={imageUrl}
          alt={`${card.nameEn} (${card.nameTh})`}
          className="w-full h-full object-cover"
          draggable={false}
        />
      </div>
    );
  }

  // Clean pastel fallback card when the sheet file has not been added/uploaded yet
  const washClass = IDLE_WASH_CLASSES[card.accentTint];
  const titleEn = card.nameEn.toUpperCase().startsWith(card.romanNumeral.toUpperCase())
    ? card.nameEn
    : `${card.romanNumeral} · ${card.nameEn}`;

  return (
    <div
      className={`relative w-full h-full rounded-[14px] overflow-hidden bg-[#FDFBF5] p-[5px] sm:p-[6px] shadow-[0_10px_28px_rgba(125,108,74,0.14)] border border-[#D4B46A]/80 flex flex-col select-none ${className}`}
    >
      <div
        className={`relative flex-1 min-h-0 rounded-[10px] border border-[#D4B46A]/65 bg-gradient-to-b ${washClass} flex flex-col items-center justify-center p-2.5 text-center`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 80 80"
          className={`${compact ? 'w-10 h-10' : 'w-14 h-14'} opacity-65 mb-2`}
        >
          <path
            d="M44 16a18 18 0 1 0 14 29 14.5 14.5 0 0 1-14-29z"
            fill="#FCE89C"
            stroke="#B69346"
            strokeWidth="1.2"
          />
          <path
            d="M55 15l1.8 5.2L62 22l-5.2 1.8L55 29l-1.8-5.2L48 22l5.2-1.8z"
            fill="#FFFBE6"
            stroke="#B69346"
            strokeWidth="0.9"
          />
        </svg>
        <p
          className={`font-bold text-[#4D3D20] leading-tight uppercase ${
            compact ? 'text-[8px]' : 'text-[10.5px]'
          }`}
        >
          {titleEn}
        </p>
        <p
          className={`font-semibold text-[#6D5A35] leading-tight mt-0.5 ${
            compact ? 'text-[8.5px]' : 'text-xs'
          }`}
        >
          {card.nameTh}
        </p>
      </div>
    </div>
  );
};
