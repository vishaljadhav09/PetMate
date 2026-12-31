import { describe, expect, it, jest } from '@jest/globals';
import { I18nManager } from 'react-native';
import {
  getMatchIncompatibilityReason,
  isCompatibleMatch,
} from '@/features/pets/utils/matchCompatibility';
import { ownerPlace } from '@/features/pets/utils/ownerPlace';
import { getRatingSummary } from '@/features/pets/utils/ratingSummary';
import i18n from '@/i18n/config';
import { isAppLanguage, setAppLanguage } from '@/i18n/language';
import { makeOwner, makePet, ME } from '@/test-utils/factories';
import { formatDay, formatMonthName, formatMonthYear, formatWeekdayName } from '../formatDate';
import { addListener, clear, getAllKeys, getItem, hasItem, removeItem, setItem } from '../storage';
import { timeAgo } from '../timeAgo';

describe('match rules', () => {
  const mine = makePet({ id: 'm', ownerId: ME, gender: 'female' });
  const other = makePet();

  it('accepts a compatible pair', () => expect(isCompatibleMatch(mine, other)).toBe(true));

  it.each([
    ['sameOwner', { ownerId: ME }],
    ['speciesMismatch', { species: 'cat' }],
    ['genderMismatch', { gender: 'female' }],
    ['recipientUnavailable', { availableForMatching: false }],
    ['recipientIneligible', { dateOfBirth: '2999-01-01' }],
  ] as [string, Partial<typeof other>][])('blocks %s', (reason, change) =>
    expect(getMatchIncompatibilityReason(mine, { ...other, ...change })).toBe(reason)
  );

  it('blocks a sender that is paused or too young', () => {
    expect(getMatchIncompatibilityReason({ ...mine, availableForMatching: false }, other)).toBe(
      'senderUnavailable'
    );
    expect(getMatchIncompatibilityReason({ ...mine, dateOfBirth: '2999-01-01' }, other)).toBe(
      'senderIneligible'
    );
  });
});

describe('small helpers', () => {
  it('describes where an owner lives', () => {
    expect(ownerPlace(makeOwner({ neighborhood: 'Kothrud' }))).toBe('Kothrud, Pune');
    expect(ownerPlace(makeOwner(), 'Mumbai')).toBe('Mumbai');
    expect(ownerPlace(undefined)).toBe('');
  });

  it('averages ratings', () => {
    expect(getRatingSummary([])).toEqual({ average: 0, count: 0 });
    const rating = { id: '', matchRequestId: '', raterUserId: '', ratedUserId: '', createdAt: '' };
    expect(
      getRatingSummary([
        { ...rating, stars: 5 },
        { ...rating, stars: 2 },
      ])
    ).toEqual({
      average: 3.5,
      count: 2,
    });
  });

  it('formats dates without shifting the day', () => {
    expect(formatDay('2026-12-27', 'en')).toBe('27 Dec 2026');
    expect(formatMonthYear('2026-11-01', 'en')).toBe('Nov 2026');
    expect(formatDay('nonsense', 'en')).toBe('nonsense');
    expect(formatMonthName(3, 'en')).toBe('March');
    expect(formatWeekdayName(1, 'en')).toBe('Mon');
  });

  it('says how long ago', () => {
    const now = Date.parse('2026-12-10T12:00:00Z');
    const ago = (iso: string) => timeAgo(iso, i18n.t, now);
    expect(ago('2026-12-10T11:59:50Z')).toBe(i18n.t('requests.justNow'));
    expect(ago('2026-12-10T11:30:00Z')).toBe(i18n.t('requests.agoMinutes', { value: 30 }));
    expect(ago('2026-12-10T07:00:00Z')).toBe(i18n.t('requests.agoHours', { value: 5 }));
    expect(ago('2026-12-07T12:00:00Z')).toBe(i18n.t('requests.agoDays', { value: 3 }));
    expect(ago('2027-01-01T00:00:00Z')).toBe(i18n.t('requests.justNow'));
  });
});

describe('language', () => {
  it('switches, remembers, and asks for a restart only when the direction changes', async () => {
    jest.spyOn(I18nManager, 'forceRTL').mockImplementation(() => undefined);
    jest.spyOn(I18nManager, 'allowRTL').mockImplementation(() => undefined);
    await expect(setAppLanguage('mr')).resolves.toBe(false);
    await expect(setAppLanguage('ar')).resolves.toBe(true);
    expect(I18nManager.forceRTL).toHaveBeenLastCalledWith(true);
    expect(getItem('user_language').data).toBe('ar');
    await expect(setAppLanguage('en')).resolves.toBe(true);
    expect(isAppLanguage('fr')).toBe(false);
  });

  // BUG-016
  it('uses the right Arabic plural', () => {
    const t = i18n.getFixedT('ar');
    expect(t('discover.resultCount', { count: 2 })).toBe('حيوانان متوافقان');
    expect(t('discover.resultCount', { count: 5 })).toBe('5 حيوانات متوافقة');
  });
});

describe('storage', () => {
  it('stores each type, notifies listeners and clears', () => {
    const listener = jest.fn();
    const stop = addListener('user_language', listener);
    setItem('user_language', 'en');
    expect(getItem('user_language')).toEqual({ success: true, data: 'en' });
    setItem('app_launch_count', 3);
    expect(getItem('app_launch_count').data).toBe(3);
    setItem('notifications_enabled', true);
    expect(getItem('notifications_enabled').data).toBe(true);
    setItem('onboarding_completed', ['a']);
    expect(getItem('onboarding_completed').data).toEqual(['a']);
    expect(getAllKeys().data).toContain('user_language');
    removeItem('user_language');
    expect(hasItem('user_language')).toBe(false);
    expect(listener).toHaveBeenCalledTimes(2);
    stop();
    clear();
    expect(getAllKeys().data).toEqual([]);
  });
});
