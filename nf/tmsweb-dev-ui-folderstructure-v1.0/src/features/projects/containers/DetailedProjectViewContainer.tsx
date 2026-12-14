"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useCallback } from "react";

import { employeeService } from "@/features/employees/services/employeeService";
import DetailedProjectViewComponent from "../components/DetailedProjectViewComponent";
import type { Project, TemporarySession } from "../types/detailedProjectView.types";
import { showToast } from "@/shared/Toast/toast";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";

const DetailedProjectViewContainer = () => {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string | undefined;
  const [project, setProject] = useState<Project | null>(null);
  const hasFetched = useRef(false);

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

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    if (!id) return;

    employeeService.getProjectByProjectId(id).then(setProject);

    if (!employeeId) return;

    employeeService
      .getTemporarySession(id, employeeId)
      .then((sessionData: TemporarySession) => {
        sessionStorage.setItem("systemRoleId", sessionData.systemRoleId);
        sessionStorage.setItem("systemRole", sessionData.systemRoleName);
        sessionStorage.setItem("projectRoleId", sessionData.projectRoleId);
        sessionStorage.setItem("projectId", sessionData.projectId);
      })
      .catch(() => {
        showToast("error", "You are not belonging to this project");
      });
  }, [id]);

  const onBack = useCallback(() => {
    router.push("/projects/my-projects");
  }, [router]);

  return <DetailedProjectViewComponent id={id} project={project} onBack={onBack} />;
};

export default DetailedProjectViewContainer;