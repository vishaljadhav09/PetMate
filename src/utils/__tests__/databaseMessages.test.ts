import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { describe, expect, it } from '@jest/globals';
import i18n from '@/i18n/config';
import { DATABASE_MESSAGE_KEYS } from '../databaseMessages';
import { friendlyError } from '../friendlyError';

const MIGRATIONS = join(__dirname, '../../../supabase/migrations');

// BUG-028
describe('database rule messages', () => {
  const raised = readdirSync(MIGRATIONS)
    .map((file) => readFileSync(join(MIGRATIONS, file), 'utf-8'))
    .flatMap((sql) => [...sql.matchAll(/raise exception '((?:[^']|'')+)'/g)])
    .map(([, message]) => message);

  it('are all translated', () => {
    expect(raised.length).toBeGreaterThan(15);
    raised.forEach((message) => {
      const key = DATABASE_MESSAGE_KEYS[message];
      expect([message, key && i18n.exists(key)]).toEqual([message, true]);
    });
  });

  it('are shown in the app language', () => {
    const error = { code: 'P0001', message: 'Species must match' };
    expect(friendlyError(error, i18n.getFixedT('mr'))).toContain('जुळला');
    expect(friendlyError({ code: 'P0001', message: 'Something new' }, i18n.t)).toBe(
      'Something new'
    );
  });
});
