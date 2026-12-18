// Both silhouettes occupy the same space. Complementary masks reveal the whole
// card fan, including the part that extends beyond the edge of the phone.
const clamp = n => Math.max(0, Math.min(1,n));
const mix = (a,b,t) => a+(b-a)*t;
const ease = (from,to,n) => {
  const u=clamp((n-from)/(to-from));
  return u*u*(3-2*u);
};
const sin=Math.sin, cos=Math.cos, tau=2*Math.PI;
const rim=Array.from({length:116},(_,i)=>{
  const a=i*tau/116;
  return {a,x:cos(a),y:sin(a)};
});
const colors=['#ffe03c','#fff','#fff','#c2faff','#a7dafe','#ffd400'];

export function attachReveal(stage,compact){
  const target=stage.querySelector('#phone-motion');
  const phone=target.querySelector('.app-layer');
  const deck=target.querySelector('.deck-layer');
  const logo=deck.querySelector('img');
  const field=stage.querySelector('.bluewave');
  const canvas=document.createElement('canvas');
  canvas.id='trails';
  canvas.setAttribute('aria-hidden','true');
  stage.append(canvas);
  const ctx=canvas.getContext('2d');
  const canClip=CSS.supports('clip-path','polygon(evenodd, 0% 0%, 0% 100%, 100% 100%)');
  let active=false,frame=0,last=0,t=0,weight=1,mode='',oldSize=0;
  let sw=0,sh=0,w=0,h=0,ox=0,oy=0,baseX=0,baseY=0;
  let aimX=.5,aimY=.5,cx=.5,cy=.5,dx=0,dy=0,tx=0,ty=0;
  let moved=-10,lastNear=-10,entered=-10,prior=null,control=0,size=0;
  let particles=[],choice=null,choiceAt=-10;
  const grid=stage.querySelector('.hero-grid');
  let drag=null,ignoreClick=0;
  function measure(){
    const b=stage.getBoundingClientRect();
    sw=b.width;sh=b.height;w=target.offsetWidth;h=target.offsetHeight;
    // Measure the untransformed slot so the entrance animation never shifts the touch coordinates.
    ox=target.offsetLeft;oy=target.offsetTop;baseX=b.left;baseY=b.top;
    const ratio=Math.min(window.devicePixelRatio||1,1.25,1950/sw);
    const cw=Math.round(sw*ratio),ch=Math.round(sh*ratio);
    if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
    ctx.setTransform(ratio,0,0,ratio,0,0);
  }
  function fleck(x,y,force=1,ux=0,uy=0){
    if(particles.length>=(compact.matches?88:205))return;
    const a=Math.random()*tau, v=force*(18+Math.random()*82);
    particles.push({x,y,u:v*cos(a)+ux,v:v*sin(a)+uy,angle:a,
      r:(.7+Math.random()*2.85)*Math.min(1.22,w/260+.24),
      life:.24+Math.random()*.65,age:0,color:colors[Math.floor(Math.random()*colors.length)]});
  }
  function paintParticles(dt){
    ctx.clearRect(0,0,sw,sh);
    particles=particles.filter(p=>p.age<p.life);
    for(const p of particles){
      p.age+=dt;p.x+=p.u*dt;p.y+=p.v*dt;p.v+=dt*32;p.angle+=dt*3.1;
      const value=clamp(1-p.age/p.life);
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);
      ctx.fillStyle=p.color;ctx.globalAlpha=value*weight;
      ctx.fillRect(-p.r*.62,-p.r*.94,p.r*1.24,p.r*1.88);
      ctx.restore();
    }
  }
  function setMode(next){
    if(mode===next)return;
    mode=next;
    phone.style.visibility=mode==='logo'?'hidden':'visible';
    deck.style.visibility=mode==='app'?'hidden':'visible';
    if(mode!=='mixed'){
      phone.style.clipPath=deck.style.clipPath='none';
      phone.style.opacity=deck.style.opacity='1';
    }
  }
  function mask(x,y,s){
    if(s<=.001){setMode('app');return}
    if(s>=.995){setMode('logo');return}
    setMode('mixed');
    if(!canClip){
      phone.style.opacity=1-s;deck.style.opacity=s;return;
    }
    // Dissolve the last glints of metal as the shorter fan clears the phone's edges.
    phone.style.opacity=(1-ease(.40,.78,s)).toFixed(3);
    deck.style.opacity=ease(.006,.145,s).toFixed(3);
    // Irregular moving edge, with free particles thrown off along the surface.
    const radius=1.39*s;
    const wave=Math.min(.97,(1-s)*4);
    const points=[];
    const speed=Math.min(1,Math.abs(s-oldSize)*62);
    const scatter=(.028+.093*speed)*Math.min(1,s*9);
    const step=compact.matches?2:1;
    for(let index=0;index<rim.length;index+=step){
      const {a,x:u,y:v}=rim[index];
      const ripple=.128*sin(3*a+2.2*t)+.093*cos(5*a-2.9*t)+
          .058*sin(10*a+3.4*t)+.036*sin(19*a-3.5*t)+.022*cos(31*a+6*t);
      const r=radius+Math.min(.49,radius)*ripple*wave;
      const px=x+u*r,py=y+v*r*w/h;
      points.push((px*100).toFixed(2)+'% '+(py*100).toFixed(2)+'%');
      if(Math.random()<scatter && px>-.2 && px<1.2 && py>0 && py<1){
        fleck(ox+px*w,oy+py*h,.92+speed*.42,34*u,28*v);
      }
    }
    points.push(points[0]);
    const outline=points.join(',');
    deck.style.clipPath='polygon('+outline+')';
    phone.style.clipPath='polygon(evenodd,-175% -100%,275% -100%,275% 200%,-175% 200%,-175% -100%,'+outline+')';
  }
  // Leave vertical panning and pinch zoom to the browser. Horizontal motion
  // controls the same reveal boundary as the desktop pointer.
  function startTouch(e){
    if(!active||!e.isPrimary||e.button!==0||e.target.closest('button,a')||
       (e.pointerType==='mouse'&&!compact.matches))return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,from:size>.5?1:0,at:size,tracking:false};
  }
  function settle(value){
    resetPointer();
    choice=value;
    // Resume the automatic cycle on the same subject once the hold ends.
    t=value?2.72:5.99;
    choiceAt=t;
  }
  function endTouch(e){
    // Touch browsers capture to the child first, then hand off to the grid.
    if(e.type==='lostpointercapture'&&e.target!==grid)return;
    if(!drag||e.pointerId!==drag.id)return;
    if(drag.tracking){
      const distance=Math.abs(e.clientX-drag.x);
      const flip=e.type==='pointerup' && distance>Math.min(48,sw*.105);
      settle(flip?1-drag.from:drag.from);
      ignoreClick=performance.now()+340;
    }
    drag=null;grid.classList.remove('is-dragging');
  }
  function pointer(e){
    if(!active)return;
    const touch=drag&&drag.id===e.pointerId;
    if(!touch&&(e.pointerType==='touch'||drag))return;
    if(touch){
      const across=Math.abs(e.clientX-drag.x),down=Math.abs(e.clientY-drag.y);
      if(!drag.tracking){
        if(down>across&&down>7){drag=null;return}
        if(across<7||across<down*1.25)return;
        drag.tracking=true;grid.setPointerCapture(e.pointerId);
        grid.classList.add('is-dragging');
        prior=null;entered=t;
      }
      choice=mix(drag.at,1-drag.from,clamp(across/Math.max(72,sw*.36)));
      choiceAt=t;
    }
    const x=e.clientX-baseX,y=e.clientY-baseY;
    moved=t;tx=x/sw-.5;ty=y/sh-.5;
    const nearX=(x-ox)/w,nearY=(y-oy)/h;
    if(touch||(nearX>-.24&&nearX<1.24&&nearY>-.08&&nearY<1.08)){
      if(lastNear<t-.4)entered=t;
      lastNear=t;aimX=clamp(nearX);aimY=clamp(nearY);
    }
    const len=prior?Math.hypot(prior.x-x,prior.y-y):0;
    const n=Math.min(8,Math.floor(len/9)+1);
    for(let i=0;i<n;i++)fleck(mix(x,prior?.x??x,i/n),mix(y,prior?.y??y,i/n),.75);
    prior={x,y};
    field.style.setProperty('--wiggle',tx*32+'px');
    field.style.setProperty('--sway',ty*25+'px');
  }
  function resetPointer(){
    prior=null;moved=-10;lastNear=-10;
    field.style.removeProperty('--wiggle');field.style.removeProperty('--sway');
  }
  function replay(){
    if(!active||performance.now()<ignoreClick)return;
    settle(size>.48?0:1);
  }
  function draw(now){
    frame=0;
    if(!active||document.hidden)return;
    frame=requestAnimationFrame(draw);
    if(last&&now-last<15.5)return;
    const dt=last?Math.min(.07,(now-last)/1000):1/60;
    last=now;t+=dt;
    const k=t%6.8;
    const idle=ease(.64,2.72,k)*(1-ease(4.05,6.03,k));
    const following=1-ease(.44,1.36,t-lastNear);
    const steer=1-ease(.20,1.25,t-moved);
    control=mix(control,following,1-Math.exp(-dt*13));
    dx=mix(dx,tx*steer,1-Math.exp(-dt*7));
    dy=mix(dy,ty*steer,1-Math.exp(-dt*7));
    const rx=weight*(sin(t*1.68)*1.7+dx*13),ry=weight*(cos(t*1.27)*1.2-dy*11);
    target.style.setProperty('--tiltx',rx.toFixed(2)+'deg');
    target.style.setProperty('--tilty',ry.toFixed(2)+'deg');
    target.style.setProperty('--twist',(weight*(sin(t*1.5)*2.4+dx*4)).toFixed(2)+'deg');
    target.style.translate='0 '+(weight*sh*.0065*sin(t*1.77)).toFixed(2)+'px';
    // Sweep across the centre on a loop, then let the moving cursor take over.
    // On inactivity the loop keeps running, including on touch screens.
    const brush=.26+.74*ease(.04,.84,t-entered);
    const ready=logo.complete&&logo.naturalWidth>0;
    const emphasis=drag?.tracking?1:choice===null?0:1-ease(.92,1.65,t-choiceAt);
    const goal=ready?mix(mix(idle,brush,control),choice,emphasis)*weight:0;
    size=mix(size,goal,1-Math.exp(-dt*(drag?.tracking?24:control>.1?10:15)));
    const drift=1-ease(.27,.91,size);
    const mx=mix(.5-.44*cos(1.64*t),aimX,control);
    const my=mix(.5+.31*sin(1.25*t+.66),aimY,control);
    cx=mix(cx,mix(.5,mx,drift),1-Math.exp(-dt*16));
    cy=mix(cy,mix(.5,my,drift),1-Math.exp(-dt*16));
    mask(cx,cy,size);oldSize=size;
    if(Math.random()<dt*26){
      const a=t*2.5+Math.random()*.96;
      fleck(ox+w*(.5+cos(a)*(.62+size*.13)),oy+h*(.5+sin(a)*(.49-size*.16)),.48);
    }
    paintParticles(dt);
  }
  function wake(){
    if(active&&!document.hidden&&!frame){
      measure();last=0;frame=requestAnimationFrame(draw);
    }
  }
  function stop(){
    cancelAnimationFrame(frame);frame=0;last=0;
    particles=[];ctx.clearRect(0,0,sw,sh);
  }
  function enable(wanted,visibility=1){
    weight=visibility;
    if(active===wanted)return;
    active=wanted;
    if(wanted){
      target.tabIndex=0;target.setAttribute('role','button');
      wake();return
    }
    target.removeAttribute('role');target.removeAttribute('tabindex');
    stop();resetPointer();drag=null;grid.classList.remove("is-dragging");choice=null;setMode('app');
    size=oldSize=control=tx=ty=dx=dy=t=0;
    for(const prop of ['--tiltx','--tilty','--twist','translate'])target.style.removeProperty(prop);
  }
  // Let each call to action briefly show its corresponding way to play.
  stage.querySelectorAll('.actions .pill').forEach((link,i)=>{
    const emphasize=()=>{if(active){choice=i;choiceAt=t}};
    link.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')emphasize()});
    link.addEventListener('focus',emphasize);
    link.addEventListener('pointerleave',()=>{choice=null});
    link.addEventListener('blur',()=>{choice=null});
  });
  grid.addEventListener('pointerdown',startTouch,{passive:true});
  for(const event of ['pointerup','pointercancel','lostpointercapture']){
    grid.addEventListener(event,endTouch,{passive:true});
  }
  stage.addEventListener('pointermove',pointer,{passive:true});
  stage.addEventListener('pointerleave',resetPointer);
  target.addEventListener('click',replay);
  target.addEventListener('keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();replay()}
  });
  document.addEventListener('visibilitychange',()=>document.hidden?stop():wake());
  new ResizeObserver(()=>{if(active)measure()}).observe(target);
  window.addEventListener('resize',()=>{if(active)measure()});
  return {enable};
}
