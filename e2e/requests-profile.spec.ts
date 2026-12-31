import { ME, PHONE, RAVI, requestRow } from './backend';
import { expect, test } from './fixtures';

test.describe('requests', () => {
  test('accept, see the phone, complete, then rate', async ({ page, open, backend }) => {
    backend.tables.match_requests = [requestRow()];
    await open('/requests');
    await expect(page.getByText('Hello, shall we meet?')).toBeVisible();
    await expect(page.getByText(PHONE)).toHaveCount(0);
    await page.getByRole('button', { name: 'Accept request' }).click();
    await expect(page.getByText(PHONE)).toBeVisible();
    await page.getByRole('button', { name: 'Mark as completed' }).click();
    await page.getByRole('button', { name: 'Rate Ravi' }).click();
    await page.getByRole('radio', { name: '4/5' }).click();
    await page.getByRole('button', { name: 'Submit rating' }).click();
    await expect(page.getByText('Rated', { exact: true })).toBeVisible();
    expect(backend.tables.ratings[0]).toMatchObject({ rating: 4, match_request_id: 'req-1' });
  });

  test('decline', async ({ page, open, backend }) => {
    backend.tables.match_requests = [requestRow()];
    await open('/requests');
    await page.getByRole('button', { name: 'Decline' }).click();
    await expect(page.getByText('declined')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Accept request' })).toHaveCount(0);
  });

  test('cancel a sent request', async ({ page, open, backend }) => {
    backend.tables.match_requests = [
      requestRow({
        sender_id: ME,
        recipient_id: RAVI,
        sender_pet_id: 'pet-bella',
        pet_id: 'pet-ravi',
      }),
    ];
    await open('/requests');
    await page.getByRole('tab', { name: /Sent/ }).click();
    await page.getByRole('button', { name: 'Cancel request' }).click();
    await expect(page.getByText('cancelled')).toBeVisible();
  });

  test('puts the request back when the answer cannot be saved', async ({ page, open, backend }) => {
    backend.tables.match_requests = [requestRow()];
    backend.fail(/set_match_request_status/, 'offline');
    await open('/requests');
    await page.getByRole('button', { name: 'Accept request' }).click();
    await expect(page.getByText('Network error. Check your connection.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Accept request' })).toBeEnabled();
  });
});

test.describe('profile', () => {
  test('edits the profile', async ({ page, open, backend }) => {
    await open('/profile');
    await page.getByRole('button', { name: 'Edit', exact: true }).click();
    await page.getByLabel('Name, required').fill('Asha K');
    await page.getByLabel('Phone', { exact: true }).fill('12');
    await page.getByRole('button', { name: 'Save profile' }).click();
    await expect(page.getByText(/country code/)).toBeVisible();
    await page.getByLabel('Phone', { exact: true }).fill('+919999999999');
    await page.getByRole('button', { name: 'Save profile' }).click();
    await expect(page.getByText('Asha K').first()).toBeVisible();
    expect(backend.tables.profile_private[0].phone).toBe('+919999999999');
  });

  test('turns match alerts off, and back when saving fails', async ({ page, open, backend }) => {
    await open('/profile');
    const alerts = page.getByRole('switch', { name: 'Match request alerts' });
    await alerts.click();
    await expect.poll(() => backend.tables.profile_private[0].match_alerts).toBe(false);
    backend.fail(/PATCH profile_private/, 'offline');
    await alerts.click();
    await expect(page.getByText('Network error. Check your connection.')).toBeVisible();
    backend.recover();
    // Still off, so the next press turns alerts on.
    await alerts.click();
    await expect.poll(() => backend.tables.profile_private[0].match_alerts).toBe(true);
  });

  test('changes the language', async ({ page, open }) => {
    await open('/profile');
    await page.getByText('मराठी').click();
    await expect(page.getByText('साइन आउट', { exact: false }).first()).toBeVisible();
  });

  test('deletes the account once', async ({ page, open, backend }) => {
    await open('/profile');
    await page.getByRole('button', { name: 'Delete account' }).click();
    backend.delayMs = 400;
    await page.getByRole('button', { name: 'Delete', exact: true }).dblclick();
    await expect(page.getByText('Welcome to Kinly')).toBeVisible();
    expect(backend.calls('POST delete-account')).toHaveLength(1);
  });

  test('keeps the account and the session when deletion fails', async ({ page, open, backend }) => {
    backend.fail(/delete-account/, { status: 500, body: { error: 'x' } });
    await open('/profile');
    await page.getByRole('button', { name: 'Delete account' }).click();
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(page.getByText(/Could not delete your account/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
  });

  test('an expired session asks to sign in again', async ({ page, open, backend }) => {
    backend.fail(/PATCH profiles/, {
      status: 401,
      body: { code: 'PGRST301', message: 'JWT expired' },
    });
    await open('/profile');
    await page.getByRole('button', { name: 'Edit', exact: true }).click();
    await page.getByRole('button', { name: 'Save profile' }).click();
    await expect(page.getByText(/Your session expired/)).toBeVisible();
  });
});
