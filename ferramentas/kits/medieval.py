from kit import *
K = 'medieval'
m = abrir(K + '-m'); cx, cy, r = furo(m); tr, pt, k = transformador(cx, cy, r)
salvar(tr(m), K + '-m')
b = abrir(K + '-b'); H, W = b.shape[:2]
# coroa: sai da borda e vai por cima, centrada (o meio da borda estica)
cor = mascara_poli(b.shape, [(158, 0), (266, 0), (266, 64), (158, 64)])
hsv = cv2.cvtColor(b[..., :3].astype(np.uint8), cv2.COLOR_RGB2HSV_FULL).astype(np.float32)
coroa = camada(b, cor)[0:66, 156:268]
salvar(coroa, K + '-b-coroa')
base = b.copy()
# a barra de cima atrás da coroa: copia a barra da esquerda (x 100..156) por cima
faixa = b[0:66, 100:156].copy()
for x0 in range(156, 268, 56):
    w = min(56, 268 - x0); base[0:66, x0:x0 + w] = faixa[:, :w]
# o que estava acima da barra (pontas da coroa) some
base[0:28, 156:268, 3] = 0
salvar(base, K + '-b')
# cortinas (vermelho) de cada lado, em camadas do mesmo tamanho
verm = ((hsv[..., 0] * 360 / 256 < 25) | (hsv[..., 0] * 360 / 256 > 335)) & (hsv[..., 1] > 90) & (b[..., 3] > 100)
for lado, poli in [('e', [(0, 20), (110, 20), (110, 160), (0, 160)]), ('d', [(318, 20), (425, 20), (425, 150), (318, 150)])]:
    z = mascara_poli(b.shape, poli)
    mm = cv2.dilate((verm & (z == 1)).astype(np.uint8), np.ones((5, 5), np.uint8)) & z
    salvar(camada(base, mm), f'{K}-b-cortina-{lado}')
# dragão (canto de baixo à direita)
dz = mascara_poli(b.shape, [(318, 128), (425, 128), (425, 240), (318, 240)])
cinza = (hsv[..., 1] < 90) & (b[..., 3] > 100)
dm = cv2.morphologyEx((cinza & (dz == 1)).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(dm, 8); dm = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
dm = cv2.dilate(dm, np.ones((3, 3), np.uint8))
ys, xs = np.where(dm); print('dragao', xs.min(), xs.max(), ys.min(), ys.max())
salvar(camada(base, dm)[ys.min():ys.max() + 1, xs.min():xs.max() + 1], K + '-b-dragao')
t = abrir(K + '-t'); TH, TW = t.shape[:2]
asa_e = mascara_poli(t.shape, [(0, 15), (178, 15), (165, 88), (110, 150), (0, 185)])
asa_d = mascara_poli(t.shape, [(TW, 15), (TW - 178, 15), (TW - 165, 88), (TW - 110, 150), (TW, 185)])
salvar(camada(t, asa_e), K + '-t-asa-e'); salvar(camada(t, asa_d), K + '-t-asa-d')
tb = t.copy(); tb[..., 3] *= 1 - cv2.GaussianBlur(np.maximum(asa_e, asa_d).astype(np.float32), (3, 3), 0)
salvar(tb, K + '-t')
print(K, 'm', [round(v, 1) for v in (cx, cy, r, k)], 'b', W, H, 't', TW, TH, 'coroa', coroa.shape)
