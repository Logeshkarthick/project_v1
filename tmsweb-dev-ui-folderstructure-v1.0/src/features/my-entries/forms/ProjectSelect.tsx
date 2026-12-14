'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Project } from '@/features/my-entries/services/MyEntriesService';

export default function ProjectSelect({
  value,
  options,
  onChange,
  disabled,
  className,
  placeholder = 'Select project',
}: {
  value: Project | null;
  options: Project[];
  onChange: (p: Project | null) => void;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [portalEl, setPortalEl] = useState<HTMLElement | null>(null);

  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = document.createElement('div');
    document.body.appendChild(el);
    setPortalEl(el);
    return () => el.remove();
  }, []);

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

  // For SYSTEM projects: show first real project
  const isSystemProject = value?.id === 'SYSTEM';
  const displayProject: Project | null = isSystemProject
    ? options.find(p => p.id !== 'SYSTEM') ?? null
    : value;

  const handleOpen = () => {
    if (disabled) return;
    setOpen(true);
    setQ('');
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleSelect = (p: Project) => {
    onChange(p);
    setOpen(false);
    setQ('');
  };

  const filtered = q
    ? options.filter(p => p.name.toLowerCase().includes(q.toLowerCase()))
    : options;

  const rect = boxRef.current?.getBoundingClientRect();

  return (
    <div ref={boxRef} className={`relative flex-shrink-0 ${className ?? ''}`}>
      {/* Closed state */}
      {!open ? (
        <button
          type="button"
          disabled={disabled}
          onClick={handleOpen}
          className={`h-9 w-28 flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-lg border text-xs font-semibold transition-colors
            ${disabled
              ? 'bg-gray-50 text-gray-400 cursor-not-allowed border-gray-100'
              : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300'
            }`}
        >
          {displayProject ? (
            <span className="truncate">{displayProject.name}</span>
          ) : (
            <span className="text-gray-400 truncate">{placeholder}</span>
          )}
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="flex-shrink-0">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
      ) : (
        /* Open state */
        <div className="h-9 w-28 flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-blue-400 bg-white">
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={placeholder}
            className="flex-1 text-xs outline-none text-gray-700 placeholder-gray-400 bg-transparent min-w-0"
          />
          {q && (
            <button onClick={() => setQ('')} className="text-gray-400 hover:text-gray-600 flex-shrink-0">
              <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          )}
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2.5" className="rotate-180 flex-shrink-0">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      )}

      {/* PORTAL DROPDOWN */}
      {open && portalEl && rect &&
        createPortal(
          <div
            className="bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden"
            style={{ position: 'fixed', top: rect.bottom + 4, left: rect.left, zIndex: 999999 }}
          >
            <ul className="max-h-56 overflow-y-auto">
              {filtered.length === 0 && (
                <li className="px-4 py-4 text-xs text-gray-400 text-center">No projects found</li>
              )}
              {filtered.map((p) => {
                const isSelected = displayProject?.id === p.id;
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(p)}
                      className={`w-full text-left px-4 py-2.5 hover:bg-blue-50 transition-colors ${isSelected ? 'bg-blue-50' : ''}`}
                    >
                      <span className={`text-xs font-semibold ${isSelected ? 'text-blue-700' : 'text-gray-800'}`}>
                        {p.name}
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
