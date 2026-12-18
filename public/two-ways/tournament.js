// Fixed East Africa time for this preview. All visitors share the same deadline.
// The published schedule still supplies future rounds when available.
export const nextRound = Object.freeze({
  tournament_number: 27,
  starts_at: '2027-01-17T20:00:00+03:00'
});
export const cashPrizes = Object.freeze([130000, 65000, 26000]);

export function selectRound(now, pastRound, published, showClock) {
  const live = published && Number(published.tournament_number) > pastRound &&
    Number(published.tournament_number) >= nextRound.tournament_number &&
    Date.parse(published.starts_at) > now;
  const planned = pastRound < nextRound.tournament_number && Date.parse(nextRound.starts_at) > now;
  if (planned && (!live || Number(published.tournament_number) > nextRound.tournament_number)) {
    return {...nextRound, clock:true};
  }
  if (!live) return null;
  return {...published, clock: Number(published.tournament_number) === nextRound.tournament_number || showClock};
}

export function remaining(end, now) {
  const seconds = Math.max(0,Math.ceil((end-now)/1000));
  return [Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60]
    .map(value=>String(value).padStart(2,'0'));
}

export function createTournament(root, reduced) {
  const when=root.querySelector('time');
  const number=root.querySelector('#next-number');
  const clock=root.querySelector('.count-clock');
  const digits=Array.from(clock.querySelectorAll('b'));
  const prizes=root.querySelectorAll('.awards dd b');
  const zone='Africa/Dar_es_Salaam';
  const money=new Intl.NumberFormat('en-US');
  prizes.forEach((el,i)=>{el.textContent=money.format(cashPrizes[i])});
  let lang='en',latest=0,calendar=null,showClock=false,timer,rendered='';
  const observer='IntersectionObserver' in window ? new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting)root.classList.add('in-view');
    else if(entry.boundingClientRect.top>0)root.classList.remove('in-view');
  },{threshold:0,rootMargin:'0px 0px -4% 0px'}) : null;
  if (observer) observer.observe(root);
  else root.classList.add('in-view');

  function refresh(){
    clearTimeout(timer);
    const now=Date.now();
    const event=selectRound(now,latest,calendar,showClock);
    if(!event){
      root.hidden=true;
      rendered='';
      return;
    }
    const end=Date.parse(event.starts_at);
    const signature=[lang,event.tournament_number,end,event.clock].join('|');
    const changed=signature!==rendered;
    if(changed){
      const date=new Intl.DateTimeFormat(lang==='sw'?'sw-TZ':'en-GB',{
        day:'numeric',month:'long',year:'numeric',timeZone:zone
      }).format(end);
      const time=new Intl.DateTimeFormat(lang==='sw'?'en-GB':'en-US',{
        hour:lang==='sw'?'2-digit':'numeric',minute:'2-digit',timeZone:zone,hour12:lang!=='sw'
      }).format(end);
      number.textContent=event.tournament_number;
      when.dateTime=event.starts_at;
      when.textContent=date+' · '+time+' EAT';
      clock.hidden=!event.clock;
      clock.setAttribute('aria-label',lang==='sw'?'Muda uliobaki kabla ya mashindano':'Time until the tournament');
      root.hidden=false;
      rendered=signature;
    }
    if(event.clock){
      remaining(end,now).forEach((value,i)=>{
        const el=digits[i];
        if(el.textContent===value)return;
        el.textContent=value;
        if(!changed&&!reduced.matches&&root.classList.contains('in-view')&&el.animate){
          el.animate([{transform:'translateY(-.09em)',opacity:.55},{transform:'translateY(0)',opacity:1}],
            {duration:215,easing:'ease-out'});
        }
      });
    }
    // Resync against wall time after an inactive tab or a delayed frame.
    if(!document.hidden)timer=setTimeout(refresh,event.clock ? (end-now)%1000+12 : Math.min(60000,end-now+12));
  }
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pageshow',refresh);
  return {
    language(value){lang=value;refresh()},
    results(round){latest=Number(round)||0;refresh()},
    schedule(row,flag){calendar=row;showClock=flag;refresh()}
  };
}
