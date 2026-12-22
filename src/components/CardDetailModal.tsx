import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, RotateCcw, X } from 'lucide-react';
import type { CardArtworkEntry, TarotCard } from '../types/tarot';
import { evaluateYesNo } from '../utils/tarotLogic';
import { TarotCardArtwork } from './TarotCardArtwork';

interface CardDetailModalProps {
  card: TarotCard | null;
  initialReversed?: boolean;
  positionTitle?: string;
  cardImageUrl?: string;
  customOverride?: CardArtworkEntry;
  onClose: () => void;
  onUploadCustomArt: (card: TarotCard, file: File) => Promise<void>;
  onResetCustomArt: (card: TarotCard) => Promise<void>;
}

export const CardDetailModal: React.FC<CardDetailModalProps> = ({
  card,
  initialReversed = false,
  positionTitle,
  cardImageUrl,
  customOverride,
  onClose,
  onUploadCustomArt,
  onResetCustomArt,
}) => {
  const [viewMode, setViewMode] = useState<'upright' | 'reversed'>(
    initialReversed ? 'reversed' : 'upright',
  );
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setViewMode(initialReversed ? 'reversed' : 'upright');
    setUploadError(null);
  }, [card?.id, initialReversed]);

  useEffect(() => {
    if (!card) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [card, onClose]);

  if (!card) return null;

  const isReversedTab = viewMode === 'reversed';
  const yesNo = evaluateYesNo(card, isReversedTab);
  const keywords = isReversedTab ? card.keywordsRev : card.keywordsUp;
  const meaning = isReversedTab ? card.meaningRev : card.meaningUp;
  const displayUrl = customOverride?.dataUrl ?? cardImageUrl;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('กรุณาเลือกไฟล์รูปภาพ (JPG, PNG หรือ WebP)');
      return;
    }
    setUploadError(null);
    await onUploadCustomArt(card, file);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3C362E]/50 p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="card-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl rounded-3xl bg-[#FDFBF5] border border-[#D4B46A]/80 shadow-2xl overflow-hidden my-auto max-h-[92dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="flex items-center justify-between gap-4 px-5 sm:px-7 py-4 border-b border-[#D4B46A]/30 bg-gradient-to-r from-[#E8F4FC]/70 via-[#FDFBF5] to-[#FFFBE6]/75">
          <div className="min-w-0">
            {positionTitle && (
              <p className="text-xs font-medium text-[#8C6D2B] mb-0.5 truncate">
                {positionTitle}
              </p>
            )}
            <h2
              id="card-modal-title"
              className="text-lg sm:text-xl font-bold text-[#3C362E] truncate"
            >
              {card.romanNumeral} · {card.nameTh}
            </h2>
            <p className="text-xs text-[#6F665A] truncate">
              {card.nameEn} · {card.suitLabelTh}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างรายละเอียดไพ่"
            className="min-h-[44px] min-w-[44px] rounded-xl border border-[#D4B46A]/50 bg-[#FFFBE6] text-[#5E4C28] hover:bg-[#FCE89C]/50 transition-colors flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-7 overflow-y-auto grid grid-cols-1 md:grid-cols-[230px_1fr] gap-6 items-start">
          {/* Left: Card Visual + Optional Custom Single-Card Upload */}
          <div className="flex flex-col items-center gap-3.5">
            <div
              className={`w-48 h-72 sm:w-52 sm:h-78 transition-transform duration-300 ${
                isReversedTab ? 'rotate-180' : ''
              }`}
            >
              <TarotCardArtwork card={card} imageUrl={displayUrl} />
            </div>

            <div className="w-full max-w-[220px] flex flex-col gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                tabIndex={-1}
                aria-hidden="true"
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FFFBE6] hover:bg-[#FCE89C]/60 border border-[#D4B46A]/70 text-[#5E4C28] text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <ImagePlus className="w-4 h-4 shrink-0" />
                <span>เปลี่ยนรูปไพ่ใบนี้</span>
              </button>

              {customOverride && (
                <button
                  type="button"
                  onClick={() => onResetCustomArt(card)}
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-transparent hover:bg-[#F3EEE0] text-[#7B6E5D] text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  <span>กลับไปใช้ภาพจากชุดไพ่</span>
                </button>
              )}

              {uploadError && (
                <p className="text-xs text-[#9B493F] bg-[#FDECE9] border border-[#E7B5AD] rounded-xl px-3 py-2 leading-relaxed text-center">
                  {uploadError}
                </p>
              )}
            </div>
          </div>

          {/* Right: Meanings & Yes/No */}
          <div className="flex flex-col gap-5">
            <div className="inline-flex p-1 rounded-xl bg-[#EFE9D8] border border-[#D4B46A]/40 self-start">
              <button
                type="button"
                onClick={() => setViewMode('upright')}
                className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                  viewMode === 'upright'
                    ? 'bg-[#FDFBF5] text-[#3C362E] shadow-sm border border-[#D4B46A]/50'
                    : 'text-[#6F665A] hover:text-[#3C362E]'
                }`}
              >
                ความหมายตั้งตรง (Upright)
              </button>
              <button
                type="button"
                onClick={() => setViewMode('reversed')}
                className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                  viewMode === 'reversed'
                    ? 'bg-[#FDFBF5] text-[#3C362E] shadow-sm border border-[#D4B46A]/50'
                    : 'text-[#6F665A] hover:text-[#3C362E]'
                }`}
              >
                ความหมายกลับหัว (Reversed)
              </button>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#8C6D2B] mb-1">คำสำคัญประจำไพ่</p>
              <p className="text-sm text-[#4F473C] leading-relaxed">
                {keywords.join(' · ')}
              </p>
            </div>

            <div className="border-t border-[#D4B46A]/25 pt-4">
              <h3 className="text-sm font-bold text-[#3C362E] mb-2">
                {isReversedTab ? 'คำทำนายเมื่อไพ่กลับหัว' : 'คำทำนายเมื่อไพ่ตั้งตรง'}
              </h3>
              <p className="text-[15px] text-[#433C33] leading-[1.8]">
                {meaning}
              </p>
            </div>

            <div className="rounded-2xl bg-[#E8F4FC]/70 border border-[#CBE7FC] p-4">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="text-xs font-semibold text-[#47647E]">แนวโน้มคำตอบ (Yes / No):</span>
                <span
                  className={`text-xs font-bold px-2.5 py-0.5 rounded-md ${
                    yesNo.badgeTone === 'yes'
                      ? 'bg-[#D8EEDB] text-[#2B5933]'
                      : yesNo.badgeTone === 'no'
                        ? 'bg-[#F8DFDB] text-[#7D362D]'
                        : 'bg-[#FCE89C] text-[#69521B]'
                  }`}
                >
                  {yesNo.labelTh}
                </span>
              </div>
              <p className="text-sm text-[#435568] leading-relaxed">
                {yesNo.explanationTh}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
