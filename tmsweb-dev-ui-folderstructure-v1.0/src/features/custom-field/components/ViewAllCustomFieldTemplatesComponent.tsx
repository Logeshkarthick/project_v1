"use client";

import { ChevronLeft } from "lucide-react";
import { ViewAllCustomFieldTemplatesProps } from "../types/viewAllCustomFieldTemplates.types";
import SaveButton from "@/shared/components/Buttons/SaveButton";
import MultiSelectInput from "@/shared/components/Inputs/MultiSelectInput";
import AuditLogPanel from "@/shared/components/Common/AuditLogPanel";

const ViewAllCustomFieldTemplatesComponent = ({
  customFieldOptions,
  templateOptions,
  selectedCustomFields,
  selectedTemplates,
  templateMapping,
  canViewAudit,
  loading,
  serviceName,
  onBack,
  onSave,
  onToggleTemplate,
  onToggleAllTemplates,
  onCustomFieldChange,
  onTemplateChange,
  auditRefreshKey
}: ViewAllCustomFieldTemplatesProps) => {
  
  return (
    <div className="max-w-8xl mx-auto">

      <div className="flex items-center justify-between border-b-3 border-gray-200 pb-4 mb-6">
        <h1 className="flex items-center text-2xl font-bold text-black">
          <ChevronLeft
            className="w-6 h-6 mr-2 cursor-pointer text-gray-700 hover:text-[#0077b6]"
            onClick={onBack}
          />
          Custom Fields - Templates
        </h1>
        <SaveButton onSave={onSave} disableSave={loading} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <MultiSelectInput
          label="Custom Fields"
          options={customFieldOptions}
          selectedIds={selectedCustomFields}
          onChange={onCustomFieldChange}
          placeholder="All Custom Fields"
        />

        <MultiSelectInput
          label="Templates"
          options={templateOptions}
          selectedIds={selectedTemplates}
          onChange={onTemplateChange}
          placeholder="All Templates"
        />
      </div>

      <div className="text-sm text-gray-600 -mt-5">
        Selected Custom Fields: {selectedCustomFields.length} | Selected Templates:{" "}
        {selectedTemplates.length}
      </div>

      <div className="bg-[#ebedf5] p-4 mt-2 rounded-lg">
        <div
          className={`space-y-6 ${canViewAudit ? "max-h-[380px]" : "max-h-[460px]"
            } overflow-y-auto scrollbar-hidden`}
        >
          {customFieldOptions
            .filter(cf => selectedCustomFields.includes(cf.id))
            .map(cf => (
              <div
                key={cf.id}
                className="border rounded-lg p-4 bg-white shadow-sm"
              >
                <div className="flex items-center gap-2 mb-3">
                  <input
                    type="checkbox"
                    checked={selectedTemplates.every(tid =>
                      templateMapping[cf.id]?.includes(tid)
                    )}
                    onChange={e =>
                      onToggleAllTemplates(cf.id, e.target.checked)
                    }
                  />
                  <h2 className="text-md font-semibold text-black">
                    {cf.label}
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {templateOptions
                    .filter(t => selectedTemplates.includes(t.id))
                    .map(template => (
                      <label
                        key={template.id}
                        className="flex items-center gap-2 text-sm text-black cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={
                            templateMapping[cf.id]?.includes(template.id) ??
                            false
                          }
                          onChange={() =>
                            onToggleTemplate(cf.id, template.id)
                          }
                        />
                        {template.label}
                      </label>
                    ))}
                </div>
              </div>
            ))}
        </div>
      </div>

      {canViewAudit && (
        <div className="mt-6">
          <AuditLogPanel
            serviceName={serviceName}
            allowedActions={["UPDATE TEMPLATE MAPPINGS"]}
            refreshKey={auditRefreshKey}
          />
        </div>
      )}
    </div>
  );
};

export default ViewAllCustomFieldTemplatesComponent;