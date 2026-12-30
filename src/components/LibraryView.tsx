import { RotateCcw, Search } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { filterTarotCards, getCardContent } from '../data/tarotDeck';
import { useLanguage } from '../i18n/LanguageContext';
import type { CardOrientation, TarotCard, TarotSuit } from '../types/tarot';
import { TarotCardVisual } from './TarotCardVisual';

interface LibraryViewProps {
  onSelectCard: (card: TarotCard, orientation: CardOrientation) => void;
}

const SUIT_KEYS: Array<'all' | TarotSuit> = [
  'all',
  'major',
  'wands',
  'cups',
  'swords',
  'pentacles',
];

export const LibraryView: React.FC<LibraryViewProps> = ({ onSelectCard }) => {
  const { locale, t } = useLanguage();
  const [query, setQuery] = useState('');
  const [suit, setSuit] = useState<'all' | TarotSuit>('all');
  const [previewOrientation, setPreviewOrientation] = useState<CardOrientation>('upright');

  const cards = useMemo(() => filterTarotCards(query, suit, locale), [query, suit, locale]);

  return (
    <section className="max-w-6xl mx-auto px-6 py-10 space-y-8 animate-fade-up">
      <div className="space-y-2 border-b border-[#D4AF6A]/15 pb-6">
        <div className="text-xs text-[#D4AF6A] tracking-wide">
          {t.library.kicker}
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#F5F0E6]">
          {t.library.title}
        </h1>
        <p className="text-sm text-[#AEA596] max-w-2xl leading-relaxed">
          {t.library.subtitle}
        </p>
      </div>

      {/* Controls row */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#AEA596] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.library.searchPlaceholder}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#17141D] border border-[#D4AF6A]/22 text-sm text-[#F5F0E6] placeholder:text-[#7E7669] focus:outline-none focus:border-[#D4AF6A]/70 transition-colors"
            />
          </div>

          <div className="flex items-center p-1 rounded-lg bg-[#17141D] border border-[#D4AF6A]/20 shrink-0">
            <button
              type="button"
              onClick={() => setPreviewOrientation('upright')}
              className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                previewOrientation === 'upright'
                  ? 'bg-[#D4AF6A] text-[#0B0A0E]'
                  : 'text-[#AEA596] hover:text-[#F5F0E6]'
              }`}
            >
              {t.orientation.viewUpright}
            </button>
            <button
              type="button"
              onClick={() => setPreviewOrientation('reversed')}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                previewOrientation === 'reversed'
                  ? 'bg-[#B65D4C] text-[#F5F0E6]'
                  : 'text-[#AEA596] hover:text-[#F5F0E6]'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.orientation.viewReversed}</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {SUIT_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setSuit(key)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                suit === key
                  ? 'bg-[#D4AF6A]/18 text-[#E7CB8E] border border-[#D4AF6A]/45'
                  : 'text-[#AEA596] border border-transparent hover:text-[#F5F0E6] hover:bg-[#1A1622]'
              }`}
            >
              {t.suitTabsCount[key]}
            </button>
          ))}
        </div>
      </div>

      {/* Results grid */}
      {cards.length === 0 ? (
        <div className="py-20 text-center text-sm text-[#AEA596]">
          {t.library.emptyResult(query)}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
          {cards.map((card) => {
            const content = getCardContent(card, locale);
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onSelectCard(card, previewOrientation)}
                className="group text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A] rounded-lg cursor-pointer"
              >
                <div className="transition-transform duration-300 group-hover:-translate-y-1.5">
                  <TarotCardVisual
                    card={card}
                    orientation={previewOrientation}
                    compact
                    className="group-hover:border-[#E7CB8E]/80"
                  />
                </div>
                <div className="mt-2 px-0.5 space-y-0.5">
                  <div className="text-[11px] text-[#AEA596] truncate">
                    {t.suitLabels[card.suit]} · {content.element}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};
