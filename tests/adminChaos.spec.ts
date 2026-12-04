// TEMPORARY (chaos testing drill): remove with the Chaos tab.
import { test, expect } from 'playwright-test-coverage';
import type { Page } from '@playwright/test';
import { admin } from './testAccounts';

// The chaos endpoint is faked here, so the real service never turns chaos on:
// other tests running at the same time place orders that chaos would fail.
async function fakeChaosEndpoint(page: Page, status = 200) {
  await page.route(/\/api\/order\/chaos\/(true|false)$/, async (route) => {
    const enabled = route.request().url().endsWith('/true');
    await route.fulfill(status === 200 ? { json: { chaos: enabled } } : { status, json: { message: 'unable to change chaos' } });
  });
}

async function openChaosTab(page: Page) {
  await page.goto('/');
  await page.getByRole('link', { name: 'Login' }).click();
  await page.getByRole('textbox', { name: 'Email address' }).fill(admin.email);
  await page.getByRole('textbox', { name: 'Password' }).fill(admin.password);
  await page.getByRole('button', { name: 'Login' }).click();
  await page.getByRole('link', { name: 'Admin' }).click();
  await page.getByRole('tab', { name: 'Chaos' }).click();
}

test('an admin turns chaos on and off', async ({ page }) => {
  await fakeChaosEndpoint(page);
  await openChaosTab(page);
  const state = page.getByTestId('chaosState');
  await expect(state).toContainText('unknown');

  await page.getByRole('button', { name: 'Turn chaos on' }).click();
  await expect(state).toHaveText('Chaos is on');
  await expect(page.getByRole('button', { name: 'Turn chaos on' })).toBeDisabled();

  await page.getByRole('button', { name: 'Turn chaos off' }).click();
  await expect(state).toHaveText('Chaos is off');
});

test('a refused change shows the error', async ({ page }) => {
  await fakeChaosEndpoint(page, 403);
  await openChaosTab(page);

  await page.getByRole('button', { name: 'Turn chaos on' }).click();
  await expect(page.getByText('unable to change chaos')).toBeVisible();
  await expect(page.getByTestId('chaosState')).toContainText('unknown');
});
