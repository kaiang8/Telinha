import numpy as np, cv2
from PIL import Image
BG = np.array([126.2, 126.1, 125.7])
def recortar(rgb, t=40, borda=5, chave=6):
    """rgb uint8 HxWx3 -> rgba float (alpha 0..1, cor sem o cinza do fundo)"""
    c = rgb.astype(np.float32)
    d = np.sqrt(((c - BG) ** 2).sum(-1))
    fundo = (d <= chave).astype(np.uint8)
    # tira do "fundo" ilhas pequenas (pontos cinzas dentro do desenho) com menos de 12 px
    n, lab, st, _ = cv2.connectedComponentsWithStats(fundo, 8)
    for i in range(1, n):
        if st[i, 4] < 12: fundo[lab == i] = 0
    dist = cv2.distanceTransform((1 - fundo).astype(np.uint8), cv2.DIST_L2, 3)
    a = np.clip((d - chave) / t, 0, 1)
    a = np.where(dist > borda, 1.0, a)
    a[fundo == 1] = 0
    aa = np.maximum(a, 1e-3)[..., None]
    cor = np.clip(BG + (c - BG) / aa, 0, 255)
    return np.dstack([cor, a * 255]).astype(np.uint8), fundo
