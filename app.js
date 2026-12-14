/* Campbell Roofing concept — interactions
   Everything here is progressive: the page reads fine without it. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Text size (remembered) ---------- */
  const sizeBtns = $$('.textsize button');
  const setSize = (size) => {
    if (size === 'normal') document.documentElement.removeAttribute('data-text');
    else document.documentElement.setAttribute('data-text', size);
    sizeBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.size === size)));
    try { localStorage.setItem('cr-text', size); } catch (e) {}
  };
  sizeBtns.forEach(b => b.addEventListener('click', () => setSize(b.dataset.size)));
  try { const saved = localStorage.getItem('cr-text'); if (saved) setSize(saved); } catch (e) {}

  /* ---------- Mobile menu ---------- */
  const menuBtn = $('.menu-btn');
  const nav = $('#main-nav');
  menuBtn?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  $$('#main-nav a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open'); menuBtn?.setAttribute('aria-expanded', 'false');
  }));

  /* ---------- Hero: the storm passes ---------- */
  const hero = $('.hero');
  const canvas = $('#storm-canvas');
  requestAnimationFrame(() => document.body.classList.add('is-entered'));

  if (!hero) {
    // inner pages: no storm animation
  } else if (reduceMotion || !canvas) {
    hero.classList.add('is-clear');
  } else {
    const ctx = canvas.getContext('2d');
    let w, h, dpr, drops = [], stones = [], running = true;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    const area = Math.max(1, (w * h) / 12000);
    for (let i = 0; i < area * 2.2; i++) drops.push({ x: Math.random() * w, y: Math.random() * h, l: 14 + Math.random() * 22, v: 14 + Math.random() * 10 });
    for (let i = 0; i < area * .7; i++) stones.push({ x: Math.random() * w, y: Math.random() * h, r: 1.2 + Math.random() * 2.4, v: 9 + Math.random() * 8 });
    const wind = 3.2;
    const draw = () => {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(210, 225, 240, .38)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (const d of drops) {
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - wind * (d.l / d.v), d.y + d.l);
        d.y += d.v; d.x -= wind;
        if (d.y > h) { d.y = -d.l; d.x = Math.random() * (w + 80); }
      }
      ctx.stroke();
      ctx.fillStyle = 'rgba(240, 246, 252, .85)';
      for (const s of stones) {
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
        s.y += s.v; s.x -= wind * .7;
        if (s.y > h) { s.y = -6; s.x = Math.random() * (w + 80); }
      }
      requestAnimationFrame(draw);
    };
    draw();
    // Let the storm read for a beat, then clear the sky.
    setTimeout(() => hero.classList.add('is-clear'), 900);
    setTimeout(() => { running = false; ctx.clearRect(0, 0, w, h); }, 4600);
  }

  /* ---------- Count-up on the trust strip (numbers only, once) ---------- */
  const counters = $$('[data-count]');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        const el = e.target, end = +el.dataset.count, suf = el.dataset.suffix || '';
        const t0 = performance.now(), dur = 1400;
        const tick = (t) => {
          const p = Math.min(1, (t - t0) / dur), eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(end * eased).toLocaleString() + suf;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: .6 });
    counters.forEach(c => io.observe(c));
  }

  /* ---------- Phone formatting (shared) ---------- */
  const fmtPhone = (el) => el.addEventListener('input', (e) => {
    const n = e.target.value.replace(/\D/g, '').slice(0, 11);
    const d = n.length === 11 && n[0] === '1' ? n.slice(1) : n.slice(0, 10);
    let out = d;
    if (d.length > 6) out = `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`;
    else if (d.length > 3) out = `${d.slice(0, 3)}-${d.slice(3)}`;
    e.target.value = out;
  });
  $$('[data-phone]').forEach(fmtPhone);

  /* ---------- Booking wizard (book.html) ---------- */
  const form = $('#book-form');
  if (form) {
  const steps = $$('.step', form);
  const nextBtn = $('#next');
  const backBtn = $('#back');
  const wizNav = $('#wizard-nav');
  const progressFill = $('#progress-fill');
  const progressLabel = $('#progress-label');
  const leakAlert = $('#leak-alert');
  const state = { step: 1, issue: null, confirmed: null, spot: null };

  const pressGroup = (selector, attr, key, after) => {
    $$(selector, form).forEach(btn => btn.addEventListener('click', () => {
      $$(selector, form).forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      state[key] = btn.dataset[attr];
      after && after(btn);
      validate();
    }));
  };
  pressGroup('[data-issue]', 'issue', 'issue', () => leakAlert.classList.toggle('show', state.issue === 'Leak inside'));
  pressGroup('[data-confirm]', 'confirm', 'confirmed', () => { $('#sat-help').hidden = state.confirmed !== 'Not quite'; });

  const fields = {
    address: { el: $('#address'), ok: v => v.trim().length > 4, step: 2 },
    name: { el: $('#name'), ok: v => v.trim().length > 1, step: 3 },
    email: { el: $('#email'), ok: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()), step: 3 },
    phone: { el: $('#phone'), ok: v => v.replace(/\D/g, '').length >= 10, step: 3 },
  };
  fmtPhone(fields.phone.el);
  Object.values(fields).forEach(f => {
    f.el.addEventListener('input', () => { if (f.ok(f.el.value)) f.el.closest('.field').classList.remove('invalid'); });
    f.el.addEventListener('blur', () => f.el.closest('.field').classList.toggle('invalid', !f.ok(f.el.value) && f.el.value !== ''));
  });

  /* Satellite check: look up the address, show the roof under a fixed pin. */
  const sat = $('#sat'), satStatus = $('#sat-status'), findBtn = $('#find-house');
  let satMap = null;
  const resetSat = () => {
    sat.hidden = true; satStatus.textContent = ''; state.confirmed = null; state.spot = null;
    $$('[data-confirm]', form).forEach(b => b.setAttribute('aria-pressed', 'false'));
    $('#sat-help').hidden = true;
  };
  const findHouse = async () => {
    const q = fields.address.el.value.trim();
    if (!fields.address.ok(q)) { fields.address.el.closest('.field').classList.add('invalid'); fields.address.el.focus(); return; }
    fields.address.el.closest('.field').classList.remove('invalid');
    resetSat();
    if (!window.L) { satStatus.textContent = "The map couldn't load right now. That's okay: continue, and we'll look up the address ourselves."; return; }
    findBtn.disabled = true; satStatus.textContent = 'Looking up the address…';
    try {
      const query = /\b(co|colorado)\b/i.test(q) ? q : `${q}, Colorado`;
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=us&q=${encodeURIComponent(query)}`;
      const res = await fetch(url, { headers: { 'Accept-Language': 'en' } });
      const hit = (await res.json())[0];
      if (!hit) { satStatus.textContent = "We couldn't find that address on the map. That's okay: continue, and we'll look it up ourselves."; return; }
      sat.hidden = false;
      const at = [+hit.lat, +hit.lon];
      if (!satMap) {
        satMap = L.map('sat-map', { zoomControl: true, scrollWheelZoom: false, attributionControl: true });
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
          maxZoom: 19,
          attribution: 'Imagery &copy; Esri, Maxar, Earthstar Geographics &middot; Address search &copy; OpenStreetMap contributors',
        }).addTo(satMap);
        satMap.on('moveend', () => { const c = satMap.getCenter(); state.spot = [c.lat, c.lng]; });
      }
      satMap.invalidateSize();
      satMap.setView(at, 19);
      state.spot = at;
      satStatus.textContent = 'Found it. Check the photo below.';
    } catch (e) {
      satStatus.textContent = "We couldn't reach the map just now. That's okay: continue, and we'll look up the address ourselves.";
    } finally {
      findBtn.disabled = false;
    }
  };
  findBtn.addEventListener('click', findHouse);
  fields.address.el.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); findHouse(); } });
  fields.address.el.addEventListener('input', () => { if (!sat.hidden) resetSat(); });
  $('#try-office').addEventListener('click', () => { fields.address.el.value = '5027 List Dr, Colorado Springs, CO'; findHouse(); });

  const stepValid = () => (state.step === 1 ? !!state.issue : true); // later steps show errors under each field
  const validate = () => { nextBtn.disabled = !stepValid(); };

  const labels = { 1: 'Next', 2: 'Next', 3: 'Review my request', 4: 'Finish the demo' };
  const go = (n, dir = 1) => {
    state.step = n;
    steps.forEach(s => {
      const on = +s.dataset.step === n;
      s.classList.toggle('is-active', on);
      s.classList.toggle('back-anim', on && dir < 0);
    });
    const shown = Math.min(n, 3);
    progressFill.style.width = n >= 4 ? '100%' : `${(shown / 3) * 100}%`;
    progressLabel.textContent = n === 4 ? 'Last check' : n === 5 ? 'Demo complete' : `Step ${shown} of 3`;
    backBtn.hidden = n === 1 || n === 5;
    wizNav.style.display = n === 5 ? 'none' : '';
    nextBtn.innerHTML = `${labels[n] || 'Next'}<svg aria-hidden="true"><use href="#i-chev"/></svg>`;
    validate();
    if (n === 2 && satMap) setTimeout(() => satMap.invalidateSize(), 50);
    const top = $('#wizard').getBoundingClientRect().top;
    if (top < 80) $('#wizard').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    const focusTarget = n === 5 ? $('#done') : steps.find(s => +s.dataset.step === n)?.querySelector('.step-title');
    if (focusTarget) { focusTarget.setAttribute('tabindex', '-1'); focusTarget.focus({ preventScroll: true }); }
  };

  const esc = (s) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const buildSummary = () => {
    const where = fields.address.el.value.trim() + (state.confirmed === 'Yes' ? ' (checked on the map)' : '');
    const rows = [
      ["What's going on", state.issue],
      ['Address', where],
      ['Name', fields.name.el.value],
      ['Email', fields.email.el.value],
      ['Phone', fields.phone.el.value],
    ];
    const notes = $('#notes').value.trim();
    if (notes) rows.push(['Notes', notes]);
    $('#summary').innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v || '')}</dd>`).join('');
  };

  const checkStep = (n) => {
    let firstBad = null;
    Object.values(fields).filter(f => f.step === n).forEach(f => {
      const bad = !f.ok(f.el.value);
      f.el.closest('.field').classList.toggle('invalid', bad);
      if (bad && !firstBad) firstBad = f.el;
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  };

  nextBtn.addEventListener('click', () => {
    if ((state.step === 2 || state.step === 3) && !checkStep(state.step)) return;
    if (state.step === 3) buildSummary();
    if (state.step === 4) {
      // Design concept: nothing is sent anywhere.
      $('#done-when').textContent = `In the demo, you asked about ${fields.address.el.value.trim()}.`;
    }
    go(state.step + 1, 1);
  });
  backBtn.addEventListener('click', () => go(state.step - 1, -1));
  $('#restart').addEventListener('click', () => {
    form.reset();
    Object.assign(state, { issue: null });
    $$('[data-issue]', form).forEach(b => b.setAttribute('aria-pressed', 'false'));
    $$('.field.invalid', form).forEach(f => f.classList.remove('invalid'));
    leakAlert.classList.remove('show');
    resetSat();
    go(1, -1);
  });

  // Arriving from the home page's "What's going on?" links: preselect the answer.
  const issueMap = { leak: 'Leak inside', hail: 'Hail damage', wind: 'Wind damage', unsure: 'Not sure / general check' };
  const preset = issueMap[new URLSearchParams(location.search).get('issue')];
  if (preset) {
    $(`[data-issue="${preset}"]`, form)?.click();
    const leakHead = $('#leak-alert h3');
    leakHead?.setAttribute('tabindex', '-1');
    setTimeout(() => (preset === 'Leak inside' ? leakHead : nextBtn)?.focus?.({ preventScroll: true }), 50);
  }
  }

  /* ---------- Simple demo forms (callback, quote) ---------- */
  $$('[data-demo-form]').forEach(f => {
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstBad = null;
      $$('[required]', f).forEach(inp => {
        const ok = inp.type === 'tel' ? inp.value.replace(/\D/g, '').length >= 10 : inp.value.trim().length > 1;
        inp.closest('.field').classList.toggle('invalid', !ok);
        if (!ok && !firstBad) firstBad = inp;
      });
      if (firstBad) { firstBad.focus(); return; }
      // Design concept: nothing leaves the browser.
      const done = f.parentElement.querySelector('.demo-done');
      f.hidden = true; done.hidden = false; done.focus();
    });
    $$('[required]', f).forEach(inp => inp.addEventListener('input', () => inp.closest('.field').classList.remove('invalid')));
  });

  /* ---------- After-storm checklist ---------- */
  $$('.check-item input').forEach(cb => cb.addEventListener('change', () => cb.closest('.check-item').classList.toggle('is-done', cb.checked)));
  $('#print-list')?.addEventListener('click', () => window.print());

  /* ---------- Hail size explorer ---------- */
  // Sizes are the National Weather Service's common comparisons.
  // Every claim below comes from Campbell's own FAQ and Class 4 pages.
  const PX_PER_INCH = 72;
  const hail = {
    pea:     { in: .25, label: '¼ inch', title: 'Pea-size hail', body: ['Small hail can still knock loose the granules that protect your shingles from the sun.', 'That kind of wear is hard to see from the ground.'] },
    penny:   { in: .75, label: '¾ inch', title: 'Penny-size hail', body: ['Hail damage on shingles shows up as dark, round marks where the granules were crushed.', 'Once the asphalt underneath is exposed to the sun, it breaks down and can leak over time.'] },
    quarter: { in: 1,   label: '1 inch', title: 'Quarter-size hail', body: ['Look for dents on the car, gutters or siding, and granules piled at the downspouts.', 'If you see those, the roof took hits too.'] },
    golf:    { in: 1.75, label: '1¾ inch', title: 'Golf-ball-size hail', body: ['Class 3 impact-rated shingles are lab-tested against a 1¾-inch projectile.', 'Hail this size is worth a professional look, even if nothing looks wrong.'] },
    egg:     { in: 2,   label: '2 inch', title: 'Hen-egg-size hail', body: ['Class 4 shingles, the top impact rating, are lab-tested with a 2-inch steel ball or ice ball.', 'Many insurers offer a premium discount for Class 4 roofs. Ask your agent.'] },
    tennis:  { in: 2.5, label: '2½ inch', title: 'Tennis-ball-size hail', body: ['Class 4 is a test rating, not a warranty. Hail larger than 2 inches has destroyed Class 4 shingles in our area.', 'Please schedule an inspection.'] },
  };
  const ball = $('#hail-ball'), ruler = $('#hail-ruler'), readout = $('#hail-readout');
  if (ball) {
  const showHail = (key) => {
    const h = hail[key];
    const d = Math.max(18, h.in * PX_PER_INCH * (window.innerWidth < 720 ? .75 : 1));
    ball.style.setProperty('--d', `${d}px`);
    ruler.textContent = h.label;
    readout.innerHTML = `<h3>${h.title}</h3>${h.body.map(p => `<p>${p}</p>`).join('')}<p><a class="text-link" href="book.html">Not sure? A free inspection is the surest way to know.</a></p>`;
    $$('.hail-size').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.hail === key)));
  };
  $$('.hail-size').forEach(b => b.addEventListener('click', () => showHail(b.dataset.hail)));
  showHail('quarter');
  }

  /* ---------- Storm Mode ---------- */
  const storm = $('#storm-mode');
  let lastFocus = null;
  const openStorm = () => {
    lastFocus = document.activeElement;
    storm.classList.add('open'); document.body.style.overflow = 'hidden';
    storm.querySelector('.storm-big a').focus();
  };
  const closeStorm = () => {
    storm.classList.remove('open'); document.body.style.overflow = '';
    lastFocus?.focus?.({ preventScroll: true });
  };
  if (storm) {
  $$('[data-storm-open]').forEach(b => b.addEventListener('click', openStorm));
  $$('[data-storm-close]').forEach(b => b.addEventListener('click', closeStorm));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && storm.classList.contains('open')) closeStorm(); });
  }

  /* ---------- Lightbox ---------- */
  const lb = $('#lightbox'), lbFig = $('#lightbox-fig');
  $$('.tile').forEach(t => t.addEventListener('click', () => {
    const src = t.dataset.full, alt = t.querySelector('img').alt;
    lbFig.innerHTML = '';
    const img = new Image(); img.src = src; img.alt = alt;
    lbFig.appendChild(img);
    lb.showModal();
  }));
  $('[data-close]', lb)?.addEventListener('click', () => lb.close());
  lb?.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
})();

/* ---------- Click-to-play videos: nothing loads from YouTube until pressed ---------- */
document.querySelectorAll('.video[data-yt]').forEach(v => {
  v.querySelector('.video-play')?.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${v.dataset.yt}?autoplay=1&rel=0`;
    f.title = v.dataset.title || 'Video';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    v.replaceChildren(f);
    f.focus();
  });
});

/* ---------- Cinema player for the drone videos ---------- */
(() => {
  const dlg = document.getElementById('cinema');
  if (!dlg) return;
  const frame = document.getElementById('cinema-frame');
  const title = document.getElementById('cinema-title');
  let opener = null;
  const close = () => { frame.replaceChildren(); if (dlg.open) dlg.close(); opener?.focus?.(); };
  document.querySelectorAll('[data-embed]').forEach(btn => btn.addEventListener('click', () => {
    opener = btn;
    title.textContent = btn.dataset.title || 'Video';
    const f = document.createElement('iframe');
    f.src = btn.dataset.embed + '&autoplay=1';
    f.title = btn.dataset.title || 'Video';
    f.allow = 'autoplay; fullscreen; picture-in-picture';
    f.allowFullscreen = true;
    frame.replaceChildren(f);
    dlg.showModal();
  }));
  dlg.querySelector('[data-cinema-close]').addEventListener('click', close);
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
})();

/* ---------- Quote workflow demo (quote-workflow.html): fixed template, nothing sent ---------- */
(() => {
  const form = document.getElementById('qw-form');
  if (!form) return;
  const $id = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = (v) => '$' + Math.round(+v).toLocaleString('en-US');
  const need = [
    { el: $id('qw-squares'), wrap: $id('qf-squares') },
    { el: $id('qw-a-price'), wrap: $id('qf-a-price') },
  ];
  need.forEach(n => n.el.addEventListener('input', () => { if (+n.el.value > 0) n.wrap.classList.remove('invalid'); }));

  $id('qw-sample').addEventListener('click', () => {
    $id('qw-squares').value = '28';
    $id('qw-pitch').value = '6/12';
    $id('qw-a-price').value = '21500';
    $id('qw-b-price').value = '17900';
    $id('qw-note').value = 'The north side took the worst of it.';
    need.forEach(n => n.wrap.classList.remove('invalid'));
    $id('qw-squares').focus();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let bad = null;
    need.forEach(n => { const off = !(+n.el.value > 0); n.wrap.classList.toggle('invalid', off); if (off && !bad) bad = n.el; });
    if (bad) { bad.focus(); return; }

    const from = $id('qw-from').value;
    const pitch = $id('qw-pitch').value;
    const opts = [[$id('qw-a-name').value.trim() || 'Option 1', $id('qw-a-price').value]];
    if (+$id('qw-b-price').value > 0) opts.push([$id('qw-b-name').value.trim() || 'Option 2', $id('qw-b-price').value]);
    const note = $id('qw-note').value.trim();
    const sample = $id('qw-a-price').value === '21500';

    $id('qw-body').innerHTML = `
      <p>Hi Pat,</p>
      <p>Thanks for reaching out after Tuesday night's hail, and for the note about the granules in your downspouts. That's one of the first things we look for after a storm.</p>
      <p>We measured your roof from satellite imagery. It's about ${esc($id('qw-squares').value)} squares${pitch ? `, with a ${esc(pitch)} pitch` : ''}.${note ? ' ' + esc(note) : ''}</p>
      <p>${opts.length > 1 ? 'Here are two ways to go:' : "Here's what we'd recommend:"}</p>
      <ul>${opts.map(([n, p]) => `<li><strong>${esc(n)}</strong>: ${money(p)}</li>`).join('')}</ul>
      ${sample ? '<p class="qw-sample-note">(Sample numbers for the demo, not Campbell prices.)</p>' : ''}
      <p><strong>Next steps for your home</strong></p>
      <ol>
        <li>Reply to this email with any questions, or call me at 719-573-9395.</li>
        <li>If you're thinking about an insurance claim, let's look closer in person first. <span class="qw-fakebtn" title="In the finished version, this opens Campbell's Google Calendar booking page">Pick a visit time</span></li>
        <li>Want to spread out the cost? <a href="financing.html">See financing options</a>.</li>
      </ol>
      <p>Thanks for considering a family business,<br>${esc(from)}<br>Campbell Roofing · 719-573-9395</p>`;
    $id('qw-from-line').textContent = from;
    $id('qw-sent-from').textContent = from;
    $id('qw-empty').hidden = true;
    $id('qw-draft').hidden = false;
    $id('qw-sent').hidden = true;
    $id('qw-approve').hidden = false;
    $id('qw-email').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
  });

  $id('qw-approve').addEventListener('click', () => {
    $id('qw-approve').hidden = true;
    const sent = $id('qw-sent');
    sent.hidden = false;
    sent.focus();
  });
})();
