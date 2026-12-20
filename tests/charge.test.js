const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../charge.js'), 'utf8');
const sandbox = {};
vm.runInNewContext(source, sandbox, { filename: 'charge.js' });
const { EVChargeTime } = sandbox;

const chargingSession = {
  capacityKwh: 50,
  currentPercent: 40,
  targetPercent: 80,
  voltage: 230,
  phases: 3,
  amp: 32,
  onboardChargerKw: 10,
  efficiency: 1,
  now: new Date('2026-12-20T14:00:00Z'),
};

test('default charging settings follow the browser locale', () => {
  const defaults = {
    vehicleId: '',
    currentPercent: 50,
    targetPercent: 80,
    capacityKwh: 60,
    onboardChargerKw: 11,
    voltage: 230,
    phases: 3,
    amp: 16,
    efficiency: 0.9,
  };

  for (const locale of ['fr-FR', 'fr-CA', 'en-GB', 'de-DE', undefined]) {
    assert.deepEqual({ ...EVChargeTime.defaultSettings(locale) }, defaults);
  }
  for (const locale of ['en-US', 'en-CA', 'en-ca']) {
    assert.deepEqual({ ...EVChargeTime.defaultSettings(locale) }, {
      ...defaults, voltage: 240, phases: 1, amp: 32,
    });
  }
});

test('the onboard charger limits power and charging stops at the target', () => {
  const { puissanceKw, heures } = EVChargeTime.estimate(chargingSession);

  assert.equal(puissanceKw, 10);
  assert.equal(heures, 2);
});

test('a single phase can supply less power than the onboard charger accepts', () => {
  const { puissanceKw, heures } = EVChargeTime.estimate({
    ...chargingSession,
    capacityKwh: 9.6,
    voltage: 120,
    phases: 1,
    amp: 20,
    onboardChargerKw: 11,
  });

  assert.equal(puissanceKw, 2.4);
  assert.equal(heures.toFixed(2), '1.60');
});

test('charging losses increase duration without reducing the reported power', () => {
  const { puissanceKw, heures } = EVChargeTime.estimate({
    ...chargingSession,
    efficiency: 0.8,
  });

  assert.equal(puissanceKw, 10);
  assert.equal(heures, 2.5);
});

test('a target at or below the current charge gives zero duration', () => {
  const atTarget = EVChargeTime.estimate({ ...chargingSession, targetPercent: 40 });
  const aboveTarget = EVChargeTime.estimate({ ...chargingSession, targetPercent: 20 });

  assert.equal(atTarget.heures, 0);
  assert.equal(aboveTarget.heures, 0);
});

test('all phase counts use the 6–32 A limits', () => {
  assert.deepEqual({ ...EVChargeTime.ampLimits }, { min: 6, max: 32 });

  for (const [phases, lowestPowerKw, highestPowerKw] of [[1, 1.44, 7.68], [3, 4.32, 23.04]]) {
    const session = {
      ...chargingSession,
      voltage: 240,
      phases,
      onboardChargerKw: 25,
    };

    const belowMinimum = EVChargeTime.estimate({ ...session, amp: 4 });
    const aboveMaximum = EVChargeTime.estimate({ ...session, amp: 40 });

    assert.equal(belowMinimum.puissanceKw, lowestPowerKw);
    assert.equal(aboveMaximum.puissanceKw, highestPowerKw);
  }
});

test('current and target charge stay between 0 and 100%', () => {
  const belowMinimum = EVChargeTime.estimate({ ...chargingSession, currentPercent: -10, targetPercent: 20 });
  const aboveMaximum = EVChargeTime.estimate({ ...chargingSession, currentPercent: 80, targetPercent: 110 });

  assert.equal(belowMinimum.heures, 1);
  assert.equal(aboveMaximum.heures, 1);
});

test('the finish time rolls over into the next day', () => {
  const { heureDeFin } = EVChargeTime.estimate({
    ...chargingSession,
    now: new Date('2026-12-20T23:40:00Z'),
  });

  assert.equal(heureDeFin.toISOString(), '2026-12-21T01:40:00.000Z');
});
