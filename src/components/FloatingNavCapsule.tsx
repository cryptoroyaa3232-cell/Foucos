import React, { useRef, useState } from 'react';
import {
  BarChart3,
  Clock,
  Home,
  Moon,
  Settings,
  Smartphone,
  Sun,
  Timer,
} from 'lucide-react';
import { AppRoute, AppTab, ThemeMode } from '../types/models';
import { useFocusSync } from '../context/FocusSyncContext';
import { MAIN_TABS } from './SwipeTabView';

interface FloatingNavCapsuleProps {
  swipeProgress?: number | null;
}

export const FloatingNavCapsule: React.FC<FloatingNavCapsuleProps> = ({ swipeProgress = null }) => {
  const { activeTab, setActiveTab, route, setRoute, strings, isFa, isDark, updatePrefs, toggleLanguage } =
    useFocusSync();

  const barRef = useRef<HTMLElement | null>(null);
  const [scrubProgress, setScrubProgress] = useState<number | null>(null);
  const [isScrubbing, setIsScrubbing] = useState(false);

  const tabs: Array<{ id: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'dashboard', label: strings.navDashboard, icon: Home },
    { id: 'limits', label: strings.navLimits, icon: Clock },
    { id: 'focus', label: strings.navFocus, icon: Timer },
    { id: 'analytics', label: strings.navAnalytics, icon: BarChart3 },
  ];

  const secondary: Array<{ id: AppRoute; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'devices', label: strings.navDevices, icon: Smartphone },
    { id: 'settings', label: strings.navSettings, icon: Settings },
  ];

  const isOnMainTab = route !== 'devices' && route !== 'settings';
  const activeIdx = Math.max(0, MAIN_TABS.indexOf(activeTab));
  const visualFloat =
    scrubProgress !== null
      ? scrubProgress
      : swipeProgress !== null && isOnMainTab
        ? swipeProgress
        : activeIdx;
  const highlightedIdx = Math.round(visualFloat);

  // Convert logical tab index (0=Home..3=Analytics) to physical visual slot from LEFT edge
  // LTR: slot = visualFloat; RTL: slot = (count - 1) - visualFloat
  const slotFromLeft = isFa ? tabs.length - 1 - visualFloat : visualFloat;
  const pillWidthPct = 100 / tabs.length;

  const getProgressFromClientX = (clientX: number): number => {
    const el = barRef.current;
    if (!el) return activeIdx;
    const rect = el.getBoundingClientRect();
    const innerPad = 6;
    const usableWidth = Math.max(1, rect.width - innerPad * 2);
    const relX = Math.max(0, Math.min(usableWidth, clientX - (rect.left + innerPad)));
    const ratioFromLeft = relX / usableWidth;
    const rawSlot = ratioFromLeft * (tabs.length - 1);
    return isFa ? tabs.length - 1 - rawSlot : rawSlot;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // Ignore pointer capture errors on browsers/WebViews that reject synthetic pointers
    }
    setIsScrubbing(true);
    setScrubProgress(getProgressFromClientX(e.clientX));
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!isScrubbing) return;
    const nextFloat = getProgressFromClientX(e.clientX);
    setScrubProgress(nextFloat);
    const snapped = Math.round(nextFloat);
    if (MAIN_TABS[snapped] && MAIN_TABS[snapped] !== activeTab) {
      try {
        navigator.vibrate?.(5);
      } catch {
        // Optional haptics
      }
      setActiveTab(MAIN_TABS[snapped]);
    }
  };

  const handlePointerEnd = () => {
    if (!isScrubbing) return;
    if (scrubProgress !== null) {
      const snapped = Math.max(0, Math.min(tabs.length - 1, Math.round(scrubProgress)));
      setActiveTab(MAIN_TABS[snapped]);
    }
    setIsScrubbing(false);
    setScrubProgress(null);
  };

  return (
    <>
      {/* Desktop / Tablet Sidebar Rail (>= md) */}
      <aside
        className="hidden md:flex fixed top-0 bottom-0 start-0 w-[240px] z-30 flex-col bg-[var(--fs-surface)]/92 backdrop-blur-xl border-e border-[var(--fs-border)] px-4 py-6"
        aria-label="Primary navigation"
      >
        <button
          type="button"
          onClick={() => setActiveTab('dashboard')}
          className="flex items-center gap-3 px-2 mb-8 text-start active:scale-[0.98] transition-transform"
        >
          <img
            src="/assets/img_focussync_icon.jpg"
            alt="FocusSync"
            className="w-10 h-10 rounded-xl object-cover border border-[var(--fs-border)] shadow-sm shrink-0"
          />
          <div className="min-w-0">
            <div className="text-base font-bold text-[var(--fs-text-primary)] leading-tight">
              {strings.appName}
            </div>
            <div className="text-[11px] text-[var(--fs-text-secondary)] truncate">
              {isFa ? 'تعادل دیجیتال هوشمند' : 'Digital Wellbeing'}
            </div>
          </div>
        </button>

        <nav className="flex flex-col gap-1.5 flex-1">
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-all active:scale-[0.98] whitespace-nowrap ${
                  active
                    ? 'bg-[var(--fs-primary)] text-white shadow-md shadow-[var(--fs-primary)]/25'
                    : 'text-[var(--fs-text-secondary)] hover:bg-[var(--fs-bg-alt)] hover:text-[var(--fs-text-primary)]'
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="my-4 h-px bg-[var(--fs-divider)]" />

          {secondary.map((item) => {
            const Icon = item.icon;
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setRoute(item.id)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-all active:scale-[0.98] whitespace-nowrap ${
                  active
                    ? 'bg-[var(--fs-primary)]/12 text-[var(--fs-primary)]'
                    : 'text-[var(--fs-text-secondary)] hover:bg-[var(--fs-bg-alt)] hover:text-[var(--fs-text-primary)]'
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-[var(--fs-divider)] flex items-center gap-2">
          <button
            type="button"
            onClick={() => updatePrefs({ themeMode: isDark ? ThemeMode.LIGHT : ThemeMode.DARK })}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-full bg-[var(--fs-bg-alt)] text-xs font-semibold text-[var(--fs-text-primary)] active:scale-95 transition-transform"
          >
            {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span>{isDark ? (isFa ? 'روشن' : 'Light') : isFa ? 'تیره' : 'Dark'}</span>
          </button>
          <button
            type="button"
            onClick={toggleLanguage}
            className="px-3.5 py-2 rounded-full bg-[var(--fs-bg-alt)] text-xs font-semibold text-[var(--fs-text-primary)] active:scale-95 transition-transform"
          >
            {isFa ? 'EN' : 'فارسی'}
          </button>
        </div>
      </aside>

      {/* Mobile Telegram-Style Liquid Glass Floating Capsule (< md) with Sliding Pill & Drag Scrub */}
      <div className="md:hidden fixed bottom-3 inset-x-0 z-40 flex justify-center px-3 pointer-events-none">
        <nav
          ref={barRef}
          dir={isFa ? 'rtl' : 'ltr'}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          className="glass-capsule tg-capsule pointer-events-auto relative grid grid-cols-4 items-center p-[5px] rounded-full max-w-[396px] w-full select-none"
          style={{ touchAction: 'none' }}
          aria-label="Bottom navigation"
        >
          {/* Sliding Active Liquid Glass Pill */}
          {isOnMainTab && (
            <div
              aria-hidden="true"
              className="tg-active-pill absolute top-[5px] bottom-[5px] rounded-full pointer-events-none"
              style={{
                left: `calc(5px + ${slotFromLeft * pillWidthPct}% - ${slotFromLeft * 2.5}px)`,
                width: `calc(${pillWidthPct}% - 2.5px)`,
                transition:
                  isScrubbing || swipeProgress !== null
                    ? 'none'
                    : 'left 300ms cubic-bezier(0.22, 1, 0.36, 1), transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
                transform: isScrubbing ? 'scale(1.04)' : 'scale(1)',
              }}
            />
          )}

          {tabs.map((item, idx) => {
            const Icon = item.icon;
            const active = isOnMainTab && highlightedIdx === idx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative z-10 flex flex-col items-center justify-center gap-0.5 py-2 px-1 rounded-full text-[11px] font-bold transition-colors duration-200 whitespace-nowrap ${
                  active
                    ? 'text-[#2563EB] dark:text-[#7BB0FF]'
                    : 'text-[var(--fs-text-secondary)] hover:text-[var(--fs-text-primary)]'
                }`}
              >
                <Icon
                  className={`w-[20px] h-[20px] transition-transform duration-200 ${
                    active ? 'scale-110 stroke-[2.25]' : 'stroke-[1.9]'
                  }`}
                />
                <span className="leading-tight">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </>
  );
};
