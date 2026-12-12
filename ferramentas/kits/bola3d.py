import numpy as np
from PIL import Image
phi = (1 + 5 ** .5) / 2
V = []
for a in (-1, 1):
    for b in (-phi, phi):
        V += [(0, a, b), (a, b, 0), (b, 0, a)]
V = np.array(V, float); V /= np.linalg.norm(V, axis=1)[:, None]
# faces do icosaedro: trios de vértices vizinhos
d = V @ V.T
viz = d > 0.4
F = []
for i in range(12):
    for j in range(i + 1, 12):
        for k in range(j + 1, 12):
            if viz[i, j] and viz[j, k] and viz[i, k]: F.append(V[i] + V[j] + V[k])
F = np.array(F); F /= np.linalg.norm(F, axis=1)[:, None]
C = np.vstack([V, F]); tipo = np.array([1] * 12 + [0] * 20)  # 1 = pentágono (preto)
def rot(eixo, ang):
    eixo = eixo / np.linalg.norm(eixo); x, y, z = eixo; c, s = np.cos(ang), np.sin(ang); t = 1 - c
    return np.array([[t*x*x+c, t*x*y-s*z, t*x*z+s*y], [t*x*y+s*z, t*y*y+c, t*y*z-s*x], [t*x*z-s*y, t*y*z+s*x, t*z*z+c]])
A = np.array([0.32, -0.88, 0.36]); A /= np.linalg.norm(A)
# orientação: o pentágono 0 aponta para o eixo
v0 = V[0]; ax = np.cross(v0, A); B0 = rot(ax, np.arccos(np.clip(v0 @ A, -1, 1)))
def quadro(theta, N=96, ss=4, R=45.0, vies=-0.022, seam=0.018):
    M = N * ss; r = R * ss
    yy, xx = (np.mgrid[:M, :M] + 0.5) / ss - N / 2
    x = xx / R; y = yy / R; rr = x * x + y * y
    dentro = rr <= 1
    z = np.sqrt(np.clip(1 - rr, 0, 1))
    n = np.stack([x, y, z], -1)  # tela: y para baixo, z para quem olha
    Rw = rot(A, theta) @ B0
    p = n.reshape(-1, 3) @ Rw  # (Rw^T n) para cada ponto
    sc = p @ C.T + vies * tipo  # pentágonos um pouco maiores
    o = np.sort(sc, 1)
    best = sc.argmax(1)
    preto = tipo[best].reshape(M, M) == 1
    costura = (o[:, -1] - o[:, -2]).reshape(M, M) < seam
    L = np.array([-0.45, -0.6, 0.66]); L /= np.linalg.norm(L)
    dif = np.clip(n @ L, 0, 1)
    Hh = L + np.array([0, 0, 1]); Hh /= np.linalg.norm(Hh)
    esp = np.clip(n @ Hh, 0, 1) ** 40
    borda = np.clip(z, 0, 1) ** 0.35
    branco = np.array([250, 250, 248.])[None, None] * (0.6 + 0.4 * dif[..., None]) * (0.8 + 0.2 * borda[..., None])
    branco = branco * np.array([0.96, 0.97, 1.0])  # sombra levemente azulada
    pret = np.array([28, 28, 32.])[None, None] * (0.55 + 0.9 * dif[..., None])
    cor = np.where(preto[..., None], pret, branco)
    cor = np.where(costura[..., None], cor * 0.35 + 10, cor)
    cor = cor + 255 * esp[..., None] * np.where(preto[..., None], 0.55, 0.8)
    # contorno escuro
    dist = np.sqrt(rr) * R
    contorno = (dist > R - 2.3)
    cor = np.where(contorno[..., None], np.array([18, 18, 20.]), cor)
    a = np.clip((R + 0.2 - dist) * ss / ss, 0, 1)
    img = np.dstack([np.clip(cor, 0, 255), a * 255]).astype(np.float32)
    # reduz (média) para suavizar
    img = img.reshape(N, ss, N, ss, 4)
    al = img[..., 3:4].mean((1, 3))
    rgb = (img[..., :3] * img[..., 3:4]).mean((1, 3)) / np.maximum(al, 1e-3)
    return np.dstack([rgb, al]).astype(np.uint8)
Q = 18
fr = [quadro(2 * np.pi / 5 * i / Q) for i in range(Q)]
Image.fromarray(np.hstack(fr)).save('fut-bola-giro.png')
big = Image.fromarray(np.hstack(fr[:6])); bg = Image.new('RGBA', big.size, (60, 140, 60, 255)); bg.alpha_composite(big); bg.resize((big.size[0] * 2, big.size[1] * 2)).save('bola-quadros.png')
