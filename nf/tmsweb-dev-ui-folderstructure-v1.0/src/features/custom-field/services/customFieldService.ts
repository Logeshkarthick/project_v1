import { CUSTOM_FIELD_API } from "@/constants/APIConstants/customField/CustomFieldConstants";
import { fetchWithAuth } from "@/shared/lib/fetchClient";
import { CreateCustomFieldPayload } from "../types/createCustomField.types";
import { EditCustomFieldPayload } from "../types/editCustomField.types";
import { UpdateProjectMappingsPayload, UpdateTemplateMappingsPayload } from "../types/viewAllCustomFieldTemplates.types";

export const customFieldService = {

    create: (payload: CreateCustomFieldPayload) => {
        return fetchWithAuth(CUSTOM_FIELD_API.CREATE, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        });
    },

    getAll: () => {
        return fetchWithAuth(CUSTOM_FIELD_API.GET_ALL);
    },

    getById: (id: string) => {
        return fetchWithAuth(CUSTOM_FIELD_API.GET_BY_ID(id));
    },

    update: async (id: string, payload: EditCustomFieldPayload) => {
        const response = await fetchWithAuth(
            CUSTOM_FIELD_API.UPDATE(id),
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            }
        );
        const data = await response.json();
        return data as EditCustomFieldPayload;
    },

    toggleStatus: (id: string, active: boolean, employeeNumber?: string) => {
        const url = `${CUSTOM_FIELD_API.TOGGLE_STATUS(id)}?active=${active}${employeeNumber ? `&employeeNumber=${employeeNumber}` : ""}`;
        return fetchWithAuth(url, { method: "PUT" });
    },

    rename: (id: string, customFieldName: string, employeeNumber?: string) => {
        return fetchWithAuth(CUSTOM_FIELD_API.RENAME(id), {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ customFieldName, employeeNumber }),
        });
    },

    copy: (id: string) => {
        return fetchWithAuth(CUSTOM_FIELD_API.COPY(id), {
            method: "POST",
        });
    },

    updateProjectMappings: (payload: UpdateProjectMappingsPayload) => {
        return fetchWithAuth(CUSTOM_FIELD_API.UPDATE_PROJECT_MAPPINGS, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        });
    },

    updateTemplateMappings: (payload: UpdateTemplateMappingsPayload) => {
        return fetchWithAuth(CUSTOM_FIELD_API.UPDATE_TEMPLATE_MAPPINGS, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        });
    },

    getCustomFieldCounts: () => {
        return fetchWithAuth(CUSTOM_FIELD_API.CUSTOM_FIELD_COUNTS);
    },

    getCustomFieldCreatePermission: async (employeeId: string): Promise<boolean> => {
        const response = await fetchWithAuth(
            CUSTOM_FIELD_API.CUSTOM_FIELD_CREATE_PERMISSION(employeeId)
        );
        if (!response.ok) {
            throw new Error(`Request failed with status ${response.status}`);
        }
        return response.json();
    },

    getCustomFieldEditPermission: async (employeeId: string): Promise<boolean> => {
        const response = await fetchWithAuth(
            CUSTOM_FIELD_API.CUSTOM_FIELD_EDIT_PERMISSION(employeeId)
        );
        if (!response.ok) {
            throw new Error(`Request failed with status ${response.status}`);
        }
        return response.json();
    },

    getCustomFieldTogglePermission: async (employeeId: string): Promise<boolean> => {
        const response = await fetchWithAuth(
            CUSTOM_FIELD_API.CUSTOM_FIELD_TOGGLE_PERMISSION(employeeId)
        );
        if (!response.ok) {
            throw new Error(`Request failed with status ${response.status}`);
        }
        return response.json();
    },

    getCustomFieldAuditPermission: async (employeeId: string): Promise<boolean> => {
        const response = await fetchWithAuth(
            CUSTOM_FIELD_API.CUSTOM_FIELD_AUDIT_PERMISSION(employeeId)
        );
        if (!response.ok) {
            throw new Error(`Request failed with status ${response.status}`);
        }
        return response.json();
    },

    getLookupSources: () => {
        return fetchWithAuth(CUSTOM_FIELD_API.LOOKUP_SOURCES);
    },

    getLookupFields: (sourceId: string) => {
        return fetchWithAuth(
            `${CUSTOM_FIELD_API.LOOKUP_FIELDS}?sourceId=${encodeURIComponent(sourceId)}`
        );
    },

    checkCustomFieldExistsOrNot: (customFieldName: string) => {
        return fetchWithAuth(
            `${CUSTOM_FIELD_API.CHECK_CUSTOM_FIELD_NAME_EXISTS_OR_NOT}?customFieldName=${encodeURIComponent(customFieldName)}`
        );
    },
};
