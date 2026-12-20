const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { expect, test } = require('@playwright/test');

const appUrl = pathToFileURL(path.resolve(__dirname, '../index.html')).href;

test.describe('French browser', () => {
  test.use({ locale: 'fr-CA' });

  test('opening index.html from disk lets the user adjust the charging time and keep a language choice', async ({ page }) => {
    await page.goto(appUrl);

    await expect(page).toHaveTitle('Temps de charge');
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', './manifest.fr.json');

    const duration = page.getByRole('region', { name: 'Temps de charge restant' });
    await expect(duration.getByText('2h 53', { exact: true })).toBeVisible();

    await page.getByRole('slider', { name: 'Pourcentage actuel' }).fill('75');

    await expect(duration.getByText('1h 26', { exact: true })).toBeVisible();

    await page.getByRole('combobox', { name: 'Langue' }).selectOption('en');

    await expect(page).toHaveTitle('EV Charge Time');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', './manifest.json');
    await expect(page.getByRole('heading', { name: 'EV Charge Time' })).toBeVisible();
    await expect(page.getByRole('slider', { name: 'Current charge' })).toHaveValue('75');
    const englishDuration = page.getByRole('region', { name: 'Remaining charging time' });
    await expect(englishDuration.getByText('1h 26m', { exact: true })).toBeVisible();

    await page.reload();

    await expect(page.getByRole('combobox', { name: 'Language' })).toHaveValue('en');
    await expect(page.getByRole('heading', { name: 'EV Charge Time' })).toBeVisible();
  });
});

test.describe('browser with an unsupported language', () => {
  test.use({ locale: 'de-DE' });

  test('opening index.html from disk defaults to English', async ({ page }) => {
    await page.goto(appUrl);

    await expect(page.getByRole('heading', { name: 'EV Charge Time' })).toBeVisible();
  });
});
