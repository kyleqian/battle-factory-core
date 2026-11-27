#!/usr/bin/env python3
"""t2k15: cross-corpus view of win-NAME.json (dump.py). usage: shared.py DIR [MINCORPORA=2] [TOP=40]
Prints (1) class mass per corpus / scene, (2) per (scene, cause) groups present in >= MINCORPORA corpora (windows / own mass by corpus, step mode),
(3) the same grouped by (scene, class, ecmd, previous-command kind), (4) |step| >= 3 windows by (scene, cause) over all corpora."""
import collections, json, sys
D = sys.argv[1]; MINC = int(sys.argv[2]) if len(sys.argv) > 2 else 2; TOP = int(sys.argv[3]) if len(sys.argv) > 3 else 40
NAMES = ['t2', 't2x', 't2y', 't2z', 't2w']
W = {n: json.load(open(f'{D}/win-{n}.json')) for n in NAMES}
def pk(pc):
    for p, k in (('start', 'start'), ('ctl-hit', 'hit'), ('stat', 'stat'), ('ctl-chain:15', 'sendin'), ('cry', 'cry'), ('ctl-chain:16', 'faint'),
                 ('ctl-chain:114', 'summary'), ('ctl-chain:90', 'hp'), ('gen:', 'gen'), ('body:', 'body')):
        if pc.startswith(p): return k
    return pc
print('== (1) class mass by corpus (own window mass; windows)')
for sc in ('on', 'off'):
    cl = sorted({w['cls'] for n in NAMES for w in W[n] if w['sc'] == sc}, key=lambda c: -sum(w['mass'] for n in NAMES for w in W[n] if w['sc'] == sc and w['cls'] == c))
    print(sc, 'class | ' + ' | '.join(NAMES) + ' | all')
    for c in cl:
        cells = []
        for n in NAMES:
            l = [w for w in W[n] if w['sc'] == sc and w['cls'] == c]; cells.append(f"{sum(w['mass'] for w in l)}/{len(l)}")
        al = [w for n in NAMES for w in W[n] if w['sc'] == sc and w['cls'] == c]
        print(f"  {c[:48]:48} | " + ' | '.join(cells) + f" | {sum(w['mass'] for w in al)}/{len(al)}")
def group(keyf, title, pred=lambda w: True):
    print('==', title)
    for sc in ('on', 'off'):
        g = collections.defaultdict(lambda: collections.defaultdict(list))
        for n in NAMES:
            for w in W[n]:
                if w['sc'] == sc and pred(w): g[keyf(w)][n].append(w)
        rows = []
        for k, byc in g.items():
            if len(byc) < MINC: continue
            al = [w for l in byc.values() for w in l]
            steps = collections.Counter(w['step'] for w in al)
            rows.append((sum(w['mass'] for w in al), k, byc, al, steps))
        rows.sort(key=lambda r: -r[0])
        print(sc, f'(groups in >= {MINC} corpora: {len(rows)})')
        for m, k, byc, al, steps in rows[:TOP]:
            per = ' '.join(f"{n}:{len(byc[n])}/{sum(w['mass'] for w in byc[n])}" for n in NAMES if n in byc)
            print(f"  mass {m:5} win {len(al):3} tail {sum(w['tail'] for w in al):5} corp {len(byc)}  {k}  steps {dict(steps.most_common(4))}  [{per}]")
group(lambda w: w['cause'], '(2) by (scene, cause), any step, >= MINC corpora')
group(lambda w: (w['cls'][:3], w['ecmd'], pk(w['prevc'])), '(3) by (scene, class, ecmd, previous-command kind)')
group(lambda w: w['cause'], '(4) |step| >= 3 only, by cause', lambda w: abs(w['step']) >= 3)
print('== (5) per-(class, cause) constant over the pooled corpora (t2k11 permove, five corpora merged): modal clean step, corpora whose clean windows hit the mode, mass a constant at the mode removes')
for sc in ('on', 'off'):
    G = collections.defaultdict(list)
    for n in NAMES:
        for w in W[n]:
            if w['sc'] == sc: G[(w['cls'][:3], w['cause'])].append(dict(w, corpus=n))
    out = []
    for (k, c), l in G.items():
        cl = [w for w in l if w['prev'] == 0]
        h = collections.Counter(w['step'] for w in cl)
        if not h: continue
        mode, mc = h.most_common(1)[0]
        if mode == 0: continue
        gain = sum(max(0, w['rows'] * (abs(w['step']) - abs(w['step'] - mode))) for w in l)
        hit = sorted({w['corpus'] for w in cl if w['step'] == mode})
        out.append((gain, k, c, len(l), len(cl), mode, mc, hit, sum(w['mass'] for w in l)))
    out.sort(reverse=True)
    print(sc)
    for gain, k, c, n, nc, mode, mc, hit, m in out[:TOP]:
        print(f"  gain {gain:4} of mass {m:5} {k} {c:26} win {n:3} clean {nc:3} mode {mode:+d} x{mc}/{nc} corpora-at-mode {len(hit)} {hit}")
