// "use client";

// import React, { useEffect, useRef, useState } from "react";

// function isImageContentType(ct: string) {
//   return /^image\//i.test(ct);
// }
// function isPdfContentType(ct: string) {
//   return /^application\/pdf$/i.test(ct);
// }
// function isPdfByName(name?: string) {
//   return !!name && /\.pdf$/i.test(name);
// }
// function isImageByName(name?: string) {
//   return !!name && /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(name);
// }

// export function PreviewAttachmentModal({
//   open,
//   onClose,
//   files,
//   onAddFiles,
//   onRemoveFile,
// }: {
//   open: boolean;
//   onClose: () => void;
//   files: File[];
//   onAddFiles: (files: File[]) => void;
//   onRemoveFile: (index: number) => void;
// }) {
//   const inputRef = useRef<HTMLInputElement | null>(null);
//   const [selectedIndex, setSelectedIndex] = useState<number>(0);
//   const [objectUrl, setObjectUrl] = useState<string | null>(null);

//   // When the modal opens or files change, ensure a valid selection
//   useEffect(() => {
//     if (!open) return;
//     if (files.length === 0) {
//       setSelectedIndex(0);
//       // Clear any previous object URL
//       if (objectUrl) {
//         URL.revokeObjectURL(objectUrl);
//         setObjectUrl(null);
//       }
//       return;
//     }
//     setSelectedIndex((prev) => (prev < files.length ? prev : 0));
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [open, files.length]);

//   // Build/revoke preview object URL for selected file
//   useEffect(() => {
//     if (!open || files.length === 0) {
//       if (objectUrl) {
//         URL.revokeObjectURL(objectUrl);
//         setObjectUrl(null);
//       }
//       return;
//     }
//     const f = files[selectedIndex];
//     if (!f) {
//       if (objectUrl) {
//         URL.revokeObjectURL(objectUrl);
//         setObjectUrl(null);
//       }
//       return;
//     }

//     // Create new URL for the selected file
//     const url = URL.createObjectURL(f);
//     // Revoke previous if exists before updating
//     if (objectUrl && objectUrl !== url) {
//       URL.revokeObjectURL(objectUrl);
//     }
//     setObjectUrl(url);

//     // Cleanup when selectedIndex/files/open changes or on unmount
//     return () => {
//       URL.revokeObjectURL(url);
//     };
//     // We intentionally exclude objectUrl from deps to avoid double-revokes
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [open, selectedIndex, files]);

//   if (!open) return null;

//   const file = files[selectedIndex];
//   const ct = (file?.type || "").toLowerCase();
//   // Sometimes File.type can be empty (e.g., dragged files on some browsers).
//   // Use name-based fallback in that case.
//   const previewIsImage = file
//     ? isImageContentType(ct) || (!ct && isImageByName(file.name))
//     : false;
//   const previewIsPdf = file
//     ? isPdfContentType(ct) || (!ct && isPdfByName(file.name))
//     : false;

//   return (
//     <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40">
//       <div className="w-[1000px] max-w-[95vw] rounded-xl bg-white shadow-xl">
//         {/* Header */}
//         <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
//           <div className="text-base font-semibold text-slate-900">
//             Attachments
//           </div>
//           <button
//             onClick={onClose}
//             className="rounded-md p-1 text-slate-600 hover:bg-slate-100"
//             title="Close"
//           >
//             ✕
//           </button>
//         </div>

//         {/* Body (list + preview) */}
//         <div className="h-[74vh] max-h-[74vh] grid grid-cols-12">
//           {/* Left list */}
//           <div className="col-span-5 border-r border-slate-200 p-3 overflow-y-auto">
//             <div className="flex items-center justify-between mb-2">
//               <div className="text-xs uppercase tracking-wide text-slate-500">
//                 Pending Upload
//               </div>
//               <div className="text-xs text-slate-500">
//                 {files.length} file(s)
//               </div>
//             </div>

//             {files.length === 0 ? (
//               <div className="text-slate-500 text-sm">
//                 No files selected yet.
//               </div>
//             ) : (
//               <div className="space-y-2">
//                 {files.map((f, i) => {
//                   const active = i === selectedIndex;
//                   return (
//                     <div
//                       key={`${f.name}-${i}`}
//                       className={[
//                         "group flex items-center justify-between rounded-md border px-3 py-2",
//                         active
//                           ? "border-sky-300 bg-sky-50"
//                           : "border-slate-200 hover:bg-slate-50",
//                       ].join(" ")}
//                     >
//                       <button
//                         type="button"
//                         className="min-w-0 text-left"
//                         onClick={() => setSelectedIndex(i)}
//                         title={f.name}
//                       >
//                         <div className="truncate text-sm text-slate-800">
//                           {f.name}
//                         </div>
//                         <div className="text-xs text-slate-500">
//                           {(f.size / 1024).toFixed(1)} KB &middot;{" "}
//                           {f.type || "unknown"}
//                         </div>
//                       </button>
//                       <div className="flex items-center gap-2">
//                         <button
//                           className="rounded px-2 py-1 text-xs ring-1 ring-slate-300 text-slate-700 hover:bg-slate-100"
//                           onClick={() => setSelectedIndex(i)}
//                         >
//                           Preview
//                         </button>
//                         <button
//                           className="rounded px-2 py-1 text-xs ring-1 ring-rose-300 text-rose-700 hover:bg-rose-50"
//                           onClick={() => onRemoveFile(i)}
//                         >
//                           Remove
//                         </button>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>
//             )}

//             {/* Picker */}
//             <div className="mt-4">
//               <label className="text-slate-700 text-sm font-medium">
//                 Add files
//               </label>
//               <input
//                 ref={inputRef}
//                 type="file"
//                 multiple
//                 accept=".pdf,.docx,.png,.jpg,.jpeg"
//                 onChange={(e) => {
//                   const list = Array.from(e.target.files || []);
//                   if (list.length) onAddFiles(list);
//                   if (inputRef.current) inputRef.current.value = "";
//                 }}
//                 className="mt-1 block w-full text-sm text-slate-900 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-slate-100 file:text-slate-900 hover:file:bg-slate-200"
//               />
//               <div className="text-xs text-slate-500 mt-1">
//                 Allowed: .pdf, .docx, .png, .jpg, .jpeg
//               </div>
//             </div>
//           </div>

//           {/* Right preview */}
//           <div className="col-span-7 flex flex-col min-h-0">
//             <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2">
//               <div
//                 className="truncate text-sm font-medium text-slate-800"
//                 title={file?.name || "Preview"}
//               >
//                 {file?.name || "Preview"}
//               </div>
//               {objectUrl && (
//                 <a
//                   href={objectUrl}
//                   download={file?.name || "attachment"}
//                   className="rounded-md px-3 py-1.5 text-xs ring-1 ring-slate-300 text-slate-700 hover:bg-slate-50"
//                 >
//                   Download
//                 </a>
//               )}
//             </div>

//             <div className="flex-1 min-h-0">
//               <div className="w-full h-full min-h-[60vh]">
//                 {!file ? (
//                   <div className="h-full w-full flex items-center justify-center text-slate-500">
//                     Select a file to preview
//                   </div>
//                 ) : previewIsImage ? (
//                   <div className="h-full w-full flex items-center justify-center bg-slate-50">
//                     {/* Only render <img> when objectUrl exists */}
//                     {objectUrl ? (
//                       // eslint-disable-next-line @next/next/no-img-element
//                       <img
//                         src={objectUrl}
//                         alt={file.name}
//                         className="max-h-[70vh] max-w-full object-contain"
//                       />
//                     ) : (
//                       <div className="text-slate-500 text-sm">
//                         Preparing preview…
//                       </div>
//                     )}
//                   </div>
//                 ) : previewIsPdf ? (
//                   // Only render iframe when objectUrl exists
//                   objectUrl ? (
//                     <iframe
//                       src={objectUrl}
//                       className="w-full h-full border-0"
//                       title={file.name}
//                     />
//                   ) : (
//                     <div className="h-full w-full flex items-center justify-center text-slate-500">
//                       Preparing preview…
//                     </div>
//                   )
//                 ) : (
//                   <div className="h-full w-full flex flex-col items-center justify-center text-slate-600 px-6 text-center">
//                     <div className="font-medium">{file.name}</div>
//                     <div className="text-xs mt-1">
//                       {ct || "application/octet-stream"}
//                     </div>
//                     <div className="text-xs mt-4">
//                       Preview not available. You can download and open it
//                       locally. This file will be uploaded on Save.
//                     </div>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Footer */}
//         <div className="border-t border-slate-200 px-4 py-3 flex items-center justify-end gap-2">
//           <button
//             onClick={onClose}
//             className="rounded-md px-3 py-1.5 text-sm ring-1 ring-slate-300 text-slate-700 hover:bg-slate-50"
//           >
//             Close
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

// PreviewAttachmentModal.tsx

"use client";

import React, { useEffect, useRef, useState } from "react";

function isImageContentType(ct: string) {
  return /^image\//i.test(ct);
}
function isPdfContentType(ct: string) {
  return /^application\/pdf$/i.test(ct);
}
function isPdfByName(name?: string) {
  return !!name && /\.pdf$/i.test(name);
}
function isImageByName(name?: string) {
  return !!name && /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(name);
}

export function PreviewAttachmentModal({
  open,
  onClose,
  files,
  onAddFiles,
  onRemoveFile,
  // NEW ↓↓↓
  accept,
  helperText,
}: {
  open: boolean;
  onClose: () => void;
  files: File[];
  onAddFiles: (files: File[]) => void;
  onRemoveFile: (index: number) => void;
  // NEW ↓↓↓
  accept?: string; // e.g. ".jpg,.png,.pdf"
  helperText?: React.ReactNode; // e.g. "Allowed: JPG, PNG • Max 20 MB/file • Max 7 files"
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (files.length === 0) {
      setSelectedIndex(0);
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
        setObjectUrl(null);
      }
      return;
    }
    setSelectedIndex((prev) => (prev < files.length ? prev : 0));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, files.length]);

  useEffect(() => {
    if (!open || files.length === 0) {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
        setObjectUrl(null);
      }
      return;
    }
    const f = files[selectedIndex];
    if (!f) {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
        setObjectUrl(null);
      }
      return;
    }

    const url = URL.createObjectURL(f);
    if (objectUrl && objectUrl !== url) {
      URL.revokeObjectURL(objectUrl);
    }
    setObjectUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, selectedIndex, files]);

  if (!open) return null;

  const file = files[selectedIndex];
  const ct = (file?.type || "").toLowerCase();
  const previewIsImage = file
    ? isImageContentType(ct) || (!ct && isImageByName(file.name))
    : false;
  const previewIsPdf = file
    ? isPdfContentType(ct) || (!ct && isPdfByName(file.name))
    : false;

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

        {/* Body */}
        <div className="h-[74vh] max-h-[74vh] grid grid-cols-12">
          {/* Left list */}
          <div className="col-span-5 border-r border-slate-200 p-3 overflow-y-auto">
            <div className="flex items-center justify-between mb-2">
              <div className="text-xs uppercase tracking-wide text-slate-500">
                Pending Upload
              </div>
              <div className="text-xs text-slate-500">
                {files.length} file(s)
              </div>
            </div>

            {files.length === 0 ? (
              <div className="text-slate-500 text-sm">
                No files selected yet.
              </div>
            ) : (
              <div className="space-y-2">
                {files.map((f, i) => {
                  const active = i === selectedIndex;
                  return (
                    <div
                      // key={`${f.name}-${f.lastModified}`}
                      key={`${f.name}-${f.lastModified}-${i}`}
                      className={[
                        "group flex items-center justify-between rounded-md border px-3 py-2",
                        active
                          ? "border-sky-300 bg-sky-50"
                          : "border-slate-200 hover:bg-slate-50",
                      ].join(" ")}
                    >
                      <button
                        type="button"
                        className="min-w-0 text-left"
                        onClick={() => setSelectedIndex(i)}
                        title={f.name}
                      >
                        <div className="truncate text-sm text-slate-800">
                          {f.name}
                        </div>
                        <div className="text-xs text-slate-500">
                          {(f.size / 1024).toFixed(1)} KB &middot;{" "}
                          {f.type || "unknown"}
                        </div>
                      </button>
                      <div className="flex items-center gap-2">
                        <button
                          className="rounded px-2 py-1 text-xs ring-1 ring-slate-300 text-slate-700 hover:bg-slate-100"
                          onClick={() => setSelectedIndex(i)}
                        >
                          Preview
                        </button>
                        <button
                          className="rounded px-2 py-1 text-xs ring-1 ring-rose-300 text-rose-700 hover:bg-rose-50"
                          onClick={() => onRemoveFile(i)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Picker */}
            <div className="mt-4">
              <label className="text-slate-700 text-sm font-medium">
                Add files
              </label>
              <input
                ref={inputRef}
                type="file"
                multiple
                // NEW: dynamic accept from parent (config-driven)
                accept={accept}
                onChange={(e) => {
                  const list = Array.from(e.target.files || []);
                  if (list.length) onAddFiles(list);
                  if (inputRef.current) inputRef.current.value = "";
                }}
                className="mt-1 block w-full text-sm text-slate-900 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-slate-100 file:text-slate-900 hover:file:bg-slate-200"
              />
              {/* NEW: dynamic helper text */}
              {helperText && (
                <div className="text-xs text-slate-500 mt-1">{helperText}</div>
              )}
            </div>
          </div>

          {/* Right preview */}
          <div className="col-span-7 flex flex-col min-h-0">
            <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2">
              <div
                className="truncate text-sm font-medium text-slate-800"
                title={file?.name || "Preview"}
              >
                {file?.name || "Preview"}
              </div>
              {objectUrl && (
                <a
                  href={objectUrl}
                  download={file?.name || "attachment"}
                  className="rounded-md px-3 py-1.5 text-xs ring-1 ring-slate-300 text-slate-700 hover:bg-slate-50"
                >
                  Download
                </a>
              )}
            </div>

            <div className="flex-1 min-h-0">
              <div className="w-full h-full min-h-[60vh]">
                {!file ? (
                  <div className="h-full w-full flex items-center justify-center text-slate-500">
                    Select a file to preview
                  </div>
                ) : previewIsImage ? (
                  <div className="h-full w-full flex items-center justify-center bg-slate-50">
                    {objectUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={objectUrl}
                        alt={file.name}
                        className="max-h-[70vh] max-w-full object-contain"
                      />
                    ) : (
                      <div className="text-slate-500 text-sm">
                        Preparing preview…
                      </div>
                    )}
                  </div>
                ) : previewIsPdf ? (
                  objectUrl ? (
                    <iframe
                      src={objectUrl}
                      className="w-full h-full border-0"
                      title={file.name}
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-slate-500">
                      Preparing preview…
                    </div>
                  )
                ) : (
                  <div className="h-full w-full flex flex-col items-center justify-center text-slate-600 px-6 text-center">
                    <div className="font-medium">{file.name}</div>
                    <div className="text-xs mt-1">
                      {ct || "application/octet-stream"}
                    </div>
                    <div className="text-xs mt-4">
                      Preview not available. You can download and open it
                      locally. This file will be uploaded on Save.
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 px-4 py-3 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-md px-3 py-1.5 text-sm ring-1 ring-slate-300 text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
