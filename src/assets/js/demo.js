(function () {
  const quantity = document.getElementById('q');
  const decrement = document.getElementById('decrement');
  const increment = document.getElementById('increment');
  const register = document.getElementById('reg');
  const connection = document.getElementById('net');
  const session = document.getElementById('demo-session');
  const start = document.getElementById('start-demo');
  const phone = document.getElementById('demo-phone');
  const heroStart = document.querySelector('[data-start-demo]');
  const heroStartLabel = heroStart.textContent;
  const tabs = [...session.querySelectorAll('.demo-tabs [role="tab"]')];
  const history = document.getElementById('registro-historico');
  const emptyHistory = document.getElementById('registro-vazio');
  function selectTab(selected) {
    tabs.forEach(tab => {
      const active = tab === selected;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
    });
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', event => {
      const destinations = { ArrowLeft: tabs[1 - index], ArrowRight: tabs[1 - index], Home: tabs[0], End: tabs[1] };
      const next = destinations[event.key];
      if (!next) return;
      event.preventDefault();
      selectTab(next);
      next.focus();
    });
  });
  document.querySelector('.view-record').addEventListener('click', () => selectTab(tabs[0]));
  document.getElementById('registro-editar').addEventListener('click', () => {
    selectTab(tabs[0]);
    tabs[0].focus();
  });
  start.hidden = false;
  function beginDemo() {
    session.hidden = false;
    start.hidden = true;
    heroStart.textContent = 'Voltar à demonstração';
    phone.focus({ preventScroll: true });
    session.scrollIntoView({ block: 'start' });
  }
  start.addEventListener('click', beginDemo);
  heroStart.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== '#demo') location.hash = 'demo';
    beginDemo();
  });
  const hint = document.getElementById('hint');
  const previous = 80;
  const budget = 200;
  const unitPrice = 68.5;
  const initialMinimum = quantity.min;
  const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  function recordMeasurement(value) {
    const total = previous + value;
    document.getElementById('recorded-total').textContent = total + ' m²';
    document.getElementById('recorded-balance').textContent = (budget - total) + ' m²';
    document.getElementById('vacc').textContent = money.format(value * unitPrice);
    document.getElementById('registro-acumulado').textContent = total + ' m²';
    document.getElementById('registro-saldo').textContent = (budget - total) + ' m²';
    const fraction = total / budget;
    const percentage = Math.round(fraction * 100);
    const progress = document.getElementById('registro-progresso');
    progress.setAttribute('aria-valuenow', percentage);
    progress.style.setProperty('--progress', fraction);
    const percent = percentage + '%';
    document.getElementById('registro-percentual').textContent = percent;
    const stage = document.getElementById('registro-etapa-percentual');
    stage.textContent = percent;
    stage.parentElement.style.setProperty('--stage-progress', percent);
    document.getElementById('registro-valor').textContent = money.format(total * unitPrice);
  }
  function updateQuantity() {
    const valid = quantity.validity.valid;
    register.disabled = !valid;
    quantity.setAttribute('aria-invalid', String(!valid));
    hint.classList.toggle('error', !valid);
    const rangeHint = `Informe um número inteiro de ${quantity.min} a ${quantity.max} m².`;
    hint.textContent = quantity.validity.rangeUnderflow && Number(quantity.min) > 0
      ? `Já foram registrados ${quantity.min} m² neste ciclo. Informe esse valor ou um maior.`
      : rangeHint;
    decrement.disabled = !valid || quantity.valueAsNumber <= Number(quantity.min);
    increment.disabled = !valid || quantity.valueAsNumber >= Number(quantity.max);
    const value = quantity.valueAsNumber;
    const total = previous + value;
    document.getElementById('acc').textContent = valid ? total + ' m²' : '—';
    document.getElementById('bal').textContent = valid ? (budget - total) + ' m²' : '—';
    document.getElementById('val').textContent = valid ? money.format(value * unitPrice) : '—';
  }
  quantity.addEventListener('input', updateQuantity);
  decrement.addEventListener('click', () => {
    quantity.stepDown();
    updateQuantity();
  });
  increment.addEventListener('click', () => {
    quantity.stepUp();
    updateQuantity();
  });
  updateQuantity();

  let online = true;
  const pending = [];
  let sending = null;
  function status(message, state = '') {
    document.getElementById('bn').className = 'banner ' + state;
    document.getElementById('sync-text').textContent = message;
  }
  function updateSync() {
    if (!online) {
      clearTimeout(sending);
      sending = null;
      pending.forEach(entry => { entry.textContent = 'Na fila'; });
      const queued = pending.length === 1 ? '1 medição na fila.' : pending.length + ' medições na fila.';
      status(pending.length ? 'Sem sinal. ' + queued : 'Sem sinal. A próxima medição ficará na fila.');
    } else if (!pending.length) {
      status('Com sinal. Pronto para registrar.');
    } else if (sending === null) {
      status('Sincronizando medições…', 'syncing');
      sending = setTimeout(() => {
        status(pending.length === 1 ? '1 medição enviada.' : pending.length + ' medições enviadas.', 'ok');
        pending.forEach(entry => { entry.textContent = 'Enviada'; });
        pending.length = 0;
        sending = null;
      }, 900);
    }
    if (sending !== null) {
      pending.forEach(entry => { entry.textContent = 'Sincronizando…'; });
    }
  }
  register.addEventListener('click', () => {
    if (!quantity.validity.valid) return;
    const value = quantity.valueAsNumber;
    recordMeasurement(value);
    quantity.min = String(value);
    updateQuantity();
    const item = document.createElement('li');
    const label = document.createElement('strong');
    const entry = document.createElement('span');
    label.textContent = `${value} m² no ciclo · ${money.format(value * unitPrice)}`;
    item.append(label, entry);
    history.prepend(item);
    emptyHistory.hidden = true;
    pending.push(entry);
    updateSync();
  });
  function setConnection(connected) {
    online = connected;
    connection.setAttribute('aria-pressed', String(!online));
    connection.textContent = online ? 'Simular sem sinal' : 'Restaurar sinal';
  }
  connection.addEventListener('click', () => {
    setConnection(!online);
    updateSync();
  });
  document.getElementById('reset-demo').addEventListener('click', () => {
    clearTimeout(sending);
    sending = null;
    pending.length = 0;
    history.replaceChildren();
    emptyHistory.hidden = false;
    selectTab(tabs[0]);
    setConnection(true);
    quantity.min = initialMinimum;
    quantity.value = quantity.defaultValue;
    recordMeasurement(Number(initialMinimum));
    updateQuantity();
    updateSync();
    start.hidden = false;
    heroStart.textContent = heroStartLabel;
    start.focus({ preventScroll: true });
    session.hidden = true;
    start.scrollIntoView({ block: 'center' });
  });
})();
