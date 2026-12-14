export interface SortModel {
  field: string;
  sort: "asc" | "desc";
}

export interface FilterModel {
  field: string;
  operator: string;
  value?: string | number;
}

export interface AccessContext {
  role: string[];
}

export type GridMode = "normal" | "advance";

export interface GridFetchResponse<T = unknown> {
  data: T[];
  totalCount: number;
}

export type GridFilterItem = {
  field: string;
  operator: string;
  value: unknown;
};

export type GridRequestBody<TRequest> = {
  service: string;
  request: TRequest;
  role: string;
  context?: AccessContext;
  page: number;
  size: number;
  filter: GridFilterItem[] | null;
  sortBy: string | null;
  sortOrder: string | null;
};

export interface GridFetchParams<TRequest = unknown> {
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
