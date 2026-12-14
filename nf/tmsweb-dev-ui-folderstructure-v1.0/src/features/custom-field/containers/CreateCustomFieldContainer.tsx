"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import CreateCustomFieldComponent from "@/features/custom-field/components/CreateCustomFieldComponent";
import { fieldTypeService } from "@/features/custom-field/services/fieldTypeService";
import { customFieldService } from "@/features/custom-field/services/customFieldService";
import { templateService } from "@/features/templates/services/templateService";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { showToast } from "@/shared/Toast/toast";
import { FieldType } from "../types/fieldTypeDefinition.types";

export default function CreateCustomFieldContainer() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const copyFrom = searchParams.get("copyFrom");
  const [fieldName, setFieldName] = useState("");
  const [fieldTypes, setFieldTypes] = useState<FieldType[]>([]);
  const [selectedTypeId, setSelectedTypeId] = useState("");
  const [selectedFieldType, setSelectedFieldType] = useState<FieldType | null>(null);
  const [config, setConfig] = useState<Record<string, any>>({});
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [mappingOpen, setMappingOpen] = useState(false);
  const [templates, setTemplates] = useState<any[]>([]);
  const [selectedTemplates, setSelectedTemplates] = useState<string[]>([]);
  const [unsavedConfirmOpen, setUnsavedConfirmOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const toastShownRef = useRef(false);
  const isCopyMode = Boolean(copyFrom);
  const pageDisabled = loading;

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
    const loadFieldTypes = async () => {
      try {
        const data = await fieldTypeService.getAll();
        setFieldTypes(data);
      } catch (err) {
        console.error(err);
        if (!toastShownRef.current) {
          showToast("error", "Failed to load field types");
          toastShownRef.current = true;
        }
      }
    };
    loadFieldTypes();
  }, []);

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const data = await templateService.getAllActiveTemplates();
        setTemplates(data);

        const allIds = data.map((t: any) => t.id);
        setSelectedTemplates(allIds);
      } catch (err) {
        console.error("Failed to fetch templates", err);
      }
    };
    fetchTemplates();
  }, []);

  useEffect(() => {
    const initCopy = async () => {
      if (!copyFrom) return;
      if (!fieldTypes.length) return;

      try {
        const response = await customFieldService.getById(copyFrom);
        const res = await response.json();

        setFieldName(`${res.customFieldName} _ Copy`);
        setSelectedTypeId(res.customFieldType);
        setDescription(res.description ?? "");
        setConfig(res.config || {});

        const type = fieldTypes.find((ft) => ft.id === res.customFieldType) || null;
        setSelectedFieldType(type);
      } catch (err) {
        console.error(err);
        showToast("error", "Failed to copy custom field");
      }
    };

    initCopy();
  }, [copyFrom, fieldTypes]);

  const selectedTypeLabel = useMemo(() => {
    if (!selectedTypeId) return "Select";
    return fieldTypes.find((ft) => ft.id === selectedTypeId)?.label ?? "Select";
  }, [selectedTypeId, fieldTypes]);

  const handleFieldTypeLabelChange = (label: string) => {
    if (label === "Select") {
      setSelectedTypeId("");
      setSelectedFieldType(null);
      setConfig({});
      return;
    }

    const selected = fieldTypes.find((ft) => ft.label === label) || null;
    setSelectedTypeId(selected?.id ?? "");
    setSelectedFieldType(selected);
    setConfig({});
  };

  const handleSave = async () => {
    if (!fieldName || !selectedFieldType) return;

    setLoading(true);
    setError(null);

    try {
      const response = await customFieldService.create({
        customFieldName: fieldName,
        customFieldType: selectedFieldType.id,
        config,
        templateIds: selectedTemplates,
        description,
        employeeNumber,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);

        const errorMessage =
          errorData?.message || "Custom field already exists";

        showToast("error", errorMessage);
        return;
      }

      showToast(
        "success",
        `Custom field "${fieldName}" created successfully`
      );
      setTimeout(() => {
        router.push("/custom-field");
      }, 300);

      setFieldName("");
      setSelectedTypeId("");
      setSelectedFieldType(null);
      setConfig({});
      setSelectedTemplates([]);
      setDescription("");
    } catch (err) {
      showToast("error", "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };
  const handleCancel = () => {
    setUnsavedConfirmOpen(true);
  };

  const handleConfirmLeave = () => {
    setFieldName("");
    setSelectedTypeId("");
    setSelectedFieldType(null);
    setConfig({});
    setSelectedTemplates([]);
    setError(null);
    setDescription("");

    setUnsavedConfirmOpen(false);
    router.push("/custom-field");
  };

  const handleCancelLeave = () => {
    setUnsavedConfirmOpen(false);
  };

  const handleBack = () => {
    router.push("/custom-field");
  };

  const disableSave = !fieldName || !selectedFieldType || loading || Boolean(error);

  return (
    <CreateCustomFieldComponent
      fieldName={fieldName}
      fieldTypes={fieldTypes}
      selectedTypeLabel={selectedTypeLabel}
      selectedFieldType={selectedFieldType}
      config={config}
      description={description}
      loading={loading}
      error={error}
      templates={templates}
      selectedTemplates={selectedTemplates}
      mappingOpen={mappingOpen}
      unsavedConfirmOpen={unsavedConfirmOpen}
      onFieldNameChange={setFieldName}
      onDescriptionChange={setDescription}
      onBack={handleBack}
      onSave={handleSave}
      onCancel={handleCancel}
      onFieldTypeLabelChange={handleFieldTypeLabelChange}
      onOpenMapping={() => setMappingOpen(true)}
      onCloseMapping={() => setMappingOpen(false)}
      onSaveMapping={(ids) => setSelectedTemplates(ids)}
      onConfirmLeave={handleConfirmLeave}
      onCancelLeave={handleCancelLeave}
      disableSave={disableSave}
      onConfigChange={setConfig}
      isCopyMode={isCopyMode}
      pageDisabled={pageDisabled}
    />
  );
}