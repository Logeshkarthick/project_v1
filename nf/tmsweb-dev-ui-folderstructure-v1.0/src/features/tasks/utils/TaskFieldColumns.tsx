"use client";

import * as React from "react";
import { Tooltip } from "@mui/material";
import { GridActionsCellItem, GridColDef } from "@mui/x-data-grid";
import { EditIcon, Trash2, GitBranch } from "lucide-react";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { taskService } from "../services/taskService";
import { templateService } from "@/features/templates/services/templateService";
import { ApiError, formatErrorForToast } from "../services/ApiError";
import { showToast } from "@/shared/Toast/toast";
import { HierarchyModal } from "./HierarchyModal";
import { DeleteTaskModal } from "./DeleteTaskModal";
import { FormattedDateCell } from "@/shared/utils/FormattedDateCell";
import { getStatusClasses } from "./TaskStatusColor";

// import { DeleteTaskModal } from "@/components/tasks/DeleteTaskModal";
// // import { HierarchyModal } from "@/components/tasks/TaskDetailsPage";
// import { taskService } from "@/services/taskService";
// import { templateService } from "@/services/templateService";
// import { showToast } from "@/utils-components/toast";
// import { HierarchyModal } from "./HierarchyModal";
// import { getStatusClasses } from "./TaskStatusColor";
// import { ApiError, formatErrorForToast } from "@/services/ApiError";
// import { FormattedDateCell } from "@/utils/FormattedDateCell";

// ---- Permissions hook + tiny cache (same file) ----
type TaskActionsResponseDto = { canEdit: boolean; canDelete: boolean };

/** Cell link for Task ID */
function TaskIdCell({ projectId, id }: { projectId: string; id?: string }) {
  const router = useRouter();
  if (!id) return <>—</>;
  return (
    <span
      className="text-black-600 underline underline-offset-2 cursor-pointer"
      onClick={(e) => {
        e.stopPropagation();
        router.push(`/projects/${projectId}/tasks/${id}`);
      }}
      title={`Open Task #${id}`}
    >
      #{id}
    </span>
  );
}

/** Cell link for Parent Task ID */
function ParentTaskIdCell({
  projectId,
  id,
}: {
  projectId: string;
  id?: string;
}) {
  const router = useRouter();
  if (!id) return <>—</>;
  return (
    <span
      className="text-black-600 underline underline-offset-2 cursor-pointer"
      onClick={(e) => {
        e.stopPropagation();
        router.push(`/projects/${projectId}/tasks/${id}`);
      }}
      title={`Open Parent Task #${id}`}
    >
      #{id}
    </span>
  );
}

/** Small action component that loads data via services and opens your HierarchyModal */
function HierarchyAction({ row, projectId }: { row: any; projectId: string }) {
  const router = useRouter();

  const taskId: string = String(row?.taskId ?? row?.id ?? "");
  const headerTitle: string = String(row?.taskName ?? row?.name ?? "");

  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const [task, setTask] = React.useState<any>(null);
  const [templateName, setTemplateName] = React.useState<string>("Issue");
  const [children, setChildren] = React.useState<any[]>([]);

  const loadHierarchy = React.useCallback(async () => {
    if (!taskId) return;

    setLoading(true);
    try {
      // 1) Task details to get parentTaskId & taskTypeId
      const t = await taskService.getTaskById(taskId);
      setTask(t);

      // 2) Template name using taskTypeId
      const templateId = String(t?.taskTypeId ?? row?.taskTypeId ?? "");
      if (templateId) {
        try {
          const tpl = await templateService.getById(templateId);
          const name = tpl?.templateName ?? "Issue";
          setTemplateName(name);
        } catch (e) {
          setTemplateName("Issue");
        }
      } else {
        setTemplateName("Issue");
      }

      // 3) Children of current task
      // If your backend expects parent *shortId*, prefer shortId here.
      const parentKeyForChildren = String(
        row?.shortId ?? t?.taskId ?? row?.taskId ?? row?.id ?? ""
      );
      try {
        const kids = await taskService.getChildrenByParentShortId(
          parentKeyForChildren
        );
        const mapped = (kids || []).map((k: any) => ({
          taskId: String(k?.taskId ?? k?.id ?? k?.shortId ?? ""),
          taskName: k?.taskName ?? k?.name ?? k?.title ?? "",
        }));
        setChildren(mapped);
      } catch {
        setChildren([]);
      }
    } catch (e: any) {
      // showToast?.("error", e?.message || "Failed to load hierarchy");
      const err = e as ApiError;
      showToast("error", formatErrorForToast(err, "Update failed"));
    } finally {
      setLoading(false);
    }
  }, [taskId, row?.taskTypeId, row?.shortId, row?.taskId, row?.id]);

  const onOpen = (e: React.MouseEvent) => {
    e.stopPropagation();
    setOpen(true);
    void loadHierarchy();
  };

  const modal = (
    <HierarchyModal
      onClose={() => setOpen(false)}
      currentTemplateName={loading ? "Loading…" : templateName}
      parentTaskId={task?.parentTaskId ?? row?.parentTaskId ?? null}
      current={{
        taskId,
        name: headerTitle,
        taskTypeId: String(task?.taskTypeId ?? row?.taskTypeId ?? ""),
      }}
      childrenList={children}
      go={(tid: string) => router.push(`/projects/${projectId}/tasks/${tid}`)}
    />
  );

  return (
    <>
      <Tooltip title={loading ? "Loading…" : "Hierarchy"}>
        <span>
          <GridActionsCellItem
            key={`hier-${taskId}`}
            icon={<GitBranch size={16} className="text-black" />}
            label="Hierarchy"
            onClick={onOpen}
            disabled={!taskId}
          />
        </span>
      </Tooltip>

      {/* Portal so the fixed modal overlays above MUI DataGrid */}
      {open && typeof window !== "undefined"
        ? createPortal(modal, document.body)
        : null}
    </>
  );
}

// simple in-memory cache per tab
// const _permCache = new Map<string, TaskActionsResponseDto>();
// const _key = (taskId: string, emp: string, role: string) =>
//   `${taskId}::${emp}::${role}`;
// ⬆️ REPLACE THIS PART in your file (where you currently have `_permCache` and `_key`)

// simple in-memory cache per tab (REPLACED with timestamped cache)
const _permCache = new Map<
  string,
  { value: TaskActionsResponseDto; ts: number }
>();
const _inflight = new Map<string, Promise<TaskActionsResponseDto>>();

// Tune TTL as needed
const PERM_TTL_MS = 5 * 60 * 1000; // 5 minutes

const _key = (taskId: string, emp: string, role: string) =>
  `${taskId}::${emp}::${role}`;

async function getPermissionsWithCache(
  taskId: string,
  employeeId: string,
  systemRoleName: string
): Promise<TaskActionsResponseDto> {
  const key = _key(taskId, employeeId, systemRoleName);
  const now = Date.now();

  // Serve fresh cache
  const cached = _permCache.get(key);
  if (cached && now - cached.ts < PERM_TTL_MS) {
    return cached.value;
  }

  // De-dup concurrent calls for the same key
  const inflight = _inflight.get(key);
  if (inflight) return inflight;

  // Make the call once
  const p = taskService
    .getTaskActions(taskId, employeeId, systemRoleName)
    .then((res) => {
      const normalized = {
        canEdit: !!res?.canEdit,
        canDelete: !!res?.canDelete,
      };
      _permCache.set(key, { value: normalized, ts: Date.now() });
      _inflight.delete(key);
      return normalized;
    })
    .catch((err) => {
      _inflight.delete(key);
      throw err;
    });

  _inflight.set(key, p);
  return p;
}

// function useTaskActionsLocal(
//   taskId: string | undefined,
//   employeeId: string,
//   systemRoleName: string
// ) {
//   const [state, setState] = React.useState<{
//     loading: boolean;
//     canEdit: boolean;
//     canDelete: boolean;
//   }>({ loading: !!taskId, canEdit: false, canDelete: false });

//   React.useEffect(() => {
//     let alive = true;
//     if (!taskId) {
//       setState({ loading: false, canEdit: false, canDelete: false });
//       return;
//     }

//     const key = _key(taskId, employeeId, systemRoleName);
//     const cached = _permCache.get(key);
//     if (cached) {
//       setState({ loading: false, ...cached });
//       return;
//     }

//     (async () => {
//       setState((s) => ({ ...s, loading: true }));
//       try {
//         const res = await taskService.getTaskActions(
//           taskId,
//           employeeId,
//           systemRoleName
//         );
//         if (!alive) return;
//         const normalized = {
//           canEdit: !!res?.canEdit,
//           canDelete: !!res?.canDelete,
//         };
//         _permCache.set(key, normalized);
//         setState({ loading: false, ...normalized });
//       } catch (e) {
//         if (!alive) return;
//         setState({ loading: false, canEdit: false, canDelete: false });
//       }
//     })();

//     return () => {
//       alive = false;
//     };
//   }, [taskId, employeeId, systemRoleName]);

//   return state; // { loading, canEdit, canDelete }
// }

// ⬇️ REPLACE your current `useTaskActionsLocal` implementation with this

function useTaskActionsLocal(
  taskId: string | undefined,
  employeeId: string,
  systemRoleName: string
) {
  const [state, setState] = React.useState<{
    loading: boolean;
    canEdit: boolean;
    canDelete: boolean;
  }>({ loading: !!taskId, canEdit: false, canDelete: false });

  React.useEffect(() => {
    let alive = true;

    if (!taskId) {
      setState({ loading: false, canEdit: false, canDelete: false });
      return;
    }

    setState((s) => ({ ...s, loading: true }));

    getPermissionsWithCache(taskId, employeeId, systemRoleName)
      .then((data) => {
        if (!alive) return;
        setState({ loading: false, ...data });
      })
      .catch(() => {
        if (!alive) return;
        setState({ loading: false, canEdit: false, canDelete: false });
      });

    return () => {
      alive = false;
    };
  }, [taskId, employeeId, systemRoleName]);

  return state; // { loading, canEdit, canDelete }
}

// ⬆️ ADD THIS BLOCK NEAR THE TOP (below imports), BEFORE `export const taskColumns = ...`

type PermissionItemProps = {
  taskId: string;
  employeeId: string;
  systemRoleName: string;
  projectId: string;
  row?: any;
  onDeletedRow?: (id: string) => void | Promise<void>;
};

const EditItem: React.FC<Omit<PermissionItemProps, "row" | "onDeletedRow">> = ({
  taskId,
  employeeId,
  systemRoleName,
  projectId,
}) => {
  const { loading, canEdit } = useTaskActionsLocal(
    taskId,
    employeeId,
    systemRoleName
  );
  const disabled = !taskId || loading || !canEdit;

  if (loading || !canEdit) return null;

  return (
    <Tooltip title={loading ? "Checking permissions…" : "Edit"}>
      <span>
        <GridActionsCellItem
          icon={
            <EditIcon
              size={16}
              className={disabled ? "text-gray-400" : "text-black"}
            />
          }
          label="Edit"
          disabled={disabled}
          onClick={(e) => {
            e.stopPropagation();
            try {
              sessionStorage.setItem("projectId", String(projectId));
            } catch {}
            window.location.href = `/tasks/editTask/${taskId}`;
          }}
        />
      </span>
    </Tooltip>
  );
};

const DeleteItem: React.FC<PermissionItemProps> = ({
  taskId,
  employeeId,
  systemRoleName,
  projectId,
  row,
  onDeletedRow,
}) => {
  const { loading, canDelete } = useTaskActionsLocal(
    taskId,
    employeeId,
    systemRoleName
  );
  const disabled = !taskId || loading || !canDelete;

  if (loading || !canDelete) return null;

  return (
    <DeleteTaskModal
      row={row}
      projectId={projectId}
      onDeleted={async (deletedId) => {
        if (typeof onDeletedRow === "function") await onDeletedRow(deletedId);
      }}
    />
  );
};

/** CLEAN Task Columns */
// export const taskColumns = (
//   projectId: string,
//   currentUser: { employeeId: string; systemRoleName: string },
//   onDeletedRow?: (taskId: string) => void | Promise<void> // callback from page
// ): GridColDef[] => {
//   return [
//     {
//       field: "taskId",
//       headerName: "Task ID",
//       width: 150,
//       renderCell: (params) => (
//         <TaskIdCell projectId={projectId} id={params.value} />
//       ),
//     },
//     { field: "taskName", headerName: "Task Name", width: 220, editable: true },
//     { field: "taskTypeName", headerName: "Task Type", width: 200 },
//     {
//       field: "parentTaskId",
//       headerName: "Parent Task",
//       width: 200,
//       renderCell: (params) => (
//         <ParentTaskIdCell projectId={projectId} id={params.value} />
//       ),
//     },
//     // { field: "plannedEndDate", headerName: "Planned End Date", width: 180 },
//     {
//       field: "plannedEndDate",
//       headerName: "Planned End Date",
//       width: 180,
//       renderCell: (params) => <FormattedDateCell value={params.value} />,
//     },
//     { field: "assignedTo", headerName: "Assigned To", width: 220 },
//     { field: "priority", headerName: "Priority", width: 150 },
//     // { field: "taskStatus", headerName: "Status", width: 180 },
//     {
//       field: "taskStatus",
//       headerName: "Status",
//       width: 180,
//       renderCell: (params) => {
//         const label = String(params.value ?? "").trim();
//         return (
//           <span
//             className={[
//               "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold",
//               getStatusClasses(label),
//             ].join(" ")}
//             title={label || "Status"}
//           >
//             {label || "—"}
//           </span>
//         );
//       },
//     },

//     {
//       field: "actions",
//       headerName: "Actions",
//       type: "actions",
//       flex: 1,
//       align: "center",
//       headerAlign: "center",
//       // getActions: (params) => {
//       //   const taskId = params.row?.taskId ?? params.id;
//       //   const { employeeId, systemRoleName } = currentUser;

//       //   // const edit = (
//       //   //   <Tooltip title="Edit" key="edit">
//       //   //     <GridActionsCellItem
//       //   //       icon={<EditIcon size={16} className="text-black" />}
//       //   //       label="Edit"
//       //   //       onClick={(e) => {
//       //   //         e.stopPropagation();

//       //   //         try {
//       //   //           sessionStorage.setItem("projectId", String(projectId));
//       //   //         } catch {}

//       //   //         window.location.href = `/tasks/editTask/${taskId}`;
//       //   //       }}
//       //   //     />
//       //   //   </Tooltip>
//       //   // );
//       //   const EditItem = () => {
//       //     const tId = String(params.row?.taskId ?? params.id ?? "");
//       //     const { loading, canEdit } = useTaskActionsLocal(
//       //       tId,
//       //       employeeId,
//       //       systemRoleName
//       //     );
//       //     const disabled = !tId || loading || !canEdit;

//       //     if (loading) return null;
//       //     if (!canEdit) return null;

//       //     return (
//       //       <Tooltip
//       //         title={
//       //           loading
//       //             ? "Checking permissions…"
//       //             : canEdit
//       //             ? "Edit"
//       //             : "No permission to edit"
//       //         }
//       //       >
//       //         <span>
//       //           <GridActionsCellItem
//       //             icon={
//       //               <EditIcon
//       //                 size={16}
//       //                 className={disabled ? "text-gray-400" : "text-black"}
//       //               />
//       //             }
//       //             label="Edit"
//       //             disabled={disabled}
//       //             onClick={(e) => {
//       //               e.stopPropagation();
//       //               try {
//       //                 sessionStorage.setItem("projectId", String(projectId));
//       //               } catch {}
//       //               window.location.href = `/tasks/editTask/${tId}`;
//       //             }}
//       //           />
//       //         </span>
//       //       </Tooltip>
//       //     );
//       //   };

//       //   const edit = <EditItem key={`edit-${taskId}`} />;

//       //   const hierarchy = (
//       //     <HierarchyAction
//       //       key="hierarchy"
//       //       row={params.row}
//       //       projectId={projectId}
//       //     />
//       //   );

//       //   // const del = (
//       //   //   <DeleteTaskModal
//       //   //     key="delete"
//       //   //     row={params.row}
//       //   //     projectId={projectId}
//       //   //     onDeleted={async (deletedId) => {
//       //   //       if (typeof onDeletedRow === "function") {
//       //   //         await onDeletedRow(deletedId); // e.g., refetch or remove from state
//       //   //       }
//       //   //     }}
//       //   //   />
//       //   // );
//       //   const DeleteItem = () => {
//       //     const tId = String(params.row?.taskId ?? params.id ?? "");
//       //     const { loading, canDelete } = useTaskActionsLocal(
//       //       tId,
//       //       employeeId,
//       //       systemRoleName
//       //     );
//       //     const disabled = !tId || loading || !canDelete;

//       //     if (loading) return null;
//       //     if (!canDelete) return null;

//       //     // If your DeleteTaskModal cannot be disabled, show a disabled icon instead.
//       //     if (disabled) {
//       //       return (
//       //         <Tooltip
//       //           title={
//       //             loading ? "Checking permissions…" : "No permission to delete"
//       //           }
//       //         >
//       //           <span>
//       //             <GridActionsCellItem
//       //               icon={<Trash2 size={16} className="text-gray-400" />}
//       //               label="Delete"
//       //               disabled={disabled}
//       //               onClick={(e) => {
//       //                 e.stopPropagation(); // ✅ don’t let grid eat the click
//       //                 if (!disabled) open(); // ✅ open immediately when allowed
//       //               }}
//       //             />
//       //           </span>
//       //         </Tooltip>
//       //       );
//       //     }

//       //     // Allowed: render your modal trigger as-is
//       //     return (
//       //       <DeleteTaskModal
//       //         row={params.row}
//       //         projectId={projectId}
//       //         onDeleted={async (deletedId) => {
//       //           if (typeof onDeletedRow === "function") {
//       //             await onDeletedRow(deletedId);
//       //           }
//       //         }}
//       //       />
//       //     );
//       //   };

//       //   const del = <DeleteItem key={`delete-${taskId}`} />;

//       //   return [edit, hierarchy, del].filter(Boolean) as any;
//       // },
//       // ⬇️ INSIDE your `taskColumns(...).getActions = (params) => { ... }`

//       getActions: (params) => {
//         const taskId = String(params.row?.taskId ?? params.id ?? "");
//         const { employeeId, systemRoleName } = currentUser;

//         const edit = (
//           <EditItem
//             key={`edit-${taskId}`}
//             taskId={taskId}
//             employeeId={employeeId}
//             systemRoleName={systemRoleName}
//             projectId={projectId}
//           />
//         );

//         const hierarchy = (
//           <HierarchyAction
//             key={`hierarchy-${taskId}`}
//             row={params.row}
//             projectId={projectId}
//           />
//         );

//         const del = (
//           <DeleteItem
//             key={`delete-${taskId}`}
//             taskId={taskId}
//             row={params.row}
//             employeeId={employeeId}
//             systemRoleName={systemRoleName}
//             projectId={projectId}
//             onDeletedRow={onDeletedRow}
//           />
//         );

//         return [edit, hierarchy, del].filter(Boolean) as any;
//       },
//     },
//   ];
// };

export const taskColumns = (
  projectId: string,
  // currentUser: { employeeId: string; systemRoleName: string },
  
  currentUser?: { employeeId: string; systemRoleName: string },
  onDeletedRow?: (taskId: string) => void | Promise<void> // callback from page
): GridColDef[] => {
  return [
    {
      field: "taskId",
      headerName: "Task ID",
      width: 150,
      renderCell: (params) => (
        <TaskIdCell projectId={projectId} id={String(params.value ?? "")} />
      ),
    },
    { field: "taskName", headerName: "Task Name", width: 220, editable: true },
    { field: "taskTypeName", headerName: "Task Type", width: 200 },
    {
      field: "parentTaskId",
      headerName: "Parent Task",
      width: 200,
      renderCell: (params) => (
        <ParentTaskIdCell projectId={projectId} id={params.value} />
      ),
    },
    // { field: "plannedEndDate", headerName: "Planned End Date", width: 180 },
    // {
    //   field: "plannedEndDate",
    //   headerName: "Planned End Date",
    //   width: 180,
    //   renderCell: (params) => <FormattedDateCell value={params.value} />,
    // },
//     {
//   field: "plannedEndDate",
//   headerName: "Planned End Date",
//   width: 180,
//   renderCell: (params) => {
//     const v = params.value;

//     // ✅ Guard invalid / empty values
//     if (!v || typeof v !== "string" || !v.trim()) {
//       return <span>—</span>;
//     }

//     return <FormattedDateCell value={v} />;
//   },
// },
{
  field: "plannedEndDate",
  headerName: "Planned End Date",
  width: 180,
  renderCell: (params) => {
  const v = params.value;

  if (
    v === null ||
    v === undefined ||
    typeof v !== "string" ||
    !v.trim()
  ) {
    return <span>—</span>;
  }

  return <FormattedDateCell value={v} />;
},
  // renderCell: (params) => {
  //   const v = params.value;

  //   // ✅ HARD GUARD — do not call utils if value is invalid
  //   if (v === null || v === undefined) return <span>—</span>;
  //   if (typeof v !== "string") return <span>—</span>;
  //   if (!v.trim()) return <span>—</span>;

  //   return <FormattedDateCell value={v} />;
  // },
},

    { field: "assignedTo", headerName: "AssignedTo", width: 220 },
    { field: "priority", headerName: "Priority", width: 150 },
    {
      field: "taskStatus",
      headerName: "Status",
      width: 180,
      renderCell: (params) => {
        const label = String(params.value ?? "").trim();
        return (
          <span
            className={[
              "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold",
              getStatusClasses(label),
            ].join(" ")}
            title={label || "Status"}
          >
            {label || "—"}
          </span>
        );
      },
    },
    {
      field: "actions",
      headerName: "Actions",
      type: "actions",
      flex: 1,
      align: "center",
      headerAlign: "center",
      getActions: (params) => {
        const taskId = String(params.row?.taskId ?? params.id ?? "");
        // const { employeeId, systemRoleName } = currentUser;

        if (!currentUser) return [];

const { employeeId, systemRoleName } = currentUser;

        const edit = (
          <EditItem
            key={`edit-${taskId}`}
            taskId={taskId}
            employeeId={employeeId}
            systemRoleName={systemRoleName}
            projectId={projectId}
          />
        );

        const hierarchy = (
          <HierarchyAction
            key={`hierarchy-${taskId}`}
            row={params.row}
            projectId={projectId}
          />
        );

        const del = (
          <DeleteItem
            key={`delete-${taskId}`}
            taskId={taskId}
            row={params.row}
            employeeId={employeeId}
            systemRoleName={systemRoleName}
            projectId={projectId}
            onDeletedRow={onDeletedRow}
          />
        );

        return [edit, hierarchy, del].filter(Boolean) as any;
      },
    },
  ];
};
