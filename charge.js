(() => {
  // Charging current range per phase in amps, also applied to the slider by app.js.
  const ampLimits = Object.freeze({ min: 6, max: 32 });

  function defaultSettings(locale) {
    const northAmerican = /^en-(us|ca)(-|$)/i.test(locale);
    return {
      vehicleId: '',
      currentPercent: 50,
      targetPercent: 80,
      capacityKwh: 60,
      onboardChargerKw: 11,
      voltage: northAmerican ? 240 : 230,
      phases: northAmerican ? 1 : 3,
      amp: northAmerican ? 32 : 16,
      efficiency: 0.9,
    };
  }

  function clampPercent(value) {
    const number = Number(value);

    if (Number.isNaN(number)) {
      return 0;
    }

    return Math.min(100, Math.max(0, number));
  }

  /**
   * Estimate an AC charge at constant power.
   *
   * @param {object} settings
   * @param {number} settings.capacityKwh Positive usable battery capacity in kWh.
   * @param {number} settings.currentPercent Current charge in percent, clamped to 0–100.
   * @param {number} settings.targetPercent Desired charge in percent, clamped to 0–100.
   * @param {number} settings.voltage Positive voltage per phase in volts.
   * @param {number} settings.phases Number of phases in use (1 or 3).
   * @param {number} settings.amp Current per phase in amps, clamped to `ampLimits`.
   * @param {number} settings.onboardChargerKw Positive AC power limit in kW.
   * @param {number} settings.efficiency Fraction of power reaching the battery (greater than 0, up to 1).
   * @param {Date} settings.now Charging start time.
   * @returns {{ puissanceKw: number, heures: number, heureDeFin: Date }}
   *   Input power before losses, elapsed hours, and the estimated finish date and time.
   */
  function estimate({
    capacityKwh, currentPercent, targetPercent, voltage, phases,
    amp, onboardChargerKw, efficiency, now,
  }) {
    const currentAmp = Math.max(ampLimits.min, Math.min(ampLimits.max, amp));
    const puissanceKw = Math.min((phases * voltage * currentAmp) / 1000, onboardChargerKw);
    const percentToAdd = Math.max(0, clampPercent(targetPercent) - clampPercent(currentPercent));
    const energyKwh = capacityKwh * (percentToAdd / 100);
    const heures = energyKwh / (puissanceKw * efficiency);

    const heureDeFin = new Date(now.getTime() + heures * 3_600_000);

    return { puissanceKw, heures, heureDeFin };
  }

  globalThis.EVChargeTime = Object.freeze({ ampLimits, defaultSettings, estimate });
})();
