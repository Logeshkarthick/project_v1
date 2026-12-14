

/* ================= TYPES ================= */

import { ProjectRoleRow } from "../utils/ProjectRoleColumn"; 

export type ProjectRoleOption = {

    id?: string;

    _id?: string;

    projectRoleName?: string | null;

};

export type CopyTemplateProjectRoleProps = {

    open: boolean;

    onClose: () => void;

    sourceRow: ProjectRoleRow | null;

    onSuccess: () => void;

    existingRows: ProjectRoleRow[];

};
