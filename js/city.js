{
// Lead picks, in order. Each has its own drawing.
const S=(bg,body)=>`<svg viewBox="0 0 400 480" preserveAspectRatio="xMidYMid slice" role="img" aria-hidden="true"><rect width="400" height="480" fill="${bg}"/>${body}</svg>`;
const reel=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#5b4437"/>${[.9,.8,.7,.6].map(q=>`<circle cx="${x}" cy="${y}" r="${r*q}" fill="none" stroke="#7d6353"/>`).join('')}<circle cx="${x}" cy="${y}" r="${r*.46}" fill="#ece7e4"/>${[0,120,240].map(a=>`<circle cx="${x+r*.27*Math.cos(a/57.3)}" cy="${y+r*.27*Math.sin(a/57.3)}" r="${r*.1}" fill="#b9a7ae"/>`).join('')}<circle cx="${x}" cy="${y}" r="${r*.07}" fill="#5b4437"/>`;
const rib=(y,rx)=>`<ellipse cx="200" cy="${y}" rx="${rx}" ry="${rx*.09}" fill="none" stroke="#d6c08d" stroke-width="1.5"/>`;
const LEADS=[
['art-eliane-radigue-states-of-listening',S('#b9a7ae',`<path d="M72 210 L160 372 H240 L328 210" fill="none" stroke="#5b4437" stroke-width="3"/>${reel(118,176,82)}${reel(290,186,62)}<rect x="150" y="352" width="100" height="42" rx="4" fill="#ece7e4"/><rect x="190" y="362" width="20" height="22" fill="#5b4437"/><circle cx="142" cy="372" r="9" fill="#ece7e4"/><circle cx="258" cy="372" r="9" fill="#ece7e4"/>`)],
['talk-53rd-annual-new-year-s-day-marathon',S('#a9432f',`<circle cx="292" cy="108" r="46" fill="#f3d9c4"/><path d="M196 250 V424" stroke="#2a1512" stroke-width="7"/><ellipse cx="196" cy="428" rx="58" ry="9" fill="#2a1512"/><path d="M196 252 L150 196" stroke="#2a1512" stroke-width="7"/><rect x="112" y="142" width="42" height="68" rx="21" fill="#2a1512" transform="rotate(-39 133 176)"/><path d="M226 300 l104 -22 l18 88 l-104 22z" fill="#fff"/><path d="M242 312 l74 -16 M245 326 l62 -13 M248 340 l78 -17 M251 354 l50 -11" stroke="#a9432f" stroke-width="3"/>`)],
['art-no-ordinary-light-akari-at-75',S('#5d6350',`<ellipse cx="200" cy="216" rx="176" ry="170" fill="#747a62"/><path d="M200 0 V78" stroke="#22251d" stroke-width="2"/><ellipse cx="200" cy="216" rx="128" ry="138" fill="#f7ecc9"/>${[96,118,141,165,190,216,242,267,291,314,336].map(y=>rib(y,128*Math.sqrt(Math.max(0,1-((y-216)/138)**2)))).join('')}<ellipse cx="200" cy="80" rx="26" ry="5" fill="#22251d"/><rect y="424" width="400" height="56" fill="#464b3b"/><ellipse cx="200" cy="440" rx="120" ry="10" fill="#8b8f70"/>`)],
['film-storaro-writer-of-light',S('#1c2436',`<path d="M96 344 L400 96 V400 L96 360z" fill="#f0a63c"/><path d="M96 348 L400 178 V330 L96 356z" fill="#f8cf7c"/><path d="M322 480 V318 q0 -34 28 -34 q28 0 28 34 V480z" fill="#1c2436"/><circle cx="350" cy="256" r="24" fill="#1c2436"/><rect x="26" y="322" width="62" height="60" rx="4" fill="#d9d4c9"/><rect x="86" y="338" width="14" height="28" fill="#d9d4c9"/><circle cx="42" cy="300" r="24" fill="none" stroke="#d9d4c9" stroke-width="7"/><circle cx="84" cy="306" r="17" fill="none" stroke="#d9d4c9" stroke-width="6"/><path d="M40 382 L22 480 M74 382 L92 480" stroke="#d9d4c9" stroke-width="5"/>`)],
['music-annea-lockwood-nate-wooley-a-sound-m',S('#c9d3cd',`<path d="M400 40 C250 60 330 160 210 170 S60 220 130 290 S330 320 260 390 S60 420 0 450" fill="none" stroke="#2f5f6b" stroke-width="44"/>${[34,50,66].map(d=>`<path d="M400 ${40-d} C${250-d} ${60-d} ${330-d} ${160-d} ${210-d} ${170-d} S${60-d} ${220-d} ${130-d} ${290-d}" fill="none" stroke="#8fa39c"/><path d="M400 ${40+d} C${250+d} ${60+d} ${330+d} ${160+d} ${210+d} ${170+d} S${100+d*.6} ${225+d} ${150+d} ${262+d*.5} S${340+d} ${320} ${262+d} ${392+d} S60 ${420+d} 0 ${450+d}" fill="none" stroke="#8fa39c"/>`).join('')}<path d="M318 236 V330" stroke="#1b1b1a" stroke-width="4"/><rect x="306" y="196" width="24" height="46" rx="12" fill="#1b1b1a"/><path d="M318 326 L298 352 M318 326 L338 352" stroke="#1b1b1a" stroke-width="4"/>`)]
];
const HOURS=[['Every day it opens','MoMA PS1, SculptureCenter (from 28 Jan), Dia Chelsea, the Drawing Center, Aperture, the American Folk Art Museum and the Bronx Museum are free.','https://www.momaps1.org/en/visit'],
['Tuesday','Guggenheim, pay what you wish, 4 to 5:30pm. The Morgan\'s library rooms, free, 3 to 5pm.','https://www.guggenheim.org/plan-your-visit'],
['Wednesday','Museum of the City of New York, free from 10am. The Frick, pay what you wish from $5, 1:30 to 5:30pm.','https://www.mcny.org/visit'],
['Thursday','New Museum, pay what you wish, 7 to 9pm. Jewish Museum, free on third Thursdays, 5 to 8pm, next 21 January.','https://www.newmuseum.org/visit/'],
['Friday','Whitney, free, 5 to 10pm; ticket needed. The Morgan, free, 5 to 8pm; reserve first, tickets open a week ahead. Poster House, free all day. MoMA, free for New York State residents, 5:30 to 8:30pm; reserve first.','https://whitney.org/visit/free-admission/free-friday-nights'],
['Weekend','Jewish Museum, free Saturdays. Studio Museum, free Sundays. Guggenheim, pay what you wish, Sunday 4 to 5:30pm. The Morgan\'s library rooms, free, Sunday 3 to 5pm. Whitney, free on second Sundays, next 10 January; ticket needed. Poster House, free on third Sundays, next 17 January.','https://www.studiomuseum.org/visit']];
const HOLIDAY=['This week',"New Museum, no pay-what-you-wish evening on 31 December. Guggenheim, pay what you wish, 5 to 6:30pm on 29 December. Whitney, free evening on 1 January, ticket needed. The Morgan and Poster House are closed on 1 January, so no free Friday there. Not confirmed: MoMA's free evening on 1 January."];
const KIND=[['','All'],['film','Film'],['music','Music'],['art','Art'],['talk','Talks'],['saved','Saved']],WHEN=[['two','Next two weeks'],['today','Today'],['weekend','This weekend'],['all','Everything']];
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const D=s=>new Date(s+'T12:00:00Z'),add=(s,n)=>new Date(+D(s)+n*864e5).toISOString().slice(0,10),dow=s=>D(s).getUTCDay();
const M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],ML=['January','February','March','April','May','June','July','August','September','October','November','December'],DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const dm=s=>+s.slice(8)+' '+M[+s.slice(5,7)-1],wk=s=>DN[dow(s)]+' '+dm(s);
const last=p=>p.on?p.on[p.on.length-1]:p.open?add(p.s,13):p.e||p.s;
const isOn=(p,d)=>{if(p.on)return p.on.includes(d);if(d<p.s||d>last(p)||(p.cl||[]).includes(d))return false;if(p.k!=='art'||(p.xo||[]).includes(d))return true;
 return !['12-25','01-01'].includes(d.slice(5))&&!(p.z&&d>=p.z[0]&&d<=p.z[1])&&!(p.x||[]).includes(dow(d))};
const nextOn=(p,a,b)=>{for(let d=a;d<=b;d=add(d,1))if(isOn(p,d))return d;return ''};
const running=p=>!p.on&&!!p.e&&p.s<=today&&last(p)>=today;
const span=(a,b)=>(a.slice(0,7)===b.slice(0,7)?+a.slice(8):dm(a))+' to '+dm(b);
const label=p=>{if(last(p)<today)return 'Finished';if(p.on){const r=p.on.filter(d=>d>=today);return r.length>5?span(r[0],r[r.length-1])+', '+r.length+' dates':r.length>1?r.slice(0,-1).map(d=>r.every(z=>z.slice(0,7)===r[0].slice(0,7))?+d.slice(8):dm(d)).join(', ')+' and '+dm(r[r.length-1]):wk(r[0])}
 if(p.ng)return p.s>today?'From '+dm(p.s):'On now';if(p.open)return 'From '+dm(p.s);if(running(p))return 'To '+dm(p.e)+(p.e.slice(0,4)!==today.slice(0,4)&&p.e>'2027-06'?' '+p.e.slice(0,4):'');if(p.e)return span(p.s,p.e);return wk(p.s)};
let kind='',when='two',mine=[];
try{const m=JSON.parse(localStorage.getItem('city-list')||'[]');if(Array.isArray(m))mine=m}catch(e){}
const hol=p=>p.hn&&today<=p.hn[1]?p.hn[0]:'';
const short=p=>p.f&&!/^(Free to|\$)/.test(p.p||'')?'Free':p.p?p.p.split(/[;,(]| \/ /)[0].trim():'';
const save=p=>`<button type="button" class="save" data-id="${esc(p.id)}" aria-pressed="${mine.includes(p.id)}" aria-label="Save ${esc(p.t)}">${mine.includes(p.id)?'Saved':'Save'}</button>`;
const link=p=>`<a href="${esc(p.u)}" target="_blank" rel="noopener">Open the official page</a>`;
const row=p=>`<div class="row"><span class="w">${esc(label(p))}</span><details><summary><span class="t">${esc(p.t)}</span><span class="m">${esc([p.v,p.b,p.k==='art'?'':p.h,short(p)].filter(Boolean).join(', '))}</span></summary><div class="more"><p>${esc(p.d)}</p><p>${esc(p.y)}</p>${p.rv?`<p>${esc(p.rv)}.${p.ru?` <a href="${esc(p.ru)}" target="_blank" rel="noopener">Read it</a>`:''}</p>`:''}${p.w?`<p class="warn">${esc(p.w)}</p>`:''}${hol(p)?`<p class="warn">Holidays: ${esc(hol(p))}</p>`:''}<p class="mid">${esc([p.a,p.k==='art'?p.h:'',p.p||'Price not listed'].filter(Boolean).join('. '))}. ${p.c==='page'?'Read on the venue’s page.':'Read through search.'}</p><p>${link(p)}</p></div></details>${save(p)}</div>`;
const live=LEADS.map(l=>[PICKS.find(p=>p.id===l[0]),l[1]]).filter(l=>l[0]&&last(l[0])>=today);
const leads=()=>{$('leads').innerHTML=live.map(([p,s])=>`<article class="lead">${s}<div><span class="mid">${esc(label(p))}</span><h2>${esc(p.t)}</h2><p class="big">${esc(p.d)}</p><p>${esc(p.y)}</p><p class="mid">${esc([p.v,p.b,short(p)].filter(Boolean).join(', '))}</p>${hol(p)?`<p class="warn">Holidays: ${esc(hol(p))}</p>`:''}<div class="acts">${link(p)}${save(p).replace('class="save"','style="min-width:44px"')}</div></div></article>`).join('')};
const at=()=>Math.round($('leads').scrollLeft/($('leads').clientWidth||1));
const pos=()=>{$('pos').textContent=(at()+1)+' of '+live.length};
const go=n=>{const i=(at()+n+live.length)%live.length;$('leads').scrollTo({left:i*$('leads').clientWidth})};
const opts=(el,a,cur)=>{el.innerHTML=a.map(([v,t])=>`<button type="button" data-v="${v}" aria-pressed="${v===cur}">${t}</button>`).join('')};
const draw=()=>{
 opts($('kind'),KIND,kind);opts($('when'),WHEN,when);
 const fr=$('free').getAttribute('aria-pressed')==='true',sv=kind==='saved',w=dow(today);
 const [a,b]=when==='today'?[today,today]:when==='weekend'?(w===0?[today,today]:w===6?[today,add(today,1)]:[add(today,6-w),add(today,7-w)]):[today,add(today,when==='two'?13:400)];
 const hit=PICKS.filter(p=>sv?mine.includes(p.id):!kind||p.k===kind).filter(p=>!fr||p.f).map(p=>({p,n:sv?(nextOn(p,today,add(today,400))||last(p)):nextOn(p,a,b)})).filter(o=>o.n);
 const by=f=>(x,y)=>{const i=f(x),j=f(y);return i<j?-1:i>j?1:(x.p.big?1:0)-(y.p.big?1:0)};
 const run=hit.filter(o=>running(o.p)&&last(o.p)>=today).sort(by(o=>o.p.e)),dated=hit.filter(o=>!running(o.p)).sort(by(o=>o.n));
 const g={};for(const o of dated)(g[o.n.slice(0,7)]??=[]).push(o.p);
 $('list').innerHTML=Object.entries(g).map(([m,l])=>`<section><h3>${ML[+m.slice(5)-1]}</h3>${l.map(row).join('')}</section>`).join('')+(run.length?`<section><h3>On now, first to close</h3>${run.map(o=>row(o.p)).join('')}</section>`:'')||`<p>${sv?'Nothing saved yet. Press Save on any pick to keep it here.':'Nothing for that. Try a wider date or another kind.'}</p>`;
 $('count').textContent=hit.length+(hit.length===1?' pick':' picks');
};
$('hours').innerHTML='<h3>Free museum hours</h3><div class="free">'+(today<='2027-01-01'?[HOLIDAY,...HOURS]:HOURS).map(h=>`<div><b>${esc(h[0])}</b>${esc(h[1])}</div>`).join('')+'</div>'+'<p class="mid">Holiday weeks can differ. Check the museum’s site before you go.</p>';
$('kind').addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;kind=x.dataset.v;if(kind==='saved')when='all';draw();$('kind').querySelector(`[data-v="${kind}"]`).focus({preventScroll:true});$('bar').scrollIntoView()});
$('when').addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;when=x.dataset.v;draw();$('when').querySelector(`[data-v="${when}"]`).focus({preventScroll:true})});
$('free').addEventListener('click',e=>{const x=e.currentTarget;x.setAttribute('aria-pressed',x.getAttribute('aria-pressed')!=='true');draw()});
document.addEventListener('click',e=>{const x=e.target.closest('button[data-id]');if(!x)return;const i=x.dataset.id,on=!mine.includes(i);mine=on?[...mine,i]:mine.filter(j=>j!==i);try{localStorage.setItem('city-list',JSON.stringify(mine))}catch(err){}
 for(const q of document.querySelectorAll('button[data-id]'))if(q.dataset.id===i){q.setAttribute('aria-pressed',on);q.textContent=on?'Saved':'Save'}
 if(kind==='saved')draw()});
$('prev').addEventListener('click',()=>go(-1));$('next').addEventListener('click',()=>go(1));
$('leads').addEventListener('scroll',pos,{passive:true});
$('leads').addEventListener('keydown',e=>{if(e.target!==e.currentTarget)return;if(e.key==='ArrowRight'){e.preventDefault();go(1)}if(e.key==='ArrowLeft'){e.preventDefault();go(-1)}});
leads();pos();draw();
}
// The city switch (shared with the career guide) and the listings that came from the guide's "Your city" section.
(function () {
  var KEY = "cp-city", root = document.getElementById("local"), kind = null, city = "both";
  try { city = localStorage.getItem(KEY) || "both"; } catch (e) {}
  if (["ny", "la", "both"].indexOf(city) < 0) city = "both";
  var press = function (box, attr, value) { box.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset[attr] === value)); }); };
  function draw() {
    // Los Angeles has a short list, so all of it shows unless someone picks a kind.
    var shown = kind || (city === "la" ? "all" : "film");
    document.getElementById("newyork").hidden = city === "la";
    document.getElementById("leadpart").hidden = city === "la";
    document.getElementById("nynote").hidden = city === "la";
    root.querySelectorAll("li").forEach(function (li) {
      li.hidden = (shown !== "all" && li.dataset.kind !== shown) || (city !== "both" && li.dataset.city !== city);
    });
    press(document.getElementById("city"), "v", city);
    press(document.getElementById("localkind"), "p", shown);
  }
  document.getElementById("city").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    city = b.dataset.v; try { localStorage.setItem(KEY, city); } catch (err) {}
    draw();
  });
  document.getElementById("localkind").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    kind = b.dataset.p; draw();
  });
  draw();
})();
