from kit import *
K = 'samurai'
m = abrir(K + '-m'); cx, cy, r = furo(m); tr, pt, k = transformador(cx, cy, r)
salvar(tr(m), K + '-m')
b = abrir(K + '-b'); salvar(b, K + '-b')
# nuvens dos dois cantos de baixo (claras, pouco saturadas), numa camada própria
hsv = cv2.cvtColor(b[..., :3].astype(np.uint8), cv2.COLOR_RGB2HSV_FULL)
claro = (hsv[..., 1] < 50) & (hsv[..., 2] > 120) & (b[..., 3] > 100)
zona = mascara_poli(b.shape, [(0, 158), (95, 158), (95, 222), (0, 222)]) | mascara_poli(b.shape, [(318, 160), (421, 160), (421, 222), (318, 222)])
nv = cv2.dilate((claro & (zona == 1)).astype(np.uint8), np.ones((5, 5), np.uint8)) & zona
salvar(camada(b, nv), K + '-b-nuvens')
t = abrir(K + '-t'); 
hsv = cv2.cvtColor(t[..., :3].astype(np.uint8), cv2.COLOR_RGB2HSV_FULL)
claro = (hsv[..., 1] < 50) & (hsv[..., 2] > 110) & (t[..., 3] > 100)
zona = mascara_poli(t.shape, [(80, 180), (600, 180), (600, 236), (80, 236)])
nv = cv2.dilate((claro & (zona == 1)).astype(np.uint8), np.ones((5, 5), np.uint8)) & zona
nv &= 1 - mascara_poli(t.shape, [(90, 120), (120, 110), (235, 215), (210, 236)])  # a katana fica
salvar(camada(t, nv), K + '-t-nuvens')
base = t.astype(np.uint8).copy()
rgb = cv2.inpaint(np.ascontiguousarray(base[..., :3]), nv, 4, cv2.INPAINT_TELEA)
al = cv2.inpaint(np.ascontiguousarray(base[..., 3]), nv, 4, cv2.INPAINT_TELEA)
salvar(np.dstack([rgb, al]).astype(np.float32), K + '-t')
print(K, 'm', [round(v, 1) for v in (cx, cy, r, k)], 'b', b.shape[1], b.shape[0], 't', t.shape[1], t.shape[0])
