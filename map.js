/* Campbell Roofing concept — interactive service-area map
   Towns are the service areas listed on campbellroofinginc.com/about-us.
   Coordinates are town centers from OpenStreetMap (Nominatim), looked up 2026-12-14. */
(() => {
  const mapEl = document.getElementById('service-map');
  if (!mapEl || !window.L) return;

  const OFFICE = { name: 'Campbell Roofing office', lat: 38.90334, lng: -104.85516, address: '5027 List Dr, Colorado Springs, CO 80919' };
  const DIRECTIONS = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(OFFICE.address);

  const REGIONS = {
    springs:  { label: 'Colorado Springs area',  color: '#de3831' },
    castle:   { label: 'Castle Rock & mountains', color: '#382d24' },
    north:    { label: 'North Front Range',      color: '#bd8a5e' },
    pueblo:   { label: 'Pueblo area',            color: '#983222' },
  };

  const TOWNS = [
    ['springs', 'Colorado Springs', 38.83396, -104.82535],
    ['springs', 'Black Forest', 39.01400, -104.70114],
    ['springs', 'Calhan', 39.03555, -104.29719],
    ['springs', 'Elbert', 39.21915, -104.53672],
    ['springs', 'Fountain', 38.68222, -104.70081],
    ['springs', 'Kiowa', 39.34672, -104.46361],
    ['springs', 'Limon', 39.26317, -103.68777],
    ['springs', 'Manitou Springs', 38.85858, -104.91787],
    ['springs', 'Monument', 39.09166, -104.87276],
    ['springs', 'Palmer Lake', 39.12221, -104.91720],
    ['springs', 'Security', 38.74872, -104.71159],
    ['castle', 'Castle Rock', 39.37226, -104.85868],
    ['castle', 'Castle Pines', 39.47029, -104.88044],
    ['castle', 'Evergreen', 39.63616, -105.32146],
    ['castle', 'Franktown', 39.38942, -104.74797],
    ['castle', 'Woodland Park', 38.99380, -105.05705],
    ['north', 'Boulder', 40.01499, -105.27054],
    ['north', 'Brighton', 39.98372, -104.81108],
    ['north', 'Broomfield', 39.94040, -105.05208],
    ['north', 'Longmont', 40.16721, -105.10193],
    ['north', 'Louisville', 39.97776, -105.13193],
    ['north', 'Morrison', 39.65360, -105.19110],
    ['north', 'Thornton', 39.86955, -104.98518],
    ['north', 'Westminster', 39.83665, -105.03720],
    ['pueblo', 'Pueblo', 38.26400, -104.61419],
    ['pueblo', 'Cañon City', 38.44225, -105.23488],
    ['pueblo', 'Pueblo West', 38.35586, -104.71121],
  ].map(([region, name, lat, lng]) => ({ region, name, lat, lng }));

  // Straight-line miles from the office (haversine).
  const miles = (a, b) => {
    const R = 3958.8, rad = x => x * Math.PI / 180;
    const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return Math.round(2 * R * Math.asin(Math.sqrt(h)));
  };

  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const narrow = window.innerWidth <= 720;
  const map = L.map(mapEl, {
    scrollWheelZoom: false,   // page scrolling never gets hijacked
    dragging: !coarse,        // on phones, one finger scrolls the page; use the + and – buttons
    tap: false,
    zoomControl: false,
    attributionControl: true,
  });
  L.control.zoom({ position: 'bottomright', zoomInTitle: 'Zoom in', zoomOutTitle: 'Zoom out' }).addTo(map);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);

  // Soft coverage wash under each town.
  TOWNS.forEach(t => L.circle([t.lat, t.lng], {
    radius: 9000, stroke: false, fillColor: REGIONS[t.region].color, fillOpacity: .10, interactive: false,
  }).addTo(map));

  const townPopup = (t) => `
    <div class="pop">
      <p class="pop-yes"><svg aria-hidden="true" width="18" height="18"><use href="#i-check"/></svg>Yes, we serve ${t.name}</p>
      <p class="pop-meta">${REGIONS[t.region].label} · about ${miles(OFFICE, t)} miles from our office</p>
      <a class="btn pop-btn" href="#book">Book a free inspection</a>
      <a class="pop-link" href="tel:+17195739395">or call 719-573-9395</a>
    </div>`;

  const markers = new Map();
  TOWNS.forEach(t => {
    const m = L.circleMarker([t.lat, t.lng], {
      radius: 9, color: '#fff', weight: 3, fillColor: REGIONS[t.region].color, fillOpacity: 1,
    }).addTo(map);
    m.bindPopup(townPopup(t), { closeButton: true, maxWidth: narrow ? 230 : 280, autoPanPadding: narrow ? [12, 12] : [40, 40] });
    m.bindTooltip(t.name, { direction: 'top', offset: [0, -8] });
    markers.set(t.name, m);
  });

  // The office: a real pin with the CR mark.
  const officeIcon = L.divIcon({
    className: 'office-pin',
    html: '<span class="office-pin-body"><svg aria-hidden="true"><use href="#i-home"/></svg></span><span class="office-pin-label">Our office</span>',
    iconSize: [56, 70], iconAnchor: [28, 66], popupAnchor: [0, -62],
  });
  const office = L.marker([OFFICE.lat, OFFICE.lng], { icon: officeIcon, title: 'Campbell Roofing office', keyboard: true, zIndexOffset: 1000 }).addTo(map);
  office.bindPopup(`
    <div class="pop">
      <p class="pop-yes" style="color:var(--choc-700)">Campbell Roofing, Inc.</p>
      <p class="pop-meta">${OFFICE.address}<br>Mon–Fri, 8 am–5 pm</p>
      <a class="btn pop-btn" href="${DIRECTIONS}" target="_blank" rel="noopener">Get directions</a>
      <a class="pop-link" href="tel:+17195739395">Call 719-573-9395</a>
    </div>`, { maxWidth: narrow ? 230 : 280, autoPanPadding: [12, 12] });

  const allBounds = L.latLngBounds(TOWNS.map(t => [t.lat, t.lng])).extend([OFFICE.lat, OFFICE.lng]);
  const fitAll = () => map.fitBounds(allBounds, { padding: [30, 30] });
  fitAll();

  /* ---------- Side panel: search, regions, list ---------- */
  const form = document.getElementById('town-form');
  const input = document.getElementById('town-input');
  const result = document.getElementById('town-result');
  const list = document.getElementById('town-list');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fly = (latlng, zoom) => reduce ? map.setView(latlng, zoom) : map.flyTo(latlng, zoom, { duration: .9 });

  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim();

  const showTown = (t) => {
    fly([t.lat, t.lng], 11);
    if (window.innerWidth > 720) setTimeout(() => markers.get(t.name).openPopup(), reduce ? 0 : 950);
    result.className = 'town-result yes';
    result.innerHTML = `<strong>Yes, we serve ${t.name}.</strong> It's about ${miles(OFFICE, t)} miles from our office. <a href="#book">Book a free inspection</a>`;
    list.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.town === t.name)));
  };

  // Grouped town list, built from the same data as the map.
  Object.entries(REGIONS).forEach(([key, r]) => {
    const g = document.createElement('div');
    g.className = 'town-group';
    g.innerHTML = `<button type="button" class="region-btn" data-region="${key}"><span class="swatch" style="background:${r.color}"></span>${r.label}</button>`;
    const ul = document.createElement('ul');
    TOWNS.filter(t => t.region === key).forEach(t => {
      const li = document.createElement('li');
      li.innerHTML = `<button type="button" data-town="${t.name}" aria-pressed="false">${t.name}</button>`;
      ul.appendChild(li);
    });
    g.appendChild(ul);
    list.appendChild(g);
  });
  list.addEventListener('click', (e) => {
    const town = e.target.closest('[data-town]');
    const region = e.target.closest('[data-region]');
    if (town) showTown(TOWNS.find(t => t.name === town.dataset.town));
    if (region) {
      const pts = TOWNS.filter(t => t.region === region.dataset.region).map(t => [t.lat, t.lng]);
      map.closePopup();
      reduce ? map.fitBounds(pts, { padding: [50, 50], maxZoom: 11 }) : map.flyToBounds(pts, { padding: [50, 50], maxZoom: 11, duration: .9 });
    }
  });

  // Suggestions for the search box.
  const dl = document.getElementById('town-options');
  TOWNS.forEach(t => { const o = document.createElement('option'); o.value = t.name; dl.appendChild(o); });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = norm(input.value);
    if (!q) { result.className = 'town-result'; result.textContent = 'Type the name of your town, then tap Check.'; input.focus(); return; }
    if (q === 'colorado springs' || q === 'springs' || q === 'cos') return showTown(TOWNS[0]);
    const hit = TOWNS.find(t => norm(t.name) === q) || TOWNS.find(t => norm(t.name).startsWith(q)) || TOWNS.find(t => norm(t.name).includes(q));
    if (hit) return showTown(hit);
    result.className = 'town-result maybe';
    result.innerHTML = `<strong>${input.value.trim().replace(/[<>&"]/g, '')} isn't on our list.</strong> Please call us anyway. We'd be happy to talk about a free inspection. <a href="tel:+17195739395">719-573-9395</a>`;
  });

  document.getElementById('map-office').addEventListener('click', () => {
    fly([OFFICE.lat, OFFICE.lng], 13);
    setTimeout(() => office.openPopup(), reduce ? 0 : 950);
  });
  document.getElementById('map-all').addEventListener('click', () => {
    map.closePopup(); fitAll();
    list.querySelectorAll('[data-town]').forEach(b => b.setAttribute('aria-pressed', 'false'));
    result.className = 'town-result'; result.textContent = '';
  });

  // Leaflet measures its box on load; re-measure if the layout changes (text size, rotation).
  new ResizeObserver(() => map.invalidateSize()).observe(mapEl);
})();
