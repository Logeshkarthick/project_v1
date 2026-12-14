import { getGridClient } from "@/shared/services/DataGrid/fetcher/getGridClient";
import {
  AccessContext,
  FilterModel,
  GridMode,
  SortModel,
} from "@/shared/services/DataGrid/static/gridTypes";
import { useQuery } from "@tanstack/react-query";

interface GridFetchParams<TRequest = unknown> {
  service: string;
  request: TRequest;
  role: string;
  context?: AccessContext;
  page: number;
  size: number;
  sort?: readonly SortModel[];
  filter?: FilterModel;
  mode: GridMode;
  advanceFilter?: Record<string, unknown[]>;
}

export function useGridClient<T, TRequest = unknown>({
  service,
  request,
  role,
  context,
  page,
  size,
  sort = [],
  filter,
  mode = "normal",
  advanceFilter,
}: GridFetchParams<TRequest>) {
  return useQuery({
    queryKey: [
      service,
      request,
      role,
      context,
      page,
      size,
      sort,
      filter,
      mode,
      advanceFilter,
    ],
    queryFn: () =>
      getGridClient<T, TRequest>({
        service,
        request,
        role,
        context,
        page,
        size,
        sort,
        filter,
        mode,
        advanceFilter,
      }),
    placeholderData: (prev) => prev,
    staleTime: 1000 * 10,
  });
}
