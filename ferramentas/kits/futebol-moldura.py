import numpy as np, cv2
from PIL import Image
from mapas import mapa_de_cor
src = np.array(Image.open('m-rgba.png'))[:250].astype(np.float32)
# buraco: centro (152.96, 128.41), raio 83.54 -> no quadro de 320, centro (160,160) e raio 87
k = 87 / 83.54
cx, cy = 152.96, 128.41
M = np.float32([[k, 0, 160 - cx * k], [0, k, 160 - cy * k]])
def tr(img, interp=cv2.INTER_LANCZOS4):
    # premultiplica para não sujar as bordas
    a = img[..., 3:4] / 255
    pm = np.dstack([img[..., :3] * a, img[..., 3:4]])
    o = cv2.warpAffine(pm, M, (320, 320), flags=interp, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    o = np.clip(o, 0, 255)
    aa = np.maximum(o[..., 3:4], 1e-3) / 255
    return np.dstack([np.clip(o[..., :3] / aa, 0, 255), o[..., 3:4]]).astype(np.uint8)
inteira = tr(src)
Image.fromarray(inteira).save('fut-moldura.png')
# a bola: círculo (79.8, 58) r 35.5 (+1.5 de contorno)
bx, by, br = 79.8, 58.0, 37.0
yy, xx = np.mgrid[:src.shape[0], :src.shape[1]]
dentro = ((xx - bx) ** 2 + (yy - by) ** 2) <= br ** 2
bola = src.copy(); bola[~dentro, 3] = 0
# borda suave da bola (1 px)
dd = np.sqrt((xx - bx) ** 2 + (yy - by) ** 2)
bola[..., 3] = (bola[..., 3] * np.clip(br + 0.5 - dd, 0, 1)).astype(np.float32)
Image.fromarray(tr(bola)).save('fut-m-bola.png')
# base: sem a bola; atrás dela entra o próprio anel girado 40 graus (aparece um pouco quando ela pula)
R = cv2.getRotationMatrix2D((cx, cy), -40, 1.0)
rot = cv2.warpAffine(src, R, (src.shape[1], src.shape[0]), flags=cv2.INTER_LINEAR)
peso = np.clip((br + 7 - dd) / 4, 0, 1)[..., None]
a0 = src[..., 3:4] / 255; ar = rot[..., 3:4] / 255
al = a0 * (1 - peso) + ar * peso
base = np.dstack([(src[..., :3] * a0 * (1 - peso) + rot[..., :3] * ar * peso) / np.maximum(al, 1e-3), al * 255])
Image.fromarray(tr(np.clip(base, 0, 255))).save('fut-m-base.png')
for n in ['fut-moldura', 'fut-m-base']:
    m, refs = mapa_de_cor(np.array(Image.open(n + '.png')), excluir=None)
    Image.fromarray(m).save(n + '-mapa.png'); print(n, refs)
# onde ficou a bola no quadro de 320
print('bola 320:', bx * k + 160 - cx * k, by * k + 160 - cy * k, br * k)
