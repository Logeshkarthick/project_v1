export type Project = {
  projectName?: string;
  [key: string]: any;
};

export type TemporarySession = {
  systemRoleId: string;
  systemRoleName: string;
  projectRoleId: string;
  projectId: string;
};

export type DetailedProjectViewProps = {
  id?: string;
  project: Project | null;
  loadingTitle?: boolean;
  onBack: () => void;
};
