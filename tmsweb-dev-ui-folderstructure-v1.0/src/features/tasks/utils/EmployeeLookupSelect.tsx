import React, { useEffect } from 'react';

export default function EmployeeLookupSelect({
    label,
    value,
    onChange,
    employees,
    loading,
    selfEmployeeId,
    placeholder = "Select",
    displayField, // we only honor "employeeEmailId"; other values will still render number - name
  }: {
    label: string;
    value: string;
    onChange: (v: string) => void;
    employees: {
      id: string;
      employeeNumber?: string;
      employeeName: string;
      employeeEmailId?: string;
    }[];
    loading: boolean;
    selfEmployeeId: string;
    placeholder?: string;
    displayField?: "employeeEmailId" | "employeeName" | "employeeNumber";
  }) {
    const [open, setOpen] = React.useState(false);
    const [query, setQuery] = React.useState("");
    const ref = React.useRef<HTMLDivElement | null>(null);

    // Close on outside click
    useEffect(() => {
      const onDoc = (e: MouseEvent) => {
        if (!ref.current) return;
        if (!ref.current.contains(e.target as Node)) setOpen(false);
      };
      document.addEventListener("mousedown", onDoc);
      return () => document.removeEventListener("mousedown", onDoc);
    }, []);

    // Auto-select self: only if field is empty AND API contains self
    useEffect(() => {
      if (!loading && !value && selfEmployeeId) {
        const present = employees.some(
          (e) => String(e.id) === String(selfEmployeeId)
        );
        if (present) onChange(String(selfEmployeeId));
      }
    }, [loading, value, employees, selfEmployeeId, onChange]);

    // Only switch to email when explicitly requested
    const showEmail = displayField === "employeeEmailId";

    const formatLabel = (emp: {
      id: string;
      employeeNumber?: string;
      employeeName: string;
      employeeEmailId?: string;
    }) => {
      if (showEmail) return emp.employeeEmailId || "";
      // Default (and for name/number configs): show "employeeNumber - employeeName"
      const num = (emp.employeeNumber || "").trim();
      return num ? `${num} - ${emp.employeeName}` : emp.employeeName;
    };

    const current = employees.find((e) => String(e.id) === String(value));
    const currentLabel = current ? formatLabel(current) : "";

    const normalizedQuery = query.trim().toLowerCase();
    const filtered = normalizedQuery
      ? employees.filter((e) => {
          const num = (e.employeeNumber || "").toLowerCase();
          const name = (e.employeeName || "").toLowerCase();
          const mail = (e.employeeEmailId || "").toLowerCase();
          return (
            num.includes(normalizedQuery) ||
            name.includes(normalizedQuery) ||
            mail.includes(normalizedQuery)
          );
        })
      : employees;

    return (
      // Overlay: relative container + absolutely positioned dropdown
      <div className="col-span-1 relative" ref={ref}>
        <label className="block text-xs text-slate-500 mb-1">{label}</label>

        {/* Clickable field */}
        <button
          type="button"
          onClick={() => !loading && setOpen((s) => !s)}
          className="w-full flex items-center justify-between rounded-md border border-slate-200 px-3 py-2 text-sm bg-white text-slate-900 disabled:bg-slate-50"
          disabled={loading}
          aria-haspopup="listbox"
          aria-expanded={open}
        >
          <span className="truncate">
            {loading ? "Loading..." : currentLabel || placeholder}
          </span>
          <svg viewBox="0 0 20 20" className="h-4 w-4 text-slate-500">
            <path d="M5 7l5 5 5-5" fill="currentColor" />
          </svg>
        </button>

        {/* Dropdown (overlay, no layout shift) */}
        {open && (
          <div className="absolute left-0 right-0 mt-1 rounded-md border border-slate-200 bg-white shadow-lg z-50">
            {/* Search */}
            <div className="p-2 border-b border-slate-200">
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-sm bg-white text-slate-900 placeholder:text-slate-400"
                placeholder="Search by number, name, or email"
              />
            </div>

            {/* Options (scrollable) */}
            <div className="max-h-60 overflow-y-auto" role="listbox">
              {filtered.length === 0 ? (
                <div className="px-3 py-2 text-xs text-slate-500">
                  No results found
                </div>
              ) : (
                filtered.map((emp) => {
                  const selected = String(emp.id) === String(value);
                  return (
                    <button
                      key={emp.id}
                      type="button"
                      onClick={() => {
                        onChange(String(emp.id));
                        setOpen(false);
                      }}
                      className={[
                        "w-full text-left px-3 py-2 text-sm truncate",
                        selected
                          ? "bg-blue-50 text-slate-900"
                          : "hover:bg-slate-50 text-slate-800",
                      ].join(" ")}
                      role="option"
                      aria-selected={selected}
                      title={formatLabel(emp)}
                    >
                      {formatLabel(emp)}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

