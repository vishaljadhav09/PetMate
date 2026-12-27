import { maskDate, parseIsoDay, todayIso } from '../dateInput';

function type(keys: string): string {
  return [...keys].reduce((value, key) => maskDate(value + key, value), '');
}

function backspace(value: string): string {
  return maskDate(value.slice(0, -1), value);
}

describe('maskDate', () => {
  it('adds the dashes while typing', () => {
    expect(type('2024')).toBe('2024-');
    expect(type('202403')).toBe('2024-03-');
    expect(type('20240305')).toBe('2024-03-05');
    expect(type('202403059')).toBe('2024-03-05');
  });

  it('accepts dashes the user types', () => {
    expect(type('2024-03-05')).toBe('2024-03-05');
    expect(type('2024-3-05')).toBe('2024-03-05');
  });

  it('formats pasted text', () => {
    expect(maskDate('2024/03/05')).toBe('2024-03-05');
  });

  it('lets backspace delete past the dashes', () => {
    expect(backspace('2024-03-')).toBe('2024-0');
    expect(backspace('2024-')).toBe('202');
    expect(backspace('2024-03-0')).toBe('2024-03');
  });
});

describe('parseIsoDay', () => {
  it('rejects incomplete and impossible dates', () => {
    expect(parseIsoDay('2024-02-29')).toEqual({ year: 2024, month: 2, day: 29 });
    expect(parseIsoDay('2023-02-29')).toBeNull();
    expect(parseIsoDay('2024-13-01')).toBeNull();
    expect(parseIsoDay('2024-03')).toBeNull();
  });
});

describe('todayIso', () => {
  it('uses the local calendar day', () => {
    expect(todayIso(new Date(2026, 0, 5, 0, 30))).toBe('2026-01-05');
  });
});
