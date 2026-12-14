
 

// 'use client';

// import { useState, useEffect } from 'react';

// import {

//  Box,

//  Paper,

//  Typography,

//  Select,

//  MenuItem,

//  Button,

//  TextField,

//  Checkbox,

//  Dialog,

//  DialogTitle,

//  DialogContent,

//  DialogActions,

//  Snackbar,

//  Tabs,

//  Tab,

//  IconButton,

//  Popover,

//  InputAdornment,

// } from '@mui/material';

// import RemoveIcon from '@mui/icons-material/Remove';

// import MoreVertIcon from '@mui/icons-material/MoreVert';

// import DragIndicatorIcon from '@mui/icons-material/DragIndicator';

// import SearchIcon from '@mui/icons-material/Search';

// import {

//  getAllProjectRoles,

//  getProjectDetailsByRoleId,

//  getTemplatesByProjectRoleId,

//  getAllTemplates,

//  saveTemplateHierarchy,

//  patchHierarchyToProjectRole,

//  getEmployeeProjectMappingsByRoleId,

//  getEmployeeById,

//  getProjectByProjectId,

//  deleteTemplateProjectRole,

//  getAllProjectRoleTemplates,

// } from '@/services/projectRoleTemplateMapping/projectRoleTemplate';

// import { GripHorizontal, GripVertical } from 'lucide-react';

// import { Close } from '@mui/icons-material';

// // ---------------- TYPES ----------------

// type TemplateNode = {

//  id: string;

//  templateId?: string;

//  name: string;

//  children: TemplateNode[];

//  triggerChildIssue?: boolean;

// };

// type TemplateItem = {

//  id: string;

//  templateName: string;

//  projectRoleIds?: string[];

// };

// type ProjectRole = {

//  roleId: string;

//  roleName: string;

//  hierarchyId?: string;

// };

// type Project = {

//  projectId: string;

//  projectName: string;

//  employees: any[];

// };

// type EmployeeProjectMapping = {

//  id: string;

//  employeeId: string;

//  projectId: string;

//  projectRoleId: string;

//  systemRoleId: string;

//  assignmentStartDate: string;

//  assignmentEndDate: string;

//  utilizationPercent: number;

//  billabilityType: string | null;

//  status: string | null;

//  sourceSystem: string;

//  createdAt: string;

//  updatedAt: string;

// };

// export type Employee = {

//  id: string;

//  employeeNumber: string;

//  employeeName: string;

//  employeeEmailId: string;

//  employeeOrganization: string;

//  employmentType: string;

//  employeeSiteLocation: string;

//  employeeStatus: string;

//  profileImageFileId: string | null;

//  createdAt: string;

//  updatedAt: string;

// };

// // ---------------- PAGE ----------------

// export default function ProjectRoleTemplateMappingPage() {

//  const [selectedRole, setSelectedRole] = useState<string>('');

//  const [availableTemplates, setAvailableTemplates] = useState<TemplateItem[]>([]);

//  const [hierarchy, setHierarchy] = useState<TemplateNode[]>([]);

//  const [childModalOpen, setChildModalOpen] = useState(false);

//  const [childParentId, setChildParentId] = useState<string | null>(null);

//  const [childTemplate, setChildTemplate] = useState<TemplateItem | null>(null);

//  const [confirmDelete, setConfirmDelete] = useState<TemplateNode | null>(null);

//  const [toastOpen, setToastOpen] = useState(false);

//  const [errorToast, setErrorToast] = useState('');

//  const [search, setSearch] = useState('');

//  const [projectRoles, setProjectRoles] = useState<ProjectRole[]>([]);

//  const [projects, setProjects] = useState<Project[]>([]);

//  const [uniqueProjectIds, setUniqueProjectIds] = useState<string[]>([]);

//  const [uniqueEmployeeIds, setUniqueEmployeeIds] = useState<string[]>([]);

//  const [detailsModalOpen, setDetailsModalOpen] = useState(false);

//  const [activeTab, setActiveTab] = useState<'projects' | 'employees'>('projects');

//  const [employeeMappings, setEmployeeMappings] = useState<EmployeeProjectMapping[]>([]);

//  const [employeeDetailsMap, setEmployeeDetailsMap] = useState<Record<string, Employee>>({});

//  const [loadingEmployees, setLoadingEmployees] = useState(false);

//  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

//  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);

//  const [originalParentTemplateIds, setOriginalParentTemplateIds] = useState<string[]>([]);

//  const [toastMessage, setToastMessage] = useState('');

//  const [originalHierarchyJSON, setOriginalHierarchyJSON] = useState<string>('');

//  const [projectSearchTerm, setProjectSearchTerm] = useState('');

//  const [draggedItem, setDraggedItem] = useState<{ type: 'template' | 'node'; item: any } | null>(null);

//  const [dragOverNodeId, setDragOverNodeId] = useState<string | null>(null);

//  // Check if template exists as a TOP-LEVEL parent

//  const isTemplateTopLevelParent = (templateId: string): boolean => {

//    return hierarchy.some((node) => node.templateId === templateId);

//  };

//  const generateUniqueNodeId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

//  const [projectDetailsMap, setProjectDetailsMap] = useState<

//    Record<string, { id: string; projectName: string }>
// >({});

//  const [canvasTab, setCanvasTab] = useState<'parent' | 'child'>('parent');

//  const normalizeHierarchyForComparison = (nodes: TemplateNode[]): any[] => {

//    return nodes.map(node => ({

//      templateId: node.templateId,

//      name: node.name,

//      triggerChildIssue: node.triggerChildIssue || false,

//      children: normalizeHierarchyForComparison(node.children)

//    }));

//  };

//  const hasHierarchyChanged = (): boolean => {

//    const currentNormalized = JSON.stringify(normalizeHierarchyForComparison(hierarchy));

//    return currentNormalized !== originalHierarchyJSON;

//  };

//  useEffect(() => {

//    if (!selectedRole) {

//      setUniqueProjectIds([]);

//      setUniqueEmployeeIds([]);

//      setEmployeeMappings([]);

//      setProjectDetailsMap({});

//      return;

//    }

//    const fetchCounts = async () => {

//      try {

//        const mappings: EmployeeProjectMapping[] =

//          await getEmployeeProjectMappingsByRoleId(selectedRole);

//        setEmployeeMappings(mappings);

//        const projectSet = new Set<string>();

//        const employeeSet = new Set<string>();

//        mappings.forEach((m) => {

//          if (m.projectId) projectSet.add(m.projectId);

//          if (m.employeeId) employeeSet.add(m.employeeId);

//        });

//        const projectIds = [...projectSet];

//        setUniqueProjectIds(projectIds);

//        setUniqueEmployeeIds([...employeeSet]);

//        const projectResponses = await Promise.all(

//          projectIds.map((id) => getProjectByProjectId(id))

//        );

//        const projectMap: Record<string, { id: string; projectName: string }> = {};

//        projectResponses.forEach((proj) => {

//          if (proj?.id) {

//            projectMap[proj.id] = proj;

//          }

//        });

//        setProjectDetailsMap(projectMap);

//      } catch (err) {

//        console.error('Failed to fetch project/employee counts', err);

//        setUniqueProjectIds([]);

//        setUniqueEmployeeIds([]);

//        setEmployeeMappings([]);

//        setProjectDetailsMap({});

//      }

//    };

//    fetchCounts();

//  }, [selectedRole]);

//  useEffect(() => {

//    if (!selectedRole) return;

//    const fetchEmployees = async () => {

//      setLoadingEmployees(true);

//      try {

//        const mappings: EmployeeProjectMapping[] =

//          await getEmployeeProjectMappingsByRoleId(selectedRole);

//        setEmployeeMappings(mappings);

//        const uniqueEmpIds = [...new Set(mappings.map((m) => m.employeeId))];

//        const empResponses: Employee[] = await Promise.all(

//          uniqueEmpIds.map((id) => getEmployeeById(id))

//        );

//        const empMap: Record<string, Employee> = {};

//        empResponses.forEach((emp: Employee) => {

//          empMap[emp.id] = emp;

//        });

//        setEmployeeDetailsMap(empMap);

//      } catch (err) {

//        console.error('Failed to fetch employee details', err);

//      } finally {

//        setLoadingEmployees(false);

//      }

//    };

//    fetchEmployees();

//  }, [selectedRole]);

//  // ---------------- FETCH PROJECT ROLES ----------------

//  useEffect(() => {

//    const fetchRoles = async () => {

//      try {

//        const roleIds: string[] = await getAllProjectRoles();

//        const allRoleTemplates = await getAllProjectRoleTemplates();

//        const roleHierarchyMap = new Map<string, string>();

//        allRoleTemplates.forEach((template: any) => {

//          if (template.addedProjectRoleIds && template.hierarchyId) {

//            template.addedProjectRoleIds.forEach((roleId: string) => {

//              roleHierarchyMap.set(roleId, template.hierarchyId);

//            });

//          }

//        });

//        const roles: ProjectRole[] = [];

//        for (const id of roleIds) {

//          try {

//            const data = await getProjectDetailsByRoleId(id);

//            if (data?.projectRoleName) {

//              const role: ProjectRole = { 

//                roleId: data.id, 

//                roleName: data.projectRoleName,

//                hierarchyId: roleHierarchyMap.get(id) || undefined

//              };

//              roles.push(role);

//            }

//          } catch (err) {

//            console.error(`Failed to fetch role ${id}:`, err);

//          }

//        }

//        setProjectRoles(roles);

//      } catch (err) {

//        console.error('Failed to fetch project roles', err);

//      }

//    };

//    fetchRoles();

//  }, []);

//  // ---------------- FETCH TEMPLATES AND PROJECTS ON ROLE CHANGE ----------------

//  useEffect(() => {

//    if (!selectedRole) {

//      setHierarchy([]);

//      setAvailableTemplates([]);

//      setProjects([]);

//      setOriginalHierarchyJSON('');

//      return;

//    }

//    const fetchData = async () => {

//      try {

//        const templates: { templateId: string }[] =

//          await getTemplatesByProjectRoleId(selectedRole);

//        const allTemplates: TemplateItem[] =

//          await getAllTemplates();

//        // Keep ALL templates in available list - they can be reused multiple times

//        setAvailableTemplates(allTemplates);

//        const hierarchyWithNames: TemplateNode[] = templates.map(

//          (t: { templateId: string }) => {

//            const template = allTemplates.find(

//              (temp: TemplateItem) => temp.id === t.templateId

//            );

//            return {

//              id: generateUniqueNodeId(),

//              templateId: t.templateId,

//              name: template?.templateName || '',

//              children: [],

//            };

//          }

//        );

//        setHierarchy(hierarchyWithNames);

//        setOriginalParentTemplateIds(

//          templates.map((t: { templateId: string }) => t.templateId)

//        );

//        setOriginalHierarchyJSON(

//          JSON.stringify(normalizeHierarchyForComparison(hierarchyWithNames))

//        );

//      } catch (err) {

//        console.error(err);

//      }

//    };

//    fetchData();

//  }, [selectedRole]);

//  // ---------------- RESET ----------------

//  const resetPage = () => {

//    setSelectedRole('');

//    setHierarchy([]);

//    setAvailableTemplates([]);

//    setProjects([]);

//    setSearch('');

//    setCanvasTab('parent');

//    setOriginalHierarchyJSON('');

//  };

//  // ---------------- ADD PARENT ----------------

//  const addAsParent = (template: TemplateItem) => {

//    if (isTemplateTopLevelParent(template.id)) {

//      setErrorToast('This template is already added as a top-level parent');

//      return;

//    }

//    setHierarchy((prev) => [

//      ...prev,

//      {

//        id: generateUniqueNodeId(),

//        templateId: template.id,

//        name: template.templateName,

//        children: []

//      }

//    ]);

//    // Template stays in available list - can be reused

//  };

//  // ---------------- ADD CHILD ----------------

//  const handleAddChildClick = (template: TemplateItem) => {

//    const countAllNodes = (nodes: TemplateNode[]): number => {

//      let count = nodes.length;

//      nodes.forEach(node => {

//        count += countAllNodes(node.children);

//      });

//      return count;

//    };

//    const totalNodes = countAllNodes(hierarchy);

//    if (totalNodes === 1) {

//      setHierarchy((prev) => addChildRecursive(prev, hierarchy[0].id, template));

//      // Template stays in available list - can be reused

//      return;

//    }

//    setChildTemplate(template);

//    setChildModalOpen(true);

//  };

//  const addChildRecursive = (nodes: TemplateNode[], parentId: string, template: TemplateItem): TemplateNode[] =>

//    nodes.map((node) => {

//      if (node.id === parentId)

//        return {

//          ...node,

//          children: [

//            ...node.children,

//            {

//              id: generateUniqueNodeId(),

//              templateId: template.id,

//              name: template.templateName,

//              children: []

//            }

//          ]

//        };

//      return { ...node, children: addChildRecursive(node.children, parentId, template) };

//    });

//  const handleAddChildConfirm = (nodeId: string) => {

//    if (!childTemplate) {

//      return;

//    }

//    setHierarchy((prev) => addChildRecursive(prev, nodeId, childTemplate));

//    // Template stays in available list - can be reused

//    setChildModalOpen(false);

//    setChildTemplate(null);

//  };

//  // ---------------- REMOVE ----------------

//  const removeRecursive = (nodes: TemplateNode[], nodeId: string): { updated: TemplateNode[]; removed?: TemplateNode } => {

//    const updated: TemplateNode[] = [];

//    let removedNode: TemplateNode | undefined;

//    for (const node of nodes) {

//      if (node.id === nodeId) {

//        removedNode = node;

//        continue;

//      }

//      const result = removeRecursive(node.children, nodeId);

//      if (result.removed) removedNode = result.removed;

//      updated.push({ ...node, children: result.updated });

//    }

//    return { updated, removed: removedNode };

//  };

//  const removeNode = (nodeId: string, removeAllChildren = false) => {

//    const result = removeRecursive(hierarchy, nodeId);

//    if (result.removed) {

//      setHierarchy(result.updated);

//      // Templates always stay in available list - no need to add back

//    }

//  };

//  // ---------------- TOGGLE ----------------

//  const toggleTrigger = (nodeId: string, value: boolean) => {

//    const toggleRecursive = (nodes: TemplateNode[]): TemplateNode[] =>

//      nodes.map((node) => {

//        if (node.id === nodeId) return { ...node, triggerChildIssue: value };

//        return { ...node, children: toggleRecursive(node.children) };

//      });

//    setHierarchy((prev) => toggleRecursive(prev));

//  };

//  // ---------------- DRAG AND DROP HANDLERS ----------------

//  const handleDragStart = (e: React.DragEvent, type: 'template' | 'node', item: any) => {

//    setDraggedItem({ type, item });

//    e.dataTransfer.effectAllowed = 'move';

//  };

//  const handleDragOver = (e: React.DragEvent, nodeId: string) => {

//    e.preventDefault();

//    e.stopPropagation();

//    setDragOverNodeId(nodeId);

//  };

//  const handleDragLeave = (e: React.DragEvent) => {

//    e.preventDefault();

//    setDragOverNodeId(null);

//  };

//  const handleDropOnCanvas = (e: React.DragEvent) => {

//    e.preventDefault();

//    e.stopPropagation();

//    if (!draggedItem) return;

//    if (draggedItem.type === 'template') {

//      addAsParent(draggedItem.item);

//    }

//    setDraggedItem(null);

//    setDragOverNodeId(null);

//  };

//  const handleDropOnNode = (e: React.DragEvent, targetNodeId: string) => {

//    e.preventDefault();

//    e.stopPropagation();

//    if (!draggedItem) return;

//    if (draggedItem.type === 'template') {

//      const template = draggedItem.item;

//      setHierarchy(prev => addChildRecursive(prev, targetNodeId, template));

//      // Template stays in available list

//    } else if (draggedItem.type === 'node') {

//      const sourceNode = draggedItem.item;

//      if (sourceNode.id === targetNodeId || isDescendant(sourceNode, targetNodeId)) {

//        setDraggedItem(null);

//        setDragOverNodeId(null);

//        return;

//      }

//      const removeResult = removeRecursive(hierarchy, sourceNode.id);

//      if (removeResult.removed) {

//        const newHierarchy = addChildRecursive(removeResult.updated, targetNodeId, {

//          id: removeResult.removed.templateId || '',

//          templateName: removeResult.removed.name

//        });

//        setHierarchy(newHierarchy);

//        // Templates always stay in available list

//      }

//    }

//    setDraggedItem(null);

//    setDragOverNodeId(null);

//  };

//  const isDescendant = (parent: TemplateNode, childId: string): boolean => {

//    if (parent.id === childId) return true;

//    return parent.children.some(child => isDescendant(child, childId));

//  };

//  // ---------------- SAVE ----------------

//  const handleSave = async () => {

//    if (!selectedRole) {

//      setErrorToast("Please select a Project Role");

//      return;

//    }

//    if (hierarchy.length === 0) {

//      setErrorToast("Please add at least one template before saving");

//      return;

//    }

//    if (!hasHierarchyChanged()) {

//      setErrorToast("No changes detected");

//      return;

//    }

//    try {

//      const currentParentTemplateIds = hierarchy

//        .map((node) => node.templateId)

//        .filter(Boolean) as string[];

//      const removedParentTemplateIds = originalParentTemplateIds.filter(

//        (id) => !currentParentTemplateIds.includes(id)

//      );

//      const addedParentTemplateIds = currentParentTemplateIds.filter(

//        (id) => !originalParentTemplateIds.includes(id)

//      );

//      const onlyDeletions = removedParentTemplateIds.length > 0 && addedParentTemplateIds.length === 0;

//      if (removedParentTemplateIds.length > 0) {

//        await Promise.all(

//          removedParentTemplateIds.map((templateId) =>

//            deleteTemplateProjectRole(templateId, selectedRole)

//          )

//        );

//      }

//      let successMessage = "";

//      if (!onlyDeletions) {

//        const convertToSaveFormat = (nodes: TemplateNode[]): any[] =>

//          nodes.map((node) => ({

//            id: node.templateId,

//            name: node.name,

//            triggerChildIssue: node.triggerChildIssue || false,

//            children: convertToSaveFormat(node.children),

//          }));

//        const payload = {

//          hierarchy: convertToSaveFormat(hierarchy),

//        };

//        const response = await saveTemplateHierarchy(payload);

//        if (!response || !response.hierarchyId) {

//          setErrorToast("Failed to save: No hierarchy ID returned");

//          return;

//        }

//        const hierarchyId = response.hierarchyId;

//        await patchHierarchyToProjectRole(selectedRole, hierarchyId);

//        successMessage = "Project Role - Template mapping created successfully";

//      } else {

//        successMessage = removedParentTemplateIds.length === 1

//          ? "Template removed successfully"

//          : `${removedParentTemplateIds.length} templates removed successfully`;

//      }

//      setOriginalParentTemplateIds(currentParentTemplateIds);

//      setOriginalHierarchyJSON(

//        JSON.stringify(normalizeHierarchyForComparison(hierarchy))

//      );

//      setToastMessage(successMessage);

//      setToastOpen(true);

//    } catch (error) {

//      console.error("Save failed:", error);

//      setErrorToast("Failed to save mapping");

//    }

//  };

//  // ---------------- FILTER ----------------

//  const filteredTemplates = availableTemplates.filter((t) =>

//    t.templateName.toLowerCase().includes(search.toLowerCase())

//  );

//  const filteredProjectIds = uniqueProjectIds.filter((projectId) => {

//    const projectName = projectDetailsMap[projectId]?.projectName || '';

//    return projectName.toLowerCase().includes(projectSearchTerm.toLowerCase());

//  });

//  // ---------------- RENDER NODES ----------------

//  const renderNode = (node: TemplateNode, level = 0) => {

//    // A node should show the trigger setting if it has at least one child

//    const nodeHasChildren = node.children && node.children.length > 0;

//    const isDragOver = dragOverNodeId === node.id;

//    return (
// <Paper

//        key={node.id}

//        draggable

//        onDragStart={(e) => handleDragStart(e, 'node', node)}

//        onDragOver={(e) => handleDragOver(e, node.id)}

//        onDragLeave={handleDragLeave}

//        onDrop={(e) => handleDropOnNode(e, node.id)}

//        sx={{

//          p: 2,

//          mt: 1,

//          ml: level * 4,

//          border: isDragOver ? '2px solid #1976d2' : '2px dashed #ccc',

//          borderRadius: 1,

//          bgcolor: isDragOver ? '#e3f2fd' : 'white',

//          cursor: 'move',

//          transition: 'all 0.2s',

//        }}
// >
// <Box display="flex" justifyContent="space-between" alignItems="center">
// <Box display="flex" alignItems="center" gap={1}>
// <DragIndicatorIcon sx={{ color: '#666', fontSize: 20 }} />
// <Typography fontWeight={500}>{node.name}</Typography>
// </Box>
// <Box display="flex" alignItems="center" gap={0.5}>

//            {/* Show trigger option if this node has at least one child */}

//            {nodeHasChildren && (
// <IconButton

//                size="small"

//                onClick={(e) => {

//                  setAnchorEl(e.currentTarget);

//                  setActiveNodeId(node.id);

//                }}
// >
// <MoreVertIcon fontSize="small" />
// </IconButton>

//            )}
// <IconButton

//              size="small"

//              onClick={() => {

//                if (node.children && node.children.length > 0) {

//                  setConfirmDelete(node);

//                } else {

//                  removeNode(node.id, false);

//                }

//              }}
// >
// <RemoveIcon fontSize="small" />
// </IconButton>
// </Box>
// </Box>
// <Popover

//          open={Boolean(anchorEl) && activeNodeId === node.id}

//          anchorEl={anchorEl}

//          onClose={() => {

//            setAnchorEl(null);

//            setActiveNodeId(null);

//          }}

//          anchorOrigin={{

//            vertical: "bottom",

//            horizontal: "right",

//          }}
// >
// <Box sx={{ p: 2, minWidth: 250 }}>
// <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
// <IconButton

//                size="small"

//                onClick={() => {

//                  setAnchorEl(null);

//                  setActiveNodeId(null);

//                }}
// >
// <Close fontSize="small" />
// </IconButton>
// </Box>

//            {activeNodeId && (
// <Box display="flex" alignItems="flex-start" gap={1}>
// <Checkbox

//                  size="small"

//                  checked={

//                    (() => {

//                      const findNode = (nodes: TemplateNode[]): TemplateNode | null => {

//                        for (const n of nodes) {

//                          if (n.id === activeNodeId) return n;

//                          const found = findNode(n.children);

//                          if (found) return found;

//                        }

//                        return null;

//                      };

//                      return findNode(hierarchy)?.triggerChildIssue || false;

//                    })()

//                  }

//                  onChange={(e) =>

//                    toggleTrigger(activeNodeId, e.target.checked)

//                  }

//                />
// <Typography variant="body2">

//                  Trigger automatic creation of this child record as a workforce issue
// </Typography>
// </Box>

//            )}
// </Box>
// </Popover>

//        {node.children.map((child) => renderNode(child, level + 1))}
// </Paper>

//    );

//  };

//  // ---------------- RENDER CHILD MODAL ----------------

//  const renderChildModalFlat = () => {

//    const flatList: { id: string; name: string; level: number }[] = [];

//    const addNodeAndChildren = (node: TemplateNode, level: number = 0) => {

//      flatList.push({ id: node.id, name: node.name, level });

//      if (node.children.length > 0) {

//        node.children.forEach((child) => addNodeAndChildren(child, level + 1));

//      }

//    };

//    hierarchy.forEach((parent) => addNodeAndChildren(parent, 0));

//    return flatList.map((node, index) => (
// <Paper

//        key={`${node.id}-${index}`}

//        sx={{

//          p: 1,

//          mb: 1,

//          ml: node.level * 2,

//          cursor: 'pointer',

//          '&:hover': { bgcolor: '#f5f5f5' },

//        }}

//        onClick={() => handleAddChildConfirm(node.id)}
// >
// <Typography>{node.name}</Typography>
// </Paper>

//    ));

//  };

//  return (
// <Box sx={{ bgcolor: "#f5f5f5", height: "100vh", p: 3, overflow: "hidden" }} >

//      {/* HEADER */}
// <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
// <Typography variant="h5" sx={{ fontWeight: 700, color: "black" }}>

//          Create Project Role - Template mapping
// </Typography>
// <Box display="flex" gap={2}>
// <Button variant="outlined" onClick={resetPage}>

//            Cancel
// </Button>

// <Button variant="contained" onClick={handleSave}>

//            Save
// </Button>
// </Box>
// </Box>

//      {/* MAIN LAYOUT */}
// <Box display="flex" gap={2} sx={{ height: "calc(100vh - 110px)" }}>

//        {/* ================= LEFT SIDE (75%) ================= */}
// <Box sx={{ width: "75%", display: "flex", flexDirection: "column", gap: 2 }}>

//          {/* -------- ROW 1 : PROJECT ROLE + COUNT -------- */}
// <Paper sx={{ p: 2.5 }}>
// <Box display="flex" justifyContent="space-between" alignItems="center">
// <Box>
// <Typography fontWeight={600} mb={1}>

//                  Project Role *
// </Typography>
// <Select

//                  size="small"

//                  value={selectedRole}

//                  onChange={(e) => setSelectedRole(e.target.value)}

//                  displayEmpty

//                  sx={{ width: 280, backgroundColor: "white" }}
// >
// <MenuItem value="">Select</MenuItem>

//                  {projectRoles

//                    .filter((role) => {

//                      return !role.hierarchyId || role.roleId === selectedRole;

//                    })

//                    .map((role) => (
// <MenuItem 

//                        key={role.roleId} 

//                        value={role.roleId}
// >

//                        {role.roleName}
// </MenuItem>

//                    ))

//                  }
// </Select>
// </Box>
// <Box textAlign="right">
// <Typography variant="body2" fontWeight={600} mb={0.5}>

//                  Mapping
// </Typography>
// <Typography

//                  variant="body1"

//                  fontWeight={700}

//                  sx={{ cursor: "pointer", textDecoration: "underline" }}

//                  onClick={() => {

//                    setActiveTab("projects");

//                    setDetailsModalOpen(true);

//                  }}
// >

//                  {uniqueProjectIds.length} Project
// </Typography>
// </Box>
// </Box>
// </Paper>

//          {/* -------- ROW 2 : CANVAS -------- */}
// <Paper

//            sx={{

//              flex: 1,

//              display: "flex",

//              flexDirection: "column",

//              overflow: "hidden",

//            }}
// >
// <Box sx={{ borderBottom: 1, borderColor: "divider", bgcolor: "#fafafa" }}>
// <Tabs

//                value={canvasTab}

//                onChange={(e, v) => setCanvasTab(v)}

//                slotProps={{

//                  indicator: {

//                    sx: { display: 'none' },

//                  },

//                }}
// >
// <Tab

//                  label="Parent Template"

//                  value="parent"

//                  disableRipple

//                  sx={{

//                    color: 'black',

//                    '&.Mui-selected': {

//                      color: 'black',

//                    },

//                  }}

//                />
// <Tab

//                  label="Child Template"

//                  value="child"

//                  disableRipple

//                  disabled

//                  sx={{

//                    color: 'black',

//                    '&.Mui-selected': {

//                      color: 'black',

//                    },

//                    '&.Mui-disabled': {

//                      color: 'black',

//                    },

//                  }}

//                />
// </Tabs>
// </Box>

//            {/* Canvas Area - Drop Zone */}
// <Box 

//              sx={{ flex: 1, overflowY: "auto", p: 2, bgcolor: "#f0f2f5" }}

//              onDragOver={(e) => {

//                e.preventDefault();

//                e.dataTransfer.dropEffect = 'move';

//              }}

//              onDrop={handleDropOnCanvas}
// >

//              {canvasTab === "parent" && (
// <>

//                  {hierarchy.map((parent) => renderNode(parent, 0))}

//                  {hierarchy.length === 0 && (
// <Box

//                      sx={{

//                        border: '2px dashed #ccc',

//                        borderRadius: 1,

//                        p: 4,

//                        textAlign: 'center',

//                        bgcolor: 'white',

//                      }}
// >
// <Typography variant="body2" color="text.secondary">

//                        Drag templates here to create hierarchy or use "Add as Parent" button
// </Typography>
// </Box>

//                  )}
// </>

//              )}

//              {canvasTab === "child" && (
// <>

//                  {hierarchy.some((node) => node.children.length > 0) ? (

//                    hierarchy.map((parent) =>

//                      parent.children.map((child) => (
// <Box key={child.id}>{renderNode(child, 0)}</Box>

//                      ))

//                    )

//                  ) : (
// <Typography

//                      variant="body2"

//                      color="text.secondary"

//                      textAlign="center"

//                      mt={4}
// >

//                      No child templates added yet
// </Typography>

//                  )}
// </>

//              )}
// </Box>
// </Paper>
// </Box>

//        {/* ================= RIGHT SIDE (25%) ================= */}
// <Paper

//          sx={{

//            width: "25%",

//            display: "flex",

//            flexDirection: "column",

//            height: "100%",

//          }}
// >
// <Box sx={{ p: 2, borderBottom: "1px solid #e0e0e0" }}>
// <Typography fontWeight={600} mb={1.5}>

//              Templates ({filteredTemplates.length})
// </Typography>
// <TextField

//              size="small"

//              fullWidth

//              placeholder="Search templates"

//              value={search}

//              onChange={(e) => setSearch(e.target.value)}

//            />
// </Box>
// <Box sx={{ flex: 1, overflowY: "auto", p: 2 }}>

//            {filteredTemplates.map((t) => (
// <Paper

//                key={t.id}

//                draggable

//                onDragStart={(e) => handleDragStart(e, 'template', t)}

//                sx={{

//                  p: 1.5,

//                  mb: 1,

//                  border: "1px solid #e0e0e0",

//                  cursor: 'move',

//                  '&:hover': {

//                    bgcolor: '#f5f5f5',

//                    borderColor: '#1976d2',

//                  }

//                }}
// >
// <Box display="flex" alignItems="center" gap={1} mb={1}>
// <Typography variant="body2" sx={{ display: "flex", alignItems: "center", color: "black" }} >
// <GripVertical size={16} style={{ marginRight: 6 }} />

//                    {t.templateName}
// </Typography>
// </Box>
// <Box display="flex" gap={1}>
// <Button

//                    size="small"

//                    variant="outlined"

//                    disabled={!selectedRole || isTemplateTopLevelParent(t.id)}

//                    onClick={() => addAsParent(t)}

//                    sx={{

//                      fontSize: "0.65rem",

//                      minWidth: "auto",

//                      px: 1,

//                      py: 0.3,

//                      height: 24

//                    }}
// >

//                    Add as Parent
// </Button>

//                  {hierarchy.length > 0 && (
// <Button

//                      size="small"

//                      variant="outlined"

//                      disabled={!selectedRole}

//                      onClick={() => handleAddChildClick(t)}

//                      sx={{

//                        fontSize: "0.7rem",

//                        minWidth: "auto",

//                        px: 1,

//                        py: 0.3,

//                        height: 24

//                      }}
// >

//                      Add as Child
// </Button>

//                  )}
// </Box>
// </Paper>

//            ))}

//            {filteredTemplates.length === 0 && (
// <Typography

//                variant="body2"

//                color="text.secondary"

//                textAlign="center"

//                mt={4}
// >

//                No templates available
// </Typography>

//            )}
// </Box>
// </Paper>
// </Box>

//      {/* CHILD MODAL */}
// <Dialog open={childModalOpen} onClose={() => setChildModalOpen(false)}>
// <DialogTitle>Select Parent Node</DialogTitle>
// <DialogContent>{renderChildModalFlat()}</DialogContent>
// <DialogActions>
// <Button onClick={() => setChildModalOpen(false)}>Cancel</Button>
// </DialogActions>
// </Dialog>

//      {/* CONFIRM DELETE */}
// <Dialog open={!!confirmDelete} onClose={() => setConfirmDelete(null)}>
// <DialogTitle>Confirm Delete</DialogTitle>
// <DialogContent>

//          Removing this template will remove all its child templates. Do you want to proceed?
// </DialogContent>
// <DialogActions>
// <Button onClick={() => setConfirmDelete(null)}>No</Button>
// <Button

//            color="error"

//            onClick={() => {

//              if (confirmDelete) {

//                removeNode(confirmDelete.id, true);

//                setConfirmDelete(null);

//              }

//            }}
// >

//            Yes
// </Button>
// </DialogActions>
// </Dialog>

//      {/* DETAILS MODAL */}
// <Dialog open={detailsModalOpen} onClose={() => setDetailsModalOpen(false)} maxWidth="md" fullWidth>
// <DialogTitle>Project Role Details</DialogTitle>
// <DialogContent>
// <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} sx={{ mb: 2 }}>
// <Tab label={`Projects (${uniqueProjectIds.length})`} value="projects" />
// </Tabs>

//          {activeTab === 'projects' && (
// <>
// <TextField

//                size="small"

//                fullWidth

//                placeholder="Search projects"

//                value={projectSearchTerm}

//                onChange={(e) => setProjectSearchTerm(e.target.value)}

//                sx={{ mb: 2 }}

//                InputProps={{

//                  startAdornment: (
// <InputAdornment position="start">
// <SearchIcon />
// </InputAdornment>

//                  ),

//                }}

//              />
// <Box

//                sx={{

//                  display: "grid",

//                  gridTemplateColumns: "repeat(5, 1fr)",

//                  gap: 2,

//                }}
// >

//                {filteredProjectIds.map((projectId) => (
// <Paper key={projectId} sx={{ p: 1.5 }}>
// <Typography variant="body2" sx={{ display: "flex", alignItems: "center", fontSize: "0.8rem", color: "black" }} >
// <GripHorizontal size={14} style={{ marginRight: 6 }} />

//                      {projectDetailsMap[projectId]?.projectName || "Project Name Not Found"}
// </Typography>
// </Paper>

//                ))}
// </Box>
// </>

//          )}
// </DialogContent>
// <DialogActions>
// <Button onClick={() => setDetailsModalOpen(false)}>Close</Button>
// </DialogActions>
// </Dialog>

//      {/* TOASTS */}
// <Snackbar

//        open={toastOpen}

//        autoHideDuration={3000}

//        message={toastMessage}

//        onClose={() => setToastOpen(false)}

//      />
// <Snackbar 

//        open={!!errorToast} 

//        autoHideDuration={3000} 

//        message={errorToast} 

//        onClose={() => setErrorToast('')} 

//      />
// </Box>

//  );

// }
 




// 'use client';

// import { useState, useEffect } from 'react';

// import {

//  Box,

//  Paper,

//  Typography,

//  Select,

//  MenuItem,

//  Button,

//  TextField,

//  Checkbox,

//  Dialog,

//  DialogTitle,

//  DialogContent,

//  DialogActions,

//  Tabs,

//  Tab,

//  IconButton,

//  Popover,

//  InputAdornment,

// } from '@mui/material';

// import { showToast } from '@/utils-components/toast';

// import RemoveIcon from '@mui/icons-material/Remove';

// import MoreVertIcon from '@mui/icons-material/MoreVert';

// import DragIndicatorIcon from '@mui/icons-material/DragIndicator';

// import SearchIcon from '@mui/icons-material/Search';

// import {

//  getAllProjectRoles,

//  getProjectDetailsByRoleId,

//  getTemplatesByProjectRoleId,

//  getAllTemplates,

//  saveTemplateHierarchy,

//  patchHierarchyToProjectRole,

//  getEmployeeProjectMappingsByRoleId,

//  getEmployeeById,

//  getProjectByProjectId,

//  deleteTemplateProjectRole,

//  getAllProjectRoleTemplates,

// } from '@/services/projectRoleTemplateMapping/projectRoleTemplate';

// import { GripHorizontal, GripVertical } from 'lucide-react';

// import { Close } from '@mui/icons-material';

// // ---------------- TYPES ----------------

// type TemplateNode = {

//  id: string;

//  templateId?: string;

//  name: string;

//  children: TemplateNode[];

//  triggerChildIssue?: boolean;

// };

// type TemplateItem = {

//  id: string;

//  templateName: string;

//  projectRoleIds?: string[];

// };

// type ProjectRole = {

//  roleId: string;

//  roleName: string;

//  hierarchyId?: string;

// };

// type Project = {

//  projectId: string;

//  projectName: string;

//  employees: any[];

// };

// type EmployeeProjectMapping = {

//  id: string;

//  employeeId: string;

//  projectId: string;

//  projectRoleId: string;

//  systemRoleId: string;

//  assignmentStartDate: string;

//  assignmentEndDate: string;

//  utilizationPercent: number;

//  billabilityType: string | null;

//  status: string | null;

//  sourceSystem: string;

//  createdAt: string;

//  updatedAt: string;

// };

// export type Employee = {

//  id: string;

//  employeeNumber: string;

//  employeeName: string;

//  employeeEmailId: string;

//  employeeOrganization: string;

//  employmentType: string;

//  employeeSiteLocation: string;

//  employeeStatus: string;

//  profileImageFileId: string | null;

//  createdAt: string;

//  updatedAt: string;

// };

// // ---------------- PAGE ----------------

// export default function ProjectRoleTemplateMappingPage() {

//  const [selectedRole, setSelectedRole] = useState<string>('');

//  const [availableTemplates, setAvailableTemplates] = useState<TemplateItem[]>([]);

//  const [hierarchy, setHierarchy] = useState<TemplateNode[]>([]);

//  const [confirmDelete, setConfirmDelete] = useState<TemplateNode | null>(null);

//  const [search, setSearch] = useState('');

//  const [projectRoles, setProjectRoles] = useState<ProjectRole[]>([]);

//  const [projects, setProjects] = useState<Project[]>([]);

//  const [uniqueProjectIds, setUniqueProjectIds] = useState<string[]>([]);

//  const [uniqueEmployeeIds, setUniqueEmployeeIds] = useState<string[]>([]);

//  const [detailsModalOpen, setDetailsModalOpen] = useState(false);

//  const [activeTab, setActiveTab] = useState<'projects' | 'employees'>('projects');

//  const [employeeMappings, setEmployeeMappings] = useState<EmployeeProjectMapping[]>([]);

//  const [employeeDetailsMap, setEmployeeDetailsMap] = useState<Record<string, Employee>>({});

//  const [loadingEmployees, setLoadingEmployees] = useState(false);

//  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

//  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);

//  const [originalParentTemplateIds, setOriginalParentTemplateIds] = useState<string[]>([]);

//  const [originalHierarchyJSON, setOriginalHierarchyJSON] = useState<string>('');

//  const [projectSearchTerm, setProjectSearchTerm] = useState('');

//  const [draggedItem, setDraggedItem] = useState<{ type: 'template' | 'node'; item: any } | null>(null);

//  const [dragOverNodeId, setDragOverNodeId] = useState<string | null>(null);

//  // Check if template exists as a TOP-LEVEL parent

//  const isTemplateTopLevelParent = (templateId: string): boolean => {

//    return hierarchy.some((node) => node.templateId === templateId);

//  };

//  const generateUniqueNodeId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

//  const [projectDetailsMap, setProjectDetailsMap] = useState<

//    Record<string, { id: string; projectName: string }>
// >({});

//  const [canvasTab, setCanvasTab] = useState<'parent' | 'child'>('parent');

//  const normalizeHierarchyForComparison = (nodes: TemplateNode[]): any[] => {

//    return nodes.map(node => ({

//      templateId: node.templateId,

//      name: node.name,

//      triggerChildIssue: node.triggerChildIssue || false,

//      children: normalizeHierarchyForComparison(node.children)

//    }));

//  };

//  const hasHierarchyChanged = (): boolean => {

//    const currentNormalized = JSON.stringify(normalizeHierarchyForComparison(hierarchy));

//    return currentNormalized !== originalHierarchyJSON;

//  };

//  useEffect(() => {

//    if (!selectedRole) {

//      setUniqueProjectIds([]);

//      setUniqueEmployeeIds([]);

//      setEmployeeMappings([]);

//      setProjectDetailsMap({});

//      return;

//    }

//    const fetchCounts = async () => {

//      try {

//        const mappings: EmployeeProjectMapping[] =

//          await getEmployeeProjectMappingsByRoleId(selectedRole);

//        setEmployeeMappings(mappings);

//        const projectSet = new Set<string>();

//        const employeeSet = new Set<string>();

//        mappings.forEach((m) => {

//          if (m.projectId) projectSet.add(m.projectId);

//          if (m.employeeId) employeeSet.add(m.employeeId);

//        });

//        const projectIds = [...projectSet];

//        setUniqueProjectIds(projectIds);

//        setUniqueEmployeeIds([...employeeSet]);

//        const projectResponses = await Promise.all(

//          projectIds.map((id) => getProjectByProjectId(id))

//        );

//        const projectMap: Record<string, { id: string; projectName: string }> = {};

//        projectResponses.forEach((proj) => {

//          if (proj?.id) {

//            projectMap[proj.id] = proj;

//          }

//        });

//        setProjectDetailsMap(projectMap);

//      } catch (err) {

//        console.error('Failed to fetch project/employee counts', err);

//        setUniqueProjectIds([]);

//        setUniqueEmployeeIds([]);

//        setEmployeeMappings([]);

//        setProjectDetailsMap({});

//      }

//    };

//    fetchCounts();

//  }, [selectedRole]);

//  useEffect(() => {

//    if (!selectedRole) return;

//    const fetchEmployees = async () => {

//      setLoadingEmployees(true);

//      try {

//        const mappings: EmployeeProjectMapping[] =

//          await getEmployeeProjectMappingsByRoleId(selectedRole);

//        setEmployeeMappings(mappings);

//        const uniqueEmpIds = [...new Set(mappings.map((m) => m.employeeId))];

//        const empResponses: Employee[] = await Promise.all(

//          uniqueEmpIds.map((id) => getEmployeeById(id))

//        );

//        const empMap: Record<string, Employee> = {};

//        empResponses.forEach((emp: Employee) => {

//          empMap[emp.id] = emp;

//        });

//        setEmployeeDetailsMap(empMap);

//      } catch (err) {

//        console.error('Failed to fetch employee details', err);

//      } finally {

//        setLoadingEmployees(false);

//      }

//    };

//    fetchEmployees();

//  }, [selectedRole]);

//  // ---------------- FETCH PROJECT ROLES ----------------

//  useEffect(() => {

//    const fetchRoles = async () => {

//      try {

//        const roleIds: string[] = await getAllProjectRoles();

//        const allRoleTemplates = await getAllProjectRoleTemplates();

//        const roleHierarchyMap = new Map<string, string>();

//        allRoleTemplates.forEach((template: any) => {

//          if (template.addedProjectRoleIds && template.hierarchyId) {

//            template.addedProjectRoleIds.forEach((roleId: string) => {

//              roleHierarchyMap.set(roleId, template.hierarchyId);

//            });

//          }

//        });

//        const roles: ProjectRole[] = [];

//        for (const id of roleIds) {

//          try {

//            const data = await getProjectDetailsByRoleId(id);

//            if (data?.projectRoleName) {

//              const role: ProjectRole = {

//                roleId: data.id,

//                roleName: data.projectRoleName,

//                hierarchyId: roleHierarchyMap.get(id) || undefined

//              };

//              roles.push(role);

//            }

//          } catch (err) {

//            console.error(`Failed to fetch role ${id}:`, err);

//          }

//        }

//        setProjectRoles(roles);

//      } catch (err) {

//        console.error('Failed to fetch project roles', err);

//      }

//    };

//    fetchRoles();

//  }, []);

//  // ---------------- FETCH TEMPLATES AND PROJECTS ON ROLE CHANGE ----------------

//  useEffect(() => {

//    if (!selectedRole) {

//      setHierarchy([]);

//      setAvailableTemplates([]);

//      setProjects([]);

//      setOriginalHierarchyJSON('');

//      return;

//    }

//    const fetchData = async () => {

//      try {

//        const templates: { templateId: string }[] =

//          await getTemplatesByProjectRoleId(selectedRole);

//        const allTemplates: TemplateItem[] =

//          await getAllTemplates();

//        // Keep ALL templates in available list - they can be reused multiple times

//        setAvailableTemplates(allTemplates);

//        const hierarchyWithNames: TemplateNode[] = templates.map(

//          (t: { templateId: string }) => {

//            const template = allTemplates.find(

//              (temp: TemplateItem) => temp.id === t.templateId

//            );

//            return {

//              id: generateUniqueNodeId(),

//              templateId: t.templateId,

//              name: template?.templateName || '',

//              children: [],

//            };

//          }

//        );

//        setHierarchy(hierarchyWithNames);

//        setOriginalParentTemplateIds(

//          templates.map((t: { templateId: string }) => t.templateId)

//        );

//        setOriginalHierarchyJSON(

//          JSON.stringify(normalizeHierarchyForComparison(hierarchyWithNames))

//        );

//      } catch (err) {

//        console.error(err);

//      }

//    };

//    fetchData();

//  }, [selectedRole]);

//  // ---------------- RESET ----------------

//  const resetPage = () => {

//    setSelectedRole('');

//    setHierarchy([]);

//    setAvailableTemplates([]);

//    setProjects([]);

//    setSearch('');

//    setCanvasTab('parent');

//    setOriginalHierarchyJSON('');

//  };

//  // ---------------- ADD CHILD (used by drag and drop) ----------------

//  const addChildRecursive = (nodes: TemplateNode[], parentId: string, template: TemplateItem): TemplateNode[] =>

//    nodes.map((node) => {

//      if (node.id === parentId)

//        return {

//          ...node,

//          children: [

//            ...node.children,

//            {

//              id: generateUniqueNodeId(),

//              templateId: template.id,

//              name: template.templateName,

//              children: []

//            }

//          ]

//        };

//      return { ...node, children: addChildRecursive(node.children, parentId, template) };

//    });

//  // ---------------- REMOVE ----------------

//  const removeRecursive = (nodes: TemplateNode[], nodeId: string): { updated: TemplateNode[]; removed?: TemplateNode } => {

//    const updated: TemplateNode[] = [];

//    let removedNode: TemplateNode | undefined;

//    for (const node of nodes) {

//      if (node.id === nodeId) {

//        removedNode = node;

//        continue;

//      }

//      const result = removeRecursive(node.children, nodeId);

//      if (result.removed) removedNode = result.removed;

//      updated.push({ ...node, children: result.updated });

//    }

//    return { updated, removed: removedNode };

//  };

//  const removeNode = (nodeId: string, removeAllChildren = false) => {

//    const result = removeRecursive(hierarchy, nodeId);

//    if (result.removed) {

//      setHierarchy(result.updated);

//    }

//  };

//  // ---------------- TOGGLE ----------------

//  const toggleTrigger = (nodeId: string, value: boolean) => {

//    const toggleRecursive = (nodes: TemplateNode[]): TemplateNode[] =>

//      nodes.map((node) => {

//        if (node.id === nodeId) return { ...node, triggerChildIssue: value };

//        return { ...node, children: toggleRecursive(node.children) };

//      });

//    setHierarchy((prev) => toggleRecursive(prev));

//  };

//  // ---------------- DRAG AND DROP HANDLERS ----------------

//  const handleDragStart = (e: React.DragEvent, type: 'template' | 'node', item: any) => {

//    setDraggedItem({ type, item });

//    e.dataTransfer.effectAllowed = 'move';

//  };

//  const handleDragOver = (e: React.DragEvent, nodeId: string) => {

//    e.preventDefault();

//    e.stopPropagation();

//    setDragOverNodeId(nodeId);

//  };

//  const handleDragLeave = (e: React.DragEvent) => {

//    e.preventDefault();

//    setDragOverNodeId(null);

//  };

//  const handleDropOnCanvas = (e: React.DragEvent) => {

//    e.preventDefault();

//    e.stopPropagation();

//    if (!draggedItem) return;

//    if (draggedItem.type === 'template') {

//      const template = draggedItem.item;

//      // Check if template is already a top-level parent

//      if (isTemplateTopLevelParent(template.id)) {

//        showToast('error', 'This template is already added as a top-level parent');

//        setDraggedItem(null);

//        setDragOverNodeId(null);

//        return;

//      }

//      setHierarchy((prev) => [

//        ...prev,

//        {

//          id: generateUniqueNodeId(),

//          templateId: template.id,

//          name: template.templateName,

//          children: []

//        }

//      ]);

//    }

//    setDraggedItem(null);

//    setDragOverNodeId(null);

//  };

//  const handleDropOnNode = (e: React.DragEvent, targetNodeId: string) => {

//    e.preventDefault();

//    e.stopPropagation();

//    if (!draggedItem) return;

//    if (draggedItem.type === 'template') {

//      const template = draggedItem.item;

//      setHierarchy(prev => addChildRecursive(prev, targetNodeId, template));

//    } else if (draggedItem.type === 'node') {

//      const sourceNode = draggedItem.item;

//      if (sourceNode.id === targetNodeId || isDescendant(sourceNode, targetNodeId)) {

//        setDraggedItem(null);

//        setDragOverNodeId(null);

//        return;

//      }

//      const removeResult = removeRecursive(hierarchy, sourceNode.id);

//      if (removeResult.removed) {

//        const newHierarchy = addChildRecursive(removeResult.updated, targetNodeId, {

//          id: removeResult.removed.templateId || '',

//          templateName: removeResult.removed.name

//        });

//        setHierarchy(newHierarchy);

//      }

//    }

//    setDraggedItem(null);

//    setDragOverNodeId(null);

//  };

//  const isDescendant = (parent: TemplateNode, childId: string): boolean => {

//    if (parent.id === childId) return true;

//    return parent.children.some(child => isDescendant(child, childId));

//  };

//  // ---------------- SAVE ----------------

//  const handleSave = async () => {

//    if (!selectedRole) {

//      showToast('error', "Please select a Project Role");

//      return;

//    }

//    if (hierarchy.length === 0) {

//      showToast('error', "Please add at least one template before saving");

//      return;

//    }

//    if (!hasHierarchyChanged()) {
//     showToast('info', "No changes detected");
//     setTimeout(() => {
//         window.location.reload();
//     }, 3000);  // match your toast duration
//     return;
// }


//    try {

//      const currentParentTemplateIds = hierarchy

//        .map((node) => node.templateId)

//        .filter(Boolean) as string[];

//      const removedParentTemplateIds = originalParentTemplateIds.filter(

//        (id) => !currentParentTemplateIds.includes(id)

//      );

//      const addedParentTemplateIds = currentParentTemplateIds.filter(

//        (id) => !originalParentTemplateIds.includes(id)

//      );

//      const onlyDeletions = removedParentTemplateIds.length > 0 && addedParentTemplateIds.length === 0;

//      if (removedParentTemplateIds.length > 0) {

//        await Promise.all(

//          removedParentTemplateIds.map((templateId) =>

//            deleteTemplateProjectRole(templateId, selectedRole)

//          )

//        );

//      }

//      let successMessage = "";

//      if (!onlyDeletions) {

//        const convertToSaveFormat = (nodes: TemplateNode[]): any[] =>

//          nodes.map((node) => ({

//            id: node.templateId,

//            name: node.name,

//            triggerChildIssue: node.triggerChildIssue || false,

//            children: convertToSaveFormat(node.children),

//          }));

//        const payload = {

//          hierarchy: convertToSaveFormat(hierarchy),

//        };

//        const response = await saveTemplateHierarchy(payload);

//        if (!response || !response.hierarchyId) {

//          showToast('error', "Failed to save: No hierarchy ID returned");

//          return;

//        }

//        const hierarchyId = response.hierarchyId;

//        await patchHierarchyToProjectRole(selectedRole, hierarchyId);

//        successMessage = "Project Role - Template mapping created successfully";

//      } else {

//        successMessage = removedParentTemplateIds.length === 1

//          ? "Template removed successfully"

//          : `${removedParentTemplateIds.length} templates removed successfully`;

//      }

//      setOriginalParentTemplateIds(currentParentTemplateIds);

//      setOriginalHierarchyJSON(

//        JSON.stringify(normalizeHierarchyForComparison(hierarchy))

//      );

//      showToast('success', successMessage);

//      // Refresh page only if it's not just deletions

//      if (!onlyDeletions) {

//        setTimeout(() => {

//          window.location.reload();

//        }, 1000);

//      }

//    } catch (error) {

//      console.error("Save failed:", error);

//      showToast('error', "Failed to save mapping");

//    }

//  };

//  // ---------------- FILTER ----------------

//  const filteredTemplates = availableTemplates.filter((t) =>

//    t.templateName.toLowerCase().includes(search.toLowerCase())

//  );

//  const filteredProjectIds = uniqueProjectIds.filter((projectId) => {

//    const projectName = projectDetailsMap[projectId]?.projectName || '';

//    return projectName.toLowerCase().includes(projectSearchTerm.toLowerCase());

//  });

//  // ---------------- RENDER NODES ----------------

//  const renderNode = (node: TemplateNode, level = 0) => {

//    // A node should show the trigger setting if it has at least one child

//    const nodeHasChildren = node.children && node.children.length > 0;

//    const isDragOver = dragOverNodeId === node.id;

//    return (
// <Paper

//        key={node.id}

//        draggable

//        onDragStart={(e) => handleDragStart(e, 'node', node)}

//        onDragOver={(e) => handleDragOver(e, node.id)}

//        onDragLeave={handleDragLeave}

//        onDrop={(e) => handleDropOnNode(e, node.id)}

//        sx={{

//          p: 2,

//          mt: 1,

//          ml: level * 4,

//          border: isDragOver ? '2px solid #1976d2' : '2px dashed #ccc',

//          borderRadius: 1,

//          bgcolor: isDragOver ? '#e3f2fd' : 'white',

//          cursor: 'move',

//          transition: 'all 0.2s',

//        }}
// >
// <Box display="flex" justifyContent="space-between" alignItems="center">
// <Box display="flex" alignItems="center" gap={1}>
// <DragIndicatorIcon sx={{ color: '#666', fontSize: 20 }} />
// <Typography fontWeight={500}>{node.name}</Typography>
// </Box>
// <Box display="flex" alignItems="center" gap={0.5}>

//            {/* Show trigger option if this node has at least one child */}

//            {nodeHasChildren && (
// <IconButton

//                size="small"

//                onClick={(e) => {

//                  setAnchorEl(e.currentTarget);

//                  setActiveNodeId(node.id);

//                }}
// >
// <MoreVertIcon fontSize="small" />
// </IconButton>

//            )}
// <IconButton

//              size="small"

//              onClick={() => {

//                if (node.children && node.children.length > 0) {

//                  setConfirmDelete(node);

//                } else {

//                  removeNode(node.id, false);

//                }

//              }}
// >
// <RemoveIcon fontSize="small" />
// </IconButton>
// </Box>
// </Box>
// <Popover

//          open={Boolean(anchorEl) && activeNodeId === node.id}

//          anchorEl={anchorEl}

//          onClose={() => {

//            setAnchorEl(null);

//            setActiveNodeId(null);

//          }}

//          anchorOrigin={{

//            vertical: "bottom",

//            horizontal: "right",

//          }}
// >
// <Box sx={{ p: 2, minWidth: 250 }}>
// <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
// <IconButton

//                size="small"

//                onClick={() => {

//                  setAnchorEl(null);

//                  setActiveNodeId(null);

//                }}
// >
// <Close fontSize="small" />
// </IconButton>
// </Box>

//            {activeNodeId && (
// <Box display="flex" alignItems="flex-start" gap={1}>
// <Checkbox

//                  size="small"

//                  checked={

//                    (() => {

//                      const findNode = (nodes: TemplateNode[]): TemplateNode | null => {

//                        for (const n of nodes) {

//                          if (n.id === activeNodeId) return n;

//                          const found = findNode(n.children);

//                          if (found) return found;

//                        }

//                        return null;

//                      };

//                      return findNode(hierarchy)?.triggerChildIssue || false;

//                    })()

//                  }

//                  onChange={(e) =>

//                    toggleTrigger(activeNodeId, e.target.checked)

//                  }

//                />
// <Typography variant="body2">

//                  Trigger automatic creation of this child record as a workforce issue
// </Typography>
// </Box>

//            )}
// </Box>
// </Popover>

//        {node.children.map((child) => renderNode(child, level + 1))}
// </Paper>

//    );

//  };

//  return (
// <Box sx={{ bgcolor: "#f5f5f5", height: "100vh", p: 3, overflow: "hidden" }} >

//      {/* HEADER */}
// <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
// <Typography variant="h5" sx={{ fontWeight: 700, color: "black" }}>

//          Create Project Role - Template mapping
// </Typography>
// <Box display="flex" gap={2}>
// <Button variant="outlined" onClick={resetPage}>

//            Cancel
// </Button>
// <Button variant="contained" onClick={handleSave}>

//            Save
// </Button>
// </Box>
// </Box>

//      {/* MAIN LAYOUT */}
// <Box display="flex" gap={2} sx={{ height: "calc(100vh - 110px)" }}>

//        {/* ================= LEFT SIDE (75%) ================= */}
// <Box sx={{ width: "75%", display: "flex", flexDirection: "column", gap: 2 }}>

//          {/* -------- ROW 1 : PROJECT ROLE + COUNT -------- */}
// <Paper sx={{ p: 2.5 }}>
// <Box display="flex" justifyContent="space-between" alignItems="center">
// <Box>
// <Typography fontWeight={600} mb={1}>

//                  Project Role *
// </Typography>
// <Select

//                  size="small"

//                  value={selectedRole}

//                  onChange={(e) => setSelectedRole(e.target.value)}

//                  displayEmpty

//                  sx={{ width: 280, backgroundColor: "white" }}
// >
// <MenuItem value="">Select</MenuItem>

//                  {projectRoles

//                    .filter((role) => {

//                      return !role.hierarchyId || role.roleId === selectedRole;

//                    })

//                    .map((role) => (
// <MenuItem

//                        key={role.roleId}

//                        value={role.roleId}
// >

//                        {role.roleName}
// </MenuItem>

//                    ))

//                  }
// </Select>
// </Box>
// <Box textAlign="right">
// <Typography variant="body2" fontWeight={600} mb={0.5}>

//                  Mapping
// </Typography>
// <Typography

//                  variant="body1"

//                  fontWeight={700}

//                  sx={{ cursor: "pointer", textDecoration: "underline" }}

//                  onClick={() => {

//                    setActiveTab("projects");

//                    setDetailsModalOpen(true);

//                  }}
// >

//                  {uniqueProjectIds.length} Project
// </Typography>
// </Box>
// </Box>
// </Paper>

//          {/* -------- ROW 2 : CANVAS -------- */}
// <Paper

//            sx={{

//              flex: 1,

//              display: "flex",

//              flexDirection: "column",

//              overflow: "hidden",

//            }}
// >
// <Box sx={{ borderBottom: 1, borderColor: "divider", bgcolor: "#fafafa" }}>
// <Tabs

//                value={canvasTab}

//                onChange={(e, v) => setCanvasTab(v)}

//                slotProps={{

//                  indicator: {

//                    sx: { display: 'none' },

//                  },

//                }}
// >
// <Tab

//                  label="Parent Template"

//                  value="parent"

//                  disableRipple

//                  sx={{

//                    color: 'black',

//                    '&.Mui-selected': {

//                      color: 'black',

//                    },

//                  }}

//                />
// <Tab

//                  label="Child Template"

//                  value="child"

//                  disableRipple

//                  disabled

//                  sx={{

//                    color: 'black',

//                    '&.Mui-selected': {

//                      color: 'black',

//                    },

//                    '&.Mui-disabled': {

//                      color: 'black',

//                    },

//                  }}

//                />
// </Tabs>
// </Box>

//            {/* Canvas Area - Drop Zone */}
// <Box

//              sx={{ flex: 1, overflowY: "auto", p: 2, bgcolor: "#f0f2f5" }}

//              onDragOver={(e) => {

//                e.preventDefault();

//                e.dataTransfer.dropEffect = 'move';

//              }}

//              onDrop={handleDropOnCanvas}
// >

//              {canvasTab === "parent" && (
// <>

//                  {hierarchy.map((parent) => renderNode(parent, 0))}

//                  {hierarchy.length === 0 && (
// <Box

//                      sx={{

//                        border: '2px dashed #ccc',

//                        borderRadius: 1,

//                        p: 4,

//                        textAlign: 'center',

//                        bgcolor: 'white',

//                      }}
// >
// <Typography variant="body2" color="text.secondary">

//                        Drag templates here to create hierarchy
// </Typography>
// </Box>

//                  )}
// </>

//              )}

//              {canvasTab === "child" && (
// <>

//                  {hierarchy.some((node) => node.children.length > 0) ? (

//                    hierarchy.map((parent) =>

//                      parent.children.map((child) => (
// <Box key={child.id}>{renderNode(child, 0)}</Box>

//                      ))

//                    )

//                  ) : (
// <Typography

//                      variant="body2"

//                      color="text.secondary"

//                      textAlign="center"

//                      mt={4}
// >

//                      No child templates added yet
// </Typography>

//                  )}
// </>

//              )}
// </Box>
// </Paper>
// </Box>

//        {/* ================= RIGHT SIDE (25%) ================= */}
// <Paper

//          sx={{

//            width: "25%",

//            display: "flex",

//            flexDirection: "column",

//            height: "100%",

//          }}
// >
// <Box sx={{ p: 2, borderBottom: "1px solid #e0e0e0" }}>
// <Typography fontWeight={600} mb={1.5}>

//              Templates ({filteredTemplates.length})
// </Typography>
// <TextField

//              size="small"

//              fullWidth

//              placeholder="Search templates"

//              value={search}

//              onChange={(e) => setSearch(e.target.value)}

//            />
// </Box>
// <Box sx={{ flex: 1, overflowY: "auto", p: 2 }}>

//            {filteredTemplates.map((t) => (
// <Paper

//                key={t.id}

//                draggable

//                onDragStart={(e) => handleDragStart(e, 'template', t)}

//                sx={{

//                  p: 1.5,

//                  mb: 1,

//                  border: "1px solid #e0e0e0",

//                  cursor: 'move',

//                  '&:hover': {

//                    bgcolor: '#f5f5f5',

//                    borderColor: '#1976d2',

//                  }

//                }}
// >
// <Box display="flex" alignItems="center" gap={1}>
// <Typography variant="body2" sx={{ display: "flex", alignItems: "center", color: "black" }} >
// <GripVertical size={16} style={{ marginRight: 6 }} />

//                    {t.templateName}
// </Typography>
// </Box>
// </Paper>

//            ))}

//            {filteredTemplates.length === 0 && (
// <Typography

//                variant="body2"

//                color="text.secondary"

//                textAlign="center"

//                mt={4}
// >

//                No templates available
// </Typography>

//            )}
// </Box>
// </Paper>
// </Box>

//      {/* CONFIRM DELETE */}
// <Dialog open={!!confirmDelete} onClose={() => setConfirmDelete(null)}>
// <DialogTitle>Confirm Delete</DialogTitle>
// <DialogContent>

//          Removing this template will remove all its child templates. Do you want to proceed?
// </DialogContent>
// <DialogActions>
// <Button onClick={() => setConfirmDelete(null)}>No</Button>
// <Button

//            color="error"

//            onClick={() => {

//              if (confirmDelete) {

//                removeNode(confirmDelete.id, true);

//                setConfirmDelete(null);

//              }

//            }}
// >

//            Yes
// </Button>
// </DialogActions>
// </Dialog>

//      {/* DETAILS MODAL */}
// <Dialog open={detailsModalOpen} onClose={() => setDetailsModalOpen(false)} maxWidth="md" fullWidth>
// <DialogTitle>Project Role Details</DialogTitle>
// <DialogContent>
// <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} sx={{ mb: 2 }}>
// <Tab label={`Projects (${uniqueProjectIds.length})`} value="projects" />
// </Tabs>

//          {activeTab === 'projects' && (
// <>
// <TextField

//                size="small"

//                fullWidth

//                placeholder="Search projects"

//                value={projectSearchTerm}

//                onChange={(e) => setProjectSearchTerm(e.target.value)}

//                sx={{ mb: 2 }}

//                InputProps={{

//                  startAdornment: (
// <InputAdornment position="start">
// <SearchIcon />
// </InputAdornment>

//                  ),

//                }}

//              />
// <Box

//                sx={{

//                  display: "grid",

//                  gridTemplateColumns: "repeat(5, 1fr)",

//                  gap: 2,

//                }}
// >

//                {filteredProjectIds.map((projectId) => (
// <Paper key={projectId} sx={{ p: 1.5 }}>
// <Typography variant="body2" sx={{ display: "flex", alignItems: "center", fontSize: "0.8rem", color: "black" }} >
// <GripHorizontal size={14} style={{ marginRight: 6 }} />

//                      {projectDetailsMap[projectId]?.projectName || "Project Name Not Found"}
// </Typography>
// </Paper>

//                ))}
// </Box>
// </>

//          )}
// </DialogContent>
// <DialogActions>
// <Button onClick={() => setDetailsModalOpen(false)}>Close</Button>
// </DialogActions>
// </Dialog>
// </Box>

//  );

// }
 




import CreateProjectRoleTemplate from '@/features/project-role-template-mapping/container/CreateProjectRoleContainer';

export default function Page(){
  return <CreateProjectRoleTemplate />
}