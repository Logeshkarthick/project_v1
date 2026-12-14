// src/services/audit.ts
import axios from 'axios';
import { AUDIT_API } from '@/constants/SettingsConstants';

export type GetAuditLogsParams = {
  serviceName: string;
  from?: string; 
  to?: string;  
  status?: string[];
  action?: string[];
  limit?: number;
};

export type AuditLogRaw = {
  id?: string | number;
  action?: string;        
  status?: string;      
  message?: string;      
  details?: string;     
  createdAt?: string;    
  timestamp?: string;    
  date?: string;        
  time?: string;        
  badge?: string;        
};

function unwrap<T>(res: any): T {
  return (res?.data ?? res) as T;
}

export async function getAuditLogs(params: GetAuditLogsParams) {
  const p = new URLSearchParams();
  p.set('serviceName', params.serviceName);

  if (params.from) p.set('from', params.from);
  if (params.to) p.set('to', params.to);
  for (const s of params.status ?? []) p.append('status', s);
  for (const a of params.action ?? []) p.append('action', a);
  if (typeof params.limit === 'number') p.set('limit', String(params.limit));

  const url = `${AUDIT_API.WORKLOGS}?${p.toString()}`;
  const res = await axios.get(url, {
  });

  return unwrap<AuditLogRaw[]>(res);
}
