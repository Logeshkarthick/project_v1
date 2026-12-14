import { WORKDAY_API } from "@/features/settings/workday/constants/WorkdayConstants";
import api from "@/shared/lib/axios";
import axios from "axios";


export interface WorkdayConfigDTO {
    mandatoryWorkdays: string[];
    weekStartDay: string;
    weekEndDay: string;
}

export interface SaveWorkdayRequestDTO {
    employeeNumber : string | null;
    config: WorkdayConfigDTO;
}

export interface GetWorkdayResponseDTO {
    mandatoryWorkdays: never[];
    config: WorkdayConfigDTO;
}

export const workdayService = {
    create: async (payload: SaveWorkdayRequestDTO) => {
        const response = await api.post(WORKDAY_API.CREATE, payload);
        return response.data;
    },

    get: async (): Promise<GetWorkdayResponseDTO> => {
        const response = await api.get(WORKDAY_API.GET);
        return response.data;
      },
    
};


