"""Coluna da esquerda do instalador (logo, nome e versão), uma por idioma.
Rodar:  python -I make_side.py 2.38.0"""
import os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
F = lambda n, s: ImageFont.truetype(os.path.join(r"C:\Windows\Fonts", n), s)
VER = sys.argv[1] if len(sys.argv) > 1 else "2.38.0"
W, H, K = 220, 430, 2
logo = Image.open(os.path.join(HERE, "..", "brand-zlcut-1024.png")).convert("RGBA").resize((104 * K, 104 * K), Image.LANCZOS)
TXT = {"pt": (("Editor de vídeo leve,", "direto e rápido."), "versão"),
       "en": (("A light, direct and", "fast video editor."), "version"),
       "es": (("Editor de video ligero,", "directo y rápido."), "versión")}
stops = [(0.0, (141, 99, 245)), (0.55, (74, 39, 184)), (1.0, (29, 20, 69))]

def grad(t):
    for (a, c1), (b, c2) in zip(stops, stops[1:]):
        if t <= b:
            u = (t - a) / (b - a)
            return tuple(int(c1[i] + (c2[i] - c1[i]) * u) for i in range(3))
    return stops[-1][1]

base = Image.new("RGB", (W, H))
px = base.load()
for y in range(H):
    for x in range(W):
        px[x, y] = grad(min(1.0, (((x - W * .2) / (W * 1.3)) ** 2 + (y / (H * .9)) ** 2) ** .5))
base = base.resize((W * K, H * K), Image.BICUBIC)

for lang, (lines, ver) in TXT.items():
    im = base.convert("RGBA")
    y = 108 * K
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    sh.paste((0, 0, 0, 140), ((im.width - logo.width) // 2, y + 10 * K), logo.split()[3])
    im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(10 * K)))
    im.alpha_composite(logo, ((im.width - logo.width) // 2, y))
    d = ImageDraw.Draw(im)
    def mid(text, font, yy, fill):
        d.text(((im.width - d.textlength(text, font=font)) / 2, yy), text, font=font, fill=fill)
    mid("ZL Cut", F("seguibl.ttf", 24 * K), 224 * K, (255, 255, 255))
    for i, t in enumerate(lines):
        mid(t, F("segoeui.ttf", 12 * K), (264 + i * 18) * K, (217, 206, 255))
    mid(f"1Byte Labs · {ver} {VER}", F("segoeui.ttf", 11 * K), 340 * K, (185, 168, 240))
    im.convert("RGB").save(os.path.join(HERE, f"side_{lang}.bmp"), "BMP")
print("ok")
