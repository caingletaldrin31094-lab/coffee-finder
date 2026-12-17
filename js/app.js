// Coffee Finder: map, search, areas and dark mode.
// Café and area data come from data/cafes.js (window.CAFES, window.AREAS).
{
  const AREAS = window.AREAS || [];
  const CAFES = window.CAFES || [];
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const areaById = Object.fromEntries(AREAS.map((a) => [a.id, a]));

  $('year').textContent = new Date().getFullYear();

  // ---------- Theme (light / dark) ----------
  const root = document.documentElement;
  // White is the default look; dark mode only when the visitor picks it.
  const isDark = () => root.dataset.theme === 'dark';
  $('themeBtn').addEventListener('click', () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    try { localStorage.setItem('cf-theme', root.dataset.theme); } catch (e) {}
    setTiles();
  });

  // ---------- Map ----------
  const map = L.map('map', { zoomControl: true, scrollWheelZoom: false }).setView([12.3, 122.5], 6);
  // Free CARTO basemaps built on OpenStreetMap data. Light and dark versions.
  const tileUrl = (dark) => `https://{s}.basemaps.cartocdn.com/${dark ? 'dark_all' : 'light_all'}/{z}/{x}/{y}{r}.png`;
  const tiles = L.tileLayer(tileUrl(isDark()), {
    maxZoom: 19, subdomains: 'abcd',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
  }).addTo(map);
  let outline;
  function setTiles() { tiles.setUrl(tileUrl(isDark())); if (outline) outline.setStyle(outline.options.style); }

  // Backup: if map tiles cannot load (offline, blocked), draw a simple outline of the Philippines.
  let tileErrors = 0, outlineShown = false;
  tiles.on('tileerror', () => {
    if (++tileErrors < 4 || outlineShown || !window.PH_OUTLINE) return;
    outlineShown = true;
    map.removeLayer(tiles);
    outline = L.geoJSON(window.PH_OUTLINE, { interactive: false, style: () => ({ color: isDark() ? '#5a4535' : '#d8c8b8', weight: 1, fillColor: isDark() ? '#241b15' : '#ffffff', fillOpacity: 1 }) }).addTo(map);
  });

  const cupIcon = '<svg width="18" height="18"><use href="#cup"/></svg>';
  const pinIcon = (active) => L.divIcon({ className: '', html: `<div class="pin${active ? ' active' : ''}">${cupIcon}</div>`, iconSize: [34, 34], iconAnchor: [17, 34], popupAnchor: [0, -32] });

  const directions = (c) => `https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}`;
  const popupHtml = (c) => `<div class="pop"><h4>${esc(c.name)}</h4><p>${esc(c.city)} · ${esc(c.price)} · ${esc(c.hours)}</p><p>${c.tags.map(esc).join(' · ')}</p><a class="dir" href="${directions(c)}" target="_blank" rel="noopener">Get directions</a></div>`;

  const markers = {};
  CAFES.forEach((c) => {
    markers[c.id] = L.marker([c.lat, c.lng], { icon: pinIcon(false), title: c.name }).bindPopup(popupHtml(c)).addTo(map);
  });

  // ---------- Areas ----------
  $('areaChips').innerHTML = AREAS.map((a) => `<button type="button" class="chip" data-area="${esc(a.id)}" aria-pressed="false">${esc(a.name)}</button>`).join('');

  function showList(list, label) {
    $('areaLabel').textContent = label;
    $('countLabel').textContent = `${list.length} café${list.length === 1 ? '' : 's'}`;
    $('cafeList').innerHTML = list.length
      ? list.map((c) => `<button type="button" class="card" data-cafe="${esc(c.id)}"><h3><svg width="22" height="22" aria-hidden="true"><use href="#cup"/></svg>${esc(c.name)}</h3><p class="meta">${esc(c.city)} · ${esc(c.price)} · ${esc(c.hours)}</p><div class="tags">${c.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div></button>`).join('')
      : '<p class="empty">No cafés here yet. Try another area or search.</p>';
  }

  function selectArea(id, scroll) {
    const a = areaById[id];
    if (!a) return;
    document.querySelectorAll('#areaChips .chip').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.area === id)));
    map.closePopup();
    map.flyTo([a.lat, a.lng], a.zoom, { duration: 0.8 });
    showList(CAFES.filter((c) => c.area === id), a.name);
    $('status').textContent = '';
    if (scroll) $('find').scrollIntoView();
  }

  function openCafe(id) {
    const c = CAFES.find((x) => x.id === id);
    if (!c) return;
    $('find').scrollIntoView();
    map.flyTo([c.lat, c.lng], 16, { duration: 0.8 });
    map.once('moveend', () => markers[id].openPopup());
  }

  document.addEventListener('click', (e) => {
    const area = e.target.closest('[data-area]');
    if (area) selectArea(area.dataset.area, area.closest('#areaChips') !== null);
    const card = e.target.closest('[data-cafe]');
    if (card) openCafe(card.dataset.cafe);
  });

  // ---------- Search ----------
  $('searchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = $('q').value.trim().toLowerCase();
    if (!q) return;
    const area = AREAS.find((a) => a.name.toLowerCase().includes(q));
    const hits = CAFES.filter((c) => [c.name, c.city, areaById[c.area]?.name, ...c.tags].join(' ').toLowerCase().includes(q));
    if (area && hits.every((c) => c.area === area.id)) return selectArea(area.id);
    if (!hits.length) { $('status').textContent = `No cafés found for “${$('q').value.trim()}”. Try a city like Cebu or Baguio.`; return; }
    document.querySelectorAll('#areaChips .chip').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    map.flyToBounds(L.latLngBounds(hits.map((c) => [c.lat, c.lng])).pad(0.3), { maxZoom: 15, duration: 0.8 });
    showList(hits, `Results for “${$('q').value.trim()}”`);
    $('status').textContent = `${hits.length} café${hits.length === 1 ? '' : 's'} found.`;
  });

  // ---------- Near me (GPS) ----------
  let meMarker;
  const km = (a, b) => {
    const r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
  };
  $('nearMe').addEventListener('click', () => {
    if (!navigator.geolocation) { $('status').textContent = 'Your browser can’t share your location.'; return; }
    $('status').textContent = 'Finding your location…';
    navigator.geolocation.getCurrentPosition((pos) => {
      const me = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      if (meMarker) map.removeLayer(meMarker);
      meMarker = L.marker([me.lat, me.lng], { icon: L.divIcon({ className: '', html: '<div class="me-dot"></div>', iconSize: [18, 18] }), title: 'You are here' }).addTo(map);
      const near = CAFES.map((c) => ({ ...c, d: km(me, c) })).sort((a, b) => a.d - b.d).slice(0, 6);
      map.flyToBounds(L.latLngBounds([[me.lat, me.lng], ...near.slice(0, 3).map((c) => [c.lat, c.lng])]).pad(0.3), { maxZoom: 15, duration: 0.8 });
      showList(near, 'Near you');
      $('status').textContent = `Closest café is about ${near[0].d < 10 ? near[0].d.toFixed(1) : Math.round(near[0].d)} km away.`;
    }, () => { $('status').textContent = 'Location is off. Allow location access, or pick an area instead.'; }, { enableHighAccuracy: true, timeout: 10000 });
  });

  // ---------- Membership ----------
  $('notifyBtn').addEventListener('click', () => { $('notifyMsg').textContent = 'Thanks! Sign-up for updates arrives with accounts in a later version.'; });

  // Loyalty card illustration: 8 stamps, 5 collected.
  $('stamps').innerHTML = Array.from({ length: 8 }, (_, i) => `<span class="stamp${i < 5 ? ' on' : ''}"><svg><use href="#cup"/></svg></span>`).join('');

  // Start on Metro Manila, like the original site.
  selectArea('metro-manila');
}
