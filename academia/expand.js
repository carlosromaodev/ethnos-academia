// Transição do protótipo de registo. A origem acompanha a posição real do botão.
export async function expandAction(button, next) {
  if (!button?.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return next();
  const previous = location.href;
  const rect = button.getBoundingClientRect();
  const reveal = document.createElement('div');
  reveal.className = 'account-reveal';
  reveal.setAttribute('aria-hidden', 'true');
  reveal.style.background = getComputedStyle(button).backgroundColor;
  document.body.append(reveal);
  const ease = 'cubic-bezier(.4,0,.2,1)';
  const inset = [rect.top, innerWidth - rect.right, innerHeight - rect.bottom, rect.left]
    .map((n) => Math.max(0, n) + 'px')
    .join(' ');
  const press = button.animate([{ transform: 'scale(1)' }, { transform: 'scale(.96)' }], {
    duration: 140,
    fill: 'forwards',
  });
  try {
    await reveal.animate([{ clipPath: 'inset(' + inset + ')' }, { clipPath: 'inset(0)' }], {
      duration: 340,
      easing: ease,
      fill: 'forwards',
    }).finished;
    if (!button.isConnected || location.href !== previous) return;
    await next();
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    await reveal.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 300,
      easing: ease,
      fill: 'forwards',
    }).finished;
  } finally {
    press.cancel();
    reveal.remove();
  }
}
