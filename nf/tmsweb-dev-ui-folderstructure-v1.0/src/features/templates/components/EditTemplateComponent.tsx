// // features/templates/components/EditTemplateComponent.tsx
// "use client";

// import { EditTemplateProps } from "../types/editTemplate.types";

// const EditTemplateComponent = ({
//   templateName,
//   templateNameError,
//   sections,
//   availableFields,

//   isLoading,
//   isFetching,
//   error,

//   isFieldsDrawerOpen,
//   showCancelConfirm,

//   onTemplateNameChange,
//   onSave,
//   onCancel,

//   setIsFieldsDrawerOpen,
// }: EditTemplateProps) => {
//   if (isFetching) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         Loading template...
//       </div>
//     );
//   }

//   return (
//     <div className="h-screen flex bg-gray-50">
//       {/* Main Area */}
//       <div className="flex-1 p-6">
//         <h1 className="text-2xl font-semibold mb-6">Edit Template</h1>

//         {/* Template name */}
//         <input
//           value={templateName}
//           onChange={(e) => onTemplateNameChange(e.target.value)}
//           placeholder="Template Name"
//           className="border rounded px-3 py-2 w-64"
//         />
//         {templateNameError && (
//           <p className="text-sm text-red-600 mt-1">{templateNameError}</p>
//         )}

//         {/* Actions */}
//         <div className="mt-6 flex gap-3">
//           <button
//             onClick={onCancel}
//             className="px-4 py-2 border rounded"
//           >
//             Cancel
//           </button>

//           <button
//             onClick={onSave}
//             disabled={isLoading}
//             className="px-4 py-2 bg-blue-600 text-white rounded disabled:bg-gray-400"
//           >
//             {isLoading ? "Saving..." : "Save"}
//           </button>
//         </div>

//         {error && (
//           <div className="mt-4 text-red-600 text-sm">{error}</div>
//         )}
//       </div>

//       {/* Fields Drawer */}
//       {isFieldsDrawerOpen && (
//         <aside className="w-80 border-l bg-white p-4">
//           <h3 className="font-semibold">
//             Available Fields ({availableFields.length})
//           </h3>
//         </aside>
//       )}
//     </div>
//   );
// };

// export default EditTemplateComponent;




// EditTemplateComponents.tsx
"use client";

import React from "react";
import {
  GripVertical,
  Trash2,
  Edit2,
  X,
  ChevronDown,
  Check,
  Upload,
  Clock,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Field, Section, TemplateSettings, ProjectDTO, ProjectRoleDTO } from "../../templates/types/editTemplate.types";
import { validateTemplateName } from "../hooks/Templates/useEditTemplatehooks";

// ── Props ─────────────────────────────────────────────────────────────────────
interface EditTemplateComponentProps {
  // State
  templateName: string;
  setTemplateName: (v: string) => void;
  templateNameError: string;
  setTemplateNameError: (v: string) => void;
  sections: Section[];
  isFieldsDrawerOpen: boolean;
  setIsFieldsDrawerOpen: (v: boolean) => void;
  isLoading: boolean;
  isFetching: boolean;
  error: string;
  fields: Field[];
  predefinedFields: Field[];
  fieldSearch: string;
  setFieldSearch: (v: string) => void;
  fieldValues: Record<string, any>;
  setFieldValues: React.Dispatch<React.SetStateAction<Record<string, any>>>;
  selectedProjects: string[];
  selectedProjectRoles: string[];
  projectSearch: string;
  setProjectSearch: (v: string) => void;
  projectRoleSearch: string;
  setProjectRoleSearch: (v: string) => void;
  activeMappingTab: "projects" | "projectRoles";
  setActiveMappingTab: (v: "projects" | "projectRoles") => void;
  isMappingDropdownOpen: boolean;
  setIsMappingDropdownOpen: (v: boolean | ((prev: boolean) => boolean)) => void;
  showNewSectionModal: boolean;
  setShowNewSectionModal: (v: boolean) => void;
  newSectionName: string;
  setNewSectionName: (v: string) => void;
  editingSectionId: string | null;
  editSectionName: string;
  setEditSectionName: (v: string) => void;
  showPreviewModal: boolean;
  setShowPreviewModal: (v: boolean) => void;
  showCancelConfirm: boolean;
  showSettingsModal: boolean;
  setShowSettingsModal: (v: boolean) => void;
  templateSettings: TemplateSettings;
  setTemplateSettings: React.Dispatch<React.SetStateAction<TemplateSettings>>;
  isDuplicateName: boolean;
  // Refs
  mappingButtonRef: React.RefObject<HTMLDivElement>;
  mappingModalRef: React.RefObject<HTMLDivElement>;
  // Derived
  isSettingsValid: boolean;
  usedFieldIds: Set<string>;
  availableFields: Field[];
  isTemplateNameValid: boolean;
  filteredProjects: ProjectDTO[];
  filteredProjectRoles: ProjectRoleDTO[];
  // Handlers
  getFieldById: (id: string) => Field | undefined;
  refreshFields: () => void;
  handleDragStart: (field: Field) => void;
  handleDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
  handleFieldDragStart: (sectionId: string, fieldId: string, index: number) => void;
  handleFieldDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
  handleFieldDrop: (e: React.DragEvent<HTMLDivElement>, targetSectionId: string, targetIndex: number) => void;
  handleDrop: (e: React.DragEvent<HTMLDivElement>, sectionId: string) => void;
  removeFieldFromSection: (sectionId: string, fieldId: string) => void;
  addSection: () => void;
  deleteSection: (sectionId: string) => void;
  toggleSectionCollapse: (sectionId: string) => void;
  startEditSection: (sectionId: string, currentName: string) => void;
  saveSectionEdit: () => void;
  cancelEditSection: () => void;
  toggleProjectSelection: (id: string) => void;
  toggleProjectRoleSelection: (id: string) => void;
  selectAllProjects: () => void;
  clearAllProjects: () => void;
  selectAllProjectRoles: () => void;
  clearAllProjectRoles: () => void;
  applyMapping: () => void;
  handleCancelClick: () => void;
  handleCancelNo: () => void;
  handleCancelYes: () => void;
  handleUpdate: () => void;
}

export const EditTemplateComponent: React.FC<EditTemplateComponentProps> = (props) => {
  const {
    templateName,
    setTemplateName,
    templateNameError,
    setTemplateNameError,
    sections,
    isFieldsDrawerOpen,
    setIsFieldsDrawerOpen,
    isLoading,
    error,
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
    mappingButtonRef,
    mappingModalRef,
    isSettingsValid,
    availableFields,
    isTemplateNameValid,
    filteredProjects,
    filteredProjectRoles,
    getFieldById,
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
  } = props;

  // ── renderFieldInput ──────────────────────────────────────────────────────────
  const renderFieldInput = (field: Field) => {
    const type = field.type;
    const cfg = field.config || {};
    const value = fieldValues[field.id] ?? "";

    if (field.id === "priority" || type === "RADIO" || field.name === "Priority") {
      const options: string[] = cfg?.options || [];
      return (
        <div className="flex items-center gap-3">
          {options.map((opt) => (
            <label key={opt} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name={`radio-${field.id}`}
                value={opt}
                checked={value === opt || (!value && opt === cfg?.defaultValue)}
                onChange={(e) =>
                  setFieldValues((prev) => ({ ...prev, [field.id]: e.target.value }))
                }
                className="w-4 h-4"
              />
              <span className="text-sm">{opt}</span>
            </label>
          ))}
        </div>
      );
    }

    if (type === "SINGLE_SELECT") {
      const options: string[] = cfg?.options || [];
      return (
        <select
          value={value}
          onChange={(e) =>
            setFieldValues((prev) => ({ ...prev, [field.id]: e.target.value }))
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
        >
          <option value="">{cfg?.placeholder || "Select"}</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      );
    }

    if (type === "SINGLE_LINE_TEXT") {
      return (
        <input
          type="text"
          value={value}
          minLength={cfg?.minLength}
          maxLength={cfg?.maxLength}
          onChange={(e) =>
            setFieldValues((prev) => ({ ...prev, [field.id]: e.target.value }))
          }
          placeholder={cfg?.placeholder || field.name}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
        />
      );
    }

    if (type === "MULTI_LINE_TEXT") {
      return (
        <textarea
          value={value}
          minLength={cfg?.minLength}
          maxLength={cfg?.maxLength}
          onChange={(e) =>
            setFieldValues((prev) => ({ ...prev, [field.id]: e.target.value }))
          }
          placeholder={field.name}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
          rows={3}
        />
      );
    }

    if (type === "DATE") {
      return (
        <input
          type="date"
          value={value}
          onChange={(e) =>
            setFieldValues((prev) => ({ ...prev, [field.id]: e.target.value }))
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
        />
      );
    }

    if (type === "TIME_LOG") {
      return (
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={value}
            onChange={(e) =>
              setFieldValues((prev) => ({ ...prev, [field.id]: e.target.value }))
            }
            placeholder="00:00 hrs"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
          />
        </div>
      );
    }

    if (type === "ATTACHMENT") {
      return (
        <div className="flex items-center gap-2">
          <Upload className="w-4 h-4 text-gray-400" />
          <input
            type="file"
            onChange={(e) => {
              const files = e.target.files;
              setFieldValues((prev) => ({ ...prev, [field.id]: files }));
            }}
            accept=".docx,.xlsx,.pdf,.jpeg,.jpg,.png"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
            multiple
          />
        </div>
      );
    }

    if (type === "LOOKUP") {
      return (
        <select
          value={value}
          onChange={(e) =>
            setFieldValues((prev) => ({ ...prev, [field.id]: e.target.value }))
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
        >
          <option value="">Select {field.name}</option>
        </select>
      );
    }

    return (
      <input
        type="text"
        value={value}
        onChange={(e) =>
          setFieldValues((prev) => ({ ...prev, [field.id]: e.target.value }))
        }
        placeholder={field.name}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
      />
    );
  };

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <div className="h-screen overflow-hidden bg-gray-50 flex">
      {/* Main Content Area */}
      <div
        className={`flex-1 p-6 transition-all duration-300 ${
          isFieldsDrawerOpen ? "mr-80" : "mr-0"
        }`}
      >
        <div className="max-w-7xl mx-auto h-full flex flex-col">

          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-semibold text-black">Edit Template</h1>
            <div className="flex gap-3">
              <button
                onClick={handleCancelClick}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-black"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowPreviewModal(true)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-black"
              >
                Preview
              </button>
              <button
                onClick={handleUpdate}
                disabled={isLoading || !isTemplateNameValid}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isLoading ? (
                  <>
                    <span className="animate-spin">⏳</span>
                    Updating...
                  </>
                ) : (
                  "Save"
                )}
              </button>
            </div>
          </div>

          {/* Horizontal line */}
          <div className="border-t border-gray-300 mb-6" />

          {/* Template Name and Mapping */}
          <div className="flex gap-6 mb-6">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-2 text-black">
                Template Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Enter template name"
                value={templateName}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === "" || /^[A-Za-z_]*$/.test(value)) {
                    setTemplateName(value);
                    const err = validateTemplateName(value);
                    setTemplateNameError(err);
                  }
                }}
                onBlur={() => {
                  const err = validateTemplateName(templateName);
                  setTemplateNameError(err);
                }}
                className={`w-64 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 text-black ${
                  templateNameError
                    ? "border-red-400 focus:ring-red-200"
                    : "border-gray-300 focus:ring-blue-500"
                }`}
              />
              {templateNameError && (
                <p className="text-xs text-red-600 mt-1">{templateNameError}</p>
              )}
            </div>

            {/* Mapping Dropdown */}
            <div className="flex-1 relative" ref={mappingButtonRef}>
              <label className="block text-sm font-medium mb-2 text-black">Mapping</label>
              <div
                onClick={() => setIsMappingDropdownOpen((prev) => !prev)}
                className={`flex items-center justify-between w-64 px-3 py-2 border rounded-lg bg-white cursor-pointer transition-all ${
                  isMappingDropdownOpen
                    ? "border-blue-500 ring-2 ring-blue-100"
                    : "border-gray-300 hover:border-gray-400"
                }`}
              >
                <span className="text-sm text-blue-600 underline font-medium">
                  {selectedProjects.length} Project, {selectedProjectRoles.length} Project Role
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-gray-500 transition-transform ${
                    isMappingDropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </div>

              <button
                onClick={() => setShowSettingsModal(true)}
                className="absolute right-0 top-0 p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                title="Template Settings"
              >
                ⚙️
              </button>

              {/* Mapping Modal */}
              {isMappingDropdownOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-6">
                  <div
                    className="absolute inset-0 bg-black/30"
                    onClick={() => setIsMappingDropdownOpen(false)}
                  />
                  <div
                    ref={mappingModalRef}
                    className="relative z-10 w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col"
                    style={{ maxHeight: "85vh", fontFamily: "'Poppins', sans-serif" }}
                  >
                    <style>{`@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');`}</style>

                    {/* Modal Header */}
                    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                      <h2 className="text-lg font-semibold text-gray-900">Mapping</h2>
                      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
                        <button
                          onClick={() => setActiveMappingTab("projects")}
                          className={`px-5 py-1.5 text-sm font-medium rounded-md transition ${
                            activeMappingTab === "projects"
                              ? "bg-blue-600 text-white shadow-sm"
                              : "text-gray-600 hover:text-gray-900"
                          }`}
                        >
                          Project
                        </button>
                        <button
                          onClick={() => setActiveMappingTab("projectRoles")}
                          className={`px-5 py-1.5 text-sm font-medium rounded-md transition ${
                            activeMappingTab === "projectRoles"
                              ? "bg-blue-600 text-white shadow-sm"
                              : "text-gray-600 hover:text-gray-900"
                          }`}
                        >
                          Project Role
                        </button>
                      </div>
                      <button
                        onClick={() => setIsMappingDropdownOpen(false)}
                        className="p-2 hover:bg-gray-100 rounded-lg"
                      >
                        <X className="w-5 h-5 text-gray-500" />
                      </button>
                    </div>

                    {/* Sub-header */}
                    <div className="px-6 pt-4 pb-3 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-gray-800">
                          {activeMappingTab === "projects"
                            ? "Project Mapped"
                            : "Project Role Mapped"}
                        </h3>
                        <div className="relative w-64">
                          <svg
                            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
                            fill="none" stroke="currentColor" viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
                          </svg>
                          <input
                            type="text"
                            placeholder={`Search ${
                              activeMappingTab === "projects" ? "Project" : "Project Role"
                            }...`}
                            value={
                              activeMappingTab === "projects" ? projectSearch : projectRoleSearch
                            }
                            onChange={(e) =>
                              activeMappingTab === "projects"
                                ? setProjectSearch(e.target.value)
                                : setProjectRoleSearch(e.target.value)
                            }
                            className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-black bg-gray-50"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex gap-2">
                          {activeMappingTab === "projects" ? (
                            <>
                              <button
                                onClick={selectAllProjects}
                                className="px-3 py-1.5 text-xs font-semibold text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
                              >
                                Select All
                              </button>
                              <button
                                onClick={clearAllProjects}
                                className="px-3 py-1.5 text-xs font-semibold text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                              >
                                Clear
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={selectAllProjectRoles}
                                className="px-3 py-1.5 text-xs font-semibold text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
                              >
                                Select All
                              </button>
                              <button
                                onClick={clearAllProjectRoles}
                                className="px-3 py-1.5 text-xs font-semibold text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                              >
                                Clear
                              </button>
                            </>
                          )}
                        </div>
                        <span className="text-xs text-gray-500">
                          {activeMappingTab === "projects"
                            ? `${selectedProjects.length} selected`
                            : `${selectedProjectRoles.length} selected`}
                        </span>
                      </div>
                    </div>

                    {/* Scrollable list */}
                    <div className="flex-1 overflow-y-auto px-6 pb-4" style={{ minHeight: 0 }}>
                      {activeMappingTab === "projects"
                        ? (() => {
                            const sorted = [...filteredProjects].sort((a, b) =>
                              selectedProjects.includes(a.id) === selectedProjects.includes(b.id)
                                ? 0
                                : selectedProjects.includes(a.id) ? -1 : 1
                            );
                            const grouped: Record<string, typeof filteredProjects> = {};
                            sorted.forEach((project) => {
                              const group = project.projectName.includes(".")
                                ? project.projectName.split(".")[0]
                                : project.projectCode.split(".")[0] || "Other";
                              if (!grouped[group]) grouped[group] = [];
                              grouped[group].push(project);
                            });
                            return Object.entries(grouped).map(([groupName, groupProjects]) => (
                              <div key={groupName} className="mb-4">
                                <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 mt-1">
                                  {groupName}
                                </div>
                                <div className="grid grid-cols-4 gap-x-4 gap-y-2">
                                  {groupProjects.map((project) => (
                                    <div
                                      key={project.id}
                                      onClick={() => toggleProjectSelection(project.id)}
                                      className="flex items-start gap-2 cursor-pointer group"
                                    >
                                      <div
                                        className={`w-4 h-4 mt-0.5 border-2 rounded flex items-center justify-center flex-shrink-0 transition-all ${
                                          selectedProjects.includes(project.id)
                                            ? "bg-blue-600 border-blue-600"
                                            : "border-gray-400 bg-white group-hover:border-blue-400"
                                        }`}
                                      >
                                        {selectedProjects.includes(project.id) && (
                                          <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
                                        )}
                                      </div>
                                      <span className="text-xs text-gray-700 break-words group-hover:text-blue-600 transition-colors">
                                        {project.projectName}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ));
                          })()
                        : (() => {
                            const sorted = [...filteredProjectRoles].sort((a, b) =>
                              selectedProjectRoles.includes(a.id) ===
                              selectedProjectRoles.includes(b.id)
                                ? 0
                                : selectedProjectRoles.includes(a.id) ? -1 : 1
                            );
                            const grouped: Record<string, typeof filteredProjectRoles> = {};
                            sorted.forEach((role) => {
                              const group = role.projectRoleName.includes(".")
                                ? role.projectRoleName.split(".")[0]
                                : role.projectRoleName.split(" ")[0] || "Other";
                              if (!grouped[group]) grouped[group] = [];
                              grouped[group].push(role);
                            });
                            return Object.entries(grouped).map(([groupName, groupRoles]) => (
                              <div key={groupName} className="mb-4">
                                <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 mt-1">
                                  {groupName}
                                </div>
                                <div className="grid grid-cols-4 gap-x-4 gap-y-2">
                                  {groupRoles.map((role) => (
                                    <div
                                      key={role.id}
                                      onClick={() => toggleProjectRoleSelection(role.id)}
                                      className="flex items-start gap-2 cursor-pointer group"
                                    >
                                      <div
                                        className={`w-4 h-4 mt-0.5 border-2 rounded flex items-center justify-center flex-shrink-0 transition-all ${
                                          selectedProjectRoles.includes(role.id)
                                            ? "bg-blue-600 border-blue-600"
                                            : "border-gray-400 bg-white group-hover:border-blue-400"
                                        }`}
                                      >
                                        {selectedProjectRoles.includes(role.id) && (
                                          <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
                                        )}
                                      </div>
                                      <span className="text-xs text-gray-700 break-words group-hover:text-blue-600 transition-colors">
                                        {role.projectRoleName}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ));
                          })()}
                    </div>

                    {/* Modal Footer */}
                    <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
                      <button
                        onClick={() => setIsMappingDropdownOpen(false)}
                        className="px-5 py-2 text-sm font-medium border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={applyMapping}
                        className="px-5 py-2 text-sm font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="text-sm text-red-600">{error}</div>
            </div>
          )}

          {/* Sections */}
          <div className="flex-1 overflow-y-auto space-y-4 pb-20">

            {/* Top divider with + */}
            <div className="relative flex items-center">
              <div className="flex-1 border-t border-gray-300" />
              <button
                onClick={() => setShowNewSectionModal(true)}
                className="mx-3 w-6 h-6 rounded-full border border-gray-400 bg-white flex items-center justify-center text-gray-500 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50 transition-all text-sm font-bold leading-none"
              >
                +
              </button>
              <div className="flex-1 border-t border-gray-300" />
            </div>

            {sections.map((section) => (
              <div
                key={section.id}
                className="bg-purple-50 rounded-lg border border-purple-200"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, section.id)}
              >
                {/* Section Header */}
                <div className="flex items-center justify-between p-4 border-b border-purple-100 bg-purple-100">
                  <div className="flex items-center gap-3 flex-1">
                    <button
                      onClick={() => toggleSectionCollapse(section.id)}
                      className="p-1 hover:bg-purple-200 rounded"
                    >
                      {section.isCollapsed ? (
                        <ChevronDown className="w-5 h-5 text-gray-600" />
                      ) : (
                        <ChevronUp className="w-5 h-5 text-gray-600" />
                      )}
                    </button>

                    {editingSectionId === section.id ? (
                      <div className="flex items-center gap-2 flex-1">
                        <input
                          type="text"
                          value={editSectionName}
                          onChange={(e) => setEditSectionName(e.target.value)}
                          className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                          onKeyDown={(e) => e.key === "Enter" && saveSectionEdit()}
                          autoFocus
                        />
                        <button
                          onClick={saveSectionEdit}
                          className="p-1 text-green-600 hover:bg-green-50 rounded"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={cancelEditSection}
                          className="p-1 text-red-600 hover:bg-red-50 rounded"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <h2 className="text-lg font-semibold text-gray-900">
                        {section.sectionName}
                      </h2>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {!section.isPredefined && (
                      <>
                        <button
                          onClick={() => startEditSection(section.id, section.sectionName)}
                          className="p-2 hover:bg-purple-200 rounded-lg"
                          title="Edit section name"
                        >
                          <Edit2 className="w-4 h-4 text-gray-600" />
                        </button>
                        <button
                          onClick={() => deleteSection(section.id)}
                          className="p-2 hover:bg-purple-200 rounded-lg"
                          title="Delete section"
                        >
                          <Trash2 className="w-4 h-4 text-gray-600" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Section Content */}
                {!section.isCollapsed && (
                  <div className="p-6">
                    {section.customFieldIds.length === 0 ? (
                      <div className="border-2 border-dashed border-purple-300 rounded-lg p-12 text-center text-purple-400">
                        Drag and drop fields here
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-6 text-black">
                        {section.customFieldIds.map((fieldId, index) => {
                          const field = getFieldById(fieldId);
                          if (!field || field.active === false) return null;
                          return (
                            <div
                              key={fieldId}
                              className="space-y-2 border border-dashed border-pink-400 rounded-lg p-4 m-1"
                              draggable
                              onDragStart={() =>
                                handleFieldDragStart(section.id, fieldId, index)
                              }
                              onDragOver={handleFieldDragOver}
                              onDrop={(e) => handleFieldDrop(e, section.id, index)}
                            >
                              <div className="flex items-center justify-between text-black">
                                <div className="flex items-center gap-2">
                                  <GripVertical className="w-4 h-4 text-gray-400 cursor-move" />
                                  <label className="text-sm font-medium text-gray-700">
                                    {field.name}
                                    {field.isPredefined && (
                                      <span className="text-red-500 ml-1">*</span>
                                    )}
                                  </label>
                                </div>
                                {(!field.isPredefined ||
                                  section.id !== "general_details") && (
                                  <button
                                    onClick={() =>
                                      removeFieldFromSection(section.id, fieldId)
                                    }
                                    className="p-1 hover:bg-purple-200 rounded"
                                    title="Remove field"
                                  >
                                    <Trash2 className="w-3.5 h-3.5 text-gray-600" />
                                  </button>
                                )}
                              </div>
                              {renderFieldInput(field)}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {/* Bottom divider with + */}
            <div className="relative flex items-center">
              <div className="flex-1 border-t border-gray-300" />
              <button
                onClick={() => setShowNewSectionModal(true)}
                className="mx-3 w-6 h-6 rounded-full border border-gray-400 bg-white flex items-center justify-center text-gray-500 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50 transition-all text-sm font-bold leading-none"
              >
                +
              </button>
              <div className="flex-1 border-t border-gray-300" />
            </div>

          </div>
        </div>
      </div>

      {/* Right Side Drawer */}
      <div
        className={`fixed right-0 bg-purple-50 border-l border-purple-200 shadow-xl transition-transform duration-300 z-40 ${
          isFieldsDrawerOpen ? "translate-x-0" : "translate-x-full"
        }`}
        style={{ width: "320px", top: "140px", height: "calc(100vh - 140px)" }}
      >
        {/* Toggle Button */}
        <button
          onClick={() => setIsFieldsDrawerOpen(!isFieldsDrawerOpen)}
          className="absolute bg-purple-100 hover:bg-purple-200 shadow-md transition-colors flex items-center justify-center"
          style={{
            left: "-40px",
            top: "50%",
            transform: "translateY(-50%)",
            width: "40px",
            height: "180px",
            borderTopLeftRadius: "8px",
            borderBottomLeftRadius: "8px",
            writingMode: "vertical-rl",
            textOrientation: "mixed",
          }}
        >
          <div className="flex flex-col items-center gap-3">
            {isFieldsDrawerOpen ? (
              <ChevronRight className="w-4 h-4 text-gray-600" />
            ) : (
              <ChevronLeft className="w-4 h-4 text-gray-600" />
            )}
            <div
              className="bg-white rounded-md shadow-sm flex items-center justify-center border border-purple-300"
              style={{
                width: "24px",
                height: "80px",
                writingMode: "vertical-rl",
                textOrientation: "mixed",
              }}
            >
              <span className="text-xs font-semibold text-gray-700 text-black">
                Fields ({availableFields.length})
              </span>
            </div>
          </div>
        </button>

        {/* Drawer Header */}
        <div className="p-4 border-b border-purple-200">
          <h3 className="text-base font-semibold text-gray-900 mb-1">
            Available Fields ({availableFields.length})
          </h3>
          <p className="text-xs text-gray-500">Drag fields to sections</p>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-purple-200">
          <input
            type="text"
            placeholder="Search fields"
            value={fieldSearch}
            onChange={(e) => setFieldSearch(e.target.value)}
            className="w-full px-3 py-2 border border-purple-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm text-black"
          />
        </div>

        {/* Fields List */}
        <div
          className="flex-1 overflow-y-auto p-4 space-y-2"
          style={{ height: "calc(100vh - 320px)" }}
        >
          {availableFields.map((field) => (
            <div
              key={field.id}
              draggable
              onDragStart={() => handleDragStart(field)}
              className="flex items-center gap-3 p-3 border border-purple-200 rounded-lg cursor-move hover:bg-purple-100 hover:border-purple-300 transition-all"
            >
              <GripVertical className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm truncate text-black">{field.name}</div>
                <div className="text-xs text-gray-500 truncate text-black">{field.type}</div>
              </div>
            </div>
          ))}
          {availableFields.length === 0 && (
            <div className="text-sm text-gray-500 text-center py-12">
              {fieldSearch ? "No fields match your search" : "All custom fields are in use"}
            </div>
          )}
        </div>
      </div>

      {/* Cancel Confirmation Modal */}
      {showCancelConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/30" onClick={handleCancelNo} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md border border-gray-200">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-semibold">Unsaved Changes</h3>
              <button onClick={handleCancelNo} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>
            <div className="p-6">
              <p className="text-sm text-gray-700 text-black">
                Are you sure you want to leave this page? Changes you made will not be saved.
              </p>
            </div>
            <div className="p-6 border-t border-gray-100 flex justify-end gap-3">
              <button
                onClick={handleCancelNo}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-black"
              >
                No
              </button>
              <button
                onClick={handleCancelYes}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-black"
              >
                Yes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Section Modal */}
      {showNewSectionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/30"
            onClick={() => setShowNewSectionModal(false)}
          />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md border border-gray-200">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-black">New Section</h3>
              <button
                onClick={() => setShowNewSectionModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>
            <div className="p-6">
              <label className="block text-sm font-medium mb-2 text-black">Section Name</label>
              <input
                type="text"
                placeholder="Enter section name"
                value={newSectionName}
                onChange={(e) => setNewSectionName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                onKeyDown={(e) => e.key === "Enter" && addSection()}
                autoFocus
              />
            </div>
            <div className="p-6 border-t border-gray-100 flex justify-end gap-3">
              <button
                onClick={() => setShowNewSectionModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-black"
              >
                Cancel
              </button>
              <button
                onClick={addSection}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {showPreviewModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
          <div
            className="absolute inset-0 bg-black/30"
            onClick={() => setShowPreviewModal(false)}
          />
          <div className="relative bg-white rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl border border-gray-200">
            <div className="flex justify-between items-center p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-black">
                Preview - {templateName || "Untitled Template"}
              </h2>
              <button
                onClick={() => setShowPreviewModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-black">
              {sections.map((section) => (
                <div
                  key={section.id}
                  className="bg-purple-50 rounded-lg border border-purple-200"
                >
                  <div className="p-4 border-b border-purple-200 bg-purple-100 rounded-t-lg text-black">
                    <h3 className="text-base font-semibold text-black">{section.sectionName}</h3>
                  </div>
                  <div className="p-6">
                    {section.customFieldIds.length === 0 ? (
                      <p className="text-purple-400 text-center py-8 text-black">
                        No fields added to this section
                      </p>
                    ) : (
                      <div className="grid grid-cols-3 gap-4">
                        {section.customFieldIds.map((fid) => {
                          const f = getFieldById(fid);
                          if (!f || f.active === false) return null;
                          return (
                            <div key={fid} className="space-y-2">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <GripVertical className="w-4 h-4 text-gray-300" />
                                  <label className="text-sm font-medium text-gray-700">
                                    {f.name}
                                    {f.isPredefined && (
                                      <span className="text-red-500 ml-1">*</span>
                                    )}
                                  </label>
                                </div>
                              </div>
                              {renderFieldInput(f)}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
              <button
                onClick={() => setShowPreviewModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-black"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Template Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/30"
            onClick={() => setShowSettingsModal(false)}
          />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md border border-gray-200">
            <div className="p-6 border-b flex justify-between items-center">
              <h3 className="text-lg font-semibold">Template Settings</h3>
              <button onClick={() => setShowSettingsModal(false)} className="p-2">
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Maximum Time */}
              <div>
                <label className="block text-sm mb-2">
                  Maximum Time <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={templateSettings.maximumTime || ""}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setTemplateSettings((prev) => ({ ...prev, maximumTime: e.target.value }))
                  }
                  onBlur={(e: React.FocusEvent<HTMLInputElement>) => {
                    let val = e.target.value.trim();
                    if (val) {
                      let hours: string;
                      let minutes: string;
                      if (val.includes(".")) {
                        const [h, m] = val.split(".");
                        hours = h.padStart(2, "0");
                        minutes = (m.length === 1 ? m + "0" : m).padStart(2, "0");
                      } else {
                        let [h, m = "00"] = val.split(":");
                        hours = h.padStart(2, "0");
                        minutes = m.padStart(2, "0");
                      }
                      if (parseInt(hours) > 23) hours = "23";
                      if (parseInt(minutes) > 59) minutes = "59";
                      val = `${hours}:${minutes}`;
                      setTemplateSettings((prev) => ({ ...prev, maximumTime: val }));
                    }
                  }}
                  onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                    if (e.key === "Enter") {
                      let val = e.currentTarget.value.trim();
                      if (val) {
                        let hours: string;
                        let minutes: string;
                        if (val.includes(".")) {
                          const [h, m] = val.split(".");
                          hours = h.padStart(2, "0");
                          minutes = (m.length === 1 ? m + "0" : m).padStart(2, "0");
                        } else {
                          let [h, m = "00"] = val.split(":");
                          hours = h.padStart(2, "0");
                          minutes = m.padStart(2, "0");
                        }
                        if (parseInt(hours) > 23) hours = "23";
                        if (parseInt(minutes) > 59) minutes = "59";
                        val = `${hours}:${minutes}`;
                        setTemplateSettings((prev) => ({ ...prev, maximumTime: val }));
                      }
                    }
                  }}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="00:00"
                />
              </div>

              {/* Spent Time + Estimated Hours */}
              <div className="flex gap-6">
                <div className="flex-1">
                  <label className="block text-sm mb-2">
                    Spent Time <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-6">
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        checked={templateSettings.spentTime === true}
                        onChange={() =>
                          setTemplateSettings((prev) => ({ ...prev, spentTime: true }))
                        }
                      />{" "}
                      Yes
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        checked={templateSettings.spentTime === false}
                        onChange={() =>
                          setTemplateSettings((prev) => ({ ...prev, spentTime: false }))
                        }
                      />{" "}
                      No
                    </label>
                  </div>
                </div>

                <div className="flex-1">
                  <label className="block text-sm mb-2">
                    Estimated Hours <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-6">
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        checked={templateSettings.estimatedHours === true}
                        onChange={() =>
                          setTemplateSettings((prev) => ({ ...prev, estimatedHours: true }))
                        }
                      />{" "}
                      Yes
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        checked={templateSettings.estimatedHours === false}
                        onChange={() =>
                          setTemplateSettings((prev) => ({ ...prev, estimatedHours: false }))
                        }
                      />{" "}
                      No
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t flex justify-end gap-3">
              <button
                onClick={() => setShowSettingsModal(false)}
                className="px-4 py-2 border rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowSettingsModal(false)}
                disabled={!isSettingsValid}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg disabled:bg-gray-300"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditTemplateComponent;