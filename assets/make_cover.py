# capa do README, no mesmo modelo dos outros programas da 1Byte Labs (1200 x 320)
import os
from PIL import Image, ImageDraw, ImageFont
here=os.path.dirname(os.path.abspath(__file__)); K=3; W,H=1200*K,320*K
g=Image.new('RGB',(2,1)); g.putpixel((0,0),(8,11,18)); g.putpixel((1,0),(17,18,40))
bg=g.resize((W,H),Image.BILINEAR).convert('RGBA')
d=ImageDraw.Draw(bg)
logo=Image.open(os.path.join(here,'..','brand','ZL-Cut-ZC.png')).convert('RGBA')
logo=logo.crop(logo.getbbox()).resize((200*K,200*K),Image.LANCZOS); bg.alpha_composite(logo,(60*K,60*K))
def f(n,s): return ImageFont.truetype(os.path.join(os.environ['WINDIR'],'Fonts',n),s*K)
def t(y,s,font,cor): d.text((293*K,y*K),s,font=font,fill=cor,anchor='ls')
t(88,'1BYTE LABS · VÍDEO · GRAVAÇÃO · LEGENDAS',f('segoeuib.ttf',15),(125,211,252))
t(147,'ZL Cut',f('segoeuib.ttf',39),(255,255,255))
t(183,'Editor de vídeo leve, com gravação de tela e webcam e legendas automáticas.',f('segoeui.ttf',20),(214,219,230))
d.line([(292*K,201*K),(1101*K,201*K)],fill=(38,52,80),width=K)
t(237,'WINDOWS 10/11 · 64 BITS · PORTUGUÊS · ENGLISH · ESPAÑOL',f('segoeui.ttf',13),(148,163,184))
m=Image.new('L',(W,H),0); ImageDraw.Draw(m).rounded_rectangle([0,0,W-1,H-1],radius=30*K,fill=255); bg.putalpha(m)
bg.resize((1200,320),Image.LANCZOS).save(os.path.join(here,'zl-cut-cover.png'))
