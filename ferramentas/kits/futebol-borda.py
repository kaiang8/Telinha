import numpy as np, cv2
from PIL import Image
from mapas import mapa_de_cor
b = np.array(Image.open('b-rgba.png'))[13:244, 13:432]
print('tamanho', b.shape)
Image.fromarray(b).save('fut-borda.png')
H, W = b.shape[:2]
yy, xx = np.mgrid[:H, :W]
# bola desenhada (vai ficar por baixo da bola girando): achar o círculo
g = cv2.cvtColor(b[..., :3], cv2.COLOR_RGB2GRAY)
c = cv2.HoughCircles(cv2.GaussianBlur(g, (3, 3), 0), cv2.HOUGH_GRADIENT, 1, 30, param1=120, param2=25, minRadius=30, maxRadius=45)
cand = [x for x in c[0] if x[0] < 120 and x[1] > 130] if c is not None else []
print('bola', cand[:3])
