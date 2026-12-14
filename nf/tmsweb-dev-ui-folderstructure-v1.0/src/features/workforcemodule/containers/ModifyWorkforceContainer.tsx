"use client";
// src/features/workforce/containers/ModifyWorkforceContainer.tsx

import { useRouter } from "next/navigation";
import { useModifyWorkforce } from "../hooks/useModifyWorkforce";
import { Toast, ConfirmModal } from "../components/WorkforceUI";
import { ApproverSelect } from "../components/ApproverSelect";

export default function ModifyWorkforceContainer() {
  const router = useRouter();
  const {
    workforceId, workforceName, workforceNumber,
    projectId, projectName,
    projectRoleId, setProjectRoleId,
    systemRoleId, setSystemRoleId,
    assignmentStartDate, setAssignmentStartDate,
    assignmentEndDate, setAssignmentEndDate,
    isRMO, minToday,
    approvers, projectRoles, systemRoles, employees,
    loading, error, toast, showConfirmModal,
    dismissToast,
    handleSave, handleApproverChange,
    handleCancelClick, handleConfirmLeave, handleStay,
  } = useModifyWorkforce();

  return (
    <div className="min-h-screen bg-gray-50 p-5">
      {showConfirmModal && <ConfirmModal onConfirm={handleConfirmLeave} onCancel={handleStay} />}
      {toast && <Toast message={toast.message} type={toast.type} onClose={dismissToast} />}

      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="bg-white rounded-t-xl shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between p-4">
            <button
              type="button"
              onClick={() => {
                try { sessionStorage.setItem("nextActiveTab", "Workforce"); } catch {}
                router.push(`/projects/${projectId}`);
              }}
              className="px-4 py-2 rounded-full text-sm font-medium text-white bg-gradient-to-r from-[#2D71A2] to-[#9193DE] hover:from-[#276492] hover:to-[#7f82d3] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#7f82d3] inline-flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back
            </button>
            <div className="flex items-center gap-3">
              <button
                onClick={handleCancelClick}
                className="px-5 py-2 rounded-full text-sm font-medium text-blue-600 bg-white border border-gray-300 hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-300"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={loading}
                className="px-5 py-2 rounded-full text-sm font-medium text-white bg-gradient-to-r from-[#2D71A2] to-[#9193DE] hover:from-[#276492] hover:to-[#7f82d3] disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#7f82d3]"
              >
                {loading ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-b-xl shadow-sm p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm rounded">{error}</div>
          )}
          {isRMO && (
            <div className="mb-4 p-3 bg-yellow-50 border-l-4 border-yellow-500 text-yellow-700 text-sm rounded">
              RMO assigned workforce cannot be edited. Fields are read-only. Only Approvers can be edited.
            </div>
          )}

          {/* Workforce display */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-600 mb-2">Workforce *</label>
            {workforceId && workforceName ? (
              <div className="inline-flex items-center gap-2 bg-gray-100 px-3 py-2 rounded-full border border-gray-300">
                <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-gray-600 text-xs font-medium">
                  {workforceName.charAt(0)}
                </div>
                <span className="text-sm font-medium text-gray-900">
                  {workforceNumber || workforceId} - {workforceName}
                </span>
              </div>
            ) : (
              <div className="text-sm text-gray-500">No workforce selected</div>
            )}
          </div>

          {/* Project + Roles */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">Project Name *</label>
              <input
                type="text"
                value={projectName || ""}
                disabled
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-gray-50 text-gray-700"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">Project Role *</label>
              <select
                value={projectRoleId}
                onChange={(e) => setProjectRoleId(e.target.value)}
                disabled={isRMO}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed"
              >
                <option value="">Select Role</option>
                {projectRoles.map((role) => (
                  <option key={role.id} value={role.id}>{role.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">System Role *</label>
              <select
                value={systemRoleId}
                onChange={(e) => setSystemRoleId(e.target.value)}
                disabled={isRMO}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed"
              >
                <option value="">Select Role</option>
                {systemRoles.map((role) => (
                  <option key={role.id} value={role.id}>{role.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">Assignment Start Date *</label>
              <input
                type="date"
                value={assignmentStartDate}
                min={minToday}
                onChange={(e) => setAssignmentStartDate(e.target.value)}
                disabled={isRMO}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">Assignment End Date *</label>
              <input
                type="date"
                value={assignmentEndDate}
                min={assignmentStartDate || minToday}
                onChange={(e) => setAssignmentEndDate(e.target.value)}
                disabled={isRMO}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          {/* ── Approvers table ──
              KEY FIX: Remove overflow-hidden, use overflow-visible + borderCollapse separate
              so the ApproverSelect absolute dropdown is NOT clipped by the table/cell */}
          {approvers.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Approvers</h3>

              {/* overflow-visible is critical — do NOT use overflow-hidden here */}
              <div className="overflow-visible border border-gray-200 rounded-lg">
                <table
                  className="w-full text-sm"
                  style={{ borderCollapse: "separate", borderSpacing: 0 }}
                >
                  <thead>
                    <tr className="bg-gray-50">
                      {["Level", "System Role", "Primary Approver", "Secondary Approver"].map((h) => (
                        <th
                          key={h}
                          className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {approvers.map((approver, index) => (
                      <tr
                        key={approver.level}
                        className="border-t border-gray-100 bg-white hover:bg-gray-50"
                        style={{ overflow: "visible" }}
                      >
                        <td className="px-4 py-3 font-medium text-gray-900 align-top w-16">
                          {approver.level}
                        </td>
                        <td className="px-4 py-3 text-gray-600 align-top w-40">
                          {approver.systemRoleName || "—"}
                        </td>
                        {/* position:relative + overflow:visible lets the dropdown float above everything */}
                        <td
                          className="px-4 py-3 align-top"
                          style={{ overflow: "visible", position: "relative", minWidth: 220 }}
                        >
                          <ApproverSelect
                            value={approver.primaryEmployeeId}
                            employees={employees}
                            onChange={(val) => handleApproverChange(index, "primaryEmployeeId", val)}
                            placeholder="Select primary"
                          />
                        </td>
                        <td
                          className="px-4 py-3 align-top"
                          style={{ overflow: "visible", position: "relative", minWidth: 220 }}
                        >
                          <ApproverSelect
                            value={approver.secondaryEmployeeId}
                            employees={employees}
                            onChange={(val) => handleApproverChange(index, "secondaryEmployeeId", val)}
                            placeholder="Select secondary"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
