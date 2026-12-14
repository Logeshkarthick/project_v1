import { useEffect, useState } from 'react';
import { fetchUnlockConfig, UnlockConfig } from '@/features/my-entries/services/MyEntriesService';

export function useUnlockConfig() {
  const [config, setConfig] = useState<UnlockConfig | null>(null);

  useEffect(() => {
    fetchUnlockConfig()
      .then(setConfig)
      .catch(() =>
        setConfig({ validityDays: 0, validityHours: 0 })
      );
  }, []);

  return config;
}