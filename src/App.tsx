import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Sparkles } from 'lucide-react';
import { CardDetailModal } from './components/CardDetailModal';
import { CardGallery } from './components/CardGallery';
import { SpreadStage } from './components/SpreadStage';
import { TAROT_DECK } from './data/tarotDeck';
import type { CardArtworkEntry, DrawnCard, TarotCard } from './types/tarot';
import {
  compressImageFileToDataUrl,
  deleteCardArtwork,
  loadAllArtworks,
  saveCardArtwork,
} from './utils/artworkStorage';
import { useTarotDeckAssets } from './utils/useTarotDeckAssets';

type ActiveTab = 'reading' | 'gallery';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('reading');
  const [customOverrides, setCustomOverrides] = useState<Record<string, CardArtworkEntry>>({});

  const { slicedCardImages, cardBackUrl } = useTarotDeckAssets();

  const [selectedCard, setSelectedCard] = useState<TarotCard | null>(null);
  const [selectedCardReversed, setSelectedCardReversed] = useState(false);
  const [selectedPositionTitle, setSelectedPositionTitle] = useState<string | undefined>(undefined);

  useEffect(() => {
    void loadAllArtworks().then((loaded) => {
      setCustomOverrides(loaded);
    });
  }, []);

  const cardImages = useMemo(() => {
    const merged: Record<string, string> = { ...slicedCardImages };
    for (const [cardId, entry] of Object.entries(customOverrides)) {
      if (entry?.dataUrl) {
        merged[cardId] = entry.dataUrl;
      }
    }
    return merged;
  }, [slicedCardImages, customOverrides]);

  const handleOpenCardModal = (
    card: TarotCard,
    options?: { isReversed?: boolean; positionTitle?: string },
  ) => {
    setSelectedCard(card);
    setSelectedCardReversed(Boolean(options?.isReversed));
    setSelectedPositionTitle(options?.positionTitle);
  };

  const handleInspectDrawnCard = (drawn: DrawnCard) => {
    handleOpenCardModal(drawn.card, {
      isReversed: drawn.isReversed,
      positionTitle: drawn.position.titleTh,
    });
  };

  const handleUploadCustomArt = async (card: TarotCard, file: File) => {
    const dataUrl = await compressImageFileToDataUrl(file);
    const entry: CardArtworkEntry = {
      cardId: card.id,
      dataUrl,
      source: 'upload',
      updatedAt: Date.now(),
    };
    await saveCardArtwork(entry);
    setCustomOverrides((prev) => ({ ...prev, [card.id]: entry }));
  };

  const handleResetCustomArt = async (card: TarotCard) => {
    await deleteCardArtwork(card.id);
    setCustomOverrides((prev) => {
      const next = { ...prev };
      delete next[card.id];
      return next;
    });
  };

  return (
    <div className="min-h-dvh flex flex-col relative overflow-x-hidden">
      {/* Minimalist Dreamy Crescent & Star Corner Motifs */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <svg className="absolute top-20 left-6 w-20 h-20 opacity-45 animate-float-gentle" viewBox="0 0 80 80">
          <path d="M46 16a20 20 0 1 0 16 32A17 17 0 0 1 46 16z" fill="#FCE89C" stroke="#D4B46A" strokeWidth="1.2" />
          <path d="M58 16l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5-5.5-2 5.5-2z" fill="#FFFBE6" stroke="#D4B46A" strokeWidth="0.9" />
        </svg>
        <svg className="hidden md:block absolute top-28 right-8 w-16 h-16 opacity-40" viewBox="0 0 64 64">
          <path d="M32 10l3.5 11.5L47 25l-11.5 3.5L32 40l-3.5-11.5L17 25l11.5-3.5z" fill="#FFFBE6" stroke="#D4B46A" strokeWidth="1.1" />
          <circle cx="14" cy="46" r="2.5" fill="#CBE7FC" stroke="#D4B46A" strokeWidth="0.8" />
        </svg>
      </div>

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-[#FDFBF5]/88 border-b border-[#D4B46A]/35">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => setActiveTab('reading')}
            className="flex items-center gap-2 sm:gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B46A] rounded-xl py-1 pr-1 sm:pr-2 whitespace-nowrap shrink-0"
          >
            <svg className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" viewBox="0 0 40 40" aria-hidden="true">
              <rect x="2" y="2" width="36" height="36" rx="10" fill="#CBE7FC" stroke="#D4B46A" strokeWidth="1.5" />
              <path d="M23 10a9.5 9.5 0 1 0 7 15.5 8 8 0 0 1-7-15.5z" fill="#FCE89C" stroke="#9E7D34" strokeWidth="1" />
              <path d="M28 9l1.3 3.7L33 14l-3.7 1.3L28 19l-1.3-3.7L23 14l3.7-1.3z" fill="#FFFBE6" stroke="#9E7D34" strokeWidth="0.8" />
            </svg>
            <span className="font-bold text-sm sm:text-lg text-[#3C362E] tracking-tight">
              Pastel Sky Tarot
            </span>
          </button>

          <nav aria-label="เมนูหลัก" className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('reading')}
              aria-current={activeTab === 'reading' ? 'page' : undefined}
              className={`min-h-[38px] sm:min-h-[40px] px-2.5 sm:px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1 sm:gap-1.5 transition-colors whitespace-nowrap shrink-0 border ${
                activeTab === 'reading'
                  ? 'bg-[#CBE7FC] text-[#214361] border-[#86BCE8] shadow-xs'
                  : 'bg-[#FFFBE6]/70 text-[#665C4E] border-[#D4B46A]/40 hover:bg-[#FCE89C]/45 hover:text-[#3C362E]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>เปิดไพ่<span className="hidden sm:inline">ดูดวง</span></span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('gallery')}
              aria-current={activeTab === 'gallery' ? 'page' : undefined}
              className={`min-h-[38px] sm:min-h-[40px] px-2.5 sm:px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1 sm:gap-1.5 transition-colors whitespace-nowrap shrink-0 border ${
                activeTab === 'gallery'
                  ? 'bg-[#FCE89C] text-[#4E3D16] border-[#D4B46A] shadow-xs'
                  : 'bg-[#FFFBE6]/70 text-[#665C4E] border-[#D4B46A]/40 hover:bg-[#FCE89C]/45 hover:text-[#3C362E]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>คลังไพ่<span className="hidden sm:inline"> 78 ใบ</span></span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pt-6 sm:pt-9">
        {activeTab === 'reading' ? (
          <SpreadStage
            deck={TAROT_DECK}
            cardImages={cardImages}
            cardBackUrl={cardBackUrl}
            onInspectCard={handleInspectDrawnCard}
          />
        ) : (
          <CardGallery
            deck={TAROT_DECK}
            cardImages={cardImages}
            onSelectCard={(card) => handleOpenCardModal(card)}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#D4B46A]/30 bg-[#FDFBF5]/80 py-5 px-4 text-center text-xs text-[#7D7366]">
        <p>Pastel Sky Tarot · สำรับไพ่ทาโรต์ 78 ใบเพื่อกำลังใจและการทบทวนใจอย่างอ่อนโยน</p>
      </footer>

      {/* Card Detail Modal */}
      <CardDetailModal
        card={selectedCard}
        initialReversed={selectedCardReversed}
        positionTitle={selectedPositionTitle}
        cardImageUrl={selectedCard ? cardImages[selectedCard.id] : undefined}
        customOverride={selectedCard ? customOverrides[selectedCard.id] : undefined}
        onClose={() => setSelectedCard(null)}
        onUploadCustomArt={handleUploadCustomArt}
        onResetCustomArt={handleResetCustomArt}
      />
    </div>
  );
}
