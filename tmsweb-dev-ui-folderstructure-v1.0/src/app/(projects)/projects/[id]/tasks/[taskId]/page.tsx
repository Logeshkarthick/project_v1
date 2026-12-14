// app/projects/[projectId]/tasks/[taskId]/page.tsx
// "use client"; // mark this file as a Client Component

// import dynamic from "next/dynamic";

// const TaskDetailsView = dynamic(() => import("@/views/tasks/TaskDetailsView"), {
//   ssr: false,
//   loading: () => (
//     <div className="rounded-xl border border-slate-200 bg-white p-6">
//       <p className="text-slate-500 text-sm">Loading task…</p>
//     </div>
//   ),
// });

// export default function TaskDetailsPage() {
//   return <TaskDetailsView />;
// }

"use client";

import dynamic from "next/dynamic";

const TaskDetailsPageContainer = dynamic(
  () => import("@/features/tasks/containers/TaskDetailsPageContainer"),
  {
    ssr: false,
    loading: () => (
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <p className="text-slate-500 text-sm">Loading task…</p>
      </div>
    ),
  }
);

export default function TaskDetailsPage() {
  return <TaskDetailsPageContainer />;
}
