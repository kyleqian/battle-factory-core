import sys,os,collections
# usage: T2K4_DIR=DIR big3.py [MINSTEP=3]  -> every owned window with |step|>=MINSTEP (not D4 / VBlank-phase sized), both scenes, with its own mass and the mass chained behind it
# (the following windows of the same segment until the cumulative offset returns to 0); then grouped by (cause, step) with the seed count (a rule shows up in >1 seed).
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','t2k10'))
import classes as C
MIN=int(sys.argv[1]) if len(sys.argv)>1 else 3
rows=[]
for sc in ('on','off'):
    W=C.windows(sc)
    for i,w in enumerate(W):
        if w['cls']=='00 exact-start' or abs(w['step'])<MIN: continue
        tail=0; cum=w['prev']+w['step']; j=i+1
        while cum!=0 and j<len(W) and W[j]['si']==w['si'] and W[j]['seed']==w['seed']:
            tail+=W[j]['mass']; cum=W[j]['prev']+W[j]['step']; j+=1
        rows.append((sc,w,tail))
print('== windows |step|>=%d, ranked by own+tail'%MIN)
for sc,w,tail in sorted(rows,key=lambda x:-(x[1]['mass']+x[2])):
    print(f"{sc} s{w['seed']} d{w['d']} {w['cause']} {w['step']:+d} prev{w['prev']:+d} rows{w['rows']} own{w['mass']} tail{tail} cls={w['cls'][:3]} prevc={w['prevc']} ecmd={w['ecmd']}")
print('== grouped by (scene, cause, step)')
g=collections.defaultdict(list)
for sc,w,tail in rows: g[(sc,w['cause'],w['step'])].append((w['seed'],w['d'],w['mass']+tail))
for k,v in sorted(g.items(),key=lambda x:-sum(m for _,_,m in x[1])):
    print(k,'seeds',len({s for s,_,_ in v}),'win',len(v),'mass',sum(m for _,_,m in v),v[:6])
