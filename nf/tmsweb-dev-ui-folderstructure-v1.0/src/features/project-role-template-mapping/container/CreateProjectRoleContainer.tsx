'use client';

import React from 'react';

import {

    Box,

    Paper,

    Typography,

    Select,

    MenuItem,

    Tabs,

    Tab,

} from '@mui/material';

import { useRouter } from 'next/navigation';

import { useProjectRoleTemplate } from '../hooks/CreateProjectRolehooks';

import {

    TemplateNodeCard,

    TemplateList,

    ConfirmDeleteDialog,

    DetailsModal,

    PageHeader,

} from '../components/CreateProjectRoleCompo';

// ---------------- PAGE CONTAINER ----------------

export default function CreateProjectRoleTemplate() {

    const router = useRouter();

    const {

        // state

        selectedRole,

        setSelectedRole,

        hierarchy,

        confirmDelete,

        setConfirmDelete,

        search,

        setSearch,

        projectRoles,

        uniqueProjectIds,

        detailsModalOpen,

        setDetailsModalOpen,

        activeTab,

        setActiveTab,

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

    } = useProjectRoleTemplate();

    const handleOpenMenu = (el: HTMLElement, nodeId: string) => {

        setAnchorEl(el);

        setActiveNodeId(nodeId);

    };

    const handleCloseMenu = () => {

        setAnchorEl(null);

        setActiveNodeId(null);

    };

    const handleRemoveNode = (nodeId: string, hasChildren: boolean) => {

        const node = findNodeById(hierarchy, nodeId);

        if (hasChildren && node) {

            setConfirmDelete(node);

        } else {

            removeNode(nodeId, false);

        }

    };

    // Helper to find a node by id anywhere in the tree

    const findNodeById = (nodes: any[], id: string): any | null => {

        for (const n of nodes) {

            if (n.id === id) return n;

            const found = findNodeById(n.children, id);

            if (found) return found;

        }

        return null;

    };

    return (
        <Box sx={{ bgcolor: '#f5f5f5', height: '100vh', p: 3, overflow: 'hidden' }}>

            {/* HEADER */}
            <PageHeader

                onBack={() =>

                    router.push('/projectRoleTemplateMapping/datagridprojectrole')

                }

                onCancel={resetPage}

                onSave={handleSave}

            />

            {/* MAIN LAYOUT */}
            <Box display="flex" gap={2} sx={{ height: 'calc(100vh - 110px)' }}>

                {/* ================= LEFT SIDE (75%) ================= */}
                <Box sx={{ width: '75%', display: 'flex', flexDirection: 'column', gap: 2 }}>

                    {/* -------- ROW 1: PROJECT ROLE + COUNT -------- */}
                    <Paper sx={{ p: 2.5 }}>
                        <Box display="flex" justifyContent="space-between" alignItems="center">
                            <Box>
                                <Typography fontWeight={600} mb={1}>

                                    Project Role *
                                </Typography>
                                <Select

                                    size="small"

                                    value={selectedRole}

                                    onChange={(e) => setSelectedRole(e.target.value)}

                                    displayEmpty

                                    sx={{ width: 280, backgroundColor: 'white' }}
                                >
                                    <MenuItem value="">Select</MenuItem>

                                    {projectRoles

                                        .filter((role) => !role.hierarchyId || role.roleId === selectedRole)

                                        .map((role) => (
                                            <MenuItem key={role.roleId} value={role.roleId}>

                                                {role.roleName}
                                            </MenuItem>

                                        ))}
                                </Select>
                            </Box>
                            <Box textAlign="right">
                                <Typography variant="body2" fontWeight={600} mb={0.5}>

                                    Mapping
                                </Typography>
                                <Typography

                                    variant="body1"

                                    fontWeight={700}

                                    sx={{ cursor: 'pointer', textDecoration: 'underline' }}

                                    onClick={() => {

                                        setActiveTab('projects');

                                        setDetailsModalOpen(true);

                                    }}
                                >

                                    {uniqueProjectIds.length} Project
                                </Typography>
                            </Box>
                        </Box>
                    </Paper>

                    {/* -------- ROW 2: CANVAS -------- */}
                    <Paper

                        sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
                    >
                        <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: '#fafafa' }}>
                            <Tabs

                                value={canvasTab}

                                onChange={(e, v) => setCanvasTab(v)}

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

                        {/* Canvas Drop Zone */}
                        <Box

                            sx={{ flex: 1, overflowY: 'auto', p: 2, bgcolor: '#f0f2f5' }}

                            onDragOver={(e) => {

                                e.preventDefault();

                                e.dataTransfer.dropEffect = 'move';

                            }}

                            onDrop={handleDropOnCanvas}
                        >

                            {canvasTab === 'parent' && (
                                <>

                                    {hierarchy.map((parent) => (
                                        <TemplateNodeCard

                                            key={parent.id}

                                            node={parent}

                                            level={0}

                                            dragOverNodeId={dragOverNodeId}

                                            anchorEl={anchorEl}

                                            activeNodeId={activeNodeId}

                                            hierarchy={hierarchy}

                                            onDragStart={handleDragStart}

                                            onDragOver={handleDragOver}

                                            onDragLeave={handleDragLeave}

                                            onDrop={handleDropOnNode}

                                            onOpenMenu={handleOpenMenu}

                                            onCloseMenu={handleCloseMenu}

                                            onRemove={handleRemoveNode}

                                            onToggleTrigger={toggleTrigger}

                                        />

                                    ))}

                                    {hierarchy.length === 0 && (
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

                                    )}
                                </>

                            )}

                            {canvasTab === 'child' && (
                                <>

                                    {hierarchy.some((node) => node.children.length > 0) ? (

                                        hierarchy.map((parent) =>

                                            parent.children.map((child) => (
                                                <Box key={child.id}>
                                                    <TemplateNodeCard

                                                        node={child}

                                                        level={0}

                                                        dragOverNodeId={dragOverNodeId}

                                                        anchorEl={anchorEl}

                                                        activeNodeId={activeNodeId}

                                                        hierarchy={hierarchy}

                                                        onDragStart={handleDragStart}

                                                        onDragOver={handleDragOver}

                                                        onDragLeave={handleDragLeave}

                                                        onDrop={handleDropOnNode}

                                                        onOpenMenu={handleOpenMenu}

                                                        onCloseMenu={handleCloseMenu}

                                                        onRemove={handleRemoveNode}

                                                        onToggleTrigger={toggleTrigger}

                                                    />
                                                </Box>

                                            ))

                                        )

                                    ) : (
                                        <Typography

                                            variant="body2"

                                            color="text.secondary"

                                            textAlign="center"

                                            mt={4}
                                        >

                                            No child templates added yet
                                        </Typography>

                                    )}
                                </>

                            )}
                        </Box>
                    </Paper>
                </Box>

                {/* ================= RIGHT SIDE (25%) ================= */}
                <TemplateList

                    filteredTemplates={filteredTemplates}

                    search={search}

                    onSearchChange={setSearch}

                    onDragStart={handleDragStart}

                />
            </Box>

            {/* CONFIRM DELETE DIALOG */}
            <ConfirmDeleteDialog

                open={!!confirmDelete}

                onClose={() => setConfirmDelete(null)}

                onConfirm={() => {

                    if (confirmDelete) {

                        removeNode(confirmDelete.id, true);

                        setConfirmDelete(null);

                    }

                }}

            />

            {/* DETAILS MODAL */}
            <DetailsModal

                open={detailsModalOpen}

                onClose={() => setDetailsModalOpen(false)}

                activeTab={activeTab}

                onTabChange={setActiveTab}

                uniqueProjectIds={uniqueProjectIds}

                filteredProjectIds={filteredProjectIds}

                projectDetailsMap={projectDetailsMap}

                projectSearchTerm={projectSearchTerm}

                onProjectSearchChange={setProjectSearchTerm}

            />
        </Box>

    );

}
