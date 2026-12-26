// Det, festivalen selv retter fra telefonen (styring/), lægges oven på siden her: besked til gæsterne, ny tid, aflyst, udsolgt og tekster.
// I udkastet gemmes rettelserne kun i den browser, der bruger appen (localStorage), eller på demo-serveren (styring/demo_server.py).
// Det, planen allerede ved, skal ingen trykke på: "Pladsen er åben", "Bussen hjem" og "Tak for i aften" kommer af sig selv på klokkeslættet (selv() herunder), og ansøgningen om støtte åbner og lukker på sine datoer.
// Fjernes en rettelse, står det oprindelige der igen. Alt fra festivalen sættes ind som ren tekst, aldrig som HTML.
(() => {
const N = 'ts-drift', server = /(?:^|; )ts-demo=1/.test(document.cookie), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const TOM = () => ({ besked: '', slags: '', link: '', om: '', lagt: 0, vigtig: false, til: 0, nyTid: {}, aflyst: [], grund: {}, trin: '', billet: {}, tekst: {}, log: [], nr: 0 });
const klar = x => ({ ...TOM(), ...(x && typeof x === 'object' ? x : {}) });
const lokal = () => { try { return klar(JSON.parse(localStorage.getItem(N))); } catch { return klar(); } };
let d = server ? klar() : lokal(); const hoer = [];
/* ---- planen og uret. ?kl=23.10 (festivaldagen) og ?dag=2027-09-22 stiller uret i demoen ---- */
const PLAN = window.TS?.plan || JSON.parse(document.body.dataset.plan || '{}'), Q = new URLSearchParams(location.search), MIN = 6e4, NAT = Date.parse(PLAN.dag + 'T00:00:00+02:00');
const kl = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0'), min = t => { const [h, m] = t.split('.').map(Number); return (h + (h < 6 ? 24 : 0)) * 60 + (m || 0); };
let sim = /^\d\d?\.\d\d$/.test(Q.get('kl')) ? min(Q.get('kl')) : null; const dagSim = /^\d{4}-\d\d-\d\d$/.test(Q.get('dag')) ? Date.parse(Q.get('dag') + 'T12:00:00+02:00') : 0;
const nu = () => sim != null ? NAT + sim * MIN : dagSim || Date.now(), minut = () => (nu() - NAT) / MIN, iDag = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Copenhagen', year: 'numeric', month: '2-digit', day: '2-digit' }).format(nu());
let sidst = ''; const sig = () => JSON.stringify([TSD.aktiv(), TSD.auto(), TSD.valg('runde'), TSD.slut()]), meld = () => { sidst = sig(); hoer.forEach(f => f(d)); };
const hent = async () => { const r = await fetch('/ts-drift', { cache: 'no-store' }); if (!r.ok) throw 0; return klar(await r.json()); };
const ST = (p, k = '') => `<svg class="drik ${k}" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${p}</svg>`, SKY = '<path d="M9 19.500a5.200 5.200 0 01.4-10.400 7.200 7.200 0 0113.600 1.700 4.400 4.400 0 01-.2 8.700z"/>';
const IK = { regn: ST(SKY + '<g class="dryp"><path d="M11 23l-1.500 4.500"/><path d="M17 23l-1.500 4.500"/><path d="M23 23l-1.500 4.500"/></g>', 'vregn'), sol: ST('<circle cx="16" cy="16" r="6"/><path class="straaler" d="M16 3.500V6M16 26v2.500M3.500 16H6M26 16h2.500M7.200 7.200L9 9M23 23l1.800 1.800M7.200 24.800L9 23M23 9l1.800-1.800"/>', 'sol'),
  blaest: ST('<path d="M3 12h15.500a3.700 3.700 0 10-3.500-5"/><path d="M3 17.500h21a3.700 3.700 0 11-3.500 5"/><path d="M3 23h9.500a2.800 2.800 0 11-2.600 3.800"/>', 'blaest'), kold: ST('<path d="M12.500 18.200V7.500a3.500 3.500 0 017 0v10.700a6.200 6.200 0 11-7 0z"/><path d="M16 13v9.500"/>'),
  aaben: ST('<path d="M4 27V11.500L16 5l12 6.500V27M11.500 27v-9.500h9V27M2.500 27h27"/>'), plads: ST('<circle cx="11.500" cy="11" r="4"/><path d="M4 26c0-5 3-8 7.500-8s7.500 3 7.500 8M21 7.300a4 4 0 010 7.400M23 18.500c3 1 5 3.700 5 7.500"/>'), bus: ST('<path d="M4.500 22.500V9.500A2.500 2.500 0 017 7h15a2.500 2.500 0 012.400 1.800L27.500 17v5.500zM4.500 16h22.500"/><circle cx="10" cy="24" r="2.500"/><circle cx="22" cy="24" r="2.500"/>'), tak: ST('<path d="M16 26.500S4.500 20 4.500 12.500A5.700 5.700 0 0116 10a5.700 5.700 0 0111.500 2.500C27.500 20 16 26.500 16 26.500z"/>'),
  torden: ST(SKY + '<path class="lyn" d="M17.500 16l-4.500 7h5.500L15 29.500"/>'), pause: ST('<path d="M11 7v18M21 7v18" stroke-width="4.500"/>'), ud: ST('<path d="M14 5h12.500v22H14M4 16h14M13 10.500l5.500 5.500-5.500 5.500"/>'), tid: ST('<circle cx="16" cy="16" r="11.500"/><path d="M16 9.500V16l4.500 3"/>'), aflyst: ST('<circle cx="16" cy="16" r="11.500"/><path d="M8 24L24 8"/>') };
// de færdige beskeder. Festivalen vælger mellem dem i appen og kan ikke skrive sine egne: skal der en ny knap til, tilføjes den her
const BESKEDER = [
  { navn: 'Vejret', liste: [['regn', 'Regn på vej', 'Der er regn på vej. Husk jakken.'], ['sol', 'Varm dag', 'Det bliver varmt. Husk solcreme, og drik vand.'], ['blaest', 'Blæst', 'Det blæser ved søen. Tag en trøje med.'], ['kold', 'Kold aften', 'Det bliver koldt i aften. Tag en trøje med.']] },
  { navn: 'På pladsen', liste: [['plads', 'Plads ved Skovscenen', 'Der er god plads ved Skovscenen.']] },
  { navn: 'Kun til meget vigtige ting', vigtig: true, liste: [['torden', 'Torden', 'Der er torden på vej. Følg vagternes anvisninger.'], ['pause', 'Pause i musikken', 'Musikken holder pause. Vi skriver her, når den går i gang igen.'], ['ud', 'Gå mod udgangen', 'Gå roligt mod udgangen, og følg vagterne.']] } ];
const kopi = x => JSON.parse(JSON.stringify(x));
const TSD = window.TSD = {
  server, IK, BESKEDER, get d() { return d; },
  meld, minut, nu, skjul: [], ved: m => NAT + m * MIN, tid: (k, x = d) => x.tekst['tid:' + k] || PLAN[k],
  saetKl(m) { sim = m; if (sig() !== sidst) meld(); },
  // det, siden selv skriver øverst på festivaldagen. Retter festivalen en tid eller en koncert, flytter beskeden med
  selv(x = d) { const t = k => min(TSD.tid(k, x)), a = t('aabner'), l = t('lukker'), b = t('bus'), bus = `Bussen hjem kører kl.\u00a0${TSD.tid('bus', x)}.`, sen = b > l && minut() < b, foerste = Math.min(l, ...PLAN.navne.filter(n => !x.aflyst.includes(n[0])).map(n => min(x.nyTid[n[0]] || n[1])));
    return [{ slags: 'aaben', fra: a, til: Math.max(a + 30, foerste), tekst: 'Pladsen er åben. Velkommen til.' }, { slags: 'bus', fra: Math.max(a, Math.min(b - 90, l)), til: Math.min(b, l), tekst: bus }, { slags: sen ? 'bus' : 'tak', fra: l, til: 1800, tekst: 'Tak for i aften. ' + (sen ? bus : 'Kom godt hjem.') }]; },
  auto(x = d) { const m = minut(), s = TSD.selv(x).filter(s => m >= s.fra && m < s.til).pop(); return s ? { slags: s.slags, tekst: s.tekst } : null; },
  slut: (x = d) => minut() >= min(TSD.tid('lukker', x)),      // festivalen er holdt: billetterne lukker af sig selv på hele siden
  // ansøgningen om støtte er åben mellem to datoer. Alt andet er det, festivalen har valgt i appen
  stoette: (x = d) => [x.tekst['dato:fra'] || PLAN.stoette[0], x.tekst['dato:til'] || PLAN.stoette[1]], dato: s => new Date(s + 'T12:00:00Z').toLocaleDateString('da-DK', { day: 'numeric', month: 'long', timeZone: 'UTC' }).replace(' ', '\u00a0'),
  valg(k, x = d) { if (k !== 'runde') return x.tekst[k + ':valg'] || ''; const [a, b] = TSD.stoette(x), i = iDag(); return i >= a && i <= b ? 'aaben' : ''; },
  lyt(f) { hoer.push(f); f(d); },
  // en besked går selv væk: når tiden er gået, når koncerten, den handler om, er i gang (eller skulle have været slut), og ellers når pladsen lukker. Kun de meget vigtige står, til nogen fjerner dem
  aktiv(x = d) { if (!x.besked || (x.til && x.til <= Date.now())) return false; if (x.vigtig) return true; const m = minut(), l = min(TSD.tid('lukker', x)); if (m >= l && x.lagt < NAT + l * MIN) return false;
    const n = x.om && PLAN.navne.find(y => y[0] === x.om); return !n || m < min(x.nyTid[x.om] || n[1]) + (x.slags === 'aflyst' ? n[2] : 0); },
  // én ændring: fn retter i kopien, hvad er linjen i loggen. Er to i gang på samme tid, hentes det nyeste først, så ingen overskriver den anden
  async ret(fn, hvad, fortryd) { for (let i = 0; i < 4; i++) { const foer = server ? await hent() : lokal(), ny = kopi(foer); fn(ny); ny.nr = foer.nr + 1;
      const { log, ...uden } = foer; if (hvad) ny.log = [{ nr: ny.nr, t: Date.now(), hvad, foer: fortryd ? null : uden }, ...ny.log].slice(0, 12);
      if (!server) { localStorage.setItem(N, JSON.stringify(ny)); d = ny; meld(); return ny; }
      const r = await fetch('/ts-drift', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(ny) });
      if (r.ok) { d = ny; meld(); return ny; } if (r.status !== 409) throw new Error('gem'); } throw new Error('gem'); },
  fortryd(l) { return TSD.ret(x => { const log = x.log.map(y => y.nr === l.nr ? { ...y, foer: null, fortrudt: true } : y); Object.assign(x, kopi(l.foer), { log }); }, 'Fortrød: ' + l.hvad, true); },
  async forfra() { if (server) { await fetch('/ts-drift', { method: 'DELETE' }); d = klar(); } else { localStorage.removeItem(N); d = klar(); } meld(); },
  // sætter en linje så stor, den kan være: den bredeste skrift, der stadig når op i den ønskede højde
  fit(el, W, maks, mindst = 0) { el.style.whiteSpace = 'nowrap'; el.style.display = 'block'; el.style.width = 'max-content'; el.style.fontSize = '100px'; let bedst = 0;
    for (const s of [150, 137.5, 125, 112.5, 100, 87.5, 75, 62.5]) { el.style.fontStretch = s + '%'; const f = W / el.offsetWidth * 100; bedst = f; if (f >= maks * .92) break; }
    const f = Math.max(mindst, Math.min(maks, bedst)); el.style.fontSize = f + 'px'; return f; }
};
if (server) { let igang = false; const spoerg = async () => { if (igang || document.hidden) return; igang = true; try { const ny = await hent(); if (ny.nr !== d.nr) { d = ny; meld(); } } catch {} igang = false; }; spoerg(); setInterval(spoerg, 1500); }
else addEventListener('storage', e => { if (e.key === N || e.key === null) { d = lokal(); meld(); } });
sidst = sig(); setInterval(() => { if (sig() !== sidst) meld(); }, 5000);      // klokken er blevet noget: beskeden kommer eller går, uden at siden skal hentes igen

const hoved = document.querySelector('.hoved'); if (!hoved) return;
/* ---- beskeden øverst på siden ---- */
const baand = document.createElement('div'); baand.className = 'drift'; baand.setAttribute('role', 'status'); baand.innerHTML = '<div></div>';
hoved.before(baand); const H = document.documentElement;
const hoejde = () => H.style.setProperty('--dh', (baand.classList.contains('vis') ? baand.firstChild.scrollHeight : 0) + 'px');
if (window.ResizeObserver) new ResizeObserver(hoejde).observe(baand.firstChild);
let staar = ''; TSD.lyt(x => { const paa = TSD.aktiv(x), a = paa && x.vigtig ? null : TSD.auto(x), l = []; if (paa) l.push({ slags: x.slags, tekst: x.besked, link: x.link }); if (a && !TSD.skjul.includes(a.slags)) l.push(a);
  const n = JSON.stringify(l); if (l.length && n !== staar) baand.firstChild.replaceChildren(...l.map(b => { const p = document.createElement('p'), i = document.createElement('i'), sp = document.createElement('span'); i.innerHTML = IK[b.slags] || IK.tid; sp.textContent = b.tekst; if (/^[a-z0-9-]+\.html$/.test(b.link)) { const k = document.createElement('a'); k.href = b.link; k.textContent = 'Læs mere'; sp.append(' ', k); } p.append(i, sp); return p; })); staar = n;
  baand.classList.toggle('vis', !!l.length); baand.classList.toggle('vigtig', paa && x.vigtig); hoejde(); alarm(paa && x.vigtig ? x : null); });
/* ---- meget vigtigt: dækker hele siden, til gæsten har set det. Bagefter bliver båndet stående ---- */
function alarm(x) { let a = document.querySelector('.alarm'); const id = x && x.besked + x.nr0; if (!x || sessionStorage.getItem('ts-set') === id) { a?.close?.(); a?.remove(); return; } if (a && a.dataset.id === id) return; a?.remove();
  a = document.createElement('dialog'); a.className = 'alarm'; a.dataset.id = id; a.setAttribute('role', 'alertdialog'); a.setAttribute('aria-label', x.besked); a.innerHTML = '<div>' + (IK[x.slags] || IK.tid) + '<p></p><button type="button" class="knap stor">Okay, jeg har set det</button></div>'; a.querySelector('p').textContent = x.besked;
  const luk = () => { sessionStorage.setItem('ts-set', id); a.close(); a.remove(); }; a.querySelector('button').onclick = luk; a.addEventListener('cancel', luk); document.body.append(a); a.showModal(); }
/* ---- billettens trin (Early Bird, Forsalg, Festivalbillet, Ved indgangen): navnet og prisen skifter alle steder, de står på siden ---- */
const PT = JSON.parse(document.body.dataset.pristrin || '[]'), PO = PT.find(t => t[0] === 'forsalg'), trinNu = x => PT.find(t => t[0] === (x.trin || 'forsalg')) || PO, prisOrg = new Map();
function pristrin(x) { if (!PO) return; const T = trinNu(x), rx = new RegExp(`\\b${PO[1]}\\b|\\b${PO[2]}\\b`, 'g'), nyt = t => t.replace(rx, m => m === PO[1] ? T[1] : T[2]);
  const w = document.createTreeWalker(document.querySelector('main') || document.body, NodeFilter.SHOW_TEXT); let n; while (n = w.nextNode()) if (!prisOrg.has(n) && n.data.match(rx) && !n.parentElement.closest('script,style')) prisOrg.set(n, n.data);
  prisOrg.forEach((o, n) => { const v = nyt(o); if (n.data !== v) n.data = v; });
  $$('[aria-label]').forEach(e => { const o = e.dataset.al ?? e.getAttribute('aria-label'); if (o.match(rx)) { e.dataset.al = o; e.setAttribute('aria-label', nyt(o)); } });
  const doer = T[0] === 'doer', k = document.querySelector('a.billet[data-billet=forsalg]'); if (k) { k.classList.toggle('doer', doer); const s = k.querySelector('.bkoeb'); if (s && !x.billet.forsalg && !TSD.slut(x)) { s.dataset.org2 ??= s.innerHTML; s.innerHTML = doer ? 'Købes ved indgangen' : s.dataset.org2; } doer || x.billet.forsalg === 'ud' || TSD.slut(x) ? k.setAttribute('aria-disabled', 'true') : k.removeAttribute('aria-disabled'); } }
/* ---- billetter, tekster og tiden på navnenes egne sider ---- */
TSD.lyt(x => { const slut = TSD.slut(x); H.classList.toggle('salgslut', slut);
  $$('[data-billet]').forEach(b => { const s = slut ? 'ud' : x.billet[b.dataset.billet], u = s === 'ud', k = b.querySelector('.bkoeb') || b; b.dataset.org ??= k.innerHTML; if (u) k.textContent = slut ? 'Salget er slut' : 'Udsolgt'; else if (b.classList.contains('udsolgt')) k.innerHTML = b.dataset.org;
    b.classList.toggle('udsolgt', u); let m = b.matches('.billet') ? b.querySelector('.faa') : b.parentElement.querySelector('.faa'); if (s === 'faa' && !m) { m = document.createElement('span'); m.className = 'faa'; m.textContent = 'Næsten udsolgt'; b.matches('.billet') ? b.append(m) : b.after(m); } else if (s !== 'faa') m?.remove();
    if (b.matches('a')) { u ? b.setAttribute('aria-disabled', 'true') : b.removeAttribute('aria-disabled'); } });
  pristrin(x);
  $$('[data-linje]').forEach(b => { b.dataset.org ??= b.textContent; const s = x.billet[b.dataset.linje], T = b.dataset.linje === 'forsalg' && trinNu(x); const navn = T ? T[1] : b.dataset.org.split(/\s/)[0]; b.textContent = s ? navn + (s === 'ud' ? ' udsolgt' : ' næsten udsolgt') : T ? `${navn} ${T[2]} kr.` : b.dataset.org; });
  $$('[data-naar]').forEach(b => { const [k, v] = b.dataset.naar.split('='); b.hidden = !v.split(',').includes(TSD.valg(k, x)); }); $$('[data-frist]').forEach(b => b.textContent = TSD.dato(TSD.stoette(x)[1]));      // afsnit, der kun står der i én stilling: data-naar="runde=aaben"
  $$('[data-tekst]').forEach(b => { const t = x.tekst[b.dataset.tekst]; b.dataset.org ??= b.innerHTML; if (t == null) { if (b.classList.contains('rettet')) b.innerHTML = b.dataset.org; } else if (b.matches('p,span')) b.textContent = t; else { const p = document.createElement('p'); p.textContent = t; b.replaceChildren(p); } b.classList.toggle('rettet', t != null); });
  $$('[data-spiller]').forEach(b => { const s = b.dataset.spiller, st = b.querySelector('strong'), ny = x.nyTid[s], a = ny ? min(ny) : +b.dataset.start; st.textContent = x.aflyst.includes(s) ? 'Aflyst' : `Kl. ${kl(a)} til ${kl(a + +b.dataset.l)}`; b.classList.toggle('nytid', !!ny && !x.aflyst.includes(s));
    const g = x.aflyst.includes(s) && x.grund[s]; let p = b.parentElement.querySelector('.grund'); if (g) { if (!p) { p = document.createElement('p'); p.className = 'grund'; b.after(p); } p.textContent = g; } else p?.remove(); });
});
document.addEventListener('click', e => { if (e.target.closest('[aria-disabled=true]')) e.preventDefault(); });
})();
