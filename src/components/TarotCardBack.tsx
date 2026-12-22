import React from 'react';

interface TarotCardBackProps {
  imageUrl?: string | null;
  className?: string;
}

export const TarotCardBack: React.FC<TarotCardBackProps> = ({ imageUrl, className = '' }) => {
  if (imageUrl) {
    return (
      <div
        className={`relative w-full h-full rounded-[14px] overflow-hidden bg-[#FDFBF5] shadow-[0_8px_24px_rgba(125,108,74,0.16)] border border-[#D4B46A]/45 select-none ${className}`}
      >
        <img
          src={imageUrl}
          alt="ลายหลังไพ่ทาโรต์"
          className="w-full h-full object-cover"
          draggable={false}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full rounded-[14px] overflow-hidden bg-[#FDFBF5] p-[5px] shadow-[0_8px_24px_rgba(125,108,74,0.12)] border border-[#D4B46A]/80 select-none ${className}`}
    >
      <svg
        viewBox="0 0 240 360"
        className="w-full h-full rounded-[10px]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="cardBackSky" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stopColor="#CBE7FC" />
            <stop offset="50%" stopColor="#E8F4FC" />
            <stop offset="100%" stopColor="#FFFBE6" />
          </linearGradient>
          <radialGradient id="cardBackGlow" cx="50%" cy="50%" r="48%">
            <stop offset="0%" stopColor="#FCE89C" stopOpacity="0.85" />
            <stop offset="65%" stopColor="#FFFBE6" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#E8F4FC" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="240" height="360" rx="10" fill="url(#cardBackSky)" />
        <circle cx="120" cy="180" r="95" fill="url(#cardBackGlow)" />

        <rect x="10" y="10" width="220" height="340" rx="8" fill="none" stroke="#D4B46A" strokeWidth="1.6" />
        <rect x="16" y="16" width="208" height="328" rx="6" fill="none" stroke="#D4B46A" strokeWidth="0.9" strokeDasharray="3 3" />

        <g fill="#FCE89C" stroke="#B69346" strokeWidth="0.9">
          <path d="M36 32a10 10 0 1 0 8 15 8.5 8.5 0 0 1-8-15z" />
          <path d="M204 32a10 10 0 1 1-8 15 8.5 8.5 0 0 0 8-15z" />
          <path d="M36 328a10 10 0 1 1 8-15 8.5 8.5 0 0 0-8 15z" />
          <path d="M204 328a10 10 0 1 0-8-15 8.5 8.5 0 0 1 8 15z" />
        </g>

        <g fill="#FFFBE6" stroke="#B69346" strokeWidth="0.7">
          <path d="M120 34l2.5 7.5 7.5 2.5-7.5 2.5-2.5 7.5-2.5-7.5-7.5-2.5 7.5-2.5z" />
          <path d="M120 306l2.5 7.5 7.5 2.5-7.5 2.5-2.5 7.5-2.5-7.5-7.5-2.5 7.5-2.5z" />
          <path d="M44 180l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5-5.5-2 5.5-2z" />
          <path d="M196 180l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5-5.5-2 5.5-2z" />
        </g>

        <g stroke="#B69346" fill="none" strokeWidth="1.1">
          <circle cx="120" cy="180" r="56" strokeOpacity="0.85" />
          <circle cx="120" cy="180" r="46" strokeDasharray="2 3" strokeOpacity="0.7" />
          <path d="M120 108 L138 162 L192 180 L138 198 L120 252 L102 198 L48 180 L102 162 Z" fill="#FFFBE6" fillOpacity="0.5" />
          <circle cx="120" cy="180" r="22" fill="#CBE7FC" fillOpacity="0.65" />
        </g>

        <path d="M127 166a15 15 0 1 0 10 25 12.5 12.5 0 0 1-10-25z" fill="#FCE89C" stroke="#9E7D34" strokeWidth="1.1" />
        <path d="M128 172l2.2 5.5 5.5 2.2-5.5 2.2-2.2 5.5-2.2-5.5-5.5-2.2 5.5-2.2z" fill="#FFFBE6" stroke="#9E7D34" strokeWidth="0.9" />
      </svg>
    </div>
  );
};
