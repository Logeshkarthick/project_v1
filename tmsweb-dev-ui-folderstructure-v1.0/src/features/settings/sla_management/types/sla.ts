export type TSFrequency = 'Daily' | 'Weekly' | 'Monthly - Standard' | 'Monthly - Cross';
export type ApprovalFrequencyUI = 'Daily' | 'Weekly' | 'Fortnightly' | 'Monthly - Standard' | 'Monthly - Cross';
export type DayOfWeekUI = 'Sunday'|'Monday'|'Tuesday'|'Wednesday'|'Thursday'|'Friday'|'Saturday';

export type TimesheetSlaConfigDTO = {
  id: string;
  active: boolean;
  frequency: 'DAILY'|'WEEKLY'|'FORTNIGHTLY'|'MONTHLY_STANDARD'|'MONTHLY_CROSS';
  startsAt: string;
  endsAt: string;
  hourStart: number;
  hourEnd: number;
  minuteStart: number;
  minuteEnd: number;
  startDayOfWeek?: string;
  endDayOfWeek?: string;
  startDayOfMonth?: number;
  endDayOfMonth?: number;
  startMonth?: number;
  endMonth?: number;
  defaulted: boolean;
  regionCodes: string[];
  createdBy: string;
};

export type ApprovalLevelRule = {
  startsAfter: 'TIMESHEET_END'|'L1_END'|'L2_END'|'L3_END'|'L4_END'|'PAYROLL_END';
  endsAfterDays: number;
  deadlineAt: string; 
};

export type ApprovalSlaConfigDTO = {
  id: string;
  active: boolean;
  timeframe: 'DAILY'|'WEEKLY'|'FORTNIGHTLY'|'MONTHLY_STANDARD'|'MONTHLY_CROSS';
  maxApproverLevel: number;
  l1: ApprovalLevelRule;
  l2?: ApprovalLevelRule;
  l3?: ApprovalLevelRule;
  l4?: ApprovalLevelRule;
  l5?: ApprovalLevelRule;
  sequentialEnforced: boolean;
  regionCodes: string[];
  createdBy: string;
};

export type PayrollSlaConfigDTO = {
  id: string;
  active: boolean;
  regionCodes: string[];
  endDay: 'DAY_1'|'DAY_2'|'DAY_3'|'DAY_4'|'DAY_5'|'DAY_6'|'DAY_7'|'DAY_8'|'DAY_9'|'DAY_10'|
          'DAY_11'|'DAY_12'|'DAY_13'|'DAY_14'|'DAY_15'|'DAY_16'|'DAY_17'|'DAY_18'|'DAY_19'|'DAY_20'|
          'DAY_21'|'DAY_22'|'DAY_23'|'DAY_24'|'DAY_25'|'DAY_26'|'DAY_27'|'DAY_28'|'DAY_29'|'DAY_30'|'DAY_31'|
          'EOM';
  approvalStartsAfter: 'PAYROLL_END';
  approvalEndsAfterDays: number;
  approvalDeadlineAt: string; 
  useHRMSDefault: boolean;
  createdBy: string;
};

export type TimesheetSlaUpsertRequest = Omit<TimesheetSlaConfigDTO, 'id'|'frequency'> & {
  timeframe: 'DAILY'|'WEEKLY'|'MONTHLY_STANDARD'|'MONTHLY_CROSS';
};

export type ApprovalSlaUpsertRequest = Omit<ApprovalSlaConfigDTO, 'id'|'timeframe'> & {
  timeframe: 'DAILY'|'WEEKLY'|'FORTNIGHTLY'|'MONTHLY_STANDARD'|'MONTHLY_CROSS';
};

export type PayrollSlaUpsertRequest = Omit<PayrollSlaConfigDTO, 'id'>;

export type SlaUpsertAllRequest = {
  dryRun: boolean;
  timesheet: TimesheetSlaUpsertRequest;
  approval: ApprovalSlaUpsertRequest;
  payroll: PayrollSlaUpsertRequest;
};

export type SlaUpsertAllResponse = {
  timesheetConfigId?: string;
  approvalConfigId?: string;
  payrollConfigId?: string;
  impactedTimesheets?: number;
  message?: string;
};