const {
  calculateHours,
  clampAmp,
  clampPercent,
  formatDuration,
  getAmpRange,
  getPowerKw,
  normalizeCapacity,
} = globalThis.EVChargeTime;

const state = {
  currentPercent: 50,
  selectedAmp: 16,
  capacityKwh: 64,
  phaseMode: 'three',
};

function render({ syncCapacityInput = true } = {}) {
  const percent = clampPercent(state.currentPercent);
  const capacity = normalizeCapacity(state.capacityKwh);
  state.selectedAmp = clampAmp(state.selectedAmp, state.phaseMode);
  const powerKw = getPowerKw(state.selectedAmp, state.phaseMode);
  const duration = calculateHours({
    currentPercent: percent,
    capacityKwh: capacity,
    amp: state.selectedAmp,
    phaseMode: state.phaseMode,
  });
  const ampRange = getAmpRange(state.phaseMode);

  state.currentPercent = percent;
  state.capacityKwh = capacity;

  document.querySelector('#resultTime').textContent = formatDuration(duration);
  document.querySelector('#selectedAmpLabel').textContent = `${state.selectedAmp}A`;
  document.querySelector('#selectedPowerLabel').textContent = `${powerKw.toFixed(1)} kW`;
  document.querySelector('#percentOutput').textContent = `${Math.round(percent)} %`;
  document.querySelector('#powerOutput').textContent = `${state.selectedAmp}A · ${powerKw.toFixed(1)} kW`;
  document.querySelector('#percentRange').value = String(percent);
  document.querySelector('#ampRange').min = String(ampRange.min);
  document.querySelector('#ampRange').max = String(ampRange.max);
  document.querySelector('#ampRange').value = String(state.selectedAmp);
  document.querySelector('#phaseThree').checked = state.phaseMode === 'three';
  document.querySelector('#phaseSingle').checked = state.phaseMode === 'single';
  if (syncCapacityInput) {
    document.querySelector('#capacityInput').value = String(capacity);
  }
}

function bindInputs() {
  document.querySelector('#percentRange').addEventListener('input', (event) => {
    state.currentPercent = event.target.value;
    render();
  });

  document.querySelector('#ampRange').addEventListener('input', (event) => {
    state.selectedAmp = Number(event.target.value);
    render();
  });

  document.querySelector('#capacityInput').addEventListener('input', (event) => {
    state.capacityKwh = event.target.value;
    render({ syncCapacityInput: false });
  });

  document.querySelector('#capacityInput').addEventListener('blur', (event) => {
    state.capacityKwh = event.target.value;
    render();
  });

  document.querySelectorAll('input[name="phaseMode"]').forEach((radio) => {
    radio.addEventListener('change', (event) => {
      if (event.target.checked) {
        state.phaseMode = event.target.value;
        render();
      }
    });
  });
}

function init() {
  bindInputs();
  render();

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('./sw.js').catch(error => {
      console.warn('Le mode hors ligne est indisponible.', error);
    });
  }
}

document.addEventListener('DOMContentLoaded', init);
