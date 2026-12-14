

"use client";

import api from "@/shared/lib/axios"
import { decryptData } from "@/utils/crypto";

/* =====================================================

   ✅ GET ALL PROJECT ROLES

===================================================== */

export const getAllProjectRoles = async () => {
    const res = await api.get("/worklogz360/templates/project-roles");

    return res.data;
};

/* =====================================================

   ✅ GET PROJECT DETAILS BY ROLE ID

===================================================== */

export const getProjectDetailsByRoleId = async (projectRoleId) => {
    try {
        if (!projectRoleId) return null;

        const res = await api.get(
            `/worklogz360/employees/project-role/${projectRoleId}`
        );

        const data = res?.data;

        if (!data || (Array.isArray(data) && data.length === 0)) {
            return null;
        }

        return data;
    } catch (error) {
        console.error(
            "getProjectDetailsByRoleId failed for roleId:",

            projectRoleId,

            error
        );

        return null;
    }
};

/* =====================================================

   ✅ GET TEMPLATES BY PROJECT ROLE ID

===================================================== */

export const getTemplatesByProjectRoleId = async (projectRoleId) => {
    const res = await api.get(
        `/worklogz360/templates/project-role/${projectRoleId}`
    );

    return res.data;
};

/* =====================================================

   ✅ GET ALL TEMPLATES

===================================================== */

export const getAllTemplates = async () => {
    const res = await api.get("/worklogz360/templates/getAllActiveTemplates");

    return res.data;
};

/* =====================================================

   ✅ SAVE TEMPLATE HIERARCHY

===================================================== */

export const saveTemplateHierarchy = async (payload) => {
    const res = await api.post(
        "/worklogz360/templates/template-hierarchy/save",

        payload
    );

    return res.data;
};

/* =====================================================

   ✅ PATCH HIERARCHY TO PROJECT ROLE

===================================================== */

export const patchHierarchyToProjectRole = async (
    projectRoleId,

    hierarchyId,

) => {
    const res = await api.patch(
        `/worklogz360/templates/${projectRoleId}/hierarchy`,

        { hierarchyId }
    );

    return res.data;
};

/* =====================================================

   ✅ UPDATE TEMPLATE HIERARCHY

===================================================== */

export const updateProjectRoleTemplateHierarchy = (
    hierarchyId,

    payload
) => {
    return api.put(
        `/worklogz360/templates/template-hierarchy/${hierarchyId}`,

        payload
    );
};

/* =====================================================

   ✅ GET ALL PROJECT ROLE TEMPLATES

===================================================== */

export const getAllProjectRoleTemplates = async () => {
    const res = await api.get("/worklogz360/templates/getAllProjectRoleTemplates");

    return res.data;
};

/* =====================================================

   ✅ GET PROJECT ROLE TEMPLATE BY PROJECT ROLE ID

===================================================== */

export const getProjectRoleTemplateByProjectRoleId = (projectRoleId) => {
    return api.get(`/worklogz360/employees/project-role/${projectRoleId}`);
};

/* =====================================================

   ✅ GET ALL PROJECT ROLES (COPY)

===================================================== */

export const getAllProjectRolesCopy = async () => {
    const res = await api.get("/worklogz360/employees/getAllProjectRoles");

    return res.data;
};

/* =====================================================

   ✅ COPY TEMPLATE PROJECT ROLE

===================================================== */

export const copyTemplateProjectRole = async (
    templateId,

    projectRoleId
) => {
    const res = await api.post(
        "/worklogz360/templates/projectroles/mappings",

        {
            updates: [
                {
                    templateId,

                    addedProjectRoleIds: [projectRoleId],

                    removedProjectRoleIds: [],
                },
            ],
        }
    );

    return res.data;
};

/* =====================================================

   ✅ TOGGLE ACTIVATION STATUS

===================================================== */

export const toggleActivationStatus = (
    mappingId,

    payload
) => {
    return api.patch(
        `/worklogz360/templates/template-project-role/${mappingId}/toggle-activation`,

        payload
    );
};

/* =====================================================

   ✅ GET EMPLOYEE PROJECT MAPPINGS

===================================================== */

export const getEmployeeProjectMappingsByRoleId = async (projectRoleId) => {
    const res = await api.get(
        `/worklogz360/employee-project-mappings/by-project-role/${projectRoleId}`
    );

    return res.data;
};

/* =====================================================

   ✅ GET EMPLOYEE BY ID

===================================================== */

export const getEmployeeById = async (id) => {
    const res = await api.get(`/worklogz360/employees/getEmp/${id}`);

    return res.data;
};

/* =====================================================

   ✅ GET PROJECT BY PROJECT ID

===================================================== */

export const getProjectByProjectId = async (projectId) => {
    const res = await api.get(
        `/worklogz360/projects/getByProjectId/${projectId}`
    );

    return res.data;
};

/* =====================================================

   ✅ DELETE TEMPLATE PROJECT ROLE

===================================================== */

export const deleteTemplateProjectRole = async (
    templateId,

    projectRoleId
) => {
    await api.delete(
        `/worklogz360/templates/template-project-role/template/${templateId}/project-role/${projectRoleId}`
    );
};

/* =====================================================

   ✅ GET PERMISSIONS BY EMPLOYEE ID

===================================================== */

export const getPermissionsByEmployeeId = async (employeeId) => {
    const response = await api.get(
        `/worklogz360/templates/employee/${employeeId}/permissions`
    );

    return response.data;
};



export const getEmployeeIdFromSession = async () => {
    try {
        // Get encrypted employeeId from sessionStorage
        const encryptedId = sessionStorage.getItem("employeeId") || "";
        if (!encryptedId) {
            console.warn("No employeeId found in session");
            return "";
        }
        // Decrypt using your existing decryptData function
        const decryptedId = await decryptData(encryptedId);
        return decryptedId;
    } catch (err) {
        console.error("Failed to get employeeId from session", err);
        return "";
    }
};