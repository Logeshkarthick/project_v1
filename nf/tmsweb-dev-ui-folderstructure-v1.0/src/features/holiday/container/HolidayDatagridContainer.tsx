"use client";

import React, { useMemo } from "react";
import {
    GridFilterModel,
    GridRowSelectionModel,
    GridSortModel,
} from "@mui/x-data-grid";
import { GridPaginationModel } from "@mui/x-data-grid";
import { useSelector } from "react-redux";
import type { RootState } from "@/redux/store";
import { mapDataGridFilter } from "@/shared/services/DataGrid/static/map_datagrid_filter";
import HolidayDataGrid from "../component/HolidayDataGridComponent";
import { useGridClient } from "@/shared/hooks/DataGrid/useGridClient";
import { SortModel } from "@/shared/services/DataGrid/static/gridTypes";
import { convertGridSortToCustom } from "@/shared/services/DataGrid/static/map_datagrid_sort";

export default function HolidayDatagridContainer() {
    const [paginationModel, setPaginationModel] =
        React.useState<GridPaginationModel>({ page: 0, pageSize: 10 });
    const [sortModel, setSortModel] = React.useState<GridSortModel>([]);
    const [filterModel, setFilterModel] = React.useState<GridFilterModel>({
        items: [],
    });
    const [rowSelectionModel, setRowSelectionModel] =
        React.useState<GridRowSelectionModel>({
            type: "include",
            ids: new Set(),
        });

    const filterType = useSelector(
        (state: RootState) => state.datagrid.filterType,
    );
    const advanceFilterData = useSelector(
        (state: RootState) => state.datagrid.map,
    );

    const context = {  };
    const entity = "holiday-service";
    const request = { };
    const role = "holiday-service-R1";

    const page = paginationModel.page;
    const size = paginationModel.pageSize;
    const customSort: SortModel[] = useMemo(
        () => convertGridSortToCustom(sortModel),
        [sortModel],
    );
    const filter = useMemo(
        () => mapDataGridFilter(filterModel.items),
        [filterModel.items],
    );
    const mode = useMemo(
        () => (filterType === "advance" ? "advance" : "normal"),
        [filterType],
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

    const handleCheckboxSelection = (selection: GridRowSelectionModel) => {
        setRowSelectionModel(selection);
    };

    return (
        <HolidayDataGrid
            data={data ?? { data: [], totalCount: 0 }}
            isLoading={isLoading}
            isFetching={isFetching}
            error={error}
            paginationModel={paginationModel}
            setPaginationModel={setPaginationModel}
            sortModel={sortModel}
            setSortModel={setSortModel}
            filterModel={filterModel}
            setFilterModel={setFilterModel}
            rowSelectionModel={rowSelectionModel}
            handleCheckboxSelection={handleCheckboxSelection}
            filterType={filterType}
            context={context}
        />
    );
}
