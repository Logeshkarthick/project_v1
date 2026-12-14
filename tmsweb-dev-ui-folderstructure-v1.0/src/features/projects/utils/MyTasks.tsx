"use client";

import { useParams } from "next/navigation";
import TaskStatusView from "./TaskStatusView";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";

export default function MyTasks() {
  const params = useParams<{
    id: string;
    status: "due-today" | "overdue";
  }>();

  const employeeId = useSelector((state: RootState) => {
    const raw = (state as any).auth?.user?.employeeId;
    if (!raw) return "";
    if (typeof raw === "object" && raw.employeeId) return raw.employeeId;
    if (typeof raw === "string") {
      try {
        return JSON.parse(raw)?.employeeId ?? "";
      } catch {
        return raw;
      }
    }
    return "";
  });
  if (!employeeId) return null;

  return (
    <TaskStatusView
      projectId={params.id}   
      status={params.status}
      employeeId={employeeId}
      isTeamView={false}
    />
  );
}