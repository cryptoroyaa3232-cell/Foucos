import React from 'react';
import { X } from 'lucide-react';
import { useFocusSync } from '../context/FocusSyncContext';

export const ToastHost: React.FC = () => {
  const { toasts, dismissToast } = useFocusSync();
  if (toasts.length === 0) return null;

  const toneClasses = {
    info: 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900',
    success: 'bg-emerald-600 text-white',
    warning: 'bg-amber-600 text-white',
    danger: 'bg-rose-600 text-white',
  };

  return (
    <div className="fixed top-4 inset-x-0 z-50 flex flex-col items-center gap-2 px-4 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={`pointer-events-auto flex items-center gap-2.5 px-4 py-2.5 rounded-full shadow-lg text-sm font-semibold max-w-md ${toneClasses[t.tone]}`}
        >
          <span>{t.text}</span>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            className="opacity-80 hover:opacity-100 active:scale-90 transition-transform"
            aria-label="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
