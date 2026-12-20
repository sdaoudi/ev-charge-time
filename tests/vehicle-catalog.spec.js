const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { expect, test } = require('@playwright/test');

const appUrl = pathToFileURL(path.resolve(__dirname, '../index.html')).href;

test.use({ locale: 'fr-FR' });

test('chooses a vehicle from disk and adjusts its estimated phases', async ({ page }) => {
  await page.goto(appUrl);

  const make = page.getByLabel('Marque', { exact: true });
  const model = page.getByLabel('Modèle', { exact: true });
  const version = page.getByLabel('Version', { exact: true });
  await expect(make.getByRole('option').first()).toHaveText('Personnalisé');
  await expect(model).toBeDisabled();
  await expect(version).toBeDisabled();

  await make.selectOption({ label: 'BMW' });
  await model.selectOption({ label: 'i4' });
  await version.selectOption({ label: 'eDrive35 (2023)' });

  await page.getByText('Réglages avancés', { exact: true }).click();
  await expect(page.getByLabel('Capacité utile')).toHaveValue('66');
  await expect(page.getByLabel('Plafond du chargeur embarqué')).toHaveValue('11');
  const phases = page.getByLabel('Phases', { exact: true });
  await expect(phases).toHaveValue('3');
  await expect(phases).toHaveAccessibleDescription('estimé');

  await phases.selectOption('1');
  await expect(phases).toHaveAccessibleDescription('modifié');
  await expect(page.getByText('5h 59', { exact: true })).toBeVisible();

  await page.getByLabel('Langue').selectOption('en');
  await expect(page.getByLabel('Phases', { exact: true })).toHaveAccessibleDescription('modified');
  await expect(page.getByLabel('Version', { exact: true })).toHaveValue('bmw:i4:2023:i4_edrive35');

  await page.getByLabel('Make', { exact: true }).selectOption({ label: 'Custom' });
  await expect(page.getByLabel('Model', { exact: true })).toBeDisabled();
  await expect(page.getByLabel('Version', { exact: true })).toBeDisabled();
  await expect(page.getByLabel('Phases', { exact: true })).toHaveAccessibleDescription('');
});
