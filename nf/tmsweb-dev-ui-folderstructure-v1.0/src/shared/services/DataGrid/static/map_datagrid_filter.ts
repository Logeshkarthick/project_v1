import { GridFilterItem } from "@mui/x-data-grid";
import { FilterModel } from "./gridTypes";

export function mapDataGridFilter(
  items: GridFilterItem[],
): FilterModel | undefined {
  if (!items || items.length === 0) return undefined;

  const { field, operator, value } = items[0];

  if (!field || !operator) return undefined;

  return {
    field,
    operator, // IMPORTANT
    value,
  };
}
