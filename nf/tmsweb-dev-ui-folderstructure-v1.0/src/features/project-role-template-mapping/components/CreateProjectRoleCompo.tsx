'use client';

import React from 'react';

import {

    Box,

    Paper,

    Typography,

    Button,

    TextField,

    Checkbox,

    Dialog,

    DialogTitle,

    DialogContent,

    DialogActions,

    Tabs,

    Tab,

    IconButton,

    Popover,

    InputAdornment,

} from '@mui/material';

import RemoveIcon from '@mui/icons-material/Remove';

import MoreVertIcon from '@mui/icons-material/MoreVert';

import DragIndicatorIcon from '@mui/icons-material/DragIndicator';

import SearchIcon from '@mui/icons-material/Search';

import { GripHorizontal, GripVertical } from 'lucide-react';

import { Close } from '@mui/icons-material';

import { TemplateNode, TemplateItem, Employee } from '../types/CreateProjectRoletypes';

// ---------------- TEMPLATE NODE (recursive) ----------------

type TemplateNodeCardProps = {

    node: TemplateNode;

    level?: number;

    dragOverNodeId: string | null;

    anchorEl: HTMLElement | null;

    activeNodeId: string | null;

    hierarchy: TemplateNode[];

    onDragStart: (e: React.DragEvent, type: 'template' | 'node', item: any) => void;

    onDragOver: (e: React.DragEvent, nodeId: string) => void;

    onDragLeave: (e: React.DragEvent) => void;

    onDrop: (e: React.DragEvent, nodeId: string) => void;

    onOpenMenu: (e: React.MouseEvent<HTMLElement>, nodeId: string) => void;

    onCloseMenu: () => void;

    onRemove: (nodeId: string, hasChildren: boolean) => void;

    onToggleTrigger: (nodeId: string, value: boolean) => void;

};

export function TemplateNodeCard({

    node,

    level = 0,

    dragOverNodeId,

    anchorEl,

    activeNodeId,

    hierarchy,

    onDragStart,

    onDragOver,

    onDragLeave,

    onDrop,

    onOpenMenu,

    onCloseMenu,

    onRemove,

    onToggleTrigger,

}: TemplateNodeCardProps) {

    const nodeHasChildren = node.children && node.children.length > 0;

    const isDragOver = dragOverNodeId === node.id;

    const findNode = (nodes: TemplateNode[]): TemplateNode | null => {

        for (const n of nodes) {

            if (n.id === activeNodeId) return n;

            const found = findNode(n.children);

            if (found) return found;

        }

        return null;

    };

    return (
        <Paper

            key={node.id}

            draggable

            onDragStart={(e) => onDragStart(e, 'node', node)}

            onDragOver={(e) => onDragOver(e, node.id)}

            onDragLeave={onDragLeave}

            onDrop={(e) => onDrop(e, node.id)}

            sx={{

                p: 2,

                mt: 1,

                ml: level * 4,

                border: isDragOver ? '2px solid #1976d2' : '2px dashed #ccc',

                borderRadius: 1,

                bgcolor: isDragOver ? '#e3f2fd' : 'white',

                cursor: 'move',

                transition: 'all 0.2s',

            }}
        >
            <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box display="flex" alignItems="center" gap={1}>
                    <DragIndicatorIcon sx={{ color: '#666', fontSize: 20 }} />
                    <Typography fontWeight={500}>{node.name}</Typography>
                </Box>
                <Box display="flex" alignItems="center" gap={0.5}>

                    {nodeHasChildren && (
                        <IconButton

                            size="small"

                            onClick={(e) => onOpenMenu(e.currentTarget as any, node.id)}
                        >
                            <MoreVertIcon fontSize="small" />
                        </IconButton>

                    )}
                    <IconButton

                        size="small"

                        onClick={() => onRemove(node.id, nodeHasChildren)}
                    >
                        <RemoveIcon fontSize="small" />
                    </IconButton>
                </Box>
            </Box>
            <Popover

                open={Boolean(anchorEl) && activeNodeId === node.id}

                anchorEl={anchorEl}

                onClose={onCloseMenu}

                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Box sx={{ p: 2, minWidth: 250 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                        <IconButton size="small" onClick={onCloseMenu}>
                            <Close fontSize="small" />
                        </IconButton>
                    </Box>

                    {activeNodeId && (
                        <Box display="flex" alignItems="flex-start" gap={1}>
                            <Checkbox

                                size="small"

                                checked={findNode(hierarchy)?.triggerChildIssue || false}

                                onChange={(e) => onToggleTrigger(activeNodeId, e.target.checked)}

                            />
                            <Typography variant="body2">

                                Trigger automatic creation of this child record as a workforce issue
                            </Typography>
                        </Box>

                    )}
                </Box>
            </Popover>

            {node.children.map((child) => (
                <TemplateNodeCard

                    key={child.id}

                    node={child}

                    level={level + 1}

                    dragOverNodeId={dragOverNodeId}

                    anchorEl={anchorEl}

                    activeNodeId={activeNodeId}

                    hierarchy={hierarchy}

                    onDragStart={onDragStart}

                    onDragOver={onDragOver}

                    onDragLeave={onDragLeave}

                    onDrop={onDrop}

                    onOpenMenu={onOpenMenu}

                    onCloseMenu={onCloseMenu}

                    onRemove={onRemove}

                    onToggleTrigger={onToggleTrigger}

                />

            ))}
        </Paper>

    );

}

// ---------------- TEMPLATE LIST (right panel) ----------------

type TemplateListProps = {

    filteredTemplates: TemplateItem[];

    search: string;

    onSearchChange: (value: string) => void;

    onDragStart: (e: React.DragEvent, type: 'template' | 'node', item: any) => void;

};

export function TemplateList({

    filteredTemplates,

    search,

    onSearchChange,

    onDragStart,

}: TemplateListProps) {

    return (
        <Paper sx={{ width: '25%', display: 'flex', flexDirection: 'column', height: '100%' }}>
            <Box sx={{ p: 2, borderBottom: '1px solid #e0e0e0' }}>
                <Typography fontWeight={600} mb={1.5}>

                    Templates ({filteredTemplates.length})
                </Typography>
                <TextField

                    size="small"

                    fullWidth

                    placeholder="Search templates"

                    value={search}

                    onChange={(e) => onSearchChange(e.target.value)}

                />
            </Box>
            <Box sx={{ flex: 1, overflowY: 'auto', p: 2 }}>

                {filteredTemplates.map((t) => (
                    <Paper

                        key={t.id}

                        draggable

                        onDragStart={(e) => onDragStart(e, 'template', t)}

                        sx={{

                            p: 1.5,

                            mb: 1,

                            border: '1px solid #e0e0e0',

                            cursor: 'move',

                            '&:hover': { bgcolor: '#f5f5f5', borderColor: '#1976d2' },

                        }}
                    >
                        <Box display="flex" alignItems="center" gap={1}>
                            <Typography

                                variant="body2"

                                sx={{ display: 'flex', alignItems: 'center', color: 'black' }}
                            >
                                <GripVertical size={16} style={{ marginRight: 6 }} />

                                {t.templateName}
                            </Typography>
                        </Box>
                    </Paper>

                ))}

                {filteredTemplates.length === 0 && (
                    <Typography variant="body2" color="text.secondary" textAlign="center" mt={4}>

                        No templates available
                    </Typography>

                )}
            </Box>
        </Paper>

    );

}

// ---------------- CONFIRM DELETE DIALOG ----------------

type ConfirmDeleteDialogProps = {

    open: boolean;

    onClose: () => void;

    onConfirm: () => void;

};

export function ConfirmDeleteDialog({ open, onClose, onConfirm }: ConfirmDeleteDialogProps) {

    return (
        <Dialog open={open} onClose={onClose}>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogContent>

                Removing this template will remove all its child templates. Do you want to proceed?
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>No</Button>
                <Button color="error" onClick={onConfirm}>

                    Yes
                </Button>
            </DialogActions>
        </Dialog>

    );

}

// ---------------- DETAILS MODAL ----------------

type DetailsModalProps = {

    open: boolean;

    onClose: () => void;

    activeTab: 'projects' | 'employees';

    onTabChange: (tab: 'projects' | 'employees') => void;

    uniqueProjectIds: string[];

    filteredProjectIds: string[];

    projectDetailsMap: Record<string, { id: string; projectName: string }>;

    projectSearchTerm: string;

    onProjectSearchChange: (value: string) => void;

};

export function DetailsModal({

    open,

    onClose,

    activeTab,

    onTabChange,

    uniqueProjectIds,

    filteredProjectIds,

    projectDetailsMap,

    projectSearchTerm,

    onProjectSearchChange,

}: DetailsModalProps) {

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>Project Role Details</DialogTitle>
            <DialogContent>
                <Tabs

                    value={activeTab}

                    onChange={(_, v) => onTabChange(v)}

                    sx={{ mb: 2 }}
                >
                    <Tab label={`Projects (${uniqueProjectIds.length})`} value="projects" />
                </Tabs>

                {activeTab === 'projects' && (
                    <>
                        <TextField

                            size="small"

                            fullWidth

                            placeholder="Search projects"

                            value={projectSearchTerm}

                            onChange={(e) => onProjectSearchChange(e.target.value)}

                            sx={{ mb: 2 }}

                            InputProps={{

                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon />
                                    </InputAdornment>

                                ),

                            }}

                        />
                        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 2 }}>

                            {filteredProjectIds.map((projectId) => (
                                <Paper key={projectId} sx={{ p: 1.5 }}>
                                    <Typography

                                        variant="body2"

                                        sx={{ display: 'flex', alignItems: 'center', fontSize: '0.8rem', color: 'black' }}
                                    >
                                        <GripHorizontal size={14} style={{ marginRight: 6 }} />

                                        {projectDetailsMap[projectId]?.projectName || 'Project Name Not Found'}
                                    </Typography>
                                </Paper>

                            ))}
                        </Box>
                    </>

                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Close</Button>
            </DialogActions>
        </Dialog>

    );

}

// ---------------- PAGE HEADER ----------------

type PageHeaderProps = {

    onBack: () => void;

    onCancel: () => void;

    onSave: () => void;

};

export function PageHeader({ onBack, onCancel, onSave }: PageHeaderProps) {

    return (
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Box display="flex" alignItems="center" gap={2}>
                <Button

                    variant="outlined"

                    sx={{ borderRadius: '999px', minWidth: '40px', padding: '6px 12px' }}

                    onClick={onBack}
                >

                    ←
                </Button>
                <Typography variant="h5" sx={{ fontWeight: 700, color: 'black' }}>

                    Create Project Role - Template mapping
                </Typography>
            </Box>
            <Box display="flex" gap={2}>
                <Button variant="outlined" sx={{ borderRadius: '999px' }} onClick={onCancel}>

                    Cancel
                </Button>
                <Button

                    variant="contained"

                    sx={{

                        background: 'linear-gradient(to right, #2d71a2, #9193de)',

                        color: '#fff',

                        borderRadius: '999px',

                        padding: '10px 28px',

                        fontWeight: 600,

                        textTransform: 'none',

                        boxShadow: '0 4px 12px rgba(45, 113, 162, 0.3)',

                        transition: 'all 0.3s ease',

                        '&:hover': {

                            background: 'linear-gradient(to right, #265f8a, #7a7ccf)',

                            boxShadow: '0 6px 16px rgba(45, 113, 162, 0.4)',

                        },

                    }}

                    onClick={onSave}
                >

                    SAVE
                </Button>
            </Box>
        </Box>

    );

}
