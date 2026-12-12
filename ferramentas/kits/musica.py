from kit import *
K = 'musica'
m = abrir(K + '-m'); cx, cy, r = furo(m); tr, pt, k = transformador(cx, cy, r)
m3 = tr(m); salvar(m3, K + '-m-inteira')
hsv = cv2.cvtColor(m3[..., :3].astype(np.uint8), cv2.COLOR_RGB2HSV_FULL).astype(np.float32)
zona = mascara_poli(m3.shape, [(196, 200), (298, 200), (298, 292), (196, 292)])
barra = ((hsv[..., 1] > 110) & (hsv[..., 2] > 120) & (m3[..., 3] > 100) & (zona == 1)).astype(np.uint8)
barra = cv2.dilate(barra, np.ones((3, 3), np.uint8)) & zona
salvar(camada(m3, barra), K + '-m-barras')
ys, xs = np.where(barra); print('barras m', xs.min(), xs.max(), ys.min(), ys.max())
R = cv2.getRotationMatrix2D((160, 160), -35, 1.0)
rot = cv2.warpAffine(m3, R, (320, 320), flags=cv2.INTER_LINEAR)
w = cv2.GaussianBlur(cv2.dilate(barra, np.ones((5, 5), np.uint8)).astype(np.float32), (5, 5), 0)
yy, xx = np.mgrid[:320, :320]
w = (w * (np.hypot(xx - 160, yy - 160) <= 136))[..., None]
a0 = m3[..., 3:4] / 255; ar = rot[..., 3:4] / 255; al = a0 * (1 - w) + ar * w
salvar(m3, K + '-m')  # as barras só crescem (escala >= 1), então a base fica inteira
# borda
b = abrir(K + '-b'); H, W = b.shape[:2]
base = b.copy()
eq = mascara_poli(b.shape, [(158, 0), (348, 0), (348, 70), (158, 70)])
salvar(camada(b, eq)[0:78, 158:348], K + '-b-eq')
base[0:66, 158:348, 3] = 0
# o "play" do meio de baixo sai e a barra continua (copia o pedaço da esquerda)
salvar(b[286:360, 200:282], K + '-b-play')
faixa = base[286:360, 120:200].copy()
base[286:360, 200:280] = faixa
salvar(base, K + '-b')
fone = mascara_poli(b.shape, [(5, 5), (165, 5), (165, 150), (5, 150)])
salvar(b[5:150, 5:165], K + '-b-fone')
# título: colunas de LED dos dois lados viram camada própria
t = abrir(K + '-t'); salvar(t, K + '-t-inteira')
cz = mascara_poli(t.shape, [(138, 28), (238, 28), (238, 150), (138, 150)]) | mascara_poli(t.shape, [(402, 28), (508, 28), (508, 150), (402, 150)])
hsv = cv2.cvtColor(t[..., :3].astype(np.uint8), cv2.COLOR_RGB2HSV_FULL).astype(np.float32)
col = ((t[..., 3] > 200) & (hsv[..., 2] > 70) & (cz == 1)).astype(np.uint8)
col = cv2.morphologyEx(col, cv2.MORPH_OPEN, np.ones((13, 1), np.uint8))
col = cv2.morphologyEx(col, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
col = cv2.dilate(col, np.ones((3, 3), np.uint8)) & cz
salvar(camada(t, cz), K + '-t-colunas')
salvar(t, K + '-t')  # as colunas só crescem (escala >= 1)
print(K, [round(v, 1) for v in (cx, cy, r, k)], W, H, t.shape[1], t.shape[0])
