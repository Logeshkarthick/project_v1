// src/hooks/sla/useAuditLogs.ts
'use client';

import { useEffect, useState } from 'react';
import { getAuditLogs, AuditLogRaw, GetAuditLogsParams } from '@/features/settings/sla_management/services/slaAuditService';

export function useAuditLogs(params: GetAuditLogsParams) {
  const [data, setData] = useState<AuditLogRaw[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);

    getAuditLogs(params)
      .then((rows) => {
        if (!mounted) return;
        setData(Array.isArray(rows) ? rows : []);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err);
      })
      .finally(() => mounted && setLoading(false));

    return () => {
      mounted = false;
    };
  }, [
    params.serviceName,
    params.from,
    params.to,
    JSON.stringify(params.status ?? []),
    JSON.stringify(params.action ?? []),
    params.limit,
  ]);

  return { data, loading, error };
}