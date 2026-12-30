import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import type { CardOrientation, TarotCard } from '../types/tarot';
import { TarotCardVisual } from './TarotCardVisual';

const CARD_BACK_IMAGE = '/src/assets/images/tarot_card_back_1798472597587.jpg';

interface FlipTarotCardProps {
  card: TarotCard;
  orientation: CardOrientation;
  isFlipped: boolean;
  onClick?: () => void;
  positionLabel?: string;
  className?: string;
}

export const FlipTarotCard: React.FC<FlipTarotCardProps> = ({
  card,
  orientation,
  isFlipped,
  onClick,
  positionLabel,
  className = '',
}) => {
  const { t } = useLanguage();
  const dirLabel = orientation === 'reversed' ? t.orientation.reversed : t.orientation.upright;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group tarot-scene relative block w-full aspect-[2/3] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A] rounded-lg cursor-pointer ${className}`}
      aria-label={
        isFlipped
          ? t.step3.ariaCardFlipped(positionLabel || '', card.nameEn, dirLabel)
          : t.step3.ariaCardHidden(positionLabel || '')
      }
    >
      <div className={`tarot-card-inner ${isFlipped ? 'is-flipped' : ''}`}>
        {/* Back Face — Generated Gold Foil Sun/Moon Engraving */}
        <div className="tarot-face rounded-lg overflow-hidden border border-[#D4AF6A]/45 bg-[#121017] shadow-[0_18px_40px_rgba(0,0,0,0.65)] transition-transform duration-300 group-hover:-translate-y-1">
          <img
            src={CARD_BACK_IMAGE}
            alt={t.step3.altCardBack}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A0E]/50 via-transparent to-[#0B0A0E]/20 pointer-events-none" />
          <div className="absolute inset-x-0 bottom-4 flex justify-center">
            <span className="px-3 py-1 text-[11px] font-medium text-[#F5F0E6] bg-[#0B0A0E]/80 border border-[#D4AF6A]/35 rounded-sm tracking-wide whitespace-nowrap">
              {t.step3.touchToFlip}
            </span>
          </div>
        </div>

        {/* Front Face — RWS Gold-Foil Plate */}
        <div className="tarot-face tarot-face-front rounded-lg shadow-[0_18px_40px_rgba(0,0,0,0.65)] transition-transform duration-300 group-hover:-translate-y-1">
          <TarotCardVisual card={card} orientation={orientation} />
        </div>
      </div>
    </button>
  );
};
