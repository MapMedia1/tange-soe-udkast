// <ts-kort>: midlertidigt kort over Ans og festivalpladsen. Tegnet af OpenStreetMap-data (kort.svg) med punkter fra punkter.json.
// Farver sættes udefra med --k-*-variabler. <ts-kort boelger>: bølger i søen. op="30": udsnittet Find vej rykkes 30 m mod nord. Et <svg slot="p-<punkt-id>"> inde i elementet bliver ikonet på punktet (sæt så --k-pd til ca. 40px). Zoom: knapper, knib, ctrl+rul. Træk flytter kortet, når der er zoomet ind.
const her=new URL('.',import.meta.url);
const css=`:host{display:block;position:relative;overflow:hidden;min-height:320px;background:var(--k-vand,#2f8f9d);border-radius:var(--k-radius,0);font:inherit;color:var(--k-panel-tekst,#1d2a2e);touch-action:pan-y;user-select:none;-webkit-user-select:none}
:host([zoomet]){touch-action:none;cursor:grab}
.lag,.pkt{position:absolute;left:0;top:0;transform-origin:0 0}
.glid .lag,.glid .pkt{transition:transform .7s cubic-bezier(.3,.7,.2,1),width .7s cubic-bezier(.3,.7,.2,1),height .7s cubic-bezier(.3,.7,.2,1)}
.glid .p{transition:left .7s cubic-bezier(.3,.7,.2,1),top .7s cubic-bezier(.3,.7,.2,1)}
svg{display:block;width:100%;height:100%}
.k-land{fill:var(--k-land,#f3efe4)}.k-vand{fill:var(--k-vand,#2f8f9d)}.k-skov{fill:var(--k-skov,#b9cf9b)}.k-graes,.k-bane{fill:var(--k-graes,#dbe6c0)}.k-strand{fill:var(--k-strand,#f0dfae)}.k-hus{fill:var(--k-hus,#cfc6b4)}
.k-vejstor{stroke:var(--k-vejstor,#F08D20);stroke-width:9;stroke-linecap:round;stroke-linejoin:round}.k-vejmellem{stroke:var(--k-vej,#fff);stroke-width:6;stroke-linecap:round;stroke-linejoin:round}.k-vejlille{stroke:var(--k-vej,#fff);stroke-width:3;stroke-linecap:round}.k-sti{stroke:var(--k-sti,#b39b6b);stroke-width:1.5;stroke-dasharray:4 3}.k-bro{stroke:var(--k-sti,#b39b6b);stroke-width:2.5}
.k-navn{font-family:var(--k-navnskrift,inherit);font-stretch:var(--k-navnbredde,normal);text-transform:var(--k-navncase,none);font-size:26px;font-weight:var(--k-navnvaegt,600);fill:var(--k-navn,#0009);paint-order:stroke}.k-navn-vand{translate:var(--k-vandflyt,none);font-size:44px;font-style:var(--k-vandstil,italic);fill:var(--k-navn-vand,#fffd)}.k-navn-vej{display:var(--k-vejnavnvis,inline);font-family:inherit;font-stretch:normal;text-transform:none;font-weight:var(--k-vejvaegt,600);font-size:15px}
.k-boelger{fill:url(#ts-boelge);stroke:var(--k-bred,none);stroke-width:var(--k-bredbredde,5);stroke-linejoin:round}.k-boelge{stroke:var(--k-boelge,#fff4);stroke-width:var(--k-boelgestreg,3);fill:none;stroke-linecap:round}.k-vand{stroke:var(--k-bred,none);stroke-width:var(--k-bredbredde,5);stroke-linejoin:round}.k-rute{stroke:var(--k-rute,none);stroke-width:4;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:.1 8.5}
.p{--d:var(--k-pd,28px);position:absolute;left:0;top:0;border:0;padding:0;background:none;font:inherit;cursor:pointer;display:flex;align-items:center;gap:.4em;transform:translate(calc(var(--d)/-2),calc(var(--d)/-2));color:var(--k-panel-tekst,#1d2a2e);transition:opacity .3s}
.p[hidden]{display:none}
.p::before{content:'';position:absolute;left:-8px;top:-8px;width:44px;height:44px}
.p.v{flex-direction:row-reverse;transform:translate(calc(-100% + var(--d)/2),calc(var(--d)/-2))}
.p.u{flex-direction:column;gap:.25em;transform:translate(-50%,calc(var(--d)/-2))}
.p.u::before{left:50%;margin-left:-22px}.p.v::before{left:auto;right:-8px}
.p i{width:var(--d);height:var(--d);display:grid;place-items:center;color:var(--k-ikon,#fff);flex:none;border-radius:50%;background:var(--k-punkt,#F08D20);border:3px solid var(--k-punkt-kant,#fff);box-shadow:0 2px 8px #0005;box-sizing:border-box;transition:transform .25s}
.p.stor i{width:calc(var(--d) + 8px);height:calc(var(--d) + 8px);margin:-4px}
::slotted(svg){width:62%;height:62%;display:block;pointer-events:none}
.p span{background:var(--k-panel,#fff);padding:.25em .7em;border-radius:99px;font-size:.82rem;font-weight:600;white-space:nowrap;box-shadow:0 2px 8px #0003}
.p:hover i,.p:focus-visible i,.p[aria-pressed=true] i{transform:scale(1.25)}
.p:focus-visible{outline:none}.p:focus-visible span{outline:2px solid var(--k-punkt,#F08D20);outline-offset:2px}
.p[aria-pressed=true]{z-index:2}
.kn{position:absolute;right:12px;top:12px;display:flex;flex-direction:column;gap:6px;z-index:3}
.kn button,.skift button{font:inherit;border:0;cursor:pointer;background:var(--k-panel,#fff);color:var(--k-panel-tekst,#1d2a2e);box-shadow:0 2px 8px #0003}
.kn button{width:44px;height:44px;border-radius:50%;font-size:1.4rem;line-height:1}
.skift{position:absolute;left:12px;top:12px;display:flex;z-index:3;border-radius:99px;overflow:hidden;box-shadow:0 2px 8px #0003}
.skift button{padding:.7em 1.1em;font-weight:600;font-size:.9rem;box-shadow:none;min-height:44px}
.skift button[aria-pressed=true]{background:var(--k-punkt,#F08D20);color:var(--k-punkt-tekst,#fff)}
.panel{position:absolute;left:12px;right:12px;bottom:12px;max-width:26rem;z-index:4;background:var(--k-panel,#fff);padding:1rem 3rem 1rem 1.1rem;border-radius:var(--k-panel-radius,14px);box-shadow:0 6px 24px #0004;user-select:text;-webkit-user-select:text}
.panel[hidden]{display:none}
.panel small[hidden]{display:none}
.panel h3{margin:0 0 .25em;font-size:1.1rem}.panel p{margin:0;font-size:.92rem;line-height:1.45}.panel small{display:block;margin-top:.4em;opacity:.7;font-size:.78rem}
.panel a{display:inline-block;margin-top:.6em;font-weight:600;color:inherit}
.panel .luk{position:absolute;right:4px;top:4px;width:44px;height:44px;border:0;background:none;font-size:1.4rem;cursor:pointer;color:inherit}
.kredit{position:absolute;right:8px;bottom:4px;font-size:.65rem;opacity:.7;z-index:1;color:var(--k-kredit,#000)}
button:focus-visible{outline:2px solid var(--k-punkt,#F08D20);outline-offset:2px}
@media (max-width:520px){.p span{font-size:.72rem;padding:.2em .55em}.panel{bottom:22px}}
@media (prefers-reduced-motion:reduce){.glid .lag,.glid .pkt,.p i{transition:none}}`;
class TsKort extends HTMLElement{
  async connectedCallback(){
    if(this.klar)return;this.klar=1;
    const r=this.attachShadow({mode:'open'});
    let svg,d;
    try{[svg,d]=await Promise.all([fetch(new URL('kort.svg',her)).then(x=>x.text()),fetch(new URL('punkter.json',her)).then(x=>x.json())])}catch(e){r.innerHTML='<p style="padding:1rem">Kortet kunne ikke hentes.</p>';return}
    this.d=d;[, ,this.BW,this.BH]=d.viewBox;
    r.innerHTML=`<style>${css}</style><div class="v glid"><div class="lag">${svg}</div><div class="pkt"></div></div>
<div class="skift" role="group" aria-label="Vælg udsnit"><button data-u="by" aria-pressed="true">Find vej</button><button data-u="plads" aria-pressed="false">Pladsen</button></div>
<div class="kn"><button data-z="1.6" aria-label="Zoom ind">+</button><button data-z="0.625" aria-label="Zoom ud">−</button></div>
<div class="panel" hidden aria-live="polite"><button class="luk" aria-label="Luk">×</button><h3></h3><p></p><small hidden>Omtrentlig placering. Rettes efter årets pladstegning.</small><a target="_blank" rel="noopener">Rutevejledning</a></div>
<div class="kredit">${d.kredit}</div>`;
    if(this.hasAttribute('boelger')){const o=r.querySelector('.k-vand'),b=o.cloneNode();b.setAttribute('class','k-boelger');o.after(b);
      o.insertAdjacentHTML('beforebegin','<defs><pattern id="ts-boelge" width="48" height="52" patternUnits="userSpaceOnUse"><path class="k-boelge" d="M-24 15c12 0 12-7 24-7s12 7 24 7 12-7 24-7 12 7 24 7M-48 41c12 0 12-7 24-7s12 7 24 7 12-7 24-7 12 7 24 7 12-7 24-7"/></pattern></defs>')}
    this.lag=r.querySelector('.lag');this.pk=r.querySelector('.pkt');this.v=r.querySelector('.v');this.panel=r.querySelector('.panel');
    this.knap=d.punkter.map(p=>{const b=document.createElement('button');b.className='p'+(p.vigtig?' stor':'')+(p.lab==='u'?' u':'');b.setAttribute('aria-pressed','false');b.innerHTML=`<i><slot name="p-${p.id}"></slot></i><span>${p.navn}</span>`;b.addEventListener('click',()=>this.vaelg(p));this.pk.append(b);return b});
    this.s=1;this.x=0;this.y=0;
    r.querySelectorAll('[data-z]').forEach(b=>b.addEventListener('click',()=>this.zoom(+b.dataset.z)));
    r.querySelectorAll('[data-u]').forEach(b=>b.addEventListener('click',()=>this.udsnit(b.dataset.u)));
    r.querySelector('.luk').addEventListener('click',()=>this.vaelg(null));
    this.addEventListener('keydown',e=>{if(e.key==='Escape')this.vaelg(null)});this.traek();new ResizeObserver(()=>this.maal(true)).observe(this);this.maal(true);
    if(this.getAttribute('start')==='plads')this.udsnit('plads');
  }
  maal(spring){const b=this.getBoundingClientRect();this.cw=b.width;this.ch=b.height;this.b=Math.max(this.cw/this.BW,this.ch/this.BH);
    if(this.midt==null){this.midt=this.hjem()}this.saet(this.s,this.midt[0],this.midt[1],!spring)}
  // sæt zoom s med verdenspunktet (wx,wy) midt i billedet
  saet(s,wx,wy,glid=true){s=Math.min(9,Math.max(1,s));const k=this.b*s;let x=this.cw/2-wx*k,y=this.ch/2-wy*k;this.flyt(s,x,y,glid)}
  flyt(s,x,y,glid){const k=this.b*s;x=Math.min(0,Math.max(this.cw-this.BW*k,x));y=Math.min(0,Math.max(this.ch-this.BH*k,y));this.s=s;this.x=x;this.y=y;this.midt=[(this.cw/2-x)/k,(this.ch/2-y)/k];
    this.v.classList.toggle('glid',!!glid);this.lag.style.width=this.BW*k+'px';this.lag.style.height=this.BH*k+'px';this.lag.style.transform=`translate(${x}px,${y}px)`;this.pk.style.transform=`translate(${x}px,${y}px)`;
    const inde=s>=2.4;this.d.punkter.forEach((p,i)=>{const b=this.knap[i];b.style.left=p.x*k+'px';b.style.top=p.y*k+'px';if(p.lab!=='u')b.classList.toggle('v',x+p.x*k>this.cw*.62);b.hidden=(p.vis==='inde'&&!inde)||(p.vis==='ude'&&inde)});
    this.toggleAttribute('zoomet',s>1.01);
    this.shadowRoot.querySelectorAll('[data-u]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.u==='plads')===inde)))}
  zoom(f){this.saet(this.s*f,this.midt[0],this.midt[1])}
  udsnit(u){if(u==='plads'){const[x1,y1,x2,y2]=this.cw<560?this.d.udsnit.plads_smal:this.d.udsnit.plads;const s=Math.min(this.cw/((x2-x1)*this.b),this.ch/((y2-y1)*this.b));this.saet(Math.max(2.6,s),(x1+x2)/2,(y1+y2)/2)}else this.saet(1,...this.hjem());this.vaelg(null)}
  hjem(){const q=this.d.punkter.filter(p=>p.vis!=='inde'),xs=q.map(p=>p.x),ys=q.map(p=>p.y);return[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2-(+this.getAttribute('op')||0)]}
  vaelg(p){this.knap.forEach((b,i)=>b.setAttribute('aria-pressed',String(this.d.punkter[i]===p)));
    if(!p){this.panel.hidden=true;return}
    if(p.id==='plads'){this.udsnit('plads');return}
    const q=this.panel;q.querySelector('h3').textContent=p.navn;q.querySelector('p').textContent=p.tekst;q.querySelector('small').hidden=!p.ca;q.querySelector('a').href=`https://www.google.com/maps/dir/?api=1&destination=${p.ll[0]},${p.ll[1]}`;q.hidden=false;
    if(p.vis==='inde'||this.s>=2.4){const z=Math.max(this.s,2.6);this.saet(z,p.x,p.y+(this.cw<560?this.ch*.16/(this.b*z):0))}
    // på en smal skærm fylder tekstruden bunden af kortet: ligger nålen bag den, rykkes kortet op (og lidt tættere på), så nålen står fri over ruden
    else if(this.cw<560){const fri=q.offsetTop,ny=Math.max(64,fri*.62);if(this.y+p.y*this.b*this.s>fri-34){const z=Math.min(2.3,Math.max(this.s,(this.ch-ny)/(this.BH-p.y)/this.b));this.saet(z,p.x,p.y+(this.ch/2-ny)/(this.b*z))}}
    this.dispatchEvent(new CustomEvent('punkt',{detail:p}))}
  vis(id){const p=this.d&&this.d.punkter.find(x=>x.id===id);if(p){if(p.vis==='inde')this.udsnit('plads');this.vaelg(p)}}
  traek(){const pe=new Map();let start=null;const v=this;
    const afst=()=>{const[a,b]=[...pe.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
    const mid=()=>{const a=[...pe.values()];const r=v.getBoundingClientRect();return[a.reduce((s,p)=>s+p.x,0)/a.length-r.left,a.reduce((s,p)=>s+p.y,0)/a.length-r.top]};
    const ny=()=>{start={s:v.s,x:v.x,y:v.y,m:mid(),d:pe.size>1?afst():0}};
    this.addEventListener('pointerdown',e=>{if(e.composedPath().some(n=>n.tagName==='BUTTON'||n.tagName==='A'||(n.classList&&n.classList.contains('panel'))))return;pe.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pe.size>1||v.s>1.01){try{v.setPointerCapture(e.pointerId)}catch(_){}}ny()});
    this.addEventListener('pointermove',e=>{if(!pe.has(e.pointerId))return;pe.set(e.pointerId,{x:e.clientX,y:e.clientY});if(!start)return;const m=mid();
      if(pe.size>1){const s=Math.min(9,Math.max(1,start.s*afst()/start.d));const f=s/start.s;v.flyt(s,m[0]-(start.m[0]-start.x)*f,m[1]-(start.m[1]-start.y)*f,false)}
      else if(v.s>1.01)v.flyt(v.s,start.x+m[0]-start.m[0],start.y+m[1]-start.m[1],false)});
    const slip=e=>{pe.delete(e.pointerId);if(pe.size)ny();else start=null};
    this.addEventListener('pointerup',slip);this.addEventListener('pointercancel',slip);
    this.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();const r=v.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top;const s=Math.min(9,Math.max(1,v.s*Math.exp(-e.deltaY*.01)));const f=s/v.s;v.flyt(s,mx-(mx-v.x)*f,my-(my-v.y)*f,false)},{passive:false})}
}
customElements.define('ts-kort',TsKort);
