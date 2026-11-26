/* Emilie interior pages · shared behaviour (from the v9 homepage: torn paper, nav, page bottom) + version picker, trail, carousels, quiz */
{
/* ---- torn paper (v9 rough()/roughTB()) ---- */
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
function rough(a,n=28,m=9){const P=[];
  for(let i=0;i<=n;i++)P.push(`${(i/n*100).toFixed(2)}% ${(rnd()*a).toFixed(1)}px`);
  for(let i=1;i<m;i++)P.push(`calc(100% - ${(rnd()*a).toFixed(1)}px) ${(i/m*100).toFixed(2)}%`);
  for(let i=n;i>=0;i--)P.push(`${(i/n*100).toFixed(2)}% calc(100% - ${(rnd()*a).toFixed(1)}px)`);
  for(let i=m-1;i>0;i--)P.push(`${(rnd()*a).toFixed(1)}px ${(i/m*100).toFixed(2)}%`);
  return `polygon(${P.join(',')})`}
function roughTB(a,n=60){const P=[];
  for(let i=0;i<=n;i++)P.push(`${(i/n*100).toFixed(2)}% ${(rnd()*a).toFixed(1)}px`);
  for(let i=n;i>=0;i--)P.push(`${(i/n*100).toFixed(2)}% calc(100% - ${(rnd()*a).toFixed(1)}px)`);
  return `polygon(${P.join(',')})`}
const q=(s,r=document)=>[...r.querySelectorAll(s)];
q('main .rough').forEach(el=>el.style.clipPath=rough(5));
q('main .rt').forEach(el=>el.style.clipPath=rough(2.5,16,4));
q('main .rough-b').forEach(el=>el.style.clipPath=roughTB(16));
q('main .rough-s').forEach(el=>el.style.clipPath=rough(7));
q('main .rough-k').forEach(el=>el.style.clipPath=rough(7,24,8));
q('main .rough-t').forEach(el=>el.style.clipPath=rough(4,18,4));
q('.ft .rt').forEach(el=>el.style.clipPath=rough(2.5,16,4));
/* kraft sheets: torn top edge drawn by ::before with --rip (as the homepage .tl) */
q('.tl,.rip').forEach(el=>{const P=['0 0','100% 0'];for(let i=60;i>=0;i--)P.push(`${(i/60*100).toFixed(2)}% ${(6+rnd()*14).toFixed(1)}px`);el.style.setProperty('--rip',`polygon(${P.join(',')})`)});

/* ---- version picker: plain hash routing #a #b #c ---- */
const mains=q('main[data-v]'),pills=q('.picker a');
function route(){const h=location.hash.slice(1);const v=mains.some(m=>m.dataset.v===h)?h:(document.body.dataset.cur||'a');
  document.body.dataset.cur=v;mains.forEach(m=>m.hidden=m.dataset.v!==v);
  pills.filter(p=>p.getAttribute('href').startsWith('#')).forEach(p=>p.getAttribute('href')==='#'+v?p.setAttribute('aria-current','page'):p.removeAttribute('aria-current'));
  dispatchEvent(new Event('resize'));requestAnimationFrame(()=>dispatchEvent(new Event('scroll')))}
addEventListener('hashchange',()=>{const isV=mains.some(m=>m.dataset.v===location.hash.slice(1));route();if(isV)scrollTo(0,0)});route();
/* mock links (nav, case links that would leave the page) do nothing */
document.addEventListener('click',e=>{const a=e.target.closest('a[href="#"]');if(a)e.preventDefault()});

/* ---- trail: a dashed path through the .nd nodes of a .trail2; the sprite follows the reading line ---- */
q('.trail2').forEach(tr=>{
  const svg=tr.querySelector('.tp2'),base=svg.querySelector('.base'),done=svg.querySelector('.done'),sp=tr.querySelector('.sprite');
  const nodes=q('.nd',tr),still=matchMedia('(prefers-reduced-motion:reduce)'),R=36;
  let total=0,ys=[],cur=null,goal=0,raf=0;
  const rounded=v=>{v=v.filter((p,i)=>!i||Math.hypot(p.x-v[i-1].x,p.y-v[i-1].y)>.5);
    let d=`M${v[0].x.toFixed(1)} ${v[0].y.toFixed(1)}`;
    for(let i=1;i<v.length-1;i++){const a=v[i-1],b=v[i],c=v[i+1];
      const l1=Math.hypot(b.x-a.x,b.y-a.y),l2=Math.hypot(c.x-b.x,c.y-b.y),r=Math.min(R,l1/2,l2/2);
      const p={x:b.x-(b.x-a.x)/l1*r,y:b.y-(b.y-a.y)/l1*r},s={x:b.x+(c.x-b.x)/l2*r,y:b.y+(c.y-b.y)/l2*r};
      d+=`L${p.x.toFixed(1)} ${p.y.toFixed(1)}Q${b.x.toFixed(1)} ${b.y.toFixed(1)} ${s.x.toFixed(1)} ${s.y.toFixed(1)}`}
    const z=v[v.length-1];return d+`L${z.x.toFixed(1)} ${z.y.toFixed(1)}`};
  const at=y=>{let lo=0,hi=total;for(let i=0;i<24;i++){const m=(lo+hi)/2;base.getPointAtLength(m).y<y?lo=m:hi=m}return hi};
  const build=()=>{if(!tr.offsetParent||!nodes.length)return;
    const T=tr.getBoundingClientRect(),P=nodes.map(n=>{const r=n.getBoundingClientRect();return{x:r.left-T.left+r.width/2,y:r.top-T.top+r.height/2}});
    const end=tr.querySelector('.pend');let v=[P[0]];
    for(let i=1;i<P.length;i++){const a=v[v.length-1],b=P[i];if(Math.abs(a.x-b.x)<2){v.push(b);continue}
      const my=a.y+(b.y-a.y)*(+tr.dataset.turn||.5);v.push({x:a.x,y:my},{x:b.x,y:my},b)}
    if(end){const r=end.getBoundingClientRect(),e={x:r.left-T.left+r.width/2,y:r.top-T.top+r.height/2},a=v[v.length-1];
      if(Math.abs(a.x-e.x)<2)v.push(e);else{const my=a.y+(e.y-a.y)*.5;v.push({x:a.x,y:my},{x:e.x,y:my},e)}}
    svg.setAttribute('width',T.width);svg.setAttribute('height',T.height);svg.setAttribute('viewBox',`0 0 ${T.width} ${T.height}`);
    const d=rounded(v);base.setAttribute('d',d);done.setAttribute('d',d);total=base.getTotalLength();ys=P.map(p=>p.y);tr.classList.add('js');cur=null;aim()};
  const draw=len=>{const p=base.getPointAtLength(len),p2=base.getPointAtLength(Math.min(total,len+2)),w=sp.offsetWidth;
    done.style.strokeDasharray=`${len.toFixed(1)} ${(total+10).toFixed(1)}`;
    const ang=sp.dataset.turn?Math.atan2(p2.y-p.y,p2.x-p.x)*180/Math.PI+90:0;
    sp.style.transform=`translate(${(p.x-w/2).toFixed(1)}px,${(p.y-w/2).toFixed(1)}px) rotate(${ang.toFixed(1)}deg)`;
    nodes.forEach((n,i)=>n.classList.toggle('seen',p.y>=ys[i]-2))};
  const tick=()=>{cur+=(goal-cur)*.16;if(Math.abs(goal-cur)<.5)cur=goal;draw(cur);sp.classList.toggle('mv',cur!==goal);raf=cur===goal?0:requestAnimationFrame(tick)};
  function aim(){if(!total||!tr.offsetParent)return;const line=innerHeight*.56-tr.getBoundingClientRect().top;
    goal=line<=ys[0]?0:at(Math.min(line,base.getPointAtLength(total).y));
    if(cur===null||still.matches){cur=goal;draw(cur)}else if(!raf)raf=requestAnimationFrame(tick)}
  addEventListener('scroll',aim,{passive:true});new ResizeObserver(build).observe(tr);addEventListener('resize',build);
  document.fonts&&document.fonts.ready.then(build);addEventListener('load',build);
});

/* ---- carousels: native scroll-snap (swipe) + arrow buttons + dots ---- */
q('.car').forEach(c=>{const row=c.querySelector('.car-row'),items=q('.car-row>*',c),dots=q('.car-dots button',c);
  const step=d=>{const w=items[0].getBoundingClientRect().width+parseFloat(getComputedStyle(row).columnGap||0);row.scrollBy({left:d*w,behavior:'smooth'})};
  c.querySelector('.car-prev')?.addEventListener('click',()=>step(-1));c.querySelector('.car-next')?.addEventListener('click',()=>step(1));
  dots.forEach((b,i)=>b.addEventListener('click',()=>items[i].scrollIntoView({behavior:'smooth',block:'nearest',inline:'start'})));
  const upd=()=>{const L=row.getBoundingClientRect().left;let k=0,best=1e9;items.forEach((it,i)=>{const d=Math.abs(it.getBoundingClientRect().left-L);if(d<best){best=d;k=i}});
    dots.forEach((b,i)=>b.setAttribute('aria-current',i===k));
    const p=c.querySelector('.car-prev'),n=c.querySelector('.car-next');if(p)p.disabled=row.scrollLeft<4;if(n)n.disabled=row.scrollLeft>row.scrollWidth-row.clientWidth-4;c.classList.toggle('fits',row.scrollWidth<=row.clientWidth+4)};
  row.addEventListener('scroll',upd,{passive:true});new ResizeObserver(upd).observe(row);upd()});

/* ---- viewer: one big slide + thumbnails ---- */
q('.viewer').forEach(v=>{const big=v.querySelector('.vw-big img'),th=q('.vw-th button',v);
  th.forEach(b=>b.addEventListener('click',()=>{big.src=b.dataset.src;big.alt=b.dataset.alt;th.forEach(x=>x.setAttribute('aria-pressed',x===b))}))});

/* ---- tabs (folder) ---- */
q('.tabs2').forEach(t=>{const tabs=q('[role=tab]',t),panels=tabs.map(b=>document.getElementById(b.getAttribute('aria-controls')));
  const sel=i=>{tabs.forEach((b,j)=>{b.setAttribute('aria-selected',i===j);b.tabIndex=i===j?0:-1;panels[j].hidden=i!==j});dispatchEvent(new Event('resize'))};
  tabs.forEach((b,i)=>{b.addEventListener('click',()=>sel(i));b.addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(k){const n=(i+k+tabs.length)%tabs.length;sel(n);tabs[n].focus()}})});
  q('[data-tab]',t.parentElement).forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const n=+a.dataset.tab;sel(n);tabs[n].focus();t.scrollIntoView({behavior:'smooth',block:'start'})}))});

/* ---- quick quiz (Back to the Sea) ---- */
q('.quiz').forEach(z=>{const out=z.querySelector('.qres'),bs=q('.qch button',z);
  bs.forEach(b=>b.addEventListener('click',()=>{const ok=b.hasAttribute('data-correct');bs.forEach(x=>{x.setAttribute('aria-pressed',x===b);x.classList.toggle('no',x===b&&!ok)});
    if(ok){bs.forEach(x=>x.classList.add('done'));b.classList.add('yes')}
    out.textContent=ok?`${out.dataset.success} ${out.dataset.answer}`:out.dataset.retry}))});

/* ---- open the matching case when arriving from an anchor ---- */
q('details').forEach(d=>d.addEventListener('toggle',()=>dispatchEvent(new Event('resize'))));
}

/* ===== nav (v9 homepage) ===== */
{
const nav=document.getElementById('nav');let r=11;const rn=()=>{r=(r*16807)%2147483647;return r/2147483647};
const torn=(a,n=28,m=9)=>{const P=[];for(let i=0;i<=n;i++)P.push(`${(i/n*100).toFixed(2)}% ${(rn()*a).toFixed(1)}px`);for(let i=1;i<m;i++)P.push(`calc(100% - ${(rn()*a).toFixed(1)}px) ${(i/m*100).toFixed(2)}%`);for(let i=n;i>=0;i--)P.push(`${(i/n*100).toFixed(2)}% calc(100% - ${(rn()*a).toFixed(1)}px)`);for(let i=m-1;i>0;i--)P.push(`${(rn()*a).toFixed(1)}px ${(i/m*100).toFixed(2)}%`);return `polygon(${P.join(',')})`};
nav.querySelectorAll('.rough-s').forEach(el=>el.style.clipPath=torn(6));
nav.querySelectorAll('.rough').forEach(el=>el.style.clipPath=torn(5));
nav.querySelectorAll('.rip-b').forEach(el=>{const P=['0 0','100% 0'];for(let i=40;i>=0;i--)P.push(`${(i/40*100).toFixed(2)}% calc(100% - ${(rn()*12).toFixed(1)}px)`);el.style.clipPath=`polygon(${P.join(',')})`});
const close=()=>{nav.querySelectorAll('[data-p][aria-expanded=true]').forEach(b=>b.setAttribute('aria-expanded','false'));nav.querySelectorAll('.pn.on').forEach(p=>p.classList.remove('on'))};
const open=p=>{close();nav.querySelector(`[data-p="${p}"]`).setAttribute('aria-expanded','true');document.getElementById('p-'+p).classList.add('on')};
document.addEventListener('click',e=>{
  const b=e.target.closest('#nav [data-p]');
  if(b){b.getAttribute('aria-expanded')=='true'?close():open(b.dataset.p);return}
  const l=e.target.closest('#nav [data-lang]');
  if(l){nav.querySelectorAll('[data-lang]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.lang==l.dataset.lang));slide();return}
  const c=e.target.closest('#nav .cp');
  if(c){const f=c.nextElementSibling;(async()=>{let ok=true;try{await navigator.clipboard.writeText('emilie.giraud.ww@gmail.com')}catch(_){ok=false;const r=document.createRange();r.selectNodeContents(c.previousElementSibling);const sel=getSelection();sel.removeAllRanges();sel.addRange(r)}
    c.classList.toggle('ok',ok);f.textContent=ok?'Copied':'Selected';f.classList.add('on');clearTimeout(c._t);c._t=setTimeout(()=>{c.classList.remove('ok');f.classList.remove('on')},1600)})();return}
  if(!e.target.closest('#nav .pn')||e.target.closest('#nav .pn a'))close();
});
document.addEventListener('keydown',e=>{if(e.key=='Escape'){const b=nav.querySelector('[data-p][aria-expanded=true]');close();b&&b.focus()}});
let last=scrollY;
addEventListener('scroll',()=>{const y=scrollY,d=y-last;
  if(!nav.querySelector('.pn.on')){if(d>6&&y>120)nav.classList.add('hide');else if(d<-6||y<120)nav.classList.remove('hide')}
  if(Math.abs(d)>6)last=y},{passive:true});
nav.addEventListener('focusin',()=>nav.classList.remove('hide'));
function slide(){nav.querySelectorAll('.lang').forEach(g=>{const b=g.querySelector('[aria-pressed=true]'),i=g.querySelector('.ind');if(!b||!i)return;i.style.width=b.offsetWidth+'px';i.style.transform=`translateX(${b.offsetLeft}px)`})}
slide();document.fonts&&document.fonts.ready.then(slide);
}

/* ===== page bottom: back to the sea (v9 homepage, scroll-linked turtle) ===== */
{
let sd=97;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
document.querySelectorAll('.ft-c').forEach(el=>{const P=['0 0','100% 0'];for(let i=60;i>=0;i--)P.push(`${(i/60*100).toFixed(2)}% ${(6+rn()*14).toFixed(1)}px`);el.style.setProperty('--rip',`polygon(${P.join(',')})`)});
const still=matchMedia('(prefers-reduced-motion:reduce)');
const ft=document.getElementById('ft-c'),beach=ft.querySelector('.beach'),tr=beach.querySelector('.trk'),tr2=beach.querySelector('.trk2'),tu=beach.querySelector('.turtle');
const probe=document.createElementNS('http://www.w3.org/2000/svg','path');beach.querySelector('svg.tr').appendChild(probe);probe.setAttribute('fill','none');
let len=0,goal=0,now=0,raf=0,y0=0;
const geo=()=>{const W=beach.clientWidth,H=beach.clientHeight,one=W<860,cp=beach.querySelector('.copy');
  const top0=one?cp.offsetTop+cp.offsetHeight-parseFloat(getComputedStyle(cp).paddingBottom)+72:H*.08;
  const s={x:one?W*.22:W*.1,y:top0},e={x:one?W*.62:W*.3,y:H+60};y0=s.y;
  probe.setAttribute('d',one?`M${s.x} ${s.y}C${s.x+W*.05} ${s.y+(e.y-s.y)*.45},${e.x-W*.05} ${s.y+(e.y-s.y)*.55},${e.x} ${e.y}`:`M${s.x} ${s.y}C${s.x+W*.18} ${s.y+H*.3},${e.x-W*.16} ${e.y-H*.5},${e.x} ${e.y}`);len=probe.getTotalLength()};
const at=l=>{const p=probe.getPointAtLength(l),q=probe.getPointAtLength(Math.min(len,l+2)),a=Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI+90,w=tu.offsetWidth;
  tu.style.transform=`translate(${(p.x-w/2).toFixed(1)}px,${(p.y-w*.6).toFixed(1)}px) rotate(${a.toFixed(1)}deg)`;
  let d='';for(let s=0;s<=l;s+=8){const r=probe.getPointAtLength(s);d+=(s?'L':'M')+r.x.toFixed(1)+' '+r.y.toFixed(1)}tr.setAttribute('d',d);tr2.setAttribute('d',d)};
const target=()=>{const a=beach.getBoundingClientRect().top+y0,line=innerHeight*.85,rem=Math.max(0,document.documentElement.scrollHeight-innerHeight-scrollY),num=line-a;const p=num<=0?0:num/(num+rem);return len*Math.max(0,Math.min(1,p))};
const tick=()=>{now+=(goal-now)*.12;if(Math.abs(goal-now)<.4)now=goal;at(now);tu.classList.toggle('sw2',now!==goal);raf=now===goal?0:requestAnimationFrame(tick)};
const aim=()=>{if(!len)return;goal=target();if(still.matches){now=goal;at(now);return}if(!raf)raf=requestAnimationFrame(tick)};
addEventListener('scroll',aim,{passive:true});
new ResizeObserver(()=>{geo();now=goal=target();at(now)}).observe(beach);
}
