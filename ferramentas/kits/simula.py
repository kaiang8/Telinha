import numpy as np, sys
from PIL import Image
def recolorir(img, mapa, refs, c1, c2):
    o = img.astype(np.float32); m = mapa.astype(np.float32) / 255
    v = o[..., :3].max(-1) / 255
    out = o[..., :3].copy()
    res = np.zeros_like(out); wsum = np.zeros(v.shape)
    for w, ref, cor in [(m[..., 0], refs[0], c1), (m[..., 1], refs[1], c2)]:
        C = np.array([int(cor[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
        s = v / ref
        cl = np.where(s[..., None] <= 1, C * s[..., None], C + (255 - C) * np.clip((s[..., None] - 1) / max(1 / ref - 1, 1e-3), 0, 1))
        res += cl * w[..., None]; wsum += w
    out = out * (1 - wsum[..., None]) + res
    return np.dstack([np.clip(out, 0, 255), o[..., 3]]).astype(np.uint8)
def mostrar(nomes_refs, cores, saida, fundo=(40, 44, 52)):
    linhas = []
    for nome, refs in nomes_refs:
        img = np.array(Image.open(nome + '.png')); mp = np.array(Image.open(nome + '-mapa.png'))
        tiras = []
        for c1, c2 in cores:
            r = Image.fromarray(recolorir(img, mp, refs, c1, c2) if c1 else img)
            bg = Image.new('RGBA', r.size, fundo + (255,)); bg.alpha_composite(r); tiras.append(bg)
        w = sum(t.size[0] for t in tiras); h = tiras[0].size[1]
        L = Image.new('RGBA', (w, h)); x = 0
        for t in tiras: L.paste(t, (x, 0)); x += t.size[0]
        linhas.append(L)
    W = max(l.size[0] for l in linhas); H = sum(l.size[1] for l in linhas)
    F = Image.new('RGBA', (W, H)); y = 0
    for l in linhas: F.paste(l, (0, y)); y += l.size[1]
    F.save(saida)
