import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowRight,
  Download,
  Loader2,
  Plus,
  RotateCcw,
} from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AuthGate } from './components/AuthGate';
import { CardDetailDrawer } from './components/CardDetailDrawer';
import { CardPickerModal } from './components/CardPickerModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FlipTarotCard } from './components/FlipTarotCard';
import { HistoryView } from './components/HistoryView';
import { LibraryView } from './components/LibraryView';
import { OracleCardModal } from './components/OracleCardModal';
import { TarotCardVisual } from './components/TarotCardVisual';
import { getCardContent, getTarotCardById } from './data/tarotDeck';
import {
  formatBirthDate,
  getLifePathNumber,
  getSpreadById,
  getSpreadLayouts,
  getZodiacSign,
} from './data/tarotSpreads';
import { LanguageToggle, useLanguage } from './i18n/LanguageContext';
import { auth, googleProvider } from './lib/firebase';
import {
  deleteTarotReading,
  listUserReadings,
  loadUserProfile,
  saveTarotReading,
  upsertUserProfile,
} from './services/firestoreService';
import {
  FIELD_LIMITS,
  MARITAL_STATUS_OPTIONS,
  type AppLocale,
  type AppView,
  type CardOrientation,
  type DrawnCardSelection,
  type ReadingStep,
  type SavedReading,
  type SeekerProfile,
  type TarotCard,
  type TarotReadingResult,
} from './types/tarot';
import { removeStoredOracleArtwork } from './utils/oracleArtStore';
import { removeLockedOracleSignature } from './utils/oracleStyles';
import {
  applyTranslatedReading,
  detectReadingLocale,
  fetchReadingTranslation,
  getCachedTranslation,
  markReadingOriginalLocale,
  removeCachedTranslation,
  saveCachedTranslation,
} from './utils/readingTranslations';

const VELVET_ALTAR_BG = '/src/assets/images/tarot_velvet_altar_1798472598039.jpg';

const EMPTY_SLOTS: [DrawnCardSelection | null, DrawnCardSelection | null, DrawnCardSelection | null] = [
  null,
  null,
  null,
];

function TarotAppContent() {
  const { locale, t } = useLanguage();

  // Auth state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Navigation
  const [activeView, setActiveView] = useState<AppView>('reading');
  const [step, setStep] = useState<ReadingStep>(1);

  // Reading setup state
  const [spreadId, setSpreadId] = useState<string>('past-present-future');
  const [profile, setProfile] = useState<SeekerProfile>({
    name: '',
    birthDate: '',
    job: '',
    maritalStatus: MARITAL_STATUS_OPTIONS[0],
    question: '',
  });
  const [slots, setSlots] = useState<
    [DrawnCardSelection | null, DrawnCardSelection | null, DrawnCardSelection | null]
  >(EMPTY_SLOTS);

  // Reveal & AI Reading state
  const [flipped, setFlipped] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [readingError, setReadingError] = useState<string | null>(null);
  const [activeReading, setActiveReading] = useState<SavedReading | null>(null);

  // Auto-translation state for active reading (cached in browser localStorage)
  const [translatedActive, setTranslatedActive] = useState<{
    readingId: string;
    locale: AppLocale;
    data: SavedReading;
  } | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationError, setTranslationError] = useState<string | null>(null);
  const [translationRetryTick, setTranslationRetryTick] = useState(0);
  const [translationCacheVersion, setTranslationCacheVersion] = useState(0);

  // History state (Firestore)
  const [history, setHistory] = useState<SavedReading[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);

  // Cached AI background images in current session (never stored as blobs in Firestore!)
  const [oracleBgCache, setOracleBgCache] = useState<Record<string, string>>({});

  // Modals & Drawers
  const [pickerSlot, setPickerSlot] = useState<0 | 1 | 2 | null>(null);
  const [drawerCard, setDrawerCard] = useState<{ card: TarotCard; orientation: CardOrientation } | null>(
    null
  );
  const [oracleModalReading, setOracleModalReading] = useState<SavedReading | null>(null);

  // Validation toast message
  const [formNotice, setFormNotice] = useState<string | null>(null);

  const flipTimersRef = useRef<number[]>([]);

  const clearFlipTimers = useCallback(() => {
    flipTimersRef.current.forEach((t) => window.clearTimeout(t));
    flipTimersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearFlipTimers();
  }, [clearFlipTimers]);

  const spreadLayouts = useMemo(() => getSpreadLayouts(locale), [locale]);
  const currentSpread = useMemo(() => getSpreadById(spreadId, locale), [spreadId, locale]);
  const zodiac = useMemo(() => getZodiacSign(profile.birthDate, locale), [profile.birthDate, locale]);
  const lifePath = useMemo(() => getLifePathNumber(profile.birthDate), [profile.birthDate]);

  const usedCardIds = useMemo(() => {
    const map: Record<number, string> = {};
    slots.forEach((s, idx) => {
      if (s?.cardId) map[idx] = s.cardId;
    });
    return map;
  }, [slots]);

  const bumpTranslationCacheVersion = useCallback(() => {
    setTranslationCacheVersion((v) => v + 1);
  }, []);

  // Automatically translate the active reading whenever user switches VI | EN or opens a reading in another language
  useEffect(() => {
    if (!activeReading) {
      setTranslatedActive(null);
      setIsTranslating(false);
      setTranslationError(null);
      return;
    }

    const sourceLocale = detectReadingLocale(activeReading);
    if (sourceLocale === locale) {
      setTranslatedActive(null);
      setIsTranslating(false);
      setTranslationError(null);
      return;
    }

    const cached = getCachedTranslation(activeReading.id, locale);
    if (cached) {
      setTranslatedActive({
        readingId: activeReading.id,
        locale,
        data: applyTranslatedReading(activeReading, cached),
      });
      setIsTranslating(false);
      setTranslationError(null);
      return;
    }

    const controller = new AbortController();
    let cancelled = false;
    setIsTranslating(true);
    setTranslationError(null);

    fetchReadingTranslation(activeReading, locale, controller.signal, t.step3.translateErrFallback)
      .then((payload) => {
        if (cancelled) return;
        saveCachedTranslation(activeReading.id, locale, payload, sourceLocale);
        setTranslatedActive({
          readingId: activeReading.id,
          locale,
          data: applyTranslatedReading(activeReading, payload),
        });
        bumpTranslationCacheVersion();
      })
      .catch((err) => {
        if (cancelled || controller.signal.aborted) return;
        setTranslationError(err instanceof Error ? err.message : t.step3.translateErrFallback);
      })
      .finally(() => {
        if (!cancelled) setIsTranslating(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [activeReading, locale, translationRetryTick, bumpTranslationCacheVersion, t.step3.translateErrFallback]);

  const displayReading = useMemo(() => {
    if (!activeReading) return null;
    if (
      translatedActive &&
      translatedActive.readingId === activeReading.id &&
      translatedActive.locale === locale
    ) {
      return translatedActive.data;
    }
    return activeReading;
  }, [activeReading, translatedActive, locale]);

  // Auth listener & initial profile/history load
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setHistory([]);
        return;
      }

      setHistoryLoading(true);
      setHistoryError(null);

      try {
        // Load saved defaults if available
        const [savedProfile, savedReadings] = await Promise.all([
          loadUserProfile(nextUser.uid),
          listUserReadings(nextUser.uid),
        ]);

        setProfile((prev) => ({
          ...prev,
          name: prev.name || savedProfile?.displayName || nextUser.displayName || '',
          birthDate: prev.birthDate || savedProfile?.defaultBirthDate || '',
          job: prev.job || savedProfile?.defaultJob || '',
          maritalStatus: prev.maritalStatus || savedProfile?.defaultMaritalStatus || MARITAL_STATUS_OPTIONS[0],
        }));

        if (!savedProfile && nextUser.email) {
          void upsertUserProfile({
            uid: nextUser.uid,
            displayName: nextUser.displayName || t.auth.defaultUserName,
            email: nextUser.email,
            photoURL: nextUser.photoURL || undefined,
          }).catch(() => {
            // Silently ignore initial sync error if offline
          });
        }

        setHistory(savedReadings);
      } catch (err) {
        console.error(err);
        setHistoryError(t.history.loadError);
      } finally {
        setHistoryLoading(false);
      }
    });

    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('popup-closed-by-user')) {
        setAuthError(t.auth.errClosed);
      } else if (msg.includes('unauthorized-domain')) {
        setAuthError(t.auth.errDomain);
      } else {
        setAuthError(t.auth.errGeneric);
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    clearFlipTimers();
    await signOut(auth);
    setActiveReading(null);
    setTranslatedActive(null);
    setTranslationError(null);
    setStep(1);
    setSlots(EMPTY_SLOTS);
    setFlipped([false, false, false]);
    setActiveView('reading');
  };

  const handleStartNewReading = () => {
    clearFlipTimers();
    setActiveView('reading');
    setStep(1);
    setSlots(EMPTY_SLOTS);
    setFlipped([false, false, false]);
    setActiveReading(null);
    setTranslatedActive(null);
    setTranslationError(null);
    setReadingError(null);
    setFormNotice(null);
    setProfile((prev) => ({ ...prev, question: '' }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const triggerStaggeredFlip = useCallback(() => {
    clearFlipTimers();
    setFlipped([false, false, false]);
    [0, 1, 2].forEach((idx) => {
      const timer = window.setTimeout(() => {
        setFlipped((prev) => {
          const next: [boolean, boolean, boolean] = [...prev];
          next[idx] = true;
          return next;
        });
      }, 280 + idx * 420);
      flipTimersRef.current.push(timer);
    });
  }, [clearFlipTimers]);

  const handleGoToStep2 = () => {
    if (!profile.question.trim()) {
      setFormNotice(t.step1.errMissingQuestion);
      return;
    }
    if (!profile.name.trim()) {
      setFormNotice(t.step1.errMissingName);
      return;
    }
    setFormNotice(null);
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Persist seeker defaults quietly for next visits
    if (user?.email) {
      void upsertUserProfile({
        uid: user.uid,
        displayName: profile.name.trim(),
        email: user.email,
        photoURL: user.photoURL || undefined,
        defaultBirthDate: profile.birthDate,
        defaultJob: profile.job,
        defaultMaritalStatus: profile.maritalStatus,
      }).catch(() => {
        // Non-blocking profile preference save
      });
    }
  };

  const handlePlaceCard = (slotIdx: 0 | 1 | 2, card: TarotCard, orientation: CardOrientation) => {
    setSlots((prev) => {
      const next: [DrawnCardSelection | null, DrawnCardSelection | null, DrawnCardSelection | null] = [
        ...prev,
      ];
      next[slotIdx] = {
        cardId: card.id,
        orientation,
        positionIndex: slotIdx,
        positionLabel: currentSpread.positions[slotIdx].label,
      };
      return next;
    });
    setFormNotice(null);
  };

  const handleToggleSlotOrientation = (slotIdx: 0 | 1 | 2) => {
    setSlots((prev) => {
      const current = prev[slotIdx];
      if (!current) return prev;
      const next: [DrawnCardSelection | null, DrawnCardSelection | null, DrawnCardSelection | null] = [
        ...prev,
      ];
      next[slotIdx] = {
        ...current,
        orientation: current.orientation === 'upright' ? 'reversed' : 'upright',
      };
      return next;
    });
  };

  const handleClearSlot = (slotIdx: 0 | 1 | 2) => {
    setSlots((prev) => {
      const next: [DrawnCardSelection | null, DrawnCardSelection | null, DrawnCardSelection | null] = [
        ...prev,
      ];
      next[slotIdx] = null;
      return next;
    });
  };

  const allThreePlaced = Boolean(slots[0] && slots[1] && slots[2]);

  const handleAnalyzeReading = async () => {
    if (!slots[0] || !slots[1] || !slots[2]) {
      setFormNotice(t.step2.errIncomplete);
      return;
    }

    const drawnList: DrawnCardSelection[] = [
      { ...slots[0], positionIndex: 0, positionLabel: currentSpread.positions[0].label },
      { ...slots[1], positionIndex: 1, positionLabel: currentSpread.positions[1].label },
      { ...slots[2], positionIndex: 2, positionLabel: currentSpread.positions[2].label },
    ];

    setFormNotice(null);
    setReadingError(null);
    setStep(3);
    setActiveReading(null);
    setIsAnalyzing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Start smooth 3D reveal choreography immediately as AI works
    triggerStaggeredFlip();

    try {
      const maritalDisplay = t.marital[profile.maritalStatus] || profile.maritalStatus;
      const payloadCards = drawnList.map((sel) => {
        const card = getTarotCardById(sel.cardId)!;
        const localized = getCardContent(card, locale);
        return {
          positionLabel: sel.positionLabel || (locale === 'en' ? `Card ${sel.positionIndex + 1}` : `Lá ${sel.positionIndex + 1}`),
          positionPrompt: currentSpread.positions[sel.positionIndex].prompt,
          nameVi: card.nameVi,
          nameEn: card.nameEn,
          roman: card.roman,
          suitLabel: card.suit,
          element: localized.element,
          orientation: sel.orientation,
          keywords: sel.orientation === 'reversed' ? localized.keywordsReversed : localized.keywordsUpright,
          symbolism: localized.symbolism,
        };
      });

      const res = await fetch('/api/tarot/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locale,
          spreadName: currentSpread.name,
          question: profile.question.trim(),
          seekerName: profile.name.trim(),
          birthDate: profile.birthDate,
          zodiac,
          lifePath,
          job: profile.job.trim(),
          maritalStatus: maritalDisplay,
          cards: payloadCards,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || t.step3.errReadFallback);
      }

      const aiResult = data as TarotReadingResult;

      // Save compact record to Firestore owned by current Google user
      if (user) {
        const saved = await saveTarotReading({
          ownerId: user.uid,
          spreadId: currentSpread.id,
          spreadName: currentSpread.name,
          question: profile.question.trim(),
          seekerName: profile.name.trim(),
          birthDate: profile.birthDate,
          zodiac,
          lifePath,
          job: profile.job.trim(),
          maritalStatus: profile.maritalStatus,
          cards: drawnList,
          reading: aiResult,
        });
        markReadingOriginalLocale(saved.id, locale);
        bumpTranslationCacheVersion();
        setActiveReading(saved);
        setHistory((prev) => [saved, ...prev]);
      }
    } catch (err) {
      setReadingError(err instanceof Error ? err.message : t.step3.errCallFallback);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleOpenSavedReading = (record: SavedReading) => {
    setSpreadId(record.spreadId);
    setProfile({
      name: record.seekerName,
      birthDate: record.birthDate,
      job: record.job,
      maritalStatus: record.maritalStatus,
      question: record.question,
    });
    if (record.cards.length === 3) {
      setSlots([record.cards[0], record.cards[1], record.cards[2]]);
    }
    setActiveReading(record);
    setTranslationError(null);
    setReadingError(null);
    setIsAnalyzing(false);
    setActiveView('reading');
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    triggerStaggeredFlip();
  };

  const handleDeleteReading = async (readingId: string) => {
    await deleteTarotReading(readingId);
    removeCachedTranslation(readingId);
    removeLockedOracleSignature(readingId);
    void removeStoredOracleArtwork(readingId);
    setOracleBgCache((prev) => {
      if (!(readingId in prev)) return prev;
      const next = { ...prev };
      delete next[readingId];
      return next;
    });
    bumpTranslationCacheVersion();
    setHistory((prev) => prev.filter((item) => item.id !== readingId));
    if (activeReading?.id === readingId) {
      setActiveReading(null);
      setTranslatedActive(null);
      setTranslationError(null);
    }
  };

  // Loading gate while Firebase Auth initializes
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#0B0A0E] text-[#F5F0E6] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-6 h-6 text-[#D4AF6A] animate-spin" />
        <span className="text-sm text-[#AEA596]">{t.loadingApp}</span>
      </div>
    );
  }

  // Mandatory Google Sign-In Gate
  if (!user) {
    return (
      <AuthGate
        onSignIn={handleGoogleSignIn}
        isSigningIn={isSigningIn}
        error={authError}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0A0E] text-[#F5F0E6]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 h-16 border-b border-[#D4AF6A]/15 bg-[#0B0A0E]/92 backdrop-blur-md">
        <div className="max-w-6xl mx-auto h-full px-6 flex items-center justify-between gap-6">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveView('reading')}
            className="font-serif text-2xl font-semibold tracking-tight text-[#F5F0E6] hover:text-[#E7CB8E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.brandWordmark}
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            <button
              type="button"
              onClick={() => setActiveView('reading')}
              className={`pb-0.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b ${
                activeView === 'reading'
                  ? 'text-[#E7CB8E] border-[#D4AF6A]'
                  : 'text-[#AEA596] border-transparent hover:text-[#F5F0E6]'
              }`}
            >
              {t.nav.reading}
            </button>
            <button
              type="button"
              onClick={() => setActiveView('library')}
              className={`pb-0.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b ${
                activeView === 'library'
                  ? 'text-[#E7CB8E] border-[#D4AF6A]'
                  : 'text-[#AEA596] border-transparent hover:text-[#F5F0E6]'
              }`}
            >
              {t.nav.library}
            </button>
            <button
              type="button"
              onClick={() => setActiveView('history')}
              className={`pb-0.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b ${
                activeView === 'history'
                  ? 'text-[#E7CB8E] border-[#D4AF6A]'
                  : 'text-[#AEA596] border-transparent hover:text-[#F5F0E6]'
              }`}
            >
              {t.nav.history}
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="pb-0.5 text-[#AEA596] hover:text-[#F5F0E6] border-b border-transparent transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.signOut}
            </button>
          </nav>

          {/* Zone 3: Compact VI | EN switch & 1 primary action */}
          <div className="flex items-center gap-4 shrink-0">
            <LanguageToggle />
            <button
              type="button"
              onClick={handleStartNewReading}
              className="px-4 py-2 rounded-lg bg-[#D4AF6A] text-[#0B0A0E] text-xs font-semibold hover:bg-[#E7CB8E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.newReading}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile inline navigation row (only on small screens) */}
      <nav className="md:hidden flex items-center justify-between gap-2 px-5 py-2.5 border-b border-[#D4AF6A]/12 bg-[#100E14] text-xs font-medium overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveView('reading')}
          className={`whitespace-nowrap shrink-0 px-2 py-1 ${activeView === 'reading' ? 'text-[#E7CB8E]' : 'text-[#AEA596]'}`}
        >
          {t.nav.reading}
        </button>
        <button
          type="button"
          onClick={() => setActiveView('library')}
          className={`whitespace-nowrap shrink-0 px-2 py-1 ${activeView === 'library' ? 'text-[#E7CB8E]' : 'text-[#AEA596]'}`}
        >
          {t.nav.libraryShort}
        </button>
        <button
          type="button"
          onClick={() => setActiveView('history')}
          className={`whitespace-nowrap shrink-0 px-2 py-1 ${activeView === 'history' ? 'text-[#E7CB8E]' : 'text-[#AEA596]'}`}
        >
          {t.nav.history}
        </button>
        <button
          type="button"
          onClick={handleSignOut}
          className="whitespace-nowrap shrink-0 px-2 py-1 text-[#AEA596]"
        >
          {t.nav.signOut}
        </button>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1">
        {activeView === 'library' ? (
          <LibraryView
            onSelectCard={(card, orientation) => setDrawerCard({ card, orientation })}
          />
        ) : activeView === 'history' ? (
          <HistoryView
            readings={history}
            cacheVersion={translationCacheVersion}
            isLoading={historyLoading}
            error={historyError}
            onOpenReading={handleOpenSavedReading}
            onOpenOracleCard={(item) => setOracleModalReading(item)}
            onDeleteReading={handleDeleteReading}
            onStartNew={handleStartNewReading}
          />
        ) : (
          /* READING FLOW */
          <div className="max-w-6xl mx-auto px-6 py-10 space-y-10">
            {/* Step Progress Rail */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D4AF6A]/15 pb-5">
              <div className="flex items-center gap-6 text-xs sm:text-sm overflow-x-auto">
                {(
                  [
                    [1, t.steps.step1],
                    [2, t.steps.step2],
                    [3, t.steps.step3],
                  ] as Array<[ReadingStep, string]>
                ).map(([s, label]) => {
                  const canJump =
                    s === 1 || (s === 2 && Boolean(profile.question.trim() && profile.name.trim())) || (s === 3 && Boolean(activeReading));
                  return (
                    <button
                      key={s}
                      type="button"
                      disabled={!canJump}
                      onClick={() => canJump && setStep(s)}
                      className={`pb-1 transition-colors whitespace-nowrap shrink-0 border-b ${
                        step === s
                          ? 'text-[#E7CB8E] border-[#D4AF6A] font-medium'
                          : canJump
                            ? 'text-[#AEA596] border-transparent hover:text-[#F5F0E6] cursor-pointer'
                            : 'text-[#6D665B] border-transparent cursor-default'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <div className="text-xs text-[#AEA596] truncate">
                {user.displayName || user.email}
              </div>
            </div>

            {/* STEP 1: Spread Layout & Seeker Profile */}
            {step === 1 && (
              <section className="space-y-10 animate-fade-up">
                <div className="space-y-2">
                  <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#F5F0E6]">
                    {t.step1.title}
                  </h1>
                  <p className="text-sm text-[#AEA596] max-w-2xl leading-relaxed">
                    {t.step1.subtitle}
                  </p>
                </div>

                {/* 4 Spread Layouts */}
                <div className="space-y-4">
                  <h2 className="font-serif text-2xl font-semibold text-[#F5F0E6]">
                    {t.step1.spreadHeading}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {spreadLayouts.map((layout) => {
                      const active = layout.id === spreadId;
                      return (
                        <button
                          key={layout.id}
                          type="button"
                          onClick={() => setSpreadId(layout.id)}
                          className={`text-left p-5 rounded-xl border transition-all duration-200 cursor-pointer ${
                            active
                              ? 'bg-[#191521] border-[#D4AF6A] shadow-[0_12px_30px_rgba(212,175,106,0.08)]'
                              : 'bg-[#121017] border-[#D4AF6A]/18 hover:border-[#D4AF6A]/45'
                          }`}
                        >
                          <div className="text-xs text-[#D4AF6A]">{layout.subtitle}</div>
                          <div className="font-serif text-2xl font-semibold text-[#F5F0E6] mt-1">
                            {layout.name}
                          </div>
                          <p className="text-sm text-[#AEA596] mt-2 leading-relaxed">
                            {layout.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Seeker Form */}
                <div className="pt-8 border-t border-[#D4AF6A]/15 space-y-6">
                  <h2 className="font-serif text-2xl font-semibold text-[#F5F0E6]">
                    {t.step1.profileHeading}
                  </h2>

                  <div className="space-y-2">
                    <label htmlFor="tarot-question" className="block text-sm font-medium text-[#D8CFBE]">
                      {t.step1.questionLabel} <span className="text-[#D4AF6A]">*</span>
                    </label>
                    <textarea
                      id="tarot-question"
                      rows={3}
                      maxLength={FIELD_LIMITS.QUESTION_MAX}
                      value={profile.question}
                      onChange={(e) => setProfile({ ...profile, question: e.target.value })}
                      placeholder={t.step1.questionPlaceholder}
                      className="w-full rounded-lg bg-[#17141D] border border-[#D4AF6A]/22 px-4 py-3 text-sm text-[#F5F0E6] placeholder:text-[#7E7669] focus:outline-none focus:border-[#D4AF6A]/75 leading-relaxed resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div className="space-y-2">
                      <label htmlFor="seeker-name" className="block text-sm font-medium text-[#D8CFBE]">
                        {t.step1.nameLabel} <span className="text-[#D4AF6A]">*</span>
                      </label>
                      <input
                        id="seeker-name"
                        type="text"
                        maxLength={FIELD_LIMITS.DISPLAY_NAME_MAX}
                        value={profile.name}
                        onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                        placeholder={t.step1.namePlaceholder}
                        className="w-full rounded-lg bg-[#17141D] border border-[#D4AF6A]/22 px-4 py-2.5 text-sm text-[#F5F0E6] placeholder:text-[#7E7669] focus:outline-none focus:border-[#D4AF6A]/75"
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="seeker-dob" className="block text-sm font-medium text-[#D8CFBE]">
                        {t.step1.dobLabel}
                      </label>
                      <input
                        id="seeker-dob"
                        type="date"
                        value={profile.birthDate}
                        onChange={(e) => setProfile({ ...profile, birthDate: e.target.value })}
                        className="w-full rounded-lg bg-[#17141D] border border-[#D4AF6A]/22 px-4 py-2.5 text-sm text-[#F5F0E6] focus:outline-none focus:border-[#D4AF6A]/75 [color-scheme:dark] tabular-nums"
                      />
                      {profile.birthDate && (
                        <div className="text-xs text-[#D4AF6A]">
                          {t.step1.zodiacPrefix}: {zodiac}
                          {lifePath > 0 ? ` · ${t.step1.lifePathPrefix} ${lifePath}` : ''}
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="seeker-job" className="block text-sm font-medium text-[#D8CFBE]">
                        {t.step1.jobLabel}
                      </label>
                      <input
                        id="seeker-job"
                        type="text"
                        maxLength={FIELD_LIMITS.JOB_MAX}
                        value={profile.job}
                        onChange={(e) => setProfile({ ...profile, job: e.target.value })}
                        placeholder={t.step1.jobPlaceholder}
                        className="w-full rounded-lg bg-[#17141D] border border-[#D4AF6A]/22 px-4 py-2.5 text-sm text-[#F5F0E6] placeholder:text-[#7E7669] focus:outline-none focus:border-[#D4AF6A]/75"
                      />
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <div className="text-sm font-medium text-[#D8CFBE]">{t.step1.maritalLabel}</div>
                    <div className="flex flex-wrap gap-2">
                      {MARITAL_STATUS_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setProfile({ ...profile, maritalStatus: opt })}
                          className={`px-4 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                            profile.maritalStatus === opt
                              ? 'bg-[#D4AF6A]/18 border-[#D4AF6A] text-[#E7CB8E]'
                              : 'bg-[#17141D] border-[#D4AF6A]/18 text-[#AEA596] hover:text-[#F5F0E6] hover:border-[#D4AF6A]/45'
                          }`}
                        >
                          {t.marital[opt] || opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {formNotice && (
                    <div
                      role="alert"
                      className="border border-[#B65D4C]/60 bg-[#B65D4C]/12 rounded-lg px-4 py-3 text-sm text-[#F0C8BE]"
                    >
                      {formNotice}
                    </div>
                  )}

                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={handleGoToStep2}
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-lg bg-[#D4AF6A] text-[#0B0A0E] text-sm font-semibold hover:bg-[#E7CB8E] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>{t.step1.continueBtn}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* STEP 2: Enter 3 Physical Drawn Cards */}
            {step === 2 && (
              <section className="space-y-8 animate-fade-up">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="space-y-2">
                    <div className="text-xs text-[#D4AF6A]">{currentSpread.name}</div>
                    <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#F5F0E6]">
                      {t.step2.title}
                    </h1>
                    <p className="text-sm text-[#AEA596] max-w-2xl leading-relaxed">
                      {t.step2.subtitle}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-1.5 text-sm text-[#AEA596] hover:text-[#F5F0E6] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>{t.step2.editProfile}</span>
                  </button>
                </div>

                {/* Quiet question recap */}
                <div className="text-sm text-[#D8CFBE]/90 border-t border-b border-[#D4AF6A]/14 py-3.5">
                  <span className="text-[#AEA596]">{t.step2.questionRecap(profile.name)}</span>
                  <span className="font-serif italic text-lg text-[#F5F0E6]">“{profile.question}”</span>
                </div>

                {/* Velvet Altar 3-Slot Placement Table */}
                <div className="relative rounded-2xl overflow-hidden border border-[#D4AF6A]/25 p-6 sm:p-10">
                  <img
                    src={VELVET_ALTAR_BG}
                    alt={t.step2.altAltar}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-50 pointer-events-none"
                  />
                  <div className="absolute inset-0 bg-[#0B0A0E]/60 pointer-events-none" />

                  <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
                    {([0, 1, 2] as const).map((idx) => {
                      const pos = currentSpread.positions[idx];
                      const sel = slots[idx];
                      const card = sel ? getTarotCardById(sel.cardId) : undefined;

                      return (
                        <div key={idx} className="flex flex-col items-center space-y-4">
                          <div className="text-center space-y-1">
                            <div className="text-xs text-[#D4AF6A] tracking-wide tabular-nums">
                              {t.step2.cardSlotKicker(idx + 1, pos.label)}
                            </div>
                            <p className="text-xs text-[#AEA596] max-w-[220px] leading-snug">
                              {pos.prompt}
                            </p>
                          </div>

                          {card && sel ? (
                            <div className="w-full max-w-[230px] space-y-3">
                              <button
                                type="button"
                                onClick={() => setPickerSlot(idx)}
                                className="block w-full transition-transform duration-200 hover:-translate-y-1 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A] rounded-lg"
                              >
                                <TarotCardVisual card={card} orientation={sel.orientation} />
                              </button>

                              <div className="flex items-center justify-between gap-2 text-xs">
                                <button
                                  type="button"
                                  onClick={() => handleToggleSlotOrientation(idx)}
                                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                                    sel.orientation === 'reversed'
                                      ? 'border-[#B65D4C]/70 text-[#F0C8BE] bg-[#B65D4C]/18'
                                      : 'border-[#D4AF6A]/40 text-[#E7CB8E] bg-[#17141D]'
                                  }`}
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                  <span>
                                    {sel.orientation === 'reversed'
                                      ? t.orientation.reversed
                                      : t.orientation.upright}
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setPickerSlot(idx)}
                                  className="text-[#D8CFBE] hover:text-[#E7CB8E] cursor-pointer whitespace-nowrap"
                                >
                                  {t.step2.changeCard}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleClearSlot(idx)}
                                  className="text-[#AEA596] hover:text-[#E59889] cursor-pointer whitespace-nowrap"
                                >
                                  {t.step2.removeCard}
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setPickerSlot(idx)}
                              className="w-full max-w-[230px] aspect-[2/3] rounded-xl border border-dashed border-[#D4AF6A]/45 bg-[#121017]/80 hover:bg-[#191521]/90 hover:border-[#E7CB8E] transition-all duration-200 flex flex-col items-center justify-center gap-3 px-5 text-center cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A]"
                            >
                              <div className="w-11 h-11 rounded-full border border-[#D4AF6A]/40 flex items-center justify-center text-[#D4AF6A] group-hover:scale-105 transition-transform">
                                <Plus className="w-5 h-5" />
                              </div>
                              <span className="text-sm font-medium text-[#F5F0E6]">
                                {t.step2.chooseSlot(idx + 1)}
                              </span>
                              <span className="text-xs text-[#AEA596]">{t.step2.fromDeckHint}</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {formNotice && (
                  <div
                    role="alert"
                    className="border border-[#B65D4C]/60 bg-[#B65D4C]/12 rounded-lg px-4 py-3 text-sm text-[#F0C8BE]"
                  >
                    {formNotice}
                  </div>
                )}

                <div className="flex items-center justify-between gap-4 pt-2">
                  <div className="text-xs text-[#AEA596] tabular-nums">
                    {t.step2.selectedCount([slots[0], slots[1], slots[2]].filter(Boolean).length)}
                  </div>
                  <button
                    type="button"
                    onClick={handleAnalyzeReading}
                    disabled={!allThreePlaced}
                    className="inline-flex items-center gap-2 px-8 py-3.5 rounded-lg bg-[#D4AF6A] text-[#0B0A0E] text-sm font-semibold hover:bg-[#E7CB8E] transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                  >
                    <span>{t.step2.analyzeBtn}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </section>
            )}

            {/* STEP 3: 3D Card Flip Reveal & Detailed AI Reading */}
            {step === 3 && (
              <section className="space-y-12 animate-fade-up">
                {/* Header row */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
                  <div className="space-y-2">
                    <div className="text-xs text-[#D4AF6A] tracking-wide">
                      {displayReading?.spreadName || currentSpread.name} · {profile.name}
                      {profile.birthDate ? ` · ${displayReading?.zodiac || zodiac}` : ''}
                    </div>
                    <h1
                      className={`font-serif text-4xl sm:text-5xl font-semibold text-[#F5F0E6] transition-opacity duration-200 ${
                        isTranslating ? 'opacity-65' : 'opacity-100'
                      }`}
                    >
                      {displayReading?.reading.oracleTitle || t.step3.defaultTitle}
                    </h1>
                    <p className="font-serif italic text-xl text-[#D8CFBE] max-w-3xl">
                      “{profile.question}”
                    </p>
                    {isTranslating && (
                      <div className="inline-flex items-center gap-2 pt-1 text-xs text-[#D4AF6A]">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>{t.step3.translatingNotice}</span>
                      </div>
                    )}
                    {translationError && !isTranslating && (
                      <div
                        role="alert"
                        className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#E59889]"
                      >
                        <span>{translationError}</span>
                        <button
                          type="button"
                          onClick={() => setTranslationRetryTick((n) => n + 1)}
                          className="text-[#F5F0E6] underline underline-offset-4 hover:text-[#E7CB8E] cursor-pointer whitespace-nowrap"
                        >
                          {t.step3.retryTranslate}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={triggerStaggeredFlip}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#D4AF6A]/35 text-xs font-medium text-[#D8CFBE] hover:bg-[#D4AF6A]/10 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{t.step3.flipAgain}</span>
                    </button>

                    {activeReading && (
                      <button
                        type="button"
                        onClick={() => setOracleModalReading(activeReading)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D4AF6A] text-[#0B0A0E] text-xs font-semibold hover:bg-[#E7CB8E] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-4 h-4" />
                        <span>{t.step3.createOracleBtn}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* 3D Flip Altar */}
                <div className="relative rounded-2xl overflow-hidden border border-[#D4AF6A]/22 px-6 py-10 sm:px-10">
                  <img
                    src={VELVET_ALTAR_BG}
                    alt={t.step3.altAltar}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-45 pointer-events-none"
                  />
                  <div className="absolute inset-0 bg-[#0B0A0E]/65 pointer-events-none" />

                  <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-4xl mx-auto">
                    {([0, 1, 2] as const).map((idx) => {
                      const sel = slots[idx];
                      const card = sel ? getTarotCardById(sel.cardId) : undefined;
                      if (!sel || !card) return null;
                      const posLabel = displayReading?.cards[idx]?.positionLabel || currentSpread.positions[idx].label;

                      return (
                        <div key={idx} className="flex flex-col items-center space-y-3">
                          <div
                            className={`text-xs text-[#D4AF6A] tracking-wide tabular-nums transition-opacity duration-200 ${
                              isTranslating ? 'opacity-65' : 'opacity-100'
                            }`}
                          >
                            0{idx + 1} · {posLabel}
                          </div>

                          <div className="w-full max-w-[230px]">
                            <FlipTarotCard
                              card={card}
                              orientation={sel.orientation}
                              isFlipped={flipped[idx]}
                              positionLabel={posLabel}
                              onClick={() => {
                                if (!flipped[idx]) {
                                  setFlipped((prev) => {
                                    const next: [boolean, boolean, boolean] = [...prev];
                                    next[idx] = true;
                                    return next;
                                  });
                                } else {
                                  setDrawerCard({ card, orientation: sel.orientation });
                                }
                              }}
                            />
                          </div>

                          <div className="text-center space-y-0.5">
                            <div className="text-xs text-[#AEA596]">
                              {card.nameEn} ·{' '}
                              <span
                                className={
                                  sel.orientation === 'reversed' ? 'text-[#D68976]' : 'text-[#D4AF6A]'
                                }
                              >
                                {sel.orientation === 'reversed'
                                  ? t.orientation.reversed
                                  : t.orientation.upright}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setDrawerCard({ card, orientation: sel.orientation })}
                              className="text-[11px] text-[#D8CFBE]/75 hover:text-[#E7CB8E] underline underline-offset-4 cursor-pointer"
                            >
                              {t.step3.seeOriginalMeaning}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Loading state */}
                {isAnalyzing && (
                  <div className="py-12 flex flex-col items-center justify-center gap-3 text-center">
                    <Loader2 className="w-7 h-7 text-[#D4AF6A] animate-spin" />
                    <div className="font-serif text-2xl text-[#F5F0E6]">
                      {t.step3.analyzingTitle}
                    </div>
                    <p className="text-sm text-[#AEA596] max-w-md">
                      {t.step3.analyzingDesc(
                        formatBirthDate(profile.birthDate, locale) || t.step3.yourBirthDate
                      )}
                    </p>
                  </div>
                )}

                {/* Error state (never masked with mock text!) */}
                {readingError && !isAnalyzing && (
                  <div
                    role="alert"
                    className="rounded-xl border border-[#B65D4C]/60 bg-[#B65D4C]/12 p-6 space-y-4 max-w-2xl mx-auto text-center"
                  >
                    <h2 className="font-serif text-2xl text-[#F5F0E6]">{t.step3.errorHeading}</h2>
                    <p className="text-sm text-[#F0C8BE] leading-relaxed">{readingError}</p>
                    <div className="flex items-center justify-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={handleAnalyzeReading}
                        className="px-5 py-2.5 rounded-lg bg-[#D4AF6A] text-[#0B0A0E] text-xs font-semibold hover:bg-[#E7CB8E] transition-colors cursor-pointer"
                      >
                        {t.step3.retry}
                      </button>
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="px-5 py-2.5 rounded-lg border border-[#D4AF6A]/35 text-xs text-[#D8CFBE] hover:bg-[#1F1B26] transition-colors cursor-pointer"
                      >
                        {t.step3.backToCards}
                      </button>
                    </div>
                  </div>
                )}

                {/* Detailed AI Interpretation */}
                {displayReading && !isAnalyzing && (
                  <div
                    className={`max-w-4xl mx-auto space-y-12 animate-fade-up transition-opacity duration-200 ${
                      isTranslating ? 'opacity-60' : 'opacity-100'
                    }`}
                  >
                    {/* Opening + Direct Answer */}
                    <div className="space-y-6 text-center px-2">
                      <p className="text-[15px] sm:text-base text-[#D8CFBE] leading-relaxed max-w-2xl mx-auto">
                        {displayReading.reading.opening}
                      </p>

                      <div className="border-t border-b border-[#D4AF6A]/25 py-7 space-y-3">
                        <div className="text-xs text-[#D4AF6A] tracking-[0.18em]">
                          {t.step3.coreAnswerLabel}
                        </div>
                        <p className="font-serif text-2xl sm:text-[28px] leading-snug text-[#F5F0E6] max-w-2xl mx-auto">
                          {displayReading.reading.directAnswer}
                        </p>
                      </div>
                    </div>

                    {/* Individual card deep dives */}
                    <div className="space-y-8">
                      <h2 className="font-serif text-3xl font-semibold text-[#F5F0E6]">
                        {t.step3.individualHeading}
                      </h2>

                      <div className="divide-y divide-[#D4AF6A]/15 border-t border-b border-[#D4AF6A]/15">
                        {displayReading.reading.cardReadings.map((cr, idx) => {
                          const sel = displayReading.cards[idx];
                          const card = sel ? getTarotCardById(sel.cardId) : undefined;
                          return (
                            <article key={idx} className="py-7 grid grid-cols-1 md:grid-cols-12 gap-6">
                              <div className="md:col-span-3 space-y-1">
                                <div className="text-xs text-[#D4AF6A] tabular-nums">
                                  0{idx + 1} · {cr.positionLabel}
                                </div>
                                <h3 className="font-serif text-2xl font-semibold text-[#F5F0E6]">
                                  {card?.nameEn || cr.cardName}
                                </h3>
                                <div
                                  className={`text-xs ${
                                    cr.orientation === 'reversed' ? 'text-[#D68976]' : 'text-[#AEA596]'
                                  }`}
                                >
                                  {cr.orientation === 'reversed'
                                    ? t.orientation.reversedLabel
                                    : t.orientation.uprightLabel}
                                </div>
                                {card && (
                                  <button
                                    type="button"
                                    onClick={() => setDrawerCard({ card, orientation: cr.orientation })}
                                    className="pt-2 block text-xs text-[#D8CFBE]/80 hover:text-[#E7CB8E] underline underline-offset-4 cursor-pointer"
                                  >
                                    {t.step3.lookupSymbolism}
                                  </button>
                                )}
                              </div>

                              <div className="md:col-span-9 space-y-3 text-[15px] leading-relaxed">
                                <p className="text-[#F5F0E6]/92">{cr.interpretation}</p>
                                <p className="text-sm text-[#AEA596]">{cr.connectionToSeeker}</p>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </div>

                    {/* Synthesis & Action Advice */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
                      <div className="md:col-span-7 space-y-3">
                        <h2 className="font-serif text-3xl font-semibold text-[#F5F0E6]">
                          {t.step3.synthesisHeading}
                        </h2>
                        <p className="text-[15px] text-[#D8CFBE] leading-relaxed">
                          {displayReading.reading.synthesis}
                        </p>
                      </div>

                      <div className="md:col-span-5 space-y-4">
                        <h2 className="font-serif text-3xl font-semibold text-[#F5F0E6]">
                          {t.step3.adviceHeading}
                        </h2>
                        <ol className="space-y-3.5 text-sm text-[#D8CFBE] leading-relaxed">
                          {displayReading.reading.advice.map((tip, i) => (
                            <li key={i} className="flex gap-3">
                              <span className="font-serif text-lg text-[#D4AF6A] tabular-nums shrink-0 leading-tight">
                                0{i + 1}.
                              </span>
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>

                    {/* Bottom Callout to create 9:16 Oracle Card */}
                    <div className="rounded-xl bg-[#14111B] border border-[#D4AF6A]/28 p-7 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                      <div className="space-y-1.5">
                        <div className="text-xs text-[#D4AF6A]">{t.step3.saveShareKicker}</div>
                        <h3 className="font-serif text-3xl font-semibold text-[#F5F0E6]">
                          {t.step3.oracleCtaTitle(displayReading.reading.oracleTitle)}
                        </h3>
                        <p className="font-serif italic text-lg text-[#AEA596]">
                          “{displayReading.reading.oracleMantra}”
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => activeReading && setOracleModalReading(activeReading)}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#D4AF6A] text-[#0B0A0E] text-sm font-semibold hover:bg-[#E7CB8E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Download className="w-4 h-4" />
                        <span>{t.step3.oracleCtaBtn}</span>
                      </button>
                    </div>
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </main>

      {/* Quiet minimal footer */}
      <footer className="border-t border-[#D4AF6A]/12 mt-16">
        <div className="max-w-6xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#AEA596]">
          <span>{t.footer.left}</span>
          <span>{t.footer.right}</span>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <CardPickerModal
        isOpen={pickerSlot !== null}
        positionIndex={pickerSlot ?? 0}
        positionLabel={currentSpread.positions[pickerSlot ?? 0].label}
        currentCardId={pickerSlot !== null ? slots[pickerSlot]?.cardId : undefined}
        currentOrientation={pickerSlot !== null ? slots[pickerSlot]?.orientation : 'upright'}
        usedCardIds={usedCardIds}
        onSelect={(card, orientation) => {
          if (pickerSlot !== null) {
            handlePlaceCard(pickerSlot, card, orientation);
          }
        }}
        onClose={() => setPickerSlot(null)}
      />

      <CardDetailDrawer
        card={drawerCard?.card ?? null}
        initialOrientation={drawerCard?.orientation ?? 'upright'}
        onClose={() => setDrawerCard(null)}
      />

      <OracleCardModal
        readingRecord={oracleModalReading}
        initialBgUrl={oracleModalReading ? oracleBgCache[oracleModalReading.id] || null : null}
        onBgGenerated={(readingId, imageDataUrl) => {
          setOracleBgCache((prev) => ({ ...prev, [readingId]: imageDataUrl }));
        }}
        onTranslationCached={bumpTranslationCacheVersion}
        onClose={() => setOracleModalReading(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <TarotAppContent />
    </ErrorBoundary>
  );
}
