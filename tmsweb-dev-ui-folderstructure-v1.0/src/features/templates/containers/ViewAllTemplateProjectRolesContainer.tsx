// // features/templates/containers/ViewAllTemplateProjectRolesContainer.tsx
// "use client";

// import { useEffect, useState } from "react";
// import { templateService } from "@/features/templates/services/templateService";
// import { showToast } from "@/utils/Toast/toast";
// import ViewAllTemplateProjectRolesComponent from "../components/ViewAllTemplateProjectRolesComponent";
// import { MultiSelectOption } from "@/shared/MultiSelectInput";

// const ViewAllTemplateProjectRolesContainer = () => {
//   const [templateOptions, setTemplateOptions] = useState<MultiSelectOption[]>([]);
//   const [roleOptions, setRoleOptions] = useState<MultiSelectOption[]>([]);

//   const [selectedTemplates, setSelectedTemplates] = useState<string[]>([]);
//   const [selectedRoles, setSelectedRoles] = useState<string[]>([]);

//   const [templateRoleMapping, setTemplateRoleMapping] =
//     useState<Record<string, string[]>>({});
//   const [initialTemplateRoleMapping, setInitialTemplateRoleMapping] =
//     useState<Record<string, string[]>>({});

//   const [roleSearch, setRoleSearch] = useState<Record<string, string>>({});
//   const [pendingUpdates, setPendingUpdates] = useState<any[]>([]);
//   const [preConfirmOpen, setPreConfirmOpen] = useState(false);
//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     const loadRoles = async () => {
//       const roles = await templateService.getAllProjectRoles();
//       setRoleOptions(
//         roles.map((r: any) => ({ id: r.id, label: r.projectRoleName }))
//       );
//       setSelectedRoles(roles.map((r: any) => r.id));
//     };

//     const loadTemplates = async () => {
//       const res = await templateService.getAllTemplates();
//       const templates = await res.json();

//       setTemplateOptions(
//         templates.map((t: any) => ({
//           id: t.id,
//           label: t.templateName ?? "",
//         }))
//       );

//       const map: Record<string, string[]> = {};
//       templates.forEach((t: any) => {
//         map[t.id] =
//           t.projectRoleIds ?? t.projectRoles?.map((r: any) => r.id) ?? [];
//       });

//       setTemplateRoleMapping(map);
//       setInitialTemplateRoleMapping(map);
//       setSelectedTemplates(templates.map((t: any) => t.id));
//     };

//     loadRoles();
//     loadTemplates();
//   }, []);

//   const toggleRole = (templateId: string, roleId: string) => {
//     setTemplateRoleMapping((prev) => {
//       const list = prev[templateId] || [];
//       return {
//         ...prev,
//         [templateId]: list.includes(roleId)
//           ? list.filter((id) => id !== roleId)
//           : [...list, roleId],
//       };
//     });
//   };

//   const buildDiffPayload = () => {
//     const updates: any[] = [];

//     Object.keys(templateRoleMapping).forEach((templateId) => {
//       const initial = new Set(initialTemplateRoleMapping[templateId] || []);
//       const current = new Set(templateRoleMapping[templateId] || []);

//       const added = [...current].filter((id) => !initial.has(id));
//       const removed = [...initial].filter((id) => !current.has(id));

//       if (added.length || removed.length) {
//         updates.push({
//           templateId,
//           addedProjectRoleIds: added,
//           removedProjectRoleIds: removed,
//         });
//       }
//     });

//     return updates;
//   };

//   const handleSave = () => {
//     const updates = buildDiffPayload();
//     if (!updates.length) {
//       showToast("info", "No changes detected");
//       return;
//     }
//     setPendingUpdates(updates);
//     setPreConfirmOpen(true);
//   };

//   const confirmAndSave = async () => {
//     try {
//       setLoading(true);
//       await templateService.updateProjectRoleMappings({
//         updates: pendingUpdates,
//       });
//       showToast("success", "Mappings updated");
//       setInitialTemplateRoleMapping(templateRoleMapping);
//     } finally {
//       setLoading(false);
//       setPendingUpdates([]);
//       setPreConfirmOpen(false);
//     }
//   };

//   const buildSummary = () => {
//     const summary = pendingUpdates.map((u) => ({
//       templateLabel:
//         templateOptions.find((t) => t.id === u.templateId)?.label ??
//         u.templateId,
//       added: u.addedProjectRoleIds,
//       removed: u.removedProjectRoleIds,
//     }));

//     return {
//       summary,
//       hasAdditions: summary.some((s) => s.added.length),
//       hasRemovals: summary.some((s) => s.removed.length),
//     };
//   };

//   const getFilteredRoles = (templateId: string) => {
//     const q = roleSearch[templateId]?.toLowerCase() || "";
//     return roleOptions.filter(
//       (r) =>
//         selectedRoles.includes(r.id) &&
//         r.label.toLowerCase().includes(q)
//     );
//   };

//   const getRoleLabels = (ids: string[]) =>
//     ids.map((id) => roleOptions.find((r) => r.id === id)?.label || id);

//   return (
//     <ViewAllTemplateProjectRolesComponent
//       templateOptions={templateOptions}
//       roleOptions={roleOptions}
//       selectedTemplates={selectedTemplates}
//       selectedRoles={selectedRoles}
//       templateRoleMapping={templateRoleMapping}
//       roleSearch={roleSearch}
//       loading={loading}
//       preConfirmOpen={preConfirmOpen}
//       setSelectedTemplates={setSelectedTemplates}
//       setSelectedRoles={setSelectedRoles}
//       setRoleSearch={setRoleSearch}
//       toggleRole={toggleRole}
//       handleSave={handleSave}
//       confirmAndSave={confirmAndSave}
//       closeConfirm={() => setPreConfirmOpen(false)}
//       getFilteredRoles={getFilteredRoles}
//       buildSummary={buildSummary}
//       getRoleLabels={getRoleLabels}
//     />
//   );
// };

// export default ViewAllTemplateProjectRolesContainer;


"use client";

import React from "react";
import { useViewAllTemplateProjectRoles } from "../../templates/hooks/Templates/useViewAllTemplateProjectRolehooks";
import { ViewAllTemplateProjectRolesComponent } from "../../templates/components/ViewAllTemplateProjectRolesComponent";

export default function ViewAllTemplateProjectRolesContainer() {
  const hookValues = useViewAllTemplateProjectRoles();

  return <ViewAllTemplateProjectRolesComponent {...hookValues} />;
}