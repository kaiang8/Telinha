import numpy as np, cv2
from PIL import Image
from recorte import recortar
import recorte
F = 'fonte/'  # as folhas de arte (não ficam no GitHub: peça para quem gerou)
PECAS = {
  'cinema':   ('folha1-kits1a4', [(50, 250, 340, 492), (380, 258, 815, 496), (836, 258, 1520, 499)]),
  'medieval': ('folha1-kits1a4', [(50, 488, 340, 755), (380, 494, 815, 752), (836, 496, 1520, 755)]),
  'samurai':  ('folha1-kits1a4', [(50, 750, 340, 1012), (380, 768, 815, 998), (836, 755, 1520, 1000)]),
  'halloween': ('folha2-kit6-halloween', [(60, 325, 362, 630), (380, 325, 812, 630), (836, 325, 1518, 630)]),
  'cyber':    ('folha3-kits5e7', [(60, 75, 392, 458), (412, 75, 895, 458), (905, 75, 1528, 458)]),
  'musica':   ('folha3-kits5e7', [(60, 548, 392, 932), (412, 548, 897, 932), (905, 548, 1536, 932)]),
}
def limpar(rgba, minfr=0.01):
    a = (rgba[..., 3] > 30).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(a, np.ones((5, 5), np.uint8)), 8)
    tot = st[1:, 4].sum()
    manter = np.zeros_like(a)
    for i in range(1, n):
        if st[i, 4] >= minfr * tot: manter[lab == i] = 1
    rgba[..., 3] = rgba[..., 3] * manter
    ys, xs = np.where(rgba[..., 3] > 8)
    return rgba[max(0, ys.min() - 2):ys.max() + 3, max(0, xs.min() - 2):xs.max() + 3]
if __name__ == '__main__':
    for kit, (folha, caixas) in PECAS.items():
        im = np.array(Image.open(F + folha + '.png').convert('RGB'))
        recorte.BG = im[8, 700].astype(np.float64) if folha != 'folha1-kits1a4' else np.array([126.2, 126.1, 125.7])
        for nome, (x0, y0, x1, y1) in zip(['m', 'b', 't'], caixas):
            rgba, _ = recortar(im[y0:y1, x0:x1])
            rgba = limpar(rgba)
            Image.fromarray(rgba).save(f'{kit}-{nome}.png')
            print(kit, nome, rgba.shape[1], 'x', rgba.shape[0])
