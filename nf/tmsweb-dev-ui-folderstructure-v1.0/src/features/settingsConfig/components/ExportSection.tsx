'use client';
import React from 'react';
import { FileOutput } from 'lucide-react';
import { ConfigCreateRequestDTO, ValidationErrors } from '../types/config';

interface ExportSectionProps {
  formData: ConfigCreateRequestDTO;
  setFormData: React.Dispatch<React.SetStateAction<ConfigCreateRequestDTO>>;
  validationErrors: ValidationErrors;
  isReadOnly: boolean;
  isExportEditable: boolean;
  onNumberChange: (value: string, setter: (num: number) => void, field: string, max?: number) => void;
}

export default function ExportSection({
  formData,
  setFormData,
  validationErrors,
  isReadOnly,
  isExportEditable,
  onNumberChange,
}: ExportSectionProps) {
  const rowCls = "grid grid-cols-[170px_1fr] items-start gap-3";
  const inputCls = "border rounded px-2 py-1 w-full bg-white disabled:bg-gray-100 text-xs h-7";
  const errorCls = "text-red-500 text-[10px] mt-1";

  return (
    <div className="bg-gray-100 rounded-lg p-3 space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileOutput className="w-4 h-4 text-gray-600" />
          <h2 className="font-semibold text-gray-800 text-xs">Default Export Limit</h2>
        </div>
        <label className="relative inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={formData.exportConfig.exportLimitEnabled}
            onChange={(e) => {
              setFormData({
                ...formData,
                exportConfig: {
                  ...formData.exportConfig,
                  exportLimitEnabled: e.target.checked,
                },
              });
            }}
            disabled={isReadOnly}
            className="sr-only peer"
          />
          <div className="relative w-9 h-5 bg-gray-300 rounded-full peer-checked:bg-blue-500 transition">
            <div
              className={`absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                formData.exportConfig.exportLimitEnabled ? "translate-x-4" : ""
              }`}
            ></div>
          </div>
          <span className="text-xs font-medium text-gray-700 w-12">
            {formData.exportConfig.exportLimitEnabled ? "Enable" : "Disable"}
          </span>
        </label>
      </div>

      <div className={rowCls}>
        <label className="text-xs font-medium text-gray-700 leading-7">Max records/report</label>
        <div>
          <input
            type="number"
            step="1"
            min="0"
            max="100"
            disabled={!isExportEditable}
            value={formData.exportConfig.maxRecordsPerExport === 0 ? "" : formData.exportConfig.maxRecordsPerExport}
            onChange={(e) => {
              onNumberChange(
                e.target.value,
                (numValue) =>
                  setFormData({
                    ...formData,
                    exportConfig: { ...formData.exportConfig, maxRecordsPerExport: numValue },
                  }),
                "maxRecordsPerExport",
                100
              );
            }}
            className={`${inputCls} ${validationErrors.maxRecordsPerExport ? "border-red-500" : ""}`}
            placeholder="0"
          />
          {validationErrors.maxRecordsPerExport && (
            <p className={errorCls}>{validationErrors.maxRecordsPerExport}</p>
          )}
        </div>
      </div>

      <div className={rowCls}>
        <label className="text-xs font-medium text-gray-700 leading-7">File size limit</label>
        <div>
          <div className="flex items-center gap-1">
            <input
              type="number"
              step="1"
              min="0"
              max="50"
              disabled={!isExportEditable}
              value={formData.exportConfig.maxFileSize === 0 ? "" : formData.exportConfig.maxFileSize}
              onChange={(e) => {
                onNumberChange(
                  e.target.value,
                  (numValue) =>
                    setFormData({
                      ...formData,
                      exportConfig: { ...formData.exportConfig, maxFileSize: numValue },
                    }),
                  "maxFileSize"
                );
              }}
              className={`${inputCls} ${validationErrors.maxFileSize ? "border-red-500" : ""}`}
              placeholder="0"
            />
            <span className="text-xs shrink-0">MB</span>
          </div>
          {validationErrors.maxFileSize && (
            <p className={errorCls}>{validationErrors.maxFileSize}</p>
          )}
        </div>
      </div>
    </div>
  );
}