from kit import *
K = 'cinema'
def lampadas(img, zona=None, vmin=235):
    rgb = img[..., :3].astype(np.uint8)
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV_FULL)
    sel = ((hsv[..., 2] >= vmin) & (hsv[..., 1] < 150) & (img[..., 3] > 200)).astype(np.uint8)
    if zona is not None: sel &= zona
    n, lab, st, cen = cv2.connectedComponentsWithStats(sel, 8)
    pts = [(float(cen[i][0]), float(cen[i][1]), int(st[i, 4])) for i in range(1, n) if 4 <= st[i, 4] <= 120]
    out = []  # junta pedaços da mesma lâmpada
    for p in sorted(pts, key=lambda q: -q[2]):
        if all(np.hypot(p[0] - q[0], p[1] - q[1]) > 14 for q in out): out.append(p)
    return out
def brilhos(shape, pts, raio):
    o = np.zeros(shape[:2] + (4,), np.float32)
    yy, xx = np.mgrid[:shape[0], :shape[1]]
    a = np.zeros(shape[:2], np.float32)
    for x, y, _ in pts:
        d = np.hypot(xx - x, yy - y); a = np.maximum(a, np.clip(1 - d / raio, 0, 1) ** 1.5)
    o[..., 0] = 255; o[..., 1] = 236; o[..., 2] = 150; o[..., 3] = a * 255
    return o
def tirar_feixes(img, zonas):
    """os fachos de luz desenhados (meio transparentes, sem contorno escuro) saem"""
    H, W = img.shape[:2]
    a = img[..., 3] / 255; v = img[..., :3].max(-1)
    area = np.zeros((H, W), np.uint8)
    for z in zonas: area |= mascara_poli(img.shape, z)
    passa = ((v > 80) | (a < 0.5)).astype(np.uint8) & area
    n, lab = cv2.connectedComponents(passa, connectivity=4)
    sem = (a < 0.05) & (area == 1)
    fx = np.isin(lab, np.unique(lab[sem])) & (lab > 0)
    o = img.copy(); o[..., 3] *= ~fx; return o
# ---------- moldura
m = abrir(K + '-m'); cx, cy, r = furo(m); tr, pt, k = transformador(cx, cy, r)
m3 = tr(m); salvar(m3, K + '-m-inteira')
yy, xx = np.mgrid[:320, :320]
anel = ((np.hypot(xx - 160, yy - 160) > 95) & (np.hypot(xx - 160, yy - 160) < 128)).astype(np.uint8)
anel &= 1 - mascara_poli((320, 320), [(245, 105), (305, 105), (305, 285), (245, 285)])  # estatueta
anel &= 1 - mascara_poli((320, 320), [(150, 210), (240, 210), (240, 280), (150, 280)])  # rolo
anel &= 1 - mascara_poli((320, 320), [(20, 50), (120, 50), (120, 160), (20, 160)])  # claquete
L = lampadas(m3, anel)
L.sort(key=lambda p: (np.degrees(np.arctan2(p[1] - 160, p[0] - 160)) + 360 + 90) % 360)  # do topo, sentido horário
print('lampadas moldura', len(L)); print([(round(x), round(y)) for x, y, _ in L])
claq = mascara_poli(m3.shape, [(22, 70), (95, 50), (118, 135), (40, 158)])
braco = mascara_poli(m3.shape, [(24, 76), (88, 56), (96, 80), (32, 104)])
rolo = mascara_poli(m3.shape, [(158, 218), (234, 218), (234, 272), (158, 272)])
salvar(camada(m3, claq & (1 - braco)), K + '-m-claquete'); salvar(camada(m3, braco), K + '-m-braco'); salvar(camada(m3, rolo), K + '-m-rolo')
u = m3.astype(np.uint8); mk = cv2.dilate(claq | rolo, np.ones((5, 5), np.uint8))
base = np.dstack([cv2.inpaint(np.ascontiguousarray(u[..., :3]), mk, 6, cv2.INPAINT_TELEA), cv2.inpaint(np.ascontiguousarray(u[..., 3]), mk, 6, cv2.INPAINT_TELEA)]).astype(np.float32)
salvar(base, K + '-m')
open('cinema-lampadas.json', 'w').write(str([(round(x, 1), round(y, 1)) for x, y, _ in L]))
# ---------- borda
b = abrir(K + '-b'); H, W = b.shape[:2]
b = tirar_feixes(b, [(40, 60), (150, 60), (150, 215), (40, 215)] and [[(40, 70), (160, 70), (160, 205), (40, 205)], [(260, 70), (375, 70), (375, 205), (260, 205)]])
LB = lampadas(b, 1 - mascara_poli(b.shape, [(345, 75), (405, 75), (405, 205), (345, 205)]), 238); print('lampadas borda', len(LB))
LB.sort(key=lambda p: (p[1] > H / 2, p[0] if p[1] < H / 2 else -p[0]))
for g in range(3):
    salvar(brilhos(b.shape, LB[g::3], 9), f'{K}-b-luz{g + 1}')
est = mascara_poli(b.shape, [(354, 80), (400, 80), (402, 202), (348, 202)])
hsv = cv2.cvtColor(b[..., :3].astype(np.uint8), cv2.COLOR_RGB2HSV_FULL).astype(np.float32)
hh = hsv[..., 0] * 360 / 256
vermelho = ((hh < 22) | (hh > 335)) & (hsv[..., 1] > 110)
ouro = (~vermelho) & (b[..., 3] > 100) & (est == 1)
ouro = cv2.morphologyEx(ouro.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(ouro, 8); ouro = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 40]).astype(np.uint8)
ouro = cv2.morphologyEx(ouro, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
ys, xs = np.where(ouro); print('estatueta', xs.min(), xs.max(), ys.min(), ys.max())
salvar(camada(b, ouro)[ys.min():ys.max() + 1, xs.min():xs.max() + 1], K + '-b-estatueta')
u = b.astype(np.uint8); mk = cv2.dilate(ouro, np.ones((5, 5), np.uint8))
b2 = np.dstack([cv2.inpaint(np.ascontiguousarray(u[..., :3]), mk, 7, cv2.INPAINT_TELEA), u[..., 3]]).astype(np.float32)
salvar(b2, K + '-b')
# rolo de filme do canto (círculo)
g = cv2.cvtColor(b[..., :3].astype(np.uint8), cv2.COLOR_RGB2GRAY)
c = cv2.HoughCircles(cv2.GaussianBlur(g, (3, 3), 0), cv2.HOUGH_GRADIENT, 1, 30, param1=120, param2=22, minRadius=28, maxRadius=45)
c = [x for x in c[0] if x[0] < 120 and x[1] > 100]; print('rolo', c[:1])
rx, ry, rr = c[0]; rr += 2
y0, y1, x0, x1 = int(ry - rr), int(ry + rr) + 1, int(rx - rr), int(rx + rr) + 1
pad = np.zeros((y1 - y0, x1 - x0, 4), np.float32)
src = camada(b, mascara_circ(b.shape, rx, ry, rr))
sy0, sx0 = max(0, y0), max(0, x0)
pad[sy0 - y0:min(H, y1) - y0, sx0 - x0:min(W, x1) - x0] = src[sy0:min(H, y1), sx0:min(W, x1)]
salvar(pad, K + '-b-rolo'); print('rolo caixa', x0, y0, x1 - x0)
# ---------- título
t = abrir(K + '-t'); TH, TW = t.shape[:2]
t = tirar_feixes(t, [[(100, 0), (300, 0), (300, 92), (100, 92)], [(360, 0), (560, 0), (560, 92), (360, 92)]])
LT = lampadas(t, mascara_poli(t.shape, [(120, 80), (540, 80), (540, 195), (120, 195)]), 238); print('lampadas titulo', len(LT))
LT.sort(key=lambda p: np.arctan2(p[1] - 140, p[0] - 330))
for gi in range(3): salvar(brilhos(t.shape, LT[gi::3], 8), f'{K}-t-luz{gi + 1}')
est = mascara_poli(t.shape, [(285, 160), (375, 160), (375, 238), (285, 238)])
hsv = cv2.cvtColor(t[..., :3].astype(np.uint8), cv2.COLOR_RGB2HSV_FULL).astype(np.float32)
ouro = (((hsv[..., 0] * 360 / 256 > 30) & (hsv[..., 0] * 360 / 256 < 62) & (hsv[..., 1] > 80)) | (hsv[..., 2] < 50)) & (t[..., 3] > 100) & (est == 1)
ouro = cv2.morphologyEx(ouro.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
n, lab, st, cen = cv2.connectedComponentsWithStats(ouro, 8); i = 1 + np.argmax(st[1:, 4]); ouro = (lab == i).astype(np.uint8)
print('estrela', cen[i])
salvar(camada(t, ouro), K + '-t-estrela')
salvar(t, K + '-t')
print(K, [round(v, 1) for v in (cx, cy, r, k)], W, H, TW, TH)
