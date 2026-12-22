// Vídeos de ensaio de cada curso, servidos pelo próprio site (assets/videos;
// origem e licenças em assets/videos/LEIA-ME.md). `inicio`: segundo de onde
// começa a prévia. Os mesmos ficheiros estão em servidor/src/catalogo.js.
const V = n => '/assets/videos/' + n + '.mp4';
export const VIDEOS = {
  etnografia: { src: V('etnografia'), inicio: 2 },
  escrita: { src: V('escrita'), inicio: 3 },
  'inteligencia-cultural': { src: V('inteligencia-cultural'), inicio: 3 },
  patrimonio: { src: V('patrimonio'), inicio: 0 },
  documentario: { src: V('documentario'), inicio: 0 },
  consultoria: { src: V('consultoria'), inicio: 2 },
};

// Prévia muda, em dois modos:
// - «parada» (catálogo): enquanto se desliza vê-se a capa; quando se pára, o
//   cartão mais à vista toca uns segundos e volta à capa, como no YouTube.
// - «parar» (página do curso): toca uma vez no topo e pára, mostrando que o
//   resto pede inscrição.
// Com movimento reduzido fica a imagem parada.
const parado = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// No iPhone o autoplay pode ser recusado (poupança de bateria, dados): nesse
// caso a prévia arranca ao primeiro toque na página.
function tocar(el) {
  return el.play().catch(() => {
    const aoToque = () => { removeEventListener('touchend', aoToque); removeEventListener('pointerup', aoToque); if (el.isConnected && el.__quer) el.play().catch(() => {}); };
    addEventListener('touchend', aoToque, { passive: true }); addEventListener('pointerup', aoToque);
  });
}

// Catálogo: um só vídeo de cada vez, escolhido quando o deslizar pára.
const vistos = new Map();
let espera = 0, actual = null;
const observador = typeof IntersectionObserver === 'function'
  ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) vistos.set(e.target, e.intersectionRatio); else vistos.delete(e.target); }), { threshold: [0, .25, .5, .75, 1] })
  : null;
function capa(el) { el.__quer = false; el.pause(); el.style.opacity = '0'; }
function escolher() {
  let melhor = null, nota = -1;
  const meio = innerHeight / 2;
  for (const [el, r] of vistos) {
    if (!el.isConnected) { vistos.delete(el); continue; }
    if (r < .6) continue;
    const b = el.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - meio) / innerHeight;
    if (r - d > nota) { nota = r - d; melhor = el; }
  }
  if (!melhor) return;
  actual = melhor;
  melhor.__quer = true;
  try { melhor.currentTime = Number(melhor.dataset.inicio) || 0; } catch {}
  tocar(melhor);
}
function aoDeslizar() {
  if (actual) { capa(actual); actual = null; }
  clearTimeout(espera);
  espera = setTimeout(escolher, 400);
}
let ouvir = false;

export function prepararPrevia(el) {
  if (!el || el.__previa) return;
  el.__previa = true;
  el.muted = true; el.defaultMuted = true; el.playsInline = true;
  el.setAttribute('muted', ''); el.setAttribute('playsinline', ''); el.setAttribute('webkit-playsinline', '');
  const inicio = Number(el.dataset.inicio) || 0, dura = Number(el.dataset.previa) || 3, modo = el.dataset.modo;
  const pai = el.parentElement;
  if (pai) pai.dataset.previaPai = '';
  el.addEventListener('loadedmetadata', () => { if (!el.__quer || el.currentTime < inicio) try { el.currentTime = inicio; } catch {} });

  if (modo === 'parada') {
    // A capa fica por baixo; o vídeo só aparece enquanto toca.
    if (pai && el.poster) { pai.style.backgroundImage = `url("${el.poster}")`; pai.style.backgroundSize = 'cover'; pai.style.backgroundPosition = getComputedStyle(el).objectPosition || 'center'; }
    el.style.transition = 'opacity .35s ease'; el.style.opacity = '0';
    el.addEventListener('playing', () => { if (el.__quer) el.style.opacity = '1'; });
    el.addEventListener('timeupdate', () => { if (el.currentTime >= inicio + dura) { capa(el); if (actual === el) actual = null; } });
    if (parado() || !observador) return;
    observador.observe(el);
    if (!ouvir) { ouvir = true; addEventListener('scroll', aoDeslizar, { capture: true, passive: true }); addEventListener('resize', aoDeslizar); }
    aoDeslizar();
    return;
  }

  const fim = inicio + dura;
  el.addEventListener('timeupdate', () => {
    if (el.currentTime < fim) return;
    el.pause(); if (pai) pai.dataset.previaFim = '';
  });
  if (pai) controlos(el, pai, inicio, fim);
  if (parado()) return;
  el.__quer = true;
  tocar(el);
}

// Controlos da prévia do curso: tocar/pausar, recuar e avançar 2 s, som, e a
// barra de posição. Tudo dentro dos segundos da prévia; o resto pede inscrição.
const ICONES = {
  tocar: '<path d="M7 4l13 8-13 8z" fill="currentColor" stroke="none"/>',
  pausar: '<path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor" stroke="none"/>',
  recuar: '<path d="M11 6L4 12l7 6M20 6l-7 6 7 6"/>',
  avancar: '<path d="M13 6l7 6-7 6M4 6l7 6-7 6"/>',
  mudo: '<path d="M4 9h4l5-4v14l-5-4H4zM17 9l4 6M21 9l-4 6"/>',
  som: '<path d="M4 9h4l5-4v14l-5-4H4zM17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12"/>',
};
function controlos(el, pai, inicio, fim) {
  if (pai.querySelector('.ea-prev-ctl')) return;
  const barra = document.createElement('div');
  barra.className = 'ea-prev-ctl';
  barra.setAttribute('role', 'group');
  barra.setAttribute('aria-label', 'Controlos da prévia');
  const botao = (nome, rotulo, accao) => {
    const b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-label', rotulo); b.dataset.c = nome;
    b.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" aria-hidden="true">${ICONES[nome]}</svg>`;
    b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); accao(); });
    barra.appendChild(b); return b;
  };
  const icone = (b, nome) => { b.querySelector('svg').innerHTML = ICONES[nome]; };
  const ir = t => { el.currentTime = Math.min(fim - .05, Math.max(inicio, t)); if (el.currentTime < fim - .1) delete pai.dataset.previaFim; };
  const tp = botao('tocar', 'Tocar', () => {
    if (!el.paused) return el.pause();
    if (el.currentTime >= fim - .1 || el.currentTime < inicio) ir(inicio);
    delete pai.dataset.previaFim; el.__quer = true; el.play().catch(() => {});
  });
  botao('recuar', 'Recuar 2 segundos', () => ir(el.currentTime - 2));
  botao('avancar', 'Avançar 2 segundos', () => ir(el.currentTime + 2));
  const sm = botao('mudo', 'Ligar o som', () => { el.muted = !el.muted; });
  const linha = document.createElement('span');
  linha.className = 'ea-prev-linha';
  linha.innerHTML = '<i></i>';
  barra.appendChild(linha);
  const actualizar = () => {
    const toca = !el.paused;
    icone(tp, toca ? 'pausar' : 'tocar'); tp.setAttribute('aria-label', toca ? 'Pausar' : 'Tocar');
    icone(sm, el.muted ? 'mudo' : 'som'); sm.setAttribute('aria-label', el.muted ? 'Ligar o som' : 'Tirar o som');
    const p = Math.min(1, Math.max(0, (el.currentTime - inicio) / (fim - inicio)));
    linha.firstChild.style.transform = `scaleX(${p})`;
  };
  ['play', 'pause', 'timeupdate', 'volumechange', 'seeked'].forEach(n => el.addEventListener(n, actualizar));
  pai.appendChild(barra);
  actualizar();
}
