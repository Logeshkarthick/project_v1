// // features/templates/containers/ViewAllTemplateProjectsContainer.tsx
// "use client";

// import { useEffect, useState } from "react";
// import { templateService } from "@/services/templateService";
// import { showToast } from "@/utils-components/toast";
// import ViewAllTemplateProjectsComponent from "../components/ViewAllTemplateProjectsComponent";
// import { MultiSelectOption } from "@/components/forms/MultiSelectInput";

// const ViewAllTemplateProjectsContainer = () => {
//   const [templateOptions, setTemplateOptions] = useState<MultiSelectOption[]>([]);
//   const [projectOptions, setProjectOptions] = useState<MultiSelectOption[]>([]);

//   const [selectedTemplates, setSelectedTemplates] = useState<string[]>([]);
//   const [selectedProjects, setSelectedProjects] = useState<string[]>([]);

//   const [projectMapping, setProjectMapping] = useState<Record<string, string[]>>(
//     {}
//   );
//   const [initialProjectMapping, setInitialProjectMapping] = useState<
//     Record<string, string[]>
//   >({});
//   const [projectSearch, setProjectSearch] = useState<Record<string, string>>({});

//   const [pendingUpdates, setPendingUpdates] = useState<any[]>([]);
//   const [preConfirmOpen, setPreConfirmOpen] = useState(false);
//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     const loadProjects = async () => {
//       const projects = await templateService.getAllProjects();
//       setProjectOptions(
//         projects.map((p: any) => ({
//           id: p.id,
//           label: `${p.projectName} (${p.projectCode})`,
//         }))
//       );
//       setSelectedProjects(projects.map((p: any) => p.id));
//     };

//     const loadTemplates = async () => {
//       const res = await templateService.getAllTemplates();
//       const templates = await res.json();

//       setTemplateOptions(
//         templates.map((t: any) => ({
//           id: t.id,
//           label: t.templateName,
//         }))
//       );

//       const map: Record<string, string[]> = {};
//       templates.forEach((t: any) => {
//         map[t.id] = t.projectIds || [];
//       });

//       setProjectMapping(map);
//       setInitialProjectMapping(map);
//       setSelectedTemplates(templates.map((t: any) => t.id));
//     };

//     loadProjects();
//     loadTemplates();
//   }, []);

//   const toggleProject = (templateId: string, projectId: string) => {
//     setProjectMapping((prev) => {
//       const list = prev[templateId] || [];
//       return {
//         ...prev,
//         [templateId]: list.includes(projectId)
//           ? list.filter((id) => id !== projectId)
//           : [...list, projectId],
//       };
//     });
//   };

//   const buildDiffPayload = () => {
//     const updates: any[] = [];

//     Object.keys(projectMapping).forEach((templateId) => {
//       const initial = new Set(initialProjectMapping[templateId] || []);
//       const current = new Set(projectMapping[templateId] || []);

//       const added = [...current].filter((id) => !initial.has(id));
//       const removed = [...initial].filter((id) => !current.has(id));

//       if (added.length || removed.length) {
//         updates.push({
//           templateId,
//           addedProjectIds: added,
//           removedProjectIds: removed,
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
//       await templateService.updateProjectMappings({ updates: pendingUpdates });
//       showToast("success", "Mappings updated");
//       setInitialProjectMapping(projectMapping);
//     } finally {
//       setLoading(false);
//       setPreConfirmOpen(false);
//       setPendingUpdates([]);
//     }
//   };

//   const buildSummary = () => {
//     const summary = pendingUpdates.map((u) => ({
//       templateLabel:
//         templateOptions.find((t) => t.id === u.templateId)?.label ||
//         u.templateId,
//       added: u.addedProjectIds,
//       removed: u.removedProjectIds,
//     }));
//     return {
//       summary,
//       hasAdditions: summary.some((s) => s.added.length),
//       hasRemovals: summary.some((s) => s.removed.length),
//     };
//   };

//   const getFilteredProjects = (templateId: string) => {
//     const q = projectSearch[templateId]?.toLowerCase() || "";
//     return projectOptions.filter(
//       (p) =>
//         selectedProjects.includes(p.id) &&
//         p.label.toLowerCase().includes(q)
//     );
//   };

//   return (
//     <ViewAllTemplateProjectsComponent
//       templateOptions={templateOptions}
//       projectOptions={projectOptions}
//       selectedTemplates={selectedTemplates}
//       selectedProjects={selectedProjects}
//       projectMapping={projectMapping}
//       projectSearch={projectSearch}
//       loading={loading}
//       preConfirmOpen={preConfirmOpen}
//       setSelectedTemplates={setSelectedTemplates}
//       setSelectedProjects={setSelectedProjects}
//       setProjectSearch={setProjectSearch}
//       toggleProject={toggleProject}
//       handleSave={handleSave}
//       confirmAndSave={confirmAndSave}
//       closeConfirm={() => setPreConfirmOpen(false)}
//       getFilteredProjects={getFilteredProjects}
//       buildSummary={buildSummary}
//     />
//   );
// };

// export default ViewAllTemplateProjectsContainer;


// ViewAllTemplateProjectsContainer.tsx
"use client";

import React from "react";
import { useViewAllTemplateProjects } from "../../templates/hooks/Templates/useViewAllTemplateProjectshooks";
import { ViewAllTemplateProjectsComponent } from "../../templates/components/ViewAllTemplateProjectsComponent";

export default function ViewAllTemplateProjectsContainer() {
  const hookProps = useViewAllTemplateProjects();
  return <ViewAllTemplateProjectsComponent {...hookProps} />;
}