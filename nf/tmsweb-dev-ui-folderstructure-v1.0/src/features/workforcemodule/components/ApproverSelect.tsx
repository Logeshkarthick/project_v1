"use client";
// src/features/workforce/components/ApproverSelect.tsx
// Extracted from ModifyAssignWorkforcePage — smart dropdown with search, role filter, keyboard nav

import { useState, useEffect, useRef, useCallback, useLayoutEffect } from "react";

interface Employee {
  id: string;
  name: string;
  systemRoleName?: string;
}

interface ApproverSelectProps {
  value: string;
  employees: Employee[];
  onChange: (id: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

const DROPDOWN_MAX_HEIGHT = 320;
const DROPDOWN_MARGIN = 6;

function getInitials(name: string) {
  return name.split(" ").slice(0, 2).map((n) => n[0]).join("").toUpperCase();
}

function avatarColor(name: string): [string, string] {
  const palette: [string, string][] = [
    ["#EDE9FE", "#7C3AED"],
    ["#DBEAFE", "#2563EB"],
    ["#FEF3C7", "#D97706"],
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return palette[Math.abs(hash) % palette.length];
}

function Avatar({ name, size = 28 }: { name: string; size?: number }) {
  const [bg, fg] = avatarColor(name);
  return (
    <span style={{
      width: size, height: size, minWidth: size,
      background: bg, color: fg,
      fontSize: size * 0.38, borderRadius: "50%",
      display: "inline-flex", alignItems: "center", justifyContent: "center",
      fontWeight: 700, letterSpacing: "0.02em", flexShrink: 0,
    }}>
      {getInitials(name)}
    </span>
  );
}

function RoleBadge({ role }: { role: string }) {
  return (
    <span style={{
      fontSize: 11, padding: "2px 8px", borderRadius: 999,
      background: "#EDE9FE", color: "#6D28D9",
      fontWeight: 600, whiteSpace: "nowrap", flexShrink: 0,
    }}>
      {role}
    </span>
  );
}

function highlightMatch(text: string, query: string) {
  if (!query) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark style={{ background: "#FEF08A", color: "inherit", borderRadius: 2, padding: "0 1px" }}>
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  );
}

export function ApproverSelect({ value, employees, onChange, disabled, placeholder = "Select approver" }: ApproverSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [openUpward, setOpenUpward] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const selected = employees.find((e) => e.id === value);
  const roles = Array.from(new Set(employees.map((e) => e.systemRoleName).filter(Boolean))) as string[];

  const filtered = employees.filter((e) => {
    const matchSearch =
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      (e.systemRoleName || "").toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter ? e.systemRoleName === roleFilter : true;
    return matchSearch && matchRole;
  });

  const calculateDirection = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom - DROPDOWN_MARGIN;
    const spaceAbove = rect.top - DROPDOWN_MARGIN;
    setOpenUpward(spaceBelow < DROPDOWN_MAX_HEIGHT && spaceAbove > spaceBelow);
  }, []);

  const handleOpen = () => {
    if (disabled) return;
    if (!open) { calculateDirection(); setOpen(true); setActiveIndex(-1); }
    else setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const handle = () => calculateDirection();
    window.addEventListener("scroll", handle, true);
    window.addEventListener("resize", handle);
    return () => { window.removeEventListener("scroll", handle, true); window.removeEventListener("resize", handle); };
  }, [open, calculateDirection]);

  useLayoutEffect(() => {
    if (open) setTimeout(() => searchRef.current?.focus(), 10);
  }, [open]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); triggerRef.current?.focus(); }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    if (activeIndex < 0 || !listRef.current) return;
    const items = listRef.current.querySelectorAll("[data-option]");
    (items[activeIndex] as HTMLElement)?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const selectEmployee = (id: string) => {
    onChange(id); setOpen(false); setSearch(""); setRoleFilter(""); setActiveIndex(-1);
    triggerRef.current?.focus();
  };

  const clearSelection = () => {
    onChange(""); setOpen(false); setSearch(""); setRoleFilter("");
    triggerRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") { e.preventDefault(); handleOpen(); }
      return;
    }
    if (e.key === "ArrowDown") { e.preventDefault(); setActiveIndex((i) => Math.min(i + 1, filtered.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActiveIndex((i) => Math.max(i - 1, -1)); }
    else if (e.key === "Enter" && activeIndex >= 0) { e.preventDefault(); const emp = filtered[activeIndex]; if (emp) selectEmployee(emp.id); }
  };

  if (disabled) {
    return (
      <div style={{ width: "100%", padding: "7px 10px", fontSize: 13, border: "1.5px solid #E5E7EB", borderRadius: 8, background: "#F9FAFB", display: "flex", alignItems: "center", minHeight: 38, cursor: "not-allowed" }}>
        {selected ? (
          <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Avatar name={selected.name} size={22} />
            <span style={{ fontSize: 13, color: "#6B7280" }}>{selected.name}</span>
          </span>
        ) : (
          <span style={{ color: "#9CA3AF", fontSize: 13 }}>—</span>
        )}
      </div>
    );
  }

  return (
    <div ref={containerRef} style={{ position: "relative", width: "100%" }} onKeyDown={handleKeyDown}>
      <button
        ref={triggerRef}
        type="button"
        onClick={handleOpen}
        aria-haspopup="listbox"
        aria-expanded={open}
        style={{
          width: "100%", padding: "7px 10px", fontSize: 13,
          border: `1.5px solid ${open ? "#7C3AED" : selected ? "#C4B5FD" : "#E5E7EB"}`,
          borderRadius: 8, background: selected ? "#FAFAFE" : "#FFFFFF",
          textAlign: "left", display: "flex", alignItems: "center",
          cursor: "pointer", outline: "none", minHeight: 38,
          boxShadow: open ? "0 0 0 3px rgba(124,58,237,0.12)" : "none",
          transition: "border-color 0.15s, box-shadow 0.15s",
        }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 0 }}>
          {selected ? (
            <>
              <Avatar name={selected.name} size={22} />
              <span style={{ fontSize: 13, color: "#111827", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{selected.name}</span>
              {selected.systemRoleName && <RoleBadge role={selected.systemRoleName} />}
            </>
          ) : (
            <span style={{ fontSize: 13, color: "#9CA3AF" }}>{placeholder}</span>
          )}
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 4, marginLeft: 6, flexShrink: 0 }}>
          {selected && (
            <span role="button" tabIndex={-1} title="Clear"
              onClick={(e) => { e.stopPropagation(); clearSelection(); }}
              onMouseDown={(e) => e.preventDefault()}
              style={{ fontSize: 10, color: "#9CA3AF", cursor: "pointer", padding: "2px 4px", borderRadius: 4, lineHeight: 1, background: "none", border: "none", display: "flex", alignItems: "center", justifyContent: "center" }}
            >✕</span>
          )}
          <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"
            style={{ transition: "transform 0.2s ease", transform: open ? "rotate(180deg)" : "rotate(0deg)", flexShrink: 0 }}>
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
      </button>

      {open && (
        <div style={{
          position: "absolute", zIndex: 9999, left: 0, width: "100%", minWidth: 280,
          ...(openUpward ? { bottom: "calc(100% + 6px)", top: "auto" } : { top: "calc(100% + 6px)", bottom: "auto" }),
          background: "#FFFFFF", border: "1.5px solid #E5E7EB", borderRadius: 12,
          boxShadow: "0 8px 30px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06)", overflow: "hidden",
          animation: `${openUpward ? "approverDropUp" : "approverDropIn"} 0.18s cubic-bezier(0.16,1,0.3,1) both`,
        }}>
          <style>{`
            @keyframes approverDropIn { from { opacity:0; transform:translateY(-6px) scale(0.98); } to { opacity:1; transform:translateY(0) scale(1); } }
            @keyframes approverDropUp { from { opacity:0; transform:translateY(6px) scale(0.98); } to { opacity:1; transform:translateY(0) scale(1); } }
          `}</style>

          {/* Search */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", borderBottom: "1px solid #F3F4F6", background: "#FAFAFA" }}>
            <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
              <circle cx={11} cy={11} r={8} /><path d="M21 21l-4.35-4.35" />
            </svg>
            <input ref={searchRef} type="text" placeholder="Search by name or role…" value={search}
              onChange={(e) => { setSearch(e.target.value); setActiveIndex(-1); }}
              style={{ flex: 1, border: "none", background: "transparent", fontSize: 13, color: "#111827", outline: "none", padding: 0 }}
            />
            {search && (
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { setSearch(""); searchRef.current?.focus(); }}
                style={{ fontSize: 10, color: "#9CA3AF", cursor: "pointer", padding: "2px 4px", borderRadius: 4, background: "none", border: "none", lineHeight: 1 }}>✕</button>
            )}
          </div>

          {/* Role filter chips */}
          {roles.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, padding: "8px 12px", borderBottom: "1px solid #F3F4F6", background: "#FAFAFA" }}>
              {(["", ...roles] as string[]).map((role) => {
                const isActive = role === "" ? roleFilter === "" : roleFilter === role;
                const label = role === "" ? "All" : role;
                return (
                  <button key={label} type="button" onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setRoleFilter(role === roleFilter && role !== "" ? "" : role)}
                    style={{
                      fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 999,
                      border: `1.5px solid ${isActive ? "#7C3AED" : "#E5E7EB"}`,
                      background: isActive ? "#7C3AED" : "#FFFFFF",
                      color: isActive ? "#FFFFFF" : "#6B7280",
                      cursor: "pointer", whiteSpace: "nowrap", transition: "all 0.15s",
                      boxShadow: isActive ? "0 1px 4px rgba(124,58,237,0.3)" : "none",
                    }}
                  >{label}</button>
                );
              })}
            </div>
          )}

          {/* Count + reset */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "5px 12px", borderBottom: "1px solid #F3F4F6", background: "#FAFAFA" }}>
            <span style={{ color: "#6B7280", fontSize: 11 }}>
              {filtered.length === 0 ? "No results" : `${filtered.length} employee${filtered.length !== 1 ? "s" : ""}`}
            </span>
            {(search || roleFilter) && (
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { setSearch(""); setRoleFilter(""); }}
                style={{ fontSize: 11, color: "#7C3AED", cursor: "pointer", background: "none", border: "none", padding: 0, fontWeight: 600, textDecoration: "underline" }}>
                Reset filters
              </button>
            )}
          </div>

          {/* List */}
          <ul ref={listRef} role="listbox" style={{ maxHeight: 220, overflowY: "auto", margin: 0, padding: "4px 0", listStyle: "none" }}>
            {filtered.length === 0 ? (
              <li style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: "24px 16px", color: "#9CA3AF", fontSize: 13, textAlign: "center" }}>
                <svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                  <circle cx={11} cy={11} r={8} /><path d="M21 21l-4.35-4.35" /><path d="M8 11h6" />
                </svg>
                <span>No employees found</span>
              </li>
            ) : (
              filtered.map((emp, idx) => {
                const isActive = idx === activeIndex;
                const isSelected = emp.id === value;
                return (
                  <li key={emp.id} role="option" aria-selected={isSelected} data-option>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => selectEmployee(emp.id)}
                      onMouseEnter={() => setActiveIndex(idx)}
                      style={{
                        width: "100%", display: "flex", alignItems: "center", gap: 10,
                        padding: "8px 12px", cursor: "pointer", background: "none",
                        border: "none", textAlign: "left", transition: "background 0.1s",
                        ...(isSelected ? { background: "#EDE9FE" } : isActive ? { background: "#F5F3FF" } : {}),
                      }}
                    >
                      <Avatar name={emp.name} size={30} />
                      <span style={{ flex: 1, minWidth: 0 }}>
                        <span style={{ display: "block", fontSize: 13, color: "#111827", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {highlightMatch(emp.name, search)}
                        </span>
                        {emp.systemRoleName && (
                          <span style={{ display: "block", fontSize: 11, color: "#6B7280", marginTop: 1 }}>{emp.systemRoleName}</span>
                        )}
                      </span>
                      {isSelected && (
                        <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                          <path d="M20 6L9 17l-5-5" />
                        </svg>
                      )}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
