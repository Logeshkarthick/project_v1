'use client';
import React from 'react';

interface CancelDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function CancelDialog({ isOpen, onClose, onConfirm }: CancelDialogProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 backdrop-blur-sm bg-white/30 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md mx-4 shadow-xl">
        <h3 className="text-base font-semibold text-gray-800 mb-3">Confirm Cancellation</h3>
        <p className="text-sm text-gray-600 mb-6">
          Unsaved changes: Are you sure you want to cancel? Changes made will not be saved.
        </p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2 border rounded-full text-gray-700 hover:bg-gray-50 text-sm transition-colors font-medium"
          >
            No
          </button>
          <button
            onClick={onConfirm}
            className="px-5 py-2 rounded-full text-white bg-blue-500 hover:bg-blue-600 text-sm transition-colors font-medium"
          >
            Yes
          </button>
        </div>
      </div>
    </div>
  );
}