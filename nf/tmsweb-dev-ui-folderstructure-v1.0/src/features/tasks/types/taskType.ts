import { LogTimeEntry } from "../utils/LogTimeModal";

export interface Task {
  id: string;
  taskId?: string; // short, generated id (e.g., "142268")
  projectId?: string;
  parentTaskId?: string | null;
  taskTypeId?: string;
  taskName?: string;
  taskStatus?: string;
  sections?: Record<string, any>;
  planningPeriod?: any;
  actualPeriod?: any;
  attachmentFileId?: string | null;
  metricsData?: {
    totalEstimatedHours?: string;
    totalSpentHours?: string;
    progressPercent?: number;
    hasChildren?: boolean;
  };
  createdBy?: string | null;
  createdAt?: string;
  updatedAt?: string;

  priority?: string | null;
  assigneeId?: string | null;
}

export interface CreateTaskPayload {
  taskName: string;
  description?: string;
  parentId?: string;
  plannedEndDate?: string;
  assignedTo?: string;
  priority?: string;
  status?: string;
}

export interface UpdateTaskPayload extends Partial<CreateTaskPayload> {}

export interface TaskListResponse {
  rows: Task[];
  total: number;
}

export type AllowedTemplateItem = {
  id: string;
  templateName: string;
  active?: boolean;
  createdAt?: string | null;
  modifiedAt?: string | null;
};
export type TemplateItem = AllowedTemplateItem;

export type AllowedTemplatesResponse = {
  content: AllowedTemplateItem[];
  pagination: {
    page: number;
    size: number;
    total: number;
  };
};

export type TaskPermission = {
  permissionId: string;
  permissionName: string;
};

// Template: Sections + Custom Fields
export type CustomField = {
  id: string;
  customFieldName: string;
  customFieldType: string; // 'SINGLE_LINE_TEXT' | 'MULTI_LINE_TEXT' | 'SINGLE_SELECT' | 'LOOKUP' | ...
  config?: Record<string, any>;
  active?: boolean;
};
export type TemplateSection = {
  sectionId: string;
  sectionName: string;
  customFields: CustomField[];
};

// Child template tree (optional)
export type ChildTemplate = { templateId: string; templateName: string };
export type ChildTemplatesResponse = {
  templateId: string;
  children: ChildTemplate[];
};

// Comments
export type CreateCommentRequest = {
  taskId: string; // short id (e.g., "142268")
  projectId: string;
  employeeId: string;
  message: string;
};

// Activity
export type ActivityLog = {
  id: string;
  taskId: string;
  projectId: string;
  employeeId?: string;
  action: string; // e.g., CREATE, UPDATE, DELETE
  changedFields?: string[];
  before?: any;
  after?: any;
  occurredAt: string;
};

export interface TaskActionsResponseDto {
  canEdit: boolean;
  canDelete: boolean;
}

export interface CommentActionsResponseDto {
  canPostComment: boolean;
  canEditComment: boolean;
  canDeleteComment: boolean;
}
export interface AuditLogPermissionResponseDto {
  canViewAuditLog: boolean;
}
export interface TotalHoursResponseDto {
  taskId: string;
  totalEstimatedHours: string;
  totalActualHours: string;
}
// --- Effort (per-day) ---
export interface TaskEffortDay {
  date: string;
  estimatedHours: string;
  actualHours: string;
  absoluteEffortPercent: number;
  cumulativeEffortPercent: number;
  color: string;
}

export interface ScheduleDeviation {
  deviationPercent: number;
  deviationDays: number;
  status: string;
  color: string;
}

export interface TaskEffortResponse {
  id: string;
  taskId: string;
  projectId: string;
  taskTypeId: string;
  taskName: string;
  taskStatus: string;

  plannedStartDate?: string;
  plannedEndDate?: string;
  actualStartDate?: string;
  actualEndDate?: string;

  totalEstimatedHours: string;
  totalActualHours: string;

  scheduleDeviation: ScheduleDeviation;
  effortGrid: TaskEffortDay[];
}
export type ReleaseLite = {
  id: string;
  name: string;
  start: Date;
  end: Date;
  active: boolean;
};
export type SprintLite = {
  id: string;
  name: string;
  start: Date;
  end: Date;
  releaseId: string;
  releaseName: string;
};

export type AttachmentLimitCfg = {
  enabled: boolean;
  allowed: string[]; // extensions, no dot, lowercase
  maxPerIssue: number | null; // per (sub)issue count
  maxSizePerAttachmentMB: number | null;
  totalPerProjectMB: number | null;
};

export type SectionState = Record<string, Record<string, any>>;

export type CreateTaskContainerProps = {
  projectId?: string;
};

export type TaskViewProps = {
  projectId: string;
  moduleId: string;
  onTotalChange?: (moduleId: string, total: number) => void;
  projectRoleId?: string; // pass if you have it
};



export interface DeleteResult {
  okIds: string[];
  failed: { id: string; message: string }[];
}

export type TemplatePickPayload = {
  templateId: string;
  templateName: string;
};

export interface ViewAllTasksComponentProps {
  projectId: string;

  projectRoleId?: string;

  taskCount: number;
  subTaskCount: number;
  selectedCount: number;

  exportLoading: boolean;
  bulkImportLoading: boolean;

  open: boolean;
  exportOpen: boolean;
  bulkImportOpen: boolean;
  confirmDeleteOpen: boolean;

  deleting: boolean;
  showDeleteSuccess: boolean;
  deleteResult: DeleteResult | null;

  onCreate: () => void;
  onExport: () => void;
  onBulkImport: () => void;

  onTemplatePicked: (payload: TemplatePickPayload) => void;
  onTemplateClose: () => void;

  onExportClose: () => void;
  onBulkImportClose: () => void;

  onBulkAction: () => void;
  onBulkDelete: () => void;

  onConfirmDelete: () => void;
  onCancelDelete: () => void;
}

export interface CreateTaskRenderContext {
  /* session */
  effectiveProjectId: string;
  employeeId: string;
  systemRoleName: string;

  /* releases & sprints */
  releases: any[];
  sprints: any[];
  selectedReleaseId: string;
  selectedSprintId: string;
  onPickRelease: (id: string, ctx: any) => void;
  onPickSprint: (id: string, ctx: any) => void;
  periodMode: string;

  /* periods */
  plannedPeriod: any;
  actualPeriod: any;
  setPlannedPeriod: React.Dispatch<React.SetStateAction<any>>;
  setActualPeriod: React.Dispatch<React.SetStateAction<any>>;
  setPeriodBackToValues: (sKey: string, key: string, val: any) => void;

  /* hours */
  hoursModalOpen: boolean;
  setHoursModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  hoursByDay: Record<string, string>;
  setHoursByDay: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  showEstimatedHours: boolean;
  showActualHours: boolean;
  maxPerDayHHMM?: string;
  getDisplayHHMMTotal: (v: Record<string, string>) => string;

  /* validation */
  fieldErrors: Record<string, string>;
  fieldTouched: Record<string, boolean>;
  values: Record<string, any>;
  validateSingleField: (
    f: any,
    value: any,
    ctx?: any
  ) => string | undefined;

  setDescTouched: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  descTouched: Record<string, boolean>;
  setFieldErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>;

  /* employee lookup */
  assignableEmployees: any[];
  assignableEmployeesLoading: boolean;

  /* handlers */
  handleChange: (sKey: string, key: string, val: any, f?: any) => void;
  getFieldPath: (sKey: string, key: string) => string;

  /* attachments */
  newAttachments: File[];
  setAttachmentsOpen: (v: boolean) => void;
  handleRemoveLocalFile: (idx: number) => void;
}

export interface CreateTaskComponentProps {
  loading: boolean;
  creatingNow: boolean;

  templateId: string;
  templateName: string;

  effectiveProjectId: string;

  showTplPicker: boolean;
  onOpenTemplatePicker: () => void;
  onCloseTemplatePicker: () => void;

  onTemplatePicked: (template: {
    templateId: string;
    templateName: string;
  }) => void;

  taskName: string;
  issueNameError: string | null;
  issueNameTouched: boolean;
  onTaskNameChange: (v: string) => void;
  onTaskNameBlur: () => void;
  issueNameField?: any;
  setIssueNameError: (v: string | null) => void;

  issueDetailsSec: TemplateSection | null;
  otherSections: TemplateSection[];

  childTemplates: { templateId: string; templateName: string }[];
  selectedChildTemplates: { templateId: string; templateName: string }[];
  onToggleChildTemplate: (t: any) => void;

  comment: string;
  onCommentChange: (v: string) => void;

  attachmentsOpen: boolean;
  newAttachments: File[];
  onOpenAttachments: () => void;
  onCloseAttachments: () => void;
  onAddFiles: (files: File[]) => void;
  onRemoveFile: (index: number) => void;
  acceptAttr?: string;
  attachmentHelperText: React.ReactNode;

  createWarnOpen: boolean;
  onConfirmCreateAnyway: () => void;
  onCancelCreateAnyway: () => void;

  cancelConfirmOpen: boolean;
  onConfirmCancel: () => void;
  onCancelCancel: () => void;
  onCancelClick: () => void;

  onSubmit: () => void;

  renderCtx: CreateTaskRenderContext;
}

export type HoursDTo = {
  totalEstimatedHours: string;
  totalSpentHours: string;
};

export type FieldMeta = {
  customFieldType?: string;
  customFieldName?: string;
  config?: any;
  active?: boolean;
};


export interface TaskDetailsPageComponentProps {
  /* routing */
  router: any;
  projectId: string;
  taskId: string;
  getSafeProjectId: () => string;

  /* data */
  project: any;
  task: any;
  templateName: string;
  sectionsCfg: any[];
  sectionsData: Record<string, any>;
  draftSections: Record<string, any>;
  children: any[];
  comments: any[];
  activity: any[];

  /* ADD ALL LOADING FLAGS */
  loadingTask: boolean;
  loadingSections: boolean;
  loadingChildren: boolean;
  loadingComments: boolean;
  loadingActivity: boolean;

  crumbs: any[];
  crumbsLoading: boolean;

  /* edit */
  editMode: boolean;
  headerTitle: string;
  headerDraft: string;
  headerErr?: string;
  setHeaderDraft: (v: string) => void;
  setHeaderErr: (v?: string) => void;
  enterEditMode: () => void;
  cancelEditMode: () => void;
  updateAll: () => void | Promise<void>;

  /* progress */
  progress: number;
  canEditProgress: boolean;
  canEditStatus: boolean;
  onIncreaseProgress: () => void;
  onDecreaseProgress: () => void;
  onProgressChange: (v: number) => void;

  /* status */
  selectDisplayValue: string;
  dropdownOptions: string[];
  hasChildren: boolean;
  allChildrenFinal: boolean;
  requestStatusChange: (s: string) => void;
  applyStatusChange: (s: string, force100?: boolean) => Promise<void>;

  /* permissions */
  perms: { edit: boolean; delete: boolean };

  /* hierarchy */
  hierarchyOpen: boolean;
  setHierarchyOpen: (v: boolean) => void;

  /* attachments */
  attachmentsOpen: boolean;
  setAttachmentsOpen: (v: boolean) => void;
  setPreselectExistingId: (v?: string) => void;
  setAttachmentsKeepIds: (ids: string[]) => void;
  openAttachmentViewer: (id?: string) => void;
  attachmentsKeepIds: string[];
  attachmentMetaMap: Record<string, any>;
  acceptAttr?: string;
  manageAttachHelperText?: React.ReactNode;
  attachmentCfg: any;
  setAttachmentMetaMap: (v: Record<string, any>) => void;

  /* confirm */
  confirmOpen: boolean;
  confirmCfg: {
    title: string;
    message: React.ReactNode;
    nextStatus: string;
  } | null;
  confirmWarnBlockingChild: boolean;
  confirmSetProgress100: boolean;
  setConfirmSetProgress100: (v: boolean) => void;
  setConfirmOpen: (v: boolean) => void;
  setConfirmCfg: (v: any) => void;

  /* log time */
  logTimeOpen: boolean;
  setLogTimeOpen: (v: boolean) => void;
  issuePath: string;
  existingLogEntries: any[];
  sprintData: any;
  logTimeDateBounds: { minDate: string; maxDate: string } | null;
  handleLogTime: () => void;

  /* hours */
  metrics: {
    totalEstimatedHours?: string;
    totalSpentHours?: string;
  };
  showEstimatedHours?: boolean;
  showActualHours?: boolean;
  maxPerDayHHMM?: string;

  /* drafts */
  captureDraftField: (
    sectionName: string,
    fieldLabel: string,
    value: any
  ) => void | Promise<void>;

  /* activity refresh */
  setLoadingActivity: (v: boolean) => void;
  setActivity: (v: any[]) => void;

  // ---- SubTaskAndFeed control ----
  tab: "comments" | "activity";
  setTab: React.Dispatch<React.SetStateAction<"comments" | "activity">>;

  reloadChildren: () => Promise<void>;
  reloadComments: () => Promise<void>;
  reloadActivity: () => Promise<void>;
  reloadBreadcrumbs?: () => Promise<void>;
  preselectExistingId?: string;
}


export interface TaskCounts {
  taskCount: number;
  subTaskCount: number;
}

