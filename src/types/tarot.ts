export type TarotSuit = 'major' | 'wands' | 'cups' | 'swords' | 'pentacles';

export type CardOrientation = 'upright' | 'reversed';

export type AppView = 'reading' | 'library' | 'history';

export type ReadingStep = 1 | 2 | 3;

export type AppLocale = 'vi' | 'en';

export interface TarotCardLocalizedContent {
  element: string;
  astrology: string;
  keywordsUpright: string[];
  keywordsReversed: string[];
  symbolism: string;
  meaningUpright: {
    general: string;
    career: string;
    love: string;
    advice: string;
  };
  meaningReversed: {
    general: string;
    career: string;
    love: string;
    advice: string;
  };
}

export interface TarotCard {
  id: string;
  deckIndex: number; // 0-77
  suit: TarotSuit;
  number: number; // 0-21 for major, 1-14 for minor (11=Page, 12=Knight, 13=Queen, 14=King)
  roman: string; // "0".."XXI" or "A".."X", "P", "Kn", "Q", "K"
  nameEn: string;
  nameVi: string;
  element: string;
  astrology: string;
  keywordsUpright: string[];
  keywordsReversed: string[];
  symbolism: string;
  meaningUpright: {
    general: string;
    career: string;
    love: string;
    advice: string;
  };
  meaningReversed: {
    general: string;
    career: string;
    love: string;
    advice: string;
  };
}

export interface SpreadPosition {
  index: number;
  label: string;
  prompt: string;
}

export interface SpreadLayout {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  positions: [SpreadPosition, SpreadPosition, SpreadPosition];
}

export interface DrawnCardSelection {
  cardId: string;
  orientation: CardOrientation;
  positionIndex: 0 | 1 | 2;
  positionLabel?: string;
}

export interface SeekerProfile {
  name: string;
  birthDate: string; // YYYY-MM-DD
  job: string;
  maritalStatus: string;
  question: string;
}

export interface CardReadingDetail {
  positionLabel: string;
  cardName: string;
  orientation: CardOrientation;
  interpretation: string;
  connectionToSeeker: string;
}

export interface TarotReadingResult {
  opening: string;
  cardReadings: CardReadingDetail[];
  synthesis: string;
  directAnswer: string;
  advice: string[];
  oracleTitle: string;
  oracleMessage: string;
  oracleMantra: string;
  artPrompt: string;
}

export interface SavedReading {
  id: string;
  ownerId: string;
  spreadId: string;
  spreadName: string;
  question: string;
  seekerName: string;
  birthDate: string;
  zodiac: string;
  lifePath: number;
  job: string;
  maritalStatus: string;
  cards: DrawnCardSelection[];
  reading: TarotReadingResult;
  createdAtMs: number;
}

export interface TranslatedCardReadingDetail {
  positionLabel: string;
  interpretation: string;
  connectionToSeeker: string;
}

export interface TranslatedReadingPayload {
  spreadName: string;
  zodiac: string;
  opening: string;
  directAnswer: string;
  synthesis: string;
  advice: string[];
  oracleTitle: string;
  oracleMessage: string;
  oracleMantra: string;
  cardReadings: TranslatedCardReadingDetail[];
}

export interface UserProfileDoc {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  defaultBirthDate?: string;
  defaultJob?: string;
  defaultMaritalStatus?: string;
}

// Validation limits synchronized verbatim with firebase-blueprint.json & firestore.rules
export const FIELD_LIMITS = {
  UID_MAX: 128,
  DISPLAY_NAME_MAX: 120,
  EMAIL_MAX: 254,
  PHOTO_URL_MAX: 500,
  BIRTH_DATE_MAX: 20,
  JOB_MAX: 160,
  MARITAL_MAX: 80,
  QUESTION_MAX: 600,
  SPREAD_ID_MAX: 64,
  SPREAD_NAME_MAX: 120,
  ZODIAC_MAX: 60,
  CARD_ID_MAX: 64,
} as const;

export const MARITAL_STATUS_OPTIONS = [
  'Độc thân',
  'Đang tìm hiểu',
  'Đang hẹn hò',
  'Đã kết hôn',
  'Ly thân / Đã ly hôn',
  'Phức tạp',
] as const;

export const SUIT_META: Record<TarotSuit, { label: string; labelEn: string; element: string }> = {
  major: { label: 'Ẩn chính', labelEn: 'Major Arcana', element: 'Tinh thần' },
  wands: { label: 'Gậy', labelEn: 'Wands', element: 'Lửa' },
  cups: { label: 'Cốc', labelEn: 'Cups', element: 'Nước' },
  swords: { label: 'Kiếm', labelEn: 'Swords', element: 'Khí' },
  pentacles: { label: 'Tiền', labelEn: 'Pentacles', element: 'Đất' },
};
