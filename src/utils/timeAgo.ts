import type { TFunction } from 'i18next';

const MS_PER_MINUTE = 60_000;
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;

/** Short relative label such as "2h ago", from an ISO timestamp. Uses `requests.*` strings. */
export function timeAgo(iso: string, t: TFunction, now: number = Date.now()): string {
  const minutes = Math.max(0, Math.floor((now - new Date(iso).getTime()) / MS_PER_MINUTE));
  if (minutes < 1) return t('requests.justNow');
  if (minutes < MINUTES_PER_HOUR) return t('requests.agoMinutes', { value: minutes });
  const hours = Math.floor(minutes / MINUTES_PER_HOUR);
  if (hours < HOURS_PER_DAY) return t('requests.agoHours', { value: hours });
  return t('requests.agoDays', { value: Math.floor(hours / HOURS_PER_DAY) });
}
