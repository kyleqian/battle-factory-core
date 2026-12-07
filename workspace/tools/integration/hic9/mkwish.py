# hic9 wishcharm labs: the faster Rattata (Wish, then Seismic Toss) vs a slower level-20 Liechi Tentacool whose Charm is the turn's last move; the Wish then comes true at full HP (T2I s4905 d2).
import json,sys
base=json.load(open('tools/battle-lab/bsr3-wish-liechi-on.json'))
def mon(sp,lv,moves,item=0,spd=0):
    m=json.loads(json.dumps(base['overrides']['parties']['player'][0])); m.update(species=sp,level=lv,moves=(moves+[moves[0]]*4)[:4],item=item); m['evs']['speed']=spd; return m
for side in ('plr','foe'):
    for scene in ('on','off'):
        lab=json.loads(json.dumps(base)); lab['profile']=f'battle-scene-{scene}'
        pl=[mon(19,43,[273,69])]*3; op=[mon(72,20,[204],168)]*3
        if side=='foe': pass
        lab['overrides']['parties']={'player':pl,'opponent':op}
        lab['trace']['segments']=[{"frames":2,"buttons":["A"]},{"frames":18,"buttons":[]},{"frames":2,"buttons":["A"]},{"frames":1500,"buttons":[]},{"frames":2,"buttons":["A"]},{"frames":18,"buttons":[]},{"frames":2,"buttons":["RIGHT"]},{"frames":10,"buttons":[]},{"frames":2,"buttons":["A"]},{"frames":1900,"buttons":[]}]
        json.dump(lab,open(f'tools/battle-lab/hic9-wishcharm-{scene}.json','w'))

