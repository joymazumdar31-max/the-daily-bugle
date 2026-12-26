export const ARCHIVE_MIN_DATE = '2000-01-01';
export const ARCHIVE_MIN_YEAR = 2000;

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
] as const;

/**
 * Returns today's date dynamically in YYYY-MM-DD format (UTC).
 * Never hardcoded — always reflects the live system clock.
 */
export function getTodayISO(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Validates that a YYYY-MM-DD date string is a real calendar date
 * between 2000-01-01 and today (inclusive).
 */
export function isValidArchiveDate(dateStr: string, todayISO: string = getTodayISO()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const parsed = new Date(Date.UTC(y, m - 1, d));
  if (
    parsed.getUTCFullYear() !== y ||
    parsed.getUTCMonth() !== m - 1 ||
    parsed.getUTCDate() !== d
  ) {
    return false;
  }
  return dateStr >= ARCHIVE_MIN_DATE && dateStr <= todayISO;
}

/**
 * Clamps any date string into [2000-01-01, today].
 */
export function clampArchiveDate(dateStr: string | null | undefined, todayISO: string = getTodayISO()): string {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return todayISO;
  if (dateStr < ARCHIVE_MIN_DATE) return ARCHIVE_MIN_DATE;
  if (dateStr > todayISO) return todayISO;
  if (!isValidArchiveDate(dateStr, todayISO)) return todayISO;
  return dateStr;
}

/**
 * Shifts a YYYY-MM-DD date by `deltaDays` days.
 */
export function shiftDateISO(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

/**
 * Returns number of days in a given year and 1-indexed month.
 */
export function getDaysInMonth(year: number, month1Indexed: number): number {
  return new Date(Date.UTC(year, month1Indexed, 0)).getUTCDate();
}

/**
 * Formats YYYY-MM-DD as "December 26, 2026".
 */
export function formatEditorialDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  return `${MONTH_NAMES[m - 1]} ${d}, ${y}`;
}

/**
 * Formats an ISO timestamp for newspaper display (e.g., "Dec 26, 2026 · 14:30 UTC" or relative).
 */
export function formatPublishedTime(iso: string, now: Date = new Date()): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';

  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMin / 60);

  if (diffMin >= 0 && diffMin < 1) return 'Just now';
  if (diffMin >= 1 && diffMin < 60) return `${diffMin}m ago`;
  if (diffHr >= 1 && diffHr < 24) return `${diffHr}h ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

/**
 * Formats full masthead date (e.g., "Saturday, December 26, 2026").
 */
export function formatMastheadDate(now: Date = new Date()): string {
  return now.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

/**
 * Generates an array of years from current year down to 2000.
 */
export function getArchiveYears(now: Date = new Date()): number[] {
  const currentYear = now.getFullYear();
  const years: number[] = [];
  for (let y = currentYear; y >= ARCHIVE_MIN_YEAR; y--) {
    years.push(y);
  }
  return years;
}
