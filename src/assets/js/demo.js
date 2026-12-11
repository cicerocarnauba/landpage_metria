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
  let pending = 0;
  let sending = null;
  function status(message, state = '') {
    document.getElementById('bn').className = 'banner ' + state;
    document.getElementById('sync-text').textContent = message;
  }
  function updateSync() {
    if (!online) {
      clearTimeout(sending);
      sending = null;
      const queued = pending === 1 ? '1 medição na fila.' : pending + ' medições na fila.';
      status(pending ? 'Sem sinal. ' + queued : 'Sem sinal. A próxima medição ficará na fila.');
    } else if (!pending) {
      status('Com sinal. Pronto para registrar.');
    } else if (sending === null) {
      status('Sincronizando medições…', 'syncing');
      sending = setTimeout(() => {
        status(pending === 1 ? '1 medição enviada.' : pending + ' medições enviadas.', 'ok');
        pending = 0;
        sending = null;
      }, 900);
    }
  }
  register.addEventListener('click', () => {
    if (!quantity.validity.valid) return;
    const value = quantity.valueAsNumber;
    recordMeasurement(value);
    quantity.min = String(value);
    updateQuantity();
    pending += 1;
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
    pending = 0;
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
