// Min plakat: gæstens egen plakat til en story (1080 x 1920). Tegnes i browseren, og intet sendes nogen steder hen.
// Alt indhold holdes 150 px fra siderne og 250 px fra top og bund, så telefonens egne knapper ikke dækker det.
(async () => {
const c = document.getElementById('mp-canvas'), f = document.getElementById('mp'); if (!c || !f || !window.TS) return;
const x = c.getContext('2d'), W = 1080, H = 1920, L = 150, B = 780, svar = document.querySelector('.mpsvar'), par = new URLSearchParams(location.search);
const FARVE = { dag: { bg: '#FDFBEF', t: '#560822', tr: '#F08D20', navn: '#560822', sol: '#F9BE74', v: ['#F9BE74', '#F08D20', '#560822'], bund: '#FDFBEF', logo: 'moerk' }, aften: { bg: '#F08D20', t: '#560822', tr: '#FDFBEF99', navn: '#FDFBEF', sol: '#F9BE74', v: ['#7D1634', '#560822', '#3B0416'], bund: '#FDFBEF', logo: 'hvid' }, nat: { bg: '#3B0416', t: '#FDFBEF', tr: '#F08D20', navn: '#F08D20', sol: '#FDE3B4', v: ['#560822', '#F9BE74', '#F08D20'], bund: '#3B0416', logo: 'hvid' } };
// skriften i faste bredder: canvas kan ikke selv vælge bredden på en variabel skrift i alle browsere
const ST = [150, 125, 100, 87.5, 75, 62.5]; await Promise.all(ST.map(s => new FontFace('GE' + String(s).replace('.', '_'), 'url(skrift/georama.woff2)', { weight: '900', stretch: s + '%' }).load().then(y => document.fonts.add(y)))); await document.fonts.load('800 40px Figtree');
const hentet = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = s; });
const [hvid, moerk, korn] = await Promise.all(['../faelles/img/logo/logo-hvid.svg', '../faelles/img/logo/logo-moerk.svg', 'img/korn.png'].map(hentet));
const skrift = (s, st) => x.font = `900 ${s}px GE${String(st).replace('.', '_')}`;
const passer = (t, w, h) => { let ud; for (const st of ST) { skrift(100, st); const s = w / x.measureText(t).width * 100; ud = [Math.min(s, h), st]; if (s >= h * .94) break; } return ud; };
const linje = (t, y, h, farve, tryk) => { t = t.toUpperCase(); const [s, st] = passer(t, B, h / .72); skrift(s, st); const kh = s * .715 + (/[ÅÄÖÉ]/.test(t) ? s * .17 : 0); x.fillStyle = tryk; x.fillText(t, L + s * .028, y + kh + s * .028); x.fillStyle = farve; x.fillText(t, L, y + kh); return y + kh; };
// ét langt navn deles over to eller tre linjer, så det fylder plakaten
const dele = t => { const o = t.split(/ |(?<=[a-z])(?=[A-Z])/); if (o.length < 2) return [t]; if (o.length === 2) return o; let bedst = null; for (let i = 1; i < o.length; i++) { const a = o.slice(0, i).join(' '), b = o.slice(i).join(' '), f = Math.max(a.length, b.length); if (!bedst || f < bedst[0]) bedst = [f, a, b]; } return bedst.slice(1); };
const boelge = (y, hoej, lang, skub, farve) => { x.fillStyle = farve; x.beginPath(); x.moveTo(-lang + skub, y); for (let a = -lang + skub; a < W + lang; a += lang) { x.bezierCurveTo(a + lang * .25, y, a + lang * .25, y - hoej, a + lang * .5, y - hoej); x.bezierCurveTo(a + lang * .75, y - hoej, a + lang * .75, y, a + lang, y); } x.lineTo(W + lang, H); x.lineTo(-lang, H); x.fill(); };
function tegn() { const v = new FormData(f), navne = v.getAll('navn').map(s => TS.navne.find(n => n.slug === s)), F = FARVE[v.get('tid') || 'aften'];
  x.fillStyle = F.bg; x.fillRect(0, 0, W, H); const nat = v.get('tid') === 'nat', sx = 815, sy = v.get('tid') === 'dag' ? 300 : nat ? 335 : 1490, r = nat ? 74 : v.get('tid') === 'dag' ? 64 : 112;
  if (nat) { x.fillStyle = '#F9BE74'; for (let i = 0; i < 46; i++) { const a = (i * 397) % W, b = (i * 251) % 1350; x.globalAlpha = .35 + (i % 5) * .13; x.beginPath(); x.arc(a, b, 2 + i % 3, 0, 7); x.fill(); } x.globalAlpha = 1; }
  x.fillStyle = F.sol; x.beginPath(); x.arc(sx, sy, r, 0, 7); x.fill(); if (!nat) { x.strokeStyle = F.sol; x.lineWidth = 13; x.lineCap = 'round'; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; x.beginPath(); x.moveTo(sx + Math.cos(a) * (r + 30), sy + Math.sin(a) * (r + 30)); x.lineTo(sx + Math.cos(a) * (r + 60), sy + Math.sin(a) * (r + 60)); x.stroke(); } }
  const lg = F.logo === 'moerk' ? moerk : hvid; if (lg) { const o = document.createElement('canvas'); o.width = 760; o.height = 270; const g = o.getContext('2d'); g.drawImage(lg, 0, 0, 760, 760 * 100 / 281); if (v.get('tid') === 'aften' || !v.get('tid')) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#560822'; g.fillRect(0, 0, 760, 270); } x.drawImage(o, L - 8, 262, 380, 135); }
  // JEG SKAL HØRE / navnene / PÅ TANGE SØ FESTIVAL 2027. Få navne bliver store, mange bliver mindre
  let y = 440; y = linje('Jeg skal', y, 118, F.t, F.tr) + 22; y = linje('høre', y, 150, F.t, F.tr) + 48;
  const n = navne.length, luft = 20, slut = 1335, plads = slut - y - 48 - 96 - (n > 0 ? luft * (n - 1) : 0), h = n ? Math.min(n === 1 ? 300 : 175, plads / n * .92) : 0;
  navne.forEach(k => { const ord = n === 1 && k.navn.length > 9 ? dele(k.navn) : [k.navn]; ord.forEach(o => { y = linje(o, y, ord.length > 1 ? Math.min(175, (plads - luft * ord.length) / ord.length) : h, F.navn, F.navn === '#FDFBEF' ? '#56082266' : '#0000') + luft; }); });
  y = linje('på Tange Sø', y + 28, 84, F.t, F.tr) + 18; linje('Festival 2027', y, 84, F.t, F.tr);
  boelge(1500, 46, 330, 90, F.v[0]); boelge(1542, 46, 330, -60, F.v[1]); boelge(1770, 46, 330, 120, F.v[2]);
  x.fillStyle = v.get('tid') === 'nat' || v.get('tid') === 'dag' ? '#560822' : '#FDFBEF'; x.font = '800 45px Figtree'; x.fillText(TS.dato, L, 1612); x.font = '900 45px Figtree'; x.fillText(TS.ig, L, 1676);
  if (korn) { x.globalAlpha = .1; x.fillStyle = x.createPattern(korn, 'repeat'); x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
  c.setAttribute('aria-label', `Din plakat: Jeg skal høre ${navne.map(n => n.navn).join(', ')} på Tange Sø Festival 2027`); }
if (par.get('tid')) f.tid.value = par.get('tid'); if (par.get('med')) f.querySelectorAll('[name=navn]').forEach(i => i.checked = par.get('med').split(',').includes(i.value));
f.addEventListener('input', e => { svar.textContent = ''; if (!f.querySelector('[name=navn]:checked')) e.target.checked = true; tegn(); }); f.addEventListener('submit', e => e.preventDefault()); tegn(); c.dataset.klar = 1;
const knap = document.getElementById('mp-del'), kanDele = navigator.canShare && matchMedia('(pointer:coarse)').matches; if (kanDele) knap.textContent = 'Del plakaten';
document.getElementById('mp-tag').onclick = async () => { try { await navigator.clipboard.writeText(TS.ig); svar.textContent = `${TS.ig} er kopieret. Sæt det ind i din story.`; } catch { svar.textContent = `Skriv ${TS.ig} i din story.`; } };
knap.addEventListener('click', () => c.toBlob(async b => { const fil = new File([b], 'tange-soe-festival-2027.png', { type: 'image/png' });
  if (kanDele && navigator.canShare({ files: [fil] })) { try { await navigator.share({ files: [fil] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = fil.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); svar.textContent = `Plakaten er hentet. Læg den i din story, og tag ${TS.ig}.`; }));
})();
