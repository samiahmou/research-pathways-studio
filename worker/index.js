// The build injects an allowlist of public static assets above the Worker.
const json=(body,status=200)=>Response.json(body,{status,headers:{'cache-control':'no-store','x-content-type-options':'nosniff'}});
const fail=(status,message)=>Object.assign(new Error(message),{status});
const clean=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
const safeText=(v,max)=>clean((typeof v==='string'?v:'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' '),max);
const safeDoi=v=>typeof v==='string'&&/^10\.\d{4,9}\/\S+$/i.test(v)?v:'';
async function upstream(url,options={}){
  const response=await fetch(url,{...options,signal:AbortSignal.timeout(10000),headers:{Accept:'application/json',...options.headers}});
  if(!response.ok)throw fail(502,'The source returned '+response.status+'. Try again later or use its website.');
  return response.json();
}
function sourceDate(raw){
  const m=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(raw||'');
  if(!m)return '';
  const iso=m[3]+'-'+m[1]+'-'+m[2],date=new Date(iso+'T00:00:00Z');
  return Number.isFinite(+date)&&date.toISOString().startsWith(iso)?iso:'';
}
function federalRecord(r,today){
  const deadline=sourceDate(r.closeDate),opened=sourceDate(r.openDate);
  const distant=deadline && Number(deadline.slice(0,4))>Number(today.slice(0,4))+10;
  const rolling=r.number?.toUpperCase()==='26-516'||String(r.id)==='363684';
  const forecast=r.oppStatus==='forecasted';
  let bucket='verify',status='Confirm timing with sponsor',due='Deadline not supplied';
  if(rolling && r.oppStatus==='posted'){
    bucket='posted';status='NSF accepts proposals at any time';due='Rolling';
  }else if(deadline && !distant && deadline<today){
    bucket='closed';status='Listed date has passed';due=deadline;
  }else if(forecast){
    bucket='forecast';status='Forecast only';due='Check for a posted solicitation';
    if(opened && Date.parse(today)-Date.parse(opened)>366*86400000)status='Older forecast · verify with sponsor';
  }else if(r.oppStatus==='posted' && deadline && !distant){
    bucket='posted';status='Posted · check eligibility and preliminary steps';due=deadline;
  }else if(distant){due='Unusually distant source date · check sponsor instructions';}
  else if(r.closeDate){due='Unrecognized source date · check sponsor instructions';}
  return {id:String(r.id),title:safeText(r.title,450),sponsor:safeText(r.agencyName||r.agency||r.agencyCode,180),sector:'public',bucket,status,due,terms:safeText(r.number,120),url:'https://www.grants.gov/search-results-detail/'+r.id,kind:'Federal notice',detail:rolling?'See the NSF 26-516 solicitation for program-specific guidance.':'Read the full notice for scope, eligibility, amendments and required preliminary steps.'};
}
async function searchFunding(q,offset,broad){
  const term=q.replace(/["“”]/g,' ').replace(/\bsea[-‐‑–]ice\b/gi,'sea ice').replace(/\s+/g,' ').trim();
  if(term.length<2)throw fail(400,'Enter a keyword or phrase.');
  const submitted=!broad && /[\s.\-\d]/.test(term)?'"'+term+'"':term;
  const api=await upstream('https://api.grants.gov/v1/api/search2',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({keyword:submitted,rows:30,oppStatuses:'forecasted|posted',startRecordNum:offset})});
  const hits=api.data?.oppHits,total=Number(api.data?.hitCount);
  if(Number(api.errorcode)!==0||!Array.isArray(hits)||!Number.isSafeInteger(total)||total<0)throw fail(502,'Grants.gov did not return a usable result set.');
  const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const records=hits.filter(r=>/^\d+$/.test(r.id)&&r.title).map(r=>federalRecord(r,today));
  return {source:'Grants.gov',mode:broad?'broad':'phrase',submitted,checked:new Date().toISOString(),total,returned:hits.length,rows:records};
}
function journalNotice(title){
  return /^(?:announcement\b|preface\s*[:\-]|acknowledg(?:e)?ments? to (?:the )?reviewers\b|table of contents$|editorial board$)/i.test(title)
    || /\bbest (?:paper|guest editor|reviewer) awards?\b/i.test(title);
}
async function searchJournals(q){
  const params=new URLSearchParams({'query.bibliographic':q,filter:'type:journal-article',rows:'24',sort:'relevance'});
  const data=await upstream('https://api.crossref.org/works?'+params);
  if(!Array.isArray(data.message?.items))throw fail(502,'Crossref did not return journal records.');
  const rows=data.message.items.filter(r=>safeDoi(r.DOI)&&r.title?.[0]&&!journalNotice(safeText(r.title[0],520))).map(r=>({
    doi:r.DOI,title:safeText(r.title[0],520),journal:safeText(r['container-title']?.[0],180),year:r.published?.['date-parts']?.[0]?.[0]||null,
    abstract:safeText(r.abstract,2500),authors:(r.author||[]).slice(0,20).map(a=>({name:safeText([a.given,a.family].filter(Boolean).join(' ')||a.name,140),aff:safeText(a.affiliation?.[0]?.name,200),orcid:/^https?:\/\/orcid\.org\/[\dX-]+$/i.test(a.ORCID||'')?a.ORCID:''})).filter(a=>a.name)
  }));
  return {source:'Crossref',checked:new Date().toISOString(),total:data.message['total-results'],rows};
}
async function visitorKey(req){
  const raw=req.headers.get('oai-authenticated-user-id');
  if(!raw)throw fail(401,'Sign in to the Studio to use the member directory and inbox.');
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('earth-members-v1/'+raw));
  return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
}
async function readBody(req){
  const body=await req.text();if(body.length>16000)throw fail(413,'This entry is too long.');
  try{return JSON.parse(body)||{};}catch{throw fail(400,'Invalid form data.');}
}
async function readRecord(bucket,key){
  const obj=await bucket.get(key);return obj?obj.json():null;
}
async function members(req,url,bucket){
  if(!bucket)throw fail(503,'Member messaging requires a configured identity gateway and member storage.');
  const me=await visitorKey(req);
  const route=url.pathname;
  if(req.method==='GET'&&route==='/api/me')return json({me,profile:await readRecord(bucket,'profiles/'+me)});
  if(req.method==='GET'&&route==='/api/members'){
    const page=await bucket.list({prefix:'profiles/',limit:80,include:['customMetadata'],cursor:url.searchParams.get('cursor')||undefined});
    return json({rows:page.objects.filter(o=>o.key!=='profiles/'+me).map(o=>({id:o.key.slice(9),...o.customMetadata})),cursor:page.truncated?page.cursor:null});
  }
  if(req.method==='GET'&&route==='/api/inbox'){
    const page=await bucket.list({prefix:'inbox/'+me+'/',limit:35,cursor:url.searchParams.get('cursor')||undefined});
    const rows=await Promise.all(page.objects.map(o=>readRecord(bucket,o.key)));
    return json({rows:rows.filter(Boolean),cursor:page.truncated?page.cursor:null});
  }
  if(req.method!=='POST'||req.headers.get('Origin')!==url.origin)return json({error:'Use this form from the Studio.'},403);
  const body=await readBody(req);
  if(route==='/api/profile'){
    if(body.listed===false){await bucket.delete('profiles/'+me);return json({listed:false});}
    const name=clean(body.name,70),topics=clean(body.topics,140),methods=clean(body.methods,140);
    if(body.listed!==true||!name||!topics)throw fail(400,'Enter a display name and research interests and opt in.');
    const profile={name,topics,methods};
    await bucket.put('profiles/'+me,JSON.stringify(profile),{customMetadata:profile});
    return json({listed:true,profile});
  }
  if(route==='/api/message'){
    if(!/^[a-f0-9]{64}$/.test(body.to)||body.to===me||!/^\d{13}-[a-f0-9-]{36}$/.test(body.id||''))throw fail(400,'Choose a listed collaborator and compose a new message.');
    const note=clean(body.text,3000);if(!note)throw fail(400,'Enter a message.');
    const [from,to]=await Promise.all([readRecord(bucket,'profiles/'+me),readRecord(bucket,'profiles/'+body.to)]);
    if(!from||!to)throw fail(409,'Both participants must be listed to start or reply to a message.');
    const timestamp=Number(body.id.slice(0,13)),key='inbox/'+body.to+'/'+String(9999999999999-timestamp).padStart(13,'0')+'-'+me+'-'+body.id.slice(14);
    const message={from:me,name:from.name,date:new Date().toISOString(),text:note};
    await bucket.put(key,JSON.stringify(message),{onlyIf:{etagDoesNotMatch:'*'}});
    return json({sent:true});
  }
  return json({error:'Unknown operation.'},404);
}
export default {async fetch(request,env){
  const url=new URL(request.url);
  try{
    if(['/api/funding','/api/journals'].includes(url.pathname)&&request.method==='GET'){
      const q=clean(url.searchParams.get('q'),180);if(q.length<2)throw fail(400,'Enter at least two characters.');
      const offset=Number(url.searchParams.get('offset')||0);
      if(!Number.isSafeInteger(offset)||offset<0||offset>100000)throw fail(400,'Invalid offset.');
      return json(await (url.pathname==='/api/funding'?searchFunding(q,offset,url.searchParams.get('mode')==='broad'):searchJournals(q)));
    }
    if(url.pathname.startsWith('/api/'))return await members(request,url,env.TRUST_PLATFORM_IDENTITY === 'true' ? env.BUCKET : null);
    if(!['GET','HEAD'].includes(request.method))return new Response('Method unavailable',{status:405});
    const file=ASSETS[url.pathname==='/'?'/index.html':url.pathname];if(!file)return new Response('Page not found',{status:404});
    return new Response(request.method==='HEAD'?null:file[1],{headers:{'content-type':file[0],'x-content-type-options':'nosniff','cache-control':'no-cache'}});
  }catch(e){return json({error:e.status?e.message:'The source is temporarily unavailable. Try again or follow its official link.'},e.status||502);}
}};
