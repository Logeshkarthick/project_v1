"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { fieldTypeService } from "@/features/custom-field/services/fieldTypeService";
import { customFieldService } from "@/features/custom-field/services/customFieldService";
import { templateService } from "@/features/templates/services/templateService";
import { MultiSelectOption } from "@/shared/components/Inputs/MultiSelectInput";
import { showToast } from "@/shared/Toast/toast";
import EditCustomFieldComponent from "../components/EditCustomFieldComponent";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { FieldType } from "../types/fieldTypeDefinition.types";

const EditCustomFieldContainer = () => {
  const { id } = useParams();
  const router = useRouter();

  const [fieldName, setFieldName] = useState("");
  const [fieldTypes, setFieldTypes] = useState<FieldType[]>([]);
  const [description, setDescription] = useState("");
  const [selectedTypeId, setSelectedTypeId] = useState("");
  const [selectedFieldType, setSelectedFieldType] = useState<FieldType | null>(null);
  const [config, setConfig] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);
  const [mappingOpen, setMappingOpen] = useState(false);
  const [templateOptions, setTemplateOptions] = useState<MultiSelectOption[]>([]);
  const [mappedTemplateIds, setMappedTemplateIds] = useState<string[]>([]);

  const employeeNumber = useSelector((state: RootState) => {
    const raw = (state as any).auth?.user?.employeeNumber;
    if (!raw) return null;
    if (typeof raw === "object" && raw.employeeNumber) return raw.employeeNumber as string;
    if (typeof raw === "string") {
      try {
        const parsed = JSON.parse(raw);
        return (parsed?.employeeNumber as string) || null;
      } catch {
        return raw || null;
      }
    }
    return null;
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const types = await fieldTypeService.getAll();
        setFieldTypes(types);

        if (!id) return;

        const res = await customFieldService.getById(id as string);
        const existing = await res.json();

        setFieldName(existing.customFieldName);
        setDescription(existing.description ?? "");
        setConfig(existing.config ?? {});
        setMappedTemplateIds(existing.templateIds ?? []);

        const type = types.find(ft => ft.id === existing.customFieldType) || null;
        setSelectedTypeId(type?.id ?? "");
        setSelectedFieldType(type);
      } catch (err) {
        console.error(err);
        showToast("error", "Failed to load custom field");
      }
    };

    loadData();
  }, [id]);

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const res = await templateService.getAllTemplates();
        const data = await res.json();
        setTemplateOptions(
          data.map((t: any) => ({
            id: t.id,
            templateName: t.templateName,
          }))
        );
      } catch {
        showToast("error", "Failed to load templates");
      }
    };

    fetchTemplates();
  }, []);

  const handleSave = async () => {
    if (!selectedFieldType) return;

    setLoading(true);
    try {
      await customFieldService.update(id as string, {
        customFieldName: fieldName,
        customFieldType: selectedFieldType.id,
        config,
        description,
        templateIds: mappedTemplateIds,
        employeeNumber,
      });
      showToast("success", "Custom field updated successfully");
      router.push("/custom-field");
    } catch (err: any) {
      const status = err.response?.status;
      const message = err.response?.data?.message || "Unexpected error occurred";

      switch (status) {
        case 400:
        case 409:
          showToast("error", message);
          break;
        case 404:
          showToast("error", "Resource not found");
          break;
        default:
          showToast("error", "Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <EditCustomFieldComponent
      fieldName={fieldName}
      description={description}
      selectedTypeId={selectedTypeId}
      selectedFieldType={selectedFieldType}
      fieldTypes={fieldTypes}
      config={config}
      loading={loading}
      mappingOpen={mappingOpen}
      templateOptions={templateOptions}
      mappedTemplateIds={mappedTemplateIds}
      onBack={() => router.push("/custom-field")}
      onSave={handleSave}
      onCancel={() => router.push("/custom-field")}
      onFieldNameChange={setFieldName}
      onDescriptionChange={setDescription}
      onConfigChange={setConfig}
      onOpenMapping={() => setMappingOpen(true)}
      onCloseMapping={() => setMappingOpen(false)}
      onSaveMapping={setMappedTemplateIds}
    />
  );
};

export default EditCustomFieldContainer;