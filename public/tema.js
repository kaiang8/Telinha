// Caras E Telas — tema (claro/escuro) e paleta de cores.
// Carrega no <head>, antes de a página aparecer, para não piscar o tema errado.
// Todas as cores do visual saem daqui, calculadas a partir de duas cores:
//   principal: botões de gel, seleção, links e foco
//   destaque:  as ondas atrás dos painéis
(() => {
  'use strict';

  const PALETAS = [
    { id: 'ceu', nome: 'Céu', principal: '#1d93df', destaque: '#46b62b' },
    { id: 'oceano', nome: 'Oceano', principal: '#0b9fb0', destaque: '#2f6fe0', ceu: 196 },
    { id: 'aurora', nome: 'Aurora', principal: '#7559ee', destaque: '#22c9b6' },
    { id: 'floresta', nome: 'Floresta', principal: '#2c9b43', destaque: '#1d93df', ceu: 178 },
    { id: 'por-do-sol', nome: 'Pôr do sol', principal: '#ea7024', destaque: '#ffbf2e' },
    { id: 'sakura', nome: 'Sakura', principal: '#d9488b', destaque: '#62bff0' },
    { id: 'rubi', nome: 'Rubi', principal: '#cf2638', destaque: '#98a6b5' },
  ];
  // Datas comemorativas: o admin liga uma e todo mundo vê este visual no lugar do de cada um (o
  // resto da decoração fica no app.js). Cada data tem o fundo fixo dela, claro ou escuro.
  //   k: quanto de cor os painéis e o céu levam (1 = normal); vars: cores trocadas à mão
  const FESTAS = [
    { id: 'ano-novo', nome: 'Ano Novo', principal: '#e5b23a', destaque: '#5b6cff', ceu: 228, modo: 'escuro', k: 1.35, sobreEscuro: true },
    { id: 'carnaval', nome: 'Carnaval', principal: '#8a3ffc', destaque: '#ff3d9a', ceu: 286, modo: 'claro', k: 1.2,
      vars: { '--ceu-alto': '#b8f1ff', '--ceu': '#cdb4ff', '--ceu-fundo': '#ff9ed4', '--lateral-1': 'rgba(255, 255, 255, .86)', '--lateral-2': 'hsla(286, 95%, 95%, .74)',
        '--vidro-1': 'rgba(255, 255, 255, .86)', '--vidro-2': 'hsla(196, 95%, 95%, .72)' } },
    { id: 'pascoa', nome: 'Páscoa', principal: '#9a6ad8', destaque: '#f5a3c7', ceu: 160, modo: 'claro',
      vars: { '--lateral-1': 'hsla(300, 85%, 98%, .9)', '--lateral-2': 'hsla(300, 70%, 93%, .78)', '--vidro-1': 'hsla(48, 100%, 98%, .88)', '--vidro-2': 'hsla(48, 95%, 93%, .74)' } },
    { id: 'namorados', nome: 'Dia dos Namorados', principal: '#e0334f', destaque: '#ff8fab', ceu: 345, modo: 'claro', k: 1.15,
      vars: { '--lateral-1': 'hsla(345, 100%, 98%, .9)', '--lateral-2': 'hsla(345, 90%, 93%, .78)', '--vidro-1': 'hsla(345, 100%, 98.5%, .88)', '--vidro-2': 'hsla(345, 85%, 95%, .76)' } },
    { id: 'halloween', nome: 'Halloween', principal: '#f07318', destaque: '#8a4cf0', ceu: 272, modo: 'escuro', k: 1.6, sobreEscuro: true },
    { id: 'natal', nome: 'Natal', principal: '#1f9150', destaque: '#e2b13c', ceu: 354, modo: 'escuro', k: 1.55 },
    // Ano Novo Chinês: um tema para cada animal do zodíaco, todos no mesmo vermelho e dourado (o que
    // muda é o medalhão do animal; os enfeites ficam no app.js e no style.css)
    ...['rato', 'boi', 'tigre', 'coelho', 'dragao', 'serpente', 'cavalo', 'cabra', 'macaco', 'galo', 'cao', 'porco'].map((a) => ({
      id: `cn-${a}`, nome: 'Ano Novo Chinês', grupo: 'chines', principal: '#e9b238', destaque: '#f2c14e', ceu: 356, modo: 'escuro', k: 1, sobreEscuro: true,
      vars: {
        '--ceu-alto': '#d42320', '--ceu': '#b3121a', '--ceu-fundo': '#7a0a10', '--ceu-luz': 'rgba(255, 170, 90, .25)', '--bolha': 'transparent',
        '--lateral-1': 'rgba(150, 13, 20, .84)', '--lateral-2': 'rgba(108, 8, 14, .8)', '--vidro-1': 'rgba(142, 12, 19, .82)', '--vidro-2': 'rgba(100, 7, 12, .78)',
        '--pop-1': 'rgba(152, 16, 22, .98)', '--pop-2': 'rgba(112, 9, 15, .97)', '--sup-1': '#b8302a', '--sup-2': '#8a1219',
        '--campo-1': 'rgba(64, 3, 7, .5)', '--campo-2': 'rgba(84, 5, 10, .5)', '--hover': 'rgba(255, 214, 140, .09)',
        '--faixa': 'rgba(70, 3, 8, .22)', '--faixa-chat': 'rgba(70, 3, 8, .26)', '--palco-1': 'rgba(60, 3, 7, .3)', '--palco-2': 'rgba(50, 2, 6, .5)',
        '--borda-vidro': 'rgba(242, 193, 78, .45)', '--realce': 'rgba(255, 226, 160, .22)',
        '--linha': 'rgba(242, 193, 78, .16)', '--linha-forte': 'rgba(242, 193, 78, .3)', '--veu': 'rgba(40, 0, 4, .55)',
        '--texto-forte': '#fff7e3', '--texto': '#fbe8c8', '--suave': '#f1c99d', '--fraco': '#dca17e',
        '--p-sobre': '#5a0b0f', '--p-sobre-sombra': 'rgba(255, 240, 200, .5)', '--p-texto': '#ffd779', '--titulo-sombra': 'rgba(255, 180, 70, .4)',
        '--moldura-1': 'rgba(255, 226, 160, .3)', '--moldura-2': 'rgba(242, 193, 78, .3)', '--erro': '#ffc2c2', '--ouro': '#ffd66b',
      },
    })),
  ];
  const festaPorId = (id) => FESTAS.find((f) => f.id === id) || null;
  const PADRAO = { modo: 'claro', paleta: 'ceu', principal: '#1d93df', destaque: '#46b62b' };
  const HEX = /^#[0-9a-f]{6}$/i;

  // ---------- cores ----------
  const lim = (x, a, b) => Math.min(b, Math.max(a, x));
  const r1 = (x) => Math.round(x * 10) / 10;
  const hsl = (h, s, l) => `hsl(${r1(h)}, ${r1(lim(s, 0, 100))}%, ${r1(lim(l, 0, 100))}%)`;
  const hsla = (h, s, l, a) => `hsla(${r1(h)}, ${r1(lim(s, 0, 100))}%, ${r1(lim(l, 0, 100))}%, ${a})`;

  function paraHsl(hex) {
    const n = parseInt(hex.slice(1), 16);
    const r = ((n >> 16) & 255) / 255;
    const g = ((n >> 8) & 255) / 255;
    const b = (n & 255) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    let h = 0;
    let s = 0;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return { h, s: s * 100, l: l * 100 };
  }

  // brilho percebido (0 a 1): cores muito claras pedem texto escuro em cima
  function luminancia(hex) {
    const n = parseInt(hex.slice(1), 16);
    const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
      const x = v / 255;
      return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }

  // ---------- configuração ----------
  function validar(cfg) {
    const c = cfg && typeof cfg === 'object' ? cfg : {};
    const paleta = c.paleta === 'propria' || PALETAS.some((p) => p.id === c.paleta) ? c.paleta : PADRAO.paleta;
    return {
      modo: ['claro', 'escuro', 'auto'].includes(c.modo) ? c.modo : PADRAO.modo,
      paleta,
      principal: HEX.test(c.principal || '') ? c.principal.toLowerCase() : PADRAO.principal,
      destaque: HEX.test(c.destaque || '') ? c.destaque.toLowerCase() : PADRAO.destaque,
    };
  }

  const midiaEscura = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const ehEscuro = (cfg) => cfg.modo === 'escuro' || (cfg.modo === 'auto' && !!midiaEscura?.matches);

  // ---------- todas as cores do visual ----------
  // festa: id de uma data comemorativa ligada pelo admin (as cores dela valem no lugar da paleta)
  function gerar(entrada, festa = null) {
    const cfg = validar(entrada);
    const fe = festaPorId(festa);
    const pal = fe || (cfg.paleta === 'propria'
      ? { principal: cfg.principal, destaque: cfg.destaque }
      : PALETAS.find((p) => p.id === cfg.paleta));
    const P = paraHsl(pal.principal);
    const D = paraHsl(pal.destaque);
    const esc = fe ? fe.modo === 'escuro' : ehEscuro(cfg); // a data tem o fundo dela
    const hc = pal.ceu ?? P.h; // tom do céu
    const k = fe?.k ?? (P.s < 15 ? 0.15 : 1); // cor principal cinza: céu quase neutro
    const claroDemais = fe?.sobreEscuro ?? luminancia(pal.principal) > 0.45; // letra escura em cima do botão

    const v = {
      // gel da cor principal
      '--p1': hsl(P.h, P.s + 4, lim(P.l + 20, 0, 84)),
      '--p2': hsl(P.h, P.s, P.l),
      '--p3': hsl(P.h, P.s, lim(P.l - 10, 12, 100)),
      '--p-borda': hsl(P.h, P.s, lim(P.l - 18, 9, 100)),
      '--p-sobre': claroDemais ? '#13212e' : '#ffffff',
      '--p-sobre-sombra': claroDemais ? 'rgba(255, 255, 255, .5)' : 'rgba(0, 25, 50, .45)',
      '--p-texto': esc ? hsl(P.h, Math.min(P.s, 90), lim(Math.max(P.l, 70), 0, 82)) : hsl(P.h, Math.min(P.s, 85), lim(Math.min(P.l, 34), 22, 34)),
      '--p-suave': hsla(P.h, P.s, P.l, esc ? 0.22 : 0.13),
      '--p-anel': hsla(P.h, 90, 65, 0.35),
      '--p-brilho': hsla(P.h, P.s, P.l, esc ? 0.55 : 0.6),
      '--foco': hsl(P.h, Math.min(P.s, 90), esc ? 62 : 52),
      '--rolagem': hsla(P.h, P.s, P.l, esc ? 0.4 : 0.32),
      '--gel-topo': esc ? 'rgba(255, 255, 255, .45)' : 'rgba(255, 255, 255, .7)',
      '--gel-meio': esc ? 'rgba(255, 255, 255, .12)' : 'rgba(255, 255, 255, .2)',
      // céu
      '--ceu-alto': esc ? hsl(hc, 45 * k, 17) : hsl(hc, 85 * k, 97),
      '--ceu': esc ? hsl(hc, 52 * k, 10) : hsl(hc, 75 * k, 87),
      '--ceu-fundo': esc ? hsl(hc, 60 * k, 6) : hsl(hc, 68 * k, 71),
      '--ceu-luz': esc ? hsla(P.h, 90, 60, 0.22) : 'rgba(255, 255, 255, .95)',
      '--onda': hsla(D.h, D.s, lim(D.l, 35, 62), esc ? 0.38 : 0.6),
      '--onda-forte': hsla(D.h, D.s, lim(D.l - 8, 25, 55), esc ? 0.5 : 0.75),
      '--fita': esc ? hsla(P.h, 90, 78, 0.22) : 'rgba(255, 255, 255, .75)',
      '--bolha': esc ? 'rgba(255, 255, 255, .14)' : 'rgba(255, 255, 255, .55)',
      // vidro
      '--lateral-1': esc ? hsla(hc, 45 * k, 14, 0.8) : hsla(hc, 90 * k, 98, 0.86),
      '--lateral-2': esc ? hsla(hc, 50 * k, 9, 0.72) : hsla(hc, 85 * k, 93, 0.66),
      '--vidro-1': esc ? hsla(hc, 40 * k, 13, 0.82) : 'rgba(255, 255, 255, .82)',
      '--vidro-2': esc ? hsla(hc, 45 * k, 9, 0.76) : 'rgba(255, 255, 255, .68)',
      '--pop-1': esc ? hsla(hc, 40 * k, 16, 0.97) : 'rgba(255, 255, 255, .96)',
      '--pop-2': esc ? hsla(hc, 45 * k, 11, 0.95) : hsla(hc, 80 * k, 96, 0.92),
      '--sup-1': esc ? hsl(hc, 28 * k, 30) : '#ffffff',
      '--sup-2': esc ? hsl(hc, 34 * k, 19) : hsl(hc, 70 * k, 91),
      '--campo-1': esc ? hsla(hc, 45 * k, 5, 0.75) : hsl(hc, 70 * k, 98),
      '--campo-2': esc ? hsla(hc, 40 * k, 10, 0.75) : '#ffffff',
      '--hover': esc ? 'rgba(255, 255, 255, .07)' : 'rgba(255, 255, 255, .66)',
      '--faixa': esc ? hsla(hc, 50 * k, 6, 0.3) : hsla(hc, 80 * k, 94, 0.5),
      '--faixa-chat': esc ? hsla(hc, 45 * k, 7, 0.35) : 'rgba(255, 255, 255, .45)',
      '--palco-1': esc ? hsla(hc, 50 * k, 5, 0.25) : hsla(hc, 80 * k, 94, 0.35),
      '--palco-2': esc ? hsla(hc, 50 * k, 4, 0.45) : hsla(hc, 80 * k, 90, 0.5),
      '--cabeca-1': esc ? 'rgba(255, 255, 255, .07)' : 'rgba(255, 255, 255, .85)',
      '--cabeca-2': esc ? 'rgba(255, 255, 255, .01)' : hsla(hc, 75 * k, 94, 0.45),
      '--rodape-1': esc ? 'rgba(0, 0, 0, .12)' : hsla(hc, 75 * k, 93, 0.7),
      '--rodape-2': esc ? 'rgba(0, 0, 0, .24)' : hsla(hc, 75 * k, 89, 0.85),
      '--borda-vidro': esc ? 'rgba(255, 255, 255, .13)' : 'rgba(255, 255, 255, .95)',
      '--realce': esc ? 'rgba(255, 255, 255, .14)' : '#ffffff',
      '--linha': esc ? 'rgba(255, 255, 255, .09)' : hsla(hc, 70 * k, 33, 0.15),
      '--linha-forte': esc ? 'rgba(255, 255, 255, .17)' : hsla(hc, 70 * k, 33, 0.27),
      '--sombra-cor': esc ? 'rgba(0, 0, 0, .6)' : hsla(hc, 85 * k, 25, 0.5),
      '--sombra-campo': esc ? 'rgba(0, 0, 0, .35)' : hsla(hc, 85 * k, 25, 0.12),
      '--veu': esc ? 'rgba(0, 4, 12, .55)' : hsla(hc, 65 * k, 70, 0.35),
      '--codigo': esc ? 'rgba(255, 255, 255, .08)' : hsla(hc, 70 * k, 15, 0.06),
      '--moldura-1': esc ? 'rgba(255, 255, 255, .22)' : 'rgba(255, 255, 255, .95)',
      '--moldura-2': esc ? hsla(P.h, 90, 60, 0.22) : 'rgba(255, 255, 255, .45)',
      '--moldura-avatar': esc ? 'rgba(255, 255, 255, .85)' : '#ffffff',
      // texto
      '--texto-forte': esc ? '#ffffff' : hsl(hc, 65 * k, 14),
      '--texto': esc ? hsl(hc, 35 * k, 90) : hsl(hc, 50 * k, 20),
      '--suave': esc ? hsl(hc, 22 * k, 72) : hsl(hc, 26 * k, 40),
      '--fraco': esc ? hsl(hc, 16 * k, 58) : hsl(hc, 18 * k, 52),
      '--titulo-sombra': esc ? hsla(P.h, 90, 60, 0.35) : '#ffffff',
      // avisos (mesmo significado em toda paleta)
      '--erro': esc ? '#ff8b93' : '#c0202b',
      '--alerta': esc ? '#ffb066' : '#b0490a',
      '--ouro': esc ? '#ffcf4d' : '#b37a00',
      '--verde-texto': esc ? '#86e061' : '#2a8513',
      '--verde-faixa-1': esc ? 'rgba(120, 220, 90, .14)' : 'rgba(167, 232, 132, .32)',
      '--verde-faixa-2': esc ? 'rgba(120, 220, 90, .05)' : 'rgba(167, 232, 132, .14)',
    };
    if (fe?.vars) Object.assign(v, fe.vars);
    return { escuro: esc, cfg, festa: fe ? fe.id : '', vars: v };
  }

  // ---------- aplicar ----------
  let atual = PADRAO;
  let festaAtual = null;
  const ouvintes = [];
  function aplicar(entrada) {
    const g = gerar(entrada, festaAtual);
    const raiz = document.documentElement;
    for (const [nome, valor] of Object.entries(g.vars)) raiz.style.setProperty(nome, valor);
    raiz.dataset.tema = g.escuro ? 'escuro' : 'claro';
    if (g.festa) raiz.dataset.festa = g.festa;
    else delete raiz.dataset.festa;
    const grupo = g.festa && festaPorId(g.festa)?.grupo; // ex.: os 12 do Ano Novo Chinês dividem enfeites
    if (grupo) raiz.dataset.festaGrupo = grupo;
    else delete raiz.dataset.festaGrupo;
    raiz.style.colorScheme = g.escuro ? 'dark' : 'light';
    atual = g.cfg;
    for (const fn of ouvintes) {
      try { fn(g); } catch { /* ok */ }
    }
    return g;
  }

  function lerGuardado() {
    try { return JSON.parse(localStorage.getItem('telinha') || '{}'); } catch { return {}; }
  }
  const salvo = () => lerGuardado().aparencia;

  // a última data que o servidor mandou fica guardada: na próxima visita, as cores já abrem certas
  festaAtual = festaPorId(lerGuardado().festa)?.id || null;
  aplicar(salvo());
  function definirFesta(id) {
    const novo = festaPorId(id)?.id || null;
    if (novo === festaAtual) return false;
    festaAtual = novo;
    try { localStorage.setItem('telinha', JSON.stringify({ ...lerGuardado(), festa: novo || '' })); } catch { /* modo anônimo */ }
    aplicar(atual);
    return true;
  }
  // "Igual ao sistema": acompanha quando o Windows troca entre claro e escuro
  midiaEscura?.addEventListener?.('change', () => { if (atual.modo === 'auto') aplicar(atual); });

  window.CarasTema = Object.freeze({
    PALETAS: Object.freeze(PALETAS.map((p) => Object.freeze({ ...p }))),
    PADRAO: Object.freeze({ ...PADRAO }),
    FESTAS: Object.freeze(FESTAS.map((f) => Object.freeze({ ...f }))),
    festa: () => festaAtual,
    definirFesta,
    validar,
    gerar,
    aplicar,
    atual: () => ({ ...atual }),
    aoMudar: (fn) => { if (typeof fn === 'function') ouvintes.push(fn); },
  });
})();
