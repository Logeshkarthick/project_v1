"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  getActiveModules,
  saveProjectModuleConfig,
  type ProjectModule,
  type ModuleConfigPayload,
} from "../service/moduleService";
import { showToast } from "@/shared/Toast/toast";
import { GripVertical } from "lucide-react";

type Props = {
  projectId: string;
  enabledModuleIds: string[]; // module IDs currently enabled (tabs)
  onToggleModule: (module: ProjectModule, isActive: boolean) => void; // parent updates tabs + labels
  onReorderEnabled: (orderedEnabledIds: string[]) => void; // update enabled tabs order in parent
  onClose?: () => void;
};

export default function AddTabPopover({
  projectId,
  enabledModuleIds,
  onToggleModule,
  onReorderEnabled,
  onClose,
}: Props) {
  const [loading, setLoading] = useState<boolean>(false);
  const [modules, setModules] = useState<ProjectModule[]>([]);
  const [saving, setSaving] = useState<string | null>(null); // moduleId being saved
  const [dragId, setDragId] = useState<string | null>(null);

  // Ref for popover container (for click-outside)
  const popoverRef = useRef<HTMLDivElement | null>(null);

  // Load active modules
  useEffect(() => {
    setLoading(true);
    getActiveModules()
      .then(setModules)
      .catch((e) => showToast("error", e.message))
      .finally(() => setLoading(false));
  }, []);

  // Close on click outside & Esc
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (!onClose) return;
      const target = e.target as Node;
      if (popoverRef.current && !popoverRef.current.contains(target)) {
        onClose();
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape" && onClose) onClose();
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [onClose]);

  const isChecked = (id: string) => enabledModuleIds.includes(id);

  const toggle = async (m: ProjectModule, nextChecked: boolean) => {
    setSaving(m.id);
    try {
      const payload: ModuleConfigPayload = {
        projectId,
        modules: [{ projectModuleId: m.id, isActive: nextChecked }],
      };
      await saveProjectModuleConfig(payload);
      onToggleModule(m, nextChecked);

      // Show toast and then close the popover
      showToast("success", "Configuration saved successfully.");
      // Small delay so the toast paints cleanly before the DOM unmount
      setTimeout(() => onClose?.(), 200);
    } catch (e: any) {
      showToast("error", e?.message || "Failed to save configuration.");
    } finally {
      setSaving(null);
    }
  };

  // DnD: start dragging only when using the handle
  const onHandleDragStart = (
    e: React.DragEvent<HTMLSpanElement>,
    id: string
  ) => {
    setDragId(id);
    e.dataTransfer.setData("text/plain", id);
    e.dataTransfer.effectAllowed = "move";
  };

  const onRowDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    // Required so drop can fire
    e.preventDefault();
  };

  const onRowDrop = (
    e: React.DragEvent<HTMLLabelElement>,
    targetId: string
  ) => {
    e.preventDefault();
    const sourceId = dragId || e.dataTransfer.getData("text/plain");
    if (!sourceId || sourceId === targetId) return;

    // 1) Build next list from current state (outside setState updater)
    const srcIdx = modules.findIndex((m) => m.id === sourceId);
    const tgtIdx = modules.findIndex((m) => m.id === targetId);
    if (srcIdx === -1 || tgtIdx === -1) return;

    const next = [...modules];
    const [moved] = next.splice(srcIdx, 1);
    next.splice(tgtIdx, 0, moved);

    // 2) Update local state
    setModules(next);
    setDragId(null);

    // 3) Compute enabled order and DEFER notifying parent
    const enabledOrder = next
      .filter((m) => enabledModuleIds.includes(m.id))
      .map((m) => m.id);

    // Option A: Defer via microtask
    queueMicrotask(() => onReorderEnabled(enabledOrder));

    // Option B: If you prefer startTransition:
    // startTransition(() => onReorderEnabled(enabledOrder));
  };

  const onDragEnd = () => setDragId(null);

  return (
    <div
      ref={popoverRef}
      className="absolute z-40 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-xl"
      role="dialog"
      aria-label="Add Tab popover"
    >
      <div className="mb-2 text-sm font-semibold text-slate-800">Add Tab</div>

      {loading && (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-8 animate-pulse rounded-md bg-slate-100"
            />
          ))}
        </div>
      )}

      {!loading && (
        <div className="space-y-1">
          {modules.map((m) => (
            <label
              key={m.id}
              className="flex cursor-pointer items-center justify-between rounded-md px-2 py-1.5 hover:bg-slate-50"
              onDragOver={onRowDragOver}
              onDrop={(e) => onRowDrop(e, m.id)}
            >
              <div className="flex items-center gap-2">
                {/* Drag handle (only this is draggable) */}
                <span
                  title="Rearrange"
                  className="cursor-grab active:cursor-grabbing"
                  draggable
                  onDragStart={(e) => onHandleDragStart(e, m.id)}
                  onDragEnd={onDragEnd}
                >
                  <GripVertical className="h-4 w-4 text-slate-400" />
                </span>
                <span className="text-sm text-slate-800">{m.moduleName}</span>
              </div>
              <input
                type="checkbox"
                className="h-4 w-4 accent-slate-900 cursor-pointer"
                checked={isChecked(m.id)}
                disabled={saving === m.id}
                onChange={(e) => toggle(m, e.target.checked)}
              />
            </label>
          ))}
        </div>
      )}

      <div className="mt-2 flex justify-end">
        <button
          onClick={onClose}
          className="text-xs text-slate-500 hover:text-slate-700 cursor-pointer"
        >
          Close
        </button>
      </div>
    </div>
  );
}
