'use client';

import React from 'react';

type ToggleSwitchProps = {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
};

export default function ToggleSwitch({
  checked,
  onChange,
  label,
  disabled = false,
  className = '',
}: ToggleSwitchProps) {
  const base =
    'relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none';
  const onClasses = 'bg-[#0077b6]';
  const offClasses = 'bg-gray-300';
  const knob =
    'inline-block h-5 w-5 transform rounded-full bg-white transition-transform';
  const knobPos = checked ? 'translate-x-5' : 'translate-x-1';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      onKeyDown={(e) => {
        if (disabled) return;
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          onChange(!checked);
        }
      }}
      className={`${base} ${checked ? onClasses : offClasses} ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${className}`}
    >
      <span className={`${knob} ${knobPos}`} />
    </button>
  );
}