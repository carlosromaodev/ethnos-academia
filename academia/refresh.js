// O indicador fica fora das superfícies com transformação e das regiões de rolagem.
function enablePull() {
  if (!navigator.maxTouchPoints || !window.TouchEvent) return;
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const threshold = 116;
  const ui = document.createElement('div');
  ui.dataset.ethnosPull = '';
  ui.hidden = true;
  ui.setAttribute('role', 'status');
  ui.innerHTML =
    '<svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">' +
    '<circle cx="24" cy="24" r="22" fill="none" stroke="#8e2d1e" stroke-width="2" stroke-linecap="round" pathLength="100" stroke-dasharray="100" transform="rotate(-90 24 24)"/>' +
    '<g transform="translate(13,13)"><rect width="8" height="22" fill="#8e2d1e"/><rect x="9" width="13" height="8" fill="#233e62"/><rect x="9" y="9" width="6" height="13" fill="#c98f26"/><rect x="16" y="9" width="6" height="6" fill="#1a1611"/><rect x="16.45" y="16.45" width="5.1" height="5.1" stroke="#1a1611" stroke-width=".9" fill="#eadcc3"/></g></svg><span></span>';
  document.body.append(ui);
  root.dataset.ethnosTouch = '';
  const text = ui.querySelector('span');
  let start,
    loading = false,
    hideTimer;
  function reset() {
    start = null;
    if (loading || ui.hidden) return;
    ui.dataset.state = 'cancel';
    clearTimeout(hideTimer);
    hideTimer = setTimeout(
      () => {
        ui.hidden = true;
        text.textContent = '';
      },
      reduced.matches ? 0 : 210,
    );
  }
  function protectedPage() {
    return (
      document.querySelector(
        'dialog[open],[aria-modal=true],.account-reveal,.flow-page,[data-block-pull]',
      ) ||
      document.querySelector('.access-form [name=password]')?.value ||
      document.querySelector('.access-form form[aria-busy=true]') ||
      window.visualViewport?.scale > 1.01
    );
  }
  function top() {
    return window.scrollY <= 0 && !(document.querySelector('[data-ethnos-scroll]')?.scrollTop > 0);
  }
  function begin(e) {
    reset();
    if (loading || e.touches.length !== 1 || !top() || protectedPage()) return;
    const el = e.target;
    if (
      el.closest(
        'input,textarea,select,[contenteditable=true],video,audio,[role=slider],.track,.segments,[data-motion-rail],.table-scroll,.filters,.upload-zone,.lesson-block',
      )
    )
      return;
    for (let node = el; node && node !== document.body; node = node.parentElement) {
      if (
        node.scrollTop > 0 ||
        (!node.hasAttribute('data-ethnos-scroll') &&
          node.scrollHeight > node.clientHeight + 2 &&
          /auto|scroll/.test(getComputedStyle(node).overflowY))
      )
        return;
    }
    const finger = e.touches[0];
    if (finger.clientX < 20 || finger.clientX > innerWidth - 20) return;
    const logo = document.querySelector('.access-form header a[href="#inicio"]')?.getBoundingClientRect();
    const rest = logo && innerWidth <= 999 ? Math.max(3, logo.top + logo.height / 2 - 27) : 15;
    ui.style.top = logo ? '0px' : '';
    start = { x: finger.clientX, y: finger.clientY, active: false, ready: false, rest };
  }
  function move(e) {
    if (!start) return;
    if (e.touches.length !== 1 || !top() || !e.cancelable) return reset();
    const x = Math.abs(e.touches[0].clientX - start.x);
    const y = e.touches[0].clientY - start.y;
    if (!start.active && (y < 0 || x > Math.max(4, y * 0.8))) return reset();
    if (!start.active && y < 3) return;
    if (y <= 0 || x > y) return reset();
    e.preventDefault();
    clearTimeout(hideTimer);
    start.active = true;
    start.ready = y >= threshold;
    const progress = Math.min(1, y / threshold);
    const state = start.ready ? 'ready' : 'drag';
    ui.hidden = false;
    if (ui.dataset.state !== state) {
      ui.dataset.state = state;
      text.textContent = start.ready ? 'Solte para actualizar' : 'Puxe para actualizar';
    }
    ui.style.setProperty('--fill', progress);
    ui.style.setProperty(
      '--pull-y',
      (reduced.matches ? start.rest : -56 + progress * (start.rest + 56)) + 'px',
    );
  }
  function end() {
    if (!start?.ready || protectedPage() || !top()) return reset();
    ui.style.setProperty('--pull-y', start.rest + 'px');
    start = null;
    ui.dataset.state = 'loading';
    if (!navigator.onLine) {
      text.textContent = 'Sem ligação à Internet';
      ui.dataset.state = 'offline';
      hideTimer = setTimeout(reset, 1800);
      return;
    }
    loading = true;
    text.textContent = 'A actualizar a ETHNOS';
    setTimeout(() => location.reload(), reduced.matches ? 0 : 380);
  }
  document.addEventListener('touchstart', begin, { passive: true, capture: true });
  document.addEventListener('touchmove', move, { passive: false, capture: true });
  document.addEventListener('touchend', end, { passive: true, capture: true });
  document.addEventListener('touchcancel', reset, true);
  window.addEventListener('hashchange', reset);
  window.addEventListener('pagehide', reset);
}
enablePull();
