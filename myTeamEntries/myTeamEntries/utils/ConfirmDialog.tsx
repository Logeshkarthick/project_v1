import React from 'react';
import { ConfirmDialogProps } from '../types/myTeamEntries.types';

function ConfirmDialog({
    open,
    title,
    message,
    cancelLabel = "Cancel",
    confirmLabel = "Confirm",
    onCancel,
    onConfirm,
    showReason = false,
    reason = "",
    onReasonChange,
}: ConfirmDialogProps) {
    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
                <div className="p-6">
                    <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
                    <p className="mt-2 text-sm text-slate-600">{message}</p>

                    {showReason && (
                        <div className="mt-4">
                            <label htmlFor="reason" className="block text-sm font-medium text-slate-700 mb-1">
                                Reason <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                id="reason"
                                rows={3}
                                className="w-full rounded-md border border-slate-300 p-2 text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                                value={reason}
                                onChange={(e) => onReasonChange?.(e.target.value)}
                                placeholder="Enter reason for rejection..."
                            />
                        </div>
                    )}

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onCancel}
                            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50"
                        >
                            {cancelLabel}
                        </button>
                        <button
                            type="button"
                            onClick={onConfirm}
                            className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-[#2D71A2] to-[#9193DE] rounded-md hover:opacity-90"
                        >
                            {confirmLabel}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ConfirmDialog;