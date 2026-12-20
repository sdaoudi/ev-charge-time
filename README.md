# EV Charge Time

[Lire en français](README.fr.md)

EV Charge Time estimates how long your electric vehicle will take to reach your target charge at home and when it will be ready if you start charging now. Choose a make, model, and version to fill in the vehicle's charging specs, or choose **Custom** to enter your own in **Advanced settings**.

<img src="docs/screenshot.png" width="390" alt="EV Charge Time on mobile, estimating 2 hours and 48 minutes to charge a BMW i4 from 38% to 80%">

## Use the calculator

1. **Try the [GitHub Pages demo](https://sdaoudi.github.io/ev-charge-time/).** Open the site while connected to load the app. A compatible browser can install it as a web app or add it to your home screen. Once the browser has cached the app, you can reopen it offline.
2. **Open it from a ZIP on Windows, macOS, or Linux.** On the [GitHub repository](https://github.com/sdaoudi/ev-charge-time), choose **Code → Download ZIP**. Extract the archive, open the extracted folder, and double-click `index.html`. The calculator runs directly from disk and needs no internet connection. Browser installation and the web app's offline cache require the hosted version.
3. **Host it yourself.** Run the published image from GitHub Container Registry, then open `http://localhost:8080`.

   ```sh
   docker run --rm -p 8080:8080 ghcr.io/sdaoudi/ev-charge-time:latest
   ```

   You can also serve the files directly with any static web server. Use HTTPS on a public host to enable offline caching.

## How the estimate works

- **AC input power (kW)** is phases × volts per phase × amps per phase ÷ 1,000, capped at the vehicle's onboard charger limit.
- **Energy to add (kWh)** is the usable battery capacity multiplied by the difference between the target and current charge, divided by 100. If the battery is already at or above the target, the remaining time is zero.
- **Time (hours)** is energy to add ÷ (input power × charging efficiency), with efficiency set to 90% by default. The estimated finish time is the current time plus that duration.

The estimate assumes constant AC power and efficiency. Actual charging can vary with battery temperature, power sharing, and reduced charging power near full. The calculator covers home AC charging. Verify catalog values against your vehicle, particularly if the app marks them as estimated.

## Vehicle data and licenses

The catalog is based on [OpenEV Data](https://github.com/open-ev-data/open-ev-data-dataset) with [local corrections](vehicle-corrections.json). The data and the test excerpt are distributed under [CDLA-Permissive-2.0](LICENSE-OPENEVDATA.txt). The application code is under the [MIT License](LICENSE).

The Tesla phase corrections are specific to the market shown in the selector. The Model 3, S, X, and Y entries with local phase corrections use the European onboard charger configuration. The Cybertruck entries use the US single-phase configuration. The European Model Y Standard RWD uses an estimated 60 kWh of usable battery capacity.

[Tesla France onboard chargers](https://www.tesla.com/fr_fr/support/charging/onboard-charger) · [Tesla US charging speeds](https://www.tesla.com/support/charging/wall-connector/) · [EV Database Model Y RWD specifications](https://ev-database.org/car/3362/Tesla-Model-Y-RWD)

EV Charge Time is an independent project with no affiliation with Tesla, Inc. or any vehicle manufacturer.

See the [contribution guide](CONTRIBUTING.md) to add or correct a vehicle or regenerate the screenshot.
