import { test as base, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { Backend, ME } from './backend';

export { expect };

/** MMKV keeps `<id>\<key>` in localStorage on the web. */
const SESSION_KEY = 'supabase-auth\\sb-fake-auth-token';

/** Google sign-in can't run in a browser, so tests start from a saved session. */
export async function signIn(page: Page, userId = ME) {
  const session = {
    access_token: 'token',
    refresh_token: 'refresh',
    token_type: 'bearer',
    expires_in: 360000,
    expires_at: Math.floor(Date.now() / 1000) + 360000,
    user: { id: userId, email: 'owner@example.com', app_metadata: {}, user_metadata: {}, aud: 'a' },
  };
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [
    SESSION_KEY,
    JSON.stringify(session),
  ] as const);
}

/** A blank page of the app's origin, for reading or writing its storage before it starts. */
export async function openBlank(page: Page) {
  await page.goto('/blank-page');
}

export async function setStored(page: Page, key: string, value: string) {
  await page.evaluate(([k, v]) => localStorage.setItem(`default\\${k}`, v), [key, value] as const);
}

interface Fixtures {
  backend: Backend;
  /** Opens the app signed in at a path. Change `backend` first. */
  open: (path?: string) => Promise<void>;
}

export const test = base.extend<Fixtures>({
  backend: [
    async ({ page }, provide) => {
      const backend = new Backend();
      const crashes: string[] = [];
      page.on('pageerror', (error) => crashes.push(error.message));
      await backend.install(page);
      // The web root has no height of its own; phones don't need this.
      await page.addInitScript(() => {
        addEventListener('DOMContentLoaded', () => {
          const style = document.createElement('style');
          style.textContent = '#root>div>div{flex:1 1 0%!important}';
          document.head.append(style);
        });
      });
      await provide(backend);
      expect(backend.unexpected, 'requests to unknown hosts').toEqual([]);
      expect(crashes, 'uncaught errors').toEqual([]);
    },
    { auto: true },
  ],
  open: async ({ page }, provide) => {
    await provide(async (path = '/') => {
      await openBlank(page);
      await signIn(page);
      await page.goto(path);
    });
  },
});
