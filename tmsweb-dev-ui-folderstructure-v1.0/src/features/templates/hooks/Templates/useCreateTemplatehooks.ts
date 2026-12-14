// hooks.ts
"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { showToast } from "@/shared/Toast/toast";
import { templateService } from "@/features/templates/services/templateService";
import { customFieldService } from "@/features/custom-field/services/customFieldService";
import {
  Field,
  Section,
  Project,
  ProjectRole,
  TemplateSettings,
  DraggedFieldFromSection,
  TEMPLATE_NAME_REGEX,
  PREDEFINED_FIELD_NAMES,
  CreateTemplateRequestDTO,
  CustomFieldFromAPI,
} from "@/features/templates/types/createTemplate.types";

export const validateTemplateName = (name: string): string => {
  const trimmed = name.trim();
  if (!trimmed) return "Template name is required";
  if (!TEMPLATE_NAME_REGEX.test(trimmed))
    return "Only alphabets and underscore (_) are allowed";
  return "";
};

export function useTemplateCreation() {
  const [templateName, setTemplateName] = useState<string>("");
  const [templateNameError, setTemplateNameError] = useState<string>("");
  const [sections, setSections] = useState<Section[]>([]);
  const [showNewSectionModal, setShowNewSectionModal] = useState<boolean>(false);
  const [showPreviewModal, setShowPreviewModal] = useState<boolean>(false);
  const [isFieldsDrawerOpen, setIsFieldsDrawerOpen] = useState<boolean>(true);
  const [newSectionName, setNewSectionName] = useState<string>("");
  const [draggedField, setDraggedField] = useState<Field | null>(null);
  const [draggedFieldFromSection, setDraggedFieldFromSection] =
    useState<DraggedFieldFromSection | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [projectRoles, setProjectRoles] = useState<ProjectRole[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [editSectionName, setEditSectionName] = useState<string>("");
  const [selectedProjects, setSelectedProjects] = useState<string[]>([]);
  const [selectedProjectRoles, setSelectedProjectRoles] = useState<string[]>([]);
  const [projectSearch, setProjectSearch] = useState<string>("");
  const [projectRoleSearch, setProjectRoleSearch] = useState<string>("");
  const [activeMappingTab, setActiveMappingTab] = useState<"projects" | "projectRoles">("projects");
  const [isMappingDropdownOpen, setIsMappingDropdownOpen] = useState<boolean>(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState<boolean>(false);
  const [existingTemplateNames, setExistingTemplateNames] = useState<string[]>([]);
  const [isDuplicateName, setIsDuplicateName] = useState<boolean>(false);
  const [fields, setFields] = useState<Field[]>([]);
  const [predefinedFields, setPredefinedFields] = useState<Field[]>([]);
  const [fieldSearch, setFieldSearch] = useState<string>("");
  const [fieldValues, setFieldValues] = useState<Record<string, any>>({});
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [templateSettings, setTemplateSettings] = useState<TemplateSettings>({
    maximumTime: "",
    spentTime: null,
    estimatedHours: null,
  });

  const mappingButtonRef = useRef<HTMLDivElement>(null);
  const mappingModalRef = useRef<HTMLDivElement>(null);

  const searchParams = useSearchParams();
  const copyFrom = searchParams.get("copyFrom");
  const router = useRouter();
  const isCopyMode = Boolean(copyFrom);

  // ── Derived ─────────────────────────────────────────────────────────────────

  const isSettingsValid = useMemo(
    () =>
      templateSettings.maximumTime !== "" &&
      templateSettings.spentTime !== null &&
      templateSettings.estimatedHours !== null,
    [templateSettings]
  );

  const usedFieldIds = useMemo(() => {
    const ids = new Set<string>();
    sections.forEach((section) => {
      section.customFieldIds.forEach((id) => ids.add(id));
    });
    return ids;
  }, [sections]);

  const availableFields = useMemo(() => {
    const q = fieldSearch.trim().toLowerCase();
    const customFields = fields.filter((f) => !f.isPredefined && !usedFieldIds.has(f.id));
    if (!q) return customFields;
    return customFields.filter(
      (f) => f.name.toLowerCase().includes(q) || f.type.toLowerCase().includes(q)
    );
  }, [fields, fieldSearch, usedFieldIds]);

  const isTemplateNameValid = useMemo(() => {
    const baseErr = validateTemplateName(templateName);
    if (baseErr) return false;
    if (isDuplicateName) return false;
    return true;
  }, [templateName, isDuplicateName]);

  const filteredProjects = projects.filter((project) => {
    const q = projectSearch.toLowerCase();
    return (
      project.projectName.toLowerCase().includes(q) ||
      project.projectCode.toLowerCase().includes(q)
    );
  });

  const filteredProjectRoles = projectRoles.filter((role) => {
    const name = (role?.name ?? "").toLowerCase();
    const desc = (role?.description ?? "").toLowerCase();
    const q = (projectRoleSearch ?? "").toLowerCase();
    return name.includes(q) || desc.includes(q);
  });

  // ── Data Loading ─────────────────────────────────────────────────────────────

  const loadCustomFields = async () => {
    try {
      const response = await customFieldService.getAll();
      if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
      const res: CustomFieldFromAPI[] = await response.json();

      const mapped: Field[] = (res || []).map((f: any) => ({
        id: f?.id || f?.customFieldId || "",
        name: f?.customFieldName || f?.name || "Unnamed Field",
        type: f?.customFieldType || f?.type || "Unknown",
        config: f?.config || {},
        isPredefined: false,
      }));

      const cleaned = mapped.filter((f) => Boolean(f.id));
      const predefined: Field[] = [];
      const custom: Field[] = [];

      cleaned.forEach((field) => {
        if (PREDEFINED_FIELD_NAMES.includes(field.name)) {
          predefined.push({ ...field, isPredefined: true });
        } else {
          custom.push(field);
        }
      });

      const sortedPredefined = PREDEFINED_FIELD_NAMES.map((name) =>
        predefined.find((f) => f.name === name)
      ).filter((f): f is Field => f !== undefined);

      setPredefinedFields(sortedPredefined);
      setFields([...sortedPredefined, ...custom]);

      if (sections.length === 0 && !isCopyMode) {
        setSections([
          {
            id: "general_details",
            sectionName: "Issue Details",
            customFieldIds: sortedPredefined.map((f) => f.id),
            isPredefined: true,
            isCollapsed: false,
          },
        ]);
      }

      const priorityField = sortedPredefined.find((f) => f.name === "Priority");
      if (priorityField) {
        setFieldValues((prev) => ({
          ...prev,
          [priorityField.id]: priorityField.config?.defaultValue || "Low",
        }));
      }
    } catch (err) {
      console.error("Failed to load custom fields:", err);
      showToast("error", "Failed to load fields");
      setFields([]);
      setPredefinedFields([]);
    }
  };

  useEffect(() => {
    loadCustomFields();
  }, []);

  useEffect(() => {
    const loadProjects = async () => {
      try {
        const res = await templateService.getAllProjects();
        const mapped = (res || [])
          .map((p: any) => ({
            id: String(p?.id ?? ""),
            projectName: String(p?.projectName ?? ""),
            projectCode: String(p?.projectCode ?? ""),
          }))
          .filter((p) => p.id && p.projectName);
        setProjects(mapped);
      } catch (err) {
        console.error("Failed to load projects:", err);
        showToast("error", "Failed to load projects");
        setProjects([]);
      }
    };
    loadProjects();
  }, []);

  useEffect(() => {
    const loadProjectRoles = async () => {
      try {
        const res = await templateService.getAllProjectRoles();
        const mapped = (res || [])
          .map((r: any) => ({
            id: String(r?.id ?? ""),
            name: String(r?.projectRoleName ?? ""),
            description: "",
          }))
          .filter((r) => r.id && r.name);
        setProjectRoles(mapped);
      } catch (err) {
        console.error("Failed to load project roles:", err);
        showToast("error", "Failed to load project roles");
        setProjectRoles([]);
      }
    };
    loadProjectRoles();
  }, []);

  useEffect(() => {
    const loadExistingTemplates = async () => {
      try {
        const response = await templateService.getAllTemplates();
        if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
        const list: any[] = await response.json();
        const names = (list || [])
          .map((t: any) => (t?.templateName ? String(t.templateName).trim() : ""))
          .filter(Boolean);
        setExistingTemplateNames(names);
      } catch (err) {
        console.error("Failed to load templates list:", err);
      }
    };
    loadExistingTemplates();
  }, []);

  useEffect(() => {
    const name = templateName.trim();
    if (!name) {
      setIsDuplicateName(false);
      return;
    }
    const exists = existingTemplateNames.some((n) => n.toLowerCase() === name.toLowerCase());
    setIsDuplicateName(exists);
    if (exists) {
      setTemplateNameError(`The template ${name} already exists`);
    } else {
      const err = validateTemplateName(name);
      setTemplateNameError(err);
    }
  }, [templateName, existingTemplateNames]);

  useEffect(() => {
    if (!copyFrom) return;
    const loadCopyTemplate = async () => {
      try {
        const res: any = await templateService.getById(copyFrom);
        setTemplateName(`${res.templateName ?? ""}_Copy`);
        if (Array.isArray(res.sections) && res.sections.length > 0) {
          const copiedSections: Section[] = res.sections.map((s: any, idx: number) => ({
            id: idx === 0 ? "general_details" : `section-${Date.now()}-${idx}`,
            sectionName: s.sectionName,
            customFieldIds: Array.isArray(s.customFieldIds) ? s.customFieldIds : [],
            isPredefined: idx === 0,
            isCollapsed: false,
          }));
          setSections(copiedSections);
        }
        if (Array.isArray(res.projectIds)) setSelectedProjects(res.projectIds);
        if (Array.isArray(res.projectRoleIds)) setSelectedProjectRoles(res.projectRoleIds);
        if (res.templateSettings) {
          setTemplateSettings({
            maximumTime: res.templateSettings.maximumTime ?? "",
            spentTime: res.templateSettings.spentTime ?? null,
            estimatedHours: res.templateSettings.estimatedHours ?? null,
          });
        }
      } catch (err) {
        console.error("Copy load error:", err);
        showToast("error", "Failed to load template for copy");
      }
    };
    loadCopyTemplate();
  }, [copyFrom]);

  useEffect(() => {
    if (predefinedFields.length === 0) return;
    const priorityField = predefinedFields.find((f) => f.name === "Priority");
    if (priorityField) {
      setFieldValues((prev) => ({
        ...prev,
        [priorityField.id]: prev[priorityField.id] ?? priorityField.config?.defaultValue ?? "Low",
      }));
    }
  }, [predefinedFields]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!isMappingDropdownOpen) return;
      const button = mappingButtonRef.current;
      const modal = mappingModalRef.current;
      if (
        button &&
        modal &&
        !button.contains(event.target as Node) &&
        !modal.contains(event.target as Node)
      ) {
        setIsMappingDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMappingDropdownOpen]);

  // ── Handlers ─────────────────────────────────────────────────────────────────

  const toggleProjectSelection = (projectId: string) => {
    setSelectedProjects((prev) =>
      prev.includes(projectId) ? prev.filter((id) => id !== projectId) : [...prev, projectId]
    );
  };

  const toggleProjectRoleSelection = (roleId: string) => {
    setSelectedProjectRoles((prev) =>
      prev.includes(roleId) ? prev.filter((id) => id !== roleId) : [...prev, roleId]
    );
  };

  const selectAllProjects = () => setSelectedProjects(filteredProjects.map((p) => p.id));
  const clearAllProjects = () => setSelectedProjects([]);
  const selectAllProjectRoles = () => setSelectedProjectRoles(filteredProjectRoles.map((r) => r.id));
  const clearAllProjectRoles = () => setSelectedProjectRoles([]);
  const applyMapping = () => setIsMappingDropdownOpen(false);

  const handleDragStart = (field: Field) => setDraggedField(field);
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => e.preventDefault();

  const handleFieldDragStart = (sectionId: string, fieldId: string, index: number) => {
    setDraggedFieldFromSection({ sectionId, fieldId, index });
  };

  const handleFieldDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleFieldDrop = (
    e: React.DragEvent<HTMLDivElement>,
    targetSectionId: string,
    targetIndex: number
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (!draggedFieldFromSection) return;

    const { sectionId: sourceSectionId, fieldId, index: sourceIndex } = draggedFieldFromSection;

    if (sourceSectionId === targetSectionId) {
      setSections((prev) =>
        prev.map((section) => {
          if (section.id === targetSectionId) {
            const newFieldIds = [...section.customFieldIds];
            newFieldIds.splice(sourceIndex, 1);
            newFieldIds.splice(targetIndex, 0, fieldId);
            return { ...section, customFieldIds: newFieldIds };
          }
          return section;
        })
      );
    } else {
      setSections((prev) =>
        prev.map((section) => {
          if (section.id === sourceSectionId) {
            return {
              ...section,
              customFieldIds: section.customFieldIds.filter((id) => id !== fieldId),
            };
          }
          if (section.id === targetSectionId) {
            const newFieldIds = [...section.customFieldIds];
            newFieldIds.splice(targetIndex, 0, fieldId);
            return { ...section, customFieldIds: newFieldIds };
          }
          return section;
        })
      );
    }

    setDraggedFieldFromSection(null);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, sectionId: string) => {
    e.preventDefault();
    if (!draggedField) return;

    setSections((prev) =>
      prev.map((section) => {
        if (section.id === sectionId) {
          if (!section.customFieldIds.includes(draggedField.id)) {
            setFieldValues((prevVals) => {
              if (prevVals[draggedField.id] !== undefined) return prevVals;
              const type = draggedField.type;
              const cfg = draggedField.config || {};
              let defaultValue: any = "";
              if (type === "SINGLE_SELECT") {
                defaultValue = cfg?.defaultValue ?? (cfg?.options?.[0] ?? "");
              } else if (type === "DATE") {
                defaultValue = "";
              } else {
                defaultValue = "";
              }
              return { ...prevVals, [draggedField.id]: defaultValue };
            });
            return {
              ...section,
              customFieldIds: [...section.customFieldIds, draggedField.id],
            };
          }
        }
        return section;
      })
    );

    setDraggedField(null);
  };

  const removeFieldFromSection = (sectionId: string, fieldId: string) => {
    setSections((prev) =>
      prev.map((section) =>
        section.id === sectionId
          ? { ...section, customFieldIds: section.customFieldIds.filter((id) => id !== fieldId) }
          : section
      )
    );
    setFieldValues((prev) => {
      const clone = { ...prev };
      delete clone[fieldId];
      return clone;
    });
  };

  const isDuplicateSectionName = (name: string, ignoreSectionId?: string | null) => {
    const trimmed = name.trim().toLowerCase();
    return sections.some((s) => {
      if (ignoreSectionId && s.id === ignoreSectionId) return false;
      return s.sectionName.trim().toLowerCase() === trimmed;
    });
  };

  const addSection = () => {
    const sectionName = newSectionName.trim();
    if (!sectionName) {
      showToast("warning", "Section name cannot be empty");
      return;
    }
    if (isDuplicateSectionName(sectionName)) {
      showToast("error", `Section "${sectionName}" already exists`);
      return;
    }
    const newSection: Section = {
      id: Date.now().toString(),
      sectionName,
      customFieldIds: [],
      isPredefined: false,
      isCollapsed: false,
    };
    setSections((prev) => [...prev, newSection]);
    setNewSectionName("");
    setShowNewSectionModal(false);
    showToast("success", "Section created");
  };

  const deleteSection = (sectionId: string) => {
    const section = sections.find((s) => s.id === sectionId);
    if (section?.isPredefined) {
      showToast("warning", "Cannot delete predefined section");
      return;
    }
    if (sections.length <= 1) {
      showToast("warning", "At least one section is required");
      return;
    }
    setSections(sections.filter((s) => s.id !== sectionId));
    showToast("success", "Section deleted");
  };

  const toggleSectionCollapse = (sectionId: string) => {
    setSections((prev) =>
      prev.map((section) =>
        section.id === sectionId ? { ...section, isCollapsed: !section.isCollapsed } : section
      )
    );
  };

  const startEditSection = (sectionId: string, currentName: string) => {
    const section = sections.find((s) => s.id === sectionId);
    if (section?.isPredefined) {
      showToast("warning", "Cannot rename predefined section");
      return;
    }
    setEditingSectionId(sectionId);
    setEditSectionName(currentName);
  };

  const saveSectionEdit = () => {
    if (!editingSectionId) return;
    const updatedName = editSectionName.trim();
    if (!updatedName) {
      showToast("warning", "Section name cannot be empty");
      return;
    }
    if (isDuplicateSectionName(updatedName, editingSectionId)) {
      showToast("error", `Section "${updatedName}" already exists`);
      return;
    }
    setSections((prev) =>
      prev.map((section) =>
        section.id === editingSectionId ? { ...section, sectionName: updatedName } : section
      )
    );
    setEditingSectionId(null);
    setEditSectionName("");
    showToast("success", "Section updated");
  };

  const cancelEditSection = () => {
    setEditingSectionId(null);
    setEditSectionName("");
  };

  const handleCancelClick = () => setShowCancelConfirm(true);
  const handleCancelNo = () => setShowCancelConfirm(false);

  const handleCancelYes = () => {
    setShowCancelConfirm(false);
    router.push("/templates/viewAllTemplates");
  };

  const getFieldById = (id: string): Field | undefined => fields.find((f) => f.id === id);

  const handleSave = async () => {
    const nameError = validateTemplateName(templateName);
    if (nameError) {
      setTemplateNameError(nameError);
      showToast("warning", nameError);
      return;
    }
    if (isDuplicateName) {
      const msg = `The template ${templateName.trim()} already exists`;
      setTemplateNameError(msg);
      showToast("error", msg);
      return;
    }
    if (sections.length === 0) {
      setError("At least one section is required");
      showToast("warning", "At least one section is required");
      return;
    }

    const templateData: CreateTemplateRequestDTO = {
      templateName: templateName.trim(),
      sections: sections.map(({ id, isPredefined, isCollapsed, ...section }) => section),
      projectIds: selectedProjects,
      projectRoleIds: selectedProjectRoles,
      templateSettings: {
        maximumTime: templateSettings.maximumTime,
        spentTime: templateSettings.spentTime!,
        estimatedHours: templateSettings.estimatedHours!,
      },
    };

    try {
      setIsLoading(true);
      setError("");
      const response = await templateService.create(templateData);
      console.log("Template Data:", JSON.stringify(templateData, null, 2));
      console.log("Server Response:", response);
      showToast("success", "Template created successfully!");
      router.push("/templates/viewAllTemplates");
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message ||
        err?.response?.data ||
        err?.message ||
        "Failed to create template. Please try again.";
      setError(errorMessage);
      console.error("Error creating template:", err);
      showToast("error", errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    // State
    templateName,
    setTemplateName,
    templateNameError,
    setTemplateNameError,
    sections,
    setSections,
    showNewSectionModal,
    setShowNewSectionModal,
    showPreviewModal,
    setShowPreviewModal,
    isFieldsDrawerOpen,
    setIsFieldsDrawerOpen,
    newSectionName,
    setNewSectionName,
    draggedField,
    draggedFieldFromSection,
    isLoading,
    error,
    projectRoles,
    projects,
    editingSectionId,
    editSectionName,
    setEditSectionName,
    selectedProjects,
    selectedProjectRoles,
    projectSearch,
    setProjectSearch,
    projectRoleSearch,
    setProjectRoleSearch,
    activeMappingTab,
    setActiveMappingTab,
    isMappingDropdownOpen,
    setIsMappingDropdownOpen,
    showCancelConfirm,
    isDuplicateName,
    fields,
    predefinedFields,
    fieldSearch,
    setFieldSearch,
    fieldValues,
    setFieldValues,
    showSettingsModal,
    setShowSettingsModal,
    templateSettings,
    setTemplateSettings,
    // Refs
    mappingButtonRef,
    mappingModalRef,
    // Derived
    isSettingsValid,
    usedFieldIds,
    availableFields,
    isTemplateNameValid,
    filteredProjects,
    filteredProjectRoles,
    copyFrom,
    isCopyMode,
    // Handlers
    toggleProjectSelection,
    toggleProjectRoleSelection,
    selectAllProjects,
    clearAllProjects,
    selectAllProjectRoles,
    clearAllProjectRoles,
    applyMapping,
    handleDragStart,
    handleDragOver,
    handleFieldDragStart,
    handleFieldDragOver,
    handleFieldDrop,
    handleDrop,
    removeFieldFromSection,
    addSection,
    deleteSection,
    toggleSectionCollapse,
    startEditSection,
    saveSectionEdit,
    cancelEditSection,
    handleCancelClick,
    handleCancelNo,
    handleCancelYes,
    getFieldById,
    handleSave,
  };
}