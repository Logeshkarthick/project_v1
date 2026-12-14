'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  taskService,
  type IssueOption,
} from '@/features/my-entries/services/MyEntriesService';

function buildIssueLabel(issue?: IssueOption | null): string {
  if (!issue) return '';

  const issueType = issue.templateName?.trim() || 'Task';
  const issueId = issue.id;
  const issueName = issue.taskName?.trim();

  if (issueName) {
    return `${issueType} #${issueId} – ${issueName}`;
  }

  return issue.display ?? '';
}

export default function IssueSelect({
  value,
  onChange,
  projectId,
  placeholder = 'Select',
  className,
}: {
  value?: IssueOption | null;
  onChange: (v: IssueOption | null) => void;
  projectId: string;
  placeholder?: string;
  className?: string;
}) {

  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<IssueOption[]>([]);
  const [portalEl, setPortalEl] = useState<HTMLElement | null>(null);

  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  /* ───────────────────────── Portal setup ───────────────────────── */

  useEffect(() => {
    const el = document.createElement('div');
    document.body.appendChild(el);
    setPortalEl(el);
    return () => el.remove();
  }, []);

  /* ───────────────────────── ✅ RE-HYDRATE VALUE AFTER REFRESH ───────────────────────── */

  useEffect(() => {
    if (!value?.id) return;
    if (value.taskName && value.templateName) return;
    if (!projectId) return;

    let cancelled = false;

    (async () => {
      try {
        const tasks = await taskService.searchTasks(projectId, '');
        const full = tasks.find((t) => t.id === value.id);

        if (full && !cancelled) {
          onChange(full);
        }
      } catch (e) {
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [value?.id, projectId]);

  /* ───────────────────────── Fetch dropdown results ───────────────────────── */

  useEffect(() => {
    const handle = setTimeout(async () => {
      if (!open || !projectId?.trim()) return;
      setLoading(true);
      try {
        const items = await taskService.searchTasks(projectId, q);
        setResults(items);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(handle);
  }, [q, open, projectId]);

  /* ───────────────────────── Close on outside click ───────────────────────── */

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      const target = e.target as Node;
      if (boxRef.current?.contains(target) || portalEl?.contains(target)) return;
      setOpen(false);
      setQ('');
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [portalEl]);

  const handleOpen = () => {
    setOpen(true);
    setQ('');
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleSelect = (opt: IssueOption) => {
    onChange(opt);
    setOpen(false);
    setQ('');
  };

  const rect = boxRef.current?.getBoundingClientRect();

  return (
    <div ref={boxRef} className={`relative flex-1 min-w-0 ${className ?? ''}`}>
      {/* Closed state */}
      {!open ? (
        <button
          type="button"
          onClick={handleOpen}
          className="w-full flex items-center justify-between gap-2 px-3 py-2
                     rounded-lg border border-gray-200 bg-white h-9
                     hover:border-gray-300 transition-colors"
        >
          {value ? (
            <span className="truncate text-gray-700 text-xs font-medium">
              {buildIssueLabel(value)}
            </span>
          ) : (
            <span className="text-gray-400 text-xs">{placeholder}</span>
          )}
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2.5">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
      ) : (
        <div className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-blue-400 bg-white h-9">
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={placeholder}
            className="flex-1 text-xs outline-none text-gray-700 placeholder-gray-400 bg-transparent"
          />
        </div>
      )}

      {/* Dropdown */}
      {open && portalEl && rect &&
        createPortal(
          <div
            className="bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden"
            style={{
              position: 'fixed',
              top: rect.bottom + 4,
              left: rect.left,
              width: Math.max(rect.width, 300),
              zIndex: 999999,
            }}
          >
            {loading && <div className="px-4 py-3 text-xs text-gray-400">Searching…</div>}
            <ul className="max-h-56 overflow-y-auto">
              {!loading && results.length === 0 && (
                <li className="px-4 py-4 text-xs text-gray-400 text-center">No tasks found</li>
              )}
              {results.map((r) => {
                const isSelected = value?.id === r.id;
                return (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(r)}
                      className={`w-full text-left px-4 py-2.5 hover:bg-gray-50 ${isSelected ? 'bg-blue-50' : ''}`}
                    >
                      <span className="text-xs">
                        <span className={isSelected ? 'text-blue-600 font-medium' : 'text-gray-900'}>
                          {r.templateName ?? 'Task'} #{r.id}
                        </span>
                        <span className="text-gray-500"> – {r.taskName}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>,
          portalEl
        )}
    </div>
  );
}