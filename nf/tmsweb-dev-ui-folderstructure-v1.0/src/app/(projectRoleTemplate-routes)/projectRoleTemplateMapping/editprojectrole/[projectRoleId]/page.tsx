
 


// 'use client';

// import { useState, useEffect } from 'react';

// import { useRouter, useSearchParams } from 'next/navigation';

// import {

//   Box,

//   Paper,

//   Typography,

//   Button,

//   TextField,

//   Checkbox,

//   Dialog,

//   DialogTitle,

//   DialogContent,

//   DialogActions,

//   Snackbar,

//   Tabs,

//   Tab,

//   IconButton,

//   Popover,

//   Alert,

// } from '@mui/material';

// import RemoveIcon from '@mui/icons-material/Remove';

// import MoreVertIcon from '@mui/icons-material/MoreVert';

// import DragIndicatorIcon from '@mui/icons-material/DragIndicator';

// import CloseIcon from '@mui/icons-material/Close';

// import { v4 as uuidv4 } from 'uuid';

// import {

//   getAllTemplates,

//   getProjectRoleTemplateByProjectRoleId,

//   updateProjectRoleTemplateHierarchy,

//   saveTemplateHierarchy,

//   patchHierarchyToProjectRole,

//   copyTemplateProjectRole,

// } from '@/services/projectRoleTemplateMapping/projectRoleTemplate';

// import toast from 'react-hot-toast';

// /* ================= TYPES ================= */

// type TemplateNode = {

//   nodeId: string;

//   templateId: string;

//   name: string;

//   children: TemplateNode[];

//   triggerChildIssue?: boolean;

// };

// type TemplateItem = {

//   id: string;

//   name: string;

// };

// /* ================= HELPERS ================= */

// const normalizeNode = (raw: any): TemplateNode => {

//   const nodeId = uuidv4();

//   const templateId = raw.templateId || raw.id || raw._id || '';

//   const childrenRaw = Array.isArray(raw.children) ? raw.children : [];

//   return {

//     nodeId,

//     templateId,

//     name: raw.name || '',

//     triggerChildIssue: !!raw.triggerChildIssue,

//     children: childrenRaw.map(normalizeNode),

//   };

// };

// const mapToBackendHierarchy = (nodes: TemplateNode[]): any[] =>

//   nodes.map((n) => ({

//     id: n.templateId,

//     templateId: n.templateId,

//     name: n.name,

//     triggerChildIssue: !!n.triggerChildIssue,

//     children: n.children.length ? mapToBackendHierarchy(n.children) : [],

//   }));

// /* ================= RENDER NODE (with Native Drag & Drop) ================= */

// function RenderNode({

//   node,

//   level,

//   requestRemove,

//   onUpdate,

//   onDragStart,

//   onDragOver,

//   onDragLeave,

//   onDrop,

//   dragOverNodeId,

// }: {

//   node: TemplateNode;

//   level: number;

//   requestRemove: (node: TemplateNode) => void;

//   onUpdate: (nodeId: string, name: string, triggerChildIssue: boolean) => void;

//   onDragStart: (e: React.DragEvent, type: 'node', item: any) => void;

//   onDragOver: (e: React.DragEvent, nodeId: string) => void;

//   onDragLeave: (e: React.DragEvent) => void;

//   onDrop: (e: React.DragEvent, nodeId: string) => void;

//   dragOverNodeId: string | null;

// }) {

//   const [localName, setLocalName] = useState(node.name);

//   const [localTrigger, setLocalTrigger] = useState(!!node.triggerChildIssue);

//   const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

//   const handleOpenMenu = (event: React.MouseEvent<HTMLElement>) => {

//     setAnchorEl(event.currentTarget);

//   };

//   const handleCloseMenu = () => {

//     setAnchorEl(null);

//   };

//   const handleTriggerChange = (checked: boolean) => {

//     setLocalTrigger(checked);

//     onUpdate(node.nodeId, localName, checked);

//     handleCloseMenu();

//   };

//   const open = Boolean(anchorEl);

//   const hasChildren = node.children && node.children.length > 0;

//   const isDragOver = dragOverNodeId === node.nodeId;

//   return (
// <Paper

//       draggable

//       onDragStart={(e) => onDragStart(e, 'node', node)}

//       onDragOver={(e) => onDragOver(e, node.nodeId)}

//       onDragLeave={onDragLeave}

//       onDrop={(e) => onDrop(e, node.nodeId)}

//       sx={{

//         p: 2,

//         mt: 1,

//         ml: level * 4,

//         border: isDragOver ? '2px solid #1976d2' : '2px dashed #ccc',

//         borderRadius: 1,

//         bgcolor: isDragOver ? '#e3f2fd' : 'white',

//         cursor: 'move',

//         transition: 'all 0.2s',

//       }}
// >
// <Box display="flex" justifyContent="space-between" alignItems="center">
// <Box display="flex" alignItems="center" gap={1} flex={1}>
// <DragIndicatorIcon sx={{ color: '#666', fontSize: 20 }} />
// <Typography variant="body2" sx={{ flex: 1 }}>

//             {localName}
// </Typography>

//           {localTrigger && (
// <Typography

//               variant="caption"

//               sx={{ color: 'green', fontSize: '0.7rem' }}
// >

//               (Trigger Child ✓)
// </Typography>

//           )}
// </Box>
// <Box display="flex" alignItems="center" gap={0.5}>

//           {hasChildren && (
// <IconButton size="small" onClick={handleOpenMenu}>
// <MoreVertIcon fontSize="small" />
// </IconButton>

//           )}
// <IconButton size="small" onClick={() => requestRemove(node)}>
// <RemoveIcon fontSize="small" />
// </IconButton>
// </Box>
// </Box>

//       {/* Popover for Trigger Child Issue */}

//       {hasChildren && (
// <Popover

//           open={open}

//           anchorEl={anchorEl}

//           onClose={handleCloseMenu}

//           anchorOrigin={{

//             vertical: 'bottom',

//             horizontal: 'right',

//           }}

//           transformOrigin={{

//             vertical: 'top',

//             horizontal: 'right',

//           }}
// >
// <Paper sx={{ p: 2, minWidth: 200 }}>
// <Box

//               display="flex"

//               justifyContent="space-between"

//               alignItems="center"

//               mb={1}
// >
// <Typography variant="body2" fontWeight={600}>

//                 Settings
// </Typography>
// <IconButton size="small" onClick={handleCloseMenu}>
// <CloseIcon fontSize="small" />
// </IconButton>
// </Box>
// <Box display="flex" alignItems="center" gap={1}>
// <Checkbox

//                 size="small"

//                 checked={localTrigger}

//                 onChange={(e) => handleTriggerChange(e.target.checked)}

//               />
// <Typography variant="body2">Trigger Child Issue</Typography>
// </Box>
// </Paper>
// </Popover>

//       )}

//       {/* Children */}

//       {node.children.length > 0 && (
// <Box sx={{ mt: 1 }}>

//           {node.children.map((child) => (
// <RenderNode

//               key={child.nodeId}

//               node={child}

//               level={level + 1}

//               requestRemove={requestRemove}

//               onUpdate={onUpdate}

//               onDragStart={onDragStart}

//               onDragOver={onDragOver}

//               onDragLeave={onDragLeave}

//               onDrop={onDrop}

//               dragOverNodeId={dragOverNodeId}

//             />

//           ))}
// </Box>

//       )}
// </Paper>

//   );

// }

// /* ================= PAGE ================= */

// export default function EditProjectRoleTemplatePage() {

//   const router = useRouter();

//   const searchParams = useSearchParams();

//   const projectRoleId = searchParams.get('projectRoleId');

//   const [hierarchyId, setHierarchyId] = useState<string | null>(null);

//   const [hierarchy, setHierarchy] = useState<TemplateNode[]>([]);

//   const [availableTemplates, setAvailableTemplates] = useState<TemplateItem[]>([]);

//   const [loading, setLoading] = useState(true);

//   const [search, setSearch] = useState('');

//   const [toastOpen, setToastOpen] = useState(false);

//   const [errorToast, setErrorToast] = useState('');

//   const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);

//   const [toBeDeletedNode, setToBeDeletedNode] = useState<TemplateNode | null>(null);

//   const [addChildModalOpen, setAddChildModalOpen] = useState(false);

//   const [selectedTemplateToAdd, setSelectedTemplateToAdd] = useState<TemplateItem | null>(null);

//   const [canvasTab, setCanvasTab] = useState<'parent' | 'child'>('parent');

//   const sourceHierarchyId = searchParams.get('sourceHierarchyId');

//   const sourceTemplateId = searchParams.get('sourceTemplateId');

//   const isCopyMode = searchParams.get('isCopy') === 'true';

//   const [originalHierarchyJSON, setOriginalHierarchyJSON] = useState<string>('');

//   // Drag and drop state

//   const [draggedItem, setDraggedItem] = useState<{ type: 'template' | 'node'; item: any } | null>(null);

//   const [dragOverNodeId, setDragOverNodeId] = useState<string | null>(null);

//   const normalizeHierarchyForComparison = (nodes: TemplateNode[]): any[] => {

//     return nodes.map((node) => ({

//       templateId: node.templateId,

//       name: node.name,

//       triggerChildIssue: node.triggerChildIssue || false,

//       children: normalizeHierarchyForComparison(node.children),

//     }));

//   };

//   const hasHierarchyChanged = (): boolean => {

//     const currentNormalized = JSON.stringify(

//       normalizeHierarchyForComparison(hierarchy)

//     );

//     return currentNormalized !== originalHierarchyJSON;

//   };

//   const isTemplateParent = (templateId: string): boolean => {

//     return hierarchy.some((node) => node.templateId === templateId);

//   };

//   /* ---------------- FETCH ---------------- */

//   useEffect(() => {

//     if (!projectRoleId) return;

//     const fetchData = async () => {

//       try {

//         const allTemplatesRes = await getAllTemplates();

//         const rawTemplates = Array.isArray(allTemplatesRes?.data)

//           ? allTemplatesRes.data

//           : allTemplatesRes || [];

//         const allTemplates: TemplateItem[] = rawTemplates.map((t: any) => ({

//           id: String(t.id ?? t._id ?? t.templateId ?? ''),

//           name: t.name ?? t.templateName ?? '',

//         }));

//         let hierarchyNodes: TemplateNode[] = [];

//         let foundHierarchyId: string | null = null;

//         if (isCopyMode && sourceHierarchyId) {

//           console.log('📋 Copy mode detected - loading source hierarchy');

//           const copyDataStr = sessionStorage.getItem('copyModeData');

//           if (copyDataStr) {

//             const copyData = JSON.parse(copyDataStr);

//             if (copyData.sourceHierarchy && Array.isArray(copyData.sourceHierarchy)) {

//               hierarchyNodes = copyData.sourceHierarchy.map(normalizeNode);

//               foundHierarchyId = copyData.sourceHierarchyId;

//             }

//             sessionStorage.removeItem('copyModeData');

//           } else {

//             if (sourceTemplateId) {

//               const template = allTemplates.find((t) => t.id === sourceTemplateId);

//               if (template) {

//                 const node: TemplateNode = {

//                   nodeId: uuidv4(),

//                   templateId: sourceTemplateId,

//                   name: template.name,

//                   children: [],

//                   triggerChildIssue: false,

//                 };

//                 hierarchyNodes = [node];

//               }

//             }

//           }

//         } else {

//           const mappingRes = await getProjectRoleTemplateByProjectRoleId(projectRoleId);

//           const mappingData = Array.isArray(mappingRes.data)

//             ? mappingRes.data

//             : [mappingRes.data];

//           mappingData.forEach((item: any) => {

//             if (

//               item.hierarchyId &&

//               Array.isArray(item.hierarchy) &&

//               item.hierarchy.length > 0

//             ) {

//               const fetchedHierarchy = item.hierarchy.map(normalizeNode);

//               hierarchyNodes.push(...fetchedHierarchy);

//               foundHierarchyId = item.hierarchyId;

//             } else if (item.templateId && !item.hierarchyId) {

//               const template = allTemplates.find((t) => t.id === item.templateId);

//               if (template) {

//                 const node: TemplateNode = {

//                   nodeId: uuidv4(),

//                   templateId: item.templateId,

//                   name: template.name,

//                   children: [],

//                   triggerChildIssue: false,

//                 };

//                 hierarchyNodes.push(node);

//               }

//             }

//           });

//         }

//         setHierarchy(hierarchyNodes);

//         setHierarchyId(foundHierarchyId);

//         setAvailableTemplates(allTemplates);

//         setOriginalHierarchyJSON(

//           JSON.stringify(normalizeHierarchyForComparison(hierarchyNodes))

//         );

//         setLoading(false);

//       } catch (err) {

//         console.error('Failed to fetch hierarchy/templates', err);

//         setLoading(false);

//       }

//     };

//     fetchData();

//   }, [projectRoleId, isCopyMode, sourceHierarchyId, sourceTemplateId]);

//   /* ---------------- DRAG & DROP HANDLERS ---------------- */

//   const handleDragStart = (e: React.DragEvent, type: 'template' | 'node', item: any) => {

//     setDraggedItem({ type, item });

//     e.dataTransfer.effectAllowed = 'move';

//   };

//   const handleDragOver = (e: React.DragEvent, nodeId?: string) => {

//     e.preventDefault();

//     e.stopPropagation();

//     e.dataTransfer.dropEffect = 'move';

//     if (nodeId) {

//       setDragOverNodeId(nodeId);

//     }

//   };

//   const handleDragLeave = (e: React.DragEvent) => {

//     e.preventDefault();

//     setDragOverNodeId(null);

//   };

//   const handleDropOnCanvas = (e: React.DragEvent) => {

//     e.preventDefault();

//     e.stopPropagation();

//     if (!draggedItem) return;

//     if (draggedItem.type === 'template') {

//       addAsParent(draggedItem.item);

//     }

//     setDraggedItem(null);

//     setDragOverNodeId(null);

//   };

//   const isDescendant = (parent: TemplateNode, childId: string): boolean => {

//     if (parent.nodeId === childId) return true;

//     return parent.children.some((child) => isDescendant(child, childId));

//   };

//   const addChildRecursive = (

//     nodes: TemplateNode[],

//     parentId: string,

//     template: TemplateItem

//   ): TemplateNode[] =>

//     nodes.map((node) => {

//       if (node.nodeId === parentId)

//         return {

//           ...node,

//           children: [

//             ...node.children,

//             {

//               nodeId: uuidv4(),

//               templateId: template.id,

//               name: template.name,

//               children: [],

//               triggerChildIssue: false,

//             },

//           ],

//         };

//       return {

//         ...node,

//         children: addChildRecursive(node.children, parentId, template),

//       };

//     });

//   const removeRecursive = (

//     nodes: TemplateNode[],

//     nodeId: string

//   ): { updated: TemplateNode[]; removed?: TemplateNode } => {

//     const updated: TemplateNode[] = [];

//     let removedNode: TemplateNode | undefined;

//     for (const node of nodes) {

//       if (node.nodeId === nodeId) {

//         removedNode = node;

//         continue;

//       }

//       const result = removeRecursive(node.children, nodeId);

//       if (result.removed) removedNode = result.removed;

//       updated.push({ ...node, children: result.updated });

//     }

//     return { updated, removed: removedNode };

//   };

//   const handleDropOnNode = (e: React.DragEvent, targetNodeId: string) => {

//     e.preventDefault();

//     e.stopPropagation();

//     if (!draggedItem) return;

//     if (draggedItem.type === 'template') {

//       const template = draggedItem.item;

//       setHierarchy((prev) => addChildRecursive(prev, targetNodeId, template));

//     } else if (draggedItem.type === 'node') {

//       const sourceNode = draggedItem.item;

//       if (sourceNode.nodeId === targetNodeId || isDescendant(sourceNode, targetNodeId)) {

//         setDraggedItem(null);

//         setDragOverNodeId(null);

//         return;

//       }

//       const removeResult = removeRecursive(hierarchy, sourceNode.nodeId);

//       if (removeResult.removed) {

//         const newHierarchy = addChildRecursive(removeResult.updated, targetNodeId, {

//           id: removeResult.removed.templateId || '',

//           name: removeResult.removed.name,

//         });

//         setHierarchy(newHierarchy);

//       }

//     }

//     setDraggedItem(null);

//     setDragOverNodeId(null);

//   };

//   /* ---------------- ADD PARENT ---------------- */

//   const addAsParent = (template: TemplateItem) => {

//     if (isTemplateParent(template.id)) {

//       setErrorToast('This template is already added as a parent');

//       return;

//     }

//     const node: TemplateNode = {

//       nodeId: uuidv4(),

//       templateId: template.id,

//       name: template.name,

//       children: [],

//       triggerChildIssue: false,

//     };

//     setHierarchy((prev) => [...prev, node]);

//   };

//   /* ---------------- ADD CHILD ---------------- */

//   const openAddChildModal = (template: TemplateItem) => {

//     setSelectedTemplateToAdd(template);

//     setAddChildModalOpen(true);

//   };

//   const addChildToParent = (parentNodeId: string) => {

//     if (!selectedTemplateToAdd) return;

//     const childNode: TemplateNode = {

//       nodeId: uuidv4(),

//       templateId: selectedTemplateToAdd.id,

//       name: selectedTemplateToAdd.name,

//       children: [],

//       triggerChildIssue: false,

//     };

//     const addRecursive = (nodes: TemplateNode[]): TemplateNode[] =>

//       nodes.map((n) => {

//         if (n.nodeId === parentNodeId) {

//           return { ...n, children: [...n.children, childNode] };

//         }

//         return { ...n, children: addRecursive(n.children) };

//       });

//     setHierarchy((prev) => addRecursive(prev));

//     setAddChildModalOpen(false);

//     setSelectedTemplateToAdd(null);

//   };

//   /* ---------------- REMOVE ---------------- */

//   const requestRemove = (node: TemplateNode) => {

//     if (node.children.length > 0) {

//       setToBeDeletedNode(node);

//       setConfirmDialogOpen(true);

//     } else {

//       removeNode(node.nodeId);

//     }

//   };

//   const removeNode = (nodeId: string) => {

//     const removeRecursive = (nodes: TemplateNode[]): TemplateNode[] =>

//       nodes

//         .map((n) => {

//           if (n.nodeId === nodeId) return null;

//           return {

//             ...n,

//             children: removeRecursive(n.children).filter(Boolean) as TemplateNode[],

//           };

//         })

//         .filter(Boolean) as TemplateNode[];

//     setHierarchy((prev) => removeRecursive(prev));

//     setConfirmDialogOpen(false);

//     setToBeDeletedNode(null);

//   };

//   /* ---------------- UPDATE ---------------- */

//   const updateNode = (nodeId: string, name: string, triggerChildIssue: boolean) => {

//     const updateRecursive = (nodes: TemplateNode[]): TemplateNode[] =>

//       nodes.map((n) => {

//         if (n.nodeId === nodeId) return { ...n, name, triggerChildIssue };

//         return { ...n, children: updateRecursive(n.children) };

//       });

//     setHierarchy((prev) => updateRecursive(prev));

//   };

//   /* ---------------- SAVE ---------------- */

//   const handleSave = async () => {

//     if (!projectRoleId) {

//       setErrorToast('Project Role ID is missing');

//       return;

//     }

//     if (hierarchy.length === 0) {

//       setErrorToast('Please add at least one template');

//       return;

//     }

//     try {

//       const hierarchyPayload = mapToBackendHierarchy(hierarchy);

//       if (isCopyMode) {

//         const hierarchyChanged = hasHierarchyChanged();

//         if (hierarchyChanged) {

//           console.log('📝 Hierarchy changed - creating new hierarchy');

//           const payload = { hierarchy: hierarchyPayload };

//           const response = await saveTemplateHierarchy(payload);

//           const newHierarchyId = response.hierarchyId;

//           await copyTemplateProjectRole(sourceTemplateId!, projectRoleId);

//           await patchHierarchyToProjectRole(projectRoleId, newHierarchyId);

//           toast.success('Copied with modifications - new hierarchy created');

//         } else {

//           console.log('✅ No changes - using source hierarchy');

//           await copyTemplateProjectRole(sourceTemplateId!, projectRoleId);

//           await patchHierarchyToProjectRole(projectRoleId, sourceHierarchyId!);

//           toast.success('Copied successfully with original hierarchy');

//         }

//       } else {

//         if (hierarchyId) {

//           const payload = { hierarchy: hierarchyPayload };

//           await updateProjectRoleTemplateHierarchy(hierarchyId, payload);

//           toast.success('Template updated successfully');

//         } else {

//           const payload = { hierarchy: hierarchyPayload };

//           const response = await saveTemplateHierarchy(payload);

//           const newHierarchyId = response.hierarchyId;

//           await patchHierarchyToProjectRole(projectRoleId, newHierarchyId);

//           toast.success('Template hierarchy created successfully');

//           setHierarchyId(newHierarchyId);

//         }

//       }

//       setTimeout(

//         () => router.push('/project-role-template-mapping/datagridprojectrole'),

//         800

//       );

//     } catch (err) {

//       console.error('Save failed', err);

//       setErrorToast('Failed to save mapping');

//     }

//   };

//   /* ---------------- RENDER CHILD MODAL FLAT ---------------- */

//   const renderChildModalFlat = () => {

//     const flatList: { nodeId: string; name: string; level: number }[] = [];

//     const addNodeAndChildren = (node: TemplateNode, level: number = 0) => {

//       flatList.push({ nodeId: node.nodeId, name: node.name, level });

//       if (node.children.length > 0) {

//         node.children.forEach((child) => addNodeAndChildren(child, level + 1));

//       }

//     };

//     hierarchy.forEach((parent) => addNodeAndChildren(parent, 0));

//     return flatList.map((node) => (
// <Paper

//         key={node.nodeId}

//         sx={{

//           p: 1,

//           mb: 1,

//           ml: node.level * 2,

//           cursor: 'pointer',

//           '&:hover': { bgcolor: '#f5f5f5' },

//         }}

//         onClick={() => addChildToParent(node.nodeId)}
// >
// <Typography>{node.name}</Typography>
// </Paper>

//     ));

//   };

//   if (loading) return <Typography>Loading...</Typography>;

//   const filteredTemplates = availableTemplates.filter((t) =>

//     t.name.toLowerCase().includes(search.toLowerCase())

//   );

//   return (
// <Box sx={{ bgcolor: '#f5f5f5', minHeight: '100vh', p: 3 }}>

//       {/* HEADER */}
// <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
// <Box>
// <Typography variant="h5" sx={{ fontWeight: 700, color: 'black' }}>

//             Edit Project Role - Template mapping
// </Typography>

//           {projectRoleId && (
// <Typography variant="caption" sx={{ color: 'gray' }}>

//               Project Role ID: {projectRoleId}
// </Typography>

//           )}
// </Box>
// <Box display="flex" gap={2}>
// <Button

//             variant="outlined"

//             onClick={() =>

//               router.push('/project-role-template-mapping/datagridprojectrole')

//             }
// >

//             Cancel
// </Button>

// <Button variant="contained" onClick={handleSave}>

//             Update
// </Button>
// </Box>
// </Box>

//       {/* IMPACT WARNING */}


//       {/* ROLE + TEMPLATES */}
// <Box display="flex" gap={2} mb={2} sx={{ height: 'calc(90vh - 150px)' }}>

//         {/* LEFT: Canvas Area */}
// <Paper

//           sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
// >

//           {/* TABS */}
// <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: '#fafafa' }}>
// <Tabs

//               value={canvasTab}

//               onChange={(e, v) => setCanvasTab(v)}

//               slotProps={{ indicator: { sx: { display: 'none' } } }}
// >
// <Tab

//                 label="Parent Template"

//                 value="parent"

//                 disableRipple

//                 sx={{ color: 'black', '&.Mui-selected': { color: 'black' } }}

//               />
// <Tab

//                 label="Child Template"

//                 value="child"

//                 disableRipple

//                 disabled

//                 sx={{

//                   color: 'black',

//                   '&.Mui-selected': { color: 'black' },

//                   '&.Mui-disabled': { color: 'black' },

//                 }}

//               />
// </Tabs>
// </Box>

//           {/* CANVAS AREA with Drag & Drop */}
// <Box

//             sx={{ flex: 1, overflowY: 'auto', p: 2, bgcolor: '#f0f2f5' }}

//             onDragOver={(e) => handleDragOver(e)}

//             onDrop={handleDropOnCanvas}
// >

//             {canvasTab === 'parent' && (
// <>

//                 {hierarchy.length === 0 ? (
// <Box

//                     sx={{

//                       border: '2px dashed #ccc',

//                       borderRadius: 1,

//                       p: 4,

//                       textAlign: 'center',

//                       bgcolor: 'white',

//                     }}
// >
// <Typography variant="body2" color="text.secondary">

//                       Drag templates here to create hierarchy or use "Add as Parent"

//                       button
// </Typography>
// </Box>

//                 ) : (

//                   hierarchy.map((node) => (
// <RenderNode

//                       key={node.nodeId}

//                       node={node}

//                       level={0}

//                       requestRemove={requestRemove}

//                       onUpdate={updateNode}

//                       onDragStart={handleDragStart}

//                       onDragOver={handleDragOver}

//                       onDragLeave={handleDragLeave}

//                       onDrop={handleDropOnNode}

//                       dragOverNodeId={dragOverNodeId}

//                     />

//                   ))

//                 )}
// </>

//             )}

//             {canvasTab === 'child' && (
// <>

//                 {hierarchy.some((node) => node.children.length > 0) ? (

//                   hierarchy.map((parent) =>

//                     parent.children.map((child) => (
// <RenderNode

//                         key={child.nodeId}

//                         node={child}

//                         level={0}

//                         requestRemove={requestRemove}

//                         onUpdate={updateNode}

//                         onDragStart={handleDragStart}

//                         onDragOver={handleDragOver}

//                         onDragLeave={handleDragLeave}

//                         onDrop={handleDropOnNode}

//                         dragOverNodeId={dragOverNodeId}

//                       />

//                     ))

//                   )

//                 ) : (
// <Typography

//                     variant="body2"

//                     color="text.secondary"

//                     textAlign="center"

//                     mt={4}
// >

//                     No child templates added yet
// </Typography>

//                 )}
// </>

//             )}
// </Box>
// </Paper>

//         {/* RIGHT: Templates */}
// <Paper

//           sx={{

//             width: 320,

//             display: 'flex',

//             flexDirection: 'column',

//             height: '100%',

//           }}
// >
// <Box sx={{ p: 2, borderBottom: '1px solid #e0e0e0' }}>
// <Typography fontWeight={600} mb={1.5}>

//               Template ({filteredTemplates.length})
// </Typography>
// <TextField

//               size="small"

//               fullWidth

//               placeholder="Search fields"

//               value={search}

//               onChange={(e) => setSearch(e.target.value)}

//             />
// </Box>

//           {/* Scrollable list area */}
// <Box sx={{ flex: 1, overflowY: 'auto', p: 2 }}>

//             {filteredTemplates.map((t) => {

//               const isParent = isTemplateParent(t.id);

//               return (
// <Paper

//                   key={t.id}

//                   draggable

//                   onDragStart={(e) => handleDragStart(e, 'template', t)}

//                   sx={{

//                     p: 1.5,

//                     mb: 1,

//                     border: '1px solid #e0e0e0',

//                     cursor: 'move',

//                     '&:hover': {

//                       bgcolor: '#f5f5f5',

//                       borderColor: '#1976d2',

//                     },

//                   }}
// >
// <Box display="flex" alignItems="center" gap={1} mb={1}>
// <DragIndicatorIcon sx={{ fontSize: 18, color: '#999' }} />
// <Typography variant="body2">{t.name}</Typography>
// </Box>
// <Box display="flex" gap={1}>
// <Button

//                       size="small"

//                       variant="outlined"

//                       onClick={() => addAsParent(t)}

//                       disabled={isParent}

//                       sx={{ fontSize: '0.90rem', textTransform: 'none' }}
// >

//                       Add as Parent
// </Button>

//                     {hierarchy.length > 0 && (
// <Button

//                         size="small"

//                         variant="outlined"

//                         onClick={() => openAddChildModal(t)}

//                         sx={{ fontSize: '0.90rem', textTransform: 'none' }}
// >

//                         Add as Child
// </Button>

//                     )}
// </Box>
// </Paper>

//               );

//             })}

//             {filteredTemplates.length === 0 && (
// <Typography

//                 variant="body2"

//                 color="text.secondary"

//                 textAlign="center"

//                 mt={4}
// >

//                 No templates available
// </Typography>

//             )}
// </Box>
// </Paper>
// </Box>

//       {/* ADD CHILD MODAL */}
// <Dialog open={addChildModalOpen} onClose={() => setAddChildModalOpen(false)}>
// <DialogTitle>Select Parent Node</DialogTitle>
// <DialogContent>{renderChildModalFlat()}</DialogContent>
// <DialogActions>
// <Button onClick={() => setAddChildModalOpen(false)}>Cancel</Button>
// </DialogActions>
// </Dialog>

//       {/* CONFIRM DELETE */}
// <Dialog

//         open={confirmDialogOpen}

//         onClose={() => setConfirmDialogOpen(false)}
// >
// <DialogTitle>Confirm Delete</DialogTitle>
// <DialogContent>

//           Removing this template will remove all its child templates.
// </DialogContent>
// <DialogActions>
// <Button onClick={() => setConfirmDialogOpen(false)}>No</Button>
// <Button

//             color="error"

//             onClick={() => {

//               if (toBeDeletedNode) {

//                 removeNode(toBeDeletedNode.nodeId);

//               }

//             }}
// >

//             Yes
// </Button>
// </DialogActions>
// </Dialog>

//       {/* TOASTS */}
// <Snackbar

//         open={toastOpen}

//         autoHideDuration={3000}

//         message={

//           hierarchyId

//             ? 'Template updated successfully'

//             : 'Template hierarchy created successfully'

//         }

//         onClose={() => setToastOpen(false)}

//       />
// <Snackbar

//         open={!!errorToast}

//         autoHideDuration={3000}

//         message={errorToast}

//         onClose={() => setErrorToast('')}

//       />
// </Box>

//   );

// }
 

// 'use client';

// import { useState, useEffect } from 'react';

// import { useRouter, useSearchParams } from 'next/navigation';

// import {

//   Box,

//   Paper,

//   Typography,

//   Button,

//   TextField,

//   Checkbox,

//   Dialog,

//   DialogTitle,

//   DialogContent,

//   DialogActions,

//   Tabs,

//   Tab,

//   IconButton,

//   Popover,

// } from '@mui/material';

// import RemoveIcon from '@mui/icons-material/Remove';

// import MoreVertIcon from '@mui/icons-material/MoreVert';

// import DragIndicatorIcon from '@mui/icons-material/DragIndicator';

// import CloseIcon from '@mui/icons-material/Close';

// import { v4 as uuidv4 } from 'uuid';

// import {

//   getAllTemplates,

//   getProjectRoleTemplateByProjectRoleId,

//   updateProjectRoleTemplateHierarchy,

//   saveTemplateHierarchy,

//   patchHierarchyToProjectRole,

//   copyTemplateProjectRole,

// } from '@/services/projectRoleTemplateMapping/projectRoleTemplate';

// import { showToast } from '@/utils-components/toast'; 

// /* ================= TYPES ================= */

// type TemplateNode = {

//   nodeId: string;

//   templateId: string;

//   name: string;

//   children: TemplateNode[];

//   triggerChildIssue?: boolean;

// };

// type TemplateItem = {

//   id: string;

//   name: string;

// };

// /* ================= HELPERS ================= */

// const normalizeNode = (raw: any): TemplateNode => {

//   const nodeId = uuidv4();

//   const templateId = raw.templateId || raw.id || raw._id || '';

//   const childrenRaw = Array.isArray(raw.children) ? raw.children : [];

//   return {

//     nodeId,

//     templateId,

//     name: raw.name || '',

//     triggerChildIssue: !!raw.triggerChildIssue,

//     children: childrenRaw.map(normalizeNode),

//   };

// };

// const mapToBackendHierarchy = (nodes: TemplateNode[]): any[] =>

//   nodes.map((n) => ({

//     id: n.templateId,

//     templateId: n.templateId,

//     name: n.name,

//     triggerChildIssue: !!n.triggerChildIssue,

//     children: n.children.length ? mapToBackendHierarchy(n.children) : [],

//   }));

// /* ================= RENDER NODE (with Native Drag & Drop) ================= */

// function RenderNode({

//   node,

//   level,

//   requestRemove,

//   onUpdate,

//   onDragStart,

//   onDragOver,

//   onDragLeave,

//   onDrop,

//   dragOverNodeId,

// }: {

//   node: TemplateNode;

//   level: number;

//   requestRemove: (node: TemplateNode) => void;

//   onUpdate: (nodeId: string, name: string, triggerChildIssue: boolean) => void;

//   onDragStart: (e: React.DragEvent, type: 'node', item: any) => void;

//   onDragOver: (e: React.DragEvent, nodeId: string) => void;

//   onDragLeave: (e: React.DragEvent) => void;

//   onDrop: (e: React.DragEvent, nodeId: string) => void;

//   dragOverNodeId: string | null;

// }) {

//   const [localName, setLocalName] = useState(node.name);

//   const [localTrigger, setLocalTrigger] = useState(!!node.triggerChildIssue);

//   const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

//   const handleOpenMenu = (event: React.MouseEvent<HTMLElement>) => {

//     setAnchorEl(event.currentTarget);

//   };

//   const handleCloseMenu = () => {

//     setAnchorEl(null);

//   };

//   const handleTriggerChange = (checked: boolean) => {

//     setLocalTrigger(checked);

//     onUpdate(node.nodeId, localName, checked);

//     handleCloseMenu();

//   };

//   const open = Boolean(anchorEl);

//   const hasChildren = node.children && node.children.length > 0;

//   const isDragOver = dragOverNodeId === node.nodeId;

//   return (
// <Paper

//       draggable

//       onDragStart={(e) => onDragStart(e, 'node', node)}

//       onDragOver={(e) => onDragOver(e, node.nodeId)}

//       onDragLeave={onDragLeave}

//       onDrop={(e) => onDrop(e, node.nodeId)}

//       sx={{

//         p: 2,

//         mt: 1,

//         ml: level * 4,

//         border: isDragOver ? '2px solid #1976d2' : '2px dashed #ccc',

//         borderRadius: 1,

//         bgcolor: isDragOver ? '#e3f2fd' : 'white',

//         cursor: 'move',

//         transition: 'all 0.2s',

//       }}
// >
// <Box display="flex" justifyContent="space-between" alignItems="center">
// <Box display="flex" alignItems="center" gap={1} flex={1}>
// <DragIndicatorIcon sx={{ color: '#666', fontSize: 20 }} />
// <Typography variant="body2" sx={{ flex: 1 }}>

//             {localName}
// </Typography>

//           {localTrigger && (
// <Typography

//               variant="caption"

//               sx={{ color: 'green', fontSize: '0.7rem' }}
// >

//               (Trigger Child ✓)
// </Typography>

//           )}
// </Box>
// <Box display="flex" alignItems="center" gap={0.5}>

//           {hasChildren && (
// <IconButton size="small" onClick={handleOpenMenu}>
// <MoreVertIcon fontSize="small" />
// </IconButton>

//           )}
// <IconButton size="small" onClick={() => requestRemove(node)}>
// <RemoveIcon fontSize="small" />
// </IconButton>
// </Box>
// </Box>

//       {/* Popover for Trigger Child Issue */}

//       {hasChildren && (
// <Popover

//           open={open}

//           anchorEl={anchorEl}

//           onClose={handleCloseMenu}

//           anchorOrigin={{

//             vertical: 'bottom',

//             horizontal: 'right',

//           }}

//           transformOrigin={{

//             vertical: 'top',

//             horizontal: 'right',

//           }}
// >
// <Paper sx={{ p: 2, minWidth: 200 }}>
// <Box

//               display="flex"

//               justifyContent="space-between"

//               alignItems="center"

//               mb={1}
// >
// <Typography variant="body2" fontWeight={600}>

//                 Settings
// </Typography>
// <IconButton size="small" onClick={handleCloseMenu}>
// <CloseIcon fontSize="small" />
// </IconButton>
// </Box>
// <Box display="flex" alignItems="center" gap={1}>
// <Checkbox

//                 size="small"

//                 checked={localTrigger}

//                 onChange={(e) => handleTriggerChange(e.target.checked)}

//               />
// <Typography variant="body2">Trigger Child Issue</Typography>
// </Box>
// </Paper>
// </Popover>

//       )}

//       {/* Children */}

//       {node.children.length > 0 && (
// <Box sx={{ mt: 1 }}>

//           {node.children.map((child) => (
// <RenderNode

//               key={child.nodeId}

//               node={child}

//               level={level + 1}

//               requestRemove={requestRemove}

//               onUpdate={onUpdate}

//               onDragStart={onDragStart}

//               onDragOver={onDragOver}

//               onDragLeave={onDragLeave}

//               onDrop={onDrop}

//               dragOverNodeId={dragOverNodeId}

//             />

//           ))}
// </Box>

//       )}
// </Paper>

//   );

// }

// /* ================= PAGE ================= */

// export default function EditProjectRoleTemplatePage() {

//   const router = useRouter();

//   const searchParams = useSearchParams();

//   const projectRoleId = searchParams.get('projectRoleId');

//   const [hierarchyId, setHierarchyId] = useState<string | null>(null);

//   const [hierarchy, setHierarchy] = useState<TemplateNode[]>([]);

//   const [availableTemplates, setAvailableTemplates] = useState<TemplateItem[]>([]);

//   const [loading, setLoading] = useState(true);

//   const [search, setSearch] = useState('');

//   const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);

//   const [toBeDeletedNode, setToBeDeletedNode] = useState<TemplateNode | null>(null);

//   const [canvasTab, setCanvasTab] = useState<'parent' | 'child'>('parent');

//   const sourceHierarchyId = searchParams.get('sourceHierarchyId');

//   const sourceTemplateId = searchParams.get('sourceTemplateId');

//   const isCopyMode = searchParams.get('isCopy') === 'true';

//   const [originalHierarchyJSON, setOriginalHierarchyJSON] = useState<string>('');

//   // Drag and drop state

//   const [draggedItem, setDraggedItem] = useState<{ type: 'template' | 'node'; item: any } | null>(null);

//   const [dragOverNodeId, setDragOverNodeId] = useState<string | null>(null);

//   const normalizeHierarchyForComparison = (nodes: TemplateNode[]): any[] => {

//     return nodes.map((node) => ({

//       templateId: node.templateId,

//       name: node.name,

//       triggerChildIssue: node.triggerChildIssue || false,

//       children: normalizeHierarchyForComparison(node.children),

//     }));

//   };

//   const hasHierarchyChanged = (): boolean => {

//     const currentNormalized = JSON.stringify(

//       normalizeHierarchyForComparison(hierarchy)

//     );

//     return currentNormalized !== originalHierarchyJSON;

//   };

//   const isTemplateParent = (templateId: string): boolean => {

//     return hierarchy.some((node) => node.templateId === templateId);

//   };

//   /* ---------------- FETCH ---------------- */

//   useEffect(() => {

//     if (!projectRoleId) return;

//     const fetchData = async () => {

//       try {

//         const allTemplatesRes = await getAllTemplates();

//         const rawTemplates = Array.isArray(allTemplatesRes?.data)

//           ? allTemplatesRes.data

//           : allTemplatesRes || [];

//         const allTemplates: TemplateItem[] = rawTemplates.map((t: any) => ({

//           id: String(t.id ?? t._id ?? t.templateId ?? ''),

//           name: t.name ?? t.templateName ?? '',

//         }));

//         let hierarchyNodes: TemplateNode[] = [];

//         let foundHierarchyId: string | null = null;

//         if (isCopyMode && sourceHierarchyId) {

//           console.log('📋 Copy mode detected - loading source hierarchy');

//           const copyDataStr = sessionStorage.getItem('copyModeData');

//           if (copyDataStr) {

//             const copyData = JSON.parse(copyDataStr);

//             if (copyData.sourceHierarchy && Array.isArray(copyData.sourceHierarchy)) {

//               hierarchyNodes = copyData.sourceHierarchy.map(normalizeNode);

//               foundHierarchyId = copyData.sourceHierarchyId;

//             }

//             sessionStorage.removeItem('copyModeData');

//           } else {

//             if (sourceTemplateId) {

//               const template = allTemplates.find((t) => t.id === sourceTemplateId);

//               if (template) {

//                 const node: TemplateNode = {

//                   nodeId: uuidv4(),

//                   templateId: sourceTemplateId,

//                   name: template.name,

//                   children: [],

//                   triggerChildIssue: false,

//                 };

//                 hierarchyNodes = [node];

//               }

//             }

//           }

//         } else {

//           const mappingRes = await getProjectRoleTemplateByProjectRoleId(projectRoleId);

//           const mappingData = Array.isArray(mappingRes.data)

//             ? mappingRes.data

//             : [mappingRes.data];

//           mappingData.forEach((item: any) => {

//             if (

//               item.hierarchyId &&

//               Array.isArray(item.hierarchy) &&

//               item.hierarchy.length > 0

//             ) {

//               const fetchedHierarchy = item.hierarchy.map(normalizeNode);

//               hierarchyNodes.push(...fetchedHierarchy);

//               foundHierarchyId = item.hierarchyId;

//             } else if (item.templateId && !item.hierarchyId) {

//               const template = allTemplates.find((t) => t.id === item.templateId);

//               if (template) {

//                 const node: TemplateNode = {

//                   nodeId: uuidv4(),

//                   templateId: item.templateId,

//                   name: template.name,

//                   children: [],

//                   triggerChildIssue: false,

//                 };

//                 hierarchyNodes.push(node);

//               }

//             }

//           });

//         }

//         setHierarchy(hierarchyNodes);

//         setHierarchyId(foundHierarchyId);

//         setAvailableTemplates(allTemplates);

//         setOriginalHierarchyJSON(

//           JSON.stringify(normalizeHierarchyForComparison(hierarchyNodes))

//         );

//         setLoading(false);

//       } catch (err) {

//         console.error('Failed to fetch hierarchy/templates', err);

//         setLoading(false);

//       }

//     };

//     fetchData();

//   }, [projectRoleId, isCopyMode, sourceHierarchyId, sourceTemplateId]);

//   /* ---------------- DRAG & DROP HANDLERS ---------------- */

//   const handleDragStart = (e: React.DragEvent, type: 'template' | 'node', item: any) => {

//     setDraggedItem({ type, item });

//     e.dataTransfer.effectAllowed = 'move';

//   };

//   const handleDragOver = (e: React.DragEvent, nodeId?: string) => {

//     e.preventDefault();

//     e.stopPropagation();

//     e.dataTransfer.dropEffect = 'move';

//     if (nodeId) {

//       setDragOverNodeId(nodeId);

//     }

//   };

//   const handleDragLeave = (e: React.DragEvent) => {

//     e.preventDefault();

//     setDragOverNodeId(null);

//   };

//   const handleDropOnCanvas = (e: React.DragEvent) => {

//     e.preventDefault();

//     e.stopPropagation();

//     if (!draggedItem) return;

//     if (draggedItem.type === 'template') {

//       const template = draggedItem.item;

//       // Check if template is already a top-level parent

//       if (isTemplateParent(template.id)) {

//         showToast('error', 'This template is already added as a parent');

//         setDraggedItem(null);

//         setDragOverNodeId(null);

//         return;

//       }

//       const node: TemplateNode = {

//         nodeId: uuidv4(),

//         templateId: template.id,

//         name: template.name,

//         children: [],

//         triggerChildIssue: false,

//       };

//       setHierarchy((prev) => [...prev, node]);

//     }

//     setDraggedItem(null);

//     setDragOverNodeId(null);

//   };

//   const isDescendant = (parent: TemplateNode, childId: string): boolean => {

//     if (parent.nodeId === childId) return true;

//     return parent.children.some((child) => isDescendant(child, childId));

//   };

//   const addChildRecursive = (

//     nodes: TemplateNode[],

//     parentId: string,

//     template: TemplateItem

//   ): TemplateNode[] =>

//     nodes.map((node) => {

//       if (node.nodeId === parentId)

//         return {

//           ...node,

//           children: [

//             ...node.children,

//             {

//               nodeId: uuidv4(),

//               templateId: template.id,

//               name: template.name,

//               children: [],

//               triggerChildIssue: false,

//             },

//           ],

//         };

//       return {

//         ...node,

//         children: addChildRecursive(node.children, parentId, template),

//       };

//     });

//   const removeRecursive = (

//     nodes: TemplateNode[],

//     nodeId: string

//   ): { updated: TemplateNode[]; removed?: TemplateNode } => {

//     const updated: TemplateNode[] = [];

//     let removedNode: TemplateNode | undefined;

//     for (const node of nodes) {

//       if (node.nodeId === nodeId) {

//         removedNode = node;

//         continue;

//       }

//       const result = removeRecursive(node.children, nodeId);

//       if (result.removed) removedNode = result.removed;

//       updated.push({ ...node, children: result.updated });

//     }

//     return { updated, removed: removedNode };

//   };

//   const handleDropOnNode = (e: React.DragEvent, targetNodeId: string) => {

//     e.preventDefault();

//     e.stopPropagation();

//     if (!draggedItem) return;

//     if (draggedItem.type === 'template') {

//       const template = draggedItem.item;

//       setHierarchy((prev) => addChildRecursive(prev, targetNodeId, template));

//     } else if (draggedItem.type === 'node') {

//       const sourceNode = draggedItem.item;

//       if (sourceNode.nodeId === targetNodeId || isDescendant(sourceNode, targetNodeId)) {

//         setDraggedItem(null);

//         setDragOverNodeId(null);

//         return;

//       }

//       const removeResult = removeRecursive(hierarchy, sourceNode.nodeId);

//       if (removeResult.removed) {

//         const newHierarchy = addChildRecursive(removeResult.updated, targetNodeId, {

//           id: removeResult.removed.templateId || '',

//           name: removeResult.removed.name,

//         });

//         setHierarchy(newHierarchy);

//       }

//     }

//     setDraggedItem(null);

//     setDragOverNodeId(null);

//   };

//   /* ---------------- REMOVE ---------------- */

//   const requestRemove = (node: TemplateNode) => {

//     if (node.children.length > 0) {

//       setToBeDeletedNode(node);

//       setConfirmDialogOpen(true);

//     } else {

//       removeNode(node.nodeId);

//     }

//   };

//   const removeNode = (nodeId: string) => {

//     const removeRecursive = (nodes: TemplateNode[]): TemplateNode[] =>

//       nodes

//         .map((n) => {

//           if (n.nodeId === nodeId) return null;

//           return {

//             ...n,

//             children: removeRecursive(n.children).filter(Boolean) as TemplateNode[],

//           };

//         })

//         .filter(Boolean) as TemplateNode[];

//     setHierarchy((prev) => removeRecursive(prev));

//     setConfirmDialogOpen(false);

//     setToBeDeletedNode(null);

//   };

//   /* ---------------- UPDATE ---------------- */

//   const updateNode = (nodeId: string, name: string, triggerChildIssue: boolean) => {

//     const updateRecursive = (nodes: TemplateNode[]): TemplateNode[] =>

//       nodes.map((n) => {

//         if (n.nodeId === nodeId) return { ...n, name, triggerChildIssue };

//         return { ...n, children: updateRecursive(n.children) };

//       });

//     setHierarchy((prev) => updateRecursive(prev));

//   };

//   /* ---------------- SAVE ---------------- */

//   const handleSave = async () => {

//     if (!projectRoleId) {

//       showToast('error', 'Project Role ID is missing');

//       return;

//     }

//     if (hierarchy.length === 0) {

//       showToast('error', 'Please add at least one template');

//       return;

//     }

//     try {

//       const hierarchyPayload = mapToBackendHierarchy(hierarchy);

//       if (isCopyMode) {

//         const hierarchyChanged = hasHierarchyChanged();

//         if (hierarchyChanged) {

//           console.log('📝 Hierarchy changed - creating new hierarchy');

//           const payload = { hierarchy: hierarchyPayload };

//           const response = await saveTemplateHierarchy(payload);

//           const newHierarchyId = response.hierarchyId;

//           await copyTemplateProjectRole(sourceTemplateId!, projectRoleId);

//           await patchHierarchyToProjectRole(projectRoleId, newHierarchyId);

//           showToast('success', 'Copied with modifications - new hierarchy created');

//         } else {

//           console.log('✅ No changes - using source hierarchy');

//           await copyTemplateProjectRole(sourceTemplateId!, projectRoleId);

//           await patchHierarchyToProjectRole(projectRoleId, sourceHierarchyId!);

//           showToast('success', 'Copied successfully with original hierarchy');

//         }

//       } else {

//         if (hierarchyId) {

//           const payload = { hierarchy: hierarchyPayload };

//           await updateProjectRoleTemplateHierarchy(hierarchyId, payload);

//           showToast('success', 'Template updated successfully');

//         } else {

//           const payload = { hierarchy: hierarchyPayload };

//           const response = await saveTemplateHierarchy(payload);

//           const newHierarchyId = response.hierarchyId;

//           await patchHierarchyToProjectRole(projectRoleId, newHierarchyId);

//           showToast('success', 'Template hierarchy created successfully');

//           setHierarchyId(newHierarchyId);

//         }

//       }

//       setTimeout(

//         () => router.push('/project-role-template-mapping/datagridprojectrole'),

//         800

//       );

//     } catch (err) {

//       console.error('Save failed', err);

//       showToast('error', 'Failed to save mapping');

//     }

//   };

//   if (loading) return <Typography>Loading...</Typography>;

//   const filteredTemplates = availableTemplates.filter((t) =>

//     t.name.toLowerCase().includes(search.toLowerCase())

//   );

//   return (
// <Box sx={{ bgcolor: '#f5f5f5', minHeight: '100vh', p: 3 }}>

//       {/* HEADER */}
// <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
// <Box>
// <Typography variant="h5" sx={{ fontWeight: 700, color: 'black' }}>

//             Edit Project Role - Template mapping
// </Typography>

//           {projectRoleId && (
// <Typography variant="caption" sx={{ color: 'gray' }}>

//               Project Role ID: {projectRoleId}
// </Typography>

//           )}
// </Box>
// <Box display="flex" gap={2}>
// <Button

//             variant="outlined"

//             onClick={() =>

//               router.push('/project-role-template-mapping/datagridprojectrole')

//             }
// >

//             Cancel
// </Button>
// <Button variant="contained" onClick={handleSave}>

//             Update
// </Button>
// </Box>
// </Box>

//       {/* ROLE + TEMPLATES */}
// <Box display="flex" gap={2} mb={2} sx={{ height: 'calc(90vh - 150px)' }}>

//         {/* LEFT: Canvas Area */}
// <Paper

//           sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
// >

//           {/* TABS */}
// <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: '#fafafa' }}>
// <Tabs

//               value={canvasTab}

//               onChange={(e, v) => setCanvasTab(v)}

//               slotProps={{ indicator: { sx: { display: 'none' } } }}
// >
// <Tab

//                 label="Parent Template"

//                 value="parent"

//                 disableRipple

//                 sx={{ color: 'black', '&.Mui-selected': { color: 'black' } }}

//               />
// <Tab

//                 label="Child Template"

//                 value="child"

//                 disableRipple

//                 disabled

//                 sx={{

//                   color: 'black',

//                   '&.Mui-selected': { color: 'black' },

//                   '&.Mui-disabled': { color: 'black' },

//                 }}

//               />
// </Tabs>
// </Box>

//           {/* CANVAS AREA with Drag & Drop */}
// <Box

//             sx={{ flex: 1, overflowY: 'auto', p: 2, bgcolor: '#f0f2f5' }}

//             onDragOver={(e) => handleDragOver(e)}

//             onDrop={handleDropOnCanvas}
// >

//             {canvasTab === 'parent' && (
// <>

//                 {hierarchy.length === 0 ? (
// <Box

//                     sx={{

//                       border: '2px dashed #ccc',

//                       borderRadius: 1,

//                       p: 4,

//                       textAlign: 'center',

//                       bgcolor: 'white',

//                     }}
// >
// <Typography variant="body2" color="text.secondary">

//                       Drag templates here to create hierarchy
// </Typography>
// </Box>

//                 ) : (

//                   hierarchy.map((node) => (
// <RenderNode

//                       key={node.nodeId}

//                       node={node}

//                       level={0}

//                       requestRemove={requestRemove}

//                       onUpdate={updateNode}

//                       onDragStart={handleDragStart}

//                       onDragOver={handleDragOver}

//                       onDragLeave={handleDragLeave}

//                       onDrop={handleDropOnNode}

//                       dragOverNodeId={dragOverNodeId}

//                     />

//                   ))

//                 )}
// </>

//             )}

//             {canvasTab === 'child' && (
// <>

//                 {hierarchy.some((node) => node.children.length > 0) ? (

//                   hierarchy.map((parent) =>

//                     parent.children.map((child) => (
// <RenderNode

//                         key={child.nodeId}

//                         node={child}

//                         level={0}

//                         requestRemove={requestRemove}

//                         onUpdate={updateNode}

//                         onDragStart={handleDragStart}

//                         onDragOver={handleDragOver}

//                         onDragLeave={handleDragLeave}

//                         onDrop={handleDropOnNode}

//                         dragOverNodeId={dragOverNodeId}

//                       />

//                     ))

//                   )

//                 ) : (
// <Typography

//                     variant="body2"

//                     color="text.secondary"

//                     textAlign="center"

//                     mt={4}
// >

//                     No child templates added yet
// </Typography>

//                 )}
// </>

//             )}
// </Box>
// </Paper>

//         {/* RIGHT: Templates */}
// <Paper

//           sx={{

//             width: 320,

//             display: 'flex',

//             flexDirection: 'column',

//             height: '100%',

//           }}
// >
// <Box sx={{ p: 2, borderBottom: '1px solid #e0e0e0' }}>
// <Typography fontWeight={600} mb={1.5}>

//               Template ({filteredTemplates.length})
// </Typography>
// <TextField

//               size="small"

//               fullWidth

//               placeholder="Search fields"

//               value={search}

//               onChange={(e) => setSearch(e.target.value)}

//             />
// </Box>

//           {/* Scrollable list area */}
// <Box sx={{ flex: 1, overflowY: 'auto', p: 2 }}>

//             {filteredTemplates.map((t) => (
// <Paper

//                 key={t.id}

//                 draggable

//                 onDragStart={(e) => handleDragStart(e, 'template', t)}

//                 sx={{

//                   p: 1.5,

//                   mb: 1,

//                   border: '1px solid #e0e0e0',

//                   cursor: 'move',

//                   '&:hover': {

//                     bgcolor: '#f5f5f5',

//                     borderColor: '#1976d2',

//                   },

//                 }}
// >
// <Box display="flex" alignItems="center" gap={1}>
// <DragIndicatorIcon sx={{ fontSize: 18, color: '#999' }} />
// <Typography variant="body2">{t.name}</Typography>
// </Box>
// </Paper>

//             ))}

//             {filteredTemplates.length === 0 && (
// <Typography

//                 variant="body2"

//                 color="text.secondary"

//                 textAlign="center"

//                 mt={4}
// >

//                 No templates available
// </Typography>

//             )}
// </Box>
// </Paper>
// </Box>

//       {/* CONFIRM DELETE */}
// <Dialog

//         open={confirmDialogOpen}

//         onClose={() => setConfirmDialogOpen(false)}
// >
// <DialogTitle>Confirm Delete</DialogTitle>
// <DialogContent>

//           Removing this template will remove all its child templates.
// </DialogContent>
// <DialogActions>
// <Button onClick={() => setConfirmDialogOpen(false)}>No</Button>
// <Button

//             color="error"

//             onClick={() => {

//               if (toBeDeletedNode) {

//                 removeNode(toBeDeletedNode.nodeId);

//               }

//             }}
// >

//             Yes
// </Button>
// </DialogActions>
// </Dialog>
// </Box>

//   );

// }
 
import EditProjectRoleContainer  from '@/features/project-role-template-mapping/container/EditProjectRoleContainer';

export default function Page(){
  return <EditProjectRoleContainer />
}