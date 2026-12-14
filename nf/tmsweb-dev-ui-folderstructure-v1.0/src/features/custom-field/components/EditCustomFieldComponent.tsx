"use client";

import { ChevronLeft } from "lucide-react";
import DynamicConfigRenderer from "@/features/custom-field/utils/DynamicConfigRenderer";
import { EditCustomFieldComponentProps } from "../types/editCustomField.types";
import FormActions from "@/shared/components/Buttons/FormActions";
import TextInput from "@/shared/components/Inputs/TextInput";
import SelectInput from "@/shared/components/Inputs/SelectInput";
import MappingInput from "@/shared/components/Inputs/MappingInput";
import TextAreaInput from "@/shared/components/Inputs/TextAreaInput";
import MappingModal from "../utils/MappingModal";

const EditCustomFieldComponent = ({
  fieldName,
  description,
  selectedTypeId,
  selectedFieldType,
  fieldTypes,
  config,
  loading,
  mappingOpen,
  templateOptions,
  mappedTemplateIds,
  onBack,
  onSave,
  onCancel,
  onFieldNameChange,
  onDescriptionChange,
  onConfigChange,
  onOpenMapping,
  onCloseMapping,
  onSaveMapping,
}: EditCustomFieldComponentProps) => {
  const disableSave = !fieldName || !selectedFieldType || loading;

  return (
    <div className="max-w-8xl mx-auto">

      <div className="flex items-center justify-between border-b-3 border-gray-200 pb-4 mb-6">
        <h1 className="flex items-center text-2xl font-bold text-black">
          <ChevronLeft
            className="w-6 h-6 mr-2 cursor-pointer text-gray-700 hover:text-[#0077b6]"
            onClick={onBack}
          />
          Edit Custom Field
        </h1>

        <FormActions
          onSave={onSave}
          onCancel={onCancel}
          disableSave={disableSave}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <TextInput
          label="Custom Field Name"
          value={fieldName}
          onChange={onFieldNameChange}
          required
          placeholder="Enter field name"
        />

        <SelectInput
          label="Custom Field Type"
          value={selectedTypeId}
          options={fieldTypes.map(ft => ft.id)}
          onChange={() => {}}
          required
          disabled
        />

        <MappingInput
          label="Mapping"
          templatesCount={mappedTemplateIds.length}
          onOpen={onOpenMapping}
        />

        <TextAreaInput
          label="Description"
          value={description}
          onChange={onDescriptionChange}
          placeholder="Enter description"
        />
      </div>

      {selectedFieldType && (
        <div className="pt-6">
          <div className="bg-[#e5e3f2] p-4 rounded">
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
        templates={templateOptions}
        selectedTemplates={mappedTemplateIds}
        onSave={onSaveMapping}
      />
    </div>
  );
};

export default EditCustomFieldComponent;