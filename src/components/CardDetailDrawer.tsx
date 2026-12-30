import { RotateCcw, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { getCardContent } from '../data/tarotDeck';
import { useLanguage } from '../i18n/LanguageContext';
import type { CardOrientation, TarotCard } from '../types/tarot';
import { TarotCardVisual } from './TarotCardVisual';

interface CardDetailDrawerProps {
  card: TarotCard | null;
  initialOrientation?: CardOrientation;
  onClose: () => void;
}

export const CardDetailDrawer: React.FC<CardDetailDrawerProps> = ({
  card,
  initialOrientation = 'upright',
  onClose,
}) => {
  const { locale, t } = useLanguage();
  const [orientation, setOrientation] = useState<CardOrientation>(initialOrientation);

  useEffect(() => {
    setOrientation(initialOrientation);
  }, [card, initialOrientation]);

  if (!card) return null;

  const content = getCardContent(card, locale);
  const isReversed = orientation === 'reversed';
  const meaning = isReversed ? content.meaningReversed : content.meaningUpright;
  const keywords = isReversed ? content.keywordsReversed : content.keywordsUpright;
  const suitLabel = t.suitLabels[card.suit];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#070609]/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.drawer.dialogAria(card.nameEn)}
    >
      <div className="flex-1" onClick={onClose} aria-hidden="true" />
      <aside className="w-full max-w-xl bg-[#131018] border-l border-[#D4AF6A]/25 h-full overflow-y-auto shadow-[0_0_80px_rgba(0,0,0,0.85)]">
        {/* Top sticky header */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 px-6 py-4 bg-[#131018]/95 backdrop-blur border-b border-[#D4AF6A]/15">
          <div className="text-xs text-[#D4AF6A] tracking-wide">
            {t.drawer.kicker(suitLabel, card.roman)}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#AEA596] hover:text-[#F5F0E6] hover:bg-[#1F1B26] transition-colors cursor-pointer"
            aria-label={t.drawer.closeAria}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-6 space-y-7">
          {/* Card visual & titles */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
            <div className="sm:col-span-5 max-w-[190px] mx-auto sm:mx-0 w-full">
              <TarotCardVisual card={card} orientation={orientation} />
            </div>
            <div className="sm:col-span-7 space-y-3">
              <h2 className="font-serif text-4xl font-semibold text-[#F5F0E6] leading-tight">
                {card.nameEn}
              </h2>
              <div className="text-xs text-[#AEA596] space-x-2">
                <span>
                  {t.drawer.elementLabel}: {content.element}
                </span>
                <span aria-hidden="true">·</span>
                <span>{content.astrology}</span>
              </div>

              {/* Upright / Reversed toggle */}
              <div className="pt-2 inline-flex items-center p-1 rounded-lg bg-[#0E0C12] border border-[#D4AF6A]/22">
                <button
                  type="button"
                  onClick={() => setOrientation('upright')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    !isReversed ? 'bg-[#D4AF6A] text-[#0B0A0E]' : 'text-[#AEA596] hover:text-[#F5F0E6]'
                  }`}
                >
                  {t.orientation.uprightFull}
                </button>
                <button
                  type="button"
                  onClick={() => setOrientation('reversed')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    isReversed ? 'bg-[#B65D4C] text-[#F5F0E6]' : 'text-[#AEA596] hover:text-[#F5F0E6]'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.orientation.reversedFull}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Keywords as clean unboxed typographic line */}
          <div className="pt-4 border-t border-[#D4AF6A]/14">
            <div className="text-xs text-[#AEA596] mb-1.5">{t.drawer.keywordsHeading}</div>
            <p className="text-sm text-[#E7CB8E] leading-relaxed">
              {keywords.join(' · ')}
            </p>
          </div>

          {/* RWS Symbolism */}
          <div className="pt-4 border-t border-[#D4AF6A]/14 space-y-1.5">
            <h3 className="font-serif text-xl font-semibold text-[#F5F0E6]">
              {t.drawer.symbolismHeading}
            </h3>
            <p className="text-sm text-[#D8CFBE]/90 leading-relaxed">{content.symbolism}</p>
          </div>

          {/* Detailed Meanings */}
          <div className="pt-4 border-t border-[#D4AF6A]/14 space-y-5">
            <div className="space-y-1.5">
              <h3 className="font-serif text-xl font-semibold text-[#F5F0E6]">
                {t.drawer.generalHeading(isReversed ? t.orientation.reversed : t.orientation.upright)}
              </h3>
              <p className="text-sm text-[#D8CFBE] leading-relaxed">{meaning.general}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
              <div className="space-y-1.5">
                <h4 className="text-xs font-semibold text-[#D4AF6A] tracking-wide">
                  {t.drawer.careerHeading}
                </h4>
                <p className="text-sm text-[#D8CFBE]/90 leading-relaxed">{meaning.career}</p>
              </div>
              <div className="space-y-1.5">
                <h4 className="text-xs font-semibold text-[#D4AF6A] tracking-wide">
                  {t.drawer.loveHeading}
                </h4>
                <p className="text-sm text-[#D8CFBE]/90 leading-relaxed">{meaning.love}</p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#D4AF6A]/14 space-y-1.5">
              <h4 className="text-xs font-semibold text-[#D4AF6A] tracking-wide">
                {t.drawer.adviceHeading}
              </h4>
              <p className="font-serif italic text-lg text-[#F5F0E6] leading-relaxed">
                “{meaning.advice}”
              </p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
