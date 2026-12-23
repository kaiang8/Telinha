import asyncio, subprocess, os, time, json, urllib.request
from playwright.async_api import async_playwright
MOCK = "http://localhost:3299"
ENV = dict(os.environ, PORT="3285", DATA_FILE="/tmp/sfu/d.json", ADMIN_SENHA="admin12345", TURN_CONFERIR_MS="4000",
           CLOUDFLARE_SFU_ID="app-teste", CLOUDFLARE_SFU_TOKEN="segredo-teste", CLOUDFLARE_SFU_API=MOCK + "/v1",
           CLOUDFLARE_CONTA_ID="0123456789abcdef0123456789abcdef", CLOUDFLARE_TOKEN_USO="token-uso", CLOUDFLARE_API=MOCK + "/client/v4")
ENV.pop("UPSTASH_REDIS_REST_URL", None)
TELA = """navigator.mediaDevices.getDisplayMedia = async () => {
  const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const g = c.getContext('2d'); let n = 0;
  setInterval(() => { n++; g.fillStyle = `hsl(${n * 5 % 360} 60% 40%)`; g.fillRect(0, 0, 1280, 720); g.fillStyle = '#fff'; g.font = 'bold 80px sans-serif'; g.fillText('TELA ' + n, 400, 380); }, 50);
  const s = c.captureStream(20);
  const ac = new AudioContext(); const o = ac.createOscillator(); const d = ac.createMediaStreamDestination(); o.connect(d); o.start();
  s.addTrack(d.stream.getAudioTracks()[0]); return s;
};"""
ARGS = ["--autoplay-policy=no-user-gesture-required", "--disable-features=WebRtcHideLocalIpsWithMdns"]
falhas = []
def ok(c, m):
    print(("OK  " if c else "FALHOU ") + m, flush=True)
    if not c: falhas.append(m)
def ctrl(q=""):
    return json.load(urllib.request.urlopen(MOCK + "/controle" + q))
async def main():
    subprocess.run("mkdir -p /tmp/sfu; rm -f /tmp/sfu/*.json", shell=True)
    mock = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "mock_sfu.js")], stdout=open("/tmp/sfu/mock.txt", "w"), stderr=subprocess.STDOUT)
    time.sleep(0.8)
    # 1) chave errada: ligar não adianta, o painel explica
    srv = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "server.js")], env={**ENV, "CLOUDFLARE_SFU_TOKEN": "errada"}, stdout=open("/tmp/sfu/srv1.txt", "w"), stderr=subprocess.STDOUT)
    time.sleep(1.5)
    try:
        async with async_playwright() as pw:
            br = await pw.chromium.launch(executable_path="/usr/bin/google-chrome", args=ARGS)
            erros = []
            async def nova(n, admin=False):
                ctx = await br.new_context(viewport={"width": 1280, "height": 800})
                await ctx.add_init_script(TELA)
                p = await ctx.new_page(); p.on("pageerror", lambda e: erros.append(f"[{n}] {e}"))
                await p.goto("http://localhost:3285"); await p.fill("#nameInput", n)
                if admin: await p.click("#adminToggle"); await p.fill("#adminInput", "admin12345")
                await p.click("#loginBtn"); await p.wait_for_selector("#app:not([hidden])"); await p.wait_for_timeout(300)
                return p
            cfg = lambda p: p.evaluate("fetch('/api/config').then((r) => r.json())")
            async def painel(p, acao):
                await p.click("#adminBtn"); await p.wait_for_timeout(600); await p.click("[data-tab=servidor]"); await p.wait_for_timeout(900)
                if acao: await p.click(f"[data-act={acao}]"); await p.wait_for_timeout(1500)
                txt = await p.inner_text(".admin-body")
                await p.keyboard.press("Escape"); await p.wait_for_timeout(300)
                return txt
            vendo = """() => { const v = document.querySelector('.tile:not(.me) video'); return v ? { w: v.videoWidth, t: v.currentTime } : null; }"""
            async def anda(p):
                a = await p.evaluate(vendo); await p.wait_for_timeout(1500); b = await p.evaluate(vendo)
                return bool(a and b and b["w"] > 0 and b["t"] > a["t"])
            ana = await nova("Ana", admin=True)
            await painel(ana, "sfu-ligar"); await ana.wait_for_timeout(1000)
            txt = await painel(ana, None)
            ok("chave do repetidor não funcionou" in txt, "chave errada: o painel explica")
            ok((await cfg(ana)).get("sfu") is False, "chave errada: continua parado")
            await br.close()
        srv.terminate(); srv.wait()
        # 2) chave certa, mas o repetidor não responde (sem o "engine"): quem transmite volta para o direto
        subprocess.run("rm -f /tmp/sfu/*.json", shell=True)
        srv = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "server.js")], env=ENV, stdout=open("/tmp/sfu/srv2.txt", "w"), stderr=subprocess.STDOUT)
        time.sleep(1.5)
        async with async_playwright() as pw:
            br = await pw.chromium.launch(executable_path="/usr/bin/google-chrome", args=ARGS)
            eng = await (await br.new_context()).new_page(); await eng.goto(MOCK + "/engine.html")
            ctrl("?falhar=1")
            ana = await nova("Ana", admin=True)
            await painel(ana, "sfu-ligar"); await ana.wait_for_timeout(1000)
            ok((await cfg(ana)).get("sfu") is True, "ligado")
            beto = await nova("Beto"); caio = await nova("Caio")
            for p in (ana, beto, caio): await p.click(".channel[data-ch='sala-1']"); await p.wait_for_timeout(300)
            await ana.click("#shareBtn"); await ana.wait_for_timeout(15000)
            ok(ctrl()["log"].count("publicar") == 1, "tentou publicar")
            ok(await anda(beto) and await anda(caio), "o repetidor não respondeu: os dois veem pelo direto")
            ok(not erros, f"sem erros JS: {erros}")
            await br.close()
    finally:
        srv.terminate(); mock.terminate()
    print("FALHAS:", falhas or "nenhuma")
asyncio.run(main())
