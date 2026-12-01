"""rdf1: ROM script rows of a labCompare .rom.json (frame, label, exec flag, anim, main, comm0, move, tp): usage romRows.py LAB.rom.json LO HI"""
import json,sys
def load(path):
    d=json.load(open(path)); names=d['names']
    out=[]
    for r in d['rows']:
        out.append((r[0], names.get(hex(r[1]), hex(r[1])).replace('BattleScript_',''), r[2], r[3], r[4], r[5], r[8], r[9]))
    return out
if __name__=='__main__':
    lo=int(sys.argv[2]); hi=int(sys.argv[3])
    for r in load(sys.argv[1]):
        if lo<=r[0]<=hi: print(r)
