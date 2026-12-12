# Scripts dos kits de prêmio

Ferramentas usadas para recortar a arte dos kits. Elas não rodam no site.

Precisam de Python 3 com `numpy`, `opencv-python` e `pillow`.

| Arquivo | O que faz |
|---|---|
| `recorte.py` | tira o fundo cinza da folha, com a beirada suave e a cor sem o cinza |
| `kit.py` | mede o furo da moldura e monta o quadro de 320 px; acha a placa do título; grava em `public/premios/` |
| `cortar.py` | separa as 3 peças de cada kit das folhas (as caixas de cada folha estão nele) |
| `samurai.py` e os outros com nome de kit | as camadas de cada kit (o que se mexe vai num arquivo à parte) |
| `futebol-*.py`, `mapas.py`, `simula.py`, `bola3d.py` | o kit Futebol: as camadas, os mapas de cor (`mapas.py`), a prévia das cores (`simula.py`) e a bola girando (`bola3d.py`) |

As folhas de arte ficam fora do GitHub. Ponha numa pasta `fonte/` ao lado dos scripts antes de
rodar o `cortar.py`. Os scripts do Futebol e os dos outros kits foram feitos em pastas separadas,
então pode ser preciso ajustar o caminho dos arquivos.
