"use client";

import { useState, useEffect, useRef } from "react";
import type { Option } from "../types/timeEntries.types";

// ─── MultiSelect ──────────────────────────────────────────────────────────────
export function MultiSelect({
  values,
  options,
  onChange,
  placeholder = "Select...",
  disabled = false,
}: {
  values: Option[];
  options: Option[];
  onChange: (v: Option[]) => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const remove = (val: string) => onChange(values.filter(v => v.value !== val));
  const toggle = (opt: Option) => {
    if (values.find(v => v.value === opt.value)) remove(opt.value);
    else onChange([...values, opt]);
  };

  return (
    <div ref={ref} style={{ position: "relative", flex: 1 }}>
      <div
        onClick={() => !disabled && setOpen(!open)}
        style={{
          display: "flex", flexWrap: "wrap", gap: "5px",
          padding: "5px 32px 5px 8px", border: "1px solid #D1D5DB",
          borderRadius: "8px", background: disabled ? "#F3F4F6" : "#fff",
          cursor: disabled ? "not-allowed" : "pointer",
          minHeight: "36px", alignItems: "center", position: "relative",
          opacity: disabled ? 0.6 : 1,
        }}
      >
        {values.map(v => (
          <span key={v.value} style={{
            display: "inline-flex", alignItems: "center", gap: "4px",
            background: "#EEF2FF", color: "#000000", borderRadius: "5px",
            padding: "2px 8px", fontSize: "12px", fontWeight: 500,
          }}>
            {v.label}
            {!disabled && (
              <span
                onClick={e => { e.stopPropagation(); remove(v.value); }}
                style={{ cursor: "pointer", fontSize: "15px", lineHeight: 1, color: "#818CF8" }}
              >×</span>
            )}
          </span>
        ))}
        {values.length === 0 && (
          <span style={{ color: "#9CA3AF", fontSize: "13px" }}>{placeholder}</span>
        )}
        <span style={{
          position: "absolute", right: "10px", top: "50%",
          transform: "translateY(-50%)", color: "#6B7280", fontSize: "11px",
        }}>▾</span>
      </div>
      {open && !disabled && (
        <div style={{
          position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0,
          background: "#fff", border: "1px solid #E5E7EB", borderRadius: "8px",
          boxShadow: "0 8px 24px rgba(0,0,0,0.10)", zIndex: 100, overflow: "hidden",
        }}>
          {options.length === 0 && (
            <div style={{ padding: "10px 14px", fontSize: "13px", color: "#9CA3AF" }}>No options</div>
          )}
          {options.map(opt => {
            const sel = !!values.find(v => v.value === opt.value);
            return (
              <div
                key={opt.value}
                onClick={() => toggle(opt)}
                style={{
                  padding: "9px 14px", fontSize: "13px", cursor: "pointer",
                  background: sel ? "#EEF2FF" : "transparent",
                  color: sel ? "#4338CA" : "#374151",
                  display: "flex", alignItems: "center", gap: "8px",
                }}
                onMouseEnter={e => { if (!sel) (e.currentTarget as HTMLDivElement).style.background = "#F9FAFB"; }}
                onMouseLeave={e => { if (!sel) (e.currentTarget as HTMLDivElement).style.background = "transparent"; }}
              >
                <span style={{
                  width: "15px", height: "15px", border: "1.5px solid",
                  borderColor: sel ? "#4338CA" : "#D1D5DB", borderRadius: "3px",
                  background: sel ? "#4338CA" : "transparent",
                  display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                }}>
                  {sel && <span style={{ color: "#fff", fontSize: "10px" }}>✓</span>}
                </span>
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {opt.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── SingleSelect ─────────────────────────────────────────────────────────────
export function SingleSelect({
  value,
  options,
  onChange,
  disabled = false,
}: {
  value: Option | null;
  options: Option[];
  onChange: (v: Option) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <div ref={ref} style={{ position: "relative", minWidth: "200px" }}>
      <div
        onClick={() => !disabled && setOpen(!open)}
        style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "6px 10px", border: "1px solid #D1D5DB", borderRadius: "8px",
          background: disabled ? "#F3F4F6" : "#fff",
          cursor: disabled ? "not-allowed" : "pointer",
          fontSize: "13px", color: "#374151", minHeight: "36px",
          opacity: disabled ? 0.6 : 1,
        }}
      >
        <span>{value?.label ?? "Select..."}</span>
        <span style={{ color: "#6B7280", fontSize: "11px", marginLeft: "12px" }}>▾</span>
      </div>
      {open && !disabled && (
        <div style={{
          position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0,
          background: "#fff", border: "1px solid #E5E7EB", borderRadius: "8px",
          boxShadow: "0 8px 24px rgba(0,0,0,0.10)", zIndex: 100,
          maxHeight: "220px", overflowY: "auto", overflowX: "hidden", minWidth: "100%",
        }}>
          {options.map(opt => {
            const sel = value?.value === opt.value;
            return (
              <div
                key={opt.value}
                onClick={() => { onChange(opt); setOpen(false); }}
                style={{
                  padding: "9px 14px", fontSize: "13px", cursor: "pointer",
                  background: sel ? "#EEF2FF" : "transparent",
                  color: sel ? "#4338CA" : "#374151",
                }}
                onMouseEnter={e => { if (!sel) (e.currentTarget as HTMLDivElement).style.background = "#F9FAFB"; }}
                onMouseLeave={e => { if (!sel) (e.currentTarget as HTMLDivElement).style.background = "transparent"; }}
              >
                {opt.label}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Toggle ───────────────────────────────────────────────────────────────────
export function Toggle({
  enabled,
  onChange,
  loading = false,
}: {
  enabled: boolean;
  onChange: (v: boolean) => void;
  loading?: boolean;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
      <span style={{ fontSize: "12px", color: "#2D71A2", minWidth: "42px" }}>
        {loading ? "..." : enabled ? "Enable" : "Disable"}
      </span>
      <button
        onClick={() => !loading && onChange(!enabled)}
        style={{
          width: "40px", height: "22px", borderRadius: "11px",
          background: enabled ? "#4F46E5" : "#D1D5DB",
          border: "none", cursor: loading ? "wait" : "pointer",
          position: "relative", transition: "background 0.25s", padding: 0,
          opacity: loading ? 0.6 : 1,
        }}
      >
        <span style={{
          position: "absolute", top: "3px", left: enabled ? "21px" : "3px",
          width: "16px", height: "16px", borderRadius: "50%", background: "#fff",
          transition: "left 0.25s", boxShadow: "0 1px 3px rgba(0,0,0,0.22)", display: "block",
        }} />
      </button>
    </div>
  );
}

// ─── FieldRow ─────────────────────────────────────────────────────────────────
export function FieldRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "14px" }}>
      <span style={{ width: "130px", fontSize: "13px", color: "#374151", flexShrink: 0 }}>{label}</span>
      <div style={{ flex: 1, display: "flex", alignItems: "center", gap: "8px" }}>{children}</div>
    </div>
  );
}

// ─── ErrorBanner ─────────────────────────────────────────────────────────────
export function ErrorBanner({ msg }: { msg: string }) {
  return (
    <div style={{
      background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: "8px",
      padding: "10px 14px", fontSize: "12.5px", color: "#B91C1C", marginBottom: "10px",
    }}>⚠ {msg}</div>
  );
}

// ─── Spinner ──────────────────────────────────────────────────────────────────
export function Spinner() {
  return (
    <div style={{
      width: "16px", height: "16px", border: "2px solid #E5E7EB",
      borderTop: "2px solid #4F46E5", borderRadius: "50%",
      animation: "spin 0.7s linear infinite", display: "inline-block",
    }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ─── UnsavedModal ─────────────────────────────────────────────────────────────
export function UnsavedModal({ onYes, onNo }: { onYes: () => void; onNo: () => void }) {
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.38)", zIndex: 200,
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <div style={{
        background: "#fff", borderRadius: "14px", padding: "32px 28px",
        maxWidth: "400px", width: "90%", boxShadow: "0 20px 60px rgba(0,0,0,0.18)",
      }}>
        <h3 style={{ margin: "0 0 8px", fontSize: "16px", color: "#111827", fontWeight: 600 }}>
          Unsaved Changes
        </h3>
        <p style={{ margin: "0 0 24px", fontSize: "13.5px", color: "#6B7280", lineHeight: 1.65 }}>
          Are you sure you want to leave this page? Changes you made will not be saved.
        </p>
        <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
          <button onClick={onNo} style={{
            padding: "9px 22px", borderRadius: "8px", border: "1.5px solid #E5E7EB",
            background: "#fff", color: "#374151", fontSize: "13px", cursor: "pointer", fontWeight: 500,
          }}>No</button>
          <button onClick={onYes} style={{
            padding: "9px 22px", borderRadius: "8px", border: "none",
            background: "linear-gradient(135deg,#4F46E5,#7C3AED)",
            color: "#fff", fontSize: "13px", cursor: "pointer", fontWeight: 600,
          }}>Yes</button>
        </div>
      </div>
    </div>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────
export function Toast({
  show,
  message,
  type = "success",
}: {
  show: boolean;
  message: string;
  type?: "success" | "error";
}) {
  return (
    <div style={{
      position: "fixed", top: "30px", left: "50%",
      transform: show ? "translateX(-50%)" : "translateX(-50%) translateY(-10px)",
      zIndex: 300,
      background: type === "success" ? "#10B981" : "#EF4444",
      color: "#fff", padding: "12px 20px", borderRadius: "10px",
      fontSize: "13.5px", fontWeight: 500,
      boxShadow: `0 8px 24px ${type === "success" ? "rgba(16,185,129,0.3)" : "rgba(239,68,68,0.3)"}`,
      transition: "opacity 0.3s, transform 0.3s",
      opacity: show ? 1 : 0, pointerEvents: "none",
    }}>
      {type === "success" ? "✓" : "✕"} {message}
    </div>
  );
}
