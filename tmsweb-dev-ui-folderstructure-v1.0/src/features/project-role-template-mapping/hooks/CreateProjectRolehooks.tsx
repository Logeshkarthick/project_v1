'use client';

import { useState, useEffect } from 'react';

import { showToast } from '@/shared/Toast/toast';

import {

    getAllProjectRoles,

    getProjectDetailsByRoleId,

    getTemplatesByProjectRoleId,

    getAllTemplates,

    saveTemplateHierarchy,

    patchHierarchyToProjectRole,

    getEmployeeProjectMappingsByRoleId,

    getEmployeeById,

    getProjectByProjectId,

    deleteTemplateProjectRole,

    getAllProjectRoleTemplates,

    copyTemplateProjectRole,

} from '@/features/project-role-template-mapping/services/ProjectRoleTemplateServices';
import {

    TemplateNode,

    TemplateItem,

    ProjectRole,

    EmployeeProjectMapping,

    Employee,

} from '../types/CreateProjectRoletypes';

// ---------------- UTILITIES ----------------

export const generateUniqueNodeId = () =>

    `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

export const normalizeHierarchyForComparison = (nodes: TemplateNode[]): any[] =>

    nodes.map((node) => ({

        templateId: node.templateId,

        name: node.name,

        triggerChildIssue: node.triggerChildIssue || false,

        children: normalizeHierarchyForComparison(node.children),

    }));

// ---------------- TREE HELPERS ----------------

export const addChildRecursive = (

    nodes: TemplateNode[],

    parentId: string,

    template: TemplateItem

): TemplateNode[] =>

    nodes.map((node) => {

        if (node.id === parentId)

            return {

                ...node,

                children: [

                    ...node.children,

                    {

                        id: generateUniqueNodeId(),

                        templateId: template.id,

                        name: template.templateName,

                        children: [],

                    },

                ],

            };

        return { ...node, children: addChildRecursive(node.children, parentId, template) };

    });

export const removeRecursive = (

    nodes: TemplateNode[],

    nodeId: string

): { updated: TemplateNode[]; removed?: TemplateNode } => {

    const updated: TemplateNode[] = [];

    let removedNode: TemplateNode | undefined;

    for (const node of nodes) {

        if (node.id === nodeId) {

            removedNode = node;

            continue;

        }

        const result = removeRecursive(node.children, nodeId);

        if (result.removed) removedNode = result.removed;

        updated.push({ ...node, children: result.updated });

    }

    return { updated, removed: removedNode };

};

export const isDescendant = (parent: TemplateNode, childId: string): boolean => {

    if (parent.id === childId) return true;

    return parent.children.some((child) => isDescendant(child, childId));

};

// ---------------- MAIN HOOK ----------------

export function useProjectRoleTemplate() {

    const [selectedRole, setSelectedRole] = useState<string>('');

    const [availableTemplates, setAvailableTemplates] = useState<TemplateItem[]>([]);

    const [hierarchy, setHierarchy] = useState<TemplateNode[]>([]);

    const [confirmDelete, setConfirmDelete] = useState<TemplateNode | null>(null);

    const [search, setSearch] = useState('');

    const [projectRoles, setProjectRoles] = useState<ProjectRole[]>([]);

    const [uniqueProjectIds, setUniqueProjectIds] = useState<string[]>([]);

    const [uniqueEmployeeIds, setUniqueEmployeeIds] = useState<string[]>([]);

    const [detailsModalOpen, setDetailsModalOpen] = useState(false);

    const [activeTab, setActiveTab] = useState<'projects' | 'employees'>('projects');

    const [employeeMappings, setEmployeeMappings] = useState<EmployeeProjectMapping[]>([]);

    const [employeeDetailsMap, setEmployeeDetailsMap] = useState<Record<string, Employee>>({});

    const [loadingEmployees, setLoadingEmployees] = useState(false);

    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

    const [activeNodeId, setActiveNodeId] = useState<string | null>(null);

    const [originalParentTemplateIds, setOriginalParentTemplateIds] = useState<string[]>([]);

    const [originalHierarchyJSON, setOriginalHierarchyJSON] = useState<string>('');

    const [projectSearchTerm, setProjectSearchTerm] = useState('');

    const [draggedItem, setDraggedItem] = useState<{ type: 'template' | 'node'; item: any } | null>(null);

    const [dragOverNodeId, setDragOverNodeId] = useState<string | null>(null);

    const [projectDetailsMap, setProjectDetailsMap] = useState<

        Record<string, { id: string; projectName: string }>
    >({});

    const [canvasTab, setCanvasTab] = useState<'parent' | 'child'>('parent');

    // ---------------- COMPUTED ----------------

    const isTemplateTopLevelParent = (templateId: string): boolean =>

        hierarchy.some((node) => node.templateId === templateId);

    const hasHierarchyChanged = (): boolean => {

        const currentNormalized = JSON.stringify(normalizeHierarchyForComparison(hierarchy));

        return currentNormalized !== originalHierarchyJSON;

    };

    const filteredTemplates = availableTemplates.filter((t) =>

        t.templateName.toLowerCase().includes(search.toLowerCase())

    );

    const filteredProjectIds = uniqueProjectIds.filter((projectId) => {

        const projectName = projectDetailsMap[projectId]?.projectName || '';

        return projectName.toLowerCase().includes(projectSearchTerm.toLowerCase());

    });

    // ---------------- EFFECTS ----------------

    useEffect(() => {

        if (!selectedRole) {

            setUniqueProjectIds([]);

            setUniqueEmployeeIds([]);

            setEmployeeMappings([]);

            setProjectDetailsMap({});

            return;

        }

        const fetchCounts = async () => {

            try {

                const mappings: EmployeeProjectMapping[] =

                    await getEmployeeProjectMappingsByRoleId(selectedRole);

                setEmployeeMappings(mappings);

                const projectSet = new Set<string>();

                const employeeSet = new Set<string>();

                mappings.forEach((m) => {

                    if (m.projectId) projectSet.add(m.projectId);

                    if (m.employeeId) employeeSet.add(m.employeeId);

                });

                const projectIds = [...projectSet];

                setUniqueProjectIds(projectIds);

                setUniqueEmployeeIds([...employeeSet]);

                const projectResponses = await Promise.all(

                    projectIds.map((id) => getProjectByProjectId(id))

                );

                const projectMap: Record<string, { id: string; projectName: string }> = {};

                projectResponses.forEach((proj) => {

                    if (proj?.id) {

                        projectMap[proj.id] = proj;

                    }

                });

                setProjectDetailsMap(projectMap);

            } catch (err) {

                console.error('Failed to fetch project/employee counts', err);

                setUniqueProjectIds([]);

                setUniqueEmployeeIds([]);

                setEmployeeMappings([]);

                setProjectDetailsMap({});

            }

        };

        fetchCounts();

    }, [selectedRole]);

    useEffect(() => {

        if (!selectedRole) return;

        const fetchEmployees = async () => {

            setLoadingEmployees(true);

            try {

                const mappings: EmployeeProjectMapping[] =

                    await getEmployeeProjectMappingsByRoleId(selectedRole);

                setEmployeeMappings(mappings);

                const uniqueEmpIds = [...new Set(mappings.map((m) => m.employeeId))];

                const empResponses: Employee[] = await Promise.all(

                    uniqueEmpIds.map((id) => getEmployeeById(id))

                );

                const empMap: Record<string, Employee> = {};

                empResponses.forEach((emp: Employee) => {

                    empMap[emp.id] = emp;

                });

                setEmployeeDetailsMap(empMap);

            } catch (err) {

                console.error('Failed to fetch employee details', err);

            } finally {

                setLoadingEmployees(false);

            }

        };

        fetchEmployees();

    }, [selectedRole]);

    useEffect(() => {

        const fetchRoles = async () => {

            try {

                const roleIds: string[] = await getAllProjectRoles();

                const allRoleTemplates = await getAllProjectRoleTemplates();

                const roleHierarchyMap = new Map<string, string>();

                allRoleTemplates.forEach((template: any) => {

                    if (template.addedProjectRoleIds && template.hierarchyId) {

                        template.addedProjectRoleIds.forEach((roleId: string) => {

                            roleHierarchyMap.set(roleId, template.hierarchyId);

                        });

                    }

                });

                const roles: ProjectRole[] = [];

                for (const id of roleIds) {

                    try {

                        const data = await getProjectDetailsByRoleId(id);

                        if (data?.projectRoleName) {

                            const role: ProjectRole = {

                                roleId: data.id,

                                roleName: data.projectRoleName,

                                hierarchyId: roleHierarchyMap.get(id) || undefined,

                            };

                            roles.push(role);

                        }

                    } catch (err) {

                        console.error(`Failed to fetch role ${id}:`, err);

                    }

                }

                setProjectRoles(roles);

            } catch (err) {

                console.error('Failed to fetch project roles', err);

            }

        };

        fetchRoles();

    }, []);

    useEffect(() => {

        if (!selectedRole) {

            setHierarchy([]);

            setAvailableTemplates([]);

            setOriginalHierarchyJSON('');

            return;

        }

        const fetchData = async () => {

            try {

                const templates: { templateId: string }[] =

                    await getTemplatesByProjectRoleId(selectedRole);

                const allTemplates: TemplateItem[] = await getAllTemplates();

                setAvailableTemplates(allTemplates);

                const hierarchyWithNames: TemplateNode[] = templates

                    .map((t: { templateId: string }) => {

                        const template = allTemplates.find(

                            (temp: TemplateItem) => temp.id === t.templateId

                        );

                        if (!template) return null;

                        return {

                            id: generateUniqueNodeId(),

                            templateId: t.templateId,

                            name: template.templateName,

                            children: [],

                        };

                    })

                    .filter(Boolean) as TemplateNode[];

                setHierarchy(hierarchyWithNames);

                setOriginalParentTemplateIds(

                    templates.map((t: { templateId: string }) => t.templateId)

                );

                setOriginalHierarchyJSON(

                    JSON.stringify(normalizeHierarchyForComparison(hierarchyWithNames))

                );

            } catch (err) {

                console.error(err);

            }

        };

        fetchData();

    }, [selectedRole]);

    // ---------------- ACTIONS ----------------

    const resetPage = () => {

        setSelectedRole('');

        setHierarchy([]);

        setAvailableTemplates([]);

        setSearch('');

        setCanvasTab('parent');

        setOriginalHierarchyJSON('');

    };

    const removeNode = (nodeId: string, removeAllChildren = false) => {

        const result = removeRecursive(hierarchy, nodeId);

        if (result.removed) {

            setHierarchy(result.updated);

        }

    };

    const toggleTrigger = (nodeId: string, value: boolean) => {

        const toggleRecursive = (nodes: TemplateNode[]): TemplateNode[] =>

            nodes.map((node) => {

                if (node.id === nodeId) return { ...node, triggerChildIssue: value };

                return { ...node, children: toggleRecursive(node.children) };

            });

        setHierarchy((prev) => toggleRecursive(prev));

    };

    // ---------------- DRAG AND DROP ----------------

    const handleDragStart = (e: React.DragEvent, type: 'template' | 'node', item: any) => {

        setDraggedItem({ type, item });

        e.dataTransfer.effectAllowed = 'move';

    };

    const handleDragOver = (e: React.DragEvent, nodeId: string) => {

        e.preventDefault();

        e.stopPropagation();

        setDragOverNodeId(nodeId);

    };

    const handleDragLeave = (e: React.DragEvent) => {

        e.preventDefault();

        setDragOverNodeId(null);

    };

    const handleDropOnCanvas = (e: React.DragEvent) => {

        e.preventDefault();

        e.stopPropagation();

        if (!draggedItem) return;

        if (draggedItem.type === 'template') {

            const template = draggedItem.item;

            if (isTemplateTopLevelParent(template.id)) {

                showToast('error', 'This template is already added as a top-level parent');

                setDraggedItem(null);

                setDragOverNodeId(null);

                return;

            }

            setHierarchy((prev) => [

                ...prev,

                {

                    id: generateUniqueNodeId(),

                    templateId: template.id,

                    name: template.templateName,

                    children: [],

                },

            ]);

        }

        setDraggedItem(null);

        setDragOverNodeId(null);

    };

    const handleDropOnNode = (e: React.DragEvent, targetNodeId: string) => {

        e.preventDefault();

        e.stopPropagation();

        if (!draggedItem) return;

        if (draggedItem.type === 'template') {

            const template = draggedItem.item;

            setHierarchy((prev) => addChildRecursive(prev, targetNodeId, template));

        } else if (draggedItem.type === 'node') {

            const sourceNode = draggedItem.item;

            if (sourceNode.id === targetNodeId || isDescendant(sourceNode, targetNodeId)) {

                setDraggedItem(null);

                setDragOverNodeId(null);

                return;

            }

            const removeResult = removeRecursive(hierarchy, sourceNode.id);

            if (removeResult.removed) {

                const newHierarchy = addChildRecursive(removeResult.updated, targetNodeId, {

                    id: removeResult.removed.templateId || '',

                    templateName: removeResult.removed.name,

                });

                setHierarchy(newHierarchy);

            }

        }

        setDraggedItem(null);

        setDragOverNodeId(null);

    };

    // ---------------- SAVE ----------------

    const handleSave = async () => {

        if (!selectedRole) {

            showToast('error', 'Please select a Project Role');

            return;

        }

        if (hierarchy.length === 0) {

            showToast('error', 'Please add at least one template before saving');

            return;

        }

        if (!hasHierarchyChanged()) {

            showToast('info', 'No changes detected');

            setTimeout(() => {

                window.location.reload();

            }, 3000);

            return;

        }

        try {

            const currentParentTemplateIds = hierarchy

                .map((node) => node.templateId)

                .filter(Boolean) as string[];

            const removedParentTemplateIds = originalParentTemplateIds.filter(

                (id) => !currentParentTemplateIds.includes(id)

            );

            const addedParentTemplateIds = currentParentTemplateIds.filter(

                (id) => !originalParentTemplateIds.includes(id)

            );

            const onlyDeletions =

                removedParentTemplateIds.length > 0 && addedParentTemplateIds.length === 0;

            if (removedParentTemplateIds.length > 0) {

                await Promise.all(

                    removedParentTemplateIds.map((templateId) =>

                        deleteTemplateProjectRole(templateId, selectedRole)

                    )

                );

            }

            if (addedParentTemplateIds.length > 0) {

                await Promise.all(

                    addedParentTemplateIds.map((templateId) =>

                        copyTemplateProjectRole(templateId, selectedRole)

                    )

                );

            }

            let successMessage = '';

            if (!onlyDeletions) {

                const convertToSaveFormat = (nodes: TemplateNode[]): any[] =>

                    nodes.map((node) => ({

                        id: node.templateId,

                        name: node.name,

                        triggerChildIssue: node.triggerChildIssue || false,

                        children: convertToSaveFormat(node.children),

                    }));

                const payload = { hierarchy: convertToSaveFormat(hierarchy) };

                const response = await saveTemplateHierarchy(payload);

                if (!response || !response.hierarchyId) {

                    showToast('error', 'Failed to save: No hierarchy ID returned');

                    return;

                }

                const hierarchyId = response.hierarchyId;

                await patchHierarchyToProjectRole(selectedRole, hierarchyId);

                successMessage = 'Project Role - Template mapping created successfully';

            } else {

                successMessage =

                    removedParentTemplateIds.length === 1

                        ? 'Template removed successfully'

                        : `${removedParentTemplateIds.length} templates removed successfully`;

            }

            setOriginalParentTemplateIds(currentParentTemplateIds);

            setOriginalHierarchyJSON(

                JSON.stringify(normalizeHierarchyForComparison(hierarchy))

            );

            showToast('success', successMessage);

            if (!onlyDeletions) {

                setTimeout(() => {

                    window.location.reload();

                }, 1000);

            }

        } catch (error) {

            console.error('Save failed:', error);

            showToast('error', 'Failed to save mapping');

        }

    };

    return {

        // state

        selectedRole,

        setSelectedRole,

        availableTemplates,

        hierarchy,

        setHierarchy,

        confirmDelete,

        setConfirmDelete,

        search,

        setSearch,

        projectRoles,

        uniqueProjectIds,

        uniqueEmployeeIds,

        detailsModalOpen,

        setDetailsModalOpen,

        activeTab,

        setActiveTab,

        employeeMappings,

        employeeDetailsMap,

        loadingEmployees,

        anchorEl,

        setAnchorEl,

        activeNodeId,

        setActiveNodeId,

        projectSearchTerm,

        setProjectSearchTerm,

        dragOverNodeId,

        projectDetailsMap,

        canvasTab,

        setCanvasTab,

        // computed

        filteredTemplates,

        filteredProjectIds,

        // actions

        resetPage,

        removeNode,

        toggleTrigger,

        handleDragStart,

        handleDragOver,

        handleDragLeave,

        handleDropOnCanvas,

        handleDropOnNode,

        handleSave,

    };

}
