const assert = require('node:assert/strict');
const { test } = require('node:test');
const { buildCatalog } = require('../scripts/build-catalog.js');
const fixture = require('./fixtures/open-ev-data-v1.24.0.json');

function fixtureVehicle(uniqueCode) {
  const vehicle = fixture.vehicles.find(source => source.unique_code === uniqueCode);
  assert.ok(vehicle, `The fixture has no vehicle ${uniqueCode}`);
  return vehicle;
}

test('imports usable capacity, onboard charging and distinct versions of the same trim', () => {
  const versions = buildCatalog(fixture).filter(vehicle => vehicle.make === 'Audi');

  assert.deepEqual(versions, [
    {
      id: 'audi:a6_e_tron:2024:a6_e_tron',
      make: 'Audi',
      model: 'A6 e-tron',
      year: 2024,
      version: 'Base · Sportback',
      capacityKwh: 94.9,
      onboardChargerKw: 11,
      phases: 3,
      phasesEstimated: false,
    },
    {
      id: 'audi:a6_e_tron:2024:a6_e_tron_avant',
      make: 'Audi',
      model: 'A6 e-tron',
      year: 2024,
      version: 'Base · Avant',
      capacityKwh: 94.9,
      onboardChargerKw: 11,
      phases: 3,
      phasesEstimated: false,
    },
  ]);
});

test('estimates missing phases on either side of the strictly greater than 7.4 kW threshold', () => {
  const bmw = fixtureVehicle('bmw:i4:2023:i4_edrive35');
  const byd = fixtureVehicle('byd:han:2023:han');
  const atThreshold = {
    ...byd,
    unique_code: 'test:threshold',
    charging: { ac: { max_power_kw: 7.4 } },
  };

  const vehicles = buildCatalog({ vehicles: [bmw, byd, atThreshold] });
  assert.deepEqual(vehicles.map(({ phases, phasesEstimated }) => [phases, phasesEstimated]), [
    [3, true], [1, true], [1, true],
  ]);
});

test('estimates phases when the upstream count is neither single-phase nor three-phase', () => {
  const byd = fixtureVehicle('byd:han:2023:han');
  const twoPhases = {
    ...byd,
    unique_code: 'test:two-phases',
    charging: { ac: { max_power_kw: 11, phases: 2 } },
  };

  const [vehicle] = buildCatalog({ vehicles: [twoPhases] });
  assert.deepEqual([vehicle.phases, vehicle.phasesEstimated], [3, true]);
});

test('omits vehicles that lack positive usable capacity or AC power', () => {
  const byd = fixtureVehicle('byd:han:2023:han');
  const grossOnly = {
    ...byd,
    unique_code: 'test:gross-only',
    battery: { pack_capacity_kwh_gross: 85.4 },
  };
  const withoutAC = { ...byd, unique_code: 'test:without-ac', charging: {} };
  const zeroAC = {
    ...byd,
    unique_code: 'test:zero-ac',
    charging: { ac: { max_power_kw: 0 } },
  };

  const vehicles = buildCatalog({ vehicles: [grossOnly, withoutAC, zeroAC, byd] });
  assert.deepEqual(vehicles.map(({ id }) => id), ['byd:han:2023:han']);
});

test('applies the documented Tesla phase correction and adds the European Model Y Standard', () => {
  const corrections = require('../vehicle-corrections.json');
  const vehicles = buildCatalog(fixture, corrections);

  const cybertruck = vehicles.find(vehicle => vehicle.id === 'tesla:cybertruck:2024:cybertruck');
  assert.equal(cybertruck.phases, 1);
  assert.equal(cybertruck.phasesEstimated, false);
  assert.match(cybertruck.version, /\(US\)$/);

  const standard = vehicles.find(vehicle => vehicle.version === 'Standard RWD (Europe)');
  assert.deepEqual(standard, {
    id: 'local:tesla:model_y:2025:standard_rwd_europe',
    make: 'Tesla',
    model: 'Model Y',
    year: 2025,
    version: 'Standard RWD (Europe)',
    capacityKwh: 64,
    onboardChargerKw: 11,
    phases: 3,
    phasesEstimated: false,
  });
});

test('keeps upstream IDs distinct when rows have the same displayed trim and variants', () => {
  const matchingBMWs = buildCatalog(fixture).filter(vehicle =>
    vehicle.make === 'BMW' && vehicle.version.startsWith('eDrive40')
  );

  assert.deepEqual(matchingBMWs.map(({ id }) => id), [
    'bmw:i4:2023:i4',
    'bmw:i4:2023:i4_edrive40',
  ]);
  assert.equal(new Set(matchingBMWs.map(({ version }) => version)).size, 2);
});
