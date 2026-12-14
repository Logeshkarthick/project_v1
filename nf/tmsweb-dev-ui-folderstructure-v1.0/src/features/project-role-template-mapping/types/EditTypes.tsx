

/* ================= TYPES ================= */

export type TemplateNode = {

    nodeId: string;

    templateId: string;

    name: string;

    children: TemplateNode[];

    triggerChildIssue?: boolean;

};

export type TemplateItem = {

    id: string;

    name: string;

};
