import { FIELD_TYPE_API } from "@/constants/APIConstants/customField/CustomFieldConstants";
import { fetchWithAuth } from "@/shared/lib/fetchClient";
import { FieldType } from "../types/fieldTypeDefinition.types";

export const fieldTypeService = {
    
    getAll: async (): Promise<FieldType[]> => {
        const res = await fetchWithAuth(FIELD_TYPE_API.GET_ALL);
        return res.json();
    },

    getById: async (id: string): Promise<FieldType> => {
        const res = await fetchWithAuth(`${FIELD_TYPE_API.GET_BY_ID}/${id}`, {
            method: "GET",
        });
        return res.json();
    },

    create: async (payload: FieldType): Promise<FieldType> => {
        const res = await fetchWithAuth(FIELD_TYPE_API.CREATE, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        });
        return res.json();
    },

    update: async (id: string, payload: FieldType): Promise<FieldType> => {
        const res = await fetchWithAuth(`${FIELD_TYPE_API.UPDATE}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        });
        return res.json();
    },

    disable: async (id: string): Promise<void> => {
        await fetchWithAuth(`${FIELD_TYPE_API.DISABLE}/${id}`, {
            method: "DELETE",
        });
    },

    getFieldTypeCounts: async () => {
        const res = await fetchWithAuth(FIELD_TYPE_API.FIELD_TYPE_COUNTS);
        return res.json();
    },
};
