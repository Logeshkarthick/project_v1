// // features/templates/components/ViewAllTemplateProjectRolesComponent.tsx
// "use client";

// import MultiSelectInput from "@/shared/MultiSelectInput";
// import SaveButton from "@/shared/SaveButton";
// import ConfirmDialog from "@/shared/ConfirmDialog";
// import { MinusCircle, PlusCircle } from "lucide-react";
// import { ViewAllTemplateProjectRolesProps } from "../types/viewAllTemplateProjectRoles.types";

// const ViewAllTemplateProjectRolesComponent = ({
//   templateOptions,
//   roleOptions,
//   selectedTemplates,
//   selectedRoles,
//   templateRoleMapping,
//   roleSearch,
//   loading,
//   preConfirmOpen,

//   setSelectedTemplates,
//   setSelectedRoles,
//   setRoleSearch,

//   toggleRole,
//   handleSave,
//   confirmAndSave,
//   closeConfirm,

//   getFilteredRoles,
//   buildSummary,
//   getRoleLabels,
// }: ViewAllTemplateProjectRolesProps) => {
//   return (
//     <div className="max-w-8xl mx-auto">
//       {/* HEADER */}
//       <div className="flex items-center justify-between border-b pb-4 mb-6">
//         <h1 className="text-2xl font-bold text-black font-serif">
//           Templates - Project Roles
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
//           label="Project Roles"
//           options={roleOptions}
//           selectedIds={selectedRoles}
//           onChange={setSelectedRoles}
//           placeholder="All Roles"
//         />
//       </div>

//       {/* COUNTS */}
//       <div className="text-sm text-gray-600 italic mb-3">
//         Selected Templates: {selectedTemplates.length} | Selected Project Roles:{" "}
//         {selectedRoles.length}
//       </div>

//       {/* LIST */}
//       <div className="bg-gray-200 p-4 rounded-lg">
//         <div className="space-y-6 max-h-[440px] overflow-y-auto">
//           {templateOptions
//             .filter((t) => selectedTemplates.includes(t.id))
//             .map((template) => (
//               <div
//                 key={template.id}
//                 className="border rounded-lg p-4 bg-white shadow-sm"
//               >
//                 {/* HEADER */}
//                 <div className="flex items-center justify-between mb-3">
//                   <div className="flex items-center gap-2">
//                     <input
//                       type="checkbox"
//                       checked={selectedRoles.every((rid) =>
//                         templateRoleMapping[template.id]?.includes(rid)
//                       )}
//                       onChange={(e) =>
//                         setSelectedRoles((prev) =>
//                           e.target.checked ? [...prev] : []
//                         )
//                       }
//                     />
//                     <h2 className="text-md font-semibold">
//                       {template.label}
//                     </h2>
//                   </div>

//                   <input
//                     type="text"
//                     placeholder="Search roles..."
//                     value={roleSearch[template.id] || ""}
//                     onChange={(e) =>
//                       setRoleSearch((prev) => ({
//                         ...prev,
//                         [template.id]: e.target.value,
//                       }))
//                     }
//                     className="w-64 border rounded-md px-3 py-1 text-sm"
//                   />
//                 </div>

//                 {/* ROLE CHECKBOXES */}
//                 <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
//                   {getFilteredRoles(template.id).map((role) => (
//                     <label
//                       key={role.id}
//                       className="flex items-center gap-2 text-sm cursor-pointer"
//                     >
//                       <input
//                         type="checkbox"
//                         checked={
//                           templateRoleMapping[template.id]?.includes(role.id) ??
//                           false
//                         }
//                         onChange={() =>
//                           toggleRole(template.id, role.id)
//                         }
//                       />
//                       {role.label}
//                     </label>
//                   ))}
//                 </div>
//               </div>
//             ))}
//         </div>
//       </div>

//       {/* CONFIRM DIALOG */}
//       {preConfirmOpen && (
//         <ConfirmDialog
//           open
//           title="Confirm Template–Project Role Mapping"
//           confirmLabel="Yes, Save Changes"
//           onConfirm={confirmAndSave}
//           onCancel={closeConfirm}
//           message={
//             <div className="space-y-4">
//               {buildSummary().summary.map((s) => (
//                 <div key={s.templateLabel}>
//                   <div className="font-semibold">
//                     {s.templateLabel}
//                   </div>

//                   {s.added.length > 0 && (
//                     <div className="flex items-start gap-2 text-green-700">
//                       <PlusCircle size={18} />
//                       {getRoleLabels(s.added).join(", ")}
//                     </div>
//                   )}

//                   {s.removed.length > 0 && (
//                     <div className="flex items-start gap-2 text-red-700">
//                       <MinusCircle size={18} />
//                       {getRoleLabels(s.removed).join(", ")}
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

// export default ViewAllTemplateProjectRolesComponent;



"use client";

import React from "react";
import MultiSelectInput, { MultiSelectOption } from "@/shared/components/Inputs/MultiSelectInput";
import { showToast } from "@/shared/Toast/toast";
import SaveButton from "@/shared/components/Buttons/SaveButton";
import ConfirmDialog from "@/shared/components/Dialogs/ConfirmDialog";
import { MinusCircle, PlusCircle } from "lucide-react";
import { BuildSummaryResult } from "../../templates/types/viewAllTemplateProjectRoles.types";

interface ViewAllTemplateProjectRolesComponentProps {
  roleOptions: MultiSelectOption[];
  templateOptions: MultiSelectOption[];
  selectedTemplates: string[];
  setSelectedTemplates: (ids: string[]) => void;
  selectedRoles: string[];
  setSelectedRoles: (ids: string[]) => void;
  templateRoleMapping: Record<string, string[]>;
  preConfirmOpen: boolean;
  loading: boolean;
  roleSearch: Record<string, string>;
  setRoleSearch: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  toggleRole: (templateId: string, roleId: string) => void;
  handleSave: () => void;
  confirmAndSave: () => void;
  buildSummary: () => BuildSummaryResult;
  getRoleLabels: (ids: string[]) => string[];
  getFilteredRoles: (templateId: string) => MultiSelectOption[];
  handleCancelConfirm: () => void;
  handleSelectAllRolesForTemplate: (templateId: string, checked: boolean) => void;
}

export function ViewAllTemplateProjectRolesComponent({
  roleOptions,
  templateOptions,
  selectedTemplates,
  setSelectedTemplates,
  selectedRoles,
  setSelectedRoles,
  templateRoleMapping,
  preConfirmOpen,
  loading,
  roleSearch,
  setRoleSearch,
  toggleRole,
  handleSave,
  confirmAndSave,
  buildSummary,
  getRoleLabels,
  getFilteredRoles,
  handleCancelConfirm,
  handleSelectAllRolesForTemplate,
}: ViewAllTemplateProjectRolesComponentProps) {
  return (
    <div className="max-w-8xl mx-auto">
      {/* HEADER */}
      <div className="flex items-center justify-between border-b pb-4 mb-6">
        <h1 className="text-2xl font-bold text-black">
          Templates - Project Roles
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
          label="Project Roles"
          options={roleOptions}
          selectedIds={selectedRoles}
          onChange={setSelectedRoles}
          placeholder="All Roles"
        />
      </div>

      {/* COUNTS */}
      <div className="text-sm text-gray-600 italic mb-3">
        Selected Templates: {selectedTemplates.length} | Selected Project Roles:{" "}
        {selectedRoles.length}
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
                {/* TEMPLATE HEADER + SEARCH ROLES */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedRoles.every((rid) =>
                        templateRoleMapping[template.id]?.includes(rid)
                      )}
                      onChange={(e) =>
                        handleSelectAllRolesForTemplate(template.id, e.target.checked)
                      }
                    />
                    <h2 className="text-md font-semibold text-black">
                      {template.label}
                    </h2>
                  </div>

                  <input
                    type="text"
                    placeholder="Search roles..."
                    value={roleSearch[template.id] || ""}
                    onChange={(e) =>
                      setRoleSearch((prev) => ({
                        ...prev,
                        [template.id]: e.target.value,
                      }))
                    }
                    className="w-64 border rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-gray-400 text-black"
                  />
                </div>

                {/* ROLE CHECKBOXES */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {getFilteredRoles(template.id).map((role) => (
                    <label
                      key={role.id}
                      className="flex items-center gap-2 text-sm text-black cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={
                          templateRoleMapping[template.id]?.includes(role.id) ?? false
                        }
                        onChange={() => toggleRole(template.id, role.id)}
                      />
                      {role.label}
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
              ? "Confirm Project Role Removal"
              : "Confirm Template–ProjectRole Mapping"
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
                  ? "You are about to remove project role mappings. This may affect existing data."
                  : "You are about to update template–project role mappings with the following changes:"}
              </p>

              <div className="max-h-60 overflow-y-auto space-y-4 text-sm">
                {buildSummary().summary.map((s) => (
                  <div
                    key={s.templateLabel}
                    className="border rounded-md p-3 bg-white space-y-3"
                  >
                    <div className="font-semibold text-black">
                      <span className="text-gray-600">Template:</span> {s.templateLabel}
                    </div>

                    {s.added.length > 0 && (
                      <div className="flex items-start gap-2 text-green-700">
                        <PlusCircle size={20} />
                        <div>
                          <div className="font-medium">Added Project Roles</div>
                          <div className="text-gray-800 space-y-1">
                            {getRoleLabels(s.added).map((label) => (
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
                          <div className="font-medium">Removed Project Roles</div>
                          <div className="text-gray-800 space-y-1">
                            {getRoleLabels(s.removed).map((label) => (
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
}