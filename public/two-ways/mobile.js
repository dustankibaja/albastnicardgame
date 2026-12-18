// Use native scrolling for both galleries. The scroll position drives the
// fanned cards, so the effect follows a finger, keyboard or trackpad equally.
export const compact=matchMedia('(max-width:760px), (min-width:761px) and (max-width:1024px) and (max-aspect-ratio:4/5)');

export function rail(view, strip, reduced, change, start=0){
  let points=[],current=start,frame=0;
  function paint(){
    frame=0;
    if(!compact.matches||!points.length)return;
    const x=view.scrollLeft;
    let best=0;
    points.forEach(({el,offset,width},i)=>{
      const d=Math.max(-1,Math.min(1,(offset-x)/width));
      el.style.setProperty('--sideways',d.toFixed(3));
      el.style.setProperty('--distance',Math.abs(d).toFixed(3));
      if(Math.abs(offset-x)<Math.abs(points[best].offset-x))best=i;
    });
    if(best!==current){current=best;change(best)}
  }
  function go(i,animate=true){
    if(!points.length||!compact.matches)return;
    current=(i+points.length)%points.length;
    change(current);
    view.scrollTo({left:points[current].offset,behavior:animate&&!reduced.matches?'smooth':'instant'});
    if(!animate)paint();
  }
  function measure(i=current){
    const cards=Array.from(strip.children);
    if(!compact.matches||!cards.length){
      points=[];
      cards.forEach(el=>{el.style.removeProperty('--sideways');el.style.removeProperty('--distance')});
      return;
    }
    const centre=view.clientWidth/2;
    points=cards.map(el=>({el,offset:el.offsetLeft+el.offsetWidth/2-centre,width:Math.max(1,el.offsetWidth)}));
    go(i,false);
  }
  view.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(paint)},{passive:true});
  view.addEventListener('keydown',e=>{
    if(!compact.matches||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    go(current+(e.key==='ArrowRight'?1:-1));
    if(points[current]?.el.matches('a'))points[current].el.focus({preventScroll:true});
  });
  view.addEventListener('focusin',e=>{
    if(!compact.matches||!e.target.matches(':focus-visible'))return;
    const i=points.findIndex(p=>p.el.contains(e.target));
    if(i>=0)go(i);
  });
  new ResizeObserver(()=>measure()).observe(view);
  compact.addEventListener('change',()=>measure());
  return {measure,go};
}

export function mobileControls(reduced){
  const qs=s=>document.querySelector(s);
  const steps=qs('.post-steps'),posts=qs('.posts'),links=Array.from(posts.children);
  const gallery=rail(qs('.post-scroll'),posts,reduced,i=>{
    Array.from(steps.children).forEach((b,index)=>b.setAttribute('aria-current',String(index===i)));
  },1);
  links.forEach((post,i)=>{
    const b=document.createElement('button');
    b.type='button';
    b.setAttribute('aria-label',post.querySelector('span').textContent.trim());
    b.onclick=()=>gallery.go(i);
    steps.append(b);
  });
  gallery.measure();
  const motion=qs('#phone-motion'),grid=qs('.hero-grid'),stage=qs('.stage');
  function recenter(){
    if(!compact.matches)return;
    stage.style.setProperty('--drop',(grid.clientHeight*.53-motion.offsetTop-motion.offsetHeight/2)+'px');
  }
  new ResizeObserver(recenter).observe(motion);
  new ResizeObserver(recenter).observe(grid);
  document.fonts.ready.then(recenter);
  // Only the handle takes over dragging. Everything else stays scrollable.
  document.querySelectorAll('.modal').forEach(panel=>{
    const handle=panel.querySelector('.grab');
    let grab=null;
    handle.addEventListener('pointerdown',e=>{
      if(!compact.matches||!e.isPrimary||e.button!==0)return;
      handle.setPointerCapture(e.pointerId);
      grab={start:e.clientY,pointer:e.pointerId,limit:Math.min(96,panel.offsetHeight*.21)};
      panel.style.transition='none';
    });
    handle.addEventListener('pointermove',e=>{
      if(!grab||grab.pointer!==e.pointerId)return;
      panel.style.translate='0 '+Math.max(0,e.clientY-grab.start)+'px';
    });
    function finish(e){
      if(!grab||grab.pointer!==e.pointerId)return;
      const dismiss=e.type==='pointerup'&&e.clientY-grab.start>grab.limit;
      grab=null;
      panel.style.transition=reduced.matches?'none':'translate .26s var(--fast)';
      panel.style.removeProperty('translate');
      if(dismiss)panel.close();
    }
    for(const type of ['pointerup','pointercancel','lostpointercapture'])handle.addEventListener(type,finish);
    panel.addEventListener('close',()=>{grab=null;panel.style.removeProperty('translate');panel.style.removeProperty('transition')});
  });
}
