const { estimate } = globalThis.EVChargeTime;
const {
  formatDuration,
  formatFinishTime,
  formatNumber,
  getLanguage,
  setLanguage,
  t,
  translatePage,
} = globalThis.EVChargeTimeI18n;

const state = {
  currentPercent: 50,
  targetPercent: 80,
  amp: 16,
  capacityKwh: 60,
  onboardChargerKw: 11,
  voltage: 230,
  phases: 3,
  efficiency: 0.9,
};

const inputs = {
  currentPercent: document.querySelector('#percentRange'),
  targetPercent: document.querySelector('#targetRange'),
  amp: document.querySelector('#ampRange'),
  capacityKwh: document.querySelector('#capacityInput'),
  onboardChargerKw: document.querySelector('#onboardChargerInput'),
  voltage: document.querySelector('#voltageInput'),
  phases: document.querySelector('#phasesInput'),
  efficiency: document.querySelector('#efficiencyInput'),
};

function render() {
  const { puissanceKw, heures, heureDeFin } = estimate({ ...state, now: new Date() });
  const current = t('percentValue', { value: formatNumber(state.currentPercent) });
  const target = t('percentValue', { value: formatNumber(state.targetPercent) });
  const power = t('powerValue', { value: formatNumber(puissanceKw, { maximumFractionDigits: 2 }) });

  document.querySelector('#resultLabel').textContent = t('resultLabel', { target });
  document.querySelector('#resultTime').textContent = formatDuration(heures);
  document.querySelector('#selectedPowerLabel').textContent = power;
  document.querySelector('#percentOutput').textContent = current;
  document.querySelector('#targetOutput').textContent = target;
  document.querySelector('#ampOutput').textContent = t('ampValue', { value: formatNumber(state.amp) });

  const finishTime = document.querySelector('#finishTime');
  finishTime.hidden = !Number.isFinite(heureDeFin.getTime());
  if (!finishTime.hidden) {
    finishTime.dateTime = heureDeFin.toISOString();
    finishTime.textContent = t('finishTime', { time: formatFinishTime(heureDeFin) });
  }
}

function syncInput(setting) {
  const value = state[setting];
  inputs[setting].value = String(setting === 'efficiency' ? Math.round(value * 100) : value);
}

function syncInputs() {
  Object.keys(inputs).forEach(syncInput);
}

function bindInputs() {
  for (const [setting, input] of Object.entries(inputs)) {
    input.addEventListener('input', () => {
      if (!input.validity.valid) return;
      const value = Number(input.value);
      state[setting] = setting === 'efficiency' ? value / 100 : value;
      render();
    });

    input.addEventListener('blur', () => {
      if (!input.validity.valid) syncInput(setting);
    });
  }
}

function init() {
  const languageSelect = document.querySelector('#languageSelect');
  languageSelect.value = getLanguage();
  languageSelect.addEventListener('change', () => {
    setLanguage(languageSelect.value);
    translatePage();
    render();
  });

  translatePage();
  syncInputs();
  bindInputs();
  render();

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('./sw.js').catch(error => {
      console.warn(t('offlineUnavailable'), error);
    });
  }
}

document.addEventListener('DOMContentLoaded', init);
