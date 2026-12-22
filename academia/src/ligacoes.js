// Liga os ecrãs do desenho ao servidor. Cada entrada recebe a classe
// compilada do desenho e devolve uma subclasse que troca só as acções
// simuladas (entrar, criar conta, recuperar, vídeo) pelas verdadeiras.
// O aspecto, os estados e as animações continuam os do desenho.

import { entrou, pedir, sair } from './sessao.js';
import { courses } from './routes.js';
import { VIDEOS } from './videos.js';

const fone = x => /^\s*\+?\d/.test(x) && !/[a-z@]/i.test(x);
const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const restamTexto = n => n === 1 ? 'Resta 1 tentativa.' : 'Restam ' + n + ' tentativas.';
const SO_TELEMOVEL = 'Por agora, use o número de telemóvel. O código vai por SMS.';

// Cursos sem turma: pagou, tem acesso a todas as aulas, ao seu ritmo.
// A mesma lista está em servidor/src/catalogo.js (semTurma).
export const SEM_TURMA = new Set(['escrita', 'consultoria']);

export const ligacoes = {
  FormEntrar: B => class extends B {
    constructor(p) {
      super(p);
      this.google = () => this.setState({ aviso: 'google' });
      this.entrar = async e => {
        e.preventDefault();
        const v = this.v();
        if (v.fase || v.aviso === 'bloqueio') return;
        const erroC = this.erroContacto(v.contacto), erroS = v.senha ? '' : 'Escreva a palavra-passe.';
        if (erroC || erroS) return this.setState({ erroC, erroS, aviso: '', focoC: v.focoC + (erroC ? 1 : 0), focoS: v.focoS + (erroC ? 0 : 1) });
        if (!navigator.onLine) return this.setState({ aviso: 'rede' });
        this.setState({ fase: 'entrar', aviso: '', erroC: '', erroS: '' });
        const r = await pedir('POST', '/sessao', { identificador: v.contacto, senha: v.senha }, { renovar: false });
        if (r.ok) { entrou(r.dados); this.setState({ fase: '' }); return this.props.onSucesso?.(); }
        if (r.estado === 401) return this.setState({ fase: '', restam: r.dados.restam ?? 4, senha: '', aviso: 'credenciais', focoS: v.focoS + 1 });
        if (r.estado === 423) {
          this.setState({ fase: '', senha: '', aviso: 'bloqueio', seg: r.dados.esperar || 900 });
          clearInterval(this.r);
          this.r = setInterval(() => { const g = this.v().seg - 1; if (g <= 0) { clearInterval(this.r); this.setState({ aviso: '', restam: 5 }); } else this.setState({ seg: g }); }, 1000);
          return;
        }
        this.setState({ fase: '', aviso: r.estado === 0 ? 'rede' : 'servidor' });
      };
    }
    renderVals() {
      const o = super.renderVals();
      if (this.v().aviso === 'bloqueio') o.av = { ...o.av, texto: 'Por segurança, pode tentar de novo em ' + mmss(this.v().seg) + '. Se não se lembra da palavra-passe, crie outra.' };
      return o;
    }
  },

  CriarConta: B => class extends B {
    constructor(p) {
      super(p);
      const original = this.avancar;
      const enviarCodigo = async () => {
        const v = this.v();
        const r = await pedir('POST', '/codigos', { telefone: v.contacto, finalidade: 'registo' }, { renovar: false });
        if (r.ok) return true;
        if (r.estado === 409) this.setState({ fase: '', erroC: 'Já existe uma conta com este número. Entre ou recupere o acesso.', fC: v.fC + 1 });
        else if (r.estado === 0) this.setState({ fase: '', aviso: 'rede' });
        else this.setState({ fase: '', erroC: r.dados.erro || 'Não foi possível enviar o SMS. Tente de novo.', fC: v.fC + 1 });
        return false;
      };
      const novoCodigo = aviso => async () => {
        const v = this.v();
        if (await enviarCodigo()) this.novo(aviso);
        else if (v.passo === 'codigo') this.setState({ erroCod: this.v().erroC || 'Não foi possível enviar o SMS.', erroC: '' });
      };
      this.reenviar = novoCodigo('novo');
      this.whats = novoCodigo('novo');
      this.comGoogle = () => this.setState({ aviso: 'google' });
      this.avancar = async e => {
        const v = this.v();
        if (v.fase || !['dados', 'codigo', 'senha'].includes(v.passo)) return original(e);
        e.preventDefault();
        if (v.passo === 'dados') {
          const n = v.nome.trim(), erroN = !n ? 'Escreva o seu nome.' : n.split(/\s+/).length < 2 ? 'Escreva também o apelido.' : '';
          const erroC = this.erroContacto(v.contacto) || (this.email(v.contacto) ? SO_TELEMOVEL : '');
          if (erroN || erroC) return this.setState({ erroN, erroC, aviso: '', fN: v.fN + (erroN ? 1 : 0), fC: v.fC + (erroN ? 0 : 1) });
          if (!navigator.onLine) return this.setState({ aviso: 'rede' });
          this.setState({ fase: 'enviar', aviso: '' });
          if (await enviarCodigo()) { this.ir('codigo', { codigo: '', cod: '', fCod: v.fCod + 1 }); this.contar(); }
          return;
        }
        if (v.passo === 'codigo') {
          if (v.cod === 'expirado') return;
          if (v.codigo.length < 6) return this.setState({ cod: 'errado', erroCod: 'O código tem 6 dígitos.', fCod: v.fCod + 1 });
          this.setState({ fase: 'confirmar', aviso: '' });
          const r = await pedir('POST', '/codigos/verificar', { telefone: v.contacto, codigo: v.codigo, finalidade: 'registo' }, { renovar: false });
          if (r.ok) {
            this.prova = r.dados.prova; clearInterval(this.r);
            this.setState({ fase: '', cod: 'certo', conf: true });
            this.t = setTimeout(() => this.ir('senha', {}), 700);
            return;
          }
          if (r.estado === 401) return this.setState({ fase: '', cod: 'errado', erroCod: 'Código errado. ' + restamTexto(r.dados.restantes ?? 1), fCod: v.fCod + 1 });
          if (r.estado === 410 || r.estado === 429) return this.setState({ fase: '', cod: 'expirado', erroCod: r.dados.erro, seg: 0 });
          return this.setState({ fase: '', aviso: r.estado === 0 ? 'rede' : '', erroCod: r.estado === 0 ? '' : 'Não foi possível confirmar. Tente de novo.' });
        }
        // passo «senha»: as mesmas regras do desenho, depois cria a conta.
        const f = 10 - v.senha.length;
        const erroS = !v.senha ? 'Escreva uma palavra-passe.' : f > 0 ? (f === 1 ? 'Falta 1 caractere.' : 'Faltam ' + f + ' caracteres.') : this.pessoal(v) ? 'Não use o seu nome nem o contacto.' : '';
        if (erroS) return this.setState({ erroS, fS: v.fS + 1 });
        if (!v.termos || !v.priv) return this.setState({ erroT: !v.termos && !v.priv ? 'Para criar a conta, aceite os Termos e confirme que leu a Política de privacidade.' : !v.termos ? 'Falta aceitar os Termos de uso.' : 'Falta confirmar que leu a Política de privacidade.' });
        this.setState({ fase: 'criar' });
        const r = await pedir('POST', '/contas', { nome: v.nome, senha: v.senha, prova: this.prova }, { renovar: false });
        if (r.ok) { entrou(r.dados); return this.ir('criada', { conta: true }); }
        if (r.estado === 409) return this.setState({ fase: '', aviso: 'existe' });
        if (r.estado === 401) return this.ir('dados', { codigo: '', cod: '', conf: false, erroC: r.dados.erro }, true);
        this.setState({ fase: '', erroS: r.estado === 0 ? 'Sem ligação à internet. Tente de novo.' : (r.dados.erro || 'Não foi possível criar a conta. Tente de novo.'), fS: v.fS + 1 });
      };
    }
  },

  FormRecuperar: B => class extends B {
    constructor(p) {
      super(p);
      const enviar = async () => {
        const v = this.v();
        const r = await pedir('POST', '/codigos', { telefone: v.contacto, finalidade: 'recuperar' }, { renovar: false });
        if (!r.ok) this.setState({ fase: false, erro: r.estado === 0 ? 'Sem ligação à internet. Tente de novo.' : (r.dados.erro || 'Não foi possível enviar o SMS.'), foco: v.foco + 1 });
        return r.ok;
      };
      this.reenviar = async () => { if (await enviar()) { this.setState({ codigo: '', cod: '', erro: '', reenviado: true, foco: this.v().foco + 1 }); this.contar(); } };
      this.avancar = async e => {
        e.preventDefault();
        const v = this.v(); if (v.fase) return; const foco = v.foco + 1;
        if (v.passo === 0) {
          const erro = this.erroContacto(v.contacto) || (fone(v.contacto) ? '' : SO_TELEMOVEL);
          if (erro) return this.setState({ erro, foco });
          this.setState({ fase: true });
          if (await enviar()) { this.ir(1); this.contar(); }
          return;
        }
        if (v.passo === 1) {
          if (v.cod === 'expirado') return;
          if (v.codigo.length < 6) return this.setState({ erro: 'O código tem 6 dígitos.', cod: 'errado', foco });
          this.setState({ fase: true });
          const r = await pedir('POST', '/codigos/verificar', { telefone: v.contacto, codigo: v.codigo, finalidade: 'recuperar' }, { renovar: false });
          if (r.ok) { this.prova = r.dados.prova; clearInterval(this.r); this.setState({ fase: false, cod: 'certo' }); this.t = setTimeout(() => this.ir(2), 500); return; }
          if (r.estado === 401) return this.setState({ fase: false, cod: 'errado', erro: 'Código errado. ' + restamTexto(r.dados.restantes ?? 1), foco });
          if (r.estado === 410 || r.estado === 429) return this.setState({ fase: false, cod: 'expirado', erro: r.dados.erro, seg: 0 });
          return this.setState({ fase: false, erro: r.estado === 0 ? 'Sem ligação à internet. Tente de novo.' : 'Não foi possível confirmar. Tente de novo.', foco });
        }
        const n = 10 - v.nova.length;
        if (n > 0) return this.setState({ erro: n === 1 ? 'Falta 1 caractere.' : 'Faltam ' + n + ' caracteres.', foco });
        if (v.nova !== v.repetir) return this.setState({ erroRep: 'Não é igual à primeira.' });
        this.setState({ fase: true });
        const r = await pedir('POST', '/recuperar', { prova: this.prova, senha: v.nova }, { renovar: false });
        if (r.ok) return this.ir(3);
        if (r.estado === 401) return this.ir(0, { codigo: '', cod: '', erro: 'O código já não vale. Peça um novo.' });
        this.setState({ fase: false, erro: r.estado === 0 ? 'Sem ligação à internet. Tente de novo.' : (r.dados.erro || 'Não foi possível guardar. Tente de novo.'), foco });
      };
    }
  },

  AdminEntrar: B => class extends B {
    constructor(p) {
      super(p);
      this.entrar = async () => {
        const v = this.v(), m = !/^\S+@\S+\.\S{2,}$/.test(v.mail.trim()), s = !v.senha;
        if (v.av === 'bloq' || v.fase) return;
        if (m || s) return this.setState({ av: '', er: { mail: m ? 'Escreva o e-mail completo.' : '', senha: s ? 'Escreva a palavra-passe.' : '' } });
        this.setState({ fase: 'e' });
        const r = await pedir('POST', '/admin/sessao', { identificador: v.mail, senha: v.senha }, { renovar: false });
        // Servidor com ETHNOS_ADMIN_SMS=0: entra logo, sem código.
        if (r.ok && r.dados.utilizador) { entrou(r.dados); return this.ir({ fase: '', f: 'k' }); }
        if (r.ok) { this.desafio = r.dados.desafio; return this.ir({ fase: '', f: 'c', av: '', cod: '', ce: '' }); }
        if (r.estado === 403 && r.dados.semAcesso) return this.ir({ fase: '', f: 'n' });
        if (r.estado === 401) return this.setState({ fase: '', av: 'dados', n: r.dados.restam ?? 4, senha: '' });
        if (r.estado === 423) return this.setState({ fase: '', av: 'bloq', n: 5 });
        this.setState({ fase: '', av: r.estado === 0 ? 'rede' : 'dados' });
      };
      this.mudaC = async cod => {
        this.setState({ cod, ce: '' });
        if (cod.length !== 6) return;
        const r = await pedir('POST', '/admin/sessao/codigo', { desafio: this.desafio, codigo: cod }, { renovar: false });
        if (r.ok) { entrou(r.dados); return this.ir({ f: 'k' }); }
        if (r.estado === 401 && !r.dados.restantes && /Entre/.test(r.dados.erro || '')) return this.ir({ f: 's', senha: '', av: 'sessao', er: {} });
        this.setState({ ce: 'errado' });
      };
    }
  },

  // Curso: o vídeo de prévia no topo, em vez da fotografia.
  // «Ver grátis» toca o vídeo verdadeiro da primeira aula.
  Curso: B => class extends B {
    constructor(p) {
      super(p);
      this.durG = 0;
      this.anda = () => {};
      this.videoG = el => {
        if (el === this.vg) return;
        this.vg = el;
        if (!el) return;
        el.ontimeupdate = () => this.setState({ tg: Math.floor(el.currentTime) });
        el.onloadedmetadata = () => { this.durG = Math.floor(el.duration) || 0; this.forceUpdate(); };
        el.onplay = () => this.setState({ toca: true });
        el.onpause = () => this.setState({ toca: false });
        el.onended = () => this.setState({ toca: false });
        // Aberto por um toque: pode começar já, com som.
        if (this.querTocar) { this.querTocar = false; el.play().catch(() => this.setState({ toca: false })); }
      };
      this.verG = () => {
        document.querySelectorAll('video[data-previa]').forEach(v => v.pause());
        this.querTocar = true;
        if (this.vg) { this.vg.currentTime = 0; this.vg.play().catch(() => {}); this.querTocar = false; }
        this.setState({ gr: true, tg: 0, toca: true });
      };
      this.tocarG = () => { const el = this.vg; if (!el) return; if (el.paused) el.play().catch(() => {}); else el.pause(); };
      this.fecharG = () => { if (this.vg) this.vg.pause(); this.setState({ gr: false, toca: false }); };
    }
    renderVals() {
      const o = super.renderVals();
      const slug = (courses.find(c => c.curso === this.props.curso) || courses[0]).slug, v = VIDEOS[slug];
      const t = this.v().tg || 0, d = this.durG, mmss = n => String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
      return {
        ...o, videoG: this.videoG, verG: this.verG, tocarG: this.tocarG, fecharG: this.fecharG,
        k: { ...(o.k || {}), vid: v.src + '#t=' + v.inicio, vi: v.inicio, gvid: v.src },
        comTurma: !SEM_TURMA.has(slug), semTurma: SEM_TURMA.has(slug),
        msgInsc: SEM_TURMA.has(slug) ? 'Está inscrita. Tem acesso a todas as aulas.' : 'Está inscrita na Turma A.',
        tG: mmss(t), durG: d ? mmss(d) : '--:--', pctG: d ? Math.min(100, t / d * 100) + '%' : '0%',
      };
    }
  },

  // «Sair desta conta» fecha a sessão no servidor.
  Perfil: B => class extends B {
    renderVals() { return { ...super.renderVals(), hrefEntrar: '#/sair' }; }
  },

  // Aula: vídeo verdadeiro, pedido ao servidor só para quem tem a inscrição confirmada.
  Aula: B => class extends B {
    constructor(p) {
      super(p);
      this.dur = 1082;
      this.videoEl = el => {
        if (el === this.ve) return;
        this.ve = el;
        if (!el) return;
        el.playbackRate = this.v().vel;
        el.ontimeupdate = () => this.setState({ t: el.currentTime });
        el.onloadedmetadata = () => { this.dur = Math.floor(el.duration) || 1; if (this.v().t > this.dur) el.currentTime = 0; else el.currentTime = this.v().t; this.forceUpdate(); };
        el.onplay = () => this.setState({ toca: true });
        el.onpause = () => this.setState({ toca: false });
        el.onwaiting = () => this.setState({ video: 'espera' });
        el.onplaying = () => this.setState({ video: '' });
        el.onerror = () => this.setState({ video: navigator.onLine ? 'erro' : 'rede', toca: false });
        el.onended = () => this.setState({ toca: false });
      };
      this.anda = () => {};
      this.tocar = () => { const el = this.ve; if (!el || this.v().video === 'erro') return; if (el.paused) el.play().catch(() => this.setState({ video: 'erro' })); else el.pause(); };
      this.saltar = e => { const t = Number(e.target.value); if (this.ve) this.ve.currentTime = t; this.setState({ t }); };
      this.recuar = () => { const t = Math.max(0, this.v().t - 10); if (this.ve) this.ve.currentTime = t; this.setState({ t }); };
      this.mudaVel = () => { const l = [1, 1.25, 1.5, .75], v = this.v(), vel = l[(l.indexOf(v.vel) + 1) % 4]; if (this.ve) this.ve.playbackRate = vel; this.setState({ vel }); };
      this.repor = () => { this.setState({ video: 'espera', av: '' }); this.carregar(); };
    }
    componentDidMount() { super.componentDidMount?.(); if (!this.props.estado) this.carregar(); }
    async carregar() {
      const curso = this.props.cursoId || 'etnografia', aula = this.props.aulaId || '3.2';
      this.setState({ video: 'espera', t: 0 });
      const r = await pedir('GET', '/cursos/' + encodeURIComponent(curso) + '/aulas/' + encodeURIComponent(aula));
      if (!this.montado) return;
      if (r.ok) return this.setState({ src: r.dados.aula.video, video: '' });
      if (r.estado === 403 || r.estado === 401) return this.setState({ video: 'erro', semAcesso: true });
      this.setState({ video: r.estado === 0 ? 'rede' : 'erro' });
    }
    componentWillUnmount() { super.componentWillUnmount?.(); this.montado = false; }
    renderVals() {
      const o = super.renderVals(), v = this.v(), d = this.dur;
      if (v.semAcesso) o.er = { a: 'Esta aula abre com a inscrição confirmada', b: 'Assim que a equipa confirmar o pagamento, o vídeo abre aqui.' };
      return { ...o, videoEl: this.videoEl, videoSrc: v.src || undefined, dur: d, tempo: this.h(v.t) + ' / ' + this.h(d), pct: Math.min(100, v.t / d * 100) + '%' };
    }
  },
};

export { sair };
