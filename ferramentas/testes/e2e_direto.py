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
    env = {k: v for k, v in ENV.items() if not k.startswith("CLOUDFLARE_")}
    srv = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "server.js")], env=env, stdout=open("/tmp/sfu/srv3.txt", "w"), stderr=subprocess.STDOUT)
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
            vendo = """() => { const v = document.querySelector('.tile:not(.me) video'); return v ? { w: v.videoWidth, t: v.currentTime } : null; }"""
            async def anda(p):
                a = await p.evaluate(vendo); await p.wait_for_timeout(1500); b = await p.evaluate(vendo)
                return bool(a and b and b["w"] > 0 and b["t"] > a["t"])
            ana = await nova("Ana", admin=True); beto = await nova("Beto"); caio = await nova("Caio"); duda = await nova("Duda")
            for p in (ana, beto, caio, duda): await p.click(".channel[data-ch='sala-1']"); await p.wait_for_timeout(300)
            await ana.click("#shareBtn"); await ana.wait_for_timeout(9000)
            ok(all([await anda(beto), await anda(caio), await anda(duda)]), "sem repetidor: 3 pessoas veem pelo direto")
            est = await ana.evaluate("[...document.querySelectorAll('.tile .t-state')].map((x) => x.textContent).join(' | ')")
            print("   ", est)
            ok("3 pessoas assistindo" in est and "para cada" in est, "quem transmite vê 3 pessoas, Mbps para cada")
            await ana.click("#adminBtn"); await ana.wait_for_timeout(600); await ana.click("[data-tab=servidor]"); await ana.wait_for_timeout(900)
            ok("Repetidor" not in await ana.inner_text(".admin-body"), "sem as variáveis, o painel não mostra o repetidor")
            await ana.keyboard.press("Escape")
            # troca de tela no meio (só a imagem)
            await duda.click("[data-act=sem-som]", force=True) if await duda.locator(".tile [data-act=sem-som]").count() else None
            await ana.click("#shareBtn"); await ana.wait_for_timeout(1500)
            ok(not erros, f"sem erros JS: {erros}")
            await br.close()
    finally:
        srv.terminate()
    print("FALHAS:", falhas or "nenhuma")
asyncio.run(main())
