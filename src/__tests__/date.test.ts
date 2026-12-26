import { describe, expect, it } from 'vitest';
import {
  ARCHIVE_MIN_DATE,
  clampArchiveDate,
  formatEditorialDate,
  getArchiveYears,
  getDaysInMonth,
  getTodayISO,
  isValidArchiveDate,
  shiftDateISO
} from '@/lib/date';

describe('Dynamic Date & Historical Archive Bounds (2000–Present)', () => {
  it('computes dynamic today in YYYY-MM-DD format', () => {
    const fixed = new Date(2026, 11, 26); // Dec 26, 2026
    expect(getTodayISO(fixed)).toBe('2026-12-26');
  });

  it('validates dates strictly between 2000-01-01 and today', () => {
    const today = '2026-12-26';
    expect(isValidArchiveDate('2000-01-01', today)).toBe(true);
    expect(isValidArchiveDate('2026-12-26', today)).toBe(true);
    expect(isValidArchiveDate('1999-12-31', today)).toBe(false);
    expect(isValidArchiveDate('2026-12-27', today)).toBe(false);
    expect(isValidArchiveDate('2023-02-29', today)).toBe(false); // Non-leap year
    expect(isValidArchiveDate('2024-02-29', today)).toBe(true); // Leap year
  });

  it('clamps out-of-range dates safely', () => {
    expect(clampArchiveDate('1995-05-01', '2026-12-26')).toBe(ARCHIVE_MIN_DATE);
    expect(clampArchiveDate('2035-01-01', '2026-12-26')).toBe('2026-12-26');
    expect(clampArchiveDate('2012-07-04', '2026-12-26')).toBe('2012-07-04');
  });

  it('shifts dates accurately across month and year boundaries', () => {
    expect(shiftDateISO('2026-01-01', -1)).toBe('2025-12-31');
    expect(shiftDateISO('2024-02-28', 1)).toBe('2024-02-29');
    expect(getDaysInMonth(2024, 2)).toBe(29);
    expect(getDaysInMonth(2025, 2)).toBe(28);
  });

  it('generates descending archive year list down to 2000', () => {
    const years = getArchiveYears(new Date(2026, 11, 26));
    expect(years[0]).toBe(2026);
    expect(years[years.length - 1]).toBe(2000);
    expect(years).toHaveLength(27);
  });

  it('formats editorial dates cleanly', () => {
    expect(formatEditorialDate('2026-12-26')).toBe('December 26, 2026');
  });
});
