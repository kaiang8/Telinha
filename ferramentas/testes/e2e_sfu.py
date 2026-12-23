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
    srv = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "server.js")], env=ENV, stdout=open("/tmp/sfu/srv.txt", "w"), stderr=subprocess.STDOUT)
    time.sleep(1.5)
    try:
        async with async_playwright() as pw:
            br = await pw.chromium.launch(executable_path="/usr/bin/google-chrome", args=ARGS)
            eng = await (await br.new_context()).new_page(); await eng.goto(MOCK + "/engine.html")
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
                txt = await p.inner_text(".admin-body")
                if acao: await p.click(f"[data-act={acao}]"); await p.wait_for_timeout(1200)
                await p.keyboard.press("Escape"); await p.wait_for_timeout(300)
                return txt
            vendo = """() => { const v = document.querySelector('.tile:not(.me) video'); return v ? { w: v.videoWidth, t: v.currentTime, q: document.querySelector('.tile:not(.me) .t-qual')?.textContent || '' } : null; }"""
            async def anda(p):
                a = await p.evaluate(vendo); await p.wait_for_timeout(1500); b = await p.evaluate(vendo)
                return bool(a and b and b["w"] > 0 and b["t"] > a["t"])
            ana = await nova("Ana", admin=True)
            ok((await cfg(ana)).get("sfu") is False, "começa desligado")
            txt = await painel(ana, "sfu-ligar")
            ok("Repetidor da transmissão" in txt and "desligado" in txt, "painel mostra o repetidor parado")
            await ana.wait_for_timeout(1500)
            ok((await cfg(ana)).get("sfu") is True, "admin ligou: config diz ligado")
            beto = await nova("Beto"); caio = await nova("Caio")
            for p in (ana, beto, caio): await p.click(".channel[data-ch='sala-1']"); await p.wait_for_timeout(300)
            # só o Beto assistindo: direto
            await caio.evaluate("1")
            await caio.click(".channel[data-ch='jogatina']"); await caio.wait_for_timeout(300)
            await ana.click("#shareBtn"); await ana.wait_for_timeout(6000)
            ok(await anda(beto), "uma pessoa: o Beto vê (direto)")
            ok("publicar" not in ctrl()["log"], "uma pessoa: não usou o repetidor")
            # o Caio entra: 2 pessoas, passa para o repetidor
            await caio.click(".channel[data-ch='sala-1']"); await caio.wait_for_timeout(12000)
            log = ctrl()["log"]; print("   log:", log)
            ok(log.count("publicar") == 1, "duas pessoas: publicou uma vez no repetidor")
            ok(log.count("puxar") >= 2, "as duas pessoas puxaram do repetidor")
            ok(await anda(beto) and await anda(caio), "Beto e Caio veem pelo repetidor")
            tile = await ana.evaluate("[...document.querySelectorAll('.tile .t-state')].map((x) => x.textContent).join(' | ')")
            print("   quadro da Ana:", tile[:160])
            ok("2 pessoas assistindo" in tile and "repetidor" in tile, "quem transmite vê 2 pessoas pelo repetidor")
            som = await caio.evaluate("(() => { const v = document.querySelector('.tile:not(.me) video'); return v && v.srcObject ? v.srcObject.getAudioTracks().length : -1; })()")
            ok(som >= 1, f"o som também vem pelo repetidor ({som})")
            # o admin desliga: voltam para o direto
            await painel(ana, "sfu-desligar"); await ana.wait_for_timeout(9000)
            ok((await cfg(ana)).get("sfu") is False, "desligado")
            ok(await anda(beto) and await anda(caio), "desligado: os dois continuam vendo (direto)")
            n_puxar = ctrl()["log"].count("puxar")
            # liga de novo e passa da trava: volta para o direto sozinho
            await painel(ana, "sfu-ligar"); await ana.wait_for_timeout(1000)
            # força as duas pessoas a pedirem de novo (para passar pelo repetidor)
            for p in (beto, caio): await p.click(".channel[data-ch='jogatina']"); await p.wait_for_timeout(300)
            for p in (beto, caio): await p.click(".channel[data-ch='sala-1']"); await p.wait_for_timeout(300)
            await ana.wait_for_timeout(10000)
            ok(ctrl()["log"].count("puxar") > n_puxar, "religado: voltaram para o repetidor")
            ctrl("?uso=800000000000")
            await ana.wait_for_timeout(12000)
            ok((await cfg(ana)).get("sfu") is False, "passou da trava: o repetidor parou sozinho")
            txt = await painel(ana, None)
            ok("limite" in txt, "o painel diz que chegou no limite")
            ok(await anda(beto) and await anda(caio), "depois da trava: os dois continuam vendo (direto)")
            ok(not erros, f"sem erros JS: {erros}")
            await br.close()
    finally:
        srv.terminate(); mock.terminate()
    print("FALHAS:", falhas or "nenhuma")
asyncio.run(main())
