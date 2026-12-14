export interface WorkdayConfigData {
    mandatoryWorkdays: string[];
    weekStartDay?: string;
    weekEndDay?: string;
  }
  
  export interface WorkdayFetchResponse {
    mandatoryWorkdays?: string[];
  }
  
  export interface WorkdayConfigPayload {
    mandatoryWorkdays: string[];
    weekStartDay: string;
    weekEndDay: string;
  }
  
  export interface SaveWorkdayRequestDTO {
    employeeNumber: string | null;
    config: WorkdayConfigPayload;
  }