

"use client";

import { useState, useEffect } from "react";

import { showToast } from "@/shared/Toast/toast";

import {

    getAllTemplates,

    getTemplatesByProjectRoleId,

    updateProjectRoleTemplateHierarchy,

    saveTemplateHierarchy,

    patchHierarchyToProjectRole,

    getProjectDetailsByRoleId,

    getAllProjectRoles,

} from "@/features/project-role-template-mapping/services/ProjectRoleTemplateServices";

import { HierarchyItem, Template, ProjectRole } from "../types/BulkAddTypes";

export function useBulkAddModal(open: boolean, onSave: () => void, onClose: () => void) {

    const [selectedRoles, setSelectedRoles] = useState<string[]>([]);

    const [selectedTemplates, setSelectedTemplates] = useState<string[]>([]);

    const [availableTemplates, setAvailableTemplates] = useState<Template[]>([]);

    const [projectRoles, setProjectRoles] = useState<ProjectRole[]>([]);

    const [rolesWithoutHierarchy, setRolesWithoutHierarchy] = useState<string[]>([]);

    const [roleDetailsCache, setRoleDetailsCache] = useState<

        Record<string, { hierarchyId: string; hierarchy: HierarchyItem[] }>
    >({});

    const [conflictTemplate, setConflictTemplate] = useState<string | null>(null);

    const [conflictRoles, setConflictRoles] = useState<string[]>([]);

    const [showConflictModal, setShowConflictModal] = useState(false);

    const [isLoading, setIsLoading] = useState(false);

    /* ================= LOAD TEMPLATES + ROLE IDS ================= */

    useEffect(() => {

        if (!open) return;

        const fetchTemplates = async () => {

            setIsLoading(true);

            try {

                // Fetch templates

                const templates = await getAllTemplates();

                const templateData = templates

                    .filter((t: any) => t.templateName && t.id)

                    .map((t: any) => ({ id: t.id, name: t.templateName }));

                setAvailableTemplates(templateData);

                // ✅ Fetch all role IDs

                const allRoleIds = await getAllProjectRoles();

                console.log("All role IDs:", allRoleIds);

                // ✅ Fetch details for each role ID

                const projectRolesData = await Promise.allSettled(

                    allRoleIds.map(async (roleId: string) => {

                        try {

                            const details = await getProjectDetailsByRoleId(roleId);

                            console.log(`Details for ${roleId}:`, details);

                            return {

                                id: roleId,

                                projectName:

                                    details?.projectRoleName ||

                                    details?.projectName ||

                                    details?.name ||

                                    `Role ID: ${roleId}`,

                            };

                        } catch {

                            return { id: roleId, projectName: `Role ID: ${roleId}` };

                        }

                    })

                );

                const validProjectRoles = projectRolesData

                    .filter(

                        (r): r is PromiseFulfilledResult<ProjectRole> => r.status === "fulfilled"

                    )

                    .map((r) => r.value);

                console.log("✅ Final project roles:", validProjectRoles);

                setProjectRoles(validProjectRoles);

            } catch (error) {

                console.error("❌ Failed to fetch:", error);

                showToast("error", "Failed to load data");

            } finally {

                setIsLoading(false);

            }

        };

        fetchTemplates();

    }, [open]);

    /* ================= FETCH ROLE DETAILS ================= */

    const fetchRolesDetails = async (roleIds: string[]) => {

        const cache: Record<string, { hierarchyId: string; hierarchy: HierarchyItem[] }> = {};

        const noHierarchy: string[] = [];

        await Promise.all(

            roleIds.map(async (roleId) => {

                try {

                    const res = await getTemplatesByProjectRoleId(roleId);

                    const data = Array.isArray(res) ? res[0] : res;

                    if (!data?.hierarchyId) {

                        noHierarchy.push(roleId);

                        return;

                    }

                    cache[roleId] = {

                        hierarchyId: data.hierarchyId,

                        hierarchy: data.hierarchy || [],

                    };

                } catch (error) {

                    console.error(`Failed to fetch details for role ${roleId}:`, error);

                    noHierarchy.push(roleId);

                }

            })

        );

        setRoleDetailsCache((prev) => ({ ...prev, ...cache }));

        setRolesWithoutHierarchy(noHierarchy);

    };

    /* ================= TEMPLATE CHANGE ================= */

    const handleTemplateChange = (e: any) => {

        setSelectedTemplates(e.target.value as string[]);

    };

    /* ================= CREATE HIERARCHY ================= */

    const createHierarchyForRole = async (roleId: string, templateIds: string[]) => {

        const hierarchy = templateIds.map((templateId) => {

            const found = availableTemplates.find((t) => t.id === templateId);

            return {

                id: templateId,

                templateId: templateId,

                name: found?.name ?? templateId,

                triggerChildIssue: false,

                children: [],

            };

        });

        const res = await saveTemplateHierarchy({ hierarchy });

        const hierarchyId = res.id || res.hierarchyId || res._id;

        if (!hierarchyId) throw new Error("Hierarchy ID missing");

        await patchHierarchyToProjectRole(roleId, hierarchyId);

        return { hierarchyId, hierarchy };

    };

    /* ================= SKIP ================= */

    const handleSkip = async () => {

        setShowConflictModal(false);

        try {

            showToast("info", "Saving...");

            for (const roleId of selectedRoles) {

                if (rolesWithoutHierarchy.includes(roleId)) {

                    await createHierarchyForRole(roleId, selectedTemplates);

                } else {

                    const hierarchyId = roleDetailsCache[roleId]?.hierarchyId;

                    const hierarchy = roleDetailsCache[roleId]?.hierarchy || [];

                    if (!hierarchyId) continue;

                    const templatesToAdd = selectedTemplates.filter(

                        (templateId) =>

                            !hierarchy.some((h) => h.id === templateId || h.templateId === templateId)

                    );

                    if (templatesToAdd.length === 0) continue;

                    await updateProjectRoleTemplateHierarchy(hierarchyId, {

                        hierarchy: [

                            ...hierarchy,

                            ...templatesToAdd.map((templateId) => {

                                const found = availableTemplates.find((t) => t.id === templateId);

                                return {

                                    id: templateId,

                                    templateId: templateId,

                                    name: found?.name ?? templateId,

                                    triggerChildIssue: false,

                                    children: [],

                                };

                            }),

                        ],

                    });

                }

            }

            showToast("success", "Templates added successfully!");

            setTimeout(() => {

                onSave();

                resetForm();

                onClose();

            }, 1000);

        } catch (error) {

            console.error("Failed to save templates:", error);

            showToast("error", "Failed to save templates");

        }

    };

    /* ================= REMOVE ================= */

    const handleRemove = () => {

        if (!conflictTemplate) return;

        setSelectedTemplates((prev) => prev.filter((t) => t !== conflictTemplate));

        setConflictTemplate(null);

        setConflictRoles([]);

        setShowConflictModal(false);

    };

    /* ================= SAVE ================= */

    const handleSave = () => {

        const duplicates: Record<string, string[]> = {};

        selectedRoles

            .filter((r) => !rolesWithoutHierarchy.includes(r))

            .forEach((roleId) => {

                const hierarchy = roleDetailsCache[roleId]?.hierarchy || [];

                const dups = selectedTemplates.filter((templateId) =>

                    hierarchy.some((h) => h.id === templateId || h.id === templateId)

                );

                if (dups.length) duplicates[roleId] = dups;

            });

        if (Object.keys(duplicates).length) {

            setConflictRoles(Object.keys(duplicates));

            setConflictTemplate(Object.values(duplicates)[0][0]);

            setShowConflictModal(true);

            return;

        }

        handleSkip();

    };

    /* ================= RESET ================= */

    const resetForm = () => {

        setSelectedRoles([]);

        setSelectedTemplates([]);

        setRolesWithoutHierarchy([]);

        setRoleDetailsCache({});

        setConflictTemplate(null);

        setConflictRoles([]);

        setShowConflictModal(false);

    };

    /* ================= GET PROJECT NAME HELPER ================= */

    const getProjectName = (roleId: string) => {

        const projectRole = projectRoles.find((pr) => pr.id === roleId);

        return projectRole?.projectName || `Role ID: ${roleId}`;

    };

    return {

        // state

        selectedRoles,

        setSelectedRoles,

        selectedTemplates,

        availableTemplates,

        projectRoles,

        rolesWithoutHierarchy,

        conflictTemplate,

        conflictRoles,

        showConflictModal,

        isLoading,

        // actions

        fetchRolesDetails,

        handleTemplateChange,

        handleSkip,

        handleRemove,

        handleSave,

        resetForm,

        getProjectName,

    };

}
