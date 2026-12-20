const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../charge.js'), 'utf8');
const sandbox = {};
vm.runInNewContext(source, sandbox, { filename: 'charge.js' });
const { EVChargeTime } = sandbox;

test('charging a half-full 11.1 kWh battery at 16 A on three phases takes 30 minutes', () => {
  const hours = EVChargeTime.calculateHours({
    currentPercent: 50,
    capacityKwh: 11.1,
    amp: 16,
    phaseMode: 'three',
  });

  assert.equal(hours, 0.5);
});

test('single-phase charging at 32 A fills the last 14.72 kWh in two hours', () => {
  const hours = EVChargeTime.calculateHours({
    currentPercent: 50,
    capacityKwh: 29.44,
    amp: 32,
    phaseMode: 'single',
  });

  assert.equal(hours, 2);
});

test('the three-phase charging rate is limited to 16 A', () => {
  assert.equal(EVChargeTime.clampAmp(32, 'three'), 16);
});

test('a full battery has no charging time left', () => {
  const hours = EVChargeTime.calculateHours({
    currentPercent: 100,
    capacityKwh: 64,
    amp: 16,
    phaseMode: 'three',
  });

  assert.equal(hours, 0);
});
