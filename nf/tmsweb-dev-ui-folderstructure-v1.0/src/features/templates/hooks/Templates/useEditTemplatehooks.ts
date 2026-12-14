// useEditTemplateHooks.ts
"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { showToast } from "@/shared/Toast/toast";
import { templateService, CreateTemplateRequestDTO } from "@/features/templates/services/templateService";
import { customFieldService } from "@/features/custom-field/services/customFieldService";
import {
  Field,
  Section,
  TemplateSettings,
  DraggedFieldFromSection,
  TEMPLATE_NAME_REGEX,
  PREDEFINED_FIELD_NAMES,
  CustomFieldFromAPI,
  ProjectDTO,
  ProjectRoleDTO,
} from "@/features/templates/types/editTemplate.types";

export const validateTemplateName = (name: string): string => {
  const trimmed = name.trim();
  if (!trimmed) return "Template name is required";
  if (!TEMPLATE_NAME_REGEX.test(trimmed))
    return "Only alphabets and underscore (_) are allowed";
  return "";
};

export function useEditTemplate() {
  const params = useParams();
  const router = useRouter();
  const templateId = params?.id as string;

  const [templateName, setTemplateName] = useState("");
  const [templateNameError, setTemplateNameError] = useState("");
  const [originalTemplateName, setOriginalTemplateName] = useState("");

  const [projects, setProjects] = useState<ProjectDTO[]>([]);
  const [projectRoles, setProjectRoles] = useState<ProjectRoleDTO[]>([]);

  const [sections, setSections] = useState<Section[]>([]);
  const [isFieldsDrawerOpen, setIsFieldsDrawerOpen] = useState<boolean>(true);

  const [draggedField, setDraggedField] = useState<Field | null>(null);
  const [draggedFieldFromSection, setDraggedFieldFromSection] =
    useState<DraggedFieldFromSection | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState("");

  const [fields, setFields] = useState<Field[]>([]);
  const [predefinedFields, setPredefinedFields] = useState<Field[]>([]);
  const [fieldSearch, setFieldSearch] = useState<string>("");

  const [selectedProjects, setSelectedProjects] = useState<string[]>([]);
  const [selectedProjectRoles, setSelectedProjectRoles] = useState<string[]>([]);
  const [projectSearch, setProjectSearch] = useState("");
  const [projectRoleSearch, setProjectRoleSearch] = useState("");
  const [activeMappingTab, setActiveMappingTab] = useState<"projects" | "projectRoles">("projects");
  const [isMappingDropdownOpen, setIsMappingDropdownOpen] = useState(false);

  const [showNewSectionModal, setShowNewSectionModal] = useState(false);
  const [newSectionName, setNewSectionName] = useState("");
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [editSectionName, setEditSectionName] = useState("");

  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState<boolean>(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  const [fieldValues, setFieldValues] = useState<Record<string, any>>({});

  const [existingTemplateNames, setExistingTemplateNames] = useState<string[]>([]);
  const [isDuplicateName, setIsDuplicateName] = useState<boolean>(false);

  const [templateSettings, setTemplateSettings] = useState<TemplateSettings>({
    maximumTime: "",
    spentTime: null,
    estimatedHours: null,
  });

  const mappingButtonRef = useRef<HTMLDivElement>(null);
  const mappingModalRef = useRef<HTMLDivElement>(null);

  // Activation tracking refs
  const prevActiveFieldIdsRef = useRef<Set<string>>(new Set());
  const deactivatedFieldPlacementsRef = useRef<Record<string, { sectionId: string }>>({});
  const recentlyReactivatedRef = useRef<Set<string>>(new Set());
  const [reactivationBump, setReactivationBump] = useState(0);
  const allFieldNamesRef = useRef<Record<string, string>>({});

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
    let customFields = fields.filter(
      (f) => !f.isPredefined && f.active && !usedFieldIds.has(f.id)
    );
    if (q) {
      customFields = customFields.filter(
        (f) => f.name.toLowerCase().includes(q) || f.type.toLowerCase().includes(q)
      );
    }
    const reactivated = recentlyReactivatedRef.current;
    return [...customFields].sort((a, b) => {
      const aRe = reactivated.has(a.id);
      const bRe = reactivated.has(b.id);
      if (aRe === bRe) return 0;
      return aRe ? 1 : -1;
    });
  }, [fields, fieldSearch, usedFieldIds, reactivationBump]);

  const isTemplateNameValid = useMemo(() => {
    const baseErr = validateTemplateName(templateName);
    if (baseErr) return false;
    if (isDuplicateName) return false;
    return true;
  }, [templateName, isDuplicateName]);

  const filteredProjects = projects.filter(
    (p) =>
      p.projectName?.toLowerCase().includes(projectSearch.toLowerCase()) ||
      p.projectCode?.toLowerCase().includes(projectSearch.toLowerCase())
  );

  const filteredProjectRoles = projectRoles.filter((r) =>
    r.projectRoleName?.toLowerCase().includes(projectRoleSearch.toLowerCase())
  );

  // ── Helpers ──────────────────────────────────────────────────────────────────

  const getFieldName = (id: string) => allFieldNamesRef.current[id] ?? id;

  const getFieldById = (id: string): Field | undefined => fields.find((f) => f.id === id);

  // ── Data Loading ─────────────────────────────────────────────────────────────

  const loadCustomFields = async () => {
    try {
      const response = await customFieldService.getAll();
      if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
      const res: CustomFieldFromAPI[] = await response.json();

      res.forEach((f) => {
        if (f?.id) {
          allFieldNamesRef.current[f.id] =
            f.customFieldName || (f as any).name || (f as any).config?.label || f.id;
        }
      });

      const mapped: Field[] = (res || []).map((f: any) => ({
        id: f?.id || f?.customFieldId || "",
        name: f?.customFieldName || f?.name || "Unnamed Field",
        type: f?.customFieldType || f?.type || "Unknown",
        config: f?.config || {},
        isPredefined: false,
        active: f?.active !== false,
      }));

      const cleaned = mapped.filter((f) => Boolean(f.id));
      const onlyActive = cleaned.filter((f) => f.active);

      const predefined: Field[] = [];
      const custom: Field[] = [];

      onlyActive.forEach((field) => {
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

  const refreshFields = () => {
    loadCustomFields();
  };

  useEffect(() => {
    const loadMappings = async () => {
      try {
        const [projectsData, rolesData] = await Promise.all([
          templateService.getAllProjects(),
          templateService.getAllProjectRoles(),
        ]);
        setProjects(projectsData || []);
        setProjectRoles(rolesData || []);
      } catch {
        showToast("error", "Failed to load project mappings");
      }
    };
    loadMappings();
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

  // Load template by ID (prune inactive fields)
  useEffect(() => {
    if (!templateId || predefinedFields.length === 0 || fields.length === 0) return;

    const load = async () => {
      try {
        setIsFetching(true);
        setError("");

        const data = await templateService.getById(templateId);

        const loadedTemplateName = data?.templateName || "";
        setTemplateName(loadedTemplateName);
        setOriginalTemplateName(loadedTemplateName);
        setTemplateNameError(validateTemplateName(loadedTemplateName));

        const loadedSections: Section[] = (data?.sections || []).map(
          (s: any, idx: number) => ({
            id: idx === 0 ? "general_details" : `${Date.now()}-${idx}`,
            sectionName: s.sectionName,
            customFieldIds: Array.isArray(s.customFieldIds) ? s.customFieldIds : [],
            isPredefined: idx === 0 && s.sectionName === "General Details",
            isCollapsed: false,
          })
        );

        const activeFieldIds = new Set(fields.filter((f) => f.active).map((f) => f.id));
        const prunedSections = loadedSections.map((sec) => ({
          ...sec,
          customFieldIds: sec.customFieldIds.filter((id) => activeFieldIds.has(id)),
        }));

        const removedPairs: Array<{ id: string; sectionId: string }> = [];
        loadedSections.forEach((sec) => {
          sec.customFieldIds.forEach((id) => {
            if (!activeFieldIds.has(id)) {
              removedPairs.push({ id, sectionId: sec.id });
            }
          });
        });

        if (removedPairs.length > 0) {
          removedPairs.forEach(({ id, sectionId }) => {
            deactivatedFieldPlacementsRef.current[id] = { sectionId };
          });
        }

        setSections(prunedSections);
        setSelectedProjects(data?.projectIds || []);
        setSelectedProjectRoles(data?.projectRoleIds || []);

        setTemplateSettings({
          maximumTime: data?.templateSettings?.maximumTime ?? "",
          spentTime: data?.templateSettings?.spentTime ?? null,
          estimatedHours: data?.templateSettings?.estimatedHours ?? null,
        });

        const priorityField = predefinedFields.find((f) => f.name === "Priority");
        if (priorityField) {
          setFieldValues((prev) => ({ ...prev, [priorityField.id]: "Low" }));
        }

        prevActiveFieldIdsRef.current = new Set(
          fields.filter((f) => f.active).map((f) => f.id)
        );
      } catch (e: any) {
        setError(e.message || "Error loading template");
        showToast("error", e.message || "Error loading template");
      } finally {
        setIsFetching(false);
      }
    };

    load();
  }, [templateId, predefinedFields, fields]);

  // Name validity
  useEffect(() => {
    const name = templateName.trim();
    if (!name) {
      setIsDuplicateName(false);
      return;
    }
    if (name.toLowerCase() === originalTemplateName.toLowerCase()) {
      setIsDuplicateName(false);
      const err = validateTemplateName(name);
      setTemplateNameError(err);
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
  }, [templateName, existingTemplateNames, originalTemplateName]);

  // Reconcile activation flips
  useEffect(() => {
    if (!fields || fields.length === 0) return;

    const activeNow = new Set(fields.filter((f) => f.active).map((f) => f.id));
    const prevActive = prevActiveFieldIdsRef.current;

    if (prevActive.size === 0 && activeNow.size > 0) {
      prevActiveFieldIdsRef.current = activeNow;
      return;
    }

    const becameInactive = Array.from(prevActive).filter((id) => !activeNow.has(id));
    const becameActive = Array.from(activeNow).filter((id) => !prevActive.has(id));

    let nextSections = sections.map((s) => ({ ...s, customFieldIds: [...s.customFieldIds] }));
    let nextFieldValues = { ...fieldValues };
    let changed = false;

    if (becameInactive.length) {
      const inactiveSet = new Set(becameInactive);
      nextSections = nextSections.map((sec) => {
        const keep: string[] = [];
        sec.customFieldIds.forEach((fid) => {
          if (inactiveSet.has(fid)) {
            deactivatedFieldPlacementsRef.current[fid] = { sectionId: sec.id };
            const name = getFieldName(fid);
            showToast("warning", `${name} deactivated and removed from this template.`);
            changed = true;
            delete nextFieldValues[fid];
          } else {
            keep.push(fid);
          }
        });
        return keep.length !== sec.customFieldIds.length
          ? { ...sec, customFieldIds: keep }
          : sec;
      });
    }

    if (becameActive.length) {
      const toReactivate: Array<{ fid: string; sectionId: string }> = [];

      becameActive.forEach((fid) => {
        recentlyReactivatedRef.current.add(fid);
        const placement = deactivatedFieldPlacementsRef.current[fid];
        if (placement) {
          toReactivate.push({ fid, sectionId: placement.sectionId });
          delete deactivatedFieldPlacementsRef.current[fid];
          const name = getFieldName(fid);
          showToast("success", `${name} activated.`);
        }
      });

      if (toReactivate.length > 0) {
        setSections((prevSecs) =>
          prevSecs.map((sec) => {
            const toAdd = toReactivate
              .filter((r) => r.sectionId === sec.id && !sec.customFieldIds.includes(r.fid))
              .map((r) => r.fid);
            if (toAdd.length === 0) return sec;
            return { ...sec, customFieldIds: [...sec.customFieldIds, ...toAdd] };
          })
        );
      }

      setReactivationBump((n) => n + 1);
    }

    if (becameInactive.length > 0) {
      setSections(nextSections);
      setFieldValues(nextFieldValues);
    }

    prevActiveFieldIdsRef.current = activeNow;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fields]);

  // Close mapping modal on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!isMappingDropdownOpen) return;
      const btn = mappingButtonRef.current;
      const modal = mappingModalRef.current;
      if (btn?.contains(event.target as Node)) return;
      if (modal?.contains(event.target as Node)) return;
      setIsMappingDropdownOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMappingDropdownOpen]);

  // ── Drag-and-drop handlers ────────────────────────────────────────────────────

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

    if (draggedField.active === false) {
      showToast("warning", `Field "${draggedField.name}" is deactivated and cannot be used`);
      setDraggedField(null);
      return;
    }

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

  // ── Section CRUD ──────────────────────────────────────────────────────────────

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
        section.id === sectionId
          ? { ...section, isCollapsed: !section.isCollapsed }
          : section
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
        section.id === editingSectionId
          ? { ...section, sectionName: updatedName }
          : section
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

  // ── Mapping actions ───────────────────────────────────────────────────────────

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
  const selectAllProjectRoles = () =>
    setSelectedProjectRoles(filteredProjectRoles.map((r) => r.id));
  const clearAllProjectRoles = () => setSelectedProjectRoles([]);
  const applyMapping = () => setIsMappingDropdownOpen(false);

  // ── Cancel / Save ─────────────────────────────────────────────────────────────

  const handleCancelClick = () => setShowCancelConfirm(true);
  const handleCancelNo = () => setShowCancelConfirm(false);
  const handleCancelYes = () => {
    setShowCancelConfirm(false);
    router.push("/templates/viewAllTemplates");
  };

  const handleUpdate = async () => {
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

    const activeFieldIds = new Set(fields.filter((f) => f.active).map((f) => f.id));

    const payload: CreateTemplateRequestDTO & { templateSettings?: any } = {
      templateName: templateName.trim(),
      sections: sections.map(({ id, isPredefined, isCollapsed, ...section }) => ({
        ...section,
        customFieldIds: (section.customFieldIds || []).filter((fid) =>
          activeFieldIds.has(fid)
        ),
      })),
      projectIds: selectedProjects,
      projectRoleIds: selectedProjectRoles,
      templateSettings: {
        maximumTime: templateSettings.maximumTime,
        spentTime: templateSettings.spentTime,
        estimatedHours: templateSettings.estimatedHours,
      },
    };

    try {
      setIsLoading(true);
      setError("");
      await templateService.updateById(templateId, payload);
      showToast("success", "Template updated successfully!");
      router.push("/templates/viewAllTemplates");
    } catch (e: any) {
      setError(e.message || "Update failed");
      showToast("error", e.message || "Update failed");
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
    isFieldsDrawerOpen,
    setIsFieldsDrawerOpen,
    isLoading,
    isFetching,
    error,
    fields,
    predefinedFields,
    fieldSearch,
    setFieldSearch,
    fieldValues,
    setFieldValues,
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
    showNewSectionModal,
    setShowNewSectionModal,
    newSectionName,
    setNewSectionName,
    editingSectionId,
    editSectionName,
    setEditSectionName,
    showPreviewModal,
    setShowPreviewModal,
    showCancelConfirm,
    showSettingsModal,
    setShowSettingsModal,
    templateSettings,
    setTemplateSettings,
    isDuplicateName,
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
    // Handlers
    getFieldById,
    refreshFields,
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
    toggleProjectSelection,
    toggleProjectRoleSelection,
    selectAllProjects,
    clearAllProjects,
    selectAllProjectRoles,
    clearAllProjectRoles,
    applyMapping,
    handleCancelClick,
    handleCancelNo,
    handleCancelYes,
    handleUpdate,
  };
}

