import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  RotateCcw,
  Shuffle,
  Wand2,
} from 'lucide-react';
import type {
  DrawnCard,
  SpreadMode,
  TarotCard,
  ThreeCardVariant,
} from '../types/tarot';
import {
  buildLocalReadingSummary,
  drawCardsFromDeck,
  evaluateYesNo,
  formatReadingForCopy,
  getRequiredCardCount,
  shuffleDeck,
} from '../utils/tarotLogic';
import { TarotCardBack } from './TarotCardBack';
import { TarotCardView } from './TarotCardView';

interface SpreadStageProps {
  deck: readonly TarotCard[];
  cardImages: Record<string, string>;
  cardBackUrl: string | null;
  onInspectCard: (drawn: DrawnCard) => void;
}

type ReadingPhase = 'setup' | 'shuffling' | 'picking' | 'reading';

const QUICK_QUESTIONS = [
  'ช่วงนี้ภาพรวมชีวิตและการงานจะเป็นอย่างไร?',
  'ความสัมพันธ์ครั้งนี้มีแนวโน้มไปในทิศทางไหน?',
  'สิ่งที่ฉันตั้งใจไว้ตอนนี้ ควรเดินหน้าต่อไหม?',
];

export const SpreadStage: React.FC<SpreadStageProps> = ({
  deck,
  cardImages,
  cardBackUrl,
  onInspectCard,
}) => {
  const [question, setQuestion] = useState('');
  const [allowReversed, setAllowReversed] = useState(true);
  const [spreadMode, setSpreadMode] = useState<SpreadMode>('three-card');
  const [threeCardVariant, setThreeCardVariant] = useState<ThreeCardVariant>('time');

  const [phase, setPhase] = useState<ReadingPhase>('setup');
  const [shuffledDeck, setShuffledDeck] = useState<TarotCard[]>(() => shuffleDeck(deck));
  const [pickedDeckSlots, setPickedDeckSlots] = useState<number[]>([]);
  const [drawnCards, setDrawnCards] = useState<DrawnCard[]>([]);

  const [readingSummary, setReadingSummary] = useState('');
  const [copied, setCopied] = useState(false);

  const shuffleTimerRef = useRef<number | null>(null);
  const requiredCount = getRequiredCardCount(spreadMode);

  const fanSlots = useMemo(() => {
    const count = 24;
    return Array.from({ length: count }, (_, idx) => {
      const deckIndex = (idx * 3 + (shuffledDeck[0]?.deckIndex ?? 0)) % shuffledDeck.length;
      return { slotIndex: idx, deckIndex };
    });
  }, [shuffledDeck]);

  useEffect(() => {
    return () => {
      if (shuffleTimerRef.current !== null) {
        window.clearTimeout(shuffleTimerRef.current);
      }
    };
  }, []);

  const resetToSetup = () => {
    if (shuffleTimerRef.current !== null) {
      window.clearTimeout(shuffleTimerRef.current);
    }
    setPhase('setup');
    setPickedDeckSlots([]);
    setDrawnCards([]);
    setReadingSummary('');
    setCopied(false);
  };

  const handleStartShuffle = () => {
    if (shuffleTimerRef.current !== null) {
      window.clearTimeout(shuffleTimerRef.current);
    }
    const freshDeck = shuffleDeck(deck);
    setShuffledDeck(freshDeck);
    setPickedDeckSlots([]);
    setDrawnCards([]);
    setReadingSummary('');
    setCopied(false);
    setPhase('shuffling');

    shuffleTimerRef.current = window.setTimeout(() => {
      setPhase('picking');
    }, 900);
  };

  const finalizeSelection = (selectedIndices: number[], activeDeck: readonly TarotCard[]) => {
    const drawn = drawCardsFromDeck(
      activeDeck,
      selectedIndices,
      spreadMode,
      threeCardVariant,
      allowReversed,
    );
    setDrawnCards(drawn);
    setPhase('reading');
  };

  const handlePickFanCard = (deckIdx: number) => {
    if (phase !== 'picking') return;
    if (pickedDeckSlots.includes(deckIdx)) return;

    const next = [...pickedDeckSlots, deckIdx];
    setPickedDeckSlots(next);

    if (next.length >= requiredCount) {
      finalizeSelection(next, shuffledDeck);
    }
  };

  const handleAutoDraw = () => {
    const freshDeck = phase === 'setup' ? shuffleDeck(deck) : shuffledDeck;
    if (phase === 'setup') {
      setShuffledDeck(freshDeck);
    }
    const remainingPool = Array.from({ length: freshDeck.length }, (_, i) => i).filter(
      (idx) => !pickedDeckSlots.includes(idx),
    );
    const shuffledPool = shuffleDeck(remainingPool);
    const needed = requiredCount - pickedDeckSlots.length;
    const completedIndices = [...pickedDeckSlots, ...shuffledPool.slice(0, needed)];
    setPickedDeckSlots(completedIndices);
    finalizeSelection(completedIndices, freshDeck);
  };

  const generateLocalSummary = (cardsToSummarize: readonly DrawnCard[]) => {
    const summary = buildLocalReadingSummary(
      question,
      spreadMode,
      threeCardVariant,
      cardsToSummarize,
    );
    setReadingSummary(summary);
  };

  const handleFlipOrInspectCard = (index: number) => {
    const target = drawnCards[index];
    if (!target) return;

    if (!target.isRevealed) {
      const updated = drawnCards.map((item, idx) =>
        idx === index ? { ...item, isRevealed: true } : item,
      );
      setDrawnCards(updated);

      if (updated.every((c) => c.isRevealed)) {
        generateLocalSummary(updated);
      }
      return;
    }

    onInspectCard(target);
  };

  const handleRevealAllCards = () => {
    const updated = drawnCards.map((item) => ({ ...item, isRevealed: true }));
    setDrawnCards(updated);
    if (!readingSummary) {
      generateLocalSummary(updated);
    }
  };

  const handleCopyReading = async () => {
    const text = formatReadingForCopy(
      question,
      spreadMode,
      threeCardVariant,
      drawnCards,
      readingSummary,
    );
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const el = document.createElement('textarea');
      el.value = text;
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const allRevealed = drawnCards.length > 0 && drawnCards.every((c) => c.isRevealed);

  return (
    <section aria-labelledby="reading-heading" className="w-full max-w-6xl mx-auto px-4 sm:px-6 pb-16">
      {/* Setup & Mode Selector Panel */}
      <div className="rounded-3xl bg-[#FDFBF5]/92 border border-[#D4B46A]/50 p-5 sm:p-8 shadow-[0_12px_36px_rgba(140,120,80,0.08)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div>
            <h2 id="reading-heading" className="text-2xl sm:text-3xl font-bold text-[#3C362E]">
              ตั้งจิตอธิษฐานและเปิดไพ่ทาโรต์
            </h2>
            <p className="text-sm text-[#6F665A] mt-1">
              สูดลมหายใจลึกๆ พิมพ์คำถามในใจ (หรือไม่กรอกก็ได้) แล้วเลือกรูปแบบการเปิดไพ่ที่ต้องการ
            </p>
          </div>

          {phase !== 'setup' && (
            <button
              type="button"
              onClick={resetToSetup}
              className="self-start lg:self-auto min-h-[44px] px-4 py-2 rounded-xl bg-[#FFFBE6] hover:bg-[#FCE89C]/60 border border-[#D4B46A]/65 text-sm font-semibold text-[#5E4C28] flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>เริ่มดูดวงรอบใหม่</span>
            </button>
          )}
        </div>

        {/* Question Input + Reversed Toggle */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-4 items-start mb-6">
          <div>
            <label htmlFor="tarot-question-input" className="block text-xs font-semibold text-[#7A6436] mb-1.5">
              คำถามของคุณ (ไม่บังคับกรอก)
            </label>
            <input
              id="tarot-question-input"
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              disabled={phase === 'picking' || phase === 'shuffling'}
              placeholder="พิมพ์คำถามที่อยากให้ไพ่ช่วยสะท้อนใจ เช่น งานใหม่นี้เหมาะกับฉันไหม..."
              className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#FFFBE6]/75 border border-[#D4B46A]/55 text-sm sm:text-base text-[#3C362E] placeholder:text-[#9D9282] focus:outline-none focus:ring-2 focus:ring-[#D4B46A] disabled:opacity-70"
            />
            {phase === 'setup' && (
              <div className="flex flex-wrap gap-2 mt-2.5">
                {QUICK_QUESTIONS.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setQuestion(sample)}
                    className="text-xs text-[#596D80] hover:text-[#2B4E6E] bg-[#E8F4FC]/80 hover:bg-[#CBE7FC]/80 border border-[#CBE7FC] rounded-lg px-2.5 py-1.5 transition-colors text-left"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:pt-6">
            <button
              type="button"
              role="switch"
              aria-checked={allowReversed}
              disabled={phase === 'picking' || phase === 'shuffling'}
              onClick={() => setAllowReversed((prev) => !prev)}
              className={`w-full lg:w-auto min-h-[48px] px-4 py-2.5 rounded-2xl border flex items-center justify-between gap-3 transition-colors disabled:opacity-65 ${
                allowReversed
                  ? 'bg-[#E8F4FC] border-[#8CC0E8] text-[#2A4C6B]'
                  : 'bg-[#F5F1E6] border-[#D4B46A]/45 text-[#6E6559]'
              }`}
            >
              <span className="text-sm font-semibold whitespace-nowrap">สุ่มไพ่กลับหัว</span>
              <span
                aria-hidden="true"
                className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${
                  allowReversed ? 'bg-[#73AEE0]' : 'bg-[#C8BEAE]'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-[#FDFBF5] shadow transition-transform mt-0.5 ${
                    allowReversed ? 'translate-x-5.5' : 'translate-x-0.5'
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Spread Mode Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
          {[
            {
              id: 'one-card' as SpreadMode,
              title: '1 ใบ · ใช่ / ไม่ใช่',
              subtitle: 'Yes / No Oracle คำตอบฉับไวพร้อมคำอธิบาย',
            },
            {
              id: 'three-card' as SpreadMode,
              title: '3 ใบ · ตีความเชื่อมโยง',
              subtitle: 'ดูเรื่องราวต่อเนื่อง อดีต-ปัจจุบัน-อนาคต หรือคำแนะนำ',
            },
            {
              id: 'celtic-cross' as SpreadMode,
              title: '10 ใบ · Celtic Cross',
              subtitle: 'วิเคราะห์สถานการณ์เจาะลึกครบทุกมิติในชีวิต',
            },
          ].map((modeOption) => {
            const active = spreadMode === modeOption.id;
            return (
              <button
                key={modeOption.id}
                type="button"
                disabled={phase !== 'setup'}
                onClick={() => setSpreadMode(modeOption.id)}
                className={`text-left p-4 rounded-2xl border transition-all min-h-[76px] disabled:opacity-75 ${
                  active
                    ? 'bg-gradient-to-br from-[#E8F4FC] to-[#FFFBE6] border-[#D4B46A] shadow-sm'
                    : 'bg-[#FFFDF7] border-[#D4B46A]/35 hover:border-[#D4B46A]/70 hover:bg-[#FFFBE6]/60'
                }`}
              >
                <p className="text-sm sm:text-base font-bold text-[#3C362E]">
                  {modeOption.title}
                </p>
                <p className="text-xs text-[#6F665A] mt-1 leading-relaxed">
                  {modeOption.subtitle}
                </p>
              </button>
            );
          })}
        </div>

        {/* 3-Card Variant Selector */}
        {spreadMode === 'three-card' && phase === 'setup' && (
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className="text-xs font-semibold text-[#7A6436] mr-1">รูปแบบไพ่ 3 ใบ:</span>
            <button
              type="button"
              onClick={() => setThreeCardVariant('time')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
                threeCardVariant === 'time'
                  ? 'bg-[#FCE89C] text-[#4E3D16] border-[#D4B46A]'
                  : 'bg-[#FFFBE6]/70 text-[#6B6152] border-[#D4B46A]/40 hover:bg-[#FFFBE6]'
              }`}
            >
              อดีต - ปัจจุบัน - อนาคต
            </button>
            <button
              type="button"
              onClick={() => setThreeCardVariant('guidance')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
                threeCardVariant === 'guidance'
                  ? 'bg-[#FCE89C] text-[#4E3D16] border-[#D4B46A]'
                  : 'bg-[#FFFBE6]/70 text-[#6B6152] border-[#D4B46A]/40 hover:bg-[#FFFBE6]'
              }`}
            >
              สถานการณ์ - อุปสรรค - คำแนะนำ
            </button>
          </div>
        )}

        {/* Primary Setup Actions */}
        {phase === 'setup' && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleStartShuffle}
              className="min-h-[48px] px-6 py-3 rounded-2xl bg-[#CBE7FC] hover:bg-[#B4DAFA] border border-[#7DB5E4] text-[#1E3F5E] font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-sm transition-colors"
            >
              <Shuffle className="w-4 h-4" />
              <span>สับไพ่และเลือกไพ่ด้วยตัวเอง</span>
            </button>

            <button
              type="button"
              onClick={handleAutoDraw}
              className="min-h-[48px] px-6 py-3 rounded-2xl bg-[#FFFBE6] hover:bg-[#FCE89C]/70 border border-[#D4B46A] text-[#5B4822] font-semibold text-sm sm:text-base flex items-center justify-center gap-2 transition-colors"
            >
              <Wand2 className="w-4 h-4" />
              <span>สุ่มไพ่ {requiredCount} ใบให้อัตโนมัติ</span>
            </button>
          </div>
        )}
      </div>

      {/* Shuffling Animation Stage */}
      {phase === 'shuffling' && (
        <div
          aria-live="polite"
          className="mt-8 rounded-3xl bg-[#FDFBF5]/85 border border-[#D4B46A]/45 py-14 px-6 flex flex-col items-center justify-center text-center"
        >
          <div className="relative w-32 h-48 mb-6">
            <div className="absolute inset-0 animate-shuffle-left">
              <TarotCardBack imageUrl={cardBackUrl} />
            </div>
            <div className="absolute inset-0 animate-shuffle-right">
              <TarotCardBack imageUrl={cardBackUrl} />
            </div>
            <div className="relative w-full h-full">
              <TarotCardBack imageUrl={cardBackUrl} />
            </div>
          </div>
          <p className="text-lg font-bold text-[#4A3D23]">กำลังสับไพ่ทั้ง 78 ใบ...</p>
          <p className="text-sm text-[#7A7063] mt-1">
            ตั้งสมาธิและนึกถึงคำถามของคุณไว้ในใจสักครู่
          </p>
        </div>
      )}

      {/* Interactive Fan / Deck Picking Stage */}
      {phase === 'picking' && (
        <div className="mt-8 rounded-3xl bg-[#FDFBF5]/90 border border-[#D4B46A]/50 p-5 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h3 className="text-xl font-bold text-[#3C362E]">
                เลือกไพ่ที่ดึงดูดใจคุณ ({pickedDeckSlots.length} / {requiredCount} ใบ)
              </h3>
              <p className="text-sm text-[#6F665A] mt-0.5">
                แตะที่หลังไพ่เพื่อหยิบ หรือกดปุ่มสุ่มที่เหลือให้ครบอัตโนมัติ
              </p>
            </div>
            <button
              type="button"
              onClick={handleAutoDraw}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FCE89C]/75 hover:bg-[#FCE89C] border border-[#D4B46A] text-[#5B4822] text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Wand2 className="w-4 h-4" />
              <span>สุ่มที่เหลืออัตโนมัติ</span>
            </button>
          </div>

          <div
            data-testid="fan-deck"
            className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12 gap-2.5 sm:gap-3"
          >
            {fanSlots.map(({ slotIndex, deckIndex }) => {
              const pickedOrder = pickedDeckSlots.indexOf(deckIndex);
              const isPicked = pickedOrder !== -1;
              return (
                <button
                  key={slotIndex}
                  type="button"
                  disabled={isPicked}
                  onClick={() => handlePickFanCard(deckIndex)}
                  aria-label={`เลือกไพ่ใบที่ ${slotIndex + 1} จากกอง`}
                  className={`relative aspect-[2/3] rounded-xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B46A] ${
                    isPicked
                      ? 'opacity-35 scale-95 cursor-default'
                      : 'hover:-translate-y-2 hover:shadow-md active:scale-95 cursor-pointer'
                  }`}
                >
                  <TarotCardBack imageUrl={cardBackUrl} />
                  {isPicked && (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="px-2 py-0.5 rounded-md bg-[#FDFBF5]/95 border border-[#D4B46A] text-xs font-bold text-[#5B4822]">
                        ใบที่ {pickedOrder + 1}
                      </span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Spread Reading Stage */}
      {phase === 'reading' && drawnCards.length > 0 && (
        <div className="mt-8 space-y-8">
          {/* Action Bar Above Spread */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-[#E8F4FC]/70 border border-[#CBE7FC] px-4 sm:px-6 py-4">
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#2D4B66]">
                {allRevealed
                  ? 'เปิดไพ่ครบแล้ว · กดที่หน้าไพ่แต่ละใบเพื่ออ่านความหมายละเอียด'
                  : 'แตะที่หลังไพ่ทีละใบเพื่อพลิกเปิด หรือเปิดพร้อมกันทั้งหมด'}
              </p>
              {question.trim() && (
                <p className="text-xs text-[#4C667E] mt-0.5 truncate">
                  คำถาม: "{question.trim()}"
                </p>
              )}
            </div>

            {!allRevealed && (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleRevealAllCards}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#FCE89C] hover:bg-[#F7DC79] border border-[#D4B46A] text-[#52401A] text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <Eye className="w-4 h-4" />
                  <span>เปิดไพ่ทั้งหมด</span>
                </button>
              </div>
            )}
          </div>

          {/* MODE 1: 1-CARD YES / NO ORACLE */}
          {spreadMode === 'one-card' && (
            <div className="rounded-3xl bg-[#FDFBF5]/90 border border-[#D4B46A]/45 p-6 sm:p-10 flex flex-col md:flex-row items-center md:items-start justify-center gap-8">
              <div className="shrink-0">
                <TarotCardView
                  drawn={drawnCards[0]}
                  cardImageUrl={cardImages[drawnCards[0].card.id]}
                  cardBackUrl={cardBackUrl}
                  onFlipOrInspect={() => handleFlipOrInspectCard(0)}
                  sizeClass="w-52 h-78 sm:w-56 sm:h-84"
                />
              </div>

              {drawnCards[0].isRevealed && (() => {
                const item = drawnCards[0];
                const evalRes = evaluateYesNo(item.card, item.isReversed);
                const meaning = item.isReversed ? item.card.meaningRev : item.card.meaningUp;
                return (
                  <div className="flex-1 max-w-xl space-y-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        data-testid="yesno-verdict"
                        className={`px-4 py-1.5 rounded-xl text-sm font-bold border ${
                          evalRes.badgeTone === 'yes'
                            ? 'bg-[#DCF1DF] border-[#8EC697] text-[#23542B]'
                            : evalRes.badgeTone === 'no'
                              ? 'bg-[#F9DFDB] border-[#E0A39B] text-[#783128]'
                              : 'bg-[#FCE89C] border-[#D4B46A] text-[#5C4716]'
                        }`}
                      >
                        คำตอบ: {evalRes.labelTh}
                      </span>
                      <span className="text-sm font-semibold text-[#7A6436]">
                        {item.card.romanNumeral} · {item.card.nameTh} ({item.isReversed ? 'กลับหัว' : 'ตั้งตรง'})
                      </span>
                    </div>

                    <p className="text-base font-semibold text-[#3C362E]">
                      {evalRes.explanationTh}
                    </p>
                    <p className="text-[15px] text-[#4C4439] leading-[1.8]">
                      {meaning}
                    </p>
                  </div>
                );
              })()}
            </div>
          )}

          {/* MODE 2: 3-CARD SPREAD */}
          {spreadMode === 'three-card' && (
            <div className="rounded-3xl bg-[#FDFBF5]/90 border border-[#D4B46A]/45 p-5 sm:p-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch justify-items-center">
                {drawnCards.map((item, idx) => (
                  <div key={item.position.index} className="w-full flex flex-col items-center">
                    <TarotCardView
                      drawn={item}
                      cardImageUrl={cardImages[item.card.id]}
                      cardBackUrl={cardBackUrl}
                      onFlipOrInspect={() => handleFlipOrInspectCard(idx)}
                      sizeClass="w-44 h-66 sm:w-48 sm:h-72"
                    />
                    {item.isRevealed && (
                      <div className="mt-4 w-full flex-1 rounded-2xl bg-[#FFFDF8] border border-[#D4B46A]/35 p-4 text-left">
                        <p className="text-xs font-semibold text-[#8C6D2B]">
                          {item.position.subtitleTh}
                        </p>
                        <p className="text-sm text-[#453D34] leading-relaxed mt-1.5">
                          {item.isReversed ? item.card.meaningRev : item.card.meaningUp}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MODE 3: 10-CARD CELTIC CROSS */}
          {spreadMode === 'celtic-cross' && (
            <div className="rounded-3xl bg-[#FDFBF5]/90 border border-[#D4B46A]/45 p-4 sm:p-8">
              {/* Desktop Spatial Cross Diagram (lg+) */}
              <div
                data-testid="celtic-cross-desktop"
                className="hidden lg:grid grid-cols-[1fr_230px] gap-8 items-center"
              >
                <div className="grid grid-cols-3 gap-y-6 gap-x-4 justify-items-center items-center py-4">
                  <div />
                  <div>
                    <TarotCardView
                      drawn={drawnCards[4]}
                      cardImageUrl={cardImages[drawnCards[4].card.id]}
                      cardBackUrl={cardBackUrl}
                      onFlipOrInspect={() => handleFlipOrInspectCard(4)}
                      sizeClass="w-36 h-54"
                      compact
                    />
                  </div>
                  <div />

                  <div>
                    <TarotCardView
                      drawn={drawnCards[3]}
                      cardImageUrl={cardImages[drawnCards[3].card.id]}
                      cardBackUrl={cardBackUrl}
                      onFlipOrInspect={() => handleFlipOrInspectCard(3)}
                      sizeClass="w-36 h-54"
                      compact
                    />
                  </div>

                  <div className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-[#E8F4FC]/55 border border-[#CBE7FC]">
                    <div className="flex items-center gap-2.5">
                      <TarotCardView
                        drawn={drawnCards[0]}
                        cardImageUrl={cardImages[drawnCards[0].card.id]}
                        cardBackUrl={cardBackUrl}
                        onFlipOrInspect={() => handleFlipOrInspectCard(0)}
                        sizeClass="w-32 h-48"
                        compact
                        hideCaption
                      />
                      <div className="transform rotate-6">
                        <TarotCardView
                          drawn={drawnCards[1]}
                          cardImageUrl={cardImages[drawnCards[1].card.id]}
                          cardBackUrl={cardBackUrl}
                          onFlipOrInspect={() => handleFlipOrInspectCard(1)}
                          sizeClass="w-32 h-48"
                          compact
                          hideCaption
                        />
                      </div>
                    </div>
                    <div className="text-center text-[11px] text-[#5B4822] leading-snug">
                      <p className="font-semibold">
                        1. {drawnCards[0].isRevealed ? drawnCards[0].card.nameTh : 'รอเปิด'} · 2. {drawnCards[1].isRevealed ? drawnCards[1].card.nameTh : 'รอเปิด'}
                      </p>
                    </div>
                  </div>

                  <div>
                    <TarotCardView
                      drawn={drawnCards[5]}
                      cardImageUrl={cardImages[drawnCards[5].card.id]}
                      cardBackUrl={cardBackUrl}
                      onFlipOrInspect={() => handleFlipOrInspectCard(5)}
                      sizeClass="w-36 h-54"
                      compact
                    />
                  </div>

                  <div />
                  <div>
                    <TarotCardView
                      drawn={drawnCards[2]}
                      cardImageUrl={cardImages[drawnCards[2].card.id]}
                      cardBackUrl={cardBackUrl}
                      onFlipOrInspect={() => handleFlipOrInspectCard(2)}
                      sizeClass="w-36 h-54"
                      compact
                    />
                  </div>
                  <div />
                </div>

                {/* Right Staff Column */}
                <div className="flex flex-col items-center gap-4 border-l border-[#D4B46A]/30 pl-6">
                  {[9, 8, 7, 6].map((idx) => (
                    <TarotCardView
                      key={idx}
                      drawn={drawnCards[idx]}
                      cardImageUrl={cardImages[drawnCards[idx].card.id]}
                      cardBackUrl={cardBackUrl}
                      onFlipOrInspect={() => handleFlipOrInspectCard(idx)}
                      sizeClass="w-32 h-48"
                      compact
                    />
                  ))}
                </div>
              </div>

              {/* Mobile / Tablet Clean Grid */}
              <div
                data-testid="celtic-cross-mobile"
                className="grid grid-cols-2 sm:grid-cols-3 gap-5 lg:hidden justify-items-center"
              >
                {drawnCards.map((item, idx) => (
                  <TarotCardView
                    key={item.position.index}
                    drawn={item}
                    cardImageUrl={cardImages[item.card.id]}
                    cardBackUrl={cardBackUrl}
                    onFlipOrInspect={() => handleFlipOrInspectCard(idx)}
                    sizeClass="w-36 h-54 sm:w-40 sm:h-60"
                    compact
                  />
                ))}
              </div>

              {/* Quick Position Index List */}
              {allRevealed && (
                <div className="mt-8 pt-6 border-t border-[#D4B46A]/30 grid grid-cols-1 md:grid-cols-2 gap-3">
                  {drawnCards.map((item) => (
                    <button
                      key={item.position.index}
                      type="button"
                      onClick={() => onInspectCard(item)}
                      className="text-left rounded-2xl bg-[#FFFDF8] hover:bg-[#FFFBE6] border border-[#D4B46A]/35 p-3.5 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-[#8C6D2B]">{item.position.titleTh}</p>
                        <span className="text-xs font-semibold text-[#3C362E]">
                          {item.card.nameTh} ({item.isReversed ? 'กลับหัว' : 'ตั้งตรง'})
                        </span>
                      </div>
                      <p className="text-xs text-[#5B5246] mt-1 line-clamp-2 leading-relaxed">
                        {item.isReversed ? item.card.meaningRev : item.card.meaningUp}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Overall Offline Reading Summary Card */}
          {allRevealed && (
            <div
              data-testid="reading-summary-card"
              className="rounded-3xl bg-gradient-to-br from-[#E8F4FC]/85 via-[#FDFBF5] to-[#FFFBE6]/90 border border-[#D4B46A]/65 p-6 sm:p-8 shadow-sm"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <h3 className="text-xl font-bold text-[#3C362E]">
                    สรุปคำทำนายภาพรวม
                  </h3>
                  <p className="text-xs text-[#6F665A] mt-0.5">
                    สรุปคำทำนายเชื่อมโยงจากฐานข้อมูลไพ่ทาโรต์ 78 ใบ (พร้อมใช้งานทันทีโดยไม่ต้องต่ออินเทอร์เน็ต)
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopyReading}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FDFBF5] hover:bg-[#FFFBE6] border border-[#D4B46A] text-[#5B4822] text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
                  >
                    {copied ? <Check className="w-4 h-4 text-[#2B6E3A]" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? 'คัดลอกแล้ว' : 'คัดลอกผลคำทำนาย'}</span>
                  </button>
                </div>
              </div>

              <div className="rounded-2xl bg-[#FDFBF5]/90 border border-[#D4B46A]/30 p-5 sm:p-6">
                <p className="text-[15px] sm:text-base text-[#3C362E] leading-[1.85] whitespace-pre-line">
                  {readingSummary}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
