# EV Charge Time

EV Charge Time estimates how long it takes to charge an electric vehicle to your chosen level at home.

Open `index.html` in your browser to use the calculator from disk. To serve it with Docker, run `docker build -t ev-charge-time .` and `docker run --rm -p 8080:8080 ev-charge-time`, then open `http://localhost:8080`.

EV Charge Time is not affiliated with Tesla, Inc. or any manufacturer.

## Vehicle data

The catalog is based on [OpenEV Data](https://github.com/open-ev-data/open-ev-data-dataset) with [local corrections](vehicle-corrections.json). The data and the test excerpt are distributed under [CDLA-Permissive-2.0](LICENSE-OPENEVDATA.txt). The application code is under the [MIT License](LICENSE).

The Tesla phase corrections are specific to the market shown in the selector. The Model 3, S, X, and Y entries with local phase corrections use the European onboard charger configuration. The Cybertruck entries use the US single-phase configuration. The European Model Y Standard RWD uses an estimated 60 kWh of usable battery capacity.

[Tesla France onboard chargers](https://www.tesla.com/fr_fr/support/charging/onboard-charger) · [Tesla US charging speeds](https://www.tesla.com/support/charging/wall-connector/) · [EV Database Model Y RWD specifications](https://ev-database.org/car/3362/Tesla-Model-Y-RWD)
