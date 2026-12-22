import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { GalleryFilter, TarotCard } from '../types/tarot';
import { filterAndSearchCards } from '../utils/tarotLogic';
import { TarotCardArtwork } from './TarotCardArtwork';

interface CardGalleryProps {
  deck: readonly TarotCard[];
  cardImages: Record<string, string>;
  onSelectCard: (card: TarotCard) => void;
}

const FILTER_TABS: Array<{ id: GalleryFilter; label: string; count: number }> = [
  { id: 'all', label: 'ทั้งหมด', count: 78 },
  { id: 'major', label: 'ชุดใหญ่', count: 22 },
  { id: 'wands', label: 'ไม้เท้า', count: 14 },
  { id: 'cups', label: 'ถ้วย', count: 14 },
  { id: 'swords', label: 'ดาบ', count: 14 },
  { id: 'pentacles', label: 'เหรียญ', count: 14 },
];

export const CardGallery: React.FC<CardGalleryProps> = ({
  deck,
  cardImages,
  onSelectCard,
}) => {
  const [category, setCategory] = useState<GalleryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCards = useMemo(
    () => filterAndSearchCards(deck, category, searchQuery),
    [deck, category, searchQuery],
  );

  return (
    <section aria-labelledby="gallery-heading" className="w-full max-w-6xl mx-auto px-4 sm:px-6 pb-16">
      {/* Header & Controls */}
      <div className="rounded-3xl bg-[#FDFBF5]/90 border border-[#D4B46A]/45 p-5 sm:p-7 shadow-[0_8px_30px_rgba(140,120,80,0.06)] mb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h2 id="gallery-heading" className="text-2xl sm:text-3xl font-bold text-[#3C362E]">
              คลังไพ่ทาโรต์ 78 ใบ
            </h2>
            <p className="text-sm text-[#6F665A] mt-1">
              สำรวจความหมายไพ่ครบทั้งสำรับ กดที่ไพ่เพื่ออ่านคำทำนายละเอียดทั้งแบบตั้งตรงและกลับหัว
            </p>
          </div>

          <div className="relative w-full md:w-80 shrink-0">
            <label htmlFor="gallery-search-input" className="sr-only">
              ค้นหาชื่อไพ่ภาษาไทยหรือภาษาอังกฤษ
            </label>
            <Search className="w-4 h-4 text-[#8C6D2B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="gallery-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาชื่อไพ่ เช่น The Star, เดอะ ฟูล"
              className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-[#FFFBE6]/80 border border-[#D4B46A]/55 text-sm text-[#3C362E] placeholder:text-[#988D7D] focus:outline-none focus:ring-2 focus:ring-[#D4B46A]"
            />
          </div>
        </div>

        {/* Category Tabs */}
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="กรองตามหมวดไพ่ทาโรต์"
        >
          {FILTER_TABS.map((tab) => {
            const isActive = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setCategory(tab.id)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 border ${
                  isActive
                    ? 'bg-[#CBE7FC] text-[#244766] border-[#86BCE8] shadow-sm'
                    : 'bg-[#FFFBE6]/65 text-[#665C4E] border-[#D4B46A]/35 hover:bg-[#FCE89C]/45 hover:text-[#3C362E]'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between mb-4 px-1">
        <p className="text-sm text-[#6F665A] tabular-nums">
          แสดงผล {filteredCards.length} จาก 78 ใบ
        </p>
        {searchQuery.trim() && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="text-xs font-semibold text-[#8C6D2B] hover:underline min-h-[36px] px-2"
          >
            ล้างคำค้นหา
          </button>
        )}
      </div>

      {/* Cards Grid */}
      {filteredCards.length === 0 ? (
        <div className="rounded-3xl bg-[#FDFBF5]/85 border border-[#D4B46A]/40 py-14 px-6 text-center">
          <p className="text-base font-semibold text-[#4A4136]">
            ไม่พบไพ่ที่ตรงกับ "{searchQuery}"
          </p>
          <p className="text-sm text-[#7A7063] mt-1">
            ลองค้นหาด้วยชื่อภาษาอังกฤษหรือภาษาไทย เช่น The Sun, ถ้วย, เหรียญ หรือเลือกหมวดทั้งหมด
          </p>
        </div>
      ) : (
        <div
          data-testid="gallery-grid"
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5"
        >
          {filteredCards.map((card) => {
            const imgUrl = cardImages[card.id];
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onSelectCard(card)}
                aria-label={`${card.nameTh} (${card.nameEn})`}
                className="group flex flex-col items-center text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B46A] rounded-2xl p-1.5 transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="relative w-full aspect-[2/3]">
                  <TarotCardArtwork card={card} imageUrl={imgUrl} compact />
                </div>
                <div className="w-full text-center mt-2 px-1">
                  <p className="text-xs font-semibold text-[#3C362E] truncate group-hover:text-[#8C6D2B] transition-colors">
                    {card.nameTh}
                  </p>
                  <p className="text-[11px] text-[#7A7063] truncate">
                    {card.nameEn.toUpperCase().startsWith(card.romanNumeral.toUpperCase())
                      ? card.nameEn
                      : `${card.romanNumeral} · ${card.nameEn}`}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};
