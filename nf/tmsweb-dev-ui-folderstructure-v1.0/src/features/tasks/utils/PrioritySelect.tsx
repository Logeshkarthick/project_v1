import React, { useEffect, useRef, useState } from "react";

const dotClass = (val?: string) => {
  const v = (val || "").toLowerCase();
  if (v === "low") return "bg-green-500";
  if (v === "medium") return "bg-blue-500";
  if (v === "high") return "bg-red-500";
  return "bg-slate-400";
};

export default function PrioritySelect({
  label = "Priority",
  value,
  options,
  onChange,
}: {
  label?: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  // Close on outside click
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const current = value || "";
  const currentDot = dotClass(current);

  return (
    <div className="col-span-1 relative overflow-visible" ref={ref}>
      {/* Label */}
      <label className="block text-xs text-slate-500 mb-1">{label}</label>

      {/* Toggle button */}
      <button
        type="button"
        onClick={() => setOpen((s) => !s)}
        className="w-full flex items-center justify-between rounded-md border border-slate-200 px-3 py-2 text-sm bg-white text-slate-900"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="inline-flex items-center gap-2 truncate">
          <span className={`h-2.5 w-2.5 rounded-full ${currentDot}`} />
          {current || "Select"}
        </span>
        <svg viewBox="0 0 20 20" className="h-4 w-4 text-slate-500">
          <path d="M5 7l5 5 5-5" fill="currentColor" />
        </svg>
      </button>

      {/* Overlay dropdown (absolute, no layout shift) */}
      {open && (
        <div
          className="
            absolute left-0 right-0 top-full
            z-50
            rounded-md border border-slate-200 bg-white shadow-md
            max-h-60 overflow-y-auto
          "
          role="listbox"
        >
          {options.map((opt) => {
            const active = current.toLowerCase() === opt.toLowerCase();
            const dot = dotClass(opt);
            return (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  onChange(opt);
                  setOpen(false);
                }}
                className={[
                  "w-full flex items-center gap-2 px-3 py-2 text-left text-sm",
                  active
                    ? "bg-blue-50 text-slate-900"
                    : "hover:bg-slate-50 text-slate-800",
                ].join(" ")}
                role="option"
                aria-selected={active}
                title={opt}
              >
                <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
                {opt}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
