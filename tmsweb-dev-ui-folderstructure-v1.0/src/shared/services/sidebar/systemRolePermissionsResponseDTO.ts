export type PermissionDTO = {
    permissionId: string;
    permissionName: string;
    granted: boolean;
};

export type SubCategoryDTO = {
    subCategoryId: string | null;
    subCategoryName: string | null;
    permissions: PermissionDTO[];
};

export type PermissionCategoryDTO = {
    permissionCateogryId: string;
    permissionCateogryName: string;
    permissions: PermissionDTO[] | null;
    subCategories: SubCategoryDTO[] | null;
};

export type SystemRolePermissionsResponseDTO = {
    employeeId: string;
    roles: Record<string, string>;
    permissions: PermissionCategoryDTO[];
};