import { useEffect, useState } from "react";
import { MultiSelectOption } from "@/shared/components/Inputs/MultiSelectInput";
import { showToast } from "@/shared/Toast/toast";
import { templateService } from "@/features/templates/services/templateService";
import {
  PendingUpdate,
  BuildSummaryResult,
  SummaryItem,
} from "../../types/viewAllTemplateProjectRoles.types";

export function useViewAllTemplateProjectRoles() {
  const [projectRoles, setProjectRoles] = useState<{ id: string; projectRoleName: string }[]>([]);
  const [roleOptions, setRoleOptions] = useState<MultiSelectOption[]>([]);
  const [templateOptions, setTemplateOptions] = useState<MultiSelectOption[]>([]);

  const [selectedTemplates, setSelectedTemplates] = useState<string[]>([]);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);

  const [templateRoleMapping, setTemplateRoleMapping] = useState<Record<string, string[]>>({});
  const [initialTemplateRoleMapping, setInitialTemplateRoleMapping] = useState<Record<string, string[]>>({});

  const [pendingUpdates, setPendingUpdates] = useState<PendingUpdate[]>([]);
  const [preConfirmOpen, setPreConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [roleSearch, setRoleSearch] = useState<Record<string, string>>({});

  // Load project roles
  useEffect(() => {
    const loadProjectRoles = async () => {
      try {
        const roles = await templateService.getAllProjectRoles();
        setProjectRoles(roles);
        const opts = roles.map((r: any) => ({
          id: r.id,
          label: r.projectRoleName ?? "",
        }));
        setRoleOptions(opts);
        setSelectedRoles(roles.map((r: any) => r.id));
      } catch (error) {
        console.error("Failed to load project roles:", error);
        showToast("error", "Failed to load project roles");
      }
    };
    loadProjectRoles();
  }, []);

  // Load templates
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
            label: t.templateName ?? "",
          }))
        );

        const initialMap: Record<string, string[]> = {};
        templates.forEach((t: any) => {
          initialMap[t.id] =
            t.projectRoleIds ??
            t.projectRoles?.map((r: any) => r.id) ??
            [];
        });

        setTemplateRoleMapping(initialMap);
        setInitialTemplateRoleMapping(initialMap);
        setSelectedTemplates(templates.map((t: any) => t.id));
      } catch (err) {
        console.error("Failed to load templates:", err);
        showToast("error", "Failed to load templates");
      }
    };
    loadTemplates();
  }, []);

  const toggleRole = (templateId: string, roleId: string) => {
    setTemplateRoleMapping((prev) => {
      const existing = prev[templateId] || [];
      return {
        ...prev,
        [templateId]: existing.includes(roleId)
          ? existing.filter((id) => id !== roleId)
          : [...existing, roleId],
      };
    });
  };

  const buildDiffPayload = (): PendingUpdate[] => {
    const updates: PendingUpdate[] = [];

    Object.keys(templateRoleMapping).forEach((templateId) => {
      const initial = new Set(initialTemplateRoleMapping[templateId] || []);
      const current = new Set(templateRoleMapping[templateId] || []);

      const addedProjectRoleIds = [...current].filter((id) => !initial.has(id));
      const removedProjectRoleIds = [...initial].filter((id) => !current.has(id));

      if (addedProjectRoleIds.length || removedProjectRoleIds.length) {
        updates.push({ templateId, addedProjectRoleIds, removedProjectRoleIds });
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
      await templateService.updateProjectRoleMappings({ updates: pendingUpdates });
      showToast("success", "Template–ProjectRole mappings updated");
      setInitialTemplateRoleMapping(templateRoleMapping);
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
        templateOptions.find((t) => t.id === update.templateId)?.label || update.templateId;
      return {
        templateLabel,
        added: update.addedProjectRoleIds || [],
        removed: update.removedProjectRoleIds || [],
      };
    });

    const hasAdditions = summary.some((s) => s.added.length > 0);
    const hasRemovals = summary.some((s) => s.removed.length > 0);

    return { summary, hasAdditions, hasRemovals };
  };

  const getRoleLabels = (ids: string[]): string[] => {
    return ids.map((id) => roleOptions.find((r) => r.id === id)?.label || id);
  };

  const getFilteredRoles = (templateId: string): MultiSelectOption[] => {
    const searchText = roleSearch[templateId]?.toLowerCase() || "";
    return roleOptions.filter(
      (r) =>
        selectedRoles.includes(r.id) &&
        r.label.toLowerCase().includes(searchText)
    );
  };

  const handleCancelConfirm = () => {
    setPreConfirmOpen(false);
    setPendingUpdates([]);
  };

  const handleSelectAllRolesForTemplate = (templateId: string, checked: boolean) => {
    setTemplateRoleMapping((prev) => ({
      ...prev,
      [templateId]: checked ? [...selectedRoles] : [],
    }));
  };

  return {
    projectRoles,
    roleOptions,
    templateOptions,
    selectedTemplates,
    setSelectedTemplates,
    selectedRoles,
    setSelectedRoles,
    templateRoleMapping,
    setTemplateRoleMapping,
    pendingUpdates,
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
  };
}