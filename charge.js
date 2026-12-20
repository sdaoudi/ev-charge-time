(() => {
  const POWER_BY_AMP = Object.freeze({
    6: 4.2,
    7: 4.9,
    8: 5.6,
    9: 6.3,
    10: 7.0,
    11: 7.7,
    12: 8.4,
    13: 9.1,
    14: 9.8,
    15: 10.5,
    16: 11.1,
  });

  const AMP_RANGE = Object.freeze({
    three: Object.freeze({ min: 6, max: 16 }),
    single: Object.freeze({ min: 6, max: 32 }),
  });

  function clampPercent(value) {
    const number = Number(value);

    if (Number.isNaN(number)) {
      return 0;
    }

    return Math.min(100, Math.max(0, number));
  }

  function normalizeCapacity(value) {
    const number = Number(value);

    if (!Number.isFinite(number) || number <= 0) {
      return 64;
    }

    return number;
  }

  function getAmpRange(phaseMode) {
    return AMP_RANGE[phaseMode] || AMP_RANGE.three;
  }

  function clampAmp(value, phaseMode) {
    const range = getAmpRange(phaseMode);
    const number = Number(value);

    if (!Number.isFinite(number)) {
      return range.min;
    }

    return Math.min(range.max, Math.max(range.min, number));
  }

  function getPowerKw(amp, phaseMode) {
    const selectedAmp = Number(amp);

    if (phaseMode === 'single') {
      return (230 * (Number.isFinite(selectedAmp) ? selectedAmp : 16)) / 1000;
    }

    return POWER_BY_AMP[selectedAmp] || POWER_BY_AMP[16];
  }

  function calculateHours({ currentPercent, capacityKwh, amp, phaseMode }) {
    const percent = clampPercent(currentPercent);
    const capacity = normalizeCapacity(capacityKwh);
    const powerKw = getPowerKw(amp, phaseMode);
    const remainingKwh = capacity * ((100 - percent) / 100);

    if (remainingKwh <= 0) {
      return 0;
    }

    return remainingKwh / powerKw;
  }

  globalThis.EVChargeTime = Object.freeze({
    calculateHours,
    clampAmp,
    clampPercent,
    getAmpRange,
    getPowerKw,
    normalizeCapacity,
  });
})();
