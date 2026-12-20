const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { expect, test } = require('@playwright/test');

const appUrl = pathToFileURL(path.resolve(__dirname, '../index.html')).href;

test.describe('French browser', () => {
  test.use({ locale: 'fr-CA', timezoneId: 'UTC' });

  test('opening index.html from disk lets the user adjust the charging time and keep their settings', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-20T23:50:00Z'));
    await page.goto(appUrl);

    await expect(page).toHaveTitle('Temps de charge');
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', './manifest.fr.json');

    const duration = page.getByRole('region', { name: 'Temps de charge restant' });
    await expect(duration.getByText('1h 49', { exact: true })).toBeVisible();
    await expect(page.getByRole('slider', { name: 'Objectif de charge' })).toHaveValue('80');
    const current = page.getByRole('slider', { name: 'Courant de charge' });
    await expect(current).toHaveAttribute('min', '6');
    await expect(current).toHaveAttribute('max', '32');

    await page.getByRole('slider', { name: 'Pourcentage actuel' }).fill('75');

    await expect(duration.getByText('0h 18', { exact: true })).toBeVisible();

    await page.getByRole('slider', { name: 'Objectif de charge' }).fill('95');

    await expect(duration.getByText('Prête vers 01 h 03', { exact: true })).toBeVisible();

    const voltage = page.getByRole('combobox', { name: 'Tension' });
    await expect(voltage).toBeHidden();
    await page.getByText('Réglages avancés', { exact: true }).click();
    await voltage.selectOption('120');
    const phases = page.getByRole('combobox', { name: 'Phases' });
    await expect(phases.getByRole('option')).toHaveText(['Monophasé', 'Triphasé']);
    await phases.selectOption('1');
    await page.getByRole('slider', { name: 'Courant de charge' }).fill('32');

    await expect(duration.getByText('3h 28', { exact: true })).toBeVisible();

    await page.getByRole('combobox', { name: 'Langue' }).selectOption('en');

    await expect(page).toHaveTitle('EV Charge Time');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', './manifest.json');
    await expect(page.getByRole('heading', { name: 'EV Charge Time' })).toBeVisible();
    await expect(page.getByRole('slider', { name: 'Current charge' })).toHaveValue('75');
    const englishDuration = page.getByRole('region', { name: 'Remaining charging time' });
    await expect(englishDuration.getByText('3h 28m', { exact: true })).toBeVisible();
    await expect(englishDuration.getByText('Ready around 3:18 AM', { exact: true })).toBeVisible();

    await page.getByLabel('Usable battery capacity').fill('64.5');
    await page.getByLabel('Onboard charger limit').fill('7.4');
    await page.getByLabel('Charging efficiency').fill('85');

    await page.reload();

    await expect(page.getByRole('combobox', { name: 'Language' })).toHaveValue('en');
    await expect(page.getByLabel('Make', { exact: true })).toHaveValue('');
    await expect(page.getByRole('slider', { name: 'Current charge' })).toHaveValue('50');
    await expect(page.getByRole('slider', { name: 'Target charge' })).toHaveValue('95');
    await expect(page.getByRole('slider', { name: 'Charging current' })).toHaveValue('32');
    await page.getByText('Advanced settings', { exact: true }).click();
    await expect(page.getByLabel('Usable battery capacity')).toHaveValue('64.5');
    await expect(page.getByLabel('Onboard charger limit')).toHaveValue('7.4');
    await expect(page.getByLabel('Voltage')).toHaveValue('120');
    await expect(page.getByLabel('Phases', { exact: true })).toHaveValue('1');
    await expect(page.getByLabel('Charging efficiency')).toHaveValue('85');
  });
});

test.describe('browser with an unsupported language', () => {
  test.use({ locale: 'de-DE' });

  test('opening index.html from disk defaults to English', async ({ page }) => {
    await page.goto(appUrl);

    await expect(page.getByRole('heading', { name: 'EV Charge Time' })).toBeVisible();
  });
});

test.describe('North American browser', () => {
  test.use({ locale: 'en-CA' });

  test('recovers defaults from unreadable settings and a vehicle removed from the catalog', async ({ page }) => {
    await page.goto(appUrl);
    await page.getByLabel('Language', { exact: true }).selectOption('fr');
    await page.evaluate(() => localStorage.setItem('ev-charge-time.settings', '{'));
    await page.reload();

    await expect(page.getByRole('heading', { name: 'Temps de charge' })).toBeVisible();
    await page.getByText('Réglages avancés', { exact: true }).click();
    await expect(page.getByLabel('Tension', { exact: true })).toHaveValue('240');
    await expect(page.getByLabel('Phases', { exact: true })).toHaveValue('1');
    await expect(page.getByRole('slider', { name: 'Courant de charge' })).toHaveValue('32');

    await page.evaluate(() => localStorage.setItem('ev-charge-time.settings', JSON.stringify({
      vehicleId: 'removed-vehicle',
      capacityKwh: 75,
      onboardChargerKw: 22,
      phases: 3,
      voltage: '120',
      amp: 40,
      efficiency: 0.905,
      targetPercent: 87,
      currentPercent: 15,
    })));
    await page.reload();

    await expect(page.getByLabel('Marque', { exact: true })).toHaveValue('');
    await expect(page.getByRole('slider', { name: 'Pourcentage actuel' })).toHaveValue('50');
    await expect(page.getByRole('slider', { name: 'Objectif de charge' })).toHaveValue('87');
    await expect(page.getByRole('slider', { name: 'Courant de charge' })).toHaveValue('32');
    await page.getByText('Réglages avancés', { exact: true }).click();
    await expect(page.getByLabel('Capacité utile')).toHaveValue('60');
    await expect(page.getByLabel('Plafond du chargeur embarqué')).toHaveValue('11');
    await expect(page.getByLabel('Tension', { exact: true })).toHaveValue('240');
    await expect(page.getByLabel('Phases', { exact: true })).toHaveValue('1');
    await expect(page.getByLabel('Rendement de charge')).toHaveValue('90');

    await page.evaluate(() => localStorage.setItem('ev-charge-time.settings', JSON.stringify({
      vehicleId: '',
      capacityKwh: 70,
      phases: 2,
    })));
    await page.reload();

    await page.getByText('Réglages avancés', { exact: true }).click();
    await expect(page.getByLabel('Capacité utile')).toHaveValue('70');
    await expect(page.getByLabel('Phases', { exact: true })).toHaveValue('1');
  });
});

test('calculates charging time when the browser blocks storage', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Storage blocked', 'SecurityError');
      },
    });
  });
  await page.goto(appUrl);

  await page.getByRole('combobox', { name: 'Language' }).selectOption('fr');
  await page.getByRole('slider', { name: 'Objectif de charge' }).fill('50');
  const duration = page.getByRole('region', { name: 'Temps de charge restant' });
  await expect(duration.getByText('0h 00', { exact: true })).toBeVisible();
});
