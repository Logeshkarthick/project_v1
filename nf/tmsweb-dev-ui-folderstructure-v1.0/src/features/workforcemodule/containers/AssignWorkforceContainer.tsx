"use client";
// src/features/workforce/containers/AssignWorkforceContainer.tsx

import { useRouter } from "next/navigation";
import { useAssignWorkforce } from "../hooks/useAssignWorkforce";
import { Toast, ConfirmModal, WorkforceMultiSelect, SearchableSelect } from "../components/WorkforceUI";

export default function AssignWorkforceContainer() {
  const router = useRouter();
  const {
    employees, projectRoles, systemRoles,
    loading, submitting, projectId, projectName,
    form, setForm, errors, touched, setTouched,
    showConfirmModal, setShowConfirmModal,
    toastMessage, dismissToast,
    minDate, formatDateForInput,
    onSave, onCancel,
  } = useAssignWorkforce();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent" />
          <p className="mt-4 text-gray-600 font-medium">Loading data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-white flex flex-col">
      {toastMessage && <Toast message={toastMessage} onClose={dismissToast} />}
      {showConfirmModal && (
        <ConfirmModal
          onConfirm={() => { setShowConfirmModal(false); router.back(); }}
          onCancel={() => setShowConfirmModal(false)}
        />
      )}

      {/* Header */}
      <div className="w-full border-b border-gray-200 bg-white px-8 py-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            try { sessionStorage.setItem("nextActiveTab", "Workforce"); } catch {}
            router.push(`/projects/${projectId}`);
          }}
          className="px-4 py-2 rounded-full text-sm font-medium text-white bg-gradient-to-r from-[#2D71A2] to-[#9193DE] hover:from-[#276492] hover:to-[#7f82d3] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#7f82d3] inline-flex items-center gap-2"
          aria-label="Back to Projects"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={onCancel}
            className="relative px-5 py-2 rounded-full text-sm font-medium text-blue-600 bg-white border border-gray-300 shadow-sm hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-300"
          >
            Cancel
          </button>
          <button
            onClick={onSave}
            disabled={submitting}
            className={`px-5 py-2 rounded-full text-sm font-medium text-white shadow-sm transition-colors bg-gradient-to-r from-[#2D71A2] to-[#9193DE] hover:from-[#276492] hover:to-[#7f82d3] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#7f82d3] ${submitting ? "opacity-70 cursor-not-allowed" : ""}`}
          >
            {submitting ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      {/* Form */}
      <div className="flex-1 w-full px-8 py-8 space-y-8">
        <WorkforceMultiSelect
          options={employees}
          value={form.employeeIds}
          onChange={(val) => { setForm({ ...form, employeeIds: val }); setTouched({ ...touched, employeeIds: true }); }}
          error={touched.employeeIds ? errors.employeeIds : ""}
        />

        <div className="grid grid-cols-3 gap-6">
          <div>
            <label className="block text-sm text-gray-600 mb-1.5">
              Project Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={projectName}
              disabled
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-md text-sm text-gray-500 cursor-not-allowed"
            />
          </div>

          <SearchableSelect
            label="Project Role"
            options={projectRoles}
            value={form.projectRoleId}
            onChange={(val) => { setForm({ ...form, projectRoleId: val }); setTouched({ ...touched, projectRoleId: true }); }}
            error={touched.projectRoleId ? errors.projectRoleId : ""}
            placeholder="Select"
          />

          <SearchableSelect
            label="System Role"
            options={systemRoles}
            value={form.systemRoleId}
            onChange={(val) => { setForm({ ...form, systemRoleId: val }); setTouched({ ...touched, systemRoleId: true }); }}
            error={touched.systemRoleId ? errors.systemRoleId : ""}
            placeholder="Select"
          />
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm text-gray-600 mb-1.5">
              Assignment Start Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              className={`w-full px-3 py-2.5 bg-white border ${touched.assignmentStartDate && errors.assignmentStartDate ? "border-red-400" : "border-gray-300"} rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500`}
              value={formatDateForInput(form.assignmentStartDate)}
              min={minDate}
              onChange={(e) => { setForm({ ...form, assignmentStartDate: e.target.value }); setTouched({ ...touched, assignmentStartDate: true }); }}
              onBlur={() => setTouched({ ...touched, assignmentStartDate: true })}
            />
            {touched.assignmentStartDate && errors.assignmentStartDate && (
              <p className="mt-1 text-xs text-red-600">{errors.assignmentStartDate}</p>
            )}
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1.5">
              Assignment End Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              className={`w-full px-3 py-2.5 bg-white border ${touched.assignmentEndDate && errors.assignmentEndDate ? "border-red-400" : "border-gray-300"} rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500`}
              value={formatDateForInput(form.assignmentEndDate)}
              min={formatDateForInput(form.assignmentStartDate)}
              onChange={(e) => { setForm({ ...form, assignmentEndDate: e.target.value }); setTouched({ ...touched, assignmentEndDate: true }); }}
              onBlur={() => setTouched({ ...touched, assignmentEndDate: true })}
            />
            {touched.assignmentEndDate && errors.assignmentEndDate && (
              <p className="mt-1 text-xs text-red-600">{errors.assignmentEndDate}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
