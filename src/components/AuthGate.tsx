import React from 'react';
import { LanguageToggle, useLanguage } from '../i18n/LanguageContext';

const VELVET_ALTAR_BG = '/src/assets/images/tarot_velvet_altar_1798472598039.jpg';
const CARD_BACK_IMAGE = '/src/assets/images/tarot_card_back_1798472597587.jpg';

interface AuthGateProps {
  onSignIn: () => void;
  isSigningIn: boolean;
  error: string | null;
}

export const AuthGate: React.FC<AuthGateProps> = ({ onSignIn, isSigningIn, error }) => {
  const { t } = useLanguage();

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#0B0A0E] text-[#F5F0E6] flex items-center justify-center">
      {/* Subtle top-right language switcher */}
      <div className="absolute top-6 right-6 z-20">
        <LanguageToggle />
      </div>

      {/* Atmospheric velvet altar backdrop */}
      <div className="absolute inset-0">
        <img
          src={VELVET_ALTAR_BG}
          alt={t.auth.altAltar}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A0E] via-[#0B0A0E]/70 to-[#0B0A0E]/80" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(212,175,106,0.08),transparent_60%)]" />
      </div>

      {/* Main 2-column balanced sanctuary */}
      <main className="relative z-10 w-full max-w-5xl mx-auto px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left: Editorial Copy & Google Sign-In */}
        <div className="lg:col-span-7 space-y-6 animate-fade-up">
          <div className="text-xs text-[#D4AF6A] tracking-[0.2em]">
            {t.auth.kicker}
          </div>

          <h1 className="font-serif text-5xl sm:text-6xl lg:text-[64px] font-semibold leading-[1.06] text-[#F5F0E6]">
            {t.auth.title}
          </h1>

          <p className="text-[15px] sm:text-base text-[#D8CFBE]/90 leading-relaxed max-w-xl">
            {t.auth.description}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#AEA596] pt-1">
            <span>{t.auth.highlights[0]}</span>
            <span aria-hidden="true">·</span>
            <span>{t.auth.highlights[1]}</span>
            <span aria-hidden="true">·</span>
            <span>{t.auth.highlights[2]}</span>
          </div>

          <div className="pt-4 space-y-4">
            <button
              type="button"
              onClick={onSignIn}
              disabled={isSigningIn}
              className="inline-flex items-center justify-center gap-3 px-7 py-3.5 rounded-lg bg-[#D4AF6A] text-[#0B0A0E] font-semibold text-sm hover:bg-[#E7CB8E] active:scale-[0.99] transition-all duration-200 disabled:opacity-60 disabled:cursor-wait cursor-pointer shadow-[0_10px_28px_rgba(212,175,106,0.18)] whitespace-nowrap"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                <path
                  fill="#0B0A0E"
                  d="M21.8 12.23c0-.7-.06-1.39-.18-2.05H12v3.88h5.5a4.71 4.71 0 0 1-2.04 3.09v2.56h3.3c1.93-1.78 3.04-4.4 3.04-7.48Z"
                />
                <path
                  fill="#0B0A0E"
                  fillOpacity="0.82"
                  d="M12 22c2.75 0 5.06-.91 6.75-2.46l-3.3-2.56c-.91.61-2.08.97-3.45.97-2.65 0-4.9-1.79-5.7-4.2H2.89v2.64A10 10 0 0 0 12 22Z"
                />
                <path
                  fill="#0B0A0E"
                  fillOpacity="0.65"
                  d="M6.3 13.75a5.98 5.98 0 0 1 0-3.5V7.61H2.89a10 10 0 0 0 0 8.78l3.41-2.64Z"
                />
                <path
                  fill="#0B0A0E"
                  fillOpacity="0.9"
                  d="M12 6.05c1.5 0 2.84.52 3.9 1.52l2.92-2.92C17.05 2.99 14.74 2 12 2a10 10 0 0 0-9.11 5.61l3.41 2.64c.8-2.41 3.05-4.2 5.7-4.2Z"
                />
              </svg>
              <span>{isSigningIn ? t.auth.signingIn : t.auth.signIn}</span>
            </button>

            <p className="text-xs text-[#AEA596]">
              {t.auth.privacyNote}
            </p>

            {error && (
              <div
                role="alert"
                className="max-w-lg border border-[#B65D4C]/60 bg-[#B65D4C]/12 rounded-lg px-4 py-3 text-sm text-[#F0C8BE]"
              >
                {error}
              </div>
            )}
          </div>
        </div>

        {/* Right: Single poised antique-gold card showcase */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <div className="relative w-64 sm:w-72 aspect-[2/3] rounded-xl overflow-hidden border border-[#D4AF6A]/45 bg-[#121017] shadow-[0_32px_70px_rgba(0,0,0,0.75)] transition-transform duration-500 hover:-translate-y-1.5">
            <img
              src={CARD_BACK_IMAGE}
              alt={t.auth.altCardBack}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A0E]/35 via-transparent to-transparent pointer-events-none" />
          </div>
        </div>
      </main>
    </div>
  );
};
