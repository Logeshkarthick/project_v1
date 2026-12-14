'use client';

import { useEffect, useState } from 'react';
import { getMaxHoursPerDay } from '@/features/my-entries/services/MyEntriesService';

export function useMaxHoursPerDay() {
  const [maxMinutes, setMaxMinutes] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    (async () => {
      const limit = await getMaxHoursPerDay();
      if (active) {
        setMaxMinutes(limit);
        setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  return {
    maxMinutes,        // ✅ null = unlimited
    loading,
  };
}
