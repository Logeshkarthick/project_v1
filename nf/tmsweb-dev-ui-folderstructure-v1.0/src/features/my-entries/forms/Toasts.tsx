// Toasts.tsx  — Enhanced UI
// ============================================================
'use client';

import { useEffect } from 'react';

export type Toast = {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  ttl?: number;
};

export default function Toasts({
  items,
  onClose,
}: {
  items: Toast[];
  onClose: (id: string) => void;
}) {
  useEffect(() => {
    const timers = items.map((t) => setTimeout(() => onClose(t.id), t.ttl ?? 3000));
    return () => { timers.forEach(clearTimeout); };
  }, [items, onClose]);

  if (items.length === 0) return null;

  const config = (t: Toast) => {
    switch (t.type) {
      case 'success': return { bg: '#16A34A', icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      )};
      case 'error': return { bg: '#DC2626', icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
          <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
        </svg>
      )};
      case 'warning': return { bg: '#D97706', icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
          <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
      )};
      default: return { bg: '#374151', icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
          <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
      )};
    }
  };

  return (
    <div className="fixed top-5 inset-x-0 z-[100] flex flex-col items-center gap-2 pointer-events-none">
      {items.map((t) => {
        const { bg, icon } = config(t);
        return (
          <div
            key={t.id}
            className="pointer-events-auto flex items-center gap-2.5 text-white text-sm font-medium px-5 py-2.5 rounded-full shadow-xl animate-in slide-in-from-top-2 duration-300"
            style={{ backgroundColor: bg }}
          >
            {icon}
            <span>{t.message}</span>
            {t.actionLabel && (
              <button
                onClick={() => { t.onAction?.(); onClose(t.id); }}
                className="text-xs font-bold underline underline-offset-2 ml-1 hover:opacity-80 transition-opacity"
              >
                {t.actionLabel}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
