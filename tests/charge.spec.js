const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { expect, test } = require('@playwright/test');

const appUrl = pathToFileURL(path.resolve(__dirname, '../index.html')).href;

test.describe('French browser', () => {
  test.use({ locale: 'fr-CA', timezoneId: 'UTC' });

  test('opening index.html from disk lets the user adjust the charging time and keep a language choice', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-20T23:50:00Z'));
    await page.goto(appUrl);

    await expect(page).toHaveTitle('Temps de charge');
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', './manifest.fr.json');

    const duration = page.getByRole('region', { name: 'Temps de charge restant' });
    await expect(duration.getByText('1h 49', { exact: true })).toBeVisible();
    await expect(page.getByRole('slider', { name: 'Objectif de charge' })).toHaveValue('80');

    await page.getByRole('slider', { name: 'Pourcentage actuel' }).fill('75');

    await expect(duration.getByText('0h 18', { exact: true })).toBeVisible();

    await page.getByRole('slider', { name: 'Objectif de charge' }).fill('95');

    await expect(duration.getByText('Prête vers 01 h 03', { exact: true })).toBeVisible();

    const voltage = page.getByRole('combobox', { name: 'Tension' });
    await expect(voltage).toBeHidden();
    await page.getByText('Réglages avancés', { exact: true }).click();
    await voltage.selectOption('120');
    await page.getByRole('combobox', { name: 'Phases' }).selectOption('2');
    await page.getByRole('slider', { name: 'Courant de charge' }).fill('32');

    await expect(duration.getByText('1h 44', { exact: true })).toBeVisible();

    await page.getByRole('combobox', { name: 'Langue' }).selectOption('en');

    await expect(page).toHaveTitle('EV Charge Time');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', './manifest.json');
    await expect(page.getByRole('heading', { name: 'EV Charge Time' })).toBeVisible();
    await expect(page.getByRole('slider', { name: 'Current charge' })).toHaveValue('75');
    const englishDuration = page.getByRole('region', { name: 'Remaining charging time' });
    await expect(englishDuration.getByText('1h 44m', { exact: true })).toBeVisible();
    await expect(englishDuration.getByText('Ready around 1:34 AM', { exact: true })).toBeVisible();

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
