import { getGridFieldClient } from "@/shared/services/DataGrid/fetcher/getGridFieldClient";
import { AccessContext } from "@/shared/services/DataGrid/static/gridTypes";
import { useQuery } from "@tanstack/react-query";

export function useGridField(
  service: string,
  field: string,
  context: AccessContext,
) {
  return useQuery({
    queryKey: ["user-field", service, field, context],
    queryFn: () => getGridFieldClient(service, field, context),
    placeholderData: (prev) => prev,
    staleTime: 1000 * 10,
  });
}
