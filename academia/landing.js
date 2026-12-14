// Mosaico e transições da Home da Academia, adaptados ao ciclo de vida do React.
export function startLanding(rootElement) {
  let raf, onScroll;
  const R = [
    [0, 0, 8, 22],
    [9, 0, 13, 8],
    [9, 9, 6, 13],
    [16, 9, 6, 6],
    [16, 16, 6, 6],
  ];
  const SC = [
    [-1.1, -0.35, -28],
    [0.95, -0.85, 22],
    [-0.1, 0.95, -16],
    [1.1, 0.25, 34],
    [0.8, 1.05, -24],
  ];
  const cl = (x) => Math.max(0, Math.min(1, x)),
    ez = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = rootElement.querySelector('section');
  const q = (s) => rootElement.querySelector(s);
  const pieces = R.map((_, i) => q('[data-pc="' + i + '"]'));
  const hint = q('[data-hint]'),
    cue = q('[data-cue]'),
    hd = q('[data-head]');
  let reduce = media.matches;
  function setMotion() {
    reduce = media.matches;
    hero.style.height = reduce ? '100dvh' : '260dvh';
    onScroll();
  }
  const tick = () => {
    const vw = hero.clientWidth,
      vh = hero.firstElementChild.clientHeight;
    const r = hero.getBoundingClientRect();
    const p = reduce ? 1 : cl(-r.top / (hero.offsetHeight - vh));
    // As peças giradas têm de caber entre a legenda e a pista de rolagem.
    const top = hint.offsetTop + hint.offsetHeight + 16;
    const room = Math.max(84, cue.offsetTop - top - 12);
    const a = ez(cl(p / 0.34));
    const initial = Math.min(vw * 0.514, room * 0.63, 416);
    const joined = Math.min(vw * 0.64, vh * 0.43, 420);
    const S = initial + (joined - initial) * a,
      k = S / 22,
      x0 = (vw - S) / 2,
      y0 = (top + room / 2) * (1 - a) + vh * 0.47 * a - S / 2;
    const b = cl((p - 0.34) / 0.12),
      w = cl((p - 0.4) / 0.12),
      e = ez(cl((p - 0.56) / 0.3)),
      h = cl((p - 0.82) / 0.12);
    R.forEach((g, i) => {
      const el = pieces[i];
      if (!el) return;
      const s = SC[i];
      const spread = vw < 600 ? 0.19 : 0.245;
      el.style.width = g[2] * k + 'px';
      el.style.height = g[3] * k + 'px';
      el.style.transform = `translate(${x0 + g[0] * k + (1 - a) * s[0] * S * spread}px, ${y0 + g[1] * k + (1 - a) * s[1] * S * spread}px) rotate(${(1 - a) * s[2]}deg) scale(${0.85 + 0.15 * a})`;
      const sd = el.querySelector('[data-sand]');
      if (sd) sd.style.opacity = b;
    });

    hint.style.opacity = 1 - cl((p - 0.3) / 0.1);
    hint.style.transform = `translateY(${-p * 60}px)`;

    cue.style.opacity = 1 - cl(p / 0.06);
    const wd = q('[data-word]');
    wd.style.top = y0 + S + 28 + 'px';
    wd.style.opacity = w * (1 - cl((p - 0.58) / 0.08));
    wd.style.transform = `translateY(${(1 - w) * 20}px)`;
    const L = x0 + 0,
      T = y0,
      W = 8 * k,
      Hh = 22 * k;
    const ex = q('[data-exp]');
    ex.style.clipPath = `inset(${T * (1 - e)}px ${(vw - L - W) * (1 - e)}px ${(vh - T - Hh) * (1 - e)}px ${L * (1 - e)}px)`;
    ex.style.opacity = e > 0 ? 1 : 0;

    hd.inert = h < 0.5;
    hd.style.opacity = h;
    hd.style.transform = `translateY(${(1 - h) * 30}px)`;
    hd.style.pointerEvents = h > 0.5 ? 'auto' : 'none';
    const nav = q('[data-landing-nav]');
    const onRed = e > 0.9 && r.bottom > 64;
    nav.querySelector('img').style.filter = onRed ? 'brightness(0) invert(1)' : 'none';
    nav.style.background = onRed ? 'rgba(142,45,30,.72)' : 'rgba(244,241,236,.82)';
    nav.style.color = onRed ? '#FBFAF7' : '#1A1611';
    nav.querySelectorAll('[data-dk]').forEach((x) => (x.style.color = onRed ? '#FBFAF7' : '#1A1611'));
    nav
      .querySelectorAll('[aria-label="Menu"] span')
      .forEach((x) => (x.style.background = onRed ? '#FBFAF7' : '#1A1611'));
    const mb = nav.querySelector('[aria-label="Menu"]');
    if (mb) mb.style.background = onRed ? 'rgba(251,250,247,.16)' : 'rgba(26,22,17,.06)';
    const rot = q('[data-rot]');
    if (rot && !reduce) {
      const rr = rot.parentElement.getBoundingClientRect();
      rot.style.transform = `rotate(${(1 - (rr.top + rr.height) / (vh + rr.height)) * 120}deg)`;
    }
  };
  onScroll = () => {
    if (!raf)
      raf = requestAnimationFrame(() => {
        raf = 0;
        tick();
      });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((en) => {
        if (en.isIntersecting) {
          const el = en.target;
          el.style.opacity = 1;
          el.style.transform = 'none';
          io.unobserve(el);
        }
      }),
    { threshold: 0.15 },
  );

  const arm = () => {
    const root = rootElement;
    if (!root) return;
    root.querySelectorAll('[data-rv]:not([data-armed])').forEach((el, i) => {
      el.dataset.armed = 1;
      if (reduce) return;
      el.style.opacity = 0;
      el.style.transform = el.dataset.tilt ? 'translateY(60px) rotateX(14deg)' : 'translateY(40px)';
      el.style.transformOrigin = '50% 100%';
      el.style.transition = `opacity .9s cubic-bezier(.2,.8,.2,1) ${(i % 3) * 0.08}s, transform .9s cubic-bezier(.2,.8,.2,1) ${(i % 3) * 0.08}s, box-shadow .3s ease`;
      io.observe(el);
    });
  };

  media.addEventListener('change', setMotion);
  const resize = new ResizeObserver(onScroll);
  resize.observe(hint);
  setMotion();
  arm();
  tick();
  if (!reduce)
    pieces.forEach((el, i) =>
      el.animate(
        [
          { translate: '0 20px', opacity: 0 },
          { translate: '0 0', opacity: 1 },
        ],
        { duration: 720, delay: 80 + i * 75, fill: 'backwards', easing: 'cubic-bezier(.19,.8,.25,1)' },
      ),
    );
  function localLink(event) {
    const link = event.target.closest('[data-scroll]');
    if (!link) return;
    event.preventDefault();
    rootElement.querySelector('#como')?.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth' });
  }
  rootElement.addEventListener('click', localLink);
  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    media.removeEventListener('change', setMotion);
    resize.disconnect();
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    rootElement.removeEventListener('click', localLink);
  };
}
