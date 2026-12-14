'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { logService, NOTE_CHAR_LIMIT } from '@/features/my-entries/services/MyEntriesService';
import { uuid as tsUuid } from '@/features/my-entries/services/TimesheetService';
import type { Toast } from '@/features/my-entries/forms/Toasts';
import SaveButton from '@/shared/components/Buttons/SaveButton';

const CARET_SIZE = 6;
const PANEL_WIDTH = 420;
const GAP = 8;

type Placement = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';

export default function NotesModal({
  open,
  onClose,
  entryId,
  defaultText,
  readOnly = false,
  onSaved,
  anchorRef,
  pushToast,
}: {
  open: boolean;
  onClose: () => void;
  entryId: string;
  defaultText: string;
  readOnly?: boolean;
  onSaved?: (text: string) => void;
  anchorRef?: React.RefObject<HTMLElement>;
  pushToast?: (t: Toast) => void;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [text, setText] = useState(defaultText ?? '');
  const [portal, setPortal] = useState<HTMLElement | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [popoverMode, setPopoverMode] = useState(false);

  useEffect(() => {
    if (!open) return;
    setText(defaultText ?? '');
    setErrorMsg(null);
  }, [open, defaultText]);

  useEffect(() => {
    if (!open || !anchorRef) { setPopoverMode(false); return; }
    const el = document.createElement('div');
    document.body.appendChild(el);
    setPortal(el);
    setPopoverMode(true);
    return () => el.remove();
  }, [open, anchorRef]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler, { capture: true });
    return () => window.removeEventListener('keydown', handler, { capture: true } as any);
  }, [open, onClose]);

  const finish = (val: string) => {
    onSaved?.(val);
    pushToast?.({ id: tsUuid(), type: 'success', message: 'Notes added' });
    onClose();
    anchorRef?.current?.focus?.();
  };

  const save = async () => {
    if (!open) return;
    const val = (text ?? '').slice(0, NOTE_CHAR_LIMIT);
    if (readOnly) return finish(val);
    if ((defaultText ?? '') === val) return finish(val);

    const looksTemporary = !entryId || entryId.includes('__');
    setSaving(true);
    setErrorMsg(null);
    try {
      if (looksTemporary) {
        return finish(val);
      } else {
        await logService.updateOne(entryId, { note: val });
        return finish(val);
      }
    } catch (err: any) {
      const msg = String(err?.message ?? '');
      const is404 = msg.includes(' 404]') || msg.includes('"status":404') || msg.toLowerCase().includes('not found');
      if (is404) return finish(val);
      setErrorMsg(err?.response?.data?.message ?? 'Network error — could not save notes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (!mounted || !open) return null;
  if (popoverMode && portal) {
    return (
      <PopoverCard
        open={open}
        onClose={onClose}
        text={text}
        setText={setText}
        readOnly={readOnly}
        save={save}
        anchorRef={anchorRef}
        portal={portal}
        saving={saving}
        errorMsg={errorMsg}
      />
    );
  }
  return (
    <ModalCard
      open={open}
      onClose={onClose}
      text={text}
      setText={setText}
      readOnly={readOnly}
      save={save}
      saving={saving}
      errorMsg={errorMsg}
    />
  );
}

/* ───── Modal (centered) ───── */

function ModalCard({ open, onClose, text, setText, readOnly, save, saving, errorMsg }: any) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px]" onClick={onClose} />
      <div
        className="relative bg-white w-[380px] max-w-[95vw] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Notes"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-4 pb-3">
          <h4 className="text-base font-semibold text-gray-900">Notes</h4>
          <button
            onClick={onClose}
            className="w-7 h-7 inline-flex items-center justify-center rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            aria-label="Close"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="px-5 pb-2">
          <textarea
            value={text}
            onChange={(e) => { const v = e.target.value; if (v.length <= NOTE_CHAR_LIMIT) setText(v); }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); if (!saving) void save(); }
            }}
            disabled={readOnly}
            placeholder="Type here"
            className="w-full resize-none rounded-xl border border-gray-200 px-3.5 py-3 text-sm text-gray-700 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all bg-white placeholder-gray-400"
            style={{ height: 160 }}
          />
          <div className="mt-1 text-[11px] text-gray-400">{text.length}/{NOTE_CHAR_LIMIT}</div>
        </div>

        {errorMsg && <div className="px-5 pt-1 text-[12px] text-red-600">{errorMsg}</div>}

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-5 pb-4 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          {!readOnly && (
            <button
              onClick={save}
              disabled={saving}
              className="px-6 py-2 rounded-full text-sm font-semibold text-white disabled:opacity-60 transition-opacity hover:opacity-90"
              style={{
                background: 'linear-gradient(135deg, #4A7BD4 0%, #2D5BB0 100%)',
                boxShadow: '0 2px 8px rgba(45, 91, 176, 0.3)',
              }}
            >
              Save
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ───── Popover ───── */

function PopoverCard({ open, onClose, text, setText, readOnly, save, anchorRef, portal, saving, errorMsg }: any) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [style, setStyle] = useState<React.CSSProperties>({});
  const [placement, setPlacement] = useState<Placement>('bottom-right');

  useEffect(() => {
    if (open) setTimeout(() => panelRef.current?.querySelector('textarea')?.focus(), 0);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      const t = e.target as Node;
      if (panelRef.current?.contains(t)) return;
      if (anchorRef.current?.contains(t)) return;
      onClose();
    };
    window.addEventListener('mousedown', handler);
    return () => window.removeEventListener('mousedown', handler);
  }, [open, anchorRef, onClose]);

  useLayoutEffect(() => {
    if (!open || !anchorRef.current) return;
    const compute = () => {
      const rect = anchorRef.current!.getBoundingClientRect();
      const vw = window.innerWidth, vh = window.innerHeight;
      const ph = panelRef.current?.getBoundingClientRect().height ?? 260;
      const candidates = [
        { p: 'bottom-right' as Placement, x: rect.left, y: rect.bottom + GAP },
        { p: 'bottom-left'  as Placement, x: rect.right - PANEL_WIDTH, y: rect.bottom + GAP },
        { p: 'top-right'    as Placement, x: rect.left, y: rect.top - ph - GAP },
        { p: 'top-left'     as Placement, x: rect.right - PANEL_WIDTH, y: rect.top - ph - GAP },
      ];
      let best = candidates.find(c => c.x >= 8 && c.y >= 8 && c.x + PANEL_WIDTH <= vw - 8 && c.y + ph <= vh - 8) ?? candidates[0];
      best = { ...best, x: Math.min(Math.max(8, best.x), vw - PANEL_WIDTH - 8), y: Math.min(Math.max(8, best.y), vh - ph - 8) };
      setPlacement(best.p);
      setStyle({ position: 'fixed', left: Math.round(best.x), top: Math.round(best.y), width: PANEL_WIDTH, zIndex: 90 });
    };
    compute();
    const t = requestAnimationFrame(compute);
    const re = () => compute();
    window.addEventListener('resize', re);
    window.addEventListener('scroll', re, true);
    return () => { cancelAnimationFrame(t); window.removeEventListener('resize', re); window.removeEventListener('scroll', re, true); };
  }, [open, anchorRef]);

  if (!portal || !open) return null;

  return createPortal(
    <div ref={panelRef} style={style} className="rounded-2xl bg-white border border-gray-200 shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-3 pb-2">
        <h4 className="text-sm font-semibold text-gray-800">Notes</h4>
        <button
          onClick={onClose}
          className="w-7 h-7 inline-flex items-center justify-center rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      <div className="px-5 pb-2">
        <textarea
          value={text}
          onChange={(e) => { const v = e.target.value; if (v.length <= NOTE_CHAR_LIMIT) setText(v); }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && ((e as any).metaKey || (e as any).ctrlKey)) { e.preventDefault(); if (!saving) void save(); }
          }}
          disabled={readOnly}
          placeholder="Type here"
          className="w-full resize-none rounded-xl border border-gray-200 px-3.5 py-3 text-sm text-gray-700 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all bg-white placeholder-gray-400"
          style={{ height: 140 }}
        />
        <div className="mt-1 text-[11px] text-gray-400">{text.length}/{NOTE_CHAR_LIMIT}</div>
        {errorMsg && <div className="mt-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{errorMsg}</div>}
      </div>

      <div className="flex items-center justify-end gap-3 px-5 pb-3 pt-1">
        <button onClick={onClose} className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-colors">
          Cancel
        </button>
        {!readOnly && (
          <button
            onClick={save}
            disabled={saving}
            className="px-5 py-1.5 rounded-full text-xs font-semibold text-white disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg, #4A7BD4 0%, #2D5BB0 100%)' }}
          >
            Save
          </button>
        )}
      </div>

      {/* Caret */}
      <Caret placement={placement} />
    </div>,
    portal
  );
}

function Caret({ placement }: { placement: Placement }) {
  const base = "absolute w-3 h-3 rotate-45 bg-white border-l border-t border-gray-200";
  const pos: Record<Placement, React.CSSProperties> = {
    'bottom-right': { top: -CARET_SIZE, left: 24 },
    'bottom-left':  { top: -CARET_SIZE, right: 24 },
    'top-right':    { bottom: -CARET_SIZE, left: 24 },
    'top-left':     { bottom: -CARET_SIZE, right: 24 },
  };
  return <div className={base} style={pos[placement]} />;
}
