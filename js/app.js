// Stay Thailand: the finder, the key-tag results, the detail sheet,
// saved hotels and the room-wishes note. Plain ES modules, no build step.
import { UI, LABELS, CITY_TH } from './i18n.js?v=9';
import { scene } from './scene.js?v=6';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
};

let lang = store.get('stay-lang', navigator.language?.startsWith('th') ? 'th' : 'en');
const t = (k, ...a) => { const v = UI[lang][k] ?? UI.en[k] ?? k; return typeof v === 'function' ? v(...a) : v; };
const lab = (group, key) => LABELS[group][key]?.[lang] ?? key;
const cityName = (c) => (lang === 'th' ? CITY_TH[c] || c : c);

let hotels = [];
let extra = [];        // 3,141 more hotels from Wikidata (less detail)
let provinces = {};    // province id -> [English, Thai]
let districtsOf = {};  // province id -> [[name, name_th, lat, lng], ...]
let extraShown = 24;
let extraList = [];
let meta = {};
let moreCount = 3141;
let saved = new Set(store.get('stay-saved', []));
let shown = 12;
let lastList = [];
let pinned = null; // { lat, lng, name } when the page was opened with #near= or #st=
let stations = [];
let stationById = {};
let photos = {}; // hotel id or Wikidata id -> free Wikimedia Commons photo of the hotel itself
let nearby = { places: [], hotels: {} }; // otherwise: a free photo of a real place close by

const DATA_V = '2026-12-10f'; // bump when data files change (they are cached for an hour)
const WALK = 800; // metres that count as "walk to BTS/MRT" (about 10 minutes)
const BANDS = { 1: [0, 1500], 2: [1500, 3500], 3: [3500, 8000], 4: [8000, null] };

/* ---------- start ---------- */
init();
async function init() {
  const data = await fetch(`data/hotels.json?v=${DATA_V}`).then((r) => r.json());
  hotels = data.hotels;
  meta = data.meta;
  const more = await fetch(`data/more.json?v=${DATA_V}`).then((r) => r.json());
  provinces = more.provinces;
  extra = more.rows.map(([name, name_th, lat, lng, floors, rooms, website, qid, province, district, district_th, st]) =>
    ({ name, name_th, lat, lng, floors, rooms, website, qid, province, district, district_th, st }));
  moreCount = extra.length;
  [photos, nearby] = await Promise.all([
    fetch(`data/photos.json?v=${DATA_V}`).then((r) => r.json()).catch(() => ({})),
    fetch(`data/nearby.json?v=${DATA_V}`).then((r) => r.json()).catch(() => ({ places: [], hotels: {} })),
  ]);
  // District centres for the Area filter, worked out from the hotels themselves
  const groups = {};
  [...hotels, ...extra].forEach((h) => {
    const k = `${h.province}|${h.district}`;
    (groups[k] ||= { province: h.province, name: h.district, th: h.district_th, lat: 0, lng: 0, n: 0 });
    groups[k].lat += h.lat; groups[k].lng += h.lng; groups[k].n += 1;
  });
  Object.values(groups).forEach((g) => { (districtsOf[g.province] ||= []).push({ ...g, lat: g.lat / g.n, lng: g.lng / g.n }); });
  buildChips();
  buildCities();
  applyLang();
  bind();
  renderSaved();
  buildWishes();
  await loadStations();
  stationById = Object.fromEntries(stations.map((st) => {
    const line = { BTS: '#7AC143', MRT: '#1E4F9C', ARL: '#8E1B2E', SRT: '#D6001C' }[st.system] || '#888';
    return [st.id, { name: st.name_en, name_th: st.name_th, system: st.system, color: line }];
  }));
  if (location.hash.length > 1) readHash();
  motion();
}

/* ---------- language ---------- */
function applyLang() {
  document.documentElement.lang = lang;
  $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  $$('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
  $('#lang').textContent = lang === 'th' ? 'EN' : 'ไทย';
  $('#counts').textContent = t('countsTail', hotels.length, moreCount, Object.keys(districtsOf).length);
  $('#count-n').textContent = (hotels.length + moreCount).toLocaleString(lang === 'th' ? 'th' : 'en');
  // chip labels
  $$('.chip[data-group]').forEach((c) => { const { group, key } = c.dataset; $('span', c).textContent = lab(group, key); });
  $$('#w-list .chip').forEach((c) => { $('span', c).textContent = LABELS.wishes[c.dataset.key][lang === 'th' ? 1 : 0]; });
  const cityVal = $('#city').value;
  buildCities(cityVal);
  if (!$('#results').hidden) runSearch(false);
  renderSaved();
  renderNote();
}

/* ---------- form ---------- */
function chip(group, key, name) {
  return `<label class="chip" data-group="${group}" data-key="${key}"><input type="checkbox" name="${name}" value="${key}"><span>${esc(lab(group, key))}</span></label>`;
}
function buildChips() {
  $('#moods').innerHTML = Object.keys(LABELS.moods).map((k) => chip('moods', k, 'm')).join('');
  $('#views').innerHTML = Object.keys(LABELS.views).map((k) => chip('views', k, 'v')).join('');
  const feats = ['pool', 'infinity', 'rooftop', 'garden', 'beach', 'spa', 'gym', 'kids', 'kitchen', 'pets', 'boat', 'heritage', 'quiet', 'airport'];
  $('#features').innerHTML = feats.map((k) => chip('features', k, 'f')).join('');
}
const provName = (id) => { const p = provinces && provinces[id]; return p ? (lang === 'th' ? p[1] : p[0]) : id; };
function buildCities(keep = 'any') {
  const counts = {};
  [...hotels, ...extra].forEach((h) => { counts[h.province] = (counts[h.province] || 0) + 1; });
  const order = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
  $('#city').innerHTML = `<option value="any">${esc(t('anywhere'))}</option>` +
    order.map((c) => `<option value="${c}">${esc(provName(c))} (${counts[c].toLocaleString(lang === 'th' ? 'th' : 'en')})</option>`).join('');
  $('#city').value = [...$('#city').options].some((o) => o.value === keep) ? keep : 'any';
  buildAreas($('#area').value || 'any');
}
function buildAreas(keep = 'any') {
  const c = $('#city').value;
  const areas = c === 'any' ? [] : (districtsOf[c] || []).slice().sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));
  $('#area').innerHTML = `<option value="any">${esc(t('anyArea'))}</option>` + areas.map((a) => `<option value="${slug(a.name)}">${esc(lang === 'th' && a.th ? a.th : a.name)} (${a.n})</option>`).join('');
  $('#area').value = [...$('#area').options].some((o) => o.value === keep) ? keep : 'any';
  $('#area').disabled = areas.length < 2;
}

function readForm() {
  const checked = (name) => $$(`#finder input[name="${name}"]:checked`).map((i) => i.value);
  return {
    city: $('#city').value, area: $('#area').value, moods: checked('m'), views: checked('v'), features: checked('f'),
    budget: +$('#budget').value, stars: +$('#stars').value, sort: $('#sort').value,
    near: $('#near').checked, high: $('#high').checked, q: $('#q').value.trim(),
  };
}
function writeForm(p) {
  $('#city').value = p.city || 'any'; buildAreas(p.area || 'any');
  const set = (name, vals) => $$(`#finder input[name="${name}"]`).forEach((i) => { i.checked = vals.includes(i.value); });
  set('m', p.moods || []); set('v', p.views || []); set('f', p.features || []);
  $('#budget').value = String(p.budget || 4); $('#stars').value = String(p.stars || 0); $('#sort').value = p.sort || 'best';
  $('#near').checked = !!p.near; $('#high').checked = !!p.high; $('#q').value = p.q || '';
}

/* ---------- matching ---------- */
const dist = (a, b, c, d) => {
  const R = 6371000; const r = Math.PI / 180;
  const x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
};
const nearStation = (h) => h.station && h.station.m <= WALK;
const isHigh = (h) => h.features.includes('highfloor') || h.floors >= 20;

function score(h, p) {
  let got = 0; let max = 0; const why = [];
  for (const m of p.moods) { max += 10; if (h.moods.includes(m)) { got += 10; why.push(LABELS.moods[m].why[lang]); } }
  for (const v of p.views) { max += 8; if (h.views.includes(v)) { got += 8; why.push(lab('views', v).toLowerCase()); } }
  for (const f of p.features) { max += 6; if (h.features.includes(f)) { got += 6; why.push(lab('features', f).toLowerCase()); } }
  if (p.high) { max += 6; if (isHigh(h)) { got += 6; why.push(t('highfloor').toLowerCase()); } }
  max += 3;
  if (nearStation(h)) { got += 3; why.push(`${h.station.system} ${lang === 'th' ? h.station.name_th : h.station.name}`); }
  const pct = max === 3 ? null : Math.round((got / max) * 100); // nothing asked: no score
  return { pct, why };
}

// In the chosen district, or within 1.5 km of its centre (district borders are approximate)
function inArea(h, p) {
  if (p.area === 'any') return true;
  if (slug(h.district || '') === p.area) return true;
  const d = (districtsOf[p.city] || []).find((x) => slug(x.name) === p.area);
  return !!d && dist(d.lat, d.lng, h.lat, h.lng) < 1500;
}
function filterHotels(p) {
  const q = p.q.toLowerCase();
  return hotels.filter((h) => {
    if (p.city !== 'any' && h.province !== p.city) return false;
    if (!inArea(h, p)) return false;
    if (h.price > p.budget) return false;
    if (p.stars && h.stars < p.stars) return false;
    if (p.near && !nearStation(h)) return false;
    if (p.high && !isHigh(h)) return false;
    if (p.features.length && !p.features.every((f) => h.features.includes(f))) return false;
    if (q && !`${h.name} ${h.name_th} ${h.area} ${h.city} ${h.description} ${h.features.join(' ')}`.toLowerCase().includes(q)) return false;
    return true;
  });
}

function runSearch(scroll = true) {
  const p = readForm();
  let list = filterHotels(p).map((h) => ({ h, ...score(h, p) }));
  // Views are wishes, not hard filters, but a hotel with none of the asked views drops below those with one.
  if (pinned) {
    list = list.map((r) => ({ ...r, d: dist(pinned.lat, pinned.lng, r.h.lat, r.h.lng) })).filter((r) => r.d < 2500).sort((a, b) => a.d - b.d);
  } else if (p.sort === 'cheap') list.sort((a, b) => a.h.price - b.h.price || b.pct - a.pct);
  else if (p.sort === 'dear') list.sort((a, b) => b.h.price - a.h.price || b.pct - a.pct);
  else if (p.sort === 'station') list.sort((a, b) => (a.h.station?.m ?? 9e9) - (b.h.station?.m ?? 9e9));
  else list.sort((a, b) => (b.pct ?? 0) - (a.pct ?? 0) || b.h.stars - a.h.stars || a.h.price - b.h.price);
  lastList = list;
  shown = 12;
  extraList = filterExtra(p);
  extraShown = 24;
  drawExtra();
  $('#results').hidden = false;
  $('#res-h').textContent = list.length ? t('resH', list.length) : extraList.length ? t('resNonePicked') : t('resNone');
  const asked = p.moods.length + p.views.length + p.features.length + (p.high ? 1 : 0);
  $('#res-note').textContent = pinned ? t('resNear', pinned.name) : list.length && asked ? t('resTip') : '';
  drawList();
  writeHash(p);
  if (scroll) $('#results').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
// The extra hotels: only the filters they have data for (place, station, floors, name)
function filterExtra(p) {
  const q = p.q.toLowerCase();
  let list = extra.filter((h) => {
    if (p.city !== 'any' && h.province !== p.city) return false;
    if (!inArea(h, p)) return false;
    if (p.near && !(h.st && h.st[1] <= WALK)) return false;
    if (p.high && !(h.floors >= 20)) return false;
    if (q && !`${h.name} ${h.name_th} ${h.district} ${provName(h.province)}`.toLowerCase().includes(q)) return false;
    return true;
  });
  if (pinned) list = list.map((h) => ({ h, d: dist(pinned.lat, pinned.lng, h.lat, h.lng) })).filter((r) => r.d < 2500).sort((a, b) => a.d - b.d).map((r) => r.h);
  else if (p.sort === 'station') list.sort((a, b) => (a.st ? a.st[1] : 9e9) - (b.st ? b.st[1] : 9e9));
  else list.sort((a, b) => (b.floors || 0) + (b.rooms ? 1 : 0) + (b.website ? 1 : 0) - ((a.floors || 0) + (a.rooms ? 1 : 0) + (a.website ? 1 : 0)) || a.name.localeCompare(b.name));
  return list;
}
// The picture for a hotel: its own free photo when there is one, otherwise a free
// photo of a real place close by (clearly labelled as nearby, not the hotel).
const commons = (file, w) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=${w}`;
function pic(h) {
  const key = h.id || h.qid;
  const own = photos[h.id] || photos[h.qid];
  if (own) return { s: own.s, l: own.l, by: own.by, lic: own.lic, page: own.page, key };
  const n = nearby.hotels[h.id] || nearby.hotels[h.qid];
  if (!n) return null;
  const [name, file, by, lic] = nearby.places[n[0]];
  return { s: commons(file, 500), l: commons(file, 960), by, lic, page: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, '_'))}`, near: name, km: n[1], key };
}
function figure(h, size = 's') {
  const p = pic(h);
  if (!p) return scene(h);
  const alt = p.near ? t('nearAlt', p.near) : h.name;
  return `<img data-seed="${esc(p.key)}" data-kind="${esc((h.views && h.views[0]) || 'city')}" src="${esc(size === 'l' ? p.l : p.s)}" ${size === 's' ? `srcset="${esc(p.s)} 500w, ${esc(p.l)} 960w" sizes="(min-width: 1080px) 400px, (min-width: 680px) 50vw, 100vw"` : ''} alt="${esc(alt)}" loading="lazy" decoding="async">${p.near ? `<span class="near">${esc(t('near', p.near, p.km))}</span>` : ''}`;
}
function nearLine(h) {
  const p = pic({ ...h, id: h.qid });
  if (!p) return '';
  return `<p class="near-line">${p.near ? `${esc(t('near', p.near, p.km))} · ` : ''}<a href="${esc(p.page)}" target="_blank" rel="noopener">${esc(t('photo'))}: ${esc([p.by, p.lic].filter(Boolean).join(', ') || 'Wikimedia Commons')}</a></p>`;
}
function photoCredit(h) {
  const p = pic(h);
  if (!p) return '';
  const who = [p.by, p.lic].filter(Boolean).join(', ') || 'Wikimedia Commons';
  return `<a class="credit" href="${esc(p.page)}" target="_blank" rel="noopener">${esc(t('photo'))}: ${esc(who)}</a>`;
}
const COAST = new Set(['phuket', 'krabi', 'surat-thani', 'chonburi', 'phang-nga', 'trat', 'prachuap-khiri-khan', 'rayong', 'satun', 'trang', 'ranong', 'chumphon', 'phetchaburi', 'songkhla', 'pattani', 'narathiwat', 'nakhon-si-thammarat', 'chanthaburi']);
const HILLS = new Set(['chiang-mai', 'chiang-rai', 'mae-hong-son', 'nan', 'loei', 'phrae', 'lampang', 'phayao', 'tak', 'nakhon-ratchasima', 'kanchanaburi']);
// The view an extra hotel probably has, for its picture: we only know where it is
function extraView(h) {
  if (h.floors >= 12) return h.province === 'bangkok' && h.st ? 'city' : COAST.has(h.province) ? 'sea' : 'city';
  if (COAST.has(h.province)) return 'sea';
  if (HILLS.has(h.province)) return 'mountain';
  if (h.province === 'bangkok') return h.lng < 100.515 && h.lat > 13.7 && h.lat < 13.76 ? 'river' : 'city';
  return 'garden';
}
function extraCard(h, i = 0) {
  const s = h.st && stationById[h.st[0]];
  const facts = [h.floors ? t('floors', h.floors) : '', h.rooms ? t('d.rooms', h.rooms) : ''].filter(Boolean);
  const place = `${lang === 'th' && h.district_th ? h.district_th : h.district} · ${provName(h.province)}`;
  const kafe = `https://kafe-thailand.pages.dev/#near=${h.lat.toFixed(5)},${h.lng.toFixed(5)}&nn=${encodeURIComponent(h.name)}`;
  const hp = { name: h.name, city: provName(h.province) };
  const d = savedDates();
  return `<li style="--i:${i % 24}">
    <div class="ledger__fig">${figure({ ...h, id: h.qid, views: [extraView(h)] }, 's')}</div>
    <div>
      <h3>${esc(lang === 'th' && h.name_th ? h.name_th : h.name)}</h3>
      <p class="meta">${esc(place)}${facts.length ? ` · ${esc(facts.join(' · '))}` : ''}</p>
      ${s ? stationText({ ...s, m: h.st[1] }) : ''}
      ${nearLine(h)}
      <div class="room__acts">
        <a href="${esc(bookingUrl(hp, d.in, d.out))}" target="_blank" rel="noopener">Booking.com</a>
        <a href="${esc(googleUrl(hp, d.in, d.out))}" target="_blank" rel="noopener">Google Hotels</a>
        <a href="${esc(mapsUrl(hp))}" target="_blank" rel="noopener">${esc(t('d.maps'))}</a>
        ${h.website ? `<a href="${esc(h.website)}" target="_blank" rel="noopener">${esc(t('d.site'))}</a>` : ''}
        <a href="${esc(kafe)}">${esc(t('cafesShort'))}</a>
      </div>
    </div>
  </li>`;
}
function drawExtra() {
  const p = readForm();
  const box = $('#extra');
  box.hidden = !extraList.length;
  if (!extraList.length) return;
  const place = pinned ? pinned.name : p.city === 'any' ? t('inThailand') : provName(p.city);
  $('#extra-h').textContent = t(pinned ? 'extraNear' : 'extraH', extraList.length, place);
  const asked = p.moods.length + p.views.length + p.features.length;
  $('#extra-note').textContent = t('extraNote') + (asked || p.budget !== 4 || p.stars ? ` ${t('extraNoFilter')}` : '');
  const g = p.city === 'any' ? 'hotels in Thailand' : `hotels in ${provinces[p.city] ? provinces[p.city][0] : ''}`;
  $('#extra-google').href = `https://www.google.com/travel/search?q=${encodeURIComponent(g)}`;
  $('#extra-list').innerHTML = extraList.slice(0, extraShown).map((h, i) => extraCard(h, i)).join('');
  $('#extra-more').hidden = extraList.length <= extraShown;
}
function drawList() {
  $('#list').innerHTML = lastList.slice(0, shown).map((r, i) => card(r.h, r, i)).join('');
  $('#more').hidden = lastList.length <= shown;
}

/* ---------- cards ---------- */
const keyIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" fill="currentColor"/></svg>';
function priceText(n) { return `<span class="price" aria-label="price band ${n} of 4">${'฿'.repeat(n)}<i>${'฿'.repeat(4 - n)}</i></span>`; }
function bandText(n) {
  const [lo, hi] = BANDS[n]; const f = (x) => x.toLocaleString(lang === 'th' ? 'th' : 'en');
  if (!lo) return lang === 'th' ? `ต่ำกว่า ${f(hi)} บาท` : `under ${f(hi)} ฿`;
  if (!hi) return lang === 'th' ? `มากกว่า ${f(lo)} บาท` : `over ${f(lo)} ฿`;
  return lang === 'th' ? `${f(lo)}–${f(hi)} บาท` : `${f(lo)}–${f(hi)} ฿`;
}
function stationText(s) {
  if (!s) return '';
  const name = `${s.system} ${lang === 'th' ? s.name_th : s.name}`;
  const how = s.m <= 1500 ? t('walk', Math.max(1, Math.round(s.m / 80))) : t('taxi', (s.m / 1000).toFixed(1));
  return `<span class="station"><i style="background:${esc(s.color)}"></i>${esc(name)} · ${esc(how)}</span>`;
}
function card(h, r = null, i = 0) {
  const views = h.views.map((v) => `<li class="pill pill--view">${esc(lab('views', v))}</li>`).join('');
  const feats = h.features.filter((f) => f !== 'highfloor').slice(0, 4).map((f) => `<li class="pill">${esc(lab('features', f))}</li>`).join('');
  const high = h.floors ? `<li class="pill">${esc(t('floors', h.floors))}</li>` : h.features.includes('highfloor') ? `<li class="pill">${esc(t('highfloor'))}</li>` : '';
  const pct = r && r.pct !== null ? r.pct : null;
  const isSaved = saved.has(h.id);
  const name = lang === 'th' && h.name_th ? h.name_th : h.name;
  const seal = pct !== null
    ? `<span class="seal${pct < 50 ? ' seal--low' : ''}"><b>${pct}%</b><small>${esc(t('match'))}</small></span>`
    : h.stars ? `<span class="seal seal--stars"><b>${h.stars}★</b></span>` : '';
  return `<li class="room" style="--i:${i % 12}">
    <figure class="room__fig">
      ${figure(h)}
      <button class="room__open" type="button" data-open="${h.id}" aria-label="${esc(t('details'))}: ${esc(name)}"></button>
      ${seal}
      <button class="save" type="button" data-save="${h.id}" aria-pressed="${isSaved}" aria-label="${esc(isSaved ? t('saved') : t('save'))}: ${esc(h.name)}">${keyIcon}</button>
      ${photoCredit(h)}
    </figure>
    <p class="room__place">${esc(h.area)} · ${esc(provName(h.province))}</p>
    <h3><button type="button" data-open="${h.id}">${esc(name)}</button></h3>
    <p class="room__line">${h.stars ? `<span class="stars" aria-label="${h.stars} stars">${'★'.repeat(h.stars)}</span>` : `<span>${esc(t('unrated'))}</span>`}${priceText(h.price)}${h.station ? stationText(h.station) : ''}</p>
    <ul class="pills">${views}${high}${feats}</ul>
    ${r && r.why.length ? `<p class="why">${esc(r.why.slice(0, 4).join(' · '))}</p>` : `<p class="why">${esc(h.description)}</p>`}
    <div class="room__acts">
      <a class="btn btn--gold btn--sm" href="${esc(quickPriceUrl(h))}" target="_blank" rel="noopener">${esc(t('prices'))}</a>
      <button class="btn btn--line btn--sm" type="button" data-open="${h.id}">${esc(t('details'))}</button>
    </div>
  </li>`;
}

/* ---------- links to other sites ---------- */
function isoDate(d) { return d.toISOString().slice(0, 10); }
// Booking.com: the hotel's own page when we know it, otherwise a search for it; dates and guests either way
function bookingUrl(h, inD = '', outD = '', g = guests) {
  const u = new URL(h.booking ? `https://www.booking.com/hotel/th/${h.booking}.html` : 'https://www.booking.com/searchresults.html');
  if (!h.booking) u.searchParams.set('ss', `${h.name}, ${h.city}`);
  if (inD && outD) { u.searchParams.set('checkin', inD); u.searchParams.set('checkout', outD); }
  u.searchParams.set('group_adults', String(g.adults));
  u.searchParams.set('group_children', String(g.ages.length));
  g.ages.forEach((a) => u.searchParams.append('age', String(a)));
  u.searchParams.set('no_rooms', String(g.rooms));
  return u.href;
}
// Agoda: straight to the hotel's own page with dates and guests filled in (74 of the hand-picked hotels)
function agodaUrl(h, inD = '', outD = '', g = guests) {
  if (!h.agoda) return '';
  const u = new URL(h.agoda);
  if (inD && outD) {
    const nights = Math.max(1, Math.round((new Date(outD) - new Date(inD)) / 864e5));
    u.searchParams.set('checkIn', inD); u.searchParams.set('los', String(nights));
  }
  u.searchParams.set('adults', String(g.adults));
  u.searchParams.set('rooms', String(g.rooms));
  u.searchParams.set('children', String(g.ages.length));
  if (g.ages.length) u.searchParams.set('childAges', g.ages.join(','));
  return u.href;
}
// The dates chosen last time, if they are still in the future
function savedDates() {
  const d = store.get('stay-dates', null);
  return d && d.in > isoDate(new Date()) ? d : { in: '', out: '' };
}
// The card's "Live prices": the dates and guests chosen last time, on Agoda when we have its page
function quickPriceUrl(h) {
  const d = savedDates();
  return agodaUrl(h, d.in, d.out) || bookingUrl(h, d.in, d.out);
}
// Google Hotels keeps dates and travellers in a small protobuf, base64url-encoded, in the ts parameter
function pbVarint(n) { const o = []; while (n > 127) { o.push((n & 127) | 128); n >>>= 7; } o.push(n); return o; }
function pbNum(f, v) { return [...pbVarint(f << 3), ...pbVarint(v)]; }
function pbMsg(f, b) { return [...pbVarint((f << 3) | 2), ...pbVarint(b.length), ...b]; }
function pbDate(iso) { const [y, m, d] = iso.split('-').map(Number); return [...pbNum(1, y), ...pbNum(2, m), ...pbNum(3, d)]; }
function googleTs(inD, outD, g) {
  const who = [];
  for (let i = 0; i < g.adults; i++) who.push(...pbMsg(1, pbNum(1, 3)));
  g.ages.forEach((a) => who.push(...pbMsg(1, [...pbNum(1, 2), ...pbNum(2, a)])));
  who.push(...pbNum(2, g.rooms));
  const when = pbMsg(2, [...pbMsg(2, [...pbMsg(1, pbDate(inD)), ...pbMsg(2, pbDate(outD))]), ...pbMsg(6, pbNum(1, 0))]);
  const bytes = [...pbNum(1, 1), ...pbMsg(2, who), ...pbMsg(3, [...pbMsg(1, pbMsg(3, [])), ...when])];
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function googleUrl(h, inD = '', outD = '', g = guests) {
  const u = `https://www.google.com/travel/search?q=${encodeURIComponent(`${h.name} ${h.city}`)}`;
  return inD && outD ? `${u}&ts=${googleTs(inD, outD, g)}` : u;
}
function mapsUrl(h) { return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${h.name} ${h.city}`)}`; }
function kafeUrl(h) { return `https://kafe-thailand.pages.dev/#near=${h.lat.toFixed(5)},${h.lng.toFixed(5)}&nn=${encodeURIComponent(h.name)}`; }
function metroUrl(h) { return `https://metro-buddy.pages.dev/#to=${encodeURIComponent(`pt:${h.lat.toFixed(5)},${h.lng.toFixed(5)},${encodeURIComponent(h.name.slice(0, 80))}`)}`; }
function tripsUrl(h) {
  if (h.province === 'bangkok') return 'https://thai-trips.pages.dev/#from=bangkok';
  return `https://thai-trips.pages.dev/#from=bangkok&to=${h.province}&tn=${encodeURIComponent(h.name)}&tp=${h.lat.toFixed(4)},${h.lng.toFixed(4)}`;
}

/* ---------- detail sheet ---------- */
function openSheet(id) {
  const h = hotels.find((x) => x.id === id);
  if (!h) return;
  const r = score(h, readForm());
  const now = new Date(); const inD = new Date(now.getTime() + 14 * 864e5); const outD = new Date(inD.getTime() + 2 * 864e5);
  const name = lang === 'th' && h.name_th ? h.name_th : h.name;
  $('#sheet-body').innerHTML = `
    <figure class="sheet__fig">${figure(h, 'l')}${photoCredit(h)}</figure>
    <div class="sheet__in">
    <p class="meta">${esc(h.area)} · ${esc(provName(h.province))}${h.stars ? ` · <span class="stars">${'★'.repeat(h.stars)}</span>` : ''}</p>
    <h2 id="sheet-h">${esc(name)}</h2>
    ${lang === 'th' && h.name_th ? `<p class="meta">${esc(h.name)}</p>` : h.name_th ? `<p class="meta" lang="th">${esc(h.name_th)}</p>` : ''}
    <p class="lead">${esc(h.description)}</p>
    <dl class="facts">
      <dt>${esc(t('d.where'))}</dt><dd>${esc(h.area)}, ${esc(cityName(h.city))}</dd>
      <dt>${esc(t('d.price'))}</dt><dd>${priceText(h.price)} ${esc(bandText(h.price))} <span class="src">${esc(t('d.priceNote'))}</span></dd>
      ${h.station ? `<dt>${esc(t('d.station'))}</dt><dd>${stationText(h.station)}</dd>` : ''}
      ${h.floors || h.rooms ? `<dt>${esc(t('d.size'))}</dt><dd>${[h.floors ? t('floors', h.floors) : '', h.rooms ? t('d.rooms', h.rooms) : ''].filter(Boolean).join(' · ')}</dd>` : ''}
      ${h.views.length ? `<dt>${esc(t('d.views'))}</dt><dd>${h.views.map((v) => esc(lab('views', v))).join(', ')}</dd>` : ''}
      ${h.features.length ? `<dt>${esc(t('d.has'))}</dt><dd>${h.features.map((f) => esc(lab('features', f))).join(', ')}</dd>` : ''}
      ${r.why.length && r.pct !== null ? `<dt>${esc(t('d.why'))}</dt><dd>${esc(r.why.join(', '))} (${r.pct}%)</dd>` : ''}
    </dl>
    <div class="box">
      <h3>${esc(t('d.live'))}</h3>
      <div class="dates">
        <label class="field"><span>${esc(t('d.in'))}</span><input type="date" id="d-in" value="${isoDate(inD)}"></label>
        <label class="field"><span>${esc(t('d.out'))}</span><input type="date" id="d-out" value="${isoDate(outD)}"></label>
      </div>
      <div id="guest-box">${guestFields()}</div>
      <div class="links" id="live-links"></div>
    </div>
    <div class="box">
      <h3>${esc(t('d.around'))}</h3>
      <div class="links">
        <a class="btn btn--line btn--sm" href="${esc(kafeUrl(h))}">${esc(t('d.cafes'))}</a>
        ${h.city === 'Bangkok' ? `<a class="btn btn--line btn--sm" href="${esc(metroUrl(h))}">${esc(t('d.metro'))}</a>` : ''}
        <a class="btn btn--line btn--sm" href="${esc(tripsUrl(h))}">${esc(h.province === 'bangkok' ? t('d.tripOut') : t('d.trip'))}</a>
        <a class="btn btn--line btn--sm" href="${esc(mapsUrl(h))}" target="_blank" rel="noopener">${esc(t('d.maps'))}</a>
      </div>
    </div>
    <div class="sheet__acts"><button class="btn btn--gold" type="button" data-wish="${h.id}">${esc(t('d.wish'))}</button>
       <button class="btn btn--line" type="button" data-save="${h.id}" aria-pressed="${saved.has(h.id)}">${esc(saved.has(h.id) ? t('saved') : t('save'))}</button></div>
    <p class="src">${esc(t('d.src'))}: ${h.sources.map((s) => `<a href="${esc(s)}" target="_blank" rel="noopener">${esc(new URL(s).hostname.replace(/^www\./, ''))}</a>`).join(', ')}</p>
    </div>`;
  const stay = store.get('stay-dates', null);
  if (stay && stay.in > isoDate(now)) { $('#d-in').value = stay.in; $('#d-out').value = stay.out; }
  const live = () => {
    const a = $('#d-in').value; const b = $('#d-out').value; const ok = a && b && b > a;
    if (ok) store.set('stay-dates', { in: a, out: b });
    const ag = agodaUrl(h, ok ? a : '', ok ? b : '');
    $('#live-links').innerHTML = `
      ${ag ? `<a class="btn btn--gold btn--sm" href="${esc(ag)}" target="_blank" rel="noopener">Agoda</a>` : ''}
      <a class="btn btn--gold btn--sm" href="${esc(bookingUrl(h, ok ? a : '', ok ? b : ''))}" target="_blank" rel="noopener">Booking.com</a>
      <a class="btn btn--line btn--sm" href="${esc(googleUrl(h, ok ? a : '', ok ? b : ''))}" target="_blank" rel="noopener">Google Hotels</a>
      ${h.website ? `<a class="btn btn--line btn--sm" href="${esc(h.website)}" target="_blank" rel="noopener">${esc(t('d.site'))}</a>` : ''}
      ${ag ? '' : `<p class="src">${esc(t('d.noAgoda'))}</p>`}`;
  };
  live();
  $('#d-in').addEventListener('change', () => {
    if ($('#d-out').value <= $('#d-in').value) $('#d-out').value = isoDate(new Date(new Date($('#d-in').value).getTime() + 864e5));
    live();
  });
  $('#d-out').addEventListener('change', live);
  $('#guest-box').addEventListener('change', (e) => {
    const el = e.target;
    if (el.id === 'g-adults') guests.adults = +el.value;
    if (el.id === 'g-rooms') guests.rooms = +el.value;
    if (el.id === 'g-kids') {
      const n = +el.value;
      guests.ages = guests.ages.slice(0, n);
      while (guests.ages.length < n) guests.ages.push(8);
      $('#guest-box').innerHTML = guestFields();
    }
    if (el.dataset.age !== undefined) guests.ages[+el.dataset.age] = +el.value;
    store.set('stay-guests', guests);
    live();
  });
  const dlg = $('#sheet');
  if (!dlg.open) dlg.showModal();
  $('#sheet-body').scrollTop = 0;
}

/* ---------- saved ---------- */
function toggleSave(id) {
  if (saved.has(id)) saved.delete(id); else saved.add(id);
  store.set('stay-saved', [...saved]);
  $$(`[data-save="${id}"]`).forEach((b) => {
    b.setAttribute('aria-pressed', saved.has(id));
    if (!b.classList.contains('save')) b.textContent = saved.has(id) ? t('saved') : t('save');
  });
  renderSaved();
}
function renderSaved() {
  const list = hotels.filter((h) => saved.has(h.id));
  $('#saved-list').innerHTML = list.length ? list.map((h) => card(h)).join('') : `<li class="empty">${esc(t('sv.none'))}</li>`;
}

/* ---------- room wishes ---------- */
let noteLang = 'en';
// Who is staying, remembered in this browser: { adults, rooms, ages: [child ages] }
let guests = store.get('stay-guests', { adults: 2, rooms: 1, ages: [] });
function guestFields() {
  const opt = (from, to, v, label = (n) => n) => Array.from({ length: to - from + 1 }, (_, i) => from + i).map((n) => `<option value="${n}"${n === v ? ' selected' : ''}>${label(n)}</option>`).join('');
  const ages = guests.ages.map((a, i) => `<label class="field"><span>${esc(t('g.age', i + 1))}</span><select data-age="${i}">${opt(0, 17, a, (n) => (n === 0 ? t('g.under1') : n))}</select></label>`).join('');
  return `<div class="guests">
    <label class="field"><span>${esc(t('g.adults'))}</span><select id="g-adults">${opt(1, 12, guests.adults)}</select></label>
    <label class="field"><span>${esc(t('g.kids'))}</span><select id="g-kids">${opt(0, 6, guests.ages.length)}</select></label>
    <label class="field"><span>${esc(t('g.rooms'))}</span><select id="g-rooms">${opt(1, 6, guests.rooms)}</select></label>
    ${ages}
  </div>`;
}
function buildWishes() {
  $('#w-hotel').innerHTML = hotels.slice().sort((a, b) => a.name.localeCompare(b.name)).map((h) => `<option value="${h.id}">${esc(h.name)} (${esc(h.city)})</option>`).join('');
  $('#w-list').innerHTML = Object.keys(LABELS.wishes).map((k) => `<label class="chip" data-key="${k}"><input type="checkbox" value="${k}"><span>${esc(LABELS.wishes[k][lang === 'th' ? 1 : 0])}</span></label>`).join('');
  const w = store.get('stay-wish', {});
  if (w.hotel) $('#w-hotel').value = w.hotel;
  $('#w-name').value = w.name || '';
  (w.list || []).forEach((k) => { const i = $(`#w-list input[value="${k}"]`); if (i) i.checked = true; });
  $('#wish-form').addEventListener('input', renderNote);
  $('#wish-form').addEventListener('change', renderNote);
  $$('.note-tabs button').forEach((b) => b.addEventListener('click', () => {
    noteLang = b.dataset.note;
    $$('.note-tabs button').forEach((x) => x.setAttribute('aria-selected', x === b));
    renderNote();
  }));
  $('#w-copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('#w-note').textContent); toast(t('w.copied')); } catch { selectNote(); }
  });
  renderNote();
}
function selectNote() { const r = document.createRange(); r.selectNodeContents($('#w-note')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
function fmtDate(v, l) {
  if (!v) return '';
  const d = new Date(`${v}T12:00:00`);
  return d.toLocaleDateString(l === 'th' ? 'th-TH' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}
function renderNote() {
  if (!$('#w-hotel').options.length) return;
  const h = hotels.find((x) => x.id === $('#w-hotel').value);
  const list = $$('#w-list input:checked').map((i) => i.value);
  const name = $('#w-name').value.trim(); const ref = $('#w-ref').value.trim();
  const a = $('#w-in').value; const b = $('#w-out').value;
  store.set('stay-wish', { hotel: h.id, name, list });
  if (!list.length) { $('#w-note').textContent = t('note.empty'); $('#w-mail').href = '#'; return; }
  const items = list.map((k) => `- ${LABELS.wishes[k][noteLang === 'th' ? 1 : 0]}`).join('\n');
  let text;
  if (noteLang === 'th') {
    const hn = h.name_th || h.name;
    const when = a && b ? ` วันที่ ${fmtDate(a, 'th')} ถึง ${fmtDate(b, 'th')}` : '';
    text = `เรียน ทีมงาน ${hn}\n\nดิฉัน/ผมมีการจองห้องพักที่โรงแรม${ref ? ` (หมายเลขการจอง ${ref})` : ''}${when} หากเป็นไปได้ ขอรบกวนช่วยจัดให้ดังนี้\n${items}\n\nเข้าใจดีว่าขึ้นอยู่กับห้องว่างในวันเช็กอิน ขอบคุณมากค่ะ/ครับ\n\nขอแสดงความนับถือ\n${name || '…'}`;
  } else {
    const when = a && b ? ` from ${fmtDate(a, 'en')} to ${fmtDate(b, 'en')}` : '';
    text = `Dear ${h.name} team,\n\nI have a reservation at your hotel${ref ? ` (booking number ${ref})` : ''}${when}. If possible, I would be grateful for:\n${items}\n\nI understand this depends on availability at check-in. Thank you very much.\n\nBest regards,\n${name || '…'}`;
  }
  $('#w-note').textContent = text;
  const subject = noteLang === 'th' ? `คำขอห้องพัก${ref ? ` ${ref}` : ''}` : `Room request${ref ? ` - booking ${ref}` : ''}`;
  $('#w-mail').href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
}

/* ---------- share links ---------- */
function writeHash(p) {
  const parts = [];
  if (pinned) parts.push(pinned.hash);
  if (p.city !== 'any') parts.push(`c=${p.city}`);
  if (p.area !== 'any') parts.push(`a=${p.area}`);
  if (p.moods.length) parts.push(`m=${p.moods.join(',')}`);
  if (p.views.length) parts.push(`v=${p.views.join(',')}`);
  if (p.features.length) parts.push(`f=${p.features.join(',')}`);
  if (p.budget !== 4) parts.push(`b=${p.budget}`);
  if (p.stars) parts.push(`s=${p.stars}`);
  if (p.sort !== 'best') parts.push(`sort=${p.sort}`);
  if (p.near) parts.push('n=1');
  if (p.high) parts.push('h=1');
  if (p.q) parts.push(`q=${encodeURIComponent(p.q)}`);
  history.replaceState(null, '', parts.length ? `#${parts.join('&')}` : location.pathname);
}
function readHash() {
  const raw = location.hash.slice(1);
  if (!raw.includes('=')) return;
  const q = new URLSearchParams(raw);
  const list = (k) => (q.get(k) || '').split(',').filter(Boolean);
  pinned = null;
  // From Metro Buddy: #st=<station id>. From Kafé or anywhere: #near=lat,lng&nn=Name. From Thai Trips: #p=<province id>
  if (q.get('near')) {
    const [la, ln] = q.get('near').split(',').map(Number);
    if (Number.isFinite(la) && Number.isFinite(ln)) pinned = { lat: la, lng: ln, name: q.get('nn') || `${la.toFixed(3)}, ${ln.toFixed(3)}`, hash: `near=${la},${ln}${q.get('nn') ? `&nn=${encodeURIComponent(q.get('nn'))}` : ''}` };
  }
  let city = q.get('p') || q.get('c') || 'any';
  if (!provinces[city] && city !== 'any') { const h = hotels.find((x) => slug(x.city) === city); city = h ? h.province : 'any'; }
  writeForm({ city, area: q.get('a') || 'any', moods: list('m'), views: list('v'), features: list('f'), budget: +q.get('b') || 4, stars: +q.get('s') || 0, sort: q.get('sort') || 'best', near: q.get('n') === '1', high: q.get('h') === '1', q: q.get('q') || '' });
  if (q.get('st')) { loadStations().then((st) => { const s = st.find((x) => x.id.toUpperCase() === q.get('st').toUpperCase()); if (s) { pinned = { lat: s.lat, lng: s.lng, name: `${s.system} ${lang === 'th' ? s.name_th : s.name_en}`, hash: `st=${s.id}` }; } runSearch(); }); return; }
  runSearch();
}
async function loadStations() {
  if (stations.length) return stations;
  try {
    const d = await fetch(`data/stations.json?v=${DATA_V}`).then((r) => r.json());
    stations = d.map(([id, name_en, name_th, lat, lng, system]) => ({ id, name_en, name_th, lat, lng, system }));
  } catch { stations = []; }
  return stations;
}

/* ---------- events ---------- */
function bind() {
  $('#lang').addEventListener('click', () => { lang = lang === 'th' ? 'en' : 'th'; store.set('stay-lang', lang); applyLang(); });
  $('#city').addEventListener('change', () => buildAreas('any'));
  $('#finder').addEventListener('submit', (e) => { e.preventDefault(); pinned = null; runSearch(); });
  $('#reset').addEventListener('click', () => { pinned = null; writeForm({}); $('#results').hidden = true; history.replaceState(null, '', location.pathname); });
  $('#surprise').addEventListener('click', () => { const h = hotels[Math.floor(Math.random() * hotels.length)]; openSheet(h.id); });
  $('#more').addEventListener('click', () => { shown += 12; drawList(); });
  $('#extra-more').addEventListener('click', () => { extraShown += 24; drawExtra(); });
  $('#share').addEventListener('click', async () => { try { await navigator.clipboard.writeText(location.href); toast(t('copied')); } catch { prompt('Link', location.href); } });
  document.addEventListener('click', (e) => {
    const open = e.target.closest('[data-open]'); if (open) { openSheet(open.dataset.open); return; }
    const sv = e.target.closest('[data-save]'); if (sv) { toggleSave(sv.dataset.save); return; }
    const w = e.target.closest('[data-wish]');
    if (w) { $('#sheet').close(); $('#w-hotel').value = w.dataset.wish; renderNote(); $('#wishes').scrollIntoView(); }
  });
  $('#sheet').addEventListener('click', (e) => { if (e.target === $('#sheet')) $('#sheet').close(); });
  window.addEventListener('hashchange', readHash);
  $('#load-map').addEventListener('click', async () => {
    $('#load-map').disabled = true;
    const m = await import('./map.js?v=6');
    await m.showMap({ hotels, el: $('#leaflet'), t, lang, onOpen: openSheet, more: $('#map-more') });
    $('#load-map').hidden = true;
  });
}

let toastTimer;
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2200); }

/* ---------- motion: the bar turns solid, headings settle in, the band drifts ---------- */
function motion() {
  const bar = $('#topbar');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const band = $('.band img');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      bar.classList.toggle('is-solid', scrollY > 40);
      if (band && !still) {
        const r = band.parentElement.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) band.style.transform = `translateY(${((r.top / innerHeight) * -60).toFixed(1)}px)`;
      }
      ticking = false;
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  // if a photo cannot load, the hotel gets its gold-line scene instead
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (img.tagName === 'IMG' && img.dataset.seed) img.outerHTML = scene({ id: img.dataset.seed }, img.dataset.kind);
  }, true);
  onScroll();
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('.reveal').forEach((el) => io.observe(el));
  // the hotel count ticks up once, as the hero opens
  const el = $('#count-n'); const end = hotels.length + moreCount;
  if (still) return;
  const t0 = performance.now(); const fmt = (n) => n.toLocaleString(lang === 'th' ? 'th' : 'en');
  const step = (now) => { const k = Math.min(1, (now - t0) / 1600); el.textContent = fmt(Math.round(end * (1 - (1 - k) ** 3))); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
