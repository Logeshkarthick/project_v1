'use client';
import React, { useRef } from 'react';
import { Paperclip } from 'lucide-react';
import { ConfigCreateRequestDTO, ValidationErrors } from '../types/config';
import { FILE_TYPES, FileType } from '../constants/filetypes';

interface AttachmentSectionProps {
  formData: ConfigCreateRequestDTO;
  setFormData: React.Dispatch<React.SetStateAction<ConfigCreateRequestDTO>>;
  selectedFileTypes: FileType[];
  dropdownOpen: boolean;
  setDropdownOpen: (open: boolean) => void;
  validationErrors: ValidationErrors;
  isReadOnly: boolean;
  isAttachmentEditable: boolean;
  onNumberChange: (value: string, setter: (num: number) => void, field: string, max?: number) => void;
  onToggleFileType: (type: FileType) => void;
}

export default function AttachmentSection({
  formData,
  setFormData,
  selectedFileTypes,
  dropdownOpen,
  setDropdownOpen,
  validationErrors,
  isReadOnly,
  isAttachmentEditable,
  onNumberChange,
  onToggleFileType,
}: AttachmentSectionProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const rowCls = "grid grid-cols-[170px_1fr] items-start gap-3";
  const inputCls = "border rounded px-2 py-1 w-full bg-white disabled:bg-gray-100 text-xs h-7";
  const errorCls = "text-red-500 text-[10px] mt-1";

  return (
    <div className="bg-gray-100 rounded-lg p-3 space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Paperclip className="w-4 h-4 text-gray-600" />
          <h2 className="font-semibold text-gray-800 text-xs">Default Attachment Limit</h2>
        </div>
        <label className="relative inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={formData.attachmentLimitConfig.attachmentLimitEnabled}
            onChange={(e) => {
              setFormData({
                ...formData,
                attachmentLimitConfig: {
                  ...formData.attachmentLimitConfig,
                  attachmentLimitEnabled: e.target.checked,
                },
              });
            }}
            disabled={isReadOnly}
            className="sr-only peer"
          />
          <div className="relative w-9 h-5 bg-gray-300 rounded-full peer-checked:bg-blue-500 transition">
            <div
              className={`absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                formData.attachmentLimitConfig.attachmentLimitEnabled ? "translate-x-4" : ""
              }`}
            ></div>
          </div>
          <span className="text-xs font-medium text-gray-700 w-12">
            {formData.attachmentLimitConfig.attachmentLimitEnabled ? "Enable" : "Disable"}
          </span>
        </label>
      </div>

      <div className={rowCls}>
        <label className="text-xs font-medium text-gray-700 leading-7">Max attach Issue/SubIssue</label>
        <div>
          <input
            type="number"
            step="1"
            min="0"
            max="15"
            disabled={!isAttachmentEditable}
            value={formData.attachmentLimitConfig.maxAttachmentPerIssueAndSubIssue === 0 ? "" : formData.attachmentLimitConfig.maxAttachmentPerIssueAndSubIssue}
            onChange={(e) => {
              onNumberChange(
                e.target.value,
                (numValue) =>
                  setFormData((f) => ({
                    ...f,
                    attachmentLimitConfig: {
                      ...f.attachmentLimitConfig,
                      maxAttachmentPerIssueAndSubIssue: numValue,
                    },
                  })),
                "maxAttachments",
                15
              );
            }}
            className={`${inputCls} ${validationErrors.maxAttachments ? "border-red-500" : ""}`}
            placeholder="0"
          />
          {validationErrors.maxAttachments && (
            <p className={errorCls}>{validationErrors.maxAttachments}</p>
          )}
        </div>
      </div>

      <div className={rowCls}>
        <label className="text-xs font-medium text-gray-700 leading-7">Max File size/attachment</label>
        <div>
          <div className="flex items-center gap-1">
            <input
              type="number"
              step="1"
              min="0"
              max="25"
              disabled={!isAttachmentEditable}
              value={formData.attachmentLimitConfig.maxFileSizePerAttachment === 0 ? "" : formData.attachmentLimitConfig.maxFileSizePerAttachment}
              onChange={(e) => {
                onNumberChange(
                  e.target.value,
                  (numValue) =>
                    setFormData((f) => ({
                      ...f,
                      attachmentLimitConfig: {
                        ...f.attachmentLimitConfig,
                        maxFileSizePerAttachment: numValue,
                      },
                    })),
                  "maxFileSizePerAttachment"
                );
              }}
              className={`${inputCls} ${validationErrors.maxFileSizePerAttachment ? "border-red-500" : ""}`}
              placeholder="0"
            />
            <span className="text-xs shrink-0">MB</span>
          </div>
          {validationErrors.maxFileSizePerAttachment && (
            <p className={errorCls}>{validationErrors.maxFileSizePerAttachment}</p>
          )}
        </div>
      </div>

      <div className={rowCls}>
        <label className="text-xs font-medium text-gray-700 leading-7">Total attach size/project</label>
        <div>
          <div className="flex items-center gap-1">
            <input
              type="number"
              step="1"
              min="0"
              max="25"
              disabled={!isAttachmentEditable}
              value={formData.attachmentLimitConfig.totalAttachmentSizePerProject === 0 ? "" : formData.attachmentLimitConfig.totalAttachmentSizePerProject}
              onChange={(e) => {
                onNumberChange(
                  e.target.value,
                  (numValue) =>
                    setFormData((f) => ({
                      ...f,
                      attachmentLimitConfig: {
                        ...f.attachmentLimitConfig,
                        totalAttachmentSizePerProject: numValue,
                      },
                    })),
                  "totalAttachmentSizePerProject"
                );
              }}
              className={`${inputCls} ${validationErrors.totalAttachmentSizePerProject ? "border-red-500" : ""}`}
              placeholder="0"
            />
            <span className="text-xs shrink-0">MB</span>
          </div>
          {validationErrors.totalAttachmentSizePerProject && (
            <p className={errorCls}>{validationErrors.totalAttachmentSizePerProject}</p>
          )}
        </div>
      </div>

      <div className={rowCls}>
        <label className="text-xs font-medium text-gray-700 leading-7">Allowed types</label>
        <div>
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              disabled={!isAttachmentEditable}
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className={`border rounded px-2 py-1 w-full bg-white disabled:bg-gray-100 text-xs h-7 text-left flex justify-between items-center gap-1 ${
                validationErrors.allowedFileTypes ? "border-red-500" : ""
              }`}
            >
              <span className="truncate">
                {selectedFileTypes.length === 0 ? "Select types..." : selectedFileTypes.join(", ")}
              </span>
              <svg
                className={`w-3 h-3 shrink-0 transition-transform ${dropdownOpen ? "rotate-180" : ""}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {dropdownOpen && (
              <div className="absolute z-50 mt-1 w-full bg-white border rounded shadow-lg py-1 max-h-40 overflow-y-auto">
                {FILE_TYPES.map((type) => {
                  const isSelected = selectedFileTypes.includes(type);
                  const isDisabled = !isAttachmentEditable;
                  return (
                    <label
                      key={type}
                      className={`flex items-center gap-2 px-3 py-1 hover:bg-gray-50 cursor-pointer text-xs text-gray-700 ${
                        isDisabled ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggleFileType(type)}
                        disabled={isDisabled}
                        className="accent-blue-500"
                      />
                      {type}
                    </label>
                  );
                })}
              </div>
            )}
          </div>
          {validationErrors.allowedFileTypes && (
            <p className={errorCls}>{validationErrors.allowedFileTypes}</p>
          )}
        </div>
      </div>
    </div>
  );
}