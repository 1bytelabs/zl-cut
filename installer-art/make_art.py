"""Gera as imagens do instalador do ZL Cut (marca + prévias das funções).
Rodar:  python -I make_art.py      (precisa do Pillow). As saídas (.bmp) ficam nesta pasta.
As prévias são ilustrações desenhadas por código (não são capturas de tela)."""
import math, os, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
FD = r"C:\Windows\Fonts"
F = lambda n, s: ImageFont.truetype(os.path.join(FD, n), s)
BG, DEEP, PANEL, PANEL2, LINE = "#0E1020", "#0A0B17", "#171A30", "#1E2240", "#2A2E4D"
AC, LIL, MINT, AMB, ROSE, TX, MUT = "#7C5CE0", "#A98BF2", "#5EE6C4", "#FFB454", "#FF6B8A", "#E8E9F5", "#9094B5"
SS = 2  # supersampling


def hexrgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def mix(a, b, t):
    a, b = hexrgb(a), hexrgb(b)
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def gradient(w, h, c1, c2, diag=True):
    im = Image.new("RGB", (w, h))
    px = im.load()
    for y in range(h):
        for x in range(w):
            t = ((x / w) * 0.5 + (y / h) * 0.5) if diag else y / h
            px[x, y] = mix(c1, c2, t)
    return im


def glow(im, xy, r, color, alpha=90):
    layer = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    x, y = xy
    d.ellipse((x - r, y - r, x + r, y + r), fill=hexrgb(color) + (alpha,))
    layer = layer.filter(ImageFilter.GaussianBlur(r / 2))
    im.paste(Image.alpha_composite(im.convert("RGBA"), layer).convert("RGB"))


def rr(d, box, r, fill=None, outline=None, w=1):
    d.rounded_rectangle(box, r, fill=fill, outline=outline, width=w)


def logo_mark(size):
    """quadrado arredondado com 'ZL'"""
    s = size * SS
    im = gradient(s, s, AC, "#A98BF2")
    m = Image.new("L", (s, s), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, s - 1, s - 1), int(s * 0.24), fill=255)
    out = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    out.paste(im, (0, 0), m)
    d = ImageDraw.Draw(out)
    f = F("seguibl.ttf", int(s * 0.5))
    tw = d.textlength("ZL", font=f)
    d.text(((s - tw) / 2, s * 0.17), "ZL", font=f, fill="white")
    return out.resize((size, size), Image.LANCZOS)


def save_bmp(im, name):
    im.convert("RGB").save(os.path.join(HERE, name), "BMP")


# ---------------------------------------------------------------- barra lateral e logotipo pequeno
def sidebar(w, h, name):
    im = gradient(w, h, "#15183A", "#0A0B17", diag=False)
    glow(im, (w * 0.2, h * 0.18), w * 0.9, AC, 110)
    glow(im, (w * 0.95, h * 0.9), w * 0.8, "#5B3FD0", 70)
    d = ImageDraw.Draw(im)
    # linhas de timeline decorativas
    for i, (y, c) in enumerate(((0.62, AC), (0.68, MINT), (0.74, AMB))):
        x = w * 0.08
        random.seed(i + 3)
        while x < w * 0.92:
            L = random.randint(int(w * 0.12), int(w * 0.34))
            L = min(L, w * 0.92 - x)
            rr(d, (x, h * y, x + L - 3, h * y + h * 0.04), 4, fill=mix(c, BG, 0.25))
            x += L
    d.line((w * 0.55, h * 0.58, w * 0.55, h * 0.8), fill=LIL, width=max(1, w // 80))
    mark = logo_mark(int(w * 0.38))
    im.paste(mark, (int(w * 0.08), int(h * 0.1)), mark)
    f1, f2 = F("seguibl.ttf", int(w * 0.17)), F("segoeuib.ttf", int(w * 0.07))
    d.text((w * 0.08, h * 0.30), "ZL", font=f1, fill=TX)
    d.text((w * 0.08 + d.textlength("ZL ", font=f1), h * 0.30), "Cut", font=f1, fill=LIL)
    d.text((w * 0.085, h * 0.43), "1Byte Labs", font=f2, fill=MUT)
    save_bmp(im, name)


for w, h, n in ((164, 314, "wiz164.bmp"), (246, 471, "wiz246.bmp"), (328, 628, "wiz328.bmp")):
    sidebar(w, h, n)
for s in (55, 83, 110):
    mark = logo_mark(s)
    mark.save(f"sm{s}.png")  # PNG com transparência: os cantos arredondados não deixam quadrado atrás

# ---------------------------------------------------------------- prévias
W, H = 720, 405


def canvas():
    im = gradient(W * SS, H * SS, "#15183A", "#0A0B17", diag=False)
    return im, ImageDraw.Draw(im)


def finish(im, name):
    save_bmp(im.resize((W, H), Image.LANCZOS), name)


def frame(d, box, c1=AC, c2="#2B1B6B"):
    x0, y0, x1, y1 = box
    return x0, y0, x1, y1


def preview_frame(im, d, box, grad=("#3B2A8F", "#0F2A3A")):
    x0, y0, x1, y1 = box
    g = gradient(x1 - x0, y1 - y0, *grad)
    m = Image.new("L", g.size, 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, g.size[0] - 1, g.size[1] - 1), 14 * SS, fill=255)
    im.paste(g, (x0, y0), m)
    # sol / horizonte
    glow(im, (x0 + (x1 - x0) * 0.72, y0 + (y1 - y0) * 0.38), 60 * SS, AMB, 120)
    d.polygon([(x0, y1), (x0 + (x1 - x0) * 0.35, y0 + (y1 - y0) * 0.55), (x0 + (x1 - x0) * 0.6, y1)], fill=(17, 14, 48))
    d.polygon([(x0 + (x1 - x0) * 0.4, y1), (x0 + (x1 - x0) * 0.72, y0 + (y1 - y0) * 0.5), (x1, y1)], fill=(24, 20, 66))
    rr(d, box, 14 * SS, outline=LINE, w=2 * SS)


def tiles(d, x0, y, n, w, h, gap, cols):
    for i in range(n):
        x = x0 + i * (w + gap)
        rr(d, (x, y, x + w, y + h), 8 * SS, fill=cols[i % len(cols)])


# 1) linha do tempo
im, d = canvas()
S = SS
preview_frame(im, d, (110 * S, 26 * S, 610 * S, 232 * S))
d.polygon([(342 * S, 100 * S), (342 * S, 158 * S), (392 * S, 129 * S)], fill=(255, 255, 255, 230))
# régua
f = F("segoeui.ttf", 11 * S)
d.rectangle((40 * S, 252 * S, 690 * S, 270 * S), fill=PANEL)
for i in range(0, 14):
    x = (40 + i * 50) * S
    d.line((x, 262 * S, x, 270 * S), fill=MUT, width=S)
    d.text((x + 3 * S, 251 * S), f"00:{i * 2:02d}", font=f, fill=MUT)
lanes = [(278, AC, [(50, 150), (210, 130), (350, 210), (570, 110)]),
         (312, MINT, [(50, 260), (330, 340)]),
         (346, AMB, [(130, 90), (270, 120), (420, 80), (540, 130)])]
for y, c, segs in lanes:
    for a, b in segs:
        rr(d, ((40 + a) * S - 40 * S + 40 * S, y * S, (40 + a + b) * S, (y + 26) * S), 6 * S, fill=mix(c, BG, 0.15))
    # miniaturas
d.line((300 * S, 246 * S, 300 * S, 378 * S), fill="white", width=2 * S)
d.polygon([(292 * S, 246 * S), (308 * S, 246 * S), (300 * S, 258 * S)], fill="white")
finish(im, "slide1.bmp")

# 2) legendas automáticas
im, d = canvas()
preview_frame(im, d, (90 * S, 22 * S, 630 * S, 250 * S))
cap = "Olá, pessoal!"
fc = F("seguibl.ttf", 30 * S)
tw = d.textlength(cap, font=fc)
cx = 360 * S - tw / 2
rr(d, (cx - 16 * S, 196 * S, cx + tw + 16 * S, 238 * S), 10 * S, fill=(0, 0, 0, 200))
d.text((cx, 198 * S), "Olá, ", font=fc, fill="white")
d.text((cx + d.textlength("Olá, ", font=fc), 198 * S), "pessoal!", font=fc, fill=AMB)
styles = [("Aa", "#FFFFFF", None), ("Aa", "#FFE14D", None), ("Aa", "#5EE6C4", None), ("Aa", "#FFFFFF", AC), ("Aa", "#0E1020", AMB)]
fs = F("seguibl.ttf", 26 * S)
for i, (t, col, bgc) in enumerate(styles):
    x = (62 + i * 128) * S
    rr(d, (x, 276 * S, x + 112 * S, 340 * S), 12 * S, fill=PANEL2, outline=(LIL if i == 3 else LINE), w=2 * S)
    if bgc:
        rr(d, (x + 20 * S, 292 * S, x + 92 * S, 324 * S), 8 * S, fill=bgc)
    tw = d.textlength(t, font=fs)
    d.text((x + 56 * S - tw / 2, 288 * S), t, font=fs, fill=col)
fm = F("segoeui.ttf", 12 * S)
for i, (t, c) in enumerate((("GPU", MINT), ("PT · EN · ES", LIL), ("SRT", AMB))):
    x = (62 + i * 110) * S
    tw = d.textlength(t, font=fm)
    rr(d, (x, 358 * S, x + tw + 24 * S, 382 * S), 12 * S, fill=mix(c, BG, 0.78), outline=mix(c, BG, 0.35))
    d.text((x + 12 * S, 361 * S), t, font=fm, fill=c)
finish(im, "slide2.bmp")

# 3) remover silêncios
im, d = canvas()
rr(d, (40 * S, 40 * S, 680 * S, 250 * S), 14 * S, fill=PANEL, outline=LINE, w=2 * S)
random.seed(7)
bars = []
for i in range(88):
    x = (56 + i * 7) * S
    quiet = (14 <= i < 26) or (46 <= i < 56) or (70 <= i < 78)
    hgt = random.randint(2, 7) if quiet else random.randint(24, 86)
    bars.append((x, hgt, quiet))
for x, hgt, quiet in bars:
    c = ROSE if quiet else MINT
    cy = 145 * S
    d.rounded_rectangle((x, cy - hgt * S, x + 4 * S, cy + hgt * S), 2 * S, fill=mix(c, BG, 0.0 if not quiet else 0.35))
for a, b in ((14, 26), (46, 56), (70, 78)):
    x0, x1 = (56 + a * 7) * S - 2 * S, (56 + b * 7) * S
    d.rectangle((x0, 52 * S, x1, 238 * S), outline=ROSE, width=S)
    d.text(((x0 + x1) / 2 - 5 * S, 54 * S), "✂", font=F("seguisym.ttf", 15 * S), fill=ROSE)
d.line((52 * S, 118 * S, 668 * S, 118 * S), fill=AMB, width=S)
d.text((580 * S, 100 * S), "-38 dB", font=F("segoeuib.ttf", 12 * S), fill=AMB)
# resultado
rr(d, (40 * S, 276 * S, 680 * S, 360 * S), 14 * S, fill=PANEL, outline=LINE, w=2 * S)
fb = F("seguibl.ttf", 30 * S)
d.text((70 * S, 292 * S), "12", font=fb, fill=LIL)
d.text((70 * S + d.textlength("12 ", font=fb) + 4 * S, 308 * S), "|", font=F("segoeui.ttf", 14 * S), fill=MUT)
d.text((190 * S, 292 * S), "-38 s", font=fb, fill=MINT)
x = 330 * S
for a, b, c in ((0, 70, AC), (76, 140, AC), (146, 190, AC), (196, 270, AC), (276, 310, AC)):
    rr(d, (x + a * S, 304 * S, x + b * S, 330 * S), 6 * S, fill=mix(c, BG, 0.1))
rr(d, (560 * S, 300 * S, 660 * S, 336 * S), 10 * S, fill=AC)
d.text((582 * S, 306 * S), "OK", font=F("segoeuib.ttf", 18 * S), fill="white")
finish(im, "slide3.bmp")

# 4) filtros, efeitos e transições
im, d = canvas()
pal = [("#FF7A59", "#6A2C70"), ("#43E8D8", "#1B3A6B"), ("#F9D423", "#E55D87"), ("#8E2DE2", "#4A00E0"),
       ("#11998E", "#38EF7D"), ("#FC466B", "#3F5EFB"), ("#00C6FF", "#0072FF"), ("#F953C6", "#B91D73")]
for i, (a, b) in enumerate(pal):
    x, y = (38 + (i % 4) * 166) * S, (30 + (i // 4) * 98) * S
    g = gradient(150 * S, 84 * S, a, b)
    m = Image.new("L", g.size, 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, g.size[0] - 1, g.size[1] - 1), 12 * S, fill=255)
    im.paste(g, (x, y), m)
    rr(d, (x, y, x + 150 * S, y + 84 * S), 12 * S, outline=(LIL if i == 2 else LINE), w=2 * S)
# transições
rr(d, (38 * S, 240 * S, 682 * S, 372 * S), 14 * S, fill=PANEL, outline=LINE, w=2 * S)
for i in range(5):
    x = (62 + i * 124) * S
    a = gradient(46 * S, 54 * S, "#7C5CE0", "#3B2A8F")
    b = gradient(46 * S, 54 * S, "#5EE6C4", "#127A68")
    im.paste(a, (x, 262 * S))
    im.paste(b, (x + 46 * S - int(i * 9 * S), 262 * S), Image.new("L", b.size, 255).point(lambda v: 255))
    d.rectangle((x, 262 * S, x + 92 * S, 316 * S), outline=LINE, width=S)
    d.polygon([(x + 38 * S, 276 * S), (x + 38 * S, 302 * S), (x + 56 * S, 289 * S)], fill=(255, 255, 255, 200))
    rr(d, (x, 326 * S, x + 92 * S, 342 * S), 6 * S, fill=PANEL2)
finish(im, "slide4.bmp")

# 5) cor e aprimorar
im, d = canvas()
for i, (cx, name) in enumerate(((150, "S"), (360, "M"), (570, "H"))):
    r = 62 * S
    wheel = Image.new("RGB", (2 * r, 2 * r), hexrgb(PANEL))
    px = wheel.load()
    for y in range(2 * r):
        for x in range(2 * r):
            dx, dy = x - r, y - r
            dist = math.hypot(dx, dy)
            if dist <= r:
                hue = (math.degrees(math.atan2(dy, dx)) % 360) / 360
                sat = dist / r
                import colorsys
                rgb = colorsys.hsv_to_rgb(hue, sat * 0.85, 0.95)
                px[x, y] = tuple(int(v * 255) for v in rgb)
    m = Image.new("L", wheel.size, 0)
    ImageDraw.Draw(m).ellipse((0, 0, 2 * r - 1, 2 * r - 1), fill=255)
    im.paste(wheel, (cx * S - r, 40 * S), m)
    dx, dy = [(-18, 14), (10, -22), (24, 8)][i]
    d.ellipse((cx * S + dx * S - 7 * S, 102 * S + dy * S - 7 * S, cx * S + dx * S + 7 * S, 102 * S + dy * S + 7 * S), fill="white", outline="#000", width=S)
for i, (lab, v, c) in enumerate((("Exposure", 0.55, LIL), ("Contrast", 0.7, LIL), ("Saturation", 0.62, LIL), ("Enhance", 0.8, MINT))):
    y = (200 + i * 40) * S
    d.text((60 * S, y), lab, font=F("segoeui.ttf", 14 * S), fill=MUT)
    rr(d, (200 * S, y + 6 * S, 640 * S, y + 14 * S), 4 * S, fill=PANEL2)
    rr(d, (200 * S, y + 6 * S, (200 + 440 * v) * S, y + 14 * S), 4 * S, fill=c)
    kx = (200 + 440 * v) * S
    d.ellipse((kx - 9 * S, y + 1 * S, kx + 9 * S, y + 19 * S), fill="white")
finish(im, "slide5.bmp")

# 6) exportação
im, d = canvas()
rr(d, (60 * S, 28 * S, 660 * S, 376 * S), 16 * S, fill=PANEL, outline=LINE, w=2 * S)
fh = F("segoeuib.ttf", 15 * S)
d.text((90 * S, 46 * S), "Export", font=F("seguibl.ttf", 22 * S), fill=TX)
chips = ["480p", "720p", "1080p", "2K", "4K", "8K"]
for i, t in enumerate(chips):
    x = (90 + i * 88) * S
    on = t == "4K"
    rr(d, (x, 92 * S, x + 76 * S, 124 * S), 10 * S, fill=(AC if on else PANEL2), outline=(LIL if on else LINE), w=S)
    tw = d.textlength(t, font=fh)
    d.text((x + 38 * S - tw / 2, 98 * S), t, font=fh, fill="white" if on else MUT)
for i, (lab, c) in enumerate((("MP4  ·  H.264 / H.265", LIL), ("SRT", AMB), ("GIF", MUT))):
    x = (90 + i * 190) * S
    rr(d, (x, 146 * S, x + 172 * S, 180 * S), 10 * S, fill=PANEL2, outline=LINE)
    d.text((x + 14 * S, 152 * S), lab, font=F("segoeuib.ttf", 14 * S), fill=c)
# interruptor SRT
rr(d, (90 * S, 206 * S, 130 * S, 226 * S), 10 * S, fill=MINT)
d.ellipse((112 * S, 208 * S, 128 * S, 224 * S), fill="white")
d.text((144 * S, 205 * S), ".srt", font=F("segoeuib.ttf", 15 * S), fill=TX)
# barra de progresso
rr(d, (90 * S, 276 * S, 630 * S, 296 * S), 10 * S, fill=PANEL2)
g = gradient(380 * S, 20 * S, AC, MINT)
mk = Image.new("L", g.size, 0)
ImageDraw.Draw(mk).rounded_rectangle((0, 0, g.size[0] - 1, g.size[1] - 1), 10 * S, fill=255)
im.paste(g, (90 * S, 276 * S), mk)
d.text((90 * S, 306 * S), "70%", font=F("seguibl.ttf", 26 * S), fill=TX)
finish(im, "slide6.bmp")
print("ok")
