

"use client";

import { EmployeeResponseDTO, employeeService } from "@/features/employees/services/employeeService";
import { useEffect, useMemo, useRef, useState } from "react";
// import {
//   employeeService,
//   EmployeeResponseDTO,
// } from "@/services/employeeService";

/**
 * Lightweight in-memory directory cache for this session (component scope).
 * - Dedupes requests
 * - Fetches missing employeeIds that appear in 'ids' array
 * - Returns a stable Map<string, EmployeeResponseDTO | null>
 */
export function useEmployeeDirectory(ids: string[] | undefined | null) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  // Keep a mutable cache across renders (Map<employeeId, EmployeeResponseDTO|null>)
  const cacheRef = useRef<Map<string, EmployeeResponseDTO | null>>(new Map());

  // Only unique, trimmed, truthy IDs
  const uniqueIds = useMemo(() => {
    const set = new Set<string>();
    (ids || []).forEach((id) => {
      const t = String(id || "").trim();
      if (t) set.add(t);
    });
    return Array.from(set);
  }, [ids]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setError(null);
        if (uniqueIds.length === 0) return;

        // Find which ones are not yet in cache
        const missing = uniqueIds.filter((id) => !cacheRef.current.has(id));
        if (missing.length === 0) return;

        setLoading(true);

        // Fetch sequentially (or use Promise.all if your API can handle it)
        for (const id of missing) {
          try {
            const emp = await employeeService.getEmployeeById(id);
            console.log("Fetched employee:", id, emp);
            if (!mounted) return;
            cacheRef.current.set(id, emp ?? null); // can be null if not found
          } catch (_e) {
            if (!mounted) return;
            cacheRef.current.set(id, null);
          }
        }
      } catch (e) {
        if (!mounted) return;
        setError(e);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [uniqueIds]);

  // Expose a read-only snapshot Map to consumers
  const directory = useMemo(() => {
    // Create a stable shallow copy so React rerenders consumers properly
    return new Map(cacheRef.current);
  }, [uniqueIds.length, loading]); // reload when list changes or a load ends

  return { directory, loading, error };
}

/** Helper to format "employeeNumber - employeeName" with graceful fallbacks */
export function formatEmployee(
  directory: Map<string, EmployeeResponseDTO | null>,
  employeeId?: string | null
) {
  const id = String(employeeId || "").trim();
  if (!id) return "-";
  const dto = directory.get(id);
  if (dto === undefined) return "Loading…"; // not fetched yet
  if (dto === null) return id; // not found -> show id

  const num = dto.employeeNumber?.trim();
  const name = dto.employeeName?.trim();
  if (num && name) return `${num} - ${name}`;
  if (name) return name;
  if (num) return num;
  return id;
}

/**
 * Same as formatEmployee but **truncates the name to the first N words**.
 * Example: "E123 - name"
 */
export function formatEmployeeShort(
  directory: Map<string, EmployeeResponseDTO | null>,
  employeeId?: string | null,
  words: number = 2
) {
  const id = String(employeeId || "").trim();
  if (!id) return "-";
  const dto = directory.get(id);
  // if (dto === undefined) return "Loading…";
  // if (dto === null) return id;
  if (dto === undefined) return `Loading ${id}…`;
  if (dto === null) return `Not found: ${id}`;

  const num = dto.employeeNumber?.trim();
  const rawName = dto.employeeName?.trim() || "";
  const shortName = rawName
    .split(/\s+/)
    .slice(0, Math.max(1, words))
    .join(" ")
    .trim();

  if (num && shortName) return `${num} - ${shortName}`;
  if (shortName) return shortName;
  if (num) return num;
  return id;
}
