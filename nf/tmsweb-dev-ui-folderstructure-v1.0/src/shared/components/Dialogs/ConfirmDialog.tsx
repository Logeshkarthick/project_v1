"use client";

interface ConfirmDialogProps {
    open: boolean;
    title: string;
    message: React.ReactNode;
    confirmLabel?: string;
    cancelLabel?: string;
    confirmVariant?: "danger" | "primary";
    onConfirm: () => void;
    onCancel: () => void;
}

const ConfirmDialog = ({
    open,
    title,
    message,
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    confirmVariant = "primary",
    onConfirm,
    onCancel,
}: ConfirmDialogProps) => {

    if (!open) return null;

    return (
        <>
        <div className="absolute inset-0 z-1 backdrop-blur-[3px] bg-white/40"/>
            <div className="absolute inset-0 z-50 flex items-center justify-center">
                <div className="bg-gray-50 rounded-lg w-full max-w-md p-6 shadow-xl">
                    <h2 className="text-lg font-semibold text-black mb-2 text-left">
                        {title}
                    </h2>

                    <div className="text-sm text-gray-700 mb-6 text-left">
                        {message}
                    </div>

                    <div className="flex justify-end gap-3">
                        <button
                            onClick={onCancel}
                            className="px-4 py-2 text-sm border border-[#0077b6] text-[#0077b6] hover:cursor-pointer rounded-4xl hover:bg-blue-50"
                        >
                            {cancelLabel}
                        </button>

                        <button
                            onClick={onConfirm}
                            className={`px-4 py-2 text-sm text-white border rounded-4xl hover:cursor-pointer ${confirmVariant === "danger"
                                    ? "bg-red-600 border-red-600 hover:bg-red-700"
                                    : "bg-[#0077b6] border-[#0077b6] hover:bg-[#005f8a]"
                                }`}
                        >
                            {confirmLabel}
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ConfirmDialog;

// // ConfirmDialog.tsx
// "use client";

// import React, { useEffect } from "react";
// import { createPortal } from "react-dom";

// interface ConfirmDialogProps {
//   open: boolean;
//   title: string;
//   message: React.ReactNode;
//   confirmLabel?: string;
//   cancelLabel?: string;
//   confirmVariant?: "danger" | "primary";
//   onConfirm: () => void;
//   onCancel: () => void;
// }

// const ConfirmDialog = ({
//   open,
//   title,
//   message,
//   confirmLabel = "Confirm",
//   cancelLabel = "Cancel",
//   confirmVariant = "primary",
//   onConfirm,
//   onCancel,
// }: ConfirmDialogProps) => {
//   // Don’t render anything if closed
//   if (!open) return null;

//   // Lock body scroll while open
//   useEffect(() => {
//     const prev = document.documentElement.style.overflow;
//     document.documentElement.style.overflow = "hidden";
//     return () => {
//       document.documentElement.style.overflow = prev;
//     };
//   }, []);

//   const node = typeof window !== "undefined" ? document.body : null;
//   if (!node) return null;

//   const handleKeyDown = (e: React.KeyboardEvent) => {
//     if (e.key === "Escape") onCancel();
//   };

//   return createPortal(
//     <div
//       className="fixed inset-0 z-[1500]"
//       role="presentation"
//       onKeyDown={handleKeyDown}
//     >
//       {/* Backdrop */}
//       <div
//         className="absolute inset-0 bg-black/30 backdrop-blur-[2px]"
//         onClick={onCancel}
//         aria-hidden="true"
//       />
//       {/* Dialog container */}
//       <div className="absolute inset-0 flex items-center justify-center p-4">
//         <div
//           role="dialog"
//           aria-modal="true"
//           aria-labelledby="confirm-dialog-title"
//           className="bg-gray-50 rounded-xl w-full max-w-md p-6 shadow-2xl relative"
//           onClick={(e) => e.stopPropagation()} // prevent backdrop click
//         >
//           <h2
//             id="confirm-dialog-title"
//             className="text-lg font-semibold text-black mb-2 text-left"
//           >
//             {title}
//           </h2>

//           <div className="text-sm text-gray-700 mb-6 text-left">{message}</div>

//           <div className="flex justify-end gap-3">
//             <button
//               onClick={onCancel}
//               className="px-4 py-2 text-sm border border-[#0077b6] text-[#0077b6] hover:cursor-pointer rounded-2xl hover:bg-blue-50"
//             >
//               {cancelLabel}
//             </button>

//             <button
//               onClick={onConfirm}
//               className={`px-4 py-2 text-sm text-white border rounded-2xl hover:cursor-pointer ${
//                 confirmVariant === "danger"
//                   ? "bg-red-600 border-red-600 hover:bg-red-700"
//                   : "bg-[#0077b6] border-[#0077b6] hover:bg-[#005f8a]"
//               }`}
//             >
//               {confirmLabel}
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>,
//     node
//   );
// };

// export default ConfirmDialog;
