"use client";

import { employeeService } from "@/features/employees/services/employeeService";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import ViewProjectsByEmployeeIdComponent from "../components/ViewProjectsByEmployeeIdComponent";
import type { Project, ViewMode } from "../types/viewProjectsByEmployee.types";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";

const ViewProjectsByEmployeeIdContainer = () => {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("card");
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState("");

  const employeeId = useSelector((state: RootState) => {
    const raw = (state as any).auth?.user?.employeeId;
    if (!raw) return null;
    if (typeof raw === "object" && raw.employeeId) return raw.employeeId as string;
    if (typeof raw === "string") {
      try {
        const parsed = JSON.parse(raw);
        return (parsed?.employeeId as string) || null;
      } catch {
        return raw || null;
      }
    }
    return null;
  });

  const statusMap = useMemo(() => {
    const map: Record<string, string | null | undefined> = {};
    projects.forEach((p) => {
      map[p.id] = p.status ?? null;
    });
    return map;
  }, [projects]);

  useEffect(() => {
    if (!employeeId) {
      setProjects([]);
      return;
    }
    setLoading(true);
    employeeService
      .getProjectsByEmployee(employeeId)
      .then((data: Project[]) => setProjects(data || []))
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, [employeeId]);

  const onProjectClick = useCallback(
    (projectId: string) => router.push(`/projects/${projectId}`),
    [router]
  );

  const onAlphabetClick = useCallback((letter: string) => {
    document
      .getElementById(`section-${letter}`)
      ?.scrollIntoView({ behavior: "smooth" });
  }, []);

  return (
    <ViewProjectsByEmployeeIdComponent
      loading={loading}
      viewMode={viewMode}
      projects={projects}
      search={search}
      employeeId={employeeId}
      onSearchChange={setSearch}
      onViewModeChange={setViewMode}
      onProjectClick={onProjectClick}
      onAlphabetClick={onAlphabetClick}
      statusMap={statusMap}
    />
  );
};

export default ViewProjectsByEmployeeIdContainer;