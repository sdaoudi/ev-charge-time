(() => {
  const translations = {
    en: {
      appName: 'EV Charge Time',
      manifest: './manifest.json',
      manifestDescription: 'Estimate the remaining charging time for your electric vehicle.',
      language: 'Language',
      french: 'FR',
      english: 'EN',
      remainingTime: 'Remaining charging time',
      resultLabel: 'Time to {target}',
      finishTime: 'Ready around {time}',
      hour: 'numeric',
      hourCycle: 'h12',
      timeSeparator: ':',
      vehicle: 'Vehicle',
      vehicleMake: 'Make',
      vehicleModel: 'Model',
      vehicleVersion: 'Version',
      customVehicle: 'Custom',
      chooseModel: 'Choose a model',
      chooseVersion: 'Choose a version',
      fieldEstimated: 'estimated',
      fieldModified: 'modified',
      vehicleData: 'Vehicle data from',
      vehicleDataCorrections: 'with local corrections',
      battery: 'Battery',
      currentPercent: 'Current charge',
      targetPercent: 'Target charge',
      chargingCurrent: 'Charging current',
      advancedSettings: 'Advanced settings',
      batteryCapacity: 'Usable battery capacity',
      capacityUnit: 'kWh',
      onboardChargerLimit: 'Onboard charger limit',
      powerUnit: 'kW',
      voltage: 'Voltage',
      voltage120: '120 V',
      voltage230: '230 V',
      voltage240: '240 V',
      phases: 'Phases',
      singlePhase: 'Single-phase',
      threePhase: 'Three-phase',
      chargingEfficiency: 'Charging efficiency',
      percentUnit: '%',
      duration: '{hours}h {minutes}m',
      ampValue: '{value} A',
      powerValue: '{value} kW',
      percentValue: '{value}%',
      offlineUnavailable: 'Offline mode is unavailable.',
    },
    fr: {
      appName: 'Temps de charge',
      manifest: './manifest.fr.json',
      manifestDescription: 'Estime le temps de charge restant de ton véhicule électrique.',
      language: 'Langue',
      french: 'FR',
      english: 'EN',
      remainingTime: 'Temps de charge restant',
      resultLabel: 'Pour atteindre {target}',
      finishTime: 'Prête vers {time}',
      hour: '2-digit',
      hourCycle: 'h23',
      timeSeparator: ' h ',
      vehicle: 'Véhicule',
      vehicleMake: 'Marque',
      vehicleModel: 'Modèle',
      vehicleVersion: 'Version',
      customVehicle: 'Personnalisé',
      chooseModel: 'Choisir un modèle',
      chooseVersion: 'Choisir une version',
      fieldEstimated: 'estimé',
      fieldModified: 'modifié',
      vehicleData: 'Données véhicules fournies par',
      vehicleDataCorrections: 'avec corrections locales',
      battery: 'Batterie',
      currentPercent: 'Pourcentage actuel',
      targetPercent: 'Objectif de charge',
      chargingCurrent: 'Courant de charge',
      advancedSettings: 'Réglages avancés',
      batteryCapacity: 'Capacité utile',
      capacityUnit: 'kWh',
      onboardChargerLimit: 'Plafond du chargeur embarqué',
      powerUnit: 'kW',
      voltage: 'Tension',
      voltage120: '120\u00a0V',
      voltage230: '230\u00a0V',
      voltage240: '240\u00a0V',
      phases: 'Phases',
      singlePhase: 'Monophasé',
      threePhase: 'Triphasé',
      chargingEfficiency: 'Rendement de charge',
      percentUnit: '%',
      duration: '{hours}h {minutes}',
      ampValue: '{value}\u00a0A',
      powerValue: '{value}\u00a0kW',
      percentValue: '{value}\u00a0%',
      offlineUnavailable: 'Le mode hors ligne est indisponible.',
    },
  };

  // The checked-in manifests are generated from these same translations.
  if (typeof module !== 'undefined') {
    module.exports = translations;
    return;
  }

  const storageKey = 'ev-charge-time.language';
  const defaultLanguage = 'en';
  let language = readLanguage();

  function isSupported(value) {
    return Object.hasOwn(translations, value);
  }

  function readLanguage() {
    try {
      const saved = localStorage.getItem(storageKey);
      if (isSupported(saved)) return saved;
    } catch {
      // Storage can be disabled or unavailable for local files.
    }
    const browserLanguage = navigator.language?.toLowerCase().split('-')[0];
    return isSupported(browserLanguage) ? browserLanguage : defaultLanguage;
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

  function formatFinishTime(date) {
    const rounded = new Date(Math.round(date.getTime() / 60_000) * 60_000);
    const { hour, hourCycle } = translations[language];
    const formatted = new Intl.DateTimeFormat(language, { hour, minute: '2-digit', hourCycle }).format(rounded);
    return formatted.replace(':', t('timeSeparator'));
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
    formatFinishTime,
    formatNumber,
    getLanguage,
    setLanguage,
    t,
    translatePage,
  });
})();
