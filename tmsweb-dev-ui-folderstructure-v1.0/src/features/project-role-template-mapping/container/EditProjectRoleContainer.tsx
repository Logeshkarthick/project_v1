

'use client';

import React from 'react';

import { Box, Typography } from '@mui/material';

import { useEditProjectRoleTemplate } from '../hooks/EditHooks';

import { PageHeader, CanvasArea, TemplateList, ConfirmDeleteDialog } from '../components/EditProjectRoleCompo';

/* ================= PAGE CONTAINER ================= */

export default function EditProjectRoleTemplate() {

    const {

        // state

        projectRoleId,

        hierarchy,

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

    } = useEditProjectRoleTemplate();

    if (loading) return <Typography>Loading...</Typography>;

    return (
        <Box sx={{ bgcolor: '#f5f5f5', minHeight: '100vh', p: 3 }}>

            {/* HEADER */}
            <PageHeader

                projectRoleId={projectRoleId}

                loading={loading}

                projectRoleName={projectRoleName}

                onCancel={() =>

                    router.push('/projectRoleTemplateMapping/datagridprojectrole')

                }

                onSave={handleSave}

            />

            {/* ROLE + TEMPLATES */}
            <Box display="flex" gap={2} mb={2} sx={{ height: 'calc(90vh - 150px)' }}>

                {/* LEFT: Canvas Area */}
                <CanvasArea

                    canvasTab={canvasTab}

                    onTabChange={setCanvasTab}

                    hierarchy={hierarchy}

                    dragOverNodeId={dragOverNodeId}

                    requestRemove={requestRemove}

                    updateNode={updateNode}

                    onDragStart={handleDragStart}

                    onDragOver={handleDragOver}

                    onDragLeave={handleDragLeave}

                    onDropOnCanvas={handleDropOnCanvas}

                    onDropOnNode={handleDropOnNode}

                />

                {/* RIGHT: Templates */}
                <TemplateList

                    filteredTemplates={filteredTemplates}

                    search={search}

                    onSearchChange={setSearch}

                    onDragStart={handleDragStart}

                />
            </Box>

            {/* CONFIRM DELETE */}
            <ConfirmDeleteDialog

                open={confirmDialogOpen}

                onClose={() => setConfirmDialogOpen(false)}

                onConfirm={() => {

                    if (toBeDeletedNode) {

                        removeNode(toBeDeletedNode.nodeId);

                    }

                }}

            />
        </Box>

    );

}
