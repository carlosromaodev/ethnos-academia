export function motion(root, opts = {}) {
  const cl = v => Math.max(0, Math.min(1, v)), ease = x => 1 - Math.pow(1 - x, 3);
  let raf;
  const up = () => {
    if (!root || !root.isConnected) return;
    const h = innerHeight, qa = s => root.querySelectorAll(s);
    const bar = root.querySelector('[data-bar]');
    if (bar) { const d = document.documentElement; bar.style.transform = `scaleX(${cl(scrollY / Math.max(1, d.scrollHeight - h))})`; }
    qa('[data-rv]').forEach(el => {
      const r = el.getBoundingClientRect(), dl = (+el.dataset.d || 0) * .07;
      const t = ease(cl((h - r.top) / (h * .45) - dl));
      el.style.opacity = t;
      el.style.transform = t >= 1 ? 'none' : `perspective(1200px) translateY(${(1 - t) * 50}px) rotateX(${(1 - t) * 16}deg)`;
    });
    qa('[data-p]').forEach(el => { const r = el.getBoundingClientRect(); el.style.setProperty('--p', cl((h - r.top) / (h + r.height)).toFixed(4)); });
    qa('[data-ps]').forEach(el => { const r = el.getBoundingClientRect(); el.style.setProperty('--p', cl(-r.top / Math.max(1, r.height - h)).toFixed(4)); });
    qa('[data-par]').forEach(el => { const r = el.parentElement.getBoundingClientRect(); const k = (r.top + r.height / 2 - h / 2) / h; el.style.transform = `translate3d(0,${k * (+el.dataset.par)}px,0) scale(1.15)`; });
    qa('[data-fill]').forEach(el => {
      if (el._d) return; const r = el.getBoundingClientRect();
      if (r.top < h * .92) { el._d = 1; el.style.transition = `transform 1.3s cubic-bezier(.2,.8,.2,1) ${(+el.dataset.d || 0) * .08}s`; el.style.transform = `scaleX(${el.dataset.fill})`; }
    });
    qa('[data-count]').forEach(el => {
      if (el._d) return; const r = el.getBoundingClientRect();
      if (r.top < h * .92) {
        el._d = 1; const to = +el.dataset.count, dec = (el.dataset.count.split('.')[1] || '').length, t0 = performance.now();
        const step = n => { const k = ease(cl((n - t0) / 1200)); el.textContent = (to * k).toFixed(dec).replace('.', ','); if (k < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      }
    });
    opts.onUpdate && opts.onUpdate(h);
  };
  const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(up); };
  addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
  const mv = e => { const el = e.currentTarget, r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; el.style.transform = `perspective(900px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) translateY(-4px)`; };
  const lv = e => { e.currentTarget.style.transform = 'perspective(900px)'; };
  const bindTilt = () => root.querySelectorAll('[data-tilt]').forEach(el => { if (el._t) return; el._t = 1; el.style.transition = 'transform .3s cubic-bezier(.2,.8,.2,1)'; el.addEventListener('pointermove', mv); el.addEventListener('pointerleave', lv); });
  bindTilt(); up(); const t1 = setTimeout(() => { bindTilt(); up(); }, 250);
  return { refresh: () => { bindTilt(); up(); }, off: () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); clearTimeout(t1); } };
}
