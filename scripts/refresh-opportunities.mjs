import fs from 'node:fs/promises';
import vm from 'node:vm';
import worker from '../worker/index.js';

const topics=['wildfire','wildfire smoke','hydrology','geosciences','climate','cryosphere','oceanography','sea ice','ICESat-2','air quality','PM2.5','permafrost','groundwater','coastal flooding','ocean acidification','soil moisture','environmental justice','remote sensing','urban heat','lidar','aerosols','precipitation'];
const checked=new Date().toISOString();
const records=new Map(),queries=[];
for(const topic of topics){
  const ids=new Set();let offset=0,total,submitted;
  do{
    const req=new Request('https://studio.invalid/api/funding?'+new URLSearchParams({q:topic,offset}));
    let page;
    for(let attempt=0;attempt<3;attempt++){
      const response=await worker.fetch(req,{});
      if(response.ok){page=await response.json();break;}
      if(attempt<2)await new Promise(resolve=>setTimeout(resolve,1000*(attempt+1)));
    }
    if(!page||page.rows.length!==page.returned)throw Error('Incomplete Grants.gov page for '+topic);
    total=page.total;submitted=page.submitted;
    for(const row of page.rows){
      ids.add(row.id);
      const prior=records.get(row.id);
      if(prior){if(!prior.queries.includes(topic))prior.queries.push(topic);}
      else records.set(row.id,{...row,queries:[topic]});
    }
    offset+=page.returned;
    if(!page.returned&&offset<total)throw Error('Empty intermediate page for '+topic);
  }while(offset<total);
  if(ids.size!==total)throw Error('Source changed during pagination for '+topic);
  queries.push({topic,submitted,total});
}
const checks={
  'National Science Foundation':[/accepted (at any time|anytime)/i],
  'Amazon Web Services':[/research credits/i,/throughout the year|rolling|any time|year.round/i],
  'Earthwatch':[/2028/,/rolling/i],
  'Heising-Simons Foundation':[/may 3/i,/july 1/i,/2027/],
  'Alfred P. Sloan Foundation':[/energy and environment/i,/letter of inquiry|letters of inquiry/i],
  'NASA':[/geosphere/i,/Nov(?:ember)? 16,? 2026/i,/Jan(?:uary)? 15,? 2027/i]
};
const programs=vm.runInNewContext(await fs.readFile('public/earth-data.js','utf8')+';earthPrograms');
const sponsors=await Promise.all(programs.map(async p=>{
  let check='Source response unavailable';
  try{
    const res=await fetch(p.url,{signal:AbortSignal.timeout(18000)});
    if(res.ok){
      const body=(await res.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/\s+/g,' ');
      check=checks[p.sponsor].every(re=>re.test(body))?'Program wording found · confirm eligibility':'Guidance needs review';
    }
  }catch{}
  const today=checked.slice(0,10);
  const due=p.ends&&today>p.ends?'Listed window passed':p.due;
  return {title:p.title,sponsor:p.sponsor,sector:p.sector,url:p.url,due,check,descriptionReviewed:'2026-12-01'};
}));
const result={version:1,checked,queries,sponsors,records:[...records.values()].sort((a,b)=>a.title.localeCompare(b.title)||a.id.localeCompare(b.id))};
const path='docs/opportunities.json';await fs.mkdir('docs',{recursive:true});
await fs.writeFile(path+'.tmp',JSON.stringify(result,null,2)+'\n');await fs.rename(path+'.tmp',path);
console.log(queries.length+' searches, '+records.size+' distinct federal notices; '+sponsors.length+' sponsor guidance checks.');
