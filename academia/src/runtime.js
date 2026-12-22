// Motor dos componentes do desenho.
//
// Os ecrãs vêm de academia/design/*.dc.html e são convertidos por
// academia/tools/compile.mjs. Cada um é uma classe `DCLogic` (um componente
// React) com `renderVals()` e um modelo gerado que lê esses valores.

import { Component, createElement, Fragment } from 'react';
import { hrefToRoute } from './routes.js';

import { load, deps } from './generated/index.js';
import { ligacoes } from './ligacoes.js';
import { prepararPrevia } from './videos.js';

const registry = {};
const pending = {};
// Carrega um componente do desenho e todas as peças que ele usa.
export function ensure(name) {
  if (!deps[name]) return Promise.reject(new Error('Componente desconhecido: ' + name));
  return Promise.all(deps[name].map(n => registry[n] || (pending[n] ||= load[n]().then(m => (registry[n] = ligacoes[n] ? ligacoes[n](m.default) : m.default)))))
    .then(() => registry[name]);
}
export const loaded = name => (deps[name] || []).every(n => registry[n]) ? registry[name] : null;

export class DCLogic extends Component {
  renderVals() { return {}; }
  render() {
    const vals = this.renderVals() || {};
    return this.constructor.template.call(this, vals);
  }
}

const missing = new Map();
export function C(name) {
  const found = registry[name];
  if (found) return found;
  if (!missing.has(name)) {
    missing.set(name, function Missing() { return null; });
    if (typeof console !== 'undefined') console.warn('Componente do desenho em falta:', name);
  }
  return missing.get(name);
}

// Lê `a.b.c` nos valores devolvidos por renderVals().
export function g(v, path) {
  let cur = v;
  for (const k of path.split('.')) {
    if (cur == null) return undefined;
    cur = cur[k];
  }
  return cur;
}

// Valor dentro de texto ou de um atributo composto.
export const s = x => (x == null || x === false ? '' : String(x));

export const F = (...kids) => createElement(Fragment, null, ...kids);

// Converte o texto de `style` num objecto, guardando o resultado.
const cssCache = new Map();
export function css(text) {
  if (text == null || text === '') return undefined;
  if (typeof text === 'object') return text;
  const hit = cssCache.get(text);
  if (hit) return hit;
  const out = {};
  let depth = 0, quote = '', start = 0;
  const decls = [];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) { if (ch === quote) quote = ''; continue; }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '(') depth++;
    else if (ch === ')') depth--;
    else if (ch === ';' && depth === 0) { decls.push(text.slice(start, i)); start = i + 1; }
  }
  decls.push(text.slice(start));
  for (const d of decls) {
    const at = d.indexOf(':');
    if (at < 1) continue;
    const prop = d.slice(0, at).trim();
    let val = d.slice(at + 1).trim();
    if (!prop || val === '') continue;
    let important = false;
    if (/!important$/.test(val)) { important = true; val = val.replace(/\s*!important$/, ''); }
    const key = prop.startsWith('--') ? prop : prop.toLowerCase().replace(/^-ms-/, 'ms-').replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    out[key] = important ? val : val;
  }
  if (cssCache.size > 20000) cssCache.clear();
  cssCache.set(text, out);
  return out;
}

// As ligações do desenho apontam para ficheiros (Painel-desktop.dc.html).
// No site passam a ser rotas (#/painel).
export function link(href) {
  if (typeof href !== 'string') return href;
  return hrefToRoute(href) ?? href;
}

const eventRe = /^on[A-Z]/;
export function h(type, props, ...kids) {
  const clean = {};
  for (const k in props) {
    const v = props[k];
    if (v === undefined || v === null) continue;
    if (typeof type === 'string') {
      if (k === 'ref' && typeof v !== 'function' && typeof v !== 'object') continue;
      if (eventRe.test(k) && typeof v !== 'function') continue;
      if (v === false && !k.startsWith('aria-') && k !== 'value' && k !== 'defaultValue') {
        if (k === 'disabled' || k === 'readOnly' || k === 'checked' || k === 'hidden' || k === 'required' || k === 'open') clean[k] = false;
        continue;
      }
      if (k === 'href' && typeof v === 'string' && v.startsWith('#') && !v.startsWith('#/')) { clean[k] = v; continue; }
    }
    clean[k] = v;
  }
  if (type === 'video' && clean['data-previa'] && !clean.ref) clean.ref = prepararPrevia;
  return createElement(type, clean, ...kids);
}
