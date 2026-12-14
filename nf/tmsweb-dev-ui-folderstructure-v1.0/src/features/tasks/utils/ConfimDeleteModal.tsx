"use client";

import { DeleteResult } from "../types/taskType";


interface Props {
  deleting: boolean;
  showSuccess: boolean;
  result: DeleteResult | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDeleteModal({
  deleting,
  showSuccess,
  result,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
        <div className="p-5">
          <h3 className="text-lg font-semibold text-red-600">
            Confirm Bulk Delete
          </h3>

          <p className="mt-2 text-sm text-gray-700">
            This action cannot be undone.
          </p>

          {showSuccess && (
            <p className="mt-3 text-sm text-green-600">
                Deleted {result?.okIds.length ?? 0} tasks successfully
            </p>
          )}

          {result?.failed?.length ? (
            <div className="mt-3 rounded-md bg-red-50 p-3 text-sm text-red-800">
              <strong>Failed:</strong>
              <ul className="list-disc pl-4">
                {result.failed.map((f) => (
                  <li key={f.id}>
                    #{f.id} — {f.message}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <div className="flex justify-end gap-2 px-5 pb-5">
          <button onClick={onCancel} className="rounded-md border px-4 py-2">
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={deleting}
            className={`rounded-md px-4 py-2 text-white ${
              deleting ? "bg-gray-400" : "bg-red-600 hover:bg-red-700"
            }`}
          >
            {deleting ? "Deleting..." : "Yes, Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
