/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ClockSettings, ComputedClockTime, DateFormatOption } from '../types/clock';

/**
 * Calculates time details for a given timezone and effective date.
 */
export function computeClockTime(
  baseDate: Date,
  timezone: string,
  settings: ClockSettings,
  localTimezone?: string
): ComputedClockTime {
  const effectiveLocalTz = localTimezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

  // Extract parts in the target timezone
  const formatter24 = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    weekday: 'short',
  });

  const parts = formatter24.formatToParts(baseDate);
  const partMap: Record<string, string> = {};
  for (const p of parts) {
    partMap[p.type] = p.value;
  }

  const hour24 = parseInt(partMap.hour || '0', 10);
  const minute = parseInt(partMap.minute || '0', 10);
  const second = parseInt(partMap.second || '0', 10);
  const year = parseInt(partMap.year || '2026', 10);
  const month = parseInt(partMap.month || '1', 10);
  const day = parseInt(partMap.day || '1', 10);

  // 12-hour calculation
  let hour12 = hour24 % 12;
  if (hour12 === 0) hour12 = 12;
  const period = hour24 >= 12 ? 'PM' : 'AM';

  // Construct display strings
  const hoursStr = settings.is24Hour
    ? String(hour24).padStart(2, '0')
    : String(hour12).padStart(2, '0');
  const minutesStr = String(minute).padStart(2, '0');
  const secondsStr = String(second).padStart(2, '0');
  const periodStr = settings.is24Hour ? '' : period;

  let timeString = `${hoursStr}:${minutesStr}`;
  if (settings.showSeconds) {
    timeString += `:${secondsStr}`;
  }
  if (!settings.is24Hour) {
    timeString += ` ${periodStr}`;
  }

  // Date formatting
  const dateString = formatDate(baseDate, timezone, settings.dateFormat);

  // UTC offset calculation
  const targetUtcOffset = getUtcOffsetMinutes(baseDate, timezone);
  const localUtcOffset = getUtcOffsetMinutes(baseDate, effectiveLocalTz);

  const offsetDiffMinutes = targetUtcOffset - localUtcOffset;
  const diffHours = Math.round((offsetDiffMinutes / 60) * 10) / 10;

  let relativeText = 'Local time';
  if (timezone === effectiveLocalTz || offsetDiffMinutes === 0) {
    relativeText = 'Local time';
  } else {
    const absDiff = Math.abs(offsetDiffMinutes);
    const h = Math.floor(absDiff / 60);
    const m = absDiff % 60;
    const sign = offsetDiffMinutes > 0 ? '+' : '-';
    const direction = offsetDiffMinutes > 0 ? 'ahead' : 'behind';
    const duration = m > 0 ? `${h}h ${m}m` : `${h}h`;
    relativeText = `${sign}${duration} ${direction}`;
  }

  // Compare calendar days
  const localParts = new Intl.DateTimeFormat('en-US', {
    timeZone: effectiveLocalTz,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(baseDate);
  const localDay = parseInt(localParts.find((p) => p.type === 'day')?.value || '1', 10);
  const localMonth = parseInt(localParts.find((p) => p.type === 'month')?.value || '1', 10);
  const localYear = parseInt(localParts.find((p) => p.type === 'year')?.value || '2026', 10);

  let isTomorrow = false;
  let isYesterday = false;

  const targetDayVal = year * 10000 + month * 100 + day;
  const localDayVal = localYear * 10000 + localMonth * 100 + localDay;
  if (targetDayVal > localDayVal) {
    isTomorrow = true;
  } else if (targetDayVal < localDayVal) {
    isYesterday = true;
  }

  // Format UTC offset representation (e.g. UTC+09:00 or UTC-05:00)
  const utcSign = targetUtcOffset >= 0 ? '+' : '-';
  const utcAbs = Math.abs(targetUtcOffset);
  const utcH = String(Math.floor(utcAbs / 60)).padStart(2, '0');
  const utcM = String(utcAbs % 60).padStart(2, '0');
  const utcOffsetFormatted = `UTC${utcSign}${utcH}:${utcM}`;

  // Solar Phase
  let solarPhase: 'day' | 'night' | 'dawn' | 'dusk' = 'day';
  if (hour24 >= 5 && hour24 < 7) {
    solarPhase = 'dawn';
  } else if (hour24 >= 7 && hour24 < 18) {
    solarPhase = 'day';
  } else if (hour24 >= 18 && hour24 < 20) {
    solarPhase = 'dusk';
  } else {
    solarPhase = 'night';
  }

  // Working Hours (Monday to Friday, 09:00 to 17:00)
  const weekdayShort = partMap.weekday; // 'Mon', 'Tue', etc.
  const isWeekend = weekdayShort === 'Sat' || weekdayShort === 'Sun';
  const isWorkingHours = !isWeekend && hour24 >= 9 && hour24 < 17;

  // Analog angles
  const secondAngle = (second / 60) * 360;
  const minuteAngle = ((minute + second / 60) / 60) * 360;
  const hourAngle = (((hour24 % 12) + minute / 60 + second / 3600) / 12) * 360;

  return {
    timeString,
    hoursStr,
    minutesStr,
    secondsStr,
    periodStr,
    dateString,
    utcOffsetMinutes: targetUtcOffset,
    utcOffsetFormatted,
    relativeDifferenceHours: diffHours,
    relativeText,
    isTomorrow,
    isYesterday,
    isWorkingHours,
    solarPhase,
    hourAngle,
    minuteAngle,
    secondAngle,
  };
}

/**
 * Returns UTC offset in minutes for a given timezone at the specified date.
 */
function getUtcOffsetMinutes(date: Date, timezone: string): number {
  try {
    // Format in target timezone
    const tzString = date.toLocaleString('en-US', { timeZone: timezone });
    const utcString = date.toLocaleString('en-US', { timeZone: 'UTC' });

    const tzTime = new Date(tzString).getTime();
    const utcTime = new Date(utcString).getTime();

    return Math.round((tzTime - utcTime) / 60000);
  } catch {
    return 0;
  }
}

/**
 * Formats date according to chosen format option
 */
export function formatDate(
  date: Date,
  timezone: string,
  formatOption: DateFormatOption
): string {
  try {
    switch (formatOption) {
      case 'EEE, MMM d, yyyy': {
        return new Intl.DateTimeFormat('en-US', {
          timeZone: timezone,
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }).format(date);
      }
      case 'd MMM yyyy': {
        const parts = new Intl.DateTimeFormat('en-GB', {
          timeZone: timezone,
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }).formatToParts(date);
        const d = parts.find((p) => p.type === 'day')?.value || '';
        const m = parts.find((p) => p.type === 'month')?.value || '';
        const y = parts.find((p) => p.type === 'year')?.value || '';
        return `${d} ${m} ${y}`;
      }
      case 'yyyy-MM-dd': {
        const parts = new Intl.DateTimeFormat('en-CA', {
          timeZone: timezone,
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        }).formatToParts(date);
        const y = parts.find((p) => p.type === 'year')?.value || '';
        const m = parts.find((p) => p.type === 'month')?.value || '';
        const d = parts.find((p) => p.type === 'day')?.value || '';
        return `${y}-${m}-${d}`;
      }
      case 'EEEE, MMMM d': {
        return new Intl.DateTimeFormat('en-US', {
          timeZone: timezone,
          weekday: 'long',
          month: 'long',
          day: 'numeric',
        }).format(date);
      }
      case 'MM/dd/yyyy': {
        const parts = new Intl.DateTimeFormat('en-US', {
          timeZone: timezone,
          month: '2-digit',
          day: '2-digit',
          year: 'numeric',
        }).formatToParts(date);
        const m = parts.find((p) => p.type === 'month')?.value || '';
        const d = parts.find((p) => p.type === 'day')?.value || '';
        const y = parts.find((p) => p.type === 'year')?.value || '';
        return `${m}/${d}/${y}`;
      }
      case 'dd/MM/yyyy': {
        const parts = new Intl.DateTimeFormat('en-GB', {
          timeZone: timezone,
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        }).formatToParts(date);
        const d = parts.find((p) => p.type === 'day')?.value || '';
        const m = parts.find((p) => p.type === 'month')?.value || '';
        const y = parts.find((p) => p.type === 'year')?.value || '';
        return `${d}/${m}/${y}`;
      }
      default:
        return new Intl.DateTimeFormat('en-US', {
          timeZone: timezone,
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }).format(date);
    }
  } catch {
    return date.toDateString();
  }
}
