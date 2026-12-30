import React from 'react';
import { TRANSLATIONS } from '../i18n/translations';
import type { AppLocale } from '../types/tarot';

interface State {
  hasError: boolean;
  message: string;
}

function getStoredLocale(): AppLocale {
  try {
    return window.localStorage.getItem('huyen-an-locale') === 'en' ? 'en' : 'vi';
  } catch {
    return 'vi';
  }
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    const t = TRANSLATIONS[getStoredLocale()].errorBoundary;
    return {
      hasError: true,
      message: error?.message || t.fallback,
    };
  }

  render() {
    if (this.state.hasError) {
      const t = TRANSLATIONS[getStoredLocale()].errorBoundary;
      return (
        <div className="min-h-screen bg-[#0B0A0E] text-[#F5F0E6] flex items-center justify-center px-6">
          <div className="max-w-md w-full rounded-xl bg-[#17141D] border border-[#D4AF6A]/30 p-8 text-center space-y-4">
            <h1 className="font-serif text-3xl font-semibold text-[#F5F0E6]">
              {t.title}
            </h1>
            <p className="text-sm text-[#AEA596] leading-relaxed break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-lg bg-[#D4AF6A] text-[#0B0A0E] text-sm font-semibold hover:bg-[#E7CB8E] transition-colors cursor-pointer"
            >
              {t.reload}
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
