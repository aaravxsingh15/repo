/* Pravaah infotainment concept — plain JS, no dependencies. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const screen = $('#screen');

  /* ---------- fit fixed-size screen into the window ---------- */
  function fit() {
    const st = $('#stage');
    const k = Math.min((st.clientWidth - 40) / 1600, (st.clientHeight - 40) / 620);
    screen.style.transform = `scale(${Math.max(k, 0.2)})`;
  }
  addEventListener('resize', fit); fit();

  /* ---------- i18n ---------- */
  const I18N = {
    en: { navigation: 'Navigation', nowPlaying: 'Now playing', vehicle: 'Vehicle', weather: 'Weather', whereTo: 'Where to?', start: 'Start', recents: 'Recents', driveMode: 'Drive mode', assist: 'Driver assist', display: 'Display', language: 'Language', hello: 'Namaste! How can I help?', listening: 'Listening…', notSure: "Sorry, I didn't catch that. Try “navigate to Hazratganj”." },
    hi: { navigation: 'नेविगेशन', nowPlaying: 'अभी चल रहा है', vehicle: 'वाहन', weather: 'मौसम', whereTo: 'कहाँ जाना है?', start: 'शुरू करें', recents: 'हाल के कॉल', driveMode: 'ड्राइव मोड', assist: 'ड्राइवर सहायता', display: 'डिस्प्ले', language: 'भाषा', hello: 'नमस्ते! मैं आपकी क्या मदद करूँ?', listening: 'सुन रहा हूँ…', notSure: 'माफ़ कीजिए, समझ नहीं आया।' },
  };
  let lang = 'en';
  const t = k => I18N[lang][k] || I18N.en[k] || k;
  function applyLang() {
    $$('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
    $$('[data-i18n-ph]').forEach(el => el.placeholder = t(el.dataset.i18nPh));
    document.documentElement.lang = lang;
  }

  /* ---------- toast ---------- */
  let toastT;
  function toast(msg) {
    const el = $('#toast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2200);
  }

  /* ---------- clock ---------- */
  function tick() {
    const d = new Date();
    $('#clock').textContent = d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
    $('#date').textContent = d.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  }
  tick(); setInterval(tick, 10000);

  /* ---------- app switching ---------- */
  function openApp(name) {
    $$('.app').forEach(a => a.classList.toggle('active', a.dataset.app === name));
    $$('.apps [data-app]').forEach(b => b.classList.toggle('on', b.dataset.app === name));
  }
  $$('.apps [data-app]').forEach(b => b.onclick = () => openApp(b.dataset.app));
  $$('[data-open]').forEach(c => c.addEventListener('click', e => { if (!e.target.closest('button')) openApp(c.dataset.open); }));

  /* ---------- map ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent && parent.appendChild(e); return e; };

  // simple seeded RNG so both maps look identical and stable
  function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

  const W = 1000, H = 480;
  const xs = [0, 120, 230, 360, 470, 600, 720, 850, 1000];
  const ys = [0, 90, 190, 300, 400, 480];

  function drawMap(svg) {
    svg.innerHTML = '';
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    mk('rect', { x: 0, y: 0, width: W, height: H, class: 'map-bg' }, svg);
    const r = rng(7);
    for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) {
      const v = r();
      const cls = v < 0.1 ? 'map-park' : 'map-block';
      mk('rect', { x: xs[i] + 8, y: ys[j] + 8, width: xs[i + 1] - xs[i] - 16, height: ys[j + 1] - ys[j] - 16, rx: 6, class: cls }, svg);
    }
    // river (Gomti-ish curve)
    mk('path', { d: 'M -20 60 C 200 20 300 160 520 120 S 820 30 1020 90 L 1020 130 C 820 70 700 170 520 165 S 200 70 -20 105 Z', class: 'map-water' }, svg);
    xs.forEach((x, i) => mk('line', { x1: x, y1: 0, x2: x, y2: H, class: 'map-road' + (i % 2 ? ' minor' : '') }, svg));
    ys.forEach((y, i) => mk('line', { x1: 0, y1: y, x2: W, y2: y, class: 'map-road' + (i % 2 ? '' : ' minor') }, svg));
    mk('line', { x1: 0, y1: 470, x2: 1000, y2: 20, class: 'map-road' }, svg);
    [['Gomti Nagar', 610, 240], ['Hazratganj', 250, 250], ['Aliganj', 140, 40], ['Alambagh', 120, 440], ['Indira Nagar', 760, 350]]
      .forEach(([n, x, y]) => { const tx = mk('text', { x, y, class: 'map-label' }, svg); tx.textContent = n; });
    const route = mk('polyline', { class: 'map-route', points: '' }, svg);
    const pin = mk('circle', { r: 9, class: 'map-pin' }, svg);
    const car = mk('path', { d: 'M0 -13 L9 10 L0 5 L-9 10 Z', class: 'map-car' }, svg);
    return { route, pin, car };
  }
  const maps = [drawMap($('.mini-map')), drawMap($('.big-map'))];

  /* ---------- destinations ---------- */
  const DESTS = [
    { name: 'Chaudhary Charan Singh Airport', sub: 'Amausi', km: 14.2, min: 24, path: [[600, 300], [600, 400], [360, 400], [120, 400], [120, 480]], turn: ['Turn right onto Shaheed Path', 600] },
    { name: 'Hazratganj', sub: 'MG Marg', km: 7.8, min: 18, path: [[600, 300], [470, 300], [470, 190], [230, 190]], turn: ['Turn left onto Faizabad Rd', 400] },
    { name: 'Phoenix Palassio', sub: 'Shaheed Path', km: 5.1, min: 11, path: [[600, 300], [720, 300], [720, 400], [850, 400]], turn: ['Continue straight 1.2 km', 1200] },
    { name: 'Mahindra Service Centre', sub: 'Kanpur Rd', km: 11.4, min: 22, path: [[600, 300], [600, 190], [360, 190], [360, 90], [120, 90]], turn: ['Keep left at the flyover', 800] },
    { name: 'Home', sub: 'Indira Nagar', km: 4.0, min: 9, path: [[600, 300], [720, 300], [720, 190], [850, 190]], turn: ['Turn right in 300 m', 300] },
    { name: 'Charging station · 60 kW', sub: 'Vibhuti Khand', km: 2.3, min: 6, path: [[600, 300], [600, 400], [470, 400]], turn: ['Turn right, then left', 250] },
  ];
  let dest = DESTS[0], navT = 0, navigating = false;

  function setDest(d, announce) {
    dest = d; navT = 0;
    const pts = d.path.map(p => p.join(',')).join(' ');
    maps.forEach(m => { m.route.setAttribute('points', pts); const e = d.path.at(-1); m.pin.setAttribute('cx', e[0]); m.pin.setAttribute('cy', e[1]); });
    $('#home-dest').textContent = d.name;
    $('#home-eta').textContent = $('#nav-eta').textContent = d.min + ' min';
    $('#home-dist').textContent = $('#nav-dist').textContent = d.km + ' km';
    $('#turn-road').textContent = d.turn[0];
    $('#turn-dist').textContent = d.turn[1] >= 1000 ? (d.turn[1] / 1000).toFixed(1) + ' km' : d.turn[1] + ' m';
    renderDests($('#nav-search').value);
    placeCar(0);
    if (announce) toast('Route set: ' + d.name + ' · ' + d.min + ' min');
  }
  function renderDests(q = '') {
    const ul = $('#dest-list'); ul.innerHTML = '';
    DESTS.filter(d => (d.name + d.sub).toLowerCase().includes(q.toLowerCase())).forEach(d => {
      const li = document.createElement('li');
      if (d === dest) li.className = 'on';
      li.innerHTML = `<span><b>${d.name}</b><br><span class="muted small">${d.sub}</span></span><span class="muted small">${d.km} km</span>`;
      li.onclick = () => setDest(d, true);
      ul.appendChild(li);
    });
  }
  $('#nav-search').oninput = e => renderDests(e.target.value);
  $('#nav-go').onclick = () => { navigating = !navigating; $('#nav-go').textContent = navigating ? 'Stop' : t('start'); toast(navigating ? 'Navigation started' : 'Navigation stopped'); };

  function pointAt(path, f) {
    const segs = []; let total = 0;
    for (let i = 1; i < path.length; i++) { const l = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); segs.push(l); total += l; }
    let d = f * total;
    for (let i = 0; i < segs.length; i++) {
      if (d <= segs[i] || i === segs.length - 1) {
        const a = path[i], b = path[i + 1], k = Math.min(d / segs[i], 1);
        return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI + 90 };
      }
      d -= segs[i];
    }
  }
  function placeCar(f) {
    const p = pointAt(dest.path, f);
    maps.forEach(m => m.car.setAttribute('transform', `translate(${p.x},${p.y}) rotate(${p.ang})`));
  }

  /* ---------- driving sim ---------- */
  let speed = 0, range = 412;
  setInterval(() => {
    const target = navigating ? (mode === 'Sport' ? 72 : mode === 'Eco' ? 48 : mode === 'Terrain' ? 25 : 58) + Math.sin(Date.now() / 3000) * 8 : 0;
    speed += (target - speed) * 0.08;
    $('#speed').textContent = Math.max(0, Math.round(speed));
    if (navigating) {
      navT += speed / 60000;
      if (navT >= 1) { navT = 1; navigating = false; $('#nav-go').textContent = t('start'); toast('You have arrived at ' + dest.name); }
      placeCar(navT);
      const left = Math.max(0, dest.min * (1 - navT));
      $('#home-eta').textContent = $('#nav-eta').textContent = Math.ceil(left) + ' min';
      range -= speed / 90000;
      $('#range-km').textContent = Math.round(range) + ' km';
      $('#range-fill').style.width = (range / 560 * 100) + '%';
    }
  }, 100);

  /* ---------- media ---------- */
  const LIB = {
    bt: [
      { t: 'Monsoon Drive', a: 'Raag Collective', d: 222, g: ['#e4002b', '#ff8a1f', '#ffd166'] },
      { t: 'Highway 27', a: 'The Ghats', d: 198, g: ['#2bb3ff', '#3ddc97', '#c3f0ff'] },
      { t: 'Chai at Dawn', a: 'Meera & Co.', d: 241, g: ['#b48cff', '#ff6fb5', '#ffd1e8'] },
      { t: 'Desert Lines', a: 'Thar Echoes', d: 205, g: ['#ff8a1f', '#ffd166', '#fff1c1'] },
      { t: 'City of Nawabs', a: 'Lucknow Beats', d: 263, g: ['#1d3557', '#457b9d', '#a8dadc'] },
    ],
    fm: [
      { t: '93.5 FM', a: 'Bollywood hits', d: 3600, g: ['#ff4d6d', '#ff8fa3', '#ffccd5'] },
      { t: '98.3 FM', a: 'Retro classics', d: 3600, g: ['#ffb703', '#fb8500', '#ffe8b0'] },
      { t: '104.8 FM', a: 'Talk & traffic', d: 3600, g: ['#06d6a0', '#118ab2', '#c8fff0'] },
      { t: '91.1 FM', a: 'Indie & pop', d: 3600, g: ['#7209b7', '#f72585', '#ffc8f0'] },
    ],
    pod: [
      { t: 'Road Trips of India', a: 'Ep 14 · Spiti', d: 1820, g: ['#264653', '#2a9d8f', '#e9c46a'] },
      { t: 'Startup Chai', a: 'Ep 52 · EV supply chains', d: 2460, g: ['#e76f51', '#f4a261', '#ffe8d6'] },
      { t: 'History Bites', a: 'Ep 8 · Awadh', d: 1500, g: ['#3a0ca3', '#4361ee', '#cfd8ff'] },
    ],
  };
  let src = 'bt', idx = 0, pos = 0, playing = true;
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const artBg = g => `linear-gradient(135deg, ${g[0]}, ${g[1]} 55%, ${g[2]})`;
  function renderMedia() {
    const tr = LIB[src][idx];
    $('#home-track').textContent = $('#media-track').textContent = tr.t;
    $('#home-artist').textContent = $('#media-artist').textContent = tr.a;
    $('#home-art').style.background = $('#media-art').style.background = artBg(tr.g);
    $('#media-src').textContent = { bt: "Bluetooth · Aarav's phone", fm: 'FM radio', pod: 'Podcasts' }[src];
    $('#t-tot').textContent = src === 'fm' ? 'LIVE' : fmt(tr.d);
    const ul = $('#media-list'); ul.innerHTML = '';
    LIB[src].forEach((x, i) => {
      const li = document.createElement('li'); if (i === idx) li.className = 'on';
      li.innerHTML = `<span class="l"><span class="sw" style="background:${artBg(x.g)}"></span><span class="t"><b>${x.t}</b><span class="muted small">${x.a}</span></span></span><span class="muted small">${src === 'fm' ? '' : fmt(x.d)}</span>`;
      li.onclick = () => { idx = i; pos = 0; playing = true; renderMedia(); };
      ul.appendChild(li);
    });
    const play = '<path d="M7 4l13 8-13 8z"/>', pause = '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>';
    $$('.play-ic').forEach(s => s.innerHTML = playing ? pause : play);
  }
  function media(act) {
    const n = LIB[src].length;
    if (act === 'toggle') playing = !playing;
    if (act === 'next') { idx = (idx + 1) % n; pos = 0; playing = true; }
    if (act === 'prev') { if (pos > 3) pos = 0; else idx = (idx - 1 + n) % n; pos = 0; playing = true; }
    if (act === 'shuffle') { idx = Math.floor(Math.random() * n); pos = 0; toast('Shuffle on'); }
    if (act === 'like') { $$('[data-act="like"]').forEach(b => b.classList.toggle('liked')); toast('Added to favourites'); }
    renderMedia();
  }
  $$('[data-act]').forEach(b => b.onclick = e => { e.stopPropagation(); media(b.dataset.act); });
  $$('#media-tabs button').forEach(b => b.onclick = () => {
    $$('#media-tabs button').forEach(x => x.classList.toggle('on', x === b));
    src = b.dataset.src; idx = 0; pos = 0; renderMedia();
  });
  setInterval(() => {
    if (!playing) return;
    const tr = LIB[src][idx];
    pos += 0.25;
    if (src !== 'fm' && pos >= tr.d) media('next');
    const pct = src === 'fm' ? 100 : (pos / tr.d * 100);
    $('#home-prog').style.width = $('#media-prog').style.width = pct + '%';
    $('#t-cur').textContent = fmt(pos);
  }, 250);

  // visualiser
  const cv = $('#viz'), cx = cv.getContext('2d');
  const bars = Array.from({ length: 52 }, () => Math.random());
  (function draw() {
    cx.clearRect(0, 0, cv.width, cv.height);
    const accent = getComputedStyle(screen).getPropertyValue('--accent').trim() || '#e4002b';
    const w = cv.width / bars.length;
    bars.forEach((b, i) => {
      if (playing) bars[i] = Math.max(0.06, Math.min(1, b + (Math.random() - 0.5) * 0.35));
      else bars[i] = b * 0.92;
      const h = bars[i] * cv.height * (0.5 + 0.5 * Math.sin(i / 6 + Date.now() / 900) ** 2);
      cx.fillStyle = accent; cx.globalAlpha = 0.35 + bars[i] * 0.65;
      cx.fillRect(i * w + 1, (cv.height - h) / 2, w - 3, Math.max(h, 2));
    });
    requestAnimationFrame(draw);
  })();

  /* ---------- climate ---------- */
  const temps = { driver: 22, pass: 22 };
  function setTemp(side, v) {
    temps[side] = Math.max(16, Math.min(30, Math.round(v * 2) / 2));
    $(side === 'driver' ? '#t-driver' : '#t-pass').textContent = temps[side].toFixed(1);
  }
  $$('.clim').forEach(c => $$('.cbtn', c).forEach(b => b.onclick = () => setTemp(c.dataset.side, temps[c.dataset.side] + 0.5 * +b.dataset.t)));
  let fan = 3;
  function setFan(n) { fan = Math.max(0, Math.min(7, n)); $$('#fan-bars i').forEach((b, i) => b.classList.toggle('on', i < fan)); }
  $('#fan-bars').onclick = e => { const r = e.currentTarget.getBoundingClientRect(); setFan(Math.ceil((e.clientX - r.left) / r.width * 7)); };
  setFan(3);
  $('#ac-btn').onclick = e => { e.target.classList.toggle('on'); toast('A/C ' + (e.target.classList.contains('on') ? 'on' : 'off')); };
  $('#seat-btn').onclick = e => { e.target.classList.toggle('on'); toast('Ventilated seats ' + (e.target.classList.contains('on') ? 'on' : 'off')); };

  /* ---------- vehicle ---------- */
  let mode = 'City';
  function setMode(m) {
    mode = m;
    $$('#modes button').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
    $('#sb-mode').textContent = m;
    toast(m + ' mode');
  }
  $$('#modes button').forEach(b => b.onclick = () => setMode(b.dataset.mode));
  $('#ambient').onchange = e => screen.classList.toggle('ambient', e.target.checked);
  screen.classList.add('ambient');

  /* ---------- phone ---------- */
  const CONTACTS = [
    { n: 'Mom', s: 'Mobile · 2 calls today', num: '+91 98xxx 10234' },
    { n: 'Rohit (Office)', s: 'Missed · 10:42 AM', num: '+91 97xxx 55120' },
    { n: 'Service Advisor', s: 'Yesterday', num: '+91 52xxx 00911' },
    { n: 'Priya', s: 'Yesterday', num: '+91 99xxx 76201' },
    { n: 'Roadside Assistance', s: '24×7', num: '1800 xxx xxxx' },
  ];
  CONTACTS.forEach(c => {
    const li = document.createElement('li');
    li.innerHTML = `<span class="l"><span class="avatar">${c.n[0]}</span><span class="t"><b>${c.n}</b><span class="muted small">${c.s}</span></span></span><span class="muted small">${c.num}</span>`;
    li.onclick = () => call(c.n);
    $('#contacts').appendChild(li);
  });
  let dialed = '';
  '123456789*0#'.split('').forEach(k => {
    const b = document.createElement('button'); b.textContent = k;
    b.onclick = () => { dialed = (dialed + k).slice(0, 14); $('#dial-display').textContent = dialed; };
    $('#dialpad').appendChild(b);
  });
  $('#dial-call').onclick = () => { if (dialed) call(dialed); };
  let callTimer;
  function call(name) {
    const ov = $('#callov');
    $('#call-name').textContent = name; $('#call-av').textContent = name[0];
    $('#call-state').textContent = 'Calling…'; ov.classList.add('show');
    const wasPlaying = playing; playing = false; renderMedia();
    let s = 0;
    clearInterval(callTimer);
    setTimeout(() => { callTimer = setInterval(() => $('#call-state').textContent = fmt(++s), 1000); }, 1800);
    $('#call-end').onclick = () => { clearInterval(callTimer); ov.classList.remove('show'); playing = wasPlaying; renderMedia(); dialed = ''; $('#dial-display').innerHTML = '&nbsp;'; };
  }

  /* ---------- settings ---------- */
  $$('#theme-seg button').forEach(b => b.onclick = () => { $$('#theme-seg button').forEach(x => x.classList.toggle('on', x === b)); screen.dataset.theme = b.dataset.theme; });
  $$('#swatches button').forEach(b => b.onclick = () => { $$('#swatches button').forEach(x => x.classList.toggle('on', x === b)); screen.style.setProperty('--accent', b.style.getPropertyValue('--c')); });
  $$('#lang-seg button').forEach(b => b.onclick = () => { $$('#lang-seg button').forEach(x => x.classList.toggle('on', x === b)); lang = b.dataset.lang; applyLang(); tick(); });
  $('#brightness').oninput = e => screen.style.filter = `brightness(${e.target.value / 100})`;

  /* ---------- voice assistant ---------- */
  const voice = $('#voice'), vt = $('#voice-text'), vi = $('#voice-input');
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec;
  function say(msg) {
    vt.textContent = msg;
    if ('speechSynthesis' in window) { const u = new SpeechSynthesisUtterance(msg); u.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'; speechSynthesis.cancel(); speechSynthesis.speak(u); }
  }
  function openVoice() {
    voice.classList.add('show'); vt.textContent = t('hello'); vi.value = ''; setTimeout(() => vi.focus(), 50);
    if (SR) {
      try {
        rec = new SR(); rec.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'; rec.interimResults = true;
        voice.classList.add('listening'); vt.textContent = t('listening');
        rec.onresult = e => { const txt = [...e.results].map(r => r[0].transcript).join(''); vi.value = txt; if (e.results[e.results.length - 1].isFinal) handle(txt); };
        rec.onend = () => voice.classList.remove('listening');
        rec.onerror = () => { voice.classList.remove('listening'); vt.textContent = t('hello'); };
        rec.start();
      } catch { /* mic unavailable: typed input still works */ }
    }
  }
  function closeVoice() { voice.classList.remove('show', 'listening'); rec && rec.abort(); }
  $('#mic').onclick = openVoice;
  voice.onclick = e => { if (e.target === voice) closeVoice(); };
  vi.onkeydown = e => { if (e.key === 'Enter' && vi.value.trim()) handle(vi.value); if (e.key === 'Escape') closeVoice(); };
  $$('.voice .chip').forEach(c => c.onclick = () => { vi.value = c.textContent; handle(c.textContent); });
  addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return;
    if (e.key.toLowerCase() === 'v') openVoice();
    if (e.key === 'Escape') closeVoice();
  });

  function handle(raw) {
    const q = raw.toLowerCase().trim();
    let m, reply;
    if ((m = q.match(/(?:navigate|take me|go|drive|directions?) (?:to )?(.+)/))) {
      const d = DESTS.find(d => (d.name + ' ' + d.sub).toLowerCase().includes(m[1].replace(/^the /, ''))) ||
                DESTS.find(d => m[1].split(' ').some(w => w.length > 3 && d.name.toLowerCase().includes(w)));
      if (d) { setDest(d); navigating = true; $('#nav-go').textContent = 'Stop'; openApp('nav'); reply = `Starting route to ${d.name}. ${d.min} minutes.`; }
      else reply = `I couldn't find “${m[1]}”. Try Hazratganj, the airport or home.`;
    } else if ((m = q.match(/(?:temp(?:erature)?|ac|a\/c)\D*(\d{2}(?:\.\d)?)/))) {
      setTemp('driver', +m[1]); setTemp('pass', +m[1]); reply = `Cabin temperature set to ${temps.driver}°.`;
    } else if (/warmer|hotter|increase temp/.test(q)) { setTemp('driver', temps.driver + 1); setTemp('pass', temps.pass + 1); reply = `Okay, ${temps.driver}°.`; }
    else if (/cooler|colder|decrease temp/.test(q)) { setTemp('driver', temps.driver - 1); setTemp('pass', temps.pass - 1); reply = `Okay, ${temps.driver}°.`; }
    else if (/next|skip/.test(q)) { media('next'); reply = `Playing ${LIB[src][idx].t}.`; }
    else if (/previous|back/.test(q)) { media('prev'); reply = `Playing ${LIB[src][idx].t}.`; }
    else if (/pause|stop music/.test(q)) { playing = false; renderMedia(); reply = 'Paused.'; }
    else if (/play|resume|music/.test(q)) { playing = true; renderMedia(); openApp('media'); reply = `Playing ${LIB[src][idx].t} by ${LIB[src][idx].a}.`; }
    else if (/radio|fm/.test(q)) { $('#media-tabs [data-src="fm"]').click(); openApp('media'); reply = 'Switching to FM radio.'; }
    else if ((m = q.match(/(eco|city|sport|terrain|off.?road|4wd|4x4)/))) {
      const md = { eco: 'Eco', city: 'City', sport: 'Sport' }[m[1]] || 'Terrain';
      setMode(md); reply = `${md} mode engaged.`;
    } else if ((m = q.match(/call (.+)/))) {
      const c = CONTACTS.find(c => c.n.toLowerCase().includes(m[1])) || { n: m[1].replace(/\b\w/g, s => s.toUpperCase()) };
      closeVoice(); call(c.n); return;
    } else if (/fan/.test(q)) { setFan(/up|high|more|increase/.test(q) ? fan + 2 : fan - 2); reply = `Fan speed ${fan}.`; }
    else if (/dark/.test(q)) { $('#theme-seg [data-theme="dark"]').click(); reply = 'Dark theme on.'; }
    else if (/light/.test(q)) { $('#theme-seg [data-theme="light"]').click(); reply = 'Light theme on.'; }
    else if (/hindi|हिंदी/.test(q)) { $('#lang-seg [data-lang="hi"]').click(); reply = t('hello'); }
    else if (/english/.test(q)) { $('#lang-seg [data-lang="en"]').click(); reply = t('hello'); }
    else if (/tyre|tire|pressure/.test(q)) { openApp('vehicle'); reply = 'Rear-right tyre is at 29 psi, about 3 below the recommended level.'; }
    else if (/range|fuel|charge/.test(q)) { reply = `You have about ${Math.round(range)} km of range.`; }
    else if (/weather/.test(q)) { reply = 'It is 31° and hazy in Lucknow. AQI is 142.'; }
    else if (/home/.test(q)) { openApp('home'); reply = 'Here you go.'; }
    else reply = t('notSure');
    say(reply);
    setTimeout(() => { if (voice.classList.contains('show') && vt.textContent === reply) closeVoice(); }, 2600);
  }

  /* ---------- init ---------- */
  applyLang();
  renderDests();
  setDest(DESTS[0]);
  renderMedia();
})();
