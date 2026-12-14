

'use client';

import { useState, useEffect, useRef } from 'react';

import { useRouter, useSearchParams, useParams } from 'next/navigation';

import { decryptData } from '@/utils/crypto';

import { v4 as uuidv4 } from 'uuid';

import {

    getAllTemplates,

    getTemplatesByProjectRoleId,

    updateProjectRoleTemplateHierarchy,

    saveTemplateHierarchy,

    patchHierarchyToProjectRole,

    copyTemplateProjectRole,

    getProjectRoleTemplateByProjectRoleId,

} from '@/features/project-role-template-mapping/services/ProjectRoleTemplateServices';

import { showToast } from '@/shared/Toast/toast';

import { TemplateNode, TemplateItem } from '../types/EditTypes';

/* ================= HELPERS ================= */

export const normalizeNode = (raw: any): TemplateNode => {

    const nodeId = uuidv4();

    const templateId = raw.templateId || raw.id || raw._id || '';

    const childrenRaw = Array.isArray(raw.children) ? raw.children : [];

    return {

        nodeId,

        templateId,

        name: raw.templateName || raw.name || '',

        triggerChildIssue: !!raw.triggerChildIssue,

        children: childrenRaw.map(normalizeNode),

    };

};

export const mapToBackendHierarchy = (nodes: TemplateNode[]): any[] =>

    nodes.map((n) => ({

        id: n.templateId,

        templateId: n.templateId,

        name: n.name,

        triggerChildIssue: !!n.triggerChildIssue,

        children: n.children.length ? mapToBackendHierarchy(n.children) : [],

    }));

/* ================= MAIN HOOK ================= */

export function useEditProjectRoleTemplate() {

    const router = useRouter();

    const searchParams = useSearchParams();

    const params = useParams();

    const projectRoleId =

        typeof params?.projectRoleId === 'string'

            ? params.projectRoleId

            : Array.isArray(params?.projectRoleId)

                ? params.projectRoleId[0]

                : '';

    console.log('Project Role Id:', projectRoleId);

    const [hierarchyId, setHierarchyId] = useState<string | null>(null);

    const [hierarchy, setHierarchy] = useState<TemplateNode[]>([]);

    const [availableTemplates, setAvailableTemplates] = useState<TemplateItem[]>([]);

    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState('');

    const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);

    const [toBeDeletedNode, setToBeDeletedNode] = useState<TemplateNode | null>(null);

    const [canvasTab, setCanvasTab] = useState<'parent' | 'child'>('parent');

    const [projectRoleName, setProjectRoleName] = useState<string>('');

    const [originalHierarchyJSON, setOriginalHierarchyJSON] = useState<string>('');

    const [draggedItem, setDraggedItem] = useState<{ type: 'template' | 'node'; item: any } | null>(null);

    const [dragOverNodeId, setDragOverNodeId] = useState<string | null>(null);

    const isCopyModeRef = useRef(searchParams.get('isCopy') === 'true');

    const sourceHierarchyIdRef = useRef(searchParams.get('sourceHierarchyId'));

    const sourceTemplateIdRef = useRef(searchParams.get('sourceTemplateId'));

    const isCopyMode = isCopyModeRef.current;

    const sourceHierarchyId = sourceHierarchyIdRef.current;

    const sourceTemplateId = sourceTemplateIdRef.current;

    const hasLoaded = useRef(false);

    /* ---------------- COMPUTED ---------------- */

    const normalizeHierarchyForComparison = (nodes: TemplateNode[]): any[] =>

        nodes.map((node) => ({

            templateId: node.templateId,

            name: node.name,

            triggerChildIssue: node.triggerChildIssue || false,

            children: normalizeHierarchyForComparison(node.children),

        }));

    const hasHierarchyChanged = (): boolean => {

        const currentNormalized = JSON.stringify(normalizeHierarchyForComparison(hierarchy));

        return currentNormalized !== originalHierarchyJSON;

    };

    const isTemplateParent = (templateId: string): boolean =>

        hierarchy.some((node) => node.templateId === templateId);

    const filteredTemplates = availableTemplates.filter((t) =>

        t.name.toLowerCase().includes(search.toLowerCase())

    );

    /* ---------------- FETCH ---------------- */

    useEffect(() => {

        if (!projectRoleId) return;

        if (hasLoaded.current) return;

        hasLoaded.current = true;

        const fetchData = async () => {

            try {

                // 1️⃣ Fetch project role

                const roleRes = await getProjectRoleTemplateByProjectRoleId(projectRoleId);

                const roleData = roleRes?.data;

                console.log('Project Role API response:', roleRes);

                console.log('Project Role Name:', roleData?.projectRoleName);

                setProjectRoleName(roleData?.projectRoleName || 'Unknown Project Role');

                // 2️⃣ Fetch all templates

                const allTemplatesRes = await getAllTemplates();

                const rawTemplates = Array.isArray(allTemplatesRes?.data)

                    ? allTemplatesRes.data

                    : allTemplatesRes || [];

                const allTemplates: TemplateItem[] = rawTemplates.map((t: any) => ({

                    id: String(t.id ?? t._id ?? t.templateId ?? ''),

                    name: t.name ?? t.templateName ?? '',

                }));

                const isCopy = searchParams.get('isCopy') === 'true';

                if (isCopy) {

                    const storedData = sessionStorage.getItem('copyModeData');

                    if (storedData) {

                        const parsed = JSON.parse(storedData);

                        console.log('📦 Copy hierarchy loaded:', parsed);

                        const hierarchyNodes = parsed.sourceHierarchy.map(normalizeNode);

                        setHierarchy(hierarchyNodes);

                        setHierarchyId(parsed.sourceHierarchyId);

                        setAvailableTemplates(allTemplates);

                        setOriginalHierarchyJSON(

                            JSON.stringify(normalizeHierarchyForComparison(hierarchyNodes))

                        );

                        setLoading(false);

                        return; // 🚨 IMPORTANT → stop normal API call

                    }

                }

                // 3️⃣ Fetch hierarchy

                const mappingRes = await getTemplatesByProjectRoleId(projectRoleId);

                const mappingData = Array.isArray(mappingRes) ? mappingRes : [];

                const firstHierarchyItem = mappingData[0];

                let hierarchyNodes: TemplateNode[] = [];

                let foundHierarchyId: string | null = null;

                if (firstHierarchyItem?.hierarchyId && firstHierarchyItem?.hierarchy) {

                    // ✅ Case 1: Hierarchy exists

                    foundHierarchyId = firstHierarchyItem.hierarchyId;

                    const filterHierarchy = (nodes: any[]): TemplateNode[] => nodes.map(normalizeNode);

                    hierarchyNodes = filterHierarchy(firstHierarchyItem.hierarchy);

                } else {

                    // ✅ Case 2: No hierarchy → show ALL parent templates

                    hierarchyNodes = mappingData

                        .map((item: any) => {

                            const template = allTemplates.find(

                                (t) => String(t.id) === String(item.templateId)

                            );

                            if (!template) return null;

                            return {

                                nodeId: uuidv4(),

                                templateId: template.id,

                                name: template.name,

                                children: [],

                                triggerChildIssue: false,

                            };

                        })

                        .filter(Boolean) as TemplateNode[];

                }

                setHierarchy(hierarchyNodes);

                setHierarchyId(foundHierarchyId);

                setAvailableTemplates(allTemplates);

                setOriginalHierarchyJSON(

                    JSON.stringify(normalizeHierarchyForComparison(hierarchyNodes))

                );

                setLoading(false);

            } catch (err) {

                console.error('Failed to fetch project role / templates / hierarchy', err);

                setProjectRoleName('Unknown Project Role');

                setLoading(false);

            }

        };

        fetchData();

    }, [projectRoleId]);

    /* ---------------- DRAG & DROP ---------------- */

    const handleDragStart = (e: React.DragEvent, type: 'template' | 'node', item: any) => {

        setDraggedItem({ type, item });

        e.dataTransfer.effectAllowed = 'move';

    };

    const handleDragOver = (e: React.DragEvent, nodeId?: string) => {

        e.preventDefault();

        e.stopPropagation();

        e.dataTransfer.dropEffect = 'move';

        if (nodeId) setDragOverNodeId(nodeId);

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

            if (isTemplateParent(template.id)) {

                showToast('error', 'This template is already added as a parent');

                setDraggedItem(null);

                setDragOverNodeId(null);

                return;

            }

            const node: TemplateNode = {

                nodeId: uuidv4(),

                templateId: template.id,

                name: template.name,

                children: [],

                triggerChildIssue: false,

            };

            setHierarchy((prev) => [...prev, node]);

        }

        setDraggedItem(null);

        setDragOverNodeId(null);

    };

    const isDescendant = (parent: TemplateNode, childId: string): boolean => {

        if (parent.nodeId === childId) return true;

        return parent.children.some((child) => isDescendant(child, childId));

    };

    const addChildRecursive = (

        nodes: TemplateNode[],

        parentId: string,

        template: TemplateItem

    ): TemplateNode[] =>

        nodes.map((node) => {

            if (node.nodeId === parentId)

                return {

                    ...node,

                    children: [

                        ...node.children,

                        {

                            nodeId: uuidv4(),

                            templateId: template.id,

                            name: template.name,

                            children: [],

                            triggerChildIssue: false,

                        },

                    ],

                };

            return { ...node, children: addChildRecursive(node.children, parentId, template) };

        });

    const removeRecursiveHelper = (

        nodes: TemplateNode[],

        nodeId: string

    ): { updated: TemplateNode[]; removed?: TemplateNode } => {

        const updated: TemplateNode[] = [];

        let removedNode: TemplateNode | undefined;

        for (const node of nodes) {

            if (node.nodeId === nodeId) {

                removedNode = node;

                continue;

            }

            const result = removeRecursiveHelper(node.children, nodeId);

            if (result.removed) removedNode = result.removed;

            updated.push({ ...node, children: result.updated });

        }

        return { updated, removed: removedNode };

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

            if (sourceNode.nodeId === targetNodeId || isDescendant(sourceNode, targetNodeId)) {

                setDraggedItem(null);

                setDragOverNodeId(null);

                return;

            }

            const removeResult = removeRecursiveHelper(hierarchy, sourceNode.nodeId);

            if (removeResult.removed) {

                const newHierarchy = addChildRecursive(removeResult.updated, targetNodeId, {

                    id: removeResult.removed.templateId || '',

                    name: removeResult.removed.name,

                });

                setHierarchy(newHierarchy);

            }

        }

        setDraggedItem(null);

        setDragOverNodeId(null);

    };

    /* ---------------- REMOVE ---------------- */

    const requestRemove = (node: TemplateNode) => {

        if (node.children.length > 0) {

            setToBeDeletedNode(node);

            setConfirmDialogOpen(true);

        } else {

            removeNode(node.nodeId);

        }

    };

    const removeNode = (nodeId: string) => {

        const removeRecursive = (nodes: TemplateNode[]): TemplateNode[] =>

            nodes

                .map((n) => {

                    if (n.nodeId === nodeId) return null;

                    return {

                        ...n,

                        children: removeRecursive(n.children).filter(Boolean) as TemplateNode[],

                    };

                })

                .filter(Boolean) as TemplateNode[];

        setHierarchy((prev) => removeRecursive(prev));

        setConfirmDialogOpen(false);

        setToBeDeletedNode(null);

    };

    /* ---------------- UPDATE ---------------- */

    const updateNode = (nodeId: string, name: string, triggerChildIssue: boolean) => {

        const updateRecursive = (nodes: TemplateNode[]): TemplateNode[] =>

            nodes.map((n) => {

                if (n.nodeId === nodeId) return { ...n, name, triggerChildIssue };

                return { ...n, children: updateRecursive(n.children) };

            });

        setHierarchy((prev) => updateRecursive(prev));

    };

    /* ---------------- SAVE ---------------- */

    const getEmployeeIdFromSession = async () => {

        try {

            const encryptedEmpId = sessionStorage.getItem('employeeId');

            if (!encryptedEmpId) return null;

            const decryptedEmpId = await decryptData(encryptedEmpId);

            return decryptedEmpId;

        } catch (error) {

            console.error('Failed to decrypt employeeId', error);

            return null;

        }

    };

    const handleSave = async () => {

        const hierarchyPayload = mapToBackendHierarchy(hierarchy);

        console.log('Payload:', JSON.stringify(hierarchyPayload, null, 2));

        console.log('iscopymode:', isCopyMode);

        console.log('sourceHierarchyId:', sourceHierarchyId);

        console.log('sourceTemplateId:', sourceTemplateId);

        console.log('hierarchyId:', hierarchyId);

        if (!projectRoleId) {

            showToast('error', 'Project Role ID is missing');

            return;

        }

        if (hierarchy.length === 0) {

            showToast('error', 'Please add at least one template');

            return;

        }

        try {

            const hierarchyPayload = mapToBackendHierarchy(hierarchy);

            if (isCopyMode) {

                const hierarchyChanged = hasHierarchyChanged();

                if (hierarchyChanged) {

                    console.log('📝 Hierarchy changed - creating new hierarchy');

                    const employeeId = await getEmployeeIdFromSession();

                    const payload = { hierarchy: hierarchyPayload, projectRoleId, employeeId };

                    const response = await saveTemplateHierarchy(payload);

                    const newHierarchyId = response.hierarchyId;

                    await copyTemplateProjectRole(sourceTemplateId!, projectRoleId);

                    await patchHierarchyToProjectRole(projectRoleId, newHierarchyId);

                    showToast('success', 'Copied with modifications - new hierarchy created');

                } else {

                    console.log('✅ No changes - using source hierarchy');

                    await copyTemplateProjectRole(sourceTemplateId!, projectRoleId);

                    await patchHierarchyToProjectRole(projectRoleId, sourceHierarchyId!);

                    showToast('success', 'Copied successfully with original hierarchy');

                }

            } else {

                if (hierarchyId) {

                    // ✅ Role already has its own hierarchy — update it directly

                    const employeeId = await getEmployeeIdFromSession();

                    const payload = { hierarchy: hierarchyPayload, projectRoleId, employeeId };

                    await updateProjectRoleTemplateHierarchy(hierarchyId, payload);

                    showToast('success', 'Template updated successfully');

                } else {

                    // ✅ No hierarchy yet — create new and patch

                    const employeeId = await getEmployeeIdFromSession();

                    const payload = { hierarchy: hierarchyPayload, projectRoleId, employeeId };

                    const response = await saveTemplateHierarchy(payload);

                    const newHierarchyId = response.hierarchyId;

                    await patchHierarchyToProjectRole(projectRoleId, newHierarchyId);

                    setHierarchyId(newHierarchyId);

                    showToast('success', 'Template hierarchy created successfully');

                }

            }

            setTimeout(

                () => router.push('/projectRoleTemplateMapping/datagridprojectrole'),

                800

            );

        } catch (err) {

            console.error('Save failed', err);

            showToast('error', 'Failed to save mapping');

        }

    };

    return {

        // state

        projectRoleId,

        hierarchy,

        availableTemplates,

        loading,

        search,

        setSearch,

        confirmDialogOpen,

        setConfirmDialogOpen,

        toBeDeletedNode,

        canvasTab,

        setCanvasTab,

        projectRoleName,

        dragOverNodeId,

        // computed

        filteredTemplates,

        // actions

        handleDragStart,

        handleDragOver,

        handleDragLeave,

        handleDropOnCanvas,

        handleDropOnNode,

        requestRemove,

        removeNode,

        updateNode,

        handleSave,

        router,

    };

}
