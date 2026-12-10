// The map: loaded only when someone asks for it. Leaflet comes from cdnjs,
// pinned to one version with an integrity fingerprint.
const LIBS = [
  { tag: 'link', href: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css', integrity: 'sha512-h9FcoyWjHcOcmEVkxOfTLnmZFWIH0iZhZT1H2TbOq55xssQGEJHEaIm+PgoUaZbRvQTNTluNOEfb1ZRy6D3BOw==' },
  { tag: 'link', href: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet.markercluster/1.5.3/MarkerCluster.css', integrity: 'sha512-mQ77VzAakzdpWdgfL/lM1ksNy89uFgibRQANsNneSTMD/bj0Y/8+94XMwYhnbzx8eki2hrbPpDm0vD0CiT2lcg==' },
  { tag: 'script', src: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js', integrity: 'sha512-puJW3E/qXDqYp9IfhAI54BJEaWIfloJ7JWs7OeD5i6ruC9JZL1gERT1wjtwXFlh7CjE7ZJ+/vcRZRkIYIb6p4g==' },
  { tag: 'script', src: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet.markercluster/1.5.3/leaflet.markercluster.js', integrity: 'sha512-OFs3W4DIZ5ZkrDhBFtsCP6JXtMEDGmhl0QPlmWYBJay40TT1n3gt2Xuw8Pf/iezgW9CdabjkNChRqozl/YADmg==' },
];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function load(lib) {
  return new Promise((ok, fail) => {
    const el = document.createElement(lib.tag);
    if (lib.tag === 'link') { el.rel = 'stylesheet'; el.href = lib.href; } else { el.src = lib.src; }
    el.integrity = lib.integrity; el.crossOrigin = 'anonymous';
    el.onload = ok; el.onerror = fail;
    document.head.append(el);
  });
}

export async function showMap({ hotels, el, t, lang, onOpen, more }) {
  await load(LIBS[0]); await load(LIBS[1]); await load(LIBS[2]); await load(LIBS[3]);
  const L = window.L;
  el.hidden = false;
  const map = L.map(el, { scrollWheelZoom: false }).setView([13.745, 100.535], 12);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);
  const pin = L.divIcon({ className: '', html: '<div class="pin"></div>', iconSize: [16, 16], iconAnchor: [8, 8] });
  const picks = L.markerClusterGroup({ maxClusterRadius: 40 });
  hotels.forEach((h) => {
    const m = L.marker([h.lat, h.lng], { icon: pin, title: h.name });
    const name = lang === 'th' && h.name_th ? h.name_th : h.name;
    m.bindPopup(`<b>${esc(name)}</b><br>${esc(h.area)}, ${esc(h.city)} · ${'฿'.repeat(h.price)}<br><button type="button" class="btn btn--line btn--sm" data-open="${h.id}">${esc(t('map.open'))}</button>`);
    picks.addLayer(m);
  });
  map.addLayer(picks);

  let others = null;
  async function toggleMore() {
    if (more.checked && !others) {
      const d = await fetch('data/more.json?v=2026-12-10e').then((r) => r.json());
      others = L.markerClusterGroup({ maxClusterRadius: 50, disableClusteringAtZoom: 16 });
      d.rows.forEach(([name, th, lat, lng, floors, rooms, web, qid]) => {
        const m = L.circleMarker([lat, lng], { radius: 5, color: '#16110D', weight: 1, fillColor: '#BCAE98', fillOpacity: 0.8 });
        const facts = [floors ? t('floors', floors) : '', rooms ? t('d.rooms', rooms) : ''].filter(Boolean).join(' · ');
        const q = encodeURIComponent(name);
        m.bindPopup(`<b>${esc(lang === 'th' && th ? th : name)}</b>${facts ? `<br>${esc(facts)}` : ''}<br><small>${esc(t('more.note'))}</small><br>
          <a href="https://www.booking.com/searchresults.html?ss=${q}" target="_blank" rel="noopener">Booking.com</a> ·
          <a href="https://www.google.com/maps/search/?api=1&query=${q}" target="_blank" rel="noopener">${esc(t('d.maps'))}</a>${web ? ` · <a href="${esc(web)}" target="_blank" rel="noopener">${esc(t('d.site'))}</a>` : ''} ·
          <a href="https://www.wikidata.org/wiki/${esc(qid)}" target="_blank" rel="noopener">Wikidata</a>`);
        others.addLayer(m);
      });
    }
    if (!others) return;
    if (more.checked) { map.addLayer(others); map.setZoom(Math.min(map.getZoom(), 6)); map.panTo([13.3, 100.8]); } else map.removeLayer(others);
  }
  more.addEventListener('change', toggleMore);
  if (more.checked) toggleMore();
  setTimeout(() => map.invalidateSize(), 50);
}
