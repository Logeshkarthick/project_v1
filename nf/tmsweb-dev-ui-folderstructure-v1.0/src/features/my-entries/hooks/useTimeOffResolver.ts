import { useEffect, useState } from 'react';
import { getApprovedTimeOff, TimeOffMap } from '@/features/my-entries/services/MyEntriesService';

export function useTimeOffResolver(employeeNumber: string) {
  const [timeOffMap, setTimeOffMap] = useState<TimeOffMap>({});

  useEffect(() => {
    console.log('[useTimeOffResolver] employeeNumber =', employeeNumber);

    if (!employeeNumber) {
      console.warn('[useTimeOffResolver] employeeNumber missing, skipping');
      setTimeOffMap({});
      return;
    }

    getApprovedTimeOff(employeeNumber)
      .then((data) => {
        console.log('[useTimeOffResolver] fetched timeOffMap =', data);
        setTimeOffMap(data ?? {});
      })
      .catch((err) => {
        console.error('[useTimeOffResolver] error', err);
        setTimeOffMap({});
      });

  }, [employeeNumber]);

  return timeOffMap;
}