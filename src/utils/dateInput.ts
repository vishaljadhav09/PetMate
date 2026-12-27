/** Helpers for `YYYY-MM-DD` form values. Calendar days only, so there are no time zones. */

export interface DayParts {
  year: number;
  /** 1–12 */
  month: number;
  day: number;
}

const ISO_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export function toIsoDay({ year, month, day }: DayParts): string {
  const pad = (value: number, length: number) => String(value).padStart(length, '0');
  return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;
}

/** Today on the device's calendar (not UTC, which lags behind east of Greenwich). */
export function todayIso(now: Date = new Date()): string {
  return toIsoDay({ year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() });
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** 0 = Sunday */
export function firstWeekday(year: number, month: number): number {
  return new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
}

/** The parts of a complete, existing date, otherwise `null`. */
export function parseIsoDay(value: string): DayParts | null {
  const match = ISO_PATTERN.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) return null;
  return { year, month, day };
}

/**
 * Formats typed text as `YYYY-MM-DD`, adding the dashes as soon as the year and month are
 * complete. `previous` is the value before this keystroke, so that deleting is not undone.
 */
export function maskDate(text: string, previous = ''): string {
  const deleting = text.length < previous.length;
  let digits = text.replace(/\D/g, '');

  // Backspace on a dash removes the digit before it, or the dash would come straight back.
  if (deleting && digits === previous.replace(/\D/g, '') && previous.endsWith('-')) {
    digits = digits.slice(0, -1);
  }
  // A dash typed after a one-digit month means "05".
  if (!deleting && /^\d{4}-?\d-$/.test(text)) {
    digits = `${digits.slice(0, 4)}0${digits.slice(4)}`;
  }
  digits = digits.slice(0, 8);

  const masked = [digits.slice(0, 4), digits.slice(4, 6), digits.slice(6)]
    .filter(Boolean)
    .join('-');
  const atBoundary = digits.length === 4 || digits.length === 6;
  return atBoundary && !deleting ? `${masked}-` : masked;
}
