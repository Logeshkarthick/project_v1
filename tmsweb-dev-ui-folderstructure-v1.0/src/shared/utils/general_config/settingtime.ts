
import { settingsService } from "@/features/settingsConfig/services/settingsService";
import type { ConfigCreateRequestDTO, DateFormatDTO, TimeFormatDTO } from "@/features/settingsConfig/types/config";


// ---- Types ----
export type RawConfig = {
  id: string;
  dateFormat: string;
  timeFormat: string;
};

export type NormalizedConfig = {
  dateFormat: string;
  timeFormat: "12" | "24";
  includeSeconds?: boolean;
  locale?: string;
};

// ---- Constants ----
const MONTH_NAMES_SHORT: Record<string, string[]> = {

  "en-US": [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ],
};

const DEFAULT_LOCALE = "en-US";

// ---- Helper Functions ----
const pad2 = (n: number): string => n.toString().padStart(2, "0");

const getMonthShortName = (monthIndex0: number, locale: string = DEFAULT_LOCALE): string => {
  const list = MONTH_NAMES_SHORT[locale] ?? MONTH_NAMES_SHORT[DEFAULT_LOCALE];
  return list[monthIndex0] ?? "";
};

const isValidDate = (date: Date): boolean => !isNaN(date.getTime());

/**
 * Get date format string from format ID
 * @param formatId - The date format ID from config
 * @param dateFormats - List of available date formats
 * @returns Date format string (e.g., "DD/MM/YYYY")
 */
const getDateFormatString = (formatId: string, dateFormats: DateFormatDTO[]): string => {
  const format = dateFormats.find(f => f.id === formatId);
  return format?.dateFormat || "DD/MM/YYYY";
};

/**
 * Get time format string from format ID
 * @param formatId - The time format ID from config
 * @param timeFormats - List of available time formats
 * @returns Time format string (e.g., "12" or "24")
 */
const getTimeFormatString = (formatId: string, timeFormats: TimeFormatDTO[]): string => {
  const format = timeFormats.find(f => f.id === formatId);
  return format?.timeFormat || "24";
};

/**
 * Normalize incoming backend config to standard format
 * @param raw - Raw configuration from API
 * @returns Normalized configuration object
 */
export const normalizeConfig = (raw: RawConfig): NormalizedConfig => {
  const df = (raw.dateFormat || "").trim();
  let dateFormat = df;

  // Map common lowercase variants to uppercase scheme
  dateFormat = dateFormat.replace(/yyyy/gi, "yyyy");
  dateFormat = dateFormat.replace(/yy/gi, "yy");
  dateFormat = dateFormat.replace(/\bdd\b/gi, "DD");
  dateFormat = dateFormat.replace(/\bd\b/gi, "D");
  dateFormat = dateFormat.replace(/\bmmm\b/gi, "MMM");
  dateFormat = dateFormat.replace(/\bmm\b/gi, "MM");
  dateFormat = dateFormat.replace(/\bm\b/gi, "M");

  // Normalize timeFormat
  const tfRaw = (raw.timeFormat || "").toLowerCase().trim();
  let timeFormat: "12" | "24" = "24";
  if (tfRaw.includes("12")) timeFormat = "12";
  else if (tfRaw.includes("24")) timeFormat = "24";

  return {
    dateFormat,
    timeFormat,
    includeSeconds: false,
    locale: DEFAULT_LOCALE,
  };
};

/**
 * Format date and time based on configuration
 * @param date - Date object, timestamp, or ISO string
 * @param config - Normalized configuration
 * @param includeTime - Whether to include time in output
 * @returns Formatted date/time string
 */
export const formatDateTimeByConfig = (
  date: Date | string | number,
  config: NormalizedConfig,
  includeTime: boolean
): string => {
  const {
    dateFormat,
    timeFormat,
    includeSeconds = false,
    locale = DEFAULT_LOCALE,
  } = config;
  
  const d = date instanceof Date ? date : new Date(date);
  
  if (!isValidDate(d)) {
    throw new Error("Invalid date supplied to formatDateTimeByConfig");
  }

  const year = d.getFullYear();
  const month0 = d.getMonth();
  const month = month0 + 1;
  const day = d.getDate();
  const hours24 = d.getHours();
  const minutes = d.getMinutes();
  const seconds = d.getSeconds();

  // Format date part
  let datePart = dateFormat;
  datePart = datePart.replace(/yyyy/g, String(year));
  datePart = datePart.replace(/yy/g, String(year).slice(-2));
  datePart = datePart.replace(/MMM/g, getMonthShortName(month0, locale));
  datePart = datePart.replace(/MM/g, pad2(month));
  datePart = datePart.replace(/\bM\b/g, String(month));
  datePart = datePart.replace(/DD/g, pad2(day));
  datePart = datePart.replace(/\bD\b/g, String(day));

  if (!includeTime) return datePart;

  // Format time part
  let timePart = "";
  if (timeFormat === "12") {
    const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
    const ampm = hours24 < 12 ? "AM" : "PM";
    timePart = `${pad2(hours12)}:${pad2(minutes)}`;
    if (includeSeconds) timePart += `:${pad2(seconds)}`;
    timePart += ` ${ampm}`;
  } else {
    timePart = `${pad2(hours24)}:${pad2(minutes)}`;
    if (includeSeconds) timePart += `:${pad2(seconds)}`;
  }

  return `${datePart} ${timePart}`.trim();
};

/**
 * Format date/time using service configuration (New version)
 * @param date - Date object, timestamp, or ISO string
 * @param includeTime - Whether to include time in output
 * @returns Promise with formatted date/time string
 */
export const formatUsingServiceConfig = async (
  date: Date | string | number,
  includeTime: boolean
): Promise<string> => {
  try {
    // Get full config from service
    const config = await settingsService.getConfig();
    
    // Get date and time formats lists
    const [dateFormats, timeFormats] = await Promise.all([
      settingsService.getDateFormats(),
      settingsService.getTimeFormats(),
    ]);
    
    // Extract format strings from IDs
    const dateFormatString = getDateFormatString(config.dateTimeConfig.dateFormatId, dateFormats);
    const timeFormatString = getTimeFormatString(config.dateTimeConfig.timeFormat || "", timeFormats);
    
    // Create raw config object
    const rawConfig: RawConfig = {
      id: config.dateTimeConfig.id || "",
      dateFormat: dateFormatString,
      timeFormat: timeFormatString,
    };
    
    const normalized = normalizeConfig(rawConfig);
    return formatDateTimeByConfig(date, normalized, includeTime);
  } catch (err: any) {
    console.error("formatUsingServiceConfig failed:", {
      message: err?.message,
      status: err?.response?.status,
    });
    // Fallback to default format if config fails
    const fallbackConfig: NormalizedConfig = {
      dateFormat: "DD/MM/YYYY",
      timeFormat: "24",
      includeSeconds: false,
      locale: DEFAULT_LOCALE,
    };
    return formatDateTimeByConfig(date, fallbackConfig, includeTime);
  }
};

/**
 * Get current formatted date/time using service config
 * @param includeTime - Whether to include time in output
 * @returns Promise with formatted current date/time string
 */
export const getCurrentFormattedDateTime = async (includeTime: boolean = true): Promise<string> => {
  return formatUsingServiceConfig(new Date(), includeTime);
};

/**
 * Batch format multiple dates
 * @param dates - Array of dates to format
 * @param includeTime - Whether to include time in output
 * @returns Promise with array of formatted date/time strings
 */
export const batchFormatDates = async (
  dates: (Date | string | number)[],
  includeTime: boolean
): Promise<string[]> => {
  try {
    // Get config once for batch processing
    const config = await settingsService.getConfig();
    const [dateFormats, timeFormats] = await Promise.all([
      settingsService.getDateFormats(),
      settingsService.getTimeFormats(),
    ]);
    
    const dateFormatString = getDateFormatString(config.dateTimeConfig.dateFormatId, dateFormats);
    const timeFormatString = getTimeFormatString(config.dateTimeConfig.timeFormat || "", timeFormats);
    
    const rawConfig: RawConfig = {
      id: config.dateTimeConfig.id || "",
      dateFormat: dateFormatString,
      timeFormat: timeFormatString,
    };
    
    const normalized = normalizeConfig(rawConfig);
    return dates.map(date => formatDateTimeByConfig(date, normalized, includeTime));
  } catch (err: any) {
    console.error("batchFormatDates failed:", err);
    // Fallback to default format
    const fallbackConfig: NormalizedConfig = {
      dateFormat: "DD/MM/YYYY",
      timeFormat: "24",
      includeSeconds: false,
      locale: DEFAULT_LOCALE,
    };
    return dates.map(date => formatDateTimeByConfig(date, fallbackConfig, includeTime));
  }
};

/**
 * Get raw date/time configuration from service
 * @returns Promise with raw config object
 */
export const getRawDateTimeConfig = async (): Promise<RawConfig | null> => {
  try {
    const config = await settingsService.getConfig();
    const [dateFormats, timeFormats] = await Promise.all([
      settingsService.getDateFormats(),
      settingsService.getTimeFormats(),
    ]);
    
    const dateFormatString = getDateFormatString(config.dateTimeConfig.dateFormatId, dateFormats);
    const timeFormatString = getTimeFormatString(config.dateTimeConfig.timeFormat || "", timeFormats);
    
    return {
      id: config.dateTimeConfig.id || "",
      dateFormat: dateFormatString,
      timeFormat: timeFormatString,
    };
  } catch (err) {
    console.error("getRawDateTimeConfig failed:", err);
    return null;
  }
};