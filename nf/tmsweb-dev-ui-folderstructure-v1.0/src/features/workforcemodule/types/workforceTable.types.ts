// src/features/workforce/types/workforceTable.types.ts

export interface WorkforceTableProps {
  projectId: string;
  onRefresh?: () => void;
}

export interface ConfirmModalState {
  type: "delete" | "release";
  emp: any;
}

export type UnlockModalType = "APPROVAL" | "TIMESHEET" | null;

export interface UnlockFormData {
  category: string;
  specify: string;
  comment: string;
}

export const UNLOCK_REASONS = [
  "Sickness",
  "Personal Emergency",
  "Natural calamity",
  "Political climate",
  "Tool down",
  "Missed the entries",
  "Others",
];

export const GLOBAL_UNLOCK_VALIDITY_HOURS = 24;
