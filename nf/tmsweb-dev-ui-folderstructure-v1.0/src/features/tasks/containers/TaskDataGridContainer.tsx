"use client";

import React, { useMemo, useEffect, useState } from "react";
import {
  GridFilterModel,
  GridPaginationModel,
  GridRowSelectionModel,
  GridSortModel,
} from "@mui/x-data-grid";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { RootState } from "@/redux/store";
import { decryptData } from "@/utils/Crypto/crypto";
import { mapDataGridFilter } from "@/shared/services/DataGrid/static/map_datagrid_filter";
import { taskColumns } from "../utils/TaskFieldColumns";
import TaskDataGridComponent from "../components/TaskDataGridComponent";
import { useGridClient } from "@/shared/hooks/DataGrid/useGridClient";
import { convertGridSortToCustom } from "@/shared/services/DataGrid/static/map_datagrid_sort";
import { SortModel } from "@/shared/services/DataGrid/static/gridTypes";
import { inserTaskCountAction } from "@/redux/Features/tasks/taskSlice";
import { TaskCounts } from "../types/taskType";

export default function TaskDataGridContainer({
  projectId,
}: {
  projectId: string;
}) {
  const router = useRouter();

  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
    page: 0,
    pageSize: 7,
  });

  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [filterModel, setFilterModel] = useState<GridFilterModel>({
    items: [],
  });

  const [rowSelectionModel, setRowSelectionModel] =
    useState<GridRowSelectionModel>({
      type: "include",
      ids: new Set(),
    });

  const filterType = useSelector(
    (state: RootState) => state.datagrid.filterType
  );
  const advanceFilterData = useSelector(
    (state: RootState) => state.datagrid.map
  );

  const [currentEmpId, setCurrentEmpId] = useState("");
  const [systemRoleName, setSystemRoleName] = useState("");
  const dispatch = useDispatch();

  useEffect(() => {
    (async () => {
      if (typeof window === "undefined") return;

      setSystemRoleName(sessionStorage.getItem("systemRole") || "");

      const encryptedEmployeeId = sessionStorage.getItem("employeeId") || "";

      if (encryptedEmployeeId) {
        try {
          const decrypted = await decryptData(encryptedEmployeeId);
          setCurrentEmpId(decrypted || "unknown");
        } catch {
          setCurrentEmpId("unknown");
        }
      }
    })();
  }, []);

  const systemRole = sessionStorage.getItem("systemRole") ?? "";
  const context = { role: [systemRole] };
  const entity = "task-service";
  const request = {
    projectId: sessionStorage.getItem("projectId"),
    employeeId: currentEmpId,
  };
  const role = systemRole;

  const page = paginationModel.page;
  const size = paginationModel.pageSize;
  // const sort = "taskId";
  // const sortOrder = "desc";

  const customSort: SortModel[] = useMemo(
    () => convertGridSortToCustom(sortModel),
    [sortModel]
  );
  const filter = useMemo(
    () => mapDataGridFilter(filterModel.items),
    [filterModel.items]
  );
  const mode = useMemo(
    () => (filterType === "advance" ? "advance" : "normal"),
    [filterType]
  );

  const { data, isLoading, isFetching, error } = useGridClient({
    service: entity,
    request,
    role,
    context,
    page,
    size,
    sort: customSort,
    mode,
    filter: mode === "normal" ? filter : undefined,
    advanceFilter: mode === "advance" ? advanceFilterData : undefined,
  });
  console.log("DATA", data);
  // const response = data?.data[0];
  // Cast the response to your type
  const response = data?.data?.[0] as TaskCounts | undefined;

  useEffect(() => {
    if (response) {
      dispatch(
        inserTaskCountAction({
          taskCount: String(response.taskCount),
          subtaskCount: String(response.subTaskCount),
        })
      );
    }
  }, [response, dispatch]);

  console.log("Res", response);
  console.log("taskcount", response?.taskCount);
  console.log("subtask", response?.subTaskCount);

  const columns = useMemo(
    () =>
      taskColumns(
        projectId,
        { employeeId: currentEmpId, systemRoleName },
        async () => {
          router.refresh?.();
        }
      ),
    [projectId, currentEmpId, systemRoleName, router]
  );

  const empty =
    !isLoading &&
    !isFetching &&
    (data?.totalCount ?? 0) === 0 &&
    filterModel.items.length === 0;

  const handleCheckboxSelection = (selection: GridRowSelectionModel) => {
    setRowSelectionModel(selection);

    const ids = Array.isArray(selection)
      ? selection.map(String)
      : Array.from((selection as any)?.ids ?? []).map(String);

    sessionStorage.setItem("issuesCenter.selectedTaskIds", JSON.stringify(ids));

    window.dispatchEvent(new CustomEvent("issuesCenter:selectionChanged"));
  };

  return (
    <TaskDataGridComponent
      columns={columns}
      data={data}
      error={error}
      empty={empty}
      isLoading={isLoading}
      isFetching={isFetching}
      filterType={filterType}
      paginationModel={paginationModel}
      sortModel={sortModel}
      filterModel={filterModel}
      rowSelectionModel={rowSelectionModel}
      onPaginationChange={setPaginationModel}
      onSortChange={setSortModel}
      onFilterChange={setFilterModel}
      onCheckboxSelection={handleCheckboxSelection}
      context={context}
    />
  );
}
