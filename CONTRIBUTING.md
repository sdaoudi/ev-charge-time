# Contributing

## Add or correct a vehicle

1. Submit additions and corrections upstream to [OpenEV Data](https://github.com/open-ev-data/open-ev-data-dataset) first so other users of the dataset can benefit. The calculator imports the latest published release.
2. If a vehicle is missing or a correction is urgent, add a local entry in [`vehicle-corrections.json`](vehicle-corrections.json). Put changes to existing entries under `overrides`, keyed by the upstream vehicle's `unique_code`. Put missing vehicles under `additions` with a stable `local:` ID. Include the market when specifications vary by region and cite a source for the usable battery capacity (kWh), onboard AC charger limit (kW), and number of phases. Document the source alongside the [existing correction sources](README.md#vehicle-data-and-licenses) and in the pull request.
3. Regenerate [`vehicle-catalog.js`](vehicle-catalog.js) from the upstream release and local corrections using Node.js 24 and npm. Review and include the generated catalog in your change.

   ```sh
   npm run generate:catalog
   ```

## Change the app name or description

The web app manifests, [`manifest.json`](manifest.json) in English and [`manifest.fr.json`](manifest.fr.json) in French, are generated from the translations in [`localization.js`](localization.js). After changing `appName` or `manifestDescription` in any language, regenerate both manifests and include them in your change.

```sh
npm run generate:manifests
```

## Run the tests

From the repository folder, install the development dependencies and run the unit tests and the browser tests. The browser tests open `index.html` directly from disk among their scenarios.

```sh
npm ci
npm test
npx playwright install chromium
npm run test:e2e
```

## Regenerate the screenshot

Install the development dependencies and Chromium as above, then regenerate the image with npm.

```sh
npm run screenshot
```

The script opens `index.html` directly from disk in mobile Chromium at 390 CSS pixels wide and 2× pixel density. It fixes the browser locale, time zone, and clock, then saves [`docs/screenshot.png`](docs/screenshot.png). Both README files use this image.
