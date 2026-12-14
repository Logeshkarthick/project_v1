"use client";

import { useParams } from "next/navigation";
import TaskStatusView from "./TaskStatusView";

export default function TeamIssuesPage() {
  const params = useParams<{
    id: string;
    employeeId: string;
    status: "due-today" | "overdue";
  }>();

  return (
    <TaskStatusView
      projectId={params.id}
      employeeId={params.employeeId}
      status={params.status}
      isTeamView={true}
    />
  );
}