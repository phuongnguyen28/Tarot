import { Download, Loader2, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import { getTarotCardById } from '../data/tarotDeck';
import { useLanguage } from '../i18n/LanguageContext';
import type { SavedReading } from '../types/tarot';
import { getLocalizedReadingFromCache } from '../utils/readingTranslations';

interface HistoryViewProps {
  readings: SavedReading[];
  cacheVersion?: number;
  isLoading: boolean;
  error: string | null;
  onOpenReading: (reading: SavedReading) => void;
  onOpenOracleCard: (reading: SavedReading) => void;
  onDeleteReading: (readingId: string) => Promise<void>;
  onStartNew: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  readings,
  cacheVersion = 0,
  isLoading,
  error,
  onOpenReading,
  onOpenOracleCard,
  onDeleteReading,
  onStartNew,
}) => {
  const { locale, t } = useLanguage();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleConfirmDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDeleteReading(id);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-6 py-10 space-y-8 animate-fade-up">
      <div className="space-y-2 border-b border-[#D4AF6A]/15 pb-6">
        <div className="text-xs text-[#D4AF6A] tracking-wide">
          {t.history.kicker(readings.length)}
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#F5F0E6]">
          {t.history.title}
        </h1>
        <p className="text-sm text-[#AEA596] max-w-2xl leading-relaxed">
          {t.history.subtitle}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="border border-[#B65D4C]/60 bg-[#B65D4C]/12 rounded-lg px-4 py-3 text-sm text-[#F0C8BE]"
        >
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3 text-[#AEA596] text-sm">
          <Loader2 className="w-6 h-6 text-[#D4AF6A] animate-spin" />
          <span>{t.history.loading}</span>
        </div>
      ) : readings.length === 0 ? (
        <div className="py-20 border border-dashed border-[#D4AF6A]/25 rounded-xl text-center space-y-4 px-6">
          <h2 className="font-serif text-2xl text-[#F5F0E6]">{t.history.emptyTitle}</h2>
          <p className="text-sm text-[#AEA596] max-w-md mx-auto">
            {t.history.emptyDesc}
          </p>
          <button
            type="button"
            onClick={onStartNew}
            className="mt-2 px-6 py-2.5 rounded-lg bg-[#D4AF6A] text-[#0B0A0E] text-sm font-semibold hover:bg-[#E7CB8E] transition-colors cursor-pointer"
          >
            {t.history.startBtn}
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#D4AF6A]/14 border-t border-b border-[#D4AF6A]/14">
          {readings.map((item) => {
            // Read cached translation for the active locale without issuing network requests
            void cacheVersion;
            const localizedItem = getLocalizedReadingFromCache(item, locale);
            const dateText = new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'vi-VN', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            }).format(new Date(item.createdAtMs));

            const cardNames = item.cards.map((sel) => {
              const card = getTarotCardById(sel.cardId);
              const dir = sel.orientation === 'reversed' ? t.orientation.reversed : t.orientation.upright;
              return `${card?.nameEn || sel.cardId} (${dir})`;
            });

            const isConfirming = confirmDeleteId === item.id;
            const isDeleting = deletingId === item.id;

            return (
              <article
                key={item.id}
                className="py-6 flex flex-col md:flex-row md:items-center justify-between gap-5"
              >
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="text-xs text-[#AEA596] tabular-nums flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span>{dateText}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.seekerName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#D4AF6A]">{localizedItem.spreadName}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenReading(item)}
                    className="block text-left group cursor-pointer"
                  >
                    <h2 className="font-serif text-2xl font-semibold text-[#F5F0E6] group-hover:text-[#E7CB8E] transition-colors leading-snug">
                      {localizedItem.reading.oracleTitle}
                    </h2>
                    <p className="text-sm text-[#D8CFBE]/85 line-clamp-2 mt-1">
                      “{item.question}”
                    </p>
                  </button>

                  <div className="text-xs text-[#AEA596] pt-1">
                    {cardNames.join(' · ')}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenReading(item)}
                    className="px-4 py-2 text-xs font-medium rounded-lg border border-[#D4AF6A]/35 text-[#F5F0E6] hover:bg-[#D4AF6A]/10 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t.history.viewAgain}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenOracleCard(item)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-[#D4AF6A]/14 text-[#E7CB8E] hover:bg-[#D4AF6A]/24 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{t.history.card916}</span>
                  </button>

                  {isConfirming ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => handleConfirmDelete(item.id)}
                        className="px-3 py-2 text-xs font-medium rounded-lg bg-[#B65D4C] text-[#F5F0E6] hover:bg-[#c86957] transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                      >
                        {isDeleting ? t.history.deleting : t.history.confirmDelete}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-2 text-xs text-[#AEA596] hover:text-[#F5F0E6] cursor-pointer whitespace-nowrap"
                      >
                        {t.history.cancel}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="p-2 rounded-lg text-[#AEA596] hover:text-[#E59889] hover:bg-[#B65D4C]/12 transition-colors cursor-pointer"
                      aria-label={t.history.deleteAria}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
