// Forsiden følger året af sig selv: salg, ugen før, festivaldagen, dagen efter og navnene, der bliver sluppet ét ad gangen.
// Datoen styrer. Til demoen kan den sættes: ?fase=ugen|dagen|efter|navne og ?kl=19.10
(() => {
const T = window.TS, par = new URLSearchParams(location.search), DAG = 864e5, D = window.TSD, sted = document.querySelector('.forside-top .sp'); if (!T || !D || !sted) return;
const min = t => { const [h, m] = t.split('.').map(Number); return (h + (h < 6 ? 24 : 0)) * 60 + (m || 0); }, kl = n => String(Math.floor(n / 60) % 24).padStart(2, '0') + '.' + String(n % 60).padStart(2, '0');
const start = D.ved(360), slut = D.ved(min(D.tid('lukker')) + 60), nu = D.nu();
const fase = par.get('fase') || (par.get('kl') ? 'dagen' : nu >= slut ? 'efter' : nu >= start ? 'dagen' : nu >= start - 7 * DAG ? 'ugen' : 'salg'); if (!['ugen', 'dagen', 'efter', 'navne'].includes(fase)) return;
const lav = (t, k, tekst) => { const e = document.createElement(t); if (k) e.className = k; if (tekst != null) e.textContent = tekst; return e; };
const ik = p => `<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const UR = ik('<circle cx="16" cy="16" r="11.500"/><path d="M16 9.500V16l4.500 3"/>'), KORT = ik('<rect x="4" y="7.500" width="24" height="17" rx="2.500"/><path d="M4 13.500h24"/>'), BUS = ik('<path d="M5 22V9.500A2.500 2.500 0 017.500 7h14a2.500 2.500 0 012.400 1.800L27 17v5zM5 16h21"/><circle cx="10" cy="24" r="2.400"/><circle cx="21.500" cy="24" r="2.400"/>');
document.documentElement.classList.add('fase-' + fase); [...sted.children].forEach(x => x.classList.add('fgem')); const F = lav('div', 'fase'); sted.prepend(F);
const linjer = []; const linje = (tekst, maks) => { const s = lav('span', 'fl' + (/[ÅÄÖÉ]/.test(tekst.toUpperCase()) ? ' aa' : ''), tekst); linjer.push([s, maks]); return s; };
const saet = () => { const W = F.clientWidth, h = innerHeight; linjer.forEach(([s, m]) => TSD.fit(s, Math.min(W, h * 1.35), m(W, h))); };
const knapper = (...l) => { const p = lav('p', 'valg'); l.forEach(([t, h], i) => { const a = lav('a', i ? 'tekstlink' : 'knap stor', t); a.href = h; a.style.display = 'inline-flex'; p.append(a); }); F.append(p); };
const liste = l => { const u = lav('ul', 'f-liste'); l.forEach(([i, t]) => { const li = lav('li'); li.innerHTML = i; li.append(lav('span', '', t)); u.append(li); }); F.append(u); };

if (fase === 'ugen') { const dage = par.get('fase') ? 3 : Math.max(1, Math.ceil((start - nu) / DAG));
  F.append(lav('p', 'f-over', T.dato), linje(dage === 1 ? 'Vi ses' : 'Om ' + dage, (W, h) => h * .26), linje(dage === 1 ? 'i morgen' : 'dage', (W, h) => h * .26));
  liste([[UR, `Pladsen åbner kl. ${TSD.tid('aabner')}`], [KORT, 'Kort og Apple Pay, ingen kontanter'], [BUS, `Bus hjem kl. ${TSD.tid('bus')}`]]); knapper(['Alt det praktiske', 'praktisk.html'], ['Se programmet', 'program.html']); }

if (fase === 'dagen') { const f0 = par.get('kl') ? min(par.get('kl')) : null;
  const klok = () => { if (f0 != null) return f0; const p = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Copenhagen', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()).replace(':', '.'); return min(p); };
  const tegn = d => { F.replaceChildren(); linjer.length = 0; const m = klok(), aab = TSD.tid('aabner', d), P = T.navne.filter(n => !d.aflyst.includes(n.slug)).map(n => { const s = min(d.nyTid[n.slug] || n.tid); return { ...n, s, e: s + n.min, ny: !!d.nyTid[n.slug] }; }).sort((a, b) => a.s - b.s);
    const spiller = P.filter(n => m >= n.s && m < n.e), naeste = P.find(n => n.s > m); F.append(lav('p', 'f-over', `Lørdag kl. ${kl(m)}`));
    const akt = (n, mrk, lys, under, stor) => { const a = lav('a', 'f-akt'); a.href = n.slug + '.html'; a.append(lav('span', 'f-mrk' + (lys ? ' lys' : ''), mrk), linje(n.navn, (W, h) => h * stor), lav('small', '', under)); F.append(a); };
    spiller.forEach(n => akt(n, 'Spiller nu', false, `${n.scene}, til kl. ${kl(n.e)}`, spiller.length > 1 ? .13 : .2));
    if (m < min(aab)) { if (!spiller.length) F.append(linje('Vi åbner', (W, h) => h * .2), linje('kl. ' + aab, (W, h) => h * .2)); } else if (naeste && P[0] === naeste) F.append(linje('Vi har', (W, h) => h * .2), linje('åbent', (W, h) => h * .2));
    if (naeste) akt(naeste, naeste.ny ? 'Næste, ny tid' : 'Næste', true, `Kl. ${kl(naeste.s)} på ${naeste.scene}`, .1); else if (!spiller.length && m > min(aab)) F.append(linje('Tak for i aften', (W, h) => h * .2));
    knapper(['Se programmet', 'program.html' + (f0 != null ? '?kl=' + kl(f0) : '') + '#spilleplan'], ['Find vej på pladsen', 'praktisk.html#kort']); saet(); };
  TSD.skjul = ['aaben', 'tak']; TSD.meld(); TSD.lyt(tegn); if (f0 == null) setInterval(() => tegn(TSD.d), 60000); }

if (fase === 'efter') { F.append(linje('Tak', (W, h) => h * .34), linje('for i år', (W, h) => h * .24), lav('p', 'f-led', 'Filmen fra dagen kommer her, så snart den er klippet. Overskuddet går til lokale foreninger.')); knapper(['Søg støtte til din forening', 'udlodning.html'], ['Se billeder og film', '#efterfilm']); }

// Navnene slippes ét ad gangen. I demoen starter nedtællingen, når præsentationen kalder tsSlip(). På den rigtige side styrer datoen.
if (fase === 'navne') { let n = 2, ur = 0; const over = lav('p', 'f-over', 'Næste navn kommer om'), tal = lav('p', 'f-ur', '0:05'), ul = lav('ul', 'slip'); F.append(over, tal, ul);
  T.navne.slice(0, 7).forEach((x, i) => { const li = lav('li', i < n ? '' : 'dk'); li.append(linje(x.navn, (W, h) => Math.min(h * (W > 700 ? .06 : .072), W * .13))); ul.append(li); }); knapper(['Få besked på mail', '#nyhedsbrev']);
  const slip = () => { const li = ul.children[n], navn = T.navne[n]?.navn; if (!li) return; ul.querySelectorAll('.nyt').forEach(x => x.classList.remove('nyt', 'rives')); li.classList.add('rives'); n++; over.textContent = 'Nyt navn'; tal.textContent = 'Ude nu'; setTimeout(() => { li.classList.remove('dk'); li.classList.add('nyt'); }, 1000); };
  window.tsSlip = (sek = 5) => { clearInterval(ur); if (n >= 7) return; over.textContent = 'Næste navn kommer om'; let t = sek; tal.textContent = '0:' + String(t).padStart(2, '0'); ur = setInterval(() => { t--; tal.textContent = '0:' + String(Math.max(0, t)).padStart(2, '0'); if (t <= 0) { clearInterval(ur); slip(); } }, 1000); }; }
saet(); addEventListener('resize', saet); document.fonts?.ready.then(saet);
})();
