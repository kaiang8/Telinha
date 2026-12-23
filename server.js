'use strict';
/*
 * Caras E Telas — servidor estilo Discord para conversar e compartilhar a tela com os amigos.
 * Zero dependências: só precisa do Node.js 18 ou mais novo.
 *
 * O vídeo vai direto de um navegador para o outro (WebRTC). Este servidor só
 * cuida do chat, da lista de quem está online, da moderação (admin) e da
 * "apresentação" entre os navegadores.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');
const dns = require('dns').promises;
const net = require('net');

// ---------- Configuração (variáveis de ambiente) ----------
const PORT = Number(process.env.PORT) || 3000;
// Tira espaços e aspas que às vezes vêm junto ao colar a senha no painel da hospedagem
const limparEnv = (v) => String(v || '').trim().replace(/^(["'])(.*)\1$/, '$2').trim();
const SENHA_ENV = limparEnv(process.env.SENHA);
const ADMIN_SENHA_ENV = limparEnv(process.env.ADMIN_SENHA);
const NOME_ENV = (process.env.NOME_SERVIDOR || 'Caras E Telas').slice(0, 40);
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data.json');
const UPSTASH_URL = (process.env.UPSTASH_REDIS_REST_URL || '').trim().replace(/\/+$/, '');
const UPSTASH_TOKEN = (process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
const USA_UPSTASH = !!(UPSTASH_URL && UPSTASH_TOKEN);
const CHAVE_UPSTASH = process.env.UPSTASH_CHAVE || 'telinha:dados';
const PUBLIC_DIR = path.join(__dirname, 'public');
const MAX_CANAIS = 40;
const MAX_BODY = 64 * 1024;

const iceServers = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
if (process.env.TURN_URL) {
  iceServers.push({
    urls: process.env.TURN_URL.split(',').map((s) => s.trim()).filter(Boolean),
    username: process.env.TURN_USUARIO || '',
    credential: process.env.TURN_SENHA || '',
  });
}
// ---------- TURN da Cloudflare, com trava de uso ----------
// Para quem está em rede que bloqueia a conexão direta (4G/5G, CGNAT...). A Cloudflare não tem como
// travar o gasto do TURN, então a trava é aqui:
//  1) a cada 5 min o servidor pergunta à Cloudflare quanto foi usado (por dia e por pessoa) e, se os
//     últimos 31 dias passarem do limite (TURN_LIMITE_GB, padrão 700 GB; o grátis é 1.000 GB/mês),
//     para de dar senhas e cancela as que estão valendo. Se não conseguir perguntar, também para;
//  2) cada pessoa recebe a própria senha, marcada com o id dela, que vale só 40 min e é renovada
//     enquanto ela está no site (a Cloudflare troca a senha sem derrubar a conexão). Quem sai, ou é
//     banido/expulso (aí a senha é cancelada na hora), fica sem;
//  3) um admin pode desligar tudo na hora pelo painel.
// Sem as quatro variáveis no Render, o TURN da Cloudflare fica desligado e nada muda.
const CF = {
  turnId: (process.env.CLOUDFLARE_TURN_ID || '').trim(),
  turnToken: (process.env.CLOUDFLARE_TURN_TOKEN || '').trim(),
  conta: (process.env.CLOUDFLARE_CONTA_ID || '').trim(),
  tokenUso: (process.env.CLOUDFLARE_TOKEN_USO || '').trim(),
  apiTurn: (process.env.CLOUDFLARE_TURN_API || 'https://rtc.live.cloudflare.com/v1').replace(/\/+$/, ''),
  api: (process.env.CLOUDFLARE_API || 'https://api.cloudflare.com/client/v4').replace(/\/+$/, ''),
  // repetidor (SFU): o App ID e o App Secret da aplicação "Serverless SFU" (Realtime) da Cloudflare
  sfuId: (process.env.CLOUDFLARE_SFU_ID || '').trim(),
  sfuToken: (process.env.CLOUDFLARE_SFU_TOKEN || '').trim(),
  apiSfu: (process.env.CLOUDFLARE_SFU_API || 'https://rtc.live.cloudflare.com/v1').replace(/\/+$/, ''),
};
const TURN_LIMITE_GB = Math.min(950, Math.max(1, Number(process.env.TURN_LIMITE_GB) || 700));
const TURN_TTL_S = Math.max(5, Number(process.env.TURN_TTL_S) || 40 * 60); // (TURN_TTL_S e TURN_CONFERIR_MS: só para testes)
const TURN_CONFERIR_MS = Math.max(1000, Number(process.env.TURN_CONFERIR_MS) || 5 * 60e3);
const VARS_TURN = { CLOUDFLARE_TURN_ID: CF.turnId, CLOUDFLARE_TURN_TOKEN: CF.turnToken, CLOUDFLARE_CONTA_ID: CF.conta, CLOUDFLARE_TOKEN_USO: CF.tokenUso };
const TURN = {
  senhas: new Map(), // pid -> { servidores, username, ate } (a senha atual de cada pessoa)
  emitidas: [], // { pid, username, ate }: todas que ainda valem (para poder cancelar)
  gerando: new Map(),
  conferido: 0,
  erro: '',
  chave: null, // null: ainda não testou; '' : a chave do TURN funcionou; texto: o erro
};
const turnUsado = () => Object.values(VARS_TURN).some(Boolean);
const turnFaltando = () => Object.entries(VARS_TURN).filter(([, v]) => !v).map(([k]) => k);
const diaUTC = (atras) => new Date(Date.now() - atras * 864e5).toISOString().slice(0, 10);
function usoTurn31() {
  const desde = diaUTC(30);
  let total = 0;
  const porPessoa = {};
  for (const [d, x] of Object.entries(USO_TURN.dados.dias || {})) {
    if (d < desde) continue;
    total += x.total || 0;
    for (const [pid, b] of Object.entries(x.porPessoa || {})) porPessoa[pid] = (porPessoa[pid] || 0) + b;
  }
  return { total, porPessoa };
}
// o repetidor gasta da mesma cota grátis do TURN: a trava olha os dois somados
function usoSfu31() {
  const desde = diaUTC(30);
  let total = 0;
  for (const [d, b] of Object.entries(USO_TURN.dados.sfu || {})) if (d >= desde) total += Number(b) || 0;
  return total;
}
const usoTotal31 = () => usoTurn31().total + usoSfu31();
function motivoTurnParado() {
  if (!turnUsado()) return 'não configurado';
  if (turnFaltando().length) return `faltam no Render: ${turnFaltando().join(', ')}`;
  if (!/^[0-9a-f]{32}$/i.test(CF.conta)) return 'CLOUDFLARE_CONTA_ID não parece um ID de conta (32 letras e números)';
  if (USO_TURN.dados.desligado) return 'desligado por um admin';
  if (!USO_TURN.ok) return 'não consegui ler o histórico de uso guardado';
  if (Date.now() - TURN.conferido > 15 * 60e3) return TURN.erro || 'conferindo o uso na Cloudflare…';
  if (usoTotal31() >= TURN_LIMITE_GB * 1e9) return `chegou no limite de ${TURN_LIMITE_GB} GB nos últimos 31 dias (TURN e repetidor somados)`;
  if (TURN.chave === null) return 'testando a chave do TURN…';
  if (TURN.chave) return `a chave do TURN não funcionou (${TURN.chave}); confira CLOUDFLARE_TURN_ID e CLOUDFLARE_TURN_TOKEN`;
  return '';
}
const turnLiberado = () => !motivoTurnParado();
function iceDe(u) {
  const s = u?.pid && TURN.senhas.get(u.pid);
  return [...iceServers, ...(s && s.ate > Date.now() && turnLiberado() ? s.servidores : [])];
}
async function chamarCloudflare(url, token, corpo) {
  const r = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
    signal: AbortSignal.timeout(15000),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`HTTP ${r.status}${j?.errors?.[0]?.message ? `: ${j.errors[0].message}` : j?.error ? `: ${j.error}` : ''}`);
  return j;
}
// senha da pessoa, válida por pelo menos metade do tempo (gera uma nova se precisar)
function senhaTurnDe(pid) {
  const atual = TURN.senhas.get(pid);
  if (atual && atual.ate - Date.now() > (TURN_TTL_S * 1000) / 2) return Promise.resolve(atual);
  if (TURN.gerando.has(pid)) return TURN.gerando.get(pid);
  const p = (async () => {
    const j = await chamarCloudflare(`${CF.apiTurn}/turn/keys/${encodeURIComponent(CF.turnId)}/credentials/generate`, CF.turnToken, { ttl: TURN_TTL_S, customIdentifier: pid });
    // só os de TURN (os de STUN já estão na lista), e sem a porta 53, que os navegadores bloqueiam
    const servidores = [].concat(j.iceServers || []).filter((x) => x && x.username && x.credential).map((x) => ({
      urls: [].concat(x.urls).filter((u) => typeof u === 'string' && /^turns?:/.test(u) && !/:53(\?|$)/.test(u)),
      username: String(x.username), credential: String(x.credential),
    })).filter((x) => x.urls.length);
    if (!servidores.length) throw new Error('a resposta não trouxe servidores TURN');
    const nova = { servidores, username: servidores[0].username, ate: Date.now() + TURN_TTL_S * 1000 };
    if (!turnLiberado()) { revogarTurn(nova.username); throw new Error('TURN parado'); }
    TURN.senhas.set(pid, nova);
    TURN.emitidas.push({ pid, username: nova.username, ate: nova.ate });
    return nova;
  })().finally(() => TURN.gerando.delete(pid));
  TURN.gerando.set(pid, p);
  return p;
}
function revogarTurn(username) {
  const url = `${CF.apiTurn}/turn/keys/${encodeURIComponent(CF.turnId)}/credentials/${encodeURIComponent(username)}/revoke`;
  chamarCloudflare(url, CF.turnToken).catch((e) => console.warn('  TURN: não consegui cancelar uma senha:', e.message));
}
const sessoesDe = (pid) => [...users.values()].filter((x) => x.pid === pid && x.joined && !x.kicked);
// cancela as senhas (de uma pessoa, ou de todo mundo) e avisa os navegadores
function cortarTurn(pid = null) {
  const agora = Date.now();
  TURN.emitidas = TURN.emitidas.filter((e) => e.ate > agora);
  for (const e of TURN.emitidas.filter((x) => !pid || x.pid === pid)) revogarTurn(e.username);
  TURN.emitidas = TURN.emitidas.filter((x) => pid && x.pid !== pid);
  for (const id of pid ? [pid] : [...TURN.senhas.keys()]) {
    TURN.senhas.delete(id);
    for (const x of sessoesDe(id)) enviar(x, { type: 'ice', iceServers: iceDe(x) });
  }
}
// dá (ou renova) a senha de quem está online
async function distribuirTurn(pids) {
  if (!turnLiberado()) return;
  for (const pid of new Set(pids)) {
    const antes = TURN.senhas.get(pid)?.username;
    try {
      const s = await senhaTurnDe(pid);
      if (s.username !== antes) for (const x of sessoesDe(pid)) enviar(x, { type: 'ice', iceServers: iceDe(x) });
    } catch (e) {
      if (e.message !== 'TURN parado') console.warn('  TURN: não consegui gerar a senha:', e.message);
    }
  }
}
// ---------- Repetidor (SFU da Cloudflare), com a mesma trava ----------
// Quem transmite para 2 ou mais pessoas manda o vídeo uma vez só para a Cloudflare, que repassa.
// Fica desligado até um admin ligar no painel. Para quando: falta variável, a chave não funciona,
// o uso não foi conferido nos últimos 15 min, ou TURN + repetidor passam da trava (31 dias).
// Os navegadores nunca veem a chave: o servidor faz as chamadas e só repassa as descrições.
const SFU = { conferido: 0, erro: '', chave: null, pubs: new Map(), sessoes: new Map() };
const VARS_SFU = { CLOUDFLARE_SFU_ID: CF.sfuId, CLOUDFLARE_SFU_TOKEN: CF.sfuToken, CLOUDFLARE_CONTA_ID: CF.conta, CLOUDFLARE_TOKEN_USO: CF.tokenUso };
const sfuUsado = () => !!(CF.sfuId || CF.sfuToken);
const sfuFaltando = () => Object.entries(VARS_SFU).filter(([, v]) => !v).map(([k]) => k);
function motivoSfuParado() {
  if (!sfuUsado()) return 'não configurado';
  if (sfuFaltando().length) return `faltam no Render: ${sfuFaltando().join(', ')}`;
  if (!/^[0-9a-f]{32}$/i.test(CF.conta)) return 'CLOUDFLARE_CONTA_ID não parece um ID de conta (32 letras e números)';
  if (USO_TURN.dados.sfuLigado !== true) return 'desligado (um admin liga no painel)';
  if (!USO_TURN.ok) return 'não consegui ler o histórico de uso guardado';
  if (Date.now() - SFU.conferido > 15 * 60e3) return SFU.erro || 'conferindo o uso na Cloudflare…';
  if (usoTotal31() >= TURN_LIMITE_GB * 1e9) return `chegou no limite de ${TURN_LIMITE_GB} GB nos últimos 31 dias (TURN e repetidor somados)`;
  if (SFU.chave === null) return 'testando a chave do repetidor…';
  if (SFU.chave) return `a chave do repetidor não funcionou (${SFU.chave}); confira CLOUDFLARE_SFU_ID e CLOUDFLARE_SFU_TOKEN`;
  return '';
}
const sfuLiberado = () => !motivoSfuParado();
async function chamarSfu(metodo, caminho, corpo) {
  const r = await fetch(`${CF.apiSfu}/apps/${encodeURIComponent(CF.sfuId)}${caminho}`, {
    method: metodo,
    headers: { Authorization: `Bearer ${CF.sfuToken}`, 'Content-Type': 'application/json' },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
    signal: AbortSignal.timeout(15000),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`HTTP ${r.status}${j?.errorDescription ? `: ${j.errorDescription}` : ''}`);
  if (j?.errorCode) throw new Error(j.errorDescription || j.errorCode);
  return j;
}
async function usoSfuDoDia(dia) {
  const q = `query { viewer { accounts(filter: { accountTag: "${CF.conta}" }) { callsUsageAdaptiveGroups(filter: { date_geq: "${dia}", date_leq: "${dia}" }, limit: 100) { sum { egressBytes } } } } }`;
  const j = await chamarCloudflare(`${CF.api}/graphql`, CF.tokenUso, { query: q });
  if (j.errors?.length) throw new Error(j.errors[0].message || 'erro na consulta');
  const grupos = j.data?.viewer?.accounts?.[0]?.callsUsageAdaptiveGroups;
  if (!Array.isArray(grupos)) throw new Error('a Cloudflare não devolveu o uso do repetidor');
  return grupos.reduce((t, g) => t + (Number(g?.sum?.egressBytes) || 0), 0);
}
async function conferirSfu() {
  if (!sfuUsado() || sfuFaltando().length || !/^[0-9a-f]{32}$/i.test(CF.conta)) return;
  const dias = [diaUTC(0), diaUTC(1)];
  USO_TURN.dados.sfu ||= {};
  for (let i = 2; i < 31; i++) if (USO_TURN.dados.sfu[diaUTC(i)] === undefined) dias.push(diaUTC(i));
  try {
    for (const d of dias) USO_TURN.dados.sfu[d] = await usoSfuDoDia(d);
    for (const d of Object.keys(USO_TURN.dados.sfu)) if (d < diaUTC(40)) delete USO_TURN.dados.sfu[d];
    USO_TURN.salvar(1000);
    SFU.conferido = Date.now();
    SFU.erro = '';
  } catch (e) {
    SFU.erro = `não consegui consultar o uso do repetidor na Cloudflare (${e.message})`;
    console.warn('  Repetidor:', SFU.erro);
  }
  // uma vez por início (ou até dar certo): testa a chave criando uma sessão vazia (não gasta nada)
  if (SFU.chave === null || SFU.chave) {
    try {
      const j = await chamarSfu('POST', '/sessions/new');
      if (!j.sessionId) throw new Error('a resposta não trouxe a sessão');
      SFU.chave = '';
    } catch (e) {
      SFU.chave = e.message;
      console.warn('  Repetidor: a chave não funcionou:', e.message);
    }
  }
}
// avisa as páginas quando o repetidor liga ou para (quem transmite volta para o direto)
let sfuAntes = null;
function avisarMudancaDoSfu() {
  const agora = sfuLiberado();
  if (sfuAntes !== null && agora !== sfuAntes) {
    console.log(`  Repetidor ${agora ? 'ligado' : `parado: ${motivoSfuParado()}`}`);
    if (!agora) { SFU.pubs.clear(); SFU.sessoes.clear(); }
    broadcastConfig();
  }
  sfuAntes = agora;
}
function visaoSfu() {
  if (!sfuUsado()) return null;
  return {
    ligado: sfuLiberado(), motivo: motivoSfuParado(), ligadoPeloAdmin: USO_TURN.dados.sfuLigado === true,
    conferido: SFU.conferido, usadoGB: usoSfu31() / 1e9, totalGB: usoTotal31() / 1e9, limiteGB: TURN_LIMITE_GB,
    transmitindo: SFU.pubs.size,
  };
}

async function usoTurnDoDia(dia) {
  const q = `query { viewer { accounts(filter: { accountTag: "${CF.conta}" }) { callsTurnUsageAdaptiveGroups(filter: { date_geq: "${dia}", date_leq: "${dia}" }, limit: 1000) { dimensions { customIdentifier } sum { egressBytes } } } } }`;
  const j = await chamarCloudflare(`${CF.api}/graphql`, CF.tokenUso, { query: q });
  if (j.errors?.length) throw new Error(j.errors[0].message || 'erro na consulta');
  const grupos = j.data?.viewer?.accounts?.[0]?.callsTurnUsageAdaptiveGroups;
  if (!Array.isArray(grupos)) throw new Error('a Cloudflare não devolveu o uso (confira o ID da conta e a permissão "Account Analytics" do token)');
  let total = 0;
  const porPessoa = {};
  for (const g of grupos) {
    const b = Number(g?.sum?.egressBytes) || 0;
    total += b;
    const quem = g?.dimensions?.customIdentifier || '?';
    porPessoa[quem] = (porPessoa[quem] || 0) + b;
  }
  return { total, porPessoa };
}
async function conferirTurn() {
  if (turnUsado() && !turnFaltando().length && /^[0-9a-f]{32}$/i.test(CF.conta)) {
    // hoje e ontem sempre (ontem ainda pode mudar logo depois da meia-noite); na primeira vez, a semana
    const dias = [diaUTC(0), diaUTC(1)];
    for (let i = 2; i < 8; i++) if (!USO_TURN.dados.dias[diaUTC(i)]) dias.push(diaUTC(i));
    try {
      for (const d of dias) USO_TURN.dados.dias[d] = await usoTurnDoDia(d);
      for (const d of Object.keys(USO_TURN.dados.dias)) if (d < diaUTC(40)) delete USO_TURN.dados.dias[d];
      USO_TURN.salvar(1000);
      TURN.conferido = Date.now();
      TURN.erro = '';
      // uma vez por início: testa a chave do TURN com uma senha de 1 min, que é cancelada em seguida
      if (TURN.chave === null || TURN.chave) {
        try {
          const j = await chamarCloudflare(`${CF.apiTurn}/turn/keys/${encodeURIComponent(CF.turnId)}/credentials/generate`, CF.turnToken, { ttl: 60, customIdentifier: 'teste-do-servidor' });
          const u = [].concat(j.iceServers || []).find((x) => x && x.username)?.username;
          if (!u) throw new Error('a resposta não trouxe a senha');
          revogarTurn(u);
          TURN.chave = '';
        } catch (e) {
          TURN.chave = e.message;
          console.warn('  TURN: a chave não funcionou:', e.message);
        }
      }
    } catch (e) {
      TURN.erro = `não consegui consultar o uso na Cloudflare (${e.message})`;
      console.warn('  TURN:', TURN.erro);
    }
  }
  if (!turnLiberado()) {
    if (TURN.senhas.size || TURN.emitidas.some((e) => e.ate > Date.now())) {
      console.warn(`  TURN parado: ${motivoTurnParado()}. Cancelando as senhas.`);
      cortarTurn();
    }
  } else {
    await distribuirTurn([...users.values()].filter((x) => x.joined && !x.kicked && x.pid).map((x) => x.pid));
  }
}
function iniciarTurn() {
  const rodada = () => conferirSfu().catch((e) => console.warn('  Repetidor:', e.message))
    .then(() => conferirTurn()).catch((e) => console.warn('  TURN:', e.message))
    .finally(() => { avisarMudancaDoSfu(); setTimeout(rodada, TURN_CONFERIR_MS).unref(); });
  rodada();
}
function visaoTurn() {
  const { total, porPessoa } = usoTurn31();
  return {
    proprio: !!process.env.TURN_URL,
    cloudflare: turnUsado() ? {
      ligado: turnLiberado(), motivo: motivoTurnParado(), desligadoPeloAdmin: !!USO_TURN.dados.desligado,
      conferido: TURN.conferido, usadoGB: total / 1e9, limiteGB: TURN_LIMITE_GB,
      porPessoa: Object.entries(porPessoa).sort((a, b) => b[1] - a[1]).slice(0, 10)
        .map(([pid, b]) => ({ nome: data.perfis[pid]?.nome || (pid === '?' ? 'sem identificação' : 'nome apagado'), gb: b / 1e9 })),
    } : null,
  };
}

// ---------- Senhas (guardadas só como hash) ----------
function hashSenha(s) {
  const salt = crypto.randomBytes(16).toString('hex');
  return `${salt}:${crypto.scryptSync(String(s), salt, 32).toString('hex')}`;
}
function confereHash(tentativa, guardado) {
  if (!guardado || typeof guardado !== 'string') return false;
  const [salt, h] = guardado.split(':');
  if (!salt || !h) return false;
  const calc = crypto.scryptSync(String(tentativa || ''), salt, 32);
  const esperado = Buffer.from(h, 'hex');
  return esperado.length === calc.length && crypto.timingSafeEqual(calc, esperado);
}
// Aceita a senha digitada como está ou sem espaços nas pontas (teclado de celular adora pôr um espaço no fim)
function confereSenha(tentativa, guardado) {
  const t = String(tentativa || '');
  return confereHash(t, guardado) || (t.trim() !== t && confereHash(t.trim(), guardado));
}
const SENHA_ENV_HASH = SENHA_ENV ? hashSenha(SENHA_ENV) : null;
const ADMIN_ENV_HASH = ADMIN_SENHA_ENV ? hashSenha(ADMIN_SENHA_ENV) : null;

// ---------- Dados persistentes ----------
const CANAIS_PADRAO = [
  { id: 'geral', name: 'geral', type: 'text' },
  { id: 'links', name: 'links', type: 'text' },
  { id: 'memes', name: 'memes', type: 'text' },
  { id: 'sala-1', name: 'Sala 1', type: 'sala' },
  { id: 'jogatina', name: 'Jogatina', type: 'sala' },
];

let data = {
  channels: CANAIS_PADRAO.map((c) => ({ ...c })),
  messages: {},
  settings: { locked: false }, // serverName, senhaHash, adminHash, adminGerada
  bans: [],
  mutes: [],
  lembretes: [], // aparelhos lembrados como admin (só o resumo da chave, nunca a chave)
  perfis: {}, // cada pessoa: id -> { nome, cor, criado, visto, chaves: [resumos das chaves dos aparelhos] }
  nomesAntigos: {}, // nome (normalizado) das mensagens de antes dos perfis -> id do perfil que ficou com ele
  nomesLegados: [], // nomes (normalizados) que aparecem nas mensagens de antes dos perfis
  fixadas: {}, // canal -> mensagens fixadas (uma cópia de cada, até 25)
  dms: {}, // conversas privadas: id -> { a, b, ultima, de } (as mensagens ficam guardadas como as dos canais)
  pedidos: {}, // nomes novos esperando um admin aprovar: id -> { nome, cor, criado, segredo (resumo), rede, device, aparelho, aprovado }
};
let podeSalvar = true;

function aplicarDados(raw) {
  if (!raw || typeof raw !== 'object') return;
  if (Array.isArray(raw.channels) && raw.channels.length) data.channels = raw.channels;
  if (raw.messages && typeof raw.messages === 'object') data.messages = raw.messages;
  if (raw.settings && typeof raw.settings === 'object') data.settings = { locked: false, ...raw.settings };
  if (Array.isArray(raw.bans)) data.bans = raw.bans;
  if (Array.isArray(raw.mutes)) data.mutes = raw.mutes;
  if (Array.isArray(raw.lembretes)) data.lembretes = raw.lembretes;
  if (raw.perfis && typeof raw.perfis === 'object' && !Array.isArray(raw.perfis)) data.perfis = raw.perfis;
  if (raw.nomesAntigos && typeof raw.nomesAntigos === 'object') data.nomesAntigos = raw.nomesAntigos;
  if (Array.isArray(raw.nomesLegados)) data.nomesLegados = raw.nomesLegados;
  if (raw.fixadas && typeof raw.fixadas === 'object' && !Array.isArray(raw.fixadas)) data.fixadas = raw.fixadas;
  if (raw.dms && typeof raw.dms === 'object' && !Array.isArray(raw.dms)) data.dms = raw.dms;
  if (raw.pedidos && typeof raw.pedidos === 'object' && !Array.isArray(raw.pedidos)) data.pedidos = raw.pedidos;
}

async function upstash(comando, { semContar = false } = {}) {
  const corpo = JSON.stringify(comando);
  if (!semContar) contarTrafego('banco', Buffer.byteLength(corpo) + 400);
  const r = await fetch(UPSTASH_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${UPSTASH_TOKEN}`, 'Content-Type': 'application/json' },
    body: corpo,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(j.error || `HTTP ${r.status}`);
  return j.result;
}

// Vários comandos numa ida só: 'pipeline' (um depois do outro) ou 'multi-exec' (tudo ou nada)
async function upstashVarios(comandos, tipo = 'pipeline') {
  const corpo = JSON.stringify(comandos);
  contarTrafego('banco', Buffer.byteLength(corpo) + 400);
  const r = await fetch(`${UPSTASH_URL.replace(/\/$/, '')}/${tipo}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${UPSTASH_TOKEN}`, 'Content-Type': 'application/json' },
    body: corpo,
  });
  const j = await r.json().catch(() => null);
  if (!r.ok || !Array.isArray(j)) throw new Error(j?.error || `HTTP ${r.status}`);
  const erro = j.find((x) => x && x.error);
  if (erro) throw new Error(erro.error);
  return j.map((x) => x?.result);
}

async function carregarDados() {
  if (USA_UPSTASH) {
    for (let tentativa = 1; tentativa <= 5; tentativa++) {
      try {
        const raw = await upstash(['GET', CHAVE_UPSTASH]);
        if (raw) aplicarDados(JSON.parse(raw));
        console.log(raw ? '  Dados carregados do Upstash.' : '  Upstash conectado (ainda sem dados salvos).');
        return;
      } catch (e) {
        console.warn(`  Upstash não respondeu (tentativa ${tentativa}/5): ${e.message}`);
        await new Promise((ok) => setTimeout(ok, 2000));
      }
    }
    // Não sobrescreve os dados de verdade com os padrões
    podeSalvar = false;
    console.error('  ATENÇÃO: não consegui ler o Upstash. Nada será salvo até o servidor reiniciar.');
    return;
  }
  try {
    aplicarDados(JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')));
    console.log(`  Dados carregados de ${DATA_FILE}`);
  } catch {
    /* primeira execução: usa os padrões */
  }
}

let saveTimer = null;
let salvando = false;
let sujo = false;
function salvar() {
  sujo = true;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(gravar, 2000);
}
async function gravar() {
  if (!podeSalvar || !sujo) return;
  if (salvando) { saveTimer = setTimeout(gravar, 1000); return; }
  salvando = true;
  sujo = false;
  const conteudo = JSON.stringify(data);
  try {
    if (USA_UPSTASH) {
      await upstash(['SET', CHAVE_UPSTASH, conteudo]);
    } else {
      const tmp = DATA_FILE + '.tmp';
      await fs.promises.writeFile(tmp, conteudo);
      await fs.promises.rename(tmp, DATA_FILE);
    }
  } catch (e) {
    sujo = true;
    console.warn('Não consegui salvar os dados:', e.message);
    saveTimer = setTimeout(gravar, 10000);
  } finally {
    salvando = false;
  }
}

// ---------- Registros que duram pelo menos 30 dias ----------
// Um pedaço por dia, cada um numa chave do Upstash que se apaga sozinha depois de 35 dias: só os
// dias que mudaram são regravados (normalmente só o de hoje), e não tem limite de quantidade que
// faça os mais antigos sumirem antes do prazo.
const DIAS_REGISTROS = 31;
const diaDe = (t) => new Date(t - 3 * 3600e3).toISOString().slice(0, 10); // dia em Brasília (UTC-3)
function diario(nome, { maxPorDia = 2000, campo = 't' } = {}) {
  const prefixo = `${CHAVE_UPSTASH}:dias:${nome}:`;
  const arquivo = DATA_FILE.replace(/\.json$/i, '') + `-dias-${nome}.json`;
  const d = { porDia: {}, sujos: new Set(), ok: true, timer: null, gravando: false };
  const diaDoItem = (x) => diaDe(Number(x?.[campo]) || Date.now());
  d.limpar = () => {
    const limite = diaDe(Date.now() - DIAS_REGISTROS * 864e5);
    for (const k of Object.keys(d.porDia)) if (k < limite) delete d.porDia[k];
  };
  d.todos = () => { d.limpar(); return Object.keys(d.porDia).sort().flatMap((k) => d.porDia[k]); };
  d.marcar = (k) => {
    d.sujos.add(k);
    clearTimeout(d.timer);
    d.timer = setTimeout(d.gravar, 5000);
  };
  d.adicionar = (item) => {
    const k = diaDoItem(item);
    const l = (d.porDia[k] ||= []);
    l.push(item);
    if (l.length > maxPorDia) l.splice(0, l.length - maxPorDia);
    d.marcar(k);
    return item;
  };
  // o item mudou (e talvez de dia: um erro que voltou a acontecer hoje vai para o dia de hoje)
  d.mudou = (item, tAntes) => {
    const novo = diaDoItem(item);
    const velho = tAntes ? diaDe(tAntes) : novo;
    if (velho !== novo && d.porDia[velho]) {
      d.porDia[velho] = d.porDia[velho].filter((x) => x !== item);
      d.marcar(velho);
      (d.porDia[novo] ||= []).push(item);
    }
    d.marcar(novo);
  };
  d.achar = (pred) => {
    for (const k of Object.keys(d.porDia).sort().reverse()) {
      const l = d.porDia[k];
      for (let i = l.length - 1; i >= 0; i--) if (pred(l[i])) return l[i];
    }
    return null;
  };
  d.remover = (pred) => {
    for (const [k, l] of Object.entries(d.porDia)) {
      const n = l.filter((x) => !pred(x));
      if (n.length !== l.length) { d.porDia[k] = n; d.marcar(k); }
    }
  };
  d.marcarTudo = () => { for (const k of Object.keys(d.porDia)) d.marcar(k); };
  d.carregar = async () => {
    const dias = [];
    for (let i = 0; i <= DIAS_REGISTROS; i++) dias.push(diaDe(Date.now() - i * 864e5));
    try {
      if (USA_UPSTASH) {
        const vals = await upstash(['MGET', ...dias.map((k) => prefixo + k)]);
        dias.forEach((k, i) => {
          const arr = vals?.[i] ? JSON.parse(vals[i]) : null;
          if (Array.isArray(arr)) d.porDia[k] = arr;
        });
      } else {
        const raw = await fs.promises.readFile(arquivo, 'utf8').catch((e) => (e.code === 'ENOENT' ? null : Promise.reject(e)));
        const o = raw ? JSON.parse(raw) : {};
        for (const [k, arr] of Object.entries(o)) if (Array.isArray(arr)) d.porDia[k] = arr;
      }
      d.limpar();
    } catch (e) {
      d.ok = false; // não sobrescreve o que não conseguiu ler
      console.warn(`  Não consegui ler o registro de ${nome}:`, e.message);
    }
  };
  d.gravar = async () => {
    d.timer = null;
    if (!d.ok || !d.sujos.size) return;
    if (d.gravando) { d.timer = setTimeout(d.gravar, 1000); return; }
    d.gravando = true;
    const dias = [...d.sujos];
    d.sujos.clear();
    try {
      d.limpar();
      if (USA_UPSTASH) {
        for (const k of dias) {
          if (d.porDia[k]?.length) await upstash(['SET', prefixo + k, JSON.stringify(d.porDia[k]), 'EX', String((DIAS_REGISTROS + 4) * 86400)]);
          else await upstash(['DEL', prefixo + k]);
        }
      } else {
        await fs.promises.writeFile(arquivo + '.tmp', JSON.stringify(d.porDia));
        await fs.promises.rename(arquivo + '.tmp', arquivo);
      }
    } catch (e) {
      for (const k of dias) d.sujos.add(k);
      console.warn(`Não consegui salvar o registro de ${nome}:`, e.message);
      d.timer = setTimeout(d.gravar, 15000);
    } finally {
      d.gravando = false;
    }
  };
  d.terminar = async () => {
    clearTimeout(d.timer);
    while (d.gravando) await new Promise((ok) => setTimeout(ok, 50));
    await d.gravar();
  };
  return d;
}
// Antes, cada registro ficava numa chave só, com limite de quantidade. Passa tudo para os dias.
async function lerGuardadoAntigo(sufixo) {
  const chave = `${CHAVE_UPSTASH}:${sufixo}`;
  const arquivo = DATA_FILE.replace(/\.json$/i, '') + `-${sufixo}.json`;
  const raw = USA_UPSTASH ? await upstash(['GET', chave]) : await fs.promises.readFile(arquivo, 'utf8').catch((e) => (e.code === 'ENOENT' ? null : Promise.reject(e)));
  return {
    dados: raw ? JSON.parse(raw) : null,
    apagar: async () => {
      if (USA_UPSTASH) await upstash(['DEL', chave]);
      else await fs.promises.rename(arquivo, arquivo + '.migrado').catch(() => {});
    },
  };
}
async function migrarParaDias(sufixo, distribuir, diarios) {
  try {
    const antigo = await lerGuardadoAntigo(sufixo);
    if (!antigo.dados) return;
    if (diarios.some((d) => !d.ok)) return;
    distribuir(antigo.dados);
    for (const d of diarios) await d.gravar();
    if (diarios.every((d) => d.ok && !d.sujos.size)) await antigo.apagar();
    console.log(`  Registro antigo de ${sufixo} passado para o formato por dia.`);
  } catch (e) {
    console.warn(`  Não consegui passar o registro antigo de ${sufixo}:`, e.message);
  }
}

// ---------- Mensagens: guardadas para sempre ----------
// Cada canal é uma lista no Upstash e cada mensagem é gravada uma vez só (antes, todas eram
// regravadas a cada mensagem nova, e só as 200 últimas de cada canal ficavam). Na memória ficam
// as mais recentes; as antigas vêm do banco quando alguém sobe o chat.
const MSG_MEMORIA = 300;
const MSG_PAGINA = 100;
const ARQUIVO_MSGS = DATA_FILE.replace(/\.json$/i, '') + '-mensagens.json';
const chaveMsgs = (ch) => `${CHAVE_UPSTASH}:msgs:${ch}`;
const MSGS = {
  recentes: {}, // canal -> as últimas mensagens (cada uma com .pos, a posição dela na lista)
  total: {}, // canal -> quantas posições a lista tem (as apagadas continuam ocupando a delas)
  arquivo: {}, // sem Upstash: todas as mensagens de cada canal (arquivo ao lado do data.json)
  fila: [], // gravações pendentes no Upstash, na ordem
  rodando: false,
  ok: true, // se não deu para ler, não grava por cima
  timerArquivo: null,
};
const semPos = ({ pos, ...m }) => m;
// Mensagens guardadas enxutas: o canal já está no nome da chave, e o nome e a cor de quem mandou
// vêm do perfil (que é sempre o atual). Na leitura, tudo volta como era.
function compactar(m) {
  const { pos, ch, ...x } = m;
  if (x.pid && data.perfis[x.pid]) { delete x.name; delete x.color; delete x.uid; }
  if (!x.admin) delete x.admin;
  return x;
}
function descompactar(x, ch) {
  if (!x || typeof x !== 'object') return x;
  const m = { ...x, ch: x.ch || ch };
  if (m.pid && (m.name === undefined || m.color === undefined)) {
    const p = data.perfis[m.pid];
    if (m.name === undefined) m.name = p?.nome || 'alguém';
    if (m.color === undefined) m.color = p?.cor || '#8a94a6';
  }
  return m;
}
const paraGuardar = (m) => JSON.stringify(compactar(m));
// Arquivo no GitHub: as primeiras posições de um canal podem ter ido para lá. desloc = quantas;
// a mensagem da posição P fica no índice P - desloc da lista. ger = muda quando o canal é esvaziado.
const chaveArquivo = `${CHAVE_UPSTASH}:arquivo`;
const ARQ = { desloc: {}, ger: {}, compacto: false };
const desloc = (ch) => (USA_UPSTASH ? ARQ.desloc[ch] || 0 : 0);
function lerMensagens(itens, ini, ch) {
  const out = [];
  (itens || []).forEach((x, i) => {
    let m = x;
    if (typeof x === 'string') { try { m = JSON.parse(x); } catch { m = null; } }
    if (m && m.id && !m.apagada) out.push({ ...descompactar(m, ch), pos: ini + i });
  });
  return out;
}
// Mensagens de antes dos perfis não têm dono: acha pelo nome que estava nela
function msgParaEnviar(m) {
  if (m.pid) return m;
  const pid = data.nomesAntigos[nomeNormal(m.name)];
  return pid ? { ...m, pid } : m;
}
async function carregarMensagens() {
  const legado = data.messages && typeof data.messages === 'object' ? data.messages : {};
  const legados = new Set(data.nomesLegados || []);
  for (const l of Object.values(legado)) for (const m of Array.isArray(l) ? l : []) if (m && !m.pid && m.name) legados.add(nomeNormal(m.name));
  data.nomesLegados = [...legados].slice(0, 3000);
  if (USA_UPSTASH) {
    try {
      const h = await upstash(['HGETALL', chaveArquivo]);
      const pares = Array.isArray(h) ? h : Object.entries(h || {}).flat();
      for (let i = 0; i + 1 < pares.length; i += 2) {
        const [k, v] = [String(pares[i]), Number(pares[i + 1])];
        if (k.startsWith('d:') && Number.isInteger(v) && v > 0) ARQ.desloc[k.slice(2)] = v;
        else if (k.startsWith('g:') && Number.isInteger(v)) ARQ.ger[k.slice(2)] = v;
        else if (k === 'compacto') ARQ.compacto = v === 1;
      }
    } catch (e) {
      MSGS.ok = false;
      console.warn('  ATENÇÃO: não consegui ler o índice do arquivo:', e.message);
    }
  }
  for (const c of data.channels) {
    const velhas = (Array.isArray(legado[c.id]) ? legado[c.id] : []).filter((m) => m && m.id).map(semPos);
    try {
      if (USA_UPSTASH) {
        const d = desloc(c.id);
        let total = Number(await upstash(['LLEN', chaveMsgs(c.id)])) || 0;
        if (!total && !d && velhas.length) total = Number(await upstash(['RPUSH', chaveMsgs(c.id), ...velhas.map((m) => paraGuardar(m))])) || 0;
        total += d;
        let ini = Math.max(d, total - MSG_MEMORIA);
        let rec = total > d ? lerMensagens(await upstash(['LRANGE', chaveMsgs(c.id), String(ini - d), String(total - 1 - d)]), ini, c.id) : [];
        // na troca de versão, o servidor antigo ainda gravou umas mensagens no formato velho: junta as que faltam
        const ids = new Set(rec.map((m) => m.id));
        const desde = rec.length ? rec[0].ts : 0;
        const faltando = rec.length ? velhas.filter((m) => !ids.has(m.id) && m.ts > desde) : [];
        if (faltando.length) {
          total = (Number(await upstash(['RPUSH', chaveMsgs(c.id), ...faltando.map((m) => paraGuardar(m))])) || total - d) + d;
          ini = Math.max(d, total - MSG_MEMORIA);
          rec = lerMensagens(await upstash(['LRANGE', chaveMsgs(c.id), String(ini - d), String(total - 1 - d)]), ini, c.id);
        }
        MSGS.total[c.id] = total;
        MSGS.recentes[c.id] = rec;
      } else {
        if (!MSGS.lidoArquivo) {
          MSGS.lidoArquivo = true;
          const raw = await fs.promises.readFile(ARQUIVO_MSGS, 'utf8').catch((e) => (e.code === 'ENOENT' ? null : Promise.reject(e)));
          MSGS.arquivo = raw ? JSON.parse(raw) : {};
        }
        if (!MSGS.arquivo[c.id]?.length && velhas.length) { MSGS.arquivo[c.id] = velhas; salvarArquivoDeMensagens(); }
        const lista = MSGS.arquivo[c.id] || [];
        const ini = Math.max(0, lista.length - MSG_MEMORIA);
        MSGS.total[c.id] = lista.length;
        MSGS.recentes[c.id] = lerMensagens(lista.slice(ini), ini, c.id);
      }
    } catch (e) {
      MSGS.ok = false;
      console.warn(`  ATENÇÃO: não consegui ler as mensagens de ${c.name}:`, e.message);
      MSGS.recentes[c.id] = lerMensagens(velhas.slice(-MSG_MEMORIA), 0, c.id);
      MSGS.total[c.id] = 0;
    }
  }
  // as mensagens já estão no lugar novo: tira do bloco de dados (que é regravado a cada mudança)
  if (MSGS.ok && Object.keys(legado).length && podeSalvar) {
    data.messages = {};
    salvar();
    console.log('  Mensagens passadas para o armazenamento permanente.');
  }
}
function salvarArquivoDeMensagens() {
  clearTimeout(MSGS.timerArquivo);
  MSGS.timerArquivo = setTimeout(gravarArquivoDeMensagens, 2000);
}
async function gravarArquivoDeMensagens() {
  MSGS.timerArquivo = null;
  if (!MSGS.ok) return;
  try {
    await fs.promises.writeFile(ARQUIVO_MSGS + '.tmp', JSON.stringify(MSGS.arquivo));
    await fs.promises.rename(ARQUIVO_MSGS + '.tmp', ARQUIVO_MSGS);
  } catch (e) {
    console.warn('Não consegui salvar as mensagens:', e.message);
    MSGS.timerArquivo = setTimeout(gravarArquivoDeMensagens, 10000);
  }
}
function filaDeMensagens(op) {
  if (!MSGS.ok) return; // não conseguiu ler: não grava por cima do que está lá
  MSGS.fila.push(op);
  rodarFilaDeMensagens();
}
async function rodarFilaDeMensagens() {
  if (MSGS.rodando) return;
  MSGS.rodando = true;
  try {
    while (MSGS.fila.length) {
      const op = MSGS.fila[0];
      try {
        if (op.tipo === 'push') {
          const n = Number(await upstash(['RPUSH', chaveMsgs(op.ch), paraGuardar(op.m)]));
          if (n > 0) op.m.pos = n - 1 + desloc(op.ch); // a posição de verdade (se outro servidor gravou junto, corrige)
        } else if (op.tipo === 'trocar') {
          const i = op.alvo.pos - desloc(op.ch);
          if (i >= 0) await upstash(['LSET', chaveMsgs(op.ch), String(i), paraGuardar(op.valor)]); // as arquivadas não mudam mais
        } else if (op.tipo === 'del') {
          // canal esvaziado: a lista some e o arquivo dele começa uma "geração" nova no GitHub
          await upstashVarios([['DEL', chaveMsgs(op.ch)], ['HDEL', chaveArquivo, `d:${op.ch}`], ['HINCRBY', chaveArquivo, `g:${op.ch}`, '1']], 'multi-exec');
          ARQ.ger[op.ch] = (ARQ.ger[op.ch] || 0) + 1;
        }
        MSGS.fila.shift();
      } catch (e) {
        if (/index out of range|no such key/i.test(e.message)) { MSGS.fila.shift(); continue; } // a lista mudou: não insiste
        console.warn('Não consegui gravar mensagem (tento de novo em 5 s):', e.message);
        if (desligando) break;
        await new Promise((ok) => setTimeout(ok, 5000));
      }
    }
  } finally {
    MSGS.rodando = false;
  }
}
// Busca: no modo Upstash, a lista inteira de cada canal fica na memória depois da primeira busca
// (e acompanha as mensagens novas, editadas e apagadas). No modo arquivo, já está tudo na memória.
const BUSCA = new Map(); // canal -> itens crus (posição = índice)
async function itensParaBusca(ch) {
  if (!USA_UPSTASH) return MSGS.arquivo[ch] || [];
  let l = BUSCA.get(ch);
  if (!l) {
    await esperarGravacoes(5000);
    l = await todasAsMensagens(ch);
    if (l.length + desloc(ch) === (MSGS.total[ch] || 0)) BUSCA.set(ch, l); // chegou mensagem no meio: usa só desta vez
  }
  return l;
}
const semAcento = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
async function buscarMensagens(q, canais, max = 50) {
  const termos = semAcento(q).split(/\s+/).filter(Boolean).slice(0, 8);
  if (!termos.length) return [];
  const achadas = [];
  for (const c of canais) {
    const l = await itensParaBusca(c.id);
    const d = desloc(c.id); // as arquivadas no GitHub não entram na busca
    for (let i = l.length - 1; i >= 0; i--) {
      const pos = i + d;
      const m = l[i];
      if (!m || !m.id || m.apagada || m.sistema) continue;
      const alvo = semAcento(`${m.text} ${m.enquete ? m.enquete.opcoes.map((o) => o.t).join(' ') : ''}`);
      if (termos.every((t) => alvo.includes(t))) achadas.push({ ...msgParaEnviar(m), pos, ch: c.id });
    }
  }
  return achadas.sort((a, b) => b.ts - a.ts).slice(0, max)
    .map((m) => ({ id: m.id, ch: m.ch, pos: m.pos, ts: m.ts, pid: m.pid || null, name: m.name, color: m.color, text: String(m.text || '').slice(0, 400), enquete: !!m.enquete }));
}

function guardarMensagem(m) {
  const pos = MSGS.total[m.ch] || 0;
  MSGS.total[m.ch] = pos + 1;
  const salva = { ...m, pos };
  const rec = (MSGS.recentes[m.ch] ||= []);
  rec.push(salva);
  if (rec.length > MSG_MEMORIA) rec.splice(0, rec.length - MSG_MEMORIA);
  if (USA_UPSTASH) { filaDeMensagens({ tipo: 'push', ch: m.ch, m: salva }); BUSCA.get(m.ch)?.push(semPos(salva)); }
  else { (MSGS.arquivo[m.ch] ||= []).push(semPos(m)); salvarArquivoDeMensagens(); }
  return salva;
}
// Acha uma mensagem: na memória pelo id, ou (mais antiga) no banco pela posição, conferindo o id
async function acharMensagem(ch, id, pos) {
  const rec = MSGS.recentes[ch] || [];
  const m = rec.find((x) => x.id === id);
  if (m) return m;
  if (!Number.isInteger(pos) || pos < desloc(ch) || pos >= (MSGS.total[ch] || 0)) return null; // arquivada: só leitura
  let x = null;
  if (USA_UPSTASH) {
    const bruto = await upstash(['LINDEX', chaveMsgs(ch), String(pos - desloc(ch))]);
    try { x = bruto ? { ...descompactar(JSON.parse(bruto), ch), pos } : null; } catch { x = null; }
  } else {
    const y = MSGS.arquivo[ch]?.[pos];
    x = y ? { ...y, pos } : null;
  }
  return x && x.id === id && !x.apagada ? x : null;
}
// Grava de novo uma mensagem na mesma posição (editada, ou a "lápide" de uma apagada)
function regravarMensagem(ch, alvo, valor) {
  const b = BUSCA.get(ch);
  const i = alvo.pos - desloc(ch);
  if (b && i >= 0 && i < b.length) b[i] = valor;
  if (USA_UPSTASH) filaDeMensagens({ tipo: 'trocar', ch, alvo, valor });
  else if (MSGS.arquivo[ch]) { MSGS.arquivo[ch][alvo.pos] = valor; salvarArquivoDeMensagens(); }
}
// Quem responde guarda um trechinho da mensagem respondida. Quando ela é editada ou apagada, o
// trechinho guardado nas respostas acompanha (um texto apagado não pode continuar aparecendo citado).
async function atualizarCitacoes(ch, orig, apagada) {
  const mexer = (x) => {
    if (!x || x.apagada || x.resp?.id !== orig.id) return false;
    x.resp = { ...x.resp };
    if (apagada) { x.resp.apagada = true; delete x.resp.texto; } else x.resp.texto = String(orig.text || '').slice(0, 160);
    return true;
  };
  const rec = MSGS.recentes[ch] || [];
  for (const x of rec) if (x.pos > orig.pos && mexer(x)) regravarMensagem(ch, x, semPos(x));
  // respostas que já saíram da memória (só acontece quando a original também é antiga)
  const ate = rec.length ? rec[0].pos : (MSGS.total[ch] || 0);
  const d = desloc(ch);
  for (let ini = Math.max(orig.pos + 1, d); ini < ate; ini += 500) {
    const fim = Math.min(ate, ini + 500) - 1;
    const itens = USA_UPSTASH ? await upstash(['LRANGE', chaveMsgs(ch), String(ini - d), String(fim - d)]) : (MSGS.arquivo[ch] || []).slice(ini, fim + 1);
    (itens || []).forEach((bruto, i) => {
      let x;
      try { x = typeof bruto === 'string' ? JSON.parse(bruto) : { ...bruto }; } catch { return; }
      if (mexer(x)) regravarMensagem(ch, { pos: ini + i }, x);
    });
  }
}
function citacoesDepois(ch, orig, apagada) {
  atualizarCitacoes(ch, orig, apagada).catch((e) => console.warn('Não consegui atualizar as respostas:', e.message));
}
// Apaga uma mensagem: some da memória, e no banco vira uma "lápide" (a posição continua ocupada,
// para as outras não mudarem de lugar)
async function apagarMensagemGuardada(ch, id, pos, pode) {
  const m = await acharMensagem(ch, id, pos);
  if (!m) return { status: 404 };
  if (!pode(m)) return { status: 403 };
  const rec = MSGS.recentes[ch] || [];
  const i = rec.indexOf(m);
  if (i >= 0) rec.splice(i, 1);
  regravarMensagem(ch, m, { id, ch, apagada: true, ts: m.ts });
  citacoesDepois(ch, m, true);
  return { ok: true };
}
// ---------- Mensagens fixadas (por canal) ----------
const FIXADAS_MAX = 25;
function avisarFixadas(ch) {
  broadcast({ type: 'fixadas', channel: ch, lista: data.fixadas[ch] || [] });
}
// a mensagem foi editada ou apagada: a cópia fixada acompanha
function mexerNaFixada(ch, id, texto) {
  const l = data.fixadas[ch];
  const i = l ? l.findIndex((x) => x.id === id) : -1;
  if (i < 0) return;
  if (texto == null) l.splice(i, 1);
  else l[i] = { ...l[i], texto: String(texto).slice(0, 2000) };
  if (!l.length) delete data.fixadas[ch];
  salvar();
  avisarFixadas(ch);
}

function esvaziarCanal(ch, sumir = false) {
  BUSCA.delete(ch);
  if (data.fixadas[ch]) { delete data.fixadas[ch]; salvar(); avisarFixadas(ch); }
  MSGS.recentes[ch] = [];
  MSGS.total[ch] = 0;
  delete ARQ.desloc[ch];
  if (USA_UPSTASH) filaDeMensagens({ tipo: 'del', ch });
  else { MSGS.arquivo[ch] = []; salvarArquivoDeMensagens(); }
  if (sumir) { delete MSGS.recentes[ch]; delete MSGS.total[ch]; delete MSGS.arquivo[ch]; }
}
async function mensagensAntigas(ch, antes) {
  const d = desloc(ch);
  if (antes <= d) return mensagensDoArquivo(ch, antes);
  const ini = Math.max(d, antes - MSG_PAGINA);
  const rec = MSGS.recentes[ch] || [];
  // o pedaço ainda está na memória: não precisa ir ao banco
  if (rec.length && ini >= rec[0].pos) return { lista: rec.filter((m) => m.pos >= ini && m.pos < antes), mais: ini > 0, desde: ini };
  const itens = USA_UPSTASH
    ? await upstash(['LRANGE', chaveMsgs(ch), String(ini - d), String(antes - 1 - d)])
    : (MSGS.arquivo[ch] || []).slice(ini, antes);
  return { lista: lerMensagens(itens, ini, ch), mais: ini > 0, desde: ini };
}

// ---------- Arquivo das mensagens antigas no GitHub (repositório privado) ----------
// Os canais guardam as mensagens em blocos de 500 posições. Quando um bloco inteiro é antigo
// (mais de 1 ano, ou mais de 3 meses se o Upstash passar de 70%), ele vai para um arquivo no
// GitHub e sai do Upstash. Quem sobe o chat até lá vê as mensagens do mesmo jeito, só leitura.
// As 300 mais recentes de cada canal nunca saem; as conversas privadas não vão para o GitHub.
const GH_REPO = /^[\w.-]+\/[\w.-]+$/.test(process.env.ARQUIVO_GITHUB_REPO || '') ? process.env.ARQUIVO_GITHUB_REPO : '';
const GH_TOKEN = process.env.ARQUIVO_GITHUB_TOKEN || '';
const GH_API = process.env.ARQUIVO_GITHUB_API || 'https://api.github.com';
const ARQ_BLOCO = 500;
const ARQ_DIAS = 365;
const ARQ_DIAS_CHEIO = 90;
const ESPACO_LIMITE = Number(process.env.UPSTASH_LIMITE_MB) > 0 ? Number(process.env.UPSTASH_LIMITE_MB) * 1024 * 1024 : 256 * 1024 * 1024;
const ESPACO_ALERTA = 0.7;
const ARQ_ESTADO = { ultimo: 0, blocos: 0, erro: '', rodando: false };
const ARQ_CACHE = new Map(); // caminho -> mensagens (os últimos blocos lidos)
const arquivoLigado = () => USA_UPSTASH && !!GH_REPO && !!GH_TOKEN;
const caminhoDoBloco = (ch, ini) => `canais/${ch}/g${ARQ.ger[ch] || 0}/${String(ini).padStart(8, '0')}.json`;
async function github(metodo, caminho, corpo, cru = false) {
  const r = await fetch(`${GH_API}/repos/${GH_REPO}/contents/${caminho.split('/').map(encodeURIComponent).join('/')}`, {
    method: metodo,
    headers: {
      Authorization: `Bearer ${GH_TOKEN}`, 'User-Agent': 'caras-e-telas', 'X-GitHub-Api-Version': '2022-11-28',
      Accept: cru ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
      ...(corpo ? { 'Content-Type': 'application/json' } : {}),
    },
    body: corpo ? JSON.stringify(corpo) : undefined,
    signal: AbortSignal.timeout(20000),
  });
  if (r.status === 404) return null;
  if (!r.ok) {
    const j = await r.json().catch(() => ({}));
    const e = new Error(r.status === 401 ? 'a chave do GitHub não vale mais (venceu ou foi apagada)' : r.status === 403 ? 'a chave do GitHub não tem permissão de escrever no repositório' : `GitHub respondeu ${r.status}${j.message ? `: ${j.message}` : ''}`);
    e.status = r.status;
    throw e;
  }
  return cru ? r.text() : r.json();
}
async function gravarNoGithub(caminho, texto, mensagem) {
  const corpo = { message: mensagem, content: Buffer.from(texto, 'utf8').toString('base64') };
  try {
    return await github('PUT', caminho, corpo);
  } catch (e) {
    if (e.status !== 422 && e.status !== 409) throw e;
    // o arquivo já existe (uma tentativa anterior parou no meio): grava por cima
    const atual = await github('GET', caminho);
    return github('PUT', caminho, { ...corpo, sha: atual?.sha });
  }
}
async function arquivarUmBloco(ch, dias) {
  const d = desloc(ch);
  const total = MSGS.total[ch] || 0;
  if (total - d < ARQ_BLOCO + MSG_MEMORIA) return false;
  await esperarGravacoes(10000);
  const itens = await upstash(['LRANGE', chaveMsgs(ch), '0', String(ARQ_BLOCO - 1)]);
  if (!Array.isArray(itens) || itens.length !== ARQ_BLOCO) return false;
  const msgs = itens.map((x) => { try { return JSON.parse(x); } catch { return { apagada: true }; } });
  const maisNova = Math.max(0, ...msgs.map((m) => Number(m.ts) || 0));
  if (!maisNova || maisNova > Date.now() - dias * 86400e3) return false;
  const c = canal(ch);
  await gravarNoGithub(caminhoDoBloco(ch, d), JSON.stringify({
    formato: 'caras-e-telas-arquivo', versao: 1, canal: ch, nome: c?.name || ch, inicio: d, fim: d + ARQ_BLOCO - 1, criado: Date.now(),
    mensagens: msgs.map((m) => descompactar(m, ch)),
  }), `#${c?.name || ch}: mensagens ${d + 1} a ${d + ARQ_BLOCO}`);
  if (desloc(ch) !== d) return false; // o canal mudou no meio (foi esvaziado): não tira nada
  // tira do Upstash e anota o deslocamento num passo só (tudo ou nada)
  await upstashVarios([['LTRIM', chaveMsgs(ch), String(ARQ_BLOCO), '-1'], ['HINCRBY', chaveArquivo, `d:${ch}`, String(ARQ_BLOCO)]], 'multi-exec');
  ARQ.desloc[ch] = d + ARQ_BLOCO;
  BUSCA.delete(ch);
  return true;
}
async function rotinaDoArquivo() {
  if (!arquivoLigado() || !MSGS.ok || ARQ_ESTADO.rodando || desligando) return;
  ARQ_ESTADO.rodando = true;
  try {
    await medirEspaco().catch(() => {});
    const cheio = ESPACO.bytes != null && ESPACO.bytes > ESPACO_LIMITE * ESPACO_ALERTA;
    const dias = cheio ? ARQ_DIAS_CHEIO : ARQ_DIAS;
    let feitos = 0;
    for (const c of data.channels) {
      while (feitos < 40 && !desligando && await arquivarUmBloco(c.id, dias)) feitos++;
    }
    ARQ_ESTADO.ultimo = Date.now();
    ARQ_ESTADO.erro = '';
    if (feitos) {
      ARQ_ESTADO.blocos += feitos;
      console.log(`  Arquivo: ${feitos * ARQ_BLOCO} mensagens antigas foram para o GitHub.`);
      await medirEspaco(true).catch(() => {});
    }
  } catch (e) {
    ARQ_ESTADO.erro = e.message;
    console.warn('Arquivo no GitHub:', e.message);
  } finally {
    ARQ_ESTADO.rodando = false;
  }
}
// Histórico de antes do que está no Upstash: lê o bloco do GitHub (fica guardado na memória)
async function mensagensDoArquivo(ch, antes) {
  const ini = Math.max(0, antes - MSG_PAGINA);
  if (!GH_REPO || !GH_TOKEN) return { lista: [], mais: false, desde: antes, semArquivo: true };
  const blocoIni = Math.floor((antes - 1) / ARQ_BLOCO) * ARQ_BLOCO;
  const caminho = caminhoDoBloco(ch, blocoIni);
  let msgs = ARQ_CACHE.get(caminho);
  if (!msgs) {
    const texto = await github('GET', caminho, null, true);
    if (!texto) return { lista: [], mais: false, desde: antes, semArquivo: true };
    msgs = JSON.parse(texto).mensagens || [];
    ARQ_CACHE.set(caminho, msgs);
    if (ARQ_CACHE.size > 12) ARQ_CACHE.delete(ARQ_CACHE.keys().next().value);
  }
  const de = Math.max(ini, blocoIni);
  const lista = lerMensagens(msgs.slice(de - blocoIni, antes - blocoIni), de, ch).map((m) => ({ ...m, arquivada: true }));
  return { lista, mais: de > 0, desde: de };
}

// ---------- Espaço usado no Upstash (painel de admin) ----------
// Soma o tamanho de cada chave do site (o Upstash informa por chave). Mede no máximo a cada 6 horas,
// ou quando um admin pede (no máximo a cada 10 minutos).
const ESPACO = { bytes: null, partes: null, quando: 0, erro: '', medindo: null };
function parteDaChave(k) {
  const resto = k.slice(CHAVE_UPSTASH.length + 1);
  if (resto.startsWith('msgs:dm-')) return 'privadas';
  if (resto.startsWith('msgs:')) return 'mensagens';
  if (resto.startsWith('img:')) return 'imagens';
  if (resto.startsWith('som:')) return 'sons';
  return 'outros';
}
async function medirEspaco(forcar = false) {
  if (!USA_UPSTASH) return ESPACO;
  if (ESPACO.medindo) return ESPACO.medindo;
  if (Date.now() - ESPACO.quando < (forcar ? 10 * 60e3 : 6 * 3600e3)) return ESPACO;
  ESPACO.medindo = (async () => {
    const partes = { mensagens: 0, privadas: 0, imagens: 0, sons: 0, outros: 0 };
    const chaves = [];
    let cursor = '0';
    for (let voltas = 0; voltas < 50; voltas++) {
      const r = await upstash(['SCAN', cursor, 'MATCH', `${CHAVE_UPSTASH}*`, 'COUNT', '500']);
      cursor = String(r?.[0] ?? '0');
      chaves.push(...(r?.[1] || []));
      if (cursor === '0') break;
    }
    // os tamanhos vão de 100 em 100 numa ida só
    for (let i = 0; i < chaves.length; i += 100) {
      const lote = chaves.slice(i, i + 100);
      const tam = await upstashVarios(lote.map((k) => ['MEMORY', 'USAGE', k, 'SAMPLES', '0']));
      lote.forEach((k, j) => { partes[parteDaChave(k)] += Number(tam[j]) || 0; });
    }
    Object.assign(ESPACO, { bytes: Object.values(partes).reduce((a, b) => a + b, 0), partes, quando: Date.now(), erro: '' });
    return ESPACO;
  })().catch((e) => { ESPACO.erro = e.message; ESPACO.quando = Date.now(); return ESPACO; }).finally(() => { ESPACO.medindo = null; });
  return ESPACO.medindo;
}
function espacoParaAdmin() {
  return {
    upstash: USA_UPSTASH, bytes: ESPACO.bytes, partes: ESPACO.partes, limite: ESPACO_LIMITE, alerta: ESPACO_ALERTA, quando: ESPACO.quando, erro: ESPACO.erro,
    arquivo: {
      ligado: arquivoLigado(), repo: GH_REPO ? GH_REPO.split('/')[1] : '', ultimo: ARQ_ESTADO.ultimo, erro: ARQ_ESTADO.erro,
      arquivadas: Object.values(ARQ.desloc).reduce((a, b) => a + b, 0), diasNormal: ARQ_DIAS, diasCheio: ARQ_DIAS_CHEIO,
    },
  };
}

// ---------- Mensagens antigas no formato enxuto (uma vez só, depois de ligar) ----------
// Regrava cada mensagem só se o formato enxuto for menor. Vai de 200 em 200, devagar, sem atrapalhar.
async function compactarMensagensGuardadas() {
  if (!USA_UPSTASH || ARQ.compacto || !MSGS.ok || !podeSalvar) return;
  let economia = 0;
  const listas = [...data.channels.map((c) => c.id), ...Object.keys(data.dms || {})];
  for (const ch of listas) {
    const n = Number(await upstash(['LLEN', chaveMsgs(ch)])) || 0;
    for (let ini = 0; ini < n; ini += 200) {
      if (desligando) return;
      const itens = await upstash(['LRANGE', chaveMsgs(ch), String(ini), String(Math.min(n, ini + 200) - 1)]);
      const cmds = [];
      (itens || []).forEach((bruto, j) => {
        let m;
        try { m = JSON.parse(bruto); } catch { return; }
        const novo = paraGuardar(m);
        if (novo.length < bruto.length) { cmds.push(['LSET', chaveMsgs(ch), String(ini + j), novo]); economia += bruto.length - novo.length; }
      });
      if (cmds.length) await upstashVarios(cmds);
      await new Promise((ok) => setTimeout(ok, 150));
    }
  }
  await upstash(['HSET', chaveArquivo, 'compacto', '1']);
  ARQ.compacto = true;
  console.log(`  Mensagens guardadas no formato enxuto (${Math.round(economia / 1024)} KB a menos).`);
  ESPACO.quando = 0;
}

// ---------- Dados guardados à parte (tráfego) ----------
// Cada um fica numa chave própria do Upstash (ou num arquivo ao lado do data.json), para não
// pesar a cada mensagem salva.
function guardadoSeparado(sufixo, padrao, { semContar = false } = {}) {
  const chave = `${CHAVE_UPSTASH}:${sufixo}`;
  const arquivo = DATA_FILE.replace(/\.json$/i, '') + `-${sufixo}.json`;
  const g = { dados: padrao(), ok: true, timer: null, sujo: false, gravando: false };
  g.carregar = async () => {
    try {
      const raw = USA_UPSTASH
        ? await upstash(['GET', chave], { semContar })
        : await fs.promises.readFile(arquivo, 'utf8').catch((e) => (e.code === 'ENOENT' ? null : Promise.reject(e)));
      const d = raw ? JSON.parse(raw) : null;
      if (d && typeof d === 'object' && !Array.isArray(d)) g.dados = { ...padrao(), ...d };
    } catch (e) {
      g.ok = false; // não sobrescreve o que não conseguiu ler
      console.warn(`  Não consegui ler ${sufixo}:`, e.message);
    }
  };
  // adiar = false: não empurra a gravação para depois a cada mudança (para o que muda o tempo todo)
  g.salvar = (ms = 5000, adiar = true) => {
    g.sujo = true;
    if (g.timer && !adiar) return;
    clearTimeout(g.timer);
    g.timer = setTimeout(g.gravar, ms);
  };
  g.gravar = async () => {
    g.timer = null;
    if (!g.ok || !g.sujo) return;
    if (g.gravando) { g.timer = setTimeout(g.gravar, 1000); return; }
    g.gravando = true;
    g.sujo = false;
    try {
      const conteudo = JSON.stringify(g.dados);
      if (USA_UPSTASH) {
        await upstash(['SET', chave, conteudo], { semContar });
      } else {
        await fs.promises.writeFile(arquivo + '.tmp', conteudo);
        await fs.promises.rename(arquivo + '.tmp', arquivo);
      }
    } catch (e) {
      g.sujo = true;
      console.warn(`Não consegui salvar ${sufixo}:`, e.message);
      g.timer = setTimeout(g.gravar, 15000);
    } finally {
      g.gravando = false;
    }
  };
  g.terminar = async () => {
    clearTimeout(g.timer);
    while (g.gravando) await new Promise((ok) => setTimeout(ok, 50));
    await g.gravar();
  };
  return g;
}

// ---------- Tráfego do servidor (o plano grátis do Render inclui 5 GB de saída por mês) ----------
// Conta o que o servidor manda para fora: páginas, imagens do chat, eventos em tempo real,
// pedidos da página e o que vai para o banco. É uma estimativa: o número oficial está no Render.
const LIMITE_TRAFEGO_GB = Number(process.env.LIMITE_TRAFEGO_GB) > 0 ? Number(process.env.LIMITE_TRAFEGO_GB) : 5;
const mesAtual = () => new Date().toISOString().slice(0, 7);
const inicioDoMes = () => { const d = new Date(); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1); };
const TRAFEGO = guardadoSeparado('trafego', () => ({ mes: mesAtual(), desde: Date.now(), bytes: {}, avisos: [] }), { semContar: true });
// uso do TURN da Cloudflare por dia (e por pessoa), e se um admin desligou
const USO_TURN = guardadoSeparado('turn', () => ({ desligado: false, dias: {} }));
function contarTrafego(tipo, n) {
  if (!(n > 0)) return;
  let d = TRAFEGO.dados;
  if (d.mes !== mesAtual()) d = TRAFEGO.dados = { mes: mesAtual(), desde: inicioDoMes(), bytes: {}, avisos: [] };
  d.bytes[tipo] = (d.bytes[tipo] || 0) + n;
  TRAFEGO.salvar(5 * 60e3, false);
  // avisa os admins online quando passa de 80% e de 95%
  const total = Object.values(d.bytes).reduce((a, b) => a + b, 0);
  for (const marca of [80, 95]) {
    if (total >= (LIMITE_TRAFEGO_GB * 1e9 * marca) / 100 && !d.avisos.includes(marca)) {
      d.avisos.push(marca);
      avisarAdmins(`O servidor já usou ${marca}% do tráfego grátis do mês (${(total / 1e9).toFixed(2)} GB de ${LIMITE_TRAFEGO_GB} GB). Se passar, o Render suspende o site até o mês que vem. Veja em Painel de admin → Servidor.`);
    }
  }
}
const tamanhoDe = (c) => (typeof c === 'string' ? Buffer.byteLength(c) : c?.length || 0);
function medirResposta(res, tipo) {
  const escrever = res.write;
  const terminar = res.end;
  res.write = function (chunk, ...resto) {
    if (chunk && typeof chunk !== 'function') contarTrafego(tipo, tamanhoDe(chunk));
    return escrever.call(this, chunk, ...resto);
  };
  res.end = function (chunk, ...resto) {
    if (chunk && typeof chunk !== 'function') contarTrafego(tipo, tamanhoDe(chunk));
    contarTrafego(tipo, 300); // cabeçalhos, mais ou menos
    return terminar.call(this, chunk, ...resto);
  };
}
function trafegoParaAdmin() {
  const d = TRAFEGO.dados.mes === mesAtual() ? TRAFEGO.dados : { mes: mesAtual(), desde: inicioDoMes(), bytes: {} };
  return { mes: d.mes, desde: Math.max(d.desde || 0, inicioDoMes()), inicioDoMes: inicioDoMes(), bytes: d.bytes, limiteGB: LIMITE_TRAFEGO_GB };
}

// ---------- Problemas relatados e erros da página (só admins veem) ----------
// Cada um num registro por dia, por pelo menos 30 dias (veja "diario")
const RELATOS = diario('relatos', { maxPorDia: 300 });
const ERROS = diario('erros', { maxPorDia: 500, campo: 'ultima' }); // erro que volta a acontecer vai para o dia de hoje
const QUALIDADE = diario('qualidade', { maxPorDia: 1000 });
async function carregarProblemas() {
  await Promise.all([RELATOS.carregar(), ERROS.carregar(), QUALIDADE.carregar()]);
  await migrarParaDias('problemas', (d) => {
    const ids = new Set(RELATOS.todos().map((x) => x.id));
    for (const x of Array.isArray(d?.relatos) ? d.relatos : []) if (x && x.t && !ids.has(x.id)) RELATOS.adicionar(x);
    for (const x of Array.isArray(d?.erros) ? d.erros : []) if (x && x.ultima && !ERROS.achar((y) => y.msg === x.msg && y.onde === x.onde)) ERROS.adicionar(x);
    const qs = new Set(QUALIDADE.todos().map((x) => `${x.t}|${x.nome}|${x.papel}`));
    for (const x of Array.isArray(d?.qualidade) ? d.qualidade : []) if (x && x.t && !qs.has(`${x.t}|${x.nome}|${x.papel}`)) QUALIDADE.adicionar(x);
  }, [RELATOS, ERROS, QUALIDADE]);
}
function avisarAdmins(texto) {
  for (const x of users.values()) if (x.admin && x.joined && !x.kicked) enviar(x, { type: 'avisoAdmin', texto });
}
const textoLimpo = (t, max) => (typeof t === 'string' ? t.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim().slice(0, max) : '');
function limiteDe(u, campo, max, janela) {
  const agora = Date.now();
  if (!u[campo] || agora - u[campo].desde > janela) u[campo] = { desde: agora, n: 0 };
  return ++u[campo].n > max;
}

// ---------- Som de entrada na sala (um por pessoa, de 1 a 10 s) ----------
// O navegador recorta o trecho e manda já pronto (Opus, uns 30 KB). Cada som fica numa chave própria,
// fora do bloco principal: no Upstash em `${CHAVE_UPSTASH}:som:<pid>`, no modo arquivo num JSON ao
// lado do DATA_FILE. O perfil guarda só a versão (data), que vai no endereço do som: trocar o som
// troca o endereço, e o navegador pode guardar cada versão para sempre.
const SOM_MAX_B64 = 210 * 1024; // até 10 s
const ARQUIVO_SONS = DATA_FILE.replace(/\.json$/i, '') + '-sons-entrada.json';
const SONS_CACHE = new Map(); // pid -> { tipo, buf, v }
let sonsArquivo = null;
async function arquivoDeSons() {
  if (!sonsArquivo) {
    const raw = await fs.promises.readFile(ARQUIVO_SONS, 'utf8').catch((e) => (e.code === 'ENOENT' ? '{}' : Promise.reject(e)));
    sonsArquivo = JSON.parse(raw);
  }
  return sonsArquivo;
}
async function lerSomEntrada(pid) {
  const p = data.perfis[pid];
  if (!p?.som) return null;
  const c = SONS_CACHE.get(pid);
  if (c && c.v === p.som) return c;
  const raw = USA_UPSTASH ? await upstash(['GET', `${CHAVE_UPSTASH}:som:${pid}`]) : (await arquivoDeSons())[pid];
  const x = typeof raw === 'string' ? JSON.parse(raw) : raw;
  if (!x?.b64 || x.v !== p.som) return null;
  const s = { tipo: x.tipo, buf: Buffer.from(x.b64, 'base64'), v: x.v };
  SONS_CACHE.set(pid, s);
  return s;
}
async function gravarSomEntrada(pid, valor) {
  SONS_CACHE.delete(pid);
  if (USA_UPSTASH) {
    await upstash(valor ? ['SET', `${CHAVE_UPSTASH}:som:${pid}`, JSON.stringify(valor)] : ['DEL', `${CHAVE_UPSTASH}:som:${pid}`]);
    return;
  }
  const a = await arquivoDeSons();
  if (valor) a[pid] = valor;
  else delete a[pid];
  await fs.promises.writeFile(ARQUIVO_SONS + '.tmp', JSON.stringify(a));
  await fs.promises.rename(ARQUIVO_SONS + '.tmp', ARQUIVO_SONS);
}
// audio: data URL do trecho pronto, ou null para voltar ao som padrão
async function definirSomEntrada(pid, audio) {
  const p = data.perfis[pid];
  if (!p) return { status: 404, erro: 'Esse nome não existe mais' };
  if (!audio) {
    if (p.som) {
      await gravarSomEntrada(pid, null);
      delete p.som;
      delete p.somVol;
      salvar();
      avisarPerfil(pid);
    }
    return { ok: true };
  }
  const m = /^data:(audio\/(?:webm|ogg))(?:;codecs=[\w.]+)?;base64,([A-Za-z0-9+/]+={0,2})$/.exec(String(audio));
  if (!m) return { status: 400, erro: 'Formato de áudio não aceito' };
  if (m[2].length > SOM_MAX_B64) return { status: 413, erro: 'O som ficou grande demais' };
  const v = Date.now();
  await gravarSomEntrada(pid, { tipo: m[1], b64: m[2], v });
  p.som = v;
  salvar();
  avisarPerfil(pid);
  return { ok: true, som: v };
}

// ---------- Visual do perfil: estilo do nome, avatar (foto ou GIF), faixa do cartão ----------
// O estilo (fonte, efeito, cores, cores do cartão, moldura) vai no perfil. As imagens ficam cada uma
// numa chave própria (como o som de entrada) e o perfil guarda só a versão, que vai no endereço:
// o navegador guarda cada versão para sempre e só baixa de novo quando a pessoa troca.
// GIF do avatar e da faixa ganham uma "capa" parada (WebP pequeno): a lista e o chat mostram a capa,
// e o GIF só é baixado quando alguém passa o mouse ou abre o cartão.
const FONTES_NOME = ['padrao', 'gotica', 'pixel', 'script', 'marcador', 'futurista', 'redonda', 'classica', 'grafite', 'rabiscada', 'esportiva', 'cyber', 'recorte', 'spray', 'pcantigo'];
const EFEITOS_NOME = ['solido', 'degrade', 'neon', 'contorno', '3d', 'bala', 'brilho', 'arcoiris', 'fundo', 'vazado', 'sombra', 'cromado', 'glitch', 'holografico', 'fogo', 'onda'];
const MOLDURAS = ['estrelas', 'nuvens', 'coroa', 'chamas', 'gato', 'fone', 'flores', 'neon', 'gelo', 'diabinho', 'anjo', 'raio', 'coracoes', 'galaxia', 'bolhas', 'outono'];
const COR_HEX = /^#[0-9a-f]{6}$/i;
// fd: fundo do cartão (foto ou GIF de até 3 MB); trocar grava por cima, o anterior não fica guardado
const IMG_LIMITES = { av: 1024 * 1024, avp: 80 * 1024, fx: 3 * 1024 * 1024, fxp: 160 * 1024, fd: 3 * 1024 * 1024, fdp: 200 * 1024 };
const ARQUIVO_IMGS = DATA_FILE.replace(/\.json$/i, '') + '-imagens.json';
const IMGS_CACHE = new Map(); // `${pid}:${tipo}` -> { tipo, buf, v } (as mais usadas ficam na memória)
const IMGS_LENDO = new Map();
const IMGS_CACHE_MAX = 40 * 1024 * 1024;
let imgsCacheBytes = 0;
let imgsArquivo = null;
const chaveImg = (pid, t) => `${CHAVE_UPSTASH}:img:${pid}:${t}`;
async function arquivoDeImagens() {
  if (!imgsArquivo) {
    const raw = await fs.promises.readFile(ARQUIVO_IMGS, 'utf8').catch((e) => (e.code === 'ENOENT' ? '{}' : Promise.reject(e)));
    imgsArquivo = JSON.parse(raw);
  }
  return imgsArquivo;
}
function tirarDoCache(k) {
  const velho = IMGS_CACHE.get(k);
  if (velho) { imgsCacheBytes -= velho.buf.length; IMGS_CACHE.delete(k); }
}
function guardarImgNoCache(k, s) {
  tirarDoCache(k);
  IMGS_CACHE.set(k, s);
  imgsCacheBytes += s.buf.length;
  for (const [kk, x] of IMGS_CACHE) {
    if (imgsCacheBytes <= IMGS_CACHE_MAX) break;
    IMGS_CACHE.delete(kk);
    imgsCacheBytes -= x.buf.length;
  }
}
async function lerImagemDoPerfil(pid, t, v) {
  const atual = data.perfis[pid]?.estilo?.[t];
  if (!atual || (v && v !== atual)) return null;
  const k = `${pid}:${t}`;
  const c = IMGS_CACHE.get(k);
  if (c && c.v === atual) { IMGS_CACHE.delete(k); IMGS_CACHE.set(k, c); return c; }
  if (IMGS_LENDO.has(k)) return IMGS_LENDO.get(k);
  const p = (async () => {
    const raw = USA_UPSTASH ? await upstash(['GET', chaveImg(pid, t)]) : (await arquivoDeImagens())[k];
    const x = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!x?.b64 || x.v !== atual) return null;
    const s = { tipo: x.tipo, buf: Buffer.from(x.b64, 'base64'), v: x.v };
    guardarImgNoCache(k, s);
    return s;
  })().finally(() => IMGS_LENDO.delete(k));
  IMGS_LENDO.set(k, p);
  return p;
}
async function gravarImagemDoPerfil(pid, t, valor) {
  const k = `${pid}:${t}`;
  tirarDoCache(k);
  if (USA_UPSTASH) {
    await upstash(valor ? ['SET', chaveImg(pid, t), JSON.stringify(valor)] : ['DEL', chaveImg(pid, t)]);
    return;
  }
  const a = await arquivoDeImagens();
  if (valor) a[k] = valor;
  else delete a[k];
  await fs.promises.writeFile(ARQUIVO_IMGS + '.tmp', JSON.stringify(a));
  await fs.promises.rename(ARQUIVO_IMGS + '.tmp', ARQUIVO_IMGS);
}
// O tipo sai do começo do arquivo (não do que o navegador disse): GIF, WebP ou JPEG
function tipoDaImagem(buf) {
  if (buf.length < 16) return null;
  const cab = buf.toString('latin1', 0, 6);
  if (cab === 'GIF87a' || cab === 'GIF89a') {
    const w = buf.readUInt16LE(6);
    const h = buf.readUInt16LE(8);
    return w && h && w <= 2048 && h <= 2048 ? 'image/gif' : null;
  }
  if (buf.toString('latin1', 0, 4) === 'RIFF' && buf.toString('latin1', 8, 12) === 'WEBP') return 'image/webp';
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  return null;
}
function bytesDaImagem(dataUrl, max) {
  const m = /^data:image\/(?:gif|webp|jpeg);base64,([A-Za-z0-9+/]+={0,2})$/.exec(String(dataUrl || ''));
  if (!m || m[1].length > Math.ceil(max / 3) * 4 + 4) return null;
  const buf = Buffer.from(m[1], 'base64');
  const tipo = buf.length <= max ? tipoDaImagem(buf) : null;
  return tipo ? { tipo, buf, b64: m[1] } : null;
}
// t = 'av' (avatar), 'fx' (faixa) ou 'fd' (fundo); capa = a primeira imagem do GIF, parada; cores = do fundo
async function definirImagemDoPerfil(pid, t, dados, capa, cores) {
  const p = data.perfis[pid];
  if (!p) return { status: 404, erro: 'Esse nome não existe mais' };
  const tc = `${t}p`;
  if (!dados) {
    if (p.estilo?.[t]) {
      delete p.estilo[t];
      delete p.estilo[tc];
      if (t === 'fd') { delete p.estilo.fdCores; delete p.estilo.fdAjuste; }
      if (!Object.keys(p.estilo).length) delete p.estilo;
      salvar();
      avisarPerfil(pid);
      await gravarImagemDoPerfil(pid, t, null);
      await gravarImagemDoPerfil(pid, tc, null);
    }
    return { ok: true };
  }
  const img = bytesDaImagem(dados, IMG_LIMITES[t]);
  if (!img) return { status: 413, erro: t === 'av' ? 'Use uma foto, ou um GIF de até 1 MB.' : 'Use uma foto, ou um GIF de até 3 MB.' };
  let c = null;
  if (img.tipo === 'image/gif') {
    c = bytesDaImagem(capa, IMG_LIMITES[tc]);
    if (!c || c.tipo === 'image/gif') return { status: 400, erro: 'Faltou a capa parada do GIF. Tente de novo.' };
  }
  // grava antes as imagens e só depois troca a versão no perfil (ninguém pede uma versão que não existe)
  const v = crypto.randomBytes(5).toString('hex');
  await gravarImagemDoPerfil(pid, t, { tipo: img.tipo, b64: img.b64, v });
  await gravarImagemDoPerfil(pid, tc, c ? { tipo: c.tipo, b64: c.b64, v } : null);
  p.estilo ||= {};
  p.estilo[t] = v;
  if (c) p.estilo[tc] = v;
  else delete p.estilo[tc];
  if (t === 'fd') {
    if (Array.isArray(cores) && cores.length === 2 && cores.every((x) => COR_HEX.test(String(x)))) p.estilo.fdCores = cores.map((x) => String(x).toLowerCase());
    else delete p.estilo.fdCores;
    delete p.estilo.fdAjuste; // o enquadramento era da imagem anterior
  }
  salvar();
  avisarPerfil(pid);
  return { ok: true, v, gif: !!c };
}
function limparEstilo(b, atual = {}) {
  const e = {};
  for (const t of Object.keys(IMG_LIMITES)) if (typeof atual[t] === 'string' && /^[0-9a-f]{10}$/.test(atual[t])) e[t] = atual[t];
  if (FONTES_NOME.includes(b?.fonte) && b.fonte !== 'padrao') e.fonte = b.fonte;
  if (EFEITOS_NOME.includes(b?.efeito) && b.efeito !== 'solido') e.efeito = b.efeito;
  const cores = Array.isArray(b?.cores) ? b.cores.map(String).filter((c) => COR_HEX.test(c)).slice(0, 2).map((c) => c.toLowerCase()) : [];
  if (cores.length) e.cores = cores;
  if (Array.isArray(b?.cartao) && b.cartao.length === 2 && b.cartao.every((c) => COR_HEX.test(String(c)))) e.cartao = b.cartao.map((c) => String(c).toLowerCase());
  if (MOLDURAS.includes(b?.moldura)) e.moldura = b.moldura;
  // cores tiradas do fundo (em cima e embaixo): o cartão acompanha a imagem; só valem com um fundo
  const fc = Array.isArray(atual.fdCores) ? atual.fdCores : b?.fdCores;
  if ((e.fd || b?.fd) && Array.isArray(fc) && fc.length === 2 && fc.every((c) => COR_HEX.test(String(c)))) e.fdCores = fc.map((c) => String(c).toLowerCase());
  // enquadramento do fundo: x e y (0 a 100, o ponto da imagem que fica no lugar), zoom (100 a 300%) e
  // modo ('c' preenche cortando o que sobra, 'i' mostra inteira). Sem mandar, fica o que estava.
  const fa = b && typeof b === 'object' && 'fdAjuste' in b ? b.fdAjuste : atual.fdAjuste;
  if ((e.fd || b?.fd) && fa && typeof fa === 'object') {
    const n = (v, a, z) => Math.round(Math.min(z, Math.max(a, Number(v))));
    if ([fa.x, fa.y, fa.z].every((v) => Number.isFinite(Number(v))) && ['c', 'i'].includes(fa.m)) {
      const aj = { x: n(fa.x, 0, 100), y: n(fa.y, 0, 100), z: n(fa.z, 100, 300), m: fa.m };
      if (aj.x !== 50 || aj.y !== 50 || aj.z !== 100 || aj.m !== 'c') e.fdAjuste = aj;
    }
  }
  return e;
}

// ---------- Registro de conexões (só admins veem) ----------
// Quem entrou, de qual IP e com qual navegador, e as tentativas recusadas. Fica num pedaço por
// dia (veja "diario"), por pelo menos 30 dias, sem limite de quantidade.
const CONEXOES = diario('conexoes', { maxPorDia: 3000 });
const sessoesAtivas = new Map(); // id da entrada -> quantas conexões abertas

function aparelhoDe(req) {
  const ua = String(req.headers['user-agent'] || '').slice(0, 500);
  const sistema = /Windows/.test(ua) ? 'Windows' : /Android/.test(ua) ? 'Android' : /iPhone|iPad|iPod/.test(ua) ? 'iPhone/iPad'
    : /Macintosh|Mac OS X/.test(ua) ? 'Mac' : /CrOS/.test(ua) ? 'Chromebook' : /Linux/.test(ua) ? 'Linux' : '';
  let app;
  if (/\bElectron\//.test(ua)) {
    const v = ua.match(/\/(\d+\.\d+\.\d+)\s+Chrome\/[\d.]+\s+Electron\//);
    app = `Programa${v ? ` ${v[1]}` : ''}`;
  } else if (/\bEdg(A|iOS)?\//.test(ua)) app = 'Edge';
  else if (/\bOPR\/|\bOpera\b/.test(ua)) app = 'Opera';
  else if (/SamsungBrowser/.test(ua)) app = 'Samsung Internet';
  else if (/Firefox\/|FxiOS/.test(ua)) app = 'Firefox';
  else if (/Chrome\/|CriOS/.test(ua)) app = 'Chrome';
  else if (/Safari\//.test(ua)) app = 'Safari';
  else app = ua ? 'Outro navegador' : 'Desconhecido';
  return sistema ? `${app} no ${sistema}` : app;
}

function anotar(entrada) {
  return CONEXOES.adicionar({ id: crypto.randomBytes(5).toString('hex'), t: Date.now(), ...entrada });
}
// Entrou: recarregar a página ou cair e voltar em seguida conta como a mesma visita
function registrarEntrada(u, req) {
  const aparelho = aparelhoDe(req);
  const agora = Date.now();
  const e = CONEXOES.achar((x) => x.tipo === 'entrou' && x.ip === u.ip && x.nome === u.name && x.aparelho === aparelho);
  if (e && (sessoesAtivas.get(e.id) > 0 || agora - (e.fim || 0) < 3 * 60e3)) {
    delete e.fim;
    delete e.saida;
    e.admin = e.admin || u.admin;
    CONEXOES.mudou(e);
    u.registro = e;
  } else {
    u.registro = anotar({ tipo: 'entrou', nome: u.name, ip: u.ip, aparelho, admin: u.admin });
  }
  sessoesAtivas.set(u.registro.id, (sessoesAtivas.get(u.registro.id) || 0) + 1);
}
function registrarSaida(u) {
  const e = u.registro;
  if (!e) return;
  u.registro = null;
  const n = (sessoesAtivas.get(e.id) || 1) - 1;
  if (n > 0) return sessoesAtivas.set(e.id, n);
  sessoesAtivas.delete(e.id);
  e.fim = Date.now();
  if (u.kicked) e.saida = u.kicked.banned ? 'banido' : 'expulso';
  CONEXOES.mudou(e);
}
// Recusado (senha errada, banido...): a mesma tentativa repetida vira uma linha só
function registrarRecusa(req, ip, nome, motivo) {
  const agora = Date.now();
  const e = CONEXOES.achar((x) => x.tipo === 'recusado' && x.ip === ip && x.motivo === motivo);
  if (e && agora - (e.ultima || e.t) < 10 * 60e3) {
    e.vezes = (e.vezes || 1) + 1;
    e.ultima = agora;
    if (nome && nome !== e.nome && !e.nomes?.includes(nome) && (e.nomes || []).length < 5) e.nomes = [...(e.nomes || []), nome];
    return CONEXOES.mudou(e);
  }
  anotar({ tipo: 'recusado', motivo, nome: nome || '?', ip, aparelho: aparelhoDe(req) });
}
async function carregarRegistro() {
  await CONEXOES.carregar();
  await migrarParaDias('conexoes', (lista) => {
    const tem = new Set(CONEXOES.todos().map((x) => x.id));
    for (const x of Array.isArray(lista) ? lista : []) if (x && typeof x.t === 'number' && !tem.has(x.id)) CONEXOES.adicionar(x);
  }, [CONEXOES]);
  // quem estava conectado quando o servidor desligou
  for (const x of CONEXOES.todos()) if (x.tipo === 'entrou' && !x.fim) { x.fim = x.ultimaVista || x.t; x.saida = 'reinicio'; CONEXOES.mudou(x); }
}

// ---------- Configurações do servidor ----------
const nomeServidor = () => data.settings.serverName || NOME_ENV;
const hashSite = () => ('senhaHash' in data.settings ? data.settings.senhaHash : SENHA_ENV_HASH);
const precisaSenha = () => !!hashSite();
const senhaSiteConfere = (p) => !hashSite() || confereSenha(p, hashSite());
const hashAdmin = () => ADMIN_ENV_HASH || data.settings.adminHash;

function garantirSenhaAdmin() {
  if (ADMIN_ENV_HASH || data.settings.adminHash) return;
  const nova = crypto.randomBytes(9).toString('base64').replace(/[^a-zA-Z0-9]/g, '').slice(0, 10);
  data.settings.adminHash = hashSenha(nova);
  data.settings.adminGerada = nova; // só enquanto ninguém trocar
  salvar();
}

// ---------- Aparelhos lembrados como admin ----------
// Quem entra com a senha de admin ganha uma chave longa e aleatória, guardada só no aparelho.
// O servidor guarda apenas o resumo (SHA-256) dela. Vale por 180 dias sem uso e deixa de valer
// sozinha quando a senha de admin muda. Dá para esquecer um aparelho pelo painel de admin.
const LEMBRETE_DIAS = 180;
const resumo = (t) => crypto.createHash('sha256').update(String(t)).digest('hex');
let versaoMemo = null;
function versaoSenhaAdmin() {
  // marca que muda quando a senha de admin muda (sem guardar nada que revele a senha)
  if (ADMIN_SENHA_ENV) {
    if (!data.settings.saltLembrete) {
      data.settings.saltLembrete = crypto.randomBytes(16).toString('hex');
      salvar();
    }
    if (versaoMemo?.salt !== data.settings.saltLembrete) {
      versaoMemo = { salt: data.settings.saltLembrete, v: 'e' + resumo(crypto.scryptSync(ADMIN_SENHA_ENV, data.settings.saltLembrete, 32)).slice(0, 16) };
    }
    return versaoMemo.v;
  }
  return 'p' + resumo(data.settings.adminHash || '').slice(0, 16);
}
function limparLembretes() {
  const limite = Date.now() - LEMBRETE_DIAS * 864e5;
  const v = versaoSenhaAdmin();
  const antes = data.lembretes.length;
  data.lembretes = data.lembretes.filter((r) => r && r.usado >= limite && r.versao === v).slice(-30);
  if (data.lembretes.length !== antes) salvar();
}
function criarLembrete(u, req) {
  limparLembretes();
  const token = crypto.randomBytes(32).toString('base64url');
  const agora = Date.now();
  const reg = { id: crypto.randomBytes(6).toString('hex'), hash: resumo(token), nome: u.name, aparelho: aparelhoDe(req), criado: agora, usado: agora, versao: versaoSenhaAdmin() };
  data.lembretes.push(reg);
  data.lembretes = data.lembretes.slice(-30);
  salvar();
  return { id: reg.id, token };
}
function lembreteValido(token) {
  if (typeof token !== 'string' || token.length < 30 || token.length > 100) return null;
  limparLembretes();
  const h = resumo(token);
  return data.lembretes.find((r) => r.hash.length === h.length && crypto.timingSafeEqual(Buffer.from(r.hash), Buffer.from(h))) || null;
}

// ---------- Proteção contra chute de senha ----------
const tentativas = new Map(); // ip -> { n, desde }
const JANELA = 10 * 60e3;
function bloqueado(ip) {
  const t = tentativas.get(ip);
  return !!t && t.n >= 8 && Date.now() - t.desde < JANELA;
}
function falhou(ip) {
  const t = tentativas.get(ip);
  if (!t || Date.now() - t.desde > JANELA) tentativas.set(ip, { n: 1, desde: Date.now() });
  else t.n++;
}
setInterval(() => {
  for (const [ip, t] of tentativas) if (Date.now() - t.desde > JANELA) tentativas.delete(ip);
}, JANELA);

function ipDe(req) {
  const h = req.headers;
  const ip = h['cf-connecting-ip'] || h['true-client-ip'] || (h['x-forwarded-for'] || '').split(',')[0].trim() || h['x-real-ip'] || req.socket.remoteAddress || '';
  return String(ip).replace(/^::ffff:/, '').slice(0, 64);
}

// ---------- Usuários conectados (só em memória) ----------
const users = new Map(); // id -> usuário
const tokens = new Map(); // token -> id
const expulsos = new Map(); // token -> motivo (para avisar quem foi expulso)

const CORES = ['#ffb23f', '#ff9a76', '#ff6b81', '#f78fd3', '#c39bff', '#9fa8ff', '#6cc6ff', '#4fe0d0', '#43d9a3', '#c3e86b'];

function publicUser(u) {
  return {
    id: u.id, name: u.name, color: u.color, sala: u.sala, live: u.live, admin: !!u.admin,
    mudo: !!u.mudo, surdo: !!u.surdo, silenciado: silencioDe(u) > Date.now(),
    ...(u.efeitos ? { efeitos: true } : {}),
    ...(u.camOk ? { camOk: true } : {}),
    ...(u.cam && u.sala ? { cam: true } : {}),
    ...(u.jogo ? { jogo: u.jogo.nome, jogoDesde: u.jogo.desde } : {}),
    ...(u.pid ? { pid: u.pid } : {}),
    ...(u.live && u.caneta ? { caneta: u.caneta } : {}),
  };
}

// ---------- Caneta: quem assiste desenha por cima da transmissão ----------
// Quem transmite escolhe o padrão (todos ou ninguém) e as exceções. Cada traço passa por aqui:
// o servidor confere a permissão e só repassa para quem está na mesma sala.
const CANETA_PADRAO = () => ({ padrao: 'ninguem', excecoes: [] });
function podeDesenhar(transmissor, quem) {
  const c = transmissor.caneta || CANETA_PADRAO();
  return (c.padrao === 'todos') !== c.excecoes.includes(quem.id);
}
function pontosDaTinta(p) {
  if (!Array.isArray(p) || !p.length || p.length > 64) return null;
  const r = [];
  for (const xy of p) {
    if (!Array.isArray(xy) || xy.length !== 2) return null;
    const [x, y] = xy.map(Number);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    r.push([Math.round(Math.min(1, Math.max(0, x)) * 1e4) / 1e4, Math.round(Math.min(1, Math.max(0, y)) * 1e4) / 1e4]);
  }
  return r;
}
function listaUsuarios() {
  return [...users.values()].filter((u) => u.joined && !u.kicked).map(publicUser);
}
function enviar(u, obj) {
  if (u.res) {
    try {
      u.res.write(`data: ${JSON.stringify(obj)}\n\n`);
    } catch {
      /* conexão caiu; o 'close' cuida do resto */
    }
  } else if (u.mode === 'poll') {
    u.queue.push(obj);
    if (u.queue.length > 500) u.queue.splice(0, u.queue.length - 500);
    if (u.poller) responderPoll(u);
  }
}
function armarRemocao(u, ms) {
  clearTimeout(u.removeTimer);
  u.removeTimer = setTimeout(() => removerUsuario(u), ms);
}
function responderPoll(u) {
  const res = u.poller;
  u.poller = null;
  clearTimeout(u.pollTimer);
  const events = u.queue;
  u.queue = [];
  json(res, 200, { events });
  if (!u.kicked) armarRemocao(u, 20000); // o navegador deve voltar logo com outro pedido
}
// Versão mais nova do programa para Windows (a de desktop/package.json deste mesmo envio):
// o site avisa quem ainda está numa versão antiga.
const VERSAO_PROGRAMA = (() => {
  try {
    const v = JSON.parse(fs.readFileSync(path.join(__dirname, 'desktop', 'package.json'), 'utf8')).version;
    return /^\d+\.\d+\.\d+$/.test(v) ? v : null;
  } catch {
    return null;
  }
})();
// O Render informa qual envio do GitHub está no ar (aparece no detalhe da versão)
const COMMIT = /^[0-9a-f]{7,40}$/i.test(process.env.RENDER_GIT_COMMIT || '') ? process.env.RENDER_GIT_COMMIT.slice(0, 7) : '';
// datas comemorativas: o admin liga uma e o visual de todo mundo muda (cores, enfeites e animação)
const FESTAS = new Set(['ano-novo', 'carnaval', 'pascoa', 'namorados', 'halloween', 'natal',
  ...['rato', 'boi', 'tigre', 'coelho', 'dragao', 'serpente', 'cavalo', 'cabra', 'macaco', 'galo', 'cao', 'porco'].map((a) => `cn-${a}`)]); // Ano Novo Chinês
const festaAtual = () => (FESTAS.has(data.settings.festa) ? data.settings.festa : '');
function configPublica() {
  return {
    serverName: nomeServidor(), needsPassword: precisaSenha(), locked: !!data.settings.locked, festa: festaAtual(),
    ...(TERMO.dados.premios || Object.keys(TERMO.dados.titulos).length ? { termo: { premios: TERMO.dados.premios, titulos: TERMO.dados.titulos } } : {}),
    ...(premiosPublicos() ? { premios: premiosPublicos() } : {}),
    ...(premioDaTga() ? { tga: premioDaTga() } : {}), // páginas abertas antes dos eventos
    ...(VERSAO_PROGRAMA ? { programa: VERSAO_PROGRAMA } : {}),
    ...(COMMIT ? { build: COMMIT } : {}),
    // só se o TURN da Cloudflare está funcionando (nada de senha): ajuda a conferir de fora
    ...(turnUsado() ? { turn: turnLiberado() ? 'ligado' : `parado: ${motivoTurnParado()}` } : {}),
    sfu: sfuLiberado(), // o repetidor da Cloudflare está valendo (quem transmite para 2+ pessoas usa)
  };
}
function enviarInit(u) {
  const historico = {};
  const antigas = {};
  for (const c of data.channels) {
    const ult = (MSGS.recentes[c.id] || []).slice(-MSG_PAGINA);
    historico[c.id] = ult.map(msgParaEnviar);
    antigas[c.id] = ult.length ? ult[0].pos : (MSGS.total[c.id] || 0); // de onde começam as mais antigas (0: não tem)
  }
  enviar(u, {
    type: 'init',
    me: publicUser(u),
    muted: silencioDe(u),
    ...configPublica(),
    channels: data.channels,
    messages: historico,
    fixadas: data.fixadas,
    dms: u.pid ? minhasDms(u.pid) : [],
    antigas,
    perfis: perfisPublicos(),
    users: listaUsuarios(),
    iceServers: iceDe(u),
  });
}
function broadcast(obj) {
  for (const u of users.values()) enviar(u, obj);
}
function broadcastPresenca() {
  broadcast({ type: 'presence', users: listaUsuarios() });
  conferirSalasDoBot();
}
function broadcastConfig() {
  broadcast({ type: 'settings', ...configPublica() });
}
function removerUsuario(u) {
  if (!users.has(u.id)) return;
  clearTimeout(u.removeTimer);
  users.delete(u.id);
  tokens.delete(u.token);
  registrarSaida(u);
  if (u.res) {
    try { u.res.end(); } catch { /* ignore */ }
  }
  if (u.poller) {
    clearTimeout(u.pollTimer);
    try { json(u.poller, 401, { error: 'sessão encerrada', ...(u.kicked ? { kicked: u.kicked } : {}) }); } catch { /* ignore */ }
  }
  if (u.joined) {
    console.log(`- ${u.name} saiu`);
    // a lista de offline mostra há quanto tempo a pessoa saiu
    const p = u.pid && data.perfis[u.pid];
    if (p && !desligando) {
      p.visto = Date.now();
      salvar();
      broadcast({ type: 'visto', id: u.pid, visto: p.visto });
    }
    broadcastPresenca();
  }
}

// ---------- Moderação ----------
// a pessoa e as outras sessões dela (o mesmo nome aberto em outro aparelho)
function mesmaPessoa(alvo) {
  return [alvo, ...[...users.values()].filter((x) => x !== alvo && alvo.pid && x.pid === alvo.pid && x.joined && !x.kicked)];
}
function ipCompartilhado(alvo) {
  // Se outra pessoa online usa o mesmo IP (mesma casa, mesmo proxy...), não dá para punir pelo IP.
  return [...users.values()].some((x) => x !== alvo && x.joined && !x.kicked && x.ip === alvo.ip);
}
function banDe(ip, device, pid) {
  return data.bans.find((b) => (b.ip && b.ip === ip) || (b.device && device && b.device === device) || (b.pid && pid && b.pid === pid)
    || (device && Array.isArray(b.aparelhos) && b.aparelhos.includes(device)));
}
function silencioDe(u) {
  const agora = Date.now();
  const m = data.mutes.find((x) => x.until > agora && ((x.ip && x.ip === u.ip) || (x.device && u.device && x.device === u.device) || (x.pid && u.pid && x.pid === u.pid)));
  return m ? m.until : 0;
}

// ---------- Perfis: cada pessoa entra sempre com o mesmo nome ----------
// O aparelho guarda uma chave (o servidor só guarda o resumo dela). Com ela, a pessoa entra
// sempre com o nome que escolheu; dá para trocar de nome lá dentro, e as mensagens antigas
// passam a mostrar o nome novo. Para usar outro aparelho, gera um código de acesso.
const MAX_PERFIS = 500;
const resumoDe = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
const nomeNormal = (n) => String(n || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();
function donoDoNome(nome) {
  const k = nomeNormal(nome);
  for (const [id, p] of Object.entries(data.perfis)) if (nomeNormal(p.nome) === k) return id;
  return null;
}
// ---------- Nomes novos com aprovação ----------
// Ligado, quem escolhe um nome novo fica esperando um admin aprovar: assim ninguém cria
// contas reservas à vontade. Quem já tem nome, quem entra com código de acesso e admins entram
// direto. O admin vê, em cada pedido, outros nomes que já usaram a mesma internet ou o mesmo aparelho.
const PEDIDO_VALIDADE = 7 * 864e5;
// padrão: ligado no site de verdade (Upstash); desligado no modo arquivo (testes e uso no próprio PC)
const aprovarNovos = () => (typeof data.settings.aprovarNovos === 'boolean' ? data.settings.aprovarNovos : USA_UPSTASH);
const redeDe = (ip) => resumoDe(`rede:${ip}`).slice(0, 16); // só o resumo do IP, para comparar
function limparPedidos() {
  for (const [id, p] of Object.entries(data.pedidos)) if (Date.now() - p.criado > PEDIDO_VALIDADE) delete data.pedidos[id];
}
const pedidoDoNome = (nome) => Object.entries(data.pedidos).find(([, p]) => !p.recusado && nomeNormal(p.nome) === nomeNormal(nome))?.[0] || null;
function parecidosCom(p) {
  // outros nomes que já entraram da mesma internet ou do mesmo aparelho
  return Object.entries(data.perfis)
    .filter(([, x]) => (p.rede && (x.redes || []).includes(p.rede)) || (p.device && (x.aparelhos || []).includes(p.device)))
    .map(([id, x]) => ({ pid: id, nome: x.nome, mesmoAparelho: !!(p.device && (x.aparelhos || []).includes(p.device)) }))
    .slice(0, 8);
}
function pedidosParaAdmin() {
  limparPedidos();
  return Object.entries(data.pedidos).filter(([, p]) => !p.aprovado && !p.recusado)
    .map(([id, p]) => ({ id, nome: p.nome, cor: p.cor, criado: p.criado, aparelho: p.aparelho, parecidos: parecidosCom(p) }))
    .sort((a, b) => a.criado - b.criado);
}
function avisarPedido(p) {
  const parecidos = parecidosCom(p);
  avisarAdmins(`${p.nome} quer entrar com um nome novo.${parecidos.length ? ` Atenção: ${parecidos.map((x) => x.nome).join(', ')} já ${parecidos.length === 1 ? 'entrou' : 'entraram'} desta mesma internet ou aparelho.` : ''} Aprove ou recuse no painel de admin (aba Pessoas).`);
  for (const x of users.values()) if (x.admin && x.joined && !x.kicked) enviar(x, { type: 'pedidos', n: pedidosParaAdmin().length });
}

// O que todo mundo vê de cada nome: a cor, quando foi visto pela última vez (para a lista de quem
// está offline) e se está fora da lista (banido, ou tirado por um admin). Nada de IP.
// ---------- Status personalizado (Ausente, Não perturbe e um texto curto; some na hora marcada) ----------
const statusValido = (p) => (p?.status && (p.status.tipo || p.status.texto) && !(p.status.ate && p.status.ate <= Date.now()) ? p.status : null);
const STATUS_TIMERS = new Map();
function agendarFimDoStatus(pid) {
  clearTimeout(STATUS_TIMERS.get(pid));
  STATUS_TIMERS.delete(pid);
  const ate = data.perfis[pid]?.status?.ate;
  if (!ate) return;
  STATUS_TIMERS.set(pid, setTimeout(() => {
    STATUS_TIMERS.delete(pid);
    const p = data.perfis[pid];
    if (p?.status?.ate && p.status.ate <= Date.now() + 1000) { delete p.status; salvar(); avisarPerfil(pid); }
  }, Math.max(1000, ate - Date.now())));
}

function perfilPublico(id) {
  const p = data.perfis[id];
  const fora = p.oculto || data.bans.some((b) => b.pid === id);
  return { nome: p.nome, cor: p.cor, visto: p.visto || p.criado || 0, ...(fora ? { fora: true } : {}), ...(p.som ? { som: p.som, ...(p.somVol && p.somVol !== 1 ? { somVol: p.somVol } : {}) } : {}), ...(statusValido(p) ? { status: p.status } : {}), ...(p.estilo && Object.keys(p.estilo).length ? { estilo: p.estilo } : {}) };
}
function perfisPublicos() {
  const o = {};
  for (const id of Object.keys(data.perfis)) o[id] = perfilPublico(id);
  return o;
}
function avisarPerfil(id, extra = {}) {
  if (data.perfis[id]) broadcast({ type: 'perfil', id, ...perfilPublico(id), ...extra });
}
const CODIGOS = new Map(); // código -> { pid, ate }
const LETRAS_CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sem 0/O e 1/I, que confundem
const codigoNormal = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
function novoCodigo(pid) {
  const agora = Date.now();
  for (const [c, x] of CODIGOS) if (x.pid === pid || x.ate < agora) CODIGOS.delete(c);
  let c = '';
  for (const b of crypto.randomBytes(8)) c += LETRAS_CODIGO[b % LETRAS_CODIGO.length];
  const ate = agora + 15 * 60e3;
  CODIGOS.set(c, { pid, ate });
  return { codigo: `${c.slice(0, 4)}-${c.slice(4)}`, ate };
}
// Menções: "@Nome" de alguém registrado vira <@id> (assim a menção acompanha se a pessoa trocar
// de nome). Acha o nome mais comprido que combina, sem ligar para maiúsculas e acentos, e aceita
// nomes com espaço ("@Ana Paula").
const letraOuNumero = /[\p{L}\p{N}_]/u;
function converterMencoes(texto) {
  if (!texto.includes('@')) return texto;
  const nomes = Object.entries(data.perfis).map(([id, p]) => [id, p.nome, nomeNormal(p.nome)]).sort((a, b) => b[1].length - a[1].length);
  let out = '';
  let i = 0;
  while (i < texto.length) {
    const j = texto.indexOf('@', i);
    if (j < 0) { out += texto.slice(i); break; }
    out += texto.slice(i, j);
    let casou = null;
    if (!letraOuNumero.test(texto[j - 1] || ' ')) { // não pega e-mails (fulano@site)
      const resto = texto.slice(j + 1);
      for (const [id, nome, normal] of nomes) {
        const trecho = resto.slice(0, nome.length);
        if (trecho.length === nome.length && nomeNormal(trecho) === normal && !letraOuNumero.test(resto[nome.length] || ' ')) { casou = [id, nome.length]; break; }
      }
    }
    if (casou) { out += `<@${casou[0]}>`; i = j + 1 + casou[1]; } else { out += '@'; i = j + 1; }
  }
  return out;
}

// ---------- Roleta: um canal de texto onde dá para sortear entre opções ----------
// Criado uma vez só (se um admin apagar, não volta sozinho). Um canal que já se chame "roleta" vira ele.
function criarCanalDaRoleta() {
  if (!podeSalvar || data.settings.roletaCriada) return;
  if (!data.channels.some((c) => c.roleta)) {
    const ja = data.channels.find((c) => c.type === 'text' && (c.id === 'roleta' || nomeNormal(c.name) === 'roleta'));
    if (ja) ja.roleta = true;
    else {
      const ultimoTexto = data.channels.map((c) => c.type).lastIndexOf('text');
      let id = 'roleta';
      for (let n = 2; data.channels.some((c) => c.id === id); n++) id = `roleta-${n}`;
      data.channels.splice(ultimoTexto + 1, 0, { id, name: 'roleta', type: 'text', roleta: true });
    }
  }
  data.settings.roletaCriada = true;
  salvar();
}
// ---------- X1 Otário?: pedra, papel e tesoura entre duas pessoas ----------
// Criado uma vez só, como a roleta. As jogadas ficam só aqui no servidor (na memória) e só aparecem
// para todos quando os dois escolheram; empate vira outra rodada. Se o servidor reiniciar no meio,
// o desafio expira (as jogadas escondidas se perderam).
function criarCanalDoX1() {
  if (!podeSalvar || data.settings.x1Criado) return;
  if (!data.channels.some((c) => c.x1)) {
    const depois = Math.max(data.channels.findIndex((c) => c.roleta), data.channels.map((c) => c.type).lastIndexOf('text'));
    let id = 'x1';
    for (let n = 2; data.channels.some((c) => c.id === id); n++) id = `x1-${n}`;
    data.channels.splice(depois + 1, 0, { id, name: 'X1 Otário?', type: 'text', x1: true });
  }
  data.settings.x1Criado = true;
  salvar();
}
const JOGADAS = ['pedra', 'papel', 'tesoura'];
const VENCE = { pedra: 'tesoura', papel: 'pedra', tesoura: 'papel' };
const X1_PRAZO = 10 * 60e3;
const X1_MAX_RODADAS = 10;
const X1_SEGREDOS = new Map(); // id do duelo -> { a, b, timer } (as jogadas da rodada, escondidas)
function x1Publicar(c, m) {
  regravarMensagem(c.id, m, semPos(m));
  broadcast({ type: 'x1', channel: c.id, id: m.id, x1: m.x1 });
}
function x1Encerrar(c, m, estado) {
  const seg = X1_SEGREDOS.get(m.id);
  if (seg) clearTimeout(seg.timer);
  X1_SEGREDOS.delete(m.id);
  m.x1.estado = estado;
  m.x1.prontos = { a: false, b: false };
  m.x1.atualizado = Date.now();
  x1Publicar(c, m);
}
function x1Vigiar(c, m) {
  const seg = X1_SEGREDOS.get(m.id);
  if (!seg) return;
  clearTimeout(seg.timer);
  seg.timer = setTimeout(async () => {
    try {
      const atual = await acharMensagem(c.id, m.id, m.pos);
      if (atual?.x1 && (atual.x1.estado === 'pendente' || atual.x1.estado === 'jogando')) x1Encerrar(c, atual, 'expirado');
    } catch { /* tenta de novo quando alguém mexer */ }
  }, X1_PRAZO);
}
// O sorteio é feito aqui (todo mundo vê o mesmo resultado, ninguém escolhe quem ganha)
function limparItensDaRoleta(lista) {
  const vistos = new Set();
  return (Array.isArray(lista) ? lista : [])
    .map((x) => String(x || '').replace(/\s+/g, ' ').trim().slice(0, 40))
    .filter((x) => x && !vistos.has(x.toLowerCase()) && vistos.add(x.toLowerCase()))
    .slice(0, 20);
}

// ---------- Termo: a palavra do dia, no canal #termo ----------
// A palavra fica só aqui no servidor: o navegador só recebe as cores de cada palpite (e a palavra
// depois que a pessoa termina). Cada um tem 6 tentativas por dia, no horário de Brasília. Quem
// termina aparece no canal com as cores (sem as letras). Na virada do dia, uma telinha mostra a
// palavra de ontem e o ranking; na virada do mês, o ranking do mês, e os 3 primeiros ganham
// medalha no nome durante o mês seguinte. Pontos: acertar em 1 = 6 pontos ... em 6 = 1 ponto.
let TERMO_PALAVRAS = { RESPOSTAS: [], ACEITAS: [] };
try { TERMO_PALAVRAS = require('./termo-palavras.js'); } catch { console.warn('  Termo desligado: não achei o termo-palavras.js'); }
// palpites: qualquer palavra do dicionário (termo-dicionario.js, MPL-2.0); sem ele, valem só as listas
let TERMO_DICIONARIO = [];
try { TERMO_DICIONARIO = require('./termo-dicionario.js'); } catch { console.warn('  Termo: sem o termo-dicionario.js, só valem as palavras da lista.'); }
const termoNorm = (t) => semAcento(t).toUpperCase().replace(/[^A-Z]/g, '');
const TERMO_RESPOSTAS = TERMO_PALAVRAS.RESPOSTAS.filter((p) => termoNorm(p).length === 5);
const TERMO_ACEITAS = new Set([...TERMO_DICIONARIO, ...TERMO_PALAVRAS.ACEITAS, ...TERMO_RESPOSTAS].map(termoNorm));
const TERMO_TENTATIVAS = 6;
const FMT_DIA_BR = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' });
const diaNoBrasil = (t = Date.now()) => FMT_DIA_BR.format(t);
const diaAnterior = (dia) => new Date(Date.parse(`${dia}T12:00:00Z`) - 86400e3).toISOString().slice(0, 10);
const TERMO = guardadoSeparado('termo', () => ({
  dia: '', palavra: '', usadas: [], jogos: {}, // hoje: a palavra e o jogo de cada um (pid -> { p: palpites, fim, t0, t1 })
  mes: '', placar: {}, // o mês: pid -> { pts, v: vitórias, j: jogos, t: soma das tentativas nas vitórias }
  seq: {}, // pid -> { n: dias seguidos acertando, ult: último dia jogado }
  premios: null, titulos: {}, // medalhas do mês passado ({ mes, top: [pids] }) e quantas vezes cada um foi campeão
}));
const canalDoTermo = () => data.channels.find((c) => c.termo);
function criarCanalDoTermo() {
  if (!podeSalvar || data.settings.termoCriado || !TERMO_RESPOSTAS.length) return;
  if (!data.channels.some((c) => c.termo)) {
    const depois = Math.max(data.channels.findIndex((c) => c.x1), data.channels.map((c) => c.type).lastIndexOf('text'));
    let id = 'termo';
    for (let n = 2; data.channels.some((c) => c.id === id); n++) id = `termo-${n}`;
    data.channels.splice(depois + 1, 0, { id, name: 'termo', type: 'text', termo: true });
  }
  data.settings.termoCriado = true;
  salvar();
}
// v = letra certa no lugar certo, a = a letra existe em outro lugar, c = não tem (letras repetidas contam certo)
function termoCores(palpite, alvo) {
  const r = ['c', 'c', 'c', 'c', 'c'];
  const sobra = {};
  for (let i = 0; i < 5; i++) {
    if (palpite[i] === alvo[i]) r[i] = 'v';
    else sobra[alvo[i]] = (sobra[alvo[i]] || 0) + 1;
  }
  for (let i = 0; i < 5; i++) {
    if (r[i] !== 'v' && sobra[palpite[i]]) { r[i] = 'a'; sobra[palpite[i]]--; }
  }
  return r.join('');
}
function termoRankingDia(d) {
  return Object.entries(d.jogos)
    .filter(([, j]) => j.fim)
    .map(([pid, j]) => ({ pid, n: j.fim === 1 ? j.p.length : 0, ms: Math.max(0, (j.t1 || 0) - (j.t0 || 0)) }))
    .sort((a, b) => (a.n === 0) - (b.n === 0) || a.n - b.n || a.ms - b.ms);
}
function termoRankingMes(d) {
  const media = (x) => (x.v ? x.t / x.v : 99);
  return Object.entries(d.placar)
    .map(([pid, x]) => ({ pid, pts: x.pts, v: x.v, j: x.j, t: x.t }))
    .sort((a, b) => b.pts - a.pts || b.v - a.v || media(a) - media(b) || a.j - b.j);
}
function termoMensagem(sistema, campos, text) {
  const c = canalDoTermo();
  if (!c) return;
  const m = guardarMensagem({
    id: crypto.randomBytes(8).toString('hex'), ch: c.id, sistema, ...campos,
    figura: crypto.randomInt(3), name: nomeServidor(), color: '#3db3f0', text, ts: Date.now(),
  });
  broadcast({ type: 'msg', msg: m });
}
// troca o dia (e o mês): anuncia o de ontem, sorteia a palavra nova (uma que ainda não saiu)
function termoGirar() {
  if (!TERMO.ok || !TERMO_RESPOSTAS.length) return;
  const d = TERMO.dados;
  const hoje = diaNoBrasil();
  if (d.dia === hoje) return;
  const ontem = termoRankingDia(d);
  if (d.dia && d.palavra && ontem.length) {
    termoMensagem('termo-dia', { termoDia: { dia: d.dia, palavra: d.palavra, top: ontem.slice(0, 10), total: ontem.length } },
      `Termo de ${d.dia.split('-').reverse().join('/')}: a palavra era ${d.palavra.toUpperCase()}`);
  }
  const mes = hoje.slice(0, 7);
  if (d.mes !== mes) {
    if (d.mes) {
      const top = termoRankingMes(d).filter((x) => x.pts > 0).slice(0, 10);
      d.premios = top.length ? { mes: d.mes, top: top.slice(0, 3).map((x) => x.pid) } : null;
      if (top.length) {
        d.titulos[top[0].pid] = (d.titulos[top[0].pid] || 0) + 1;
        termoMensagem('termo-mes', { termoMes: { mes: d.mes, top } }, `Ranking do Termo de ${d.mes.split('-').reverse().join('/')}: quem ganhou foi ${data.perfis[top[0].pid]?.nome || 'alguém'}!`);
      }
    }
    d.mes = mes;
    d.placar = {};
  }
  const usadas = new Set(d.usadas);
  let livres = TERMO_RESPOSTAS.filter((p) => !usadas.has(termoNorm(p)));
  if (!livres.length) { d.usadas = []; livres = TERMO_RESPOSTAS.slice(); }
  const palavra = livres[crypto.randomInt(livres.length)];
  Object.assign(d, { dia: hoje, palavra, jogos: {} });
  d.usadas.push(termoNorm(palavra));
  TERMO.sujo = true;
  TERMO.gravar(); // grava já: não sorteia de novo nem anuncia duas vezes se o servidor reiniciar
  broadcast({ type: 'termo', dia: hoje });
  broadcastConfig(); // medalhas do mês
}
function termoEstadoDe(pid) {
  const d = TERMO.dados;
  const j = d.jogos[pid];
  const alvo = termoNorm(d.palavra);
  return {
    dia: d.dia, max: TERMO_TENTATIVAS,
    palpites: (j?.p || []).map((p) => ({ p, c: termoCores(p, alvo) })),
    fim: j?.fim || 0,
    ...(j?.fim ? { palavra: d.palavra } : {}),
    hoje: termoRankingDia(d),
    jogando: Object.values(d.jogos).filter((x) => !x.fim).length,
    mes: d.mes, ranking: termoRankingMes(d).slice(0, 30),
    seq: d.seq[pid]?.ult === d.dia || d.seq[pid]?.ult === diaAnterior(d.dia) ? d.seq[pid].n : 0,
    premios: d.premios,
  };
}
function termoTerminar(u, j, venceu) {
  const d = TERMO.dados;
  j.fim = venceu ? 1 : 2;
  j.t1 = Date.now();
  const x = (d.placar[u.pid] ||= { pts: 0, v: 0, j: 0, t: 0 });
  x.j++;
  if (venceu) { x.v++; x.t += j.p.length; x.pts += TERMO_TENTATIVAS + 1 - j.p.length; }
  const s = (d.seq[u.pid] ||= { n: 0, ult: '' });
  s.n = venceu ? (s.ult === diaAnterior(d.dia) ? s.n + 1 : 1) : 0;
  s.ult = d.dia;
  const alvo = termoNorm(d.palavra);
  termoMensagem('termo', { alvo: u.pid, termo: { dia: d.dia, n: venceu ? j.p.length : 0, cores: j.p.map((p) => termoCores(p, alvo)), seq: s.n } },
    venceu ? `${u.name} acertou o Termo de hoje em ${j.p.length}/${TERMO_TENTATIVAS}` : `${u.name} não acertou o Termo de hoje`);
  TERMO.sujo = true;
  TERMO.gravar();
  broadcast({ type: 'termo', dia: d.dia });
}
// no #termo, a palavra de hoje escrita no chat vira spoiler (||assim||)
function termoSemSpoiler(c, text) {
  if (!c?.termo || !TERMO.dados.palavra) return text;
  const alvo = termoNorm(TERMO.dados.palavra);
  return text.replace(/(\|\|[^|]*\|\|)|[\p{L}]+/gu, (w, jaSpoiler) => (jaSpoiler || termoNorm(w) !== alvo ? w : `||${w}||`));
}

// ---------- Eventos: bolões que um admin cria no painel ----------
// Cada evento tem um canal, categorias (cada uma com as opções e quanto vale acertar), um prazo e um
// kit de prêmio (moldura de avatar, borda do miniperfil e título) para o 1º lugar. Dois modos:
//  'admin': votos abertos; depois do prazo, um admin marca o vencedor de cada categoria (como na TGA);
//  'maioria': vence a opção mais votada (empate: todas as empatadas), e os votos ficam secretos até fechar.
// Nos dois, o placar é de quem mais acertou (pontos, depois acertos) e um admin premia o 1º lugar.
// O prêmio é para sempre; cada campeão escolhe em "Meus prêmios" o que usa (de qualquer evento que ganhou).
// O bolão da TGA 2026 (de antes do painel) virou o evento 'tga2026'; o guardado antigo
// 'bolao-tga2026' fica como estava, de cópia, e só é lido para essa mudança.
const KITS_PREMIO = require('./kits-premio.js');
const kitPremio = (id) => KITS_PREMIO.find((k) => k.id === id);
const EVENTOS = guardadoSeparado('eventos', () => ({
  lista: [], // os eventos, na ordem em que foram criados
  usando: {}, // pid -> { moldura, borda, titulo: id do evento (ou null), cores: { kit: [cores] } }
  migrouTga: false,
}));
const EV_TGA = 'tga2026';
const EV_MAX = 30;
const EV_CATS = 40;
const EV_OPS = 16;
const EV_LINHA = 24; // cada linha do título do prêmio
const PECAS_PREMIO = ['moldura', 'borda', 'titulo'];
// Admins podem usar qualquer kit sem ganhar um evento: a peça fica guardada como "kit:<id>" em
// usando[pid], e o texto do título é o que o admin escreveu (usando[pid].texto = { l1, l2 }).
const kitDeAdmin = (v) => (typeof v === 'string' && v.startsWith('kit:') && kitPremio(v.slice(4)) ? v.slice(4) : null);
const BOLAO_SEM_PRAZO = 8.64e15; // "aberta até um admin fechar" (a maior data que o JavaScript aceita)
const eventoPorId = (id) => EVENTOS.dados.lista.find((e) => e.id === id);
// sem "ev", é o da TGA (as páginas abertas antes dos eventos não mandam)
const eventoDoPedido = (body) => eventoPorId(body.ev == null || body.ev === '' ? EV_TGA : String(body.ev));
const canalDoEvento = (ev) => (ev ? data.channels.find((c) => c.evento === ev.id) : null);
const eventoAberto = (ev) => Date.now() < ev.fecha;
const votosSecretos = (ev) => ev.modo === 'maioria' && eventoAberto(ev);
const quemE = (pid) => ({ nome: data.perfis[pid]?.nome || 'alguém', cor: data.perfis[pid]?.cor || '#8a94a6' });

// O bolão da TGA 2026: categorias no bolao-tga2026.js e capas dos jogos em
// public/tga/capas/<nome-do-jogo-sem-acento>.webp (lidas ao ligar; jogo sem capa fica só com o nome)
const TGA = require('./bolao-tga2026.js');
const BOLAO = guardadoSeparado('bolao-tga2026', () => ({ fecha: TGA.fecha, votos: {}, venc: {}, campeao: null, mostrar: {} }));
const slugTga = (t) => String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
let CAPAS_TGA = [];
try { CAPAS_TGA = fs.readdirSync(path.join(__dirname, 'public', 'tga', 'capas')).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)); } catch { /* sem capas */ }
const TEXTO_TGA = 'Bolão da The Game Awards 2026: escolha quem você acha que vai ganhar em cada categoria antes do show. Os votos são abertos. Depois, cada acerto vale ponto (o Jogo do Ano vale 5) e o placar sai ao vivo.';
const canalDoBolao = () => data.channels.find((c) => c.bolao);
function criarCanalDoBolao() {
  if (!podeSalvar || data.settings.bolaoTga2026Criado) return;
  if (!data.channels.some((c) => c.bolao)) {
    const depois = Math.max(data.channels.findIndex((c) => c.termo), data.channels.map((c) => c.type).lastIndexOf('text'));
    let id = TGA.canal;
    for (let n = 2; data.channels.some((c) => c.id === id); n++) id = `${TGA.canal}-${n}`;
    data.channels.splice(depois + 1, 0, { id, name: TGA.canal, type: 'text', bolao: true });
  }
  data.settings.bolaoTga2026Criado = true;
  salvar();
}
// uma vez só: o bolão da TGA vira o primeiro evento (votos, vencedores, campeão e o que ele mostra)
function migrarTga() {
  const d = EVENTOS.dados;
  if (d.migrouTga || !EVENTOS.ok || !BOLAO.ok || !podeSalvar) return;
  const b = JSON.parse(JSON.stringify(BOLAO.dados));
  const c = canalDoBolao();
  if (!eventoPorId(EV_TGA) && (c || b.campeao || Object.keys(b.votos || {}).length)) {
    d.lista.unshift({
      id: EV_TGA, titulo: TGA.titulo, descricao: '', modo: 'admin', fecha: b.fecha ?? TGA.fecha, programado: TGA.fecha,
      cats: TGA.cats.map((x) => ({ nome: x.nome, pts: x.pts, op: [...x.op] })), imgs: {}, capas: 'tga',
      kit: 'tga', l1: 'Verdadeiro Gaymer:', l2: 'JOGOU TODOS!!!',
      votos: b.votos || {}, venc: b.venc || {}, campeao: b.campeao || null, anunciado: true, criado: Date.now(),
    });
    if (b.campeao?.pid) {
      const m = b.mostrar || {};
      d.usando[b.campeao.pid] = Object.fromEntries(PECAS_PREMIO.map((k) => [k, m[k] !== false ? EV_TGA : null]));
    }
    if (c) { c.evento = EV_TGA; c.evTexto = TEXTO_TGA; salvar(); }
  }
  d.migrouTga = true;
  EVENTOS.sujo = true;
  EVENTOS.gravar();
}
// o canal antigo da TGA sem a marca do evento (um backup de antes dos eventos, por exemplo): liga de novo
function religarCanalDaTga() {
  const c = canalDoBolao();
  if (c && !c.evento && eventoPorId(EV_TGA) && !data.channels.some((x) => x.evento === EV_TGA)) {
    c.evento = EV_TGA;
    c.evTexto ||= TEXTO_TGA;
    salvar();
  }
}
// quem venceu cada categoria: índice da categoria -> [índices das opções]. No modo maioria sai da
// contagem, e só depois de fechar (antes disso ninguém sabe).
function vencedoresDe(ev) {
  const r = {};
  if (ev.modo !== 'maioria') {
    for (const [i, op] of Object.entries(ev.venc)) r[i] = [op];
    return r;
  }
  if (eventoAberto(ev)) return r;
  ev.cats.forEach((cat, i) => {
    const n = cat.op.map(() => 0);
    for (const v of Object.values(ev.votos)) if (Number.isInteger(v[i]) && v[i] < n.length) n[v[i]]++;
    const max = Math.max(0, ...n);
    if (max) r[i] = n.flatMap((x, j) => (x === max ? [j] : []));
  });
  return r;
}
// mesmo cálculo do placar da página: pontos, depois acertos
function rankingDoEvento(ev) {
  const venc = vencedoresDe(ev);
  const r = [];
  for (const [pid, v] of Object.entries(ev.votos)) {
    let pts = 0;
    let ac = 0;
    for (const [i, op] of Object.entries(v)) {
      if (venc[i]?.includes(op)) { ac++; pts += ev.cats[i]?.pts || 0; }
    }
    if (Object.keys(v).length) r.push({ pid, pts, ac });
  }
  return r.sort((a, b) => b.pts - a.pts || b.ac - a.ac);
}
// o que a página do bolão recebe (votos secretos: só os seus)
function estadoDoEvento(ev, pid) {
  const secreto = votosSecretos(ev);
  const votos = secreto ? (pid && ev.votos[pid] ? { [pid]: ev.votos[pid] } : {}) : ev.votos;
  const nomes = {};
  for (const p of Object.keys(votos)) nomes[p] = quemE(p);
  return {
    id: ev.id, titulo: ev.titulo, modo: ev.modo, kit: ev.kit, l1: ev.l1, l2: ev.l2,
    capas: ev.capas === 'tga' ? CAPAS_TGA : [], imgs: ev.imgs || {},
    fecha: ev.fecha, programado: ev.programado, agora: Date.now(), cats: ev.cats, votos,
    venc: ev.modo === 'maioria' ? vencedoresDe(ev) : ev.venc, nomes, campeao: ev.campeao?.pid || null,
    ...(secreto ? { secreto: true, participantes: Object.keys(ev.votos).length } : {}),
  };
}
function mensagemDoEvento(ev, campos, text) {
  const c = canalDoEvento(ev);
  if (!c) return;
  const m = guardarMensagem({
    id: crypto.randomBytes(8).toString('hex'), ch: c.id, sistema: 'bolao', ...campos,
    name: nomeServidor(), color: '#e9b238', text: String(text).slice(0, 1900), ts: Date.now(),
  });
  broadcast({ type: 'msg', msg: m });
}
// modo maioria: quando a votação fecha, o resultado sai no canal (uma vez; reabrir e fechar de novo anuncia de novo)
function anunciarResultados() {
  if (!EVENTOS.ok) return;
  for (const ev of EVENTOS.dados.lista) {
    if (ev.modo !== 'maioria' || ev.anunciado || eventoAberto(ev)) continue;
    ev.anunciado = true;
    EVENTOS.sujo = true;
    const venc = vencedoresDe(ev);
    const resultado = ev.cats.map((cat, i) => ({ nome: cat.nome, venc: (venc[i] || []).map((j) => cat.op[j]) }));
    const podio = rankingDoEvento(ev).filter((x) => x.pts > 0).slice(0, 3);
    broadcast({ type: 'bolao-prazo', ev: ev.id, fecha: ev.fecha, agora: Date.now() }); // quem está na página busca os votos
    mensagemDoEvento(ev, { bolao: { ev: ev.id, titulo: ev.titulo, resultado, podio } },
      `📊 Resultado: ${ev.titulo}. ${resultado.map((x) => `${x.nome}: ${x.venc.join(' / ') || 'ninguém votou'}`).join(' · ')}`);
  }
  if (EVENTOS.sujo) EVENTOS.gravar();
}
// o texto do começo do canal do evento
function textoDoCanal(ev) {
  if (ev.descricao) return ev.descricao;
  return ev.modo === 'maioria'
    ? `${ev.titulo}: vote em cada categoria até o prazo. Os votos ficam secretos até fechar; depois vence a opção mais votada, e cada voto nela vale ponto. O 1º lugar no placar ganha um prêmio para o perfil.`
    : `${ev.titulo}: escolha seu palpite em cada categoria até o prazo. Os votos são abertos. Depois um admin marca os vencedores, cada acerto vale ponto e o placar sai ao vivo. O 1º lugar ganha um prêmio para o perfil.`;
}
// tira as peças de um evento de quem não é mais o campeão dele
function soltarPremio(pid, evId) {
  const us = EVENTOS.dados.usando[pid];
  if (!us) return;
  for (const k of PECAS_PREMIO) if (us[k] === evId) us[k] = null;
}
// o que todo mundo precisa para desenhar os prêmios: eventos com campeão e o que cada campeão usa
function premiosPublicos() {
  const eventos = {};
  for (const ev of EVENTOS.dados.lista) {
    if (ev.campeao?.pid) eventos[ev.id] = { titulo: ev.titulo, kit: ev.kit, l1: ev.l1, l2: ev.l2, campeao: ev.campeao.pid };
  }
  const campeoes = new Set(Object.values(eventos).map((e) => e.campeao));
  const usando = {};
  for (const [pid, x] of Object.entries(EVENTOS.dados.usando)) {
    if (campeoes.has(pid) || PECAS_PREMIO.some((k) => kitDeAdmin(x[k]))) usando[pid] = x;
  }
  if (!Object.keys(eventos).length && !Object.keys(usando).length) return null;
  return { eventos, usando };
}
// para as páginas abertas antes dos eventos (o formato antigo do prêmio da TGA)
function premioDaTga() {
  const ev = eventoPorId(EV_TGA);
  if (!ev?.campeao?.pid) return null;
  const us = EVENTOS.dados.usando[ev.campeao.pid] || {};
  return { campeao: ev.campeao.pid, mostrar: Object.fromEntries(PECAS_PREMIO.map((k) => [k, us[k] === EV_TGA])) };
}
// confere o que veio do formulário do painel; devolve { erro } ou os campos limpos
function dadosDoEvento(body) {
  const titulo = limparNome(body.titulo, 60);
  if (!titulo) return { erro: 'Dê um nome ao evento.' };
  const descricao = limparNome(body.descricao, 400);
  const modo = body.modo === 'maioria' ? 'maioria' : 'admin';
  const programado = Math.round(Number(body.fecha));
  if (!Number.isFinite(programado) || programado < Date.UTC(2020, 0, 1) || programado > Date.now() + 400 * 86400e3) return { erro: 'Data de fechamento inválida.' };
  const kit = String(body.kit || '');
  if (!kitPremio(kit)) return { erro: 'Escolha o kit do prêmio.' };
  const l1 = limparNome(body.l1, EV_LINHA);
  const l2 = limparNome(body.l2, EV_LINHA);
  if (!l2) return { erro: 'Escreva o título do prêmio (pelo menos a linha de baixo).' };
  if (!Array.isArray(body.cats) || !body.cats.length) return { erro: 'Crie pelo menos uma categoria.' };
  if (body.cats.length > EV_CATS) return { erro: `No máximo ${EV_CATS} categorias.` };
  const cats = [];
  for (const [n, c] of body.cats.entries()) {
    const nome = limparNome(c?.nome, 60);
    if (!nome) return { erro: `A categoria ${n + 1} está sem nome.` };
    const pts = Number(c?.pts);
    if (!Number.isInteger(pts) || pts < 1 || pts > 10) return { erro: `${nome}: os pontos vão de 1 a 10.` };
    const op = [];
    for (const o of Array.isArray(c?.op) ? c.op : []) {
      const x = limparNome(o, 60);
      if (x && !op.some((y) => y.toLowerCase() === x.toLowerCase())) op.push(x);
    }
    if (op.length < 2) return { erro: `${nome}: coloque pelo menos 2 opções (uma por linha).` };
    if (op.length > EV_OPS) return { erro: `${nome}: no máximo ${EV_OPS} opções.` };
    cats.push({ nome, pts, op });
  }
  const nomes = new Set(cats.flatMap((c) => c.op));
  const imgs = {};
  if (body.imgs && typeof body.imgs === 'object') {
    for (const [k, v] of Object.entries(body.imgs)) if (nomes.has(k) && /^[0-9a-f]{12}$/.test(String(v))) imgs[k] = String(v);
  }
  return { titulo, descricao, modo, programado, kit, l1, l2, cats, imgs };
}
// as imagens das opções: cada uma numa chave própria, como as do perfil (a página reduz antes de mandar)
async function lerImagemDeEvento(id) {
  const k = `ev:${id}`;
  const c = IMGS_CACHE.get(k);
  if (c) { IMGS_CACHE.delete(k); IMGS_CACHE.set(k, c); return c; }
  if (IMGS_LENDO.has(k)) return IMGS_LENDO.get(k);
  const p = (async () => {
    const raw = USA_UPSTASH ? await upstash(['GET', chaveImg('ev', id)]) : (await arquivoDeImagens())[k];
    const x = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!x?.b64) return null;
    const s = { tipo: x.tipo, buf: Buffer.from(x.b64, 'base64'), v: id };
    guardarImgNoCache(k, s);
    return s;
  })().finally(() => IMGS_LENDO.delete(k));
  IMGS_LENDO.set(k, p);
  return p;
}
// apaga as imagens que nenhum evento usa mais
function apagarImagensDeEvento(ids) {
  const emUso = new Set(EVENTOS.dados.lista.flatMap((e) => Object.values(e.imgs || {})));
  for (const id of ids) if (!emUso.has(id)) gravarImagemDoPerfil('ev', id, null).catch(() => {});
}

// ---------- Jogo mais jogado do mês (só o jogo, nunca quem jogou) ----------
// Soma os minutos do "jogando agora" (só de quem deixou mostrar). Na virada do mês (horário de
// Brasília), uma telinha anuncia no #geral os jogos mais jogados. Grava no máximo a cada 30 minutos.
const FMT_MES_BR = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit' });
const mesNoBrasil = (t = Date.now()) => FMT_MES_BR.format(t).slice(0, 7);
const JOGOS_MES = guardadoSeparado('jogos-mes', () => ({ mes: mesNoBrasil(), min: {} }));
const JOGO_MES_MINIMO = 30; // menos que meia hora no mês todo não vale anúncio
function anunciarJogoDoMes(d) {
  const top = Object.entries(d.min || {})
    .filter(([, m]) => m >= JOGO_MES_MINIMO)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([nome, min]) => ({ nome, min }));
  if (!top.length) return;
  const c = canal('geral') || data.channels.find((x) => x.type === 'text');
  if (!c) return;
  const m = guardarMensagem({
    id: crypto.randomBytes(8).toString('hex'),
    ch: c.id,
    sistema: 'jogomes',
    jogomes: { mes: d.mes, top },
    figura: crypto.randomInt(3),
    name: nomeServidor(),
    color: '#3db3f0',
    text: `Jogo mais jogado do mês: ${top[0].nome}`,
    ts: Date.now(),
  });
  broadcast({ type: 'msg', msg: m });
}
function contarJogos() {
  if (!JOGOS_MES.ok) return;
  const agora = mesNoBrasil();
  if (JOGOS_MES.dados.mes !== agora) {
    const antigo = JOGOS_MES.dados;
    JOGOS_MES.dados = { mes: agora, min: {} };
    JOGOS_MES.sujo = true;
    JOGOS_MES.gravar(); // grava já, para não anunciar duas vezes se o servidor reiniciar
    anunciarJogoDoMes(antigo);
  }
  const min = JOGOS_MES.dados.min;
  const contados = new Set(); // a mesma pessoa conectada duas vezes conta uma vez só
  for (const u of users.values()) {
    if (!u.jogo || !u.pid || !u.joined || u.kicked || contados.has(u.pid)) continue;
    contados.add(u.pid);
    const nome = u.jogo.nome;
    const chave = Object.keys(min).find((k) => k.toLowerCase() === nome.toLowerCase()) || nome;
    min[chave] = (min[chave] || 0) + 1;
  }
  if (!contados.size) return;
  const nomes = Object.keys(min);
  if (nomes.length > 300) {
    nomes.sort((a, b) => min[a] - min[b]).slice(0, nomes.length - 300).forEach((k) => delete min[k]);
  }
  JOGOS_MES.salvar(30 * 60e3, false);
}

// ---------- Boas-vindas: quem entra pela primeira vez é recebido no #geral ----------
function boasVindas(pid) {
  const c = canal('geral') || data.channels.find((x) => x.type === 'text');
  if (!c || !data.perfis[pid]) return;
  const m = guardarMensagem({
    id: crypto.randomBytes(8).toString('hex'),
    ch: c.id,
    sistema: 'boasvindas',
    alvo: pid,
    frase: crypto.randomInt(3), // qual das 3 frases
    figura: crypto.randomInt(3), // qual dos 3 personagens
    name: nomeServidor(),
    color: '#3db3f0',
    text: `Que bom te ver por aqui, <@${pid}>!`, // para quem ainda está com a página antiga
    ts: Date.now(),
  });
  broadcast({ type: 'msg', msg: m });
}

function mudarPerfil(pid, { nome, cor }, por = '') {
  const p = data.perfis[pid];
  if (!p) return { status: 404, erro: 'Perfil não encontrado' };
  const antes = p.nome;
  let mudou = false;
  if (nome !== undefined) {
    const n = limparNome(nome, 32);
    if (!n) return { status: 400, erro: 'Escolha um nome' };
    const dono = donoDoNome(n);
    if (dono && dono !== pid) return { status: 409, erro: `O nome "${data.perfis[dono].nome}" já é de outra pessoa.` };
    if (n !== p.nome) { p.nome = n; mudou = true; }
  }
  if (cor !== undefined && /^#[0-9a-f]{6}$/i.test(cor) && cor !== p.cor) { p.cor = cor; mudou = true; }
  if (!mudou) return { ok: true };
  for (const x of users.values()) if (x.pid === pid) { x.name = p.nome; x.color = p.cor; }
  salvar();
  avisarPerfil(pid, { antes, ...(por ? { por } : {}) });
  broadcastPresenca();
  return { ok: true };
}
function limparSilenciosVencidos() {
  const agora = Date.now();
  const antes = data.mutes.length;
  data.mutes = data.mutes.filter((m) => m.until > agora);
  if (data.mutes.length !== antes) salvar();
}
function expulsar(alvo, info) {
  if (alvo.pid && TURN.senhas.has(alvo.pid)) cortarTurn(alvo.pid);
  alvo.kicked = info;
  alvo.sala = null;
  alvo.live = false;
  enviar(alvo, { type: 'kicked', ...info });
  expulsos.set(alvo.token, info);
  setTimeout(() => expulsos.delete(alvo.token), 5 * 60e3);
  broadcastPresenca();
  armarRemocao(alvo, 3000); // dá tempo do aviso chegar
}
// ---------- Manter acordado (Render grátis) ----------
// O Render grátis dorme depois de 15 min sem nenhum acesso de fora e leva ~1 min para acordar. O
// servidor se visita pelo endereço público (que passa pela entrada do Render, como um visitante) a
// cada 10 min; se uma visita falhar, tenta de novo 1 e 2 min depois, ainda dentro dos 15 min.
// O Render passa a variável RENDER_EXTERNAL_URL sozinho. Para desligar: MANTER_ACORDADO=0 no Render.
const LIGADO_DESDE = Date.now();
const URL_PUBLICA_ACORDAR = process.env.MANTER_ACORDADO === '0' ? '' : String(process.env.RENDER_EXTERNAL_URL || '').replace(/\/+$/, '');
const ESTADO_ACORDADO = /^https:\/\//.test(URL_PUBLICA_ACORDAR) ? 'ligado' : process.env.RENDER && process.env.MANTER_ACORDADO === '0' ? 'desligado' : 'fora';
function visitarASiMesmo(tentativa = 1) {
  fetch(`${URL_PUBLICA_ACORDAR}/api/config`, { headers: { 'User-Agent': 'caras-e-telas-acordado' }, signal: AbortSignal.timeout(30000) })
    .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); })
    .catch((e) => {
      if (tentativa < 3) setTimeout(() => visitarASiMesmo(tentativa + 1), 60e3);
      else console.warn('Não consegui me manter acordado:', e.message);
    });
}
if (ESTADO_ACORDADO === 'ligado') setInterval(visitarASiMesmo, 10 * 60e3);

function visaoAdmin() {
  limparSilenciosVencidos();
  return {
    users: [...users.values()].filter((u) => u.joined && !u.kicked).map((u) => ({ ...publicUser(u), ip: u.ip, muted: silencioDe(u) })),
    bans: data.bans,
    problemasNovos: RELATOS.todos().filter((r) => !r.lido).length,
    pedidos: pedidosParaAdmin(),
    aparelhos: (limparLembretes(), data.lembretes.map((r) => ({ id: r.id, nome: r.nome, aparelho: r.aparelho, criado: r.criado, usado: r.usado }))),
    trafego: trafegoParaAdmin(),
    espaco: espacoParaAdmin(),
    voz: vozParaAdmin(),
    settings: {
      ...configPublica(),
      adminFromEnv: !!ADMIN_ENV_HASH,
      aprovarNovos: aprovarNovos(),
      storage: USA_UPSTASH ? 'upstash' : 'arquivo',
      ligadoDesde: LIGADO_DESDE,
      acordado: ESTADO_ACORDADO,
      turn: visaoTurn(),
      sfu: visaoSfu(),
    },
  };
}

// ---------- Utilidades HTTP ----------
function json(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(body);
}
function lerCorpo(req, limite = MAX_BODY) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > limite) {
        reject(new Error('corpo grande demais'));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => {
      try {
        resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {});
      } catch {
        reject(new Error('JSON inválido'));
      }
    });
    req.on('error', reject);
  });
}
function slug(s) {
  return String(s)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24);
}
const limparNome = (s, max) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, max);
function canal(id) {
  return data.channels.find((c) => c.id === id);
}

// ---------- Mensagens privadas ----------
// Conversa entre dois perfis: id "dm-<perfil>-<perfil>" (em ordem). Só os dois leem e recebem os avisos
// dela, nem admin vê pelo site. Ficam fora do backup do admin (são privadas). As mensagens são
// guardadas como as dos canais e carregadas só quando a conversa é aberta.
const idDaDm = (p1, p2) => `dm-${[p1, p2].sort().join('-')}`;
function dmDe(id, u) {
  const m = /^dm-([0-9a-f]{12})-([0-9a-f]{12})$/.exec(String(id || ''));
  if (!m || !u?.pid || (m[1] !== u.pid && m[2] !== u.pid) || m[1] === m[2]) return null;
  if (!data.perfis[m[1]] || !data.perfis[m[2]]) return null;
  return { id: m[0], type: 'dm', a: m[1], b: m[2] };
}
const conversa = (id, u) => canal(id) || dmDe(id, u);
// manda um evento de mensagem: numa conversa privada, só para os dois
function difundir(c, obj) {
  if (c?.type !== 'dm') return broadcast(obj);
  for (const x of users.values()) if (x.pid === c.a || x.pid === c.b) enviar(x, obj);
}
const dmCarregando = new Map();
async function garantirDm(id) {
  if (MSGS.total[id] !== undefined) return;
  if (dmCarregando.has(id)) return dmCarregando.get(id);
  const p = (async () => {
    if (USA_UPSTASH) {
      const total = Number(await upstash(['LLEN', chaveMsgs(id)])) || 0;
      const ini = Math.max(0, total - MSG_MEMORIA);
      MSGS.recentes[id] = total ? lerMensagens(await upstash(['LRANGE', chaveMsgs(id), String(ini), String(total - 1)]), ini, id) : [];
      MSGS.total[id] = total;
    } else {
      const lista = MSGS.arquivo[id] || [];
      const ini = Math.max(0, lista.length - MSG_MEMORIA);
      MSGS.recentes[id] = lerMensagens(lista.slice(ini), ini, id);
      MSGS.total[id] = lista.length;
    }
  })().finally(() => dmCarregando.delete(id));
  dmCarregando.set(id, p);
  return p;
}
const minhasDms = (pid) => Object.entries(data.dms || {})
  .filter(([, d]) => d.a === pid || d.b === pid)
  .map(([id, d]) => ({ id, com: d.a === pid ? d.b : d.a, ultima: d.ultima || 0, de: d.de || null }));

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.woff': 'font/woff',
};
// Arquivos da página. O normal é estarem na pasta public/, mas se foram enviados
// soltos (sem a pasta), o servidor procura também ao lado do server.js.
const ARQUIVOS_DA_PAGINA = ['index.html', 'app.js', 'style.css'];
function acharArquivoDaPagina(nome) {
  for (const dir of [PUBLIC_DIR, __dirname]) {
    const f = path.join(dir, nome);
    if (fs.existsSync(f)) return f;
  }
  return null;
}
function paginaDeAjuda(res) {
  const faltando = ARQUIVOS_DA_PAGINA.filter((n) => !acharArquivoDaPagina(n));
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', ...CABECALHOS_SEGURANCA });
  res.end(`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Faltam arquivos</title><body style="font-family:system-ui,sans-serif;background:#313338;color:#dbdee1;max-width:640px;margin:60px auto;padding:0 20px;line-height:1.6">
<h1 style="color:#fff">O servidor está ligado, mas faltam arquivos da página</h1>
<p>Não encontrei: <b>${faltando.join(', ')}</b></p>
<p>No GitHub, clique em <b>Add file → Upload files</b> e envie esses arquivos (eles ficam dentro da pasta <code>public</code> no seu computador).
Podem ficar soltos, junto do <code>server.js</code>, ou dentro de uma pasta <code>public</code>. Depois clique em <b>Commit changes</b>
e espere uns 2 minutos: o Render atualiza sozinho.</p></body></html>`);
}

// Proteções do navegador: a página só roda o próprio código e só conversa com este servidor
// (mesmo que alguém consiga colar algo malicioso no chat, o navegador não executa).
// ================= Bot de música (DJ) e notícias do dia =================
// A música não passa por aqui: cada pessoa da sala toca o vídeo direto do YouTube (o player
// oficial, visível), todos no mesmo ponto. O servidor só guarda a fila e diz o que tocar e desde
// quando. Busca por nome e links do Spotify usam a API do YouTube (chave grátis em YOUTUBE_API_KEY).
const YT_KEY = limparEnv(process.env.YOUTUBE_API_KEY);
const YT_API = limparEnv(process.env.YOUTUBE_API_BASE) || 'https://www.googleapis.com/youtube/v3';
const YT_OEMBED = limparEnv(process.env.YOUTUBE_OEMBED) || 'https://www.youtube.com/oembed';
const SP_ID = limparEnv(process.env.SPOTIFY_CLIENT_ID);
const SP_SEGREDO = limparEnv(process.env.SPOTIFY_CLIENT_SECRET);
const SP_API = limparEnv(process.env.SPOTIFY_API_BASE) || 'https://api.spotify.com/v1';
const SP_CONTAS = limparEnv(process.env.SPOTIFY_ACCOUNTS_BASE) || 'https://accounts.spotify.com';
const SP_SITE = limparEnv(process.env.SPOTIFY_SITE_BASE) || 'https://open.spotify.com';
const BOT_NOME = 'DJ Caras';
const BOT_COR = '#8b5cf6';
const BOT_MAX_FILA = 100;
const BOT_MAX_LISTA = 30; // músicas de uma playlist ou álbum de uma vez
const BOT = new Map(); // sala -> { fila, atual, inicio, pausado, v, timer, news, newsTimer, ultimaNews }
const COTA_YT = { dia: '', usada: 0 }; // a API do YouTube dá 10.000 "unidades" por dia (busca = 100)
// buscas já feitas: a mesma música pedida de novo não gasta busca (guardado no Upstash, até 3.000, por 60 dias)
const BUSCAS_YT = guardadoSeparado('buscas-yt', () => ({ itens: {} }));
const chaveDeBusca = (q) => String(q).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim().slice(0, 120);
function buscaGuardada(q) {
  const x = BUSCAS_YT.dados.itens[chaveDeBusca(q)];
  if (!x || Date.now() - x.ts > 60 * 864e5) return null;
  return { v: x.v, t: x.t, a: x.a, d: x.d };
}
function guardarBusca(q, v) {
  const itens = BUSCAS_YT.dados.itens;
  itens[chaveDeBusca(q)] = { v: v.v, t: v.t, a: v.a, d: v.d, ts: Date.now() };
  const chaves = Object.keys(itens);
  if (chaves.length > 3000) for (const k of chaves.sort((a, b) => itens[a].ts - itens[b].ts).slice(0, chaves.length - 3000)) delete itens[k];
  BUSCAS_YT.salvar(2 * 60e3, false);
}
// o vídeo deixou de tocar (apagado, bloqueado): esquece as buscas que davam nele
function esquecerVideo(id) {
  const itens = BUSCAS_YT.dados.itens;
  let mudou = false;
  for (const k of Object.keys(itens)) if (itens[k].v === id) { delete itens[k]; mudou = true; }
  if (mudou) BUSCAS_YT.salvar(2 * 60e3, false);
}

const NOTICIAS_FONTES = (() => {
  try {
    const env = JSON.parse(process.env.NOTICIAS_FEEDS || 'null');
    if (env && typeof env === 'object') return env;
  } catch { /* usa as de sempre */ }
  return {
    brasil: { nome: 'No Brasil', fonte: 'Agência Brasil', urls: ['https://agenciabrasil.ebc.com.br/feed/ultimasnoticias/feed.xml'] },
    mundo: { nome: 'No mundo', fonte: 'g1', urls: ['https://g1.globo.com/rss/g1/mundo/', 'https://agenciabrasil.ebc.com.br/rss/internacional/feed.xml'] },
    tecnologia: { nome: 'Em tecnologia e games', fonte: 'g1', urls: ['https://g1.globo.com/rss/g1/tecnologia/', 'https://pox.globo.com/rss/g1/tecnologia/'] },
    esportes: { nome: 'Nos esportes', fonte: 'Agência Brasil', urls: ['https://agenciabrasil.ebc.com.br/rss/esportes/feed.xml'] },
  };
})();
const NOTICIAS = { ts: 0, itens: null, carregando: null };
// tempos do "rádio" (em ms desde o começo): a vinheta toca sozinha até a voz entrar
const NOTICIAS_POR_CATEGORIA = Math.min(3, Math.max(1, Number(process.env.NOTICIAS_POR_CATEGORIA) || 1)); // 1 por categoria: a edição gasta metade da voz
const NEWS_VOZ_COMECA = 5800;
const NEWS_PAUSA = 3500;
const NEWS_FINAL = 6500; // depois do agradecimento: a música sobe e some
// Voz das notícias pelo ElevenLabs (plano grátis: uns 10 mil caracteres por mês, sem cartão): o áudio
// é gerado uma vez por edição e todo mundo ouve o mesmo arquivo. Sem chave (ou sem créditos), cada
// pessoa ouve a voz do próprio computador.
const EL_KEY = limparEnv(process.env.ELEVENLABS_API_KEY);
const EL_API = limparEnv(process.env.ELEVENLABS_API_BASE) || 'https://api.elevenlabs.io';
const EL_MODELO = limparEnv(process.env.ELEVENLABS_MODEL) || 'eleven_multilingual_v2';
const EL_LIMITE = Number(process.env.ELEVENLABS_LIMITE_MES) || 9500;
const VOZ_EL = { voz: limparEnv(process.env.ELEVENLABS_VOICE_ID), mes: '', usados: 0, pausaAte: 0 };
const AUDIOS_NEWS = new Map(); // id -> { buf, hash, ts, dur }
// saldo da conta (para o painel de admin): o próprio ElevenLabs diz quanto já foi usado no mês
const SALDO_EL = { ts: 0, dados: null, erro: '', carregando: null };
function saldoDoElevenLabs(forcar = false) {
  if (!EL_KEY) return Promise.resolve();
  if (!forcar && Date.now() - SALDO_EL.ts < 5 * 60e3) return Promise.resolve();
  SALDO_EL.carregando ||= (async () => {
    try {
      const r = await fetch(`${EL_API}/v1/user/subscription`, { headers: { 'xi-api-key': EL_KEY }, signal: AbortSignal.timeout(10000) });
      const j = await r.json().catch(() => null);
      if (!r.ok) {
        const st = String(j?.detail?.status || '');
        SALDO_EL.erro = st === 'missing_permissions' || r.status === 403 || r.status === 401 && /permission/i.test(JSON.stringify(j || {}))
          ? 'a chave não tem permissão para ver o saldo (no ElevenLabs, edite a chave e ligue "User: Read")'
          : `o ElevenLabs respondeu ${r.status}`;
      } else {
        SALDO_EL.dados = { usados: Number(j.character_count) || 0, limite: Number(j.character_limit) || 0, renova: (Number(j.next_character_count_reset_unix) || 0) * 1000, plano: String(j.tier || '') };
        SALDO_EL.erro = '';
      }
    } catch (e) {
      SALDO_EL.erro = `não consegui falar com o ElevenLabs (${e.message})`;
    }
    SALDO_EL.ts = Date.now();
  })().finally(() => { SALDO_EL.carregando = null; });
  return SALDO_EL.carregando;
}
function vozParaAdmin() {
  saldoDoElevenLabs().catch(() => {}); // atualiza em segundo plano (o painel mostra o último)
  const mes = new Date().toISOString().slice(0, 7);
  return {
    ligado: !!EL_KEY, modelo: EL_MODELO, vozEscolhida: !!limparEnv(process.env.ELEVENLABS_VOICE_ID), porCategoria: NOTICIAS_POR_CATEGORIA,
    usadosAqui: VOZ_EL.mes === mes ? VOZ_EL.usados : 0, limiteServidor: EL_LIMITE, ultimaEdicao: VOZ_EL.ultimaEdicao || 0,
    pausado: Date.now() < VOZ_EL.pausaAte, conta: SALDO_EL.dados, erro: SALDO_EL.erro, ts: SALDO_EL.ts,
  };
}
let escolhendoVoz = null;
function escolherVozDoElevenLabs() {
  if (VOZ_EL.voz) return Promise.resolve(VOZ_EL.voz);
  escolhendoVoz ||= buscarVozDoElevenLabs().finally(() => { escolhendoVoz = null; });
  return escolhendoVoz;
}
async function buscarVozDoElevenLabs() {
  // sem voz escolhida: a primeira em português da conta (ou a primeira da lista)
  const r = await fetch(`${EL_API}/v1/voices`, { headers: { 'xi-api-key': EL_KEY }, signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error(`voices ${r.status}`);
  const lista = (await r.json())?.voices || [];
  const pt = lista.find((v) => /portug|brazil|brasil/i.test(JSON.stringify(v.labels || {}) + JSON.stringify(v.verified_languages || [])));
  VOZ_EL.voz = (pt || lista[0])?.voice_id || '';
  if (!VOZ_EL.voz) throw new Error('a conta não tem vozes');
  return VOZ_EL.voz;
}
const EDICOES_VOZ = new Map(); // hash da edição -> [{ id, dur }]
async function vozDosBlocos(blocos) {
  if (!EL_KEY || Date.now() < VOZ_EL.pausaAte) return null;
  const hash = crypto.createHash('sha1').update(`${VOZ_EL.voz}|${EL_MODELO}|${blocos.join('\u0001')}`).digest('hex');
  const ja = EDICOES_VOZ.get(hash);
  if (ja && ja.every((x) => AUDIOS_NEWS.has(x.id))) return ja;
  const total = blocos.reduce((n, b) => n + b.length, 0);
  const mes = new Date().toISOString().slice(0, 7);
  if (VOZ_EL.mes !== mes) { VOZ_EL.mes = mes; VOZ_EL.usados = 0; }
  if (VOZ_EL.usados + total > EL_LIMITE) { console.warn('ElevenLabs: os caracteres do mês acabaram; usando a voz do computador'); return null; }
  const saida = [];
  for (let i = 0; i < blocos.length; i += 2) { // dois de cada vez (o limite do plano grátis)
    const parte = await Promise.all(blocos.slice(i, i + 2).map((b) => vozDasNoticias(b)));
    if (parte.some((x) => !x)) return null; // um falhou: a edição toda vai na voz do computador
    saida.push(...parte);
  }
  EDICOES_VOZ.set(hash, saida);
  VOZ_EL.ultimaEdicao = total;
  saldoDoElevenLabs(true).catch(() => {}); // o saldo mudou
  while (EDICOES_VOZ.size > 3) EDICOES_VOZ.delete(EDICOES_VOZ.keys().next().value);
  return saida;
}
async function vozDasNoticias(texto) {
  if (!EL_KEY || Date.now() < VOZ_EL.pausaAte) return null;
  const hash = crypto.createHash('sha1').update(`${VOZ_EL.voz}|${EL_MODELO}|${texto}`).digest('hex');
  for (const [id, a] of AUDIOS_NEWS) if (a.hash === hash && Date.now() - a.ts < 60 * 60e3) return { id, dur: a.dur }; // a mesma edição: não gasta de novo
  const mes = new Date().toISOString().slice(0, 7);
  if (VOZ_EL.mes !== mes) { VOZ_EL.mes = mes; VOZ_EL.usados = 0; }
  if (VOZ_EL.usados + texto.length > EL_LIMITE) { console.warn('ElevenLabs: os caracteres do mês acabaram; usando a voz do computador'); return null; }
  try {
    const voz = await escolherVozDoElevenLabs();
    let r;
    for (let tentativa = 0; tentativa < 3; tentativa++) {
      r = await fetch(`${EL_API}/v1/text-to-speech/${encodeURIComponent(voz)}?output_format=mp3_44100_128`, {
        method: 'POST',
        headers: { 'xi-api-key': EL_KEY, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
        body: JSON.stringify({ text: texto, model_id: EL_MODELO, voice_settings: { stability: 0.5, similarity_boost: 0.75, style: 0.2, use_speaker_boost: true } }),
        signal: AbortSignal.timeout(60000),
      });
      if (r.status !== 429) break;
      await new Promise((ok) => setTimeout(ok, 1500 * (tentativa + 1))); // ocupado: espera um pouco e tenta de novo
    }
    if (!r.ok) {
      const det = (await r.text().catch(() => '')).slice(0, 200).replace(/\s+/g, ' ');
      console.warn(`ElevenLabs recusou (${r.status}): ${det}`);
      if ([401, 402, 403].includes(r.status)) VOZ_EL.pausaAte = Date.now() + 6 * 3600e3; // chave, créditos ou bloqueio: tenta de novo mais tarde
      if (r.status === 404 || r.status === 400) VOZ_EL.voz = limparEnv(process.env.ELEVENLABS_VOICE_ID) ? VOZ_EL.voz : '';
      return null;
    }
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length < 2000 || buf.length > 12_000_000) return null;
    VOZ_EL.usados += texto.length;
    const id = crypto.randomBytes(8).toString('hex');
    AUDIOS_NEWS.set(id, { buf, hash, ts: Date.now(), dur: buf.length / 16000 }); // 128 kbit/s
    while (AUDIOS_NEWS.size > 40) AUDIOS_NEWS.delete(AUDIOS_NEWS.keys().next().value); // umas três edições
    return { id, dur: buf.length / 16000 };
  } catch (e) {
    console.warn(`ElevenLabs falhou: ${e.message}`);
    return null;
  }
}

async function pedirFora(url, opcoes = {}, limite = 1_500_000) {
  const r = await fetch(url, { ...opcoes, redirect: 'follow', signal: AbortSignal.timeout(9000), headers: { 'User-Agent': 'CarasETelas/1.0 (+bot de musica entre amigos)', 'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.5', ...(opcoes.headers || {}) } });
  const texto = await r.text();
  if (texto.length > limite) throw new Error('resposta grande demais');
  return { status: r.status, ok: r.ok, texto };
}
async function pedirJson(url, opcoes) {
  const r = await pedirFora(url, opcoes);
  let dados = null;
  try { dados = JSON.parse(r.texto); } catch { /* não era JSON */ }
  return { ...r, dados };
}
function gastarCota(unidades) {
  const hoje = new Date().toISOString().slice(0, 10);
  if (COTA_YT.dia !== hoje) { COTA_YT.dia = hoje; COTA_YT.usada = 0; }
  if (COTA_YT.usada + unidades > 9500) return false;
  COTA_YT.usada += unidades;
  return true;
}

// ----- entender o que a pessoa mandou -----
function idDoYoutube(texto) {
  let u;
  try { u = new URL(texto); } catch { return null; }
  const host = u.hostname.replace(/^(www\.|m\.|music\.)/, '');
  let id = null;
  if (host === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (u.pathname === '/watch') id = u.searchParams.get('v');
    else {
      const m = u.pathname.match(/^\/(?:shorts|embed|live|v)\/([^/?#]+)/);
      if (m) id = m[1];
    }
  } else return null;
  const lista = u.searchParams.get('list');
  return {
    video: id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null,
    lista: lista && /^[A-Za-z0-9_-]{10,64}$/.test(lista) && !lista.startsWith('RD') ? lista : null, // RD = mix automático: não dá para listar
  };
}
function idDoSpotify(texto) {
  const m = String(texto).match(/^spotify:(track|album|playlist):([A-Za-z0-9]{22})$/);
  if (m) return { tipo: m[1], id: m[2] };
  let u;
  try { u = new URL(texto); } catch { return null; }
  if (!/^(open|play)\.spotify\.com$/.test(u.hostname)) return null;
  const p = u.pathname.match(/^\/(?:intl-[a-z-]+\/)?(?:embed\/)?(track|album|playlist)\/([A-Za-z0-9]{22})/);
  return p ? { tipo: p[1], id: p[2] } : null;
}
const segundosIso = (iso) => {
  const m = String(iso || '').match(/^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  return m ? (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0) : 0;
};
const limparTitulo = (t) => String(t || '').replace(/\s+/g, ' ').trim().slice(0, 140);

// ----- YouTube -----
async function videosDoYoutube(ids) {
  const fora = new Map();
  for (let i = 0; i < ids.length; i += 50) {
    const parte = ids.slice(i, i + 50);
    if (!gastarCota(1)) throw new Error('O limite de buscas do YouTube de hoje acabou. Amanhã volta.');
    const r = await pedirJson(`${YT_API}/videos?part=snippet,contentDetails,status&id=${parte.join(',')}&key=${encodeURIComponent(YT_KEY)}`);
    if (!r.ok) throw new Error('O YouTube não respondeu agora. Tente de novo.');
    for (const it of r.dados?.items || []) {
      fora.set(it.id, {
        v: it.id, t: limparTitulo(it.snippet?.title), a: limparTitulo(it.snippet?.channelTitle),
        d: segundosIso(it.contentDetails?.duration), embed: it.status?.embeddable !== false, aoVivo: it.snippet?.liveBroadcastContent === 'live',
      });
    }
  }
  return fora;
}
async function videoDoYoutube(id) {
  if (YT_KEY) {
    const v = (await videosDoYoutube([id])).get(id);
    if (!v) throw new Error('Não achei esse vídeo (pode ser privado ou ter sido apagado).');
    if (!v.embed) throw new Error(`"${v.t}" não pode tocar fora do YouTube (o dono do vídeo não deixa).`);
    return v;
  }
  // sem chave: só o título, pelo oEmbed (a duração o player de cada um descobre)
  const r = await pedirJson(`${YT_OEMBED}?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`);
  if (r.status === 401 || r.status === 403) throw new Error('Esse vídeo não pode tocar fora do YouTube (o dono do vídeo não deixa).');
  if (!r.ok || !r.dados) throw new Error('Não achei esse vídeo (pode ser privado ou ter sido apagado).');
  return { v: id, t: limparTitulo(r.dados.title), a: limparTitulo(r.dados.author_name), d: 0 };
}
async function listaDoYoutube(lista) {
  if (!YT_KEY) throw new Error('Para tocar playlists do YouTube, o dono do servidor precisa pôr a chave do YouTube (veja o LEIA-ME).');
  if (!gastarCota(1)) throw new Error('O limite de buscas do YouTube de hoje acabou. Amanhã volta.');
  const r = await pedirJson(`${YT_API}/playlistItems?part=contentDetails&maxResults=${BOT_MAX_LISTA}&playlistId=${encodeURIComponent(lista)}&key=${encodeURIComponent(YT_KEY)}`);
  if (!r.ok) throw new Error('Não consegui abrir essa playlist (ela precisa ser pública ou não listada).');
  const ids = (r.dados?.items || []).map((x) => x.contentDetails?.videoId).filter((x) => /^[A-Za-z0-9_-]{11}$/.test(x || ''));
  const vs = await videosDoYoutube(ids);
  return ids.map((id) => vs.get(id)).filter((v) => v && v.embed && !v.aoVivo);
}
async function buscarNoYoutube(q) {
  const ja = buscaGuardada(q);
  if (ja) return ja; // já foi procurada: não gasta busca
  if (!YT_KEY) throw new Error('Para pesquisar pelo nome, o dono do servidor precisa pôr a chave do YouTube (veja o LEIA-ME). Links do YouTube funcionam sem ela.');
  if (!gastarCota(100)) throw new Error('O limite de buscas do YouTube de hoje acabou. Links diretos do YouTube continuam funcionando.');
  const r = await pedirJson(`${YT_API}/search?part=snippet&type=video&videoEmbeddable=true&maxResults=5&regionCode=BR&relevanceLanguage=pt&q=${encodeURIComponent(q)}&key=${encodeURIComponent(YT_KEY)}`);
  if (!r.ok) throw new Error(r.status === 403 ? 'O YouTube recusou a busca (a chave pode estar errada ou o limite do dia acabou).' : 'O YouTube não respondeu agora. Tente de novo.');
  const ids = (r.dados?.items || []).map((x) => x.id?.videoId).filter(Boolean);
  if (!ids.length) throw new Error(`Não achei nada para "${q}".`);
  const vs = await videosDoYoutube(ids);
  const v = ids.map((id) => vs.get(id)).find((x) => x && x.embed && !x.aoVivo && x.d > 0 && x.d < 3 * 3600);
  if (!v) throw new Error(`Não achei uma versão de "${q}" que possa tocar fora do YouTube.`);
  guardarBusca(q, v);
  return v;
}

// ----- Spotify: vira a mesma música no YouTube -----
const SP_TOKEN = { valor: '', ate: 0 };
async function tokenDoSpotify() {
  if (!SP_ID || !SP_SEGREDO) return '';
  if (SP_TOKEN.valor && Date.now() < SP_TOKEN.ate - 60e3) return SP_TOKEN.valor;
  const r = await pedirJson(`${SP_CONTAS}/api/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: `Basic ${Buffer.from(`${SP_ID}:${SP_SEGREDO}`).toString('base64')}` },
    body: 'grant_type=client_credentials',
  });
  if (!r.ok || !r.dados?.access_token) throw new Error('O Spotify recusou a chave do servidor (confira SPOTIFY_CLIENT_ID e SPOTIFY_CLIENT_SECRET).');
  SP_TOKEN.valor = r.dados.access_token;
  SP_TOKEN.ate = Date.now() + (Number(r.dados.expires_in) || 3600) * 1000;
  return SP_TOKEN.valor;
}
const faixaSpotify = (f) => (f && f.name ? { t: limparTitulo(f.name), a: limparTitulo((f.artists || []).map((x) => x.name).filter(Boolean).join(', ')), d: Math.round((f.duration_ms || 0) / 1000) } : null);
async function musicasDoSpotify(sp) {
  const tk = await tokenDoSpotify();
  if (tk) {
    const h = { headers: { Authorization: `Bearer ${tk}` } };
    if (sp.tipo === 'track') {
      const r = await pedirJson(`${SP_API}/tracks/${sp.id}?market=BR`, h);
      const f = r.ok && faixaSpotify(r.dados);
      if (!f) throw new Error('Não achei essa música no Spotify.');
      return { nome: f.t, faixas: [f] };
    }
    const url = sp.tipo === 'album' ? `${SP_API}/albums/${sp.id}?market=BR` : `${SP_API}/playlists/${sp.id}?market=BR&fields=name,tracks.items(track(name,duration_ms,artists(name)))`;
    const r = await pedirJson(url, h);
    if (!r.ok) throw new Error(sp.tipo === 'album' ? 'Não achei esse álbum no Spotify.' : 'Não consegui abrir essa playlist (as playlists feitas pelo próprio Spotify ficam fechadas para outros apps).');
    const itens = (r.dados?.tracks?.items || []).map((x) => faixaSpotify(x.track || x)).filter(Boolean).slice(0, BOT_MAX_LISTA);
    if (!itens.length) throw new Error('Essa lista do Spotify está vazia.');
    return { nome: limparTitulo(r.dados.name), faixas: itens };
  }
  if (sp.tipo !== 'track') throw new Error('Álbuns e playlists do Spotify precisam da chave do Spotify no servidor (veja o LEIA-ME). Músicas avulsas funcionam.');
  // sem chave: o nome da música (oEmbed) e o artista (título da página pública)
  const o = await pedirJson(`${SP_SITE}/oembed?url=${encodeURIComponent(`https://open.spotify.com/track/${sp.id}`)}`);
  if (!o.ok || !o.dados?.title) throw new Error('Não achei essa música no Spotify.');
  const t = limparTitulo(o.dados.title);
  let a = '';
  try {
    const p = await pedirFora(`${SP_SITE}/track/${sp.id}`, { headers: { 'Accept-Language': 'en' } });
    const titulo = (p.texto.match(/<title>([^<]{1,300})<\/title>/i) || [])[1] || '';
    const desc = (p.texto.match(/<meta\s+(?:property|name)="og:description"\s+content="([^"]{1,400})"/i) || [])[1] || '';
    a = (decodificarEntidades(titulo).match(/ - (?:song(?: and lyrics)?|música(?: e letra)?) (?:by|de|por) (.+?) \| Spotify/i) || [])[1]
      || decodificarEntidades(desc).split(' · ')[0].replace(/^Listen to .+? on Spotify\.\s*/i, '');
  } catch { /* fica só com o nome */ }
  return { nome: t, faixas: [{ t, a: limparTitulo(a), d: 0 }] };
}
function decodificarEntidades(s) {
  return String(s || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Math.min(+n, 0x10ffff)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(Math.min(parseInt(n, 16), 0x10ffff)))
    .replace(/&(quot|apos|lt|gt|nbsp|amp);/g, (_, e) => ({ quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ', amp: '&' }[e]));
}

// ----- a fila de cada sala -----
function botDa(sala) {
  let b = BOT.get(sala);
  if (!b) { b = { fila: [], atual: null, inicio: 0, pausado: null, v: 0, timer: null, news: null, newsTimer: null, ultimaNews: 0, retomar: false, iniciando: false }; BOT.set(sala, b); }
  return b;
}
const itemParaEnviar = (x) => (x ? { id: x.id, v: x.v || null, t: x.t, a: x.a, d: x.d || 0, por: x.por } : null);
function estadoDoBot(sala) {
  const b = BOT.get(sala);
  return {
    type: 'bot', sala, v: b ? b.v : 0, agora: Date.now(),
    atual: b ? itemParaEnviar(b.atual) : null, inicio: b?.inicio || 0, pausado: b?.pausado ?? null,
    fila: b ? b.fila.slice(0, 25).map(itemParaEnviar) : [], total: b ? b.fila.length : 0,
    news: b?.news ? { id: b.news.id, roteiro: b.news.roteiro, inicio: b.news.inicio, ...(b.news.plano ? { plano: b.news.plano, fim: b.news.fim } : {}) } : null,
  };
}
function avisarBot(sala, extra = {}) {
  const b = BOT.get(sala);
  if (b) b.v++;
  const est = { ...estadoDoBot(sala), ...extra }; // cortou: as notícias foram paradas (a página para a rádio na hora)
  for (const x of users.values()) if (x.sala === sala) enviar(x, est);
}
function falaDoBot(sala, texto) {
  const c = canal(sala);
  if (!c) return;
  const m = guardarMensagem({ id: crypto.randomBytes(8).toString('hex'), ch: c.id, uid: 'bot', name: BOT_NOME, color: BOT_COR, bot: true, admin: false, text: String(texto).slice(0, 2000), ts: Date.now() });
  broadcast({ type: 'msg', msg: m });
}
function marcarFim(sala) {
  const b = BOT.get(sala);
  if (!b) return;
  clearTimeout(b.timer);
  b.timer = null;
  if (!b.atual || b.pausado != null || b.news) return;
  // sem duração conhecida, espera alguém da sala contar (até 20 min)
  const resta = b.atual.d > 0 ? b.inicio + b.atual.d * 1000 - Date.now() + 2500 : 20 * 60e3;
  b.timer = setTimeout(() => avancar(sala), Math.max(1000, resta));
}
async function avancar(sala) {
  const b = BOT.get(sala);
  if (!b || b.iniciando) return;
  clearTimeout(b.timer);
  b.atual = null;
  b.pausado = null;
  b.iniciando = true;
  try {
    while (b.fila.length) {
      const prox = b.fila.shift();
      if (!prox.v) {
        // música do Spotify: só procura no YouTube quando chega a vez dela (economiza as buscas do dia)
        try {
          const v = await buscarNoYoutube(`${prox.a ? `${prox.a} - ` : ''}${prox.t}`);
          Object.assign(prox, { v: v.v, d: v.d || prox.d });
        } catch (e) {
          falaDoBot(sala, `Pulei "${prox.t}": ${e.message}`);
          if (BOT.get(sala) !== b) return;
          continue;
        }
      }
      if (BOT.get(sala) !== b) return; // a sala esvaziou enquanto procurava
      b.atual = prox;
      b.inicio = Date.now() + 1500; // um segundo e meio para todo mundo carregar e começar junto
      break;
    }
  } finally {
    b.iniciando = false;
  }
  marcarFim(sala);
  avisarBot(sala);
}
function encerrarBot(sala) {
  const b = BOT.get(sala);
  if (!b) return;
  clearTimeout(b.timer);
  clearTimeout(b.newsTimer);
  const cortou = b.news?.id;
  BOT.delete(sala);
  avisarBot(sala, cortou ? { cortou } : {});
}
// a sala esvaziou: o DJ vai embora e a fila acaba
function conferirSalasDoBot() {
  for (const sala of BOT.keys()) if (![...users.values()].some((x) => x.sala === sala && x.joined && !x.kicked)) encerrarBot(sala);
}
function podeUsarBot(u) {
  if (u.admin) return true;
  return !(u.pid && data.perfis[u.pid]?.semBot);
}
const novoItem = (v, u, extra = {}) => ({ id: crypto.randomBytes(6).toString('hex'), v: v.v || null, t: v.t || 'Sem título', a: v.a || '', d: v.d || 0, por: u.name, ...extra });
const duracaoTexto = (s) => (s > 0 ? ` (${Math.floor(s / 3600) ? `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}` : Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')})` : '');

async function pedidoDeMusica(u, sala, texto) {
  const b = botDa(sala);
  if (b.fila.length >= BOT_MAX_FILA) throw new Error(`A fila já tem ${BOT_MAX_FILA} músicas. Espere algumas tocarem.`);
  const cabe = BOT_MAX_FILA - b.fila.length;
  let novos = [];
  let nomeLista = '';
  const yt = idDoYoutube(texto);
  const sp = !yt && idDoSpotify(texto);
  if (yt && (yt.video || yt.lista)) {
    if (yt.lista && !yt.video) {
      novos = (await listaDoYoutube(yt.lista)).map((v) => novoItem(v, u));
      nomeLista = 'a playlist';
      if (!novos.length) throw new Error('Nenhum vídeo dessa playlist pode tocar fora do YouTube.');
    } else novos = [novoItem(await videoDoYoutube(yt.video), u)];
  } else if (sp) {
    if (!YT_KEY) throw new Error('Links do Spotify precisam da chave do YouTube no servidor (o DJ procura a mesma música no YouTube; veja o LEIA-ME).');
    const r = await musicasDoSpotify(sp);
    novos = r.faixas.map((f) => novoItem({ t: f.t, a: f.a, d: f.d }, u, { v: null, sp: true }));
    if (sp.tipo !== 'track') nomeLista = `"${r.nome}" do Spotify`;
  } else if (/^https?:\/\//i.test(texto)) {
    throw new Error('Esse link eu não sei tocar. Mande um link do YouTube ou do Spotify, ou o nome da música.');
  } else {
    const v = await buscarNoYoutube(texto.slice(0, 120));
    novos = [novoItem(v, u)];
  }
  if (BOT.get(sala) !== b) return null; // a sala esvaziou enquanto procurava
  novos = novos.slice(0, cabe);
  b.fila.push(...novos);
  if (!b.atual && !b.iniciando) await avancar(sala);
  else avisarBot(sala);
  if (nomeLista) falaDoBot(sala, `${u.name} colocou ${novos.length} músicas de ${nomeLista} na fila.`);
  else falaDoBot(sala, `${u.name} colocou na fila: ${novos[0].a && novos[0].sp ? `${novos[0].a} - ` : ''}${novos[0].t}${duracaoTexto(novos[0].d)}`);
  return novos.length;
}

// ----- notícias do dia (lidas pela voz do computador de cada um) -----
function itensDoRss(xml) {
  const blocos = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  const tag = (b, n) => {
    const m = b.match(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, 'i'));
    return m ? m[1] : '';
  };
  const limpar = (s) => decodificarEntidades(decodificarEntidades(s).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
  return blocos.slice(0, 30).map((b) => {
    const linkAtom = (b.match(/<link[^>]*href="([^"]+)"/i) || [])[1];
    const quando = Date.parse(limpar(tag(b, 'pubDate') || tag(b, 'updated') || tag(b, 'published') || tag(b, 'dc:date')));
    return { titulo: limpar(tag(b, 'title')).slice(0, 200), resumo: limpar(tag(b, 'description') || tag(b, 'summary')).slice(0, 600), link: limpar(tag(b, 'link')) || linkAtom || '', quando: Number.isFinite(quando) ? quando : 0 };
  }).filter((x) => x.titulo);
}
function resumoFalado(texto, titulo) {
  let t = String(texto || '').replace(/\s*(Leia mais|Continue lendo|Saiba mais)[\s\S]*$/i, '').trim();
  if (!t || t.toLowerCase().startsWith(titulo.toLowerCase().slice(0, 40))) return '';
  const frases = t.match(/[^.!?]+[.!?]+(\s|$)/g) || [t];
  let r = '';
  for (const f of frases) { if ((r + f).length > 240) break; r += f; }
  return (r || t.slice(0, 200).replace(/\s+\S*$/, '') + '.').trim();
}
async function carregarNoticias() {
  if (NOTICIAS.itens && Date.now() - NOTICIAS.ts < 20 * 60e3) return NOTICIAS.itens;
  if (NOTICIAS.carregando) return NOTICIAS.carregando;
  NOTICIAS.carregando = (async () => {
    const saida = {};
    await Promise.all(Object.entries(NOTICIAS_FONTES).map(async ([cat, f]) => {
      for (const url of f.urls || []) {
        try {
          const r = await pedirFora(url, { headers: { Accept: 'application/rss+xml, application/xml, text/xml' } }, 3_000_000);
          const itens = r.ok ? itensDoRss(r.texto) : [];
          if (itens.length) { saida[cat] = itens; return; }
          console.warn(`notícias: ${url} veio sem notícias (${r.status})`);
        } catch (e) {
          console.warn(`notícias: ${url} falhou (${e.message})`);
        }
      }
    }));
    NOTICIAS.itens = saida;
    NOTICIAS.ts = Date.now();
    return saida;
  })();
  try { return await NOTICIAS.carregando; } finally { NOTICIAS.carregando = null; }
}
async function montarNoticias() {
  const todas = await carregarNoticias();
  const agora = new Date();
  const hora = Number(new Intl.DateTimeFormat('pt-BR', { hour: 'numeric', hour12: false, timeZone: 'America/Sao_Paulo' }).format(agora));
  const dia = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Sao_Paulo' }).format(agora);
  const roteiro = [`${hora < 5 || hora >= 18 ? 'Boa noite' : hora < 12 ? 'Bom dia' : 'Boa tarde'}! Estas são as notícias de ${dia}.`]; // um bloco por fala
  const linhas = [];
  const fontes = new Set();
  const vistos = new Set();
  for (const [cat, f] of Object.entries(NOTICIAS_FONTES)) {
    const itens = (todas[cat] || []).filter((x) => !x.quando || agora - x.quando < 48 * 3600e3)
      .filter((x) => { const k = x.titulo.toLowerCase().slice(0, 50); if (vistos.has(k)) return false; vistos.add(k); return true; })
      .slice(0, NOTICIAS_POR_CATEGORIA);
    if (!itens.length) continue;
    fontes.add(f.fonte);
    itens.forEach((x, i) => {
      const r = resumoFalado(x.resumo, x.titulo);
      roteiro.push(`${i === 0 ? `${f.nome}. ` : ''}${/[.!?]$/.test(x.titulo) ? x.titulo : `${x.titulo}.`}${r ? ` ${r}` : ''}`);
      const rotulo = f.nome.replace(/^(No|Nos|Em|Na|Nas) /, '');
      linhas.push(`• ${rotulo.charAt(0).toUpperCase()}${rotulo.slice(1)}: ${x.titulo}${/^https?:\/\//.test(x.link) ? ` ${x.link}` : ''}`);
    });
  }
  if (!linhas.length) throw new Error('Não consegui buscar as notícias agora. Tente daqui a pouco.');
  roteiro.push(`Essas foram as notícias de hoje, com informações de ${[...fontes].join(' e ')}. Obrigado por ouvir, e até a próxima!`);
  return { roteiro: roteiro.map((x) => x.slice(0, 700)), linhas, dia };
}
async function comecarNoticias(u, sala) {
  const b = botDa(sala);
  if (b.news) throw new Error('As notícias já estão passando.');
  if (Date.now() - b.ultimaNews < 3 * 60e3) throw new Error('As notícias acabaram de passar. Espere uns minutos.');
  b.ultimaNews = Date.now();
  let n;
  try { n = await montarNoticias(); } catch (e) { b.ultimaNews = 0; throw e; }
  const voz = await vozDosBlocos(n.roteiro);
  if (BOT.get(sala) !== b) return;
  // a música pausa enquanto o DJ fala e volta depois
  if (b.atual && b.pausado == null) { b.pausado = Math.max(0, Date.now() - b.inicio); b.retomar = true; clearTimeout(b.timer); }
  // rádio: vinheta, notícia com a música baixinha, pausa de 3,5 s com a música, próxima notícia...
  const inicio = Date.now() + 1200;
  let plano = null;
  let fim;
  if (voz) {
    let t = NEWS_VOZ_COMECA;
    plano = voz.map((x) => { const p = { ini: Math.round(t), audio: `/dj-noticias/${x.id}.mp3`, dur: x.dur }; t += x.dur * 1000 + NEWS_PAUSA; return p; });
    fim = plano.at(-1).ini + plano.at(-1).dur * 1000 + NEWS_FINAL;
  } else fim = NEWS_VOZ_COMECA + n.roteiro.reduce((s, x) => s + x.length / 13 * 1000 + NEWS_PAUSA, 0) + NEWS_FINAL;
  b.news = { id: crypto.randomBytes(6).toString('hex'), roteiro: n.roteiro, inicio, ate: inicio + fim + (voz ? 1500 : 20000), ...(plano ? { plano, fim } : {}) };
  b.newsTimer = setTimeout(() => terminarNoticias(sala, b.news?.id), b.news.ate - Date.now());
  avisarBot(sala);
  falaDoBot(sala, `📰 ${u.name} pediu as notícias de ${n.dia}:\n${n.linhas.join('\n')}${voz ? '\n🔊 Voz gerada pelo ElevenLabs.' : ''}`);
}
function terminarNoticias(sala, id, cortar = false) {
  const b = BOT.get(sala);
  if (!b || !b.news || b.news.id !== id) return;
  clearTimeout(b.newsTimer);
  b.news = null;
  if (b.retomar && b.atual && b.pausado != null) { b.inicio = Date.now() + 800 - b.pausado; b.pausado = null; }
  b.retomar = false;
  marcarFim(sala);
  avisarBot(sala, cortar ? { cortou: id } : {});
}

async function comandoDoBot(u, body) {
  const acao = String(body.acao || '');
  const sala = u.sala;
  if (!sala) return { status: 400, erro: 'Entre numa sala de voz primeiro: o DJ toca na sala em que você está.' };
  const b = BOT.get(sala);
  const item = String(body.id || '');
  // avisos automáticos da página de cada um (fim da música, duração, erro do player)
  if (acao === 'fim' || acao === 'duracao' || acao === 'erro-player' || acao === 'news-fim') {
    if (!b) return { ok: true };
    if (acao === 'news-fim') {
      // com a voz gravada o fim é pelo relógio (todos juntos); com a do computador, quem acabar primeiro avisa
      if (b.news && !b.news.plano && b.news.id === item && Date.now() - b.news.inicio > 3000) terminarNoticias(sala, item);
      return { ok: true };
    }
    if (!b.atual || b.atual.id !== item) return { ok: true };
    if (acao === 'duracao') {
      const d = Math.round(Number(body.d));
      if (!b.atual.d && d > 0 && d < 12 * 3600) { b.atual.d = d; marcarFim(sala); }
    } else if (acao === 'fim') {
      if (b.pausado == null && (!b.atual.d || Date.now() >= b.inicio + b.atual.d * 1000 - 10000)) await avancar(sala);
    } else {
      const cod = Number(body.codigo);
      if ([2, 5, 100, 101, 150].includes(cod) && !b.atual.falhou) {
        b.atual.falhou = true;
        if (b.atual.v) esquecerVideo(b.atual.v);
        falaDoBot(sala, `Não deu para tocar "${b.atual.t}": ${cod === 100 ? 'o vídeo não existe mais' : cod === 101 || cod === 150 ? 'o dono do vídeo não deixa tocar fora do YouTube' : 'o YouTube deu erro nesse vídeo'}. Pulando.`);
        await avancar(sala);
      }
    }
    return { ok: true };
  }
  if (!podeUsarBot(u)) return { status: 403, erro: 'Um admin tirou o seu acesso ao DJ.' };
  if (silencioDe(u)) return { status: 403, erro: 'Você está silenciado por um admin.' };
  if (limiteDe(u, 'limBot', 15, 60e3)) return { status: 429, erro: 'Calma, espere um pouco antes do próximo comando.' };
  const texto = String(body.texto || '').replace(/\s+/g, ' ').trim().slice(0, 300);
  switch (acao) {
    case 'tocar': {
      if (!texto) return { status: 400, erro: 'Diga o que tocar: o nome da música ou um link do YouTube ou do Spotify.' };
      if (b?.news) return { status: 409, erro: 'Espere as notícias acabarem.' };
      const n = await pedidoDeMusica(u, sala, texto);
      return { ok: true, n };
    }
    case 'pular':
      if (b?.news) {
        // pular durante as notícias: acaba com elas e a música volta
        falaDoBot(sala, `${u.name} pulou as notícias.`);
        terminarNoticias(sala, b.news.id, true);
        return { ok: true };
      }
      if (!b?.atual) return { status: 400, erro: 'Não tem música tocando.' };
      falaDoBot(sala, `${u.name} pulou "${b.atual.t}".`);
      await avancar(sala);
      return { ok: true };
    case 'parar':
      if (!b || (!b.atual && !b.fila.length && !b.news)) return { status: 400, erro: 'O DJ não está tocando nada.' };
      encerrarBot(sala);
      falaDoBot(sala, `${u.name} desligou o DJ.`);
      return { ok: true };
    case 'pausar':
      if (!b?.atual || b.pausado != null) return { status: 400, erro: 'Não tem música tocando.' };
      b.pausado = Math.max(0, Date.now() - b.inicio);
      clearTimeout(b.timer);
      avisarBot(sala);
      return { ok: true };
    case 'continuar':
      if (!b?.atual || b.pausado == null || b.news) return { status: 400, erro: 'Não tem música pausada.' };
      b.inicio = Date.now() + 600 - b.pausado;
      b.pausado = null;
      marcarFim(sala);
      avisarBot(sala);
      return { ok: true };
    case 'remover': {
      const n = Math.round(Number(texto || body.n));
      if (!b || !(n >= 1 && n <= b.fila.length)) return { status: 400, erro: `Diga o número da música na fila${b?.fila.length ? ` (de 1 a ${b.fila.length})` : ' (a fila está vazia)'}.` };
      const [x] = b.fila.splice(n - 1, 1);
      avisarBot(sala);
      falaDoBot(sala, `${u.name} tirou "${x.t}" da fila.`);
      return { ok: true };
    }
    case 'embaralhar':
      if (!b || b.fila.length < 2) return { status: 400, erro: 'A fila precisa de pelo menos duas músicas.' };
      for (let i = b.fila.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [b.fila[i], b.fila[j]] = [b.fila[j], b.fila[i]]; }
      avisarBot(sala);
      falaDoBot(sala, `${u.name} embaralhou a fila.`);
      return { ok: true };
    case 'news':
      await comecarNoticias(u, sala);
      return { ok: true };
    default:
      return { status: 400, erro: 'Comando do DJ desconhecido.' };
  }
}

const CABECALHOS_SEGURANCA = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' https://www.youtube.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob: https://i.ytimg.com",
    "media-src 'self' blob: data:",
    "connect-src 'self'",
    "worker-src 'self' blob:",
    "frame-src https://www.youtube-nocookie.com https://www.youtube.com",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; '),
  'Permissions-Policy': 'camera=(self), geolocation=(), payment=(), usb=()',
};

// Link fixo para o instalador do programa (sempre a última versão publicada no GitHub)
const LINK_PROGRAMA = limparEnv(process.env.LINK_PROGRAMA)
  || 'https://github.com/kaiang8/Telinha/releases/latest/download/Caras-E-Telas-Instalador.exe';

function servirEstatico(req, res) {
  let p;
  try {
    p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  } catch {
    return json(res, 400, { error: 'endereço inválido' });
  }
  if (p === '/') p = '/index.html';
  let arquivo = path.normalize(path.join(PUBLIC_DIR, p));
  if (!arquivo.startsWith(PUBLIC_DIR + path.sep)) return json(res, 403, { error: 'proibido' });
  const nome = p.slice(1);
  if (ARQUIVOS_DA_PAGINA.includes(nome)) {
    arquivo = acharArquivoDaPagina(nome);
    if (!arquivo) {
      if (nome === 'index.html') return paginaDeAjuda(res);
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Não encontrado');
    }
  }
  lerParaServir(arquivo).then((f) => {
    const base = {
      'Content-Type': TIPOS[path.extname(arquivo)] || 'application/octet-stream',
      // sempre confere se mudou (sem baixar de novo se não mudou); as fontes quase nunca mudam: guarda por 7 dias
      'Cache-Control': p.startsWith('/fontes/') ? 'public, max-age=604800' : 'no-cache',
      ETag: f.etag,
      Vary: 'Accept-Encoding',
      ...CABECALHOS_SEGURANCA,
    };
    if (req.headers['if-none-match'] === f.etag) {
      res.writeHead(304, base);
      return res.end();
    }
    const comprimir = f.gz && /\bgzip\b/.test(String(req.headers['accept-encoding'] || ''));
    res.writeHead(200, comprimir ? { ...base, 'Content-Encoding': 'gzip' } : base);
    res.end(req.method === 'HEAD' ? undefined : comprimir ? f.gz : f.buf);
  }, () => {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Não encontrado');
  });
}

// Arquivos da página guardados na memória, já comprimidos, com uma "impressão digital" (ETag):
// quem já tem a versão atual não baixa de novo. Economiza o tráfego do plano grátis.
const ARQUIVOS_PRONTOS = new Map(); // caminho -> { mtime, etag, buf, gz }
const COMPRIMIVEIS = new Set(['.html', '.js', '.css', '.svg', '.json', '.txt', '.webmanifest']);
async function lerParaServir(arquivo) {
  const st = await fs.promises.stat(arquivo);
  const pronto = ARQUIVOS_PRONTOS.get(arquivo);
  if (pronto && pronto.mtime === st.mtimeMs && pronto.tamanho === st.size) return pronto;
  const buf = await fs.promises.readFile(arquivo);
  const f = {
    mtime: st.mtimeMs,
    tamanho: st.size,
    etag: `"${crypto.createHash('sha1').update(buf).digest('base64url').slice(0, 20)}"`,
    buf,
    gz: COMPRIMIVEIS.has(path.extname(arquivo)) && buf.length > 1024 ? zlib.gzipSync(buf, { level: 9 }) : null,
  };
  ARQUIVOS_PRONTOS.set(arquivo, f);
  return f;
}

// ---------- Eventos em tempo real (Server-Sent Events) ----------
function usuarioDoToken(token) {
  return users.get(tokens.get(String(token || '')));
}
function negar401(res, token) {
  const k = expulsos.get(String(token || ''));
  return json(res, 401, { error: 'sessão expirada', ...(k ? { kicked: k } : {}) });
}

function abrirEventos(req, res, url) {
  const token = url.searchParams.get('token');
  const u = usuarioDoToken(token);
  if (!u || u.kicked) return negar401(res, token);

  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  req.socket.setTimeout(0);
  req.socket.setNoDelay(true);
  req.socket.setKeepAlive(true);
  res.write('retry: 2000\n\n');

  if (u.res && u.res !== res) {
    try { u.res.end(); } catch { /* ignore */ }
  }
  if (u.poller) responderPoll(u);
  u.mode = 'sse';
  u.res = res;
  clearTimeout(u.removeTimer);
  const novo = !u.joined;
  u.joined = true;
  if (novo) console.log(`+ ${u.name} entrou${u.admin ? ' (admin)' : ''}`);

  // Estado completo a cada (re)conexão: o navegador se sincroniza sozinho.
  enviarInit(u);
  broadcastPresenca();

  res.on('close', () => {
    if (u.res !== res) return;
    u.res = null;
    if (u.kicked) return;
    // Dá um tempinho para reconectar (Wi-Fi oscilando, notebook acordando...)
    armarRemocao(u, 15000);
  });
}

// ---------- Plano B: long-polling ----------
// Alguns túneis e proxies seguram (bufferizam) o SSE. Nesse caso o navegador
// troca sozinho para pedidos normais que ficam esperando até ter novidade.
function abrirPoll(req, res, url) {
  const token = url.searchParams.get('token');
  const u = usuarioDoToken(token);
  if (!u) return negar401(res, token);
  if (u.kicked) {
    // entrega o que ainda estiver na fila (o aviso de expulsão)
    const events = u.queue;
    u.queue = [];
    return events.length ? json(res, 200, { events }) : negar401(res, token);
  }
  if (u.res) {
    const velho = u.res;
    u.res = null;
    try { velho.end(); } catch { /* ignore */ }
  }
  u.mode = 'poll';
  clearTimeout(u.removeTimer);
  if (u.poller) responderPoll(u);
  if (url.searchParams.has('init')) {
    u.queue = [];
    if (!u.joined) console.log(`+ ${u.name} entrou (long-polling)${u.admin ? ' (admin)' : ''}`);
    u.joined = true;
    enviarInit(u);
    broadcastPresenca();
  }
  u.poller = res;
  if (u.queue.length) return responderPoll(u);
  u.pollTimer = setTimeout(() => { if (u.poller === res) responderPoll(u); }, 25000);
  res.on('close', () => {
    if (u.poller !== res) return;
    u.poller = null;
    clearTimeout(u.pollTimer);
    armarRemocao(u, 20000);
  });
}

// ---------- Ações de admin ----------
async function acaoAdmin(u, body, res, req) {
  const alvo = body.uid ? users.get(String(body.uid)) : null;
  const precisaAlvo = () => {
    if (!alvo || !alvo.joined || alvo.kicked) {
      json(res, 404, { error: 'Essa pessoa não está mais online' });
      return false;
    }
    return true;
  };
  const motivo = limparNome(body.reason, 200);

  switch (body.action) {
    case 'list':
      return json(res, 200, visaoAdmin());

    case 'pedido-aprovar':
    case 'pedido-recusar': {
      const p = data.pedidos[String(body.id || '')];
      if (!p || p.aprovado || p.recusado) return json(res, 404, { error: 'Esse pedido não existe mais' });
      if (body.action === 'pedido-recusar') p.recusado = Date.now(); // a página da pessoa fica sabendo na próxima vez que perguntar
      else if (donoDoNome(p.nome)) { delete data.pedidos[body.id]; salvar(); return json(res, 409, { error: `Alguém já pegou o nome "${p.nome}" enquanto ele esperava.` }); }
      else p.aprovado = Date.now(); // a página da pessoa entra sozinha na próxima vez que perguntar
      salvar();
      console.log(`! ${u.name} ${body.action === 'pedido-aprovar' ? 'aprovou' : 'recusou'} o nome ${p.nome}`);
      for (const x of users.values()) if (x.admin && x.joined && !x.kicked) enviar(x, { type: 'pedidos', n: pedidosParaAdmin().length });
      return json(res, 200, { ok: true });
    }

    case 'esquecer-aparelho':
      data.lembretes = data.lembretes.filter((r) => r.id !== String(body.id));
      salvar();
      return json(res, 200, { ok: true });

    case 'esquecer-aparelhos':
      data.lembretes = body.manter ? data.lembretes.filter((r) => r.id === String(body.manter)) : [];
      salvar();
      return json(res, 200, { ok: true });

    case 'problemas':
      return json(res, 200, {
        dias: DIAS_REGISTROS - 1,
        relatos: RELATOS.todos().slice().reverse(),
        erros: ERROS.todos().slice().sort((a, b) => b.ultima - a.ultima),
        qualidade: QUALIDADE.todos().slice().reverse(),
      });

    case 'ler-problemas':
      for (const r of RELATOS.todos()) if (!r.lido) { r.lido = true; RELATOS.mudou(r); }
      return json(res, 200, { ok: true });

    case 'apagar-relato':
      RELATOS.remover((r) => r.id === String(body.id));
      return json(res, 200, { ok: true });

    case 'limpar-erros':
      ERROS.remover(() => true);
      return json(res, 200, { ok: true });

    case 'conexoes':
      return json(res, 200, {
        dias: DIAS_REGISTROS - 1,
        registro: CONEXOES.todos().slice().reverse().map((x) => ({ ...x, online: sessoesAtivas.get(x.id) > 0 })),
      });

    case 'limpar-conexoes':
      CONEXOES.remover((x) => !(sessoesAtivas.get(x.id) > 0)); // quem está online continua
      return json(res, 200, { ok: true });

    // ----- nomes registrados (perfis) -----
    case 'perfis':
      return json(res, 200, {
        perfis: Object.entries(data.perfis).map(([id, p]) => ({
          id, nome: p.nome, cor: p.cor, criado: p.criado, visto: p.visto, aparelhos: p.chaves.length, semBot: !!p.semBot,
          online: [...users.values()].some((x) => x.pid === id && x.joined && !x.kicked),
        })).sort((a, b) => (b.visto || 0) - (a.visto || 0)),
      });

    case 'perfil-bot': {
      // quem pode usar o DJ (todo mundo pode, até um admin tirar)
      const id = String(body.pid);
      if (!data.perfis[id]) return json(res, 404, { error: 'Esse nome não existe mais' });
      if (body.pode === false) data.perfis[id].semBot = true;
      else delete data.perfis[id].semBot;
      salvar();
      return json(res, 200, { ok: true, semBot: !!data.perfis[id].semBot });
    }

    case 'perfil-renomear': {
      const r = mudarPerfil(String(body.pid), { nome: body.nome }, u.name);
      if (r.erro) return json(res, r.status, { error: r.erro });
      for (const x of users.values()) if (x.pid === String(body.pid) && x !== u) enviar(x, { type: 'renamed', name: data.perfis[x.pid].nome, by: u.name });
      return json(res, 200, { ok: true });
    }

    case 'perfil-codigo':
      if (!data.perfis[String(body.pid)]) return json(res, 404, { error: 'Perfil não encontrado' });
      return json(res, 200, novoCodigo(String(body.pid)));

    case 'perfil-esquecer-aparelhos': {
      const p = data.perfis[String(body.pid)];
      if (!p) return json(res, 404, { error: 'Perfil não encontrado' });
      p.chaves = [];
      p.aparelhos = [];
      salvar();
      return json(res, 200, { ok: true });
    }

    // ---- pelo nome: servem também para quem está offline (lista de membros) ----
    case 'perfil-info': {
      const id = String(body.pid);
      const p = data.perfis[id];
      if (!p) return json(res, 404, { error: 'Esse nome não existe mais' });
      const mute = data.mutes.find((m) => m.pid === id && m.until > Date.now());
      return json(res, 200, {
        id, nome: p.nome, cor: p.cor, criado: p.criado, visto: p.visto, aparelhos: p.chaves.length,
        online: [...users.values()].some((x) => x.pid === id && x.joined && !x.kicked),
        banido: data.bans.find((b) => b.pid === id)?.id || null,
        silenciado: mute ? mute.until : 0,
      });
    }
    case 'perfil-silenciar':
    case 'perfil-banir':
    case 'perfil-tirar-silencio':
    case 'perfil-ocultar': {
      const id = String(body.pid);
      const p = data.perfis[id];
      if (!p) return json(res, 404, { error: 'Esse nome não existe mais' });
      if (id === u.pid && body.action !== 'perfil-tirar-silencio') return json(res, 400, { error: 'Isso não dá para fazer com você mesmo' });
      const sessoes = [...users.values()].filter((x) => x.pid === id && x.joined && !x.kicked);
      if (body.action === 'perfil-silenciar') {
        const minutos = Number(body.minutes);
        const until = minutos > 0 ? Date.now() + Math.min(minutos, 60 * 24 * 365) * 60e3 : Date.now() + 10 * 365 * 864e5;
        data.mutes = data.mutes.filter((m) => m.pid !== id);
        data.mutes.push({ ip: null, device: null, pid: id, name: p.nome, until });
        salvar();
        for (const x of sessoes) enviar(x, { type: 'muted', until, by: u.name });
        broadcastPresenca();
        if (until - Date.now() < 2 ** 31 - 1) setTimeout(broadcastPresenca, until - Date.now() + 500).unref();
        return json(res, 200, { ok: true, until });
      }
      if (body.action === 'perfil-tirar-silencio') {
        data.mutes = data.mutes.filter((m) => !(m.pid === id || sessoes.some((x) => (m.device && m.device === x.device) || (m.ip && m.ip === x.ip))));
        salvar();
        for (const x of sessoes) enviar(x, { type: 'muted', until: 0, by: u.name });
        broadcastPresenca();
        return json(res, 200, { ok: true });
      }
      if (body.action === 'perfil-banir') {
        if (!data.bans.some((b) => b.pid === id)) {
          // offline não tem IP: bloqueia o nome e os aparelhos que ele já usou
          data.bans.push({
            id: crypto.randomBytes(6).toString('hex'), name: p.nome, ip: null, device: null,
            aparelhos: [...(p.aparelhos || [])], pid: id, reason: motivo, by: u.name, ts: Date.now(),
          });
          salvar();
          console.log(`! ${u.name} baniu ${p.nome} (pelo nome)`);
        }
        for (const x of sessoes) expulsar(x, { by: u.name, reason: motivo, banned: true });
        cortarTurn(id); // a senha do TURN que ela ainda tinha (de quando estava online) deixa de valer
        avisarPerfil(id);
        return json(res, 200, { ok: true });
      }
      // perfil-ocultar: tira da lista de offline até a pessoa entrar de novo
      if (sessoes.length) return json(res, 400, { error: 'Essa pessoa está online agora' });
      p.oculto = true;
      salvar();
      avisarPerfil(id);
      return json(res, 200, { ok: true });
    }

    case 'perfil-tirar-som': {
      const id = String(body.pid);
      if (!data.perfis[id]) return json(res, 404, { error: 'Esse nome não existe mais' });
      await definirSomEntrada(id, null);
      console.log(`! ${u.name} tirou o som de entrada de ${data.perfis[id].nome}`);
      return json(res, 200, { ok: true });
    }
    case 'perfil-tirar-imagem': {
      // foto do perfil, faixa ou fundo do cartão de alguém (imagem imprópria, por exemplo)
      const id = String(body.pid);
      const t = ['av', 'fx', 'fd'].includes(body.tipo) ? body.tipo : null;
      if (!data.perfis[id]) return json(res, 404, { error: 'Esse nome não existe mais' });
      if (!t) return json(res, 400, { error: 'Imagem inválida' });
      await definirImagemDoPerfil(id, t, null);
      console.log(`! ${u.name} tirou ${{ av: 'a foto do perfil', fx: 'a faixa do cartão', fd: 'o fundo do cartão' }[t]} de ${data.perfis[id].nome}`);
      return json(res, 200, { ok: true });
    }
    case 'eventos-listar': {
      // a aba Eventos do painel: tudo de cada evento (para editar) e os kits de prêmio que existem
      if (!EVENTOS.ok) return json(res, 503, { error: 'Os eventos estão fora do ar agora. Tente de novo daqui a pouco.' });
      const eventos = EVENTOS.dados.lista.map((ev) => {
        const c = canalDoEvento(ev);
        return {
          id: ev.id, titulo: ev.titulo, descricao: ev.descricao || '', modo: ev.modo, kit: ev.kit, l1: ev.l1, l2: ev.l2,
          fecha: ev.fecha, programado: ev.programado, cats: ev.cats, imgs: ev.imgs || {}, capas: ev.capas || '',
          canal: c ? { id: c.id, nome: c.name } : null, votantes: Object.keys(ev.votos).length,
          vencidas: Object.keys(vencedoresDe(ev)).length, aberto: eventoAberto(ev),
          campeao: ev.campeao ? { pid: ev.campeao.pid, ...quemE(ev.campeao.pid), pts: ev.campeao.pts } : null,
        };
      });
      return json(res, 200, { eventos, kits: KITS_PREMIO.map((k) => ({ id: k.id, nome: k.nome })), agora: Date.now() });
    }

    case 'evento-criar': {
      // um evento novo ganha um canal de texto com o nome escolhido
      if (!EVENTOS.ok) return json(res, 503, { error: 'Os eventos estão fora do ar agora. Tente de novo daqui a pouco.' });
      const d = EVENTOS.dados;
      if (d.lista.length >= EV_MAX) return json(res, 400, { error: `No máximo ${EV_MAX} eventos. Apague um antigo (sem campeão) antes.` });
      const x = dadosDoEvento(body);
      if (x.erro) return json(res, 400, { error: x.erro });
      if (x.programado <= Date.now() + 60e3) return json(res, 400, { error: 'A data de fechamento precisa ser no futuro.' });
      if (data.channels.length >= MAX_CANAIS) return json(res, 400, { error: 'Canais demais: apague um canal antes.' });
      const base = slug(limparNome(body.canal, 24) || x.titulo) || 'evento';
      let cid = base;
      for (let n = 2; canal(cid); n++) cid = `${base.slice(0, 20)}-${n}`;
      const id = `ev-${crypto.randomBytes(4).toString('hex')}`;
      const ev = { id, ...x, fecha: x.programado, votos: {}, venc: {}, campeao: null, anunciado: false, criado: Date.now() };
      d.lista.push(ev);
      // o canal fica logo depois do último canal de evento (ou do Termo, ou no fim dos de texto)
      const ultimoEvento = data.channels.map((c) => !!(c.evento || c.bolao)).lastIndexOf(true);
      const depois = ultimoEvento >= 0 ? ultimoEvento : Math.max(data.channels.findIndex((c) => c.termo), data.channels.map((c) => c.type).lastIndexOf('text'));
      data.channels.splice(depois + 1, 0, { id: cid, name: cid, type: 'text', evento: id, evTexto: textoDoCanal(ev) });
      salvar();
      EVENTOS.sujo = true;
      await EVENTOS.gravar();
      broadcast({ type: 'channels', channels: data.channels });
      return json(res, 200, { ok: true, id, canal: cid });
    }

    case 'evento-editar': {
      // depois do primeiro voto, as categorias, as opções e o modo travam (os votos guardam a posição);
      // os pontos, o nome, o texto, o kit, o título do prêmio e as imagens mudam sempre
      if (!EVENTOS.ok) return json(res, 503, { error: 'Os eventos estão fora do ar agora. Tente de novo daqui a pouco.' });
      const ev = eventoPorId(String(body.ev || ''));
      if (!ev) return json(res, 404, { error: 'Esse evento não existe mais.' });
      const x = dadosDoEvento(body);
      if (x.erro) return json(res, 400, { error: x.erro });
      const travado = Object.keys(ev.votos).length > 0;
      const mesmaEstrutura = x.cats.length === ev.cats.length && x.cats.every((c, i) => c.nome === ev.cats[i].nome && c.op.length === ev.cats[i].op.length && c.op.every((o, j) => o === ev.cats[i].op[j]));
      if (travado && (x.modo !== ev.modo || !mesmaEstrutura)) {
        return json(res, 400, { error: 'Já tem voto: as categorias, as opções e o modo não mudam mais (só os pontos).' });
      }
      if (x.programado !== ev.programado) {
        if (ev.campeao || (ev.modo !== 'maioria' && Object.keys(ev.venc).length)) return json(res, 400, { error: 'Já tem vencedor: o prazo não muda mais.' });
        if (x.programado <= Date.now() + 60e3) return json(res, 400, { error: 'A data de fechamento precisa ser no futuro.' });
        ev.programado = x.programado;
        ev.fecha = x.programado;
        ev.anunciado = false;
      }
      if (x.modo !== ev.modo || !mesmaEstrutura) ev.venc = {}; // (sem votos) os vencedores marcados eram das categorias antigas
      const imgsAntes = Object.values(ev.imgs || {});
      Object.assign(ev, { titulo: x.titulo, descricao: x.descricao, modo: x.modo, kit: x.kit, l1: x.l1, l2: x.l2, cats: x.cats, imgs: x.imgs });
      apagarImagensDeEvento(imgsAntes.filter((i) => !Object.values(ev.imgs).includes(i)));
      const c = canalDoEvento(ev);
      if (c) {
        c.evTexto = ev.id === EV_TGA && !ev.descricao ? TEXTO_TGA : textoDoCanal(ev);
        salvar();
        broadcast({ type: 'channels', channels: data.channels });
      }
      EVENTOS.sujo = true;
      await EVENTOS.gravar();
      broadcast({ type: 'bolao-mudou', ev: ev.id });
      if (ev.campeao) broadcastConfig();
      return json(res, 200, { ok: true });
    }

    case 'evento-apagar': {
      // só sem campeão (o prêmio é para sempre); o canal do evento vai junto
      if (!EVENTOS.ok) return json(res, 503, { error: 'Os eventos estão fora do ar agora. Tente de novo daqui a pouco.' });
      const ev = eventoPorId(String(body.ev || ''));
      if (!ev) return json(res, 404, { error: 'Esse evento não existe mais.' });
      if (ev.campeao) return json(res, 400, { error: 'Esse evento já tem campeão. O prêmio é para sempre, então ele não pode ser apagado.' });
      EVENTOS.dados.lista = EVENTOS.dados.lista.filter((e) => e !== ev);
      apagarImagensDeEvento(Object.values(ev.imgs || {}));
      const c = canalDoEvento(ev);
      if (c) {
        if (data.channels.filter((x) => x.type === 'text').length > 1) {
          data.channels = data.channels.filter((x) => x !== c);
          esvaziarCanal(c.id, true);
        } else {
          delete c.evento;
          delete c.evTexto;
        }
        salvar();
        broadcast({ type: 'channels', channels: data.channels });
      }
      EVENTOS.sujo = true;
      await EVENTOS.gravar();
      return json(res, 200, { ok: true });
    }

    case 'dms-listar': {
      // conversas privadas que existem, para a moderação do admin (uma por par de pessoas)
      const lista = Object.entries(data.dms || {}).map(([id, d]) => ({
        id,
        nomeA: data.perfis[d.a]?.nome || '?', corA: data.perfis[d.a]?.cor || '#8a94a6',
        nomeB: data.perfis[d.b]?.nome || '?', corB: data.perfis[d.b]?.cor || '#8a94a6',
        ultima: d.ultima || 0,
      })).map((x) => (x.nomeA.localeCompare(x.nomeB, 'pt-BR') > 0 ? { ...x, nomeA: x.nomeB, corA: x.corB, nomeB: x.nomeA, corB: x.corA } : x))
        .sort((x, y) => y.ultima - x.ultima);
      return json(res, 200, { conversas: lista });
    }

    case 'dm-ler': {
      // lê uma conversa privada (só leitura; o admin não escreve nela)
      const id = String(body.id || '');
      if (!/^dm-[0-9a-f]{12}-[0-9a-f]{12}$/.test(id) || !data.dms[id]) return json(res, 404, { error: 'Conversa não encontrada' });
      try {
        await garantirDm(id);
        const total = MSGS.total[id] || 0;
        const antes = Number.isInteger(Number(body.antes)) && Number(body.antes) > 0 ? Math.min(Number(body.antes), total) : total;
        const r = await mensagensAntigas(id, antes);
        return json(res, 200, { id, mensagens: r.lista.map(msgParaEnviar), mais: r.mais, desde: r.desde });
      } catch (e) {
        return json(res, 503, { error: 'Não consegui ler agora. Tente de novo.' });
      }
    }

    case 'backup': {
      if (limiteDe(u, 'limBaixarBackup', 6, 10 * 60e3)) return json(res, 429, { error: 'Espere uns minutos antes de baixar de novo.' });
      const b = await montarBackup();
      console.log(`! ${u.name} baixou um backup`);
      return json(res, 200, b);
    }
    case 'voz-saldo':
      await saldoDoElevenLabs(true);
      return json(res, 200, { ok: true, voz: vozParaAdmin() });
    case 'medir-espaco': {
      if (!USA_UPSTASH) return json(res, 400, { error: 'Só dá para medir com o Upstash.' });
      await medirEspaco(true);
      return json(res, 200, { ok: true, espaco: espacoParaAdmin() });
    }
    case 'arquivar-agora': {
      if (!arquivoLigado()) return json(res, 400, { error: 'O arquivo no GitHub não está configurado.' });
      if (limiteDe(u, 'limArquivar', 3, 10 * 60e3)) return json(res, 429, { error: 'Espere uns minutos.' });
      await rotinaDoArquivo();
      return json(res, 200, { ok: !ARQ_ESTADO.erro, erro: ARQ_ESTADO.erro || null, espaco: espacoParaAdmin() });
    }
    case 'turn-desligar':
      USO_TURN.dados.desligado = true;
      USO_TURN.salvar(500);
      cortarTurn();
      console.log(`! ${u.name} desligou o TURN da Cloudflare`);
      return json(res, 200, { ok: true });
    case 'sfu-ligar':
    case 'sfu-desligar':
      if (!sfuUsado()) return json(res, 400, { error: 'O repetidor não está configurado no Render.' });
      USO_TURN.dados.sfuLigado = body.action === 'sfu-ligar';
      USO_TURN.salvar(500);
      if (body.action === 'sfu-ligar') await conferirSfu().catch(() => {});
      console.log(`! ${u.name} ${body.action === 'sfu-ligar' ? 'ligou' : 'desligou'} o repetidor`);
      avisarMudancaDoSfu();
      return json(res, 200, { ok: true, ligado: sfuLiberado(), motivo: motivoSfuParado() });
    case 'turn-ligar':
      USO_TURN.dados.desligado = false;
      USO_TURN.salvar(500);
      await conferirTurn().catch(() => {});
      return json(res, 200, { ok: true, ligado: turnLiberado(), motivo: motivoTurnParado() });

    case 'kick':
      if (!precisaAlvo()) return;
      if (alvo === u) return json(res, 400, { error: 'Você não pode expulsar a si mesmo' });
      console.log(`! ${u.name} expulsou ${alvo.name}`);
      for (const x of mesmaPessoa(alvo)) expulsar(x, { by: u.name, reason: motivo, banned: false });
      return json(res, 200, { ok: true });

    case 'ban': {
      if (!precisaAlvo()) return;
      if (alvo === u) return json(res, 400, { error: 'Você não pode banir a si mesmo' });
      const soAparelho = !alvo.ip || ipCompartilhado(alvo);
      data.bans.push({
        id: crypto.randomBytes(6).toString('hex'),
        name: alvo.name,
        ip: soAparelho ? null : alvo.ip,
        device: alvo.device || null,
        pid: alvo.pid || null,
        reason: motivo,
        by: u.name,
        ts: Date.now(),
      });
      salvar();
      console.log(`! ${u.name} baniu ${alvo.name}`);
      for (const x of mesmaPessoa(alvo)) expulsar(x, { by: u.name, reason: motivo, banned: true });
      if (alvo.pid) avisarPerfil(alvo.pid);
      return json(res, 200, { ok: true, soAparelho });
    }

    case 'unban': {
      const ban = data.bans.find((b) => b.id === body.id);
      if (!ban) return json(res, 404, { error: 'Banimento não encontrado' });
      data.bans = data.bans.filter((b) => b !== ban);
      salvar();
      if (ban.pid) avisarPerfil(ban.pid); // volta para a lista de offline
      return json(res, 200, { ok: true });
    }

    case 'mute': {
      if (!precisaAlvo()) return;
      if (alvo === u) return json(res, 400, { error: 'Você não pode silenciar a si mesmo' });
      const minutos = Number(body.minutes);
      const until = minutos > 0 ? Date.now() + Math.min(minutos, 60 * 24 * 365) * 60e3 : Date.now() + 10 * 365 * 864e5;
      data.mutes = data.mutes.filter((m) => !((m.device && m.device === alvo.device) || (m.ip && m.ip === alvo.ip) || (m.pid && m.pid === alvo.pid)));
      data.mutes.push({ ip: ipCompartilhado(alvo) ? null : alvo.ip, device: alvo.device || null, pid: alvo.pid || null, name: alvo.name, until });
      salvar();
      enviar(alvo, { type: 'muted', until, by: u.name });
      broadcastPresenca(); // os outros param de ouvir a voz de quem foi silenciado
      // quando o silêncio acaba sozinho, avisa todo mundo para voltarem a ouvir
      if (until - Date.now() < 2 ** 31 - 1) setTimeout(broadcastPresenca, until - Date.now() + 500).unref();
      return json(res, 200, { ok: true, until });
    }

    case 'unmute': {
      if (!precisaAlvo()) return;
      data.mutes = data.mutes.filter((m) => !((m.device && m.device === alvo.device) || (m.ip && m.ip === alvo.ip) || (m.pid && m.pid === alvo.pid)));
      salvar();
      enviar(alvo, { type: 'muted', until: 0, by: u.name });
      broadcastPresenca();
      return json(res, 200, { ok: true });
    }

    case 'stop-stream':
    case 'remove-sala':
      if (!precisaAlvo()) return;
      alvo.live = false;
      if (body.action === 'remove-sala') alvo.sala = null;
      enviar(alvo, { type: 'force', what: body.action === 'remove-sala' ? 'leave' : 'stop', by: u.name });
      broadcastPresenca();
      return json(res, 200, { ok: true });

    case 'toggle-admin':
      if (!precisaAlvo()) return;
      if (alvo === u) return json(res, 400, { error: 'Para deixar de ser admin, use "Sair do modo admin"' });
      alvo.admin = !alvo.admin;
      if (!alvo.admin && alvo.pid && EVENTOS.dados.usando[alvo.pid]) {
        // tirou o admin de alguém: os kits que ele usava "de admin" saem do miniperfil
        const us = EVENTOS.dados.usando[alvo.pid];
        let mudou = false;
        for (const k of PECAS_PREMIO) if (kitDeAdmin(us[k])) { us[k] = null; mudou = true; }
        if (mudou) { EVENTOS.sujo = true; EVENTOS.gravar(); broadcastConfig(); }
      }
      enviar(alvo, { type: 'role', admin: alvo.admin, by: u.name });
      broadcastPresenca();
      return json(res, 200, { ok: true, admin: alvo.admin });

    case 'rename-user': {
      if (!precisaAlvo()) return;
      const nome = limparNome(body.name, 32);
      if (!nome) return json(res, 400, { error: 'Nome inválido' });
      if (alvo.pid) {
        const r = mudarPerfil(alvo.pid, { nome }, u.name);
        if (r.erro) return json(res, r.status, { error: r.erro });
        for (const x of users.values()) if (x.pid === alvo.pid) enviar(x, { type: 'renamed', name: nome, by: u.name });
        return json(res, 200, { ok: true });
      }
      alvo.name = nome;
      enviar(alvo, { type: 'renamed', name: nome, by: u.name });
      broadcastPresenca();
      return json(res, 200, { ok: true });
    }

    case 'clear': {
      const c = canal(body.channel);
      if (!c) return json(res, 404, { error: 'Canal não existe' });
      esvaziarCanal(c.id);
      broadcast({ type: 'clear', channel: c.id, by: u.name });
      return json(res, 200, { ok: true });
    }

    case 'announce': {
      const text = String(body.text || '').trim().slice(0, 500);
      if (!text) return json(res, 400, { error: 'Escreva o aviso' });
      broadcast({ type: 'announce', text, by: u.name, ts: Date.now() });
      return json(res, 200, { ok: true });
    }

    case 'settings': {
      if (body.serverName !== undefined) {
        const nome = limparNome(body.serverName, 40);
        if (!nome) return json(res, 400, { error: 'Nome inválido' });
        data.settings.serverName = nome;
      }
      if (body.senha !== undefined) {
        const s = String(body.senha || '').trim();
        data.settings.senhaHash = s ? hashSenha(s.slice(0, 100)) : null;
      }
      if (body.locked !== undefined) data.settings.locked = !!body.locked;
      if (body.aprovarNovos !== undefined) data.settings.aprovarNovos = !!body.aprovarNovos;
      if (body.festa !== undefined) {
        if (body.festa && !FESTAS.has(body.festa)) return json(res, 400, { error: 'Data comemorativa desconhecida' });
        data.settings.festa = body.festa || null;
      }
      salvar();
      broadcastConfig();
      return json(res, 200, { ok: true, settings: visaoAdmin().settings });
    }

    case 'admin-password': {
      if (ADMIN_ENV_HASH) return json(res, 400, { error: 'A senha de admin está definida na variável ADMIN_SENHA da hospedagem. Troque por lá.' });
      const s = String(body.senha || '').trim();
      if (s.length < 6) return json(res, 400, { error: 'Use pelo menos 6 caracteres' });
      data.settings.adminHash = hashSenha(s.slice(0, 100));
      delete data.settings.adminGerada;
      data.lembretes = []; // senha nova: os aparelhos lembrados com a antiga deixam de valer
      salvar();
      return json(res, 200, { ok: true, lembrete: criarLembrete(u, req) });
    }

    default:
      return json(res, 400, { error: 'ação desconhecida' });
  }
}

// ---------- Rotas da API ----------
// ---------- Imagens do chat passam pelo servidor ----------
// Assim o site de onde a imagem vem nunca vê o IP de quem está no chat
// (um link de "capturador de IP" postado no chat não pega ninguém).
const IMG_MAX_BYTES = 8 * 1024 * 1024;
const IMG_TIPOS = new Set(['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/avif']);
let imgEmAndamento = 0;

function ipPrivado(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31)
      || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || (a === 198 && (b === 18 || b === 19));
  }
  const x = ip.toLowerCase();
  const v4 = x.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (v4) return ipPrivado(v4[1]);
  return x === '::' || x === '::1' || /^f[cd]/.test(x) || /^fe[89ab]/.test(x) || x.startsWith('ff');
}

// Só https, porta padrão e endereços públicos (o servidor não vira ponte para a rede interna)
async function enderecoPublico(u) {
  if (u.protocol !== 'https:' || u.username || u.password || (u.port && u.port !== '443')) return false;
  const host = u.hostname.replace(/^\[|\]$/g, '');
  if (net.isIP(host)) return !ipPrivado(host);
  if (!host.includes('.') || /(^|\.)(localhost|local|internal|lan|home)$/i.test(host)) return false;
  try {
    const ips = await dns.lookup(host, { all: true, verbatim: true });
    return ips.length > 0 && ips.every((e) => !ipPrivado(e.address));
  } catch {
    return false;
  }
}

async function proxyImagem(req, res, url) {
  const u = usuarioDoToken(url.searchParams.get('t'));
  if (!u || u.kicked) return json(res, 401, { error: 'sessão expirada' });
  const agora = Date.now();
  if (!u.img || agora - u.img.inicio > 60000) u.img = { inicio: agora, n: 0 };
  if (++u.img.n > 120 || imgEmAndamento >= 12) return json(res, 429, { error: 'muitas imagens, tente já já' });
  let alvo;
  try {
    alvo = new URL(String(url.searchParams.get('u') || ''));
  } catch {
    return json(res, 400, { error: 'endereço inválido' });
  }
  imgEmAndamento++;
  const ctrl = new AbortController();
  const prazo = setTimeout(() => ctrl.abort(), 10000);
  res.on('close', () => ctrl.abort());
  try {
    let r = null;
    for (let saltos = 0; saltos < 4; saltos++) {
      if (!(await enderecoPublico(alvo))) return json(res, 403, { error: 'endereço não permitido' });
      r = await fetch(alvo, {
        redirect: 'manual',
        signal: ctrl.signal,
        headers: { 'User-Agent': 'CarasETelas/1.0 (imagens do chat)', Accept: 'image/avif,image/webp,image/png,image/jpeg,image/gif;q=0.9' },
      });
      if (![301, 302, 303, 307, 308].includes(r.status)) break;
      const prox = r.headers.get('location');
      if (!prox) break;
      alvo = new URL(prox, alvo);
      r = null;
    }
    if (!r || !r.ok) return json(res, 404, { error: 'imagem não encontrada' });
    const tipo = String(r.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (!IMG_TIPOS.has(tipo)) return json(res, 415, { error: 'não é uma imagem' });
    if (Number(r.headers.get('content-length') || 0) > IMG_MAX_BYTES) return json(res, 413, { error: 'imagem grande demais' });
    res.writeHead(200, {
      'Content-Type': tipo,
      'Cache-Control': 'private, max-age=86400',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
      'Content-Disposition': 'inline',
      'Referrer-Policy': 'no-referrer',
    });
    let total = 0;
    for await (const pedaco of r.body) {
      total += pedaco.length;
      if (total > IMG_MAX_BYTES) {
        ctrl.abort();
        return res.destroy();
      }
      if (!res.write(pedaco)) await new Promise((ok) => res.once('drain', ok));
    }
    res.end();
  } catch {
    if (!res.headersSent) json(res, 502, { error: 'não consegui buscar a imagem' });
    else res.destroy();
  } finally {
    clearTimeout(prazo);
    imgEmAndamento--;
  }
}

// ---------- Prévia de links ----------
// O servidor abre a página (o site de fora vê o Render, nunca quem está no chat), lê só o começo dela
// e tira o título, a descrição e a imagem. Fica guardado na memória por 6 h (nada vai para o Upstash).
const PREVIAS = new Map(); // url -> { em, dados }
const PREVIAS_INDO = new Map(); // url -> promessa (a mesma página pedida por vários ao mesmo tempo)
let previasEmAndamento = 0;
const desfazerEntidades = (t) => String(t || '')
  .replace(/&#(\d+);/g, (_, n) => { try { return String.fromCodePoint(Number(n)); } catch { return ''; } })
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => { try { return String.fromCodePoint(parseInt(n, 16)); } catch { return ''; } })
  .replace(/&(amp|lt|gt|quot|apos|nbsp);/g, (_, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' })[e]);
const limparTexto = (t, max) => desfazerEntidades(t).replace(/\s+/g, ' ').trim().slice(0, max);
async function buscarComCuidado(alvo, { aceitar, max, prazoMs }) {
  const ctrl = new AbortController();
  const prazo = setTimeout(() => ctrl.abort(), prazoMs);
  try {
    let r = null;
    for (let saltos = 0; saltos < 4; saltos++) {
      if (!(await enderecoPublico(alvo))) return null;
      r = await fetch(alvo, { redirect: 'manual', signal: ctrl.signal, headers: { 'User-Agent': 'CarasETelas/1.0 (previa de links)', Accept: aceitar, 'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.6' } });
      if (![301, 302, 303, 307, 308].includes(r.status)) break;
      const prox = r.headers.get('location');
      if (!prox) return null;
      alvo = new URL(prox, alvo);
      r = null;
    }
    if (!r || !r.ok) return null;
    const tipo = String(r.headers.get('content-type') || '');
    const partes = [];
    let total = 0;
    for await (const pedaco of r.body) {
      partes.push(pedaco);
      total += pedaco.length;
      if (total >= max) { ctrl.abort(); break; }
    }
    return { url: alvo, tipo, corpo: Buffer.concat(partes).subarray(0, max) };
  } catch {
    return null;
  } finally {
    clearTimeout(prazo);
  }
}
async function montarPrevia(endereco) {
  const alvo = new URL(endereco);
  const host = alvo.hostname.replace(/^www\.|^m\./, '');
  // YouTube: o oEmbed oficial é mais confiável que a página
  if (/^(youtube\.com|youtu\.be|music\.youtube\.com)$/.test(host)) {
    const r = await buscarComCuidado(new URL(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(alvo.href)}`), { aceitar: 'application/json', max: 64 * 1024, prazoMs: 6000 });
    if (r) {
      try {
        const j = JSON.parse(r.corpo.toString('utf8'));
        const img = /^https:\/\/i\.ytimg\.com\//.test(j.thumbnail_url || '') ? j.thumbnail_url : '';
        return { site: 'YouTube', titulo: limparTexto(j.title, 140), descricao: limparTexto(j.author_name, 120), imagem: img, video: true };
      } catch { /* cai para a página */ }
    }
  }
  const r = await buscarComCuidado(alvo, { aceitar: 'text/html,application/xhtml+xml;q=0.9', max: 400 * 1024, prazoMs: 6000 });
  if (!r || !/text\/html|xhtml/i.test(r.tipo)) return null;
  const charset = (/charset=([\w-]+)/i.exec(r.tipo) || /<meta[^>]+charset=["']?([\w-]+)/i.exec(r.corpo.toString('latin1')) || [])[1] || 'utf-8';
  let html;
  try { html = new TextDecoder(charset.toLowerCase()).decode(r.corpo); } catch { html = r.corpo.toString('utf8'); }
  const cab = html.slice(0, 300 * 1024);
  const meta = {};
  for (const m of cab.matchAll(/<meta\b[^>]*>/gi)) {
    const tag = m[0];
    const chave = (/(?:property|name|itemprop)\s*=\s*["']([^"']+)["']/i.exec(tag) || [])[1];
    const valor = (/content\s*=\s*"([^"]*)"/i.exec(tag) || /content\s*=\s*'([^']*)'/i.exec(tag) || [])[1];
    if (chave && valor !== undefined && !meta[chave.toLowerCase()]) meta[chave.toLowerCase()] = valor;
  }
  const titulo = limparTexto(meta['og:title'] || meta['twitter:title'] || (/<title[^>]*>([\s\S]*?)<\/title>/i.exec(cab) || [])[1], 140);
  if (!titulo) return null;
  let imagem = '';
  try {
    const i = meta['og:image:secure_url'] || meta['og:image'] || meta['twitter:image'] || meta['twitter:image:src'];
    if (i) { const u = new URL(desfazerEntidades(i), r.url); if (/^https?:$/.test(u.protocol) && u.href.length < 1000) imagem = u.href; }
  } catch { /* sem imagem */ }
  return {
    site: limparTexto(meta['og:site_name'] || r.url.hostname.replace(/^www\./, ''), 60),
    titulo,
    descricao: limparTexto(meta['og:description'] || meta['twitter:description'] || meta.description, 220),
    imagem,
  };
}
async function previaDe(endereco) {
  const c = PREVIAS.get(endereco);
  if (c && Date.now() - c.em < 6 * 3600e3) return c.dados;
  if (PREVIAS_INDO.has(endereco)) return PREVIAS_INDO.get(endereco);
  if (previasEmAndamento >= 6) { const e = new Error('ocupado'); e.status = 429; throw e; }
  previasEmAndamento++;
  const p = montarPrevia(endereco).catch(() => null).then((dados) => {
    PREVIAS.set(endereco, { em: Date.now(), dados });
    if (PREVIAS.size > 600) PREVIAS.delete(PREVIAS.keys().next().value);
    return dados;
  }).finally(() => { previasEmAndamento--; PREVIAS_INDO.delete(endereco); });
  PREVIAS_INDO.set(endereco, p);
  return p;
}

// ---------- GIFs (GIPHY) ----------
// A chave fica na variável GIPHY_CHAVE do Render (nunca vai para a página). A chave grátis do GIPHY
// aceita 100 buscas por hora: as buscas repetidas ficam guardadas 15 min e o servidor para antes do
// limite. As imagens vêm pelo /api/img, como as do chat (o GIPHY não vê o IP de ninguém).
const GIPHY_CHAVE = (process.env.GIPHY_CHAVE || '').trim();
const GIPHY_URL = (process.env.GIPHY_URL || 'https://api.giphy.com').replace(/\/+$/, '');
const GIFS = { cache: new Map(), hora: 0, usadas: 0 };
const urlDoGiphy = (u) => { try { const x = new URL(u); return x.protocol === 'https:' && /(^|\.)giphy\.com$/i.test(x.hostname) ? x.href : ''; } catch { return ''; } };
async function buscarGifs(q, pagina) {
  const chave = `${q.toLowerCase()}|${pagina}`;
  const c = GIFS.cache.get(chave);
  if (c && Date.now() - c.em < 15 * 60e3) return c.lista;
  const agora = Date.now();
  if (agora - GIFS.hora > 3600e3) { GIFS.hora = agora; GIFS.usadas = 0; }
  if (GIFS.usadas >= 95) {
    const e = new Error(`O limite de buscas de GIF desta hora acabou. Tente de novo em ${Math.ceil((GIFS.hora + 3600e3 - agora) / 60e3)} min.`);
    e.status = 429; throw e;
  }
  GIFS.usadas++;
  const params = new URLSearchParams({ api_key: GIPHY_CHAVE, limit: '24', offset: String(pagina * 24), rating: 'pg-13', bundle: 'messaging_non_clips' });
  if (q) { params.set('q', q); params.set('lang', 'pt'); }
  const r = await fetch(`${GIPHY_URL}/v1/gifs/${q ? 'search' : 'trending'}?${params}`, { signal: AbortSignal.timeout(8000) });
  if (!r.ok) {
    const e = new Error(r.status === 401 || r.status === 403 ? 'A chave do GIPHY foi recusada. Confira a variável GIPHY_CHAVE no Render.' : r.status === 429 ? 'O GIPHY pediu uma pausa. Tente daqui a pouco.' : 'O GIPHY não respondeu. Tente de novo.');
    e.status = 502; throw e;
  }
  const j = await r.json();
  const lista = (Array.isArray(j.data) ? j.data : []).map((g) => {
    const im = g.images || {};
    const previa = urlDoGiphy(im.fixed_width_small?.webp || im.fixed_width_small?.url || im.fixed_width?.url || '');
    const url = urlDoGiphy(im.fixed_height?.url || im.downsized?.url || '');
    return previa && url ? { id: String(g.id || '').slice(0, 40), titulo: String(g.title || '').slice(0, 80), previa, url,
      w: Number(im.fixed_width_small?.width) || 100, h: Number(im.fixed_width_small?.height) || 100 } : null;
  }).filter(Boolean);
  GIFS.cache.set(chave, { em: Date.now(), lista });
  if (GIFS.cache.size > 300) GIFS.cache.delete(GIFS.cache.keys().next().value);
  return lista;
}

// ---------- Backup (só admin): tudo num arquivo, e restaurar a partir dele ----------
// Vai junto: canais, perfis, configurações, banimentos, todas as mensagens (com as "lápides" das
// apagadas, para as posições não mudarem) e os sons de entrada. O arquivo tem os resumos das senhas
// e das chaves dos aparelhos: deve ficar guardado só com o admin.
const BACKUP_FORMATO = 'caras-e-telas-backup';
const BACKUP_MAX = 60 * 1024 * 1024;
async function esperarGravacoes(ms = 15000) {
  const ate = Date.now() + ms;
  while ((MSGS.fila.length || MSGS.rodando) && Date.now() < ate) await new Promise((ok) => setTimeout(ok, 200));
}
async function todasAsMensagens(ch) {
  if (!USA_UPSTASH) return (MSGS.arquivo[ch] || []).map((x) => x || { apagada: true });
  const total = Number(await upstash(['LLEN', chaveMsgs(ch)])) || 0;
  const out = [];
  for (let ini = 0; ini < total; ini += 1000) {
    const itens = await upstash(['LRANGE', chaveMsgs(ch), String(ini), String(Math.min(total, ini + 1000) - 1)]);
    for (const x of itens || []) { try { out.push(descompactar(JSON.parse(x), ch)); } catch { out.push({ apagada: true }); } }
  }
  return out;
}
async function lerSomGuardado(pid) {
  const raw = USA_UPSTASH ? await upstash(['GET', `${CHAVE_UPSTASH}:som:${pid}`]) : (await arquivoDeSons())[pid];
  const x = typeof raw === 'string' ? JSON.parse(raw) : raw;
  return x?.b64 ? x : null;
}
async function montarBackup() {
  await esperarGravacoes();
  const mensagens = {};
  for (const c of data.channels) mensagens[c.id] = await todasAsMensagens(c.id);
  const sons = {};
  for (const [pid, p] of Object.entries(data.perfis)) {
    if (!p.som) continue;
    try { const x = await lerSomGuardado(pid); if (x) sons[pid] = x; } catch { /* sem esse som, o resto vai */ }
  }
  const imagens = {}; // avatar e faixa de cada um
  for (const [pid, p] of Object.entries(data.perfis)) {
    for (const t of Object.keys(IMG_LIMITES)) {
      if (!p.estilo?.[t]) continue;
      try {
        const raw = USA_UPSTASH ? await upstash(['GET', chaveImg(pid, t)]) : (await arquivoDeImagens())[`${pid}:${t}`];
        const x = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (x?.b64) (imagens[pid] ||= {})[t] = x;
      } catch { /* sem essa imagem, o resto vai */ }
    }
  }
  const { messages, dms, ...dados } = data; // as conversas privadas não vão para o backup
  let tamanhoImagens = 0;
  for (const tipos of Object.values(imagens)) for (const x of Object.values(tipos)) tamanhoImagens += x.b64.length;
  const tamanhoResto = JSON.stringify({ dados, mensagens, sons }).length;
  // o backup precisa caber na restauração (60 MB): se não couber, as fotos e GIFs de perfil ficam de fora
  const semImagens = tamanhoResto + tamanhoImagens > BACKUP_MAX - 2 * 1024 * 1024;
  const arquivo = { desloc: { ...ARQ.desloc }, ger: { ...ARQ.ger } };
  return { formato: BACKUP_FORMATO, versao: 1, criado: Date.now(), dados, mensagens, sons, imagens: semImagens ? {} : imagens, arquivo, ...(EVENTOS.ok ? { eventos: EVENTOS.dados } : {}), ...(semImagens ? { imagensFora: true } : {}) };
}
async function restaurarBackup(b) {
  if (!b || b.formato !== BACKUP_FORMATO || !b.dados || typeof b.dados !== 'object' || !b.mensagens || typeof b.mensagens !== 'object') {
    throw new Error('Esse arquivo não é um backup do Caras E Telas.');
  }
  const canais = (Array.isArray(b.dados.channels) ? b.dados.channels : [])
    .filter((c) => c && typeof c.id === 'string' && c.id.length <= 64 && typeof c.name === 'string' && (c.type === 'sala' || c.type === 'text'));
  if (!canais.length) throw new Error('O backup não tem nenhum canal.');
  if (!podeSalvar || !MSGS.ok) throw new Error('O banco não foi lido direito quando o servidor ligou. Reinicie o serviço antes de restaurar.');
  await esperarGravacoes();
  // mensagens: cada canal (os de agora e os do backup) fica igual ao backup
  const ids = new Set([...data.channels.map((c) => c.id), ...canais.map((c) => c.id)]);
  for (const ch of ids) {
    const lista = (Array.isArray(b.mensagens[ch]) ? b.mensagens[ch] : [])
      .map((x) => (x && typeof x === 'object' && !Array.isArray(x) ? { ...x, ch } : { apagada: true, ch }));
    if (USA_UPSTASH) {
      await upstash(['DEL', chaveMsgs(ch)]);
      for (let i = 0; i < lista.length; i += 200) await upstash(['RPUSH', chaveMsgs(ch), ...lista.slice(i, i + 200).map((x) => paraGuardar(x))]);
    } else MSGS.arquivo[ch] = lista;
  }
  // o que já estava no GitHub quando o backup foi feito continua contando (as posições batem)
  if (USA_UPSTASH) {
    const num = (v) => (Number.isInteger(v) && v >= 0 ? v : 0);
    const desl = b.arquivo && typeof b.arquivo.desloc === 'object' ? b.arquivo.desloc : {};
    const ger = b.arquivo && typeof b.arquivo.ger === 'object' ? b.arquivo.ger : {};
    const campos = [];
    for (const ch of ids) {
      if (num(desl[ch]) % ARQ_BLOCO === 0 && num(desl[ch]) > 0) campos.push(`d:${ch}`, String(num(desl[ch])));
      if (num(ger[ch])) campos.push(`g:${ch}`, String(num(ger[ch])));
    }
    await upstashVarios([['DEL', chaveArquivo], ...(campos.length ? [['HSET', chaveArquivo, ...campos]] : []), ...(ARQ.compacto ? [['HSET', chaveArquivo, 'compacto', '1']] : [])], 'multi-exec');
    ARQ.desloc = {};
    ARQ.ger = {};
    for (let i = 0; i < campos.length; i += 2) (campos[i].startsWith('d:') ? ARQ.desloc : ARQ.ger)[campos[i].slice(2)] = Number(campos[i + 1]);
    ARQ_CACHE.clear();
  }
  // sons de entrada: os de quem não está no backup saem
  const perfisNovos = b.dados.perfis && typeof b.dados.perfis === 'object' && !Array.isArray(b.dados.perfis) ? b.dados.perfis : {};
  const sons = b.sons && typeof b.sons === 'object' ? b.sons : {};
  for (const [pid, p] of Object.entries(data.perfis)) if (p.som && !sons[pid]) await gravarSomEntrada(pid, null).catch(() => {});
  // imagens do perfil: as de agora saem; as do backup voltam (se baterem com a versão do perfil)
  const imagens = b.imagens && typeof b.imagens === 'object' ? b.imagens : {};
  for (const [pid, p] of Object.entries(data.perfis)) {
    for (const t of Object.keys(IMG_LIMITES)) if (p.estilo?.[t]) await gravarImagemDoPerfil(pid, t, null).catch(() => {});
  }
  const perfis = {};
  for (const [pid, p] of Object.entries(perfisNovos)) {
    if (!/^[A-Za-z0-9_-]{4,64}$/.test(pid) || !p || typeof p !== 'object') continue;
    const x = sons[pid];
    const somOk = x && /^audio\/(webm|ogg)$/.test(x.tipo) && typeof x.b64 === 'string' && x.b64.length <= SOM_MAX_B64 && /^[A-Za-z0-9+/]+={0,2}$/.test(x.b64) && x.v === p.som;
    if (somOk) await gravarSomEntrada(pid, { tipo: x.tipo, b64: x.b64, v: x.v });
    perfis[pid] = somOk ? p : (({ som, somVol, ...resto }) => resto)(p);
    if (p.estilo && typeof p.estilo === 'object') {
      const est = limparEstilo(p.estilo, {});
      for (const t of Object.keys(IMG_LIMITES)) {
        const x = imagens[pid]?.[t];
        const ok = x && x.v === p.estilo[t] && typeof x.b64 === 'string' && /^[A-Za-z0-9+/]+={0,2}$/.test(x.b64)
          && x.b64.length <= Math.ceil(IMG_LIMITES[t] / 3) * 4 + 4 && tipoDaImagem(Buffer.from(x.b64, 'base64')) === x.tipo;
        if (ok) { await gravarImagemDoPerfil(pid, t, { tipo: x.tipo, b64: x.b64, v: x.v }); est[t] = x.v; }
      }
      perfis[pid] = { ...perfis[pid] };
      if (Object.keys(est).length) perfis[pid].estilo = est;
      else delete perfis[pid].estilo;
    }
  }
  SONS_CACHE.clear();
  IMGS_CACHE.clear();
  imgsCacheBytes = 0;
  // o resto dos dados
  const { messages, dms, ...resto } = b.dados;
  const dmsAgora = data.dms;
  Object.assign(data, { messages: {}, settings: { locked: false }, bans: [], mutes: [], lembretes: [], perfis: {}, nomesAntigos: {}, nomesLegados: [], fixadas: {} });
  aplicarDados({ ...resto, channels: canais, perfis, messages: {} });
  data.dms = dmsAgora; // as conversas privadas continuam como estavam
  // os eventos (bolões e prêmios) do backup, se ele tiver (os feitos antes dos eventos não têm)
  if (b.eventos && Array.isArray(b.eventos.lista) && EVENTOS.ok) {
    const lista = b.eventos.lista.filter((e) => e && typeof e.id === 'string' && Array.isArray(e.cats) && e.votos && typeof e.votos === 'object' && e.venc && typeof e.venc === 'object');
    const usando = b.eventos.usando && typeof b.eventos.usando === 'object' && !Array.isArray(b.eventos.usando) ? b.eventos.usando : {};
    EVENTOS.dados = { lista, usando, migrouTga: true };
    EVENTOS.sujo = true;
    await EVENTOS.gravar();
  }
  religarCanalDaTga();
  sujo = true;
  clearTimeout(saveTimer);
  await gravar();
  if (!USA_UPSTASH) { clearTimeout(MSGS.timerArquivo); await gravarArquivoDeMensagens(); }
  MSGS.recentes = {};
  MSGS.total = {};
  BUSCA.clear();
  await carregarMensagens();
  const n = Object.values(b.mensagens).reduce((t, l) => t + (Array.isArray(l) ? l.filter((m) => m && m.id && !m.apagada).length : 0), 0);
  return { canais: canais.length, perfis: Object.keys(perfis).length, mensagens: n };
}

async function api(req, res, url) {
  const rota = url.pathname.slice('/api/'.length);
  if ((req.method === 'GET' || req.method === 'HEAD') && rota === 'img') return proxyImagem(req, res, url);

  if (req.method === 'GET' && rota === 'config') return json(res, 200, configPublica());
  if (req.method === 'GET' && rota === 'events') return abrirEventos(req, res, url);
  if (req.method === 'GET' && rota === 'poll') return abrirPoll(req, res, url);
  if (req.method !== 'POST') return json(res, 405, { error: 'método não permitido' });

  if (rota === 'backup-restaurar') {
    // o arquivo pode ser grande: confere quem é (pelo cabeçalho) antes de receber
    const u = usuarioDoToken(req.headers['x-token']);
    if (!u || u.kicked || !u.admin) { req.resume(); return json(res, 403, { error: 'Só um admin pode restaurar um backup.' }); }
    if (limiteDe(u, 'limBackup', 3, 10 * 60e3)) { req.resume(); return json(res, 429, { error: 'Espere uns minutos antes de tentar de novo.' }); }
    let b;
    try { b = await lerCorpo(req, BACKUP_MAX); } catch (e) { return json(res, 400, { error: e.message === 'corpo grande demais' ? 'O arquivo passa de 60 MB.' : 'O arquivo está corrompido (não é um JSON válido).' }); }
    try {
      const r = await restaurarBackup(b);
      console.log(`! ${u.name} restaurou um backup (${r.canais} canais, ${r.perfis} perfis, ${r.mensagens} mensagens)`);
      setTimeout(() => broadcast({ type: 'recarregar', texto: 'Um admin restaurou um backup. Recarregando…' }), 300);
      return json(res, 200, { ok: true, ...r });
    } catch (e) {
      console.warn('Backup não restaurado:', e.message);
      return json(res, 400, { error: e.message });
    }
  }

  let body;
  try {
    body = await lerCorpo(req, rota === 'som-entrada' ? 260 * 1024 : rota === 'imagem-perfil' ? 4600 * 1024 : rota === 'evento-img' ? 420 * 1024 : MAX_BODY); // o som e as imagens vão inteiros no corpo
  } catch (e) {
    return json(res, 400, { error: e.message });
  }

  if (rota === 'join') {
    const ip = ipDe(req);
    if (bloqueado(ip)) return json(res, 429, { error: 'Muitas tentativas erradas. Espere uns minutos e tente de novo.' });
    const device = /^[a-z0-9]{8,40}$/i.test(body.device) ? body.device : '';
    let admin = false;
    let lembrar = false;
    let lembreteUsado = null;
    if (body.adminPassword) {
      if (!confereSenha(body.adminPassword, hashAdmin())) {
        falhou(ip);
        registrarRecusa(req, ip, limparNome(body.name, 32), 'senha de admin errada');
        return json(res, 403, { error: 'Senha de admin incorreta', campo: 'admin' });
      }
      admin = true;
      lembrar = body.lembrar !== false;
    } else if (body.lembrete) {
      // aparelho lembrado: entra como admin sem digitar a senha
      lembreteUsado = lembreteValido(body.lembrete);
      if (!lembreteUsado) {
        falhou(ip);
        registrarRecusa(req, ip, limparNome(body.name, 32), 'aparelho de admin esquecido');
        return json(res, 403, { error: 'Este aparelho não está mais lembrado como admin (a senha mudou ou ele foi esquecido). Digite a senha de admin, ou entre sem ser admin.', campo: 'lembrete' });
      }
      admin = true;
    }
    if (!admin) {
      if (!senhaSiteConfere(body.password)) {
        falhou(ip);
        registrarRecusa(req, ip, limparNome(body.name, 32), 'senha errada');
        return json(res, 403, { error: 'Senha incorreta', campo: 'senha' });
      }
      const ban = banDe(ip, device);
      if (ban) {
        registrarRecusa(req, ip, limparNome(body.name, 32), 'banido');
        return json(res, 403, { error: `Você foi banido deste servidor.${ban.reason ? ` Motivo: ${ban.reason}` : ''}`, banned: true });
      }
      if (data.settings.locked) {
        registrarRecusa(req, ip, limparNome(body.name, 32), 'servidor trancado');
        return json(res, 423, { error: 'O servidor está trancado agora. Peça para um admin destrancar.' });
      }
    }
    // Perfil: o aparelho guarda uma chave; com ela, a pessoa entra sempre com o mesmo nome
    let pid = null;
    let chaveNova = null;
    let chaveUsada = null;
    let nomeNovo = false;
    const pedido = body.perfil && typeof body.perfil === 'object' ? body.perfil : null;
    if (pedido && typeof pedido.id === 'string' && typeof pedido.chave === 'string') {
      const p = data.perfis[pedido.id];
      if (!p || !p.chaves.includes(resumoDe(pedido.chave))) {
        registrarRecusa(req, ip, limparNome(body.name, 32), 'aparelho esquecido');
        return json(res, 403, { error: 'Este aparelho não está mais ligado ao seu nome. Use um código de acesso (peça para um admin, ou gere num aparelho seu que ainda entra) ou escolha um nome novo.', campo: 'perfil' });
      }
      pid = pedido.id;
      chaveUsada = resumoDe(pedido.chave);
    } else if (body.pedido && typeof body.pedido === 'object' && typeof body.pedido.id === 'string' && !admin) {
      // nome novo esperando aprovação: a página pergunta de tempos em tempos
      limparPedidos();
      const ped = data.pedidos[body.pedido.id];
      if (!ped || ped.segredo !== resumoDe(String(body.pedido.segredo || ''))) {
        return json(res, 404, { error: 'Esse pedido não existe mais (foi recusado ou venceu). Escolha o nome de novo.', campo: 'pedido' });
      }
      if (ped.recusado || body.cancelar) {
        const recusado = !!ped.recusado && !body.cancelar;
        delete data.pedidos[body.pedido.id];
        if (recusado) {
          salvar();
          return json(res, 403, { error: `Um admin recusou o nome "${ped.nome}". Se você já tem um nome aqui, entre com ele (ou com um código de acesso).`, campo: 'pedido' });
        }
        salvar();
        for (const x of users.values()) if (x.admin && x.joined && !x.kicked) enviar(x, { type: 'pedidos', n: pedidosParaAdmin().length });
        return json(res, 200, { ok: true, cancelado: true });
      }
      if (!ped.aprovado) return json(res, 202, { pendente: { id: body.pedido.id, nome: ped.nome } });
      if (donoDoNome(ped.nome)) {
        delete data.pedidos[body.pedido.id];
        salvar();
        return json(res, 409, { error: `O nome "${ped.nome}" já foi pego por outra pessoa. Escolha outro.`, campo: 'pedido' });
      }
      delete data.pedidos[body.pedido.id];
      pid = crypto.randomBytes(6).toString('hex');
      chaveNova = crypto.randomBytes(24).toString('hex');
      nomeNovo = true;
      data.perfis[pid] = { nome: ped.nome, cor: ped.cor, criado: Date.now(), visto: 0, chaves: [], aparelhos: [] };
      const k = nomeNormal(ped.nome);
      if (data.nomesLegados.includes(k) && !data.nomesAntigos[k]) data.nomesAntigos[k] = pid;
    } else if (body.codigo) {
      const k = codigoNormal(body.codigo);
      const c = CODIGOS.get(k);
      if (!c || c.ate < Date.now() || !data.perfis[c.pid]) {
        falhou(ip);
        registrarRecusa(req, ip, '', 'código de acesso errado');
        return json(res, 403, { error: 'Código errado ou vencido. Gere outro (cada código vale 15 minutos).', campo: 'codigo' });
      }
      CODIGOS.delete(k);
      pid = c.pid;
      chaveNova = crypto.randomBytes(24).toString('hex');
    } else {
      const nome = limparNome(body.name, 32);
      if (!nome) return json(res, 400, { error: 'Escolha um apelido' });
      const dono = donoDoNome(nome);
      // o mesmo aparelho que criou o nome (página de antes desta versão, que não guardava a chave)
      if (dono && device && data.perfis[dono].aparelhos?.includes(device)) {
        pid = dono;
        chaveNova = crypto.randomBytes(24).toString('hex');
      } else if (dono) {
        registrarRecusa(req, ip, nome, 'nome de outra pessoa');
        return json(res, 409, { error: `O nome "${data.perfis[dono].nome}" já é de outra pessoa. Se é você entrando de outro aparelho, clique em "Já tenho um nome" e use um código de acesso.`, campo: 'nome' });
      } else if (Object.keys(data.perfis).length >= MAX_PERFIS) {
        return json(res, 507, { error: 'O servidor chegou ao limite de nomes. Peça para um admin.' });
      } else if (aprovarNovos() && !admin) {
        // nome novo: fica esperando um admin aprovar
        limparPedidos();
        const rede = redeDe(ip);
        const ja = pedidoDoNome(nome);
        if (ja && data.pedidos[ja].device !== device) return json(res, 409, { error: `O nome "${nome}" já está esperando aprovação. Escolha outro.`, campo: 'nome' });
        if (Object.keys(data.pedidos).length >= 30) return json(res, 429, { error: 'Tem muitos pedidos esperando. Tente mais tarde.' });
        if (Object.values(data.pedidos).filter((p) => p.rede === rede && !p.recusado).length >= 3) return json(res, 429, { error: 'Já tem pedidos demais desta internet esperando aprovação.' });
        for (const [id, p] of Object.entries(data.pedidos)) if (device && p.device === device) delete data.pedidos[id]; // um pedido por aparelho
        const id = crypto.randomBytes(6).toString('hex');
        const segredo = crypto.randomBytes(18).toString('hex');
        const ped = {
          nome, cor: /^#[0-9a-f]{6}$/i.test(body.color) ? body.color : CORES[Math.floor(Math.random() * CORES.length)],
          criado: Date.now(), segredo: resumoDe(segredo), rede, device, aparelho: aparelhoDe(req), aprovado: false,
        };
        data.pedidos[id] = ped;
        salvar();
        registrarRecusa(req, ip, nome, 'nome novo esperando aprovação');
        avisarPedido(ped);
        return json(res, 202, { pendente: { id, segredo, nome } });
      } else {
        pid = crypto.randomBytes(6).toString('hex');
        chaveNova = crypto.randomBytes(24).toString('hex');
        nomeNovo = true;
        data.perfis[pid] = { nome, cor: CORES[Math.floor(Math.random() * CORES.length)], criado: Date.now(), visto: 0, chaves: [], aparelhos: [] };
        // quem escolhe um nome que já aparecia nas mensagens de antes fica com elas
        const k = nomeNormal(nome);
        if (data.nomesLegados.includes(k) && !data.nomesAntigos[k]) data.nomesAntigos[k] = pid;
      }
    }
    const perfil = data.perfis[pid];
    if (!admin && banDe(null, null, pid)) {
      registrarRecusa(req, ip, perfil.nome, 'banido');
      return json(res, 403, { error: 'Você foi banido deste servidor.', banned: true });
    }
    if (chaveNova) {
      chaveUsada = resumoDe(chaveNova);
      perfil.chaves = [...perfil.chaves, chaveUsada].slice(-10);
    }
    if (device && !(perfil.aparelhos ||= []).includes(device)) perfil.aparelhos = [...perfil.aparelhos, device].slice(-10);
    const rede = redeDe(ip);
    if (!(perfil.redes ||= []).includes(rede)) perfil.redes = [...perfil.redes, rede].slice(-8);
    let mudouCor = false;
    if (/^#[0-9a-f]{6}$/i.test(body.color) && body.color !== perfil.cor) { perfil.cor = body.color; mudouCor = true; }
    perfil.visto = Date.now();
    if (perfil.oculto) { delete perfil.oculto; avisarPerfil(pid); }
    salvar();
    const name = perfil.nome;
    const color = perfil.cor;
    const u = {
      id: crypto.randomBytes(6).toString('hex'),
      token: crypto.randomBytes(24).toString('hex'),
      name,
      color,
      ip,
      device,
      pid,
      chave: chaveUsada,
      admin,
      kicked: null,
      sala: null,
      live: false,
      res: null,
      mode: 'sse',
      queue: [],
      poller: null,
      pollTimer: null,
      joined: false,
      removeTimer: null,
      lastTyping: 0,
    };
    users.set(u.id, u);
    tokens.set(u.token, u.id);
    registrarEntrada(u, req);
    // Se o navegador nunca abrir os eventos, some sozinho.
    armarRemocao(u, 30000);
    if (lembreteUsado) {
      lembreteUsado.usado = Date.now();
      lembreteUsado.nome = name;
      lembreteUsado.aparelho = aparelhoDe(req);
      salvar();
    }
    if (mudouCor) avisarPerfil(pid, { antes: perfil.nome });
    if (nomeNovo) {
      avisarPerfil(pid); // os outros já conhecem o nome novo
      boasVindas(pid);
    }
    // a senha do TURN já vai pronta na primeira mensagem (no máximo 3 s esperando a Cloudflare)
    if (turnLiberado()) await Promise.race([senhaTurnDe(pid).catch(() => {}), new Promise((ok) => setTimeout(ok, 3000))]);
    return json(res, 200, {
      id: u.id, token: u.token, admin,
      perfil: { id: pid, nome: perfil.nome, cor: perfil.cor, ...(chaveNova ? { chave: chaveNova } : {}) },
      ...(lembrar ? { lembrete: criarLembrete(u, req) } : {}),
      ...(lembreteUsado ? { lembreteId: lembreteUsado.id } : {}),
    });
  }

  // Daqui pra baixo precisa estar logado
  const u = usuarioDoToken(body.token);
  if (!u || u.kicked) return negar401(res, body.token);

  const soAdmin = () => {
    if (u.admin) return true;
    json(res, 403, { error: 'Só admins podem fazer isso' });
    return false;
  };

  switch (rota) {
    case 'msg': {
      const c = conversa(body.channel, u);
      const text = String(body.text || '').trim().slice(0, 2000);
      if (!c || !text) return json(res, 400, { error: 'mensagem inválida' });
      if (c.trancado && !u.admin) return json(res, 403, { error: 'Este canal está trancado: só admins mandam mensagens aqui.' });
      const ate = silencioDe(u);
      if (ate) return json(res, 403, { error: 'Você está silenciado por um admin', muted: ate });
      if (c && c.type === 'dm') {
        if (limiteDe(u, 'limDm', 20, 10e3)) return json(res, 429, { error: 'Calma, espere um pouco.' });
        try { await garantirDm(c.id); } catch { return json(res, 503, { error: 'Não consegui mandar agora. Tente de novo.' }); }
      }
      // respondendo a uma mensagem: guarda um resuminho dela (quem e o começo do texto)
      let resp = null;
      if (body.resp && typeof body.resp === 'object' && typeof body.resp.id === 'string') {
        const o = await acharMensagem(c.id, body.resp.id, Number(body.resp.pos)).catch(() => null);
        if (o) {
          const x = msgParaEnviar(o);
          resp = { id: x.id, pos: x.pos, ...(x.pid ? { pid: x.pid } : {}), ...(x.sistema ? { sistema: x.sistema, alvo: x.alvo } : {}), nome: x.name, texto: String(x.text || '').slice(0, 160) };
        }
      }
      const m = guardarMensagem({
        id: crypto.randomBytes(8).toString('hex'),
        ch: c.id,
        uid: u.id,
        ...(u.pid ? { pid: u.pid } : {}),
        name: u.name,
        color: u.color,
        admin: !!u.admin,
        text: converterMencoes(termoSemSpoiler(c, text)),
        ...(resp ? { resp } : {}),
        ts: Date.now(),
      });
      if (c.type === 'dm') {
        data.dms[c.id] = { a: c.a, b: c.b, ultima: m.ts, de: u.pid };
        salvar();
      }
      difundir(c, { type: 'msg', msg: m });
      return json(res, 200, { ok: true });
    }

    case 'termo': {
      // o Termo de hoje: seus palpites (com as cores), os rankings e as medalhas
      if (!u.pid) return json(res, 400, { error: 'Entre de novo para ter um nome guardado' });
      if (!TERMO.ok || !TERMO_RESPOSTAS.length) return json(res, 503, { error: 'O Termo está desligado agora.' });
      termoGirar();
      return json(res, 200, termoEstadoDe(u.pid));
    }

    case 'termo-palpite': {
      if (!u.pid) return json(res, 400, { error: 'Entre de novo para ter um nome guardado' });
      if (!TERMO.ok || !TERMO_RESPOSTAS.length) return json(res, 503, { error: 'O Termo está desligado agora.' });
      if (limiteDe(u, 'limTermo', 40, 60e3)) return json(res, 429, { error: 'Calma, espere um pouco.' });
      termoGirar();
      const d = TERMO.dados;
      if (body.dia && body.dia !== d.dia) return json(res, 409, { error: 'Virou o dia! Já tem palavra nova.', virou: true });
      const p = termoNorm(body.palpite);
      if (p.length !== 5) return json(res, 400, { error: 'A palavra precisa ter 5 letras.' });
      if (!TERMO_ACEITAS.has(p)) return json(res, 400, { error: 'Essa palavra não está no dicionário.', naoExiste: true });
      const j = (d.jogos[u.pid] ||= { p: [], fim: 0, t0: Date.now() });
      if (j.fim) return json(res, 409, { error: 'Você já jogou hoje. Volte amanhã!' });
      if (j.p.includes(p)) return json(res, 400, { error: 'Você já tentou essa palavra.' });
      j.p.push(p);
      const venceu = p === termoNorm(d.palavra);
      if (venceu || j.p.length >= TERMO_TENTATIVAS) termoTerminar(u, j, venceu);
      else TERMO.salvar(3000);
      return json(res, 200, termoEstadoDe(u.pid));
    }

    case 'bolao': {
      // um evento (bolão): categorias, votos (secretos no modo maioria até fechar), vencedores e prazo
      if (!EVENTOS.ok) return json(res, 503, { error: 'O bolão está fora do ar agora. Tente de novo daqui a pouco.' });
      const ev = eventoDoPedido(body);
      if (!ev || !canalDoEvento(ev)) return json(res, 404, { error: 'Esse bolão não existe mais.' });
      return json(res, 200, estadoDoEvento(ev, u.pid));
    }

    case 'bolao-voto': {
      // escolher (ou tirar) o seu palpite numa categoria; clicar de novo no mesmo tira o voto
      if (!EVENTOS.ok) return json(res, 503, { error: 'O bolão está fora do ar agora. Tente de novo daqui a pouco.' });
      const ev = eventoDoPedido(body);
      if (!ev || !canalDoEvento(ev)) return json(res, 404, { error: 'Esse bolão não existe mais.' });
      if (!u.pid) return json(res, 400, { error: 'Entre de novo para ter um nome guardado' });
      if (limiteDe(u, 'limBolao', 40, 10e3)) return json(res, 429, { error: 'Calma, espere um pouco.' });
      if (!eventoAberto(ev)) return json(res, 400, { error: 'A votação já fechou.' });
      const i = Number(body.cat);
      const cat = ev.cats[i];
      if (!Number.isInteger(i) || !cat) return json(res, 400, { error: 'Categoria inválida' });
      const op = body.op === null ? null : Number(body.op);
      if (op !== null && (!Number.isInteger(op) || !cat.op[op])) return json(res, 400, { error: 'Opção inválida' });
      const v = (ev.votos[u.pid] ||= {});
      if (op === null || v[i] === op) delete v[i];
      else v[i] = op;
      const agora = v[i] ?? null;
      if (!Object.keys(v).length) delete ev.votos[u.pid];
      EVENTOS.salvar(3000, false);
      if (votosSecretos(ev)) broadcast({ type: 'bolao-participantes', ev: ev.id, n: Object.keys(ev.votos).length });
      else broadcast({ type: 'bolao-voto', ev: ev.id, pid: u.pid, ...quemE(u.pid), cat: i, op: agora });
      return json(res, 200, { ok: true, op: agora });
    }

    case 'bolao-vencedor': {
      // só admin, só no modo "admin marca" e só depois que a votação fechou; op null desmarca
      if (!u.admin) return json(res, 403, { error: 'Só um admin pode marcar o vencedor' });
      if (!EVENTOS.ok) return json(res, 503, { error: 'O bolão está fora do ar agora. Tente de novo daqui a pouco.' });
      const ev = eventoDoPedido(body);
      if (!ev || !canalDoEvento(ev)) return json(res, 404, { error: 'Esse bolão não existe mais.' });
      if (ev.modo === 'maioria') return json(res, 400, { error: 'Neste bolão vence a opção mais votada: não tem vencedor para marcar.' });
      if (eventoAberto(ev)) return json(res, 400, { error: 'Feche a votação antes de marcar vencedores.' });
      const i = Number(body.cat);
      const cat = ev.cats[i];
      if (!Number.isInteger(i) || !cat) return json(res, 400, { error: 'Categoria inválida' });
      const op = body.op === null ? null : Number(body.op);
      if (op !== null && (!Number.isInteger(op) || !cat.op[op])) return json(res, 400, { error: 'Opção inválida' });
      const antes = ev.venc[i] ?? null;
      if (op === antes) return json(res, 200, { ok: true });
      if (op === null) delete ev.venc[i];
      else ev.venc[i] = op;
      EVENTOS.sujo = true;
      EVENTOS.gravar();
      broadcast({ type: 'bolao-venc', ev: ev.id, cat: i, op });
      if (op !== null) {
        const acertaram = Object.entries(ev.votos).filter(([, v]) => v[i] === op).map(([pid]) => pid);
        const img = ev.imgs?.[cat.op[op]];
        mensagemDoEvento(ev, { bolao: { ev: ev.id, cat: i, op, nome: cat.nome, vencedor: cat.op[op], pts: cat.pts, acertaram, troca: antes !== null, ...(img ? { img } : {}) } },
          `🏆 ${cat.nome}: ${cat.op[op]}${acertaram.length ? ` (acertaram: ${acertaram.map((p) => quemE(p).nome).join(', ')})` : ' (ninguém acertou)'}`);
      }
      return json(res, 200, { ok: true });
    }

    case 'bolao-premiar': {
      // só admin, com a votação fechada e algum vencedor: o 1º lugar ganha o kit do evento (para sempre).
      // Empate em pontos e acertos: responde com os empatados e o admin escolhe um (pid). pid null tira o prêmio.
      if (!u.admin) return json(res, 403, { error: 'Só um admin pode premiar' });
      if (!EVENTOS.ok) return json(res, 503, { error: 'O bolão está fora do ar agora. Tente de novo daqui a pouco.' });
      const ev = eventoDoPedido(body);
      if (!ev || !canalDoEvento(ev)) return json(res, 404, { error: 'Esse bolão não existe mais.' });
      const antes = ev.campeao?.pid || null;
      if (body.pid === null) {
        ev.campeao = null;
      } else {
        if (eventoAberto(ev)) return json(res, 400, { error: 'Feche a votação antes de premiar.' });
        const anunciadas = Object.keys(vencedoresDe(ev)).length;
        if (!anunciadas) return json(res, 400, { error: ev.modo === 'maioria' ? 'Ninguém votou.' : 'Marque os vencedores antes de premiar.' });
        const rk = rankingDoEvento(ev);
        if (!rk.length || !rk[0].pts) return json(res, 400, { error: 'Ninguém fez ponto ainda.' });
        const topo = rk.filter((x) => x.pts === rk[0].pts && x.ac === rk[0].ac);
        let escolhido = topo[0];
        if (topo.length > 1) {
          escolhido = topo.find((x) => x.pid === String(body.pid || ''));
          if (!escolhido) return json(res, 409, { error: 'Empate no 1º lugar', empate: topo.map((x) => ({ pid: x.pid, ...quemE(x.pid), pts: x.pts, ac: x.ac })) });
        }
        ev.campeao = { pid: escolhido.pid, pts: escolhido.pts, ac: escolhido.ac, de: anunciadas, ts: Date.now() };
        // o prêmio novo entra inteiro no lugar do que a pessoa usava (dá para trocar em Meus prêmios)
        EVENTOS.dados.usando[escolhido.pid] = { ...(EVENTOS.dados.usando[escolhido.pid] || {}), ...Object.fromEntries(PECAS_PREMIO.map((k) => [k, ev.id])) };
        const titulo = [ev.l1, ev.l2].filter(Boolean).join(' ');
        mensagemDoEvento(ev, { bolao: { ev: ev.id, campeao: escolhido.pid, pts: escolhido.pts, ac: escolhido.ac, de: anunciadas, titulo: ev.titulo, kit: ev.kit, l1: ev.l1, l2: ev.l2 } },
          `👑 ${ev.titulo}: ${quemE(escolhido.pid).nome} é o campeão, com ${escolhido.pts} pontos! Ganhou o título "${titulo}"`);
      }
      if (antes && antes !== ev.campeao?.pid) soltarPremio(antes, ev.id);
      EVENTOS.sujo = true;
      EVENTOS.gravar();
      broadcastConfig();
      return json(res, 200, { ok: true, campeao: ev.campeao });
    }

    case 'bolao-premio-mostrar': {
      // (páginas abertas antes dos eventos) o campeão da TGA liga e desliga as peças do prêmio
      if (!EVENTOS.ok) return json(res, 503, { error: 'O bolão está fora do ar agora. Tente de novo daqui a pouco.' });
      const ev = eventoPorId(EV_TGA);
      if (!u.pid || !ev || ev.campeao?.pid !== u.pid) return json(res, 403, { error: 'Só o campeão do bolão pode mudar isso' });
      const us = (EVENTOS.dados.usando[u.pid] ||= {});
      for (const k of PECAS_PREMIO) if (typeof body[k] === 'boolean') us[k] = body[k] ? EV_TGA : (us[k] === EV_TGA ? null : us[k] ?? null);
      EVENTOS.sujo = true;
      EVENTOS.gravar();
      broadcastConfig();
      return json(res, 200, { ok: true, mostrar: premioDaTga().mostrar });
    }

    case 'premio-usar': {
      // "Meus prêmios": o campeão escolhe a moldura, a borda e o título (de qualquer evento que ganhou,
      // ou nenhum) e, nos kits que deixam, as cores
      if (!EVENTOS.ok) return json(res, 503, { error: 'Os prêmios estão fora do ar agora. Tente de novo daqui a pouco.' });
      if (!u.pid) return json(res, 400, { error: 'Entre de novo para ter um nome guardado' });
      if (limiteDe(u, 'limPremio', 40, 10e3)) return json(res, 429, { error: 'Calma, espere um pouco.' });
      const d = EVENTOS.dados;
      const meus = d.lista.filter((e) => e.campeao?.pid === u.pid);
      const adm = !!u.admin; // admin usa qualquer kit, mesmo sem ter ganhado
      if (!meus.length && !adm) return json(res, 403, { error: 'Você ainda não ganhou nenhum prêmio.' });
      const atual = { ...Object.fromEntries(PECAS_PREMIO.map((k) => [k, null])), ...(d.usando[u.pid] || {}) };
      for (const k of PECAS_PREMIO) {
        if (!(k in body)) continue;
        if (body[k] === null) atual[k] = null;
        else if (meus.some((e) => e.id === body[k]) || (adm && kitDeAdmin(body[k]))) atual[k] = body[k];
        else return json(res, 400, { error: 'Esse prêmio não é seu.' });
      }
      if (body.texto !== undefined) {
        if (!adm) return json(res, 403, { error: 'Só um admin escreve o próprio título.' });
        const l1 = limparNome(body.texto?.l1, EV_LINHA);
        const l2 = limparNome(body.texto?.l2, EV_LINHA);
        if (!l2) return json(res, 400, { error: 'Escreva pelo menos a linha de baixo do título.' });
        atual.texto = { l1, l2 };
      }
      if (kitDeAdmin(atual.titulo) && !atual.texto?.l2) atual.texto = { l1: '', l2: 'Admin' };
      if (body.cores && typeof body.cores === 'object' && !Array.isArray(body.cores)) {
        const cores = { ...(atual.cores || {}) };
        for (const [kit, cs] of Object.entries(body.cores)) {
          const k = kitPremio(kit);
          if (!k?.cores || !(adm || meus.some((e) => e.kit === kit))) return json(res, 400, { error: 'Esse kit não troca de cor.' });
          if (cs === null) { delete cores[kit]; continue; } // volta às cores da arte
          if (!Array.isArray(cs) || cs.length !== k.cores.length || !cs.every((c) => COR_HEX.test(String(c)))) return json(res, 400, { error: 'Cor inválida' });
          cores[kit] = cs.map((c) => String(c).toLowerCase());
        }
        if (Object.keys(cores).length) atual.cores = cores;
        else delete atual.cores;
      }
      d.usando[u.pid] = atual;
      EVENTOS.sujo = true;
      EVENTOS.gravar();
      broadcastConfig();
      return json(res, 200, { ok: true, usando: atual });
    }

    case 'evento-img': {
      // imagem de uma opção do evento (admin): a página já manda reduzida, em WebP ou JPEG
      if (!soAdmin()) return;
      if (limiteDe(u, 'limEvImg', 80, 60e3)) return json(res, 429, { error: 'Imagens demais de uma vez. Espere um minuto.' });
      const img = bytesDaImagem(body.dados, 300 * 1024);
      if (!img || img.tipo === 'image/gif') return json(res, 413, { error: 'Use uma imagem JPG, PNG ou WebP.' });
      const id = crypto.randomBytes(6).toString('hex');
      await gravarImagemDoPerfil('ev', id, { tipo: img.tipo, b64: img.b64, v: id });
      return json(res, 200, { id });
    }

    case 'bolao-prazo': {
      // só admin: fechar a votação agora (min 0), reabrir (min -1: volta para o horário programado
      // ou, se ele já passou, fica aberta sem horário até um admin fechar) ou mais N minutos
      if (!u.admin) return json(res, 403, { error: 'Só um admin pode mudar o prazo' });
      if (!EVENTOS.ok) return json(res, 503, { error: 'O bolão está fora do ar agora. Tente de novo daqui a pouco.' });
      const ev = eventoDoPedido(body);
      if (!ev || !canalDoEvento(ev)) return json(res, 404, { error: 'Esse bolão não existe mais.' });
      const min = Number(body.min);
      if (!Number.isFinite(min) || min < -1 || min > 24 * 60) return json(res, 400, { error: 'Prazo inválido' });
      if (min !== 0 && ev.campeao) return json(res, 400, { error: 'Já tem campeão: não dá para reabrir.' });
      if (min !== 0 && ev.modo !== 'maioria' && Object.keys(ev.venc).length) return json(res, 400, { error: 'Já tem vencedor marcado: não dá para reabrir.' });
      if (min === -1) ev.fecha = ev.programado > Date.now() ? ev.programado : BOLAO_SEM_PRAZO;
      else ev.fecha = Date.now() + Math.round(min) * 60e3;
      if (eventoAberto(ev)) ev.anunciado = false;
      EVENTOS.sujo = true;
      EVENTOS.gravar();
      broadcast({ type: 'bolao-prazo', ev: ev.id, fecha: ev.fecha, agora: Date.now() });
      anunciarResultados(); // modo maioria fechado agora: o resultado sai na hora
      return json(res, 200, { ok: true, fecha: ev.fecha });
    }

    case 'enquete': {
      // enquete: uma mensagem com opções; os votos ficam nela (pelo perfil de quem votou)
      const c = canal(body.channel);
      if (!c) return json(res, 404, { error: 'Canal não existe' });
      if (c.trancado && !u.admin) return json(res, 403, { error: 'Este canal está trancado: só admins mandam mensagens aqui.' });
      if (!u.pid) return json(res, 400, { error: 'Entre de novo para ter um nome guardado' });
      const ate = silencioDe(u);
      if (ate) return json(res, 403, { error: 'Você está silenciado por um admin', muted: ate });
      if (limiteDe(u, 'limEnquete', 4, 60e3)) return json(res, 429, { error: 'Calma, espere um pouco para criar outra.' });
      const pergunta = String(body.pergunta || '').replace(/\s+/g, ' ').trim().slice(0, 200);
      const vistas = new Set();
      const opcoes = (Array.isArray(body.opcoes) ? body.opcoes : [])
        .map((x) => String(x || '').replace(/\s+/g, ' ').trim().slice(0, 80))
        .filter((x) => x && !vistas.has(x.toLowerCase()) && vistas.add(x.toLowerCase()))
        .slice(0, 10);
      if (!pergunta) return json(res, 400, { error: 'Escreva a pergunta' });
      if (opcoes.length < 2) return json(res, 400, { error: 'Coloque pelo menos duas opções diferentes' });
      const m = guardarMensagem({
        id: crypto.randomBytes(8).toString('hex'),
        ch: c.id,
        uid: u.id,
        pid: u.pid,
        name: u.name,
        color: u.color,
        admin: !!u.admin,
        text: pergunta,
        enquete: { opcoes: opcoes.map((t) => ({ t, v: [] })), multipla: body.multipla === true },
        ts: Date.now(),
      });
      broadcast({ type: 'msg', msg: m });
      return json(res, 200, { ok: true });
    }

    case 'lance': {
      // alguém salvou um lance (os últimos 30 s) da sua transmissão: só avisa, o vídeo não passa por aqui
      if (limiteDe(u, 'limLance', 10, 60e3)) return json(res, 429, { error: 'Calma, espere um pouco.' });
      const alvo = users.get(String(body.alvo || ''));
      if (!alvo || alvo === u || !u.sala || alvo.sala !== u.sala || !alvo.live) return json(res, 200, { ok: true });
      enviar(alvo, { type: 'lance', nome: u.name });
      return json(res, 200, { ok: true });
    }

    case 'jogando': {
      // "jogando agora": o programa diz o jogo aberto (só de quem deixou mostrar); null = nenhum
      if (limiteDe(u, 'limJogo', 12, 60e3)) return json(res, 429, { error: 'Calma, espere um pouco.' });
      const nome = typeof body.nome === 'string' ? body.nome.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40) : '';
      const antes = u.jogo?.nome || '';
      if (nome !== antes) {
        u.jogo = nome ? { nome, desde: Date.now() } : null;
        broadcastPresenca();
      }
      return json(res, 200, { ok: true });
    }

    case 'dm-abrir': {
      // abre (ou começa) a conversa privada com alguém: devolve as mensagens mais recentes
      const com = String(body.pid || '');
      if (!u.pid) return json(res, 400, { error: 'Entre de novo para ter um nome guardado' });
      if (!/^[0-9a-f]{12}$/.test(com) || !data.perfis[com] || com === u.pid) return json(res, 404, { error: 'Pessoa não encontrada' });
      if (limiteDe(u, 'limDmAbrir', 40, 60e3)) return json(res, 429, { error: 'Calma, espere um pouco.' });
      const id = idDaDm(u.pid, com);
      try { await garantirDm(id); } catch { return json(res, 503, { error: 'Não consegui abrir a conversa agora. Tente de novo.' }); }
      const ult = (MSGS.recentes[id] || []).slice(-MSG_PAGINA);
      return json(res, 200, { id, com, mensagens: ult.map(msgParaEnviar), antigas: ult.length ? ult[0].pos : (MSGS.total[id] || 0) });
    }

    case 'gifs': {
      if (!GIPHY_CHAVE) return json(res, 503, { error: 'Os GIFs ainda não foram ligados: falta a variável GIPHY_CHAVE no Render (veja o LEIA-ME).' });
      if (limiteDe(u, 'limGif', 30, 60e3)) return json(res, 429, { error: 'Calma, espere um pouco.' });
      const q = String(body.q || '').replace(/\s+/g, ' ').trim().slice(0, 50);
      const pagina = Math.max(0, Math.min(4, Number(body.pagina) || 0));
      try {
        return json(res, 200, { gifs: await buscarGifs(q, pagina) });
      } catch (e) {
        return json(res, e.status || 502, { error: e.message || 'Não consegui buscar GIFs agora.' });
      }
    }

    case 'x1-desafiar': {
      const c = canal(body.channel);
      if (!c || !c.x1) return json(res, 404, { error: 'O X1 fica no canal X1 Otário?' });
      if (c.trancado && !u.admin) return json(res, 403, { error: 'Este canal está trancado: só admins mandam mensagens aqui.' });
      if (!u.pid) return json(res, 400, { error: 'Entre de novo para ter um nome guardado' });
      const ate = silencioDe(u);
      if (ate) return json(res, 403, { error: 'Você está silenciado por um admin', muted: ate });
      if (limiteDe(u, 'limX1', 6, 60e3)) return json(res, 429, { error: 'Calma, espere um pouco para desafiar de novo.' });
      const alvo = String(body.alvo || '');
      const jogada = String(body.jogada || '');
      if (!JOGADAS.includes(jogada)) return json(res, 400, { error: 'Escolha pedra, papel ou tesoura' });
      if (alvo === u.pid || !data.perfis[alvo]) return json(res, 400, { error: 'Escolha quem você quer desafiar' });
      const oponente = [...users.values()].find((x) => x.pid === alvo && x.joined && !x.kicked);
      if (!oponente) return json(res, 400, { error: `${data.perfis[alvo].nome} não está online agora.` });
      const abertos = [...X1_SEGREDOS.values()].filter((x) => x.desafiante === u.pid).length;
      if (abertos >= 3) return json(res, 400, { error: 'Você já tem 3 desafios abertos. Espere eles terminarem.' });
      const motivo = String(body.motivo || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
      const agora = Date.now();
      const m = guardarMensagem({
        id: crypto.randomBytes(8).toString('hex'),
        ch: c.id, uid: u.id, pid: u.pid, name: u.name, color: u.color, admin: !!u.admin,
        sistema: 'x1',
        x1: { a: u.pid, b: alvo, motivo, estado: 'pendente', rodadas: [], vencedor: null, prontos: { a: true, b: false }, criado: agora, atualizado: agora, figura: crypto.randomInt(3) },
        text: `X1: ${u.name} × ${data.perfis[alvo].nome}${motivo ? ` (${motivo})` : ''}`,
        ts: agora,
      });
      X1_SEGREDOS.set(m.id, { a: jogada, b: null, desafiante: u.pid, timer: null });
      x1Vigiar(c, m);
      broadcast({ type: 'msg', msg: m });
      return json(res, 200, { ok: true });
    }

    case 'x1-jogar':
    case 'x1-recusar':
    case 'x1-cancelar': {
      const c = canal(body.channel);
      if (!c || !c.x1) return json(res, 404, { error: 'Desafio não encontrado' });
      if (limiteDe(u, 'limX1Jogo', 20, 30e3)) return json(res, 429, { error: 'Calma, espere um pouco.' });
      let m;
      try { m = await acharMensagem(c.id, String(body.id || ''), Number(body.pos)); } catch { return json(res, 503, { error: 'Não consegui agora. Tente de novo.' }); }
      const d = m?.x1;
      if (!d) return json(res, 404, { error: 'Desafio não encontrado' });
      const lado = u.pid && u.pid === d.a ? 'a' : u.pid && u.pid === d.b ? 'b' : null;
      if (!lado) return json(res, 403, { error: 'Esse X1 não é seu' });
      if (d.estado !== 'pendente' && d.estado !== 'jogando') return json(res, 400, { error: 'Esse X1 já terminou' });
      const seg = X1_SEGREDOS.get(m.id);
      if (!seg) { x1Encerrar(c, m, 'expirado'); return json(res, 400, { error: 'Esse desafio expirou (o servidor reiniciou). Desafie de novo.' }); }
      if (rota === 'x1-recusar') {
        if (lado !== 'b' || d.estado !== 'pendente') return json(res, 400, { error: 'Não dá para recusar agora' });
        x1Encerrar(c, m, 'recusado');
        return json(res, 200, { ok: true });
      }
      if (rota === 'x1-cancelar') {
        if (lado !== 'a' || d.estado !== 'pendente') return json(res, 400, { error: 'Não dá para cancelar agora' });
        x1Encerrar(c, m, 'cancelado');
        return json(res, 200, { ok: true });
      }
      const jogada = String(body.jogada || '');
      if (!JOGADAS.includes(jogada)) return json(res, 400, { error: 'Escolha pedra, papel ou tesoura' });
      if (seg[lado]) return json(res, 400, { error: 'Você já escolheu nesta rodada' });
      seg[lado] = jogada;
      d.estado = 'jogando';
      d.prontos = { a: !!seg.a, b: !!seg.b };
      d.atualizado = Date.now();
      if (seg.a && seg.b) {
        d.rodadas.push({ a: seg.a, b: seg.b });
        if (seg.a === seg.b) {
          seg.a = null; seg.b = null;
          d.prontos = { a: false, b: false };
          if (d.rodadas.length >= X1_MAX_RODADAS) { d.vencedor = null; x1Encerrar(c, m, 'fim'); return json(res, 200, { ok: true }); }
        } else {
          d.vencedor = VENCE[seg.a] === seg.b ? d.a : d.b;
          x1Encerrar(c, m, 'fim');
          return json(res, 200, { ok: true });
        }
      }
      x1Vigiar(c, m);
      x1Publicar(c, m);
      return json(res, 200, { ok: true });
    }

    case 'previa': {
      let alvo;
      try { alvo = new URL(String(body.url || '')); } catch { return json(res, 400, { error: 'endereço inválido' }); }
      if (!/^https?:$/.test(alvo.protocol) || alvo.href.length > 1000 || (alvo.port && !['80', '443'].includes(alvo.port))) return json(res, 400, { error: 'endereço inválido' });
      alvo.hash = '';
      if (limiteDe(u, 'limPrevia', 40, 60e3)) return json(res, 429, { error: 'Calma, espere um pouco.' });
      try {
        return json(res, 200, { previa: await previaDe(alvo.href) });
      } catch (e) {
        return json(res, e.status || 502, { error: 'Não consegui ver esse link agora.' });
      }
    }

    case 'status': {
      const p = u.pid && data.perfis[u.pid];
      if (!p) return json(res, 400, { error: 'Entre de novo para ter um nome guardado' });
      if (limiteDe(u, 'limStatus', 10, 60e3)) return json(res, 429, { error: 'Calma, espere um pouco.' });
      const tipo = body.tipo === 'ausente' || body.tipo === 'np' ? body.tipo : null;
      const texto = String(body.texto || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
      const ate = Number(body.ate);
      const ateOk = Number.isFinite(ate) && ate > Date.now() + 30e3 && ate < Date.now() + 8 * 86400e3 ? Math.round(ate) : 0;
      if (!tipo && !texto) delete p.status;
      else p.status = { ...(tipo ? { tipo } : {}), ...(texto ? { texto } : {}), ...(ateOk ? { ate: ateOk } : {}) };
      salvar();
      agendarFimDoStatus(u.pid);
      avisarPerfil(u.pid);
      return json(res, 200, { ok: true, status: p.status || null });
    }

    case 'roleta': {
      const c = canal(body.channel);
      if (!c || !c.roleta) return json(res, 404, { error: 'A roleta fica no canal #roleta' });
      if (c.trancado && !u.admin) return json(res, 403, { error: 'Este canal está trancado: só admins mandam mensagens aqui.' });
      if (!u.pid) return json(res, 400, { error: 'Entre de novo para ter um nome guardado' });
      const ate = silencioDe(u);
      if (ate) return json(res, 403, { error: 'Você está silenciado por um admin', muted: ate });
      if (limiteDe(u, 'limRoleta', 6, 60e3)) return json(res, 429, { error: 'Calma, espere um pouco para girar de novo.' });
      const titulo = String(body.titulo || '').replace(/\s+/g, ' ').trim().slice(0, 80);
      const itens = limparItensDaRoleta(body.itens);
      if (!titulo) return json(res, 400, { error: 'Dê um nome para o sorteio' });
      if (itens.length < 2) return json(res, 400, { error: 'Coloque pelo menos duas opções diferentes' });
      const vencedor = crypto.randomInt(itens.length); // chances iguais para cada opção
      const m = guardarMensagem({
        id: crypto.randomBytes(8).toString('hex'),
        ch: c.id,
        uid: u.id,
        pid: u.pid,
        name: u.name,
        color: u.color,
        admin: !!u.admin,
        sistema: 'roleta',
        roleta: { titulo, itens, vencedor, figura: crypto.randomInt(3), ajuste: crypto.randomInt(15, 86) / 100 },
        text: `${titulo}: ${itens[vencedor]}`,
        ts: Date.now(),
      });
      broadcast({ type: 'msg', msg: m });
      return json(res, 200, { ok: true });
    }

    case 'buscar': {
      // procura nos canais de texto (todos, ou só um)
      const q = String(body.q || '').trim().slice(0, 100);
      if (q.length < 2) return json(res, 400, { error: 'Digite pelo menos 2 letras' });
      if (limiteDe(u, 'limBusca', 20, 30e3)) return json(res, 429, { error: 'Calma, espere um pouco.' });
      const textos = data.channels.filter((c) => c.type === 'text');
      const canais = body.channel ? textos.filter((c) => c.id === body.channel) : textos;
      try {
        return json(res, 200, { resultados: await buscarMensagens(q, canais) });
      } catch (e) {
        console.warn('Busca falhou:', e.message);
        return json(res, 503, { error: 'Não consegui buscar agora. Tente de novo.' });
      }
    }

    case 'votar': {
      const c = canal(body.channel);
      const id = String(body.id || '');
      const i = Number(body.opcao);
      if (!c || !id) return json(res, 404, { error: 'Enquete não encontrada' });
      if (!u.pid) return json(res, 400, { error: 'Entre de novo para ter um nome guardado' });
      if (limiteDe(u, 'limVoto', 20, 10e3)) return json(res, 429, { error: 'Calma, espere um pouco.' });
      let m;
      try { m = await acharMensagem(c.id, id, Number(body.pos)); } catch { return json(res, 503, { error: 'Não consegui votar agora. Tente de novo.' }); }
      const e = m?.enquete;
      if (!e) return json(res, 404, { error: 'Enquete não encontrada' });
      if (body.encerrar === true) {
        // quem criou ou um admin encerra (os votos ficam como estão)
        if (!(u.admin || msgParaEnviar(m).pid === u.pid)) return json(res, 403, { error: 'Só quem criou ou um admin pode encerrar' });
        e.fechada = Date.now();
      } else {
        if (e.fechada) return json(res, 400, { error: 'Essa enquete já foi encerrada' });
        if (!Number.isInteger(i) || !e.opcoes[i]) return json(res, 400, { error: 'Opção inválida' });
        const ja = e.opcoes[i].v.includes(u.pid);
        if (!e.multipla) for (const o of e.opcoes) o.v = o.v.filter((p) => p !== u.pid);
        else if (ja) e.opcoes[i].v = e.opcoes[i].v.filter((p) => p !== u.pid);
        if (!ja) e.opcoes[i].v.push(u.pid); // clicar de novo no próprio voto tira o voto
      }
      regravarMensagem(c.id, m, semPos(m));
      broadcast({ type: 'enquete', channel: c.id, id, enquete: e });
      return json(res, 200, { ok: true });
    }

    case 'msg-edit': {
      // editar a própria mensagem: todo mundo vê "(editada)"
      const c = conversa(body.channel, u);
      const id = String(body.id || '');
      const text = String(body.text || '').trim().slice(0, 2000);
      if (!c || !id) return json(res, 404, { error: 'Mensagem não encontrada' });
      if (!text) return json(res, 400, { error: 'A mensagem não pode ficar vazia (para tirar, apague)' });
      if (silencioDe(u)) return json(res, 403, { error: 'Você está silenciado por um admin' });
      if (limiteDe(u, 'limEdit', 10, 10e3)) return json(res, 429, { error: 'Calma com as edições' });
      if (c?.type === 'dm') await garantirDm(c.id).catch(() => {});
      let m;
      try { m = await acharMensagem(c.id, id, Number(body.pos)); } catch { return json(res, 503, { error: 'Não consegui editar agora. Tente de novo.' }); }
      if (!m || m.sistema) return json(res, 404, { error: 'Mensagem não encontrada' });
      if (m.enquete) return json(res, 400, { error: 'Uma enquete não pode ser editada' });
      const dono = (u.pid && msgParaEnviar(m).pid === u.pid) || m.uid === u.id;
      if (!dono) return json(res, 403, { error: 'Você só pode editar as suas mensagens' });
      const novo = converterMencoes(text);
      if (novo === m.text) return json(res, 200, { ok: true });
      m.text = novo;
      m.editada = Date.now();
      regravarMensagem(c.id, m, semPos(m));
      citacoesDepois(c.id, m, false);
      difundir(c, { type: 'msg-edit', channel: c.id, id, text: m.text, editada: m.editada });
      mexerNaFixada(c.id, id, m.text);
      return json(res, 200, { ok: true });
    }

    case 'historico': {
      // mensagens mais antigas que as que a página já tem (quando a pessoa sobe o chat)
      const c = conversa(body.channel, u);
      const antes = Number(body.antes);
      if (!c || !Number.isInteger(antes) || antes <= 0) return json(res, 400, { error: 'pedido inválido' });
      if (limiteDe(u, 'limHist', 30, 10e3)) return json(res, 429, { error: 'Calma, carregando…' });
      try {
        if (c.type === 'dm') await garantirDm(c.id);
        const r = await mensagensAntigas(c.id, antes);
        return json(res, 200, { mensagens: r.lista.map(msgParaEnviar), mais: r.mais, desde: r.desde, ...(r.semArquivo ? { semArquivo: true } : {}) });
      } catch (e) {
        return json(res, 503, { error: 'Não consegui buscar as mensagens antigas agora. Tente de novo.' });
      }
    }

    case 'perfil': {
      // trocar o próprio nome ou a cor: as mensagens antigas passam a mostrar o novo
      if (!u.pid) return json(res, 400, { error: 'Entre de novo para ter um nome guardado' });
      if (limiteDe(u, 'limPerfil', 6, 60e3)) return json(res, 429, { error: 'Muitas mudanças seguidas. Espere um minuto.' });
      const r = mudarPerfil(u.pid, { nome: body.nome, cor: body.cor });
      if (r.erro) return json(res, r.status, { error: r.erro });
      const p = data.perfis[u.pid];
      return json(res, 200, { ok: true, nome: p.nome, cor: p.cor });
    }

    case 'som-entrada': {
      // o som que toca quando a pessoa entra numa sala (ou { remover: true } para voltar ao padrão)
      if (!u.pid || !data.perfis[u.pid]) return json(res, 400, { error: 'Entre de novo para ter um nome guardado' });
      if (limiteDe(u, 'limSom', 6, 10 * 60e3)) return json(res, 429, { error: 'Muitas trocas seguidas. Espere uns minutos.' });
      try {
        const p = data.perfis[u.pid];
        // volume do próprio som (10% a 100%), que vale para todo mundo que ouve
        const vol = Number(body.volume);
        const novoVol = Number.isFinite(vol) ? Math.round(Math.min(1, Math.max(0.1, vol)) * 100) / 100 : null;
        if (!body.audio && !body.remover) {
          if (novoVol == null) return json(res, 400, { error: 'Nada para mudar' });
          if (!p.som) return json(res, 400, { error: 'Escolha um som primeiro' });
          p.somVol = novoVol;
          salvar();
          avisarPerfil(u.pid);
          return json(res, 200, { ok: true, somVol: novoVol });
        }
        const r = await definirSomEntrada(u.pid, body.remover ? null : body.audio);
        if (r.erro) return json(res, r.status, { error: r.erro });
        if (!body.remover && novoVol != null) { p.somVol = novoVol; salvar(); avisarPerfil(u.pid); }
        return json(res, 200, { ...r, somVol: p.somVol || 1 });
      } catch (e) {
        console.warn('Não consegui guardar o som de entrada:', e.message);
        return json(res, 500, { error: 'Não consegui guardar o som agora. Tente de novo.' });
      }
    }

    case 'estilo': {
      // fonte, efeito e cores do nome, cores do cartão e moldura (as imagens têm rota própria)
      if (!u.pid || !data.perfis[u.pid]) return json(res, 400, { error: 'Entre de novo para ter um nome guardado' });
      if (limiteDe(u, 'limEstilo', 30, 10 * 60e3)) return json(res, 429, { error: 'Muitas trocas seguidas. Espere uns minutos.' });
      const p = data.perfis[u.pid];
      const novo = limparEstilo(body, p.estilo || {});
      if (Object.keys(novo).length) p.estilo = novo;
      else delete p.estilo;
      salvar();
      avisarPerfil(u.pid);
      return json(res, 200, { ok: true, estilo: p.estilo || null });
    }

    case 'imagem-perfil': {
      // avatar, faixa ou fundo: { tipo: 'av' | 'fx' | 'fd', dados, capa, cores } ou { tipo, remover: true }
      if (!u.pid || !data.perfis[u.pid]) return json(res, 400, { error: 'Entre de novo para ter um nome guardado' });
      const t = ['av', 'fx', 'fd'].includes(body.tipo) ? body.tipo : null;
      if (!t) return json(res, 400, { error: 'Imagem inválida' });
      if (limiteDe(u, 'limImagem', 12, 10 * 60e3)) return json(res, 429, { error: 'Muitas trocas seguidas. Espere uns minutos.' });
      try {
        const r = await definirImagemDoPerfil(u.pid, t, body.remover ? null : body.dados, body.capa, body.cores);
        if (r.erro) return json(res, r.status, { error: r.erro });
        return json(res, 200, r);
      } catch (e) {
        console.warn('Não consegui guardar a imagem do perfil:', e.message);
        return json(res, 500, { error: 'Não consegui guardar a imagem agora. Tente de novo.' });
      }
    }

    case 'perfil-codigo':
      // código para entrar com o mesmo nome em outro aparelho
      if (!u.pid || !data.perfis[u.pid]) return json(res, 400, { error: 'Entre de novo para ter um nome guardado' });
      if (limiteDe(u, 'limCodigo', 5, 10 * 60e3)) return json(res, 429, { error: 'Muitos códigos seguidos. Espere uns minutos.' });
      return json(res, 200, novoCodigo(u.pid));

    case 'perfil-esquecer': {
      // este aparelho deixa de entrar com este nome
      const p = data.perfis[u.pid];
      if (p) {
        p.chaves = p.chaves.filter((c) => c !== u.chave);
        p.aparelhos = (p.aparelhos || []).filter((d) => d !== u.device);
        salvar();
      }
      return json(res, 200, { ok: true });
    }

    case 'msg-delete': {
      const c = conversa(body.channel, u);
      const id = String(body.id || '');
      if (!c || !id) return json(res, 404, { error: 'Mensagem não encontrada' });
      // a própria (pelo perfil, ou pela sessão nas mensagens de antes dos perfis) ou admin
      const pode = (m) => (u.admin && c.type !== 'dm') || (u.pid && msgParaEnviar(m).pid === u.pid) || m.uid === u.id;
      if (c.type === 'dm') await garantirDm(c.id).catch(() => {});
      let r;
      try { r = await apagarMensagemGuardada(c.id, id, Number(body.pos), pode); } catch { r = { status: 503 }; }
      if (r.status === 404) return json(res, 404, { error: 'Mensagem não encontrada' });
      if (r.status === 403) return json(res, 403, { error: 'Você só pode apagar as suas mensagens' });
      if (!r.ok) return json(res, 503, { error: 'Não consegui apagar agora. Tente de novo.' });
      difundir(c, { type: 'msg-delete', channel: c.id, id });
      mexerNaFixada(c.id, id, null);
      return json(res, 200, { ok: true });
    }

    case 'fixar': {
      // qualquer um fixa; desafixa quem fixou, quem escreveu ou um admin
      const c = canal(body.channel);
      const id = String(body.id || '');
      if (!c || c.type !== 'text' || !id) return json(res, 404, { error: 'Mensagem não encontrada' });
      if (silencioDe(u)) return json(res, 403, { error: 'Você está silenciado por um admin' });
      if (limiteDe(u, 'limFixar', 10, 30e3)) return json(res, 429, { error: 'Calma, espere um pouco.' });
      const l = data.fixadas[c.id] || [];
      const ja = l.find((x) => x.id === id);
      if (body.fixar === false) {
        if (!ja) return json(res, 200, { ok: true });
        if (!(u.admin || (u.pid && (ja.porPid === u.pid || ja.pid === u.pid)))) return json(res, 403, { error: 'Só quem fixou, quem escreveu ou um admin pode desafixar' });
        mexerNaFixada(c.id, id, null);
        return json(res, 200, { ok: true });
      }
      if (ja) return json(res, 200, { ok: true });
      if (l.length >= FIXADAS_MAX) return json(res, 400, { error: `Este canal já tem ${FIXADAS_MAX} fixadas. Desafixe uma antes.` });
      let m;
      try { m = await acharMensagem(c.id, id, Number(body.pos)); } catch { return json(res, 503, { error: 'Não consegui fixar agora. Tente de novo.' }); }
      if (!m || m.sistema) return json(res, 404, { error: 'Mensagem não encontrada' });
      const autor = msgParaEnviar(m);
      data.fixadas[c.id] = [...l, {
        id, pos: m.pos, pid: autor.pid || null, nome: m.name, cor: m.color, texto: String(m.text || '').slice(0, 2000), ts: m.ts,
        por: u.name, porPid: u.pid || null, quando: Date.now(),
      }];
      salvar();
      avisarFixadas(c.id);
      return json(res, 200, { ok: true });
    }

    case 'typing': {
      const agora = Date.now();
      const cd = conversa(body.channel, u);
      if (cd && agora - u.lastTyping > 1500 && !silencioDe(u)) {
        u.lastTyping = agora;
        difundir(cd, { type: 'typing', channel: cd.id, uid: u.id, name: u.name });
      }
      return json(res, 200, { ok: true });
    }

    case 'state': {
      // cada mudança avisa todo mundo: limite folgado contra excesso (uso normal fica bem abaixo)
      if (limiteDe(u, 'limState', 60, 10e3)) return json(res, 429, { error: 'Muitas mudanças seguidas. Espere um instante.' });
      const sala = body.sala == null ? null : canal(body.sala);
      if (body.sala != null && (!sala || sala.type !== 'sala')) return json(res, 400, { error: 'sala inválida' });
      u.sala = sala ? sala.id : null;
      u.live = !!(u.sala && body.live);
      if (!u.live) { u.caneta = null; SFU.pubs.delete(u.id); } // parou de transmitir: a caneta volta para "ninguém"
      if (typeof body.mudo === 'boolean') u.mudo = body.mudo; // microfone desligado
      if (typeof body.surdo === 'boolean') u.surdo = body.surdo; // som da sala desligado
      if (body.efeitos === true) u.efeitos = true; // a página sabe mandar e ouvir os sons pela chamada
      if (body.camOk === true) u.camOk = true; // e a câmera
      u.cam = !!(u.sala && body.cam === true);
      broadcastPresenca();
      if (u.sala && BOT.has(u.sala)) enviar(u, estadoDoBot(u.sala));
      return json(res, 200, { ok: true });
    }

    case 'erro': {
      // erro que aconteceu na página de alguém: junta os iguais e conta quantas vezes
      if (limiteDe(u, 'limErro', 20, 10 * 60e3)) return json(res, 200, { ok: true });
      const msg = textoLimpo(body.msg, 300);
      if (!msg) return json(res, 400, { error: 'erro vazio' });
      const onde = textoLimpo(body.onde, 200);
      const versao = textoLimpo(body.versao, 30);
      let e = ERROS.achar((x) => x.msg === msg && x.onde === onde);
      const antes = e?.ultima;
      if (!e) e = ERROS.adicionar({ msg, onde, vezes: 0, primeira: Date.now(), ultima: Date.now(), quem: [], aparelhos: [], versoes: [] });
      e.vezes++;
      e.ultima = Date.now();
      const juntar = (arr, v) => { if (v && !arr.includes(v) && arr.length < 6) arr.push(v); };
      juntar(e.quem, u.name);
      juntar(e.aparelhos, aparelhoDe(req));
      juntar(e.versoes, versao);
      ERROS.mudou(e, antes);
      return json(res, 200, { ok: true });
    }

    case 'qualidade': {
      // resumo da qualidade de uma transmissão (de quem mandou ou de quem assistiu)
      if (limiteDe(u, 'limQualidade', 15, 10 * 60e3)) return json(res, 200, { ok: true });
      const num = (v, max) => (Number.isFinite(Number(v)) ? Math.min(max, Math.max(0, Math.round(Number(v) * 10) / 10)) : 0);
      const papel = body.papel === 'envio' ? 'envio' : 'recebe';
      const r = {
        t: Date.now(), nome: u.name, papel, aparelho: aparelhoDe(req),
        duracao: num(body.duracao, 86400), alturaMedia: num(body.alturaMedia, 4320), alturaMin: num(body.alturaMin, 4320),
        fpsMedio: num(body.fpsMedio, 240), codec: textoLimpo(body.codec, 12), programa: body.programa === true,
        alturaFonte: num(body.alturaFonte, 4320), alturaMax: num(body.alturaMax, 4320),
      };
      if (papel === 'envio') {
        Object.assign(r, {
          pessoas: Array.isArray(body.pessoas) ? body.pessoas.slice(0, 12).map((x) => textoLimpo(x, 32)) : [],
          maxPessoas: num(body.maxPessoas, 50), qualidade: textoLimpo(body.qualidade, 12), upload: textoLimpo(body.upload, 6),
          cpuPct: num(body.cpuPct, 100), bandaPct: num(body.bandaPct, 100), mbpsMedio: num(body.mbpsMedio, 1000),
          hardware: typeof body.hardware === 'boolean' ? body.hardware : null,
          fpsMeta: num(body.fpsMeta, 240), placa: textoLimpo(body.placa, 120), gpu: textoLimpo(body.gpu, 160),
          fpsCaptura: num(body.fpsCaptura, 240), encoder: textoLimpo(body.encoder, 60), trocouCodec: body.trocouCodec === true,
          fim: ['voce', 'captura', 'pagina', 'sala', 'sala-apagada', 'conexao', 'admin', 'expulso', 'erro'].includes(body.fim) ? body.fim : '',
        });
      } else {
        Object.assign(r, {
          de: textoLimpo(body.de, 32), perdaPct: num(body.perdaPct, 100), travadas: num(body.travadas, 100000),
          decodPlaca: typeof body.decodPlaca === 'boolean' ? body.decodPlaca : null, descartadosPct: num(body.descartadosPct, 100),
        });
      }
      QUALIDADE.adicionar(r);
      return json(res, 200, { ok: true });
    }

    case 'relatar': {
      if (limiteDe(u, 'limRelato', 5, 10 * 60e3)) return json(res, 429, { error: 'Muitos relatos seguidos. Espere uns minutos.' });
      const texto = textoLimpo(body.texto, 1000);
      if (!texto) return json(res, 400, { error: 'Conte o que aconteceu' });
      let info = null;
      if (body.info && typeof body.info === 'object') {
        const j = JSON.stringify(body.info);
        info = j.length <= 12000 ? JSON.parse(j) : { aviso: 'informações grandes demais, cortadas' };
      }
      RELATOS.adicionar({
        id: crypto.randomBytes(5).toString('hex'), t: Date.now(), nome: u.name, ip: u.ip, aparelho: aparelhoDe(req), texto, info, lido: false,
      });
      avisarAdmins(`${u.name} relatou um problema. Veja no Painel de admin, em Problemas.`);
      return json(res, 200, { ok: true });
    }

    case 'caneta': {
      // quem transmite escolhe quem pode desenhar na tela dele
      if (limiteDe(u, 'limCaneta', 30, 10e3)) return json(res, 429, { error: 'Muitas mudanças seguidas. Espere um instante.' });
      if (!u.live) return json(res, 409, { error: 'Você não está transmitindo' });
      const padrao = body.padrao === 'todos' ? 'todos' : 'ninguem';
      const excecoes = Array.isArray(body.excecoes)
        ? [...new Set(body.excecoes.map(String).filter((id) => users.has(id) && id !== u.id))].slice(0, 50) : [];
      u.caneta = { padrao, excecoes };
      broadcastPresenca();
      return json(res, 200, { ok: true });
    }

    case 'emote': {
      // reação que sobe flutuando na transmissão de alguém da mesma sala
      const alvo = users.get(String(body.sid));
      if (!alvo || !u.sala || alvo.sala !== u.sala || !alvo.live) return json(res, 409, { error: 'Essa transmissão acabou' });
      if (silencioDe(u) > Date.now()) return json(res, 403, { error: 'Você está silenciado: as reações voltam quando o silêncio acabar.' });
      if (limiteDe(u, 'limEmote', 10, 1000)) return json(res, 429, { error: 'Calma com as reações' });
      const e = Number.isInteger(body.e) && body.e >= 0 && body.e < 5 ? body.e : null;
      const x = Number(body.x);
      if (e === null || !Number.isFinite(x)) return json(res, 400, { error: 'reação inválida' });
      const ev = { type: 'emote', from: u.id, sid: alvo.id, e, x: Math.round(Math.min(0.9, Math.max(0.1, x)) * 1000) / 1000 };
      for (const y of users.values()) if (y !== u && y.sala === u.sala && !y.kicked) enviar(y, ev);
      return json(res, 200, { ok: true });
    }

    case 'tinta': {
      // um pedaço de traço: no máximo 64 pontos, coordenadas de 0 a 1 do quadro do vídeo
      const alvo = users.get(String(body.sid));
      if (!alvo || alvo === u || !u.sala || alvo.sala !== u.sala || !alvo.live) return json(res, 409, { error: 'Essa transmissão acabou' });
      if (!podeDesenhar(alvo, u)) return json(res, 403, { error: 'A caneta não está liberada para você nessa tela', semCaneta: true });
      const agora = Date.now();
      if (!u.tinta || agora - u.tinta.desde > 1000) u.tinta = { desde: agora, n: 0 };
      if (++u.tinta.n > 40) return json(res, 429, { error: 'Calma com a caneta' });
      const tr = typeof body.tr === 'string' && /^[a-z0-9]{4,12}$/.test(body.tr) ? body.tr : null;
      const c = Number.isInteger(body.c) && body.c >= 0 && body.c < 5 ? body.c : null;
      const p = pontosDaTinta(body.p);
      if (!tr || c === null || !p) return json(res, 400, { error: 'traço inválido' });
      const traco = { type: 'tinta', from: u.id, nome: u.name, sid: alvo.id, tr, c, p, fim: body.fim === true };
      for (const x of users.values()) if (x !== u && x.sala === u.sala && !x.kicked) enviar(x, traco);
      return json(res, 200, { ok: true });
    }

    // Repetidor: quem transmite publica (o servidor cria a sessão na Cloudflare); quem assiste puxa
    // as faixas de quem transmite na mesma sala. A chave fica só aqui.
    case 'sfu': {
      if (!sfuLiberado()) return json(res, 409, { error: `repetidor parado: ${motivoSfuParado()}` });
      if (limiteDe(u, 'limSfu', 40, 60e3)) return json(res, 429, { error: 'Muitas conexões seguidas. Espere um instante.' });
      const desc = (x) => (x && (x.type === 'offer' || x.type === 'answer') && typeof x.sdp === 'string' && x.sdp.length < 60000 ? { type: x.type, sdp: x.sdp } : null);
      try {
        if (body.acao === 'publicar') {
          if (!u.live || !u.sala) return json(res, 409, { error: 'você não está transmitindo' });
          const oferta = desc(body.sdp);
          const faixas = Array.isArray(body.tracks) ? body.tracks.slice(0, 4)
            .filter((t) => t && /^[\w-]{1,32}$/.test(String(t.mid)) && /^[\w-]{1,64}$/.test(String(t.trackName)))
            .map((t) => ({ location: 'local', mid: String(t.mid), trackName: String(t.trackName) })) : [];
          if (!oferta || oferta.type !== 'offer' || !faixas.length) return json(res, 400, { error: 'pedido inválido' });
          const { sessionId } = await chamarSfu('POST', '/sessions/new');
          const j = await chamarSfu('POST', `/sessions/${encodeURIComponent(sessionId)}/tracks/new`, { sessionDescription: oferta, tracks: faixas });
          const ruim = (j.tracks || []).find((t) => t.errorCode);
          if (ruim) throw new Error(ruim.errorDescription || ruim.errorCode);
          SFU.pubs.set(u.id, { sessionId, faixas: faixas.map((t) => t.trackName), sala: u.sala, desde: Date.now() });
          SFU.sessoes.set(sessionId, u.id);
          return json(res, 200, { sessionId, sdp: j.sessionDescription });
        }
        if (body.acao === 'puxar') {
          const de = users.get(String(body.de));
          const pub = de && SFU.pubs.get(de.id);
          if (!de || !de.live || !pub || !u.sala || de.sala !== u.sala || pub.sala !== u.sala) return json(res, 404, { error: 'essa transmissão não está no repetidor' });
          const { sessionId } = await chamarSfu('POST', '/sessions/new');
          const j = await chamarSfu('POST', `/sessions/${encodeURIComponent(sessionId)}/tracks/new`, {
            tracks: pub.faixas.map((trackName) => ({ location: 'remote', sessionId: pub.sessionId, trackName })),
          });
          const ruim = (j.tracks || []).find((t) => t.errorCode);
          if (ruim) throw new Error(ruim.errorDescription || ruim.errorCode);
          if (!j.sessionDescription) throw new Error('a Cloudflare não mandou a oferta');
          SFU.sessoes.set(sessionId, u.id);
          if (SFU.sessoes.size > 500) SFU.sessoes.delete(SFU.sessoes.keys().next().value);
          return json(res, 200, { sessionId, sdp: j.sessionDescription, renegociar: !!j.requiresImmediateRenegotiation });
        }
        if (body.acao === 'renegociar') {
          const sid = String(body.sessionId || '');
          const resposta = desc(body.sdp);
          if (SFU.sessoes.get(sid) !== u.id || !resposta) return json(res, 400, { error: 'pedido inválido' });
          await chamarSfu('PUT', `/sessions/${encodeURIComponent(sid)}/renegotiate`, { sessionDescription: resposta });
          return json(res, 200, { ok: true });
        }
        return json(res, 400, { error: 'ação desconhecida' });
      } catch (e) {
        console.warn('  Repetidor:', e.message);
        return json(res, 502, { error: 'o repetidor não respondeu' });
      }
    }

    case 'signal': {
      const alvo = users.get(String(body.to));
      if (!alvo || alvo === u || alvo.kicked) return json(res, 404, { error: 'usuário não encontrado' });
      // Conexões (vídeo e voz) só entre quem está na mesma sala: ninguém de fora consegue nem tentar
      if (!u.sala || alvo.sala !== u.sala) return json(res, 409, { error: 'vocês não estão na mesma sala' });
      enviar(alvo, { type: 'signal', from: u.id, data: body.data });
      return json(res, 200, { ok: true });
    }

    case 'admin-login': {
      const ip = ipDe(req);
      if (bloqueado(ip)) return json(res, 429, { error: 'Muitas tentativas erradas. Espere uns minutos.' });
      if (!confereSenha(body.password, hashAdmin())) {
        falhou(ip);
        return json(res, 403, { error: 'Senha de admin incorreta' });
      }
      u.admin = true;
      console.log(`! ${u.name} entrou no modo admin`);
      enviar(u, { type: 'role', admin: true });
      broadcastPresenca();
      return json(res, 200, { ok: true, ...(body.lembrar !== false ? { lembrete: criarLembrete(u, req) } : {}) });
    }

    case 'admin-logout':
      u.admin = false;
      enviar(u, { type: 'role', admin: false });
      broadcastPresenca();
      return json(res, 200, { ok: true });

    case 'admin':
      if (!soAdmin()) return;
      return acaoAdmin(u, body, res, req);

    case 'channel': {
      if (!soAdmin()) return;
      const tipo = body.type === 'sala' ? 'sala' : 'text';
      let nome = limparNome(body.name, 24);
      if (tipo === 'text') nome = slug(nome);
      if (!nome) return json(res, 400, { error: 'Nome inválido' });
      if (data.channels.length >= MAX_CANAIS) return json(res, 400, { error: 'Canais demais' });
      const base = slug(nome) || 'canal';
      let id = base;
      for (let i = 2; canal(id); i++) id = `${base}-${i}`;
      data.channels.push({ id, name: nome, type: tipo });
      salvar();
      broadcast({ type: 'channels', channels: data.channels });
      return json(res, 200, { id });
    }

    case 'channel-rename': {
      if (!soAdmin()) return;
      const c = canal(body.id);
      if (!c) return json(res, 404, { error: 'Canal não existe' });
      let nome = limparNome(body.name, 24);
      if (c.type === 'text') nome = slug(nome);
      if (!nome) return json(res, 400, { error: 'Nome inválido' });
      c.name = nome;
      salvar();
      broadcast({ type: 'channels', channels: data.channels });
      return json(res, 200, { ok: true });
    }

    case 'channel-trancar': {
      // canal trancado: todo mundo lê, só admins mandam mensagem (texto, GIF, enquete)
      if (!soAdmin()) return;
      const c = canal(body.id);
      if (!c || c.type !== 'text') return json(res, 404, { error: 'Canal não existe' });
      if (body.trancado) c.trancado = true;
      else delete c.trancado;
      salvar();
      broadcast({ type: 'channels', channels: data.channels });
      return json(res, 200, { ok: true, trancado: !!c.trancado });
    }

    case 'channel-delete': {
      if (!soAdmin()) return;
      const c = canal(body.id);
      if (!c) return json(res, 404, { error: 'Canal não existe' });
      if (data.channels.filter((x) => x.type === c.type).length <= 1) {
        return json(res, 400, { error: c.type === 'sala' ? 'Precisa sobrar pelo menos uma sala' : 'Precisa sobrar pelo menos um canal de texto' });
      }
      data.channels = data.channels.filter((x) => x.id !== c.id);
      esvaziarCanal(c.id, true);
      salvar();
      for (const x of users.values()) if (x.sala === c.id) { x.sala = null; x.live = false; }
      broadcast({ type: 'channels', channels: data.channels });
      broadcastPresenca();
      return json(res, 200, { ok: true });
    }

    case 'bot': {
      // DJ: comandos de quem está numa sala de voz (e os avisos automáticos do player de cada um)
      try {
        const r = await comandoDoBot(u, body);
        return r.erro ? json(res, r.status || 400, { error: r.erro }) : json(res, 200, r);
      } catch (e) {
        return json(res, 400, { error: e.message || 'Não deu certo agora. Tente de novo.' });
      }
    }

    case 'sb': {
      // Soundboard: avisa quem está na mesma sala qual som foi tocado (o som vai pela chamada, direto entre as pessoas)
      const agora = Date.now();
      if (!u.sala || agora - (u.lastSb || 0) < 250) return json(res, 200, { ok: true });
      u.lastSb = agora;
      const aviso = { type: 'sb', uid: u.id, nome: limparNome(body.nome, 24), emoji: String(body.emoji || '').slice(0, 8) };
      for (const x of users.values()) if (x !== u && x.sala === u.sala) enviar(x, aviso);
      return json(res, 200, { ok: true });
    }

    case 'ping':
      return json(res, 200, { ok: true });

    case 'leave':
      removerUsuario(u);
      return json(res, 200, { ok: true });

    case 'esquecer-lembrete': {
      // o próprio aparelho pede para ser esquecido (precisa mostrar a chave)
      const h = typeof body.token === 'string' ? resumo(body.token) : '';
      const antes = data.lembretes.length;
      data.lembretes = data.lembretes.filter((r) => r.hash !== h);
      if (data.lembretes.length !== antes) salvar();
      return json(res, 200, { ok: true });
    }

    default:
      return json(res, 404, { error: 'rota desconhecida' });
  }
}

// ---------- Servidor ----------
const server = http.createServer((req, res) => {
  let url;
  try {
    url = new URL(req.url, 'http://x');
  } catch {
    return json(res, 400, { error: 'endereço inválido' });
  }
  const p = url.pathname;
  medirResposta(res, p === '/api/img' || p.startsWith('/perfil-img/') || p.startsWith('/evento-img/') ? 'imagens' : p === '/api/events' || p === '/api/poll' ? 'tempoReal' : p.startsWith('/api/') ? 'api' : 'pagina');
  const imgPedido = /^\/perfil-img\/([A-Za-z0-9_-]{4,64})\/(av|avp|fx|fxp|fd|fdp)$/.exec(url.pathname);
  if (imgPedido && (req.method === 'GET' || req.method === 'HEAD')) {
    lerImagemDoPerfil(imgPedido[1], imgPedido[2], url.searchParams.get('v') || '').then((s) => {
      if (!s) { res.writeHead(404, { 'Cache-Control': 'no-store' }); return res.end(); }
      res.writeHead(200, {
        'Content-Type': s.tipo, 'Content-Length': s.buf.length, 'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox",
      });
      res.end(req.method === 'HEAD' ? undefined : s.buf);
    }).catch(() => { if (!res.headersSent) { res.writeHead(500); res.end(); } });
    return;
  }
  const evImgPedido = /^\/evento-img\/([0-9a-f]{12})$/.exec(url.pathname);
  if (evImgPedido && (req.method === 'GET' || req.method === 'HEAD')) {
    lerImagemDeEvento(evImgPedido[1]).then((s) => {
      if (!s) { res.writeHead(404, { 'Cache-Control': 'no-store' }); return res.end(); }
      res.writeHead(200, {
        'Content-Type': s.tipo, 'Content-Length': s.buf.length, 'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox",
      });
      res.end(req.method === 'HEAD' ? undefined : s.buf);
    }).catch(() => { if (!res.headersSent) { res.writeHead(500); res.end(); } });
    return;
  }
  const newsPedido = /^\/dj-noticias\/([0-9a-f]{16})\.mp3$/.exec(url.pathname);
  if (newsPedido && (req.method === 'GET' || req.method === 'HEAD')) {
    const a = AUDIOS_NEWS.get(newsPedido[1]);
    if (!a) { res.writeHead(404, { 'Cache-Control': 'no-store' }); return res.end(); }
    const total = a.buf.length;
    const faixa = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    let ini = 0;
    let fim = total - 1;
    if (faixa && (faixa[1] || faixa[2])) {
      if (faixa[1]) { ini = Number(faixa[1]); if (faixa[2]) fim = Math.min(Number(faixa[2]), total - 1); } else ini = Math.max(0, total - Number(faixa[2]));
      if (ini > fim || ini >= total) { res.writeHead(416, { 'Content-Range': `bytes */${total}` }); return res.end(); }
    }
    const parcial = !!faixa && (ini > 0 || fim < total - 1);
    res.writeHead(parcial ? 206 : 200, {
      'Content-Type': 'audio/mpeg', 'Content-Length': fim - ini + 1, 'Accept-Ranges': 'bytes', 'Cache-Control': 'private, max-age=3600',
      ...(parcial ? { 'Content-Range': `bytes ${ini}-${fim}/${total}` } : {}),
    });
    return res.end(req.method === 'HEAD' ? undefined : a.buf.subarray(ini, fim + 1));
  }
  const somPedido = /^\/som-entrada\/([A-Za-z0-9_-]{4,64})$/.exec(url.pathname);
  if (somPedido && (req.method === 'GET' || req.method === 'HEAD')) {
    lerSomEntrada(somPedido[1]).then((s) => {
      if (!s) { res.writeHead(404, { 'Cache-Control': 'no-store' }); return res.end(); }
      res.writeHead(200, { 'Content-Type': s.tipo, 'Content-Length': s.buf.length, 'Cache-Control': 'public, max-age=31536000, immutable' });
      res.end(req.method === 'HEAD' ? undefined : s.buf);
    }).catch(() => { if (!res.headersSent) { res.writeHead(500); res.end(); } });
    return;
  }
  if (url.pathname.startsWith('/api/')) {
    api(req, res, url).catch((e) => {
      console.error(e);
      if (!res.headersSent) json(res, 500, { error: 'erro interno' });
    });
  } else if ((req.method === 'GET' || req.method === 'HEAD') && url.pathname === '/baixar') {
    res.writeHead(302, { Location: LINK_PROGRAMA, 'Cache-Control': 'no-store' });
    res.end();
  } else if (req.method === 'GET' || req.method === 'HEAD') {
    servirEstatico(req, res);
  } else {
    json(res, 405, { error: 'método não permitido' });
  }
});

// Mantém as conexões de eventos vivas atrás de proxies
setInterval(() => {
  for (const u of users.values()) {
    if (u.res) {
      try { u.res.write(': ping\n\n'); } catch { /* ignore */ }
    }
  }
}, 20000);

function abrirNavegador() {
  if (!process.env.ABRIR_NAVEGADOR) return;
  const url = `http://localhost:${PORT}`;
  const cmd = process.platform === 'win32' ? `start "" "${url}"` : process.platform === 'darwin' ? `open "${url}"` : `xdg-open "${url}"`;
  require('child_process').exec(cmd, () => {});
}

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`\n  A porta ${PORT} já está em uso. O Caras E Telas já está aberto em outra janela?`);
    console.log(`  Se estiver, é só acessar http://localhost:${PORT}\n`);
    abrirNavegador();
    setTimeout(() => process.exit(1), 500);
  } else {
    throw err;
  }
});

async function iniciar() {
  console.log('');

  const faltando = ARQUIVOS_DA_PAGINA.filter((n) => !acharArquivoDaPagina(n));
  if (faltando.length) {
    console.warn(`  ATENÇÃO: não encontrei ${faltando.join(', ')} (nem em public/, nem ao lado do server.js).`);
    console.warn('  Envie esses arquivos para o GitHub, senão o site não abre.\n');
  }
  await carregarDados();
  criarCanalDaRoleta();
  criarCanalDoX1();
  criarCanalDoTermo();
  criarCanalDoBolao();
  // o bolão da TGA acabou: tranca o canal uma vez (só admins mandam mensagem; dá para destrancar no cadeado)
  if (podeSalvar && !data.settings.tgaTrancado && canalDoBolao()) { canalDoBolao().trancado = true; data.settings.tgaTrancado = true; salvar(); }
  for (const pid of Object.keys(data.perfis)) agendarFimDoStatus(pid);
  await carregarMensagens();
  await carregarRegistro();
  await TRAFEGO.carregar();
  await JOGOS_MES.carregar();
  await TERMO.carregar();
  await BOLAO.carregar();
  await EVENTOS.carregar();
  migrarTga();
  religarCanalDaTga();
  setInterval(anunciarResultados, 20e3);
  termoGirar(); // dia novo desde a última vez: anuncia o de ontem e sorteia a palavra
  setInterval(termoGirar, 30e3);
  await BUSCAS_YT.carregar();
  contarJogos(); // se o servidor estava desligado na virada do mês, anuncia agora
  setInterval(contarJogos, 60e3);
  await USO_TURN.carregar();
  iniciarTurn();
  await carregarProblemas();
  garantirSenhaAdmin();
  setTimeout(() => {
    compactarMensagensGuardadas().catch((e) => console.warn('Não consegui deixar as mensagens enxutas agora:', e.message))
      .finally(() => { medirEspaco().catch(() => {}); rotinaDoArquivo(); });
  }, 90e3);
  setInterval(rotinaDoArquivo, 24 * 3600e3);
  server.listen(PORT, () => {
    console.log(`\n  ${nomeServidor()} rodando em http://localhost:${PORT}`);
    console.log(precisaSenha() ? '  Entrada protegida por senha.' : '  Entrada sem senha (dá para colocar uma no painel de admin).');
    console.log(`  Dados salvos em: ${USA_UPSTASH ? 'Upstash (nuvem)' : DATA_FILE}`);
    if (ADMIN_ENV_HASH) console.log('  Senha de admin: a definida em ADMIN_SENHA.');
    else if (data.settings.adminGerada) console.log(`  Senha de admin (gerada automaticamente): ${data.settings.adminGerada}  <- troque no painel de admin`);
    else console.log('  Senha de admin: a que você escolheu no painel de admin.');
    if (process.env.TURN_URL) console.log('  Servidor TURN configurado.');
    console.log('\n  Deixe esta janela aberta enquanto estiverem usando. Para desligar: Ctrl+C.\n');
    abrirNavegador();
  });
}

let desligando = false;
async function desligar() {
  if (desligando) return;
  desligando = true;
  clearTimeout(saveTimer);
  // Garante que a última alteração foi salva (no máximo 5 s)
  const espera = new Promise((ok) => setTimeout(ok, 5000));
  // quem está online sai do registro com a hora de agora
  for (const u of users.values()) registrarSaida(u);
  await Promise.race([Promise.all([
    (async () => { while (salvando) await new Promise((ok) => setTimeout(ok, 50)); await gravar(); })(),
    CONEXOES.terminar(),
    RELATOS.terminar(),
    ERROS.terminar(),
    QUALIDADE.terminar(),
    TRAFEGO.terminar(),
    BUSCAS_YT.terminar(),
    JOGOS_MES.terminar(),
    TERMO.terminar(),
    EVENTOS.terminar(),
    USO_TURN.terminar(),
    // mensagens que ainda não foram para o banco
    (async () => {
      if (MSGS.timerArquivo) { clearTimeout(MSGS.timerArquivo); await gravarArquivoDeMensagens(); }
      while (MSGS.fila.length && MSGS.ok) { rodarFilaDeMensagens(); await new Promise((ok) => setTimeout(ok, 50)); }
    })(),
  ]), espera]);
  process.exit(0);
}
process.on('SIGINT', desligar);
process.on('SIGTERM', desligar);

iniciar();
