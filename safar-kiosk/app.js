/* Safar Metro ticket kiosk concept. Plain JS, no dependencies. Fictional network. */
(() => {
const $ = s => document.querySelector(s);
const K = $('#kiosk'), C = $('#content');

/* ---------- fit ---------- */
const fit = () => { const s = $('#stage'); K.style.transform = `translate(-50%,-50%) scale(${Math.min((s.clientWidth - 40) / 900, (s.clientHeight - 40) / 1600)})`; };
addEventListener('resize', fit); addEventListener('load', fit); fit(); setTimeout(fit, 100);

/* ---------- data ---------- */
const S = {
  amausi:['Amausi','अमौसी',180,820], transport:['Transport Nagar','ट्रांसपोर्ट नगर',230,740], alambagh:['Alambagh','आलमबाग',280,665],
  charbagh:['Charbagh','चारबाग',340,590], husainganj:['Husainganj','हुसैनगंज',380,505], hazratganj:['Hazratganj','हज़रतगंज',420,420],
  kapoorthala:['Kapoorthala','कपूरथला',440,320], aliganj:['Aliganj','अलीगंज',440,220], jankipuram:['Jankipuram','जानकीपुरम',440,120],
  chowk:['Chowk','चौक',100,360], aminabad:['Aminabad','अमीनाबाद',250,395], nishatganj:['Nishatganj','निशातगंज',550,400],
  indiranagar:['Indira Nagar','इंदिरा नगर',650,345], munshipulia:['Munshipulia','मुंशीपुलिया',740,280],
  rajajipuram:['Rajajipuram','राजाजीपुरम',100,600], vibhuti:['Vibhuti Khand','विभूति खंड',540,610], gomtinagar:['Gomti Nagar','गोमती नगर',650,540],
  shaheedpath:['Shaheed Path','शहीद पथ',720,660], sushant:['Sushant Golf City','सुशांत गोल्फ सिटी',620,790],
};
const LBL = { chowk:[0,-22,'middle'], aminabad:[0,-22,'middle'], nishatganj:[0,-22,'middle'], indiranagar:[0,-22,'middle'], munshipulia:[0,-22,'middle'],
  rajajipuram:[0,-22,'middle'], vibhuti:[0,32,'middle'], hazratganj:[18,-14,'start'], charbagh:[-20,-12,'end'] };
const L = {
  red:{en:'Red Line',hi:'रेड लाइन',c:'#e5293b',hw:6,p:[1,2],s:['amausi','transport','alambagh','charbagh','husainganj','hazratganj','kapoorthala','aliganj','jankipuram']},
  blue:{en:'Blue Line',hi:'ब्लू लाइन',c:'#1f6feb',hw:8,p:[3,4],s:['chowk','aminabad','hazratganj','nishatganj','indiranagar','munshipulia']},
  green:{en:'Green Line',hi:'ग्रीन लाइन',c:'#14a34a',hw:7,p:[1,2],s:['rajajipuram','charbagh','vibhuti','gomtinagar','shaheedpath','sushant']},
};
const HERE = 'hazratganj';
const FAC = ['Lift','Escalator','Toilets','Drinking water','Parking','ATM','Feeder bus','Wi-Fi'];
const linesOf = id => Object.keys(L).filter(k => L[k].s.includes(id));

/* ---------- i18n ---------- */
const T = {
 en:{youAreAt:'You are at',back:'Back',home:'Home',help:'Help',touch:'Touch anywhere to start',buy:'Buy ticket',buySub:'Single or return journey',recharge:'Recharge card',rechargeSub:'Top up your Safar card',map:'Metro map',mapSub:'Lines, stations & live trains',helpT:'Help & info',helpSub:'Exits, facilities, assistance',next:'Next trains',live:'LIVE',arr:'Now',min:'min',plat:'Platform',popular:'Popular destinations',where:'Where are you going?',list:'List',onMap:'Map',type:'Type a station name',stops:'stops',journey:'Your journey',adults:'Adults',kids:'Children (5–12)',single:'Single',ret:'Return',chg:'Change at',walk:'min walk',pay:'Pay',time:'Time',dist:'Distance',how:'How would you like to pay?',upi:'UPI',card:'Card',cash:'Cash',scan:'Scan with any UPI app',waiting:'Waiting for payment',sim:'Simulate payment (demo)',tap:'Tap, insert or swipe your card',insert:'Insert notes',ins:'Inserted',rem:'Remaining',proc:'Processing…',collect:'Collect your ticket below',happy:'Happy journey!',done:'Done',valid:'Valid today until 11:00 PM',reader:'Place your Safar card on the reader',bal:'Card balance',add:'Choose amount to add',newBal:'Recharge successful! New balance',still:'Are you still there?',retIn:'Returning to start in',cont:'Continue',staff:'Call station staff',staffOk:'Staff notified. Someone will reach you in about 2 minutes.',fac:'Facilities',buyTo:'Buy ticket to here',exits:'Exits',rules:'Good to know',towards:s=>`towards ${s}`,hello:'Welcome to Safar Metro. Where would you like to go?'},
 hi:{youAreAt:'आप यहाँ हैं',back:'वापस',home:'होम',help:'सहायता',touch:'शुरू करने के लिए कहीं भी छुएँ',buy:'टिकट खरीदें',buySub:'एक तरफ़ा या वापसी यात्रा',recharge:'कार्ड रिचार्ज',rechargeSub:'अपना सफ़र कार्ड टॉप-अप करें',map:'मेट्रो नक्शा',mapSub:'लाइनें, स्टेशन और लाइव ट्रेनें',helpT:'सहायता और जानकारी',helpSub:'निकास, सुविधाएँ, सहायता',next:'अगली ट्रेनें',live:'लाइव',arr:'अभी',min:'मिनट',plat:'प्लेटफ़ॉर्म',popular:'लोकप्रिय गंतव्य',where:'आप कहाँ जा रहे हैं?',list:'सूची',onMap:'नक्शा',type:'स्टेशन का नाम लिखें',stops:'स्टेशन',journey:'आपकी यात्रा',adults:'वयस्क',kids:'बच्चे (5–12)',single:'एक तरफ़ा',ret:'वापसी',chg:'यहाँ लाइन बदलें:',walk:'मिनट पैदल',pay:'भुगतान करें',time:'समय',dist:'दूरी',how:'आप कैसे भुगतान करना चाहेंगे?',upi:'यूपीआई',card:'कार्ड',cash:'नकद',scan:'किसी भी UPI ऐप से स्कैन करें',waiting:'भुगतान की प्रतीक्षा',sim:'भुगतान का अनुकरण (डेमो)',tap:'अपना कार्ड टैप करें या डालें',insert:'नोट डालें',ins:'डाला गया',rem:'शेष',proc:'प्रोसेस हो रहा है…',collect:'नीचे से अपना टिकट लें',happy:'आपकी यात्रा मंगलमय हो!',done:'हो गया',valid:'आज रात 11:00 बजे तक मान्य',reader:'अपना सफ़र कार्ड रीडर पर रखें',bal:'कार्ड बैलेंस',add:'जोड़ने की राशि चुनें',newBal:'रिचार्ज सफल! नया बैलेंस',still:'क्या आप अभी भी यहाँ हैं?',retIn:'शुरुआत पर लौट रहे हैं',cont:'जारी रखें',staff:'स्टेशन स्टाफ़ को बुलाएँ',staffOk:'स्टाफ़ को सूचित कर दिया गया है। लगभग 2 मिनट में कोई आपके पास पहुँचेगा।',fac:'सुविधाएँ',buyTo:'यहाँ का टिकट खरीदें',exits:'निकास',rules:'ज़रूरी जानकारी',towards:s=>`${s} की ओर`,hello:'सफ़र मेट्रो में आपका स्वागत है। आप कहाँ जाना चाहेंगे?'},
};
let lang = 'en';
const t = k => T[lang][k] ?? T.en[k];
const nm = id => S[id][lang === 'hi' ? 1 : 0];
const ln = k => L[k][lang];

/* ---------- state ---------- */
let st = {}, screen = 'attract', hist = [];
const reset = () => { st = { dest:null, ad:1, ch:0, ret:false, m:'upi', q:'', view:'list', sel:null, cash:0, card:142, buy:null, phase:'' }; };
reset();

/* ---------- routing (Dijkstra over station+line nodes) ---------- */
const km = (a, b) => Math.hypot(S[a][2] - S[b][2], S[a][3] - S[b][3]) / 42;
function route(from, to) {
  const dist = {}, prev = {}, Q = new Set();
  for (const k in L) for (const s of L[k].s) { const n = s + '|' + k; dist[n] = Infinity; Q.add(n); }
  linesOf(from).forEach(k => dist[from + '|' + k] = 0);
  while (Q.size) {
    let u = null; for (const n of Q) if (u === null || dist[n] < dist[u]) u = n;
    Q.delete(u); const [s, k] = u.split('|'); if (s === to) { return build(u, prev); }
    const i = L[k].s.indexOf(s), nb = [];
    if (i > 0) nb.push([L[k].s[i - 1] + '|' + k, 2.5]);
    if (i < L[k].s.length - 1) nb.push([L[k].s[i + 1] + '|' + k, 2.5]);
    linesOf(s).forEach(k2 => k2 !== k && nb.push([s + '|' + k2, 4]));
    for (const [v, w] of nb) if (Q.has(v) && dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; }
  }
}
function build(end, prev) {
  const path = []; for (let n = end; n; n = prev[n]) path.unshift(n.split('|'));
  const segs = [];
  for (const [s, k] of path) { const last = segs.at(-1); if (last && last.k === k) last.s.push(s); else if (!last || last.s.at(-1) !== s || last.k !== k) segs.push({ k, s:[s] }); }
  const clean = segs.filter(g => g.s.length > 1);
  let d = 0, stops = 0;
  clean.forEach(g => { for (let i = 1; i < g.s.length; i++) d += km(g.s[i - 1], g.s[i]); stops += g.s.length - 1;
    const L0 = L[g.k].s; g.dir = L0.indexOf(g.s[1]) > L0.indexOf(g.s[0]) ? L0.at(-1) : L0[0]; });
  const mins = Math.round(stops * 2.5 + (clean.length - 1) * 4);
  return { segs:clean, d, stops, mins, fare: d <= 2 ? 10 : d <= 5 ? 20 : d <= 10 ? 30 : d <= 15 ? 40 : 50 };
}
const total = r => (st.ad * r.fare + st.ch * Math.ceil(r.fare / 2)) * (st.ret ? 2 : 1);

/* ---------- helpers ---------- */
const dots = id => linesOf(id).map(k => `<i class="ld" style="background:${L[k].c}"></i>`).join('');
let toastT; const toast = m => { const e = $('#toast'); e.textContent = m; e.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('show'), 2200); };
function speak(txt) { if (!('speechSynthesis' in window)) return; const u = new SpeechSynthesisUtterance(txt); u.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'; speechSynthesis.cancel(); speechSynthesis.speak(u); }
function hash(str) { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
function drawQR(cv, text) {  // visual QR-style code (demo, not scannable)
  const n = 29, x = cv.getContext('2d'), sz = cv.width / n; let h = hash(text);
  x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.width); x.fillStyle = '#0f1720';
  const fin = (r, c) => r < 7 && c < 7 || r < 7 && c >= n - 7 || r >= n - 7 && c < 7;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    let on;
    if (fin(r, c)) { const rr = r >= n - 7 ? r - (n - 7) : r, cc = c >= n - 7 ? c - (n - 7) : c; on = rr === 0 || rr === 6 || cc === 0 || cc === 6 || (rr >= 2 && rr <= 4 && cc >= 2 && cc <= 4); }
    else { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; on = (h >>> 0) % 100 < 48; }
    if (on) x.fillRect(c * sz, r * sz, sz + .5, sz + .5);
  }
}
const ICON = {
  ticket:'<path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 6v12" stroke-dasharray="2 2"/>',
  card:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
  map:'<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01"/>',
  upi:'<path d="M7 3l5 18M12 3l5 18"/>', cash:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',
  wave:'<path d="M8.5 16.5a6 6 0 0 1 0-9M5.5 19.5a10 10 0 0 1 0-15M12 13.5a2 2 0 0 1 0-3"/>', check:'<path d="M5 12l5 5 9-10"/>',
};
const svg = (k, extra = '') => `<svg viewBox="0 0 24 24" ${extra}>${ICON[k]}</svg>`;

/* ---------- map svg ---------- */
function mapSVG(hl) {
  const on = new Set(); if (hl) hl.segs.forEach(g => g.s.forEach(s => on.add(g.k + s)));
  let o = '<svg viewBox="40 80 780 760">';
  for (const k in L) {
    const pts = L[k].s.map(s => S[s][2] + ',' + S[s][3]).join(' ');
    o += `<polyline class="m-line ${hl ? 'dim' : ''}" stroke="${L[k].c}" points="${pts}"/>`;
    if (hl) hl.segs.filter(g => g.k === k).forEach(g => o += `<polyline class="m-line" stroke="${L[k].c}" points="${g.s.map(s => S[s][2] + ',' + S[s][3]).join(' ')}"/>`);
  }
  o += '<g id="trains"></g>';
  for (const id in S) {
    const x = linesOf(id).length > 1, [dx, dy, an] = LBL[id] || [18, 6, 'start'];
    const dim = hl && ![...on].some(v => v.endsWith(id)) ? 'dim' : '';
    o += `<g data-st="${id}" class="${dim}"><circle class="m-st ${x ? 'x' : ''} ${id === HERE ? 'here' : ''}" cx="${S[id][2]}" cy="${S[id][3]}" r="${x ? 13 : 9}"/>
      <text class="m-lbl" x="${S[id][2] + dx}" y="${S[id][3] + dy}" text-anchor="${an}">${nm(id)}</text></g>`;
  }
  return o + '</svg>';
}
function animTrains() {
  const g = document.getElementById('trains'); if (!g) return;
  const now = Date.now() / 1000; let o = '';
  for (const k in L) {
    const P = L[k].s.map(s => [S[s][2], S[s][3]]);
    for (let j = 0; j < 3; j++) {
      const p = (now / (40 + j * 3) + j / 3) % 1, u = (p < .5 ? p * 2 : 2 - p * 2) * (P.length - 1);
      const i = Math.min(Math.floor(u), P.length - 2), f = u - i;
      o += `<circle class="m-train" r="8" fill="${L[k].c}" cx="${P[i][0] + (P[i + 1][0] - P[i][0]) * f}" cy="${P[i][1] + (P[i + 1][1] - P[i][1]) * f}"/>`;
    }
  }
  g.innerHTML = o; requestAnimationFrame(animTrains);
}

/* ---------- departures ---------- */
function deps() {
  const d = new Date(), now = d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60, rows = [];
  linesOf(HERE).forEach((k, li) => [L[k].s.at(-1), L[k].s[0]].forEach((term, j) => {
    const off = li * 2.3 + j * 3.1, n = L[k].hw - ((now + off) % L[k].hw);
    rows.push({ k, term, n, plat:L[k].p[j] });
  }));
  return rows.sort((a, b) => a.n - b.n).map(r => `<div class="dep"><span class="bar" style="background:${L[r.k].c}"></span>
    <div><b>${t('towards')(nm(r.term))}</b><small>${ln(r.k)}</small></div><span>${t('plat')} ${r.plat}</span>
    <span class="mins ${r.n < 1 ? 'now' : ''}">${r.n < 1 ? t('arr') : Math.floor(r.n) + ' ' + t('min')}</span></div>`).join('');
}

/* ---------- screens ---------- */
const V = {
attract: () => `<div class="attract" data-act="start"><span class="logo">स</span><h1>SAFAR<br>METRO</h1>
  <div class="tracks"><i></i><i></i><i></i><b></b><b></b><b></b></div>
  <div class="pulse">${T.en.touch}<br><small style="font-size:24px">${T.hi.touch}</small></div>
  <div class="langs"><button data-act="lang" data-l="en">English</button><button data-act="lang" data-l="hi">हिंदी</button></div>
  <p>Concept demo · no real payments</p></div>`,

home: () => `<div class="screen"><h1>${lang === 'hi' ? 'नमस्ते!' : 'Namaste!'}<br><span class="muted" style="font-size:30px;font-weight:500">${t('hello')}</span></h1>
  <div class="tiles">
   <button class="tile primary" data-act="go" data-to="dest"><span class="ic">${svg('ticket')}</span><div><b>${t('buy')}</b><br><span>${t('buySub')}</span></div></button>
   <button class="tile" data-act="go" data-to="card"><span class="ic" style="background:var(--blue)">${svg('card')}</span><b>${t('recharge')}</b><span>${t('rechargeSub')}</span></button>
   <button class="tile" data-act="go" data-to="map"><span class="ic" style="background:var(--green)">${svg('map')}</span><b>${t('map')}</b><span>${t('mapSub')}</span></button>
  </div>
  <div><h2 style="margin-bottom:12px">${t('popular')}</h2><div class="chips">${['charbagh','gomtinagar','amausi','aminabad','sushant'].map(s => `<button class="chip" data-act="pick" data-s="${s}">${dots(s)} ${nm(s)} · ₹${route(HERE, s).fare}</button>`).join('')}</div></div>
  <div class="board"><h2>${t('next')} <small>● ${t('live')}</small></h2><div id="deps">${deps()}</div></div></div>`,

dest: () => {
  const q = st.q.toLowerCase();
  const list = Object.keys(S).filter(s => s !== HERE && (S[s][0].toLowerCase().includes(q) || S[s][1].includes(st.q)))
    .sort((a, b) => S[a][0].localeCompare(S[b][0]));
  const rows = list.map(s => { const r = route(HERE, s); return `<button class="st" data-act="pick" data-s="${s}"><span class="dots">${dots(s)}</span>
    <span class="nm"><b>${nm(s)}</b><small>${lang === 'hi' ? S[s][0] : S[s][1]} · ${r.stops} ${t('stops')} · ${r.mins} ${t('min')}</small></span><span class="fare">₹${r.fare}</span></button>`; }).join('');
  const kb = ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].map(r => `<div>${[...r].map(c => `<button data-act="key" data-k="${c}">${c}</button>`).join('')}</div>`).join('');
  return `<div class="screen"><h1>${t('where')}</h1>
   <div class="seg"><button class="${st.view === 'list' ? 'on' : ''}" data-act="view" data-v="list">${t('list')}</button><button class="${st.view === 'map' ? 'on' : ''}" data-act="view" data-v="map">${t('onMap')}</button></div>
   ${st.view === 'map' ? `<div class="mapwrap">${mapSVG()}</div>` : `
   <div class="searchbox">${svg('map')}${st.q ? `<span>${st.q}</span>` : `<span class="ph">${t('type')}</span>`}<span class="caret"></span></div>
   <div class="stlist">${rows || `<p class="muted" style="font-size:22px">—</p>`}</div>
   <div class="kb">${kb}<div><button class="wide" data-act="key" data-k=" ">␣</button><button data-act="key" data-k="DEL">⌫</button><button class="wide" data-act="key" data-k="CLR">Clear</button></div></div>`}</div>`;
},

review: () => {
  const r = route(HERE, st.dest); let tl = '';
  r.segs.forEach((g, gi) => {
    const c = L[g.k].c, mid = g.s.length - 2;
    tl += `<div class="rs"><span class="node" style="border-color:${c}"></span><b>${nm(g.s[0])}</b><span class="sub">${ln(g.k)} · ${t('towards')(nm(g.dir))}</span></div>`;
    tl += `<div class="rs gap"><span class="rail" style="background:${c}"></span><span>${mid > 0 ? `${mid} ${lang === 'hi' ? 'बीच के स्टेशन' : mid === 1 ? 'station in between' : 'stations in between'}` : ''}</span></div>`;
    if (gi < r.segs.length - 1) tl += `<div class="chg">⇄ ${t('chg')} ${nm(g.s.at(-1))} → ${ln(r.segs[gi + 1].k)} · 3 ${t('walk')}</div>`;
    else tl += `<div class="rs"><span class="node" style="border-color:${c};background:${c}"></span><b>${nm(g.s.at(-1))}</b><span></span></div>`;
  });
  return `<div class="screen"><h1>${t('journey')}</h1>
   <div class="mapwrap" style="flex:none;height:380px">${mapSVG(r)}</div>
   <div class="card route">${tl}</div>
   <div class="stats"><div><b>${r.mins} ${t('min')}</b><span>${t('time')}</span></div><div><b>${r.stops}</b><span>${t('stops')}</span></div><div><b>${r.d.toFixed(1)} km</b><span>${t('dist')}</span></div></div>
   <div class="card" style="padding:10px 24px">
    <div class="stepper"><span>${t('adults')} · ₹${r.fare}</span><span class="ctr"><button data-act="step" data-f="ad" data-d="-1">−</button><b>${st.ad}</b><button data-act="step" data-f="ad" data-d="1">+</button></span></div>
    <div class="stepper"><span>${t('kids')} · ₹${Math.ceil(r.fare / 2)}</span><span class="ctr"><button data-act="step" data-f="ch" data-d="-1">−</button><b>${st.ch}</b><button data-act="step" data-f="ch" data-d="1">+</button></span></div>
    <div class="stepper"><span></span><span class="seg"><button class="${st.ret ? '' : 'on'}" data-act="ret" data-v="0">${t('single')}</button><button class="${st.ret ? 'on' : ''}" data-act="ret" data-v="1">${t('ret')}</button></span></div>
   </div>
   <button class="bigbtn" data-act="checkout" ${st.ad + st.ch ? '' : 'disabled'}><span>${t('pay')}</span><span>₹${total(r)}</span></button></div>`;
},

pay: () => {
  const a = st.buy.amount, m = st.m;
  let box = '';
  if (st.phase === 'proc') box = `<div class="spin"></div><h2>${t('proc')}</h2>`;
  else if (m === 'upi') box = `<div class="qr"><canvas id="qr" width="290" height="290"></canvas></div><div class="amt">₹${a}</div><p class="muted" style="font-size:22px">${t('scan')} · ${t('waiting')} <span id="cd">2:00</span></p>
    <button class="bigbtn ghost" style="margin:0;width:100%" data-act="paid">${t('sim')}</button>`;
  else if (m === 'card') box = `<div class="reader">${svg('wave')}</div><div class="amt">₹${a}</div><p class="muted" style="font-size:22px">${t('tap')}</p>
    <button class="bigbtn ghost" style="margin:0;width:100%" data-act="paid">${t('sim')}</button>`;
  else box = `<div class="amt">₹${a}</div><div class="stats" style="width:100%"><div><b>₹${st.cash}</b><span>${t('ins')}</span></div><div><b>₹${Math.max(0, a - st.cash)}</b><span>${t('rem')}</span></div><div><b>₹${Math.max(0, st.cash - a)}</b><span>${lang === 'hi' ? 'वापसी' : 'Change'}</span></div></div>
    <p class="muted" style="font-size:22px">${t('insert')}</p><div class="notes">${[10, 20, 50, 100, 200].map(n => `<button data-act="note" data-n="${n}">₹${n}</button>`).join('')}</div>`;
  return `<div class="screen"><h1>${t('how')}</h1>
   <div class="methods">${['upi', 'card', 'cash'].map(k => `<button class="${m === k ? 'on' : ''}" data-act="method" data-m="${k}">${svg(k === 'card' ? 'card' : k)}${t(k)}</button>`).join('')}</div>
   <div class="card paybox">${box}</div></div>`;
},

ticket: () => { const b = st.buy; return `<div class="screen" style="justify-content:center">
   <div class="ok">${svg('check')}</div><h1 style="text-align:center">${t('happy')}</h1><p class="muted" style="text-align:center;font-size:22px">${t('collect')}</p>
   <div class="slot"></div>
   <div class="ticket"><b style="letter-spacing:.2em;font-size:15px;color:#5b2be0">SAFAR METRO · ${st.ret ? t('ret') : t('single')}</b>
    <div class="fromto">${dots(HERE)} ${nm(HERE)} → ${nm(st.dest)} ${dots(st.dest)}</div>
    <div class="qr"><canvas id="qr" width="232" height="232"></canvas></div>
    <div class="meta"><span>Ticket</span><b>${b.id}</b><span>${t('adults')} / ${lang === 'hi' ? 'बच्चे' : 'Children'}</span><b>${st.ad} / ${st.ch}</b>
     <span>${lang === 'hi' ? 'राशि' : 'Fare paid'}</span><b>₹${b.amount} · ${t(st.m)}</b><span>${lang === 'hi' ? 'वैधता' : 'Validity'}</span><b>${t('valid')}</b></div></div>
   <button class="bigbtn" style="margin-top:10px;justify-content:center" data-act="home">${t('done')}</button></div>`; },

card: () => {
  if (st.phase === 'done') return `<div class="screen" style="justify-content:center;align-items:center;text-align:center;gap:28px"><div class="ok">${svg('check')}</div><h1>${t('newBal')}</h1><div class="amt" style="font-size:90px">₹${st.card}</div><button class="bigbtn" style="width:100%;justify-content:center;margin-top:40px" data-act="home">${t('done')}</button></div>`;
  if (st.phase !== 'read') return `<div class="screen" style="justify-content:center;align-items:center;text-align:center;gap:34px"><h1>${t('reader')}</h1>
    <div class="reader" style="width:360px;height:240px">${svg('wave')}</div><button class="bigbtn ghost" style="width:100%;margin-top:30px" data-act="tapcard">${lang === 'hi' ? 'कार्ड टैप करें (डेमो)' : 'Tap card (demo)'}</button></div>`;
  return `<div class="screen"><h1>${t('recharge')}</h1><div class="card" style="display:flex;justify-content:space-between;align-items:center;background:linear-gradient(135deg,#5b2be0,#1f6feb);color:#fff;border:0;padding:34px">
    <div><small style="opacity:.8;font-size:18px">SAFAR CARD · •••• 4821</small><div style="font-size:22px;margin-top:8px">${t('bal')}</div></div><b style="font-size:64px">₹${st.card}</b></div>
    <h2>${t('add')}</h2><div class="tiles">${[100, 200, 500, 1000].map(n => `<button class="tile" style="min-height:130px;align-items:center;justify-content:center" data-act="topup" data-n="${n}"><b style="font-size:44px">₹${n}</b></button>`).join('')}</div></div>`;
},

map: () => { const s = st.sel; return `<div class="screen"><h1>${t('map')}</h1>
  <div class="legend">${Object.keys(L).map(k => `<span><i class="ld" style="background:${L[k].c};width:28px;height:10px;border-radius:5px"></i>${ln(k)}</span>`).join('')}<span><i class="ld" style="background:#fff;border:3px solid #0f1720;width:16px;height:16px"></i>● = ${lang === 'hi' ? 'लाइव ट्रेन' : 'live train'}</span></div>
  <div class="mapwrap">${mapSVG()}</div>
  <div class="card info">${s ? `<div><b>${dots(s)} ${nm(s)}</b><div class="fac">${FAC.filter((_, i) => (hash(s) >> i) & 1 || i < 2).map(f => `<span>${f}</span>`).join('')}</div></div>
   ${s !== HERE ? `<button class="bigbtn" style="margin:0;padding:22px 28px;font-size:22px" data-act="pick" data-s="${s}">${t('buyTo')} · ₹${route(HERE, s).fare}</button>` : ''}`
   : `<p class="muted" style="font-size:22px">${lang === 'hi' ? 'जानकारी के लिए किसी स्टेशन को छुएँ' : 'Touch a station for details'}</p>`}</div></div>`; },

help: () => `<div class="screen"><h1>${t('helpT')}</h1>
  <button class="bigbtn" style="margin:0" data-act="staff"><span>☎ ${t('staff')}</span><span>›</span></button>
  <div class="hgrid">
   <div class="card"><h2>${t('exits')}</h2>${[['Gate 1','Hazratganj Market'],['Gate 2','Janpath'],['Gate 3','Ashok Marg'],['Gate 4','Feeder bus stop']].map(([a, b]) => `<div class="hrow"><b>${a}</b><span class="muted">${b}</span></div>`).join('')}</div>
   <div class="card"><h2>${t('fac')}</h2>${[['Lift','Gate 1 & 3'],['Toilets','Concourse'],['Drinking water','Platform 1–4'],['Lost & found','Customer care']].map(([a, b]) => `<div class="hrow"><b>${a}</b><span class="muted">${b}</span></div>`).join('')}</div>
  </div>
  <div class="card"><h2>${t('rules')}</h2>${['First train 6:00 AM · last train 10:30 PM','Children under 5 travel free','Return tickets are valid on the same day','Smoking, food and pets are not allowed on trains'].map(x => `<div class="hrow"><span>${x}</span></div>`).join('')}</div></div>`,
};

/* ---------- render ---------- */
let qrTimer;
function go(to, push = true) {
  if (push && screen !== to && screen !== 'attract') hist.push(screen);
  screen = to; render();
}
function render() {
  K.classList.toggle('attract-mode', screen === 'attract');
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t));
  $('#here-name').textContent = nm(HERE); $('#lang-btn').textContent = lang === 'hi' ? 'English' : 'हिंदी';
  $('#hdr-sub').textContent = lang === 'hi' ? 'टिकट कियोस्क' : 'Ticket kiosk';
  C.innerHTML = V[screen]();
  const qr = $('#qr'); if (qr) drawQR(qr, screen === 'ticket' ? st.buy.id : 'upi://pay?am=' + st.buy.amount + st.buy.id);
  clearInterval(qrTimer);
  if (screen === 'pay' && st.m === 'upi' && st.phase !== 'proc') { let s = 120; qrTimer = setInterval(() => { s--; const e = $('#cd'); if (e) e.textContent = `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; if (!s) clearInterval(qrTimer); }, 1000); }
  if (document.getElementById('trains')) requestAnimationFrame(animTrains);
}
function startPay(type, amount) { st.buy = { type, amount, id:'SM' + String(Math.floor(Math.random() * 1e8)).padStart(8, '0') }; st.cash = 0; st.phase = ''; go('pay'); }
function paid() {
  st.phase = 'proc'; render();
  setTimeout(() => { if (st.buy.type === 'ticket') { st.phase = ''; hist = []; go('ticket', false); speak(t('happy') + ' ' + t('collect')); }
    else { st.card += st.buy.amount; st.phase = 'done'; hist = []; go('card', false); } }, 1500);
}

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act],[data-st]'); if (!b) return;
  if (b.dataset.st) { const s = b.dataset.st; if (screen === 'dest' && s !== HERE) { st.dest = s; go('review'); } else if (screen === 'map') { st.sel = s; render(); } return; }
  const d = b.dataset;
  switch (d.act) {
    case 'start': if (!e.target.closest('[data-act="lang"]')) { go('home', false); } break;
    case 'lang': e.stopPropagation(); lang = d.l; go('home', false); break;
    case 'go': if (d.to === 'card') st.phase = ''; go(d.to); break;
    case 'home': reset(); hist = []; go('home', false); break;
    case 'back': screen === 'home' ? (reset(), go('attract', false)) : go(hist.pop() || 'home', false); break;
    case 'pick': st.dest = d.s; st.ad = 1; st.ch = 0; st.ret = false; go('review'); break;
    case 'view': st.view = d.v; render(); break;
    case 'key': st.q = d.k === 'DEL' ? st.q.slice(0, -1) : d.k === 'CLR' ? '' : (st.q + d.k).slice(0, 20); st.q = st.q.charAt(0) + st.q.slice(1).toLowerCase(); render(); break;
    case 'step': st[d.f] = Math.max(d.f === 'ad' ? 0 : 0, Math.min(6, st[d.f] + +d.d)); render(); break;
    case 'ret': st.ret = d.v === '1'; render(); break;
    case 'checkout': startPay('ticket', total(route(HERE, st.dest))); break;
    case 'method': st.m = d.m; st.cash = 0; st.phase = ''; render(); break;
    case 'paid': paid(); break;
    case 'note': st.cash += +d.n; if (st.cash >= st.buy.amount) { if (st.cash > st.buy.amount) toast((lang === 'hi' ? 'वापसी राशि लें: ₹' : 'Please collect your change: ₹') + (st.cash - st.buy.amount)); paid(); } else render(); break;
    case 'tapcard': st.phase = 'read'; render(); toast(lang === 'hi' ? 'कार्ड पढ़ लिया गया' : 'Card read'); break;
    case 'topup': startPay('recharge', +d.n); break;
    case 'staff': toast(t('staffOk')); speak(t('staffOk')); break;
    case 'large': K.classList.toggle('large'); b.classList.toggle('on'); break;
    case 'contrast': K.classList.toggle('contrast'); b.classList.toggle('on'); break;
    case 'speak': speak(C.innerText.split('\n').filter(Boolean).slice(0, 6).join('. ')); break;
  }
});
$('#lang-btn').onclick = () => { lang = lang === 'en' ? 'hi' : 'en'; render(); };

/* ---------- clock, live board, idle timeout ---------- */
const clk = () => $('#clock').textContent = new Date().toLocaleTimeString('en-IN', { hour:'numeric', minute:'2-digit' }); clk();
setInterval(() => {
  $('#clock').textContent = new Date().toLocaleTimeString('en-IN', { hour:'numeric', minute:'2-digit' });
  const dp = $('#deps'); if (dp) dp.innerHTML = deps();
}, 1000);
let idle = 0, warn = null;
['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => { idle = 0; }, true));
setInterval(() => {
  if (screen === 'attract') return;
  idle++;
  const M = $('#modal');
  if (idle === 60) { M.innerHTML = `<div class="card"><h1>${t('still')}</h1><p class="muted" style="font-size:22px">${t('retIn')}</p><div class="big" id="idle-n">10</div><button class="bigbtn" style="justify-content:center" id="idle-ok">${t('cont')}</button></div>`; M.classList.add('show'); $('#idle-ok').onclick = () => { idle = 0; M.classList.remove('show'); }; }
  if (idle > 60) { const n = 70 - idle; const e = $('#idle-n'); if (e) e.textContent = n; if (n <= 0) { M.classList.remove('show'); reset(); hist = []; lang = 'en'; go('attract', false); } }
  if (idle < 60) M.classList.remove('show');
}, 1000);

render();
})();
