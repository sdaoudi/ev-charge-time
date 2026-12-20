function importVehicle(vehicle) {
  return {
    id: vehicle.unique_code,
    make: vehicle.make.name,
    model: vehicle.model.name,
    year: vehicle.year,
    version: [...new Set([vehicle.trim?.name, vehicle.variant?.name].filter(Boolean))].join(' · '),
    capacityKwh: vehicle.battery?.pack_capacity_kwh_net,
    onboardChargerKw: vehicle.charging?.ac?.max_power_kw,
    phases: vehicle.charging?.ac?.phases,
  };
}

function resolveVehicle({ market, ...vehicle }) {
  const hasPhases = [1, 2, 3].includes(vehicle.phases);
  const estimatedPhases = vehicle.onboardChargerKw > 7.4 ? 3 : 1;
  return {
    ...vehicle,
    version: market ? `${vehicle.version} (${market})` : vehicle.version,
    phases: hasPhases ? vehicle.phases : estimatedPhases,
    phasesEstimated: !hasPhases,
  };
}

function isPositiveNumber(value) {
  return Number.isFinite(value) && value > 0;
}

function distinguishVersions(vehicles) {
  const versions = Map.groupBy(vehicles, ({ make, model, year, version }) =>
    JSON.stringify([make, model, year, version])
  );

  for (const matching of versions.values()) {
    if (matching.length < 2) continue;
    for (const vehicle of matching) {
      // A few upstream records share a trim and display name but have distinct IDs.
      const sourceName = vehicle.id.split(':').at(-1);
      vehicle.version = `${vehicle.version} · ${sourceName}`;
    }
  }

  return vehicles;
}

function buildCatalog(openEVData, { overrides = {}, additions = [] } = {}) {
  const vehicles = openEVData.vehicles.map(source => ({
    ...importVehicle(source),
    ...overrides[source.unique_code],
  }));

  const catalog = [...vehicles, ...additions]
    .filter(vehicle => isPositiveNumber(vehicle.capacityKwh) && isPositiveNumber(vehicle.onboardChargerKw))
    .map(resolveVehicle);
  return distinguishVersions(catalog);
}

module.exports = { buildCatalog };
