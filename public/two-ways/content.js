// Public client identifier only. The database enforces the published-content policies.
const origin = "https://ickootmaamsrkfblqlyp.supabase.co";
const publicId = "sb_publishable_3n4K5fdZ38_58WEagkcdWw_1R7ZyLHb";
const read = async (table, query) => {
  const result=await fetch(origin+'/rest/v1/'+table+'?'+new URLSearchParams(query),{
    headers:{apikey:publicId},cache:'no-store',signal:AbortSignal.timeout(6500)
  });
  if(!result.ok) throw Error('Published content is temporarily unavailable');
  return result.json();
};
const portraits={sanya:'davidSanyaPortrait', 'david sanya':'davidSanyaPortrait', bedadi:'bedadiPortrait', mjeshi:'mjeshiPortrait'};
export const archive={number:26,winners:[
 {display_name:'Sanya',placement:1,location:'Dar es Salaam'},
 {display_name:'Bedadi',placement:2,location:'Dar es Salaam'},
 {display_name:'Mjeshi',placement:3,location:'Iringa'}
]};
export function photo(winner,round){
  const key=winner.display_name.trim().toLowerCase();
  const local=round===26 && Object.hasOwn(portraits,key) ? '/two-ways/assets/'+portraits[key]+'.webp' : '';
  const remote=winner.image_path&&/^winners\/[a-zA-Z0-9_-]+\.(png|jpe?g|webp)$/.test(winner.image_path) ? origin+'/storage/v1/object/public/site-media/'+winner.image_path:'';
  return {local,remote};
}
export async function getDeck(){
  const [item]=await read('products',{select:'slug,description,description_sw,availability,price_amount,currency',published:'eq.true',slug:'eq.physical-cards',limit:1});
  return item;
}
export function connect({podium,guides,event}){
 let pending=false,previous=0;
 async function refresh(){
  if(document.hidden||pending||Date.now()-previous<5000)return;
  previous=Date.now();pending=true;
  const jobs=[
    read('tournaments',{select:'tournament_number,starts_at,winners!inner(id,display_name,placement,location,photo_mode,image_path)',published:'eq.true','winners.published':'eq.true',order:'starts_at.desc.nullslast',limit:1}).then(([row])=>{
       const list=row?.winners?.filter(w=>w.display_name&&[1,2,3].includes(w.placement)).sort((a,b)=>a.placement-b.placement);
       if(list?.length)podium({number:row.tournament_number,winners:list});
    }),
    read('how_to_play_videos',{select:'language,youtube_id',active:'eq.true',published:'eq.true'}).then(rows=>guides(rows.filter(row=>/^[\w-]{11}$/.test(row.youtube_id)))),
    Promise.all([read('tournaments',{select:'tournament_number,starts_at',published:'eq.true',status:'eq.upcoming',starts_at:'gt.'+new Date().toISOString(),order:'starts_at.asc',limit:1}),read('site_settings',{select:'value',key:'eq.tournament_countdown_enabled',is_public:'eq.true',limit:1})]).then(([[race],[flag]])=>event(race,flag?.value===true))
  ];
  await Promise.allSettled(jobs);pending=false;
 }
 refresh();
 window.addEventListener('focus',refresh);
 document.addEventListener('visibilitychange',refresh);
 setInterval(refresh,15000);
}
