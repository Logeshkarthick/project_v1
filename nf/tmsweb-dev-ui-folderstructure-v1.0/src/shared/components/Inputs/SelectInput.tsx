"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";

interface SelectInputProps {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  enableSearch?: boolean;
  searchPlaceholder?: string;
  autoFocusSearch?: boolean;
  tabSelectsHighlighted?: boolean;
  emptyStateText?: string;
  className?: string;
}

const SelectInput = ({
  label,
  value,
  options,
  onChange,
  required = false,
  disabled = false,
  enableSearch = false,
  searchPlaceholder = "Search...",
  autoFocusSearch = true,
  tabSelectsHighlighted = true,
  emptyStateText = "No results",
  className = "",
}: SelectInputProps) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<Array<HTMLLIElement | null>>([]);

  useEffect(() => {
    if (!open) return;
    if (highlightedIndex < 0) return;

    const el = itemRefs.current[highlightedIndex];
    if (el) {
      el.scrollIntoView({ block: "nearest" }); 
    }
  }, [highlightedIndex, open]);

  useEffect(() => {
    if (!open) return;
    if (highlightedIndex >= 0) {
      const el = itemRefs.current[highlightedIndex];
      if (el) el.scrollIntoView({ block: "nearest" });
    }
  }, [open]);

  const filteredOptions = useMemo(() => {
    if (!enableSearch || !query.trim()) return options;
    const q = query.toLowerCase();
    return options.filter((opt) => opt.toLowerCase().includes(q));
  }, [options, enableSearch, query]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
        setQuery("");
        setHighlightedIndex(-1);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (open && enableSearch && autoFocusSearch) {
      requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
    }
  }, [open, enableSearch, autoFocusSearch]);

  useEffect(() => {
    if (filteredOptions.length === 0) {
      setHighlightedIndex(-1);
      return;
    }
    setHighlightedIndex((prev) => {
      if (prev < 0) return -1; 
      if (prev >= filteredOptions.length) return filteredOptions.length - 1;
      return prev;
    });
  }, [filteredOptions]);

  const listboxId = React.useId();
  const labelId = React.useId();

  const openMenu = () => {
    if (disabled) return;
    setOpen(true);
  };

  const closeMenu = () => {
    setOpen(false);
    setQuery("");
    setHighlightedIndex(-1);
  };

  const selectByIndex = (idx: number) => {
    if (idx >= 0 && idx < filteredOptions.length) {
      const selected = filteredOptions[idx];
      onChange(selected);
      closeMenu();
      buttonRef.current?.focus();
    }
  };

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    switch (e.key) {
      case "ArrowDown":
      case "Down":
        e.preventDefault();
        if (!open) {
          setOpen(true);
          setHighlightedIndex(0);
        } else {
          setHighlightedIndex((prev) =>
            Math.min((prev < 0 ? -1 : prev) + 1, filteredOptions.length - 1)
          );
        }
        break;
      case "ArrowUp":
      case "Up":
        e.preventDefault();
        if (!open) {
          setOpen(true);
          setHighlightedIndex(filteredOptions.length - 1);
        } else {
          setHighlightedIndex((prev) => Math.max((prev < 0 ? 1 : prev) - 1, 0));
        }
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (!open) {
          setOpen(true);
          const idx = filteredOptions.findIndex((opt) => opt === value);
          setHighlightedIndex(idx >= 0 ? idx : 0);
        } else if (highlightedIndex >= 0) {
          selectByIndex(highlightedIndex);
        }
        break;
      case "Escape":
        if (open) {
          e.preventDefault();
          closeMenu();
        }
        break;
    }
  };

  const handleListKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!open) return;

    switch (e.key) {
      case "ArrowDown":
      case "Down":
        e.preventDefault();
        setHighlightedIndex((prev) =>
          Math.min((prev < 0 ? -1 : prev) + 1, filteredOptions.length - 1)
        );
        break;
      case "ArrowUp":
      case "Up":
        e.preventDefault();
        setHighlightedIndex((prev) => Math.max((prev < 0 ? 1 : prev) - 1, 0));
        break;
      case "Home":
        e.preventDefault();
        setHighlightedIndex(filteredOptions.length > 0 ? 0 : -1);
        break;
      case "End":
        e.preventDefault();
        setHighlightedIndex(filteredOptions.length - 1);
        break;
      case "Enter":
        e.preventDefault();
        if (highlightedIndex >= 0) selectByIndex(highlightedIndex);
        break;
      case "Escape":
        e.preventDefault();
        closeMenu();
        break;
      case "Tab":
        if (tabSelectsHighlighted && highlightedIndex >= 0) {
          onChange(filteredOptions[highlightedIndex]);
          closeMenu();
        }
        break;
    }
  };

  return (
    <div ref={wrapperRef} className={className}>
      <label id={labelId} className="block text-sm text-black font-bold mb-1">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>

      <div
        className="relative w-full"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-owns={listboxId}
        aria-labelledby={labelId}
        onKeyDown={handleListKeyDown}
      >
        <button
          ref={buttonRef}
          type="button"
          disabled={disabled}
          onClick={() => (!disabled ? setOpen((o) => !o) : undefined)}
          onKeyDown={handleTriggerKeyDown}
          className="w-full border rounded px-3 py-2 text-sm hover:cursor-pointer bg-white text-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-500 flex justify-between items-center disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400"
          aria-controls={listboxId}
          aria-label={label}
        >
          <span className={value ? "text-black" : "text-gray-500"}>
            {value || "Select"}
          </span>
          <svg
            className={`w-4 h-4 text-black transform transition-transform ${open ? "rotate-180" : "rotate-0"
              }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {open && (
          <div className="absolute z-10 mt-1 w-full border rounded bg-white shadow-md">
            {enableSearch && (
              <div className="p-2 border-b">
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full border rounded px-2 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-500 text-black"
                  role="searchbox"
                  aria-label="Search options"
                />
              </div>
            )}

            <ul
              ref={menuRef}
              id={listboxId}
              role="listbox"
              aria-labelledby={labelId}
              className="max-h-48 overflow-y-auto scrollbar-hidden"
            >
              {filteredOptions.length === 0 ? (
                <li
                  className="px-3 py-2 text-sm text-gray-500 select-none"
                  aria-disabled="true"
                >
                  {emptyStateText}
                </li>
              ) : (
                filteredOptions.map((opt, idx) => {
                  const isActive = idx === highlightedIndex;
                  const isSelected = value === opt;
                  return (
                    <li
                      key={opt}
                      ref={el => { itemRefs.current[idx] = el; }}
                      role="option"
                      aria-selected={isSelected}
                      tabIndex={-1}
                      onMouseEnter={() => setHighlightedIndex(idx)}
                      onMouseLeave={() => setHighlightedIndex(-1)}
                      onClick={() => {
                        onChange(opt);
                        closeMenu();
                        buttonRef.current?.focus();
                      }}
                      className={`px-3 py-2 text-sm cursor-pointer ${isActive ? "bg-[#0077b6] text-white" : "text-black hover:bg-[#0077b6] hover:text-white"
                        } ${isSelected && !isActive ? "font-semibold" : ""}`}
                    >
                      {opt}
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default SelectInput;
