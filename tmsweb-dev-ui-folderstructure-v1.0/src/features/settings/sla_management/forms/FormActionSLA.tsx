'use client';

import React from 'react';

type Props = {
  onCancel?: () => void;
  onSave?: () => void;
  cancelLabel?: string;
  saveLabel?: string;
  /** Disable Save (e.g., while submitting) */
  disabled?: boolean;
  /** Show a subtle loader dot animation inside Save */
  loading?: boolean;
  /** Extra classes for the container (e.g., to change alignment) */
  className?: string;
  /** 'left' | 'right' | 'center' (default 'left') */
  align?: 'left' | 'right' | 'center';
};

/**
 * Figma-aligned action bar:
 * - Cancel: soft gray pill with blue text and border
 * - Save: blue → indigo gradient pill with soft shadow
 * - Compact height, text-sm, left alignment by default
 */
export default function FormActions({
  onCancel,
  onSave,
  cancelLabel = 'Cancel',
  saveLabel = 'Save',
  disabled = false,
  loading = false,
  className = '',
  align = 'left',
}: Props) {
  const justify =
    align === 'right' ? 'justify-end' : align === 'center' ? 'justify-center' : 'justify-start';

  return (
    <div
      className={`flex ${justify} items-center gap-3 ${className}`}
      role="toolbar"
      aria-label="Form actions"
    >
      {/* Cancel */}
      <button
        type="button"
        onClick={onCancel}
        className="
          inline-flex items-center justify-center
          rounded-full
          border border-[#D9E1F1]
          bg-[#F3F6FC]
          text-[#0B68D1]
          hover:bg-[#EAF1FD]
          active:bg-[#E2ECFD]
          px-5 py-2
          text-sm font-medium
          transition-colors
          focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7CB6FF]
        "
      >
        {cancelLabel}
      </button>

      {/* Save */}
      <button
        type="button"
        onClick={onSave}
        disabled={disabled || loading}
        className={`
          inline-flex items-center justify-center
          rounded-full
          px-6 py-2
          text-sm font-semibold
          text-white
          transition
          focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7CB6FF]
          ${disabled || loading
            ? 'opacity-60 cursor-not-allowed bg-gradient-to-r from-[#6BA7F7] to-[#6E7CF2]'
            : 'bg-gradient-to-r from-[#5AA2F6] to-[#6D74F5] hover:from-[#4B95F3] hover:to-[#636BF3] active:from-[#3E89F1] active:to-[#5C64F1]'
          }
          shadow-[0_6px_16px_-8px_rgba(73,120,233,0.6)]
        `}
        aria-busy={loading ? 'true' : 'false'}
      >
        {/* optional loader dots to match lightweight loading feel */}
        {loading && (
          <span className="mr-2 inline-flex">
            <span className="w-1.5 h-1.5 rounded-full bg-white/90 animate-pulse mr-1" />
            <span className="w-1.5 h-1.5 rounded-full bg-white/70 animate-pulse mr-1 [animation-delay:120ms]" />
            <span className="w-1.5 h-1.5 rounded-full bg-white/60 animate-pulse [animation-delay:240ms]" />
          </span>
        )}
        {saveLabel}
      </button>
    </div>
  );
}
