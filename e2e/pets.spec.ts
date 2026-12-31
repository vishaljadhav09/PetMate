import type { Page } from '@playwright/test';
import { petRow, requestRow } from './backend';
import { expect, test } from './fixtures';

async function fillPet(page: Page) {
  await page.getByLabel('Pet name, required').fill('Coco');
  await page.getByRole('combobox', { name: /breed/i }).click();
  await page.getByRole('radio', { name: 'Beagle' }).click();
  await page.getByLabel('Date of birth, required').fill('2022-03-04');
  await page.getByLabel('Address, required').fill('12 MG Road');
  await page.getByLabel('City, required').fill('Pune');
  await page.getByLabel('State, required').fill('Maharashtra');
  await page.getByLabel('Pincode, required').fill('411001');
  await page.getByRole('checkbox', { name: /healthy and ready/ }).click();
}

test.describe('my pets', () => {
  test('refuses an empty form', async ({ page, open, backend }) => {
    await open('/pet/new');
    await page.getByRole('button', { name: 'Save pet profile' }).click();
    await expect(page.getByText('This field is required').first()).toBeVisible();
    expect(backend.calls('POST pets')).toHaveLength(0);
  });

  test('adds a pet once, even after a failed first try', async ({ page, open, backend }) => {
    backend.fail(/POST pet_addresses/, { status: 500, body: { message: 'down' } }, 1);
    await open('/my-pets');
    await page.getByRole('button', { name: 'Add pet' }).first().click();
    await fillPet(page);
    const save = page.getByRole('button', { name: 'Save pet profile' });
    await save.click();
    await expect(page.getByText('Something went wrong. Please try again.')).toBeVisible();
    await save.click();
    await expect(page.getByText('Coco')).toBeVisible();
    expect(backend.calls('POST pets')).toHaveLength(1);
    await expect.poll(() => backend.tables.pet_addresses.length).toBe(2);
  });

  test('edits a pet and keeps its address', async ({ page, open, backend }) => {
    await open('/my-pets');
    await page.getByText('Edit profile').first().click();
    await expect(page.getByLabel('Address, required')).toHaveValue('12 MG Road');
    await page.getByLabel('Pet name, required').fill('Bella Two');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByText('Bella Two')).toBeVisible();
    expect(backend.calls('POST pet_addresses')).toHaveLength(0);
  });

  test('pauses a pet', async ({ page, open, backend }) => {
    await open('/my-pets');
    await page.getByRole('button', { name: 'Status for Bella' }).click();
    await page.getByRole('radio', { name: 'Resting' }).click();
    await expect(page.getByRole('button', { name: 'Status for Bella' })).toContainText('Resting');
    expect(backend.tables.pets[0].breeding_status).toBe('resting');
  });

  test('deletes a pet after confirming', async ({ page, open }) => {
    await open('/my-pets');
    await page.getByText('Edit profile').first().click();
    await page.getByRole('button', { name: 'Delete pet' }).click();
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(page.getByText("You haven't added a pet yet")).toBeVisible();
  });
});

test.describe('discover', () => {
  test('searches, filters and resets', async ({ page, open, backend }) => {
    backend.tables.pets.push(
      petRow({ id: 'p2', pet_name: 'Rocky', breed: 'Pug', vaccination_up_to_date: false }),
      petRow({ id: 'p3', pet_name: 'Leo', verified: true })
    );
    await open();
    await expect(page.getByText('3 compatible pets')).toBeVisible();
    await page.getByPlaceholder('Search by breed...').fill('pug');
    await expect(page.getByText('1 compatible pet')).toBeVisible();
    await page.getByRole('button', { name: 'Vaccinated' }).click();
    await expect(page.getByText('No pets match your filters')).toBeVisible();
    await page.getByRole('button', { name: 'Reset filters' }).click();
    await expect(page.getByText('3 compatible pets')).toBeVisible();
    await page.getByRole('button', { name: 'Verified' }).click();
    await expect(page.getByText('1 compatible pet')).toBeVisible();
  });

  test('previews the count in the filter sheet', async ({ page, open, backend }) => {
    backend.tables.pets.push(petRow({ id: 'p2', pet_name: 'Rex', stud_fee_type: 'free' }));
    await open();
    await expect(page.getByText('2 compatible pets')).toBeVisible();
    await page.getByRole('button', { name: 'Filters', exact: true }).click();
    await page.getByRole('dialog').getByText('No fee').click();
    await page.getByRole('button', { name: 'Show 1 compatible pet' }).click();
    await expect(page.getByText('1 compatible pet')).toBeVisible();
    await expect(page.getByText('Rex')).toBeVisible();
  });

  // BUG-056
  test('counts every page and loads them all without repeats', async ({ page, open, backend }) => {
    for (let i = 0; i < 100; i += 1) {
      backend.tables.pets.push(petRow({ id: `m${i}`, pet_name: `Dog ${i}` }));
    }
    await open();
    await expect(page.getByText('101 compatible pets')).toBeVisible();
    await page.mouse.move(195, 600);
    await expect(async () => {
      await page.mouse.wheel(0, 4000);
      await expect(page.getByText('Dog 99', { exact: true })).toHaveCount(1, { timeout: 300 });
    }).toPass({ timeout: 20_000 });
    expect(backend.calls('POST rpc/nearby_pets')).toHaveLength(4);
  });

  // BUG-057
  test('shows a registration number only when it is shared', async ({ page, open, backend }) => {
    const pedigree = { pedigree_certified: true, stud_fee_type: 'free' };
    backend.tables.pets.push(
      petRow({ id: 'p2', ...pedigree, registration_number: 'KCI-SECRET' }),
      petRow({ id: 'p3', ...pedigree, registration_number: 'KCI-OPEN', certificate_shared: true })
    );
    await open();
    await expect(page.getByText(/KCI-OPEN/)).toBeVisible();
    await expect(page.getByText(/\bRegistered\b/)).toBeVisible();
    await expect(page.getByText(/KCI-SECRET/)).toHaveCount(0);
  });

  test('opens the map', async ({ page, open }) => {
    await open();
    await page.getByRole('button', { name: 'Map' }).click();
    await expect(page.getByLabel(/Map showing 1/)).toBeVisible();
  });

  test('offers Retry when the search fails', async ({ page, open, backend }) => {
    backend.fail(/nearby_pets/, { status: 500, body: { message: 'x' } });
    await open();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible({ timeout: 20_000 });
    backend.recover();
    await page.getByRole('button', { name: 'Retry' }).click();
    await expect(page.getByText('1 compatible pet')).toBeVisible();
  });
});

test.describe('pet profile', () => {
  test('sends a match request', async ({ page, open, backend }) => {
    await open();
    await page.getByRole('button', { name: 'View profile' }).click();
    await page.getByRole('button', { name: 'Request match for Bella' }).click();
    const send = page.getByRole('button', { name: 'Send match request' });
    await expect(send).toBeDisabled();
    await page.getByRole('checkbox', { name: /do not share known parents/ }).click();
    await page.getByLabel('Note to Ravi, required').fill('Shall we meet?');
    await send.click();
    await expect(page.getByText('Match request sent.').first()).toBeVisible();
    expect(backend.tables.match_requests).toHaveLength(1);
    await expect(page.getByRole('button', { name: /Request match/ })).toHaveCount(0);
  });

  test('shows the database reason when a request is refused', async ({ page, open, backend }) => {
    backend.fail(/POST match_requests/, {
      status: 400,
      body: { code: 'P0001', message: 'Daily request limit reached. Try again tomorrow.' },
    });
    await open('/pet/pet-ravi');
    await page.getByRole('button', { name: 'Request match for Bella' }).click();
    await page.getByRole('checkbox').click();
    await page.getByLabel(/Note to/).fill('Hi');
    await page.getByRole('button', { name: 'Send match request' }).click();
    await expect(page.getByText('Daily request limit reached. Try again tomorrow.')).toBeVisible();
  });

  test('explains why a pet cannot be matched', async ({ page, open, backend }) => {
    backend.tables.pets[1].gender = 'female';
    await open('/pet/pet-ravi');
    await expect(page.getByText(/must be opposite genders/)).toBeVisible();
    await expect(page.getByRole('button', { name: /Request match/ })).toBeDisabled();
  });

  test('does not offer a second request after acceptance', async ({ page, open, backend }) => {
    backend.tables.match_requests = [
      requestRow({
        sender_id: backend.userId,
        sender_pet_id: 'pet-bella',
        pet_id: 'pet-ravi',
        status: 'accepted',
      }),
    ];
    await open('/pet/pet-ravi');
    await expect(page.getByText(/Your request was accepted/)).toBeVisible();
  });

  test('says when a pet is gone', async ({ page, open }) => {
    await open('/pet/unknown');
    await expect(page.getByText('This pet is no longer available')).toBeVisible();
  });

  test('saves a pet and lists it', async ({ page, open }) => {
    await open('/pet/pet-ravi');
    await page.getByRole('button', { name: 'Save pet' }).click();
    await expect(page.getByRole('button', { name: 'Remove from saved' })).toBeVisible();
    await page.goto('/favorites');
    await expect(page.getByText('Simba')).toBeVisible();
    await page.getByRole('button', { name: 'Remove from saved' }).click();
    await expect(page.getByText('No saved pets yet')).toBeVisible();
  });

  test('reports a pet', async ({ page, open, backend }) => {
    await open('/pet/pet-ravi');
    await page.getByRole('button', { name: 'Report this profile' }).click();
    await page.getByRole('button', { name: 'Submit report' }).click();
    await expect(page.getByText(/Report submitted/)).toBeVisible();
    expect(backend.tables.reports).toHaveLength(1);
  });

  test('a link to a pet opens it, and closing it shows Discover', async ({ page, open }) => {
    await open('/pet/pet-ravi');
    await expect(page.getByText('Calm and friendly')).toBeVisible();
    await page.getByRole('button', { name: 'Close' }).click();
    await expect(page.getByText('1 compatible pet')).toBeVisible();
  });
});
