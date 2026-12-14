// "use client";

// import React from "react";
// import {
//     GridFilterModel,
//     GridPaginationModel,
//     GridRowSelectionModel,
//     GridSortModel,
// } from "@mui/x-data-grid";
// import { UseQueryResult } from "@tanstack/react-query";
// import Filter from "@/shared/components/DataGrid/advance_filter/Filter";
// import ServerDataGrid from "@/shared/components/DataGrid/datagrid/ServerDataGrid";
// import { holidayColumns } from "../utils/HolidayColumn"; 
// import { GridFetchResponse } from "@/shared/services/DataGrid/static/gridTypes";

// interface HolidayPageProps {
//     data: GridFetchResponse;
//     isLoading: boolean;
//     isFetching: boolean;
//     error: UseQueryResult["error"];
//     paginationModel: GridPaginationModel;
//     setPaginationModel: (model: GridPaginationModel) => void;
//     sortModel: GridSortModel;
//     setSortModel: (model: GridSortModel) => void;
//     filterModel: GridFilterModel;
//     setFilterModel: (model: GridFilterModel) => void;
//     rowSelectionModel: GridRowSelectionModel;
//     handleCheckboxSelection: (selection: GridRowSelectionModel) => void;
//     filterType: string;
//     context: { role: string[] };
// }

// export default function HolidayDataGrid({
//     data,
//     isLoading,
//     isFetching,
//     error,
//     paginationModel,
//     setPaginationModel,
//     sortModel,
//     setSortModel,
//     filterModel,
//     setFilterModel,
//     rowSelectionModel,
//     handleCheckboxSelection,
//     filterType,
//     context,
// }: HolidayPageProps) {
//     const pageSizeOption: number[] = [10, 20];

//     return (
//         <div>


//             {error && <p style={{ color: "red" }}>Error loading users</p>}

//             <ServerDataGrid
//                 pageSizeOptions={pageSizeOption}
//                 columns={holidayColumns}
//                 rows={data?.data ?? []}
//                 rowCount={data?.totalCount ?? 0}
//                 loading={isLoading || isFetching}
//                 paginationModel={paginationModel}
//                 onPaginationChange={setPaginationModel}
//                 sortModel={sortModel}
//                 onSortChange={setSortModel}
//                 filterModel={filterModel}
//                 onFilterChange={setFilterModel}
//                 height={550}
//                 width="100%"
//                 mode={filterType as "normal" | "advance"}
//                 checkBoxSelection={true}
//                 rowSelectionModel={rowSelectionModel}
//                 onCheckboxSelection={handleCheckboxSelection}
//             />
//         </div>
//     );
// }



"use client";

import React, { useMemo, useState } from "react";

import {

    GridFilterModel,

    GridPaginationModel,

    GridRowSelectionModel,

    GridSortModel,

} from "@mui/x-data-grid";

import { UseQueryResult } from "@tanstack/react-query";

import ServerDataGrid from "@/shared/components/DataGrid/datagrid/ServerDataGrid";

import { holidayColumns } from "../utils/HolidayColumn";

import { GridFetchResponse } from "@/shared/services/DataGrid/static/gridTypes";

interface HolidayPageProps {

    data: GridFetchResponse;

    isLoading: boolean;

    isFetching: boolean;

    error: UseQueryResult["error"];

    paginationModel: GridPaginationModel;

    setPaginationModel: (model: GridPaginationModel) => void;

    sortModel: GridSortModel;

    setSortModel: (model: GridSortModel) => void;

    filterModel: GridFilterModel;

    setFilterModel: (model: GridFilterModel) => void;

    rowSelectionModel: GridRowSelectionModel;

    handleCheckboxSelection: (selection: GridRowSelectionModel) => void;

    filterType: string;

    context: { role: string[] };

}

export default function HolidayDataGrid({

    data,

    isLoading,

    isFetching,

    error,

    paginationModel,

    setPaginationModel,

    sortModel,

    setSortModel,

    filterModel,

    setFilterModel,

    rowSelectionModel,

    handleCheckboxSelection,

    filterType,

}: HolidayPageProps) {

    const pageSizeOption: number[] = [10, 20];

    /* ✅ Current year default */

    const currentYear = new Date().getFullYear().toString();

    const [selectedYear, setSelectedYear] = useState<string>(currentYear);

    /* ✅ Extract unique years from holidayDate */

    const years = useMemo(() => {

        const rows = data?.data ?? [];

        const uniqueYears = Array.from(

            new Set(

                rows.map((row: any) => {

                    const date = new Date(row.holidayDate);

                    return date.getFullYear();

                })

            )

        );

        return uniqueYears.sort((a: number, b: number) => b - a);

    }, [data]);

    /* ✅ Filter rows based on selected year */

    const filteredRows = useMemo(() => {

        return (data?.data ?? []).filter((row: any) => {

            const year = new Date(row.holidayDate).getFullYear();

            return year.toString() === selectedYear;

        });

    }, [data, selectedYear]);

    return (
        <div>

            {/* Page Title */}
            <div style={{ marginBottom: "16px" }}>
                <h1

                    style={{

                        fontSize: "24px",

                        fontWeight: 600,

                        margin: 0,

                        color: "black",

                    }}
                >

                    Holiday Configuration
                </h1>
                <hr

                    style={{

                        marginTop: "8px",

                        border: "none",

                        borderTop: "1px solid #ddd",

                    }}

                />
            </div>

            {/* Section Title */}
            <div style={{ marginBottom: "16px" }}>
                <h2

                    style={{

                        fontSize: "18px",

                        fontWeight: 500,

                        margin: 0,

                        color: "black",

                    }}
                >

                    Holiday
                </h2>
            </div>

            {/* ✅ Year Filter */}
            <div style={{ marginBottom: "12px" }}>
                <select

                    value={selectedYear}

                    onChange={(e) => setSelectedYear(e.target.value)}

                    style={{

                        padding: "6px 10px",

                        borderRadius: "6px",

                        border: "1px solid #ccc",

                        fontSize: "14px",

                        color: "black",

                    }}
                >

                    {years.map((year) => (
                        <option key={year} value={year}>

                            {year}
                        </option>

                    ))}
                </select>
            </div>

            {error && (
                <p style={{ color: "red" }}>Error loading holidays</p>

            )}

            {/* DataGrid */}
            <ServerDataGrid

                pageSizeOptions={pageSizeOption}

                columns={holidayColumns}

                rows={filteredRows}

                rowCount={filteredRows.length}

                loading={isLoading || isFetching}

                paginationModel={paginationModel}

                onPaginationChange={setPaginationModel}

                sortModel={sortModel}

                onSortChange={setSortModel}

                filterModel={filterModel}

                onFilterChange={setFilterModel}

                height={550}

                width="100%"

                mode={filterType as "normal" | "advance"}

                checkBoxSelection={false}

                rowSelectionModel={rowSelectionModel}

                onCheckboxSelection={handleCheckboxSelection}

            />
        </div>

    );

}
