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
