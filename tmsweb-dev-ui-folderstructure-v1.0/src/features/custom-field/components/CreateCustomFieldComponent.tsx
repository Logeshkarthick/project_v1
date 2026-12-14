import DynamicConfigRenderer from "@/features/custom-field/utils/DynamicConfigRenderer";
import MappingModal from "@/features/custom-field/utils/MappingModal";
import { ChevronLeft } from "lucide-react";
import type { CreateCustomFieldComponentProps } from "@/features/custom-field/types/createCustomField.types";
import FormActions from "@/shared/components/Buttons/FormActions";
import TextInput from "@/shared/components/Inputs/TextInput";
import SelectInput from "@/shared/components/Inputs/SelectInput";
import MappingInput from "@/shared/components/Inputs/MappingInput";
import TextAreaInput from "@/shared/components/Inputs/TextAreaInput";
import ConfirmDialog from "@/shared/components/Dialogs/ConfirmDialog";

const CreateCustomFieldComponent = ({
  fieldName,
  fieldTypes,
  selectedTypeLabel,
  selectedFieldType,
  config,
  description,
  loading,
  error,
  templates,
  selectedTemplates,
  mappingOpen,
  unsavedConfirmOpen,
  onFieldNameChange,
  onDescriptionChange,
  onConfigChange,
  onBack,
  onSave,
  onCancel,
  onFieldTypeLabelChange,
  onOpenMapping,
  onCloseMapping,
  onSaveMapping,
  onConfirmLeave,
  onCancelLeave,
  disableSave,
  isCopyMode,
  pageDisabled,
}: CreateCustomFieldComponentProps) => {

  return (
    <div className="relative">
      {pageDisabled && (
        <div
          className="fixed inset-0 z-50 cursor-not-allowed"
          aria-hidden="true"
        />
      )}

      <div className={`max-w-8xl mx-auto ${pageDisabled ? "pointer-events-none select-none" : ""}`}>
        <div className="flex items-center justify-between border-b-3 border-gray-200 pb-4 mb-6">
          <h1 className="flex items-center text-2xl font-bold text-black">
            <ChevronLeft
              className="w-6 h-6 mr-2 cursor-pointer text-gray-700 hover:text-[#0077b6] transition"
              onClick={onBack}
            />
            {isCopyMode ? "Copy Custom Field" : "Create Custom Field"}
          </h1>

          <FormActions onSave={onSave} onCancel={onCancel} disableSave={disableSave} loading={loading} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <div>
            <TextInput
              label="Custom Field Name"
              value={fieldName}
              onChange={onFieldNameChange}
              required
              placeholder="Enter field name"
              disabled={pageDisabled}
            />

            <div className="min-h-[20px] mt-1">
              {error && <p className="text-red-500 text-sm">{error}</p>}
            </div>
          </div>

          <SelectInput
            label="Custom Field Type"
            value={selectedTypeLabel || "Select"}
            options={["Select", ...fieldTypes.map((ft) => ft.label)]}
            enableSearch
            searchPlaceholder="Search field types..."
            tabSelectsHighlighted
            onChange={onFieldTypeLabelChange}
            required
            disabled={pageDisabled}
          />

          <MappingInput
            label="Mapping"
            templatesCount={selectedTemplates.length}
            onOpen={onOpenMapping}
            disabled={pageDisabled}
          />

          <TextAreaInput
            label="Description"
            value={description}
            onChange={onDescriptionChange}
            placeholder="Enter description"
            disabled={pageDisabled}
          />
        </div>

        {selectedFieldType && (
          <div className="pt-6">
            <div className="bg-[#e5e3f2] p-4 rounded-xl">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <DynamicConfigRenderer
                  schema={selectedFieldType.configSchema}
                  value={config}
                  onChange={onConfigChange}
                />
              </div>
            </div>
          </div>
        )}

        <MappingModal
          open={mappingOpen}
          onClose={onCloseMapping}
          templates={templates}
          selectedTemplates={selectedTemplates}
          onSave={onSaveMapping}
        />

        <ConfirmDialog
          open={unsavedConfirmOpen}
          title="Unsaved Changes"
          message="Are you sure you want to leave this page? Changes you made will not be saved."
          confirmLabel="Yes"
          cancelLabel="No"
          confirmVariant="danger"
          onConfirm={onConfirmLeave}
          onCancel={onCancelLeave}
        />
      </div>
    </div>
  );
};

export default CreateCustomFieldComponent;