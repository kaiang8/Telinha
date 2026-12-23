// Cloudflare de mentira para os testes: a API do repetidor (SFU) e o GraphQL do uso. O "SFU" de
// verdade é uma página aberta num navegador (engine.html), que recebe as faixas de quem publica e
// repassa para quem puxa, com RTCPeerConnection. Nada aqui sai da máquina.
const http = require('node:http');
const PORT = Number(process.env.PORT || 3299);
const SEGREDO = 'segredo-teste';
const fila = []; const esperando = []; const respostas = new Map(); let seq = 0;
const LOG = []; let USO = 0; let FALHAR = false;
function paraEngine(op) {
  return new Promise((ok, falha) => {
    const id = ++seq; respostas.set(id, { ok, falha });
    const m = JSON.stringify({ id, ...op });
    const w = esperando.shift(); if (w) w(m); else fila.push(m);
    setTimeout(() => { if (respostas.has(id)) { respostas.delete(id); falha(new Error('engine não respondeu')); } }, 20000);
  });
}
const ENGINE = `<!doctype html><meta charset=utf-8><title>engine</title><script>
const S = {}, PUB = {};
async function juntar(pc) { if (pc.iceGatheringState === 'complete') return; await new Promise((r) => { pc.addEventListener('icegatheringstatechange', () => pc.iceGatheringState === 'complete' && r()); setTimeout(r, 3000); }); }
const ops = {
  async novo() { const id = Math.random().toString(36).slice(2, 12); const pc = new RTCPeerConnection(); const s = { pc, porMid: {} }; pc.ontrack = (e) => { s.porMid[e.transceiver.mid] = e.track; }; S[id] = s; return { sessionId: id }; },
  async local({ sid, offer, tracks }) { const s = S[sid]; await s.pc.setRemoteDescription(offer); await s.pc.setLocalDescription(await s.pc.createAnswer()); await juntar(s.pc);
    for (const t of tracks) PUB[sid + '/' + t.trackName] = s.porMid[t.mid];
    return { sessionDescription: { type: 'answer', sdp: s.pc.localDescription.sdp }, tracks }; },
  async remote({ sid, tracks }) { const s = S[sid]; const saida = [];
    for (const t of tracks) { const tr = PUB[t.sessionId + '/' + t.trackName]; if (!tr) { saida.push({ ...t, errorCode: 'not_found', errorDescription: 'faixa não encontrada' }); continue; } const x = s.pc.addTransceiver(tr, { direction: 'sendonly' }); saida.push({ t, x }); }
    await s.pc.setLocalDescription(await s.pc.createOffer()); await juntar(s.pc);
    return { requiresImmediateRenegotiation: true, sessionDescription: { type: 'offer', sdp: s.pc.localDescription.sdp }, tracks: saida.map((y) => (y.x ? { ...y.t, mid: y.x.mid } : y)) }; },
  async reneg({ sid, sdp }) { await S[sid].pc.setRemoteDescription(sdp); return {}; },
};
(async function laco() { for (;;) { try { const r = await fetch('/engine/next'); if (r.status !== 200) continue; const op = await r.json(); let res; try { res = { ok: await ops[op.op](op) }; } catch (e) { res = { erro: String(e) }; }
  await fetch('/engine/reply', { method: 'POST', body: JSON.stringify({ id: op.id, ...res }) }); } catch { await new Promise((r) => setTimeout(r, 300)); } } })();
</script>`;
const corpo = (req) => new Promise((ok) => { let b = ''; req.on('data', (c) => { b += c; }); req.on('end', () => { try { ok(b ? JSON.parse(b) : {}); } catch { ok({}); } }); });
const resp = (res, st, j) => { res.writeHead(st, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(j)); };
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/engine.html') { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end(ENGINE); }
  if (u.pathname === '/engine/next') { const m = fila.shift(); if (m) return resp(res, 200, JSON.parse(m)); const w = (x) => { clearTimeout(t); res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(x); }; const t = setTimeout(() => { const i = esperando.indexOf(w); if (i >= 0) esperando.splice(i, 1); res.writeHead(204); res.end(); }, 25000); esperando.push(w); return; }
  if (u.pathname === '/engine/reply') { const b = await corpo(req); const p = respostas.get(b.id); respostas.delete(b.id); if (p) (b.erro ? p.falha(new Error(b.erro)) : p.ok(b.ok)); return resp(res, 200, {}); }
  if (u.pathname === '/controle') { if (u.searchParams.has('uso')) USO = Number(u.searchParams.get('uso')); if (u.searchParams.has('falhar')) FALHAR = u.searchParams.get('falhar') === '1'; return resp(res, 200, { log: LOG, uso: USO }); }
  if (u.pathname === '/client/v4/graphql') { const b = await corpo(req); const q = String(b.query || '');
    const ds = q.includes('callsUsageAdaptiveGroups') ? 'callsUsageAdaptiveGroups' : 'callsTurnUsageAdaptiveGroups';
    const hoje = new Date().toISOString().slice(0, 10); const bytes = ds === 'callsUsageAdaptiveGroups' && q.includes(hoje) ? USO : 0;
    return resp(res, 200, { data: { viewer: { accounts: [{ [ds]: [{ dimensions: { customIdentifier: 'x' }, sum: { egressBytes: bytes } }] }] } } }); }
  const m = /^\/v1\/apps\/([^/]+)\/sessions\/(new|[^/]+\/tracks\/new|[^/]+\/renegotiate)$/.exec(u.pathname);
  if (!m) return resp(res, 404, { errorCode: 'not_found' });
  if (req.headers.authorization !== `Bearer ${SEGREDO}`) return resp(res, 401, { errorCode: 'unauthorized', errorDescription: 'chave errada' });
  const b = await corpo(req);
  try {
    if (m[2] === 'new') { LOG.push('novo'); return resp(res, 201, await paraEngine({ op: 'novo' })); }
    const sid = m[2].split('/')[0];
    if (m[2].endsWith('renegotiate')) { LOG.push('reneg'); await paraEngine({ op: 'reneg', sid, sdp: b.sessionDescription }); return resp(res, 200, {}); }
    if ((b.tracks || [])[0]?.location === 'local') { LOG.push('publicar'); if (FALHAR) return resp(res, 500, { errorCode: 'erro', errorDescription: 'falha de teste' }); return resp(res, 200, await paraEngine({ op: 'local', sid, offer: b.sessionDescription, tracks: b.tracks })); }
    LOG.push('puxar'); return resp(res, 200, await paraEngine({ op: 'remote', sid, tracks: b.tracks }));
  } catch (e) { return resp(res, 500, { errorCode: 'erro', errorDescription: String(e.message) }); }
}).listen(PORT, () => console.log('mock SFU na porta', PORT));
