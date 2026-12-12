from kit import *
K = 'cyber'
m = abrir(K + '-m'); cx, cy, r = furo(m); tr, pt, k = transformador(cx, cy, r)
salvar(tr(m), K + '-m')
b = abrir(K + '-b'); H, W = b.shape[:2]
base = b.copy()
cab = mascara_poli(b.shape, [(152, 0), (342, 0), (342, 74), (152, 74)])
salvar(camada(b, cab), K + '-b-cabos')
base[..., 3] *= 1 - cab
salvar(b[280:356, 192:288], K + '-b-aviso')
faixa = base[280:356, 112:192].copy()
base[280:356, 192:272] = faixa; base[280:356, 272:288] = faixa[:, :16]
salvar(base, K + '-b')
t = abrir(K + '-t'); TH, TW = t.shape[:2]
hsv = cv2.cvtColor(t[..., :3].astype(np.uint8), cv2.COLOR_RGB2HSV_FULL).astype(np.float32)
h = hsv[..., 0] * 360 / 256
verm = ((h < 20) | (h > 340)) & (hsv[..., 1] > 120) & (t[..., 3] > 60)
zona = mascara_poli(t.shape, [(60, 0), (215, 0), (215, 130), (60, 130)]) | mascara_poli(t.shape, [(395, 0), (530, 0), (530, 130), (395, 130)])
cacos = cv2.dilate((verm & (zona == 1)).astype(np.uint8), np.ones((3, 3), np.uint8)) & zona
salvar(camada(t, cacos), K + '-t-cacos')
salvar(t, K + '-t')
print(K, [round(v, 1) for v in (cx, cy, r, k)], W, H, TW, TH)
