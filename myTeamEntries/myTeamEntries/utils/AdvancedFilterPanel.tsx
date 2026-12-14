import React, { useState, useEffect } from "react";
import { FiX } from "react-icons/fi";
import {
  AdvancedFilterPanelProps,
  FilterOptions,
  SortOption,
} from "../types/myTeamEntries.types";
import {
  ISSUE_TYPES,
  ISSUE_IDS,
  ISSUE_NAMES,
} from "../constants/myTeamEntries.constants";

function AdvancedFilterPanel({
  isOpen,
  onClose,
  onApply,
  onReset,
  initialFilters,
  initialSortBy,
  initialSortDirection,
  projects,
  workforce,
  issueTypes: propIssueTypes,
  issueIds: propIssueIds,
  issueNames: propIssueNames,
  loadingFilters = false,
}: AdvancedFilterPanelProps) {
  // State declarations
  const [filters, setFilters] = useState<FilterOptions>(initialFilters);
  const [sortBy, setSortBy] = useState<SortOption | null>(initialSortBy);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">(
    initialSortDirection,
  );
  const [selectedProjects, setSelectedProjects] = useState<string[]>(
    initialFilters.projects,
  );
  const [selectedWorkforce, setSelectedWorkforce] = useState<string[]>(
    initialFilters.workforce,
  );
  const [selectedIssueTypes, setSelectedIssueTypes] = useState<string[]>(
    initialFilters.issueTypes,
  );
  const [selectedIssueIds, setSelectedIssueIds] = useState<string[]>(
    initialFilters.issueIds,
  );
  const [selectedIssueNames, setSelectedIssueNames] = useState<string[]>(
    initialFilters.issueNames,
  );
  const [statuses, setStatuses] = useState(initialFilters.statuses);

  // Use real data from backend if available, otherwise fallback to mock data
  const availableProjects = projects.length ? [...new Set(projects)] : [];
  const availableWorkforce = workforce.length ? [...new Set(workforce)] : [];
  const availableIssueTypes =
    propIssueTypes && propIssueTypes.length > 0 ? propIssueTypes : ISSUE_TYPES;
  const availableIssueIds =
    propIssueIds && propIssueIds.length > 0 ? propIssueIds : ISSUE_IDS;
  const availableIssueNames =
    propIssueNames && propIssueNames.length > 0 ? propIssueNames : ISSUE_NAMES;

  // Reset state when panel opens
  useEffect(() => {
    if (isOpen) {
      setSelectedProjects(initialFilters.projects);
      setSelectedWorkforce(initialFilters.workforce);
      setSelectedIssueTypes(initialFilters.issueTypes);
      setSelectedIssueIds(initialFilters.issueIds);
      setSelectedIssueNames(initialFilters.issueNames);
      setStatuses(initialFilters.statuses);
      setFilters(initialFilters);
      setSortBy(initialSortBy);
      setSortDirection(initialSortDirection);
    }
  }, [isOpen, initialFilters, initialSortBy, initialSortDirection]);

  // Handlers
  const handleProjectToggle = (project: string) => {
    setSelectedProjects((prev) =>
      prev.includes(project)
        ? prev.filter((p) => p !== project)
        : [...prev, project],
    );
  };

  const handleWorkforceToggle = (member: string) => {
    setSelectedWorkforce((prev) =>
      prev.includes(member)
        ? prev.filter((m) => m !== member)
        : [...prev, member],
    );
  };

  const handleIssueTypeToggle = (type: string) => {
    setSelectedIssueTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type],
    );
  };

  const handleIssueIdToggle = (id: string) => {
    setSelectedIssueIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const handleIssueNameToggle = (name: string) => {
    setSelectedIssueNames((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name],
    );
  };

  const handleStatusToggle = (statusKey: keyof typeof statuses) => {
    setStatuses((prev) => ({
      ...prev,
      [statusKey]: !prev[statusKey],
    }));
  };

  const handleApply = () => {
    const updatedFilters: FilterOptions = {
      projects: selectedProjects,
      workforce: selectedWorkforce,
      issueTypes: selectedIssueTypes,
      issueIds: selectedIssueIds,
      issueNames: selectedIssueNames,
      plannedIssue: filters.plannedIssue,
      statuses: { ...statuses },
    };

    console.log("Applying filters from panel:", updatedFilters);
    console.log("Projects selected:", selectedProjects);
    console.log("Workforce selected:", selectedWorkforce);
    console.log("Statuses selected:", statuses);

    onApply(updatedFilters, sortBy, sortDirection);
    onClose();
  };

  const handleReset = () => {
    setSelectedProjects([]);
    setSelectedWorkforce([]);
    setSelectedIssueTypes([]);
    setSelectedIssueIds([]);
    setSelectedIssueNames([]);
    setStatuses({
      unApproved: false,
      approved: false,
      rejected: false,
      lessTimeEntry: false,
    });
    setFilters({
      projects: [],
      workforce: [],
      issueTypes: [],
      issueIds: [],
      issueNames: [],
      plannedIssue: null,
      statuses: {
        unApproved: false,
        approved: false,
        rejected: false,
        lessTimeEntry: false,
      },
    });
    setSortBy(null);
    setSortDirection("asc");
    onReset();
  };

  const handleCancel = () => {
    setSelectedProjects(initialFilters.projects);
    setSelectedWorkforce(initialFilters.workforce);
    setSelectedIssueTypes(initialFilters.issueTypes);
    setSelectedIssueIds(initialFilters.issueIds);
    setSelectedIssueNames(initialFilters.issueNames);
    setStatuses(initialFilters.statuses);
    setFilters(initialFilters);
    setSortBy(initialSortBy);
    setSortDirection(initialSortDirection);
    onClose();
  };

  if (!isOpen) return null;

  // Show loading state while fetching filters
  if (loadingFilters && availableIssueTypes.length === 0) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-start justify-end bg-black/20"
        onClick={handleCancel}
      >
        <div
          className="w-96 bg-white h-full shadow-xl overflow-y-auto p-4"
          style={{ animation: "slideLeft 0.3s ease-out" }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <div className="text-sm text-slate-600">Loading filters...</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-end bg-black/20"
      onClick={handleCancel}
    >
      <div
        className="w-96 bg-white h-full shadow-xl overflow-y-auto"
        style={{ animation: "slideLeft 0.3s ease-out" }}
        onClick={(e) => e.stopPropagation()}
      >
        <style>{`
                    @keyframes slideLeft {
                        from { transform: translateX(100%); }
                        to { transform: translateX(0); }
                    }
                `}</style>

        <div className="sticky top-0 bg-white border-b border-slate-200 p-4 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-slate-800">
            Advanced Filters
          </h2>
          <button
            onClick={handleCancel}
            className="p-1 hover:bg-slate-100 rounded-full transition-colors"
          >
            <FiX size={20} className="text-slate-500" />
          </button>
        </div>

        <div className="p-4 space-y-6">
          {/* Sort Section */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-slate-700">Sort By</h3>
            <div className="flex gap-2">
              <select
                value={sortBy || ""}
                onChange={(e) =>
                  setSortBy((e.target.value as SortOption) || null)
                }
                className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">None</option>
                <option value="project">Project</option>
                <option value="status">Status</option>
              </select>
              {sortBy && (
                <button
                  onClick={() =>
                    setSortDirection((prev) =>
                      prev === "asc" ? "desc" : "asc",
                    )
                  }
                  className="px-3 py-2 border border-slate-300 rounded-md hover:bg-slate-50"
                >
                  {sortDirection === "asc" ? "↑ Asc" : "↓ Desc"}
                </button>
              )}
            </div>
          </div>

          {/* Project Filter */}
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-slate-700">Project</h3>
            <div className="space-y-1 max-h-32 overflow-y-auto border border-slate-200 rounded-md p-2">
              {availableProjects.map((project) => (
                <label
                  key={project}
                  className="flex items-center gap-2 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={selectedProjects.includes(project)}
                    onChange={() => handleProjectToggle(project)}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="truncate">{project}</span>
                </label>
              ))}
              {availableProjects.length === 0 && (
                <div className="text-xs text-slate-400 text-center py-2">
                  No projects available
                </div>
              )}
            </div>
          </div>

          {/* Workforce Filter */}
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-slate-700">Workforce</h3>
            <div className="space-y-1 max-h-32 overflow-y-auto border border-slate-200 rounded-md p-2">
              {availableWorkforce.map((member) => (
                <label key={member} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={selectedWorkforce.includes(member)}
                    onChange={() => handleWorkforceToggle(member)}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>{member}</span>
                </label>
              ))}
              {availableWorkforce.length === 0 && (
                <div className="text-xs text-slate-400 text-center py-2">
                  No workforce available
                </div>
              )}
            </div>
          </div>

          {/* Status Filters - Key Section */}
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-slate-700">Status</h3>
            <div className="grid grid-cols-2 gap-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={statuses.unApproved}
                  onChange={() => handleStatusToggle("unApproved")}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>Un-Approved (Pending)</span>
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={statuses.approved}
                  onChange={() => handleStatusToggle("approved")}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>Approved</span>
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={statuses.rejected}
                  onChange={() => handleStatusToggle("rejected")}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>Rejected</span>
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={statuses.lessTimeEntry}
                  onChange={() => handleStatusToggle("lessTimeEntry")}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>Less Time Entry (&lt;8h)</span>
              </label>
            </div>
          </div>

          {/* Issue Type Filter - Optional */}
          {availableIssueTypes.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-slate-700">Issue Type</h3>
              <div className="space-y-1 max-h-32 overflow-y-auto border border-slate-200 rounded-md p-2">
                {availableIssueTypes.map((type) => (
                  <label key={type} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={selectedIssueTypes.includes(type)}
                      onChange={() => handleIssueTypeToggle(type)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span>{type}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="sticky bottom-0 bg-white border-t border-slate-200 p-4 flex gap-3">
          <button
            onClick={handleApply}
            className="flex-1 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors"
          >
            Apply Filters
          </button>
          <button
            onClick={handleReset}
            className="px-4 py-2 border border-slate-300 text-sm font-medium rounded-md hover:bg-slate-50 transition-colors"
          >
            Reset
          </button>
          <button
            onClick={handleCancel}
            className="px-4 py-2 border border-slate-300 text-sm font-medium rounded-md hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default AdvancedFilterPanel;
