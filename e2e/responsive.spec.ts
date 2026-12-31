import { requestRow } from './backend';
import { expect, setStored, openBlank, signIn, test } from './fixtures';

const SIZES = [
  { width: 320, height: 568 },
  { width: 360, height: 740 },
  { width: 412, height: 915 },
  { width: 768, height: 1024 },
  { width: 1280, height: 800 },
  { width: 800, height: 360 },
];
const PATHS = ['/', '/my-pets', '/requests', '/profile', '/favorites', '/pet/pet-ravi', '/pet/new'];

for (const size of SIZES) {
  for (const language of size.width === 320 ? ['en', 'mr', 'ar'] : ['en']) {
    test(`fits ${size.width}x${size.height} in ${language}`, async ({ page, backend }) => {
      await page.setViewportSize(size);
      backend.tables.match_requests = [requestRow(), requestRow({ id: 'r2', status: 'accepted' })];
      backend.tables.favorites = [{ pet_id: 'pet-ravi' }];
      await openBlank(page);
      await signIn(page);
      await setStored(page, 'user_language', language);
      const problems: string[] = [];
      for (const path of PATHS) {
        await page.goto(path);
        await expect(page.getByRole('button').first()).toBeVisible();
        await page.waitForTimeout(500);
        const found = await page.evaluate(() => {
          /** Rows that scroll sideways on purpose may reach past the edge. */
          const scrolls = (element: Element | null): boolean =>
            !!element &&
            (/auto|scroll/.test(getComputedStyle(element).overflowX) ||
              scrolls(element.parentElement));
          return [
            ...document.querySelectorAll('[role=button],[role=tab],[dir=auto],input,textarea'),
          ]
            .filter((element) => {
              const box = element.getBoundingClientRect();
              const outside = box.right > innerWidth + 1 || box.left < -1;
              return box.width > 0 && outside && !scrolls(element.parentElement);
            })
            .map((element) => (element.textContent || element.getAttribute('aria-label')) ?? '');
        });
        problems.push(...found.map((text) => `${path}: ${text.slice(0, 60)}`));
      }
      expect(problems).toEqual([]);
    });
  }
}
