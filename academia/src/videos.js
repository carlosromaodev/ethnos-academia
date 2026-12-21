// Vídeos de ensaio de cada curso (públicos, da Google/Blender), até haver
// vídeos próprios. `inicio`: segundo de onde começa a prévia, para saltar
// os genéricos. Os mesmos endereços estão em servidor/src/catalogo.js.
const V = n => 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/' + n + '.mp4';
export const VIDEOS = {
  etnografia: { src: V('BigBuckBunny'), inicio: 62 },
  escrita: { src: V('TearsOfSteel'), inicio: 40 },
  'inteligencia-cultural': { src: V('ElephantsDream'), inicio: 30 },
  patrimonio: { src: V('Sintel'), inicio: 95 },
  documentario: { src: V('ForBiggerJoyrides'), inicio: 2 },
  consultoria: { src: V('ForBiggerEscapes'), inicio: 2 },
};

// Prévia muda: em «ciclo» repete os primeiros segundos enquanto o cartão está
// à vista; em «parar» toca uma vez e pára, mostrando que o resto pede inscrição.
// Com movimento reduzido fica a imagem parada.
export function prepararPrevia(el) {
  if (!el || el.__previa) return;
  el.__previa = true;
  el.muted = true; el.defaultMuted = true; el.playsInline = true;
  el.setAttribute('muted', ''); el.setAttribute('playsinline', ''); el.setAttribute('webkit-playsinline', '');
  const inicio = Number(el.dataset.inicio) || 0, dura = Number(el.dataset.previa) || 3, ciclo = el.dataset.modo === 'ciclo';
  const pai = el.parentElement;
  if (pai) pai.dataset.previaPai = '';
  const ir = () => { try { el.currentTime = inicio; } catch {} };
  el.addEventListener('loadedmetadata', ir);
  el.addEventListener('timeupdate', () => {
    if (el.currentTime < inicio + dura) return;
    if (ciclo) ir();
    else { el.pause(); if (pai) pai.dataset.previaFim = ''; }
  });
  if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // No iPhone o autoplay pode ser recusado (poupança de bateria, dados): nesse caso
  // a prévia arranca ao primeiro toque na página.
  const aoToque = () => { removeEventListener('touchstart', aoToque); removeEventListener('pointerdown', aoToque); if (el.isConnected) el.play().catch(() => {}); };
  const tocar = () => el.play().catch(() => { addEventListener('touchstart', aoToque, { passive: true }); addEventListener('pointerdown', aoToque); });
  if (ciclo && 'IntersectionObserver' in window) {
    new IntersectionObserver(es => es.forEach(e => (e.isIntersecting ? tocar() : el.pause())), { threshold: 0.4 }).observe(el);
  } else tocar();
}
