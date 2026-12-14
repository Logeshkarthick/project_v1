// // "use client";

// // import React, { useMemo, useRef, useState, useEffect } from "react";
// // import {
// //   GripVertical,
// //   Trash2,
// //   Edit2,
// //   X,
// //   ChevronDown,
// //   Check,
// //   Upload,
// //   Clock,
// //   ChevronUp,
// //   ChevronLeft,
// //   ChevronRight,
// // } from "lucide-react";
// // import { Field } from "../types/createTemplate.types";

// // type Props = {
// //   model: any;
// //   actions: any;
// // };

// // export default function TemplateCreationForm({ model, actions }: Props) {
// //   const {
// //     copyFrom,
// //     templateName,
// //     templateNameError,
// //     sections,
// //     fields,
// //     availableFields,
// //     fieldValues,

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
// //     isTemplateNameValid,
// //   } = model;

// //   const {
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
// //   } = actions;

// //   const [showNewSectionModal, setShowNewSectionModal] = useState(false);
// //   const [showPreviewModal, setShowPreviewModal] = useState(false);
// //   const [isFieldsDrawerOpen, setIsFieldsDrawerOpen] = useState(true);
// //   const [isMappingDropdownOpen, setIsMappingDropdownOpen] = useState(false);
// //   const [showCancelConfirm, setShowCancelConfirm] = useState(false);
// //   const [showSettingsModal, setShowSettingsModal] = useState(false);

// //   const [newSectionName, setNewSectionName] = useState("");
// //   const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
// //   const [editSectionName, setEditSectionName] = useState("");

// //   const [draggedField, setDraggedField] = useState<Field | null>(null);
// //   const [draggedFieldFromSection, setDraggedFieldFromSection] = useState<{
// //     sectionId: string;
// //     fieldId: string;
// //     index: number;
// //   } | null>(null);

// //   const mappingButtonRef = useRef<HTMLDivElement>(null);
// //   const mappingModalRef = useRef<HTMLDivElement>(null);

// //   // helper
// //   const getFieldById = (id: string): Field | undefined => fields.find((f: Field) => f.id === id);

// //   const renderFieldInput = (field: Field) => {
// //     const type = field.type;
// //     const cfg = field.config || {};
// //     const value = fieldValues[field.id] ?? "";

// //     // Special handling for Priority field with radio buttons
// //     if (field.id === "priority" || type === "RADIO" || field.name === "Priority") {
// //       const options: string[] = cfg?.options || [];
// //       return (
// //         <div className="flex items-center gap-3">
// //           {options.map((opt) => (
// //             <label key={opt} className="flex items-center gap-2 cursor-pointer text-black">
// //               <input
// //                 type="radio"
// //                 name={`radio-${field.id}`}
// //                 value={opt}
// //                 checked={value === opt || (!value && opt === cfg?.defaultValue)}
// //                 onChange={(e) =>
// //                   setFieldValues((prev) => ({ ...prev, [field.id]: e.target.value }))
// //                 }
// //                 className="w-4 h-4"
// //               />
// //               <span className="text-sm">{opt}</span>
// //             </label>
// //           ))}
// //         </div>
// //       );
// //     }

// //     if (type === "SINGLE_SELECT") {
// //       const options: string[] = cfg?.options || [];
// //       return (
// //         <select
// //           value={value}
// //           onChange={(e) =>
// //             setFieldValues((prev) => ({ ...prev, [field.id]: e.target.value }))
// //           }
// //           className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
// //         >
// //           <option value="">{cfg?.placeholder || "Select"}</option>
// //           {options.map((opt) => (
// //             <option key={opt} value={opt}>
// //               {opt}
// //             </option>
// //           ))}
// //         </select>
// //       );
// //     }

// //     if (type === "SINGLE_LINE_TEXT") {
// //       return (
// //         <input
// //           type="text"
// //           value={value}
// //           minLength={cfg?.minLength}
// //           maxLength={cfg?.maxLength}
// //           onChange={(e) =>
// //             setFieldValues((prev) => ({ ...prev, [field.id]: e.target.value }))
// //           }
// //           placeholder={cfg?.placeholder || field.name}
// //           className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
// //         />
// //       );
// //     }

// //     if (type === "MULTI_LINE_TEXT") {
// //       return (
// //         <textarea
// //           value={value}
// //           minLength={cfg?.minLength}
// //           maxLength={cfg?.maxLength}
// //           onChange={(e) =>
// //             setFieldValues((prev) => ({ ...prev, [field.id]: e.target.value }))
// //           }
// //           placeholder={field.name}
// //           className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
// //           rows={3}
// //         />
// //       );
// //     }

// //     if (type === "DATE") {
// //       return (
// //         <input
// //           type="date"
// //           value={value}
// //           onChange={(e) =>
// //             setFieldValues((prev) => ({ ...prev, [field.id]: e.target.value }))
// //           }
// //           className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
// //         />
// //       );
// //     }

// //     if (type === "TIME_LOG") {
// //       return (
// //         <div className="flex items-center gap-2">
// //           <Clock className="w-4 h-4 text-gray-400" />
// //           <input
// //             type="text"
// //             value={value}
// //             onChange={(e) =>
// //               setFieldValues((prev) => ({ ...prev, [field.id]: e.target.value }))
// //             }
// //             placeholder="00:00 hrs"
// //             className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
// //           />
// //         </div>
// //       );
// //     }

// //     if (type === "ATTACHMENT") {
// //       return (
// //         <div className="flex items-center gap-2">
// //           <Upload className="w-4 h-4 text-gray-400" />
// //           <input
// //             type="file"
// //             onChange={(e) => {
// //               const files = e.target.files;
// //               setFieldValues((prev) => ({ ...prev, [field.id]: files }));
// //             }}
// //             accept=".docx,.xlsx,.pdf,.jpeg,.jpg,.png"
// //             className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
// //             multiple
// //           />
// //         </div>
// //       );
// //     }

// //     if (type === "LOOKUP") {
// //       return (
// //         <select
// //           value={value}
// //           onChange={(e) =>
// //             setFieldValues((prev) => ({ ...prev, [field.id]: e.target.value }))
// //           }
// //           className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
// //         >
// //           <option value="">Select {field.name}</option>
// //         </select>
// //       );
// //     }

// //     return (
// //       <input
// //         type="text"
// //         value={value}
// //         onChange={(e) =>
// //           setFieldValues((prev) => ({ ...prev, [field.id]: e.target.value }))
// //         }
// //         placeholder={field.name}
// //         className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
// //       />
// //     );
// //   };

// //   const handleCancelClick = () => {
// //     setShowCancelConfirm(true);
// //   };

// //   const handleCancelNo = () => {
// //     setShowCancelConfirm(false);
// //   };

// //   return (
// //     <div className="h-screen overflow-hidden bg-gray-50 flex">
// //       <div className="h-screen overflow-hidden bg-gray-50 flex">
// //         {/* Main Content Area */}
// //         <div className={`flex-1 p-6 transition-all duration-300 ${isFieldsDrawerOpen ? 'mr-80' : 'mr-0'}`}>
// //           <div className="max-w-7xl mx-auto h-full flex flex-col">
// //             {/* Header */}
// //             <div className="flex justify-between items-center mb-6">
// //               <h1 className="text-2xl font-semibold text-black">
// //                 {copyFrom ? "Copy Template" : "Create Template"}
// //               </h1>

// //               <div className="flex gap-3">
// //                 <button
// //                   onClick={handleCancelClick}
// //                   className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-black"
// //                 >
// //                   Cancel
// //                 </button>

// //                 <button
// //                   onClick={() => setShowPreviewModal(true)}
// //                   className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-black"
// //                 >
// //                   Preview
// //                 </button>


// //                 <button
// //                   onClick={handleSave}
// //                   disabled={isLoading || !isTemplateNameValid || !isSettingsValid}
// //                   className="px-4 py-2 text-white rounded-lg flex items-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed bg-gradient-to-r from-[#2D71a2] to-[#9193de] hover:opacity-90"              >
// //                   {isLoading ? (
// //                     <>
// //                       <span className="animate-spin">⏳</span>
// //                       Saving...
// //                     </>
// //                   ) : (
// //                     "Save"
// //                   )}
// //                 </button>
// //               </div>
// //             </div>

// //             {/* Horizontal line above Template Name and Mapping */}
// //             <div className="border-t border-gray-300 mb-6" />

// //             {/* Template Name and Mapping Section */}
// //             <div className="flex gap-6 mb-6">
// //               <div className="flex-1">
// //                 <label className="block text-sm font-medium mb-2 text-black">
// //                   Template Name <span className="text-red-500">*</span>
// //                 </label>

// //                 <input
// //                   type="text"
// //                   placeholder="Enter template name"
// //                   value={templateName}
// //                   onChange={(e) => {
// //                     const value = e.target.value;

// //                     if (value === "" || /^[A-Za-z_]*$/.test(value)) {
// //                       setTemplateName(value);
// //                       const err = validateTemplateName(value);
// //                       setTemplateNameError(err);
// //                       setError("");
// //                     }
// //                   }}
// //                   onBlur={() => {
// //                     const err = validateTemplateName(templateName);
// //                     setTemplateNameError(err);
// //                   }}
// //                   className={`w-64 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 text-black
// //                   ${templateNameError
// //                       ? "border-red-400 focus:ring-red-200"
// //                       : "border-gray-300 focus:ring-blue-500"
// //                     }
// //                 `}
// //                 />

// //                 {templateNameError && (
// //                   <p className="text-xs text-red-600 mt-1">{templateNameError}</p>
// //                 )}
// //               </div>

// //               {/* Mapping Dropdown */}
// //               <div className="flex-1 relative" ref={mappingButtonRef}>
// //                 <label className="block text-sm font-medium mb-2 text-black">Mapping</label>

// //                 <div
// //                   onClick={() => setIsMappingDropdownOpen((prev) => !prev)}
// //                   className={`flex items-center justify-between w-64 px-3 py-2 border rounded-lg bg-white cursor-pointer transition-all
// //                   ${isMappingDropdownOpen
// //                       ? "border-blue-500 ring-2 ring-blue-100"
// //                       : "border-gray-300 hover:border-gray-400"
// //                     }
// //                 `}
// //                 >
// //                   <span className="text-sm text-blue-600 underline font-medium">
// //                     {selectedProjects.length} Project, {selectedProjectRoles.length} Project Role
// //                   </span>

// //                   <ChevronDown
// //                     className={`w-4 h-4 text-gray-500 transition-transform ${isMappingDropdownOpen ? "rotate-180" : ""
// //                       }`}
// //                   />
// //                 </div>


// //                 {/* <button
// //                 onClick={() => setShowSettingsModal(true)}
// //                 className="ml-104 p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
// //                 title="Template Settings"
// //               >
// //                 ⚙️
// //               </button> */}

// //                 <button
// //                   onClick={() => setShowSettingsModal(true)}
// //                   className="absolute right-0 top-0 p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
// //                   title="Template Settings"
// //                 >
// //                   ⚙️
// //                 </button>

// //                 {isMappingDropdownOpen && (
// //                   <div className="fixed inset-0 z-50 flex items-center justify-center px-6">
// //                     <div
// //                       className="absolute inset-0 bg-black/30"
// //                       onClick={() => setIsMappingDropdownOpen(false)}
// //                     />
// //                     <div
// //                       ref={mappingModalRef}
// //                       className="relative z-10 w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col"
// //                       style={{ maxHeight: "85vh", fontFamily: "'Poppins', sans-serif" }}
// //                     >
// //                       {/* Poppins font import */}
// //                       <style>{`@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');`}</style>

// //                       {/* Header */}
// //                       <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
// //                         <h2 className="text-lg font-semibold text-gray-900">Mapping</h2>

// //                         {/* Tabs centered */}
// //                         <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
// //                           <button
// //                             onClick={() => setActiveMappingTab("projects")}
// //                             className={`px-5 py-1.5 text-sm font-medium rounded-md transition ${activeMappingTab === "projects"
// //                               ? "bg-blue-600 text-white shadow-sm"
// //                               : "text-gray-600 hover:text-gray-900"
// //                               }`}
// //                           >
// //                             Project
// //                           </button>
// //                           <button
// //                             onClick={() => setActiveMappingTab("projectRoles")}
// //                             className={`px-5 py-1.5 text-sm font-medium rounded-md transition ${activeMappingTab === "projectRoles"
// //                               ? "bg-blue-600 text-white shadow-sm"
// //                               : "text-gray-600 hover:text-gray-900"
// //                               }`}
// //                           >
// //                             Project Role
// //                           </button>
// //                         </div>

// //                         <button
// //                           onClick={() => setIsMappingDropdownOpen(false)}
// //                           className="p-2 hover:bg-gray-100 rounded-lg"
// //                         >
// //                           <X className="w-5 h-5 text-gray-500" />
// //                         </button>
// //                       </div>

// //                       {/* Sub-header: title + search + select all / clear + count */}
// //                       <div className="px-6 pt-4 pb-3 space-y-3">
// //                         {/* Row 1: label + search */}
// //                         <div className="flex items-center justify-between">
// //                           <h3 className="text-sm font-semibold text-gray-800">
// //                             {activeMappingTab === "projects" ? "Project Mapped" : "Project Role Mapped"}
// //                           </h3>
// //                           <div className="relative w-64">
// //                             <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
// //                             </svg>
// //                             <input
// //                               type="text"
// //                               placeholder={`Search ${activeMappingTab === "projects" ? "Project" : "Project Role"}...`}
// //                               value={activeMappingTab === "projects" ? projectSearch : projectRoleSearch}
// //                               onChange={(e) =>
// //                                 activeMappingTab === "projects"
// //                                   ? setProjectSearch(e.target.value)
// //                                   : setProjectRoleSearch(e.target.value)
// //                               }
// //                               className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-black bg-gray-50"
// //                             />
// //                           </div>
// //                         </div>

// //                         {/* Row 2: Select All / Clear + selected count */}
// //                         <div className="flex items-center justify-between">
// //                           <div className="flex gap-2">
// //                             {activeMappingTab === "projects" ? (
// //                               <>
// //                                 <button
// //                                   onClick={selectAllProjects}
// //                                   className="px-3 py-1.5 text-xs font-semibold text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
// //                                 >
// //                                   Select All
// //                                 </button>
// //                                 <button
// //                                   onClick={clearAllProjects}
// //                                   className="px-3 py-1.5 text-xs font-semibold text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
// //                                 >
// //                                   Clear
// //                                 </button>
// //                               </>
// //                             ) : (
// //                               <>
// //                                 <button
// //                                   onClick={selectAllProjectRoles}
// //                                   className="px-3 py-1.5 text-xs font-semibold text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
// //                                 >
// //                                   Select All
// //                                 </button>
// //                                 <button
// //                                   onClick={clearAllProjectRoles}
// //                                   className="px-3 py-1.5 text-xs font-semibold text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
// //                                 >
// //                                   Clear
// //                                 </button>
// //                               </>
// //                             )}
// //                           </div>
// //                           <span className="text-xs text-gray-500">
// //                             {activeMappingTab === "projects"
// //                               ? `${selectedProjects.length} selected`
// //                               : `${selectedProjectRoles.length} selected`}
// //                           </span>
// //                         </div>
// //                       </div>

// //                       {/* Scrollable list */}
// //                       <div className="flex-1 overflow-y-auto px-6 pb-4" style={{ minHeight: 0 }}>
// //                         {activeMappingTab === "projects" ? (() => {
// //                           // Group projects by prefix (first word before dot)
// //                           const grouped: Record<string, typeof filteredProjects> = {};
// //                           filteredProjects.forEach((project) => {
// //                             const group = project.projectName.includes(".")
// //                               ? project.projectName.split(".")[0]
// //                               : project.projectCode.split(".")[0] || "Other";
// //                             if (!grouped[group]) grouped[group] = [];
// //                             grouped[group].push(project);
// //                           });
// //                           return Object.entries(grouped).map(([groupName, groupProjects]) => (
// //                             <div key={groupName} className="mb-4">
// //                               <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 mt-1">
// //                                 {groupName}
// //                               </div>
// //                               <div className="grid grid-cols-4 gap-x-4 gap-y-3 items-start">                              {groupProjects.map((project) => (
// //                                 <div
// //                                   key={project.id}
// //                                   onClick={() => toggleProjectSelection(project.id)}
// //                                   className="flex items-center gap-2 cursor-pointer group"
// //                                 >
// //                                   <div
// //                                     className={`w-4 h-4 border-2 rounded flex items-center justify-center flex-shrink-0 transition-all ${selectedProjects.includes(project.id)
// //                                       ? "bg-blue-600 border-blue-600"
// //                                       : "border-gray-400 bg-white group-hover:border-blue-400"
// //                                       }`}
// //                                   >
// //                                     {selectedProjects.includes(project.id) && (
// //                                       <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
// //                                     )}
// //                                   </div>
// //                                   <span
// //                                     className="text-xs text-gray-700 truncate group-hover:text-blue-600 transition-colors"
// //                                     title={project.projectName}
// //                                   >
// //                                     {project.projectName}
// //                                   </span>
// //                                 </div>
// //                               ))}
// //                               </div>
// //                             </div>
// //                           ));
// //                         })() : (() => {
// //                           const grouped: Record<string, typeof filteredProjectRoles> = {};
// //                           filteredProjectRoles.forEach((role) => {
// //                             const group = role.name.includes(".")
// //                               ? role.name.split(".")[0]
// //                               : role.name.split(" ")[0] || "Other";
// //                             if (!grouped[group]) grouped[group] = [];
// //                             grouped[group].push(role);
// //                           });
// //                           return Object.entries(grouped).map(([groupName, groupRoles]) => (
// //                             <div key={groupName} className="mb-4">
// //                               <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 mt-1">
// //                                 {groupName}
// //                               </div>
// //                               <div className="grid grid-cols-4 gap-x-4 gap-y-2">
// //                                 {groupRoles.map((role) => (
// //                                   <div
// //                                     key={role.id}
// //                                     onClick={() => toggleProjectRoleSelection(role.id)}
// //                                     className="flex items-center gap-2 cursor-pointer group"
// //                                   >
// //                                     <div
// //                                       className={`w-4 h-4 border-2 rounded flex items-center justify-center flex-shrink-0 transition-all ${selectedProjectRoles.includes(role.id)
// //                                         ? "bg-blue-600 border-blue-600"
// //                                         : "border-gray-400 bg-white group-hover:border-blue-400"
// //                                         }`}
// //                                     >
// //                                       {selectedProjectRoles.includes(role.id) && (
// //                                         <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
// //                                       )}
// //                                     </div>
// //                                     <span
// //                                       className="text-xs text-gray-700 truncate group-hover:text-blue-600 transition-colors"
// //                                       title={role.name}
// //                                     >
// //                                       {role.name}
// //                                     </span>
// //                                   </div>
// //                                 ))}
// //                               </div>
// //                             </div>
// //                           ));
// //                         })()}
// //                       </div>

// //                       {/* Footer */}
// //                       <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
// //                         <button
// //                           onClick={() => setIsMappingDropdownOpen(false)}
// //                           className="px-5 py-2 text-sm font-medium border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700"
// //                         >
// //                           Cancel
// //                         </button>
// //                         <button
// //                           onClick={applyMapping}
// //                           className="px-5 py-2 text-sm font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700"
// //                         >
// //                           Done
// //                         </button>
// //                       </div>
// //                     </div>
// //                   </div>
// //                 )}
// //               </div>
// //             </div>

// //             {/* Error */}
// //             {error && (
// //               <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
// //                 <div className="text-sm text-red-600">{error}</div>
// //               </div>
// //             )}

// //             {/* Main Content - Sections */}
// //             <div className="flex-1 overflow-y-auto space-y-4 pb-20 ">

// //               {/* Top divider line with + */}
// //               <div className="relative flex items-center">
// //                 <div className="flex-1 border-t border-gray-300" />
// //                 <button
// //                   onClick={() => setShowNewSectionModal(true)}
// //                   className="mx-3 w-6 h-6 rounded-full border border-gray-400 bg-white flex items-center justify-center text-gray-500 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50 transition-all text-sm font-bold leading-none"
// //                 >
// //                   +
// //                 </button>
// //                 <div className="flex-1 border-t border-gray-300" />
// //               </div>

// //               {sections.map((section) => (
// //                 <div
// //                   key={section.id}
// //                   className="rounded-lg border"
// //                   style={{ backgroundColor: "#e5e3f2", borderColor: "#e5e3f2" }}
// //                   onDragOver={handleDragOver}
// //                   onDrop={(e) => handleDrop(e, section.id)}
// //                 >
// //                   {/* Section Header */}
// //                   <div
// //                     className="flex items-center justify-between p-4 border-b"
// //                     style={{ backgroundColor: "#e5e3f2", borderColor: "#e5e3f2" }}                >
// //                     <div className="flex items-center gap-3 flex-1">
// //                       <button
// //                         onClick={() => toggleSectionCollapse(section.id)}
// //                         className="p-1 hover:bg-purple-200 rounded"
// //                       >
// //                         {section.isCollapsed ? (
// //                           <ChevronDown className="w-5 h-5 text-gray-600" />
// //                         ) : (
// //                           <ChevronUp className="w-5 h-5 text-gray-600" />
// //                         )}
// //                       </button>

// //                       {editingSectionId === section.id ? (
// //                         <div className="flex items-center gap-2 flex-1">
// //                           <input
// //                             type="text"
// //                             value={editSectionName}
// //                             onChange={(e) => setEditSectionName(e.target.value)}
// //                             className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
// //                             onKeyDown={(e) => e.key === "Enter" && saveSectionEdit()}
// //                             autoFocus
// //                           />
// //                           <button
// //                             onClick={saveSectionEdit}
// //                             className="p-1 text-green-600 hover:bg-green-50 rounded"
// //                           >
// //                             <Check className="w-4 h-4" />
// //                           </button>
// //                           <button
// //                             onClick={cancelEditSection}
// //                             className="p-1 text-red-600 hover:bg-red-50 rounded"
// //                           >
// //                             <X className="w-4 h-4" />
// //                           </button>
// //                         </div>
// //                       ) : (
// //                         <h2 className="text-lg font-semibold text-gray-900">{section.sectionName}</h2>
// //                       )}
// //                     </div>

// //                     <div className="flex items-center gap-2">
// //                       {!section.isPredefined && (
// //                         <>
// //                           <button
// //                             onClick={() => startEditSection(section.id, section.sectionName)}
// //                             className="p-2 hover:bg-purple-200 rounded-lg"
// //                             title="Edit section name"
// //                           >
// //                             <Edit2 className="w-4 h-4 text-gray-600" />
// //                           </button>

// //                           <button
// //                             onClick={() => deleteSection(section.id)}
// //                             className="p-2 hover:bg-purple-200 rounded-lg"
// //                             title="Delete section"
// //                           >
// //                             <Trash2 className="w-4 h-4 text-gray-600" />
// //                           </button>
// //                         </>
// //                       )}
// //                     </div>
// //                   </div>

// //                   {/* Section Content */}
// //                   {!section.isCollapsed && (
// //                     <div className="p-6">
// //                       {section.customFieldIds.length === 0 ? (
// //                         <div className="border-2 border-dashed border-purple-300 rounded-lg p-12 text-center text-purple-400 ">
// //                           Drag and drop fields here
// //                         </div>
// //                       ) : (
// //                         <div className="grid grid-cols-3 gap-6 text-black">
// //                           {section.customFieldIds.map((fieldId, index) => {
// //                             const field = getFieldById(fieldId);

// //                             return field ? (
// //                               <div
// //                                 key={fieldId}
// //                                 className="space-y-2 border border-dashed border-pink-400 rounded-lg p-2 m-1"
// //                                 draggable
// //                                 onDragStart={() => handleFieldDragStart(section.id, fieldId, index)}
// //                                 onDragOver={handleFieldDragOver}
// //                                 onDrop={(e) => handleFieldDrop(e, section.id, index)}
// //                               >
// //                                 <div className="flex items-center justify-between text-black">
// //                                   <div className="flex items-center gap-2 ">
// //                                     <GripVertical className="w-4 h-4 text-gray-400 cursor-move " />
// //                                     <label className="text-sm font-medium text-gray-700 ">
// //                                       {field.name}
// //                                       {field.isPredefined && <span className="text-red-500 ml-1 ">*</span>}
// //                                     </label>
// //                                   </div>
// //                                   {/* Show delete button only if: not a predefined field OR not in General Details section */}
// //                                   {(!field.isPredefined || section.id !== "general_details") && (
// //                                     <button
// //                                       onClick={() => removeFieldFromSection(section.id, fieldId)}
// //                                       className="p-1 hover:bg-purple-200 rounded "
// //                                       title="Remove field"
// //                                     >
// //                                       <Trash2 className="w-3.5 h-3.5 text-gray-600 " />
// //                                     </button>
// //                                   )}
// //                                 </div>
// //                                 {renderFieldInput(field)}
// //                               </div>
// //                             ) : null;
// //                           })}
// //                         </div>
// //                       )}
// //                     </div>
// //                   )}
// //                 </div>
// //               ))}

// //               {/* Bottom divider line with + */}
// //               <div className="relative flex items-center">
// //                 <div className="flex-1 border-t border-gray-300" />
// //                 <button
// //                   onClick={() => setShowNewSectionModal(true)}
// //                   className="mx-3 w-6 h-6 rounded-full border border-gray-400 bg-white flex items-center justify-center text-gray-500 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50 transition-all text-sm font-bold leading-none"
// //                 >
// //                   +
// //                 </button>
// //                 <div className="flex-1 border-t border-gray-300" />
// //               </div>

// //             </div>
// //           </div>
// //         </div>

// //         {/* Right Side Drawer - Fields Panel */}
// //         <div
// //           className={`fixed right-0 bg-white-50 border-l border-purple-200 shadow-xl transition-transform duration-300 z-40 ${isFieldsDrawerOpen ? 'translate-x-0' : 'translate-x-full'
// //             }`}
// //           style={{ width: '320px', top: '140px', height: 'calc(100vh - 140px)' }}
// //         >
// //           {/* Toggle Button */}
// //           <button
// //             onClick={() => setIsFieldsDrawerOpen(!isFieldsDrawerOpen)}
// //             className="absolute shadow-md transition-colors flex items-center justify-center"
// //             style={{
// //               left: '-40px',
// //               top: '50%',
// //               transform: 'translateY(-50%)',
// //               width: '40px',
// //               height: '180px',
// //               borderTopLeftRadius: '8px',
// //               borderBottomLeftRadius: '8px',
// //               writingMode: 'vertical-rl',
// //               textOrientation: 'mixed',
// //               backgroundColor: '#e5e3f2'
// //             }}
// //           >
// //             <div className="flex flex-col items-center gap-3">
// //               {isFieldsDrawerOpen ? (
// //                 <ChevronRight className="w-4 h-4 text-gray-600" />
// //               ) : (
// //                 <ChevronLeft className="w-4 h-4 text-gray-600" />
// //               )}
// //               <div
// //                 className="bg-white rounded-md shadow-sm flex items-center justify-center border border-purple-300"
// //                 style={{
// //                   width: '24px',
// //                   height: '80px',
// //                   writingMode: 'vertical-rl',
// //                   textOrientation: 'mixed'
// //                 }}
// //               >
// //                 <span className="text-xs font-semibold text-gray-700">
// //                   Fields ({availableFields.length})
// //                 </span>
// //               </div>
// //             </div>
// //           </button>

// //           {/* Drawer Header */}
// //           <div className="p-4 border-b border-purple-200">
// //             <h3 className="text-base font-semibold text-gray-900 mb-1">
// //               Available Fields ({availableFields.length})
// //             </h3>
// //             <p className="text-xs text-gray-500">Drag fields to sections</p>
// //           </div>

// //           {/* Search */}
// //           <div className="p-4 border-b border-purple-200 text-black">
// //             <input
// //               type="text"
// //               placeholder="Search fields"
// //               value={fieldSearch}
// //               onChange={(e) => setFieldSearch(e.target.value)}
// //               className="w-full px-3 py-2 border border-purple-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm text-black"
// //             />
// //           </div>

// //           {/* Fields List */}
// //           <div className="flex-1 overflow-y-auto p-4 space-y-2" style={{ height: 'calc(100vh - 320px)' }}>
// //             {availableFields.map((field) => (
// //               <div
// //                 key={field.id}
// //                 draggable
// //                 onDragStart={() => handleDragStart(field)}
// //                 className="flex items-center gap-3 p-3 border border-purple-200 rounded-lg cursor-move hover:bg-purple-100 hover:border-purple-300 transition-all"
// //               >
// //                 <GripVertical className="w-4 h-4 text-gray-400 flex-shrink-0 " />
// //                 <div className="flex-1 min-w-0">
// //                   <div className="font-medium text-sm truncate text-black">{field.name}</div>
// //                   <div className="text-xs text-gray-500 truncate text-black">{field.type}</div>
// //                 </div>
// //               </div>
// //             ))}

// //             {availableFields.length === 0 && (
// //               <div className="text-sm text-gray-500 text-center py-12">
// //                 {fieldSearch ? "No fields match your search" : "All custom fields are in use"}
// //               </div>
// //             )}
// //           </div>
// //         </div>

// //         {/* Cancel Confirmation Modal */}
// //         {showCancelConfirm && (
// //           <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
// //             <div className="absolute inset-0 bg-black/30" onClick={handleCancelNo} />
// //             <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md border border-gray-200">
// //               <div className="p-6 border-b border-gray-100 flex justify-between items-center">
// //                 <h3 className="text-lg font-semibold">Unsaved Changes</h3>
// //                 <button onClick={handleCancelNo} className="p-2 hover:bg-gray-100 rounded-lg">
// //                   <X className="w-5 h-5 text-gray-600" />
// //                 </button>
// //               </div>

// //               <div className="p-6">
// //                 <p className="text-sm text-gray-700">
// //                   Are you sure you want to leave this page? Changes you made will not be saved.
// //                 </p>
// //               </div>

// //               <div className="p-6 border-t border-gray-100 flex justify-end gap-3">
// //                 <button
// //                   onClick={handleCancelNo}
// //                   className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
// //                 >
// //                   No
// //                 </button>
// //                 <button
// //                   onClick={handleCancelYes}
// //                   className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
// //                 >
// //                   Yes
// //                 </button>
// //               </div>
// //             </div>
// //           </div>
// //         )}

// //         {/* New Section Modal */}
// //         {showNewSectionModal && (
// //           <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
// //             <div
// //               className="absolute inset-0 bg-black/30"
// //               onClick={() => setShowNewSectionModal(false)}
// //             />
// //             <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md border border-gray-200">
// //               <div className="p-6 border-b border-gray-100 flex justify-between items-center">
// //                 <h3 className="text-lg font-semibold text-black">New Section</h3>
// //                 <button
// //                   onClick={() => setShowNewSectionModal(false)}
// //                   className="p-2 hover:bg-gray-100 rounded-lg"
// //                 >
// //                   <X className="w-5 h-5 text-gray-600" />
// //                 </button>
// //               </div>

// //               <div className="p-6">
// //                 <label className="block text-sm font-medium mb-2 text-black">Section Name</label>
// //                 <input
// //                   type="text"
// //                   placeholder="Enter section name"
// //                   value={newSectionName}
// //                   onChange={(e) => setNewSectionName(e.target.value)}
// //                   className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
// //                   onKeyDown={(e) => e.key === "Enter" && addSection()}
// //                   autoFocus
// //                 />
// //               </div>

// //               <div className="p-6 border-t border-gray-100 flex justify-end gap-3">
// //                 <button
// //                   onClick={() => setShowNewSectionModal(false)}
// //                   className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-black"
// //                 >
// //                   Cancel
// //                 </button>
// //                 <button
// //                   onClick={addSection}
// //                   className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
// //                 >
// //                   Create
// //                 </button>
// //               </div>
// //             </div>
// //           </div>
// //         )}

// //         {/* Preview Modal */}
// //         {showPreviewModal && (
// //           <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
// //             <div
// //               className="absolute inset-0 bg-black/30"
// //               onClick={() => setShowPreviewModal(false)}
// //             />
// //             <div className="relative bg-white rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl border border-gray-200 text-black">
// //               <div className="flex justify-between items-center p-6 border-b border-gray-200 ">
// //                 <h2 className="text-xl font-semibold text-black">Preview - {templateName || "Untitled Template"}</h2>
// //                 <button
// //                   onClick={() => setShowPreviewModal(false)}
// //                   className="p-2 hover:bg-gray-100 rounded-lg"
// //                 >
// //                   <X className="w-5 h-5 text-black" />
// //                 </button>
// //               </div>

// //               <div className="flex-1 overflow-y-auto p-6 space-y-6">
// //                 {sections.map((section) => (
// //                   <div key={section.id} className="rounded-lg border text-black"
// //                     style={{ backgroundColor: '#e5e3f2', borderColor: '#e5e3f2' }}>
// //                     <div className="p-4 border-b rounded-t-lg"
// //                       style={{ backgroundColor: '#e5e3f2', borderColor: '#e5e3f2' }}>                    <h3 className="text-base font-semibold text-black">{section.sectionName}</h3>
// //                     </div>

// //                     <div className="p-6">
// //                       {section.customFieldIds.length === 0 ? (
// //                         <p className="text-purple-400 text-center py-8">
// //                           No fields added to this section
// //                         </p>
// //                       ) : (
// //                         <div className="grid grid-cols-3 gap-4">
// //                           {section.customFieldIds.map((fid, index) => {
// //                             const f = getFieldById(fid);
// //                             return f ? (
// //                               <div key={fid} className="space-y-2">
// //                                 <div className="flex items-center justify-between">
// //                                   <div className="flex items-center gap-2">
// //                                     <GripVertical className="w-4 h-4 text-gray-300" />
// //                                     <label className="text-sm font-medium text-gray-700">
// //                                       {f.name}
// //                                       {f.isPredefined && <span className="text-red-500 ml-1">*</span>}
// //                                     </label>
// //                                   </div>
// //                                 </div>
// //                                 {renderFieldInput(f)}
// //                               </div>
// //                             ) : (
// //                               <div key={fid} className="space-y-2">
// //                                 <div className="text-sm font-medium text-gray-500">
// //                                   Field not found ({fid})
// //                                 </div>
// //                               </div>
// //                             );
// //                           })}
// //                         </div>
// //                       )}
// //                     </div>
// //                   </div>
// //                 ))}
// //               </div>

// //               <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
// //                 <button
// //                   onClick={() => setShowPreviewModal(false)}
// //                   className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-black"
// //                 >
// //                   Close
// //                 </button>
// //               </div>
// //             </div>
// //           </div>
// //         )}

// //         {showSettingsModal && (
// //           <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
// //             <div
// //               className="absolute inset-0 bg-black/30"
// //               onClick={() => setShowSettingsModal(false)}
// //             />
// //             <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md border border-gray-200">

// //               {/* Header */}
// //               <div className="p-6 border-b border-gray-100 flex justify-between items-center">
// //                 <h3 className="text-lg font-semibold text-black">
// //                   Template Settings
// //                 </h3>
// //                 <button
// //                   onClick={() => setShowSettingsModal(false)}
// //                   className="p-2 hover:bg-gray-100 rounded-lg"
// //                 >
// //                   <X className="w-5 h-5 text-gray-600" />
// //                 </button>
// //               </div>

// //               <div className="p-6 space-y-6">
// //                 {/* Maximum Hours */}
// //                 <div>
// //                   <label className="block text-sm font-medium mb-2 text-black">
// //                     Maximum Hours <span className="text-red-500">*</span>
// //                   </label>
// //                   <input
// //                     type="text"
// //                     value={templateSettings.maximumTime}
// //                     onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
// //                       setTemplateSettings(prev => ({
// //                         ...prev,
// //                         maximumTime: e.target.value
// //                       }));
// //                     }}
// //                     onBlur={(e: React.FocusEvent<HTMLInputElement>) => {
// //                       let val = e.target.value.trim();
// //                       if (val) {
// //                         let hours: string;
// //                         let minutes: string;

// //                         if (val.includes(".")) {
// //                           const [h, m] = val.split(".");
// //                           hours = h.padStart(2, "0");
// //                           minutes = (m.length === 1 ? m + "0" : m).padStart(2, "0");
// //                         } else {
// //                           let [h, m = "00"] = val.split(":");
// //                           hours = h.padStart(2, "0");
// //                           minutes = m.padStart(2, "0");
// //                         }

// //                         if (parseInt(hours) > 23) hours = "23";
// //                         if (parseInt(minutes) > 59) minutes = "59";

// //                         val = `${hours}:${minutes}`;

// //                         setTemplateSettings(prev => ({
// //                           ...prev,
// //                           maximumTime: val
// //                         }));
// //                       }
// //                     }}
// //                     onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
// //                       if (e.key === "Enter") {
// //                         let val = e.currentTarget.value.trim();
// //                         if (val) {
// //                           let hours: string;
// //                           let minutes: string;

// //                           if (val.includes(".")) {
// //                             const [h, m] = val.split(".");
// //                             hours = h.padStart(2, "0");
// //                             minutes = (m.length === 1 ? m + "0" : m).padStart(2, "0");
// //                           } else {
// //                             let [h, m = "00"] = val.split(":");
// //                             hours = h.padStart(2, "0");
// //                             minutes = m.padStart(2, "0");
// //                           }

// //                           if (parseInt(hours) > 23) hours = "23";
// //                           if (parseInt(minutes) > 59) minutes = "59";

// //                           val = `${hours}:${minutes}`;

// //                           setTemplateSettings(prev => ({
// //                             ...prev,
// //                             maximumTime: val
// //                           }));
// //                         }
// //                       }
// //                     }}
// //                     className="w-full px-3 py-2 border border-gray-300 rounded-lg"
// //                     placeholder="Enter Max hours"
// //                   />
// //                 </div>

// //                 {/* Spent Time + Estimated Hours side by side */}
// //                 <div className="flex gap-6">
// //                   {/* Spent Time */}
// //                   <div className="flex-1">
// //                     <label className="block text-sm font-medium mb-2 text-black">
// //                       Spent Time <span className="text-red-500">*</span>
// //                     </label>
// //                     <div className="flex gap-6">
// //                       <label className="flex items-center gap-2">
// //                         <input
// //                           type="radio"
// //                           checked={templateSettings.spentTime === true}
// //                           onChange={() =>
// //                             setTemplateSettings(prev => ({
// //                               ...prev,
// //                               spentTime: true
// //                             }))
// //                           }
// //                         />
// //                         Yes
// //                       </label>
// //                       <label className="flex items-center gap-2">
// //                         <input
// //                           type="radio"
// //                           checked={templateSettings.spentTime === false}
// //                           onChange={() =>
// //                             setTemplateSettings(prev => ({
// //                               ...prev,
// //                               spentTime: false
// //                             }))
// //                           }
// //                         />
// //                         No
// //                       </label>
// //                     </div>
// //                   </div>

// //                   {/* Estimated Hours */}
// //                   <div className="flex-1">
// //                     <label className="block text-sm font-medium mb-2 text-black">
// //                       Estimated Hours <span className="text-red-500">*</span>
// //                     </label>
// //                     <div className="flex gap-6">
// //                       <label className="flex items-center gap-2">
// //                         <input
// //                           type="radio"
// //                           checked={templateSettings.estimatedHours === true}
// //                           onChange={() =>
// //                             setTemplateSettings(prev => ({
// //                               ...prev,
// //                               estimatedHours: true
// //                             }))
// //                           }
// //                         />
// //                         Yes
// //                       </label>
// //                       <label className="flex items-center gap-2">
// //                         <input
// //                           type="radio"
// //                           checked={templateSettings.estimatedHours === false}
// //                           onChange={() =>
// //                             setTemplateSettings(prev => ({
// //                               ...prev,
// //                               estimatedHours: false
// //                             }))
// //                           }
// //                         />
// //                         No
// //                       </label>
// //                     </div>
// //                   </div>
// //                 </div>
// //               </div>

// //               {/* Footer */}
// //               <div className="p-6 border-t border-gray-100 flex justify-end gap-3">
// //                 <button
// //                   onClick={() => setShowSettingsModal(false)}
// //                   className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
// //                 >
// //                   Cancel
// //                 </button>
// //                 <button
// //                   onClick={() => setShowSettingsModal(false)}
// //                   disabled={!isSettingsValid}
// //                   className="px-4 py-2 text-white rounded-lg disabled:bg-gray-400"
// //                   style={{
// //                     backgroundImage: "linear-gradient(to right, #2D71a2, #9193de)"
// //                   }}              >
// //                   Save
// //                 </button>
// //               </div>
// //             </div>
// //           </div>
// //         )}

// //       </div>
// //       </div>
// //       );
// // }



// // components.tsx
// import React from "react";
// import {
//   GripVertical,
//   Trash2,
//   Edit2,
//   Plus,
//   X,
//   ChevronDown,
//   Check,
//   Upload,
//   Clock,
//   ChevronUp,
//   ChevronLeft,
//   ChevronRight,
// } from "lucide-react";
// import { Field, Section } from "./types";

// interface TemplateFormProps {
//   // Data and handlers
//   templateName: string;
//   templateNameError: string;
//   sections: Section[];
//   getFieldById: (id: string) => Field | undefined;
//   renderFieldInput: (field: Field) => React.ReactNode;
//   // Handlers
//   toggleSectionCollapse: (sectionId: string) => void;
//   startEditSection: (sectionId: string, currentName: string) => void;
//   saveSectionEdit: () => void;
//   cancelEditSection: () => void;
//   handleDrop: (e: React.DragEvent<HTMLDivElement>, sectionId: string) => void;
//   handleFieldDrop: (
//     e: React.DragEvent<HTMLDivElement>,
//     targetSectionId: string,
//     targetIndex: number
//   ) => void;
//   handleFieldDragStart: (
//     sectionId: string,
//     fieldId: string,
//     index: number
//   ) => void;
//   removeFieldFromSection: (sectionId: string, fieldId: string) => void;
//   // Modal controls
//   showNewSectionModal: boolean;
//   setShowNewSectionModal: (val: boolean) => void;
//   newSectionName: string;
//   setNewSectionName: (val: string) => void;
//   showPreviewModal: boolean;
//   setShowPreviewModal: (val: boolean) => void;
//   showCancelConfirm: boolean;
//   setShowCancelConfirm: (val: boolean) => void;
//   showSettingsModal: boolean;
//   setShowSettingsModal: (val: boolean) => void;
//   // Other props as needed
//   // ...
// }

// export const TemplateForm: React.FC<TemplateFormProps> = ({
//   templateName,
//   templateNameError,
//   sections,
//   getFieldById,
//   renderFieldInput,
//   toggleSectionCollapse,
//   startEditSection,
//   saveSectionEdit,
//   cancelEditSection,
//   handleDrop,
//   handleFieldDrop,
//   handleFieldDragStart,
//   removeFieldFromSection,
//   showNewSectionModal,
//   setShowNewSectionModal,
//   newSectionName,
//   setNewSectionName,
//   showPreviewModal,
//   setShowPreviewModal,
//   showCancelConfirm,
//   setShowCancelConfirm,
//   showSettingsModal,
//   setShowSettingsModal,
//   // ...
// }) => {
//   return (
//     <div className="h-screen overflow-hidden bg-gray-50 flex">
//       {/* Main Content Area */}
//       <div className={`flex-1 p-6 transition-all duration-300 ${isFieldsDrawerOpen ? 'mr-80' : 'mr-0'}`}>
//         <div className="max-w-7xl mx-auto h-full flex flex-col">
//           {/* Header */}
//           <div className="flex justify-between items-center mb-6">
//             <h1 className="text-2xl font-semibold text-black">
//               {copyFrom ? "Copy Template" : "Create Template"}
//             </h1>

//             <div className="flex gap-3">
//               <button
//                 onClick={handleCancelClick}
//                 className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-black"
//               >
//                 Cancel
//               </button>

//               <button
//                 onClick={() => setShowPreviewModal(true)}
//                 className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-black"
//               >
//                 Preview
//               </button>


//               <button
//                 onClick={handleSave}
//                 disabled={isLoading || !isTemplateNameValid || !isSettingsValid}
//                 className="px-4 py-2 text-white rounded-lg flex items-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed bg-gradient-to-r from-[#2D71a2] to-[#9193de] hover:opacity-90"              >
//                 {isLoading ? (
//                   <>
//                     <span className="animate-spin">⏳</span>
//                     Saving...
//                   </>
//                 ) : (
//                   "Save"
//                 )}
//               </button>
//             </div>
//           </div>

//           {/* Horizontal line above Template Name and Mapping */}
//           <div className="border-t border-gray-300 mb-6" />

//           {/* Template Name and Mapping Section */}
//           <div className="flex gap-6 mb-6">
//             <div className="flex-1">
//               <label className="block text-sm font-medium mb-2 text-black">
//                 Template Name <span className="text-red-500">*</span>
//               </label>

//               <input
//                 type="text"
//                 placeholder="Enter template name"
//                 value={templateName}
//                 onChange={(e) => {
//                   const value = e.target.value;

//                   if (value === "" || /^[A-Za-z_]*$/.test(value)) {
//                     setTemplateName(value);
//                     const err = validateTemplateName(value);
//                     setTemplateNameError(err);
//                     setError("");
//                   }
//                 }}
//                 onBlur={() => {
//                   const err = validateTemplateName(templateName);
//                   setTemplateNameError(err);
//                 }}
//                 className={`w-64 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 text-black
//                   ${templateNameError
//                     ? "border-red-400 focus:ring-red-200"
//                     : "border-gray-300 focus:ring-blue-500"
//                   }
//                 `}
//               />

//               {templateNameError && (
//                 <p className="text-xs text-red-600 mt-1">{templateNameError}</p>
//               )}
//             </div>

//             {/* Mapping Dropdown */}
//             <div className="flex-1 relative" ref={mappingButtonRef}>
//               <label className="block text-sm font-medium mb-2 text-black">Mapping</label>

//               <div
//                 onClick={() => setIsMappingDropdownOpen((prev) => !prev)}
//                 className={`flex items-center justify-between w-64 px-3 py-2 border rounded-lg bg-white cursor-pointer transition-all
//                   ${isMappingDropdownOpen
//                     ? "border-blue-500 ring-2 ring-blue-100"
//                     : "border-gray-300 hover:border-gray-400"
//                   }
//                 `}
//               >
//                 <span className="text-sm text-blue-600 underline font-medium">
//                   {selectedProjects.length} Project, {selectedProjectRoles.length} Project Role
//                 </span>

//                 <ChevronDown
//                   className={`w-4 h-4 text-gray-500 transition-transform ${isMappingDropdownOpen ? "rotate-180" : ""
//                     }`}
//                 />
//               </div>


//               {/* <button
//                 onClick={() => setShowSettingsModal(true)}
//                 className="ml-104 p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
//                 title="Template Settings"
//               >
//                 ⚙️
//               </button> */}

//               <button
//                 onClick={() => setShowSettingsModal(true)}
//                 className="absolute right-0 top-0 p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
//                 title="Template Settings"
//               >
//                 ⚙️
//               </button>

//               {isMappingDropdownOpen && (
//                 <div className="fixed inset-0 z-50 flex items-center justify-center px-6">
//                   <div
//                     className="absolute inset-0 bg-black/30"
//                     onClick={() => setIsMappingDropdownOpen(false)}
//                   />
//                   <div
//                     ref={mappingModalRef}
//                     className="relative z-10 w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col"
//                     style={{ maxHeight: "85vh", fontFamily: "'Poppins', sans-serif" }}
//                   >
//                     {/* Poppins font import */}
//                     <style>{`@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');`}</style>

//                     {/* Header */}
//                     <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
//                       <h2 className="text-lg font-semibold text-gray-900">Mapping</h2>

//                       {/* Tabs centered */}
//                       <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
//                         <button
//                           onClick={() => setActiveMappingTab("projects")}
//                           className={`px-5 py-1.5 text-sm font-medium rounded-md transition ${activeMappingTab === "projects"
//                             ? "bg-blue-600 text-white shadow-sm"
//                             : "text-gray-600 hover:text-gray-900"
//                             }`}
//                         >
//                           Project
//                         </button>
//                         <button
//                           onClick={() => setActiveMappingTab("projectRoles")}
//                           className={`px-5 py-1.5 text-sm font-medium rounded-md transition ${activeMappingTab === "projectRoles"
//                             ? "bg-blue-600 text-white shadow-sm"
//                             : "text-gray-600 hover:text-gray-900"
//                             }`}
//                         >
//                           Project Role
//                         </button>
//                       </div>

//                       <button
//                         onClick={() => setIsMappingDropdownOpen(false)}
//                         className="p-2 hover:bg-gray-100 rounded-lg"
//                       >
//                         <X className="w-5 h-5 text-gray-500" />
//                       </button>
//                     </div>

//                     {/* Sub-header: title + search + select all / clear + count */}
//                     <div className="px-6 pt-4 pb-3 space-y-3">
//                       {/* Row 1: label + search */}
//                       <div className="flex items-center justify-between">
//                         <h3 className="text-sm font-semibold text-gray-800">
//                           {activeMappingTab === "projects" ? "Project Mapped" : "Project Role Mapped"}
//                         </h3>
//                         <div className="relative w-64">
//                           <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
//                           </svg>
//                           <input
//                             type="text"
//                             placeholder={`Search ${activeMappingTab === "projects" ? "Project" : "Project Role"}...`}
//                             value={activeMappingTab === "projects" ? projectSearch : projectRoleSearch}
//                             onChange={(e) =>
//                               activeMappingTab === "projects"
//                                 ? setProjectSearch(e.target.value)
//                                 : setProjectRoleSearch(e.target.value)
//                             }
//                             className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-black bg-gray-50"
//                           />
//                         </div>
//                       </div>

//                       {/* Row 2: Select All / Clear + selected count */}
//                       <div className="flex items-center justify-between">
//                         <div className="flex gap-2">
//                           {activeMappingTab === "projects" ? (
//                             <>
//                               <button
//                                 onClick={selectAllProjects}
//                                 className="px-3 py-1.5 text-xs font-semibold text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
//                               >
//                                 Select All
//                               </button>
//                               <button
//                                 onClick={clearAllProjects}
//                                 className="px-3 py-1.5 text-xs font-semibold text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
//                               >
//                                 Clear
//                               </button>
//                             </>
//                           ) : (
//                             <>
//                               <button
//                                 onClick={selectAllProjectRoles}
//                                 className="px-3 py-1.5 text-xs font-semibold text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
//                               >
//                                 Select All
//                               </button>
//                               <button
//                                 onClick={clearAllProjectRoles}
//                                 className="px-3 py-1.5 text-xs font-semibold text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
//                               >
//                                 Clear
//                               </button>
//                             </>
//                           )}
//                         </div>
//                         <span className="text-xs text-gray-500">
//                           {activeMappingTab === "projects"
//                             ? `${selectedProjects.length} selected`
//                             : `${selectedProjectRoles.length} selected`}
//                         </span>
//                       </div>
//                     </div>

//                     {/* Scrollable list */}
//                     <div className="flex-1 overflow-y-auto px-6 pb-4" style={{ minHeight: 0 }}>
//                       {activeMappingTab === "projects" ? (() => {
//                         // Group projects by prefix (first word before dot)
//                         const grouped: Record<string, typeof filteredProjects> = {};
//                         filteredProjects.forEach((project) => {
//                           const group = project.projectName.includes(".")
//                             ? project.projectName.split(".")[0]
//                             : project.projectCode.split(".")[0] || "Other";
//                           if (!grouped[group]) grouped[group] = [];
//                           grouped[group].push(project);
//                         });
//                         return Object.entries(grouped).map(([groupName, groupProjects]) => (
//                           <div key={groupName} className="mb-4">
//                             <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 mt-1">
//                               {groupName}
//                             </div>
//                             <div className="grid grid-cols-4 gap-x-4 gap-y-3 items-start">                              {groupProjects.map((project) => (
//                               <div
//                                 key={project.id}
//                                 onClick={() => toggleProjectSelection(project.id)}
//                                 className="flex items-center gap-2 cursor-pointer group"
//                               >
//                                 <div
//                                   className={`w-4 h-4 border-2 rounded flex items-center justify-center flex-shrink-0 transition-all ${selectedProjects.includes(project.id)
//                                     ? "bg-blue-600 border-blue-600"
//                                     : "border-gray-400 bg-white group-hover:border-blue-400"
//                                     }`}
//                                 >
//                                   {selectedProjects.includes(project.id) && (
//                                     <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
//                                   )}
//                                 </div>
//                                 <span
//                                   className="text-xs text-gray-700 truncate group-hover:text-blue-600 transition-colors"
//                                   title={project.projectName}
//                                 >
//                                   {project.projectName}
//                                 </span>
//                               </div>
//                             ))}
//                             </div>
//                           </div>
//                         ));
//                       })() : (() => {
//                         const grouped: Record<string, typeof filteredProjectRoles> = {};
//                         filteredProjectRoles.forEach((role) => {
//                           const group = role.name.includes(".")
//                             ? role.name.split(".")[0]
//                             : role.name.split(" ")[0] || "Other";
//                           if (!grouped[group]) grouped[group] = [];
//                           grouped[group].push(role);
//                         });
//                         return Object.entries(grouped).map(([groupName, groupRoles]) => (
//                           <div key={groupName} className="mb-4">
//                             <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 mt-1">
//                               {groupName}
//                             </div>
//                             <div className="grid grid-cols-4 gap-x-4 gap-y-2">
//                               {groupRoles.map((role) => (
//                                 <div
//                                   key={role.id}
//                                   onClick={() => toggleProjectRoleSelection(role.id)}
//                                   className="flex items-center gap-2 cursor-pointer group"
//                                 >
//                                   <div
//                                     className={`w-4 h-4 border-2 rounded flex items-center justify-center flex-shrink-0 transition-all ${selectedProjectRoles.includes(role.id)
//                                       ? "bg-blue-600 border-blue-600"
//                                       : "border-gray-400 bg-white group-hover:border-blue-400"
//                                       }`}
//                                   >
//                                     {selectedProjectRoles.includes(role.id) && (
//                                       <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
//                                     )}
//                                   </div>
//                                   <span
//                                     className="text-xs text-gray-700 truncate group-hover:text-blue-600 transition-colors"
//                                     title={role.name}
//                                   >
//                                     {role.name}
//                                   </span>
//                                 </div>
//                               ))}
//                             </div>
//                           </div>
//                         ));
//                       })()}
//                     </div>

//                     {/* Footer */}
//                     <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
//                       <button
//                         onClick={() => setIsMappingDropdownOpen(false)}
//                         className="px-5 py-2 text-sm font-medium border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700"
//                       >
//                         Cancel
//                       </button>
//                       <button
//                         onClick={applyMapping}
//                         className="px-5 py-2 text-sm font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700"
//                       >
//                         Done
//                       </button>
//                     </div>
//                   </div>
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* Error */}
//           {error && (
//             <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
//               <div className="text-sm text-red-600">{error}</div>
//             </div>
//           )}

//           {/* Main Content - Sections */}
//           <div className="flex-1 overflow-y-auto space-y-4 pb-20 ">

//             {/* Top divider line with + */}
//             <div className="relative flex items-center">
//               <div className="flex-1 border-t border-gray-300" />
//               <button
//                 onClick={() => setShowNewSectionModal(true)}
//                 className="mx-3 w-6 h-6 rounded-full border border-gray-400 bg-white flex items-center justify-center text-gray-500 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50 transition-all text-sm font-bold leading-none"
//               >
//                 +
//               </button>
//               <div className="flex-1 border-t border-gray-300" />
//             </div>

//             {sections.map((section) => (
//               <div
//                 key={section.id}
//                 className="rounded-lg border"
//                 style={{ backgroundColor: "#e5e3f2", borderColor: "#e5e3f2" }}
//                 onDragOver={handleDragOver}
//                 onDrop={(e) => handleDrop(e, section.id)}
//               >
//                 {/* Section Header */}
//                 <div
//                   className="flex items-center justify-between p-4 border-b"
//                   style={{ backgroundColor: "#e5e3f2", borderColor: "#e5e3f2" }}                >
//                   <div className="flex items-center gap-3 flex-1">
//                     <button
//                       onClick={() => toggleSectionCollapse(section.id)}
//                       className="p-1 hover:bg-purple-200 rounded"
//                     >
//                       {section.isCollapsed ? (
//                         <ChevronDown className="w-5 h-5 text-gray-600" />
//                       ) : (
//                         <ChevronUp className="w-5 h-5 text-gray-600" />
//                       )}
//                     </button>

//                     {editingSectionId === section.id ? (
//                       <div className="flex items-center gap-2 flex-1">
//                         <input
//                           type="text"
//                           value={editSectionName}
//                           onChange={(e) => setEditSectionName(e.target.value)}
//                           className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
//                           onKeyDown={(e) => e.key === "Enter" && saveSectionEdit()}
//                           autoFocus
//                         />
//                         <button
//                           onClick={saveSectionEdit}
//                           className="p-1 text-green-600 hover:bg-green-50 rounded"
//                         >
//                           <Check className="w-4 h-4" />
//                         </button>
//                         <button
//                           onClick={cancelEditSection}
//                           className="p-1 text-red-600 hover:bg-red-50 rounded"
//                         >
//                           <X className="w-4 h-4" />
//                         </button>
//                       </div>
//                     ) : (
//                       <h2 className="text-lg font-semibold text-gray-900">{section.sectionName}</h2>
//                     )}
//                   </div>

//                   <div className="flex items-center gap-2">
//                     {!section.isPredefined && (
//                       <>
//                         <button
//                           onClick={() => startEditSection(section.id, section.sectionName)}
//                           className="p-2 hover:bg-purple-200 rounded-lg"
//                           title="Edit section name"
//                         >
//                           <Edit2 className="w-4 h-4 text-gray-600" />
//                         </button>

//                         <button
//                           onClick={() => deleteSection(section.id)}
//                           className="p-2 hover:bg-purple-200 rounded-lg"
//                           title="Delete section"
//                         >
//                           <Trash2 className="w-4 h-4 text-gray-600" />
//                         </button>
//                       </>
//                     )}
//                   </div>
//                 </div>

//                 {/* Section Content */}
//                 {!section.isCollapsed && (
//                   <div className="p-6">
//                     {section.customFieldIds.length === 0 ? (
//                       <div className="border-2 border-dashed border-purple-300 rounded-lg p-12 text-center text-purple-400 ">
//                         Drag and drop fields here
//                       </div>
//                     ) : (
//                       <div className="grid grid-cols-3 gap-6 text-black">
//                         {section.customFieldIds.map((fieldId, index) => {
//                           const field = getFieldById(fieldId);

//                           return field ? (
//                             <div
//                               key={fieldId}
//                               className="space-y-2 border border-dashed border-pink-400 rounded-lg p-2 m-1"
//                               draggable
//                               onDragStart={() => handleFieldDragStart(section.id, fieldId, index)}
//                               onDragOver={handleFieldDragOver}
//                               onDrop={(e) => handleFieldDrop(e, section.id, index)}
//                             >
//                               <div className="flex items-center justify-between text-black">
//                                 <div className="flex items-center gap-2 ">
//                                   <GripVertical className="w-4 h-4 text-gray-400 cursor-move " />
//                                   <label className="text-sm font-medium text-gray-700 ">
//                                     {field.name}
//                                     {field.isPredefined && <span className="text-red-500 ml-1 ">*</span>}
//                                   </label>
//                                 </div>
//                                 {/* Show delete button only if: not a predefined field OR not in General Details section */}
//                                 {(!field.isPredefined || section.id !== "general_details") && (
//                                   <button
//                                     onClick={() => removeFieldFromSection(section.id, fieldId)}
//                                     className="p-1 hover:bg-purple-200 rounded "
//                                     title="Remove field"
//                                   >
//                                     <Trash2 className="w-3.5 h-3.5 text-gray-600 " />
//                                   </button>
//                                 )}
//                               </div>
//                               {renderFieldInput(field)}
//                             </div>
//                           ) : null;
//                         })}
//                       </div>
//                     )}
//                   </div>
//                 )}
//               </div>
//             ))}

//             {/* Bottom divider line with + */}
//             <div className="relative flex items-center">
//               <div className="flex-1 border-t border-gray-300" />
//               <button
//                 onClick={() => setShowNewSectionModal(true)}
//                 className="mx-3 w-6 h-6 rounded-full border border-gray-400 bg-white flex items-center justify-center text-gray-500 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50 transition-all text-sm font-bold leading-none"
//               >
//                 +
//               </button>
//               <div className="flex-1 border-t border-gray-300" />
//             </div>

//           </div>
//         </div>
//       </div>
//       {/* ... All JSX from your original component goes here, replacing static data with props */}
      
//       {/* Example: */}
//       {/* Header */}
//       {/* ... */}
//     </div>
//   );
// };

// TemplateCreationComponent.tsx
"use client";

import React from "react";
import {
  GripVertical,
  Trash2,
  Edit2,
  Plus,
  X,
  ChevronDown,
  Check,
  Upload,
  Clock,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Field, Section, Project, ProjectRole, TemplateSettings } from "@/features/templates/types/createTemplate.types";
import { validateTemplateName } from "../hooks/Templates/useCreateTemplatehooks";

// ── Props type (mirrors everything returned from useTemplateCreation) ──────────
interface CreateTemplateComponentProps {
  // State
  templateName: string;
  setTemplateName: (v: string) => void;
  templateNameError: string;
  setTemplateNameError: (v: string) => void;
  sections: Section[];
  setSections: React.Dispatch<React.SetStateAction<Section[]>>;
  showNewSectionModal: boolean;
  setShowNewSectionModal: (v: boolean) => void;
  showPreviewModal: boolean;
  setShowPreviewModal: (v: boolean) => void;
  isFieldsDrawerOpen: boolean;
  setIsFieldsDrawerOpen: (v: boolean) => void;
  newSectionName: string;
  setNewSectionName: (v: string) => void;
  draggedField: Field | null;
  draggedFieldFromSection: { sectionId: string; fieldId: string; index: number } | null;
  isLoading: boolean;
  error: string;
  projectRoles: ProjectRole[];
  projects: Project[];
  editingSectionId: string | null;
  editSectionName: string;
  setEditSectionName: (v: string) => void;
  selectedProjects: string[];
  selectedProjectRoles: string[];
  projectSearch: string;
  setProjectSearch: (v: string) => void;
  projectRoleSearch: string;
  setProjectRoleSearch: (v: string) => void;
  activeMappingTab: "projects" | "projectRoles";
  setActiveMappingTab: (v: "projects" | "projectRoles") => void;
  isMappingDropdownOpen: boolean;
  setIsMappingDropdownOpen: React.Dispatch<React.SetStateAction<boolean>>;
  showCancelConfirm: boolean;
  isDuplicateName: boolean;
  fields: Field[];
  predefinedFields: Field[];
  fieldSearch: string;
  setFieldSearch: (v: string) => void;
  fieldValues: Record<string, any>;
  setFieldValues: React.Dispatch<React.SetStateAction<Record<string, any>>>;
  showSettingsModal: boolean;
  setShowSettingsModal: (v: boolean) => void;
  templateSettings: TemplateSettings;
  setTemplateSettings: React.Dispatch<React.SetStateAction<TemplateSettings>>;
  // Refs
  mappingButtonRef: React.RefObject<HTMLDivElement | null>;
  mappingModalRef: React.RefObject<HTMLDivElement>;
  // Derived
  isSettingsValid: boolean;
  usedFieldIds: Set<string>;
  availableFields: Field[];
  isTemplateNameValid: boolean;
  filteredProjects: Project[];
  filteredProjectRoles: ProjectRole[];
  copyFrom: string | null;
  isCopyMode: boolean;
  // Handlers
  toggleProjectSelection: (id: string) => void;
  toggleProjectRoleSelection: (id: string) => void;
  selectAllProjects: () => void;
  clearAllProjects: () => void;
  selectAllProjectRoles: () => void;
  clearAllProjectRoles: () => void;
  applyMapping: () => void;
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
  handleCancelClick: () => void;
  handleCancelNo: () => void;
  handleCancelYes: () => void;
  getFieldById: (id: string) => Field | undefined;
  handleSave: () => void;
}

export const CreateTemplateComponent: React.FC<CreateTemplateComponentProps> = (props) => {
  const {
    templateName,
    setTemplateName,
    templateNameError,
    setTemplateNameError,
    sections,
    showNewSectionModal,
    setShowNewSectionModal,
    showPreviewModal,
    setShowPreviewModal,
    isFieldsDrawerOpen,
    setIsFieldsDrawerOpen,
    newSectionName,
    setNewSectionName,
    isLoading,
    error,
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
    fieldSearch,
    setFieldSearch,
    fieldValues,
    setFieldValues,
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
    copyFrom,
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
            <label key={opt} className="flex items-center gap-2 cursor-pointer text-black">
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
      <div className={`flex-1 p-6 transition-all duration-300 ${isFieldsDrawerOpen ? "mr-80" : "mr-0"}`}>
        <div className="max-w-7xl mx-auto h-full flex flex-col">

          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-semibold text-black">
              {copyFrom ? "Copy Template" : "Create Template"}
            </h1>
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
                onClick={handleSave}
                disabled={isLoading || !isTemplateNameValid || !isSettingsValid}
                className="px-4 py-2 text-white rounded-lg flex items-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed bg-gradient-to-r from-[#2D71a2] to-[#9193de] hover:opacity-90"
              >
                {isLoading ? (
                  <>
                    <span className="animate-spin">⏳</span>
                    Saving...
                  </>
                ) : (
                  "Save"
                )}
              </button>
            </div>
          </div>

          {/* Horizontal line */}
          <div className="border-t border-gray-300 mb-6" />

          {/* Template Name and Mapping Section */}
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
                    style={{ maxHeight: "85vh", fontFamily: "'Poppins' " }}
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
                          {activeMappingTab === "projects" ? "Project Mapped" : "Project Role Mapped"}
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
                            placeholder={`Search ${activeMappingTab === "projects" ? "Project" : "Project Role"}...`}
                            value={activeMappingTab === "projects" ? projectSearch : projectRoleSearch}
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
                              <button onClick={selectAllProjects} className="px-3 py-1.5 text-xs font-semibold text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors">
                                Select All
                              </button>
                              <button onClick={clearAllProjects} className="px-3 py-1.5 text-xs font-semibold text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                                Clear
                              </button>
                            </>
                          ) : (
                            <>
                              <button onClick={selectAllProjectRoles} className="px-3 py-1.5 text-xs font-semibold text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors">
                                Select All
                              </button>
                              <button onClick={clearAllProjectRoles} className="px-3 py-1.5 text-xs font-semibold text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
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
                            const grouped: Record<string, typeof filteredProjects> = {};
                            filteredProjects.forEach((project) => {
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
                                <div className="grid grid-cols-4 gap-x-4 gap-y-3 items-start">
                                  {groupProjects.map((project) => (
                                    <div
                                      key={project.id}
                                      onClick={() => toggleProjectSelection(project.id)}
                                      className="flex items-center gap-2 cursor-pointer group"
                                    >
                                      <div
                                        className={`w-4 h-4 border-2 rounded flex items-center justify-center flex-shrink-0 transition-all ${
                                          selectedProjects.includes(project.id)
                                            ? "bg-blue-600 border-blue-600"
                                            : "border-gray-400 bg-white group-hover:border-blue-400"
                                        }`}
                                      >
                                        {selectedProjects.includes(project.id) && (
                                          <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
                                        )}
                                      </div>
                                      <span className="text-xs text-gray-700 truncate group-hover:text-blue-600 transition-colors" title={project.projectName}>
                                        {project.projectName}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ));
                          })()
                        : (() => {
                            const grouped: Record<string, typeof filteredProjectRoles> = {};
                            filteredProjectRoles.forEach((role) => {
                              const group = role.name.includes(".")
                                ? role.name.split(".")[0]
                                : role.name.split(" ")[0] || "Other";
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
                                      className="flex items-center gap-2 cursor-pointer group"
                                    >
                                      <div
                                        className={`w-4 h-4 border-2 rounded flex items-center justify-center flex-shrink-0 transition-all ${
                                          selectedProjectRoles.includes(role.id)
                                            ? "bg-blue-600 border-blue-600"
                                            : "border-gray-400 bg-white group-hover:border-blue-400"
                                        }`}
                                      >
                                        {selectedProjectRoles.includes(role.id) && (
                                          <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
                                        )}
                                      </div>
                                      <span className="text-xs text-gray-700 truncate group-hover:text-blue-600 transition-colors" title={role.name}>
                                        {role.name}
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
                className="rounded-lg border"
                style={{ backgroundColor: "#e5e3f2", borderColor: "#e5e3f2" }}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, section.id)}
              >
                {/* Section Header */}
                <div
                  className="flex items-center justify-between p-4 border-b"
                  style={{ backgroundColor: "#e5e3f2", borderColor: "#e5e3f2" }}
                >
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
                        <button onClick={saveSectionEdit} className="p-1 text-green-600 hover:bg-green-50 rounded">
                          <Check className="w-4 h-4" />
                        </button>
                        <button onClick={cancelEditSection} className="p-1 text-red-600 hover:bg-red-50 rounded">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <h2 className="text-lg font-semibold text-gray-900">{section.sectionName}</h2>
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
                          return field ? (
                            <div
                              key={fieldId}
                              className="space-y-2 border border-dashed border-pink-400 rounded-lg p-2 m-1"
                              draggable
                              onDragStart={() => handleFieldDragStart(section.id, fieldId, index)}
                              onDragOver={handleFieldDragOver}
                              onDrop={(e) => handleFieldDrop(e, section.id, index)}
                            >
                              <div className="flex items-center justify-between text-black">
                                <div className="flex items-center gap-2">
                                  <GripVertical className="w-4 h-4 text-gray-400 cursor-move" />
                                  <label className="text-sm font-medium text-gray-700">
                                    {field.name}
                                    {field.isPredefined && <span className="text-red-500 ml-1">*</span>}
                                  </label>
                                </div>
                                {(!field.isPredefined || section.id !== "general_details") && (
                                  <button
                                    onClick={() => removeFieldFromSection(section.id, fieldId)}
                                    className="p-1 hover:bg-purple-200 rounded"
                                    title="Remove field"
                                  >
                                    <Trash2 className="w-3.5 h-3.5 text-gray-600" />
                                  </button>
                                )}
                              </div>
                              {renderFieldInput(field)}
                            </div>
                          ) : null;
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
        className={`fixed right-0 bg-white-50 border-l border-purple-200 shadow-xl transition-transform duration-300 z-40 ${
          isFieldsDrawerOpen ? "translate-x-0" : "translate-x-full"
        }`}
        style={{ width: "320px", top: "140px", height: "calc(100vh - 140px)" }}
      >
        {/* Toggle Button */}
        <button
          onClick={() => setIsFieldsDrawerOpen(!isFieldsDrawerOpen)}
          className="absolute shadow-md transition-colors flex items-center justify-center"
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
            backgroundColor: "#e5e3f2",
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
              style={{ width: "24px", height: "80px", writingMode: "vertical-rl", textOrientation: "mixed" }}
            >
              <span className="text-xs font-semibold text-gray-700">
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
        <div className="p-4 border-b border-purple-200 text-black">
          <input
            type="text"
            placeholder="Search fields"
            value={fieldSearch}
            onChange={(e) => setFieldSearch(e.target.value)}
            className="w-full px-3 py-2 border border-purple-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm text-black"
          />
        </div>

        {/* Fields List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2" style={{ height: "calc(100vh - 320px)" }}>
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
              <p className="text-sm text-gray-700">
                Are you sure you want to leave this page? Changes you made will not be saved.
              </p>
            </div>
            <div className="p-6 border-t border-gray-100 flex justify-end gap-3">
              <button onClick={handleCancelNo} className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                No
              </button>
              <button onClick={handleCancelYes} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                Yes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Section Modal */}
      {showNewSectionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/30" onClick={() => setShowNewSectionModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md border border-gray-200">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-black">New Section</h3>
              <button onClick={() => setShowNewSectionModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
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
              <button onClick={() => setShowNewSectionModal(false)} className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-black">
                Cancel
              </button>
              <button onClick={addSection} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {showPreviewModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
          <div className="absolute inset-0 bg-black/30" onClick={() => setShowPreviewModal(false)} />
          <div className="relative bg-white rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl border border-gray-200 text-black">
            <div className="flex justify-between items-center p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-black">
                Preview - {templateName || "Untitled Template"}
              </h2>
              <button onClick={() => setShowPreviewModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-black" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {sections.map((section) => (
                <div
                  key={section.id}
                  className="rounded-lg border text-black"
                  style={{ backgroundColor: "#e5e3f2", borderColor: "#e5e3f2" }}
                >
                  <div
                    className="p-4 border-b rounded-t-lg"
                    style={{ backgroundColor: "#e5e3f2", borderColor: "#e5e3f2" }}
                  >
                    <h3 className="text-base font-semibold text-black">{section.sectionName}</h3>
                  </div>
                  <div className="p-6">
                    {section.customFieldIds.length === 0 ? (
                      <p className="text-purple-400 text-center py-8">No fields added to this section</p>
                    ) : (
                      <div className="grid grid-cols-3 gap-4">
                        {section.customFieldIds.map((fid) => {
                          const f = getFieldById(fid);
                          return f ? (
                            <div key={fid} className="space-y-2">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <GripVertical className="w-4 h-4 text-gray-300" />
                                  <label className="text-sm font-medium text-gray-700">
                                    {f.name}
                                    {f.isPredefined && <span className="text-red-500 ml-1">*</span>}
                                  </label>
                                </div>
                              </div>
                              {renderFieldInput(f)}
                            </div>
                          ) : (
                            <div key={fid} className="space-y-2">
                              <div className="text-sm font-medium text-gray-500">Field not found ({fid})</div>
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
              <button onClick={() => setShowPreviewModal(false)} className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-black">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/30" onClick={() => setShowSettingsModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md border border-gray-200">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-black">Template Settings</h3>
              <button onClick={() => setShowSettingsModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Maximum Hours */}
              <div>
                <label className="block text-sm font-medium mb-2 text-black">
                  Maximum Hours <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={templateSettings.maximumTime}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setTemplateSettings((prev) => ({ ...prev, maximumTime: e.target.value }));
                  }}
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
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="Enter Max hours"
                />
              </div>

              {/* Spent Time + Estimated Hours */}
              <div className="flex gap-6">
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-2 text-black">
                    Spent Time <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-6">
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        checked={templateSettings.spentTime === true}
                        onChange={() => setTemplateSettings((prev) => ({ ...prev, spentTime: true }))}
                      />
                      Yes
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        checked={templateSettings.spentTime === false}
                        onChange={() => setTemplateSettings((prev) => ({ ...prev, spentTime: false }))}
                      />
                      No
                    </label>
                  </div>
                </div>

                <div className="flex-1">
                  <label className="block text-sm font-medium mb-2 text-black">
                    Estimated Hours <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-6">
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        checked={templateSettings.estimatedHours === true}
                        onChange={() => setTemplateSettings((prev) => ({ ...prev, estimatedHours: true }))}
                      />
                      Yes
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        checked={templateSettings.estimatedHours === false}
                        onChange={() => setTemplateSettings((prev) => ({ ...prev, estimatedHours: false }))}
                      />
                      No
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-100 flex justify-end gap-3">
              <button onClick={() => setShowSettingsModal(false)} className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                Cancel
              </button>
              <button
                onClick={() => setShowSettingsModal(false)}
                disabled={!isSettingsValid}
                className="px-4 py-2 text-white rounded-lg disabled:bg-gray-400"
                style={{ backgroundImage: "linear-gradient(to right, #2D71a2, #9193de)" }}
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

export default CreateTemplateComponent;