import base64,gzip,html,io,json,os,re,subprocess,sys,tempfile
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,'scripts')
from ogp_ubicaciones import pedir,norm
L=json.load(open('data/fuentes/ogp-municipales.json'))['documentos'];M=json.load(open('data/fuentes/municipios-ogp.json'))['munis']
K=lambda s:re.sub('[^a-z]','',norm(s));mm={K(n):n for n in M}
def words(b):
    with tempfile.NamedTemporaryFile(suffix='.pdf') as f:
        f.write(b);f.flush();t=subprocess.run(['pdftotext','-bbox',f.name,'-'],capture_output=True).stdout.decode('utf-8','replace')
    R=[]
    for p in t.split('<page ')[1:]:
        w=re.search(r'width="([\d.]+)" height="([\d.]+)"',p)
        R.append([float(w[1]),float(w[2]),[[round(float(a),1) for a in x[:4]]+[html.unescape(x[4])] for x in re.findall(r'<word xMin="([\d.-]+)" yMin="([\d.-]+)" xMax="([\d.-]+)" yMax="([\d.-]+)">(.*?)</word>',p)]])
    return R
def uno(d):
    try: P=words(pedir(d['url']))
    except Exception as e: return [d['url'],str(e),{}]
    if d['seccion']=='Estadisticas-Municipales': return [d['url'],len(P),{i+1:p for i,p in enumerate(P)}]
    n=mm.get(K(re.sub(r'[_ -]*20\d\d.*','',d['url'].split('/')[-1])));v=str(M[n]['2026']['v']) if n else None;s=set()
    for i,p in enumerate(P):
        for w in p[2]:
            x=re.sub(r'[^\d.]','',w[4]);x=re.sub(r'\.\d\d$','',x).replace('.','')
            if v and x and (x==v or abs(int(x)-int(v))<=2): s.add(i)
    return [d['url'],[len(P),n,sorted(i+1 for i in s)],{i+1:P[i] for i in sorted(s|{i for i,p in enumerate(P) if sum(1 for w in p[2] if re.fullmatch(r'9[1-5][.,]\d\d',w[4]))>=4 and sum(w[4]=='General' for w in p[2])>=4})}]
S=[d for d in L if d.get('sha256') and ((d['seccion']=='Presupuestos-Municipales' and d['anio']=='2025-2026'))]
with ThreadPoolExecutor(8) as ex: R=list(ex.map(uno,S))
b=base64.b64encode(gzip.compress(json.dumps(R,ensure_ascii=False,separators=(',',':')).encode(),9)).decode()
print('TAM',len(b))
for i in range(0,len(b),4000): print('B64:'+b[i:i+4000])
