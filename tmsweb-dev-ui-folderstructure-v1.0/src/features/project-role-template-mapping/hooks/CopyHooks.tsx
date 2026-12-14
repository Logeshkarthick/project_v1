

"use client";

import { useEffect, useState } from "react";

import { useRouter } from "next/navigation";

import { showToast } from "@/shared/Toast/toast";

import { ProjectRoleRow } from "../utils/ProjectRoleColumn";

import {

    getAllProjectRolesCopy,

    getTemplatesByProjectRoleId,

    getAllTemplates,

} from "@/features/project-role-template-mapping/services/ProjectRoleTemplateServices";

import { ProjectRoleOption } from "../types/CopyTypes";

export function useCopyTemplateProjectRole(

    open: boolean,

    sourceRow: ProjectRoleRow | null,

    existingRows: ProjectRoleRow[],

    onClose: () => void

) {

    const router = useRouter();

    const [roles, setRoles] = useState<ProjectRoleOption[]>([]);

    const [selectedRole, setSelectedRole] = useState<ProjectRoleOption | null>(null);

    const [loading, setLoading] = useState(false);

    const [loadingRoles, setLoadingRoles] = useState(false);

    /* ================= FETCH ROLES ================= */

    useEffect(() => {

        console.log("🟢 Copy modal open:", open);

        if (!open) return;

        setSelectedRole(null);

        setLoadingRoles(true);

        console.log("📡 Fetching project roles...");

        getAllProjectRolesCopy()

            .then((data) => {

                console.log("✅ Roles API response:", data);

                // ✅ FILTER OUT SOURCE ROLE

                const existingRoleIds = existingRows.map(

                    (row) => row.projectRoleId ?? row.id

                );

                const filteredRoles = Array.isArray(data)

                    ? data.filter((role) => {

                        const roleId = role.id ?? role._id;

                        // ❌ remove source role

                        if (roleId === (sourceRow?.projectRoleId ?? sourceRow?.id)) {

                            return false;

                        }

                        // ❌ remove roles already in DataGrid

                        if (existingRoleIds.includes(roleId)) {

                            return false;

                        }

                        return true;

                    })

                    : [];

                setRoles(filteredRoles);

            })

            .catch((err) => {

                console.error("❌ Failed to load project roles", err);

                showToast("error", "Failed to load project roles");

                setRoles([]);

            })

            .finally(() => setLoadingRoles(false));

    }, [open, sourceRow , existingRows]);

    /* ================= COPY HANDLER ================= */

    const handleCopy = async () => {

        if (!sourceRow || !selectedRole) {

            showToast("error", "Invalid selection");

            return;

        }

        const projectRoleId = selectedRole.id ?? selectedRole._id;

        if (!projectRoleId) {

            showToast("error", "Invalid project role");

            return;

        }

        const sourceRoleId = sourceRow.projectRoleId ?? sourceRow.id;

        if (projectRoleId === sourceRoleId) {

            showToast("error", "Cannot copy to the same project role");

            return;

        }

        // Fetch source hierarchy

        let hierarchyId: string | null = null;

        let sourceHierarchy: any[] = [];

        setLoading(true);

        try {

            const [templateData, allTemplatesRes] = await Promise.all([

                getTemplatesByProjectRoleId(sourceRoleId),

                getAllTemplates(),

            ]);

            console.log("Template API response 👉", templateData);

            // Build a lookup map: templateId → templateName

            const allTemplates: Record<string, string> = {};

            const rawTemplates = Array.isArray(allTemplatesRes?.data)

                ? allTemplatesRes.data

                : Array.isArray(allTemplatesRes)

                    ? allTemplatesRes

                    : [];

            rawTemplates.forEach((t: any) => {

                const id = String(t.id ?? t._id ?? t.templateId ?? "");

                const name = t.templateName ?? t.name ?? "";

                if (id) allTemplates[id] = name;

            });

            if (Array.isArray(templateData) && templateData.length > 0) {

                const firstTemplate = templateData[0];

                hierarchyId = firstTemplate.hierarchyId ?? null;

                // ✅ Add this check here

                if (!hierarchyId) {

                    showToast("error", "Cannot copy this role: hierarchy is not available");

                    return;

                }

                // ✅ Case 1: hierarchy exists

                if (firstTemplate.hierarchy) {

                    sourceHierarchy = firstTemplate.hierarchy;

                }

                // ✅ Case 2: no hierarchy → build from templateIds using allTemplates lookup

                else {

                    sourceHierarchy = templateData.map((t: any) => {

                        const templateId = String(t.templateId ?? t.id ?? t._id ?? "");

                        const resolvedName = allTemplates[templateId] ?? "";

                        console.log("📋 Resolved:", templateId, "→", resolvedName);

                        return {

                            templateId,

                            templateName: resolvedName,

                            name: resolvedName,

                            children: [],

                            triggerChildIssue: false,

                        };

                    });

                }

            }

            // ✅ Store hierarchy in sessionStorage for edit page

            sessionStorage.setItem(

                "copyModeData",

                JSON.stringify({

                    sourceHierarchyId: hierarchyId ?? null,

                    sourceHierarchy: sourceHierarchy ?? [],

                    sourceTemplateId: sourceRow?.templateId ?? null,

                })

            );

            onClose();

            // ✅ Redirect to edit page with copy mode flags

            // Do NOT patch or copy yet — edit page handles that on Save

            router.push(

                `/project-role-template-mapping/editprojectrole/${projectRoleId}?isCopy=true&sourceHierarchyId=${hierarchyId}&sourceTemplateId=${sourceRow.templateId}`

            );

        } catch (err) {

            console.error("❌ Copy failed", err);

            showToast("error", "Failed to initiate copy");

        } finally {

            setLoading(false);

        }

    };

    return {

        roles,

        selectedRole,

        setSelectedRole,

        loading,

        loadingRoles,

        handleCopy,

    };

}
