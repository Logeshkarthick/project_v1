// src/app/projects/[projectId]/createTask/page.tsx
// "use client";

// import { useParams } from "next/navigation";
// import CreateTaskView from "@/views/tasks/CreateTaskView";

// export default function CreateTaskPage() {
//   const params = useParams<{ id: string }>();
//   return <CreateTaskView projectId={params.id} />;
// }

"use client";

import CreateTaskContainer from "@/features/tasks/containers/CreateTaskContainer";
import { useParams } from "next/navigation";

export default function Page() {
  const { id } = useParams<{ id: string }>();
  return <CreateTaskContainer projectId={id} />;
}
