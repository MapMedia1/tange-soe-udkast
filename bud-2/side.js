// Tange Sø Festival, bud 2. Alt kan læses uden denne fil. Står "reducer bevægelse" til, spiller ingen film af sig selv.
(() => {
// siden virker også uden net, når den har været åbnet før (sw.js). Kun på den rigtige adresse, eller med ?sw på Mac'en
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.search.includes('sw'))) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rolig = matchMedia('(prefers-reduced-motion:reduce)').matches;
const H = document.documentElement;

// menuen på telefon og tablet
const mk = $('.menuknap'), sk = $('#skuffe');
if (mk && sk) {
  const saet = aaben => { mk.setAttribute('aria-expanded', aaben); sk.classList.toggle('aaben', aaben); H.classList.toggle('menuaaben', aaben); if (aaben) sk.hidden = false; };
  mk.addEventListener('click', () => saet(mk.getAttribute('aria-expanded') !== 'true'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && mk.getAttribute('aria-expanded') === 'true') { saet(false); mk.focus(); } });
  sk.addEventListener('click', e => { if (e.target.closest('a')) saet(false); });
  // ruden kan være åben på en bred skærm, hvis vinduet trækkes større: så lukkes den
  matchMedia('(min-width:960px)').addEventListener('change', e => { if (e.matches) saet(false); });
}

// forsidefilmen: den eneste film, forsiden henter, før man ruller. Startes her (ikke med autoplay). Tre udgaver af den samme film:
// telefonen får kun det udsnit, den viser (4 MB i stedet for 11), tabletten en mellemudgave, computeren den store. hevc hvor browseren kan.
// Billedet under filmen står der fra start, og med datasparer eller "reducer bevægelse" bliver det ved billedet.
const ff = $('#forsidefilm');
if (ff && !rolig && !(navigator.connection && navigator.connection.saveData)) {
  const start = () => {
    const d = ff.dataset, hevc = ff.canPlayType('video/mp4; codecs="hvc1"');
    const [h, a] = matchMedia('(max-width:700px)').matches ? [d.smalHevc, d.smal] : matchMedia('(max-width:1100px)').matches ? [d.mellemHevc, d.mellem] : [d.hevc, d.bred];
    ff.src = hevc ? h : a;
    ff.addEventListener('error', () => { if (hevc) { ff.src = a; ff.play().catch(() => {}); } }, { once: true });
    ff.play().catch(() => {});
  };
  if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
  new IntersectionObserver(l => l.forEach(e => { if (!ff.src) return; e.isIntersecting ? ff.play().catch(() => {}) : ff.pause(); })).observe(ff);
}
// forsiden: toppens "Køb billet" kommer først frem, når plakatens egen knap er rullet væk (én hovedknap ad gangen)
{ const kb = $('.forside .hoved .koeb'); if (kb && kb.offsetWidth) document.body.style.setProperty('--kb', (kb.offsetWidth + parseFloat(getComputedStyle(kb.parentElement).columnGap || 0)) + 'px'); }
const pk = $('.forside-top .valg');
if (pk) new IntersectionObserver(l => document.body.classList.toggle('forbi', !l[0].isIntersecting && l[0].boundingClientRect.top < 0)).observe(pk);

// film med lyd: den runde knap starter filmen
$$('.lydfilm').forEach(f => {
  const v = $('video', f), k = $('.play', f);
  k.addEventListener('click', () => {
    $$('.lydfilm.spiller video').forEach(x => x !== v && x.pause());
    if (!v.src) v.src = v.dataset.src;
    v.controls = true; f.classList.add('spiller'); v.play().catch(() => {}); v.focus();
  });
});

// bånd uden ende: sættet kopieres, til sporet er mindst én skærm bredere end et sæt,
// og sporet flyttes præcis ét sæts bredde, så springet tilbage ikke kan ses. Farten er px pr. sekund.
const baand = s => {
  // sættets bredde rundes op til hele px, så hver kopi står på en hel pixel og tegnes helt ens
  const f = s.firstElementChild;
  s.style.setProperty('--sw', '0px');
  const w = Math.ceil(f.getBoundingClientRect().width);
  s.style.setProperty('--sw', w + 'px');
  if (!w) return;
  const n = Math.max(2, Math.ceil(s.parentElement.clientWidth / w) + 1);
  while (s.children.length < n) {
    const c = f.cloneNode(true);
    c.setAttribute('aria-hidden', 'true');
    $$('a, button', c).forEach(x => x.tabIndex = -1);
    $$('img', c).forEach(x => { x.loading = 'eager'; x.alt = ''; });
    s.append(c);
  }
  const ww = -w + 'px';
  if (s.style.getPropertyValue('--w') !== ww) {
    s.style.setProperty('--w', ww);
    s.style.setProperty('--tid', (w / (+s.dataset.fart || 45)).toFixed(2) + 's');
  }
};
if (!rolig) $$('.spor').forEach(s => {
  baand(s);
  new ResizeObserver(() => baand(s)).observe(s.firstElementChild);
  new ResizeObserver(() => baand(s)).observe(s.parentElement);
  if (document.fonts) document.fonts.ready.then(() => baand(s));
});

// formularer: i udkastet viser de en kvittering og sender ikke noget
const flue = '<svg class="ik" viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M128 24a104 104 0 1 0 104 104A104.1 104.1 0 0 0 128 24Zm45.7 85.7-56 56a8 8 0 0 1-11.4 0l-24-24a8 8 0 0 1 11.4-11.4L112 148.7l50.3-50.4a8 8 0 0 1 11.4 11.4Z"/></svg>';
// fejl står på dansk under feltet (browserens egen boble kan ikke styles og er på browserens sprog)
const fejltekst = i => i.validity.valueMissing && i.form.dataset.mangler ? i.form.dataset.mangler : i.type === 'radio' ? 'Vælg én' : i.validity.valueMissing ? (i.type === 'email' ? 'Skriv din mail' : i.type === 'tel' ? 'Skriv dit mobilnummer' : 'Skriv dit navn') : i.type === 'email' ? 'Mailen mangler noget, fx @' : 'Tjek feltet';
const ryd = boks => { boks.classList.remove('harfejl'); const g = $('.feltfejl', boks); g && g.remove(); };
$$('form[data-kvit]').forEach(f => { f.noValidate = true;
  f.addEventListener('input', e => { const boks = e.target.closest('.felt, fieldset') || f; e.target.checkValidity() && ryd(boks); }); });
$$('form[data-kvit]').forEach(f => f.addEventListener('submit', e => {
  e.preventDefault();
  let foerste = null; const set = new Set();
  $$('input, textarea', f).forEach(i => { const boks = i.closest('.felt, fieldset') || f; if (set.has(boks)) return; ryd(boks); if (i.checkValidity()) return; set.add(boks);
    const m = document.createElement('span'); m.className = 'feltfejl'; m.setAttribute('role', 'alert'); m.textContent = fejltekst(i); boks.classList.add('harfejl'); boks.append(m); foerste = foerste || i; });
  if (foerste) { foerste.focus({ preventScroll: true }); const b = foerste.closest('.felt, fieldset') || f, r = b.getBoundingClientRect();      // feltets navn skal kunne ses, ikke ligge bag uret på en iPhone
    if (r.top < 70 || r.bottom > innerHeight * .5) b.scrollIntoView({ block: 'start', behavior: 'instant' }); return; }
  const p = document.createElement('p'); p.className = 'kvit'; p.setAttribute('role', 'status'); p.tabIndex = -1;
  p.innerHTML = flue + '<span></span>'; p.lastChild.textContent = f.dataset.kvit;
  const h = $('h2', f); f.replaceChildren(...(h ? [h, p] : [p])); p.focus({ preventScroll: true });
  const r = p.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 90) f.scrollIntoView({ block: 'center', behavior: 'instant' });      // formularen bliver kort, når den er sendt: kvitteringen skal kunne ses
  if (f.closest('.nyt')) { const fl = $('.flv'); fl && fl.classList.add('sejler'); }
}));

// programmet: plakat eller billeder. Hele kontakten kan trykkes, og valget huskes, når man går tilbage fra en kunstner
const navne = $('.navne'), skift = $('.skift');
if (navne && skift) {
  const saet = v => { navne.dataset.vis = v; $$('button', skift).forEach(b => b.setAttribute('aria-pressed', b.dataset.vis === v)); try { sessionStorage.setItem('programvis', v); } catch {} };
  skift.addEventListener('click', e => { const b = e.target.closest('button'); saet(b ? b.dataset.vis : navne.dataset.vis === 'plakat' ? 'billeder' : 'plakat'); });
  try { const v = sessionStorage.getItem('programvis'); if (v) saet(v); } catch {}
}

// et link ned ad samme side ruller roligt: jo længere vej, jo længere tid (1,1 til 2,6 s). Tilbage-knappen går op igen.
const rulTil = (y, faerdig) => {
  y = Math.max(0, Math.min(y, H.scrollHeight - innerHeight));
  if (rolig) { scrollTo(0, y); faerdig && faerdig(); return; }
  const y0 = scrollY, d = y - y0, tid = Math.min(2600, 1100 + 350 * Math.abs(d) / innerHeight), t0 = performance.now();
  H.style.scrollBehavior = 'auto';
  const trin = t => { const p = Math.min(1, (t - t0) / tid); scrollTo(0, y0 + d * (1 - Math.cos(Math.PI * p)) / 2); if (p < 1) requestAnimationFrame(trin); else { H.style.scrollBehavior = ''; faerdig && faerdig(); } };
  requestAnimationFrame(trin);
};
// som browserens eget ankerhop: sidens scroll-padding-top plus målets egen scroll-margin-top (den er negativ på afsnit, så kanten lander lige under topbjælken)
const top_ = m => m.getBoundingClientRect().top + scrollY - ((parseFloat(getComputedStyle(H).scrollPaddingTop) || 0) + (parseFloat(getComputedStyle(m).scrollMarginTop) || 0));
// et mål, der er en fold (eller ligger i en), åbnes, før siden ruller derhen
const aabn = m => { for (let n = m; n; n = n.parentElement) if (n.tagName === 'DETAILS') n.open = true; };
if (location.hash) { const m = document.getElementById(decodeURIComponent(location.hash.slice(1))); m && aabn(m); }
document.querySelectorAll('[data-foldalle]').forEach(k => k.addEventListener('click', () => {
  const alle = [...document.querySelectorAll('details.kap')], ud = alle.some(d => !d.open);
  alle.forEach(d => d.open = ud); k.textContent = ud ? 'Fold alle kapitler ind' : 'Fold alle kapitler ud';
}));
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || a.hash.length < 2) return;
  const m = document.getElementById(decodeURIComponent(a.hash.slice(1))); if (!m) return;
  aabn(m); const ht = a.closest('.hoptil'); if (ht) { ht.classList.add('straks'); ht.open = false; ht.offsetHeight; requestAnimationFrame(() => ht.classList.remove('straks')); }
  e.preventDefault(); if (a.hash !== location.hash) history.pushState(null, '', a.hash);
  rulTil(top_(m), () => { if (!m.hasAttribute('tabindex')) m.tabIndex = -1; m.focus({ preventScroll: true }); });
});

// vinduer på siden (forsidens "Godt at vide"): åbner ud fra kortet, man trykkede på. På telefon et ark fra bunden.
// Lukkes med kryds, Escape, tryk udenfor og tilbage-knappen. Fokus holdes inde af <dialog> selv.
let vnu = null;
const vlaas = til => { const b = innerWidth - H.clientWidth; H.style.overflow = til ? 'hidden' : ''; document.body.style.paddingRight = til && b ? b + 'px' : ''; };
const vaabn = (d, fra) => {
  if (d.open) return; vnu = d; d.classList.remove('lukker'); d.showModal(); vlaas(true); d.scrollTop = 0;
  const v = $('.vind', d).getBoundingClientRect(), r = fra && fra.getBoundingClientRect();
  d.style.setProperty('--dx', r ? (r.left + r.width / 2 - v.left - v.width / 2) + 'px' : '0px');
  d.style.setProperty('--dy', r ? (r.top + r.height / 2 - v.top - v.height / 2) + 'px' : '40px');
  d.classList.add('ind'); setTimeout(() => d.classList.remove('ind'), 700);
};
const vluk = d => {
  if (!d || !d.open || d.classList.contains('lukker')) return; vnu = null;
  const faerdig = () => { d.classList.remove('lukker'); d.close(); vlaas(false); };
  if (rolig) return faerdig();
  d.classList.add('lukker'); setTimeout(faerdig, 220);
};
// krydset går et trin tilbage i historikken, så tilbage-knappen ikke bagefter har et tomt trin
const vud = d => { if (history.state && history.state.vindue === d.id) history.back(); else vluk(d); };
$$('dialog.vindue').forEach(d => {
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('.vluk')) vud(d); });
  d.addEventListener('cancel', e => { e.preventDefault(); vud(d); });
});
const husk = (n, v) => { try { v === undefined ? sessionStorage.removeItem(n) : sessionStorage.setItem(n, v); } catch {} };
const hent = n => { try { return sessionStorage.getItem(n); } catch { return null; } };
document.addEventListener('click', e => {
  const k = e.target.closest('[data-kortpunkt]'); if (k) { husk('kortpunkt', k.dataset.kortpunkt); return; }
  const a = e.target.closest('a[data-vindue]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const d = document.getElementById(a.dataset.vindue); if (!d || !d.showModal) return;
  e.preventDefault(); history.pushState({ vindue: d.id }, ''); vaabn(d, a);
});
const vpop = e => {
  const id = e.state && e.state.vindue, d = id && document.getElementById(id);
  if (d) { vaabn(d, $(`a[data-vindue="${id}"]`)); return true; }
  if (vnu) { vluk(vnu); return true; }
  return false;
};
// kommer man tilbage til siden med vinduet åbent i historikken (genindlæst), åbnes det igen
if (history.state && history.state.vindue) { const d = document.getElementById(history.state.vindue); d && d.showModal && vaabn(d, null); }
// et link fra vinduet til kortet på Praktisk viser punktet, når kortet er klar
{ const p = hent('kortpunkt'), k = $('ts-kort'); husk('kortpunkt');
  if (p && k && location.hash === '#kort') customElements.whenDefined('ts-kort').then(() => setTimeout(() => k.vis && k.vis(p), 900)); }

addEventListener('popstate', e => { if (vpop(e)) return; const m = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1))); rulTil(m ? top_(m) : 0); });

// "vis på kortet"
$$('.paakort').forEach(b => b.addEventListener('click', () => {
  const k = $('ts-kort'); if (!k) return;
  const r = k.getBoundingClientRect();
  rulTil(r.top + scrollY - Math.max(80, (innerHeight - r.height) / 2), () => customElements.whenDefined('ts-kort').then(() => k.vis && k.vis(b.dataset.punkt)));
}));

// sponsorsiden: de fire citater følger musen et par pixels (fjedrende). De kan ikke flyttes, og på touch sker der ikke noget.
const cv = $('.citatvaeg');
if (cv && matchMedia('(hover:hover) and (pointer:fine)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
  const sek = cv.closest('.sek'); let mx = 0, my = 0, x = 0, y = 0, vx = 0, vy = 0, id = 0;
  const trin = () => { vx = (vx + (mx - x) * .09) * .78; vy = (vy + (my - y) * .09) * .78; x += vx; y += vy;
    cv.style.setProperty('--mx', x.toFixed(4)); cv.style.setProperty('--my', y.toFixed(4));
    id = Math.abs(mx - x) + Math.abs(my - y) + Math.abs(vx) + Math.abs(vy) > .002 ? requestAnimationFrame(trin) : 0; };
  const saet = (a, b) => { mx = a; my = b; if (!id) id = requestAnimationFrame(trin); };
  sek.addEventListener('pointermove', e => { const r = sek.getBoundingClientRect(); saet((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); }, { passive: true });
  sek.addEventListener('pointerleave', () => saet(0, 0));
}

// ---------- fjedre: ét lille system til det, der hænger, strækker sig og svinger. Det sover, når alt er faldet til ro ----------
const fj = new Set(); let fjId = 0, fjT = 0;
const fjTrin = t => { const dt = Math.min(.032, (t - fjT) / 1000 || .016); fjT = t; for (const f of [...fj]) if (!f(dt)) fj.delete(f); fjId = fj.size ? requestAnimationFrame(fjTrin) : 0; };
const fjStart = f => { fj.add(f); if (!fjId) { fjT = performance.now(); fjId = requestAnimationFrame(fjTrin); } };
const paaSkaerm = (el, kald) => new IntersectionObserver(l => l.forEach(e => kald(e.isIntersecting))).observe(el);

// "Ingen lange køer": koen er alt for lang, når den kommer ind, og bagkroppen går frem til forkroppen, når man ruller. Uden JavaScript er den bare kort.
const ko = $('.ko-tegn');
if (ko && !rolig) {
  const mk_ = $$('.ko-midt', ko), bk = $$('.ko-bag', ko), hv = $$('.ko-hoved', ko), kl = $$('.ko-klokke', ko), b1 = $$('.ko-bag .b1', ko), b2 = $$('.ko-bag .b2', ko);
  let L = 1, v = 0, maal = 1, k = 0, kv = 0, ser = false;
  const tegn = () => {
    const fart = Math.min(1, Math.abs(v) * 1.6), fase = L * 21, s = Math.sin(fase * Math.PI) * 15 * fart;
    mk_.forEach(x => x.setAttribute('transform', `translate(880 0) scale(${(1 + L * 6.9).toFixed(4)} 1) translate(-880 0)`));
    bk.forEach(x => x.setAttribute('transform', `translate(${(-690 * L).toFixed(2)} 0)`));
    b1.forEach(x => x.setAttribute('transform', `rotate(${s.toFixed(2)} -40 80)`)); b2.forEach(x => x.setAttribute('transform', `rotate(${(-s).toFixed(2)} -20 82)`));
    hv.forEach(x => x.setAttribute('transform', `rotate(${(Math.max(-9, Math.min(9, -v * 9))).toFixed(2)} 64 34)`)); kl.forEach(x => x.setAttribute('transform', `rotate(${k.toFixed(2)} 71 50)`)); };
  const trin = dt => { v += (-90 * (L - maal) - 13 * v) * dt; L += v * dt; kv += (-150 * k - 5 * kv + v * 260) * dt; k += kv * dt; tegn();
    return ser && Math.abs(L - maal) + Math.abs(v) * .2 + Math.abs(k) * .02 + Math.abs(kv) * .002 > .0012; };
  const sted = () => { if (!ser) return; const r = ko.getBoundingClientRect(), h = innerHeight; maal = Math.max(0, Math.min(1, (r.bottom - h * .5) / (h * .42))); fjStart(trin); };
  tegn(); paaSkaerm(ko, til => { ser = til; ko.closest('.kolinje').classList.toggle('ude', !til); sted(); });
  addEventListener('scroll', sted, { passive: true }); addEventListener('resize', sted);
  ko.addEventListener('click', () => { v += 5.5; fjStart(trin); });          // et tryk strækker den, og den springer tilbage
}

// skiltene på snoren er penduler: de svinger, når man skubber til dem med musen, og en anelse, når siden ruller
$$('.snor, .vimpler').forEach(sn => { if (rolig) return;
  const S = $$('.skilt, .vi', sn).map((el, i) => { const p = { el, a: 0, v: 0, m: .8 + (i * 37 % 5) * .1 };
    p.trin = dt => { p.v += (-46 * p.m * p.a - 2.1 * p.v) * dt; p.a = Math.max(-9, Math.min(9, p.a + p.v * dt)); el.style.setProperty('--sv', p.a.toFixed(3)); return Math.abs(p.a) + Math.abs(p.v) * .1 > .02; }; return p; });
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) S.forEach(p => { p.el.addEventListener('pointerenter', e => { p.v += Math.max(-34, Math.min(34, (e.movementX || 6) * 2.4)); fjStart(p.trin); }); });
  let ser = false, ry = scrollY; paaSkaerm(sn, til => { ser = til; ry = scrollY; });
  addEventListener('scroll', () => { const d = scrollY - ry; ry = scrollY; if (!ser) return; S.forEach((p, i) => { p.v += Math.max(-7, Math.min(7, d * .11)) * (i % 2 ? 1 : -1) * p.m; fjStart(p.trin); }); }, { passive: true });
});

// bussen på Billetter kører hjem, mens man ruller, og hjulene drejer så langt, som den kører. Peg på en by, så skifter skiltet til den
{ const vej = $('.vejen'); if (vej) { const bus = $('.koerer', vej), hj = $$('.hjul', vej), skilt = $('.busskilt', vej), sek = vej.closest('.sek');
  $$('.afgange tbody tr').forEach((r, i, alle) => { const paa = () => { if (r.classList.contains('paa')) return; alle.forEach(x => x.classList.toggle('paa', x === r)); skilt.classList.add('valgt'); skilt.style.setProperty('--i', i);
      bus.classList.remove('hop'); void bus.offsetWidth; if (!rolig) bus.classList.add('hop'); };
    r.addEventListener('pointerenter', paa); r.addEventListener('click', paa); });
  paaSkaerm(sek, til => sek.classList.toggle('ude', !til));
  if (!rolig) { let x = null, v = 0, ser = false; const maal = () => { const r = vej.getBoundingClientRect(), h = innerHeight; return Math.max(-.18, Math.min(.92, -.18 + (h - r.top) / (h + r.height) * 1.12)); };
    const tegn = () => { bus.style.setProperty('--kx', x.toFixed(5)); const b = bus.offsetWidth, grad = x * (innerWidth - b * .6) / (b * 12.5 / 500 * 2 * 1.84) * 57.3; hj.forEach(k => k.setAttribute('transform', `rotate(${(grad % 360).toFixed(1)})`)); };
    const trin = dt => { const m = maal(); v += (-60 * (x - m) - 15 * v) * dt; x += v * dt; tegn(); return ser && Math.abs(x - m) + Math.abs(v) * .1 > .0004; };
    const gaa = () => { if (ser) fjStart(trin); };
    paaSkaerm(vej, til => { ser = til; if (x === null) { x = maal(); tegn(); } gaa(); }); addEventListener('scroll', gaa, { passive: true }); addEventListener('resize', gaa); } } }
// Camping: et fodspor ad gangen fra teltet til scenen
$$('.gaaturen, .sangark, .emne .tplakat').forEach(g => { paaSkaerm(g, til => g.classList.toggle('ude', !til)); if (rolig) return; g.classList.add('vent2');
  const o = new IntersectionObserver(l => { if (l[0].isIntersecting) { g.classList.remove('vent2'); o.disconnect(); } }, { rootMargin: '0px 0px -18% 0px' }); o.observe(g); });

// Støt festivalen: de 300 kommer ind række for række, og de hopper, når musen (eller fingeren) kører hen over dem
$$('.maengde, .hjerter, .moenter, .maaneder, .nej').forEach(x => { const o = new IntersectionObserver(l => { if (l[0].isIntersecting) { x.classList.add('ind'); o.disconnect(); } }, { threshold: .25 }); o.observe(x); });
{ const m = $('.maengde'); if (m && !rolig) {
  const rk = $$('.mr', m).map(g => [...g.children]); let sidst = '';
  m.addEventListener('pointermove', e => { const r = m.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 708, y = (e.clientY - r.top) / r.height * 294;
    const c = Math.round((x - 24) / 27.6), l = Math.round((y - 44) / 21.5), n = c + ',' + l; if (n === sidst) return; sidst = n;
    for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) { const u = rk[l + i] && rk[l + i][c + k]; if (!u || u.classList.contains('hop')) continue;
      u.style.animationDelay = (Math.abs(i) + Math.abs(k)) * 45 + 'ms'; u.classList.add('hop'); u.addEventListener('animationend', () => u.classList.remove('hop'), { once: true }); } }, { passive: true });
} }

// kunstnersider: piletasterne bladrer
const fo = $('.pvaeg .forrige'), na = $('.pvaeg .naeste');
if (fo && na) addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|VIDEO/.test(document.activeElement.tagName)) return;
  if (e.key === 'ArrowLeft') location.href = fo.href; if (e.key === 'ArrowRight') location.href = na.href;
});

// film i baggrunden (Bliv frivillig): lydløs, startes her, står stille uden for skærmen
$$('video.bagfilm').forEach(v => {
  if (rolig) return;
  const start = () => { v.src = matchMedia('(max-width:700px)').matches ? v.dataset.lille : v.dataset.src; v.play().catch(() => {}); };
  if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
  v.addEventListener('playing', () => v.classList.add('spiller'), { once: true });
  new IntersectionObserver(l => l.forEach(e => { if (!v.src) return; e.isIntersecting ? v.play().catch(() => {}) : v.pause(); })).observe(v);
});

// ---------- BEVÆGELSE: alt herunder er slået fra, når "reducer bevægelse" er til ----------
// store tal tæller op, første gang de ses. Tallet står i en kasse med fast bredde, så linjen ikke hopper.
const tael = el => {
  const tn = [...el.childNodes].find(n => n.nodeType === 3 && /\d/.test(n.data)); if (!tn) return;
  const m = tn.data.match(/\d[\d.]*/), maal = +m[0].replace(/\./g, ''), foer = tn.data.slice(0, m.index), efter = tn.data.slice(m.index + m[0].length);
  const k = document.createElement('span'); k.className = 'taeller'; k.textContent = m[0];
  tn.replaceWith(foer, k, efter);
  // kun et tal midt i en plakatlinje får fast bredde. Tal, der står alene, vokser mod højre, og en kasse ville få linjen til at knække
  if (el.matches('[data-tael]')) { k.classList.add('fast'); k.style.width = (k.getBoundingClientRect().width / parseFloat(getComputedStyle(k).fontSize) + .02) + 'em'; }
  const skriv = n => k.textContent = Math.round(n).toLocaleString('da-DK');
  skriv(0); el.classList.add('klar');
  new IntersectionObserver((l, o) => { if (!l[0].isIntersecting) return; o.disconnect();
    const t0 = performance.now(), trin = t => { const p = Math.min(1, (t - t0) / 1200); skriv(maal * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(trin); else k.textContent = m[0]; };
    requestAnimationFrame(trin); }, { threshold: .6 }).observe(el);
};
if (!rolig) $$('[data-tael], .tal strong, .talkort strong').forEach(tael); else $$('[data-tael]').forEach(x => x.classList.add('klar'));

// afsnit og rækker kommer roligt ind, første gang de ses. Det, der allerede står på skærmen, når siden åbner, røres ikke.
if (!rolig && 'IntersectionObserver' in window) {
  const INDV = '.sek h2, .pvaeg > li, .rt, .rg > i, .sek .led, .sek .valg, .fliser > li, .koekort > li, .ikonrk > li, .tal > li, .talkort > li, .billetliste > li, .snor > li, .billetten, .logovaeg > li, .trin > li, .emne, .egrp, .prisliste > li, .faarliste > li, .pakken > li, .vaerdier > li, .pbilleder figure, .lydfilm, .billedpar img, .tavle tbody tr, .presseliste > li, .fejlveje > li, .citatvaeg > li, form.ark, .kunstner > .sange li, .bladre a, .bundgitter > *, .nyt';
  const el = $$(INDV).filter(x => !x.matches('.d.stor, h2.pl, .psc, .kap h2') && !x.closest('dialog, .forside-top, .top') && x.getBoundingClientRect().top > innerHeight * .92);
  el.forEach(x => x.classList.add('vent'));
  const o = new IntersectionObserver(l => {
    const ind = l.filter(e => e.isIntersecting).map(e => e.target).sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left);
    ind.forEach((x, i) => { o.unobserve(x); x.style.setProperty('--d', Math.min(i, 7) * 55 + 'ms'); x.classList.remove('vent'); x.classList.add('kom');
      x.addEventListener('animationend', () => { x.classList.remove('kom'); x.style.removeProperty('--d'); }, { once: true }); });
  }, { rootMargin: '0px 0px -7% 0px' });
  el.forEach(x => o.observe(x));
}

// ydelse: uendelige animationer (bølgernes drift, båndene) kører kun, mens de er i skærmen
if (!rolig && 'IntersectionObserver' in window) {
  const o = new IntersectionObserver(l => l.forEach(e => e.target.classList.toggle('ude', !e.isIntersecting)), { rootMargin: '120px 0px' });
  $$('.boelge, .spor, .lbane, .citatvaeg, .soe, .trin').forEach(x => { x.classList.add('ude'); o.observe(x); });
}

// bevægelse, der følger rullet: browsere med scroll-drevne animationer klarer det i CSS. De andre får samme tal (--p, 0 til 1) herfra.
const RUL = '.boelge, .mfoto img';
if (!rolig && !(window.CSS && CSS.supports('animation-timeline: view()'))) {
  H.classList.add('rul-js'); const set = new Set(); let venter = false;
  const o = new IntersectionObserver(l => l.forEach(e => e.isIntersecting ? set.add(e.target) : set.delete(e.target)), { rootMargin: '80px 0px' });
  $$(RUL).forEach(x => o.observe(x));
  const ft = $('.forside-top');
  const regn = () => { venter = false; const h = innerHeight;
    set.forEach(x => { const r = x.getBoundingClientRect(); x.style.setProperty('--p', Math.max(0, Math.min(1, (h - r.top) / (h + r.height))).toFixed(4)); });
    if (ft) ft.style.setProperty('--p', Math.min(1, scrollY / h).toFixed(4)); };
  addEventListener('scroll', () => { if (!venter) { venter = true; requestAnimationFrame(regn); } }, { passive: true });
  addEventListener('resize', regn); setTimeout(regn, 60);
}

// Støt festivalen: øllet i bogstaverne vipper en anelse med musen og med rullet (en fjeder, så det skvulper og falder til ro)
{ const oel = $('.oel'), vip = oel && $('.oelvip', oel);
  if (oel && !rolig) { let maal = 0, x = 0, v = 0, id = 0, sidst = 0, ry = scrollY;
    const trin = t => { const dt = Math.min(.034, (t - sidst) / 1000 || .016); sidst = t; v += (-121 * (x - maal) - 7 * v) * dt; x += v * dt;
      vip.style.setProperty('--vip', x.toFixed(3)); id = Math.abs(x - maal) + Math.abs(v) > .01 ? requestAnimationFrame(trin) : 0; };
    const vaek = () => { if (!id) { sidst = performance.now(); id = requestAnimationFrame(trin); } };
    const sek = oel.closest('.sek');
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) { sek.addEventListener('pointermove', e => { maal = (e.clientX / innerWidth - .5) * -3.2; vaek(); }, { passive: true }); sek.addEventListener('pointerleave', () => { maal = 0; vaek(); }); }
    addEventListener('scroll', () => { const d = scrollY - ry; ry = scrollY; if (scrollY < innerHeight * 1.2) { v += Math.max(-9, Math.min(9, d * .09)); vaek(); } }, { passive: true });
    setTimeout(() => { v += 7; vaek(); }, 2700);          // når glasset er fyldt, skvulper det én gang
    new IntersectionObserver(l => oel.classList.toggle('ude', !l[0].isIntersecting)).observe(oel); } }

// logoets bølge under et ord tegner sig selv, første gang ordet ses
{ const bu = $$('.bu'); if (rolig || !('IntersectionObserver' in window)) bu.forEach(x => x.classList.add('tegnet'));
  else { const o = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('tegnet'); o.unobserve(e.target); } }), { threshold: .9 }); bu.forEach(x => o.observe(x)); } }

// musen over et kort: ikonet vipper én gang (på touch sker det ved tryk)
if (!rolig) document.addEventListener('pointerdown', e => { const k = e.target.closest('.flise, .billet, .knap, .rundknap, .logovaeg a, .blok a, .pveje a, .mfoto, .emnenav a'); if (!k) return;
  k.classList.remove('tryk'); k.offsetWidth; k.classList.add('tryk'); setTimeout(() => k.classList.remove('tryk'), 450); }, { passive: true });

// programmet: tidsplan med fælles tidsakse. På festivaldagen (dansk tid) står en linje ved klokkeslættet på tværs af begge scener,
// det, der spiller, er fremhævet med fremdrift, "Næste" er mærket, og det spillede tones ned. I demoen kan uret sættes (eller ?kl=17.45).
const plan = $('.plan');
if (plan) {
  const par = new URLSearchParams(location.search), t0 = +plan.dataset.start, t1 = +plan.dataset.slut, nuEl = $('.plan-nu', plan), ps = $('.pstatus'), psStart = ps ? ps.innerHTML : '';
  const min = t => { const [h, m] = String(t).split('.').map(Number); return (h + (h < 6 ? 24 : 0)) * 60 + (m || 0); };
  const klok = n => String(Math.floor(n / 60) % 24).padStart(2, '0') + '.' + String(Math.round(n % 60)).padStart(2, '0');
  const B = $$('.blok', plan).map(li => ({ li, s: +li.dataset.start, e: +li.dataset.slut, navn: $('strong', li).textContent.replace(/\s+/g, ' ').trim(), scene: li.parentElement.getAttribute('aria-label'), st: $('.b-status', li), s0: +li.dataset.start, l: +li.dataset.slut - +li.dataset.start })).sort((a, b) => a.s - b.s);
  const akse = $$('.plan-akse li', plan).map(li => ({ li, m: +getComputedStyle(li).getPropertyValue('--m') }));
  // minutter siden midnat på festivaldagen, eller null, når det ikke er festivaldag
  const rigtig = () => { const f = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Copenhagen', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    const g = n => f.find(x => x.type === n).value, dato = `${g('year')}-${g('month')}-${g('day')}`, h = +g('hour') % 24, m = +g('minute');
    const efter = new Date(Date.parse(plan.dataset.dato + 'T12:00:00Z') + 864e5).toISOString().slice(0, 10);
    return dato === plan.dataset.dato && h >= 6 ? h * 60 + m : dato === efter && h < 6 ? (h + 24) * 60 + m : null; };
  const esc = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  let sim = par.get('kl') ? min(par.get('kl')) : null;
  const plantid = (k, e) => window.TSD ? min(TSD.tid(k)) : e;
  const tegn = rul => {
    const nu = sim != null ? sim : rigtig(), aab = plantid('aabner', t0), luk = plantid('lukker', t1);
    if (ps) ps.classList.toggle('live', nu != null);
    B.forEach(b => { b.li.classList.remove('nu', 'naeste', 'forbi'); b.li.style.removeProperty('--kp'); b.st.textContent = b.aflyst ? 'Aflyst' : b.ny ? 'Ny tid' : ''; });
    if (nu == null) { plan.classList.remove('live'); nuEl.hidden = true; akse.forEach(a => a.li.classList.remove('skjul')); if (ps) ps.innerHTML = psStart; return; }
    plan.classList.add('live');
    const spiller = B.filter(b => !b.aflyst && nu >= b.s && nu < b.e), naeste = B.find(b => !b.aflyst && b.s > nu);
    B.forEach(b => { if (b.aflyst) return; if (nu >= b.e) b.li.classList.add('forbi');
      else if (nu >= b.s) { b.li.classList.add('nu'); b.li.style.setProperty('--kp', ((nu - b.s) / (b.e - b.s)).toFixed(4)); b.st.textContent = 'Spiller nu'; }
      else if (b === naeste) { b.li.classList.add('naeste'); const om = b.s - nu; b.st.textContent = b.ny ? (om < 60 ? `Ny tid, om ${om} min` : 'Ny tid') : om < 60 ? `Næste, om ${om} min` : 'Næste'; } });
    const paa = nu >= t0 && nu <= t1; nuEl.hidden = !paa;
    if (paa) { nuEl.style.setProperty('--m', nu - t0); $('time', nuEl).textContent = klok(nu); nuEl.classList.toggle('nat', nu >= +plan.dataset.nat); }
    akse.forEach(a => a.li.classList.toggle('skjul', paa && Math.abs(a.m - (nu - t0)) < 15));
    if (ps) { let h = `<p class="ps-dato">${$('.ps-dato', ps).innerHTML.replace(/[^>]*$/, '')}Lørdag kl. ${klok(nu)}</p>`;
      spiller.forEach(b => h += `<p class="ps-linje nu"><span>Spiller nu</span><strong>${esc(b.navn)}</strong><small>${esc(b.scene)}, til kl. ${klok(b.e)}</small></p>`);
      if (!spiller.length && nu < aab) h += `<p class="ps-linje"><span>Pladsen åbner</span><strong>Kl. ${klok(aab)}</strong></p>`;
      else if (naeste && !B.some(b => !b.aflyst && b.s <= nu)) h += `<p class="ps-linje"><span>Pladsen er åben</span><strong>Til kl. ${klok(luk)}</strong></p>`;
      if (!spiller.length && nu >= luk) h += `<p class="ps-linje"><span>Pladsen er lukket</span><strong>Kl. ${klok(luk)}</strong></p>`;
      if (naeste) h += `<p class="ps-linje"><span>Næste</span><strong>${esc(naeste.navn)}</strong><small>Kl. ${klok(naeste.s)} på ${esc(naeste.scene)}</small></p>`;
      ps.innerHTML = h + ($('.ps-demo', ps) || { outerHTML: '' }).outerHTML + '<p class="ps-valg"><a class="knap" href="#spilleplan">Se spilleplanen</a></p>'; }
    if (rul && paa) requestAnimationFrame(() => { const krop = $('.plan-krop', plan), y = krop.getBoundingClientRect().top + (nu - t0) * krop.offsetHeight / (t1 - t0);
      if (y < innerHeight * .34 || y > innerHeight * .8) rulTil(scrollY + y - innerHeight * .55); });
  };
  // festivalens egne rettelser (drift.js): blokken flytter sig til sin nye tid, og en aflyst koncert streges ud
  const baandet = m => 'm' + (m >= 705 ? 4 : m >= 465 ? 3 : m >= 240 ? 2 : 1);
  if (window.TSD) TSD.lyt(d => { B.forEach(b => { const ny = d.nyTid[b.li.dataset.slug]; b.ny = !!ny; b.aflyst = d.aflyst.includes(b.li.dataset.slug); b.s = ny ? min(ny) : b.s0; b.e = b.s + b.l;
      b.li.style.setProperty('--m', b.s - t0); b.li.classList.remove('m1', 'm2', 'm3', 'm4'); b.li.classList.add(baandet(b.s - t0)); b.li.classList.toggle('nytid', b.ny && !b.aflyst); b.li.classList.toggle('aflyst', b.aflyst);
      const t = $$('.b-tid time', b.li); t[0].textContent = klok(b.s); t[1].textContent = klok(b.e); });
    [['aabner', '.aabner'], ['bus', '.bussen'], ['lukker', '.lukker']].forEach(([k, q]) => $('.plan-maerke' + q, plan)?.style.setProperty('--m', Math.max(0, Math.min(t1, min(TSD.tid(k, d))) - t0)));
    B.sort((a, b) => a.s - b.s); tegn(false); });
  // demo-uret: træk solen hen over dagen, så går planen med. Krydset slår uret fra igen
  const ur = $('.demour', plan), skyd = ur && $('input', ur), vis = ur && $('output', ur), sluk = ur && $('button', ur);
  const stil = () => { if (!ur) return; vis.textContent = sim == null ? 'Træk' : klok(sim); sluk.hidden = sim == null; skyd.setAttribute('aria-valuetext', sim == null ? 'uret er slået fra' : 'kl. ' + klok(sim)); if (sim != null) skyd.value = sim; };
  const adr = () => { if (sim != null) par.set('kl', klok(sim)); else par.delete('kl'); const q = par.toString(); history.replaceState(history.state, '', location.pathname + (q ? '?' + q : '') + location.hash); };
  // uret dukker først op, når spilleplanen fylder skærmen: før det dækkede det scenernes navne
  if (ur) new IntersectionObserver(l => ur.classList.toggle('gemt', !l[0].isIntersecting), { rootMargin: '-34% 0px -42% 0px' }).observe($('.plan-krop', plan));
  if (ur) { stil(); ur.addEventListener('submit', e => e.preventDefault()); let vent = 0;
    skyd.addEventListener('input', () => { sim = +skyd.value; plan.classList.add('trak'); stil(); if (!vent) vent = requestAnimationFrame(() => { vent = 0; tegn(false); foelg(); window.TSD?.saetKl(sim); }); });
    skyd.addEventListener('change', () => { plan.classList.remove('trak'); adr(); });
    sluk.addEventListener('click', () => { sim = null; skyd.value = skyd.min; stil(); adr(); tegn(false); window.TSD?.saetKl(null); skyd.focus({ preventScroll: true }); }); }
  // mens der trækkes, ruller siden med, så linjen bliver midt på skærmen
  const foelg = () => { const k = $('.plan-krop', plan), r = k.getBoundingClientRect(), y = r.top + (Math.max(t0, Math.min(t1, sim)) - t0) * r.height / (t1 - t0); scrollTo({ top: scrollY + y - innerHeight * .46, behavior: 'instant' }); };
  { const bs = $('.plan-bus', plan); if (bs) { const o = new IntersectionObserver(l => { if (l[0].isIntersecting) { bs.classList.add('ind'); o.disconnect(); } }, { rootMargin: '0px 0px -12% 0px' }); o.observe($('.bussen > span', plan)); } }
  $$('.plan-himmel > *', plan).forEach(x => new IntersectionObserver(l => x.classList.toggle('ude', !l[0].isIntersecting)).observe(x));
  const foerste = () => tegn(sim != null && location.hash === '#spilleplan');
  if (document.readyState === 'complete') foerste(); else addEventListener('load', foerste, { once: true });
  setInterval(() => { if (sim == null) tegn(false); }, 30000);
}

// Bunden: når siden er rullet helt ned, må bundens bølgekant ikke stå lige under topbjælkens bølge.
// To bølger i samme farve, der næsten rører hinanden, efterlader creme "linser" imellem sig. Står kanten dér,
// gøres bunden de få px højere, der skal til, så kanten er rullet op bag bjælken. Uden denne fil står bunden som den er.
const bund = $('footer.bund'), bjaelke = $('.hoved');
if (bund && bjaelke) {
  let vent = 0;
  const fri = () => { vent = 0; bund.style.minHeight = '';
    const hh = bjaelke.getBoundingClientRect().height, hvil = bund.getBoundingClientRect().top + scrollY - (H.scrollHeight - innerHeight) - hh;
    if (hvil > -4 && hvil < 72) bund.style.minHeight = Math.ceil(bund.offsetHeight + hvil + 4) + 'px'; };
  const snart = () => { if (!vent) vent = requestAnimationFrame(fri); };
  fri(); addEventListener('resize', snart); addEventListener('load', snart, { once: true }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(snart);
}

// Topbjælkens bølge og en flade i bjælkens egen farve: to bølgekanter i samme farve, der krydser hinanden, efterlader creme "linser" imellem sig.
// Nærmer en bordeaux flade sig nedefra, trækker bjælkens bølge sig derfor ind (--bk fra 1 til 0), og den vokser ud igen, når fladen er passeret.
// Fladernes pladser læses kun ved indlæsning og når siden ændrer højde; under rul regnes der kun på tal.
if (bjaelke) {
  const fast = matchMedia('(min-width:701px)'); let fl = [], bh = 24, hh = 0, sidst = -1, vent2 = 0;
  const regn2 = () => { vent2 = 0; let f = 0;
    if (fast.matches) { const kant = scrollY + hh, tip = kant + bh * .55, R = bh * 1.6;   // ind: færdig, når fladens bølgetoppe når bjælkens bølgespidser. Ud: først når næste flades bølge er rullet helt ind under bjælken
      for (const x of fl) f = Math.max(f, Math.max(0, Math.min(1, (tip + R - x.a) / R)) * (1 - Math.max(0, Math.min(1, (kant - x.b) / bh)))); }
    const k = +(1 - f).toFixed(3); if (k !== sidst) { sidst = k; bjaelke.style.setProperty('--bk', k); } };
  const maal = () => { const farve = getComputedStyle(bjaelke).backgroundColor, top = e => e.getBoundingClientRect().top + scrollY, toppe = e => top(e) - (e.matches('.boelge') ? bh : 0);
    hh = bjaelke.offsetHeight;
    const alle = $$('main > section, main > nav, main > div, footer.bund').filter(e => e.offsetHeight > 30);
    fl = alle.map((e, i) => ({ e, n: alle[i + 1] })).filter(x => getComputedStyle(x.e).backgroundColor === farve && !x.e.querySelector(':scope > .filmbag'))   // en flade med film eller billede som bund er ikke bordeaux at se på
      .map(({ e, n }) => { const bund_ = e.getBoundingClientRect().bottom + scrollY; return { a: toppe(e), b: n ? Math.max(top(n), toppe(e) + 1) : bund_ + 9999 }; });
    sidst = -1; regn2(); };
  const laes = () => { bh = parseFloat(getComputedStyle(bjaelke, '::after').height) / .55 || bh; maal(); };   // bjælkens bølge er 0,55 gange sidens bølgehøjde
  laes(); addEventListener('scroll', () => { if (!vent2) vent2 = requestAnimationFrame(regn2); }, { passive: true });
  if (window.ResizeObserver) new ResizeObserver(laes).observe(document.body); else addEventListener('resize', laes);
  fast.addEventListener('change', laes);
}
})();
