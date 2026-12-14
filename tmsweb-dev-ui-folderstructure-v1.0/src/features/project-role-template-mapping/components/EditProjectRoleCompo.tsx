
'use client';

import React, { useState } from 'react';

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

} from '@mui/material';

import RemoveIcon from '@mui/icons-material/Remove';

import MoreVertIcon from '@mui/icons-material/MoreVert';

import DragIndicatorIcon from '@mui/icons-material/DragIndicator';

import CloseIcon from '@mui/icons-material/Close';

import { TemplateNode, TemplateItem } from '../types/EditTypes';

/* ================= RENDER NODE ================= */

type RenderNodeProps = {

    node: TemplateNode;

    level: number;

    requestRemove: (node: TemplateNode) => void;

    onUpdate: (nodeId: string, name: string, triggerChildIssue: boolean) => void;

    onDragStart: (e: React.DragEvent, type: 'node', item: any) => void;

    onDragOver: (e: React.DragEvent, nodeId: string) => void;

    onDragLeave: (e: React.DragEvent) => void;

    onDrop: (e: React.DragEvent, nodeId: string) => void;

    dragOverNodeId: string | null;

};

export function RenderNode({

    node,

    level,

    requestRemove,

    onUpdate,

    onDragStart,

    onDragOver,

    onDragLeave,

    onDrop,

    dragOverNodeId,

}: RenderNodeProps) {

    const [localName] = useState(node.name);

    const [localTrigger, setLocalTrigger] = useState(!!node.triggerChildIssue);

    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

    const handleOpenMenu = (event: React.MouseEvent<HTMLElement>) => {

        setAnchorEl(event.currentTarget);

    };

    const handleCloseMenu = () => {

        setAnchorEl(null);

    };

    const handleTriggerChange = (checked: boolean) => {

        setLocalTrigger(checked);

        onUpdate(node.nodeId, localName, checked);

        handleCloseMenu();

    };

    const open = Boolean(anchorEl);

    const hasChildren = node.children && node.children.length > 0;

    const isDragOver = dragOverNodeId === node.nodeId;

    return (
        <Paper

            draggable

            onDragStart={(e) => onDragStart(e, 'node', node)}

            onDragOver={(e) => onDragOver(e, node.nodeId)}

            onDragLeave={onDragLeave}

            onDrop={(e) => onDrop(e, node.nodeId)}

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
                <Box display="flex" alignItems="center" gap={1} flex={1}>
                    <DragIndicatorIcon sx={{ color: '#666', fontSize: 20 }} />
                    <Typography variant="body2" sx={{ flex: 1 }}>

                        {localName}
                    </Typography>

                    {localTrigger && (
                        <Typography variant="caption" sx={{ color: 'green', fontSize: '0.7rem' }}>

                            (Trigger Child ✓)
                        </Typography>

                    )}
                </Box>
                <Box display="flex" alignItems="center" gap={0.5}>

                    {hasChildren && (
                        <IconButton size="small" onClick={handleOpenMenu}>
                            <MoreVertIcon fontSize="small" />
                        </IconButton>

                    )}
                    <IconButton size="small" onClick={() => requestRemove(node)}>
                        <RemoveIcon fontSize="small" />
                    </IconButton>
                </Box>
            </Box>

            {/* Popover for Trigger Child Issue */}

            {hasChildren && (
                <Popover

                    open={open}

                    anchorEl={anchorEl}

                    onClose={handleCloseMenu}

                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}

                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                >
                    <Paper sx={{ p: 2, minWidth: 200 }}>
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                            <Typography variant="body2" fontWeight={600}>

                                Settings
                            </Typography>
                            <IconButton size="small" onClick={handleCloseMenu}>
                                <CloseIcon fontSize="small" />
                            </IconButton>
                        </Box>
                        <Box display="flex" alignItems="center" gap={1}>
                            <Checkbox

                                size="small"

                                checked={localTrigger}

                                onChange={(e) => handleTriggerChange(e.target.checked)}

                            />
                            <Typography variant="body2">Trigger Child Issue</Typography>
                        </Box>
                    </Paper>
                </Popover>

            )}

            {/* Children */}

            {node.children.length > 0 && (
                <Box sx={{ mt: 1 }}>

                    {node.children.map((child) => (
                        <RenderNode

                            key={child.nodeId}

                            node={child}

                            level={level + 1}

                            requestRemove={requestRemove}

                            onUpdate={onUpdate}

                            onDragStart={onDragStart}

                            onDragOver={onDragOver}

                            onDragLeave={onDragLeave}

                            onDrop={onDrop}

                            dragOverNodeId={dragOverNodeId}

                        />

                    ))}
                </Box>

            )}
        </Paper>

    );

}

/* ================= TEMPLATE LIST (right panel) ================= */

type TemplateListProps = {

    filteredTemplates: TemplateItem[];

    search: string;

    onSearchChange: (value: string) => void;

    onDragStart: (e: React.DragEvent, type: 'template', item: any) => void;

};

export function TemplateList({

    filteredTemplates,

    search,

    onSearchChange,

    onDragStart,

}: TemplateListProps) {

    return (
        <Paper sx={{ width: 320, display: 'flex', flexDirection: 'column', height: '100%' }}>
            <Box sx={{ p: 2, borderBottom: '1px solid #e0e0e0' }}>
                <Typography fontWeight={600} mb={1.5}>

                    Template ({filteredTemplates.length})
                </Typography>
                <TextField

                    size="small"

                    fullWidth

                    placeholder="Search fields"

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
                            <DragIndicatorIcon sx={{ fontSize: 18, color: '#999' }} />
                            <Typography variant="body2">{t.name}</Typography>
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

/* ================= CONFIRM DELETE DIALOG ================= */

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

                Removing this template will remove all its child templates.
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

/* ================= PAGE HEADER ================= */

type PageHeaderProps = {

    projectRoleId: string;

    loading: boolean;

    projectRoleName: string;

    onCancel: () => void;

    onSave: () => void;

};

export function PageHeader({

    projectRoleId,

    loading,

    projectRoleName,

    onCancel,

    onSave,

}: PageHeaderProps) {

    return (
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Box>
                <Typography variant="h5" sx={{ fontWeight: 700, color: 'black' }}>

                    Edit Project Role - Template mapping
                </Typography>

                {projectRoleId && (
                    <Typography variant="subtitle1" sx={{ fontWeight: 400, color: 'black' }}>

                        Project Role: {loading ? 'Loading...' : projectRoleName}
                    </Typography>

                )}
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

                    UPDATE
                </Button>
            </Box>
        </Box>

    );

}

/* ================= CANVAS AREA ================= */

type CanvasAreaProps = {

    canvasTab: 'parent' | 'child';

    onTabChange: (v: 'parent' | 'child') => void;

    hierarchy: TemplateNode[];

    dragOverNodeId: string | null;

    requestRemove: (node: TemplateNode) => void;

    updateNode: (nodeId: string, name: string, triggerChildIssue: boolean) => void;

    onDragStart: (e: React.DragEvent, type: 'template' | 'node', item: any) => void;

    onDragOver: (e: React.DragEvent, nodeId?: string) => void;

    onDragLeave: (e: React.DragEvent) => void;

    onDropOnCanvas: (e: React.DragEvent) => void;

    onDropOnNode: (e: React.DragEvent, nodeId: string) => void;

};

export function CanvasArea({

    canvasTab,

    onTabChange,

    hierarchy,

    dragOverNodeId,

    requestRemove,

    updateNode,

    onDragStart,

    onDragOver,

    onDragLeave,

    onDropOnCanvas,

    onDropOnNode,

}: CanvasAreaProps) {

    return (
        <Paper sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

            {/* TABS */}
            <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: '#fafafa' }}>
                <Tabs

                    value={canvasTab}

                    onChange={(e, v) => onTabChange(v)}

                    slotProps={{ indicator: { sx: { display: 'none' } } }}
                >
                    <Tab

                        label="Parent Template"

                        value="parent"

                        disableRipple

                        sx={{ color: 'black', '&.Mui-selected': { color: 'black' } }}

                    />
                    <Tab

                        label="Child Template"

                        value="child"

                        disableRipple

                        disabled

                        sx={{

                            color: 'black',

                            '&.Mui-selected': { color: 'black' },

                            '&.Mui-disabled': { color: 'black' },

                        }}

                    />
                </Tabs>
            </Box>

            {/* CANVAS DROP ZONE */}
            <Box

                sx={{ flex: 1, overflowY: 'auto', p: 2, bgcolor: '#f0f2f5' }}

                onDragOver={(e) => onDragOver(e)}

                onDrop={onDropOnCanvas}
            >

                {canvasTab === 'parent' && (
                    <>

                        {hierarchy.length === 0 ? (
                            <Box

                                sx={{

                                    border: '2px dashed #ccc',

                                    borderRadius: 1,

                                    p: 4,

                                    textAlign: 'center',

                                    bgcolor: 'white',

                                }}
                            >
                                <Typography variant="body2" color="text.secondary">

                                    Drag templates here to create hierarchy
                                </Typography>
                            </Box>

                        ) : (

                            hierarchy.map((node) => (
                                <RenderNode

                                    key={node.nodeId}

                                    node={node}

                                    level={0}

                                    requestRemove={requestRemove}

                                    onUpdate={updateNode}

                                    onDragStart={onDragStart}

                                    onDragOver={onDragOver}

                                    onDragLeave={onDragLeave}

                                    onDrop={onDropOnNode}

                                    dragOverNodeId={dragOverNodeId}

                                />

                            ))

                        )}
                    </>

                )}

                {canvasTab === 'child' && (
                    <>

                        {hierarchy.some((node) => node.children.length > 0) ? (

                            hierarchy.map((parent) =>

                                parent.children.map((child) => (
                                    <RenderNode

                                        key={child.nodeId}

                                        node={child}

                                        level={0}

                                        requestRemove={requestRemove}

                                        onUpdate={updateNode}

                                        onDragStart={onDragStart}

                                        onDragOver={onDragOver}

                                        onDragLeave={onDragLeave}

                                        onDrop={onDropOnNode}

                                        dragOverNodeId={dragOverNodeId}

                                    />

                                ))

                            )

                        ) : (
                            <Typography variant="body2" color="text.secondary" textAlign="center" mt={4}>

                                No child templates added yet
                            </Typography>

                        )}
                    </>

                )}
            </Box>
        </Paper>

    );

}
