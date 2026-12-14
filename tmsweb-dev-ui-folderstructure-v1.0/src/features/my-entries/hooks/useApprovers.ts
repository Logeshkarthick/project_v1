// src/hooks/myentries/useApprovers.ts
'use client';

import { useEffect, useState } from 'react';
import { approverService, type ApproverBarItem } from '@/features/my-entries/services/ApproverService';

export function useApprovers(employeeId?: string, projectId?: string) {
  const [approvers, setApprovers] = useState<ApproverBarItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    if (!employeeId) {
      setApprovers([]);
      setLoading(false);
      setError('');
      return;
    }

    (async () => {
      try {
        setLoading(true);
        setError('');
        const data = await approverService.getApprovers(employeeId, projectId);
        if (active) setApprovers(Array.isArray(data) ? data : []);
      } catch (e: any) {
        if (active) setError(e?.message || 'Failed to load approvers');
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => { active = false; };
  }, [employeeId, projectId]);

  return { approvers, loading, error };
}