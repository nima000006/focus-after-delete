import { expect, test, type Page } from '@playwright/test';

async function openDelete(page: Page, name: string) {
  const trigger = page.getByRole('button', { name: `Delete ${name}`, exact: true });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: `Delete ${name}?` });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
  return { dialog, trigger };
}

async function confirmDelete(page: Page, name: string) {
  const { dialog } = await openDelete(page, name);
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Delete project' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('rowheader', { name, exact: true })).toHaveCount(0);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('Cancel and Escape each restore the same row’s delete trigger', async ({ page }) => {
  const { trigger, dialog } = await openDelete(page, 'Beacon');
  await page.keyboard.press('Enter');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await openDelete(page, 'Beacon');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(page.getByRole('rowheader', { name: 'Beacon' })).toBeVisible();
});

test('confirming a middle row focuses the next row’s safe action', async ({ page }) => {
  await confirmDelete(page, 'Beacon');
  const next = page.getByRole('button', { name: 'Details for Comet' });
  await expect(next).toBeFocused();
  await expect(page.getByRole('status')).toHaveText('Deleted Beacon.');
  await page.keyboard.press('Enter');
  await expect(page.locator('.details')).toHaveText('Comet · Design Systems');
});

test('last row falls back to the previous row', async ({ page }) => {
  await confirmDelete(page, 'Comet');
  await expect(page.getByRole('button', { name: 'Details for Beacon' })).toBeFocused();
});

test('deleting the only remaining row focuses the empty-state heading', async ({ page }) => {
  await confirmDelete(page, 'Apollo');
  await confirmDelete(page, 'Beacon');
  await confirmDelete(page, 'Comet');
  await expect(page.getByRole('heading', { name: 'No projects left' })).toBeFocused();
});

test('reversing rows uses visible order while focusing the stable row identity', async ({ page }) => {
  await page.getByRole('button', { name: 'Reverse row order' }).click();
  await confirmDelete(page, 'Beacon');
  await expect(page.getByRole('button', { name: 'Details for Apollo' })).toBeFocused();
});

test('demo without focus recovery loses the next-row focus', async ({ page }) => {
  await page.getByRole('checkbox', { name: 'Compare without focus recovery' }).check();
  await confirmDelete(page, 'Beacon');
  await expect(page.getByRole('button', { name: 'Details for Comet' })).not.toBeFocused();
  await expect(page.locator('body')).toBeFocused();
});

test('narrow viewport keeps the table within the page', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await expect(page.getByRole('table')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await confirmDelete(page, 'Apollo');
  await expect(page.getByRole('button', { name: 'Details for Beacon' })).toBeFocused();
});
