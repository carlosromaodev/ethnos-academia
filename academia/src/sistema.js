// Documentação viva do design system: as folhas de fundações, peças e entrega
// do desenho, abertas dentro da própria Academia em #/sistema.

import { createElement as h } from 'react';
import { Carregar, useDesign } from './lazy.js';

export const folhas = [
  ['Fundações', [['F1-Cor', 'Cor'], ['F2-Tipografia-e-espaco', 'Tipografia e espaço'], ['F3-Icones', 'Ícones'], ['F4-Movimento', 'Movimento'], ['F5-Politicas', 'Políticas']]],
  ['Peças', [['S1-Botao', 'Botão'], ['S2-Campo-e-codigo', 'Campo e código'], ['S3-Escolha-e-estado', 'Escolha e estado']]],
  ['Entrega', [['H1-Tokens', 'Tokens'], ['H2-Componentes', 'Componentes'], ['H3-Medidas', 'Medidas'], ['H4-Ecras', 'Ecrãs e rotas'], ['H5-Estados-e-prazos', 'Estados e prazos'], ['H6-Validacao', 'Validação'], ['H7-Ordem', 'Ordem de construção']]],
];

export default function Sistema({ folha }) {
  const all = folhas.flatMap(([, l]) => l);
  const actual = all.find(([id]) => id === folha) || all[0];
  const C = useDesign(actual[0]);
  return h('div', { className: 'ea-sistema' },
    h('nav', { 'aria-label': 'Folhas do design system', className: 'ea-sistema-menu' },
      h('a', { href: '#/cursos', className: 'ea-sistema-voltar' }, '← Academia'),
      ...folhas.map(([grupo, lista]) => h('div', { key: grupo, className: 'ea-sistema-grupo' },
        h('span', null, grupo),
        ...lista.map(([id, nome]) => h('a', { key: id, href: '#/sistema/' + id, 'aria-current': id === actual[0] ? 'page' : undefined }, nome))))),
    h('div', { className: 'ea-sistema-folha', tabIndex: 0, 'aria-label': actual[1] }, C ? h(C, C.defaults) : h(Carregar)));
}
