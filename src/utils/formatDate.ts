/** "en" reads day-first in the design ("27 Dec 2026"); other languages use their own locale. */
function localeFor(language: string): string {
  return language.startsWith('en') ? 'en-GB' : language;
}

function format(iso: string, language: string, options: Intl.DateTimeFormatOptions): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  // Date-only strings parse as UTC midnight, so format in UTC to keep the same day.
  return date.toLocaleDateString(localeFor(language), { ...options, timeZone: 'UTC' });
}

/** "27 Dec 2026" */
export function formatDay(iso: string, language: string): string {
  return format(iso, language, { day: 'numeric', month: 'short', year: 'numeric' });
}

/** "Nov 2026" */
export function formatMonthYear(iso: string, language: string): string {
  return format(iso, language, { month: 'short', year: 'numeric' });
}

/** "March"; `month` is 1–12. */
export function formatMonthName(month: number, language: string): string {
  const iso = `2024-${String(month).padStart(2, '0')}-01`;
  return format(iso, language, { month: 'long' });
}

/** "Mon"; `weekday` is 0 (Sunday) to 6. */
export function formatWeekdayName(weekday: number, language: string): string {
  // 7 January 2024 was a Sunday.
  const iso = `2024-01-${String(7 + weekday).padStart(2, '0')}`;
  return format(iso, language, { weekday: 'short' });
}
