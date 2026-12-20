const { mkdir } = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('@playwright/test');

async function captureScreenshot() {
  const appUrl = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
  const docsDirectory = path.resolve(__dirname, '../docs');
  await mkdir(docsDirectory, { recursive: true });

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      locale: 'en-GB',
      timezoneId: 'UTC',
    });

    await page.clock.setFixedTime(new Date('2026-01-15T17:00:00Z'));
    await page.goto(appUrl);
    await page.getByLabel('Make', { exact: true }).selectOption({ label: 'BMW' });
    await page.getByLabel('Model', { exact: true }).selectOption({ label: 'i4' });
    await page.getByLabel('Version', { exact: true }).selectOption({ label: 'eDrive35 (2023)' });
    const currentCharge = page.getByRole('slider', { name: 'Current charge' });
    await currentCharge.fill('38');
    await currentCharge.blur();

    await page.screenshot({
      path: path.join(docsDirectory, 'screenshot.png'),
      fullPage: true,
      scale: 'device',
      animations: 'disabled',
    });
  } finally {
    await browser.close();
  }
}

captureScreenshot().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
