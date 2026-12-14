"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { customFieldService } from "@/features/custom-field/services/customFieldService";
import { fieldTypeService } from "@/features/custom-field/services/fieldTypeService";
import { templateService } from "@/features/templates/services/templateService";
import { showToast } from "@/shared/Toast/toast";
// import { formatUsingServiceConfig } from "@/utils/general_config/settingtime";
import ViewCustomFieldComponent from "../components/ViewCustomFieldComponent";
import { FieldType } from "../types/fieldTypeDefinition.types";

const ViewCustomFieldContainer = () => {
  const { id } = useParams();
  const router = useRouter();

  const [fieldName, setFieldName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedTypeId, setSelectedTypeId] = useState("");
  const [selectedFieldType, setSelectedFieldType] = useState<FieldType | null>(null);
  const [config, setConfig] = useState<Record<string, any>>({});
  const [mappedTemplateIds, setMappedTemplateIds] = useState<string[]>([]);
  const [createdAtFormatted, setCreatedAtFormatted] = useState("");
  const [modifiedAtFormatted, setModifiedAtFormatted] = useState("");
  const [isNew, setIsNew] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mappedTemplateNames, setMappedTemplateNames] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const types = await fieldTypeService.getAll();

        if (!id) return;

        const res = await customFieldService.getById(id as string);
        const existing = await res.json();

        setFieldName(existing.customFieldName);
        setDescription(existing.description ?? "");
        setConfig(existing.config ?? {});
        setMappedTemplateIds(existing.templateIds ?? []);
        setIsNew(existing.flag === true);
        setCreatedAtFormatted(existing.createdAt);
        setModifiedAtFormatted(existing.modifiedAt);

        // if (existing.createdAt) {
        //   formatUsingServiceConfig(existing.createdAt, true)
        //     .then(setCreatedAtFormatted)
        //     .catch(() => setCreatedAtFormatted(existing.createdAt));
        // }

        // if (existing.modifiedAt) {
        //   formatUsingServiceConfig(existing.modifiedAt, true)
        //     .then(setModifiedAtFormatted)
        //     .catch(() => setModifiedAtFormatted(existing.modifiedAt));
        // }

        const type = types.find(ft => ft.id === existing.customFieldType);
        if (type) {
          setSelectedTypeId(type.id);
          setSelectedFieldType(type);
        }
      } catch (err) {
        console.error(err);
        showToast("error", "Failed to load custom field");
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [id]);

  useEffect(() => {
    const fetchTemplateNames = async () => {
      if (!sidebarOpen || !mappedTemplateIds.length) return;

      try {
        const names = await Promise.all(
          mappedTemplateIds.map(async tid => {
            const t = await templateService.getById(tid);
            return t.templateName;
          })
        );
        setMappedTemplateNames(names);
      } catch (err) {
        console.error(err);
        showToast("error", "Failed to load template names");
      }
    };

    fetchTemplateNames();
  }, [sidebarOpen, mappedTemplateIds]);

  return (
    <ViewCustomFieldComponent
      isLoading={isLoading}
      loadingText="Loading detailed view of an custom field..."
      fieldName={fieldName}
      description={description}
      selectedTypeId={selectedTypeId}
      selectedFieldType={selectedFieldType}
      config={config}
      mappedTemplateIds={mappedTemplateIds}
      createdAtFormatted={createdAtFormatted}
      modifiedAtFormatted={modifiedAtFormatted}
      isNew={isNew}
      sidebarOpen={sidebarOpen}
      mappedTemplateNames={mappedTemplateNames}
      onBack={() => router.push("/custom-field")}
      onOpenSidebar={() => setSidebarOpen(true)}
      onCloseSidebar={() => setSidebarOpen(false)}
    />
  );
};

export default ViewCustomFieldContainer;