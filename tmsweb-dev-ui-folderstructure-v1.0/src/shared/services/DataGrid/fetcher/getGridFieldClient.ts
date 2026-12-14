import { AccessContext } from "../static/gridTypes";

export async function getGridFieldClient(
  service: string,
  field: string,
  context: AccessContext,
) {
  const url = `http://localhost:8018/v2/grid/advance`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      service,
      field,
      context,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("API-----ERROR");
  }

  const resData = await res.json();

  return resData;
}
