
/* ================= TYPES ================= */

export interface HierarchyItem {

    id: string;

    name: string;

    triggerChildIssue: boolean;

    children: any[];

}

export interface Template {

    id: string;

    name: string;

}

export interface ProjectRole {

    id: string;

    projectName: string;

}

export type BulkAddModalProps = {

    open: boolean;

    onClose: () => void;

    existingTemplates?: any[];

    onSave: () => void;

};
