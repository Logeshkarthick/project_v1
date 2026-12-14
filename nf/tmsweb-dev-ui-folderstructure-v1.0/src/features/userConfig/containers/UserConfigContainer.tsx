"use client";
// src/features/userConfig/containers/UserConfigContainer.tsx
// Previously: UserSpecificConfiguration.tsx

import { useUserConfig } from "../hooks/useUserConfig";

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ message, type, onClose }: { message: string; type: "success" | "error"; onClose: () => void }) {
  return (
    <div className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3 rounded-xl shadow-lg text-sm font-medium transition-all duration-300 ${
      type === "success" ? "bg-white border border-green-200 text-green-700" : "bg-white border border-red-200 text-red-600"
    }`}>
      {type === "success" ? (
        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-green-100 text-green-600 text-xs">✓</span>
      ) : (
        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-red-100 text-red-500 text-xs">✕</span>
      )}
      {message}
      <button onClick={onClose} className="ml-2 text-gray-400 hover:text-gray-600 text-base leading-none">×</button>
    </div>
  );
}

// ─── UnsavedChangesModal ──────────────────────────────────────────────────────
function UnsavedChangesModal({ onYes, onNo }: { onYes: () => void; onNo: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-[2px]">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden">
        <div className="px-6 pt-6 pb-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-9 h-9 rounded-full bg-amber-50 flex items-center justify-center">
              <svg className="w-5 h-5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Unsaved Changes</h3>
              <p className="mt-1 text-sm text-gray-500 leading-relaxed">
                Are you sure you want to leave this page? Changes you made will not be saved.
              </p>
            </div>
          </div>
        </div>
        <div className="px-6 pb-6 flex gap-3 justify-end">
          <button onClick={onNo} className="px-5 py-2 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors">No</button>
          <button onClick={onYes} className="px-5 py-2 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-full transition-colors">Yes, Leave</button>
        </div>
      </div>
    </div>
  );
}

// ─── Container ────────────────────────────────────────────────────────────────
export default function UserConfigContainer() {
  const {
    days, isDirty, isLoading, isSaving,
    showUnsavedModal, toast, inputRef,
    handleDaysChange, handleSave,
    handleCancelClick, handleUnsavedYes, handleUnsavedNo,
    dismissToast,
  } = useUserConfig();

  const renderInfoBanner = () => {
    if (days === 0) {
      return (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-gray-50 border border-gray-200 px-4 py-3">
          <svg className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <circle cx="12" cy="12" r="10" /><path strokeLinecap="round" d="M12 8v4m0 4h.01" />
          </svg>
          <p className="text-xs text-gray-500 leading-relaxed">
            <span className="font-semibold text-gray-700">Zero days (0)</span> means complete restriction —
            time logging, issue creation, and issue editing are all blocked as soon as a project is deactivated.
          </p>
        </div>
      );
    }
    return (
      <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-blue-50 border border-blue-100 px-4 py-3">
        <svg className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <circle cx="12" cy="12" r="10" /><path strokeLinecap="round" d="M12 8v4m0 4h.01" />
        </svg>
        <p className="text-xs text-blue-700 leading-relaxed">
          Deactivated projects will remain visible for{" "}
          <span className="font-semibold">{days} day{days !== 1 ? "s" : ""}</span> after project closure.
          Users can log time against existing issues during this window. A banner will notify users of the
          approaching deadline, and all access is restricted once the window expires.
        </p>
      </div>
    );
  };

  return (
    <>
      {showUnsavedModal && <UnsavedChangesModal onYes={handleUnsavedYes} onNo={handleUnsavedNo} />}
      {toast && <Toast message={toast.message} type={toast.type} onClose={dismissToast} />}

      <div className="w-full">
        {isLoading ? (
          <div className="flex items-center gap-2 py-6 text-sm text-gray-400">
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
            </svg>
            Loading configuration…
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-sm text-gray-700 font-normal whitespace-nowrap">
                Allow project visibility after project completion for
              </label>
              <input
                ref={inputRef}
                type="number"
                min={0}
                value={days}
                onChange={handleDaysChange}
                className="w-16 h-9 text-center text-sm font-medium text-gray-800 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
              />
              <div className="relative">
                <select disabled className="appearance-none h-9 pl-3 pr-8 text-sm text-gray-700 bg-white border border-gray-300 rounded-lg cursor-default">
                  <option value="days">days</option>
                </select>
                <svg className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>

            {renderInfoBanner()}

            <div className="my-6 border-t border-gray-100" />

            <div className="flex items-center gap-3">
              <button
                onClick={handleCancelClick}
                disabled={!isDirty}
                className={`px-6 py-2 text-sm font-medium rounded-full border transition-all duration-150 ${
                  isDirty ? "border-gray-300 text-gray-600 hover:bg-gray-50 cursor-pointer" : "border-gray-200 text-gray-300 cursor-not-allowed"
                }`}
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={!isDirty || isSaving}
                className={`px-6 py-2 text-sm font-medium rounded-full text-white transition-all duration-150 flex items-center gap-2 ${
                  isDirty && !isSaving ? "bg-[#3B6FE8] hover:bg-[#2f5ed0] cursor-pointer shadow-sm" : "bg-[#3B6FE8]/40 cursor-not-allowed"
                }`}
              >
                {isSaving && (
                  <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                  </svg>
                )}
                {isSaving ? "Saving…" : "Save"}
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
