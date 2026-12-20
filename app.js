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
  vehicleId: '',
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

const catalog = globalThis.EVChargeTimeCatalog.vehicles;
const vehiclesById = new Map(catalog.map(vehicle => [vehicle.id, vehicle]));
const vehicleMake = document.querySelector('#vehicleMake');
const vehicleModel = document.querySelector('#vehicleModel');
const vehicleVersion = document.querySelector('#vehicleVersion');
const estimatedVehicleFields = {
  capacityKwh: 'capacityEstimated',
  phases: 'phasesEstimated',
};
const fieldStatuses = {
  capacityKwh: document.querySelector('#capacityStatus'),
  onboardChargerKw: document.querySelector('#onboardChargerStatus'),
  phases: document.querySelector('#phasesStatus'),
};
const vehicleNameOrder = new Intl.Collator('en', { numeric: true });

function uniqueNames(vehicles, field) {
  return [...new Set(vehicles.map(vehicle => vehicle[field]))].sort(vehicleNameOrder.compare);
}

function setVehicleOptions(select, placeholderKey, options, value) {
  const placeholder = new Option(t(placeholderKey), '');
  placeholder.dataset.i18n = placeholderKey;
  select.replaceChildren(placeholder, ...options);
  select.value = value;
}

function syncVehicleModels(value = '') {
  const matchingMake = catalog.filter(vehicle => vehicle.make === vehicleMake.value);
  const options = uniqueNames(matchingMake, 'model').map(name => new Option(name, name));
  setVehicleOptions(vehicleModel, 'chooseModel', options, value);
  vehicleModel.disabled = !vehicleMake.value;
}

function syncVehicleVersions(value = '') {
  const options = catalog
    .filter(vehicle => vehicle.make === vehicleMake.value && vehicle.model === vehicleModel.value)
    .map(vehicle => new Option(`${vehicle.version} (${vehicle.year})`, vehicle.id))
    .sort((a, b) => vehicleNameOrder.compare(a.text, b.text));
  setVehicleOptions(vehicleVersion, 'chooseVersion', options, value);
  vehicleVersion.disabled = !vehicleModel.value;
}

function syncVehicleInputs() {
  const selected = vehiclesById.get(state.vehicleId);
  const options = uniqueNames(catalog, 'make').map(name => new Option(name, name));
  setVehicleOptions(vehicleMake, 'customVehicle', options, selected?.make ?? '');
  syncVehicleModels(selected?.model);
  syncVehicleVersions(selected?.id);
}

function selectVehicle(id) {
  state.vehicleId = id;
  const vehicle = vehiclesById.get(id);
  if (vehicle) {
    for (const setting of Object.keys(fieldStatuses)) {
      state[setting] = vehicle[setting];
    }
    syncInputs();
  }
  render();
}

function bindVehicleInputs() {
  vehicleMake.addEventListener('change', () => {
    syncVehicleModels();
    syncVehicleVersions();
    selectVehicle('');
  });
  vehicleModel.addEventListener('change', () => {
    syncVehicleVersions();
    selectVehicle('');
  });
  vehicleVersion.addEventListener('change', () => selectVehicle(vehicleVersion.value));
}

function renderVehicleFieldStatuses() {
  const vehicle = vehiclesById.get(state.vehicleId);
  for (const [setting, element] of Object.entries(fieldStatuses)) {
    let status = '';
    if (vehicle && state[setting] !== vehicle[setting]) {
      status = t('fieldModified');
    } else if (vehicle?.[estimatedVehicleFields[setting]]) {
      status = t('fieldEstimated');
    }
    element.textContent = status;
    element.hidden = !status;
  }
}

function render() {
  renderVehicleFieldStatuses();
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
  syncVehicleInputs();
  bindInputs();
  bindVehicleInputs();
  render();

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('./sw.js').catch(error => {
      console.warn(t('offlineUnavailable'), error);
    });
  }
}

document.addEventListener('DOMContentLoaded', init);
