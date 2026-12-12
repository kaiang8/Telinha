import numpy as np, cv2
from PIL import Image
from mapas import mapa_de_cor
t = np.array(Image.open('t1.png')).astype(np.float32)  # 674x246
H, W = t.shape[:2]
a = t[..., 3] / 255
hsv = cv2.cvtColor(t[..., :3].astype(np.uint8), cv2.COLOR_RGB2HSV_FULL)
v = hsv[..., 2]
# 1) raios desenhados: a partir do fundo transparente, avança por tudo que não é contorno escuro
def poli(pts):
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array(pts, np.int32)], 1); return m
area = poli([(55, 0), (190, 0), (190, 100), (55, 100)]) | poli([(450, 0), (650, 0), (650, 100), (450, 100)])
passa = ((v > 75) | (a < 0.5)).astype(np.uint8) & area
n, lab = cv2.connectedComponents(passa, connectivity=4)
semente = (a < 0.05) & (area == 1)
raios = np.isin(lab, np.unique(lab[semente])) & (lab > 0)
# deixa uma faixa de 1 px de transição na beira (anti-serrilhado)
raios_d = raios.astype(np.float32)
t2 = t.copy(); t2[..., 3] = t[..., 3] * (1 - raios_d)
Image.fromarray(t2.astype(np.uint8)).save('t-semraios.png')
print('px de raio tirados', raios.sum())
# 2) tira sobras pequenas soltas
op = (t2[..., 3] > 25).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(op, 8)
for i in range(1, n):
    if st[i, 4] < 60: t2[lab == i, 3] = 0
yy, xx = np.mgrid[:H, :W]
# 3) bola dourada: círculo
g = cv2.cvtColor(t2[..., :3].astype(np.uint8), cv2.COLOR_RGB2GRAY)
c = cv2.HoughCircles(cv2.GaussianBlur(g, (3, 3), 0), cv2.HOUGH_GRADIENT, 1, 30, param1=120, param2=22, minRadius=34, maxRadius=48)
c = [x for x in c[0] if x[0] < 120] if c is not None else []
print('bola', c[:2])
bx, by, br = (float(c[0][0]), float(c[0][1]), float(c[0][2]) + 2) if c else (71.7, 152, 43)
dd = np.sqrt((xx - bx) ** 2 + (yy - by) ** 2)
bola = t2.copy(); bola[..., 3] *= np.clip(br + 0.5 - dd, 0, 1)
Image.fromarray(bola.astype(np.uint8)).save('fut-t-bola.png')
# 4) apito: polígono
pa = np.array([(299, 214), (329, 193), (343, 188), (354, 189), (364, 194), (371, 204), (372, 222), (368, 233), (358, 239), (346, 237), (338, 230), (324, 238), (320, 246), (299, 246)])
ma = np.zeros((H, W), np.uint8); cv2.fillPoly(ma, [pa], 1)
ma = cv2.dilate(ma, np.ones((3, 3), np.uint8))
_hsv = cv2.cvtColor(t2[..., :3].astype(np.uint8), cv2.COLOR_RGB2HSV_FULL).astype(np.float32)
_verde = (_hsv[..., 0] * 360 / 256 > 70) & (_hsv[..., 0] * 360 / 256 < 170) & (_hsv[..., 1] > 50)
ma_apito = (ma & ~_verde).astype(np.uint8)
ma_apito = cv2.morphologyEx(ma_apito, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
n_, lab_, st_, _ = cv2.connectedComponentsWithStats(ma_apito, 8)
ma_apito = (lab_ == 1 + np.argmax(st_[1:, 4])).astype(np.uint8)
apito = t2.copy(); apito[..., 3] *= cv2.GaussianBlur(cv2.dilate(ma_apito, np.ones((3, 3), np.uint8)).astype(np.float32), (3, 3), 0)
Image.fromarray(apito.astype(np.uint8)).save('fut-t-apito.png')
# base sem o apito: o friso de baixo da placa e o centro das asas continuam na horizontal
# (interpolando entre os dois lados); abaixo das asas fica vazio. Aparece pouco quando ele sobe.
mi = cv2.dilate(ma_apito, np.ones((5, 5), np.uint8))
base = t2.copy()
x0, x1 = 294, 377
for y in range(H):
    cols = np.where(mi[y, x0:x1 + 1])[0]
    if not len(cols): continue
    if y > 229:
        base[y, x0 + cols, 3] = 0; continue
    L, R = base[y, x0 - 1], base[y, x1 + 1]
    for cidx in cols:
        f = cidx / (x1 - x0)
        base[y, x0 + cidx] = L * (1 - f) + R * f
base[..., :3] = np.where(mi[..., None] == 1, cv2.GaussianBlur(base[..., :3], (3, 3), 0), base[..., :3])
base = np.clip(base, 0, 255).astype(np.uint8)
Image.fromarray(base).save('fut-t-base.png')
# 5) fitas: verde e branco fora da placa e fora do fundo verde das folhas de cima
mp, refs = mapa_de_cor(base)
w = (mp[..., 0].astype(np.float32) + mp[..., 1]) / 255
fora = np.ones((H, W), np.float32)
cv2.fillPoly(fora, [np.array([(140, 110), (545, 110), (545, 204), (140, 204)])], 0)  # a placa e o friso
cv2.fillPoly(fora, [np.array([(180, 0), (500, 0), (500, 116), (180, 116)])], 0)  # folhas, estrelas e troféu
cv2.circle(fora, (int(bx), int(by)), int(br), 0, -1)
sel = ((w > 0.3) * fora).astype(np.uint8)
sel = cv2.dilate(sel, np.ones((5, 5), np.uint8)).astype(np.float32) * fora
fitas = base.astype(np.float32).copy(); fitas[..., 3] *= cv2.GaussianBlur(sel, (3, 3), 0)
Image.fromarray(fitas.astype(np.uint8)).save('fut-t-fitas.png')
for nome in ['fut-t-base', 'fut-t-fitas']:
    m, r = mapa_de_cor(np.array(Image.open(nome + '.png')))
    Image.fromarray(m).save(nome + '-mapa.png'); print(nome, r)
