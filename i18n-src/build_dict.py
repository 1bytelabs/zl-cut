import json,sys,os,re
sys.stdout.reconfigure(encoding='utf-8')
here=os.path.dirname(os.path.abspath(__file__))
out=os.path.join(here,'..','www','lang');os.makedirs(out,exist_ok=True)
en,es={},{}
ren,res=[],[]
bad=0
for f in sorted(os.listdir(here)):
    if not (f.startswith('part') and f.endswith('.txt')):continue
    for ln,line in enumerate(open(os.path.join(here,f),encoding='utf-8'),1):
        line=line.rstrip('\n')
        if not line.strip():continue
        parts=line.split(' ⇒ ')
        if len(parts)!=3:
            print('LINHA RUIM',f,ln,line[:80]);bad+=1;continue
        pt,e,s=parts
        if pt.startswith('RE: '):
            p=pt[4:];ren.append([p,e]);res.append([p,s])
        else:
            en[pt]=e;es[pt]=s
for name,x,re_ in (('en',en,ren),('es',es,res)):
    json.dump({'x':x,'re':re_},open(os.path.join(out,name+'.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=0)
    print(name,len(x),'entradas',len(re_),'regex')
print('linhas ruins:',bad)
