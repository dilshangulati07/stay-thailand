"""Builds data/nearby.json: for every hotel, a free photo of a real place close by
(a temple, beach, park, market or district picture from Wikidata/Wikimedia Commons),
used when the hotel itself has no free photo. Input: ../stay-raw/places.json,
[label, Commons file, lat, lng] for places in Thailand that have a Wikidata image."""
import json, math, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = json.load(open(os.path.join(ROOT, '..', 'stay-raw', 'places.json')))
BAD = re.compile(r'cineplex|cinema|group|crowd|fire|crash|portrait|people', re.I)
L = json.load(open(os.path.join(ROOT, '..', 'stay-raw', 'place-licences.json')))  # file -> [author, licence, w, h]
# only places whose photo has a known author and licence, landscape-ish, at least 640 px wide
P = [p for p in P if not BAD.search(p[1]) and p[1] in L and L[p[1]][1] and L[p[1]][2] >= 640 and L[p[1]][2] >= L[p[1]][3] * 0.9]
H = json.load(open(os.path.join(ROOT, 'data', 'hotels.json')))['hotels']
M = json.load(open(os.path.join(ROOT, 'data', 'more.json')))['rows']
hs = [(h['id'], h['lat'], h['lng']) for h in H] + [(r[7], r[2], r[3]) for r in M]

def km(a, b, c, d):
    r = math.pi / 180
    x = math.sin((c - a) * r / 2) ** 2 + math.cos(a * r) * math.cos(c * r) * math.sin((d - b) * r / 2) ** 2
    return 12742 * math.asin(math.sqrt(x))

# a coarse grid so each hotel only checks places nearby
grid = {}
for i, p in enumerate(P):
    grid.setdefault((int(p[2] * 4), int(p[3] * 4)), []).append(i)

used, out = {}, {}
for k, lat, lng in hs:
    gx, gy = int(lat * 4), int(lng * 4)
    cand = []
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            for i in grid.get((gx + dx, gy + dy), []):
                d = km(lat, lng, P[i][2], P[i][3])
                if d < 25: cand.append((d, i))
    if not cand: continue
    cand.sort()
    near = [c for c in cand if c[0] <= max(cand[0][0] * 1.8, 1.5)][:3]
    h = 0
    for ch in str(k): h = (h * 31 + ord(ch)) & 0xFFFFFFFF
    d, i = near[h % len(near)]
    if i not in used: used[i] = len(used)
    out[k] = [used[i], round(d, 1)]
places = [None] * len(used)
for i, j in used.items(): places[j] = [P[i][0], P[i][1], L[P[i][1]][0] or 'Wikimedia Commons', L[P[i][1]][1]]
json.dump({'places': places, 'hotels': out}, open(os.path.join(ROOT, 'data', 'nearby.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(places), 'places for', len(out), 'of', len(hs), 'hotels;', os.path.getsize(os.path.join(ROOT, 'data', 'nearby.json')) // 1024, 'KB')
