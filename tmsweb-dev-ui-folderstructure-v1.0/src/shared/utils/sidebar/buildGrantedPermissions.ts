import { PERMISSION_MAP } from "@/shared/components/Sidebar/PermissionMapper";

const normalize = (s: string) =>
  (s || "")
    .trim()
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/\s+/g, " ");

export const buildGrantedPermissions = (data: any): string[] => {
  const granted: string[] = [];

  const pushIfMapped = (permissionName: string, grantedFlag: boolean) => {
    if (!grantedFlag) return;

    const direct = PERMISSION_MAP[permissionName];
    if (direct) {
      granted.push(direct);
      return;
    }

    const normalizedKey = normalize(permissionName);
    const entry = Object.entries(PERMISSION_MAP).find(
      ([key]) => normalize(key) === normalizedKey
    );

    if (entry?.[1]) {
      granted.push(entry[1]);
    }
  };

  (data?.permissions || []).forEach((category: any) => {
    (category?.permissions || []).forEach((p: any) =>
      pushIfMapped(p.permissionName, p.granted)
    );

    (category?.subCategories || []).forEach((sub: any) => {
      (sub?.permissions || []).forEach((p: any) =>
        pushIfMapped(p.permissionName, p.granted)
      );
    });
  });

  return Array.from(new Set(granted));
};