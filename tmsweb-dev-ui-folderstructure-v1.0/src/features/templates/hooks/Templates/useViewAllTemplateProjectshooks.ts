// useViewAllTemplateProjectsHooks.ts
"use client";

import { useEffect, useState } from "react";
import { MultiSelectOption } from "@/shared/components/Inputs/MultiSelectInput";
import { showToast } from "@/shared/Toast/toast";
import { templateService } from "@/features/templates/services/templateService";
import {
  Project,
  PendingUpdate,
  SummaryItem,
  BuildSummaryResult,
} from "../../types/viewAllTemplateProjects.types";

export function useViewAllTemplateProjects() {
  const [templateOptions, setTemplateOptions] = useState<MultiSelectOption[]>([]);

  const [projects, setProjects] = useState<Project[]>([]);
  const [projectOptions, setProjectOptions] = useState<MultiSelectOption[]>([]);
  const [selectedProjects, setSelectedProjects] = useState<string[]>([]);

  const [selectedTemplates, setSelectedTemplates] = useState<string[]>([]);

  const [projectMapping, setProjectMapping] = useState<Record<string, string[]>>({});
  const [initialProjectMapping, setInitialProjectMapping] = useState<Record<string, string[]>>({});

  const [pendingUpdates, setPendingUpdates] = useState<PendingUpdate[]>([]);
  const [preConfirmOpen, setPreConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [projectSearch, setProjectSearch] = useState<Record<string, string>>({});

  // ── Data Loading ─────────────────────────────────────────────────────────────

  useEffect(() => {
    const loadProjects = async () => {
      try {
        const projectsData = await templateService.getAllProjects();
        setProjects(projectsData);
        const opts = projectsData.map((p: Project) => ({
          id: p.id,
          label: `${p.projectName} (${p.projectCode})`,
        }));
        setProjectOptions(opts);
        setSelectedProjects(projectsData.map((p: Project) => p.id));
      } catch (error) {
        console.error("Failed to load projects:", error);
        showToast("error", "Failed to load projects");
      }
    };
    loadProjects();
  }, []);

  useEffect(() => {
    const loadTemplates = async () => {
      try {
        const response = await templateService.getAllTemplates();
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }
        const templates: any[] = await response.json();
        console.log("API templates:", templates);

        setTemplateOptions(
          templates.map((t: any) => ({
            id: t.id,
            label: t.templateName,
          }))
        );

        const initialMap: Record<string, string[]> = {};
        templates.forEach((t: any) => {
          initialMap[t.id] =
            t.projectIds ?? t.projects?.map((p: any) => p.id) ?? [];
        });

        setProjectMapping(initialMap);
        setInitialProjectMapping(initialMap);
        setSelectedTemplates(templates.map((t: any) => t.id));
      } catch (err) {
        console.error("Failed to load templates list:", err);
      }
    };
    loadTemplates();
  }, []);

  // ── Handlers ─────────────────────────────────────────────────────────────────

  const toggleProject = (templateId: string, projectId: string) => {
    setProjectMapping((prev) => {
      const existing = prev[templateId] || [];
      return {
        ...prev,
        [templateId]: existing.includes(projectId)
          ? existing.filter((id) => id !== projectId)
          : [...existing, projectId],
      };
    });
  };

  const buildDiffPayload = (): PendingUpdate[] => {
    const updates: PendingUpdate[] = [];
    Object.keys(projectMapping).forEach((templateId) => {
      const initial = new Set(initialProjectMapping[templateId] || []);
      const current = new Set(projectMapping[templateId] || []);
      const addedProjectIds = [...current].filter((id) => !initial.has(id));
      const removedProjectIds = [...initial].filter((id) => !current.has(id));
      if (addedProjectIds.length || removedProjectIds.length) {
        updates.push({ templateId, addedProjectIds, removedProjectIds });
      }
    });
    return updates;
  };

  const handleSave = () => {
    const updates = buildDiffPayload();
    if (!updates.length) {
      showToast("info", "No changes detected");
      return;
    }
    setPendingUpdates(updates);
    setPreConfirmOpen(true);
  };

  const confirmAndSave = async () => {
    try {
      setLoading(true);
      console.log("Sending payload:", { updates: pendingUpdates });
      await templateService.updateProjectMappings({ updates: pendingUpdates });
      showToast("success", "Template–Project mappings updated");
      setInitialProjectMapping(projectMapping);
      setPendingUpdates([]);
      setPreConfirmOpen(false);
    } catch (err) {
      console.error("Update failed:", err);
      showToast("error", "Update failed");
    } finally {
      setLoading(false);
    }
  };

  const buildSummary = (): BuildSummaryResult => {
    const summary: SummaryItem[] = pendingUpdates.map((update) => {
      const templateLabel =
        templateOptions.find((t) => t.id === update.templateId)?.label ||
        update.templateId;
      return {
        templateLabel,
        added: update.addedProjectIds || [],
        removed: update.removedProjectIds || [],
      };
    });
    const hasAdditions = summary.some((s) => s.added.length > 0);
    const hasRemovals = summary.some((s) => s.removed.length > 0);
    return { summary, hasAdditions, hasRemovals };
  };

  const getProjectLabels = (ids: string[]): string[] => {
    return ids.map((id) => projectOptions.find((p) => p.id === id)?.label || id);
  };

  const getFilteredProjects = (templateId: string): MultiSelectOption[] => {
    const searchText = projectSearch[templateId]?.toLowerCase() || "";
    return projectOptions.filter(
      (p) =>
        selectedProjects.includes(p.id) &&
        p.label.toLowerCase().includes(searchText)
    );
  };

  const handleCancelConfirm = () => {
    setPreConfirmOpen(false);
    setPendingUpdates([]);
  };

  return {
    // State
    templateOptions,
    projects,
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
    // Handlers
    toggleProject,
    handleSave,
    confirmAndSave,
    buildSummary,
    getProjectLabels,
    getFilteredProjects,
    handleCancelConfirm,
  };
}