import axios from "axios";
import { AUDIT_API } from "@/features/audit-log/constants/AuditConstants";

export interface AuditLogApi {
  key: {
    serviceName: string;
    timestamp: string;
    id: string;
  };
  appName: string;
  logType: string;    
  triggeredBy?: string;
  oldValue?: string;
  newValue?: string;
  action?: string;     
  details?: string;  
  status?: string;   
  source?: string;    
}

export const auditService = {

  getByServiceName: async (serviceName: string): Promise<AuditLogApi[]> => {
    const { data } = await axios.get<AuditLogApi[]>(
      AUDIT_API.GET_BY_SERVICE_NAME(serviceName)
    );
    return data ?? [];
  },

};
