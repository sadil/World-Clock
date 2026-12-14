/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface WorldCity {
  id: string;
  city: string;
  country: string;
  countryCode: string;
  flag: string;
  timezone: string;
  state?: string;
  isPinned?: boolean;
  customLabel?: string;
  notes?: string;
}

export type DateFormatOption =
  | "EEE, MMM d, yyyy" // Mon, Oct 27, 2026
  | "d MMM yyyy"       // 27 Oct 2026
  | "yyyy-MM-dd"       // 2026-10-27
  | "EEEE, MMMM d"     // Monday, October 27
  | "MM/dd/yyyy"       // 10/27/2026
  | "dd/MM/yyyy";      // 27/10/2026

export type FontSizeScale = "compact" | "default" | "large" | "extra-large";

export type ComponentSize = "compact" | "comfortable" | "spacious";

export type ClockStyle = "digital" | "dual" | "analog";

export type LayoutView = "grid" | "list";

export interface ClockSettings {
  is24Hour: boolean;
  showSeconds: boolean;
  dateFormat: DateFormatOption;
  fontSizeScale: FontSizeScale;
  componentSize: ComponentSize;
  clockStyle: ClockStyle;
  layoutView: LayoutView;
  showRelativeOffset: boolean;
  showDayNightIndicator: boolean;
  showWorkingHours: boolean;
  showUtcOffset: boolean;
  isCompactMode: boolean;
  isDarkMode: boolean;
}

export interface ComputedClockTime {
  timeString: string;
  hoursStr: string;
  minutesStr: string;
  secondsStr: string;
  periodStr: string; // "AM" | "PM" | ""
  dateString: string;
  utcOffsetMinutes: number;
  utcOffsetFormatted: string; // e.g. "UTC+09:00"
  relativeDifferenceHours: number;
  relativeText: string; // e.g. "Local time", "+8h ahead", "-5h behind"
  isTomorrow: boolean;
  isYesterday: boolean;
  isWorkingHours: boolean; // Mon-Fri 09:00 - 17:00
  solarPhase: "day" | "night" | "dawn" | "dusk";
  hourAngle: number;
  minuteAngle: number;
  secondAngle: number;
}
