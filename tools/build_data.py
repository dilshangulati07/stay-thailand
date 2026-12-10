"""Builds data/hotels.json (hand-picked) and data/more.json (Wikidata hotels).
Run: python3 tools/build_data.py  (needs ../stay-raw/wikidata-hotels.json and Metro Buddy's transit.json)"""
import json, math, re, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from picks import H
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = json.load(open(os.path.join(ROOT, '..', 'stay-raw', 'wikidata-hotels.json')))
T = json.load(open(os.path.join(ROOT, '..', 'metro-buddy', 'data', 'transit.json')))

def n(s): return re.sub(r'[^a-z0-9ก-๙]+', '', s.lower().replace('’', "'"))
byname = {}
for r in W: byname.setdefault(n(r[1]), r)
ALIAS = {  # Wikidata or OpenStreetMap (Nominatim) name or coordinates when the name differs
 'shangri-la-bkk': 'Shangri-La Bangkok', 'the-siam': 'The Siam', 'riva-surya': 'Riva Surya Bangkok - SHA Extra Plus',
 'sindhorn-kempinski': 'Sindhorn Kempinski Bangkok', 'centara-grand-cw': 'Centara Grand & Bangkok Convention Centre at CentralWorld',
 'lub-d-siam': 'Lub d Bangkok Siam (SHA Plus Certified)', '137-pillars-bkk': '137 Pillars Suites Bangkok',
 'hotel-indigo-wireless': 'Hotel Indigo Bangkok Wireless Road, an Ihg Hotel - Sha Extra Plus', 'ad-lib': 'Ad Lib',
 'raweekanlaya': 'The Raweekanlaya Bangkok',
}
OSM = {  # from OpenStreetMap via Nominatim, 10 Dec 2026
 'capella': (13.71327, 100.51116), 'ibis-riverside': (13.71738, 100.50969), 'rosewood-bkk': (13.74354, 100.54899),
 'siam-at-siam': (13.74723, 100.52691), 'ibis-siam': (13.74697, 100.529), 'pathumwan-princess': (13.74346, 100.5297),
 'the-standard': (13.72315, 100.52808), 'movenpick-bdms': (13.7475, 100.54739), 's33': (13.73489, 100.56707),
 'ibis-suk4': (13.73799, 100.55352), 'pranakorn-heritage': (13.7651, 100.50582),
 'siam-kempinski': (13.74854, 100.53482), 'kimpton-maa-lai': (13.73766, 100.54352),
}
PROV = {'Bangkok': 'bangkok', 'Chiang Mai': 'chiang-mai', 'Phuket': 'phuket', 'Krabi': 'krabi', 'Koh Samui': 'surat-thani',
        'Pattaya': 'chonburi', 'Hua Hin': 'prachuap-khiri-khan', 'Kanchanaburi': 'kanchanaburi', 'Amphawa': 'samut-songkhram',
        'Nan': 'nan', 'Khao Lak': 'phang-nga', 'Khao Yai': 'nakhon-ratchasima'}

lines = {l['id']: l for l in T['lines']}
stations = [s for s in T['stations'] if s.get('lat')]
def hav(a, b, c, d):
    R = 6371000; p1, p2 = math.radians(a), math.radians(c); dp = p2 - p1; dl = math.radians(d - b)
    return 2 * R * math.asin(math.sqrt(math.sin(dp/2)**2 + math.cos(p1)*math.cos(p2)*math.sin(dl/2)**2))
def nearest(lat, lng):
    best = min(stations, key=lambda s: hav(lat, lng, s['lat'], s['lng']))
    m = hav(lat, lng, best['lat'], best['lng'])
    if m > 3000: return None
    L = lines[best['line']]
    return {'id': best['id'], 'name': best['name_en'], 'name_th': best['name_th'], 'line': best['line'],
            'system': L['short'], 'color': L['color'], 'm': round(m / 10) * 10}

out, used = [], set()
for (hid, name, city, area, stars, price, moods, views, feats, floors, desc, srcs, wname) in H:
    if hid == 'chatrium-grand': continue  # no reliable location found
    if hid in OSM:
        lat, lng = OSM[hid]; th = ''; qid = ''; rooms = 0; web = ''
    else:
        r = byname.get(n(ALIAS.get(hid, wname)))
        if not r: print('NO LOCATION', hid); continue
        qid, _, th, lat, lng, wf, rooms, web = r; used.add(qid)
        floors = floors or wf
    if 'quiet' in moods:
        moods = [m for m in moods if m != 'quiet']; feats = list(feats) + ['quiet']
    h = {'id': hid, 'name': name, 'name_th': th, 'city': city, 'area': area, 'province': PROV[city],
         'lat': lat, 'lng': lng, 'stars': stars, 'price': price, 'moods': moods, 'views': views, 'features': sorted(set(feats)),
         'floors': floors, 'rooms': rooms, 'description': desc, 'website': web,
         'sources': srcs + ([f'https://www.wikidata.org/wiki/{qid}'] if qid and f'https://www.wikidata.org/wiki/{qid}' not in srcs else [])}
    if city == 'Bangkok':
        st = nearest(lat, lng)
        if st: h['station'] = st
    out.append(h)

meta = {'checked': '2026-12-10', 'priceBands': {'1': 'under 1,500', '2': '1,500-3,500', '3': '3,500-8,000', '4': 'over 8,000'},
        'note': 'Price bands are the usual lowest nightly rate for a standard room, in Thai baht. Check live prices before booking.'}
json.dump({'meta': meta, 'hotels': out}, open(os.path.join(ROOT, 'data', 'hotels.json'), 'w'), ensure_ascii=False, indent=1)

# Extra hotels from Wikidata: compact rows [name, name_th, lat, lng, floors, rooms, website, qid]
more = [[r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[0]] for r in W if r[0] not in used]
more = [m for m in more if 5.5 < m[2] < 20.6 and 97.3 < m[3] < 105.7]
json.dump({'source': 'Wikidata (CC0), query of 10 Dec 2026', 'cols': ['name', 'name_th', 'lat', 'lng', 'floors', 'rooms', 'website', 'qid'], 'rows': more},
          open(os.path.join(ROOT, 'data', 'more.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'picks,', len(more), 'more;', sum(1 for h in out if 'station' in h), 'with a station')

# Stations for #st= links from Metro Buddy: [id, name_en, name_th, lat, lng, system]
json.dump([[s['id'], s['name_en'], s['name_th'], s['lat'], s['lng'], lines[s['line']]['short']] for s in stations],
          open(os.path.join(ROOT, 'data', 'stations.json'), 'w'), ensure_ascii=False, separators=(',', ':'))

# ---- Give every extra hotel a province and district (nearest place in Thai Trips' list),
# and Bangkok-area ones their nearest station.
P = json.load(open(os.path.join(ROOT, '..', 'thai-trips', 'data', 'places.json'))) + json.load(open(os.path.join(ROOT, 'tools', 'bangkok-districts.json')))  # Bangkok's 50 districts (Wikidata)
TT = json.load(open(os.path.join(ROOT, '..', 'thai-trips', 'data', 'trips.json')))
dists = [p for p in P if p[5] == 'd']
def near_place(lat, lng, pool):
    best = None; bm = 9e9
    for p in pool:
        dlat = (p[3] - lat) * 111; dlng = (p[4] - lng) * 108
        m = dlat * dlat + dlng * dlng
        if m < bm: bm, best = m, p
    return best
rows = []
for name, th, lat, lng, floors, rooms, web, qid in more:
    prov = near_place(lat, lng, P)[2]
    d = near_place(lat, lng, [p for p in dists if p[2] == prov] or dists)
    st = nearest(lat, lng) if prov in ('bangkok', 'nonthaburi', 'samut-prakan', 'pathum-thani') else None
    rows.append([name, th, lat, lng, floors, rooms, web, qid, prov, d[0], d[1], [st['id'], st['m']] if st else 0])
AG = json.load(open(os.path.join(ROOT, 'tools', 'agoda.json')))
BK = json.load(open(os.path.join(ROOT, 'tools', 'booking.json')))
for h in out:
    if h['id'] in AG: h['agoda'] = 'https://www.agoda.com' + AG[h['id']]
    if h['id'] in BK: h['booking'] = BK[h['id']]
    d = near_place(h['lat'], h['lng'], [p for p in dists if p[2] == h['province']] or dists)
    h['district'], h['district_th'] = d[0], d[1]
json.dump({'meta': meta, 'hotels': out}, open(os.path.join(ROOT, 'data', 'hotels.json'), 'w'), ensure_ascii=False, indent=1)
provs = {p['id']: [p['name_en'], p['name_th']] for p in TT['provinces']}
json.dump({'source': 'Wikidata (CC0), query of 10 Dec 2026; province and district from Thai Trips place list',
           'cols': ['name', 'name_th', 'lat', 'lng', 'floors', 'rooms', 'website', 'qid', 'province', 'district', 'district_th', 'station'],
           'provinces': provs, 'rows': rows},
          open(os.path.join(ROOT, 'data', 'more.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
from collections import Counter
c = Counter(r[8] for r in rows); print(len(c), 'provinces;', c.most_common(12))
