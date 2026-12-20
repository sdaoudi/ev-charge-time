const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { expect, test } = require('@playwright/test');

const appUrl = pathToFileURL(path.resolve(__dirname, '../index.html')).href;

test('opening index.html from disk lets the user adjust the charging time', async ({ page }) => {
  await page.goto(appUrl);

  const duration = page.getByRole('region', { name: 'Temps de charge restant' });
  await expect(duration.getByText('2h 53', { exact: true })).toBeVisible();

  await page.getByRole('slider', { name: 'Pourcentage actuel' }).fill('75');

  await expect(duration.getByText('1h 26', { exact: true })).toBeVisible();
});
