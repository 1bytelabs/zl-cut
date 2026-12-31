# capa do README no padrão do ZL Mixer (1200 x 320), sem fundo: uma para o tema escuro e outra para o claro
import os
from PIL import Image, ImageDraw, ImageFont
here=os.path.dirname(os.path.abspath(__file__))
def f(n,s): return ImageFont.truetype(os.path.join(os.environ['WINDIR'],'Fonts',n),s)
logo=Image.open(os.path.join(here,'..','src','brand','ZL-Cut-ZC.png')).convert('RGBA'); logo=logo.crop(logo.getbbox()); logo.thumbnail((220,220),Image.LANCZOS)
for nome,titulo,frase,marca in [('capa.png',(230,237,243),(139,148,158),(88,166,255)),('capa-clara.png',(31,35,40),(89,99,110),(9,105,218))]:
    img=Image.new('RGBA',(1200,320),(0,0,0,0)); d=ImageDraw.Draw(img)
    img.alpha_composite(logo,(90,(320-logo.height)//2))
    d.text((360,62),'ZL Cut',font=f('segoeuib.ttf',72),fill=titulo)
    d.text((362,160),'Editor de vídeo leve, direto e rápido.',font=f('segoeui.ttf',30),fill=frase)
    d.text((362,232),'1Byte Labs',font=f('segoeui.ttf',30),fill=marca)
    img.save(os.path.join(here,nome))
