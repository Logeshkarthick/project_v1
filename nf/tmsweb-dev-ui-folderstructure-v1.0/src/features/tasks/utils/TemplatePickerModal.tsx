"use client";

import React, { useEffect, useMemo, useState } from "react";
import { TemplateItem } from "../types/taskType";
import { taskService } from "../services/taskService";

type Props = {
  open: boolean;
  onClose: () => void;
  projectId: string;
  projectRoleId?: string;
  onPicked: (payload: { templateId: string; templateName: string }) => void;
  pageSize?: number;
};

const ROLE_KEY = "systemRole";
const PROJECT_ROLE_ID_KEY = "projectRoleId";

export default function TemplatePickerModal({
  open,
  onClose,
  projectId,
  projectRoleId,
  onPicked,
  pageSize = 12,
}: Props) {
  const [systemRoleName, setSystemRoleName] = useState("");

  const [sessionProjectRoleId, setSessionProjectRoleId] = useState<
    string | undefined
  >(undefined);

  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);

  const [items, setItems] = useState<TemplateItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    try {
      setSystemRoleName(sessionStorage.getItem("systemRole") || "");
    } catch {
      setSystemRoleName("");
    }

    try {
      const pr = sessionStorage.getItem("projectRoleId") || "";
      setSessionProjectRoleId(pr || undefined);
    } catch {
      setSessionProjectRoleId(undefined);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (!systemRoleName) return;

    let ignore = false;
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const resp = await taskService.getAllowedTemplates({
          systemRoleName,
          projectId,
          projectRoleId: projectRoleId ?? sessionProjectRoleId,
          page,
          size: pageSize,
          q: q.trim() || undefined,
        });
        if (!ignore) {
          setItems(resp.content || []);
          setTotal(resp.pagination?.total ?? 0);
        }
      } catch (e: any) {
        if (!ignore) {
          setItems([]);
          setTotal(0);
          setErr(e?.message || "Failed to load templates");
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    })();

    return () => {
      ignore = true;
    };
  }, [open, systemRoleName, projectId, projectRoleId, page, pageSize, q]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(total / pageSize)),
    [total, pageSize]
  );

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative z-50 w-[960px] max-w-[95vw] rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-black">Select Task Type</h3>

          {/* Search on the right */}
          <div className="relative w-80">
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(0);
              }}
              placeholder="Search"
              className="w-full rounded-full border border-slate-300 px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
            <span className="pointer-events-none absolute right-3 top-2.5 text-slate-400">
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.3-4.3" />
              </svg>
            </span>
          </div>

          <button
            onClick={onClose}
            className="ml-3 rounded-md px-2 py-1 text-slate-500 hover:bg-slate-100 cursor-pointer"
            aria-label="Close"
            title="Close"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-4">
          {/* Total (optional to display here) */}
          <div className="mb-3 text-sm text-slate-500">Total: {total}</div>

          <div className="min-h-[320px]">
            {loading && (
              <div className="flex h-[320px] items-center justify-center">
                <p className="text-slate-400 text-sm">Loading templates…</p>
              </div>
            )}

            {err && !loading && (
              <div className="flex h-[320px] items-center justify-center">
                <p className="text-red-500 text-sm">{err}</p>
              </div>
            )}

            {!loading && !err && items.length === 0 && (
              <div className="flex h-[320px] items-center justify-center">
                <p className="text-slate-400 text-sm">
                  No templates available.
                </p>
              </div>
            )}

            {!loading && !err && items.length > 0 && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                  {items.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        // Save template name in session
                        sessionStorage.setItem(
                          "templateName",
                          t.templateName || ""
                        );

                        onPicked({
                          templateId: t.id,
                          templateName: t.templateName,
                        });
                      }}
                      className="
        group flex items-center justify-between
        rounded-2xl border border-slate-200
        bg-white
        px-5 py-3 text-left
        hover:border-blue-300 hover:bg-blue-50/60
        transition-colors
        shadow-[inset_0_0_0_1px_rgba(0,0,0,0.02)] cursor-pointer
      "
                    >
                      <span className="text-sm font-semibold text-slate-900 truncate tracking-wide">
                        {t.templateName}
                      </span>

                      <span className="text-slate-400 group-hover:text-blue-500 transition-colors">
                        <svg
                          viewBox="0 0 24 24"
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="M9 18l6-6-6-6" />
                        </svg>
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Pagination */}
          <div className="mt-6 flex items-center justify-between">
            <div className="text-sm text-slate-500">
              Page {page + 1} of {totalPages}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(Math.max(0, page - 1))}
                disabled={page === 0}
                className="rounded-full px-4 py-1.5 text-sm ring-1 ring-slate-200 text-slate-700 disabled:opacity-50 hover:bg-slate-50 cursor-pointer"
              >
                Prev
              </button>
              <button
                onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                disabled={page >= totalPages - 1}
                className="rounded-full px-4 py-1.5 text-sm ring-1 ring-slate-200 text-slate-700 disabled:opacity-50 hover:bg-slate-50 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
