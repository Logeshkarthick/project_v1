import { useState, useEffect, useCallback } from "react";
import { settingsService } from "../services/settingsService";
import { ConfigCreateRequestDTO, DateFormatDTO, TimeFormatDTO, ValidationErrors } from "../types/config";
import { FILE_TYPES, FileType } from "../constants/filetypes";

const INITIAL_STATE: ConfigCreateRequestDTO = {
  dateTimeConfig: {
    id: undefined,
    dateFormatId: "",
    timeFormat: "",
  },
  exportConfig: {
    id: undefined,
    exportLimitEnabled: false,
    maxRecordsPerExport: 0,
    maxFileSize: 0,
  },
  attachmentLimitConfig: {
    id: undefined,
    maxAttachmentPerIssueAndSubIssue: 2,
    maxFileSizePerAttachment: 0,
    totalAttachmentSizePerProject: 0,
    allowedFileTypes: "PDF",
    attachmentLimitEnabled: false,
  },
};

export const useSettings = () => {
  const [formData, setFormData] = useState<ConfigCreateRequestDTO>(INITIAL_STATE);
  const [originalData, setOriginalData] = useState<ConfigCreateRequestDTO | null>(null);
  const [selectedFileTypes, setSelectedFileTypes] = useState<FileType[]>(["PDF"]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
  const [dateFormats, setDateFormats] = useState<DateFormatDTO[]>([]);
  const [timeFormats, setTimeFormats] = useState<TimeFormatDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingFormats, setIsLoadingFormats] = useState(false);
  const [hasExistingData, setHasExistingData] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  const loadConfig = useCallback(async () => {
    setIsLoading(true);
    try {
      const serverData = await settingsService.getConfig();
      
      if (!isConfigValid(serverData)) {
        resetToInitialState();
        return;
      }

      const normalized = normalizeFromServer(serverData);
      setFormData(normalized);
      setOriginalData(normalized);
      setHasExistingData(true);
      setIsEditMode(false);
      
      const types = (normalized.attachmentLimitConfig.allowedFileTypes || "")
        .split(",")
        .map((t) => t.trim() as FileType)
        .filter(Boolean);
      setSelectedFileTypes(types.length ? types : ["PDF"]);
    } catch (error: any) {
      if (error?.response?.status === 404) {
        resetToInitialState();
      } else {
        console.error("Failed to load configuration:", error);
        resetToInitialState();
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadFormats = useCallback(async () => {
    setIsLoadingFormats(true);
    try {
      const [dateList, timeList] = await Promise.all([
        settingsService.getDateFormats(),
        settingsService.getTimeFormats(),
      ]);
      setDateFormats(dateList ?? []);
      setTimeFormats(timeList ?? []);
    } catch (error) {
      console.error("Failed to load formats:", error);
      setDateFormats([]);
      setTimeFormats([]);
    } finally {
      setIsLoadingFormats(false);
    }
  }, []);

  const resetToInitialState = () => {
    setFormData(INITIAL_STATE);
    setOriginalData(null);
    setHasExistingData(false);
    setIsEditMode(true);
    setSelectedFileTypes(["PDF"]);
  };

  const isConfigValid = (config: ConfigCreateRequestDTO | null | undefined): boolean => {
    return !!(
      config &&
      typeof config === "object" &&
      config.dateTimeConfig &&
      config.exportConfig &&
      config.attachmentLimitConfig
    );
  };

  const normalizeFromServer = (data: ConfigCreateRequestDTO): ConfigCreateRequestDTO => ({
    dateTimeConfig: {
      id: data?.dateTimeConfig?.id ? String(data.dateTimeConfig.id) : undefined,
      dateFormatId: String(data?.dateTimeConfig?.dateFormatId ?? INITIAL_STATE.dateTimeConfig.dateFormatId),
      timeFormat: String(data?.dateTimeConfig?.timeFormat ?? INITIAL_STATE.dateTimeConfig.timeFormat),
    },
    exportConfig: {
      id: data?.exportConfig?.id ? String(data.exportConfig.id) : undefined,
      exportLimitEnabled: Boolean(data?.exportConfig?.exportLimitEnabled ?? false),
      maxRecordsPerExport: Number(data?.exportConfig?.maxRecordsPerExport ?? 0),
      maxFileSize: Number(data?.exportConfig?.maxFileSize ?? 0),
    },
    attachmentLimitConfig: {
      id: data?.attachmentLimitConfig?.id ? String(data.attachmentLimitConfig.id) : undefined,
      maxAttachmentPerIssueAndSubIssue: Number(data?.attachmentLimitConfig?.maxAttachmentPerIssueAndSubIssue ?? 2),
      maxFileSizePerAttachment: Number(data?.attachmentLimitConfig?.maxFileSizePerAttachment ?? 0),
      totalAttachmentSizePerProject: Number(data?.attachmentLimitConfig?.totalAttachmentSizePerProject ?? 0),
      allowedFileTypes: String(data?.attachmentLimitConfig?.allowedFileTypes ?? "PDF")
        .split(",")
        .map((t) => t.trim().toUpperCase())
        .filter(Boolean)
        .join(","),
      attachmentLimitEnabled: Boolean(data?.attachmentLimitConfig?.attachmentLimitEnabled ?? false),
    },
  });

  const validateField = (field: string, value: any) => {
    setValidationErrors((prev) => {
      const next = { ...prev };

      if (field === "maxRecordsPerExport") {
        if (value <= 0) next.maxRecordsPerExport = "Please enter max records per export.";
        else if (value > 100) next.maxRecordsPerExport = "Maximum allowed: 100 records.";
        else if (value < 0) next.maxRecordsPerExport = "Value cannot be negative.";
        else delete next.maxRecordsPerExport;
      }

      if (field === "maxFileSize") {
        if (value <= 0) next.maxFileSize = "Please enter file size limit.";
        else if (value > 50) next.maxFileSize = "Maximum allowed: 50 MB.";
        else if (value < 0) next.maxFileSize = "Value cannot be negative.";
        else delete next.maxFileSize;
      }

      if (field === "maxAttachments") {
        if (value <= 0) next.maxAttachments = "Please enter max attachments.";
        else if (value > 15) next.maxAttachments = "Maximum allowed: 15 attachments.";
        else if (value < 0) next.maxAttachments = "Value cannot be negative.";
        else delete next.maxAttachments;
      }

      if (field === "maxFileSizePerAttachment") {
        if (value <= 0) next.maxFileSizePerAttachment = "Please enter file size per attachment.";
        else if (value > 25) next.maxFileSizePerAttachment = "Maximum allowed: 25 MB.";
        else if (value < 0) next.maxFileSizePerAttachment = "Value cannot be negative.";
        else delete next.maxFileSizePerAttachment;
      }

      if (field === "totalAttachmentSizePerProject") {
        if (value <= 0) next.totalAttachmentSizePerProject = "Please enter total project size.";
        else if (value > 25) next.totalAttachmentSizePerProject = "Maximum allowed: 25 MB.";
        else if (value < 0) next.totalAttachmentSizePerProject = "Value cannot be negative.";
        else delete next.totalAttachmentSizePerProject;
      }

      if (field === "allowedFileTypes") {
        if (value.length === 0) {
          next.allowedFileTypes = "Please select at least one file type.";
        } else {
          delete next.allowedFileTypes;
        }
      }

      return next;
    });
  };

  const toggleFileType = (type: FileType) => {
    if (!isEditMode || !formData.attachmentLimitConfig.attachmentLimitEnabled) return;

    setSelectedFileTypes((prev) => {
      const updated = prev.includes(type)
        ? prev.filter((t) => t !== type)
        : [...prev, type];

      setFormData((f) => ({
        ...f,
        attachmentLimitConfig: {
          ...f.attachmentLimitConfig,
          allowedFileTypes: updated.join(","),
        },
      }));

      validateField("allowedFileTypes", updated);
      return updated;
    });
  };

  const handleSave = async () => {
    if (!isEditMode || !isSaveEnabled()) return;

    try {
      const hasExistingId = formData.dateTimeConfig.id ||
        formData.exportConfig.id ||
        formData.attachmentLimitConfig.id;

      if (hasExistingData && hasExistingId) {
        await settingsService.updateAll(formData);
      } else {
        await settingsService.createAll(formData);
      }

      const updatedData = await settingsService.getConfig();
      const normalized = normalizeFromServer(updatedData);

      setOriginalData(normalized);
      setFormData(normalized);
      setHasExistingData(true);
      setIsEditMode(false);

      const types = (normalized.attachmentLimitConfig.allowedFileTypes || "")
        .split(",")
        .map((t) => t.trim() as FileType)
        .filter(Boolean);
      setSelectedFileTypes(types.length ? types : ["PDF"]);

      return true;
    } catch (error) {
      console.error("Failed to save configuration:", error);
      return false;
    }
  };

  const handleCancel = () => {
    if (originalData) {
      setFormData(originalData);
      const types = (originalData.attachmentLimitConfig.allowedFileTypes || "")
        .split(",")
        .map((t) => t.trim() as FileType)
        .filter(Boolean);
      setSelectedFileTypes(types.length ? types : ["PDF"]);
      setIsEditMode(false);
      setValidationErrors({});
    } else {
      setFormData(INITIAL_STATE);
      setSelectedFileTypes(["PDF"]);
      setValidationErrors({});
    }
    setShowCancelDialog(false);
  };

  const handleNumberChange = (
    value: string,
    setter: (numValue: number) => void,
    field: string,
    maxValue?: number
  ) => {
    if (value === "") {
      setter(0);
      validateField(field, 0);
      return;
    }
    const numValue = parseInt(value, 10);
    if (!isNaN(numValue)) {
      const limitedValue = maxValue && numValue > maxValue ? maxValue : numValue;
      setter(limitedValue);
      validateField(field, limitedValue);
    }
  };

  const isSaveEnabled = (): boolean => {
    if (Object.keys(validationErrors).length > 0) return false;
    if (!formData.dateTimeConfig.dateFormatId) return false;

    if (formData.exportConfig.exportLimitEnabled) {
      if (formData.exportConfig.maxRecordsPerExport <= 0) return false;
      if (formData.exportConfig.maxFileSize <= 0) return false;
    }

    if (formData.attachmentLimitConfig.attachmentLimitEnabled) {
      if (formData.attachmentLimitConfig.maxAttachmentPerIssueAndSubIssue <= 0) return false;
      if (formData.attachmentLimitConfig.maxFileSizePerAttachment <= 0) return false;
      if (formData.attachmentLimitConfig.totalAttachmentSizePerProject <= 0) return false;
      if (selectedFileTypes.length === 0) return false;
    }

    return true;
  };

  useEffect(() => {
    loadConfig();
    loadFormats();
  }, [loadConfig, loadFormats]);

  return {
    // State
    formData,
    setFormData,
    selectedFileTypes,
    dropdownOpen,
    setDropdownOpen,
    validationErrors,
    dateFormats,
    timeFormats,
    isLoading,
    isLoadingFormats,
    hasExistingData,
    isEditMode,
    setIsEditMode,
    showCancelDialog,
    setShowCancelDialog,
    
    // Computed
    isReadOnly: (!isEditMode && hasExistingData) || !isEditMode,
    isExportEditable: isEditMode && formData.exportConfig.exportLimitEnabled,
    isAttachmentEditable: isEditMode && formData.attachmentLimitConfig.attachmentLimitEnabled,
    isSaveEnabled: isSaveEnabled(),
    
    // Actions
    toggleFileType,
    handleSave,
    handleCancel,
    handleNumberChange,
    validateField,
  };
};