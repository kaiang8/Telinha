// Mudador de voz do Caras E Telas. Roda no processador de áudio do navegador, no computador de
// cada um: não passa pelo servidor. Vem depois da porta de voz, então só mexe no que vai para a
// sala (e numa cópia separada para a pessoa se ouvir nas Configurações).
//
// Tom e timbre: PSOLA. Acha a nota da voz (YIN), recorta grãos de dois períodos e cola de novo
// mais juntos (voz mais aguda) ou mais separados (mais grave). O timbre muda esticando cada grão.
// Isso atrasa a voz em uns 40 ms; os efeitos que não mexem no tom não atrasam nada.
// Autotune: puxa a nota achada para a nota mais próxima da escala (na hora ou deslizando).

const PADRAO = {
  tom: 0, timbre: 0, fixo: 0, auto: 0, escala: null, autoVel: 0.06,
  vibHz: 0, vibSt: 0, desafina: 0, vozes: [], principal: 1, seco: 0,
  hp: 0, lp: 0, pkF: 0, pkQ: 1, pkDb: 0, drive: 0,
  ringHz: 0, ringMix: 0, ringLfoHz: 0, ringLfo: 0,
  combMs: 0, combFb: 0, combMix: 0,
  ecoMs: 0, ecoFb: 0, ecoMix: 0, revTam: 0, revMix: 0,
  tremHz: 0, tremProf: 0, chiado: 0, cortes: 0, ganho: 1,
};

class Biquad {
  constructor() { this.on = false; this.b0 = 1; this.b1 = 0; this.b2 = 0; this.a1 = 0; this.a2 = 0; this.z1 = 0; this.z2 = 0; }
  set(tipo, f, q, db, sr) {
    if (!f) { this.on = false; this.z1 = 0; this.z2 = 0; return; }
    const w = (2 * Math.PI * Math.min(f, sr * 0.45)) / sr;
    const cs = Math.cos(w);
    const al = Math.sin(w) / (2 * q);
    let b0; let b1; let b2; let a0; let a1; let a2;
    if (tipo === 'lp') { b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = b0; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
    else if (tipo === 'hp') { b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = b0; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
    else { const A = 10 ** (db / 40); b0 = 1 + al * A; b1 = -2 * cs; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * cs; a2 = 1 - al / A; }
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = a1 / a0; this.a2 = a2 / a0;
    this.on = true;
  }
  run(x) {
    const y = this.b0 * x + this.z1;
    this.z1 = this.b1 * x - this.a1 * y + this.z2;
    this.z2 = this.b2 * x - this.a2 * y;
    return y;
  }
}

// reverberação (Freeverb, mono): 8 pentes com amortecimento e 4 passa-tudo
class Reverb {
  constructor(sr) {
    const k = sr / 44100;
    this.pentes = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617].map((n) => ({ b: new Float32Array(Math.round(n * k)), i: 0, f: 0 }));
    this.passa = [556, 441, 341, 225].map((n) => ({ b: new Float32Array(Math.round(n * k)), i: 0 }));
    this.fb = 0.84;
    this.amort = 0.2;
  }
  tamanho(t) { this.fb = 0.7 + 0.28 * t; this.amort = 0.4 - 0.25 * t; }
  limpar() { for (const c of [...this.pentes, ...this.passa]) { c.b.fill(0); c.f = 0; } }
  run(x) {
    const ent = x * 0.015;
    let s = 0;
    for (const c of this.pentes) {
      const y = c.b[c.i];
      c.f = y * (1 - this.amort) + c.f * this.amort;
      c.b[c.i] = ent + c.f * this.fb;
      if (++c.i >= c.b.length) c.i = 0;
      s += y;
    }
    for (const a of this.passa) {
      const bo = a.b[a.i];
      a.b[a.i] = s + bo * 0.5;
      if (++a.i >= a.b.length) a.i = 0;
      s = bo - s;
    }
    return s;
  }
}

class MudadorDeVoz extends AudioWorkletProcessor {
  constructor() {
    super();
    const sr = sampleRate;
    this.sr = sr;
    this.N = 16384;
    this.m = this.N - 1;
    this.ent = new Float32Array(this.N);
    this.w = 0; // quantas amostras já entraram (tempo absoluto)
    this.pMax = Math.ceil(sr / 70); // voz mais grave: 70 Hz
    this.pMin = Math.floor(sr / 1000);
    this.D = 128 + this.pMax + Math.ceil(this.pMax / 0.6) + 32; // atraso do tom (timbre mínimo 0,6)
    this.pSurdo = Math.round(sr * 0.005); // consoantes e respiração: grãos de 5 ms, sem mudar a nota
    // detecção da nota numa cópia com 1/4 das amostras
    this.dec = sr > 32000 ? 4 : 2;
    this.dN = 2048;
    this.dBuf = new Float32Array(this.dN);
    this.dw = 0;
    this.dSoma = 0;
    this.dConta = 0;
    this.lpz = 0;
    this.lpa = Math.exp((-2 * Math.PI * 1000) / sr);
    this.yinW = Math.round((0.02 * sr) / this.dec);
    this.dif = new Float32Array(Math.ceil(this.pMax / this.dec) + 3);
    this.det = []; // { t, P, voz, f0 }
    this.blocos = 0;
    // efeitos
    this.hp = new Biquad(); this.lp = new Biquad(); this.pk = new Biquad();
    this.rev = new Reverb(sr);
    this.combB = new Float32Array(2048); this.ci = 0;
    this.ecoB = new Float32Array(1 << Math.ceil(Math.log2(sr * 1.6))); this.ei = 0;
    this.ringF = 0; this.ringL = 0; this.tremF = 0; this.vibF = 0;
    this.env = 0; this.corte = 0;
    this.pE = 0; this.pS = 0; this.agc = 1; this.pA = 0; this.pB = 0; this.agc2 = 1; this.agcA = 1 / (0.25 * sr); // volume igual ao da voz original
    this.desV = 0; this.desAlvo = 0; this.desT = 0;
    this.vozes = [];
    this.psola = false;
    this.ativo = false;
    this.p = { ...PADRAO };
    this.port.onmessage = (e) => this.configurar(e.data);
  }

  configurar(d) {
    const p = { ...PADRAO, ...(d && typeof d === 'object' ? d : {}) };
    this.p = p;
    this.ativo = !!d && d.ativo !== false && Object.keys(d).length > 0;
    const sr = this.sr;
    this.hp.set('hp', p.hp, 0.707, 0, sr);
    this.lp.set('lp', p.lp, 0.707, 0, sr);
    this.pk.set('pk', p.pkF, p.pkQ || 1, p.pkDb, sr);
    this.rev.tamanho(Math.max(0, Math.min(1, p.revTam)));
    if (!p.revMix) this.rev.limpar();
    if (!p.ecoMix) this.ecoB.fill(0);
    if (!p.combMix) this.combB.fill(0);
    const quer = [{ st: 0, ft: 0, g: p.principal }, ...(Array.isArray(p.vozes) ? p.vozes.slice(0, 3) : [])];
    const psola = this.ativo && !!(p.tom || p.timbre || p.fixo || p.auto || p.vibSt || p.desafina || quer.length > 1 || p.seco);
    const inicio = this.w - this.D;
    if (psola !== this.psola || quer.length !== this.vozes.length) {
      this.vozes = quer.map((v, i) => ({ acc: this.vozes[i]?.acc || new Float32Array(this.N), sm: inicio, am: inicio, corr: 0 }));
      for (const v of this.vozes) v.acc.fill(0);
    }
    quer.forEach((v, i) => Object.assign(this.vozes[i], { st: +v.st || 0, ft: +v.ft || 0, g: typeof v.g === 'number' ? v.g : 1 }));
    this.psola = psola;
  }

  // ---------- nota da voz (YIN) ----------
  detectar() {
    const W = this.yinW;
    const dm = this.dN - 1;
    const tauMax = Math.min(Math.floor(this.pMax / this.dec) + 1, this.dif.length - 2);
    const tauMin = Math.max(2, Math.floor(this.pMin / this.dec));
    const base = this.dw - W - tauMax;
    const x = this.dBuf;
    let e = 0;
    for (let k = 0; k < W; k++) { const v = x[(base + k) & dm]; e += v * v; }
    const t = this.w - Math.round(((W / 2) + tauMax) * this.dec);
    if (Math.sqrt(e / W) < 0.004) { this.guardarDet(t, 0); return; }
    const d = this.dif;
    d[0] = 1;
    let soma = 0;
    for (let tau = 1; tau <= tauMax; tau++) {
      let s = 0;
      for (let k = 0; k < W; k++) {
        const df = x[(base + k) & dm] - x[(base + k + tau) & dm];
        s += df * df;
      }
      soma += s;
      d[tau] = soma > 0 ? (s * tau) / soma : 1;
    }
    let tau = -1;
    for (let k = tauMin; k < tauMax; k++) {
      if (d[k] < 0.15) {
        while (k + 1 < tauMax && d[k + 1] < d[k]) k++;
        tau = k;
        break;
      }
    }
    if (tau < 0) {
      let melhor = tauMin;
      for (let k = tauMin; k < tauMax; k++) if (d[k] < d[melhor]) melhor = k;
      if (d[melhor] < 0.3) tau = melhor;
    }
    if (tau < 0) { this.guardarDet(t, 0); return; }
    let tf = tau;
    const a = d[tau - 1]; const b = d[tau]; const c = d[tau + 1];
    const den = a - 2 * b + c;
    if (tau > 1 && tau < tauMax && Math.abs(den) > 1e-9) tf = tau + (a - c) / (2 * den);
    this.guardarDet(t, tf * this.dec);
  }

  guardarDet(t, P) {
    const voz = P > 0;
    const ult = this.det[this.det.length - 1];
    // suaviza saltos de oitava isolados
    if (voz && ult?.voz && (P / ult.P > 1.8 || ult.P / P > 1.8) && !this.saltou) { this.saltou = true; P = ult.P; } else this.saltou = false;
    this.det.push({ t, P: voz ? P : this.pSurdo, voz, f0: voz ? this.sr / P : 0 });
    if (this.det.length > 48) this.det.shift();
  }

  notaEm(t) {
    const L = this.det;
    for (let i = L.length - 1; i >= 0; i--) if (L[i].t <= t) return L[i];
    return L[0] || { P: this.pSurdo, voz: false, f0: 0 };
  }

  // nota mais próxima permitida na escala (meio-tons MIDI)
  naEscala(midi) {
    const esc = this.p.escala;
    const r = Math.round(midi);
    if (!Array.isArray(esc)) return r;
    let melhor = r;
    let dist = Infinity;
    for (let k = -6; k <= 6; k++) {
      const n = r + k;
      if (!esc[((n % 12) + 12) % 12]) continue;
      const dd = Math.abs(n - midi);
      if (dd < dist) { dist = dd; melhor = n; }
    }
    return melhor;
  }

  sintetizar(v, fim, extra) {
    const p = this.p;
    const m = this.m;
    const ent = this.ent;
    const ft = 2 ** ((p.timbre + v.ft) / 12);
    const f = Math.max(0.6, Math.min(1.7, ft));
    for (let guarda = 0; guarda < 400; guarda++) {
      const n = this.notaEm(v.sm);
      const P = n.P;
      const ho = P / f;
      if (v.sm - ho >= fim) break;
      if (v.am > v.sm || v.am < v.sm - 4 * P) v.am = v.sm;
      while (v.am + P <= v.sm) v.am += P;
      let hop = P;
      if (n.voz) {
        let semi = v.st + p.tom + extra;
        if (p.fixo) semi = 12 * Math.log2(p.fixo / n.f0) + v.st;
        if (p.auto) {
          const midi = 69 + 12 * Math.log2((n.f0 * 2 ** (semi / 12)) / 440);
          const alvo = this.naEscala(midi) - midi;
          if (p.auto === 1) v.corr = alvo;
          else v.corr += (alvo - v.corr) * (1 - Math.exp(-P / (p.autoVel * this.sr)));
          semi += v.corr;
        }
        const r = Math.max(0.25, Math.min(4, 2 ** (semi / 12)));
        hop = P / r;
      }
      const esc = Math.max(0.3, Math.min(2, f * Math.sqrt(hop / P))) * v.g;
      const j0 = Math.ceil(v.sm - ho);
      const j1 = Math.floor(v.sm + ho);
      const acc = v.acc;
      for (let j = j0; j <= j1; j++) {
        const rel = j - v.sm;
        const w = 0.5 + 0.5 * Math.cos((Math.PI * rel) / ho);
        const pos = v.am + rel * f;
        const i0 = Math.floor(pos);
        const fr = pos - i0;
        const a = ent[i0 & m];
        acc[j & m] += (a + (ent[(i0 + 1) & m] - a) * fr) * w * esc;
      }
      v.sm += hop;
    }
  }

  process(entradas, saidas) {
    const ent = entradas[0] && entradas[0][0];
    const sai = saidas[0][0];
    const n = sai.length;
    if (!this.ativo) {
      if (ent) sai.set(ent); else sai.fill(0);
      return true;
    }
    const p = this.p;
    const m = this.m;
    // guarda a entrada (e a cópia reduzida para achar a nota)
    for (let i = 0; i < n; i++) {
      const v = ent ? ent[i] : 0;
      this.ent[(this.w + i) & m] = v;
      if (this.psola) {
        this.lpz = v + (this.lpz - v) * this.lpa;
        this.dSoma += this.lpz;
        if (++this.dConta >= this.dec) {
          this.dBuf[this.dw & (this.dN - 1)] = this.dSoma / this.dec;
          this.dw++;
          this.dSoma = 0;
          this.dConta = 0;
        }
      }
    }
    this.w += n;
    const passo = n / this.sr;
    let extra = 0;
    if (this.psola) {
      if ((++this.blocos & 1) === 0) this.detectar();
      // vibrato e desafinado (em meio-tons)
      this.vibF += 2 * Math.PI * p.vibHz * passo;
      if (this.vibF > 1e4) this.vibF -= 2 * Math.PI * 1000;
      extra = p.vibSt * Math.sin(this.vibF);
      if (p.desafina) {
        this.desT -= passo;
        if (this.desT <= 0) { this.desT = 0.5 + Math.random() * 0.6; this.desAlvo = (Math.random() * 2 - 1) * p.desafina; }
        this.desV += (this.desAlvo - this.desV) * Math.min(1, passo * 3);
        extra += this.desV;
      }
      const tOut = this.w - this.D;
      for (const v of this.vozes) this.sintetizar(v, tOut + n, extra);
    }
    const tOut = this.w - this.D;
    const sr = this.sr;
    const combLen = Math.max(1, Math.min(2000, Math.round((p.combMs / 1000) * sr)));
    const ecoLen = Math.max(1, Math.min(this.ecoB.length - 1, Math.round((p.ecoMs / 1000) * sr)));
    const em = this.ecoB.length - 1;
    const drive = p.drive > 0 ? 1 + p.drive : 0;
    const tanhD = drive ? Math.tanh(drive) : 1;
    for (let i = 0; i < n; i++) {
      let x;
      if (this.psola) {
        const idx = (tOut + i) & m;
        x = 0;
        for (const v of this.vozes) { x += v.acc[idx]; v.acc[idx] = 0; }
        if (p.seco) x += this.ent[idx] * p.seco;
        const xi = this.ent[idx];
        this.pE += (xi * xi - this.pE) * this.agcA;
        this.pS += (x * x - this.pS) * this.agcA;
        if (this.pE > 1e-7 && this.pS > 1e-9) {
          const alvo = Math.max(0.4, Math.min(3, Math.sqrt(this.pE / this.pS)));
          this.agc += (alvo - this.agc) * 0.0005;
        }
        x *= this.agc;
      } else x = ent ? ent[i] : 0;
      if (p.ringMix) {
        this.ringL += (2 * Math.PI * p.ringLfoHz) / sr;
        this.ringF += (2 * Math.PI * p.ringHz * (1 + p.ringLfo * Math.sin(this.ringL))) / sr;
        if (this.ringF > 1e4) this.ringF -= 2 * Math.PI * 1000;
        if (this.ringL > 1e4) this.ringL -= 2 * Math.PI * 1000;
        x = x * (1 - p.ringMix) + x * Math.sin(this.ringF) * p.ringMix * 1.4;
      }
      if (p.combMix) {
        const y = x + p.combFb * this.combB[(this.ci - combLen) & 2047];
        this.combB[this.ci & 2047] = y;
        this.ci++;
        x = x * (1 - p.combMix) + y * p.combMix * (1 - p.combFb * 0.5);
      }
      const antes = x;
      if (drive) x = Math.tanh(x * drive) / tanhD;
      if (this.hp.on) x = this.hp.run(x);
      if (this.lp.on) x = this.lp.run(x);
      if (this.pk.on) x = this.pk.run(x);
      if (drive || this.hp.on || this.lp.on || this.pk.on) { // distorção e filtros não mudam o volume
        this.pA += (antes * antes - this.pA) * this.agcA;
        this.pB += (x * x - this.pB) * this.agcA;
        if (this.pA > 1e-7 && this.pB > 1e-9) this.agc2 += (Math.max(0.25, Math.min(4, Math.sqrt(this.pA / this.pB))) - this.agc2) * 0.0005;
        x *= this.agc2;
      }
      if (p.tremProf) {
        this.tremF += (2 * Math.PI * p.tremHz) / sr;
        if (this.tremF > 1e4) this.tremF -= 2 * Math.PI * 1000;
        x *= 1 - p.tremProf * (0.5 + 0.5 * Math.sin(this.tremF));
      }
      const ax = Math.abs(x);
      this.env += (ax - this.env) * (ax > this.env ? 0.01 : 0.0004);
      if (p.chiado) x += (Math.random() * 2 - 1) * p.chiado * Math.min(1, this.env * 10);
      if (p.cortes) {
        if (this.corte > 0) { this.corte--; x *= 0.04; }
        else if (Math.random() < p.cortes / (sr * 0.3)) this.corte = Math.round(sr * (0.03 + Math.random() * 0.1));
      }
      if (p.ecoMix) {
        const y = this.ecoB[(this.ei - ecoLen) & em];
        this.ecoB[this.ei & em] = x + y * p.ecoFb;
        this.ei++;
        x += y * p.ecoMix;
      }
      if (p.revMix) x = x * (1 - p.revMix * 0.4) + this.rev.run(x) * p.revMix * 2;
      x *= p.ganho;
      const s = Math.abs(x);
      if (s > 0.9) x = Math.sign(x) * (0.9 + 0.1 * Math.tanh((s - 0.9) / 0.1)); // nunca estoura
      sai[i] = x;
    }
    return true;
  }
}

registerProcessor('mudador-de-voz', MudadorDeVoz);
