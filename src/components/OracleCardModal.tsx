import { Download, Loader2, X } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { formatBirthDate } from '../data/tarotSpreads';
import { useLanguage } from '../i18n/LanguageContext';
import type { AppLocale, SavedReading } from '../types/tarot';
import { downloadCanvasAsPng, renderOracleCardToCanvas } from '../utils/oracleCanvas';
import { ORACLE_PALETTES, getOrAssignLockedOracleSignature } from '../utils/oracleStyles';
import {
  applyTranslatedReading,
  detectReadingLocale,
  fetchReadingTranslation,
  getCachedTranslation,
  saveCachedTranslation,
} from '../utils/readingTranslations';

interface OracleCardModalProps {
  readingRecord: SavedReading | null;
  initialBgUrl?: string | null;
  onBgGenerated?: (readingId: string, imageDataUrl: string) => void;
  onTranslationCached?: () => void;
  onClose: () => void;
}

export const OracleCardModal: React.FC<OracleCardModalProps> = ({
  readingRecord,
  initialBgUrl,
  onTranslationCached,
  onClose,
}) => {
  const { locale, t } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isRendering, setIsRendering] = useState(false);

  // Assign or load the permanent single locked edition signature for this reading
  const signature = useMemo(() => {
    if (!readingRecord) return null;
    return getOrAssignLockedOracleSignature({
      readingId: readingRecord.id,
      seekerName: readingRecord.seekerName,
      birthDate: readingRecord.birthDate,
      lifePath: readingRecord.lifePath,
      cards: readingRecord.cards,
    });
  }, [readingRecord]);

  const [translatedRecord, setTranslatedRecord] = useState<{
    readingId: string;
    locale: AppLocale;
    data: SavedReading;
  } | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translateError, setTranslateError] = useState<string | null>(null);
  const [translateRetryTick, setTranslateRetryTick] = useState(0);

  const sourceLocale: AppLocale = useMemo(() => {
    if (!readingRecord) return locale;
    return detectReadingLocale(readingRecord);
  }, [readingRecord, locale]);

  useEffect(() => {
    setTranslateError(null);
  }, [readingRecord?.id]);

  // Auto-translate the reading shown on the 9:16 card whenever locale changes
  useEffect(() => {
    if (!readingRecord) {
      setIsTranslating(false);
      setTranslateError(null);
      return;
    }

    if (sourceLocale === locale) {
      setTranslatedRecord(null);
      setIsTranslating(false);
      setTranslateError(null);
      return;
    }

    const cached = getCachedTranslation(readingRecord.id, locale);
    if (cached) {
      setTranslatedRecord({
        readingId: readingRecord.id,
        locale,
        data: applyTranslatedReading(readingRecord, cached),
      });
      setIsTranslating(false);
      setTranslateError(null);
      return;
    }

    const controller = new AbortController();
    let cancelled = false;
    setIsTranslating(true);
    setTranslateError(null);

    fetchReadingTranslation(readingRecord, locale, controller.signal, t.step3.translateErrFallback)
      .then((payload) => {
        if (cancelled) return;
        saveCachedTranslation(readingRecord.id, locale, payload, sourceLocale);
        setTranslatedRecord({
          readingId: readingRecord.id,
          locale,
          data: applyTranslatedReading(readingRecord, payload),
        });
        onTranslationCached?.();
      })
      .catch((err) => {
        if (cancelled || controller.signal.aborted) return;
        setTranslateError(err instanceof Error ? err.message : t.step3.translateErrFallback);
      })
      .finally(() => {
        if (!cancelled) setIsTranslating(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [readingRecord, sourceLocale, locale, translateRetryTick, onTranslationCached, t.step3.translateErrFallback]);

  const displayRecord = useMemo(() => {
    if (!readingRecord) return null;
    if (sourceLocale === locale) return readingRecord;
    if (
      translatedRecord &&
      translatedRecord.readingId === readingRecord.id &&
      translatedRecord.locale === locale
    ) {
      return translatedRecord.data;
    }
    return readingRecord;
  }, [readingRecord, sourceLocale, locale, translatedRecord]);

  const effectiveLocale: AppLocale = useMemo(() => {
    if (!readingRecord) return locale;
    if (sourceLocale === locale) return locale;
    if (
      translatedRecord &&
      translatedRecord.readingId === readingRecord.id &&
      translatedRecord.locale === locale
    ) {
      return locale;
    }
    return sourceLocale;
  }, [readingRecord, sourceLocale, locale, translatedRecord]);

  const redraw = useCallback(async () => {
    if (!canvasRef.current || !displayRecord || !signature) return;
    setIsRendering(true);
    try {
      await renderOracleCardToCanvas(canvasRef.current, {
        bgImageUrl: initialBgUrl || null,
        useProceduralBg: !initialBgUrl,
        frameStyle: signature.frameStyle,
        paletteId: signature.paletteId,
        signature,
        locale: effectiveLocale,
        seekerName: displayRecord.seekerName,
        birthDateDisplay: formatBirthDate(displayRecord.birthDate, effectiveLocale),
        zodiac: displayRecord.zodiac,
        spreadName: displayRecord.spreadName,
        question: displayRecord.question,
        cards: displayRecord.cards,
        reading: displayRecord.reading,
        createdAtMs: displayRecord.createdAtMs,
      });
    } finally {
      setIsRendering(false);
    }
  }, [displayRecord, signature, initialBgUrl, effectiveLocale]);

  useEffect(() => {
    if (displayRecord && signature) {
      void redraw();
    }
  }, [displayRecord, signature, redraw]);

  if (!readingRecord || !displayRecord || !signature) return null;

  const paletteSpec = ORACLE_PALETTES[signature.paletteId];

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const safeSlug = displayRecord.seekerName
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    downloadCanvasAsPng(
      canvasRef.current,
      `huyen-an-tarot-${safeSlug || 'oracle'}-${signature.code.toLowerCase()}.png`
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#070609]/85 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.oracle.dialogAria}
    >
      <div className="relative w-full max-w-4xl max-h-[92vh] grid grid-cols-1 lg:grid-cols-12 rounded-xl bg-[#131018] border border-[#D4AF6A]/30 shadow-[0_32px_90px_rgba(0,0,0,0.85)] overflow-hidden">
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-lg text-[#AEA596] hover:text-[#F5F0E6] hover:bg-[#1F1B26] transition-colors cursor-pointer"
          aria-label={t.oracle.closeAria}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left: 9:16 Live Canvas Preview */}
        <div className="lg:col-span-6 bg-[#0B0A0E] flex items-center justify-center p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-[#D4AF6A]/15">
          <div className="relative w-full max-w-[330px] aspect-[9/16] rounded-lg overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.8)] border border-[#D4AF6A]/25">
            <canvas
              ref={canvasRef}
              className="w-full h-full object-contain block"
              aria-label={t.oracle.canvasAria}
            />
            {(isRendering || isTranslating) && (
              <div className="absolute inset-0 bg-[#0B0A0E]/65 backdrop-blur-[2px] flex flex-col items-center justify-center gap-3 px-6 text-center">
                <Loader2 className="w-7 h-7 text-[#D4AF6A] animate-spin" />
                <div className="text-sm text-[#F5F0E6]">
                  {isTranslating ? t.oracle.translatingCard : t.oracle.renderingText}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Minimal Museum Presentation & Single Download Action */}
        <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto gap-6">
          <div className="space-y-6 pr-6">
            <div>
              <div className="text-xs text-[#D4AF6A] tracking-wide flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>{t.oracle.kicker}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums text-[#AEA596]">№ {signature.code}</span>
              </div>
              <h2
                className={`font-serif text-3xl sm:text-4xl font-semibold text-[#F5F0E6] mt-1.5 leading-tight transition-opacity duration-200 ${
                  isTranslating ? 'opacity-60' : 'opacity-100'
                }`}
              >
                {displayRecord.reading.oracleTitle}
              </h2>
              <div className="mt-2.5 flex items-center gap-2 text-xs text-[#D8CFBE]/90">
                <span
                  className="w-3 h-3 rounded-full border shrink-0"
                  style={{
                    backgroundColor: paletteSpec.bgBase,
                    borderColor: paletteSpec.isLight ? paletteSpec.gold : paletteSpec.accent,
                  }}
                  aria-hidden="true"
                />
                <span>
                  {t.oracle.editionLabel(
                    t.oracle.palettes[signature.paletteId],
                    t.oracle.frames[signature.frameStyle],
                    t.oracle.artStyles[signature.artStyleId]
                  )}
                </span>
              </div>
            </div>

            {/* Card Copy Preview */}
            <div
              className={`pt-5 border-t border-[#D4AF6A]/15 space-y-3 transition-opacity duration-200 ${
                isTranslating ? 'opacity-60' : 'opacity-100'
              }`}
            >
              <div className="text-xs text-[#AEA596]">{t.oracle.messagePreviewLabel}</div>
              <p className="text-sm text-[#F5F0E6] leading-relaxed">
                {displayRecord.reading.oracleMessage}
              </p>
              <p className="font-serif italic text-lg text-[#E7CB8E]">
                “{displayRecord.reading.oracleMantra}”
              </p>
            </div>

            <p className="text-xs text-[#AEA596] leading-relaxed border-t border-[#D4AF6A]/12 pt-4">
              {t.oracle.lockedNote}
            </p>

            {translateError && (
              <div
                role="alert"
                className="border border-[#B65D4C]/60 bg-[#B65D4C]/12 rounded-lg px-4 py-3 text-sm text-[#F0C8BE] flex flex-wrap items-center justify-between gap-3"
              >
                <span>{translateError}</span>
                <button
                  type="button"
                  onClick={() => setTranslateRetryTick((n) => n + 1)}
                  className="text-xs font-medium text-[#F5F0E6] underline underline-offset-4 hover:text-[#E7CB8E] cursor-pointer whitespace-nowrap"
                >
                  {t.oracle.retryTranslate}
                </button>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-[#D4AF6A]/15">
            <button
              type="button"
              onClick={handleDownload}
              disabled={isRendering || isTranslating}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#D4AF6A] text-[#0B0A0E] text-sm font-semibold hover:bg-[#E7CB8E] transition-colors cursor-pointer disabled:opacity-55 whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>{t.oracle.downloadBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
