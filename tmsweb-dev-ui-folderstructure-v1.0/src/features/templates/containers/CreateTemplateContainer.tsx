// // // "use client";

// // // import { useEffect, useMemo, useRef, useState } from "react";
// // // import { useRouter, useSearchParams } from "next/navigation";

// // // import { templateService } from "@/features/templates/services/templateService";
// // // import { customFieldService } from "@/features/custom-field/services/customFieldService";
// // // import { showToast } from "@/utils/Toast/toast";

// // // import CreateTemplateComponent from "../components/CreateTemplateComponent";
// // // import {
// // //   Field,
// // //   Section,
// // //   TemplateSettings,
// // // } from "../types/createTemplate.types";

// // // const TEMPLATE_NAME_REGEX = /^[A-Za-z_]+$/;

// // // const validateTemplateName = (name: string) => {
// // //   const val = name.trim();
// // //   if (!val) return "Template name is required";
// // //   if (!TEMPLATE_NAME_REGEX.test(val))
// // //     return "Only alphabets and underscore (_) are allowed";
// // //   return "";
// // // };

// // // const CreateTemplateContainer = () => {
// // //   const router = useRouter();
// // //   const searchParams = useSearchParams();
// // //   const copyFrom = searchParams.get("copyFrom");

// // //   /* ---------------- Basic Template State ---------------- */
// // //   const [templateName, setTemplateName] = useState("");
// // //   const [templateNameError, setTemplateNameError] = useState("");

// // //   const [sections, setSections] = useState<Section[]>([]);
// // //   const [fields, setFields] = useState<Field[]>([]);
// // //   const [predefinedFields, setPredefinedFields] = useState<Field[]>([]);

// // //   const [fieldSearch, setFieldSearch] = useState("");
// // //   const [isLoading, setIsLoading] = useState(false);
// // //   const [error, setError] = useState("");

// // //   /* ---------------- UI State ---------------- */
// // //   const [showNewSectionModal, setShowNewSectionModal] = useState(false);
// // //   const [showPreviewModal, setShowPreviewModal] = useState(false);
// // //   const [showCancelConfirm, setShowCancelConfirm] = useState(false);
// // //   const [showSettingsModal, setShowSettingsModal] = useState(false);
// // //   const [isFieldsDrawerOpen, setIsFieldsDrawerOpen] = useState(true);

// // //   /* ---------------- Mapping State ---------------- */
// // //   const [selectedProjects, setSelectedProjects] = useState<string[]>([]);
// // //   const [selectedProjectRoles, setSelectedProjectRoles] = useState<string[]>([]);
// // //   const [projectSearch, setProjectSearch] = useState("");
// // //   const [projectRoleSearch, setProjectRoleSearch] = useState("");
// // //   const [activeMappingTab, setActiveMappingTab] =
// // //     useState<"projects" | "projectRoles">("projects");
// // //   const [isMappingDropdownOpen, setIsMappingDropdownOpen] = useState(false);

// // //   const mappingButtonRef = useRef<HTMLDivElement>(null);
// // //   const mappingModalRef = useRef<HTMLDivElement>(null);

// // //   /* ---------------- Section Editing ---------------- */
// // //   const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
// // //   const [editSectionName, setEditSectionName] = useState("");
// // //   const [newSectionName, setNewSectionName] = useState("");

// // //   /* ---------------- Template Settings ---------------- */
// // //   const [templateSettings, setTemplateSettings] = useState<TemplateSettings>({
// // //     maximumTime: "",
// // //     spentTime: null,
// // //     estimatedHours: null,
// // //   });

// // //   /* ---------------- Derived ---------------- */
// // //   const isSettingsValid = useMemo(
// // //     () =>
// // //       !!templateSettings.maximumTime &&
// // //       templateSettings.spentTime !== null &&
// // //       templateSettings.estimatedHours !== null,
// // //     [templateSettings]
// // //   );

// // //   const isTemplateNameValid = useMemo(() => {
// // //     return !validateTemplateName(templateName);
// // //   }, [templateName]);

// // //   const availableFields = useMemo(
// // //     () =>
// // //       fields.filter(
// // //         (f) =>
// // //           !sections.some((s) => s.customFieldIds.includes(f.id)) &&
// // //           !f.isPredefined &&
// // //           f.name.toLowerCase().includes(fieldSearch.toLowerCase())
// // //       ),
// // //     [fields, sections, fieldSearch]
// // //   );

// // //   /* ---------------- Effects ---------------- */
// // //   useEffect(() => {
// // //     loadCustomFields();
// // //   }, []);

// // //   const loadCustomFields = async () => {
// // //     try {
// // //       const res = await customFieldService.getAll();
// // //       const data = await res.json();

// // //       const mapped: Field[] = data.map((f: any) => ({
// // //         id: f.id,
// // //         name: f.customFieldName,
// // //         type: f.customFieldType,
// // //         config: f.config,
// // //         isPredefined: false,
// // //       }));

// // //       setFields(mapped);
// // //     } catch {
// // //       showToast("error", "Failed to load fields");
// // //     }
// // //   };

// // //   /* ---------------- Section Actions ---------------- */
// // //   const addSection = () => {
// // //     if (!newSectionName.trim()) {
// // //       showToast("warning", "Section name required");
// // //       return;
// // //     }

// // //     setSections((prev) => [
// // //       ...prev,
// // //       {
// // //         id: Date.now().toString(),
// // //         sectionName: newSectionName,
// // //         customFieldIds: [],
// // //         isCollapsed: false,
// // //       },
// // //     ]);

// // //     setNewSectionName("");
// // //     setShowNewSectionModal(false);
// // //   };

// // //   const deleteSection = (id: string) => {
// // //     setSections((prev) => prev.filter((s) => s.id !== id));
// // //   };

// // //   const toggleSectionCollapse = (id: string) => {
// // //     setSections((prev) =>
// // //       prev.map((s) =>
// // //         s.id === id ? { ...s, isCollapsed: !s.isCollapsed } : s
// // //       )
// // //     );
// // //   };

// // //   const startEditSection = (id: string, name: string) => {
// // //     setEditingSectionId(id);
// // //     setEditSectionName(name);
// // //   };

// // //   const saveSectionEdit = () => {
// // //     if (!editingSectionId) return;

// // //     setSections((prev) =>
// // //       prev.map((s) =>
// // //         s.id === editingSectionId
// // //           ? { ...s, sectionName: editSectionName }
// // //           : s
// // //       )
// // //     );

// // //     setEditingSectionId(null);
// // //     setEditSectionName("");
// // //   };

// // //   const cancelEditSection = () => {
// // //     setEditingSectionId(null);
// // //     setEditSectionName("");
// // //   };

// // //   /* ---------------- Field Helpers ---------------- */
// // //   const getFieldById = (id: string) =>
// // //     fields.find((f) => f.id === id) ??
// // //     predefinedFields.find((f) => f.id === id);

// // //   const renderFieldInput = (_field: Field) => (
// // //     <input className="w-full border px-2 py-1 rounded" />
// // //   );

// // //   /* ---------------- Drag & Drop (no-op placeholders) ---------------- */
// // //   const handleDragStart = (_field: Field) => {};
// // //   const handleDragOver = (_e: React.DragEvent) => {};
// // //   const handleDrop = (_e: React.DragEvent, _sectionId: string) => {};
// // //   const handleFieldDragStart = () => {};
// // //   const handleFieldDragOver = () => {};
// // //   const handleFieldDrop = () => {};
// // //   const removeFieldFromSection = () => {};

// // //   /* ---------------- Mapping Helpers ---------------- */
// // //   const toggleProjectSelection = (id: string) =>
// // //     setSelectedProjects((p) =>
// // //       p.includes(id) ? p.filter((x) => x !== id) : [...p, id]
// // //     );

// // //   const toggleProjectRoleSelection = (id: string) =>
// // //     setSelectedProjectRoles((p) =>
// // //       p.includes(id) ? p.filter((x) => x !== id) : [...p, id]
// // //     );

// // //   const selectAllProjects = () => {};
// // //   const clearAllProjects = () => setSelectedProjects([]);
// // //   const selectAllProjectRoles = () => {};
// // //   const clearAllProjectRoles = () => setSelectedProjectRoles([]);
// // //   const applyMapping = () => setIsMappingDropdownOpen(false);

// // //   /* ---------------- Save / Cancel ---------------- */
// // //   const handleSave = async () => {
// // //     try {
// // //       setIsLoading(true);

// // //       await templateService.create({
// // //         templateName: templateName.trim(),
// // //         sections: sections.map(({ id, isCollapsed, ...s }) => s),
// // //         projectIds: selectedProjects,
// // //         projectRoleIds: selectedProjectRoles,
// // //         templateSettings,
// // //       });

// // //       showToast("success", "Template created");
// // //       router.push("/templates/viewAllTemplates");
// // //     } catch {
// // //       showToast("error", "Create template failed");
// // //     } finally {
// // //       setIsLoading(false);
// // //     }
// // //   };

// // //   const handleCancelClick = () => setShowCancelConfirm(true);
// // //   const handleCancelNo = () => setShowCancelConfirm(false);
// // //   const handleCancelYes = () => router.push("/templates/viewAllTemplates");

// // //   return (
// // //     <CreateTemplateComponent
// // //       templateName={templateName}
// // //       templateNameError={templateNameError}
// // //       sections={sections}
// // //       availableFields={availableFields}
// // //       fieldSearch={fieldSearch}
// // //       isLoading={isLoading}
// // //       error={error}
// // //       showNewSectionModal={showNewSectionModal}
// // //       showPreviewModal={showPreviewModal}
// // //       showCancelConfirm={showCancelConfirm}
// // //       showSettingsModal={showSettingsModal}
// // //       isFieldsDrawerOpen={isFieldsDrawerOpen}
// // //       isTemplateNameValid={isTemplateNameValid}
// // //       isSettingsValid={isSettingsValid}
// // //       copyFrom={copyFrom}

// // //       setTemplateName={setTemplateName}
// // //       setFieldSearch={setFieldSearch}
// // //       setShowNewSectionModal={setShowNewSectionModal}
// // //       setShowPreviewModal={setShowPreviewModal}
// // //       setShowCancelConfirm={setShowCancelConfirm}
// // //       setShowSettingsModal={setShowSettingsModal}
// // //       setIsFieldsDrawerOpen={setIsFieldsDrawerOpen}

// // //       handleSave={handleSave}
// // //       handleCancelClick={handleCancelClick}
// // //       handleCancelYes={handleCancelYes}
// // //       handleCancelNo={handleCancelNo}

// // //       addSection={addSection}
// // //       deleteSection={deleteSection}
// // //       toggleSectionCollapse={toggleSectionCollapse}

// // //       renderFieldInput={renderFieldInput}
// // //       handleDragStart={handleDragStart}
// // //     />
// // //   );
// // // };

// // // export default CreateTemplateContainer;

// // "use client";
 
// // import React, { useEffect, useMemo, useState } from "react";
// // import { useRouter, useSearchParams } from "next/navigation";

// // import { templateService } from "@/features/templates/services/templateService";
// // import { customFieldService } from "@/features/custom-field/services/customFieldService";
// // import { showToast } from "@/utils/Toast/toast";

// // import CreateTemplateComponent from "../components/CreateTemplateComponent";
// // import { CreateTemplateRequestDTO, CustomFieldFromAPI, Field, MappingTab, Section, TemplateSettings } from "../types/createTemplate.types";
// // import { Project } from "@/features/projects/types/detailedProjectView.types";
// // import { ProjectRole } from "@/features/project-role-template-mapping/create-projectrole/types/CreateProjectRoletypes";

 
// // const TEMPLATE_NAME_REGEX = /^[A-Za-z_]+$/;
 
// // const PREDEFINED_FIELD_NAMES = [
// //   "Issue Type",
// //   "Issue Name",
// //   "Priority",
// //   "Status",
// //   "Parent Issue",
// //   "Assigned To",
// //   "Planned Start Date",
// //   "Planned End Date",
// //   "Planned Period",
// //   "Estimated Hours",
// //   "Actual Period",
// //   "Actual Hours",
// //   "Attachment",
// // ];
 
// // const validateTemplateName = (name: string) => {
// //   const trimmed = name.trim();
// //   if (!trimmed) return "Template name is required";
// //   if (!TEMPLATE_NAME_REGEX.test(trimmed))
// //     return "Only alphabets and underscore (_) are allowed";
// //   return "";
// // };
 
// // export default function TemplateCreationFormContainer() {
// //   const router = useRouter();
// //   const searchParams = useSearchParams();
// //   const copyFrom = searchParams.get("copyFrom");
// //   const isCopyMode = Boolean(copyFrom);
 
// //   // =======================
// //   // Core states (data model)
// //   // =======================
// //   const [templateName, setTemplateName] = useState("");
// //   const [templateNameError, setTemplateNameError] = useState("");
// //   const [sections, setSections] = useState<Section[]>([]);
// //   const [fields, setFields] = useState<Field[]>([]);
// //   const [predefinedFields, setPredefinedFields] = useState<Field[]>([]);
// //   const [fieldValues, setFieldValues] = useState<Record<string, any>>({});
 
// //   const [projects, setProjects] = useState<Project[]>([]);
// //   const [projectRoles, setProjectRoles] = useState<ProjectRole[]>([]);
// //   const [selectedProjects, setSelectedProjects] = useState<string[]>([]);
// //   const [selectedProjectRoles, setSelectedProjectRoles] = useState<string[]>([]);
 
// //   const [existingTemplateNames, setExistingTemplateNames] = useState<string[]>([]);
// //   const [isDuplicateName, setIsDuplicateName] = useState(false);
 
// //   const [templateSettings, setTemplateSettings] = useState<TemplateSettings>({
// //     maximumTime: "",
// //     spentTime: null,
// //     estimatedHours: null,
// //   });
 
// //   const [activeMappingTab, setActiveMappingTab] = useState<MappingTab>("projects");
// //   const [projectSearch, setProjectSearch] = useState("");
// //   const [projectRoleSearch, setProjectRoleSearch] = useState("");
// //   const [fieldSearch, setFieldSearch] = useState("");
 
// //   const [isLoading, setIsLoading] = useState(false);
// //   const [error, setError] = useState("");
 
// //   // =======================
// //   // Derived states
// //   // =======================
// //   const isSettingsValid = useMemo(() => {
// //     return (
// //       templateSettings.maximumTime !== "" &&
// //       templateSettings.spentTime !== null &&
// //       templateSettings.estimatedHours !== null
// //     );
// //   }, [templateSettings]);
 
// //   const usedFieldIds = useMemo(() => {
// //     const ids = new Set<string>();
// //     sections.forEach((s) => s.customFieldIds.forEach((id) => ids.add(id)));
// //     return ids;
// //   }, [sections]);
 
// //   const availableFields = useMemo(() => {
// //     const q = fieldSearch.trim().toLowerCase();
// //     const customFields = fields.filter((f) => !f.isPredefined && !usedFieldIds.has(f.id));
// //     if (!q) return customFields;
// //     return customFields.filter(
// //       (f) => f.name.toLowerCase().includes(q) || f.type.toLowerCase().includes(q)
// //     );
// //   }, [fields, usedFieldIds, fieldSearch]);
 
// //   const filteredProjects = useMemo(() => {
// //     const q = projectSearch.toLowerCase();
// //     return projects.filter(
// //       (p) =>
// //         p.projectName.toLowerCase().includes(q) ||
// //         p.projectCode.toLowerCase().includes(q)
// //     );
// //   }, [projects, projectSearch]);
 
// //   const filteredProjectRoles = useMemo(() => {
// //     const q = (projectRoleSearch ?? "").toLowerCase();
// //     return projectRoles.filter((r) => {
// //       const name = (r.name ?? "").toLowerCase();
// //       const desc = (r.description ?? "").toLowerCase();
// //       return name.includes(q) || desc.includes(q);
// //     });
// //   }, [projectRoles, projectRoleSearch]);
 
// //   const isTemplateNameValid = useMemo(() => {
// //     const baseErr = validateTemplateName(templateName);
// //     if (baseErr) return false;
// //     if (isDuplicateName) return false;
// //     return true;
// //   }, [templateName, isDuplicateName]);
 
// //   // =======================
// //   // Data loaders
// //   // =======================
// //   const loadCustomFields = async () => {
// //     try {
// //       const response = await customFieldService.getAll();
 
// //       // if your service already returns json, remove below block
// //       if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
// //       const res: CustomFieldFromAPI[] = await response.json();
 
// //       const mapped: Field[] = (res || []).map((f: any) => ({
// //         id: f?.id || f?.customFieldId || "",
// //         name: f?.customFieldName || f?.name || "Unnamed Field",
// //         type: f?.customFieldType || f?.type || "Unknown",
// //         config: f?.config || {},
// //         isPredefined: false,
// //       }));
 
// //       const cleaned = mapped.filter((f) => Boolean(f.id));
 
// //       const predefined: Field[] = [];
// //       const custom: Field[] = [];
 
// //       cleaned.forEach((field) => {
// //         if (PREDEFINED_FIELD_NAMES.includes(field.name)) {
// //           predefined.push({ ...field, isPredefined: true });
// //         } else {
// //           custom.push(field);
// //         }
// //       });
 
// //       const sortedPredefined = PREDEFINED_FIELD_NAMES.map((name) =>
// //         predefined.find((f) => f.name === name)
// //       ).filter((f): f is Field => f !== undefined);
 
// //       setPredefinedFields(sortedPredefined);
// //       setFields([...sortedPredefined, ...custom]);
 
// //       // init default Issue Details section (only create mode)
// //       if (sections.length === 0 && !isCopyMode) {
// //         setSections([
// //           {
// //             id: "general_details",
// //             sectionName: "Issue Details",
// //             customFieldIds: sortedPredefined.map((f) => f.id),
// //             isPredefined: true,
// //             isCollapsed: false,
// //           },
// //         ]);
// //       }
 
// //       // Priority default
// //       const priorityField = sortedPredefined.find((f) => f.name === "Priority");
// //       if (priorityField) {
// //         setFieldValues((prev) => ({
// //           ...prev,
// //           [priorityField.id]: prev[priorityField.id] ?? priorityField.config?.defaultValue ?? "Low",
// //         }));
// //       }
// //     } catch (err) {
// //       console.error("Failed to load custom fields:", err);
// //       showToast("error", "Failed to load fields");
// //       setFields([]);
// //       setPredefinedFields([]);
// //     }
// //   };
 
// //   const loadProjects = async () => {
// //     try {
// //       const res = await templateService.getAllProjects();
// //       const mapped = (res || [])
// //         .map((p: any) => ({
// //           id: String(p?.id ?? ""),
// //           projectName: String(p?.projectName ?? ""),
// //           projectCode: String(p?.projectCode ?? ""),
// //         }))
// //         .filter((p: any) => p.id && p.projectName);
 
// //       setProjects(mapped);
// //     } catch (err) {
// //       console.error("Failed to load projects:", err);
// //       showToast("error", "Failed to load projects");
// //       setProjects([]);
// //     }
// //   };
 
// //   const loadProjectRoles = async () => {
// //     try {
// //       const res = await templateService.getAllProjectRoles();
// //       const mapped = (res || [])
// //         .map((r: any) => ({
// //           id: String(r?.id ?? ""),
// //           name: String(r?.projectRoleName ?? ""),
// //           description: "",
// //         }))
// //         .filter((r: any) => r.id && r.name);
 
// //       setProjectRoles(mapped);
// //     } catch (err) {
// //       console.error("Failed to load project roles:", err);
// //       showToast("error", "Failed to load project roles");
// //       setProjectRoles([]);
// //     }
// //   };
 
// //   const loadExistingTemplates = async () => {
// //     try {
// //       const response = await templateService.getAllTemplates();
// //       if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
// //       const list: any[] = await response.json();
 
// //       const names = (list || [])
// //         .map((t: any) => (t?.templateName ? String(t.templateName).trim() : ""))
// //         .filter(Boolean);
 
// //       setExistingTemplateNames(names);
// //     } catch (err) {
// //       console.error("Failed to load templates list:", err);
// //     }
// //   };
 
// //   const loadCopyTemplate = async (id: string) => {
// //     try {
// //       const res: any = await templateService.getById(id);
 
// //       setTemplateName(`${res.templateName ?? ""}_Copy`);
 
// //       if (Array.isArray(res.sections) && res.sections.length > 0) {
// //         const copiedSections: Section[] = res.sections.map((s: any, idx: number) => ({
// //           id: idx === 0 ? "general_details" : `section-${Date.now()}-${idx}`,
// //           sectionName: s.sectionName,
// //           customFieldIds: Array.isArray(s.customFieldIds) ? s.customFieldIds : [],
// //           isPredefined: idx === 0,
// //           isCollapsed: false,
// //         }));
// //         setSections(copiedSections);
// //       }
 
// //       if (Array.isArray(res.projectIds)) setSelectedProjects(res.projectIds);
// //       if (Array.isArray(res.projectRoleIds)) setSelectedProjectRoles(res.projectRoleIds);
 
// //       if (res.templateSettings) {
// //         setTemplateSettings({
// //           maximumTime: res.templateSettings.maximumTime ?? "",
// //           spentTime: res.templateSettings.spentTime ?? null,
// //           estimatedHours: res.templateSettings.estimatedHours ?? null,
// //         });
// //       }
// //     } catch (err) {
// //       console.error("Copy load error:", err);
// //       showToast("error", "Failed to load template for copy");
// //     }
// //   };
 
// //   // =======================
// //   // Effects
// //   // =======================
// //   useEffect(() => {
// //     loadCustomFields();
// //     loadProjects();
// //     loadProjectRoles();
// //     loadExistingTemplates();
// //     // eslint-disable-next-line react-hooks/exhaustive-deps
// //   }, []);
 
// //   useEffect(() => {
// //     if (copyFrom) loadCopyTemplate(copyFrom);
// //     // eslint-disable-next-line react-hooks/exhaustive-deps
// //   }, [copyFrom]);
 
// //   useEffect(() => {
// //     const name = templateName.trim();
// //     if (!name) {
// //       setIsDuplicateName(false);
// //       return;
// //     }
 
// //     const exists = existingTemplateNames.some(
// //       (n) => n.toLowerCase() === name.toLowerCase()
// //     );
 
// //     setIsDuplicateName(exists);
 
// //     if (exists) {
// //       setTemplateNameError(`The template ${name} already exists`);
// //     } else {
// //       setTemplateNameError(validateTemplateName(name));
// //     }
// //   }, [templateName, existingTemplateNames]);
 
// //   // =======================
// //   // Actions
// //   // =======================
// //   const toggleProjectSelection = (projectId: string) => {
// //     setSelectedProjects((prev) =>
// //       prev.includes(projectId) ? prev.filter((id) => id !== projectId) : [...prev, projectId]
// //     );
// //   };
 
// //   const toggleProjectRoleSelection = (roleId: string) => {
// //     setSelectedProjectRoles((prev) =>
// //       prev.includes(roleId) ? prev.filter((id) => id !== roleId) : [...prev, roleId]
// //     );
// //   };
 
// //   const selectAllProjects = () => setSelectedProjects(filteredProjects.map((p) => p.id));
// //   const clearAllProjects = () => setSelectedProjects([]);
// //   const selectAllProjectRoles = () => setSelectedProjectRoles(filteredProjectRoles.map((r) => r.id));
// //   const clearAllProjectRoles = () => setSelectedProjectRoles([]);
 
// //   const onCancelNavigate = () => router.push("/templates/viewAllTemplates");
 
// //   const handleSave = async () => {
// //     const nameError = validateTemplateName(templateName);
 
// //     if (nameError) {
// //       setTemplateNameError(nameError);
// //       showToast("warning", nameError);
// //       return;
// //     }
 
// //     if (isDuplicateName) {
// //       const msg = `The template ${templateName.trim()} already exists`;
// //       setTemplateNameError(msg);
// //       showToast("error", msg);
// //       return;
// //     }
 
// //     if (sections.length === 0) {
// //       setError("At least one section is required");
// //       showToast("warning", "At least one section is required");
// //       return;
// //     }
 
// //     const templateData: CreateTemplateRequestDTO = {
// //       templateName: templateName.trim(),
// //       sections: sections.map(({ id, isPredefined, isCollapsed, ...section }) => section),
// //       projectIds: selectedProjects,
// //       projectRoleIds: selectedProjectRoles,
// //       templateSettings: {
// //         maximumTime: templateSettings.maximumTime,
// //         spentTime: templateSettings.spentTime!,
// //         estimatedHours: templateSettings.estimatedHours!,
// //       },
// //     };
 
// //     try {
// //       setIsLoading(true);
// //       setError("");
 
// //       const response = await templateService.create(templateData);
// //       console.log("Template Data:", JSON.stringify(templateData, null, 2));
// //       console.log("Server Response:", response);
 
// //       showToast("success", "Template created successfully!");
// //       router.push("/templates/viewAllTemplates");
// //     } catch (err: any) {
// //       const errorMessage =
// //         err?.response?.data?.message ||
// //         err?.response?.data ||
// //         err?.message ||
// //         "Failed to create template. Please try again.";
 
// //       setError(errorMessage);
// //       console.error("Error creating template:", err);
// //       showToast("error", errorMessage);
// //     } finally {
// //       setIsLoading(false);
// //     }
// //   };
 
// //   // =======================
// //   // Pack model + actions
// //   // =======================
// //   const model = {
// //     copyFrom,
// //     isCopyMode,
 
// //     templateName,
// //     templateNameError,
// //     isDuplicateName,
// //     isTemplateNameValid,
 
// //     sections,
// //     fields,
// //     predefinedFields,
// //     availableFields,
// //     fieldValues,
 
// //     projects,
// //     projectRoles,
// //     filteredProjects,
// //     filteredProjectRoles,
 
// //     selectedProjects,
// //     selectedProjectRoles,
 
// //     activeMappingTab,
// //     projectSearch,
// //     projectRoleSearch,
// //     fieldSearch,
 
// //     templateSettings,
// //     isSettingsValid,
 
// //     isLoading,
// //     error,
// //   };
 
// //   const actions = {
// //     setTemplateName,
// //     setTemplateNameError,
// //     setSections,
// //     setFieldValues,
 
// //     setActiveMappingTab,
// //     setProjectSearch,
// //     setProjectRoleSearch,
// //     setFieldSearch,
 
// //     setTemplateSettings,
 
// //     toggleProjectSelection,
// //     toggleProjectRoleSelection,
// //     selectAllProjects,
// //     clearAllProjects,
// //     selectAllProjectRoles,
// //     clearAllProjectRoles,
 
// //     onCancelNavigate,
// //     handleSave,
// //   };
 
// //   return <CreateTemplateComponent model={model} actions={actions} />;
// // }
 

// // containers.tsx
// import React, {
//   useState,
//   useEffect,
//   useRef,
//   useMemo,
//   ChangeEvent,
//   FocusEvent,
//   KeyboardEvent,
//   DragEvent,
// } from "react";
// import { useRouter, useSearchParams } from "next/navigation";
// import { templateService } from "@/services/templateService";
// import { customFieldService } from "@/services/customFieldService";
// import {
//   TemplateSectionDTO,
//   CreateTemplateRequestDTO,
//   CustomFieldFromAPI,
//   Field,
//   Section,
//   TEMPLATE_NAME_REGEX,
//   PREDEFINED_FIELD_NAMES,
// } from "./types";
// import { TemplateForm } from "./components";

// const TemplateCreationContainer: React.FC = () => {
//   // State variables
//   const [templateName, setTemplateName] = useState<string>("");
//   const [templateNameError, setTemplateNameError] = useState<string>("");
//   const [sections, setSections] = useState<Section[]>([]);
//   const [fields, setFields] = useState<Field[]>([]);
//   const [predefinedFields, setPredefinedFields] = useState<Field[]>([]);
//   const [fieldSearch, setFieldSearch] = useState<string>("");
//   const [fieldValues, setFieldValues] = useState<Record<string, any>>({});
//   const [isLoading, setIsLoading] = useState<boolean>(false);
//   const [error, setError] = useState<string>("");

//   const [projectRoles, setProjectRoles] = useState<
//     { id: string; name: string; description?: string }[]
//   >([]);
//   const [projects, setProjects] = useState<
//     { id: string; projectName: string; projectCode: string }[]
//   >([]);
//   const [existingTemplateNames, setExistingTemplateNames] = useState<string[]>([]);

//   const [showNewSectionModal, setShowNewSectionModal] = useState<boolean>(false);
//   const [newSectionName, setNewSectionName] = useState<string>("");

//   const [showPreviewModal, setShowPreviewModal] = useState<boolean>(false);
//   const [showCancelConfirm, setShowCancelConfirm] = useState<boolean>(false);
//   const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);

//   const [activeMappingTab, setActiveMappingTab] = useState<"projects" | "projectRoles">(
//     "projects"
//   );
//   const [isMappingDropdownOpen, setIsMappingDropdownOpen] = useState<boolean>(false);
//   const [projectSearch, setProjectSearch] = useState<string>("");
//   const [projectRoleSearch, setProjectRoleSearch] = useState<string>("");
//   const [selectedProjects, setSelectedProjects] = useState<string[]>([]);
//   const [selectedProjectRoles, setSelectedProjectRoles] = useState<string[]>([]);

//   const [fields, setFields] = useState<Field[]>([]);
//   const [predefinedFields, setPredefinedFields] = useState<Field[]>([]);
//   const [fieldSearch, setFieldSearch] = useState<string>("");
//   const [fieldValues, setFieldValues] = useState<Record<string, any>>({});

//   // Template Settings
//   const [templateSettings, setTemplateSettings] = useState({
//     maximumTime: "",
//     spentTime: null as boolean | null,
//     estimatedHours: null as boolean | null,
//   });

//   const isSettingsValid = useMemo(() => {
//     return (
//       templateSettings.maximumTime !== "" &&
//       templateSettings.spentTime !== null &&
//       templateSettings.estimatedHours !== null
//     );
//   }, [templateSettings]);

//   const router = useRouter();
//   const searchParams = useSearchParams();
//   const copyFrom = searchParams.get("copyFrom");
//   const isCopyMode = Boolean(copyFrom);

//   const [draggedField, setDraggedField] = useState<Field | null>(null);
//   const [draggedFieldFromSection, setDraggedFieldFromSection] = useState<{
//     sectionId: string;
//     fieldId: string;
//     index: number;
//   } | null>(null);

//   const mappingButtonRef = useRef<HTMLDivElement>(null);
//   const mappingModalRef = useRef<HTMLDivElement>(null);

//   // Load custom fields
//   const loadCustomFields = async () => {
//     try {
//       const response = await customFieldService.getAll();
//       if (!response.ok) {
//         throw new Error(`Request failed with status ${response.status}`);
//       }
//       const res: CustomFieldFromAPI[] = await response.json();
//       const mapped: Field[] = (res || []).map((f) => ({
//         id: f?.id || f?.customFieldId || "",
//         name: f?.customFieldName || f?.name || "Unnamed Field",
//         type: f?.customFieldType || f?.type || "Unknown",
//         config: f?.config || {},
//         isPredefined: false,
//       }));
//       const cleaned = mapped.filter((f) => Boolean(f.id));
//       // Separate predefined and custom fields
//       const predefined: Field[] = [];
//       const custom: Field[] = [];
//       cleaned.forEach((field) => {
//         if (PREDEFINED_FIELD_NAMES.includes(field.name)) {
//           predefined.push({ ...field, isPredefined: true });
//         } else {
//           custom.push(field);
//         }
//       });
//       // Sort predefined fields
//       const sortedPredefined = PREDEFINED_FIELD_NAMES.map((name) =>
//         predefined.find((f) => f.name === name)
//       ).filter((f): f is Field => f !== undefined);
//       setPredefinedFields(sortedPredefined);
//       // Set all fields
//       setFields([...sortedPredefined, ...custom]);
//       // Initialize General Details section if empty and not copying
//       if (sections.length === 0 && !isCopyMode) {
//         setSections([
//           {
//             id: "general_details",
//             sectionName: "Issue Details",
//             customFieldIds: sortedPredefined.map((f) => f.id),
//             isPredefined: true,
//             isCollapsed: false,
//           },
//         ]);
//       }
//       // Set default Priority field value
//       const priorityField = sortedPredefined.find((f) => f.name === "Priority");
//       if (priorityField) {
//         setFieldValues((prev) => ({
//           ...prev,
//           [priorityField.id]: priorityField.config?.defaultValue || "Low",
//         }));
//       }
//     } catch (err) {
//       console.error("Failed to load custom fields:", err);
//       // Implement showToast as needed
//     }
//   };

//   useEffect(() => {
//     loadCustomFields();
//   }, []);

//   // Load projects
//   useEffect(() => {
//     const loadProjects = async () => {
//       try {
//         const res = await templateService.getAllProjects();
//         const mapped = (res || [])
//           .map((p: any) => ({
//             id: String(p?.id ?? ""),
//             projectName: String(p?.projectName ?? ""),
//             projectCode: String(p?.projectCode ?? ""),
//           }))
//           .filter((p) => p.id && p.projectName);
//         setProjects(mapped);
//       } catch (err) {
//         // handle error
//       }
//     };
//     loadProjects();
//   }, []);

//   // Load project roles
//   useEffect(() => {
//     const loadProjectRoles = async () => {
//       try {
//         const res = await templateService.getAllProjectRoles();
//         const mapped = (res || [])
//           .map((r: any) => ({
//             id: String(r?.id ?? ""),
//             name: String(r?.projectRoleName ?? ""),
//             description: "",
//           }))
//           .filter((r) => r.id && r.name);
//         setProjectRoles(mapped);
//       } catch (err) {
//         // handle error
//       }
//     };
//     loadProjectRoles();
//   }, []);

//   // Load existing templates
//   useEffect(() => {
//     const loadExistingTemplates = async () => {
//       try {
//         const response = await templateService.getAllTemplates();
//         if (!response.ok) {
//           throw new Error(`Request failed with status ${response.status}`);
//         }
//         const list: any[] = await response.json();
//         const names = (list || [])
//           .map((t: any) => (t?.templateName ? String(t.templateName).trim() : ""))
//           .filter(Boolean);
//         setExistingTemplateNames(names);
//       } catch (err) {
//         // handle error
//       }
//     };
//     loadExistingTemplates();
//   }, []);

//   // Validate template name
//   const validateTemplateName = (name: string) => {
//     const trimmed = name.trim();
//     if (!trimmed) return "Template name is required";
//     if (!TEMPLATE_NAME_REGEX.test(trimmed))
//       return "Only alphabets and underscore (_) are allowed";
//     return "";
//   };

//   // Check duplicate name
//   const isDuplicateName = useMemo(() => {
//     const name = templateName.trim();
//     if (!name) return false;
//     return existingTemplateNames.some(
//       (n) => n.toLowerCase() === name.toLowerCase()
//     );
//   }, [templateName, existingTemplateNames]);

//   // Copy mode load
//   useEffect(() => {
//     if (!copyFrom) return;
//     const loadCopyTemplate = async () => {
//       try {
//         const res: any = await templateService.getById(copyFrom);
//         setTemplateName(`${res.templateName ?? ""}_Copy`);
//         if (Array.isArray(res.sections) && res.sections.length > 0) {
//           const copiedSections: Section[] = res.sections.map((s: any, idx: number) => ({
//             id: idx === 0 ? "general_details" : `section-${Date.now()}-${idx}`,
//             sectionName: s.sectionName,
//             customFieldIds: Array.isArray(s.customFieldIds) ? s.customFieldIds : [],
//             isPredefined: idx === 0,
//             isCollapsed: false,
//           }));
//           setSections(copiedSections);
//         }
//         if (Array.isArray(res.projectIds))
//           setSelectedProjects(res.projectIds);
//         if (Array.isArray(res.projectRoleIds))
//           setSelectedProjectRoles(res.projectRoleIds);
//         if (res.templateSettings) {
//           setTemplateSettings({
//             maximumTime: res.templateSettings.maximumTime ?? "",
//             spentTime: res.templateSettings.spentTime ?? null,
//             estimatedHours: res.templateSettings.estimatedHours ?? null,
//           });
//         }
//       } catch (err) {
//         // handle error
//       }
//     };
//     loadCopyTemplate();
//   }, [copyFrom]);

//   // Priority default value
//   useEffect(() => {
//     if (predefinedFields.length === 0) return;
//     const priorityField = predefinedFields.find((f) => f.name === "Priority");
//     if (priorityField) {
//       setFieldValues((prev) => ({
//         ...prev,
//         [priorityField.id]:
//           prev[priorityField.id] ?? priorityField.config?.defaultValue ?? "Low",
//       }));
//     }
//   }, [predefinedFields]);

//   // Drag handlers
//   const handleDragStart = (field: Field) => setDraggedField(field);
//   const handleFieldDragStart = (
//     sectionId: string,
//     fieldId: string,
//     index: number
//   ) => {
//     setDraggedFieldFromSection({ sectionId, fieldId, index });
//   };
//   const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => e.preventDefault();

//   const handleFieldDrop = (
//     e: React.DragEvent<HTMLDivElement>,
//     targetSectionId: string,
//     targetIndex: number
//   ) => {
//     e.preventDefault();
//     e.stopPropagation();

//     if (!draggedFieldFromSection) return;
//     const { sectionId: sourceSectionId, fieldId, index: sourceIndex } = draggedFieldFromSection;

//     if (sourceSectionId === targetSectionId) {
//       setSections((prev) =>
//         prev.map((section) => {
//           if (section.id === targetSectionId) {
//             const newFieldIds = [...section.customFieldIds];
//             newFieldIds.splice(sourceIndex, 1);
//             newFieldIds.splice(targetIndex, 0, fieldId);
//             return { ...section, customFieldIds: newFieldIds };
//           }
//           return section;
//         })
//       );
//     } else {
//       setSections((prev) =>
//         prev.map((section) => {
//           if (section.id === sourceSectionId) {
//             return {
//               ...section,
//               customFieldIds: section.customFieldIds.filter((id) => id !== fieldId),
//             };
//           }
//           if (section.id === targetSectionId) {
//             const newFieldIds = [...section.customFieldIds];
//             newFieldIds.splice(targetIndex, 0, fieldId);
//             return { ...section, customFieldIds: newFieldIds };
//           }
//           return section;
//         })
//       );
//     }
//     setDraggedFieldFromSection(null);
//   };

//   const handleDrop = (
//     e: React.DragEvent<HTMLDivElement>,
//     sectionId: string
//   ) => {
//     e.preventDefault();
//     if (!draggedField) return;
//     setSections((prev) =>
//       prev.map((section) => {
//         if (section.id === sectionId) {
//           if (!section.customFieldIds.includes(draggedField.id)) {
//             setFieldValues((prevVals) => {
//               if (prevVals[draggedField.id] !== undefined) return prevVals;
//               const type = draggedField.type;
//               const cfg = draggedField.config || {};
//               let defaultValue: any = "";
//               if (type === "SINGLE_SELECT") {
//                 defaultValue = cfg?.defaultValue ?? (cfg?.options?.[0] ?? "");
//               } else if (type === "DATE") {
//                 defaultValue = "";
//               } else {
//                 defaultValue = "";
//               }
//               return { ...prevVals, [draggedField.id]: defaultValue };
//             });
//             return {
//               ...section,
//               customFieldIds: [...section.customFieldIds, draggedField.id],
//             };
//           }
//         }
//         return section;
//       })
//     );
//     setDraggedField(null);
//   };

//   const removeFieldFromSection = (sectionId: string, fieldId: string) => {
//     setSections((prev) =>
//       prev.map((section) =>
//         section.id === sectionId
//           ? {
//               ...section,
//               customFieldIds: section.customFieldIds.filter((id) => id !== fieldId),
//             }
//           : section
//       )
//     );
//     setFieldValues((prev) => {
//       const clone = { ...prev };
//       delete clone[fieldId];
//       return clone;
//     });
//   };

//   // Section name validation
//   const isDuplicateSectionName = (name: string, ignoreSectionId?: string | null) => {
//     const trimmed = name.trim().toLowerCase();
//     return sections.some((s) => {
//       if (ignoreSectionId && s.id === ignoreSectionId) return false;
//       return s.sectionName.trim().toLowerCase() === trimmed;
//     });
//   };

//   const addSection = () => {
//     const sectionName = newSectionName.trim();
//     if (!sectionName) {
//       // showToast as needed
//       return;
//     }
//     if (isDuplicateSectionName(sectionName)) {
//       // showToast error
//       return;
//     }
//     const newSection: Section = {
//       id: Date.now().toString(),
//       sectionName,
//       customFieldIds: [],
//       isPredefined: false,
//       isCollapsed: false,
//     };
//     setSections((prev) => [...prev, newSection]);
//     setNewSectionName("");
//     setShowNewSectionModal(false);
//     // showToast success
//   };

//   const deleteSection = (sectionId: string) => {
//     const section = sections.find((s) => s.id === sectionId);
//     if (section?.isPredefined) {
//       // showToast warning
//       return;
//     }
//     if (sections.length <= 1) {
//       // showToast warning
//       return;
//     }
//     setSections((prev) => prev.filter((s) => s.id !== sectionId));
//     // showToast success
//   };

//   const toggleSectionCollapse = (sectionId: string) => {
//     setSections((prev) =>
//       prev.map((section) =>
//         section.id === sectionId
//           ? { ...section, isCollapsed: !section.isCollapsed }
//           : section
//       )
//     );
//   };

//   const startEditSection = (sectionId: string, currentName: string) => {
//     const section = sections.find((s) => s.id === sectionId);
//     if (section?.isPredefined) {
//       // showToast warning
//       return;
//     }
//     // set editing state
//   };

//   const saveSectionEdit = () => {
//     // save logic
//   };

//   const cancelEditSection = () => {
//     // cancel logic
//   };

//   const handleCancelClick = () => {
//     setShowCancelConfirm(true);
//   };

//   const handleCancelNo = () => {
//     setShowCancelConfirm(false);
//   };

//   const handleCancelYes = () => {
//     setShowCancelConfirm(false);
//     router.push("/templates/viewAllTemplates");
//   };

//   const handleSave = async () => {
//     const nameError = validateTemplateName(templateName);
//     if (nameError) {
//       // showToast, set error
//       return;
//     }
//     if (isDuplicateName) {
//       // showToast, set error
//       return;
//     }
//     if (sections.length === 0) {
//       setError("At least one section is required");
//       // showToast
//       return;
//     }
//     const templateData: CreateTemplateRequestDTO = {
//       templateName: templateName.trim(),
//       sections: sections.map(({ id, isPredefined, isCollapsed, ...section }) => section),
//       projectIds: selectedProjects,
//       projectRoleIds: selectedProjectRoles,
//       templateSettings: {
//         maximumTime: templateSettings.maximumTime,
//         spentTime: !!templateSettings.spentTime,
//         estimatedHours: !!templateSettings.estimatedHours,
//       },
//     };
//     try {
//       setIsLoading(true);
//       const response = await templateService.create(templateData);
//       // showToast success
//       router.push("/templates/viewAllTemplates");
//     } catch (err) {
//       // handle error
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const getFieldById = (id: string): Field | undefined => fields.find((f) => f.id === id);

//   const renderFieldInput = (field: Field) => {
//     const type = field.type;
//     const cfg = field.config || {};
//     const value = fieldValues[field.id] ?? "";

//     // Example for rendering
//     if (field.id === "priority" || type === "RADIO" || field.name === "Priority") {
//       const options: string[] = cfg?.options || [];
//       return (
//         <div className="flex items-center gap-3">
//           {options.map((opt) => (
//             <label key={opt} className="flex items-center gap-2 cursor-pointer text-black">
//               <input
//                 type="radio"
//                 name={`radio-${field.id}`}
//                 value={opt}
//                 checked={value === opt || (!value && opt === cfg?.defaultValue)}
//                 onChange={(e) =>
//                   setFieldValues((prev) => ({ ...prev, [field.id]: e.target.value }))
//                 }
//                 className="w-4 h-4"
//               />
//               <span className="text-sm">{opt}</span>
//             </label>
//           ))}
//         </div>
//       );
//     }

//     if (type === "SINGLE_SELECT") {
//       const options: string[] = cfg?.options || [];
//       return (
//         <select
//           value={value}
//           onChange={(e) =>
//             setFieldValues((prev) => ({ ...prev, [field.id]: e.target.value }))
//           }
//           className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
//         >
//           <option value="">{cfg?.placeholder || "Select"}</option>
//           {options.map((opt) => (
//             <option key={opt} value={opt}>
//               {opt}
//             </option>
//           ))}
//         </select>
//       );
//     }

//     if (type === "SINGLE_LINE_TEXT") {
//       return (
//         <input
//           type="text"
//           value={value}
//           onChange={(e) =>
//             setFieldValues((prev) => ({ ...prev, [field.id]: e.target.value }))
//           }
//           placeholder={cfg?.placeholder || field.name}
//           className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
//         />
//       );
//     }

//     if (type === "MULTI_LINE_TEXT") {
//       return (
//         <textarea
//           value={value}
//           onChange={(e) =>
//             setFieldValues((prev) => ({ ...prev, [field.id]: e.target.value }))
//           }
//           placeholder={field.name}
//           className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
//           rows={3}
//         />
//       );
//     }

//     if (type === "DATE") {
//       return (
//         <input
//           type="date"
//           value={value}
//           onChange={(e) =>
//             setFieldValues((prev) => ({ ...prev, [field.id]: e.target.value }))
//           }
//           className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
//         />
//       );
//     }

//     if (type === "TIME_LOG") {
//       return (
//         <div className="flex items-center gap-2">
//           <Clock className="w-4 h-4 text-gray-400" />
//           <input
//             type="text"
//             value={value}
//             onChange={(e) =>
//               setFieldValues((prev) => ({ ...prev, [field.id]: e.target.value }))
//             }
//             placeholder="00:00 hrs"
//             className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
//           />
//         </div>
//       );
//     }

//     if (type === "ATTACHMENT") {
//       return (
//         <div className="flex items-center gap-2">
//           <Upload className="w-4 h-4 text-gray-400" />
//           <input
//             type="file"
//             onChange={(e) => {
//               const files = e.target.files;
//               setFieldValues((prev) => ({ ...prev, [field.id]: files }));
//             }}
//             accept=".docx,.xlsx,.pdf,.jpeg,.jpg,.png"
//             className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
//             multiple
//           />
//         </div>
//       );
//     }

//     if (type === "LOOKUP") {
//       return (
//         <select
//           value={value}
//           onChange={(e) =>
//             setFieldValues((prev) => ({ ...prev, [field.id]: e.target.value }))
//           }
//           className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
//         >
//           <option value="">Select {field.name}</option>
//         </select>
//       );
//     }

//     // Default fallback
//     return (
//       <input
//         type="text"
//         value={value}
//         onChange={(e) =>
//           setFieldValues((prev) => ({ ...prev, [field.id]: e.target.value }))
//         }
//         placeholder={field.name}
//         className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
//       />
//     );
//   };

//   // Render JSX
//   return (
//     <div className="h-screen overflow-hidden bg-gray-50 flex">
//       {/* Main Content Area */}
//       {/* Pass all required props to your TemplateForm component */}
//       <TemplateForm
//         templateName={templateName}
//         templateNameError={templateNameError}
//         sections={sections}
//         getFieldById={getFieldById}
//         renderFieldInput={renderFieldInput}
//         // pass handlers
//         toggleSectionCollapse={toggleSectionCollapse}
//         startEditSection={startEditSection}
//         saveSectionEdit={saveSectionEdit}
//         cancelEditSection={cancelEditSection}
//         handleDrop={handleDrop}
//         handleFieldDrop={handleFieldDrop}
//         handleFieldDragStart={handleFieldDragStart}
//         removeFieldFromSection={removeFieldFromSection}
//         showNewSectionModal={showNewSectionModal}
//         setShowNewSectionModal={setShowNewSectionModal}
//         newSectionName={newSectionName}
//         setNewSectionName={setNewSectionName}
//         showPreviewModal={showPreviewModal}
//         setShowPreviewModal={setShowPreviewModal}
//         showCancelConfirm={showCancelConfirm}
//         setShowCancelConfirm={setShowCancelConfirm}
//         showSettingsModal={showSettingsModal}
//         setShowSettingsModal={setShowSettingsModal}
//         // ... Other props as needed
//       />
//     </div>
//   );
// };

// export default TemplateCreationContainer;


// TemplateCreationContainer.tsx
"use client";
import { useTemplateCreation } from "@/features/templates/hooks/Templates/useCreateTemplatehooks";
import CreateTemplateComponent from "../components/CreateTemplateComponent";

const CreateTemplateContainer = () => {
  const hookProps = useTemplateCreation();
  return <CreateTemplateComponent {...hookProps} />;
};

export default CreateTemplateContainer;