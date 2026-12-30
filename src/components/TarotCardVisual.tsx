import React, { useEffect, useState } from 'react';
import { getTarotCardImageUrl } from '../data/tarotImages';
import { useLanguage } from '../i18n/LanguageContext';
import type { CardOrientation, TarotCard, TarotSuit } from '../types/tarot';

interface SuitEmblemProps {
  suit: TarotSuit;
  className?: string;
}

export const SuitEmblem: React.FC<SuitEmblemProps> = ({ suit, className = 'w-5 h-5' }) => {
  switch (suit) {
    case 'wands':
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
          <line x1="16" y1="4" x2="16" y2="28" strokeLinecap="round" />
          <path d="M16 11c2.5-2 5.5-2.5 6.5-1.5s.5 3.5-2.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M16 18c-2.5-1.5-5.5-2-6.5-1s-.5 3 2.5 4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="16" cy="5.5" r="2" fill="currentColor" />
        </svg>
      );
    case 'cups':
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
          <path d="M9 7h14c0 6.5-2.2 11.5-7 11.5S9 13.5 9 7Z" strokeLinejoin="round" />
          <line x1="16" y1="18.5" x2="16" y2="25.5" strokeLinecap="round" />
          <path d="M11 26h10" strokeLinecap="round" />
          <line x1="10.5" y1="11" x2="21.5" y2="11" strokeOpacity="0.55" />
        </svg>
      );
    case 'swords':
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
          <path d="M16 3.5 18.2 9v11.5h-4.4V9L16 3.5Z" strokeLinejoin="round" />
          <line x1="10" y1="20.5" x2="22" y2="20.5" strokeLinecap="round" />
          <line x1="16" y1="20.5" x2="16" y2="26.5" strokeLinecap="round" />
          <circle cx="16" cy="27.5" r="1.4" fill="currentColor" />
        </svg>
      );
    case 'pentacles':
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.45" className={className} aria-hidden="true">
          <circle cx="16" cy="16" r="11" />
          <circle cx="16" cy="16" r="8.6" strokeOpacity="0.45" />
          <path d="M16 7.5 21 22.8 8.2 13.3h15.6L11 22.8 16 7.5Z" strokeLinejoin="round" />
        </svg>
      );
    case 'major':
    default:
      return (
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.45" className={className} aria-hidden="true">
          <path d="M16 3 18.7 11.2 27 8.5 20.8 14.8 29 16l-8.2 1.2L27 23.5l-8.3-2.7L16 29l-2.7-8.2L5 23.5l6.2-6.3L3 16l8.2-1.2L5 8.5l8.3 2.7L16 3Z" strokeLinejoin="round" />
          <circle cx="16" cy="16" r="3" fill="currentColor" fillOpacity="0.7" />
        </svg>
      );
  }
};

function MajorArcanaArtwork({ num }: { num: number }) {
  // Unique refined gold-line engraving iconography for all 22 Major Arcana
  const common = 'fill-none stroke-[#D4AF6A]';
  switch (num) {
    case 0: // The Fool - Sun, cliff, rose
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full">
          <circle cx="88" cy="30" r="14" className={common} strokeWidth="1.4" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line key={deg} x1="88" y1="10" x2="88" y2="14" transform={`rotate(${deg} 88 30)`} stroke="#D4AF6A" strokeWidth="1.2" />
          ))}
          <path d="M18 118 L48 92 L70 98 L82 118 Z" className={common} strokeWidth="1.4" />
          <path d="M46 92 C46 72 52 56 60 46" className={common} strokeWidth="1.5" />
          <circle cx="60" cy="40" r="7" className={common} strokeWidth="1.4" />
          <path d="M36 62 L68 48" className={common} strokeWidth="1.3" />
          <circle cx="34" cy="65" r="4" fill="#D4AF6A" fillOpacity="0.55" />
          <path d="M62 70 C72 64 78 58 78 52" className={common} strokeWidth="1.2" strokeDasharray="2 2" />
          <path d="M84 102 C88 94 96 92 98 100" className={common} strokeWidth="1.2" />
        </svg>
      );
    case 1: // Magician - Infinity, altar, 4 symbols
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full">
          <path d="M42 26 C42 18 54 18 60 26 C66 34 78 34 78 26 C78 18 66 18 60 26 C54 34 42 34 42 26 Z" className={common} strokeWidth="1.5" />
          <line x1="60" y1="40" x2="60" y2="96" className={common} strokeWidth="1.4" />
          <line x1="60" y1="40" x2="46" y2="26" className={common} strokeWidth="1.4" />
          <circle cx="44" cy="24" r="2.5" fill="#D4AF6A" />
          <line x1="22" y1="98" x2="98" y2="98" className={common} strokeWidth="1.6" />
          <rect x="28" y="98" width="64" height="22" className={common} strokeWidth="1.2" />
          <circle cx="38" cy="88" r="5" className={common} strokeWidth="1.2" />
          <line x1="52" y1="82" x2="52" y2="94" stroke="#D4AF6A" strokeWidth="1.4" />
          <path d="M64 82 h10 c0 5-2 9-5 9s-5-4-5-9Z" className={common} strokeWidth="1.2" />
          <line x1="84" y1="81" x2="84" y2="95" stroke="#D4AF6A" strokeWidth="1.3" />
          <line x1="80" y1="90" x2="88" y2="90" stroke="#D4AF6A" strokeWidth="1.2" />
        </svg>
      );
    case 2: // High Priestess - Two pillars, crescent moon, veil
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full">
          <rect x="18" y="22" width="16" height="96" className={common} strokeWidth="1.4" />
          <rect x="86" y="22" width="16" height="96" className={common} strokeWidth="1.4" fill="#D4AF6A" fillOpacity="0.14" />
          <text x="26" y="42" fill="#D4AF6A" fontSize="10" textAnchor="middle" fontFamily="serif">B</text>
          <text x="94" y="42" fill="#D4AF6A" fontSize="10" textAnchor="middle" fontFamily="serif">J</text>
          <path d="M34 38 Q60 52 86 38" className={common} strokeWidth="1.2" strokeDasharray="3 2" />
          <circle cx="60" cy="64" r="10" className={common} strokeWidth="1.4" />
          <path d="M44 102 A18 18 0 0 0 76 102 A14 14 0 0 1 44 102 Z" fill="#D4AF6A" fillOpacity="0.65" />
          <line x1="60" y1="74" x2="60" y2="96" className={common} strokeWidth="1.3" />
          <line x1="50" y1="84" x2="70" y2="84" className={common} strokeWidth="1.3" />
        </svg>
      );
    case 3: // Empress - Crown of stars, Venus shield, wheat
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full">
          <circle cx="60" cy="54" r="22" className={common} strokeWidth="1.4" />
          <line x1="60" y1="76" x2="60" y2="112" className={common} strokeWidth="1.5" />
          <line x1="44" y1="95" x2="76" y2="95" className={common} strokeWidth="1.5" />
          {[-42, -21, 0, 21, 42].map((ang) => (
            <circle key={ang} cx={60 + Math.sin((ang * Math.PI) / 180) * 34} cy={54 - Math.cos((ang * Math.PI) / 180) * 34} r="2.2" fill="#D4AF6A" />
          ))}
          <path d="M24 118 Q36 92 42 118 M78 118 Q84 92 96 118" className={common} strokeWidth="1.3" />
          <path d="M60 44 C52 38 46 46 60 64 C74 46 68 38 60 44 Z" className={common} strokeWidth="1.3" fill="#D4AF6A" fillOpacity="0.18" />
        </svg>
      );
    case 4: // Emperor - Ankh, stern geometric throne, ram peaks
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full">
          <path d="M16 114 L40 70 L62 96 L84 62 L106 114 Z" className={common} strokeWidth="1.2" strokeOpacity="0.45" />
          <rect x="34" y="34" width="52" height="82" className={common} strokeWidth="1.5" />
          <circle cx="60" cy="54" r="9" className={common} strokeWidth="1.4" />
          <line x1="60" y1="63" x2="60" y2="100" className={common} strokeWidth="1.5" />
          <line x1="46" y1="76" x2="74" y2="76" className={common} strokeWidth="1.5" />
          <circle cx="28" cy="40" r="6" className={common} strokeWidth="1.3" />
          <circle cx="92" cy="40" r="6" className={common} strokeWidth="1.3" />
        </svg>
      );
    case 5: // Hierophant - Triple cross & crossed keys
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full">
          <line x1="60" y1="18" x2="60" y2="86" className={common} strokeWidth="1.6" />
          <line x1="46" y1="30" x2="74" y2="30" className={common} strokeWidth="1.5" />
          <line x1="40" y1="42" x2="80" y2="42" className={common} strokeWidth="1.5" />
          <line x1="46" y1="54" x2="74" y2="54" className={common} strokeWidth="1.5" />
          <line x1="42" y1="92" x2="78" y2="120" className={common} strokeWidth="1.4" />
          <line x1="78" y1="92" x2="42" y2="120" className={common} strokeWidth="1.4" />
          <circle cx="42" cy="92" r="5" className={common} strokeWidth="1.3" />
          <circle cx="78" cy="92" r="5" className={common} strokeWidth="1.3" />
        </svg>
      );
    case 6: // Lovers - Sun radiant over paired circles & heart
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full">
          <circle cx="60" cy="30" r="12" className={common} strokeWidth="1.4" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((d) => (
            <line key={d} x1="60" y1="10" x2="60" y2="15" transform={`rotate(${d} 60 30)`} stroke="#D4AF6A" strokeWidth="1.1" />
          ))}
          <circle cx="46" cy="78" r="20" className={common} strokeWidth="1.4" />
          <circle cx="74" cy="78" r="20" className={common} strokeWidth="1.4" />
          <path d="M60 118 C36 102 36 86 60 96 C84 86 84 102 60 118 Z" fill="#D4AF6A" fillOpacity="0.28" stroke="#D4AF6A" strokeWidth="1.2" />
        </svg>
      );
    case 7: // Chariot - Canopy arch, twin crescent sphinxes, star crown
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full">
          <path d="M24 62 Q60 16 96 62" className={common} strokeWidth="1.5" />
          {[36, 48, 60, 72, 84].map((x) => (
            <circle key={x} cx={x} cy={36 + Math.abs(x - 60) * 0.45} r="1.8" fill="#D4AF6A" />
          ))}
          <rect x="34" y="62" width="52" height="44" className={common} strokeWidth="1.5" />
          <circle cx="60" cy="84" r="10" className={common} strokeWidth="1.3" />
          <path d="M18 112 L46 112 L42 124 L22 124 Z" className={common} strokeWidth="1.3" />
          <path d="M74 112 L102 112 L98 124 L78 124 Z" className={common} strokeWidth="1.3" fill="#D4AF6A" fillOpacity="0.22" />
        </svg>
      );
    case 8: // Strength - Infinity halo above gentle lion & rose crown
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full">
          <path d="M36 28 C36 20 52 20 60 28 C68 36 84 36 84 28 C84 20 68 20 60 28 C52 36 36 36 36 28 Z" className={common} strokeWidth="1.6" />
          <circle cx="60" cy="76" r="28" className={common} strokeWidth="1.3" strokeDasharray="4 3" />
          <circle cx="60" cy="76" r="18" className={common} strokeWidth="1.5" />
          <circle cx="53" cy="73" r="1.8" fill="#D4AF6A" />
          <circle cx="67" cy="73" r="1.8" fill="#D4AF6A" />
          <path d="M55 82 Q60 86 65 82" className={common} strokeWidth="1.3" />
          <path d="M60 48 L60 58 M48 114 Q60 104 72 114" className={common} strokeWidth="1.4" />
        </svg>
      );
    case 9: // Hermit - Lantern holding 6-point star over mountain ridge
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full">
          <polygon points="60,24 78,44 78,66 60,80 42,66 42,44" className={common} strokeWidth="1.4" />
          <path d="M60 36 L70 54 L50 54 Z M60 62 L70 44 L50 44 Z" className={common} strokeWidth="1.2" fill="#D4AF6A" fillOpacity="0.32" />
          <line x1="60" y1="14" x2="60" y2="24" className={common} strokeWidth="1.4" />
          <path d="M16 118 L52 86 L74 102 L94 90 L108 118 Z" className={common} strokeWidth="1.3" />
        </svg>
      );
    case 10: // Wheel of Fortune - Concentric wheel with 8 spokes
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full">
          <circle cx="60" cy="70" r="40" className={common} strokeWidth="1.6" />
          <circle cx="60" cy="70" r="28" className={common} strokeWidth="1.2" />
          <circle cx="60" cy="70" r="10" className={common} strokeWidth="1.4" />
          {[0, 45, 90, 135].map((a) => (
            <line key={a} x1="20" y1="70" x2="100" y2="70" transform={`rotate(${a} 60 70)`} stroke="#D4AF6A" strokeWidth="1.15" />
          ))}
          <circle cx="20" cy="22" r="5" className={common} strokeWidth="1.1" />
          <circle cx="100" cy="22" r="5" className={common} strokeWidth="1.1" />
          <circle cx="20" cy="118" r="5" className={common} strokeWidth="1.1" />
          <circle cx="100" cy="118" r="5" className={common} strokeWidth="1.1" />
        </svg>
      );
    case 11: // Justice - Scales and upright sword
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full">
          <line x1="60" y1="16" x2="60" y2="122" className={common} strokeWidth="1.6" />
          <line x1="24" y1="54" x2="96" y2="54" className={common} strokeWidth="1.5" />
          <path d="M24 54 L14 82 L34 82 Z" className={common} strokeWidth="1.2" />
          <path d="M96 54 L86 82 L106 82 Z" className={common} strokeWidth="1.2" />
          <path d="M12 82 Q24 94 36 82 M84 82 Q96 94 108 82" className={common} strokeWidth="1.4" fill="#D4AF6A" fillOpacity="0.2" />
          <line x1="48" y1="38" x2="72" y2="38" className={common} strokeWidth="1.5" />
          <circle cx="60" cy="16" r="3" fill="#D4AF6A" />
        </svg>
      );
    case 12: // Hanged Man - Inverted T-cross with glowing halo below
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full">
          <line x1="20" y1="26" x2="100" y2="26" className={common} strokeWidth="2" />
          <line x1="60" y1="26" x2="60" y2="66" className={common} strokeWidth="1.4" />
          <path d="M60 66 L44 48 L60 40 L76 48 Z" className={common} strokeWidth="1.3" />
          <line x1="60" y1="66" x2="46" y2="86" className={common} strokeWidth="1.4" />
          <line x1="60" y1="66" x2="74" y2="86" className={common} strokeWidth="1.4" />
          <circle cx="60" cy="100" r="14" className={common} strokeWidth="1.4" strokeDasharray="3 2" />
          <circle cx="60" cy="100" r="6" fill="#D4AF6A" fillOpacity="0.45" />
        </svg>
      );
    case 13: // Death - White rose banner & rising dawn sun between twin towers
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full">
          <rect x="20" y="72" width="16" height="46" className={common} strokeWidth="1.3" />
          <rect x="84" y="72" width="16" height="46" className={common} strokeWidth="1.3" />
          <path d="M38 118 A22 22 0 0 1 82 118" fill="#D4AF6A" fillOpacity="0.24" stroke="#D4AF6A" strokeWidth="1.4" />
          <line x1="60" y1="84" x2="60" y2="70" stroke="#D4AF6A" strokeWidth="1.3" />
          <line x1="42" y1="90" x2="36" y2="80" stroke="#D4AF6A" strokeWidth="1.2" />
          <line x1="78" y1="90" x2="84" y2="80" stroke="#D4AF6A" strokeWidth="1.2" />
          <circle cx="60" cy="40" r="16" className={common} strokeWidth="1.4" />
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="60" cy="30" rx="4" ry="8" transform={`rotate(${a} 60 40)`} className={common} strokeWidth="1.2" />
          ))}
        </svg>
      );
    case 14: // Temperance - Two chalices exchanging golden arc
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full">
          <circle cx="60" cy="28" r="10" className={common} strokeWidth="1.3" />
          <path d="M22 58 h22 c0 9-4 15-11 15s-11-6-11-15Z" className={common} strokeWidth="1.4" />
          <path d="M76 82 h22 c0 9-4 15-11 15s-11-6-11-15Z" className={common} strokeWidth="1.4" />
          <path d="M36 72 Q60 42 84 82" className={common} strokeWidth="1.6" />
          <path d="M40 76 Q60 56 80 86" className={common} strokeWidth="1.1" strokeOpacity="0.6" />
          <line x1="20" y1="116" x2="100" y2="116" className={common} strokeWidth="1.2" />
          <path d="M46 116 L60 100 L74 116" className={common} strokeWidth="1.2" />
        </svg>
      );
    case 15: // Devil - Inverted pentagram & open broken chains
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full">
          <circle cx="60" cy="54" r="28" className={common} strokeWidth="1.4" />
          <path d="M60 80 L44 34 L82 62 H38 L76 34 Z" className={common} strokeWidth="1.4" />
          <rect x="44" y="96" width="32" height="22" className={common} strokeWidth="1.4" />
          <path d="M22 118 Q34 102 44 108" className={common} strokeWidth="1.4" strokeDasharray="4 2" />
          <path d="M98 118 Q86 102 76 108" className={common} strokeWidth="1.4" strokeDasharray="4 2" />
        </svg>
      );
    case 16: // Tower - Tall spire struck by lightning bolt & falling crown
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full">
          <rect x="44" y="54" width="32" height="66" className={common} strokeWidth="1.6" />
          <path d="M42 54 H78 V44 H70 V49 H64 V44 H56 V49 H50 V44 H42 Z" className={common} strokeWidth="1.4" />
          <path d="M24 14 L52 40 L40 42 L60 66" stroke="#E7CB8E" strokeWidth="2.1" fill="none" strokeLinejoin="round" />
          <path d="M72 34 L84 22 L88 34 L98 28 L92 42 Z" className={common} strokeWidth="1.3" />
          <rect x="54" y="72" width="12" height="14" className={common} strokeWidth="1.2" />
        </svg>
      );
    case 17: // Star - Great 8-pointed star surrounded by 7 smaller stars
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full">
          <path d="M60 22 L65 44 L86 32 L74 52 L96 58 L74 64 L86 84 L65 72 L60 94 L55 72 L34 84 L46 64 L24 58 L46 52 L34 32 L55 44 Z" className={common} strokeWidth="1.5" fill="#D4AF6A" fillOpacity="0.18" />
          {[[26, 22], [94, 22], [18, 56], [102, 56], [28, 90], [92, 90], [60, 10]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="2.6" fill="#D4AF6A" />
          ))}
          <path d="M20 112 Q40 104 60 112 T100 112" className={common} strokeWidth="1.3" />
          <path d="M28 122 Q48 114 68 122 T98 122" className={common} strokeWidth="1.1" strokeOpacity="0.6" />
        </svg>
      );
    case 18: // Moon - Full moon with crescent profile, twin towers & winding path
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full">
          <circle cx="60" cy="42" r="22" className={common} strokeWidth="1.4" />
          <path d="M56 26 A17 17 0 0 0 56 58 A12 12 0 0 1 56 26 Z" fill="#D4AF6A" fillOpacity="0.45" />
          <rect x="18" y="68" width="14" height="36" className={common} strokeWidth="1.3" />
          <rect x="88" y="68" width="14" height="36" className={common} strokeWidth="1.3" />
          <path d="M60 124 C44 106 76 92 60 72" className={common} strokeWidth="1.4" />
          <path d="M22 118 Q60 104 98 118" className={common} strokeWidth="1.2" strokeOpacity="0.55" />
        </svg>
      );
    case 19: // Sun - Radiant solar disc with 16 alternating rays
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full">
          <circle cx="60" cy="64" r="22" fill="#D4AF6A" fillOpacity="0.22" stroke="#D4AF6A" strokeWidth="1.6" />
          {Array.from({ length: 16 }).map((_, i) => {
            const ang = i * 22.5;
            const len = i % 2 === 0 ? 18 : 11;
            return (
              <line
                key={i}
                x1="60"
                y1={64 - 27}
                x2="60"
                y2={64 - 27 - len}
                transform={`rotate(${ang} 60 64)`}
                stroke="#D4AF6A"
                strokeWidth={i % 2 === 0 ? '1.5' : '1.1'}
                strokeLinecap="round"
              />
            );
          })}
          <circle cx="53" cy="61" r="1.6" fill="#D4AF6A" />
          <circle cx="67" cy="61" r="1.6" fill="#D4AF6A" />
          <path d="M54 70 Q60 75 66 70" className={common} strokeWidth="1.3" />
          <line x1="20" y1="116" x2="100" y2="116" className={common} strokeWidth="1.3" />
        </svg>
      );
    case 20: // Judgement - Angel trumpet radiating golden sound waves
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full">
          <path d="M60 18 L66 72 L54 72 Z" className={common} strokeWidth="1.4" />
          <ellipse cx="60" cy="74" rx="18" ry="6" className={common} strokeWidth="1.5" />
          <line x1="40" y1="86" x2="80" y2="86" stroke="#D4AF6A" strokeWidth="1.2" strokeDasharray="3 3" />
          <line x1="30" y1="98" x2="90" y2="98" stroke="#D4AF6A" strokeWidth="1.2" strokeDasharray="3 3" />
          <path d="M60 44 L36 30 M60 44 L84 30" className={common} strokeWidth="1.3" />
          <path d="M24 122 L38 106 L52 122 M68 122 L82 106 L96 122" className={common} strokeWidth="1.3" />
        </svg>
      );
    case 21: // World - Laurel wreath oval surrounding luminous centre
    default:
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full">
          <ellipse cx="60" cy="70" rx="34" ry="46" className={common} strokeWidth="1.8" />
          <ellipse cx="60" cy="70" rx="28" ry="40" className={common} strokeWidth="1" strokeDasharray="3 3" />
          <path d="M48 82 L72 58 M48 58 L72 82" className={common} strokeWidth="1.2" strokeOpacity="0.6" />
          <circle cx="60" cy="70" r="9" fill="#D4AF6A" fillOpacity="0.3" stroke="#D4AF6A" strokeWidth="1.4" />
          <circle cx="18" cy="24" r="4" className={common} strokeWidth="1.1" />
          <circle cx="102" cy="24" r="4" className={common} strokeWidth="1.1" />
          <circle cx="18" cy="116" r="4" className={common} strokeWidth="1.1" />
          <circle cx="102" cy="116" r="4" className={common} strokeWidth="1.1" />
        </svg>
      );
  }
}

const PIP_LAYOUTS: Record<number, Array<[number, number]>> = {
  1: [[50, 50]],
  2: [[50, 26], [50, 74]],
  3: [[50, 22], [50, 50], [50, 78]],
  4: [[32, 26], [68, 26], [32, 74], [68, 74]],
  5: [[30, 24], [70, 24], [50, 50], [30, 76], [70, 76]],
  6: [[30, 22], [70, 22], [30, 50], [70, 50], [30, 78], [70, 78]],
  7: [[30, 20], [70, 20], [50, 35], [30, 52], [70, 52], [30, 80], [70, 80]],
  8: [[30, 18], [70, 18], [30, 40], [70, 40], [30, 62], [70, 62], [30, 84], [70, 84]],
  9: [[28, 18], [72, 18], [28, 39], [72, 39], [50, 50], [28, 61], [72, 61], [28, 82], [72, 82]],
  10: [[28, 16], [72, 16], [50, 28], [28, 42], [72, 42], [28, 58], [72, 58], [50, 72], [28, 84], [72, 84]],
};

function CourtCardArtwork({ suit, rank }: { suit: TarotSuit; rank: number }) {
  return (
    <div className="relative flex flex-col items-center justify-center w-full h-full">
      <svg viewBox="0 0 120 140" className="w-full h-full">
        {/* Heraldic frame */}
        <path
          d="M22 24 H98 V78 C98 106 60 122 60 122 C60 122 22 106 22 78 Z"
          fill="#D4AF6A"
          fillOpacity="0.06"
          stroke="#D4AF6A"
          strokeWidth="1.35"
        />
        {/* Rank Crown / Crest */}
        {rank === 14 && (
          <path d="M40 46 L44 30 L52 40 L60 26 L68 40 L76 30 L80 46 Z" fill="#D4AF6A" fillOpacity="0.25" stroke="#D4AF6A" strokeWidth="1.3" />
        )}
        {rank === 13 && (
          <path d="M42 46 Q46 32 52 40 Q60 26 68 40 Q74 32 78 46 Z" fill="#D4AF6A" fillOpacity="0.22" stroke="#D4AF6A" strokeWidth="1.3" />
        )}
        {rank === 12 && (
          <path d="M46 46 L60 26 L74 46 M40 46 H80" fill="none" stroke="#D4AF6A" strokeWidth="1.4" />
        )}
        {rank === 11 && (
          <path d="M60 28 C52 38 46 44 60 48 C74 44 68 38 60 28 Z" fill="#D4AF6A" fillOpacity="0.22" stroke="#D4AF6A" strokeWidth="1.3" />
        )}
        <circle cx="60" cy="78" r="22" fill="none" stroke="#D4AF6A" strokeOpacity="0.35" strokeWidth="1" />
      </svg>
      <div className="absolute top-[46%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-[#E7CB8E]">
        <SuitEmblem suit={suit} className="w-8 h-8" />
      </div>
    </div>
  );
}

interface TarotCardVisualProps {
  card: TarotCard;
  orientation?: CardOrientation;
  compact?: boolean;
  className?: string;
}

export const TarotCardVisual: React.FC<TarotCardVisualProps> = ({
  card,
  orientation = 'upright',
  compact = false,
  className = '',
}) => {
  const { t } = useLanguage();
  const isReversed = orientation === 'reversed';
  const pips = card.suit !== 'major' && card.number <= 10 ? PIP_LAYOUTS[card.number] : null;
  const imageUrl = getTarotCardImageUrl(card);
  const [imgStatus, setImgStatus] = useState<'loading' | 'loaded' | 'error'>(
    imageUrl ? 'loading' : 'error'
  );

  useEffect(() => {
    setImgStatus(imageUrl ? 'loading' : 'error');
  }, [imageUrl]);

  return (
    <div
      className={`relative aspect-[2/3] w-full overflow-hidden rounded-lg bg-[#121017] border border-[#D4AF6A]/45 select-none ${className}`}
    >
      {/* Fallback antique-gold SVG engraving plate (always rendered underneath until photo loads or if photo errors) */}
      {imgStatus !== 'loaded' && (
        <>
          <div className="absolute inset-[6px] rounded-[5px] border border-[#D4AF6A]/22 pointer-events-none" />
          <div className={`relative z-10 flex items-center justify-between px-3 ${compact ? 'pt-2' : 'pt-3'}`}>
            <span className="text-[11px] font-serif text-[#D4AF6A] tracking-wider">{card.roman}</span>
            <SuitEmblem suit={card.suit} className={compact ? 'w-3 h-3 text-[#D4AF6A]/70' : 'w-3.5 h-3.5 text-[#D4AF6A]/75'} />
          </div>
          <div
            className={`relative z-0 flex-1 w-full flex items-center justify-center transition-transform duration-500 ease-out ${
              compact ? 'px-2 py-1 h-[64%]' : 'px-4 py-2 h-[70%]'
            } ${isReversed ? 'rotate-180' : ''}`}
          >
            {card.suit === 'major' ? (
              <MajorArcanaArtwork num={card.number} />
            ) : card.number >= 11 ? (
              <CourtCardArtwork suit={card.suit} rank={card.number} />
            ) : (
              <div className="relative w-full h-full">
                {pips?.map(([left, top], i) => (
                  <div
                    key={i}
                    className="absolute -translate-x-1/2 -translate-y-1/2 text-[#D4AF6A]"
                    style={{ left: `${left}%`, top: `${top}%` }}
                  >
                    <SuitEmblem
                      suit={card.suit}
                      className={
                        card.number === 1
                          ? compact
                            ? 'w-9 h-9'
                            : 'w-14 h-14'
                          : card.number <= 4
                            ? compact
                              ? 'w-5 h-5'
                              : 'w-7 h-7'
                            : compact
                              ? 'w-4 h-4'
                              : 'w-5 h-5'
                      }
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* Authentic 1909/1910 Rider-Waite-Smith Public-Domain Artwork */}
      {imageUrl && imgStatus !== 'error' && (
        <div
          className={`absolute inset-0 z-10 overflow-hidden bg-[#121017] transition-all duration-500 ease-out ${
            imgStatus === 'loaded' ? 'opacity-100' : 'opacity-0 pointer-events-none'
          } ${isReversed ? 'rotate-180' : ''}`}
        >
          <img
            src={imageUrl}
            alt={card.nameEn}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={() => setImgStatus('loaded')}
            onError={() => setImgStatus('error')}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#0B0A0E]/8 pointer-events-none" />
        </div>
      )}

      {/* Delicate inner frame overlay matching obsidian-gold aesthetic */}
      <div className="absolute inset-[5px] z-20 rounded-[5px] border border-[#D4AF6A]/30 pointer-events-none" />

      {/* Reversed badge at top right (stays right-side up) */}
      {isReversed && !compact && (
        <div className="absolute top-2.5 right-2.5 z-20 px-2 py-0.5 rounded-sm bg-[#0B0A0E]/82 border border-[#B65D4C]/65 text-[10px] tracking-wide text-[#F0C8BE]">
          {t.orientation.reversed}
        </div>
      )}

      {/* Bottom Title Plate — English Name ONLY (stays right-side up for effortless reading) */}
      <div
        className={`absolute inset-x-0 bottom-0 z-20 text-center bg-gradient-to-t from-[#0B0A0E]/96 via-[#0B0A0E]/86 to-transparent ${
          compact ? 'px-1.5 pb-2 pt-4' : 'px-3 pb-3 pt-6'
        }`}
      >
        <div
          className={`font-serif font-semibold text-[#F5F0E6] leading-tight truncate ${
            compact ? 'text-[11px]' : 'text-[15px]'
          }`}
        >
          {card.nameEn}
        </div>
      </div>
    </div>
  );
};
