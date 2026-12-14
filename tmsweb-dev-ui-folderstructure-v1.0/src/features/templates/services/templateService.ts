
import { TEMPLATE_API } from "@/features/templates/constants/TemplateConstants";
import api from "@/shared/lib/axios";
import { fetchWithAuth } from "@/shared/lib/fetchClient";
import axios from "axios";

export interface TemplateSectionDTO {
    sectionName: string;
    customFieldIds: string[];
}

export interface CreateTemplateRequestDTO {
    templateName: string;
    sections: TemplateSectionDTO[];
    projectIds: string[];
    projectRoleIds: string[];
    templateSettings: {
        maximumTime: string;
        spentTime: boolean;
        estimatedHours: boolean;
    }
}

export interface TemplateResponseDTO {
    id: string;
    templateName: string;
    active: boolean;
    flag: boolean;   // <-- backend-controlled field
    createdAt: string;
    modifiedAt: string;
    projectIds: string[];
    projectRoleIds: string[];
    sections: TemplateSectionDTO[];
    templateSettings: {
        maximumTime: string;
        spentTime: boolean;
        estimatedHours: boolean;
    }
}

export interface UpdateProjectMappingsPayload {
    updates: {
        templateId: string;
        addedProjectIds: string[];
        removedProjectIds: string[];
    }[];
}

export interface UpdateProjectRoleMappingsPayload {
    updates: {
        templateId: string;
        addedRoleIds: string[];
        removedRoleIds: string[];
    }[];
}

export interface ProjectRoleDTO {
    id: string;
    projectRoleName: string;
}

export interface ProjectDTO {
    id: string;
    projectCode: string;
    projectName: string;
}

export const templateService = {


    create: async (payload: CreateTemplateRequestDTO): Promise<TemplateResponseDTO> => {
        const response = await axios.post(TEMPLATE_API.CREATE, payload);
        return response.data as TemplateResponseDTO;
    },

    rename: async (id: string, templateName: string) => {
        const response = await axios.patch(TEMPLATE_API.RENAME(id), { templateName });
        console.log(response.data);
        return response.data;
    },

    toggleStatus: async (id: string, active: boolean) => {
        await api.put(`${TEMPLATE_API.TOGGLE_STATUS(id)}?active=${active}`);
    },

    // getAllTemplates: async () => {
    //     const response = await api.get(TEMPLATE_API.GET_ALL);
    //     return response.data;
    // },

    getAllTemplates: async () => {
        const response = await fetchWithAuth(TEMPLATE_API.GET_ALL);
        return response;
    },

    updateProjectMappings: async (payload: UpdateProjectMappingsPayload) => {
        const response = await api.post(TEMPLATE_API.UPDATE_PROJECT_MAPPINGS, payload);
        return response.data;
    },

    updateProjectRoleMappings: async (payload: UpdateProjectRoleMappingsPayload) => {
        const response = await api.post(TEMPLATE_API.UPDATE_PROJECT_ROLE_MAPPINGS, payload);
        return response.data;
    },

    getById: async (id: string): Promise<TemplateResponseDTO> => {
        const response = await api.get(TEMPLATE_API.GET_BY_ID(id));
        return response.data as TemplateResponseDTO;
    },

    updateById: async (id: string, payload: CreateTemplateRequestDTO): Promise<TemplateResponseDTO> => {
        const response = await api.put(TEMPLATE_API.UPDATE_BY_ID(id), payload);
        return response.data as TemplateResponseDTO;
    },

    getAllProjectRoles: async (): Promise<ProjectRoleDTO[]> => {
        const response = await api.get(TEMPLATE_API.GET_ALL_PROJECT_ROLES);
        return response.data;
    },

    getAllProjects: async (): Promise<ProjectDTO[]> => {
        const response = await api.get(TEMPLATE_API.GET_ALL_PROJECTS);
        return response.data;
    },

    getAllActiveProjects: async (): Promise<ProjectDTO[]> => {
        const response = await api.get(TEMPLATE_API.GET_ALL_ACTIVE_PROJECTS);
        return response.data;
    },

    getAllActiveTemplates: async () => {
        const response = await api.get(TEMPLATE_API.GET_ALL_ACTIVE_TEMPLATES);
        return response.data;
    },

    // getAllActiveTemplates: async () => {
    //     const response = await fetchWithAuth(
    //         TEMPLATE_API.GET_ALL_ACTIVE_TEMPLATES
    //     );
    //     return response.json();
    // },

    getTemplateCounts: async () => {
        const response = await api.get(TEMPLATE_API.TEMPLATE_COUNTS);
        return response.data;
    },

    getTemplateCreatePermission: async (employeeId: string) => {
        const response = await api.get(TEMPLATE_API.TEMPLATE_CREATE_PERMISSION(employeeId));
        return response.data as boolean;
    },

    getTemplateEditPermission: async (employeeId: string) => {
        const response = await api.get(TEMPLATE_API.TEMPLATE_EDIT_PERMISSION(employeeId));
        return response.data as boolean;
    },

    getTemplateTogglePermission: async (employeeId: string) => {
        const response = await api.get(TEMPLATE_API.TEMPLATE_TOGGLE_PERMISSION(employeeId));
        return response.data as boolean;
    },
};
