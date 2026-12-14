"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface SelectInputProps {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
}

const MENU_MAX_H = 192;
const ITEM_H = 28;
const GAP = 4;
const SAFE_TOP = 8;

export default function SelectInputSLA({
  label,
  value,
  options,
  onChange,
  required = false,
  disabled = false,
  placeholder = "Select",
}: SelectInputProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({});
  const [activeIndex, setActiveIndex] = useState<number>(-1);

  useEffect(() => setMounted(true), []);

  const portalRoot =
    mounted ? (document.getElementById("portal-root") as HTMLElement) || document.body : null;

  // Close on outside click / Escape
  useEffect(() => {
    if (!open) return;

    const onDocMouseDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (wrapperRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      setOpen(false);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onDocMouseDown);
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("mousedown", onDocMouseDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Position the menu
  useEffect(() => {
    if (!open) return;

    const updatePosition = () => {
      const btn = buttonRef.current;
      if (!btn) return;

      const rect = btn.getBoundingClientRect();
      const viewportH = window.innerHeight;

      const estimatedHeight = Math.min(MENU_MAX_H, Math.max(1, options.length) * ITEM_H);

      const spaceBelow = viewportH - rect.bottom - GAP;
      const spaceAbove = rect.top - SAFE_TOP;

      const openUpwards =
        spaceBelow >= estimatedHeight
          ? false
          : spaceAbove >= estimatedHeight
          ? true
          : spaceAbove > spaceBelow;

      const top = openUpwards
        ? Math.max(SAFE_TOP, rect.top - Math.min(estimatedHeight, spaceAbove) - GAP)
        : rect.bottom + GAP;

      setMenuStyle({
        position: "fixed",
        top,
        left: rect.left,
        width: rect.width,
      });
    };

    updatePosition();
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);

    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open, options.length]);

  // Initialize keyboard index when opening
  useEffect(() => {
    if (!open) return;
    const idx = options.findIndex((o) => o === value);
    setActiveIndex(idx >= 0 ? idx : 0);
  }, [open, value, options.length]);

  const onButtonKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((p) => Math.min(options.length - 1, p + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((p) => Math.max(0, p - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const choice = options[activeIndex];
      if (choice) {
        onChange(choice);
        setOpen(false);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    }
  };

  const menu = open ? (
    <ul
      ref={menuRef}
      style={menuStyle}
      className="border rounded bg-white shadow-md max-h-48 overflow-y-auto scrollbar-hidden pointer-events-auto z-[99999]"
      role="listbox"
    >
      {options.map((opt, idx) => {
        const isActive = idx === activeIndex;
        return (
          <li
            key={opt}
            onMouseEnter={() => setActiveIndex(idx)}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              onChange(opt);
              setOpen(false);
            }}
            className={[
              "px-3 py-[6px] text-xs cursor-pointer select-none",
              "text-black",
              isActive ? "bg-[#0077b6] text-white" : "hover:bg-[#0077b6] hover:text-white",
            ].join(" ")}
          >
            {opt}
          </li>
        );
      })}
    </ul>
  ) : null;

  return (
    <div ref={wrapperRef}>
      {label ? (
        <label className="block text-sm font-bold mb-1">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      ) : null}

      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((o) => !o)}
        onKeyDown={onButtonKeyDown}
        className={[
          "w-full",
          "h-7 px-3",
          "border rounded text-xs",
          "bg-white text-gray-700",
          "focus:outline-none focus:ring-1 focus:ring-gray-500",
          "flex justify-between items-center",
          "disabled:bg-gray-100 disabled:text-gray-400",
        ].join(" ")}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="truncate">{value || placeholder}</span>
        <svg
          className={`w-3.5 h-3.5 text-black transition-transform ${open ? "rotate-180" : "rotate-0"}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && portalRoot && createPortal(menu, portalRoot)}
    </div>
  );
}