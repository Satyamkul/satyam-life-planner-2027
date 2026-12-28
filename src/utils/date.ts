import { format, parseISO, differenceInCalendarDays, subDays, getDay, addDays } from 'date-fns';
import type { HolidayItem } from '../types';

export const TODAY_ISO = (): string => format(new Date(), 'yyyy-MM-dd');

export const toDateKey = (date: Date): string => format(date, 'yyyy-MM-dd');

export const formatDisplayDate = (dateStr: string): string => {
  try {
    return format(parseISO(dateStr), 'EEE, d MMM yyyy');
  } catch {
    return dateStr;
  }
};

export const formatShortDate = (dateStr: string): string => {
  try {
    return format(parseISO(dateStr), 'd MMM');
  } catch {
    return dateStr;
  }
};

export const daysUntil = (targetDateStr: string, fromDate: Date = new Date()): number => {
  try {
    return differenceInCalendarDays(parseISO(targetDateStr), fromDate);
  } catch {
    return 0;
  }
};

export const getLastNDates = (n: number, endDate: Date = new Date()): string[] => {
  const result: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    result.push(toDateKey(subDays(endDate, i)));
  }
  return result;
};

export const formatMinutesToTime = (totalMin: number): string => {
  const clamped = ((totalMin % 1440) + 1440) % 1440;
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

export const formatMinutesTo12h = (totalMin: number): string => {
  const clamped = ((totalMin % 1440) + 1440) % 1440;
  const h24 = Math.floor(clamped / 60);
  const m = clamped % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 || 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
};

export const timeToMinutes = (hhmm: string): number => {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
};

export const isWeekendDay = (dateStr: string): boolean => {
  try {
    const day = getDay(parseISO(dateStr));
    return day === 0 || day === 6;
  } catch {
    return false;
  }
};

export interface LongWeekendInfo {
  holiday: HolidayItem;
  startDate: string;
  endDate: string;
  days: number;
  label: string;
}

/**
 * Detects natural 3-day+ weekends created when a holiday falls on
 * Friday, Monday, Thursday (with 1 leave), or Tuesday (with 1 leave).
 */
export const detectLongWeekends = (holidays: HolidayItem[]): LongWeekendInfo[] => {
  const results: LongWeekendInfo[] = [];
  for (const h of holidays) {
    try {
      const d = parseISO(h.date);
      const dow = getDay(d); // 0 Sun .. 6 Sat
      if (dow === 5) {
        results.push({
          holiday: h,
          startDate: h.date,
          endDate: toDateKey(addDays(d, 2)),
          days: 3,
          label: 'Fri–Sun (3-day weekend)',
        });
      } else if (dow === 1) {
        results.push({
          holiday: h,
          startDate: toDateKey(subDays(d, 2)),
          endDate: h.date,
          days: 3,
          label: 'Sat–Mon (3-day weekend)',
        });
      } else if (dow === 4) {
        results.push({
          holiday: h,
          startDate: h.date,
          endDate: toDateKey(addDays(d, 3)),
          days: 4,
          label: 'Thu–Sun (4-day w/ Fri off)',
        });
      } else if (dow === 2) {
        results.push({
          holiday: h,
          startDate: toDateKey(subDays(d, 3)),
          endDate: h.date,
          days: 4,
          label: 'Sat–Tue (4-day w/ Mon off)',
        });
      }
    } catch {
      // ignore invalid date
    }
  }
  return results.sort((a, b) => a.holiday.date.localeCompare(b.holiday.date));
};

export const getGreeting = (hour: number = new Date().getHours()): string => {
  if (hour < 5) return 'Quiet hours';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  if (hour < 21) return 'Good evening';
  return 'Late-night grind';
};

export const uid = (prefix = 'id'): string =>
  `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36).slice(-4)}`;

export const formatInr = (amount: number): string =>
  `₹${Math.round(amount).toLocaleString('en-IN')}`;
