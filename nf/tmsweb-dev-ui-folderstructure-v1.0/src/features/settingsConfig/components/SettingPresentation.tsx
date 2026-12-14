'use client';
import React from 'react';
import DateTimeSection from './DateTimeSection';  // Make sure this file exists
import ExportSection from './ExportSection';
import AttachmentSection from './AttachmentSection';
import CancelDialog from './CancelDialog';
import { useSettings } from '../hooks/useSettings';

export default function SettingsPresentation() {
  const {
    formData,
    setFormData,
    selectedFileTypes,
    dropdownOpen,
    setDropdownOpen,
    validationErrors,
    dateFormats,
    timeFormats,
    isLoading,
    isLoadingFormats,
    hasExistingData,
    isEditMode,
    setIsEditMode,
    showCancelDialog,
    setShowCancelDialog,
    isReadOnly,
    isExportEditable,
    isAttachmentEditable,
    isSaveEnabled,
    toggleFileType,
    handleSave,
    handleCancel,
    handleNumberChange,
  } = useSettings();

  const onSave = async () => {
    const success = await handleSave();
    if (success) {
      console.log('Save successful');
    }
  };

  const onCancel = () => {
    setShowCancelDialog(true);
  };

  const onConfirmCancel = () => {
    handleCancel();
  };

  if (isLoading) {
    return (
      <div className="h-screen overflow-hidden bg-white flex items-center justify-center">
        <p className="text-sm text-gray-600">Loading configuration…</p>
      </div>
    );
  }

  return (
    <div className="h-screen overflow-hidden bg-white flex flex-col">
      <div className="flex-1 overflow-hidden px-8 pt-6 pb-2 w-full">
        <div className="flex flex-col space-y-3" style={{ maxWidth: 430 }}>
          <DateTimeSection
            formData={formData}
            setFormData={setFormData}
            dateFormats={dateFormats}
            timeFormats={timeFormats}
            isLoadingFormats={isLoadingFormats}
            isReadOnly={isReadOnly}
          />

          <ExportSection
            formData={formData}
            setFormData={setFormData}
            validationErrors={validationErrors}
            isReadOnly={isReadOnly}
            isExportEditable={isExportEditable}
            onNumberChange={handleNumberChange}
          />

          <AttachmentSection
            formData={formData}
            setFormData={setFormData}
            selectedFileTypes={selectedFileTypes}
            dropdownOpen={dropdownOpen}
            setDropdownOpen={setDropdownOpen}
            validationErrors={validationErrors}
            isReadOnly={isReadOnly}
            isAttachmentEditable={isAttachmentEditable}
            onNumberChange={handleNumberChange}
            onToggleFileType={toggleFileType}
          />

          <div className="flex flex-row items-center gap-3 pt-4">
            {isEditMode ? (
              <>
                <button
                  onClick={onCancel}
                  className="border px-6 py-1.5 rounded-full text-[#0077b6] hover:bg-blue-50 text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={onSave}
                  disabled={!isSaveEnabled}
                  className={`px-8 py-1.5 rounded-full text-white text-xs transition-colors ${
                    isSaveEnabled
                      ? "bg-[linear-gradient(#2D71A2,#9193DE)] hover:opacity-90 cursor-pointer"
                      : "bg-gray-400 cursor-not-allowed"
                  }`}
                >
                  Save
                </button>
              </>
            ) : hasExistingData ? (
              <button
                onClick={() => {
                  setIsEditMode(true);
                  setDropdownOpen(false);
                }}
                className="px-8 py-1.5 rounded-full text-white text-xs transition-colors bg-[linear-gradient(#2D71A2,#9193DE)] hover:opacity-90 cursor-pointer"
              >
                Edit
              </button>
            ) : null}
          </div>
        </div>

        <CancelDialog
          isOpen={showCancelDialog}
          onClose={() => setShowCancelDialog(false)}
          onConfirm={onConfirmCancel}
        />
      </div>
    </div>
  );
}