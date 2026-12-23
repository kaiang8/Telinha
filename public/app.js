'use strict';
(() => {
  // ================= Utilidades =================
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

  const ICONS = {
    hash: '<path d="M10 3 8 21M16 3l-2 18M4.5 8.5h16M3.5 15.5h16"/>',
    screen: '<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    screenOff: '<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8 21h8M12 17v4M9.5 8l5 5M14.5 8l-5 5"/>',
    vol: '<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18.5 6a8 8 0 0 1 0 12"/>',
    mute: '<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5H4z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',
    somOff: '<path d="M9 17.5V6.5l10-2v10"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="14.5" r="2.5"/><path d="M3.5 3.5l17 17"/>',
    olho: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    avisoSom: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z"/><path d="M17 8v5.5"/><path d="M17 16.6v.4"/>',
    olhoOff: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 4l16 16"/>',
    full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    tema: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 0 0 17z" fill="currentColor" stroke="none"/>',
    pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1.2-3.8 4-5.6 7.5-5.6s6.3 1.8 7.5 5.6"/>',
    replay: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/><circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none"/>',
    baixar: '<path d="M12 4v10.5"/><path d="M7.5 10.5 12 15l4.5-4.5"/><path d="M5 19.5h14"/>',
    pip: '<rect x="2.5" y="4.5" width="19" height="15" rx="2"/><rect x="12" y="11.5" width="7" height="5.5" rx="1" fill="currentColor" stroke="none"/>',
    focus: '<path d="M14 4h6v6M10 20H4v-6M20 4l-6.5 6.5M4 20l6.5-6.5"/>',
    unfocus: '<path d="M20 10h-6V4M4 14h6v6M14 10l6.5-6.5M10 14l-6.5 6.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14a6.5 6.5 0 0 1 3 6"/>',
    chat: '<path d="M4 5h16v11H10l-6 4z"/>',
    trash: '<path d="M4 7h16M9.5 7V4.5h5V7M6 7l1 13h10l1-13"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    send: '<path d="M4 12 20 4l-4 16-4-7z"/><path d="m12 13 8-9"/>',
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
    logout: '<path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M16 17l5-5-5-5M21 12H9"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>',
    vozMagica: '<rect x="6.5" y="4" width="6" height="10" rx="3"/><path d="M3.5 11.5a6 6 0 0 0 12 0M9.5 17.5V21M6.5 21h6M19 2.5v5M16.5 5h5M19.5 11v3M18 12.5h3"/>',
    micOff: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7M4 4l16 16"/>',
    fone: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4.5" height="7" rx="1.5"/><rect x="16.5" y="14" width="4.5" height="7" rx="1.5"/>',
    foneOff: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4.5" height="7" rx="1.5"/><rect x="16.5" y="14" width="4.5" height="7" rx="1.5"/><path d="M3 3l18 18"/>',
    engrenagem: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    ajuda: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .9c0 1.8-2.5 2.2-2.5 3.8"/><path d="M12 17.2h.01"/>',
    caneta: '<path d="M4 20l4.2-1 10.3-10.3a2.2 2.2 0 0 0-3.2-3.2L5 15.8 4 20z"/><path d="M13.8 7l3.2 3.2"/>',
    paleta: '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8h2.1A5.3 5.3 0 0 0 22 9.7C21.6 5.9 17.4 3 12 3z"/><circle cx="7.5" cy="11.5" r="1.2"/><circle cx="10.5" cy="7.5" r="1.2"/><circle cx="15.5" cy="7.5" r="1.2"/>',
    retry: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    janelas: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M6.5 6.5h.01M9 6.5h.01"/>',
    shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6z"/><path d="m9 12 2 2 4-4"/>',
    crown: '<path d="M3.5 8.5 8 12l4-6.5 4 6.5 4.5-3.5-1.8 10H5.3z" fill="currentColor" stroke-width="1.5"/>',
    cadeado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    cadeadoAberto: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>',
    trofeu: '<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5A3.5 3.5 0 0 1 16.5 11"/><path d="M12 14v3M8.5 20.5h7l-.8-3.5H9.3z"/>',
    termo: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    roleta: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M3.5 12h17M6 6l12 12M18 6 6 18"/><circle cx="12" cy="12" r="2" fill="currentColor"/>',
    camera: '<rect x="2.5" y="6.5" width="13" height="11" rx="2.5"/><path d="m15.5 10.5 6-3.5v10l-6-3.5z"/>',
    cameraOff: '<rect x="2.5" y="6.5" width="13" height="11" rx="2.5"/><path d="m15.5 10.5 6-3.5v10l-6-3.5zM3 3l18 18"/>',
    presente: '<path d="M4 10h16v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M3 7h18v3H3zM12 7v13"/><path d="M12 7S9.5 3 7.5 4.3 9 7 12 7zM12 7s2.5-4 4.5-2.7S15 7 12 7z"/>',
    controle: '<path d="M7 8h10a4.5 4.5 0 0 1 4.3 5.8l-1 3.3a2.4 2.4 0 0 1-4.1.9L14.5 16h-5l-1.7 2a2.4 2.4 0 0 1-4.1-.9l-1-3.3A4.5 4.5 0 0 1 7 8z"/><path d="M8 11v3M6.5 12.5h3"/><circle cx="16" cy="11.5" r=".6" fill="currentColor"/><circle cx="17.5" cy="13.5" r=".6" fill="currentColor"/>',
    lupa: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
    musica: '<path d="M9 17.5V5.5l11-2v12"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="15.5" r="2.5"/><path d="M9 9.5l11-2"/>',
    tocar: '<path d="M8 5.5v13l10.5-6.5z"/>',
    pausar: '<path d="M8.5 5.5v13M15.5 5.5v13"/>',
    pular: '<path d="M5.5 6v12l8.5-6zM18 6v12"/>',
    fila: '<path d="M4 6.5h11M4 11.5h11M4 16.5h7"/><path d="M16.5 14.5v5l4-2.5z"/>',
    jornal: '<rect x="3.5" y="4.5" width="14" height="15" rx="1.5"/><path d="M17.5 8.5h3v9a2 2 0 0 1-2 2h-1M7 8.5h7M7 12h7M7 15.5h4"/>',
    enquete: '<path d="M5 20v-8M12 20V4M19 20v-12"/><path d="M3 20.5h18"/>',
    pin: '<path d="M9 3.5h6l-.8 6.2 3.3 3.3H6.5l3.3-3.3z"/><path d="M12 13v7.5"/>',
    pencil: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m14 6 4 4"/>',
    responder: '<path d="M10 8.5 4.5 13 10 17.5"/><path d="M4.8 13H14a5.5 5.5 0 0 0 5.5-5.5V6"/>',
    megaphone: '<path d="M3 10v4h3l8 4.5v-13L6 10H3z"/><path d="M17.5 9a3.5 3.5 0 0 1 0 6"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    swap: '<path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5"/>',
    sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  };
  const MARCA = 'Caras E Telas';
  const LOGO = '<svg class="logo" viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(-9 23 24)"><rect x="5" y="10" width="36" height="27" rx="8" fill="#3db3f0"/><path d="M5 18a8 8 0 0 1 8-8h20a8 8 0 0 1 8 8v2.5q-18 5-36 0z" fill="#fff" opacity=".55"/><g class="pisca"><circle cx="16.5" cy="21.5" r="2.7" fill="#0b2a43"/><circle cx="29.5" cy="21.5" r="2.7" fill="#0b2a43"/></g><path d="M16 28q7 5 14 0" fill="none" stroke="#0b2a43" stroke-width="2.7" stroke-linecap="round"/></g><g transform="rotate(7 41 38)"><rect x="22.5" y="24.5" width="37" height="28" rx="8.5" fill="#6fcd3e" style="stroke: var(--recorte, #fff)" stroke-width="3.5"/><path d="M22.5 33a8.5 8.5 0 0 1 8.5-8.5h20a8.5 8.5 0 0 1 8.5 8.5v2.5q-18.5 5-37 0z" fill="#fff" opacity=".55"/><circle class="olho-aberto" cx="35.7" cy="35.5" r="2.7" fill="#0b2a43"/><path class="olho-piscado" d="M32.5 36.5q3.2-3 6.4 0" fill="none" stroke="#0b2a43" stroke-width="2.7" stroke-linecap="round"/><circle cx="48" cy="35.5" r="2.7" fill="#0b2a43"/><path d="M34.5 42.5q7.5 6 15 0" fill="none" stroke="#0b2a43" stroke-width="2.7" stroke-linecap="round"/><g class="brilho"><path d="M29 24.2q.9 3.9 4.8 4.8q-3.9.9-4.8 4.8q-.9-3.9-4.8-4.8q3.9-.9 4.8-4.8z" fill="#fff3a6" stroke="#f2b705" stroke-width=".8" stroke-linejoin="round"/><circle cx="29" cy="29" r="1.1" fill="#fff"/></g><path class="brilho mini" d="M23.6 34.4q.45 1.75 2.2 2.2q-1.75.45-2.2 2.2q-.45-1.75-2.2-2.2q1.75-.45 2.2-2.2z" fill="#fff8cc" stroke="#f2b705" stroke-width=".6" stroke-linejoin="round"/></g></svg>';
  const icon = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;

  // ================= Datas comemorativas: dados e desenhos =================
  // O admin liga uma data em Painel → Datas e todo mundo vê na hora: cores (tema.js), um enfeite na
  // estrela do logo, uma saudação embaixo dele e uma animação leve por cima da tela.
  const anoQueVem = () => { const d = new Date(); return d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear(); };
  const FESTA = {
    atual: '',
    info: {
      'ano-novo': { nome: 'Ano Novo', quando: '1º de janeiro', saudacao: () => `Feliz ${anoQueVem()}!`, anim: 'brilhos e fogos' },
      carnaval: { nome: 'Carnaval', quando: 'fevereiro ou março', saudacao: () => 'É Carnaval!', anim: 'confete caindo' },
      pascoa: { nome: 'Páscoa', quando: 'março ou abril', saudacao: () => 'Feliz Páscoa!', anim: 'ovinhos caindo' },
      namorados: { nome: 'Dia dos Namorados', quando: '12 de junho', saudacao: () => 'Feliz Dia dos Namorados!', anim: 'corações subindo' },
      halloween: { nome: 'Halloween', quando: '31 de outubro', saudacao: () => 'Feliz Halloween!', anim: 'morcegos e teia' },
      natal: { nome: 'Natal', quando: '25 de dezembro', saudacao: () => 'Feliz Natal!', anim: 'neve caindo' },
    },
  };
  // Ano Novo Chinês: 12 temas, um por animal (a ordem do zodiaco começa no Rato, ano de 2020)
  const ANIMAIS_CHINESES = [['rato', 'Rato'], ['boi', 'Boi'], ['tigre', 'Tigre'], ['coelho', 'Coelho'], ['dragao', 'Dragão'], ['serpente', 'Serpente'],
    ['cavalo', 'Cavalo'], ['cabra', 'Cabra'], ['macaco', 'Macaco'], ['galo', 'Galo'], ['cao', 'Cão'], ['porco', 'Porco']];
  // quando começa cada ano chinês (calendário lunar; muda todo ano)
  const ANO_NOVO_CHINES = { 2026: '02-17', 2027: '02-06', 2028: '01-26', 2029: '02-13', 2030: '02-03', 2031: '01-23', 2032: '02-11', 2033: '01-31',
    2034: '02-19', 2035: '02-08', 2036: '01-28', 2037: '02-15', 2038: '02-04', 2039: '01-24', 2040: '02-12' };
  const animalDoAno = (ano) => ANIMAIS_CHINESES[(((ano - 2020) % 12) + 12) % 12];
  const doDa = (a) => (a === 'serpente' || a === 'cabra' ? 'da' : 'do'); // "ano da Cabra", "ano do Cavalo"
  ANIMAIS_CHINESES.forEach(([a, nome], i) => {
    FESTA.info[`cn-${a}`] = { nome: `Ano Novo Chinês: ${nome}`, curto: nome, grupo: 'chines', ordem: i, quando: '', saudacao: () => `Feliz Ano ${doDa(a)} ${nome}!`, anim: 'moedas e flores caindo' };
  });
  const formaDeCoracao = (cor) => `<path d="M16 28.5C6.3 21.2 1 15 1 9 1 4.6 4.4 1.2 8.7 1.2c3 0 5.6 1.6 7.3 4.2 1.7-2.6 4.3-4.2 7.3-4.2C27.6 1.2 31 4.6 31 9c0 6-5.3 12.2-15 19.5Z" fill="${cor}"/><path d="M6.4 8.2c.8-2.1 2.4-3.2 4.3-3.1" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2" stroke-linecap="round"/>`;
  const coracao = (cor) => `<svg viewBox="0 0 32 30">${formaDeCoracao(cor)}</svg>`;
  const orelha = (x, giro) => `<g transform="translate(${x} 54) rotate(${giro})"><path d="M0 0C-11-12-11-40 0-51 11-40 11-12 0 0Z" fill="#fffdfb" stroke="#e2d3f2" stroke-width="1.6"/><path d="M0-7C-5.6-15-5.6-34 0-43 5.6-34 5.6-15 0-7Z" fill="#f7b2cf"/></g>`;
  // enfeites da estrela do logo (desenhos próprios)
  const ENFEITES = {
    natal: '<svg viewBox="0 0 66 52"><path d="M8 40C9 23 21 9 38 7.5 49 6.6 57 13 59 23l-6.5 2.4c-1.5-4.6-5.4-6.4-8.4-3.4-3.1 3.2-.8 9.6 3.6 15.6Z" fill="#d6283c"/><path d="M38 7.5C49 6.6 57 13 59 23l-6.5 2.4C51 17 46 12 38 7.5Z" fill="#a8172a" opacity=".5"/><rect x="4" y="34.5" width="50" height="13.5" rx="6.75" fill="#fff"/><path d="M9 41.2h40" stroke="#dde6ef" stroke-width="2.2" stroke-linecap="round"/><circle cx="58" cy="26.5" r="7" fill="#fff"/><circle cx="56" cy="24.5" r="2.2" fill="#e7eef6"/></svg>',
    halloween: '<svg viewBox="0 0 66 52"><ellipse cx="33" cy="43" rx="31" ry="7.5" fill="#4a2b7d" stroke="#a585e0" stroke-width="1.2"/><path d="M15 42C19 30 23.5 18.5 29 9.5c2.4-4 6.4-4.6 8.2-.8 1.5 3.2.6 6.4 4.6 8.4 3 1.5 6.4.4 8.6 2.4-4.2.2-6.4 2.4-5.4 6.6L49 42Z" fill="#6a3fb0" stroke="#b79cf0" stroke-width="1.2"/><path d="M17.5 35.5h29.6l1.9 6.5H15.5Z" fill="#f07318"/><rect x="28.5" y="34.6" width="8" height="8" rx="1.6" fill="none" stroke="#ffd24a" stroke-width="2"/></svg>',
    'ano-novo': '<svg viewBox="0 0 40 54"><defs><linearGradient id="fxCone" x1="0" x2="1"><stop offset="0" stop-color="#ffe598"/><stop offset="1" stop-color="#d59a1c"/></linearGradient><clipPath id="fxConeC"><path d="M4 47 20 8l16 39c-10 4-22 4-32 0Z"/></clipPath></defs><path d="M4 47 20 8l16 39c-10 4-22 4-32 0Z" fill="url(#fxCone)"/><g clip-path="url(#fxConeC)" stroke="#5a6cff" stroke-width="3.4" stroke-linecap="round"><path d="M2 30 34 14M2 41 38 23M8 52 40 34"/></g><circle cx="20" cy="7" r="5.5" fill="#fff"/><path d="M33 6c.5 2 1.4 2.9 3.4 3.4-2 .5-2.9 1.4-3.4 3.4-.5-2-1.4-2.9-3.4-3.4 2-.5 2.9-1.4 3.4-3.4Z" fill="#fff3c4"/></svg>',
    carnaval: `<svg viewBox="0 0 84 58"><g transform="translate(42 56)">${[[-52, '#ff3d7f'], [-26, '#ffb800'], [0, '#18c37e'], [26, '#2f8cff'], [52, '#a05cff']].map(([a, c]) => `<g transform="rotate(${a})"><path d="M0 0C-7.5-14-7.5-38 0-53 7.5-38 7.5-14 0 0Z" fill="${c}"/><path d="M0-5V-48" stroke="#fff" stroke-opacity=".55" stroke-width="1.3"/></g>`).join('')}</g></svg>`,
    pascoa: `<svg viewBox="0 0 60 56">${orelha(20, -13)}${orelha(40, 13)}</svg>`,
    namorados: `<svg viewBox="0 0 40 40"><g transform="translate(0 6) scale(.86)">${formaDeCoracao('#ff4f86')}</g><g transform="translate(23 0) scale(.5)">${formaDeCoracao('#ff94b6')}</g></svg>`,
  };
  const ENFEITE_ATRAS = new Set(['pascoa']); // atrás da estrela (as orelhas)
  // figuras da data (adesivos recortados, em public/festas): na estrela do logo, no cartão do painel
  const figura = (nome, attrs = '') => `<img src="festas/${nome}.webp" alt="" draggable="false" decoding="async"${attrs}>`;
  Object.assign(ENFEITES, { natal: figura('gorro'), pascoa: figura('orelhas'), carnaval: figura('mascara'), namorados: figura('coracao') });
  const FIGURA_DO_CARTAO = { 'ano-novo': 'tacas', carnaval: 'mascara', pascoa: 'coelho', namorados: 'cupido', halloween: 'abobora', natal: 'gorro' };
  // Ano Novo Chinês: lanterninha pendurada na estrela; no cartão do painel, o medalhão do animal
  for (const [a] of ANIMAIS_CHINESES) { ENFEITES[`cn-${a}`] = '<i class="cn-arte cn-lanterna-logo"></i>'; FIGURA_DO_CARTAO[`cn-${a}`] = `cn-${a}`; }

  const CORES = ['#ffb23f', '#ff9a76', '#ff6b81', '#f78fd3', '#c39bff', '#9fa8ff', '#6cc6ff', '#4fe0d0', '#43d9a3', '#c3e86b'];

  const QUALIDADES = {
    '720p30': { label: '720p · 30 fps', w: 1280, h: 720, fps: 30, br: 3000000, hint: 'motion' },
    '1080p30': { label: '1080p · 30 fps', w: 1920, h: 1080, fps: 30, br: 6000000, hint: 'motion' },
    '1080p60': { label: '1080p · 60 fps (jogos)', w: 1920, h: 1080, fps: 60, br: 12000000, hint: 'motion' },
    '1440p60': { label: '1440p · 60 fps (jogos, internet boa)', w: 2560, h: 1440, fps: 60, br: 20000000, hint: 'motion' },
    '2160p60': { label: '4K · 60 fps (internet muito boa)', w: 3840, h: 2160, fps: 60, br: 35000000, hint: 'motion' },
    // a captura de tela costuma parar em 60 fps: a sua tela mostra quantos quadros ela pegou de verdade
    '1080p120': { label: '1080p · 120 fps (experimental, só no programa)', w: 1920, h: 1080, fps: 120, br: 18000000, hint: 'motion', programa: true },
    texto: { label: 'Texto nítido · 15 fps', w: 1920, h: 1080, fps: 15, br: 3000000, hint: 'detail' },
  };

  function lerSalvo() {
    try { return JSON.parse(localStorage.getItem('telinha') || '{}'); } catch { return {}; }
  }
  function salvar(patch) {
    try { localStorage.setItem('telinha', JSON.stringify({ ...lerSalvo(), ...patch })); } catch { /* modo anônimo */ }
  }
  const salvo = lerSalvo();
  // Identificador deste navegador (ajuda o admin a banir/silenciar a pessoa certa)
  if (!/^[a-z0-9]{8,40}$/i.test(salvo.device || '')) {
    salvo.device = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 20);
    salvar({ device: salvo.device });
  }

  // ================= Estado =================
  // o repetidor (SFU) entra em S.out com este id; SFUX guarda o resto do estado dele
  const SFU_ID = '__sfu__';
  const SFUX = { publicando: null, sess: '', pausa: 0, diretos: new Set(), semSfu: new Map() }; // semSfu: quem transmite -> até quando pedir o direto
  const S = {
    token: null, myId: null, myName: '', myColor: CORES[0], password: '',
    serverName: MARCA, channels: [], messages: {}, users: [], iceServers: [],
    view: salvo.view || null, sala: null, live: false, localStream: null,
    quality: QUALIDADES[salvo.quality] && (!QUALIDADES[salvo.quality].programa || window.carasETelas?.programa) ? salvo.quality : '1080p30',
    prioridade: ['equilibrio', 'nitidez', 'fluidez'].includes(salvo.prioridade) ? salvo.prioridade : 'equilibrio',
    // somV 2: todo mundo volta uma vez para o modo sem eco (o "PC inteiro" ficou salvo em muitos navegadores)
    som: salvo.somV === 2 && ['janela', 'pc', 'nenhum'].includes(salvo.som) ? salvo.som : 'janela',
    upload: ['auto', '5', '10', '20', '50', '100'].includes(String(salvo.upload)) ? String(salvo.upload) : 'auto',
    evitarEco: false, // pausa o som das outras transmissões enquanto mando o som do PC inteiro
    out: new Map(), // quem está me assistindo: viewerId -> conexão
    sfuVer: new Set(), // quem está me assistindo pelo repetidor (a conexão é S.out[SFU_ID])
    sfu: false, // o repetidor da Cloudflare está ligado no servidor
    inc: new Map(), // quem eu estou assistindo: sharerId -> conexão
    // parar de assistir: quem eu parei de ver (com "assistir sozinho") ou quem eu escolhi ver (sem)
    naoVer: new Set(), querVer: new Set(),
    tries: new Map(), tiles: new Map(),
    volEnvio: typeof salvo.volEnvio === 'number' ? Math.min(2, Math.max(0, salvo.volEnvio)) : 1,
    envio: null, sendStream: null,
    unread: new Set(), typing: new Map(), collapsed: {},
    mencoes: new Set(), // canais onde mencionaram você (marquinha "@")
    modo: 'servidor', // 'servidor' ou 'dm' (a aba das mensagens privadas, no ícone acima do CT)
    dms: [], // minhas conversas privadas: { id, com, ultima, de }
    dmCanais: new Map(), // id -> canal de mentira da conversa
    dmNaoLidas: new Set(),
    ultimoCanal: null, // para voltar ao servidor no mesmo canal
    apagadas: new Set(), // mensagens apagadas (quem respondeu a elas mostra "mensagem apagada")
    resposta: null, // { ch, id, pos, rotulo, texto }: respondendo a uma mensagem
    editando: null, // { id, ch, pos, rascunho, original }: editando uma mensagem minha
    showMembers: salvo.showMembers !== false, showSalaChat: salvo.showSalaChat !== false,
    usarPolling: !!salvo.polling, sseWatch: null,
    isAdmin: false, adminPassword: salvo.adminPassword || '', mutedUntil: 0, locked: false, kicked: null,
    focus: null, es: null, started: false, rejoinTimer: null, lastTypingSent: 0, unseen: 0, stick: true,
  };

  if (salvo.somV !== 2) salvar({ som: 'janela', somV: 2 });

  // ================= Programa para Windows =================
  // Dentro do programa, o site ganha atalhos globais e o som do PC sem eco
  // (o programa tira da captura tudo o que ele mesmo toca).
  const PROGRAMA = (() => {
    try {
      const p = window.carasETelas;
      return p && p.programa === true && typeof p.atalhos === 'function' ? p : null;
    } catch {
      return null;
    }
  })();
  const NO_WINDOWS = /Windows/i.test(navigator.userAgent);
  const LINK_PROGRAMA = '/baixar';
  if (PROGRAMA && S.som === 'janela') S.som = 'pc';
  // conversa privada: um "canal" de mentira com o nome da outra pessoa (só existe na página)
  const chan = (id) => S.channels.find((c) => c.id === id) || (S.dmCanais?.get(id) ?? null);
  const textChannels = () => S.channels.filter((c) => c.type === 'text');
  const salas = () => S.channels.filter((c) => c.type === 'sala');
  const userById = (id) => S.users.find((u) => u.id === id);
  const initial = (name) => (Array.from(String(name || '?').trim())[0] || '?');
  const coroa = (u) => (u.admin ? `<span class="crown" title="Admin">${icon('crown')}</span>` : '');
  // avatar: a foto ou o GIF da pessoa (se tiver) por cima da letra; o.animar = GIF se mexendo (cartão)
  const avatar = (u, extra = '', o = {}) => {
    const dot = extra.includes('dotted') ? '<span class="dot"></span>' : '';
    const e = o.estilo !== undefined ? o.estilo : (u.pid && S.perfis?.[u.pid]?.estilo) || null;
    if (e?.av && u.pid) {
      const mexe = o.animar && !document.body.classList.contains('leve');
      const gif = e.avp ? urlImgPerfil(u.pid, 'av', e.av) : '';
      const src = e.avp && !mexe ? urlImgPerfil(u.pid, 'avp', e.avp) : urlImgPerfil(u.pid, 'av', e.av);
      return `<div class="avatar com-foto ${extra}" style="background:${esc(u.color)}">${esc(initial(u.name))}<img src="${src}" alt="" decoding="async" draggable="false"${gif && !mexe ? ` data-gif="${gif}"` : ''}>${dot}</div>`;
    }
    return `<div class="avatar ${extra}" style="background:${esc(u.color)}">${esc(initial(u.name))}${dot}</div>`;
  };

  const ACOES = {}; // ações montadas na inicialização e usadas em outros lugares (ex.: sair do servidor)
  function toast(msg, ms = 3500, acao = null) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.toggle('com-acao', !!acao);
    if (acao) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'link-btn toast-acao';
      b.textContent = acao.texto;
      b.addEventListener('click', () => { t.classList.remove('show'); acao.fazer(); });
      t.append(' ', b);
    }
    t.classList.add('show');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => t.classList.remove('show'), ms);
  }

  // Sons curtinhos (gerados na hora, sem arquivos)
  let actx;
  function blip(kind) {
    try {
      actx ||= new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      if (kind === 'join' || kind === 'leave') return entradaSaida(kind === 'join');
      const notas = { live: [659, 880, 1047], msg: [988, 1319] }[kind];
      const t0 = actx.currentTime + 0.01;
      notas.forEach((f, i) => {
        const o = actx.createOscillator();
        const g = actx.createGain();
        const t = t0 + i * 0.09;
        o.type = 'sine';
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.07, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        o.connect(g).connect(actx.destination);
        o.start(t);
        o.stop(t + 0.2);
      });
    } catch { /* sem áudio, sem problema */ }
  }

  // alguém entrou na sala: primeiro sempre o aviso padrão (para ninguém achar que o som é do próprio
  // computador) e, logo depois que ele acaba, o som que a pessoa escolheu (de 1 a 10 s), se tiver.
  // Quem desligou os sons do soundboard, ou está com a sala mutada, ouve só o aviso.
  let somDeEntradaTocando = null;
  function somDeEntrada(pid) {
    blip('join');
    const v = pid && S.perfis?.[pid]?.som;
    if (!v || !SB.ouvir || VOZ.surdo) return;
    // volume: o que o dono escolheu × o geral dos sons × (para os outros) o seu ajuste dos sons de
    // entrada × o volume dos sons daquela pessoa ("Volume da voz e dos sons")
    const eu = pid === S.myPid;
    const uid = S.users.find((x) => x.pid === pid)?.id;
    const pessoa = uid && !eu ? volumeDosEfeitos(uid) : { v: 1, mudo: false };
    const vol = SB.volume * (S.perfis[pid].somVol || 1) * (eu ? 1 : VOL_ENTRADA) * pessoa.v;
    if (pessoa.mudo || vol <= 0) return;
    try { somDeEntradaTocando?.pause(); } catch { /* já parou */ }
    const a = new Audio(`/som-entrada/${encodeURIComponent(pid)}?v=${v}`);
    a.preload = 'auto';
    a.volume = Math.max(0, Math.min(1, vol));
    somDeEntradaTocando = a;
    setTimeout(() => {
      if (somDeEntradaTocando !== a) return; // outra pessoa entrou logo em seguida
      const corte = setTimeout(() => a.pause(), 10200);
      a.play().catch(() => clearTimeout(corte));
    }, 900);
  }
  // alguém entrou ou saiu da sala: três notas claras, subindo ao entrar e descendo ao sair
  // (timbre brilhante com uma oitava em cima, e a última nota soa mais, para dar para perceber)
  function entradaSaida(entrou) {
    const notas = entrou ? [659.3, 880, 1318.5] : [1318.5, 880, 587.3];
    const t0 = actx.currentTime + 0.01;
    notas.forEach((f, i) => {
      const t = t0 + i * 0.11;
      const fim = i === notas.length - 1 ? 0.6 : 0.28;
      for (const [tipo, mult, vol] of [['triangle', 1, 0.22], ['sine', 2, 0.06]]) {
        const o = actx.createOscillator();
        const g = actx.createGain();
        o.type = tipo;
        o.frequency.value = f * mult;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + fim);
        o.connect(g).connect(actx.destination);
        o.start(t);
        o.stop(t + fim + 0.05);
      }
    });
  }

  // ================= API =================
  async function api(path, body = {}) {
    const r = await fetch('/api/' + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, token: S.token }),
    });
    let j = {};
    try { j = await r.json(); } catch { /* vazio */ }
    if (r.status === 401) {
      if (j.kicked) foiExpulso(j.kicked);
      else agendarReentrada();
    }
    if (!r.ok) {
      const err = new Error(j.error || `Erro ${r.status}`);
      err.data = j;
      throw err;
    }
    return j;
  }

  // ================= Login =================
  function initLogin() {
    $('#loginLogo').innerHTML = LOGO;
    if (location.protocol === 'file:') {
      // Abriram o index.html direto da pasta: sem o servidor nada funciona
      $('#loginForm').innerHTML = `<div class="login-logo">${LOGO}</div>
        <h1>Quase lá!</h1>
        <p class="muted">Você abriu o arquivo direto da pasta. O Caras E Telas precisa ser aberto <b>pelo servidor</b>:</p>
        <ol class="steps">
          <li>Feche esta aba.</li>
          <li>Na pasta do projeto (onde está o <code>server.js</code>), dê dois cliques em <b>iniciar.bat</b>.<br><span class="muted small">No Mac ou no Linux, rode <code>node server.js</code> num terminal dentro da pasta.</span></li>
          <li>Deixe a janela preta aberta. O navegador abre sozinho em <b>http://localhost:3000</b>.</li>
        </ol>`;
      return;
    }
    S.myColor = CORES.includes(salvo.color) ? salvo.color : CORES[Math.floor(Math.random() * CORES.length)];
    renderColorPicker();
    $('#loginPrograma').hidden = !!PROGRAMA || !NO_WINDOWS;
    let aviso = '';
    let semAuto = false;
    try {
      aviso = sessionStorage.getItem('telinha-aviso') || '';
      semAuto = !!sessionStorage.getItem('telinha-sem-auto');
      sessionStorage.removeItem('telinha-aviso');
      sessionStorage.removeItem('telinha-sem-auto');
    } catch { /* ok */ }
    if (aviso) $('#loginError').textContent = aviso;
    $('#nameInput').value = salvo.name || '';
    travarNome();
    $('#codigoToggle').addEventListener('click', () => mostrarCodigo($('#codigoField').hidden));
    $('#adminToggle').addEventListener('click', () => {
      $('#adminField').hidden = !$('#adminField').hidden;
      $('#adminToggle').textContent = $('#adminField').hidden ? 'Sou admin' : 'Entrar sem ser admin';
      if (!$('#adminField').hidden) $('#adminInput').focus();
      else $('#adminInput').value = '';
    });

    fetch('/api/config')
      .then((r) => r.json())
      .then((cfg) => {
        mostrarVersao(cfg.programa, cfg.build);
        conferirBuild(cfg.build);
        S.serverName = cfg.serverName;
        aplicarFesta(cfg.festa);
        if (cfg.serverName && cfg.serverName !== MARCA) $('#loginSub').textContent = `Entre em ${cfg.serverName} para conversar e assistir junto com a galera.`;
        if (FESTA.atual) $('#loginSub').textContent = `${FESTA.info[FESTA.atual].saudacao()} ${$('#loginSub').textContent}`;
        $('#passField').hidden = !cfg.needsPassword;
        if (cfg.locked) $('#loginSub').textContent = 'O servidor está trancado agora: só admins conseguem entrar.';
        if (!semAuto && pedidoSalvo() && !perfilSalvo()) {
          mostrarEspera(pedidoSalvo().nome);
          entrar(pedidoSalvo().nome, S.myColor, salvo.password || '', true);
        } else if (!semAuto && salvo.name && (lembreteAdmin() || salvo.adminPassword || !cfg.needsPassword || salvo.password)) {
          entrar(salvo.name, S.myColor, salvo.password || '', true, salvo.adminPassword || '');
        } else {
          $('#nameInput').focus();
        }
      })
      .catch(() => { $('#loginError').textContent = 'Não consegui falar com o servidor. A janela do servidor (iniciar.bat) está aberta?'; });

    $('#loginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const codigo = $('#codigoField').hidden ? '' : $('#codigoInput').value.trim();
      entrar($('#nameInput').value.trim(), S.myColor, $('#passInput').value, false, $('#adminInput').value, codigo);
    });
  }

  function renderColorPicker() {
    $('#colorPicker').innerHTML = CORES.map((c) => `<button type="button" data-color="${c}" style="background:${c}" aria-label="Cor ${c}" aria-pressed="${c === S.myColor}"></button>`).join('');
  }
  $('#colorPicker').addEventListener('click', (e) => {
    const b = e.target.closest('[data-color]');
    if (!b) return;
    S.myColor = b.dataset.color;
    renderColorPicker();
  });

  // Perfil: a chave que faz este aparelho entrar sempre com o mesmo nome (o servidor só guarda o resumo)
  function perfilSalvo() {
    const p = lerSalvo().perfil;
    return p && typeof p.id === 'string' && typeof p.chave === 'string' ? p : null;
  }
  function travarNome() {
    const p = perfilSalvo();
    const comCodigo = !$('#codigoField').hidden;
    $('#nameInput').readOnly = !!p;
    $('#nameInput').required = !comCodigo;
    $('#nomeField').hidden = comCodigo;
    $('#nomeDica').hidden = !p || comCodigo;
    $('#nomeDica').textContent = 'Este é o seu nome neste servidor. Para trocar, entre e clique nele, embaixo à esquerda.';
    $('#codigoToggle').hidden = !!p && !comCodigo;
    $('#codigoToggle').textContent = comCodigo ? 'Entrar com o apelido' : 'Já tenho um nome (entrar com código)';
  }
  function mostrarCodigo(sim) {
    $('#codigoField').hidden = !sim;
    travarNome();
    if (sim) $('#codigoInput').focus();
  }

  // Aparelho lembrado como admin: a chave fica só aqui; o servidor guarda apenas o resumo dela
  function lembreteAdmin() {
    const l = lerSalvo().lembreteAdmin;
    return l && typeof l.token === 'string' && typeof l.id === 'string' ? l : null;
  }
  function esquecerEsteAparelho() {
    const l = lembreteAdmin();
    salvar({ lembreteAdmin: null, adminPassword: '' });
    S.adminPassword = '';
    if (l && S.token) api('esquecer-lembrete', { token: l.token }).catch(() => {});
  }
  // Nome novo esperando aprovação de um admin
  const ESPERA = { timer: 0 };
  function pedidoSalvo() {
    const p = lerSalvo().pedido;
    return p && typeof p.id === 'string' && typeof p.segredo === 'string' ? p : null;
  }
  function mostrarEspera(nome) {
    const caixa = $('#loginEspera');
    caixa.hidden = !nome;
    $('#loginForm').classList.toggle('esperando', !!nome);
    if (!nome) { clearTimeout(ESPERA.timer); $('#loginBtn').disabled = false; return; }
    $('#loginEsperaTexto').innerHTML = `⏳ Pedido enviado! O nome <b>${esc(nome)}</b> é novo e precisa ser aprovado por um admin. Pode deixar esta página aberta: assim que aprovarem, você entra sozinho.`;
    $('#loginBtn').disabled = true;
    $('#loginError').textContent = '';
  }
  $('#loginEsperaCancelar').addEventListener('click', async () => {
    const p = pedidoSalvo();
    clearTimeout(ESPERA.timer);
    salvar({ pedido: null });
    mostrarEspera(null);
    if (p) fetch('/api/join', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pedido: p, cancelar: true, password: lerSalvo().password || '', device: salvo.device }) }).catch(() => {});
  });
  let tentativasDeEntrada = 0;
  async function entrar(name, color, password, auto, adminPassword = '', codigo = '') {
    if (!name && !codigo) return;
    const btn = $('#loginBtn');
    btn.disabled = true;
    $('#loginError').textContent = '';
    if (!auto) tentativasDeEntrada = 0;
    try {
      const lembrete = !adminPassword ? lembreteAdmin() : null;
      const r = await fetch('/api/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name, color, password, adminPassword, lembrete: lembrete?.token, device: salvo.device,
          ...(codigo ? { codigo } : { perfil: perfilSalvo() || undefined, pedido: !perfilSalvo() ? pedidoSalvo() || undefined : undefined }),
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.status === 202 && j.pendente) {
        // nome novo: espera um admin aprovar (a página pergunta sozinha de tempos em tempos)
        if (j.pendente.segredo) salvar({ pedido: { id: j.pendente.id, segredo: j.pendente.segredo, nome: j.pendente.nome } });
        salvar({ name, color, password });
        mostrarEspera(j.pendente.nome);
        clearTimeout(ESPERA.timer);
        ESPERA.timer = setTimeout(() => entrar(name, color, password, true, adminPassword), 6000);
        return;
      }
      if (!r.ok) {
        const err = new Error(j.error || 'Erro ao entrar');
        err.status = r.status;
        err.campo = j.campo;
        throw err;
      }
      if (pedidoSalvo()) salvar({ pedido: null });
      mostrarEspera(null);
      // o nome e a cor vêm do perfil (é sempre o mesmo nome)
      if (j.perfil?.id) {
        if (j.perfil.chave) salvar({ perfil: { id: j.perfil.id, chave: j.perfil.chave } });
        S.myPid = j.perfil.id;
        name = j.perfil.nome;
        color = j.perfil.cor;
      }
      S.token = j.token;
      S.myId = j.id;
      S.myName = name;
      S.myColor = color;
      S.password = password;
      S.kicked = null;
      tentativasDeEntrada = 0;
      // a senha de admin nunca fica guardada: o aparelho passa a ser lembrado por uma chave
      const patch = { name, color, password, adminPassword: '' };
      if (j.lembrete?.id && j.lembrete?.token) patch.lembreteAdmin = j.lembrete;
      salvar(patch);
      // sem chave (não deu para lembrar), a senha fica só na memória, para reconectar
      S.adminPassword = j.admin && !j.lembrete && !j.lembreteId ? adminPassword : '';
      btn.textContent = 'Conectando…';
      conectar();
    } catch (e) {
      // servidor acordando ou atualizando: tenta de novo sozinho, sem perder nada
      if (auto && (e instanceof TypeError || e.status >= 500) && tentativasDeEntrada < 40) {
        tentativasDeEntrada++;
        $('#loginError').textContent = 'O servidor está acordando. Tentando de novo…';
        setTimeout(() => entrar(name, color, password, true, adminPassword), 3000);
        return;
      }
      if (e.campo === 'pedido') {
        salvar({ pedido: null });
        mostrarEspera(null);
      } else if (e.campo === 'perfil') {
        // o aparelho foi esquecido: volta a escolher nome (ou a usar um código)
        salvar({ perfil: null });
        travarNome();
        if (auto && !entrar.semPerfil) { entrar.semPerfil = true; return entrar(name, color, password, true, adminPassword); }
      } else if (e.campo === 'nome' || e.campo === 'codigo') {
        mostrarCodigo(true);
      } else if (e.campo === 'admin' || e.campo === 'lembrete') {
        salvar({ adminPassword: '', ...(e.campo === 'lembrete' ? { lembreteAdmin: null } : {}) });
        $('#adminField').hidden = false;
        $('#adminToggle').textContent = 'Entrar sem ser admin';
      } else if (e.status === 403) salvar({ password: '' });
      $('#nameInput').value = name;
      $('#loginError').textContent = e instanceof TypeError
        ? 'Não consegui falar com o servidor. A janela do servidor (iniciar.bat) está aberta?'
        : e.message;
      if (auto) $('#nameInput').focus();
      btn.disabled = false;
    }
  }

  // ================= Conexão em tempo real =================
  // Tenta SSE (eventos do servidor). Se nada chegar em alguns segundos — alguns túneis
  // e proxies seguram esse tipo de conexão — troca sozinho para long-polling.
  function conectar() {
    if (S.es) { S.es.close(); S.es = null; }
    clearTimeout(S.sseWatch);
    if (S.usarPolling) return iniciarPolling();
    const es = new EventSource('/api/events?token=' + encodeURIComponent(S.token));
    S.es = es;
    let recebeu = false;
    es.onmessage = (e) => {
      recebeu = true;
      let m;
      try { m = JSON.parse(e.data); } catch { return; }
      tratar(m);
    };
    es.onopen = () => { $('#connBanner').hidden = true; };
    es.onerror = () => {
      if (S.started) $('#connBanner').hidden = false;
      if (es.readyState === EventSource.CLOSED && S.es === es) agendarReentrada();
    };
    S.sseWatch = setTimeout(() => {
      if (!recebeu && S.es === es) {
        console.info('Eventos em tempo real bloqueados no caminho; usando long-polling.');
        es.close();
        S.es = null;
        S.usarPolling = true;
        salvar({ polling: true });
        iniciarPolling();
      }
    }, 8000);
  }

  async function iniciarPolling() {
    const token = S.token;
    let init = true;
    while (S.token === token) {
      try {
        const r = await fetch(`/api/poll?token=${encodeURIComponent(token)}${init ? '&init=1' : ''}`, { cache: 'no-store' });
        if (S.token !== token) return;
        if (r.status === 401) {
          const j = await r.json().catch(() => ({}));
          return j.kicked ? foiExpulso(j.kicked) : agendarReentrada();
        }
        if (!r.ok) throw new Error(r.status);
        const j = await r.json();
        init = false;
        $('#connBanner').hidden = true;
        for (const ev of j.events || []) tratar(ev);
      } catch {
        if (S.token !== token) return;
        if (S.started) $('#connBanner').hidden = false;
        init = true;
        await new Promise((ok) => setTimeout(ok, 2000));
      }
    }
  }

  // Um sinal de vida a cada 4 minutos (alguns serviços grátis "dormem" sem tráfego)
  setInterval(() => { if (S.token && S.started) api('ping').catch(() => {}); }, 4 * 60e3);

  function agendarReentrada() {
    if (S.rejoinTimer || S.kicked || !S.token) return;
    S.rejoinTimer = setTimeout(reentrar, 1500);
  }
  async function reentrar() {
    try {
      const r = await fetch('/api/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: S.myName, color: S.myColor, password: S.password, adminPassword: S.adminPassword,
          lembrete: !S.adminPassword && S.isAdmin ? lembreteAdmin()?.token : undefined, device: salvo.device,
          perfil: perfilSalvo() || undefined,
        }),
      });
      if (S.kicked) return;
      if (r.status === 409) {
        // o nome é de outra pessoa e este aparelho não é mais reconhecido: volta para a entrada
        const j = await r.json().catch(() => ({}));
        try { sessionStorage.setItem('telinha-aviso', j.error || 'Entre de novo.'); sessionStorage.setItem('telinha-sem-auto', '1'); } catch { /* ok */ }
        S.saindoDeVez = true;
        location.reload();
        return;
      }
      if (r.status === 403) {
        const j = await r.json().catch(() => ({}));
        if (j.banned) return foiExpulso({ banned: true, reason: '' });
        if (j.campo === 'perfil') {
          salvar({ perfil: null });
          S.rejoinTimer = null;
          return reentrar(); // tenta pelo nome (o mesmo aparelho continua reconhecido)
        }
        if (j.campo === 'admin' || j.campo === 'lembrete') {
          S.adminPassword = '';
          S.isAdmin = false;
          salvar({ adminPassword: '', lembreteAdmin: null });
          S.rejoinTimer = null;
          toast('Este aparelho não é mais lembrado como admin. Para voltar, use .admin <senha>.', 8000);
          return reentrar();
        }
        salvar({ password: '' });
        S.saindoDeVez = true;
        location.reload();
        return;
      }
      if (r.status === 423) { S.rejoinTimer = null; return foiExpulso({ locked: true }); }
      if (!r.ok) throw new Error();
      const j = await r.json();
      S.rejoinTimer = null;
      for (const id of [...S.inc.keys()]) fecharInc(id);
      for (const id of [...S.out.keys()]) fecharOut(id);
      S.token = j.token;
      S.myId = j.id;
      if (j.perfil?.id) {
        if (j.perfil.chave) salvar({ perfil: { id: j.perfil.id, chave: j.perfil.chave } });
        S.myPid = j.perfil.id;
      }
      conectar();
    } catch {
      S.rejoinTimer = setTimeout(reentrar, 3000);
    }
  }

  function tratar(m) {
    switch (m.type) {
      case 'init': return onInit(m);
      case 'presence': return onPresence(m.users);
      case 'msg': return onMsg(m.msg);
      case 'perfil': return onPerfil(m);
      case 'ice': return onIce(m.iceServers);
      case 'visto': if (S.perfis?.[m.id]) S.perfis[m.id].visto = m.visto; return;
      case 'typing': return onTyping(m);
      case 'channels': return onChannels(m.channels);
      case 'signal': return onSignal(m.from, m.data);
      case 'msg-delete': return onMsgDelete(m);
      case 'msg-edit': return onMsgEdit(m);
      case 'fixadas': return onFixadas(m);
      case 'enquete': return onEnquete(m);
      case 'x1': return onX1(m);
      case 'termo': return termoAtualizar(m);
      case 'bolao-voto': return onBolaoVoto(m);
      case 'bolao-venc': return onBolaoVencedor(m);
      case 'bolao-prazo': return onBolaoPrazo(m);
      case 'bolao-participantes': return onBolaoParticipantes(m);
      case 'bolao-mudou': return onBolaoMudou(m);
      case 'lance': return toast(`${m.nome || 'Alguém'} salvou um lance da sua tela 🎬`, 5000);
      case 'clear': return onClear(m);
      case 'settings': return onSettings(m);
      case 'announce': return mostrarAviso(m);
      case 'kicked': return foiExpulso(m);
      case 'muted': return onMuted(m);
      case 'force': return onForce(m);
      case 'role': return onRole(m);
      case 'renamed': return onRenamed(m);
      case 'sb': return onSomTocado(m);
      case 'bot': return aoEstadoDoBot(m);
      case 'tinta': return onTinta(m);
      case 'emote': return onEmote(m);
      case 'recarregar':
        toast(m.texto || 'Recarregando…', 4000);
        return setTimeout(() => location.reload(), 1500);
      case 'pedidos':
        S.pedidosN = m.n;
        return atualizarPainel();
      case 'avisoAdmin':
        toast(m.texto, 10000);
        if (P.aberto && P.aba === 'problemas') carregarProblemas();
        return atualizarPainel();
    }
  }

  async function onInit(m) {
    conferirVersaoDoPrograma(m.programa);
    conferirBuild(m.build);
    if (m.programa && `v${m.programa}` !== VERSAO.texto && !PROGRAMA) mostrarVersao(m.programa, m.build);
    S.myId = m.me.id;
    S.isAdmin = !!m.me.admin;
    S.mutedUntil = m.muted || 0;
    S.locked = !!m.locked;
    S.serverName = m.serverName;
    S.termo = m.termo || null;
    S.premios = m.premios || null;
    S.sfu = m.sfu === true;
    prepararCoresDoFut();
    aplicarFesta(m.festa);
    S.channels = m.channels;
    S.messages = m.messages || {};
    S.fixadas = m.fixadas || {};
    S.dms = Array.isArray(m.dms) ? m.dms : [];
    for (const d of S.dms) registrarDm(d);
    S.dmNaoLidas = new Set(S.dms.filter((d) => d.de && d.de !== S.myPid && d.ultima > (DM_VISTO[d.id] || 0)).map((d) => d.id));
    if (S.modo === 'dm' && !chan(S.view)) S.modo = 'servidor';
    if (chan(S.view)?.dm) setTimeout(() => abrirDm(S.view), 0); // reconectou: busca a conversa de novo
    setTimeout(() => {
      ligarJogando();
      if (JG.mostrar && JG.atual) api('jogando', { nome: JG.atual }).catch(() => {}); // reconectou: o servidor esqueceu
    }, 0);
    S.antigas = m.antigas || {}; // canal -> posição de onde começam as mais antigas (0: não tem)
    S.perfis = m.perfis || {};
    garantirFontes();
    if (m.me?.pid) S.myPid = m.me.pid;
    S.iceServers = m.iceServers || [];
    S.users = m.users;
    if (S.sala && !chan(S.sala)) sairDaSalaLocal('sala-apagada');
    patchMe();
    if (!chan(S.view)) S.view = (textChannels()[0] || S.channels[0]).id;

    if (!S.started) {
      S.started = true;
      $('#login').hidden = true;
      $('#app').hidden = false;
      montarBotoes();
      aplicarSaida();
    }
    document.title = MARCA;
    renderTudo();
    renderMensagens();

    if (!S.voltaConferida) {
      S.voltaConferida = true;
      voltarParaASala();
    }

    // Reconectou no meio de uma sala? Avisa o servidor de novo.
    if (S.sala) {
      try {
        await api('state', { sala: S.sala, live: S.live, ...estadoVoz() });
      } catch (e) {
        anotarErro(`Não voltou para a sala depois de reconectar: ${e.message}`, 'reconexão');
        sairDaSalaLocal('conexao');
      }
      sincronizarStreams();
      renderTudo();
    }
  }

  async function voltarParaASala() {
    let volta = null;
    try {
      volta = JSON.parse(sessionStorage.getItem('telinha-volta') || 'null');
      sessionStorage.removeItem('telinha-volta');
    } catch { volta = null; }
    const falhas = await conferirFalhasDoPrograma();
    if (!volta || Date.now() - volta.t > 3 * 60e3 || S.sala || chan(volta.sala)?.type !== 'sala') return;
    await entrarNaSala(volta.sala);
    if (!volta.transmitia) return;
    const caiu = falhas.find((f) => f.onde === 'página' && Date.now() - f.quando < 5 * 60e3);
    toast(caiu
      ? `O programa teve uma falha e recarregou a página, então a sua transmissão parou. Você voltou para a sala: clique em Compartilhar para transmitir de novo.`
      : 'A página recarregou, então a sua transmissão parou. Você voltou para a sala: clique em Compartilhar para transmitir de novo.', 12000);
  }
  // Falhas do programa (página ou placa de vídeo que caíram) vão para o registro de erros do admin
  async function conferirFalhasDoPrograma() {
    if (typeof PROGRAMA?.falhas !== 'function') return [];
    let lista = [];
    try { lista = (await PROGRAMA.falhas()) || []; } catch { return []; }
    for (const f of lista) {
      anotarErro(`O programa teve uma falha: ${f.onde}${f.nome ? ` (${f.nome})` : ''} caiu (${f.motivo || '?'}, código ${f.codigo}) às ${new Date(f.quando).toLocaleTimeString('pt-BR')}`, 'programa');
    }
    return lista;
  }
  setInterval(() => { if (S.started) conferirFalhasDoPrograma(); }, 60e3);

  function patchMe() {
    const me = userById(S.myId);
    if (me) {
      me.sala = S.sala;
      me.live = S.live;
    }
  }

  function vizinhosDeSala() {
    if (!S.sala) return new Set();
    return new Set(S.users.filter((u) => u.id !== S.myId && u.sala === S.sala).map((u) => u.id));
  }

  function onPresence(users) {
    const antes = vizinhosDeSala();
    S.users = users;
    patchMe();
    const me = userById(S.myId);
    if (me && me.admin !== S.isAdmin) S.isAdmin = me.admin;
    const depois = vizinhosDeSala();
    if (S.sala) {
      const chegou = [...depois].find((id) => !antes.has(id));
      if (chegou) {
        const u = userById(chegou);
        somDeEntrada(u?.pid);
        if (u) avisar('entrada', { nome: u.name, cor: u.color, texto: `entrou na ${nomeCanal(S.sala)}` });
      }
      else if ([...antes].some((id) => !depois.has(id))) blip('leave');
    }
    sincronizarStreams();
    renderTudo();
    atualizarCaneta();
    atualizarPainel();
  }

  function onChannels(channels) {
    S.channels = channels;
    if (S.sala && !chan(S.sala)) {
      sairDaSalaLocal('sala-apagada');
      toast('A sala em que você estava foi apagada.');
    }
    let mudouView = false;
    if (!chan(S.view)) {
      S.view = textChannels()[0].id;
      mudouView = true;
    }
    for (const c of channels) S.messages[c.id] ||= [];
    renderTudo();
    if (mudouView) renderMensagens();
    atualizarComposer(); // um admin pode ter trancado ou destrancado o canal aberto
  }

  // ================= Chat =================
  function onMsg(msg) {
    const lista = (S.messages[msg.ch] ||= []);
    if (lista.some((x) => x.id === msg.id)) return;
    const prev = lista[lista.length - 1];
    lista.push(msg);
    if (lista.length > 3000) { lista.shift(); S.antigas[msg.ch] = lista[0].pos || 0; }

    const tm = S.typing.get(msg.ch);
    if (tm) tm.delete(msg.uid);

    if (msg.sistema === 'roleta') RL.chegou.set(msg.id, Date.now()); // as que chegam agora giram
    if (msg.sistema === 'x1' && msg.x1?.b === S.myPid && msg.x1.a !== S.myPid) avisoDeX1(msg);
    if (/^dm-/.test(msg.ch)) chegouDm(msg);
    const deOutro = msg.uid !== S.myId;
    const visivel = msg.ch === S.view && !(chan(S.view)?.type === 'sala' && !S.showSalaChat);
    if (visivel) {
      const box = $('#messages');
      const perto = box.scrollHeight - box.scrollTop - box.clientHeight < 150;
      box.insertAdjacentHTML('beforeend', msgHtml(msg, prev));
      if (perto || !deOutro) box.scrollTop = box.scrollHeight;
    } else if (deOutro && !/^dm-/.test(msg.ch)) {
      S.unread.add(msg.ch);
    }
    if (deOutro && (document.hidden || !visivel)) {
      if (document.hidden) {
        S.unseen++;
        document.title = `(${S.unseen}) ${MARCA}`;
      }
      if (mencionaMe(msg)) {
        if (statusDe(S.myPid)?.tipo !== 'np') blip('msg');
        S.mencoes.add(msg.ch);
      }
    }
    if (deOutro && msg.sistema !== 'boasvindas' && mencionaMe(msg) && (PROGRAMA?.aviso || document.hidden || !document.hasFocus())) {
      const a = autorDe(msg);
      const como = msg.resp && !String(msg.text || '').includes(`<@${S.myPid}>`) && !TODOS.test(String(msg.text || '')) ? 'respondeu você' : 'mencionou você';
      avisar('mencao', { nome: a.name, cor: a.color, texto: `${como} em ${nomeCanal(msg.ch)}: ${semSpoiler(textoComNomes(msg.text)).replace(/\s+/g, ' ').slice(0, 100)}`, ch: msg.ch });
    }
    renderTyping();
    renderSidebar();
  }

  function onTyping(m) {
    if (m.uid === S.myId) return;
    if (!S.typing.has(m.channel)) S.typing.set(m.channel, new Map());
    S.typing.get(m.channel).set(m.uid, { name: m.name, until: Date.now() + 4000 });
    renderTyping();
  }

  function renderTyping() {
    const tm = S.typing.get(S.view);
    const agora = Date.now();
    const nomes = [];
    if (tm) for (const [uid, t] of tm) {
      if (t.until < agora) tm.delete(uid);
      else nomes.push(t.name);
    }
    const el = $('#typing');
    if (!nomes.length) { el.innerHTML = ''; return; }
    let txt;
    if (nomes.length === 1) txt = `<b>${esc(nomes[0])}</b> está digitando…`;
    else if (nomes.length === 2) txt = `<b>${esc(nomes[0])}</b> e <b>${esc(nomes[1])}</b> estão digitando…`;
    else txt = 'Várias pessoas estão digitando…';
    el.innerHTML = `<span class="dots"><i></i><i></i><i></i></span><span>${txt}</span>`;
  }
  setInterval(renderTyping, 1000);

  // A mensagem é para mim? @meuNome, @everyone, resposta a uma mensagem minha, ou as minhas boas-vindas
  const TODOS = /(^|[^\p{L}\p{N}_])@(everyone|todos|here|galera)(?![\p{L}\p{N}_])/iu;
  function mencionaMe(m) {
    if (!m) return false;
    if (m.sistema === 'roleta' || m.sistema === 'x1' || m.sistema === 'jogomes') return false;
    if (m.sistema === 'boasvindas') return !!S.myPid && m.alvo === S.myPid;
    if (m.uid === S.myId || (m.pid && m.pid === S.myPid)) return false; // as minhas não
    const t = String(m.text || '');
    if (S.myPid && t.includes(`<@${S.myPid}>`)) return true;
    if (TODOS.test(t)) return true;
    if (m.resp && ((m.resp.pid && m.resp.pid === S.myPid) || (m.resp.sistema === 'boasvindas' && m.resp.alvo === S.myPid))) return true;
    // mensagens de antes das menções (só o texto com o nome)
    const nome = S.myName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp('(^|[^\\p{L}\\p{N}_])@' + nome + '(?![\\p{L}\\p{N}_])', 'iu').test(t);
  }
  const nomeDoPerfil = (pid) => S.perfis?.[pid]?.nome || 'alguém';
  // <@id> vira "@Nome atual" (para editar, ou um resuminho sem formatação)
  // status de alguém (só se não venceu)
  const ROTULO_STATUS = { ausente: 'Ausente', np: 'Não perturbe' };
  const statusDe = (pid) => { const s = pid && S.perfis?.[pid]?.status; return s && !(s.ate && s.ate <= Date.now()) ? s : null; };
  const textoDoStatus = (s) => (s ? s.texto || ROTULO_STATUS[s.tipo] || '' : '');
  const semSpoiler = (t) => String(t || '').replace(/\|\|([^\n]+?)\|\|/g, '[spoiler]');
  const textoComNomes = (t) => String(t || '').replace(/<@([0-9a-f]{12})>/g, (_, id) => `@${nomeDoPerfil(id)}`);
  // "@Nome" escrito à mão (mensagens de antes): acha o nome registrado mais comprido que combina
  const tiraAcento = (x) => x.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  function mencaoSolta(resto) {
    const nomes = Object.entries(S.perfis || {}).map(([id, p]) => [id, esc(p.nome)]).sort((a, b) => b[1].length - a[1].length);
    for (const [id, nome] of nomes) {
      const trecho = resto.slice(0, nome.length);
      if (trecho.length === nome.length && tiraAcento(trecho) === tiraAcento(nome) && !/[\p{L}\p{N}_]/u.test(resto[nome.length] || ' ')) return [id, nome.length];
    }
    return null;
  }

  function formatar(texto) {
    let s = esc(texto);
    // menções: <@id> e @everyone viram etiquetas (as minhas ficam mais fortes)
    const mencoes = [];
    const etiqueta = (html) => { mencoes.push(html); return `\u0001${mencoes.length - 1}\u0001`; };
    s = s.replace(/&lt;@([0-9a-f]{12})&gt;/g, (_, id) => etiqueta(`<span class="ment${id === S.myPid ? ' eu' : ''}">@${esc(nomeDoPerfil(id))}</span>`));
    s = s.replace(/(^|[^\p{L}\p{N}_])@(everyone|todos|here|galera)(?![\p{L}\p{N}_])/giu, (_, a, n) => a + etiqueta(`<span class="ment todos">@${n}</span>`));
    // "@Nome" escrito à mão (mensagens de antes das menções): vira etiqueta se for um nome registrado
    let comEtiquetas = '';
    for (let i = 0; i < s.length;) {
      const j = s.indexOf('@', i);
      if (j < 0) { comEtiquetas += s.slice(i); break; }
      comEtiquetas += s.slice(i, j);
      const achou = /[\p{L}\p{N}_;]/u.test(s[j - 1] || ' ') ? null : mencaoSolta(s.slice(j + 1));
      if (achou) {
        comEtiquetas += etiqueta(`<span class="ment${achou[0] === S.myPid ? ' eu' : ''}">@${esc(nomeDoPerfil(achou[0]))}</span>`);
        i = j + 1 + achou[1];
      } else {
        comEtiquetas += '@';
        i = j + 1;
      }
    }
    s = comEtiquetas;
    const codes = [];
    s = s.replace(/`([^`\n]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
    // spoiler: ||texto|| fica borrado até clicar (marcado aqui, vira <span> no fim)
    s = s.replace(/\|\|([^\n]+?)\|\|/g, '\u0002$1\u0003');
    const dentroDeSpoiler = (texto, pos) => (texto.slice(0, pos).match(/\u0002/g) || []).length > (texto.slice(0, pos).match(/\u0003/g) || []).length;
    const imgs = [];
    const imgsSpoiler = new Set();
    s = s.replace(/https?:\/\/[^\s<\u0002\u0003]+[^\s<.,:;!?)\]'"\u0002\u0003]/g, (url, pos, texto) => {
      if (/\.(png|jpe?g|gif|webp|avif)(\?\S*)?$/i.test(url) && imgs.length < 3) {
        imgs.push(url);
        if (dentroDeSpoiler(texto, pos)) imgsSpoiler.add(url);
      }
      return `<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`;
    });
    s = s
      .replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>')
      .replace(/(^|[\s(])\*([^*\n]+)\*(?=$|[\s).,!?])/g, '$1<i>$2</i>')
      .replace(/~~([^~\n]+)~~/g, '<s>$1</s>');
    s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[i]}</code>`);
    s = s.replace(/\u0001(\d+)\u0001/g, (_, i) => mencoes[i]);
    s = s.replace(/\u0002/g, '<span class="spoiler" tabindex="0" role="button" aria-label="Spoiler: clique para ver">').replace(/\u0003/g, '</span>');
    // a imagem vem pelo servidor: o site de origem não vê o IP de quem está no chat
    const bruto = (u) => u.replace(/&(amp|lt|gt|quot|#39);/g, (_, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[e]);
    // mensagem que é só o link de uma imagem (um GIF, por exemplo): mostra só a imagem
    if (imgs.length === 1 && s.trim() === `<a href="${imgs[0]}" target="_blank" rel="noopener noreferrer">${imgs[0]}</a>`) s = '';
    return s + imgs.map((u) => `<img class="embed${imgsSpoiler.has(u) ? ' spoiler-img' : ''}"${imgsSpoiler.has(u) ? ' title="Spoiler: clique para ver" tabindex="0"' : ''} src="/api/img?u=${encodeURIComponent(bruto(u))}&amp;t=${encodeURIComponent(S.token || '')}" alt="" loading="lazy" referrerpolicy="no-referrer">`).join('');
  }

  const mesmoDia = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();
  const hhmm = (d) => d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  function quando(d) {
    const hoje = new Date();
    const ontem = new Date(Date.now() - 864e5);
    if (d.toDateString() === hoje.toDateString()) return `Hoje às ${hhmm(d)}`;
    if (d.toDateString() === ontem.toDateString()) return `Ontem às ${hhmm(d)}`;
    return `${d.toLocaleDateString('pt-BR')} ${hhmm(d)}`;
  }

  // Nome e cor de quem mandou: os atuais do perfil (trocou de nome, as mensagens antigas acompanham)
  function autorDe(m) {
    const p = m.pid && S.perfis?.[m.pid];
    return p ? { name: p.nome, color: p.cor, pid: m.pid } : { name: m.name, color: m.color };
  }
  const mesmoAutor = (a, b) => (a.pid && b.pid ? a.pid === b.pid : a.uid === b.uid);
  function msgHtml(m, prev) {
    const d = new Date(m.ts);
    const autor = autorDe(m);
    let h = '';
    if (!prev || !mesmoDia(prev.ts, m.ts)) {
      h += `<div class="day-sep"><span>${d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}</span></div>`;
    }
    const cls = mencionaMe(m) ? ' mention' : '';
    const minha = (m.pid && m.pid === S.myPid) || m.uid === S.myId;
    const botao = (attr, ic, titulo) => `<button class="icon-btn small" ${attr} title="${titulo}" aria-label="${titulo}">${icon(ic)}</button>`;
    const fixada = (S.fixadas?.[m.ch] || []).find((x) => x.id === m.id);
    const podeFixar = !m.sistema && chan(m.ch)?.type === 'text' && !chan(m.ch)?.dm;
    const acoes = m.arquivada ? '' : `<div class="m-actions">${botao(`data-responder="${esc(m.id)}"`, 'responder', 'Responder')}`
      + (podeFixar && (!fixada || podeDesafixar(fixada)) ? botao(`data-fixar="${esc(m.id)}"`, 'pin', fixada ? 'Desafixar' : 'Fixar no canal') : '')
      + (minha && !m.sistema && !m.enquete ? botao(`data-editar="${esc(m.id)}"`, 'pencil', 'Editar') : '')
      + (minha || S.isAdmin ? botao(`data-delmsg="${esc(m.id)}"`, 'trash', 'Apagar mensagem (Shift+clique apaga sem perguntar)') : '')
      + '</div>'
      + (fixada ? `<span class="m-pin" aria-label="Fixada por ${esc(fixada.por)}">${icon('pin')}</span>` : '');
    const attrs = `data-id="${esc(m.id)}"${Number.isInteger(m.pos) ? ` data-pos="${m.pos}"` : ''}${fixada ? ` title="Fixada por ${esc(fixada.por)}"` : ''}`;
    if (m.sistema === 'roleta' && m.roleta) return h + roletaHtml(m, cls, attrs, acoes);
    if (m.sistema === 'x1' && m.x1) return h + x1Html(m, cls, attrs, acoes);
    if (m.sistema === 'termo' && m.termo) return h + termoMsgHtml(m, cls, attrs, acoes, d);
    if (m.sistema === 'bolao' && m.bolao) return h + bolaoMsgHtml(m, cls, attrs, acoes, d);
    if (m.sistema === 'termo-dia' && m.termoDia) return h + termoDiaHtml(m, cls, attrs, acoes, d);
    if (m.sistema === 'termo-mes' && m.termoMes) return h + termoMesHtml(m, cls, attrs, acoes, d);
    if (m.sistema === 'jogomes' && m.jogomes) return h + jogoDoMesHtml(m, cls, attrs, acoes, d);
    if (m.sistema === 'boasvindas') {
      const p = S.perfis?.[m.alvo];
      const nome = `<span class="bv-nome" style="--cor:${esc(p?.cor || '#3db3f0')}">${esc(p?.nome || 'alguém')}</span>`;
      return h + `<div class="msg boas-vindas${cls}" ${attrs}>${STICKERS[m.figura] || STICKERS[0]}
        <div class="bv-texto"><div class="bv-frase">${(FRASES_BOAS_VINDAS[m.frase] || FRASES_BOAS_VINDAS[0])(nome)}</div>
          <span class="m-time" title="${esc(d.toLocaleString('pt-BR'))}">${quando(d)}</span></div>${acoes}</div>`;
    }
    // respondendo: a resposta sempre mostra o cabeçalho, com a mensagem respondida em cima
    const agrupada = !m.resp && prev && !prev.sistema && mesmoAutor(prev, m) && m.ts - prev.ts < 5 * 60e3 && mesmoDia(prev.ts, m.ts);
    const editando = S.editando?.id === m.id;
    const texto = editando
      ? `<div class="m-text m-editor"><textarea class="m-edit" rows="1" maxlength="2000" aria-label="Editar mensagem">${esc(S.editando.rascunho)}</textarea>
          <div class="m-edit-dica">Enter salva · Esc cancela · Shift+Enter pula linha</div></div>`
      : m.enquete ? enqueteHtml(m) : `<div class="m-text">${formatar(m.text)}</div>${previaHtml(m)}`;
    const editada = m.editada ? `<span class="m-editada" title="Editada ${esc(quando(new Date(m.editada)).toLowerCase())}">(editada)</span>` : '';
    if (agrupada) {
      return h + `<div class="msg${cls}${fixada ? ' fixada' : ''}" ${attrs}><span class="m-stamp">${hhmm(d)}</span>${editada ? `<div class="m-editada-linha">${editada}</div>` : ''}${texto}${acoes}</div>`;
    }
    return h + `<div class="msg head${cls}${fixada ? ' fixada' : ''}${m.resp ? ' com-resp' : ''}" ${attrs}>${m.resp ? citacaoHtml(m) : ''}${m.bot ? `<span class="avatar dj-msg-av">${icon('musica')}</span>` : avatar(autor)}<div class="m-head">${nomeHtml(autor.pid, autor.name, autor.color, 'm-name')}${m.bot ? '<span class="bot-tag">bot</span>' : coroa(m) + medalhaTermo(autor.pid)}<span class="m-time" title="${esc(d.toLocaleString('pt-BR'))}">${quando(d)}</span>${editada}</div>${texto}${acoes}</div>`;
  }

  // ---------- Jogo mais jogado do mês (anúncio no #geral, na virada do mês) ----------
  function tempoDeJogo(min) {
    if (min < 60) return `${min} min`;
    const h = Math.round(min / 6) / 10;
    return `${h.toLocaleString('pt-BR')} ${h === 1 ? 'hora' : 'horas'}`;
  }
  function jogoDoMesHtml(m, cls, attrs, acoes, d) {
    const [ano, mes] = String(m.jogomes.mes || '').split('-').map(Number);
    const nomeMes = ano && mes ? new Date(ano, mes - 1, 15).toLocaleString('pt-BR', { month: 'long' }) : 'mês';
    const top = Array.isArray(m.jogomes.top) ? m.jogomes.top : [];
    if (!top.length) return '';
    const [primeiro, ...resto] = top;
    const podio = resto.length
      ? `<div class="jm-podio">${resto.map((j, i) => `<span>${i + 2}º ${esc(j.nome)} <small>(${tempoDeJogo(j.min)})</small></span>`).join('')}</div>`
      : '';
    return `<div class="msg boas-vindas jogo-mes${cls}" ${attrs}>${STICKERS[m.figura] || STICKERS[0]}
      <div class="bv-texto"><div class="bv-frase">🏆 O jogo mais jogado de ${esc(nomeMes)} foi <span class="jm-jogo">${esc(primeiro.nome)}</span>! <small class="jm-tempo">(${tempoDeJogo(primeiro.min)} no total)</small></div>
        ${podio}<span class="m-time" title="${esc(d.toLocaleString('pt-BR'))}">${quando(d)}</span></div>${acoes}</div>`;
  }
  // A mensagem respondida, em cima da resposta (clicar leva até ela)
  function citacaoHtml(m) {
    const r = m.resp;
    const original = (S.messages[m.ch] || []).find((x) => x.id === r.id);
    const apagada = !original && (r.apagada || S.apagadas?.has(r.id));
    let quem;
    let resumo;
    if (r.sistema === 'boasvindas') {
      quem = { name: S.perfis?.[r.alvo]?.nome || 'alguém', color: S.perfis?.[r.alvo]?.cor || '#3db3f0' };
      resumo = 'boas-vindas';
    } else {
      quem = r.pid && S.perfis?.[r.pid] ? { name: S.perfis[r.pid].nome, color: S.perfis[r.pid].cor } : { name: r.nome, color: '#8a94a6' };
      resumo = semSpoiler(textoComNomes(original ? original.text : r.texto)).replace(/\s+/g, ' ').slice(0, 120);
    }
    return `<div class="m-resp${apagada ? ' apagada' : ''}" data-ir="${esc(r.id)}" data-ir-pos="${Number.isInteger(r.pos) ? r.pos : ''}" title="${apagada ? 'A mensagem respondida foi apagada' : 'Ir até a mensagem respondida'}">
      ${icon('responder')}${avatar(quem, 'mini')}<b style="color:${esc(quem.color)}">${esc(quem.name)}</b>
      <span class="mr-texto">${apagada ? '<i>mensagem apagada</i>' : esc(resumo)}</span></div>`;
  }


  function renderMensagens(manterScroll = false) {
    const c = chan(S.view);
    if (!c) return;
    const lista = S.messages[c.id] || [];
    const sala = c.type === 'sala';
    // as mensagens ficam guardadas para sempre: as mais antigas vêm quando sobe o chat
    let h = S.antigas?.[c.id] > 0
      ? `<div class="antigas"><button type="button" class="btn sm ghost" data-antigas>${S.carregandoAntigas ? 'Carregando…' : 'Carregar mensagens anteriores'}</button></div>`
      : c.dm ? `<div class="welcome"><div class="wicon">${icon('chat')}</div>
      <h2>${esc(c.name)}</h2>
      <p>Começo da sua conversa com ${esc(c.name)}.</p></div>`
      : `<div class="welcome"><div class="wicon">${icon(sala ? 'screen' : 'hash')}</div>
      <h2>${sala ? 'Chat da ' + esc(c.name) : 'Bem-vindo(a) a #' + esc(c.name) + '!'}</h2>
      <p>${sala ? 'Converse aqui enquanto assistem juntos.' : eventoDoCanal(c) ? esc(c.evTexto || 'Bolão: escolha seu palpite em cada categoria até o prazo. O 1º lugar no placar ganha um prêmio para o perfil.') : c.termo ? 'Uma palavra de 5 letras por dia, igual para todo mundo, com 6 tentativas. Quem termina aparece aqui só com as cores (sem spoiler). Tem ranking do dia e do mês, e os 3 primeiros do mês ganham medalha no nome durante o mês seguinte.' : c.x1 ? 'Decisão difícil? Resolve no pedra, papel e tesoura. Desafie alguém: cada um escolhe escondido, e o vencedor é anunciado aqui.' : c.roleta ? 'Na dúvida entre duas (ou vinte) opções? Crie uma roleta: todo mundo vê girar, e cada opção tem a mesma chance.' : `Este é o começo do canal #${esc(c.name)}.`}</p>
      ${c.roleta ? `<button type="button" class="btn primary rl-criar" data-criar-roleta>${icon('roleta')} Criar roleta</button>` : ''}
      ${c.x1 ? '<button type="button" class="btn primary rl-criar" data-x1-desafiar>✊ Desafiar alguém</button>' : ''}
      ${eventoDoCanal(c) ? `<button type="button" class="btn primary rl-criar" data-bolao-abrir>${icon('trofeu')} Abrir o bolão</button>` : ''}
      ${c.termo ? `<button type="button" class="btn primary rl-criar" data-termo-abrir>${icon('termo')} Jogar o Termo de hoje</button>` : ''}</div>`;
    lista.forEach((m, i) => { h += msgHtml(m, lista[i - 1]); });
    const box = $('#messages');
    box.innerHTML = h;
    if (manterScroll) return;
    box.scrollTop = box.scrollHeight;
    S.stick = true;
    atualizarComposer();
    renderTyping();
  }

  function atualizarComposer() {
    const c = chan(S.view);
    if (!c) return;
    const input = $('#msgInput');
    const mudo = S.mutedUntil > Date.now();
    const trancado = !!c.trancado && !S.isAdmin;
    input.disabled = mudo || trancado;
    $('#composer').classList.toggle('muted', mudo || trancado);
    if (trancado) {
      input.placeholder = 'Canal trancado: só admins mandam mensagem aqui';
    } else if (mudo) {
      const ate = new Date(S.mutedUntil);
      input.placeholder = S.mutedUntil - Date.now() > 300 * 864e5
        ? 'Você foi silenciado por um admin'
        : `Você foi silenciado por um admin até ${hhmm(ate)}${mesmoDia(ate, Date.now()) ? '' : ' de ' + ate.toLocaleDateString('pt-BR')}`;
    } else {
      input.placeholder = c.dm ? `Mensagem para ${c.name}` : (c.type === 'sala' ? `Conversar na ${c.name}` : `Conversar em #${c.name}`) + (innerWidth > 720 ? ' · . para comandos' : ''); // no celular não cabe
    }
  }
  setInterval(() => { if (S.mutedUntil && S.mutedUntil < Date.now()) { S.mutedUntil = 0; atualizarComposer(); } }, 5000);

  $('#messages').addEventListener('scroll', (e) => {
    const b = e.target;
    S.stick = b.scrollHeight - b.scrollTop - b.clientHeight < 150;
    if (b.scrollTop < 60 && S.antigas?.[S.view] > 0) carregarAntigas(S.view); // chegou no topo: busca as anteriores
  });
  async function carregarAntigas(ch, forcar = false) {
    if (forcar) while (S.carregandoAntigas) await esperar(80);
    if (S.carregandoAntigas || !(S.antigas[ch] > 0)) return;
    S.carregandoAntigas = true;
    const botao = $('#messages [data-antigas]');
    if (botao) botao.textContent = 'Carregando…';
    try {
      const r = await api('historico', { channel: ch, antes: S.antigas[ch] });
      const lista = S.messages[ch] || [];
      const tem = new Set(lista.map((m) => m.id));
      S.messages[ch] = [...r.mensagens.filter((m) => !tem.has(m.id)), ...lista];
      S.antigas[ch] = r.mais ? r.desde : 0;
      if (r.semArquivo) toast('As mensagens mais antigas deste canal estão no arquivo do GitHub, que não está disponível agora.', 6000);
      if (ch === S.view) {
        // continua vendo a mesma mensagem que estava no topo
        const box = $('#messages');
        const antes = box.scrollHeight - box.scrollTop;
        renderMensagens(true);
        box.scrollTop = box.scrollHeight - antes;
      }
    } catch (e) {
      if (botao) botao.textContent = 'Carregar mensagens anteriores';
      toast(e.message);
    } finally {
      if (forcar) S.carregandoAntigas = false;
      else setTimeout(() => { S.carregandoAntigas = false; }, 300);
    }
  }
  // Imagens carregando depois empurram o chat: mantém colado no fim
  $('#messages').addEventListener('load', (e) => {
    if (e.target.tagName === 'IMG' && S.stick) $('#messages').scrollTop = $('#messages').scrollHeight;
  }, true);
  const revelarSpoiler = (e) => {
    const sp = e.target.closest('.spoiler:not(.visto), img.spoiler-img:not(.visto)');
    if (!sp || (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ')) return false;
    e.preventDefault();
    e.stopPropagation();
    sp.classList.add('visto');
    sp.removeAttribute('role');
    return true;
  };
  for (const id of ['#messages', '#fixadasPanel']) {
    $(id).addEventListener('click', revelarSpoiler, true);
    $(id).addEventListener('keydown', revelarSpoiler, true);
  }
  $('#messages').addEventListener('click', (e) => {
    const del = e.target.closest('[data-delmsg]');
    if (del) return apagarMensagem(del.dataset.delmsg, e.shiftKey);
    if (e.target.closest('[data-antigas]')) return carregarAntigas(S.view);
    const resp = e.target.closest('[data-responder]');
    if (resp) return responderMensagem(resp.dataset.responder);
    const ed = e.target.closest('[data-editar]');
    if (ed) return editarMensagem(ed.dataset.editar);
    const fx = e.target.closest('[data-fixar]');
    if (fx) return fixarMensagem(fx.dataset.fixar);
    if (e.target.closest('[data-criar-roleta]')) return criarRoleta();
    if (e.target.closest('[data-x1-desafiar]')) return desafiarX1();
    if (e.target.closest('[data-termo-abrir]')) return abrirTermo();
    if (e.target.closest('[data-bolao-abrir]')) return abrirBolao();
    const x1b = e.target.closest('[data-x1]');
    if (x1b) {
      const el = x1b.closest('.msg');
      const m = (S.messages[S.view] || []).find((x) => x.id === el?.dataset.id);
      if (!m?.x1) return;
      const acao = x1b.dataset.x1;
      if (acao === 'revanche') return desafiarX1(m.x1.a === S.myPid ? m.x1.b : m.x1.a, m.x1.motivo);
      const pedido = { channel: S.view, id: m.id, pos: m.pos };
      const rota = acao === 'recusar' ? 'x1-recusar' : acao === 'cancelar' ? 'x1-cancelar' : 'x1-jogar';
      if (rota === 'x1-jogar') pedido.jogada = acao;
      x1b.closest('.x1-acoes')?.querySelectorAll('button').forEach((b) => { b.disabled = true; });
      return api(rota, pedido).catch((err) => { toast(err.message); rerenderMantendoScroll(); });
    }
    const rl = e.target.closest('[data-girar-de-novo], [data-editar-roleta]');
    if (rl) {
      const m = (S.messages[S.view] || []).find((x) => x.id === rl.closest('.msg')?.dataset.id);
      if (!m?.roleta) return;
      if (rl.dataset.editarRoleta !== undefined) return criarRoleta(m.roleta);
      return api('roleta', { channel: S.view, titulo: m.roleta.titulo, itens: m.roleta.itens }).catch((err) => toast(err.message));
    }
    const voto = e.target.closest('[data-votar], [data-encerrar]');
    if (voto) {
      const el = voto.closest('.msg');
      const pedido = { channel: S.view, id: el.dataset.id, pos: el.dataset.pos === undefined ? null : Number(el.dataset.pos) };
      if (voto.dataset.votar !== undefined) pedido.opcao = Number(voto.dataset.votar);
      else pedido.encerrar = true;
      return api('votar', pedido).catch((err) => toast(err.message));
    }
    const ir = e.target.closest('[data-ir]');
    if (ir && !ir.classList.contains('apagada')) return irParaMensagem(ir.dataset.ir, ir.dataset.irPos === '' ? null : Number(ir.dataset.irPos));
    const img = e.target.closest('img.embed');
    if (!img) return;
    const v = document.createElement('div');
    v.className = 'img-viewer';
    v.innerHTML = `<img src="${esc(img.src)}" alt="">`;
    v.onclick = () => v.remove();
    document.body.appendChild(v);
  });

  // ----- Responder a uma mensagem -----
  function responderMensagem(id) {
    const m = (S.messages[S.view] || []).find((x) => x.id === id);
    if (!m) return;
    S.resposta = m.sistema === 'boasvindas'
      ? { ch: S.view, id: m.id, pos: m.pos, rotulo: `Respondendo às boas-vindas de <b>${esc(nomeDoPerfil(m.alvo))}</b>`, texto: '' }
      : { ch: S.view, id: m.id, pos: m.pos, rotulo: `Respondendo a <b>${esc(autorDe(m).name)}</b>`, texto: semSpoiler(textoComNomes(m.text)).replace(/\s+/g, ' ').slice(0, 90) };
    renderRespBar();
    $('#msgInput').focus();
  }
  function cancelarResposta() {
    S.resposta = null;
    renderRespBar();
  }
  function renderRespBar() {
    const b = $('#respBar');
    const r = S.resposta;
    // a faixa ocupa espaço embaixo: segura a conversa no lugar para ela não cobrir a última mensagem
    const box = $('#messages');
    const doFim = box.scrollHeight - box.scrollTop - box.clientHeight;
    b.hidden = !r;
    if (r) {
      b.innerHTML = `${icon('responder')}<span class="rb-txt">${r.rotulo}${r.texto ? `: <span class="rb-texto">${esc(r.texto)}</span>` : ''}</span>
        <button type="button" class="icon-btn small" data-cancelar-resp title="Cancelar resposta (Esc)" aria-label="Cancelar resposta">${icon('close')}</button>`;
    }
    box.scrollTop = box.scrollHeight - box.clientHeight - doFim;
  }
  $('#respBar').addEventListener('click', (e) => { if (e.target.closest('[data-cancelar-resp]')) { cancelarResposta(); $('#msgInput').focus(); } });

  // Vai até a mensagem respondida (buscando as mais antigas, se precisar) e dá uma piscada nela
  async function irParaMensagem(id, pos) {
    const ch = S.view;
    const achar = () => $(`#messages .msg[data-id="${CSS.escape(id)}"]`);
    let el = achar();
    for (let n = 0; !el && n < 60 && S.antigas[ch] > 0 && (pos === null || pos < S.antigas[ch]); n++) {
      await carregarAntigas(ch, true);
      if (S.view !== ch) return;
      el = achar();
    }
    if (!el) return toast('Essa mensagem foi apagada.');
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    el.classList.remove('piscando');
    void el.offsetWidth; // reinicia a animação
    el.classList.add('piscando');
    setTimeout(() => el.classList.remove('piscando'), 2400);
  }

  // ----- GIFs (GIPHY): busca pelo servidor; clicar manda o GIF no chat -----
  const GF = { timer: null, pedido: 0, q: null };
  function abrirGifs(abrir = $('#gifPanel').hidden) {
    const p = $('#gifPanel');
    p.hidden = !abrir;
    $('#gifBtn').classList.toggle('active', abrir);
    if (!abrir) return;
    if (!p.innerHTML) {
      p.innerHTML = `<div class="gf-topo"><input type="search" id="gifBusca" maxlength="50" placeholder="Buscar GIFs" aria-label="Buscar GIFs" autocomplete="off">
          <button type="button" class="icon-btn small" data-gf-fechar title="Fechar (Esc)" aria-label="Fechar">${icon('close')}</button></div>
        <div class="gf-grade" id="gifGrade" aria-live="polite"></div>
        <div class="gf-rodape">Powered by <b>GIPHY</b></div>`;
      $('#gifBusca').addEventListener('input', () => { clearTimeout(GF.timer); GF.timer = setTimeout(() => buscarGifs(), 450); });
      $('#gifBusca').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); clearTimeout(GF.timer); buscarGifs(); } });
    }
    $('#gifBusca').focus();
    if (GF.q === null) buscarGifs();
  }
  async function buscarGifs() {
    const q = $('#gifBusca').value.trim();
    if (q === GF.q) return;
    GF.q = q;
    const n = ++GF.pedido;
    const grade = $('#gifGrade');
    grade.innerHTML = '<p class="muted fx-vazio">Buscando…</p>';
    try {
      const r = await api('gifs', { q });
      if (n !== GF.pedido) return;
      grade.innerHTML = r.gifs.length ? r.gifs.map((g) => `<button type="button" class="gf-item" data-gif="${esc(g.url)}" title="${esc(g.titulo || 'GIF')}" aria-label="Mandar o GIF ${esc(g.titulo || '')}">
          <img src="/api/img?u=${encodeURIComponent(g.previa)}&amp;t=${encodeURIComponent(S.token || '')}" alt="" loading="lazy" referrerpolicy="no-referrer" style="aspect-ratio:${g.w} / ${g.h}"></button>`).join('')
        : '<p class="muted fx-vazio">Nenhum GIF com essas palavras.</p>';
    } catch (e) {
      if (n === GF.pedido) { grade.innerHTML = `<p class="muted fx-vazio">${esc(e.message)}</p>`; GF.q = null; }
    }
  }
  $('#gifBtn').addEventListener('click', () => abrirGifs());
  $('#gifPanel').addEventListener('click', async (e) => {
    if (e.target.closest('[data-gf-fechar]')) return abrirGifs(false);
    const b = e.target.closest('[data-gif]');
    if (!b || !S.view) return;
    abrirGifs(false);
    try { await api('msg', { channel: S.view, text: b.dataset.gif }); } catch (err) { toast(err.message); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#gifPanel').hidden) abrirGifs(false); });
  document.addEventListener('mousedown', (e) => {
    if (!$('#gifPanel').hidden && !e.target.closest('#gifPanel, #gifBtn')) abrirGifs(false);
  });

  // ----- Roleta: o servidor sorteia; a roda gira na tela de todo mundo e uma telinha anuncia -----
  const RL_DUR = 4600;
  const RL = { chegou: new Map() }; // id -> quando chegou nesta página (só essas giram)
  function rodaSvg(itens) {
    const n = itens.length;
    const R = 100;
    const f = 360 / n;
    const pt = (ang, r) => {
      const a = ((ang - 90) * Math.PI) / 180;
      return `${(R + r * Math.cos(a)).toFixed(2)} ${(R + r * Math.sin(a)).toFixed(2)}`;
    };
    const tam = n > 12 ? 8 : n > 8 ? 10 : n > 4 ? 12 : 13;
    let fatias = '';
    let textos = '';
    itens.forEach((t, i) => {
      const a0 = i * f;
      const a1 = (i + 1) * f;
      fatias += `<path d="M${R} ${R} L${pt(a0, R)} A${R} ${R} 0 ${f > 180 ? 1 : 0} 1 ${pt(a1, R)} Z" fill="${CORES[i % CORES.length]}"/>`;
      const curto = [...t].length > 13 ? `${[...t].slice(0, 12).join('')}…` : t;
      textos += `<text transform="rotate(${(a0 + f / 2 - 90).toFixed(2)} ${R} ${R}) translate(${R + R * 0.56} ${R})" text-anchor="middle" dominant-baseline="central" font-size="${tam}">${esc(curto)}</text>`;
    });
    return `<svg viewBox="0 0 200 200" aria-hidden="true">${fatias}${textos}<circle cx="100" cy="100" r="13" class="rl-centro"/></svg>`;
  }
  function roletaHtml(m, cls, attrs, acoes) {
    const r = m.roleta;
    const f = 360 / r.itens.length;
    const final = 360 * 6 - (r.vencedor + (r.ajuste ?? 0.5)) * f; // a fatia vencedora para embaixo do ponteiro
    const t0 = RL.chegou.get(m.id);
    const passou = t0 ? Date.now() - t0 : Infinity;
    const girando = passou < RL_DUR && !MODO_LEVE;
    const autor = autorDe(m);
    const d = new Date(m.ts);
    const ganhou = r.itens[r.vencedor];
    return `<div class="msg roleta-msg${cls}" ${attrs}>
      <div class="rl-roda" role="img" aria-label="Roleta com ${r.itens.length} opções: ${esc(r.itens.join(', '))}">
        <div class="rl-disco${girando ? ' girando' : ''}" style="--final:${final.toFixed(1)}deg;transform:rotate(${final.toFixed(1)}deg)${girando ? `;animation-delay:-${passou}ms` : ''}">${rodaSvg(r.itens)}</div>
        <span class="rl-ponteiro"></span></div>
      <div class="rl-info">
        <div class="rl-por">${nomeHtml(autor.pid, autor.name, autor.color, 'm-name')} girou a roleta
          <span class="m-time" title="${esc(d.toLocaleString('pt-BR'))}">${quando(d)}</span></div>
        <div class="rl-titulo">${esc(r.titulo)}</div>
        <div class="rl-opcoes muted small">${r.itens.length} opções, ${String(Math.round(1000 / r.itens.length) / 10).replace('.', ',')}% de chance cada</div>
        <div class="rl-resultado${girando ? ' esperando' : ''}"${girando ? ` style="animation-delay:${RL_DUR - passou}ms"` : ''} aria-live="polite">
          <div class="rl-telinha">${STICKERS[r.figura] || STICKERS[0]}</div>
          <div class="rl-balao">Sorteio <b>${esc(r.titulo)}</b>: quem ganhou foi <span class="rl-ganhou">${esc(ganhou)}</span>!</div></div>
        <div class="rl-botoes"><button type="button" class="btn sm primary" data-girar-de-novo>Girar de novo</button>
          <button type="button" class="btn sm ghost" data-editar-roleta>Mudar as opções</button></div>
      </div>${acoes}</div>`;
  }
  function criarRoleta(base) {
    const c = S.channels.find((x) => x.roleta);
    if (!c) return toast('O canal da roleta foi apagado. Um admin pode criar um canal chamado "roleta".');
    if (S.view !== c.id) selecionarCanal(c.id);
    abrirModal({
      titulo: 'Criar roleta', ok: 'Girar',
      corpo: `<label class="field"><span>Nome do sorteio</span><input type="text" name="titulo" maxlength="80" required placeholder="Que jogo hoje?" autocomplete="off" value="${esc(base?.titulo || '')}"></label>
        <label class="field"><span>Opções (uma por linha, de 2 a 20)</span><textarea name="itens" id="rlItens" rows="6" maxlength="1000" required placeholder="Valorant\nLol\nMinecraft">${esc((base?.itens || []).join('\n'))}</textarea></label>
        <p class="muted small" id="rlChance" aria-live="polite"></p>`,
      aoConfirmar: async (fd) => {
        const itens = String(fd.get('itens') || '').split('\n').map((x) => x.trim()).filter(Boolean);
        if (itens.length < 2) throw new Error('Coloque pelo menos duas opções, uma em cada linha.');
        if (itens.length > 20) throw new Error('No máximo 20 opções.');
        await api('roleta', { channel: c.id, titulo: fd.get('titulo'), itens });
      },
    });
    const chance = () => {
      const vistos = new Set();
      const n = $('#rlItens').value.split('\n').map((x) => x.trim().toLowerCase()).filter((x) => x && !vistos.has(x) && vistos.add(x)).length;
      $('#rlChance').textContent = n >= 2 ? `${n} opções: cada uma tem ${String(Math.round(1000 / n) / 10).replace('.', ',')}% de chance.` : 'Coloque pelo menos duas opções.';
    };
    $('#rlItens').addEventListener('input', chance);
    chance();
  }
  $('#roletaBtn').addEventListener('click', () => criarRoleta());

  // ----- X1 Otário?: pedra, papel e tesoura (as jogadas ficam escondidas no servidor) -----
  const MAOS = { pedra: '✊', papel: '✋', tesoura: '✌️' };
  const NOME_JOGADA = { pedra: 'pedra', papel: 'papel', tesoura: 'tesoura' };
  const X1 = { revelou: new Map() }; // id -> quando o resultado chegou nesta página (anima a revelação)
  const nomeP = (pid) => S.perfis?.[pid]?.nome || 'alguém';
  const corP = (pid) => S.perfis?.[pid]?.cor || '#8a94a6';
  function x1Html(m, cls, attrs, acoes) {
    const d = m.x1;
    const eu = d.a === S.myPid ? 'a' : d.b === S.myPid ? 'b' : null;
    const aberto = d.estado === 'pendente' || d.estado === 'jogando';
    const parado = aberto && Date.now() - (d.atualizado || d.criado) > 10 * 60e3;
    const estado = parado ? 'expirado' : d.estado;
    const ult = d.rodadas[d.rodadas.length - 1];
    const fim = estado === 'fim';
    const revelando = fim && !MODO_LEVE && X1.revelou.has(m.id) && Date.now() - X1.revelou.get(m.id) < 1400;
    const lado = (k) => {
      const pid = d[k];
      let sit = '';
      if (fim && ult) sit = `<span class="x1-mao ${revelando ? 'revela' : ''}" title="${NOME_JOGADA[ult[k]]}">${MAOS[ult[k]]}</span>`;
      else if (aberto && !parado) sit = d.prontos?.[k] ? '<span class="x1-pronto">✓ escolheu</span>' : `<span class="x1-espera">${estado === 'pendente' && k === 'b' ? 'precisa aceitar' : 'escolhendo…'}</span>`;
      const ganhou = fim && d.vencedor === pid;
      return `<div class="x1-lado${ganhou ? ' ganhou' : ''}"><span class="x1-av" style="background:${esc(corP(pid))}">${esc(initial(nomeP(pid)))}</span>
        <b style="color:${esc(corP(pid))}">${esc(nomeP(pid))}</b>${sit}</div>`;
    };
    const empates = d.rodadas.filter((r) => r.a === r.b);
    const historico = empates.length ? `<div class="x1-hist muted small">${empates.length === 1 ? 'Deu empate uma vez' : `Deu empate ${empates.length} vezes`} (${empates.map((r) => MAOS[r.a]).join(' ')}).</div>` : '';
    let rodape = '';
    if (fim) {
      const fig = STICKERS[d.figura] || STICKERS[0];
      const frase = d.vencedor
        ? `X1 entre <b>${esc(nomeP(d.a))}</b> e <b>${esc(nomeP(d.b))}</b>: quem ganhou foi <span class="rl-ganhou">${esc(nomeP(d.vencedor))}</span>!${ult ? ` <span class="muted small">(${NOME_JOGADA[ult[d.vencedor === d.a ? 'a' : 'b']]} ganha de ${NOME_JOGADA[ult[d.vencedor === d.a ? 'b' : 'a']]})</span>` : ''}`
        : `X1 entre <b>${esc(nomeP(d.a))}</b> e <b>${esc(nomeP(d.b))}</b>: ${X1_MAX_RODADAS_TXT} empates seguidos, ninguém ganhou!`;
      rodape = `<div class="rl-resultado${revelando ? ' esperando' : ''}"${revelando ? ' style="animation-delay:1.1s"' : ''}><div class="rl-telinha">${fig}</div><div class="rl-balao">${frase}</div></div>`
        + (eu ? '<div class="x1-acoes"><button type="button" class="btn sm" data-x1="revanche">Revanche</button></div>' : '');
    } else if (estado === 'recusado') rodape = `<p class="x1-fim muted">${esc(nomeP(d.b))} recusou o desafio.</p>`;
    else if (estado === 'cancelado') rodape = `<p class="x1-fim muted">${esc(nomeP(d.a))} cancelou o desafio.</p>`;
    else if (estado === 'expirado') rodape = '<p class="x1-fim muted">O desafio expirou.</p>';
    else if (eu && !d.prontos?.[eu]) {
      const titulo = estado === 'pendente' ? 'Aceite escolhendo a sua jogada:' : ult && ult.a === ult.b ? 'Empatou! Escolha de novo:' : 'Escolha a sua jogada:';
      rodape = `<div class="x1-acoes"><span class="x1-dica">${titulo}</span>${['pedra', 'papel', 'tesoura'].map((j) => `<button type="button" class="btn sm x1-jogada" data-x1="${j}" title="${NOME_JOGADA[j]}"><span aria-hidden="true">${MAOS[j]}</span> ${NOME_JOGADA[j]}</button>`).join('')}
        ${estado === 'pendente' && eu === 'b' ? '<button type="button" class="btn sm ghost" data-x1="recusar">Recusar</button>' : ''}</div>`;
    } else if (eu === 'a' && estado === 'pendente') rodape = `<div class="x1-acoes"><span class="x1-dica">Esperando ${esc(nomeP(d.b))} aceitar…</span><button type="button" class="btn sm ghost" data-x1="cancelar">Cancelar</button></div>`;
    else if (eu) rodape = `<p class="x1-fim muted">Esperando ${esc(nomeP(eu === 'a' ? d.b : d.a))} escolher…</p>`;
    const sacode = revelando ? '<div class="x1-sacode" aria-hidden="true"><span>✊</span><span>✊</span></div>' : '';
    const dt = new Date(m.ts);
    return `<div class="msg x1-msg${cls}" ${attrs}>
      <div class="x1-topo">${nomeHtml(d.a, nomeP(d.a), corP(d.a), 'm-name')} desafiou ${nomeHtml(d.b, nomeP(d.b), corP(d.b), 'm-name')} para um X1
        <span class="m-time" title="${esc(dt.toLocaleString('pt-BR'))}">${quando(dt)}</span></div>
      ${d.motivo ? `<div class="x1-motivo">Valendo: <b>${esc(d.motivo)}</b></div>` : ''}
      <div class="x1-arena">${sacode}${lado('a')}<span class="x1-vs">×</span>${lado('b')}</div>
      ${historico}${rodape}${acoes}</div>`;
  }
  const X1_MAX_RODADAS_TXT = 10;
  function onX1(m) {
    const x = (S.messages[m.channel] || []).find((y) => y.id === m.id);
    if (!x) return;
    if (m.x1.estado === 'fim' && x.x1?.estado !== 'fim') X1.revelou.set(m.id, Date.now());
    x.x1 = m.x1;
    if (m.channel === S.view) {
      rerenderMantendoScroll();
      if (X1.revelou.has(m.id)) setTimeout(() => { if (S.view === m.channel) rerenderMantendoScroll(); }, 1450);
    }
  }
  function avisoDeX1(msg) {
    const a = autorDe(msg);
    if (statusDe(S.myPid)?.tipo !== 'np') blip('msg');
    if (msg.ch !== S.view) S.mencoes.add(msg.ch);
    avisar('mencao', { nome: a.name, cor: a.color, texto: `te desafiou para um X1${msg.x1.motivo ? `: ${msg.x1.motivo}` : ''}`, ch: msg.ch });
  }
  function desafiarX1(alvo, motivo = '') {
    const c = S.channels.find((x) => x.x1);
    if (!c) return toast('O canal X1 Otário? foi apagado. Um admin pode recriá-lo.');
    const online = S.users.filter((u) => u.pid && u.pid !== S.myPid && u.joined !== false);
    const vistos = new Set();
    const pessoas = online.filter((u) => !vistos.has(u.pid) && vistos.add(u.pid)).sort((x, y) => x.name.localeCompare(y.name, 'pt-BR'));
    if (!pessoas.length) return toast('Não tem mais ninguém online para desafiar agora.');
    if (S.view !== c.id) selecionarCanal(c.id);
    abrirModal({
      titulo: 'Desafiar para um X1', ok: 'Desafiar',
      corpo: `<label class="field"><span>Quem você desafia</span><select name="alvo" class="x1-sel">${pessoas.map((u) => `<option value="${esc(u.pid)}"${u.pid === alvo ? ' selected' : ''}>${esc(u.name)}</option>`).join('')}</select></label>
        <label class="field"><span>Valendo o quê? (opcional)</span><input type="text" name="motivo" maxlength="80" value="${esc(motivo)}" placeholder="Quem paga o lanche" autocomplete="off"></label>
        <div class="field"><span>A sua jogada (fica escondida até o outro escolher)</span>
          <div class="x1-escolha">${['pedra', 'papel', 'tesoura'].map((j, i) => `<label><input type="radio" name="jogada" value="${j}" required${i === 0 ? '' : ''}><span><b aria-hidden="true">${MAOS[j]}</b>${NOME_JOGADA[j]}</span></label>`).join('')}</div></div>`,
      aoConfirmar: async (fd) => {
        if (!fd.get('jogada')) throw new Error('Escolha pedra, papel ou tesoura.');
        await api('x1-desafiar', { channel: c.id, alvo: fd.get('alvo'), motivo: fd.get('motivo'), jogada: fd.get('jogada') });
      },
    });
  }
  $('#x1Btn').addEventListener('click', () => desafiarX1());

  // ----- Termo: a palavra do dia (o servidor guarda a palavra; aqui só chegam as cores) -----
  // letras: as 5 casas da linha atual ('' = vazia); cursor: a casa onde a próxima letra entra (clique numa casa ou use as setas)
  const TERMO = { estado: null, aba: 'jogar', letras: ['', '', '', '', ''], cursor: 0, enviando: false, revelar: -1, erro: '' };
  const limparLinhaDoTermo = () => { TERMO.letras = ['', '', '', '', '']; TERMO.cursor = 0; };
  const MEDALHAS = ['🥇', '🥈', '🥉'];
  const nomeDoMes = (mes) => {
    const [a, m] = String(mes || '').split('-').map(Number);
    return a && m ? new Date(a, m - 1, 15).toLocaleString('pt-BR', { month: 'long' }) : 'mês';
  };
  const dataCurta = (dia) => String(dia || '').split('-').reverse().slice(0, 2).join('/');
  const tempoTermo = (ms) => {
    const s = Math.round(ms / 1000);
    if (s < 60) return `${s} s`;
    const m = Math.floor(s / 60);
    return m < 60 ? `${m} min${s % 60 ? ` ${s % 60} s` : ''}` : `${Math.floor(m / 60)} h ${m % 60} min`;
  };
  // medalha do mês passado ao lado do nome
  function medalhaTermo(pid) {
    const i = pid && S.termo?.premios?.top ? S.termo.premios.top.indexOf(pid) : -1;
    return i < 0 ? '' : `<span class="termo-medalha" title="${i + 1}º lugar no Termo de ${esc(nomeDoMes(S.termo.premios.mes))}">${MEDALHAS[i]}</span>`;
  }
  // Prêmio do campeão do mês passado (durante este mês): moldura exclusiva na foto e borda no miniperfil
  const campeaoDoTermo = (pid) => !!pid && S.termo?.premios?.top?.[0] === pid;
  let SVG_CAMPEAO = '';
  function molduraDoCampeaoHtml() {
    if (!SVG_CAMPEAO) {
      const c = 76;
      const pt = (r, g) => [c + r * Math.cos((g * Math.PI) / 180), c + r * Math.sin((g * Math.PI) / 180)];
      let folhas = '';
      // louros: dos dois lados, de baixo até em cima, alternando por dentro e por fora
      for (const lado of [1, -1]) {
        for (let k = 0, g = 104; g <= 222; g += 11, k++) {
          const ang = lado === 1 ? g : 180 - g;
          const [x, y] = pt(k % 2 ? 57 : 52, ang);
          const giro = ang + 90 + (k % 2 ? 28 : -28) * lado;
          folhas += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="7.2" ry="3" transform="rotate(${giro.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="url(#tmLouro)" stroke="#8a6410" stroke-width=".6"/>`;
        }
      }
      // TERMO em quadradinhos, num arco em cima da foto
      const cores = ['#2e9e57', '#d9a521', '#2e9e57', '#2e9e57', '#2e9e57'];
      const casas = [...'TERMO'].map((l, i) => {
        const ang = 238 + i * 16;
        const [x, y] = pt(61, ang);
        return `<g class="mfc-casa" style="animation-delay:${(i * 0.16).toFixed(2)}s" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(ang + 90).toFixed(1)})">
          <rect x="-8" y="-8" width="16" height="16" rx="3.5" fill="${cores[i]}" stroke="#fff" stroke-width="1.3"/>
          <text y="4" text-anchor="middle" font-size="11" font-weight="800" fill="#fff" font-family="system-ui, sans-serif">${l}</text></g>`;
      }).join('');
      const [ex, ey] = pt(55, 90);
      SVG_CAMPEAO = `<svg class="pc-moldura mf-campeao" viewBox="0 0 152 152" aria-hidden="true">
        <defs><linearGradient id="tmOuro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1a8"/><stop offset=".45" stop-color="#e6b422"/><stop offset="1" stop-color="#9c6b06"/></linearGradient>
          <linearGradient id="tmLouro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#c58f12"/></linearGradient></defs>
        <circle cx="${c}" cy="${c}" r="45.5" fill="none" stroke="url(#tmOuro)" stroke-width="4.5"/>
        <circle cx="${c}" cy="${c}" r="48.6" fill="none" stroke="#fff6cf" stroke-opacity=".7" stroke-width="1"/>
        ${folhas}${casas}
        <path class="mfc-estrela" transform="translate(${ex.toFixed(1)} ${ey.toFixed(1)})" d="M0-8 2.3-2.6 8-2.4 3.6 1.2 5 7 0 3.8-5 7-3.6 1.2-8-2.4-2.3-2.6z" fill="url(#tmOuro)" stroke="#8a6410" stroke-width=".7"/>
      </svg>`;
    }
    return SVG_CAMPEAO;
  }
  // ----- Prêmios dos eventos (bolões): o 1º lugar ganha, para sempre, um kit com moldura de avatar,
  // borda do miniperfil e título. S.premios vem do servidor: { eventos: { id: { titulo, kit, l1, l2,
  // campeao } }, usando: { pid: { moldura, borda, titulo: id do evento, cores: { kit: [cores] } } } }.
  // Cada campeão escolhe em "Meus prêmios" o que usa; ligado, vale mais que o prêmio do Termo e que a
  // moldura escolhida. Para criar um kit novo: a arte em public/premios/, uma entrada em KITS (abaixo),
  // o estilo no style.css e o id em kits-premio.js (o servidor só aceita os de lá).
  // pecaDe(pid, 'moldura' | 'borda' | 'titulo') -> { ev, titulo, kit, l1, l2, cores } ou null
  function pecaDe(pid, tipo) {
    const us = pid && S.premios?.usando?.[pid];
    const id = us?.[tipo];
    if (typeof id === 'string' && id.startsWith('kit:')) { // kit usado por um admin, com o texto dele
      const kit = id.slice(4);
      if (!KITS[kit]) return null;
      return { ev: id, titulo: 'Admin', kit, l1: us.texto?.l1 || '', l2: us.texto?.l2 || 'Admin', cores: us.cores?.[kit] || null };
    }
    const ev = id && S.premios.eventos?.[id];
    if (!ev || ev.campeao !== pid || !KITS[ev.kit]) return null;
    return { ev: id, ...ev, cores: us.cores?.[ev.kit] || null };
  }
  // os eventos que a pessoa ganhou (para "Meus prêmios")
  const premiosDe = (pid) => Object.entries(S.premios?.eventos || {}).filter(([, e]) => e.campeao === pid && KITS[e.kit]).map(([ev, e]) => ({ ev, ...e }));
  // o texto do título encolhe um pouco se for comprido (cabe até 24 letras em cada linha)
  const tamanhoDoTexto = (t, base, caber) => Math.min(base, caber / Math.max(1, [...String(t || '')].length)).toFixed(1);
  // Moldura animada em camadas recortadas da arte (todas do mesmo tamanho, uma por cima da outra):
  // raios girando atrás do "1", o aro, a bandeira ondulando em faixas, os controles vibrando e o troféu
  // pulando. No modo leve (ou com menos movimento) aparece só a imagem inteira, parada.
  const FAIXAS_BANDEIRA = 14;
  const bandeiraHtml = () => Array.from({ length: FAIXAS_BANDEIRA }, (_, i) => {
    const x0 = 14.5 + (i * 32) / FAIXAS_BANDEIRA;
    const x1 = x0 + 32 / FAIXAS_BANDEIRA + 0.15; // um tiquinho de sobra para não aparecer fresta entre as faixas
    const amp = (3.4 * (1 - i / (FAIXAS_BANDEIRA - 1)) ** 1.3).toFixed(2); // a ponta solta (esquerda) balança mais
    return `<i style="clip-path:inset(0 ${(100 - x1).toFixed(2)}% 0 ${x0.toFixed(2)}%);--a:${amp}px;animation-delay:${(-i * 0.1).toFixed(2)}s"></i>`;
  }).join('');
  const ESTRELAS_MOLDURA = [[-62, 66, 0], [-150, 64, 0.7], [18, 63, 1.4], [118, 67, 2.1], [-102, 72, 2.8], [160, 62, 3.5]]
    .map(([g, r, d]) => `<i class="tg-est" style="left:${Math.round(80 + r * Math.cos((g * Math.PI) / 180))}px;top:${Math.round(80 + r * Math.sin((g * Math.PI) / 180))}px;animation-delay:${d}s"></i>`).join('');
  const molduraTgaHtml = () => `<span class="pc-moldura mf-tga" aria-hidden="true">
    <img class="tg-estatica" src="/premios/tga-moldura.webp" alt="" draggable="false">
    <span class="tg-anim"><span class="tg-raios-caixa tg-raios-trofeu"><i class="tg-raios"></i></span>
      <img src="/premios/tga-m-base.webp" alt="" draggable="false">
      <span class="tg-bandeira">${bandeiraHtml()}</span>
      <img class="tg-ctrl tg-ctrl1" src="/premios/tga-m-ctrl1.webp" alt="" draggable="false">
      <img class="tg-ctrl tg-ctrl2" src="/premios/tga-m-ctrl2.webp" alt="" draggable="false">
      <img class="tg-trofeu" src="/premios/tga-m-trofeu.webp" alt="" draggable="false"></span>
    <i class="tg-luz"></i>${ESTRELAS_MOLDURA}</span>`;
  // título: raios girando atrás da coroa, luz passando na placa e a linha de baixo gritando em RGB
  const tituloTgaHtml = (p) => `<div class="pc-tga-titulo" title="Campeão: ${esc(p.titulo)}">
    <span class="tg-raios-caixa tg-raios-coroa"><i class="tg-raios"></i></span><img class="tg-faixa" src="/premios/tga-titulo-base.webp" alt="" draggable="false">
    <i class="tg-luz"></i><i class="tg-est" style="left:9%;top:58%;animation-delay:1.1s"></i><i class="tg-est" style="left:91%;top:58%;animation-delay:2.2s"></i>
    <span class="tg-texto">${p.l1 ? `<small style="font-size:${tamanhoDoTexto(p.l1, 9.5, 150)}px">${esc(p.l1)}</small>` : ''}<b style="font-size:${tamanhoDoTexto(p.l2, 11.5, 165)}px">${esc(p.l2)}</b></span></div>`;
  // borda: as cores giram em volta do cartão (como LED RGB) por baixo do brilho e da sombra do desenho;
  // os enfeites dos cantos ficam por cima, parados
  const bordaTgaHtml = () => '<div class="tga-borda" aria-hidden="true"><span class="tb-brilho"><i></i></span><i class="tb-cor"></i><i class="tb-barra"></i><i class="tb-enfeites"></i><i class="tb-luz"></i></div>';
  // ----- Kit Futebol: o campeão troca as 2 cores principais (o verde e o branco das fitas) -----
  // Cada imagem que muda de cor tem um "mapa" (mesmo tamanho): o vermelho diz quanto do pixel é a cor
  // principal e o verde quanto é a segunda cor. A página pinta uma vez cada combinação de cores
  // (num canvas) e guarda; até ficar pronta, aparece a original. O brilho de referência (ref) diz que
  // brilho vira a cor escolhida: mais escuro fica mais escuro, mais claro vai para o branco.
  const FUT_PADRAO = ['#16a816', '#ffffff'];
  const FUT_REFS = { 'fut-m-base': [0.831, 1], 'fut-borda': [0.706, 1], 'fut-t-base': [0.616, 0.992], 'fut-t-fitas': [0.616, 0.992] };
  const FUT_PINTADAS = new Map(); // `${imagem}|${cor1}|${cor2}` -> endereço pronto (ou a promessa)
  const coresDoFut = (p) => (p?.cores && /^#[0-9a-f]{6}$/i.test(p.cores[0]) && /^#[0-9a-f]{6}$/i.test(p.cores[1]) ? p.cores.map((c) => c.toLowerCase()) : null);
  const carregarImg = (src) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src; });
  async function pintarFut(nome, cores) {
    const [img, mapa] = await Promise.all([carregarImg(`/premios/${nome}.webp`), carregarImg(`/premios/${nome}-mapa.webp`)]);
    const cv = document.createElement('canvas');
    cv.width = img.naturalWidth;
    cv.height = img.naturalHeight;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    cx.drawImage(mapa, 0, 0, cv.width, cv.height);
    const m = cx.getImageData(0, 0, cv.width, cv.height).data;
    cx.clearRect(0, 0, cv.width, cv.height);
    cx.drawImage(img, 0, 0);
    const dados = cx.getImageData(0, 0, cv.width, cv.height);
    const d = dados.data;
    const [r1, r2] = FUT_REFS[nome];
    const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const C = [rgb(cores[0]), rgb(cores[1])];
    const ref = [r1, r2];
    for (let i = 0; i < d.length; i += 4) {
      const w1 = m[i] / 255;
      const w2 = m[i + 1] / 255;
      if (!w1 && !w2) continue;
      const v = Math.max(d[i], d[i + 1], d[i + 2]) / 255;
      const novo = [0, 0, 0];
      for (let k = 0; k < 2; k++) {
        const w = k ? w2 : w1;
        if (!w) continue;
        const s = v / ref[k];
        const t = s > 1 ? Math.min(1, (s - 1) / Math.max(1 / ref[k] - 1, 1e-3)) : 0;
        for (let c = 0; c < 3; c++) novo[c] += w * (s > 1 ? C[k][c] + (255 - C[k][c]) * t : C[k][c] * s);
      }
      const resto = 1 - w1 - w2;
      for (let c = 0; c < 3; c++) d[i + c] = Math.round(d[i + c] * resto + novo[c]);
    }
    cx.putImageData(dados, 0, 0);
    const blob = await new Promise((ok) => cv.toBlob(ok, 'image/png'));
    return URL.createObjectURL(blob);
  }
  // o endereço da imagem nas cores da pessoa (ou o original, enquanto pinta ou se forem as cores padrão)
  function urlFut(nome, cores) {
    const orig = `/premios/${nome}.webp`;
    if (!cores || !FUT_REFS[nome] || (cores[0] === FUT_PADRAO[0] && cores[1] === FUT_PADRAO[1])) return { url: orig, chave: '' };
    const chave = `${nome}|${cores[0]}|${cores[1]}`;
    const pronto = FUT_PINTADAS.get(chave);
    if (typeof pronto === 'string') return { url: pronto, chave: '' };
    if (!pronto) {
      FUT_PINTADAS.set(chave, pintarFut(nome, cores).then((url) => {
        FUT_PINTADAS.set(chave, url);
        // troca nas peças que já estão na tela
        for (const el of document.querySelectorAll(`[data-fut="${CSS.escape(chave)}"]`)) {
          if (el.tagName === 'IMG') el.src = url;
          else if (el.dataset.futComo === 'borda') el.style.borderImageSource = `url("${url}")`;
          else el.style.backgroundImage = `url("${url}")`;
          el.removeAttribute('data-fut');
        }
      }).catch(() => FUT_PINTADAS.set(chave, orig)));
    }
    return { url: orig, chave };
  }
  // pinta antes de precisar (quando chegam as cores de alguém)
  function prepararCoresDoFut() {
    for (const us of Object.values(S.premios?.usando || {})) {
      const c = coresDoFut({ cores: us?.cores?.futebol });
      if (c) for (const nome of Object.keys(FUT_REFS)) urlFut(nome, c);
    }
  }
  const imgFut = (nome, cores, cls = '') => { const u = urlFut(nome, cores); return `<img${cls ? ` class="${cls}"` : ''} src="${esc(u.url)}"${u.chave ? ` data-fut="${esc(u.chave)}"` : ''} alt="" draggable="false">`; };
  // moldura: a bola quica (fica por cima da foto, numa camada própria), as estrelas piscam e a luz corre pelo anel
  const molduraFutHtml = (p) => {
    const c = coresDoFut(p);
    return `<span class="pc-moldura mf-fut" aria-hidden="true">${imgFut('fut-m-base', c)}<i class="tg-luz"></i>
      <i class="tg-est" style="left:128px;top:50px"></i><i class="tg-est" style="left:136px;top:38px;animation-delay:1.6s"></i><i class="tg-est" style="left:133px;top:90px;animation-delay:2.9s"></i></span>
      <span class="pc-moldura mf-fut mf-fut-frente" aria-hidden="true"><img class="fut-bola" src="/premios/fut-m-bola.webp" alt="" draggable="false"></span>`;
  };
  // borda: a arte esticada em volta do cartão (9 pedaços), a bola desenhada girando por cima da pintada,
  // graminhas voando dela e o troféu brilhando
  const GRAMA = [[-30, -22, -70, 0], [-36, -8, -110, 0.45], [-22, -32, -35, 0.9], [26, -26, 50, 0.2], [36, -10, 100, 0.65], [16, -36, 25, 1.1], [-28, -16, -80, 1.35], [30, -20, 70, 1.55]]
    .map(([dx, dy, r, d]) => `<i style="--dx:${dx}px;--dy:${dy}px;--r:${r}deg;animation-delay:${d}s"></i>`).join('');
  const bordaFutHtml = (p) => {
    const u = urlFut('fut-borda', coresDoFut(p));
    return `<div class="fut-borda" aria-hidden="true"><i class="fb-arte" style="border-image-source:url(&quot;${esc(u.url)}&quot;)"${u.chave ? ` data-fut="${esc(u.chave)}" data-fut-como="borda"` : ''}></i>
      <span class="fb-trofeu"><i class="fb-aura"></i><img src="/premios/fut-b-trofeu.webp" alt="" draggable="false"><i class="tg-luz"></i>
        <i class="tg-est" style="left:30%;top:6%"></i><i class="tg-est" style="left:74%;top:14%;animation-delay:2.1s"></i></span>
      <span class="fb-bola"><img src="/premios/fut-bola-giro.webp" alt="" draggable="false"></span>
      <span class="fb-grama">${GRAMA}</span></div>`;
  };
  // título: raios girando atrás do troféu, fitas ondulando, a bola pulsando, o apito apitando
  const FAIXAS_FITA = 28;
  const tituloFutHtml = (p) => {
    const c = coresDoFut(p);
    const fitas = urlFut('fut-t-fitas', c);
    const faixas = Array.from({ length: FAIXAS_FITA }, (_, i) => {
      const x0 = (i * 100) / FAIXAS_FITA;
      const lado = Math.abs(i + 0.5 - FAIXAS_FITA / 2) / (FAIXAS_FITA / 2); // 0 no meio, 1 nas pontas
      return `<i style="clip-path:inset(0 ${(100 - x0 - 100 / FAIXAS_FITA - 0.15).toFixed(2)}% 0 ${x0.toFixed(2)}%);--a:${(0.4 + 1.1 * lado).toFixed(2)}px;animation-delay:${(-lado * 1.4).toFixed(2)}s;background-image:url(&quot;${esc(fitas.url)}&quot;)"${fitas.chave ? ` data-fut="${esc(fitas.chave)}"` : ''}></i>`;
    }).join('');
    const cor = c?.[0] || FUT_PADRAO[0];
    return `<div class="pc-fut-titulo" title="Campeão: ${esc(p.titulo)}" style="--c1:${esc(cor)}">
      <span class="tg-raios-caixa ft-raios"><i class="tg-raios"></i></span>${imgFut('fut-t-base', c, 'ft-camada')}
      <span class="ft-fitas">${faixas}</span>
      <i class="ft-aura"></i><img class="ft-camada ft-bola" src="/premios/fut-t-bola.webp" alt="" draggable="false">
      <span class="ft-camada ft-apito"><img src="/premios/fut-t-apito.webp" alt="" draggable="false"></span><i class="ft-som"></i><i class="ft-som" style="animation-delay:.12s"></i><i class="ft-som" style="animation-delay:.24s"></i>
      <i class="tg-luz"></i><i class="tg-est" style="left:31.2%;top:25%"></i><i class="tg-est" style="left:68.5%;top:25%;animation-delay:1.9s"></i><i class="tg-est" style="left:49.6%;top:6%;animation-delay:3.1s"></i>
      <span class="tg-texto ft-texto">${p.l1 ? `<small style="font-size:${tamanhoDoTexto(p.l1, 9.5, 150)}px">${esc(p.l1)}</small>` : ''}<b style="font-size:${tamanhoDoTexto(p.l2, 12, 150)}px">${esc(p.l2)}</b></span></div>`;
  };
  // ----- Kits feitos em camadas (Cinema, Medieval, Samurai, Halloween, Cyberpunk, Música) -----
  // Moldura: a arte num quadro de 320 px (o furo no centro, raio 87), mostrado com 160 px; a camada
  // "frente" fica por cima da foto. Borda: a arte em 9 pedaços (border-image), e camadas com os mesmos
  // pedaços (.kb) para o que se mexe ou brilha junto com a borda. Título: camadas do mesmo tamanho.
  // Os enfeites (fx) ficam em % da arte; o movimento de cada um está no style.css (procure "Kit <nome>").
  const pct = (v, total) => +((v / total) * 100).toFixed(2);
  const fxEm = (W, H) => (cls, x, y, w, h, est = '', dentro = '') => `<i class="fx ${cls}" style="left:${pct(x, W)}%;top:${pct(y, H)}%;width:${pct(w, W)}%;height:${pct(h, H)}%;${est}">${dentro}</i>`;
  const fxM = fxEm(320, 320);
  const imgKit = (arq, cls = '', est = '') => `<img class="kc${cls ? ` ${cls}` : ''}" src="/premios/${arq}.webp" alt="" draggable="false"${est ? ` style="${est}"` : ''}>`;
  const kb = (arq, cls = '') => `<i class="kb${cls ? ` ${cls}` : ''}" style="border-image-source:url(&quot;/premios/${arq}.webp&quot;)"></i>`;
  const molduraKit = (id, extras = '', frente = '') => `<span class="pc-moldura mf-kit mf-${id}" aria-hidden="true">${imgKit(`${id}-m`)}${extras}</span>`
    + (frente ? `<span class="pc-moldura mf-kit mf-kit-frente mf-${id}" aria-hidden="true">${frente}</span>` : '');
  const bordaKit = (id, extras = '') => `<div class="kit-borda kb-${id}" aria-hidden="true">${kb(`${id}-b`)}${extras}</div>`;
  const tituloKit = (id, p, caber, extras = '', atras = '') => `<div class="kit-titulo kt-${id}" title="Campeão: ${esc(p.titulo)}">${atras}${imgKit(`${id}-t`, 'kt-base')}${extras}
    <span class="tg-texto kt-texto">${p.l1 ? `<small style="font-size:${tamanhoDoTexto(p.l1, 9.5, caber)}px">${esc(p.l1)}</small>` : ''}<b style="font-size:${tamanhoDoTexto(p.l2, 12, caber)}px" data-t="${esc(p.l2)}">${esc(p.l2)}</b></span></div>`;
  // pétalas (ou outra imagem) caindo: [x, y, tamanho, deslocamento x, queda, giro, duração, atraso, qual]
  const caindo = (fx, lista, arq = 'kit-petala') => lista.map(([x, y, s, dx, dy, r, t, d, n]) => fx('fx-cai', x, y, s, s, `--dx:${dx}px;--dy:${dy}px;--r:${r}deg;--t:${t}s;--d:${d}s`, `<img src="/premios/${arq}${n}.webp" alt="">`)).join('');
  // morcego e aranha desenhados (SVG)
  const MORCEGO_KIT = '<svg viewBox="0 0 40 20"><path d="M20 6c-1-2-1-4 0-5 1 1 1 3 0 5 1-1 3-1 4 0 3-4 9-5 16-3-4 1-6 3-7 6-2-1-4-1-5 1-2-1-3-1-4 1-1-1-2-2-4-2-2 0-3 1-4 2-1-2-2-2-4-1-1-2-3-2-5-1-1-3-3-5-7-6 7-2 13-1 16 3 1-1 3-1 4 0z" fill="#16101c"/></svg>';
  const ARANHA_KIT = '<svg viewBox="0 0 20 22"><path d="M10 0v8" stroke="#ddd" stroke-width=".6"/><g stroke="#111" stroke-width="1.1" fill="none" stroke-linecap="round"><path d="M8 11 3 7M8 12 2 12M8 13 3 17M8 14 5 20M12 11l5-4M12 12h6M12 13l5 4M12 14l3 6"/></g><ellipse cx="10" cy="12.5" rx="3" ry="3.6" fill="#111"/><circle cx="10" cy="8.6" r="2" fill="#111"/><circle cx="9.2" cy="8.4" r=".5" fill="#f33"/><circle cx="10.8" cy="8.4" r=".5" fill="#f33"/></svg>';
  // Samurai: pétalas caindo, brilho cortando a katana, olhos da máscara pulsando; na borda o sol pulsa e
  // as nuvens descem em cascata; no título o sol tem halo e as nuvenzinhas de baixo andam
  const fxSt = fxEm(666, 236);
  const KIT_SAMURAI = {
    nome: 'Anime e samurai', estatica: '/premios/samurai-m.webp', classeBorda: 'pc-kit-samurai',
    moldura: () => molduraKit('samurai',
      `<i class="fx fx-luz mf-luz"></i>${fxM('fx-brilho olho', 247, 209, 18, 18, '--d:0s')}${fxM('fx-brilho olho', 274, 209, 18, 18, '--d:.15s')}`,
      caindo(fxM, [[120, 40, 16, -60, 150, -200, 5.5, 0, 1], [200, 30, 13, -80, 170, 260, 6.5, 1.8, 3], [250, 70, 14, -70, 140, -160, 6, 3.6, 5], [90, 80, 12, -40, 160, 220, 7, 2.6, 7]])),
    borda: () => bordaKit('samurai', `${kb('samurai-b-nuvens', 'kb-nuvem n1')}${kb('samurai-b-nuvens', 'kb-nuvem n2')}<i class="fx fx-brilho sol-b"></i>
      <span class="kb-petalas">${caindo((cls, x, y, w, h, est, dentro) => `<i class="fx ${cls}" style="left:${x}px;top:${y}px;width:${w}px;height:${w}px;${est}">${dentro}</i>`,
        [[30, 30, 13, 30, 200, 240, 7, 0, 2], [60, 20, 11, 50, 240, -200, 8, 2.5, 4], [16, 60, 12, 20, 180, 180, 6.5, 4.6, 6], [250, 160, 12, -40, 190, -220, 7.5, 1.4, 8]])}</span>`),
    titulo: (p) => tituloKit('samurai', p, 150,
      `${imgKit('samurai-t-nuvens', 'kt-nuvens')}${fxSt('fx-halo', 252, -18, 150, 136)}<i class="fx fx-luz kt-luz"></i>
      ${fxSt('fx-brilho olho', 577, 128, 16, 16)}${fxSt('fx-brilho olho', 607, 128, 16, 16, '--d:.2s')}
      ${caindo(fxSt, [[300, 10, 14, -90, 120, -200, 5, 0, 1], [420, 0, 12, -70, 140, 240, 6, 2, 3], [180, 20, 12, -60, 120, 200, 5.5, 3.5, 5]])}`),
  };
  // Medieval: brilho no fio das espadas, gema pulsando e coroa cintilando; na borda o dragão respira,
  // solta brasas e às vezes cospe fogo, e as cortinas balançam; no título as asas batem
  const fxMd = fxEm(662, 250);
  const brasas = (n) => Array.from({ length: n }, (_, i) => `<i class="fx brasa" style="--d:${(i * 0.55).toFixed(2)}s;--dx:${[-6, -10, -3, -12, -7][i % 5]}px"></i>`).join('');
  const KIT_MEDIEVAL = {
    nome: 'Fantasia medieval', estatica: '/premios/medieval-m.webp', classeBorda: 'pc-kit-medieval',
    moldura: () => molduraKit('medieval',
      `<i class="fx fx-luz md-espada e"></i><i class="fx fx-luz md-espada d"></i>${fxM('fx-brilho gema', 251, 220, 24, 24)}${fxM('fx-brilho gema', 152, 49, 16, 16, '--d:.8s')}
      <i class="tg-est" style="left:120px;top:42px"></i><i class="tg-est" style="left:200px;top:40px;animation-delay:1.4s"></i><i class="tg-est" style="left:160px;top:12px;animation-delay:2.6s"></i>`),
    borda: () => bordaKit('medieval', `${kb('medieval-b-cortina-e', 'anim cortina e')}${kb('medieval-b-cortina-d', 'anim cortina d')}
      <span class="md-coroa"><img src="/premios/medieval-b-coroa.webp" alt=""><i class="tg-est" style="left:20%;top:30%"></i><i class="tg-est" style="left:78%;top:28%;animation-delay:1.7s"></i></span>
      <i class="fx fx-brilho gema md-gema-b"></i>
      <span class="md-dragao"><img src="/premios/medieval-b-dragao.webp" alt=""><span class="md-boca">${brasas(5)}<img class="fx md-fogo" src="/premios/kit-chama2.webp" alt=""></span></span>`),
    titulo: (p) => tituloKit('medieval', p, 150,
      `${imgKit('medieval-t-asa-e', 'md-asa e')}${imgKit('medieval-t-asa-d', 'md-asa d')}${fxMd('fx-brilho gema', 313, 198, 26, 26)}
      <i class="tg-est" style="left:45%;top:10%"></i><i class="tg-est" style="left:54.5%;top:8%;animation-delay:1.3s"></i><i class="tg-est" style="left:50%;top:2%;animation-delay:2.5s"></i>
      <span class="md-faiscas">${Array.from({ length: 6 }, (_, i) => `<i class="fx faisca-ouro" style="left:${42 + (i * 3.1) % 16}%;--d:${(i * 0.45).toFixed(2)}s"></i>`).join('')}</span>`),
  };
  // Halloween: abóbora tremulando, fantasma flutuando (o rabinho balança), morcego batendo asas e uma
  // aranha descendo na teia; na borda as velas tremulam, a lua pulsa com morcegos passando e a abóbora
  // acende; no título a lua pulsa, morcegos voam, as janelas piscam e aranhas descem nas teias
  const fxHw = fxEm(668, 296);
  const aranha = (fx, x, y, w, h, d) => fx('hw-aranha', x, y, w, h, `--d:${d}s`, `<span>${ARANHA_KIT}</span>`);
  const morcegoVoando = (fx, x, y, w, h, d, t) => fx('hw-voa', x, y, w, h, `--d:${d}s;--t:${t}s`, `<span>${MORCEGO_KIT}</span>`);
  const KIT_HALLOWEEN = {
    nome: 'Halloween', estatica: '/premios/halloween-m-inteira.webp', classeBorda: 'pc-kit-halloween',
    moldura: () => molduraKit('halloween',
      `${fxM('fx-brilho abobora', 50, 38, 66, 52)}${aranha(fxM, 256, 70, 14, 16, 0)}${imgKit('halloween-m-morcego', 'hw-morcego')}`,
      imgKit('halloween-m-fantasma', 'hw-fantasma')),
    borda: () => bordaKit('halloween', `<i class="fx fx-brilho hw-lua"></i>
      <span class="hw-ceu">${morcegoVoando((c, x, y, w, h, e, d) => `<i class="fx ${c}" style="right:${x}px;top:${y}px;width:${w}px;height:${h}px;${e}">${d}</i>`, 0, 20, 18, 9, 0, 6)}${morcegoVoando((c, x, y, w, h, e, d) => `<i class="fx ${c}" style="right:${x}px;top:${y}px;width:${w}px;height:${h}px;${e}">${d}</i>`, -10, 45, 14, 7, 3.1, 7)}</span>
      <i class="fx vela" style="left:4px;bottom:24px"></i><i class="fx vela" style="left:21px;bottom:43px;--d:.6s"></i><i class="fx vela" style="left:39px;bottom:18px;--d:1.1s"></i>
      <i class="fx fx-brilho abobora hw-abobora-b"></i>`),
    titulo: (p) => tituloKit('halloween', p, 150,
      `${fxHw('fx-brilho hw-lua-t', 215, -45, 240, 240)}${[[325, 68], [325, 108], [293, 109], [365, 109]].map(([x, y], i) => fxHw('janela', x, y, 14, 14, `--d:${[0, 1.7, 0.9, 2.6][i]}s;--t:${[4.1, 5.3, 3.7, 4.7][i]}s`)).join('')}
      ${morcegoVoando(fxHw, 470, 30, 34, 17, 0, 7)}${morcegoVoando(fxHw, 520, 60, 26, 13, 3.5, 8)}
      ${aranha(fxHw, 89, 88, 16, 18, 0)}${aranha(fxHw, 569, 88, 16, 18, 3)}
      ${fxHw('fx-brilho abobora', 55, 185, 60, 50)}${fxHw('fx-brilho abobora', 555, 185, 60, 50, '--d:.8s')}`),
  };
  // Música: disco de DJ girando, barras do equalizador dançando e brilho iridescente; na borda a forma
  // de onda dança, o play pulsa e os fones batem no ritmo; no título lasers varrem, as colunas de LED
  // dançam e os discos giram
  const fxMu = fxEm(624, 372);
  const tiras = (arq, x0, x1, W, n, cls, ritmo) => Array.from({ length: n }, (_, i) => {
    const a = x0 + ((x1 - x0) * i) / n;
    const b = x0 + ((x1 - x0) * (i + 1)) / n;
    return imgKit(arq, cls, `clip-path:inset(0 ${(100 - pct(b, W) - 0.1).toFixed(2)}% 0 ${pct(a, W)}%);--d:${(-(i * 0.37) % ritmo).toFixed(2)}s;--t:${(ritmo * (0.8 + ((i * 7) % 5) * 0.12)).toFixed(2)}s`);
  }).join('');
  const disco = (fx, x, y, w, h, extra = '') => fx('mu-disco', x, y, w, h, extra, '<i></i>');
  const KIT_MUSICA = {
    nome: 'Música', estatica: '/premios/musica-m.webp', classeBorda: 'pc-kit-musica',
    moldura: () => molduraKit('musica', `${disco(fxM, 38, 14, 86, 76)}<i class="fx fx-luz mu-iris"></i>${tiras('musica-m-barras', 196, 292, 320, 10, 'mu-barra', 0.9)}`),
    borda: () => bordaKit('musica', `<span class="mu-eq">${Array.from({ length: 14 }, (_, i) => `<img src="/premios/musica-b-eq.webp" alt="" style="clip-path:inset(0 ${(100 - ((i + 1) * 100) / 14 - 0.1).toFixed(2)}% 0 ${((i * 100) / 14).toFixed(2)}%);--d:${(-(i * 0.29) % 0.8).toFixed(2)}s;--t:${(0.7 + (i % 4) * 0.12).toFixed(2)}s">`).join('')}</span>
      <img class="mu-fone" src="/premios/musica-b-fone.webp" alt=""><span class="mu-disco-b"><i></i></span><img class="mu-play" src="/premios/musica-b-play.webp" alt="">`),
    titulo: (p) => tituloKit('musica', p, 170,
      `${tiras('musica-t-colunas', 138, 238, 624, 10, 'mu-coluna', 0.8)}${tiras('musica-t-colunas', 402, 508, 624, 10, 'mu-coluna', 0.8)}
      ${disco(fxMu, 42, 236, 98, 36)}${disco(fxMu, 502, 236, 98, 36, 'animation-delay:-.4s')}
      ${fxMu('mu-laser', 60, 140, 190, 3)}${fxMu('mu-laser b', 60, 150, 170, 2)}${fxMu('mu-laser d', 374, 140, 190, 3)}${fxMu('mu-laser d b', 394, 150, 170, 2)}`),
  };
  // Cyberpunk: mira da lente escaneando, faíscas no conector e em pontos soltos e um glitch de vez em
  // quando; na borda o olho da caveira pisca, o triângulo de aviso pisca devagar e os cabos balançam;
  // no título os olhos pulsam, os estilhaços tremem, linhas de varredura passam e o texto dá glitch
  const fxCy = fxEm(608, 377);
  const faisca = (fx, x, y, s, d, t, n) => fx('cy-faisca', x, y, s, s, `--d:${d}s;--t:${t}s`, `<img src="/premios/kit-faisca${n}.webp" alt="">`);
  const KIT_CYBER = {
    nome: 'Cyberpunk', estatica: '/premios/cyber-m.webp', classeBorda: 'pc-kit-cyber',
    moldura: () => molduraKit('cyber',
      `${fxM('cy-lente', 61, 12, 48, 48, '', '<i></i>')}${imgKit('cyber-m', 'cy-glitch g1')}${imgKit('cyber-m', 'cy-glitch g2')}`
      + faisca(fxM, 270, 196, 30, 0, 2.2, 1) + faisca(fxM, 276, 210, 22, 1.1, 2.2, 3) + faisca(fxM, 40, 160, 20, 3.3, 7.3, 2)
      + faisca(fxM, 140, 280, 18, 5.1, 6.1, 4) + faisca(fxM, 240, 50, 20, 2.4, 8.2, 5) + faisca(fxM, 292, 150, 16, 6.2, 9.1, 6)),
    borda: () => bordaKit('cyber', `${kb('cyber-b-cabos', 'cy-cabos')}<i class="fx cy-olho"></i>
      <span class="cy-aviso"><img src="/premios/cyber-b-aviso.webp" alt=""><i class="fx fx-brilho"></i></span>`),
    titulo: (p) => tituloKit('cyber', p, 190,
      `${imgKit('cyber-t-cacos', 'cy-cacos')}${fxCy('fx-brilho cy-olho-t', 278, 93, 20, 20)}${fxCy('fx-brilho cy-olho-t', 322, 93, 20, 20, '--d:.1s')}${fxCy('cy-varredura', 78, 158, 450, 120)}`),
  };
  // Cinema: a claquete balança e às vezes bate, o rolo de filme se mexe, as lâmpadas do anel apagam
  // devagar em sentido horário (e de vez em quando voltam no anti-horário) e a estatueta brilha; na
  // borda os holofotes balançam (um às vezes falha), as lâmpadas correm e o rolo gira; no título os
  // holofotes varrem, a estrela pulsa e as lâmpadas correm
  const fxCi = fxEm(659, 238);
  const LAMPADAS_CINEMA = [[162, 51], [190, 56], [219, 68], [245, 87], [259, 108], [233, 243], [161, 268], [132, 264], [106, 253], [86, 235], [71, 218], [97, 74], [134, 56]];
  const lampadasApagando = () => LAMPADAS_CINEMA.map(([x, y], i) => {
    const n = LAMPADAS_CINEMA.length;
    return fxM('ci-apaga', x - 9, y - 9, 18, 18, `--d:${((i / n) * 6).toFixed(2)}s`) + fxM('ci-apaga volta', x - 9, y - 9, 18, 18, `--d:${(13 + ((n - 1 - i) / n) * 3.2).toFixed(2)}s`);
  }).join('');
  const facho = (lado, est) => `<span class="ci-facho ${lado}" style="${est}"><i></i></span>`;
  const KIT_CINEMA = {
    nome: 'Cinema', estatica: '/premios/cinema-m-inteira.webp', classeBorda: 'pc-kit-cinema',
    moldura: () => molduraKit('cinema',
      `${lampadasApagando()}${imgKit('cinema-m-rolo', 'ci-rolo')}<i class="fx fx-luz ci-luz-est"></i>`,
      `<span class="ci-claq">${imgKit('cinema-m-claquete')}${imgKit('cinema-m-braco', 'ci-braco')}</span>`),
    borda: () => bordaKit('cinema', `${kb('cinema-b-luz1', 'ci-luz l1')}${kb('cinema-b-luz2', 'ci-luz l2')}${kb('cinema-b-luz3', 'ci-luz l3')}
      ${facho('e', 'left:22px;top:28px')}${facho('d falha', 'right:26px;top:28px')}
      <img class="ci-rolo-b" src="/premios/cinema-b-rolo.webp" alt=""><span class="ci-est-b"><img src="/premios/cinema-b-estatueta.webp" alt=""><i class="tg-luz"></i></span>`),
    titulo: (p) => tituloKit('cinema', p, 150,
      `${imgKit('cinema-t-luz1', 'ci-luz l1')}${imgKit('cinema-t-luz2', 'ci-luz l2')}${imgKit('cinema-t-luz3', 'ci-luz l3')}${imgKit('cinema-t-estrela', 'ci-estrela')}
      <span class="ci-fachos">${facho('e', 'left:26%;top:22%')}${facho('d', 'left:74%;top:22%')}</span><i class="fx fx-luz ci-luz-est-t"></i>`),
  };
  // o catálogo de kits: nome, a moldura parada (para o chat e as listas) e como desenhar cada peça
  const KITS = {
    tga: { nome: 'Gamer (TGA 2026)', estatica: '/premios/tga-moldura.webp', classeBorda: 'pc-tga', moldura: molduraTgaHtml, borda: bordaTgaHtml, titulo: tituloTgaHtml },
    cinema: KIT_CINEMA,
    samurai: KIT_SAMURAI,
    medieval: KIT_MEDIEVAL,
    halloween: KIT_HALLOWEEN,
    musica: KIT_MUSICA,
    cyber: KIT_CYBER,
    futebol: { nome: 'Futebol', estatica: '/premios/fut-moldura.webp', classeBorda: 'pc-fut', moldura: molduraFutHtml, borda: bordaFutHtml, titulo: tituloFutHtml, cores: FUT_PADRAO },
  };
  function molduraDoCartao(pid, e) {
    const p = pecaDe(pid, 'moldura');
    if (p) return KITS[p.kit].moldura(p);
    if (campeaoDoTermo(pid)) return molduraDoCampeaoHtml();
    return molduraHtml(e.moldura, 'pc-moldura', true);
  }
  const temMolduraNoCartao = (pid, e) => !!(MOLDURAS[e.moldura] || campeaoDoTermo(pid) || pecaDe(pid, 'moldura'));
  // a borda do kit (se ligada) no lugar da do Termo: a classe vai no cartão e o desenho dentro dele
  function bordaDoCartao(el, pid) {
    const p = pecaDe(pid, 'borda');
    for (const k of Object.values(KITS)) el.classList.toggle(k.classeBorda, !!p && KITS[p.kit] === k);
    el.classList.toggle('pc-kit', !!p);
    el.classList.toggle('pc-campeao', !p && campeaoDoTermo(pid));
  }
  function bordaDoKitHtml(pid) {
    const p = pecaDe(pid, 'borda');
    return p ? KITS[p.kit].borda(p) : '';
  }
  function tituloDoKitHtml(pid) {
    const p = pecaDe(pid, 'titulo');
    return p ? KITS[p.kit].titulo(p) : '';
  }
  function premiosDoTermoHtml(pid) {
    const i = pid && S.termo?.premios?.top ? S.termo.premios.top.indexOf(pid) : -1;
    const n = S.termo?.titulos?.[pid] || 0;
    if (i < 0 && !n) return '';
    const linhas = [];
    if (i >= 0) linhas.push(`${MEDALHAS[i]} ${i === 0 ? 'Campeão' : `${i + 1}º lugar`} do Termo de ${esc(nomeDoMes(S.termo.premios.mes))}`);
    if (n > (i === 0 ? 1 : 0)) linhas.push(`🏆 ${n}x campeão do Termo`);
    return `<div class="pc-premio">${linhas.join('<br>')}</div>`;
  }
  const quadradinhos = (cores) => `<span class="tm-mini">${cores.map((c) => `<span>${[...c].map((x) => `<i class="tm-${x}"></i>`).join('')}</span>`).join('')}</span>`;
  function termoMsgHtml(m, cls, attrs, acoes, d) {
    const t = m.termo;
    const quem = `<b style="color:${esc(corP(m.alvo))}">${esc(nomeP(m.alvo))}</b>`;
    const frase = t.n ? `${quem} acertou o Termo de hoje em <b>${t.n}/6</b>${t.seq > 1 ? ` <span class="tm-seq" title="Dias seguidos acertando">🔥 ${t.seq} dias seguidos</span>` : ''}`
      : `${quem} não acertou o Termo de hoje`;
    return `<div class="msg termo-msg${cls}" ${attrs}>${avatar({ pid: m.alvo, name: nomeP(m.alvo), color: corP(m.alvo) })}
      <div class="tm-texto"><div>${frase}</div>${quadradinhos(t.cores || [])}<span class="m-time" title="${esc(d.toLocaleString('pt-BR'))}">${quando(d)}</span></div>${acoes}</div>`;
  }
  function termoDiaHtml(m, cls, attrs, acoes, d) {
    const t = m.termoDia;
    const top = (t.top || []).slice(0, 5);
    const lista = top.map((x, i) => `<span>${i + 1}º <b style="color:${esc(corP(x.pid))}">${esc(nomeP(x.pid))}</b> <small>${x.n ? `${x.n}/6` : 'não acertou'}</small></span>`).join('');
    return `<div class="msg boas-vindas jogo-mes${cls}" ${attrs}>${STICKERS[m.figura] || STICKERS[0]}
      <div class="bv-texto"><div class="bv-frase">📅 Termo de ${esc(dataCurta(t.dia))}: a palavra era <span class="jm-jogo">${esc(String(t.palavra || '').toUpperCase())}</span> <small class="jm-tempo">(${t.total === 1 ? '1 pessoa jogou' : `${t.total} pessoas jogaram`})</small></div>
        ${lista ? `<div class="jm-podio">${lista}</div>` : ''}<span class="m-time" title="${esc(d.toLocaleString('pt-BR'))}">${quando(d)}</span></div>${acoes}</div>`;
  }
  function termoMesHtml(m, cls, attrs, acoes, d) {
    const t = m.termoMes;
    const top = t.top || [];
    if (!top.length) return '';
    const resto = top.slice(1, 5).map((x, i) => `<span>${MEDALHAS[i + 1] || `${i + 2}º`} <b style="color:${esc(corP(x.pid))}">${esc(nomeP(x.pid))}</b> <small>${x.pts} pts</small></span>`).join('');
    return `<div class="msg boas-vindas jogo-mes${cls}" ${attrs}>${STICKERS[m.figura] || STICKERS[0]}
      <div class="bv-texto"><div class="bv-frase">🏆 Campeão do Termo de ${esc(nomeDoMes(t.mes))}: <span class="jm-jogo">${esc(nomeP(top[0].pid))}</span> <small class="jm-tempo">(${top[0].pts} pontos, ${top[0].v} ${top[0].v === 1 ? 'acerto' : 'acertos'})</small></div>
        ${resto ? `<div class="jm-podio">${resto}</div>` : ''}<div class="tm-premio-aviso">Os 3 primeiros ganharam medalha no nome durante este mês 🥇🥈🥉, e o campeão, moldura e borda exclusivas no miniperfil.</div>
        <span class="m-time" title="${esc(d.toLocaleString('pt-BR'))}">${quando(d)}</span></div>${acoes}</div>`;
  }

  // ----- a janela do jogo -----
  function janelaDoTermo() {
    let el = document.getElementById('termoJanela');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'termoJanela';
    el.className = 'termo-janela';
    el.hidden = true;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Termo');
    document.body.appendChild(el);
    el.addEventListener('click', (e) => {
      if (e.target === el || e.target.closest('[data-termo-fechar]')) return fecharTermo();
      const aba = e.target.closest('[data-termo-aba]');
      if (aba) { TERMO.aba = aba.dataset.termoAba; return renderTermo(); }
      const casa = e.target.closest('[data-casa]');
      if (casa) { TERMO.cursor = Number(casa.dataset.casa); TERMO.erro = ''; return renderTermo(); }
      const k = e.target.closest('[data-tecla]');
      if (k) teclaDoTermo(k.dataset.tecla);
    });
    return el;
  }
  async function abrirTermo() {
    const el = janelaDoTermo();
    TERMO.aba = 'jogar';
    TERMO.erro = '';
    el.hidden = false;
    renderTermo();
    await carregarTermo();
  }
  function fecharTermo() {
    const el = document.getElementById('termoJanela');
    if (el) el.hidden = true;
  }
  async function carregarTermo() {
    try {
      const novo = await api('termo');
      if (TERMO.estado && novo.dia !== TERMO.estado.dia) limparLinhaDoTermo();
      TERMO.estado = novo;
    } catch (err) { TERMO.erro = err.message; }
    renderTermo();
  }
  // alguém terminou ou virou o dia: atualiza a janela aberta
  function termoAtualizar() {
    if (!document.getElementById('termoJanela')?.hidden) carregarTermo();
  }
  const TECLADO = ['QWERTYUIOP', 'ASDFGHJKL', '⏎ZXCVBNM⌫'];
  function renderTermo() {
    const el = janelaDoTermo();
    if (el.hidden) return;
    const st = TERMO.estado;
    const abas = [['jogar', 'Jogar'], ['hoje', '🏅 Hoje'], ['mes', '🏆 Mês']];
    let corpo = '';
    if (!st) corpo = `<p class="tm-aviso">${esc(TERMO.erro || 'Carregando…')}</p>`;
    else if (TERMO.aba === 'jogar') corpo = termoTabuleiroHtml(st);
    else if (TERMO.aba === 'hoje') corpo = termoRankingHojeHtml(st);
    else corpo = termoRankingMesHtml(st);
    el.innerHTML = `<div class="termo-caixa">
      <div class="tm-topo"><strong>${icon('termo')} Termo${st ? ` <small>${esc(dataCurta(st.dia))}</small>` : ''}</strong>
        <button type="button" class="icon-btn" data-termo-fechar title="Fechar (Esc)" aria-label="Fechar">${icon('close')}</button></div>
      <div class="tm-abas" role="tablist">${abas.map(([id, n]) => `<button type="button" role="tab" aria-selected="${TERMO.aba === id}" data-termo-aba="${id}">${n}</button>`).join('')}</div>
      <div class="tm-corpo">${corpo}</div></div>`;
    TERMO.revelar = -1;
  }
  function termoTabuleiroHtml(st) {
    const linhas = [];
    const usadas = {};
    const peso = { v: 3, a: 2, c: 1 };
    st.palpites.forEach(({ p, c }) => [...p].forEach((l, i) => { if ((peso[c[i]] || 0) > (peso[usadas[l]] || 0)) usadas[l] = c[i]; }));
    for (let r = 0; r < st.max; r++) {
      const g = st.palpites[r];
      const atual = !g && r === st.palpites.length && !st.fim;
      const letras = g ? [...g.p] : atual ? TERMO.letras.map((l) => l || ' ') : [...'     '];
      const anima = g && r === TERMO.revelar && !leve();
      linhas.push(`<div class="tm-linha${atual ? ' atual' : ''}${atual && TERMO.erro ? ' treme' : ''}">${[...letras].map((l, i) => {
        const cor = g ? ` tm-${g.c[i]}` : l.trim() ? ' cheia' : '';
        const aqui = atual && i === TERMO.cursor ? ' cursor' : '';
        return `<span class="tm-casa${cor}${aqui}${anima ? ' vira' : ''}"${anima ? ` style="animation-delay:${i * 0.18}s"` : ''}${atual ? ` data-casa="${i}" role="button" tabindex="-1" aria-label="Casa ${i + 1}${l.trim() ? `: ${l}` : ''}"` : ''}>${esc(l.trim())}</span>`;
      }).join('')}</div>`);
    }
    let fim = '';
    if (st.fim) {
      const n = st.palpites.length;
      fim = `<div class="tm-fim">${st.fim === 1 ? `🎉 Acertou em <b>${n}/6</b>!` : '😵 Não foi dessa vez.'} A palavra era <b class="tm-palavra">${esc(String(st.palavra || '').toUpperCase())}</b>.
        ${st.seq > 1 ? `<br>🔥 ${st.seq} dias seguidos acertando.` : ''}<br><span class="muted small">Seu resultado apareceu no #termo (só as cores). Volte amanhã para a próxima palavra!</span></div>`;
    }
    const teclado = st.fim ? '' : `<div class="tm-teclado">${TECLADO.map((linha) => `<div>${[...linha].map((k) => {
      const especial = k === '⏎' || k === '⌫';
      const nome = k === '⏎' ? 'Enter' : k === '⌫' ? 'Apagar' : k;
      return `<button type="button" class="tm-tecla${especial ? ' larga' : ''}${usadas[k] ? ` tm-${usadas[k]}` : ''}" data-tecla="${nome}" aria-label="${nome}">${k}</button>`;
    }).join('')}</div>`).join('')}</div>`;
    return `<div class="tm-tabuleiro">${linhas.join('')}</div>
      <p class="tm-aviso${TERMO.erro ? ' erro' : ''}" aria-live="polite">${esc(TERMO.erro || (st.fim ? '' : st.palpites.length ? `Tentativa ${st.palpites.length + 1} de 6` : 'Digite uma palavra de 5 letras e aperte Enter. Clique numa casa (ou use as setas) para escrever nela. Acentos não precisam.'))}</p>
      ${fim}${teclado}`;
  }
  function termoRankingHojeHtml(st) {
    const linhas = st.hoje.map((x, i) => `<li><span class="tm-pos">${x.n ? MEDALHAS[i] || `${i + 1}º` : '–'}</span>${avatar({ pid: x.pid, name: nomeP(x.pid), color: corP(x.pid) })}
      <b class="ellipsis" style="color:${esc(corP(x.pid))}">${esc(nomeP(x.pid))}</b><span class="tm-n">${x.n ? `${x.n}/6` : 'não acertou'}</span><span class="tm-t muted small">${x.n ? tempoTermo(x.ms) : ''}</span></li>`).join('');
    return `${linhas ? `<ol class="tm-ranking">${linhas}</ol>` : '<p class="tm-aviso">Ninguém terminou ainda hoje. Seja o primeiro!</p>'}
      ${st.jogando ? `<p class="muted small">${st.jogando === 1 ? '1 pessoa está jogando agora.' : `${st.jogando} pessoas estão jogando agora.`}</p>` : ''}
      <p class="tm-regra">Quem acerta com menos tentativas fica na frente; empatou, ganha quem resolveu mais rápido (do primeiro palpite ao último).</p>`;
  }
  function termoRankingMesHtml(st) {
    const linhas = st.ranking.map((x, i) => `<li><span class="tm-pos">${x.pts ? MEDALHAS[i] || `${i + 1}º` : '–'}</span>${avatar({ pid: x.pid, name: nomeP(x.pid), color: corP(x.pid) })}
      <b class="ellipsis" style="color:${esc(corP(x.pid))}">${esc(nomeP(x.pid))}</b><span class="tm-n">${x.pts} pts</span><span class="tm-t muted small">${x.v}/${x.j} ${x.j === 1 ? 'dia' : 'dias'}${x.v ? ` · média ${(x.t / x.v).toFixed(1).replace('.', ',')}` : ''}</span></li>`).join('');
    const pr = st.premios;
    const ganhadores = pr?.top?.length ? `<p class="tm-premio-atual">Medalhas de ${esc(nomeDoMes(pr.mes))}: ${pr.top.map((pid, i) => `${MEDALHAS[i]} ${esc(nomeP(pid))}`).join(' · ')}</p>` : '';
    return `${linhas ? `<ol class="tm-ranking">${linhas}</ol>` : '<p class="tm-aviso">Ninguém jogou este mês ainda.</p>'}
      <div class="tm-regra"><b>Pontos:</b> acertar em 1 tentativa vale 6 pontos, em 2 vale 5, e assim até 1 ponto em 6 tentativas. Errar não perde ponto.
      <br><b>Prêmio:</b> no fim de ${esc(nomeDoMes(st.mes))}, os 3 primeiros ganham medalha (🥇🥈🥉) ao lado do nome durante o mês seguinte. O campeão ganha também, durante o mês seguinte, uma moldura exclusiva na foto e uma borda exclusiva no miniperfil, além de um troféu no cartão que fica para sempre.</div>${ganhadores}`;
  }
  async function teclaDoTermo(tecla) {
    const st = TERMO.estado;
    if (!st || st.fim || TERMO.aba !== 'jogar' || TERMO.enviando) return;
    TERMO.erro = '';
    const L = TERMO.letras;
    if (tecla === 'Apagar') {
      // apaga a casa selecionada; se ela já está vazia, volta uma casa e apaga essa
      if (!L[TERMO.cursor] && TERMO.cursor > 0) TERMO.cursor--;
      L[TERMO.cursor] = '';
    } else if (tecla === 'Delete') L[TERMO.cursor] = '';
    else if (tecla === 'Esquerda') TERMO.cursor = Math.max(0, TERMO.cursor - 1);
    else if (tecla === 'Direita') TERMO.cursor = Math.min(4, TERMO.cursor + 1);
    else if (tecla === 'Enter') {
      if (L.some((l) => !l)) { TERMO.erro = 'Faltam letras.'; TERMO.cursor = L.findIndex((l) => !l); renderTermo(); return; }
      TERMO.enviando = true;
      try {
        const novo = await api('termo-palpite', { palpite: L.join(''), dia: st.dia });
        TERMO.estado = novo;
        limparLinhaDoTermo();
        TERMO.enviando = false;
        renderTermoRevelando(novo.palpites.length - 1);
        return;
      } catch (err) {
        TERMO.erro = err.message;
        if (/Virou o dia/.test(err.message)) { limparLinhaDoTermo(); await carregarTermo(); }
      }
      TERMO.enviando = false;
    } else if (/^[A-Z]$/.test(tecla)) {
      // a letra entra na casa selecionada; o cursor vai para a próxima casa vazia à direita (ou fica no fim)
      L[TERMO.cursor] = tecla;
      const prox = L.findIndex((l, i) => i > TERMO.cursor && !l);
      TERMO.cursor = prox >= 0 ? prox : Math.min(4, TERMO.cursor + 1);
    } else return;
    renderTermo();
  }
  function renderTermoRevelando(linha) {
    renderTermo();
    const el = document.querySelectorAll('#termoJanela .tm-linha')[linha];
    if (!el || leve()) return;
    el.querySelectorAll('.tm-casa').forEach((c, i) => { c.classList.add('vira'); c.style.animationDelay = `${i * 0.18}s`; });
  }
  document.addEventListener('keydown', (e) => {
    const el = document.getElementById('termoJanela');
    if (!el || el.hidden) return;
    if (e.key === 'Escape') { fecharTermo(); e.preventDefault(); return; }
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    let k = e.key;
    const especiais = { Backspace: 'Apagar', Delete: 'Delete', ArrowLeft: 'Esquerda', ArrowRight: 'Direita', Enter: 'Enter' };
    if (especiais[k]) k = especiais[k];
    else if (k === 'Home' || k === 'End') { if (TERMO.estado && !TERMO.estado.fim) { TERMO.cursor = k === 'Home' ? 0 : 4; renderTermo(); } e.preventDefault(); return; }
    else k = k.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
    if (!Object.values(especiais).includes(k) && !/^[A-Z]$/.test(k)) return;
    e.preventDefault();
    e.stopPropagation();
    teclaDoTermo(k);
  }, true);
  $('#termoBtn').addEventListener('click', () => abrirTermo());

  // ----- Eventos (bolões): um palpite por categoria e o placar de quem mais acertou -----
  // Cada evento tem o seu canal (c.evento; o da TGA 2026 ainda tem c.bolao). Modo 'admin': votos abertos
  // e um admin marca os vencedores depois de fechar. Modo 'maioria': votos secretos até fechar, e vence
  // a opção mais votada (empate: todas valem). Um admin premia o 1º lugar com o kit do evento.
  const EV_TGA = 'tga2026';
  const BOL = { id: null, estado: null, erro: '', aba: 'votar', carregando: null, relogio: null, dif: 0, estavaAberto: null };
  const eventoDoCanal = (c) => c?.evento || (c?.bolao ? EV_TGA : null);
  const agoraBolao = () => Date.now() + BOL.dif;
  const bolaoAberto = () => !!BOL.estado && agoraBolao() < BOL.estado.fecha;
  const bolaoSemPrazo = () => !!BOL.estado && BOL.estado.fecha >= 8e15; // reaberta depois do horário: até um admin fechar
  const bolaoSecreto = () => !!BOL.estado?.secreto && bolaoAberto();
  const horaCurta = (t) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  // o prazo: "21:25" se for hoje, "15/12 às 21:25" se não; quandoFecha diz "às 21:25" ou "em 15/12 às 21:25"
  const horaDoPrazo = (t) => (new Date(t).toDateString() === new Date(agoraBolao()).toDateString()
    ? horaCurta(t) : `${new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} às ${horaCurta(t)}`);
  const quandoFecha = (t) => (/\//.test(horaDoPrazo(t)) ? `em ${horaDoPrazo(t)}` : `às ${horaDoPrazo(t)}`);
  const slugTga = (t) => String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const capaTga = (nome) => (BOL.estado?.capas?.includes(slugTga(nome)) ? `/tga/capas/${slugTga(nome)}.webp` : '');
  const corDaCategoria = (i) => `hsl(${Math.round((i * 137.5 + 40) % 360)} 70% 60%)`;
  const nomeNoBolao = (pid) => BOL.estado?.nomes?.[pid]?.nome || nomeP(pid);
  const corNoBolao = (pid) => BOL.estado?.nomes?.[pid]?.cor || corP(pid);
  // vencedores: no modo admin, um por categoria (número); no modo maioria, uma lista (empate)
  const venceu = (e, i, op) => (Array.isArray(e.venc[i]) ? e.venc[i].includes(op) : e.venc[i] === op);
  const temVencedor = (e, i) => (Array.isArray(e.venc[i]) ? e.venc[i].length > 0 : e.venc[i] !== undefined);
  const anunciadasDe = (e) => e.cats.filter((_, i) => temVencedor(e, i)).length;
  const campeaoDoEvento = (id) => S.premios?.eventos?.[id]?.campeao || null;
  function tempoAte(ms) {
    const min = Math.max(0, Math.ceil(ms / 60e3));
    const h = Math.floor(min / 60);
    const m = min % 60;
    if (h >= 48) return `${Math.round(h / 24)} dias`;
    return h ? `${h}h${m ? ` ${String(m).padStart(2, '0')}min` : ''}` : `${m} min`;
  }
  // "Jogo do Ano vale 5 pontos, o resto 1." (ou o que valer para o evento)
  function textoDosPontos(e) {
    const conta = {};
    for (const c of e.cats) conta[c.pts] = (conta[c.pts] || 0) + 1;
    const comum = Number(Object.entries(conta).sort((a, b) => b[1] - a[1])[0]?.[0] || 1);
    const fora = e.cats.filter((c) => c.pts !== comum);
    const pts = (n) => (n === 1 ? '1 ponto' : `${n} pontos`);
    if (!fora.length) return `Cada acerto vale ${pts(comum)}.`;
    if (fora.length === 1) return `${fora[0].nome} vale ${pts(fora[0].pts)}, o resto ${comum}.`;
    return 'Cada categoria mostra quanto vale.';
  }
  // o canal aberto é de outro evento: começa do zero (o que estava carregando é ignorado)
  function sincronizarEvento() {
    const id = eventoDoCanal(chan(S.view));
    if (id && id !== BOL.id) {
      Object.assign(BOL, { id, estado: null, erro: '', cat: undefined, estavaAberto: null, carregando: null });
      clearTimeout(BOL.avanco);
    }
    return id;
  }
  function carregarBolao() {
    if (!BOL.id) return null;
    if (BOL.carregando) return BOL.carregando;
    const id = BOL.id;
    const p = (async () => {
      try {
        const e = await api('bolao', { ev: id });
        if (BOL.id !== id) return;
        BOL.dif = e.agora - Date.now();
        BOL.estado = e;
        BOL.erro = '';
        BOL.estavaAberto = bolaoAberto();
      } catch (err) { if (BOL.id === id) BOL.erro = err.message; }
      if (BOL.id !== id || BOL.carregando !== p) return;
      BOL.carregando = null;
      bolaoMudou();
    })();
    BOL.carregando = p;
    return p;
  }
  // pontos: acertar o vencedor da categoria vale os pontos dela; empate fica na mesma posição
  function bolaoRanking(e) {
    const r = [];
    for (const [pid, v] of Object.entries(e.votos)) {
      const n = Object.keys(v).length;
      let pts = 0;
      let ac = 0;
      for (const [i, op] of Object.entries(v)) {
        if (venceu(e, i, op)) { ac++; pts += e.cats[i]?.pts || 0; }
      }
      if (n) r.push({ pid, pts, ac, n });
    }
    r.sort((a, b) => b.pts - a.pts || b.ac - a.ac || nomeNoBolao(a.pid).localeCompare(nomeNoBolao(b.pid), 'pt-BR'));
    r.forEach((x, i) => { x.pos = i && r[i - 1].pts === x.pts && r[i - 1].ac === x.ac ? r[i - 1].pos : i + 1; });
    return r;
  }
  function bolaoMudou() {
    renderBolao();
    pintarBarraDoBolao();
  }
  // a barra fixa no topo do canal do evento: prazo, quantos você votou, líder e sua posição
  function atualizarBarraDoBolao() {
    const el = $('#bolaoBarra');
    const antes = BOL.id;
    const id = sincronizarEvento();
    const mostrar = !!id;
    if (id === antes && el.hidden === !mostrar && (mostrar ? BOL.relogio : !BOL.relogio)) return;
    el.hidden = !mostrar;
    clearInterval(BOL.relogio);
    BOL.relogio = null;
    if (!mostrar) return;
    BOL.relogio = setInterval(tiqueDoBolao, 15e3);
    if (!BOL.estado && !BOL.carregando) carregarBolao();
    pintarBarraDoBolao();
  }
  function tiqueDoBolao() {
    const aberto = bolaoAberto();
    if (BOL.estado && BOL.estavaAberto !== null && aberto !== BOL.estavaAberto) {
      BOL.estavaAberto = aberto;
      if (!aberto) toast('🏆 A votação do bolão fechou! Agora é torcer.', 6000);
      if (BOL.estado.modo === 'maioria') carregarBolao(); // os votos deixam de ser secretos
      return bolaoMudou();
    }
    pintarBarraDoBolao();
  }
  function pintarBarraDoBolao() {
    const el = $('#bolaoBarra');
    if (!el || el.hidden) return;
    const e = BOL.estado;
    const botao = `<button type="button" class="btn sm primary" data-bolao-abrir>${icon('trofeu')} ${e && bolaoAberto() ? 'Votar' : 'Abrir o bolão'}</button>`;
    if (!e) {
      el.innerHTML = `<div class="bb-texto"><strong>${icon('trofeu')} Bolão</strong><span>${esc(BOL.erro || 'Carregando…')}</span></div>${botao}`;
      return;
    }
    const meus = Object.keys(e.votos[S.myPid] || {}).length;
    const anunciadas = anunciadasDe(e);
    const rk = bolaoRanking(e);
    let info;
    if (bolaoAberto()) {
      info = `${bolaoSemPrazo() ? 'Votação aberta até um admin fechar' : `Fecha em <b>${tempoAte(e.fecha - agoraBolao())}</b> (${quandoFecha(e.fecha)})`} · você votou em <b>${meus}/${e.cats.length}</b>`;
    } else if (!anunciadas) {
      info = `Votação fechada · ${rk.length === 1 ? '1 pessoa votou' : `${rk.length} pessoas votaram`}${e.modo === 'maioria' ? '' : ' · esperando os vencedores'}`;
    } else {
      const lider = rk[0];
      const eu = rk.find((x) => x.pid === S.myPid);
      info = `${e.modo === 'maioria' ? 'Resultado' : `${anunciadas}/${e.cats.length} anunciadas`} · líder: <b style="color:${esc(corNoBolao(lider.pid))}">${esc(nomeNoBolao(lider.pid))}</b> (${lider.pts} pts)`
        + (eu && eu.pid !== lider.pid ? ` · você: ${eu.pos}º (${eu.pts} pts)` : '');
    }
    el.innerHTML = `<div class="bb-texto"><strong>${icon('trofeu')} ${esc(e.titulo)}</strong><span>${info}</span></div>${botao}`;
  }
  $('#bolaoBarra').addEventListener('click', (e) => {
    if (e.target.closest('[data-bolao-abrir]')) abrirBolao();
  });
  function janelaDoBolao() {
    let el = document.getElementById('bolaoJanela');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'bolaoJanela';
    el.className = 'termo-janela bolao-janela';
    el.hidden = true;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Bolão');
    document.body.appendChild(el);
    let toque = null;
    el.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') toque = { x: e.clientX, y: e.clientY }; });
    el.addEventListener('pointerup', (e) => {
      if (!toque || BOL.aba !== 'votar') return;
      const dx = e.clientX - toque.x;
      const dy = e.clientY - toque.y;
      toque = null;
      if (Math.abs(dx) > 60 && Math.abs(dy) < 45) irParaCategoria((BOL.cat || 0) + (dx < 0 ? 1 : -1));
    });
    el.addEventListener('click', (e) => {
      if (e.target === el || e.target.closest('[data-bolao-fechar]')) return fecharBolao();
      const aba = e.target.closest('[data-bolao-aba]');
      if (aba) { BOL.aba = aba.dataset.bolaoAba; return renderBolao(true); }
      const ir = e.target.closest('[data-bolao-ir]');
      if (ir && !ir.disabled) return irParaCategoria(Number(ir.dataset.bolaoIr));
      const v = e.target.closest('[data-bolao-voto]');
      if (v && !v.disabled) return votarNoBolao(...v.dataset.bolaoVoto.split(':').map(Number));
      const w = e.target.closest('[data-bolao-venc]');
      if (w) return marcarVencedor(w.dataset.bolaoVenc);
      const pz = e.target.closest('[data-bolao-prazo]');
      if (pz) return mudarPrazoDoBolao(Number(pz.dataset.bolaoPrazo));
      if (e.target.closest('[data-bolao-tentar]')) return carregarBolao();
      if (e.target.closest('[data-bolao-premiar]')) premiarCampeao();
    });
    return el;
  }
  function abrirBolao() {
    if (!sincronizarEvento()) return;
    const el = janelaDoBolao();
    BOL.aba = BOL.estado && !bolaoAberto() && anunciadasDe(BOL.estado) ? 'placar' : 'votar';
    if (BOL.estado && BOL.cat === undefined) {
      const meus = BOL.estado.votos[S.myPid] || {};
      const falta = BOL.estado.cats.findIndex((_, i) => meus[i] === undefined);
      BOL.cat = bolaoAberto() && falta >= 0 ? falta : 0;
    }
    el.hidden = false;
    renderBolao(true);
    carregarBolao();
    el.querySelector('[data-bolao-fechar]')?.focus();
  }
  function fecharBolao() {
    const el = document.getElementById('bolaoJanela');
    if (el) el.hidden = true;
  }
  document.addEventListener('keydown', (e) => {
    const el = document.getElementById('bolaoJanela');
    if (!el || el.hidden) return;
    if (e.key === 'Escape') { fecharBolao(); e.preventDefault(); return; }
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && BOL.aba === 'votar' && !e.target.closest?.('input, textarea')) {
      irParaCategoria((BOL.cat || 0) + (e.key === 'ArrowRight' ? 1 : -1));
      e.preventDefault();
    }
  });
  // redesenha sem perder a rolagem nem o botão em foco (chega voto dos outros o tempo todo)
  function renderBolao(doTopo = false) {
    const el = document.getElementById('bolaoJanela');
    if (!el || el.hidden) return;
    const corpoAntes = el.querySelector('.bl-corpo');
    const rolagem = doTopo ? 0 : corpoAntes?.scrollTop || 0;
    const foco = document.activeElement?.closest?.('#bolaoJanela [data-bolao-voto], #bolaoJanela [data-bolao-venc]');
    const chaveFoco = foco ? (foco.dataset.bolaoVoto ? `[data-bolao-voto="${foco.dataset.bolaoVoto}"]` : `[data-bolao-venc^="${foco.dataset.bolaoVenc.split(':')[0]}:"]`) : '';
    const e = BOL.estado;
    let corpo;
    if (!e) {
      corpo = BOL.erro
        ? `<p class="tm-aviso">${esc(BOL.erro)} <button type="button" class="btn sm" data-bolao-tentar>Tentar de novo</button></p>`
        : '<p class="tm-aviso">Carregando…</p>';
    } else corpo = BOL.aba === 'placar' ? bolaoPlacarHtml(e) : bolaoVotarHtml(e);
    const abas = [['votar', 'Palpites'], ['placar', '🏆 Placar']];
    let admin = '';
    if (e && S.isAdmin) {
      const travado = e.modo === 'maioria' ? !!campeaoDoEvento(e.id) : anunciadasDe(e) > 0;
      if (bolaoAberto()) admin = '<button type="button" class="btn sm ghost" data-bolao-prazo="0">Fechar a votação agora</button>';
      else if (!travado) admin = `<button type="button" class="btn sm ghost" data-bolao-prazo="-1" title="${agoraBolao() < e.programado ? `Volta a fechar ${quandoFecha(e.programado)}` : 'Fica aberta até um admin fechar'}">Reabrir a votação</button>`;
    }
    el.setAttribute('aria-label', e?.titulo || 'Bolão');
    el.innerHTML = `<div class="termo-caixa bolao-caixa">
      <div class="tm-topo"><strong>${icon('trofeu')} ${esc(e?.titulo || 'Bolão')}</strong>
        <button type="button" class="icon-btn" data-bolao-fechar title="Fechar (Esc)" aria-label="Fechar">${icon('close')}</button></div>
      <div class="bl-status">${e ? bolaoStatusHtml(e) : ''}${admin}</div>
      <div class="tm-abas" role="tablist">${abas.map(([id, n]) => `<button type="button" role="tab" aria-selected="${BOL.aba === id}" data-bolao-aba="${id}">${n}</button>`).join('')}</div>
      <div class="bl-corpo">${corpo}</div></div>`;
    const corpoNovo = el.querySelector('.bl-corpo');
    if (corpoNovo) corpoNovo.scrollTop = rolagem;
    if (chaveFoco) el.querySelector(chaveFoco)?.focus({ preventScroll: true });
  }
  function bolaoStatusHtml(e) {
    const meus = Object.keys(e.votos[S.myPid] || {}).length;
    if (bolaoAberto()) {
      const prazo = bolaoSemPrazo() ? 'Votação aberta até um admin fechar.' : `Votação aberta até ${horaDoPrazo(e.fecha)} (faltam ${tempoAte(e.fecha - agoraBolao())}).`;
      const como = e.modo === 'maioria'
        ? `Os votos são secretos até fechar: vence a opção mais votada, e ganha ponto quem votou nela${e.participantes ? ` (${e.participantes === 1 ? '1 pessoa já votou' : `${e.participantes} pessoas já votaram`})` : ''}.`
        : 'Todo mundo vê os votos.';
      return `<span>${prazo} Você votou em <b>${meus}/${e.cats.length}</b>. ${como} ${textoDosPontos(e)}</span>`;
    }
    const anunciadas = anunciadasDe(e);
    if (e.modo === 'maioria') return `<span>Votação fechada. Em cada categoria venceu a opção mais votada (empate: todas valem). ${textoDosPontos(e)}</span>`;
    return `<span>Votação fechada. ${anunciadas ? `${anunciadas}/${e.cats.length} categorias anunciadas.` : 'Os vencedores aparecem aqui conforme forem anunciados.'}${S.isAdmin ? ' Admin: toque em <b>Venceu</b> na opção que ganhou.' : ''}</span>`;
  }
  // Uma categoria por vez: cabeçalho com o nome e a logo, pontinhos para pular, imagens grandes com
  // setas dos lados (também setas do teclado e arrastar o dedo) e o valor dos pontos no rodapé.
  // Todas as categorias ficam montadas; só a atual aparece (assim trocar é instantâneo).
  function partesDoIndicado(nome) {
    const m = String(nome).match(/^(.*?)\s*\(([^)]*)\)\s*$/);
    return m ? [m[1], m[2]] : [String(nome), ''];
  }
  function arteDoIndicado(e, cat, nome) {
    const [principal, extra] = partesDoIndicado(nome);
    // a imagem que o admin pôs na opção; na TGA, a capa do jogo (na Atuação, a do jogo de cada ator)
    const img = e.imgs?.[nome];
    const capa = img ? `/evento-img/${img}` : capaTga(nome) || (cat.nome === 'Melhor Atuação' && extra ? capaTga(extra) : '');
    if (capa) return `<img src="${esc(capa)}" alt="" loading="lazy" draggable="false">`;
    const iniciais = principal.replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
    return `<span class="bl-sem-capa"><b>${esc(iniciais || '?')}</b></span>`;
  }
  function bolaoVotarHtml(e) {
    const aberto = bolaoAberto();
    const secreto = bolaoSecreto();
    const meus = e.votos[S.myPid] || {};
    const n = e.cats.length;
    if (BOL.cat === undefined) { const falta = e.cats.findIndex((_, i) => meus[i] === undefined); BOL.cat = aberto && falta >= 0 ? falta : 0; }
    BOL.cat = Math.min(Math.max(0, BOL.cat), n - 1);
    const pontos = e.cats.map((cat, i) => {
      const cls = `${i === BOL.cat ? ' atual' : ''}${meus[i] !== undefined ? ' votei' : ''}${temVencedor(e, i) ? ' saiu' : ''}`;
      return `<button type="button" class="bl-ponto${cls}" data-bolao-ir="${i}" style="--cat:${corDaCategoria(i)}" title="${esc(cat.nome)}" aria-label="${esc(cat.nome)}${meus[i] !== undefined ? ' (votou)' : ''}"${i === BOL.cat ? ' aria-current="true"' : ''}></button>`;
    }).join('');
    const slides = e.cats.map((cat, i) => {
      const meu = meus[i];
      const tem = temVencedor(e, i);
      const quemVotou = cat.op.map(() => []);
      if (!secreto) for (const [pid, v] of Object.entries(e.votos)) if (v[i] !== undefined && quemVotou[v[i]]) quemVotou[v[i]].push(pid);
      let selo = '';
      if (tem && meu !== undefined) selo = venceu(e, i, meu) ? `<span class="bl-selo ok">✓ acertou (+${cat.pts})</span>` : '<span class="bl-selo nao">errou</span>';
      else if (aberto && meu === undefined) selo = '<span class="bl-selo falta">falta votar</span>';
      else if (meu !== undefined) selo = '<span class="bl-selo ok">✓ votou</span>';
      const cards = cat.op.map((nome, j) => {
        const quem = quemVotou[j];
        const [principal, extra] = partesDoIndicado(nome);
        const ganhou = venceu(e, i, j);
        const cls = `${meu === j ? ' meu' : ''}${tem ? (ganhou ? ' venceu' : ' perdeu') : ''}`;
        const coroa = S.isAdmin && !aberto && e.modo !== 'maioria'
          ? `<button type="button" class="bl-coroa${ganhou ? ' ativo' : ''}" data-bolao-venc="${i}:${ganhou ? 'x' : j}" title="${ganhou ? 'Desmarcar o vencedor' : `Marcar ${esc(nome)} como vencedor`}">${ganhou ? 'Desmarcar' : '👑 Venceu'}</button>`
          : '';
        const nomes = quem.slice(0, 4).map((p) => `<span style="--c:${esc(corNoBolao(p))}">${esc(nomeNoBolao(p))}</span>`).join('') + (quem.length > 4 ? `<span class="mais">+${quem.length - 4}</span>` : '');
        return `<div class="bl-card${cls}">
          <button type="button" class="bl-escolher" data-bolao-voto="${i}:${j}" aria-pressed="${meu === j}" aria-label="${esc(nome)}${quem.length ? `, ${quem.length} ${quem.length === 1 ? 'voto' : 'votos'}` : ''}"${aberto ? '' : ' disabled'}>
            <span class="bl-arte">${arteDoIndicado(e, cat, nome)}${quem.length ? `<span class="bl-n">${quem.length}</span>` : ''}${ganhou ? '<span class="bl-marca">🏆</span>' : meu === j ? '<span class="bl-marca">✓</span>' : ''}</span>
            <span class="bl-nome">${esc(principal)}${extra ? `<small>${esc(extra)}</small>` : ''}</span></button>
          ${quem.length ? `<div class="bl-quem">${nomes}</div>` : ''}${coroa}</div>`;
      }).join('');
      return `<section class="bl-slide${tem ? ' anunciada' : ''}${cat.pts > 1 && e.cats.every((c, k) => k === i || c.pts < cat.pts) ? ' principal' : ''}" data-cat="${i}" style="--cat:${corDaCategoria(i)};--n:${cat.op.length}"${i === BOL.cat ? '' : ' hidden'}>
        <header class="bl-cab"><div class="bl-cab-txt"><small>Categoria ${i + 1} de ${n}</small><h3>${esc(cat.nome)}</h3></div><div class="bl-logo" aria-hidden="true">${LOGO_CT}</div></header>
        <div class="bl-palco"><button type="button" class="bl-seta" data-bolao-ir="${i - 1}" aria-label="Categoria anterior"${i ? '' : ' disabled'}>‹</button>
          <div class="bl-cards">${cards}</div>
          <button type="button" class="bl-seta" data-bolao-ir="${i + 1}" aria-label="Próxima categoria"${i < n - 1 ? '' : ' disabled'}>›</button></div>
        <footer class="bl-rodape"><span class="bl-pts">Vale ${cat.pts === 1 ? '1 ponto' : `${cat.pts} pontos`}</span>${selo}</footer></section>`;
    }).join('');
    return `<div class="bl-pontos" role="navigation" aria-label="Categorias">${pontos}</div>${slides}`;
  }
  // trocar de categoria sem montar tudo de novo
  function irParaCategoria(i) {
    const e = BOL.estado;
    const el = document.getElementById('bolaoJanela');
    if (!e || !el || el.hidden || !Number.isInteger(i) || i < 0 || i >= e.cats.length) return;
    clearTimeout(BOL.avanco);
    BOL.cat = i;
    el.querySelectorAll('.bl-slide').forEach((s) => { s.hidden = Number(s.dataset.cat) !== i; });
    el.querySelectorAll('.bl-ponto').forEach((p) => {
      const atual = Number(p.dataset.bolaoIr) === i;
      p.classList.toggle('atual', atual);
      if (atual) p.setAttribute('aria-current', 'true'); else p.removeAttribute('aria-current');
    });
    const corpo = el.querySelector('.bl-corpo');
    if (corpo) corpo.scrollTop = 0;
  }
  // depois de votar, vai sozinho para a próxima categoria em que você ainda não votou
  function avancarDepoisDoVoto(i) {
    const e = BOL.estado;
    if (!e) return;
    const meus = e.votos[S.myPid] || {};
    const n = e.cats.length;
    let prox = -1;
    for (let k = 1; k < n; k++) { const c = (i + k) % n; if (meus[c] === undefined) { prox = c; break; } }
    clearTimeout(BOL.avanco);
    BOL.avanco = setTimeout(() => {
      if (BOL.cat !== i || BOL.aba !== 'votar') return; // a pessoa já foi para outro lugar
      if (prox >= 0) irParaCategoria(prox);
      else toast('🎉 Você votou em todas as categorias!', 4000);
    }, 650);
  }
  function bolaoPlacarHtml(e) {
    if (bolaoSecreto()) {
      const n = e.participantes || 0;
      return `<p class="tm-aviso">Os votos são secretos até a votação fechar. ${n === 1 ? '1 pessoa já votou' : `${n} pessoas já votaram`}. O placar aparece quando fechar.</p>`;
    }
    const rk = bolaoRanking(e);
    const anunciadas = anunciadasDe(e);
    if (!rk.length) return '<p class="tm-aviso">Ninguém votou ainda.</p>';
    const linhas = rk.map((x) => `<li class="${x.pid === S.myPid ? 'eu' : ''}">
      <span class="bl-pos">${anunciadas ? (MEDALHAS[x.pos - 1] || `${x.pos}º`) : ''}</span>
      <b style="color:${esc(corNoBolao(x.pid))}">${esc(nomeNoBolao(x.pid))}</b>
      <span class="bl-acertos">${anunciadas ? `${x.ac}/${anunciadas} acertos` : `${x.n}/${e.cats.length} palpites`}</span>
      <span class="bl-total">${anunciadas ? `${x.pts} pts` : ''}</span></li>`).join('');
    const camp = campeaoDoEvento(e.id);
    const titulo = [e.l1, e.l2].filter(Boolean).join(' ');
    const topo = camp ? `<div class="bl-campeao">👑 <span>Campeão: <b style="color:${esc(corNoBolao(camp))}">${esc(nomeNoBolao(camp))}</b><small>Ganhou para sempre o kit ${esc(KITS[e.kit]?.nome || '')} (moldura, borda e o título "${esc(titulo)}")</small></span></div>` : '';
    const premiar = S.isAdmin && !bolaoAberto() && anunciadas
      ? `<div class="bl-premiar"><button type="button" class="btn sm ${camp ? 'ghost' : 'primary'}" data-bolao-premiar>👑 ${camp ? 'Premiar de novo' : 'Premiar o 1º lugar'}</button><span class="muted small">${anunciadas < e.cats.length && e.modo !== 'maioria' ? `Ainda faltam ${e.cats.length - anunciadas} categorias. Premie no fim.` : 'Todas as categorias têm vencedor.'}</span></div>`
      : '';
    const espera = anunciadas ? '' : `<p class="tm-aviso">${e.modo === 'maioria' && !bolaoAberto() ? 'Ninguém votou nas categorias.' : 'O placar começa quando o primeiro vencedor for marcado. Por enquanto, quem já votou:'}</p>`;
    return `${topo}${premiar}${espera}<ol class="bl-placar">${linhas}</ol>`;
  }
  async function votarNoBolao(i, j) {
    const e = BOL.estado;
    if (!e || !bolaoAberto() || !S.myPid) return;
    const v = (e.votos[S.myPid] ||= {});
    const antes = v[i];
    // mostra na hora; se o servidor recusar, volta como estava
    if (antes === j) delete v[i];
    else v[i] = j;
    bolaoMudou();
    if (antes !== j) avancarDepoisDoVoto(i);
    try {
      await api('bolao-voto', { ev: BOL.id, cat: i, op: j });
    } catch (err) {
      const w = (e.votos[S.myPid] ||= {});
      if (antes === undefined) delete w[i];
      else w[i] = antes;
      toast(err.message);
      if (/fechou/.test(err.message)) carregarBolao();
      else bolaoMudou();
    }
  }
  // o admin premia o 1º lugar (pontos, depois acertos); empatado nos dois, ele escolhe quem
  function premiarCampeao() {
    const e = BOL.estado;
    if (!e) return;
    const ev = BOL.id;
    const rk = bolaoRanking(e);
    if (!rk.length || !rk[0].pts) return toast('Ninguém fez ponto ainda.');
    const topo = rk.filter((x) => x.pos === 1);
    const anunciadas = anunciadasDe(e);
    const falta = anunciadas < e.cats.length && e.modo !== 'maioria' ? `<p>Atenção: ainda faltam <b>${e.cats.length - anunciadas}</b> categorias sem vencedor marcado.</p>` : '';
    const premio = `<p>O prêmio é para sempre: o kit <b>${esc(KITS[e.kit]?.nome || '')}</b> (moldura na foto e borda no miniperfil) e o título "${esc([e.l1, e.l2].filter(Boolean).join(' '))}". A pessoa escolhe o que aparece em Configurações → Visual do perfil.</p>`;
    fecharBolao(); // a confirmação aparece por baixo da janela do bolão
    if (topo.length === 1) {
      const x = topo[0];
      return abrirModal({
        titulo: 'Premiar o campeão?',
        ok: 'Premiar',
        corpo: `<p><b style="color:${esc(corNoBolao(x.pid))}">${esc(nomeNoBolao(x.pid))}</b> está em 1º lugar, com <b>${x.pts} pontos</b> (${x.ac} acertos).</p>${premio}${falta}`,
        aoConfirmar: () => api('bolao-premiar', { ev, pid: x.pid }),
      });
    }
    abrirModal({
      titulo: 'Empate no 1º lugar',
      ok: 'Premiar',
      corpo: `<p>${topo.length} pessoas empataram com <b>${topo[0].pts} pontos</b> e <b>${topo[0].ac} acertos</b>. O prêmio é só para uma: escolha quem ganha.</p>
        <div class="bl-empate">${topo.map((x, i) => `<label class="check"><input type="radio" name="campeao" value="${esc(x.pid)}"${i ? '' : ' checked'}> <b style="color:${esc(corNoBolao(x.pid))}">${esc(nomeNoBolao(x.pid))}</b></label>`).join('')}</div>${premio}${falta}`,
      aoConfirmar: (fd) => api('bolao-premiar', { ev, pid: String(fd.get('campeao') || '') }),
    });
  }
  async function marcarVencedor(alvo) {
    const [i, j] = alvo.split(':');
    try {
      await api('bolao-vencedor', { ev: BOL.id, cat: Number(i), op: j === 'x' ? null : Number(j) });
    } catch (err) { toast(err.message); }
  }
  async function mudarPrazoDoBolao(min) {
    const ev = BOL.id;
    const maioria = BOL.estado?.modo === 'maioria';
    if (min === 0) {
      fecharBolao(); // a confirmação aparece por baixo da janela do bolão
      return abrirModal({
        titulo: 'Fechar a votação agora?',
        ok: 'Fechar',
        perigo: true,
        corpo: `<p>Ninguém mais vai poder votar nem trocar o voto. ${maioria ? 'O resultado (a opção mais votada de cada categoria) sai na hora.' : 'Depois disso você já pode marcar os vencedores.'}</p>`,
        aoConfirmar: () => api('bolao-prazo', { ev, min: 0 }),
      });
    }
    try {
      const r = await api('bolao-prazo', { ev, min });
      toast(r.fecha >= 8e15 ? 'Votação reaberta, sem horário: fica aberta até um admin fechar.' : `Votação reaberta até ${horaDoPrazo(r.fecha)}.`);
    } catch (err) { toast(err.message); }
  }
  const doEventoAberto = (m) => !!BOL.estado && (m.ev || EV_TGA) === BOL.id;
  function onBolaoVoto(m) {
    if (!doEventoAberto(m)) return;
    const e = BOL.estado;
    const v = (e.votos[m.pid] ||= {});
    if (m.op === null) delete v[m.cat];
    else v[m.cat] = m.op;
    if (!Object.keys(v).length) delete e.votos[m.pid];
    e.nomes[m.pid] = { nome: m.nome, cor: m.cor };
    bolaoMudou();
  }
  function onBolaoParticipantes(m) {
    if (!doEventoAberto(m)) return;
    BOL.estado.participantes = m.n;
    bolaoMudou();
  }
  function onBolaoVencedor(m) {
    if (!doEventoAberto(m)) return;
    const e = BOL.estado;
    if (m.op === null) delete e.venc[m.cat];
    else e.venc[m.cat] = m.op;
    bolaoMudou();
  }
  function onBolaoPrazo(m) {
    if (!doEventoAberto(m)) return;
    const e = BOL.estado;
    BOL.dif = m.agora - Date.now();
    e.fecha = m.fecha;
    BOL.estavaAberto = bolaoAberto();
    if (e.modo === 'maioria') carregarBolao(); // fechou: os votos aparecem; abriu: voltam a ser secretos
    bolaoMudou();
  }
  // um admin mudou o evento no painel: busca de novo
  function onBolaoMudou(m) {
    if (m.ev === BOL.id) carregarBolao();
  }
  // as mensagens do bolão no canal: vencedor de uma categoria, resultado (modo maioria) e campeão
  function bolaoMsgHtml(m, cls, attrs, acoes, d) {
    const b = m.bolao;
    const hora = `<span class="m-time" title="${esc(d.toLocaleString('pt-BR'))}">${quando(d)}</span>`;
    if (b.campeao) {
      const kit = KITS[b.kit || 'tga'];
      const titulo = b.titulo ? [b.l1, b.l2].filter(Boolean).join(' ') : 'Verdadeiro Gaymer: JOGOU TODOS!!!';
      return `<div class="msg boas-vindas jogo-mes bolao-msg bolao-campeao${cls}" ${attrs}>${kit ? `<img class="bm-moldura" src="${esc(kit.estatica)}" alt="" aria-hidden="true">` : ''}
        <div class="bv-texto"><div class="bv-frase"><small class="bm-cat">Campeão: ${esc(b.titulo || 'bolão da The Game Awards 2026')} · ${b.pts} pontos (${b.ac} de ${b.de} categorias)</small>
          <span class="jm-jogo" style="color:${esc(corNoBolao(b.campeao))}">👑 ${esc(nomeNoBolao(b.campeao))}</span></div>
          <div class="bm-quem">Ganhou para sempre ${kit ? `o kit ${esc(kit.nome)}: moldura, borda e ` : ''}o título <b>${esc(titulo)}</b>${b.campeao === S.myPid ? ' 🎉 Dá para escolher o que aparece em Configurações → Visual do perfil.' : ''}</div>
          ${hora}</div>${acoes}</div>`;
    }
    if (b.resultado) {
      const linhas = b.resultado.slice(0, 8).map((x) => `<span><small>${esc(x.nome)}</small> ${esc(x.venc.join(' / ') || 'ninguém votou')}</span>`).join('');
      const podio = (b.podio || []).map((x, i) => `${MEDALHAS[i]} <b style="color:${esc(corP(x.pid))}">${esc(nomeP(x.pid))}</b> (${x.pts} pts)`).join(' · ');
      return `<div class="msg boas-vindas jogo-mes bolao-msg bolao-resultado${cls}" ${attrs}><span class="bm-trofeu" aria-hidden="true">📊</span>
        <div class="bv-texto"><div class="bv-frase"><small class="bm-cat">Resultado · ${esc(b.titulo || '')}</small>
          <span class="jm-jogo">A votação fechou!</span></div>
          <div class="bm-lista">${linhas}${b.resultado.length > 8 ? `<span class="muted">e mais ${b.resultado.length - 8} categorias no bolão</span>` : ''}</div>
          ${podio ? `<div class="bm-quem">${podio}</div>` : ''}${hora}</div>${acoes}</div>`;
    }
    const quem = (b.acertaram || []).map((p) => `<b style="color:${esc(corNoBolao(p))}">${esc(nomeNoBolao(p))}</b>`).join(', ');
    const eu = (b.acertaram || []).includes(S.myPid);
    const capa = b.img ? `/evento-img/${b.img}` : (b.ev || EV_TGA) === BOL.id ? capaTga(b.vencedor || '') : '';
    return `<div class="msg boas-vindas jogo-mes bolao-msg${cls}" ${attrs}>${capa ? `<img class="bm-capa" src="${esc(capa)}" alt="" loading="lazy">` : '<span class="bm-trofeu" aria-hidden="true">🏆</span>'}
      <div class="bv-texto"><div class="bv-frase"><small class="bm-cat">${esc(b.nome || '')} · ${b.pts === 1 ? '1 ponto' : `${b.pts} pontos`}${b.troca ? ' · corrigido' : ''}</small>
        <span class="jm-jogo">${esc(b.vencedor || '')}</span></div>
        <div class="bm-quem">${quem ? `Acertaram: ${quem}${eu ? ' 🎉' : ''}` : 'Ninguém acertou essa.'}</div>
        ${hora}</div>${acoes}</div>`;
  }
  $('#bolaoBtn').addEventListener('click', () => abrirBolao());
  // "Meus prêmios" (Configurações → Visual): vale na hora, para todo mundo
  document.addEventListener('change', async (e) => {
    const c = e.target.closest?.('[data-premio-usar]');
    if (!c) return;
    const tipo = c.dataset.premioUsar;
    const grupo = [...document.querySelectorAll(`[data-premio-usar="${tipo}"]`)];
    grupo.forEach((x) => { x.disabled = true; });
    try {
      const r = await api('premio-usar', { [tipo]: c.value || null });
      ((S.premios ||= { eventos: {}, usando: {} }).usando ||= {})[S.myPid] = r.usando;
    } catch (err) {
      toast(err.message);
      const atual = S.premios?.usando?.[S.myPid]?.[tipo] || '';
      grupo.forEach((x) => { x.checked = x.value === atual; });
    }
    grupo.forEach((x) => { x.disabled = false; });
    c.dispatchEvent(new Event('input', { bubbles: true })); // a prévia do cartão nas Configurações
  });
  // o bloco "Meus prêmios" das Configurações: para quem já ganhou algum evento e para os admins,
  // que podem usar qualquer kit (valor "kit:<id>") com um título escrito por eles
  function meusPremiosHtml() {
    const ganhos = premiosDe(S.myPid);
    const adm = !!S.isAdmin;
    if (!ganhos.length && !adm) return '';
    const us = S.premios?.usando?.[S.myPid] || {};
    const txt = us.texto || { l1: '', l2: 'Admin' };
    const deAdmin = adm ? Object.entries(KITS).map(([kit, k]) => ({ ev: `kit:${kit}`, kit, titulo: 'Admin', l1: txt.l1, l2: txt.l2, nome: k.nome })) : [];
    const meus = [...ganhos, ...deAdmin];
    const grupo = (tipo, rotulo, nomeDe) => `<div class="vp-grupo"><span class="vp-rotulo">${rotulo}</span>
      <label class="check"><input type="radio" name="premio-${tipo}" value="" data-premio-usar="${tipo}"${us[tipo] && meus.some((x) => x.ev === us[tipo]) ? '' : ' checked'}> Nenhum</label>
      ${meus.map((x) => `<label class="check"><input type="radio" name="premio-${tipo}" value="${esc(x.ev)}" data-premio-usar="${tipo}"${us[tipo] === x.ev ? ' checked' : ''}> <span>${nomeDe(x)}<small class="muted">${x.nome ? 'Kit de admin' : esc(x.titulo)}</small></span></label>`).join('')}</div>`;
    return `<div class="vis-bloco vis-premios"><b>👑 Meus prêmios</b>
      <p class="cfg-dica">${ganhos.length ? 'Os que você ganhou são seus para sempre. ' : ''}${adm ? 'Como admin, você pode usar qualquer kit. ' : ''}Escolha o que aparece no seu miniperfil (todo mundo vê na hora). Ligado, fica no lugar da moldura e da borda que você escolher${campeaoDoTermo(S.myPid) ? ' e do prêmio do Termo' : ''}.</p>
      ${grupo('moldura', 'Moldura na foto', (x) => `Kit ${esc(KITS[x.kit].nome)}`)}
      ${grupo('borda', 'Borda do miniperfil', (x) => `Kit ${esc(KITS[x.kit].nome)}`)}
      ${grupo('titulo', 'Título', (x) => (x.nome ? `Kit ${esc(x.nome)}` : `"${esc([x.l1, x.l2].filter(Boolean).join(' '))}"`))}
      ${adm ? `<div class="vp-grupo vp-texto"><span class="vp-rotulo">Texto do seu título de admin</span>
        <div class="vp-linha"><input type="text" class="input" data-premio-l1 maxlength="24" placeholder="Linha de cima (pequena)" value="${esc(txt.l1)}">
          <input type="text" class="input" data-premio-l2 maxlength="24" placeholder="Linha de baixo (grande)" value="${esc(txt.l2)}">
          <button type="button" class="btn sm" data-premio-texto>Salvar texto</button></div>
        <p class="cfg-dica">Até 24 letras em cada linha. Vale para os títulos de kit de admin.</p></div>` : ''}
      ${[...new Set(meus.map((x) => x.kit))].filter((k) => KITS[k].cores).map((k) => {
        const cs = us.cores?.[k] || KITS[k].cores;
        return `<div class="vp-grupo vp-cores"><span class="vp-rotulo">Cores do kit ${esc(KITS[k].nome)}</span>
          <div class="vp-linha"><label><input type="color" data-premio-cor="${esc(k)}" value="${esc(cs[0])}"> Principal</label>
            <label><input type="color" data-premio-cor="${esc(k)}" value="${esc(cs[1])}"> Segunda</label>
            ${us.cores?.[k] ? `<button type="button" class="btn sm ghost" data-premio-cor-padrao="${esc(k)}">Cores originais</button>` : ''}</div>
          <p class="cfg-dica">Valem para a moldura, a borda e o título desse kit. Os dourados não mudam.</p></div>`;
      }).join('')}</div>`;
  }
  // as cores do kit (só nos que deixam): vale na hora, para todo mundo
  async function mudarCoresDoKit(kit, cores) {
    try {
      const r = await api('premio-usar', { cores: { [kit]: cores } });
      ((S.premios ||= { eventos: {}, usando: {} }).usando ||= {})[S.myPid] = r.usando;
      prepararCoresDoFut();
    } catch (err) { toast(err.message); }
    const bloco = document.querySelector('.vis-premios');
    if (bloco) bloco.outerHTML = meusPremiosHtml();
    document.querySelector('.vis')?.dispatchEvent(new Event('input', { bubbles: true })); // a prévia do cartão
  }
  document.addEventListener('change', (e) => {
    const c = e.target.closest?.('[data-premio-cor]');
    if (!c) return;
    const kit = c.dataset.premioCor;
    mudarCoresDoKit(kit, [...document.querySelectorAll(`[data-premio-cor="${CSS.escape(kit)}"]`)].map((x) => x.value.toLowerCase()));
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest?.('[data-premio-cor-padrao]');
    if (b) mudarCoresDoKit(b.dataset.premioCorPadrao, null);
  });
  // o texto do título de admin
  async function salvarTextoDoPremio() {
    const l1 = document.querySelector('[data-premio-l1]')?.value || '';
    const l2 = document.querySelector('[data-premio-l2]')?.value || '';
    try {
      const r = await api('premio-usar', { texto: { l1, l2 } });
      ((S.premios ||= { eventos: {}, usando: {} }).usando ||= {})[S.myPid] = r.usando;
      toast('Texto do título salvo.');
    } catch (err) { toast(err.message); }
    document.querySelector('.vis')?.dispatchEvent(new Event('input', { bubbles: true })); // a prévia do cartão
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest?.('[data-premio-texto]')) salvarTextoDoPremio();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.closest?.('[data-premio-l1],[data-premio-l2]')) { e.preventDefault(); salvarTextoDoPremio(); }
  });

  // ----- Prévia de links: título, descrição e imagem do primeiro link (o servidor busca) -----
  const PV = { cache: new Map(), timer: null, semImagem: new Set() };
  function linkParaPrevia(texto) {
    const limpo = String(texto || '').replace(/\|\|[^\n]+?\|\|/g, ' ').replace(/`[^`\n]+`/g, ' ');
    for (const m of limpo.matchAll(/https:\/\/[^\s<]+[^\s<.,:;!?)\]'"]/g)) {
      const u = m[0];
      if (/\.(png|jpe?g|gif|webp|avif|mp4|webm)(\?\S*)?$/i.test(u) || /(^|\.)giphy\.com\//i.test(u.replace(/^https:\/\//, ''))) continue;
      return u;
    }
    return null;
  }
  function previaHtml(m) {
    if (m.sistema || m.enquete) return '';
    const u = linkParaPrevia(m.text);
    if (!u) return '';
    const c = PV.cache.get(u);
    if (c === undefined) { buscarPrevia(u); return ''; }
    if (!c || c === 'buscando') return '';
    const img = c.imagem && !PV.semImagem.has(c.imagem) ? `<img class="lp-img${c.video ? ' video' : ''}" data-lp-img="${esc(c.imagem)}" src="/api/img?u=${encodeURIComponent(c.imagem)}&amp;t=${encodeURIComponent(S.token || '')}" alt="" loading="lazy" referrerpolicy="no-referrer">` : '';
    return `<a class="lp-card" href="${esc(u)}" target="_blank" rel="noopener noreferrer"><span class="lp-txt"><span class="lp-site">${esc(c.site || '')}</span>
      <span class="lp-tit">${esc(c.titulo)}</span>${c.descricao ? `<span class="lp-desc">${esc(c.descricao)}</span>` : ''}</span>${img}</a>`;
  }
  // imagem da prévia que não carregou: some e não é pedida de novo
  $('#messages').addEventListener('error', (e) => {
    const img = e.target;
    if (img?.matches?.('img.lp-img')) { PV.semImagem.add(img.dataset.lpImg); img.remove(); }
  }, true);
  async function buscarPrevia(u) {
    PV.cache.set(u, 'buscando');
    try {
      const r = await api('previa', { url: u });
      PV.cache.set(u, r.previa || null);
      if (r.previa) { clearTimeout(PV.timer); PV.timer = setTimeout(() => rerenderMantendoScroll(), 120); }
    } catch {
      PV.cache.set(u, null);
    }
    if (PV.cache.size > 400) PV.cache.delete(PV.cache.keys().next().value);
  }

  // ----- Enquetes: uma mensagem com opções; cada um vota pelo seu perfil -----
  function enqueteHtml(m) {
    const e = m.enquete;
    const total = new Set(e.opcoes.flatMap((o) => o.v)).size;
    const maior = Math.max(...e.opcoes.map((o) => o.v.length));
    const nomes = (v) => v.map((p) => S.perfis?.[p]?.nome || 'alguém').join(', ');
    const podeEncerrar = !e.fechada && (S.isAdmin || (m.pid && m.pid === S.myPid));
    const opcoes = e.opcoes.map((o, i) => {
      const meu = !!S.myPid && o.v.includes(S.myPid);
      const pct = total ? Math.round((o.v.length / total) * 100) : 0;
      const venceu = e.fechada && maior > 0 && o.v.length === maior;
      return `<button type="button" class="eq-op${meu ? ' minha' : ''}${venceu ? ' venceu' : ''}" data-votar="${i}"${e.fechada ? ' disabled' : ''} aria-pressed="${meu}"
        title="${o.v.length ? esc(nomes(o.v)) : 'Ninguém votou nesta ainda'}"><span class="eq-barra" style="width:${pct}%"></span>
        <span class="eq-t">${meu ? '✓ ' : ''}${esc(o.t)}</span><span class="eq-n">${o.v.length} · ${pct}%</span></button>`;
    }).join('');
    const como = e.fechada ? 'Encerrada' : e.multipla ? 'Pode escolher mais de uma' : 'Escolha uma (clique de novo para tirar)';
    return `<div class="m-text enquete${e.fechada ? ' fechada' : ''}"><div class="eq-pergunta">${icon('enquete')}<span>${formatar(m.text)}</span></div>
      <div class="eq-opcoes">${opcoes}</div>
      <div class="eq-rodape">${plural(total, 'pessoa votou', 'pessoas votaram')} · ${como}${podeEncerrar ? ' · <button type="button" class="eq-encerrar" data-encerrar>Encerrar</button>' : ''}</div></div>`;
  }
  function onEnquete(m) {
    const x = (S.messages[m.channel] || []).find((y) => y.id === m.id);
    if (!x) return;
    x.enquete = m.enquete;
    if (m.channel === S.view) rerenderMantendoScroll();
  }
  function criarEnquete() {
    if (!S.view) return;
    abrirModal({
      titulo: 'Criar enquete', ok: 'Criar',
      corpo: `<label class="field"><span>Pergunta</span><input type="text" name="pergunta" maxlength="200" required placeholder="Que jogo hoje?" autocomplete="off"></label>
        <label class="field"><span>Opções (uma por linha, de 2 a 10)</span><textarea name="opcoes" rows="5" maxlength="900" required placeholder="Valorant\nMinecraft\nLol"></textarea></label>
        <label class="eq-multipla"><input type="checkbox" name="multipla"> Deixar escolher mais de uma</label>`,
      aoConfirmar: async (f) => {
        const opcoes = String(f.get('opcoes') || '').split('\n').map((x) => x.trim()).filter(Boolean);
        if (opcoes.length < 2) throw new Error('Coloque pelo menos duas opções, uma em cada linha.');
        if (opcoes.length > 10) throw new Error('No máximo 10 opções.');
        await api('enquete', { channel: S.view, pergunta: f.get('pergunta'), opcoes, multipla: f.get('multipla') === 'on' });
      },
    });
  }
  $('#enqueteBtn').addEventListener('click', criarEnquete);

  // ----- Mensagens privadas: a aba do ícone de conversa, acima do CT -----
  const DM_VISTO = salvo.dmVisto && typeof salvo.dmVisto === 'object' ? { ...salvo.dmVisto } : {};
  function marcarDmVista(id) {
    DM_VISTO[id] = Date.now();
    const ids = Object.keys(DM_VISTO);
    if (ids.length > 300) for (const k of ids.sort((a, b) => DM_VISTO[a] - DM_VISTO[b]).slice(0, ids.length - 300)) delete DM_VISTO[k];
    salvar({ dmVisto: DM_VISTO });
    renderRailDm();
  }
  const idDaDm = (pid) => `dm-${[S.myPid, pid].sort().join('-')}`;
  const outroDaDm = (id) => id.slice(3).split('-').find((p) => p !== S.myPid);
  function registrarDm(d) {
    const com = d.com || outroDaDm(d.id);
    const nome = S.perfis?.[com]?.nome || 'alguém';
    const c = S.dmCanais.get(d.id) || { id: d.id, type: 'text', dm: true };
    Object.assign(c, { name: nome, com });
    S.dmCanais.set(d.id, c);
    return c;
  }
  function renderRailDm() {
    const n = S.dmNaoLidas.size;
    const b = $('#railDm');
    b.classList.toggle('active', S.modo === 'dm');
    $('#railServer').classList.toggle('inativo', S.modo === 'dm');
    b.innerHTML = `${icon('chat')}${n ? `<span class="rail-badge">${n > 9 ? '9+' : n}</span>` : ''}`;
    b.title = n ? `Mensagens privadas (${n} nova${n > 1 ? 's' : ''})` : 'Mensagens privadas';
    b.setAttribute('aria-label', b.title);
  }
  function listaDeDms() {
    const online = new Set(S.users.map((u) => u.pid).filter(Boolean));
    const itens = [...S.dms].sort((a, b) => b.ultima - a.ultima).map((d) => {
      const c = registrarDm(d);
      const p = S.perfis?.[c.com] || {};
      const cls = [d.id === S.view && 'active', S.dmNaoLidas.has(d.id) && 'unread'].filter(Boolean).join(' ');
      return `<div class="channel dm-item ${cls}" data-dm="${esc(d.id)}"><span class="avatar dm-av" style="background:${esc(p.cor || '#8a94a6')}">${esc(initial(p.nome || '?'))}${online.has(c.com) ? '<i class="dm-on" title="Online"></i>' : ''}</span>
        <span class="ch-name">${esc(c.name)}</span>${S.dmNaoLidas.has(d.id) ? '<span class="ch-mencao" title="Mensagem nova">•</span>' : ''}</div>`;
    }).join('');
    return `<div class="category"><span class="cat-name">Mensagens privadas</span>
        <button class="icon-btn" data-nova-dm title="Nova conversa">${icon('plus')}</button></div>
      ${itens || '<p class="muted small dm-vazio">Nenhuma conversa ainda. Clique no + ou no nome de alguém na lista de membros e escolha "Mandar mensagem privada".</p>'}`;
  }
  function mostrarDms() {
    if (S.modo !== 'dm' && !chan(S.view)?.dm) S.ultimoCanal = S.view;
    S.modo = 'dm';
    const recente = [...S.dms].sort((a, b) => b.ultima - a.ultima)[0];
    if (chan(S.view)?.dm) return renderTudo();
    if (recente) return abrirDm(recente.id);
    renderSidebar();
    $('#sidebar').classList.add('open');
  }
  function voltarAoServidor() {
    S.modo = 'servidor';
    const volta = S.ultimoCanal && S.channels.some((c) => c.id === S.ultimoCanal) ? S.ultimoCanal : (textChannels()[0] || S.channels[0]).id;
    selecionarCanal(volta);
  }
  async function abrirDm(id, pid) {
    pid = pid || outroDaDm(id);
    if (!pid || pid === S.myPid) return;
    try {
      const r = await api('dm-abrir', { pid });
      S.messages[r.id] = r.mensagens || [];
      S.antigas[r.id] = r.antigas || 0;
      if (!S.dms.some((d) => d.id === r.id)) S.dms.push({ id: r.id, com: pid, ultima: 0, de: null });
      registrarDm({ id: r.id, com: pid });
      if (S.modo !== 'dm' && !chan(S.view)?.dm) S.ultimoCanal = S.view;
      S.modo = 'dm';
      selecionarCanal(r.id);
    } catch (e) { toast(e.message); }
  }
  function novaDm() {
    const online = new Set(S.users.map((u) => u.pid).filter(Boolean));
    const pessoas = Object.entries(S.perfis || {}).filter(([pid, p]) => pid !== S.myPid && !p.oculto)
      .sort((a, b) => (online.has(b[0]) - online.has(a[0])) || a[1].nome.localeCompare(b[1].nome, 'pt-BR'));
    abrirModal({
      titulo: 'Nova conversa privada', ok: 'Fechar',
      corpo: pessoas.length ? `<div class="dm-escolher">${pessoas.map(([pid, p]) => `<button type="button" class="dm-pessoa" data-dm-pessoa="${esc(pid)}">
          <span class="avatar dm-av" style="background:${esc(p.cor || '#8a94a6')}">${esc(initial(p.nome))}${online.has(pid) ? '<i class="dm-on"></i>' : ''}</span>${esc(p.nome)}</button>`).join('')}</div>`
        : '<p>Ainda não tem mais ninguém por aqui.</p>',
      aoConfirmar: async () => {},
    });
    $('#modalCancel').hidden = true;
    $('#modalBody').onclick = (e) => {
      const b = e.target.closest('[data-dm-pessoa]');
      if (!b) return;
      $('#modal').hidden = true;
      abrirDm(idDaDm(b.dataset.dmPessoa), b.dataset.dmPessoa);
    };
  }
  function chegouDm(msg) {
    const com = outroDaDm(msg.ch);
    const meu = msg.pid === S.myPid || msg.uid === S.myId;
    let d = S.dms.find((x) => x.id === msg.ch);
    if (!d) { d = { id: msg.ch, com, ultima: 0, de: null }; S.dms.push(d); }
    d.ultima = msg.ts; d.de = msg.pid || null;
    registrarDm(d);
    if (meu) { marcarDmVista(msg.ch); }
    else if (msg.ch !== S.view || document.hidden) {
      if (msg.ch !== S.view) S.dmNaoLidas.add(msg.ch);
      if (statusDe(S.myPid)?.tipo !== 'np') blip('msg');
      const a = autorDe(msg);
      if (PROGRAMA?.aviso || document.hidden || !document.hasFocus()) {
        avisar('mencao', { nome: a.name, cor: a.color, texto: `mensagem privada: ${semSpoiler(textoComNomes(msg.text)).replace(/\s+/g, ' ').slice(0, 100)}`, dm: msg.ch });
      }
    } else marcarDmVista(msg.ch);
    if (S.modo === 'dm') renderSidebar(); else renderRailDm();
  }

  // ----- Jogando agora (só no programa 1.4.6+): mostra para os outros o jogo aberto, se a pessoa deixar -----
  const JG = { mostrar: salvo.mostrarJogo !== false, atual: null, ligado: false };
  function ligarJogando() {
    if (!PROGRAMA?.jogos) return;
    if (!JG.ligado) {
      JG.ligado = true;
      PROGRAMA.aoJogo((nome) => {
        JG.atual = nome;
        if (JG.mostrar && S.token) api('jogando', { nome }).catch(() => {});
      });
    }
    PROGRAMA.jogos(JG.mostrar).catch(() => {});
    if (!JG.mostrar) { JG.atual = null; if (S.token) api('jogando', { nome: null }).catch(() => {}); }
  }
  function secaoPrivacidade() {
    const onde = PROGRAMA?.jogos ? 'O programa confere a cada 20 segundos qual jogo está aberto (só jogos: nunca o nome de outras janelas).'
      : PROGRAMA ? 'Feche e abra o programa para atualizar: a versão nova mostra o jogo que você está jogando.'
        : 'Só funciona no programa para Windows (o navegador não consegue ver os jogos abertos).';
    return `<div class="pf-secao" id="pfPrivacidade"><b>Privacidade</b>
      <label class="av-op"><input type="checkbox" id="pvJogo"${JG.mostrar ? ' checked' : ''}> Mostrar para os outros o jogo que estou jogando</label>
      <p class="muted small">${onde}</p></div>`;
  }
  function ligarPrivacidade() {
    $('#pvJogo').addEventListener('change', () => {
      JG.mostrar = $('#pvJogo').checked;
      salvar({ mostrarJogo: JG.mostrar });
      ligarJogando();
      toast(JG.mostrar ? 'Os outros vão ver o jogo que você estiver jogando.' : 'Ninguém mais vê o que você está jogando.');
    });
  }

  // ----- Avisos: alguém entrou na sua sala, alguém te mencionou -----
  // No programa (1.4.4+): um cartão no canto da tela, por cima do jogo. No navegador: notificação
  // do sistema, se a pessoa deixou. Só quando você não está olhando para o Caras E Telas.
  const AVISOS = {
    entrada: salvo.avisoEntrada !== false,
    mencao: salvo.avisoMencao !== false,
    naoPerturbe: salvo.naoPerturbe === true,
  };
  function avisar(tipo, d) {
    if (tipo !== 'teste' && (AVISOS.naoPerturbe || statusDe(S.myPid)?.tipo === 'np' || !AVISOS[tipo])) return;
    if (PROGRAMA) {
      if (PROGRAMA.aviso && (!MODO_LEVE || tipo === 'teste')) PROGRAMA.aviso({ tipo, nome: d.nome, cor: d.cor, texto: d.texto, piscar: tipo === 'mencao' }).catch(() => {});
      return;
    }
    if (tipo !== 'teste' && !document.hidden && document.hasFocus()) return;
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    try {
      const n = new Notification(d.nome, { body: d.texto, tag: `${tipo}-${d.nome}`, silent: true });
      n.onclick = () => {
        window.focus();
        if (d.dm) abrirDm(d.dm);
        else if (d.ch && chan(d.ch)) selecionarCanal(d.ch);
        n.close();
      };
    } catch { /* alguns navegadores só deixam pelo service worker */ }
  }
  function secaoAvisos() {
    const nav = !PROGRAMA && typeof Notification !== 'undefined';
    const permissao = nav ? Notification.permission : '';
    const marca = (id, on, txt) => `<label class="av-op"><input type="checkbox" id="${id}"${on ? ' checked' : ''}> ${txt}</label>`;
    let onde;
    if (PROGRAMA && PROGRAMA.aviso && MODO_LEVE) onde = 'Com o modo leve ligado (em Configurações → Aparência), os cartões por cima do jogo ficam desligados.';
    else if (PROGRAMA && PROGRAMA.aviso) onde = 'Aparece um cartão no canto da tela, por cima do jogo, quando o programa não está na frente. Funciona com o jogo em "janela sem bordas" ou "tela cheia em janela"; em "tela cheia exclusiva" o Windows não deixa nada por cima (aí só pisca o ícone na barra de tarefas).';
    else if (PROGRAMA) onde = 'Feche e abra o programa para atualizar: a versão nova mostra os avisos por cima do jogo.';
    else if (!nav) onde = 'Este navegador não mostra notificações.';
    else if (permissao === 'granted') onde = 'O navegador mostra uma notificação quando esta aba não está na frente.';
    else if (permissao === 'denied') onde = 'As notificações estão bloqueadas para este site: libere no cadeado ao lado do endereço. (No programa para Windows, os avisos aparecem por cima do jogo.)';
    else onde = 'Para receber notificações do navegador, clique em "Permitir notificações".';
    return `<div class="pf-secao" id="pfAvisos"><b>Avisos</b>
      ${marca('avEntrada', AVISOS.entrada, 'Quando alguém entra na sala em que eu estou')}
      ${marca('avMencao', AVISOS.mencao, 'Quando me mencionam, respondem ou mandam mensagem privada')}
      ${marca('avNaoPerturbe', AVISOS.naoPerturbe, 'Não perturbe (nenhum aviso)')}
      <p class="muted small">${onde}</p>
      <div class="se-botoes">${nav && permissao === 'default' ? '<button type="button" class="btn sm primary" id="avPermitir">Permitir notificações</button>' : ''}
        ${!PROGRAMA || PROGRAMA.aviso ? '<button type="button" class="btn sm" id="avTestar">Testar aviso</button>' : ''}</div></div>`;
  }
  function ligarAvisos() {
    const guardar = () => {
      AVISOS.entrada = $('#avEntrada').checked;
      AVISOS.mencao = $('#avMencao').checked;
      AVISOS.naoPerturbe = $('#avNaoPerturbe').checked;
      salvar({ avisoEntrada: AVISOS.entrada, avisoMencao: AVISOS.mencao, naoPerturbe: AVISOS.naoPerturbe });
    };
    for (const id of ['#avEntrada', '#avMencao', '#avNaoPerturbe']) $(id).addEventListener('change', guardar);
    $('#avPermitir')?.addEventListener('click', async () => {
      try { await Notification.requestPermission(); } catch { /* recusou */ }
      $('#pfAvisos').outerHTML = secaoAvisos();
      ligarAvisos();
    });
    $('#avTestar')?.addEventListener('click', () => {
      toast(PROGRAMA ? 'Em 4 segundos aparece um aviso de teste no canto da tela. Pode trocar para o jogo.' : 'Em 4 segundos aparece uma notificação de teste. Pode trocar de aba.', 4000);
      setTimeout(() => avisar('teste', { nome: S.myName || 'Caras E Telas', cor: S.myColor, texto: `entrou na ${S.sala ? nomeCanal(S.sala) : 'Sala 1'} (teste)` }), 4000);
    });
  }

  // ----- Buscar mensagens (nos canais de texto; Ctrl+F abre) -----
  const BU = { timer: null, ultimo: '', pedido: 0 };
  function abrirBusca(abrir = $('#buscaPanel').hidden) {
    const p = $('#buscaPanel');
    p.hidden = !abrir;
    $('#buscaBtn').classList.toggle('active', abrir);
    if (!abrir) return;
    if (!p.innerHTML) {
      p.innerHTML = `<div class="fx-topo"><b>Buscar mensagens</b>
          <button class="icon-btn small" data-bu-fechar title="Fechar (Esc)" aria-label="Fechar">${icon('close')}</button></div>
        <div class="bu-campos"><input type="search" id="buscaInput" maxlength="100" placeholder="Palavras da mensagem" aria-label="Buscar mensagens" autocomplete="off">
          <select id="buscaOnde" aria-label="Onde buscar"><option value="">Em todos os canais</option><option value="aqui">Neste canal</option></select></div>
        <div id="buscaRes" aria-live="polite"></div>`;
      $('#buscaInput').addEventListener('input', () => { clearTimeout(BU.timer); BU.timer = setTimeout(buscar, 350); });
      $('#buscaInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); clearTimeout(BU.timer); buscar(true); } });
      $('#buscaOnde').addEventListener('change', () => buscar(true));
    }
    const r = $('#buscaBtn').getBoundingClientRect();
    p.style.top = `${Math.round(r.bottom + 6)}px`;
    p.style.right = `${Math.max(8, Math.round(innerWidth - r.right))}px`;
    const soTexto = chan(S.view)?.type === 'text' && !chan(S.view)?.dm;
    $('#buscaOnde option[value=aqui]').disabled = !soTexto;
    if ($('#buscaOnde').value === 'aqui' && !soTexto) $('#buscaOnde').value = '';
    $('#buscaInput').focus();
    $('#buscaInput').select();
  }
  async function buscar(forcar = false) {
    const q = $('#buscaInput').value.trim();
    const onde = $('#buscaOnde').value === 'aqui' ? S.view : '';
    const chave = `${onde}|${q}`;
    if (!forcar && chave === BU.ultimo) return;
    BU.ultimo = chave;
    const res = $('#buscaRes');
    if (q.length < 2) { res.innerHTML = q ? '<p class="muted fx-vazio">Digite pelo menos 2 letras.</p>' : ''; return; }
    const n = ++BU.pedido;
    res.innerHTML = '<p class="muted fx-vazio">Buscando…</p>';
    try {
      const r = await api('buscar', { q, channel: onde || undefined });
      if (n !== BU.pedido) return;
      const termos = q.split(/\s+/).filter(Boolean).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      const marca = new RegExp(`(${termos.join('|')})`, 'gi');
      res.innerHTML = r.resultados.length ? r.resultados.map((m) => {
        const autor = m.pid && S.perfis?.[m.pid] ? { name: S.perfis[m.pid].nome, color: S.perfis[m.pid].cor, pid: m.pid } : { name: m.name, color: m.color };
        const texto = esc(semSpoiler(textoComNomes(m.text)).replace(/\s+/g, ' ').slice(0, 220)).replace(marca, '<mark>$1</mark>');
        return `<button type="button" class="fx-item bu-item" data-bu-ch="${esc(m.ch)}" data-bu-id="${esc(m.id)}" data-bu-pos="${m.pos}">
          <span class="fx-cab">${nomeHtml(autor.pid, autor.name || 'alguém', autor.color || '#8a94a6', 'm-name')}
            <span class="m-time">${onde ? '' : `${esc(nomeCanal(m.ch))} · `}${esc(new Date(m.ts).toLocaleDateString('pt-BR'))}</span></span>
          <span class="fx-texto">${m.enquete ? `${icon('enquete')} ` : ''}${texto}</span></button>`;
      }).join('') + (r.resultados.length >= 50 ? '<p class="muted small fx-vazio">Mostrando as 50 mais recentes. Use mais palavras para achar outras.</p>' : '')
        : '<p class="muted fx-vazio">Nenhuma mensagem com essas palavras.</p>';
    } catch (e) {
      if (n === BU.pedido) res.innerHTML = `<p class="muted fx-vazio">${esc(e.message)}</p>`;
    }
  }
  $('#buscaBtn').addEventListener('click', () => abrirBusca());
  $('#buscaPanel').addEventListener('click', async (e) => {
    if (e.target.closest('[data-bu-fechar]')) return abrirBusca(false);
    const item = e.target.closest('[data-bu-id]');
    if (!item) return;
    abrirBusca(false);
    if (item.dataset.buCh !== S.view) selecionarCanal(item.dataset.buCh);
    irParaMensagem(item.dataset.buId, Number(item.dataset.buPos));
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'f' && !$('#app').hidden && $('#modal').hidden) {
      e.preventDefault();
      abrirBusca(true);
    } else if (e.key === 'Escape' && !$('#buscaPanel').hidden) abrirBusca(false);
  });
  document.addEventListener('mousedown', (e) => {
    if (!$('#buscaPanel').hidden && !e.target.closest('#buscaPanel, #buscaBtn')) abrirBusca(false);
  });

  // ----- Mensagens fixadas: qualquer um fixa; desafixa quem fixou, quem escreveu ou um admin -----
  const podeDesafixar = (f) => S.isAdmin || (S.myPid && (f.porPid === S.myPid || f.pid === S.myPid));
  async function fixarMensagem(id, fixar) {
    const ch = S.view;
    const m = (S.messages[ch] || []).find((x) => x.id === id);
    const ja = (S.fixadas?.[ch] || []).find((x) => x.id === id);
    if (fixar === undefined) fixar = !ja;
    try {
      await api('fixar', { channel: ch, id, pos: m?.pos ?? ja?.pos, fixar });
      toast(fixar ? 'Mensagem fixada no canal.' : 'Mensagem desafixada.');
    } catch (e) { toast(e.message); }
  }
  function onFixadas(m) {
    (S.fixadas ||= {})[m.channel] = m.lista || [];
    if (m.channel !== S.view) return;
    atualizarBotaoFixadas();
    rerenderMantendoScroll();
    if (!$('#fixadasPanel').hidden) desenharFixadas();
  }
  function atualizarBotaoFixadas() {
    const b = $('#fixadasBtn');
    const n = (S.fixadas?.[S.view] || []).length;
    b.hidden = chan(S.view)?.type !== 'text' || !!chan(S.view)?.dm;
    b.innerHTML = `${icon('pin')}${n ? `<span class="fx-n">${n}</span>` : ''}`;
    b.title = n ? `Mensagens fixadas (${n})` : 'Mensagens fixadas';
    b.setAttribute('aria-label', b.title);
    b.classList.toggle('active', !$('#fixadasPanel').hidden);
    if (b.hidden) $('#fixadasPanel').hidden = true;
  }
  function desenharFixadas() {
    const l = [...(S.fixadas?.[S.view] || [])].reverse();
    $('#fixadasPanel').innerHTML = `<div class="fx-topo"><b>Fixadas em ${esc(nomeCanal(S.view))}</b>
        <button class="icon-btn small" data-fx-fechar title="Fechar (Esc)" aria-label="Fechar">${icon('close')}</button></div>
      ${l.length ? l.map((f) => {
        const autor = f.pid && S.perfis?.[f.pid] ? { name: S.perfis[f.pid].nome, color: S.perfis[f.pid].cor, pid: f.pid } : { name: f.nome, color: f.cor };
        return `<div class="fx-item" data-fx="${esc(f.id)}" data-fx-pos="${Number.isInteger(f.pos) ? f.pos : ''}">
          <div class="fx-cab">${nomeHtml(autor.pid, autor.name || 'alguém', autor.color || '#8a94a6', 'm-name')}
            <span class="m-time">${esc(new Date(f.ts).toLocaleDateString('pt-BR'))}</span></div>
          <div class="fx-texto">${formatar(f.texto)}</div>
          <div class="fx-rodape"><span class="muted small">Fixada por ${esc(f.por)}</span>
            <button class="btn sm" data-fx-ir>Ir até</button>${podeDesafixar(f) ? '<button class="btn sm ghost" data-fx-tirar>Desafixar</button>' : ''}</div></div>`;
      }).join('') : '<p class="muted fx-vazio">Nenhuma mensagem fixada aqui. Passe o mouse numa mensagem e clique no alfinete para fixar.</p>'}`;
  }
  function abrirFixadas(abrir = $('#fixadasPanel').hidden) {
    $('#fixadasPanel').hidden = !abrir;
    if (abrir) {
      const r = $('#fixadasBtn').getBoundingClientRect();
      $('#fixadasPanel').style.top = `${Math.round(r.bottom + 6)}px`;
      $('#fixadasPanel').style.right = `${Math.max(8, Math.round(innerWidth - r.right))}px`;
      desenharFixadas();
    }
    atualizarBotaoFixadas();
  }
  $('#fixadasBtn').addEventListener('click', () => abrirFixadas());
  $('#fixadasPanel').addEventListener('click', (e) => {
    if (e.target.closest('[data-fx-fechar]')) return abrirFixadas(false);
    const item = e.target.closest('[data-fx]');
    if (!item) return;
    if (e.target.closest('[data-fx-tirar]')) return fixarMensagem(item.dataset.fx, false);
    if (e.target.closest('[data-fx-ir]')) {
      abrirFixadas(false);
      irParaMensagem(item.dataset.fx, item.dataset.fxPos === '' ? null : Number(item.dataset.fxPos));
    }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#fixadasPanel').hidden) abrirFixadas(false); });
  document.addEventListener('mousedown', (e) => {
    if (!$('#fixadasPanel').hidden && !e.target.closest('#fixadasPanel, #fixadasBtn')) abrirFixadas(false);
  });

  // ----- Editar as próprias mensagens (todo mundo vê "(editada)") -----
  const minhaMensagem = (m) => (m.pid && m.pid === S.myPid) || m.uid === S.myId;
  function autoAlturaDe(t) {
    t.style.height = 'auto';
    t.style.height = Math.min(t.scrollHeight, 320) + 'px';
  }
  function editarMensagem(id) {
    const m = (S.messages[S.view] || []).find((x) => x.id === id);
    if (!m || m.sistema || !minhaMensagem(m)) return;
    const texto = textoComNomes(m.text);
    S.editando = { id, ch: S.view, pos: m.pos, rascunho: texto, original: texto };
    rerenderMantendoScroll();
    const t = $('#messages .m-edit');
    if (t) {
      t.focus();
      t.setSelectionRange(t.value.length, t.value.length);
      autoAlturaDe(t);
      t.closest('.msg')?.scrollIntoView({ block: 'nearest' });
    }
  }
  function cancelarEdicao() {
    if (!S.editando) return;
    S.editando = null;
    rerenderMantendoScroll();
    $('#msgInput').focus();
  }
  async function salvarEdicao() {
    const ed = S.editando;
    if (!ed) return;
    const texto = ed.rascunho.trim();
    if (!texto) return toast('A mensagem não pode ficar vazia. Para tirar, apague.');
    if (texto === ed.original.trim()) return cancelarEdicao();
    try {
      await api('msg-edit', { channel: ed.ch, id: ed.id, pos: ed.pos, text: texto });
      S.editando = null;
      rerenderMantendoScroll();
      $('#msgInput').focus();
    } catch (e) {
      toast(e.message);
    }
  }
  $('#messages').addEventListener('keydown', (e) => {
    if (!e.target.classList?.contains('m-edit')) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancelarEdicao(); }
    else if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); salvarEdicao(); }
  });
  $('#messages').addEventListener('input', (e) => {
    if (!e.target.classList?.contains('m-edit') || !S.editando) return;
    S.editando.rascunho = e.target.value;
    autoAlturaDe(e.target);
  });

  async function enviarMensagem() {
    const input = $('#msgInput');
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    autoAltura();
    renderSugestoes();
    S.lastTypingSent = 0;
    if (pareceComando(text)) {
      try {
        await executarComando(text);
      } catch (e) {
        toast(e.message, 5000);
        if (!input.value) input.value = text;
      }
      return;
    }
    const resp = S.resposta && S.resposta.ch === S.view ? { id: S.resposta.id, pos: S.resposta.pos } : null;
    try {
      await api('msg', { channel: S.view, text: text.startsWith('//') ? text.slice(1) : text, ...(resp ? { resp } : {}) });
      if (resp && S.resposta?.id === resp.id) cancelarResposta();
    } catch (e) {
      if (e.data?.muted) { S.mutedUntil = e.data.muted; atualizarComposer(); }
      toast('Não foi possível enviar: ' + e.message);
      if (!input.value) input.value = text;
    }
  }
  function autoAltura() {
    const t = $('#msgInput');
    t.style.height = 'auto';
    t.style.height = Math.min(t.scrollHeight, window.innerHeight * 0.4) + 'px';
  }
  $('#msgInput').addEventListener('keydown', (e) => {
    const sm = S.sugestaoMencao;
    if (sm && !$('#cmdSuggest').hidden) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        sm.sel = (sm.sel + (e.key === 'ArrowDown' ? 1 : -1) + sm.itens.length) % sm.itens.length;
        return desenharMencoes();
      }
      if ((e.key === 'Enter' || e.key === 'Tab') && !e.shiftKey && !e.isComposing) { e.preventDefault(); return inserirMencao(sm.sel); }
      if (e.key === 'Escape') { e.preventDefault(); $('#cmdSuggest').hidden = true; S.sugestaoMencao = null; return; }
    }
    if (e.key === 'Escape' && S.resposta && $('#cmdSuggest').hidden) { e.preventDefault(); return cancelarResposta(); }
    if (e.key === 'ArrowUp' && !$('#msgInput').value) {
      const minhas = (S.messages[S.view] || []).filter((m) => !m.sistema && minhaMensagem(m));
      if (minhas.length) { e.preventDefault(); return editarMensagem(minhas[minhas.length - 1].id); }
    }
    if (e.key === 'Tab' && !$('#cmdSuggest').hidden) {
      const it = $('#cmdSuggest .cs-item.sel');
      if (it && !/\s/.test($('#msgInput').value)) {
        e.preventDefault();
        $('#msgInput').value = `.${it.dataset.cmd} `;
        renderSugestoes();
      }
      return;
    }
    if (e.key === 'Escape' && !$('#cmdSuggest').hidden) { $('#cmdSuggest').hidden = true; return; }
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      enviarMensagem();
    }
  });
  $('#msgInput').addEventListener('input', () => {
    autoAltura();
    renderSugestoes();
    if (pareceComando($('#msgInput').value)) return; // comando não conta como "digitando"
    if ($('#msgInput').value.trim() && Date.now() - S.lastTypingSent > 2500) {
      S.lastTypingSent = Date.now();
      api('typing', { channel: S.view }).catch(() => {});
    }
  });
  $('#composer').addEventListener('submit', (e) => { e.preventDefault(); enviarMensagem(); });

  // ================= Renderização geral =================
  function renderTudo() {
    renderSidebar();
    renderHeader();
    renderMembros();
    renderPaineis();
    renderPalco();
  }

  const LOGO_CT = '<span class="logo-ct" role="img" aria-label="Caras E Telas"><span class="lc-nuvens"><span class="lc-nuvem n1"><img src="logo/nuvem1@1x.png" srcset="logo/nuvem1@1x.png 1x, logo/nuvem1@2x.png 2x" alt="" draggable="false"></span><span class="lc-nuvem n2"><img src="logo/nuvem2@1x.png" srcset="logo/nuvem2@1x.png 1x, logo/nuvem2@2x.png 2x" alt="" draggable="false"></span><span class="lc-nuvem n3"><img src="logo/nuvem3@1x.png" srcset="logo/nuvem3@1x.png 1x, logo/nuvem3@2x.png 2x" alt="" draggable="false"></span></span><span class="lc-estrela" style="left:63px;top:0px;width:81px;height:63px"><img class="lc-corpo" src="logo/estrela@1x.webp" srcset="logo/estrela@1x.webp 1x, logo/estrela@2x.webp 2x" alt="" draggable="false"><span class="lc-olhos"><img class="lc-olho" src="logo/olho0@1x.webp" srcset="logo/olho0@1x.webp 1x, logo/olho0@2x.webp 2x" alt="" draggable="false" style="left:27px;top:18px;width:18px;height:27px"><img class="lc-olho" src="logo/olho1@1x.webp" srcset="logo/olho1@1x.webp 1x, logo/olho1@2x.webp 2x" alt="" draggable="false" style="left:36px;top:18px;width:18px;height:27px"></span><span class="lc-brilho"></span></span><img class="lc-raio" src="logo/raio0@1x.webp" srcset="logo/raio0@1x.webp 1x, logo/raio0@2x.webp 2x" alt="" draggable="false" style="left:9px;top:18px;width:27px;height:36px;transform-origin:17.7px 25.1px;animation-delay:0.00s"><img class="lc-raio" src="logo/raio1@1x.webp" srcset="logo/raio1@1x.webp 1x, logo/raio1@2x.webp 2x" alt="" draggable="false" style="left:0px;top:27px;width:27px;height:27px;transform-origin:22.0px 20.8px;animation-delay:0.05s"><img class="lc-raio" src="logo/raio2@1x.webp" srcset="logo/raio2@1x.webp 1x, logo/raio2@2x.webp 2x" alt="" draggable="false" style="left:0px;top:45px;width:27px;height:18px;transform-origin:19.4px 8.8px;animation-delay:0.10s"><img class="lc-raio" src="logo/raio3@1x.webp" srcset="logo/raio3@1x.webp 1x, logo/raio3@2x.webp 2x" alt="" draggable="false" style="left:189px;top:54px;width:27px;height:27px;transform-origin:2.4px 16.8px;animation-delay:0.00s"><img class="lc-raio" src="logo/raio4@1x.webp" srcset="logo/raio4@1x.webp 1x, logo/raio4@2x.webp 2x" alt="" draggable="false" style="left:189px;top:63px;width:27px;height:18px;transform-origin:4.8px 13.9px;animation-delay:0.05s"><img class="lc-raio" src="logo/raio5@1x.webp" srcset="logo/raio5@1x.webp 1x, logo/raio5@2x.webp 2x" alt="" draggable="false" style="left:189px;top:72px;width:27px;height:27px;transform-origin:4.3px 11.7px;animation-delay:0.10s"><img class="lc-base" src="logo/base@1x.webp" srcset="logo/base@1x.webp 1x, logo/base@2x.webp 2x" alt="" draggable="false" style="left:18px;top:36px;width:171px;height:108px"><span class="lc-letras"><img class="lc-letra" src="logo/l10@1x.webp" srcset="logo/l10@1x.webp 1x, logo/l10@2x.webp 2x" alt="" draggable="false" style="left:27px;top:45px;width:36px;height:54px;animation-delay:0.00s;--r:1deg"><img class="lc-letra" src="logo/l11@1x.webp" srcset="logo/l11@1x.webp 1x, logo/l11@2x.webp 2x" alt="" draggable="false" style="left:54px;top:54px;width:36px;height:36px;animation-delay:0.12s;--r:-1deg"><img class="lc-letra" src="logo/l12@1x.webp" srcset="logo/l12@1x.webp 1x, logo/l12@2x.webp 2x" alt="" draggable="false" style="left:81px;top:54px;width:36px;height:36px;animation-delay:0.24s;--r:1deg"><img class="lc-letra" src="logo/l13@1x.webp" srcset="logo/l13@1x.webp 1x, logo/l13@2x.webp 2x" alt="" draggable="false" style="left:99px;top:45px;width:36px;height:45px;animation-delay:0.36s;--r:-1deg"><img class="lc-letra" src="logo/l14@1x.webp" srcset="logo/l14@1x.webp 1x, logo/l14@2x.webp 2x" alt="" draggable="false" style="left:126px;top:45px;width:27px;height:45px;animation-delay:0.48s;--r:1deg"><img class="lc-letra" src="logo/l15@1x.webp" srcset="logo/l15@1x.webp 1x, logo/l15@2x.webp 2x" alt="" draggable="false" style="left:153px;top:54px;width:36px;height:36px;animation-delay:0.60s;--r:-1deg"><img class="lc-letra" src="logo/l20@1x.webp" srcset="logo/l20@1x.webp 1x, logo/l20@2x.webp 2x" alt="" draggable="false" style="left:54px;top:81px;width:45px;height:54px;animation-delay:0.30s;--r:-1deg"><img class="lc-letra" src="logo/l21@1x.webp" srcset="logo/l21@1x.webp 1x, logo/l21@2x.webp 2x" alt="" draggable="false" style="left:81px;top:90px;width:36px;height:45px;animation-delay:0.42s;--r:1deg"><img class="lc-letra" src="logo/l22@1x.webp" srcset="logo/l22@1x.webp 1x, logo/l22@2x.webp 2x" alt="" draggable="false" style="left:108px;top:81px;width:18px;height:54px;animation-delay:0.54s;--r:-1deg"><img class="lc-letra" src="logo/l23@1x.webp" srcset="logo/l23@1x.webp 1x, logo/l23@2x.webp 2x" alt="" draggable="false" style="left:117px;top:90px;width:45px;height:45px;animation-delay:0.66s;--r:1deg"><img class="lc-letra" src="logo/l24@1x.webp" srcset="logo/l24@1x.webp 1x, logo/l24@2x.webp 2x" alt="" draggable="false" style="left:144px;top:90px;width:36px;height:45px;animation-delay:0.78s;--r:-1deg"></span></span>';
  function renderSidebar() {
    // com o nome de sempre, aparece a logo (brilha ao passar o mouse); com outro nome, o texto
    const sn = $('#serverName');
    if (S.serverName.trim().toLowerCase() === 'caras e telas') {
      // camadas (geradas a partir da arte): nuvens passando atrás da estrela, a estrela (pula, pisca,
      // olha em volta e brilha ao passar o mouse), os raios, o contorno parado e cada letra mexendo sozinha
      if (!sn.querySelector('.logo-ct')) sn.innerHTML = LOGO_CT;
      enfeitarLogo();

    } else sn.textContent = S.serverName;
    const rail = $('#railServer');
    const palavras = S.serverName.split(/\s+/).filter(Boolean);
    rail.textContent = (initial(palavras[0]) + (palavras.length > 1 ? initial(palavras[palavras.length - 1]) : '')).toUpperCase();
    rail.title = S.serverName;

    renderRailDm();
    if (S.modo === 'dm') {
      $('#channels').innerHTML = listaDeDms();
      $('#adminBtn').hidden = !S.isAdmin;
      $('#lockBadge').hidden = !S.locked;
      return;
    }
    const cat = (tipo, nome) => `<div class="category ${S.collapsed[tipo] ? 'collapsed' : ''}">
      <span class="cat-name" data-collapse="${tipo}">${icon('chevron')}${nome}</span>
      ${S.isAdmin ? `<button class="icon-btn" data-add="${tipo}" title="Criar ${tipo === 'sala' ? 'sala' : 'canal'}">${icon('plus')}</button>` : ''}</div>`;
    const del = (c) => (S.isAdmin
      ? `${c.type === 'text' ? `<button class="icon-btn ch-del${c.trancado ? ' ch-trancado' : ''}" data-trancar="${esc(c.id)}" title="${c.trancado ? 'Destrancar (todos voltam a mandar mensagem)' : 'Trancar (só admins mandam mensagem)'}">${icon(c.trancado ? 'cadeado' : 'cadeadoAberto')}</button>` : ''}<button class="icon-btn ch-del" data-rename="${esc(c.id)}" title="Renomear">${icon('pencil')}</button><button class="icon-btn ch-del" data-del="${esc(c.id)}" title="Apagar">${icon('trash')}</button>`
      : '');

    let h = cat('text', 'Canais de texto');
    for (const c of textChannels()) {
      if (S.collapsed.text && c.id !== S.view && !S.unread.has(c.id)) continue;
      const cls = [c.id === S.view && 'active', S.unread.has(c.id) && 'unread'].filter(Boolean).join(' ');
      const marca = S.mencoes.has(c.id) && c.id !== S.view ? '<span class="ch-mencao" title="Mencionaram você">@</span>' : '';
      h += `<div class="channel ${cls}" data-ch="${esc(c.id)}">${icon('hash')}<span class="ch-name">${esc(c.name)}</span>${c.trancado ? `<span class="ch-cadeado" title="Canal trancado: só admins mandam mensagem">${icon('cadeado')}</span>` : ''}${marca}${del(c)}</div>`;
    }
    h += cat('sala', 'Salas de tela');
    for (const c of salas()) {
      const membros = S.users.filter((u) => u.sala === c.id);
      if (S.collapsed.sala && c.id !== S.view && c.id !== S.sala && !membros.length) continue;
      const aoVivo = membros.some((u) => u.live);
      const cls = [c.id === S.view && 'active', S.unread.has(c.id) && 'unread'].filter(Boolean).join(' ');
      h += `<div class="channel ${cls}" data-ch="${esc(c.id)}">${icon('screen')}<span class="ch-name">${esc(c.name)}</span>${aoVivo ? '<span class="live-badge">ao vivo</span>' : ''}${del(c)}</div>`;
      if (membros.length) {
        h += '<div class="sala-members">' + membros.map((u) => `<div class="sala-member"${u.id !== S.myId ? ` data-pessoa="${esc(u.id)}" title="Volume da voz de ${esc(u.name)}"` : ''}>${avatarVoz(u)}${nomeHtml(u.pid, u.name, u.color, 'ellipsis', { semCor: true })}${coroa(u)}${vozIcones(u)}${u.live ? '<span class="live-badge">ao vivo</span>' : ''}</div>`).join('') + '</div>';
      }
    }
    $('#channels').innerHTML = h;
    $('#adminBtn').hidden = !S.isAdmin;
    $('#lockBadge').hidden = !S.locked;
  }

  function renderHeader() {
    const c = chan(S.view);
    if (!c) return;
    const sala = c.type === 'sala';
    $('#headerIcon').innerHTML = icon(sala ? 'screen' : c.dm ? 'chat' : 'hash');
    $('#headerTitle').textContent = c.name;
    if (sala) {
      const membros = S.users.filter((u) => u.sala === c.id);
      const vivos = membros.filter((u) => u.live).length;
      $('#headerSub').textContent = membros.length
        ? `${plural(membros.length, 'pessoa', 'pessoas')} na sala${vivos ? ` · ${vivos} ao vivo` : ''}`
        : 'Sala vazia';
    } else {
      $('#headerSub').textContent = c.dm ? 'Mensagem privada' : '';
    }
    $('#toggleChatBtn').hidden = !sala;
    $('#toggleChatBtn').classList.toggle('active', S.showSalaChat);
    $('#toggleMembersBtn').hidden = sala;
    $('#toggleMembersBtn').classList.toggle('active', S.showMembers);
    if (S.fixadasDe !== S.view) { S.fixadasDe = S.view; $('#fixadasPanel').hidden = true; }
    $('#roletaBtn').hidden = !chan(S.view)?.roleta;
    $('#x1Btn').hidden = !chan(S.view)?.x1;
    $('#termoBtn').hidden = !chan(S.view)?.termo;
    $('#bolaoBtn').hidden = !eventoDoCanal(chan(S.view));
    atualizarBarraDoBolao();
    $('#enqueteBtn').hidden = !!chan(S.view)?.dm;
    atualizarBotaoFixadas();

    const body = $('.main-body');
    body.classList.toggle('sala-view', sala);
    $('#stage').hidden = !sala;
    $('#chat').hidden = sala && !S.showSalaChat;
    $('#members').hidden = sala || !S.showMembers;
  }

  function nomeSala(id) {
    return chan(id)?.name || '';
  }

  // ----- Lista de membros: online em cima; embaixo, quem já entrou alguma vez e está offline,
  // com há quanto tempo saiu. Clicar (ou botão direito) num nome abre o menu da pessoa. -----
  function offlineHa(t) {
    if (!t) return 'offline';
    const min = Math.floor((Date.now() - t) / 60e3);
    if (min < 1) return 'saiu agora há pouco';
    if (min < 60) return `offline há ${min} min`;
    const h = Math.floor(min / 60);
    if (h < 24) return `offline há ${h} h`;
    const d = Math.floor(h / 24);
    if (d < 30) return `offline há ${d} ${d === 1 ? 'dia' : 'dias'}`;
    const ms = Math.floor(d / 30);
    if (ms < 12) return `offline há ${ms} ${ms === 1 ? 'mês' : 'meses'}`;
    return 'offline há mais de um ano';
  }
  function pessoasOffline() {
    const online = new Set(S.users.map((u) => u.pid).filter(Boolean));
    return Object.entries(S.perfis || {})
      .filter(([id, p]) => !online.has(id) && !p.fora)
      .map(([id, p]) => ({ ...p, pid: id }))
      .sort((a, b) => (b.visto || 0) - (a.visto || 0) || a.nome.localeCompare(b.nome, 'pt-BR'));
  }
  function renderMembros() {
    const box = $('#members');
    const focado = document.activeElement?.closest?.('#members .member')?.dataset.chave;
    const us = [...S.users].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    const off = pessoasOffline();
    const linha = (chave, attrs, av, nome, sub, extra = '') => `<div class="member${extra}" role="button" tabindex="0" aria-haspopup="menu" data-chave="${esc(chave)}" ${attrs}>${av}<div class="mn"><div class="ellipsis name-line">${nome}</div>${sub ? `<div class="small muted">${sub}</div>` : ''}</div></div>`;
    box.innerHTML = `<h3>${us.length} online</h3>` + us.map((u) => {
      let st = '';
      if (u.live) st = `<span class="live-badge">ao vivo</span><span class="ellipsis">${esc(nomeSala(u.sala))}</span>`;
      else if (u.sala) st = `<span class="ellipsis">Em ${esc(nomeSala(u.sala))}</span>`;
      const stt = statusDe(u.pid);
      if (u.jogo) st = `<span class="mb-jogo ellipsis" title="Jogando ${esc(u.jogo)}">${icon('controle')} ${esc(u.jogo)}</span>${st ? `<span class="ellipsis mb-jogo-sala">${st}</span>` : ''}`;
      else if (stt) st = `<span class="mb-status ellipsis" title="${esc(textoDoStatus(stt))}">${esc(textoDoStatus(stt))}</span>${st ? `<span class="ellipsis mb-jogo-sala">${st}</span>` : ''}`;
      const eu = u.id === S.myId ? ' <span class="muted small">(você)</span>' : '';
      return linha(`u${u.id}`, `data-uid="${esc(u.id)}"${u.pid ? ` data-pid="${esc(u.pid)}"` : ''}`, avatar(u, `dotted${stt?.tipo ? ` st-${stt.tipo}` : ''}`),
        `${nomeHtml(u.pid, u.name, u.color)}${coroa(u)}${medalhaTermo(u.pid)}${eu}`, st);
    }).join('') + (off.length ? `<h3 class="mb-off">${off.length} offline</h3>` + off.map((p) => linha(`p${p.pid}`,
      `data-pid="${esc(p.pid)}"${p.visto ? ` title="Visto por último ${esc(quandoCurto(p.visto))}"` : ''}`, avatar({ name: p.nome, color: p.cor, pid: p.pid }),
      nomeHtml(p.pid, p.nome, p.cor) + medalhaTermo(p.pid), `<span class="mb-visto">${esc(offlineHa(p.visto))}</span>`, ' offline')).join('') : '');
    if (focado) box.querySelector(`[data-chave="${CSS.escape(focado)}"]`)?.focus({ preventScroll: true });
    if (MM.el && !MM.form) desenharMenuMembro(true); // a pessoa pode ter entrado ou saído com o menu aberto
  }

  // ----- Menu de uma pessoa da lista: mencionar, volume e, para admins, moderar -----
  const MM = { el: null };
  function pessoaDoMenu() {
    const u = MM.pid ? S.users.find((x) => x.pid === MM.pid) : userById(MM.uid);
    const p = MM.pid ? S.perfis?.[MM.pid] : null;
    return { u, p, nome: u?.name || p?.nome || '?', cor: u?.color || p?.cor || '#8a94a6', eu: (u && u.id === S.myId) || (!!MM.pid && MM.pid === S.myPid) };
  }
  function fecharMenuMembro(devolverFoco) {
    if (!MM.el) return;
    MM.el.remove();
    MM.el = null;
    if (devolverFoco) $(`#members [data-chave="${CSS.escape(MM.chave)}"]`)?.focus();
  }
  function abrirMenuMembro(row, ponto) {
    fecharMenuMembro();
    const el = document.createElement('div');
    el.className = 'menu-membro';
    el.id = 'menuMembro';
    el.setAttribute('role', 'menu');
    Object.assign(MM, { el, chave: row.dataset.chave, uid: row.dataset.uid || null, pid: row.dataset.pid || null, ponto, info: null, form: null, codigo: null });
    el.setAttribute('aria-label', `Opções de ${pessoaDoMenu().nome}`);
    document.body.appendChild(el);
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      const b = e.target.closest('[data-mm]');
      if (b && !b.disabled) acaoDoMenu(b.dataset.mm, b);
    });
    el.addEventListener('keydown', teclaNoMenu);
    desenharMenuMembro();
    el.querySelector('button, input')?.focus();
    const { eu } = pessoaDoMenu();
    if (S.isAdmin && MM.pid && !eu) {
      adm('perfil-info', { pid: MM.pid }).then((x) => { if (MM.el === el) { MM.info = x; if (!MM.form) desenharMenuMembro(true); } }).catch(() => {});
    }
  }
  function posicionarMenuMembro() {
    const el = MM.el;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    let x;
    let y;
    if (MM.ponto) {
      x = MM.ponto.x;
      y = MM.ponto.y;
    } else {
      const row = $(`#members [data-chave="${CSS.escape(MM.chave)}"]`);
      const r = (row || $('#members')).getBoundingClientRect();
      // ao lado da lista (que fica na direita); se não couber, embaixo do nome
      x = r.left - w - 8;
      y = r.top;
      if (x < 8) { x = r.left; y = r.bottom + 4; }
    }
    el.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, x))}px`;
    el.style.top = `${Math.max(8, Math.min(innerHeight - h - 8, y))}px`;
  }
  function desenharMenuMembro(manterFoco) {
    const el = MM.el;
    if (!el) return;
    const focoAntes = manterFoco ? document.activeElement?.closest?.('#menuMembro [data-mm]')?.dataset.mm : null;
    const { u, p, nome, cor, eu } = pessoaDoMenu();
    if (!u && !p) return fecharMenuMembro();
    const item = (act, txt, cls = '') => `<button type="button" role="menuitem" class="mm-item${cls}" data-mm="${act}">${txt}</button>`;
    const stMenu = u && statusDe(u.pid || MM.pid);
    const status = (stMenu ? `${esc(textoDoStatus(stMenu))} · ` : '') + (u?.jogo ? `Jogando ${esc(u.jogo)} · ` : '') + (u ? (u.live ? `Transmitindo em ${esc(nomeSala(u.sala))}` : u.sala ? `Em ${esc(nomeSala(u.sala))}` : 'Online') : esc(offlineHa(p.visto)));
    let corpo;
    if (MM.form) corpo = formDoMenu(MM.form, { u, nome });
    else {
      const itens = [];
      if (eu) itens.push(item('perfil', 'Mudar meu nome ou cor'));
      else {
        if (u?.pid || MM.pid) itens.push(item('dm', 'Mandar mensagem privada'));
        if (u?.pid && S.channels.some((c) => c.x1)) itens.push(item('x1', 'Desafiar para um X1'));
        itens.push(item('mencionar', 'Mencionar no chat'));
      }
      if (u && !eu && S.sala && u.sala === S.sala) itens.push(item('volume', 'Volume da voz e dos sons'));
      if (S.isAdmin && !eu) {
        const silenciado = u ? u.silenciado : MM.info?.silenciado > Date.now();
        itens.push('<div class="mm-sep" role="separator">Moderar</div>');
        itens.push(silenciado ? item('tirar-silencio', 'Tirar silêncio') : item('form:silenciar', 'Silenciar…'));
        if (u?.live) itens.push(item('parar', 'Parar transmissão'));
        if (u?.sala) itens.push(item('tirar-sala', 'Tirar da sala'));
        itens.push(item('form:renomear', 'Renomear…'));
        if (MM.pid) itens.push(item('codigo', 'Gerar código de acesso'));
        if (MM.pid && S.perfis?.[MM.pid]?.som) itens.push(item('tirar-som', 'Tirar som de entrada', ' aviso'));
        const estMenu = (MM.pid && S.perfis?.[MM.pid]?.estilo) || {};
        if (estMenu.av) itens.push(item('tirar-img:av', 'Tirar foto do perfil', ' aviso'));
        if (estMenu.fx) itens.push(item('tirar-img:fx', 'Tirar faixa do cartão', ' aviso'));
        if (estMenu.fd) itens.push(item('tirar-img:fd', 'Tirar fundo do cartão', ' aviso'));
        if (u) itens.push(item('admin', u.admin ? 'Tirar admin' : 'Dar admin'));
        if (!u && MM.info?.aparelhos) itens.push(item('form:esquecer', 'Esquecer aparelhos…', ' aviso'));
        if (!u) itens.push(item('form:ocultar', 'Tirar da lista…', ' aviso'));
        if (u) itens.push(item('form:expulsar', 'Expulsar…', ' aviso'));
        itens.push(item('form:banir', 'Banir…', ' perigo'));
      }
      corpo = itens.join('');
    }
    const pidCartao = MM.pid || u?.pid || '';
    const estCartao = (pidCartao && S.perfis?.[pidCartao]?.estilo) || null;
    el.innerHTML = `${camadaDoFundo(pidCartao, estCartao)}${cartaoHtml({ pid: pidCartao, nome, cor, estilo: estCartao, online: !!u, sub: status })}${corpo}${bordaDoKitHtml(pidCartao)}`;
    const tema = temaDoCartao(estCartao);
    el.classList.toggle('pc-tema', !!tema.cls);
    el.classList.toggle('pc-claro', tema.cls.includes('pc-claro'));
    el.classList.toggle('pc-escuro', tema.cls.includes('pc-escuro'));
    el.classList.toggle('pc-off', !u);
    bordaDoCartao(el, pidCartao);
    el.style.background = fundoDoCartao(pidCartao, estCartao);
    posicionarMenuMembro();
    if (focoAntes) (el.querySelector(`[data-mm="${CSS.escape(focoAntes)}"]`) || el.querySelector('button'))?.focus();
  }
  function formDoMenu(tipo, { u, nome }) {
    const n = `<b>${esc(nome)}</b>`;
    const voltar = '<button type="button" class="btn sm ghost" data-mm="voltar">Voltar</button>';
    const motivo = '<input class="mm-input" id="mmMotivo" maxlength="200" placeholder="Motivo (opcional)" aria-label="Motivo">';
    switch (tipo) {
      case 'silenciar':
        return `<div class="mm-form"><p>Silenciar ${n} no chat e na voz${u ? '' : ' (vale quando entrar)'}:</p><div class="mm-tempos">
          ${[[5, '5 min'], [15, '15 min'], [60, '1 hora'], [1440, '1 dia'], [0, 'Até eu tirar']].map(([m, t]) => `<button type="button" class="btn sm" data-mm="silenciar:${m}">${t}</button>`).join('')}
          </div><div class="mm-botoes">${voltar}</div></div>`;
      case 'renomear':
        return `<div class="mm-form"><p>Novo nome para ${n}:</p><input class="mm-input" id="mmNome" maxlength="32" value="${esc(nome)}" aria-label="Novo nome">
          <div class="mm-botoes">${voltar}<button type="button" class="btn sm primary" data-mm="renomear" data-principal>Salvar</button></div></div>`;
      case 'expulsar':
        return `<div class="mm-form"><p>Expulsar ${n}? Sai na hora, mas pode entrar de novo.</p>${motivo}
          <div class="mm-botoes">${voltar}<button type="button" class="btn sm warn" data-mm="expulsar" data-principal>Expulsar</button></div></div>`;
      case 'banir':
        return `<div class="mm-form"><p>Banir ${n}? ${u ? 'Bloqueia o IP e este navegador' : 'Bloqueia o nome e os aparelhos que ele já usou'} até você desbanir (aba Banidos).</p>${motivo}
          <div class="mm-botoes">${voltar}<button type="button" class="btn sm danger" data-mm="banir" data-principal>Banir</button></div></div>`;
      case 'esquecer':
        return `<div class="mm-form"><p>Esquecer os aparelhos de ${n}? Para entrar de novo, vai precisar de um código de acesso.</p>
          <div class="mm-botoes">${voltar}<button type="button" class="btn sm warn" data-mm="esquecer" data-principal>Esquecer</button></div></div>`;
      case 'ocultar':
        return `<div class="mm-form"><p>Tirar ${n} da lista de offline? O nome continua guardado e volta para a lista quando a pessoa entrar de novo.</p>
          <div class="mm-botoes">${voltar}<button type="button" class="btn sm warn" data-mm="ocultar" data-principal>Tirar da lista</button></div></div>`;
      case 'codigo':
        return `<div class="mm-form"><p>Código de acesso de ${n}:</p><div class="mm-codigo">${esc(MM.codigo.codigo)}</div>
          <p class="mm-dica">Vale até ${hhmm(new Date(MM.codigo.ate))}. Na tela de entrada, a pessoa clica em "Já tenho um nome".</p>
          <div class="mm-botoes"><button type="button" class="btn sm ghost" data-mm="fechar">Fechar</button><button type="button" class="btn sm primary" data-mm="copiar" data-principal>Copiar</button></div></div>`;
      default:
        return '';
    }
  }
  function mencionarNoChat(nome) {
    const input = $('#msgInput');
    if (!input || input.disabled || input.closest('[hidden]')) return;
    const v = input.value;
    const pos = input.selectionEnd ?? v.length;
    const antes = v.slice(0, pos);
    const texto = `${antes && !/\s$/.test(antes) ? ' ' : ''}@${nome} `;
    input.value = antes + texto + v.slice(pos);
    input.focus();
    input.setSelectionRange(pos + texto.length, pos + texto.length);
    autoAltura();
  }
  async function acaoDoMenu(act, botao) {
    const { u, nome } = pessoaDoMenu();
    const pid = MM.pid;
    if (act.startsWith('form:')) {
      MM.form = act.slice(5);
      desenharMenuMembro();
      const campo = MM.el.querySelector('.mm-input');
      if (campo) { campo.focus(); campo.select?.(); } else MM.el.querySelector('.mm-form button:not([data-mm="voltar"])')?.focus();
      return;
    }
    if (act === 'voltar') { MM.form = null; desenharMenuMembro(); MM.el.querySelector('button')?.focus(); return; }
    if (act === 'fechar') return fecharMenuMembro(true);
    if (act === 'mencionar') { fecharMenuMembro(); return mencionarNoChat(nome); }
    if (act === 'x1') { const pid = pessoaDoMenu().u?.pid; fecharMenuMembro(); return pid && desafiarX1(pid); }
    if (act === 'dm') { const pid = MM.pid || pessoaDoMenu().u?.pid; fecharMenuMembro(); return pid && abrirDm(idDaDm(pid), pid); }
    if (act === 'perfil') { fecharMenuMembro(); return abrirConfig('perfil'); }
    if (act === 'volume') {
      const row = $(`#members [data-chave="${CSS.escape(MM.chave)}"]`);
      fecharMenuMembro();
      return u && row && abrirVolumeDaVoz(u.id, row);
    }
    if (act === 'copiar') {
      try { await navigator.clipboard.writeText(MM.codigo.codigo); toast('Código copiado.'); } catch { toast('Não deu para copiar. Selecione o código e copie.'); }
      return;
    }
    const valor = (id) => MM.el.querySelector(`#${id}`)?.value.trim() || '';
    botao.disabled = true;
    try {
      let msg = '';
      if (act.startsWith('silenciar:')) {
        const minutes = Number(act.split(':')[1]);
        if (u) await adm('mute', { uid: u.id, minutes }); else await adm('perfil-silenciar', { pid, minutes });
        msg = `${nome} foi silenciado${minutes ? ` por ${minutes >= 1440 ? '1 dia' : minutes >= 60 ? '1 hora' : `${minutes} min`}` : ''}.`;
      } else if (act === 'tirar-silencio') {
        if (u) await adm('unmute', { uid: u.id }); else await adm('perfil-tirar-silencio', { pid });
        msg = `${nome} não está mais silenciado.`;
      } else if (act === 'parar') {
        await adm('stop-stream', { uid: u.id });
        msg = `A transmissão de ${nome} foi parada.`;
      } else if (act === 'tirar-sala') {
        await adm('remove-sala', { uid: u.id });
        msg = `${nome} saiu da sala.`;
      } else if (act === 'admin') {
        const r = await adm('toggle-admin', { uid: u.id });
        msg = r.admin ? `${nome} agora é admin.` : `${nome} não é mais admin.`;
      } else if (act === 'renomear') {
        const novo = valor('mmNome');
        if (!novo) throw new Error('Escreva o nome novo.');
        if (pid) await adm('perfil-renomear', { pid, nome: novo }); else await adm('rename-user', { uid: u.id, name: novo });
        msg = `Agora é ${novo}.`;
      } else if (act === 'codigo') {
        MM.codigo = await adm('perfil-codigo', { pid });
        MM.form = 'codigo';
        desenharMenuMembro();
        MM.el.querySelector('[data-principal]')?.focus();
        return;
      } else if (act === 'expulsar') {
        await adm('kick', { uid: u.id, reason: valor('mmMotivo') });
        msg = `${nome} foi expulso.`;
      } else if (act === 'banir') {
        if (u) await adm('ban', { uid: u.id, reason: valor('mmMotivo') }); else await adm('perfil-banir', { pid, reason: valor('mmMotivo') });
        msg = `${nome} foi banido.`;
      } else if (act === 'tirar-som') {
        await adm('perfil-tirar-som', { pid });
        msg = `${nome} voltou para o som de entrada padrão.`;
      } else if (act.startsWith('tirar-img:')) {
        const tipo = act.slice(10);
        await adm('perfil-tirar-imagem', { pid, tipo });
        msg = { av: `A foto do perfil de ${nome} foi tirada.`, fx: `A faixa do cartão de ${nome} foi tirada.`, fd: `O fundo do cartão de ${nome} foi tirado.` }[tipo] || '';
      } else if (act === 'esquecer') {
        await adm('perfil-esquecer-aparelhos', { pid });
        msg = `Os aparelhos de ${nome} foram esquecidos.`;
      } else if (act === 'ocultar') {
        await adm('perfil-ocultar', { pid });
        msg = `${nome} saiu da lista.`;
      }
      fecharMenuMembro(true);
      if (msg) toast(msg);
    } catch (e) {
      toast(e.message);
      if (botao.isConnected) botao.disabled = false;
    }
  }
  function teclaNoMenu(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return fecharMenuMembro(true); }
    if (e.key === 'Enter' && e.target.matches('.mm-input')) { e.preventDefault(); return MM.el.querySelector('[data-principal]')?.click(); }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const itens = [...MM.el.querySelectorAll('button:not(:disabled), .mm-input')];
    if (!itens.length) return;
    e.preventDefault();
    const i = itens.indexOf(document.activeElement);
    itens[(i + (e.key === 'ArrowDown' ? 1 : -1) + itens.length) % itens.length].focus();
  }

  function renderPaineis() {
    const me = { name: S.myName, color: S.myColor };
    $('#meAvatar').outerHTML = avatar(me, 'dotted').replace('class="avatar', 'id="meAvatar" class="avatar');
    $('#meName').innerHTML = nomeHtml(S.myPid, S.myName, S.myColor, '', { semCor: true });
    const meuSt = statusDe(S.myPid);
    $('#meStatus').textContent = S.live ? 'Transmitindo' : S.sala ? `Em ${nomeSala(S.sala)}` : meuSt ? textoDoStatus(meuSt) : S.isAdmin ? 'Online · Admin' : 'Online';

    // o painel de voz fica sempre à vista: fora de uma sala, só com o microfone e o som
    // (o que for escolhido aqui já vale quando a pessoa entrar)
    const vp = $('#voicePanel');
    vp.hidden = !S.sala;
    vp.classList.toggle('fora', !S.sala);
    for (const sel of ['#vpShare', '#vpLeave', '#vpCam']) $(sel).hidden = !S.sala;
    const cb = $('#vpCam');
    cb.innerHTML = icon(CAM.faixa ? 'cameraOff' : 'camera');
    cb.title = CAM.faixa ? 'Desligar câmera' : 'Ligar câmera';
    cb.setAttribute('aria-label', cb.title);
    cb.classList.toggle('active', !!CAM.faixa);
    // a câmera também na barra da sala (quando não está transmitindo a tela)
    const cb2 = $('#camBtn');
    cb2.hidden = !S.sala || S.live;
    cb2.innerHTML = `${icon(CAM.faixa ? 'cameraOff' : 'camera')}<span class="rot">${CAM.faixa ? 'Desligar câmera' : 'Câmera'}</span>`;
    cb2.title = cb.title;
    cb2.classList.toggle('active', !!CAM.faixa);
    $('#vpInfo').title = S.sala ? 'Voltar para a sala' : '';
    const st = $('#vpStatus');
    if (!S.sala) {
      st.classList.remove('live');
      st.textContent = 'Fora da sala';
      $('#vpWhere').textContent = 'vale ao entrar';
      $('#vpSwap').hidden = true;
    }
    if (S.sala) {
      st.classList.toggle('live', S.live);
      st.textContent = S.live ? '● Ao vivo' : 'Conectado à sala';
      $('#vpWhere').textContent = `${nomeSala(S.sala)} / ${S.serverName}`;
      const sb = $('#vpShare');
      sb.innerHTML = icon(S.live ? 'screenOff' : 'screen');
      sb.title = S.live ? 'Parar transmissão' : 'Compartilhar tela';
      sb.classList.toggle('active', S.live);
      $('#vpSwap').hidden = !S.live;
      if ($('#vpRede').hidden) {
        mostrarRede({ nivel: null, ms: null, linhas: ['Medindo…'] });
        setTimeout(() => medirRede().catch(() => {}), 400);
      }
    } else {
      $('#vpRede').hidden = true;
    }
    renderVoz();
  }

  // ================= Palco (salas de tela) =================
  function renderPalco() {
    const c = chan(S.view);
    if (!c || c.type !== 'sala') return;
    const naSala = S.sala === c.id;
    conferirSalaDoDJ();
    const pessoas = S.users.filter((u) => u.sala === c.id);
    $('#stagePeople').innerHTML = pessoas.map((u) => `<div class="person-chip"${u.id !== S.myId ? ` data-pessoa="${esc(u.id)}" title="Volume da voz de ${esc(u.name)}"` : ''}>${avatarVoz(u)}<span>${nomeHtml(u.pid, u.name, u.color, '', { semCor: true })}${u.id === S.myId ? ' (você)' : ''}</span>${coroa(u)}${vozIcones(u)}${u.live ? '<span class="live-badge">ao vivo</span>' : ''}</div>`).join('');

    const vivos = naSala ? pessoas.filter((u) => u.live) : [];
    renderCameras();
    sincronizarTiles(vivos.map((u) => u.id));
    // Com vídeo na tela, os painéis param de desfocar o fundo: a placa de vídeo refazia o
    // desfoque a cada quadro e o vídeo (e a captura de quem transmite) caía pela metade
    document.body.classList.toggle('com-video', S.tiles.size > 0);
    $('#stageGrid').hidden = vivos.length === 0;

    const vazio = $('#stageEmpty');
    vazio.hidden = vivos.length > 0;
    if (!naSala) {
      const n = pessoas.length;
      const transmitindo = pessoas.filter((u) => u.live).length;
      vazio.innerHTML = `<div><div class="big">${icon('screen')}</div><h2>${esc(c.name)}</h2>
        <p>${n ? `${plural(n, 'pessoa', 'pessoas')} aqui${transmitindo ? `, ${transmitindo} transmitindo` : ''}. ` : 'Ninguém aqui ainda. '}Entre na sala para assistir às transmissões ou mostrar a sua tela.</p></div>`;
    } else {
      vazio.innerHTML = `<div><div class="big">${icon('screen')}</div><h2>Ninguém está transmitindo</h2>
        <p>Clique em <b>Compartilhar tela</b> para mostrar uma janela, uma aba ou a tela inteira para quem estiver na sala. Quer que ouçam o som? Na janela de escolha, ligue a opção de áudio do aplicativo ou da guia.</p></div>`;
    }

    $('#joinBtn').hidden = naSala;
    $('#joinBtn').innerHTML = `${icon('screen')}<span class="rot">Entrar na sala</span>`;
    $('#shareBtn').hidden = !naSala;
    $('#leaveBtn').hidden = !naSala;
    $('#leaveBtn').innerHTML = `${icon('logout')}<span class="rot">Sair</span>`;
    $('#ajustesBtn').hidden = !(naSala && S.live);
    $('#sonsBtn').hidden = !naSala;
    $('#vozBtn').hidden = !naSala;
    if (!naSala && !$('#vozPanel').hidden) fecharPainelDeVoz();
    $('#camBtn').hidden = !naSala || S.live || !S.sala;
    if (!naSala) $('#sonsPanel').hidden = true;
    $('#canetaBtn').hidden = !(naSala && S.live);
    if (!S.live) $('#canetaPanel').hidden = true;
    renderCanetaBtn();
    if (!$('#sonsPanel').hidden) avisoSons();
    $('#sendVolWrap').hidden = !(naSala && S.live && S.envio && S.audioCaptado);
    const sw = $('#swapBtn');
    sw.hidden = !(naSala && S.live);
    sw.disabled = !!S.trocando;
    sw.innerHTML = `${icon('swap')}<span class="rot">${S.trocando ? 'Escolhendo…' : 'Trocar tela'}</span>`;
    $('#sendVol').value = String(S.volEnvio);
    $('#sendVolPct').textContent = `${Math.round(S.volEnvio * 100)}%`;
    $('#somSelect').disabled = S.live;
    $('#somSelect').title = S.live ? 'Para mudar o som, pare e comece a transmissão de novo' : '';
    const sb = $('#shareBtn');
    sb.innerHTML = S.live ? `${icon('screenOff')}<span class="rot">Parar</span>` : `${icon('screen')}<span class="rot">Compartilhar tela</span>`;
    sb.title = S.live ? 'Parar transmissão' : 'Mostrar uma janela, uma aba ou a tela inteira para a sala';
    sb.classList.toggle('primary', !S.live);
  }

  // Os controles de baixo (volume, caneta, tela cheia...) e os emotes ficam escondidos e só
  // aparecem quando o cursor chega perto deles; parado, eles se recolhem em uns segundos.
  // No toque, qualquer toque no vídeo mostra.
  function mexeuNoTile(t, e) {
    t.ponteiro = e.pointerType === 'touch' ? null : { x: e.clientX, y: e.clientY };
    const r = t.el.getBoundingClientRect();
    const zona = Math.min(150, r.height * 0.5);
    if (e.pointerType !== 'touch' && e.clientY < r.bottom - zona) return; // longe deles: deixa recolher
    t.el.classList.add('show-ctrl');
    recolherControles(t, e.pointerType === 'touch' ? 4000 : 2500);
  }
  function recolherControles(t, ms) {
    clearTimeout(t.ctrlTimer);
    t.ctrlTimer = setTimeout(() => {
      // com o cursor em cima de um botão ou emote (ou arrastando o volume), espera mais um pouco
      if (t.focoTeclado || cursorEmCimaDeBotao(t) || t.el.querySelector('input[type=range]:active')) return recolherControles(t, 1200);
      t.el.classList.remove('show-ctrl');
    }, ms);
  }
  // pela posição do cursor (o :hover do navegador às vezes não percebe um botão que acabou de aparecer)
  function cursorEmCimaDeBotao(t) {
    const p = t.ponteiro;
    if (!p) return false;
    for (const b of t.el.querySelectorAll('.t-bottom button, .t-bottom input, .t-reacao, .t-ver-emotes')) {
      const r = b.getBoundingClientRect();
      if (r.width && p.x >= r.left - 3 && p.x <= r.right + 3 && p.y >= r.top - 3 && p.y <= r.bottom + 3) return true;
    }
    return false;
  }

  function criarTile(uid) {
    const el = document.createElement('div');
    el.className = 'tile';
    el.dataset.uid = uid;
    el.innerHTML = `<video autoplay playsinline muted></video>
      <canvas class="t-tinta" aria-hidden="true"></canvas>
      <div class="t-emotes" aria-hidden="true"></div>
      <div class="t-cores" hidden></div>
      <div class="t-top"><span class="live-badge">ao vivo</span><span class="t-replay" hidden title="Replay ligado: guardando os últimos 30 s">replay</span><span class="t-state"></span><span class="t-qual" hidden></span></div>
      <button class="unmute-hint" data-act="center" hidden></button>
      ${barraDeReacoes()}
      <div class="t-bottom">
        <span class="t-voz" role="group" aria-label="Sua voz na sala">
          <button class="icon-btn" data-act="voz-mic"></button>
          <button class="icon-btn" data-act="voz-surdo"></button>
        </span>
        <span class="t-name"></span>
        <button class="icon-btn" data-act="mute" title="Ligar/desligar som"></button>
        <input type="range" min="0" max="2" step="0.05" value="1" data-act="vol" title="Volume desta transmissão (até 200%)">
        <span class="vol-pct">100%</span>
        <button class="icon-btn t-caneta" data-act="caneta" title="Caneta: desenhar na tela de quem transmite" hidden>${icon('caneta')}</button>
        <button class="icon-btn t-lance" data-act="lance" hidden></button>
        <button class="icon-btn t-lance-off" data-act="lance-off" title="Desligar o replay desta tela" aria-label="Desligar o replay desta tela" hidden>${icon('close')}</button>
        <button class="icon-btn t-sem-som" data-act="sem-som" title="Avisar quem transmite que está sem som" aria-label="Avisar quem transmite que está sem som" hidden>${icon('avisoSom')}</button>
        <button class="icon-btn t-parar-ver" data-act="parar-ver" title="Parar de assistir esta tela" aria-label="Parar de assistir esta tela" hidden>${icon('olhoOff')}</button>
        <button class="icon-btn" data-act="pip" title="Janela flutuante (picture-in-picture)">${icon('pip')}</button>
        <button class="icon-btn" data-act="focus"></button>
        <button class="icon-btn" data-act="full" title="Tela cheia">${icon('full')}</button>
      </div>`;
    const t = { el, uid, video: el.querySelector('video'), tinta: el.querySelector('.t-tinta'), userMuted: false, autoMuted: false, src: null, gain: null, audioId: null };
    S.tiles.set(uid, t);
    definirSaida(t.video);
    vozNoTile(t);
    // barra de baixo e emotes: aparecem com o cursor perto deles e se recolhem sozinhos
    el.addEventListener('pointermove', (e) => mexeuNoTile(t, e));
    el.addEventListener('pointerdown', (e) => mexeuNoTile(t, e));
    el.addEventListener('pointerleave', () => { t.ponteiro = null; recolherControles(t, 600); });
    // pelo teclado: só quando chegou no botão com Tab (um botão clicado com o mouse continua
    // com foco, e qualquer tecla apertada depois, como a de falar, não pode prender a barra)
    el.addEventListener('focusin', (e) => {
      t.focoTeclado = e.target.matches(':focus-visible');
      if (t.focoTeclado) { t.el.classList.add('show-ctrl'); clearTimeout(t.ctrlTimer); }
    });
    el.addEventListener('focusout', () => {
      if (!t.focoTeclado) return;
      t.focoTeclado = false;
      recolherControles(t, 1500);
    });
    t.tinta.addEventListener('pointerdown', (e) => comecarTraco(t, e));
    t.tinta.addEventListener('pointermove', (e) => continuarTraco(t, e));
    for (const fim of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      t.tinta.addEventListener(fim, (e) => { if (CANETA.traco?.sid === t.uid && e.pointerId === CANETA.traco.ponteiro) terminarTraco(); });
    }
    atualizarBotaoCaneta(t);
    return t;
  }

  // ================= Replay: salvar os últimos 30 s de uma transmissão (um "lance") =================
  // Liga em cada tela. Vários gravadores se revezam (um novo a cada 15 s, só os 3 mais novos ficam),
  // então sempre existe um com 30 a 45 s. Salvar entrega esse: no programa, numa pasta do computador
  // (Vídeos\Caras E Telas); no navegador, como download. Nada vai para o servidor.
  const LANCE = { porUid: new Map(), salvando: false };
  const LANCE_A_CADA = 15e3;
  const LANCE_ALVO = 30e3;
  const ATALHO_LANCE = { code: 'KeyL', alt: true };
  function tipoDoLance(comAudio) {
    if (typeof MediaRecorder === 'undefined') return '';
    const tipos = comAudio
      ? ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4;codecs=avc1,opus', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
      : ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    return tipos.find((x) => { try { return MediaRecorder.isTypeSupported(x); } catch { return false; } }) || '';
  }
  const streamDoTile = (uid) => (uid === S.myId ? S.localStream : S.inc.get(uid)?.stream || null);
  const nomeDoTile = (uid) => (uid === S.myId ? S.myName || 'você' : userById(uid)?.name || 'transmissão');
  function descartarGravador(g) {
    g.partes = [];
    g.rec.ondataavailable = null;
    try { if (g.rec.state !== 'inactive') g.rec.stop(); } catch { /* já parou */ }
  }
  function novoGravadorDoLance(L) {
    while (L.recs.length >= 3) descartarGravador(L.recs.shift());
    let rec;
    try {
      rec = new MediaRecorder(L.stream, { mimeType: L.tipo, videoBitsPerSecond: 5e6, audioBitsPerSecond: 128e3 });
    } catch {
      desligarLance(L.uid, 'Não deu para gravar esta transmissão: o replay desligou.');
      return;
    }
    const g = { rec, inicio: performance.now(), partes: [] };
    rec.ondataavailable = (e) => { if (e.data && e.data.size) g.partes.push(e.data); };
    rec.onerror = () => { if (LANCE.porUid.get(L.uid) === L) desligarLance(L.uid, 'A gravação do replay falhou: ele desligou.'); };
    try { rec.start(1000); } catch { desligarLance(L.uid, 'Não deu para gravar esta transmissão: o replay desligou.'); return; }
    L.recs.push(g);
  }
  function ligarLance(uid, calado = false) {
    if (MODO_LEVE) { toast('O replay fica desligado no modo leve (ele pesa no computador).'); return; }
    const fonte = streamDoTile(uid);
    const video = fonte?.getVideoTracks().find((x) => x.readyState === 'live');
    if (!video) { toast('Espere a transmissão aparecer para ligar o replay.'); return; }
    const audio = fonte.getAudioTracks().filter((x) => x.readyState === 'live');
    const tipo = tipoDoLance(audio.length > 0);
    if (!tipo) { toast('Este navegador não consegue gravar vídeo.'); return; }
    const L = { uid, tipo, fonte, video, stream: new MediaStream([video, ...audio]), recs: [], timer: 0 };
    L.fim = () => { if (LANCE.porUid.get(uid) === L) desligarLance(uid, 'A transmissão acabou: o replay desligou.'); };
    video.addEventListener('ended', L.fim);
    LANCE.porUid.set(uid, L);
    novoGravadorDoLance(L);
    if (LANCE.porUid.get(uid) !== L) return;
    L.timer = setInterval(() => novoGravadorDoLance(L), LANCE_A_CADA);
    atualizarBotaoLance(S.tiles.get(uid));
    sincronizarAtalhos();
    if (!calado) toast(`Replay ligado: guardando os últimos 30 s da tela de ${uid === S.myId ? 'você' : nomeDoTile(uid)}. Para salvar, clique em ${PROGRAMA?.salvarLance ? 'salvar' : 'baixar'} na tela ou aperte Alt+L.`, 6000);
  }
  function desligarLance(uid, aviso = '') {
    const L = LANCE.porUid.get(uid);
    if (!L) return;
    LANCE.porUid.delete(uid);
    clearInterval(L.timer);
    L.video.removeEventListener('ended', L.fim);
    for (const g of L.recs) descartarGravador(g);
    L.recs = [];
    atualizarBotaoLance(S.tiles.get(uid));
    sincronizarAtalhos();
    if (aviso) toast(aviso);
  }
  function desligarTodosOsLances() {
    for (const uid of [...LANCE.porUid.keys()]) desligarLance(uid);
  }
  // A transmissão reconectou (o vídeo é outro): recomeça o replay com o vídeo novo
  function conferirLance(t, stream) {
    const L = LANCE.porUid.get(t.uid);
    if (!L || L.fonte === stream) return;
    desligarLance(t.uid);
    if (stream?.getVideoTracks().some((x) => x.readyState === 'live')) ligarLance(t.uid, true);
  }
  function atualizarBotaoLance(t) {
    if (!t) return;
    const pode = typeof MediaRecorder !== 'undefined' && !MODO_LEVE;
    const ligado = LANCE.porUid.has(t.uid);
    const b = t.el.querySelector('[data-act=lance]');
    const prog = !!PROGRAMA?.salvarLance;
    b.hidden = !pode;
    b.classList.toggle('ligado', ligado);
    b.innerHTML = icon(ligado ? 'baixar' : 'replay');
    const titulo = ligado ? `${prog ? 'Salvar' : 'Baixar'} os últimos 30 s (Alt+L)` : 'Replay: guardar os últimos 30 s desta tela';
    b.title = titulo;
    b.setAttribute('aria-label', titulo);
    t.el.querySelector('[data-act=lance-off]').hidden = !ligado;
    t.el.querySelector('.t-replay').hidden = !ligado;
  }
  async function salvarLance(uid) {
    const L = LANCE.porUid.get(uid);
    if (!L) return;
    const agora = performance.now();
    const vivos = L.recs.filter((x) => x.rec.state === 'recording');
    // o mais novo que já tem 30 s; se o replay acabou de ligar, o mais velho (com o que tiver)
    const g = vivos.filter((x) => agora - x.inicio >= LANCE_ALVO).pop() || vivos[0];
    if (!g) { toast('O replay ainda não gravou nada.'); return; }
    // o MP4 só fica completo (e com a duração certa) quando a gravação termina: esse gravador
    // sai do revezamento e os outros continuam guardando
    L.recs = L.recs.filter((x) => x !== g);
    if (!L.recs.length) novoGravadorDoLance(L);
    const segundos = Math.max(1, Math.round((performance.now() - g.inicio) / 1000));
    const partes = await new Promise((ok) => {
      g.rec.onstop = () => ok(g.partes);
      try { g.rec.stop(); } catch { ok(g.partes); }
      setTimeout(() => ok(g.partes), 5000);
    });
    g.rec.ondataavailable = null;
    if (!partes.length) { toast('O replay ainda não gravou nada.'); return; }
    const base = L.tipo.split(';')[0];
    const blob = new Blob(partes, { type: base });
    const quem = nomeDoTile(uid);
    const curto = segundos < 25 ? ` Só deu ${segundos} s: o replay tinha acabado de ligar.` : '';
    if (PROGRAMA?.salvarLance) {
      let r = null;
      try { r = await PROGRAMA.salvarLance({ dados: new Uint8Array(await blob.arrayBuffer()), quem, tipo: L.tipo }); } catch { r = null; }
      if (!r?.ok) { toast(r?.motivo || 'Não consegui salvar o lance.', 6000); return; }
      toast(`Lance salvo em ${r.pasta} (${segundos} s).${curto}`, 6000, { texto: 'Abrir pasta', fazer: () => PROGRAMA.abrirPastaDosLances().catch(() => {}) });
    } else {
      const d = new Date();
      const z = (n) => String(n).padStart(2, '0');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `Lance de ${quem.replace(/[<>:"/\\|?*\u0000-\u001f]/g, ' ').trim()} ${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}-${z(d.getMinutes())}-${z(d.getSeconds())}.${base === 'video/mp4' ? 'mp4' : 'webm'}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 60e3);
      toast(PROGRAMA ? `Lance pronto (${segundos} s): escolha onde salvar. Atualize o programa para ele ir direto para Vídeos\\Caras E Telas.${curto}`
        : `Lance baixado (${segundos} s): ele está na pasta de downloads.${curto}`, 7000);
    }
    if (uid !== S.myId) api('lance', { alvo: uid }).catch(() => {}); // quem transmite fica sabendo
  }
  async function salvarTodosOsLances() {
    if (LANCE.salvando) return;
    if (!LANCE.porUid.size) { toast('Ligue o replay numa transmissão primeiro (o botão de replay na barra da tela).'); return; }
    LANCE.salvando = true;
    try { for (const uid of [...LANCE.porUid.keys()]) await salvarLance(uid); } finally { LANCE.salvando = false; }
  }
  function secaoLances() {
    const prog = !!PROGRAMA?.salvarLance;
    const onde = prog
      ? '<p class="small">Os lances ficam em <b id="lcPasta">…</b></p><div class="se-botoes"><button type="button" class="btn sm" id="lcAbrir">Abrir pasta</button><button type="button" class="btn sm ghost" id="lcTrocar">Trocar pasta</button></div>'
      : PROGRAMA ? '<p class="muted small">Feche e abra o programa para atualizar: a versão nova salva os lances numa pasta do computador.</p>'
        : '<p class="muted small">No navegador, o lance vai para a pasta de downloads.</p>';
    return `<div class="pf-secao" id="pfLances"><b>Replay (lances)</b>
      <p class="muted small">Ligue o replay no botão dele, na barra de baixo de uma transmissão: ele passa a guardar os últimos 30 s. Para salvar, clique no mesmo botão ou aperte Alt+L${prog ? ' (funciona com o jogo na frente)' : ''}. O vídeo fica só no seu computador. Pesa um pouco no computador enquanto está ligado; no modo leve, fica desligado.</p>
      ${onde}</div>`;
  }
  function ligarLances() {
    if (!PROGRAMA?.salvarLance) return;
    PROGRAMA.pastaDosLances().then((r) => { if ($('#lcPasta')) $('#lcPasta').textContent = r?.pasta || ''; }).catch(() => {});
    $('#lcAbrir').addEventListener('click', () => PROGRAMA.abrirPastaDosLances().catch(() => {}));
    $('#lcTrocar').addEventListener('click', async () => {
      let r = null;
      try { r = await PROGRAMA.escolherPastaDosLances(); } catch { r = null; }
      if (!r?.ok) return;
      if ($('#lcPasta')) $('#lcPasta').textContent = r.pasta;
      toast(`Os próximos lances vão para ${r.pasta}.`);
    });
  }

  // ================= DJ: bot de música e notícias da sala =================
  // O servidor só guarda a fila e diz o que tocar e desde quando; cada pessoa toca direto do
  // YouTube (o player oficial, que fica à vista no cartão do DJ), todos no mesmo ponto da música.
  const DJ = {
    est: null, desvio: 0, player: null, pronto: false, apiP: null, prontoP: null, item: null,
    tPlay: 0, tSync: 0, bloqueado: false, erro: '', duracaoContada: false, newsId: null, falando: false,
    frase: '', jingle: null, filaAberta: false, mini: salvo.djMini === true, semVideo: salvo.djSemVideo === true, mudo: salvo.djMudo === true, vol: Number.isFinite(salvo.djVol) ? salvo.djVol : 0.6,
  };
  const djAtivo = () => !!(DJ.est && (DJ.est.atual || DJ.est.news)) || !!DJ.radio; // a rádio daqui ainda tocando também conta
  function carregarApiDoYoutube() {
    if (window.YT?.Player) return Promise.resolve();
    if (DJ.apiP) return DJ.apiP;
    DJ.apiP = new Promise((ok, falha) => {
      const antes = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { try { antes?.(); } catch { /* segue */ } ok(); };
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.onerror = () => { DJ.apiP = null; falha(new Error('Não consegui carregar o player do YouTube.')); };
      document.head.appendChild(s);
    });
    return DJ.apiP;
  }
  function cartaoDoDJ() {
    let c = $('#djCard');
    if (c) return c;
    document.body.insertAdjacentHTML('beforeend', `<section class="dj-card" id="djCard" aria-label="DJ da sala" hidden>
      <div class="dj-topo" title="Arraste para mudar o DJ de lugar"><span class="dj-av">${icon('musica')}</span><b>DJ Caras</b><span class="dj-estado" id="djEstado"></span>
        <button type="button" class="icon-btn" data-dj="fila" title="Ver a fila">${icon('fila')}<span id="djN"></span></button>
        <button type="button" class="icon-btn dj-video-btn" data-dj="video" id="djVideoBtn"></button>
        <button type="button" class="icon-btn dj-mini-btn" data-dj="mini" id="djMiniBtn"></button></div>
      <div class="dj-player" id="djPlayer"><div class="dj-capa" id="djCapa" hidden></div><button type="button" class="dj-ouvir" data-dj="ouvir" hidden>${icon('tocar')} Clique para ouvir</button></div>
      <div class="dj-info"><div class="dj-titulo" id="djTitulo"></div><div class="dj-sub" id="djSub"></div>
        <div class="dj-tempo"><span id="djPos">0:00</span><i><b id="djBarra"></b></i><span id="djDur"></span></div>
        <div class="dj-ctrl">
          <button type="button" class="icon-btn" data-dj="pausar" id="djPausar"></button>
          <button type="button" class="icon-btn" data-dj="pular" title="Pular (.skip)">${icon('pular')}</button>
          <button type="button" class="icon-btn" data-dj="desligar" title="Desligar o DJ e limpar a fila (.stop)">${icon('close')}</button>
          <span class="dj-vol"><button type="button" class="icon-btn dj-mudo" data-dj="mudo" id="djMudo"></button><input type="range" id="djVol" min="0" max="1" step="0.02" title="Volume do DJ só para você" aria-label="Volume do DJ só para você"></span>
        </div></div>
      <div class="dj-fila" id="djFila" hidden></div>
    </section>`);
    c = $('#djCard');
    $('#djVol').value = String(DJ.vol);
    $('#djVol').addEventListener('input', (e) => {
      DJ.vol = Number(e.target.value);
      if (DJ.vol > 0 && DJ.mudo) DJ.mudo = false; // mexeu no volume: sai do mudo
      salvar({ djVol: DJ.vol, djMudo: DJ.mudo });
      aplicarVolumeDJ();
      desenharDJ();
    });
    c.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-dj]');
      if (!b) return;
      const a = b.dataset.dj;
      try {
        if (a === 'fila') { DJ.filaAberta = !DJ.filaAberta; desenharDJ(); return caberNaTela(); }
        if (a === 'mudo') {
          // só para você: música, vinheta e voz das notícias
          if (DJ.mudo || DJ.vol === 0) { DJ.mudo = false; if (DJ.vol === 0) { DJ.vol = 0.4; $('#djVol').value = '0.4'; } } else DJ.mudo = true;
          salvar({ djVol: DJ.vol, djMudo: DJ.mudo });
          aplicarVolumeDJ();
          return desenharDJ();
        }
        if (a === 'mini') {
          // minimizado: o vídeo fica no tamanho mínimo que o YouTube permite (200 x 200) e o resto some
          const r = c.getBoundingClientRect();
          DJ.mini = !DJ.mini;
          salvar({ djMini: DJ.mini });
          desenharDJ();
          posicionarDJ(r.right - c.offsetWidth, r.top); // encolhe para o lado direito, onde estava
          salvar({ djPos: { x: Math.round(c.getBoundingClientRect().left), y: Math.round(c.getBoundingClientRect().top) } });
          return caberNaTela();
        }
        if (a === 'video') {
          // vídeo oculto: o player continua tocando escondido (a música sai normal), só some da vista
          DJ.semVideo = !DJ.semVideo;
          salvar({ djSemVideo: DJ.semVideo });
          desenharDJ();
          return caberNaTela();
        }
        if (a === 'ouvir') { DJ.bloqueado = false; DJ.player?.playVideo?.(); sincronizarDJ(); return desenharDJ(); }
        if (a === 'pausar') return await api('bot', { acao: DJ.est?.pausado != null ? 'continuar' : 'pausar' });
        // a rádio só daqui (o servidor já acabou as notícias): para aqui mesmo
        if ((a === 'pular' || a === 'desligar') && DJ.radio && !DJ.est?.news && !DJ.est?.atual) { pararNoticiasLocais(); return aplicarDJ(); }
        if (a === 'pular') return await api('bot', { acao: 'pular' });
        if (a === 'desligar') return await api('bot', { acao: 'parar' });
        if (a === 'remover') return await api('bot', { acao: 'remover', n: Number(b.dataset.n) });
      } catch (err) { toast(err.message, 5000); }
    });
    // arrastar pelo topo (a posição fica guardada)
    const topo = c.querySelector('.dj-topo');
    topo.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('button')) return;
      const r = c.getBoundingClientRect();
      const dx = e.clientX - r.left;
      const dy = e.clientY - r.top;
      topo.setPointerCapture(e.pointerId);
      const mover = (ev) => posicionarDJ(ev.clientX - dx, ev.clientY - dy);
      const soltar = () => {
        topo.removeEventListener('pointermove', mover);
        const q = c.getBoundingClientRect();
        salvar({ djPos: { x: Math.round(q.left), y: Math.round(q.top) } });
      };
      topo.addEventListener('pointermove', mover);
      topo.addEventListener('pointerup', soltar, { once: true });
      topo.addEventListener('pointercancel', soltar, { once: true });
    });
    window.addEventListener('resize', () => { if (salvo.djPos) posicionarDJ(salvo.djPos.x, salvo.djPos.y); });
    if (salvo.djPos) requestAnimationFrame(() => posicionarDJ(salvo.djPos.x, salvo.djPos.y));
    return c;
  }
  // a fila abriu (o cartão cresceu): sobe o que passar da tela
  function caberNaTela() {
    const c = $('#djCard');
    const r = c.getBoundingClientRect();
    if (r.bottom > innerHeight - 4) posicionarDJ(r.left, innerHeight - r.height - 4);
  }
  function posicionarDJ(x, y) {
    const c = $('#djCard');
    const w = c.offsetWidth || 360;
    const h = c.offsetHeight || 300;
    c.style.left = `${Math.max(4, Math.min(innerWidth - w - 4, x))}px`;
    c.style.top = `${Math.max(4, Math.min(innerHeight - h - 4, y))}px`;
    c.style.right = 'auto';
    c.style.bottom = 'auto';
  }
  function garantirPlayerDJ(videoId) {
    if (DJ.prontoP) return DJ.prontoP;
    DJ.prontoP = carregarApiDoYoutube().then(() => new Promise((ok) => {
      const f = document.createElement('iframe');
      f.id = 'djFrame';
      f.title = 'Player do DJ (YouTube)';
      f.allow = 'autoplay; encrypted-media; picture-in-picture';
      f.referrerPolicy = 'strict-origin-when-cross-origin'; // o YouTube exige saber de que site o player está tocando
      f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?enablejsapi=1&playsinline=1&rel=0&iv_load_policy=3&origin=${encodeURIComponent(location.origin)}`;
      $('#djPlayer').prepend(f);
      DJ.player = new YT.Player(f, {
        events: {
          onReady: () => { DJ.pronto = true; aplicarVolumeDJ(); ok(); },
          onStateChange: (e) => aoMudarPlayerDJ(e.data),
          onError: (e) => aoErroDoPlayerDJ(e.data),
        },
      });
    })).catch((e) => { DJ.prontoP = null; DJ.erro = e.message; desenharDJ(); throw e; });
    return DJ.prontoP;
  }
  const posicaoDJ = () => {
    const e = DJ.est;
    if (!e?.atual) return 0;
    return (e.pausado != null ? e.pausado : Date.now() + DJ.desvio - e.inicio) / 1000;
  };
  function sincronizarDJ() {
    const e = DJ.est;
    const p = DJ.player;
    if (!e?.atual || !DJ.pronto || !p) return;
    clearTimeout(DJ.tPlay);
    const pos = posicaoDJ();
    const parado = e.pausado != null || !!e.news;
    if (DJ.item !== e.atual.id) {
      DJ.item = e.atual.id;
      DJ.duracaoContada = false;
      DJ.erro = '';
      if (pos < 0 || parado) p.cueVideoById({ videoId: e.atual.v, startSeconds: Math.max(0, pos) });
      else p.loadVideoById({ videoId: e.atual.v, startSeconds: pos });
    }
    if (parado) {
      if (p.getPlayerState?.() === 1) p.pauseVideo();
      if (Math.abs((p.getCurrentTime?.() || 0) - pos) > 1.5) p.seekTo(Math.max(0, pos), true);
      return;
    }
    if (pos < 0) { DJ.tPlay = setTimeout(sincronizarDJ, -pos * 1000); return; }
    const st = p.getPlayerState?.();
    if (st !== 1 && st !== 3) {
      p.playVideo();
      // o navegador pode não deixar tocar sozinho: aí aparece o "Clique para ouvir"
      setTimeout(() => {
        const agora = DJ.player?.getPlayerState?.();
        if (DJ.est?.atual?.id === e.atual.id && DJ.est.pausado == null && !DJ.est.news && agora !== 1 && agora !== 3) { DJ.bloqueado = true; desenharDJ(); }
      }, 3000);
    } else if (st === 1 && Math.abs(p.getCurrentTime() - pos) > 1.2) p.seekTo(pos, true);
  }
  function aoMudarPlayerDJ(st) {
    const e = DJ.est;
    if (st === 1) {
      DJ.bloqueado = false;
      if (e?.atual && !e.atual.d && !DJ.duracaoContada) {
        const d = DJ.player.getDuration?.();
        if (d > 0) { DJ.duracaoContada = true; api('bot', { acao: 'duracao', id: e.atual.id, d }).catch(() => {}); }
      }
    } else if (st === 0 && e?.atual && DJ.item === e.atual.id) {
      api('bot', { acao: 'fim', id: e.atual.id }).catch(() => {});
    }
    desenharDJ();
  }
  function aoErroDoPlayerDJ(cod) {
    const e = DJ.est;
    DJ.erro = cod === 153 ? 'O YouTube recusou o player neste aparelho.' : cod === 101 || cod === 150 ? 'O dono do vídeo não deixa tocar fora do YouTube.' : 'O YouTube deu erro neste vídeo.';
    if (e?.atual) api('bot', { acao: 'erro-player', id: e.atual.id, codigo: cod }).catch(() => {});
    desenharDJ();
  }
  // mudo: o do DJ, o volume no zero ou o "som da sala" desligado
  const djCalado = () => VOZ.surdo || DJ.mudo || DJ.vol <= 0;
  function aplicarVolumeDJ() {
    const R = DJ.radio;
    if (R?.master) R.master.gain.value = djCalado() ? 0 : Math.min(1, DJ.vol);
    for (const a of R?.vozes || []) a.volume = djCalado() ? 0 : Math.min(1, DJ.vol * 1.3);
    const p = DJ.player;
    if (!DJ.pronto || !p?.setVolume) return;
    // com as notícias sendo lidas por cima, a música fica baixinha
    p.setVolume(Math.round(DJ.vol * 100 * (DJ.falando ? 0.2 : 1)));
    if (djCalado()) p.mute(); else p.unMute();
  }
  function aoEstadoDoBot(m) {
    if (m.sala !== S.sala) return;
    DJ.desvio = m.agora - Date.now();
    DJ.est = m;
    if (m.cortou && DJ.radio?.id === m.cortou) pararNoticiasLocais(); // alguém parou ou pulou as notícias
    if (m.news && m.news.id !== DJ.newsId) { DJ.newsId = m.news.id; noticiasNaSala(m.news); }
    aplicarDJ();
  }
  function aplicarDJ() {
    const e = DJ.est;
    const c = cartaoDoDJ();
    const antes = c.hidden;
    c.hidden = !djAtivo();
    // primeira vez: no canto de baixo do palco, sem cobrir o chat (depois fica onde a pessoa arrastar)
    if (antes && !c.hidden && !salvo.djPos) {
      const st = $('#stage');
      const r = st && !st.hidden ? st.getBoundingClientRect() : null;
      const barra = $('#stageControls')?.getBoundingClientRect();
      if (r && r.width > 420) requestAnimationFrame(() => posicionarDJ(r.right - c.offsetWidth - 16, (barra?.top || r.bottom - 84) - c.offsetHeight - 12));
    }
    if (e?.atual) {
      garantirPlayerDJ(e.atual.v).then(sincronizarDJ).catch(() => {});
      if (!DJ.tSync) DJ.tSync = setInterval(() => { sincronizarDJ(); aplicarVolumeDJ(); desenharDJ(); }, 4000);
    } else {
      DJ.item = null;
      clearTimeout(DJ.tPlay);
      try { DJ.player?.stopVideo?.(); } catch { /* sem player */ }
      if (!djAtivo()) { clearInterval(DJ.tSync); DJ.tSync = 0; }
    }
    desenharDJ();
  }
  // saiu da sala (ou foi para outra): o DJ para aqui
  function conferirSalaDoDJ() {
    if (!DJ.est || DJ.est.sala === S.sala) return;
    DJ.est = null;
    pararNoticiasLocais();
    aplicarDJ();
  }
  const minSeg = (s) => { s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  function desenharDJ() {
    const c = $('#djCard');
    const e = DJ.est;
    if (!c || c.hidden || !e) return;
    const it = e.atual;
    const nw = e.news || DJ.radio; // notícias passando (no servidor ou ainda aqui)
    const pos = posicaoDJ();
    const dur = it?.d || DJ.player?.getDuration?.() || 0;
    $('#djEstado').textContent = nw ? 'notícias' : e.pausado != null ? 'pausado' : it ? 'tocando' : '';
    $('#djN').textContent = e.total ? ` ${e.total}` : '';
    $('#djTitulo').textContent = nw && DJ.frase ? DJ.frase : nw ? 'Notícias do dia' : it ? it.t : '';
    $('#djSub').textContent = nw ? (e.news?.plano ? 'O DJ está lendo as notícias (voz do ElevenLabs)' : 'O DJ está lendo as notícias') : it ? `${it.a ? `${it.a} · ` : ''}pedida por ${it.por}` : '';
    if (DJ.erro) $('#djSub').textContent = DJ.erro;
    $('#djPos').textContent = minSeg(Math.min(pos, dur || pos));
    $('#djDur').textContent = dur ? minSeg(dur) : '';
    $('#djBarra').style.width = dur ? `${Math.min(100, Math.max(0, (pos / dur) * 100))}%` : '0%';
    const mu = $('#djMudo');
    mu.innerHTML = icon(djCalado() ? 'mute' : 'vol');
    mu.title = VOZ.surdo ? 'O som da sala está desligado (botão do fone, embaixo)' : djCalado() ? 'Ligar o som do DJ' : 'Mutar o DJ (só para você)';
    mu.setAttribute('aria-label', mu.title);
    mu.classList.toggle('ligado', djCalado());
    const pb = $('#djPausar');
    pb.innerHTML = icon(e.pausado != null ? 'tocar' : 'pausar');
    pb.title = e.pausado != null ? 'Continuar (.resume)' : 'Pausar (.pause)';
    pb.disabled = !it || !!e.news;
    c.querySelector('[data-dj="pular"]').title = e.news || DJ.radio ? 'Pular as notícias (.skip)' : 'Pular (.skip)';
    c.querySelector('[data-dj="ouvir"]').hidden = !DJ.bloqueado || !!e.news;
    const capa = $('#djCapa');
    capa.hidden = !nw;
    if (nw) capa.innerHTML = `${icon('jornal')}<span>Notícias do dia</span>`;
    c.classList.toggle('mini', DJ.mini);
    // com o som travado pelo navegador, o vídeo aparece de novo para dar o "Clique para ouvir"
    c.classList.toggle('sem-video', DJ.semVideo && !(DJ.bloqueado && !e.news));
    const vb = $('#djVideoBtn');
    vb.innerHTML = icon(DJ.semVideo ? 'olho' : 'olhoOff');
    vb.title = DJ.semVideo ? 'Mostrar o vídeo' : 'Ocultar o vídeo (a música continua)';
    vb.setAttribute('aria-label', vb.title);
    vb.classList.toggle('ligado', DJ.semVideo);
    const mb = $('#djMiniBtn');
    mb.innerHTML = icon(DJ.mini ? 'full' : 'unfocus');
    mb.title = DJ.mini ? 'Mostrar o DJ inteiro' : 'Minimizar o DJ';
    mb.setAttribute('aria-label', mb.title);
    const fila = $('#djFila');
    fila.hidden = !DJ.filaAberta || DJ.mini;
    if (DJ.filaAberta) {
      fila.innerHTML = e.fila.length
        ? `<ol>${e.fila.map((x, i) => `<li><span><b>${esc(x.t)}</b><small>${x.a ? `${esc(x.a)} · ` : ''}${esc(x.por)}${x.d ? ` · ${minSeg(x.d)}` : ''}</small></span><button type="button" class="icon-btn" data-dj="remover" data-n="${i + 1}" title="Tirar da fila">${icon('close')}</button></li>`).join('')}</ol>${e.total > e.fila.length ? `<p class="muted small">e mais ${e.total - e.fila.length}…</p>` : ''}`
        : '<p class="muted small">A fila está vazia. Use .play para pôr mais músicas.</p>';
    }
  }

  // ----- notícias: "rádio" com vinheta, música de fundo em loop e a voz -----
  // A música (public/sons/dj-noticias.mp3) toca a introdução e depois fica num loop de 12 compassos
  // que emenda sem corte (a emenda já vem pronta no arquivo), então ela nunca "acaba" no meio.
  // Com a voz gravada (ElevenLabs), o servidor manda os horários de cada notícia e todo mundo
  // ouve junto; com a voz do computador, cada um segue no seu ritmo.
  const RADIO = { src: '/sons/dj-noticias.mp3', loopIni: 5.6402, loopFim: 29.646, vozComeca: 5800, pausa: 3500, final: 6500, fundo: 0.16, entre: 0.42 };
  let fundoP = null;
  function carregarFundo() {
    const ctx = audioCtx();
    if (!ctx) return Promise.reject(new Error('sem áudio'));
    fundoP ||= fetch(RADIO.src).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); })
      .then((b) => new Promise((ok, falha) => ctx.decodeAudioData(b, ok, falha)))
      .catch((e) => { fundoP = null; throw e; });
    return fundoP;
  }
  function vozEmPortugues() {
    const vozes = window.speechSynthesis?.getVoices?.() || [];
    const pt = vozes.filter((v) => /^pt[-_]BR/i.test(v.lang));
    const pref = [/natural|online|neural/i, /google/i, /francisca|antonio|thalita|maria|daniel|luciana|felipe/i];
    for (const re of pref) { const v = pt.find((x) => re.test(x.name)); if (v) return v; }
    return pt[0] || vozes.find((v) => /^pt/i.test(v.lang)) || null;
  }
  function pararNoticiasLocais() {
    const R = DJ.radio;
    DJ.radio = null;
    try { window.speechSynthesis?.cancel(); } catch { /* sem voz */ }
    if (R) {
      for (const t of R.timers) clearTimeout(t);
      for (const a of R.vozes) a.pause();
      try { R.src?.stop(); } catch { /* já parou */ }
      try { R.master?.disconnect(); } catch { /* segue */ }
    }
    DJ.falando = false;
    DJ.frase = '';
    if (R) setTimeout(() => { if (!DJ.radio) aplicarDJ(); }, 0); // some o cartão se não sobrou nada tocando
  }
  const volumeDaFalaDJ = () => (djCalado() ? 0 : Math.min(1, DJ.vol * 1.3));
  const volumeDoFundo = () => (djCalado() ? 0 : Math.min(1, DJ.vol));
  // pontos do volume da música [ms desde o começo, nível]: cheia na vinheta, baixinha nas falas,
  // um pouco mais alta nas pausas, sobe no fim e some
  function pontosDoFundo(falas, fim) {
    const p = [[0, 1], [RADIO.vozComeca - 700, 1]];
    falas.forEach(([ini, ate], i) => {
      if (i > 0) p.push([ini - 600, RADIO.entre]);
      p.push([ini, RADIO.fundo], [ate, RADIO.fundo]);
      if (i < falas.length - 1) p.push([ate + 600, RADIO.entre]);
    });
    const ultimo = falas.length ? falas.at(-1)[1] : RADIO.vozComeca;
    p.push([ultimo + 900, 1], [fim - 3000, 1], [fim, 0]);
    return p;
  }
  function nivelEm(p, t) {
    if (t <= p[0][0]) return p[0][1];
    for (let i = 1; i < p.length; i++) {
      if (t <= p[i][0]) { const [t0, v0] = p[i - 1]; const [t1, v1] = p[i]; return t1 === t0 ? v1 : v0 + ((v1 - v0) * (t - t0)) / (t1 - t0); }
    }
    return p.at(-1)[1];
  }
  // aplica os pontos no relógio do áudio (desde = ms desde o começo das notícias, agora)
  function programarFundo(R, pontos, desde) {
    if (!R.g) return;
    const ctx = audioCtx();
    const g = R.g.gain;
    const agora = ctx.currentTime;
    g.cancelScheduledValues(agora);
    g.setValueAtTime(nivelEm(pontos, desde), agora);
    for (const [t, v] of pontos) if (t > desde) g.linearRampToValueAtTime(v, agora + (t - desde) / 1000);
  }
  async function noticiasNaSala(n) {
    pararNoticiasLocais();
    const desde0 = Date.now() + DJ.desvio - n.inicio;
    if (!n.plano && desde0 > 15000) return; // voz do computador e chegou no meio: só o texto no chat
    if (n.plano && desde0 > n.fim - 2000) return;
    const R = { id: n.id, timers: [], vozes: [] };
    DJ.radio = R;
    DJ.falando = true;
    aplicarVolumeDJ();
    const ctx = audioCtx();
    let buf = null;
    try { ctx?.resume?.(); buf = await carregarFundo(); } catch { buf = null; } // sem a música, só a voz
    if (DJ.radio !== R) return;
    const desde = () => Date.now() + DJ.desvio - n.inicio;
    const fimTotal = n.plano ? n.fim : null;
    if (buf) {
      R.master = ctx.createGain();
      R.master.gain.value = volumeDoFundo();
      R.master.connect(ctx.destination);
      R.g = ctx.createGain();
      R.g.connect(R.master);
      R.src = ctx.createBufferSource();
      R.src.buffer = buf;
      R.src.loop = true;
      R.src.loopStart = RADIO.loopIni;
      R.src.loopEnd = RADIO.loopFim;
      R.src.connect(R.g);
      const d = desde();
      let off = Math.max(0, d / 1000);
      if (off >= RADIO.loopFim) off = RADIO.loopIni + ((off - RADIO.loopIni) % (RADIO.loopFim - RADIO.loopIni)); // no mesmo ponto da sala
      R.src.start(ctx.currentTime + Math.max(0, -d / 1000), off);
    }
    const terminar = (avisar) => {
      if (DJ.radio !== R) return;
      pararNoticiasLocais();
      aplicarVolumeDJ();
      aplicarDJ();
      if (avisar) api('bot', { acao: 'news-fim', id: n.id }).catch(() => {});
    };
    if (n.plano) {
      // voz gravada: cada notícia no horário da sala
      const falas = n.plano.map((p) => [p.ini, p.ini + p.dur * 1000]);
      programarFundo(R, pontosDoFundo(falas, fimTotal), desde());
      n.plano.forEach((p, i) => {
        const ate = p.ini + p.dur * 1000;
        if (desde() > ate - 400) return;
        const a = new Audio(p.audio);
        a.preload = 'auto';
        a.volume = volumeDaFalaDJ();
        definirSaida(a);
        R.vozes.push(a);
        const tocar = () => {
          if (DJ.radio !== R) return;
          const atraso = (desde() - p.ini) / 1000;
          if (atraso > 0.3) { try { a.currentTime = atraso; } catch { /* do começo */ } }
          a.play().catch(() => {});
          DJ.frase = n.roteiro[i] || '';
          desenharDJ();
        };
        a.addEventListener('ended', () => { if (DJ.radio === R && DJ.frase === (n.roteiro[i] || '')) { DJ.frase = ''; desenharDJ(); } });
        R.timers.push(setTimeout(tocar, Math.max(0, p.ini - desde())));
      });
      R.timers.push(setTimeout(() => terminar(false), Math.max(0, fimTotal - desde())));
      return;
    }
    // voz do computador: uma notícia, pausa com a música, a próxima...
    const ss = window.speechSynthesis;
    const temVoz = !!ss && typeof SpeechSynthesisUtterance === 'function';
    if (!temVoz) toast('Este navegador não tem voz para ler as notícias: elas estão escritas no chat.', 7000);
    const espera = (ms) => new Promise((ok) => R.timers.push(setTimeout(ok, Math.max(0, ms))));
    const rampa = (v, ms) => {
      if (!R.g) return;
      const t = audioCtx().currentTime;
      R.g.gain.cancelScheduledValues(t);
      R.g.gain.setValueAtTime(R.g.gain.value, t);
      R.g.gain.linearRampToValueAtTime(v, t + ms / 1000);
    };
    if (R.g) R.g.gain.value = 1;
    await espera(RADIO.vozComeca - 700 - desde());
    for (let i = 0; i < n.roteiro.length && DJ.radio === R; i++) {
      rampa(RADIO.fundo, 600);
      await espera(600);
      DJ.frase = n.roteiro[i];
      desenharDJ();
      if (temVoz) await falarBloco(n.roteiro[i], R); else await espera(4000);
      if (DJ.radio !== R) return;
      DJ.frase = '';
      desenharDJ();
      if (i < n.roteiro.length - 1) { rampa(RADIO.entre, 600); await espera(RADIO.pausa - 600); }
    }
    if (DJ.radio !== R) return;
    rampa(1, 900);
    await espera(RADIO.final - 3000);
    rampa(0, 3000);
    await espera(3000);
    terminar(true);
  }
  // um bloco (uma notícia) frase por frase; termina quando a última acaba
  function falarBloco(texto, R) {
    return new Promise((ok) => {
      const ss = window.speechSynthesis;
      const voz = vozEmPortugues();
      const frases = String(texto).match(/[^.!?]+[.!?]*\s*/g) || [texto];
      let feito = false;
      const pronto = () => { if (!feito) { feito = true; ok(); } };
      R.timers.push(setTimeout(pronto, 4000 + texto.length * 160)); // nunca fica preso
      frases.forEach((f, i) => {
        const ut = new SpeechSynthesisUtterance(f.trim());
        ut.lang = 'pt-BR';
        try { if (voz) ut.voice = voz; } catch { /* voz que o navegador não aceita: fica a padrão em português */ }
        ut.rate = 1.03;
        ut.volume = volumeDaFalaDJ();
        if (i === frases.length - 1) { ut.onend = pronto; ut.onerror = pronto; }
        ss.speak(ut);
      });
    });
  }
  window.speechSynthesis?.addEventListener?.('voiceschanged', () => {}); // faz o Chrome carregar as vozes cedo

  // ================= Volume =================
  // O som de cada transmissão passa por um "ganho" do Web Audio: dá para ir de 0% a 200%.
  const volumes = salvo.volumes && typeof salvo.volumes === 'object' ? salvo.volumes : {};
  function volumeDe(uid) {
    const u = userById(uid);
    const v = u ? volumes[u.name] : undefined;
    return typeof v === 'number' ? Math.min(2, Math.max(0, v)) : 1;
  }
  function guardarVolume(uid, v) {
    const u = userById(uid);
    if (!u) return;
    volumes[u.name] = v;
    salvar({ volumes });
  }
  function audioCtx() {
    if (!actx) {
      try {
        actx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        return null;
      }
      try { definirSaidaDoAudio(actx); } catch { /* ainda carregando */ }
    }
    return actx;
  }
  // Os navegadores só liberam o áudio depois de um clique ou tecla na página
  function destravarAudio() {
    const c = audioCtx();
    if (c && c.state === 'suspended') {
      c.resume().then(() => { for (const t of S.tiles.values()) atualizarTile(t.uid); }).catch(() => {});
    }
  }
  document.addEventListener('pointerdown', destravarAudio, true);
  document.addEventListener('keydown', destravarAudio, true);

  function ligarAudio(t, stream) {
    const at = stream ? stream.getAudioTracks()[0] : null;
    const id = at ? at.id : null;
    if (t.audioId === id) return;
    desligarAudio(t);
    t.audioId = id;
    if (!at) return;
    const c = audioCtx();
    if (!c || !c.createMediaStreamSource) return;
    try {
      t.src = c.createMediaStreamSource(new MediaStream([at]));
      t.gain = c.createGain();
      t.src.connect(t.gain).connect(c.destination);
    } catch {
      desligarAudio(t);
      t.audioId = id;
    }
  }
  function desligarAudio(t) {
    try { t.src?.disconnect(); } catch { /* ok */ }
    try { t.gain?.disconnect(); } catch { /* ok */ }
    t.src = null;
    t.gain = null;
    t.audioId = null;
  }
  function aplicarVolume(t) {
    if (t.uid === S.myId) {
      t.video.muted = true;
      return;
    }
    const v = volumeDe(t.uid);
    const mudo = t.userMuted || S.evitarEco || VOZ.surdo;
    if (t.gain) {
      t.video.muted = true; // o som sai pelo Web Audio, não pelo vídeo
      t.gain.gain.setTargetAtTime(mudo ? 0 : v, t.gain.context.currentTime, 0.02);
    } else {
      t.video.volume = Math.min(1, v);
      t.video.muted = mudo || t.autoMuted;
    }
  }
  const audioTravado = (t) => (t.gain ? t.gain.context.state !== 'running' : t.autoMuted);

  // Volume do som que EU mando (quem transmite ajusta para todo mundo)
  async function prepararEnvio(stream) {
    S.envio = null;
    const at = S.som === 'nenhum' ? null : stream.getAudioTracks()[0]; // no "Sem som", a faixa leva só a soundboard
    const c = audioCtx();
    if (!c || !c.createMediaStreamDestination) return stream;
    try {
      if (c.state !== 'running') await Promise.race([c.resume(), new Promise((ok) => setTimeout(ok, 1500))]);
      if (c.state !== 'running') return stream; // áudio ainda travado: manda o som original
      // A faixa de som enviada existe mesmo sem som agora: assim, ao trocar de tela,
      // dá para passar a mandar som sem refazer as conexões.
      const gain = c.createGain();
      gain.gain.value = S.volEnvio;
      const dest = c.createMediaStreamDestination();
      gain.connect(dest);
      let src = null;
      if (at) {
        src = c.createMediaStreamSource(new MediaStream([at]));
        src.connect(gain);
      }
      S.envio = { src, gain, dest };
      return new MediaStream([...stream.getVideoTracks(), dest.stream.getAudioTracks()[0]]);
    } catch {
      S.envio = null;
      return stream;
    }
  }
  function encerrarEnvio() {
    if (!S.envio) return;
    try { S.envio.src?.disconnect(); S.envio.gain.disconnect(); } catch { /* ok */ }
    S.envio.dest.stream.getTracks().forEach((t) => t.stop());
    S.envio = null;
  }


  function sincronizarTiles(ids) {
    const grid = $('#stageGrid');
    let thumbs = grid.querySelector('.thumbs');
    if (!thumbs) {
      thumbs = document.createElement('div');
      thumbs.className = 'thumbs';
      grid.appendChild(thumbs);
    }
    for (const [uid, t] of S.tiles) {
      if (!ids.includes(uid)) {
        if (document.pictureInPictureElement === t.video) document.exitPictureInPicture().catch(() => {});
        if (CANETA.ativa === uid) sairDaCaneta();
        CANETA.tintas.delete(uid);
        desligarLance(uid, 'A transmissão acabou: o replay desligou.');
        desligarAudio(t);
        t.video.srcObject = null;
        clearTimeout(t.ctrlTimer);
        t.el.remove();
        S.tiles.delete(uid);
      }
    }
    if (S.focus && !ids.includes(S.focus)) S.focus = null;
    ids = [...ids].sort((a, b) => (a === S.myId) - (b === S.myId)); // os outros primeiro, você por último
    for (const uid of ids) {
      const t = S.tiles.get(uid) || criarTile(uid);
      const focado = uid === S.focus;
      t.el.classList.toggle('focused', focado);
      if (focado) {
        if (t.el.parentNode !== grid) grid.insertBefore(t.el, thumbs);
      } else if (t.el.parentNode !== thumbs) {
        thumbs.appendChild(t.el);
      }
      atualizarTile(uid);
    }
    const n = ids.length;
    grid.className = 'stage-grid ' + (S.focus ? 'focus' : n <= 1 ? 'n1' : n === 2 ? 'n2' : n <= 4 ? 'n4' : 'nmany');
    for (const t of S.tiles.values()) {
      if (t.video.srcObject && t.video.paused) t.video.play().catch(() => {});
    }
  }

  function tocarTile(t) {
    const v = t.video;
    aplicarVolume(t);
    v.play().catch(() => {
      if (t.uid === S.myId || t.gain) return;
      // O navegador bloqueou o som automático: toca mudo e mostra o botão "clique para ouvir"
      v.muted = true;
      t.autoMuted = true;
      v.play().catch(() => {});
      atualizarTile(t.uid);
    });
  }

  function aplicarMudoEco() {
    for (const t of S.tiles.values()) {
      if (t.uid === S.myId) continue;
      aplicarVolume(t);
      atualizarTile(t.uid);
    }
  }

  function atualizarTile(uid) {
    const t = S.tiles.get(uid);
    if (!t) return;
    const self = uid === S.myId;
    const u = userById(uid);
    t.el.querySelector('.t-name').textContent = self ? 'Você (sua transmissão)' : u ? u.name : '';
    const c = S.inc.get(uid);
    const parado = !self && !queroVer(uid); // a pessoa parou (ou ainda não começou) de assistir esta tela
    t.el.classList.toggle('nao-vendo', parado);
    t.el.querySelector('[data-act=parar-ver]').hidden = self || parado;
    const stream = self ? S.localStream : parado ? null : c?.stream || null;
    if (!self) ligarAudio(t, stream);
    conferirLance(t, stream);
    atualizarBotaoLance(t);
    if (t.video.srcObject !== stream) {
      t.video.srcObject = stream;
      if (stream) tocarTile(t);
    } else {
      aplicarVolume(t);
    }

    let estado = '';
    let falhou = false;
    if (self) {
      const viaSfu = S.out.get(SFU_ID)?.pc.connectionState === 'connected';
      const n = [...S.out].filter(([id, x]) => id !== SFU_ID && x.pc.connectionState === 'connected').length + (viaSfu ? S.sfuVer.size : 0);
      const q = QUALIDADES[S.quality];
      const fatia = ORC.porPessoa || fatiaPorPessoa();
      const ql = QTX.sessao?.ultimo;
      estado = S.retomando ? 'A janela capturada sumiu: tentando pegar de novo…' : n
        ? `${plural(n, 'pessoa assistindo', 'pessoas assistindo')}, ${mbps(fatia)} Mbps ${viaSfu && S.out.size === 1 ? 'pelo repetidor (vai uma vez só)' : 'para cada'}${fatia < q.br * 0.85 ? ' (qualidade ajustada ao seu upload)' : ''}`
          + (ql ? ` · saindo em ${ql.altura}p ${ql.fps} fps${ql.captura !== null && ql.captura !== undefined ? ` (captura: ${ql.captura} fps)` : ''}${ql.motivo === 'cpu' ? ' · computador pesado' : ql.motivo === 'bandwidth' ? ' · internet apertada' : ''}` : '')
        : 'Ninguém assistindo ainda';
    } else if (parado) {
      estado = '';
    } else if (!c || c.state === 'new' || c.state === 'connecting') {
      estado = 'Conectando…';
    } else if (c.state === 'failed') {
      estado = c.gaveUp ? 'Não foi possível conectar' : 'Tentando de novo…';
      falhou = !!c.gaveUp;
    } else if (c.state === 'disconnected') {
      estado = 'Reconectando…';
    } else if (!stream) {
      estado = 'Carregando…';
    } else if (S.evitarEco && stream.getAudioTracks().length) {
      estado = 'Som pausado para não dar eco';
    }
    t.el.querySelector('.t-state').textContent = estado;
    atualizarBotaoCaneta(t);

    const temAudio = !self && !!stream && stream.getAudioTracks().length > 0;
    const centro = t.el.querySelector('[data-act=center]');
    if (parado) {
      centro.hidden = false;
      centro.dataset.mode = 'assistir';
      centro.innerHTML = `${icon('olho')} Assistir ${esc(u?.name || '')}`.trim();
    } else if (falhou) {
      centro.hidden = false;
      centro.dataset.mode = 'retry';
      centro.innerHTML = `${icon('retry')} Tentar de novo`;
    } else if (temAudio && audioTravado(t) && !S.evitarEco && !t.userMuted) {
      centro.hidden = false;
      centro.dataset.mode = 'unmute';
      centro.innerHTML = `${icon('mute')} Clique para ouvir`;
    } else {
      centro.hidden = true;
    }
    const vol = volumeDe(uid);
    const semSom = t.userMuted || S.evitarEco || vol === 0 || audioTravado(t);
    const mute = t.el.querySelector('[data-act=mute]');
    mute.hidden = !temAudio;
    mute.innerHTML = icon(semSom ? 'mute' : 'vol');
    const range = t.el.querySelector('[data-act=vol]');
    range.hidden = !temAudio;
    range.max = t.gain ? '2' : '1';
    if (document.activeElement !== range) range.value = String(Math.min(vol, Number(range.max)));
    const pct = t.el.querySelector('.vol-pct');
    pct.hidden = !temAudio;
    pct.textContent = t.userMuted || S.evitarEco ? 'mudo' : `${Math.round(Math.min(vol, Number(range.max)) * 100)}%`;
    t.el.querySelector('[data-act=pip]').hidden = !document.pictureInPictureEnabled;
    t.el.querySelector('[data-act=sem-som]').hidden = uid === S.myId;
    const fb = t.el.querySelector('[data-act=focus]');
    fb.innerHTML = icon(S.focus === uid ? 'unfocus' : 'focus');
    fb.title = S.focus === uid ? 'Voltar para a grade' : 'Destacar';
  }

  $('#stageGrid').addEventListener('click', (e) => {
    const tileEl = e.target.closest('.tile');
    if (!tileEl) return;
    const uid = tileEl.dataset.uid;
    const t = S.tiles.get(uid);
    const act = e.target.closest('[data-act]')?.dataset.act;
    const v = t.video;
    if (act === 'vol') return;
    if (act === 'emote') return reagir(uid, Number(e.target.closest('[data-emote]').dataset.emote));
    if (act === 'ver-emotes') return alternarVerEmotes();
    if (act === 'voz-mic') return alternarMudo(); // microfone e mutar a sala, dentro da tela cheia
    if (act === 'voz-surdo') return alternarSurdo();
    if (e.target.closest('.t-reacoes')) return; // clique entre os emotes não muda o destaque
    if (act === 'caneta') return alternarCaneta(uid);
    if (act === 'cor') return escolherCor(Number(e.target.closest('[data-cor]').dataset.cor));
    if (act === 'sair-caneta') return sairDaCaneta();
    if (act === 'lance') return LANCE.porUid.has(uid) ? salvarLance(uid) : ligarLance(uid);
    if (act === 'lance-off') return desligarLance(uid, 'Replay desligado.');
    if (!act && tileEl.classList.contains('desenhando')) return; // clique de desenho não muda o destaque
    if (act === 'parar-ver') return pararDeAssistir(uid);
    if (act === 'sem-som') return avisarSemSom(uid);
    if (act === 'center') {
      if (e.target.closest('[data-act]').dataset.mode === 'assistir') return voltarAAssistir(uid);
      if (e.target.closest('[data-act]').dataset.mode === 'retry') {
        S.tries.set(uid, 0);
        assistir(uid);
      } else {
        t.autoMuted = false;
        t.userMuted = false;
        destravarAudio();
        aplicarVolume(t);
        v.play().catch(() => {});
      }
    } else if (act === 'mute' && S.evitarEco) {
      toast('Enquanto você manda o som do PC inteiro, o som das outras transmissões fica pausado. Se não, ele volta para elas.', 6000);
    } else if (act === 'mute') {
      t.userMuted = !t.userMuted;
      t.autoMuted = false;
      if (!t.userMuted && volumeDe(uid) === 0) guardarVolume(uid, 1);
      aplicarVolume(t);
    } else if (act === 'pip') {
      if (document.pictureInPictureElement === v) document.exitPictureInPicture().catch(() => {});
      else v.requestPictureInPicture().catch((err) => toast('Não deu para abrir a janela flutuante: ' + err.message));
    } else if (act === 'full') {
      telaCheia(tileEl);
    } else {
      // focus, ou clique no vídeo
      S.focus = S.focus === uid ? null : uid;
      renderPalco();
      return;
    }
    atualizarTile(uid);
  });
  $('#stageGrid').addEventListener('dblclick', (e) => {
    const tileEl = e.target.closest('.tile');
    if (tileEl && !e.target.closest('[data-act]') && !tileEl.classList.contains('desenhando')) telaCheia(tileEl);
  });
  $('#stageGrid').addEventListener('input', (e) => {
    if (e.target.dataset.act !== 'vol') return;
    const uid = e.target.closest('.tile').dataset.uid;
    const t = S.tiles.get(uid);
    const v = Number(e.target.value);
    guardarVolume(uid, v);
    if (v > 0) {
      t.userMuted = false;
      t.autoMuted = false;
    }
    aplicarVolume(t);
    atualizarTile(uid);
  });
  function telaCheia(el) {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el);
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && S.focus && !document.fullscreenElement && $('#modal').hidden && !P.aberto && !e.defaultPrevented) {
      S.focus = null;
      renderPalco();
    }
  });

  // ================= Entrar / sair de sala =================
  async function entrarNaSala(id) {
    if (S.sala === id) return;
    if (S.live) pararTransmissao(true, 'sala');
    for (const sid of [...S.inc.keys()]) fecharInc(sid);
    S.tries.clear();
    S.naoVer.clear();
    S.querVer.clear();
    S.sala = id;
    S.focus = null;
    patchMe();
    somDeEntrada(S.myPid);
    renderTudo();
    try {
      await api('state', { sala: id, live: false, ...estadoVoz() });
    } catch (e) {
      toast('Não foi possível entrar na sala: ' + e.message);
      sairDaSalaLocal();
      renderTudo();
      return;
    }
    sincronizarStreams();
    renderTudo();
    if (VOZ.mudo && !VOZ.dicaMudo) {
      VOZ.dicaMudo = true;
      toast('Seu microfone está desligado. Clique no microfone para falar.', 5000);
    }
  }

  function sairDaSalaLocal(motivo = 'sala') {
    if (S.live) pararTransmissao(true, motivo);
    desligarCamera(false);
    for (const sid of [...S.inc.keys()]) fecharInc(sid);
    S.tries.clear();
    S.naoVer.clear();
    S.querVer.clear();
    S.sala = null;
    S.focus = null;
    patchMe();
    fecharTodaVoz();
    definirPtt(false);
    atualizarMicrofone();
    sairDaCaneta();
    CANETA.tintas.clear();
  }

  function sairDaSala() {
    if (!S.sala) return;
    sairDaSalaLocal();
    blip('leave');
    api('state', { sala: null, live: false, ...estadoVoz() }).catch(() => {});
    renderTudo();
  }

  // ================= Compartilhar tela =================
  // Abre o seletor do navegador. Devolve o stream, ou null se a pessoa cancelou.
  async function capturarTela() {
    const q = QUALIDADES[S.quality];
    // "janela": só o som da aba/janela escolhida (chamadas de voz e outras transmissões não entram)
    // "pc": o som do computador inteiro (pode levar junto a voz de quem está numa chamada)
    const opcoes = {
      video: { width: { ideal: q.w }, height: { ideal: q.h }, frameRate: { ideal: q.fps, max: q.fps } },
      audio: S.som === 'nenhum' ? false : {
        echoCancellation: false, noiseSuppression: false, autoGainControl: false,
        suppressLocalAudioPlayback: false,
        restrictOwnAudio: true, // tira do som do PC o que esta própria página toca (as outras transmissões)
      },
      surfaceSwitching: 'include',
      selfBrowserSurface: 'exclude',
    };
    if (S.som === 'janela') {
      opcoes.systemAudio = 'exclude';
      opcoes.windowAudio = 'window';
    } else if (S.som === 'pc') {
      opcoes.systemAudio = 'include';
      opcoes.windowAudio = 'system';
    }
    // Se o navegador recusar alguma opção, tenta pedidos mais simples, mas SEMPRE
    // mantendo a regra do som escolhido (no modo sem eco, nunca oferecer o som do sistema).
    const regraSom = S.som === 'janela' ? { systemAudio: 'exclude', windowAudio: 'window' }
      : S.som === 'pc' ? { systemAudio: 'include', windowAudio: 'system' } : {};
    // No programa o seletor é dele, então vai um pedido só (sem repetir a janela de escolha)
    const tentativas = PROGRAMA ? [{ video: opcoes.video, audio: opcoes.audio }] : [opcoes];
    if (!PROGRAMA && opcoes.audio) tentativas.push({ ...opcoes, audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    if (!PROGRAMA) {
      tentativas.push({ video: true, audio: S.som !== 'nenhum', ...regraSom });
      if (S.som === 'janela') {
        tentativas.push({ video: true, audio: true, systemAudio: 'exclude', windowAudio: 'exclude' }); // som só de aba
        tentativas.push({ video: true, audio: true, systemAudio: 'exclude' });
      } else {
        tentativas.push({ video: true, audio: S.som !== 'nenhum' });
      }
    }
    S.diagCaptura = { tentativa: 0, erros: [] };
    for (const [i, o] of tentativas.entries()) {
      try {
        const stream = await navigator.mediaDevices.getDisplayMedia(o);
        S.diagCaptura.tentativa = i;
        if (PROGRAMA) await anexarSomDoPrograma(stream);
        return stream;
      } catch (e) {
        if (e.name === 'NotAllowedError' || e.name === 'AbortError') return null; // cancelou
        S.diagCaptura.erros.push(`${e.name}: ${e.message}`);
        console.warn(`O navegador recusou o pedido de captura ${i + 1}:`, e);
      }
    }
    throw new Error(S.diagCaptura.erros[S.diagCaptura.erros.length - 1] || 'o navegador recusou');
  }

  // ----- Programa para Windows: som de uma janela ou de um programa só -----
  // No seletor do programa a pessoa escolhe de onde vem o som. Se for de uma janela ou de um
  // programa, o som chega por um canal à parte e vira uma faixa de áudio normal aqui.
  const SOM_PROGRAMA = new WeakMap(); // faixa -> { nome, voz }
  const SEM_SOM_ESCOLHIDO = new WeakSet(); // streams sem som de propósito, ou cujo motivo já foi avisado
  let moduloSom = null;
  async function anexarSomDoPrograma(stream) {
    if (!PROGRAMA?.somDoPrograma || stream.getAudioTracks().length) return;
    const c = audioCtx();
    if (!c) return;
    let r = null;
    try { r = await PROGRAMA.somDoPrograma(c.sampleRate); } catch { r = null; }
    if (!r) return;
    if (r.modo === 'nenhum') { SEM_SOM_ESCOLHIDO.add(stream); return; }
    if (!r.ok) {
      if (r.erro) {
        toast(r.erro, 10000);
        SEM_SOM_ESCOLHIDO.add(stream); // o aviso certo já apareceu
      }
      return;
    }
    const soltar = () => PROGRAMA.pararSomDoPrograma(r.id).catch(() => {});
    try {
      moduloSom ||= c.audioWorklet.addModule('/som-programa.js');
      await moduloSom;
    } catch {
      moduloSom = null;
      soltar();
      toast('Não consegui preparar o som do programa. Tente de novo.');
      return;
    }
    if (c.state !== 'running') await c.resume().catch(() => {});
    const canal = new MessageChannel();
    const no = new AudioWorkletNode(c, 'som-do-programa', { numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2] });
    no.port.postMessage({ porta: canal.port1 }, [canal.port1]);
    window.postMessage({ caras: 'porta-do-som' }, location.origin, [canal.port2]);
    const destino = c.createMediaStreamDestination();
    no.connect(destino);
    const faixa = destino.stream.getAudioTracks()[0];
    // Quando a faixa para (parar ou trocar a transmissão), o programa para de capturar
    const pararOriginal = faixa.stop.bind(faixa);
    faixa.stop = () => {
      pararOriginal();
      try { no.disconnect(); } catch { /* ok */ }
      soltar();
    };
    SOM_PROGRAMA.set(faixa, { nome: r.nome, voz: !!r.voz });
    stream.addTrack(faixa);
  }

  // Versão do motor Chromium (Chrome, Edge, Opera...). Só manda o som de UMA janela a partir da 141.
  function versaoChromium() {
    const m = navigator.userAgent.match(/Chrom(?:e|ium)\/(\d+)/);
    return m ? Number(m[1]) : 0;
  }
  const navegadorAntigo = () => { const v = versaoChromium(); return v > 0 && v < 141; };

  function prepararVideo(stream) {
    const vt = stream.getVideoTracks()[0];
    if (!vt) return;
    try { vt.contentHint = QUALIDADES[S.quality].hint; } catch { /* ok */ }
    // A captura acabou: no navegador, quase sempre é "Parar compartilhamento" na barra dele;
    // no programa, a janela ou tela capturada sumiu (o jogo fechou, trocou de modo de tela...)
    vt.addEventListener('ended', () => { if (S.localStream?.getVideoTracks()[0] === vt) capturaAcabou(vt); });
  }

  const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms));
  async function capturaAcabou(vt) {
    if (!S.live || S.retomando) return;
    const podeRetomar = typeof PROGRAMA?.retomarTela === 'function';
    if (PROGRAMA) anotarErro(`A captura da tela acabou sozinha (${podeRetomar ? 'tentando pegar de novo' : 'programa sem retomada'})`, 'transmissão');
    if (podeRetomar) {
      S.retomando = true;
      renderTudo();
      toast('A janela que você transmitia sumiu. Tentando pegar de novo…', 8000);
      // o jogo pode levar uns segundos para recriar a janela (troca de modo de tela, por exemplo)
      for (let i = 0; i < 8 && S.live && S.retomando; i++) {
        await esperar(i === 0 ? 400 : 1500);
        if (!S.live || !S.retomando) break;
        try {
          const r = await PROGRAMA.retomarTela();
          if (!r?.ok) break;
          const q = QUALIDADES[S.quality];
          const novo = await navigator.mediaDevices.getDisplayMedia({
            video: { width: { ideal: q.w }, height: { ideal: q.h }, frameRate: { ideal: q.fps, max: q.fps } }, audio: false,
          });
          const nv = novo.getVideoTracks()[0];
          if (!nv || !S.live || !S.retomando) { novo.getTracks().forEach((t) => t.stop()); break; }
          await trocarSoAImagem(nv);
          S.retomando = false;
          renderTudo();
          toast('Pronto: a transmissão voltou.', 4000);
          return;
        } catch { /* a janela ainda não voltou: tenta de novo */ }
      }
      if (!S.retomando) return; // parou de transmitir enquanto tentava
      S.retomando = false;
    }
    if (!S.live) return;
    pararTransmissao(false, 'captura');
    toast(PROGRAMA
      ? 'A transmissão parou: a janela ou tela capturada deixou de existir. Isso acontece quando o jogo fecha, troca de modo de tela ou reinicia a imagem. Clique em Compartilhar para voltar.'
      : 'A transmissão parou: a janela ou aba capturada foi fechada, ou você clicou em "Parar compartilhamento" do navegador.', 12000);
  }

  // ----- "Está sem som": quem assiste avisa quem transmite (um toque), e quem transmite também
  // é avisado se o som que sai ficar mudo por muito tempo (uma vez por transmissão) -----
  const SEM_SOM = { ultimo: new Map(), recebidos: new Map() };
  function avisarSemSom(uid) {
    const agora = Date.now();
    if (agora - (SEM_SOM.ultimo.get(uid) || 0) < 30000) return toast('Você já avisou. Espere um pouco para avisar de novo.', 3000);
    SEM_SOM.ultimo.set(uid, agora);
    sinal(uid, { k: 'sem-som' });
    toast(`Avisei ${userById(uid)?.name || 'quem transmite'} que a transmissão está sem som.`, 4000);
  }
  function avisaramSemSom(from) {
    if (!S.live) return;
    const agora = Date.now();
    if (agora - (SEM_SOM.recebidos.get(from) || 0) < 20000) return; // no máximo um aviso de cada pessoa a cada 20 s
    SEM_SOM.recebidos.set(from, agora);
    tocarAvisoSemSom();
    toast(`${userById(from)?.name || 'Alguém'} avisou: a sua transmissão está sem som. Para escolher o som, clique em "Trocar tela" (ou pare e compartilhe de novo) e veja a parte "Som" da janela.`, 12000);
  }
  function tocarAvisoSemSom() {
    try {
      const ac = new AudioContext();
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.frequency.value = 660;
      g.gain.setValueAtTime(0.0001, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.15, ac.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.35);
      o.connect(g).connect(ac.destination);
      o.start();
      o.stop(ac.currentTime + 0.4);
      setTimeout(() => ac.close().catch(() => {}), 800);
    } catch { /* sem som de aviso */ }
  }
  // Quem transmite: mede o som que sai a cada 3 s. Mudo por ~90 s seguidos = um aviso discreto.
  const MUDO = { ctx: null, faixa: null, analisador: null, seguidos: 0, avisou: false };
  function medirSomDaTransmissao() {
    if (!S.live || S.som === 'nenhum') { MUDO.seguidos = 0; if (!S.live) MUDO.avisou = false; return; }
    const at = S.localStream?.getAudioTracks().find((t) => t.readyState === 'live');
    if (!at) return;
    try {
      if (MUDO.faixa !== at) {
        MUDO.ctx ||= new AudioContext();
        const src = MUDO.ctx.createMediaStreamSource(new MediaStream([at]));
        MUDO.analisador = MUDO.ctx.createAnalyser();
        MUDO.analisador.fftSize = 1024;
        src.connect(MUDO.analisador);
        MUDO.faixa = at;
        MUDO.seguidos = 0;
      }
      if (MUDO.ctx.state === 'suspended') MUDO.ctx.resume().catch(() => {});
      const buf = new Float32Array(MUDO.analisador.fftSize);
      MUDO.analisador.getFloatTimeDomainData(buf);
      let pico = 0;
      for (const x of buf) pico = Math.max(pico, Math.abs(x));
      MUDO.seguidos = pico < 0.002 ? MUDO.seguidos + 1 : 0;
      if (MUDO.seguidos >= 30 && !MUDO.avisou) {
        MUDO.avisou = true;
        toast('A sua transmissão está sem som há mais de 1 minuto. Se era para ter som, clique em "Trocar tela" e escolha o som certo na parte "Som" da janela.', 12000);
      }
    } catch { /* sem medição */ }
  }
  setInterval(medirSomDaTransmissao, 3000);

  // Programa 1.4.13+: a janela compartilhada entrou ou saiu da tela cheia. Em tela cheia a captura
  // da janela congela, então a página pede a tela de novo e o programa entrega o monitor (ou a
  // janela, ao sair). O som continua o mesmo.
  async function trocarPelaTelaCheia(cheia) {
    if (!S.live || S.retomando || typeof PROGRAMA?.retomarTela !== 'function') return;
    S.retomando = true;
    let trocou = false;
    try {
      for (let i = 0; i < 3 && S.live && !trocou; i++) {
        if (i) await esperar(1200);
        const r = await PROGRAMA.retomarTela().catch(() => null);
        if (!r?.ok) break;
        const q = QUALIDADES[S.quality];
        let novo = null;
        try {
          novo = await navigator.mediaDevices.getDisplayMedia({
            video: { width: { ideal: q.w }, height: { ideal: q.h }, frameRate: { ideal: q.fps, max: q.fps } }, audio: false,
          });
        } catch { continue; }
        const nv = novo.getVideoTracks()[0];
        if (!nv || !S.live) { novo.getTracks().forEach((t) => t.stop()); break; }
        await trocarSoAImagem(nv);
        trocou = true;
      }
    } finally {
      S.retomando = false;
      renderTudo();
    }
    if (trocou) {
      toast(cheia ? 'O jogo entrou em tela cheia: agora vai a tela inteira desse monitor (o som continua o mesmo).'
        : 'O jogo saiu da tela cheia: voltou a ir só a janela dele.', 6000);
    } else if (!cheia && S.live) {
      // saiu da tela cheia porque a janela sumiu (o jogo fechou): para, como quando a janela some
      pararTransmissao(false, 'captura');
      toast('A transmissão parou: a janela do jogo fechou. Clique em Compartilhar para voltar.', 10000);
    }
  }
  PROGRAMA?.aoTelaCheia?.((d) => { trocarPelaTelaCheia(d?.cheia === true); });

  // Troca só a imagem (o som continua o mesmo), sem derrubar quem está assistindo
  async function trocarSoAImagem(nv) {
    const velho = S.localStream;
    const audios = velho ? velho.getAudioTracks().filter((t) => t.readyState === 'live') : [];
    const novo = new MediaStream([nv, ...audios]);
    prepararVideo(novo);
    S.sendStream = S.envio ? new MediaStream([nv, S.envio.dest.stream.getAudioTracks()[0]]) : novo;
    for (const [vid, c] of S.out) {
      try {
        for (const tr of c.pc.getTransceivers()) {
          if (tr.currentDirection !== 'stopped' && tr.receiver.track.kind === 'video') await tr.sender.replaceTrack(nv);
        }
      } catch {
        reiniciarSaida(vid);
      }
    }
    S.localStream = novo;
    velho?.getVideoTracks().forEach((t) => t.stop());
    aplicarOrcamento();
  }

  // Mandando o som do PC inteiro? Avisa sobre chamadas de voz e evita que as
  // outras transmissões tocando aqui voltem para quem está transmitindo.
  function avaliarSom(stream, trocou) {
    const vt = stream.getVideoTracks()[0];
    const at = stream.getAudioTracks()[0];
    const superficie = vt?.getSettings?.().displaySurface;
    S.audioCaptado = !!at;
    S.evitarEco = false;
    if (PROGRAMA) {
      const doPrograma = at ? SOM_PROGRAMA.get(at) : null;
      // Som do computador: o programa já tira o próprio som da captura. Se um dia não
      // conseguir, pausa as outras transmissões aqui para não voltarem.
      if (at && !doPrograma && at.getSettings?.().restrictOwnAudio !== true) S.evitarEco = true;
      if (doPrograma) {
        toast(`${trocou ? 'Tela trocada! ' : ''}Mandando só o som de ${doPrograma.nome}.${doPrograma.voz ? ' Atenção: é um programa de chamada, quem está nela vai se ouvir.' : ''}`, doPrograma.voz ? 9000 : 4000);
      } else if (!at && S.som !== 'nenhum' && !SEM_SOM_ESCOLHIDO.has(stream)) {
        toast(`${trocou ? 'Tela trocada, mas sem som' : 'A transmissão começou sem som'}: o Windows não liberou o som.`, 7000);
      } else if (trocou) {
        toast('Tela trocada!');
      }
      return aplicarMudoEco();
    }
    const somDoSistema = !!at && (superficie === 'monitor' || S.som === 'pc' || /system|sistema/i.test(at.label || ''));
    if (somDoSistema) {
      if (at.getSettings?.().restrictOwnAudio !== true) S.evitarEco = true;
      let porque = 'Para evitar, vá em Configurações → Transmissão → Som → "Só o que estou mostrando".';
      if (S.som === 'janela' && navegadorAntigo()) porque = `Seu navegador (versão ${versaoChromium()}) é antigo e não consegue mandar só o som de uma janela. Atualize o Chrome (Menu → Ajuda → Sobre o Google Chrome) ou compartilhe uma aba.`;
      else if (S.som === 'janela') porque = 'Na janela de escolha, desligue "Compartilhar com áudio do sistema" e ligue o áudio do aplicativo, se aparecer.';
      toast(`${trocou ? 'Tela trocada. ' : ''}Você está mandando o som do computador inteiro: quem está na chamada de voz vai ouvir a própria voz. ${porque}`, 12000);
    } else if (!at && S.som !== 'nenhum') {
      toast(`${trocou ? 'Tela trocada, mas sem som. ' : 'Esta transmissão está sem som. '}Para mandar som, ligue a opção de áudio na janela de escolha: "áudio do aplicativo" para uma janela ou "áudio da guia" para uma aba.`, 8000);
    } else if (trocou) {
      toast('Tela trocada!');
    }
    aplicarMudoEco();
  }

  async function compartilharTela() {
    if (!S.sala) return toast('Entre em uma sala primeiro.');
    if (S.live) return;
    if (!navigator.mediaDevices?.getDisplayMedia) {
      return toast(window.isSecureContext
        ? 'Este navegador não permite compartilhar a tela. Use Chrome, Edge ou Firefox no computador.'
        : 'Compartilhar a tela só funciona em endereços HTTPS (ou localhost). Veja o LEIA-ME.', 6000);
    }
    // O teste da placa roda ao abrir a página; se ela ainda não estava pronta, o resultado
    // vem "pelo processador". Antes da primeira transmissão, testa de novo uma vez.
    if (!CODEC.refeito && CODEC.promessa) {
      CODEC.refeito = true;
      const antes = await CODEC.promessa;
      if (!antes) { CODEC.promessa = null; CODEC.testes = {}; escolherCodec(); }
    }
    let stream;
    try {
      stream = await capturarTela();
    } catch (e) {
      return toast('Não foi possível compartilhar: ' + e.message);
    }
    if (!stream) return;
    if (!S.sala || S.live) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    prepararVideo(stream);
    S.localStream = stream;
    S.sendStream = await prepararEnvio(stream);
    if (!S.sala || S.localStream !== stream) {
      stream.getTracks().forEach((t) => t.stop());
      encerrarEnvio();
      if (S.localStream === stream) { S.localStream = null; S.sendStream = null; }
      return;
    }
    S.live = true;
    QTX.sessao = null;
    if (S.diagCaptura?.tentativa > 0) console.warn('Captura em modo compatível:', S.diagCaptura);
    ORC.total = 8e6;
    ORC.congest = ORC.folga = ORC.espera = 0;
    avaliarSom(stream, false);
    patchMe();
    blip('live');
    renderTudo();
    try {
      await api('state', { sala: S.sala, live: true, ...estadoVoz() });
    } catch (e) {
      toast('Erro ao começar a transmissão: ' + e.message);
      pararTransmissao(false, 'erro');
    }
  }

  // Troca o que está sendo mostrado sem derrubar ninguém: a imagem (e o som)
  // novos entram no lugar dos antigos nas conexões que já existem.
  async function trocarTela() {
    if (!S.live || !S.localStream || S.trocando) return;
    S.trocando = true;
    renderTudo();
    let novo = null;
    try {
      novo = await capturarTela();
    } catch (e) {
      toast('Não foi possível trocar: ' + e.message);
    } finally {
      S.trocando = false;
    }
    if (!novo || !S.live || !S.localStream) {
      if (novo) novo.getTracks().forEach((t) => t.stop());
      return renderTudo(); // cancelou: continua mostrando a tela de antes
    }
    const velho = S.localStream;
    prepararVideo(novo);
    const nv = novo.getVideoTracks()[0];
    const na = novo.getAudioTracks()[0] || null;

    if (S.envio) {
      // Som passa pelo Web Audio: só troca a origem, a faixa enviada continua a mesma
      try { S.envio.src?.disconnect(); } catch { /* ok */ }
      S.envio.src = null;
      if (na) {
        S.envio.src = S.envio.gain.context.createMediaStreamSource(new MediaStream([na]));
        S.envio.src.connect(S.envio.gain);
      }
      S.sendStream = new MediaStream([nv, S.envio.dest.stream.getAudioTracks()[0]]);
    } else {
      S.sendStream = novo;
    }

    const reconectar = [];
    for (const [vid, c] of S.out) {
      try {
        const trs = c.pc.getTransceivers().filter((tr) => tr.currentDirection !== 'stopped');
        const temAudio = trs.some((tr) => tr.receiver.track.kind === 'audio');
        for (const tr of trs) {
          const tipo = tr.receiver.track.kind;
          if (tipo === 'video') await tr.sender.replaceTrack(nv);
          else if (tipo === 'audio' && !S.envio) await tr.sender.replaceTrack(na);
        }
        // Antes não tinha som e agora tem: essa conexão precisa ser refeita
        if (!S.envio && na && !temAudio) reconectar.push(vid);
      } catch {
        reconectar.push(vid);
      }
    }
    S.localStream = novo;
    velho.getTracks().forEach((t) => t.stop());
    for (const vid of reconectar) reiniciarSaida(vid);
    avaliarSom(novo, true);
    aplicarOrcamento();
    renderTudo();
  }

  // motivo: voce (clicou em parar), captura (a janela/tela sumiu), sala, sala-apagada, conexao, admin, expulso, erro
  function pararTransmissao(silencioso, motivo = 'voce') {
    if (!S.live && !S.localStream) return;
    encerrarSessaoEnvio(false, motivo); // resumo da qualidade para o painel de admin
    S.live = false;
    S.retomando = false;
    if (S.localStream) S.localStream.getTracks().forEach((t) => t.stop());
    pararTodos();
    S.localStream = null;
    S.sendStream = null;
    S.audioCaptado = false;
    encerrarEnvio();
    for (const vid of [...S.out.keys()]) fecharOut(vid);
    S.sfuVer.clear();
    SFUX.diretos.clear();
    if (S.focus === S.myId) S.focus = null;
    S.evitarEco = false;
    aplicarMudoEco();
    encerrarCaneta();
    patchMe();
    if (!silencioso) api('state', { sala: S.sala, live: false, ...estadoVoz() }).catch(() => {});
    renderTudo();
  }

  async function aplicarQualidade() {
    if (!S.live || !S.localStream) return;
    const q = QUALIDADES[S.quality];
    const vt = S.localStream.getVideoTracks()[0];
    if (vt) {
      try {
        vt.contentHint = q.hint;
        await vt.applyConstraints({ width: { ideal: q.w }, height: { ideal: q.h }, frameRate: { ideal: q.fps, max: q.fps } });
      } catch { /* nem todo navegador deixa mudar no meio */ }
    }
    aplicarOrcamento();
  }

  // ================= Upload: divide a internet de quem transmite =================
  // Cada pessoa assistindo recebe uma cópia do vídeo. Aqui o site reparte o upload
  // entre elas e baixa a resolução quando a fatia de cada um fica pequena.
  const UPLOADS = [['auto', 'Automático'], ['5', 'Até 5 Mbps'], ['10', 'Até 10 Mbps'], ['20', 'Até 20 Mbps'], ['50', 'Até 50 Mbps'], ['100', 'Até 100 Mbps'], ['200', 'Até 200 Mbps'], ['500', '500 Mbps ou mais']];
  const POR_MIN = 300e3; // nunca abaixo disso por pessoa
  const AUDIO_BPS = 100e3; // o som também ocupa um pouco
  const ORC = { total: 8e6, congest: 0, folga: 0, espera: 0, porPessoa: 0, fila: Promise.resolve(), capturas: [], fpsUsado: 0 };
  // quantos quadros a captura entregou de verdade nos últimos ~15 s (o maior valor, para não
  // baixar a imagem numa parada curta); 0 = ainda não sabe
  const fpsDaCaptura = () => (ORC.capturas.length >= 2 ? Math.max(...ORC.capturas) : 0);

  function orcamentoTotal() {
    return S.upload === 'auto' ? ORC.total : Number(S.upload) * 1e6 * 0.85; // deixa uma folga na internet
  }
  function fatiaPorPessoa() {
    const q = QUALIDADES[S.quality];
    const n = Math.max(1, S.out.size);
    return Math.max(POR_MIN, Math.min(q.br, orcamentoTotal() / n - AUDIO_BPS));
  }
  // Quantos bits cada pixel de cada quadro precisa para um jogo ficar bonito. Os formatos mais
  // novos (AV1, VP9) gastam menos que o H.264 e o VP8 para a mesma imagem.
  const BPP = { AV1: 0.045, VP9: 0.05, H264: 0.065, VP8: 0.075 };
  const ALTURAS = [2160, 1440, 1080, 900, 720, 540, 360];
  const DEGRADACAO = { equilibrio: 'balanced', nitidez: 'maintain-resolution', fluidez: 'maintain-framerate' };
  // Escolhe a resolução e os quadros que cabem na fatia de cada pessoa. Para subir de novo, pede
  // 15% de folga (assim não fica trocando de resolução a cada pequena variação da internet).
  function planoDeEnvio(fatia, q, fonte, codec, atual, fpsReal) {
    // A captura entrega bem menos quadros do que a qualidade pede (tela parada, jogo travado em
    // 30 fps, computador pesado): a conta usa os quadros de verdade, com folga, para não baixar a
    // resolução à toa. O limite de quadros enviado continua o da qualidade escolhida.
    const fEf = fpsReal && fpsReal < q.fps ? Math.max(15, Math.min(q.fps, Math.ceil(fpsReal * 1.3))) : q.fps;
    if (fEf < q.fps) {
      const p = planoDeEnvio(fatia, { ...q, fps: fEf }, fonte, codec, atual && { ...atual, fps: Math.min(atual.fps, fEf) });
      return { h: p.h, fps: p.fps >= fEf ? q.fps : p.fps };
    }
    const hFonte = Math.min(fonte.h || q.h, q.h * 1.05) || q.h;
    const aspecto = fonte.w && fonte.h ? fonte.w / fonte.h : 16 / 9;
    const k = (BPP[codec] || 0.06) * (S.prioridade === 'equilibrio' ? 0.8 : 1);
    const custo = (h, f) => k * h * h * aspecto * f;
    const cabe = (h, f) => custo(h, f) <= fatia / (atual && (h > atual.h || f > atual.fps) ? 1.15 : 1);
    const alturas = [hFonte, ...ALTURAS.filter((h) => h < hFonte - 8)];
    if (S.prioridade === 'nitidez') {
      // segura a resolução e baixa os quadros (até 30); se nem assim couber, aí baixa a resolução
      for (const h of alturas) {
        const porQuadro = k * h * h * aspecto;
        let f = Math.min(q.fps, Math.floor(fatia / (atual && h > atual.h ? 1.15 : 1) / porQuadro));
        // na mesma resolução, só sobe os quadros com folga (senão fica como está)
        if (atual && h === atual.h && f > atual.fps) f = Math.max(atual.fps, Math.min(q.fps, Math.floor(fatia / 1.15 / porQuadro)));
        if (f >= Math.min(30, q.fps)) return { h, fps: f };
      }
      return { h: alturas[alturas.length - 1], fps: Math.min(30, q.fps) };
    }
    // fluidez e equilíbrio: segura os quadros e baixa a resolução
    for (const h of alturas) if (cabe(h, q.fps)) return { h, fps: q.fps };
    return { h: alturas[alturas.length - 1], fps: q.fps };
  }
  const mbps = (bps) => (bps / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: bps < 1e6 ? 2 : 1 });

  async function aplicarOrcamentoAgora() {
    if (!S.live || !S.localStream) return;
    const q = QUALIDADES[S.quality];
    const fatia = fatiaPorPessoa();
    ORC.porPessoa = fatia;
    const vt = S.localStream.getVideoTracks()[0];
    const conf = vt?.getSettings?.() || {};
    const fonte = { w: conf.width || q.w, h: conf.height || q.h };
    for (const [vidOut, c] of S.out) {
      let escala = 1;
      let fps = q.fps;
      if (q.hint === 'detail') fps = fatia < 0.8e6 ? 5 : fatia < 1.5e6 ? 10 : q.fps; // texto: mantém a nitidez, baixa os quadros
      else {
        c.plano = planoDeEnvio(fatia, q, fonte, c.codec || c.codecPedido || '', c.plano, fpsDaCaptura());
        escala = Math.max(1, fonte.h / c.plano.h);
        fps = c.plano.fps;
      }
      escala = Math.round(escala * 100) / 100;
      const deg = q.hint === 'detail' ? 'maintain-resolution' : DEGRADACAO[S.prioridade];
      for (const s of c.pc.getSenders()) {
        if (!s.track || s.track.kind !== 'video') continue;
        try {
          const p = s.getParameters();
          if (!p.encodings || !p.encodings.length) continue; // ainda conectando: aplica depois
          const e = p.encodings[0];
          if (e.maxBitrate === Math.round(fatia) && e.maxFramerate === fps && (e.scaleResolutionDownBy || 1) === escala && (c.semDeg || p.degradationPreference === deg)) continue;
          e.maxBitrate = Math.round(fatia);
          e.maxFramerate = fps;
          e.scaleResolutionDownBy = escala;
          if (!c.semDeg) p.degradationPreference = deg;
          e.priority = 'low';
          e.networkPriority = 'low';
          try {
            await s.setParameters(p);
          } catch (err) {
            if (c.semDeg) throw err;
            c.semDeg = true; // navegador que não deixa escolher a prioridade: segue sem ela
            delete p.degradationPreference;
            await s.setParameters(p);
          }
        } catch (err) {
          console.warn('Não consegui ajustar o envio', err);
        }
      }
    }
    atualizarTile(S.myId);
  }
  // Uma alteração por vez (o navegador não gosta de ajustes simultâneos)
  function aplicarOrcamento() {
    ORC.fila = ORC.fila.then(aplicarOrcamentoAgora).catch(() => {});
    return ORC.fila;
  }

  // Modo automático: olha a cada 2 s se a internet está apertada (estimativa de banda
  // menor que a fatia, ou pacotes se perdendo) e ajusta o total para baixo ou para cima.
  function avaliarRede(sinais, n) {
    const q = QUALIDADES[S.quality];
    if (!sinais.length) return false;
    const fatia = ORC.porPessoa || fatiaPorPessoa();
    // Corta pouco quando aperta um pouco (15%) e muito só quando aperta muito (30%): o vai e vem
    // de resolução fica bem menor. Sobe 10% de cada vez, ou 20% quando claramente sobra internet.
    const severo = sinais.some((x) => (x.bwe && x.bwe < fatia * 0.5) || x.perda > 0.2);
    const apertado = severo || sinais.some((x) => (x.bwe && x.bwe < fatia * 0.8) || x.perda > 0.08);
    const sobra = sinais.every((x) => (!x.bwe || x.bwe >= fatia * 1.1) && x.perda < 0.02);
    const sobraMuito = sobra && sinais.every((x) => x.bwe >= fatia * 1.5);
    if (apertado) { ORC.congest++; ORC.folga = 0; } else if (sobra) { ORC.folga++; ORC.congest = 0; } else { ORC.congest = 0; ORC.folga = 0; }
    if (ORC.espera > 0) ORC.espera--;
    if (severo || ORC.congest >= 2) {
      ORC.total = Math.max(n * (POR_MIN + AUDIO_BPS), ORC.total * (severo ? 0.7 : 0.85));
      ORC.congest = 0;
      ORC.espera = 6; // espera ~12 s antes de tentar subir de novo
      return true;
    }
    const teto = n * (q.br + AUDIO_BPS);
    if (ORC.folga >= 4 && ORC.espera === 0 && ORC.total < teto) {
      ORC.total = Math.min(teto, ORC.total * (sobraMuito ? 1.2 : 1.1));
      ORC.folga = 0;
      return true;
    }
    return false;
  }
  async function medirRede() {
    if (!S.live || S.upload !== 'auto' || !S.out.size) return;
    const sinais = [];
    for (const c of S.out.values()) {
      if (c.pc.connectionState !== 'connected') continue;
      let rel;
      try { rel = await c.pc.getStats(); } catch { continue; }
      let bwe = 0;
      let perda = 0;
      rel.forEach((r) => {
        if (r.type === 'candidate-pair' && r.nominated && r.state === 'succeeded' && r.availableOutgoingBitrate) bwe = r.availableOutgoingBitrate;
        if (r.type === 'remote-inbound-rtp' && r.kind === 'video' && typeof r.fractionLost === 'number') perda = r.fractionLost;
      });
      // nos primeiros 20 s a estimativa de banda ainda está subindo: não confunde isso com
      // internet apertada (só a perda de pacotes conta nesse começo)
      if (Date.now() - (c.desde || 0) < 20000) bwe = 0;
      sinais.push({ bwe, perda });
    }
    if (avaliarRede(sinais, S.out.size)) aplicarOrcamento();
  }
  setInterval(medirRede, 2000);

  // ================= WebRTC =================
  // Quem transmite sempre faz a "oferta"; quem assiste responde.
  // Cada par (transmissor -> espectador) tem a sua própria conexão.
  const filas = new Map();
  function sinal(to, data) {
    const anterior = filas.get(to) || Promise.resolve();
    const proxima = anterior.then(() => api('signal', { to, data })).catch(() => {});
    filas.set(to, proxima);
    return proxima;
  }

  // "Começar a assistir sozinho" (ligado de fábrica): quem compartilha aparece na hora; dá para
  // parar de assistir uma tela e voltar depois. Desligado: cada tela começa parada, com "Assistir".
  const assistirSozinho = () => salvo.assistirSozinho !== false;
  const queroVer = (uid) => (assistirSozinho() ? !S.naoVer.has(uid) : S.querVer.has(uid));
  const aoVivoNaSala = () => (S.sala ? S.users.filter((u) => u.id !== S.myId && u.sala === S.sala && u.live).map((u) => u.id) : []);
  function quemQueroAssistir() {
    return new Set(aoVivoNaSala().filter(queroVer));
  }

  function sincronizarStreams() {
    // quem parou de transmitir sai das escolhas: a próxima transmissão dele segue o padrão de novo
    const vivos = new Set(aoVivoNaSala());
    for (const set of [S.naoVer, S.querVer]) for (const uid of [...set]) if (!vivos.has(uid)) set.delete(uid);
    const quero = quemQueroAssistir();
    for (const sid of [...S.inc.keys()]) {
      if (!quero.has(sid)) {
        fecharInc(sid);
        S.tries.delete(sid);
      }
    }
    for (const sid of quero) if (!S.inc.has(sid)) assistir(sid);

    if (S.live) {
      const espectadores = vizinhosDeSala();
      for (const vid of [...S.out.keys()]) if (vid !== SFU_ID && !espectadores.has(vid)) fecharOut(vid);
      for (const vid of [...S.sfuVer]) if (!espectadores.has(vid)) S.sfuVer.delete(vid);
    }
    sincronizarVoz();
  }

  function novaInc(sid, peloSfu = false) {
    const antiga = S.inc.get(sid);
    if (antiga) {
      antiga.pc.close();
      clearTimeout(antiga.discTimer);
    }
    const pc = new RTCPeerConnection({ iceServers: S.iceServers });
    const c = { pc, pending: antiga ? antiga.pending : [], stream: null, state: 'connecting', sess: null, gaveUp: false, sfu: peloSfu };
    S.inc.set(sid, c);
    if (!peloSfu) try {
      const info = pc.createDataChannel('info', { negotiated: true, id: 7, ordered: false, maxRetransmits: 0 });
      info.onmessage = (e) => { try { const d = JSON.parse(e.data); if (d && typeof d === 'object') c.deQuem = { ...d, t: Date.now() }; } catch { /* ignora */ } };
    } catch { /* navegador sem canal de dados: fica sem o motivo de quem transmite */ }
    pc.ontrack = (e) => {
      if (S.inc.get(sid) !== c) return;
      if (e.streams[0]) c.stream = e.streams[0];
      else {
        c.stream ||= new MediaStream();
        c.stream.addTrack(e.track);
      }
      e.track.onunmute = () => atualizarTile(sid);
      atualizarTile(sid);
    };
    pc.onicecandidate = (e) => {
      if (e.candidate && c.sess && !c.sfu) sinal(sid, { k: 'ice', to: 'sharer', sess: c.sess, c: e.candidate.toJSON() });
    };
    pc.onconnectionstatechange = () => {
      if (S.inc.get(sid) !== c) return;
      c.state = pc.connectionState;
      clearTimeout(c.discTimer);
      if (c.state === 'connected') S.tries.set(sid, 0);
      if (c.state === 'failed') tentarDeNovo(sid);
      if (c.state === 'disconnected') c.discTimer = setTimeout(() => { if (S.inc.get(sid) === c && pc.connectionState === 'disconnected') tentarDeNovo(sid); }, 7000);
      atualizarTile(sid);
    };
    return c;
  }

  function assistir(sid) {
    const antes = S.inc.get(sid);
    // pelo repetidor não conectou (e não foi quem transmite que mandou refazer): pede o direto por 5 min
    if (antes?.sfu && antes.state === 'failed' && !antes.refazer) SFUX.semSfu.set(sid, Date.now() + 5 * 60e3);
    const semSfu = (SFUX.semSfu.get(sid) || 0) > Date.now();
    const c = novaInc(sid);
    c.pending = [];
    // junto com o pedido vai o que a placa de vídeo daqui toca (para quem transmite escolher o formato)
    decodificacao().then((dec) => {
      const d = { ...dec };
      for (const r of DECOD.ruins) d[r] = 'nao';
      if (S.inc.get(sid) === c) sinal(sid, { k: 'watch', dec: d, ...(semSfu ? { direto: true } : {}) });
    });
    atualizarTile(sid);
  }

  function tentarDeNovo(sid) {
    const c = S.inc.get(sid);
    const n = (S.tries.get(sid) || 0) + 1;
    S.tries.set(sid, n);
    if (n > 3) {
      if (c) {
        c.state = 'failed';
        c.gaveUp = true;
      }
      atualizarTile(sid);
      return;
    }
    if (c) c.state = 'failed';
    setTimeout(() => { if (quemQueroAssistir().has(sid)) assistir(sid); }, 1200 * n);
  }

  function fecharInc(sid) {
    const c = S.inc.get(sid);
    if (!c) return;
    enviarResumo(resumoRecebimento(c), false); // resumo da qualidade para o painel de admin
    clearTimeout(c.discTimer);
    c.pc.close();
    S.inc.delete(sid);
  }

  function pararDeAssistir(uid) {
    const t = S.tiles.get(uid);
    if (t && document.pictureInPictureElement === t.video) document.exitPictureInPicture().catch(() => {});
    if (t && document.fullscreenElement === t.el) document.exitFullscreen().catch(() => {});
    if (CANETA.ativa === uid) sairDaCaneta();
    if (t) desligarLance(uid, '');
    S.naoVer.add(uid);
    S.querVer.delete(uid);
    if (S.inc.has(uid)) {
      fecharInc(uid);
      sinal(uid, { k: 'unwatch' }); // quem transmite para de mandar na hora (sobra upload para os outros)
    }
    S.tries.delete(uid);
    atualizarTile(uid);
    renderTudo();
  }
  function voltarAAssistir(uid) {
    S.naoVer.delete(uid);
    S.querVer.add(uid);
    S.tries.set(uid, 0);
    sincronizarStreams();
    atualizarTile(uid);
  }

  function fecharOut(vid) {
    const c = S.out.get(vid);
    if (!c) return;
    c.pc.close();
    S.out.delete(vid);
    atualizarTile(S.myId);
    aplicarOrcamento();
  }

  async function onSignal(from, d) {
    if (!d || typeof d !== 'object') return;
    try {
      if (d.k === 'watch') await pedidoParaAssistir(from, d.dec, d.direto === true);
      else if (d.k === 'unwatch') { fecharOut(from); S.sfuVer.delete(from); atualizarTile(S.myId); }
      else if (d.k === 'sfu') await receberPeloSfu(from, d);
      else if (d.k === 'offer') await recebeuOferta(from, d);
      else if (d.k === 'answer') await recebeuResposta(from, d);
      else if (d.k === 'sem-som') avisaramSemSom(from);
      else if (d.k === 'restart') {
        const c = S.inc.get(from);
        if (c) c.refazer = true; // quem transmite mandou refazer: não é falha do repetidor
        if (quemQueroAssistir().has(from)) { S.tries.set(from, 0); assistir(from); }
      }
      else if (d.k === 'ice' && d.to === 'viewer') iceComoEspectador(from, d);
      else if (d.k === 'ice' && d.to === 'sharer') iceComoTransmissor(from, d);
      else if (d.k === 'voz-offer') await vozOferta(from, d);
      else if (d.k === 'voz-answer') await vozResposta(from, d);
      else if (d.k === 'voz-ice') vozIce(from, d);
      else if (d.k === 'voz-oi') { if (S.sala && S.myId < from && vizinhosDeSala().has(from)) iniciarVoz(from).catch(() => {}); }
    } catch (e) {
      console.warn('Erro de sinalização', e);
    }
  }

  // --- lado de quem transmite ---
  async function pedidoParaAssistir(vid, dec, direto = false) {
    if (!S.live || !S.localStream) return;
    if (direto) SFUX.diretos.add(vid);
    else SFUX.diretos.delete(vid);
    if (!direto && deveUsarSfu(vid) && await entrarNoSfu(vid)) return;
    S.sfuVer.delete(vid);
    fecharOut(vid);
    const pc = new RTCPeerConnection({ iceServers: S.iceServers });
    const c = { pc, pending: [], sess: Math.random().toString(36).slice(2, 10), desde: Date.now() };
    S.out.set(vid, c);
    const fonte = S.sendStream || S.localStream;
    for (const t of fonte.getTracks()) pc.addTrack(t, fonte);
    // canal pequeno, direto entre os dois (não passa pelo servidor): diz para quem assiste por que a imagem caiu
    try { c.info = pc.createDataChannel('info', { negotiated: true, id: 7, ordered: false, maxRetransmits: 0 }); } catch { c.info = null; }
    const mime = await codecPara(dec); // formato que a sua placa manda e a placa de quem assiste toca
    c.codecPedido = mime ? nomeCodec(mime) : '';
    aplicarCodec(pc, mime);
    if (S.out.get(vid) !== c) return;
    pc.onicecandidate = (e) => {
      if (e.candidate) sinal(vid, { k: 'ice', to: 'viewer', sess: c.sess, c: e.candidate.toJSON() });
    };
    pc.onconnectionstatechange = () => {
      if (S.out.get(vid) !== c) return;
      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') fecharOut(vid);
      else atualizarTile(S.myId);
    };
    const oferta = await pc.createOffer();
    await pc.setLocalDescription(oferta);
    sinal(vid, { k: 'offer', sess: c.sess, sdp: pc.localDescription.toJSON() });
  }

  // ----- Repetidor (SFU da Cloudflare) -----
  // Com o repetidor ligado (pelo admin) e 2 ou mais pessoas assistindo, quem transmite manda o vídeo
  // uma vez só para a Cloudflare, que repassa para cada um. A conexão com o repetidor fica em
  // S.out como mais uma "pessoa" (SFU_ID): o orçamento, a qualidade e as medições valem para ela.
  // Se o repetidor falhar, todo mundo volta para o direto por 2 min.
  function deveUsarSfu(vid) {
    if (!S.sfu || Date.now() < SFUX.pausa) return false;
    if (S.out.has(SFU_ID)) return true;
    const pessoas = new Set([...S.out.keys()].filter((id) => id !== SFU_ID && !SFUX.diretos.has(id)));
    for (const v of S.sfuVer) pessoas.add(v);
    pessoas.add(vid);
    return pessoas.size >= 2;
  }
  async function entrarNoSfu(vid) {
    const ok = await garantirPublicacao();
    if (!ok || !S.live) return false;
    const mandar = (v) => {
      if (S.out.has(v)) fecharOut(v);
      S.sfuVer.add(v);
      sinal(v, { k: 'sfu', sess: SFUX.sess });
    };
    mandar(vid);
    // quem ainda está no direto (e não pediu o direto) passa para o repetidor também
    for (const v of [...S.out.keys()]) if (v !== SFU_ID && !SFUX.diretos.has(v)) mandar(v);
    atualizarTile(S.myId);
    return true;
  }
  function garantirPublicacao() {
    const atual = S.out.get(SFU_ID);
    if (atual && atual.pronto) return Promise.resolve(true);
    if (SFUX.publicando) return SFUX.publicando;
    SFUX.publicando = (async () => {
      const pc = new RTCPeerConnection({ iceServers: S.iceServers, bundlePolicy: 'max-bundle' });
      const c = { pc, pending: [], sess: Math.random().toString(36).slice(2, 10), desde: Date.now(), sfu: true, info: null, pronto: false };
      S.out.set(SFU_ID, c);
      const fonte = S.sendStream || S.localStream;
      for (const t of fonte.getTracks()) pc.addTransceiver(t, { direction: 'sendonly', streams: [fonte] });
      const mime = await codecPara({ 'H.264': 'processador', VP9: 'processador' }); // quem assiste pelo repetidor toca qualquer um
      c.codecPedido = mime ? nomeCodec(mime) : '';
      aplicarCodec(pc, mime);
      pc.onconnectionstatechange = () => {
        if (S.out.get(SFU_ID) !== c) return;
        if (pc.connectionState === 'failed' || pc.connectionState === 'closed') caiuSfu();
        else atualizarTile(S.myId);
      };
      await pc.setLocalDescription(await pc.createOffer());
      const tracks = pc.getTransceivers().map((tr, i) => ({ mid: tr.mid, trackName: `${tr.sender.track.kind}-${c.sess}-${i}` }));
      const r = await api('sfu', { acao: 'publicar', sdp: pc.localDescription.toJSON(), tracks });
      if (S.out.get(SFU_ID) !== c) return false;
      const kbps = Math.round(Math.min(orcamentoTotal(), 8e6) / 1000);
      try {
        await pc.setRemoteDescription({ type: 'answer', sdp: partidaForte(r.sdp.sdp, kbps) });
      } catch {
        await pc.setRemoteDescription(r.sdp);
      }
      // espera conectar (até 12 s) antes de mandar quem assiste puxar
      for (let i = 0; i < 60 && pc.connectionState !== 'connected'; i++) {
        if (S.out.get(SFU_ID) !== c || pc.connectionState === 'failed') return false;
        await esperar(200);
      }
      if (pc.connectionState !== 'connected') throw new Error('não conectou');
      c.pronto = true;
      SFUX.sess = c.sess;
      aplicarOrcamento();
      return true;
    })().catch((e) => {
      console.warn('Repetidor: não deu para publicar', e);
      if (S.out.has(SFU_ID)) fecharOut(SFU_ID);
      SFUX.pausa = Date.now() + 120e3;
      return false;
    }).finally(() => { SFUX.publicando = null; });
    return SFUX.publicando;
  }
  function caiuSfu() {
    SFUX.pausa = Date.now() + 120e3;
    reiniciarSaida(SFU_ID);
  }
  // refaz a conexão de uma pessoa (ou de todo mundo do repetidor): quem assiste pede de novo
  function reiniciarSaida(vid) {
    if (vid !== SFU_ID) {
      fecharOut(vid);
      sinal(vid, { k: 'restart' });
      return;
    }
    fecharOut(SFU_ID);
    const quem = [...S.sfuVer];
    S.sfuVer.clear();
    for (const v of quem) sinal(v, { k: 'restart' });
    atualizarTile(S.myId);
  }
  // lado de quem assiste: puxa as faixas de quem transmite pelo repetidor
  async function receberPeloSfu(sid, d) {
    if (!quemQueroAssistir().has(sid)) return;
    const c = novaInc(sid, true);
    c.sess = String(d.sess || '');
    c.gaveUp = false;
    try {
      const r = await api('sfu', { acao: 'puxar', de: sid });
      if (S.inc.get(sid) !== c) return;
      await c.pc.setRemoteDescription(r.sdp);
      await c.pc.setLocalDescription(await c.pc.createAnswer());
      await api('sfu', { acao: 'renegociar', sessionId: r.sessionId, sdp: c.pc.localDescription.toJSON() });
    } catch (e) {
      console.warn('Repetidor: não deu para assistir por ele', e);
      if (S.inc.get(sid) !== c) return;
      c.state = 'failed';
      tentarDeNovo(sid);
    }
  }

  // Partida forte: o navegador começa mandando quase nada (uns 300 kbps) e sobe devagar, então
  // os primeiros segundos (ou minutos, numa internet com oscilação) ficam pixelados. Aqui cada
  // conexão já começa perto da fatia de quem assiste; se a internet não aguentar, ele desce sozinho.
  function partidaForte(sdp, kbps) {
    const linhas = sdp.split('\r\n');
    const pts = new Set();
    let video = false;
    for (const l of linhas) {
      if (l.startsWith('m=')) video = l.startsWith('m=video');
      else if (video) {
        const m = /^a=rtpmap:(\d+) (VP8|VP9|AV1|H264)\//i.exec(l);
        if (m) pts.add(m[1]);
      }
    }
    const comFmtp = new Set();
    video = false;
    const saida = linhas.map((l) => {
      if (l.startsWith('m=')) video = l.startsWith('m=video');
      const m = video && /^a=fmtp:(\d+) /.exec(l);
      if (m && pts.has(m[1])) {
        comFmtp.add(m[1]);
        return /x-google-start-bitrate/.test(l) ? l : `${l};x-google-start-bitrate=${kbps}`;
      }
      return l;
    });
    // codecs sem linha a=fmtp (o VP8 costuma vir assim): cria uma logo depois do rtpmap
    return saida.flatMap((l) => {
      const m = /^a=rtpmap:(\d+) /.exec(l);
      return m && pts.has(m[1]) && !comFmtp.has(m[1]) ? [l, `a=fmtp:${m[1]} x-google-start-bitrate=${kbps}`] : [l];
    }).join('\r\n');
  }

  async function recebeuResposta(vid, d) {
    const c = S.out.get(vid);
    if (!c || d.sess !== c.sess) return;
    const kbps = Math.round(Math.min(ORC.porPessoa || fatiaPorPessoa(), 5e6) / 1000);
    try {
      await c.pc.setRemoteDescription({ type: d.sdp.type, sdp: partidaForte(d.sdp.sdp, kbps) });
    } catch {
      await c.pc.setRemoteDescription(d.sdp); // se o navegador recusar o ajuste, segue do jeito normal
    }
    const pend = c.pending;
    c.pending = [];
    for (const p of pend) c.pc.addIceCandidate(p.c).catch(() => {});
    aplicarOrcamento(); // uma pessoa a mais: refaz as fatias
  }

  function iceComoTransmissor(vid, d) {
    const c = S.out.get(vid);
    if (!c || d.sess !== c.sess) return;
    if (c.pc.remoteDescription) c.pc.addIceCandidate(d.c).catch(() => {});
    else c.pending.push(d);
  }

  // --- lado de quem assiste ---
  async function recebeuOferta(sid, d) {
    if (!quemQueroAssistir().has(sid)) return;
    let c = S.inc.get(sid);
    if (!c || c.pc.remoteDescription || c.pc.signalingState !== 'stable') c = novaInc(sid);
    c.sess = d.sess;
    c.gaveUp = false;
    await c.pc.setRemoteDescription(d.sdp);
    const pend = c.pending.filter((p) => p.sess === c.sess);
    c.pending = [];
    for (const p of pend) c.pc.addIceCandidate(p.c).catch(() => {});
    const resposta = await c.pc.createAnswer();
    await c.pc.setLocalDescription(resposta);
    sinal(sid, { k: 'answer', sess: c.sess, sdp: c.pc.localDescription.toJSON() });
  }

  function iceComoEspectador(sid, d) {
    const c = S.inc.get(sid);
    if (!c) return;
    if (d.sess === c.sess && c.pc.remoteDescription) c.pc.addIceCandidate(d.c).catch(() => {});
    else {
      c.pending.push(d);
      if (c.pending.length > 200) c.pending.shift();
    }
  }

  // ================= Reações: emotes que sobem flutuando na transmissão =================
  // Desenhos próprios (SVG), cada um com uma animação curtinha. Cada clique solta um emote que
  // sobe e some em 2 segundos, para todo mundo da sala que está vendo aquela transmissão. Sem som.
  const ROSTO_EMO = '<circle cx="32" cy="33" r="27" fill="url(#emoRosto)" stroke="#c88400" stroke-width="1.4"/><ellipse cx="30" cy="16.5" rx="15" ry="6.5" fill="#fff" opacity=".5"/>';
  const GOTA_EMO = '<path d="M0 -3.5C1.8 -1 2.8 .8 2.8 2.2C2.8 3.9 1.5 5 0 5C-1.5 5 -2.8 3.9 -2.8 2.2C-2.8 .8 -1.8 -1 0 -3.5z" fill="url(#emoAgua)"/><circle cx="-.9" cy="2" r=".8" fill="#fff" opacity=".85"/>';
  const CORACAO_EMO = '<path d="M0 6C-3 3.5 -8 .5 -8 -3C-8 -6 -5.5 -7.5 -3.5 -7.5C-1.8 -7.5 -.6 -6.5 0 -5.3C.6 -6.5 1.8 -7.5 3.5 -7.5C5.5 -7.5 8 -6 8 -3C8 .5 3 3.5 0 6z" fill="url(#emoCoracao)" stroke="#b80d35" stroke-width=".8"/><ellipse cx="-3.6" cy="-4" rx="1.9" ry="1.2" fill="#fff" opacity=".75"/>';
  const svgEmo = (miolo) => `<svg viewBox="0 0 64 64" overflow="visible" aria-hidden="true">${miolo}</svg>`;
  const EMOTES = [
    {
      id: 'chorando', nome: 'Chorando',
      svg: svgEmo(`${ROSTO_EMO}
        <path d="M17 24.5q4.5 -1 9 -4.5M47 24.5q-4.5 -1 -9 -4.5" stroke="#6b3a00" stroke-width="2.6" stroke-linecap="round" fill="none"/>
        <path d="M17 30q5.5 -5 11 0M47 30q-5.5 -5 -11 0" stroke="#5a3200" stroke-width="3" stroke-linecap="round" fill="none"/>
        <g class="emo-soluco"><ellipse cx="32" cy="46" rx="8" ry="6.5" fill="#6b2b12"/><ellipse cx="32" cy="50" rx="5" ry="2.6" fill="#ff7a8a"/></g>
        <path d="M19.5 31C15 38 17 47 11 58M44.5 31C49 38 47 47 53 58" stroke="#2a9be8" stroke-width="7.5" stroke-linecap="round" fill="none" opacity=".35"/>
        <path d="M19.5 31C15 38 17 47 11 58M44.5 31C49 38 47 47 53 58" stroke="url(#emoAgua)" stroke-width="5.5" stroke-linecap="round" fill="none"/>
        <path class="emo-rio" d="M19.5 31C15 38 17 47 11 58M44.5 31C49 38 47 47 53 58" stroke="#f2fdff" stroke-width="2" stroke-linecap="round" fill="none" stroke-dasharray="3 7"/>
        <g class="emo-gota"><g transform="translate(11 59)">${GOTA_EMO}</g></g>
        <g class="emo-gota d2"><g transform="translate(53 59)">${GOTA_EMO}</g></g>`),
    },
    {
      id: 'apaixonado', nome: 'Apaixonado',
      svg: svgEmo(`${ROSTO_EMO}
        <ellipse cx="14.5" cy="40.5" rx="5" ry="3" fill="#ff6f9c" opacity=".5"/><ellipse cx="49.5" cy="40.5" rx="5" ry="3" fill="#ff6f9c" opacity=".5"/>
        <path d="M19 39q13 15 26 0q-13 4 -26 0z" fill="#6b2b12"/>
        <path d="M20.5 39.8q11.5 3.2 23 0l-1.2 2.6q-10.3 2.6 -20.6 0z" fill="#fff"/>
        <g class="emo-coracao"><g transform="translate(21.5 27)">${CORACAO_EMO}</g></g>
        <g class="emo-coracao d2"><g transform="translate(42.5 27)">${CORACAO_EMO}</g></g>`),
    },
    {
      id: 'fogo', nome: 'Fogo',
      svg: svgEmo(`<g class="emo-chama-fora"><path d="M32 3C35 12 47 17 48.5 33C49.5 47 42 60 32 60C21.5 60 15 50 15.5 39C16 30 21 25 23.5 17C26.5 22 27.5 26 30.5 27.5C29.5 19 29 10 32 3z" fill="url(#emoFogoFora)" stroke="#d83a00" stroke-width="1"/></g>
        <g class="emo-chama-meio"><path d="M32.5 24C35.5 31 42 35 42 45C42 53.5 37.5 59 32 59C26.5 59 22 54 22 47C22 41 26 37.5 27.5 32C29.5 36 31 37.5 32.5 38.5C31.5 33 31.5 28 32.5 24z" fill="url(#emoFogoDentro)"/></g>
        <g class="emo-chama-centro"><path d="M32 42C34.5 45.5 37 48 37 52C37 55.5 34.8 58 32 58C29.2 58 27 55.5 27 52C27 48.5 29.5 46 32 42z" fill="#fffbe6"/></g>
        <ellipse cx="25.5" cy="33" rx="2.6" ry="7" fill="#fff" opacity=".28" transform="rotate(18 25.5 33)"/>
        <circle class="emo-faisca" cx="21" cy="24" r="2.4" fill="#ffd54a"/><circle class="emo-faisca d2" cx="44" cy="19" r="2.1" fill="#ffb300"/><circle class="emo-faisca d3" cx="34" cy="8" r="1.7" fill="#ffe57a"/>`),
    },
    {
      id: 'berinjela', nome: 'Berinjela',
      svg: svgEmo(`<path d="M19 19C27 12 39 16 47 28C55 40 57 52 50.5 55.5C44 59 33.5 52.5 25.5 42.5C17.5 32.5 12.5 25.5 19 19z" fill="url(#emoBerinjela)" stroke="#3a1072" stroke-width="1.2"/>
        <path d="M23 20.5C29 17 37 20 43 28" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".55"/>
        <path d="M13.5 11.5C11.5 8 9.5 6 6.5 4.5" stroke="#2e7d32" stroke-width="3.2" stroke-linecap="round" fill="none"/>
        <path d="M11 12C16 8 24 9 27.5 14.5L22 14.5L24.5 20.5L18.5 17.5L17 23.5L13.5 17.5L8 20L11.5 14.5z" fill="#43a047" stroke="#2e7d32" stroke-width="1" stroke-linejoin="round"/>
        <g class="emo-pingo"><g transform="translate(28 16)">${GOTA_EMO}</g></g>
        <g class="emo-pingo d2"><g transform="translate(28 16)">${GOTA_EMO}</g></g>
        <g class="emo-pingo d3"><g transform="translate(28 16)">${GOTA_EMO}</g></g>`),
    },
    {
      id: 'risada', nome: 'Gargalhando',
      svg: svgEmo(`<g class="emo-gargalha">${ROSTO_EMO}
        <path d="M17 22.5l9.5 5l-9.5 5M47 22.5l-9.5 5l9.5 5" stroke="#5a3200" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <g class="emo-boca"><path d="M15.5 37.5q16.5 2.5 33 0q-1.5 19.5 -16.5 19.5q-15 0 -16.5 -19.5z" fill="#6b2b12"/>
          <path d="M16.6 38.4q15.4 2.3 30.8 0l-.8 4q-14.6 2 -29.2 0z" fill="#fff"/><ellipse cx="32" cy="51.5" rx="7.5" ry="4" fill="#ff6f6f"/></g>
        <g class="emo-alegria-e"><g transform="translate(11 31) rotate(50) scale(1.3)">${GOTA_EMO}</g></g>
        <g class="emo-alegria-d"><g transform="translate(53 31) rotate(-50) scale(1.3)">${GOTA_EMO}</g></g></g>`),
    },
  ];
  // gradientes dos emotes, uma vez só na página
  function montarDefsDosEmotes() {
    if (document.getElementById('emoDefs')) return;
    const d = document.createElement('div');
    d.innerHTML = `<svg id="emoDefs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
      <radialGradient id="emoRosto" cx=".38" cy=".3" r=".78"><stop offset="0" stop-color="#fff6b8"/><stop offset=".45" stop-color="#ffd84a"/><stop offset="1" stop-color="#f6a800"/></radialGradient>
      <linearGradient id="emoAgua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8f2ff"/><stop offset="1" stop-color="#2fa8f5"/></linearGradient>
      <linearGradient id="emoCoracao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7d98"/><stop offset="1" stop-color="#e3133c"/></linearGradient>
      <linearGradient id="emoFogoFora" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff3d00"/><stop offset=".6" stop-color="#ff7a1a"/><stop offset="1" stop-color="#ffb347"/></linearGradient>
      <linearGradient id="emoFogoDentro" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffb300"/><stop offset="1" stop-color="#ffe57a"/></linearGradient>
      <radialGradient id="emoBerinjela" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#c29bff"/><stop offset=".45" stop-color="#7e3bd6"/><stop offset="1" stop-color="#4a1890"/></radialGradient>
      <linearGradient id="stVerde" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a6ec72"/><stop offset=".55" stop-color="#6fcd3e"/><stop offset="1" stop-color="#43a024"/></linearGradient>
  <linearGradient id="stAzul" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fdcff"/><stop offset=".55" stop-color="#3db3f0"/><stop offset="1" stop-color="#1c86cf"/></linearGradient>
  <linearGradient id="stRosa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc0d6"/><stop offset=".5" stop-color="#ff86ac"/><stop offset="1" stop-color="#ef5a8d"/></linearGradient>
  <linearGradient id="stFolha" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b6f07c"/><stop offset="1" stop-color="#3f9a22"/></linearGradient>
  <radialGradient id="stBolha" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".5" stop-color="#bfeaff" stop-opacity=".5"/><stop offset="1" stop-color="#6cc6f5" stop-opacity=".35"/></radialGradient>
  <radialGradient id="stBola" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#ff8a1c"/></radialGradient>
    </defs></svg>`;
    document.body.appendChild(d.firstElementChild);
  }
  montarDefsDosEmotes();
  // Cada um escolhe se os emotes dos outros aparecem na sua tela (o olho no fim da barra)
  let VER_EMOTES = salvo.verEmotes !== false;
  // ----- Modo leve: menos trabalho para o computador (para quem joga e conversa ao mesmo tempo) -----
  // Sem animações, sem o desfoque de vidro, sem emotes voando, sem cartões por cima do jogo e
  // com o indicador de quem está falando conferido menos vezes.
  let MODO_LEVE = salvo.modoLeve === true;
  // ---------- Fundo da tela (Aparência) ----------
  // Foto ou GIF de até 3 MB atrás do chat e dos painéis. Só quem escolheu vê; fica guardado neste
  // aparelho (IndexedDB), não vai para o servidor. Trocar grava por cima: o anterior não fica.
  const FUNDO = { url: '', urlParado: '', tam: null }; // tam: largura e altura da imagem (para arrastar no enquadramento)
  const alfaDoPainel = () => (Number.isFinite(salvo.fundoAlfa) ? Math.min(90, Math.max(15, salvo.fundoAlfa)) : 50);
  function guardaDoFundo(op, valor) {
    return new Promise((ok, erro) => {
      const r = indexedDB.open('caras-fundo', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('fundo');
      r.onerror = () => erro(r.error);
      r.onsuccess = () => {
        const db = r.result;
        const tx = db.transaction('fundo', op === 'ler' ? 'readonly' : 'readwrite');
        const st = tx.objectStore('fundo');
        const q = op === 'ler' ? st.get('atual') : op === 'apagar' ? st.delete('atual') : st.put(valor, 'atual');
        tx.oncomplete = () => { db.close(); ok(q.result); };
        tx.onerror = tx.onabort = () => { db.close(); erro(tx.error || new Error('Não consegui guardar o fundo neste aparelho.')); };
      };
    });
  }
  function mostrarFundoDaTela() {
    let el = document.getElementById('fundoTela');
    const url = MODO_LEVE && FUNDO.urlParado ? FUNDO.urlParado : FUNDO.url; // GIF parado no modo leve
    document.body.classList.toggle('com-fundo', !!url);
    document.documentElement.style.setProperty('--painel-alfa', `${alfaDoPainel()}%`);
    if (!url) { el?.remove(); return; }
    if (!el) {
      el = document.createElement('div');
      el.id = 'fundoTela';
      el.setAttribute('aria-hidden', 'true');
      document.body.prepend(el);
    }
    if (!el.firstChild) el.innerHTML = '<i class="ft-borrado"></i><i class="ft-img"></i>';
    el.classList.add('fundo-camadas');
    el.style.setProperty('--ft-url', `url("${url}")`);
    pintarAjuste(el, salvo.fundoAjuste); // enquadramento escolhido em Aparência (só neste aparelho)
  }
  async function carregarFundoDaTela() {
    let x = null;
    try { x = await guardaDoFundo('ler'); } catch { x = null; }
    for (const u of [FUNDO.url, FUNDO.urlParado]) if (u) URL.revokeObjectURL(u);
    FUNDO.url = x?.imagem ? URL.createObjectURL(x.imagem) : '';
    FUNDO.urlParado = x?.parado ? URL.createObjectURL(x.parado) : '';
    FUNDO.tam = null;
    if (FUNDO.url) {
      const img = new Image();
      img.onload = () => { FUNDO.tam = { w: img.naturalWidth, h: img.naturalHeight }; };
      img.src = FUNDO.url;
    }
    mostrarFundoDaTela();
    atualizarVidro(); // com fundo, os painéis ficam sem o vidro desfocado
  }
  // cores da interface a partir da imagem: a mais viva vira a principal, a média vira a do fundo
  async function paletaDaImagem(blob) {
    let bmp;
    try { bmp = await createImageBitmap(blob); } catch { throw new Error('Não consegui abrir essa imagem. Use PNG, JPG, WebP ou GIF.'); }
    const cv = document.createElement('canvas');
    cv.width = 24;
    cv.height = 24;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    cx.drawImage(bmp, 0, 0, 24, 24);
    bmp.close?.();
    const d = cx.getImageData(0, 0, 24, 24).data;
    const t = [0, 0, 0];
    let viva = null;
    let nota = -1;
    for (let i = 0; i < d.length; i += 4) {
      const c = [d[i], d[i + 1], d[i + 2]];
      t[0] += c[0]; t[1] += c[1]; t[2] += c[2];
      const mx = Math.max(...c);
      const mn = Math.min(...c);
      const n = (mx - mn) * (1 - Math.abs((mx + mn) / 510 - 0.5)); // colorida e nem clara nem escura demais
      if (n > nota) { nota = n; viva = c; }
    }
    const qtd = d.length / 4;
    const media = t.map((v) => v / qtd);
    const hex = (c) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
    const luz = (0.2126 * media[0] + 0.7152 * media[1] + 0.0722 * media[2]) / 255;
    return { principal: hex(nota > 40 ? viva : media), destaque: hex(media), modo: luz < 0.5 ? 'escuro' : 'claro' };
  }
  async function quadroParado(blob) {
    const bmp = await createImageBitmap(blob);
    const s = Math.min(1, 1920 / Math.max(bmp.width, bmp.height));
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(bmp.width * s));
    cv.height = Math.max(1, Math.round(bmp.height * s));
    cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
    bmp.close?.();
    return new Promise((ok) => cv.toBlob(ok, 'image/webp', 0.85));
  }
  carregarFundoDaTela();

  function aplicarModoLeve() {
    document.body.classList.toggle('leve', MODO_LEVE);
    mostrarFundoDaTela();
    setTimeout(atualizarVidro, 0); // o vidro pronto não é usado no modo leve
    if (MODO_LEVE) for (const el of document.querySelectorAll('.emote-voa')) el.remove();
  }
  aplicarModoLeve();
  const textoVerEmotes = () => (VER_EMOTES ? 'Esconder os emotes dos outros na sua tela' : 'Mostrar os emotes dos outros na sua tela');
  const barraDeReacoes = () => `<div class="t-reacoes" role="group" aria-label="Reações">${EMOTES.map((x, i) =>
    `<button type="button" class="t-reacao" data-act="emote" data-emote="${i}" title="${x.nome}" aria-label="Reagir: ${x.nome}">${x.svg}</button>`).join('')}
    <span class="t-reacoes-sep" aria-hidden="true"></span>
    <button type="button" class="t-ver-emotes${VER_EMOTES ? '' : ' desligado'}" data-act="ver-emotes" title="${textoVerEmotes()}" aria-label="${textoVerEmotes()}" aria-pressed="${!VER_EMOTES}">${icon(VER_EMOTES ? 'olho' : 'olhoOff')}</button></div>`;
  function alternarVerEmotes() {
    VER_EMOTES = !VER_EMOTES;
    salvar({ verEmotes: VER_EMOTES });
    for (const b of document.querySelectorAll('.t-ver-emotes')) {
      b.innerHTML = icon(VER_EMOTES ? 'olho' : 'olhoOff');
      b.classList.toggle('desligado', !VER_EMOTES);
      b.title = textoVerEmotes();
      b.setAttribute('aria-label', b.title);
      b.setAttribute('aria-pressed', String(!VER_EMOTES));
    }
    if (!VER_EMOTES) for (const e of document.querySelectorAll('.t-emotes .emote-voa:not(.meu)')) e.remove();
    toast(VER_EMOTES ? 'Os emotes de todo mundo voltam a aparecer na sua tela.' : 'Os emotes dos outros não aparecem mais na sua tela. Os que você mandar continuam aparecendo para todo mundo.', 6000);
  }

  // ================= Boas-vindas: adesivos das telinhas acenando =================
  // Três personagens no estilo da logo (tela arredondada, brilho de vidro, contorno de adesivo),
  // desenhados aqui mesmo (SVG animado, fundo transparente). Quem entra pela primeira vez ganha
  // uma mensagem no #geral com um deles e uma das três frases.
  const BRACO = (d, cor) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${cor}" stroke-width="7" stroke-linecap="round"/>`;
  const MAO = (x, y, cor) => `<circle cx="${x}" cy="${y}" r="7.5" fill="#fff"/><circle cx="${x}" cy="${y}" r="5.4" fill="${cor}"/><circle cx="${x - 1.6}" cy="${y - 1.8}" r="1.7" fill="#fff" opacity=".7"/>`;
  const PE = (x, cor) => `<ellipse cx="${x}" cy="101" rx="9" ry="6" fill="#fff"/><ellipse cx="${x}" cy="101" rx="6.6" ry="4" fill="${cor}"/>`;
  const SOMBRA = '<ellipse class="st-sombra" cx="60" cy="109" rx="27" ry="4.5" fill="#0b2a43" opacity=".16"/>';
  const BRILHO = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-7q1.2 5.8 7 7q-5.8 1.2-7 7q-1.2-5.8-7-7q5.8-1.2 7-7z" fill="#fff3a6" stroke="#f2b705" stroke-width="1" stroke-linejoin="round"/>`;
  const STICKERS = [
    // 1. Verdinha (a tela verde da logo): pisca o olho e acena, com brilhinhos
    `<svg class="sticker st-verde" viewBox="0 0 120 120" aria-hidden="true">${SOMBRA}
      <g class="st-corpo">
        ${PE(48, '#3f9a22')}${PE(72, '#3f9a22')}
        <g>${BRACO('M30 66q-9 6-8 17', '#4aa82a')}${MAO(22, 84, '#6fcd3e')}</g>
        <rect x="26" y="32" width="68" height="60" rx="16" fill="url(#stVerde)" stroke="#fff" stroke-width="4.5"/>
        <path d="M28.5 46a14 14 0 0 1 14-12h35a14 14 0 0 1 14 12v3q-31.5 9-63 0z" fill="#fff" opacity=".55"/>
        <ellipse cx="38" cy="73" rx="5.5" ry="3.4" fill="#ffc2d6" opacity=".8"/><ellipse cx="82" cy="73" rx="5.5" ry="3.4" fill="#ffc2d6" opacity=".8"/>
        <circle class="st-olho" cx="47" cy="62" r="4" fill="#0b2a43"/>
        <g class="st-pisca"><circle class="st-aberto" cx="73" cy="62" r="4" fill="#0b2a43"/><path class="st-fechado" d="M68.5 63q4.5-4 9 0" fill="none" stroke="#0b2a43" stroke-width="3.6" stroke-linecap="round"/></g>
        <path d="M48 74q12 10 24 0" fill="none" stroke="#0b2a43" stroke-width="3.6" stroke-linecap="round"/>
        <g class="st-aceno" style="transform-origin: 90px 64px">${BRACO('M90 64q12-6 14-20', '#4aa82a')}${MAO(104, 43, '#6fcd3e')}</g>
      </g>
      <g class="st-brilho">${BRILHO(104, 22)}</g><g class="st-brilho d2">${BRILHO(16, 40, .7)}</g>
    </svg>`,
    // 2. Azulzinho com anteninha: sorriso de olhos fechados e bolhas subindo
    `<svg class="sticker st-azul" viewBox="0 0 120 120" aria-hidden="true">${SOMBRA}
      <circle class="st-bolha" cx="16" cy="88" r="5" fill="url(#stBolha)" stroke="#fff" stroke-width="1"/>
      <circle class="st-bolha d2" cx="104" cy="92" r="4" fill="url(#stBolha)" stroke="#fff" stroke-width="1"/>
      <circle class="st-bolha d3" cx="98" cy="70" r="3" fill="url(#stBolha)" stroke="#fff" stroke-width="1"/>
      <g class="st-corpo">
        ${PE(46, '#1a74b5')}${PE(74, '#1a74b5')}
        <g class="st-antena" style="transform-origin: 62px 36px"><path d="M62 36q2-12 8-18" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M62 36q2-12 8-18" fill="none" stroke="#2a85c9" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="71" cy="16" r="7" fill="#fff"/><circle cx="71" cy="16" r="5.2" fill="url(#stBola)"/><circle cx="69.4" cy="14.2" r="1.6" fill="#fff"/></g>
        <g>${BRACO('M92 68q9 5 9 16', '#2a85c9')}${MAO(101, 85, '#3db3f0')}</g>
        <rect x="22" y="36" width="76" height="56" rx="16" fill="url(#stAzul)" stroke="#fff" stroke-width="4.5"/>
        <path d="M24.5 50a14 14 0 0 1 14-12h43a14 14 0 0 1 14 12v3q-35.5 9-71 0z" fill="#fff" opacity=".55"/>
        <ellipse cx="36" cy="76" rx="5.5" ry="3.4" fill="#ffc2d6" opacity=".8"/><ellipse cx="84" cy="76" rx="5.5" ry="3.4" fill="#ffc2d6" opacity=".8"/>
        <path d="M41 66q5-6 10 0M69 66q5-6 10 0" fill="none" stroke="#0b2a43" stroke-width="3.6" stroke-linecap="round"/>
        <path class="st-boca" d="M49 74h22q0 12-11 12t-11-12z" fill="#0b2a43"/><path d="M53.5 82q6.5 4 13 0q-1.5 4-6.5 4t-6.5-4z" fill="#ff7a8a"/>
        <g class="st-aceno" style="transform-origin: 28px 68px">${BRACO('M28 68q-12-5-15-19', '#2a85c9')}${MAO(13, 48, '#3db3f0')}</g>
      </g>
    </svg>`,
    // 3. Rosinha com brotinho: dá pulinhos, acena e solta coraçõezinhos
    `<svg class="sticker st-rosa" viewBox="0 0 120 120" aria-hidden="true">${SOMBRA}
      <g transform="translate(18 64)"><path class="st-coracao" d="M0 4.5C-2.2 2.7 -6 .4 -6 -2.3C-6 -4.5 -4.2 -5.7 -2.6 -5.7C-1.3 -5.7 -.4 -4.9 0 -4C.4 -4.9 1.3 -5.7 2.6 -5.7C4.2 -5.7 6 -4.5 6 -2.3C6 .4 2.2 2.7 0 4.5z" fill="#ff5c8a" stroke="#fff" stroke-width="1.2"/></g>
      <g transform="translate(101 42) scale(.8)"><path class="st-coracao d2" d="M0 4.5C-2.2 2.7 -6 .4 -6 -2.3C-6 -4.5 -4.2 -5.7 -2.6 -5.7C-1.3 -5.7 -.4 -4.9 0 -4C.4 -4.9 1.3 -5.7 2.6 -5.7C4.2 -5.7 6 -4.5 6 -2.3C6 .4 2.2 2.7 0 4.5z" fill="#ff5c8a" stroke="#fff" stroke-width="1.2"/></g>
      <g class="st-pulo">
        ${PE(50, '#e0457c')}${PE(70, '#e0457c')}
        <g class="st-broto" style="transform-origin: 60px 25px"><path d="M60 26q0-8 0-10" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M60 26q0-8 0-10" stroke="#3f9a22" stroke-width="3" stroke-linecap="round"/>
          <path d="M60 17q-4-9-14-8q1 9 14 8z" fill="url(#stFolha)" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><path d="M60 15q5-9 14-6q-2 9-14 6z" fill="url(#stFolha)" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></g>
        <g>${BRACO('M34 66q-9 6-9 16', '#e0457c')}${MAO(25, 83, '#ff7fa6')}</g>
        <rect x="32" y="24" width="56" height="70" rx="16" fill="url(#stRosa)" stroke="#fff" stroke-width="4.5"/>
        <path d="M34.5 38a14 14 0 0 1 14-12h23a14 14 0 0 1 14 12v3q-25.5 8-51 0z" fill="#fff" opacity=".55"/>
        <ellipse cx="42" cy="70" rx="5" ry="3.2" fill="#ff3d7f" opacity=".35"/><ellipse cx="78" cy="70" rx="5" ry="3.2" fill="#ff3d7f" opacity=".35"/>
        <g class="st-olhos"><circle cx="49" cy="59" r="5.2" fill="#0b2a43"/><circle cx="71" cy="59" r="5.2" fill="#0b2a43"/><circle cx="50.8" cy="57.2" r="1.8" fill="#fff"/><circle cx="72.8" cy="57.2" r="1.8" fill="#fff"/></g>
        <path d="M53 69q7 7 14 0" fill="none" stroke="#0b2a43" stroke-width="3.6" stroke-linecap="round"/>
        <g class="st-aceno" style="transform-origin: 86px 64px">${BRACO('M86 64q12-4 15-18', '#e0457c')}${MAO(101, 45, '#ff7fa6')}</g>
      </g>
    </svg>`,
  ];
  const FRASES_BOAS_VINDAS = [
    (n) => `Que bom te ver por aqui, ${n}!`,
    (n) => `Olha só quem chegou: ${n}! Fica à vontade.`,
    (n) => `${n} acabou de chegar. Puxa uma cadeira!`,
  ];

  const REACAO = { cliques: [] };
  function soltarEmote(sid, e, x, meu = false) {
    if (MODO_LEVE) return;
    const t = S.tiles.get(sid);
    if (!t || !EMOTES[e]) return;
    const camada = t.el.querySelector('.t-emotes');
    if (camada.childElementCount >= 30) camada.firstElementChild.remove(); // não deixa acumular
    const h = t.el.clientHeight || 300;
    const sorteio = (min, max) => min + Math.random() * (max - min);
    // cada um nasce num ponto diferente da parte de baixo, com tamanho, subida e balanço um pouco diferentes
    const tam = Math.round(Math.max(40, Math.min(92, h * 0.14)) * sorteio(0.8, 1.2));
    const el = document.createElement('div');
    el.className = `emote-voa emo-${EMOTES[e].id}${meu ? ' meu' : ''}`;
    el.style.cssText = `left:${(x * 100).toFixed(1)}%;bottom:${sorteio(2, 22).toFixed(1)}%;--tam:${tam}px`
      + `;--sobe:${Math.round(h * sorteio(0.45, 0.72))}px;--dx:${Math.round(sorteio(-0.9, 0.9) * tam)}px`
      + `;--gira:${sorteio(-14, 14).toFixed(1)}deg`;
    const lado = Math.random() < 0.5 ? -1 : 1;
    el.innerHTML = `<div class="ginga" style="--amp:${(lado * sorteio(6, 14)).toFixed(1)}%;--rot:${(lado * sorteio(5, 11)).toFixed(1)}deg`
      + `;animation-duration:${sorteio(0.55, 0.85).toFixed(2)}s;animation-delay:-${sorteio(0, 0.8).toFixed(2)}s">${EMOTES[e].svg}</div>`;
    camada.appendChild(el);
    setTimeout(() => el.remove(), 2100);
  }
  function reagir(sid, e) {
    if (!EMOTES[e]) return;
    const agora = Date.now();
    REACAO.cliques = REACAO.cliques.filter((t) => agora - t < 1000);
    if (REACAO.cliques.length >= 6) return; // no máximo 6 por segundo
    REACAO.cliques.push(agora);
    const x = Math.round((0.1 + Math.random() * 0.8) * 1000) / 1000;
    soltarEmote(sid, e, x, true); // o seu sempre aparece para você (mostra que foi)
    api('emote', { sid, e, x }).catch((err) => {
      if (/silenciad/i.test(err.message) && agora - (REACAO.avisou || 0) > 5000) { REACAO.avisou = agora; toast(err.message); }
    });
  }
  function onEmote(m) {
    if (!VER_EMOTES) return; // escolheu não ver os emotes dos outros
    if (typeof m.sid !== 'string' || !Number.isInteger(m.e) || !EMOTES[m.e]) return;
    soltarEmote(m.sid, m.e, Math.min(0.9, Math.max(0.1, Number(m.x) || 0.5)));
  }

  // ================= Qualidade da transmissão =================
  // 1) Formato do vídeo: o padrão do navegador é o VP8, que pixela bastante em jogo quando a
  //    internet aperta. Se o computador de quem transmite codifica vídeo na placa (AV1, VP9 ou
  //    H.264 "por hardware"), usa esse: imagem melhor com a mesma internet e sem pesar no jogo.
  //    Quem assiste escolhe o primeiro da lista que ele sabe mostrar, então nunca quebra.
  // 2) Medição a cada 3 s: resolução, quadros por segundo e o que está limitando (internet ou
  //    processador). Aparece na tela e vira um resumo no painel de admin quando a transmissão acaba.
  const CODEC = { promessa: null, escolha: null, testes: {} };
  // O H.264 só responde direito com os parâmetros completos (perfil básico e perfil alto)
  const CANDIDATOS_CODEC = [
    ['AV1', 'video/AV1', 'video/AV1'],
    ['VP9', 'video/VP9', 'video/VP9'],
    ['H.264', 'video/H264', 'video/H264;level-asymmetry-allowed=1;packetization-mode=1;profile-level-id=42e01f'],
    ['H.264', 'video/H264', 'video/H264;level-asymmetry-allowed=1;packetization-mode=1;profile-level-id=640c1f'],
    ['H.264', 'video/H264', 'video/H264'],
  ];
  function escolherCodec() {
    if (salvo.codecSemPlaca === true) CODEC.semPlaca = true; // a placa já deu problema neste computador
    if (CODEC.semPlaca) return (CODEC.promessa ||= Promise.resolve(null));
    CODEC.promessa ||= (async () => {
      const caps = typeof RTCRtpSender !== 'undefined' ? RTCRtpSender.getCapabilities?.('video') : null;
      if (!caps?.codecs?.length || !navigator.mediaCapabilities?.encodingInfo) return null;
      const nota = { 'pela placa': 3, 'pelo processador': 2, 'não tem': 1 };
      for (const [nome, base, tipo] of CANDIDATOS_CODEC) {
        if (!caps.codecs.some((c) => c.mimeType.toLowerCase() === base.toLowerCase())) { CODEC.testes[nome] ||= 'não tem'; continue; }
        let r = null;
        try {
          r = await navigator.mediaCapabilities.encodingInfo({ type: 'webrtc', video: { contentType: tipo, width: 1920, height: 1080, bitrate: 4500000, framerate: 30 } });
        } catch { r = null; }
        const v = r?.supported ? (r.powerEfficient ? 'pela placa' : 'pelo processador') : 'não tem';
        if (!CODEC.testes[nome] || nota[v] > nota[CODEC.testes[nome]]) CODEC.testes[nome] = v;
      }
      const melhor = CANDIDATOS_CODEC.find(([nome]) => CODEC.testes[nome] === 'pela placa');
      return melhor ? melhor[1] : null;
    })().then((m) => { CODEC.escolha = m; return m; }).catch(() => null);
    return CODEC.promessa;
  }
  // O H.264 pela placa no Windows: o Chromium nem sempre avisa que a placa codifica (diz "pelo
  // processador" mesmo quando dá), então no Windows o H.264 é testado de verdade numa
  // transmissão. Se as estatísticas mostrarem que foi pela placa, fica; se não, volta para o
  // padrão. O resultado fica guardado neste computador (e é refeito quando o Chromium muda).
  const VERSAO_CHROMIUM = /Chrome\/(\d+)/.exec(navigator.userAgent)?.[1] || '';
  const H264 = {
    memoria: salvo.h264Placa && salvo.h264Placa.v === VERSAO_CHROMIUM ? salvo.h264Placa.r : '',
    testando: false,
    desde: 0,
  };
  const podeTestarH264 = () => /Windows/.test(navigator.userAgent) && !CODEC.semPlaca && CODEC.testes['H.264'] === 'pelo processador';
  function resultadoDoH264(r) {
    H264.memoria = r;
    H264.testando = false;
    salvar({ h264Placa: { v: VERSAO_CHROMIUM, r } });
    if (r === 'placa') return;
    // foi pelo processador: quem está recebendo em H.264 volta para o padrão (pisca uma vez)
    for (const [vid, c] of [...S.out]) {
      if (c.codec !== 'H264') continue;
      reiniciarSaida(vid);
    }
  }
  function aplicarCodec(pc, mime) {
    if (!mime) return;
    try {
      const tr = pc.getTransceivers().find((t) => t.sender.track?.kind === 'video');
      const caps = RTCRtpSender.getCapabilities('video');
      if (!tr?.setCodecPreferences || !caps) return;
      const eh = (c) => c.mimeType.toLowerCase() === mime.toLowerCase();
      // VP9: o perfil 0 antes do 2. H.264: o perfil alto primeiro (o "constrained baseline" vai
      // sempre pelo processador no Windows), depois o básico.
      const ordem = (c) => {
        const f = c.sdpFmtpLine || '';
        if (/profile-id=2/.test(f)) return 1;
        if (/profile-level-id=64/i.test(f)) return 0;
        if (/profile-level-id=42e0/i.test(f)) return 2;
        if (/profile-level-id=42/i.test(f)) return 1;
        return 0;
      };
      const preferidos = caps.codecs.filter(eh).sort((a, b) => ordem(a) - ordem(b));
      tr.setCodecPreferences([...preferidos, ...caps.codecs.filter((c) => !eh(c))]);
    } catch { /* fica o padrão do navegador */ }
  }
  if (navigator.mediaDevices?.getDisplayMedia) escolherCodec();

  const nomeCodec = (mime) => String(mime || '').replace(/^video\//i, '').toUpperCase();
  // O que a placa de vídeo daqui consegue tocar (sem usar o processador). Calculado uma vez.
  const DECOD = { promessa: null, ruins: new Set() }; // ruins: formatos que travaram aqui mesmo com o navegador dizendo que dava
  function decodificacao() {
    DECOD.promessa ||= (async () => {
      const r = {};
      if (!navigator.mediaCapabilities?.decodingInfo) return r;
      const nota = { placa: 3, processador: 2, nao: 1 };
      for (const [nome, , tipo] of CANDIDATOS_CODEC) {
        let x = null;
        try { x = await navigator.mediaCapabilities.decodingInfo({ type: 'webrtc', video: { contentType: tipo, width: 1920, height: 1080, bitrate: 8000000, framerate: 60 } }); } catch { x = null; }
        const v = x?.supported ? (x.powerEfficient ? 'placa' : 'processador') : 'nao';
        if (!r[nome] || nota[v] > nota[r[nome]]) r[nome] = v;
      }
      return r;
    })().catch(() => ({}));
    return DECOD.promessa;
  }
  // Para cada pessoa: primeiro um formato que as duas placas cuidam; senão, um leve que quem
  // assiste toca no processador (nunca o AV1, que pesa muito sem placa); senão, o padrão.
  async function codecPara(dec) {
    const meu = await escolherCodec();
    if (CODEC.semPlaca) return null;
    if (!dec || typeof dec !== 'object' || !Object.keys(dec).length) return meu; // página antiga de quem assiste
    let m = CANDIDATOS_CODEC.find(([nome]) => CODEC.testes[nome] === 'pela placa' && dec[nome] === 'placa');
    if (!m) m = CANDIDATOS_CODEC.find(([nome]) => nome !== 'AV1' && CODEC.testes[nome] === 'pela placa' && dec[nome] === 'processador');
    if (m) return m[1];
    // nenhum formato "pela placa" de acordo com o navegador: H.264, se ele já foi pela placa aqui
    // ou ainda não foi testado (quem assiste toca H.264 em qualquer computador)
    if (podeTestarH264() && H264.memoria !== 'processador' && (dec['H.264'] === 'placa' || dec['H.264'] === 'processador')) {
      if (!H264.memoria && !H264.testando) { H264.testando = true; H264.desde = Date.now(); }
      return 'video/H264';
    }
    return null;
  }
  const media = (soma, n) => (n ? soma / n : 0);
  const QTX = { sessao: null, avisou: false, seguidos: 0 };
  function novaSessaoEnvio() {
    return { inicio: Date.now(), n: 0, somaAltura: 0, minAltura: 0, somaFps: 0, cpu: 0, banda: 0, somaBps: 0, nBps: 0, maxPessoas: 0, pessoas: new Set(), codec: '', hardware: null, ultimo: null, alturaFonte: 0, somaCaptura: 0, nCaptura: 0, encoder: '', trocouCodec: false };
  }
  async function medirEnvio() {
    if (!S.live || !S.out.size) return;
    const s = (QTX.sessao ||= novaSessaoEnvio());
    const alturas = [];
    const fpss = [];
    const motivos = [];
    const bpss = [];
    const capturas = [];
    for (const [vid, c] of S.out) {
      if (c.pc.connectionState !== 'connected') continue;
      let st;
      try { st = await c.pc.getStats(); } catch { continue; }
      s.pessoas.add(userById(vid)?.name || '?');
      st.forEach((r) => {
        // quantos quadros a captura (a tela, janela ou aba) está entregando
        if (r.type === 'media-source' && r.kind === 'video' && typeof r.framesPerSecond === 'number') capturas.push(r.framesPerSecond);
        if (r.type !== 'outbound-rtp' || r.kind !== 'video') return;
        if (r.encoderImplementation) s.encoder = String(r.encoderImplementation).slice(0, 60);
        if (r.frameHeight) alturas.push(r.frameHeight);
        if (r.framesPerSecond) fpss.push(r.framesPerSecond);
        motivos.push(r.qualityLimitationReason || 'none');
        c.motivo = r.qualityLimitationReason || 'none';
        const cod = r.codecId ? st.get(r.codecId) : null;
        if (cod?.mimeType) s.codec = c.codec = nomeCodec(cod.mimeType);
        if (typeof r.powerEfficientEncoder === 'boolean') s.hardware = r.powerEfficientEncoder;
        else if (r.encoderImplementation) s.hardware = /MediaFoundation|External|Accelerat|NVENC|QSV|AMF|VideoToolbox|VAAPI/i.test(r.encoderImplementation);
        // o teste do H.264: depois de uns quadros, as estatísticas dizem quem montou o vídeo
        if (H264.testando && c.codec === 'H264' && (r.framesEncoded || 0) > 60 && Date.now() - H264.desde > 5000) {
          const hw = typeof r.powerEfficientEncoder === 'boolean' ? r.powerEfficientEncoder
            : r.encoderImplementation ? !/OpenH264|libvpx|software/i.test(r.encoderImplementation) && /MediaFoundation|External|Accelerat|NVENC|QSV|AMF/i.test(r.encoderImplementation) : null;
          if (hw !== null) { H264.testando = false; setTimeout(() => resultadoDoH264(hw ? 'placa' : 'processador'), 0); }
        }
        if (c.antes && r.timestamp > c.antes.t) bpss.push(((r.bytesSent - c.antes.b) * 8) / ((r.timestamp - c.antes.t) / 1000));
        c.antes = { b: r.bytesSent, t: r.timestamp };
      });
    }
    if (!alturas.length) return;
    const altura = Math.min(...alturas);
    s.alturaFonte = Math.max(s.alturaFonte, S.localStream?.getVideoTracks()[0]?.getSettings?.().height || 0);
    const fps = Math.round(media(fpss.reduce((a, b) => a + b, 0), fpss.length));
    const motivo = motivos.includes('cpu') ? 'cpu' : motivos.includes('bandwidth') ? 'bandwidth' : 'none';
    s.n++;
    s.somaAltura += altura;
    s.minAltura = s.minAltura ? Math.min(s.minAltura, altura) : altura;
    s.somaFps += fps;
    if (motivo === 'cpu') s.cpu++;
    if (motivo === 'bandwidth') s.banda++;
    if (bpss.length) { s.somaBps += media(bpss.reduce((a, b) => a + b, 0), bpss.length); s.nBps++; }
    s.maxPessoas = Math.max(s.maxPessoas, S.out.size);
    const captura = capturas.length ? Math.round(Math.max(...capturas)) : null;
    if (captura !== null) {
      s.somaCaptura += captura; s.nCaptura++;
      ORC.capturas.push(captura);
      if (ORC.capturas.length > 5) ORC.capturas.shift();
      // os quadros da captura mudaram bastante: refaz a conta da resolução
      const f = fpsDaCaptura();
      if (f && (!ORC.fpsUsado || Math.abs(f - ORC.fpsUsado) / ORC.fpsUsado > 0.25)) { ORC.fpsUsado = f; aplicarOrcamento(); }
    }
    s.ultimo = { altura, fps, motivo, captura };
    const meta = QUALIDADES[S.quality]?.fps || 0;
    for (const c of S.out.values()) {
      if (c.info?.readyState !== 'open') continue;
      // nos primeiros 20 s o navegador ainda está subindo a velocidade: isso não é internet ruim
      const m = c.motivo === 'bandwidth' && Date.now() - (c.desde || 0) < 20000 ? 'none' : c.motivo || 'none';
      try { c.info.send(JSON.stringify({ m, cap: captura, meta })); } catch { /* ok */ }
    }
    // A placa de vídeo não dá conta: a captura manda bem mais quadros do que ela monta, sem
    // limite de internet. Passa a montar no processador (e lembra disso neste computador).
    QTX.placaLenta = s.hardware === true && captura >= 20 && fps < captura * 0.6 && motivo === 'none' ? (QTX.placaLenta || 0) + 1 : 0;
    if (QTX.placaLenta >= 4 && !CODEC.semPlaca) trocarParaProcessador();
    // aviso uma vez por transmissão, se ficar limitado por ~30 s seguidos
    QTX.seguidos = motivo === 'none' ? 0 : QTX.seguidos + 1;
    if (QTX.seguidos >= 10 && !QTX.avisou) {
      QTX.avisou = true;
      toast(motivo === 'cpu'
        ? 'O computador está pesado (jogo e transmissão juntos), então a imagem foi reduzida. Deixe o jogo em janela sem bordas e limite os fps dele, ou em Configurações → Transmissão escolha "1080p · 30 fps".'
        : 'A sua internet não está dando conta de mandar para todo mundo, então a imagem foi reduzida. Use cabo de rede, ou em Configurações → Transmissão informe o seu upload ou escolha uma qualidade menor.', 12000);
    }
    atualizarTile(S.myId);
  }
  // O que o programa sabe da placa de vídeo (nome e se o Windows deixa ela codificar vídeo)
  let PLACA = null;
  function placaDeVideo() {
    if (typeof PROGRAMA?.placa !== 'function') return Promise.resolve(null);
    PLACA ||= PROGRAMA.placa().catch(() => null);
    return PLACA;
  }
  function textoDaPlaca(p) {
    if (!p) return '';
    const cod = { enabled: 'liberada', enabled_on: 'liberada', disabled_software: 'desligada', disabled_off: 'desligada', unavailable_software: 'indisponível' }[p.codificacao] || p.codificacao || '?';
    return `${p.nome || 'placa sem nome'}${p.outras > 1 ? ` (${p.outras} placas no PC)` : ''} · codificação de vídeo ${cod}${p.codecs?.length ? `: ${p.codecs.join(', ')}` : ', sem formatos'}`;
  }
  placaDeVideo().then((p) => { QTX.gpu = textoDaPlaca(p); });
  function trocarParaProcessador() {
    CODEC.semPlaca = true;
    CODEC.promessa = Promise.resolve(null);
    CODEC.escolha = null;
    salvar({ codecSemPlaca: true });
    if (QTX.sessao) QTX.sessao.trocouCodec = true;
    for (const vid of [...S.out.keys()]) reiniciarSaida(vid);
    toast('A placa de vídeo não estava dando conta de montar a transmissão, então ela passou para o processador. Quem assiste pisca por um instante.', 10000);
  }
  function resumoEnvio() {
    const s = QTX.sessao;
    if (!s || !s.n || Date.now() - s.inicio < 20000) return null;
    return {
      papel: 'envio', duracao: Math.round((Date.now() - s.inicio) / 1000), pessoas: [...s.pessoas].slice(0, 12), maxPessoas: s.maxPessoas,
      qualidade: S.quality, upload: S.upload, alturaMedia: Math.round(media(s.somaAltura, s.n)), alturaMin: s.minAltura,
      fpsMedio: Math.round(media(s.somaFps, s.n)), cpuPct: Math.round((s.cpu / s.n) * 100), bandaPct: Math.round((s.banda / s.n) * 100), alturaFonte: s.alturaFonte,
      mbpsMedio: Math.round(media(s.somaBps, s.nBps) / 1e5) / 10, codec: s.codec, hardware: s.hardware, programa: !!PROGRAMA,
      fpsMeta: QUALIDADES[S.quality]?.fps || 0,
      fpsCaptura: s.nCaptura ? Math.round(media(s.somaCaptura, s.nCaptura)) : 0, encoder: s.encoder, trocouCodec: s.trocouCodec,
      placa: Object.entries(CODEC.testes).map(([k, v]) => `${k} ${v}`).join(', ') + (H264.memoria ? ` · H.264 testado: ${H264.memoria === 'placa' ? 'pela placa' : 'pelo processador'}` : ''),
      gpu: QTX.gpu || '',
    };
  }

  async function medirRecebimento() {
    for (const [sid, c] of S.inc) {
      if (c.pc.connectionState !== 'connected') continue;
      let st;
      try { st = await c.pc.getStats(); } catch { continue; }
      st.forEach((r) => {
        if (r.type !== 'inbound-rtp' || r.kind !== 'video') return;
        const q = (c.qual ||= { inicio: Date.now(), de: userById(sid)?.name || '?', n: 0, somaAltura: 0, minAltura: 0, maxAltura: 0, somaFps: 0, perdidos: 0, recebidos: 0, travadas: 0, codec: '', decQuadros: 0, decDescartados: 0, decPlaca: null });
        const ant = c.qualAntes;
        const dPerd = ant ? Math.max(0, (r.packetsLost || 0) - ant.perdidos) : 0;
        const dRec = ant ? Math.max(0, (r.packetsReceived || 0) - ant.recebidos) : 0;
        c.perdaAgora = dRec + dPerd > 0 ? dPerd / (dRec + dPerd) : 0;
        // o seu computador está dando conta de tocar? (tempo para montar cada quadro e quadros jogados fora)
        const dec = { quadros: r.framesDecoded || 0, tempo: r.totalDecodeTime || 0, descartados: r.framesDropped || 0 };
        if (c.decAntes) {
          const nq = Math.max(0, dec.quadros - c.decAntes.quadros);
          const desc = Math.max(0, dec.descartados - c.decAntes.descartados);
          c.saudeDec = { ms: nq ? ((dec.tempo - c.decAntes.tempo) / nq) * 1000 : 0, descPct: nq + desc ? desc / (nq + desc) : 0 };
          q.decQuadros += nq;
          q.decDescartados += desc;
        }
        c.decAntes = dec;
        if (typeof r.powerEfficientDecoder === 'boolean') q.decPlaca = r.powerEfficientDecoder;
        else if (r.decoderImplementation) q.decPlaca = !/libvpx|dav1d|libaom|ffmpeg|openh264|software/i.test(r.decoderImplementation);
        if (ant) {
          q.perdidos += Math.max(0, (r.packetsLost || 0) - ant.perdidos);
          q.recebidos += Math.max(0, (r.packetsReceived || 0) - ant.recebidos);
        }
        const congeladas = Math.max(0, (r.freezeCount || 0) - (ant?.travadas ?? (r.freezeCount || 0)));
        if ((r.framesPerSecond || 0) >= 15) q.travadas += congeladas;
        c.qualAntes = { perdidos: r.packetsLost || 0, recebidos: r.packetsReceived || 0, travadas: r.freezeCount || 0 };
        const cod = r.codecId ? st.get(r.codecId) : null;
        if (cod?.mimeType) q.codec = nomeCodec(cod.mimeType);
        if (r.frameHeight) {
          q.n++;
          q.somaAltura += r.frameHeight;
          q.minAltura = q.minAltura ? Math.min(q.minAltura, r.frameHeight) : r.frameHeight;
          q.maxAltura = Math.max(q.maxAltura, r.frameHeight);
          q.somaFps += r.framesPerSecond || 0;
          c.qualAgora = { altura: r.frameHeight, fps: Math.round(r.framesPerSecond || 0), codec: q.codec };
        }
      });
      const t = S.tiles.get(sid);
      const etiqueta = t?.el.querySelector('.t-qual');
      const motivo = c.qualAgora ? motivoDaImagem(c) : '';
      if (motivo === 'decod' && c.motivoSeguido >= 5) trocarFormatoPesado(sid, c);
      if (etiqueta && c.qualAgora) {
        etiqueta.textContent = `${c.qualAgora.altura}p · ${c.qualAgora.fps} fps${c.qualAgora.codec ? ` · ${c.qualAgora.codec}` : ''}${motivo ? ` · ⚠ ${MOTIVOS_DA_IMAGEM[motivo].curto}` : ''}`;
        etiqueta.title = motivo ? MOTIVOS_DA_IMAGEM[motivo].longo : 'Resolução, quadros por segundo e formato que estão chegando';
        etiqueta.classList.toggle('alerta', !!motivo);
        etiqueta.hidden = false;
      }
    }
  }
  // Por que a imagem caiu, visto por quem assiste (aparece no canto da transmissão)
  const MOTIVOS_DA_IMAGEM = {
    decod: { curto: 'seu PC (sem a placa de vídeo)', longo: 'A sua placa de vídeo não toca este formato, então o processador está tocando e perdendo quadros. Se continuar, o formato troca sozinho por um mais leve.' },
    pesado: { curto: 'seu PC está pesado', longo: 'O seu computador está perdendo quadros para tocar a transmissão. Feche o que não precisa ou ligue o modo leve (Configurações → Aparência).' },
    perda: { curto: 'conexão perdendo pacotes', longo: 'Pacotes estão se perdendo no caminho (a internet de um dos dois, muitas vezes o Wi-Fi). Cabo de rede costuma resolver.' },
    banda: { curto: 'internet de quem transmite', longo: 'A internet de quem transmite está no limite. Com cabo de rede, ou informando o upload certo em Configurações → Transmissão, melhora.' },
    cpu: { curto: 'PC de quem transmite', longo: 'O computador de quem transmite está pesado (jogo e transmissão juntos). Deixar o jogo em janela sem bordas e limitar os fps dele ajuda.' },
    captura: { curto: 'captura abaixo da meta', longo: 'A captura do jogo está entregando menos quadros do que a meta: o jogo está usando a placa de vídeo de quem transmite no máximo.' },
  };
  function motivoDaImagem(c) {
    const a = c.qualAgora;
    const sd = c.saudeDec;
    let m = '';
    if (sd && a?.fps >= 10 && (sd.descPct > 0.05 || sd.ms > (1000 / Math.max(30, a.fps)) * 0.75)) m = c.qual?.decPlaca === false ? 'decod' : 'pesado';
    else if (c.perdaAgora > 0.03) m = 'perda';
    else if (c.deQuem && Date.now() - c.deQuem.t < 10000) {
      if (c.deQuem.m === 'bandwidth') m = 'banda';
      else if (c.deQuem.m === 'cpu') m = 'cpu';
      else if (c.deQuem.cap && c.deQuem.meta && c.deQuem.cap < c.deQuem.meta * 0.8) m = 'captura';
    }
    // só aparece depois de repetir (uma oscilação de 3 s não acende o aviso)
    c.motivoSeguido = m && m === c.motivoAntes ? (c.motivoSeguido || 1) + 1 : m ? 1 : 0;
    c.motivoAntes = m;
    return c.motivoSeguido >= 2 ? m : '';
  }
  // A placa daqui não deu conta do formato (o navegador disse que dava): pede de novo sem ele
  function trocarFormatoPesado(sid, c) {
    const nome = c.qualAgora?.codec === 'H264' ? 'H.264' : c.qualAgora?.codec;
    if (!nome || nome === 'H.264' || DECOD.ruins.has(nome)) return;
    DECOD.ruins.add(nome);
    c.motivoSeguido = 0;
    toast(`O seu computador estava com dificuldade para tocar o formato ${nome}: troquei para um mais leve. A imagem pisca por um instante.`, 8000);
    S.tries.set(sid, 0);
    assistir(sid);
  }
  function resumoRecebimento(c) {
    const q = c?.qual;
    if (!q || !q.n || Date.now() - q.inicio < 20000) return null;
    return {
      papel: 'recebe', de: q.de, duracao: Math.round((Date.now() - q.inicio) / 1000),
      alturaMedia: Math.round(media(q.somaAltura, q.n)), alturaMin: q.minAltura, alturaMax: q.maxAltura, fpsMedio: Math.round(media(q.somaFps, q.n)),
      perdaPct: q.recebidos + q.perdidos > 0 ? Math.round((q.perdidos / (q.recebidos + q.perdidos)) * 1000) / 10 : 0,
      travadas: q.travadas, codec: q.codec, programa: !!PROGRAMA,
      decodPlaca: q.decPlaca, descartadosPct: q.decQuadros + q.decDescartados > 0 ? Math.round((q.decDescartados / (q.decQuadros + q.decDescartados)) * 1000) / 10 : 0,
    };
  }
  function enviarResumo(r, saindo) {
    if (!r || !S.token) return;
    if (saindo) {
      try { navigator.sendBeacon('/api/qualidade', new Blob([JSON.stringify({ token: S.token, ...r })], { type: 'application/json' })); } catch { /* ok */ }
    } else {
      api('qualidade', r).catch(() => {});
    }
  }
  function encerrarSessaoEnvio(saindo, motivo) {
    const r = resumoEnvio();
    if (r && motivo) r.fim = motivo;
    enviarResumo(r, saindo);
    QTX.sessao = null;
    QTX.avisou = false;
    QTX.seguidos = 0;
  }
  setInterval(() => {
    medirEnvio().catch(() => {});
    medirRecebimento().catch(() => {});
  }, 3000);
  window.addEventListener('pagehide', () => {
    if (S.live) encerrarSessaoEnvio(true, 'pagina');
    for (const c of S.inc.values()) enviarResumo(resumoRecebimento(c), true);
  });

  // ----- painel de admin: resumo de cada transmissão (aba Problemas) -----
  const FIM_DA_TRANSMISSAO = {
    voce: 'clicou em Parar', captura: 'a janela ou tela capturada sumiu', pagina: 'a página recarregou ou o programa fechou',
    sala: 'saiu da sala', 'sala-apagada': 'a sala foi apagada', conexao: 'não voltou depois de uma queda de conexão',
    admin: 'um admin encerrou', expulso: 'foi expulso', erro: 'erro ao começar',
  };
  function linhaDeQualidade(x, _i, lista) {
    const min = Math.max(1, Math.round(x.duracao / 60));
    if (x.papel === 'envio') {
      const causas = [];
      if (x.bandaPct >= 25) causas.push(`internet de quem transmite apertada em ${x.bandaPct}% do tempo`);
      if (x.cpuPct >= 25) causas.push(`computador de quem transmite sobrecarregado em ${x.cpuPct}% do tempo`);
      const ruim = x.alturaMedia && x.alturaMedia < (x.alturaFonte || 1080) * 0.8;
      const poucosQuadros = x.fpsMeta && x.fpsMedio < x.fpsMeta * 0.6;
      const capt = x.fpsCaptura || 0;
      const montagemLenta = capt >= 15 && x.fpsMedio < capt * 0.7; // a captura entregava, mas não saía
      const capturaLenta = capt > 0 && x.fpsMeta && capt < Math.min(24, x.fpsMeta * 0.6);
      return `<div class="ap-qual${causas.length || ruim ? ' ruim' : ''}">
        <div><b>${esc(x.nome)}</b> transmitiu ${min} min para ${esc((x.pessoas || []).join(', ') || '?')}
          <span class="muted small">· ${esc(quandoCurto(x.t))}${FIM_DA_TRANSMISSAO[x.fim] ? ` · terminou: ${x.fim === 'captura' && !x.programa ? 'a captura acabou (janela fechada ou "Parar compartilhamento" do navegador)' : FIM_DA_TRANSMISSAO[x.fim]}` : ''}</span></div>
        <div class="muted small">Enviou em média ${x.alturaMedia}p a ${x.fpsMedio} fps (${capt ? `a captura entregava ${capt} fps; ` : ''}menor: ${x.alturaMin}p${x.alturaFonte ? `; a tela capturada tem ${x.alturaFonte}p` : ''}), ${String(x.mbpsMedio).replace('.', ',')} Mbps por pessoa
          · ${esc(x.codec || '?')} ${x.hardware === true ? 'pela placa de vídeo' : x.hardware === false ? 'pelo processador' : ''}${x.encoder ? ` (${esc(x.encoder)})` : ''}${x.trocouCodec ? ', trocou da placa para o processador no meio' : ''}
          · qualidade escolhida ${esc(x.qualidade || '?')}, upload ${esc(x.upload === 'auto' ? 'automático' : `${x.upload} Mbps`)}${x.programa ? ' · programa' : ' · navegador'}</div>
        ${x.placa ? `<div class="muted small">Formatos que este computador codifica: ${esc(x.placa)}</div>` : ''}
        ${x.gpu ? `<div class="muted small">Placa de vídeo: ${esc(x.gpu)}</div>` : ''}
        <div class="ap-qual-causa">${causas.length ? `O que limitou: ${esc(causas.join('; '))}.`
          : ruim ? 'Imagem abaixo da tela capturada, sem limitação registrada (talvez a qualidade escolhida).'
            : montagemLenta ? `A captura entregava ${capt} fps, mas só ${x.fpsMedio} saíam: ${x.hardware ? 'a placa de vídeo' : 'o processador'} não deu conta de montar o vídeo.`
            : poucosQuadros && capturaLenta ? `A captura entregou só ${capt} fps (de ${x.fpsMeta} pedidos). Com imagem parada isso é normal; com vídeo ou jogo, o computador de quem transmite não deu conta de capturar (placa de vídeo ocupada, notebook na bateria ou em economia de energia).`
            : poucosQuadros ? `Sem limitação de internet ou computador. A captura entregou ${x.fpsMedio} fps (de ${x.fpsMeta} pedidos): isso acontece quando a imagem muda pouco ou quando o próprio jogo roda a menos quadros (muitos jogos antigos ficam presos em 25 a 30 fps). A transmissão não tem como ter mais quadros que o jogo.`
              : 'Sem limitação registrada.'}${x.fim === 'captura' && x.programa ? ' A transmissão parou sozinha porque a janela ou tela capturada sumiu (o jogo fechou, trocou de modo de tela ou reiniciou a imagem).'
              : x.fim === 'pagina' ? ' A transmissão parou porque a página recarregou ou o programa fechou (F5, falha ou atualização).'
                : x.fim === 'conexao' ? ' A transmissão parou porque a conexão com o servidor caiu e não deu para voltar para a sala.' : ''}</div>
      </div>`;
    }
    const travou = x.travadas >= Math.max(3, x.duracao / 30); // mais de uma travada a cada 30 s, com imagem se mexendo
    const baixa = x.alturaMedia && x.alturaMax && x.alturaMedia < x.alturaMax * 0.8;
    const ruim = x.perdaPct >= 2 || x.descartadosPct >= 3 || travou || baixa;
    // o resumo de quem transmitiu, no mesmo horário
    const env = (lista || []).find((y) => y.papel === 'envio' && y.nome === x.de && Math.abs(y.t - x.t) < 15 * 60e3);
    const envLimitado = env && (env.cpuPct >= 25 || env.bandaPct >= 25);
    const cada = x.travadas ? Math.round(x.duracao / x.travadas) : 0;
    return `<div class="ap-qual${ruim ? ' ruim' : ''}">
      <div><b>${esc(x.nome)}</b> assistiu ${esc(x.de)} por ${min} min <span class="muted small">· ${esc(quandoCurto(x.t))}</span></div>
      <div class="muted small">Recebeu em média ${x.alturaMedia}p a ${x.fpsMedio} fps (menor: ${x.alturaMin}p) · ${esc(x.codec || '?')} · ${String(x.perdaPct).replace('.', ',')}% de perda · ${x.travadas} ${x.travadas === 1 ? 'travada' : 'travadas'}${x.programa ? ' · programa' : ' · navegador'}</div>
      <div class="ap-qual-causa">${x.descartadosPct >= 3 ? `O computador de quem assistiu perdeu ${String(x.descartadosPct).replace('.', ',')}% dos quadros ao tocar o vídeo${x.decodPlaca === false ? ', tocando sem a placa de vídeo (ela não toca esse formato)' : ''}.`
        : x.perdaPct >= 2 ? 'A internet de quem assiste (ou o caminho até ela) perdeu pacotes: a imagem pixela e trava.'
        : travou && envLimitado ? `A imagem travou ${x.travadas} vezes (uma a cada ${cada} s): o computador ou a internet de quem transmitiu ficou no limite (veja o resumo dele).`
        : travou ? `A imagem travou ${x.travadas} vezes (uma a cada ${cada} s), sem perder pacotes${env ? ' e sem o computador ou a internet de quem transmitiu no limite' : ''}. O mais provável é o próprio jogo dar umas engasgadas (a captura só manda imagem nova quando a tela muda) ou o computador de quem assiste estar ocupado na hora.`
          : baixa ? 'Imagem abaixo do normal em parte do tempo: veja o resumo de quem transmitiu no mesmo horário.' : 'Recebeu bem.'}</div>
    </div>`;
  }

  // ================= Voz (microfone) =================
  // Cada pessoa da sala se liga por voz com todas as outras (quem tem o id "menor" faz a
  // oferta, o outro responde). O microfone passa pela porta de voz (voz-portao.js): ela abre
  // quando a pessoa fala, ou só com o apertar-para-falar. No mudo, o microfone é desligado
  // de verdade (o sistema nem mostra o microfone em uso).
  // ---------- Mudar a voz (voice changer) ----------
  // Tudo roda no computador de cada um (public/voz-efeito.js); nada passa pelo servidor.
  // Cada voz é uma combinação de tom, timbre e efeitos (os nomes dos campos estão no voz-efeito.js).
  const EFEITOS_VOZ = [
    ['Clássicas', [
      ['grave', 'Grave', { tom: -5, timbre: -4 }],
      ['monstro', 'Monstro', { tom: -10, timbre: -7, drive: 1.5, lp: 4000, revTam: 0.5, revMix: 0.15 }],
      ['esquilo', 'Esquilo / Desenho', { tom: 8, timbre: 8 }],
      ['helio', 'Hélio', { tom: 12, timbre: 8, hp: 300 }],
      ['feminina', 'Voz feminina', { tom: 7, timbre: 3 }],
      ['masculina', 'Voz masculina', { tom: -6, timbre: -3 }],
      ['crianca', 'Criança', { tom: 10, timbre: 5 }],
      ['robo', 'Robô', { fixo: 120, combMs: 6, combFb: 0.5, combMix: 0.5 }],
      ['alien', 'Alienígena', { tom: 3, ringHz: 380, ringMix: 0.7, ringLfoHz: 3, ringLfo: 0.3, vibHz: 7, vibSt: 0.6 }],
      ['radio', 'Rádio / Telefone', { hp: 400, lp: 3200, drive: 2.5, chiado: 0.012, pkF: 1500, pkDb: 6 }],
      ['caverna', 'Caverna / Eco', { ecoMs: 280, ecoFb: 0.45, ecoMix: 0.4, revTam: 0.8, revMix: 0.3 }],
      ['fantasma', 'Fantasma', { tom: 2, timbre: 1, tremHz: 5, tremProf: 0.4, revTam: 0.9, revMix: 0.5, hp: 250, vibHz: 3, vibSt: 0.3 }],
      ['demonio', 'Demônio', { principal: 0.55, vozes: [{ st: -12, ft: -6, g: 0.9 }], drive: 1.8, lp: 5000, revTam: 0.5, revMix: 0.2 }],
      ['bebado', 'Bêbado / Lento', { vibHz: 0.35, vibSt: 2, lp: 6000 }],
    ]],
    ['Personagens', [
      ['gigante', 'Gigante', { tom: -9, timbre: -6, revTam: 0.9, revMix: 0.35, ecoMs: 180, ecoFb: 0.2, ecoMix: 0.15 }],
      ['duende', 'Duende / Gnomo', { tom: 9, timbre: 7, tremHz: 10, tremProf: 0.1 }],
      ['vilao', 'Vilão de filme', { tom: -4, timbre: -3, tremHz: 4, tremProf: 0.15, revTam: 0.6, revMix: 0.25, drive: 1.3 }],
      ['velhinho', 'Velhinho', { tom: 2, vibHz: 5.5, vibSt: 0.45, hp: 200, lp: 4500, tremHz: 5.5, tremProf: 0.15 }],
      ['pato', 'Pato', { tom: 5, timbre: 7, pkF: 1300, pkQ: 4, pkDb: 12, hp: 500 }],
      ['zumbi', 'Zumbi', { tom: -5, timbre: -2, drive: 3, lp: 2500, chiado: 0.02, vibHz: 1.2, vibSt: 0.4 }],
      ['bruxa', 'Bruxa', { tom: 6, timbre: 3, vibHz: 9, vibSt: 0.7, ecoMs: 120, ecoFb: 0.3, ecoMix: 0.25 }],
    ]],
    ['Ficção e jogos', [
      ['respirador', 'Respirador (vilão espacial)', { tom: -5, timbre: -4, lp: 3000, combMs: 2.5, combFb: 0.6, combMix: 0.4, revTam: 0.3, revMix: 0.1 }],
      ['ia', 'Inteligência artificial', { combMs: 1.8, combFb: 0.35, combMix: 0.35, ecoMs: 70, ecoFb: 0.15, ecoMix: 0.15, hp: 120 }],
      ['espacial', 'Transmissão espacial', { hp: 500, lp: 2800, drive: 2, chiado: 0.03, cortes: 0.12 }],
      ['megafone', 'Megafone', { hp: 600, lp: 4000, pkF: 1800, pkDb: 9, drive: 5 }],
      ['ciborgue', 'Ciborgue', { ringHz: 90, ringMix: 0.5, combMs: 4, combFb: 0.4, combMix: 0.3 }],
      ['hacker', 'Hacker anônimo', { tom: -6, timbre: -5, ringHz: 35, ringMix: 0.55, drive: 3 }],
    ]],
    ['Ambientes', [
      ['banheiro', 'Banheiro', { revTam: 0.35, revMix: 0.45, hp: 120 }],
      ['estadio', 'Estádio / Show', { revTam: 0.95, revMix: 0.4, ecoMs: 420, ecoFb: 0.3, ecoMix: 0.25 }],
      ['agua', 'Embaixo d\'água', { lp: 450, vibHz: 4, vibSt: 0.5, combMs: 8, combFb: 0.3, combMix: 0.2 }],
      ['lata', 'Dentro de uma lata', { combMs: 3, combFb: 0.75, combMix: 0.7, hp: 400, lp: 5000 }],
      ['comodo', 'Do outro cômodo', { lp: 700, ganho: 0.45, revTam: 0.5, revMix: 0.35 }],
    ]],
    ['Engraçadas', [
      ['coral', 'Coral (três vozes)', { vozes: [{ st: 4, g: 0.7 }, { st: 7, g: 0.7 }] }],
      ['desafinado', 'Desafinado', { desafina: 1.5 }],
      ['camera-lenta', 'Câmera lenta', { tom: -12, timbre: -8, lp: 3500 }],
      ['eco-infinito', 'Eco infinito', { ecoMs: 350, ecoFb: 0.72, ecoMix: 0.55 }],
      ['estourado', 'Microfone estourado', { drive: 12, hp: 300, ganho: 0.8 }],
    ]],
    ['Autotune', [
      ['autotune', 'Autotune T-Pain (na hora)', { auto: 1 }],
      ['autotune-suave', 'Autotune suave', { auto: 2, autoVel: 0.08 }],
    ]],
  ];
  const EFEITO_POR_ID = new Map(EFEITOS_VOZ.flatMap(([, l]) => l.map(([id, nome, prm]) => [id, { nome, prm }])));
  const NOTAS_NOMES = ['Dó', 'Dó#', 'Ré', 'Ré#', 'Mi', 'Fá', 'Fá#', 'Sol', 'Sol#', 'Lá', 'Lá#', 'Si'];
  const LIVRE_PADRAO = { tom: 0, timbre: 0, robo: 0, eco: 0, reverb: 0, distorcao: 0, radio: false, auto: 0 };
  function validarEfeitoVoz(e) {
    const x = e && typeof e === 'object' ? e : {};
    const l = x.livre && typeof x.livre === 'object' ? x.livre : {};
    const num = (v, a, b, pad) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(a, Math.min(b, Math.round(v))) : pad);
    return {
      id: x.id === 'livre' || EFEITO_POR_ID.has(x.id) ? x.id : 'nenhum',
      escala: typeof x.escala === 'string' && /^(todas|([0-9]|1[01])-(maior|menor))$/.test(x.escala) ? x.escala : 'todas',
      livre: {
        tom: num(l.tom, -12, 12, 0), timbre: num(l.timbre, -8, 8, 0),
        robo: num(l.robo, 0, 100, 0), eco: num(l.eco, 0, 100, 0), reverb: num(l.reverb, 0, 100, 0), distorcao: num(l.distorcao, 0, 100, 0),
        radio: l.radio === true, auto: [0, 1, 2].includes(l.auto) ? l.auto : 0,
      },
    };
  }
  function escalaDaVoz(v) {
    if (v === 'todas') return null;
    const [t, tipo] = v.split('-');
    const a = new Array(12).fill(0);
    for (const i of tipo === 'menor' ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11]) a[(Number(t) + i) % 12] = 1;
    return a;
  }
  // o que vai para o processador de áudio ({} = voz normal, sem atraso nenhum)
  function paramsDoEfeito(e) {
    if (!e || e.id === 'nenhum') return {};
    let prm;
    if (e.id === 'livre') {
      const l = e.livre;
      const r = l.robo / 100; const ec = l.eco / 100; const rv = l.reverb / 100; const d = l.distorcao / 100;
      prm = {
        tom: l.tom, timbre: l.timbre, auto: l.auto,
        ...(r ? { ringHz: 60, ringMix: r * 0.6, combMs: 5, combFb: 0.5 * r, combMix: 0.6 * r } : {}),
        ...(ec ? { ecoMs: 300, ecoFb: 0.55 * ec, ecoMix: 0.5 * ec } : {}),
        ...(rv ? { revTam: 0.4 + 0.5 * rv, revMix: 0.5 * rv } : {}),
        ...(d ? { drive: d * 10 } : {}),
        ...(l.radio ? { hp: 400, lp: 3200, chiado: 0.012, drive: Math.max(2, d * 10) } : {}),
      };
      if (!Object.values(prm).some(Boolean)) return {};
    } else prm = { ...EFEITO_POR_ID.get(e.id).prm };
    if (prm.auto) prm.escala = escalaDaVoz(e.escala);
    return { ativo: true, ...prm };
  }
  // ----- painel "Voz" na barra da sala: escolher a voz no meio da chamada -----
  function fecharPainelDeVoz() {
    const pn = document.getElementById('vozPanel');
    if (!pn || pn.hidden) return;
    pn.hidden = true;
    if (VOZ.ouvindo) { ouvirMinhaVoz(false); atualizarMicrofone(); }
  }
  function pintarBotaoDeVoz() {
    const e = VOZ.cfg.efeito;
    const nome = e.id === 'livre' ? 'Modo livre' : EFEITO_POR_ID.get(e.id)?.nome;
    const b = $('#vozBtn');
    b.innerHTML = `${icon('vozMagica')}<span class="rot">${nome ? 'Voz: ligada' : 'Voz'}</span>`;
    b.classList.toggle('ligado', !!nome);
    b.title = nome ? `Sua voz está com o efeito "${nome}". Clique para trocar ou desligar.` : 'Mudar a voz: efeitos na sua voz para quem está na sala';
  }
  function renderPainelDeVoz() {
    const pn = $('#vozPanel');
    const e = VOZ.cfg.efeito;
    const chip = (id, nome) => `<button type="button" class="ve-chip" data-voz-ef="${id}" aria-pressed="${e.id === id}">${esc(nome)}</button>`;
    const valor = (k) => (k === 'tom' || k === 'timbre' ? `${e.livre[k] > 0 ? '+' : ''}${e.livre[k]}` : `${e.livre[k]}%`);
    pn.innerHTML = `<div class="ve-topo"><strong>Mudar a voz</strong>
        <button type="button" class="btn sm${VOZ.ouvindo ? ' primary' : ''}" id="veOuvir">${VOZ.ouvindo ? 'Parar de ouvir' : 'Ouvir minha voz'}</button></div>
      <div class="ve-lista">
        <div class="ve-grupo"><div class="ve-chips">${chip('nenhum', 'Voz normal')}${chip('livre', 'Modo livre')}</div></div>
        <div class="vo-livre" id="veLivre"${e.id === 'livre' ? '' : ' hidden'}>
          ${[['tom', 'Tom', -12, 12, 1], ['timbre', 'Timbre', -8, 8, 1], ['robo', 'Robô', 0, 100, 5], ['eco', 'Eco', 0, 100, 5], ['reverb', 'Reverberação', 0, 100, 5], ['distorcao', 'Distorção', 0, 100, 5]]
            .map(([k, nome, a, b, st]) => `<label class="vo-deslizar"><span>${nome}</span><input type="range" data-livre="${k}" min="${a}" max="${b}" step="${st}" value="${e.livre[k]}"><output data-livre-txt="${k}">${valor(k)}</output></label>`).join('')}
          <label class="sons-check"><input type="checkbox" data-livre="radio"${e.livre.radio ? ' checked' : ''}> Rádio / telefone</label>
          <label class="vo-deslizar"><span>Autotune</span><select data-livre="auto">${[['0', 'Desligado'], ['1', 'T-Pain (na hora)'], ['2', 'Suave']].map(([v, n]) => `<option value="${v}"${String(e.livre.auto) === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        </div>
        <label class="vo-deslizar" id="veEscalaCaixa"${usaAutotune(e) ? '' : ' hidden'}><span>Tom da música</span><select id="veEscala"><option value="todas">Todas as notas</option>
          ${['maior', 'menor'].map((tipo) => NOTAS_NOMES.map((n, i) => `<option value="${i}-${tipo}"${e.escala === `${i}-${tipo}` ? ' selected' : ''}>${n} ${tipo}</option>`).join('')).join('')}</select></label>
        ${EFEITOS_VOZ.map(([g, lista]) => `<div class="ve-grupo"><span class="ve-titulo">${esc(g)}</span><div class="ve-chips">${lista.map(([id, nome]) => chip(id, nome)).join('')}</div></div>`).join('')}
      </div>
      <p class="ajustes-dica">Quem está na sala ouve a sua voz com o efeito (só dentro do Caras E Telas). Para se ouvir sem eco, use fone. As vozes que mudam o tom atrasam a fala em uns 40 ms.</p>`;
  }
  function mudarEfeitoDeVoz(novo, salvarJa, redesenhar) {
    VOZ.cfg = { ...VOZ.cfg, efeito: validarEfeitoVoz(novo) };
    aplicarEfeitoDeVoz();
    if (salvarJa) guardarVoz();
    pintarBotaoDeVoz();
    if (redesenhar) {
      const lista = $('#vozPanel .ve-lista');
      const rolagem = lista ? lista.scrollTop : 0;
      renderPainelDeVoz();
      if ($('#vozPanel .ve-lista')) $('#vozPanel .ve-lista').scrollTop = rolagem;
    } else {
      const e = VOZ.cfg.efeito;
      for (const o of document.querySelectorAll('#vozPanel [data-livre-txt]')) {
        const k = o.dataset.livreTxt;
        o.textContent = k === 'tom' || k === 'timbre' ? `${e.livre[k] > 0 ? '+' : ''}${e.livre[k]}` : `${e.livre[k]}%`;
      }
    }
  }
  function montarPainelDeVoz() {
    const pn = $('#vozPanel');
    pintarBotaoDeVoz();
    $('#vozBtn').addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (!pn.hidden) return fecharPainelDeVoz();
      $('#sonsPanel').hidden = true;
      $('#canetaPanel').hidden = true;
      renderPainelDeVoz();
      pn.hidden = false;
    });
    pn.addEventListener('click', (ev) => {
      const c = ev.target.closest('[data-voz-ef]');
      if (c) return mudarEfeitoDeVoz({ ...VOZ.cfg.efeito, id: c.dataset.vozEf }, true, true);
      if (ev.target.closest('#veOuvir')) {
        const ligar = !VOZ.ouvindo;
        ouvirMinhaVoz(ligar);
        atualizarMicrofone(); // mudo na sala: liga o microfone só para você se ouvir
        renderPainelDeVoz();
      }
    });
    pn.addEventListener('input', (ev) => {
      const k = ev.target.dataset.livre;
      if (!k || ev.target.type !== 'range') return;
      const e = VOZ.cfg.efeito;
      mudarEfeitoDeVoz({ ...e, livre: { ...e.livre, [k]: Number(ev.target.value) } }, false, false);
    });
    pn.addEventListener('change', (ev) => {
      const t = ev.target;
      const e = VOZ.cfg.efeito;
      if (t.id === 'veEscala') return mudarEfeitoDeVoz({ ...e, escala: t.value }, true, false);
      const k = t.dataset.livre;
      if (!k) return;
      const v = t.type === 'checkbox' ? t.checked : Number(t.value);
      mudarEfeitoDeVoz({ ...e, livre: { ...e.livre, [k]: v } }, true, k === 'auto');
    });
    document.addEventListener('click', (ev) => {
      if (!pn.hidden && ev.target.isConnected && !ev.target.closest('#vozPanel, #vozBtn, #modal')) fecharPainelDeVoz(); // (o painel se redesenha ao clicar)
    });
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && !pn.hidden && $('#modal').hidden) { fecharPainelDeVoz(); ev.preventDefault(); }
    });
  }
  const usaAutotune = (e) => (e.id === 'livre' ? e.livre.auto > 0 : !!EFEITO_POR_ID.get(e.id)?.prm.auto);

  function validarCfgVoz(c) {
    const x = c && typeof c === 'object' ? c : {};
    const sens = x.sensibilidade === 'auto' || (typeof x.sensibilidade === 'number' && x.sensibilidade >= -90 && x.sensibilidade <= 0) ? x.sensibilidade : 'auto';
    const a = x.atalho && typeof x.atalho === 'object' && typeof x.atalho.code === 'string' && /^[A-Za-z0-9]{2,24}$/.test(x.atalho.code)
      ? { code: x.atalho.code, ctrl: !!x.atalho.ctrl, alt: !!x.atalho.alt, shift: !!x.atalho.shift } : null;
    return {
      dispositivo: typeof x.dispositivo === 'string' ? x.dispositivo.slice(0, 300) : '',
      saida: typeof x.saida === 'string' ? x.saida.slice(0, 300) : '',
      modo: x.modo === 'ptt' ? 'ptt' : 'voz',
      atalho: a,
      sensibilidade: sens,
      ruido: x.ruido !== false,
      atalhoMudo: atalhoDeVoz(x.atalhoMudo),
      atalhoSurdo: atalhoDeVoz(x.atalhoSurdo),
      efeito: validarEfeitoVoz(x.efeito),
    };
  }
  const VOZ = {
    cfg: validarCfgVoz(salvo.voz),
    mudo: salvo.vozMudo !== false, // na primeira vez começa mudo; depois lembra a escolha
    surdo: salvo.vozSurdo === true,
    mudoAntes: null,
    mic: null,
    pcs: new Map(),
    tentativas: new Map(),
    esperando: new Set(),
    teste: false,
    ptt: false,
    pttGlobal: '',
    gravandoPtt: false,
    aberto: false,
    falando: new Set(),
    ultimaFala: new Map(),
    modulo: null,
    versao: 0,
    aoMedir: null,
  };
  const silenciado = () => S.mutedUntil > Date.now();
  function estadoVoz() { return { mudo: VOZ.mudo || silenciado(), surdo: VOZ.surdo, efeitos: true, camOk: true, cam: !!CAM.faixa }; }
  function guardarVoz() { salvar({ voz: VOZ.cfg, vozMudo: VOZ.mudo, vozSurdo: VOZ.surdo }); }
  const transmitindoVoz = () => !!S.sala && !VOZ.mudo && !VOZ.surdo && !silenciado();

  function erroMic(e) {
    if (e?.name === 'NotAllowedError') {
      return PROGRAMA
        ? 'O Windows bloqueou o microfone. Libere em Configurações → Privacidade e segurança → Microfone → "Permitir que aplicativos da área de trabalho acessem o microfone".'
        : 'O navegador não deixou usar o microfone. Libere no cadeado ao lado do endereço do site e tente de novo.';
    }
    if (e?.name === 'NotFoundError') return 'Nenhum microfone encontrado. Conecte um e tente de novo.';
    if (e?.name === 'NotReadableError') return 'O microfone está ocupado por outro programa ou com problema.';
    return `Não consegui ligar o microfone${e?.message ? `: ${e.message}` : '.'}`;
  }

  function trocarFaixaVoz(v, faixa) {
    const tr = v.pc.getTransceivers().find((t) => t.receiver.track?.kind === 'audio' && t.currentDirection !== 'stopped');
    if (tr) tr.sender.replaceTrack(faixa).catch(() => {});
  }

  function soltarMicrofone() {
    const m = VOZ.mic;
    if (!m) return;
    VOZ.mic = null;
    m.stream.getTracks().forEach((t) => t.stop());
    try { m.src.disconnect(); } catch { /* ok */ }
    try { m.portao.disconnect(); } catch { /* ok */ }
    try { m.efeito?.disconnect(); } catch { /* ok */ }
    pararMonitorDeVoz();
    m.faixa.stop();
    for (const v of VOZ.pcs.values()) trocarFaixaVoz(v, null);
    VOZ.aberto = false;
  }

  // a voz com efeito vai para a sala; nas Configurações dá para se ouvir (outra cópia, antes da porta de voz)
  function aplicarEfeitoDeVoz() {
    const prm = paramsDoEfeito(VOZ.cfg.efeito);
    VOZ.mic?.efeito?.port.postMessage(prm);
    VOZ.monitor?.efeito.port.postMessage(prm);
  }
  const novoMudador = (c) => {
    const n = new AudioWorkletNode(c, 'mudador-de-voz', {
      numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1], channelCount: 1, channelCountMode: 'explicit',
    });
    n.onprocessorerror = () => console.warn('O mudador de voz parou.');
    return n;
  };
  function pararMonitorDeVoz() {
    const mo = VOZ.monitor;
    if (!mo) return;
    VOZ.monitor = null;
    try { mo.src.disconnect(); mo.efeito.disconnect(); } catch { /* ok */ }
    mo.el.pause();
    mo.el.srcObject = null;
  }
  function ouvirMinhaVoz(ligar) {
    VOZ.ouvindo = !!ligar;
    pararMonitorDeVoz();
    const m = VOZ.mic;
    if (!ligar || !m?.efeito) return;
    const c = audioCtx();
    try {
      const src = c.createMediaStreamSource(m.stream);
      const efeito = novoMudador(c);
      efeito.port.postMessage(paramsDoEfeito(VOZ.cfg.efeito));
      const dest = c.createMediaStreamDestination();
      src.connect(efeito).connect(dest);
      const el = new Audio();
      el.srcObject = dest.stream;
      if (VOZ.cfg.saida && el.setSinkId) el.setSinkId(VOZ.cfg.saida).catch(() => {});
      el.play().catch(() => {});
      VOZ.monitor = { src, efeito, el };
    } catch { VOZ.monitor = null; }
  }

  function aplicarPortao() {
    const modo = transmitindoVoz() ? VOZ.cfg.modo : 'mudo';
    VOZ.mic?.portao.port.postMessage({ modo, limiar: VOZ.cfg.sensibilidade === 'auto' ? null : VOZ.cfg.sensibilidade, ptt: VOZ.ptt });
    // No programa, o apertar-para-falar vale até dentro do jogo (o programa vigia a tecla)
    if (PROGRAMA?.ptt && !VOZ.gravandoPtt) {
      const vigiar = (modo === 'ptt' || (VOZ.teste && VOZ.cfg.modo === 'ptt')) && VOZ.cfg.atalho;
      const quer = vigiar ? VOZ.cfg.atalho : null;
      const chave = quer ? JSON.stringify(quer) : '';
      if (chave !== VOZ.pttGlobal) {
        VOZ.pttGlobal = chave;
        if (!quer) definirPtt(false);
        PROGRAMA.ptt(quer).catch(() => { VOZ.pttGlobal = ''; });
      }
    }
  }

  function desligarPorErro() {
    VOZ.teste = false; // o teste da janela de opções para até a pessoa mudar algo nela
    if (transmitindoVoz()) {
      VOZ.mudo = true;
      guardarVoz();
      if (S.sala) api('state', { sala: S.sala, live: S.live, ...estadoVoz() }).catch(() => {});
    }
    aplicarPortao();
    renderTudo();
  }


  async function atualizarMicrofone() {
    const quer = VOZ.teste || VOZ.ouvindo || transmitindoVoz();
    if (!quer) {
      VOZ.versao++;
      VOZ.pedido = null;
      soltarMicrofone();
      aplicarPortao();
      renderVoz();
      return;
    }
    const m = VOZ.mic;
    if (m && m.dispositivo === VOZ.cfg.dispositivo && m.ruido === VOZ.cfg.ruido) {
      aplicarPortao();
      renderVoz();
      return;
    }
    // já tem um pedido igual em andamento (evita pedir a permissão duas vezes)
    if (VOZ.pedido && VOZ.pedido.dispositivo === VOZ.cfg.dispositivo && VOZ.pedido.ruido === VOZ.cfg.ruido) return;
    const versao = ++VOZ.versao;
    const pedido = { dispositivo: VOZ.cfg.dispositivo, ruido: VOZ.cfg.ruido };
    VOZ.pedido = pedido;
    try {
      await ligarMicrofone(versao);
    } finally {
      if (VOZ.pedido === pedido) VOZ.pedido = null;
    }
  }

  async function ligarMicrofone(versao) {
    soltarMicrofone();
    const c = audioCtx();
    if (!navigator.mediaDevices?.getUserMedia || !c?.audioWorklet) {
      toast('Este navegador não deixa usar o microfone.');
      return desligarPorErro();
    }
    const pedir = (semDispositivo) => navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: VOZ.cfg.ruido,
        autoGainControl: true,
        channelCount: 1,
        ...(VOZ.cfg.dispositivo && !semDispositivo ? { deviceId: { exact: VOZ.cfg.dispositivo } } : {}),
      },
      video: false,
    });
    let stream = null;
    let erro = null;
    try {
      stream = await pedir(false);
    } catch (e) {
      erro = e;
      if (VOZ.cfg.dispositivo && (e.name === 'OverconstrainedError' || e.name === 'NotFoundError')) {
        try {
          stream = await pedir(true);
          toast('O microfone escolhido não foi encontrado: usando o padrão do sistema.');
        } catch (e2) { erro = e2; }
      }
    }
    if (!stream) {
      if (versao === VOZ.versao) {
        toast(erroMic(erro), 10000);
        desligarPorErro();
      }
      return;
    }
    try {
      VOZ.modulo ||= c.audioWorklet.addModule('/voz-portao.js');
      await VOZ.modulo;
    } catch {
      VOZ.modulo = null;
      stream.getTracks().forEach((t) => t.stop());
      toast('Não consegui preparar o microfone. Recarregue a página.');
      return desligarPorErro();
    }
    let efeito = null; // sem o mudador de voz (navegador antigo), a voz segue normal
    try {
      VOZ.moduloEfeito ||= c.audioWorklet.addModule('/voz-efeito.js');
      await VOZ.moduloEfeito;
      efeito = novoMudador(c);
      efeito.port.postMessage(paramsDoEfeito(VOZ.cfg.efeito));
    } catch { VOZ.moduloEfeito = null; efeito = null; }
    if (versao !== VOZ.versao) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    if (c.state !== 'running') c.resume().catch(() => {});
    const src = c.createMediaStreamSource(stream);
    const portao = new AudioWorkletNode(c, 'portao-de-voz', {
      numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1], channelCount: 1, channelCountMode: 'explicit',
    });
    const destino = c.createMediaStreamDestination();
    destino.channelCount = 1;
    src.connect(portao);
    (efeito ? portao.connect(efeito) : portao).connect(destino);
    portao.port.onmessage = (e) => medicaoVoz(e.data);
    const faixa = destino.stream.getAudioTracks()[0];
    VOZ.mic = { stream, src, portao, efeito, destino, faixa, dispositivo: VOZ.cfg.dispositivo, ruido: VOZ.cfg.ruido };
    if (VOZ.ouvindo) ouvirMinhaVoz(true);
    stream.getAudioTracks()[0]?.addEventListener('ended', () => {
      if (VOZ.mic?.stream !== stream) return;
      soltarMicrofone();
      toast('O microfone foi desconectado.');
      atualizarMicrofone();
    });
    for (const v of VOZ.pcs.values()) trocarFaixaVoz(v, faixa);
    aplicarPortao();
    renderVoz();
    aplicarSaida();
  }

  function medicaoVoz(d) {
    if (!d || typeof d.nivel !== 'number') return;
    VOZ.aberto = !!d.aberto;
    if (VOZ.aoMedir) VOZ.aoMedir(d);
  }

  // ----- apertar-para-falar -----
  const BOTOES_MOUSE = { 1: 'MouseMiddle', 3: 'MouseBack', 4: 'MouseForward' };
  const ehModificador = (code) => /^(Control|Shift|Alt)(Left|Right)$/.test(code);
  function definirPtt(apertado) {
    if (VOZ.ptt === apertado) return;
    VOZ.ptt = apertado;
    VOZ.mic?.portao.port.postMessage({ ptt: apertado });
  }
  // No navegador (ou programa antigo) a tecla só funciona com a janela em foco
  const pttNaPagina = () => VOZ.cfg.modo === 'ptt' && !!VOZ.cfg.atalho && !PROGRAMA?.ptt && !VOZ.gravandoPtt;
  function combinaPtt(code, e) {
    const a = VOZ.cfg.atalho;
    if (!a || a.code !== code) return false;
    if (ehModificador(code) || code.startsWith('Mouse')) return true;
    // os modificadores escolhidos precisam estar apertados; outros a mais não atrapalham
    return (!a.ctrl || e.ctrlKey) && (!a.alt || e.altKey) && (!a.shift || e.shiftKey);
  }
  window.addEventListener('keydown', (e) => {
    if (!pttNaPagina() || e.repeat || !combinaPtt(e.code, e)) return;
    const digitando = e.target.closest?.('input, textarea, select, [contenteditable="true"]');
    if (digitando && !e.ctrlKey && !e.altKey && e.key.length === 1) return; // escrevendo no chat
    definirPtt(true);
  }, true);
  window.addEventListener('keyup', (e) => {
    const a = VOZ.cfg.atalho;
    if (!VOZ.ptt || PROGRAMA?.ptt || !a) return;
    const soltouModificador = (a.ctrl && /^Control/.test(e.code)) || (a.alt && /^Alt/.test(e.code)) || (a.shift && /^Shift/.test(e.code));
    if (a.code === e.code || soltouModificador) definirPtt(false);
  }, true);
  window.addEventListener('mousedown', (e) => {
    const code = BOTOES_MOUSE[e.button];
    if (code && pttNaPagina() && VOZ.cfg.atalho?.code === code) {
      e.preventDefault();
      definirPtt(true);
    }
  }, true);
  window.addEventListener('mouseup', (e) => {
    const code = BOTOES_MOUSE[e.button];
    if (code && VOZ.cfg.atalho?.code === code && !PROGRAMA?.ptt) {
      e.preventDefault();
      definirPtt(false);
    }
  }, true);
  window.addEventListener('blur', () => { if (!PROGRAMA?.ptt) definirPtt(false); });
  PROGRAMA?.aoPtt?.((apertado) => { if (!VOZ.gravandoPtt) definirPtt(!!apertado); });

  // ----- conexões de voz -----
  function sincronizarVoz() {
    const vizinhos = S.sala ? vizinhosDeSala() : new Set();
    for (const id of [...VOZ.pcs.keys()]) if (!vizinhos.has(id)) fecharVoz(id);
    for (const id of vizinhos) {
      if (VOZ.pcs.has(id)) continue;
      if (S.myId < id) iniciarVoz(id).catch(() => {});
      else if (!VOZ.esperando.has(id)) {
        // quem responde espera a oferta; se ela não vier, pede de novo
        VOZ.esperando.add(id);
        setTimeout(() => {
          VOZ.esperando.delete(id);
          if (!VOZ.pcs.has(id) && vizinhosDeSala().has(id)) sinal(id, { k: 'voz-oi' });
        }, 4000);
      }
    }
    for (const [id, v] of VOZ.pcs) aplicarSomDaVoz(id, v);
    atualizarMicrofone();
  }

  // ----- câmera: vai pela conexão de voz, numa faixa de vídeo -----
  // Liga e desliga sem refazer a conexão (a faixa já existe; só troca o que vai nela). Pequena e
  // leve: até 640x360, 24 quadros e ~450 kbps para cada pessoa da sala, para não pesar na
  // internet de ninguém nem no TURN.
  const CAM = { stream: null, faixa: null, ligando: false };
  const CAM_KBPS = 450;
  const trCamera = (pc) => pc.getTransceivers().find((t) => t.receiver?.track?.kind === 'video');
  function limitarCamera(sender) {
    try {
      const p = sender.getParameters();
      if (!p.encodings?.length) return;
      p.encodings[0].maxBitrate = CAM_KBPS * 1000;
      p.encodings[0].maxFramerate = 24;
      sender.setParameters(p).catch(() => {});
    } catch { /* tenta de novo quando conectar */ }
  }
  async function ligarFaixaDeCamera(tr) {
    if (!tr) return;
    tr.direction = 'sendrecv';
    await tr.sender.replaceTrack(CAM.faixa || null).catch(() => {});
    limitarCamera(tr.sender);
  }
  async function ligarCamera() {
    if (CAM.faixa || CAM.ligando || !S.sala) return;
    CAM.ligando = true;
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 360 }, frameRate: { ideal: 24, max: 24 } }, audio: false });
      if (!S.sala) { s.getTracks().forEach((t) => t.stop()); return; }
      CAM.stream = s;
      CAM.faixa = s.getVideoTracks()[0];
      CAM.faixa.contentHint = 'motion';
      CAM.faixa.onended = () => desligarCamera(); // a câmera foi desconectada
      for (const v of VOZ.pcs.values()) {
        const tr = trCamera(v.pc);
        if (tr) { await tr.sender.replaceTrack(CAM.faixa).catch(() => {}); limitarCamera(tr.sender); }
      }
      api('state', { sala: S.sala, live: S.live, ...estadoVoz() }).catch(() => {});
    } catch (e) {
      const n = e?.name;
      toast(n === 'NotAllowedError'
        ? (PROGRAMA && !PROGRAMA.camera ? 'Feche e abra o programa para atualizar: a versão nova libera a câmera.' : 'A câmera foi bloqueada. Libere no cadeado ao lado do endereço.')
        : n === 'NotFoundError' || n === 'OverconstrainedError' ? 'Nenhuma câmera encontrada.'
          : n === 'NotReadableError' ? 'A câmera está sendo usada por outro programa.' : 'Não consegui ligar a câmera.', 7000);
    } finally {
      CAM.ligando = false;
      renderPaineis();
      renderCameras();
    }
  }
  function desligarCamera(avisarServidor = true) {
    if (!CAM.faixa) return;
    CAM.stream.getTracks().forEach((t) => t.stop());
    CAM.stream = null;
    CAM.faixa = null;
    for (const v of VOZ.pcs.values()) trCamera(v.pc)?.sender.replaceTrack(null).catch(() => {});
    if (avisarServidor && S.sala) api('state', { sala: S.sala, live: S.live, ...estadoVoz() }).catch(() => {});
    renderPaineis();
    renderCameras();
  }
  // As câmeras de quem está na sua sala, numa faixa em cima do palco (clique aumenta)
  const CAMV = new Map(); // id -> elemento
  function renderCameras() {
    const faixa = $('#camFaixa');
    const quem = S.sala && S.view === S.sala
      ? S.users.filter((u) => u.sala === S.sala && (u.id === S.myId ? !!CAM.faixa : u.cam && VOZ.pcs.get(u.id)?.cam))
      : [];
    const ids = new Set(quem.map((u) => u.id));
    for (const [id, el] of CAMV) if (!ids.has(id)) { el.querySelector('video').srcObject = null; el.remove(); CAMV.delete(id); }
    for (const u of quem) {
      let el = CAMV.get(u.id);
      if (!el) {
        el = document.createElement('button');
        el.type = 'button';
        el.className = 'cam-tile';
        el.innerHTML = '<video autoplay muted playsinline></video><span class="cam-nome"></span>';
        el.addEventListener('click', () => el.classList.toggle('grande'));
        CAMV.set(u.id, el);
      }
      const eu = u.id === S.myId;
      el.classList.toggle('eu', eu);
      el.querySelector('.cam-nome').textContent = eu ? `${u.name} (você)` : u.name;
      el.title = 'Clique para aumentar ou diminuir';
      const video = el.querySelector('video');
      const fonte = eu ? CAM.stream : VOZ.pcs.get(u.id)?.cam;
      if (video.srcObject !== fonte) { video.srcObject = fonte; video.play().catch(() => {}); }
      faixa.appendChild(el); // mantém a ordem da lista
    }
    faixa.hidden = quem.length === 0;
  }

  // ----- sons (soundboard) pela chamada -----
  // Vão numa segunda faixa de áudio da conexão de voz, separada da voz: assim cada pessoa
  // controla o volume (ou silencia) os sons de cada um sem mexer na voz dele.
  let EFEITOS = null; // { dest, faixa }
  function faixaDeEfeitos() {
    if (!EFEITOS) {
      const c = audioCtx();
      if (!c) return null;
      const dest = c.createMediaStreamDestination();
      EFEITOS = { dest, faixa: dest.stream.getAudioTracks()[0] };
    }
    return EFEITOS.faixa;
  }
  async function ligarFaixaDeEfeitos(tr) {
    if (!tr) return;
    tr.direction = 'sendrecv';
    const f = faixaDeEfeitos();
    if (f) await tr.sender.replaceTrack(f).catch(() => {});
  }

  function novaVoz(id) {
    fecharVoz(id);
    const pc = new RTCPeerConnection({ iceServers: S.iceServers });
    const v = { pc, sess: null, pending: [], audio: null, src: null, analisador: null, timer: 0 };
    VOZ.pcs.set(id, v);
    pc.onicecandidate = (e) => {
      if (e.candidate && v.sess) sinal(id, { k: 'voz-ice', sess: v.sess, c: e.candidate.toJSON() });
    };
    pc.ontrack = (e) => {
      const stream = e.streams[0] || new MediaStream([e.track]);
      if (e.track.kind === 'video') { // a câmera
        v.cam = stream;
        return renderCameras();
      }
      // a primeira faixa é a voz; a segunda, os sons
      if (pc.getTransceivers().indexOf(e.transceiver) === 1) ouvirEfeitos(id, v, stream);
      else ouvirVoz(id, v, stream);
    };
    pc.onconnectionstatechange = () => {
      if (VOZ.pcs.get(id) !== v) return;
      clearTimeout(v.timer);
      const st = pc.connectionState;
      if (st === 'connected') {
        VOZ.tentativas.set(id, 0);
        const tc = trCamera(pc);
        if (tc) limitarCamera(tc.sender); // só dá para limitar depois de negociar
        renderCameras();
      } else if (st === 'failed') reconectarVoz(id);
      else if (st === 'disconnected') {
        v.timer = setTimeout(() => { if (VOZ.pcs.get(id) === v && pc.connectionState === 'disconnected') reconectarVoz(id); }, 7000);
      }
    };
    return v;
  }

  function fecharVoz(id) {
    const v = VOZ.pcs.get(id);
    if (!v) return;
    VOZ.pcs.delete(id);
    v.cam = null;
    setTimeout(renderCameras, 0);
    clearTimeout(v.timer);
    try { v.pc.close(); } catch { /* ok */ }
    if (v.audio) {
      v.audio.pause();
      v.audio.srcObject = null;
    }
    try { v.src?.disconnect(); } catch { /* ok */ }
    try { v.ganho?.disconnect(); } catch { /* ok */ }
    if (v.fx) {
      v.fx.audio.pause();
      v.fx.audio.srcObject = null;
      try { v.fx.src?.disconnect(); } catch { /* ok */ }
      try { v.fx.ganho?.disconnect(); } catch { /* ok */ }
    }
    VOZ.ultimaFala.delete(id);
  }
  function fecharTodaVoz() {
    for (const id of [...VOZ.pcs.keys()]) fecharVoz(id);
    VOZ.tentativas.clear();
  }

  async function iniciarVoz(id) {
    const v = novaVoz(id);
    v.sess = Math.random().toString(36).slice(2, 10);
    const tr = v.pc.addTransceiver('audio', { direction: 'sendrecv' });
    if (VOZ.mic) await tr.sender.replaceTrack(VOZ.mic.faixa).catch(() => {});
    // a faixa dos sons só vai para quem sabe recebê-la (página antiga trocaria a voz por ela)
    if (userById(id)?.efeitos) await ligarFaixaDeEfeitos(v.pc.addTransceiver('audio', { direction: 'sendrecv' }));
    // a faixa da câmera também só vai para quem sabe recebê-la
    if (userById(id)?.camOk) await ligarFaixaDeCamera(v.pc.addTransceiver('video', { direction: 'sendrecv' }));
    const oferta = await v.pc.createOffer();
    if (VOZ.pcs.get(id) !== v) return;
    await v.pc.setLocalDescription(oferta);
    sinal(id, { k: 'voz-offer', sess: v.sess, sdp: v.pc.localDescription.toJSON() });
  }

  async function vozOferta(id, d) {
    if (!S.sala || typeof d.sess !== 'string') return;
    const v = novaVoz(id);
    v.sess = d.sess;
    await v.pc.setRemoteDescription(d.sdp);
    const tr = v.pc.getTransceivers()[0];
    if (tr) {
      tr.direction = 'sendrecv';
      if (VOZ.mic) await tr.sender.replaceTrack(VOZ.mic.faixa).catch(() => {});
    }
    const t1 = v.pc.getTransceivers()[1];
    if (t1?.receiver.track.kind === 'audio') await ligarFaixaDeEfeitos(t1); // a faixa dos sons, se quem ofereceu mandou
    await ligarFaixaDeCamera(trCamera(v.pc)); // e a da câmera
    const resposta = await v.pc.createAnswer();
    if (VOZ.pcs.get(id) !== v) return;
    await v.pc.setLocalDescription(resposta);
    sinal(id, { k: 'voz-answer', sess: v.sess, sdp: v.pc.localDescription.toJSON() });
    const pend = v.pending;
    v.pending = [];
    for (const p of pend) if (p.sess === v.sess) v.pc.addIceCandidate(p.c).catch(() => {});
  }

  async function vozResposta(id, d) {
    const v = VOZ.pcs.get(id);
    if (!v || v.sess !== d.sess || v.pc.signalingState !== 'have-local-offer') return;
    await v.pc.setRemoteDescription(d.sdp);
    const pend = v.pending;
    v.pending = [];
    for (const p of pend) if (p.sess === v.sess) v.pc.addIceCandidate(p.c).catch(() => {});
  }

  function vozIce(id, d) {
    const v = VOZ.pcs.get(id);
    if (!v) return;
    if (d.sess === v.sess && v.pc.remoteDescription) v.pc.addIceCandidate(d.c).catch(() => {});
    else {
      v.pending.push(d);
      if (v.pending.length > 100) v.pending.shift();
    }
  }

  function reconectarVoz(id) {
    const n = (VOZ.tentativas.get(id) || 0) + 1;
    VOZ.tentativas.set(id, n);
    if (n > 4) return;
    setTimeout(() => {
      if (!vizinhosDeSala().has(id)) return;
      if (S.myId < id) iniciarVoz(id).catch(() => {});
      else sinal(id, { k: 'voz-oi' });
    }, 1500 * n);
  }

  // ----- ouvir os outros -----
  function aplicarSomDaVoz(id, v) {
    aplicarSomDosEfeitos(id, v);
    if (!v.audio) return;
    const cfg = volumeDaVoz(id);
    v.calado = VOZ.surdo || !!userById(id)?.silenciado || cfg.mudo;
    const vol = v.calado ? 0 : cfg.v;
    if (vol > 1 && v.src) {
      // acima de 100%: o som passa por um amplificador
      const c = audioCtx();
      if (!v.ganho) {
        v.ganho = c.createGain();
        v.src.connect(v.ganho);
        v.ganho.connect(c.destination);
      }
      v.ganho.gain.value = vol;
      v.audio.muted = true; // continua tocando (o navegador precisa), mas sem som por aqui
    } else {
      if (v.ganho) {
        try { v.ganho.disconnect(); } catch { /* ok */ }
        try { v.src?.disconnect(v.ganho); } catch { /* ok */ }
        v.ganho = null;
      }
      v.audio.muted = v.calado;
      v.audio.volume = Math.min(1, vol);
    }
  }
  function ouvirVoz(id, v, stream) {
    if (!v.audio) {
      v.audio = new Audio();
      v.audio.autoplay = true;
      definirSaida(v.audio);
    }
    v.audio.srcObject = stream;
    v.audio.play().catch(() => { /* destrava no próximo clique */ });
    try {
      const c = audioCtx();
      try { v.src?.disconnect(); } catch { /* ok */ }
      try { v.ganho?.disconnect(); } catch { /* ok */ }
      v.ganho = null;
      v.src = c.createMediaStreamSource(stream);
      v.analisador = c.createAnalyser();
      v.analisador.fftSize = 512;
      v.src.connect(v.analisador);
    } catch { v.analisador = null; }
    aplicarSomDaVoz(id, v);
  }
  function ouvirEfeitos(id, v, stream) {
    if (!v.fx) {
      v.fx = { audio: new Audio(), src: null, ganho: null };
      v.fx.audio.autoplay = true;
      definirSaida(v.fx.audio);
    }
    v.fx.audio.srcObject = stream;
    v.fx.audio.play().catch(() => { /* destrava no próximo clique */ });
    try { v.fx.src?.disconnect(); } catch { /* ok */ }
    try { v.fx.ganho?.disconnect(); } catch { /* ok */ }
    v.fx.ganho = null;
    try { v.fx.src = audioCtx().createMediaStreamSource(stream); } catch { v.fx.src = null; }
    aplicarSomDosEfeitos(id, v);
  }
  function aplicarSomDosEfeitos(id, v) {
    const fx = v.fx;
    if (!fx) return;
    const cfg = volumeDosEfeitos(id);
    const calado = VOZ.surdo || !!userById(id)?.silenciado || cfg.mudo;
    const vol = calado ? 0 : cfg.v;
    if (vol > 1 && fx.src) {
      // acima de 100%: passa por um amplificador
      if (!fx.ganho) {
        fx.ganho = audioCtx().createGain();
        fx.src.connect(fx.ganho);
        fx.ganho.connect(audioCtx().destination);
      }
      fx.ganho.gain.value = vol;
      fx.audio.muted = true;
    } else {
      if (fx.ganho) {
        try { fx.ganho.disconnect(); } catch { /* ok */ }
        try { fx.src?.disconnect(fx.ganho); } catch { /* ok */ }
        fx.ganho = null;
      }
      fx.audio.muted = calado;
      fx.audio.volume = Math.min(1, vol);
    }
  }
  function destravarVozes() {
    for (const v of VOZ.pcs.values()) {
      if (v.audio?.paused && v.audio.srcObject) v.audio.play().catch(() => {});
      if (v.fx?.audio.paused && v.fx.audio.srcObject) v.fx.audio.play().catch(() => {});
    }
  }
  document.addEventListener('pointerdown', destravarVozes, true);
  document.addEventListener('keydown', destravarVozes, true);

  // Quem está falando: contorno verde no avatar
  const bufVoz = new Float32Array(512);
  let tiqueVoz = 0;
  setInterval(() => {
    if (MODO_LEVE && ++tiqueVoz % 3) return;
    const agora = Date.now();
    if (VOZ.aberto && transmitindoVoz()) VOZ.ultimaFala.set(S.myId, agora);
    for (const [id, v] of VOZ.pcs) {
      if (!v.analisador || v.calado) continue;
      v.analisador.getFloatTimeDomainData(bufVoz);
      let soma = 0;
      for (const x of bufVoz) soma += x * x;
      if (10 * Math.log10(soma / bufVoz.length + 1e-12) > -55) VOZ.ultimaFala.set(id, agora);
    }
    const falando = new Set();
    for (const [id, t] of VOZ.ultimaFala) if (agora - t < 300) falando.add(id);
    VOZ.falando = falando;
    for (const el of document.querySelectorAll('[data-voz]')) el.classList.toggle('falando', falando.has(el.dataset.voz));
  }, 100);

  // ----- botões -----
  function mudouVoz() {
    guardarVoz();
    for (const [id, v] of VOZ.pcs) aplicarSomDaVoz(id, v);
    aplicarMudoEco(); // as transmissões também ficam mudas quando a sala está muda
    if (S.sala) api('state', { sala: S.sala, live: S.live, ...estadoVoz() }).catch(() => {});
    atualizarMicrofone();
    renderTudo();
  }
  function alternarMudo() {
    if (VOZ.mudo || VOZ.surdo) {
      if (silenciado()) return toast('Um admin silenciou você: o microfone fica desligado até o silêncio acabar.');
      VOZ.mudo = false;
      if (VOZ.surdo) {
        VOZ.surdo = false;
        VOZ.mudoAntes = null;
      }
      if (VOZ.cfg.modo === 'ptt' && !VOZ.cfg.atalho) toast('Escolha a tecla do apertar-para-falar em Configurações → Voz e áudio.', 6000);
    } else {
      VOZ.mudo = true;
    }
    mudouVoz();
  }
  function alternarSurdo() {
    setTimeout(aplicarVolumeDJ, 0); // o DJ segue o "som da sala"
    if (VOZ.surdo) {
      VOZ.surdo = false;
      if (VOZ.mudoAntes !== null) VOZ.mudo = VOZ.mudoAntes;
      VOZ.mudoAntes = null;
    } else {
      VOZ.surdo = true;
      VOZ.mudoAntes = VOZ.mudo;
      VOZ.mudo = true; // mutar a sala também desliga o microfone
    }
    mudouVoz();
  }

  function pintarBotaoDeMic(b) {
    const mudo = VOZ.mudo || silenciado();
    b.innerHTML = icon(mudo ? 'micOff' : 'mic');
    b.classList.toggle('desligado', mudo);
    b.title = silenciado() ? 'Um admin silenciou você' : mudo ? 'Ligar o microfone' : 'Desligar o microfone (mudo)';
    b.setAttribute('aria-label', b.title);
    b.setAttribute('aria-pressed', String(mudo));
  }
  function pintarBotaoDeSurdo(b) {
    b.innerHTML = icon(VOZ.surdo ? 'foneOff' : 'fone');
    b.classList.toggle('desligado', VOZ.surdo);
    b.title = VOZ.surdo ? 'Ligar o som da sala' : 'Mutar a sala (você para de ouvir e o microfone desliga)';
    b.setAttribute('aria-label', b.title);
    b.setAttribute('aria-pressed', String(VOZ.surdo));
  }
  // os mesmos dois botões na barra de baixo de cada transmissão (aparecem só na tela cheia)
  function vozNoTile(t) {
    pintarBotaoDeMic(t.el.querySelector('[data-act="voz-mic"]'));
    pintarBotaoDeSurdo(t.el.querySelector('[data-act="voz-surdo"]'));
  }
  function renderVoz() {
    pintarBotaoDeMic($('#vpMic'));
    pintarBotaoDeSurdo($('#vpSurdo'));
    for (const t of S.tiles.values()) vozNoTile(t);
  }

  // ícones de mudo / sala muda ao lado do nome de cada pessoa da sala
  function vozIcones(u) {
    if (!u.sala) return '';
    const paraMim = u.id !== S.myId && VOLUMES_VOZ[u.name]?.mudo ? `<span class="voz-icone" title="Voz silenciada para você">${icon('mute')}</span>` : '';
    const somRecente = SOM_RECENTE.get(u.id);
    const tocou = somRecente && somRecente.ate > Date.now() ? `<span class="voz-som" title="Tocou: ${esc(somRecente.nome)}">${esc(somRecente.emoji)}</span>` : '';
    const sonsMudos = u.id !== S.myId && VOLUMES_EFEITOS[u.name]?.mudo ? `<span class="voz-icone" title="Sons silenciados para você">${icon('somOff')}</span>` : '';
    return tocou + paraMim + sonsMudos + vozIconesDoUsuario(u);
  }
  const SOM_RECENTE = new Map(); // id -> { emoji, nome, ate }
  function vozIconesDoUsuario(u) {
    if (u.silenciado) return `<span class="voz-icone vermelho" title="Silenciado por um admin">${icon('micOff')}</span>`;
    if (u.surdo) return `<span class="voz-icone" title="Mutou a sala">${icon('foneOff')}</span>`;
    if (u.mudo) return `<span class="voz-icone" title="Microfone desligado">${icon('micOff')}</span>`;
    return '';
  }
  const avatarVoz = (u) => avatar(u).replace('<div class="avatar', `<div data-voz="${esc(u.id)}" class="avatar`);

  // ----- atalhos para mutar o microfone e mutar a sala -----
  // Valem as mesmas regras dos atalhos globais dos sons: Ctrl ou Alt com uma tecla, ou F1 a F24
  // (assim não atrapalham a digitação em outros programas). No programa funcionam dentro do jogo.
  function atalhoDeVoz(a) {
    const teclas = /^(Key[A-Z]|Digit\d|Numpad\d|F([1-9]|1\d|2[0-4])|Space|Tab|Enter|Backspace|Insert|Delete|Home|End|PageUp|PageDown|Arrow(Up|Down|Left|Right)|Numpad(Add|Subtract|Multiply|Divide|Decimal))$/;
    if (!a || typeof a !== 'object' || a.meta || typeof a.code !== 'string' || !teclas.test(a.code)) return null;
    if (!a.ctrl && !a.alt && !/^F\d/.test(a.code)) return null;
    return { code: a.code, ctrl: !!a.ctrl, alt: !!a.alt, shift: !!a.shift };
  }
  // som curtinho de confirmação (só você ouve): sobe ao ligar, desce ao desligar
  function somDeConfirmacao(sobe, grave) {
    const c = audioCtx();
    if (!c) return;
    if (c.state !== 'running') c.resume().catch(() => {});
    const base = grave ? 392 : 587.3;
    const notas = sobe ? [base, base * 1.335] : [base * 1.335, base];
    const t0 = c.currentTime + 0.02;
    notas.forEach((f, i) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'triangle';
      o.frequency.value = f;
      const t = t0 + i * 0.09;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      o.connect(g).connect(c.destination);
      o.start(t);
      o.stop(t + 0.18);
    });
  }
  function alternarMudoPorAtalho() {
    if (silenciado()) return toast('Um admin silenciou você: o microfone fica desligado até o silêncio acabar.');
    alternarMudo();
    const ligado = !VOZ.mudo && !VOZ.surdo;
    somDeConfirmacao(ligado, false);
    toast(ligado ? 'Microfone ligado' : 'Microfone desligado', 1800);
  }
  function alternarSurdoPorAtalho() {
    alternarSurdo();
    somDeConfirmacao(!VOZ.surdo, true);
    toast(VOZ.surdo ? 'Sala mutada: você não ouve nada e o microfone desligou' : 'Som da sala de volta', 2200);
  }

  // ----- volume de cada voz (só muda o que você ouve) -----
  // Guardado pelo nome, como o volume das transmissões. Até 100% o som sai pelo caminho normal
  // (o cancelamento de eco funciona melhor assim); acima disso passa por um amplificador.
  const VOLUMES_VOZ = salvo.volVoz && typeof salvo.volVoz === 'object' ? { ...salvo.volVoz } : {};
  function volumeDaVoz(id) {
    const x = VOLUMES_VOZ[userById(id)?.name];
    return {
      v: typeof x?.v === 'number' ? Math.min(2, Math.max(0, x.v)) : 1,
      mudo: x?.mudo === true,
    };
  }
  const VOLUMES_EFEITOS = salvo.volEfeitos && typeof salvo.volEfeitos === 'object' ? { ...salvo.volEfeitos } : {};
  // volume dos sons de entrada dos outros (só para você; 0 = não tocar)
  let VOL_ENTRADA = typeof salvo.volEntrada === 'number' ? Math.min(1, Math.max(0, salvo.volEntrada)) : 1;
  function volumeDosEfeitos(id) {
    const x = VOLUMES_EFEITOS[userById(id)?.name];
    return {
      v: typeof x?.v === 'number' ? Math.min(2, Math.max(0, x.v)) : 1,
      mudo: x?.mudo === true,
    };
  }
  function guardarVolumeDosEfeitos(id, mudanca) {
    const nome = userById(id)?.name;
    if (!nome) return;
    const novo = { ...volumeDosEfeitos(id), ...mudanca };
    if (novo.v === 1 && !novo.mudo) delete VOLUMES_EFEITOS[nome];
    else VOLUMES_EFEITOS[nome] = novo;
    salvar({ volEfeitos: VOLUMES_EFEITOS });
    const v = VOZ.pcs.get(id);
    if (v) aplicarSomDosEfeitos(id, v);
  }
  function guardarVolumeDaVoz(id, mudanca) {
    const nome = userById(id)?.name;
    if (!nome) return;
    const novo = { ...volumeDaVoz(id), ...mudanca };
    if (novo.v === 1 && !novo.mudo) delete VOLUMES_VOZ[nome];
    else VOLUMES_VOZ[nome] = novo;
    salvar({ volVoz: VOLUMES_VOZ });
    const v = VOZ.pcs.get(id);
    if (v) aplicarSomDaVoz(id, v);
  }
  function fecharVolumeDaVoz() {
    const el = $('#volVoz');
    if (!el) return;
    el.remove();
    if (VOZ.volumeMudou) { VOZ.volumeMudou = false; renderTudo(); }
  }
  function abrirVolumeDaVoz(id, ancora) {
    const u = userById(id);
    if (!u || id === S.myId) return;
    const jaAberto = $('#volVoz')?.dataset.uid === id;
    fecharVolumeDaVoz();
    if (jaAberto) return;
    const cfg = volumeDaVoz(id);
    const fx = volumeDosEfeitos(id);
    const el = document.createElement('div');
    el.className = 'vol-voz';
    el.id = 'volVoz';
    el.dataset.uid = id;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', `Volume da voz de ${u.name}`);
    el.innerHTML = `<div class="vv-topo">${avatar(u)}<strong class="ellipsis">${esc(u.name)}</strong></div>
      <div class="vv-linha"><span>Volume da voz</span><span class="vv-pct">${Math.round(cfg.v * 100)}%</span></div>
      <input type="range" class="vv-voz" min="0" max="2" step="0.05" value="${cfg.v}" aria-label="Volume da voz de ${esc(u.name)}">
      <label class="sons-check"><input type="checkbox" class="vv-mudo"${cfg.mudo ? ' checked' : ''}> Silenciar a voz para mim</label>
      <div class="vv-linha vv-sep"><span>Volume dos sons</span><span class="vv-pct vv-pct-fx">${Math.round(fx.v * 100)}%</span></div>
      <input type="range" class="vv-fx" min="0" max="2" step="0.05" value="${fx.v}" aria-label="Volume dos sons que ${esc(u.name)} toca">
      <label class="sons-check"><input type="checkbox" class="vv-fx-mudo"${fx.mudo ? ' checked' : ''}> Silenciar os sons para mim</label>
      <div class="vv-rodape"><span class="vo-dica">Só muda o que você ouve.</span><button type="button" class="btn sm ghost vv-reset">100%</button></div>`;
    document.body.appendChild(el);
    const r = ancora.getBoundingClientRect();
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const x = Math.min(innerWidth - w - 8, Math.max(8, r.left + r.width / 2 - w / 2));
    const y = r.bottom + 8 + h < innerHeight ? r.bottom + 8 : Math.max(8, r.top - h - 8);
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    const faixa = el.querySelector('.vv-voz');
    const pct = el.querySelector('.vv-pct');
    const faixaFx = el.querySelector('.vv-fx');
    const pctFx = el.querySelector('.vv-pct-fx');
    faixaFx.addEventListener('input', () => {
      const v = Number(faixaFx.value);
      pctFx.textContent = `${Math.round(v * 100)}%`;
      guardarVolumeDosEfeitos(id, { v });
    });
    el.querySelector('.vv-fx-mudo').addEventListener('change', (e) => {
      guardarVolumeDosEfeitos(id, { mudo: e.target.checked });
      renderTudo();
    });
    faixa.addEventListener('input', () => {
      const v = Number(faixa.value);
      pct.textContent = `${Math.round(v * 100)}%`;
      guardarVolumeDaVoz(id, { v });
    });
    el.querySelector('.vv-mudo').addEventListener('change', (e) => {
      guardarVolumeDaVoz(id, { mudo: e.target.checked });
      VOZ.volumeMudou = true;
    });
    el.querySelector('.vv-reset').addEventListener('click', () => {
      faixa.value = '1';
      pct.textContent = '100%';
      guardarVolumeDaVoz(id, { v: 1 });
      faixaFx.value = '1';
      pctFx.textContent = '100%';
      guardarVolumeDosEfeitos(id, { v: 1 });
    });
    faixa.focus();
  }
  // clicar em alguém da sala (na lista da esquerda ou em cima da transmissão) abre o volume
  document.addEventListener('click', (e) => {
    const alvo = e.target.closest?.('[data-pessoa]');
    if (alvo) {
      e.preventDefault();
      return abrirVolumeDaVoz(alvo.dataset.pessoa, alvo);
    }
    if ($('#volVoz') && !e.target.closest('#volVoz')) fecharVolumeDaVoz();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('#volVoz')) { e.preventDefault(); fecharVolumeDaVoz(); }
  }, true);

  // ----- janela "Opções de áudio" -----
  async function montarAudio(painel) {
    let cfg = { ...VOZ.cfg };
    const pct = (db) => Math.max(0, Math.min(100, ((db + 80) / 80) * 100));
    painel.innerHTML = tituloCfg('voz') + `<div class="voz-opcoes" id="vozOpcoes">
        <label class="vo-campo"><span class="ap-rotulo">Microfone</span>
          <select id="voDispositivo"><option value="">Padrão do sistema</option></select></label>
        <div class="vo-campo"><label class="ap-rotulo" for="voSaida">Saída de áudio (alto-falante ou fone)</label>
          <div class="vo-linha"><select id="voSaida"${PODE_ESCOLHER_SAIDA ? '' : ' disabled'}><option value="">Padrão do sistema</option></select>
            <button type="button" class="btn sm" id="voTestarSaida">Testar som</button></div>
          ${PODE_ESCOLHER_SAIDA ? '' : '<p class="vo-dica">Este navegador não deixa escolher a saída: o som sai no padrão do sistema. No Chrome, no Edge e no programa para Windows dá para escolher.</p>'}</div>
        <div><span class="ap-rotulo">Quando o microfone abre</span>
          <div class="segmento" role="radiogroup" aria-label="Modo do microfone">
            <label><input type="radio" name="vmodo" value="voz"${cfg.modo === 'voz' ? ' checked' : ''}><span>Quando eu falo</span></label>
            <label><input type="radio" name="vmodo" value="ptt"${cfg.modo === 'ptt' ? ' checked' : ''}><span>Apertar para falar</span></label>
          </div></div>
        <div id="voPtt">
          <span class="ap-rotulo">Tecla do apertar-para-falar</span>
          <div class="sb-atalho"><kbd id="voAtalho"></kbd><button type="button" class="btn sm" id="voGravar">Gravar tecla</button></div>
          <p class="vo-dica">${PROGRAMA?.ptt
            ? 'Funciona até dentro de jogos. Pode ser uma tecla, uma combinação ou um botão do mouse (meio ou laterais).'
            : 'No navegador, só funciona com esta janela em foco. No programa para Windows, funciona até dentro de jogos.'}</p>
        </div>
        <div>
          <span class="ap-rotulo">Teste do microfone</span>
          <div class="medidor" id="voMedidor" aria-hidden="true"><div class="nivel"></div><div class="marca"></div></div>
          <div id="voSens">
            <label class="sons-check"><input type="checkbox" id="voAuto"${cfg.sensibilidade === 'auto' ? ' checked' : ''}> Sensibilidade automática (recomendado)</label>
            <input type="range" id="voLimiar" min="-80" max="-10" step="1" value="${cfg.sensibilidade === 'auto' ? -50 : cfg.sensibilidade}" aria-label="Sensibilidade do microfone">
          </div>
          <p class="vo-dica" id="voMedDica"></p>
        </div>
        <label class="sons-check"><input type="checkbox" id="voRuido"${cfg.ruido ? ' checked' : ''}> Supressão de ruído (tira barulho de teclado, ventilador e fundo)</label>
        <div class="vo-atalhos"><span class="ap-rotulo">Atalhos</span>
          <div class="vo-atalho"><span>Ligar e desligar o microfone</span><kbd data-ver="atalhoMudo"></kbd>
            <button type="button" class="btn sm" data-gravar="atalhoMudo">Gravar</button><button type="button" class="btn sm ghost" data-limpar="atalhoMudo">Tirar</button></div>
          <div class="vo-atalho"><span>Mutar e desmutar a sala</span><kbd data-ver="atalhoSurdo"></kbd>
            <button type="button" class="btn sm" data-gravar="atalhoSurdo">Gravar</button><button type="button" class="btn sm ghost" data-limpar="atalhoSurdo">Tirar</button></div>
          <p class="vo-dica">Use Ctrl ou Alt com uma tecla (ex.: Ctrl+M) ou uma das teclas F1 a F24. ${PROGRAMA
            ? 'Funcionam até dentro de jogos, com um somzinho de confirmação.'
            : 'No navegador, só com esta janela em foco. No programa para Windows, funcionam até dentro de jogos.'}</p>
        </div>
        <p class="vo-dica">O cancelamento de eco fica sempre ligado. Com fone de ouvido o som fica ainda melhor.</p>
      </div>`;
    const caixa = $('#vozOpcoes');
    const sel = $('#voDispositivo');
    const nivel = caixa.querySelector('.medidor .nivel');
    const marca = caixa.querySelector('.medidor .marca');
    const limiar = $('#voLimiar');

    const aplicar = () => {
      VOZ.teste = document.body.contains(caixa);
      VOZ.cfg = validarCfgVoz({ ...cfg, efeito: VOZ.cfg.efeito });
      cfg = { ...VOZ.cfg };
      guardarVoz();
      atualizarMicrofone();
      sincronizarAtalhos();
      mostrar();
    };
    // gravar os atalhos de microfone e de sala (usa a mesma gravação dos sons)
    const gravarAtalho = (campo, btn) => {
      if (SB.gravando) return;
      btn.textContent = 'Aperte as teclas…';
      btn.classList.add('primary');
      SB.gravando = (novo, cancelou) => {
        SB.gravando = null;
        btn.textContent = 'Gravar';
        btn.classList.remove('primary');
        if (!cancelou) {
          const a = atalhoDeVoz(novo);
          const outro = campo === 'atalhoMudo' ? 'atalhoSurdo' : 'atalhoMudo';
          const ptt = cfg.modo === 'ptt' && cfg.atalho;
          if (!a) toast('Use Ctrl ou Alt junto com uma tecla (ex.: Ctrl+M), ou uma das teclas F1 a F24.', 6000);
          else if (mesmoAtalho(a, ATALHO_PARAR)) toast('Alt+0 já é o atalho de "Parar sons".');
          else if (mesmoAtalho(a, ATALHO_LANCE)) toast('Alt+L já é o atalho de salvar o replay.');
          else if (ptt && ptt.code === a.code && !!ptt.ctrl === a.ctrl && !!ptt.alt === a.alt && !!ptt.shift === a.shift) toast('Essa já é a tecla do apertar-para-falar.');
          else {
            if (mesmoAtalho(cfg[outro], a)) cfg[outro] = null;
            const som = SB.slots.find((x) => mesmoAtalho(x.atalho, a));
            if (som) {
              som.atalho = null;
              guardarSB();
              toast(`O atalho ${textoAtalho(a)} saiu do som "${som.nome}".`, 5000);
            }
            cfg[campo] = a;
          }
        }
        aplicar();
      };
      sincronizarAtalhos(); // solta os atalhos globais enquanto grava
    };
    caixa.addEventListener('click', (e) => {
      const g = e.target.closest('[data-gravar]');
      if (g) return gravarAtalho(g.dataset.gravar, g);
      const l = e.target.closest('[data-limpar]');
      if (l) {
        cfg[l.dataset.limpar] = null;
        aplicar();
      }
    });
    const mostrar = () => {
      if (!document.body.contains(caixa)) return;
      const aviso = !S.sala ? 'Você não está numa sala: é só um teste.'
        : VOZ.surdo || VOZ.mudo || silenciado() ? 'Seu microfone está desligado: é só um teste, ninguém está ouvindo.' : '';
      $('#voPtt').hidden = cfg.modo !== 'ptt';
      $('#voSens').hidden = cfg.modo !== 'voz';
      marca.hidden = cfg.modo !== 'voz';
      $('#voAtalho').textContent = cfg.atalho ? textoAtalho(cfg.atalho) : 'nenhuma';
      for (const k of caixa.querySelectorAll('[data-ver]')) k.textContent = cfg[k.dataset.ver] ? textoAtalho(cfg[k.dataset.ver]) : 'nenhum';
      for (const b of caixa.querySelectorAll('[data-limpar]')) b.hidden = !cfg[b.dataset.limpar];
      limiar.disabled = cfg.sensibilidade === 'auto';
      $('#voMedDica').textContent = cfg.modo === 'ptt'
        ? (cfg.atalho ? `Segure ${textoAtalho(cfg.atalho)} e fale: a barra fica verde enquanto você segura.` : 'Escolha uma tecla para poder falar.')
        : cfg.sensibilidade === 'auto'
          ? 'Fale normalmente: a barra fica verde quando o microfone abre. No automático, o limite (a marca) acompanha o barulho do seu ambiente.'
          : 'Arraste para a direita se o microfone abrir com barulho de fundo, ou para a esquerda se cortar a sua voz.';
      if (aviso) $('#voMedDica').textContent += ` ${aviso}`;
    };
    VOZ.aoMedir = (d) => {
      nivel.style.width = `${pct(d.nivel)}%`;
      const abre = cfg.modo === 'ptt' ? VOZ.ptt : !!d.voz;
      nivel.classList.toggle('aberto', abre);
      marca.style.left = `${pct(d.limiar)}%`;
      if (cfg.sensibilidade === 'auto') limiar.value = String(Math.round(d.limiar));
    };

    async function listarMics() {
      let todos = [];
      try { todos = await navigator.mediaDevices.enumerateDevices(); } catch { todos = []; }
      if (!document.body.contains(sel)) return;
      const ok = (d) => d.deviceId && d.deviceId !== 'default' && d.deviceId !== 'communications';
      const preencher = (el, tipo, rotulo, atual) => {
        const devs = todos.filter((d) => d.kind === tipo && ok(d));
        el.innerHTML = '<option value="">Padrão do sistema</option>'
          + devs.map((d, i) => `<option value="${esc(d.deviceId)}">${esc(d.label || `${rotulo} ${i + 1}`)}</option>`).join('');
        el.value = devs.some((d) => d.deviceId === atual) ? atual : '';
      };
      preencher(sel, 'audioinput', 'Microfone', cfg.dispositivo);
      if (PODE_ESCOLHER_SAIDA) preencher($('#voSaida'), 'audiooutput', 'Saída', cfg.saida);
    }

    caixa.addEventListener('change', (e) => {
      const t = e.target;
      if (t.id === 'voDispositivo') cfg.dispositivo = t.value;
      else if (t.id === 'voSaida') {
        cfg.saida = t.value;
        VOZ.cfg = validarCfgVoz(cfg);
        guardarVoz();
        aplicarSaida().then(tocarTesteDeSaida);
        return;
      }
      else if (t.name === 'vmodo') {
        cfg.modo = t.value;
        if (cfg.modo === 'ptt' && !cfg.atalho) setTimeout(() => $('#voGravar')?.click(), 50);
      } else if (t.id === 'voAuto') cfg.sensibilidade = t.checked ? 'auto' : Number(limiar.value);
      else if (t.id === 'voRuido') cfg.ruido = t.checked;
      else return;
      aplicar();
    });
    limiar.addEventListener('input', () => {
      if (cfg.sensibilidade === 'auto') return;
      cfg.sensibilidade = Number(limiar.value);
      aplicar();
    });

    $('#voTestarSaida').addEventListener('click', tocarTesteDeSaida);

    // gravar a tecla do apertar-para-falar
    $('#voGravar').addEventListener('click', () => {
      if (VOZ.gravandoPtt) return;
      const btn = $('#voGravar');
      VOZ.gravandoPtt = true;
      definirPtt(false);
      if (PROGRAMA?.ptt) { VOZ.pttGlobal = ''; PROGRAMA.ptt(null).catch(() => {}); }
      btn.textContent = 'Aperte a tecla…';
      btn.classList.add('primary');
      let modificador = null;
      const fim = (atalho) => {
        VOZ.cancelarGravacao = null;
        window.removeEventListener('keydown', tecla, true);
        window.removeEventListener('keyup', tecla, true);
        window.removeEventListener('mousedown', mouse, true);
        VOZ.gravandoPtt = false;
        btn.textContent = 'Gravar tecla';
        btn.classList.remove('primary');
        if (atalho) cfg.atalho = atalho;
        aplicar();
      };
      const tecla = (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (e.code.startsWith('Meta')) return;
        if (e.type === 'keydown') {
          if (e.key === 'Escape') return fim(null);
          if (ehModificador(e.code)) { modificador = e.code; return; }
          return fim({ code: e.code, ctrl: e.ctrlKey, alt: e.altKey, shift: e.shiftKey });
        }
        // soltou um modificador sozinho: a tecla é ele mesmo (Ctrl esquerdo, Alt Gr...)
        if (modificador === e.code) fim({ code: e.code, ctrl: false, alt: false, shift: false });
      };
      const mouse = (e) => {
        const code = BOTOES_MOUSE[e.button];
        if (!code) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        fim({ code, ctrl: false, alt: false, shift: false });
      };
      VOZ.cancelarGravacao = () => fim(null);
      window.addEventListener('keydown', tecla, true);
      window.addEventListener('keyup', tecla, true);
      window.addEventListener('mousedown', mouse, true);
    });

    mostrar();
    // microfone ligado enquanto a janela está aberta (só para o medidor, nada sai se você estiver mudo)
    VOZ.teste = true;
    atualizarMicrofone().then(listarMics);
    const aoMudarDispositivos = () => listarMics();
    navigator.mediaDevices?.addEventListener?.('devicechange', aoMudarDispositivos);
    const obs = new MutationObserver(() => {
      if (!$('#modal').hidden && document.body.contains(caixa)) return;
      obs.disconnect();
      navigator.mediaDevices?.removeEventListener?.('devicechange', aoMudarDispositivos);
      VOZ.aoMedir = null;
      VOZ.teste = false;
      VOZ.cancelarGravacao?.();
      if (SB.gravando) SB.gravando(null, true);
      atualizarMicrofone();
    });
    obs.observe($('#modal'), { attributes: true, attributeFilter: ['hidden'] });
    obs.observe($('#modalBody'), { childList: true, subtree: true }); // trocar de aba também desliga o teste
  }

  // ================= Saída de áudio (alto-falante ou fone) =================
  // Vozes, transmissões e sons saem no aparelho escolhido. Se ele for desconectado, o som
  // volta para o padrão do sistema sozinho, e volta para ele quando reconectar.
  const PODE_ESCOLHER_SAIDA = typeof HTMLMediaElement !== 'undefined' && 'setSinkId' in HTMLMediaElement.prototype;
  let saidaAtual = '';
  async function saidasDisponiveis() {
    try {
      return (await navigator.mediaDevices.enumerateDevices())
        .filter((d) => d.kind === 'audiooutput' && d.deviceId && d.deviceId !== 'default' && d.deviceId !== 'communications');
    } catch {
      return [];
    }
  }
  function definirSaida(el) {
    if (!PODE_ESCOLHER_SAIDA || !el || (el.sinkId || '') === saidaAtual) return;
    el.setSinkId(saidaAtual).catch(() => {});
  }
  function definirSaidaDoAudio(c) {
    if (!c?.setSinkId) return;
    const atual = typeof c.sinkId === 'string' ? c.sinkId : '';
    if (atual !== saidaAtual) c.setSinkId(saidaAtual).catch(() => {});
  }
  async function aplicarSaida() {
    if (!PODE_ESCOLHER_SAIDA) return;
    const quer = VOZ.cfg.saida;
    saidaAtual = quer && (await saidasDisponiveis()).some((d) => d.deviceId === quer) ? quer : '';
    definirSaidaDoAudio(actx);
    for (const v of VOZ.pcs.values()) { definirSaida(v.audio); definirSaida(v.fx?.audio); }
    for (const t of S.tiles.values()) definirSaida(t.video);
  }
  navigator.mediaDevices?.addEventListener?.('devicechange', () => aplicarSaida());

  // "Testar som": dois toquinhos curtos na saída escolhida
  function tocarTesteDeSaida() {
    const c = audioCtx();
    if (!c) return;
    if (c.state !== 'running') c.resume().catch(() => {});
    const t0 = c.currentTime + 0.05;
    for (const [i, freq] of [[0, 784], [1, 1046.5]]) {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = t0 + i * 0.16;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.25, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(g).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.4);
    }
  }

  // ================= Indicador de rede (ao lado de "Conectado à sala") =================
  // Com mais gente na sala: ping e perda de pacotes das conexões diretas com cada pessoa.
  // Sozinho: o tempo de resposta do servidor. Atualiza a cada 2 segundos.
  const REDE = { anterior: new WeakMap(), servidor: null, falhasServidor: 0, contagem: 0, medindo: false };
  async function estatisticasDe(pc) {
    const st = await pc.getStats();
    let par = null;
    let recebidos = 0;
    let perdidos = 0;
    let perdaRemota = null;
    st.forEach((r) => {
      if (r.type === 'transport' && r.selectedCandidatePairId) par = st.get(r.selectedCandidatePairId) || par;
      else if (r.type === 'candidate-pair' && r.nominated && r.state === 'succeeded' && !par) par = r;
      else if (r.type === 'inbound-rtp') {
        recebidos += r.packetsReceived || 0;
        perdidos += Math.max(0, r.packetsLost || 0);
      } else if (r.type === 'remote-inbound-rtp' && typeof r.fractionLost === 'number') {
        perdaRemota = Math.max(perdaRemota ?? 0, r.fractionLost);
      }
    });
    const antes = REDE.anterior.get(pc);
    REDE.anterior.set(pc, { recebidos, perdidos });
    const dr = antes ? recebidos - antes.recebidos : 0;
    const dp = antes ? perdidos - antes.perdidos : 0;
    const perda = dr + dp > 20 ? dp / (dr + dp) : null; // só conta com pacotes suficientes
    const rtt = typeof par?.currentRoundTripTime === 'number' ? par.currentRoundTripTime * 1000 : null;
    return { rtt, perda: Math.max(perda ?? 0, perdaRemota ?? 0), temPerda: perda !== null || perdaRemota !== null };
  }

  async function medirRede() {
    if (!S.sala || REDE.medindo) return;
    REDE.medindo = true;
    try {
      if (!navigator.onLine || !$('#connBanner').hidden) {
        return mostrarRede({ nivel: 0, ms: null, linhas: ['Sem conexão com o servidor. Tentando de novo…'] });
      }
      const vizinhos = vizinhosDeSala();
      if (!vizinhos.size) return medirServidor();
      // todas as conexões com cada pessoa (voz e transmissões)
      const porPessoa = new Map();
      const juntar = (id, pc) => { if (vizinhos.has(id) && pc) (porPessoa.get(id) || porPessoa.set(id, []).get(id)).push(pc); };
      for (const [id, v] of VOZ.pcs) juntar(id, v.pc);
      for (const [id, c] of S.inc) juntar(id, c.pc);
      for (const [id, c] of S.out) juntar(id, c.pc);
      const pessoas = [];
      let perda = 0;
      for (const id of vizinhos) {
        const pcs = porPessoa.get(id) || [];
        const nome = userById(id)?.name || 'alguém';
        const ligados = pcs.filter((pc) => pc.connectionState === 'connected');
        if (!ligados.length) {
          const caiu = pcs.some((pc) => pc.connectionState === 'failed' || pc.connectionState === 'disconnected');
          pessoas.push({ nome, rtt: null, caiu });
          continue;
        }
        let rtt = null;
        for (const pc of ligados) {
          const e = await estatisticasDe(pc).catch(() => null);
          if (!e) continue;
          if (e.rtt !== null) rtt = rtt === null ? e.rtt : Math.min(rtt, e.rtt);
          perda = Math.max(perda, e.perda);
        }
        pessoas.push({ nome, rtt, caiu: false });
      }
      const rtts = pessoas.map((p) => p.rtt).filter((x) => x !== null).sort((a, b) => a - b);
      const caidos = pessoas.filter((p) => p.caiu);
      if (!rtts.length && !caidos.length) return mostrarRede({ nivel: null, ms: null, linhas: ['Conectando com a sala…'] });
      const ms = rtts.length ? Math.round(rtts[Math.floor((rtts.length - 1) / 2)]) : null;
      let nivel = ms === null ? 1 : ms <= 150 && perda < 0.02 ? 3 : ms <= 300 && perda < 0.08 ? 2 : 1;
      if (caidos.length) nivel = Math.min(nivel, 1);
      const linhas = [
        `Ping com a sala: ${ms === null ? '—' : `${ms} ms`}${perda >= 0.005 ? `, ${Math.round(perda * 100)}% de perda de pacotes` : ', sem perda de pacotes'}`,
        ...pessoas.map((p) => `${p.nome}: ${p.caiu ? 'sem ligação (tentando de novo)' : p.rtt === null ? 'conectando…' : `${Math.round(p.rtt)} ms`}`),
      ];
      mostrarRede({ nivel, ms, linhas });
    } finally {
      REDE.medindo = false;
    }
  }

  async function medirServidor() {
    // sozinho na sala: mede o servidor a cada ~6 s (ele fica nos EUA, então o normal é 150 a 250 ms)
    if (REDE.contagem++ % 3 === 0) {
      const t0 = performance.now();
      try {
        await api('ping');
        const ms = performance.now() - t0;
        REDE.servidor = REDE.servidor === null ? ms : REDE.servidor * 0.6 + ms * 0.4;
        REDE.falhasServidor = 0;
      } catch {
        REDE.falhasServidor++;
      }
    }
    if (REDE.falhasServidor >= 2) return mostrarRede({ nivel: 0, ms: null, linhas: ['O servidor não está respondendo.'] });
    if (REDE.servidor === null) return mostrarRede({ nivel: null, ms: null, linhas: ['Medindo…'] });
    const ms = Math.round(REDE.servidor);
    mostrarRede({
      nivel: ms <= 350 ? 3 : ms <= 700 ? 2 : 1,
      ms,
      linhas: [`Resposta do servidor: ${ms} ms`, 'Quando mais alguém entrar, mostra o ping direto com cada pessoa.'],
    });
  }

  const NOMES_NIVEL = { 0: 'Sem conexão', 1: 'Rede ruim', 2: 'Rede instável', 3: 'Rede boa' };
  function mostrarRede({ nivel, ms, linhas }) {
    const el = $('#vpRede');
    if (!el) return;
    el.hidden = false;
    el.className = `vp-rede ${nivel === null ? 'medindo' : `nivel-${nivel}`}`;
    const barras = [1, 2, 3].map((n) => `<rect x="${(n - 1) * 5}" y="${12 - n * 4}" width="3.4" height="${n * 4}" rx="1"${nivel !== null && n <= nivel ? ' class="on"' : ''}/>`).join('');
    el.innerHTML = `<svg viewBox="0 0 14 12" aria-hidden="true">${barras}</svg>${ms !== null ? `<span>${ms} ms</span>` : nivel === 0 ? '<span>offline</span>' : ''}`;
    const titulo = [nivel === null ? 'Rede: medindo' : NOMES_NIVEL[nivel], ...linhas].join('\n');
    REDE.ultimo = titulo.replace(/\n/g, '; ');
    el.title = titulo;
    el.setAttribute('aria-label', titulo.replace(/\n/g, '. '));
  }
  setInterval(() => {
    if (!S.sala) {
      REDE.servidor = null;
      REDE.contagem = 0;
      REDE.falhasServidor = 0;
      return;
    }
    medirRede().catch(() => {});
  }, 2000);
  window.addEventListener('offline', () => { if (S.sala) medirRede(); });

  // ================= Versão em uso (discreta, num canto) =================
  // No navegador: a versão do site. No programa: a do programa instalado (em laranja se estiver
  // mais antiga que a do site). Passando o mouse aparece o detalhe; clicando, a explicação.
  const VERSAO = { texto: '', detalhe: '', antigo: false };
  async function mostrarVersao(doSite, build) {
    if (!/^\d+\.\d+\.\d+$/.test(String(doSite || '')) && !PROGRAMA) return;
    let doPrograma = null;
    if (PROGRAMA) {
      try { doPrograma = (await PROGRAMA.info())?.versao || null; } catch { doPrograma = null; }
    }
    const site = /^\d+\.\d+\.\d+$/.test(String(doSite || '')) ? doSite : null;
    VERSAO.antigo = !!(doPrograma && site && versaoMaisAntiga(doPrograma, site));
    VERSAO.texto = `v${doPrograma || site}`;
    VERSAO.detalhe = doPrograma
      ? `Programa para Windows, versão ${doPrograma}.${VERSAO.antigo ? ` Já tem a ${site}: feche e abra o programa para atualizar.` : ' Está em dia.'}`
      : `Caras E Telas, versão ${site}${build ? ` (envio ${build})` : ''}.`;
    for (const el of [$('#loginVersao'), $('#railVersao')]) {
      el.textContent = VERSAO.texto;
      el.title = VERSAO.detalhe;
      el.setAttribute('aria-label', VERSAO.detalhe);
      el.classList.toggle('antiga', VERSAO.antigo);
      el.hidden = false;
    }
  }
  // ----- versão nova do site: quem está com a página aberta vê uma faixa para recarregar -----
  // Uma atualização reinicia o servidor; ao reconectar, o "envio" (commit) que chega é outro.
  const BUILD = { carregado: null, avisado: null };
  function conferirBuild(b) {
    if (!b) return;
    if (!BUILD.carregado) { BUILD.carregado = b; return; }
    if (b === BUILD.carregado || b === BUILD.avisado) return;
    BUILD.avisado = b;
    $('#novaVersaoTxt').textContent = S.sala
      ? 'O Caras E Telas foi atualizado. Recarregue quando puder (você sai da sala por um instante).'
      : 'O Caras E Telas foi atualizado.';
    $('#novaVersao').hidden = false;
  }
  $('#novaVersaoBtn').addEventListener('click', () => location.reload());
  $('#novaVersaoFechar').addEventListener('click', () => { $('#novaVersao').hidden = true; });
  for (const id of ['#loginVersao', '#railVersao']) $(id).addEventListener('click', () => { if (VERSAO.detalhe) toast(VERSAO.detalhe, VERSAO.antigo ? 9000 : 4000); });

  // ================= Problemas: erros da página e "Relatar problema" =================
  // Erros que acontecem na página vão sozinhos para o painel de admin (iguais viram uma linha só).
  // O botão "Relatar problema" manda o que a pessoa escreveu e, se ela deixar, um diagnóstico:
  // versões, navegador, rede, voz, caneta e os últimos erros. Só admins veem.
  const ERROS = { recentes: [], enviados: new Set() };
  function anotarErro(msg, onde) {
    msg = String(msg || '').slice(0, 300);
    onde = String(onde || '').slice(0, 200);
    if (!msg || /ResizeObserver loop|Script error\.?$|chrome-extension:|moz-extension:/i.test(msg + onde)) return;
    ERROS.recentes.push({ t: Date.now(), msg, onde });
    if (ERROS.recentes.length > 15) ERROS.recentes.shift();
    const chave = `${msg}|${onde}`;
    if (!S.token || ERROS.enviados.has(chave) || ERROS.enviados.size >= 15) return;
    ERROS.enviados.add(chave);
    api('erro', { msg, onde, versao: VERSAO.texto }).catch(() => {});
  }
  window.addEventListener('error', (e) => {
    const arq = String(e.filename || '').replace(location.origin, '');
    anotarErro(e.message || e.error?.message, arq ? `${arq}:${e.lineno || 0}` : '');
  });
  window.addEventListener('unhandledrejection', (e) => {
    const r = e.reason;
    const linha = String(r?.stack || '').split('\n').find((l) => l.includes(location.origin)) || '';
    anotarErro(`(promessa) ${r?.message || r}`, linha.replace(location.origin, '').trim());
  });

  async function coletarDiagnostico() {
    const pc = (pcx) => pcx?.connectionState || 'nenhuma';
    const nome = (id) => userById(id)?.name || id;
    const sn = (x) => (x ? 'sim' : 'não');
    const d = {
      'Versão do site': VERSAO.texto || null,
      Programa: null,
      Navegador: navigator.userAgent,
      Tela: `${screen.width}x${screen.height} (zoom ${Math.round((window.devicePixelRatio || 1) * 100)}%), janela ${innerWidth}x${innerHeight}`,
      'Conexão com o servidor': `${S.usarPolling ? 'long-polling' : 'tempo real'}${$('#connBanner').hidden ? '' : ', CAIU agora'}${navigator.onLine ? '' : ', sem internet'}`,
      Sala: S.sala ? nomeSala(S.sala) : 'fora de sala',
      Transmitindo: S.live ? `sim (som: ${S.som}, qualidade: ${S.quality}, com som: ${sn(S.audioCaptado)})` : 'não',
      Assistindo: [...S.inc].map(([id, c]) => `${nome(id)}: ${c.state}${c.stream ? '' : ', sem vídeo'}`),
      'Mandando vídeo para': [...S.out].map(([id, c]) => `${nome(id)}: ${pc(c.pc)}`),
      Rede: REDE.ultimo || 'sem medição',
      Voz: {
        Microfone: VOZ.mic ? `ligado (${VOZ.mic.stream.getAudioTracks()[0]?.label || 'sem nome'})` : 'desligado',
        Mudo: sn(VOZ.mudo),
        'Sala muda': sn(VOZ.surdo),
        'Silenciado por admin': sn(silenciado()),
        Modo: VOZ.cfg.modo === 'ptt' ? `apertar para falar (${VOZ.cfg.atalho ? textoAtalho(VOZ.cfg.atalho) : 'sem tecla'})` : 'quando fala',
        Sensibilidade: VOZ.cfg.sensibilidade === 'auto' ? 'automática' : `${VOZ.cfg.sensibilidade} dB`,
        'Supressão de ruído': sn(VOZ.cfg.ruido),
        Saída: VOZ.cfg.saida ? (saidaAtual ? 'escolhida' : 'escolhida, mas não encontrada') : 'padrão do sistema',
        Conexões: [...VOZ.pcs].map(([id, v]) => `${nome(id)}: ${pc(v.pc)}`),
      },
      'Erros recentes': ERROS.recentes.slice(-10).map((x) => `${new Date(x.t).toLocaleTimeString('pt-BR')} ${x.msg}${x.onde ? ` (${x.onde})` : ''}`),
    };
    if (PROGRAMA) {
      try { d.Programa = (await PROGRAMA.info())?.versao || '?'; } catch { d.Programa = '?'; }
      if (PROGRAMA.placa) d['Placa de vídeo'] = textoDaPlaca(await placaDeVideo()) || 'sem resposta';
      if (PROGRAMA.tintaEstado) {
        try {
          const c = await PROGRAMA.tintaEstado();
          d.Caneta = c ? { 'Windows (build)': c.windows, Telas: c.telas, Compartilhando: c.fonte || 'nada', Problema: c.motivo || 'nenhum' } : 'sem resposta';
        } catch { d.Caneta = 'erro ao consultar'; }
      }
    }
    return d;
  }
  // diagnóstico em linhas "chave: valor" (para mostrar antes de enviar e no painel de admin)
  function linhasDoDiagnostico(obj, prefixo = '') {
    const r = [];
    for (const [k, v] of Object.entries(obj || {})) {
      if (v && typeof v === 'object' && !Array.isArray(v)) r.push(...linhasDoDiagnostico(v, `${prefixo}${k} › `));
      else if (Array.isArray(v)) r.push(`${prefixo}${k}: ${v.length ? v.join('; ') : '(nenhum)'}`);
      else r.push(`${prefixo}${k}: ${v === null || v === undefined ? '—' : v}`);
    }
    return r;
  }
  async function abrirRelatarProblema() {
    const diag = await coletarDiagnostico();
    abrirModal({
      titulo: 'Relatar um problema',
      ok: 'Enviar',
      corpo: `<div class="relatar">
        <p class="vo-dica">O relato vai para os admins do servidor, que veem no painel de admin.</p>
        <label class="vo-campo"><span class="ap-rotulo">O que aconteceu?</span>
          <textarea id="rpTexto" name="texto" rows="4" maxlength="1000" required placeholder="Ex.: comecei a transmitir e o Beto não ouvia o som do jogo"></textarea></label>
        <label class="sons-check"><input type="checkbox" id="rpInfo" checked> Mandar junto as informações técnicas (ajudam a descobrir o problema)</label>
        <details class="rp-detalhes"><summary>Ver o que vai junto</summary><pre>${esc(linhasDoDiagnostico(diag).join('\n'))}</pre></details>
      </div>`,
      aoConfirmar: async () => {
        const texto = $('#rpTexto').value.trim();
        if (!texto) throw new Error('Conte em poucas palavras o que aconteceu');
        await api('relatar', { texto, info: $('#rpInfo').checked ? diag : null });
        toast('Problema enviado para os admins. Valeu!');
      },
    });
    setTimeout(() => $('#rpTexto')?.focus(), 50);
  }

  // ----- painel de admin: aba Problemas -----
  async function carregarProblemas() {
    try {
      P.problemas = await adm('problemas');
      if (P.aba === 'problemas' && P.problemas.relatos.some((r) => !r.lido)) adm('ler-problemas').catch(() => {});
    } catch (e) {
      toast(e.message);
    }
    renderPainel();
  }
  function abaProblemas() {
    const r = P.problemas;
    if (!r) {
      if (!P.carregandoProblemas) {
        P.carregandoProblemas = true;
        carregarProblemas().finally(() => { P.carregandoProblemas = false; });
      }
      return '<div class="ap-empty">Carregando…</div>';
    }
    const relatos = r.relatos.map((x) => `<div class="ap-relato${x.lido ? '' : ' novo'}" data-relato="${esc(x.id)}">
        <div class="ap-relato-topo"><strong>${esc(x.nome)}</strong>${x.lido ? '' : '<span class="ap-tag orange">novo</span>'}
          <span class="muted small">${esc(quandoCurto(x.t))} · ${esc(x.aparelho)} · ${esc(x.ip || '')}</span>
          <button class="btn sm ghost" data-act="apagar-relato">Apagar</button></div>
        <p class="ap-relato-texto">${esc(x.texto)}</p>
        ${x.info ? `<details><summary>Informações técnicas</summary><pre>${esc(linhasDoDiagnostico(x.info).join('\n'))}</pre></details>` : '<p class="muted small">Sem informações técnicas.</p>'}
      </div>`).join('');
    const erros = r.erros.map((x) => `<div class="ap-erro">
        <div class="ap-erro-msg">${esc(x.msg)}</div>
        <div class="muted small">${x.onde ? `${esc(x.onde)} · ` : ''}${x.vezes} ${x.vezes === 1 ? 'vez' : 'vezes'} · última ${esc(quandoCurto(x.ultima))}
          · ${esc((x.quem || []).join(', '))}${x.versoes?.length ? ` · ${esc(x.versoes.join(', '))}` : ''}</div>
        ${x.aparelhos?.length ? `<div class="muted small">${esc(x.aparelhos.join('; '))}</div>` : ''}
      </div>`).join('');
    return `<p class="ap-hint">Relatos enviados pelo botão "Relatar problema" (o ponto de interrogação no canto de baixo, à esquerda) e erros que aconteceram na página de alguém. Ficam guardados por ${r.dias} dias.</p>
      <div class="ap-section"><h4>Relatos</h4>${relatos || '<p>Nenhum relato. 🎉</p>'}</div>
      <div class="ap-section"><h4>Qualidade das transmissões</h4>
        <p>Um resumo de cada transmissão, de quem mandou e de quem assistiu: a resolução de verdade e o que limitou a imagem.</p>
        ${(r.qualidade || []).slice(0, P.limiteQual || 40).map(linhaDeQualidade).join('') || '<p>Nenhuma transmissão registrada ainda (aparecem as que duram mais de 20 segundos).</p>'}
        ${(r.qualidade || []).length > (P.limiteQual || 40) ? `<button class="btn sm ghost ap-mais" data-act="mais-qualidade">Mostrar mais (${r.qualidade.length - (P.limiteQual || 40)} mais antigas)</button>` : ''}</div>
      <div class="ap-section"><h4>Erros da página ${r.erros.length ? `<button class="btn sm ghost" data-act="limpar-erros">Limpar</button>` : ''}</h4>
        ${erros || '<p>Nenhum erro registrado.</p>'}</div>`;
  }

  // ----- painel de admin: tráfego (na aba Servidor) -----
  function secaoTrafego(t) {
    if (!t) return '';
    const total = Object.values(t.bytes || {}).reduce((a, b) => a + b, 0);
    const limite = t.limiteGB * 1e9;
    const pct = Math.min(100, (total / limite) * 100);
    const gb = (b) => (b >= 1e9 ? `${(b / 1e9).toFixed(2).replace('.', ',')} GB`
      : b >= 1e6 ? `${(b / 1e6).toFixed(b >= 1e8 ? 0 : 1).replace('.', ',')} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);
    const agora = Date.now();
    const fimDoMes = new Date(new Date(t.inicioDoMes).setUTCMonth(new Date(t.inicioDoMes).getUTCMonth() + 1)).getTime();
    const passou = Math.max(agora - t.desde, 3600e3);
    const previsto = total + (total / passou) * Math.max(0, fimDoMes - agora);
    const NOMES = { pagina: 'Abrir o site', imagens: 'Imagens do chat', tempoReal: 'Mensagens e avisos em tempo real', api: 'Pedidos da página', banco: 'Banco de dados (Upstash)' };
    const partes = Object.entries(t.bytes || {}).sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `<li><span>${esc(NOMES[k] || k)}</span><span>${gb(v)}</span></li>`).join('');
    const nivel = pct >= 95 ? 'perigo' : pct >= 80 ? 'alerta' : '';
    const contandoDesde = t.desde > t.inicioDoMes + 864e5
      ? ` Contando desde ${new Date(t.desde).toLocaleDateString('pt-BR')} (antes disso não era medido).` : '';
    return `<div class="ap-section"><h4>Tráfego do servidor este mês</h4>
      <div class="trafego-barra ${nivel}" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}" aria-label="Tráfego usado"><div style="width:${pct.toFixed(1)}%"></div></div>
      <p><b>${gb(total)}</b> de ${t.limiteGB} GB (${pct < 1 && total > 0 ? 'menos de 1' : Math.round(pct)}%). No ritmo atual, o mês fecha em uns <b>${gb(previsto)}</b>.${contandoDesde}</p>
      ${partes ? `<ul class="trafego-partes">${partes}</ul>` : ''}
      <p>É uma estimativa: o número oficial está no painel do Render, em Billing. Se passar do limite sem cartão cadastrado, o Render suspende o site até o mês seguinte. A voz e as transmissões não contam aqui: vão direto entre vocês.</p></div>`;
  }


  // Espaço guardado no Upstash (não zera no mês) e o arquivo das mensagens antigas no GitHub
  // Voz das notícias (ElevenLabs): quanto já foi usado no mês e quantas edições ainda cabem
  function secaoVoz(v) {
    if (!v) return '';
    if (!v.ligado) return `<div class="ap-section"><h4>Voz das notícias</h4><p>O .news está usando a voz do computador de cada um. Para a voz natural do ElevenLabs, ponha ELEVENLABS_API_KEY no Render (passo a passo no LEIA-ME).</p></div>`;
    const n = (x) => Math.round(x).toLocaleString('pt-BR');
    const c = v.conta;
    const edicao = v.ultimaEdicao || 1400 * v.porCategoria;
    let corpo = '';
    if (c && c.limite) {
      const resta = Math.max(0, c.limite - c.usados);
      const pct = Math.min(100, (c.usados / c.limite) * 100);
      const nivel = pct >= 90 ? 'perigo' : pct >= 70 ? 'alerta' : '';
      corpo = `<p>Usado no mês: <b>${n(c.usados)}</b> de ${n(c.limite)} caracteres${c.plano ? ` (plano ${esc(c.plano)})` : ''}. Restam <b>${n(resta)}</b>: dá para umas <b>${Math.floor(resta / edicao)}</b> edições do .news${v.ultimaEdicao ? ` (a última usou ${n(v.ultimaEdicao)})` : ' (cada uma usa uns 1.200 a 1.500)'}.</p>
        <div class="trafego-barra ${nivel}" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}" aria-label="Voz usada no mês"><div style="width:${pct.toFixed(1)}%"></div></div>
        ${c.renova ? `<p class="muted small">Os créditos voltam em ${esc(new Date(c.renova).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' }))}.</p>` : ''}`;
    } else {
      corpo = `<p>${v.erro ? `Não deu para ver o saldo da conta: ${esc(v.erro)}.` : 'Buscando o saldo da conta…'} Desde que o servidor ligou, este mês: ${n(v.usadosAqui)} caracteres (o servidor para em ${n(v.limiteServidor)}).</p>`;
    }
    return `<div class="ap-section"><h4>Voz das notícias (ElevenLabs)${v.pausado ? ' <span class="ap-tag gold">pausada</span>' : ''}</h4>
      ${corpo}
      ${v.pausado ? '<p class="ap-falha">O ElevenLabs recusou a última vez (chave, créditos ou bloqueio). Por umas horas o .news usa a voz do computador.</p>' : ''}
      <p class="muted small">${v.porCategoria === 1 ? 'Uma notícia por categoria' : `${v.porCategoria} notícias por categoria`} · modelo ${esc(v.modelo)} · voz ${v.vozEscolhida ? 'escolhida no Render' : 'automática (a primeira em português da conta)'}. Quando acaba, o .news continua com a voz do computador; não existe cobrança.</p>
      <button class="btn sm" data-act="voz-saldo">Atualizar saldo</button></div>`;
  }
  function secaoEspaco(e) {
    if (!e || !e.upstash) return '';
    const mb = (b) => `${(b / 1048576).toFixed(b >= 100 * 1048576 ? 0 : 1).replace('.', ',')} MB`;
    const pct = e.bytes != null ? Math.min(100, (e.bytes / e.limite) * 100) : 0;
    const nivel = pct >= 90 ? 'perigo' : pct >= e.alerta * 100 ? 'alerta' : '';
    const NOMES = { mensagens: 'Mensagens dos canais', privadas: 'Mensagens privadas', imagens: 'Fotos e GIFs de perfil', sons: 'Sons de entrada', outros: 'Configurações, registros e o resto' };
    const partes = e.partes ? Object.entries(NOMES).filter(([k]) => e.partes[k]).sort((a, b) => e.partes[b[0]] - e.partes[a[0]])
      .map(([k, n]) => `<li><span>${n}</span><span>${mb(e.partes[k])}</span></li>`).join('') : '';
    const a = e.arquivo || {};
    const arq = a.ligado
      ? `<p><b>Arquivo no GitHub: ligado</b> (repositório ${esc(a.repo)}). ${a.arquivadas ? `${a.arquivadas.toLocaleString('pt-BR')} mensagens antigas já estão lá e continuam aparecendo quando alguém sobe o chat.` : 'Nenhuma mensagem precisou ir para lá ainda.'}
        Uma vez por dia, as de mais de 1 ano vão para lá sozinhas (as de mais de 3 meses, se o espaço passar de ${Math.round(e.alerta * 100)}%). As 300 mais recentes de cada canal e as conversas privadas nunca saem.${a.ultimo ? ` Última verificação: ${quandoCurto(a.ultimo)}.` : ''}</p>
        ${a.erro ? `<p class="ap-falha">Problema no arquivo: ${esc(a.erro)}. Enquanto isso, nada sai do Upstash.</p>` : ''}`
      : '<p><b>Arquivo no GitHub: desligado.</b> Falta pôr o repositório e a chave no Render (ARQUIVO_GITHUB_REPO e ARQUIVO_GITHUB_TOKEN). O passo a passo está no LEIA-ME.</p>';
    return `<div class="ap-section"><h4>Espaço guardado no banco (Upstash)${nivel ? ` <span class="ap-tag gold">${Math.round(pct)}%</span>` : ''}</h4>
      ${e.bytes == null
        ? `<p>${e.erro ? `Não consegui medir agora: ${esc(e.erro)}.` : 'Ainda não foi medido: mede sozinho alguns minutos depois de o servidor ligar, e depois a cada 6 horas.'}</p>`
        : `<div class="trafego-barra ${nivel}" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}" aria-label="Espaço usado"><div style="width:${pct.toFixed(1)}%"></div></div>
          <p><b>${mb(e.bytes)}</b> de ${mb(e.limite)} (${pct < 1 ? 'menos de 1' : Math.round(pct)}%). Medido ${quandoCurto(e.quando)}.${nivel ? ' Está passando de 70%: as mensagens antigas começam a ir para o GitHub mais cedo.' : ''}</p>
          ${partes ? `<ul class="trafego-partes">${partes}</ul>` : ''}`}
      ${arq}
      <div class="ap-row"><button class="btn sm" data-act="medir-espaco">Medir agora</button>${a.ligado ? '<button class="btn sm" data-act="arquivar-agora">Arquivar agora</button>' : ''}</div>
      <p>Diferente do tráfego, o espaço não zera todo mês: é o que está guardado. Se chegar a 100%, o Upstash grátis para de aceitar mensagens novas (sem cobrar nada).</p></div>`;
  }

  // ================= Programa desatualizado =================
  // O servidor diz qual é a versão mais nova do programa; se a deste for mais antiga, avisa
  // (e, nas versões que sabem, pede para o programa procurar a atualização na hora).
  function versaoMaisAntiga(a, b) {
    const pa = String(a).split('.').map(Number);
    const pb = String(b).split('.').map(Number);
    for (let i = 0; i < 3; i++) if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) < (pb[i] || 0);
    return false;
  }
  let programaConferido = false;
  async function conferirVersaoDoPrograma(maisNova) {
    if (!PROGRAMA || programaConferido || !/^\d+\.\d+\.\d+$/.test(String(maisNova || ''))) return;
    programaConferido = true;
    let atual = null;
    try { atual = (await PROGRAMA.info())?.versao; } catch { atual = null; }
    if (!atual || !versaoMaisAntiga(atual, maisNova)) return;
    S.programaAntigo = atual;
    if (PROGRAMA.buscarAtualizacao) {
      PROGRAMA.buscarAtualizacao().catch(() => {});
      toast(`Tem uma versão nova do programa (${maisNova}). Ela está sendo baixada: quando aparecer o aviso, clique em "Reiniciar agora".`, 10000);
    } else {
      toast(`Tem uma versão nova do programa (${maisNova}; a sua é a ${atual}). Feche o programa e abra de novo: ele baixa a atualização e pergunta se pode reiniciar.`, 14000);
    }
  }

  // ================= Caneta: quem assiste desenha por cima da transmissão =================
  // Quem transmite escolhe quem pode desenhar (todos ou ninguém, com exceções). O servidor confere
  // cada traço e repassa para a sala. Os pontos vão de 0 a 1 do quadro do vídeo, então caem no
  // mesmo lugar em qualquer tamanho de tela. Cada traço fica alguns segundos e some esmaecendo.
  const CORES_CANETA = [
    { cor: '#ff3b30', nome: 'Vermelho' },
    { cor: '#ffd60a', nome: 'Amarelo' },
    { cor: '#1e88ff', nome: 'Azul' },
    { cor: '#30d158', nome: 'Verde' },
    { cor: '#ffffff', nome: 'Branco' },
  ];
  const TINTA_FICA = 3000; // quanto tempo o traço fica inteiro depois de terminar
  const TINTA_SOME = 900; // quanto dura o esmaecer
  const CANETA = {
    cfg: { padrao: salvo.canetaPadrao === 'todos' ? 'todos' : 'ninguem', excecoes: new Set() },
    cor: Number.isInteger(salvo.canetaCor) && salvo.canetaCor >= 0 && salvo.canetaCor < CORES_CANETA.length ? salvo.canetaCor : 0,
    ativa: null, // em qual transmissão eu estou desenhando
    traco: null, // { sid, tr, ultimo }
    saida: [], // pedaços de traço esperando para ir ao servidor
    enviando: false,
    tintas: new Map(), // sid -> Map(tr -> { nome, c, pts, fim, ult, meu })
    liberadas: null, // transmissões em que eu posso desenhar (para avisar quando muda)
    enviandoCfg: false,
    raf: 0,
  };
  const idDeTraco = () => [...crypto.getRandomValues(new Uint8Array(8))].map((b) => (b % 36).toString(36)).join('');

  function possoDesenharEm(sid) {
    if (!sid || sid === S.myId || !S.sala) return false;
    const u = userById(sid);
    if (!u?.live || u.sala !== S.sala || !u.caneta) return false;
    return (u.caneta.padrao === 'todos') !== (u.caneta.excecoes || []).includes(S.myId);
  }
  const podeDesenharNaMinha = (id) => (CANETA.cfg.padrao === 'todos') !== CANETA.cfg.excecoes.has(id);

  // Chamado a cada mudança na lista de pessoas
  function atualizarCaneta() {
    const agora = new Set(S.users.filter((u) => possoDesenharEm(u.id)).map((u) => u.id));
    if (CANETA.liberadas) {
      for (const sid of agora) {
        if (!CANETA.liberadas.has(sid)) toast(`${userById(sid)?.name || 'Alguém'} liberou a caneta: clique no lápis na transmissão para desenhar na tela.`, 6000);
      }
      if (CANETA.ativa && !agora.has(CANETA.ativa)) {
        const quem = userById(CANETA.ativa);
        sairDaCaneta();
        if (quem?.live) toast(`${quem.name} desligou a caneta para você.`);
      }
    }
    CANETA.liberadas = agora;
    for (const sid of [...CANETA.tintas.keys()]) if (!userById(sid)?.live) CANETA.tintas.delete(sid);
    for (const t of S.tiles.values()) atualizarBotaoCaneta(t);
    sincronizarCfgCaneta();
    if (!$('#canetaPanel').hidden) renderCanetaPainel();
    renderCanetaBtn();
  }

  // Quem transmite: manda a escolha para o servidor quando ela muda (e de novo se o servidor esquecer)
  async function sincronizarCfgCaneta() {
    const me = userById(S.myId);
    if (!S.live || !me?.live || CANETA.enviandoCfg) return;
    const ids = new Set(S.users.map((u) => u.id));
    const quer = { padrao: CANETA.cfg.padrao, excecoes: [...CANETA.cfg.excecoes].filter((id) => ids.has(id) && id !== S.myId).sort() };
    const tem = me.caneta ? { padrao: me.caneta.padrao, excecoes: [...(me.caneta.excecoes || [])].sort() } : { padrao: 'ninguem', excecoes: [] };
    if (JSON.stringify(quer) === JSON.stringify(tem)) return;
    CANETA.enviandoCfg = true;
    try {
      await api('caneta', quer);
    } catch { /* tenta de novo na próxima mudança */ } finally {
      CANETA.enviandoCfg = false;
    }
  }

  // ----- quem assiste: botão, cores e desenho -----
  function atualizarBotaoCaneta(t) {
    const pode = possoDesenharEm(t.uid);
    const btn = t.el.querySelector('[data-act=caneta]');
    btn.hidden = !pode;
    const desenhando = pode && CANETA.ativa === t.uid;
    t.el.classList.toggle('desenhando', desenhando);
    const barra = t.el.querySelector('.t-cores');
    barra.hidden = !desenhando;
    if (desenhando) {
      barra.innerHTML = CORES_CANETA.map((x, i) => `<button type="button" class="t-cor${i === CANETA.cor ? ' on' : ''}" data-act="cor" data-cor="${i}"
          style="--cor:${x.cor}" title="${x.nome}" aria-label="${x.nome}" aria-pressed="${i === CANETA.cor}"></button>`).join('')
        + '<span class="t-cores-dica">Desenhe na tela</span><button type="button" class="t-cores-ok" data-act="sair-caneta" title="Sair da caneta (Esc)">Pronto</button>';
    }
  }
  function alternarCaneta(uid) {
    if (CANETA.ativa === uid) return sairDaCaneta();
    if (!possoDesenharEm(uid)) return toast('A caneta não está liberada para você nessa tela.');
    const antiga = CANETA.ativa;
    CANETA.ativa = uid;
    if (antiga && S.tiles.get(antiga)) atualizarBotaoCaneta(S.tiles.get(antiga));
    const t = S.tiles.get(uid);
    if (t) atualizarBotaoCaneta(t);
  }
  function sairDaCaneta() {
    const uid = CANETA.ativa;
    if (!uid) return;
    terminarTraco();
    CANETA.ativa = null;
    const t = S.tiles.get(uid);
    if (t) atualizarBotaoCaneta(t);
  }
  function escolherCor(i) {
    if (!Number.isInteger(i) || i < 0 || i >= CORES_CANETA.length) return;
    CANETA.cor = i;
    salvar({ canetaCor: i });
    const t = S.tiles.get(CANETA.ativa);
    if (t) atualizarBotaoCaneta(t);
  }

  // onde o vídeo aparece de verdade dentro do quadro (sem as faixas pretas)
  function quadroDo(t) {
    const v = t.video;
    const ew = v.clientWidth || 1;
    const eh = v.clientHeight || 1;
    const vw = v.videoWidth || 16;
    const vh = v.videoHeight || 9;
    const k = Math.min(ew / vw, eh / vh);
    const w = vw * k;
    const h = vh * k;
    return { x: v.offsetLeft + (ew - w) / 2, y: v.offsetTop + (eh - h) / 2, w, h };
  }
  function pontoDoEvento(t, e, prender) {
    const r = t.tinta.getBoundingClientRect();
    const q = quadroDo(t);
    let x = (e.clientX - r.left - q.x) / q.w;
    let y = (e.clientY - r.top - q.y) / q.h;
    if (!prender && (x < 0 || x > 1 || y < 0 || y > 1)) return null;
    x = Math.min(1, Math.max(0, x));
    y = Math.min(1, Math.max(0, y));
    return [Math.round(x * 1e4) / 1e4, Math.round(y * 1e4) / 1e4];
  }
  function guardarTinta(sid, tr, dados) {
    let mapa = CANETA.tintas.get(sid);
    if (!mapa) CANETA.tintas.set(sid, (mapa = new Map()));
    let s = mapa.get(tr);
    if (!s) {
      if (mapa.size >= 80) mapa.delete(mapa.keys().next().value); // não deixa acumular
      s = { nome: dados.nome || '', c: dados.c, pts: [], fim: null, ult: Date.now(), meu: !!dados.meu };
      mapa.set(tr, s);
    }
    for (const p of dados.pts || []) if (s.pts.length < 4000) s.pts.push(p);
    s.ult = Date.now();
    if (dados.fim && !s.fim) s.fim = Date.now();
    pedirDesenho();
  }
  function enfileirarPontos(pts, fim) {
    const tr = CANETA.traco;
    if (!tr) return;
    let peca = CANETA.saida[CANETA.saida.length - 1];
    if (!peca || peca.tr !== tr.tr || peca.fim || peca.p.length + pts.length > 64) {
      peca = { sid: tr.sid, tr: tr.tr, c: tr.c, p: [], fim: false };
      CANETA.saida.push(peca);
    }
    peca.p.push(...pts);
    if (!peca.p.length) peca.p.push(tr.ultimo);
    if (fim) peca.fim = true;
    if (CANETA.saida.length > 200) CANETA.saida.splice(0, CANETA.saida.length - 200);
    enviarTinta();
  }
  // um pedido por vez: enquanto um vai, os pontos novos se juntam no próximo
  async function enviarTinta() {
    if (CANETA.enviando) return;
    const peca = CANETA.saida.shift();
    if (!peca) return;
    CANETA.enviando = true;
    try {
      await api('tinta', peca);
    } catch (e) {
      if (e.data?.semCaneta) {
        CANETA.saida = [];
        sairDaCaneta();
        toast(e.message);
      }
    } finally {
      CANETA.enviando = false;
      if (CANETA.saida.length) enviarTinta();
    }
  }
  function comecarTraco(t, e) {
    if (CANETA.ativa !== t.uid || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const pt = pontoDoEvento(t, e, false);
    if (!pt) return;
    e.preventDefault();
    try { t.tinta.setPointerCapture(e.pointerId); } catch { /* ok */ }
    terminarTraco();
    CANETA.traco = { sid: t.uid, tr: idDeTraco(), c: CANETA.cor, ultimo: pt, ponteiro: e.pointerId };
    guardarTinta(t.uid, CANETA.traco.tr, { nome: 'Você', c: CANETA.cor, pts: [pt], meu: true });
    enfileirarPontos([pt], false);
  }
  function continuarTraco(t, e) {
    const tr = CANETA.traco;
    if (!tr || tr.sid !== t.uid || e.pointerId !== tr.ponteiro) return;
    const eventos = e.getCoalescedEvents?.() || [e];
    const novos = [];
    for (const ev of eventos) {
      const pt = pontoDoEvento(t, ev, true);
      if (Math.hypot(pt[0] - tr.ultimo[0], pt[1] - tr.ultimo[1]) < 0.003) continue;
      tr.ultimo = pt;
      novos.push(pt);
    }
    if (!novos.length) return;
    guardarTinta(t.uid, tr.tr, { pts: novos });
    enfileirarPontos(novos, false);
  }
  function terminarTraco() {
    const tr = CANETA.traco;
    if (!tr) return;
    guardarTinta(tr.sid, tr.tr, { fim: true });
    enfileirarPontos([], true);
    CANETA.traco = null;
  }
  function onTinta(m) {
    if (typeof m.sid !== 'string' || typeof m.tr !== 'string' || !Array.isArray(m.p) || !Number.isInteger(m.c) || !CORES_CANETA[m.c]) return;
    guardarTinta(m.sid, m.tr, { nome: String(m.nome || '').slice(0, 32), c: m.c, pts: m.p, fim: m.fim });
    // no programa, quem transmite vê os traços também por cima da tela de verdade
    if (m.sid === S.myId && S.live && PROGRAMA?.tinta) {
      PROGRAMA.tinta({ tr: m.tr, c: m.c, p: m.p, fim: m.fim === true, nome: String(m.nome || '') })
        .then((r) => {
          if ((r === false || r?.ok === false) && !CANETA.avisouCamada) {
            CANETA.avisouCamada = true;
            toast(`Os desenhos não puderam aparecer por cima da sua tela${r?.motivo ? `: ${r.motivo}` : '.'}`, 9000);
          }
        }).catch(() => {});
    }
  }

  // ----- desenhar os traços (todo mundo da sala vê, inclusive quem transmite) -----
  function pedirDesenho() {
    if (!CANETA.raf) CANETA.raf = requestAnimationFrame(desenharTintas);
  }
  function desenharTintas() {
    CANETA.raf = 0;
    const agora = Date.now();
    let vivo = false;
    for (const t of S.tiles.values()) {
      const mapa = CANETA.tintas.get(t.uid);
      if (!mapa?.size && !t.tintaSuja) continue;
      const cv = t.tinta;
      const dpr = window.devicePixelRatio || 1;
      const w = Math.round(cv.clientWidth * dpr);
      const h = Math.round(cv.clientHeight * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      const ctx = cv.getContext('2d');
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, w, h);
      t.tintaSuja = false;
      if (!mapa?.size) continue;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const q = quadroDo(t);
      for (const [tr, s] of mapa) {
        const fim = s.fim ?? (agora - s.ult > 1500 ? s.ult : null); // pedaço final perdido: termina sozinho
        const a = fim === null ? 1 : Math.min(1, 1 - (agora - fim - TINTA_FICA) / TINTA_SOME);
        if (a <= 0) { mapa.delete(tr); continue; }
        desenharTraco(ctx, s, q, a);
        t.tintaSuja = true;
        vivo = true;
      }
      if (!mapa.size) CANETA.tintas.delete(t.uid);
    }
    if (vivo) pedirDesenho();
  }
  function desenharTraco(ctx, s, q, a) {
    if (!s.pts.length) return;
    const larg = Math.max(2.5, Math.min(9, q.h * 0.0055));
    const pts = s.pts.map(([x, y]) => [q.x + x * q.w, q.y + y * q.h]);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    if (pts.length === 1) ctx.lineTo(pts[0][0] + 0.01, pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2;
      const my = (pts[i][1] + pts[i + 1][1]) / 2;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    if (pts.length > 1) ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    ctx.strokeStyle = 'rgba(0, 0, 0, .45)'; // contorno: aparece em fundo claro ou escuro
    ctx.lineWidth = larg + 3;
    ctx.stroke();
    ctx.strokeStyle = CORES_CANETA[s.c]?.cor || '#ff3b30';
    ctx.lineWidth = larg;
    ctx.stroke();
    if (!s.meu && s.nome) {
      // nome pequeno de quem desenhou, no começo do traço
      ctx.font = '600 11px "Source Sans 3", system-ui, sans-serif';
      const tw = ctx.measureText(s.nome).width;
      const bx = Math.min(q.x + q.w - tw - 22, Math.max(q.x + 2, pts[0][0] + 8));
      const by = Math.max(q.y + 2, pts[0][1] - 24);
      ctx.globalAlpha = a * 0.9;
      ctx.fillStyle = 'rgba(6, 24, 39, .75)';
      ctx.beginPath();
      ctx.roundRect?.(bx, by, tw + 20, 17, 8.5);
      ctx.fill();
      ctx.fillStyle = CORES_CANETA[s.c]?.cor || '#fff';
      ctx.beginPath();
      ctx.arc(bx + 8.5, by + 8.5, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillText(s.nome, bx + 15, by + 12.5);
    }
    ctx.restore();
  }
  window.addEventListener('resize', () => { for (const t of S.tiles.values()) t.tintaSuja = true; pedirDesenho(); });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && CANETA.ativa) {
      e.preventDefault();
      sairDaCaneta();
    }
  }, true);

  // ----- quem transmite: painel "Caneta na sua tela" -----
  function renderCanetaBtn() {
    const b = $('#canetaBtn');
    if (!b) return;
    const pessoas = [...vizinhosDeSala()];
    const n = pessoas.filter(podeDesenharNaMinha).length;
    b.innerHTML = `${icon('caneta')}<span class="rot">Caneta</span>`;
    b.classList.toggle('caneta-on', S.live && n > 0);
    b.title = !pessoas.length ? 'Caneta: quem assistir poderá desenhar na sua tela, se você liberar'
      : n === 0 ? 'Caneta: ninguém pode desenhar na sua tela' : n === pessoas.length ? 'Caneta: todos podem desenhar na sua tela'
        : `Caneta: ${plural(n, 'pessoa pode', 'pessoas podem')} desenhar na sua tela`;
  }
  function renderCanetaPainel() {
    const estadoAntes = $('#cpEstado');
    const guardado = estadoAntes ? { texto: estadoAntes.textContent, classe: estadoAntes.className, teste: estadoAntes.dataset.teste } : null;
    renderCanetaPainelHtml();
    const el = $('#cpEstado');
    if (el && guardado) {
      el.textContent = guardado.texto;
      el.className = guardado.classe;
      if (guardado.teste) el.dataset.teste = guardado.teste;
    }
  }
  function renderCanetaPainelHtml() {
    const pessoas = S.users.filter((u) => vizinhosDeSala().has(u.id)).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    const cfg = CANETA.cfg;
    $('#canetaPanel').innerHTML = `<strong class="cp-titulo">Caneta na sua tela</strong>
      <p class="ajustes-dica">Quem você liberar pode circular e desenhar por cima da sua transmissão, com o mouse ou o dedo. Os traços somem sozinhos em poucos segundos.</p>
      <div><span class="ap-rotulo">Quem pode desenhar</span>
        <div class="segmento" role="radiogroup" aria-label="Quem pode desenhar">
          <label><input type="radio" name="cpadrao" value="ninguem"${cfg.padrao === 'ninguem' ? ' checked' : ''}><span>Ninguém</span></label>
          <label><input type="radio" name="cpadrao" value="todos"${cfg.padrao === 'todos' ? ' checked' : ''}><span>Todos</span></label>
        </div></div>
      <div class="cp-lista">${pessoas.length ? pessoas.map((u) => {
        const pode = podeDesenharNaMinha(u.id);
        return `<label class="cp-pessoa${pode ? ' pode' : ''}">${avatar(u)}<span class="cp-nome">${esc(u.name)}</span>
          <span class="cp-estado">${pode ? 'pode desenhar' : 'não pode'}</span>
          <input type="checkbox" data-uid="${esc(u.id)}"${pode ? ' checked' : ''} aria-label="${esc(u.name)} pode desenhar"></label>`;
      }).join('') : '<p class="cp-vazio">Ninguém na sala ainda. Quem entrar segue a escolha acima.</p>'}</div>
      ${PROGRAMA?.tinta ? '<div class="cp-programa"><button type="button" class="btn sm" id="cpTestar">Testar na minha tela</button><span id="cpEstado"></span></div>' : ''}
      <p class="ajustes-dica${PROGRAMA && !PROGRAMA.tinta ? ' aviso' : ''}">${PROGRAMA?.tinta
        ? 'Os desenhos aparecem aqui no site e também por cima da sua tela de verdade (sem entrar na transmissão). Em jogo de tela cheia exclusiva o Windows não deixa: use tela cheia sem bordas ou janela.'
        : PROGRAMA
          ? 'Seu programa está numa versão antiga, então os desenhos aparecem só aqui dentro. Feche o programa e abra de novo: ele baixa a versão nova e pergunta se pode reiniciar. Depois disso, os desenhos aparecem por cima da sua tela de verdade.'
          : 'Você vê os desenhos aqui no site. No <a href="/baixar" target="_blank" rel="noopener">programa para Windows</a>, eles aparecem também por cima da sua tela de verdade.'}</p>`;
  }
  // Programa: mostra se a camada por cima da tela está pronta (ou por que não)
  async function estadoDaCamada() {
    const el = $('#cpEstado');
    if (!el || !PROGRAMA?.tintaEstado || el.dataset.teste) return;
    let st = null;
    try { st = await PROGRAMA.tintaEstado(); } catch { st = null; }
    if (!st || !document.body.contains(el) || el.dataset.teste) return;
    el.className = st.motivo ? 'cp-estado-camada aviso' : 'cp-estado-camada';
    el.textContent = st.motivo || (st.telas > 1 ? `Pronto: aparece na tela que você está compartilhando (você tem ${st.telas} telas).` : 'Pronto para aparecer na sua tela.');
  }
  // Desenha um círculo vermelho só na camada do próprio programa (não vai para a sala)
  async function testarCamada() {
    const el = $('#cpEstado');
    if (!el || !PROGRAMA?.tinta) return;
    const tr = idDeTraco();
    const pts = [];
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      pts.push([Math.round((0.5 + 0.07 * Math.cos(a)) * 1e4) / 1e4, Math.round((0.5 + 0.12 * Math.sin(a)) * 1e4) / 1e4]);
    }
    guardarTinta(S.myId, tr, { nome: 'Teste da caneta', c: 0, pts, fim: true });
    let r;
    try {
      r = await PROGRAMA.tinta({ tr, c: 0, p: pts, fim: true, nome: 'Teste da caneta' });
    } catch (e) {
      r = { ok: false, motivo: e.message };
    }
    el.dataset.teste = '1';
    if (r === true || r?.ok) {
      el.className = 'cp-estado-camada';
      el.textContent = `Apareceu um círculo vermelho ${r?.onde || 'no meio da sua tela'}? Ele some em uns 4 segundos. Se não apareceu, veja se tem um jogo em tela cheia por cima ou se está olhando para outro monitor.`;
    } else {
      el.className = 'cp-estado-camada aviso';
      el.textContent = `Não deu para desenhar por cima da tela: ${r?.motivo || 'o programa recusou'}`;
    }
  }
  function montarCaneta() {
    $('#canetaPanel').addEventListener('click', (e) => {
      if (e.target.closest('#cpTestar')) testarCamada();
    });
    $('#canetaBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      const abrir = $('#canetaPanel').hidden;
      $('#canetaPanel').hidden = !abrir;
      $('#sonsPanel').hidden = true;
      if (abrir) fecharPainelDeVoz();
      if (abrir) {
        renderCanetaPainel();
        estadoDaCamada();
      }
    });
    document.addEventListener('click', (e) => {
      if (!$('#canetaPanel').hidden && !e.target.closest('#canetaPanel, #canetaBtn')) $('#canetaPanel').hidden = true;
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !$('#canetaPanel').hidden) { $('#canetaPanel').hidden = true; e.preventDefault(); }
    });
    $('#canetaPanel').addEventListener('change', (e) => {
      const t = e.target;
      if (t.name === 'cpadrao') {
        CANETA.cfg.padrao = t.value === 'todos' ? 'todos' : 'ninguem';
        CANETA.cfg.excecoes.clear(); // trocar o padrão começa do zero
        salvar({ canetaPadrao: CANETA.cfg.padrao });
      } else if (t.dataset.uid) {
        const id = t.dataset.uid;
        if (CANETA.cfg.excecoes.has(id)) CANETA.cfg.excecoes.delete(id);
        else CANETA.cfg.excecoes.add(id);
      } else return;
      renderCanetaPainel();
      renderCanetaBtn();
      sincronizarCfgCaneta();
    });
    renderCanetaBtn();
  }
  function encerrarCaneta() {
    CANETA.avisouCamada = false;
    CANETA.cfg.excecoes.clear();
    CANETA.tintas.delete(S.myId);
    $('#canetaPanel').hidden = true;
    PROGRAMA?.tinta?.(null).catch(() => {});
  }

  // ================= Aparência: tema claro/escuro e paleta de cores =================
  // As cores são calculadas pelo tema.js (carregado antes da página). A escolha fica
  // guardada neste navegador (ou neste programa) e vale na hora, sem recarregar.
  const TEMA = window.CarasTema || null;
  // cores que o programa para Windows usa nas telas dele (carregando, seletor de tela)
  const VARS_DO_PROGRAMA = ['--ceu-alto', '--ceu', '--ceu-fundo', '--ceu-luz', '--onda', '--texto-forte', '--texto', '--suave', '--linha', '--linha-forte',
    '--p1', '--p2', '--p3', '--p-borda', '--p-sobre', '--p-sobre-sombra', '--p-texto', '--p-anel', '--foco', '--sup-1', '--sup-2', '--pop-1', '--pop-2',
    '--campo-1', '--campo-2', '--borda-vidro', '--realce', '--sombra-cor', '--gel-topo', '--gel-meio', '--alerta', '--cabeca-1', '--cabeca-2', '--rodape-1', '--rodape-2'];
  function temaParaOPrograma(g) {
    if (!PROGRAMA?.aparencia || !g) return;
    const vars = {};
    for (const n of VARS_DO_PROGRAMA) if (g.vars[n]) vars[n] = g.vars[n];
    PROGRAMA.aparencia({ escuro: g.escuro, vars }).catch(() => {});
  }
  if (TEMA) {
    TEMA.aoMudar(temaParaOPrograma);
    temaParaOPrograma(TEMA.gerar(TEMA.atual(), TEMA.festa?.()));
  }

  // ================= Datas comemorativas: animação, enfeite do logo e saudação =================
  const sorte = (a, b) => a + Math.random() * (b - a);
  const umDe = (l) => l[Math.floor(Math.random() * l.length)];
  const n1 = (x) => Math.round(x * 10) / 10;
  // uma partícula: posição, tamanho e tempo sorteados (vão no style, como variáveis do CSS)
  const particula = (cls, v, html = '') => `<i class="fx ${cls}" style="${Object.entries(v).map(([k, x]) => `--${k}:${x}`).join(';')}">${html}</i>`;
  // ~20 quadros por segundo em vez de 60: no olho quase não muda e gasta bem menos processador
  // (os passos são por trecho entre quadros-chave; trechos = quantos o @keyframes tem)
  const tempo = (a, b, trechos = 4) => { const d = sorte(a, b); return { d: `${n1(d)}s`, atraso: `${n1(-sorte(0, d))}s`, passos: Math.max(4, Math.round((d * 20) / trechos)) }; };
  const FLOCO = '<svg viewBox="-10 -10 20 20"><g fill="none" stroke-linecap="round"><path class="borda" d="M0-8V8M-6.9-4 6.9 4M-6.9 4 6.9-4M-2.3-6.3 0-4.3 2.3-6.3M-2.3 6.3 0 4.3 2.3 6.3" stroke-width="3.6"/><path class="miolo" d="M0-8V8M-6.9-4 6.9 4M-6.9 4 6.9-4M-2.3-6.3 0-4.3 2.3-6.3M-2.3 6.3 0 4.3 2.3 6.3" stroke-width="1.7"/></g></svg>';
  const brilho = (c) => `<svg viewBox="-10 -10 20 20"><path d="M0-10C1-3 3-1 10 0 3 1 1 3 0 10-1 3-3 1-10 0-3-1-1-3 0-10Z" fill="${c}"/></svg>`;
  const fogos = (c) => `<svg viewBox="-26 -26 52 52"><g stroke="${c}" stroke-width="2.2" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return `<path d="M${n1(Math.cos(a) * 8)} ${n1(Math.sin(a) * 8)}L${n1(Math.cos(a) * 19)} ${n1(Math.sin(a) * 19)}"/>`;
  }).join('')}</g>${Array.from({ length: 12 }, (_, i) => {
    const a = ((i + 0.5) / 12) * Math.PI * 2;
    return `<circle cx="${n1(Math.cos(a) * 23)}" cy="${n1(Math.sin(a) * 23)}" r="1.6" fill="${c}"/>`;
  }).join('')}</svg>`;
  const ovo = (c) => `<svg viewBox="-7 -9 14 18"><path d="M0-8.6C4-8.6 6.6-2.6 6.6 2 6.6 6 3.7 8.6 0 8.6S-6.6 6-6.6 2C-6.6-2.6-4-8.6 0-8.6Z" fill="${c}"/><path d="M-6.4-.2l2.1-1.9 2.1 1.9 2.1-1.9 2.1 1.9 2.1-1.9 2.1 1.9" fill="none" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/><circle cx="-2.6" cy="4.2" r="1.05" fill="#fff" opacity=".85"/><circle cx="2.6" cy="4.6" r="1.05" fill="#fff" opacity=".85"/></svg>`;
  const MORCEGO = '<svg viewBox="-24 -11 48 22"><path d="M0-3.2c1.5 0 2.6 1 3 2.3l1.3-3 .3 3.7C9-4 15-6.2 23-3.4c-3 1.5-4 4-3.4 7-2.6-1.6-5.2-1-6.6 1-1.4-2-4-2.6-6-1.4C5.6 6.4 3 8.2 0 8.8-3 8.2-5.6 6.4-7 3.2c-2-1.2-4.6-.6-6 1.4-1.4-2-4-2.6-6.6-1 .6-3-.4-5.5-3.4-7C-15-6.2-9-4-4.6-.4l.3-3.7 1.3 3C-2.6-2.2-1.5-3.2 0-3.2Z" fill="#120a1d" stroke="rgba(240,130,40,.55)" stroke-width=".8"/><circle cx="-1.2" cy="1" r=".7" fill="#ffb347"/><circle cx="1.2" cy="1" r=".7" fill="#ffb347"/></svg>';
  function teia() {
    // teia no canto de cima, à esquerda: 5 raios e fios caídos entre eles
    const angs = [0, 22.5, 45, 67.5, 90].map((g) => (g * Math.PI) / 180);
    const pt = (a, r) => `${n1(Math.cos(a) * r)} ${n1(Math.sin(a) * r)}`;
    let d = angs.map((a) => `M0 0L${pt(a, 118)}`).join('');
    for (const r of [20, 40, 62, 86, 110]) {
      for (let i = 0; i < angs.length - 1; i++) d += `M${pt(angs[i], r)}Q${pt((angs[i] + angs[i + 1]) / 2, r * 0.84)} ${pt(angs[i + 1], r)}`;
    }
    return `<svg class="fx-teia" viewBox="0 0 118 118"><path d="${d}" fill="none" stroke="rgba(235,225,255,.42)" stroke-width="1.1"/></svg>
      <i class="fx-aranha"><svg viewBox="0 0 20 70"><path d="M10 0V52" stroke="rgba(235,225,255,.5)" stroke-width="1"/><g stroke="#120a1d" stroke-width="1.6" stroke-linecap="round" fill="none"><path d="M6 55 1 51M6 57 0 58M6 59 1 64M14 55 19 51M14 57 20 58M14 59 19 64"/></g><ellipse cx="10" cy="57" rx="5" ry="5.6" fill="#120a1d"/><circle cx="8.3" cy="55.6" r=".9" fill="#ffb347"/><circle cx="11.7" cy="55.6" r=".9" fill="#ffb347"/></svg></i>`;
  }
  const vw = (a, b) => `${n1(sorte(a, b))}vw`;
  const vh = (a, b) => `${n1(sorte(a, b))}vh`;
  const px = (a, b) => `${n1(sorte(a, b))}px`;
  const deg = (a, b) => `${Math.round(sorte(a, b))}deg`;
  const MOEDA = '<svg viewBox="-10 -10 20 20"><circle r="9.2" fill="#f2c14e" stroke="#b8860b" stroke-width="1.2"/><circle r="6.6" fill="none" stroke="#fff1a8" stroke-width=".8" opacity=".8"/><rect x="-2.6" y="-2.6" width="5.2" height="5.2" fill="#9a1721" stroke="#b8860b" stroke-width=".8"/></svg>';
  const florDeAmeixeira = (c) => `<svg viewBox="-10 -10 20 20">${[0, 72, 144, 216, 288].map((g) => `<ellipse cx="0" cy="-5" rx="3.8" ry="4.6" transform="rotate(${g})" fill="${c}"/>`).join('')}<circle r="2.2" fill="#ffd66b"/></svg>`;
  const PARTICULAS = {
    natal: () => Array.from({ length: 14 }, (_, i) => (i % 3
      ? particula('fx-floco', { x: vw(0, 100), t: px(10, 18), ...tempo(11, 19), b: vw(-4, 4), g: deg(-200, 200), o: n1(sorte(0.7, 1)), a: 'fxCai' }, FLOCO)
      : particula('fx-neve', { x: vw(0, 100), t: px(6, 10), ...tempo(9, 15), b: vw(-3, 3), g: '0deg', o: n1(sorte(0.7, 0.95)), a: 'fxCai' }))).join(''),
    'ano-novo': () => [
      ...Array.from({ length: 12 }, () => particula('fx-brilho', { x: vw(2, 97), y: vh(3, 94), t: px(12, 22), ...tempo(2.6, 4.8, 2), o: n1(sorte(0.75, 1)), a: 'fxBrilha' },
        brilho(umDe(['#ffd66b', '#fff3c4', '#ffffff', '#c3ccff'])))),
      ...[[6, 30], [36, 62], [68, 94]].map(([a, b]) => particula('fx-fogos', { x: vw(a, b), y: vh(4, 30), t: px(80, 120), ...tempo(5.5, 8.5, 4), o: 1, a: 'fxEstoura' },
        fogos(umDe(['#ffd66b', '#ff7ab6', '#7fd3ff', '#b49bff'])))),
    ].join(''),
    carnaval: () => Array.from({ length: 16 }, () => particula('fx-confete', {
      x: vw(0, 100), w: px(5, 8), h: px(8, 14), r: umDe(['1.5px', '50%', '2px']), c: umDe(['#ff3d7f', '#ffb800', '#18c37e', '#2f8cff', '#a05cff', '#ff7a1a']),
      ...tempo(6, 11), b: vw(-6, 6), g: deg(-900, 900), o: n1(sorte(0.75, 1)), a: 'fxCai',
    })).join(''),
    pascoa: () => Array.from({ length: 9 }, () => particula('fx-ovo', { x: vw(0, 100), t: px(15, 23), ...tempo(13, 20), b: vw(-4, 4), g: deg(-120, 120), o: n1(sorte(0.75, 0.95)), a: 'fxCai' },
      ovo(umDe(['#f7c3d8', '#c4e4f7', '#d3efc0', '#fbe39e', '#e1cff6'])))).join(''),
    namorados: () => Array.from({ length: 10 }, () => particula('fx-coracao', { x: vw(0, 100), t: px(11, 19), ...tempo(12, 20, 2), b: vw(-5, 5), o: n1(sorte(0.5, 0.85)), a: 'fxSobe' },
      coracao(umDe(['#ff4f86', '#ff7aa5', '#e23d73', '#ffb0c6'])))).join(''),
 ...Object.fromEntries(ANIMAIS_CHINESES.map(([a]) => [`cn-${a}`, () => [
      ...Array.from({ length: 5 }, () => particula('fx-ovo', { x: vw(0, 100), t: px(14, 20), ...tempo(12, 19), b: vw(-4, 4), g: deg(-360, 360), o: n1(sorte(0.8, 1)), a: 'fxCai' }, MOEDA)),
      ...Array.from({ length: 6 }, () => particula('fx-ovo', { x: vw(0, 100), t: px(12, 18), ...tempo(13, 20), b: vw(-6, 6), g: deg(-200, 200), o: n1(sorte(0.6, 0.9)), a: 'fxCai' },
        florDeAmeixeira(umDe(['#ffb3c7', '#ff8fb0', '#ffd0dc'])))),
      ...Array.from({ length: 6 }, () => particula('fx-brilho', { x: vw(2, 97), y: vh(3, 90), t: px(10, 18), ...tempo(2.6, 4.8, 2), o: n1(sorte(0.7, 1)), a: 'fxBrilha' },
        brilho(umDe(['#ffd66b', '#ffe9a8', '#f2c14e'])))),
    ].join('')])),
    halloween: () => teia() + Array.from({ length: 4 }, (_, i) => particula('fx-morcego', { x: '0px', y: vh(5 + i * 15, 15 + i * 15), t: px(40, 58), ...tempo(15, 25, 3), a: 'fxVoa', o: 0.95 }, MORCEGO)).join(''),
  };
  // Animação: qualquer coisa se mexendo por cima da tela inteira custa processador (em PC sem placa
  // de vídeo, de 30% para uns 50%). Por isso ela passa por uns 40 segundos ao abrir o site, quando o
  // admin liga a data e ao voltar para a janela depois de 15 minutos fora; depois some devagar.
  // No modo leve ela não aparece (CSS).
  const FESTA_DURA = 40000;
  function tocarFx() {
    const fx = $('#festaFx');
    clearTimeout(FESTA.timer);
    if (!fx) return;
    fx.hidden = false;
    fx.classList.remove('acabando');
    FESTA.ultimaVez = Date.now();
    FESTA.timer = setTimeout(() => {
      fx.classList.add('acabando');
      FESTA.timer = setTimeout(() => { fx.hidden = true; }, 2600); // escondida, não gasta nada
    }, FESTA_DURA);
  }
  window.addEventListener('focus', () => {
    if (FESTA.atual && $('#festaFx')?.hidden && Date.now() - (FESTA.ultimaVez || 0) > 15 * 60000) tocarFx();
  });
  function montarFx() {
    let fx = $('#festaFx');
    const id = FESTA.atual;
    if (!id) { clearTimeout(FESTA.timer); fx?.remove(); return; }
    if (fx?.dataset.f === id) return;
    if (!fx) {
      fx = document.createElement('div');
      fx.id = 'festaFx';
      fx.setAttribute('aria-hidden', 'true');
      document.body.appendChild(fx);
    }
    fx.dataset.f = id;
    fx.innerHTML = PARTICULAS[id]();
    tocarFx();
  }
  // enfeite na estrela do logo e a saudação embaixo dele (só com o logo de sempre)
  function enfeitarLogo() {
    const sn = $('#serverName');
    const est = sn?.querySelector('.lc-estrela');
    const id = FESTA.atual;
    if (est) {
      let el = est.querySelector('.lc-festa');
      if (el && el.dataset.f !== id) { el.remove(); el = null; }
      if (id && !el) est.insertAdjacentHTML('afterbegin', `<span class="lc-festa lc-festa-${id}${FESTA.info[id]?.grupo ? ` lc-festa-${FESTA.info[id].grupo}` : ''}${ENFEITE_ATRAS.has(id) ? ' atras' : ''}" data-f="${id}" aria-hidden="true">${ENFEITES[id]}</span>`);
    }
    let sd = sn?.querySelector('.festa-saudacao');
    if (sd && (!id || !est)) { sd.remove(); sd = null; }
    if (id && est) {
      if (!sd) { sn.insertAdjacentHTML('beforeend', '<span class="festa-saudacao"></span>'); sd = sn.querySelector('.festa-saudacao'); }
      sd.textContent = FESTA.info[id].saudacao();
    }
  }
  // ================= Datas comemorativas: enfeites fixos (sem animação, não gastam processador) =================
  // varal pendurado: lâmpadas (pisca-pisca), corações, ovinhos ou estrelas, num fio com 4 barrigas
  function varal(tipo, w) {
    const sag = w / 4;
    let fio = 'M0 3';
    const pts = [];
    for (let i = 0; i < 4; i++) {
      const x0 = i * sag;
      fio += `Q${n1(x0 + sag / 2)} 15 ${n1(x0 + sag)} 3`;
      for (const t of [0.22, 0.5, 0.78]) pts.push([x0 + sag * t, 3 + 2 * (1 - t) * t * 12]);
    }
    const cores = {
      pisca: ['#ff4b4b', '#ffd23f', '#3ddc84', '#4ba3ff', '#ff7ad9'],
      coracoes: ['#ff4f86', '#e23d73', '#ff94b6'],
      ovos: ['#f7c3d8', '#c4e4f7', '#d3efc0', '#fbe39e', '#e1cff6'],
      estrelas: ['#ffd66b', '#fff0be', '#e5b23a'],
    }[tipo];
    const item = ([x, y], i) => {
      const c = cores[i % cores.length];
      x = n1(x); y = n1(y);
      if (tipo === 'pisca') return `<circle cx="${x}" cy="${y + 6}" r="8" fill="${c}" opacity=".28"/><rect x="${x - 2}" y="${y - 1}" width="4" height="3.2" rx=".8" fill="#2c3b30"/><ellipse cx="${x}" cy="${y + 6.2}" rx="3.3" ry="4.6" fill="${c}"/><ellipse cx="${x - 1}" cy="${y + 4.6}" rx="1" ry="1.6" fill="#fff" opacity=".7"/>`;
      if (tipo === 'coracoes') return `<path d="M${x} ${y}V${y + 3}" stroke="rgba(160,40,80,.5)" stroke-width=".8"/><g transform="translate(${x} ${y + 8}) scale(.55)"><path d="M0 9C-6 4.4-9 1-9-2.6-9-5.2-7-7-4.6-7-2.8-7-1.2-6 0-4.4 1.2-6 2.8-7 4.6-7 7-7 9-5.2 9-2.6 9 1 6 4.4 0 9Z" fill="${c}"/></g>`;
      if (tipo === 'ovos') return `<path d="M${x} ${y}V${y + 2.5}" stroke="rgba(120,90,140,.45)" stroke-width=".8"/><ellipse cx="${x}" cy="${y + 7.5}" rx="3.8" ry="5" fill="${c}" stroke="rgba(255,255,255,.9)" stroke-width=".8"/><path d="M${x - 3.6} ${y + 7.6}l1.2-1 1.2 1 1.2-1 1.2 1 1.2-1 1.2 1" fill="none" stroke="#fff" stroke-width=".9"/>`;
      return `<path d="M${x} ${y}V${y + 3}" stroke="rgba(255,214,107,.6)" stroke-width=".8"/><path transform="translate(${x} ${y + 8})" d="M0-5 1.5-1.6 5.2-1.5 2.3.8 3.3 4.4 0 2.3-3.3 4.4-2.3.8-5.2-1.5-1.5-1.6Z" fill="${c}"/>`;
    };
    const corFio = { pisca: '#1f3a28', coracoes: 'rgba(180,60,100,.55)', ovos: 'rgba(150,120,170,.5)', estrelas: 'rgba(255,214,107,.55)' }[tipo];
    return `<svg viewBox="0 0 ${w} 24" width="${w}" height="24"><path d="${fio}" fill="none" stroke="${corFio}" stroke-width="1.3"/>${pts.map(item).join('')}</svg>`;
  }
  // teia num canto (de cima, à esquerda; à direita é a mesma espelhada no CSS)
  function teiaDeCanto(t) {
    const angs = [0, 22.5, 45, 67.5, 90].map((g) => (g * Math.PI) / 180);
    const pt = (a, r) => `${n1(Math.cos(a) * r)} ${n1(Math.sin(a) * r)}`;
    let d = angs.map((a) => `M0 0L${pt(a, t)}`).join('');
    for (const r of [t * 0.22, t * 0.44, t * 0.68, t * 0.92]) {
      for (let i = 0; i < angs.length - 1; i++) d += `M${pt(angs[i], r)}Q${pt((angs[i] + angs[i + 1]) / 2, r * 0.84)} ${pt(angs[i + 1], r)}`;
    }
    return `<svg viewBox="0 0 ${t} ${t}" width="${t}" height="${t}"><path d="${d}" fill="none" stroke="rgba(235,225,255,.38)" stroke-width="1"/></svg>`;
  }
  // serpentinas caindo (Carnaval)
  const serpentinas = (cores) => `<svg viewBox="0 0 70 90" width="70" height="90">${cores.map((c, i) => {
    const x = 10 + i * 18;
    return `<path d="M${x} 0c8 8-8 14 0 22s-8 14 0 22 8 14 0 22" fill="none" stroke="${c}" stroke-width="3.2" stroke-linecap="round"/>`;
  }).join('')}</svg>`;
  // figura num enfeite fixo: classe com o lugar e o tamanho (no CSS)
  const fig = (nome, cls) => figura(nome, ` class="fd fd-fig ${cls}"`);
  const DECO = {
    natal: {
      cabeca: () => `<i class="fd fd-varal">${varal('pisca', 250)}</i>${fig('presente', 'fd-logo-d')}`,
      membros: () => `<i class="fd fd-varal-membros">${varal('pisca', 244)}</i>${fig('meia', 'fd-canto')}`,
      barra: () => fig('bolas', 'fd-pendurado'),
    },
    halloween: {
      cabeca: () => `<i class="fd fd-teia-e">${teiaDeCanto(74)}</i><i class="fd fd-teia-d">${teiaDeCanto(66)}</i>${fig('morcego', 'fd-logo-voa')}${fig('abobora-pequena', 'fd-logo-d')}`,
      membros: () => `<i class="fd fd-teia-membros">${teiaDeCanto(84)}</i>${fig('fantasma', 'fd-canto-2')}${fig('abobora', 'fd-canto')}`,
      barra: () => fig('abobora-pequena', 'fd-barra-baixo'),
    },
    'ano-novo': {
      cabeca: () => `<i class="fd fd-varal">${varal('estrelas', 250)}</i>${fig('fogos', 'fd-logo-d')}`,
      membros: () => `<i class="fd fd-varal-membros">${varal('estrelas', 244)}</i>${fig('tacas', 'fd-canto')}`,
      barra: () => fig('relogio', 'fd-barra-baixo'),
    },
    namorados: {
      cabeca: () => `<i class="fd fd-varal">${varal('coracoes', 250)}</i>${fig('rosas', 'fd-logo-e')}`,
      membros: () => `<i class="fd fd-varal-membros">${varal('coracoes', 244)}</i>${fig('cupido', 'fd-canto')}`,
      barra: () => fig('balao', 'fd-barra-baixo'),
    },
    pascoa: {
      cabeca: () => `<i class="fd fd-varal">${varal('ovos', 250)}</i>${fig('ovos', 'fd-logo-e')}`,
      membros: () => `<i class="fd fd-varal-membros">${varal('ovos', 244)}</i>${fig('flores', 'fd-canto-2')}${fig('coelho', 'fd-canto')}`,
      barra: () => fig('ovos', 'fd-barra-baixo'),
    },
    carnaval: {
      cabeca: () => `<i class="fd fd-serp-e">${serpentinas(['#ff3d7f', '#ffb800', '#2f8cff'])}</i><i class="fd fd-serp-d">${serpentinas(['#18c37e', '#a05cff', '#ff7a1a'])}</i>${fig('serpentinas', 'fd-logo-e')}`,
      membros: () => `<i class="fd fd-serp-membros">${serpentinas(['#ffb800', '#ff3d7f', '#18c37e'])}</i>${fig('sombrinha', 'fd-canto')}`,
      barra: () => fig('pandeiro', 'fd-barra-baixo'),
    },
  };
  // Ano Novo Chinês (os desenhos dourados são do style.css; o medalhão do animal é imagem)
  const arteCn = (nome, cls) => `<i class="fd cn-arte cn-${nome} ${cls}"></i>`;
  for (const [a] of ANIMAIS_CHINESES) {
    DECO[`cn-${a}`] = {
      cabeca: () => arteCn('trelica', 'fd-cn-trelica-e') + arteCn('nuvem', 'fd-cn-nuvem-logo') + fig(`cn-${a}`, 'fd-cn-medalhao-logo'),
      membros: () => arteCn('lanterna-longa', 'fd-cn-lanterna-1') + arteCn('lanterna-curta', 'fd-cn-lanterna-2') + arteCn('ondas-painel', 'fd-cn-ondas')
        + fig(`cn-${a}`, 'fd-cn-medalhao') + arteCn('nuvem', 'fd-cn-nuvem-medalhao'),
      barra: () => arteCn('envelope', 'fd-barra-baixo'),
    };
  }
  function montarDeco() {
    const id = FESTA.atual;
    const lugares = { cabeca: document.querySelector('.sidebar-header'), membros: document.querySelector('.main-body'), barra: document.querySelector('.rail') };
    for (const [onde, el] of Object.entries(lugares)) {
      if (!el) continue;
      let d = el.querySelector(':scope > .festa-deco');
      const html = id && DECO[id]?.[onde] ? DECO[id][onde]() : '';
      if (!html) { d?.remove(); continue; }
      if (d?.dataset.f === id) continue;
      if (!d) { d = document.createElement('div'); d.className = `festa-deco fd-${onde}`; d.setAttribute('aria-hidden', 'true'); el.appendChild(d); }
      d.dataset.f = id;
      d.innerHTML = html;
    }
  }
  // id: a data que o servidor mandou. Quem desligou o visual dessa data em Aparência fica com o visual
  // de sempre (vale só para ela: se o admin trocar de data, a nova aparece). aoVivo: o admin mudou agora.
  function aplicarFesta(id, aoVivo = false) {
    FESTA.servidor = FESTA.info[id] ? id : '';
    const novo = FESTA.servidor && salvo.festaRecusada !== FESTA.servidor ? FESTA.servidor : '';
    const mudou = novo !== FESTA.atual;
    FESTA.atual = novo;
    TEMA?.definirFesta?.(novo);
    montarFx();
    enfeitarLogo();
    montarDeco();
    if (aoVivo && mudou) toast(novo ? `O servidor foi enfeitado: ${FESTA.info[novo].saudacao()}` : 'A decoração da data comemorativa saiu.', 5000);
  }
  // abre com a data que veio da última visita (o tema.js já pintou as cores); o servidor confirma depois
  aplicarFesta(TEMA?.festa?.() || '');

  // ================= Vidro com fundo pronto (desempenho) =================
  // O desfoque ao vivo (backdrop-filter) da barra lateral e da área principal era refeito a cada
  // quadro em que qualquer coisa mexia na tela (logo, adesivo, nome animado, moldura...): era isso
  // que fazia o modo normal pesar. O céu atrás deles não muda, então ele é desenhado e desfocado
  // UMA vez numa imagem, que os painéis mostram no lugar certo. Refaz quando muda o tema, a cor
  // ou o tamanho da janela. Menus e janelas por cima do conteúdo continuam com o desfoque ao vivo.
  const VIDRO = { url: '', timer: 0, prova: null };
  function corDoTema(nome) {
    if (!VIDRO.prova) { VIDRO.prova = document.createElement('i'); VIDRO.prova.hidden = true; document.body.appendChild(VIDRO.prova); }
    VIDRO.prova.style.color = `var(${nome})`;
    return getComputedStyle(VIDRO.prova).color || 'rgba(0, 0, 0, 0)';
  }
  const semAlfa = (cor) => cor.replace(/rgba?\(([^,]+),([^,]+),([^,)]+)(?:,[^)]+)?\)/, 'rgba($1,$2,$3,0)'); // a mesma cor, transparente
  function desenharFundoDesfocado() {
    const k = 0.5; // metade da resolução: depois do desfoque não faz diferença, e gasta 4x menos memória
    const W = innerWidth;
    const H = innerHeight;
    if (!W || !H) return null;
    const m = Math.ceil(48 * k); // margem: o desfoque não escurece as bordas
    const c = document.createElement('canvas');
    c.width = Math.ceil(W * k) + 2 * m;
    c.height = Math.ceil(H * k) + 2 * m;
    const x = c.getContext('2d');
    const base = () => x.setTransform(k, 0, 0, k, m, m); // coordenadas da janela, em px de CSS
    base();
    const fora = m / k;
    // céu
    const ceu = x.createLinearGradient(0, 0, 0, H);
    ceu.addColorStop(0, corDoTema('--ceu-alto'));
    ceu.addColorStop(0.46, corDoTema('--ceu'));
    ceu.addColorStop(1, corDoTema('--ceu-fundo'));
    x.fillStyle = ceu;
    x.fillRect(-fora, -fora, W + 2 * fora, H + 2 * fora);
    // luz no canto de cima (elipse de 1100 x 560 px a 6% / -14%)
    const luz = corDoTema('--ceu-luz');
    x.save();
    x.translate(W * 0.06, H * -0.14);
    x.scale(1100 / 560, 1);
    const gl = x.createRadialGradient(0, 0, 0, 0, 0, 560);
    gl.addColorStop(0, luz);
    gl.addColorStop(0.62, semAlfa(luz));
    x.fillStyle = gl;
    x.fillRect(-1400, -1400, 2800, 2800);
    x.restore();
    // bolhas (bolinha e anel)
    const bolha = corDoTema('--bolha');
    x.fillStyle = bolha;
    x.strokeStyle = bolha;
    for (const [px, py, r, a1, a2] of [[0.88, 0.16, 9.5, 31, 32.5], [0.74, 0.30, 4.5, 16, 17], [0.12, 0.74, 7.5, 25, 26.5], [0.24, 0.88, 3.5, 11, 12]]) {
      x.beginPath(); x.arc(W * px, H * py, r, 0, Math.PI * 2); x.fill();
      x.beginPath(); x.lineWidth = a2 - a1 + 1; x.arc(W * px, H * py, (a1 + a2) / 2, 0, Math.PI * 2); x.stroke();
    }
    // onda (cor de destaque) e fitas de luz: as mesmas formas do fundo da página
    const y0 = H * 0.54;
    const sx = W / 1440;
    const sy = (H * 0.46) / 420;
    const onda = corDoTema('--onda');
    x.save();
    x.translate(0, y0); x.scale(sx, sy);
    x.clip(new Path2D('M0 300C260 210 560 360 860 280S1300 150 1440 190V420H0Z'));
    base();
    const go = x.createLinearGradient(0, 0, W, 0);
    go.addColorStop(0, semAlfa(onda)); go.addColorStop(0.55, onda); go.addColorStop(1, corDoTema('--onda-forte'));
    x.fillStyle = go;
    x.fillRect(-fora, y0 - 2, W + 2 * fora, H - y0 + fora + 2);
    x.restore();
    const f = document.createElement('canvas');
    f.width = c.width; f.height = c.height;
    const fx = f.getContext('2d');
    fx.setTransform(k, 0, 0, k, m, m);
    fx.translate(0, y0); fx.scale(sx, sy);
    fx.lineCap = 'butt';
    fx.lineWidth = 26; fx.stroke(new Path2D('M0 250C300 170 600 320 900 240S1310 120 1440 150'));
    fx.lineWidth = 10; fx.stroke(new Path2D('M0 330C340 250 640 400 960 320S1340 220 1440 250'));
    fx.setTransform(k, 0, 0, k, m, m);
    fx.globalCompositeOperation = 'source-in';
    const fita = corDoTema('--fita');
    const gf = fx.createLinearGradient(0, 0, W, 0);
    gf.addColorStop(0, semAlfa(fita)); gf.addColorStop(0.45, fita); gf.addColorStop(1, semAlfa(fita));
    fx.fillStyle = gf;
    fx.fillRect(-fora, -fora, W + 2 * fora, H + 2 * fora);
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.drawImage(f, 0, 0);
    // o mesmo desfoque do vidro (18 px e saturação 1,4), uma vez só
    const d = document.createElement('canvas');
    d.width = c.width; d.height = c.height;
    const dx = d.getContext('2d');
    dx.filter = `blur(${18 * k}px) saturate(1.4)`;
    dx.drawImage(c, 0, 0);
    const out = document.createElement('canvas');
    out.width = c.width - 2 * m; out.height = c.height - 2 * m;
    out.getContext('2d').drawImage(d, m, m, out.width, out.height, 0, 0, out.width, out.height);
    return out;
  }
  function atualizarVidro() {
    clearTimeout(VIDRO.timer);
    VIDRO.timer = setTimeout(() => {
      const raiz = document.documentElement;
      if (MODO_LEVE || document.body.classList.contains('com-fundo')) { raiz.classList.remove('vidro-pronto'); return; } // modo leve e fundo escolhido: sem desfoque
      let cv = null;
      try { cv = desenharFundoDesfocado(); } catch { cv = null; }
      if (!cv) { raiz.classList.remove('vidro-pronto'); return; } // sem canvas: fica o desfoque ao vivo
      cv.toBlob((b) => {
        if (!b) return;
        const antigo = VIDRO.url;
        VIDRO.url = URL.createObjectURL(b);
        raiz.style.setProperty('--vidro-img', `url("${VIDRO.url}")`);
        raiz.classList.add('vidro-pronto');
        if (antigo) setTimeout(() => URL.revokeObjectURL(antigo), 2000);
      }, 'image/png');
    }, 120);
  }
  window.addEventListener('resize', atualizarVidro);
  if (TEMA) TEMA.aoMudar(() => setTimeout(atualizarVidro, 30));
  new MutationObserver(atualizarVidro).observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema'] });
  atualizarVidro();

  // Janela sem foco (minimizada, atrás de um jogo, em outra aba): os enfeites que só servem para
  // enfeitar (logo, adesivos, nomes e molduras animados) param; voltam quando a janela volta.
  let tPausa = 0;
  function conferirFoco() {
    clearTimeout(tPausa);
    const ativa = !document.hidden && document.hasFocus();
    if (ativa) document.body.classList.remove('sem-foco');
    else tPausa = setTimeout(() => { if (document.hidden || !document.hasFocus()) document.body.classList.add('sem-foco'); }, 800);
  }
  window.addEventListener('blur', () => setTimeout(conferirFoco, 0)); // o foco pode ter ido para o player do DJ (continua "na janela")
  window.addEventListener('focus', conferirFoco);
  document.addEventListener('visibilitychange', conferirFoco);
  document.addEventListener('pointerdown', conferirFoco, true);
  // com uma janela aberta (Configurações, avisos...), o que fica atrás do véu desfocado para de
  // animar: ninguém vê, e cada quadro animado lá atrás obrigava a refazer o desfoque da tela inteira
  const modalEl = document.getElementById('modal');
  if (modalEl) new MutationObserver(() => document.body.classList.toggle('com-modal', !modalEl.hidden)).observe(modalEl, { attributes: true, attributeFilter: ['hidden'] });

  function montarAparencia(painel) {
    if (!TEMA) { painel.innerHTML = tituloCfg('aparencia') + '<p class="cfg-dica">Não consegui carregar os temas. Recarregue a página.</p>'; return; }
    let cfg = TEMA.atual();
    const orbe = (a, b, id = '') => `<span class="orbe"${id ? ` id="${id}"` : ''} style="--a:${esc(a)};--b:${esc(b)}"></span>`;
    const modos = [['claro', 'Claro'], ['escuro', 'Escuro'], ['auto', 'Igual ao sistema']];
    const fe = FESTA.servidor ? FESTA.info[FESTA.servidor] : null; // só aparece com uma data ligada (é surpresa)
    painel.innerHTML = tituloCfg('aparencia') + `<div class="aparencia" id="aparencia">
        ${fe ? `<div class="ap-festa"><label class="av-op"><input type="checkbox" id="apFesta"${FESTA.atual ? ' checked' : ''}> Usar o visual de ${esc(fe.nome)}</label>
          <p>${esc(fe.saudacao())} O admin enfeitou o servidor: o fundo, as cores e os enfeites da data valem no lugar do seu tema e da sua paleta. Desmarcado, você fica com o visual de sempre (as suas escolhas abaixo).</p></div>` : ''}
        <div><span class="ap-rotulo">Tema</span>
          <div class="segmento" role="radiogroup" aria-label="Tema">
            ${modos.map(([v, n]) => `<label><input type="radio" name="modo" value="${v}"${cfg.modo === v ? ' checked' : ''}><span>${n}</span></label>`).join('')}
          </div></div>
        <div><span class="ap-rotulo">Paleta</span>
          <div class="paletas" role="radiogroup" aria-label="Paleta">
            ${TEMA.PALETAS.map((p) => `<label class="paleta"><input type="radio" name="paleta" value="${esc(p.id)}"${cfg.paleta === p.id ? ' checked' : ''}>${orbe(p.principal, p.destaque)}<span class="nome">${esc(p.nome)}</span></label>`).join('')}
            <label class="paleta"><input type="radio" name="paleta" value="propria"${cfg.paleta === 'propria' ? ' checked' : ''}>${orbe(cfg.principal, cfg.destaque, 'orbePropria')}<span class="nome">Sua paleta</span></label>
          </div></div>
        <div class="ap-propria" id="apPropria"${cfg.paleta === 'propria' ? '' : ' hidden'}>
          <label><input type="color" name="principal" value="${esc(cfg.principal)}"> Cor principal</label>
          <label><input type="color" name="destaque" value="${esc(cfg.destaque)}"> Cor do fundo</label>
          <p>A cor principal vai nos botões, na seleção e nos links. A cor do fundo aparece nas ondas atrás dos painéis. O resto (céu, vidro e textos) se ajusta sozinho.</p>
        </div>
        <div class="ap-fundo"><span class="ap-rotulo">Fundo da tela</span>
          <p>Uma foto ou um GIF de até 3 MB dos seus arquivos, atrás do chat e dos painéis. Só você vê: fica guardado neste aparelho, não vai para o servidor. As cores acompanham a imagem (dá para mudar depois na paleta). Ao trocar, o fundo anterior é apagado.</p>
          <div class="se-botoes"><button type="button" class="btn sm" id="apFundoEscolher">${FUNDO.url ? 'Trocar' : 'Escolher'} fundo</button><button type="button" class="btn sm ghost" id="apFundoTirar"${FUNDO.url ? '' : ' hidden'}>Tirar</button></div>
          <label class="ap-fundo-alfa" id="apFundoAlfaCaixa"${FUNDO.url ? '' : ' hidden'}>Painéis por cima do fundo <input type="range" id="apFundoAlfa" min="15" max="90" step="5" value="${alfaDoPainel()}"> <span id="apFundoAlfaTxt">${alfaDoPainel()}%</span></label>
          <p class="ap-fundo-dica" id="apFundoAlfaDica"${FUNDO.url ? '' : ' hidden'}>Menos = mais fundo aparecendo. Mais = texto mais fácil de ler.</p>
          <div class="ap-fundo-ajuste" id="apFundoAjuste"${FUNDO.url ? '' : ' hidden'}>
            <div class="ap-fundo-previa fundo-camadas" id="apFundoPrevia" tabindex="0" role="img" aria-label="Prévia do fundo na sua tela. Arraste ou use as setas para mudar a parte que aparece."><i class="ft-borrado"></i><i class="ft-img"></i></div>
            ${controlesDoAjuste(salvo.fundoAjuste)}</div>
          <input type="file" id="apFundoArq" accept="image/png,image/jpeg,image/webp,image/gif" hidden></div>
        <button type="button" class="btn sm ghost ap-restaurar" id="apRestaurar">Voltar ao padrão</button>
        <div class="ap-leve"><span class="ap-rotulo">Desempenho</span>
          <label class="av-op"><input type="checkbox" id="apLeve"${MODO_LEVE ? ' checked' : ''}> Habilitar modo leve</label>
          <p>Gasta menos processador e memória: desliga as animações, o efeito de vidro desfocado, os emotes voando, os cartões de aviso por cima do jogo e o replay. Bom para computador mais fraco ou para jogar e conversar ao mesmo tempo.</p></div>
      </div>`;
    const caixa = $('#aparencia');
    const aplicar = () => {
      cfg = TEMA.validar(cfg);
      TEMA.aplicar(cfg);
      salvar({ aparencia: cfg });
    };
    const mostrarPropria = () => {
      $('#apPropria').hidden = cfg.paleta !== 'propria';
      const o = $('#orbePropria');
      o.style.setProperty('--a', cfg.principal);
      o.style.setProperty('--b', cfg.destaque);
    };
    caixa.addEventListener('change', (e) => {
      const { name, value } = e.target;
      if (name === 'modo') cfg.modo = value;
      else if (name === 'paleta') cfg.paleta = value;
      else return;
      mostrarPropria();
      aplicar();
    });
    caixa.addEventListener('input', (e) => {
      const { name, value } = e.target;
      if (name !== 'principal' && name !== 'destaque') return;
      cfg[name] = value;
      cfg.paleta = 'propria';
      const r = caixa.querySelector('input[name=paleta][value=propria]');
      if (r) r.checked = true;
      mostrarPropria();
      aplicar();
    });
    $('#apLeve').addEventListener('change', () => {
      MODO_LEVE = $('#apLeve').checked;
      salvar({ modoLeve: MODO_LEVE });
      aplicarModoLeve();
      if (MODO_LEVE) desligarTodosOsLances();
      for (const t of S.tiles.values()) atualizarBotaoLance(t);
      if (S.view && chan(S.view)?.type === 'text') rerenderMantendoScroll(); // roleta girando para de girar
    });
    const arqFundo = $('#apFundoArq');
    const botoesDoFundo = () => {
      $('#apFundoEscolher').textContent = FUNDO.url ? 'Trocar fundo' : 'Escolher fundo';
      $('#apFundoTirar').hidden = !FUNDO.url;
      $('#apFundoAlfaCaixa').hidden = !FUNDO.url;
      $('#apFundoAlfaDica').hidden = !FUNDO.url;
      $('#apFundoAjuste').hidden = !FUNDO.url;
      pintarPreviaDoFundo();
    };
    // prévia do fundo no formato da sua tela; o que muda nela muda junto no fundo de verdade
    const previaFundo = $('#apFundoPrevia');
    const pintarPreviaDoFundo = () => {
      const url = MODO_LEVE && FUNDO.urlParado ? FUNDO.urlParado : FUNDO.url;
      previaFundo.style.aspectRatio = `${Math.max(1, innerWidth)} / ${Math.max(1, innerHeight)}`;
      previaFundo.style.setProperty('--ft-url', url ? `url("${url}")` : 'none');
      pintarAjuste(previaFundo, salvo.fundoAjuste);
    };
    let ctlFundo = null;
    const mudarAjusteDoFundo = (a, final) => {
      const v = ajusteValido(a);
      salvo.fundoAjuste = ajusteEhPadrao(v) ? null : v;
      pintarAjuste(previaFundo, v);
      pintarAjuste(document.getElementById('fundoTela'), v);
      ctlFundo?.mostrar(v);
      if (final) salvar({ fundoAjuste: salvo.fundoAjuste });
    };
    ctlFundo = ligarControlesDoAjuste($('#apFundoAjuste'), { ler: () => salvo.fundoAjuste, mudar: mudarAjusteDoFundo });
    arrastarParaAjustar(previaFundo, {
      ler: () => salvo.fundoAjuste,
      tamanho: () => {
        if (!FUNDO.tam) return null;
        const r = previaFundo.getBoundingClientRect();
        return { bw: r.width, bh: r.height, iw: FUNDO.tam.w, ih: FUNDO.tam.h };
      },
      mudar: mudarAjusteDoFundo,
    });
    pintarPreviaDoFundo();
    $('#apFundoAlfa').addEventListener('input', (e) => {
      const v = Number(e.target.value);
      salvo.fundoAlfa = v;
      $('#apFundoAlfaTxt').textContent = `${v}%`;
      document.documentElement.style.setProperty('--painel-alfa', `${v}%`);
    });
    $('#apFundoAlfa').addEventListener('change', () => salvar({ fundoAlfa: salvo.fundoAlfa }));
    $('#apFundoEscolher').addEventListener('click', () => { arqFundo.value = ''; arqFundo.click(); });
    arqFundo.addEventListener('change', async () => {
      const f = arqFundo.files?.[0];
      if (!f) return;
      const botao = $('#apFundoEscolher');
      botao.disabled = true;
      try {
        if (!/^image\/(png|jpeg|webp|gif)$/.test(f.type)) throw new Error('Escolha uma imagem (PNG, JPG, WebP) ou um GIF.');
        if (f.size > 3 * 1024 * 1024) throw new Error(`O fundo pode ter até 3 MB (esse tem ${(f.size / 1048576).toFixed(1).replace('.', ',')} MB).`);
        const imagem = new Blob([await f.arrayBuffer()], { type: f.type });
        const pal = await paletaDaImagem(imagem);
        const parado = f.type === 'image/gif' ? await quadroParado(imagem) : null;
        await guardaDoFundo('gravar', { imagem, parado });
        salvo.fundoAjuste = null; // o enquadramento era da imagem anterior
        salvar({ fundoAjuste: null });
        ctlFundo?.mostrar(ajusteValido(null));
        await carregarFundoDaTela();
        cfg = { ...cfg, modo: pal.modo, paleta: 'propria', principal: pal.principal, destaque: pal.destaque };
        for (const r of caixa.querySelectorAll('input[type=radio]')) r.checked = r.value === (r.name === 'modo' ? cfg.modo : cfg.paleta);
        caixa.querySelector('input[name=principal]').value = cfg.principal;
        caixa.querySelector('input[name=destaque]').value = cfg.destaque;
        mostrarPropria();
        aplicar();
        toast('Fundo da tela trocado. Na prévia, arraste a imagem para escolher a parte que aparece.', 6000);
      } catch (err) { toast(err.message || 'Não consegui usar essa imagem.'); }
      botao.disabled = false;
      botoesDoFundo();
    });
    $('#apFundoTirar').addEventListener('click', async () => {
      try { await guardaDoFundo('apagar'); } catch (err) { toast(err.message); return; }
      salvo.fundoAjuste = null;
      salvar({ fundoAjuste: null });
      ctlFundo?.mostrar(ajusteValido(null));
      await carregarFundoDaTela();
      botoesDoFundo();
      toast('Fundo da tela tirado.');
    });
    $('#apFesta')?.addEventListener('change', (e) => {
      salvo.festaRecusada = e.target.checked ? '' : FESTA.servidor;
      salvar({ festaRecusada: salvo.festaRecusada });
      aplicarFesta(FESTA.servidor);
    });
    $('#apRestaurar').addEventListener('click', () => {
      cfg = { ...TEMA.PADRAO };
      for (const r of caixa.querySelectorAll('input[type=radio]')) r.checked = r.value === (r.name === 'modo' ? cfg.modo : cfg.paleta);
      caixa.querySelector('input[name=principal]').value = cfg.principal;
      caixa.querySelector('input[name=destaque]').value = cfg.destaque;
      mostrarPropria();
      aplicar();
    });
  }

  // ================= Visual do perfil: fonte, efeito e cores do nome, foto ou GIF, faixa e moldura =================
  // As fontes vêm do Google Fonts e só são baixadas as que alguém está usando (todas só ao abrir o editor).
  const FONTES_NOME = {
    padrao: { nome: 'Padrão' },
    gotica: { nome: 'Gótica', g: 'Pirata+One' },
    pixel: { nome: 'Pixel', g: 'Pixelify+Sans:wght@600' },
    script: { nome: 'Cursiva', g: 'Pacifico' },
    marcador: { nome: 'Marcador', g: 'Permanent+Marker' },
    futurista: { nome: 'Futurista', g: 'Orbitron:wght@700' },
    redonda: { nome: 'Redonda', g: 'Fredoka:wght@600' },
    classica: { nome: 'Clássica', g: 'Cinzel:wght@700' },
    // fontes guardadas no próprio site (public/fontes): Grafite = Degrassi (domínio público, CC0);
    // Rabiscada = Argor Brujsh Scaqh, de JP Mallaroni ("100% Free" no DaFont)
    grafite: { nome: 'Grafite' },
    rabiscada: { nome: 'Rabiscada' },
    // estas são "só uso pessoal" (usadas por decisão do dono do site): Esportiva = Bauer (Samuel Park),
    // Cyber = Zerowax (Yumnacreative), Recorte = Cut and Paste (WSI), Spray = Sprayerz (Beraka, demo: só letras),
    // PC antigo = fonte de sistema do Windows 3.1 (Microsoft), convertida de pixels
    esportiva: { nome: 'Esportiva' },
    cyber: { nome: 'Cyber' },
    recorte: { nome: 'Recorte' },
    spray: { nome: 'Spray' },
    pcantigo: { nome: 'PC antigo' },
  };
  // duas: usa a segunda cor; anim: se mexe (para no modo leve); semCor: ignora as cores
  const EFEITOS_NOME = {
    solido: { nome: 'Sólido' },
    degrade: { nome: 'Degradê', duas: true },
    neon: { nome: 'Neon' },
    contorno: { nome: 'Contorno', duas: true },
    '3d': { nome: '3D', duas: true },
    bala: { nome: 'Bala de goma' },
    brilho: { nome: 'Brilho', duas: true, anim: true },
    arcoiris: { nome: 'Arco-íris', anim: true, semCor: true },
    // inspirados nos estilos de texto do Instagram (feitos em CSS)
    fundo: { nome: 'Etiqueta', duas: true },
    vazado: { nome: 'Vazado' },
    sombra: { nome: 'Sombra longa', duas: true },
    cromado: { nome: 'Cromado' },
    glitch: { nome: 'Glitch', anim: true },
    holografico: { nome: 'Holográfico', anim: true, semCor: true },
    fogo: { nome: 'Fogo', anim: true, semCor: true },
    onda: { nome: 'Onda', anim: true },
  };
  const COR2_PADRAO = { degrade: '#ffd23f', contorno: '#ffffff', '3d': '#1b2433', brilho: '#ffffff', fundo: '#ffffff', sombra: '#1b2433' };
  // Onda: cada letra num <i> para poder subir e descer uma depois da outra
  const textoComEfeito = (ef, txt) => (ef === 'onda' ? [...String(txt)].map((ch, i) => `<i style="--i:${i}">${esc(ch)}</i>`).join('') : esc(txt));
  // Molduras desenhadas aqui (originais), em volta do avatar redondo do cartão (caixa de 120, avatar de raio 40)
  // Molduras do avatar: imagens com o centro vazado (desenhadas no Creative Claw), em /molduras/<id>.webp
  const MOLDURAS = Object.fromEntries([
    ['estrelas', 'Estrelas'], ['nuvens', 'Nuvens'], ['coroa', 'Coroa'], ['chamas', 'Chamas'], ['gato', 'Gatinho'], ['fone', 'Fone gamer'],
    ['flores', 'Flores'], ['neon', 'Neon'], ['gelo', 'Gelo'], ['diabinho', 'Diabinho'], ['anjo', 'Anjo'], ['raio', 'Raio'],
    ['coracoes', 'Corações'], ['galaxia', 'Galáxia'], ['bolhas', 'Bolhas'], ['outono', 'Outono'],
  ].map(([id, nome]) => [id, { nome }]));
  // Animação de cada moldura (só no cartão do perfil): tudo em código por cima da mesma imagem, nada a mais para baixar.
  // Coordenadas de 0 a 100 na imagem (o furo do avatar fica no centro, com raio 27,8).
  // aura: brilho colorido pulsando · brilho: reflexo passando · pisca: brilhos [x, y, tamanho] · cai/sobe: partículas
  // pedacos: partes que se mexem (caixa [x, y, largura, altura], giro = ponto de apoio, fora = só o que está fora desse raio)
  const MF_ANIM = {
    estrelas: { brilho: 1, aura: '#ffd23f', pisca: [[33, 23, 1.3], [72, 24, 0.8], [17, 46, 0.9], [77, 65, 1.2], [29, 73, 0.8], [66, 77, 0.8]] },
    nuvens: { corpo: 'flutua', aura: '#bfe6ff', pisca: [[80, 17, 0.8], [17, 82, 0.7], [88, 68, 0.6], [20, 25, 0.5]] },
    coroa: { brilho: 1, pisca: [[32, 17, 0.75], [22, 24, 0.55], [41, 16, 0.55], [17, 48, 0.55], [82, 48, 0.55], [66, 22, 0.5], [31, 74, 0.5], [69, 74, 0.5], [50, 81, 0.6]] },
    chamas: { efeito: 'fogo', aura: '#ff6a10', sobe: { tipo: 'brasa', n: 10 } },
    gato: { pedacos: [{ caixa: [14, 4, 30, 28], giro: [31, 28], anim: 'orelha', fora: 32 }, { caixa: [56, 4, 30, 28], giro: [69, 28], anim: 'orelha2', fora: 32 }] },
    fone: { pedacos: [{ caixa: [8, 36, 12, 27], anim: 'rgb' }, { caixa: [80, 36, 12, 27], anim: 'rgb' }, { caixa: [58, 71, 12, 10], anim: 'luz' }] },
    flores: { corpo: 'balanca', cai: { tipo: 'petala', n: 8 } },
    neon: { efeito: 'neon', aura: '#ff4fd8', pisca: [[76, 18, 1], [15, 65, 0.9], [26, 78, 0.6]] },
    gelo: { brilho: 1, aura: '#9fe0ff', cai: { tipo: 'floco', n: 8 } },
    diabinho: { aura: '#ff2a2a', sobe: { tipo: 'brasa', n: 7 }, pisca: [[29, 10, 0.5], [71, 10, 0.5]] },
    anjo: { aura: '#ffe27a', pisca: [[26, 21, 0.8], [78, 20, 0.8], [24, 72, 0.8], [78, 68, 0.7], [64, 82, 0.8]], pedacos: [{ caixa: [28, 2, 44, 14.5], anim: 'aureola' }, { caixa: [3, 22, 23, 44], giro: [24, 42], anim: 'asa', fora: 32 }, { caixa: [74, 22, 23, 44], giro: [76, 42], anim: 'asa2', fora: 32 }] },
    raio: { efeito: 'raio', aura: '#9a7bff', faiscas: 8 },
    coracoes: { corpo: 'bate', aura: '#ff6b9a', sobe: { tipo: 'coracao', n: 8 } },
    galaxia: { volta: '#ffe9a8', pisca: [[52, 18, 0.6], [82, 19, 0.6], [17, 44, 0.8], [29, 76, 0.7], [71, 76, 0.9], [82, 65, 0.5], [89, 40, 0.5]] },
    bolhas: { corpo: 'ondula', sobe: { tipo: 'bolha', n: 9 } },
    outono: { cai: { tipo: 'folha', n: 7 } },
  };
  const MF_FORMAS = {
    brilho: '<path class="mf-estrela" d="M0-5C.6-1.2 1.2-.6 5 0C1.2.6.6 1.2 0 5C-.6 1.2-1.2.6-5 0C-1.2-.6-.6-1.2 0-5Z"/>',
    petala: (r) => `<ellipse rx="1.8" ry="1.05" fill="${r() < 0.6 ? '#ffc2d8' : '#fff1f6'}" stroke="#e58aad" stroke-width=".3"/>`,
    folha: (r) => `<path d="M0-2.4C1.8-1.4 1.8 1.1 0 2.4C-1.8 1.1-1.8-1.4 0-2.4Z" fill="${['#f08a24', '#d9481c', '#f2b134'][Math.floor(r() * 3)]}" stroke="#8a3a12" stroke-width=".3"/>`,
    floco: () => '<path d="M0-2.2V2.2M-1.9-1.1L1.9 1.1M-1.9 1.1L1.9-1.1" stroke="#f4fbff" stroke-width=".55" stroke-linecap="round"/>',
    brasa: (r) => `<circle r="${(0.5 + r() * 0.6).toFixed(2)}" fill="${r() < 0.5 ? '#ffd25a' : '#ff8a2a'}"/>`,
    bolha: (r) => `<circle r="${(0.9 + r() * 1.4).toFixed(2)}" fill="rgba(190,240,255,.25)" stroke="#bff3ff" stroke-width=".35"/>`,
    coracao: (r) => `<path d="M0 1.8C-2.6 0-2.4-2 -1.1-2.1C-.4-2.2 0-1.6 0-1.3C0-1.6.4-2.2 1.1-2.1C2.4-2 2.6 0 0 1.8Z" fill="${r() < 0.5 ? '#ff4d7a' : '#ff9ec0'}"/>`,
  };
  function sorteio(id) {
    let x = [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296);
  }
  function defsDasMolduras() {
    if (document.getElementById('mfDefs')) return;
    document.body.insertAdjacentHTML('beforeend', `<svg id="mfDefs" width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="mfFogo" x="-15%" y="-15%" width="130%" height="130%">
      <feTurbulence type="fractalNoise" baseFrequency="0.03 0.08" numOctaves="2" seed="4" result="ruido"><animate attributeName="baseFrequency" dur="2.4s" values="0.03 0.08;0.036 0.1;0.03 0.08" repeatCount="indefinite"/></feTurbulence>
      <feDisplacementMap in="SourceGraphic" in2="ruido" scale="6" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`);
  }
  function camadasDaMoldura(id, src) {
    const a = MF_ANIM[id] || {};
    const r = sorteio(id);
    const img = (estilo = '') => `<img class="mf-base" src="${src}" alt="" decoding="async" draggable="false"${estilo ? ` style="${estilo}"` : ''}>`;
    const mascara = (url) => `-webkit-mask-image:${url};mask-image:${url}`;
    let h = a.aura ? `<i class="mf-aura" style="--mf-cor:${a.aura}"><i></i></i>` : '';
    if (a.pedacos) {
      // a imagem de baixo fica sem os pedaços (menos o que está dentro do anel); as cópias recortadas se mexem por cima
      const furos = a.pedacos.map((p) => `M${p.caixa[0]} ${p.caixa[1]}h${p.caixa[2]}v${p.caixa[3]}h${-p.caixa[2]}Z`).join('');
      const fora = a.pedacos.find((p) => p.fora)?.fora;
      const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><path fill-rule='evenodd' d='M0 0H100V100H0Z${furos}'/>${fora ? `<circle cx='50' cy='50' r='${fora}'/>` : ''}</svg>`;
      h += img(mascara(`url('data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27')}')`));
      for (const p of a.pedacos) {
        const [x, y, w, hh] = p.caixa;
        const [gx, gy] = p.giro || [x + w / 2, y + hh / 2];
        const m = p.fora ? `;${mascara(`radial-gradient(circle closest-side,transparent ${p.fora * 2 - 0.6}%,#000 ${p.fora * 2}%)`)}` : '';
        h += `<span class="mf-pedaco mf-${p.anim}" style="clip-path:inset(${y}% ${100 - x - w}% ${100 - y - hh}% ${x}%);transform-origin:${gx}% ${gy}%${m}">${img()}</span>`;
      }
    } else h += img();
    if (a.brilho) h += '<i class="mf-brilho"></i>';
    const sv = [];
    for (const [x, y, e] of a.pisca || []) sv.push(`<g transform="translate(${x} ${y}) scale(${e})"><g class="mf-pisca" style="animation-delay:${(-r() * 3).toFixed(2)}s;animation-duration:${(2.2 + r() * 1.6).toFixed(2)}s">${MF_FORMAS.brilho}</g></g>`);
    const part = (cfg, cls) => {
      for (let i = 0; i < cfg.n; i++) {
        let x;
        let y;
        let dx;
        let dy = 0;
        if (cls === 'cai') {
          x = i % 2 ? 4 + r() * 24 : 72 + r() * 24; // pelas laterais, para não ficar na frente do rosto
          y = -6 + r() * 6;
          dx = (r() - 0.5) * 14;
        } else {
          // em volta do anel (bolhas: da metade de baixo e dos lados), subindo
          const ang = (cfg.tipo === 'bolha' ? -0.15 + r() * 1.3 : r() * 2) * Math.PI;
          const raio = 31 + r() * 8;
          x = 50 + Math.cos(ang) * raio;
          y = 50 + Math.sin(ang) * raio;
          dx = (r() - 0.5) * 8;
          dy = -(12 + r() * 16);
        }
        const d = (cls === 'cai' ? 6 + r() * 4 : 2.4 + r() * 2.2).toFixed(2);
        sv.push(`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g class="mf-${cls}" style="--dx:${dx.toFixed(1)}px;--dy:${dy.toFixed(1)}px;animation-duration:${d}s;animation-delay:${(-r() * d).toFixed(2)}s"><g class="mf-gira" style="animation-duration:${(1.4 + r() * 1.4).toFixed(2)}s">${MF_FORMAS[cfg.tipo](r)}</g></g></g>`);
      }
    };
    if (a.cai) part(a.cai, 'cai');
    if (a.sobe) part(a.sobe, 'sobe');
    for (let i = 0; i < (a.faiscas || 0); i++) {
      const ang = r() * Math.PI * 2;
      const raio = 35 + r() * 9;
      sv.push(`<g transform="translate(${(50 + Math.cos(ang) * raio).toFixed(1)} ${(50 + Math.sin(ang) * raio).toFixed(1)}) rotate(${Math.round(r() * 360)})"><path class="mf-faisca" style="animation-delay:${(-r() * 3).toFixed(2)}s;animation-duration:${(1.6 + r() * 1.8).toFixed(2)}s" d="M-2.6-1.6L.4-.2L-.6.5L2.6 1.8"/></g>`);
    }
    if (a.volta) sv.push(`<g class="mf-volta"><circle cx="50" cy="19.6" r="2.8" fill="${a.volta}" opacity=".35"/><circle cx="50" cy="19.6" r="1.2" fill="#fff"/></g>`);
    if (sv.length) h += `<svg class="mf-p" viewBox="0 0 100 100">${sv.join('')}</svg>`;
    return h;
  }
  // anima = true só no cartão do perfil; na lista de escolha fica a imagem parada
  const molduraHtml = (id, cls = 'pc-moldura', anima = false) => {
    if (!MOLDURAS[id]) return '';
    const src = `/molduras/${id}.webp?v=4`;
    if (!anima) return `<img class="${cls}" src="${src}" alt="" aria-hidden="true" decoding="async" draggable="false">`;
    const a = MF_ANIM[id] || {};
    if (a.efeito === 'fogo') defsDasMolduras();
    return `<span class="${cls} mf mf-${id}${a.corpo ? ` mf-c-${a.corpo}` : ''}${a.efeito ? ` mf-e-${a.efeito}` : ''}" style="--mf:url('${src}')" aria-hidden="true">${camadasDaMoldura(id, src)}</span>`;
  };
  const urlImgPerfil = (pid, t, v) => `/perfil-img/${encodeURIComponent(pid)}/${t}?v=${encodeURIComponent(v)}`;
  const leve = () => document.body.classList.contains('leve');

  const FONTES_BAIXADAS = new Set();
  function garantirFontes(todas = false) {
    const quero = todas ? Object.keys(FONTES_NOME) : Object.values(S.perfis || {}).map((p) => p?.estilo?.fonte).filter(Boolean);
    const novas = [...new Set(quero)].filter((f) => FONTES_NOME[f]?.g && !FONTES_BAIXADAS.has(f));
    if (!novas.length) return;
    novas.forEach((f) => FONTES_BAIXADAS.add(f));
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = `https://fonts.googleapis.com/css2?${novas.map((f) => `family=${FONTES_NOME[f].g}`).join('&')}&display=swap`;
    document.head.appendChild(l);
  }
  // O nome com fonte, efeito e cores (sem estilo: só a cor, como sempre foi)
  function nomeHtml(pid, nome, cor, cls = '', o = {}) {
    const e = o.estilo !== undefined ? o.estilo : (pid && S.perfis?.[pid]?.estilo) || null;
    if (!e || !(e.fonte || e.efeito || e.cores)) return `<span${cls ? ` class="${cls}"` : ''}${o.semCor ? '' : ` style="color:${esc(cor)}"`}>${esc(nome)}</span>`;
    const ef = e.efeito || 'solido';
    const c1 = e.cores?.[0] || cor;
    const c2 = e.cores?.[1] || COR2_PADRAO[ef] || c1;
    return `<span class="${cls} nm fn-${esc(e.fonte || 'padrao')} ef-${esc(ef)}" style="--c1:${esc(c1)};--c2:${esc(c2)}">${textoComEfeito(ef, nome)}</span>`;
  }
  // GIF do avatar: na lista e no chat fica parado; mexe enquanto o mouse está em cima da linha
  const ANIM = { linha: null };
  function animarLinha(linha, ligar) {
    for (const img of linha.querySelectorAll('img[data-gif]')) {
      if (ligar) { img.dataset.capa ||= img.getAttribute('src'); img.src = img.dataset.gif; }
      else if (img.dataset.capa) img.src = img.dataset.capa;
    }
  }
  document.addEventListener('pointerover', (e) => {
    const linha = leve() ? null : e.target.closest?.('.msg, .member, .sala-member, .person-chip, .user-panel, .mm-item-pessoa');
    if (linha === ANIM.linha) return;
    if (ANIM.linha?.isConnected) animarLinha(ANIM.linha, false);
    ANIM.linha = linha;
    if (linha) animarLinha(linha, true);
  });
  // imagem que não carregou (trocada ou apagada): volta para a letra
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (img?.tagName === 'IMG' && img.parentElement?.classList.contains('com-foto')) { img.parentElement.classList.remove('com-foto'); img.remove(); }
    else if (img?.tagName === 'IMG' && img.closest('.pc-faixa')) img.remove();
  }, true);

  // Cartão de perfil (no menu da pessoa e na prévia do editor)
  function corClara(hex) {
    const n = parseInt(String(hex).slice(1), 16);
    if (Number.isNaN(n)) return false;
    const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    return 0.299 * r + 0.587 * g + 0.114 * b > 160;
  }
  function temaDoCartao(e) {
    const par = e?.fd && e.fdCores ? e.fdCores : e?.cartao;
    if (!par) return { cls: '', estilo: '' };
    const [a, b] = par;
    const claro = corClara(a) && corClara(b) ? true : !corClara(a) && !corClara(b) ? false : corClara(b);
    return { cls: ` pc-tema ${claro ? 'pc-claro' : 'pc-escuro'}`, estilo: `background:linear-gradient(180deg, ${esc(a)}, ${esc(b)})` };
  }
  // ================= Enquadramento das imagens de fundo (cartão e tela) =================
  // x, y: o ponto da imagem (0 a 100) que fica no mesmo ponto da caixa, como no object-position;
  // z: zoom em % (100 a 300) em volta desse ponto; m: 'c' preenche (corta o que sobra) ou 'i' mostra
  // a imagem inteira (o que sobra fica com as cores dela, ou com ela mesma desfocada na tela).
  const AJUSTE_PADRAO = Object.freeze({ x: 50, y: 50, z: 100, m: 'c' });
  function ajusteValido(a) {
    if (!a || typeof a !== 'object') return { ...AJUSTE_PADRAO };
    const n = (v, lo, hi, pad) => (Number.isFinite(Number(v)) ? Math.round(Math.min(hi, Math.max(lo, Number(v)))) : pad);
    return { x: n(a.x, 0, 100, 50), y: n(a.y, 0, 100, 50), z: n(a.z, 100, 300, 100), m: a.m === 'i' ? 'i' : 'c' };
  }
  const ajusteEhPadrao = (a) => { const v = ajusteValido(a); return v.x === 50 && v.y === 50 && v.z === 100 && v.m === 'c'; };
  function pintarAjuste(el, a) {
    if (!el) return;
    const v = ajusteValido(a);
    el.style.setProperty('--ax', `${v.x}%`);
    el.style.setProperty('--ay', `${v.y}%`);
    el.style.setProperty('--az', String(v.z / 100));
    el.classList.toggle('inteira', v.m === 'i');
  }
  // Controles (modo, zoom, centralizar): os mesmos no cartão e no fundo da tela
  function controlesDoAjuste(a) {
    const v = ajusteValido(a);
    return `<div class="aj">
        <div class="aj-modos" role="group" aria-label="Como a imagem ocupa o espaço">
          <button type="button" class="btn sm aj-modo" data-aj-modo="c" aria-pressed="${v.m === 'c'}">Preencher</button>
          <button type="button" class="btn sm aj-modo" data-aj-modo="i" aria-pressed="${v.m === 'i'}">Mostrar inteira</button>
        </div>
        <label class="aj-zoom"${v.m === 'i' ? ' hidden' : ''}>Zoom <input type="range" min="100" max="300" step="5" value="${v.z}" data-aj-zoom aria-label="Zoom"> <span data-aj-zoom-txt>${v.z}%</span></label>
        <button type="button" class="btn sm ghost" data-aj-centro>Centralizar</button>
        <p class="cfg-dica" data-aj-dica>${v.m === 'i' ? 'A imagem aparece inteira; o espaço que sobra fica com as cores dela.' : 'Arraste a imagem na prévia (ou use as setas do teclado nela) para escolher a parte que aparece.'}</p>
      </div>`;
  }
  // o: { ler() -> ajuste, mudar(ajuste, final) }. final = soltou o controle (hora de guardar)
  function ligarControlesDoAjuste(raiz, o) {
    const caixa = raiz.querySelector('.aj');
    if (!caixa) return;
    const mostrar = (v) => {
      for (const b of caixa.querySelectorAll('[data-aj-modo]')) b.setAttribute('aria-pressed', String(b.dataset.ajModo === v.m));
      caixa.querySelector('.aj-zoom').hidden = v.m === 'i';
      caixa.querySelector('[data-aj-zoom]').value = v.z;
      caixa.querySelector('[data-aj-zoom-txt]').textContent = `${v.z}%`;
      caixa.querySelector('[data-aj-dica]').textContent = v.m === 'i' ? 'A imagem aparece inteira; o espaço que sobra fica com as cores dela.'
        : 'Arraste a imagem na prévia (ou use as setas do teclado nela) para escolher a parte que aparece.';
    };
    caixa.addEventListener('click', (ev) => {
      const modo = ev.target.closest('[data-aj-modo]');
      const centro = ev.target.closest('[data-aj-centro]');
      if (!modo && !centro) return;
      const v = modo ? { ...ajusteValido(o.ler()), m: modo.dataset.ajModo } : { ...AJUSTE_PADRAO, m: ajusteValido(o.ler()).m };
      mostrar(v);
      o.mudar(v, true);
    });
    const zoom = caixa.querySelector('[data-aj-zoom]');
    // o zoom não sobe para os ouvintes da aba (no Visual do perfil eles montam a prévia de novo)
    zoom.addEventListener('input', (ev) => { ev.stopPropagation(); const v = { ...ajusteValido(o.ler()), z: Number(zoom.value) }; mostrar(v); o.mudar(v, false); });
    zoom.addEventListener('change', (ev) => { ev.stopPropagation(); o.mudar({ ...ajusteValido(o.ler()), z: Number(zoom.value) }, true); });
    return { mostrar };
  }
  // Arrastar (mouse ou dedo) e setas do teclado na prévia. o: { ler(), tamanho() -> {bw, bh, iw, ih}, mudar(a, final) }
  function arrastarParaAjustar(alvo, o) {
    let ini = null;
    const passo = (a, t) => {
      const s = Math.max(t.bw / t.iw, t.bh / t.ih);
      const z = a.z / 100;
      // quanto a imagem anda na tela quando x ou y mudam 1%: o que sobra para fora, já com o zoom
      return { dx: (z * (t.iw * s - t.bw) + t.bw * (z - 1)) / 100, dy: (z * (t.ih * s - t.bh) + t.bh * (z - 1)) / 100 };
    };
    const mover = (a, t, mx, my) => {
      const p = passo(a, t);
      const lim = (v) => Math.round(Math.min(100, Math.max(0, v)));
      return { ...a, x: p.dx > 0.05 ? lim(a.x - mx / p.dx) : a.x, y: p.dy > 0.05 ? lim(a.y - my / p.dy) : a.y };
    };
    alvo.addEventListener('pointerdown', (ev) => {
      if (ev.button > 0 || ev.target.closest('button, a, input, select, textarea, label')) return;
      const a = ajusteValido(o.ler());
      const t = o.tamanho();
      if (!t || a.m === 'i') return;
      ini = { px: ev.clientX, py: ev.clientY, a, t, atual: null };
      try { alvo.setPointerCapture(ev.pointerId); } catch { /* ok */ }
      alvo.classList.add('aj-arrastando');
      ev.preventDefault();
    });
    alvo.addEventListener('pointermove', (ev) => {
      if (!ini) return;
      ini.atual = mover(ini.a, ini.t, ev.clientX - ini.px, ev.clientY - ini.py);
      o.mudar(ini.atual, false);
    });
    const fim = () => {
      if (!ini) return;
      const a = ini.atual;
      ini = null;
      alvo.classList.remove('aj-arrastando');
      if (a) o.mudar(a, true);
    };
    alvo.addEventListener('pointerup', fim);
    alvo.addEventListener('pointercancel', fim);
    alvo.addEventListener('keydown', (ev) => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key]; // como arrastar para esse lado
      if (!d || ev.target !== alvo) return;
      const a = ajusteValido(o.ler());
      if (a.m === 'i') return;
      ev.preventDefault();
      const k = ev.shiftKey ? 10 : 2;
      o.mudar({ ...a, x: Math.min(100, Math.max(0, a.x - d[0] * k)), y: Math.min(100, Math.max(0, a.y - d[1] * k)) }, true);
    });
  }

  // fundo do cartão inteiro: a imagem (parada no modo leve) numa camada atrás de tudo, com o
  // enquadramento escolhido e um véu das cores dela em cima. A cor de baixo aparece enquanto
  // a imagem carrega e nas sobras do "Mostrar inteira".
  function fundoDoCartao(pid, e) {
    if (e?.fd && pid) {
      const [a, b] = e.fdCores || ['#000000', '#000000'];
      return `linear-gradient(180deg, ${a}, ${b})`;
    }
    return e?.cartao ? `linear-gradient(180deg, ${e.cartao[0]}, ${e.cartao[1]})` : '';
  }
  function camadaDoFundo(pid, e) {
    if (!e?.fd || !pid) return '';
    const v = ajusteValido(e.fdAjuste);
    const [a, b] = (e.fdCores || ['#000000', '#000000']).map((c) => (/^#[0-9a-f]{6}$/i.test(c) ? c : '#000000'));
    const url = urlImgPerfil(pid, e.fdp && leve() ? 'fdp' : 'fd', e.fd);
    return `<div class="pc-fundo${v.m === 'i' ? ' inteira' : ''}" style="--ax:${v.x}%;--ay:${v.y}%;--az:${v.z / 100};--fa:${a}59;--fb:${b}b3" aria-hidden="true"><img src="${url}" alt="" draggable="false"></div>`;
  }
  function cartaoHtml({ pid, nome, cor, estilo, online, sub, previa }) {
    const e = estilo || {};
    const anima = !leve();
    const faixa = e.fx ? `<img src="${urlImgPerfil(pid, e.fxp && !anima ? 'fxp' : 'fx', e.fx)}" alt="">` : '';
    const fundoFaixa = e.cartao ? `background:linear-gradient(135deg, ${esc(e.cartao[0])}, ${esc(e.cartao[1])})` : `background:linear-gradient(135deg, ${esc(cor)}, color-mix(in srgb, ${esc(cor)} 45%, #1b2433))`;
    return `<div class="pc${previa ? ' pc-previa' : ''}">
      <div class="pc-faixa" style="${fundoFaixa}">${faixa}</div>
      <div class="pc-av${temMolduraNoCartao(pid, e) ? ' pc-com-moldura' : ''}">${avatar({ pid, name: nome, color: cor }, `pc-avatar${online ? ' dotted' : ''}`, { estilo: e, animar: true })}${molduraDoCartao(pid, e)}</div>
      <div class="pc-corpo"><div class="pc-nome ellipsis">${nomeHtml(pid, nome, cor, '', { estilo: e })}</div>${sub ? `<div class="pc-sub ellipsis">${sub}</div>` : ''}${tituloDoKitHtml(pid)}${previa ? '' : premiosDoTermoHtml(pid)}</div>
    </div>`;
  }

  // ----- Editor (Configurações → Visual do perfil) -----
  function estiloDoForm(fd) {
    const efeito = String(fd.get('estEfeito') || 'solido');
    const c1 = String(fd.get('estCor1') || S.myColor);
    const c2 = String(fd.get('estCor2') || COR2_PADRAO[efeito] || c1);
    return {
      fonte: String(fd.get('estFonte') || 'padrao'),
      efeito,
      cores: EFEITOS_NOME[efeito]?.duas ? [c1, c2] : [c1],
      cartao: fd.get('estCartaoLigar') ? [String(fd.get('estCartao1')), String(fd.get('estCartao2'))] : null,
      moldura: String(fd.get('estMoldura') || '') || null,
      fdAjuste: ajusteDoForm(fd),
    };
  }
  // o enquadramento do fundo do cartão fica num campo escondido do editor (null = o padrão)
  function ajusteDoForm(fd) {
    let a = null;
    try { a = JSON.parse(String(fd.get('estFdAjuste') || 'null')); } catch { a = null; }
    return a && !ajusteEhPadrao(a) ? ajusteValido(a) : null;
  }
  function estiloSemImagens(e) {
    const { av, avp, fx, fxp, fd, fdp, fdCores, ...resto } = e || {};
    return { fonte: resto.fonte || 'padrao', efeito: resto.efeito || 'solido', cores: resto.cores || null, cartao: resto.cartao || null, moldura: resto.moldura || null,
      fdAjuste: resto.fdAjuste && !ajusteEhPadrao(resto.fdAjuste) ? ajusteValido(resto.fdAjuste) : null };
  }
  async function salvarEstiloDoForm(fd) {
    if (!S.myPid || fd.get('estFonte') === null) return;
    const novo = estiloDoForm(fd);
    const atual = estiloSemImagens(S.perfis?.[S.myPid]?.estilo);
    // as cores só contam se mudaram de verdade (a cor 1 começa igual à sua cor)
    const igual = novo.fonte === atual.fonte && novo.efeito === atual.efeito && novo.moldura === atual.moldura
      && JSON.stringify(novo.cartao) === JSON.stringify(atual.cartao) && JSON.stringify(novo.fdAjuste) === JSON.stringify(atual.fdAjuste)
      && JSON.stringify(novo.cores) === JSON.stringify(atual.cores || (novo.efeito === 'solido' && novo.cores[0] === S.myColor ? novo.cores : null));
    if (igual) return;
    const r = await api('estilo', novo);
    (S.perfis[S.myPid] ||= {}).estilo = r.estilo || undefined;
    toast('Visual do perfil salvo.');
  }
  function lerArquivoComoDataUrl(blob) {
    return new Promise((ok, erro) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => erro(new Error('Não consegui ler o arquivo.')); r.readAsDataURL(blob); });
  }
  // diminui (sem cortar nada) até o lado maior caber em "lado" e vira WebP leve (ou JPEG)
  async function imagemReduzida(arquivo, lado, q) {
    let bmp;
    try { bmp = await createImageBitmap(arquivo); } catch { throw new Error('Não consegui abrir essa imagem. Use PNG, JPG, WebP ou GIF.'); }
    const s = Math.min(1, lado / Math.max(bmp.width, bmp.height));
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(bmp.width * s));
    cv.height = Math.max(1, Math.round(bmp.height * s));
    cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
    bmp.close?.();
    let blob = await new Promise((ok) => cv.toBlob(ok, 'image/webp', q));
    if (!blob || blob.type !== 'image/webp') blob = await new Promise((ok) => cv.toBlob(ok, 'image/jpeg', q));
    return lerArquivoComoDataUrl(blob);
  }
  // recorta no meio (como "cobrir") e vira WebP leve (JPEG se o navegador não fizer WebP)
  async function imagemRecortada(arquivo, w, h, q) {
    let bmp;
    try { bmp = await createImageBitmap(arquivo); } catch { throw new Error('Não consegui abrir essa imagem. Use PNG, JPG, WebP ou GIF.'); }
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const s = Math.max(w / bmp.width, h / bmp.height);
    cv.getContext('2d').drawImage(bmp, (w - bmp.width * s) / 2, (h - bmp.height * s) / 2, bmp.width * s, bmp.height * s);
    bmp.close?.();
    let blob = await new Promise((ok) => cv.toBlob(ok, 'image/webp', q));
    if (!blob || blob.type !== 'image/webp') blob = await new Promise((ok) => cv.toBlob(ok, 'image/jpeg', q));
    return lerArquivoComoDataUrl(blob);
  }
  // duas cores da imagem (média do terço de cima e do terço de baixo): o cartão acompanha o fundo
  async function coresDaImagem(dataUrl) {
    const img = new Image();
    img.src = dataUrl;
    await img.decode();
    const cv = document.createElement('canvas');
    cv.width = 12;
    cv.height = 18;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    cx.drawImage(img, 0, 0, 12, 18);
    const media = (y0, y1) => {
      const d = cx.getImageData(0, y0, 12, y1 - y0).data;
      const t = [0, 0, 0];
      for (let i = 0; i < d.length; i += 4) { t[0] += d[i]; t[1] += d[i + 1]; t[2] += d[i + 2]; }
      return `#${t.map((v) => Math.round(v / (d.length / 4)).toString(16).padStart(2, '0')).join('')}`;
    };
    return [media(0, 6), media(12, 18)];
  }
  async function prepararImagemDoPerfil(tipo, arquivo) {
    if (tipo === 'fd') {
      // fundo do cartão: GIF de até 3 MB como veio; foto vira WebP leve (bem menos que 3 MB)
      // a imagem vai inteira (só diminuída); a parte que aparece é escolhida depois, no enquadramento
      if (arquivo.type === 'image/gif') {
        if (arquivo.size > 3 * 1024 * 1024) throw new Error(`O GIF do fundo pode ter até 3 MB (esse tem ${(arquivo.size / 1048576).toFixed(1).replace('.', ',')} MB). Diminua ele num site de GIFs.`);
        const capa = await imagemReduzida(arquivo, 640, 0.82);
        return { dados: await lerArquivoComoDataUrl(arquivo), capa, cores: await coresDaImagem(capa) };
      }
      if (!/^image\//.test(arquivo.type)) throw new Error('Escolha uma imagem (PNG, JPG, WebP) ou um GIF.');
      if (arquivo.size > 3 * 1024 * 1024) throw new Error(`A imagem do fundo pode ter até 3 MB (essa tem ${(arquivo.size / 1048576).toFixed(1).replace('.', ',')} MB).`);
      const dados = await imagemReduzida(arquivo, 1280, 0.84);
      return { dados, cores: await coresDaImagem(dados) };
    }
    const av = tipo === 'av';
    if (arquivo.type === 'image/gif') {
      const max = av ? 1024 * 1024 : 3 * 1024 * 1024;
      if (arquivo.size > max) throw new Error(`O GIF pode ter até ${av ? '1 MB' : '3 MB'} (esse tem ${(arquivo.size / 1048576).toFixed(1).replace('.', ',')} MB). Diminua ele num site de GIFs, ou use uma foto.`);
      return { dados: await lerArquivoComoDataUrl(arquivo), capa: await imagemRecortada(arquivo, av ? 128 : 480, av ? 128 : 192, 0.82) };
    }
    if (!/^image\//.test(arquivo.type)) throw new Error('Escolha uma imagem (PNG, JPG, WebP) ou um GIF.');
    return { dados: await imagemRecortada(arquivo, av ? 256 : 960, av ? 256 : 384, 0.86) };
  }
  function montarAbaVisual(p) {
    if (!S.myPid) { p.innerHTML = tituloCfg('visual') + '<p class="cfg-dica">Entre de novo para ter um nome guardado.</p>'; return; }
    garantirFontes(true);
    const e = S.perfis?.[S.myPid]?.estilo || {};
    const at = estiloSemImagens(e);
    const c1 = at.cores?.[0] || S.myColor;
    const c2 = at.cores?.[1] || COR2_PADRAO[at.efeito] || '#ffd23f';
    const radio = (nome, valor, marcado, miolo, titulo) => `<label class="vis-op" title="${esc(titulo)}"><input type="radio" name="${nome}" value="${esc(valor)}"${marcado ? ' checked' : ''}><span>${miolo}</span></label>`;
    p.innerHTML = tituloCfg('visual') + `<div class="vis">
      <div class="vis-ctrl">
        <div class="vis-bloco"><b>Fonte do nome</b><div class="vis-grade vis-fontes">${Object.entries(FONTES_NOME).map(([id, f]) => radio('estFonte', id, at.fonte === id, `<span class="fn-${id}">Aa</span><small>${esc(f.nome)}</small>`, f.nome)).join('')}</div></div>
        <div class="vis-bloco"><b>Efeito</b><div class="vis-grade vis-efeitos">${Object.entries(EFEITOS_NOME).map(([id, x]) => radio('estEfeito', id, at.efeito === id, `<span class="nm ef-${id}" style="--c1:${esc(c1)};--c2:${esc(at.cores?.[1] || COR2_PADRAO[id] || c2)}">${textoComEfeito(id, x.nome)}</span>${x.anim ? '<small>animado</small>' : ''}`, x.nome)).join('')}</div></div>
        <div class="vis-bloco"><b>Cores do nome</b><div class="vis-cores"><label><input type="color" name="estCor1" value="${esc(c1)}"> Cor</label>
          <label id="visCor2"><input type="color" name="estCor2" value="${esc(c2)}"> Segunda cor</label></div>
          <p class="cfg-dica" id="visCorDica"></p></div>
        <div class="vis-bloco"><b>Foto ou GIF</b><p class="cfg-dica">Uma foto (vira quadradinha e leve sozinha) ou um GIF de até 1 MB. No chat e na lista, o GIF se mexe quando passam o mouse; no cartão, sempre.</p>
          <div class="se-botoes"><button type="button" class="btn sm" data-vis-enviar="av">${e.av ? 'Trocar' : 'Escolher'} foto ou GIF</button>${e.av ? '<button type="button" class="btn sm ghost" data-vis-tirar="av">Tirar</button>' : ''}</div></div>
        <div class="vis-bloco"><b>Faixa do cartão</b><p class="cfg-dica">A imagem no topo do seu cartão. Uma foto ou um GIF de até 3 MB.</p>
          <div class="se-botoes"><button type="button" class="btn sm" data-vis-enviar="fx">${e.fx ? 'Trocar' : 'Escolher'} faixa</button>${e.fx ? '<button type="button" class="btn sm ghost" data-vis-tirar="fx">Tirar</button>' : ''}</div></div>
        <div class="vis-bloco"><b>Fundo do cartão</b><p class="cfg-dica">Uma foto ou um GIF de até 3 MB, dos seus arquivos. As cores do cartão acompanham a imagem. Ao trocar, o fundo anterior é apagado.</p>
          <div class="se-botoes"><button type="button" class="btn sm" data-vis-enviar="fd">${e.fd ? 'Trocar' : 'Escolher'} fundo</button>${e.fd ? '<button type="button" class="btn sm ghost" data-vis-tirar="fd">Tirar</button>' : ''}</div>
          ${e.fd ? `<input type="hidden" name="estFdAjuste" value="${esc(JSON.stringify(ajusteValido(at.fdAjuste)))}">${controlesDoAjuste(at.fdAjuste)}` : ''}</div>
        <div class="vis-bloco"><b>Cores do cartão</b><label class="av-op"><input type="checkbox" name="estCartaoLigar"${at.cartao ? ' checked' : ''}> Usar cores próprias (degradê de cima para baixo)</label>
          <div class="vis-cores" id="visCartao"><label><input type="color" name="estCartao1" value="${esc(at.cartao?.[0] || '#3b2a6b')}"> Em cima</label><label><input type="color" name="estCartao2" value="${esc(at.cartao?.[1] || '#16324f')}"> Embaixo</label></div></div>
        ${meusPremiosHtml()}
        <div class="vis-bloco"><b>Moldura do avatar</b>${campeaoDoTermo(S.myPid) ? '<p class="cfg-dica">🏆 Você é o campeão do Termo do mês passado: até o fim deste mês, seu miniperfil usa a moldura e a borda exclusivas do campeão. A moldura que você escolher aqui volta depois.</p>' : ''}<div class="vis-grade vis-molduras">${radio('estMoldura', '', !at.moldura, '<span class="vis-sem">Nenhuma</span>', 'Sem moldura')}${Object.entries(MOLDURAS).map(([id, m]) => radio('estMoldura', id, at.moldura === id, `<span class="vis-mold"><i></i>${molduraHtml(id, 'vis-mold-img')}</span><small>${esc(m.nome)}</small>`, m.nome)).join('')}</div></div>
        <button type="button" class="btn sm ghost" id="visPadrao">Voltar o nome ao padrão</button>
        <input type="file" id="visArquivo" accept="image/png,image/jpeg,image/webp,image/gif" hidden>
      </div>
      <div class="vis-previa"><span class="ap-rotulo">Prévia</span><div id="visCartaoPrevia"></div><div class="vis-msg" id="visMsg"></div>
        <p class="cfg-dica">Salva quando você clicar em <b>Pronto</b>. A foto, a faixa e o fundo já valem na hora.</p></div>
    </div>`;
    const form = $('#modalForm');
    const raiz = p.querySelector('.vis'); // os ouvintes ficam nela: montar de novo não repete nenhum
    const previa = () => {
      const fd = new FormData(form);
      const est = { ...(S.perfis?.[S.myPid]?.estilo || {}), ...estiloDoForm(fd) };
      if (!est.cartao) delete est.cartao;
      if (!est.moldura) delete est.moldura;
      const ef = EFEITOS_NOME[est.efeito] || {};
      $('#visCor2').hidden = !ef.duas;
      $('#visCartao').hidden = !fd.get('estCartaoLigar');
      $('#visCorDica').textContent = ef.semCor ? 'O arco-íris usa as cores dele.' : ef.anim ? 'Efeito animado: no modo leve ele fica parado.' : '';
      const st = statusDe(S.myPid);
      const sub = st ? textoDoStatus(st) : 'Online';
      const tema = temaDoCartao(est);
      const caixa = $('#visCartaoPrevia');
      caixa.className = tema.cls;
      bordaDoCartao(caixa, S.myPid);
      caixa.style.background = fundoDoCartao(S.myPid, est);
      caixa.innerHTML = bordaDoKitHtml(S.myPid) + camadaDoFundo(S.myPid, est) + cartaoHtml({ pid: S.myPid, nome: String(fd.get('nome') || S.myName), cor: String(fd.get('cor') || S.myColor), estilo: est, online: true, sub: esc(sub), previa: true });
      caixa.classList.toggle('aj-arrastavel', !!est.fd);
      if (est.fd) { caixa.tabIndex = 0; caixa.setAttribute('aria-label', 'Prévia do cartão. Arraste ou use as setas para mudar a parte do fundo que aparece.'); } else { caixa.removeAttribute('tabindex'); caixa.removeAttribute('aria-label'); }
      $('#visMsg').innerHTML = `${avatar({ pid: S.myPid, name: S.myName, color: S.myColor }, '', { estilo: est })}<div><div>${nomeHtml(S.myPid, String(fd.get('nome') || S.myName), String(fd.get('cor') || S.myColor), 'm-name', { estilo: est })} <span class="m-time">agora</span></div><div>Será que alguém lê isso?</div></div>`;
      for (const s of p.querySelectorAll('.vis-efeitos .nm')) { s.style.setProperty('--c1', est.cores[0]); s.style.setProperty('--c2', est.cores[1] || COR2_PADRAO[s.className.match(/ef-(\S+)/)?.[1]] || est.cores[0]); }
    };
    raiz.addEventListener('input', previa);
    raiz.addEventListener('change', previa);
    $('#visPadrao').addEventListener('click', () => {
      p.querySelector('input[name=estFonte][value=padrao]').checked = true;
      p.querySelector('input[name=estEfeito][value=solido]').checked = true;
      p.querySelector('input[name=estCor1]').value = S.myColor;
      previa();
    });
    let enviandoPara = null;
    const arq = $('#visArquivo');
    raiz.addEventListener('click', async (ev) => {
      const env = ev.target.closest('[data-vis-enviar]');
      const tirar = ev.target.closest('[data-vis-tirar]');
      if (env) { enviandoPara = env.dataset.visEnviar; arq.value = ''; arq.click(); return; }
      if (!tirar) return;
      tirar.disabled = true;
      try {
        await api('imagem-perfil', { tipo: tirar.dataset.visTirar, remover: true });
        const est = S.perfis[S.myPid].estilo || {};
        delete est[tirar.dataset.visTirar];
        delete est[`${tirar.dataset.visTirar}p`];
        if (tirar.dataset.visTirar === 'fd') { delete est.fdCores; delete est.fdAjuste; }
        montarAbaVisual(p);
      } catch (err) { toast(err.message); tirar.disabled = false; }
    });
    arq.addEventListener('change', async () => {
      const f = arq.files?.[0];
      if (!f || !enviandoPara) return;
      const tipo = enviandoPara;
      const botao = p.querySelector(`[data-vis-enviar="${tipo}"]`);
      botao.disabled = true;
      botao.textContent = 'Enviando…';
      try {
        const corpo = await prepararImagemDoPerfil(tipo, f);
        const r = await api('imagem-perfil', { tipo, ...corpo });
        const est = ((S.perfis[S.myPid] ||= {}).estilo ||= {});
        est[tipo] = r.v;
        if (r.gif) est[`${tipo}p`] = r.v;
        else delete est[`${tipo}p`];
        if (tipo === 'fd') { est.fdCores = corpo.cores; delete est.fdAjuste; }
        // guarda o que já foi escolhido no resto do editor e monta de novo
        const fd = new FormData(form);
        montarAbaVisual(p);
        for (const [k, v] of fd) { if (k === 'estFdAjuste') continue; const i = p.querySelector(`[name="${k}"]`); if (i?.type === 'radio') { const r2 = p.querySelector(`[name="${k}"][value="${CSS.escape(v)}"]`); if (r2) r2.checked = true; } else if (i?.type === 'checkbox') i.checked = true; else if (i && i.type !== 'file') i.value = v; }
        previa();
        toast(tipo === 'av' ? 'Foto do perfil trocada.' : tipo === 'fd' ? 'Fundo do cartão trocado. Arraste a imagem na prévia para escolher a parte que aparece.' : 'Faixa do cartão trocada.', tipo === 'fd' ? 6000 : undefined);
      } catch (err) {
        toast(err.message, 7000);
        botao.disabled = false;
        botao.textContent = tipo === 'av' ? 'Escolher foto ou GIF' : tipo === 'fd' ? 'Escolher fundo' : 'Escolher faixa';
      }
    });
    // enquadramento do fundo do cartão: controles no bloco do fundo e arrastar na prévia
    const campoAjuste = p.querySelector('[name=estFdAjuste]');
    if (campoAjuste) {
      const lerAj = () => { try { return JSON.parse(campoAjuste.value); } catch { return null; } };
      const camada = () => $('#visCartaoPrevia .pc-fundo');
      let ctl = null;
      const mudar = (a) => {
        const v = ajusteValido(a);
        campoAjuste.value = JSON.stringify(v);
        pintarAjuste(camada(), v);
        ctl?.mostrar(v);
      };
      ctl = ligarControlesDoAjuste(raiz, { ler: lerAj, mudar });
      arrastarParaAjustar($('#visCartaoPrevia'), {
        ler: lerAj,
        tamanho: () => {
          const c = camada();
          const img = c?.querySelector('img');
          if (!c || !img?.naturalWidth) return null;
          const r = c.getBoundingClientRect();
          return { bw: r.width, bh: r.height, iw: img.naturalWidth, ih: img.naturalHeight };
        },
        mudar,
      });
    }
    previa();
  }

  // ================= Configurações: tudo numa janela, separado por assunto =================
  // Cada aba reaproveita o que já existia. As que têm controles fixos da página (os ajustes da
  // transmissão, o volume dos sons) pegam esses controles emprestados e devolvem ao fechar.
  const CFG_ABAS = [
    ['perfil', 'Perfil', 'pessoa'],
    ['visual', 'Visual do perfil', 'paleta'],
    ['voz', 'Voz e áudio', 'mic'],
    ['transmissao', 'Transmissão', 'screen'],
    ['sons', 'Sons', 'vol'],
    ['aparencia', 'Aparência', 'tema'],
    ['avisos', 'Avisos e privacidade', 'shield'],
    ['conta', 'Conta e aparelhos', 'link'],
    // só dentro do programa para Windows
    ...(PROGRAMA ? [['programa', 'Programa', 'janelas']] : []),
  ];
  const CFG = { aba: 'perfil', emprestados: [] };
  const tituloCfg = (id) => `<h3 class="cfg-titulo">${esc(CFG_ABAS.find(([x]) => x === id)?.[1] || '')}</h3>`;
  const painelCfg = (id) => document.querySelector(`#modalBody [data-cfg-painel="${id}"]`);
  function emprestar(no, onde) {
    if (!no || !onde) return;
    if (!CFG.emprestados.some((x) => x.no === no)) CFG.emprestados.push({ no, pai: no.parentNode, depois: no.nextSibling });
    onde.appendChild(no);
  }
  function devolverEmprestados() {
    for (const { no, pai, depois } of CFG.emprestados.splice(0).reverse()) {
      if (depois && depois.parentNode === pai) pai.insertBefore(no, depois);
      else pai.appendChild(no);
    }
  }
  new MutationObserver(() => {
    if (!$('#modal').hidden) return;
    devolverEmprestados();
    $('#modal').classList.remove('cfg-modal');
  }).observe($('#modal'), { attributes: true, attributeFilter: ['hidden'] });

  function abrirConfig(aba = CFG.aba) {
    fecharPopover();
    abrirModal({
      titulo: 'Configurações',
      ok: 'Pronto',
      corpo: `<div class="cfg">
        <nav class="cfg-abas" role="tablist" aria-label="Configurações" aria-orientation="vertical">
          ${CFG_ABAS.map(([id, nome, ic]) => `<button type="button" class="cfg-aba" role="tab" data-cfg-aba="${id}" aria-selected="false">${icon(ic)}<span>${esc(nome)}</span></button>`).join('')}
          <button type="button" class="cfg-aba cfg-sair" data-cfg-sair>${icon('logout')}<span>Sair do servidor</span></button>
        </nav>
        <div class="cfg-paineis">${CFG_ABAS.map(([id, nome]) => `<section class="cfg-painel" role="tabpanel" data-cfg-painel="${id}" aria-label="${esc(nome)}" hidden></section>`).join('')}</div>
      </div>`,
      aoConfirmar: salvarPerfilDoForm,
    });
    $('#modal').classList.add('cfg-modal');
    $('#modalCancel').hidden = true; // quase tudo vale na hora; o "Pronto" salva o apelido, a cor e o status
    montarAbaPerfil(painelCfg('perfil')); // sempre montada: o "Pronto" lê os campos dela
    const nav = $('#modalBody .cfg-abas');
    nav.addEventListener('click', (e) => {
      if (e.target.closest('[data-cfg-sair]')) return ACOES.sairDoServidor?.();
      const b = e.target.closest('[data-cfg-aba]');
      if (b) mostrarAbaCfg(b.dataset.cfgAba);
    });
    // setas para cima e para baixo andam entre as abas
    nav.addEventListener('keydown', (e) => {
      if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      const lista = [...nav.querySelectorAll('[data-cfg-aba]')];
      const i = lista.findIndex((b) => b.dataset.cfgAba === CFG.aba);
      const prox = lista[(i + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : lista.length - 1)) % lista.length];
      e.preventDefault();
      mostrarAbaCfg(prox.dataset.cfgAba);
      prox.focus();
    });
    mostrarAbaCfg(aba);
  }
  const MONTAR_ABA = {
    visual: (p) => montarAbaVisual(p),
    voz: (p) => montarAudio(p),
    transmissao: (p) => montarAbaTransmissao(p),
    sons: (p) => montarAbaSons(p),
    aparencia: (p) => montarAparencia(p),
    avisos: (p) => montarAbaAvisos(p),
    conta: (p) => montarAbaConta(p),
    programa: (p) => montarAbaPrograma(p),
  };
  function mostrarAbaCfg(id) {
    if (!CFG_ABAS.some(([x]) => x === id)) id = 'perfil';
    const antes = CFG.aba;
    CFG.aba = id;
    for (const b of document.querySelectorAll('#modalBody [data-cfg-aba]')) {
      const on = b.dataset.cfgAba === id;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
    }
    for (const p of document.querySelectorAll('#modalBody [data-cfg-painel]')) p.hidden = p.dataset.cfgPainel !== id;
    // o teste do microfone só fica ligado enquanto a aba de voz está aberta
    if (antes === 'voz' && id !== 'voz' && painelCfg('voz')) painelCfg('voz').innerHTML = '';
    const p = painelCfg(id);
    if (!p) return;
    if (id !== 'perfil' && !p.childElementCount) MONTAR_ABA[id](p);
    p.parentNode.scrollTop = 0;
  }

  function montarAbaPerfil(p) {
    if (!S.myPid) { p.innerHTML = tituloCfg('perfil') + '<p class="cfg-dica">Entre de novo para ter um nome guardado.</p>'; return; }
    p.innerHTML = tituloCfg('perfil') + `<label class="field"><span>Apelido</span><input type="text" name="nome" maxlength="32" value="${esc(S.myName)}" autocomplete="off"></label>
        <p class="muted small">É o nome que todo mundo vê. Trocando, as suas mensagens antigas passam a mostrar o nome novo.</p>
        <div class="field"><span>Sua cor</span><div class="color-picker pf-cores">${CORES.map((c) => `<label class="pf-cor"><input type="radio" name="cor" value="${c}"${c === S.myColor ? ' checked' : ''}><span style="background:${c}"></span></label>`).join('')}</div></div>
        ${secaoStatus()}
        ${SOM_DE_ENTRADA_HTML()}`;
    ligarSomDeEntrada();
  }
  async function salvarPerfilDoForm(fd) {
    await salvarEstiloDoForm(fd);
    if (!S.myPid || fd.get('nome') === null) return;
    const nome = String(fd.get('nome') || '').trim();
    if (!nome) { mostrarAbaCfg('perfil'); throw new Error('Escolha um apelido.'); }
    await salvarStatusDoForm(fd);
    const cor = fd.get('cor') || S.myColor;
    if (nome === S.myName && cor === S.myColor) return;
    const r = await api('perfil', { nome, cor });
    toast(r.nome !== S.myName ? `Pronto: agora você é "${r.nome}".` : 'Salvo.');
  }
  function montarAbaTransmissao(p) {
    p.innerHTML = tituloCfg('transmissao') + `<p class="cfg-dica">A qualidade, a prioridade e o upload mudam na hora, até no meio da transmissão. O som só dá para trocar antes de começar.</p>
      <div class="pf-secao" id="cfgTxAjustes"></div>
      <div class="pf-secao"><b>Assistir</b>
        <label class="av-op"><input type="checkbox" id="cfgAssistirSozinho"> Começar a assistir sozinho quando alguém compartilhar a tela</label>
        <p class="muted small">Desmarcado, cada tela aparece parada, com o botão "Assistir". Em qualquer tela, o ${icon('olhoOff')} na barra de baixo para de assistir (você deixa de receber a imagem e o som dela).</p></div>
      <div class="pf-secao" id="cfgTxVol"><b>Volume enviado</b>
        <p class="muted small" id="cfgTxVolDica">Enquanto você transmite com som, aqui dá para baixar ou aumentar o volume que todo mundo ouve.</p></div>
      ${secaoLances()}`;
    const aj = $('#ajustesPanel');
    aj.hidden = false;
    emprestar(aj, $('#cfgTxAjustes'));
    emprestar($('#sendVolWrap'), $('#cfgTxVol'));
    ligarLances();
    const sozinho = $('#cfgAssistirSozinho');
    sozinho.checked = assistirSozinho();
    sozinho.addEventListener('change', () => {
      // o que está na tela agora fica como está; a escolha vale para as próximas transmissões
      const vendo = aoVivoNaSala().filter(queroVer);
      salvo.assistirSozinho = sozinho.checked;
      salvar({ assistirSozinho: sozinho.checked });
      S.naoVer.clear();
      S.querVer.clear();
      for (const uid of aoVivoNaSala()) (vendo.includes(uid) ? S.querVer : S.naoVer).add(uid);
      toast(sozinho.checked ? 'As próximas transmissões começam sozinhas.' : 'As próximas transmissões começam paradas, com o botão "Assistir".');
    });
  }
  function montarAbaSons(p) {
    p.innerHTML = tituloCfg('sons') + `<p class="cfg-dica">A soundboard toca sons que todo mundo da sala ouve. Para tocar: na sala, clique em <b>Sons</b>. Para trocar um som, o nome ou o atalho: <b>Sons → Editar</b>. Alt+0 para todos os sons.</p>
      <div class="cfg-sons" id="cfgSons"></div>
      <p class="cfg-dica" style="margin-top:14px">O seu som ao entrar na sala e o volume dos sons de entrada dos outros ficam em <b>Perfil</b>. Para silenciar os sons de uma pessoa só, clique no nome dela, dentro da sala.</p>`;
    emprestar($('#sbVolume').closest('label'), $('#cfgSons'));
    emprestar($('#sbOuvir').closest('label'), $('#cfgSons'));
  }
  function montarAbaAvisos(p) {
    p.innerHTML = tituloCfg('avisos') + secaoAvisos() + secaoPrivacidade();
    ligarAvisos();
    ligarPrivacidade();
  }
  // ----- Programa (1.4.11+): iniciar com o Windows e, ao fechar no X, continuar perto do relógio -----
  function montarAbaPrograma(p) {
    if (typeof PROGRAMA?.opcoes !== 'function') {
      p.innerHTML = tituloCfg('programa') + '<p class="cfg-dica">Feche e abra o programa para atualizar: a versão nova pode iniciar junto com o Windows e continuar aberta perto do relógio quando você fecha a janela.</p>';
      return;
    }
    p.innerHTML = tituloCfg('programa') + `<div class="pf-secao" id="pgInicio"><b>Iniciar com o Windows</b>
        <label class="av-op"><input type="checkbox" id="pgComWindows"> Abrir o Caras E Telas quando o computador ligar</label>
        <label class="av-op pg-sub"><input type="checkbox" id="pgEscondido"> Começar escondido, só com o ícone perto do relógio</label>
        <p class="muted small" id="pgInicioDica">Vem desligado. Se ligar, também dá para desligar depois no Gerenciador de Tarefas do Windows, na parte de inicialização.</p></div>
      <div class="pf-secao" id="pgFechar"><b>Ao fechar a janela</b>
        <label class="av-op"><input type="checkbox" id="pgBandeja"> Continuar aberto perto do relógio (como no Discord)</label>
        <p class="muted small" id="pgFecharDica"></p></div>`;
    const marcar = (o) => {
      if (!o || !$('#pgComWindows')) return;
      $('#pgComWindows').checked = o.iniciarComWindows === true;
      $('#pgComWindows').disabled = o.podeIniciarComWindows !== true;
      $('#pgEscondido').checked = o.comecarEscondido === true;
      $('#pgEscondido').disabled = o.iniciarComWindows !== true || o.temBandeja !== true;
      $('#pgBandeja').checked = o.bandeja === true;
      $('#pgBandeja').disabled = o.temBandeja !== true;
      if (o.podeIniciarComWindows !== true) $('#pgInicioDica').textContent = 'Só funciona no programa instalado.';
      $('#pgFecharDica').textContent = o.temBandeja !== true
        ? 'Este computador não deixou o programa pôr o ícone perto do relógio: o X fecha o programa.'
        : o.bandeja
          ? 'O X só esconde a janela: você continua na sala e na transmissão, e os avisos continuam chegando. Para abrir de novo, clique no ícone do Caras E Telas perto do relógio (se não estiver à vista, clique na setinha ^ do lado). Para sair de vez: botão direito no ícone → Sair do Caras E Telas.'
          : 'O X fecha o programa e você sai da sala, como antes.';
    };
    const mudar = async (d, aviso) => {
      let o = null;
      try { o = await PROGRAMA.mudarOpcoes(d); } catch { o = null; }
      if (!o) { toast('Não consegui mudar essa opção. Feche e abra o programa e tente de novo.'); PROGRAMA.opcoes().then(marcar).catch(() => {}); return; }
      marcar(o);
      if (aviso) toast(aviso(o));
    };
    PROGRAMA.opcoes().then(marcar).catch(() => {});
    $('#pgComWindows').addEventListener('change', (e) => mudar({ iniciarComWindows: e.target.checked },
      (o) => (o.iniciarComWindows ? 'Pronto: o Caras E Telas abre quando o computador ligar.' : 'O Caras E Telas não abre mais quando o computador liga.')));
    $('#pgEscondido').addEventListener('change', (e) => mudar({ comecarEscondido: e.target.checked },
      (o) => (o.comecarEscondido ? 'Ao ligar o computador, ele começa escondido perto do relógio.' : 'Ao ligar o computador, a janela já abre.')));
    $('#pgBandeja').addEventListener('change', (e) => mudar({ bandeja: e.target.checked },
      (o) => (o.bandeja ? 'Fechar no X agora deixa o programa aberto perto do relógio.' : 'Fechar no X agora fecha o programa.')));
  }
  function montarAbaConta(p) {
    p.innerHTML = tituloCfg('conta') + `<div class="pf-secao"><b>Entrar em outro aparelho</b>
        <p class="muted small">Gere um código e, no outro aparelho, clique em "Já tenho um nome" na tela de entrada. O código vale 15 minutos.</p>
        <button type="button" class="btn sm" id="pfCodigo">Gerar código</button><div class="pf-codigo" id="pfCodigoVer" hidden></div></div>
      <div class="pf-secao"><b>Esquecer este aparelho</b>
        <p class="muted small">Ele deixa de entrar com o seu nome. Para voltar, só com um código.</p>
        <button type="button" class="btn sm danger" id="pfEsquecer">Esquecer este aparelho</button></div>
      <div class="pf-secao"><b>Sair do servidor</b>
        <p class="muted small">O seu nome continua guardado neste aparelho: da próxima vez, é só clicar em Entrar.</p>
        <button type="button" class="btn sm" id="pfSair">Sair do servidor</button></div>`;
    $('#pfSair').onclick = () => ACOES.sairDoServidor?.();
    $('#pfCodigo').onclick = async () => {
      try {
        const r = await api('perfil-codigo');
        const ver = $('#pfCodigoVer');
        ver.hidden = false;
        ver.innerHTML = `<span class="pf-codigo-txt">${esc(r.codigo)}</span><span class="muted small">vale até ${hhmm(new Date(r.ate))}</span>`;
      } catch (e) { toast(e.message); }
    };
    $('#pfEsquecer').onclick = () => {
      abrirModal({
        titulo: 'Esquecer este aparelho',
        ok: 'Esquecer e sair',
        perigo: true,
        corpo: ESQUECER_HTML(),
        aoConfirmar: async () => {
          await api('perfil-esquecer').catch(() => {});
          salvar({ perfil: null, name: '', password: '', adminPassword: '' });
          S.saindoDeVez = true;
          sairDaPagina();
          location.reload();
        },
      });
    };
  }

  // ----- Menus curtos: status (clicando no seu nome) e ajuda (o "?" da barra da esquerda) -----
  const POP = { el: null, dono: null };
  function fecharPopover() {
    if (!POP.el) return;
    POP.el.remove();
    POP.dono?.setAttribute('aria-expanded', 'false');
    POP.el = null;
    POP.dono = null;
  }
  function abrirPopover(dono, html, posicionar) {
    const mesmo = POP.dono === dono;
    fecharPopover();
    if (mesmo) return null; // clicar de novo fecha
    const el = document.createElement('div');
    el.className = 'menu-membro menu-pop';
    el.setAttribute('role', 'menu');
    el.innerHTML = html;
    document.body.appendChild(el);
    posicionar(el, dono.getBoundingClientRect());
    POP.el = el;
    POP.dono = dono;
    dono.setAttribute('aria-expanded', 'true');
    el.querySelector('button')?.focus({ preventScroll: true });
    return el;
  }
  document.addEventListener('pointerdown', (e) => {
    if (POP.el && !POP.el.contains(e.target) && !POP.dono?.contains(e.target)) fecharPopover();
  }, true);
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !POP.el) return;
    const dono = POP.dono;
    fecharPopover();
    dono?.focus();
    e.preventDefault();
    e.stopPropagation();
  }, true);

  function abrirMenuStatus() {
    const atual = statusDe(S.myPid)?.tipo || '';
    const opcoes = [['', 'Online'], ['ausente', 'Ausente'], ['np', 'Não perturbe']];
    const el = abrirPopover($('#meInfo'), `${opcoes.map(([t, n]) => `<button type="button" class="mm-item${atual === t ? ' on' : ''}" role="menuitemradio" aria-checked="${atual === t}" data-st="${t}"><span class="mm-st st-${t || 'online'}"></span>${n}</button>`).join('')}
      <div class="mm-linha" role="separator"></div>
      <button type="button" class="mm-item" role="menuitem" data-st-perfil>${icon('pencil')} Editar perfil e recado</button>
      <button type="button" class="mm-item" role="menuitem" data-st-cfg>${icon('engrenagem')} Configurações</button>`, (m, r) => {
      m.style.left = `${Math.max(8, r.left - 48)}px`;
      m.style.bottom = `${Math.max(8, innerHeight - r.top + 10)}px`;
    });
    if (!el) return;
    if (!S.myPid) for (const b of el.querySelectorAll('[data-st]')) b.disabled = true;
    el.addEventListener('click', async (e) => {
      if (e.target.closest('[data-st-perfil]')) return abrirConfig('perfil');
      if (e.target.closest('[data-st-cfg]')) return abrirConfig();
      const b = e.target.closest('[data-st]');
      if (!b) return;
      fecharPopover();
      const tipo = b.dataset.st;
      const agora = statusDe(S.myPid) || {};
      if (tipo === (agora.tipo || '')) return;
      // trocar entre Ausente e Não perturbe mantém o recado e a hora de acabar
      const texto = tipo ? agora.texto || '' : '';
      const ate = tipo && agora.ate && agora.ate > Date.now() + 60e3 ? agora.ate : 0;
      try {
        const r = await api('status', { tipo, texto, ate });
        (S.perfis[S.myPid] ||= {}).status = r.status;
      } catch (err) { toast(err.message); }
    });
  }
  function abrirMenuAjuda() {
    const novo = salvo.novidadesVista !== versaoAtualNv();
    const el = abrirPopover($('#ajudaBtn'), `<button type="button" class="mm-item" role="menuitem" data-aj="novidades">${icon('presente')} Novidades e o que dá pra fazer${novo ? '<span class="mm-novo">novo</span>' : ''}</button>
      <button type="button" class="mm-item" role="menuitem" data-aj="relatar">${icon('megaphone')} Relatar um problema</button>`, (m, r) => {
      m.style.left = `${r.right + 10}px`;
      m.style.bottom = `${Math.max(8, innerHeight - r.bottom)}px`;
    });
    if (!el) return;
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-aj]');
      if (!b) return;
      fecharPopover();
      if (b.dataset.aj === 'novidades') abrirNovidades(true);
      else abrirRelatarProblema().catch((er) => toast(er.message));
    });
  }

  // ================= Canais (criar / apagar) =================
  function abrirModal({ titulo, corpo, ok = 'OK', perigo = false, aoConfirmar }) {
    devolverEmprestados();
    $('#modal').classList.remove('cfg-modal');
    $('#modalCancel').hidden = false;
    $('#modalTitle').textContent = titulo;
    $('#modalBody').innerHTML = corpo;
    const okBtn = $('#modalOk');
    okBtn.textContent = ok;
    okBtn.className = 'btn ' + (perigo ? 'danger' : 'primary');
    $('#modal').hidden = false;
    const input = $('#modalBody input[type=text]');
    if (input) setTimeout(() => input.focus(), 30);
    const fechar = () => {
      $('#modal').hidden = true;
      $('#modalForm').onsubmit = null;
    };
    $('#modalCancel').onclick = fechar;
    $('#modal').onclick = (e) => { if (e.target.id === 'modal') fechar(); };
    $('#modalForm').onsubmit = async (e) => {
      e.preventDefault();
      okBtn.disabled = true;
      try {
        await aoConfirmar(new FormData($('#modalForm')));
        fechar();
      } catch (err) {
        toast(err.message);
      } finally {
        okBtn.disabled = false;
      }
    };
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('#modal').hidden) {
      $('#modal').hidden = true;
      e.preventDefault();
    }
  });

  function criarCanal(tipo) {
    abrirModal({
      titulo: 'Criar canal',
      ok: 'Criar',
      corpo: `<div class="radio-row">
          <label><input type="radio" name="type" value="text" ${tipo !== 'sala' ? 'checked' : ''}> ${icon('hash')} Texto</label>
          <label><input type="radio" name="type" value="sala" ${tipo === 'sala' ? 'checked' : ''}> ${icon('screen')} Sala de tela</label>
        </div>
        <label class="field"><span>Nome</span><input type="text" name="name" maxlength="24" required placeholder="${tipo === 'sala' ? 'Cinema' : 'novo-canal'}" autocomplete="off"></label>`,
      aoConfirmar: async (fd) => {
        const r = await api('channel', { name: fd.get('name'), type: fd.get('type') });
        if (r.id) {
          setTimeout(() => {
            if (chan(r.id)) selecionarCanal(r.id);
          }, 150);
        }
      },
    });
  }

  function apagarCanal(id) {
    const c = chan(id);
    if (!c) return;
    abrirModal({
      titulo: c.type === 'sala' ? 'Apagar sala' : 'Apagar canal',
      ok: 'Apagar',
      perigo: true,
      corpo: `<p>Tem certeza que quer apagar <b>${c.type === 'sala' ? '' : '#'}${esc(c.name)}</b>? As mensagens dele também vão sumir, para todo mundo.</p>`,
      aoConfirmar: () => api('channel-delete', { id }),
    });
  }

  function selecionarCanal(id) {
    const c = chan(id);
    if (!c) return;
    if (!c.dm) { S.modo = 'servidor'; S.ultimoCanal = id; }
    S.view = id;
    S.unread.delete(id);
    S.mencoes.delete(id);
    if (S.resposta && S.resposta.ch !== id) cancelarResposta();
    S.editando = null;
    if (!c.dm) salvar({ view: id });
    else { S.dmNaoLidas.delete(id); marcarDmVista(id); }
    $('#sidebar').classList.remove('open');
    if (c.type === 'sala' && S.sala !== id) entrarNaSala(id);
    renderTudo();
    renderMensagens();
    if (window.matchMedia('(min-width: 721px)').matches && (c.type === 'text' || S.showSalaChat)) $('#msgInput').focus();
  }

  // ================= Botões fixos =================
  // ----- Novidades: o que mudou (por versão) e o que o Caras E Telas oferece -----
  const NV_MUDOU = [
    { v: '1.4.13', data: '22/12', nome: 'Transmissão', itens: [
      { t: 'Jogo em tela cheia: o programa percebe e passa a transmitir o monitor do jogo sozinho (a imagem não congela mais). Quando o jogo sai da tela cheia, volta a ir só a janela. O som continua só o do jogo.', p: true },
      { t: 'Som da transmissão: na "Tela inteira", o programa já escolhe o som do jogo (o da janela que você clicou, o da última vez ou o que está tocando agora). E "Sem som" não fica mais guardado para a próxima vez.', p: true },
      { t: 'Está sem som? Quem assiste tem um botão na barra de baixo da tela para avisar quem transmite. Quem transmite também é avisado se o som ficar mudo por mais de 1 minuto.' },
      { t: 'Qualidade: a imagem não perde resolução à toa quando o jogo entrega poucos quadros, e o programa testa se a sua placa de vídeo consegue montar a transmissão (fica mais leve para o computador de quem transmite e de quem assiste).' },
    ] },
    { v: '1.4.12', data: '02/12', nome: 'Ajustes', itens: [
      { t: 'Eventos: os admins criam bolões com prêmio pelo painel, cada um com o seu canal. Quem mais acertar ganha para sempre um kit com moldura, borda e título. Quem já ganhou escolhe o que usa em Configurações → Visual do perfil → Meus prêmios.' },
      { t: 'Kit Futebol: o prêmio novo dos eventos, todo animado (a bola quica e gira, o apito apita, as fitas ondulam). Quem ganhar escolhe as duas cores do kit em Meus prêmios.' },
      { t: 'Mais kits de prêmio para os eventos, todos animados: Cinema, Fantasia medieval, Anime e samurai, Halloween, Música e Cyberpunk.' },
      { t: 'Visual do perfil: fontes novas Grafite, Rabiscada, Esportiva, Cyber, Recorte, Spray e PC antigo, e 8 efeitos novos de nome (Etiqueta, Vazado, Sombra longa, Cromado, Glitch, Holográfico, Fogo e Onda).' },
      { t: 'Termo: no canal #termo, uma palavra de 5 letras por dia, igual para todo mundo, com 6 tentativas. Tem ranking do dia e do mês, e os 3 primeiros do mês ganham medalha (🥇🥈🥉) no nome durante o mês seguinte.' },
      { t: 'Mudar a voz: dentro da sala, no botão "Voz" da barra de baixo, escolha entre 39 vozes prontas (robô, monstro, esquilo, voz feminina e masculina, rádio, caverna, coral, autotune e muito mais) ou monte a sua no modo livre. Quem está na sala ouve a voz com o efeito. Dá para se ouvir antes com "Ouvir minha voz".' },
      { t: 'Fundo da tela: em Configurações → Aparência, escolha uma foto ou um GIF de até 3 MB dos seus arquivos para ficar atrás do chat. As cores da interface acompanham a imagem. Só você vê.' },
      { t: 'Fundo do cartão: em Configurações → Visual do perfil, escolha uma foto ou um GIF de até 3 MB dos seus arquivos. As cores do cartão acompanham a imagem.' },
      { t: 'Prêmio do bolão da TGA: o 1º lugar ganha para sempre uma moldura, uma borda no miniperfil e o título "Verdadeiro Gaymer: JOGOU TODOS!!!". O campeão escolhe o que aparece em Configurações → Visual do perfil.' },
      { t: 'Bolão da The Game Awards 2026: no canal #tga-2026, escolha quem vai ganhar em cada uma das 30 categorias até as 21h25 de hoje. Os votos são abertos, e o placar sai ao vivo durante o show (o Jogo do Ano vale 5 pontos).' },
      { t: 'Enquadrar o fundo: no fundo do cartão e no fundo da tela, arraste a imagem na prévia para escolher a parte que aparece, use o zoom, ou escolha "Mostrar inteira" para não cortar nada.' },
      { t: 'Parar de assistir uma tela: o olho riscado na barra de baixo da transmissão. Para voltar, é só clicar em "Assistir". Em Configurações → Transmissão, dá para as telas começarem paradas.' },
      { t: 'DJ: o olho no cartão oculta o vídeo (a música continua). Junto com o minimizar, o cartão vira uma faixa pequena.' },
      { t: 'O jogador 2 (jogar na tela de quem transmite) saiu do programa. A sala Jogatina continua, como as outras salas.', p: true },
    ] },
    { v: '1.4.11', data: '28/11', nome: 'Programa perto do relógio', itens: [
      { t: 'Fechar no X não fecha mais o programa: ele continua aberto perto do relógio, como o Discord. Você continua na sala e na transmissão. Para sair de vez: botão direito no ícone → Sair. Dá para voltar ao jeito antigo em Configurações → Programa.', p: true },
      { t: 'Iniciar com o Windows: em Configurações → Programa. Vem desligado; dá para começar escondido, só com o ícone perto do relógio.', p: true },
    ] },
    { v: '1.4.10', data: '28/11', nome: 'Ajustes', itens: [
      { t: 'Tema escuro: a lista de programas do som (na hora de escolher o que compartilhar) abria branca com a letra apagada. Agora ela segue as cores do tema.' },
    ] },
    { v: '1.4.9', data: '28/11', nome: 'DJ da sala', itens: [
      { t: 'DJ: numa sala de voz, digite .play e o nome da música (ou um link do YouTube ou do Spotify). Toca para todo mundo da sala ao mesmo tempo, com fila, .skip, .pause, .resume, .queue, .remove, .shuffle e .stop.' },
      { t: 'O cartão do DJ mostra o vídeo, a fila e o volume só seu; dá para arrastar para qualquer canto. Desligar o som da sala também desliga o DJ.' },
      { t: '.news: o DJ toca uma vinheta e lê as notícias do dia (Brasil, mundo, tecnologia e games, esportes). Com o ElevenLabs ligado no servidor, a voz é natural e igual para todo mundo; sem ele, é a voz do seu computador. As manchetes ficam no chat com os links.' },
      { t: 'Comandos mais rápidos: digite só o começo (.new, .sk) e aperte Enter. E o cartão do DJ tem um botão para minimizar.' },
      { t: 'As notícias agora são como rádio: vinheta de bossa nova, a música continua baixinha por baixo de cada notícia, uma pausa entre elas, e no fim o DJ agradece.' },
      { t: 'Bem mais leve sem perder nada: o vidro dos painéis não é mais refeito a cada quadro, os enfeites param quando a janela está minimizada ou atrás de um jogo, e o DJ lembra as músicas já procuradas (não gasta busca de novo).' },
    ] },
    { v: '1.4.8', data: '27/11', nome: 'Molduras novas', itens: [
      { t: 'Molduras do avatar novas e animadas: as 6 antigas foram redesenhadas e chegaram mais 10 (Flores, Neon, Gelo, Diabinho, Anjo, Raio, Corações, Galáxia, Bolhas e Outono). No cartão do perfil elas se mexem: brilhos, faíscas, folhas e pétalas caindo, orelhas e asas.' },
    ] },
    { v: '1.4.7', data: '27/11', nome: 'Lances e disputas', itens: [
      { t: 'Tela mais organizada: todas as configurações numa janela só, com abas (a engrenagem embaixo, ao lado do seu nome). Microfone e fone ficam ali também.' },
      { t: 'Visual do perfil: fonte, efeito e cores do nome (até em degradê e animados), foto ou GIF no avatar, faixa e cores do cartão e molduras. Em Configurações → Visual do perfil.' },
      { t: 'Transmissão melhor: 1440p e 4K a 60 fps, cada um recebe no formato que a placa de vídeo dele toca, prioridade Nitidez ou Fluidez, e o canto da tela diz por que a imagem caiu.' },
      { t: 'Clique no seu nome para trocar o status rápido. Novidades e Relatar um problema ficam no "?" da barra da esquerda.' },
      { t: 'Replay: ligue numa transmissão e salve os últimos 30 s (Alt+L). O vídeo vai para Vídeos\\Caras E Telas, no seu computador.', p: true },
      { t: 'Canal #X1 Otário?: desafie alguém no pedra, papel e tesoura pra decidir uma disputa. O vencedor é anunciado no canal.' },
      { t: 'Status: Ausente ou Não perturbe, com recado e hora pra acabar (clique no seu nome).' },
      { t: 'Spoiler: escreva ||assim|| e o texto fica tampado até clicarem.' },
      { t: 'Prévia de links: título, resumo e imagem embaixo do link (e a capa dos vídeos do YouTube).' },
      { t: 'Jogo mais jogado do mês, anunciado no #geral na virada do mês (só o jogo, nunca quem jogou).' },
    ] },
    { v: '1.4.6', data: '27/11', nome: 'Conversas e jogos', itens: [
      { t: 'Mensagens privadas entre duas pessoas, na aba de conversa (o balãozinho em cima do CT).' },
      { t: '“Jogando agora”: embaixo do seu nome aparece o jogo que você está jogando. Dá pra desligar no seu perfil.', p: true },
      { t: 'Botão de GIFs na caixa de mensagem.' },
      { t: 'Logo do Caras E Telas nova, animada — estrela com vida, nuvens passando e letras flutuando.' },
    ] },
    { v: '1.4.5', data: '27/11', nome: 'Mais no chat', itens: [
      { t: 'Câmera nas salas de tela: liga do lado de compartilhar tela.', p: true },
      { t: 'Roleta de sorteio, no canal #roleta — todo mundo vê girar e cada opção tem a mesma chance.' },
      { t: 'Modo leve, pra pesar menos no computador (desliga animações e efeitos).' },
      { t: 'Buscar mensagens (Ctrl+F), fixar mensagens no canal e enquetes.' },
    ] },
    { v: '1.4.4', data: '26/11', nome: 'Avisos e som', itens: [
      { t: 'Aviso quando alguém entra na sua sala ou te menciona: um cartão no canto, por cima do jogo.', p: true },
      { t: 'Notificações no navegador, pra quando a aba não está na frente.' },
      { t: 'Som de entrada personalizado, com ajuste de volume (o seu e o dos outros).' },
      { t: 'Sons do soundboard refeitos, e alguns novos.' },
      { t: 'Faixa avisando quando o site é atualizado, pra recarregar.' },
    ] },
    { v: '1.4.3', data: 'base', nome: 'O começo', itens: [
      { t: 'Chat com respostas, reações, editar e apagar mensagens, e imagens.' },
      { t: 'Salas de tela: compartilhar tela em grupo, assistir junto, voz e apertar-pra-falar.' },
      { t: 'Soundboard, caneta por cima da tela e lista de quem está online e offline.' },
    ] },
  ];
  const NV_RECURSOS = [
    { icone: 'chat', titulo: 'Conversar', itens: ['Canais de texto', 'Respostas, reações e menções', 'Editar e apagar as suas mensagens', 'Imagens e GIFs', 'Mensagens privadas', 'Buscar, fixar e enquetes', 'Spoiler e prévia de links'] },
    { icone: 'screen', titulo: 'Salas de tela', itens: ['Compartilhar a tela em grupo', 'Assistir junto', 'Câmera (no programa)', 'Voz e apertar-pra-falar', 'Caneta por cima da tela', 'Soundboard e som de entrada', 'Replay: salvar os últimos 30 s'] },
    { icone: 'controle', titulo: 'No dia a dia', itens: ['Avisos quando te chamam', 'Jogando agora (no programa)', 'Roleta de sorteio e X1 Otário?', 'Status: ausente e não perturbe', 'Jogo mais jogado do mês', 'Modo leve', 'Temas e cores', 'Visual do perfil: nome, foto/GIF e cartão'] },
  ];
  const NV = { aba: 'mudou', abertos: new Set([0]) };
  const versaoAtualNv = () => NV_MUDOU[0].v;
  function renderNovidades() {
    const abas = [['mudou', 'Novidades'], ['recursos', 'O que dá pra fazer']];
    let corpo;
    if (NV.aba === 'mudou') {
      corpo = `<p class="nv-intro">Os números são das versões do programa pra Windows (aparecem embaixo, no ${esc(MARCA)}). O que tem <span class="nv-win">🪟 programa</span> precisa dele atualizado; o resto funciona também no navegador.</p>`
        + NV_MUDOU.map((r, i) => {
          const aberto = NV.abertos.has(i);
          return `<div class="nv-rel ${aberto ? 'aberto' : ''}">
            <button type="button" class="nv-rel-cab" data-nv-rel="${i}" aria-expanded="${aberto}">
              <span class="nv-chev">${icon('chevron')}</span>
              <span class="nv-v">v${esc(r.v)}</span><span class="nv-nome">${esc(r.nome)}</span>
              <span class="nv-data">${esc(r.data)}</span></button>
            <div class="nv-itens">${r.itens.map((it) => `<div class="nv-item">${icon('presente')}<span>${esc(it.t)}${it.p ? ' <span class="nv-win">🪟 programa</span>' : ''}</span></div>`).join('')}</div></div>`;
        }).join('');
    } else {
      corpo = `<p class="nv-intro">Tudo o que é configuração fica na engrenagem, embaixo à esquerda, ao lado do seu nome. Clicando no seu nome, você troca o status.</p><div class="nv-recursos">${NV_RECURSOS.map((c) => `<div class="nv-cat">
        <div class="nv-cat-cab">${icon(c.icone)}<b>${esc(c.titulo)}</b></div>
        <ul>${c.itens.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>`;
    }
    $('#novidadesPanel').innerHTML = `<div class="admin-card nv-card" role="dialog" aria-label="Novidades">
      <header class="admin-head"><div class="admin-title">${icon('presente')} Novidades</div>
        <button class="icon-btn" data-nv-fechar title="Fechar (Esc)" aria-label="Fechar">${icon('close')}</button></header>
      <nav class="admin-tabs">${abas.map(([id, nome]) => `<button data-nv-aba="${id}" class="${NV.aba === id ? 'on' : ''}">${nome}</button>`).join('')}</nav>
      <div class="admin-body nv-body">${corpo}</div></div>`;
  }
  function abrirNovidades(abrir = $('#novidadesPanel').hidden) {
    $('#novidadesPanel').hidden = !abrir;
    if (!abrir) return;
    if (salvo.novidadesVista !== versaoAtualNv()) { salvar({ novidadesVista: versaoAtualNv() }); $('#ajudaBtn').classList.remove('tem-novo'); }
    renderNovidades();
    $('#novidadesPanel .admin-tabs button')?.focus?.();
  }
  function marcarNovidadesNovo() {
    $('#ajudaBtn').classList.toggle('tem-novo', salvo.novidadesVista !== versaoAtualNv());
  }

  function montarBotoes() {
    $('#inviteBtn').innerHTML = icon('link');
    $('#railBrand').innerHTML = LOGO;
    $('#menuBtn').innerHTML = icon('menu');
    $('#toggleChatBtn').innerHTML = icon('chat');
    $('#toggleMembersBtn').innerHTML = icon('people');
    $('#cfgBtn').innerHTML = icon('engrenagem');
    $('#cfgBtn').addEventListener('click', () => abrirConfig());
    $('#ajudaBtn').innerHTML = icon('ajuda');
    $('#ajudaBtn').addEventListener('click', abrirMenuAjuda);
    marcarNovidadesNovo();
    $('#novidadesPanel').addEventListener('click', (e) => {
      if (e.target.id === 'novidadesPanel' || e.target.closest('[data-nv-fechar]')) return abrirNovidades(false);
      const aba = e.target.closest('[data-nv-aba]');
      if (aba) { NV.aba = aba.dataset.nvAba; return renderNovidades(); }
      const rel = e.target.closest('[data-nv-rel]');
      if (rel) { const i = Number(rel.dataset.nvRel); NV.abertos.has(i) ? NV.abertos.delete(i) : NV.abertos.add(i); return renderNovidades(); }
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#novidadesPanel').hidden) abrirNovidades(false); });
    $('#vpMic').addEventListener('click', alternarMudo);
    $('#vpSurdo').addEventListener('click', alternarSurdo);
    renderVoz();
    $('#vpLeave').innerHTML = icon('logout');
    $('#sendBtn').innerHTML = icon('send');
    $('#enqueteBtn').innerHTML = icon('enquete');
    renderRailDm();
    $('#roletaBtn').innerHTML = icon('roleta');
    $('#x1Btn').innerHTML = '<span class="x1-ico" aria-hidden="true">✊</span>';
    $('#termoBtn').innerHTML = icon('termo');
    $('#bolaoBtn').innerHTML = icon('trofeu');
    $('#gifBtn').innerHTML = '<span class="gf-txt">GIF</span>';
    $('#buscaBtn').innerHTML = icon('lupa');

    $('#sendVol').addEventListener('input', (e) => {
      S.volEnvio = Number(e.target.value);
      salvar({ volEnvio: S.volEnvio });
      $('#sendVolPct').textContent = `${Math.round(S.volEnvio * 100)}%`;
      if (S.envio) S.envio.gain.gain.setTargetAtTime(S.volEnvio, S.envio.gain.context.currentTime, 0.02);
    });

    montarSons();
    montarCaneta();
    $('#ajustesBtn').innerHTML = `${icon('sliders')}<span class="rot">Transmissão</span>`;
    $('#ajustesBtn').addEventListener('click', () => abrirConfig('transmissao'));
    $('#camBtn').addEventListener('click', () => $('#vpCam').click());
    const up = $('#uploadSelect');
    up.innerHTML = UPLOADS.map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
    up.value = S.upload;
    up.addEventListener('change', () => {
      S.upload = up.value;
      salvar({ upload: S.upload });
      if (S.upload === 'auto') ORC.total = 8e6;
      aplicarOrcamento();
    });

    const som = $('#somSelect');
    if (PROGRAMA) som.innerHTML = '<option value="pc">Escolher na hora de compartilhar</option><option value="nenhum">Sem som</option>';
    som.value = S.som;
    $('#programaDica').hidden = !!PROGRAMA || !NO_WINDOWS;
    const dicaSom = () => {
      const pc = S.som === 'pc';
      const el = $('#somDica');
      if (PROGRAMA) {
        el.hidden = S.som === 'nenhum';
        el.classList.remove('aviso');
        el.textContent = 'Na janela de compartilhar você escolhe o som: só da janela, só de um programa (bom para jogo em tela cheia) ou o do computador todo. Nos dois primeiros, a voz do Discord não vai junto.';
        return;
      }
      el.classList.toggle('aviso', pc);
      el.hidden = S.som === 'nenhum';
      const antigo = navegadorAntigo();
      el.classList.toggle('aviso', pc || antigo);
      el.textContent = pc
        ? 'Atenção: entra todo o som do computador, inclusive a chamada de voz (Discord, WhatsApp…). Quem estiver na chamada vai ouvir a própria voz.'
        : antigo
          ? `Seu navegador (versão ${versaoChromium()}) é antigo: numa janela, ele só consegue mandar o som do sistema, e isso dá eco. Atualize o Chrome ou o Edge, ou compartilhe uma aba com "Compartilhar áudio da guia".`
          : 'Na janela de escolha, ligue o áudio: "Compartilhar áudio do aplicativo" para uma janela, ou "Compartilhar áudio da guia" para uma aba. A chamada de voz não entra.';
    };
    dicaSom();
    som.addEventListener('change', () => {
      S.som = som.value;
      salvar({ som: S.som, somV: 2 });
      dicaSom();
    });

    const sel = $('#qualitySelect');
    sel.innerHTML = Object.entries(QUALIDADES).filter(([, q]) => !q.programa || PROGRAMA).map(([k, q]) => `<option value="${k}">${q.label}</option>`).join('');
    sel.value = S.quality;
    sel.addEventListener('change', () => {
      S.quality = sel.value;
      salvar({ quality: S.quality });
      aplicarQualidade();
    });
    const pri = $('#prioridadeSelect');
    pri.value = S.prioridade;
    pri.addEventListener('change', () => {
      S.prioridade = pri.value;
      salvar({ prioridade: S.prioridade });
      for (const c of S.out.values()) c.plano = null; // recalcula do zero
      aplicarOrcamento();
    });

    $('#adminBtn').innerHTML = icon('shield');
    $('#adminBtn').addEventListener('click', () => abrirPainelAdmin());
    // lista de membros: clique ou botão direito abre o menu da pessoa
    $('#members').addEventListener('click', (e) => {
      const row = e.target.closest('.member[data-chave]');
      if (!row) return;
      e.stopPropagation();
      if (MM.el && MM.chave === row.dataset.chave && !MM.ponto) return fecharMenuMembro();
      abrirMenuMembro(row, null);
    });
    $('#members').addEventListener('contextmenu', (e) => {
      const row = e.target.closest('.member[data-chave]');
      if (!row) return;
      e.preventDefault();
      abrirMenuMembro(row, e.clientX || e.clientY ? { x: e.clientX, y: e.clientY } : null);
    });
    $('#members').addEventListener('keydown', (e) => {
      const row = e.target.closest('.member[data-chave]');
      if (!row) return;
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey)) {
        e.preventDefault();
        abrirMenuMembro(row, null);
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const todas = [...$('#members').querySelectorAll('.member[data-chave]')];
        const i = todas.indexOf(row) + (e.key === 'ArrowDown' ? 1 : -1);
        if (todas[i]) { e.preventDefault(); todas[i].focus(); }
      }
    });
    $('#members').addEventListener('scroll', () => { if (MM.el && !MM.ponto) posicionarMenuMembro(); }, { passive: true });
    document.addEventListener('pointerdown', (e) => {
      if (MM.el && !e.target.closest('#menuMembro, #members .member[data-chave]')) fecharMenuMembro();
    });
    window.addEventListener('resize', () => fecharMenuMembro());
    // "offline há X" vai andando sozinho
    setInterval(() => { if (!$('#members').hidden && $('#members .member.offline')) renderMembros(); }, 60e3);

    $('#channels').addEventListener('click', (e) => {
      const ren = e.target.closest('[data-rename]');
      if (ren) { e.stopPropagation(); return renomearCanal(ren.dataset.rename); }
      const del = e.target.closest('[data-del]');
      if (del) { e.stopPropagation(); return apagarCanal(del.dataset.del); }
      const tr = e.target.closest('[data-trancar]');
      if (tr) {
        e.stopPropagation();
        const c = chan(tr.dataset.trancar);
        if (!c) return;
        return api('channel-trancar', { id: c.id, trancado: !c.trancado })
          .then((r) => toast(r.trancado ? `#${c.name} trancado: só admins mandam mensagem.` : `#${c.name} destrancado.`))
          .catch((err) => toast(err.message));
      }
      const add = e.target.closest('[data-add]');
      if (add) return criarCanal(add.dataset.add);
      const col = e.target.closest('[data-collapse]');
      if (col) {
        S.collapsed[col.dataset.collapse] = !S.collapsed[col.dataset.collapse];
        return renderSidebar();
      }
      if (e.target.closest('[data-nova-dm]')) return novaDm();
      const dm = e.target.closest('[data-dm]');
      if (dm) return abrirDm(dm.dataset.dm);
      const ch = e.target.closest('[data-ch]');
      if (ch) selecionarCanal(ch.dataset.ch);
    });
    $('#railDm').addEventListener('click', () => mostrarDms());
    $('#railServer').addEventListener('click', () => voltarAoServidor());

    $('#shareBtn').addEventListener('click', () => (S.live ? pararTransmissao() : compartilharTela()));
    $('#vpShare').addEventListener('click', () => (S.live ? pararTransmissao() : compartilharTela()));
    $('#vpCam').addEventListener('click', () => (CAM.faixa ? desligarCamera() : ligarCamera()));
    $('#swapBtn').addEventListener('click', trocarTela);
    $('#vpSwap').innerHTML = icon('swap');
    $('#vpSwap').addEventListener('click', trocarTela);
    $('#joinBtn').addEventListener('click', () => entrarNaSala(S.view));
    $('#leaveBtn').addEventListener('click', sairDaSala);
    $('#vpLeave').addEventListener('click', sairDaSala);
    $('#vpInfo').addEventListener('click', () => S.sala && selecionarCanal(S.sala));

    $('#toggleChatBtn').addEventListener('click', () => {
      S.showSalaChat = !S.showSalaChat;
      salvar({ showSalaChat: S.showSalaChat });
      if (S.showSalaChat) S.unread.delete(S.view);
      renderTudo();
      if (S.showSalaChat) renderMensagens();
    });
    $('#toggleMembersBtn').addEventListener('click', () => {
      if (window.matchMedia('(max-width: 900px)').matches) {
        $('#members').classList.toggle('force');
        return;
      }
      S.showMembers = !S.showMembers;
      salvar({ showMembers: S.showMembers });
      renderHeader();
    });

    $('#inviteBtn').addEventListener('click', async () => {
      const link = location.origin;
      try {
        await navigator.clipboard.writeText(link);
        toast(`Link copiado: ${link}${S.password ? ' — passe a senha também!' : ''}`);
      } catch {
        toast(`Mande este link para os seus amigos: ${link}`, 8000);
      }
    });

    ACOES.sairDoServidor = () => {
      abrirModal({
        titulo: 'Sair do servidor',
        ok: 'Sair',
        perigo: true,
        corpo: `<p>Quer sair? O seu nome continua guardado neste aparelho: da próxima vez, é só clicar em Entrar.${lembreteAdmin() ? ' Este aparelho deixa de ser lembrado como admin.' : ''}</p>`,
        aoConfirmar: async () => {
          const l = lembreteAdmin();
          if (l) await api('esquecer-lembrete', { token: l.token }).catch(() => {});
          salvar({ password: '', adminPassword: '', lembreteAdmin: null });
          try { sessionStorage.setItem('telinha-sem-auto', '1'); } catch { /* ok */ }
          S.saindoDeVez = true;
          sairDaPagina();
          location.reload();
        },
      });
    };

    $('#menuBtn').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
    $('#sidebarBackdrop').addEventListener('click', () => $('#sidebar').classList.remove('open'));
  }

  // ================= Moderação: eventos recebidos =================
  const nomeCanal = (id) => { const c = chan(id); return c ? (c.type === 'sala' || c.dm ? c.name : '#' + c.name) : 'o canal'; };

  function rerenderMantendoScroll() {
    const box = $('#messages');
    const topo = box.scrollTop;
    const colado = S.stick;
    // editando uma mensagem: continua com o cursor no mesmo lugar
    const ed = document.activeElement?.classList?.contains('m-edit') ? document.activeElement : null;
    const cursor = ed ? [ed.selectionStart, ed.selectionEnd] : null;
    renderMensagens(true);
    box.scrollTop = colado ? box.scrollHeight : topo;
    const t = cursor && $('#messages .m-edit');
    if (t) { t.focus(); t.setSelectionRange(cursor[0], cursor[1]); autoAlturaDe(t); }
  }

  function onMsgEdit(m) {
    const lista = S.messages[m.channel] || [];
    const x = lista.find((y) => y.id === m.id);
    if (x) { x.text = m.text; x.editada = m.editada; }
    // as respostas a ela mostram o texto novo, mesmo se a original não estiver carregada
    let citada = false;
    for (const y of lista) if (y.resp?.id === m.id) { y.resp.texto = String(m.text).slice(0, 160); citada = true; }
    if (S.resposta?.id === m.id && S.resposta.texto) { S.resposta.texto = semSpoiler(textoComNomes(m.text)).replace(/\s+/g, ' ').slice(0, 90); renderRespBar(); }
    if ((x || citada) && m.channel === S.view) rerenderMantendoScroll();
  }

  function onMsgDelete(m) {
    (S.apagadas ||= new Set()).add(m.id); // quem respondeu a ela passa a mostrar "mensagem apagada"
    if (S.editando?.id === m.id) S.editando = null;
    if (S.resposta?.id === m.id) cancelarResposta();
    const lista = S.messages[m.channel];
    if (!lista) return;
    const i = lista.findIndex((x) => x.id === m.id);
    if (i < 0) return;
    lista.splice(i, 1);
    if (m.channel === S.view) rerenderMantendoScroll();
  }

  function onClear(m) {
    S.messages[m.channel] = [];
    if (S.antigas) S.antigas[m.channel] = 0;
    if (m.channel === S.view) renderMensagens();
    toast(`${m.by} limpou as mensagens de ${nomeCanal(m.channel)}.`);
  }

  function onSettings(m) {
    S.serverName = m.serverName;
    S.termo = m.termo || null;
    S.premios = m.premios || null;
    S.sfu = m.sfu === true;
    if (!S.sfu && S.out?.has(SFU_ID)) reiniciarSaida(SFU_ID); // o repetidor parou: quem assiste volta para o direto
    prepararCoresDoFut();
    S.locked = !!m.locked;
    renderBolao();
    aplicarFesta(m.festa, true);
    document.title = MARCA;
    renderTudo();
    atualizarPainel();
  }

  function mostrarAviso(m) {
    const el = $('#announce');
    el.innerHTML = `${icon('megaphone')}<div class="an-text"><b>Aviso de ${esc(m.by)}:</b> ${formatar(m.text)}</div><button class="icon-btn small" data-close-announce title="Fechar">${icon('close')}</button>`;
    el.hidden = false;
    blip('live');
  }
  $('#announce').addEventListener('click', (e) => {
    if (e.target.closest('[data-close-announce]')) $('#announce').hidden = true;
  });

  function foiExpulso(info) {
    if (S.kicked) return;
    S.kicked = info || {};
    S.saindoDeVez = true;
    try { pararTransmissao(true, 'expulso'); } catch { /* ok */ }
    for (const id of [...S.inc.keys()]) fecharInc(id);
    if (S.es) { S.es.close(); S.es = null; }
    clearTimeout(S.sseWatch);
    clearTimeout(S.rejoinTimer);
    S.token = null;
    let msg;
    if (info.locked) msg = 'O servidor foi trancado por um admin e você não conseguiu voltar.';
    else if (info.banned) msg = `Você foi banido deste servidor${info.by ? ` por ${info.by}` : ''}.`;
    else msg = `Você foi expulso${info.by ? ` por ${info.by}` : ''}. Pode entrar de novo se quiser.`;
    if (info.reason) msg += ` Motivo: ${info.reason}`;
    try {
      sessionStorage.setItem('telinha-aviso', msg);
      sessionStorage.setItem('telinha-sem-auto', '1');
    } catch { /* ok */ }
    location.reload();
  }

  function onMuted(m) {
    S.mutedUntil = m.until || 0;
    atualizarComposer();
    if (m.until) {
      // o microfone fica desligado e só volta quando a própria pessoa ligar de novo
      VOZ.mudo = true;
      guardarVoz();
    }
    atualizarMicrofone();
    renderTudo();
    if (m.until) {
      const longo = m.until - Date.now() > 300 * 864e5;
      toast(`${m.by} silenciou você no chat e na voz ${longo ? 'até segunda ordem' : `até ${hhmm(new Date(m.until))}`}.`, 6000);
      setTimeout(renderVoz, Math.min(m.until - Date.now() + 500, 2 ** 31 - 1));
    } else {
      toast(`${m.by} tirou o seu silêncio. Pode falar de novo!`);
    }
  }

  function onForce(m) {
    if (m.what === 'stop') {
      pararTransmissao(true, 'admin');
      toast(`${m.by} encerrou a sua transmissão.`);
    } else {
      sairDaSalaLocal('admin');
      toast(`${m.by} tirou você da sala.`);
    }
    renderTudo();
  }

  function onRole(m) {
    S.isAdmin = !!m.admin;
    if (!m.admin) {
      esquecerEsteAparelho();
      fecharPainelAdmin();
    }
    toast(m.admin
      ? (m.by ? `${m.by} deu admin para você (até você sair).` : 'Modo admin ativado. Digite . no chat para ver os comandos.')
      : (m.by ? `${m.by} tirou o seu admin.` : 'Você saiu do modo admin.'), 5000);
    renderTudo();
    rerenderMantendoScroll();
  }

  // senhas novas do TURN (renovadas a cada ~20 min, ou cortadas): as conexões abertas passam a usar
  // as novas sem cair (a Cloudflare aceita a troca pelo setConfiguration)
  function onIce(lista) {
    if (!Array.isArray(lista)) return;
    S.iceServers = lista;
    for (const c of [...S.inc.values(), ...S.out.values(), ...VOZ.pcs.values()]) {
      try {
        if (c?.pc && c.pc.signalingState !== 'closed') c.pc.setConfiguration({ ...c.pc.getConfiguration(), iceServers: lista });
      } catch { /* fica com as anteriores */ }
    }
  }
  function onPerfil(m) {
    if (typeof m.id !== 'string' || typeof m.nome !== 'string') return;
    (S.perfis ||= {})[m.id] = { ...S.perfis[m.id], nome: m.nome, cor: m.cor, ...(m.visto !== undefined ? { visto: m.visto } : {}), fora: !!m.fora, som: m.som || 0, somVol: m.somVol || 1, status: m.status || null, estilo: m.estilo || null };
    garantirFontes();
    // o volume da voz e dos sons de cada pessoa fica guardado pelo nome: acompanha a troca
    if (m.antes && m.antes !== m.nome) {
      for (const [obj, chave] of [[VOLUMES_VOZ, 'volVoz'], [VOLUMES_EFEITOS, 'volEfeitos']]) {
        if (obj[m.antes] && !obj[m.nome]) { obj[m.nome] = obj[m.antes]; delete obj[m.antes]; salvar({ [chave]: obj }); }
      }
    }
    if (m.id === S.myPid) {
      S.myName = m.nome;
      S.myColor = m.cor;
      salvar({ name: m.nome, color: m.cor });
    }
    rerenderMantendoScroll();
    renderTudo();
  }

  // ----- Status: Online, Ausente, Não perturbe e um texto curto -----
  function secaoStatus() {
    const s = statusDe(S.myPid) || {};
    const op = (v, nome) => `<label class="st-op"><input type="radio" name="stTipo" value="${v}"${(s.tipo || '') === v ? ' checked' : ''}><span><i class="st-bola st-${v || 'on'}"></i>${nome}</span></label>`;
    const vence = s.ate ? `<p class="muted small">Some sozinho ${esc(quandoCurto(s.ate))}.</p>` : '';
    return `<div class="pf-secao" id="pfStatus"><b>Status</b>
      <div class="st-ops">${op('', 'Online')}${op('ausente', 'Ausente')}${op('np', 'Não perturbe')}</div>
      <label class="field"><span>Recado (opcional)</span><input type="text" name="stTexto" maxlength="60" value="${esc(s.texto || '')}" placeholder="Volto às 22h" autocomplete="off"></label>
      <label class="field"><span>Limpar depois de</span><select name="stLimpar"><option value="">Não limpar</option><option value="60">1 hora</option><option value="240">4 horas</option><option value="hoje">Hoje à meia-noite</option></select></label>
      ${vence}<p class="muted small">"Não perturbe" desliga os seus avisos e notificações.</p></div>`;
  }
  async function salvarStatusDoForm(fd) {
    const atual = statusDe(S.myPid) || {};
    const tipo = fd.get('stTipo') || '';
    const texto = String(fd.get('stTexto') || '').trim();
    const limpar = fd.get('stLimpar');
    if (tipo === (atual.tipo || '') && texto === (atual.texto || '') && !limpar) return;
    let ate = 0;
    if (limpar === 'hoje') { const d = new Date(); d.setHours(24, 0, 0, 0); ate = d.getTime(); }
    else if (limpar) ate = Date.now() + Number(limpar) * 60e3;
    else if (atual.ate && tipo === (atual.tipo || '') && texto === (atual.texto || '')) ate = atual.ate;
    const r = await api('status', { tipo, texto, ate });
    (S.perfis[S.myPid] ||= {}).status = r.status;
  }

  // ----- Seu nome: trocar o nome e a cor, e entrar em outro aparelho -----
  const SOM_DE_ENTRADA_HTML = () => `<div class="pf-secao" id="pfSom"><b>Som ao entrar na sala</b>
          <p class="muted small" id="seEstado"></p>
          <div class="se-botoes"><button type="button" class="btn sm" id="seEscolher">Escolher um .mp3</button>
            <button type="button" class="btn sm ghost" id="seOuvirAtual" hidden>Ouvir</button>
            <button type="button" class="link-btn" id="sePadrao" hidden>Voltar ao padrão</button></div>
          <div class="se-vols"><label class="se-trecho" id="seVolDonoBox" hidden><span>Volume do seu som (para todos): <b id="seVolDonoTxt"></b></span>
            <input type="range" id="seVolDono" min="10" max="100" step="5" aria-label="Volume do seu som de entrada"></label>
          <label class="se-trecho"><span>Sons de entrada dos outros (só para você): <b id="seVolOutrosTxt"></b></span>
            <input type="range" id="seVolOutros" min="0" max="100" step="5" aria-label="Volume dos sons de entrada dos outros"></label>
          <p class="muted small">Para uma pessoa só, use "Volume da voz e dos sons" no nome dela, dentro da sala.</p></div>
          <input type="file" id="seArquivo" accept="audio/mpeg,.mp3" hidden>
          <div class="se-editor" id="seEditor" hidden>
            <p class="small"><b id="seNome"></b> <span class="muted" id="seDur"></span></p>
            <label class="se-trecho"><span>Duração do toque: <b id="seDuracaoTxt"></b></span>
              <input type="range" id="seDuracao" min="1" max="10" step="0.5" value="5" aria-label="Duração do toque, em segundos"></label>
            <label class="se-trecho" id="seTrechoBox"><span>Trecho: <b id="seTrecho"></b></span>
              <input type="range" id="seInicio" min="0" max="0" step="0.1" value="0" aria-label="Começo do trecho"></label>
            <div class="se-botoes"><button type="button" class="btn sm ghost" id="seOuvir">Ouvir trecho</button>
              <button type="button" class="btn sm primary" id="seUsar">Usar este som</button></div>
            <p class="muted small" id="seStatus" aria-live="polite"></p>
          </div></div>`;
  const ESQUECER_HTML = () => `<p>Este aparelho deixa de entrar como <b>${esc(S.myName)}</b> e você sai agora. Para voltar com o mesmo nome, vai precisar de um código de acesso (gerado num aparelho seu ou por um admin).</p>`;
  // ----- Escolher o som de entrada: lê o mp3, a pessoa escolhe 5 s e o navegador grava só esse trecho -----
  const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  function ligarSomDeEntrada() {
    const E = { buf: null, ctx: null, tocando: null };
    const estado = () => {
      const tem = !!S.perfis?.[S.myPid]?.som;
      $('#seEstado').textContent = tem ? 'Você está usando um som seu. Ele toca para todo mundo da sala logo depois do aviso de entrada.'
        : 'Hoje toca só o aviso padrão. Escolha um .mp3 para tocar também um som seu (de 1 a 10 segundos) logo depois do aviso, quando você entrar.';
      $('#seOuvirAtual').hidden = !tem;
      $('#sePadrao').hidden = !tem;
      $('#seVolDonoBox').hidden = !tem && $('#seEditor').hidden;
    };
    const volDono = () => Number($('#seVolDono').value) / 100;
    const pct = (x) => `${Math.round(x * 100)}%`;
    $('#seVolDono').value = String(Math.round((S.perfis?.[S.myPid]?.somVol || 1) * 100));
    $('#seVolDonoTxt').textContent = pct(volDono());
    $('#seVolOutros').value = String(Math.round(VOL_ENTRADA * 100));
    $('#seVolOutrosTxt').textContent = VOL_ENTRADA ? pct(VOL_ENTRADA) : 'desligados';
    let timerVol = null;
    $('#seVolDono').oninput = () => {
      $('#seVolDonoTxt').textContent = pct(volDono());
      if (E.ganho) E.ganho.gain.value = Math.max(0, Math.min(1, SB.volume * volDono()));
      if (!S.perfis?.[S.myPid]?.som) return; // som novo: o volume vai junto quando salvar
      clearTimeout(timerVol);
      timerVol = setTimeout(async () => {
        try { const r = await api('som-entrada', { volume: volDono() }); S.perfis[S.myPid].somVol = r.somVol; } catch (e) { toast(e.message); }
      }, 500);
    };
    $('#seVolOutros').oninput = () => {
      VOL_ENTRADA = Number($('#seVolOutros').value) / 100;
      $('#seVolOutrosTxt').textContent = VOL_ENTRADA ? pct(VOL_ENTRADA) : 'desligados';
      salvar({ volEntrada: VOL_ENTRADA });
    };
    const parar = () => { try { E.tocando?.stop(); } catch { /* já parou */ } E.tocando = null; };
    // duração escolhida (1 a 10 s, ou o áudio todo se for menor) e o começo do trecho
    const trecho = () => {
      const total = E.buf.duration;
      const dur = Math.min(Number($('#seDuracao').value) || 5, total);
      const maxIni = Math.max(0, total - dur);
      const ini = Math.min(Number($('#seInicio').value) || 0, maxIni);
      $('#seInicio').max = String(Math.floor(maxIni * 10) / 10);
      $('#seTrechoBox').hidden = maxIni <= 0;
      $('#seDuracaoTxt').textContent = `${String(Math.round(dur * 10) / 10).replace('.', ',')} s`;
      $('#seTrecho').textContent = `${mmss(ini)} até ${mmss(ini + dur)}`;
      return { ini, dur };
    };
    estado();
    $('#seEscolher').onclick = () => $('#seArquivo').click();
    $('#seOuvirAtual').onclick = () => {
      const v = S.perfis?.[S.myPid]?.som;
      if (!v) return;
      const a = new Audio(`/som-entrada/${encodeURIComponent(S.myPid)}?v=${v}`);
      a.volume = Math.max(0, Math.min(1, SB.volume * volDono()));
      a.play().catch(() => toast('Não consegui tocar o som.'));
    };
    $('#sePadrao').onclick = async () => {
      try { await api('som-entrada', { remover: true }); S.perfis[S.myPid].som = 0; estado(); toast('Voltou para o som padrão.'); } catch (e) { toast(e.message); }
    };
    $('#seArquivo').onchange = async () => {
      const f = $('#seArquivo').files[0];
      $('#seArquivo').value = '';
      if (!f) return;
      if (f.size > 30 * 1024 * 1024) return toast('Esse arquivo é grande demais (máximo de 30 MB).');
      parar();
      $('#seEditor').hidden = false;
      $('#seVolDonoBox').hidden = false;
      $('#seNome').textContent = f.name;
      $('#seDur').textContent = '';
      $('#seStatus').textContent = 'Lendo o arquivo…';
      $('#seUsar').disabled = $('#seOuvir').disabled = true;
      try {
        E.ctx ||= new (window.AudioContext || window.webkitAudioContext)();
        E.buf = await E.ctx.decodeAudioData(await f.arrayBuffer());
      } catch {
        E.buf = null;
        $('#seStatus').textContent = 'Não consegui ler esse arquivo. Escolha um .mp3.';
        return;
      }
      const maxDur = Math.min(10, E.buf.duration);
      $('#seDur').textContent = `(${mmss(E.buf.duration)})`;
      $('#seDuracao').min = String(Math.min(1, maxDur));
      $('#seDuracao').max = String(maxDur);
      $('#seDuracao').value = String(Math.min(5, maxDur));
      $('#seInicio').value = '0';
      trecho();
      $('#seStatus').textContent = E.buf.duration > 1 ? 'Escolha quantos segundos tocam e, se o áudio for maior, qual parte.' : '';
      $('#seUsar').disabled = $('#seOuvir').disabled = false;
    };
    $('#seInicio').oninput = () => { parar(); trecho(); };
    $('#seDuracao').oninput = () => { parar(); trecho(); };
    $('#seOuvir').onclick = () => {
      if (!E.buf) return;
      parar();
      const { ini, dur } = trecho();
      if (E.ctx.state === 'suspended') E.ctx.resume();
      const src = E.ctx.createBufferSource();
      const g = E.ctx.createGain();
      g.gain.value = Math.max(0, Math.min(1, SB.volume * volDono()));
      E.ganho = g;
      src.buffer = E.buf;
      src.connect(g).connect(E.ctx.destination);
      src.start(0, ini, dur);
      E.tocando = src;
    };
    $('#seUsar').onclick = async () => {
      if (!E.buf) return;
      parar();
      const { ini, dur } = trecho();
      $('#seUsar').disabled = $('#seOuvir').disabled = true;
      $('#seStatus').textContent = `Preparando o som… (leva uns ${Math.ceil(dur)} segundos)`;
      try {
        const audio = await gravarTrechoDeSom(E.buf, ini, dur);
        const r = await api('som-entrada', { audio, volume: volDono() });
        S.perfis[S.myPid].som = r.som;
        S.perfis[S.myPid].somVol = r.somVol;
        $('#seEditor').hidden = true;
        estado();
        toast('Pronto! Esse é o seu som ao entrar na sala.');
      } catch (e) {
        $('#seStatus').textContent = e.message || 'Não consegui preparar o som.';
        $('#seUsar').disabled = $('#seOuvir').disabled = false;
      }
    };
  }
  // grava o trecho em Opus (uns 6 KB por segundo), sem tocar alto: o som só vai para o gravador
  async function gravarTrechoDeSom(buf, ini, dur) {
    const tipo = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/webm'].find((t) => window.MediaRecorder?.isTypeSupported?.(t));
    if (!tipo) throw new Error('Este navegador não consegue preparar o som. Use o programa ou o Chrome.');
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    try {
      const dest = ctx.createMediaStreamDestination();
      const src = ctx.createBufferSource();
      const g = ctx.createGain();
      src.buffer = buf;
      src.connect(g).connect(dest);
      const rec = new MediaRecorder(dest.stream, { mimeType: tipo, audioBitsPerSecond: 48000 });
      const partes = [];
      rec.ondataavailable = (e) => { if (e.data.size) partes.push(e.data); };
      const parou = new Promise((ok) => { rec.onstop = ok; });
      if (ctx.state === 'suspended') await ctx.resume();
      rec.start();
      // entra e sai suave, para não estalar
      const t = ctx.currentTime + 0.05;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(1, t + 0.02);
      g.gain.setValueAtTime(1, Math.max(t + 0.02, t + dur - 0.06));
      g.gain.linearRampToValueAtTime(0, t + dur);
      src.start(t, ini, dur);
      await new Promise((ok) => setTimeout(ok, (dur + 0.3) * 1000));
      rec.stop();
      await parou;
      const blob = new Blob(partes, { type: tipo.split(';')[0] });
      if (blob.size > 150 * 1024) throw new Error('O som ficou grande demais. Escolha um trecho mais curto.');
      return await new Promise((ok, erro) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = erro; r.readAsDataURL(blob); });
    } finally {
      ctx.close().catch(() => {});
    }
  }
  $('#meInfo')?.addEventListener('click', abrirMenuStatus);
  $('#meInfo')?.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirMenuStatus(); } });

  function onRenamed(m) {
    S.myName = m.name;
    salvar({ name: m.name });
    renderPaineis();
    toast(`${m.by} mudou o seu apelido para "${m.name}".`);
  }

  // ================= Ações sobre mensagens e canais =================
  function apagarMensagem(id, direto) {
    const m = (S.messages[S.view] || []).find((x) => x.id === id);
    if (!m) return;
    const apagar = () => api('msg-delete', { channel: S.view, id, pos: m.pos });
    if (direto) return apagar().catch((e) => toast(e.message));
    abrirModal({
      titulo: 'Apagar mensagem',
      ok: 'Apagar',
      perigo: true,
      corpo: `<p>Apagar esta mensagem de <b>${esc(autorDe(m).name)}</b>? Ela some para todo mundo.</p><div class="msg-preview">${formatar(m.text)}</div>`,
      aoConfirmar: apagar,
    });
  }

  function renomearCanal(id) {
    const c = chan(id);
    if (!c) return;
    abrirModal({
      titulo: c.type === 'sala' ? 'Renomear sala' : 'Renomear canal',
      ok: 'Salvar',
      corpo: `<label class="field"><span>Novo nome</span><input type="text" name="name" maxlength="24" required value="${esc(c.name)}" autocomplete="off"></label>`,
      aoConfirmar: (fd) => api('channel-rename', { id, name: fd.get('name') }),
    });
  }

  // ================= Comandos no chat =================
  const COMANDOS = [
    { nome: 'admin', args: '<senha>', desc: 'Entrar no modo admin', todos: true },
    { nome: 'ajuda', args: '', desc: 'Ver todos os comandos', todos: true },
    { nome: 'play', args: '<nome, link do YouTube ou do Spotify>', desc: 'DJ: tocar uma música na sua sala (ou pôr na fila)', todos: true },
    { nome: 'skip', args: '', desc: 'DJ: pular a música que está tocando', todos: true },
    { nome: 'pause', args: '', desc: 'DJ: pausar a música', todos: true },
    { nome: 'resume', args: '', desc: 'DJ: continuar a música pausada', todos: true },
    { nome: 'queue', args: '', desc: 'DJ: ver a fila de músicas', todos: true },
    { nome: 'remove', args: '<número>', desc: 'DJ: tirar uma música da fila', todos: true },
    { nome: 'shuffle', args: '', desc: 'DJ: embaralhar a fila', todos: true },
    { nome: 'stop', args: '', desc: 'DJ: parar a música e limpar a fila', todos: true },
    { nome: 'news', args: '', desc: 'DJ: ler as notícias do dia na sala', todos: true },
    { nome: 'painel', args: '', desc: 'Abrir o painel de admin' },
    { nome: 'kick', args: '<nome> [motivo]', desc: 'Expulsar (a pessoa pode voltar)' },
    { nome: 'ban', args: '<nome> [motivo]', desc: 'Banir do servidor' },
    { nome: 'unban', args: '<nome>', desc: 'Tirar o banimento' },
    { nome: 'mute', args: '<nome> [minutos]', desc: 'Silenciar no chat e na voz (sem minutos = até tirar)' },
    { nome: 'unmute', args: '<nome>', desc: 'Tirar o silêncio' },
    { nome: 'parar', args: '<nome>', desc: 'Encerrar a transmissão de alguém' },
    { nome: 'tirar', args: '<nome>', desc: 'Tirar alguém da sala de tela' },
    { nome: 'daradmin', args: '<nome>', desc: 'Dar admin (até a pessoa sair)' },
    { nome: 'tiraradmin', args: '<nome>', desc: 'Tirar o admin de alguém' },
    { nome: 'limpar', args: '', desc: 'Apagar todas as mensagens deste canal' },
    { nome: 'aviso', args: '<texto>', desc: 'Mostrar um aviso no topo para todo mundo' },
    { nome: 'nome', args: '<nome do servidor>', desc: 'Mudar o nome do servidor' },
    { nome: 'senha', args: '<nova senha>', desc: 'Mudar a senha de entrada' },
    { nome: 'semsenha', args: '', desc: 'Tirar a senha de entrada' },
    { nome: 'trancar', args: '', desc: 'Ninguém novo entra (admins entram)' },
    { nome: 'destrancar', args: '', desc: 'Liberar a entrada de novo' },
    { nome: 'sairadmin', args: '', desc: 'Sair do modo admin' },
  ];
  const comandosVisiveis = () => COMANDOS.filter((c) => c.todos || S.isAdmin);
  // os nomes em português dos comandos do DJ também funcionam (sem aparecer na lista)
  const APELIDOS_CMD = { p: 'play', tocar: 'play', pular: 'skip', next: 'skip', pausar: 'pause', continuar: 'resume', fila: 'queue', q: 'queue', remover: 'remove', embaralhar: 'shuffle', desligar: 'stop', noticias: 'news', 'notícias': 'news' };
  // Comandos começam com ponto (".play"); a barra antiga ("/play") ainda vale. Com o ponto, só vira
  // comando se a palavra for um comando (ou o começo de um): "...", ". kkk" e ".oi" vão como mensagem.
  function pareceComando(t) {
    if (t.startsWith('/') && !t.startsWith('//')) return true;
    const m = t.match(/^\.([\p{L}]+)(?:\s|$)/u);
    if (!m) return false;
    const n = m[1].toLowerCase();
    return !!APELIDOS_CMD[n] || COMANDOS.some((c) => c.nome === n) || comandosVisiveis().some((c) => c.nome.startsWith(n));
  }

  function acharPessoa(resto) {
    const txt = resto.replace(/^@/, '').trim();
    if (!txt) return { erro: 'Diga o nome da pessoa.' };
    const low = txt.toLowerCase();
    const outros = S.users.filter((u) => u.id !== S.myId);
    for (const u of [...outros].sort((a, b) => b.name.length - a.name.length)) {
      const n = u.name.toLowerCase();
      if (low === n || low.startsWith(n + ' ')) return { u, resto: txt.slice(u.name.length).trim() };
    }
    const palavra = low.split(/\s+/)[0];
    const cands = outros.filter((u) => u.name.toLowerCase().startsWith(palavra));
    if (cands.length === 1) return { u: cands[0], resto: txt.split(/\s+/).slice(1).join(' ') };
    if (cands.length > 1) return { erro: `Mais de uma pessoa começa com "${palavra}": ${cands.map((u) => u.name).join(', ')}.` };
    return { erro: `Ninguém online com o nome "${txt.split(/\s+/)[0]}".` };
  }

  const adm = (action, extra = {}) => api('admin', { action, ...extra });

  async function executarComando(texto) {
    const m = texto.match(/^[/.](\S+)\s*([\s\S]*)$/);
    const nome = (m ? m[1] : '').toLowerCase();
    const resto = m ? m[2].trim() : '';
    if (APELIDOS_CMD[nome]) return executarComando(`.${APELIDOS_CMD[nome]} ${resto}`);
    let cmd = COMANDOS.find((c) => c.nome === nome);
    if (!cmd && nome) {
      // pedaço do nome (".new"): vale o primeiro da lista que aparece na tela
      const achado = comandosVisiveis().find((c) => c.nome.startsWith(nome));
      if (achado) {
        if (achado.args && !resto && !/^\[/.test(achado.args)) {
          // o comando precisa de mais alguma coisa: completa e espera a pessoa digitar
          const input = $('#msgInput');
          input.value = `.${achado.nome} `;
          input.focus();
          renderSugestoes();
          return;
        }
        return executarComando(`.${achado.nome} ${resto}`);
      }
    }
    if (!cmd) throw new Error(`Comando desconhecido: .${nome}. Digite .ajuda para ver a lista.`);
    if (!cmd.todos && !S.isAdmin) throw new Error('Só admins podem usar esse comando. Entre no modo admin com .admin <senha>.');
    const comAlvo = (fn) => {
      const r = acharPessoa(resto);
      if (r.erro) throw new Error(r.erro);
      return fn(r.u, r.resto);
    };
    const dj = (acao, extra = {}) => {
      if (!S.sala) throw new Error('Entre numa sala de voz primeiro: o DJ toca na sala em que você está.');
      return api('bot', { acao, ...extra });
    };
    switch (nome) {
      case 'play':
        if (!resto) throw new Error('Use: .play <nome da música, link do YouTube ou do Spotify>');
        toast('Procurando…', 2500);
        {
          const r = await dj('tocar', { texto: resto });
          if (r.n > 1) toast(`${r.n} músicas na fila.`);
        }
        return;
      case 'skip': return dj('pular');
      case 'pause': return dj('pausar');
      case 'resume': return dj('continuar');
      case 'stop': return dj('parar');
      case 'shuffle': return dj('embaralhar');
      case 'remove': return dj('remover', { texto: resto });
      case 'news': toast('Buscando as notícias…', 3000); return dj('news');
      case 'queue':
        if (!djAtivo()) throw new Error('O DJ não está tocando nada na sua sala. Use .play.');
        DJ.filaAberta = true;
        desenharDJ();
        return caberNaTela();
      case 'admin':
        if (!resto) throw new Error('Use: .admin <senha>');
        {
          const r = await api('admin-login', { password: resto });
          if (r.lembrete?.token) salvar({ lembreteAdmin: r.lembrete, adminPassword: '' });
          else S.adminPassword = resto;
        }
        return;
      case 'sairadmin':
        await api('admin-logout');
        return;
      case 'ajuda':
        if (S.isAdmin) return abrirPainelAdmin('comandos');
        return toast('Para virar admin: .admin <senha>', 6000);
      case 'painel':
        return abrirPainelAdmin();
      case 'kick':
        return comAlvo(async (u, motivo) => { await adm('kick', { uid: u.id, reason: motivo }); toast(`${u.name} foi expulso.`); });
      case 'ban':
        return comAlvo(async (u, motivo) => {
          const r = await adm('ban', { uid: u.id, reason: motivo });
          toast(`${u.name} foi banido.${r.soAparelho ? ' (Só este navegador: o IP é o mesmo de outra pessoa online.)' : ''}`, 6000);
        });
      case 'unban': {
        const alvo = resto.replace(/^@/, '').toLowerCase();
        if (!alvo) throw new Error('Use: .unban <nome>');
        const { bans } = await adm('list');
        let achados = bans.filter((b) => b.name.toLowerCase() === alvo);
        if (!achados.length) achados = bans.filter((b) => b.name.toLowerCase().startsWith(alvo));
        if (!achados.length) throw new Error(`Ninguém banido com o nome "${resto}".`);
        for (const b of achados) await adm('unban', { id: b.id });
        return toast(`Banimento removido: ${achados.map((b) => b.name).join(', ')}.`);
      }
      case 'mute':
        return comAlvo(async (u, r) => {
          const min = parseInt(r, 10);
          await adm('mute', { uid: u.id, minutes: min > 0 ? min : 0 });
          toast(`${u.name} foi silenciado ${min > 0 ? `por ${min} min` : 'até você tirar'}.`);
        });
      case 'unmute':
        return comAlvo(async (u) => { await adm('unmute', { uid: u.id }); toast(`${u.name} pode falar de novo.`); });
      case 'parar':
        return comAlvo(async (u) => {
          if (!u.live) throw new Error(`${u.name} não está transmitindo.`);
          await adm('stop-stream', { uid: u.id });
          toast(`Transmissão de ${u.name} encerrada.`);
        });
      case 'tirar':
        return comAlvo(async (u) => {
          if (!u.sala) throw new Error(`${u.name} não está em nenhuma sala.`);
          await adm('remove-sala', { uid: u.id });
          toast(`${u.name} saiu da sala.`);
        });
      case 'daradmin':
      case 'tiraradmin':
        return comAlvo(async (u) => {
          if (nome === 'daradmin' && u.admin) throw new Error(`${u.name} já é admin.`);
          if (nome === 'tiraradmin' && !u.admin) throw new Error(`${u.name} não é admin.`);
          await adm('toggle-admin', { uid: u.id });
          toast(nome === 'daradmin' ? `${u.name} agora é admin.` : `${u.name} não é mais admin.`);
        });
      case 'limpar':
        return abrirModal({
          titulo: 'Limpar canal',
          ok: 'Apagar tudo',
          perigo: true,
          corpo: `<p>Apagar <b>todas</b> as mensagens de <b>${esc(nomeCanal(S.view))}</b>? Não dá para desfazer.</p>`,
          aoConfirmar: () => adm('clear', { channel: S.view }),
        });
      case 'aviso':
        if (!resto) throw new Error('Use: .aviso <texto>');
        return adm('announce', { text: resto });
      case 'nome':
        if (!resto) throw new Error('Use: .nome <nome do servidor>');
        await adm('settings', { serverName: resto });
        return toast('Nome do servidor alterado.');
      case 'senha':
        if (!resto) throw new Error('Use: .senha <nova senha>  (ou .semsenha para tirar a senha)');
        await adm('settings', { senha: resto });
        return toast('Senha de entrada trocada. Quem já está aqui continua conectado.', 5000);
      case 'semsenha':
        await adm('settings', { senha: '' });
        return toast('Agora qualquer pessoa com o link consegue entrar.', 5000);
      case 'trancar':
      case 'destrancar':
        await adm('settings', { locked: nome === 'trancar' });
        return toast(nome === 'trancar' ? 'Servidor trancado: ninguém novo entra.' : 'Servidor destrancado.');
    }
  }

  // Sugestões ao digitar "/"
  function renderSugestoes() {
    const box = $('#cmdSuggest');
    const v = $('#msgInput').value;
    let itens = [];
    let m;
    if ((m = v.match(/^(?:\/|\.(?=\p{L}|$))(\S*)$/u))) {
      itens = comandosVisiveis().filter((c) => c.nome.startsWith(m[1].toLowerCase()));
    } else if ((m = v.match(/^[/.](\S+)\s/))) {
      const c = comandosVisiveis().find((x) => x.nome === m[1].toLowerCase());
      if (c && c.args) itens = [c];
    }
    S.sugestaoMencao = null;
    if (!itens.length) {
      // "@" antes do cursor: lista de nomes para mencionar
      const q = consultaDeMencao();
      const nomes = q ? itensDeMencao(q.q) : [];
      if (nomes.length) {
        S.sugestaoMencao = { ...q, itens: nomes, sel: 0 };
        return desenharMencoes();
      }
      box.hidden = true;
      return;
    }
    box.innerHTML = `<div class="cs-title">Comandos</div>` + itens.map((c, i) =>
      `<div class="cs-item${i === 0 ? ' sel' : ''}" data-cmd="${c.nome}"><b>.${c.nome}</b><span class="args">${esc(c.args)}</span><span class="desc">${esc(c.desc)}</span></div>`).join('');
    box.hidden = false;
  }
  // ----- Menções: a lista de nomes ao digitar "@" -----
  function consultaDeMencao() {
    const input = $('#msgInput');
    const ate = input.selectionStart ?? input.value.length;
    const m = input.value.slice(0, ate).match(/(^|[^\p{L}\p{N}_])@([^@\n]{0,32})$/u);
    return m ? { q: m[2], ini: ate - m[2].length - 1, fim: ate } : null;
  }
  function itensDeMencao(q) {
    const nq = tiraAcento(q);
    const online = new Set(S.users.map((u) => u.pid).filter(Boolean));
    const lista = Object.entries(S.perfis || {})
      .filter(([id, p]) => id !== S.myPid && (tiraAcento(p.nome).startsWith(nq) || tiraAcento(p.nome).split(' ').some((w) => w.startsWith(nq))))
      .sort((a, b) => (online.has(b[0]) - online.has(a[0])) || a[1].nome.localeCompare(b[1].nome, 'pt-BR'))
      .slice(0, 7)
      .map(([id, p]) => ({ id, nome: p.nome, cor: p.cor, online: online.has(id) }));
    if (['everyone', 'todos'].some((x) => x.startsWith(nq))) lista.push({ id: 'everyone', nome: 'everyone' });
    return lista;
  }
  function desenharMencoes() {
    const sm = S.sugestaoMencao;
    const box = $('#cmdSuggest');
    box.innerHTML = '<div class="cs-title">Mencionar</div>' + sm.itens.map((x, i) => (x.id === 'everyone'
      ? `<div class="cs-item cs-mencao${i === sm.sel ? ' sel' : ''}" data-mencao="${i}"><span class="cs-todos">@</span><b>@everyone</b><span class="desc">avisa todo mundo</span></div>`
      : `<div class="cs-item cs-mencao${i === sm.sel ? ' sel' : ''}" data-mencao="${i}">${avatar({ name: x.nome, color: x.cor }, 'mini')}<b>${esc(x.nome)}</b><span class="desc">${x.online ? 'online' : ''}</span></div>`)).join('');
    box.hidden = false;
  }
  function inserirMencao(i) {
    const sm = S.sugestaoMencao;
    const x = sm?.itens[i];
    if (!x) return;
    const input = $('#msgInput');
    const v = input.value;
    const texto = `@${x.nome} `;
    input.value = v.slice(0, sm.ini) + texto + v.slice(sm.fim);
    const cursor = sm.ini + texto.length;
    input.focus();
    input.setSelectionRange(cursor, cursor);
    S.sugestaoMencao = null;
    $('#cmdSuggest').hidden = true;
    autoAltura();
  }

  $('#cmdSuggest').addEventListener('mousedown', (e) => {
    const mc = e.target.closest('[data-mencao]');
    if (mc) { e.preventDefault(); return inserirMencao(Number(mc.dataset.mencao)); }
    const it = e.target.closest('[data-cmd]');
    if (!it) return;
    e.preventDefault();
    const input = $('#msgInput');
    input.value = `.${it.dataset.cmd} `;
    input.focus();
    renderSugestoes();
  });

  // ================= Painel de admin =================
  const P = { aberto: false, aba: 'pessoas', dados: null, foco: null, form: null, timer: null, conexoes: null, filtroCon: '', conversas: null, dmAberta: null, eventos: null };

  function abrirPainelAdmin(aba = 'pessoas', foco = null) {
    if (!S.isAdmin) return;
    P.aberto = true;
    P.aba = aba;
    P.foco = foco;
    P.form = null;
    $('#adminPanel').hidden = false;
    renderPainel();
    carregarPainel();
  }
  function fecharPainelAdmin() {
    P.aberto = false;
    $('#adminPanel').hidden = true;
  }
  async function carregarPainel() {
    try {
      const [dados, conexoes] = await Promise.all([adm('list'), P.aba === 'conexoes' ? adm('conexoes') : null]);
      P.dados = dados;
      if (conexoes) P.conexoes = conexoes;
      renderPainel();
    } catch (e) {
      toast(e.message);
    }
  }
  function atualizarPainel() {
    if (!P.aberto) return;
    clearTimeout(P.timer);
    P.timer = setTimeout(carregarPainel, 250);
  }

  function renderPainel() {
    if (!P.aberto) return;
    const d = P.dados;
    const abas = [
      ['pessoas', 'Pessoas', d ? d.users.length + (d.pedidos?.length ? ` · ${d.pedidos.length} esperando` : '') : ''],
      ['nomes', 'Nomes', ''],
      ['conexoes', 'Conexões', ''],
      ['conversas', 'Conversas', ''],
      ['eventos', 'Eventos', ''],
      ['problemas', 'Problemas', d?.problemasNovos ? d.problemasNovos : ''],
      ['banidos', 'Banidos', d ? d.bans.length : ''],
      ['servidor', 'Servidor', ''],
      ['datas', 'Datas', ''],
      ['comandos', 'Comandos', ''],
    ];
    let corpo = '<div class="ap-empty">Carregando…</div>';
    if (d) corpo = { pessoas: abaPessoas, nomes: abaNomes, conexoes: abaConexoes, conversas: abaConversas, eventos: abaEventos, problemas: abaProblemas, banidos: abaBanidos, servidor: abaServidor, datas: abaDatas, comandos: abaComandos }[P.aba](d);
    // preserva o que estava sendo digitado
    const digitando = {};
    $('#adminPanel').querySelectorAll('input[id], select[id]').forEach((el) => { digitando[el.id] = el.value; });
    const foco = document.activeElement?.id;
    const cursor = foco && typeof document.activeElement.selectionStart === 'number'
      ? [document.activeElement.selectionStart, document.activeElement.selectionEnd] : null;
    $('#adminPanel').innerHTML = `<div class="admin-card" role="dialog" aria-label="Painel de admin">
      <header class="admin-head"><div class="admin-title">${icon('shield')} Painel de admin</div>
        <button class="icon-btn" data-act="fechar" title="Fechar (Esc)">${icon('close')}</button></header>
      <nav class="admin-tabs">${abas.map(([id, nome, n]) => `<button data-tab="${id}" class="${P.aba === id ? 'on' : ''}">${nome}${n !== '' ? `<span class="count">${n}</span>` : ''}</button>`).join('')}</nav>
      <div class="admin-body">${corpo}</div></div>`;
    for (const [id, v] of Object.entries(digitando)) {
      const el = document.getElementById(id);
      if (el && el.dataset.keep !== undefined) el.value = v;
    }
    if (foco && document.getElementById(foco)) {
      const el = document.getElementById(foco);
      el.focus();
      if (cursor) try { el.setSelectionRange(cursor[0], cursor[1]); } catch { /* campo sem cursor */ }
    }
    if (P.foco) {
      const el = $(`#adminPanel .ap-user[data-uid="${CSS.escape(P.foco)}"]`);
      if (el) el.scrollIntoView({ block: 'nearest' });
    }
  }

  // Nomes registrados: cada pessoa entra sempre com o mesmo nome (o aparelho guarda uma chave)
  function abaNomes() {
    const r = P.perfis;
    if (!r) {
      if (!P.carregandoPerfis) {
        P.carregandoPerfis = true;
        adm('perfis').then((x) => { P.perfis = x; }).catch((e) => toast(e.message)).finally(() => { P.carregandoPerfis = false; renderPainel(); });
      }
      return '<div class="ap-empty">Carregando…</div>';
    }
    const linhas = r.perfis.map((p) => {
      let form = '';
      if (P.form?.pid === p.id && P.form.tipo === 'renomear') {
        form = `<div class="ap-form"><input id="apNomePerfil" data-keep maxlength="32" value="${esc(p.nome)}" placeholder="Novo nome">
          <button class="btn sm primary" data-act="perfil-renomear">Salvar</button><button class="btn sm ghost" data-act="cancelar">Cancelar</button></div>`;
      } else if (P.form?.pid === p.id && P.form.tipo === 'codigo') {
        form = `<div class="ap-form"><span>Código de acesso para <b>${esc(p.nome)}</b>: <b class="pf-codigo-txt">${esc(P.form.codigo)}</b> (vale até ${hhmm(new Date(P.form.ate))}). Na tela de entrada, a pessoa clica em "Já tenho um nome".</span>
          <button class="btn sm ghost" data-act="cancelar">Fechar</button></div>`;
      }
      return `<div class="ap-user" data-pid="${esc(p.id)}">
        <div class="ap-u-main">${avatar({ name: p.nome, color: p.cor })}<div><div class="ap-name"><span style="color:${esc(p.cor)}">${esc(p.nome)}</span>${p.online ? '<span class="ap-tag verde">online</span>' : ''}${p.id === S.myPid ? '<span class="muted small">(você)</span>' : ''}</div>
          <div class="muted small">desde ${esc(quandoCurto(p.criado))} · visto ${esc(quandoCurto(p.visto || p.criado))} · ${p.aparelhos ? `${p.aparelhos} ${p.aparelhos > 1 ? 'aparelhos' : 'aparelho'}` : 'nenhum aparelho (só entra com código)'}</div></div></div>
        <div class="ap-actions">
          <button class="btn sm" data-act="form-perfil" data-form="renomear">Renomear</button>
          <button class="btn sm" data-act="perfil-codigo">Código de acesso</button>
          <button class="btn sm${p.semBot ? ' warn' : ''}" data-act="perfil-bot" title="${p.semBot ? 'Esta pessoa não pode usar os comandos do DJ. Clique para liberar.' : 'Esta pessoa pode usar os comandos do DJ. Clique para bloquear.'}">${icon('musica')} DJ: ${p.semBot ? 'bloqueado' : 'liberado'}</button>
          ${p.aparelhos ? '<button class="btn sm warn" data-act="perfil-esquecer">Esquecer aparelhos</button>' : ''}
        </div>${form}</div>`;
    }).join('');
    return `<p class="ap-hint">Cada pessoa entra sempre com o mesmo nome: o aparelho dela fica ligado ao nome. Quem trocar de aparelho ou limpar o navegador entra de novo com um <b>código de acesso</b> (ela mesma gera num aparelho que ainda entra, ou você gera aqui). Renomear muda o nome em todas as mensagens antigas também.</p>
      ${linhas || '<div class="ap-empty">Ninguém entrou ainda.</div>'}`;
  }

  function pedidosHtml(d) {
    const ps = d.pedidos || [];
    if (!ps.length) return d.settings?.aprovarNovos ? '<p class="ap-hint">Nenhum nome novo esperando aprovação.</p>' : '';
    return `<div class="ap-section ap-pedidos"><h4>Nomes novos esperando aprovação <span class="ap-tag gold">${ps.length}</span></h4>
      ${ps.map((p) => `<div class="ap-pedido"><div><b style="color:${esc(p.cor)}">${esc(p.nome)}</b> <span class="muted small">pediu ${esc(quandoCurto(p.criado))}${p.aparelho ? ` · ${esc(p.aparelho)}` : ''}</span>
        ${p.parecidos.length ? `<div class="ap-alerta">⚠️ ${p.parecidos.some((x) => x.mesmoAparelho) ? 'Do mesmo aparelho' : 'Da mesma internet'} que: ${p.parecidos.map((x) => esc(x.nome)).join(', ')}. Pode ser a mesma pessoa (ou alguém da mesma casa).</div>` : '<div class="muted small">Nenhum outro nome entrou desta internet ou aparelho.</div>'}</div>
        <div class="ap-actions"><button class="btn sm primary" data-act="pedido-aprovar" data-id="${esc(p.id)}">Aprovar</button><button class="btn sm danger" data-act="pedido-recusar" data-id="${esc(p.id)}">Recusar</button></div></div>`).join('')}</div>`;
  }
  function abaPessoas(d) {
    const us = [...d.users].sort((a, b) => (a.id === S.myId ? -1 : b.id === S.myId ? 1 : a.name.localeCompare(b.name, 'pt-BR')));
    return pedidosHtml(d) + `<p class="ap-hint">Dica: clique (ou clique com o botão direito) em alguém na lista de membros, online ou offline, para moderar direto de lá. No chat, digite <b>.</b> para ver os comandos rápidos.</p>` + us.map((u) => {
      const eu = u.id === S.myId;
      const tags = [
        u.admin && '<span class="ap-tag gold">admin</span>',
        u.live && '<span class="live-badge">ao vivo</span>',
        u.muted && `<span class="ap-tag orange">silenciado${u.muted - Date.now() < 300 * 864e5 ? ` até ${hhmm(new Date(u.muted))}` : ''}</span>`,
      ].filter(Boolean).join('');
      const onde = u.sala ? `Em ${esc(nomeSala(u.sala))}` : 'Online';
      let acoes = '';
      if (!eu) {
        acoes = `<div class="ap-actions">
          ${u.muted ? `<button class="btn sm" data-act="unmute">Tirar silêncio</button>` : `<button class="btn sm" data-act="form" data-form="mute">Silenciar</button>`}
          ${u.live ? `<button class="btn sm" data-act="stop-stream">Parar transmissão</button>` : ''}
          ${u.sala ? `<button class="btn sm" data-act="remove-sala">Tirar da sala</button>` : ''}
          <button class="btn sm" data-act="form" data-form="rename">Renomear</button>
          <button class="btn sm" data-act="toggle-admin">${u.admin ? 'Tirar admin' : 'Dar admin'}</button>
          <button class="btn sm warn" data-act="form" data-form="kick">Expulsar</button>
          <button class="btn sm danger" data-act="form" data-form="ban">Banir</button>
        </div>`;
      }
      let form = '';
      if (P.form && P.form.uid === u.id) {
        if (P.form.tipo === 'mute') {
          form = `<div class="ap-form"><span>Silenciar ${esc(u.name)} no chat e na voz (ainda pode assistir e transmitir):</span>
            <select id="apMuteMin"><option value="5">5 minutos</option><option value="15">15 minutos</option><option value="60" selected>1 hora</option><option value="1440">1 dia</option><option value="0">Até eu tirar</option></select>
            <button class="btn sm primary" data-act="mute">Silenciar</button><button class="btn sm ghost" data-act="cancelar">Cancelar</button></div>`;
        } else if (P.form.tipo === 'rename') {
          form = `<div class="ap-form"><input id="apRename" data-keep maxlength="32" value="${esc(u.name)}" placeholder="Novo apelido">
            <button class="btn sm primary" data-act="rename-user">Salvar</button><button class="btn sm ghost" data-act="cancelar">Cancelar</button></div>`;
        } else if (P.form.tipo === 'kick') {
          form = `<div class="ap-form"><span>Expulsar ${esc(u.name)}? A pessoa sai na hora, mas pode entrar de novo.</span>
            <input id="apMotivo" data-keep maxlength="200" placeholder="Motivo (opcional)">
            <button class="btn sm warn" data-act="kick">Expulsar</button><button class="btn sm ghost" data-act="cancelar">Cancelar</button></div>`;
        } else if (P.form.tipo === 'ban') {
          form = `<div class="ap-form"><span>Banir ${esc(u.name)}? Bloqueia o IP e este navegador até você desbanir.</span>
            <input id="apMotivo" data-keep maxlength="200" placeholder="Motivo (opcional)">
            <button class="btn sm danger" data-act="ban">Banir</button><button class="btn sm ghost" data-act="cancelar">Cancelar</button></div>`;
        }
      }
      return `<div class="ap-user${P.foco === u.id ? ' foco' : ''}" data-uid="${esc(u.id)}">
        <div class="ap-u-main">${avatar(u)}<div><div class="ap-name"><span style="color:${esc(u.color)}">${esc(u.name)}</span>${eu ? '<span class="muted small">(você)</span>' : ''}${tags}</div>
        <div class="small muted">${onde} · IP ${esc(u.ip || '?')}</div></div></div>${acoes}${form}</div>`;
    }).join('');
  }

  function abaBanidos(d) {
    if (!d.bans.length) return '<div class="ap-empty">Ninguém banido. 🎉</div>';
    return `<p class="ap-hint">O banimento bloqueia o IP e o navegador da pessoa. Quem troca de rede (4G, VPN) e limpa o navegador consegue voltar: nesse caso, troque a senha de entrada.</p>` +
      [...d.bans].reverse().map((b) => `<div class="ap-user" data-ban="${esc(b.id)}"><div class="ap-u-main"><div>
        <div class="ap-name">${esc(b.name)}</div>
        <div class="small muted">Banido por ${esc(b.by || '?')} em ${esc(new Date(b.ts).toLocaleString('pt-BR'))} · ${b.ip ? `IP ${esc(b.ip)}` : 'só o navegador'}${b.reason ? ` · Motivo: ${esc(b.reason)}` : ''}</div>
        </div></div><div class="ap-actions"><button class="btn sm" data-act="unban">Desbanir</button></div></div>`).join('');
  }

  // ----- Datas comemorativas: um clique muda o visual de todo mundo -----
  // A pasta do Ano Novo Chinês: os 12 animais, com os anos de cada um e qual é o ano chinês de agora
  function pastaChinesa(atual, cartao) {
    const hoje = new Date();
    const anoChines = (() => { // o ano chinês só começa no Ano Novo Chinês (janeiro ou fevereiro)
      const a = hoje.getFullYear();
      const ini = ANO_NOVO_CHINES[a] ? new Date(`${a}-${ANO_NOVO_CHINES[a]}T00:00:00`) : new Date(a, 1, 5);
      return hoje < ini ? a - 1 : a;
    })();
    const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
    const comeco = (ano) => { const d = ANO_NOVO_CHINES[ano]; return d ? `${+d.slice(3)}/${MESES[+d.slice(0, 2) - 1]}/${ano}` : String(ano); };
    const [aAtual, nomeAtual] = animalDoAno(anoChines);
    const [aProx, nomeProx] = animalDoAno(anoChines + 1);
    // em ordem de calendário: o ano de agora primeiro, depois os próximos 11
    const cards = Array.from({ length: 12 }, (_, i) => {
      const ano = anoChines + i;
      const [a, nome] = animalDoAno(ano);
      return cartao(`cn-${a}`, nome, `${i ? `começa ${comeco(ano)}` : `agora (${ano})`} · volta em ${ano + 12}`, figura(`cn-${a}`, ' loading="lazy"'));
    }).join('');
    const aberta = String(atual).startsWith('cn-');
    return `<details class="festa-pasta"${aberta ? ' open' : ''}><summary>🏮 <b>Ano Novo Chinês</b> <span class="muted small">12 temas, um por animal. Agora é o ano ${doDa(aAtual)} ${esc(nomeAtual)}; o ${doDa(aProx)} ${esc(nomeProx)} começa em ${esc(comeco(anoChines + 1))}.</span></summary>
      <div class="festas">${cards}</div>
      <p class="muted small">Todos com o mesmo visual de festa chinesa (vermelho e dourado, lanternas, nuvens, moedas e flores de ameixeira caindo); o que muda é o animal do medalhão e a saudação. O ano chinês começa entre o fim de janeiro e meados de fevereiro.</p></details>`;
  }
  function abaDatas(d) {
    const atual = d.settings.festa || '';
    const previa = (festa) => {
      const g = TEMA ? TEMA.gerar({ modo: 'claro' }, festa || null) : null;
      const v = g?.vars || {};
      return `style="--fc-1:${esc(v['--ceu-alto'] || '#eaf6ff')};--fc-2:${esc(v['--ceu'] || '#bfe3fb')};--fc-onda:${esc(v['--onda-forte'] || '#46b62b')};--fc-p:${esc(v['--p2'] || '#1d93df')}"`;
    };
    const cartao = (id, nome, quando, desenho) => `<button type="button" class="festa-card${atual === id ? ' on' : ''}" data-act="festa" data-festa="${esc(id)}" aria-pressed="${atual === id}">
        <span class="fc-ceu" ${previa(id)}><span class="fc-desenho">${desenho}</span></span>
        <b>${esc(nome)}</b><small>${esc(quando)}</small>${atual === id ? '<span class="ap-tag gold">ligado</span>' : ''}</button>`;
    return `<div class="ap-section"><h4>Datas comemorativas</h4>
        <p>Um clique muda o visual de todo mundo, na hora: o fundo e as cores do site, figuras e enfeites nos cantos, um enfeite na estrela do logo, uma saudação embaixo dele e uma animação leve por cima da tela. Fica ligado até você trocar ou voltar ao normal.</p>
        <div class="festas">
          ${cartao('', 'Normal', 'sem data comemorativa', '<svg viewBox="-10 -10 20 20"><path d="M0-9 2.6-3 9-2.6 4.1 1.7 5.6 8 0 4.6-5.6 8-4.1 1.7-9-2.6-2.6-3Z" fill="#ffd23f" stroke="#e0a400" stroke-width="1"/></svg>')}
          ${Object.entries(FESTA.info).filter(([, f]) => !f.grupo).map(([id, f]) => cartao(id, f.nome, f.quando, figura(FIGURA_DO_CARTAO[id]))).join('')}
        </div>
        ${pastaChinesa(atual, cartao)}
        <p class="muted small">Cada data tem o fundo dela: Halloween, Natal e Ano Novo escuros; Páscoa, Dia dos Namorados e Carnaval claros. A animação passa por uns 40 segundos quando a pessoa abre o site (ou volta depois de um tempo fora) e some devagar, para não pesar no computador; no modo leve ela não aparece. Quem não quiser o visual da data pode desligar só para si em Configurações → Aparência.</p></div>`;
  }
  function abaServidor(d) {
    const st = d.settings;
    const canais = S.channels.map((c) => `<option value="${esc(c.id)}"${c.id === S.view ? ' selected' : ''}>${esc(nomeCanal(c.id))}</option>`).join('');
    return `${secaoTrafego(d.trafego)}${secaoEspaco(d.espaco)}${secaoVoz(d.voz)}
      <div class="ap-section"><h4>Nome do servidor</h4>
        <div class="ap-row"><input id="apNome" data-keep maxlength="40" value="${esc(st.serverName)}"><button class="btn sm primary" data-act="salvar-nome">Salvar</button></div></div>
      <div class="ap-section"><h4>Senha de entrada ${st.needsPassword ? '<span class="ap-tag gold">ativa</span>' : '<span class="ap-tag">sem senha</span>'}</h4>
        <p>${st.needsPassword ? 'Quem tiver o link precisa da senha para entrar.' : 'Qualquer pessoa com o link consegue entrar.'} Trocar a senha não derruba quem já está conectado.</p>
        <div class="ap-row"><input id="apSenha" data-keep maxlength="100" placeholder="Nova senha" autocomplete="off"><button class="btn sm primary" data-act="salvar-senha">Salvar senha</button>
        ${st.needsPassword ? '<button class="btn sm" data-act="tirar-senha">Tirar senha</button>' : ''}</div></div>
      <div class="ap-section"><h4>Nomes novos ${st.aprovarNovos ? '<span class="ap-tag gold">precisam de aprovação</span>' : '<span class="ap-tag">entram direto</span>'}</h4>
        <p>${st.aprovarNovos ? 'Quem escolhe um nome novo espera um admin aprovar (aba Pessoas). Quem já tem nome, quem entra com código de acesso e admins entram direto. Evita contas reservas.' : 'Qualquer pessoa com o link (e a senha, se tiver) cria um nome novo na hora.'}</p>
        <button class="btn sm ${st.aprovarNovos ? '' : 'primary'}" data-act="${st.aprovarNovos ? 'novos-direto' : 'novos-aprovar'}">${st.aprovarNovos ? 'Deixar entrar direto' : 'Exigir aprovação'}</button></div>
      <div class="ap-section"><h4>Entrada ${st.locked ? '<span class="ap-tag gold">trancada</span>' : '<span class="ap-tag">aberta</span>'}</h4>
        <p>Com a entrada trancada, ninguém novo consegue entrar (só admins). Quem já está continua.</p>
        <button class="btn sm ${st.locked ? 'primary' : 'warn'}" data-act="${st.locked ? 'destrancar' : 'trancar'}">${st.locked ? 'Destrancar' : 'Trancar entrada'}</button></div>
      <div class="ap-section"><h4>${icon('megaphone')} Aviso para todo mundo</h4>
        <p>Aparece numa faixa no topo da tela de quem está online.</p>
        <div class="ap-row"><input id="apAviso" data-keep maxlength="500" placeholder="Ex.: o filme começa às 21h!"><button class="btn sm primary" data-act="aviso">Enviar aviso</button></div></div>
      <div class="ap-section"><h4>Limpar mensagens</h4>
        <p>Apaga todas as mensagens do canal escolhido, para todo mundo.</p>
        <div class="ap-row"><select id="apCanal" data-keep>${canais}</select><button class="btn sm danger" data-act="limpar">Limpar canal</button></div></div>
      <div class="ap-section"><h4>Senha de admin</h4>
        ${st.adminFromEnv
          ? '<p>Ela está definida na variável <b>ADMIN_SENHA</b> da hospedagem. Para trocar, mude lá e reinicie o serviço.</p>'
          : `<p>Mínimo de 6 caracteres. Você vai precisar dela para entrar como admin de novo.</p>
        <div class="ap-row"><input id="apAdminSenha" data-keep type="password" maxlength="100" placeholder="Nova senha de admin" autocomplete="new-password"><button class="btn sm primary" data-act="admin-senha">Trocar</button></div>`}</div>
      ${secaoTurn(st.turn)}
      ${secaoSfu(st.sfu)}
      <div class="ap-section"><h4>Backup</h4>
        <p>Baixa um arquivo com canais, perfis, configurações, todas as mensagens e os sons de entrada. Guarde só com você: ele tem os resumos das senhas.</p>
        <div class="ap-row"><button class="btn sm primary" data-act="backup-baixar">Baixar backup</button>
          <button class="btn sm danger" data-act="backup-restaurar">Restaurar um backup…</button></div></div>
      <div class="ap-section"><h4>Servidor ligado</h4>
        <p>Ligado desde <b>${esc(new Date(st.ligadoDesde || Date.now()).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }))}</b>.
        ${st.acordado === 'ligado' ? 'Ele se visita a cada 10 minutos para o Render não colocar para dormir.' : st.acordado === 'desligado' ? 'Manter acordado está desligado (variável MANTER_ACORDADO=0 no Render): ele dorme depois de 15 minutos sem ninguém.' : 'Fora do Render: não precisa se manter acordado.'}</p></div>
      <div class="ap-section"><h4>Onde ficam os dados</h4>
        <p>${st.storage === 'upstash' ? 'No Upstash (banco na nuvem): canais, mensagens, banimentos e configurações sobrevivem a reinícios.' : 'No arquivo <b>data.json</b>, na pasta do servidor. Numa hospedagem grátis, esse arquivo some quando o serviço reinicia: configure o Upstash (veja o LEIA-ME).'}</p></div>
      ${secaoAparelhos(d)}
      <div class="ap-section"><h4>Modo admin</h4>
        <p>Sair do modo admin neste aparelho (ele também deixa de ser lembrado). Para voltar, use a senha de admin.</p>
        <button class="btn sm" data-act="sairadmin">Sair do modo admin</button></div>`;
  }

  // ----- backup: baixar e restaurar -----
  function baixarBackup(obj, prefixo = 'caras-e-telas-backup') {
    const d = new Date();
    const p2 = (x) => String(x).padStart(2, '0');
    const nome = `${prefixo}-${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}.json`;
    const url = URL.createObjectURL(new Blob([JSON.stringify(obj)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60e3);
  }
  function escolherBackup() {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = '.json,application/json';
    inp.onchange = async () => {
      const f = inp.files?.[0];
      if (!f) return;
      if (f.size > 60 * 1024 * 1024) return toast('O arquivo passa de 60 MB.');
      let texto, b;
      try { texto = await f.text(); b = JSON.parse(texto); } catch { return toast('Esse arquivo não é um backup (não consegui ler).'); }
      if (b?.formato !== 'caras-e-telas-backup' || !b.dados || !b.mensagens) return toast('Esse arquivo não é um backup do Caras E Telas.');
      const n = Object.values(b.mensagens).reduce((t, l) => t + (Array.isArray(l) ? l.filter((m) => m && m.id && !m.apagada).length : 0), 0);
      const quando = b.criado ? new Date(b.criado).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : 'data desconhecida';
      abrirModal({
        titulo: 'Restaurar backup', ok: 'Restaurar', perigo: true,
        corpo: `<p>Backup de <b>${esc(quando)}</b>: ${(b.dados.channels || []).length} canais, ${Object.keys(b.dados.perfis || {}).length} perfis e ${n} mensagens.</p>
          <p>Tudo o que está no servidor agora (mensagens, perfis, canais, configurações) é trocado pelo que está no arquivo, e todo mundo recarrega a página.</p>
          <p>Antes, uma cópia do que está agora é baixada no seu computador, para dar para voltar atrás.</p>`,
        aoConfirmar: async () => {
          baixarBackup(await adm('backup'), 'caras-e-telas-antes-de-restaurar');
          const r = await fetch('/api/backup-restaurar', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Token': S.token }, body: texto });
          const j = await r.json().catch(() => ({}));
          if (!r.ok) throw new Error(j.error || `Não deu certo (erro ${r.status}).`);
          toast(`Backup restaurado: ${j.mensagens} mensagens. Recarregando…`, 8000);
        },
      });
    };
    inp.click();
  }

  // Registro de conexões: quem entrou, de qual IP e aparelho, e as tentativas recusadas
  // Repetidor (SFU da Cloudflare): aparece só com as variáveis no Render
  function secaoSfu(x) {
    if (!x) return '';
    const gb = (v) => (v < 10 ? v.toFixed(2) : Math.round(v)).toString().replace('.', ',');
    const pct = Math.min(100, (x.totalGB / x.limiteGB) * 100);
    return `<div class="ap-section"><h4>Repetidor da transmissão</h4>
      <p>${x.ligado ? `<b>Ligado.</b> Quem transmite para 2 ou mais pessoas manda o vídeo uma vez só, e a Cloudflare repassa.${x.transmitindo ? ` Agora: ${plural(x.transmitindo, 'transmissão', 'transmissões')}.` : ''}` : `<b>Parado:</b> ${esc(x.motivo)}.`}</p>
      <div class="trafego-barra${pct >= 90 ? ' perigo' : pct >= 70 ? ' alerta' : ''}"><div style="width:${pct}%"></div></div>
      <p class="muted small">Últimos 31 dias: repetidor ${gb(x.usadoGB)} GB; com o TURN, ${gb(x.totalGB)} GB de ${x.limiteGB} GB (a trava vale para os dois somados; o grátis da Cloudflare é 1.000 GB por mês).${x.conferido ? ` Conferido ${esc(quandoCurto(x.conferido))}.` : ''}</p>
      <div class="ap-row">${x.ligadoPeloAdmin
        ? '<button class="btn sm danger" data-act="sfu-desligar">Desligar o repetidor</button>'
        : '<button class="btn sm primary" data-act="sfu-ligar">Ligar o repetidor</button>'}</div></div>`;
  }

  function secaoTurn(t) {
    const cf = t?.cloudflare;
    let corpo;
    if (!cf) {
      corpo = t?.proprio ? '<p>Usando o servidor da variável TURN_URL.</p>'
        : '<p>Desligado. Quem estiver em rede que bloqueia a conexão direta (alguns 4G/5G) pode não conseguir ver as telas. Veja "Alguém não consegue ver a tela?" no LEIA-ME.</p>';
    } else {
      const pct = Math.min(100, (cf.usadoGB / cf.limiteGB) * 100);
      const gb = (x) => (x < 10 ? x.toFixed(2) : Math.round(x)).toString().replace('.', ',');
      corpo = `<p>${cf.ligado ? '<b>Ligado.</b> Quem está em rede que bloqueia a conexão direta consegue ver as telas.' : `<b>Parado:</b> ${esc(cf.motivo)}.`}</p>
        <div class="trafego-barra${pct >= 90 ? ' perigo' : pct >= 70 ? ' alerta' : ''}"><div style="width:${pct}%"></div></div>
        <p class="muted small">Últimos 31 dias: ${gb(cf.usadoGB)} GB de ${cf.limiteGB} GB (a trava; o grátis da Cloudflare é 1.000 GB por mês).${cf.conferido ? ` Conferido ${esc(quandoCurto(cf.conferido))}.` : ''}</p>
        ${cf.porPessoa.length ? `<p class="muted small">Quem mais usou: ${cf.porPessoa.map((x) => `${esc(x.nome)} (${gb(x.gb)} GB)`).join(', ')}.</p>` : ''}
        <div class="ap-row">${cf.desligadoPeloAdmin
          ? '<button class="btn sm primary" data-act="turn-ligar">Ligar o TURN</button>'
          : '<button class="btn sm danger" data-act="turn-desligar">Desligar o TURN agora</button>'}</div>`;
    }
    return `<div class="ap-section"><h4>Servidor TURN</h4>${corpo}</div>`;
  }
  function quandoCurto(t) {
    const d = new Date(t);
    const hoje = new Date();
    const ontem = new Date(Date.now() - 864e5);
    const dia = d.toDateString() === hoje.toDateString() ? 'hoje'
      : d.toDateString() === ontem.toDateString() ? 'ontem'
        : `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
    return `${dia} ${hhmm(d)}`;
  }
  function duracao(ms) {
    const min = Math.round(ms / 60e3);
    if (min < 1) return 'menos de 1 min';
    if (min < 60) return `${min} min`;
    const h = Math.floor(min / 60);
    if (h < 48) return `${h} h${min % 60 ? ` ${String(min % 60).padStart(2, '0')}` : ''}`;
    return `${Math.round(h / 24)} dias`;
  }
  async function carregarConversas() {
    try { P.conversas = (await adm('dms-listar')).conversas; renderPainel(); } catch (e) { toast(e.message); }
  }
  function abaConversas() {
    const c = P.dmAberta;
    if (c) {
      const linhas = c.mensagens.map((m) => {
        const a = autorDe(m);
        const quando = new Date(m.ts).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
        return `<div class="adm-dm-msg"><div><span class="adm-dm-quem" style="color:${esc(a.color)}">${esc(a.name)}</span>
          <span class="muted small">${esc(quando)}${m.editada ? ' · editada' : ''}</span></div>
          <div class="adm-dm-txt">${esc(textoComNomes(m.text || '')) || '<i class="muted">(sem texto)</i>'}</div></div>`;
      }).join('');
      return `<div class="ap-section adm-dm">
        <div class="adm-dm-top"><button class="btn sm ghost" data-act="dm-voltar">Voltar</button>
          <b>${esc(c.nomeA || '?')} e ${esc(c.nomeB || '?')}</b>
          <button class="btn sm" data-act="dm-atualizar">Atualizar</button></div>
        ${c.mais ? '<button class="btn sm ghost ap-mais" data-act="dm-mais">Mensagens anteriores</button>' : ''}
        <div class="adm-dm-lista">${linhas || '<p class="muted">Sem mensagens.</p>'}</div></div>`;
    }
    if (!P.conversas) return '<div class="ap-empty">Carregando…</div>';
    if (!P.conversas.length) return '<div class="ap-empty">Nenhuma conversa ainda.</div>';
    return P.conversas.map((x) => `<button type="button" class="ap-user adm-dm-item" data-act="dm-ver" data-dm-id="${esc(x.id)}">
      <span class="adm-dm-par"><span style="color:${esc(x.corA)}">${esc(x.nomeA)}</span> <span class="muted">e</span> <span style="color:${esc(x.corB)}">${esc(x.nomeB)}</span></span>
      <span class="muted small">${x.ultima ? esc(quandoCurto(x.ultima)) : ''}</span></button>`).join('');
  }
  // ----- Eventos (bolões com prêmio): a lista no painel e a janela de criar e editar -----
  async function carregarEventos() {
    try { P.eventos = await adm('eventos-listar'); renderPainel(); } catch (e) { toast(e.message); }
  }
  const dataHora = (t) => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  function abaEventos() {
    const r = P.eventos;
    if (!r) return '<div class="ap-empty">Carregando…</div>';
    const kitNome = (id) => r.kits.find((k) => k.id === id)?.nome || id;
    const linhas = r.eventos.slice().reverse().map((ev) => {
      let estado;
      if (ev.campeao) estado = `<span class="ap-tag gold">campeão: ${esc(ev.campeao.nome)}</span>`;
      else if (ev.aberto) estado = `<span class="ap-tag verde">votação aberta${ev.fecha < 8e15 ? ` até ${esc(dataHora(ev.fecha))}` : ''}</span>`;
      else if (ev.vencidas) estado = `<span class="ap-tag">resultado: ${ev.vencidas}/${ev.cats.length} categorias</span>`;
      else estado = '<span class="ap-tag orange">fechado, sem resultado</span>';
      const info = [ev.canal ? `#${esc(ev.canal.nome)}` : 'canal apagado', `${ev.cats.length} ${ev.cats.length === 1 ? 'categoria' : 'categorias'}`,
        `${ev.votantes} ${ev.votantes === 1 ? 'pessoa votou' : 'pessoas votaram'}`, ev.modo === 'maioria' ? 'vence o mais votado' : 'admin marca o vencedor', `kit ${esc(kitNome(ev.kit))}`];
      return `<div class="ap-evento" data-ev="${esc(ev.id)}">
        <div class="ape-main"><div class="ap-name">${esc(ev.titulo)} ${estado}</div><div class="muted small">${info.join(' · ')}</div></div>
        <div class="ape-acoes">${ev.canal ? '<button class="btn sm ghost" data-act="evento-ir">Abrir canal</button>' : ''}
          <button class="btn sm" data-act="evento-editar">Editar</button>
          ${ev.campeao ? '' : '<button class="btn sm ghost" data-act="evento-apagar">Apagar</button>'}</div></div>`;
    }).join('');
    return `<p class="ap-hint">Bolões com prêmio. Cada evento ganha um canal: cada um vota numa opção por categoria até o prazo, e quem mais acertar ganha, para sempre, o kit escolhido (moldura na foto, borda no miniperfil e o título que você escrever). Você premia o 1º lugar pelo placar do bolão.</p>
      <div class="ap-row"><button class="btn sm primary" data-act="evento-novo">Novo evento</button></div>
      ${linhas || '<div class="ap-empty">Nenhum evento ainda.</div>'}`;
  }
  // a janela de criar/editar fica fora do painel (o painel se redesenha sozinho quando alguém entra)
  const EVF = { ev: null, imgs: {}, travado: false };
  const paraCampoDeData = (t) => { const d = new Date(t - new Date(t).getTimezoneOffset() * 60e3); return d.toISOString().slice(0, 16); };
  function categoriaDoEditorHtml(c = { nome: '', pts: 1, op: [] }) {
    const t = EVF.travado;
    return `<div class="evf-cat">
      <div class="evf-linha"><input type="text" class="evf-cat-nome" maxlength="60" placeholder="Nome da categoria (ex.: Melhor meme)" value="${esc(c.nome)}"${t ? ' readonly' : ''}>
        <label class="evf-pts" title="Quanto vale acertar">vale <input type="number" class="evf-cat-pts" min="1" max="10" value="${c.pts}"> pts</label>
        ${t ? '' : '<button type="button" class="icon-btn" data-evf-tirar title="Tirar a categoria" aria-label="Tirar a categoria">' + icon('trash') + '</button>'}</div>
      <textarea class="evf-cat-ops" rows="3" placeholder="Opções, uma por linha (de 2 a 16)"${t ? ' readonly' : ''}>${esc(c.op.join('\n'))}</textarea>
      <div class="evf-imgs"></div></div>`;
  }
  // as opções da categoria viram botões de imagem (opcional): sem imagem, aparecem as iniciais no bolão
  function pintarImagensDaCategoria(bloco) {
    const ops = [...new Set(bloco.querySelector('.evf-cat-ops').value.split('\n').map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean))];
    bloco.querySelector('.evf-imgs').innerHTML = ops.length ? `<span class="muted small">Imagens (opcional):</span>${ops.map((o) => {
      const id = EVF.imgs[o];
      return `<span class="evf-img${id ? ' tem' : ''}"><button type="button" data-evf-img="${esc(o)}" title="${id ? 'Trocar a imagem' : 'Escolher uma imagem'} de ${esc(o)}">${id ? `<img src="/evento-img/${esc(id)}" alt="">` : '📷'}<span>${esc(o)}</span></button>${id ? `<button type="button" class="evf-img-x" data-evf-img-tirar="${esc(o)}" title="Tirar a imagem" aria-label="Tirar a imagem de ${esc(o)}">×</button>` : ''}</span>`;
    }).join('')}` : '';
  }
  function previaDoTituloNoEditor() {
    const caixa = document.getElementById('evfPrevia');
    if (!caixa) return;
    const kit = KITS[document.getElementById('evfKit')?.value];
    const l1 = (document.getElementById('evfL1')?.value || '').trim();
    const l2 = (document.getElementById('evfL2')?.value || '').trim() || 'Título do campeão';
    caixa.innerHTML = kit ? kit.titulo({ titulo: document.getElementById('evfTitulo')?.value || '', l1, l2 }) : '';
  }
  function abrirEditorDeEvento(ev) {
    const r = P.eventos;
    EVF.ev = ev;
    EVF.imgs = { ...(ev?.imgs || {}) };
    EVF.travado = !!ev && ev.votantes > 0;
    const t = EVF.travado;
    const fecha = ev ? (ev.programado || ev.fecha) : Date.now() + 7 * 86400e3;
    const kits = r.kits.filter((k) => KITS[k.id]);
    abrirModal({
      titulo: ev ? 'Editar evento' : 'Novo evento',
      ok: ev ? 'Salvar' : 'Criar evento',
      corpo: `<div class="evf">
        <label class="evf-campo"><span>Nome do evento</span><input type="text" id="evfTitulo" maxlength="60" placeholder="Ex.: Caras e Telas Awards 2026" value="${esc(ev?.titulo || '')}"></label>
        ${ev ? '' : '<label class="evf-campo"><span>Nome do canal</span><input type="text" id="evfCanal" maxlength="24" placeholder="Igual ao nome do evento, se ficar vazio"></label>'}
        <label class="evf-campo"><span>A votação fecha em</span><input type="datetime-local" id="evfFecha" value="${paraCampoDeData(Math.min(fecha, 8e15))}"></label>
        <div class="evf-campo"><span>Quem decide o vencedor de cada categoria</span>
          <label class="check"><input type="radio" name="evfModo" value="admin"${ev?.modo !== 'maioria' ? ' checked' : ''}${t ? ' disabled' : ''}> Um admin marca, depois do prazo (os votos ficam abertos)</label>
          <label class="check"><input type="radio" name="evfModo" value="maioria"${ev?.modo === 'maioria' ? ' checked' : ''}${t ? ' disabled' : ''}> A opção mais votada (os votos ficam secretos até fechar)</label></div>
        <label class="evf-campo"><span>Texto do começo do canal (opcional)</span><textarea id="evfDesc" maxlength="400" rows="2" placeholder="Se ficar vazio, entra uma explicação padrão.">${esc(ev?.descricao || '')}</textarea></label>
        <div class="evf-campo"><span>Prêmio do 1º lugar</span>
          <select id="evfKit">${kits.map((k) => `<option value="${esc(k.id)}"${ev?.kit === k.id ? ' selected' : ''}>Kit ${esc(k.nome)}</option>`).join('')}</select>
          <div class="evf-linha evf-titulo"><input type="text" id="evfL1" maxlength="24" placeholder="Linha de cima (pequena, opcional)" value="${esc(ev?.l1 || '')}">
            <input type="text" id="evfL2" maxlength="24" placeholder="Linha de baixo (grande)" value="${esc(ev?.l2 || '')}"></div>
          <div class="evf-previa" id="evfPrevia"></div></div>
        <div class="evf-campo"><span>Categorias${t ? ' <small class="muted">(já tem voto: só os pontos e as imagens mudam)</small>' : ''}</span>
          <div id="evfCats">${(ev?.cats?.length ? ev.cats : [undefined]).map((c) => categoriaDoEditorHtml(c)).join('')}</div>
          ${t ? '' : '<button type="button" class="btn sm" data-evf-mais>+ Categoria</button>'}</div>
        <input type="file" id="evfArquivo" accept="image/png,image/jpeg,image/webp" hidden></div>`,
      aoConfirmar: () => salvarEvento(),
    });
    $('#modal').classList.add('cfg-modal');
    $('#modal').onclick = null; // um clique fora não perde o que foi digitado
    const raiz = $('#modalBody .evf');
    raiz.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('input')) e.preventDefault(); }); // Enter não cria o evento pela metade
    raiz.querySelectorAll('.evf-cat').forEach(pintarImagensDaCategoria);
    previaDoTituloNoEditor();
    let imgDe = null;
    raiz.addEventListener('input', (e) => {
      if (e.target.matches('.evf-cat-ops')) pintarImagensDaCategoria(e.target.closest('.evf-cat'));
      if (e.target.matches('#evfL1, #evfL2, #evfTitulo')) previaDoTituloNoEditor();
    });
    raiz.addEventListener('change', (e) => { if (e.target.id === 'evfKit') previaDoTituloNoEditor(); });
    raiz.addEventListener('click', (e) => {
      if (e.target.closest('[data-evf-mais]')) {
        $('#evfCats').insertAdjacentHTML('beforeend', categoriaDoEditorHtml());
        $('#evfCats').lastElementChild.querySelector('.evf-cat-nome').focus();
        return;
      }
      const tirar = e.target.closest('[data-evf-tirar]');
      if (tirar) {
        if ($('#evfCats').children.length > 1) tirar.closest('.evf-cat').remove();
        else toast('O evento precisa de pelo menos uma categoria.');
        return;
      }
      const x = e.target.closest('[data-evf-img-tirar]');
      if (x) {
        delete EVF.imgs[x.dataset.evfImgTirar];
        raiz.querySelectorAll('.evf-cat').forEach(pintarImagensDaCategoria);
        return;
      }
      const b = e.target.closest('[data-evf-img]');
      if (b) { imgDe = b.dataset.evfImg; $('#evfArquivo').value = ''; $('#evfArquivo').click(); }
    });
    $('#evfArquivo').addEventListener('change', async (e) => {
      const arq = e.target.files?.[0];
      if (!arq || !imgDe) return;
      const nome = imgDe;
      try {
        toast('Enviando a imagem…', 2000);
        const dados = await imagemRecortada(arq, 240, 320, 0.85);
        const r2 = await api('evento-img', { dados });
        EVF.imgs[nome] = r2.id;
        raiz.querySelectorAll('.evf-cat').forEach(pintarImagensDaCategoria);
      } catch (err) { toast(err.message); }
    });
  }
  async function salvarEvento() {
    const v = (id) => (document.getElementById(id)?.value || '').trim();
    const quando = new Date(v('evfFecha')).getTime();
    if (!Number.isFinite(quando)) throw new Error('Escolha o dia e a hora em que a votação fecha.');
    const cats = [...document.querySelectorAll('#evfCats .evf-cat')].map((b) => ({
      nome: b.querySelector('.evf-cat-nome').value.trim(),
      pts: Number(b.querySelector('.evf-cat-pts').value),
      op: b.querySelector('.evf-cat-ops').value.split('\n').map((x) => x.trim()).filter(Boolean),
    }));
    const ev = EVF.ev;
    // um evento sem prazo (reaberto até um admin fechar) continua assim se a data não mudar
    const fecha = ev && ev.programado && paraCampoDeData(ev.programado) === v('evfFecha') ? ev.programado : quando;
    const corpo = {
      titulo: v('evfTitulo'), descricao: v('evfDesc'), fecha, kit: v('evfKit'), l1: v('evfL1'), l2: v('evfL2'),
      modo: document.querySelector('input[name=evfModo]:checked')?.value || 'admin', cats, imgs: EVF.imgs,
    };
    if (ev) {
      await adm('evento-editar', { ev: ev.id, ...corpo });
      toast('Evento salvo.');
    } else {
      const r = await adm('evento-criar', { ...corpo, canal: v('evfCanal') });
      toast(`Evento criado: #${r.canal}`);
    }
    carregarEventos();
  }
  function abaConexoes() {
    const r = P.conexoes;
    if (!r) {
      if (!P.carregandoCon) {
        P.carregandoCon = true;
        adm('conexoes').then((x) => { P.conexoes = x; }).catch((e) => toast(e.message)).finally(() => { P.carregandoCon = false; renderPainel(); });
      }
      return '<div class="ap-empty">Carregando…</div>';
    }
    const f = P.filtroCon.trim().toLowerCase();
    const lista = r.registro.filter((x) => !f || x.ip.toLowerCase().includes(f) || x.nome.toLowerCase().includes(f)
      || (x.nomes || []).some((n) => n.toLowerCase().includes(f)) || x.aparelho.toLowerCase().includes(f));
    const SAIDA = { expulso: 'expulso', banido: 'banido', reinicio: 'o servidor reiniciou' };
    const mostrar = P.limiteCon || 300;
    const linhas = lista.slice(0, mostrar).map((x) => {
      const recusa = x.tipo === 'recusado';
      let estado;
      if (recusa) estado = `<span class="ap-tag orange">recusado: ${esc(x.motivo)}${x.vezes > 1 ? ` (${x.vezes} vezes)` : ''}</span>`;
      else if (x.online) estado = '<span class="ap-tag verde">online agora</span>';
      else if (x.saida === 'reinicio') estado = `<span class="ap-con-dur">saiu quando ${SAIDA.reinicio}</span>`;
      else estado = `<span class="ap-con-dur">ficou ${duracao((x.fim || x.t) - x.t)}${x.saida ? `, ${SAIDA[x.saida] || esc(x.saida)}` : ''}</span>`;
      const nomes = recusa && x.nomes?.length ? `<span class="muted small">também como ${x.nomes.map(esc).join(', ')}</span>` : '';
      return `<div class="ap-con${recusa ? ' recusa' : ''}">
        <div class="ap-con-quando" title="${esc(new Date(x.t).toLocaleString('pt-BR'))}">${esc(quandoCurto(x.t))}</div>
        <div class="ap-con-main">
          <div class="ap-name">${esc(x.nome)}${x.admin ? '<span class="ap-tag gold">admin</span>' : ''}${nomes}</div>
          <div class="ap-con-info"><button class="ap-ip" data-act="filtrar-ip" data-ip="${esc(x.ip)}" title="Ver tudo deste IP">${esc(x.ip || 'sem IP')}</button><span>${esc(x.aparelho)}</span></div>
        </div>
        <div class="ap-con-estado">${estado}</div>
      </div>`;
    }).join('');
    return `<p class="ap-hint">Quem entrou no servidor, de qual IP e aparelho, e as tentativas recusadas. Só admins veem.
        Fica guardado por ${r.dias} dias. Recarregar a página ou cair e voltar logo em seguida conta como a mesma visita.</p>
      <div class="ap-row ap-con-barra"><input id="apFiltroCon" data-keep maxlength="60" placeholder="Procurar por nome, IP ou aparelho" value="${esc(P.filtroCon)}" autocomplete="off">
        <button class="btn sm" data-act="limpar-conexoes"${r.registro.length ? '' : ' disabled'}>Limpar registro</button></div>
      ${linhas || `<div class="ap-empty">${f ? 'Nada encontrado.' : 'Ninguém entrou ainda.'}</div>`}
      ${lista.length > mostrar ? `<button class="btn sm ghost ap-mais" data-act="mais-conexoes">Mostrar mais (${lista.length - mostrar} mais antigas)</button>` : ''}`;
  }

  // Aparelhos lembrados como admin (não precisam digitar a senha)
  function secaoAparelhos(d) {
    const meu = lembreteAdmin()?.id;
    const lista = (d.aparelhos || []).slice().sort((a, b) => b.usado - a.usado);
    return `<div class="ap-section"><h4>Aparelhos lembrados como admin</h4>
      <p>Quem entra com a senha de admin fica lembrado naquele navegador ou programa e não precisa digitar de novo. A senha não fica guardada no aparelho, só uma chave. Esquecer um aparelho faz ele pedir a senha na próxima vez. Trocar a senha de admin esquece todos; sem uso por 180 dias, também.</p>
      ${lista.length ? `<div class="ap-aparelhos">${lista.map((a) => `<div class="ap-aparelho">
          <div><b>${esc(a.nome)}</b>${a.id === meu ? ' <span class="ap-tag">este aparelho</span>' : ''}
            <div class="muted small">${esc(a.aparelho)} · lembrado ${esc(quandoCurto(a.criado))} · último uso ${esc(quandoCurto(a.usado))}</div></div>
          <button class="btn sm ghost" data-act="esquecer-aparelho" data-id="${esc(a.id)}">Esquecer</button></div>`).join('')}</div>` : '<p>Nenhum aparelho lembrado.</p>'}
      ${lista.filter((a) => a.id !== meu).length > 0 && lista.length > 1 ? '<button class="btn sm" data-act="esquecer-outros">Esquecer todos, menos este</button>' : ''}
    </div>`;
  }

  function abaComandos() {
    return `<p class="ap-hint">Digite no chat. Os nomes podem ter espaços e não precisam estar completos: <b>.kick jo</b> funciona se só houver um "Jo…" online.</p>
      <table class="ap-cmds">${COMANDOS.map((c) => `<tr><td>.${c.nome} <span class="args">${esc(c.args)}</span></td><td>${esc(c.desc)}</td></tr>`).join('')}</table>`;
  }

  $('#adminPanel').addEventListener('input', (e) => {
    if (e.target.id !== 'apFiltroCon') return;
    P.filtroCon = e.target.value;
    renderPainel();
  });

  $('#adminPanel').addEventListener('click', async (e) => {
    if (e.target.id === 'adminPanel') return fecharPainelAdmin();
    const tab = e.target.closest('[data-tab]');
    if (tab) {
      P.aba = tab.dataset.tab;
      P.form = null;
      if (P.aba === 'conexoes' && P.conexoes) carregarPainel(); // atualiza sem piscar a lista
      if (P.aba === 'nomes') P.perfis = null; // busca de novo
      if (P.aba === 'problemas') carregarProblemas();
      if (P.aba === 'conversas') { P.dmAberta = null; carregarConversas(); }
      if (P.aba === 'eventos') carregarEventos();
      return renderPainel();
    }
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const act = b.dataset.act;
    const uid = b.closest('[data-uid]')?.dataset.uid;
    const nomeDe = (id) => P.dados?.users.find((u) => u.id === id)?.name || 'a pessoa';
    const val = (id) => (document.getElementById(id)?.value || '').trim();
    const feito = (msg) => { if (msg) toast(msg); P.form = null; carregarPainel(); };
    try {
      switch (act) {
        case 'fechar': return fecharPainelAdmin();
        case 'dm-ver': {
          const id = b.dataset.dmId;
          const meta = (P.conversas || []).find((c) => c.id === id) || {};
          const r = await adm('dm-ler', { id });
          P.dmAberta = { id, nomeA: meta.nomeA, nomeB: meta.nomeB, mensagens: r.mensagens, mais: r.mais, desde: r.desde };
          renderPainel();
          const l = document.querySelector('#adminPanel .admin-body');
          if (l) l.scrollTop = l.scrollHeight;
          return;
        }
        case 'dm-voltar': P.dmAberta = null; return renderPainel();
        case 'dm-atualizar': {
          const r = await adm('dm-ler', { id: P.dmAberta.id });
          Object.assign(P.dmAberta, { mensagens: r.mensagens, mais: r.mais, desde: r.desde });
          return renderPainel();
        }
        case 'evento-novo': return abrirEditorDeEvento(null);
        case 'evento-editar': case 'evento-ir': case 'evento-apagar': {
          const ev = P.eventos?.eventos.find((x) => x.id === b.closest('[data-ev]')?.dataset.ev);
          if (!ev) return;
          if (act === 'evento-editar') return abrirEditorDeEvento(ev);
          if (act === 'evento-ir') { fecharPainelAdmin(); return selecionarCanal(ev.canal.id); }
          return abrirModal({
            titulo: 'Apagar o evento?',
            ok: 'Apagar',
            perigo: true,
            corpo: `<p>O evento <b>${esc(ev.titulo)}</b>${ev.canal ? ` e o canal <b>#${esc(ev.canal.nome)}</b> (com as mensagens)` : ''} vão sumir, com os ${ev.votantes} votos. Não dá para desfazer.</p>`,
            aoConfirmar: async () => { await adm('evento-apagar', { ev: ev.id }); toast('Evento apagado.'); carregarEventos(); },
          });
        }
        case 'dm-mais': {
          const r = await adm('dm-ler', { id: P.dmAberta.id, antes: P.dmAberta.desde });
          Object.assign(P.dmAberta, { mensagens: [...r.mensagens, ...P.dmAberta.mensagens], mais: r.mais, desde: r.desde });
          return renderPainel();
        }
        case 'form': P.form = { uid, tipo: b.dataset.form }; P.foco = uid; renderPainel(); document.querySelector('#apMotivo, #apRename, #apMuteMin')?.focus(); return;
        case 'cancelar': P.form = null; return renderPainel();
        case 'form-perfil': P.form = { pid: b.closest('[data-pid]').dataset.pid, tipo: b.dataset.form }; renderPainel(); document.querySelector('#apNomePerfil')?.focus(); return;
        case 'perfil-renomear': {
          const pid = b.closest('[data-pid]').dataset.pid;
          await adm('perfil-renomear', { pid, nome: val('apNomePerfil') });
          P.form = null;
          P.perfis = await adm('perfis');
          toast('Nome trocado (as mensagens antigas também).');
          return renderPainel();
        }
        case 'perfil-bot': {
          const pid = b.closest('[data-pid]').dataset.pid;
          const p = P.perfis?.perfis.find((x) => x.id === pid);
          const r = await adm('perfil-bot', { pid, pode: !!p?.semBot });
          if (p) p.semBot = r.semBot;
          toast(`${p?.nome || 'A pessoa'} ${r.semBot ? 'não pode mais usar' : 'pode usar'} o DJ.`);
          return renderPainel();
        }
        case 'perfil-codigo': {
          const pid = b.closest('[data-pid]').dataset.pid;
          const r = await adm('perfil-codigo', { pid });
          P.form = { pid, tipo: 'codigo', codigo: r.codigo, ate: r.ate };
          return renderPainel();
        }
        case 'perfil-esquecer': {
          const pid = b.closest('[data-pid]').dataset.pid;
          const nome = P.perfis?.perfis.find((x) => x.id === pid)?.nome || 'a pessoa';
          return abrirModal({
            titulo: 'Esquecer aparelhos', ok: 'Esquecer', perigo: true,
            corpo: `<p>Os aparelhos de <b>${esc(nome)}</b> deixam de entrar com esse nome. Quem estiver online continua até sair; para voltar, vai precisar de um código de acesso.</p>`,
            aoConfirmar: async () => { await adm('perfil-esquecer-aparelhos', { pid }); P.perfis = await adm('perfis'); renderPainel(); toast('Aparelhos esquecidos.'); },
          });
        }
        case 'mute': {
          const min = Number(val('apMuteMin'));
          await adm('mute', { uid, minutes: min });
          return feito(`${nomeDe(uid)} foi silenciado${min ? ` por ${min >= 60 ? min / 60 + ' h' : min + ' min'}` : ' até você tirar'}.`);
        }
        case 'unmute': await adm('unmute', { uid }); return feito(`${nomeDe(uid)} pode falar de novo.`);
        case 'stop-stream': await adm('stop-stream', { uid }); return feito(`Transmissão de ${nomeDe(uid)} encerrada.`);
        case 'remove-sala': await adm('remove-sala', { uid }); return feito(`${nomeDe(uid)} saiu da sala.`);
        case 'toggle-admin': { const r = await adm('toggle-admin', { uid }); return feito(r.admin ? `${nomeDe(uid)} agora é admin.` : `${nomeDe(uid)} não é mais admin.`); }
        case 'rename-user': await adm('rename-user', { uid, name: val('apRename') }); return feito('Apelido alterado.');
        case 'kick': { const n = nomeDe(uid); await adm('kick', { uid, reason: val('apMotivo') }); return feito(`${n} foi expulso.`); }
        case 'ban': {
          const n = nomeDe(uid);
          const r = await adm('ban', { uid, reason: val('apMotivo') });
          return feito(`${n} foi banido.${r.soAparelho ? ' (Só o navegador: o IP é o mesmo de outra pessoa online.)' : ''}`);
        }
        case 'unban': await adm('unban', { id: b.closest('[data-ban]').dataset.ban }); return feito('Banimento removido.');
        case 'backup-baixar': {
          b.disabled = true;
          try {
            const r = await adm('backup');
            baixarBackup(r);
            const n = Object.values(r.mensagens).reduce((t, l) => t + l.filter((m) => m && m.id && !m.apagada).length, 0);
            const arq = Object.values(r.arquivo?.desloc || {}).reduce((t, x) => t + x, 0);
            return toast(`Backup baixado: ${n} mensagens, ${Object.keys(r.dados.perfis || {}).length} perfis.${arq ? ` As ${arq.toLocaleString('pt-BR')} mais antigas já estão guardadas no GitHub.` : ''}${r.imagensFora ? ' As fotos e GIFs de perfil ficaram de fora: com elas, o backup passaria do que dá para restaurar.' : ''}`, 9000);
          } finally { b.disabled = false; }
        }
        case 'backup-restaurar': return escolherBackup();
        case 'turn-desligar': await adm('turn-desligar'); return feito('TURN desligado: as senhas foram canceladas.');
        case 'sfu-ligar': {
          const r = await adm('sfu-ligar');
          return feito(r.ligado ? 'Repetidor ligado: a próxima transmissão para 2 ou mais pessoas já usa.' : `Repetidor liberado, mas ainda parado: ${r.motivo}.`);
        }
        case 'sfu-desligar': await adm('sfu-desligar'); return feito('Repetidor desligado: as transmissões voltam para o direto.');
        case 'turn-ligar': {
          const r = await adm('turn-ligar');
          return feito(r.ligado ? 'TURN ligado.' : `TURN liberado pelo admin, mas ainda parado: ${r.motivo}.`);
        }
        case 'esquecer-aparelho': {
          const id = b.dataset.id;
          const este = id === lembreteAdmin()?.id;
          await adm('esquecer-aparelho', { id });
          if (este) salvar({ lembreteAdmin: null });
          return feito(este ? 'Este aparelho foi esquecido: na próxima vez, ele pede a senha de admin.' : 'Aparelho esquecido: na próxima vez, ele pede a senha de admin.');
        }
        case 'esquecer-outros':
          await adm('esquecer-aparelhos', { manter: lembreteAdmin()?.id || '' });
          return feito('Os outros aparelhos foram esquecidos.');
        case 'apagar-relato':
          await adm('apagar-relato', { id: b.closest('[data-relato]').dataset.relato });
          return carregarProblemas();
        case 'limpar-erros':
          await adm('limpar-erros');
          toast('Erros apagados.');
          return carregarProblemas();
        case 'mais-conexoes': P.limiteCon = (P.limiteCon || 300) + 300; return renderPainel();
        case 'mais-qualidade': P.limiteQual = (P.limiteQual || 40) + 40; return renderPainel();
        case 'filtrar-ip': {
          P.filtroCon = b.dataset.ip;
          const campo = document.getElementById('apFiltroCon');
          if (campo) campo.value = P.filtroCon;
          return renderPainel();
        }
        case 'limpar-conexoes':
          return abrirModal({
            titulo: 'Limpar registro de conexões', ok: 'Limpar', perigo: true,
            corpo: '<p>Apagar o registro de conexões? Quem está online agora continua na lista. Não dá para desfazer.</p>',
            aoConfirmar: async () => { await adm('limpar-conexoes'); P.conexoes = null; renderPainel(); toast('Registro de conexões limpo.'); },
          });
        case 'salvar-nome': await adm('settings', { serverName: val('apNome') }); return feito('Nome do servidor salvo.');
        case 'medir-espaco': b.disabled = true; b.textContent = 'Medindo…'; await adm('medir-espaco'); return feito('Espaço medido.');
        case 'voz-saldo': b.disabled = true; b.textContent = 'Buscando…'; await adm('voz-saldo'); return feito('Saldo do ElevenLabs atualizado.');
        case 'arquivar-agora': {
          b.disabled = true;
          b.textContent = 'Arquivando…';
          const r = await adm('arquivar-agora');
          return feito(r.erro ? `Problema no arquivo: ${r.erro}` : 'Pronto: o que tinha para arquivar foi para o GitHub.');
        }
        case 'salvar-senha':
          if (!val('apSenha')) throw new Error('Digite a nova senha');
          await adm('settings', { senha: val('apSenha') });
          document.getElementById('apSenha').value = '';
          return feito('Senha de entrada trocada.');
        case 'tirar-senha': await adm('settings', { senha: '' }); return feito('Senha de entrada removida.');
        case 'trancar': await adm('settings', { locked: true }); return feito('Entrada trancada.');
        case 'novos-aprovar': await adm('settings', { aprovarNovos: true }); return feito('Nomes novos agora precisam de aprovação.');
        case 'novos-direto': await adm('settings', { aprovarNovos: false }); return feito('Nomes novos entram direto.');
        case 'pedido-aprovar': b.disabled = true; await adm('pedido-aprovar', { id: b.dataset.id }); return feito('Aprovado: a pessoa entra sozinha em alguns segundos.');
        case 'pedido-recusar': b.disabled = true; await adm('pedido-recusar', { id: b.dataset.id }); return feito('Pedido recusado.');
        case 'festa': {
          const id = b.dataset.festa || '';
          await adm('settings', { festa: id });
          return feito(id ? `${FESTA.info[id].nome}: ligado para todo mundo.` : 'Visual normal de volta para todo mundo.');
        }
        case 'destrancar': await adm('settings', { locked: false }); return feito('Entrada liberada.');
        case 'aviso':
          if (!val('apAviso')) throw new Error('Escreva o aviso');
          await adm('announce', { text: val('apAviso') });
          document.getElementById('apAviso').value = '';
          return feito('Aviso enviado.');
        case 'limpar': {
          const ch = val('apCanal');
          return abrirModal({
            titulo: 'Limpar canal', ok: 'Apagar tudo', perigo: true,
            corpo: `<p>Apagar <b>todas</b> as mensagens de <b>${esc(nomeCanal(ch))}</b>? Não dá para desfazer.</p>`,
            aoConfirmar: () => adm('clear', { channel: ch }),
          });
        }
        case 'admin-senha': {
          const nova = val('apAdminSenha');
          const r = await adm('admin-password', { senha: nova });
          if (r.lembrete?.token) salvar({ lembreteAdmin: r.lembrete, adminPassword: '' });
          S.adminPassword = r.lembrete ? '' : nova;
          document.getElementById('apAdminSenha').value = '';
          return feito('Senha de admin trocada.');
        }
        case 'sairadmin': await api('admin-logout'); return;
      }
    } catch (err) {
      toast(err.message, 5000);
    }
  });
  $('#adminPanel').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
    e.preventDefault();
    const btn = e.target.closest('.ap-row, .ap-form')?.querySelector('.btn.primary, .btn.warn, .btn.danger');
    if (btn) btn.click();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && P.aberto && !e.defaultPrevented) fecharPainelAdmin();
  });

  // ================= Soundboard =================
  // Os sons entram no áudio da transmissão (quem assiste ouve). Os personalizados
  // ficam guardados neste navegador (IndexedDB); os padrão vêm da pasta /sons.
  const SONS_PADRAO = [
    { id: 'p-trombone', nome: 'Trombone triste', emoji: '🎺', arquivo: 'sons/trombone-triste.mp3', tecla: 'Digit1' },
    { id: 'p-risada', nome: 'Risada de plateia', emoji: '😂', arquivo: 'sons/risada.mp3', tecla: 'Digit2' },
    { id: 'p-aplausos', nome: 'Aplausos', emoji: '👏', arquivo: 'sons/aplausos.mp3', tecla: 'Digit3' },
    { id: 'p-badumtss', nome: 'Ba dum tss', emoji: '🥁', arquivo: 'sons/ba-dum-tss.mp3', tecla: 'Digit4' },
    { id: 'p-buzina', nome: 'Buzina', emoji: '📯', arquivo: 'sons/buzina.mp3', tecla: 'Digit5' },
    { id: 'p-grilos', nome: 'Grilos', emoji: '🦗', arquivo: 'sons/grilos.mp3', tecla: 'Digit6' },
    { id: 'p-assobio', nome: 'Fiu-fiu', emoji: '😏', arquivo: 'sons/assobio.mp3', tecla: 'Digit7' },
    { id: 'p-rufar', nome: 'Rufar de tambores', emoji: '📣', arquivo: 'sons/rufar.mp3', tecla: 'Digit8' },
    { id: 'p-sino', nome: 'Sino de luta', emoji: '🔔', arquivo: 'sons/sino-luta.mp3', tecla: 'Digit9' },
    { id: 'p-pum', nome: 'Pum', emoji: '💨', arquivo: 'sons/pum.mp3', tecla: null },
  ];
  const MAX_PERSONALIZADOS = 30;
  const MAX_BYTES = 8 * 1024 * 1024;
  const MAX_SEGUNDOS = 60;
  const ATALHO_PARAR = { code: 'Digit0', alt: true };

  const SB = (() => {
    const g = salvo.sb && typeof salvo.sb === 'object' ? salvo.sb : {};
    const salvos = Array.isArray(g.slots) ? g.slots : [];
    const slots = SONS_PADRAO.map((p) => {
      const s = salvos.find((x) => x.id === p.id) || {};
      return {
        id: p.id, padrao: true, arquivo: p.arquivo,
        nome: s.nome || p.nome, emoji: s.emoji || p.emoji,
        atalho: s.atalho !== undefined ? s.atalho : p.tecla ? { code: p.tecla, alt: true } : null,
        volume: typeof s.volume === 'number' ? s.volume : 1, proprio: !!s.proprio,
      };
    });
    for (const s of salvos) {
      if (!s.padrao && typeof s.id === 'string' && s.id.startsWith('c-')) {
        slots.push({ id: s.id, padrao: false, nome: s.nome || 'Som', emoji: s.emoji || '🔊', atalho: s.atalho || null, volume: typeof s.volume === 'number' ? s.volume : 1, proprio: true });
      }
    }
    // um som padrão novo não pega um atalho que a pessoa já usa em outro som
    const mesmo = (a, b) => a && b && a.code === b.code && !!a.alt === !!b.alt && !!a.ctrl === !!b.ctrl && !!a.shift === !!b.shift;
    for (const sl of slots) {
      if (sl.padrao && sl.atalho && !salvos.some((x) => x.id === sl.id) && slots.some((o) => o !== sl && mesmo(o.atalho, sl.atalho))) sl.atalho = null;
    }
    return { volume: typeof g.volume === 'number' ? g.volume : 0.8, ouvir: g.ouvir !== false, slots, editando: false, gravando: null };
  })();
  // No programa: atalhos que funcionam com o jogo na frente (o Windows avisa o programa)
  const GLOBAIS = new Set(); // ids com atalho global ativo
  let atalhosRecusados = []; // ids cujo atalho outro programa já usa
  let sincronia = 0;
  let enviados = ''; // o que o programa já tem registrado (evita repetir a cada mexida no volume)
  function guardarSB() {
    salvar({ sb: { volume: SB.volume, ouvir: SB.ouvir, slots: SB.slots.map(({ id, padrao, nome, emoji, atalho, volume, proprio }) => ({ id, padrao, nome, emoji, atalho, volume, proprio })) } });
    sincronizarAtalhos();
  }
  function sincronizarAtalhos() {
    if (!PROGRAMA) return;
    clearTimeout(sincronia);
    // gravando um atalho novo: solta todos, senão o Windows "engole" a tecla antes da página
    sincronia = setTimeout(async () => {
      const lista = SB.gravando ? [] : [
        ...(VOZ.cfg.atalhoMudo ? [{ id: 'voz-mudo', ...VOZ.cfg.atalhoMudo }] : []),
        ...(VOZ.cfg.atalhoSurdo ? [{ id: 'voz-surdo', ...VOZ.cfg.atalhoSurdo }] : []),
        { id: 'parar', ...ATALHO_PARAR },
        ...(LANCE.porUid.size ? [{ id: 'lance', ...ATALHO_LANCE }] : []), // só enquanto um replay está ligado
        ...SB.slots.filter((s) => s.atalho).map((s) => ({ id: s.id, ...s.atalho })),
      ];
      const assinatura = JSON.stringify(lista);
      if (assinatura === enviados) return;
      enviados = assinatura;
      let r = null;
      try { r = await PROGRAMA.atalhos(lista); } catch { r = null; enviados = ''; }
      GLOBAIS.clear();
      for (const id of r?.ok || []) GLOBAIS.add(id);
      atalhosRecusados = r?.falhou || [];
      dicaSons();
    }, SB.gravando ? 0 : 120);
  }
  if (PROGRAMA) {
    PROGRAMA.aoAtalho((id) => {
      if (SB.gravando || !S.started) return;
      if (id === 'voz-mudo') return alternarMudoPorAtalho();
      if (id === 'voz-surdo') return alternarSurdoPorAtalho();
      if (id === 'parar') return pararTodos();
      if (id === 'lance') return salvarTodosOsLances();
      if (SB.slots.some((s) => s.id === id)) tocarSom(id, 'atalho');
    });
  }

  // IndexedDB: guarda os arquivos de áudio enviados por você
  const DB = (() => {
    let aberto;
    const abrir = () => (aberto ||= new Promise((ok, erro) => {
      const r = indexedDB.open('caras-e-telas', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('sons');
      r.onsuccess = () => ok(r.result);
      r.onerror = () => erro(r.error);
    }));
    const op = async (modo, fn) => {
      const db = await abrir();
      return new Promise((ok, erro) => {
        const tx = db.transaction('sons', modo);
        const req = fn(tx.objectStore('sons'));
        tx.oncomplete = () => ok(req ? req.result : undefined);
        tx.onerror = () => erro(tx.error);
        tx.onabort = () => erro(tx.error);
      });
    };
    return {
      pegar: (id) => op('readonly', (st) => st.get(id)),
      guardar: (id, blob) => op('readwrite', (st) => st.put(blob, id)),
      apagar: (id) => op('readwrite', (st) => st.delete(id)),
    };
  })();

  const buffers = new Map(); // id -> AudioBuffer
  async function carregarBuffer(slot) {
    if (buffers.has(slot.id)) return buffers.get(slot.id);
    const c = audioCtx();
    let dados;
    if (slot.proprio) {
      const blob = await DB.pegar(slot.id);
      if (!blob) throw new Error('arquivo não encontrado neste navegador');
      dados = await blob.arrayBuffer();
    } else {
      const r = await fetch(slot.arquivo);
      if (!r.ok) throw new Error(`não encontrei ${slot.arquivo}`);
      dados = await r.arrayBuffer();
    }
    const buf = await c.decodeAudioData(dados);
    buffers.set(slot.id, buf);
    return buf;
  }

  const tocando = new Map(); // id -> { fonte, ganho }
  function marcarTocando(id, dur) {
    const el = document.querySelector(`#sbGrade [data-som="${CSS.escape(id)}"]`);
    if (!el) return;
    el.classList.remove('tocando');
    if (dur) {
      void el.offsetWidth; // reinicia a animação
      el.style.setProperty('--dur', `${dur}s`);
      el.classList.add('tocando');
    }
  }
  function pararSom(id) {
    const t = tocando.get(id);
    if (!t) return;
    tocando.delete(id);
    try { t.fonte.stop(); } catch { /* já parou */ }
    try { t.ganho.disconnect(); } catch { /* ok */ }
    marcarTocando(id, 0);
  }
  function pararTodos() {
    for (const id of [...tocando.keys()]) pararSom(id);
  }
  async function tocarSom(id, origem) {
    const slot = SB.slots.find((s) => s.id === id);
    const c = audioCtx();
    if (!slot || !c) return;
    if (S.sala && silenciado()) return toast('Um admin silenciou você: os sons ficam bloqueados até o silêncio acabar.');
    if (c.state !== 'running') await c.resume().catch(() => {});
    let buf;
    try {
      buf = await carregarBuffer(slot);
    } catch (e) {
      return toast(`Não consegui tocar "${slot.nome}": ${e.message}`);
    }
    pararSom(id); // apertar de novo recomeça
    const fonte = c.createBufferSource();
    fonte.buffer = buf;
    const ganho = c.createGain();
    ganho.gain.value = slot.volume * SB.volume;
    fonte.connect(ganho);
    // numa sala, o som vai pela chamada para todo mundo (cada um controla o volume dos seus sons)
    const naChamada = !!S.sala && !!faixaDeEfeitos();
    if (naChamada) ganho.connect(EFEITOS.dest);
    // ouvir aqui: fora de uma sala, sempre (é a prévia). Na sala, se "Ouvir aqui" estiver ligado; mas
    // não com o som do PC inteiro indo na transmissão (ele seria capturado e iria em dobro)
    if (!VOZ.surdo && (!naChamada || (SB.ouvir && !(S.live && S.evitarEco)))) ganho.connect(c.destination);
    fonte.onended = () => {
      if (tocando.get(id)?.fonte !== fonte) return;
      tocando.delete(id);
      try { ganho.disconnect(); } catch { /* ok */ }
      marcarTocando(id, 0);
    };
    fonte.start();
    tocando.set(id, { fonte, ganho });
    marcarTocando(id, buf.duration);
    if (naChamada) api('sb', { nome: slot.nome, emoji: slot.emoji }).catch(() => {});
    else if (origem === 'atalho') toast('Você não está numa sala: o som tocou só aqui.');
  }

  // ----- atalhos -----
  const NOMES_TECLAS = {
    ControlLeft: 'Ctrl esquerdo', ControlRight: 'Ctrl direito', ShiftLeft: 'Shift esquerdo', ShiftRight: 'Shift direito',
    AltLeft: 'Alt', AltRight: 'Alt Gr', CapsLock: 'Caps Lock', Backspace: 'Backspace', Escape: 'Esc',
    MouseMiddle: 'Botão do meio do mouse', MouseBack: 'Mouse 4 (lateral)', MouseForward: 'Mouse 5 (lateral)',
    Space: 'Espaço', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Minus: '-', Equal: '=', Backquote: "'", BracketLeft: '´', BracketRight: '[', Backslash: ']', Semicolon: 'Ç', Quote: '~', Comma: ',', Period: '.', Slash: ';', IntlRo: '/', Insert: 'Insert', Delete: 'Delete', Home: 'Home', End: 'End', PageUp: 'PgUp', PageDown: 'PgDn', Enter: 'Enter', Tab: 'Tab' };
  function nomeTecla(code) {
    if (/^Key[A-Z]$/.test(code)) return code.slice(3);
    if (/^Digit\d$/.test(code)) return code.slice(5);
    if (/^Numpad\d$/.test(code)) return `Num ${code.slice(6)}`;
    if (/^Numpad/.test(code)) return `Num ${{ NumpadAdd: '+', NumpadSubtract: '-', NumpadMultiply: '*', NumpadDivide: '/', NumpadDecimal: ',', NumpadEnter: 'Enter' }[code] || code.slice(6)}`;
    if (/^F\d{1,2}$/.test(code)) return code;
    return NOMES_TECLAS[code] || code;
  }
  function textoAtalho(a) {
    if (!a) return '';
    return [a.ctrl && 'Ctrl', a.alt && 'Alt', a.shift && 'Shift', a.meta && 'Cmd', nomeTecla(a.code)].filter(Boolean).join('+');
  }
  const mesmoAtalho = (a, b) => !!a && !!b && a.code === b.code && !!a.ctrl === !!b.ctrl && !!a.alt === !!b.alt && !!a.shift === !!b.shift && !!a.meta === !!b.meta;
  const atalhoDoEvento = (e) => ({ code: e.code, ctrl: e.ctrlKey, alt: e.altKey, shift: e.shiftKey, meta: e.metaKey });

  // Gravação de atalho (no editor): pega a próxima combinação de teclas
  window.addEventListener('keydown', (e) => {
    if (!SB.gravando) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.key === 'Escape') return SB.gravando(null, true);
    if (['Shift', 'Control', 'Alt', 'Meta', 'AltGraph'].includes(e.key)) return; // espera a tecla de verdade
    SB.gravando(atalhoDoEvento(e), false);
  }, true);

  document.addEventListener('keydown', (e) => {
    if (SB.gravando || e.repeat || !S.started) return;
    if (!$('#modal').hidden || P.aberto) return;
    const comModificador = e.ctrlKey || e.altKey || e.metaKey;
    const digitando = e.target.closest?.('input, textarea, select, [contenteditable="true"]');
    if (digitando && !comModificador) return; // escrevendo no chat: teclas simples não disparam sons
    const ev = atalhoDoEvento(e);
    for (const [campo, id, fazer] of [['atalhoMudo', 'voz-mudo', alternarMudoPorAtalho], ['atalhoSurdo', 'voz-surdo', alternarSurdoPorAtalho]]) {
      if (mesmoAtalho(VOZ.cfg[campo], ev)) {
        e.preventDefault();
        if (!GLOBAIS.has(id)) fazer(); // no programa, o atalho global já cuidou
        return;
      }
    }
    if (mesmoAtalho(ATALHO_PARAR, ev)) {
      e.preventDefault();
      if (GLOBAIS.has('parar')) return; // o programa já cuidou pelo atalho global
      return pararTodos();
    }
    if (LANCE.porUid.size && mesmoAtalho(ATALHO_LANCE, ev)) {
      e.preventDefault();
      if (GLOBAIS.has('lance')) return;
      return salvarTodosOsLances();
    }
    const slot = SB.slots.find((s) => mesmoAtalho(s.atalho, ev));
    if (!slot) return;
    e.preventDefault();
    if (GLOBAIS.has(slot.id)) return;
    tocarSom(slot.id, 'atalho');
  });

  // ----- painel -----
  function renderSons() {
    const personalizados = SB.slots.filter((s) => !s.padrao).length;
    $('#sbVolume').value = String(SB.volume);
    $('#sbVolumePct').textContent = `${Math.round(SB.volume * 100)}%`;
    $('#sbOuvir').checked = SB.ouvir;
    $('#sbEditar').textContent = SB.editando ? 'Pronto' : 'Editar';
    $('#sbEditar').classList.toggle('primary', SB.editando);
    avisoSons();
    let h = SB.slots.map((s) => `<button type="button" class="som${SB.editando ? ' editando' : ''}${tocando.has(s.id) ? ' tocando' : ''}" data-som="${esc(s.id)}" title="${esc(s.nome)}${s.atalho ? ` (${esc(textoAtalho(s.atalho))})` : ''}">
        <span class="som-emoji">${esc(s.emoji)}</span><span class="som-nome">${esc(s.nome)}</span>
        ${s.atalho ? `<kbd>${esc(textoAtalho(s.atalho))}</kbd>` : `<span class="som-sem">${SB.editando ? 'sem atalho' : ''}</span>`}
        ${SB.editando ? `<span class="som-lapis">${icon('pencil')}</span>` : ''}
      </button>`).join('');
    if (personalizados < MAX_PERSONALIZADOS) {
      h += `<button type="button" class="som som-novo" data-novo="1">${icon('plus')}<span class="som-nome">Adicionar som</span><span class="som-sem">${MAX_PERSONALIZADOS - personalizados} espaços livres</span></button>`;
    }
    $('#sbGrade').innerHTML = h;
  }

  function dicaSons() {
    const el = $('#sonsDica');
    if (!el) return;
    const fim = ' Com Alt+0, todos os sons param.';
    if (PROGRAMA) {
      const recusados = SB.slots.filter((s) => atalhosRecusados.includes(s.id) && s.atalho).map((s) => textoAtalho(s.atalho));
      el.textContent = 'Clique num som ou use o atalho. No programa, os atalhos com Ctrl ou Alt (e as teclas F1 a F12) funcionam até com você dentro de um jogo.'
        + fim + (recusados.length ? ` Outro programa já usa ${recusados.join(', ')}: ${recusados.length > 1 ? 'esses só funcionam' : 'esse só funciona'} com esta janela em foco.` : '');
    } else if (NO_WINDOWS) {
      el.innerHTML = `Clique num som ou use o atalho. No navegador, os atalhos só funcionam com esta janela em foco. Para usar dentro de jogos, <a href="${LINK_PROGRAMA}" target="_blank" rel="noopener">baixe o programa para Windows</a>.${fim}`;
    } else {
      el.textContent = 'Clique num som ou use o atalho. Os atalhos só funcionam com esta janela do navegador em foco (dentro de um jogo, o navegador não recebe as teclas).' + fim;
    }
  }

  function avisoSons() {
    const antigos = S.sala ? [...vizinhosDeSala()].map(userById).filter((u) => u && !u.efeitos).map((u) => u.name) : [];
    $('#sbAviso').textContent = !S.sala
      ? 'Fora de uma sala, só você ouve.'
      : silenciado()
        ? 'Um admin silenciou você: os sons ficam bloqueados até o silêncio acabar.'
        : 'Todo mundo na chamada ouve os sons que você tocar. Cada um pode baixar o volume ou silenciar os seus sons clicando no seu nome.'
          + (antigos.length ? ` ${antigos.join(', ')} ${antigos.length > 1 ? 'estão' : 'está'} com a página desatualizada e só vai ouvir depois de recarregar.` : '');
    $('#sbAviso').classList.toggle('ao-vivo', !!S.sala && !silenciado());
  }

  async function lerArquivoDeSom(file) {
    if (!file) return null;
    if (file.size > MAX_BYTES) throw new Error('Arquivo grande demais (máximo 8 MB).');
    const c = audioCtx();
    let buf;
    try {
      buf = await c.decodeAudioData(await file.arrayBuffer());
    } catch {
      throw new Error('Não consegui ler esse arquivo. Use MP3, WAV, OGG ou M4A.');
    }
    if (buf.duration > MAX_SEGUNDOS) throw new Error(`Som longo demais (máximo ${MAX_SEGUNDOS} segundos).`);
    return buf;
  }
  function escolherArquivo() {
    return new Promise((ok) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'audio/*,.mp3,.wav,.ogg,.m4a';
      input.onchange = () => ok(input.files[0] || null);
      input.click();
    });
  }

  async function adicionarSom() {
    if (SB.slots.filter((s) => !s.padrao).length >= MAX_PERSONALIZADOS) return toast('Todos os espaços estão ocupados. Apague algum som para liberar.');
    const file = await escolherArquivo();
    if (!file) return;
    let buf;
    try {
      buf = await lerArquivoDeSom(file);
    } catch (e) {
      return toast(e.message, 6000);
    }
    const id = `c-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    try {
      await DB.guardar(id, file);
    } catch {
      return toast('O navegador não deixou guardar o arquivo (falta de espaço?).', 6000);
    }
    const nome = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim().slice(0, 24) || 'Meu som';
    const slot = { id, padrao: false, nome, emoji: '🔊', atalho: null, volume: 1, proprio: true };
    SB.slots.push(slot);
    buffers.set(id, buf);
    guardarSB();
    renderSons();
    editarSom(id, true);
  }

  function editarSom(id, novo = false) {
    const slot = SB.slots.find((s) => s.id === id);
    if (!slot) return;
    let atalho = slot.atalho;
    let arquivoNovo = null;
    let restaurar = false;
    abrirModal({
      titulo: novo ? 'Novo som' : 'Editar som',
      ok: 'Salvar',
      corpo: `<div class="sb-editor">
          <div class="sb-linha">
            <label class="field sb-emoji"><span>Emoji</span><input type="text" name="emoji" maxlength="8" value="${esc(slot.emoji)}" autocomplete="off"></label>
            <label class="field"><span>Nome</span><input type="text" name="nome" maxlength="24" required value="${esc(slot.nome)}" autocomplete="off"></label>
          </div>
          <div class="field"><span>Atalho de teclado</span>
            <div class="sb-atalho"><kbd id="sbAtalhoTxt"></kbd>
              <button type="button" class="btn sm" id="sbGravar">Gravar atalho</button>
              <button type="button" class="btn sm ghost" id="sbSemAtalho">Sem atalho</button></div>
            <p class="small muted sb-ajuda">Dica: use Alt ou Ctrl junto (ex.: Alt+Q) para o atalho funcionar até enquanto você digita no chat.</p>
          </div>
          <label class="field"><span>Volume deste som: <b id="sbVolTxt">${Math.round(slot.volume * 100)}%</b></span>
            <input type="range" name="volume" min="0" max="1.5" step="0.05" value="${slot.volume}" class="sb-range"></label>
          <div class="field"><span>Áudio</span>
            <div class="sb-atalho">
              <button type="button" class="btn sm" id="sbTestar">${icon('vol')} Ouvir</button>
              <button type="button" class="btn sm" id="sbTrocar">Trocar áudio</button>
              ${slot.padrao && slot.proprio ? '<button type="button" class="btn sm ghost" id="sbRestaurar">Voltar ao original</button>' : ''}
            </div>
            <p class="small muted sb-ajuda" id="sbArqTxt">${slot.padrao && !slot.proprio ? 'Som padrão do Caras E Telas.' : 'Arquivo guardado neste navegador.'}</p>
          </div>
          ${slot.padrao ? '' : '<button type="button" class="btn sm danger" id="sbApagar">Apagar este som</button>'}
        </div>`,
      aoConfirmar: async (fd) => {
        const nome = String(fd.get('nome') || '').trim().slice(0, 24);
        if (!nome) throw new Error('Dê um nome para o som');
        if (atalho && mesmoAtalho(atalho, ATALHO_PARAR)) throw new Error('Alt+0 já é o atalho de "Parar sons".');
        if (atalho && mesmoAtalho(atalho, ATALHO_LANCE)) throw new Error('Alt+L já é o atalho de salvar o replay.');
        for (const [campo, nomeDoAtalho] of [['atalhoMudo', 'ligar/desligar o microfone'], ['atalhoSurdo', 'mutar a sala']]) {
          if (atalho && mesmoAtalho(atalho, VOZ.cfg[campo])) {
            VOZ.cfg = validarCfgVoz({ ...VOZ.cfg, [campo]: null });
            guardarVoz();
            toast(`O atalho ${textoAtalho(atalho)} deixou de ${nomeDoAtalho}.`, 5000);
          }
        }
        const outro = atalho && SB.slots.find((s) => s.id !== slot.id && mesmoAtalho(s.atalho, atalho));
        if (outro) {
          outro.atalho = null;
          toast(`O atalho ${textoAtalho(atalho)} saiu de "${outro.nome}".`, 5000);
        }
        if (arquivoNovo) {
          await DB.guardar(slot.id, arquivoNovo.file);
          buffers.set(slot.id, arquivoNovo.buf);
          slot.proprio = true;
        } else if (restaurar) {
          await DB.apagar(slot.id).catch(() => {});
          buffers.delete(slot.id);
          slot.proprio = false;
        }
        slot.nome = nome;
        slot.emoji = String(fd.get('emoji') || '').trim().slice(0, 8) || '🔊';
        slot.volume = Number(fd.get('volume'));
        slot.atalho = atalho;
        guardarSB();
        renderSons();
      },
    });
    const mostrarAtalho = () => { $('#sbAtalhoTxt').textContent = atalho ? textoAtalho(atalho) : 'nenhum'; };
    mostrarAtalho();
    $('#sbGravar').onclick = () => {
      $('#sbGravar').textContent = 'Aperte as teclas…';
      $('#sbGravar').classList.add('primary');
      SB.gravando = (novoAtalho, cancelou) => {
        SB.gravando = null;
        sincronizarAtalhos();
        $('#sbGravar').textContent = 'Gravar atalho';
        $('#sbGravar').classList.remove('primary');
        if (!cancelou) atalho = novoAtalho;
        mostrarAtalho();
      };
      sincronizarAtalhos();
    };
    $('#sbSemAtalho').onclick = () => { atalho = null; mostrarAtalho(); };
    $('#modalBody input[name=volume]').oninput = (e) => { $('#sbVolTxt').textContent = `${Math.round(Number(e.target.value) * 100)}%`; };
    $('#sbTestar').onclick = async () => {
      const c = audioCtx();
      try {
        const buf = arquivoNovo ? arquivoNovo.buf : restaurar ? await (await fetch(slot.arquivo)).arrayBuffer().then((d) => c.decodeAudioData(d)) : await carregarBuffer(slot);
        const f = c.createBufferSource();
        const g = c.createGain();
        g.gain.value = Number($('#modalBody input[name=volume]').value) * SB.volume;
        f.buffer = buf;
        f.connect(g).connect(c.destination);
        f.start();
      } catch (e) {
        toast(e.message);
      }
    };
    $('#sbTrocar').onclick = async () => {
      const file = await escolherArquivo();
      if (!file) return;
      try {
        arquivoNovo = { file, buf: await lerArquivoDeSom(file) };
        restaurar = false;
        $('#sbArqTxt').textContent = `Novo arquivo: ${file.name} (${arquivoNovo.buf.duration.toFixed(1)} s). Clique em Salvar.`;
      } catch (e) {
        toast(e.message, 6000);
      }
    };
    if ($('#sbRestaurar')) $('#sbRestaurar').onclick = () => { restaurar = true; arquivoNovo = null; $('#sbArqTxt').textContent = 'Vai voltar ao som original. Clique em Salvar.'; };
    if ($('#sbApagar')) $('#sbApagar').onclick = async () => {
      pararSom(slot.id);
      SB.slots = SB.slots.filter((s) => s.id !== slot.id);
      buffers.delete(slot.id);
      await DB.apagar(slot.id).catch(() => {});
      guardarSB();
      renderSons();
      $('#modal').hidden = true;
      toast(`"${slot.nome}" foi apagado.`);
    };
  }

  // Na tela de quem assiste: mostra qual som foi tocado
  function onSomTocado(m) {
    if (volumeDosEfeitos(m.uid).mudo || VOZ.surdo) return; // silenciou os sons dessa pessoa
    SOM_RECENTE.set(m.uid, { emoji: m.emoji || '🔊', nome: m.nome || 'som', ate: Date.now() + 2600 });
    renderTudo();
    setTimeout(() => { if ((SOM_RECENTE.get(m.uid)?.ate || 0) <= Date.now()) { SOM_RECENTE.delete(m.uid); renderTudo(); } }, 2700);
    const t = S.tiles.get(m.uid);
    if (!t) return;
    const chip = document.createElement('div');
    chip.className = 'sb-chip';
    chip.textContent = `${m.emoji} ${m.nome}`;
    t.el.appendChild(chip);
    setTimeout(() => chip.remove(), 2600);
  }

  function montarSons() {
    dicaSons();
    sincronizarAtalhos();
    montarPainelDeVoz();
    $('#sonsBtn').innerHTML = `${icon('vol')}<span class="rot">Sons</span>`;
    $('#sonsBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      const abrir = $('#sonsPanel').hidden;
      $('#sonsPanel').hidden = !abrir;
      $('#canetaPanel').hidden = true;
      if (abrir) fecharPainelDeVoz();
      if (abrir) {
        renderSons();
        for (const s of SB.slots) carregarBuffer(s).catch(() => {}); // deixa pronto para tocar sem atraso
      }
    });
    document.addEventListener('click', (e) => {
      if (!$('#sonsPanel').hidden && !e.target.closest('#sonsPanel, #sonsBtn, #modal')) $('#sonsPanel').hidden = true;
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !$('#sonsPanel').hidden && $('#modal').hidden) { $('#sonsPanel').hidden = true; e.preventDefault(); }
    });
    $('#sbGrade').addEventListener('click', (e) => {
      if (e.target.closest('[data-novo]')) return adicionarSom();
      const b = e.target.closest('[data-som]');
      if (!b) return;
      if (SB.editando) editarSom(b.dataset.som);
      else tocarSom(b.dataset.som, 'clique');
    });
    $('#sbVolume').addEventListener('input', (e) => {
      SB.volume = Number(e.target.value);
      $('#sbVolumePct').textContent = `${Math.round(SB.volume * 100)}%`;
      guardarSB();
    });
    $('#sbOuvir').addEventListener('change', (e) => { SB.ouvir = e.target.checked; guardarSB(); });
    $('#sbParar').addEventListener('click', pararTodos);
    $('#sbEditar').addEventListener('click', () => { SB.editando = !SB.editando; renderSons(); });
  }

  // ================= Ciclo de vida da página =================
  function sairDaPagina() {
    if (!S.token) return;
    try {
      navigator.sendBeacon('/api/leave', new Blob([JSON.stringify({ token: S.token })], { type: 'application/json' }));
    } catch { /* ok */ }
    S.token = null;
  }
  window.addEventListener('pagehide', sairDaPagina);
  // Recarregar ou fechar no meio da transmissão para tudo: pergunta antes. O programa só sabe
  // perguntar a partir da 1.4.3 (nas versões antigas isso travaria o botão de fechar).
  window.addEventListener('beforeunload', (e) => {
    if (!S.live || S.saindoDeVez) return;
    if (PROGRAMA && PROGRAMA.confirmaSaida !== true) return;
    e.preventDefault();
    e.returnValue = '';
  });
  // Recarregou (F5, falha do programa...) estando numa sala: volta para ela sozinho
  window.addEventListener('pagehide', () => {
    if (S.saindoDeVez || S.kicked || !S.sala) return;
    try { sessionStorage.setItem('telinha-volta', JSON.stringify({ sala: S.sala, transmitia: !!S.live, t: Date.now() })); } catch { /* ok */ }
  });
  window.addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      S.unseen = 0;
      document.title = MARCA;
    }
  });

  initLogin();
})();
