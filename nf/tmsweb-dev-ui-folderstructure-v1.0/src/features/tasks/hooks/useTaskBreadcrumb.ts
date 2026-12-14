"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { taskService } from "../services/taskService";
import { Task } from "../types/taskType";


export type Crumb = {
  taskId: string;
  name: string;
};

type Options = {
  /** Safety cap for very deep trees */
  maxDepth?: number;
};

export function useTaskBreadcrumb(
  taskId?: string | null,
  options: Options = {}
) {
  const { maxDepth = 20 } = options;

  const [crumbs, setCrumbs] = useState<Crumb[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Avoid race conditions on rapid reloads
  const runIdRef = useRef(0);

  const fetchChain = useCallback(
    async (leafTaskId: string) => {
      const seen = new Set<string>();
      const chain: Crumb[] = [];
      let cursor: string | null = leafTaskId;

      for (let i = 0; i < maxDepth && cursor && !seen.has(cursor); i++) {
        seen.add(cursor);

        // Fetch entity by short taskId
        const t: Task = await taskService.getTaskEntityByShortId(cursor);

        const currentId = String(t?.taskId ?? cursor);
        chain.push({
          taskId: currentId,
          name: String(t?.taskName || "-"),
        });

        // Go to parent (if present)
        const parentShortId = (t?.parentTaskId as string | null) ?? null;
        cursor = parentShortId ? String(parentShortId) : null;
      }

      // Reverse to get root → leaf order
      return chain.reverse();
    },
    [maxDepth]
  );

  const reload = useCallback(async () => {
    if (!taskId) {
      setCrumbs([]);
      setError(null);
      return;
    }

    const runId = ++runIdRef.current;
    setLoading(true);
    setError(null);

    try {
      const result = await fetchChain(String(taskId));
      // Apply only if this is the latest run
      if (runId === runIdRef.current) {
        setCrumbs(result);
      }
    } catch (e) {
      if (runId === runIdRef.current) {
        setCrumbs([]);
        setError("Failed to load breadcrumb");
      }
    } finally {
      if (runId === runIdRef.current) {
        setLoading(false);
      }
    }
  }, [taskId, fetchChain]);

  useEffect(() => {
    // auto-load on mount / when taskId changes
    reload();
  }, [reload]);

  const rootCrumb = useMemo(() => crumbs[0] || null, [crumbs]);

  return { crumbs, rootCrumb, loading, error, reload };
}
