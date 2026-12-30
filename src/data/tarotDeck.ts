import type { AppLocale, TarotCard, TarotCardLocalizedContent, TarotSuit } from '../types/tarot';
import { MAJOR_ARCANA_EN } from './tarotCardsEnMajor';
import { SWORDS_PENTACLES_EN } from './tarotCardsEnSwordsPentacles';
import { WANDS_CUPS_EN } from './tarotCardsEnWandsCups';
import { MAJOR_ARCANA } from './tarotMajor';
import { PENTACLES_CARDS, SWORDS_CARDS } from './tarotMinorSwordsPentacles';
import { CUPS_CARDS, WANDS_CARDS } from './tarotMinorWandsCups';

export const ALL_TAROT_CARDS: TarotCard[] = [
  ...MAJOR_ARCANA,
  ...WANDS_CARDS,
  ...CUPS_CARDS,
  ...SWORDS_CARDS,
  ...PENTACLES_CARDS,
];

const CARD_MAP = new Map<string, TarotCard>(ALL_TAROT_CARDS.map((c) => [c.id, c]));

const CARD_EN_MAP: Record<string, TarotCardLocalizedContent> = {
  ...MAJOR_ARCANA_EN,
  ...WANDS_CUPS_EN,
  ...SWORDS_PENTACLES_EN,
};

export function getTarotCardById(id: string): TarotCard | undefined {
  return CARD_MAP.get(id);
}

export function getCardContent(card: TarotCard, locale: AppLocale): TarotCardLocalizedContent {
  if (locale === 'en') {
    const en = CARD_EN_MAP[card.id];
    if (en) return en;
  }
  return {
    element: card.element,
    astrology: card.astrology,
    keywordsUpright: card.keywordsUpright,
    keywordsReversed: card.keywordsReversed,
    symbolism: card.symbolism,
    meaningUpright: card.meaningUpright,
    meaningReversed: card.meaningReversed,
  };
}

export function filterTarotCards(
  queryText: string,
  suit: 'all' | TarotSuit,
  locale: AppLocale = 'vi'
): TarotCard[] {
  const q = queryText.trim().toLowerCase();
  return ALL_TAROT_CARDS.filter((card) => {
    if (suit !== 'all' && card.suit !== suit) return false;
    if (!q) return true;
    const localized = getCardContent(card, locale);
    return (
      card.nameEn.toLowerCase().includes(q) ||
      card.nameVi.toLowerCase().includes(q) ||
      card.roman.toLowerCase() === q ||
      String(card.number) === q ||
      localized.keywordsUpright.some((k) => k.toLowerCase().includes(q)) ||
      localized.keywordsReversed.some((k) => k.toLowerCase().includes(q)) ||
      card.keywordsUpright.some((k) => k.toLowerCase().includes(q)) ||
      card.keywordsReversed.some((k) => k.toLowerCase().includes(q))
    );
  });
}
