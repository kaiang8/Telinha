import numpy as np, cv2
from PIL import Image, ImageDraw
import os
DEST = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'premios') + os.sep  # a arte vai direto para o site
def abrir(n): return np.array(Image.open(n + '.png')).astype(np.float32)
def salvar(arr, nome, dest=True):
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    im.save('out-' + nome + '.png')
    if dest: im.save(DEST + nome + '.webp', quality=90, method=6)
def furo(m):
    """círculo do furo da moldura: (cx, cy, r)"""
    op = (m[..., 3] > 128).astype(np.uint8)
    n, lab = cv2.connectedComponents(1 - op, 4)
    H, W = op.shape
    # o componente transparente que não encosta na borda e é o maior
    melhor, area = None, 0
    for i in range(1, n):
        ys, xs = np.where(lab == i)
        if ys.min() == 0 or xs.min() == 0 or ys.max() == H - 1 or xs.max() == W - 1: continue
        if len(ys) > area: melhor, area = i, len(ys)
    hole = (lab == melhor).astype(np.uint8)
    cs, _ = cv2.findContours(hole, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    p = max(cs, key=len)[:, 0, :].astype(float)
    def fit(p):
        x, y = p[:, 0], p[:, 1]; A = np.column_stack([x, y, np.ones_like(x)]); b = x * x + y * y
        c = np.linalg.lstsq(A, b, rcond=None)[0]; cx, cy = c[0] / 2, c[1] / 2; return cx, cy, np.sqrt(c[2] + cx * cx + cy * cy)
    cx, cy, r = fit(p)
    for _ in range(3):
        d = np.abs(np.hypot(p[:, 0] - cx, p[:, 1] - cy) - r); cx, cy, r = fit(p[d < np.percentile(d, 70)])
    return cx, cy, r
def transformador(cx, cy, r, alvo=87, tam=320):
    k = alvo / r
    M = np.float32([[k, 0, tam / 2 - cx * k], [0, k, tam / 2 - cy * k]])
    def tr(img):
        a = img[..., 3:4] / 255
        pm = np.dstack([img[..., :3] * a, img[..., 3:4]])
        o = np.clip(cv2.warpAffine(pm, M, (tam, tam), flags=cv2.INTER_LANCZOS4, borderValue=0), 0, 255)
        aa = np.maximum(o[..., 3:4], 1e-3) / 255
        return np.dstack([np.clip(o[..., :3] / aa, 0, 255), o[..., 3:4]])
    def pt(x, y): return (x * k + tam / 2 - cx * k, y * k + tam / 2 - cy * k)
    return tr, pt, k
def grade(img, nome, z=3, passo=10, caixa=None):
    im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
    if caixa: im = im.crop(caixa)
    x0, y0 = (caixa[0], caixa[1]) if caixa else (0, 0)
    bg = Image.new('RGBA', im.size, (255, 0, 255, 255)); bg.alpha_composite(im)
    bg = bg.resize((im.size[0] * z, im.size[1] * z), Image.NEAREST); d = ImageDraw.Draw(bg)
    for x in range(x0 - x0 % passo + passo, x0 + im.size[0], passo):
        X = (x - x0) * z; d.line([(X, 0), (X, bg.size[1])], fill=(0, 0, 0, 70)); d.text((X + 1, 1), str(x), fill=(0, 0, 0))
    for y in range(y0 - y0 % passo + passo, y0 + im.size[1], passo):
        Y = (y - y0) * z; d.line([(0, Y), (bg.size[0], Y)], fill=(0, 0, 0, 70)); d.text((1, Y + 1), str(y), fill=(0, 0, 0))
    bg.convert('RGB').save(nome)
def mascara_poli(shape, pts):
    m = np.zeros(shape[:2], np.uint8); cv2.fillPoly(m, [np.array(pts, np.int32)], 1); return m
def mascara_circ(shape, cx, cy, r):
    m = np.zeros(shape[:2], np.uint8); cv2.circle(m, (int(round(cx)), int(round(cy))), int(round(r)), 1, -1); return m
def camada(img, mask, suave=3):
    o = img.copy(); m = mask.astype(np.float32)
    if suave: m = cv2.GaussianBlur(m, (suave, suave), 0)
    o[..., 3] *= m; return o
def placa(t):
    """a placa escura do título (onde vai o texto): caixa do maior pedaço escuro e liso"""
    rgb = t[..., :3].astype(np.uint8); v = rgb.max(-1)
    esc = ((v < 70) & (t[..., 3] > 200)).astype(np.uint8)
    esc = cv2.morphologyEx(esc, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(esc, 8)
    i = 1 + np.argmax(st[1:, 4]); x, y, w, h = st[i, :4]
    return x, y, w, h
