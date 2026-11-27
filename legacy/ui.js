const paths = {
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  left: '<path d="m14 6-6 6 6 6"/>', right: '<path d="m10 6 6 6-6 6"/>',
  phone:'<rect x="7" y="2.5" width="10" height="19" rx="2.4"/><path d="M11 18.3h2"/>',
  lock:'<rect x="4.5" y="10" width="15" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  hidden:'<path d="m3 3 18 18M10 5.2c6.7-1.3 12 6.8 12 6.8a22 22 0 0 1-3.5 4.3M6.4 6.4A22 22 0 0 0 2 12s3.5 7 10 7c1.5 0 2.9-.4 4.1-1M10 10a3 3 0 0 0 4 4"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/>',
  book:'<path d="M3 4.5c3-1 6-.5 9 1.5 3-2 6-2.5 9-1.5v14c-4-.8-6.5-.2-9 1.5-2.5-1.7-5-2.3-9-1.5zm9 1.5v14"/>',
  people:'<circle cx="9" cy="8" r="3.3"/><path d="M2 20a7 7 0 0 1 14 0m.7-15a3.2 3.2 0 0 1 0 6m1.4 3a6 6 0 0 1 4 6"/>',
  user:'<circle cx="12" cy="8" r="3.5"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6.5v6l4 2"/>',
  bookmark:'<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-3.5L6 21Z"/>',
  star:'<path d="m12 1 1.9 7.4 6-4.4-4.4 6 7.5 2-7.5 2 4.4 6-6-4.4L12 23l-1.9-7.4-6 4.4 4.4-6L1 12l7.5-2-4.4-6 6 4.4Z" fill="currentColor" stroke="none"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>', check:'<path d="m4 12 5 5L20 6"/>',
  play:'<path d="m8 5 11 7-11 7Z"/>', bubble:'<path d="M21 11.5a8.5 8.5 0 0 1-9 8.5c-1.4 0-2.7-.2-4-.8L3 21l1.3-5A8 8 0 0 1 3 11.5a9 9 0 0 1 18 0Z"/>',
  heart:'<path d="M20.4 4.8a5.1 5.1 0 0 0-7.2 0L12 6l-1.2-1.2a5.1 5.1 0 0 0-7.2 7.2L12 20.4l8.4-8.4a5.1 5.1 0 0 0 0-7.2Z"/>',
  exit:'<path d="M10 4H4v16h6m3-13 5 5-5 5m-5-5h10"/>',
  aperture:'<circle cx="12" cy="12" r="9"/><path d="m7 4 4 7m8-5h-8m10 8-4-7m-1 13 4-7m-13 6h8M3 10l4 7"/>'
};
export const ico = (name, size = 20) => '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+(paths[name] || '')+'</svg>';
export const wordmark = '<span class="wordmark"><svg viewBox="0 0 42 42" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3.1"><ellipse cx="21" cy="21" rx="7.2" ry="16.4"/><ellipse cx="21" cy="21" rx="7.2" ry="16.4" transform="rotate(60 21 21)"/><ellipse cx="21" cy="21" rx="7.2" ry="16.4" transform="rotate(120 21 21)"/></g></svg>ETHNOS</span>';
export const featured = [
  { id:'fotografia', title:'O olhar <br>fotográfico.', name:'Lídia Manuel', category:'Fotografia', alt:'Fotógrafa com câmara em frente a uma parede terracota.' },
  { id:'design', title:'Cartazes <br>com voz.', name:'Dário Neto', category:'Design', alt:'Serigrafia e composição de cartazes numa oficina.' },
  { id:'cinema', title:'Cinema <br>de rua.', name:'Nuno Sebastião', category:'Cinema', alt:'Realizador no set com uma câmara de cinema.' },
  { id:'narrativa', title:'Histórias <br>do lugar.', name:'Inês Chaves', category:'Escrita', alt:'Escritora a trabalhar num caderno junto à janela.' }
];
export const esc = value => String(value).replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
export function poster(index, interactive=false) {
  const f = featured[index];
  return '<div class="poster-frame"><img class="poster-photo photo-'+f.id+'" src="/legacy/images/'+f.id+'.webp" alt="'+f.alt+'" fetchpriority="high"><div class="poster-shade"></div><div class="poster-meta"><span class="feature-tag">'+ico('star',16)+' Curso em destaque</span><span class="counter"><b>'+String(index+1).padStart(2,'0')+'</b> / 04</span></div><div class="poster-content"><span class="poster-category">'+f.category+'</span><h2>'+f.title+'</h2><span class="instructor">Com '+f.name+'</span>'+(interactive?'<a class="poster-link" href="#curso/'+f.id+'">Explorar curso '+ico('right',16)+'</a>':'')+'</div><div class="poster-controls"><button data-slide="-1" aria-label="Curso em destaque anterior">'+ico('left',18)+'</button><button data-slide="1" aria-label="Curso em destaque seguinte">'+ico('right',18)+'</button></div></div>';
}

