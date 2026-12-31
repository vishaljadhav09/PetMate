import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import type { Backend } from './backend';
import { ME, petRow, RAVI, requestRow } from './backend';
import { expect, test } from './fixtures';

interface Screen {
  name: string;
  path: string;
  prepare?: (backend: Backend) => void;
  /** Opens a sheet or dialog on the screen. */
  act?: (page: Page) => Promise<void>;
  /** Text that proves the screen is ready to scan. */
  ready: string | RegExp;
}

const click = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name }).first().click();

const SCREENS: Screen[] = [
  { name: 'discover', path: '/', ready: '1 compatible pet' },
  { name: 'filters', path: '/', act: (p) => click(p, 'Filters'), ready: 'Filter matches' },
  { name: 'map', path: '/', act: (p) => click(p, 'Map'), ready: /Within 25 km/ },
  {
    name: 'matching for',
    path: '/',
    act: (p) => p.getByRole('combobox', { name: 'Matching for' }).click(),
    ready: /female/,
  },
  { name: 'no results', path: '/', act: (p) => click(p, 'Verified'), ready: /No pets match/ },
  { name: 'my pets', path: '/my-pets', ready: 'Bella' },
  {
    name: 'pet status',
    path: '/my-pets',
    act: (p) => click(p, 'Status for Bella'),
    ready: 'Resting',
  },
  {
    name: 'requests inbox',
    path: '/requests',
    prepare: (backend) => {
      backend.tables.match_requests = [
        requestRow({ relative_warning: true, proposed_date: '2027-01-05' }),
        requestRow({ id: 'r2', status: 'accepted' }),
        requestRow({ id: 'r3', status: 'completed' }),
        requestRow({ id: 'r4', status: 'declined' }),
      ];
    },
    ready: 'Direct contact unlocked',
  },
  {
    name: 'rate owner',
    path: '/requests',
    prepare: (backend) => {
      backend.tables.match_requests = [requestRow({ status: 'completed' })];
    },
    act: (p) => click(p, 'Rate Ravi'),
    ready: 'Submit rating',
  },
  { name: 'requests empty', path: '/requests', ready: 'No incoming requests yet' },
  {
    name: 'profile',
    path: '/profile',
    prepare: (backend) => {
      backend.tables.ratings = [
        {
          id: 'x',
          match_request_id: 'q',
          rated_by: RAVI,
          rated_user: ME,
          rating: 4,
          comment: 'Great',
          created_at: '2026-12-01T00:00:00Z',
        },
      ];
    },
    ready: 'Great',
  },
  { name: 'edit profile', path: '/profile', act: (p) => click(p, 'Edit'), ready: 'Save profile' },
  {
    name: 'delete account',
    path: '/profile',
    act: (p) => click(p, 'Delete account'),
    ready: 'Delete your account?',
  },
  {
    name: 'favorites',
    path: '/favorites',
    prepare: (backend) => {
      backend.tables.favorites = [{ pet_id: 'pet-ravi' }];
    },
    ready: 'Simba',
  },
  { name: 'pet detail', path: '/pet/pet-ravi', ready: 'Calm and friendly' },
  {
    name: 'pet detail, not eligible',
    path: '/pet/pet-ravi',
    prepare: (backend) => {
      Object.assign(backend.tables.pets[1], { date_of_birth: '2026-10-01', verified: true });
    },
    ready: /Not eligible/,
  },
  {
    name: 'report',
    path: '/pet/pet-ravi',
    act: (p) => click(p, 'Report this profile'),
    ready: 'Submit report',
  },
  {
    name: 'request form',
    path: '/pet/pet-ravi',
    act: (p) => click(p, /Request match/),
    ready: /Note to Ravi/,
  },
  {
    name: 'add pet with errors',
    path: '/pet/new',
    act: (p) => click(p, 'Save pet profile'),
    ready: 'This field is required',
  },
  {
    name: 'stud terms list',
    path: '/pet/new',
    act: (p) => p.getByRole('combobox', { name: /Stud terms/ }).click(),
    ready: 'Pick of litter',
  },
  {
    name: 'calendar',
    path: '/pet/new',
    act: (p) => click(p, /calendar|open.*birth|birth/i),
    ready: /^(Mon|M)$/,
  },
  { name: 'edit pet', path: '/pet/pet-bella/edit', ready: 'Edit Bella' },
  {
    name: 'onboarding',
    path: '/',
    prepare: (backend) => {
      backend.tables.profiles[0].city = null;
      backend.tables.pets = [petRow()];
    },
    ready: 'Set up your profile',
  },
  { name: 'gone pet', path: '/pet/none', ready: 'This pet is no longer available' },
];

/** Initials and a count badge: the name says the same thing in words, so the rule misfires. */
const SAID_IN_WORDS = /aria-label="(Profile, |Filters \()/;

async function scan(page: Page) {
  // Let entrance animations finish: half-faded text has a different contrast.
  await page.waitForTimeout(500);
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    // React Native for web drops checked/expanded states and can't focus a scroll view. Phones do
    // both, and the component tests check the states (BUG-037).
    .disableRules(['aria-required-attr', 'scrollable-region-focusable'])
    .analyze();
  return violations.flatMap((violation) =>
    violation.nodes
      .filter(
        (node) => violation.id !== 'label-content-name-mismatch' || !SAID_IN_WORDS.test(node.html)
      )
      .map(
        (node) =>
          `${violation.id}: ${node.html.slice(0, 130)} | ${(node.any[0] ?? node.all[0] ?? node.none[0])?.message ?? ''}`
      )
  );
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme });

    test('login', async ({ page }) => {
      await page.goto('/');
      await expect(page.getByText('Welcome to Kinly')).toBeVisible();
      expect(await scan(page)).toEqual([]);
    });

    for (const screen of SCREENS) {
      test(screen.name, async ({ page, open, backend }) => {
        screen.prepare?.(backend);
        await open(screen.path);
        await screen.act?.(page);
        await expect(page.getByText(screen.ready).first()).toBeVisible();
        expect(await scan(page)).toEqual([]);
      });
    }
  });
}
