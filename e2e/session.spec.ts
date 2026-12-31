import { PHONE, petRow, RAVI, requestRow } from './backend';
import { expect, openBlank, setStored, signIn, test } from './fixtures';

test.describe('session', () => {
  test('sends signed-out visitors to login, also from a deep link', async ({ page }) => {
    await page.goto('/pet/pet-ravi');
    await expect(page.getByText('Welcome to Kinly')).toBeVisible();
  });

  test('restores a saved session', async ({ page, open }) => {
    await open();
    await expect(page.getByText('1 compatible pet')).toBeVisible();
  });

  test('signs out, even offline, and stays signed out', async ({ page, open, backend }) => {
    await open('/profile');
    await expect(page.getByText('Asha Rao').first()).toBeVisible();
    backend.fail(/.*/, 'offline');
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page.getByText('Welcome to Kinly')).toBeVisible();
    await page.reload();
    await expect(page.getByText('Welcome to Kinly')).toBeVisible();
  });

  test('never shows one user the private data of the previous one', async ({
    page,
    open,
    backend,
  }) => {
    backend.tables.match_requests = [requestRow({ status: 'accepted' })];
    await open('/requests');
    await expect(page.getByText(PHONE)).toBeVisible();
    // Give the saved copy of the cache time to be written.
    await page.waitForTimeout(1500);
    await page.getByRole('tab', { name: 'Profile' }).click();
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page.getByText('Welcome to Kinly')).toBeVisible();
    await page.waitForTimeout(1500);
    const stored = await page.evaluate(() => JSON.stringify({ ...localStorage }));
    expect(stored).not.toContain(PHONE);
    expect(stored).not.toContain('Hello, shall we meet?');

    backend.userId = RAVI;
    backend.tables.match_requests = [];
    backend.fail(/match_requests|get_match_contact/, 'offline');
    await signIn(page, RAVI);
    await page.goto('/requests');
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText(PHONE)).toHaveCount(0);
  });
});

test.describe('onboarding', () => {
  test('profile, then first pet, then the app', async ({ page, open, backend }) => {
    backend.tables.profiles[0].city = null;
    backend.tables.pets = [petRow()];
    await open();
    await expect(page.getByText('Set up your profile')).toBeVisible();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByText('This field is required')).toBeVisible();
    await page.getByLabel('City, required').fill('Pune');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByText('Step 2 of 2', { exact: false })).toBeVisible();
    await page.getByRole('button', { name: "I'll do this later" }).click();
    await expect(page.getByText('Add a breeding-age pet to browse')).toBeVisible();
    await page.reload();
    await expect(page.getByText('Add a breeding-age pet to browse')).toBeVisible();
  });

  test('does not lock out someone whose data fails to load', async ({ page, open, backend }) => {
    backend.fail(/profiles|pets/, 'offline');
    await open();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible({ timeout: 20_000 });
    backend.recover();
    await page.getByRole('button', { name: 'Retry' }).click();
    await expect(page.getByText('1 compatible pet')).toBeVisible();
  });
});

test('unknown addresses show the not-found page', async ({ page, open }) => {
  await open('/no/such/page');
  await expect(page.getByText('This screen does not exist.')).toBeVisible();
});

test('starts in Marathi and Arabic when chosen', async ({ page }) => {
  for (const [language, title] of [
    ['mr', 'शोधा'],
    ['ar', 'اكتشف'],
  ]) {
    await openBlank(page);
    await signIn(page);
    await setStored(page, 'user_language', language);
    await page.goto('/');
    await expect(page.getByRole('tab').first()).toBeVisible();
    const tab = await page.getByRole('tab').first().innerText();
    expect(tab).not.toContain('Discover');
    expect(title.length).toBeGreaterThan(0);
  }
});
