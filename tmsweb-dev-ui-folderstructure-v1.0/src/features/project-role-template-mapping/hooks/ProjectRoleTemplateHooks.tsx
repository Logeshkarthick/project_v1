// "use client";
// import { useState, useEffect, useMemo, useCallback } from "react";
// import { useSelector } from "react-redux";
// import { RootState } from "../../redux/store";
// import { mapDataGridFilter } from "@/shared/services/DataGrid/static/map_datagrid_filter"; 
// import { useGridClient } from "@/shared/hooks/DataGrid/useGridClient"; 
// import { decryptData } from "@/utils/crypto";
// import { getPermissionsByEmployeeId } from "@/features/project-role-template-mapping/services/ProjectRoleTemplateServices";
// import { GridRowSelectionModel } from "@mui/x-data-grid";
// const EMPTY_ROWS: any[] = [];
// const EMPTY_FILTER_MODEL = { items: [] };
// const EMPTY_SORT_MODEL: any[] = [];
// const EMPTY_PERMISSIONS: string[] = [];
// export const useProjectRoleTemplate = () => {
//     console.log("Hoooo")
//     const [paginationModel, setPaginationModel] = useState({
//         page: 0,
//         pageSize: 5,
//     });
//     const [sortModel, setSortModel] = useState(EMPTY_SORT_MODEL);
//     const [filterModel, setFilterModel] = useState(EMPTY_FILTER_MODEL);
//     const [selectedRowIds, setSelectedRowIds] = useState<GridRowSelectionModel>({
//         type: "include",
//         ids: new Set(),
//     });
//     const [bulkAddOpen, setBulkAddOpen] = useState(false);
//     const [copyModalOpen, setCopyModalOpen] = useState(false);
//     const [selectedRow, setSelectedRow] = useState<any | null>(null);
//     const [permissions, setPermissions] = useState<string[]>(EMPTY_PERMISSIONS);
//     const [permissionLoading, setPermissionLoading] = useState(true);
//     const filterType = useSelector(
//         (state: RootState) => state.datagrid.filterType
//     );
//     const mode = filterType === "advance" ? "advance" : "normal";
//     const filter = useMemo(() => {
//         return mode === "normal"
//             ? mapDataGridFilter(filterModel.items)
//             : undefined;
//     }, [filterModel.items, mode]);
//     const { data, isLoading, isFetching, error } = useGridClient({
//         service: "projectRoleTemplateMapping",
//         request: {},
//         role: "projectrole-service-R1",
//         context:"internal",
//         page: paginationModel.page + 1,
//         size: paginationModel.pageSize,
//         sort: sortModel,
//         mode,
//         filter,
        
//     });
//     const rows = useMemo(() => {

//         const rawRows = data?.data ?? EMPTY_ROWS;

//         const seen = new Set();

//         return rawRows

//             .map((row: any) => ({

//                 ...row,

//                 projectRoleId: row.id,  // copies id into projectRoleId

//             }))

//             .filter((row: any) => {

//                 if (!row || !row.id) return false;  // filters out if no id

//                 if (seen.has(row.id)) return false;

//                 seen.add(row.id);

//                 return true;

//             });

//     }, [data]);

//     const total = data?.totalCount ?? 0;
//     useEffect(() => {

//         const fetchPermissions = async () => {

//             try {

//                 const encryptedEmployeeId = sessionStorage.getItem("employeeId");

//                 console.log("1. encryptedEmployeeId:", encryptedEmployeeId);  // ✅ add

//                 if (!encryptedEmployeeId) {

//                     console.log("❌ No employeeId found in sessionStorage");  // ✅ add

//                     return;

//                 }

//                 const decryptedEmployeeId = await decryptData(encryptedEmployeeId);

//                 console.log("2. decryptedEmployeeId:", decryptedEmployeeId);  // ✅ add

//                 const res = await getPermissionsByEmployeeId(decryptedEmployeeId);

//                 console.log("3. permissions from API:", res);  // ✅ add

//                 setPermissions(res || []);

//                 console.log("4. permissions set to state:", res || []);  // ✅ add

//             } catch (e) {

//                 console.error("❌ fetchPermissions error:", e);  // ✅ add

//             } finally {

//                 setPermissionLoading(false);

//             }

//         };

//         fetchPermissions();

//     }, []);

//     const handleCopy = useCallback((row: any) => {
//         setSelectedRow(row);
//         setCopyModalOpen(true);
//     }, []);
//     const handleCloseCopy = useCallback(() => {
//         setSelectedRow(null);
//         setCopyModalOpen(false);
//     }, []);
//     const permissionFlags = {
//         canCreate: permissions.includes("Create Project role template mapping"),
//         canBulkAdd: permissions.includes(
//             "Bulk add / remove templates to the project role"
//         ),
//         canViewAuditLogs: permissions.includes(
//             "View Project role template mapping audit logs"
//         ),
//         canView: permissions.includes("View Project role template mapping"),
//     };
//     return {
//         rows,
//         total,
//         error,
//         isLoading,
//         isFetching,
//         permissionLoading,
//         paginationModel,
//         setPaginationModel,
//         sortModel,
//         setSortModel,
//         filterModel,
//         setFilterModel,
//         selectedRowIds,
//         setSelectedRowIds,
//         bulkAddOpen,
//         setBulkAddOpen,
//         copyModalOpen,
//         handleCopy,
//         handleCloseCopy,
//         permissions:permissionFlags,
//         permissionsList: permissions
//     };
// };


// src/features/project-role-template-mapping/hooks/useProjectRoleTemplateDatagrid.ts

// "use client";

// import { useState, useEffect, useMemo, useCallback } from "react";

// import { useSelector } from "react-redux";

// import { RootState } from "@/redux/store";

// import { mapDataGridFilter } from "@/shared/services/DataGrid/static/map_datagrid_filter";

// import { useGridClient } from "@/shared/hooks/DataGrid/useGridClient";

// import { decryptData } from "@/utils/crypto";

// import { getPermissionsByEmployeeId } from "@/features/project-role-template-mapping/services/ProjectRoleTemplateServices";

// import { GridRowSelectionModel } from "@mui/x-data-grid";

// const EMPTY_ROWS: any[] = [];

// const EMPTY_FILTER_MODEL = { items: [] };

// const EMPTY_SORT_MODEL: any[] = [];

// const EMPTY_PERMISSIONS: string[] = [];

// export const useProjectRoleTemplateDatagrid = () => {

//     console.log("🔥 useProjectRoleTemplateDatagrid hook called");

//     const [paginationModel, setPaginationModel] = useState({

//         page: 0,

//         pageSize: 5,

//     });

//     const [sortModel, setSortModel] = useState(EMPTY_SORT_MODEL);

//     const [filterModel, setFilterModel] = useState(EMPTY_FILTER_MODEL);

//     const [selectedRowIds, setSelectedRowIds] = useState<GridRowSelectionModel>({

//         type: "include",

//         ids: new Set(),

//     });

//     const [copyModalOpen, setCopyModalOpen] = useState(false);

//     const [selectedRow, setSelectedRow] = useState<any | null>(null);

//     const [permissions, setPermissions] = useState<string[]>(EMPTY_PERMISSIONS);

//     const [permissionLoading, setPermissionLoading] = useState(true);

//     const filterType = useSelector(

//         (state: RootState) => state.datagrid.filterType

//     );

//     const mode = filterType === "advance" ? "advance" : "normal";

//     const filter = useMemo(() => {

//         return mode === "normal"

//             ? mapDataGridFilter(filterModel.items)

//             : undefined;

//     }, [filterModel.items, mode]);

//     const { data, isLoading, isFetching, error } = useGridClient({

//         service: "projectRoleTemplateMapping",

//         request: {},

//         role: "projectrole-service-R1",

//         context: { role:[]},

//         page: paginationModel.page + 1,

//         size: paginationModel.pageSize,

//         sort: sortModel,

//         mode,

//         filter,

//     });

//     const rows = useMemo(() => {

//         const rawRows = data?.data ?? EMPTY_ROWS;

//         const seen = new Set();

//         return rawRows

//             .map((row: any) => ({

//                 ...row,

//                 projectRoleId: row.id,

//             }))

//             .filter((row: any) => {

//                 if (!row || !row.id) return false;

//                 if (seen.has(row.id)) return false;

//                 seen.add(row.id);

//                 return true;

//             });

//     }, [data]);

//     const total = data?.totalCount ?? 0;

//     useEffect(() => {

//         const fetchPermissions = async () => {

//             console.log("🔥 fetchPermissions called");

//             try {

//                 const encryptedEmployeeId = sessionStorage.getItem("employeeId");

//                 console.log("1. encryptedEmployeeId:", encryptedEmployeeId);

//                 if (!encryptedEmployeeId) {

//                     console.log("❌ No employeeId in sessionStorage");

//                     return;

//                 }

//                 const decryptedEmployeeId = await decryptData(encryptedEmployeeId);

//                 console.log("2. decryptedEmployeeId:", decryptedEmployeeId);

//                 const res = await getPermissionsByEmployeeId(decryptedEmployeeId);

//                 console.log("3. permissions from API:", res);

//                 setPermissions(res || []);

//             } catch (e) {

//                 console.error("❌ fetchPermissions error:", e);

//             } finally {

//                 setPermissionLoading(false);

//             }

//         };

//         fetchPermissions();

//     }, []);

//     const handleCopy = useCallback((row: any) => {

//         setSelectedRow(row);

//         setCopyModalOpen(true);

//     }, []);

//     const handleCloseCopy = useCallback(() => {

//         setSelectedRow(null);

//         setCopyModalOpen(false);

//     }, []);

//     return {

//         rows,

//         total,

//         error,

//         isLoading,

//         isFetching,

//         permissionLoading,

//         paginationModel,

//         setPaginationModel,

//         sortModel,

//         setSortModel,

//         filterModel,

//         setFilterModel,

//         selectedRowIds,

//         setSelectedRowIds,

//         copyModalOpen,

//         selectedRow,

//         handleCopy,

//         handleCloseCopy,

//         permissionsList: permissions,

//     };

// };





"use client";
import { useState, useEffect, useMemo, useCallback } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { mapDataGridFilter } from "@/shared/services/DataGrid/static/map_datagrid_filter";
import { useGridClient } from "@/shared/hooks/DataGrid/useGridClient";
import { decryptData } from "@/utils/crypto";
import { getPermissionsByEmployeeId } from "@/features/project-role-template-mapping/services/ProjectRoleTemplateServices";
import { GridRowSelectionModel, GridSortModel, GridFilterModel, GridPaginationModel } from "@mui/x-data-grid";
import { ProjectRoleRow } from "../utils/ProjectRoleColumn";
const EMPTY_PERMISSIONS: string[] = [];
const EMPTY_ROWS: ProjectRoleRow[] = [];
const EMPTY_FILTER_MODEL: GridFilterModel = { items: [] };
const EMPTY_SORT_MODEL: GridSortModel = [];
const GRID_REQUEST = {};
const PERM_CACHE_KEY = "prtm_permissions_cache";
const PERM_CACHE_TTL = 5 * 60 * 1000;
function getCachedPermissions(): string[] | null {
    try {
        const raw = sessionStorage.getItem(PERM_CACHE_KEY);
        if (!raw) return null;
        const { permissions, timestamp } = JSON.parse(raw);
        if (Date.now() - timestamp > PERM_CACHE_TTL) {
            sessionStorage.removeItem(PERM_CACHE_KEY);
            return null;
        }
        return permissions;
    } catch {
        return null;
    }
}
function setCachedPermissions(permissions: string[]) {
    try {
        sessionStorage.setItem(
            PERM_CACHE_KEY,
            JSON.stringify({ permissions, timestamp: Date.now() })
        );
    } catch { }
}
export const useProjectRoleTemplateDatagrid = () => {
    console.log("🔥 useProjectRoleTemplateDatagrid called");
    const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
        page: 0,
        pageSize: 5,
    });
    const [sortModel, setSortModel] = useState<GridSortModel>(EMPTY_SORT_MODEL);
    const [filterModel, setFilterModel] = useState<GridFilterModel>(EMPTY_FILTER_MODEL);
    const [selectedRowIds, setSelectedRowIds] = useState<GridRowSelectionModel>({
        type: "include",
        ids: new Set(),
    });
    const [bulkAddOpen, setBulkAddOpen] = useState(false);
    const [copyModalOpen, setCopyModalOpen] = useState(false);
    const [selectedRow, setSelectedRow] = useState<ProjectRoleRow | null>(null);
    const [permissions, setPermissions] = useState<string[]>(
        () => getCachedPermissions() ?? EMPTY_PERMISSIONS  // ✅ start with cache
    );
    const [permissionLoading, setPermissionLoading] = useState(true);
    const filterType = useSelector(
        (state: RootState) => state.datagrid.filterType
    );
    const mode = filterType === "advance" ? "advance" : "normal";
    const filter = useMemo(
        () => (mode === "normal" ? mapDataGridFilter(filterModel.items) : undefined),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [JSON.stringify(filterModel.items), mode]
    );
    const advanceFilter = useMemo(
        () => (mode === "advance" ? {} : undefined),
        [mode]
    );
    const { data, isLoading, isFetching, error } = useGridClient({
        service: "projectRoleTemplateMapping",
        request: GRID_REQUEST,
        role: "projectrole-service-R1",
        context: { role: [] },   // ✅ matching old container
        page: paginationModel.page + 1,
        size: paginationModel.pageSize,
        sort: sortModel,
        mode,
        filter,
        advanceFilter,
    });
    const rawRows: ProjectRoleRow[] = data?.data ?? EMPTY_ROWS;
    const rows = useMemo(() => {
        if (!Array.isArray(rawRows)) return [];
        const seen = new Set<string | number>();
        return rawRows
            .map((row) => ({
                ...row,
                projectRoleId: row.id,
            }))
            .filter((row) => {
                if (!row || !row.id) return false;
                if ("hierarchyId" in row && !row.hierarchyId) return false;
                if (seen.has(row.id)) return false;
                seen.add(row.id);
                return true;
            });
    }, [rawRows]);
    const total: number = data?.totalCount ?? 0;
    useEffect(() => {
        let cancelled = false;
        const fetchPermissions = async () => {
            try {
                const encryptedEmployeeId = sessionStorage.getItem("employeeId");
                console.log("1. encryptedEmployeeId:", encryptedEmployeeId);
                if (!encryptedEmployeeId) {
                    if (!cancelled) setPermissionLoading(false);
                    return;
                }
                const decryptedEmployeeId = await decryptData(encryptedEmployeeId);
                console.log("2. decryptedEmployeeId:", decryptedEmployeeId);
                if (!decryptedEmployeeId) {
                    if (!cancelled) setPermissionLoading(false);
                    return;
                }
                const res = await getPermissionsByEmployeeId(decryptedEmployeeId);
                console.log("3. permissions from API:", res);
                const perms: string[] = res || EMPTY_PERMISSIONS;
                if (!cancelled) {
                    setPermissions(perms);
                    setCachedPermissions(perms);
                }
            } catch (err) {
                console.error("Permission fetch failed", err);
            } finally {
                if (!cancelled) setPermissionLoading(false);
            }
        };
        fetchPermissions();
        return () => { cancelled = true; };
    }, []);
    const canCreate = permissions.includes("Create Project role template mapping");
    const canBulkAdd = permissions.includes("Bulk add / remove templates to the project role");
    const canViewAuditLogs = permissions.includes("View Project role template mapping audit logs");
    const canView = permissions.includes("View Project role template mapping");
    const handleCopy = useCallback((row: ProjectRoleRow) => {
        setSelectedRow(row);
        setCopyModalOpen(true);
    }, []);
    const handleCloseCopy = useCallback(() => {
        setSelectedRow(null);
        setCopyModalOpen(false);
    }, []);
    const handleBulkClose = useCallback(() => setBulkAddOpen(false), []);
    return {
        // grid
        rows,
        total,
        error,
        isLoading,
        isFetching,
        paginationModel,
        setPaginationModel,
        sortModel,
        setSortModel,
        filterModel,
        setFilterModel,
        selectedRowIds,
        setSelectedRowIds,
        // modals
        bulkAddOpen,
        setBulkAddOpen,
        copyModalOpen,
        selectedRow,
        handleCopy,
        handleCloseCopy,
        handleBulkClose,
        // permissions
        permissionLoading,
        permissionsList: permissions,
        canCreate,
        canBulkAdd,
        canViewAuditLogs,
        canView,
    };
};