import {archive,photo,connect} from './content.js';
import {compact,rail,mobileControls} from './mobile.js';
import {attachReveal} from './reveal.js';
import {createTournament} from './tournament.js';
const $=(selector,el=document)=>el.querySelector(selector), $$=(selector,el=document)=>Array.from(el.querySelectorAll(selector));
const stage=$('.stage'),grid=$('.hero-grid'),openSection=$('.opening'), shop=$('.shopstage'),shopSection=$('.product'),bar=$('#bar'),end=$('#finale'),track=$('.portraits'),scroller=$('.carousel'), menu=$('#navigation'),menuBtn=$('[data-menu]'),round=$('#round'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=x=>Math.min(1,Math.max(0,x)), fraction=(a,b,x)=>clamp((x-a)/(b-a));
const smooth=(a,b,x)=>{let p=fraction(a,b,x);return p*p*(3-2*p)};
let lang='en',prices=null, group=archive,video={en:'wGd1QJHSU0E',sw:'2WwyuwJjwTk'},active=0;
try{if(localStorage.getItem('albastini-lang')==='sw')lang='sw'}catch{}
const tr=(en,sw)=>lang==='en'?en:sw;
const tournament=createTournament($('#upcoming'),reduced);
const localLabels=$$('[data-sw]').map(el=>[el,el.textContent]);
const clone=$('.device').cloneNode(true);clone.querySelector('img').alt='';clone.setAttribute('aria-hidden','true');$('.endphone .device-slot').append(clone);
$('#year').textContent=new Date().getFullYear();
function contour(el,orbits=false){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 svg.setAttribute('viewBox','0 0 1600 900');svg.setAttribute('preserveAspectRatio','xMidYMid slice');svg.setAttribute('aria-hidden','true');
 for(let i=0;i<(orbits?11:23);i++){
  let path=document.createElementNS(ns,orbits?'ellipse':'rect');
  let attrs=orbits?{cx:800,cy:465,rx:375+i*79,ry:262+i*43}:{x:437-i*4,y:100+i*5,width:742+i*8,height:1050,rx:71,transform:'rotate('+((i-11)*5.6)+' 800 1350)'};
  for(let [prop,v] of Object.entries(attrs))path.setAttribute(prop,v);
  path.setAttribute('fill','none');path.setAttribute('stroke',orbits?'#aacfff26':'#d1edff2b');path.setAttribute('stroke-width','1.14');svg.append(path)
 }el.append(svg)
}
$$('.bluewave').forEach(e=>contour(e));contour($('.orbits'),true);
function language(){
 document.documentElement.lang=lang;
 localLabels.forEach(([el,en])=>el.textContent=tr(en,el.dataset.sw));
 $$('[data-lang]').forEach(el=>{$('span',el).textContent=lang.toUpperCase();el.title=tr('Kiswahili','English');el.setAttribute('aria-label',tr('Switch to Kiswahili','Badili kwenda Kiingereza'))});
 $('#phone-motion').setAttribute('aria-label',tr('Switch between the Albastini app and the deck','Badili kati ya programu ya Albastini na karata'));
 $('.app').alt=tr('Albastini app home screen','Ukurasa wa mwanzo wa programu ya Albastini');
 $$('.dismiss').forEach(el=>el.setAttribute('aria-label',tr('Close','Funga')));
 $('.prev').setAttribute('aria-label',tr('Previous champion','Bingwa aliyetangulia'));
 $('.next').setAttribute('aria-label',tr('Next champion','Bingwa anayefuata'));
 menuBtn.setAttribute('aria-label',tr('Menu','Menyu'));
 menu.setAttribute('aria-label',tr('Menu','Menyu'));
 scroller.setAttribute('aria-label',tr('Champions','Mabingwa'));
 document.title=tr('Albastini — Two ways to play. One game.','Albastini — Njia mbili za kucheza. Mchezo mmoja.');
 labels();stock();tutorial();tournament.language(lang);queue();
}
$$('[data-lang]').forEach(el=>el.onclick=()=>{lang=tr('sw','en');try{localStorage.setItem('albastini-lang',lang)}catch{}language()});
function show(d){
 const open=$('dialog[open]');if(open)open.close();
 d.showModal();if(d===menu)menuBtn.setAttribute('aria-expanded','true')
}
$$('dialog').forEach(d=>{
 $('.dismiss',d).onclick=()=>d.close();
 d.addEventListener('click',e=>{if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()}});
 d.addEventListener('close',()=>{if(d===menu)menuBtn.setAttribute('aria-expanded','false')});
});
$$('[data-download]').forEach(b=>b.onclick=()=>{
 const joining=b.classList.contains('join');
 $('#store-instruction').hidden=joining;
 $('#join-instruction').hidden=!joining;
 show($('#download'));
});
$('[data-product]').onclick=()=>show($('#product-detail'));
menuBtn.onclick=()=>{
 $('.round-link').hidden=$('#upcoming').hidden;
 show(menu);
 const current=$$('#navigation nav a').filter(a=>a.getClientRects().length&&$(a.hash).getBoundingClientRect().top<=innerHeight*.45).pop();
 $$('#navigation nav a').forEach(a=>a.classList.toggle('current',a===current));
};
$$('#navigation nav a').forEach(a=>{
 a.onclick=()=>menu.close();
 a.onpointerenter=a.onfocus=()=>{
   if(compact.matches)return;
  const old=$('.menu-photo img'),src='/two-ways/assets/'+a.dataset.image+'.webp';if(old.getAttribute('src')===src)return;
   const img=new Image();img.alt='';img.src=src;old.replaceWith(img)
 };
});
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',ev=>{
 if(ev.metaKey||ev.ctrlKey||ev.shiftKey)return;
 const target=$(a.hash);if(!target)return;
 ev.preventDefault();if(location.hash!==a.hash)history.pushState(null,'',a.hash);
 if(target.id==='table-to-screen' && !reduced.matches){window.scrollTo({top:openSection.offsetHeight-stage.offsetHeight});return}
 target.scrollIntoView({block:'start'});if(a.closest('dialog')||a.classList.contains('skip')){target.tabIndex=-1;target.focus({preventScroll:true});target.addEventListener('blur',()=>target.removeAttribute('tabindex'),{once:true})}
}));
function labels(){
 tournament.results(group.number);
 round.textContent=tr('Tournament ','Mashindano ')+group.number;
 $$('.portraits figure').forEach((el,i)=>{
 const w=group.winners[i],place=tr(['','1st place','2nd place','3rd place'][w.placement],['','Mshindi wa kwanza','Mshindi wa pili','Mshindi wa tatu'][w.placement]);
 $('figcaption span',el).textContent=[place,(w.location||'').replace(/,\s*Tanzania$/i,'')].filter(Boolean).join('  /  ')
 });
}
function podium(next,force=false){
 if(!force&&JSON.stringify(next)===JSON.stringify(group))return;
 const current=group.winners[active]?.display_name;group=next;
 active=Math.max(0,group.winners.findIndex(w=>w.display_name===current));
 const figures=group.winners.map(w=>{
  const fig=document.createElement('figure');fig.dataset.rank=w.placement;
  fig.innerHTML='<div class="face"></div><figcaption><b></b><span></span></figcaption>';
  $('figcaption b',fig).textContent=w.display_name;
  const {local,remote}=photo(w,group.number),face=$('.face',fig),img=new Image();
  const backup=()=>{let monogram=document.createElement('span');monogram.textContent=w.display_name[0];face.replaceChildren(monogram)};
  img.alt='';
  img.fetchPriority='low';
  if(local){
    img.className=w.placement!==2?'cutout':'';
    img.onerror=backup;img.src=local;face.append(img);
  }
  if(remote){
    const latest=new Image();latest.alt='';latest.fetchPriority='low';
    latest.onload=()=>{
      const isCutout=w.photo_mode==='portrait-cutout' && !(group.number===26 && w.placement===3 && latest.naturalWidth/latest.naturalHeight<.75);
      latest.className=isCutout?'cutout':'';
      face.replaceChildren(latest);
    };
    latest.onerror=()=>{if(!local)backup()};
    latest.src=remote;
  }else if(!local)backup();
  return fig;
 });
 track.replaceChildren(...figures);$('.dots').replaceChildren(...figures.map(()=>document.createElement('i')));
 $$('.switch').forEach(b=>b.hidden=figures.length<=1);
 labels();requestAnimationFrame(()=>{winners.measure(active);markDot();queue()})
}
const winners=rail(scroller,track,reduced,i=>{active=i;markDot()});
function markDot(){$$('.dots i').forEach((n,i)=>n.classList.toggle('active',active===i))}
function choose(i){winners.go(i)}
track.addEventListener('click',e=>{
 if(!compact.matches)return;
 const card=e.target.closest('figure');
 if(card)choose(Array.from(track.children).indexOf(card));
});
mobileControls(reduced);
$('.next').onclick=()=>choose(active+1);$('.prev').onclick=()=>choose(active-1);
$('.champ-foot').onkeydown=e=>{if(e.key==='ArrowRight')choose(active+1);if(e.key==='ArrowLeft')choose(active-1)};
function stock(){
 let available=prices?.availability==='available',sold=prices?.availability==='unavailable';
 let text=available?tr('Available.','Zinapatikana.'):sold?tr('This deck is currently unavailable.','Karata hizi hazipatikani kwa sasa.'):tr('Card availability updates are coming soon.','Taarifa za upatikanaji wa karata zinakuja hivi karibuni.');
 if(available&&prices.price_amount>0&&prices.currency)text=prices.currency+' '+Number(prices.price_amount).toLocaleString('en')+' · '+text;
 const description=$('#product-description');
 description.textContent=(lang==='sw' && prices?.description_sw?.trim()) || prices?.description?.trim() || '';
 description.hidden=!description.textContent;
 $('#stock').textContent=text;$('[data-product] span').textContent=available?tr('Get the deck','Pata karata'):tr('Check availability','Angalia upatikanaji');
}
function tutorial(){$('[data-tutorial]').href='https://www.youtube.com/watch?v='+video[lang]}
// Account for the actual rendered width of both phrases, including after language changes.
const [shopLeft,shopRight]=$$('#shop-title span');
const centerTitle=new ResizeObserver(()=>{
 const difference=shopLeft.offsetWidth-shopRight.offsetWidth;
 $('#shop-title').style.setProperty('--balance',(difference/2)+'px');
});
centerTitle.observe(shopLeft);centerTitle.observe(shopRight);
const reveal=attachReveal(stage,compact);
const scenes=$$('.winners,.product,.tutorial,.social,footer');
const [champs,,how,social]=scenes;
const posts=$('.posts');
let pending=0;
const put=(el,k,v)=>{
 const next=String(v);
 if(el.style.getPropertyValue('--'+k)!==next)el.style.setProperty('--'+k,next);
};
function update(){
 pending=0;
 const h=innerHeight,top=openSection.getBoundingClientRect().top;
 const y=scrollY,rects=scenes.map(el=>el.getBoundingClientRect());
 const shopHeight=shop.offsetHeight,shopDistance=Math.max(0,shopSection.offsetHeight-shopHeight);
 const p=reduced.matches?0:clamp(-top/Math.max(1,openSection.offsetHeight-stage.offsetHeight));
 const fade=smooth(.045,.29,p),device=smooth(.12,.72,p);
 put(stage,'fade',fade);put(stage,'change',smooth(.10,.62,p));put(stage,'device',device);
 put(stage,'lean',Math.sin(Math.PI*device));put(stage,'rolling',smooth(.19,.51,p));
 put(stage,'travel',(92*(1-smooth(.16,.73,p))-3*(p-.8))+'vw');
 const hidden=fade>.94;
 if(grid.inert!==hidden){grid.inert=hidden;$('.scrollcue').inert=hidden}
 reveal.enable(p<.22&&!reduced.matches,1-smooth(.012,.205,p));
 let section=-1;
 rects.forEach((rect,i)=>{if(rect.top<57)section=i});
 bar.classList.toggle('pinned',y>38);
 bar.classList.toggle('ink',section===0||section===3);
 bar.classList.toggle('dismissed',rects.at(-1).top < -4);
 if(reduced.matches){
   for(const card of track.children)for(const name of ['slide','fall','flying'])card.style.removeProperty('--'+name);
   [shop,end,how,posts].forEach(el=>el.removeAttribute('style'));return
 }
 const [c,r,l,f,z]=rects;
 const progress=clamp(1-c.top/h);
 Array.from(track.children).forEach((el,i)=>{
 const t=smooth(.15+.085*i,.83+.057*i,progress);
 if(compact.matches)put(el,'fall',55*(1-t)+'px');
 else {put(el,'slide',(1-t)*(105+10*i)+'vw');put(el,'flying',15*(1-t)+'deg')}
 });

 // Arrive from the edges, hold two equal halves, then let the products overlap.
 const shopP=clamp(-r.top/Math.max(1,shopDistance));
 put(shop,'enter',smooth(.035,.78,r.top/shopHeight));
 put(shop,'join',smooth(.08,.85,shopP));
 put(shop,'close',smooth(.14,.91,shopP));
 put(how,'par',Math.min(1,Math.max(-1,l.top/h))*-7+'%');
 put(how,'approach',smooth(.98,-.45,l.top/h));
 put(posts,'spread',smooth(.86,.08,f.top/h));
 put(end,'written',smooth(.82,.26,z.top/h));put(end,'lift',smooth(.83,.02,z.top/h))
}
function queue(){if(!pending)pending=requestAnimationFrame(update)}
window.addEventListener('scroll',queue,{passive:true});
window.addEventListener('resize',queue);
window.addEventListener('pageshow',queue);
reduced.addEventListener('change',queue);
new ResizeObserver(queue).observe(document.body);
podium(archive,true);language();update();
connect({podium,product:p=>{prices=p;stock()},guides:list=>{list.forEach(r=>{if(['en','sw'].includes(r.language))video[r.language]=r.youtube_id});tutorial()},event:tournament.schedule});
