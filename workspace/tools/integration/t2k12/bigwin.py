import sys,os,collections
# usage: T2K4_DIR=DIR bigwin.py [MINMASS]  -> per (seed, decision) the mass of its owned windows in ON / OFF, the windows with |step|>=3 (not D4 / VBlank phase sized) spelled out,
# ranked by ON + OFF mass. A decision in both scenes with the same window is scene-free. Windows after the first are carried (prev != 0) or chained in the same decision.
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','t2k10'))
import classes as C
MIN=int(sys.argv[1]) if len(sys.argv)>1 else 25
dec=collections.defaultdict(lambda: {'on':[],'off':[]})
for sc in ('on','off'):
    for w in C.windows(sc):
        if w['cls']!='00 exact-start': dec[(w['seed'],str(w['d']))][sc].append(w)
out=[]
for (s,d),v in dec.items():
    tot={sc:sum(w['mass'] for w in v[sc]) for sc in v}
    big={sc:[w for w in v[sc] if abs(w['step'])>=3] for sc in v}
    out.append((tot['on']+tot['off'],s,d,tot,big))
for t,s,d,tot,big in sorted(out,key=lambda x:-x[0]):
    if t<MIN: break
    parts=[]
    for sc in ('on','off'):
        if tot[sc]:
            parts.append(f"{sc.upper()} {tot[sc]} ["+'; '.join(f"{w['cause']} {w['step']:+d}/{w['rows']}r/{w['mass']} prev={w['prevc']}" for w in big[sc])+"]")
    print(f"{t:4} s{s} d{d}: "+' | '.join(parts))
