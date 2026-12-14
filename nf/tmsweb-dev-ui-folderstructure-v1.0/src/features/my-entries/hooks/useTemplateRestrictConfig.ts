'use client';

import { useEffect, useState } from 'react';
import {
  getTemplateRestrictConfig,
  TemplateRestrictConfigResponse,
} from '@/features/my-entries/services/MyEntriesService';

export function useTemplateRestrictConfig() {
  const [config, setConfig] =
    useState<TemplateRestrictConfigResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    (async () => {
      const cfg = await getTemplateRestrictConfig();
      if (active) {
        setConfig(cfg);
        setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  return {
    templateRestrictConfig: config,
    loading,
  };
}