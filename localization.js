(() => {
  const translations = {
    en: {
      appName: 'EV Charge Time',
      manifest: './manifest.json',
      manifestDescription: 'Estimate the remaining charging time for your electric vehicle.',
      language: 'Language',
      french: 'FR',
      english: 'EN',
      intro: 'Estimate how long it takes to reach 100% based on your current charge and charging current.',
      remainingTime: 'Remaining charging time',
      resultLabel: 'Time to 100%',
      battery: 'Battery',
      percent: 'Percentage',
      currentPercent: 'Current charge',
      charging: 'Charging',
      amperage: 'Amperage',
      chargingCurrent: 'Charging current',
      setting: 'Setting',
      batteryCapacity: 'Battery capacity',
      batteryCapacityKwh: 'Battery capacity in kWh',
      capacityUnit: 'kWh',
      powerSupply: 'Power supply',
      phase: 'Phase',
      phaseMode: 'Charging phase',
      threePhase: 'Three-phase',
      singlePhase: 'Single-phase',
      duration: '{hours}h {minutes}m',
      ampValue: '{value} A',
      powerValue: '{value} kW',
      percentValue: '{value}%',
      chargingPower: '{amps} · {power}',
      offlineUnavailable: 'Offline mode is unavailable.',
    },
    fr: {
      appName: 'Temps de charge',
      manifest: './manifest.fr.json',
      manifestDescription: 'Estime le temps de charge restant de ton véhicule électrique.',
      language: 'Langue',
      french: 'FR',
      english: 'EN',
      intro: 'Calcule le temps restant pour atteindre 100 % selon ton pourcentage actuel et l’ampérage choisi.',
      remainingTime: 'Temps de charge restant',
      resultLabel: 'Arrive à 100 % dans',
      battery: 'Batterie actuelle',
      percent: 'Pourcentage',
      currentPercent: 'Pourcentage actuel',
      charging: 'Recharge',
      amperage: 'Ampérage',
      chargingCurrent: 'Courant de charge',
      setting: 'Paramètre',
      batteryCapacity: 'Capacité de la batterie',
      batteryCapacityKwh: 'Capacité de la batterie en kWh',
      capacityUnit: 'kWh',
      powerSupply: 'Alimentation',
      phase: 'Phase',
      phaseMode: 'Mode de phase',
      threePhase: 'Triphasé',
      singlePhase: 'Monophasé',
      duration: '{hours}h {minutes}',
      ampValue: '{value}\u00a0A',
      powerValue: '{value}\u00a0kW',
      percentValue: '{value}\u00a0%',
      chargingPower: '{amps} · {power}',
      offlineUnavailable: 'Le mode hors ligne est indisponible.',
    },
  };

  // The checked-in manifests are generated from these same translations.
  if (typeof module !== 'undefined') {
    module.exports = translations;
    return;
  }

  const storageKey = 'ev-charge-time.language';
  let language = readLanguage();

  function isSupported(value) {
    return value === 'en' || value === 'fr';
  }

  function readLanguage() {
    try {
      const saved = localStorage.getItem(storageKey);
      if (isSupported(saved)) return saved;
    } catch {
      // Storage can be disabled or unavailable for local files.
    }
    return navigator.language?.toLowerCase().split('-')[0] === 'fr' ? 'fr' : 'en';
  }

  function getLanguage() {
    return language;
  }

  function setLanguage(value) {
    if (!isSupported(value)) return;
    language = value;
    try {
      localStorage.setItem(storageKey, value);
    } catch {
      // Keep using the selected language for the current page.
    }
  }

  function t(key, values = {}) {
    return translations[language][key].replace(/\{(\w+)\}/g, (_, name) => values[name]);
  }

  function formatNumber(value, options) {
    return new Intl.NumberFormat(language, options).format(value);
  }

  function formatDuration(hours) {
    const totalMinutes = Number.isFinite(hours) && hours > 0 ? Math.round(hours * 60) : 0;
    return t('duration', {
      hours: Math.floor(totalMinutes / 60),
      minutes: String(totalMinutes % 60).padStart(2, '0'),
    });
  }

  function translatePage() {
    document.documentElement.lang = language;
    document.querySelector('link[rel="manifest"]').setAttribute('href', t('manifest'));
    document.querySelector('meta[name="apple-mobile-web-app-title"]').content = t('appName');
    document.querySelectorAll('[data-i18n]').forEach(element => {
      element.textContent = t(element.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-aria-label]').forEach(element => {
      element.setAttribute('aria-label', t(element.dataset.i18nAriaLabel));
    });
  }

  globalThis.EVChargeTimeI18n = Object.freeze({
    formatDuration,
    formatNumber,
    getLanguage,
    setLanguage,
    t,
    translatePage,
  });
})();
