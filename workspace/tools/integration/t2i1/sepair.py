import re,sys,collections
# usage: sepair.py FILE [MINABS=3]: pair ROM/ENG SE rows per SE id by order; print mismatching pairs with the preceding ROM script name
f=sys.argv[1]; mn=int(sys.argv[2]) if len(sys.argv)>2 else 3
rom=collections.defaultdict(list); eng=collections.defaultdict(list); last=""; ctx={}
for l in open(f):
    m=re.match(r"\s*(-?\d+) (ROM|ENG)\s+SE (\d+)",l)
    if m:
        (rom if m[2]=="ROM" else eng)[m[3]].append(int(m[1]))
        if m[2]=="ROM": ctx[(m[3],len(rom[m[3]])-1)]=last
        continue
    m=re.match(r"\s*(-?\d+) ROM\s+(BattleScript_\S+) ex0",l)
    if m: last=f"{m[2]}@{m[1]}"
n=0
for k in rom:
    for i,(a,b) in enumerate(zip(rom[k],eng.get(k,[]))):
        if abs(b-a)>=mn and n<14: print(f"SE{k}#{i} rom{a} eng{b} step{b-a:+d} after {ctx.get((k,i))}"); n+=1
