export type ViewMode = "card" | "table";

export type Project = {
  id: string;
  projectName?: string;
  status?: string;
};

export type GroupedProjects = {
  letter: string;
  projects: Project[];
};

export type ViewProjectsByEmployeeProps = {
  loading: boolean;
  viewMode: ViewMode;
  projects: Project[];
  search: string;
  employeeId: string | null;
  statusMap: Record<string, string | null | undefined>;

  onSearchChange: (value: string) => void;
  onViewModeChange: (mode: ViewMode) => void;
  onProjectClick: (projectId: string) => void;
  onAlphabetClick: (letter: string) => void;
};