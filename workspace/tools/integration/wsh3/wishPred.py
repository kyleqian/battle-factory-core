#!/usr/bin/env python3
# usage: wishPred.py CMDTRACE.json   (a t2k14 `c/SEED-on.engine.json` cmdtrace)
# for every general-animation WISH_HEAL command print its frame and the five engine commands before it (the predecessor grouping of wsh3)
import json, sys
c = json.load(open(sys.argv[1]))['cmds']
for i, r in enumerate(c):
    if r[3] == 'general-animation' and 'WISH_HEAL' in json.dumps(r):
        print('WISH_HEAL cmd @%d' % r[0])
        for q in c[i-5:i]: print('   @%d %s b%s' % (q[0], q[3], q[4]))
