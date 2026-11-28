'use strict';
// Testes das regras de segurança. Rodam no GitHub antes de gerar o instalador: node teste-regras.js
const assert = require('node:assert/strict');
const R = require('./regras');

const SITE = 'https://telas-e-bocas.onrender.com';
const PASTA_WIN = 'C:\\Users\\Ana\\AppData\\Local\\Programs\\caras-e-telas\\resources\\app.asar\\telas';
const PASTA_LINUX = '/opt/caras/resources/app.asar/telas';
let n = 0;
const t = (nome, fn) => { fn(); n++; console.log(`ok  ${nome}`); };

t('site precisa ser https', () => {
  assert.equal(R.siteValido(SITE), true);
  assert.equal(R.siteValido('http://telas-e-bocas.onrender.com'), false);
  assert.equal(R.siteValido('http://localhost:3000'), false);
  assert.equal(R.siteValido('http://localhost:3000', true), true);
  assert.equal(R.siteValido('http://evil.com', true), false);
  assert.equal(R.siteValido('https://user:senha@site.com'), false);
  assert.equal(R.siteValido('javascript:alert(1)'), false);
});

t('navegação só dentro do site', () => {
  assert.equal(R.podeNavegar(`${SITE}/`, SITE), true);
  assert.equal(R.podeNavegar(`${SITE}/?convite=1#x`, SITE), true);
  assert.equal(R.podeNavegar('https://telas-e-bocas.onrender.com.evil.com/', SITE), false);
  assert.equal(R.podeNavegar('https://evil.com/?https://telas-e-bocas.onrender.com', SITE), false);
  assert.equal(R.podeNavegar('http://telas-e-bocas.onrender.com/', SITE), false);
  assert.equal(R.podeNavegar('file:///C:/Windows/system32/', SITE), false);
  assert.equal(R.podeNavegar('lixo', SITE), false);
});

t('links de fora: só http e https', () => {
  assert.equal(R.podeAbrirFora('https://youtube.com/watch?v=1'), true);
  assert.equal(R.podeAbrirFora('http://exemplo.com'), true);
  for (const ruim of ['file:///C:/Windows/System32/calc.exe', 'ms-settings:', 'javascript:alert(1)', 'smb://servidor/x', 'search-ms:query=x', 'C:\\Windows\\calc.exe', 'https://a:b@x.com']) {
    assert.equal(R.podeAbrirFora(ruim), false, ruim);
  }
});

t('lista de endereços liberados', () => {
  const ok = (u, p = PASTA_LINUX) => R.requisicaoPermitida(u, SITE, p);
  assert.equal(ok(`${SITE}/app.js`), true);
  assert.equal(ok(`${SITE}/api/events?token=x`), true);
  assert.equal(ok('wss://telas-e-bocas.onrender.com/x'), true);
  assert.equal(ok('ws://telas-e-bocas.onrender.com/x'), false);
  assert.equal(ok('https://fonts.googleapis.com/css2?family=Figtree'), true);
  assert.equal(ok('https://fonts.gstatic.com/s/figtree/v1/a.woff2'), true);
  assert.equal(ok('http://fonts.gstatic.com/a.woff2'), false);
  assert.equal(ok('https://evil.com/x.js'), false);
  assert.equal(ok('https://fonts.gstatic.com.evil.com/x'), false);
  assert.equal(ok('data:image/png;base64,AAAA'), true);
  assert.equal(ok('blob:https://telas-e-bocas.onrender.com/123'), true);
  assert.equal(ok('file:///opt/caras/resources/app.asar/telas/seletor.html'), true);
  assert.equal(ok('file:///opt/caras/resources/app.asar/telas/../main.js'), false);
  assert.equal(ok('file:///opt/caras/resources/app.asar/telas/%2e%2e/main.js'), false);
  assert.equal(ok('file:///etc/passwd'), false);
  assert.equal(ok('file:///opt/caras/resources/app.asar/telasX/a.html'), false);
  assert.equal(ok('file:///opt/caras/resources/app.asar/telas/a.html', null), false);
  assert.equal(ok('chrome://settings'), false);
});

t('player do YouTube do DJ (1.4.9)', () => {
  const ok = (u, q) => R.requisicaoPermitida(u, SITE, PASTA_LINUX, q);
  assert.equal(ok('https://www.youtube.com/iframe_api'), true);
  assert.equal(ok('https://www.youtube.com/s/player/abc/www-widgetapi.vflset/www-widgetapi.js'), true);
  assert.equal(ok('https://www.youtube-nocookie.com/embed/aaaaaaaaaaa?enablejsapi=1'), true);
  assert.equal(ok('https://i.ytimg.com/vi/aaaaaaaaaaa/hqdefault.jpg'), true);
  assert.equal(ok('https://rr3---sn-abc.googlevideo.com/videoplayback?x=1'), true);
  assert.equal(ok('http://www.youtube.com/iframe_api'), false);
  assert.equal(ok('https://youtube.com.evil.com/x.js'), false);
  assert.equal(ok('https://evilyoutube.com/x.js'), false);
  // de dentro do quadro do YouTube, o que o player precisar
  assert.equal(ok('https://jnn-pa.googleapis.com/x', 'https://www.youtube-nocookie.com/embed/aaaaaaaaaaa'), true);
  assert.equal(ok('https://jnn-pa.googleapis.com/x', `${SITE}/`), false);
  assert.equal(ok('https://jnn-pa.googleapis.com/x', 'https://evil.com/'), false);
  assert.equal(ok('http://jnn-pa.googleapis.com/x', 'https://www.youtube.com/embed/x'), false);
  assert.equal(R.podeIncorporar('https://www.youtube-nocookie.com/embed/aaaaaaaaaaa'), true);
  assert.equal(R.podeIncorporar('https://consent.youtube.com/m?x'), true);
  assert.equal(R.podeIncorporar('https://evil.com/embed/x'), false);
  assert.equal(R.podeIncorporar('javascript:alert(1)'), false);
});

t('lista de endereços no Windows', () => {
  const plataforma = Object.getOwnPropertyDescriptor(process, 'platform');
  Object.defineProperty(process, 'platform', { value: 'win32' });
  try {
    const ok = (u) => R.requisicaoPermitida(u, SITE, PASTA_WIN);
    assert.equal(ok('file:///C:/Users/Ana/AppData/Local/Programs/caras-e-telas/resources/app.asar/telas/carregando.html'), true);
    assert.equal(ok('file:///c:/users/ana/appdata/local/programs/caras-e-telas/resources/app.asar/telas/logo.svg'), true);
    assert.equal(ok('file:///C:/Users/Ana/Documents/segredo.txt'), false);
    assert.equal(ok('file:///C:/Users/Ana/AppData/Local/Programs/caras-e-telas/resources/app.asar/telas/..%5C..%5Cmain.js'), false);
  } finally {
    Object.defineProperty(process, 'platform', plataforma);
  }
});

t('atalhos globais: conversão de teclas', () => {
  assert.equal(R.aceleradorDe({ code: 'Digit1', alt: true }), 'Alt+1');
  assert.equal(R.aceleradorDe({ code: 'KeyK', ctrl: true, shift: true }), 'Control+Shift+K');
  assert.equal(R.aceleradorDe({ code: 'Numpad7', ctrl: true, alt: true }), 'Control+Alt+num7');
  assert.equal(R.aceleradorDe({ code: 'F8' }), 'F8');
  assert.equal(R.aceleradorDe({ code: 'F13', shift: true }), 'Shift+F13');
  assert.equal(R.aceleradorDe({ code: 'ArrowUp', alt: true }), 'Alt+Up');
  assert.equal(R.aceleradorDe({ code: 'NumpadAdd', alt: true }), 'Alt+numadd');
});

t('atalhos globais: o que fica só dentro do programa', () => {
  assert.equal(R.aceleradorDe({ code: 'KeyA' }), null); // atrapalharia a digitação em todo o Windows
  assert.equal(R.aceleradorDe({ code: 'KeyA', shift: true }), null);
  assert.equal(R.aceleradorDe({ code: 'Digit1', meta: true }), null);
  assert.equal(R.aceleradorDe({ code: 'Semicolon', alt: true }), null); // muda de lugar conforme o teclado
  assert.equal(R.aceleradorDe({ code: 'F25' }), null);
  assert.equal(R.aceleradorDe({ code: 'Digit1+Alt', alt: true }), null);
  assert.equal(R.aceleradorDe(null), null);
});

t('atalhos globais: lista vinda da página', () => {
  const v = R.validarAtalhos([
    { id: 'p-trombone', code: 'Digit1', alt: true },
    { id: 'p-risada', code: 'Digit1', alt: true }, // repetido
    { id: 'c-123', code: 'KeyQ' }, // sem modificador
    { id: '../x', code: 'Digit2', alt: true }, // id estranho
    { id: 'parar', code: 'Digit0', alt: 'sim' }, // alt não booleano
    { id: 'parar', code: 'Digit0', alt: true },
    'lixo',
  ]);
  assert.deepEqual(v, [{ id: 'p-trombone', acc: 'Alt+1' }, { id: 'parar', acc: 'Alt+0' }]);
  assert.deepEqual(R.validarAtalhos('x'), []);
  assert.equal(R.validarAtalhos(Array.from({ length: 500 }, (_, i) => ({ id: `c-${i}`, code: `F${(i % 24) + 1}` }))).length, 24);
});

t('tema das telas do programa: só cores puras', () => {
  const v = R.validarTema({
    escuro: true,
    vars: {
      '--p2': 'hsl(205.1, 77%, 49.4%)',
      '--ceu': '#0b1626',
      '--realce': 'rgba(255, 255, 255, .14)',
      '--pop-1': 'hsla(205, 40%, 16%, 0.97)',
      '--p1': 'red; } body { background: url(https://evil.com/x) } :root {',
      '--p3': 'url(https://evil.com)',
      '--texto': 'expression(alert(1))',
      '--nao-existe': '#fff',
      'color': '#000',
      '--suave': 'hsl(1, 2%, 3%) !important',
    },
  });
  assert.deepEqual(v, { escuro: true, vars: { '--p2': 'hsl(205.1, 77%, 49.4%)', '--ceu': '#0b1626', '--realce': 'rgba(255, 255, 255, .14)', '--pop-1': 'hsla(205, 40%, 16%, 0.97)' } });
  const css = R.cssDoTema({ escuro: false, vars: { '--p2': '#1d93df', '--p1': '#fff;}*{display:none' } });
  assert.equal(css, 'html:root { --p2: #1d93df; color-scheme: light; }');
  assert.equal(R.cssDoTema(null), '');
  assert.equal(R.validarTema('x'), null);
});

t('apertar-para-falar: só uma tecla conhecida, com argumentos seguros', () => {
  assert.deepEqual(R.teclaDoPtt({ code: 'KeyV' }), { scan: 0x2f, ctrl: false, alt: false, shift: false });
  assert.deepEqual(R.argumentosDoPtt(R.teclaDoPtt({ code: 'KeyV', ctrl: true })), ['--segurar', '--scan', '47', '--ctrl']);
  assert.deepEqual(R.argumentosDoPtt(R.teclaDoPtt({ code: 'F13' })), ['--segurar', '--vk', '124']);
  assert.deepEqual(R.argumentosDoPtt(R.teclaDoPtt({ code: 'MouseForward', shift: true })), ['--segurar', '--vk', '6']);
  assert.deepEqual(R.argumentosDoPtt(R.teclaDoPtt({ code: 'ControlLeft', ctrl: true, alt: 1 })), ['--segurar', '--vk', '162']);
  assert.deepEqual(R.teclaDoPtt({ code: 'Numpad0' }), { vk: 0x60, ctrl: false, alt: false, shift: false });
  assert.deepEqual(R.teclaDoPtt({ code: 'IntlRo', alt: true }), { scan: 0x73, ctrl: false, alt: true, shift: false });
  for (const ruim of [null, 'KeyV', {}, { code: 'MetaLeft' }, { code: 'Escape' }, { code: '__proto__' }, { code: 'toString' }, { code: 'KeyV --capturar 4' }, { code: 7 }]) {
    assert.equal(R.teclaDoPtt(ruim), null, JSON.stringify(ruim));
  }
});

t('caneta: só traços bem formados chegam à camada por cima da tela', () => {
  const ok = R.validarTraco({ tr: 'ab12cd', c: 2, p: [[0.1, 0.2], [1.4, -3]], fim: true, nome: 'Beto\u0007<b>', extra: 1 });
  assert.deepEqual(ok, { tr: 'ab12cd', c: 2, p: [[0.1, 0.2], [1, 0]], fim: true, nome: 'Beto<b>' });
  for (const ruim of [null, 'x', { tr: 'AB12', c: 0, p: [[0, 0]] }, { tr: 'ab12', c: 5, p: [[0, 0]] }, { tr: 'ab12', c: 0, p: [] },
    { tr: 'ab12', c: 0, p: Array.from({ length: 65 }, () => [0, 0]) }, { tr: 'ab12', c: 0, p: [[0, NaN]] }, { tr: 'ab12', c: 0, p: [['1', 0]] },
    { tr: 'ab12', c: 1.5, p: [[0, 0]] }, { tr: '../x', c: 0, p: [[0, 0]] }]) {
    assert.equal(R.validarTraco(ruim), null, JSON.stringify(ruim));
  }
  assert.deepEqual(R.fonteDaCaneta({ id: 'screen:1:0', display_id: '2528732444' }), { tipo: 'tela', displayId: '2528732444' });
  assert.deepEqual(R.fonteDaCaneta({ id: 'window:132456:0' }), { tipo: 'janela', hwnd: 132456 });
  assert.equal(R.fonteDaCaneta({ id: 'window:0:0' }), null);
  assert.equal(R.fonteDaCaneta({ id: 'window:99999999999:0' }), null);
  assert.equal(R.fonteDaCaneta({ id: 'web-contents-media-stream:1' }), null);
});

t('transmissão que caiu: só pega de volta a mesma tela ou janela', () => {
  const lista = [
    { id: 'screen:0:0', name: 'Tela 1', display_id: '111' },
    { id: 'screen:1:0', name: 'Tela 2', display_id: '222' },
    { id: 'window:500:0', name: 'GTA: San Andreas' },
    { id: 'window:600:0', name: 'Bloco de notas' },
    { id: 'window:700:0', name: 'Sem título' },
    { id: 'window:701:0', name: 'Sem título' },
  ];
  assert.equal(R.acharMesmaFonte(lista, { id: 'window:500:0', nome: 'GTA: San Andreas' }).como, 'mesma fonte');
  const recriada = R.acharMesmaFonte(lista, { id: 'window:400:0', nome: 'GTA: San Andreas' });
  assert.equal(recriada.fonte.id, 'window:500:0');
  assert.equal(recriada.como, 'janela com o mesmo nome');
  assert.equal(R.acharMesmaFonte(lista, { id: 'window:400:0', nome: 'Sem título' }), null, 'duas janelas com o mesmo nome');
  assert.equal(R.acharMesmaFonte(lista, { id: 'window:400:0', nome: 'Jogo fechado' }), null);
  assert.equal(R.acharMesmaFonte(lista, { id: 'window:400:0', nome: '' }), null);
  assert.equal(R.acharMesmaFonte(lista, { id: 'screen:5:0', tela: '222' }).fonte.id, 'screen:1:0');
  assert.equal(R.acharMesmaFonte(lista, { id: 'screen:5:0', tela: '999' }), null);
  assert.equal(R.acharMesmaFonte(lista, { id: 'screen:5:0', nome: 'Tela 2' }), null, 'tela não vale pelo nome');
  assert.equal(R.acharMesmaFonte(lista, null), null);
  assert.equal(R.acharMesmaFonte(null, { id: 'screen:0:0' }), null);
  assert.deepEqual(R.formatosDosPerfis([{ profile: 1 }, { profile: 3 }, { profile: 12 }, { profile: 24 }]), ['H.264', 'VP9', 'AV1']);
  assert.deepEqual(R.formatosDosPerfis([{ profile: 'H264PROFILE_MAIN' }, { profile: 'VP8PROFILE_ANY' }]), ['H.264', 'VP8']);
  assert.deepEqual(R.formatosDosPerfis(null), []);
});

t('aviso por cima do jogo: só o que a página pode mandar', () => {
  assert.deepEqual(R.validarAviso({ tipo: 'entrada', nome: 'Beto', cor: '#ff6b81', texto: 'entrou na Sala 1' }),
    { tipo: 'entrada', nome: 'Beto', cor: '#ff6b81', texto: 'entrou na Sala 1', piscar: false });
  assert.equal(R.validarAviso({ tipo: 'outro', nome: 'Beto' }), null);
  assert.equal(R.validarAviso({ tipo: 'entrada', nome: '   ' }), null);
  assert.equal(R.validarAviso(null), null);
  assert.equal(R.validarAviso('entrada'), null);
  const x = R.validarAviso({ tipo: 'mencao', nome: 'A\u0000na'.repeat(20), cor: 'red; background:url(x)', texto: 'oi\n\n'.repeat(100), piscar: true });
  assert.equal(x.nome.length, 32);
  assert.equal(x.cor, '#3db3f0');
  assert.ok(x.texto.length <= 140 && !x.texto.includes('\n'));
  assert.equal(x.piscar, true);
});

t('jogando agora: reconhece o jogo pelo caminho e ignora o que não é jogo', () => {
  const p = (caminho) => ({ exe: caminho.split('\\').pop(), caminho });
  assert.equal(R.jogoAtual([p('C:\\Riot Games\\VALORANT\\live\\ShooterGame\\Binaries\\Win64\\VALORANT-Win64-Shipping.exe')]), 'VALORANT');
  assert.equal(R.jogoAtual([p('D:\\SteamLibrary\\steamapps\\common\\Hollow Knight\\hollow_knight.exe')]), 'Hollow Knight');
  assert.equal(R.jogoAtual([p('C:\\Program Files\\Epic Games\\Satisfactory\\FactoryGame.exe')]), 'Satisfactory');
  assert.equal(R.jogoAtual([p('C:\\Program Files (x86)\\Steam\\steamapps\\common\\wallpaper_engine\\wallpaper64.exe')]), null);
  assert.equal(R.jogoAtual([p('C:\\Riot Games\\Riot Client\\RiotClientServices.exe')]), null);
  assert.equal(R.jogoAtual([p('D:\\SteamLibrary\\steamapps\\common\\Some Game\\UnityCrashHandler64.exe')]), null);
  assert.equal(R.jogoAtual([p('C:\\Users\\x\\AppData\\Roaming\\.minecraft\\runtime\\java-runtime-gamma\\bin\\javaw.exe')]), 'Minecraft');
  assert.equal(R.jogoAtual([p('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'), p('C:\\Windows\\notepad.exe')]), null);
  assert.equal(R.jogoAtual([p('C:\\Program Files\\Google\\Chrome\\chrome.exe'), p('C:\\Games\\GTA5.exe')]), 'GTA V');
  assert.equal(R.jogoAtual(null), null);
  assert.equal(R.jogoAtual([{ exe: 42, caminho: null }]), null);
});

t('lances: só grava vídeo de verdade, com nome que o Windows aceita', () => {
  const quando = new Date(2026, 10, 27, 21, 5, 9);
  const mp4 = new Uint8Array(64); mp4.set([0, 0, 0, 32, 0x66, 0x74, 0x79, 0x70]);
  const webm = new Uint8Array(64); webm.set([0x1a, 0x45, 0xdf, 0xa3]);
  const a = R.validarLance({ dados: mp4, quem: 'Ana', tipo: 'video/mp4;codecs=avc1,mp4a.40.2' }, quando);
  assert.equal(a.ext, 'mp4');
  assert.equal(a.base, 'Lance de Ana 2026-11-27 21-05-09');
  assert.equal(a.dados.length, 64);
  assert.equal(R.validarLance({ dados: webm.buffer, quem: 'Beto', tipo: 'video/webm;codecs=vp9,opus' }, quando).ext, 'webm');
  assert.equal(R.validarLance({ dados: webm, quem: 'x', tipo: 'video/mp4' }), null); // tipo não bate com o arquivo
  assert.equal(R.validarLance({ dados: mp4, quem: 'x', tipo: 'text/html' }), null);
  assert.equal(R.validarLance({ dados: 'ftyp', quem: 'x', tipo: 'video/mp4' }), null);
  assert.equal(R.validarLance({ dados: new Uint8Array(8), quem: 'x', tipo: 'video/mp4' }), null);
  assert.equal(R.validarLance(null), null);
  assert.equal(R.nomeDoLance('..\\..\\Win<dows>:/*?|"', quando), 'Lance de .. .. Win dows 2026-11-27 21-05-09');
  assert.equal(R.nomeDoLance('Ana. . ', quando), 'Lance de Ana 2026-11-27 21-05-09');
  assert.equal(R.nomeDoLance('', quando), 'Lance de transmissão 2026-11-27 21-05-09');
  assert.ok(!/[<>:"/\\|?*]/.test(R.nomeDoLance('a/b\\c:d', quando)));
});

t('jogatina: o que o jogador 2 manda vira comando, e só o que foi permitido', () => {
  const tudo = { controle: true, teclado: true, mouse: true };
  const e = R.novoEstadoCoop();
  assert.equal(R.linhaDeCoop({ t: 'k', c: 'KeyW', d: 1 }, tudo, e), 'k 17 0 1');
  assert.equal(R.linhaDeCoop({ t: 'k', c: 'ArrowUp', d: 0 }, tudo, e), 'k 72 1 0');
  assert.equal(R.linhaDeCoop({ t: 'k', c: 'Space', d: 1 }, tudo, e), 'k 57 0 1');
  assert.equal(R.linhaDeCoop({ t: 'k', c: 'MetaLeft', d: 1 }, tudo, e), null); // tecla Windows
  assert.equal(R.linhaDeCoop({ t: 'k', c: 'PrintScreen', d: 1 }, tudo, e), null);
  assert.equal(R.linhaDeCoop({ t: 'k', c: 'AltLeft', d: 1 }, tudo, e), 'k 56 0 1');
  assert.equal(R.linhaDeCoop({ t: 'k', c: 'Tab', d: 1 }, tudo, e), null); // Alt+Tab
  assert.equal(R.linhaDeCoop({ t: 'k', c: 'F4', d: 1 }, tudo, e), null); // Alt+F4
  assert.equal(R.linhaDeCoop({ t: 'k', c: 'AltLeft', d: 0 }, tudo, e), 'k 56 0 0');
  assert.equal(R.linhaDeCoop({ t: 'k', c: 'Tab', d: 1 }, tudo, e), 'k 15 0 1'); // sem Alt, Tab passa
  R.linhaDeCoop({ t: 'k', c: 'ControlLeft', d: 1 }, tudo, e);
  assert.equal(R.linhaDeCoop({ t: 'k', c: 'Escape', d: 1 }, tudo, e), null); // Ctrl+Esc
  assert.equal(R.linhaDeCoop({ t: 'ma', x: 0.5, y: 1 }, tudo, e), 'ma 32768 65535');
  assert.equal(R.linhaDeCoop({ t: 'ma', x: 2, y: -1 }, tudo, e), 'ma 65535 0');
  assert.equal(R.linhaDeCoop({ t: 'ma', x: 'a', y: 0 }, tudo, e), null);
  assert.equal(R.linhaDeCoop({ t: 'mr', dx: 5000, dy: -3 }, tudo, e), 'mr 2000 -3');
  assert.equal(R.linhaDeCoop({ t: 'mb', b: 1, d: 1 }, tudo, e), 'mb 1 1');
  assert.equal(R.linhaDeCoop({ t: 'mb', b: 9, d: 1 }, tudo, e), null);
  assert.equal(R.linhaDeCoop({ t: 'mw', y: -120 }, tudo, e), 'mw -120 0');
  assert.equal(R.linhaDeCoop({ t: 'gp', b: 0x1000 | 0x0400, lt: 0, rt: 255, lx: 40000, ly: -100, rx: 0, ry: 0 }, tudo, e), 'p 4096 0 255 32767 -100 0 0'); // sem o botão guia
  assert.equal(R.linhaDeCoop({ t: 'gp', b: 1, lt: 0, rt: 0, lx: 0, ly: 0, rx: 0 }, tudo, e), null);
  const soControle = R.permissoesCoop({ controle: true, teclado: 'sim', mouse: 1 });
  assert.deepEqual(soControle, { controle: true, teclado: false, mouse: false });
  assert.equal(R.linhaDeCoop({ t: 'k', c: 'KeyW', d: 1 }, soControle, e), null);
  assert.equal(R.linhaDeCoop({ t: 'ma', x: 0.5, y: 0.5 }, soControle, e), null);
  assert.equal(R.linhaDeCoop({ t: 'solta' }, soControle, e), 'solta');
  assert.equal(R.linhaDeCoop(null, tudo, e), null);
  assert.equal(R.TECLAS_COOP.KeyA[0], 0x1e);
  assert.equal(R.TECLAS_COOP.KeyZ[0], 0x2c);
  assert.equal(R.TECLAS_COOP.F10[0], 0x44);
  assert.equal(R.TECLAS_COOP.Digit0[0], 0x0b);
});

t('todo arquivo que o programa usa vai junto no instalador', () => {
  const fs = require('node:fs');
  const arquivos = require('./package.json').build.files;
  for (const f of ['main.js', 'preload.js', 'coop.js', 'ajudante.js', 'regras.js']) {
    const codigo = fs.readFileSync(`${__dirname}/${f}`, 'utf8');
    for (const [, nome] of codigo.matchAll(/require\('\.\/([^']+)'\)/g)) {
      const arq = nome.endsWith('.js') ? nome : `${nome}.js`;
      assert.ok(arquivos.includes(arq), `${arq} (usado em ${f}) não está em build.files`);
    }
  }
});

console.log(`\n${n} grupos de testes passaram.`);
