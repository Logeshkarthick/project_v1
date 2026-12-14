"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
// import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
// import { taskService } from "@/services/taskService";
// import { showToast } from "@/utils-components/toast";
import { FileText, Trash2 } from "lucide-react";
import axios from "axios";

import { useBodyScrollLock } from "../hooks/useBodyScrollLock";
import { taskService } from "../services/taskService";
import { showToast } from "@/shared/Toast/toast";
import { ApiError, formatErrorForToast } from "../services/ApiError";
import { decryptData } from "@/utils/Crypto/crypto";

// type Props = {
//   open: boolean;
//   onClose: () => void;
//   task: any; // current task object (sent back in @RequestPart("task"))
//   preselectExistingId?: string; // open modal highlighting this file
//   canEdit?: boolean; // show Remove only if true
//   onChanged?: () => void; // parent callback to refresh task after save

//   accept?: string; // e.g., ".jpg,.jpeg,.png,.pdf"
//   helperText?: React.ReactNode;
// };
// decimal MB: 1 MB = 1,000,000 bytes
const MB_BASE = 1000;
const mbToBytes = (mb: number) => Math.floor(mb * MB_BASE * MB_BASE);

function fileExt(name: string): string {
  if (!name || !name.includes(".")) return "";
  return name.split(".").pop()!.toLowerCase();
}

function toastReasonsOnly(reasons: string[]) {
  const msg = Array.from(new Set(reasons.filter(Boolean))).join("\n");
  if (msg) showToast("error", msg);
}
// Decimal formatting: 1 KB = 1,000 bytes; 1 MB = 1,000,000 bytes
function formatBytesDecimal(bytes?: number): string {
  const n = typeof bytes === "number" && bytes >= 0 ? bytes : 0;
  if (n >= 1000 * 1000) return `${(n / 1000000).toFixed(1)} MB`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)} KB`;
  return `${n} B`;
}

// Sum known bytes for existing ids using existingMeta
function sumExistingKnownBytes(ids: string[], meta?: Record<string, Meta>) {
  let total = 0;
  let allKnown = true;
  for (let i = 0; i < ids.length; i = i + 1) {
    const fid = ids[i];
    const sz = meta?.[fid]?.byteSize;
    if (typeof sz === "number") total = total + sz;
    else allKnown = false;
  }
  return { total, allKnown };
}
type AttachmentLimitCfg = {
  enabled: boolean;
  allowed: string[];
  maxPerIssue: number | null;
  maxSizePerAttachmentMB: number | null;
  totalPerProjectMB: number | null;
};

type Meta = { fileName?: string; contentType?: string; byteSize?: number };

type Props = {
  open: boolean;
  onClose: () => void;
  task: any;
  preselectExistingId?: string;
  canEdit?: boolean;
  onChanged?: () => void;

  // Already added:
  accept?: string;
  helperText?: React.ReactNode;

  // NEW:
  attachmentCfg: AttachmentLimitCfg;
  existingMeta?: Record<string, Meta>;
};

function isImageType(m?: string) {
  return !!m && /^image\//i.test(m);
}
function isPdfType(m?: string) {
  return !!m && /^application\/pdf$/i.test(m);
}
function parseContentDispositionFilename(cd?: string | null): string | null {
  if (!cd) return null;

  // RFC 5987: filename*=UTF-8''percent-encoded
  const m1 = cd.match(/filename\*\s*=\s*([^']*)''([^;]+)/i);
  if (m1) {
    try {
      return decodeURIComponent(m1[2]);
    } catch {
      return m1[2];
    }
  }

  // filename="..." or filename=...
  const m2 = cd.match(/filename\s*=\s*(?:"([^"]+)"|([^;]+))/i);
  if (m2) return (m2[1] || m2[2] || "").trim();

  return null;
}

export default function ManageAttachmentsModal({
  open,
  onClose,
  task,
  preselectExistingId,
  canEdit = false,
  onChanged,
  accept,
  helperText,
  attachmentCfg,
  existingMeta,
}: Props) {
  useBodyScrollLock(open);

  const taskId = String(task?.taskId ?? "");
  const existingFileIds: string[] = Array.isArray(task?.attachmentFileIds)
    ? task.attachmentFileIds
    : [];

  // local additions + selection
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [selectedKind, setSelectedKind] = useState<"existing" | "new" | null>(
    null
  );
  const [selectedExistingIndex, setSelectedExistingIndex] = useState(0);
  const [selectedNewIndex, setSelectedNewIndex] = useState(0);

  // delete-set for existing
  const [deleteSet, setDeleteSet] = useState<Set<string>>(new Set());

  // preview for existing (blob)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewMime, setPreviewMime] = useState<string>("");
  const [previewLoading, setPreviewLoading] = useState(false);

  // preview for local
  const [localObjectUrl, setLocalObjectUrl] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  // const [existingFilenames, setExistingFilenames] = useState<
  //   Record<string, string>
  // >({});

  // reset on open
  useEffect(() => {
    if (!open) return;
    setNewFiles([]);
    setSelectedNewIndex(0);
    setDeleteSet(new Set());

    if (existingFileIds.length > 0) {
      if (preselectExistingId) {
        const idx = existingFileIds.indexOf(preselectExistingId);
        if (idx >= 0) {
          setSelectedKind("existing");
          setSelectedExistingIndex(idx);
          return;
        }
      }
      setSelectedKind("existing");
      setSelectedExistingIndex(0);
    } else {
      setSelectedKind("new");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, taskId, preselectExistingId, existingFileIds.length]);

  // local preview
  useEffect(() => {
    if (!open || selectedKind !== "new" || newFiles.length === 0) {
      if (localObjectUrl) {
        URL.revokeObjectURL(localObjectUrl);
        setLocalObjectUrl(null);
      }
      return;
    }
    const f = newFiles[selectedNewIndex];
    if (!f) {
      if (localObjectUrl) {
        URL.revokeObjectURL(localObjectUrl);
        setLocalObjectUrl(null);
      }
      return;
    }
    const url = URL.createObjectURL(f);
    if (localObjectUrl && localObjectUrl !== url)
      URL.revokeObjectURL(localObjectUrl);
    setLocalObjectUrl(url);
    return () => URL.revokeObjectURL(url);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, selectedKind, selectedNewIndex, newFiles]);

  const selectedExistingFileId = useMemo(
    () =>
      selectedKind === "existing"
        ? existingFileIds[selectedExistingIndex]
        : undefined,
    [selectedKind, existingFileIds, selectedExistingIndex]
  );

  useEffect(() => {
    if (!open || selectedKind !== "existing" || !selectedExistingFileId) {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
        setPreviewMime("");
      }
      return;
    }

    let aborted = false;
    const url = taskService.getAttachmentUrl(taskId, selectedExistingFileId);

    (async () => {
      try {
        setPreviewLoading(true);

        // If you need cookies/session:
        const res = await axios.get(url, {
          responseType: "blob",
          withCredentials: true,
        });

        // Axios normalizes header keys to lowercase
        // const filenameHeader =
        //   res.headers["filename"] || res.headers["x-filename"] || null;
        // console.log(filenameHeader);

        // if (!aborted && filenameHeader) {
        //   setExistingFilenames((prev) =>
        //     prev[selectedExistingFileId]
        //       ? prev
        //       : { ...prev, [selectedExistingFileId]: filenameHeader }
        //   );
        // }

        if (aborted) return;
        const blob = res.data as Blob;
        const obj = URL.createObjectURL(blob);
        setPreviewMime(blob.type || "");
        setPreviewUrl(obj);
      } catch {
        if (!aborted) {
          setPreviewUrl(null);
          setPreviewMime("");
        }
      } finally {
        if (!aborted) setPreviewLoading(false);
      }
    })();

    return () => {
      aborted = true;
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      setPreviewMime("");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, selectedKind, selectedExistingFileId, taskId]);
  const selectedNew = useMemo(
    () => (selectedKind === "new" ? newFiles[selectedNewIndex] : undefined),
    [selectedKind, newFiles, selectedNewIndex]
  );

  // const onAddLocalFiles = (list: File[]) => {
  //   if (!list?.length) return;
  //   const allowed = list.filter((f) => /\.(pdf|docx|png|jpe?g)$/i.test(f.name));
  //   if (!allowed.length) {
  //     showToast("error", "Only .pdf, .docx, .png, .jpg, .jpeg are allowed");
  //     return;
  //   }
  //   if (allowed.length !== list.length) {
  //     showToast("error", "Some files were blocked (type not allowed)");
  //   }
  //   setNewFiles((prev) => [...prev, ...allowed]);
  //   setSelectedKind("new");
  //   setSelectedNewIndex(0);
  // };
  const onAddLocalFiles = (picked: File[]) => {
    if (!picked?.length) return;

    const reasons: string[] = [];

    // 1) Type validation (based on config.allowed)
    const allowedExts = Array.isArray(attachmentCfg?.allowed)
      ? attachmentCfg.allowed
      : [];

    if (allowedExts.length > 0) {
      const bad = picked.find((f) => !allowedExts.includes(fileExt(f.name)));
      if (bad) {
        reasons.push(
          `File type not allowed (allowed: ${allowedExts
            .map((x) => x.toUpperCase())
            .join(", ")})`
        );
      }
    }

    // If limits are not enabled, only type check applies
    if (attachmentCfg?.enabled !== true) {
      if (reasons.length > 0) {
        toastReasonsOnly(reasons);
        return;
      }
      setNewFiles((prev) => prev.concat(picked));
      setSelectedKind("new");
      setSelectedNewIndex(0);
      return;
    }

    // 2) Count cap (inclusive)
    if (attachmentCfg.maxPerIssue != null) {
      // existing + newAlreadyInList + newPickedNow
      const existingIds: string[] = Array.isArray(task?.attachmentFileIds)
        ? task.attachmentFileIds
        : [];
      const curCount = existingIds.length + newFiles.length;
      const nextCount = curCount + picked.length;
      if (nextCount > attachmentCfg.maxPerIssue) {
        reasons.push(
          `Up to ${attachmentCfg.maxPerIssue} attachment(s) allowed`
        );
      }
    }

    // 3) Per-file size (inclusive)
    if (attachmentCfg.maxSizePerAttachmentMB != null) {
      const perCap = mbToBytes(attachmentCfg.maxSizePerAttachmentMB);
      const over = picked.find((f) => f.size > perCap);
      if (over)
        reasons.push(
          `Exceeds ${attachmentCfg.maxSizePerAttachmentMB} MB per file`
        );
    }

    // 4) Total cap (inclusive) — only when we know sizes of all existing
    if (attachmentCfg.totalPerProjectMB != null) {
      const capBytes = mbToBytes(attachmentCfg.totalPerProjectMB);
      const existingIds: string[] = Array.isArray(task?.attachmentFileIds)
        ? task.attachmentFileIds
        : [];

      const { total: existingBytes, allKnown } = sumExistingKnownBytes(
        existingIds,
        existingMeta
      );

      if (allKnown) {
        const currentLocalBytes = newFiles.reduce(
          (a, f) => a + (f?.size || 0),
          0
        );
        const pickedBytes = picked.reduce((a, f) => a + (f?.size || 0), 0);
        const newTotal = existingBytes + currentLocalBytes + pickedBytes;
        if (newTotal > capBytes) {
          reasons.push(
            `Total attachments for this issue cannot exceed ${attachmentCfg.totalPerProjectMB} MB`
          );
        }
      }
      // If some existing sizes are unknown, skip total check here — backend still enforces.
    }

    if (reasons.length > 0) {
      toastReasonsOnly(reasons);
      return;
    }

    // All good
    setNewFiles((prev) => prev.concat(picked));
    setSelectedKind("new");
    setSelectedNewIndex(0);
  };

  const removeLocalAt = (idx: number) => {
    setNewFiles((prev) => prev.filter((_, i) => i !== idx));
    if (selectedKind === "new" && selectedNewIndex === idx) {
      setSelectedNewIndex(0);
      if (newFiles.length - 1 === 0) {
        setSelectedKind(existingFileIds.length ? "existing" : null);
      }
    }
  };

  const toggleDeleteExisting = (fid: string) => {
    setDeleteSet((prev) => {
      const next = new Set(prev);
      if (next.has(fid)) next.delete(fid);
      else next.add(fid);
      return next;
    });
  };

  const onSave = async () => {
    try {
      let employeeId = "";
      let systemRoleName = "User";
      // try {
      //   employeeId = sessionStorage.getItem("employeeId") || "";
      //   systemRoleName = sessionStorage.getItem("systemRole") || "User";
      // } catch {}
      try {
        const encryptedEmployeeId = sessionStorage.getItem("employeeId") || "";
        employeeId = encryptedEmployeeId
          ? await decryptData(encryptedEmployeeId)
          : "";

        systemRoleName =
          sessionStorage.getItem("systemRole") ||
          sessionStorage.getItem("systemRoleName") ||
          "User";
      } catch (err) {
        console.error("Failed to decrypt employeeId:", err);
        employeeId = "";
        systemRoleName = "User";
      }

      // 1) Upload all *new* files in a single call.
      //    IMPORTANT: only send { taskId } in the JSON part.
      //    DO NOT send attachmentFileIds here; backend will append automatically.
      if (newFiles.length > 0) {
        await taskService.updateTaskMultipart(
          taskId,
          { taskId }, // only taskId
          newFiles, // array of Files (your service now uses "attachment" field)
          employeeId,
          systemRoleName
        );
      }

      // 2) Deletions (replace with kept list) in a separate call
      if (deleteSet.size > 0) {
        // Always fetch the latest after uploads
        const refreshed = await taskService.getTaskEntityByShortId(taskId);
        const currentIds: string[] = Array.isArray(refreshed?.attachmentFileIds)
          ? refreshed.attachmentFileIds
          : [];

        const keptIds = currentIds.filter((id) => !deleteSet.has(id));

        await taskService.updateTaskPartial(
          { taskId, attachmentFileIds: keptIds }, // replace with kept
          employeeId,
          systemRoleName
        );
      }

      showToast("success", "Attachments updated");
      setNewFiles([]);
      setDeleteSet(new Set());
      onChanged?.(); // parent refresh (TaskDetailsPage will reload task)
      onClose();
    } catch (e: any) {
      // showToast(
      //   "error",
      //   e?.response?.data?.message || e?.message || "Update failed"
      // );
      const err = e as ApiError;
      showToast("error", formatErrorForToast(err, "Update failed"));
    }
  };

  if (!open) return null;

  const directExistingUrl = selectedExistingFileId
    ? taskService.getAttachmentUrl(taskId, selectedExistingFileId)
    : null;

  const downloadBlob = (blob: Blob, filename: string) => {
    const link = document.createElement("a");
    const objUrl = URL.createObjectURL(blob);
    link.href = objUrl;
    link.download = filename || "download";
    link.style.display = "none";
    document.body.appendChild(link);
    // Some Safari/Firefox cases may need setAttribute as well
    link.setAttribute("download", link.download);
    link.click();
    // Cleanup
    document.body.removeChild(link);
    URL.revokeObjectURL(objUrl);
  };

  const downloadExisting = async () => {
    if (!selectedExistingFileId) return;
    try {
      const url = taskService.getAttachmentUrl(taskId, selectedExistingFileId);

      // Get blob (same as your preview fetch) + headers for name
      const res = await axios.get(url, {
        responseType: "blob",
        withCredentials: true,
      });

      const headerName =
        res.headers["filename"] ||
        res.headers["x-filename"] ||
        parseContentDispositionFilename(res.headers["content-disposition"]) ||
        "";

      // const fallbackName =
      //   existingFilenames[selectedExistingFileId] ||
      //   headerName ||
      //   selectedExistingFileId; // fallback to id if nothing available
      const fallbackName =
        existingMeta?.[selectedExistingFileId]?.fileName ||
        headerName ||
        selectedExistingFileId;

      const blob = res.data as Blob;
      downloadBlob(blob, fallbackName);
    } catch (e: any) {
      // showToast(
      //   "error",
      //   e?.response?.data?.message || e?.message || "Download failed"
      // );
      const err = e as ApiError;
      showToast("error", formatErrorForToast(err, "Update failed"));
    }
  };

  const downloadNew = () => {
    if (!selectedNew) return;
    try {
      // For local files, the File object itself is a Blob
      const blob = selectedNew;
      const name = selectedNew.name || "file";
      downloadBlob(blob, name);
    } catch (e: any) {
      showToast("error", e?.message || "Download failed");
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40">
      <div className="w-[1000px] max-w-[95vw] rounded-xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <div className="text-base font-semibold text-slate-900">
            Attachments
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-slate-600 hover:bg-slate-100"
            title="Close"
          >
            ✕
          </button>
        </div>

        <div className="h-[74vh] grid grid-cols-12">
          {/* Left: existing + add new */}
          <div className="col-span-5 border-r border-slate-200 p-3 overflow-y-auto">
            <div className="text-xs uppercase tracking-wide text-slate-500 mb-2">
              Existing ({existingFileIds.length})
            </div>

            {existingFileIds.length === 0 ? (
              <div className="text-slate-500 text-sm">No existing files.</div>
            ) : (
              <div className="space-y-2">
                {existingFileIds.map((fid, i) => {
                  const active =
                    selectedKind === "existing" && i === selectedExistingIndex;
                  const marked = deleteSet.has(fid);
                  return (
                    <div
                      key={fid}
                      className={[
                        "group rounded-md border px-3 py-2",
                        active
                          ? "border-sky-300 bg-sky-50"
                          : "border-slate-200 hover:bg-slate-50",
                      ].join(" ")}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          className="min-w-0 text-left inline-flex items-center gap-2"
                          onClick={() => {
                            setSelectedKind("existing");
                            setSelectedExistingIndex(i);
                          }}
                          title={fid}
                        >
                          <FileText className="h-4 w-4 text-slate-500" />
                          {/* <div className="truncate text-sm text-slate-800">
                            {fid}
                          </div> */}
                          {/* <div className="truncate text-sm text-slate-800">
                            {existingFilenames[fid] || fid}
                          </div> */}
                          <div className="truncate text-sm text-slate-800 cursor-pointer">
                            {existingMeta?.[fid]?.fileName || fid}
                          </div>
                        </button>

                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => toggleDeleteExisting(fid)}
                            className={[
                              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px]",
                              marked
                                ? "ring-1 ring-rose-500 text-white bg-rose-600 cursor-pointer"
                                : "ring-1 ring-rose-300 text-rose-700 hover:bg-rose-50 cursor-pointer",
                            ].join(" ")}
                            title={marked ? "Undo remove" : "Remove"}
                          >
                            <Trash2 className="h-3 w-3" />
                            {marked ? "Removed" : "Remove"}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Add new */}
            {/* <div className="mt-4 text-xs uppercase tracking-wide text-slate-500 mb-1">
              Add new
            </div>
            <input
              ref={inputRef}
              type="file"
              multiple
              accept=".pdf,.docx,.png,.jpg,.jpeg"
              onChange={(e) => {
                const list = Array.from(e.target.files || []);
                if (list.length) onAddLocalFiles(list);
                if (inputRef.current) inputRef.current.value = "";
              }}
              className="block w-full text-sm text-slate-900 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-slate-100 file:text-slate-900 hover:file:bg-slate-200"
            /> */}
            {/* Add new */}
            {/* {canEdit && ( // ⬅gate the whole add-new section
              <>
                <div className="mt-4 text-xs uppercase tracking-wide text-slate-500 mb-1">
                  Add new
                </div>
                <input
                  ref={inputRef}
                  type="file"
                  multiple
                  accept=".pdf,.docx,.png,.jpg,.jpeg"
                  onChange={(e) => {
                    const list = Array.from(e.target.files || []);
                    if (list.length) onAddLocalFiles(list);
                    if (inputRef.current) inputRef.current.value = "";
                  }}
                  className="block w-full text-sm text-slate-900 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-slate-100 file:text-slate-900 hover:file:bg-slate-200"
                />
              </>
            )} */}
            {canEdit && (
              <>
                <div className="mt-4 text-xs uppercase tracking-wide text-slate-500 mb-1">
                  Add new
                </div>
                <input
                  ref={inputRef}
                  type="file"
                  multiple
                  accept={accept || ".pdf,.docx,.png,.jpg,.jpeg"} // fallback if not provided
                  onChange={(e) => {
                    const list = Array.from(e.target.files || []);
                    if (list.length) onAddLocalFiles(list);
                    if (inputRef.current) inputRef.current.value = "";
                  }}
                  className="block w-full text-sm text-slate-900 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-slate-100 file:text-slate-900 hover:file:bg-slate-200 cursor-pointer"
                />
                {/* NEW: helper text like Create Task */}
                {helperText ? (
                  <div className="mt-1 text-xs text-slate-500">
                    {helperText}
                  </div>
                ) : null}
              </>
            )}

            {newFiles.length > 0 && (
              <div className="mt-2 space-y-2">
                {newFiles.map((f, i) => {
                  const active =
                    selectedKind === "new" && i === selectedNewIndex;
                  return (
                    <div
                      key={`${f.name}-${i}`}
                      className={[
                        "group rounded-md border px-3 py-2",
                        active
                          ? "border-sky-300 bg-sky-50"
                          : "border-slate-200 hover:bg-slate-50",
                      ].join(" ")}
                    >
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          className="min-w-0 text-left"
                          onClick={() => {
                            setSelectedKind("new");
                            setSelectedNewIndex(i);
                          }}
                          title={f.name}
                        >
                          <div className="truncate text-sm text-slate-800">
                            {f.name}
                          </div>
                          <div className="text-xs text-slate-500">
                            {formatBytesDecimal(f.size)} · {f.type || "unknown"}
                          </div>
                        </button>
                        {/* <div className="flex items-center gap-2">
                          <button
                            className="rounded px-2 py-1 text-xs ring-1 ring-slate-300 text-slate-700 hover:bg-slate-50"
                            onClick={() => {
                              setSelectedKind("new");
                              setSelectedNewIndex(i);
                            }}
                          >
                            Preview
                          </button>
                          <button
                            className="rounded px-2 py-1 text-xs ring-1 ring-rose-300 text-rose-700 hover:bg-rose-50"
                            onClick={() => removeLocalAt(i)}
                          >
                            Remove
                          </button>
                        </div> */}
                        <div className="flex items-center gap-2">
                          <button
                            className="rounded px-2 py-1 text-xs ring-1 ring-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
                            onClick={() => {
                              setSelectedKind("new");
                              setSelectedNewIndex(i);
                            }}
                          >
                            Preview
                          </button>

                          {canEdit && ( // gate remove for new files
                            <button
                              className="rounded px-2 py-1 text-xs ring-1 ring-rose-300 text-rose-700 hover:bg-rose-50 cursor-pointer"
                              onClick={() => removeLocalAt(i)}
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: preview */}
          <div className="col-span-7 flex flex-col min-h-0">
            <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2">
              {/* <div className="truncate text-sm font-medium text-slate-800">
                {selectedKind === "existing"
                  ? selectedExistingFileId || "Preview"
                  : selectedKind === "new"
                  ? selectedNew?.name || "Preview"
                  : "Preview"}
              </div> */}
              <div className="truncate text-sm font-medium text-slate-800">
                {selectedKind === "existing"
                  ? selectedExistingFileId
                    ? // ? existingFilenames[selectedExistingFileId] ||
                      //   selectedExistingFileId
                      existingMeta?.[selectedExistingFileId]?.fileName ||
                      selectedExistingFileId
                    : "Preview"
                  : selectedKind === "new"
                  ? selectedNew?.name || "Preview"
                  : "Preview"}
              </div>

              {/* Download button (right top) */}
              {/* {selectedKind === "existing" &&
                selectedExistingFileId &&
                directExistingUrl && (
                  <a
                    href={directExistingUrl}
                    download={selectedExistingFileId}
                    className="rounded-md px-3 py-1.5 text-xs ring-1 ring-slate-300 text-slate-700 hover:bg-slate-50"
                  >
                    Download
                  </a>
                )}
              {selectedKind === "new" && selectedNew && localObjectUrl && (
                <a
                  href={localObjectUrl}
                  download={selectedNew.name}
                  className="rounded-md px-3 py-1.5 text-xs ring-1 ring-slate-300 text-slate-700 hover:bg-slate-50"
                >
                  Download
                </a>
              )} */}
              {/* Download button (right top) */}
              {selectedKind === "existing" && selectedExistingFileId && (
                <button
                  type="button"
                  onClick={downloadExisting}
                  className="rounded-md px-3 py-1.5 text-xs ring-1 ring-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Download
                </button>
              )}

              {selectedKind === "new" && selectedNew && (
                <button
                  type="button"
                  onClick={downloadNew}
                  className="rounded-md px-3 py-1.5 text-xs ring-1 ring-slate-300 text-slate-700 hover:bg-slate-50"
                >
                  Download
                </button>
              )}
            </div>

            <div className="flex-1 min-h-0">
              <div className="w-full h-full min-h-[60vh]">
                {selectedKind === "existing" && selectedExistingFileId ? (
                  previewLoading ? (
                    <div className="h-full w-full flex items-center justify-center text-slate-500">
                      Loading preview…
                    </div>
                  ) : previewUrl ? (
                    isImageType(previewMime) ? (
                      <div className="h-full w-full flex items-center justify-center bg-slate-50">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={previewUrl}
                          alt={selectedExistingFileId}
                          className="max-h-[70vh] max-w-full object-contain"
                        />
                      </div>
                    ) : isPdfType(previewMime) ? (
                      <iframe
                        src={previewUrl}
                        className="w-full h-full border-0"
                        title={selectedExistingFileId}
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-slate-600 px-6 text-center">
                        No inline preview available. Use{" "}
                        <strong className="mx-1">Download</strong>.
                      </div>
                    )
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-slate-500">
                      No preview available
                    </div>
                  )
                ) : selectedKind === "new" && selectedNew ? (
                  selectedNew.type && isImageType(selectedNew.type) ? (
                    <div className="h-full w-full flex items-center justify-center bg-slate-50">
                      {localObjectUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={localObjectUrl}
                          alt={selectedNew.name}
                          className="max-h-[70vh] max-w-full object-contain"
                        />
                      ) : (
                        <div className="text-slate-500 text-sm">
                          Preparing preview…
                        </div>
                      )}
                    </div>
                  ) : selectedNew.type && isPdfType(selectedNew.type) ? (
                    localObjectUrl ? (
                      <iframe
                        src={localObjectUrl}
                        className="w-full h-full border-0"
                        title={selectedNew.name}
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-slate-500">
                        Preparing preview…
                      </div>
                    )
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-slate-600">
                      Preview not available. Will upload on Save.
                    </div>
                  )
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-slate-500">
                    Select a file to preview
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        {/* <div className="border-t border-slate-200 px-4 py-3 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-md px-3 py-1.5 text-sm ring-1 ring-slate-300 text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            onClick={onSave}
            className="rounded-md px-3 py-1.5 text-sm bg-sky-600 text-white hover:bg-sky-700"
          >
            Save (Upload {newFiles.length || 0}
            {deleteSet.size ? `, Remove ${deleteSet.size}` : ""})
          </button>
        </div> */}
        <div className="border-t border-slate-200 px-4 py-3 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-md px-3 py-1.5 text-sm ring-1 ring-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>

          {canEdit && ( //gate Save
            <button
              onClick={onSave}
              className="rounded-md px-3 py-1.5 text-sm bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
            >
              Save (Upload {newFiles.length || 0}
              {deleteSet.size ? `, Remove ${deleteSet.size}` : ""})
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
