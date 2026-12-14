// // features/templates/components/ViewAllTemplateProjectsComponent.tsx
// "use client";

// import MultiSelectInput from "@/components/forms/MultiSelectInput";
// import SaveButton from "@/components/forms/SaveButton";
// import ConfirmDialog from "@/components/forms/ConfirmDialog";
// import { MinusCircle, PlusCircle } from "lucide-react";
// import { ViewAllTemplateProjectsProps } from "../types/viewAllTemplateProjects.types";

// const ViewAllTemplateProjectsComponent = ({
//   templateOptions,
//   projectOptions,
//   selectedTemplates,
//   selectedProjects,
//   projectMapping,
//   projectSearch,
//   loading,
//   preConfirmOpen,

//   setSelectedTemplates,
//   setSelectedProjects,
//   setProjectSearch,

//   toggleProject,
//   handleSave,
//   confirmAndSave,
//   closeConfirm,

//   getFilteredProjects,
//   buildSummary,
// }: ViewAllTemplateProjectsProps) => {
//   return (
//     <div className="max-w-8xl mx-auto">
//       {/* HEADER */}
//       <div className="flex items-center justify-between border-b pb-4 mb-6">
//         <h1 className="text-2xl font-bold text-black font-serif">
//           Templates - Projects
//         </h1>
//         <SaveButton onSave={handleSave} disableSave={loading} />
//       </div>

//       {/* FILTERS */}
//       <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
//         <MultiSelectInput
//           label="Templates"
//           options={templateOptions}
//           selectedIds={selectedTemplates}
//           onChange={setSelectedTemplates}
//           placeholder="All Templates"
//         />

//         <MultiSelectInput
//           label="Projects"
//           options={projectOptions}
//           selectedIds={selectedProjects}
//           onChange={setSelectedProjects}
//           placeholder="All Projects"
//         />
//       </div>

//       {/* COUNTS */}
//       <div className="text-sm text-gray-600 italic mb-3">
//         Selected Templates: {selectedTemplates.length} | Selected Projects:{" "}
//         {selectedProjects.length}
//       </div>

//       {/* LIST */}
//       <div className="bg-gray-200 p-4 rounded-lg">
//         <div className="space-y-6 max-h-[440px] overflow-y-auto scrollbar-hidden">
//           {templateOptions
//             .filter((t) => selectedTemplates.includes(t.id))
//             .map((template) => (
//               <div
//                 key={template.id}
//                 className="border rounded-lg p-4 bg-white shadow-sm"
//               >
//                 {/* HEADER */}
//                 <div className="flex items-center justify-between mb-3">
//                   <h2 className="text-md font-semibold text-black">
//                     {template.label}
//                   </h2>

//                   <input
//                     type="text"
//                     placeholder="Search projects..."
//                     value={projectSearch[template.id] || ""}
//                     onChange={(e) =>
//                       setProjectSearch((prev) => ({
//                         ...prev,
//                         [template.id]: e.target.value,
//                       }))
//                     }
//                     className="w-64 border rounded-md px-3 py-1 text-sm"
//                   />
//                 </div>

//                 {/* PROJECTS */}
//                 <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
//                   {getFilteredProjects(template.id).map((project) => (
//                     <label
//                       key={project.id}
//                       className="flex items-center gap-2 text-sm cursor-pointer"
//                     >
//                       <input
//                         type="checkbox"
//                         checked={
//                           projectMapping[template.id]?.includes(project.id) ??
//                           false
//                         }
//                         onChange={() =>
//                           toggleProject(template.id, project.id)
//                         }
//                       />
//                       {project.label}
//                     </label>
//                   ))}
//                 </div>
//               </div>
//             ))}
//         </div>
//       </div>

//       {/* CONFIRM */}
//       {preConfirmOpen && (
//         <ConfirmDialog
//           open
//           title="Confirm Template–Project Mapping"
//           confirmLabel="Yes, Save Changes"
//           onConfirm={confirmAndSave}
//           onCancel={closeConfirm}
//           message={
//             <div className="space-y-4">
//               {buildSummary().summary.map((s) => (
//                 <div key={s.templateLabel}>
//                   <div className="font-semibold">{s.templateLabel}</div>

//                   {s.added.length > 0 && (
//                     <div className="flex items-center gap-2 text-green-700">
//                       <PlusCircle size={18} /> Added: {s.added.join(", ")}
//                     </div>
//                   )}

//                   {s.removed.length > 0 && (
//                     <div className="flex items-center gap-2 text-red-700">
//                       <MinusCircle size={18} /> Removed: {s.removed.join(", ")}
//                     </div>
//                   )}
//                 </div>
//               ))}
//             </div>
//           }
//         />
//       )}
//     </div>
//   );
// };

// export default ViewAllTemplateProjectsComponent;

// ViewAllTemplateProjectsComponent.tsx
"use client";

import React from "react";
import MultiSelectInput, { MultiSelectOption } from "@/shared/components/Inputs/MultiSelectInput";
import SaveButton from "@/shared/components/Buttons/SaveButton";
import ConfirmDialog from "@/shared/components/Dialogs/ConfirmDialog";
import { MinusCircle, PlusCircle } from "lucide-react";
import { Project, PendingUpdate, BuildSummaryResult } from "../types/viewAllTemplateProjects.types";

// ── Props ─────────────────────────────────────────────────────────────────────
interface ViewAllTemplateProjectsComponentProps {
  // State
  templateOptions: MultiSelectOption[];
  projects: Project[];
  projectOptions: MultiSelectOption[];
  selectedProjects: string[];
  setSelectedProjects: (v: string[]) => void;
  selectedTemplates: string[];
  setSelectedTemplates: (v: string[]) => void;
  projectMapping: Record<string, string[]>;
  setProjectMapping: React.Dispatch<React.SetStateAction<Record<string, string[]>>>;
  pendingUpdates: PendingUpdate[];
  preConfirmOpen: boolean;
  loading: boolean;
  projectSearch: Record<string, string>;
  setProjectSearch: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  // Handlers
  toggleProject: (templateId: string, projectId: string) => void;
  handleSave: () => void;
  confirmAndSave: () => void;
  buildSummary: () => BuildSummaryResult;
  getProjectLabels: (ids: string[]) => string[];
  getFilteredProjects: (templateId: string) => MultiSelectOption[];
  handleCancelConfirm: () => void;
}

export const ViewAllTemplateProjectsComponent: React.FC<
  ViewAllTemplateProjectsComponentProps
> = ({
  templateOptions,
  projectOptions,
  selectedProjects,
  setSelectedProjects,
  selectedTemplates,
  setSelectedTemplates,
  projectMapping,
  setProjectMapping,
  pendingUpdates,
  preConfirmOpen,
  loading,
  projectSearch,
  setProjectSearch,
  toggleProject,
  handleSave,
  confirmAndSave,
  buildSummary,
  getProjectLabels,
  getFilteredProjects,
  handleCancelConfirm,
}) => {
  return (
    <div className="max-w-8xl mx-auto">
      {/* HEADER */}
      <div className="flex items-center justify-between border-b pb-4 mb-6">
        <h1 className="text-2xl font-bold text-black">
          Templates - Projects
        </h1>
        <SaveButton onSave={handleSave} disableSave={loading} />
      </div>

      {/* FILTERS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <MultiSelectInput
          label="Templates"
          options={templateOptions}
          selectedIds={selectedTemplates}
          onChange={setSelectedTemplates}
          placeholder="All Templates"
        />
        <MultiSelectInput
          label="Projects"
          options={projectOptions}
          selectedIds={selectedProjects}
          onChange={setSelectedProjects}
          placeholder="All Projects"
        />
      </div>

      {/* COUNTS */}
      <div className="text-sm text-gray-600 italic mb-3">
        Selected Templates: {selectedTemplates.length} | Selected Projects:{" "}
        {selectedProjects.length}
      </div>

      {/* LIST */}
      <div className="bg-gray-200 p-4 rounded-lg">
        <div className="space-y-6 max-h-[440px] overflow-y-auto scrollbar-hidden">
          {templateOptions
            .filter((t) => selectedTemplates.includes(t.id))
            .map((template) => (
              <div
                key={template.id}
                className="border rounded-lg p-4 bg-white shadow-sm"
              >
                {/* TEMPLATE HEADER + SEARCH PROJECTS */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedProjects.every((pid) =>
                        projectMapping[template.id]?.includes(pid)
                      )}
                      onChange={(e) =>
                        setProjectMapping((prev) => ({
                          ...prev,
                          [template.id]: e.target.checked
                            ? [...selectedProjects]
                            : [],
                        }))
                      }
                    />
                    <h2 className="text-md font-semibold text-black">
                      {template.label}
                    </h2>
                  </div>

                  <input
                    type="text"
                    placeholder="Search projects..."
                    value={projectSearch[template.id] || ""}
                    onChange={(e) =>
                      setProjectSearch((prev) => ({
                        ...prev,
                        [template.id]: e.target.value,
                      }))
                    }
                    className="w-64 border rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-gray-400 text-black"
                  />
                </div>

                {/* PROJECT CHECKBOXES */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {getFilteredProjects(template.id).map((project) => (
                    <label
                      key={project.id}
                      className="flex items-center gap-2 text-sm text-black cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={
                          projectMapping[template.id]?.includes(project.id) ??
                          false
                        }
                        onChange={() => toggleProject(template.id, project.id)}
                      />
                      {project.label}
                    </label>
                  ))}
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* PRE-CONFIRM DIALOG */}
      {preConfirmOpen && (
        <ConfirmDialog
          open
          title={
            buildSummary().hasRemovals && !buildSummary().hasAdditions
              ? "Confirm Project Removal"
              : "Confirm Template–Project Mapping"
          }
          confirmVariant={
            buildSummary().hasRemovals && !buildSummary().hasAdditions
              ? "danger"
              : "primary"
          }
          confirmLabel={
            buildSummary().hasRemovals && !buildSummary().hasAdditions
              ? "Yes, Remove"
              : "Yes, Save Changes"
          }
          message={
            <div className="space-y-3">
              <p className="text-sm text-gray-700">
                {buildSummary().hasRemovals && !buildSummary().hasAdditions
                  ? "You are about to remove project mappings. This may affect existing data."
                  : "You are about to update template–project mappings with the following changes:"}
              </p>
              <div className="max-h-60 overflow-y-auto space-y-4 text-sm">
                {buildSummary().summary.map((s) => (
                  <div
                    key={s.templateLabel}
                    className="border rounded-md p-3 bg-white space-y-3"
                  >
                    <div className="font-semibold text-black">
                      <span className="text-gray-600">Template:</span>{" "}
                      {s.templateLabel}
                    </div>

                    {s.added.length > 0 && (
                      <div className="flex items-start gap-2 text-green-700">
                        <PlusCircle size={20} />
                        <div>
                          <div className="font-medium">Added Projects</div>
                          <div className="text-gray-800 space-y-1">
                            {getProjectLabels(s.added).map((label) => (
                              <div key={label}>{label}</div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {s.removed.length > 0 && (
                      <div className="flex items-start gap-2 text-red-700">
                        <MinusCircle size={20} />
                        <div>
                          <div className="font-medium">Removed Projects</div>
                          <div className="text-gray-800 space-y-1">
                            {getProjectLabels(s.removed).map((label) => (
                              <div key={label}>{label}</div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          }
          onConfirm={confirmAndSave}
          onCancel={handleCancelConfirm}
        />
      )}
    </div>
  );
};

export default ViewAllTemplateProjectsComponent;