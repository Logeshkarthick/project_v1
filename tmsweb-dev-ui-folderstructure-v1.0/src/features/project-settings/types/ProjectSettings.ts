export type YesNo = "yes" | "no";

export type DurationOption = "Sprint" | "Release" | "None";

export interface Tag {
  id: number | string;

  label: string;
}

export interface FormErrors {
  maxHours?: string;

  templates?: string;

  periodDuration?: string;

  roles?: string;
}
