'use client';

import { useEffect, useState } from 'react';
import { getPastDateConfig, PastDateConfig } 
  from '@/features/my-entries/services/MyEntriesService';

export function usePastDateConfig(regionCodes: string[]) {
  const [config, setConfig] = useState<PastDateConfig | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    (async () => {
      const cfg = await getPastDateConfig(regionCodes);
      if (active) {
        setConfig(cfg);
        setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [regionCodes.join(',')]);

  return {
    pastDateConfig: config,
    loading,
  };
}