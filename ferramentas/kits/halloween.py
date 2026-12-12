from kit import *
K = 'halloween'
m = abrir(K + '-m'); cx, cy, r = furo(m); tr, pt, k = transformador(cx, cy, r)
m3 = tr(m)
fan = mascara_poli(m3.shape, [(14, 168), (100, 168), (100, 205), (130, 248), (125, 272), (14, 272)])
mor = mascara_poli(m3.shape, [(195, 178), (306, 178), (306, 226), (195, 226)])
salvar(camada(m3, fan), K + '-m-fantasma'); salvar(camada(m3, mor), K + '-m-morcego')
base = m3.copy()
for mask, ang in [(mor, 40)]:
    R = cv2.getRotationMatrix2D((160, 160), ang, 1.0)
    rot = cv2.warpAffine(m3, R, (320, 320), flags=cv2.INTER_LINEAR)
    w = cv2.GaussianBlur(cv2.dilate(mask, np.ones((5, 5), np.uint8)).astype(np.float32), (5, 5), 0)[..., None]
    a0 = base[..., 3:4] / 255; ar = rot[..., 3:4] / 255
    al = a0 * (1 - w) + ar * w
    base = np.dstack([(base[..., :3] * a0 * (1 - w) + rot[..., :3] * ar * w) / np.maximum(al, 1e-3), al * 255])
salvar(base, K + '-m')
salvar(m3, K + '-m-inteira')
b = abrir(K + '-b')
b[131:147, 326:382, 3] = 0  # a névoa da lua na faixa que estica (senão vira uma listra)
salvar(b, K + '-b')
t = abrir(K + '-t'); salvar(t, K + '-t')
print(K, [round(v, 1) for v in (cx, cy, r, k)], b.shape[1], b.shape[0], t.shape[1], t.shape[0])
