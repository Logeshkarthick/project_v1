import { GridSortModel } from "@mui/x-data-grid";
import { SortModel } from "./gridTypes";

export function convertGridSortToCustom(gridSort: GridSortModel): SortModel[] {
  return gridSort
    .filter((s): s is { field: string; sort: "asc" | "desc" } => !!s.sort) // type guard
    .map((s) => ({ field: s.field, sort: s.sort as "asc" | "desc" }));
}
