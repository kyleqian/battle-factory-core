#!/usr/bin/env python3
"""t2i1: reproducible draw of the 28 TUNING T2I candidate seeds. usage: drawSeeds.py [N=60] -> one seed per line.
random.Random(20261214).randint(1, 9999); skips Brain seeds (seed % 49 in {26, 33}), duplicates, every seed of T2 / T2X / T2Y / T2Z / T2W / T2V / T2U / T2T / T2S / T2P / T2R / T2N / T2O / T2M / T2L / T2J / T2Q (the T2Q16 are in the candidate list below too)
and every candidate of every earlier draw (excluded-candidates.txt = the union of the first 60 of each tools/integration/t2*1/drawSeeds.py incl. t2n1's, t2o1's, t2m1's, t2l1's and t2j1's, incl. the T2Q candidates 6426 6059 1090 ..., plus every seed named by a file in any */corpus dir (rejected ones too) or any on.seeds / off.seeds of the main checkout's .integration/evidence, and t2n/)."""
import os, random, sys
import random, sys
T2 = {int(x) for x in "2 6 165 499 830 1028 1415 1914 2230 2741 3158 3738 4235 4686 5063 5569 6079 6912 7295 8108 8612 97 310 319 648 6568 7682".split()}
T2X = {7778, 7289, 520, 1328, 4774, 5321, 3686, 4827, 1706, 6687, 5654, 4037}
T2Y = {605, 9709, 4287, 4954, 8865, 2411, 2736, 4650, 6449, 3887, 4392, 1418}
T2W = {2324, 4083, 2440, 3828, 3165, 2705, 1108, 1397, 3762, 2299, 5281, 627, 7441}
T2V = {2746, 9995, 5090, 192, 2174, 8296, 3878, 8955, 3871, 140, 4941, 7770}
T2U = {2058, 733, 2865, 5084, 4441, 5069, 1403, 8905, 5959, 2142, 1532, 8788}
T2Z = {235, 932, 1564, 1571, 1877, 3815, 5877, 5897, 6395, 6454, 7552, 8986}
T2S = {237, 6683, 372, 311, 6446, 7256, 9289, 1737, 8590, 9113, 1242, 4260}
T2T = {8033, 129, 5779, 1358, 3345, 2825, 1641, 8651, 9180, 3338, 6096, 2882}
T2R = {9743, 1142, 4444, 5211, 8922, 5706, 6359, 4018, 384, 7443, 5049, 7640, 2540, 1673, 2369, 2341, 5387, 5089, 4906, 1374, 408, 1333, 9949, 9708}
T2N = {4715, 6137, 6853, 8889, 4514, 5427, 403, 3937, 3143, 3771, 4057, 2591, 4314, 2982, 721, 4512, 9257, 6479, 7158, 4112, 6752, 4425, 6915, 2472, 7298, 9254, 9663, 1830}
T2O = {9077, 4929, 7933, 7711, 4065, 2413, 4669, 1784, 5928, 8899, 2710, 7361, 8960, 9438, 8250, 9106, 1034, 4019, 7658, 1739, 5519, 6299, 7803, 103, 6337, 9300, 6314, 5274, 2132}
T2M = {7921, 1698, 4742, 4778, 6580, 3480, 7071, 9877, 3375, 7918, 3528, 5532, 8103, 5825, 2343, 1233, 4325, 4963, 5824, 4776, 777, 5712, 3385, 4788, 7996, 2653, 5991, 6261}
T2L = {4426, 4984, 4664, 2579, 7982, 8871, 217, 1364, 2144, 6005, 7608, 3800, 8070, 6168, 4830, 9558, 1609, 8341, 7102, 8996, 8051, 4375, 5096, 9462, 1554, 1489, 9164, 2928}
T2J = {146, 186, 338, 591, 823, 930, 1114, 1156, 1683, 1883, 1962, 2148, 3431, 3443, 4456, 4649, 4687, 5193, 5641, 5754, 6821, 7587, 7700, 8448, 9065, 9570, 9705, 9724}
T2Q = {8373, 2739, 8777, 5977, 5185, 1921, 7342, 3833, 9846, 8490, 8648, 9823, 4333, 9350, 7170, 9726}
CAND = {int(x) for x in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "excluded-candidates.txt")).read().split()}
SKIP = T2R | T2 | T2X | T2Y | T2Z | T2W | T2V | T2U | T2T | T2S | T2N | T2O | T2M | T2L | T2J | T2Q | CAND
n = int(sys.argv[1]) if len(sys.argv) > 1 else 60
r = random.Random(20261214); out = []
while len(out) < n:
    s = r.randint(1, 9999)
    if s % 49 in (26, 33) or s in SKIP or s in out: continue
    out.append(s)
print("\n".join(map(str, out)))
