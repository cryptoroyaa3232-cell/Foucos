import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppTab } from '../types/models';

export const MAIN_TABS: readonly AppTab[] = ['dashboard', 'limits', 'focus', 'analytics'] as const;

function hasHorizontalScrollAncestor(el: HTMLElement | null, stopAt: HTMLElement | null): boolean {
  let cur = el;
  while (cur && cur !== stopAt) {
    const tag = cur.tagName;
    if (
      tag === 'INPUT' ||
      tag === 'TEXTAREA' ||
      tag === 'SELECT' ||
      cur.getAttribute('role') === 'slider' ||
      cur.hasAttribute('data-no-swipe')
    ) {
      return true;
    }
    const style = window.getComputedStyle(cur);
    const ox = style.overflowX;
    if ((ox === 'auto' || ox === 'scroll') && cur.scrollWidth > cur.clientWidth + 2) {
      return true;
    }
    cur = cur.parentElement;
  }
  return false;
}

interface SwipeTabViewProps {
  activeTab: AppTab;
  enabled: boolean;
  isFa: boolean;
  onChangeTab: (tab: AppTab) => void;
  onSwipeProgress?: (progress: number | null) => void;
  children: React.ReactNode;
}

export const SwipeTabView: React.FC<SwipeTabViewProps> = ({
  activeTab,
  enabled,
  isFa,
  onChangeTab,
  onSwipeProgress,
  children,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const startRef = useRef<{
    x: number;
    y: number;
    t: number;
    axis: 'x' | 'y' | null;
    blocked: boolean;
  } | null>(null);

  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [enterKey, setEnterKey] = useState(activeTab);
  const [enterDir, setEnterDir] = useState<number>(0);
  const prevTabRef = useRef<AppTab>(activeTab);

  // Subtle slide-in whenever activeTab changes
  useEffect(() => {
    const prevIdx = MAIN_TABS.indexOf(prevTabRef.current);
    const nextIdx = MAIN_TABS.indexOf(activeTab);
    if (prevIdx !== nextIdx) {
      const logicalDir = nextIdx > prevIdx ? 1 : -1;
      setEnterDir(isFa ? -logicalDir : logicalDir);
      setEnterKey(activeTab);
      prevTabRef.current = activeTab;
    }
  }, [activeTab, isFa]);

  const activeIdx = Math.max(0, MAIN_TABS.indexOf(activeTab));

  const resetGesture = useCallback(() => {
    startRef.current = null;
    setIsDragging(false);
    setDragX(0);
    onSwipeProgress?.(null);
  }, [onSwipeProgress]);

  const handleTouchStart = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      if (!enabled || e.touches.length !== 1) return;
      if (document.querySelector('[role="dialog"]')) return;
      const touch = e.touches[0];
      if (!touch) return;
      const target = e.target as HTMLElement | null;
      const blocked = hasHorizontalScrollAncestor(target, containerRef.current);
      startRef.current = {
        x: touch.clientX,
        y: touch.clientY,
        t: Date.now(),
        axis: null,
        blocked,
      };
    },
    [enabled],
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      const st = startRef.current;
      if (!st || st.blocked || !enabled || e.touches.length !== 1) return;
      const touch = e.touches[0];
      if (!touch) return;
      const dx = touch.clientX - st.x;
      const dy = touch.clientY - st.y;

      if (!st.axis) {
        if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) {
          st.axis = 'y';
          return;
        }
        if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.35) {
          st.axis = 'x';
          setIsDragging(true);
        } else {
          return;
        }
      }

      if (st.axis !== 'x') return;

      const width = Math.max(280, window.innerWidth);
      // RTL: tab 0 (Home) is on the right; dragging finger right (dx > 0) advances to next tab (left)
      const deltaLogical = isFa ? dx / width : -dx / width;
      const targetFloat = activeIdx + deltaLogical;

      const atStartEdge = targetFloat < 0;
      const atEndEdge = targetFloat > MAIN_TABS.length - 1;
      const dampedDx = atStartEdge || atEndEdge ? dx * 0.16 : dx * 0.42;

      setDragX(dampedDx);

      if (onSwipeProgress) {
        const clamped = Math.max(0, Math.min(MAIN_TABS.length - 1, targetFloat));
        onSwipeProgress(clamped);
      }
    },
    [enabled, isFa, activeIdx, onSwipeProgress],
  );

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      const st = startRef.current;
      if (!st || st.axis !== 'x' || st.blocked || !enabled) {
        resetGesture();
        return;
      }

      const touch = e.changedTouches[0];
      if (!touch) {
        resetGesture();
        return;
      }
      const dx = touch.clientX - st.x;
      const dt = Math.max(1, Date.now() - st.t);
      const velocity = Math.abs(dx) / dt;
      const shouldSwitch = Math.abs(dx) >= 56 || (velocity >= 0.4 && Math.abs(dx) >= 28);

      if (shouldSwitch) {
        // RTL: dx > 0 moves to next tab; dx < 0 moves to prev tab
        const step = isFa ? (dx > 0 ? 1 : -1) : dx < 0 ? 1 : -1;
        const nextIdx = Math.max(0, Math.min(MAIN_TABS.length - 1, activeIdx + step));
        if (nextIdx !== activeIdx) {
          try {
            navigator.vibrate?.(8);
          } catch {
            // Optional haptics
          }
          onChangeTab(MAIN_TABS[nextIdx]);
        }
      }

      resetGesture();
    },
    [enabled, isFa, activeIdx, onChangeTab, resetGesture],
  );

  const enterStyle =
    !isDragging && enterKey === activeTab && enterDir !== 0
      ? ({ '--fs-enter-from': `${enterDir * 18}px` } as React.CSSProperties)
      : undefined;

  return (
    <div
      ref={containerRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={resetGesture}
      className="w-full"
      style={{ overflowX: 'clip', touchAction: 'pan-y' }}
    >
      <div
        key={enabled ? enterKey : undefined}
        className={enabled && !isDragging && enterDir !== 0 ? 'fs-tab-enter' : ''}
        style={{
          ...enterStyle,
          transform: isDragging ? `translate3d(${dragX}px, 0, 0)` : undefined,
          opacity: isDragging ? Math.max(0.84, 1 - Math.abs(dragX) / 520) : undefined,
          transition: isDragging
            ? 'none'
            : 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease',
        }}
      >
        {children}
      </div>
    </div>
  );
};
