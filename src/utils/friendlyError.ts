import { DATABASE_MESSAGE_KEYS } from './databaseMessages';

interface ErrorLike {
  message?: string;
  code?: string;
}

function isErrorLike(error: unknown): error is ErrorLike {
  return typeof error === 'object' && error !== null;
}

const NETWORK_FAILURE = /network request failed|failed to fetch|load failed|networkerror/i;

/** Supabase code for "no such row", which is also what a hidden or deleted row looks like. */
const NOT_FOUND_CODE = 'PGRST116';

export function isNotFoundError(error: unknown): boolean {
  return isErrorLike(error) && error.code === NOT_FOUND_CODE;
}

/** The server understood the request and refused it, so asking again gives the same answer. */
export function isPermanentError(error: unknown): boolean {
  return isErrorLike(error) && [NOT_FOUND_CODE, 'P0001', '42501'].includes(error.code ?? '');
}

/**
 * Turns any thrown value into text a user can read. Supabase errors are plain objects, not
 * `Error` instances. Database rule messages (raised with `raise exception`, code `P0001`) are
 * translated when known and otherwise shown as they are, since they are already readable.
 *
 * `duplicateKey` is the message for "this already exists", which depends on what was being saved.
 *
 * `t` is the i18n function from `useTranslation()`; it is typed loosely here because the keys
 * used are fixed and known to exist.
 */
export function friendlyError(
  error: unknown,
  t: (key: never) => string,
  duplicateKey = 'errors.duplicate'
): string {
  const translate = (key: string) => t(key as never);
  if (!isErrorLike(error)) return translate('errors.generic');

  if (error.code === '23505') return translate(duplicateKey);
  if (error.code === '42501') return translate('errors.permission');
  if (error.code === 'PGRST301' || error.message?.includes('JWT')) {
    return translate('errors.sessionExpired');
  }
  if (error.code === 'P0001' && error.message) {
    const key = DATABASE_MESSAGE_KEYS[error.message];
    return key ? translate(key) : error.message;
  }
  // Supabase reports a lost connection as a plain object, so don't require an `Error` here.
  if (error.message && NETWORK_FAILURE.test(error.message)) {
    return translate('errors.network');
  }
  return translate('errors.generic');
}
