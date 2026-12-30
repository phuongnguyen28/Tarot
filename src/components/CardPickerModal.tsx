import { RotateCcw, Search, X } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { filterTarotCards } from '../data/tarotDeck';
import { useLanguage } from '../i18n/LanguageContext';
import type { CardOrientation, TarotCard, TarotSuit } from '../types/tarot';
import { TarotCardVisual } from './TarotCardVisual';

interface CardPickerModalProps {
  isOpen: boolean;
  positionIndex: 0 | 1 | 2;
  positionLabel: string;
  currentCardId?: string;
  currentOrientation?: CardOrientation;
  usedCardIds: Record<number, string>;
  onSelect: (card: TarotCard, orientation: CardOrientation) => void;
  onClose: () => void;
}

const SUIT_KEYS: Array<'all' | TarotSuit> = [
  'all',
  'major',
  'wands',
  'cups',
  'swords',
  'pentacles',
];

export const CardPickerModal: React.FC<CardPickerModalProps> = ({
  isOpen,
  positionIndex,
  positionLabel,
  currentCardId,
  currentOrientation = 'upright',
  usedCardIds,
  onSelect,
  onClose,
}) => {
  const { locale, t } = useLanguage();
  const [query, setQuery] = useState('');
  const [suit, setSuit] = useState<'all' | TarotSuit>('all');
  const [orientation, setOrientation] = useState<CardOrientation>(currentOrientation);

  const filteredCards = useMemo(
    () => filterTarotCards(query, suit, locale),
    [query, suit, locale]
  );

  React.useEffect(() => {
    if (isOpen) {
      setOrientation(currentOrientation);
      setQuery('');
    }
  }, [isOpen, currentOrientation, positionIndex]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#070609]/82 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.picker.dialogAria(positionIndex + 1)}
    >
      <div className="relative w-full max-w-5xl max-h-[88vh] flex flex-col rounded-xl bg-[#131018] border border-[#D4AF6A]/30 shadow-[0_32px_90px_rgba(0,0,0,0.85)] overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#D4AF6A]/15">
          <div>
            <div className="text-xs text-[#D4AF6A] tracking-wide">
              {t.picker.kicker(positionIndex + 1, positionLabel)}
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F5F0E6] mt-0.5">
              {t.picker.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#AEA596] hover:text-[#F5F0E6] hover:bg-[#1F1B26] transition-colors cursor-pointer"
            aria-label={t.picker.closeAria}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Orientation Toolbar */}
        <div className="px-6 py-4 border-b border-[#D4AF6A]/12 space-y-3 bg-[#100E14]">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            {/* Search input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#AEA596] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.picker.searchPlaceholder}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#17141D] border border-[#D4AF6A]/22 text-sm text-[#F5F0E6] placeholder:text-[#7E7669] focus:outline-none focus:border-[#D4AF6A]/70 transition-colors"
              />
            </div>

            {/* Upright / Reversed segmented selector */}
            <div className="flex items-center p-1 rounded-lg bg-[#17141D] border border-[#D4AF6A]/20 shrink-0">
              <button
                type="button"
                onClick={() => setOrientation('upright')}
                className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  orientation === 'upright'
                    ? 'bg-[#D4AF6A] text-[#0B0A0E]'
                    : 'text-[#AEA596] hover:text-[#F5F0E6]'
                }`}
              >
                {t.orientation.cardUpright}
              </button>
              <button
                type="button"
                onClick={() => setOrientation('reversed')}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  orientation === 'reversed'
                    ? 'bg-[#B65D4C] text-[#F5F0E6]'
                    : 'text-[#AEA596] hover:text-[#F5F0E6]'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.orientation.cardReversed}</span>
              </button>
            </div>
          </div>

          {/* Suit filter tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {SUIT_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setSuit(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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

        {/* Cards Grid */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {filteredCards.length === 0 ? (
            <div className="py-16 text-center text-[#AEA596] text-sm">
              {t.picker.emptyResult(query)}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
              {filteredCards.map((card) => {
                const isSelectedHere = currentCardId === card.id;
                const usedInOtherSlot = Object.entries(usedCardIds).find(
                  ([idx, cid]) => Number(idx) !== positionIndex && cid === card.id
                );
                const disabled = Boolean(usedInOtherSlot);

                return (
                  <button
                    key={card.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      onSelect(card, orientation);
                      onClose();
                    }}
                    className={`group relative text-left rounded-lg transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A] ${
                      disabled
                        ? 'opacity-35 cursor-not-allowed'
                        : 'hover:-translate-y-1 cursor-pointer'
                    }`}
                  >
                    <TarotCardVisual
                      card={card}
                      orientation={orientation}
                      compact
                      className={
                        isSelectedHere
                          ? 'border-[#E7CB8E] ring-2 ring-[#D4AF6A]/55'
                          : 'group-hover:border-[#D4AF6A]/85'
                      }
                    />
                    <div className="mt-1.5 text-[11px] text-[#AEA596] text-center truncate">
                      {disabled
                        ? t.picker.usedInSlot(Number(usedInOtherSlot![0]) + 1)
                        : isSelectedHere
                          ? t.picker.selectedNow
                          : t.suitLabels[card.suit]}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
