import numpy as np, cv2
def mapa_de_cor(rgba, excluir=None, branco_perto=6):
    """R = peso da cor principal (verde), G = peso da segunda cor (branco das fitas).
    Devolve o mapa RGBA e as referências de brilho (v1, v2) que a página usa."""
    rgb = rgba[..., :3]
    a = rgba[..., 3].astype(np.float32) / 255
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV_FULL).astype(np.float32)
    h, s, v = hsv[..., 0] * 360 / 256, hsv[..., 1] / 255, hsv[..., 2] / 255
    # verde: matiz entre ~70 e ~170 graus (com rampa nas pontas), saturado
    def rampa(x, a0, a1): return np.clip((x - a0) / (a1 - a0), 0, 1)
    wh = rampa(h, 62, 80) * (1 - rampa(h, 165, 185))
    w1 = wh * rampa(s, 0.22, 0.42) * rampa(v, 0.04, 0.12)
    # branco: pouca saturação e claro, encostado no verde (as listras das fitas)
    verde = (w1 > 0.5).astype(np.uint8)
    perto = cv2.dilate(verde, np.ones((2 * branco_perto + 1,) * 2, np.uint8))
    w2 = (1 - rampa(s, 0.10, 0.24)) * rampa(v, 0.50, 0.70) * perto
    if excluir is not None:
        w1 = w1 * (1 - excluir); w2 = w2 * (1 - excluir)
    w1 *= (a > 0.02); w2 *= (a > 0.02)
    tot = np.maximum(w1 + w2, 1)
    w1, w2 = w1 / tot, w2 / tot
    v1 = float(np.percentile(v[w1 > 0.8], 95)) if (w1 > 0.8).sum() > 50 else 0.6
    v2 = float(np.percentile(v[w2 > 0.8], 90)) if (w2 > 0.8).sum() > 50 else 1.0
    m = np.zeros(rgba.shape[:2] + (4,), np.uint8)
    m[..., 0] = np.round(w1 * 255); m[..., 1] = np.round(w2 * 255); m[..., 3] = 255
    return m, (round(v1, 3), round(v2, 3))
