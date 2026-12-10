"""Builds data/photos.json: free Wikimedia Commons photos for hotels that have one.
Keys are hand-picked hotel ids or Wikidata ids of the extra hotels."""
import hashlib, json, os, urllib.parse
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# key: (file name, original width, credit, licence)
P = {
 'peninsula': ('The Peninsula Bangkok.JPG', 1075, 'Terence Ong', 'CC BY 2.5'),
 'mandarin-oriental': ('MO Bangkok exterior.jpg', 1000, 'Mandarin Oriental Hotel Group', 'CC BY-SA 3.0'),
 'royal-cliff': ('Royal Cliff Grand Hotel & Spa Exterior.jpg', 802, 'Kannaphon', 'Public domain'),
 'baiyoke-sky': ('The Baiyoke Tower II closeup in Bangkok, Thaliand.jpg', 667, 'Paolobon140', 'CC0'),
 'lebua': ('Lebua at State Tower IMG 1402 01.jpg', 2448, 'Na derdingseben', 'CC BY-SA 3.0'),
 'millennium-hilton': ('Chao Phraya and The Hilton Hotel (7997316754).jpg', 4378, 'Fabio Achilli', 'CC BY 2.0'),
 'grand-hyatt-erawan': ('Grand Hyatt Erawan, Bangkok.jpg', 6000, 'Supanut Arunoprayote', 'CC BY-SA 4.0'),
 'amanpuri': ('D85 0192 Amanpuri Phuket Thailand Photographed by Trisorn Triboon.jpg', 8256, 'Tris T7', 'CC BY 3.0'),
 'royal-rattanakosin': ('โรงแรมรัตนโกสินทร์ April2021 Royal Rattanakosin Hotel 09.jpg', 4032, 'Chainwit.', 'CC BY-SA 4.0'),
 'marriott-marquis': ("Bangkok Marriott Marquis Queen's Park December 2020.jpg", 1756, 'Chainwit.', 'CC BY-SA 4.0'),
 'pathumwan-princess': ('パトムワンプリンセス・バンコク.jpg', 4080, 'Syced', 'CC0'),
 'shanghai-mansion': ('Shanghai Mansion Bangkok.jpg', 3072, 'Syced', 'CC0'),
 'eastin-grand-sathorn': ('Eastin Grand Hotel Sathorn.jpg', 3072, 'Syced', 'CC0'),
 'novotel-siam': ('Novotel Bangkok on Siam Square.jpg', 4080, 'Syced', 'CC0'),
 'sindhorn-kempinski': ('Sindhorn Kempinski Bangkok.jpg', 3072, 'Syced', 'CC0'),
 'kimpton-maa-lai': ('Kimpton Maa-Lai Bangkok, an IHG Hotel - SHA Extra Plus.jpg', 3072, 'Syced', 'CC0'),
 'Q11318691': ('The Twin Towers Hotel, Bangkok.JPG', 1152, 'Hans Olav Lien', 'CC BY-SA 3.0'),
 'Q111114603': ('Chinatown Hotel.jpg', 4080, 'Syced', 'CC0'),
 'Q11226739': ('JW Marriott Hotel Bangkok.jpg', 3072, 'Syced', 'CC0'),
 'Q111403230': ('Crowne Plaza Lumpini Park Exterior Night Shot.png', 1024, 'Crowne Plaza Bangkok Lumpini Park', 'CC BY-SA 3.0'),
 'Q111403439': ('The Grand Fourwings Convention Hotel Bangkok.jpg', 3072, 'Syced', 'CC0'),
 'Q111403238': ('Krungsri River Hotel.jpg', 4080, 'Syced', 'CC0'),
 'Q111854897': ('The Quarter Hualamphong by UHG.jpg', 4080, 'Syced', 'CC0'),
 'Q111403179': ('The Athenee Hotel, a Luxury Collection Hotel, Bangkok.jpg', 3072, 'Syced', 'CC0'),
 'Q111403181': ('Renaissance Bangkok Ratchaprasong Hotel - Sha Extra Plus.jpg', 4080, 'Syced', 'CC0'),
 'Q111855075': ('Luxx XL Langsuan Hotel Bangkok.jpg', 3072, 'Syced', 'CC0'),
 'Q111862990': ('Rongratana Executive Residence.jpg', 4080, 'Syced', 'CC0'),
 'Q111403580': ('The Waters Khao Lak by Katathani.jpg', 4032, 'Felix237', 'CC BY-SA 4.0'),
 'Q111863003': ('Montien Hotel, Si Lom, Bangkok (2022) - 04.jpg', 4032, 'Chainwit.', 'CC BY 4.0'),
 'Q111855092': ('Grand Napat Hotel CM (1) (12661164484).jpg', 4608, 'Iain Cameron', 'CC BY 2.0'),
 'Q111862918': ('Mövenpick Resort Khao Yai 01 (cropped).png', 931, 'Thairath Variety', 'CC BY 3.0'),
 'Q111403265': ('Ramada Plaza by Wyndham Bangkok Menam Riverside, Bangkok 02.jpg', 4000, 'Medelam', 'CC BY-SA 4.0'),
 'Q55641869': ('Sri Panwa Phuket, Vichit, Thailand (Unsplash).jpg', 3648, 'David Hieb', 'CC0'),
 'Q139493684': ('4Y1A1198 (32704889724).jpg', 3000, 'Ninara', 'CC BY 2.0'),
 'Q111112808': ('More than Sleep Hostel Pakchong.jpg', 4080, 'Syced', 'CC0'),
 'Q112005243': ('Zayn Hotel Bangkok.jpg', 3072, 'Syced', 'CC0'),
 'Q111114468': ('@ Hua Lamphong.jpg', 3072, 'Syced', 'CC0'),
 'Q112004743': ('The Unforgotten B&B.jpg', 4080, 'Syced', 'CC0'),
 'Q2373311': None,
}
def url(name, w, orig):
    n = name.replace(' ', '_'); h = hashlib.md5(n.encode()).hexdigest(); q = urllib.parse.quote(n)
    if orig <= w: return f'https://upload.wikimedia.org/wikipedia/commons/{h[0]}/{h[:2]}/{q}'
    return f'https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/{w}px-{q}'
out = {}
for k, v in P.items():
    if not v: continue
    name, w, by, lic = v
    out[k] = {'s': url(name, 500, w), 'l': url(name, 960, w), 'by': by, 'lic': lic,
              'page': 'https://commons.wikimedia.org/wiki/File:' + urllib.parse.quote(name.replace(' ', '_'))}
json.dump(out, open(os.path.join(ROOT, 'data', 'photos.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(out)); print(out['peninsula']['l'])
