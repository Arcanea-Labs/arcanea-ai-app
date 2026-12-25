import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('a saved branch cannot hide another draft’s storage warning', async ({ page }) => {
  const draft = 'The ferry ticket still had the old time on it.';
  await page.addInitScript((unsavedText) => {
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'arcanea.bridge.1.draft.0.0' && value === unsavedText) {
        throw new DOMException('Simulated full storage', 'QuotaExceededError');
      }
      return setItem.call(this, key, value);
    };
  }, draft);

  const route = '/gallery/galleries-of-hope/what-the-bridge-held#write-01';
  await page.goto(route);
  const field = page.locator('#response');
  const status = page.locator('#draft-status');
  await field.fill(draft);
  await expect(status).toContainText('Export before closing');

  await page.getByRole('button', { name: 'Branch 2', exact: true }).click();
  await field.fill('The next ferry came early.');
  await expect(status).toHaveText('Saved on this device.');
  await page.getByRole('button', { name: 'Branch 1', exact: true }).click();
  await expect(field).toHaveValue(draft);
  await expect(status).toContainText('Export before closing');

  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export story kit' }).click();
  const file = await pending;
  expect(await readFile(await file.path(), 'utf8')).toContain('## My draft\n\n' + draft);

  const retry = draft + ' I kept it.';
  await field.fill(retry);
  await expect(status).toHaveText('Saved on this device.');
  await page.reload();
  await expect(field).toHaveValue(retry);
});
