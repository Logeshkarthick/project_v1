"use server";

import {
  GridFetchParams,
  GridFetchResponse,
  GridFilterItem,
  GridRequestBody,
} from "../static/gridTypes";

export async function getGridClient<T, TRequest = unknown>({
  service,
  request,
  role,
  context,
  page,
  size,
  sort = [],
  filter,
  mode,
  advanceFilter,
}: GridFetchParams<TRequest>): Promise<GridFetchResponse> {
  const baseUrl = "http://localhost:8018/v2/grid";

  const sortParam = sort.length > 0 ? `${sort[0].field},${sort[0].sort}` : "";

  let body: GridRequestBody<TRequest>;

  if (mode === "normal") {
    body = {
      service,
      request,
      role,
      context,
      page: page === 0 ? 1 : page,
      size,
      filter:
        filter?.value != null
          ? [
              {
                field: filter.field,
                operator: filter.operator,
                value: filter.value,
              },
            ]
          : null,
      sortBy: sortParam ? sortParam.split(",")[0] : null,
      sortOrder: sortParam ? sortParam.split(",")[1] : null,
    };
  } else {
    const filters: GridFilterItem[] = [];

    if (advanceFilter) {
      Object.entries(advanceFilter).forEach(([field, values]) => {
        if (Array.isArray(values)) {
          values.forEach((value) => {
            filters.push({
              field,
              operator: "equals",
              value,
            });
          });
        }
      });
    }

    body = {
      service,
      request,
      role,
      context,
      page: page === 0 ? 1 : page,
      size,
      filter: filters.length > 0 ? filters : null,
      sortBy: sortParam ? sortParam.split(",")[0] : null,
      sortOrder: sortParam ? sortParam.split(",")[1] : null,
    };
  }

  const res = await fetch(baseUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Grid API error");
  }

  return res.json();
}
