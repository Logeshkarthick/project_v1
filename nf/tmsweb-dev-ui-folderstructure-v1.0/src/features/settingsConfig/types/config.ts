export interface DateTimeConfigDTO {
  id?: string;
  dateFormatId: string;
  timeFormat?: string;
}

export interface ExportConfigDTO {
  id?: string;
  exportLimitEnabled: boolean;
  maxRecordsPerExport: number;
  maxFileSize: number;
}

export interface AttachmentLimitConfigDTO {
  id?: string;
  maxAttachmentPerIssueAndSubIssue: number;
  maxFileSizePerAttachment: number;
  totalAttachmentSizePerProject: number;
  allowedFileTypes: string;
  attachmentLimitEnabled: boolean;
}

export interface ConfigCreateRequestDTO {
  dateTimeConfig: DateTimeConfigDTO;
  exportConfig: ExportConfigDTO;
  attachmentLimitConfig: AttachmentLimitConfigDTO;
}

export interface DateFormatDTO {
  id?: string;
  dateFormatType: string;
  dateFormat: string;
  description: string;
}

export interface TimeFormatDTO {
  id: string;
  timeFormat: string;
  description?: string;
}

export interface ValidationErrors {
  maxAttachments?: string;
  maxFileSizePerAttachment?: string;
  totalAttachmentSizePerProject?: string;
  allowedFileTypes?: string;
  maxRecordsPerExport?: string;
  maxFileSize?: string;
}