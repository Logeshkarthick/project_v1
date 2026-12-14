'use client';

import { useEffect, useState } from 'react';
import { isZeroHoursAllowed } from '@/features/my-entries/services/MyEntriesService';

export function useZeroHoursConfig() {
  const [zeroHoursAllowed, setZeroHoursAllowed] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    (async () => {
      const allowed = await isZeroHoursAllowed();
      if (active) {
        setZeroHoursAllowed(allowed);
        setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  return {
    zeroHoursAllowed, // ✅ true = allow 00:00
    loading,
  };
}
