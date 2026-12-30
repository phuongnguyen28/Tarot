import { hasVietnameseDiacritics } from '../i18n/translations';
import type { AppLocale, SavedReading, TranslatedReadingPayload } from '../types/tarot';

const TRANSLATION_CACHE_KEY = 'huyen-an-reading-translations-v1';
const MAX_CACHED_READINGS = 40;

interface TranslationCacheEntry {
  originalLocale?: AppLocale;
  vi?: TranslatedReadingPayload;
  en?: TranslatedReadingPayload;
  updatedAt: number;
}

type TranslationCacheMap = Record<string, TranslationCacheEntry>;

function readCache(): TranslationCacheMap {
  try {
    const raw = window.localStorage.getItem(TRANSLATION_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as TranslationCacheMap;
  } catch {
    return {};
  }
}

function writeCache(map: TranslationCacheMap): void {
  try {
    const entries = Object.entries(map);
    if (entries.length > MAX_CACHED_READINGS) {
      entries.sort((a, b) => (b[1]?.updatedAt ?? 0) - (a[1]?.updatedAt ?? 0));
      const trimmed: TranslationCacheMap = {};
      for (const [key, val] of entries.slice(0, MAX_CACHED_READINGS)) {
        trimmed[key] = val;
      }
      window.localStorage.setItem(TRANSLATION_CACHE_KEY, JSON.stringify(trimmed));
      return;
    }
    window.localStorage.setItem(TRANSLATION_CACHE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota or private-mode failures gracefully
  }
}

/**
 * Detects a saved reading's language from its prose body (excluding seeker name & question
 * so a Vietnamese name inside an English reading does not falsely trigger Vietnamese detection).
 */
export function detectReadingLocale(record: SavedReading): AppLocale {
  const cachedOriginal = readCache()[record.id]?.originalLocale;
  if (cachedOriginal === 'vi' || cachedOriginal === 'en') {
    return cachedOriginal;
  }
  const sample = [
    record.reading.directAnswer,
    record.reading.synthesis,
    record.reading.oracleMessage,
    record.reading.oracleTitle,
  ]
    .filter(Boolean)
    .join(' ');
  return hasVietnameseDiacritics(sample) ? 'vi' : 'en';
}

export function markReadingOriginalLocale(readingId: string, originalLocale: AppLocale): void {
  if (!readingId) return;
  const map = readCache();
  const existing = map[readingId];
  map[readingId] = {
    ...existing,
    originalLocale,
    updatedAt: Date.now(),
  };
  writeCache(map);
}

export function getCachedTranslation(
  readingId: string,
  targetLocale: AppLocale
): TranslatedReadingPayload | null {
  if (!readingId) return null;
  const entry = readCache()[readingId];
  const hit = entry?.[targetLocale];
  return hit ?? null;
}

export function saveCachedTranslation(
  readingId: string,
  targetLocale: AppLocale,
  payload: TranslatedReadingPayload,
  originalLocale?: AppLocale
): void {
  if (!readingId) return;
  const map = readCache();
  const existing = map[readingId];
  map[readingId] = {
    ...existing,
    originalLocale: existing?.originalLocale ?? originalLocale,
    [targetLocale]: payload,
    updatedAt: Date.now(),
  };
  writeCache(map);
}

export function removeCachedTranslation(readingId: string): void {
  if (!readingId) return;
  const map = readCache();
  if (readingId in map) {
    delete map[readingId];
    writeCache(map);
  }
}

/**
 * Merges a translated payload into a SavedReading snapshot for display/rendering,
 * preserving the original user question, card IDs, orientations, English card names, and artPrompt.
 */
export function applyTranslatedReading(
  record: SavedReading,
  translated: TranslatedReadingPayload | null
): SavedReading {
  if (!translated) return record;

  return {
    ...record,
    spreadName: translated.spreadName || record.spreadName,
    zodiac: translated.zodiac || record.zodiac,
    cards: record.cards.map((sel, idx) => ({
      ...sel,
      positionLabel:
        translated.cardReadings[idx]?.positionLabel ||
        sel.positionLabel ||
        record.reading.cardReadings[idx]?.positionLabel,
    })),
    reading: {
      ...record.reading,
      opening: translated.opening || record.reading.opening,
      directAnswer: translated.directAnswer || record.reading.directAnswer,
      synthesis: translated.synthesis || record.reading.synthesis,
      advice:
        Array.isArray(translated.advice) && translated.advice.length > 0
          ? translated.advice
          : record.reading.advice,
      oracleTitle: translated.oracleTitle || record.reading.oracleTitle,
      oracleMessage: translated.oracleMessage || record.reading.oracleMessage,
      oracleMantra: translated.oracleMantra || record.reading.oracleMantra,
      cardReadings: record.reading.cardReadings.map((orig, idx) => {
        const tItem = translated.cardReadings[idx];
        return {
          ...orig,
          positionLabel: tItem?.positionLabel || orig.positionLabel,
          interpretation: tItem?.interpretation || orig.interpretation,
          connectionToSeeker: tItem?.connectionToSeeker || orig.connectionToSeeker,
        };
      }),
    },
  };
}

/**
 * Returns a reading snapshot localized for the active locale using cached data only (no network call).
 * Useful for instant display inside the History list.
 */
export function getLocalizedReadingFromCache(
  record: SavedReading,
  targetLocale: AppLocale
): SavedReading {
  const sourceLocale = detectReadingLocale(record);
  if (sourceLocale === targetLocale) return record;
  const cached = getCachedTranslation(record.id, targetLocale);
  return applyTranslatedReading(record, cached);
}

/**
 * Calls the server-side Gemini translation route to translate a Tarot reading between VI and EN.
 */
export async function fetchReadingTranslation(
  record: SavedReading,
  targetLocale: AppLocale,
  signal?: AbortSignal,
  fallbackError = 'Unable to translate this reading.'
): Promise<TranslatedReadingPayload> {
  const res = await fetch('/api/tarot/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      targetLocale,
      spreadName: record.spreadName,
      zodiac: record.zodiac,
      question: record.question,
      reading: {
        opening: record.reading.opening,
        directAnswer: record.reading.directAnswer,
        synthesis: record.reading.synthesis,
        advice: record.reading.advice,
        oracleTitle: record.reading.oracleTitle,
        oracleMessage: record.reading.oracleMessage,
        oracleMantra: record.reading.oracleMantra,
        cardReadings: record.reading.cardReadings.map((c, idx) => ({
          positionLabel: c.positionLabel || record.cards[idx]?.positionLabel || `Card ${idx + 1}`,
          cardName: c.cardName,
          orientation: c.orientation,
          interpretation: c.interpretation,
          connectionToSeeker: c.connectionToSeeker,
        })),
      },
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || fallbackError);
  }
  return data as TranslatedReadingPayload;
}
