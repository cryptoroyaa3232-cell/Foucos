import React from 'react';
import { Globe, Moon, ShieldCheck, Smartphone, Sun, WifiOff } from 'lucide-react';
import { useFocusSync } from '../context/FocusSyncContext';
import { ThemeMode } from '../types/models';

export const AuthScreen: React.FC = () => {
  const { strings, isFa, isDark, toggleLanguage, updatePrefs, signInDemoCloud, continueOffline } =
    useFocusSync();
  const heroBg = isDark ? '/assets/img_glass_hero_dark.jpg' : '/assets/img_glass_hero_light.jpg';

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden">
      <img
        src={heroBg}
        alt=""
        aria-hidden="true"
        className="fixed inset-0 w-full h-full object-cover opacity-45 pointer-events-none select-none"
      />
      <div className="fixed inset-0 bg-gradient-to-b from-[var(--fs-bg)]/30 via-[var(--fs-bg)]/70 to-[var(--fs-bg)] pointer-events-none" />

      <div className="relative z-10 w-full max-w-md rounded-[32px] bg-[var(--fs-surface)]/88 backdrop-blur-2xl border border-white/60 dark:border-[var(--fs-border)] p-7 sm:p-8 shadow-2xl shadow-blue-900/10">
        <div className="flex items-center justify-between gap-2 mb-6">
          <div className="flex items-center gap-3">
            <img
              src="/assets/img_focussync_icon.jpg"
              alt="FocusSync"
              className="w-12 h-12 rounded-2xl object-cover border border-[var(--fs-border)] shadow-sm"
            />
            <div>
              <div className="text-xl font-bold text-[var(--fs-text-primary)]">{strings.appName}</div>
              <div className="text-xs text-[var(--fs-text-secondary)]">
                {isFa ? 'تعادل دیجیتال چنددستگاهی' : 'Multi-Device Wellbeing'}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => updatePrefs({ themeMode: isDark ? ThemeMode.LIGHT : ThemeMode.DARK })}
              aria-label={isFa ? 'تغییر پوسته' : 'Toggle theme'}
              className="w-9 h-9 rounded-full border border-[var(--fs-border)] bg-[var(--fs-bg)] flex items-center justify-center text-[var(--fs-text-primary)] hover:bg-[var(--fs-bg-alt)] active:scale-95 transition-all"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[var(--fs-border)] bg-[var(--fs-bg)] text-xs font-semibold text-[var(--fs-text-primary)] hover:bg-[var(--fs-bg-alt)] active:scale-95 transition-all whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{isFa ? 'EN' : 'فارسی'}</span>
            </button>
          </div>
        </div>

        <h1 className="text-2xl font-bold text-[var(--fs-text-primary)] leading-snug">
          {strings.tagline}
        </h1>
        <p className="mt-2.5 text-sm text-[var(--fs-text-secondary)] leading-relaxed">
          {strings.authSubtitle}
        </p>

        <div className="mt-6 space-y-2.5">
          <button
            type="button"
            onClick={() => signInDemoCloud()}
            className="w-full flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-full bg-gradient-to-r from-[#2563eb] to-[#0d9488] text-white text-sm font-semibold shadow-lg shadow-blue-600/25 hover:opacity-95 active:scale-[0.98] transition-all"
          >
            <Smartphone className="w-4 h-4" />
            <span>{strings.signInWithGoogle}</span>
          </button>

          <button
            type="button"
            onClick={continueOffline}
            className="w-full flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-full border border-[var(--fs-border)] bg-[var(--fs-bg)]/80 text-[var(--fs-text-primary)] text-sm font-semibold hover:bg-[var(--fs-bg-alt)] active:scale-[0.98] transition-all"
          >
            <WifiOff className="w-4 h-4" />
            <span>{strings.continueOffline}</span>
          </button>
        </div>

        <p className="mt-3 text-xs text-[var(--fs-text-secondary)] text-center leading-relaxed">
          {strings.offlineLocalHint}
        </p>

        <div className="mt-6 pt-5 border-t border-[var(--fs-divider)] flex items-start gap-2.5 text-xs text-[var(--fs-text-secondary)] leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-[var(--fs-online)] shrink-0 mt-0.5" />
          <span>{strings.privacyPromise}</span>
        </div>
      </div>
    </div>
  );
};
